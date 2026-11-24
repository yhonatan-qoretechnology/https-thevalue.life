<?php
/**
 * The Value — panel (controlador frontal).
 * La vista está en backend/views/panel/layout.php; los estilos en assets/panel/css/
 * y el JavaScript en assets/panel/js/ (app.js se construye con backend/bin/build-app.php).
 */
declare(strict_types=1);

define('TV_ENTRY', true);

$app = require dirname(__DIR__) . '/backend/bootstrap.php';
(new \TheValue\Http\Controllers\PanelController($app))->index($app->request())->send();
