<?php
/**
 * The Value API — punto de entrada único (front controller).
 * Todas las llamadas son api/?r=<ruta> y responden JSON. Las rutas están en backend/config/routes.php.
 */
declare(strict_types=1);

define('TV_ENTRY', true);

$app = require dirname(__DIR__) . '/backend/bootstrap.php';
$app->get(\TheValue\Core\Kernel::class)->handle($app->request())->send();
