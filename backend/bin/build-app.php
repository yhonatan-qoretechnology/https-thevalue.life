<?php
/**
 * Construye el panel: une los módulos de backend/resources/panel/ en los archivos que se publican.
 *
 *   backend/resources/panel/js/*.js   →  assets/panel/js/app.js     (en orden: 010-, 020-, …)
 *   backend/resources/panel/css/*.css →  assets/panel/css/style.css
 *
 * Uso:  php backend/bin/build-app.php          construye
 *       php backend/bin/build-app.php --check  solo comprueba que app.js y style.css están al día
 *
 * Por qué hay construcción: app.js es un único bloque de código (todo comparte el mismo ámbito),
 * así que no se puede cargar en varios <script> sin reescribirlo. Se edita por módulos en
 * backend/resources/panel/js/ y este script los une. Los módulos sueltos no son JavaScript válido por sí solos
 * (el primero abre el bloque y el último lo cierra): es normal.
 *
 * No hace falta tocar ningún ?v=: la vista añade la fecha del archivo y el navegador baja la versión nueva.
 */
declare(strict_types=1);

if (PHP_SAPI !== 'cli') {
    http_response_code(404);
    exit;
}

$root = dirname(__DIR__, 2);
$check = in_array('--check', $argv, true);
$targets = [
    ['src' => $root . '/backend/resources/panel/js', 'ext' => 'js', 'out' => $root . '/assets/panel/js/app.js'],
    ['src' => $root . '/backend/resources/panel/css', 'ext' => 'css', 'out' => $root . '/assets/panel/css/style.css'],
];

$stale = false;
foreach ($targets as $t) {
    $parts = glob($t['src'] . '/*.' . $t['ext']) ?: [];
    sort($parts, SORT_STRING);
    if (!$parts) {
        fwrite(STDERR, "No hay módulos en {$t['src']}\n");
        exit(1);
    }
    $content = '';
    foreach ($parts as $p) {
        $content .= file_get_contents($p);
    }
    $rel = substr($t['out'], strlen($root) + 1);
    $current = is_file($t['out']) ? file_get_contents($t['out']) : null;
    if ($check) {
        $ok = $current === $content;
        $stale = $stale || !$ok;
        printf("%-28s %s (%d módulos)\n", $rel, $ok ? 'al día' : 'DESACTUALIZADO: ejecuta build-app.php', count($parts));
        continue;
    }
    if ($current === $content) {
        printf("%-28s sin cambios (%d módulos)\n", $rel, count($parts));
        continue;
    }
    if (!is_dir(dirname($t['out']))) {
        mkdir(dirname($t['out']), 0755, true);
    }
    file_put_contents($t['out'] . '.tmp', $content);
    rename($t['out'] . '.tmp', $t['out']);
    printf("%-28s construido: %d módulos, %s KB\n", $rel, count($parts), number_format(strlen($content) / 1024, 0, ',', '.'));
}
exit($stale ? 1 : 0);
