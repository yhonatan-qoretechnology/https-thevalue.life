<?php
declare(strict_types=1);

namespace TheValue\Services;

use TheValue\Core\HttpException;
use TheValue\Core\Request;
use TheValue\Models\Document;
use TheValue\Models\User;
use TheValue\Security\RateLimiter;
use TheValue\Support\Str;
use TheValue\Support\Time;

/** Validar el correo con un código de 6 dígitos = aceptar la Política de privacidad. */
final class VerificationService
{
    private const TTL = 1800;
    private const MAX_TRIES = 5;

    public function __construct(
        private User $users,
        private Document $documents,
        private Mailer $mailer,
        private RateLimiter $rate
    ) {
    }

    /** Desde este día el registro web exige el código por correo antes de crear la cuenta. */
    public const SIGNUP_CODE_SINCE = '2026-12-13';

    public function isVerified(array $user): bool
    {
        return self::verifiedAt($this->users->profile($user), (string) $user['email']) !== null;
    }

    /**
     * Fecha en que se validó el correo, o null. Cuenta tanto el código del panel como el del
     * registro web: quien se registró con código ya validó su correo y no se le vuelve a pedir.
     */
    public static function verifiedAt(array $p, string $email): ?string
    {
        if (!empty($p['emailVerifiedAt']) && ($p['emailVerifiedFor'] ?? '') === $email) {
            return (string) $p['emailVerifiedAt'];
        }
        /* Cuentas creadas en la web con código antes de guardar la marca (desde el 13 dic). */
        $terms = is_string($p['termsAt'] ?? null) ? $p['termsAt'] : '';
        if ($terms !== '' && ($p['signupVerified'] ?? null) !== false && substr($terms, 0, 10) >= self::SIGNUP_CODE_SINCE
            && ($p['signupEmail'] ?? $email) === $email) {
            return $terms;
        }
        return null;
    }

    /** Lo que se guarda en el perfil al crear la cuenta con el correo ya verificado por código. */
    public function signupProfile(string $email, Request $request): array
    {
        $now = Time::isoFromTs(time());
        return [
            'signupVerified' => true, 'signupEmail' => $email,
            'emailVerifiedAt' => $now, 'emailVerifiedFor' => $email,
            'policyAcceptedAt' => $now, 'policyVersion' => $this->policyVersion(), 'policyIp' => $request->ip(),
            'policyUa' => $request->userAgent(200),
        ];
    }

    /** @return array{sentTo:string,expiresIn:int,retryIn:int} */
    public function send(array $user): array
    {
        $p = $this->users->profile($user);
        $v = is_array($p['verify'] ?? null) ? $p['verify'] : [];
        $since = time() - (int) ($v['sentAt'] ?? 0);
        if (!empty($v['sentAt']) && $since < 55) {
            throw new HttpException(429, 'too_soon', 'Espera un momento antes de pedir otro código.', ['retryIn' => 60 - $since]);
        }
        if (!$this->rate->hit('verify:' . $user['id'], 6, 3600)) {
            throw new HttpException(429, 'rate_limited', 'Has pedido demasiados códigos. Prueba de nuevo dentro de una hora.');
        }
        $code = str_pad((string) random_int(0, 999999), 6, '0', STR_PAD_LEFT);
        $sent = $this->mailer->send($user['email'], 'Tu código de The Value: ' . $code,
            "Hola, {$user['name']}:\n\nTu código para validar el correo en The Value es:\n\n    $code\n\n"
            . "Caduca en 30 minutos. Escríbelo en Configuración → Mi perfil.\n\n"
            . "Al validarlo confirmas que este correo es tuyo y que aceptas la Política de privacidad y tratamiento de datos de The Value.\n\n"
            . "Si no lo has pedido tú, ignora este correo.\n\nThe Value");
        if (!$sent) {
            throw new HttpException(502, 'mail_failed', 'No pudimos enviar el correo ahora mismo. Inténtalo más tarde.');
        }
        $this->users->patchProfile($user['id'], ['verify' => [
            'hash' => $this->codeHash($user['id'], $code), 'exp' => time() + self::TTL, 'tries' => 0,
            'sentAt' => time(), 'email' => $user['email'],
        ]]);
        return ['sentTo' => Str::maskEmail($user['email']), 'expiresIn' => self::TTL, 'retryIn' => 60];
    }

    public function confirm(array $user, string $code, Request $request): void
    {
        $code = Str::digits($code);
        $v = $this->users->profile($user)['verify'] ?? null;
        if (!is_array($v) || ($v['email'] ?? '') !== $user['email']) {
            throw new HttpException(400, 'no_code', 'Primero pide un código.');
        }
        if ((int) $v['exp'] < time()) {
            throw new HttpException(400, 'expired', 'El código caducó. Pide uno nuevo.');
        }
        if ((int) $v['tries'] >= self::MAX_TRIES) {
            throw new HttpException(429, 'too_many', 'Demasiados intentos. Pide un código nuevo.');
        }
        if (strlen($code) !== 6 || !hash_equals((string) $v['hash'], $this->codeHash($user['id'], $code))) {
            $v['tries'] = (int) $v['tries'] + 1;
            $this->users->patchProfile($user['id'], ['verify' => $v]);
            $left = max(0, self::MAX_TRIES - $v['tries']);
            throw new HttpException(400, 'bad_code', $left
                ? 'El código no es correcto. Te quedan ' . $left . ($left === 1 ? ' intento.' : ' intentos.')
                : 'Demasiados intentos. Pide un código nuevo.', ['left' => $left]);
        }
        $now = Time::isoFromTs(time());
        $this->users->patchProfile($user['id'], [
            'verify' => null, 'emailVerifiedAt' => $now, 'emailVerifiedFor' => $user['email'],
            'policyAcceptedAt' => $now, 'policyVersion' => $this->policyVersion(), 'policyIp' => $request->ip(),
            'policyUa' => $request->userAgent(200),
        ]);
    }

    private function codeHash(string $userId, string $code): string
    {
        return hash('sha256', $userId . '|' . $code);
    }

    private function policyVersion(): string
    {
        $site = $this->documents->get('cms/site');
        $v = is_array($site) ? trim((string) ($site['privacyVersion'] ?? '')) : '';
        return $v !== '' ? $v : '2026-11-20';
    }
}
