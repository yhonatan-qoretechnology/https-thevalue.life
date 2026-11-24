<?php
declare(strict_types=1);

namespace TheValue\Security;

/**
 * ¿La versión de PHP del servidor tiene los parches de seguridad de 2026?
 *
 * - PHP2Shell (CVE-2026-109618 / CVE-2026-109619): RCE explotada (CISA KEV, 26-10-2026).
 *   Afecta de 5.4 a 8.5.11 y ninguna configuración la mitiga del todo.
 * - Publicación del 19-11-2026 (18 fallos): CVE-2026-129289 (request smuggling en PHP-FPM),
 *   CVE-2026-115560 / CVE-2026-126714 (sesiones, posible RCE), CVE-2026-129496 (zona horaria).
 *
 * Versiones mínimas con todo corregido. PHP 8.1 o anterior ya no recibe parches.
 */
final class PhpVersionCheck
{
    public const PATCHED = ['8.2' => '8.2.36', '8.3' => '8.3.37', '8.4' => '8.4.28', '8.5' => '8.5.13'];

    /** @return array{ok:bool,message:string} */
    public static function status(string $version = PHP_VERSION): array
    {
        $branch = implode('.', array_slice(explode('.', $version), 0, 2));
        $min = self::PATCHED[$branch] ?? null;
        if ($min === null) {
            return version_compare($version, self::PATCHED['8.5'], '>')
                ? ['ok' => true, 'message' => 'PHP ' . $version]
                : ['ok' => false, 'message' => 'PHP ' . $version . ' ya no recibe parches de seguridad (PHP2Shell, CVE-2026-109618). Sube a PHP 8.4.28+ o 8.5.13+.'];
        }
        return version_compare($version, $min, '>=')
            ? ['ok' => true, 'message' => 'PHP ' . $version . ' con los parches de noviembre de 2026']
            : ['ok' => false, 'message' => 'PHP ' . $version . ' es vulnerable (PHP2Shell y fallos del 19-11-2026). Actualiza al menos a ' . $min . '.'];
    }
}
