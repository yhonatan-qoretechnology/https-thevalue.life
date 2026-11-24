<?php
declare(strict_types=1);

namespace TheValue\Support;

final class Json
{
    public const FLAGS = JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES | JSON_PRESERVE_ZERO_FRACTION | JSON_INVALID_UTF8_SUBSTITUTE;
    public const DEPTH = 512;

    public static function encode(mixed $value): string
    {
        $json = json_encode($value, self::FLAGS, self::DEPTH);
        if ($json === false) {
            throw new \RuntimeException('No se pudo convertir a JSON: ' . json_last_error_msg());
        }
        return $json;
    }

    /** JSON → array asociativo, o null si no es un objeto/array JSON válido. */
    public static function toArray(?string $json): ?array
    {
        if ($json === null || $json === '') {
            return null;
        }
        $data = json_decode($json, true, self::DEPTH);
        return is_array($data) ? $data : null;
    }

    /** JSON → stdClass/array (conserva la diferencia entre {} y []). */
    public static function toObject(?string $json): mixed
    {
        if ($json === null || $json === '') {
            return null;
        }
        return json_decode($json, false, self::DEPTH);
    }
}
