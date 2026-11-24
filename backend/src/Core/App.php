<?php
declare(strict_types=1);

namespace TheValue\Core;

/**
 * Contenedor de servicios. Cada servicio se crea una sola vez por petición,
 * a partir de las fábricas de backend/config/services.php.
 */
final class App
{
    public const VERSION = '2.0.0';

    /** @var array<string,object> */
    private array $instances = [];
    /** @var array<string,callable> */
    private array $factories;

    public function __construct(private Config $config, array $factories)
    {
        $this->factories = $factories;
        $this->instances[Config::class] = $config;
        $this->instances[self::class] = $this;
    }

    /**
     * @template T of object
     * @param class-string<T> $id
     * @return T
     */
    public function get(string $id): object
    {
        if (!isset($this->instances[$id])) {
            $factory = $this->factories[$id] ?? null;
            if ($factory === null) {
                throw new \LogicException('Servicio no registrado: ' . $id);
            }
            $this->instances[$id] = $factory($this);
        }
        return $this->instances[$id];
    }

    /** Sustituye un servicio (pruebas, CLI). */
    public function set(string $id, object $instance): void
    {
        $this->instances[$id] = $instance;
    }

    public function config(): Config
    {
        return $this->config;
    }

    public function request(): Request
    {
        return $this->get(Request::class);
    }
}
