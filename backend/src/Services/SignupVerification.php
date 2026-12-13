<?php
declare(strict_types=1);

namespace TheValue\Services;

use TheValue\Core\Config;
use TheValue\Core\HttpException;
use TheValue\Models\SignupCode;
use TheValue\Security\RateLimiter;
use TheValue\Support\Str;

/**
 * Verifica el correo ANTES de crear la cuenta: un código de 6 dígitos que se envía por correo.
 * Se activa con SIGNUP_VERIFY=email en el .env (por defecto). Con SIGNUP_VERIFY=off no se exige.
 */
final class SignupVerification
{
    private const TTL = 1800;          // el código vale 30 minutos
    private const VERIFIED_TTL = 1800; // tras acertar, hay 30 minutos para terminar el registro
    private const MAX_TRIES = 5;

    public function __construct(
        private Config $config,
        private SignupCode $codes,
        private Mailer $mailer,
        private RateLimiter $rate
    ) {
    }

    /** ¿Se exige verificar el correo en el registro web? */
    public function enabled(): bool
    {
        return $this->config->str('signup.verify', 'email') === 'email';
    }

    /**
     * Genera y envía un código al correo.
     * @return array{sentTo:string,expiresIn:int,retryIn:int}
     */
    public function send(string $email, string $name, string $ip): array
    {
        $email = strtolower(trim($email));
        $cur = $this->codes->get($email);
        $since = time() - (int) ($cur['sentAt'] ?? 0);
        if ($cur && !empty($cur['sentAt']) && $since < 55) {
            throw new HttpException(429, 'too_soon', 'Espera un momento antes de pedir otro código.', ['retryIn' => 60 - $since]);
        }
        if (!$this->rate->hit('signup:' . $email, 6, 3600) || !$this->rate->hit('signupip:' . $ip, 30, 3600)) {
            throw new HttpException(429, 'rate_limited', 'Has pedido demasiados códigos. Prueba de nuevo dentro de una hora.');
        }
        if (random_int(1, 40) === 1) {
            $this->codes->purgeExpired(time());
        }
        $code = str_pad((string) random_int(0, 999999), 6, '0', STR_PAD_LEFT);
        $hola = $name !== '' ? 'Hola, ' . $name . ':' : 'Hola:';
        $sent = $this->mailer->send($email, 'Tu código de The Value: ' . $code,
            $hola . "\n\nTu código para crear tu cuenta en The Value es:\n\n    $code\n\n"
            . "Escríbelo en el formulario de registro. Caduca en 30 minutos.\n\n"
            . "Si no has sido tú quien se está registrando, ignora este correo.\n\nThe Value");
        if (!$sent) {
            throw new HttpException(502, 'mail_failed', 'No pudimos enviar el correo ahora mismo. Inténtalo más tarde.');
        }
        $this->codes->put($email, [
            'hash' => $this->hash($email, $code), 'exp' => time() + self::TTL, 'tries' => 0,
            'sentAt' => time(), 'verified' => false,
        ]);
        return ['sentTo' => Str::maskEmail($email), 'expiresIn' => self::TTL, 'retryIn' => 60];
    }

    /** Comprueba el código. Si acierta, marca el correo como verificado. */
    public function confirm(string $email, string $code): void
    {
        $email = strtolower(trim($email));
        $code = Str::digits($code);
        $v = $this->codes->get($email);
        if (!is_array($v) || empty($v['hash'])) {
            throw new HttpException(400, 'no_code', 'Primero pide un código.');
        }
        if ((int) ($v['exp'] ?? 0) < time()) {
            $this->codes->delete($email);
            throw new HttpException(400, 'expired', 'El código caducó. Pide uno nuevo.');
        }
        if ((int) ($v['tries'] ?? 0) >= self::MAX_TRIES) {
            throw new HttpException(429, 'too_many', 'Demasiados intentos. Pide un código nuevo.');
        }
        if (strlen($code) !== 6 || !hash_equals((string) $v['hash'], $this->hash($email, $code))) {
            $v['tries'] = (int) ($v['tries'] ?? 0) + 1;
            $this->codes->put($email, $v);
            $left = max(0, self::MAX_TRIES - (int) $v['tries']);
            throw new HttpException(400, 'bad_code', $left
                ? 'El código no es correcto. Te quedan ' . $left . ($left === 1 ? ' intento.' : ' intentos.')
                : 'Demasiados intentos. Pide un código nuevo.');
        }
        $this->codes->put($email, ['verified' => true, 'exp' => time() + self::VERIFIED_TTL]);
    }

    /** ¿Este correo ya pasó por el código y sigue dentro del plazo? */
    public function isVerified(string $email): bool
    {
        $v = $this->codes->get($email);
        return is_array($v) && !empty($v['verified']) && (int) ($v['exp'] ?? 0) >= time();
    }

    public function clear(string $email): void
    {
        $this->codes->delete($email);
    }

    private function hash(string $email, string $code): string
    {
        $key = $this->config->str('key');
        return hash_hmac('sha256', strtolower(trim($email)) . '|' . $code, $key !== '' ? $key : 'the-value');
    }
}
