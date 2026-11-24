<?php
/**
 * Arranque común de la API e install.php: errores, autoload, .env y contenedor.
 * Devuelve la instancia de TheValue\Core\App.
 */
declare(strict_types=1);

if (!defined('TV_ENTRY') && PHP_SAPI !== 'cli') {
    http_response_code(403);
    exit;
}

define('TV_BACKEND', __DIR__);
define('TV_ROOT', dirname(__DIR__));

/* ---------- Errores: nunca en pantalla, siempre al registro ---------- */
ini_set('display_errors', '0');
ini_set('display_startup_errors', '0');
ini_set('log_errors', '1');
ini_set('zend.exception_ignore_args', '1');   // los argumentos (contraseñas, claves) no salen en las trazas
error_reporting(E_ALL);
$tvLogDir = TV_BACKEND . '/storage/logs';
if (is_dir($tvLogDir) && is_writable($tvLogDir)) {
    ini_set('error_log', $tvLogDir . '/php-' . gmdate('Y-m') . '.log');
}
if (PHP_SAPI !== 'cli') {
    header_remove('X-Powered-By');
    // Último recurso: cualquier error no capturado se registra y el cliente solo ve un 500 genérico.
    set_exception_handler(static function (\Throwable $e): void {
        error_log('[The Value] ' . get_class($e) . ': ' . $e->getMessage() . ' @ ' . $e->getFile() . ':' . $e->getLine());
        if (!headers_sent()) {
            http_response_code(500);
            header('Content-Type: text/plain; charset=utf-8');
        }
        echo 'Error del servidor.';
    });
}
date_default_timezone_set('UTC');   // las fechas internas van en UTC; la zona del usuario se aplica al mostrarlas
if (function_exists('mb_internal_encoding')) {
    mb_internal_encoding('UTF-8');
}

/* ---------- Autoload PSR-4: TheValue\X\Y → backend/src/X/Y.php ---------- */
spl_autoload_register(static function (string $class): void {
    $prefix = 'TheValue\\';
    if (strncmp($class, $prefix, strlen($prefix)) !== 0) {
        return;
    }
    $relative = substr($class, strlen($prefix));
    if (!preg_match('/^[A-Za-z0-9_\\\\]+$/', $relative)) {
        return;
    }
    $file = TV_BACKEND . '/src/' . str_replace('\\', '/', $relative) . '.php';
    if (is_file($file)) {
        require $file;
    }
});

/* ---------- .env: fuera de public_html si se puede ---------- */
// Orden: variable TV_ENV_FILE → carpeta superior a la web (recomendado en Hostinger) → raíz del proyecto.
$tvEnvFile = \TheValue\Core\Env::load([
    (string) getenv('TV_ENV_FILE'),
    dirname(TV_ROOT) . '/.env.thevalue',
    TV_ROOT . '/.env',
]);
if ($tvEnvFile === null) {
    error_log('[The Value] No se encontró el archivo .env (copia .env.example a .env).');
}

$tvConfig = new \TheValue\Core\Config(require TV_BACKEND . '/config/app.php');

return new \TheValue\Core\App($tvConfig, require TV_BACKEND . '/config/services.php');
