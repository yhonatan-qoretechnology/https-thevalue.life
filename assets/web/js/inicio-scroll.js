/* ==========================================================================
   Inicio · movimiento al hacer scroll (18 dic)
   - Títulos: las palabras suben una a una al llegar a ellos (y se repiten si
     vuelves a bajar desde arriba).
   - Textos grandes: se «encienden» palabra a palabra mientras haces scroll.
   - Bloques, tarjetas y teléfonos: suben y se asientan siguiendo el scroll,
     en escalera por columnas.
   - Tarjetas con foto (Comunidad, App): se abren desde un marco más pequeño.
   - Portada: el texto sube y se desvanece; el video se acerca un poco.
   - Álbum (escritorio): la sección se queda fija y los cromos se pegan
     uno a uno mientras bajas. En móvil se pegan al verlos.
   Solo usa transform/opacidad/clip-path. Con «reducir movimiento» todo se ve
   quieto y completo.
   ========================================================================== */
(function(){
  var view = document.querySelector('.view[data-view="inicio"]'); if(!view) return;
  var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  var album = view.querySelector('.alb-album');
  var albRoot = album ? album.closest('.alb') : null;
  var slots = album ? [].slice.call(album.querySelectorAll('.alb-slot:not(.alb-slot-end)')) : [];

  if(reduce || !('IntersectionObserver' in window) || !window.requestAnimationFrame){
    slots.forEach(function(s){ s.classList.add('is-in'); });
    return;
  }
  var html = document.documentElement;
  html.classList.add('fx-on');
  if(albRoot) albRoot.classList.add('alb-js');

  var vh = innerHeight, small = innerWidth < 821, items = [], fills = [];
  function clamp(v, a, b){ return v < a ? a : (v > b ? b : v); }
  function ease(t){ return 1 - Math.pow(1 - t, 3); }
  function $$(sel, root){ return [].slice.call((root || view).querySelectorAll(sel)); }

  /* Quita las entradas de una sola vez (movimiento.js / movimiento-scroll.js)
     de lo que ahora se mueve con el scroll y de sus contenedores. */
  function freeFromReveal(el){
    for(var n = el; n && n !== view; n = n.parentElement){
      if(n.classList.contains('rv') || n.classList.contains('sx')){
        n.classList.remove('rv', 'sx', 'rv-blur'); n.classList.add('rv-in', 'rv-done', 'sx-in');
      }
    }
  }

  /* ---------- Partir textos en palabras ---------- */
  function split(el, wordCls){
    if(el.querySelector('.' + wordCls)) return +el.style.getPropertyValue('--n') || 0;
    var i = 0;
    [].slice.call(el.childNodes).forEach(function(n){
      if(n.nodeType === 3){
        var frag = document.createDocumentFragment();
        n.textContent.split(/(\s+)/).forEach(function(p){
          if(!p) return;
          if(/^\s+$/.test(p)){ frag.appendChild(document.createTextNode(p)); return; }
          frag.appendChild(word(p, null));
        });
        el.replaceChild(frag, n);
      } else if(n.nodeType === 1 && n.tagName !== 'BR'){
        /* Un elemento (p. ej. texto con degradado) se mueve entero, como una palabra */
        var ph = document.createComment('w'); el.replaceChild(ph, n);
        el.replaceChild(word(null, n), ph);
      }
    });
    function word(text, node){
      var w = document.createElement('span'); w.className = wordCls;
      if(wordCls === 'fx-w'){
        var k = document.createElement('span'); k.className = 'fx-k'; k.style.setProperty('--wi', i);
        if(node) k.appendChild(node); else k.textContent = text;
        w.appendChild(k);
      } else {
        w.style.setProperty('--i', i);
        if(node) w.appendChild(node); else w.textContent = text;
      }
      i++;
      return w;
    }
    el.style.setProperty('--n', i);
    return i;
  }

  /* ---------- 1 · Títulos: palabras que suben ---------- */
  var heads = $$('h2').filter(function(h){ return !h.closest('.alb-hero'); });
  var wordIO = new IntersectionObserver(function(es){
    es.forEach(function(e){
      if(e.isIntersecting) e.target.classList.add('is-in');
      else if(e.boundingClientRect.top > 0) e.target.classList.remove('is-in');   /* quedó por debajo: se repite al volver */
    });
  }, {rootMargin:'0px 0px -10% 0px', threshold:0});
  function setupHeads(){
    heads.forEach(function(h){ freeFromReveal(h); split(h, 'fx-w'); h.classList.add('fx-words'); wordIO.observe(h); });
    var h1 = view.querySelector('.alb-hero h1');
    if(h1){
      split(h1, 'fx-w'); h1.classList.add('fx-words'); h1.style.setProperty('--fx-d', '120ms');
      requestAnimationFrame(function(){ requestAnimationFrame(function(){ h1.classList.add('is-in'); }); });
    }
  }

  /* ---------- 2 · Textos grandes que se encienden ---------- */
  var FILL = '.included .lede, .idea p[data-i18n="id.l"], .fcta p[data-i18n="fc.l"], .hb-tx .lede';
  function setupFills(){
    fills = $$(FILL).map(function(p){ freeFromReveal(p); split(p, 'fx-f'); p.classList.add('fx-fill'); return p; });
  }

  /* ---------- 3 · Bloques que suben con el scroll ---------- */
  function colOf(el){
    var sibs = [].filter.call(el.parentElement.children, function(c){ return c.offsetParent !== null; });
    var x = el.offsetLeft, cols = [];
    sibs.forEach(function(s){ if(cols.indexOf(s.offsetLeft) < 0) cols.push(s.offsetLeft); });
    cols.sort(function(a, b){ return a - b; });
    return Math.max(0, cols.indexOf(x));
  }
  function add(sel, type, o){
    $$(sel).forEach(function(el, i){
      if(el.closest('.alb-hero')) return;
      freeFromReveal(el);
      el.classList.add('fx-' + type);
      items.push({el:el, type:type, i:i, o:o || {}, top:0, h:0, lag:0});
    });
  }
  function setupItems(){
    /* Encabezados de sección: entrada y kicker */
    add('.head .lede, .head .kicker, .alb-head p, .cur-head .lede, .hfaq-head .lede, .hfaq-head .btn', 'rise', {d:28});
    add('.inc-facts > div', 'rise', {d:40, stagger:'col'});
    add('.keyart', 'rise', {d:120, s:.06});
    add('.cur-read', 'rise', {d:50});
    add('.cur-chart', 'rise', {d:90, s:.04});
    add('.cur-ms, .cur-range', 'rise', {d:40});
    add('#sit', 'rise', {d:80});
    add('.alb-phone', 'rise', {d:140, stagger:'i', step:.11});
    add('.hb-media', 'rise', {d:100, s:.05});
    add('.hb-list > li', 'rise', {d:50, stagger:'i', step:.07});
    add('.hb-flow > li', 'rise', {d:60, stagger:'i', step:.08});
    add('.tiles > .tile', 'rise', {d:110, stagger:'col', step:.12, s:.05});
    add('.tvd-card', 'rise', {d:90, stagger:'col', step:.1, s:.04});
    add('.tvd-cta, .fcta-b, .fcta .tv-trust', 'rise', {d:36});
    add('.idea > div:first-child', 'rise', {d:70});
    add('.pay', 'rise', {d:110, s:.05});
    add('.apps-tx > *, .apps-act > *', 'rise', {d:50, stagger:'i', step:.06});
    add('.cmx-tx > *', 'rise', {d:44, stagger:'i', step:.06});
    add('.compare', 'rise', {d:90});
    add('.hfaq details', 'rise', {d:40, stagger:'i', step:.05});
    /* Fotos que se abren desde un marco */
    add('.cmx-card', 'clip', {x:7, y:7, r:28, r0:28});
    add('.apps-x', 'clip', {x:6, y:5, r:40, r0:0});
    add('.tvd', 'clip', {x:4, y:4, r:32, r0:28});
    /* Capas que flotan a otra velocidad */
    add('.hb-today', 'drift', {k:-.09});
    add('.hb-coach', 'drift', {k:.12});
    add('.tvx-near', 'drift', {k:.08});
    add('.keyart .huge', 'drift', {k:-.05});
  }

  function lagOf(it){
    if(it.o.stagger === 'col') return colOf(it.el) * (it.o.step || .1);
    if(it.o.stagger === 'i'){
      var sibs = [].filter.call(it.el.parentElement.children, function(c){ return c.classList.contains('fx-' + it.type); });
      return Math.min(sibs.indexOf(it.el), 6) * (it.o.step || .08);
    }
    return 0;
  }

  /* ---------- 4 · Álbum fijo (escritorio) ---------- */
  var pin = {on:false, top:0, extra:0, k:-1, bar:null, navH:64};
  var nav = document.querySelector('header.nav');
  function setupAlbum(){
    if(!album) return;
    var wantPin = innerWidth >= 1025 && innerHeight >= 680;
    album.classList.toggle('fx-pin', wantPin);
    album.style.height = '';
    pin.on = false;
    if(wantPin){
      pin.navH = document.documentElement.classList.contains('tvh') ? 80 : (nav ? nav.offsetHeight : 64);
      album.style.setProperty('--fx-top', pin.navH + 'px');
      var inner = album.querySelector('.alb-album-in');
      if(inner.offsetHeight + 56 <= innerHeight - pin.navH){
        pin.extra = Math.round(innerHeight * 1.15);
        album.style.height = (innerHeight - pin.navH + pin.extra) + 'px';
        pin.on = true;
        if(!pin.bar){
          pin.bar = document.createElement('div'); pin.bar.className = 'alb-pin-bar'; pin.bar.setAttribute('aria-hidden', 'true');
          pin.bar.innerHTML = '<i></i>';
          album.querySelector('.alb-album-in').appendChild(pin.bar);
        }
      } else album.classList.remove('fx-pin');
    }
    if(!pin.on){
      if(pin.bar){ pin.bar.remove(); pin.bar = null; }
      slots.forEach(function(s){ slotIO.observe(s); });
    } else slots.forEach(function(s){ slotIO.unobserve(s); });
  }
  var slotIO = new IntersectionObserver(function(es){
    es.forEach(function(e){
      var s = e.target;
      if(e.isIntersecting){ s.style.setProperty('--d', String((slots.indexOf(s) % (small ? 2 : 6)) * 90)); s.classList.add('is-in'); }
      else if(e.boundingClientRect.top > 0) s.classList.remove('is-in');
    });
  }, {threshold:.35});

  /* ---------- Medidas ---------- */
  function measure(){
    vh = innerHeight; small = innerWidth < 821;
    if(!view.offsetParent) return;
    setupAlbum();
    var y = scrollY;
    items.forEach(function(it){ it.el.style.translate = 'none'; });
    var aTop = album ? album.getBoundingClientRect().top + y : 0;
    items.forEach(function(it){
      var r = it.el.getBoundingClientRect();
      it.top = r.top + y; it.h = r.height; it.lag = lagOf(it);
    });
    pin.top = aTop;
    items.forEach(function(it){ it.el.style.translate = ''; });
    pin.k = -1;
    frame();
  }

  /* ---------- Cada fotograma ---------- */
  var hero = view.querySelector('.alb-hero'), heroIn = hero && hero.querySelector('.alb-hero-in'),
      heroMedia = hero && hero.querySelector('.hv-media'), strip = hero && hero.querySelector('.alb-strip');
  function frame(){
    ticking = false;
    if(!view.offsetParent) return;
    var y = scrollY, m = small ? .55 : 1;

    /* Portada */
    if(hero && y < vh * 1.2){
      var t = clamp(y / (hero.offsetHeight || vh), 0, 1);
      if(heroIn){ heroIn.style.translate = '0 ' + (y * .32).toFixed(1) + 'px'; heroIn.style.opacity = clamp(1 - t * 1.35, 0, 1).toFixed(3); }
      if(strip){ strip.style.translate = '0 ' + (y * .16).toFixed(1) + 'px'; strip.style.opacity = clamp(1 - t * 1.6, 0, 1).toFixed(3); }
      if(heroMedia) heroMedia.style.scale = (1 + t * .12).toFixed(4);
    }

    /* Textos que se encienden */
    fills.forEach(function(p){
      var r = p.getBoundingClientRect();
      if(r.bottom < -50 || r.top > vh + 50) return;
      p.style.setProperty('--fp', clamp((vh * .9 - r.top) / (vh * .55 + r.height * .5), 0, 1).toFixed(3));
    });

    /* Bloques */
    for(var j = 0; j < items.length; j++){
      var it = items[j], top = it.top - y;
      if(top > vh + 120 || top + it.h < -160) continue;
      var o = it.o, el = it.el, p, e;
      if(it.type === 'rise'){
        p = clamp((vh - top) / (vh * .42) - it.lag, 0, 1); e = ease(p);
        el.style.translate = '0 ' + ((1 - e) * (o.d || 60) * m).toFixed(1) + 'px';
        el.style.opacity = clamp(e * 1.5, 0, 1).toFixed(3);
        if(o.s) el.style.scale = (1 - o.s + o.s * e).toFixed(4);
      } else if(it.type === 'clip'){
        p = clamp((vh - top) / (vh * .75), 0, 1); e = ease(p);
        var cx = (1 - e) * o.x * m, cy = (1 - e) * o.y * m, rr = o.r0 + (o.r - o.r0) * (1 - e);
        el.style.clipPath = e >= 1 && !o.r0 ? '' : 'inset(' + cy.toFixed(2) + '% ' + cx.toFixed(2) + '% round ' + rr.toFixed(1) + 'px)';
      } else if(it.type === 'drift'){
        var c = top + it.h / 2 - vh / 2;
        el.style.translate = '0 ' + (-c * o.k * m).toFixed(1) + 'px';
      }
    }

    /* Álbum fijo */
    if(pin.on){
      var pp = clamp((y - (pin.top - pin.navH)) / pin.extra, 0, 1);
      var k = Math.min(slots.length, Math.ceil(pp * (slots.length + .6) - .3));
      if(k !== pin.k){
        pin.k = k;
        slots.forEach(function(s, i){ s.classList.toggle('is-in', i < k); });
      }
      if(pin.bar) pin.bar.style.setProperty('--p', pp.toFixed(4));
    }
  }
  var ticking = false;
  function onScroll(){ if(!ticking){ ticking = true; requestAnimationFrame(frame); } }

  /* ---------- Arranque ---------- */
  setupHeads(); setupFills(); setupItems();
  measure();
  addEventListener('scroll', onScroll, {passive:true});
  var rT; function later(){ clearTimeout(rT); rT = setTimeout(measure, 140); }
  addEventListener('resize', later);
  addEventListener('load', measure);
  if('ResizeObserver' in window){ var lastH = 0; new ResizeObserver(function(){ var h = view.offsetHeight; if(Math.abs(h - lastH) > 2){ lastH = h; later(); } }).observe(view); }
  addEventListener('tv:route', function(e){ if(e.detail === 'inicio') setTimeout(measure, 60); });
  addEventListener('tv:lang', function(){ setTimeout(function(){ setupHeads(); setupFills(); heads.forEach(function(h){ var r = h.getBoundingClientRect(); if(r.top < vh) h.classList.add('is-in'); }); measure(); }, 30); });
})();
