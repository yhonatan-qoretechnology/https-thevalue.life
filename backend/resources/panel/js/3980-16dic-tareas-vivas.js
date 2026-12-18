/* ==== 16 dic · Tareas diarias más vivas: Creencias, Valores y Emociones ====
   - Cada módulo tiene su color y su degradado (Creencias violeta, Valores coral, Emociones azul).
   - Al entrar en una pestaña: las tarjetas aparecen escalonadas, las barras crecen, los anillos se dibujan,
     las líneas de las gráficas se trazan y los números cuentan hasta su valor.
   - Movimiento constante y suave en lo importante: brillo que recorre la tarjeta principal, anillo con
     reflejo que gira, punto final de las gráficas que late y barra del paso actual con un destello.
   - Al responder (repintados de la misma pestaña) no se repite la entrada, para no distraer.
   Todo se desactiva con «reducir movimiento». */

var TD_THEME = {creencias:"td-creencias", valores:"td-valores", emociones:"td-emociones", abundancia:"td-abundancia"};
var tdLastKey = "", tdBusy = false;

/* Degradados compartidos para los anillos y las gráficas (se usan con url(#…) desde el CSS) */
function tdDefs(){
  if(document.getElementById('td-defs')) return;
  var d = document.createElement('div');
  d.innerHTML = '<svg id="td-defs" width="0" height="0" style="position:absolute" aria-hidden="true" focusable="false"><defs>'+
    '<linearGradient id="tdGc" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#5B21B6"/><stop offset="1" stop-color="#A855F7"/></linearGradient>'+
    '<linearGradient id="tdGv" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#86198F"/><stop offset="1" stop-color="#E879F9"/></linearGradient>'+
    '<linearGradient id="tdGe" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#4338CA"/><stop offset="1" stop-color="#818CF8"/></linearGradient>'+
    '<linearGradient id="tdGa" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#9A3412"/><stop offset="1" stop-color="#F59E0B"/></linearGradient>'+
    '</defs></svg>';
  document.body.appendChild(d.firstChild);
}

function tdCount(el){
  var t = el.textContent.trim(), m = /^(\d{1,4})(\s?%)?$/.exec(t); if(!m) return;
  var to = +m[1], suf = m[2] || '', t0 = performance.now(), dur = 900;
  if(to===0) return;
  function step(now){ var k = Math.min(1, (now - t0)/dur), e = 1 - Math.pow(1 - k, 3); el.textContent = Math.round(to*e) + suf; if(k<1) requestAnimationFrame(step); }
  el.textContent = '0' + suf; requestAnimationFrame(step);
}

function tdApply(){
  if(tdBusy) return; tdBusy = true;
  try{
    var main = document.getElementById('main');
    var theme = state.activeTab==="diario" ? TD_THEME[state.diarioSubtab] : null;
    var page = main && theme ? main.querySelector(':scope > .val-page, :scope > .p12-page, :scope > div > .val-page') : null;
    if(!page){ tdLastKey = ""; return; }
    if(page.classList.contains('td-page')) return;
    tdDefs();
    page.classList.add('td-page', theme);
    var view = (main.querySelector('.text-tabs .active[data-diario-module-tab]') || {}).getAttribute ? main.querySelector('.text-tabs .active[data-diario-module-tab]').getAttribute('data-diario-module-tab') : 'inicio';
    var sub = state.erCur || state.crmSel || state.vsPracSel || '';
    var key = state.diarioSubtab + '|' + view + '|' + sub;
    var fresh = key!==tdLastKey; tdLastKey = key;
    var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    page.querySelectorAll('.vs-line').forEach(function(p){ p.setAttribute('pathLength', '1'); });
    if(!fresh || reduce){ page.classList.add('td-static'); return; }
    page.classList.add('td-anim');
    var cards = page.querySelectorAll(':scope > .card, :scope > details.card, :scope > .vs-steps, :scope > .cv-today, :scope > .er-two, :scope > .vs-seg');
    cards.forEach(function(c, i){ c.style.setProperty('--td-i', Math.min(i, 8)); });
    /* Lo que está fuera de pantalla se anima al llegar a ello */
    var targets = page.querySelectorAll('.vs-bar, .cv-ring, .vs-chart, .er-bars, .cv-amb-l, .cv-cmp-l, .er-split, .vs-kpis, .val-hero-stats, .cv-bank-n, .vs-avg');
    if(!('IntersectionObserver' in window)){ targets.forEach(function(t){ t.classList.add('is-in'); }); return; }
    var io = new IntersectionObserver(function(es){ es.forEach(function(en){
      if(!en.isIntersecting) return; var t = en.target; io.unobserve(t); t.classList.add('is-in');
      if(t.matches('.vs-kpis, .val-hero-stats')) t.querySelectorAll('b').forEach(tdCount);
      if(t.matches('.cv-bank-n')) tdCount(t);
      if(t.matches('.vs-avg')){ var b = t.querySelector('b'); if(b) tdCount(b); }
      if(t.matches('.cv-ring')){ var r = t.querySelector('b'); if(r) tdCount(r); }
    }); }, {rootMargin:'0px 0px -6% 0px'});
    targets.forEach(function(t){ io.observe(t); });
  }catch(e){ console.error('td', e); }
  finally{ tdBusy = false; }
}
(function(){
  if(!window.MutationObserver) return;
  function start(){ var main = document.getElementById('main'); if(!main) return setTimeout(start, 300);
    new MutationObserver(function(){ tdApply(); }).observe(main, {childList:true}); tdApply(); }
  if(document.body) start(); else document.addEventListener('DOMContentLoaded', start);
})();
