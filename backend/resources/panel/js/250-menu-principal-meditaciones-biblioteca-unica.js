/* ---- Menú principal → Meditaciones: biblioteca única de Tareas diarias ----
   La biblioteca no tiene meditaciones propias: lee en vivo las de cada sección de Tareas diarias
   (las mismas listas y vídeos que usa esa sección), así que cualquier meditación nueva o cambiada
   en una sección aparece aquí sola. Fuente única por sección: DIARIO_MED_FUENTES[subtab].
   Una sección nueva de Tareas diarias que use las meditaciones estándar (diarioMedActividades /
   medActividadesHTML) se registra sola la primera vez que se abre; para que salga desde el
   principio, añade una línea aquí. */
var DIARIO_MED_FUENTES = {
  abundancia:{img:"dev/Assets/Abundancia.jpg", list:function(){ return abundanciaIcpMeds(); }, videos:function(){ return abundanciaIcpMedVideos(); }},
  gratitud:{img:"dev/Assets/Gratitud.jpg", list:function(){ return gratitudIcpMeds(); }, videos:function(){ return gratitudIcpMedVideos(); }},
  creencias:{img:"dev/Assets/CreenciasActividad.webp", list:function(){ return CREENCIAS_MEDITACIONES.guiones; }, videos:function(){ return CREENCIAS_MEDITACION_VIDEO; }},
  emociones:{img:"dev/Assets/Emociones.webp", list:function(){ return EMOCIONES_MEDITACIONES; }, videos:function(){ return EMOCIONES_MEDITACION_VIDEO; }},
  perdon:{img:"dev/Assets/Perdon.jpg", list:function(){ return perdonIcpMeds(); }, videos:function(){ return perdonIcpMedVideos(); }},
  mapaVida:{img:"dev/Assets/MapaVida.webp", list:function(){ return mapaIcpMeds(); }, videos:function(){ return mapaIcpMedVideos(); }},
  visualizacion:{img:"dev/Assets/Visualizacion.jpg", list:function(){ return vzmActMeds(); }, videos:function(){ return vzmActVideos(); }},
  valores:{img:"dev/Assets/Valores.jpg", list:function(){ return VALORES_MEDITACIONES; }, videos:function(){ return VALORES_MEDITACION_VIDEO; }},
  capacidades:{img:"dev/Assets/Capacidades.jpg", list:function(){ return FORTALEZAS_MEDITACIONES; }, videos:function(){ return FORTALEZAS_MEDITACION_VIDEO; }},
  proposito:{img:"dev/Assets/PropositoCrecimiento.jpg", list:function(){ return PROPOSITO_MEDITACIONES(); }, videos:function(){ return PROPOSITO_MEDITACION_VIDEO(); }}
};
/* Red de seguridad: si una sección de Tareas diarias muestra meditaciones que no están registradas,
   se añaden a la biblioteca en ese momento (misma lista, sin copiarla). */
function medLibAutoRegister(list, videos){
  try{
    if(state.activeTab!=="diario" || !Array.isArray(list) || !list.length) return;
    var sub = state.diarioSubtab; if(!sub || sub==="inicio" || DIARIO_MED_FUENTES[sub] || !DIARIO_SUBTABS.some(function(t){ return t.id===sub; })) return;
    var vid = videos || {};
    DIARIO_MED_FUENTES[sub] = {img:(COURSE_CARD_ART["diario_"+sub]||{}).img || "dev/Assets/Tareas.jpg", list:function(){ return list; }, videos:function(){ return vid; }, auto:true};
  }catch(e){}
}
function medLibSections(){
  var secs = orderedDiarioSubtabs().slice();
  if(!secs.some(function(s){ return s.id==="proposito"; })) secs.push({id:"proposito", label:"Propósito"});
  Object.keys(DIARIO_MED_FUENTES).forEach(function(id){ if(!secs.some(function(s){ return s.id===id; })) secs.push({id:id, label:id}); });
  return secs.filter(function(s){ var f = DIARIO_MED_FUENTES[s.id]; try{ return f && (f.list()||[]).length; }catch(e){ return false; } });
}
function medLibNorm(s){ return String(s||"").toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/<[^>]+>/g, " "); }
function medLibItems(){
  var out = [];
  medLibSections().forEach(function(s){
    var f = DIARIO_MED_FUENTES[s.id], list = f.list() || [];
    list.forEach(function(g, i){
      var c = (state.icpMeditationCounts[g.id]||{}).count||0;
      var guion = []; (g.guion||[]).forEach(function(x){ guion.push(typeof x==="string" ? x : [x.t, x.title, x.txt, x.text, x.n].filter(Boolean).join(" ")); });
      out.push({medId:g.id, sec:s.id, secLabel:s.label, num:g.num||i+1, of:list.length, title:g.title, subtitle:g.subtitle||"", phase:g.phase||"",
        minutes:g.minutes||10, done:c, img:f.img, pos:["50% 50%","20% 30%","80% 40%","50% 85%"][i % 4], zoom:(i % 4) ? 1.45 : 1,
        hay:medLibNorm([g.title, g.subtitle, g.phase, s.label, g.para, guion.join(" ")].join(" ")), src:f});
    });
  });
  return out;
}
function medLibTileHTML(m){
  var tone = MED_CARD_BG[m.phase] || "linear-gradient(135deg,#B79CEA,#6A47B8)";
  return '<button type="button" class="mlib-tile" data-med-open="'+esc(m.medId)+'" aria-label="'+esc(m.title+' · '+m.secLabel)+'">'+
    '<span class="mlib-cover" style="--mlib-tone:'+tone+';">'+
      '<img src="'+esc(m.img)+'" alt="" loading="lazy" style="object-position:'+m.pos+';transform-origin:'+m.pos+';--z:'+m.zoom+';">'+
      '<span class="mlib-shade"></span>'+
      (m.done ? '<span class="mlib-badge" title="Hecha">'+iconSVG('check',14)+'</span>' : '')+
      '<span class="mlib-cover-txt"><span class="mlib-cover-k">'+esc(m.secLabel)+'</span><span class="mlib-cover-t">'+esc(m.title)+'</span></span>'+
      '<span class="mlib-play">'+iconSVG('play',16)+'</span>'+
    '</span>'+
    '<span class="mlib-t">'+esc(m.title)+'</span>'+
    '<span class="mlib-s">'+esc(m.secLabel)+(m.phase ? ' · '+esc(m.phase) : '')+'</span>'+
    '<span class="mlib-m">'+(m.done ? '<span class="mlib-done">'+iconSVG('check',11)+'Hecha '+m.done+' '+(m.done===1?'vez':'veces')+'</span> · ' : '')+m.minutes+' min</span>'+
  '</button>';
}
function medLibRowHTML(title, sub, items, key){
  if(!items.length) return '';
  return '<section class="mlib-row"><div class="mlib-row-h"><div><h2>'+esc(title)+'</h2>'+(sub ? '<p class="sub">'+esc(sub)+'</p>' : '')+'</div>'+
    '<div class="mlib-arrows"><button type="button" class="mlib-arrow" data-mlib-scroll="'+key+'" data-dir="-1" aria-label="Anteriores">'+iconSVG('chevronLeft',16)+'</button>'+
    '<button type="button" class="mlib-arrow" data-mlib-scroll="'+key+'" data-dir="1" aria-label="Siguientes">'+iconSVG('chevronRight',16)+'</button></div></div>'+
    '<div class="mlib-track" data-mlib-track="'+key+'">'+items.map(medLibTileHTML).join('')+'</div></section>';
}
function renderMeditaciones(){
  var items = medLibItems();
  var secs = medLibSections();
  var cat = state.medCat && secs.some(function(g){ return g.id===state.medCat; }) ? state.medCat : "todos";
  var sel = state.medView ? items.filter(function(m){ return m.medId===state.medView; })[0] : null;
  var q = String(state.medQ||"").trim(), qn = medLibNorm(q);
  var total = items.reduce(function(s, m){ return s + m.done; }, 0);
  var html = '<div class="mlib-search"><span class="mlib-search-ic">'+iconSVG('search',17)+'</span>'+
    '<input type="search" id="mlib-q" placeholder="Buscar meditaciones: calma, perdón, propósito…" value="'+esc(q)+'" aria-label="Buscar meditaciones" autocomplete="off">'+
    (q ? '<button type="button" class="mlib-search-x" data-mlib-clear aria-label="Borrar búsqueda">'+iconSVG('close',14)+'</button>' : '')+'</div>';
  html += '<nav class="diario-cat-menu" role="tablist" aria-label="Secciones de meditaciones">'+
    '<button type="button" class="diario-cat-btn is-todos'+(cat==="todos"&&!sel?' is-on':'')+'" data-med-cat="todos" role="tab" aria-selected="'+(cat==="todos")+'">Todos</button>'+
    secs.map(function(t){ var on = (sel ? sel.sec===t.id : cat===t.id);
      var g = DIARIO_GROUPS.filter(function(x){ return x.id===(DIARIO_SUBTAB_GROUP[t.id]||(t.id==="proposito"?"vision":"")); })[0] || DIARIO_GROUPS[0];
      return '<button type="button" class="diario-cat-btn'+(on?' is-on':'')+'" data-med-cat="'+t.id+'" role="tab" aria-selected="'+on+'" style="--cat-bg:'+(g.bg||g.color)+';">'+
        '<span class="diario-cat-ic">'+iconSVG(DIARIO_SUBTAB_ICON[t.id]||(t.id==="proposito"?"target":"meditate"),14)+'</span><span>'+esc(t.label)+'</span></button>';
    }).join('')+
  '</nav>';
  if(sel){
    state.creenciasActividadSel = sel.medId;
    html += '<div class="med-page-back"><button type="button" class="btn ghost" data-med-back>'+iconSVG('chevronLeft',15)+'<span>Todas las meditaciones</span></button></div>'+
      '<div class="med-page-detail">'+medActividadesHTML(sel.src.list(), sel.src.videos())+'</div>';
  } else {
    var secLabel = cat==="todos" ? null : (secs.filter(function(s){ return s.id===cat; })[0]||{}).label;
    html += '<section class="mlib-hero"><img src="dev/Assets/Visualizacion.jpg" alt="" style="object-position:50% 55%;"><span class="mlib-hero-shade"></span>'+
      '<div class="mlib-hero-txt"><h1>'+esc(secLabel ? 'Meditaciones de '+secLabel : 'Meditación')+'</h1>'+
      '<p>Prácticas guiadas para cultivar la calma, la atención plena y la conciencia de ti. Todas las de tus Tareas diarias, en un solo lugar.</p>'+
      '<span class="mlib-hero-stats">'+items.length+' meditaciones · '+secs.length+' secciones · '+total+' '+(total===1?'sesión hecha':'sesiones hechas')+'</span></div></section>';
    var pool = items.filter(function(m){ return (cat==="todos" || m.sec===cat) && (!qn || qn.split(/\s+/).every(function(w){ return m.hay.indexOf(w)>=0; })); });
    if(qn){
      html += '<section class="mlib-row"><div class="mlib-row-h"><div><h2>'+pool.length+' '+(pool.length===1?'resultado':'resultados')+' para «'+esc(q)+'»</h2></div></div>'+
        (pool.length ? '<div class="mlib-grid" id="med-grid">'+pool.map(medLibTileHTML).join('')+'</div>' : '<div class="card med-empty" id="med-grid">'+iconSVG('search',26)+'<b>No hay meditaciones con esa búsqueda</b><span class="sub">Prueba con otra palabra o elige una sección.</span></div>')+'</section>';
    } else if(cat!=="todos"){
      html += '<section class="mlib-row" id="med-grid"><div class="mlib-row-h"><div><h2>'+esc(secLabel)+'</h2><p class="sub">'+pool.length+' meditaciones de Tareas diarias › '+esc(secLabel)+'</p></div></div>'+
        '<div class="mlib-grid">'+pool.map(medLibTileHTML).join('')+'</div></section>';
    } else {
      /* Destacado: una por sección, de las que aún no hiciste, rotando cada día */
      var seed = dayNumberFor(todayISO()), feat = [];
      secs.forEach(function(s, si){
        var ofSec = items.filter(function(m){ return m.sec===s.id; }); if(!ofSec.length) return;
        var pend = ofSec.filter(function(m){ return !m.done; }), from = pend.length ? pend : ofSec;
        feat.push(from[(seed + si) % from.length]);
      });
      html += '<div id="med-grid">'+medLibRowHTML("Destacado", "Una de cada sección, elegida para hoy", feat, "destacado");
      secs.forEach(function(s){ html += medLibRowHTML(s.label, "Tareas diarias › "+s.label, items.filter(function(m){ return m.sec===s.id; }), "s_"+s.id); });
      html += '</div>';
    }
  }
  $("#main").innerHTML = html;
  var stuckNow = function(){ var menu = document.querySelector('.diario-cat-menu'), top0 = menu ? (parseFloat(getComputedStyle(menu).top)||0) : 0;
    return {on: menu && menu.getBoundingClientRect().top <= top0 + 1 && window.scrollY > 0, top0:top0}; };
  var keepTop = function(st){ var grid = document.getElementById('med-grid') || document.querySelector('.med-page-back'), m2 = document.querySelector('.diario-cat-menu');
    if(st.on && grid && m2) window.scrollTo(0, Math.max(0, grid.getBoundingClientRect().top + window.scrollY - m2.offsetHeight - st.top0 - 8)); };
  $all('[data-med-cat]').forEach(function(btn){ btn.addEventListener('click', function(){
    var st = stuckNow(); state.medCat = btn.getAttribute('data-med-cat'); state.medView = null; renderMeditaciones(); keepTop(st); }); });
  $all('[data-med-open]').forEach(function(btn){ btn.addEventListener('click', function(){
    state.medView = btn.getAttribute('data-med-open'); renderMeditaciones(); window.scrollTo(0, 0); }); });
  $all('[data-mlib-scroll]').forEach(function(btn){ btn.addEventListener('click', function(){
    var tr = document.querySelector('[data-mlib-track="'+btn.getAttribute('data-mlib-scroll')+'"]'); if(!tr) return;
    tr.scrollBy({left:(+btn.getAttribute('data-dir'))*Math.max(240, tr.clientWidth*0.85), behavior:'smooth'}); }); });
  var qi = $('#mlib-q');
  if(qi){
    var tmr = null;
    qi.addEventListener('input', function(){ clearTimeout(tmr); tmr = setTimeout(function(){
      state.medQ = qi.value; state.medView = null; var pos = qi.selectionStart; renderMeditaciones();
      var n = $('#mlib-q'); if(n){ n.focus(); try{ n.setSelectionRange(pos, pos); }catch(e){} } }, 220); });
  }
  var qx = $('[data-mlib-clear]'); if(qx) qx.addEventListener('click', function(){ state.medQ = ""; renderMeditaciones(); });
  var back = $('[data-med-back]'); if(back) back.addEventListener('click', function(){ var st = stuckNow(); state.medView = null; renderMeditaciones(); keepTop(st); });
  if(sel) wireCreenciasActividades(function(){ state.medView = state.creenciasActividadSel; renderMeditaciones(); });
}
function renderDiarioInicio(){
  var courses = diarioCoursesData();
  // Mismo encabezado "saludo" que ICP (card blanca simple) en vez del banner de color — unifica
  // la identidad visual de las dos secciones.
  var html = '<div class="card icp-greeting-card">'+
    '<div class="row between" style="align-items:flex-start;gap:14px;">'+
      '<div><h1 class="icp-greeting-title">Tareas diarias</h1>'+
        '<p class="sub" style="margin:6px 0 0;">Tu práctica diaria: abundancia, gratitud, creencias, emociones, perdón, visualización y más.</p></div>'+
      '<span class="icp-streak-pill">'+iconSVG('flame',14)+'<span>'+tvDaysLabel(diarioStreakDays())+' de racha</span></span>'+
    '</div>'+
  '</div>';
  /* Si elegiste un orden en Configuración → Personalización, manda: primero los grupos que
     contienen tus primeras prácticas y, dentro de cada grupo, tus tarjetas en tu orden. */
  var custom = Array.isArray(state.settings.org.diarioOrder) && state.settings.org.diarioOrder.length ? state.settings.org.diarioOrder : null;
  var rankOf = function(id){ var r = custom ? custom.indexOf(id) : -1; return r<0 ? 999 : r; };
  var groups = DIARIO_GROUPS.slice();
  if(custom){
    var gRank = function(g){ return Math.min.apply(null, courses.filter(function(c){ return c.group===g.id; }).map(function(c){ return rankOf(c.id); }).concat([999])); };
    groups.sort(function(a, b){ return gRank(a)-gRank(b) || DIARIO_GROUPS.indexOf(a)-DIARIO_GROUPS.indexOf(b); });
  }
  /* Menú fijo de categorías: «Todos» + una por grupo. Al elegir una, solo se muestran sus
     tarjetas; todas van seguidas en una rejilla de tres por fila. */
  var present = groups.filter(function(g){ return courses.some(function(c){ return c.group===g.id; }); });
  var cat = state.diarioCat && present.some(function(g){ return g.id===state.diarioCat; }) ? state.diarioCat : "todos";
  html += '<nav class="diario-cat-menu" role="tablist" aria-label="Categorías de tareas diarias">'+
    '<button type="button" class="diario-cat-btn is-todos'+(cat==="todos"?' is-on':'')+'" data-diario-cat="todos" role="tab" aria-selected="'+(cat==="todos")+'">Todos</button>'+
    present.map(function(g){ var on = cat===g.id;
      return '<button type="button" class="diario-cat-btn'+(on?' is-on':'')+'" data-diario-cat="'+g.id+'" role="tab" aria-selected="'+on+'" style="--cat-bg:'+(g.bg||g.color)+';">'+
        '<span class="diario-cat-ic">'+iconSVG(g.icon,14)+'</span><span>'+esc(g.label.split(" - ")[0])+'</span></button>';
    }).join('')+
  '</nav>';
  var shown = [];
  groups.forEach(function(g){
    if(cat!=="todos" && g.id!==cat) return;
    var items = courses.filter(function(c){ return c.group===g.id; });
    var order = DIARIO_GROUP_ORDER[g.id] || [];
    items.sort(function(a,b){ return (custom ? rankOf(a.id)-rankOf(b.id) : 0) || order.indexOf(a.id)-order.indexOf(b.id); });
    shown = shown.concat(items);
  });
  html += '<div class="diario-grid" id="diario-grid">' + shown.map(diarioCleanCardHTML).join('') + '</div>';
  $("#main").innerHTML = html;
  (function(){ var mn = document.querySelector('.diario-cat-menu'), on = mn && mn.querySelector('.diario-cat-btn.is-on');
    if(mn && on && mn.scrollWidth > mn.clientWidth) mn.scrollLeft = Math.max(0, on.offsetLeft - (mn.clientWidth - on.offsetWidth)/2); })();
  $all('[data-diario-cat]').forEach(function(btn){
    btn.addEventListener('click', function(){
      var menu = document.querySelector('.diario-cat-menu'), top0 = menu ? (parseFloat(getComputedStyle(menu).top)||0) : 0;
      var stuck = menu && menu.getBoundingClientRect().top <= top0 + 1 && window.scrollY > 0;
      state.diarioCat = btn.getAttribute('data-diario-cat');
      renderDiarioInicio();
      var grid = document.getElementById('diario-grid'), m2 = document.querySelector('.diario-cat-menu');
      if(stuck && grid && m2) window.scrollTo(0, Math.max(0, grid.getBoundingClientRect().top + window.scrollY - m2.offsetHeight - top0 - 8));
    });
  });
  $all('[data-icp-course-go]').forEach(function(btn){
    btn.addEventListener('click', function(){
      var course = courses.find(function(c){return c.id===btn.getAttribute('data-icp-course-go');});
      if(course) course.go();
      renderAll();
    });
  });
}
// "Inicio" es la pestaña por defecto de Creencias (antes de Actividad); a diferencia del resto de
// módulos (cuyo default compartido es "actividad" via diarioModuleView), aquí el default es "inicio".
function creenciasModuleView(){
  var key = "diarioSubtab:"+state.diarioSubtab;
  if(state.diarioModuleViewBySubtab && Object.prototype.hasOwnProperty.call(state.diarioModuleViewBySubtab, key)){
    return state.diarioModuleViewBySubtab[key];
  }
  return "inicio";
}
function creenciasHeadHTML(){
  var view = creenciasModuleView();
  return '<div class="card icp-greeting-card">'+
    '<div class="row between" style="align-items:flex-start;gap:14px;">'+
      '<div><h1 class="icp-greeting-title">Hola, '+esc(profileDisplayName())+'</h1>'+
        '<p class="sub" style="margin:6px 0 0;">Te damos la bienvenida a tus creencias.</p></div>'+
      '<div class="row" style="gap:8px;align-items:center;flex:none;">'+
        '<button type="button" class="icp-head-cta-info icp-comunidad-btn" data-diario-module-tab="comunidad" aria-label="Comunidad" title="Comunidad">'+iconSVG('users',14)+'</button>'+
        '<span class="icp-streak-pill">'+iconSVG('flame',14)+'<span>'+tvDaysLabel(diarioStreakDays())+' de racha</span></span>'+
      '</div>'+
    '</div>'+
    '<div class="text-tabs" style="padding:0;margin-top:18px;">'+
      '<button type="button" class="text-tab'+(view==="inicio"?' active':'')+'" data-diario-module-tab="inicio">Inicio</button>'+
      '<button type="button" class="text-tab'+(view==="actividad"?' active':'')+'" data-diario-module-tab="actividad">Actividad</button>'+
      '<button type="button" class="text-tab'+(view==="sugerencias"?' active':'')+'" data-diario-module-tab="sugerencias">Sugerencias</button>'+
      '<button type="button" class="text-tab'+(view==="recursos"?' active':'')+'" data-diario-module-tab="recursos">Mis creencias</button>'+
    '</div>'+
  '</div>';
}
// Tarjetas de acceso a Actividad / Sugerencias / Mis creencias, estilo carrusel (ref. Mindvalley).
// CREENCIAS_INICIO_IMG queda vacío hasta que el usuario suba sus 3 imágenes — mientras tanto cada
// tarjeta reserva el mismo tamaño que tendrá la imagen final, con un fondo de color de respaldo.
var CREENCIAS_INICIO_IMG = { actividad:"dev/Assets/CreenciasActividad.webp", sugerencias:null, recursos:null };
var CREENCIAS_INICIO_CARDS = [
  {id:"actividad", label:"Actividad", icon:"play", color:"#A98BE0"},
  {id:"sugerencias", label:"Sugerencias", icon:"compass", color:"#D3C5F1"},
  {id:"recursos", label:"Mis creencias", icon:"bolt", color:"#8E6AD6"}
];
// Tarjeta de navegación (foto o color de respaldo) para una fila "Inicio" — compartida entre
// módulos de Tareas diarias (Creencias, Perdón, ...).
function diarioInicioNavCardHTML(c){
  var img = c.img;
  var bg = img ? ('background-image:url(\''+esc(img)+'\');background-size:cover;background-position:center;') : ('background:'+c.color+';');
  var attr = c.navAttr || 'data-diario-module-tab';
  return '<button type="button" class="diario-inicio-card" '+attr+'="'+c.id+'" style="'+bg+'">'+
    (img?'<span class="diario-inicio-card-scrim"></span>':'')+
    '<span class="diario-inicio-card-icon">'+iconSVG(c.icon,40)+'</span>'+
    '<span class="diario-inicio-card-title">'+esc(c.label)+'</span>'+
  '</button>';
}
// Tarjeta de progreso (anillo %) para una fila "Inicio" — enlaza a una lección/curso de ICP.
function diarioInicioProgressCardHTML(c){
  return '<button type="button" class="diario-inicio-card diario-inicio-card-progress" data-inicio-progress-go="'+c.id+'" style="background:'+c.color+';">'+
    '<span class="diario-inicio-card-icon">'+iconSVG(c.icon,32)+'</span>'+
    '<span class="diario-inicio-progress-ring">'+ringSVG(c.pct,88,'#fff','rgba(255,255,255,.35)','#fff')+'</span>'+
    '<span class="diario-inicio-card-title">'+esc(c.label)+'</span>'+
  '</button>';
}
// Envuelve una fila de tarjetas "Inicio" en un carrusel con flechas prev/next (ref. Mindvalley) —
// idPrefix identifica qué fila mueven las flechas cuando hay varias en la página.
function diarioInicioCarouselHTML(cardsHTML, idPrefix){
  return '<div class="diario-inicio-carousel" data-inicio-carousel="'+idPrefix+'">'+
    '<div class="diario-inicio-row" data-inicio-row="'+idPrefix+'">'+cardsHTML+'</div>'+
    '<div class="diario-inicio-carousel-nav">'+
      '<button type="button" class="diario-inicio-carousel-btn" data-inicio-carousel-prev="'+idPrefix+'" aria-label="Anterior">'+iconSVG('chevronLeft',18)+'</button>'+
      '<button type="button" class="diario-inicio-carousel-btn" data-inicio-carousel-next="'+idPrefix+'" aria-label="Siguiente">'+iconSVG('chevronRight',18)+'</button>'+
    '</div>'+
  '</div>';
}
function wireDiarioInicioCarousels(){
  $all('[data-inicio-carousel-prev]').forEach(function(btn){
    btn.addEventListener('click', function(){
      var row = $('[data-inicio-row="'+btn.getAttribute('data-inicio-carousel-prev')+'"]');
      if(row) row.scrollBy({left:-234, behavior:'smooth'});
    });
  });
  $all('[data-inicio-carousel-next]').forEach(function(btn){
    btn.addEventListener('click', function(){
      var row = $('[data-inicio-row="'+btn.getAttribute('data-inicio-carousel-next')+'"]');
      if(row) row.scrollBy({left:234, behavior:'smooth'});
    });
  });
}
function creenciasInicioHTML(){
  var cardsHTML = CREENCIAS_INICIO_CARDS.map(function(c){
    return diarioInicioNavCardHTML(Object.assign({}, c, { img: CREENCIAS_INICIO_IMG[c.id] }));
  }).join('') + diarioInicioProgressCardHTML({id:"creenciasIcp", label:"Creencias en ICP", icon:"sparkles", color:"#6A47B8", pct:icpLessonProgressPct("creencias")});
  return diarioInicioCarouselHTML(cardsHTML, "creencias");
}
function wireCreenciasInicioProgress(){
  wireInicioProgressGo("creenciasIcp", "creencias", function(){
    state.icpSubtab = "creencias";
    ICR.openLesson(ICR.stats().current);
  });
}
function renderDiarioCreenciasLegacy(){
  var crTitle = creenciasHeadHTML();
  var view = creenciasModuleView();
  if(view==="inicio"){
    $("#main").innerHTML = crTitle + creenciasInicioHTML();
    wireSubnavDropdowns();
    wireDiarioModuleTabs(renderDiarioCreencias);
    wireCreenciasInicioProgress();
    wireDiarioInicioCarousels();
    return;
  }
  if(view==="comunidad"){
    $("#main").innerHTML = crTitle + diarioModuleComunidadHTML("creencias");
    wireSubnavDropdowns();
    wireDiarioModuleTabs(renderDiarioCreencias);
    wireDiarioModuleComunidad("creencias","Creencias",renderDiarioCreencias);
    return;
  }
  if(view==="recursos"){
    if(!creenciasRecursosLoaded()){
      var elapsedR = state.subscribeStartedAt ? (Date.now()-state.subscribeStartedAt) : 0;
      $("#main").innerHTML = crTitle + loadingOrStuckCard("Creencias", elapsedR<=10000);
      wireSubnavDropdowns();
      wireDiarioModuleTabs(renderDiarioCreencias);
      var rbR = $('#retry-db-load'); if(rbR) rbR.addEventListener('click', function(){ initDb(); });
      if(elapsedR<=10000) setTimeout(function(){ if(state.activeTab==="diario" && state.diarioSubtab==="creencias" && diarioModuleView()==="recursos" && !creenciasRecursosLoaded()) renderDiarioCreencias(); }, 2000);
      return;
    }
    $("#main").innerHTML = crTitle + creenciasRecursosContentHTML();
    wireSubnavDropdowns();
    wireDiarioModuleTabs(renderDiarioCreencias);
    wireCreenciasRecursos();
    return;
  }
  if(view==="sugerencias"){
    if(!state.icpBeliefsLoaded || !state.icpBeliefsListLoaded){
      var elapsed = state.subscribeStartedAt ? (Date.now()-state.subscribeStartedAt) : 0;
      $("#main").innerHTML = crTitle + loadingOrStuckCard("Creencias", elapsed<=10000);
      wireSubnavDropdowns();
      wireDiarioModuleTabs(renderDiarioCreencias);
      var rb = $('#retry-db-load'); if(rb) rb.addEventListener('click', function(){ initDb(); });
      if(elapsed<=10000) setTimeout(function(){ if(state.activeTab==="diario" && state.diarioSubtab==="creencias" && diarioModuleView()==="sugerencias" && (!state.icpBeliefsLoaded || !state.icpBeliefsListLoaded)) renderDiarioCreencias(); }, 2000);
      return;
    }
    $("#main").innerHTML = crTitle + icpCreenciasActividadHTML();
    wireSubnavDropdowns();
    wireDiarioModuleTabs(renderDiarioCreencias);
    wireICPCreenciasActividad();
    return;
  }
  // default: "actividad" — pestaña de meditaciones (video + práctica guiada por categoría)
  if(!state.icpMeditationCountsLoaded){
    var elapsedM = state.subscribeStartedAt ? (Date.now()-state.subscribeStartedAt) : 0;
    $("#main").innerHTML = crTitle + loadingOrStuckCard("Creencias", elapsedM<=10000);
    wireSubnavDropdowns();
    wireDiarioModuleTabs(renderDiarioCreencias);
    var rbM = $('#retry-db-load'); if(rbM) rbM.addEventListener('click', function(){ initDb(); });
    if(elapsedM<=10000) setTimeout(function(){ if(state.activeTab==="diario" && state.diarioSubtab==="creencias" && diarioModuleView()==="actividad" && !state.icpMeditationCountsLoaded) renderDiarioCreencias(); }, 2000);
    return;
  }
  $("#main").innerHTML = crTitle + icpCreenciasMeditacionHTML();
  wireSubnavDropdowns();
  wireDiarioModuleTabs(renderDiarioCreencias);
  wireICPCreenciasMeditacion();
}

/* ======================= RESUMEN: recordatorios y accesos rápidos ======================= */
function appReminderBannerHTML(glanceGroups){
  var nf = state.settings.notifications;
  if(!nf.remindersEnabled) return '';
  var diario = glanceGroups[0].items, cuerpo = glanceGroups[1].items;
  var pending = [];
  if(nf.remindAbundancia && !diario[0].ok) pending.push("Abundancia");
  if(nf.remindGratitud && !diario[1].ok) pending.push("Gratitud");
  if(nf.remindCreencias && !diario[2].ok) pending.push("Creencias");
  if(nf.remindEntrenamiento && !cuerpo[0].ok) pending.push("Entrenamiento físico");
  if(!pending.length) return '';
  return '<div class="reminder-banner">'+iconSVG('bell',18)+
    '<span class="t">Hoy todavía te falta: <b>'+pending.join(', ')+'</b>. Puedes activarlo o desactivarlo en Configuración → Notificaciones.</span>'+
  '</div>';
}
function favoritesQuickAccessHTML(){
  var favs = state.settings.org.favorites || [];
  if(!favs.length) return '';
  var items = CONFIG_FAVORITE_OPTIONS.filter(function(f){ return favs.indexOf(f.id)>=0; });
  if(!items.length) return '';
  return '<div class="card"><h2>Accesos rápidos</h2><div class="row wrap" style="gap:8px;">'+
    items.map(function(f){ return '<a href="'+f.hash+'" class="btn ghost" style="border:1px solid var(--border);">'+esc(f.label)+'</a>'; }).join('')+
  '</div></div>';
}
function weeklySummaryCardHTML(aff,grat,bel,phys,nutr,tallerWeek){
  if(!state.settings.notifications.weeklySummary) return '';
  return '<div class="card"><h2>Tu semana</h2><p class="sub">Promedio de cumplimiento de los últimos 30 días, por módulo</p>'+
    '<div class="row wrap" style="gap:14px;">'+
      '<div style="flex:1;min-width:110px;"><div class="mono" style="font-size:20px;font-weight:700;">'+aff.index+'%</div><div class="sub" style="margin:0;">Abundancia</div></div>'+
      '<div style="flex:1;min-width:110px;"><div class="mono" style="font-size:20px;font-weight:700;">'+grat.index+'%</div><div class="sub" style="margin:0;">Gratitud</div></div>'+
      '<div style="flex:1;min-width:110px;"><div class="mono" style="font-size:20px;font-weight:700;">'+bel.index+'%</div><div class="sub" style="margin:0;">Creencias</div></div>'+
      '<div style="flex:1;min-width:110px;"><div class="mono" style="font-size:20px;font-weight:700;">'+phys.pct+'%</div><div class="sub" style="margin:0;">Físico</div></div>'+
      '<div style="flex:1;min-width:110px;"><div class="mono" style="font-size:20px;font-weight:700;">'+nutr.pct+'%</div><div class="sub" style="margin:0;">Alimentación</div></div>'+
      '<div style="flex:1;min-width:110px;"><div class="mono" style="font-size:20px;font-weight:700;">'+fmtHoursMinutes(tallerWeek.hours7)+'</div><div class="sub" style="margin:0;">Talleres (7 días)</div></div>'+
    '</div>'+
  '</div>';
}

/* ======================= CONFIGURACIÓN GENERAL ======================= */
function configFieldHTML(label, inputHTML, minWidth){
  return '<label class="field" style="flex:1;min-width:'+(minWidth||170)+'px;">'+esc(label)+inputHTML+'</label>';
}
function configSavedBadgeHTML(sectionKey){
  var t = state.settingsJustSaved[sectionKey];
  if(!t || (Date.now()-t)>4000) return '';
  return '<span class="config-saved-badge">'+iconSVG('check',13)+'<span>Guardado</span></span>';
}
function configSectionCardHTML(saveKey, title, desc, fieldsHtmlArray){
  return '<div class="card config-card">'+
    '<h2>'+esc(title)+'</h2><p class="sub">'+esc(desc)+'</p>'+
    '<div class="row wrap config-fields">'+fieldsHtmlArray.join('')+'</div>'+
    '<div class="row between config-save-row">'+
      '<span id="config-err-'+saveKey+'" class="config-error"></span>'+
      '<span class="row" style="gap:10px;margin-left:auto;">'+configSavedBadgeHTML(saveKey)+'<button class="btn primary" type="button" data-cfg-save="'+saveKey+'">'+iconSVG('check',14)+'<span>Guardar cambios</span></button></span>'+
    '</div>'+
  '</div>';
}
function configToggleHTML(label, desc, dataAttr, checked){
  return '<div class="row between config-toggle-row">'+
    '<div><div style="font-weight:700;font-size:13.5px;">'+esc(label)+'</div>'+(desc?'<div class="sub" style="margin:2px 0 0;">'+esc(desc)+'</div>':'')+'</div>'+
    '<label class="switch"><input type="checkbox" data-cfg-toggle="'+dataAttr+'" '+(checked?'checked':'')+'><span class="switch-track"></span></label>'+
  '</div>';
}
function configNavHTML(){
  return '<nav class="config-nav">'+CONFIG_SECTIONS.filter(function(s){ return (!s.ownerOnly || state.me.isOwner) && (!s.adminOnly || tvIsAdmin()); }).map(function(s){
    return '<button type="button" class="config-nav-btn'+(s.id===state.configSection?' active':'')+'" data-config-sec="'+s.id+'">'+iconSVG(s.icon,16)+'<span>'+s.label+'</span></button>';
  }).join('')+'</nav>';
}
function wireConfigNav(){
  $all('[data-config-sec]').forEach(function(btn){
    btn.addEventListener('click', function(){ state.configSection = btn.getAttribute('data-config-sec'); renderConfig(); });
  });
}

/* ---- Mi perfil ----
   Se guarda solo: cada cambio se guarda a los pocos instantes (y al salir del campo).
   Antes había que pulsar «Guardar» en cada tarjeta y, si no, el refresco automático de
   datos (cada 15 s) borraba lo escrito a los 25 s. Nombre, apellidos, correo y usuario
   salen de tu cuenta: lo que diste al registrarte ya aparece aquí. */
var TV_POLICY_VERSION = "2026-11-20";
var TV_UNAME_RESERVED = ["admin","administrador","administracion","soporte","support","ayuda","help","info","contacto","thevalue","the.value","the_value","value","vdn","root","sistema","system","moderador","staff","equipo","coach","null","undefined"];
function tvUnameNorm(u){ return String(u||"").trim().toLowerCase().replace(/^@+/, ""); }
function tvUnameError(u){
  if(!u) return "Escribe un nombre de usuario.";
  if(u.length<3 || u.length>20) return "Usa entre 3 y 20 caracteres.";
  if(!/^[a-z0-9](?:[a-z0-9._-]*[a-z0-9])?$/.test(u) || u.indexOf("..")>=0) return "Usa letras sin tilde, números, punto, guion o guion bajo, y empieza y termina con letra o número.";
  if(TV_UNAME_RESERVED.indexOf(u)>=0) return "Ese nombre está reservado. Elige otro.";
  return "";
}
function tvMaskEmail(e){
  var p = String(e||"").split("@"); if(p.length<2) return e;
  var n = p[0]; return (n.length<=2 ? n.charAt(0)+"*" : n.slice(0,2)+new Array(Math.min(6, n.length-2)+1).join("*"))+"@"+p[1];
}
/* Tu cuenta (correo de acceso, usuario, validación). Con servidor vive en la cuenta; sin
   servidor (modo demostración), en este navegador. */
function tvAcct(){
  var a = {mode:"none", email:"", name:"", last:"", username:"", phone:"", createdAt:null, emailVerifiedAt:null, policyAcceptedAt:null, policyVersion:null};
  if(TV_API.active && TV_API.user){
    var u = TV_API.user;
    a.mode = "api"; a.email = u.email||""; a.name = u.name||""; a.last = u.last||""; a.username = u.username||""; a.phone = u.phone||"";
    a.createdAt = u.createdAt||null; a.emailVerifiedAt = u.emailVerifiedAt||null; a.policyAcceptedAt = u.policyAcceptedAt||null; a.policyVersion = u.policyVersion||null;
  } else if(TV_LOCAL.active && TV_LOCAL.user){
    var lu = TV_LOCAL.user, r = tvLocalRecGet(lu.id) || {};
    a.mode = "local"; a.email = lu.email||r.email||""; a.name = r.name || lu.name || ""; a.last = r.last||""; a.username = r.username || r.user || "";
    a.createdAt = r.createdAt || null;
    a.emailVerifiedAt = (r.emailVerifiedAt && (!r.emailVerifiedFor || r.emailVerifiedFor===a.email)) ? r.emailVerifiedAt : null;
    a.policyAcceptedAt = r.policyAcceptedAt||null; a.policyVersion = r.policyVersion||null;
  } else if(state.me){ a.email = state.me.email||""; a.name = state.me.name||""; }
  return a;
}
function tvApiUserMerge(user){
  if(!user || !TV_API.user) return;
  TV_API.user = Object.assign({}, TV_API.user, user);
  try{ tvLSSet(TV_API_USER_KEY, JSON.stringify(TV_API.user)); }catch(e){}
  if(state.me && user.name) state.me.name = user.name;
}
function tvLocalUnameTaken(u, exceptId){
  var taken = false;
  tvRegisteredAccounts().forEach(function(x){ if(x.id!==exceptId && tvUnameNorm(x.username||x.user)===u) taken = true; });
  var m = {}; try{ m = JSON.parse(tvLSGet(TV_LOCAL_MEMBERS_KEY)||"{}")||{}; }catch(e){}
  Object.keys(m).forEach(function(id){ if(id!==exceptId && m[id] && tvUnameNorm(m[id].username)===u) taken = true; });
  return taken;
}
function tvUnameSuggest(u, takenFn){
  var base = u.replace(/[^a-z0-9._-]/g, "").slice(0, 15).replace(/^[._-]+|[._-]+$/g, "");
  if(base.length<3) base = "miembro";
  var yy = String(new Date().getFullYear()).slice(2), out = [];
  [base+yy, base+".tv", base+"_"+(10+Math.floor(Math.random()*90)), base+(100+Math.floor(Math.random()*900)), "soy."+base].forEach(function(c){
    c = c.slice(0, 20);
    if(out.length<3 && !tvUnameError(c) && !takenFn(c) && out.indexOf(c)<0) out.push(c);
  });
  return out;
}
/* ¿Está libre este nombre de usuario? → {available, reason, message, mine, suggestions} */
function tvUsernameCheck(u){
  u = tvUnameNorm(u);
  var err = tvUnameError(u);
  if(err) return Promise.resolve({available:false, reason:"invalid", message:err, username:u});
  if(tvUnameNorm(tvAcct().username)===u) return Promise.resolve({available:true, mine:true, username:u});
  if(TV_API.active) return tvApiFetch("auth/username&u="+encodeURIComponent(u));
  var uid = myUid(), taken = function(c){ return tvLocalUnameTaken(c, uid); };
  if(taken(u)) return Promise.resolve({available:false, reason:"taken", message:"Ese nombre de usuario ya está en uso.", suggestions:tvUnameSuggest(u, taken), username:u});
  return Promise.resolve({available:true, username:u});
}
/* Guarda en la cuenta: nombre, apellidos y/o nombre de usuario. */
function tvAcctSave(patch){
  if(TV_API.active){
    return tvApiFetch("auth/profile", {body:patch}).then(function(j){ tvApiUserMerge(j.user); return j.user; });
  }
  if(TV_LOCAL.active && TV_LOCAL.user){
    var uid = TV_LOCAL.user.id, rec = {};
    if(patch.username!==undefined){
      var u = tvUnameNorm(patch.username), err = u ? tvUnameError(u) : "";
      if(err) return Promise.reject({error:"bad_username", message:err});
      if(u && tvLocalUnameTaken(u, uid)){
        var taken = function(c){ return tvLocalUnameTaken(c, uid); };
        return Promise.reject({error:"username_taken", message:"Ese nombre de usuario ya está en uso. Elige otro.", data:{suggestions:tvUnameSuggest(u, taken)}});
      }
      rec.username = u; if(/^acc-/.test(uid)) rec.user = u;
    }
    if(patch.name) rec.name = patch.name;
    if(patch.last!==undefined) rec.last = patch.last;
    tvLocalRecPatch(uid, rec);
    if(patch.name && state.me) state.me.name = patch.name;
    return Promise.resolve(tvAcct());
  }
  return Promise.resolve(null);
}
/* Validar el correo: se manda un código de 6 dígitos y, al escribirlo, queda registrada la
   aceptación de la Política de privacidad y tratamiento de datos (fecha, versión e IP). */
function tvVerifySend(){
  if(TV_API.active) return tvApiFetch("auth/verify/send", {body:{policy:true}});
  var uid = myUid(), a = tvAcct(), rec = tvLocalRecGet(uid) || {}, v = rec.verify || {};
  if(v.sentAt && Date.now()-v.sentAt < 55000) return Promise.reject({error:"too_soon", message:"Espera un momento antes de pedir otro código.", data:{retryIn:Math.ceil((60000-(Date.now()-v.sentAt))/1000)}});
  var code = String(100000 + Math.floor(Math.random()*900000));
  tvLocalRecPatch(uid, {verify:{code:code, exp:Date.now()+1800000, tries:0, sentAt:Date.now(), email:a.email}});
  return Promise.resolve({ok:true, sentTo:tvMaskEmail(a.email), expiresIn:1800, retryIn:60, demoCode:code});
}
function tvVerifyConfirm(code){
  code = String(code||"").replace(/\D/g, "");
  if(TV_API.active) return tvApiFetch("auth/verify/confirm", {body:{code:code}}).then(function(j){ tvApiUserMerge(j.user); return j; });
  var uid = myUid(), a = tvAcct(), rec = tvLocalRecGet(uid) || {}, v = rec.verify;
  if(!v || v.email!==a.email) return Promise.reject({error:"no_code", message:"Primero pide un código."});
  if(v.exp < Date.now()) return Promise.reject({error:"expired", message:"El código caducó. Pide uno nuevo."});
  if(v.tries >= 5) return Promise.reject({error:"too_many", message:"Demasiados intentos. Pide un código nuevo."});
  if(code!==v.code){
    v.tries++; tvLocalRecPatch(uid, {verify:v});
    var left = Math.max(0, 5-v.tries);
    return Promise.reject({error:"bad_code", message: left ? "El código no es correcto. Te quedan "+left+(left===1?" intento.":" intentos.") : "Demasiados intentos. Pide un código nuevo.", data:{left:left}});
  }
  var now = new Date().toISOString();
  tvLocalRecPatch(uid, {verify:null, emailVerifiedAt:now, emailVerifiedFor:a.email, policyAcceptedAt:now, policyVersion:TV_POLICY_VERSION});
  return Promise.resolve({ok:true});
}

/* Los 3 pasos para tener el perfil listo */
function tvProfileSteps(){
  var p = state.settings.profile, a = tvAcct();
  return [
    {id:"datos", label:"Tus datos", hint:"Escribe tu nombre y tus apellidos", done: !!(String(p.firstName||"").trim() && String(p.lastName||"").trim())},
    {id:"usuario", label:"Tu nombre de usuario", hint:"Elige uno que esté disponible", done: !!tvUnameNorm(a.username)},
    {id:"correo", label:"Valida tu correo", hint:"Con esto aceptas la política de datos", done: !!a.emailVerifiedAt}
  ];
}
/* Rellena lo que falte con los datos de la cuenta (nunca pisa lo que ya escribiste). */
function tvProfilePrefill(){
  var p = state.settings.profile, a = tvAcct(), ch = false;
  if(a.mode==="none") return;
  function fill(k, v){ if(v && !String(p[k]||"").trim()){ p[k] = v; ch = true; } }
  fill("firstName", a.name); fill("lastName", a.last); fill("phone", a.phone);
  /* Correo y usuario son los de la cuenta: aquí solo se reflejan. */
  if(a.email && (p.email!==a.email || p.accountEmail!==a.email)){ p.email = a.email; p.accountEmail = a.email; ch = true; }
  if(a.username && p.username!==a.username){ p.username = a.username; ch = true; }
  if(!p.timezone){ try{ var tz = Intl.DateTimeFormat().resolvedOptions().timeZone; if(tz){ p.timezone = tz; ch = true; } }catch(e){} }
  if(a.createdAt && (!p.accountCreatedAt || String(a.createdAt).slice(0,10) < p.accountCreatedAt)){ p.accountCreatedAt = String(a.createdAt).slice(0,10); ch = true; }
  if(ch && state.db) uDoc("config/settings").update({profile:p}).catch(function(){});
}

function profileDefaultAvatarHTML(p){
  return '<div class="tv-pf-avatar">'+esc((p.preferredName||p.firstName||"T").charAt(0).toUpperCase())+'</div>';
}
function tvProfileProgressHTML(){
  var steps = tvProfileSteps(), done = steps.filter(function(s){ return s.done; }).length;
  if(done===steps.length) return '';
  return '<div class="card tv-pprog" id="tv-pprog">'+
    '<div class="tv-pprog-head"><div><h2>Completa tu perfil</h2><p class="sub">'+done+' de '+steps.length+' pasos listos. Te toma un par de minutos.</p></div>'+
      '<span class="tv-pprog-ring" style="--p:'+Math.round(done/steps.length*100)+'" aria-hidden="true"><b>'+done+'/'+steps.length+'</b></span></div>'+
    '<ol class="tv-pprog-steps">'+steps.map(function(s, i){
      return '<li class="'+(s.done?'is-done':'')+'"><button type="button" data-pp-step="'+s.id+'"'+(s.done?' disabled':'')+'>'+
        '<span class="tv-pp-n">'+(s.done?iconSVG('check',13):(i+1))+'</span>'+
        '<span class="tv-pp-tx"><b>'+esc(s.label)+'</b><small>'+esc(s.done?'Listo':s.hint)+'</small></span>'+(s.done?'':iconSVG('chevronRight',16))+'</button></li>';
    }).join('')+'</ol>'+
  '</div>';
}
function tvAccountCardHTML(){
  var a = tvAcct(), p = state.settings.profile, ok = !!a.emailVerifiedAt;
  var uname = state.unameDraft!=null ? state.unameDraft : tvUnameNorm(a.username || p.username);
  return '<div class="card tv-acct" id="tv-acct">'+
    '<h2>Tu cuenta</h2><p class="sub">Tu correo para entrar y tu nombre de usuario en la comunidad.</p>'+
    '<div class="tv-acct-row">'+
      '<span class="tv-acct-ic">'+iconSVG('mail',17)+'</span>'+
      '<div class="tv-acct-main"><span class="tv-acct-label">Correo electrónico</span><b class="tv-acct-val">'+esc(a.email||'—')+'</b>'+
        (ok ? '<span class="tv-acct-st is-ok">'+iconSVG('check',13)+'<span>Validado el '+esc(tvFmtDate(a.emailVerifiedAt))+(a.policyAcceptedAt?' · Política de datos aceptada':'')+'</span></span>'
            : '<span class="tv-acct-st is-warn">'+iconSVG('alert',13)+'<span>Sin validar. Al validarlo aceptas la política de datos.</span></span>')+
      '</div>'+
      (ok ? '' : '<button type="button" class="btn primary tv-acct-btn" data-acct-verify>'+iconSVG('mail',14)+'<span>Validar correo</span></button>')+
    '</div>'+
    '<div class="tv-acct-row is-user">'+
      '<span class="tv-acct-ic">'+iconSVG('user',17)+'</span>'+
      '<div class="tv-acct-main"><label class="tv-acct-label" for="tv-uname">Nombre de usuario</label>'+
        '<div class="tv-uname"><span class="tv-uname-at" aria-hidden="true">@</span><input id="tv-uname" type="text" autocomplete="username" spellcheck="false" autocapitalize="none" maxlength="20" value="'+esc(uname)+'" placeholder="tu.nombre" aria-describedby="tv-uname-st"></div>'+
        '<span class="tv-uname-st" id="tv-uname-st" role="status" aria-live="polite">'+(uname && uname===tvUnameNorm(a.username) ? '<span>Es tu nombre de usuario actual.</span>' : (!uname ? '<span>De 3 a 20 caracteres: letras, números, punto o guion.</span>' : ''))+'</span>'+
      '</div>'+
      '<button type="button" class="btn tv-acct-btn" data-uname-save disabled>Guardar</button>'+
    '</div>'+
    '<div class="tv-acct-meta">'+
      '<span>Miembro desde <b>'+(p.accountCreatedAt ? esc(fmtDateLong(p.accountCreatedAt)) : '—')+'</b></span>'+
      '<span>Último acceso <b>'+(p.lastAccessAt ? esc(fmtDateLong(p.lastAccessAt)) : '—')+'</b></span>'+
    '</div>'+
  '</div>';
}
function tvProfileCardHTML(key, title, desc, fields){
  return '<div class="card config-card tv-pf-card" data-pf-card="'+key+'">'+
    '<div class="tv-pf-card-head"><div><h2>'+esc(title)+'</h2><p class="sub">'+esc(desc)+'</p></div><span class="tv-autosave" aria-live="polite"></span></div>'+
    '<div class="row wrap config-fields">'+fields.join('')+'</div>'+
  '</div>';
}
function tvPfText(label, key, p, type, ph){
  return configFieldHTML(label, '<input type="'+(type||'text')+'" data-cfg-p="'+key+'" value="'+esc(p[key])+'"'+(ph?' placeholder="'+esc(ph)+'"':'')+'>');
}
function tvPfArea(label, key, p, extraClass){
  return '<label class="field" style="flex:1 1 100%;">'+esc(label)+'<textarea'+(extraClass?' class="'+extraClass+'"':'')+' data-cfg-p="'+key+'" style="min-height:64px;">'+esc(p[key])+'</textarea></label>';
}
function configPerfilHTML(){
  var p = state.settings.profile;
  var nm = String(p.preferredName||p.firstName||"").trim();
  var photo = p.photoDataUrl ? '<img src="'+p.photoDataUrl+'" alt="Foto de perfil" class="tv-pf-photo">' : profileDefaultAvatarHTML(p);
  var html = tvProfileProgressHTML() + tvMembershipCardHTML() +
    '<div class="card tv-pf-id">'+
      '<div id="config-photo-preview">'+photo+'</div>'+
      '<div class="tv-pf-id-tx">'+
        '<div class="tv-pf-name">'+(nm ? esc(nm)+(p.lastName?' '+esc(p.lastName):'') : 'Tu nombre')+'</div>'+
        '<div class="sub">'+(p.jobTitle||p.profession ? esc(p.jobTitle||p.profession)+(p.company?' · '+esc(p.company):'') : 'Añade tu profesión más abajo')+'</div>'+
        '<div class="row wrap tv-pf-id-act">'+
          '<label class="btn ghost tv-pf-photo-btn">'+iconSVG('edit',13)+'<span>'+(p.photoDataUrl?'Cambiar foto':'Subir foto')+'</span><input type="file" accept="image/*" id="config-photo-input" hidden></label>'+
          (p.photoDataUrl ? '<button class="btn ghost danger" type="button" id="config-photo-remove">Quitar foto</button>' : '')+
          '<span class="tv-autosave" id="tv-photo-st" aria-live="polite"></span>'+
        '</div>'+
      '</div>'+
      '<p class="tv-pf-note">'+iconSVG('check',13)+'<span>Se guarda solo, a medida que escribes.</span></p>'+
    '</div>' + tvAccountCardHTML() + tvOnbProfileCardHTML();

  html += tvProfileCardHTML('personal', 'Información personal', 'Tus datos básicos. Solo los ves tú.', [
    tvPfText('Nombre', 'firstName', p),
    tvPfText('Apellidos', 'lastName', p),
    tvPfText('Nombre preferido', 'preferredName', p, 'text', 'Cómo quieres que te llamemos'),
    tvPfText('Fecha de nacimiento', 'birthDate', p, 'date'),
    tvPfText('Género (opcional)', 'gender', p),
    tvPfText('Teléfono', 'phone', p, 'tel', '+57 300 000 0000'),
    tvCountrySelectHTML(p),
    tvPfText('Ciudad', 'city', p),
    tvPfText('Dirección (opcional)', 'address', p),
    tvPfText('Zona horaria', 'timezone', p, 'text', 'America/Bogota')
  ]);
  html += tvProfileCardHTML('pro', 'Información profesional', 'Tu actividad profesional, si quieres incluirla.', [
    tvPfText('Profesión', 'profession', p),
    tvPfText('Cargo actual', 'jobTitle', p),
    tvPfText('Empresa', 'company', p),
    tvPfText('Sector profesional', 'industry', p),
    tvPfText('Página web', 'website', p, 'url', 'https://'),
    tvPfText('LinkedIn', 'linkedin', p, 'text', 'linkedin.com/in/...'),
    tvPfText('Otras redes profesionales', 'otherNetwork', p),
    tvPfArea('Biografía o descripción personal', 'bio', p)
  ]);
  html += tvProfileCardHTML('about', 'Sobre ti', 'Lo que te define más allá de lo profesional.', [
    tvPfText('Intereses', 'interests', p),
    tvPfText('Aficiones', 'hobbies', p),
    tvPfText('Frase o lema personal', 'motto', p),
    tvPfArea('Objetivos personales', 'personalGoals', p),
    tvPfArea('Objetivos profesionales', 'professionalGoals', p),
    tvPfArea('Descripción personal', 'personalDescription', p, 'sensitive-text')
  ]);
  return html;
}

/* ---- Guardado automático ---- */
var tvPfSave = {timer:0, dirty:{}, nameTimer:0};
function tvProfileWarn(k, v){
  v = String(v||"").trim(); if(!v) return "";
  if(k==="phone" && !/^[0-9+\-\s().]{6,24}$/.test(v)) return "El teléfono no parece válido.";
  if(k==="birthDate"){ var bd = parseISO(v); if(isNaN(bd.getTime()) || v>todayISO() || v<"1900-01-01") return "La fecha de nacimiento no es válida."; }
  if(k==="website" && !/^(https?:\/\/)?[^\s\/.]+\.[^\s]{2,}$/i.test(v)) return "La página web no parece válida.";
  return "";
}
function tvPfStatus(card, kind, msg){
  var st = card && card.querySelector ? card.querySelector('.tv-autosave') : card;
  if(!st) return;
  clearTimeout(st._t);
  st.className = 'tv-autosave is-'+kind;
  st.innerHTML = kind==="saving" ? '<span class="spinner sm"></span><span>Guardando…</span>' :
                 kind==="warn" ? iconSVG('alert',13)+'<span>'+esc(msg)+'</span>' :
                 iconSVG('check',13)+'<span>'+esc(msg||'Guardado')+'</span>';
  if(kind==="saved") st._t = setTimeout(function(){ st.classList.add('is-gone'); }, 2400);
}
function tvProfileQueue(el){
  var k = el.getAttribute('data-cfg-p');
  state.settings.profile[k] = el.value;   // si la pantalla se repinta, parte de lo último escrito
  state.settings._localUpdatedAt = Date.now();
  tvPfSave.dirty[k] = el;
  tvPfStatus(el.closest('.tv-pf-card'), 'saving');
  clearTimeout(tvPfSave.timer);
  tvPfSave.timer = setTimeout(tvProfileFlush, 650);
}
function tvProfileFlush(){
  clearTimeout(tvPfSave.timer);
  var dirty = tvPfSave.dirty; tvPfSave.dirty = {};
  var keys = Object.keys(dirty); if(!keys.length) return;
  var p = Object.assign({}, state.settings.profile), cards = [], warns = {}, nameChanged = false;
  keys.forEach(function(k){
    var el = dirty[k], v = String(el.value||"").trim(), w = tvProfileWarn(k, v);
    p[k] = v;
    el.classList.toggle('field-invalid', !!w);
    var card = el.closest ? el.closest('.tv-pf-card') : null;
    if(card && cards.indexOf(card)<0) cards.push(card);
    if(w && card) warns[cards.indexOf(card)] = w;
    if(k==="firstName" || k==="lastName") nameChanged = true;
  });
  saveSettingsSection('profile', p);
  cards.forEach(function(c, i){ if(document.body.contains(c)) tvPfStatus(c, warns[i] ? 'warn' : 'saved', warns[i] ? 'Guardado. '+warns[i] : 'Guardado'); });
  if(nameChanged) tvProfileNameSync();
  tvProfileRefreshHead();
}
/* El nombre y los apellidos también van a tu cuenta (los ve el equipo y la comunidad). */
function tvProfileNameSync(){
  clearTimeout(tvPfSave.nameTimer);
  tvPfSave.nameTimer = setTimeout(function(){
    var p = state.settings.profile, a = tvAcct(), first = String(p.firstName||"").trim(), last = String(p.lastName||"").trim();
    if(!first || (first===a.name && last===a.last)) return;
    tvAcctSave({name:first, last:last}).then(function(){ renderTopbar(); }, function(){});
  }, 900);
}
/* Nombre de la cabecera y pasos de progreso, sin repintar los campos */
function tvProfileRefreshHead(){
  var p = state.settings.profile, nm = String(p.preferredName||p.firstName||"").trim();
  var n = document.querySelector('.tv-pf-name'); if(n) n.textContent = nm ? nm+(p.lastName?' '+p.lastName:'') : 'Tu nombre';
  var pr = document.getElementById('tv-pprog');
  if(pr){ var h = tvProfileProgressHTML(); if(!h){ pr.classList.add('is-done-out'); setTimeout(function(){ if(pr.parentNode) pr.parentNode.removeChild(pr); }, 400); } else { pr.outerHTML = h; wireProfileProgress(); } }
}
function tvProfileGoStep(id){
  if(id==="correo"){ tvVerifyOpen(); return; }
  var target = id==="usuario" ? document.getElementById('tv-uname') : (function(){
    var f = document.querySelector('[data-cfg-p="firstName"]'), l = document.querySelector('[data-cfg-p="lastName"]');
    return (f && !f.value.trim()) ? f : (l || f);
  })();
  if(!target) return;
  var reduce = TV_MOTION && TV_MOTION.reduce;
  target.scrollIntoView({block:'center', behavior: reduce ? 'auto' : 'smooth'});
  setTimeout(function(){ try{ target.focus({preventScroll:true}); }catch(e){} }, reduce ? 0 : 380);
}
function wireProfileProgress(){
  $all('[data-pp-step]').forEach(function(b){ b.addEventListener('click', function(){ tvProfileGoStep(b.getAttribute('data-pp-step')); }); });
}
function wireAccountCard(){
  var vb = $('[data-acct-verify]'); if(vb) vb.addEventListener('click', tvVerifyOpen);
  var inp = $('#tv-uname'), st = $('#tv-uname-st'), btn = $('[data-uname-save]');
  if(!inp || !st || !btn) return;
  var seq = 0;
  function setSt(kind, msg, sugs){
    st.className = 'tv-uname-st'+(kind ? ' is-'+kind : '');
    st.innerHTML = (kind==='ok' ? iconSVG('check',13) : kind==='err' ? iconSVG('close',13) : kind==='wait' ? '<span class="spinner sm"></span>' : '')+'<span>'+esc(msg)+'</span>'+
      (sugs && sugs.length ? '<span class="tv-uname-sugs">Libres: '+sugs.map(function(s){ return '<button type="button" class="tv-uname-sug" data-uname-sug="'+esc(s)+'">@'+esc(s)+'</button>'; }).join('')+'</span>' : '');
  }
  var check = debounce(function(){
    var u = tvUnameNorm(inp.value), my = ++seq, cur = tvUnameNorm(tvAcct().username);
    btn.disabled = true;
    if(!u){ setSt('', 'De 3 a 20 caracteres: letras, números, punto o guion.'); return; }
    var err = tvUnameError(u);
    if(err){ setSt('err', err); return; }
    if(u===cur){ setSt('', 'Es tu nombre de usuario actual.'); return; }
    setSt('wait', 'Comprobando si está libre…');
    tvUsernameCheck(u).then(function(r){
      if(my!==seq) return;
      if(r.available){ setSt('ok', '@'+u+' está disponible.'); btn.disabled = false; }
      else if(r.reason==="taken") setSt('err', '@'+u+' ya está en uso.', r.suggestions);
      else setSt('err', r.message || 'Ese nombre no sirve.');
    }, function(e){ if(my===seq) setSt('err', (e && e.message) || 'No se pudo comprobar. Revisa tu conexión.'); });
  }, 320);
  function save(){
    var u = tvUnameNorm(inp.value);
    btn.disabled = true; btn.textContent = 'Guardando…';
    tvAcctSave({username:u}).then(function(){
      state.unameDraft = null;
      saveSettingsSection('profile', Object.assign({}, state.settings.profile, {username:u}));
      tvToast('Listo. Tu nombre de usuario es @'+u+'.', 'ok');
      renderConfig();
    }, function(e){
      btn.textContent = 'Guardar';
      setSt('err', (e && e.message) || 'No se pudo guardar.', e && e.data && e.data.suggestions);
    });
  }
  inp.addEventListener('input', function(){
    var clean = inp.value.toLowerCase().replace(/\s+/g, '').replace(/^@+/, '');
    if(clean!==inp.value){ var pos = Math.max(0, (inp.selectionStart||0) - (inp.value.length-clean.length)); inp.value = clean; try{ inp.setSelectionRange(pos, pos); }catch(e){} }
    state.unameDraft = inp.value;
    check();
  });
  inp.addEventListener('keydown', function(e){ if(e.key==="Enter"){ e.preventDefault(); if(!btn.disabled) save(); } });
  btn.addEventListener('click', save);
  st.addEventListener('click', function(e){
    var s = e.target.closest ? e.target.closest('[data-uname-sug]') : null; if(!s) return;
    inp.value = s.getAttribute('data-uname-sug'); state.unameDraft = inp.value; check(); inp.focus();
  });
  if(state.unameDraft!=null && tvUnameNorm(state.unameDraft)!==tvUnameNorm(tvAcct().username)) check();
}
function wireConfigPerfil(){
  var photoInput = $('#config-photo-input'), photoSt = $('#tv-photo-st');
  function savePhoto(dataUrl, msg){
    saveSettingsSection('profile', Object.assign({}, state.settings.profile, {photoDataUrl:dataUrl}));
    tvSyncAvatar(true);
    renderConfig(); renderTopbar();
    var st = $('#tv-photo-st'); if(st) tvPfStatus(st, 'saved', msg);
  }
  if(photoInput) photoInput.addEventListener('change', function(){
    var file = photoInput.files && photoInput.files[0];
    if(!file) return;
    if(photoSt) tvPfStatus(photoSt, 'saving');
    var reader = new FileReader();
    reader.onload = function(ev){
      var img = new Image();
      img.onload = function(){
        var size = 240, canvas = document.createElement('canvas');
        canvas.width = size; canvas.height = size;
        var ctx = canvas.getContext('2d'), side = Math.min(img.width, img.height);
        ctx.drawImage(img, (img.width-side)/2, (img.height-side)/2, side, side, 0, 0, size, size);
        savePhoto(canvas.toDataURL('image/jpeg', 0.82), 'Foto guardada');
      };
      img.onerror = function(){ if(photoSt) tvPfStatus(photoSt, 'warn', 'No se pudo leer esa imagen.'); };
      img.src = ev.target.result;
    };
    reader.readAsDataURL(file);
  });
  var removeBtn = $('#config-photo-remove');
  if(removeBtn) removeBtn.addEventListener('click', function(){ savePhoto("", 'Foto quitada'); });
  $all('[data-cfg-p]').forEach(function(el){
    el.addEventListener('input', function(){ tvProfileQueue(el); });
    el.addEventListener('change', function(){ tvProfileQueue(el); tvProfileFlush(); });
    el.addEventListener('blur', function(){ if(tvPfSave.dirty[el.getAttribute('data-cfg-p')]) tvProfileFlush(); });
  });
  wireProfileProgress();
  wireAccountCard();
}
window.addEventListener('pagehide', function(){ try{ tvProfileFlush(); }catch(e){} });

/* ---- Diálogo «Valida tu correo» ---- */
function tvVerifyOpen(){
  var a = tvAcct();
  if(!a.email){ tvToast('Tu cuenta no tiene correo.', 'err'); return; }
  if(a.emailVerifiedAt){ tvToast('Tu correo ya está validado.', 'ok'); return; }
  var site = esc(TV_SITE_URL);
  var card = tvModalOpen(
    '<div class="tv-verify" id="tv-verify">'+
      '<span class="tv-verify-ic">'+iconSVG('mail',24)+'</span>'+
      '<h2 id="tv-modal-title">Valida tu correo</h2>'+
      '<p class="sub tv-verify-lead">Te enviaremos un código de 6 dígitos a <b>'+esc(a.email)+'</b>.</p>'+
      '<div class="tv-verify-s1">'+
        '<label class="tv-verify-policy"><input type="checkbox" id="tv-verify-policy"><span>He leído y acepto la <a href="'+site+'#privacidad" target="_blank" rel="noopener">Política de privacidad y tratamiento de datos</a> y los <a href="'+site+'#terminos" target="_blank" rel="noopener">Términos y condiciones</a>.</span></label>'+
        '<p class="tv-verify-err" id="tv-verify-err1" role="alert"></p>'+
        '<button type="button" class="btn primary tv-verify-go" id="tv-verify-send" disabled>'+iconSVG('send',15)+'<span>Enviar código</span></button>'+
      '</div>'+
      '<div class="tv-verify-s2" hidden>'+
        '<label class="tv-verify-label" for="tv-verify-code">Escribe el código</label>'+
        '<input id="tv-verify-code" class="tv-verify-code" type="text" inputmode="numeric" autocomplete="one-time-code" maxlength="6" placeholder="000000" aria-describedby="tv-verify-err2">'+
        '<p class="tv-verify-demo" id="tv-verify-demo" hidden></p>'+
        '<p class="tv-verify-err" id="tv-verify-err2" role="alert"></p>'+
        '<button type="button" class="btn primary tv-verify-go" id="tv-verify-ok" disabled>'+iconSVG('check',15)+'<span>Validar</span></button>'+
        '<p class="tv-verify-foot">¿No te llegó? Mira en la carpeta de spam o <button type="button" class="tv-linkbtn" id="tv-verify-resend" disabled>pide otro código</button><span id="tv-verify-t"></span>.</p>'+
      '</div>'+
      '<div class="tv-verify-s3" hidden>'+
        '<p class="tv-verify-done">Gracias. Ya puedes recuperar tu contraseña con este correo y te avisaremos aquí de tu cuenta.</p>'+
        '<button type="button" class="btn primary tv-verify-go" data-tv-modal-close>Listo</button>'+
      '</div>'+
    '</div>', {onClose: function(){ clearInterval(tvVerifyOpen._timer); if(state.activeTab==="config" && state.configSection==="perfil" && !tvModalState.el) renderConfig(); }});
  var root = card.querySelector('#tv-verify'), pol = root.querySelector('#tv-verify-policy'), send = root.querySelector('#tv-verify-send');
  var codeIn = root.querySelector('#tv-verify-code'), okB = root.querySelector('#tv-verify-ok'), resend = root.querySelector('#tv-verify-resend'), tEl = root.querySelector('#tv-verify-t');
  var err1 = root.querySelector('#tv-verify-err1'), err2 = root.querySelector('#tv-verify-err2'), demo = root.querySelector('#tv-verify-demo'), lead = root.querySelector('.tv-verify-lead');
  function step(n){ ['s1','s2','s3'].forEach(function(s, i){ root.querySelector('.tv-verify-'+s).hidden = (i+1)!==n; }); root.setAttribute('data-step', n); }
  function timer(sec){
    clearInterval(tvVerifyOpen._timer);
    var left = Math.max(0, Math.round(sec||60)); resend.disabled = true;
    function tick(){ tEl.textContent = left>0 ? ' (en '+left+' s)' : ''; if(left<=0){ clearInterval(tvVerifyOpen._timer); resend.disabled = false; } left--; }
    tick(); tvVerifyOpen._timer = setInterval(tick, 1000);
  }
  function done(){
    var a2 = tvAcct();
    root.querySelector('.tv-verify-ic').innerHTML = iconSVG('check',26); root.classList.add('is-done');
    root.querySelector('#tv-modal-title').textContent = '¡Correo validado!';
    lead.innerHTML = 'Aceptaste la Política de privacidad y tratamiento de datos el '+esc(tvFmtDate(a2.policyAcceptedAt || new Date().toISOString()))+'.';
    step(3);
    tvToast('Correo validado. ¡Gracias!', 'ok');
    var b = root.querySelector('.tv-verify-s3 .btn'); setTimeout(function(){ try{ b.focus({preventScroll:true}); }catch(e){} }, 60);
  }
  function doSend(){
    err1.textContent = ''; err2.textContent = '';
    send.disabled = true; send.classList.add('is-busy');
    tvVerifySend().then(function(j){
      send.classList.remove('is-busy');
      if(j && j.already){ tvApiUserMerge(j.user); done(); return; }
      lead.innerHTML = 'Te enviamos un código a <b>'+esc(j.sentTo || tvMaskEmail(a.email))+'</b>. Caduca en 30 minutos.';
      if(j.demoCode){ demo.hidden = false; demo.innerHTML = 'Modo demostración (sin servidor de correo): tu código es <b>'+esc(j.demoCode)+'</b>.'; }
      step(2); timer(j.retryIn || 60);
      codeIn.value = ''; okB.disabled = true;
      setTimeout(function(){ try{ codeIn.focus({preventScroll:true}); }catch(e){} }, 60);
    }, function(e){
      send.classList.remove('is-busy'); send.disabled = !pol.checked;
      var code = e && (e.error || (e.data && e.data.error));
      if(code==="too_soon"){
        lead.innerHTML = 'Ya te enviamos un código hace un momento a <b>'+esc(tvMaskEmail(a.email))+'</b>. Revisa tu correo.';
        step(2); timer((e.data && e.data.retryIn) || 60);
        setTimeout(function(){ try{ codeIn.focus({preventScroll:true}); }catch(x){} }, 60);
        return;
      }
      var msg = (e && e.message) || 'No se pudo enviar el código.';
      if(root.getAttribute('data-step')==="2") err2.textContent = msg; else err1.textContent = msg;
    });
  }
  function doConfirm(){
    var v = codeIn.value.replace(/\D/g, '');
    if(v.length!==6) return;
    err2.textContent = ''; okB.disabled = true; okB.classList.add('is-busy'); codeIn.disabled = true;
    tvVerifyConfirm(v).then(function(){ okB.classList.remove('is-busy'); done(); }, function(e){
      okB.classList.remove('is-busy'); codeIn.disabled = false;
      err2.textContent = (e && e.message) || 'No se pudo validar el código.';
      codeIn.value = ''; codeIn.classList.remove('is-shake'); void codeIn.offsetWidth; codeIn.classList.add('is-shake');
      var code = e && (e.error || (e.data && e.data.error));
      if(code==="too_many" || code==="expired" || code==="no_code"){ clearInterval(tvVerifyOpen._timer); tEl.textContent = ''; resend.disabled = false; }
      try{ codeIn.focus({preventScroll:true}); }catch(x){}
    });
  }
  pol.addEventListener('change', function(){ send.disabled = !pol.checked; err1.textContent = ''; });
  send.addEventListener('click', function(){ if(!pol.checked){ err1.textContent = 'Para continuar, acepta la política de datos.'; return; } doSend(); });
  codeIn.addEventListener('input', function(){
    var v = codeIn.value.replace(/\D/g, '').slice(0, 6);
    if(v!==codeIn.value) codeIn.value = v;
    okB.disabled = v.length!==6; err2.textContent = '';
    if(v.length===6) doConfirm();    // al completar los 6 dígitos se valida solo
  });
  codeIn.addEventListener('keydown', function(e){ if(e.key==="Enter"){ e.preventDefault(); doConfirm(); } });
  okB.addEventListener('click', doConfirm);
  resend.addEventListener('click', function(){ if(!resend.disabled) doSend(); });
  step(1);
}

/* =========================== Bienvenida: configuración inicial en 5 pasos ===========================
   Primer acceso a la app: Perfil, Nutrición, Actividad física, Descanso y Crecimiento personal. Una
   pregunta (o un bloque) por pantalla, en orden, con el progreso a la vista, «Atrás» para cambiar y
   guardado automático en config/onboarding = {v, at, maxAt, answers, startedAt, updatedAt, completedAt}.
   Cada respuesta se lleva a donde se usa:
   - Nombre, apellidos, usuario y fecha de nacimiento → config/settings.profile y la cuenta.
   - Sexo, edad, altura, peso, frecuencia de entrenamiento y objetivo → config/nutritionProfile
     (calorías y macros de Nutrición, y el gasto de los entrenamientos).
   - Programa de nutrición → Nutrición → Planes lo marca como «Tu programa».
   - Días y minutos de entrenamiento, objetivos de nutrición, horas y horario de sueño y minutos de
     crecimiento → config/retoPersonal y sus retos diarios (si no tenías ya un reto personal propio).
   Al terminar: mensaje de bienvenida con el programa y la tarjeta «Tu programa de hoy» en Inicio. ---- */
var ONB_VERSION = 1;
var ONB_STEPS = [
  {id:"perfil", label:"Perfil", icon:"user", hint:"Quién eres y tus datos básicos"},
  {id:"nutricion", label:"Nutrición", icon:"utensils", hint:"Tu objetivo y tu programa"},
  {id:"actividad", label:"Actividad física", icon:"dumbbell", hint:"Cómo y cuánto quieres moverte"},
  {id:"descanso", label:"Descanso", icon:"moon", hint:"Cómo duermes hoy"},
  {id:"crecimiento", label:"Crecimiento personal", icon:"sparkles", hint:"El tiempo que quieres dedicarte"}
];
var ONB_SCREENS = [
  {id:"intro"},
  {id:"nombre", step:"perfil"},
  {id:"usuario", step:"perfil", skip:function(){ return tvAcct().mode==="none"; }},
  {id:"sobreti", step:"perfil"},
  {id:"medidas", step:"perfil"},
  {id:"objetivo", step:"nutricion"},
  {id:"programa", step:"nutricion"},
  {id:"tipo", step:"actividad"},
  {id:"semana", step:"actividad"},
  {id:"frecuencia", step:"actividad"},
  {id:"horas", step:"descanso"},
  {id:"horario", step:"descanso"},
  {id:"calidad", step:"descanso"},
  {id:"minutos", step:"crecimiento"},
  {id:"fin"}
];
var ONB_GOAL_DESC = {perder:"Comer un poco menos de lo que gastas, con mucha proteína.", mantener:"Comer lo que gastas y ganar en calidad.", ganar:"Comer algo más de lo que gastas y entrenar la fuerza."};
var ONB_TIPOS = [
  {id:"fuerza", label:"Fuerza y pesas", icon:"dumbbell"},
  {id:"cardio", label:"Cardio: correr, bici o nadar", icon:"activity"},
  {id:"hiit", label:"Intervalos de alta intensidad (HIIT)", icon:"bolt"},
  {id:"movilidad", label:"Yoga, pilates o movilidad", icon:"leaf"},
  {id:"caminar", label:"Caminar", icon:"compass"},
  {id:"deporte", label:"Deporte: fútbol, pádel, baile…", icon:"trophy"},
  {id:"ninguna", label:"Todavía ninguna", icon:"sparkles", only:true}
];
var ONB_FRECUENCIA = {sedentario:"Nunca o casi nunca", ligero:"De 1 a 3 días por semana", moderado:"De 3 a 5 días por semana", alto:"6 o 7 días por semana", muyalto:"Dos veces al día"};
var ONB_HORAS = [{v:5, l:"5 h o menos"}, {v:6, l:"6 h"}, {v:7, l:"7 h"}, {v:8, l:"8 h"}, {v:9, l:"9 h o más"}];
var ONB_CALIDAD = ["Muy mala", "Mala", "Regular", "Buena", "Muy buena"];
var ONB_CRECIMIENTO = [
  {v:20, l:"20 minutos", badge:"Mínimo recomendado", d:"Una práctica guiada, una reflexión breve y tu reto del día.", n:2,
    full:"Una práctica guiada, una reflexión breve y tu reto del día."},
  {v:30, l:"30 minutos", d:"Lo anterior y una lección de tu programa.", n:3,
    full:"Una práctica guiada, una reflexión, tu reto del día y una lección de tu programa."},
  {v:45, l:"45 minutos", d:"Añade un ejercicio de Tareas diarias.", n:4,
    full:"Práctica guiada, reflexión, reto del día, una lección y un ejercicio de Tareas diarias."},
  {v:60, l:"60 minutos o más", d:"Añade un taller o una meditación larga.", n:5,
    full:"Práctica guiada, reflexión, reto, lección, un ejercicio de Tareas diarias y un taller o una meditación larga."}
];

function onbDoc(){ return state.onboarding || {}; }
function onbAns(){ var d = state.onboarding = state.onboarding || {}; if(!d.answers || typeof d.answers!=="object") d.answers = {}; return d.answers; }
function onbDone(){ return !!onbDoc().completedAt; }
/* En pruebas automáticas no sale salvo que la prueba lo pida (igual que el aviso del perfil). */
function onbEnabled(){ return !(navigator.webdriver && !window.__tvOnboardingE2E); }
function onbEligible(){ return onbEnabled() && !!myUid() && tvAcct().mode!=="none" && !tvIsAdmin(); }
function onbLaterKey(){ return "thevalue_onb_later_"+(myUid()||""); }
function onbSnoozed(){ var t = +(tvLSGet(onbLaterKey())||0); return !!t && Date.now()-t < 20*3600*1000; }
function onbScreens(){ return ONB_SCREENS.filter(function(s){ return !s.skip || !s.skip(); }); }
function onbIdx(id){ var l = onbScreens(); for(var i=0; i<l.length; i++){ if(l[i].id===id) return i; } return -1; }
function onbStep(id){ return ONB_STEPS.filter(function(s){ return s.id===id; })[0] || null; }
function onbStepNum(id){ for(var i=0; i<ONB_STEPS.length; i++){ if(ONB_STEPS[i].id===id) return i+1; } return 0; }
function onbFirstOf(stepId){ var s = onbScreens().filter(function(x){ return x.step===stepId; })[0]; return s ? s.id : "intro"; }
function onbQScreens(){ return onbScreens().filter(function(s){ return !!s.step; }); }
function onbPct(id){
  if(id==="fin") return 100;
  var q = onbQScreens().map(function(s){ return s.id; }), i = q.indexOf(id);
  return i<0 ? 0 : Math.round(i/q.length*100);
}
function onbName(){
  var a = onbAns(), p = (state.settings && state.settings.profile) || {};
  return String(a.preferredName || a.firstName || p.preferredName || p.firstName || tvAcct().name || "").trim().split(/\s+/)[0];
}
function onbAge(bd){
  var m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(bd||"")); if(!m) return null;
  var now = new Date(), age = now.getFullYear()-(+m[1]);
  if(now.getMonth()+1 < +m[2] || (now.getMonth()+1===+m[2] && now.getDate() < +m[3])) age--;
  return age;
}
function onbNum(v){ var n = parseFloat(String(v==null?"":v).replace(',', '.')); return isFinite(n) ? n : null; }
function onbMin(t){ var m = /^(\d{1,2}):(\d{2})/.exec(String(t||"")); return m ? (+m[1])*60+(+m[2]) : null; }
function onbBedHours(a){
  var b = onbMin(a.acostarse), w = onbMin(a.despertar); if(b==null || w==null) return null;
  var d = w-b; if(d<=0) d += 1440; return Math.round(d/30)/2;
}
function onbHoursLabel(h){ return tvNum(h, 1)+' h'; }
/* Objetivo de sueño: lo recomendado para adultos (7 a 9 h), partiendo de lo que duermes hoy. */
function onbSleepTarget(a){ var h = +a.horas || 7; return Math.min(9, Math.max(7, h<7 ? h+1 : h)); }
function onbGrowth(v){ return ONB_CRECIMIENTO.filter(function(o){ return o.v===+v; })[0] || ONB_CRECIMIENTO[0]; }

/* Rellena con lo que ya sabemos (cuenta, perfil, Nutrición y reto personal), sin pisar respuestas. */
function onbPrefill(){
  var a = onbAns(), p = (state.settings && state.settings.profile) || {}, acct = tvAcct(), n = state.nutriProfile, r = state.retoPersonal || {};
  function def(k, v){ var cur = a[k]; if((cur===undefined || cur===null || cur==="") && v!==undefined && v!==null && v!=="") a[k] = v; }
  def("firstName", String(p.firstName || acct.name || "").trim());
  def("lastName", String(p.lastName || acct.last || "").trim());
  def("preferredName", String(p.preferredName || "").trim());
  def("username", tvUnameNorm(acct.username || p.username || ""));
  def("birthDate", p.birthDate || "");
  if(n){
    if(n.sex==="hombre" || n.sex==="mujer") def("sex", n.sex);
    def("height", n.height || ""); def("weight", n.weight || "");
    if(onbDoc().nutriPre){ if(TV_NGOALS[n.goal]) def("goal", n.goal); if(TV_ACTIVITY[n.activity]) def("frecuencia", n.activity); }
  }
  if(r.ejercicio){ def("dias", r.ejercicio.dias); def("minutos", r.ejercicio.minutos); }
  if(r.nutricion && (r.nutricion.objetivos||[]).length && !a.nutriExtras) a.nutriExtras = r.nutricion.objetivos.slice();
  if(r.sueno && r.sueno.activo){ def("acostarse", r.sueno.horaDormir); def("despertar", r.sueno.horaDespertar); }
  if(r.crecimiento && ONB_CRECIMIENTO.some(function(o){ return o.v===r.crecimiento.minutos; })) def("crecimiento", r.crecimiento.minutos);
}

/* ---- Programa de nutrición: los planes de Nutrición → Planes, con uno recomendado ---- */
function onbPlanRecommended(a){
  var s = a.sex, g = a.goal;
  if(s==="hombre" && g==="perder") return "h-perder";
  if(s==="hombre" && g==="ganar") return "h-ganar";
  if(s==="mujer" && g==="perder") return "m-perder";
  if(s==="mujer" && g==="mantener") return "m-tonificar";
  return "mediterraneo";
}
function onbPlanOptions(a){
  var rec = onbPlanRecommended(a), ids = [rec];
  ["mediterraneo", "vegetariano"].forEach(function(id){ if(ids.indexOf(id)<0) ids.push(id); });
  if(a.programa && a.programa!=="propia" && ids.indexOf(a.programa)<0) ids.push(a.programa);
  return ids.map(function(id){ return TV_DIET_PLANS.filter(function(p){ return p.id===id; })[0]; }).filter(Boolean);
}
function onbProgramLabel(id){
  if(id==="propia") return "Mi propia dieta";
  var pl = TV_DIET_PLANS.filter(function(p){ return p.id===id; })[0];
  return pl ? pl.name : "";
}
/* ---- Rutina para empezar: tipo de actividad, objetivo, minutos, sexo y nivel ---- */
function onbRoutinePick(a){
  a = a || onbAns();
  var want = {};
  (a.tipos||[]).forEach(function(t){
    ({fuerza:["fuerza","musculo","tonificar"], hiit:["quemar"], cardio:["quemar"], movilidad:["movilidad"], caminar:["movilidad","tonificar"], deporte:["tonificar","quemar"], ninguna:["movilidad","tonificar"]}[t]||[]).forEach(function(g){ want[g] = 1; });
  });
  var goal = {perder:"quemar", ganar:"musculo", mantener:"tonificar"}[a.goal], easy = !a.frecuencia || a.frecuencia==="sedentario" || a.frecuencia==="ligero";
  var mins = +a.minutos || 30, sex = (a.sex==="hombre" || a.sex==="mujer") ? a.sex : "";
  var list = TV_ROUTINES.filter(function(r){ return !sex || r.for===sex || r.for==="todos"; });
  function score(r){
    return (want[r.goal] ? 4 : 0) + (r.goal===goal ? 2 : 0) + (easy ? (r.level==="Principiante" ? 3 : (r.level==="Avanzado" ? -4 : 0)) : (r.level==="Avanzado" ? 0 : 1)) - Math.abs(r.minutes-mins)/15;
  }
  return list.slice().sort(function(x, y){ return score(y)-score(x); })[0] || null;
}

/* ---- Guardado automático ---- */
function onbPersist(){
  var d = state.onboarding; if(!d || !myUid()) return;
  d.v = ONB_VERSION; d.updatedAt = nowISO();
  state.onboardingLocalAt = Date.now();
  if(state.db) uDoc("config/onboarding").set(JSON.parse(JSON.stringify(d))).catch(function(e){ console.error("onboarding write failed", e); });
  var s = document.querySelector('.onb-saved');
  if(s){ s.innerHTML = iconSVG('check',13)+'<span>Guardado</span>'; s.classList.add('is-on'); clearTimeout(onbPersist.t); onbPersist.t = setTimeout(function(){ s.classList.remove('is-on'); }, 1600); }
}
var onbPersistSoon = debounce(onbPersist, 450);

/* ---- Llevar cada respuesta a su sitio ---- */
function onbApplyProfile(a){
  var p = Object.assign({}, state.settings.profile), ch = false;
  ["firstName", "lastName", "preferredName", "birthDate"].forEach(function(k){
    var v = String(a[k]||"").trim();
    if(v && p[k]!==v){ p[k] = v; ch = true; }
  });
  if(ch){ saveSettingsSection("profile", p); tvProfileNameSync(); }
}
function onbApplyNutri(a){
  var cur = state.nutriProfile || {}, v = Object.assign({sex:"", age:"", height:"", weight:"", activity:"moderado", goal:"mantener"}, cur);
  if(a.sex==="hombre" || a.sex==="mujer") v.sex = a.sex;
  var age = onbAge(a.birthDate); if(age!=null && age>=18 && age<=100) v.age = age;
  var h = onbNum(a.height), w = onbNum(a.weight);
  if(h && h>=120 && h<=230) v.height = Math.round(h);
  if(w && w>=35 && w<=250) v.weight = Math.round(w*10)/10;
  if(TV_ACTIVITY[a.frecuencia]) v.activity = a.frecuencia;
  if(TV_NGOALS[a.goal]) v.goal = a.goal;
  if(JSON.stringify(v)===JSON.stringify(Object.assign({sex:"", age:"", height:"", weight:"", activity:"moderado", goal:"mantener"}, cur)) && state.nutriProfile) return;
  state.nutriProfile = v; state.nutriProfileLocalAt = Date.now();
  if(state.db) uDoc("config/nutritionProfile").set(v).catch(function(e){ console.error("nutritionProfile write failed", e); });
}
function onbRetoDraft(a){
  var q = +a.calidad || 3;
  return {
    source:"bienvenida",
    crecimiento:{minutos: +a.crecimiento || 20},
    ejercicio:{dias: +a.dias || 3, minutos: +a.minutos || 30},
    nutricion:{activo:true, objetivos:(a.nutriExtras||[]).slice()},
    sueno:{activo:true, horasObjetivo:onbSleepTarget(a), horaDormir:a.acostarse || "23:00", horaDespertar:a.despertar || "07:00", habitos: q<=3 ? ["horario", "pantallas"] : ["horario"]}
  };
}
/* El reto personal se crea con la bienvenida solo si no tenías uno hecho por ti en Retos. */
function onbRetoIsMine(){ var r = state.retoPersonal; return !!(r && r.createdAt && r.source!=="bienvenida"); }
function onbApplyReto(a, tries){
  if(onbRetoIsMine()) return;
  tries = tries || 0;
  if(typeof gamLoaded==="function" && !gamLoaded()){
    if(tries<24) setTimeout(function(){ onbApplyReto(a, tries+1); }, 500);
    return;
  }
  /* Solo guarda tus respuestas: los retos los crea el plan de Retos a partir de tu compromiso. */
  try{ retoPersonalPersist(Object.assign(onbRetoDraft(a), {generatedIds:[], createdAt:nowISO()})); }catch(e){ console.error("retoPersonal from onboarding failed", e); }
}

/* ---- Pantallas ---- */
function onbOpt(type, name, value, checked, label, opts){
  opts = opts || {};
  return '<label class="onb-opt'+(checked?' is-on':'')+(opts.cls?' '+opts.cls:'')+'">'+
    '<input type="'+type+'" name="'+name+'" value="'+esc(value)+'"'+(checked?' checked':'')+(opts.attr||'')+'>'+
    (opts.icon ? '<span class="onb-opt-ic" aria-hidden="true">'+iconSVG(opts.icon,18)+'</span>' : '')+
    '<span class="onb-opt-t"><b>'+esc(label)+(opts.badge ? ' <em class="onb-badge">'+esc(opts.badge)+'</em>' : '')+'</b>'+(opts.desc ? '<small>'+esc(opts.desc)+'</small>' : '')+'</span>'+
    (opts.aside ? '<span class="onb-opt-aside">'+esc(opts.aside)+'</span>' : '')+
    '<span class="onb-opt-check" aria-hidden="true">'+iconSVG('check',13)+'</span>'+
  '</label>';
}
function onbChip(name, value, checked, label, attr){
  return '<label class="onb-chip'+(checked?' is-on':'')+'"><input type="radio" name="'+name+'" value="'+esc(value)+'"'+(checked?' checked':'')+(attr||'')+'><span>'+esc(label)+'</span></label>';
}
function onbField(label, inner, hint){
  return '<label class="onb-field"><span class="onb-field-l">'+label+'</span>'+inner+(hint ? '<small class="onb-field-h">'+hint+'</small>' : '')+'</label>';
}
var ONB_DEF = {
  intro: {
    title: function(){ var n = onbName(); return n ? 'Hola, '+n+'. Empecemos por conocerte' : 'Te damos la bienvenida a The Value'; },
    sub: function(){ return 'Te haremos unas preguntas sobre ti, tus hábitos, tus objetivos y el tiempo que tienes. Con tus respuestas armamos un programa diario a tu medida: personal y realista.'; },
    body: function(){
      return '<blockquote class="onb-quote">Crecer no es solo trabajar la mente. También es cuidar tu cuerpo, cómo te alimentas y cómo descansas. Por eso empezamos por todo a la vez.</blockquote>'+
        '<ol class="onb-intro-steps">'+ONB_STEPS.map(function(s, i){ return '<li><span class="onb-intro-n">'+(i+1)+'</span><span><b>'+esc(s.label)+'</b><small>'+esc(s.hint)+'</small></span></li>'; }).join('')+'</ol>'+
        '<ul class="onb-meta"><li>'+iconSVG('clock',15)+'<span>Unos 3 minutos</span></li><li>'+iconSVG('layers',15)+'<span>Una pregunta cada vez</span></li><li>'+iconSVG('check',15)+'<span>Se guarda solo: puedes seguir después</span></li></ul>';
    },
    next: "Empezar"
  },
  nombre: {
    title: function(){ return 'Primero, queremos conocerte'; },
    sub: function(){ return 'Completa tu perfil personal para adaptar la experiencia a ti. ¿Cómo te llamas?'; },
    body: function(a){
      return '<div class="onb-grid2">'+
          onbField('Nombre', '<input type="text" data-onb-k="firstName" autocomplete="given-name" maxlength="60" value="'+esc(a.firstName||'')+'">')+
          onbField('Apellidos', '<input type="text" data-onb-k="lastName" autocomplete="family-name" maxlength="80" value="'+esc(a.lastName||'')+'">')+
        '</div>'+
        onbField('¿Cómo quieres que te llamemos? <i>Opcional</i>', '<input type="text" data-onb-k="preferredName" autocomplete="nickname" maxlength="40" placeholder="Por ejemplo, Dani" value="'+esc(a.preferredName||'')+'">');
    },
    validate: function(a){
      if(!String(a.firstName||"").trim()) return {msg:"Escribe tu nombre.", k:"firstName"};
      if(!String(a.lastName||"").trim()) return {msg:"Escribe tus apellidos.", k:"lastName"};
      return null;
    },
    apply: function(a){ onbApplyProfile(a); }
  },
  usuario: {
    title: function(){ return 'Elige tu nombre de usuario'; },
    sub: function(){ return 'Es tu nombre en la comunidad de The Value. Puedes cambiarlo después.'; },
    body: function(a){
      return onbField('Nombre de usuario', '<span class="onb-at"><span aria-hidden="true">@</span><input type="text" data-onb-k="username" data-onb-uname autocomplete="username" autocapitalize="none" spellcheck="false" maxlength="20" value="'+esc(a.username||'')+'"></span>')+
        '<p class="tv-uname-st" id="onb-uname-st" aria-live="polite"></p>';
    },
    validate: function(a){
      var u = tvUnameNorm(a.username), err = tvUnameError(u);
      return err ? {msg:err, k:"username"} : null;
    },
    apply: function(a){
      var u = tvUnameNorm(a.username);
      if(u===tvUnameNorm(tvAcct().username)) return null;
      return tvAcctSave({username:u}).then(function(){
        saveSettingsSection("profile", Object.assign({}, state.settings.profile, {username:u}));
      }, function(e){
        var sugs = e && e.data && e.data.suggestions;
        return Promise.reject({msg:(e && e.message) || "No se pudo guardar. Prueba otro nombre.", k:"username", sugs:sugs});
      });
    }
  },
  sobreti: {
    title: function(){ return 'Cuéntanos un poco sobre ti'; },
    sub: function(){ return 'Lo usamos para calcular la energía que necesitas cada día.'; },
    body: function(a){
      var max = todayISO();
      return onbField('Fecha de nacimiento', '<input type="date" data-onb-k="birthDate" max="'+max+'" min="1910-01-01" value="'+esc(a.birthDate||'')+'">')+
        '<fieldset class="onb-set"><legend>Sexo</legend><div class="onb-chips">'+
          onbChip('onb-sex', 'mujer', a.sex==="mujer", 'Mujer', ' data-onb-k="sex"')+
          onbChip('onb-sex', 'hombre', a.sex==="hombre", 'Hombre', ' data-onb-k="sex"')+
          onbChip('onb-sex', 'nd', a.sex==="nd", 'Prefiero no decirlo', ' data-onb-k="sex"')+
        '</div></fieldset>'+
        '<fieldset class="onb-set"><legend>¿Dónde vives?</legend><div class="onb-chips">'+
          onbChip('onb-country', 'CO', (a.country||tvCountry())==="CO", 'Colombia', ' data-onb-k="country"')+
          onbChip('onb-country', 'ES', (a.country||tvCountry())==="ES", 'España', ' data-onb-k="country"')+
        '</div><small class="onb-field-h">Así te mostramos los alimentos de tu país.</small></fieldset>';
    },
    validate: function(a){
      var age = onbAge(a.birthDate);
      if(!a.birthDate) return {msg:"Escribe tu fecha de nacimiento.", k:"birthDate"};
      if(age==null || age<0 || age>110 || a.birthDate>todayISO()) return {msg:"Revisa la fecha de nacimiento.", k:"birthDate"};
      if(!a.sex) return {msg:"Elige una opción en «Sexo».", k:"sex"};
      return null;
    },
    apply: function(a){ onbApplyProfile(a); onbApplyNutri(a); tvCountrySet(a.country==='CO' || a.country==='ES' ? a.country : tvCountry()); }
  },
  medidas: {
    title: function(){ return 'Tu altura y tu peso'; },
    sub: function(){ return 'Solo para calcular tus calorías y lo que gastas al entrenar. Nadie más lo ve. Si prefieres, déjalo en blanco.'; },
    body: function(a){
      return '<div class="onb-grid2">'+
        onbField('Altura', '<span class="onb-unit"><input type="text" inputmode="numeric" data-onb-k="height" maxlength="3" placeholder="170" value="'+esc(a.height||'')+'"><span>cm</span></span>')+
        onbField('Peso', '<span class="onb-unit"><input type="text" inputmode="decimal" data-onb-k="weight" maxlength="5" placeholder="68" value="'+esc(a.weight||'')+'"><span>kg</span></span>')+
      '</div>';
    },
    validate: function(a){
      var h = onbNum(a.height), w = onbNum(a.weight);
      if(String(a.height||"").trim() && !(h>=120 && h<=230)) return {msg:"La altura va en centímetros, entre 120 y 230.", k:"height"};
      if(String(a.weight||"").trim() && !(w>=35 && w<=250)) return {msg:"El peso va en kilos, entre 35 y 250.", k:"weight"};
      return null;
    },
    apply: function(a){ onbApplyNutri(a); }
  },
  objetivo: {
    title: function(){ return '¿Cómo quieres alimentar tu cuerpo?'; },
    sub: function(){ return 'Selecciona tu programa de nutrición y define tus objetivos nutricionales. Primero, ¿qué quieres conseguir?'; },
    body: function(a){
      var ex = a.nutriExtras || [];
      return '<div class="onb-opts" role="radiogroup" aria-label="Objetivo principal">'+Object.keys(TV_NGOALS).map(function(k){
          return onbOpt('radio', 'onb-goal', k, a.goal===k, TV_NGOALS[k].l, {desc:ONB_GOAL_DESC[k], icon:{perder:"flame", mantener:"target", ganar:"dumbbell"}[k], attr:' data-onb-k="goal"'});
        }).join('')+'</div>'+
        '<fieldset class="onb-set"><legend>¿Qué más quieres mejorar? <i>Opcional</i></legend><div class="onb-checks">'+
          RETO_PERSONAL_NUTRICION_OBJETIVOS.map(function(o){ return onbOpt('checkbox', 'onb-nx', o.id, ex.indexOf(o.id)>=0, o.label, {cls:'is-compact', attr:' data-onb-multi="nutriExtras"'}); }).join('')+
        '</div></fieldset>';
    },
    validate: function(a){ return a.goal ? null : {msg:"Elige tu objetivo principal.", k:"goal"}; },
    apply: function(a){ onbApplyNutri(a); }
  },
  programa: {
    title: function(){ return 'Elige tu programa de nutrición'; },
    sub: function(){ return 'Te recomendamos uno según tu objetivo. Lo tendrás en Nutrición → Planes y puedes cambiarlo cuando quieras.'; },
    body: function(a){
      var rec = onbPlanRecommended(a);
      return '<div class="onb-opts" role="radiogroup" aria-label="Programa de nutrición">'+onbPlanOptions(a).map(function(pl){
          var kc = Math.round(tvPlanTotals(pl).kcal/10)*10;
          return onbOpt('radio', 'onb-prog', pl.id, a.programa===pl.id, pl.name, {desc:pl.desc, icon:"utensils", badge: pl.id===rec ? 'Recomendado para ti' : '', aside:'≈ '+kc+' kcal', attr:' data-onb-k="programa"'});
        }).join('')+
        onbOpt('radio', 'onb-prog', 'propia', a.programa==="propia", 'Crear mi propia dieta', {desc:'Con tus alimentos. Calculamos las calorías y los macros por ti.', icon:"edit", attr:' data-onb-k="programa"'})+
      '</div>';
    },
    validate: function(a){ return a.programa ? null : {msg:"Elige un programa.", k:"programa"}; }
  },
  tipo: {
    title: function(){ return '¿Cómo quieres trabajar tu cuerpo?'; },
    sub: function(){ return '¿Qué tipo de actividad física te gustaría hacer? Puedes elegir varias.'; },
    body: function(a){
      var t = a.tipos || [];
      return '<div class="onb-checks is-2col">'+ONB_TIPOS.map(function(o){
        return onbOpt('checkbox', 'onb-tipo', o.id, t.indexOf(o.id)>=0, o.label, {icon:o.icon, cls:'is-compact', attr:' data-onb-multi="tipos"'+(o.only?' data-onb-only':'')});
      }).join('')+'</div>';
    },
    validate: function(a){ return (a.tipos||[]).length ? null : {msg:"Elige al menos una opción.", k:"tipos"}; }
  },
  semana: {
    title: function(){ return '¿Cuántos días a la semana quieres entrenar?'; },
    sub: function(){ return 'Elige algo que puedas cumplir. Es mejor empezar con poco y sostenerlo.'; },
    body: function(a){
      if(!a.dias) a.dias = 3;
      if(!a.minutos) a.minutos = 30;
      return '<fieldset class="onb-set is-first"><legend>Días por semana</legend><div class="onb-chips is-days">'+[1,2,3,4,5,6,7].map(function(n){ return onbChip('onb-dias', n, +a.dias===n, String(n), ' data-onb-k="dias" data-onb-int'); }).join('')+'</div>'+
          '<small class="onb-set-h">Para empezar te recomendamos 3.</small></fieldset>'+
        '<fieldset class="onb-set"><legend>¿Cuánto tiempo por sesión?</legend><div class="onb-chips">'+[15,20,30,45,60].map(function(n){ return onbChip('onb-min', n, +a.minutos===n, n+' min', ' data-onb-k="minutos" data-onb-int'); }).join('')+'</div></fieldset>';
    },
    validate: function(a){
      if(!(+a.dias>=1 && +a.dias<=7)) return {msg:"Elige cuántos días a la semana.", k:"dias"};
      if(!(+a.minutos>0)) return {msg:"Elige cuánto tiempo por sesión.", k:"minutos"};
      return null;
    }
  },
  frecuencia: {
    title: function(){ return '¿Con qué frecuencia entrenas ahora?'; },
    sub: function(){ return 'Es tu punto de partida. Nos sirve para calcular la energía que gastas.'; },
    body: function(a){
      return '<div class="onb-opts" role="radiogroup" aria-label="Frecuencia de entrenamiento">'+Object.keys(ONB_FRECUENCIA).map(function(k){
        return onbOpt('radio', 'onb-frec', k, a.frecuencia===k, ONB_FRECUENCIA[k], {cls:'is-compact', attr:' data-onb-k="frecuencia"'});
      }).join('')+'</div>';
    },
    validate: function(a){ return a.frecuencia ? null : {msg:"Elige una opción.", k:"frecuencia"}; },
    apply: function(a){ onbApplyNutri(a); }
  },
  horas: {
    title: function(){ return '¿Cómo estás cuidando tu descanso?'; },
    sub: function(){ return '¿Cuántas horas duermes habitualmente?'; },
    body: function(a){
      return '<div class="onb-chips is-hours" role="radiogroup" aria-label="Horas que duermes">'+ONB_HORAS.map(function(o){ return onbChip('onb-horas', o.v, +a.horas===o.v, o.l, ' data-onb-k="horas" data-onb-int'); }).join('')+'</div>'+
        '<p class="onb-note">'+iconSVG('info',14)+'<span>A la mayoría de los adultos les sientan bien entre 7 y 9 horas.</span></p>';
    },
    validate: function(a){ return a.horas ? null : {msg:"Elige cuántas horas duermes.", k:"horas"}; }
  },
  horario: {
    title: function(){ return '¿A qué hora te acuestas y te despiertas?'; },
    sub: function(){ return 'Piensa en un día normal, aunque no siempre sea igual.'; },
    body: function(a){
      if(!a.acostarse) a.acostarse = "23:00";
      if(!a.despertar) a.despertar = "07:00";
      var h = onbBedHours(a);
      return '<div class="onb-grid2">'+
          onbField('Me acuesto a las', '<input type="time" data-onb-k="acostarse" value="'+esc(a.acostarse)+'">')+
          onbField('Me despierto a las', '<input type="time" data-onb-k="despertar" value="'+esc(a.despertar)+'">')+
        '</div>'+
        '<p class="onb-note" id="onb-bed">'+iconSVG('moon',14)+'<span>'+(h!=null ? 'Pasas unas <b>'+onbHoursLabel(h)+'</b> en la cama.' : '')+'</span></p>';
    },
    validate: function(a){
      if(onbMin(a.acostarse)==null) return {msg:"Escribe a qué hora te acuestas.", k:"acostarse"};
      if(onbMin(a.despertar)==null) return {msg:"Escribe a qué hora te despiertas.", k:"despertar"};
      return null;
    }
  },
  calidad: {
    title: function(){ return '¿Cómo es la calidad de tu sueño?'; },
    sub: function(){ return 'Piensa en el último mes: ¿te despiertas descansado?'; },
    body: function(a){
      return '<div class="onb-scale" role="radiogroup" aria-label="Calidad del sueño">'+ONB_CALIDAD.map(function(l, i){
        var v = i+1, on = +a.calidad===v;
        return '<label class="onb-scale-i'+(on?' is-on':'')+'"><input type="radio" name="onb-cal" value="'+v+'"'+(on?' checked':'')+' data-onb-k="calidad" data-onb-int><span class="onb-scale-dot" aria-hidden="true">'+v+'</span><span class="onb-scale-l">'+esc(l)+'</span></label>';
      }).join('')+'</div>';
    },
    validate: function(a){ return a.calidad ? null : {msg:"Elige cómo duermes.", k:"calidad"}; }
  },
  minutos: {
    title: function(){ return '¿Cuánto tiempo quieres dedicarte cada día?'; },
    sub: function(){ return 'El mínimo recomendado son 20 minutos. Con esto adaptamos tus ejercicios, meditaciones, reflexiones y retos diarios.'; },
    body: function(a){
      return '<div class="onb-opts is-2col" role="radiogroup" aria-label="Minutos al día">'+ONB_CRECIMIENTO.map(function(o){
        return onbOpt('radio', 'onb-grow', o.v, +a.crecimiento===o.v, o.l, {desc:o.d, badge:o.badge, icon:"clock", attr:' data-onb-k="crecimiento" data-onb-int'});
      }).join('')+'</div>';
    },
    validate: function(a){ return a.crecimiento ? null : {msg:"Elige cuánto tiempo al día.", k:"crecimiento"}; },
    next: "Ver mi programa"
  },
  fin: {
    title: function(){ var n = onbName(); return n ? n+', tu programa está listo' : 'Tu programa está listo'; },
    sub: function(){ return 'Este es tu punto de partida. Lo hicimos con tus respuestas para que puedas cumplirlo desde hoy.'; },
    body: function(a){
      var g = onbGrowth(a.crecimiento), t = tvNutriTargets(), rt = onbRoutinePick(a), canRt = rt && tvPlanKeyAllowed("cuerpo/ejercicios");
      var bed = onbBedHours(a), target = onbSleepTarget(a), q = +a.calidad || 3;
      var sleepTip = q<=2 ? 'Empieza por acostarte siempre a la misma hora y deja las pantallas la última media hora.' :
        (bed!=null && bed<target ? 'Para llegar, prueba a acostarte media hora antes.' : 'Mantén el horario también el fin de semana.');
      function tile(step, icon, label, big, detail){
        return '<div class="onb-fin-tile"><div class="onb-fin-top"><span class="onb-fin-ic" aria-hidden="true">'+iconSVG(icon,17)+'</span><span class="onb-fin-l">'+esc(label)+'</span>'+
          '<button type="button" class="onb-fin-edit" data-onb-goto="'+onbFirstOf(step)+'">Cambiar<span class="tv-sr"> '+esc(label.toLowerCase())+'</span></button></div>'+
          '<b class="onb-fin-big">'+big+'</b><p>'+detail+'</p></div>';
      }
      var mine = onbRetoIsMine();
      return '<div class="onb-fin">'+
          tile("crecimiento", "sparkles", "Crecimiento personal", g.v+' min al día', esc(g.full))+
          tile("actividad", "dumbbell", "Actividad física", (+a.dias||3)+' '+((+a.dias||3)===1?'día':'días')+' por semana', esc((+a.minutos||30)+' minutos cada vez.')+(canRt ? ' Para empezar: «'+esc(rt.name)+'».' : ''))+
          tile("nutricion", "utensils", "Nutrición", t ? t.kcal+' kcal al día' : esc(TV_NGOALS[a.goal] ? TV_NGOALS[a.goal].l : 'Tu programa'),
            (t ? esc(t.p+' g de proteína. ') : '')+'Programa: '+esc(onbProgramLabel(a.programa)||'—')+'.'+(t ? '' : ' Para ver tus calorías, añade tu altura y tu peso.'))+
          tile("descanso", "moon", "Descanso", 'Dormir '+onbHoursLabel(target), esc('De '+(a.acostarse||'23:00')+' a '+(a.despertar||'07:00')+'. '+sleepTip))+
        '</div>'+
        '<p class="onb-note">'+iconSVG('flag',14)+'<span>'+(mine ? 'Tu reto personal se queda como lo tenías. Puedes ajustarlo en Retos.' : 'Con estas metas creamos tus retos diarios. Puedes cambiar tus respuestas cuando quieras en Mi perfil.')+'</span></p>';
    },
    next: "Ir a mi panel"
  }
};

