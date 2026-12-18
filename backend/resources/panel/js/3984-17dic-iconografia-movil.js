/* ==== 17 dic · Iconografía de la app móvil ====
   Misma línea gráfica que «The Value app» (versión móvil):
   - Iconos de línea: los trazos de la app (redondeados, grosor 1,9) sustituyen a los equivalentes del panel.
   - Objetos ilustrados (arcilla 3D) de la app para cada módulo, en las miniaturas de Tareas diarias, ICP e Inicio,
     la insignia de cada módulo, los ámbitos de Creencias, las dimensiones de Abundancia y las cifras de Inicio.
   iconSVG("obj:<nombre>", tamaño) pinta un objeto en lugar de un icono de línea. */

var TV_LU = {camino:'<path d="M5 21c0-4 3-5 7-5s7-1 7-5-3-5-7-5"/><circle cx="5" cy="21" r="0"/><circle cx="9" cy="6" r="3"/>',cuerpo:'<circle cx="12" cy="5" r="2.4"/><path d="M5 10.5l7-1.5 7 1.5M12 9v6m0 0l-3.5 6M12 15l3.5 6"/>',gente:'<circle cx="9" cy="8.5" r="3.2"/><path d="M3.5 19.5c.5-3.3 2.6-5 5.5-5s5 1.7 5.5 5"/><path d="M15.5 5.8a3 3 0 010 5.6M17 14.9c2 .5 3.200 2 3.500 4.600"/>',yo:'<circle cx="12" cy="8" r="4"/><path d="M4.500 20.500c.8-4 3.600-6 7.500-6s6.700 2 7.500 6"/>',atras:'<path d="M15 5l-7 7 7 7"/>',sigue:'<path d="M9 5l7 7-7 7"/>',cierra:'<path d="M6 6l12 12M18 6L6 18"/>',listo:'<path d="M5 12.500l4.500 4.500L19 7.500"/>',mas:'<path d="M12 5v14M5 12h14"/>',menos:'<path d="M5 12h14"/>',mente:'<path d="M12 4.500c-2-1.500-5-.600-5.500 1.800C4 7 3.500 10 5 11.500c-1 2.300.300 4.700 2.500 5 .7 2.300 3.300 3 4.500 1.500V4.500z"/><path d="M12 4.500c2-1.500 5-.600 5.500 1.800 2.500.700 3 3.700 1.500 5.200 1 2.300-.300 4.700-2.500 5-.700 2.300-3.300 3-4.500 1.500"/>',comer:'<path d="M7 3v8M4.500 3v5a2.500 2.500 0 005 0V3M7 11v10M17 21v-7m0 0c-2 0-3-1.500-3-5s1.500-6 3-6v11z"/>',luna:'<path d="M20 14.500A8.500 8.500 0 119.500 4a7 7 0 0010.500 10.500z"/>',mueve:'<path d="M13 4.500a1.500 1.500 0 103 0 1.500 1.500 0 00-3 0zM7 11l3.500-2.500L14 10l1.500 3H19M11 9l-1.500 5 3.500 2.500V21M9.500 14L7 17.500l-3 .5"/>',test:'<path d="M9 11l2 2 4-4"/><rect x="4" y="4" width="16" height="16" rx="4"/>',practica:'<path d="M4 20l4-1L19 8l-3-3L5 16l-1 4zM14 7l3 3"/>',aprende:'<path d="M12 6.500C10 5 7 4.500 4 5v13c3-.500 6 0 8 1.500 2-1.500 5-2 8-1.500V5c-3-.500-6 0-8 1.500zM12 6.500V19"/>',medita:'<circle cx="12" cy="6" r="2.500"/><path d="M12 9v5M5 19c2-.500 4-1.500 7-5 3 3.500 5 4.500 7 5M5 19h14M7.500 12.500L12 10l4.500 2.500"/>',play:'<path d="M8 5.500v13l11-6.500z" fill="currentColor"/>',pausa:'<path d="M8 5v14M16 5v14" stroke-width="3"/>',fuego:'<path d="M12 21c4 0 6.500-2.600 6.500-6.200 0-3.800-3-5-3.500-8.800-2.500 1-3.500 3-3.300 5C10.500 10.500 10 9 10.200 7.500 7.500 9 5.500 11.500 5.500 14.800 5.500 18.400 8 21 12 21z"/>',corazon:'<path d="M12 20s-7.500-4.500-7.500-10A4.200 4.200 0 0112 7.500 4.200 4.200 0 0119.500 10c0 5.500-7.500 10-7.500 10z"/>',charla:'<path d="M4 6.500A2.500 2.500 0 016.500 4h11A2.500 2.500 0 0120 6.500v7a2.500 2.500 0 01-2.500 2.500H10l-4.500 4V16A1.500 1.500 0 014 14.500z"/>',correo:'<rect x="3.500" y="5.500" width="17" height="13.500" rx="3"/><path d="M4.500 8.200l7.500 5.300 7.500-5.300"/>',foto:'<rect x="3.500" y="6" width="17" height="13" rx="3"/><circle cx="12" cy="12.500" r="3.400"/><path d="M8.500 6L10 4h4l1.500 2"/>',campana:'<path d="M6 16V11a6 6 0 0112 0v5l1.500 2h-15zM10 20.500h4"/>',cuaderno:'<rect x="5" y="3.500" width="14" height="17" rx="2.500"/><path d="M9 3.500v17M12 8h4M12 11.500h4"/>',ayuda:'<circle cx="12" cy="12" r="8.500"/><path d="M9.500 9.500a2.500 2.500 0 115 .200c0 1.800-2.500 2-2.500 3.800M12 16.800v.200"/>',salir:'<path d="M14 4h4a2 2 0 012 2v12a2 2 0 01-2 2h-4M10 8l-4 4 4 4M6 12h9"/>',basura:'<path d="M5 7h14M10 7V4.500h4V7M7 7l1 13h8l1-13M10.500 11v5.500M13.500 11v5.500"/>',escudo:'<path d="M12 3.500l7 2.500v5.500c0 4.500-3 7.500-7 9-4-1.500-7-4.500-7-9V6z"/>',candado:'<rect x="5.500" y="10.500" width="13" height="9.500" rx="2.500"/><path d="M8.500 10.500V8a3.500 3.500 0 017 0v2.500"/>',estrella:'<path d="M12 4l2.400 5 5.400.700-4 3.800 1 5.500-4.800-2.700L7.200 19l1-5.500-4-3.800 5.400-.700z"/>',gota:'<path d="M12 3.500c3 3.700 5.500 6.500 5.500 10a5.500 5.500 0 01-11 0c0-3.500 2.500-6.300 5.500-10z"/>',reloj:'<circle cx="12" cy="12" r="8.500"/><path d="M12 7.500V12l3 2"/>',puntos:'<path d="M6 12h.010M12 12h.010M18 12h.010" stroke-width="3"/>',enviar:'<path d="M5 12l15-7-5 15-3.500-6z"/>',sonido:'<path d="M5 10v4h3l4 3.500v-11L8 10zM15.500 9.500a3.500 3.500 0 010 5M18 7a7 7 0 010 10"/>',texto:'<path d="M5 6h14M5 11h14M5 16h9"/>',editar:'<path d="M4 20l4-1L19 8l-3-3L5 16z"/>',pluma:'<path d="M20 4C12.500 4 8 8.500 7 15M4 20l3-5c5.500.300 9.500-1.200 11.500-5.500M20 4c.100 2-.400 4-1.500 5.500M10 15l5.500-6"/>',baja:'<path d="M12 4v11M7.500 10.500L12 15l4.500-4.500M5 19.500h14"/>',nube:'<path d="M7 18a4 4 0 01-.500-8A5.500 5.500 0 0117 9a4.500 4.500 0 01.500 9zM4 4l16 16"/>',info:'<circle cx="12" cy="12" r="8.500"/><path d="M12 11v5M12 7.800v.200"/>',lupa:'<circle cx="11" cy="11" r="6"/><path d="M15.500 15.500L20 20"/>',telefono:'<path d="M6 4h3l1.500 4.500-2 1.500c1 2.500 2.500 4 5 5l1.500-2L19.500 14.500V18a2 2 0 01-2 2C10 20 4 14 4 6.500A2.300 2.300 0 016 4z"/>',libro:'<path d="M5 5.500A2.500 2.500 0 017.500 3H19v15H7.500A2.500 2.500 0 005 20.500zM5 20.500A2.500 2.500 0 017.500 18M19 18v3H7.500"/>',volver:'<path d="M4 11a8 8 0 112 6M4 17v-6h6"/>'};
(function(){
  var map = {chevronLeft:"atras", arrowLeft:"atras", chevronRight:"sigue", close:"cierra", check:"listo", plus:"mas", minus:"menos",
    brain:"mente", utensils:"comer", moon:"luna", meditate:"medita", play:"play", pause:"pausa", flame:"fuego", heart:"corazon",
    message:"charla", mail:"correo", image:"foto", bell:"campana", edit:"editar", help:"ayuda", logout:"salir", trash:"basura",
    shield:"escudo", lock:"candado", star:"estrella", drop:"gota", clock:"reloj", send:"enviar", download:"baja", info:"info",
    search:"lupa", phone:"telefono", book:"libro", bookOpen:"aprende", refresh:"volver", users:"gente", user:"yo"};
  Object.keys(map).forEach(function(k){ if(TV_LU[map[k]]) ICON_PATHS[k] = TV_LU[map[k]]; });
  ["camino", "cuerpo", "test", "practica", "cuaderno", "texto", "pluma", "sonido", "puntos", "mueve"].forEach(function(k){ ICON_PATHS[k] = TV_LU[k]; });
  var tabs = {home:"camino", cuerpo:"cuerpo", journal:"cuaderno"};
  Object.keys(tabs).forEach(function(k){
    /* Los menús parten de los iconos base guardados en «Mis módulos»; se actualizan los dos */
    if(typeof TV_MOD_BASE!=="undefined" && TV_MOD_BASE && TV_MOD_BASE.icons && TAB_ICON[k]===TV_MOD_BASE.icons[k]) TAB_ICON[k] = tabs[k];
    else if(typeof TV_MOD_BASE==="undefined" || !TV_MOD_BASE) TAB_ICON[k] = tabs[k];
    if(typeof TV_MOD_BASE!=="undefined" && TV_MOD_BASE && TV_MOD_BASE.icons) TV_MOD_BASE.icons[k] = tabs[k];
  });
})();

var TV_OBJ_DIR = "dev/Assets/objetos/";
/* Objeto de cada módulo: el mismo que usa la app móvil */
var TV_OBJ_MOD = {creencias:"creencias-8", mapaVida:"mapaVida-7", perdon:"perdon-3", valores:"valores-12", capacidades:"capacidades-11",
  emociones:"emociones-4", proposito:"proposito-9", principios:"principios-3", conciencia:"principios-3", gratitud:"gratitud-12",
  abundancia:"abundancia-3", visualizacion:"visualizacion-2"};
function tvObjMod(id){
  var k = String(id || "").replace(/Icp$/, "");
  return TV_OBJ_MOD[k] || "";
}
function tvObjImg(name, size, cls){
  size = size || 24;
  return '<img class="icon ic-obj'+(cls ? ' '+cls : '')+'" src="'+TV_OBJ_DIR+name+'.webp" width="'+size+'" height="'+size+'" alt="" decoding="async" draggable="false">';
}
iconSVG = function(name, size){
  size = size || 16;
  if(typeof name==="string" && name.indexOf("obj:")===0) return tvObjImg(name.slice(4), size);
  var p = ICON_PATHS[name] || ICON_PATHS.sparkles;
  return '<svg class="icon" width="'+size+'" height="'+size+'" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">'+p+'</svg>';
};

/* Donde el icono se elige por nombre, basta con apuntar al objeto */
if(typeof LV_MOD==="object"){ ["creencias", "valores", "emociones", "abundancia"].forEach(function(m){ if(LV_MOD[m]) LV_MOD[m].ic = "obj:"+tvObjMod(m); }); }
if(typeof AB2_DIM_IC==="object"){ AB2_DIM_IC.D1 = "obj:principios-3"; AB2_DIM_IC.D2 = "obj:abundancia-8"; AB2_DIM_IC.D3 = "obj:abundancia-11"; AB2_DIM_IC.D4 = "obj:gratitud-1"; AB2_DIM_IC.D5 = "obj:abundancia-12"; }
if(typeof TV_STEP_ICON!=="undefined"){ TV_STEP_ICON[0] = "obj:principios-1"; TV_STEP_ICON[1] = "obj:ui-llama"; TV_STEP_ICON[2] = "obj:mapaVida-1"; TV_STEP_ICON[3] = "obj:capacidades-5"; }
if(typeof lvAmbIcon==="function"){
  lvAmbIcon = function(name){
    var n = String(name || "").toLowerCase();
    /* Dimensiones de Abundancia */
    if(/oportunidad/.test(n)) return "obj:abundancia-8";
    if(/financier/.test(n)) return "obj:abundancia-11";
    if(/experiencia/.test(n)) return "obj:gratitud-1";
    if(/recursos|multiplica/.test(n)) return "obj:abundancia-12";
    if(/mentalidad de abundancia/.test(n)) return "obj:principios-3";
    /* Ámbitos de Creencias */
    if(/mismo|yo\b/.test(n)) return "obj:principios-1";
    if(/éxito|exito|logro|trabajo/.test(n)) return "obj:capacidades-3";
    if(/dinero|abundancia|econom/.test(n)) return "obj:abundancia-11";
    if(/amor|relaci|pareja|familia/.test(n)) return "obj:emociones-7";
    if(/mundo|vida|sociedad/.test(n)) return "obj:principios-10";
    if(/aprend|cambio/.test(n)) return "obj:creencias-9";
    if(/salud|cuerpo/.test(n)) return "obj:ui-mover";
    return "obj:creencias-1";
  };
}

/* Lo que se pinta con nombres fijos se cambia justo después de pintar, antes de mostrarse */
var TV_OBJ_HEAD = {"is-or":"ui-sol", "is-vi":"ui-mente", "is-gd":"ui-medalla"};
function tvObjSwap(el, name, size){
  if(!el || el.getAttribute('data-obj')===name) return;
  el.setAttribute('data-obj', name); el.classList.add('has-obj');
  el.innerHTML = tvObjImg(name, size);
}
function tvObjDecorate(){
  var main = document.getElementById('main'); if(!main) return;
  /* Miniaturas de las tarjetas de Tareas diarias e ICP */
  main.querySelectorAll('.dcc-head[data-icp-course-go] > .dcc-thumb:not(.is-obj)').forEach(function(t){
    var o = tvObjMod(t.parentNode.getAttribute('data-icp-course-go')); if(!o) return;
    t.classList.add('is-obj'); t.innerHTML = tvObjImg(o, 44, 'dcc-thumb-obj');
  });
  /* Inicio › Hoy: cada práctica con su objeto */
  main.querySelectorAll('.tvp-list button[data-tv-habit] .tvp-li-img:not(.is-obj)').forEach(function(s){
    var i = +s.parentNode.getAttribute('data-tv-habit'), H = null;
    try{ H = tvDiarioHabitsFor(state.selectedDate || todayISO())[i]; }catch(e){}
    var o = H && tvObjMod(H.id), img = s.querySelector('img'); if(!o || !img) return;
    s.classList.add('is-obj'); img.src = TV_OBJ_DIR+o+'.webp'; img.classList.add('ic-obj');
  });
  /* Inicio › cifras */
  main.querySelectorAll('.tvp-ch-head > .tvp-ch-ic').forEach(function(c){
    var k = Object.keys(TV_OBJ_HEAD).filter(function(x){ return c.classList.contains(x); })[0];
    if(k) tvObjSwap(c, TV_OBJ_HEAD[k], 30);
  });
  main.querySelectorAll('.tvp-st-row > .tvp-ch-ic').forEach(function(c){
    tvObjSwap(c, c.classList.contains('tvp-flame') ? 'ui-llama' : 'ui-diario', 30);
  });
  /* Soportes de los iconos que ya llegan como objeto */
  main.querySelectorAll('.lv-badge, .lv-amb-ic, .ab2-dic, .tvp-step-n').forEach(function(e){
    var on = !!e.querySelector(':scope > .ic-obj'); if(e.classList.contains('has-obj')!==on) e.classList.toggle('has-obj', on);
  });
  /* Pantallas de bloqueo («Primero el test») y resultados vacíos */
  main.querySelectorAll('.p12-lock-ic').forEach(function(c){
    var sec = c.closest('.p12-lock'), empty = sec && /Aún no hay|Necesitas dos/.test(sec.textContent);
    tvObjSwap(c, empty ? 'capacidades-5' : 'ui-candado', 56);
  });
}
(function(){
  function start(){
    var main = document.getElementById('main'); if(!main) return setTimeout(start, 300);
    new MutationObserver(function(){ try{ tvObjDecorate(); }catch(e){ console.error('obj', e); } }).observe(main, {childList:true, subtree:true});
    tvObjDecorate();
  }
  if(document.readyState==="loading") document.addEventListener('DOMContentLoaded', start); else start();
})();
