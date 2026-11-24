<?php
declare(strict_types=1);

namespace TheValue\Support;

/** Identificadores y tokens con random_bytes (CSPRNG). */
final class Ids
{
    public static function make(string $prefix): string
    {
        return $prefix . '_' . bin2hex(random_bytes(12));
    }

    /** Token de 64 caracteres hex (256 bits). */
    public static function token(): string
    {
        return bin2hex(random_bytes(32));
    }

    public static function isUserId(string $id): bool
    {
        return (bool) preg_match('/^u_[a-f0-9]{24}$/', $id);
    }

    public static function isToken(string $token): bool
    {
        return (bool) preg_match('/^[a-f0-9]{64}$/', $token);
    }

    /** Color de avatar estable a partir de una semilla. */
    public static function color(string $seed): string
    {
        $palette = ['#7A3FB0', '#C8566F', '#F07A27', '#3E7CB1', '#2E9E6A', '#B0803F', '#6D4399', '#D45D8A'];
        return $palette[hexdec(substr(md5($seed), 0, 4)) % count($palette)];
    }
}
