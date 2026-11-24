<?php
/**
 * Shell del panel: estructura fija; el contenido lo pinta assets/panel/js/app.js.
 * @var callable $asset  ruta pública con ?v= (aquí con el prefijo '../', porque la página está en app/)
 */
?>
<!doctype html>
<html lang="es">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>The Value</title>
<meta name="theme-color" content="#EEEEF1" media="(prefers-color-scheme: light)">
<meta name="theme-color" content="#0B0A0E" media="(prefers-color-scheme: dark)">
<link rel="icon" type="image/svg+xml" href="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 64 64'%3E%3Cdefs%3E%3ClinearGradient id='g' x1='0' y1='0' x2='64' y2='64' gradientUnits='userSpaceOnUse'%3E%3Cstop offset='0' stop-color='%23F07623'/%3E%3Cstop offset='.5' stop-color='%23B95C69'/%3E%3Cstop offset='1' stop-color='%236A4398'/%3E%3C/linearGradient%3E%3Cmask id='m'%3E%3Crect width='64' height='64' fill='%23fff'/%3E%3Ccircle cx='32' cy='32' r='10.8' fill='%23000'/%3E%3C/mask%3E%3C/defs%3E%3Cg fill='url(%23g)'%3E%3Cg mask='url(%23m)'%3E%3Crect x='3.4' y='3.4' width='27.6' height='27.6' rx='4.6'/%3E%3Crect x='33' y='3.4' width='27.6' height='27.6' rx='4.6'/%3E%3Crect x='3.4' y='33' width='27.6' height='27.6' rx='4.6'/%3E%3Crect x='33' y='33' width='27.6' height='27.6' rx='4.6'/%3E%3C/g%3E%3Ccircle cx='32' cy='32' r='8.6'/%3E%3C/g%3E%3C/svg%3E">
<script src="<?= $asset('assets/panel/js/tema.js') ?>"></script>
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&display=swap" rel="stylesheet">
<link rel="stylesheet" href="<?= $asset('assets/panel/css/style.css') ?>">
</head>
<body>
<div class="app-shell">
  <header class="topnav">
    <a class="brand-row" href="#home" aria-label="The Value — Inicio">
      <img class="brand-logo brand-logo-light" src="dev/Assets/thevalue-logo-light.png" alt="The Value" width="777" height="215">
      <img class="brand-logo brand-logo-dark" src="dev/Assets/thevalue-logo-dark.png" alt="The Value" width="775" height="215">
      <span class="brand-sub">Transformación personal · 300 días</span>
    </a>
    <nav class="tabs" id="tabs" aria-label="Secciones"></nav>
    <nav class="topnav-icons" id="topnav-icons" aria-label="Accesos"></nav>
    <button type="button" class="topnav-avatar-btn" id="config-avatar-btn" aria-label="Configuración"><span class="avatar sm" id="nav-avatar"></span></button>
  </header>
  <aside class="tv-rail" id="tv-rail" aria-label="Accesos rápidos"></aside>
  <div class="main-col">
    <div class="wrap">
      <div class="topbar">
        <div class="day-row">
          <div class="tv-page-head" id="tv-page-head"></div>
          <div class="date-card">
            <span class="date-card-icon"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3.5" y="5" width="17" height="15.5" rx="2"/><path d="M3.5 9.5h17M8 3v4M16 3v4"/></svg></span>
            <div class="day-info">
              <span class="label" id="day-label">Día — de 300</span>
              <span class="big mono" id="day-big">—</span>
              <span class="tv-day-progress" id="day-progress" role="progressbar" aria-label="Avance del reto de 300 días" aria-valuemin="0" aria-valuemax="300"><span></span></span>
            </div>
          </div>
          <div class="date-nav">
            <button id="prev-day" aria-label="Día anterior"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M15 18l-6-6 6-6"/></svg></button>
            <input type="date" id="date-input" aria-label="Elegir fecha">
            <button id="today-btn" class="tv-today-btn" type="button" hidden>Hoy</button>
            <button id="next-day" aria-label="Día siguiente"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M9 18l6-6-6-6"/></svg></button>
          </div>
        </div>
      </div>
      <main id="main"></main>
    </div>
  </div>
  <nav class="tv-bottom-tabs" id="bottom-tabs" aria-label="Secciones principales"></nav>
</div>
<script src="<?= $asset('assets/panel/js/app.js') ?>"></script>
</body>
</html>
