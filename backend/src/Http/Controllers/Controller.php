<?php
declare(strict_types=1);

namespace TheValue\Http\Controllers;

use TheValue\Core\App;
use TheValue\Core\Request;
use TheValue\Core\Response;
use TheValue\Services\AuthService;
use TheValue\Views\UserView;

/**
 * Base de los controladores. Un controlador solo: lee la petición, llama a servicios
 * y devuelve una respuesta. La lógica de negocio vive en Services/ y el SQL en Models/.
 */
abstract class Controller
{
    protected AuthService $auth;
    protected UserView $userView;

    public function __construct(protected App $app)
    {
        $this->auth = $app->get(AuthService::class);
        $this->userView = $app->get(UserView::class);
    }

    protected function ok(array $data = []): Response
    {
        return Response::json(['ok' => true] + $data);
    }

    /** Usuario de la sesión (el middleware 'auth' ya comprobó que existe). */
    protected function user(Request $request): array
    {
        return $this->auth->user($request);
    }
}
