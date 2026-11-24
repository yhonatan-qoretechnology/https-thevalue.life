<?php
declare(strict_types=1);

namespace TheValue\Http\Controllers;

use TheValue\Core\HttpException;
use TheValue\Core\Request;
use TheValue\Core\Response;
use TheValue\Security\RateLimiter;
use TheValue\Services\MapaVidaService;

/**
 * app/recuerdo.php (assets/panel/js/recuerdo.js) llama aquí SIN cuenta:
 *   GET  ?r=mv/recuerdo&t=<token>  → nombre de pila de quien pide el recuerdo.
 *   POST ?r=mv/recuerdo {t, nombre, relacion, texto, anio, huella} → recuerdo "pendiente".
 */
final class MapaVidaController extends Controller
{
    public function recuerdo(Request $request): Response
    {
        $rate = $this->app->get(RateLimiter::class);
        $mapa = $this->app->get(MapaVidaService::class);
        $ip = $request->ip();

        if ($request->method() === 'GET') {
            if (!$rate->hit('mvq:' . $ip, 120, 3600)) {
                throw new HttpException(429, 'rate_limited', 'Demasiadas visitas en poco tiempo. Prueba de nuevo en un rato.');
            }
            return $this->ok($mapa->publicInfo($mapa->requireInvite($request->query('t', 64))));
        }

        if (!$rate->hit('mvp:' . $ip, 20, 3600)) {
            throw new HttpException(429, 'rate_limited', 'Has enviado muchos recuerdos seguidos. Prueba de nuevo en un rato.');
        }
        $token = strtolower($request->str('t', 64));
        $invite = $mapa->requireInvite($token);
        if ($request->str('web', 100) !== '') {
            return $this->ok();   // campo trampa: solo los robots lo rellenan
        }
        $mapa->contribute($token, $invite, [
            'nombre' => $request->str('nombre', 80),
            'texto' => $request->str('texto', 4000),
            'relacion' => $request->str('relacion', 60),
            'huella' => $request->str('huella', 1500),
            'anio' => (int) $request->str('anio', 6),
        ]);
        return $this->ok();
    }
}
