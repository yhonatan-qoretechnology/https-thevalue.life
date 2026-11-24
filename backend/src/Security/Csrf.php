<?php
declare(strict_types=1);

namespace TheValue\Security;

use TheValue\Core\Request;

/**
 * CSRF para formularios HTML (el instalador). Doble envío firmado:
 * cookie HttpOnly con un valor aleatorio + campo oculto = HMAC(valor, APP_KEY).
 * (La API no lo necesita: usa un token en cabecera, que otra web no puede poner.)
 */
final class Csrf
{
    public const COOKIE = 'tv_csrf';

    public function __construct(private string $appKey)
    {
        if (strlen($appKey) < 32) {
            throw new \RuntimeException('APP_KEY falta o es demasiado corta (mínimo 32 caracteres).');
        }
    }

    /** @return array{nonce:string,field:string} */
    public function issue(Request $request): array
    {
        $nonce = $request->cookie(self::COOKIE);
        if (!preg_match('/^[a-f0-9]{64}$/', $nonce)) {
            $nonce = bin2hex(random_bytes(32));
        }
        return ['nonce' => $nonce, 'field' => $this->sign($nonce)];
    }

    public function cookieHeader(string $nonce, bool $secure): string
    {
        return self::COOKIE . '=' . $nonce . '; Path=/; HttpOnly; SameSite=Strict' . ($secure ? '; Secure' : '');
    }

    public function valid(Request $request, string $field): bool
    {
        $nonce = $request->cookie(self::COOKIE);
        return preg_match('/^[a-f0-9]{64}$/', $nonce) === 1 && hash_equals($this->sign($nonce), $field);
    }

    private function sign(string $nonce): string
    {
        return hash_hmac('sha256', 'csrf|' . $nonce, $this->appKey);
    }
}
