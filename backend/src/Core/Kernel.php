<?php
declare(strict_types=1);

namespace TheValue\Core;

use TheValue\Database\SchemaManager;
use TheValue\Security\SecurityHeaders;
use TheValue\Services\AuthService;

/**
 * Ciclo de una petición a la API:
 * cabeceras de seguridad → ruta → método → middleware → controlador → JSON.
 */
final class Kernel
{
    public function __construct(private App $app, private Router $router)
    {
    }

    public function handle(Request $request): Response
    {
        $headers = SecurityHeaders::api($request, $this->app->config());
        if ($request->method() === 'OPTIONS') {
            return Response::empty(204)->withHeaders($headers);
        }
        return $this->dispatch($request)->withDefaultHeaders($headers);
    }

    private function dispatch(Request $request): Response
    {
        try {
            $path = $request->route() ?: 'ping';
            $route = $this->router->match($path);
            if ($route === null) {
                throw new HttpException(404, 'not_found', 'Ruta desconocida.');
            }
            $middleware = $route['middleware'];
            if (in_array('installed', $middleware, true)) {
                $this->runMiddleware('installed', $request);
            }
            if (!in_array($request->method(), $route['methods'], true)) {
                throw new HttpException(405, 'method_not_allowed', 'Método no permitido.');
            }
            foreach (array_diff($middleware, ['installed']) as $name) {
                $this->runMiddleware($name, $request);
            }
            [$class, $action] = $route['handler'];
            $controller = new $class($this->app);
            return $controller->$action($request);
        } catch (HttpException $e) {
            return Response::json($e->toArray(), $e->status());
        } catch (\Throwable $e) {
            error_log('[The Value API] ' . get_class($e) . ': ' . $e->getMessage() . ' @ ' . $e->getFile() . ':' . $e->getLine());
            $debug = $this->app->config()->bool('debug');
            return Response::json([
                'ok' => false,
                'error' => 'server_error',
                'message' => $debug ? $e->getMessage() : 'Error del servidor. Inténtalo de nuevo.',
            ], 500);
        }
    }

    private function runMiddleware(string $name, Request $request): void
    {
        switch ($name) {
            case 'installed':
                $schema = $this->app->get(SchemaManager::class);
                if (!$schema->isInstalled()) {
                    throw new HttpException(503, 'not_installed', 'El servidor aún no está instalado. Abre install.php.');
                }
                $schema->upgradeIfNeeded();
                return;
            case 'auth':
                $this->app->get(AuthService::class)->user($request);
                return;
            case 'admin':
                $this->app->get(AuthService::class)->requireAdmin($request);
                return;
        }
        throw new \LogicException('Middleware desconocido: ' . $name);
    }
}
