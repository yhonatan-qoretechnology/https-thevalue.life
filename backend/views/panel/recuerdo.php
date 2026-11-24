<?php
/**
 * «Un recuerdo para su Mapa de Vida»: página pública sin cuenta.
 * @var callable $asset  ruta pública con ?v= (aquí con el prefijo '../', porque la página está en app/)
 */
?>
<!doctype html>
<html lang="es">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>Un recuerdo para su Mapa de Vida · The Value</title>
<meta name="description" content="Alguien que te quiere está construyendo su Mapa de Vida en The Value y te pide un recuerdo.">
<meta name="robots" content="noindex, nofollow">
<meta name="referrer" content="no-referrer">
<meta name="theme-color" content="#F5F5F7" media="(prefers-color-scheme: light)">
<meta name="theme-color" content="#0B0A0E" media="(prefers-color-scheme: dark)">
<meta property="og:title" content="¿Me cuentas un recuerdo?">
<meta property="og:description" content="Estoy construyendo mi Mapa de Vida en The Value. Tu recuerdo puede ser una pieza que me falta.">
<meta property="og:image" content="dev/Assets/MapaVida.webp">
<link rel="icon" type="image/svg+xml" href="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 64 64'%3E%3Cdefs%3E%3ClinearGradient id='g' x1='0' y1='0' x2='64' y2='64' gradientUnits='userSpaceOnUse'%3E%3Cstop offset='0' stop-color='%23F07623'/%3E%3Cstop offset='.5' stop-color='%23B95C69'/%3E%3Cstop offset='1' stop-color='%236A4398'/%3E%3C/linearGradient%3E%3Cmask id='m'%3E%3Crect width='64' height='64' fill='%23fff'/%3E%3Ccircle cx='32' cy='32' r='10.8' fill='%23000'/%3E%3C/mask%3E%3C/defs%3E%3Cg fill='url(%23g)'%3E%3Cg mask='url(%23m)'%3E%3Crect x='3.4' y='3.4' width='27.6' height='27.6' rx='4.6'/%3E%3Crect x='33' y='3.4' width='27.6' height='27.6' rx='4.6'/%3E%3Crect x='3.4' y='33' width='27.6' height='27.6' rx='4.6'/%3E%3Crect x='33' y='33' width='27.6' height='27.6' rx='4.6'/%3E%3C/g%3E%3Ccircle cx='32' cy='32' r='8.6'/%3E%3C/g%3E%3C/svg%3E">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&display=swap" rel="stylesheet">
<link rel="stylesheet" href="<?= $asset('assets/panel/css/recuerdo.css') ?>">
</head>
<body>
<div class="wrap">
  <header class="top">
    <a href="../index.php" aria-label="The Value"><img class="logo logo-light" src="dev/Assets/thevalue-logo-light.png" alt="The Value" width="777" height="215"><img class="logo logo-dark" src="dev/Assets/thevalue-logo-dark.png" alt="The Value" width="775" height="215"></a>
    <span class="top-note">Mapa de tu vida</span>
  </header>

  <div id="v-loading" class="skeleton" aria-label="Cargando"></div>

  <main id="v-form" hidden>
    <section class="hero">
      <span class="hero-kicker"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 20.5s-7-4.3-9.3-8.7C1.3 8.6 2.8 5 6.2 5c2 0 3.4 1.1 4.1 2.3C11 6.1 12.4 5 14.4 5c3.4 0 4.9 3.6 3.5 6.8C19.6 16.2 12 20.5 12 20.5z"/></svg><span>Te han pedido un recuerdo</span></span>
      <h1><span data-para>Alguien</span> te pide un recuerdo</h1>
      <p><span data-para>Esta persona</span> está construyendo su Mapa de Vida: la historia de los momentos que le marcaron. Tu recuerdo puede ser una pieza que le falta.</p>
    </section>
    <section class="card">
      <h2>Cuéntale tu recuerdo</h2>
      <p class="sub">Escribe como si se lo contaras en persona. No hace falta que sea perfecto.</p>
      <form id="f" novalidate>
        <label class="f"><span>Tu nombre</span><input type="text" id="nombre" maxlength="80" autocomplete="given-name" placeholder="Cómo te llama" required></label>
        <div class="f" role="radiogroup" aria-labelledby="rel-l"><span id="rel-l">¿Qué relación tienes con <span data-para>esta persona</span>? <em>(opcional)</em></span>
          <div class="chips" id="rel">
            <label class="chip"><input type="radio" name="rel" value="Madre"><span>Madre</span></label>
            <label class="chip"><input type="radio" name="rel" value="Padre"><span>Padre</span></label>
            <label class="chip"><input type="radio" name="rel" value="Hermano o hermana"><span>Hermano o hermana</span></label>
            <label class="chip"><input type="radio" name="rel" value="Pareja"><span>Pareja</span></label>
            <label class="chip"><input type="radio" name="rel" value="Hijo o hija"><span>Hijo o hija</span></label>
            <label class="chip"><input type="radio" name="rel" value="Familia"><span>Otro familiar</span></label>
            <label class="chip"><input type="radio" name="rel" value="Amistad"><span>Amistad</span></label>
            <label class="chip"><input type="radio" name="rel" value="Trabajo o estudios"><span>Trabajo o estudios</span></label>
          </div>
        </div>
        <label class="f"><span>Tu recuerdo</span>
          <textarea id="texto" maxlength="4000" required placeholder="Por ejemplo: una anécdota que viviste con esta persona, un momento difícil, algo que te sorprendió…"></textarea>
          <p class="hint">Una anécdota, un momento difícil que viviste a su lado, algo que te sorprendió o que admiras.</p>
        </label>
        <label class="f"><span>¿En qué año fue, más o menos? <em>(opcional)</em></span><input type="number" id="anio" inputmode="numeric" min="1900" max="2100" placeholder="Ej. 1998"></label>
        <label class="f"><span>¿Cómo crees que le marcó? <em>(opcional)</em></span><textarea id="huella" class="short" maxlength="1500" placeholder="Lo que crees que cambió en su vida a partir de ahí."></textarea></label>
        <label class="hp" aria-hidden="true">Web<input type="text" id="web" tabindex="-1" autocomplete="off"></label>
        <p class="privacy"><svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="5" y="10.5" width="14" height="9.5" rx="2"/><path d="M8 10.5V7.8a4 4 0 0 1 8 0v2.7"/></svg><span>Solo <b data-para>esta persona</b> leerá lo que escribas, y decidirá si lo añade a su mapa. No necesitas cuenta. Guardamos tu nombre y tu recuerdo solo para eso. <a href="../index.php#privacidad" target="_blank" rel="noopener">Política de privacidad</a>.</span></p>
        <p class="err" id="err" role="alert"></p>
        <button type="submit" class="btn" id="send">Enviar mi recuerdo</button>
      </form>
    </section>
  </main>

  <section id="v-thanks" hidden>
    <div class="card state">
      <div class="state-ico ok"><svg width="30" height="30" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12.5 9.5 17 19 7"/></svg></div>
      <h2>¡Gracias, <span id="thx-name">de verdad</span>!</h2>
      <p><span data-para>Esta persona</span> recibirá tu recuerdo y decidirá cómo añadirlo a su Mapa de Vida.</p>
      <p style="margin-top:16px;"><button type="button" class="btn ghost" id="again" style="width:auto;min-height:44px;">Enviar otro recuerdo</button></p>
    </div>
  </section>

  <section id="v-off" hidden>
    <div class="card state">
      <div class="state-ico"><svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><path d="M12 7.5v5.5M12 16.5h.01"/></svg></div>
      <h2>Este enlace ya no está activo</h2>
      <p id="off-msg">Puede que lo hayan cerrado o que haya caducado. Pídele a quien te lo envió uno nuevo.</p>
    </div>
  </section>

  <aside class="promo" id="promo" hidden>
    <h3>¿Y tu historia?</h3>
    <p>The Value es un programa de transformación personal. Con Mapa de tu vida reconstruyes tu historia, ves en una línea cómo has vivido cada etapa y entiendes qué te marcó.</p>
    <ul>
      <li><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12.5 9.5 17 19 7"/></svg><span>Tu línea de vida, de la infancia a hoy.</span></li>
      <li><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12.5 9.5 17 19 7"/></svg><span>Recuerdos de tu gente, como este.</span></li>
      <li><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12.5 9.5 17 19 7"/></svg><span>Creencias, perdón, propósito y más, con lecciones guiadas.</span></li>
    </ul>
    <a class="btn" href="../index.php" id="promo-cta">Conoce The Value</a>
    <a class="link" href="../index.php#membresia">Crear mi cuenta</a>
  </aside>

  <p class="foot">The Value · <a href="../index.php#privacidad" target="_blank" rel="noopener">Privacidad</a></p>
</div>
<script src="<?= $asset('assets/panel/js/recuerdo.js') ?>"></script>
</body>
</html>
