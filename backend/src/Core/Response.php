<?php
declare(strict_types=1);

namespace TheValue\Core;

use TheValue\Support\Json;

/** Respuesta HTTP. Los controladores la devuelven; solo el punto de entrada la envía. */
final class Response
{
    /** @param array<string,string> $headers */
    private function __construct(private int $status, private string $body, private array $headers)
    {
    }

    public static function json(array|object $data, int $status = 200): self
    {
        return self::rawJson(Json::encode($data), $status);
    }

    /** JSON ya serializado (lo usa la sincronización para no decodificar y recodificar cada documento). */
    public static function rawJson(string $json, int $status = 200): self
    {
        return new self($status, $json, ['Content-Type' => 'application/json; charset=utf-8']);
    }

    public static function text(string $text, int $status = 200): self
    {
        return new self($status, $text, ['Content-Type' => 'text/plain; charset=utf-8']);
    }

    public static function html(string $html, int $status = 200): self
    {
        return new self($status, $html, ['Content-Type' => 'text/html; charset=utf-8']);
    }

    public static function empty(int $status = 204): self
    {
        return new self($status, '', []);
    }

    public function withHeaders(array $headers): self
    {
        $clone = clone $this;
        foreach ($headers as $name => $value) {
            // Una cabecera nunca lleva saltos de línea (inyección de cabeceras).
            $clone->headers[(string) $name] = str_replace(["\r", "\n"], '', (string) $value);
        }
        return $clone;
    }

    /** Añade cabeceras solo si la respuesta no las trae ya. */
    public function withDefaultHeaders(array $headers): self
    {
        return $this->withHeaders(array_diff_key($headers, $this->headers));
    }

    public function status(): int
    {
        return $this->status;
    }

    public function body(): string
    {
        return $this->body;
    }

    public function header(string $name): ?string
    {
        return $this->headers[$name] ?? null;
    }

    public function send(): void
    {
        if (!headers_sent()) {
            http_response_code($this->status);
            header_remove('X-Powered-By');
            foreach ($this->headers as $name => $value) {
                header($name . ': ' . $value);
            }
        }
        echo $this->body;
    }
}
