/* ---- Planes: cada módulo comprueba el acceso también cuando se pinta desde dentro
   (botones internos que llaman a su render sin pasar por renderTab). ---- */
function tvGateWrap(fn, tab){
  return function(){
    if(state.activeTab===tab){ var g = tvGateFor(); if(g){ renderLockedView(g); tvApplyLockBadges(); return; } }
    return fn.apply(this, arguments);
  };
}
renderICP = tvGateWrap(renderICP, "icp");
renderDiario = tvGateWrap(renderDiario, "diario");
renderCuerpo = tvGateWrap(renderCuerpo, "cuerpo");
renderAnalisis = tvGateWrap(renderAnalisis, "analisis");
renderEvolucion = tvGateWrap(renderEvolucion, "evolucion");
renderComunidad = tvGateWrap(renderComunidad, "comunidad");
renderCatalogo = tvGateWrap(renderCatalogo, "catalogo");
renderRetosTab = tvGateWrap(renderRetosTab, "retos");
renderJournal = tvGateWrap(renderJournal, "journal");

/* ---------- Boot ---------- */
renderAll();
$("#main").classList.add('tabfade');
tvBoot();

/* ---- Menú de pestañas fijo (Tareas diarias, ICP y demás secciones con pestañas) ----
   Tras cada pintado, las pestañas (.text-tabs) de la cabecera de la sección salen de su tarjeta a una
   franja propia con position:sticky, para que sigan a la vista al desplazarse. Los botones son los
   mismos nodos, así que conservan sus eventos. */
function tvStickyTop(){
  var nav = document.querySelector('.topnav'), top = 0;
  if(nav){ var cs = getComputedStyle(nav); if((cs.position==="sticky" || cs.position==="fixed") && cs.display!=="none"){ var r = nav.getBoundingClientRect(); if(r.top<=40 && r.bottom>0) top = Math.round(r.bottom); } }
  document.documentElement.style.setProperty('--tv-sticky-top', top+'px');
}
/* Tareas diarias: las tres primeras pestañas de cada sección son siempre Inicio, Actividades y
   Descripción, en ese orden y solo con icono (casa, persona meditando, libro). Se aplica tras cada
   pintado sobre los mismos botones, así que conservan sus eventos. */
var TV_DIARIO_ICON_TABS = [
  {keys:['[data-diario-module-tab="inicio"]','[data-lp-sub="inicio"]','[data-mv-subtab="inicio"]','[data-icr-tab="inicio"]','[data-ipd-tab="inicio"]','[data-imv-tab="inicio"]','[data-ivl-tab="inicio"]','[data-icf-tab="inicio"]','[data-iem-tab="inicio"]','[data-igr-tab="inicio"]','[data-iab-tab="inicio"]','[data-ivz-tab="inicio"]','[data-ipp-tab="inicio"]','[data-purpose-sub="inicio"]'], icon:"home", label:"Inicio"},
  {keys:['[data-diario-module-tab="actividades"]','[data-lp-sub="actividades"]','[data-mv-subtab="actividad"]','[data-icr-tab="actividad"]','[data-ipd-tab="actividad"]','[data-imv-tab="actividad"]','[data-ivl-tab="actividad"]','[data-icf-tab="actividad"]','[data-iem-tab="actividad"]','[data-igr-tab="actividad"]','[data-iab-tab="actividad"]','[data-ivz-tab="actividad"]','[data-ipp-tab="actividad"]','[data-purpose-sub="actividades"]'], icon:"meditate", label:"Meditaciones"},
  {keys:['[data-diario-module-tab="descripcion"]','[data-lp-sub="descripcion"]','[data-mv-subtab="descripcion"]','[data-icr-tab="como"]','[data-ipd-tab="como"]','[data-imv-tab="como"]','[data-ivl-tab="como"]','[data-icf-tab="como"]','[data-iem-tab="como"]','[data-igr-tab="como"]','[data-iab-tab="como"]','[data-ivz-tab="como"]','[data-ipp-tab="como"]','[data-purpose-sub="descripcion"]'], icon:"bookOpen", label:"Descripción"}
];
function tvDiarioIconTabs(){
  if(state.activeTab!=="diario" && !(state.activeTab==="icp" && (state.icpSubtab==="creencias" || state.icpSubtab==="perdonIcp" || state.icpSubtab==="mapaVida" || state.icpSubtab==="valores" || state.icpSubtab==="emocionesIcp" || state.icpSubtab==="capacidades" || state.icpSubtab==="proposito" || state.icpSubtab==="principios" || state.icpSubtab==="gratitudIcp" || state.icpSubtab==="abundanciaIcp" || state.icpSubtab==="visualizacionIcp"))) return;
  document.querySelectorAll('#main .text-tabs:not(.is-diario-icons)').forEach(function(tabs){
    var found = [];
    TV_DIARIO_ICON_TABS.forEach(function(d){
      var btn = null; d.keys.some(function(k){ btn = tabs.querySelector(':scope > '+k); return !!btn; });
      if(btn) found.push([btn, d]);
    });
    if(!found.length) return;
    tabs.classList.add('is-diario-icons');
    found[found.length-1][0].classList.add('is-icon-last');
    for(var i=found.length-1; i>=0; i--){
      var btn = found[i][0], d = found[i][1];
      btn.classList.add('is-icon');
      btn.setAttribute('aria-label', d.label); btn.setAttribute('title', d.label);
      btn.innerHTML = iconSVG(d.icon, 21);
      tabs.insertBefore(btn, tabs.firstChild);
    }
  });
}
/* ICP (David, 2026-11-22): el menú queda fijo como en ICP › Creencias y, al navegar, la página no
   vuelve a la foto. tvPinY() es el scroll en el que la barra de pestañas queda pegada arriba;
   tvIcpMinH() deja sitio debajo para poder quedarse ahí aunque la vista nueva sea corta. */
function tvPinY(){
  var strip = document.querySelector('#main > .tv-sticky-tabs'); if(!strip || !strip.previousElementSibling) return null;
  var top0 = parseFloat(getComputedStyle(strip).top) || 0;
  return Math.max(0, Math.round(strip.previousElementSibling.getBoundingClientRect().bottom + window.scrollY - top0));
}
function tvIcpMinH(){
  var main = document.getElementById('main'); if(!main) return;
  if(state.activeTab!=="icp"){ if(main.style.minHeight){ main.style.minHeight = ''; main.style.alignContent = ''; } return; }
  var y = tvPinY(); if(y==null){ main.style.minHeight = ''; main.style.alignContent = ''; return; }
  var mainTop = main.getBoundingClientRect().top + window.scrollY;
  /* align-content:start: el alto extra queda al final y no estira la cabecera (si no, el menú baja en vistas cortas) */
  main.style.alignContent = 'start';
  main.style.minHeight = Math.max(0, Math.round(y - mainTop + window.innerHeight)) + 'px';
}
if(!window.__tvIcpPin){
  window.__tvIcpPin = true;
  document.addEventListener('click', function(e){
    if(state.activeTab!=="icp" || !e.target || !e.target.closest) return;
    var t = e.target.closest('#main .tv-sticky-tabs button, #main [data-lp-open], #main [data-lp-sub], #main [data-lp-lesson], #main [data-purpose-sub], #main [data-purpose-lesson], #main [data-cap-subtab], #main [data-lp2-goto-lesson]');
    if(!t) return;
    var y = tvPinY(); if(y==null) return;
    var inStrip = !!t.closest('.tv-sticky-tabs'), pinned = window.scrollY >= y - 4;
    if(inStrip && !pinned) return;
    setTimeout(function(){
      if(state.activeTab!=="icp") return;
      tvIcpMinH();
      var y2 = tvPinY(); if(y2!=null) window.scrollTo(0, y2);
    }, 0);
  }, true);
}
function tvStickyTabs(){
  var main = document.getElementById('main'); if(!main || main.querySelector(':scope > .tv-sticky-tabs')) return;
  var card = null;
  for(var i=0; i<Math.min(2, main.children.length); i++){
    var c = main.children[i];
    if(c.classList.contains('card') && c.querySelector(':scope > .text-tabs, :scope > .row + .text-tabs')){ card = c; break; }
  }
  if(!card) return;
  var tabs = card.querySelector(':scope > .text-tabs'); if(!tabs) return;
  var strip = document.createElement('div');
  strip.className = 'tv-sticky-tabs' + (card.classList.contains('icp-greeting-card') ? '' : ' is-on-card');
  card.classList.add('has-sticky-tabs');
  card.parentNode.insertBefore(strip, card.nextSibling);
  if(strip.classList.contains('is-on-card')){ var cs = getComputedStyle(card.parentNode), gap = parseFloat(cs.rowGap)||0; if(cs.display.indexOf('grid')>=0 || cs.display.indexOf('flex')>=0) strip.style.marginTop = (-gap-1)+'px'; }
  strip.appendChild(tabs);
  var on = tabs.querySelector('.active'); if(on && tabs.scrollWidth>tabs.clientWidth) tabs.scrollLeft = Math.max(0, on.getBoundingClientRect().left - tabs.getBoundingClientRect().left + tabs.scrollLeft - 24);
}
(function(){
  var main = document.getElementById('main'); if(!main || !window.MutationObserver) return;
  new MutationObserver(function(){ tvDiarioIconTabs(); tvStickyTabs(); tvIcpMinH(); }).observe(main, {childList:true});
  tvStickyTop(); tvStickyTabs();
  window.addEventListener('resize', debounce(tvStickyTop, 150));
  window.addEventListener('scroll', debounce(tvStickyTop, 300), {passive:true});
})();

})();
