<?php
declare(strict_types=1);

namespace TheValue\Http\Controllers;

use TheValue\Core\App;
use TheValue\Core\Request;
use TheValue\Core\Response;
use TheValue\Security\SecurityHeaders;
use TheValue\Views\Template;

/**
 * Web pública (landing). Es una página con vistas por #hash (inicio, programa, membresía…):
 * el controlador compone el layout con sus partes y la entrega con cabeceras de seguridad.
 */
final class WebController
{
    public function __construct(private App $app)
    {
    }

    public function home(Request $request): Response
    {
        $html = $this->app->get(Template::class)->render('web/layout');
        return Response::html($html)->withHeaders(SecurityHeaders::web($request));
    }
}
