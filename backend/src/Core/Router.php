<?php
declare(strict_types=1);

namespace TheValue\Core;

/** Tabla de rutas: ruta → métodos permitidos, controlador y middleware. */
final class Router
{
    private const ANY = ['GET', 'POST'];

    /** @var array<string,array{methods:string[],handler:array{0:class-string,1:string},middleware:string[]}> */
    private array $routes = [];
    /** @var string[] */
    private array $stack = [];

    public function get(string $path, array $handler): void
    {
        $this->add($path, ['GET'], $handler);
    }

    public function post(string $path, array $handler): void
    {
        $this->add($path, ['POST'], $handler);
    }

    /** GET o POST (rutas de lectura que la app llama de las dos formas). */
    public function any(string $path, array $handler): void
    {
        $this->add($path, self::ANY, $handler);
    }

    /** Las rutas definidas dentro de $fn heredan este middleware. */
    public function group(array $middleware, callable $fn): void
    {
        $before = $this->stack;
        $this->stack = array_merge($this->stack, $middleware);
        $fn($this);
        $this->stack = $before;
    }

    public function add(string $path, array $methods, array $handler): void
    {
        if (isset($this->routes[$path])) {
            throw new \LogicException('Ruta repetida: ' . $path);
        }
        $this->routes[$path] = ['methods' => $methods, 'handler' => $handler, 'middleware' => $this->stack];
    }

    public function match(string $path): ?array
    {
        return $this->routes[$path] ?? null;
    }

    public function all(): array
    {
        return $this->routes;
    }
}
