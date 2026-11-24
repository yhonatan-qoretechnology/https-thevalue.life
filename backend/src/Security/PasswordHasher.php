<?php
declare(strict_types=1);

namespace TheValue\Security;

/**
 * Hash de contraseñas: Argon2id si PHP lo tiene, si no bcrypt (coste 12).
 * Los hashes antiguos se actualizan solos al iniciar sesión (needsRehash).
 */
final class PasswordHasher
{
    public const MIN = 8;
    public const MAX = 200;

    private string $algo;
    private array $options;

    public function __construct()
    {
        if (defined('PASSWORD_ARGON2ID')) {
            $this->algo = PASSWORD_ARGON2ID;
            $this->options = [];
        } else {
            $this->algo = PASSWORD_BCRYPT;
            $this->options = ['cost' => 12];
        }
    }

    public function hash(string $plain): string
    {
        return password_hash($plain, $this->algo, $this->options);
    }

    public function verify(string $plain, string $hash): bool
    {
        return $plain !== '' && $hash !== '' && password_verify($plain, $hash);
    }

    public function needsRehash(string $hash): bool
    {
        return password_needs_rehash($hash, $this->algo, $this->options);
    }

    public function isAcceptable(string $plain): bool
    {
        $len = strlen($plain);
        return $len >= self::MIN && $len <= self::MAX;
    }

    /** Gasta el mismo tiempo que una comprobación real: no delata qué correos existen. */
    public function burn(string $plain): void
    {
        password_hash($plain, $this->algo, $this->options);
    }
}
