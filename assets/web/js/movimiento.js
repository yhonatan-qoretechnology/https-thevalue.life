(function(){
  var mm = function(q){ try{ return window.matchMedia(q).matches; }catch(e){ return false; } };
  var reduce = mm('(prefers-reduced-motion: reduce)');
  var fine = mm('(hover: hover) and (pointer: fine)');
  var hasIO = 'IntersectionObserver' in window;
  var CFG = window.TV_PAY || {};

  /* Enlaces a la app (inicio de sesión) */
  function appLinks(){ [].forEach.call(document.querySelectorAll('[data-app-link]'), function(a){ a.setAttribute('href', CFG.appUrl || 'app/'); }); }
  appLinks();

  /* ---------- Números que cuentan ---------- */
  function tween(el, to, dur, dec){
    if(!el) return;
    to = +to; dec = dec || 0; dur = dur || 900;
    var from = parseFloat(String(el.textContent).replace(',', '.')) || 0;
    if(reduce || from===to){ el.textContent = to.toFixed(dec); return; }
    var t0 = null;
    function step(ts){
      if(t0===null) t0 = ts;
      var p = Math.min(1, (ts-t0)/dur), e = 1-Math.pow(1-p, 3);
      el.textContent = (from + (to-from)*e).toFixed(dec);
      if(p<1) requestAnimationFrame(step);
    }
    requestAnimationFrame(step);
  }
  window.tvTween = tween;

  /* ---------- Aparición al hacer scroll ---------- */
  var RV = '.head,.included > *,.tiles > *,.idea > *,.cm-tx,.cm-video,.compare,.pg-head,.pg-split > *,.pg-path,.pg-three > *,.pg-dark,.pg-center > *,.pg-end,.pg-note,.jr-head,.jr-grid,.thinkers-grid > *,.faq details,.statement,.pillars > *,.mvv > *,.chapter,.moral,.beliefs > *,.manifesto,.quality > *,.promise-hero,.tvd,.tvd-cta,.lg-doc,.page-head > *,.story aside,.sit-nav';
  var io = hasIO ? new IntersectionObserver(function(es){
    es.forEach(function(e){
      if(!e.isIntersecting) return;
      var el = e.target; io.unobserve(el);
      el.classList.add('rv-in');
      var d = parseFloat(el.style.getPropertyValue('--rv-d')) || 0;
      setTimeout(function(){ el.classList.add('rv-done'); }, d + 950);
    });
  }, {rootMargin:'0px 0px -10% 0px', threshold:0}) : null;   /* aparece en cuanto su borde superior entra (también los bloques altos) */
  function prepare(){
    [].forEach.call(document.querySelectorAll(RV), function(el){
      if(el.closest('.ob,.ck,.ck-modal,header,footer,.hero-video')) return;
      if(!el.classList.contains('rv')){
        el.classList.add('rv');
        var sibs = el.parentElement ? [].filter.call(el.parentElement.children, function(c){ return c.matches(RV); }) : [el];
        el.style.setProperty('--rv-d', Math.min(Math.max(0, sibs.indexOf(el)), 8)*70 + 'ms');
      }
      if(!io || reduce) el.classList.add('rv-in','rv-done'); else io.observe(el);
    });
  }
  function replay(view){
    if(!view || !io || reduce) return;
    [].forEach.call(view.querySelectorAll('.rv'), function(el){ el.classList.remove('rv-in','rv-done'); io.observe(el); });
  }
  prepare();

  /* ---------- Héroe: palabras que suben ---------- */
  function splitHero(){
    var h = document.querySelector('.hv-content h1'); if(!h || h.querySelector('.w')) return;
    var idx = 0, frag = document.createDocumentFragment();
    [].slice.call(h.childNodes).forEach(function(n){
      if(n.nodeType===3){
        n.textContent.split(/(\s+)/).forEach(function(part){
          if(!part) return;
          if(/^\s+$/.test(part)){ frag.appendChild(document.createTextNode(part)); return; }
          var s = document.createElement('span'); s.className = 'w'; s.style.setProperty('--wi', idx++); s.textContent = part; frag.appendChild(s);
        });
      } else if(n.nodeType===1){
        var w = document.createElement('span'); w.className = 'w'; w.style.setProperty('--wi', idx++); w.appendChild(n.cloneNode(true)); frag.appendChild(w);
      }
    });
    h.textContent = ''; h.appendChild(frag);
  }
  [].forEach.call(document.querySelectorAll('.hv-themes li'), function(li, i){ li.style.setProperty('--ti', i); });
  var hero = document.querySelector('.hero-video');
  if(hero && !hero.querySelector('.hv-scroll')) hero.insertAdjacentHTML('beforeend', '<span class="hv-scroll" aria-hidden="true"><i></i></span>');
  window.addEventListener('tv:lang', function(){ splitHero(); });

  /* ---------- Cambio de vista ---------- */
  window.addEventListener('tv:route', function(e){
    var v = document.querySelector('.view[data-view="'+e.detail+'"]'); if(!v) return;
    if(!reduce){ v.classList.remove('view-in'); void v.offsetWidth; v.classList.add('view-in'); }
    replay(v);
    if(e.detail==='inicio') requestAnimationFrame(update);
  });

  /* ---------- Cabecera, progreso de lectura y parallax del héroe ---------- */
  var nav = document.querySelector('header.nav'), prog = null;
  if(nav){ nav.insertAdjacentHTML('beforeend', '<div class="tv-progress" aria-hidden="true"><i></i></div>'); prog = nav.querySelector('.tv-progress'); }
  var hc = document.querySelector('.hv-content'), hm = document.querySelector('.hv-media'), ticking = false;
  function update(){
    ticking = false;
    var y = window.pageYOffset || 0, max = document.documentElement.scrollHeight - window.innerHeight;
    if(nav) nav.classList.toggle('scrolled', y > 8);
    if(prog) prog.style.setProperty('--sp', max>0 ? Math.min(1, y/max).toFixed(4) : 0);
    if(!reduce && hero && hero.offsetParent && hc && hm){
      var hh = hero.offsetHeight || 1, t = Math.min(1, y/hh);
      if(y < hh + 50){
        hc.style.transform = 'translate3d(0,' + (y*0.22).toFixed(1) + 'px,0)';
        hc.style.opacity = String(Math.max(0, 1 - t*1.1).toFixed(3));
        hm.style.transform = 'scale(' + (1 + t*0.08).toFixed(4) + ')';
      }
    }
  }
  window.addEventListener('scroll', function(){ if(!ticking){ ticking = true; requestAnimationFrame(update); } }, {passive:true});
  window.addEventListener('resize', function(){ requestAnimationFrame(update); });
  update();

  /* ---------- Tarjetas que se inclinan + luz que sigue al cursor ---------- */
  if(fine && !reduce){
    [].forEach.call(document.querySelectorAll('.tile,.pg-c,.q,.th,.tvd-card'), function(el){
      el.classList.add('tv-tilt');
      var raf = 0;
      el.addEventListener('pointermove', function(e){
        var r = el.getBoundingClientRect(), px = (e.clientX - r.left)/r.width, py = (e.clientY - r.top)/r.height;
        var max = r.width > 520 ? 2 : (el.classList.contains('tvd-card') ? 3 : 5);
        cancelAnimationFrame(raf);
        raf = requestAnimationFrame(function(){
          el.classList.add('is-tilting');
          el.style.setProperty('--mx', (px*100).toFixed(1)+'%'); el.style.setProperty('--my', (py*100).toFixed(1)+'%');
          el.style.transform = 'perspective(900px) rotateX(' + ((0.5-py)*max).toFixed(2) + 'deg) rotateY(' + ((px-0.5)*max).toFixed(2) + 'deg) translateY(-4px)';
        });
      });
      el.addEventListener('pointerleave', function(){ cancelAnimationFrame(raf); el.classList.remove('is-tilting'); el.style.transform = ''; });
    });

  }

  /* ---------- Carrusel de pasos: arrastrar, inercia, foco y puntos ---------- */
  [].forEach.call(document.querySelectorAll('.sit'), function(sit){
    var cards = [].slice.call(sit.querySelectorAll('.s')); if(!cards.length) return;
    var navEl = sit.nextElementSibling, dots = document.createElement('div');
    dots.className = 'sit-dots';
    cards.forEach(function(c, i){
      var b = document.createElement('button'); b.type = 'button'; b.setAttribute('aria-label', 'Ir al paso ' + (i+1));
      b.addEventListener('click', function(){
        var pad = parseFloat(getComputedStyle(sit).scrollPaddingLeft) || 0;
        if(sit.__tvTo){ sit.__tvTo(i); return; }
        sit.scrollTo({left: Math.max(0, c.offsetLeft - pad), behavior: reduce ? 'auto' : 'smooth'});
      });
      dots.appendChild(b);
    });
    if(navEl && navEl.parentNode) navEl.parentNode.insertBefore(dots, navEl.nextSibling);
    var fr = 0;
    function focusUpd(){
      fr = 0;
      var over = sit.scrollWidth > sit.clientWidth + 4;
      dots.style.display = over ? '' : 'none';
      var sr = sit.getBoundingClientRect(), mid = sr.left + sr.width/2, best = 0, bd = 1e9;
      cards.forEach(function(c, i){
        var r = c.getBoundingClientRect(), cm = r.left + r.width/2, d = Math.abs(cm - mid);
        if(d < bd){ bd = d; best = i; }
        c.style.setProperty('--f', (!over || reduce) ? 0 : Math.min(1, d/(sr.width*0.75)).toFixed(3));
      });
      [].forEach.call(dots.children, function(b, i){ b.classList.toggle('on', i===best); });
    }
    sit.addEventListener('scroll', function(){ if(!fr) fr = requestAnimationFrame(focusUpd); }, {passive:true});
    window.addEventListener('resize', function(){ if(!fr) fr = requestAnimationFrame(focusUpd); });
    window.addEventListener('tv:route', function(){ setTimeout(focusUpd, 80); });
    setTimeout(focusUpd, 120);
    if(!fine) return;
    /* Arrastre con el ratón al estilo Apple (Designing Fluid Interfaces):
       - sigue al cursor 1:1 desde donde lo agarras, aunque salgas del carrusel;
       - al soltar, proyecta la inercia como el scroll de iOS (deceleración 0,998),
         elige la tarjeta más cercana a ese punto y llega con un muelle sin rebote
         que hereda la velocidad del gesto (sin costura entre arrastre y animación);
       - en los bordes se estira con resistencia en lugar de pararse en seco;
       - se puede agarrar en pleno movimiento, y las flechas y los puntos reorientan
         el mismo muelle sin perder la velocidad que lleva. */
    var down = false, moved = false, pid = 0, sx = 0, p0 = 0, hist = [], anim = 0, rb = 0, vNow = 0, goal = null;
    var W_SPRING = 2*Math.PI/0.42;                     // respuesta 0,42 s con amortiguación 1 (sin rebote)
    function maxScroll(){ return Math.max(0, sit.scrollWidth - sit.clientWidth); }
    function cardTarget(c){                            // posición en la que el navegador encaja esta tarjeta
      var pad = parseFloat(getComputedStyle(sit).scrollPaddingLeft) || 0;
      var L = c.offsetLeft, w = c.offsetWidth, W = sit.offsetWidth || 1, T = L - pad;
      /* El encaje del navegador usa la caja ya escalada (efecto de foco: escala 1 − 0,04·f, con f
         según la distancia al centro). Se calcula la escala que tendrá al llegar para caer justo
         donde él encaja y que no haya ningún salto al reactivar el encaje. */
      if(!reduce) for(var k = 0; k < 3; k++){
        var f = Math.min(1, Math.abs((L - T) + w/2 - W/2) / (W*0.75));
        T = L - pad + w*(+f.toFixed(3))*0.04/2;
      }
      return Math.max(0, Math.min(maxScroll(), Math.round(T)));
    }
    function snaps(){ var out = []; cards.forEach(function(c){ var x = cardTarget(c); if(out.indexOf(x) < 0) out.push(x); }); return out.sort(function(a, b){ return a - b; }); }
    function nearest(x){ var s = snaps(), best = s[0] || 0; s.forEach(function(v){ if(Math.abs(v - x) < Math.abs(best - x)) best = v; }); return best; }
    function project(v){ return (v/1000) * 0.998 / (1 - 0.998); }          // función de Apple
    function band(o){ var d = sit.clientWidth || 1, c = 0.55; return (o*d*c) / (d + c*Math.abs(o)); }
    function unband(r){ var d = sit.clientWidth || 1, c = 0.55, a = Math.min(Math.abs(r), d*0.98); return (r < 0 ? -1 : 1) * a*d / (c*(d - a)); }
    function place(p){                                 // posición virtual → scroll real + estiramiento en el borde
      var mx = maxScroll(), q = Math.max(0, Math.min(mx, p));
      sit.scrollLeft = q;
      rb = p === q ? 0 : -band(p - q);
      sit.style.transform = Math.abs(rb) > 0.05 ? 'translate3d(' + rb.toFixed(2) + 'px,0,0)' : '';
    }
    function virt(){ return sit.scrollLeft + (rb ? unband(-rb) : 0); }
    function stop(){ if(anim){ cancelAnimationFrame(anim); anim = 0; } }
    function finish(){ stop(); goal = null; vNow = 0; rb = 0; sit.style.transform = ''; sit.classList.remove('moving'); sit.style.scrollSnapType = ''; }
    function springTo(target, v0){
      stop(); goal = target;
      if(reduce){ place(target); finish(); return; }
      sit.classList.add('moving'); sit.style.scrollSnapType = 'none';
      var w = W_SPRING, x0 = virt() - target, t0 = performance.now();
      function step(now){
        var t = Math.max(0, (now - t0)/1000), e = Math.exp(-w*t);
        var x = (x0 + (v0 + w*x0)*t)*e, v = (v0 - w*(v0 + w*x0)*t)*e;   // muelle críticamente amortiguado
        vNow = v; place(target + x);
        if(Math.abs(x) < 0.5 && Math.abs(v) < 8){ place(target); finish(); return; }
        anim = requestAnimationFrame(step);
      }
      anim = requestAnimationFrame(step);
    }
    function velocity(){                               // px/s del puntero en los últimos 100 ms
      var n = hist.length; if(n < 2) return 0;
      var last = hist[n-1], i = n - 1;
      while(i > 0 && last.t - hist[i-1].t <= 100) i--;
      var first = hist[i], dt = (last.t - first.t)/1000;
      if(dt <= 0 || performance.now() - last.t > 90) return 0;   // si paras antes de soltar, no hay inercia
      return (last.x - first.x)/dt;
    }
    sit.addEventListener('pointerdown', function(e){
      if(e.pointerType !== 'mouse' || e.button !== 0) return;
      var flying = !!anim || Math.abs(rb) > 0.05;
      stop();                                          // agarrar en pleno vuelo: se queda donde está
      down = true; moved = false; pid = e.pointerId; sx = e.clientX; p0 = virt();
      hist = [{x:e.clientX, t:e.timeStamp}];
      if(flying){
        moved = true; sit.classList.add('dragging','moving'); sit.style.scrollSnapType = 'none';
        try{ sit.setPointerCapture(pid); }catch(_){}
      }
    });
    sit.addEventListener('pointermove', function(e){
      if(!down || e.pointerId !== pid) return;
      if(!moved){
        if(Math.abs(e.clientX - sx) < 6) return;      // umbral: un clic sigue siendo un clic
        moved = true; sx = e.clientX; p0 = virt();
        sit.classList.add('dragging','moving'); sit.style.scrollSnapType = 'none';
        try{ sit.setPointerCapture(pid); }catch(_){}
      }
      place(p0 - (e.clientX - sx));
      hist.push({x:e.clientX, t:e.timeStamp}); if(hist.length > 24) hist.shift();
    });
    function release(e){
      if(!down || (e && e.pointerId !== pid)) return;
      down = false; sit.classList.remove('dragging');
      try{ sit.releasePointerCapture(pid); }catch(_){}
      if(!moved) return;
      var v = -velocity();                             // velocidad del scroll, en px/s
      var mx = maxScroll(), p = virt();
      springTo(nearest(Math.max(0, Math.min(mx, p + project(v)))), v);
      setTimeout(function(){ moved = false; }, 0);
    }
    sit.addEventListener('pointerup', release);
    sit.addEventListener('pointercancel', release);
    sit.addEventListener('lostpointercapture', function(e){ if(down) release(e); });
    sit.addEventListener('wheel', function(){ if(anim && !down) finish(); }, {passive:true});
    function current(){ return goal !== null ? goal : nearest(virt()); }
    sit.__tvStep = function(dir){
      var s = snaps(), c = current(), i = 0;
      s.forEach(function(v, k){ if(Math.abs(v - c) < Math.abs(s[i] - c)) i = k; });
      springTo(s[Math.max(0, Math.min(s.length - 1, i + dir))], anim ? vNow : 0);
    };
    sit.__tvTo = function(i){ var c = cards[i]; if(c) springTo(cardTarget(c), anim ? vNow : 0); };
    sit.addEventListener('click', function(e){ if(moved){ e.preventDefault(); e.stopPropagation(); } }, true);
  });

  /* ---------- Contadores al aparecer ---------- */
  var cio = hasIO ? new IntersectionObserver(function(es){
    es.forEach(function(e){ if(e.isIntersecting){ cio.unobserve(e.target); var t = e.target; var to = +t.getAttribute('data-count'); t.textContent = '0'; tween(t, to, 1300); } });
  }, {threshold:0.4}) : null;
  [].forEach.call(document.querySelectorAll('[data-count]'), function(el){ if(cio && !reduce) cio.observe(el); });

  /* ---------- Cuenta atrás: cada segundo cae ---------- */
  ['cd-s','cd-m'].forEach(function(id){
    var b = document.getElementById(id); if(!b || reduce || !window.MutationObserver) return;
    new MutationObserver(function(){ b.classList.remove('tk'); void b.offsetWidth; b.classList.add('tk'); }).observe(b, {childList:true, characterData:true, subtree:true});
  });

  /* ---------- Panel de ejemplo: gráficos ---------- */
  var tvd = document.getElementById('tvd');
  if(tvd){
    var NS = 'http://www.w3.org/2000/svg';
    var ICP = [31,34,36,41,44,47,52,55,61,64,69,74];
    var DIMS = [['Mental',7.8],['Emocional',6.4],['Conductual',8.2],['Espiritual',7.1]];
    var DAY = 87, TOTAL = 300, STREAK = 12;
    var seed = 11; function rnd(){ seed = (seed*16807) % 2147483647; return (seed-1)/2147483646; }
    var STACK = []; for(var i=0;i<28;i++){ var m = Math.round(1 + rnd()*3), b = Math.round(1 + rnd()*3); if(i%9===4){ m = 0; b = 1; } STACK.push([m, b]); }
    var DOW = ['D','L','M','M','J','V','S'];

    function monotone(pts){
      var n = pts.length; if(n < 2) return '';
      var dx = [], dy = [], m = [], t = [];
      for(var i=0;i<n-1;i++){ dx[i] = pts[i+1][0]-pts[i][0]; dy[i] = pts[i+1][1]-pts[i][1]; m[i] = dy[i]/dx[i]; }
      t[0] = m[0]; t[n-1] = m[n-2];
      for(i=1;i<n-1;i++){ t[i] = (m[i-1]*m[i] <= 0) ? 0 : (m[i-1]+m[i])/2; }
      for(i=0;i<n-1;i++){ if(m[i]===0){ t[i] = t[i+1] = 0; continue; } var a = t[i]/m[i], bb = t[i+1]/m[i], s = a*a + bb*bb; if(s > 9){ var k = 3/Math.sqrt(s); t[i] = k*a*m[i]; t[i+1] = k*bb*m[i]; } }
      var d = 'M' + pts[0][0].toFixed(1) + ',' + pts[0][1].toFixed(1);
      for(i=0;i<n-1;i++){ var h = dx[i]/3; d += ' C' + (pts[i][0]+h).toFixed(1) + ',' + (pts[i][1]+t[i]*h).toFixed(1) + ' ' + (pts[i+1][0]-h).toFixed(1) + ',' + (pts[i+1][1]-t[i+1]*h).toFixed(1) + ' ' + pts[i+1][0].toFixed(1) + ',' + pts[i+1][1].toFixed(1); }
      return d;
    }
    var lineW = 0;
    function renderLine(){
      var box = document.getElementById('tvd-line'); if(!box) return;
      var W = Math.max(240, Math.round(box.clientWidth)), pl = 26, pr = 12, pt = 14, pb = 22;
      if(lineW && Math.abs(W - lineW) < 8) return;
      var drawn = !!lineW && tvd.classList.contains('in'); lineW = W;
      box.innerHTML = '';   /* mide el alto libre de la tarjeta para que el gráfico la llene */
      var H = Math.round(Math.max(150, Math.min(260, box.clientHeight || 160)));
      var min = 20, max = 80, x = function(i){ return pl + i*(W-pl-pr)/(ICP.length-1); }, y = function(v){ return pt + (1-(v-min)/(max-min))*(H-pt-pb); };
      var pts = ICP.map(function(v, i){ return [x(i), y(v)]; }), d = monotone(pts);
      var area = d + ' L' + pts[pts.length-1][0].toFixed(1) + ',' + (H-pb) + ' L' + pts[0][0].toFixed(1) + ',' + (H-pb) + ' Z';
      var g = '';
      [20,50,80].forEach(function(v){ g += '<line class="grid" x1="'+pl+'" x2="'+(W-pr)+'" y1="'+y(v).toFixed(1)+'" y2="'+y(v).toFixed(1)+'"'+(v===20?'':' stroke-dasharray="3 5"')+'/><text class="ax" x="'+(pl-6)+'" y="'+(y(v)+3.5).toFixed(1)+'" text-anchor="end">'+v+'</text>'; });
      var dots = pts.map(function(p, i){ return '<circle class="pt" style="--k:'+i+'" cx="'+p[0].toFixed(1)+'" cy="'+p[1].toFixed(1)+'" r="'+(i===pts.length-1?5:3.5)+'" stroke="url(#tvdG)"/><circle class="hit" cx="'+p[0].toFixed(1)+'" cy="'+p[1].toFixed(1)+'" r="12" data-tip="Semana '+(i+1)+'\nICP '+ICP[i]+'"/>'; }).join('');
      var xl = '<text class="ax" x="'+pl+'" y="'+(H-4)+'">Sem. 1</text><text class="ax" x="'+(W-pr)+'" y="'+(H-4)+'" text-anchor="end">Sem. 12</text>';
      box.innerHTML = '<svg'+(drawn?' class="drawn"':'')+' viewBox="0 0 '+W+' '+H+'" height="'+H+'"><defs>'+
        '<linearGradient id="tvdG" gradientUnits="userSpaceOnUse" x1="'+pl+'" y1="0" x2="'+(W-pr)+'" y2="0"><stop offset="0" stop-color="#F07A27"/><stop offset=".55" stop-color="#C8566F"/><stop offset="1" stop-color="#7A3FB0"/></linearGradient>'+
        '<linearGradient id="tvdA" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#C8566F" stop-opacity=".22"/><stop offset="1" stop-color="#C8566F" stop-opacity="0"/></linearGradient></defs>'+
        g + '<path class="ar" d="'+area+'" fill="url(#tvdA)"/><path class="ln" d="'+d+'" pathLength="1" stroke="url(#tvdG)"/>' + dots + xl + '</svg>';
    }
    function renderRing(){
      var el = document.getElementById('tvd-ring'); if(!el) return;
      el.innerHTML = '<svg viewBox="0 0 120 120"><defs><linearGradient id="tvdR" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#F07A27"/><stop offset=".55" stop-color="#C8566F"/><stop offset="1" stop-color="#7A3FB0"/></linearGradient></defs>'+
        '<circle class="bg" cx="60" cy="60" r="50"/><circle class="fg" cx="60" cy="60" r="50" pathLength="100" stroke="url(#tvdR)"/></svg>'+
        '<div><b data-ring>0</b><small>día de '+TOTAL+'</small></div>';
      var fl = document.getElementById('tvd-flames');
      if(fl){ var h = ''; for(var i=0;i<10;i++) h += '<i class="on" style="--k:'+i+'"></i>'; fl.innerHTML = h; }
    }
    function renderRadar(){
      var el = document.getElementById('tvd-radar'); if(!el) return;
      var S = 220, c = S/2, R = 70, n = DIMS.length;
      function pt(i, v){ var a = -Math.PI/2 + i*2*Math.PI/n; return [c + R*(v/10)*Math.cos(a), c + R*(v/10)*Math.sin(a)]; }
      var rings = [2.5,5,7.5,10].map(function(v){ return '<polygon class="rg" points="'+DIMS.map(function(_, i){ return pt(i, v).map(function(z){ return z.toFixed(1); }).join(','); }).join(' ')+'"/>'; }).join('');
      var axes = DIMS.map(function(_, i){ var p = pt(i, 10); return '<line class="ra" x1="'+c+'" y1="'+c+'" x2="'+p[0].toFixed(1)+'" y2="'+p[1].toFixed(1)+'"/>'; }).join('');
      var shape = '<polygon class="rs" points="'+DIMS.map(function(d, i){ return pt(i, d[1]).map(function(z){ return z.toFixed(1); }).join(','); }).join(' ')+'"/>';
      var dots = DIMS.map(function(d, i){ var p = pt(i, d[1]); return '<circle class="rd" cx="'+p[0].toFixed(1)+'" cy="'+p[1].toFixed(1)+'" r="4" data-tip="'+d[0]+' · '+String(d[1]).replace('.', ',')+'"/>'; }).join('');
      var labels = DIMS.map(function(d, i){ var p = pt(i, 12.6), anchor = Math.abs(p[0]-c) < 4 ? 'middle' : (p[0] > c ? 'start' : 'end'); return '<text x="'+p[0].toFixed(1)+'" y="'+(p[1]+4).toFixed(1)+'" text-anchor="'+anchor+'">'+d[0]+'</text>'; }).join('');
      el.innerHTML = '<svg class="tvd-radar-svg" viewBox="0 0 '+S+' '+S+'" style="max-width:240px;margin:auto">'+rings+axes+shape+dots+labels+'</svg>';
      var chips = document.getElementById('tvd-chips');
      if(chips) chips.innerHTML = DIMS.map(function(d){ return '<span>'+d[0]+'<b>'+String(d[1]).replace('.', ',')+'</b></span>'; }).join('');
    }
    var range = 14;
    function renderStack(animate){
      var el = document.getElementById('tvd-stack'); if(!el) return;
      var data = STACK.slice(28-range), MAX = 8, h = '';
      data.forEach(function(d, i){
        var dow = DOW[(i + (28-range) + 4) % 7];
        h += '<span class="sb" style="--k:'+i+'" data-tip="'+(i===data.length-1?'Hoy':'Día '+(DAY-data.length+1+i))+' · '+(d[0]+d[1])+' de 8 prácticas\nMente '+d[0]+' · Cuerpo y diario '+d[1]+'" aria-hidden="true">'+
          '<i class="m" data-h="'+(d[0]/MAX*100).toFixed(1)+'"></i><i class="b" data-h="'+(d[1]/MAX*100).toFixed(1)+'"></i></span>';
      });
      el.innerHTML = h;
      var apply = function(){ [].forEach.call(el.querySelectorAll('i'), function(b){ b.style.height = b.getAttribute('data-h') + '%'; }); };
      if(animate === false || reduce) apply(); else requestAnimationFrame(function(){ requestAnimationFrame(apply); });
    }
    function indexDays(){ [].forEach.call(document.querySelectorAll('#days i'), function(c, i){ c.style.setProperty('--k', i); }); }
    document.addEventListener('DOMContentLoaded', indexDays);
    function startCharts(){
      indexDays();
      lineW = 0; renderLine();   /* con el resto del panel ya dibujado, el gráfico mide el alto real */
      tvd.classList.add('in');
      var fg = tvd.querySelector('.tvd-ring .fg'); if(fg) fg.style.strokeDashoffset = String(100 - DAY/TOTAL*100);
      tween(tvd.querySelector('[data-ring]'), DAY, 1500);
      renderStack(true);
    }
    renderRing(); renderRadar(); renderStack(false); renderLine();
    [].forEach.call(document.querySelectorAll('#tvd-stack i'), function(b){ b.style.height = '0'; });
    if(hasIO && !reduce){
      var tio = new IntersectionObserver(function(es){ es.forEach(function(e){ if(e.isIntersecting){ tio.disconnect(); startCharts(); } }); }, {threshold:0.25});
      tio.observe(tvd);
    } else startCharts();
    var rz = 0; window.addEventListener('resize', function(){ clearTimeout(rz); rz = setTimeout(renderLine, 150); });
    [].forEach.call(tvd.querySelectorAll('.tvd-seg button'), function(b){
      b.addEventListener('click', function(){
        range = +b.getAttribute('data-range');
        [].forEach.call(tvd.querySelectorAll('.tvd-seg button'), function(x){ x.setAttribute('aria-selected', String(x===b)); });
        renderStack(true);
      });
    });
    /* Tooltip */
    var tip = document.createElement('div'); tip.className = 'tvd-tip'; tip.setAttribute('role', 'tooltip'); document.body.appendChild(tip);
    tvd.addEventListener('pointerover', function(e){
      var t = e.target.closest && e.target.closest('[data-tip]');
      if(!t){ tip.classList.remove('on'); return; }
      tip.textContent = t.getAttribute('data-tip');
      var r = t.getBoundingClientRect(); tip.style.left = (r.left + r.width/2) + 'px'; tip.style.top = r.top + 'px';
      tip.classList.add('on');
    });
    tvd.addEventListener('pointerleave', function(){ tip.classList.remove('on'); });
    window.addEventListener('scroll', function(){ tip.classList.remove('on'); }, {passive:true});
  }
})();
