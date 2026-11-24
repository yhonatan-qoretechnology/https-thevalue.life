<?php
declare(strict_types=1);

namespace TheValue\Core;

/** Configuración de solo lectura con acceso por puntos: get('stripe.secret_key'). */
final class Config
{
    public function __construct(private array $items)
    {
    }

    public function get(string $key, mixed $default = null): mixed
    {
        $cur = $this->items;
        foreach (explode('.', $key) as $k) {
            if (!is_array($cur) || !array_key_exists($k, $cur)) {
                return $default;
            }
            $cur = $cur[$k];
        }
        return $cur;
    }

    public function str(string $key, string $default = ''): string
    {
        $v = $this->get($key, $default);
        return is_scalar($v) ? trim((string) $v) : $default;
    }

    public function int(string $key, int $default = 0): int
    {
        $v = $this->get($key, $default);
        return is_numeric($v) ? (int) $v : $default;
    }

    public function bool(string $key, bool $default = false): bool
    {
        return (bool) $this->get($key, $default);
    }

    public function isProduction(): bool
    {
        return $this->str('env', 'production') === 'production';
    }
}
