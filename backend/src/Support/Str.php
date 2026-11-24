<?php
declare(strict_types=1);

namespace TheValue\Support;

final class Str
{
    public static function sub(string $s, int $max): string
    {
        return function_exists('mb_substr') ? mb_substr($s, 0, $max, 'UTF-8') : substr($s, 0, $max);
    }

    public static function len(string $s): int
    {
        return function_exists('mb_strlen') ? mb_strlen($s, 'UTF-8') : strlen($s);
    }

    public static function lower(string $s): string
    {
        return function_exists('mb_strtolower') ? mb_strtolower($s, 'UTF-8') : strtolower($s);
    }

    /** Escapa % y _ para LIKE (con ESCAPE '!', igual en MySQL y SQLite). */
    public static function likeEscape(string $s): string
    {
        return str_replace(['!', '%', '_'], ['!!', '!%', '!_'], $s);
    }

    public static function firstWord(string $s, int $max = 40): string
    {
        $parts = preg_split('/\s+/u', trim($s));
        return ($parts && $parts[0] !== '') ? self::sub($parts[0], $max) : '';
    }

    public static function maskEmail(string $email): string
    {
        $parts = explode('@', $email, 2);
        if (count($parts) < 2) {
            return $email;
        }
        $name = $parts[0];
        $masked = strlen($name) <= 2
            ? substr($name, 0, 1) . '*'
            : substr($name, 0, 2) . str_repeat('*', min(6, strlen($name) - 2));
        return $masked . '@' . $parts[1];
    }

    public static function digits(string $s): string
    {
        return (string) preg_replace('/\D+/', '', $s);
    }
}
