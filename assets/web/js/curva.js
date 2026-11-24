/* ==========================================================================
   Inicio: la curva del 1 % (gráfica interactiva), botón «Cómo funciona»
   y vista de ejemplo de la comunidad mientras no haya vídeo.
   ========================================================================== */
(function(){
  /* «Cómo funciona»: baja hasta los pasos sin cambiar de vista */
  document.addEventListener('click', function(e){
    var a = e.target.closest && e.target.closest('[data-scroll-to]'); if(!a) return;
    var t = document.querySelector(a.getAttribute('data-scroll-to')); if(!t) return;
    e.preventDefault();
    var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
    var nav = document.querySelector('header.nav'), off = (nav ? nav.offsetHeight : 0) + 12;
    window.scrollTo({top: t.getBoundingClientRect().top + window.pageYOffset - off, behavior: reduce ? 'auto' : 'smooth'});
  });
})();
(function(){
  var svg = document.getElementById('cur-svg'); if(!svg) return;
  var N = 300, YMAX = 20, W = 1000, H = 360;
  var range = document.getElementById('cur-r'), plot = svg.parentNode;
  var upL = svg.querySelector('.cur-upl'), dnL = svg.querySelector('.cur-dnl'), area = svg.querySelector('.cur-area');
  var mark = plot.querySelector('.cur-mark'), dU = plot.querySelector('.cur-dot.up'), dD = plot.querySelector('.cur-dot.dn');
  var outD = document.getElementById('cur-d'), outU = document.getElementById('cur-up'), outN = document.getElementById('cur-dn');
  var ms = [].slice.call(document.querySelectorAll('.cur-ms [data-day]'));
  var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  function x(d){ return (d/N)*W; }
  function y(v){ return H - (Math.min(v, YMAX)/YMAX)*H; }
  function up(d){ return Math.pow(1.01, d); }
  function dn(d){ return Math.pow(0.99, d); }
  function path(fn, to){
    var p = 'M0,'+y(fn(0)).toFixed(1);
    for(var d=2; d<=to; d+=2) p += 'L'+x(d).toFixed(1)+','+y(fn(d)).toFixed(1);
    if(to%2) p += 'L'+x(to).toFixed(1)+','+y(fn(to)).toFixed(1);
    return p;
  }
  /* Curvas completas de fondo (lo que viene) */
  svg.querySelector('.cur-ghost.u').setAttribute('d', path(up, N));
  svg.querySelector('.cur-ghost.d').setAttribute('d', path(dn, N));
  function lang(){ return (document.documentElement.lang||'es').slice(0,2)==='en' ? 'en' : 'es'; }
  function fmt(v){
    var dec = v >= 10 ? 1 : 2;
    return '×'+v.toLocaleString(lang()==='en' ? 'en-US' : 'es-ES', {minimumFractionDigits:dec, maximumFractionDigits:dec});
  }
  var cur = N;
  function draw(d){
    d = Math.max(1, Math.min(N, Math.round(d))); cur = d;
    upL.setAttribute('d', path(up, d));
    dnL.setAttribute('d', path(dn, d));
    area.setAttribute('d', path(up, d)+'L'+x(d).toFixed(1)+','+H+'L0,'+H+'Z');
    var px = (d/N)*100;
    mark.style.left = px+'%';
    dU.style.left = px+'%'; dU.style.top = (y(up(d))/H*100)+'%';
    dD.style.left = px+'%'; dD.style.top = (y(dn(d))/H*100)+'%';
    outD.textContent = d; outU.textContent = fmt(up(d)); outN.textContent = fmt(dn(d));
    if(String(range.value)!==String(d)) range.value = d;
    range.setAttribute('aria-valuetext', (lang()==='en' ? 'Day ' : 'Día ')+d+': '+fmt(up(d))+' / '+fmt(dn(d)));
    ms.forEach(function(b){ b.setAttribute('aria-pressed', String(+b.getAttribute('data-day')===d)); });
  }
  function msLabels(){ ms.forEach(function(b){ var d = +b.getAttribute('data-day'); var o = b.querySelector('b'); if(o) o.textContent = fmt(up(d)); }); }
  var anim = 0;
  function play(from, to, dur){
    cancelAnimationFrame(anim);
    if(reduce){ draw(to); return; }
    var t0 = performance.now();
    (function step(now){
      var p = Math.min(1, (now-t0)/dur), e = 1 - Math.pow(1-p, 3);   // sale rápido, llega suave
      draw(from + (to-from)*e);
      if(p < 1) anim = requestAnimationFrame(step);
    })(t0);
  }
  range.addEventListener('input', function(){ cancelAnimationFrame(anim); draw(+range.value); });
  ms.forEach(function(b){ b.addEventListener('click', function(){ play(cur, +b.getAttribute('data-day'), 700); }); });
  window.addEventListener('tv:lang', function(){ setTimeout(function(){ msLabels(); draw(cur); }, 0); });
  msLabels(); draw(N);
  /* Un solo momento orquestado: al entrar en pantalla, la curva se dibuja del día 1 al 300. */
  if(!reduce && 'IntersectionObserver' in window){
    draw(1);
    var io = new IntersectionObserver(function(es){
      es.forEach(function(e){ if(!e.isIntersecting) return; io.disconnect(); play(1, N, 1800); });
    }, {threshold:0.35});
    io.observe(plot);
    window.addEventListener('tv:route', function(ev){ if(ev.detail==='inicio' && cur===1) setTimeout(function(){ io.observe(plot); }, 0); });
  }
})();
