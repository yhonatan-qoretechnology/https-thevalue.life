/* ================= Lecciones de los cursos (ICP): diagramación =================
   Los 10 cursos (creencias, perdón, mapa de vida, valores, capacidades, emociones, propósito,
   gratitud, abundancia y visualización) pintan cada lección como una columna de tarjetas.
   Este bloque solo ordena la vista: marca cada tarjeta por su papel (introducción, temas,
   ejercicio, reflexión, tarea, evaluación, cierre), separa el número de cada tema y añade un
   índice «En esta lección» con el progreso. No cambia el contenido ni los datos del curso.
   Se aplica justo después de cada pintado (MutationObserver), antes de que el navegador
   dibuje, así que no hay saltos. */
var TV_LES_PRE = ['icr','ipd','imv','ivl','icf','iem','ipp','igr','iab','ivz'];
var TV_LES_SECS = [
  {k:'antes',      re:/^antes de empezar/i,              n:'Antes de empezar',  ic:'compass'},
  {k:'intro',      re:/^introducci/i,                    n:'Introducción',      ic:'bookOpen'},
  {k:'temas',      re:/^lo que aprender/i,               n:'Temas',             ic:'layers'},
  {k:'ejercicio',  re:/^ejercicio/i,                     n:'Ejercicio',         ic:'edit'},
  {k:'reflexion',  re:/^(preguntas|reflexi)/i,           n:'Reflexión',         ic:'message'},
  {k:'tarea',      re:/^tarea/i,                         n:'Tarea',             ic:'clock'},
  {k:'evaluacion', re:/^evaluaci/i,                      n:'Evaluación',        ic:'target'},
  {k:'cierre',     re:/^cierre/i,                        n:'Cierre',            ic:'flag'}
];
/* Partes que cuentan para completar la lección (etiquetas de la cabecera) */
var TV_LES_PARTS = {ejercicio:/ejercicio/i, tarea:/tarea/i, evaluacion:/evaluaci/i};
var tvLesIO = null;

function tvLesKids(el, sel){ return [].filter.call(el.children, function(c){ return c.matches(sel); }); }

/* ¿La vista muestra una lección? (enlace «Todas las lecciones» + cabecera «Lección N de M») */
function tvLesIsLesson(view){
  var first = view.firstElementChild;
  if(first && first.classList.contains('tv-les-nav')) first = first.nextElementSibling;
  if(!first || !first.matches('button.link')) return false;
  var head = tvLesKids(view, '.card')[0];
  if(!head || !tvLesKids(head, 'h2').length) return false;
  var st = tvLesKids(head, '.step')[0];
  return !!(st && /lecci[oó]n\s+\d+\s+de\s+\d+/i.test(st.textContent));
}

function tvLesEnhance(view){
  var cards = tvLesKids(view, '.card'), head = cards[0];
  view.classList.add('tv-les');
  if(view.parentElement) view.parentElement.classList.add('tv-les-root');
  head.classList.add('tv-les-head');
  /* Cabecera: objetivo destacado y fichas «Aprenderás / Por qué importa / Transformación…» */
  var tiles = 0, parts = {};
  [].forEach.call(head.children, function(c){
    if(c.matches('p.sub')) c.classList.add('tv-les-obj');
    else if(c.matches('p.msg') && c.firstElementChild && c.firstElementChild.tagName==='B' && c.firstChild===c.firstElementChild){
      c.classList.add('tv-les-tile'); tiles++;
      var b = c.firstElementChild; b.textContent = b.textContent.replace(/\s*:\s*$/, '');
    }
    else if(c.matches('.row') && c.querySelector('.tag')){
      c.classList.add('tv-les-parts');
      if(!c.querySelector('.tv-les-parts-l')) c.insertAdjacentHTML('afterbegin', '<span class="tv-les-parts-l">Para completar la lección</span>');
      [].forEach.call(c.querySelectorAll('.tag'), function(t){
        for(var k in TV_LES_PARTS) if(TV_LES_PARTS[k].test(t.textContent)) parts[k] = t.classList.contains('t-bien');
      });
    }
  });
  head.setAttribute('data-tiles', String(Math.min(tiles, 4)));
  /* Secciones */
  var secs = [], used = {};
  cards.slice(1).forEach(function(c){
    var lab = tvLesKids(c, '.step')[0] || tvLesKids(c, 'h3')[0];
    var t = lab ? lab.textContent.replace(/\s+/g, ' ').trim() : '', def = null;
    for(var i=0; i<TV_LES_SECS.length; i++) if(TV_LES_SECS[i].re.test(t)){ def = TV_LES_SECS[i]; break; }
    if(!def || used[def.k]) return;
    used[def.k] = true;
    c.classList.add('tv-les-sec', 'tv-les-sec--'+def.k);
    c.id = 'tv-les-'+def.k;
    lab.classList.add('tv-les-lab');
    if(!lab.querySelector('.tv-les-ic')) lab.insertAdjacentHTML('afterbegin', '<span class="tv-les-ic" aria-hidden="true">'+iconSVG(def.ic, 14)+'</span>');
    secs.push(def);
  });
  /* Temas: ficha por tema con su número aparte, y barra de progreso */
  var prog = null, tc = view.querySelector('.tv-les-sec--temas');
  if(tc){
    tvLesKids(tc, '.qz').forEach(function(q){
      q.classList.add('tv-les-topic');
      var b = tvLesKids(q, '.qt')[0];
      if(!b || b.querySelector('.tv-les-tn')) return;
      for(var n=b.firstChild; n; n=n.nextSibling){
        if(n.nodeType!==3 || !n.nodeValue.trim()) continue;
        var m = /^\s*(\d+\.\d+)\s+/.exec(n.nodeValue);
        if(m){
          var sp = document.createElement('span'); sp.className = 'tv-les-tn'; sp.textContent = m[1];
          n.nodeValue = n.nodeValue.slice(m[0].length); b.insertBefore(sp, n);
        }
        break;
      }
    });
    tvLesKids(tc, 'p.msg').forEach(function(p){
      var m = /(\d+)\s+de\s+(\d+)\s+temas explorados/.exec(p.textContent);
      if(!m) return;
      prog = {d:+m[1], t:+m[2]};
      p.classList.add('tv-les-tprog');
      if(!p.querySelector('.tv-les-bar')){
        var pc = prog.t ? Math.round(prog.d*100/prog.t) : 0;
        p.insertAdjacentHTML('afterbegin', '<span class="tv-les-bar" aria-hidden="true"><i style="width:'+pc+'%"></i></span>');
      }
    });
  }
  /* Índice «En esta lección» */
  var done = 0, total = 0;
  for(var k in parts){ total++; if(parts[k]) done++; }
  var nav = document.createElement('nav');
  nav.className = 'tv-les-nav';
  nav.setAttribute('aria-label', 'En esta lección');
  nav.innerHTML = '<div class="tv-les-nav-h">En esta lección</div><ol>'+secs.map(function(s){
      var x = '';
      if(s.k==='temas' && prog) x = '<span class="tv-les-nav-x">'+prog.d+'/'+prog.t+'</span>';
      else if(parts[s.k]) x = '<span class="tv-les-nav-ok" title="Hecho">'+iconSVG('check', 12)+'<span class="tv-les-sr">Hecho</span></span>';
      return '<li><button type="button" data-tv-les-go="'+s.k+'"><span class="tv-les-nav-ic" aria-hidden="true">'+iconSVG(s.ic, 14)+'</span><span class="tv-les-nav-t">'+s.n+'</span>'+x+'</button></li>';
    }).join('')+'</ol>'+
    (total ? '<div class="tv-les-nav-sum"><div class="tv-les-nav-sum-t"><span>Partes hechas</span><b>'+done+' de '+total+'</b></div><span class="tv-les-bar" aria-hidden="true"><i style="width:'+Math.round(done*100/total)+'%"></i></span></div>' : '');
  head.insertAdjacentElement('afterend', nav);
}

/* Resalta en el índice la sección que se está leyendo */
function tvLesSpy(view){
  if(tvLesIO){ tvLesIO.disconnect(); tvLesIO = null; }
  if(!('IntersectionObserver' in window)) return;
  var nav = tvLesKids(view, '.tv-les-nav')[0];
  if(!nav) return;
  tvLesIO = new IntersectionObserver(function(ents){
    ents.forEach(function(e){
      if(!e.isIntersecting) return;
      var k = e.target.id.replace('tv-les-', '');
      [].forEach.call(nav.querySelectorAll('[data-tv-les-go]'), function(b){
        var on = b.getAttribute('data-tv-les-go')===k;
        b.classList.toggle('is-on', on);
        if(on) b.setAttribute('aria-current', 'location'); else b.removeAttribute('aria-current');
      });
    });
  }, {rootMargin:'-28% 0px -62% 0px'});
  tvLesKids(view, '.tv-les-sec').forEach(function(s){ tvLesIO.observe(s); });
}

function tvLesScan(){
  try{
    for(var i=0; i<TV_LES_PRE.length; i++){
      var v = document.getElementById(TV_LES_PRE[i]+'-view');
      if(!v) continue;
      if(tvLesIsLesson(v)){
        if(!tvLesKids(v, '.tv-les-nav').length){ tvLesEnhance(v); tvLesSpy(v); }
      } else if(v.classList.contains('tv-les')){
        v.classList.remove('tv-les');
        if(v.parentElement) v.parentElement.classList.remove('tv-les-root');
        if(tvLesIO){ tvLesIO.disconnect(); tvLesIO = null; }
      }
    }
  }catch(e){ /* la maqueta nunca debe romper la lección */ }
}

document.addEventListener('click', function(ev){
  var b = ev.target && ev.target.closest ? ev.target.closest('[data-tv-les-go]') : null;
  if(!b) return;
  var el = document.getElementById('tv-les-'+b.getAttribute('data-tv-les-go'));
  if(!el) return;
  ev.preventDefault();
  var reduce = false; try{ reduce = matchMedia('(prefers-reduced-motion: reduce)').matches; }catch(e){}
  el.scrollIntoView({behavior: reduce ? 'auto' : 'smooth', block: 'start'});
  var lab = el.querySelector('.tv-les-lab');
  if(lab){ lab.setAttribute('tabindex', '-1'); try{ lab.focus({preventScroll:true}); }catch(e){} }
});

(function(){
  if(!window.MutationObserver) return;
  function start(){ new MutationObserver(tvLesScan).observe(document.body, {childList:true, subtree:true}); tvLesScan(); }
  if(document.body) start(); else document.addEventListener('DOMContentLoaded', start);
})();


function renderICP(){
  switch(state.icpSubtab){
    case "valores": IVL.page(); return;
    case "principios": renderPrincipios(); return;
    case "creencias": ICR.page(); return;
    case "proposito": IPP.page(); return; /* programa «Mi propósito» v1.0 (IPP) */
    case "gratitudIcp": IGR.page(); return; /* programa «Gratitud» v1.0 (IGR) */
    case "abundanciaIcp": IAB.page(); return; /* programa «Abundancia» v1.0 (IAB) */
    case "emocionesIcp": IEM.page(); return; /* programa «Gestionar mis emociones» v1.0 (IEM) */
    case "visualizacionIcp": IVZ.page(); return; /* programa «Visualización» v1.0 (IVZ) */
    case "mapaVida": IMV.page(); return;
    case "capacidades": ICF.page(); return; /* programa «Capacidades y fortalezas» v1.0 (ICF) */
    case "perdonIcp": renderPerdonIcp(); return;
    default: renderICPInicio(); return;
  }
}
/* Home de ICP: saludo + racha + una tarjeta "curso" por sección, cada una con su propia
   portada, barra de progreso y "lección" a la que continuar — mismo patrón visual en
   las 4, aunque cada sección calcula sus "lecciones" a su manera (lecciones reales en
   Propósito; cualidades/valores/creencias calificadas en las demás). */
function icpStreakDays(){ return appStreakDays(); }
function icpCoursesData(){
  var courses = [];

  // Propósito: programa «Mi propósito» v1.0 de 12 lecciones (IPP).
  (function(){
    var st = IPP.stats();
    courses.push({ id:"proposito", title:"Descubre y diseña tu propósito", coverTitle:"Mi propósito", icon:"target", accent:"var(--accent)", coverBg:"linear-gradient(135deg,#EF7F2D,#C25B14)",
      total:st.total, completed:st.completed, lessonLabel:"Lección "+st.current, lessonTitle:st.title,
      footNote: st.completed>=st.total ? "Completaste el programa de Propósito." : "Tu progreso actual está en la lección "+st.current+".",
      group:"vision",
      go:function(){ state.icpSubtab="proposito"; IPP.openLesson(st.current); } });
  })();

  // Nivel de conciencia: lecciones reales (16), mismo patrón que Propósito.
  (function(){
    var cfg = LESSON_PROGRAMS.principios;
    var total = cfg.lessonsFlat.length;
    var completed = cfg.lessonsFlat.filter(function(l){
      var done = lpTasksDoneFor(cfg, l.id, l.tareas.length);
      return l.tareas.length>0 && done.every(Boolean);
    }).length;
    var current = cfg.lessonsFlat.find(function(l){
      var done = lpTasksDoneFor(cfg, l.id, l.tareas.length);
      return !done.every(Boolean);
    }) || cfg.lessonsFlat[total-1];
    var idx = cfg.lessonsFlat.indexOf(current);
    courses.push({ id:"principios", title:"Despertar de la humanidad", coverTitle:"Nivel de conciencia", icon:"shield", accent:"var(--teal)", coverBg:"linear-gradient(135deg,#985091,#8A4583)",
      total:total, completed:completed, lessonLabel:"Lección "+(idx+1), lessonTitle:current.title,
      footNote: completed>=total ? "Completaste el programa de Nivel de conciencia." : "Tu progreso actual está en la lección "+(idx+1)+".",
      group:"mentalidad",
      go:function(){ state.icpSubtab="principios"; state.principiosSubtab="lecciones"; state.principiosLeccionActiva=current.id; } });
  })();

  // Valores: programa «Vivir mis valores» v1.0 de 12 lecciones (IVL).
  (function(){
    var st = IVL.stats();
    courses.push({ id:"valores", title:"Mis valores", coverTitle:"Mis valores", icon:"compass", accent:"var(--gold)", coverBg:"linear-gradient(135deg,#DB7891,#A8445F)",
      total:st.total, completed:st.completed, lessonLabel:"Lección "+st.current, lessonTitle:st.title,
      footNote: st.completed>=st.total ? "Completaste el programa de Valores." : "Tu progreso actual está en la lección "+st.current+".",
      group:"producto",
      go:function(){ state.icpSubtab="valores"; IVL.openLesson(st.current); } });
  })();

  // Creencias: programa v2.1 de 12 lecciones (ICR).
  (function(){
    var st = ICR.stats();
    courses.push({ id:"creencias", title:"Transformación de creencias", coverTitle:"Creencias", icon:"sparkles", accent:"var(--accent-2)", coverBg:"linear-gradient(135deg,#B79CEA,#6A47B8)",
      total:st.total, completed:st.completed, lessonLabel:"Lección "+st.current, lessonTitle:st.title,
      footNote: st.completed>=st.total ? "Completaste el programa de Creencias." : "Tu progreso actual está en la lección "+st.current+".",
      group:"origen",
      go:function(){ state.icpSubtab="creencias"; ICR.openLesson(st.current); } });
  })();

  // Mapa de tu vida — lado ICP: programa «Mapa de mi vida» v1.0 de 12 lecciones (IMV).
  (function(){
    var st = IMV.stats();
    courses.push({ id:"mapaVida", title:"Mapa de tu vida", coverTitle:"Mapa de tu vida", icon:"globe", accent:"var(--accent)", coverBg:"linear-gradient(135deg,#D9CCF5,#8E6AD6)",
      total:st.total, completed:st.completed, lessonLabel:"Lección "+st.current, lessonTitle:st.title,
      footNote: st.completed>=st.total ? "Completaste el programa de Mapa de tu vida." : "Tu progreso actual está en la lección "+st.current+".",
      group:"origen",
      go:function(){ state.icpSubtab="mapaVida"; IMV.openLesson(st.current); } });
  })();

  // Perdón: programa integral v1.0 de 12 lecciones (IPD).
  (function(){
    var st = IPD.stats();
    courses.push({ id:"perdonIcp", title:"Perdonar para avanzar", coverTitle:"Perdón", icon:"heart", accent:"var(--accent-2)", coverBg:"linear-gradient(135deg,#8E6AD6,#432A86)",
      total:st.total, completed:st.completed, lessonLabel:"Lección "+st.current, lessonTitle:st.title,
      footNote: st.completed>=st.total ? "Completaste el programa de Perdón." : "Tu progreso actual está en la lección "+st.current+".",
      group:"origen",
      go:function(){ state.icpSubtab="perdonIcp"; IPD.openLesson(st.current); } });
  })();

  // Capacidades: programa «Capacidades y fortalezas» v1.0 de 12 lecciones (ICF).
  (function(){
    var st = ICF.stats();
    courses.push({ id:"capacidades", title:"Capacidades", coverTitle:"Capacidades", icon:"bolt", accent:"var(--gold)", coverBg:"linear-gradient(135deg,#C65C76,#8A3049)",
      total:st.total, completed:st.completed, lessonLabel:"Lección "+st.current, lessonTitle:st.title,
      footNote: st.completed>=st.total ? "Completaste el programa de Capacidades." : "Tu progreso actual está en la lección "+st.current+".",
      group:"producto",
      go:function(){ state.icpSubtab="capacidades"; ICF.openLesson(st.current); } });
  })();

  // Gratitud: lecciones reales, sección "Mentalidad" debajo de los 4 pilares principales.
  (function(){
    var st = IGR.stats(); /* programa «Gratitud» v1.0 (IGR) */
    courses.push({ id:"gratitudIcp", title:"Gratitud", coverTitle:"Gratitud", icon:"heart", accent:"var(--teal)", coverBg:"linear-gradient(135deg,#A95CA1,#985091)",
      total:st.total, completed:st.completed, lessonLabel:"Lección "+st.current, lessonTitle:st.title,
      footNote: st.completed>=st.total ? "Completaste el programa de Gratitud." : "Tu progreso actual está en la lección "+st.current+".",
      group:"mentalidad",
      go:function(){ state.icpSubtab="gratitudIcp"; IGR.openLesson(st.current); } });
  })();

  // Abundancia: lecciones reales, sección "Mentalidad" debajo de los 4 pilares principales.
  (function(){
    var st = IAB.stats(); /* programa «Abundancia» v1.0 (IAB) */
    courses.push({ id:"abundanciaIcp", title:"Abundancia", coverTitle:"Abundancia", icon:"sparkles", accent:"var(--gold)", coverBg:"linear-gradient(135deg,#B86AAE,#A95CA1)",
      total:st.total, completed:st.completed, lessonLabel:"Lección "+st.current, lessonTitle:st.title,
      footNote: st.completed>=st.total ? "Completaste el programa de Abundancia." : "Tu progreso actual está en la lección "+st.current+".",
      group:"mentalidad",
      go:function(){ state.icpSubtab="abundanciaIcp"; IAB.openLesson(st.current); } });
  })();

  // Emociones: lecciones reales, sección "Mentalidad" debajo de los 4 pilares principales.
  (function(){
    var st = IEM.stats(); /* programa «Gestionar mis emociones» v1.0 (IEM) */
    courses.push({ id:"emocionesIcp", title:"Emociones", coverTitle:"Emociones", icon:"activity", accent:"var(--accent)", coverBg:"linear-gradient(135deg,#A8445F,#6E2238)",
      total:st.total, completed:st.completed, lessonLabel:"Lección "+st.current, lessonTitle:st.title,
      footNote: st.completed>=st.total ? "Completaste el programa de Emociones." : "Tu progreso actual está en la lección "+st.current+".",
      group:"producto",
      go:function(){ state.icpSubtab="emocionesIcp"; IEM.openLesson(st.current); } });
  })();

  // Visualización: lecciones reales, sección "Mentalidad" debajo de los 4 pilares principales.
  (function(){
    var st = IVZ.stats(); /* programa «Visualización» v1.0 (IVZ) */
    courses.push({ id:"visualizacionIcp", title:"Visualización", coverTitle:"Visualización", icon:"image", accent:"var(--accent-2)", coverBg:"linear-gradient(135deg,#C97CC0,#B86AAE)",
      total:st.total, completed:st.completed, lessonLabel:"Lección "+st.current, lessonTitle:st.title,
      footNote: st.completed>=st.total ? "Completaste el programa de Visualización." : "Tu progreso actual está en la lección "+st.current+".",
      group:"mentalidad",
      go:function(){ state.icpSubtab="visualizacionIcp"; IVZ.openLesson(st.current); } });
  })();

  return courses;
}
/* Tarjeta de curso estilo Mindvalley (Inicio de Tareas diarias e ICP): portada grande con foto
   o color, título sobre la portada, pastilla Empezar/Continuar, icono del módulo superpuesto,
   título, datos, dos etiquetas de lo que aporta, siguiente paso y progreso. Toda la tarjeta lleva
   al módulo (los dos botones hacen lo mismo; la portada no recibe foco para no duplicar paradas). */
var COURSE_CARD_ART = {
  creencias:{img:"dev/Assets/Creencias.webp", pos:"50% 62%", tags:["Más confianza","Menos autosabotaje"]},
  mapaVida:{img:"dev/Assets/MapaVida.webp", pos:"50% 28%", tags:["Entiende tu historia","Autoconocimiento"]},
  perdon:{img:"dev/Assets/Perdon.jpg", pos:"66% 38%", tags:["Más paz interior","Soltar el pasado"]},
  perdonIcp:{img:"dev/Assets/PerdonIcp.webp", pos:"62% 42%", tags:["Más paz interior","Soltar el pasado"]},
  valores:{img:"dev/Assets/Valores.jpg", pos:"50% 64%", tags:["Decisiones coherentes","Más integridad"]},
  emociones:{img:"dev/Assets/Emociones.webp", pos:"50% 38%", tags:["Inteligencia emocional","Más calma"]},
  emocionesIcp:{img:"dev/Assets/Emociones.webp", pos:"50% 38%", tags:["Inteligencia emocional","Más calma"]},
  capacidades:{img:"dev/Assets/Capacidades.jpg", pos:"38% 44%", tags:["Más seguridad","Plan de desarrollo"]},
  proposito:{img:"dev/Assets/Proposito.png", pos:"50% 56%", tags:["Sentido de vida","Rumbo claro"]},
  principios:{img:"dev/Assets/NivelConciencia.webp", pos:"50% 44%", tags:["Más conciencia","Mejor ser humano"]},
  gratitud:{img:"dev/Assets/Gratitud.jpg", pos:"50% 60%", tags:["Más alegría","Enfoque en lo bueno"]},
  gratitudIcp:{img:"dev/Assets/Gratitud.jpg", pos:"50% 60%", tags:["Más alegría","Enfoque en lo bueno"]},
  abundancia:{img:"dev/Assets/Abundancia.jpg", pos:"50% 35%", tags:["Mentalidad próspera","Más merecimiento"]},
  abundanciaIcp:{img:"dev/Assets/Abundancia.jpg", pos:"50% 35%", tags:["Mentalidad próspera","Más merecimiento"]},
  visualizacion:{img:"dev/Assets/Visualizacion.jpg", pos:"50% 55%", tags:["Claridad de metas","Más motivación"]},
  visualizacionIcp:{img:"dev/Assets/Visualizacion.jpg", pos:"50% 55%", tags:["Claridad de metas","Más motivación"]},
  pensamientos:{tags:["Mente más clara","Menos rumiación"]}
};
function courseCardGroupLabel(groupId){
  var icpG = typeof ICP_COURSE_GROUPS!=="undefined" ? ICP_COURSE_GROUPS : [], diaG = typeof DIARIO_GROUPS!=="undefined" ? DIARIO_GROUPS : [];
  var all = state.activeTab==="diario" ? diaG.concat(icpG) : icpG.concat(diaG);
  var g = all.filter(function(x){ return x.id===groupId; })[0];
  return g ? String(g.label).split(" - ")[0] : "";
}
/* Tarjeta «limpia» de Tareas diarias (referencia de David): cabecera con miniatura, título,
   progreso y barra amarilla; imagen grande con el título; abajo el dato clave con flecha y
   una nota al pie con icono de información. Mismos datos que icpCourseCardHTML. */
function diarioCleanCardHTML(course){
  var art = COURSE_CARD_ART[course.id] || {};
  var hasTotal = course.total>0;
  var pct = hasTotal ? Math.max(0, Math.min(100, Math.round(course.completed/course.total*100))) : 0;
  var isLessons = !course.subLabel;
  var group = course.groupLabel || courseCardGroupLabel(course.group);
  var meta = isLessons ? (course.completed+' de '+course.total+' lecciones completadas') : course.subLabel;
  var pic = function(cls){ return art.img
    ? '<img class="'+cls+'-img" src="'+esc(art.img)+'" alt="" loading="lazy" decoding="async" style="object-position:'+(art.pos||'50% 50%')+';">'
    : '<span class="'+cls+'-mark" aria-hidden="true">'+iconSVG(course.icon, cls==="dcc-thumb"?20:120)+'</span>'; };
  var foot = isLessons ? ('Vas por la lección '+Math.min(course.total, course.completed+1)+' de '+course.total) : (course.footNote || (group ? group : ''));
  return '<article class="dcc" data-group="'+esc(course.group||'')+'" style="--dcc-bg:'+course.coverBg+';">'+
    '<button type="button" class="dcc-head" data-icp-course-go="'+course.id+'">'+
      '<span class="dcc-thumb">'+pic('dcc-thumb')+'</span>'+
      '<span class="dcc-hinfo"><span class="dcc-htitle">'+esc(course.title)+'</span>'+
        '<span class="dcc-hmeta">'+esc(meta)+'</span>'+
        '<span class="dcc-bar" role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-valuenow="'+pct+'"><i style="width:'+pct+'%;"></i></span></span>'+
    '</button>'+
    '<button type="button" class="dcc-cover" data-icp-course-go="'+course.id+'" tabindex="-1" aria-hidden="true">'+pic('dcc-cover')+
      '<span class="dcc-cover-t">'+esc(course.coverTitle)+'</span></button>'+
    '<button type="button" class="dcc-body" data-icp-course-go="'+course.id+'">'+
      '<span class="dcc-k">'+esc(course.lessonLabel)+'</span>'+
      '<span class="dcc-row"><span class="dcc-t">'+esc(course.lessonTitle)+'</span>'+iconSVG('chevronRight',18)+'</span>'+
      '<span class="dcc-s">'+esc(group)+(hasTotal && !isLessons && !course.noPct ? ' · '+pct+' %' : '')+'</span>'+
    '</button>'+
    (foot ? '<div class="dcc-foot">'+iconSVG('info',14)+'<span>'+esc(foot)+'</span></div>' : '')+
  '</article>';
}
function icpCourseCardHTML(course){
  var art = COURSE_CARD_ART[course.id] || {};
  var hasTotal = course.total>0;
  var pct = hasTotal ? Math.max(0, Math.min(100, Math.round(course.completed/course.total*100))) : 0;
  var isLessons = !course.subLabel;   // los cursos de ICP cuentan lecciones; las prácticas diarias, su propio dato
  var started = isLessons ? (course.completed>0 || course.lessonLabel!=="Lección 1")
    : (course.completed>0 || !/^(Aún no|Añade|Pendiente|Empieza)/.test(course.subLabel||""));
  var group = courseCardGroupLabel(course.group);
  var meta = isLessons ? (course.total+' lecciones') : course.subLabel;
  var cover = art.img
    ? '<img class="mvc-img" src="'+esc(art.img)+'" alt="" loading="lazy" decoding="async" style="object-position:'+(art.pos||'50% 50%')+';">'
    : '<span class="mvc-mark" aria-hidden="true">'+iconSVG(course.icon,170)+'</span>';
  return '<article class="icp-course-card mvc'+(art.img?' has-img':'')+'" data-group="'+esc(course.group||'')+'" style="--mvc-bg:'+course.coverBg+';--mvc-accent:'+course.accent+';">'+
    '<button type="button" class="mvc-cover" data-icp-course-go="'+course.id+'" tabindex="-1" aria-hidden="true">'+
      '<span class="mvc-art">'+cover+
        '<span class="mvc-cover-title">'+esc(course.coverTitle)+'</span>'+
        '<span class="mvc-play">'+iconSVG('play',15)+'<span>'+(started?'Continuar':'Empezar')+'</span></span>'+
      '</span>'+
      '<span class="mvc-avatar">'+iconSVG(course.icon,19)+'</span>'+
    '</button>'+
    '<button type="button" class="mvc-body" data-icp-course-go="'+course.id+'">'+
      '<span class="mvc-title">'+esc(course.title)+'</span>'+
      '<span class="mvc-meta">'+(group?esc(group)+' · ':'')+esc(meta)+'</span>'+
      ((art.tags||[]).length ? '<span class="mvc-tags">'+art.tags.map(function(t){ return '<span class="mvc-tag">'+esc(t)+'</span>'; }).join('')+'</span>' : '')+
      '<span class="mvc-line"><b>'+esc(course.lessonLabel)+':</b> '+esc(course.lessonTitle)+'</span>'+
      (hasTotal
        ? '<span class="mvc-progress"><span class="mvc-bar"><i style="width:'+pct+'%;"></i></span><span class="mvc-pct">'+(isLessons ? (course.completed+' de '+course.total+' completadas') : (pct+' %'))+'</span></span>'
        : '<span class="mvc-foot">'+esc(course.footNote||'')+'</span>')+
    '</button>'+
  '</article>';
}
/* Los 4 grupos en los que se presenta el contenido de ICP — cada uno agrupa secciones
   existentes y, en Origen/Producto, alguna sección nueva todavía sin contenido (ver
   icpCoursesData). El orden aquí es el orden en que se muestran. */
var ICP_COURSE_GROUPS = [
  {id:"origen", label:"Origen", icon:"book", color:"#A98BE0", bg:"linear-gradient(145deg,#B79CEA 0%,#6A47B8 100%)"},
  {id:"producto", label:"Quién eres", icon:"target", color:"#EFA7B6", bg:"linear-gradient(145deg,#F2A7B8 0%,#C2566F 100%)"},
  {id:"vision", label:"Propósito", icon:"image", color:"#F7B27A", bg:"linear-gradient(145deg,#F9BE85 0%,#E26A1E 100%)"},
  {id:"mentalidad", label:"Tu mentalidad", icon:"brain", color:"#C97CC0", bg:"linear-gradient(145deg,#D99BD0 0%,#8A4583 100%)"}
];
/* Icono cuadrado compartido por los grupos de ICP y de Tareas diarias (mismo componente,
   mismos colores) — imagen (o, mientras no haya imagen propia, cuadro de color con el icono)
   y la etiqueta debajo, nunca superpuesta encima. */
function groupTileRowHTML(groups, courses, idPrefix){
  var present = groups.filter(function(g){ return courses.some(function(c){return c.group===g.id;}); });
  if(!present.length) return "";
  return '<div class="group-tile-row">' + present.map(function(g){
    var iconHTML = g.iconImg ?
      '<img src="'+esc(g.iconImg)+'" alt="">' :
      iconSVG(g.icon,34);
    // Siempre en dos líneas (ej. "Origen" / "Pasado"), partiendo en el guion si lo hay; si la
    // etiqueta es una sola palabra (ej. "Mentalidad") se reserva igual el alto de 2 líneas
    // (min-height en CSS) para que las 4 tarjetas queden alineadas.
    var labelHTML = g.label.split(" - ").map(esc).join('<br>');
    return '<button type="button" class="group-tile-btn" data-group-tile-jump="'+idPrefix+'-'+g.id+'">'+
      '<span class="group-tile-icon" style="'+(g.iconImg?'':'background:'+(g.bg||g.color)+';color:#fff;')+'">'+iconHTML+'</span>'+
      '<span class="group-tile-label">'+labelHTML+'</span>'+
    '</button>';
  }).join('') + '</div>';
}
function wireGroupTileJump(){
  $all('[data-group-tile-jump]').forEach(function(btn){
    btn.addEventListener('click', function(){
      var el = document.getElementById(btn.getAttribute('data-group-tile-jump'));
      if(el) el.scrollIntoView({behavior:"smooth", block:"start"});
    });
  });
}
function renderICPInicio(){
  var courses = icpCoursesData();
  var html = '<div class="card icp-greeting-card">'+
    '<div class="row between" style="align-items:flex-start;gap:14px;">'+
      '<div><h1 class="icp-greeting-title">Hola, '+esc(profileDisplayName())+'</h1>'+
        '<p class="sub" style="margin:6px 0 0;">Bienvenido a tu índice de crecimiento personal.</p></div>'+
      '<span class="icp-streak-pill">'+iconSVG('flame',14)+'<span>'+tvDaysLabel(icpStreakDays())+' de racha</span></span>'+
    '</div>'+
  '</div>';
  /* Igual que Tareas diarias: menú fijo de categorías con «Todos» y rejilla de tres por fila
     con las tarjetas limpias (.dcc); al elegir una categoría solo se ven sus cursos. */
  var present = ICP_COURSE_GROUPS.filter(function(g){ return courses.some(function(c){ return c.group===g.id; }); });
  var cat = state.icpCat && present.some(function(g){ return g.id===state.icpCat; }) ? state.icpCat : "todos";
  html += '<nav class="diario-cat-menu" role="tablist" aria-label="Categorías de ICP">'+
    '<button type="button" class="diario-cat-btn is-todos'+(cat==="todos"?' is-on':'')+'" data-icp-cat="todos" role="tab" aria-selected="'+(cat==="todos")+'">Todos</button>'+
    present.map(function(g){ var on = cat===g.id;
      return '<button type="button" class="diario-cat-btn'+(on?' is-on':'')+'" data-icp-cat="'+g.id+'" role="tab" aria-selected="'+on+'" style="--cat-bg:'+(g.bg||g.color)+';">'+
        '<span class="diario-cat-ic">'+iconSVG(g.icon,14)+'</span><span>'+esc(g.label)+'</span></button>';
    }).join('')+
  '</nav>';
  var shown = [];
  present.forEach(function(g){ if(cat==="todos" || g.id===cat) shown = shown.concat(courses.filter(function(c){ return c.group===g.id; })); });
  html += '<div class="diario-grid" id="icp-grid">' + shown.map(diarioCleanCardHTML).join('') + '</div>';
  $("#main").innerHTML = html;
  (function(){ var mn = document.querySelector('.diario-cat-menu'), on = mn && mn.querySelector('.diario-cat-btn.is-on');
    if(mn && on && mn.scrollWidth > mn.clientWidth) mn.scrollLeft = Math.max(0, on.offsetLeft - (mn.clientWidth - on.offsetWidth)/2); })();
  $all('[data-icp-cat]').forEach(function(btn){
    btn.addEventListener('click', function(){
      var menu = document.querySelector('.diario-cat-menu'), top0 = menu ? (parseFloat(getComputedStyle(menu).top)||0) : 0;
      var stuck = menu && menu.getBoundingClientRect().top <= top0 + 1 && window.scrollY > 0;
      state.icpCat = btn.getAttribute('data-icp-cat');
      renderICPInicio();
      var grid = document.getElementById('icp-grid'), m2 = document.querySelector('.diario-cat-menu');
      if(stuck && grid && m2) window.scrollTo(0, Math.max(0, grid.getBoundingClientRect().top + window.scrollY - m2.offsetHeight - top0 - 8));
    });
  });
  $all('[data-icp-course-go]').forEach(function(btn){
    btn.addEventListener('click', function(){
      var course = courses.find(function(c){return c.id===btn.getAttribute('data-icp-course-go');});
      if(course) course.go();
      renderICP();
    });
  });
}

/* =====================================================================
   Tareas diarias → Propósito: modelo de propósito (v1.0, paquete «the-value-proposito»)
   12 áreas de vida en 4 grupos, 9 motivos (5 fines y 4 medios) y 3 pilares (experiencias,
   crecimiento, contribución). Registro: experiencias en cadena obligatoria Experiencia → Crecimiento
   → Contribución, con acciones, capacidades (ids del módulo Fortalezas) e historial de cambios.
   Nota de un registro diario = 50 % cuánto le acercó + 50 % cómo se sintió (−0,5 si fue por un medio).
   Datos (privados): config/propositoMod = {logs:[{date,areas:[{id,t,m,a,e}],intent:{t,v}}], hist:null,
   intents:{area:texto}, proposito:"", mapa:[{id,area,estado,creado,e,c,a,acc:[{id,t,ok}],caps:[],log:[...]}], updatedAt}.
   Los id son los del catálogo: no cambiarlos (los datos guardados dependen de ellos).
   ===================================================================== */
var PP_TABS = [{id:"inicio", label:"Inicio"}, {id:"descripcion", label:"Descripción"}, {id:"actividades", label:"Meditaciones"}, {id:"registro", label:"Registro"}, {id:"hoy", label:"Tareas diarias"}, {id:"areas", label:"Mis áreas"}, {id:"resultados", label:"Resultados"}];
var PP_ANALISIS = ["areas", "resultados"];
var PP_FAMS = {"rel": {"n": "Relaciones", "col": "#b5652a"}, "ser": {"n": "Tu ser", "col": "#6a5a9e"}, "hac": {"n": "Lo que haces", "col": "#4a6a9c"}, "viv": {"n": "Cómo vives", "col": "#4f7f8f"}};
var PP_AREAS = [{"id": "pareja", "f": "rel", "n": "Relación de pareja", "desc": "Cómo vives el amor y la pareja, tengas pareja o no.", "exp": "¿Qué momentos quieres vivir en el amor?", "crec": "¿Qué clase de pareja quieres ser?", "apor": "¿Qué quieres dar a la persona que quieres?", "brule": "«A mi edad ya debería estar casado» o «el amor se acaba con los años».", "paso": "Dedica 20 minutos sin móvil a alguien que quieres, o escribe cómo te gustaría vivir el amor."}, {"id": "amistades", "f": "rel", "n": "Amistades", "desc": "Las personas que eliges y que te eligen.", "exp": "¿Qué quieres vivir con tus amigos?", "crec": "¿Qué clase de amigo quieres ser?", "apor": "¿Cómo quieres estar para ellos?", "brule": "«Los amigos de verdad son los de toda la vida» o «no tengo tiempo para amigos».", "paso": "Escribe hoy a un amigo con el que hace tiempo que no hablas."}, {"id": "familia", "f": "rel", "n": "Vida familiar", "desc": "Tu familia, sea como sea: hijos, padres, hermanos o la familia que tú eliges.", "exp": "¿Qué momentos quieres vivir con tu familia?", "crec": "¿Qué clase de padre, madre, hijo o hermano quieres ser?", "apor": "¿Qué quieres dejarles?", "brule": "«Una familia de verdad es la tradicional» o «primero el trabajo y luego la familia».", "paso": "Planea un momento de calidad con alguien de tu familia esta semana, aunque sean 15 minutos."}, {"id": "comunidad", "f": "rel", "n": "Vida comunitaria", "desc": "Tu barrio, tu ciudad, las causas que te importan y el mundo.", "exp": "¿De qué grupos o causas quieres formar parte?", "crec": "¿Qué quieres aprender de los demás?", "apor": "¿Qué huella quieres dejar en tu comunidad o en el mundo?", "brule": "«Yo solo no puedo cambiar nada» o «eso es cosa de otros».", "paso": "Haz un pequeño gesto por alguien que no conoces, o busca una causa que te mueva."}, {"id": "salud", "f": "ser", "n": "Salud y forma física", "desc": "Tu cuerpo, tu energía, tu descanso y cómo te cuidas.", "exp": "¿Qué quieres poder hacer con tu cuerpo?", "crec": "¿Cómo quieres sentirte cada día dentro de 5, 10 o 20 años?", "apor": "¿A quién quieres poder cuidar o acompañar gracias a tu salud?", "brule": "«Con la edad es normal estar cansado» o «hacer ejercicio es sufrir».", "paso": "Camina 15 minutos hoy o acuéstate media hora antes."}, {"id": "intelectual", "f": "ser", "n": "Vida intelectual", "desc": "Lo que aprendes, lees y piensas por el gusto de entender.", "exp": "¿Qué te gustaría entender o descubrir?", "crec": "¿Qué libros, ideas o temas te harían crecer?", "apor": "¿Qué conocimiento quieres compartir?", "brule": "«Aprender es cosa del colegio» o «yo no soy de leer».", "paso": "Lee o escucha 10 minutos sobre algo que te dé curiosidad."}, {"id": "espiritual", "f": "ser", "n": "Vida espiritual", "desc": "Tu paz interior, tu sentido y tu conexión con algo más grande, sea cual sea tu forma de vivirlo.", "exp": "¿Qué te hace sentir en paz o conectado?", "crec": "¿Qué prácticas te ayudan a estar presente?", "apor": "¿Cómo quieres que tu calma ayude a otros?", "brule": "«Espiritualidad es religión» o «no tengo tiempo para parar».", "paso": "Dedica 5 minutos a meditar, rezar, agradecer o simplemente respirar en silencio."}, {"id": "carrera", "f": "hac", "n": "Carrera y trabajo", "desc": "Tu trabajo, tu negocio y cómo te ganas la vida.", "exp": "¿Qué quieres vivir en tu trabajo?", "crec": "¿En qué quieres llegar a ser muy bueno?", "apor": "¿Qué quieres mejorar o crear con tu trabajo?", "brule": "«El trabajo no tiene que gustarte» o «hay que sufrir para tener éxito».", "paso": "Dedica 30 minutos a la parte de tu trabajo que más sentido tiene para ti."}, {"id": "habilidades", "f": "hac", "n": "Habilidades", "desc": "Lo que quieres aprender a hacer: idiomas, deporte, oficios, instrumentos.", "exp": "¿Qué te gustaría saber hacer?", "crec": "¿Qué habilidad te haría sentir más libre?", "apor": "¿Qué quieres poder enseñar a otros?", "brule": "«Ya soy mayor para aprender eso» o «no tengo talento».", "paso": "Practica 15 minutos una habilidad que quieras tener."}, {"id": "creativa", "f": "hac", "n": "Vida creativa", "desc": "Crear cosas: escribir, pintar, cocinar, diseñar, construir, emprender.", "exp": "¿Qué te gustaría crear?", "crec": "¿Cómo quieres expresarte?", "apor": "¿Qué quieres que tu creación aporte a otros?", "brule": "«Yo no soy creativo» o «crear es una pérdida de tiempo».", "paso": "Crea algo pequeño hoy, sin juzgar el resultado."}, {"id": "aventuras", "f": "viv", "n": "Aventuras", "desc": "Viajes, experiencias nuevas y lo que te hace sentir vivo.", "exp": "¿Qué lugares quieres conocer y qué quieres vivir?", "crec": "¿Qué aventura te sacaría de tu zona cómoda?", "apor": "¿Con quién quieres compartir tus aventuras?", "brule": "«Viajar es para cuando me jubile» o «eso no es para gente como yo».", "paso": "Haz algo que nunca hayas hecho, aunque sea pequeño: una ruta nueva, un plato nuevo."}, {"id": "entorno", "f": "viv", "n": "Entorno y hogar", "desc": "Dónde vives, tu casa, tu espacio de trabajo y lo que te rodea.", "exp": "¿En qué tipo de lugar quieres vivir?", "crec": "¿Qué entorno te ayudaría a ser tu mejor versión?", "apor": "¿Cómo quieres que se sientan los demás en tu casa?", "brule": "«Ya me arreglaré la casa cuando tenga tiempo» o «hay que vivir donde nací».", "paso": "Ordena o mejora un rincón de tu casa durante 10 minutos."}];
var PP_MOT = [{"id": "vivir", "tipo": "fin", "pilar": "exp", "n": "Por vivirlo y disfrutarlo", "def": "Lo hice por la experiencia en sí: me hacía sentir vivo."}, {"id": "crecer", "tipo": "fin", "pilar": "crec", "n": "Para crecer o aprender", "def": "Lo hice para ser mejor persona, aprender o superarme."}, {"id": "aportar", "tipo": "fin", "pilar": "apor", "n": "Para aportar a otros", "def": "Lo hice para ayudar, cuidar o dejar algo a alguien."}, {"id": "valores", "tipo": "fin", "pilar": "crec", "n": "Porque va con mis valores", "def": "Lo hice porque es coherente con quien quiero ser."}, {"id": "pasion", "tipo": "fin", "pilar": "exp", "n": "Porque me apasiona", "def": "Lo haría aunque nadie me pagara ni me viera."}, {"id": "obligacion", "tipo": "medio", "pilar": null, "n": "Porque tocaba", "def": "Lo hice porque era mi obligación, sin conectarlo con nada más."}, {"id": "dinero", "tipo": "medio", "pilar": null, "n": "Por dinero o estatus", "def": "Lo hice por el dinero, un título o la imagen. Es un medio, no un fin."}, {"id": "aprobacion", "tipo": "medio", "pilar": null, "n": "Para quedar bien", "def": "Lo hice para que otros me aprobaran o no me juzgaran."}, {"id": "costumbre", "tipo": "medio", "pilar": null, "n": "Por costumbre o inercia", "def": "Lo hice porque siempre se ha hecho así (una regla que no elegí)."}];
var PP_PILARES = {"exp": "Experiencias", "crec": "Crecimiento", "apor": "Contribución"};
var PP_CAPDOMS = {"sab": {"n": "Sabiduría", "col": "#2f6f62"}, "cor": {"n": "Coraje", "col": "#b5652a"}, "hum": {"n": "Humanidad", "col": "#9c4a6a"}, "jus": {"n": "Justicia y liderazgo", "col": "#4a6a9c"}, "tem": {"n": "Templanza y autogestión", "col": "#6a5a9e"}, "emo": {"n": "Equilibrio emocional", "col": "#a8842c"}, "tra": {"n": "Trascendencia", "col": "#4f7f8f"}};
var PP_CAPAS = [{"id": "curiosidad", "d": "sab", "n": "Curiosidad", "def": "Interés activo por explorar y descubrir, preguntando por el placer de entender."}, {"id": "creatividad", "d": "sab", "n": "Creatividad", "def": "Generar ideas o formas de hacer originales que además funcionan."}, {"id": "critico", "d": "sab", "n": "Pensamiento crítico", "def": "Examinar las cosas desde todos los ángulos, pesar la evidencia y cambiar de opinión si hace falta."}, {"id": "aprender", "d": "sab", "n": "Amor por aprender", "def": "Dominar de forma sistemática nuevas habilidades y conocimientos."}, {"id": "perspectiva", "d": "sab", "n": "Perspectiva", "def": "Ver el conjunto y aconsejar con sensatez."}, {"id": "resolver", "d": "sab", "n": "Resolución de problemas", "def": "Encontrar la causa de un problema y una salida que funcione."}, {"id": "valentia", "d": "cor", "n": "Valentía", "def": "Actuar según lo que crees correcto aunque haya miedo, riesgo u oposición."}, {"id": "perseverancia", "d": "cor", "n": "Perseverancia", "def": "Terminar lo que se empieza y mantener el esfuerzo pese a los obstáculos."}, {"id": "autenticidad", "d": "cor", "n": "Autenticidad y honestidad", "def": "Decir la verdad, mostrarse como uno es y actuar en coherencia con lo que piensa."}, {"id": "vitalidad", "d": "cor", "n": "Vitalidad", "def": "Vivir con energía y entusiasmo, haciendo las cosas con ganas."}, {"id": "iniciativa", "d": "cor", "n": "Iniciativa", "def": "Detectar lo que hace falta y dar el primer paso."}, {"id": "asertividad", "d": "cor", "n": "Asertividad", "def": "Expresar lo que piensas, necesitas y no aceptas, respetando al otro."}, {"id": "vinculo", "d": "hum", "n": "Vínculo afectivo", "def": "Valorar las relaciones cercanas y dar y recibir afecto."}, {"id": "amabilidad", "d": "hum", "n": "Amabilidad", "def": "Hacer favores y buenas obras por otros sin esperar nada."}, {"id": "empatia", "d": "hum", "n": "Empatía", "def": "Percibir y comprender lo que siente otra persona desde su punto de vista."}, {"id": "escucha", "d": "hum", "n": "Escucha activa", "def": "Atender por completo lo que el otro dice, sin interrumpir ni preparar la respuesta."}, {"id": "social", "d": "hum", "n": "Inteligencia social", "def": "Entender a las personas y moverse con acierto en situaciones sociales."}, {"id": "equidad", "d": "jus", "n": "Equidad", "def": "Tratar a todos con justicia, sin que los sentimientos personales sesguen las decisiones."}, {"id": "equipo", "d": "jus", "n": "Trabajo en equipo", "def": "Ser un buen miembro de un grupo: leal, comprometido y cumplidor de tu parte."}, {"id": "liderazgo", "d": "jus", "n": "Liderazgo", "def": "Orientar a un grupo hacia una meta y ayudar a que cada uno dé lo mejor."}, {"id": "comunicacion", "d": "jus", "n": "Comunicación", "def": "Transmitir ideas de forma clara, adaptada y convincente."}, {"id": "mediacion", "d": "jus", "n": "Mediación y negociación", "def": "Encontrar acuerdos que funcionen para todas las partes."}, {"id": "desarrollar", "d": "jus", "n": "Desarrollar a otros", "def": "Ayudar a otros a aprender y crecer, reconociendo su potencial."}, {"id": "autocontrol", "d": "tem", "n": "Autocontrol", "def": "Regular lo que haces y sientes: resistir impulsos y cumplir lo que te propones."}, {"id": "prudencia", "d": "tem", "n": "Prudencia", "def": "Elegir con cuidado, valorar las consecuencias y no correr riesgos innecesarios."}, {"id": "humildad", "d": "tem", "n": "Humildad", "def": "Ver tus logros y límites con realismo, sin necesidad de destacar."}, {"id": "perdon", "d": "tem", "n": "Perdón", "def": "Soltar el resentimiento y dar otra oportunidad, sin negar el daño."}, {"id": "foco", "d": "tem", "n": "Foco y concentración", "def": "Mantener la atención en lo importante e ignorar las distracciones."}, {"id": "organizacion", "d": "tem", "n": "Organización y planificación", "def": "Ordenar tareas, tiempos y recursos para llegar a una meta."}, {"id": "flexibilidad", "d": "tem", "n": "Flexibilidad y adaptación", "def": "Cambiar de enfoque o de plan cuando la situación lo pide."}, {"id": "autoconciencia", "d": "emo", "n": "Autoconciencia emocional", "def": "Reconocer tus emociones en el momento y entender qué las provoca."}, {"id": "regulacion", "d": "emo", "n": "Regulación emocional", "def": "Gestionar tus emociones para que no te dominen, sin reprimirlas."}, {"id": "esperanza", "d": "emo", "n": "Esperanza y optimismo", "def": "Esperar lo mejor y trabajar para conseguirlo."}, {"id": "confianza", "d": "emo", "n": "Confianza en uno mismo", "def": "Creer en tu capacidad para afrontar retos y lograr lo que te propones."}, {"id": "humor", "d": "emo", "n": "Humor", "def": "Disfrutar de la risa y aliviar situaciones con ligereza."}, {"id": "proposito", "d": "tra", "n": "Sentido y propósito", "def": "Tener claro para qué haces lo que haces y orientar tu vida hacia ello."}, {"id": "gratitud", "d": "tra", "n": "Gratitud", "def": "Darte cuenta de lo bueno que recibes y agradecerlo."}, {"id": "belleza", "d": "tra", "n": "Apreciación de la belleza", "def": "Notar y valorar la belleza y la excelencia en la naturaleza, el arte o las personas."}, {"id": "conexion", "d": "tra", "n": "Conexión con algo mayor", "def": "Sentir que formas parte de algo mayor que tú: la humanidad, la naturaleza o lo espiritual."}, {"id": "ecuanimidad", "d": "tra", "n": "Ecuanimidad", "def": "Aceptar con serenidad lo que no puedes cambiar y mantener la estabilidad interior."}];
var PP_FAM_ORDER = Object.keys(PP_FAMS);
var PP_AR = {}; PP_AREAS.forEach(function(a){ PP_AR[a.id] = a; });
var PP_CP = {}; PP_CAPAS.forEach(function(c){ PP_CP[c.id] = c; });
var PP_MO = {}; PP_MOT.forEach(function(m){ PP_MO[m.id] = m; });
var PP_A_LBL = ["Nada","Poco","Algo","Bastante","Mucho"];
var PP_E_LBL = ["Vacío","Apagado","Normal","Con energía","Pleno"];
var PP_I_LBL = ["Sí","En parte","No"];
var PP_SCAN = [{v:0},{v:1,g:2.5},{v:2,g:4},{v:3,g:7.5},{v:4,g:9}];
var PP_PCOL = {exp:"#b5652a", crec:"#6a5a9e", apor:"#2f6f62"};
var PP_P = {K:2, PRIOR:5.5, HALF:30, PEN_MEDIO:.5};
var PP_CLS = {bien:["Vives con propósito","is-fort"], camino:["En construcción","is-eme"], cuesta:["Desconectada","is-des"], none:["Sin datos","is-none"]};
var PP_MSTEP = [
  {k:"e", n:"Experiencia", col:PP_PCOL.exp, q:"¿Qué experiencia quiero vivir?", d:"Describe aquello que deseas experimentar o alcanzar en tu vida.", hint:"Ej.: viajar con mis hijos a ver la aurora boreal", next:"Guardar y definir mi crecimiento"},
  {k:"c", n:"Crecimiento", col:PP_PCOL.crec, q:"¿Qué debo aprender, desarrollar, mejorar o transformar en mí para poder vivir esta experiencia?", d:"Define las habilidades y los cambios personales que necesitas trabajar para hacerla realidad. Después, añade acciones concretas.", hint:"Ej.: ser más ordenado con el dinero, aprender inglés básico y perder el miedo a volar", next:"Guardar y definir mi contribución"},
  {k:"a", n:"Contribución", col:PP_PCOL.apor, q:"¿Cómo contribuirá al mundo vivir esta experiencia y convertirme en esa persona?", d:"Reflexiona sobre cómo esta experiencia y tu evolución personal pueden aportar valor a otras personas y al mundo.", hint:"Ej.: mis hijos aprenderán que los sueños se planifican y se cumplen", next:"Guardar mi experiencia completa"}
];
var PP_EST_LBL = ["Sueño","En camino","Logrado"];
var PP_CAMPO = {e:"Experiencia", c:"Crecimiento", a:"Contribución", area:"Área", estado:"Estado", accion:"Acción", caps:"Capacidades"};
var PP_TIPO = {creado:{e:"definida",c:"definido",a:"definida"}, editado:{e:"editada",c:"editado",a:"editada"}, cambiado:{area:"cambiada",estado:"cambiado"}};

/* ---- Datos ---- */
function ppMigrarMapa(m){
  if(Array.isArray(m)) return m;
  if(!m) return [];
  return (m.exp||[]).map(function(i){ var f = (i.date||fzToday())+"T12:00:00.000Z"; return {id:i.id, e:i.t, c:"", a:"", acc:[], caps:[], area:i.area||null, estado:i.estado||1, creado:f, log:[{f:f, campo:"e", tipo:"creado", antes:null, despues:i.t}]}; });
}
function ppMem(){
  var m = state.propositoMod = state.propositoMod || {};
  if(!Array.isArray(m.logs)) m.logs = [];
  if(!m.intents || typeof m.intents!=="object") m.intents = {};
  if(m.hist===undefined) m.hist = null;
  if(typeof m.proposito!=="string") m.proposito = "";
  m.mapa = ppMigrarMapa(m.mapa);
  m.mapa.forEach(function(x){ x.acc = x.acc||[]; x.caps = x.caps||[]; x.log = x.log||[]; });
  return m;
}
function ppHasData(){ var m = ppMem(); return m.logs.length>0 || m.mapa.length>0; }
function ppPersist(){
  var m = ppMem(); m.updatedAt = nowISO();
  state.propositoModLocalAt = Date.now();
  if(state.db) uDoc("config/propositoMod").set(JSON.parse(JSON.stringify(m))).catch(function(x){ console.error("propositoMod write failed", x); });
}
var ppPersistSoon = (function(){ var d = debounce(ppPersist, 450); return function(){ state.propositoModLocalAt = Date.now(); d(); }; })();
function ppUi(){ return state.ppUi = state.ppUi || {ed:null, histOpen:{}, accOpen:{}, capOpen:{}, delPend:null, recien:null, colEd:null}; }
function ppCkNew(){ return {sel:[], d:{}, q:"", all:false, intent:"", editing:false}; }
function ppCk(){ return state.ppCk = state.ppCk || ppCkNew(); }
function ppNowISO(){ return new Date().toISOString(); }
function ppFdt(iso){ var d = new Date(iso); return pad(d.getDate())+"/"+pad(d.getMonth()+1)+"/"+d.getFullYear()+" "+pad(d.getHours())+":"+pad(d.getMinutes()); }
function ppCorto(t){ t = String(t||""); return t.length>90 ? t.slice(0, 87)+"…" : t; }
function ppUltimo(x){ return (x.log && x.log.length) ? x.log[x.log.length-1].f : x.creado; }
function ppLogCh(x, campo, tipo, antes, despues){ x.log.push({f:ppNowISO(), campo:campo, tipo:tipo, antes:antes==null?null:antes, despues:despues==null?null:despues}); }
function ppPasoListo(x, i){ return i===0 || (i===1 && x && !!x.e) || (i===2 && x && !!x.e && !!x.c); }
function ppFind(id){ return ppMem().mapa.find(function(y){ return y.id===id; }); }

/* ---- Motor (mismo cálculo que logica/motor.js) ---- */
function ppNota(it){ var m = PP_MO[it.m]; return Math.min(10, Math.max(1, .5*fzTo10(it.a) + .5*fzTo10(it.e) - (m && m.tipo==="medio" ? PP_P.PEN_MEDIO : 0))); }
function ppCompute(){
  var mem = ppMem(), hoy = fzToday(), o = {}, st = {}, pil = {exp:0, crec:0, apor:0}, r30 = 0, med30 = 0, intT = 0, intS = 0;
  PP_AREAS.forEach(function(a){ o[a.id] = {sw:0,sg:0,n:0,f30:0,nc:0,na:0}; });
  PP_MOT.forEach(function(m){ st[m.id] = {sw:0,sg:0,n:0,f30:0}; });
  mem.logs.forEach(function(l){
    var ago = fzDaysAgo(l.date, hoy), w = Math.pow(.5, ago/PP_P.HALF);
    (l.areas||[]).forEach(function(it){
      var x = o[it.id]; if(!x) return; var g = ppNota(it), m = PP_MO[it.m];
      x.sw += w; x.sg += w*g; x.n++;
      if(ago<30){ x.f30++; r30++; if(m && m.tipo==="medio") med30++; if(m && m.pilar){ pil[m.pilar]++; if(m.pilar==="crec") x.nc++; if(m.pilar==="apor") x.na++; } }
      if(st[it.m]){ st[it.m].sw += w; st[it.m].sg += w*g; st[it.m].n++; if(ago<30) st[it.m].f30++; }
    });
    if(l.intent && l.intent.v && ago<31){ intT++; intS += l.intent.v===1 ? 1 : l.intent.v===2 ? .5 : 0; }
  });
  var H = mem.hist || {};
  Object.keys(H.scan||{}).forEach(function(id){ var s = PP_SCAN[H.scan[id]]; if(s && s.g && o[id]){ o[id].sw += 1; o[id].sg += s.g; o[id].n += 1; } });
  (H.moments||[]).forEach(function(mo){
    var x = o[mo.area]; if(!x) return;
    if(mo.k==="sentido"){ x.sw += 1.5; x.sg += 1.5*9; x.n += 1; var m = PP_MO[mo.mot]; if(m && m.pilar) pil[m.pilar]++; if(st[mo.mot]){ st[mo.mot].sw += 1; st[mo.mot].sg += 9; st[mo.mot].n += 1; } }
    if(mo.k==="regla"){ x.sw += 1.5; x.sg += 1.5*4; x.n += 1; }
    if(mo.k==="gratis"){ x.sw += 1; x.sg += 9; x.n += 1; }
  });
  var areas = PP_AREAS.map(function(a){
    var x = o[a.id], C = (x.sg + PP_P.K*PP_P.PRIOR)/(x.sw + PP_P.K);
    return Object.assign({}, a, {C:C, ev:x.n, f30:x.f30, nCrec:x.nc, nApor:x.na,
      cls: x.n<1 ? "none" : C>=7 ? "bien" : C>=5 ? "camino" : "cuesta",
      conf: x.n<3 ? "Hipótesis" : (x.n<8 ? "En observación" : "Confirmada"), noPri:(H.scan||{})[a.id]===0});
  });
  var mots = PP_MOT.map(function(m){ var x = st[m.id]; return Object.assign({}, m, {E:(x.sg + PP_P.PRIOR)/(x.sw + 1), usos:x.n, f30:x.f30}); });
  return {areas:areas, mots:mots, pil:pil, r30:r30, med30:med30, intT:intT, intS:intS};
}
function ppIndice(areas){ var w = areas.filter(function(a){ return a.ev>=1; }); if(!w.length) return null; var s = 0, b = 0; w.forEach(function(a){ s += a.C*(a.f30+1); b += a.f30+1; }); return s/b; }
function ppStreak(){
  var set = {}; ppMem().logs.forEach(function(l){ set[l.date] = 1; });
  var d = new Date(), s = 0; if(!set[toISO(d)]) d.setDate(d.getDate()-1);
  while(set[toISO(d)]){ s++; d.setDate(d.getDate()-1); }
  return s;
}
function ppFrase(R){
  var mem = ppMem(), con = R.areas.filter(function(a){ return a.ev>=1; });
  if(!con.length) return "";
  var q = (mem.hist && mem.hist.q) || {};
  function byC(a, b){ return b.C-a.C; }
  function conQ(k){ return PP_AREAS.filter(function(a){ return q[a.id] && q[a.id][k]; }).map(function(a){ return R.areas.find(function(x){ return x.id===a.id; }); }).sort(byC); }
  var best = conQ("e")[0] || con.slice().sort(byC)[0];
  var crecA = conQ("c")[0] || con.slice().sort(function(a, b){ return b.nCrec-a.nCrec || byC(a, b); }).find(function(a){ return a.id!==best.id; }) || best;
  var aporA = conQ("a")[0] || con.slice().sort(function(a, b){ return b.nApor-a.nApor || byC(a, b); }).find(function(a){ return a.id!==best.id && a.id!==crecA.id; }) || crecA;
  function cl(t){ t = String(t).trim().replace(/[.]$/, ""); return t.charAt(0).toUpperCase()+t.slice(1); }
  var comp = mem.mapa.filter(function(x){ return x.e && x.c && x.a; });
  var ch = comp.filter(function(x){ return x.estado!==3; }).sort(function(p, r){ return ppUltimo(r)<ppUltimo(p) ? -1 : 1; })[0] || comp[0];
  var soloE = mem.mapa.find(function(x){ return x.e && x.estado!==3; });
  var ex = ch ? cl(ch.e) : soloE ? cl(soloE.e) : (q[best.id] && q[best.id].e) ? cl(q[best.id].e) : "Más momentos plenos en "+emLow(best.n);
  var cr = ch ? cl(ch.c) : (q[crecA.id] && q[crecA.id].c) ? cl(q[crecA.id].c) : "Crecer en "+emLow(crecA.n);
  var ap = ch ? cl(ch.a) : (q[aporA.id] && q[aporA.id].a) ? cl(q[aporA.id].a) : "Aportar a los demás a través de "+emLow(aporA.n);
  return "Vivir: "+ex+".\nCrecer: "+cr.replace(/^Crecer en/, "En")+".\nAportar: "+ap.replace(/^Aportar a/, "A")+".";
}
function ppHabituales(){
  var n = {}; ppMem().logs.forEach(function(l){ (l.areas||[]).forEach(function(i){ n[i.id] = (n[i.id]||0)+1; }); });
  var top = Object.keys(n).filter(function(id){ return PP_AR[id]; }).sort(function(a, b){ return n[b]-n[a]; }).slice(0, 8);
  ["carrera","familia","salud","amistades","pareja","habilidades","creativa","intelectual"].forEach(function(id){ if(top.length<8 && top.indexOf(id)<0 && PP_AR[id]) top.push(id); });
  return top;
}
function ppPendingIntent(){
  var hoy = fzToday();
  return ppMem().logs.filter(function(l){ return l.date<hoy && fzDaysAgo(l.date, hoy)<=2 && l.intent && l.intent.t && !l.intent.v; }).sort(function(a, b){ return a.date<b.date ? 1 : -1; })[0];
}

/* ---- Cabecera ---- */
function ppView(){
  var v = diarioModuleView();
  if(v!=="comunidad" && PP_TABS.every(function(t){ return t.id!==v; })) v = "inicio";
  return v;
}
function ppTabLabel(id){ var t = PP_TABS.find(function(x){ return x.id===id; }); return t ? t.label : ""; }
function ppHeadHTML(view){
  var inAn = PP_ANALISIS.indexOf(view)>=0;
  var where = view==="inicio" || view==="comunidad" ? '' : ' · '+(inAn ? 'Biblioteca › ' : '')+esc(ppTabLabel(view));
  function tab(t){ return '<button type="button" class="text-tab'+(view===t.id?' active':'')+'" data-diario-module-tab="'+t.id+'" role="tab" aria-selected="'+(view===t.id)+'">'+esc(t.label)+'</button>'; }
  var main = PP_TABS.filter(function(t){ return PP_ANALISIS.indexOf(t.id)<0; }).map(tab).join('');
  var dd = '<div class="fz-dd'+(inAn?' is-active':'')+'">'+
      '<button type="button" class="text-tab fz-dd-btn'+(inAn?' active':'')+'" data-fz-dd aria-haspopup="true" aria-expanded="false">Biblioteca '+iconSVG('chevronDown',13)+'</button>'+
      '<div class="fz-dd-menu" role="menu">'+PP_ANALISIS.map(function(id){
        return '<button type="button" role="menuitem" class="fz-dd-item'+(view===id?' is-on':'')+'" data-diario-module-tab="'+id+'">'+esc(ppTabLabel(id))+'</button>';
      }).join('')+'</div>'+
    '</div>';
  return '<div class="card icp-greeting-card">'+
    '<div class="row between" style="align-items:flex-start;gap:14px;">'+
      '<div><h1 class="icp-greeting-title">Hola, '+esc(profileDisplayName())+'</h1>'+
        '<p class="sub fz-where" style="margin:6px 0 0;">Estás en <b>Propósito</b>'+where+'</p></div>'+
      '<div class="row" style="gap:8px;align-items:center;flex:none;">'+
        '<button type="button" class="icp-head-cta-info icp-comunidad-btn" data-diario-module-tab="comunidad" aria-label="Comunidad" title="Comunidad">'+iconSVG('users',14)+'</button>'+
        '<span class="icp-streak-pill">'+iconSVG('flame',14)+'<span>'+tvDaysLabel(diarioStreakDays())+' de racha</span></span>'+
      '</div>'+
    '</div>'+
    '<div class="text-tabs val-tabs fz-tabs" style="padding:0;margin-top:18px;" role="tablist" aria-label="Propósito">'+main+dd+'</div>'+
  '</div>';
}
function ppKpisHTML(R){
  var idx = ppIndice(R.areas), M = ppMem().mapa;
  return '<div class="val-kpis fz-kpis">'+
    '<div><b>'+ppStreak()+'</b><span>días seguidos</span></div>'+
    '<div><b>'+ppMem().logs.length+'</b><span>registros</span></div>'+
    '<div><b>'+M.length+'</b><span>experiencias en tu registro</span></div>'+
    '<div><b>'+(idx ? fzNum(idx) : '—')+'</b><span>índice de propósito</span></div>'+
  '</div>';
}

/* ---- Inicio ---- */
var PP_INICIO_CARDS = [
  {id:"descripcion", label:"Descripción", icon:"info", color:"#B79CEA"},
  {id:"actividades", label:"Meditaciones", icon:"play", color:"#C4B0EE"},
  {id:"registro", label:"Registro", icon:"target", color:"#D3C5F1"},
  {id:"hoy", label:"Tareas diarias", icon:"edit", color:"#A98BE0"},
  {id:"areas", label:"Mis áreas", icon:"compass", color:"#8E6AD6"},
  {id:"resultados", label:"Resultados", icon:"trophy", color:"#6A47B8"}
];
function ppInicioHTML(){
  var R = ppCompute(), todayLog = ppMem().logs.find(function(l){ return l.date===fzToday(); });
  var cards = ppInicioCardsHTML();
  var next = !ppMem().mapa.length ? {t:'Empieza por «Registro»', d:'Define una experiencia que quieres vivir, el crecimiento que necesitas para lograrla y lo que aportará al mundo.', go:'registro', b:'Ir a Registro'}
    : !todayLog ? {t:'Tu registro de hoy', d:'En menos de un minuto: a qué dedicaste tu energía, por qué lo hiciste y cómo te fue.', go:'hoy', b:'Registrar hoy'}
    : {t:'Registro de hoy completado', d:'Mira tu propósito en tres columnas, tus pilares y las áreas que conviene reconectar.', go:'resultados', b:'Ver mis resultados'};
  return diarioInicioCarouselHTML(cards, "proposito")+
    '<div class="val-page fz-page"><section class="card fz-next">'+
      '<div class="fz-next-t"><h3>'+esc(next.t)+'</h3><p class="sub">'+esc(next.d)+'</p></div>'+
      '<button type="button" class="btn primary" data-diario-module-tab="'+next.go+'">'+esc(next.b)+'</button>'+
    '</section>'+
    '<section class="card">'+ppKpisHTML(R)+'</section></div>';
}

/* ---- Descripción ---- */
function ppDescripcionHTML(){
  function step(n, t, d, go){ return '<li class="fz-step"><span class="val-step-n">'+n+'</span><div><b>'+esc(t)+'</b><p class="sub">'+esc(d)+'</p><button type="button" class="fz-link" data-diario-module-tab="'+go+'">Ir a '+esc(t)+' '+iconSVG('chevronRight',13)+'</button></div></li>'; }
  function cls(c, t, d){ return '<div class="fz-res '+c+'"><b>'+esc(t)+'</b><p>'+esc(d)+'</p></div>'; }
  return '<section class="card val-hero">'+
      '<h2 class="val-hero-t">Descubre qué da sentido a tu vida</h2>'+
      '<p>Tu propósito no es una frase que se encuentra de golpe: se construye con lo que haces cada día. The Value te ayuda a ver en qué áreas de tu vida pones tu energía, si lo haces por algo que te importa o por inercia, y a escribir, poco a poco, tu propia frase de propósito.</p>'+
      '<div class="val-hero-stats"><div><b>12</b><span>áreas de vida</span></div><div><b>3</b><span>pilares</span></div><div><b>1 min</b><span>al día</span></div></div>'+
      '<button type="button" class="btn primary" data-diario-module-tab="'+(ppMem().mapa.length ? 'hoy' : 'registro')+'">'+iconSVG('play',14)+'<span>'+(ppHasData() ? 'Seguir' : 'Empezar')+'</span></button>'+
    '</section>'+
    '<section class="card"><h3>Las 3 preguntas más importantes</h3><p class="sub">Todo lo que da sentido a una vida cabe en tres preguntas: <b>¿qué quieres vivir?</b>, <b>¿cómo quieres crecer?</b> y <b>¿cómo quieres aportar?</b> Las responderás en «Registro», y cada día verás cómo las vives en las 12 áreas de tu vida.</p>'+
      '<div class="pp-legend">'+PP_MSTEP.map(function(s, i){ return '<span><i style="background:'+s.col+'"></i>'+(i+1)+'. '+esc(s.n)+'</span>'; }).join('<span class="pp-arrow">→</span>')+'</div></section>'+
    '<div class="val-desc-grid">'+
      '<section class="card"><h3>Qué vas a hacer</h3><ol class="fz-steps">'+
        step(1, "Registro", "Por cada experiencia que quieres vivir, define el crecimiento que necesitas para lograrla y, después, cómo aportará al mundo. Es el registro detallado de tu propósito.", "registro")+
        step(2, "Tareas diarias", "Cada día, en menos de un minuto: elige a qué dedicaste tu energía, por qué lo hiciste, cuánto te acercó a la vida que quieres y cómo te sentiste. Si quieres, deja una intención para mañana.", "hoy")+
        step(3, "Mis áreas", "Verás tus 12 áreas con una nota de 1 a 10 de cuánto vives con propósito en cada una.", "areas")+
        step(4, "Resultados", "Tu propósito en tres columnas, tu frase de propósito, tus tres pilares, las áreas que conviene reconectar y cuánto te mueves por fines o por medios.", "resultados")+
      '</ol></section>'+
      '<section class="card"><h3>Qué significan tus resultados</h3>'+
        cls("is-fort", "Vives con propósito", "Lo que haces en esta área te acerca a la vida que quieres y te llena.")+
        cls("is-eme", "En construcción", "Hay momentos con sentido, pero aún no es lo habitual.")+
        cls("is-learn", "Desconectada", "Lo que haces aquí te aleja de lo que quieres o te deja vacío. Aquí está tu mayor margen.")+
        '<p class="sub" style="margin-top:10px;">Al principio verás muchas «hipótesis»: es normal. Con los días, los resultados se confirman.</p>'+
      '</section>'+
    '</div>'+
    '<div class="val-desc-grid">'+
      '<section class="card"><h3>Fines y medios</h3>'+
        cls("is-fort", "Un fin", "Lo que haces porque te hace sentir vivo, te hace crecer, aporta a otros, va con tus valores o te apasiona. Esto construye tu propósito.")+
        cls("is-apr", "Un medio", "Lo que haces por obligación, dinero o estatus, por quedar bien o por costumbre. No está mal, pero no da sentido por sí solo. La app te ayudará a ver para qué lo haces.")+
      '</section>'+
      '<section class="card"><h3>Las 12 áreas de vida</h3><div class="fz-doms">'+PP_FAM_ORDER.map(function(k){ var f = PP_FAMS[k]; return '<div class="fz-dom-card"><span class="fz-dot" style="background:'+f.col+'"></span><div><b>'+esc(f.n)+'</b><span>'+esc(PP_AREAS.filter(function(a){ return a.f===k; }).map(function(a){ return a.n; }).join(", "))+'</span></div></div>'; }).join('')+'</div></section>'+
    '</div>'+
    '<section class="card"><h3>Ten en cuenta</h3><ul class="val-list is-muted">'+
      '<li>No hay un único propósito escondido que tengas que descubrir. El tuyo puede cambiar con la vida, y está bien.</li>'+
      '<li>Tus respuestas son privadas: solo las ves tú. Puedes descargarlas o borrarlas desde Configuración.</li>'+
      '<li>The Value es una herramienta para conocerte mejor, no un test psicológico ni un tratamiento.</li>'+
      '<li>Si te sientes vacío a menudo, habla con un profesional. Si en algún momento piensas en hacerte daño, llama al <b>024</b> (gratuito, 24 horas). En una emergencia, al <b>112</b>.</li>'+
    '</ul></section>';
}

/* ---- Registro (formulario en tres pasos) ---- */
function ppCapTags(x){ var c = x.caps||[]; return c.length ? '<div class="fz-tags">'+c.map(function(id){ return PP_CP[id] ? '<span class="fz-tag is-dorm">'+esc(PP_CP[id].n)+'</span>' : ''; }).join('')+'</div>' : ''; }
function ppCapBox(sel, act){
  var h = '<div class="pp-capbox"><div class="fz-res-top"><b>¿Qué capacidades necesitas para lograr esta experiencia?</b><span class="pp-capn">'+sel.length+' elegidas</span></div>'+
    '<p class="sub">Elige las que tendrás que usar o desarrollar. Mantén el dedo o el ratón encima para ver qué significa cada una.</p>';
  Object.keys(PP_CAPDOMS).forEach(function(k){
    var d = PP_CAPDOMS[k];
    h += '<div class="fz-dom"><span class="fz-dot" style="background:'+d.col+'"></span>'+esc(d.n)+'</div><div class="fz-chips">'+PP_CAPAS.filter(function(c){ return c.d===k; }).map(function(c){
      var on = sel.indexOf(c.id)>=0;
      return '<button type="button" class="val-fchip fz-chip'+(on?' is-on':'')+'" title="'+esc(c.def)+'" data-pp="'+act+':'+c.id+'" aria-pressed="'+on+'">'+esc(c.n)+'</button>';
    }).join('')+'</div>';
  });
  return h+'</div>';
}
function ppAccList(x, inpId){
  return (x.acc||[]).map(function(a){
    return '<div class="pp-acc"><label><input type="checkbox" data-pp-acc-tog="'+x.id+':'+a.id+'"'+(a.ok?' checked':'')+'><span class="'+(a.ok?'is-done':'')+'">'+esc(a.t)+'</span></label><button type="button" class="fz-link is-danger" data-pp="delacc:'+x.id+':'+a.id+'">Quitar</button></div>';
  }).join('')+
  '<div class="pp-acc-add"><input type="text" class="fz-input" id="'+inpId+'" data-pp-acc-inp="'+x.id+'" maxlength="160" placeholder="Ej.: ahorrar 100 € al mes"><button type="button" class="btn" data-pp="addacc:'+x.id+':'+inpId+'">Añadir</button></div>';
}
function ppRegistroHTML(){
  var U = ppUi(), M = ppMem().mapa;
  if(!U.ed) U.ed = {id:null, step:0, modo:"nuevo"};
  var ed = U.ed, x = ed.id ? ppFind(ed.id) : null;
  if(ed.id && !x){ U.ed = ed = {id:null, step:0, modo:"nuevo"}; }
  var st = PP_MSTEP[ed.step];
  var h = '<section class="card"><h3>El registro de tu propósito</h3><p class="sub">Cada experiencia que quieres vivir te pide <b>crecer</b>, y ese crecimiento te permite <b>aportar</b>. Por eso cada experiencia se define en orden: primero <b>qué quieres vivir</b>, después <b>en quién debes convertirte</b> para lograrlo y, al final, <b>qué aportará al mundo</b>.</p>'+
    '<div class="pp-legend">'+PP_MSTEP.map(function(s, i){ return '<span><i style="background:'+s.col+'"></i>'+(i+1)+'. '+esc(s.n)+'</span>'; }).join('<span class="pp-arrow">→</span>')+'</div></section>';
  h += '<section class="card pp-wz" style="border-top:4px solid '+st.col+'">'+
    '<div class="pp-steps">'+PP_MSTEP.map(function(s, i){
      var hecho = x && x[s.k], act = i===ed.step, ok = ppPasoListo(x, i);
      return '<span class="pp-step'+(act?' is-act':hecho?' is-done':'')+'" style="'+(act?'background:'+s.col+';':'')+'">'+(hecho && !act ? '✓ ' : ok ? '' : '🔒 ')+(i+1)+'. '+esc(s.n)+'</span>';
    }).join('')+'</div>'+
    '<span class="fz-stepk" style="color:'+st.col+'">'+(!ed.id ? 'Nueva experiencia · ' : '')+'Paso '+(ed.step+1)+' de 3 · '+esc(st.n)+(ed.modo==="editar" ? ' · editando' : '')+'</span>'+
    '<h3>'+esc(st.q)+'</h3><p class="sub">'+esc(st.d)+'</p>';
  if(ed.step>=1) h += '<div class="fz-res" style="border-left-color:'+PP_PCOL.exp+'"><div class="fz-lbl" style="margin-top:0">Experiencia</div><p>'+esc(x.e)+'</p></div>';
  if(ed.step>=2) h += '<div class="fz-res" style="border-left-color:'+PP_PCOL.crec+';margin-top:8px"><div class="fz-lbl" style="margin-top:0">Crecimiento</div><p>'+esc(x.c)+'</p>'+ppCapTags(x)+'</div>';
  var val = ed.draft!=null ? ed.draft : (x ? x[st.k] : "");
  h += '<textarea class="fz-input pp-ta" id="pp-wz" rows="3" placeholder="'+esc(st.hint)+'">'+esc(val||"")+'</textarea>';
  if(ed.step===0){
    var arSel = ed.area!==undefined ? ed.area : (x ? x.area : null);
    h += '<select class="fz-input" id="pp-wzarea"><option value="">Área de vida (opcional)</option>'+PP_AREAS.map(function(a){ return '<option value="'+a.id+'"'+(arSel===a.id?' selected':'')+'>'+esc(a.n)+'</option>'; }).join('')+'</select>';
  }
  if(ed.step===1){
    h += ppCapBox(ed.caps!=null ? ed.caps : ((x && x.caps) || []), "capwz");
    if(x && x.c) h += '<p class="fz-q">Acciones concretas (opcional)</p>'+ppAccList(x, "pp-wzacc");
    else h += '<p class="sub" style="margin-top:10px;">Cuando guardes tu crecimiento podrás añadir acciones concretas.</p>';
  }
  h += '<div class="row" style="gap:8px;margin-top:14px;flex-wrap:wrap;"><button type="button" class="btn primary" style="background:'+st.col+';border-color:'+st.col+'" data-pp="paso:0">'+esc(ed.modo==="editar" ? "Guardar cambios" : st.next)+'</button>'+
    (ed.id ? '<button type="button" class="btn" data-pp="edclose:0">'+(ed.modo==="editar" ? 'Cancelar' : 'Terminar más tarde')+'</button>' : '')+'</div>';
  if(ed.modo==="nuevo" && ed.step===2) h += '<p class="sub" style="margin-top:8px;">La contribución se habilita solo cuando has definido tu crecimiento.</p>';
  h += '</section>';
  if(M.length) h += '<p class="sub" style="text-align:center;">Tus experiencias guardadas están en <button type="button" class="fz-link" data-diario-module-tab="resultados">Biblioteca › Resultados</button>.</p>';
  return h;
}

/* ---- Hoy ---- */
function ppChipHTML(a, on, disabled){
  return '<button type="button" class="val-fchip fz-chip'+(on?' is-on':'')+'" data-pp="tog:'+a.id+'"'+(disabled?' disabled':'')+' aria-pressed="'+on+'"><span class="fz-dot" style="background:'+PP_FAMS[a.f].col+'"></span>'+esc(a.n)+'</button>';
}
function ppChipsListHTML(){
  var ck = ppCk();
  function chip(a){ var on = ck.sel.indexOf(a.id)>=0; return ppChipHTML(a, on, !on && ck.sel.length>=2); }
  if(ck.q){
    var q = fzNorm(ck.q), m = PP_AREAS.filter(function(a){ return fzNorm(a.n+" "+a.desc).indexOf(q)>=0; });
    return m.length ? '<div class="fz-chips">'+m.map(chip).join('')+'</div>' : '<p class="sub">No hay ningún área con «'+esc(ck.q)+'».</p>';
  }
  if(ck.all){
    return PP_FAM_ORDER.map(function(k){ var f = PP_FAMS[k]; return '<div class="fz-dom"><span class="fz-dot" style="background:'+f.col+'"></span>'+esc(f.n)+'</div><div class="fz-chips">'+PP_AREAS.filter(function(a){ return a.f===k; }).map(chip).join('')+'</div>'; }).join('')+
      '<button type="button" class="fz-link" data-pp="all:0">Ver solo mis habituales</button>';
  }
  var top = ppHabituales(), extra = ck.sel.filter(function(id){ return top.indexOf(id)<0; });
  return '<div class="fz-dom">Tus habituales</div><div class="fz-chips">'+top.concat(extra).map(function(id){ return chip(PP_AR[id]); }).join('')+'</div>'+
    '<button type="button" class="fz-link" data-pp="all:1">Ver todas (12)</button>';
}
function ppScaleHTML(labels, cur, act, id){
  return '<div class="fz-scale">'+labels.map(function(l, i){
    return '<button type="button" class="fz-sc'+(cur===i+1?' is-on':'')+'" data-pp="'+act+':'+id+':'+(i+1)+'" aria-pressed="'+(cur===i+1)+'"><b>'+(i+1)+'</b><span>'+esc(l)+'</span></button>';
  }).join('')+'</div>';
}
function ppHoyHTML(){
  var mem = ppMem(), ck = ppCk(), hoy = fzToday(), todayLog = mem.logs.find(function(l){ return l.date===hoy; });
  var h = '<section class="card">'+ppKpisHTML(ppCompute())+'</section>';
  var pi = ppPendingIntent();
  if(pi){ var dA = fzDaysAgo(pi.date, hoy);
    h += '<section class="card"><span class="fz-stepk">'+(dA===1 ? 'Ayer' : 'Hace '+dA+' días')+' te propusiste</span><h3>«'+esc(pi.intent.t)+'»</h3><p class="sub">¿Lo hiciste?</p>'+
      '<div class="fz-pair is-3">'+PP_I_LBL.map(function(l, i){ return '<button type="button" class="fz-pair-b" data-pp="ans:'+pi.date+':'+(i+1)+'">'+esc(l)+'</button>'; }).join('')+'</div></section>'; }
  if(!mem.mapa.length) h += '<section class="card fz-banner"><div class="val-notice">'+iconSVG('target',18)+'<div><b>Empieza por «Registro»</b><p class="sub">Define una experiencia que quieres vivir, el crecimiento que necesitas para lograrla y lo que aportará al mundo. A tu ritmo, cuando quieras.</p><button type="button" class="btn" data-diario-module-tab="registro" style="margin-top:10px;">Ir a Registro</button></div></div></section>';
  if(todayLog && !ck.editing){
    return h + '<section class="card val-empty fz-done">'+iconSVG('check',30)+'<h3>Registro de hoy completado</h3>'+
      '<p class="sub">Hoy pusiste tu energía en: '+esc(todayLog.areas.map(function(i){ return PP_AR[i.id] ? emLow(PP_AR[i.id].n) : i.id; }).join(" y "))+'.'+(todayLog.intent && todayLog.intent.t ? '<br>Mañana: «'+esc(todayLog.intent.t)+'».' : '')+'</p>'+
      '<div class="row" style="gap:8px;justify-content:center;flex-wrap:wrap;"><button type="button" class="btn primary" data-diario-module-tab="resultados">Ver mis resultados</button><button type="button" class="btn" data-pp="edit:0">Editar</button></div></section>';
  }
  h += '<section class="card"><span class="fz-stepk">Paso 1 de 3 · 10 segundos</span><h3>¿A qué dedicaste hoy tu energía?</h3><p class="sub">Elige una o dos áreas de tu vida donde hiciste algo que importa.</p>'+
    '<label class="fz-search">'+iconSVG('search',15)+'<input type="search" id="pp-q" placeholder="Buscar un área…" value="'+esc(ck.q||"")+'" aria-label="Buscar un área"></label>'+
    '<div id="pp-chips-box">'+ppChipsListHTML()+'</div></section>';
  if(ck.sel.length){
    h += '<section class="card"><span class="fz-stepk">Paso 2 de 3 · 40 segundos</span><h3>¿Por qué lo hiciste y cómo te fue?</h3>';
    ck.sel.forEach(function(id){
      var a = PP_AR[id], d = ck.d[id] || (ck.d[id] = {t:""});
      h += '<div class="fz-rate"><h4>'+esc(a.n)+'</h4>'+
        '<input type="text" class="fz-input" data-pp-t="'+id+'" maxlength="200" placeholder="Qué hiciste, en una frase (opcional)" value="'+esc(d.t||"")+'">'+
        '<p class="fz-q">¿Por qué lo hiciste?</p><div class="fz-chips">'+PP_MOT.map(function(m){
          var on = d.m===m.id; return '<button type="button" class="val-fchip fz-chip'+(on?' is-on':'')+(m.tipo==="medio"?' is-risk':'')+'" data-pp="m:'+id+':'+m.id+'" title="'+esc(m.def)+'" aria-pressed="'+on+'">'+esc(m.n)+'</button>';
        }).join('')+'</div>'+
        (d.m && PP_MO[d.m].tipo==="medio" ? '<p class="sub" style="margin-top:8px;">Es un medio, no un fin. No pasa nada: pregúntate para qué te sirve.</p>' : '')+
        '<p class="fz-q">¿Cuánto te acercó a la vida que quieres?</p>'+ppScaleHTML(PP_A_LBL, d.a, "a", id)+
        '<p class="fz-q">¿Cómo te sentiste haciéndolo?</p>'+ppScaleHTML(PP_E_LBL, d.e, "e", id)+'</div>';
    });
    h += '</section>';
    h += '<section class="card"><span class="fz-stepk">Paso 3 de 3 · 10 segundos · opcional</span><h3>¿Qué harás mañana con propósito?</h3><p class="sub">Una sola cosa, pequeña y concreta. Mañana te preguntaremos si la hiciste.</p>'+
      '<input type="text" class="fz-input" id="pp-intent" maxlength="200" placeholder="Ej.: llamar a mi madre sin prisas" value="'+esc(ck.intent||"")+'"></section>';
    var ok = ck.sel.every(function(id){ var d = ck.d[id]; return d && d.m && d.a && d.e; });
    h += '<div class="fz-savebar"><button type="button" class="btn primary" data-pp="save:0"'+(ok?'':' disabled')+'>'+iconSVG('check',15)+'<span>Guardar registro de hoy</span></button>'+(ok?'':'<span class="sub">Responde las tres preguntas de cada área.</span>')+'</div>';
  }
  return h;
}

/* ---- Mis áreas ---- */
function ppEmptyHTML(msg){
  return '<section class="card val-empty">'+iconSVG('target',30)+'<h3>Aún no hay datos</h3><p class="sub">'+esc(msg)+'</p>'+
    '<div class="row" style="gap:8px;justify-content:center;flex-wrap:wrap;"><button type="button" class="btn primary" data-diario-module-tab="hoy">Registrar hoy</button><button type="button" class="btn" data-diario-module-tab="registro">Ir a Registro</button></div></section>';
}
function ppAreasHTML(){
  if(!ppHasData()) return ppEmptyHTML("Haz tu primer registro en «Tareas diarias» o define una experiencia en «Registro» para ver tus 12 áreas con su nota.");
  var R = ppCompute(), sort = state.ppSort || "nota", M = ppMem().mapa;
  function row(a){
    var col = PP_FAMS[a.f].col, nm = M.filter(function(x){ return x.area===a.id; }).length;
    return '<div class="fz-cap">'+
      '<div class="fz-cap-h"><span class="fz-dot" style="background:'+col+'"></span><b>'+esc(a.n)+'</b><span class="fz-score'+(a.ev?'':' is-muted')+'">'+fzNum(a.C)+'</span></div>'+
      '<p class="sub">'+esc(a.desc)+'</p>'+
      '<div class="fz-bars"><span>Propósito</span><div class="fz-bar"><i style="width:'+(a.C*10)+'%;background:'+col+'"></i></div></div>'+
      '<div class="fz-tags">'+(nm ? '<span class="fz-tag is-dorm">'+nm+' en tu registro</span>' : '')+'<span class="fz-tag '+PP_CLS[a.cls][1]+'">'+PP_CLS[a.cls][0]+'</span>'+
        (a.noPri ? '<span class="fz-tag is-conf">No es prioridad ahora</span>' : '')+
        (a.f30 ? '<span class="fz-tag is-conf">'+a.f30+' '+(a.f30===1?'vez':'veces')+' este mes</span>' : '')+
        (a.ev ? '<span class="fz-tag is-conf">'+a.conf+'</span>' : '')+'</div>'+
    '</div>';
  }
  var body;
  if(sort==="nota") body = '<div class="fz-cap-grid">'+R.areas.slice().sort(function(a, b){ return ((b.ev>0)-(a.ev>0)) || (b.C-a.C); }).map(row).join('')+'</div>';
  else body = PP_FAM_ORDER.map(function(k){ var f = PP_FAMS[k]; return '<div class="fz-dom"><span class="fz-dot" style="background:'+f.col+'"></span>'+esc(f.n)+'</div><div class="fz-cap-grid">'+R.areas.filter(function(a){ return a.f===k; }).map(row).join('')+'</div>'; }).join('');
  return '<section class="card"><div class="row between" style="gap:12px;flex-wrap:wrap;align-items:flex-end;"><div><h3>Tus 12 áreas de vida</h3><p class="sub">La nota de 1 a 10 mide cuánto vives con propósito en cada área: cuánto te acerca a la vida que quieres y cómo te sientes. Sin datos, todas parten de 5,5.</p></div>'+
    '<div class="seg fz-seg" role="group" aria-label="Ordenar"><button type="button" class="fz-seg-b'+(sort==="nota"?' is-on':'')+'" data-pp="sort:nota">Por nota</button><button type="button" class="fz-seg-b'+(sort==="grupo"?' is-on':'')+'" data-pp="sort:grupo">Por grupo</button></div></div>'+
    body+'</section>';
}

/* ---- Resultados ---- */
function ppHistHTML(x){
  return '<div class="pp-hist">'+x.log.slice().sort(function(p, q){ return p.f<q.f ? 1 : -1; }).map(function(l){
    var t;
    if(l.campo==="caps"){
      if(l.tipo==="cambiado"){ var a = l.antes||[], d = l.despues||[], mas = d.filter(function(i){ return a.indexOf(i)<0; }), menos = a.filter(function(i){ return d.indexOf(i)<0; });
        t = 'Capacidades cambiadas'+(mas.length ? '<br><span class="sub">Añadidas: '+esc(mas.map(function(i){ return PP_CP[i] ? PP_CP[i].n : i; }).join(", "))+'</span>' : '')+(menos.length ? '<br><span class="sub">Quitadas: '+esc(menos.map(function(i){ return PP_CP[i] ? PP_CP[i].n : i; }).join(", "))+'</span>' : ''); }
      else t = 'Capacidad '+esc(l.tipo)+' «'+esc(PP_CP[l.despues] ? PP_CP[l.despues].n : l.despues)+'»';
    } else {
      t = esc(PP_CAMPO[l.campo]||l.campo)+' '+esc((PP_TIPO[l.tipo] && PP_TIPO[l.tipo][l.campo]) || l.tipo);
      if(l.campo==="area") t += ' ('+esc(l.antes && PP_AR[l.antes] ? PP_AR[l.antes].n : "sin área")+' → '+esc(l.despues && PP_AR[l.despues] ? PP_AR[l.despues].n : "sin área")+')';
      else if(l.campo==="estado") t += ' ('+esc(PP_EST_LBL[l.antes-1]||"–")+' → '+esc(PP_EST_LBL[l.despues-1]||"")+')';
      else if(l.tipo==="editado") t += '<br><span class="sub">Antes: «'+esc(ppCorto(l.antes))+'»<br>Ahora: «'+esc(ppCorto(l.despues))+'»</span>';
      else if(l.despues) t += ' «'+esc(ppCorto(l.despues))+'»';
    }
    return '<div class="pp-hist-i"><b>'+ppFdt(l.f)+'</b> · '+t+'</div>';
  }).join('')+'</div>';
}
function ppColsHTML(){
  var U = ppUi(), mem = ppMem();
  var M = mem.mapa.slice().sort(function(p, q){ return (p.id===U.recien ? -1 : q.id===U.recien ? 1 : 0) || ((p.estado===3)-(q.estado===3)) || (ppUltimo(q)<ppUltimo(p) ? -1 : 1); });
  var h = '<section class="card"><h3>Tu propósito en tres columnas</h3><p class="sub">Cada experiencia que quieres vivir te pide crecer, y ese crecimiento te permite aportar.</p>';
  if(!M.length) return h+'<p class="sub">Aún no has definido ninguna experiencia.</p><button type="button" class="fz-link" data-diario-module-tab="registro">Ir a Registro '+iconSVG('chevronRight',13)+'</button></section>';
  h += '<div class="pp-cols pp-colhead">'+PP_MSTEP.map(function(s){ return '<div class="pp-colh" style="background:'+s.col+'">'+esc(s.n)+'</div>'; }).join('')+'</div>';
  M.forEach(function(x){
    var nuevo = x.id===U.recien, nAcc = (x.acc||[]).length;
    h += '<div class="pp-exp'+(nuevo?' is-new':'')+'" id="pp-row-'+x.id+'"><div class="pp-cols">'+PP_MSTEP.map(function(s, i){
      var cambios = x.log.filter(function(l){ return l.campo===s.k; }), ult = cambios[cambios.length-1];
      if(U.colEd && U.colEd.id===x.id && U.colEd.k===s.k) return '<div class="pp-colc is-edit" style="border-top-color:'+s.col+'"><span class="pp-colk" style="color:'+s.col+'">'+esc(s.n)+'</span><textarea class="fz-input pp-ta" id="pp-ce-'+x.id+'-'+s.k+'" rows="4">'+esc(x[s.k]||"")+'</textarea>'+
        '<button type="button" class="btn primary" style="background:'+s.col+';border-color:'+s.col+'" data-pp="cellsave:'+x.id+':'+s.k+'">Guardar</button><button type="button" class="fz-link" data-pp="cellcancel:0">Cancelar</button></div>';
      if(!x[s.k]){ var ok = ppPasoListo(x, i); return '<div class="pp-colc is-empty"><span class="pp-colk">'+esc(s.n)+'</span>'+(ok ? 'Pendiente<br><button type="button" class="fz-link" data-pp="celled:'+x.id+':'+s.k+'">Definir</button>' : '🔒 Se habilita al definir '+(i===2 ? 'el crecimiento' : 'la experiencia'))+'</div>'; }
      return '<div class="pp-colc" style="border-top-color:'+s.col+'"><span class="pp-colk" style="color:'+s.col+'">'+esc(s.n)+'</span><p>'+esc(x[s.k])+'</p>'+
        (i===0 ? '<div class="fz-tags"><span class="fz-tag '+(x.estado===3 ? 'is-fort' : x.estado===2 ? 'is-eme' : 'is-conf')+'">'+PP_EST_LBL[(x.estado||1)-1]+'</span>'+(x.area && PP_AR[x.area] ? '<span class="fz-tag is-conf">'+esc(PP_AR[x.area].n)+'</span>' : '')+'</div>' : '')+
        (i===1 ? ppCapTags(x) : '')+(i===1 && nAcc ? '<p class="pp-cmeta">'+x.acc.filter(function(a){ return a.ok; }).length+'/'+nAcc+' acciones</p>' : '')+
        '<p class="pp-cmeta">'+(cambios.length>1 ? (cambios.length-1)+' '+(cambios.length===2 ? 'cambio' : 'cambios')+' · último '+ppFdt(ult.f) : ult ? 'Definido el '+ppFdt(ult.f) : '')+'</p>'+
        '<button type="button" class="fz-link" data-pp="celled:'+x.id+':'+s.k+'">Editar</button></div>';
    }).join('')+'</div>'+
    (nuevo ? '<p class="pp-new">'+iconSVG('check',13)+' Acabas de completar esta experiencia</p>' : '')+
    '<div class="fz-pair is-3 pp-est">'+PP_EST_LBL.map(function(l, j){ return '<button type="button" class="fz-pair-b'+((x.estado||1)===j+1?' is-on':'')+'" data-pp="est:'+x.id+':'+(j+1)+'">'+esc(l)+'</button>'; }).join('')+'</div>'+
    '<div class="pp-links">'+
      (x.c ? '<button type="button" class="fz-link" data-pp="tcap:'+x.id+'">'+(U.capOpen[x.id] ? 'Ocultar' : 'Ver')+' capacidades ('+(x.caps||[]).length+')</button>' : '')+
      (x.c ? '<button type="button" class="fz-link" data-pp="tacc:'+x.id+'">'+(U.accOpen[x.id] ? 'Ocultar' : 'Ver')+' acciones ('+nAcc+')</button>' : '')+
      '<button type="button" class="fz-link" data-pp="thist:'+x.id+'">'+(U.histOpen[x.id] ? 'Ocultar' : 'Ver')+' historial ('+x.log.length+')</button>'+
      '<button type="button" class="fz-link is-danger" data-pp="delexp:'+x.id+'">'+(U.delPend===x.id ? '¿Seguro? Pulsa otra vez' : 'Eliminar')+'</button>'+
    '</div>'+
    (U.accOpen[x.id] && x.c ? '<div class="fz-res" style="border-left-color:'+PP_PCOL.crec+'"><div class="fz-lbl" style="margin-top:0">Acciones de crecimiento</div>'+(nAcc ? '' : '<p class="sub">Aún no hay acciones.</p>')+ppAccList(x, "pp-acc-"+x.id)+'</div>' : '')+
    (U.capOpen[x.id] && x.c ? ppCapBox(x.caps||[], "capr:"+x.id) : '')+
    (U.histOpen[x.id] ? ppHistHTML(x) : '')+
    '</div>';
  });
  var inc = M.filter(function(x){ return !(x.e && x.c && x.a); }).length;
  return h+(inc ? '<p class="sub" style="margin-top:8px;">'+(inc===1 ? 'Una experiencia está' : inc+' experiencias están')+' sin completar.</p>' : '')+'<button type="button" class="fz-link" data-diario-module-tab="registro">Ir a Registro '+iconSVG('chevronRight',13)+'</button></section>';
}
function ppResultadosHTML(){
  var mem = ppMem(), R = ppCompute(), con = R.areas.filter(function(a){ return a.ev>=1; }), hoy = fzToday();
  var cols = ppColsHTML();
  if(!con.length) return cols+'<section class="card val-empty">'+iconSVG('target',30)+'<h3>Faltan registros diarios</h3><p class="sub">Para ver el resto de resultados necesitas algunos registros diarios. Haz tu registro en «Tareas diarias».</p><div class="row" style="justify-content:center;"><button type="button" class="btn primary" data-diario-module-tab="hoy">Registrar hoy</button></div></section>';
  var h = '';
  var vac = mem.logs.filter(function(l){ return fzDaysAgo(l.date, hoy)<14; }).reduce(function(t, l){ return t + (l.areas||[]).filter(function(i){ return i.e===1; }).length; }, 0);
  if(vac>=5) h += '<section class="card em-support"><h3>Estos días te has sentido vacío a menudo</h3><p>Sentir vacío muchas veces seguidas merece atención. No tienes que llevarlo solo: hablar con alguien de confianza o con un profesional puede ayudarte. Si en algún momento piensas en hacerte daño, llama al <b>024</b> (gratuito, 24 horas). En una emergencia, al <b>112</b>.</p></section>';
  h += cols;
  var idx = ppIndice(R.areas);
  h += '<section class="card fz-resil"><div class="row between" style="align-items:baseline;gap:12px;"><h3>Índice de vida con propósito</h3><span class="fz-big">'+fzNum(idx)+'</span></div>'+
    '<div class="fz-bar is-lg"><i style="width:'+(idx*10)+'%"></i></div><p class="sub">Cuánto vives con propósito en tus áreas, contando más las que ocupan tus días.</p></section>';
  var sug = ppFrase(R);
  h += '<section class="card"><h3>Tu propósito en construcción</h3><p class="sub">'+(mem.proposito ? 'Esta es tu frase. Cámbiala cuando sientas que tu vida va por otro camino.' : 'Te proponemos una frase a partir de lo que has vivido y respondido. Hazla tuya: cámbiala hasta que suene a ti.')+'</p>'+
    '<textarea class="fz-input pp-ta" id="pp-frase" rows="4">'+esc(mem.proposito || sug)+'</textarea>'+
    '<div class="row" style="gap:8px;margin-top:10px;flex-wrap:wrap;">'+(mem.proposito ? '<button type="button" class="btn" data-pp="fsug:0">Ver la propuesta de la app</button><button type="button" class="btn primary" data-pp="fsave:0">Guardar cambios</button>' : '<button type="button" class="btn primary" data-pp="fsave:0">Guardar como mi frase</button>')+'</div>'+
    '<p class="sub" style="margin-top:10px;">Cuanto más completes «Registro», más se parecerá a ti.</p></section>';
  var M = mem.mapa, mc = M.filter(function(x){ return x.e && x.c && x.a; }), acc = [], pend = M.filter(function(x){ return !(x.e && x.c && x.a); }), nl = M.filter(function(x){ return x.estado===3; }).length;
  M.forEach(function(x){ (x.acc||[]).forEach(function(a){ acc.push(a); }); });
  var accOk = acc.filter(function(a){ return a.ok; }).length;
  var nC = {}; M.forEach(function(x){ (x.caps||[]).forEach(function(c){ nC[c] = (nC[c]||0)+1; }); });
  var topC = Object.keys(nC).filter(function(c){ return PP_CP[c]; }).sort(function(a, b){ return nC[b]-nC[a]; }).slice(0, 6);
  h += '<section class="card"><h3>Tu registro</h3>'+(M.length ?
      '<p class="sub"><b>'+M.length+'</b> '+(M.length===1 ? 'experiencia' : 'experiencias')+' · <b>'+mc.length+'</b> con la cadena completa · <b>'+M.filter(function(x){ return x.estado===2; }).length+'</b> en camino · <b>'+nl+'</b> '+(nl===1 ? 'lograda' : 'logradas')+'</p>'+
      (acc.length ? '<div class="em-meter"><i style="width:'+(accOk/acc.length*100)+'%;background:'+PP_PCOL.crec+'"></i></div><p class="sub">Acciones de crecimiento: '+accOk+' de '+acc.length+' hechas.</p>' : '')+
      (pend.length ? '<p class="sub">'+(pend.length===1 ? 'Una experiencia espera' : pend.length+' experiencias esperan')+' que completes su '+(pend.some(function(x){ return !x.c; }) ? 'crecimiento' : 'contribución')+'.</p>' : '')
    : '<p class="sub">Aún no has definido ninguna experiencia: qué quieres vivir, en quién debes convertirte y qué aportarás.</p>')+
    (topC.length ? '<div class="fz-lbl">Capacidades que más necesitas</div><div class="fz-tags">'+topC.map(function(c){ return '<span class="fz-tag is-dorm">'+esc(PP_CP[c].n)+(nC[c]>1 ? ' · '+nC[c] : '')+'</span>'; }).join('')+'</div><p class="sub" style="margin-top:8px;">Trabájalas en Tareas diarias → Capacidades: son las que te acercan a la vida que quieres.</p>' : '')+
    '</section>';
  var pt = R.pil.exp + R.pil.crec + R.pil.apor;
  if(pt){
    var pc = function(k){ return Math.round(R.pil[k]/pt*100); }, top = Object.keys(R.pil).sort(function(a, b){ return R.pil[b]-R.pil[a]; }), low = top[2];
    h += '<section class="card"><h3>Tus tres pilares</h3><p class="sub">De dónde sale el sentido de lo que haces: lo que vives, cómo creces y lo que aportas.</p>'+
      '<div class="em-meter">'+["exp","crec","apor"].map(function(k){ return '<i style="width:'+pc(k)+'%;background:'+PP_PCOL[k]+'"></i>'; }).join('')+'</div>'+
      '<div class="pp-legend">'+["exp","crec","apor"].map(function(k){ return '<span><i style="background:'+PP_PCOL[k]+'"></i>'+esc(PP_PILARES[k])+' '+pc(k)+' %</span>'; }).join('')+'</div>'+
      '<p class="sub" style="margin-top:10px;">Tu pilar más fuerte es <b>'+esc(emLow(PP_PILARES[top[0]]))+'</b>. '+(pc(low)<20 ? 'Hay poco de <b>'+esc(emLow(PP_PILARES[low]))+'</b>: '+(low==="apor" ? 'aportar a otros es lo que más sentido da a largo plazo.' : low==="crec" ? 'crecer da dirección a lo que vives.' : 'disfrutar de lo que haces también es propósito.') : 'Tienes un buen equilibrio entre los tres.')+'</p></section>';
  }
  var learn = con.filter(function(a){ return a.C<7 && !a.noPri; }).map(function(a){ return Object.assign({}, a, {pri:(a.f30+1)*(10-a.C)}); }).sort(function(a, b){ return b.pri-a.pri; }).slice(0, 3);
  var q = (mem.hist && mem.hist.q) || {};
  h += '<section class="card"><h3>Áreas que conviene reconectar</h3><p class="sub">Donde más margen tienes para vivir con sentido.</p>';
  if(!learn.length) h += '<p class="sub">Ahora mismo vives con propósito en todas las áreas que has registrado.</p>';
  h += '<div class="fz-res-list">';
  learn.forEach(function(a, i){
    var qa = q[a.id] || {};
    h += '<div class="fz-res is-learn"><div class="fz-res-top"><b>'+(i+1)+'. '+esc(a.n)+'</b><span>'+fzNum(a.C)+'</span></div>'+
      '<p class="sub">'+(a.f30 ? a.f30+' '+(a.f30===1 ? 'vez' : 'veces')+' este mes' : 'No aparece en tus registros de este mes')+'</p>'+
      '<div class="fz-lbl">Pregúntate</div><p>'+(qa.e ? '<b>Vivir:</b> '+esc(qa.e) : esc(a.exp))+'<br>'+(qa.c ? '<b>Crecer:</b> '+esc(qa.c) : esc(a.crec))+'<br>'+(qa.a ? '<b>Aportar:</b> '+esc(qa.a) : esc(a.apor))+'</p>'+
      '<div class="fz-lbl">¿Sigues alguna regla que no elegiste?</div><p>'+esc(a.brule)+'</p>'+
      '<div class="fz-lbl">Un paso pequeño</div><p>'+esc(a.paso)+'</p>'+
      '<label class="fz-intent"><b>Tu plan:</b> Esta semana, en '+esc(emLow(a.n))+', voy a…<input type="text" class="fz-input" maxlength="240" data-pp-intent="'+a.id+'" placeholder="Ej.: '+esc(emLow(a.paso).replace(/[.]$/, ""))+'" value="'+esc(mem.intents[a.id]||"")+'"></label></div>';
  });
  h += '</div></section>';
  if(R.r30){
    var pm = R.med30/R.r30, usados = R.mots.filter(function(m){ return m.f30>0; }).sort(function(a, b){ return b.f30-a.f30; });
    h += '<section class="card"><h3>Fines y medios</h3><p class="sub">Este mes, el <b>'+Math.round((1-pm)*100)+' %</b> de lo que registraste lo hiciste por un fin y el <b>'+Math.round(pm*100)+' %</b> por un medio.</p>'+
      '<div class="em-meter"><i style="width:'+((1-pm)*100)+'%;background:var(--accent)"></i><i style="width:'+(pm*100)+'%;background:var(--gold)"></i></div>';
    if(pm>=.4) h += '<div class="fz-res is-apr"><div class="fz-res-top"><b>Muchos medios</b></div><p>Buena parte de tu energía va a cosas que haces por obligación, dinero, quedar bien o costumbre. No están mal, pero no dan sentido por sí solas. Pregúntate: <b>¿para qué hago esto?</b> Si la respuesta es vivir, crecer o aportar, conéctalo con ello.</p></div>';
    h += '<div class="fz-cap-grid" style="margin-top:12px;">'+usados.map(function(m){
      return '<div class="fz-cap"><div class="fz-cap-h"><b>'+esc(m.n)+'</b><span class="fz-score">'+fzNum(m.E)+'</span></div>'+
        '<div class="fz-bars"><span>Propósito</span><div class="fz-bar"><i style="width:'+(m.E*10)+'%;background:'+(m.tipo==="medio" ? 'var(--gold)' : 'var(--accent)')+'"></i></div></div>'+
        '<div class="fz-tags">'+(m.tipo==="medio" ? '<span class="fz-tag is-apr">Medio</span>' : '<span class="fz-tag is-fort">Fin</span>')+'<span class="fz-tag is-conf">'+m.f30+' '+(m.f30===1 ? 'vez' : 'veces')+' este mes</span></div></div>';
    }).join('')+'</div></section>';
  }
  var bien = con.filter(function(a){ return a.cls==="bien"; }).sort(function(a, b){ return b.C-a.C; }).slice(0, 5);
  if(bien.length){
    h += '<section class="card"><h3>Dónde ya vives con propósito</h3><p class="sub">Aquí lo que haces tiene sentido para ti. Cuídalo.</p><div class="fz-res-list">'+
      bien.map(function(a){ return '<div class="fz-res is-fort"><div class="fz-res-top"><b>'+esc(a.n)+'</b><span>'+fzNum(a.C)+'</span></div></div>'; }).join('')+'</div></section>';
  }
  if(R.intT){
    var pi = R.intS/R.intT;
    h += '<section class="card"><h3>Intenciones cumplidas</h3><p class="sub">De las intenciones que revisaste este mes, cumpliste el <b>'+Math.round(pi*100)+' %</b>.</p>'+
      '<div class="em-meter"><i style="width:'+(pi*100)+'%;background:var(--accent)"></i></div>'+
      '<p class="sub">'+(pi>=.7 ? 'Haces lo que te propones. Así se construye un propósito.' : 'Prueba con intenciones más pequeñas y concretas: es más fácil cumplirlas.')+'</p></section>';
  }
  var usadas = {}; mem.logs.forEach(function(l){ if(fzDaysAgo(l.date, hoy)<30) (l.areas||[]).forEach(function(i){ usadas[i.id] = 1; }); });
  var olv = R.areas.filter(function(a){ return !usadas[a.id] && !a.noPri; });
  if(olv.length && olv.length<12) h += '<section class="card"><h3>Áreas olvidadas este mes</h3><p class="sub">No aparecen en tus registros. ¿Es una elección o un descuido?</p><div class="fz-tags">'+olv.map(function(a){ return '<span class="fz-tag is-conf">'+esc(a.n)+'</span>'; }).join('')+'</div></section>';
  return h;
}

/* ---- Pintar y conectar ---- */
function renderPropositoDiario(){
  var view = ppView(), head = ppHeadHTML(view);
  function wireHead(){ wireSubnavDropdowns(); wireDiarioModuleTabs(renderPropositoDiario); wireFzDropdown(); }
  if(view==="comunidad"){
    $("#main").innerHTML = head + diarioModuleComunidadHTML("proposito");
    wireHead(); wireDiarioModuleComunidad("proposito","Propósito",renderPropositoDiario);
    return;
  }
  if(view==="actividades"){
    if(!state.icpMeditationCountsLoaded){
      $("#main").innerHTML = head + loadingOrStuckCard("Meditaciones", true); wireHead();
      setTimeout(function(){ if(state.activeTab==="diario" && state.diarioSubtab==="proposito" && ppView()==="actividades") renderPropositoDiario(); }, 1500);
      return;
    }
    diarioMedActividades(head, PROPOSITO_MEDITACIONES(), PROPOSITO_MEDITACION_VIDEO(), wireHead, ppRerender, "proposito", ppView);
    return;
  }
  if(view!=="descripcion" && !state.propositoModLoaded){
    var el = state.subscribeStartedAt ? (Date.now()-state.subscribeStartedAt) : 0;
    $("#main").innerHTML = head + loadingOrStuckCard("Propósito", el<=10000); wireHead();
    var rb = $('#retry-db-load'); if(rb) rb.addEventListener('click', function(){ initDb(); });
    if(el<=10000) setTimeout(function(){ if(state.activeTab==="diario" && state.diarioSubtab==="proposito" && !state.propositoModLoaded) renderPropositoDiario(); }, 1500);
    return;
  }
  if(view==="inicio"){
    $("#main").innerHTML = head + ppInicioHTML();
    wireHead(); wireDiarioInicioCarousels();
    return;
  }
  if(view!=="resultados") ppUi().colEd = null;
  var body = view==="descripcion" ? ppDescripcionHTML() : view==="registro" ? ppRegistroHTML() : view==="areas" ? ppAreasHTML() : view==="resultados" ? ppResultadosHTML() : ppHoyHTML();
  $("#main").innerHTML = head + '<div class="val-page fz-page pp-page is-'+view+'">'+body+'</div>';
  wireHead(); wirePropositoMod();
}
function ppSyncDraft(){
  var U = ppUi(), wz = document.getElementById('pp-wz'); if(wz && U.ed) U.ed.draft = wz.value;
  var ar = document.getElementById('pp-wzarea'); if(ar && U.ed) U.ed.area = ar.value || null;
}
function ppRerender(focusSel){
  var y = window.scrollY;
  renderPropositoDiario();
  tvScrollNow(y);
  if(focusSel){ var f = document.querySelector(focusSel); if(f) try{ f.focus({preventScroll:true}); }catch(x){} }
}
function ppGuardarPaso(){
  var U = ppUi(), ed = U.ed, mem = ppMem(), st = PP_MSTEP[ed.step], wz = document.getElementById('pp-wz'), v = ((wz && wz.value) || "").trim();
  if(!v){ tvToast(ed.step===0 ? "Escribe la experiencia que quieres vivir" : ed.step===1 ? "Define tu crecimiento para continuar" : "Escribe tu contribución"); return; }
  var x = ed.id ? ppFind(ed.id) : null;
  if(ed.step>0 && !ppPasoListo(x, ed.step)){ tvToast("Completa antes el paso anterior"); return; }
  if(!x){ x = {id:"x"+Date.now(), e:v, c:"", a:"", acc:[], caps:[], area:null, estado:1, creado:ppNowISO(), log:[]}; ppLogCh(x, "e", "creado", null, v); mem.mapa.push(x); ed.id = x.id; }
  else if(x[st.k]!==v){ ppLogCh(x, st.k, x[st.k] ? "editado" : "creado", x[st.k]||null, v); x[st.k] = v; }
  if(ed.step===1 && ed.caps!=null){ var nu = ed.caps.slice(), an = (x.caps||[]).slice(); if(nu.slice().sort().join()!==an.slice().sort().join()){ ppLogCh(x, "caps", "cambiado", an, nu); x.caps = nu; } }
  if(ed.step===0){ var arEl = document.getElementById('pp-wzarea'), ar = (arEl && arEl.value) || null; if(ar!==x.area){ if(x.log.length>1 || ed.modo==="editar") ppLogCh(x, "area", "cambiado", x.area, ar); x.area = ar; } }
  ppPersist(); ed.draft = null; ed.caps = null; delete ed.area;
  if(ed.modo==="nuevo" && ed.step<2){ ed.step++; tvToast(ed.step===1 ? "Ahora, ¿en quién debes convertirte?" : "Último paso: tu contribución"); renderPropositoDiario(); window.scrollTo(0, 0); return; }
  if(ed.modo==="editar"){ tvToast("Cambios guardados", "ok"); U.ed = null; renderPropositoDiario(); window.scrollTo(0, 0); return; }
  U.recien = ed.id; U.ed = null; tvToast("¡Tu experiencia está completa!", "ok");
  state.diarioModuleViewBySubtab["diarioSubtab:proposito"] = "resultados";
  renderPropositoDiario();
  setTimeout(function(){ var r = document.getElementById("pp-row-"+U.recien); if(r) r.scrollIntoView({behavior:"smooth", block:"center"}); }, 60);
}
function ppAct(a, b, c){
  var mem = ppMem(), ck = ppCk(), U = ppUi(), sel = '[data-pp="'+[a, b, c].filter(function(x){ return x!==undefined; }).join(':')+'"]', x;
  ppSyncDraft();
  switch(a){
    case "tog":
      ck.q = ""; var i = ck.sel.indexOf(b);
      if(i>=0){ ck.sel.splice(i, 1); delete ck.d[b]; } else if(ck.sel.length<2) ck.sel.push(b);
      break;
    case "all": ck.all = b==="1"; break;
    case "m": (ck.d[b] = ck.d[b] || {t:""}).m = c; break;
    case "a": case "e": (ck.d[b] = ck.d[b] || {t:""})[a] = +c; break;
    case "ans":
      var lg = mem.logs.find(function(l){ return l.date===b; });
      if(lg && lg.intent){ lg.intent.v = +c; ppPersist(); tvToast(+c===1 ? "¡Bien hecho!" : +c===2 ? "Algo es algo" : "Mañana es otra oportunidad", "ok"); }
      break;
    case "edit":
      var l = mem.logs.find(function(y){ return y.date===fzToday(); }); if(!l) break;
      state.ppCk = ck = ppCkNew(); ck.editing = true; ck.intent = l.intent ? l.intent.t : "";
      ck.sel = l.areas.map(function(y){ return y.id; });
      l.areas.forEach(function(y){ ck.d[y.id] = {t:y.t||"", m:y.m, a:y.a, e:y.e}; });
      break;
    case "save":
      if(!ck.sel.length || !ck.sel.every(function(id){ var d = ck.d[id]; return d && d.m && d.a && d.e; })) return;
      var hoy = fzToday(), prev = mem.logs.find(function(y){ return y.date===hoy; }), t = String(ck.intent||"").trim();
      mem.logs = mem.logs.filter(function(y){ return y.date!==hoy; });
      mem.logs.push({date:hoy, areas:ck.sel.map(function(id){ var d = ck.d[id]; return {id:id, t:String(d.t||"").trim(), m:d.m, a:d.a, e:d.e}; }),
        intent: t ? {t:t, v:(prev && prev.intent && prev.intent.t===t) ? prev.intent.v : null} : null});
      mem.logs.sort(function(p, q){ return p.date<q.date ? -1 : p.date>q.date ? 1 : 0; });
      ppPersist(); state.ppCk = ppCkNew(); tvToast("Registro guardado", "ok");
      renderPropositoDiario(); window.scrollTo(0, 0); return;
    case "paso": ppGuardarPaso(); return;
    case "edclose": U.ed = null; break;
    case "capwz":
      var xx = U.ed && U.ed.id ? ppFind(U.ed.id) : null, cur = (U.ed.caps!=null ? U.ed.caps : ((xx && xx.caps) || [])).slice(), k = cur.indexOf(b);
      if(k>=0) cur.splice(k, 1); else cur.push(b); U.ed.caps = cur; break;
    case "capr":
      x = ppFind(b); if(!x) break; x.caps = x.caps||[]; var j = x.caps.indexOf(c);
      if(j>=0){ x.caps.splice(j, 1); ppLogCh(x, "caps", "quitada", null, c); } else { x.caps.push(c); ppLogCh(x, "caps", "añadida", null, c); }
      ppPersist(); break;
    case "addacc":
      x = ppFind(b); var inp = document.getElementById(c), tt = ((inp && inp.value) || "").trim(); if(!x || !tt) return;
      x.acc.push({id:"a"+Date.now(), t:tt, ok:false}); ppLogCh(x, "accion", "añadida", null, tt); ppPersist();
      ppRerender('#'+c); return;
    case "delacc":
      x = ppFind(b); if(!x) break; var ac = x.acc.find(function(z){ return z.id===c; }); if(!ac) break;
      x.acc = x.acc.filter(function(z){ return z.id!==c; }); ppLogCh(x, "accion", "eliminada", null, ac.t); ppPersist(); break;
    case "est":
      x = ppFind(b); var e = +c; if(!x || x.estado===e) break; ppLogCh(x, "estado", "cambiado", x.estado, e); x.estado = e; ppPersist(); if(e===3) tvToast("¡Experiencia lograda!", "ok"); break;
    case "delexp":
      if(U.delPend!==b){ U.delPend = b; break; }
      mem.mapa = mem.mapa.filter(function(y){ return y.id!==b; }); U.delPend = null; ppPersist(); tvToast("Experiencia eliminada"); break;
    case "tcap": U.capOpen[b] = !U.capOpen[b]; break;
    case "tacc": U.accOpen[b] = !U.accOpen[b]; break;
    case "thist": U.histOpen[b] = !U.histOpen[b]; break;
    case "celled": U.colEd = {id:b, k:c}; ppRerender('#pp-ce-'+b+'-'+c); return;
    case "cellcancel": U.colEd = null; break;
    case "cellsave":
      x = ppFind(b); var ta = document.getElementById('pp-ce-'+b+'-'+c), v = ((ta && ta.value) || "").trim(), si = PP_MSTEP.findIndex(function(s){ return s.k===c; });
      if(!x) break;
      if(!v){ tvToast("Este campo no puede quedar vacío"); return; }
      if(!ppPasoListo(x, si)){ tvToast("Completa antes el paso anterior"); return; }
      if(x[c]!==v){ ppLogCh(x, c, x[c] ? "editado" : "creado", x[c]||null, v); x[c] = v; ppPersist(); tvToast("Cambio guardado", "ok"); }
      U.colEd = null; break;
    case "fsave": var fr = document.getElementById('pp-frase'); mem.proposito = ((fr && fr.value) || "").trim(); ppPersist(); tvToast("Frase guardada", "ok"); break;
    case "fsug": var fr2 = document.getElementById('pp-frase'); if(fr2) fr2.value = ppFrase(ppCompute()); return;
    case "sort": state.ppSort = b; break;
  }
  ppRerender(sel);
}
function wirePropositoMod(){
  var root = document.querySelector('.pp-page'); if(!root) return;
  root.querySelectorAll('[data-pp]').forEach(function(btn){ btn.addEventListener('click', function(){
    var p = btn.getAttribute('data-pp').split(':'); ppAct(p[0], p[1], p[2]);
  }); });
  root.querySelectorAll('[data-pp-acc-tog]').forEach(function(cb){ cb.addEventListener('change', function(){
    var p = cb.getAttribute('data-pp-acc-tog').split(':'), x = ppFind(p[0]); if(!x) return;
    var a = x.acc.find(function(z){ return z.id===p[1]; }); if(!a) return;
    ppSyncDraft(); a.ok = cb.checked; ppLogCh(x, "accion", a.ok ? "completada" : "marcada como pendiente", null, a.t); ppPersist(); if(a.ok) tvToast("¡Un paso más!", "ok"); ppRerender();
  }); });
  root.querySelectorAll('[data-pp-acc-inp]').forEach(function(inp){ inp.addEventListener('keydown', function(ev){ if(ev.key==="Enter"){ ev.preventDefault(); ppAct("addacc", inp.getAttribute('data-pp-acc-inp'), inp.id); } }); });
  var q = root.querySelector('#pp-q');
  if(q) q.addEventListener('input', function(){
    ppCk().q = q.value;
    var box = document.getElementById('pp-chips-box'); if(box){ box.innerHTML = ppChipsListHTML(); box.querySelectorAll('[data-pp]').forEach(function(btn){ btn.addEventListener('click', function(){ var p = btn.getAttribute('data-pp').split(':'); ppAct(p[0], p[1], p[2]); }); }); }
  });
  root.querySelectorAll('[data-pp-t]').forEach(function(inp){ inp.addEventListener('input', function(){ var id = inp.getAttribute('data-pp-t'); (ppCk().d[id] = ppCk().d[id] || {t:""}).t = inp.value; }); });
  var it = root.querySelector('#pp-intent'); if(it) it.addEventListener('input', function(){ ppCk().intent = it.value; });
  root.querySelectorAll('[data-pp-intent]').forEach(function(inp){
    inp.addEventListener('input', function(){ ppMem().intents[inp.getAttribute('data-pp-intent')] = inp.value; ppPersistSoon(); });
    inp.addEventListener('change', function(){ tvToast("Plan guardado", "ok"); });
  });
}
function ppLogradasCount(){ return ppMem().mapa.filter(function(x){ return x.estado===3; }).length; }


/* ---------- Router / main render ---------- */
function renderDiario(){
  switch(state.diarioSubtab){
    case "gratitud": renderGratitud(); break;
    case "creencias": renderDiarioCreencias(); break;
    case "pensamientos": renderDiarioPensamientos(); break;
    case "emociones": renderEmociones(); break;
    case "perdon": renderPerdon(); break;
    case "mapaVida": renderMapaVidaDiario(); break;
    case "visualizacion": renderVisualizacion(); break;
    case "valores": renderValoresDiario(); break;
    case "capacidades": renderCapacidadesDiario(); break;
    case "proposito": renderPropositoDiario(); break;
    case "inicio": renderDiarioInicio(); break;
    default: renderAbundancia();
  }
}

/* ================= TAREAS DIARIAS: EMOCIONES ================= */
function emotionsByLabel(list){
  var m={};
  list.forEach(function(e){ var k=(e.emocion||"").trim(); if(!k) return; m[k]=(m[k]||0)+1; });
  return m;
}
var EMOCIONES_NEG_OPCIONES = ["Rabia","Tristeza","Decepción","Frustración","Miedo","Humillación","Resentimiento","Culpa","Ansiedad","Vergüenza"];
var EMOCIONES_POS_OPCIONES = ["Alegría","Gratitud","Calma","Entusiasmo","Orgullo","Amor","Esperanza","Satisfacción","Curiosidad","Serenidad"];
function emocionesHeadHTML(){
  var view = diarioModuleView();
  return '<div class="card icp-greeting-card">'+
    '<div class="row between" style="align-items:flex-start;gap:14px;">'+
      '<div><h1 class="icp-greeting-title">Hola, '+esc(profileDisplayName())+'</h1>'+
        '<p class="sub" style="margin:6px 0 0;">Bienvenido a tus emociones.</p></div>'+
      '<div class="row" style="gap:8px;align-items:center;flex:none;">'+
        '<button type="button" class="icp-head-cta-info icp-comunidad-btn" data-diario-module-tab="comunidad" aria-label="Comunidad" title="Comunidad">'+iconSVG('users',14)+'</button>'+
        '<span class="icp-streak-pill">'+iconSVG('flame',14)+'<span>'+tvDaysLabel(diarioStreakDays())+' de racha</span></span>'+
      '</div>'+
    '</div>'+
    '<div class="text-tabs" style="padding:0;margin-top:18px;">'+
      '<button type="button" class="text-tab'+(view==="actividad"?' active':'')+'" data-diario-module-tab="actividad">Actividad</button>'+
    '</div>'+
  '</div>';
}
function renderEmocionesLegacy(){
  var emTitle = emocionesHeadHTML();
  if(diarioModuleView()==="comunidad"){
    $("#main").innerHTML = emTitle + diarioModuleComunidadHTML("emociones");
    wireSubnavDropdowns();
    wireDiarioModuleTabs(renderEmociones);
    wireDiarioModuleComunidad("emociones","Emociones",renderEmociones);
    return;
  }
  if(!state.emotionsLoaded){
    var elapsedE = state.subscribeStartedAt ? (Date.now()-state.subscribeStartedAt) : 0;
    $("#main").innerHTML = emTitle + loadingOrStuckCard("Emociones", elapsedE<=10000);
    wireSubnavDropdowns();
    wireDiarioModuleTabs(renderEmociones);
    var rbE = $('#retry-db-load'); if(rbE) rbE.addEventListener('click', function(){ initDb(); });
    if(elapsedE<=10000) setTimeout(function(){ if(state.activeTab==="diario" && state.diarioSubtab==="emociones" && !state.emotionsLoaded) renderEmociones(); }, 2000);
    return;
  }
  var tipo = state.emNewTipo==="negativa" ? "negativa" : "positiva";
  var opciones = tipo==="negativa" ? EMOCIONES_NEG_OPCIONES : EMOCIONES_POS_OPCIONES;
  var html = emTitle;
  html += '<div class="card"><h2>Registrar una emoción</h2>'+
    '<div class="stack">'+
      '<label class="field" style="display:block;">¿Qué te pasó?<textarea id="em-new-situacion" style="min-height:60px;width:100%;"></textarea></label>'+
      '<div><span class="sub" style="display:block;margin-bottom:6px;">¿Emoción negativa o positiva?</span>'+
        '<div class="row" style="gap:8px;">'+
          '<button type="button" class="chip-btn'+(tipo==="positiva"?' active':'')+'" data-em-tipo="positiva">Positiva</button>'+
          '<button type="button" class="chip-btn'+(tipo==="negativa"?' active':'')+'" data-em-tipo="negativa">Negativa</button>'+
        '</div>'+
      '</div>'+
      '<label class="field" style="display:block;">¿Qué emoción generó?'+
        '<select id="em-new-emocion" style="width:100%;">'+opciones.map(function(o){ return '<option>'+esc(o)+'</option>'; }).join('')+'</select>'+
      '</label>'+
      '<div class="row between" style="gap:10px;align-items:center;"><span style="font-size:12px;color:var(--muted);flex:none;">Intensidad</span><input type="range" min="1" max="10" value="5" id="em-new-int"><span class="v mono" id="em-new-int-out" style="width:20px;text-align:right;">5</span></div>'+
      '<button type="button" class="btn primary" id="em-add">Registrar</button>'+
    '</div>'+
  '</div>';

  var list = state.emotions.slice().sort(function(a,b){ return (b.datetime||"").localeCompare(a.datetime||""); });
  if(list.length){
    var byEmo = emotionsByLabel(list);
    var sorted = Object.keys(byEmo).sort(function(a,b){return byEmo[b]-byEmo[a];});
    html += '<div class="card"><h2>Emociones más frecuentes</h2>'+
      sorted.slice(0,8).map(function(k){
        var count=byEmo[k]; var pct=Math.round(count/list.length*100);
        return '<div style="margin-bottom:8px;"><div class="row between" style="margin-bottom:4px;"><span style="font-size:13px;">'+esc(k)+'</span><span class="mono" style="font-size:12px;color:var(--muted);">'+count+' · '+pct+'%</span></div><div class="progress"><span style="width:'+pct+'%;"></span></div></div>';
      }).join('')+
    '</div>';
  }

  $("#main").innerHTML = html;
  wireSubnavDropdowns();
  wireDiarioModuleTabs(renderEmociones);
  wireEmociones();
}
function wireEmociones(){
  var intInp = $('#em-new-int'); if(intInp) intInp.addEventListener('input', function(){ $('#em-new-int-out').textContent=this.value; });
  $all('[data-em-tipo]').forEach(function(btn){
    btn.addEventListener('click', function(){ state.emNewTipo = btn.getAttribute('data-em-tipo'); renderEmociones(); });
  });
  var addBtn = $('#em-add');
  if(addBtn) addBtn.addEventListener('click', function(){
    var sitInp=$('#em-new-situacion'); var sit=sitInp.value.trim();
    var emoSel=$('#em-new-emocion'); var emo=emoSel.value;
    var tipo = state.emNewTipo==="negativa" ? "negativa" : "positiva";
    var intensidad = parseInt($('#em-new-int').value,10);
    var now = new Date();
    var datetime = toISO(now)+"T"+pad(now.getHours())+":"+pad(now.getMinutes());
    var id = "emo_"+Date.now()+"_"+Math.floor(Math.random()*999);
    var log = [{date:todayISO(), value:intensidad}];
    var e = {id:id, situacion:sit, emocion:emo, tipo:tipo, intensidad:intensidad, datetime:datetime, log:log};
    state.emotions.push(e);
    if(state.db) uColl("emotions").doc(id).set({situacion:sit,emocion:emo,tipo:tipo,intensidad:intensidad,datetime:datetime,log:log}).catch(function(err){console.error(err);});
    gamAward("registro_emocion_"+id, gamXpValue("registro_emocion"), "Emoción registrada", "activity");
    gamChallengesRefresh();
    renderEmociones();
  });
}

