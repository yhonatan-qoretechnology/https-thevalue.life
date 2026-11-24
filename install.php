<?php
/**
 * The Value — instalación (se usa una sola vez).
 * Necesita INSTALL_TOKEN en el archivo .env. Cuando termines, BORRA este archivo
 * y quita INSTALL_TOKEN del .env.
 */
declare(strict_types=1);

define('TV_ENTRY', true);

$app = require __DIR__ . '/backend/bootstrap.php';
(new \TheValue\Http\Controllers\InstallController($app))->handle($app->request())->send();
