/* ==========================================================================
   Inicio · «Álbum de 300 días»
   - Flechas del carrusel de pantallas de la app.
   - Los cromos los mueve inicio-scroll.js (se pegan al hacer scroll).
   ========================================================================== */
(function(){
  var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  var row = document.getElementById('alb-phones');
  var arrows = [].slice.call(document.querySelectorAll('[data-alb-scroll]'));
  if(!row || !arrows.length) return;
  function step(){
    var p = row.querySelector('.alb-phone'); if(!p) return 300;
    var g = parseFloat(getComputedStyle(row).columnGap || getComputedStyle(row).gap) || 32;
    return p.getBoundingClientRect().width + g;
  }
  function upd(){
    var max = row.scrollWidth - row.clientWidth - 2;
    arrows.forEach(function(b){ b.disabled = +b.getAttribute('data-alb-scroll') < 0 ? row.scrollLeft <= 2 : row.scrollLeft >= max; });
  }
  arrows.forEach(function(b){
    b.addEventListener('click', function(){ row.scrollBy({left:(+b.getAttribute('data-alb-scroll')) * step(), behavior:reduce ? 'auto' : 'smooth'}); });
  });
  row.addEventListener('scroll', function(){ window.requestAnimationFrame(upd); }, {passive:true});
  window.addEventListener('resize', upd);
  upd();
})();
