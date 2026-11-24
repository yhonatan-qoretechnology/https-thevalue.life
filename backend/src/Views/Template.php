<?php
declare(strict_types=1);

namespace TheValue\Views;

/**
 * Renderiza vistas PHP de backend/views/.
 * Dentro de cada vista hay tres ayudantes:
 *   $e($texto)            escapa HTML (úsalo con todo dato variable)
 *   $partial('web/...')   incluye otra vista (cabecera, pie, una página…)
 *   $asset('assets/...')  ruta pública con ?v=<fecha del archivo>, para que el navegador
 *                         descargue la versión nueva en cuanto cambia (sin tocar ?v= a mano)
 */
final class Template
{
    public function __construct(private string $dir, private string $publicRoot = '')
    {
    }

    public function render(string $name, array $vars = []): string
    {
        if (!preg_match('#^[a-z0-9_-]+(/[a-z0-9_-]+)*$#', $name)) {
            throw new \InvalidArgumentException('Nombre de vista no válido: ' . $name);
        }
        $file = $this->dir . '/' . $name . '.php';
        if (!is_file($file)) {
            throw new \RuntimeException('No existe la vista: ' . $name);
        }
        $helpers = [
            'e' => static fn (mixed $s): string => htmlspecialchars((string) $s, ENT_QUOTES | ENT_SUBSTITUTE, 'UTF-8'),
            'partial' => fn (string $view, array $more = []): string => $this->render($view, $more + $vars),
            // assetBase: prefijo para páginas que no están en la raíz (las del panel, en app/, usan '../').
            'asset' => fn (string $path): string => htmlspecialchars((string) ($vars['assetBase'] ?? ''), ENT_QUOTES, 'UTF-8') . $this->asset($path),
        ];
        return (static function (string $__file, array $__vars): string {
            extract($__vars, EXTR_SKIP);
            ob_start();
            try {
                require $__file;
                return (string) ob_get_clean();
            } catch (\Throwable $t) {
                ob_end_clean();
                throw $t;
            }
        })($file, $helpers + $vars);
    }

    private function asset(string $path): string
    {
        $path = ltrim($path, '/');
        if (!preg_match('#^[A-Za-z0-9_./-]+$#', $path) || str_contains($path, '..')) {
            throw new \InvalidArgumentException('Ruta de recurso no válida: ' . $path);
        }
        $file = $this->publicRoot . '/' . $path;
        $v = is_file($file) ? (string) filemtime($file) : '';
        return htmlspecialchars($path . ($v !== '' ? '?v=' . $v : ''), ENT_QUOTES, 'UTF-8');
    }
}
