/* =====================================================================
   26 nov · Parte 5: pulido visual de toda la app (lo que necesita JavaScript)
   - Filas de pestañas y chips con scroll lateral: el borde se desvanece donde hay más contenido
     y, al entrar en una sección, la pestaña activa queda a la vista.
   - Imágenes que aún no han cargado: aparecen con un fundido corto en vez de «saltar».
   Todo se aplica tras cada pintado (MutationObserver sobre la página), sin tocar los render.
   ===================================================================== */
var TVX = {t:0, seen:{}};
var TVX_ROWS = 'nav, [role="tablist"], .text-tabs, .tabs, [class*="-tabs"], [class*="-chips"], [class*="cat-menu"], [class*="-nav"]';
var TVX_ACTIVE = '.active, .is-on, .is-active, .selected, [aria-selected="true"], [aria-current="page"]';
function tvxFadeState(el){
  var max = el.scrollWidth - el.clientWidth, s = el.scrollLeft > 2, e = el.scrollLeft < max - 2, v = max > 2 ? (s ? 's' : '') + (e ? 'e' : '') : '';
  if(v) el.setAttribute('data-tvx-fade', v); else el.removeAttribute('data-tvx-fade');
}
function tvxRows(){
  var list = document.querySelectorAll(TVX_ROWS);
  for(var i=0; i<list.length; i++){
    var el = list[i];
    if(el.clientHeight > 96 || el.clientWidth < 60) continue;            // carruseles de tarjetas: ya asoma la siguiente
    var ox = getComputedStyle(el).overflowX;
    if(ox!=='auto' && ox!=='scroll'){ if(el.hasAttribute('data-tvx-fade')) el.removeAttribute('data-tvx-fade'); continue; }
    if(!el.__tvx){
      el.__tvx = 1;
      el.addEventListener('scroll', function(){ tvxFadeState(this); }, {passive:true});
      // Recién pintada: si la pestaña activa no se ve entera, se centra (sin animación)
      if(el.scrollWidth > el.clientWidth + 2){
        var act = el.querySelector(TVX_ACTIVE);
        if(act && act!==el){
          var er = el.getBoundingClientRect(), ar = act.getBoundingClientRect();
          if(ar.width && (ar.left < er.left + 4 || ar.right > er.right - 4)) el.scrollLeft += (ar.left + ar.width/2) - (er.left + er.width/2);
        }
      }
    }
    tvxFadeState(el);
  }
}
function tvxImg(img){
  var src = img.getAttribute('src') || '';
  // Solo la primera vez que se carga cada imagen: al repintar la página no vuelve a parpadear
  if(img.__tvx || img.complete || !src || TVX.seen[src] || !img.closest('#main, .tv-modal, .tv-sheet')) return;
  img.__tvx = 1;
  img.classList.add('tvx-img-wait');
  var done = function(){ TVX.seen[src] = 1; img.classList.add('tvx-img-in'); requestAnimationFrame(function(){ img.classList.remove('tvx-img-wait'); }); };
  img.addEventListener('load', done, {once:true});
  img.addEventListener('error', done, {once:true});
}
function tvxScan(){ TVX.t = 0; try{ tvxRows(); }catch(e){ console.error('pulido', e); } }
if(typeof MutationObserver!=='undefined'){
  new MutationObserver(function(muts){
    for(var i=0; i<muts.length; i++){
      var ad = muts[i].addedNodes;
      for(var j=0; j<ad.length; j++){
        var n = ad[j]; if(n.nodeType!==1) continue;
        if(n.tagName==='IMG') tvxImg(n);
        else if(n.getElementsByTagName){ var im = n.getElementsByTagName('img'); for(var k=0; k<im.length; k++) tvxImg(im[k]); }
      }
    }
    if(!TVX.t) TVX.t = setTimeout(tvxScan, 120);
  }).observe(document.body, {childList:true, subtree:true});
}
window.addEventListener('resize', function(){ clearTimeout(TVX.r); TVX.r = setTimeout(tvxScan, 200); }, {passive:true});

