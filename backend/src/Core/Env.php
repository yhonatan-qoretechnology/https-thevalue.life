<?php
declare(strict_types=1);

namespace TheValue\Core;

/**
 * Lector del archivo .env (sin dependencias).
 *
 * - Los valores se guardan solo en memoria: no se copian a $_ENV, $_SERVER ni putenv(),
 *   así no aparecen en phpinfo(), en volcados de error ni en procesos hijos.
 * - Una variable de entorno real del servidor tiene prioridad sobre el archivo.
 * - No interpola ${VARIABLES}: lo que escribes es lo que se lee.
 */
final class Env
{
    /** @var array<string,string> */
    private static array $vars = [];
    private static ?string $file = null;

    /** Carga el primer archivo que exista de la lista. Devuelve su ruta o null. */
    public static function load(array $candidates): ?string
    {
        foreach ($candidates as $path) {
            if (is_string($path) && $path !== '' && is_file($path) && is_readable($path)) {
                $content = file_get_contents($path);
                self::$vars = $content === false ? [] : self::parse($content);
                return self::$file = $path;
            }
        }
        return null;
    }

    public static function file(): ?string
    {
        return self::$file;
    }

    /** @return array<string,string> */
    public static function parse(string $content): array
    {
        if (strncmp($content, "\xEF\xBB\xBF", 3) === 0) {
            $content = substr($content, 3);
        }
        $vars = [];
        foreach (explode("\n", str_replace(["\r\n", "\r"], "\n", $content)) as $line) {
            $line = trim($line);
            if ($line === '' || $line[0] === '#') {
                continue;
            }
            if (strncmp($line, 'export ', 7) === 0) {
                $line = ltrim(substr($line, 7));
            }
            $eq = strpos($line, '=');
            if ($eq === false) {
                continue;
            }
            $key = trim(substr($line, 0, $eq));
            if (!preg_match('/^[A-Za-z_][A-Za-z0-9_]*$/', $key)) {
                continue;
            }
            $vars[$key] = self::value(trim(substr($line, $eq + 1)));
        }
        return $vars;
    }

    private static function value(string $raw): string
    {
        if ($raw === '') {
            return '';
        }
        $quote = $raw[0];
        if ($quote === '"' || $quote === "'") {
            $end = self::closingQuote($raw, $quote);
            if ($end !== null) {
                $inner = substr($raw, 1, $end - 1);
                return $quote === "'" ? $inner
                    : strtr($inner, ['\\n' => "\n", '\\r' => "\r", '\\t' => "\t", '\\"' => '"', '\\\\' => '\\']);
            }
        }
        $hash = strpos($raw, ' #');
        return trim($hash === false ? $raw : substr($raw, 0, $hash));
    }

    private static function closingQuote(string $s, string $quote): ?int
    {
        $len = strlen($s);
        for ($i = 1; $i < $len; $i++) {
            if ($quote === '"' && $s[$i] === '\\') {
                $i++;
                continue;
            }
            if ($s[$i] === $quote) {
                return $i;
            }
        }
        return null;
    }

    public static function str(string $key, string $default = ''): string
    {
        $real = getenv($key);
        if ($real !== false) {
            return $real;
        }
        return self::$vars[$key] ?? $default;
    }

    public static function bool(string $key, bool $default = false): bool
    {
        $v = strtolower(trim(self::str($key, '')));
        if ($v === '') {
            return $default;
        }
        return in_array($v, ['1', 'true', 'yes', 'on', 'si', 'sí'], true);
    }

    public static function int(string $key, int $default = 0): int
    {
        $v = trim(self::str($key, ''));
        return preg_match('/^-?\d+$/', $v) ? (int) $v : $default;
    }

    /** Lista separada por comas. @return string[] */
    public static function list(string $key): array
    {
        $out = [];
        foreach (explode(',', self::str($key, '')) as $item) {
            $item = trim($item);
            if ($item !== '') {
                $out[] = $item;
            }
        }
        return $out;
    }
}
