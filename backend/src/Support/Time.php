<?php
declare(strict_types=1);

namespace TheValue\Support;

/** Fechas siempre en UTC. En la base de datos van como 'Y-m-d H:i:s'. */
final class Time
{
    public static function now(): string
    {
        return gmdate('Y-m-d H:i:s');
    }

    public static function ms(): int
    {
        return (int) floor(microtime(true) * 1000);
    }

    public static function dt(int $timestamp): string
    {
        return gmdate('Y-m-d H:i:s', $timestamp);
    }

    public static function ts(?string $datetime): int
    {
        if ($datetime === null || $datetime === '') {
            return 0;
        }
        $t = strtotime($datetime . ' UTC');
        return $t ?: 0;
    }

    public static function iso(?string $datetime): ?string
    {
        $t = self::ts($datetime);
        return $t ? self::isoFromTs($t) : null;
    }

    public static function isoFromTs(int $timestamp): string
    {
        return gmdate('Y-m-d\TH:i:s\Z', $timestamp);
    }

    /** Acepta "2026-12-01", ISO 8601 o vacío (null). Devuelve DATETIME UTC o null. */
    public static function parseInput(mixed $value): ?string
    {
        if (!is_string($value) || trim($value) === '') {
            return null;
        }
        $t = strtotime($value);
        return $t ? self::dt($t) : null;
    }
}
