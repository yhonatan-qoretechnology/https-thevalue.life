<?php
/**
 * The Value — web pública (controlador frontal).
 * Solo arranca la aplicación y entrega la vista: el HTML está en backend/views/web/,
 * los estilos en assets/web/css/ y el JavaScript en assets/web/js/.
 */
declare(strict_types=1);

define('TV_ENTRY', true);

$app = require __DIR__ . '/backend/bootstrap.php';
(new \TheValue\Http\Controllers\WebController($app))->home($app->request())->send();
