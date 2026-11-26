<?php
declare(strict_types=1);

namespace TheValue\Support;

/**
 * País de la cuenta. Decide, entre otras cosas, qué base de alimentos usa la app
 * (assets/panel/data/alimentos-<código>.json).
 *
 * Para añadir un país: súmalo a SUPPORTED (y sus nombres a ALIASES) y sube su archivo de alimentos.
 */
final class Country
{
    /** Código ISO 3166-1 alfa-2 → nombre. */
    public const SUPPORTED = ['CO' => 'Colombia', 'ES' => 'España'];

    /** Nombres que se aceptan además del código (ya en mayúsculas). */
    private const ALIASES = ['COLOMBIA' => 'CO', 'ESPAÑA' => 'ES', 'ESPANA' => 'ES', 'SPAIN' => 'ES'];

    /** Devuelve el código admitido ('CO', 'ES'…) o '' si no se reconoce. */
    public static function normalize(mixed $value): string
    {
        if (!is_string($value)) {
            return '';
        }
        $v = mb_strtoupper(trim($value), 'UTF-8');   // mb_: «españa» → «ESPAÑA» (strtoupper no pasa la ñ)
        $v = self::ALIASES[$v] ?? $v;
        return isset(self::SUPPORTED[$v]) ? $v : '';
    }
}
