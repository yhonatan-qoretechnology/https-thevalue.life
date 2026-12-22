/* ==========================================================================
   Inicio · nivel «capítulos» (21 dic) — referencia: geodehabits.org
   - Marca html.tvh mientras el inicio está abierto (menú en píldora, escenario).
   - html.g-inhero sobre el video (menú oscuro), html.g-scrolled al bajar.
   - Escenario fijo: cielo, colinas y destellos; cambia de tono por capítulo.
   - Raíl de capítulos con su nombre al pasar el ratón.
   - La portada se recoge en una tarjeta al bajar.
   - Objetos 3D flotando a distintas profundidades (parallax).
   - La app: la pantalla del teléfono cambia con cada paso.
   - Mini gráficas en los datos de «Todo tu crecimiento».
   ========================================================================== */
(function(){
  var view = document.querySelector('.view[data-view="inicio"]'); if(!view) return;
  var html = document.documentElement;
  html.classList.add('tvp');
  var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  var hero = view.querySelector('.alb-hero'), tv3d = document.getElementById('tv3d');
  var chs = [].slice.call(view.querySelectorAll('[data-ch]'));
  function clamp(v, a, b){ return v < a ? a : (v > b ? b : v); }
  function shown(){ return getComputedStyle(view).display !== 'none'; }

  /* ---------- Escenario ---------- */
  var stage = document.createElement('div');
  stage.className = 'g-stage'; stage.setAttribute('aria-hidden', 'true');
  var sparks = '', seed = 7;
  function rnd(){ seed = (seed * 9301 + 49297) % 233280; return seed / 233280; }
  for(var k = 0; k < 34; k++){
    sparks += '<i style="--x:' + (rnd() * 100).toFixed(1) + '%;--y:' + (rnd() * 70).toFixed(1) + '%;--r:' + (1.5 + rnd() * 2.5).toFixed(1) +
      'px;--d:' + (2.4 + rnd() * 3).toFixed(1) + 's;--dl:-' + (rnd() * 4).toFixed(1) + 's"></i>';
  }
  stage.innerHTML = '<div class="g-dusk"></div><div class="g-sun"></div><div class="g-sun g-sun-2"></div><div class="g-sparks">' + sparks + '</div>' +
    '<svg class="g-hills" viewBox="0 0 1440 360" preserveAspectRatio="none">' +
    '<path class="h1" d="M0 190C170 136 340 150 520 178S860 104 1050 146 1300 204 1440 160V360H0Z"/>' +
    '<path class="h2" d="M0 252C200 212 390 232 570 250S910 204 1110 236 1340 268 1440 246V360H0Z"/>' +
    '<path class="h3" d="M0 306C240 282 470 298 710 310S1130 286 1440 302V360H0Z"/></svg>';
  view.insertBefore(stage, view.firstChild);

  /* ---------- Raíl de capítulos ---------- */
  var rail = document.createElement('nav'), dots = [];
  rail.className = 'g-rail'; rail.setAttribute('aria-label', 'Capítulos del inicio');
  document.body.appendChild(rail);
  /* Se rehace cuando la historia 3D monta sus capítulos (evento tv3d:ready) */
  function buildRail(){
    chs = [].slice.call(view.querySelectorAll('[data-ch]'));
    rail.innerHTML = chs.map(function(c, i){
      var n = c.getAttribute('data-ch');
      return '<button type="button" data-g="' + i + '" aria-label="' + n + '"><span>' + n + '</span></button>';
    }).join('');
    dots = [].slice.call(rail.querySelectorAll('button'));
    cur = -1; onScroll();
  }
  function topOf(el){ return el.getBoundingClientRect().top + scrollY; }
  rail.addEventListener('click', function(e){
    var b = e.target.closest('button'); if(!b) return;
    var c = chs[+b.getAttribute('data-g')];
    var y = Math.max(0, topOf(c) - (c === hero || c.classList.contains('tv3d-anchor') ? 0 : 76));
    if(window.tv3dScrollTo) window.tv3dScrollTo(y, {duration: 1.4});
    else scrollTo({top: y, behavior: reduce ? 'auto' : 'smooth'});
  });

  /* ---------- Objetos flotantes ---------- */
  var floats = [].slice.call(view.querySelectorAll('.g-fl')).map(function(f){
    return {el: f, sec: f.closest('section'), z: parseFloat(getComputedStyle(f).getPropertyValue('--z')) || .5};
  });

  /* ---------- La app: pasos y pantalla ---------- */
  var steps = [].slice.call(view.querySelectorAll('.g-step'));
  var shots = [].slice.call(view.querySelectorAll('.g-screen img'));
  var bars = [].slice.call(view.querySelectorAll('.g-phone-bar i'));
  function setStep(i){
    steps.forEach(function(s, j){ s.classList.toggle('is-on', j === i); });
    shots.forEach(function(s, j){ s.classList.toggle('is-on', j === i); });
    bars.forEach(function(s, j){ s.classList.toggle('is-on', j === i); });
  }
  if(steps.length && 'IntersectionObserver' in window){
    var stepIO = new IntersectionObserver(function(es){
      es.forEach(function(e){ if(e.isIntersecting) setStep(+e.target.getAttribute('data-i')); });
    }, {rootMargin:'-46% 0px -46% 0px'});
    steps.forEach(function(s){ stepIO.observe(s); });
    /* Que las pantallas siguientes ya estén cargadas al llegar */
    shots.forEach(function(s){ s.loading = 'eager'; });
  }

  /* ---------- Mini gráficas de «Todo tu crecimiento» ---------- */
  var facts = [].slice.call(view.querySelectorAll('.inc-facts > div'));
  if(facts.length === 3){
    var d = '<span class="g-mini g-mini-days" aria-hidden="true">';
    for(var j = 0; j < 30; j++) d += '<i style="--i:' + j + ';--h:' + (22 + Math.pow(j / 29, 1.6) * 78).toFixed(0) + '%"></i>';
    facts[0].appendChild(frag(d + '</span>'));
    var cols = ['#F39143', '#F39143', '#F39143', '#E2687A', '#E2687A', '#E2687A', '#B05B9E', '#B05B9E', '#B05B9E', '#7A3FB0', '#7A3FB0'];
    var m = '<span class="g-mini g-mini-mods" aria-hidden="true">';
    cols.forEach(function(c, i){ m += '<i class="' + (i && i % 3 === 0 ? 'gap' : '') + '" style="--i:' + i + ';--c:' + c + '"></i>'; });
    facts[1].appendChild(frag(m + '</span>'));
    facts[2].appendChild(frag('<svg class="g-mini g-mini-icp" viewBox="0 0 120 28" aria-hidden="true"><path d="M2 24 L18 21 L34 22 L50 16 L66 17 L82 11 L98 9 L116 4"/><circle cx="116" cy="4" r="3"/></svg>'));
    if('IntersectionObserver' in window){
      var mIO = new IntersectionObserver(function(es){
        es.forEach(function(e){ if(e.isIntersecting){ e.target.classList.add('is-in'); mIO.unobserve(e.target); } });
      }, {threshold:.6});
      [].forEach.call(view.querySelectorAll('.g-mini'), function(g){ if(reduce) g.classList.add('is-in'); else mIO.observe(g); });
    }
  }
  function frag(s){ var t = document.createElement('template'); t.innerHTML = s; return t.content; }

  /* ---------- Cada fotograma ---------- */
  var vh = innerHeight, cur = -1, ticking = false;
  function frame(){
    ticking = false;
    var home = shown();
    html.classList.toggle('tvh', home);
    html.classList.toggle('g-scrolled', scrollY > 40);
    if(!home){ html.classList.remove('g-inhero', 'g-dusk'); return; }
    var y = scrollY, hh = hero ? hero.offsetHeight : vh;
    if(!tv3d) html.classList.toggle('g-inhero', y < hh - 90);

    /* La portada se recoge en una tarjeta */
    if(hero && !reduce) hero.style.setProperty('--g-hc', clamp(y / (hh * .85), 0, 1).toFixed(3));

    /* Capítulo activo: el último cuyo inicio pasó el 45 % de la pantalla */
    var a = 0;
    for(var i = 0; i < chs.length; i++){ if(chs[i].getBoundingClientRect().top <= vh * .45) a = i; }
    if(a !== cur){
      cur = a;
      dots.forEach(function(b, j){ b.classList.toggle('is-on', j === a); if(j === a) b.setAttribute('aria-current', 'true'); else b.removeAttribute('aria-current'); });
      var tone = chs[a].getAttribute('data-tone');
      html.classList.toggle('g-dusk', tone === 'dusk');
      stage.style.setProperty('--g-hy', (a % 3 === 0 ? 0 : (a % 3 === 1 ? 22 : 10)) + 'px');
      stage.style.setProperty('--g-sx', (a % 2 ? -6 : 4) + 'vmax');
    }

    /* Fondo vivo: soles, colinas y destellos se desplazan y giran con el scroll, cada uno a su ritmo */
    if(!reduce) moveStage(y / vh);

    /* Objetos flotantes: más cerca, más se mueven */
    if(!reduce) floats.forEach(function(f){
      var r = f.sec.getBoundingClientRect();
      if(r.bottom < -200 || r.top > vh + 200) return;
      var c = (r.top + r.height * (parseFloat(f.el.style.getPropertyValue('--y')) / 100)) - vh / 2;
      f.el.style.setProperty('--py', clamp(-c * (.06 + f.z * .14), -90, 90).toFixed(1) + 'px');
    });
  }
  var suns = [].slice.call(stage.querySelectorAll('.g-sun')), hillP = [].slice.call(stage.querySelectorAll('.g-hills path')),
      sparkL = stage.querySelector('.g-sparks');
  function moveStage(t){
    if(suns[0]) suns[0].style.transform = 'translate3d(' + (Math.sin(t * .42) * 10).toFixed(2) + 'vmax,' + (Math.cos(t * .3) * 8 - 2).toFixed(2) + 'vmax,0) scale(' + (1 + Math.sin(t * .6) * .08).toFixed(3) + ')';
    if(suns[1]) suns[1].style.transform = 'translate3d(' + (-Math.sin(t * .36 + 1) * 12).toFixed(2) + 'vmax,' + (-Math.cos(t * .27 + 1) * 9).toFixed(2) + 'vmax,0) scale(' + (1 + Math.cos(t * .5) * .1).toFixed(3) + ')';
    hillP.forEach(function(p, i){
      var sp = [.35, .6, .95][i] || .5;
      p.style.transform = 'translate(' + (Math.sin(t * sp + i) * 80).toFixed(1) + 'px,' + (Math.sin(t * sp * 1.3 + i * 2) * (8 + i * 6)).toFixed(1) + 'px)';
    });
    if(sparkL) sparkL.style.transform = 'translate3d(0,' + (Math.sin(t * .5) * -5).toFixed(2) + 'vh,0) rotate(' + (t * 3).toFixed(2) + 'deg)';
  }
  function onScroll(){ if(!ticking){ ticking = true; requestAnimationFrame(frame); } }
  addEventListener('scroll', onScroll, {passive:true});
  addEventListener('resize', function(){ vh = innerHeight; onScroll(); });
  addEventListener('tv:route', function(){ cur = -1; setTimeout(frame, 30); });
  addEventListener('hashchange', function(){ cur = -1; setTimeout(frame, 30); });
  addEventListener('tv3d:ready', function(){ setTimeout(buildRail, 30); });
  buildRail();
  frame();
})();
