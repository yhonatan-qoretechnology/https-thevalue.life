/* ==== 16 dic · Interfaz lavanda (según la maqueta) ====
   - Activa el aspecto lavanda solo en modo claro (body.lv-on).
   - Marca el módulo de Tareas diarias activo en <body data-td="…"> para las pestañas.
   - Añade a Creencias, Valores y Emociones: iconos en las pestañas, insignia e imagen animada en la
     tarjeta principal y un icono por ámbito en los acordeones del test de Creencias.
   Todo se hace en el mismo ciclo en que se pinta la vista, sin parpadeo. */

var LV_TAB_IC = {test:"chart", mis:"edit", registro:"edit", hoy:"calendar", ejercicios:"dumbbell", resultados:"star", evaluacion:"star", practicas:"target", evolucion:"activity"};
var LV_MOD = {
  creencias:{ic:"brain",   img:"dev/Assets/NivelConciencia.webp"},
  valores:  {ic:"compass", img:"dev/Assets/inicio/valores.webp"},
  emociones:{ic:"heart",   img:"dev/Assets/inicio/emociones.webp"},
  abundancia:{ic:"sparkles", img:"dev/Assets/Abundancia.jpg"}
};
function lvAmbIcon(name){
  var n = String(name || "").toLowerCase();
  if(/mismo|yo\b/.test(n)) return "user";
  if(/éxito|exito|logro|trabajo/.test(n)) return "trophy";
  if(/dinero|abundancia|econom/.test(n)) return "crown";
  if(/amor|relaci|pareja|familia/.test(n)) return "heart";
  if(/mundo|vida|sociedad/.test(n)) return "globe";
  if(/salud|cuerpo/.test(n)) return "leaf";
  return "sparkles";
}
function lvTheme(){
  var a = document.documentElement.getAttribute('data-theme');
  var dark = a ? a==="dark" : !!(window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches);
  document.body.classList.toggle('lv-on', !dark);
}
function lvDecorate(){
  var main = document.getElementById('main'); if(!main) return;
  main.querySelectorAll('.icp-greeting-title').forEach(function(t){ t.classList.toggle('lv-hi', /^\s*(hola|buen)/i.test(t.textContent)); });
  var mod = state.activeTab==="diario" && LV_MOD[state.diarioSubtab] ? state.diarioSubtab : "";
  if(mod) document.body.setAttribute('data-td', mod); else document.body.removeAttribute('data-td');
  if(!mod) return;
  var M = LV_MOD[mod];
  /* Iconos en las pestañas de texto */
  main.querySelectorAll('.tv-sticky-tabs .text-tab[data-diario-module-tab]:not(.is-icon)').forEach(function(b){
    var ic = LV_TAB_IC[b.getAttribute('data-diario-module-tab')]; if(!ic || b.querySelector('.lv-ti')) return;
    var s = document.createElement('span'); s.className = 'lv-ti'; s.setAttribute('aria-hidden', 'true'); s.innerHTML = iconSVG(ic, 17);
    b.insertBefore(s, b.firstChild);
  });
  var page = main.querySelector('.td-page'); if(!page) return;
  /* Tarjeta principal: insignia + imagen con órbitas (la de Creencias › Tareas diarias ya lleva su anillo) */
  page.querySelectorAll(':scope > .vs-hero, :scope > .cv-hero').forEach(function(h){
    if(h.classList.contains('lv-hero')) return;
    h.classList.add('lv-hero');
    var art = !h.classList.contains('cv-hero') && !h.querySelector('.cv-ring');
    if(art){
      h.classList.add('has-art');
      var a = document.createElement('div'); a.className = 'lv-art'; a.setAttribute('aria-hidden', 'true');
      a.innerHTML = '<img src="'+M.img+'" alt="" decoding="async">'+
        '<svg class="lv-orbit" viewBox="0 0 400 120" preserveAspectRatio="none"><ellipse cx="200" cy="60" rx="196" ry="52"/></svg>'+
        '<i class="lv-orb o1"></i><i class="lv-orb o2"></i><i class="lv-orb o3"></i>';
      h.insertBefore(a, h.firstChild);
    }
    var bd = document.createElement('span'); bd.className = 'lv-badge'; bd.setAttribute('aria-hidden', 'true'); bd.innerHTML = iconSVG(M.ic, 40);
    h.insertBefore(bd, art ? h.children[1] : h.firstChild);
  });
  /* Un icono por ámbito en los acordeones del test de Creencias */
  page.querySelectorAll('.cv-amb > summary').forEach(function(s){
    if(s.querySelector('.lv-amb-ic')) return;
    var t = s.querySelector('.cv-amb-t b'), i = document.createElement('span');
    i.className = 'lv-amb-ic'; i.setAttribute('aria-hidden', 'true'); i.innerHTML = iconSVG(lvAmbIcon(t && t.textContent), 22);
    s.insertBefore(i, s.firstChild);
  });
}
(function(){
  function start(){
    var main = document.getElementById('main'); if(!main || !document.body) return setTimeout(start, 300);
    lvTheme();
    new MutationObserver(lvTheme).observe(document.documentElement, {attributes:true, attributeFilter:['data-theme']});
    if(window.matchMedia){ var mq = window.matchMedia('(prefers-color-scheme: dark)'); if(mq.addEventListener) mq.addEventListener('change', lvTheme); }
    new MutationObserver(function(){ try{ lvDecorate(); }catch(e){ console.error('lv', e); } }).observe(main, {childList:true});
    lvDecorate();
    var tk = 0;
    window.addEventListener('scroll', function(){ if(tk) return; tk = requestAnimationFrame(function(){ tk = 0;
      document.querySelectorAll('#main .tv-sticky-tabs, #main .diario-cat-menu').forEach(function(st){
        var top = parseFloat(getComputedStyle(st).top) || 0;
        st.classList.toggle('lv-stuck', window.pageYOffset > 0 && st.getBoundingClientRect().top <= top + 1);
      });
    }); }, {passive:true});
  }
  if(document.readyState==="loading") document.addEventListener('DOMContentLoaded', start); else start();
})();
