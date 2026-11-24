<?php
declare(strict_types=1);

namespace TheValue\Security;

use TheValue\Models\RateBucket;

/** Límite de intentos por clave (inicio de sesión, IA, registros, códigos…). */
final class RateLimiter
{
    public function __construct(private RateBucket $buckets)
    {
    }

    /** ¿Queda margen? (no cuenta un intento) */
    public function allows(string $key, int $limit): bool
    {
        $row = $this->buckets->find($key);
        return !$row || (int) $row['reset_at'] <= time() || (int) $row['n'] < $limit;
    }

    /** Cuenta un intento. Devuelve false si ya se pasó del límite. */
    public function hit(string $key, int $limit, int $windowSeconds): bool
    {
        $now = time();
        $row = $this->buckets->find($key);
        if (!$row || (int) $row['reset_at'] <= $now) {
            $this->buckets->restart($key, $now + $windowSeconds);
            if (random_int(1, 40) === 1) {
                $this->buckets->purgeOlderThan($now - 86400);
            }
            return true;
        }
        if ((int) $row['n'] >= $limit) {
            return false;
        }
        $this->buckets->increment($key);
        return true;
    }

    public function clear(string $key): void
    {
        $this->buckets->delete($key);
    }
}
