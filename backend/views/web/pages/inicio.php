<!-- ================= INICIO ================= -->
<?php
/* Los 11 módulos de Tareas diarias, con el objeto 3D que usan en la app. */
$alb = [
  ['creencias', 'Creencias', 'creencias-8', 'Cuestiona lo que crees y elige creencias que te impulsen.'],
  ['mapa', 'Mapa de tu vida', 'mapaVida-7', 'Recorre tu historia para entender quién eres hoy.'],
  ['perdon', 'Perdón', 'perdon-3', 'Suelta, paso a paso, lo que todavía te pesa.'],
  ['valores', 'Valores', 'valores-12', 'Ordena lo que de verdad te importa y vívelo.'],
  ['capacidades', 'Capacidades', 'capacidades-11', 'Descubre tus fortalezas y entrénalas.'],
  ['emociones', 'Emociones', 'emociones-4', 'Ponle nombre a lo que sientes y elige cómo responder.'],
  ['proposito', 'Propósito', 'proposito-9', 'Convierte tu propósito en metas y acciones.'],
  ['conciencia', 'Nivel de conciencia', 'principios-3', 'Mira desde dónde piensas y decides.'],
  ['gratitud', 'Gratitud', 'gratitud-12', 'Entrena la mirada para ver lo que ya tienes.'],
  ['abundancia', 'Abundancia', 'abundancia-3', 'Cambia tu relación con el dinero y con lo que mereces.'],
  ['visualizacion', 'Visualización', 'visualizacion-2', 'Ve, siente y prepara la vida que quieres.'],
];
$obj = function ($f) { return 'app/dev/Assets/objetos/' . $f . '.webp'; };
?>
<div class="view tv-home" data-view="inicio">
  <svg width="0" height="0" style="position:absolute" aria-hidden="true" focusable="false">
    <symbol id="alb-i-mente" viewBox="0 0 24 24"><path d="M12 4.5c-2-1.5-5-.6-5.5 1.8C4 7 3.5 10 5 11.5c-1 2.3.3 4.7 2.5 5 .7 2.3 3.3 3 4.5 1.5V4.5z"/><path d="M12 4.5c2-1.5 5-.6 5.5 1.8 2.5.7 3 3.7 1.5 5.2 1 2.3-.3 4.7-2.5 5-.7 2.3-3.3 3-4.5 1.5"/></symbol>
    <symbol id="alb-i-reloj" viewBox="0 0 24 24"><circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/></symbol>
    <symbol id="alb-i-escudo" viewBox="0 0 24 24"><path d="M12 3.5l7 2.5v5.5c0 4.5-3 7.5-7 9-4-1.5-7-4.5-7-9V6z"/></symbol>
    <symbol id="alb-i-listo" viewBox="0 0 24 24"><path d="M5 12.5l4.5 4.5L19 7.5"/></symbol>
    <symbol id="alb-i-sigue" viewBox="0 0 24 24"><path d="M9 5l7 7-7 7"/></symbol>
    <symbol id="alb-i-atras" viewBox="0 0 24 24"><path d="M15 5l-7 7 7 7"/></symbol>
    <symbol id="alb-i-mueve" viewBox="0 0 24 24"><path d="M13 4.5a1.5 1.5 0 103 0 1.5 1.5 0 00-3 0zM7 11l3.5-2.5L14 10l1.5 3H19M11 9l-1.5 5 3.5 2.5V21M9.5 14L7 17.5l-3 .5"/></symbol>
    <symbol id="alb-i-comer" viewBox="0 0 24 24"><path d="M7 3v8M4.5 3v5a2.5 2.5 0 005 0V3M7 11v10M17 21v-7m0 0c-2 0-3-1.5-3-5s1.5-6 3-6v11z"/></symbol>
    <symbol id="alb-i-luna" viewBox="0 0 24 24"><path d="M20 14.5A8.5 8.5 0 119.5 4a7 7 0 0010.5 10.5z"/></symbol>
    <symbol id="alb-i-cuaderno" viewBox="0 0 24 24"><rect x="5" y="3.5" width="14" height="17" rx="2.5"/><path d="M9 3.5v17M12 8h4M12 11.5h4"/></symbol>
    <symbol id="alb-i-camino" viewBox="0 0 24 24"><path d="M5 21c0-4 3-5 7-5s7-1 7-5-3-5-7-5"/><circle cx="9" cy="6" r="3"/></symbol>
  </svg>

  <div class="alb">
  <!-- Portada: el video de siempre, la promesa y la primera página del álbum -->
  <section class="hero-video alb-hero" aria-labelledby="alb-h1">
    <div class="hv-media" aria-hidden="true">
      <div class="hv-fallback"><i class="o1"></i><i class="o2"></i><i class="o3"></i></div>
      <video id="hv-a" muted playsinline preload="auto"></video>
      <video id="hv-b" muted playsinline preload="auto"></video>
    </div>
    <div class="hv-shade alb-shade" aria-hidden="true"></div>
    <div class="alb-hero-in">
      <h1 id="alb-h1" data-i18n-html="hv.h">Descubre tu propósito. Sé la versión de ti que siempre <span class="hl">soñaste.</span></h1>
      <p class="alb-hero-sub" data-i18n="hv.s">Un programa de 300 días para conocerte, cambiar tu forma de pensar y medir tu crecimiento con tus propios datos.</p>
      <div class="alb-hero-act">
        <a class="alb-btn alb-btn-main" href="#membresia">Empieza gratis</a>
        <a class="alb-btn alb-btn-ghost" href="#inicio" data-scroll-to="#album">Cómo funciona</a>
      </div>
      <p class="alb-hero-note" data-trial-only><span data-trial-days>10</span> días de Pro gratis, sin tarjeta.</p>
    </div>
    <div class="alb-strip" aria-label="Tu álbum: 1 de 11 módulos">
      <span class="alb-strip-l">Tu álbum <b>1</b> de 11</span>
      <ol class="alb-strip-s">
        <?php foreach ($alb as $i => $m): ?>
        <li class="<?= $i === 0 ? 'is-on' : '' ?>" title="<?= htmlspecialchars($m[1]) ?>"><?php if ($i === 0): ?><img src="<?= $obj($m[2]) ?>" alt="" width="64" height="64"><?php else: ?><span><?= $i + 1 ?></span><?php endif; ?></li>
        <?php endforeach; ?>
      </ol>
    </div>
  </section>
  </div>

  <section class="block inc-white">
    <div class="wrap included">
      <div>
        <h2 class="h2" data-i18n="inc.t">Todo tu crecimiento personal, en un solo lugar.</h2>
        <p class="inc-sub" data-i18n="inc.s">300 días. Un 1 % mejor cada día.</p>
        <p class="lede" style="margin-top:16px" data-i18n="inc.l">Por primera vez, todo tu crecimiento personal en un solo lugar. Una metodología integral que reúne formación, análisis, tareas diarias, nutrición, ejercicio, sueño y comunidad para ayudarte a transformar tu vida.</p>
        <dl class="inc-facts">
          <div><dt>300</dt><dd data-i18n="inc.f1">días de programa</dd></div>
          <div><dt>11</dt><dd data-i18n="inc.f2">programas en 4 etapas</dd></div>
          <div><dt>1</dt><dd data-i18n="inc.f3">ICP cada semana</dd></div>
        </dl>
      </div>
      <div class="keyart">
        <div class="tvx-dial" aria-hidden="true"><svg viewBox="0 0 150 150" focusable="false"><defs><linearGradient id="tvxDialG" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#FFC58F"/><stop offset=".5" stop-color="#F28BA2"/><stop offset="1" stop-color="#D6B4F4"/></linearGradient><mask id="tvxDialM" maskUnits="userSpaceOnUse" x="0" y="0" width="150" height="150"><circle class="tvx-dial-p" cx="75" cy="75" r="62" fill="none" stroke="#fff" stroke-width="18" pathLength="100" stroke-dasharray="100 100" transform="rotate(-90 75 75)"/></mask></defs><circle cx="75" cy="75" r="62" fill="none" stroke="rgba(255,255,255,.22)" stroke-width="11" pathLength="100" stroke-dasharray=".42 .58" transform="rotate(-90 75 75)"/><g class="tvx-dial-lit" mask="url(#tvxDialM)"><circle cx="75" cy="75" r="62" fill="none" stroke="url(#tvxDialG)" stroke-width="11" pathLength="100" stroke-dasharray=".42 .58" transform="rotate(-90 75 75)"/></g><circle cx="75" cy="75" r="48" fill="none" stroke="rgba(255,255,255,.14)" stroke-width="1"/><g class="tvx-dial-h" transform="rotate(360 75 75)"><circle cx="75" cy="13" r="4.5" fill="#FFFFFF"/></g><text class="tvx-dial-k" x="75" y="66" text-anchor="middle" data-tvx="dial.k">día</text><text class="tvx-dial-n" x="75" y="97" text-anchor="middle">300</text></svg></div>
        <span class="huge" data-count="300">300</span>
        <p class="ka-t">días. Para dejar de repetir y empezar a examinar.</p>
        <p class="ka-l">Cada creencia que no has cuestionado puede estar dirigiendo tu vida sin que lo sepas. Este recorrido te enseña a mirarla de frente, entenderla y decidir si todavía te sirve.</p>
        <p class="ka-c">No es motivación. Es claridad.</p>
        <a class="btn light" href="#membresia" data-i18n="nav.cta">Empieza ahora</a>
      </div>
    </div>
  </section>

  <div class="alb">
  <!-- El álbum: once módulos, uno por hueco -->
  <section class="alb-album" id="album" aria-labelledby="alb-album-t" data-no-reveal>
    <div class="alb-album-pin">
      <div class="alb-wrap alb-album-in">
        <header class="alb-head">
          <h2 id="alb-album-t">Once módulos. Un álbum que completas en 300 días.</h2>
          <p>Cada módulo trabaja una parte de ti. Empiezas con su test, practicas un poco cada día y lo ves completarse en tu camino.</p>
        </header>
        <ol class="alb-grid">
          <?php foreach ($alb as $i => $m): ?>
          <li class="alb-slot" style="--i:<?= $i ?>">
            <span class="alb-slot-n"><?= str_pad((string)($i + 1), 2, '0', STR_PAD_LEFT) ?></span>
            <span class="alb-card">
              <img src="<?= $obj($m[2]) ?>" alt="" width="160" height="160" loading="lazy" decoding="async">
              <b><?= htmlspecialchars($m[1]) ?></b>
              <small><?= htmlspecialchars($m[3]) ?></small>
            </span>
          </li>
          <?php endforeach; ?>
          <li class="alb-slot alb-slot-end">
            <span class="alb-end"><b>+ Cuerpo</b><small>Ejercicio, nutrición y sueño, en la misma app.</small></span>
          </li>
        </ol>
      </div>
    </div>
  </section>
  </div>

  <section class="block cur" id="curva" aria-labelledby="cur-t">
    <div class="wrap">
      <div class="cur-head">
        <div>
          <h2 class="h2" id="cur-t" data-i18n="cu.t">Un 1 % al día no se nota. En 300 días, lo cambia todo.</h2>
          <p class="lede" data-i18n="cu.l">Así crece lo que repites. Mejorar un 1 % cada día te deja 19,8 veces por encima de tu punto de partida el día 300. The Value está hecho para que cada día sume.</p>
        </div>
        <div class="cur-read" aria-live="polite">
          <span class="cur-day"><span data-i18n="cu.day">Día</span> <b id="cur-d">300</b></span>
          <span class="cur-up"><b id="cur-up">×19,79</b><small data-i18n="cu.up">mejorando un 1 % al día</small></span>
          <span class="cur-dn"><b id="cur-dn">×0,05</b><small data-i18n="cu.dn">empeorando un 1 % al día</small></span>
        </div>
      </div>
      <div class="cur-chart">
        <div class="cur-y" aria-hidden="true"><span style="top:95.00%">×1</span><span style="top:75.00%">×5</span><span style="top:50.00%">×10</span><span style="top:25.00%">×15</span><span style="top:0.00%">×20</span></div>
        <div class="cur-plot">
          <svg id="cur-svg" viewBox="0 0 1000 360" preserveAspectRatio="none" role="img" aria-labelledby="cur-t">
            <defs>
              <linearGradient id="cur-grad" x1="0" y1="0" x2="1000" y2="0" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#F39143"/><stop offset=".55" stop-color="#E2687A"/><stop offset="1" stop-color="#7A3FB0"/></linearGradient>
              <linearGradient id="cur-fill" x1="0" y1="0" x2="0" y2="360" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#7A3FB0" stop-opacity=".16"/><stop offset="1" stop-color="#7A3FB0" stop-opacity="0"/></linearGradient>
            </defs>
            <g class="cur-grid"><line x1="0" x2="1000" y1="342.0" y2="342.0" class="base"/><line x1="0" x2="1000" y1="270.0" y2="270.0"/><line x1="0" x2="1000" y1="180.0" y2="180.0"/><line x1="0" x2="1000" y1="90.0" y2="90.0"/><line x1="0" x2="1000" y1="0.0" y2="0.0"/></g>
            <path class="cur-ghost u"/><path class="cur-ghost d"/>
            <path class="cur-area"/><path class="cur-dnl"/><path class="cur-upl"/>
          </svg>
          <span class="cur-mark" aria-hidden="true"></span><span class="cur-dot dn" aria-hidden="true"></span><span class="cur-dot up" aria-hidden="true"></span>
        </div>
        <div class="cur-x" aria-hidden="true"><span style="left:0.333%"><span data-i18n="cu.day">Día</span> 1</span><span style="left:33.333%"><span data-i18n="cu.day">Día</span> 100</span><span style="left:66.667%"><span data-i18n="cu.day">Día</span> 200</span><span style="left:100.000%"><span data-i18n="cu.day">Día</span> 300</span></div>
      </div>
      <label class="cur-range"><span class="tv-sr" data-i18n="cu.sl">Elige un día</span><input type="range" id="cur-r" min="1" max="300" value="300" step="1"></label>
      <div class="cur-ms"><button type="button" data-day="30" aria-pressed="false"><small><span data-i18n="cu.day">Día</span> 30</small><b>×</b></button><button type="button" data-day="100" aria-pressed="false"><small><span data-i18n="cu.day">Día</span> 100</small><b>×</b></button><button type="button" data-day="200" aria-pressed="false"><small><span data-i18n="cu.day">Día</span> 200</small><b>×</b></button><button type="button" data-day="300" aria-pressed="false"><small><span data-i18n="cu.day">Día</span> 300</small><b>×</b></button></div>
    </div>
  </section>

  <section class="block" id="como-funciona" style="background:#FFFFFF">
    <div class="wrap">
      <div class="head center">
        <span class="kicker" data-i18n="su.k">¿Cómo funciona?</span>
        <h2 class="h2" data-i18n="su.t">Accede a las lecciones de tu plan de crecimiento</h2>
        <p class="lede">11 programas en 4 etapas, en el mismo orden que sigues en la app.</p>
      </div>
    </div>
      <div class="sit" id="sit" style="margin-inline:calc(50% - 50vw)">
        <div class="s v1"><div class="txt"><q style="quotes:none">Transforma tus creencias</q><p style="font-weight:600;opacity:1">Comprende tu pasado para transformar la manera en que interpretas tu presente.</p></div><div class="img art" aria-hidden="true"><div class="ma"><div class="mc"><small>Creencia que te frena</small><s>No se me da bien el dinero.</s></div><span class="marrow"><svg viewBox="0 0 24 24"><path d="M12 5v14M6 13l6 6 6-6"/></svg></span><div class="mc"><small>Creencia que eliges</small><b>Puedo aprender a manejarlo paso a paso.</b></div><div class="mc mrow"><small>Fuerza de la creencia vieja</small><span class="mbar dn"><i style="--w:28%"></i></span></div></div></div></div>
        <div class="s v2"><div class="txt"><q style="quotes:none">Crea el mapa de tu vida</q><p style="font-weight:600;opacity:1">Recorre tu historia, desde tus primeros recuerdos hasta hoy, para comprender quién eres.</p></div><div class="img art" aria-hidden="true"><div class="ma"><div class="mc"><small>Tu línea de vida</small><ul class="mlife"><li><em>6 años</em><span>Mi primer día de colegio</span><b class="up">+3</b></li><li><em>14 años</em><span>Nos mudamos de ciudad</span><b class="dn">−2</b></li><li><em>22 años</em><span>Mi primer trabajo</span><b class="up">+4</b></li><li><em>30 años</em><span>Una pérdida importante</span><b class="dn">−4</b></li></ul></div><div class="mc mrow"><small>Aprendizaje</small><b>Sé empezar de nuevo.</b></div></div></div></div>
        <div class="s v3"><div class="txt"><q style="quotes:none">Aprende a perdonar</q><p style="font-weight:600;opacity:1">Libérate del pasado para vivir con mayor tranquilidad y plenitud.</p></div><div class="img art" aria-hidden="true"><div class="ma"><div class="mc"><small>Tu proceso de perdón</small><ol class="msteps"><li class="ok">Reconocer lo que pasó</li><li class="ok">Comprender lo que sentiste</li><li class="cur">Soltar el peso</li><li>Escribir tu lección</li></ol></div><div class="mc mrow"><small>Paz interior</small><span class="mbar"><i style="--w:68%"></i></span></div></div></div></div>
        <div class="s v1"><div class="txt"><q style="quotes:none">Potencia tus capacidades</q><p style="font-weight:600;opacity:1">Descubre tus fortalezas, desarróllalas y llévalas a su máximo potencial.</p></div><div class="img art" aria-hidden="true"><div class="ma"><div class="mc"><small>Tus capacidades</small><div class="mskill"><span>Comunicación</span><span class="mbar"><i style="--w:72%"></i></span></div><div class="mskill"><span>Disciplina</span><span class="mbar"><i style="--w:56%"></i></span></div><div class="mskill"><span>Creatividad</span><span class="mbar"><i style="--w:84%"></i></span></div><div class="mskill"><span>Liderazgo</span><span class="mbar"><i style="--w:44%"></i></span></div></div></div></div></div>
        <div class="s v2"><div class="txt"><q style="quotes:none">Gestiona tus emociones</q><p style="font-weight:600;opacity:1">Comprende lo que sientes y aprende a elegir cómo respondes ante la vida.</p></div><div class="img art" aria-hidden="true"><div class="ma"><div class="mc"><small>Cómo te has sentido esta semana</small><div class="mweek"><span class="lo" style="--h:34%"><em>L</em></span><span style="--h:52%"><em>M</em></span><span class="lo" style="--h:40%"><em>X</em></span><span style="--h:66%"><em>J</em></span><span style="--h:58%"><em>V</em></span><span style="--h:80%"><em>S</em></span><span style="--h:88%"><em>D</em></span></div></div><div class="mc mrow"><small>Emoción de hoy</small><b>Calma</b></div></div></div></div>
        <div class="s v3"><div class="txt"><q style="quotes:none">Vive tus valores</q><p style="font-weight:600;opacity:1">Construye una estructura clara de valores que guíe tus decisiones.</p></div><div class="img art" aria-hidden="true"><div class="ma"><div class="mc"><small>Tus valores, en orden</small><ol class="mrank"><li><i>1</i>Respetar<span class="mbar"><i style="--w:80%"></i></span></li><li><i>2</i>Agradecer<span class="mbar"><i style="--w:60%"></i></span></li><li><i>3</i>Apoyar<span class="mbar"><i style="--w:60%"></i></span></li><li><i>4</i>Comprender<span class="mbar"><i style="--w:50%"></i></span></li><li><i>5</i>Aceptar<span class="mbar"><i style="--w:40%"></i></span></li></ol></div></div></div></div>
        <div class="s v1"><div class="txt"><q style="quotes:none">Descubre y diseña tu propósito</q><p style="font-weight:600;opacity:1">Define de manera sencilla tu propósito y conviértelo en metas y acciones.</p></div><div class="img art" aria-hidden="true"><div class="ma"><div class="mc"><small>Mi propósito</small><b>Ayudar a otros a crecer desde la calma y el ejemplo.</b><div class="mchips"><span>Experiencia</span><span>Crecimiento</span><span>Contribución</span></div></div><div class="mc mrow"><small>Lección 3 de 12</small><span class="mbar"><i style="--w:60%"></i></span></div></div></div></div>
        <div class="s v2"><div class="txt"><q style="quotes:none">Eleva tu nivel de conciencia</q><p style="font-weight:600;opacity:1">Observa desde dónde piensas y decides, y aprende a subir de nivel.</p></div><div class="img art" aria-hidden="true"><div class="ma"><div class="mc"><small>Tu nivel de conciencia</small><b>Del miedo a la aceptación.</b><ol class="msteps"><li class="ok">Reconocer el miedo</li><li class="ok">Asumir tu responsabilidad</li><li class="cur">Aceptar y comprender</li><li>Actuar desde el amor</li></ol></div><div class="mc mrow"><small>Lección 9 de 16</small><span class="mbar"><i style="--w:56%"></i></span></div></div></div></div>
        <div class="s v3"><div class="txt"><q style="quotes:none">Abre tu mente a la abundancia</q><p style="font-weight:600;opacity:1">Cambia tu relación con el dinero, el éxito y lo que mereces recibir.</p></div><div class="img art" aria-hidden="true"><div class="ma"><div class="mc"><small>Creencia de escasez</small><s>El dinero no alcanza.</s></div><span class="marrow"><svg viewBox="0 0 24 24"><path d="M12 5v14M6 13l6 6 6-6"/></svg></span><div class="mc"><small>Mentalidad de abundancia</small><b>Puedo crear valor y recibirlo.</b></div><div class="mc mrow"><small>Abundancia esta semana</small><span class="mbar"><i style="--w:64%"></i></span></div></div></div></div>
        <div class="s v1"><div class="txt"><q style="quotes:none">Practica la gratitud</q><p style="font-weight:600;opacity:1">Entrena tu mente para ver lo que ya tienes y vivirlo con plenitud.</p></div><div class="img art" aria-hidden="true"><div class="ma"><div class="mc"><small>Hoy agradezco</small><ul class="mlist"><li>La conversación con mi hermana</li><li>Haber entrenado temprano</li><li>Un rato de silencio antes de dormir</li></ul></div><div class="mc mrow"><small>Racha de gratitud</small><span class="mstreak"><i></i><i></i><i></i><i></i><i></i><i class="off"></i><i class="off"></i></span></div></div></div></div>
        <div class="s v2"><div class="txt"><q style="quotes:none">Visualiza tu futuro</q><p style="font-weight:600;opacity:1">Entrena tu mente para ver, sentir y preparar la vida que quieres construir.</p></div><div class="img art" aria-hidden="true"><div class="ma"><div class="mc"><small>Mi visualización de hoy</small><b>Me veo dando mi primera charla con calma y seguridad.</b><div class="mchips"><span>Lo veo</span><span>Lo siento</span><span>Lo agradezco</span></div></div><div class="mc mrow"><small>Minutos visualizando</small><b>10 min</b></div></div></div></div>
      </div>
      <div class="sit-nav" id="sit-nav"><button type="button" class="c-prev" aria-label="Anterior"><svg viewBox="0 0 24 24"><path d="M15 6l-6 6 6 6"/></svg></button><button type="button" class="c-next" aria-label="Siguiente"><svg viewBox="0 0 24 24"><path d="M9 6l6 6-6 6"/></svg></button></div>
  </section>

  <div class="alb">
  <!-- La app, de verdad -->
  <section class="alb-app" id="app" aria-labelledby="alb-app-t" data-no-reveal>
    <div class="alb-wrap">
      <header class="alb-head alb-head-c">
        <h2 id="alb-app-t">Así se ve tu día en la app.</h2>
        <p>Cada mañana sabes qué toca. Cada noche ves lo que avanzaste.</p>
      </header>
    </div>
    <div class="alb-phones" id="alb-phones" tabindex="0" aria-label="Pantallas de la app">
      <?php
      $phones = [
        ['inicio', 'Tu siguiente paso', 'La app te dice qué hacer hoy, en el orden correcto.'],
        ['creencias', 'Tareas diarias', 'Cada módulo, con su test, sus pasos y su registro.'],
        ['evolucion', 'Mi evolución', 'Cómo estás cambiando, con lo que tú registras.'],
        ['sueno', 'Tu sueño', 'Horario, horas, calidad y lo que más te ayuda a descansar.'],
        ['diario', 'Mi diario', 'Todo lo que escribes y envías desde cada módulo, para leerlo o guardarlo en PDF.'],
      ];
      foreach ($phones as $p): ?>
      <figure class="alb-phone">
        <span class="alb-device"><img src="assets/web/img/app/<?= $p[0] ?>.webp" alt="Pantalla de la app: <?= htmlspecialchars($p[1]) ?>" width="390" height="844" loading="lazy" decoding="async"></span>
        <figcaption><b><?= htmlspecialchars($p[1]) ?></b><span><?= htmlspecialchars($p[2]) ?></span></figcaption>
      </figure>
      <?php endforeach; ?>
    </div>
    <div class="alb-wrap alb-phones-f">
      <p class="alb-fine">Pantallas reales de The Value con datos de ejemplo.</p>
      <div class="alb-arrows"><button type="button" class="alb-arrow" data-alb-scroll="-1" aria-label="Anterior"><svg viewBox="0 0 24 24"><use href="#alb-i-atras"/></svg></button><button type="button" class="alb-arrow" data-alb-scroll="1" aria-label="Siguiente"><svg viewBox="0 0 24 24"><use href="#alb-i-sigue"/></svg></button></div>
    </div>
  </section>
  </div>

  <section class="block hb" id="cuerpo-mente" aria-labelledby="hb-t">
    <div class="wrap">
      <div class="hb-grid">
        <div class="hb-media">
          <img src="assets/web/img/cuerpo-mente.jpg" alt="Mujer entrenando con mancuernas al aire libre" loading="lazy" width="1400" height="933">
          <div class="hb-today" aria-hidden="true">
            <small>Tu programa de hoy</small>
            <div class="hb-row"><span><i class="hb-ic g">✦</i>Crecimiento</span><b>20 / 30 min</b><span class="mbar"><i style="--w:66%"></i></span></div>
            <div class="hb-row"><span><i class="hb-ic e">◆</i>Entrenamientos</span><b>2 / 3</b><span class="mbar"><i style="--w:66%"></i></span></div>
            <div class="hb-row"><span><i class="hb-ic n">●</i>Calorías</span><b>1.450 / 2.100</b><span class="mbar"><i style="--w:69%"></i></span></div>
            <div class="hb-row"><span><i class="hb-ic s">☾</i>Sueño</span><b>7,5 h</b><span class="mbar"><i style="--w:90%"></i></span></div>
          </div>
          <div class="hb-coach" aria-hidden="true"><b>Coach</b><span>Hoy toca piernas 💪 y te faltan 2 vasos de agua.</span></div>
        </div>
        <div class="hb-tx">
          <span class="kicker">Cuerpo y mente</span>
          <h2 class="h2" id="hb-t">Entrena, come mejor y crece, <span class="hl">todo en un solo lugar</span></h2>
          <p class="lede">No necesitas una app para entrenar, otra para comer y otra para crecer. En The Value todo vive junto y se conecta con tu día.</p>
          <ul class="hb-list">
            <li><span class="hb-k" style="--c:#E26A1E"><svg viewBox="0 0 24 24"><path d="M6 7v10M18 7v10M3 9.5v5M21 9.5v5M6 12h12"/></svg></span><div><h3>Ejercicios</h3><p>Rutinas guiadas para mujer, hombre o para todos, con fotos de cada ejercicio, cuenta atrás, música y calorías en vivo.</p></div></li>
            <li><span class="hb-k" style="--c:#12A37A"><svg viewBox="0 0 24 24"><path d="M12 21c-4.5 0-8-3.6-8-8.2C4 8.6 7 6 10 6c1 0 1.5.4 2 .4s1-.4 2-.4c3 0 6 2.6 6 6.8 0 4.6-3.5 8.2-8 8.2z"/><path d="M12 6c0-2 1-3.5 3-4"/></svg></span><div><h3>Nutrición</h3><p>Calorías y macros calculados para tu objetivo, planes diarios, recetas con sus valores y tu dieta personalizada.</p></div></li>
            <li><span class="hb-k" style="--c:#6A47B8"><svg viewBox="0 0 24 24"><path d="M20 14.5A8 8 0 1 1 9.5 4a6.5 6.5 0 0 0 10.5 10.5z"/></svg></span><div><h3>Sueño y medidas</h3><p>Registra tus horas de descanso, tu peso y tus medidas, y mira tu tendencia en el tiempo.</p></div></li>
            <li><span class="hb-k" style="--c:#C2566F"><svg viewBox="0 0 24 24"><rect x="6" y="2.5" width="12" height="19" rx="3"/><path d="M9.5 8.5h5M9.5 12h3"/></svg></span><div><h3>Un coach que te conoce</h3><p>Te dice qué entrenar y qué comer, te recuerda beber agua y celebra tus logros, con tus datos reales.</p></div></li>
          </ul>
        </div>
      </div>
      <ol class="hb-flow" aria-label="Cómo se conecta todo">
        <li><b>Entrenas</b><span>Se guarda en tu registro y suma experiencia.</span><em class="tvx-pill" aria-hidden="true" data-tvx="flow.1">+120 EXP</em><i class="tvx-sweep" aria-hidden="true" style="--i:0"></i></li>
        <li><b>Comes</b><span>Tus calorías y macros del día se actualizan.</span><em class="tvx-pill" aria-hidden="true" data-tvx="flow.2">1.450 kcal</em><i class="tvx-sweep" aria-hidden="true" style="--i:1"></i></li>
        <li><b>Descansas</b><span>Ves si llegas a tus 7 a 9 horas.</span><em class="tvx-pill" aria-hidden="true" data-tvx="flow.3">7,5 h</em><i class="tvx-sweep" aria-hidden="true" style="--i:2"></i></li>
        <li><b>Practicas</b><span>Tu ICP y tu racha crecen.</span><em class="tvx-pill" aria-hidden="true" data-tvx="flow.4">Racha de 12 días</em><i class="tvx-sweep" aria-hidden="true" style="--i:3"></i></li>
        <li class="hb-end"><b>Un solo panel</b><span>Cuerpo y mente, en tu programa de hoy.</span><em class="tvx-pill" aria-hidden="true" data-tvx="flow.5">ICP 74</em><i class="tvx-sweep" aria-hidden="true" style="--i:4"></i></li>
      </ol>
    </div>
  </section>

  <section class="block soft">
    <div class="wrap">
      <div class="head center">
        <span class="kicker">Explora The Value</span>
        <h2 class="h2">Todo lo que necesitas para evolucionar</h2>
        <p class="lede">Accede a las tareas diarias, que te darán un entendimiento claro de quién eres y adónde quieres llegar.</p>
      </div>
      <div class="tiles" style="grid-template-columns:repeat(auto-fill,minmax(260px,1fr))">
        <div class="tile" style="cursor:default"><div class="tvx-viz tvx-life" aria-hidden="true"><svg viewBox="0 0 240 112" preserveAspectRatio="xMinYMid meet" focusable="false"><line class="tvx-base" x1="6" y1="64" x2="234" y2="64"/><path class="tvx-line tvx-draw" pathLength="100" stroke="url(#tvxG)" d="M12 64 C28 64 36 40 52 40 S76 78 92 78 S116 30 132 30 S156 88 172 88 S204 22 220 22"/><circle class="tvx-dot tvx-pop" style="--d:330" cx="52" cy="40" r="4.5"/><text class="tvx-lbl tvx-pop" style="--d:410" x="52" y="29" text-anchor="middle">+3</text><circle class="tvx-dot tvx-pop" style="--d:650" cx="92" cy="78" r="4.5"/><text class="tvx-lbl tvx-pop" style="--d:730" x="92" y="97" text-anchor="middle">−2</text><circle class="tvx-dot tvx-pop" style="--d:970" cx="132" cy="30" r="4.5"/><text class="tvx-lbl tvx-pop" style="--d:1050" x="132" y="19" text-anchor="middle">+4</text><circle class="tvx-dot tvx-pop" style="--d:1290" cx="172" cy="88" r="4.5"/><text class="tvx-lbl tvx-pop" style="--d:1370" x="172" y="107" text-anchor="middle">−4</text><circle class="tvx-halo" style="--d:1750;fill:#E2687A" cx="220" cy="22" r="6"/><circle class="tvx-pop" style="--d:1600" cx="220" cy="22" r="6.5" fill="url(#tvxG)"/><text class="tvx-val tvx-pop" style="--d:1680" x="220" y="9" text-anchor="middle" data-tvx="life.now">Hoy</text></svg></div><span class="k">01 · Origen</span><h3>Trabaja tu pasado</h3><p>Comprende tu historia, identifica tus heridas, reconoce tus creencias y transforma las experiencias que han marcado tu vida.</p></div>
        <div class="tile" style="cursor:default"><div class="tvx-viz tvx-mood" aria-hidden="true"><svg viewBox="0 0 240 112" preserveAspectRatio="xMinYMid meet" focusable="false"><line class="tvx-axis" x1="6" y1="92" x2="234" y2="92"/><path class="tvx-fade" style="--d:800" fill="url(#tvxGv)" d="M16 65.5 C21.7 63.4 38.7 53.3 50 52.6 C61.3 51.9 72.7 62.9 84 61.2 C95.3 59.5 106.7 44.7 118 42.5 C129.3 40.3 140.7 49.9 152 48.2 C163.3 46.5 174.7 36 186 32.4 C197.3 28.8 214.3 27.6 220 26.6 L220 92 L16 92 Z"/><path class="tvx-line tvx-draw" pathLength="100" stroke="url(#tvxG)" d="M16 65.5 C21.7 63.4 38.7 53.3 50 52.6 C61.3 51.9 72.7 62.9 84 61.2 C95.3 59.5 106.7 44.7 118 42.5 C129.3 40.3 140.7 49.9 152 48.2 C163.3 46.5 174.7 36 186 32.4 C197.3 28.8 214.3 27.6 220 26.6"/><circle class="tvx-dot tvx-pop" style="--d:140" cx="16" cy="65.5" r="3"/><text class="tvx-lbl" x="16" y="108" text-anchor="middle" data-tvx="d.1">L</text><circle class="tvx-dot tvx-pop" style="--d:360" cx="50" cy="52.6" r="3"/><text class="tvx-lbl" x="50" y="108" text-anchor="middle" data-tvx="d.2">M</text><circle class="tvx-dot tvx-pop" style="--d:580" cx="84" cy="61.2" r="3"/><text class="tvx-lbl" x="84" y="108" text-anchor="middle" data-tvx="d.3">X</text><circle class="tvx-dot tvx-pop" style="--d:800" cx="118" cy="42.5" r="3"/><text class="tvx-lbl" x="118" y="108" text-anchor="middle" data-tvx="d.4">J</text><circle class="tvx-dot tvx-pop" style="--d:1020" cx="152" cy="48.2" r="3"/><text class="tvx-lbl" x="152" y="108" text-anchor="middle" data-tvx="d.5">V</text><circle class="tvx-dot tvx-pop" style="--d:1240" cx="186" cy="32.4" r="3"/><text class="tvx-lbl" x="186" y="108" text-anchor="middle" data-tvx="d.6">S</text><text class="tvx-lbl" x="220" y="108" text-anchor="middle" data-tvx="d.7">D</text><circle class="tvx-halo" style="--d:1750;fill:#E2687A" cx="220" cy="26.6" r="5"/><circle class="tvx-pop" style="--d:1600" cx="220" cy="26.6" r="5.5" fill="url(#tvxG)"/><g class="tvx-pop" style="--d:1700"><rect class="tvx-chip" x="190" y="0" width="46" height="18" rx="9"/><text class="tvx-chip-t" x="213" y="12.5" text-anchor="middle" data-tvx="mood.chip">Calma</text></g></svg></div><span class="k">02 · Quién eres</span><h3>Trabaja tu presente</h3><p>Conócete, comprende tus emociones, fortalece tus valores y desarrolla la persona que eres hoy.</p></div>
        <div class="tile" style="cursor:default"><div class="tvx-viz tvx-vision" aria-hidden="true"><svg viewBox="0 0 240 112" preserveAspectRatio="xMinYMid meet" focusable="false"><circle class="tvx-ring" cx="196" cy="50" r="40"/><circle class="tvx-ring" cx="196" cy="50" r="27"/><circle cx="196" cy="50" r="14" fill="url(#tvxG)" opacity=".2"/><circle class="tvx-halo" style="--d:700;fill:none;stroke:#E2687A;stroke-width:2" cx="196" cy="50" r="14"/><circle class="tvx-pop" style="--d:250" cx="196" cy="50" r="7" fill="url(#tvxG)"/><path class="tvx-march" stroke="url(#tvxG)" d="M16 98 C56 98 66 46 108 58 S160 72 183 54"/><circle class="tvx-pop" style="--d:0;fill:var(--ink)" cx="16" cy="98" r="5"/><text class="tvx-lbl" x="10" y="84" data-tvx="vis.now">Hoy</text><text class="tvx-val" style="font-size:11.5px" x="196" y="106" text-anchor="middle" data-tvx="vis.goal">Tu visión</text></svg></div><span class="k">03 · Propósito</span><h3>Trabaja tu visión</h3><p>Define tu propósito, visualiza la vida que deseas construir y convierte tus sueños en objetivos y experiencias.</p></div>
        <div class="tile" style="cursor:default"><div class="tvx-viz tvx-streak" aria-hidden="true"><svg viewBox="0 0 240 112" preserveAspectRatio="xMinYMid meet" focusable="false"><rect class="tvx-cell" style="--d:0" x="0" y="6" width="20" height="20" rx="6" fill="#F39143"/><rect class="tvx-cell" style="--d:32" x="26" y="6" width="20" height="20" rx="6" fill="#F18D48"/><rect class="tvx-cell" style="--d:64" x="52" y="6" width="20" height="20" rx="6" fill="#F08A4D"/><rect class="tvx-cell tvx-cell-off" style="--d:96" x="78" y="6" width="20" height="20" rx="6"/><rect class="tvx-cell" style="--d:128" x="104" y="6" width="20" height="20" rx="6" fill="#ED8257"/><rect class="tvx-cell" style="--d:160" x="130" y="6" width="20" height="20" rx="6" fill="#EB7E5C"/><rect class="tvx-cell" style="--d:192" x="156" y="6" width="20" height="20" rx="6" fill="#EA7B61"/><rect class="tvx-cell" style="--d:224" x="0" y="32" width="20" height="20" rx="6" fill="#E87766"/><rect class="tvx-cell tvx-cell-off" style="--d:256" x="26" y="32" width="20" height="20" rx="6"/><rect class="tvx-cell" style="--d:288" x="52" y="32" width="20" height="20" rx="6" fill="#E56F70"/><rect class="tvx-cell" style="--d:320" x="78" y="32" width="20" height="20" rx="6" fill="#E46C75"/><rect class="tvx-cell" style="--d:352" x="104" y="32" width="20" height="20" rx="6" fill="#E2687A"/><rect class="tvx-cell" style="--d:384" x="130" y="32" width="20" height="20" rx="6" fill="#D66380"/><rect class="tvx-cell" style="--d:416" x="156" y="32" width="20" height="20" rx="6" fill="#CB5F86"/><rect class="tvx-cell" style="--d:448" x="0" y="58" width="20" height="20" rx="6" fill="#BF5A8C"/><rect class="tvx-cell" style="--d:480" x="26" y="58" width="20" height="20" rx="6" fill="#B45692"/><rect class="tvx-cell" style="--d:512" x="52" y="58" width="20" height="20" rx="6" fill="#A85198"/><rect class="tvx-cell" style="--d:544" x="78" y="58" width="20" height="20" rx="6" fill="#9D4D9E"/><rect class="tvx-cell" style="--d:576" x="104" y="58" width="20" height="20" rx="6" fill="#9148A4"/><rect class="tvx-cell" style="--d:608" x="130" y="58" width="20" height="20" rx="6" fill="#8644AA"/><rect class="tvx-cell" style="--d:640" x="156" y="58" width="20" height="20" rx="6" fill="#7A3FB0"/><rect class="tvx-cell-next" x="0.8" y="84.8" width="18.5" height="18.5" rx="5.5"/><rect class="tvx-cell-next" x="26.8" y="84.8" width="18.5" height="18.5" rx="5.5"/><rect class="tvx-cell-next" x="52.8" y="84.8" width="18.5" height="18.5" rx="5.5"/><rect class="tvx-cell-next" x="78.8" y="84.8" width="18.5" height="18.5" rx="5.5"/><rect class="tvx-cell-next" x="104.8" y="84.8" width="18.5" height="18.5" rx="5.5"/><rect class="tvx-cell-next" x="130.8" y="84.8" width="18.5" height="18.5" rx="5.5"/><rect class="tvx-cell-next" x="156.8" y="84.8" width="18.5" height="18.5" rx="5.5"/><rect class="tvx-today tvx-pop" style="--d:780" x="153" y="55" width="26" height="26" rx="8.5"/><text class="tvx-big" x="196" y="52">12</text><text class="tvx-lbl" x="196" y="68" data-tvx="streak.1">días</text><text class="tvx-lbl" x="196" y="81" data-tvx="streak.2">de racha</text></svg></div><span class="k">04 · Tu mentalidad</span><h3>Entrena tu mentalidad</h3><p>Desarrolla disciplina, fortalece tu pensamiento, transforma tus creencias y construye hábitos que impulsen tu evolución.</p></div>
        <div class="tile" style="cursor:default"><div class="tvx-viz tvx-rings" aria-hidden="true"><svg viewBox="0 0 240 112" preserveAspectRatio="xMinYMid meet" focusable="false"><g transform="rotate(-90 54 56)"><circle class="tvx-track" cx="54" cy="56" r="46" stroke-width="9"/><circle class="tvx-arc" style="--l:84;--d:0;stroke:var(--tvx-c1)" cx="54" cy="56" r="46" stroke-width="9" pathLength="100"/><circle class="tvx-track" cx="54" cy="56" r="34" stroke-width="9"/><circle class="tvx-arc" style="--l:71;--d:150;stroke:var(--tvx-c2)" cx="54" cy="56" r="34" stroke-width="9" pathLength="100"/><circle class="tvx-track" cx="54" cy="56" r="22" stroke-width="9"/><circle class="tvx-arc" style="--l:82;--d:300;stroke:var(--tvx-c3)" cx="54" cy="56" r="22" stroke-width="9" pathLength="100"/></g><circle cx="128" cy="18" r="4" style="fill:var(--tvx-c1)"/><text class="tvx-lbl" x="138" y="22" data-tvx="ring.1">Movimiento</text><text class="tvx-val" x="138" y="36">420 kcal</text><circle cx="128" cy="48" r="4" style="fill:var(--tvx-c2)"/><text class="tvx-lbl" x="138" y="52" data-tvx="ring.2">Ejercicio</text><text class="tvx-val" x="138" y="66">32 min</text><circle cx="128" cy="78" r="4" style="fill:var(--tvx-c3)"/><text class="tvx-lbl" x="138" y="82" data-tvx="ring.3">Pasos</text><text class="tvx-val" x="138" y="96" data-tvx="ring.v3">8.240</text></svg></div><span class="k">05 · Bienestar físico</span><h3>Entrena tu cuerpo</h3><p>Sigue un programa de entrenamiento, mejora tu nutrición y controla tu descanso para alcanzar tu mejor versión física.</p></div>
        <div class="tile" style="cursor:default"><div class="tvx-viz tvx-sleep" aria-hidden="true"><svg viewBox="0 0 240 112" preserveAspectRatio="xMinYMid meet" focusable="false"><defs><linearGradient id="tvxSleepG" gradientUnits="userSpaceOnUse" x1="0" y1="26" x2="0" y2="86"><stop offset="0" stop-color="#F39143"/><stop offset=".34" stop-color="#E2687A"/><stop offset="1" style="stop-color:var(--tvx-g3)"/></linearGradient></defs><line class="tvx-base" x1="60" y1="26" x2="236" y2="26"/><text class="tvx-lbl" x="0" y="29.5" data-tvx="sleep.0">Despierto</text><line class="tvx-base" x1="60" y1="46" x2="236" y2="46"/><text class="tvx-lbl" x="0" y="49.5" data-tvx="sleep.1">REM</text><line class="tvx-base" x1="60" y1="66" x2="236" y2="66"/><text class="tvx-lbl" x="0" y="69.5" data-tvx="sleep.2">Ligero</text><line class="tvx-base" x1="60" y1="86" x2="236" y2="86"/><text class="tvx-lbl" x="0" y="89.5" data-tvx="sleep.3">Profundo</text><path class="tvx-line tvx-draw" pathLength="100" stroke="url(#tvxSleepG)" d="M60 26 H66.6 V66 H82 V86 H104 V66 H117.2 V46 H128.2 V66 H145.8 V86 H161.2 V66 H176.6 V46 H192 V66 H205.2 V46 H218.4 V66 H231.6 V26 H236"/><text class="tvx-lbl" x="60" y="108">23:00</text><text class="tvx-lbl" x="148" y="108" text-anchor="middle">03:00</text><text class="tvx-lbl" x="236" y="108" text-anchor="end">07:00</text><text class="tvx-val tvx-fade" style="--d:1500" x="236" y="11" text-anchor="end">7 h 30 min</text></svg></div><span class="k">06 · Descanso</span><h3>Controla tu sueño</h3><p>Mejora la calidad de tu descanso, establece horarios saludables y monitoriza tus hábitos de sueño para recuperar tu energía.</p></div>
        <div class="tile" style="cursor:default"><div class="tvx-viz tvx-macro" aria-hidden="true"><svg viewBox="0 0 240 112" preserveAspectRatio="xMinYMid meet" focusable="false"><g transform="rotate(-90 54 56)"><circle class="tvx-track" cx="54" cy="56" r="38" stroke-width="14"/><circle class="tvx-seg" style="--l:43.8;--d:0;stroke:var(--tvx-c1)" cx="54" cy="56" r="38" stroke-width="14" pathLength="100" stroke-dashoffset="-0.6"/><circle class="tvx-seg" style="--l:28.8;--d:380;stroke:var(--tvx-c3)" cx="54" cy="56" r="38" stroke-width="14" pathLength="100" stroke-dashoffset="-45.6"/><circle class="tvx-seg" style="--l:23.8;--d:760;stroke:var(--tvx-c2)" cx="54" cy="56" r="38" stroke-width="14" pathLength="100" stroke-dashoffset="-75.6"/></g><text class="tvx-val" style="font-size:14px" x="54" y="58" text-anchor="middle" data-tvx="mac.kcal">1.850</text><text class="tvx-lbl" x="54" y="71" text-anchor="middle">kcal</text><circle cx="128" cy="18" r="4" style="fill:var(--tvx-c1)"/><text class="tvx-lbl" x="138" y="22" data-tvx="mac.1">Carbohidratos</text><text class="tvx-val" x="138" y="36">45 %</text><circle cx="128" cy="48" r="4" style="fill:var(--tvx-c3)"/><text class="tvx-lbl" x="138" y="52" data-tvx="mac.2">Proteínas</text><text class="tvx-val" x="138" y="66">30 %</text><circle cx="128" cy="78" r="4" style="fill:var(--tvx-c2)"/><text class="tvx-lbl" x="138" y="82" data-tvx="mac.3">Grasas</text><text class="tvx-val" x="138" y="96">25 %</text></svg></div><span class="k">07 · Nutrición</span><h3>Cuida tu nutrición</h3><p>Diseña un plan nutricional equilibrado, controla tus hábitos alimenticios y aprende a nutrir tu cuerpo de forma consciente.</p></div>
        <a class="tile dark" href="#membresia"><div class="tvx-viz tvx-mark" aria-hidden="true"><svg viewBox="0 0 240 112" preserveAspectRatio="xMinYMid meet" focusable="false"><defs><linearGradient id="tvxMarkG" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="64" y2="64"><stop offset="0" stop-color="#F07623"/><stop offset=".5" stop-color="#B95C69"/><stop offset="1" stop-color="#6A4398"/></linearGradient><radialGradient id="tvxMarkGlow"><stop offset="0" stop-color="#E2687A" stop-opacity=".6"/><stop offset="1" stop-color="#E2687A" stop-opacity="0"/></radialGradient><mask id="tvxMarkM" maskUnits="userSpaceOnUse" x="-24" y="-24" width="112" height="112"><rect x="-24" y="-24" width="112" height="112" fill="#fff"/><circle cx="32" cy="32" r="10.8" fill="#000"/></mask></defs><circle class="tvx-glow" cx="56" cy="56" r="58" fill="url(#tvxMarkGlow)"/><g transform="translate(14 14) scale(1.31)"><g class="tvx-markr"><rect width="64" height="64" fill="none"/><g mask="url(#tvxMarkM)" fill="url(#tvxMarkG)"><rect class="tvx-sq" style="--x:-10px;--y:-10px;--d:0" x="3.4" y="3.4" width="27.6" height="27.6" rx="4.6"/><rect class="tvx-sq" style="--x:10px;--y:-10px;--d:90" x="33" y="3.4" width="27.6" height="27.6" rx="4.6"/><rect class="tvx-sq" style="--x:-10px;--y:10px;--d:180" x="3.4" y="33" width="27.6" height="27.6" rx="4.6"/><rect class="tvx-sq" style="--x:10px;--y:10px;--d:270" x="33" y="33" width="27.6" height="27.6" rx="4.6"/></g><circle class="tvx-pop" style="--d:560" cx="32" cy="32" r="8.6" fill="url(#tvxMarkG)"/></g></g></svg></div><span class="k">Membresía</span><h3>Todo, en un solo programa</h3><p>300 días, la app y la comunidad.</p><span class="go">Empieza ahora →</span></a>
      </div>
    </div>
  </section>

  <section class="block tvd-sec" aria-labelledby="tvd-t">
    <div class="wrap">
      <div class="head center">
        <span class="kicker">Así se ve tu avance</span>
        <h2 class="h2" id="tvd-t">Tu evolución, convertida en datos</h2>
        <p class="lede">Cada práctica que registras alimenta tu panel: tu ICP, tu racha, tu equilibrio y tu recorrido de 300 días.</p>
      </div>
      <div class="tvd" id="tvd">
        <div class="tvd-top"><span class="tvd-dots" aria-hidden="true"><i></i><i></i><i></i></span><span class="tvd-tag">Ejemplo ilustrativo del panel de la app</span></div>
        <div class="tvd-grid">
          <article class="tvd-card tvd-icp">
            <div class="tvd-h"><span>Índice de Crecimiento Personal</span><span class="tvd-pill">↑ +43 pts</span></div>
            <div class="tvd-big"><b data-count="74">74</b><small>/ 100</small></div>
            <div class="tvd-line" id="tvd-line" role="img" aria-label="Ejemplo: el ICP sube de 31 a 74 en 12 semanas"></div>
          </article>
          <article class="tvd-card tvd-day">
            <div class="tvd-h"><span>Tu reto</span><span class="tvd-muted">29 %</span></div>
            <div class="tvd-ring" id="tvd-ring" role="img" aria-label="Ejemplo: día 87 de 300"></div>
            <div class="tvd-streak"><b data-count="12">12</b> días de racha <span class="tvd-flames" id="tvd-flames" aria-hidden="true"></span></div>
          </article>
          <article class="tvd-card tvd-radar">
            <div class="tvd-h"><span>Equilibrio</span><span class="tvd-muted">escala 1-10</span></div>
            <div id="tvd-radar" role="img" aria-label="Ejemplo: equilibrio entre las dimensiones mental, emocional, conductual y espiritual"></div>
            <div class="tvd-chips" id="tvd-chips"></div>
          </article>
          <article class="tvd-card tvd-bars">
            <div class="tvd-h"><span>Prácticas por día</span>
              <div class="tvd-seg" role="tablist" aria-label="Periodo"><button type="button" role="tab" aria-selected="true" data-range="14">2 semanas</button><button type="button" role="tab" aria-selected="false" data-range="28">4 semanas</button></div>
            </div>
            <div class="tvd-legend"><span><i class="m"></i>Mente</span><span><i class="b"></i>Cuerpo y diario</span></div>
            <div class="tvd-stack" id="tvd-stack" role="img" aria-label="Ejemplo: prácticas registradas por día"></div>
          </article>
          <article class="tvd-card tvd-path">
            <div class="tvd-h"><span>Recorrido de 300 días</span><span class="tvd-muted"><b>87</b> de 300</span></div>
            <div class="days tvd-days" id="days" aria-hidden="true"></div>
            <div class="tvd-legend"><span><i class="d1"></i>Completado</span><span><i class="d2"></i>Hoy</span><span><i class="d0"></i>Por venir</span></div>
          </article>
        </div>
      </div>
      <div class="tvd-cta"><a class="btn primary" href="#membresia">Empieza tu día 1</a></div>
    </div>
  </section>

  <section class="block" style="padding-top:0">
    <div class="wrap">
      <div class="idea">
        <div>
          <span class="k" data-i18n="id.k">Nuestra idea</span>
          <h2 data-i18n="id.t">Una decisión al día.</h2>
          <p data-i18n="id.l">Todo The Value cabe en este gesto. No te pedimos cambiar tu vida de golpe: cada día, una sola decisión que te acerca a tu mejor versión.</p>
          <div style="margin-top:32px"><div class="promise">
          <span class="k" style="font-size:15px;font-weight:700;letter-spacing:-0.005em;color:var(--gold)" data-i18n="pm.k">Nuestra promesa</span>
          <div class="row"><span class="ic">1</span><div><b data-i18n="pm.1t">Cada día sabrás qué decisión tomar.</b><span data-i18n="pm.1">Clara, concreta y pensada para tu fase.</span></div></div>
          <div class="row"><span class="ic">7</span><div><b data-i18n="pm.2t">Cada semana verás tu ICP.</b><span data-i18n="pm.2">Con tus propios datos, sin promesas milagro.</span></div></div>
          </div>
          </div>
        </div>
        <form class="pay" id="pay" aria-label="Elige tu plan">
          <div class="pay-img pay-art" aria-hidden="true"><span class="pa-ring"><svg viewBox="0 0 64 64"><defs><linearGradient id="pa-grad-1" x1="0" y1="0" x2="64" y2="64" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#F39143"/><stop offset=".55" stop-color="#E2687A"/><stop offset="1" stop-color="#C99BEA"/></linearGradient></defs><circle class="t" cx="32" cy="32" r="26"/><circle class="v" cx="32" cy="32" r="26" stroke="url(#pa-grad-1)"/></svg><span><span data-i18n="pa.day">Día</span><b>1</b><span data-i18n="pa.of">de 300</span></span></span><span class="pa-tx"><b data-i18n="pa.t">Tu programa de 300 días</b><span data-i18n="pa.l">Lecciones, tareas diarias, tu ICP cada semana y la comunidad.</span></span></div>
          <label class="opt"><input type="radio" name="plan" value="completo" checked><span class="flag" data-plan-flag="pro">Lanzamiento · Ahorra 50 %</span><span class="dot"></span><span class="nm"><b><em class="tier pro" data-plan-tier="pro">Pro</em> Programa completo</b><small>Todo incluido · 300 días · pago único</small></span><span class="pr" data-plan-price="pro"><s>182,75 €</s> <b>81,99 €</b></span></label>
          <label class="opt"><input type="radio" name="plan" value="mensual"><span class="flag" data-plan-flag="basico">Lanzamiento · Ahorra 50 %</span><span class="dot"></span><span class="nm"><b>Mensual</b><small>Programa completo · se cobra cada mes</small></span><span class="pr" data-plan-price="basico"><s>19,99 €</s> <b>9,99 €</b><small>/mes</small></span></label>
          <a class="pay-cta" id="pay-cta" href="#">Conseguir esta oferta</a>
          <p class="pay-trial" data-trial-only><svg viewBox="0 0 24 24"><path d="M20 12v8H4v-8M2 7h20v5H2zM12 22V7M12 7H7.5a2.5 2.5 0 1 1 0-5C11 2 12 7 12 7zM12 7h4.5a2.5 2.5 0 1 0 0-5C13 2 12 7 12 7z"/></svg><span>Lanzamiento: empiezas con <b><span data-trial-days>10</span> días de Pro gratis</b>, sin tarjeta.</span></p>
          <div class="pay-m"><span>VISA</span><span>Mastercard</span><span>AMEX</span><span>Apple Pay</span><span>Google Pay</span><span>PayPal</span></div>
          <p class="pay-f">Pago seguro con Stripe o PayPal · IVA incluido según tu país</p>
        </form>
      </div>
    </div>
  </section>

  <section class="apps apps-x" aria-label="Descarga la app">
    <div class="apps-bg" aria-hidden="true"><picture><source media="(max-width:760px)" srcset="assets/web/img/transformacion-movil.jpg"><img data-parallax="0.07" src="assets/web/img/transformacion.jpg" alt="" loading="lazy" decoding="async"></picture></div>
    <div class="wrap apps-in">
      <div class="apps-tx">
        <p class="apps-k">La app de The Value</p>
        <h2>Tu transformación, en cualquier momento y lugar</h2>
        <p>Lleva The Value en el bolsillo, estés donde estés.</p>
        <ul class="apps-list">
          <li><span aria-hidden="true">01</span>Tus prácticas del día, en un toque</li>
          <li><span aria-hidden="true">02</span>Recordatorios suaves, a tu hora</li>
          <li><span aria-hidden="true">03</span>Tu ICP y tu evolución, siempre contigo</li>
        </ul>
      </div>
      <div class="apps-act">
        <div class="apps-qr"><span class="apps-qr-c" id="apps-qr" aria-hidden="true"></span><span>Escanea y descarga<br>la app de The Value</span></div>
        <a class="store" id="store-ios" href="#" aria-label="Descárgala en el App Store"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M16.4 12.6c0-2.4 2-3.6 2.1-3.7-1.1-1.7-2.9-1.9-3.5-1.9-1.5-.2-2.9.9-3.7.9-.8 0-1.9-.9-3.2-.8-1.6 0-3.1 1-4 2.4-1.7 3-.4 7.4 1.2 9.8.8 1.2 1.8 2.5 3 2.4 1.2 0 1.7-.8 3.1-.8 1.5 0 1.9.8 3.2.8 1.3 0 2.2-1.2 3-2.4.9-1.4 1.3-2.7 1.3-2.8 0 0-2.5-1-2.5-3.9zM14 5.5c.7-.8 1.1-1.9 1-3-1 0-2.1.7-2.8 1.5-.6.7-1.2 1.8-1 2.9 1.1.1 2.1-.6 2.8-1.4z"/></svg><span><small>Descárgala en el</small><b>App Store</b></span></a>
        <a class="store" id="store-android" href="#" aria-label="Disponible en Google Play"><svg viewBox="0 0 24 24" aria-hidden="true"><path fill="#34A853" d="M3.6 2.3 13.4 12l-9.8 9.7c-.4-.2-.6-.6-.6-1.1V3.4c0-.5.2-.9.6-1.1z"/><path fill="#FBBC04" d="m16.7 15.3-3.3-3.3 3.3-3.3 3.8 2.2c1 .6 1 1.6 0 2.2l-3.8 2.2z"/><path fill="#4285F4" d="M16.7 15.3 13.4 12l-9.8 9.7c.4.2.9.2 1.4-.1l11.7-6.3z"/><path fill="#EA4335" d="M16.7 8.7 5 2.4c-.5-.3-1-.3-1.4-.1l9.8 9.7 3.3-3.3z"/></svg><span><small>Disponible en</small><b>Google Play</b></span></a>
      </div>
    </div>
  </section>

  <section class="cmx" aria-label="Comunidad">
    <div class="wrap">
      <div class="cmx-card">
        <img class="cmx-img" src="assets/web/img/comunidad-amigos.jpg" alt="Un grupo de personas sonriendo y ayudando juntas" loading="lazy">
        <div class="cmx-shade" aria-hidden="true"></div>
        <div class="cmx-tx">
          <span class="cmx-k">Comunidad The Value</span>
          <h2>No camines solo.<br>Tu gente está más cerca de lo que crees.</h2>
          <p>Activa tu ubicación y descubre personas cerca de ti que están en tu mismo proceso. Comparte avances, queda para practicar y crece en compañía.</p>
          <ul class="cmx-chips">
            <li><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 21s-7-6.2-7-11.5A7 7 0 0 1 19 9.5C19 14.8 12 21 12 21z"/><circle cx="12" cy="9.5" r="2.5"/></svg>Personas cerca de ti</li>
            <li><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="9" cy="8" r="3.5"/><path d="M2.5 20c.6-3.6 3.3-6 6.5-6s5.9 2.4 6.5 6"/><path d="M16 4.6a3.5 3.5 0 0 1 0 6.8M18 14.3c2 .7 3.2 2.8 3.5 5.7"/></svg>En tu misma fase</li>
            <li><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 5h16v10H8l-4 4z"/></svg>Retos y muro compartidos</li>
          </ul>
          <a class="btn primary cmx-cta" href="#membresia">Únete a la comunidad</a>
        </div>
        <div class="tvx-near" aria-hidden="true"><svg class="tvx-radar" viewBox="0 0 120 120" focusable="false"><defs><linearGradient id="tvxSweepG" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#F8B27A" stop-opacity="0"/><stop offset="1" stop-color="#F8B27A" stop-opacity=".5"/></linearGradient></defs><circle class="tvx-rr" cx="60" cy="60" r="56"/><circle class="tvx-rr" cx="60" cy="60" r="38"/><circle class="tvx-rr" cx="60" cy="60" r="20"/><g class="tvx-sweepg"><path d="M60 60 L60 4 A56 56 0 0 1 108.5 32 Z" fill="url(#tvxSweepG)"/></g><g class="tvx-peer" style="--d:3891"><circle cx="90" cy="35" r="9" fill="#F8B27A"/><text x="90" y="37.8" text-anchor="middle">AL</text></g><g class="tvx-peer" style="--d:2489"><circle cx="20" cy="50" r="9" fill="#D9BFEA"/><text x="20" y="52.8" text-anchor="middle">MR</text></g><g class="tvx-peer" style="--d:1105"><circle cx="75" cy="100" r="9" fill="#F49AAE"/><text x="75" y="102.8" text-anchor="middle">JP</text></g><g class="tvx-peer" style="--d:1736"><circle cx="38" cy="90" r="9" fill="#9FE0C8"/><text x="38" y="92.8" text-anchor="middle">SC</text></g><circle class="tvx-me-h" cx="60" cy="60" r="7" fill="#F8B27A"/><circle cx="60" cy="60" r="6" fill="url(#tvxG)" stroke="#FFFFFF" stroke-width="2"/></svg><div class="tvx-near-tx"><b data-tvx="near.t">Cerca de ti</b><span><b class="tvx-near-n">4</b> <span data-tvx="near.s">personas en tu misma fase</span></span></div></div>
      </div>
    </div>
  </section>

  <section class="block" style="padding-top:clamp(64px,8vw,112px)">
    <div class="wrap">
      <div class="head">
        <span class="kicker" data-i18n="cp.k">Por qué The Value</span>
        <h2 class="h2" data-i18n="cp.t">No somos una app de hábitos ni una biblioteca de contenidos</h2>
        <p class="lede" data-i18n="cp.l">Somos una plataforma que conecta propósito, conciencia, crecimiento, acción y evolución.</p>
      </div>
      <div class="compare"><table class="cmp-t">
        <tr><th style="width:22%" data-i18n="cp.h1">Alternativa</th><th data-i18n="cp.h2">Qué ofrece</th><th data-i18n="cp.h3">Dónde se queda corta</th><th style="width:26%">The Value</th></tr>
        <tr><td data-i18n="cp.1a">Plataformas de cursos</td><td data-i18n="cp.1b">Bibliotecas de programas con referentes.</td><td data-i18n="cp.1c">Mucho contenido, sin un camino que mida tu avance.</td><td data-i18n="cp.1d">Un solo camino de 300 días con ICP.</td></tr>
        <tr><td data-i18n="cp.2a">Apps de hábitos</td><td data-i18n="cp.2b">Rachas y recordatorios.</td><td data-i18n="cp.2c">Hábitos sueltos, sin preguntar quién eres ni para qué.</td><td data-i18n="cp.2d">Hábitos ligados a tu propósito y tus valores.</td></tr>
        <tr><td data-i18n="cp.3a">Meditación y bienestar</td><td data-i18n="cp.3b">Calma y descanso.</td><td data-i18n="cp.3c">Cuidan cómo estás, no hacia dónde vas.</td><td data-i18n="cp.3d">Mente, cuerpo y propósito juntos.</td></tr>
        <tr><td data-i18n="cp.4a">Coaching personal</td><td data-i18n="cp.4b">Acompañamiento a medida.</td><td data-i18n="cp.4c">Caro y difícil de sostener 300 días.</td><td data-i18n="cp.4d">Método guiado a precio de suscripción.</td></tr>
      </table></div>
    </div>
  </section>

  <section class="block hfaq-sec" aria-labelledby="hfaq-t">
    <div class="wrap hfaq-in">
      <div class="hfaq-head">
        <h2 class="h2" id="hfaq-t" data-i18n="hq.t">Preguntas frecuentes</h2>
        <p class="lede" data-i18n="hq.l">Lo que conviene saber antes de empezar.</p>
        <a class="btn ghost" href="#ayuda" data-i18n="hq.more">Ver todas las preguntas</a>
      </div>
      <div class="hfaq">
        <details><summary data-i18n="fq.1q">¿Qué es The Value?</summary><p data-i18n="fq.1">Una plataforma de evolución humana: un programa de 300 días, una aplicación y una comunidad para descubrir tu propósito y medir tu crecimiento con el ICP.</p></details>
        <details><summary data-i18n="hq.1q">¿Qué diferencia hay entre el plan Completo y el Mensual?</summary><p data-i18n="hq.1">Ninguna en contenido: los dos te dan el programa completo de 300 días con todo incluido. Solo cambia la forma de pago: el Completo se paga una sola vez y es tuyo de por vida; el Mensual se paga cada mes.</p></details>
        <details data-trial-only><summary data-i18n="hq.2q">¿Puedo probarlo antes de pagar?</summary><p><span data-i18n="hq.2a">Sí. Empiezas con</span> <b><span data-trial-days>10</span> <span data-i18n="hq.2b">días de Pro gratis</span></b><span data-i18n="hq.2c">, sin tarjeta.</span></p></details>
        <details><summary data-i18n="hq.4q">¿Puedo cancelar el plan mensual?</summary><p data-i18n="hq.4">Sí, cuando quieras, desde tu cuenta.</p></details>
        <details><summary data-i18n="hq.5q">¿Cómo puedo pagar?</summary><p data-i18n="hq.5">Con tarjeta, Apple Pay o Google Pay a través de Stripe, o con tu cuenta de PayPal. Recibes la factura por correo.</p></details>
        <details><summary data-i18n="fq.2q">¿Cuánto tiempo necesito al día?</summary><p data-i18n="fq.2">Te recomendamos un mínimo de 20 minutos al día. Tú configuras los tiempos, el esfuerzo y el ritmo de tu plan, y puedes registrar tus tareas desde el móvil o por WhatsApp.</p></details>
        <details><summary data-i18n="fq.3q">¿Qué es el ICP?</summary><p data-i18n="fq.3">El Índice de Crecimiento Personal. Defines tus valores, los puntúas y ves cómo evolucionan semana a semana.</p></details>
        <details><summary data-i18n="fq.5q">¿Qué pasa con mis datos?</summary><p data-i18n="fq.5">Tus datos personales, de salud y emocionales son tuyos. Se protegen y nunca se venden.</p></details>
      </div>
    </div>
  </section>

  <section class="block fcta" aria-labelledby="fcta-t">
    <canvas class="tvx-days" aria-hidden="true"></canvas>
    <div class="wrap fcta-in">
      <h2 id="fcta-t" data-i18n="fc.t">Tu día 1 empieza con una decisión.</h2>
      <p data-i18n="fc.l">300 días para conocerte, cambiar tu forma de pensar y ver tu avance con tus propios datos.</p>
      <div class="fcta-b"><a class="btn primary" href="#membresia" data-i18n="fc.c">Empieza ahora</a></div>
      <ul class="tv-trust"><li data-trial-only><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg><span><span data-trial-days>10</span> <span data-i18n="hv.t1">días de Pro gratis, sin tarjeta</span></span></li><li><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg><span data-i18n="hv.t3">Pago seguro con Stripe o PayPal</span></li></ul>
    </div>
  </section>
</div>
