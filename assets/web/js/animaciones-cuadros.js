/* ==========================================================================
   Movimiento y gráficas de los cuadros (tvx)
   --------------------------------------------------------------------------
   Independiente del resto de la página: no toca la configuración (TV_PAY),
   la API, los formularios ni los pagos. Cada pieza arranca cuando se ve y se
   para al salir de pantalla. Con «reducir movimiento» todo queda quieto.
   ========================================================================== */
(function(){
  var d = document, root = d.documentElement;
  var mm = function(q){ try{ return window.matchMedia(q).matches; }catch(e){ return false; } };
  var reduce = mm('(prefers-reduced-motion: reduce)');
  root.classList.add('tvx-js');

  /* ---------- Textos propios en español e inglés (sigue al selector de idioma) ---------- */
  var EN = {
    'life.now':'Today', 'mood.chip':'Calm',
    'd.1':'M', 'd.2':'T', 'd.3':'W', 'd.4':'T', 'd.5':'F', 'd.6':'S', 'd.7':'S',
    'vis.now':'Today', 'vis.goal':'Your vision',
    'streak.1':'day', 'streak.2':'streak',
    'ring.1':'Move', 'ring.2':'Exercise', 'ring.3':'Steps',
    'sleep.0':'Awake', 'sleep.1':'REM', 'sleep.2':'Light', 'sleep.3':'Deep',
    'mac.1':'Carbs', 'mac.2':'Protein', 'mac.3':'Fat',
    'dial.k':'day',
    'flow.1':'+120 XP', 'flow.2':'1,450 kcal', 'flow.3':'7.5 h', 'flow.4':'12-day streak', 'flow.5':'ICP 74',
    'near.t':'Near you', 'near.s':'people in your same phase',
    'pg.s1':'Origin', 'pg.s2':'Who you are', 'pg.s3':'Purpose', 'pg.s4':'Mindset',
    'pg.busy':'Busy', 'pg.evo':'Evolving',
    'venn.1':'Philosophy', 'venn.2':'Psychology', 'venn.3':'Neuroscience', 'chk.l':'5 of 7 days this week',
    'conv.1':'Science', 'conv.2':'Philosophy', 'conv.3':'Spirituality', 'conv.n':'Your own judgment',
    'mis.a':'Day 1', 'mis.b':'Day 300', 'vis.a':'One day of motivation', 'vis.b':'A measurable process',
    'mf.dir':'Where you are going', 'ring.v3':'8,240', 'mac.kcal':'1,850'
  };
  var ES = {};
  function isEn(){ return (root.lang || 'es').slice(0, 2) === 'en'; }
  function applyLang(){
    var en = isEn();
    [].forEach.call(d.querySelectorAll('[data-tvx]'), function(el){
      var k = el.getAttribute('data-tvx');
      if(!(k in ES)) ES[k] = el.textContent;
      var t = en ? EN[k] : ES[k];
      if(t != null && el.textContent !== t) el.textContent = t;
    });
  }
  applyLang();
  window.addEventListener('tv:lang', function(){ applyLang(); coachReset(); });

  var ease = function(x){ return -(Math.cos(Math.PI * x) - 1) / 2; };   // suave al empezar y al llegar
  var CYCLE = { fill: 6500, hold: 2200, fade: 600 };                     // mismo ritmo en el dial y en el cierre
  function cyclePos(t){
    var T = CYCLE.fill + CYCLE.hold + CYCLE.fade, k = t % T;
    if(k < CYCLE.fill) return { day: 300 * ease(k / CYCLE.fill), lit: 1 };
    if(k < CYCLE.fill + CYCLE.hold) return { day: 300, lit: 1 };
    return { day: 300, lit: 1 - (k - CYCLE.fill - CYCLE.hold) / CYCLE.fade };
  }

  /* ---------- 300 días: el dial cuenta los días ---------- */
  function dial(el){
    var p = el.querySelector('.tvx-dial-p'), n = el.querySelector('.tvx-dial-n'),
        h = el.querySelector('.tvx-dial-h'), lit = el.querySelector('.tvx-dial-lit');
    var raf = 0, t0 = 0;
    function set(day, a){
      p.setAttribute('stroke-dasharray', (day / 3).toFixed(2) + ' 100');
      n.textContent = String(Math.max(1, Math.round(day)));
      h.setAttribute('transform', 'rotate(' + (day / 300 * 360).toFixed(2) + ' 75 75)');
      lit.style.opacity = a; h.style.opacity = a;
    }
    function frame(ts){ if(!t0) t0 = ts; var s = cyclePos(ts - t0); set(s.day, s.lit); raf = requestAnimationFrame(frame); }
    set(300, 1);
    if(reduce) return;
    el.__tvxStart = function(){ cancelAnimationFrame(raf); t0 = 0; raf = requestAnimationFrame(frame); };
    el.__tvxStop = function(){ cancelAnimationFrame(raf); raf = 0; set(1, 1); };
    set(1, 1);
  }
  [].forEach.call(d.querySelectorAll('.tvx-dial'), dial);

  /* ---------- Cierre: 300 puntos, uno por día, que se encienden ---------- */
  function days(section){
    var cv = section.querySelector('.tvx-days'); if(!cv || !cv.getContext) return;
    var ctx = cv.getContext('2d'), raf = 0, t0 = 0, W = 0, H = 0, dpr = 1, grid = null;
    var STOPS = [[243,145,67],[226,104,122],[122,63,176]];
    function mix(t){
      var s = t < .55 ? 0 : 1, a = STOPS[s], b = STOPS[s + 1], k = s ? (t - .55) / .45 : t / .55;
      return 'rgb(' + Math.round(a[0] + (b[0] - a[0]) * k) + ',' + Math.round(a[1] + (b[1] - a[1]) * k) + ',' + Math.round(a[2] + (b[2] - a[2]) * k) + ')';
    }
    function layout(){
      var r = cv.getBoundingClientRect(); dpr = Math.min(2, window.devicePixelRatio || 1);
      W = r.width; H = r.height; if(!W || !H) return false;
      cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
      var compact = W < 600, cols = 30, rows = 10, pad = compact ? 6 : 16;
      var gap = Math.min(40, (Math.min(W, 1240) - pad * 2) / (cols - (compact ? 1 : 0)));
      var rad = compact ? gap * .27 : Math.max(1.6, Math.min(3.4, gap * .11));
      var gw = gap * (cols - 1), gy = Math.min(gap, (H - pad * 2 - (compact ? 0 : 32)) / (rows - 1)), gh = gy * (rows - 1);
      grid = { cols: cols, rows: rows, gap: gap, gy: gy, rad: rad, base: compact ? .2 : .14, x0: (W - gw) / 2, y0: (H - gh) / 2, col: [] };
      for(var c = 0; c < cols; c++) grid.col.push(mix(c / (cols - 1)));
      return true;
    }
    function draw(day, lit){
      if(!grid && !layout()) return;
      var muted = getComputedStyle(root).getPropertyValue('--muted').trim() || '#5E5867';
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.clearRect(0, 0, W, H);
      for(var i = 0; i < 300; i++){
        var c = i % grid.cols, r = Math.floor(i / grid.cols), x = grid.x0 + c * grid.gap, y = grid.y0 + r * grid.gy;
        var on = i < day;
        ctx.globalAlpha = on ? .85 * lit + grid.base * (1 - lit) : grid.base;
        ctx.fillStyle = on ? grid.col[c] : muted;
        ctx.beginPath(); ctx.arc(x, y, on && i === Math.floor(day) - 1 && day < 300 ? grid.rad * 1.6 : grid.rad, 0, Math.PI * 2); ctx.fill();
      }
      ctx.globalAlpha = 1;
    }
    function frame(ts){ if(!t0) t0 = ts; var s = cyclePos(ts - t0); draw(s.day, s.lit); raf = requestAnimationFrame(frame); }
    function refresh(){ grid = null; if(layout()) { if(reduce || !raf) draw(reduce ? 300 : 0, 1); } }
    if('ResizeObserver' in window) new ResizeObserver(refresh).observe(section); else window.addEventListener('resize', refresh);
    if(reduce){ refresh(); return; }
    section.__tvxStart = function(){ cancelAnimationFrame(raf); t0 = 0; if(!grid) layout(); raf = requestAnimationFrame(frame); };
    section.__tvxStop = function(){ cancelAnimationFrame(raf); raf = 0; };
  }
  [].forEach.call(d.querySelectorAll('.fcta'), days);

  /* ---------- Coach: escribe y cambia de mensaje mientras se ve ---------- */
  var coach = d.querySelector('.hb-coach'), coachSpan = coach && coach.querySelector('span'), coachTimer = 0, coachI = 0;
  var COACH = coachSpan ? {
    es: [coachSpan.textContent, 'Llevas 12 días de racha. ¡Sigue así!', 'Tu ICP subió 2 puntos esta semana.'],
    en: ['Leg day today 💪 and you still need 2 glasses of water.', 'You are on a 12-day streak. Keep going!', 'Your ICP went up 2 points this week.']
  } : null;
  function coachShow(i){
    if(!COACH) return;
    var list = isEn() ? COACH.en : COACH.es;
    coach.classList.add('tvx-typing');
    coachTimer = setTimeout(function(){
      coachSpan.textContent = list[i % list.length];
      coach.classList.remove('tvx-typing');
      coachTimer = setTimeout(function(){ coachI++; coachShow(coachI); }, 4600);
    }, 900);
  }
  function coachReset(){
    if(!COACH) return;
    clearTimeout(coachTimer); coach.classList.remove('tvx-typing');
    coachSpan.textContent = (isEn() ? COACH.en : COACH.es)[coachI % 3];
    if(coach.classList.contains('tvx-on') && !reduce) coachTimer = setTimeout(function(){ coachI++; coachShow(coachI); }, 4600);
  }
  if(coach && COACH && !reduce){
    coach.__tvxStart = function(){ clearTimeout(coachTimer); coachI = 0; coachShow(0); };
    coach.__tvxStop = function(){ clearTimeout(coachTimer); coach.classList.remove('tvx-typing'); };
  }

  /* ---------- Historia: el hilo avanza con la lectura ---------- */
  (function(){
    var ch = d.querySelector('.chapters'), th = ch && ch.querySelector('.tvx-thread');
    if(!th || reduce) return;
    var items = [].slice.call(ch.querySelectorAll('.chapter')), tick = 0, live = false;
    function upd(){
      tick = 0;
      var r = ch.getBoundingClientRect(), mid = window.innerHeight * .58;
      th.style.setProperty('--p', Math.max(0, Math.min(1, (mid - r.top) / (r.height || 1))).toFixed(4));
      items.forEach(function(it){ it.classList.toggle('tvx-reached', it.getBoundingClientRect().top + 14 < mid); });
    }
    function onScroll(){ if(!tick) tick = requestAnimationFrame(upd); }
    function start(){ if(live) return; live = true; window.addEventListener('scroll', onScroll, { passive: true }); window.addEventListener('resize', onScroll); upd(); }
    function stop(){ if(!live) return; live = false; window.removeEventListener('scroll', onScroll); window.removeEventListener('resize', onScroll); }
    if('IntersectionObserver' in window){
      new IntersectionObserver(function(es){ es.forEach(function(e){ if(e.isIntersecting) start(); else stop(); }); }).observe(ch);
    } else start();
  })();

  /* ---------- Visibilidad: arranca al verse, se para al salir ---------- */
  var els = [].slice.call(d.querySelectorAll('.tvx-viz, .tvx-dial, .tvx-near, .sit .art, .hb-today, .hb-coach, .hb-flow, .compare, .fcta'));
  function on(el){ if(el.classList.contains('tvx-on')) return; el.classList.add('tvx-on'); if(el.__tvxStart) el.__tvxStart(); }
  function off(el){ if(!el.classList.contains('tvx-on')) return; el.classList.remove('tvx-on'); if(el.__tvxStop) el.__tvxStop(); }
  if(!('IntersectionObserver' in window)){ els.forEach(on); return; }
  var io = new IntersectionObserver(function(entries){
    entries.forEach(function(e){
      if(e.isIntersecting && e.intersectionRatio >= .4) on(e.target);
      else if(!e.isIntersecting) off(e.target);
    });
  }, { threshold: [0, .4] });
  els.forEach(function(el){ io.observe(el); });
  /* Al volver a la pestaña, los relojes se reanudan; al ocultarla, se paran */
  d.addEventListener('visibilitychange', function(){
    els.forEach(function(el){ if(!el.classList.contains('tvx-on')) return; if(d.hidden){ if(el.__tvxStop) el.__tvxStop(); } else if(el.__tvxStart) el.__tvxStart(); });
  });
})();
