<?php
/**
 * The Value — «Un recuerdo para su Mapa de Vida» (controlador frontal).
 * Página pública, sin cuenta. Vista: backend/views/panel/recuerdo.php;
 * estilos: assets/panel/css/recuerdo.css; lógica: assets/panel/js/recuerdo.js.
 */
declare(strict_types=1);

define('TV_ENTRY', true);

$app = require dirname(__DIR__) . '/backend/bootstrap.php';
(new \TheValue\Http\Controllers\PanelController($app))->recuerdo($app->request())->send();
