<?php
declare(strict_types=1);

namespace TheValue\Security;

use TheValue\Core\Config;
use TheValue\Core\Request;

/** Cabeceras de seguridad de la API y de las páginas PHP (instalador). */
final class SecurityHeaders
{
    public static function common(Request $request): array
    {
        $h = [
            'X-Content-Type-Options' => 'nosniff',
            'Referrer-Policy' => 'same-origin',
            'X-Frame-Options' => 'DENY',
            'Permissions-Policy' => 'camera=(), microphone=(), geolocation=(), interest-cohort=()',
            'Cross-Origin-Opener-Policy' => 'same-origin',
            'Cache-Control' => 'no-store, max-age=0',
        ];
        if ($request->isHttps()) {
            $h['Strict-Transport-Security'] = 'max-age=31536000; includeSubDomains';
        }
        return $h;
    }

    /** La API solo devuelve datos: el navegador no debe ejecutar ni incrustar nada de ella. */
    public static function api(Request $request, Config $config): array
    {
        $h = self::common($request) + [
            'Content-Security-Policy' => "default-src 'none'; frame-ancestors 'none'; base-uri 'none'; form-action 'none'",
            'Cross-Origin-Resource-Policy' => 'same-origin',
        ];
        $origin = $request->origin();
        $allowed = (array) $config->get('cors_origins', []);
        if ($origin !== '' && in_array($origin, $allowed, true)) {
            $h['Access-Control-Allow-Origin'] = $origin;
            $h['Vary'] = 'Origin';
            $h['Access-Control-Allow-Headers'] = 'Content-Type, X-TV-Token, Authorization';
            $h['Access-Control-Allow-Methods'] = 'GET, POST, OPTIONS';
            $h['Access-Control-Max-Age'] = '600';
            $h['Cross-Origin-Resource-Policy'] = 'cross-origin';
        }
        return $h;
    }

    /**
     * Web pública: se puede guardar en caché (revalidando), se deja enmarcar solo por el propio sitio
     * y no envía la dirección completa a otros sitios.
     */
    public static function web(Request $request): array
    {
        return [
            'Cache-Control' => 'no-cache',
            'X-Frame-Options' => 'SAMEORIGIN',
            'Referrer-Policy' => 'strict-origin-when-cross-origin',
        ] + self::common($request);
    }

    /** Página HTML generada por PHP (instalador): solo su propia hoja de estilos y formularios a sí misma. */
    public static function page(Request $request): array
    {
        return self::common($request) + [
            'Content-Security-Policy' => "default-src 'none'; style-src 'self'; img-src 'self' data:; form-action 'self'; frame-ancestors 'none'; base-uri 'none'",
        ];
    }
}
