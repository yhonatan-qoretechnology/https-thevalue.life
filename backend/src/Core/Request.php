<?php
declare(strict_types=1);

namespace TheValue\Core;

use TheValue\Security\IpRange;
use TheValue\Support\Json;
use TheValue\Support\Str;

/** Petición HTTP entrante. Todo lo que llega del cliente se lee desde aquí, ya acotado. */
final class Request
{
    private ?array $input = null;

    public function __construct(
        private array $server,
        private array $query,
        private array $post,
        private array $files,
        private int $maxBody = 10485760,
        private array $trustedProxies = [],
        private ?string $raw = null
    ) {
    }

    public static function fromGlobals(Config $config): self
    {
        return new self(
            $_SERVER,
            $_GET,
            $_POST,
            $_FILES,
            max(1, $config->int('max_body_mb', 10)) * 1048576,
            (array) $config->get('trusted_proxies', [])
        );
    }

    public function method(): string
    {
        return strtoupper((string) ($this->server['REQUEST_METHOD'] ?? 'GET'));
    }

    /** Ruta de la API: api/?r=<ruta> */
    public function route(): string
    {
        return trim($this->query('r', 80), '/');
    }

    public function query(string $key, int $max = 500): string
    {
        $v = $this->query[$key] ?? '';
        return is_string($v) ? Str::sub(trim($v), $max) : '';
    }

    public function queryInt(string $key, int $default = 0): int
    {
        $v = $this->query[$key] ?? null;
        return (is_string($v) && preg_match('/^-?\d{1,18}$/', trim($v))) ? (int) trim($v) : $default;
    }

    /** Cuerpo crudo, con tope de tamaño para no agotar la memoria. */
    public function raw(): string
    {
        if ($this->raw !== null) {
            return $this->raw;
        }
        $declared = (int) ($this->server['CONTENT_LENGTH'] ?? 0);
        if ($declared > $this->maxBody) {
            throw new HttpException(413, 'too_large', 'Demasiados datos en una sola vez.');
        }
        $body = file_get_contents('php://input', false, null, 0, $this->maxBody + 1);
        $body = $body === false ? '' : $body;
        if (strlen($body) > $this->maxBody) {
            throw new HttpException(413, 'too_large', 'Demasiados datos en una sola vez.');
        }
        return $this->raw = $body;
    }

    /** Datos del cuerpo: JSON o formulario. */
    public function input(): array
    {
        if ($this->input !== null) {
            return $this->input;
        }
        $type = (string) ($this->server['CONTENT_TYPE'] ?? '');
        if (stripos($type, 'multipart/form-data') !== false) {
            return $this->input = $this->post;
        }
        $raw = $this->raw();
        if (stripos($type, 'application/json') !== false || ($raw !== '' && $raw[0] === '{')) {
            return $this->input = Json::toArray($raw) ?? [];
        }
        return $this->input = $this->post;
    }

    public function has(string $key): bool
    {
        return array_key_exists($key, $this->input());
    }

    public function in(string $key, mixed $default = ''): mixed
    {
        $in = $this->input();
        return array_key_exists($key, $in) ? $in[$key] : $default;
    }

    /** Texto recortado y con longitud máxima. Cualquier otro tipo (array, objeto, bool) da ''. */
    public function str(string $key, int $max = 500): string
    {
        $v = $this->in($key, '');
        if (!is_string($v) && !is_int($v) && !is_float($v)) {
            return '';
        }
        return Str::sub(trim((string) $v), $max);
    }

    public function flag(string $key): bool
    {
        return (bool) $this->in($key, false);
    }

    /** Valor tal cual (para contraseñas: no se recortan espacios). Solo string. */
    public function secret(string $key): string
    {
        $v = $this->in($key, '');
        return is_string($v) ? $v : '';
    }

    public function header(string $name): string
    {
        $key = 'HTTP_' . strtoupper(str_replace('-', '_', $name));
        return (string) ($this->server[$key] ?? '');
    }

    public function server(string $key): string
    {
        $v = $this->server[$key] ?? '';
        return is_scalar($v) ? (string) $v : '';
    }

    public function bearer(): string
    {
        $h = $this->server['HTTP_AUTHORIZATION'] ?? ($this->server['REDIRECT_HTTP_AUTHORIZATION'] ?? '');
        $h = is_string($h) ? $h : '';
        return stripos($h, 'Bearer ') === 0 ? trim(substr($h, 7)) : '';
    }

    /**
     * IP del cliente. Solo se cree a X-Forwarded-For si la conexión viene de un proxy
     * de confianza (TRUSTED_PROXIES en .env); si no, cualquiera podría falsearla.
     */
    public function ip(): string
    {
        $remote = (string) ($this->server['REMOTE_ADDR'] ?? '0.0.0.0');
        if ($this->trustedProxies && IpRange::matches($remote, $this->trustedProxies)) {
            $chain = array_reverse(array_map('trim', explode(',', (string) ($this->server['HTTP_X_FORWARDED_FOR'] ?? ''))));
            foreach ($chain as $ip) {
                if (!filter_var($ip, FILTER_VALIDATE_IP)) {
                    break;
                }
                if (!IpRange::matches($ip, $this->trustedProxies)) {
                    return substr($ip, 0, 45);
                }
            }
        }
        return substr($remote, 0, 45);
    }

    public function userAgent(int $max = 250): string
    {
        return Str::sub((string) ($this->server['HTTP_USER_AGENT'] ?? ''), $max);
    }

    public function file(string $key): ?array
    {
        $f = $this->files[$key] ?? null;
        return is_array($f) ? $f : null;
    }

    public function origin(): string
    {
        return (string) ($this->server['HTTP_ORIGIN'] ?? '');
    }

    public function host(): string
    {
        return (string) ($this->server['HTTP_HOST'] ?? '');
    }

    public function scriptName(): string
    {
        return (string) ($this->server['SCRIPT_NAME'] ?? '');
    }

    public function isHttps(): bool
    {
        $https = (string) ($this->server['HTTPS'] ?? '');
        return ($https !== '' && strtolower($https) !== 'off') || (int) ($this->server['SERVER_PORT'] ?? 0) === 443;
    }

    public function cookie(string $name): string
    {
        $v = $_COOKIE[$name] ?? '';
        return is_string($v) ? $v : '';
    }
}
