/* ==== 12 dic · Historia interactiva ==== */
(function(){
  var root = document.querySelector('[data-view="historia"]'); if(!root) return;
  var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  document.documentElement.classList.add('hx-js');
  /* Racha: 204 cuadritos que se encienden */
  var dots = root.querySelector('.hx-dots');
  if(dots){ var h = ''; for(var i=0;i<68;i++) h += '<i></i>'; dots.innerHTML = h; }
  function runStreak(){
    var n = root.querySelector('[data-hx-count]'), list = dots ? dots.querySelectorAll('i') : [], total = 204, t0 = null;
    if(!n || n.dataset.done) return; n.dataset.done = '1';
    if(reduce){ n.textContent = total; [].forEach.call(list, function(x){ x.classList.add('on'); }); return; }
    function step(ts){ if(!t0) t0 = ts; var p = Math.min(1, (ts - t0)/1400), e = 1 - Math.pow(1 - p, 3), v = Math.round(total*e);
      n.textContent = v; var k = Math.round(list.length*e); for(var j=0;j<list.length;j++) list[j].classList.toggle('on', j<k);
      if(p<1) requestAnimationFrame(step); }
    requestAnimationFrame(step);
  }
  var rv = root.querySelector('[data-hx-reveal]');
  if(rv) rv.addEventListener('click', function(){ var a = root.querySelector('.hx-ans'), open = a.hidden; a.hidden = !open; rv.setAttribute('aria-expanded', open); rv.textContent = open ? 'Ocultar' : 'Ver mi respuesta'; });
  /* Cuaderno: pestañas */
  var tabs = [].slice.call(root.querySelectorAll('.hx-tabs [role=tab]'));
  function sel(t, focus){ tabs.forEach(function(x){ var on = x===t; x.setAttribute('aria-selected', on); x.tabIndex = on ? 0 : -1; document.getElementById(x.getAttribute('aria-controls')).hidden = !on; }); if(focus) t.focus(); }
  tabs.forEach(function(t, i){
    t.addEventListener('click', function(){ sel(t); });
    t.addEventListener('keydown', function(e){ var d = {ArrowDown:1,ArrowRight:1,ArrowUp:-1,ArrowLeft:-1}[e.key]; if(!d) return; e.preventDefault(); sel(tabs[(i + d + tabs.length) % tabs.length], true); });
  });
  /* 300 días */
  var rg = root.querySelector('[data-hx-range]'), lv = root.querySelector('.hx-levels');
  if(lv){ var s = ''; for(var k=0;k<31;k++) s += '<i></i>'; lv.innerHTML = s; }
  function days(){
    var d = +rg.value, lvl = Math.min(31, Math.floor(d/10) + 1), msg;
    root.querySelector('[data-hx-day]').textContent = d; root.querySelector('[data-hx-lv]').textContent = lvl;
    rg.style.setProperty('--p', ((d-1)/299*100)+'%');
    [].forEach.call(lv.children, function(x, j){ x.classList.toggle('on', j<lvl); });
    if(d<=21) msg = 'Día '+d+': aprendes a repetir algo. Todavía no te ha cambiado.';
    else if(d<90) msg = 'Día '+d+': ya lo repites sin pensar. Ahora toca distinguir si algo cambia o solo se repite.';
    else if(d<240) msg = 'Día '+d+': empiezas a reaccionar distinto ante las mismas cosas.';
    else if(d<300) msg = 'Día '+d+': los cambios los notan los demás antes que tú.';
    else msg = 'Día 300: ya no repites algo. Eres otra persona.';
    root.querySelector('[data-hx-msg]').textContent = msg;
  }
  if(rg){ rg.addEventListener('input', days); days(); }
  /* Capítulos: aparición y menú activo */
  var secs = [].slice.call(root.querySelectorAll('.hx-sec')), links = [].slice.call(root.querySelectorAll('[data-hx]'));
  links.forEach(function(a){ a.addEventListener('click', function(e){ e.preventDefault(); var t = document.getElementById(a.getAttribute('data-hx')); if(t) t.scrollIntoView({behavior: reduce ? 'auto' : 'smooth', block:'start'}); }); });
  if('IntersectionObserver' in window){
    var io = new IntersectionObserver(function(es){ es.forEach(function(en){ if(en.isIntersecting){ en.target.classList.add('is-in'); if(en.target.id==='hx-c1') runStreak(); } }); }, {threshold:.18});
    secs.forEach(function(s){ io.observe(s); });
    var io2 = new IntersectionObserver(function(es){ es.forEach(function(en){ if(!en.isIntersecting) return; links.forEach(function(a){ var on = a.getAttribute('data-hx')===en.target.id; a.classList.toggle('is-on', on); if(on && a.parentNode.scrollTo) a.parentNode.scrollTo({left: a.offsetLeft - 20, behavior: reduce ? 'auto' : 'smooth'}); }); }); }, {rootMargin:'-45% 0px -50% 0px'});
    secs.forEach(function(s){ io2.observe(s); });
  } else { secs.forEach(function(s){ s.classList.add('is-in'); }); runStreak(); }
})();
