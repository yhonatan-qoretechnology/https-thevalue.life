/* ==========================================================================
   Páginas interiores (21 dic)
   - Marquesina infinita: duplica la lista para que el bucle no tenga cortes.
   - Producto fijo por etapas: la etapa visible cambia la tarjeta de la derecha.
   - Precios: euros o pesos colombianos aproximados, y la tarjeta elige el plan.
   ========================================================================== */
(function(){
  var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* Marquesina */
  [].forEach.call(document.querySelectorAll('.ix-track'), function(t){
    var set = t.querySelector('.ix-set'); if(!set) return;
    var c = set.cloneNode(true); c.setAttribute('aria-hidden', 'true'); t.appendChild(c);
  });

  /* Producto fijo por etapas */
  var steps = [].slice.call(document.querySelectorAll('.ix-step'));
  var panes = [].slice.call(document.querySelectorAll('.ix-pane'));
  var bars = [].slice.call(document.querySelectorAll('.ix-bars i'));
  function setStep(i){
    steps.forEach(function(s, j){ s.classList.toggle('is-on', j === i); });
    panes.forEach(function(s, j){ s.classList.toggle('is-on', j === i); });
    bars.forEach(function(s, j){ s.classList.toggle('is-on', j <= i); });
  }
  if(steps.length && 'IntersectionObserver' in window){
    var io = new IntersectionObserver(function(es){
      es.forEach(function(e){ if(e.isIntersecting) setStep(+e.target.getAttribute('data-i')); });
    }, {rootMargin:'-45% 0px -45% 0px'});
    steps.forEach(function(s){ io.observe(s); });
  }

  /* Precios */
  var box = document.getElementById('ix-price');
  if(!box) return;
  var cur = 'EUR', rate = +((window.TV_PAY && window.TV_PAY.tasaCOP) || 3800);
  function num(txt){ var m = String(txt || '').replace(/\./g, '').replace(',', '.').match(/[\d.]+/); return m ? parseFloat(m[0]) : NaN; }
  function val(k){ var el = box.querySelector('[data-pp="' + k + '"]'); return el ? num(el.textContent) : NaN; }
  function fmt(eur){
    if(isNaN(eur)) return '';
    if(cur === 'COP') return '$ ' + (Math.round(eur * rate / 1000) * 1000).toLocaleString('es-CO');
    return eur.toLocaleString('es-ES', {minimumFractionDigits: eur % 1 ? 2 : 0, maximumFractionDigits: 2}) + ' €';
  }
  function paint(animate){
    [].forEach.call(box.querySelectorAll('.ix-amt'), function(el){
      var eur = el.hasAttribute('data-eur') ? +el.getAttribute('data-eur') : val(el.getAttribute('data-k'));
      var reg = el.tagName === 'S', price = el.getAttribute('data-k') ? val(el.getAttribute('data-k').replace('regular', 'price')) : eur;
      var txt = reg && !(eur > price) ? '' : fmt(eur);
      if(!animate || reduce){ el.textContent = txt; return; }
      el.classList.add('is-swap');
      setTimeout(function(){ el.textContent = txt; el.classList.remove('is-swap'); }, 260);
    });
    var n = box.querySelector('.ix-cur-n'); if(n) n.hidden = cur !== 'COP';
  }
  box.addEventListener('click', function(e){
    var b = e.target.closest('[data-cur]'); if(!b) return;
    cur = b.getAttribute('data-cur');
    [].forEach.call(box.querySelectorAll('[data-cur]'), function(x){ var on = x === b; x.classList.toggle('is-on', on); x.setAttribute('aria-checked', on ? 'true' : 'false'); });
    paint(true);
  });
  /* Elegir plan: deja marcado ese plan en el formulario de Membresía */
  box.addEventListener('click', function(e){
    var a = e.target.closest('[data-plan]'); if(!a) return;
    var plan = a.getAttribute('data-plan');
    setTimeout(function(){
      var r = document.querySelector('[data-view="membresia"] [name="plan"][value="' + plan + '"]') || document.querySelector('[name="plan"][value="' + (plan === 'pro' ? 'completo' : 'mensual') + '"]');
      if(r && !r.checked){ r.checked = true; r.dispatchEvent(new Event('change', {bubbles: true})); }
    }, 60);
  });
  window.addEventListener('tv:prices', function(){ paint(false); });
  paint(false);
})();
