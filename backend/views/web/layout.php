<?php
/**
 * Vista principal de la web (landing). Solo estructura: el CSS está en assets/web/css,
 * el JavaScript en assets/web/js y cada sección en partials/ y pages/.
 * @var callable $partial  incluye otra vista: $partial('web/partials/cabecera')
 * @var callable $asset    ruta pública con ?v= para la caché
 */
?>
<!doctype html>
<html lang="es" data-theme="light">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>The Value · Descubre tu propósito en 300 días</title>
<meta name="description" content="The Value es la plataforma de crecimiento personal que une propósito, emociones, mentalidad, cuerpo y comunidad en un programa de 300 días. Descubre tu propósito y conviértete en la mejor versión de ti.">
<meta property="og:title" content="The Value · Descubre tu propósito en 300 días">
<meta property="og:description" content="Una metodología integral para transformar la relación contigo y con tu vida. Una decisión al día.">
<meta property="og:type" content="website">
<meta name="theme-color" content="#FFFFFF">
<link rel="icon" type="image/svg+xml" href="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 64 64'%3E%3Cdefs%3E%3ClinearGradient id='g' x1='0' y1='0' x2='64' y2='64' gradientUnits='userSpaceOnUse'%3E%3Cstop offset='0' stop-color='%23F07623'/%3E%3Cstop offset='.5' stop-color='%23B95C69'/%3E%3Cstop offset='1' stop-color='%236A4398'/%3E%3C/linearGradient%3E%3Cmask id='m'%3E%3Crect width='64' height='64' fill='%23fff'/%3E%3Ccircle cx='32' cy='32' r='10.8' fill='%23000'/%3E%3C/mask%3E%3C/defs%3E%3Cg fill='url(%23g)'%3E%3Cg mask='url(%23m)'%3E%3Crect x='3.4' y='3.4' width='27.6' height='27.6' rx='4.6'/%3E%3Crect x='33' y='3.4' width='27.6' height='27.6' rx='4.6'/%3E%3Crect x='3.4' y='33' width='27.6' height='27.6' rx='4.6'/%3E%3Crect x='33' y='33' width='27.6' height='27.6' rx='4.6'/%3E%3C/g%3E%3Ccircle cx='32' cy='32' r='8.6'/%3E%3C/g%3E%3C/svg%3E">
<meta name="claude:viewport-fit-sides" content="cover">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800&family=Hanken+Grotesk:wght@300;400;500;600;700&display=swap">
<link rel="stylesheet" href="<?= $asset('assets/web/css/01-base.css') ?>">
<link rel="stylesheet" href="<?= $asset('assets/web/css/02-cabecera-botones.css') ?>">
<link rel="stylesheet" href="<?= $asset('assets/web/css/03-secciones.css') ?>">
<link rel="stylesheet" href="<?= $asset('assets/web/css/04-pie.css') ?>">
<link rel="stylesheet" href="<?= $asset('assets/web/css/05-paginas.css') ?>">
<link rel="stylesheet" href="<?= $asset('assets/web/css/06-marca-pago-movimiento.css') ?>">
<link rel="stylesheet" href="<?= $asset('assets/web/css/07-inicio.css') ?>">
<link rel="stylesheet" href="<?= $asset('assets/web/css/08-pulido-apple.css') ?>">
<link rel="stylesheet" href="<?= $asset('assets/web/css/09-secciones-nuevas.css') ?>">
<link rel="stylesheet" href="<?= $asset('assets/web/css/11-menu-adaptable.css') ?>">
<link rel="stylesheet" id="tvx-css" href="<?= $asset('assets/web/css/10-animaciones-cuadros.css') ?>">
<link rel="stylesheet" href="<?= $asset('assets/web/css/12-diseno-14-dic.css') ?>">
<link rel="stylesheet" href="<?= $asset('assets/web/css/14-inicio-scroll.css') ?>">
<link rel="stylesheet" href="<?= $asset('assets/web/css/15-inicio-geode.css') ?>">
<link rel="stylesheet" href="<?= $asset('assets/web/inicio3d/inicio3d.css') ?>">
<link rel="stylesheet" href="<?= $asset('assets/web/css/16-interiores.css') ?>">
</head>
<body>

<?= $partial('web/partials/iconos') ?>

<?= $partial('web/partials/cabecera') ?>

<main>
<?= $partial('web/pages/inicio') ?>
<?= $partial('web/pages/programa') ?>
<?= $partial('web/pages/icp') ?>
<?= $partial('web/pages/inspiracion') ?>
<?= $partial('web/pages/planes') ?>
<?= $partial('web/pages/legal') ?>
<?= $partial('web/pages/ayuda') ?>
<?= $partial('web/pages/acceso') ?>
<?= $partial('web/pages/pago-completado') ?>
<?= $partial('web/pages/membresia') ?>
<?= $partial('web/pages/proposito') ?>
<?= $partial('web/pages/historia') ?>
<?= $partial('web/pages/creencias') ?>
<?= $partial('web/pages/calidad') ?>
</main>

<?= $partial('web/partials/pie') ?>

<?= $partial('web/partials/cookies') ?>

<script src="<?= $asset('assets/web/js/config-pagos.js') ?>"></script>
<script src="<?= $asset('assets/web/js/movimiento.js') ?>"></script>
<script src="<?= $asset('assets/web/js/registro-pago.js') ?>"></script>
<script src="<?= $asset('assets/web/js/textos-cms.js') ?>"></script>
<script src="<?= $asset('assets/web/js/icp-recorrido.js') ?>"></script>
<script src="<?= $asset('assets/web/js/comunidad-video.js') ?>"></script>
<script src="<?= $asset('assets/web/js/interacciones.js') ?>"></script>
<script src="<?= $asset('assets/web/js/historia.js') ?>"></script>
<script src="<?= $asset('assets/web/js/navegacion-i18n.js') ?>"></script>

<script src="<?= $asset('assets/web/js/curva.js') ?>"></script>
<script src="<?= $asset('assets/web/js/curva-arrastre.js') ?>"></script>
<script src="<?= $asset('assets/web/js/video-cierre.js') ?>"></script>
<svg class="tvx-defs" width="0" height="0" aria-hidden="true" focusable="false" style="position:absolute;width:0;height:0;overflow:hidden"><defs><linearGradient id="tvxG" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#F39143"/><stop offset=".55" stop-color="#E2687A"/><stop offset="1" style="stop-color:var(--tvx-g3)"/></linearGradient><linearGradient id="tvxGv" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#E2687A" stop-opacity=".26"/><stop offset="1" stop-color="#7A3FB0" stop-opacity="0"/></linearGradient></defs></svg>
<script id="tvx-js" src="<?= $asset('assets/web/js/animaciones-cuadros.js') ?>"></script>
<script src="<?= $asset('assets/web/js/movimiento-scroll.js') ?>"></script>
<script src="<?= $asset('assets/web/js/inicio-scroll.js') ?>"></script>
<script src="<?= $asset('assets/web/js/inicio-geode.js') ?>"></script>
<script src="<?= $asset('assets/web/js/interiores.js') ?>"></script>
<script type="module" src="<?= $asset('assets/web/inicio3d/inicio3d.js') ?>"></script>
</body>
</html>
