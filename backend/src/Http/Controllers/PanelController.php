<?php
declare(strict_types=1);

namespace TheValue\Http\Controllers;

use TheValue\Core\App;
use TheValue\Core\Request;
use TheValue\Core\Response;
use TheValue\Security\SecurityHeaders;
use TheValue\Views\Template;

/**
 * Páginas del panel (carpeta app/).
 *  - index:    el shell de la aplicación; el contenido lo pinta assets/panel/js/app.js.
 *  - recuerdo: la página pública donde otra persona deja un recuerdo para el Mapa de Vida
 *              (sin cuenta; habla con api/?r=mv/recuerdo).
 * Las dos están en app/, así que sus recursos se piden con el prefijo '../'.
 */
final class PanelController
{
    private const ASSET_BASE = '../';

    public function __construct(private App $app)
    {
    }

    public function index(Request $request): Response
    {
        return $this->page('panel/layout', $request);
    }

    public function recuerdo(Request $request): Response
    {
        // La página no debe filtrar el token del enlace a otros sitios.
        return $this->page('panel/recuerdo', $request)->withHeaders(['Referrer-Policy' => 'no-referrer']);
    }

    private function page(string $view, Request $request): Response
    {
        $html = $this->app->get(Template::class)->render($view, ['assetBase' => self::ASSET_BASE]);
        return Response::html($html)->withHeaders(SecurityHeaders::web($request));
    }
}
