/* ==== 14 dic · Movimiento al hacer scroll, barra de oferta en marquesina y fondo con parallax ====
   - Cada sección entra con un movimiento suave al llegar a ella (contenido escalonado).
   - Barra fina de progreso de lectura arriba.
   - «Tu transformación…»: imagen de fondo con parallax.
   - «Promoción de lanzamiento»: marquesina continua que se pausa al pasar el ratón.
   Con «reducir movimiento» activado no se mueve nada: todo se ve fijo y legible. */
(function(){
  var doc = document.documentElement;
  var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- 1 · Entrada de secciones ---------- */
  var SKIP = '.hero-video, .promo, .nav, footer, [data-no-reveal]';
  function targets(sec){
    var wrap = sec.querySelector(':scope > .wrap') || sec;
    var kids = [].slice.call(wrap.children).filter(function(k){ return !k.matches('script,style,template'); });
    return kids.slice(0, 14);
  }
  function setupReveal(){
    if(reduce || !('IntersectionObserver' in window)) return;
    doc.classList.add('sx-on');
    var io = new IntersectionObserver(function(es){
      es.forEach(function(en){
        if(!en.isIntersecting) return;
        en.target.classList.add('sx-in'); io.unobserve(en.target);
      });
    }, {rootMargin:'0px 0px -12% 0px', threshold:0.08});
    [].forEach.call(document.querySelectorAll('.view section'), function(sec){
      if(sec.matches(SKIP) || sec.closest(SKIP)) return;
      sec.classList.add('sx-sec');
      targets(sec).forEach(function(el, i){
        /* Lo que ya tiene su propia animación de entrada (.rv, de movimiento.js) se deja como está */
        if(el.classList.contains('rv') || el.classList.contains('sx') || el.querySelector('.rv')) return;
        el.classList.add('sx'); el.style.setProperty('--sx-i', Math.min(i, 6));
        io.observe(el);
      });
      io.observe(sec);
    });
    /* Seguridad: si algo quedara sin observar (vista oculta que se muestra después), se enseña igual */
    window.addEventListener('hashchange', function(){
      setTimeout(function(){
        [].forEach.call(document.querySelectorAll('.view:not([hidden]) .sx:not(.sx-in)'), function(el){
          var r = el.getBoundingClientRect(); if(r.top < innerHeight && r.bottom > 0) el.classList.add('sx-in');
        });
      }, 80);
    });
  }

  /* ---------- 2 · Barra de progreso de lectura ---------- */
  function setupProgress(){
    if(reduce) return;
    var bar = document.createElement('div'); bar.className = 'tv-read'; bar.setAttribute('aria-hidden', 'true');
    document.body.appendChild(bar);
    var tick = false;
    function upd(){ tick = false; var h = doc.scrollHeight - innerHeight; bar.style.transform = 'scaleX(' + (h > 0 ? Math.min(1, scrollY / h) : 0) + ')'; }
    addEventListener('scroll', function(){ if(!tick){ tick = true; requestAnimationFrame(upd); } }, {passive:true});
    addEventListener('resize', upd); upd();
  }

  /* ---------- 3 · Parallax de «Tu transformación…» ---------- */
  function setupParallax(){
    [].forEach.call(document.querySelectorAll('.cmx-img, .hb-media > img'), function(img){ if(!img.hasAttribute('data-parallax')){ img.setAttribute('data-parallax', '0.06'); img.setAttribute('data-parallax-soft', ''); } });
    var items = [].slice.call(document.querySelectorAll('[data-parallax]'));
    if(!items.length || reduce) return;
    var tick = false;
    function upd(){
      tick = false;
      items.forEach(function(el){
        var box = el.parentElement.getBoundingClientRect();
        if(box.bottom < -200 || box.top > innerHeight + 200) return;
        var k = parseFloat(el.getAttribute('data-parallax')) || 0.18;
        var center = box.top + box.height / 2 - innerHeight / 2;
        el.style.transform = 'translate3d(0,' + (-center * k).toFixed(1) + 'px,0) scale(' + (el.hasAttribute('data-parallax-soft') ? 1.08 : 1.1) + ')';
      });
    }
    addEventListener('scroll', function(){ if(!tick){ tick = true; requestAnimationFrame(upd); } }, {passive:true});
    addEventListener('resize', upd); upd();
  }

  /* ---------- 4 · Marquesina de la promoción ---------- */
  function setupMarquee(){
    var bar = document.getElementById('promo'); if(!bar) return;
    var track = bar.querySelector('.pr-track'), group = bar.querySelector('.pr-group'); if(!track || !group) return;
    function build(){
      [].forEach.call(track.querySelectorAll('.pr-group.is-clone'), function(c){ c.remove(); });
      if(reduce){ bar.classList.add('is-static'); return; }
      var w = group.getBoundingClientRect().width || 600, need = Math.max(2, Math.ceil((innerWidth * 2) / w));
      for(var i = 1; i < need; i++){
        var c = group.cloneNode(true); c.classList.add('is-clone'); c.setAttribute('aria-hidden', 'true');
        [].forEach.call(c.querySelectorAll('[data-i18n]'), function(x){ x.removeAttribute('data-i18n'); });
        track.appendChild(c);
      }
      /* Velocidad constante (unos 60 px por segundo), sea cual sea el largo del texto */
      track.style.setProperty('--pr-w', w + 'px');
      track.style.setProperty('--pr-dur', Math.max(14, Math.round(w / 60)) + 's');
    }
    build();
    var t; addEventListener('resize', function(){ clearTimeout(t); t = setTimeout(build, 200); });
    /* Si cambia el idioma o el texto editable, se rehacen las copias */
    if(window.MutationObserver) new MutationObserver(function(){ clearTimeout(t); t = setTimeout(build, 60); })
      .observe(group, {subtree:true, characterData:true, childList:true});
  }

  function start(){ setupMarquee(); setupReveal(); setupProgress(); setupParallax(); }
  if(document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
})();
