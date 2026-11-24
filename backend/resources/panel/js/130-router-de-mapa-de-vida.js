/* ---- router de Mapa de Vida ---- */
// Tarjeta de progreso de "Inicio" — mismo patrón carrusel que Creencias/Perdón: salta a la
// lección actual del curso de ICP (ver LESSON_PROGRAMS.mapaVida / renderMapaVidaLeccionesIcp).
function wireMapaVidaInicioProgress(){
  wireInicioProgressGo("mapaVidaLecciones", "mapaVida", function(){
    state.icpSubtab = "mapaVida";
    IMV.openLesson(IMV.stats().current);
  });
}
/* ---- Inicio de Mapa de tu vida: seis tarjetas que, juntas, forman la foto de una vida de la
   infancia a la vejez (dev/Assets/MapaVida.webp, seis retratos). Cada tarjeta muestra un tramo
   de la foto y lleva a una sección con su dato en vivo. ---- */
var MV_PANORAMA_IMG = "dev/Assets/MapaVida.webp";
/* ---- Descripción (Tareas diarias › Mapa de tu vida). Texto escrito por Claude: revisar. ---- */
function mvDescripcionHTML(){
  function step(n, t, d, go){ return '<li class="fz-step"><span class="val-step-n">'+n+'</span><div><b>'+esc(t)+'</b><p class="sub">'+esc(d)+'</p><button type="button" class="fz-link" data-mv-subtab="'+go+'">Ir a '+esc(t)+' '+iconSVG('chevronRight',13)+'</button></div></li>'; }
  var items = state.mapaVidaItems || [];
  return '<section class="card val-hero">'+
      '<h2 class="val-hero-t">Tu historia, vista en una línea</h2>'+
      '<p>Mapa de tu vida es el espacio para recordar los momentos que te marcaron, ver cómo los viviste y descubrir qué te enseñaron. No se trata de juzgar tu pasado, sino de entenderlo para decidir con más libertad cómo quieres seguir.</p>'+
      '<div class="val-hero-stats"><div><b>-5 a +5</b><span>del dolor a la alegría</span></div><div><b>'+mvCats().length+'</b><span>categorías, y puedes crear las tuyas</span></div><div><b>Mes a mes</b><span>para lo que duró en el tiempo</span></div></div>'+
      '<button type="button" class="btn primary" data-mv-subtab="registrar">'+iconSVG('edit',14)+'<span>'+(items.length ? 'Registrar otra experiencia' : 'Registrar mi primera experiencia')+'</span></button>'+
    '</section>'+
    '<div class="val-desc-grid">'+
      '<section class="card"><h3>Qué vas a hacer</h3><ol class="fz-steps">'+
        step(1, "Meditaciones", "Cuatro meditaciones guiadas para despertar la memoria antes de escribir: «Un viaje por mi historia: recordar mi vida», «Las personas y experiencias que dejaron huella», «Los momentos que cambiaron mi vida» y «Comprender mi historia y reconocer quién soy». Al terminar, márcala como practicada y anota lo que recordaste; puedes enviarlo a tu diario.", "actividad")+
        step(2, "Registrar", "Cada experiencia con su año, a qué se relaciona (familia, dinero, salud, «Mamá»…), cómo la recuerdas de -5 a +5 y, si duró varios meses, cómo te sentiste en cada uno. También lo que te enseñó.", "registrar")+
        step(3, "Línea de vida", "Una gráfica con una línea por categoría. Así ves, por ejemplo, cómo ha ido tu relación con el dinero o con tu madre a lo largo de los años.", "linea")+
        step(4, "Biblioteca › Aprendizajes", "Lo positivo y lo negativo que te dejó cada experiencia, reunido en un solo sitio.", "aprendizajes")+
        step(5, "Biblioteca › Recuerdos", "Envía un enlace a tu familia o a tus amigos para que te cuenten un recuerdo sobre ti. No ven tu mapa ni necesitan cuenta, y tú decides qué recuerdos añades. Aquí llegan también los orígenes de creencias que mandas desde Creencias.", "recuerdos")+
        step(6, "Biblioteca › Consolidado", "Tu historia completa en un documento, lista para leer o imprimir. Se llena sola con lo que registras.", "consolidado")+
      '</ol></section>'+
      '<section class="card"><h3>Cómo se lee la escala</h3>'+
        '<div class="fz-res is-fort"><b>De +1 a +5: alegría</b><p>Lo recuerdas como algo bueno. +5 es la máxima alegría y plenitud.</p></div>'+
        '<div class="fz-res is-eme"><b>0: neutral</b><p>Ni bien ni mal. También es una respuesta válida.</p></div>'+
        '<div class="fz-res is-learn"><b>De -1 a -5: dolor</b><p>Lo recuerdas con dolor. -5 es el máximo sufrimiento.</p></div>'+
        '<p class="sub" style="margin-top:10px;">Marca cómo lo recuerdas hoy, no cómo «debería» haber sido. Una misma experiencia puede tener meses buenos y meses malos.</p>'+
      '</section>'+
    '</div>'+
    '<section class="card"><h3>Categorías: una línea para cada parte de tu vida</h3>'+
      '<p class="sub">Al registrar, elige con qué se relaciona la experiencia. Cada categoría tiene su propio color y su propia línea. Si falta una que te importa, como una persona concreta («Mamá», «Mi hermano») o un proyecto, añádela desde el registro o desde la Línea de vida.</p>'+
      '<div class="ll-cats" style="margin-top:10px;">'+mvCats().map(function(c){ return '<span class="ll-cat active is-static"><i style="background:'+esc(c.color)+'"></i><span>'+esc(c.label)+'</span></span>'; }).join('')+'</div>'+
    '</section>'+
    '<section class="card"><h3>Experiencias que duran meses</h3>'+
      '<p class="sub">Hay vivencias que no son un instante. Si ganaste 10.000.000 y en 6 meses los perdiste, marca «Duró varios meses», pon 6 y valora cada mes: quizá +5 al principio, luego +2, 0, -2… hasta -5 en el sexto. En la Línea de vida verás esa subida y esa caída mes a mes.</p>'+
    '</section>'+
    '<section class="card"><h3>Curso en ICP: Mapa de tu vida</h3>'+
      '<p class="sub">Si quieres profundizar, en ICP › Mapa de tu vida tienes el programa completo: 12 lecciones en 6 etapas (Mi historia y mi memoria, Preparar el viaje, Recuperar mis etapas, Lo que me ha marcado, Comprender y conectar, e Integrar mi historia), con las mismas 4 meditaciones y una evaluación final. Lo que registras aquí es tu práctica del curso.</p>'+
      '<button type="button" class="fz-link" data-inicio-progress-go="mapaVidaLecciones">Ir al curso '+iconSVG('chevronRight',13)+'</button>'+
    '</section>'+
    '<section class="card"><h3>Ten en cuenta</h3><ul class="val-list is-muted">'+
      '<li>Ve a tu ritmo. Solo son obligatorios el nombre y cómo recuerdas la experiencia; lo demás puedes completarlo otro día.</li>'+
      '<li>Tu mapa es privado: solo lo ves tú, salvo los recuerdos que tú mismo pidas a otras personas.</li>'+
      '<li>Recordar momentos difíciles puede remover emociones. Si una experiencia te desborda, para, respira y vuelve otro día.</li>'+
      '<li>Este espacio no sustituye la ayuda profesional. Si en algún momento piensas en hacerte daño, llama al <b>024</b> (gratuito, 24 horas). En una emergencia, al <b>112</b>.</li>'+
    '</ul></section>';
}
function mapaVidaInicioHTML(){
  var items = state.mapaVidaItems, pts = mvAllPoints();
  var pos = 0, neg = 0;
  items.forEach(function(it){ if(!mvAprendizajeTexto(it)) return; var t = mvAprendizajeTipo(it); if(t==="positivo") pos++; else if(t==="negativo") neg++; });
  var pend = mapaVidaMyPendingContribs().length;
  var waiting = mvMyInvites().filter(function(v){ return !v.revoked && !(v.respuestas>0); }).length;
  var pct = icpLessonProgressPct("mapaVida");
  function pl(n, one, many){ return n+' '+(n===1?one:many); }
  var act = mvActTotals();
  var tiles = [
    {id:"actividad", label:"Meditaciones", desc:"Cuatro meditaciones guiadas para recordar tu historia.", stat: act.done ? (act.done+' de 4 hechas') : '4 meditaciones · '+act.allMin+' min'},
    {id:"registrar", label:"Registrar", desc:"Añade un momento que te marcó.", stat: items.length ? pl(items.length,'experiencia','experiencias') : 'Empieza aquí'},
    {id:"linea", label:"Línea de vida", desc:"Tus altibajos, de -5 a +5.", stat: pts.length ? pl(pts.length,'momento','momentos')+' en la línea' : 'Aún sin puntos'},
    {id:"aprendizajes", label:"Aprendizajes", desc:"Lo positivo y lo negativo que te dejó.", stat: (pos||neg) ? (pos+' positivo'+(pos===1?'':'s')+', '+neg+' negativo'+(neg===1?'':'s')) : 'Aún sin aprendizajes'},
    {id:"recuerdos", label:"Recuerdos", desc:"Pide a tu gente que te cuente uno.", stat: pend ? pl(pend,'recuerdo por añadir','recuerdos por añadir') : (waiting ? pl(waiting,'pedido esperando','pedidos esperando') : 'Pide el primero'), hot: pend>0},
    {id:"consolidado", label:"Consolidado", desc:"Tu historia en un documento.", stat: items.length ? 'Listo para imprimir' : 'Se llena solo'}
  ];
  return '<section class="mvp" aria-label="Secciones de Mapa de tu vida">'+
    '<div class="mvp-row">'+tiles.map(function(t, i){
      var attr = t.course ? 'data-inicio-progress-go="mapaVidaLecciones"' : 'data-diario-module-tab="'+t.id+'"';
      return '<button type="button" class="mvp-tile" '+attr+' style="--mvp-x:'+(i*20)+'%;">'+
        '<span class="mvp-photo" aria-hidden="true" style="background-image:url(\''+MV_PANORAMA_IMG+'\');"></span>'+
        '<span class="mvp-shade" aria-hidden="true"></span>'+
        '<span class="mvp-stat'+(t.hot?' is-hot':'')+'">'+esc(t.stat)+'</span>'+
        '<span class="mvp-body">'+
          '<span class="mvp-title">'+esc(t.label)+'</span>'+
          '<span class="mvp-desc">'+esc(t.desc)+'</span>'+
          (t.course ? '<span class="mvp-bar" aria-hidden="true"><i style="width:'+t.pct+'%;"></i></span>' : '')+
        '</span>'+
        '<span class="mvp-go" aria-hidden="true">'+iconSVG('chevronRight',16)+'</span>'+
      '</button>';
    }).join('')+'</div>'+
    '<button type="button" class="mvp-course" data-inicio-progress-go="mapaVidaLecciones">'+
      '<span class="mvp-course-ico" aria-hidden="true">'+iconSVG('book',18)+'</span>'+
      '<span class="mvp-course-t"><b>Curso en ICP: Mapa de tu vida</b><span>El programa completo para entender tu historia · '+pct+' % completado</span></span>'+
      '<span class="mvp-course-bar" aria-hidden="true"><i style="width:'+pct+'%;"></i></span>'+
      '<span class="mvp-course-go" aria-hidden="true">'+iconSVG('chevronRight',18)+'</span>'+
    '</button>'+
  '</section>';
}
/* Mi vida emocional (Evolución) usa la misma gráfica que la Línea de vida. */
function mapaVidaJoyChartSVG(items){
  var pts = mvAllPoints(items);
  if(!pts.length) return '';
  return '<div class="card ve-chart-card"><div class="ll-scroll">'+mvLifeLineSVG(pts)+'</div></div>';
}
/* ---- Mapa de tu vida → Actividad: cuatro prácticas guiadas para preparar la memoria antes de
   registrar. Mismo formato que las meditaciones de Creencias: minutos, audio (cuando esté grabado,
   en MAPA_VIDA_ACTIVIDAD_AUDIO), «Marcar como practicada» y notas privadas al terminar, con el paso
   siguiente (Registrar o Recuerdos). Todo en config/mapaVidaActividad: {id: {count, lastAt, note, noteAt}}. ---- */
var MAPA_VIDA_ACTIVIDADES = [
  {id:"terreno", num:1, title:"Preparar el terreno", minutes:8,
   desc:"Antes de mirar atrás: llegar a la calma, respirar y elegir desde dónde vas a recordar.",
   after:"Anota cómo llegas hoy y qué etapa de tu vida te gustaría mirar primero.", next:null},
  {id:"casa", num:2, title:"La casa donde crecí", minutes:15,
   desc:"Vuelve con la imaginación a la casa de tu infancia, habitación por habitación, y deja que aparezcan los recuerdos.",
   after:"Escribe los recuerdos que aparecieron. Los que te marcaron, pásalos a Registrar.", next:"registrar"},
  {id:"etapa", num:3, title:"Recorrido por una etapa", minutes:15,
   desc:"Elige una etapa de tu vida y recórrela con calma: los lugares, las personas y los momentos que la marcaron.",
   after:"Anota los momentos de esa etapa. Cada uno puede ser un punto de tu línea de vida.", next:"registrar"},
  {id:"personas", num:4, title:"Personas que me acompañaron", minutes:15,
   desc:"Trae a la mente a las personas que estuvieron a tu lado en cada etapa y lo que cada una te dejó.",
   after:"Escribe sus nombres y lo que te dejaron. Si quieres, pídeles que te cuenten un recuerdo.", next:"recuerdos"}
];
var MAPA_VIDA_ACTIVIDAD_AUDIO = { terreno:null, casa:null, etapa:null, personas:null };
var MV_ACT_TONE = ["lav","rose","amber","teal"];
function mvActData(id){ return (state.mapaVidaActividad && state.mapaVidaActividad[id]) || {}; }
function mvActTotals(){
  var L = mapaIcpMeds(), C = state.icpMeditationCounts || {};
  return {count:L.reduce(function(a, g){ return a + ((C[g.id]||{}).count||0); }, 0), minutes:L.reduce(function(a, g){ return a + ((C[g.id]||{}).count||0)*g.minutes; }, 0),
    done:L.filter(function(g){ return ((C[g.id]||{}).count||0)>0; }).length, allMin:L.reduce(function(a, g){ return a + g.minutes; }, 0)};
}
function mvActTotalsLegacy(){
  var n = 0, min = 0;
  MAPA_VIDA_ACTIVIDADES.forEach(function(a){ var c = mvActData(a.id).count||0; n += c; min += c*a.minutes; });
  return {count:n, minutes:min, done:MAPA_VIDA_ACTIVIDADES.filter(function(a){ return (mvActData(a.id).count||0)>0; }).length};
}
function mvActPersist(id, patch){
  var obj = Object.assign({}, state.mapaVidaActividad);
  obj[id] = Object.assign({}, obj[id], patch);
  state.mapaVidaActividad = obj;
  state.mapaVidaActividadLocalAt = Date.now();
  if(state.db) uDoc("config/mapaVidaActividad").set(stripLocal(obj)).catch(function(e){ console.error("mapaVidaActividad write failed", e); });
}
var mvActNotePersist = debounce(function(id){
  mvActPersist(id, {note: (mvActData(id).note||""), noteAt: nowISO()});
  var st = $('[data-mv-act-note-st="'+id+'"]'); if(st) st.textContent = "Guardado";
}, 700);
function mapaVidaActividadHTML(){
  var tot = mvActTotals();
  var totalMin = MAPA_VIDA_ACTIVIDADES.reduce(function(s,a){ return s+a.minutes; }, 0);
  var html = '<section class="card med-hero">'+
    '<h2 class="med-hero-title">Actividades para recordar</h2>'+
    '<p class="med-hero-sub">Cuatro prácticas guiadas para preparar tu memoria antes de registrar: llegar en calma, volver a la casa donde creciste, recorrer una etapa y recordar a quienes te acompañaron.</p>'+
    '<div class="med-hero-stats">'+
      '<span><b>4</b> actividades</span><span><b>'+totalMin+'</b> min en total</span>'+
      '<span><b>'+tot.count+'</b> '+(tot.count===1?'sesión hecha':'sesiones hechas')+'</span><span><b>'+esc(fmtHoursMinutes(tot.minutes/60))+'</b> practicado</span>'+
    '</div>'+
    '<ul class="med-hero-notes">'+
      '<li>'+iconSVG('edit',14)+'<span>Al terminar cada una, apunta lo que recordaste. Lo que te marcó puede ir directo a Registrar.</span></li>'+
      '<li class="is-care">'+iconSVG('heart',14)+'<span>Si algún recuerdo remueve un dolor muy antiguo o muy intenso, detente y considera trabajarlo con un psicólogo.</span></li>'+
    '</ul>'+
  '</section>';
  html += '<div class="med-list">'+MAPA_VIDA_ACTIVIDADES.map(function(a, i){
    var d = mvActData(a.id), count = d.count||0;
    var lastDay = d.lastAt ? toISO(new Date(d.lastAt)) : null, lastToday = lastDay===todayISO();
    var tone = MV_ACT_TONE[i%4], audio = MAPA_VIDA_ACTIVIDAD_AUDIO[a.id];
    var open = !!(state.mvActNotesOpen && state.mvActNotesOpen[a.id]) || !!d.note;
    var nextBtn = a.next==="registrar" ? '<button type="button" class="btn ghost" data-mv-subtab="registrar">'+iconSVG('edit',14)+'<span>Registrar una experiencia</span></button>'
      : (a.next==="recuerdos" ? '<button type="button" class="btn ghost" data-mv-subtab="recuerdos">'+iconSVG('users',14)+'<span>Pedir un recuerdo</span></button>' : '');
    return '<article class="card med-card" data-mv-act="'+a.id+'">'+
      '<header class="med-card-head">'+
        '<span class="med-num tone-'+tone+'">'+a.num+'</span>'+
        '<div class="med-card-titles"><span class="med-phase tone-'+tone+'">Práctica guiada · '+a.minutes+' min</span><h3>'+esc(a.title)+'</h3><p class="med-sub">'+esc(a.desc)+'</p></div>'+
      '</header>'+
      (audio ? '<audio class="med-audio" controls preload="none" src="'+esc(audio)+'"></audio>'
             : '<p class="med-audio-soon">'+iconSVG('play',15)+'<span>El audio está en grabación. Muy pronto podrás escucharla aquí.</span></p>')+
      '<div class="med-actions">'+
        '<button type="button" class="btn primary" data-mv-act-done="'+a.id+'">'+iconSVG('check',14)+'<span>'+(lastToday?'Registrar otra sesión':'Marcar como practicada')+'</span></button>'+
        '<span class="med-count">'+(count ? ('Practicada '+count+' '+(count===1?'vez':'veces')+(lastDay?' · la última, '+esc(lastToday?'hoy':fmtDateLong(lastDay)):'')) : 'Aún no la has practicado')+'</span>'+
      '</div>'+
      '<details class="med-more" data-mv-act-qs="'+a.id+'"'+(open?' open':'')+'><summary>'+iconSVG('edit',14)+'<span>Al terminar, escribe</span></summary>'+
        '<p class="med-act-after">'+esc(a.after)+'</p>'+
        '<label class="med-note"><span>Tus notas</span><textarea data-mv-act-note="'+a.id+'" rows="4" placeholder="Escribe aquí lo que te salga…">'+esc(d.note||"")+'</textarea></label>'+
        '<div class="med-diary"><button type="button" class="btn primary med-diary-btn" data-diary-send data-diary-title="'+esc('Mapa de tu vida · '+a.title)+'">'+iconSVG('send',14)+'<span>Enviar a mi diario</span></button><span class="med-diary-st" aria-live="polite"></span></div>'+
        '<span class="med-note-st" data-mv-act-note-st="'+a.id+'">'+(d.note?'Guardado':'')+'</span>'+
        (nextBtn ? '<div class="med-act-next">'+nextBtn+'</div>' : '')+
      '</details>'+
    '</article>';
  }).join('')+'</div>';
  return html;
}
function wireMapaVidaActividad(){
  $all('[data-mv-act-done]').forEach(function(b){
    b.addEventListener('click', function(){
      var id = b.getAttribute('data-mv-act-done'), d = mvActData(id);
      mvActPersist(id, {count:(d.count||0)+1, lastAt:new Date().toISOString()});
      var a = MAPA_VIDA_ACTIVIDADES.filter(function(x){ return x.id===id; })[0];
      if(a && typeof tvToast==="function") tvToast("Sesión registrada: "+a.title+".");
      renderMapaVidaDiario();
    });
  });
  $all('[data-mv-act-qs]').forEach(function(d){
    d.addEventListener('toggle', function(){ state.mvActNotesOpen = state.mvActNotesOpen||{}; state.mvActNotesOpen[d.getAttribute('data-mv-act-qs')] = d.open; });
  });
  $all('[data-mv-act-note]').forEach(function(ta){
    ta.addEventListener('input', function(){
      var id = ta.getAttribute('data-mv-act-note');
      var obj = Object.assign({}, state.mapaVidaActividad); obj[id] = Object.assign({}, obj[id], {note: ta.value});
      state.mapaVidaActividad = obj; state.mapaVidaActividadLocalAt = Date.now();
      var st = $('[data-mv-act-note-st="'+id+'"]'); if(st) st.textContent = "Guardando…";
      mvActNotePersist(id);
    });
  });
}
// Pestañas de nivel superior: Inicio + los antiguos sub-menús de "Actividad diaria"
// (Registrar/Línea de vida/Aprendizajes/Recuerdos/Consolidado), ahora sueltos aquí mismo en vez
// de anidados en un menú lateral aparte. "Lecciones" vive solo del lado de ICP (ver
// renderMapaVidaLeccionesIcp) — este módulo de Tareas diarias es la práctica, no el curso.
var MAPA_VIDA_TABS = [{id:"inicio",label:"Inicio"},{id:"actividad",label:"Meditaciones"},{id:"descripcion",label:"Descripción"},{id:"registrar",label:"Registrar"},{id:"linea",label:"Línea de vida"}];
var MAPA_VIDA_BIBLIOTECA = [{id:"aprendizajes",label:"Aprendizajes"},{id:"recuerdos",label:"Recuerdos"},{id:"consolidado",label:"Consolidado"}];
function mapaVidaHeadHTML(){
  var view = state.mapaVidaSubtab;
  var pendientesRecuerdos = mapaVidaMyPendingContribs().length;
  return '<div class="card icp-greeting-card">'+
    '<div class="row between" style="align-items:flex-start;gap:14px;">'+
      '<div><h1 class="icp-greeting-title">Hola, '+esc(profileDisplayName())+'</h1>'+
        '<p class="sub fz-where" style="margin:6px 0 0;">Estás en <b>Mapa de tu vida</b>'+(function(){ var all = MAPA_VIDA_TABS.concat(MAPA_VIDA_BIBLIOTECA), t = all.find(function(x){ return x.id===view; }); if(!t || view==="inicio") return ''; return ' · '+(MAPA_VIDA_BIBLIOTECA.indexOf(t)>=0?'Biblioteca › ':'')+esc(t.label); })()+'</p></div>'+
      '<div class="row" style="gap:8px;align-items:center;flex:none;">'+
        '<button type="button" class="icp-head-cta-info icp-comunidad-btn" data-diario-module-tab="comunidad" aria-label="Comunidad" title="Comunidad">'+iconSVG('users',14)+'</button>'+
        '<span class="icp-streak-pill">'+iconSVG('flame',14)+'<span>'+tvDaysLabel(diarioStreakDays())+' de racha</span></span>'+
      '</div>'+
    '</div>'+
    '<div class="text-tabs val-tabs fz-tabs" style="padding:0;margin-top:18px;">'+
      MAPA_VIDA_TABS.map(function(t){
        return '<button type="button" class="text-tab'+(view===t.id?' active':'')+'" data-mv-subtab="'+t.id+'">'+esc(t.label)+'</button>';
      }).join('')+
      (function(){
        var inB = MAPA_VIDA_BIBLIOTECA.some(function(b){ return b.id===view; });
        var badge = pendientesRecuerdos>0 ? ' <span class="pill done" style="padding:2px 7px;font-size:10px;">'+pendientesRecuerdos+'</span>' : '';
        return '<div class="fz-dd'+(inB?' is-active':'')+'">'+
          '<button type="button" class="text-tab fz-dd-btn'+(inB?' active':'')+'" data-fz-dd aria-haspopup="true" aria-expanded="false">Biblioteca'+badge+' '+iconSVG('chevronDown',13)+'</button>'+
          '<div class="fz-dd-menu" role="menu">'+MAPA_VIDA_BIBLIOTECA.map(function(b){
            var bb = (b.id==="recuerdos" && pendientesRecuerdos>0) ? ' ('+pendientesRecuerdos+')' : '';
            return '<button type="button" role="menuitem" class="fz-dd-item'+(view===b.id?' is-on':'')+'" data-mv-subtab="'+b.id+'">'+esc(b.label+bb)+'</button>';
          }).join('')+'</div>'+
        '</div>';
      })()+
    '</div>'+
  '</div>';
}
function renderMapaVidaDiario(){
  var head = mapaVidaHeadHTML();
  var content;
  switch(state.mapaVidaSubtab){
    case "comunidad": content = diarioModuleComunidadHTML("mapaVida"); break;
    case "actividad":
      if(!state.icpMeditationCountsLoaded && state.db){ content = loadingOrStuckCard("Meditaciones", true); setTimeout(function(){ if(state.activeTab==="diario" && state.mapaVidaSubtab==="actividad") renderMapaVidaDiario(); }, 1200); break; }
      state.icpMeditationCounts = state.icpMeditationCounts || {}; state.icpMeditationNotes = state.icpMeditationNotes || {};
      content = medActividadesHTML(mapaIcpMeds(), mapaIcpMedVideos()); break;
    case "descripcion": content = '<div class="mv-page" style="grid-column:1 / -1;">'+mvDescripcionHTML()+'</div>'; break;
    case "registrar": case "linea": case "aprendizajes": case "recuerdos": case "consolidado":
      content = '<div class="mv-page" style="grid-column:1 / -1;">'+mapaVidaRecursoContentHTML()+'</div>'; break;
    default: content = mapaVidaInicioHTML();
  }
  $("#main").innerHTML = head + content;
  function goTo(id){ state.mapaVidaSubtab = id; state.mapaVidaEditingId=null; renderMapaVidaDiario(); }
  $all('[data-mv-subtab]').forEach(function(btn){
    btn.addEventListener('click', function(){ goTo(btn.getAttribute('data-mv-subtab')); });
  });
  $all('[data-diario-module-tab]').forEach(function(btn){
    btn.addEventListener('click', function(){ goTo(btn.getAttribute('data-diario-module-tab')); });
  });
  wireFzDropdown();
  switch(state.mapaVidaSubtab){
    case "descripcion": wireMapaVidaInicioProgress(); break;
    case "comunidad": wireDiarioModuleComunidad("mapaVida","Mapa de tu vida",renderMapaVidaDiario); break;
    case "actividad": wireCreenciasActividades(function(){ var y = window.scrollY; renderMapaVidaDiario(); tvScrollNow(y); }); break;
    case "registrar": case "linea": case "aprendizajes": case "recuerdos": case "consolidado":
      wireMapaVidaRecurso(); break;
    default: wireDiarioInicioCarousels(); wireMapaVidaInicioProgress();
  }
}
/* ---- Mapa de tu vida — lado ICP: el curso guiado de 10 lecciones vive en
   LESSON_PROGRAMS.mapaVida (ver renderMapaVidaLeccionesIcp, definido junto a los demás
   programas). La práctica (Registrar/Línea de vida/Aprendizajes/Recuerdos/Consolidado) vive
   en Tareas diarias → Mapa de tu vida (ver renderMapaVidaDiario arriba). ---- */

/* ================= RENDER: TAREAS DIARIAS > MI PROPÓSITO ================= */
/* Experiencias/Crecimiento/Contribución/Consolidado viven aquí (mismo patrón que Valores,
   Creencias, Perdón y Mapa de tu vida) — ICP → Propósito → Recursos solo redirige a este módulo
   (ver purposeRecursosContentHTML). El curso guiado de 16 lecciones sigue viviendo en ICP
   (ver renderProposito) y comparte la misma colección "purpose" sin duplicar nada. */
var PROPOSITO_DIARIO_INICIO_CARDS = [
  {id:"experiencias", label:"Experiencias", icon:"globe", color:"#D3C5F1", img:"dev/Assets/PropositoExperiencias.jpg"},
  {id:"crecimiento", label:"Crecimiento", icon:"activity", color:"#A98BE0", img:"dev/Assets/PropositoCrecimiento.jpg"},
  {id:"ayudar_mundo", label:"Contribución", icon:"heart", color:"#8E6AD6", img:"dev/Assets/PropositoContribucion.jpg"},
  {id:"consolidado", label:"Consolidado", icon:"book", color:"#6A47B8"}
];
function propositoDiarioInicioHTML(){
  var cardsHTML = PROPOSITO_DIARIO_INICIO_CARDS.map(function(c){
    return diarioInicioNavCardHTML(Object.assign({}, c, { navAttr:"data-pd-subtab" }));
  }).join('');
  return diarioInicioCarouselHTML(cardsHTML, "propositoDiario");
}
function propositoDiarioHeadHTML(){
  var view = state.diarioPropositoSubtab;
  var tabs = [{id:"inicio",label:"Inicio"}].concat(PURPOSE_RECURSOS.map(function(r){ return {id:r.id, label:r.label}; }));
  return '<div class="card icp-greeting-card">'+
    '<div class="row between" style="align-items:flex-start;gap:14px;">'+
      '<div><h1 class="icp-greeting-title">Hola, '+esc(profileDisplayName())+'</h1>'+
        '<p class="sub" style="margin:6px 0 0;">Bienvenido a tu propósito.</p></div>'+
      '<div class="row" style="gap:8px;align-items:center;flex:none;">'+
        '<button type="button" class="icp-head-cta-info icp-comunidad-btn" data-pd-subtab="comunidad" aria-label="Comunidad" title="Comunidad">'+iconSVG('users',14)+'</button>'+
        '<span class="icp-streak-pill">'+iconSVG('flame',14)+'<span>'+tvDaysLabel(diarioStreakDays())+' de racha</span></span>'+
      '</div>'+
    '</div>'+
    '<div class="text-tabs" style="padding:0;margin-top:18px;">'+
      tabs.map(function(t){
        return '<button type="button" class="text-tab'+(view===t.id?' active':'')+'" data-pd-subtab="'+t.id+'">'+esc(t.label)+'</button>';
      }).join('')+
    '</div>'+
  '</div>';
}
function renderPropositoDiarioLegacy(){
  var head = propositoDiarioHeadHTML();
  var view = state.diarioPropositoSubtab;
  function wireNav(){
    wireSubnavDropdowns();
    $all('[data-pd-subtab]').forEach(function(btn){
      btn.addEventListener('click', function(){ state.diarioPropositoSubtab = btn.getAttribute('data-pd-subtab'); renderPropositoDiario(); });
    });
  }
  if(view==="comunidad"){
    $("#main").innerHTML = head + diarioModuleComunidadHTML("proposito");
    wireNav();
    wireDiarioModuleComunidad("proposito","Propósito",renderPropositoDiario);
    return;
  }
  if(view==="inicio"){
    $("#main").innerHTML = head + propositoDiarioInicioHTML();
    wireNav();
    wireDiarioInicioCarousels();
    return;
  }
  var needsConsolidado = (view==="consolidado");
  var loaded = needsConsolidado ? purposeConsolidadoLoaded() : state.purposeLoaded;
  if(!loaded){
    var elapsedPd = state.subscribeStartedAt ? (Date.now()-state.subscribeStartedAt) : 0;
    $("#main").innerHTML = head + loadingOrStuckCard("Propósito", elapsedPd<=10000);
    wireNav();
    var rbPd = $('#retry-db-load'); if(rbPd) rbPd.addEventListener('click', function(){ initDb(); });
    if(elapsedPd<=10000) setTimeout(function(){
      if(state.activeTab==="diario" && state.diarioSubtab==="proposito" && state.diarioPropositoSubtab===view){
        var stillLoaded = needsConsolidado ? purposeConsolidadoLoaded() : state.purposeLoaded;
        if(!stillLoaded) renderPropositoDiario();
      }
    }, 2000);
    return;
  }
  var content = needsConsolidado ? purposeConsolidadoContentHTML() : ('<div class="card">'+purposeCategoryContentHTML(view)+'</div>');
  $("#main").innerHTML = head + content;
  wireNav();
  if(needsConsolidado) wireConsolidadoContent();
  else wirePurposeCategoryContent(view);
}

/* ================= Mis Capacidades ================= */
var CAPACIDADES_CATEGORIAS_DEFAULT = ["Intelectuales y cognitivas","Emocionales","Sociales y relacionales","Liderazgo y dirección","Profesionales y empresariales","Físicas y corporales","Personales y de ejecución","Creativas y expresivas"];
var CAPACIDADES_ESTADO_LABEL = {pendiente:"Pendiente", en_desarrollo:"En desarrollo", conseguida:"Conseguida"};
function capacidadesAllCategorias(){ return state.capacidadesCategorias.length ? state.capacidadesCategorias : CAPACIDADES_CATEGORIAS_DEFAULT; }
function capacidadesNivelDesc(n){
  if(n<=2) return "Nivel inicial"; if(n<=4) return "Nivel básico"; if(n<=6) return "Nivel intermedio";
  if(n<=8) return "Nivel avanzado"; if(n===9) return "Nivel experto"; return "Dominio excepcional";
}
function capacidadesSorted(){ return state.capacidadesItems.slice().sort(function(a,b){ return (a.categoria||"").localeCompare(b.categoria||"")||(a.nombre||"").localeCompare(b.nombre||""); }); }
function capacidadesPersist(id, data){ if(state.db) uColl("capacidadesItems").doc(id).set(stripLocal(data)).catch(function(e){console.error("capacidadesItems write failed",e);}); }
function capacidadesAddItem(obj){
  var id = cid("cap");
  var data = Object.assign({ nombre:"", categoria:capacidadesAllCategorias()[0], descripcion:"", nivel:5, evidencias:"", fortalezas:"", mejorar:"",
    fechaEvaluacion: todayISO(), nivelHistory:[{date:todayISO(), value:obj.nivel||5}], createdAt:nowISO() }, obj, {id:id, _localUpdatedAt:Date.now()});
  state.capacidadesItems.push(data);
  capacidadesPersist(id, data);
  gamAward("registro_capacidad_"+id, gamXpValue("registro_capacidad"), "Nueva capacidad evaluada", "bolt");
  gamChallengesRefresh();
  return data;
}
function capacidadesUpdateItem(id, patch){
  var item = state.capacidadesItems.find(function(x){return x.id===id;});
  if(!item) return;
  if(typeof patch.nivel==="number" && patch.nivel!==item.nivel){
    item.nivelHistory = (item.nivelHistory||[]).concat([{date:todayISO(), value:patch.nivel}]);
  }
  Object.assign(item, patch, {fechaEvaluacion: todayISO()});
  item._localUpdatedAt = Date.now();
  capacidadesPersist(id, item);
}
function capacidadesDeleteItem(id){
  state.capacidadesItems = state.capacidadesItems.filter(function(x){return x.id!==id;});
  if(state.db) uColl("capacidadesItems").doc(id).delete().catch(function(e){console.error(e);});
}
function capacidadesNuevasPersist(id, data){ if(state.db) uColl("capacidadesNuevas").doc(id).set(stripLocal(data)).catch(function(e){console.error("capacidadesNuevas write failed",e);}); }
function capacidadesAddNueva(obj){
  var id = cid("capn");
  var data = Object.assign({ nombre:"", categoria:capacidadesAllCategorias()[0], porQue:"", comoContribuye:"", nivelActual:1, nivelObjetivo:8,
    conocimientos:"", actividades:"", recursos:"", fechaInicio:todayISO(), fechaObjetivo:"", estado:"pendiente",
    plan:{etapas:"", accionesPracticas:"", frecuencia:"", evidenciasProgreso:""}, nivelHistory:[{date:todayISO(), value:obj.nivelActual||1}], createdAt:nowISO() }, obj, {id:id, _localUpdatedAt:Date.now()});
  state.capacidadesNuevas.push(data);
  capacidadesNuevasPersist(id, data);
  return data;
}
function capacidadesUpdateNueva(id, patch){
  var item = state.capacidadesNuevas.find(function(x){return x.id===id;});
  if(!item) return;
  if(typeof patch.nivelActual==="number" && patch.nivelActual!==item.nivelActual){
    item.nivelHistory = (item.nivelHistory||[]).concat([{date:todayISO(), value:patch.nivelActual}]);
  }
  Object.assign(item, patch);
  item._localUpdatedAt = Date.now();
  capacidadesNuevasPersist(id, item);
}
function capacidadesUpdatePlan(id, planPatch){
  var item = state.capacidadesNuevas.find(function(x){return x.id===id;});
  if(!item) return;
  item.plan = Object.assign({}, item.plan, planPatch);
  item._localUpdatedAt = Date.now();
  capacidadesNuevasPersist(id, item);
}
function capacidadesDeleteNueva(id){
  state.capacidadesNuevas = state.capacidadesNuevas.filter(function(x){return x.id!==id;});
  if(state.db) uColl("capacidadesNuevas").doc(id).delete().catch(function(e){console.error(e);});
}
function capacidadesAddCategoria(name){
  name = (name||"").trim(); if(!name) return;
  var list = capacidadesAllCategorias(); if(list.indexOf(name)>=0) return;
  state.capacidadesCategorias = list.concat([name]);
  if(state.db) uDoc("config/capacidadesCategorias").set({list:state.capacidadesCategorias}).catch(function(e){console.error(e);});
}
function capacidadesSaveCategorias(list){
  state.capacidadesCategorias = list;
  if(state.db) uDoc("config/capacidadesCategorias").set({list:list}).catch(function(e){console.error(e);});
}
function capacidadesEditCategoria(i, name){
  var list = capacidadesAllCategorias().slice();
  list[i] = (name||"").trim() || list[i];
  capacidadesSaveCategorias(list);
}
function capacidadesDeleteCategoria(i){
  var list = capacidadesAllCategorias().slice();
  list.splice(i,1);
  capacidadesSaveCategorias(list);
}
/* ---- Visualización ---- */
function capacidadesCategoriaAverages(){
  var out = {};
  capacidadesAllCategorias().forEach(function(cat){
    var items = state.capacidadesItems.filter(function(it){return it.categoria===cat;});
    out[cat] = items.length ? (items.reduce(function(s,it){return s+(it.nivel||0);},0)/items.length) : 0;
  });
  return out;
}
/* ---- Descripción ---- */
function capacidadesDescripcionHTML(){ return tvProgDescripcionHTML(CAPACIDADES_LESSON_CFG); } // Programas v2
/* ---- Lecciones ---- */
var CAPACIDADES_LESSON_MODULES = tvProgModules("potencial") /* Programas v2: pilares del documento (TV_PROGRAMAS.potencial) */;
var CAPACIDADES_LESSONS_FLAT = [];
CAPACIDADES_LESSON_MODULES.forEach(function(m){ m.lecciones.forEach(function(l){ CAPACIDADES_LESSONS_FLAT.push(l); }); });
var CAPACIDADES_CONCEPT_NOTES = {} /* Programas v2: cada concepto trae su explicación completa en la lección */;
var CAPACIDADES_LESSON_CFG = {
  modules: CAPACIDADES_LESSON_MODULES, lessonsFlat: CAPACIDADES_LESSONS_FLAT,
  progressKey:"capacidadesLessonProgress", activeLessonKey:"capacidadesLeccionActiva", modulesOpenKey:"capacidadesModulosAbiertos",
  collection:"capacidadesLessonProgress", title:"Mis Capacidades",
  redesigned:true, conceptoActivoKey:"capacidadesConceptoActivo", conceptNotes: CAPACIDADES_CONCEPT_NOTES
};
// Capacidades usa el programa "Descubrimiento y desarrollo del potencial personal".
tvProgAttach(CAPACIDADES_LESSON_CFG, "potencial", {key:"capacidades", subtabKey:"capacidadesSubtab", bibSecKey:"capacidadesBibSec"});
function capacidadesLeccionesHTML(){
  return lpLeccionesContentHTML(CAPACIDADES_LESSON_CFG);
}
function wireCapacidadesLecciones(){
  wireLessonProgram(CAPACIDADES_LESSON_CFG, function(){ renderCapacidades(); });
}
/* ---- Recursos: nav ---- */
function capacidadesCategoriaSelectHTML(id, selected){
  return '<select id="'+id+'">'+capacidadesAllCategorias().map(function(c){ return '<option'+(c===selected?' selected':'')+'>'+esc(c)+'</option>'; }).join('')+'</select>';
}
/* ---- A/B. Mis capacidades actuales ---- */
function capacidadesItemFormHTML(){
  var editing = state.capacidadesEditingId ? state.capacidadesItems.find(function(x){return x.id===state.capacidadesEditingId;}) : null;
  var it = editing || {nombre:"",categoria:capacidadesAllCategorias()[0],descripcion:"",nivel:5,evidencias:"",fortalezas:"",mejorar:""};
  if(!state.capacidadesFormOpen && !editing) return '<div class="card"><button type="button" class="btn" id="cap-form-open" style="width:100%;text-align:left;color:var(--muted);">'+iconSVG('plus',15)+'<span>Añadir una capacidad</span></button></div>';
  return '<div class="card">'+
    '<h2>'+(editing?'Editar capacidad':'Nueva capacidad')+'</h2>'+
    '<div class="row wrap config-fields">'+
      configFieldHTML('Nombre de la capacidad', '<input type="text" id="cap-nombre" value="'+esc(it.nombre)+'" placeholder="Ej. Comunicación">')+
      configFieldHTML('Categoría', capacidadesCategoriaSelectHTML('cap-categoria', it.categoria))+
    '</div>'+
    '<div class="add-row" style="margin-top:4px;"><input type="text" id="cap-new-categoria" placeholder="…o crea una categoría nueva"><button type="button" class="btn" id="cap-add-categoria">+</button></div>'+
    '<label class="field" style="display:block;margin-top:10px;">Descripción<textarea id="cap-descripcion" style="width:100%;min-height:60px;">'+esc(it.descripcion)+'</textarea></label>'+
    '<div style="margin-top:12px;"><span class="sub" style="display:block;margin-bottom:6px;">Nivel actual — <span id="cap-nivel-label">'+it.nivel+'/10 · '+esc(capacidadesNivelDesc(it.nivel))+'</span></span>'+
      '<input type="range" min="1" max="10" id="cap-nivel" value="'+it.nivel+'" style="width:100%;">'+
    '</div>'+
    '<label class="field" style="display:block;margin-top:10px;">Evidencias (ejemplos reales donde la has demostrado)<textarea id="cap-evidencias" style="width:100%;min-height:50px;">'+esc(it.evidencias)+'</textarea></label>'+
    '<label class="field" style="display:block;margin-top:10px;">Fortalezas relacionadas<input type="text" id="cap-fortalezas" value="'+esc(it.fortalezas)+'"></label>'+
    '<label class="field" style="display:block;margin-top:10px;">Aspectos que necesitas mejorar<input type="text" id="cap-mejorar" value="'+esc(it.mejorar)+'"></label>'+
    '<div class="row" style="gap:10px;margin-top:14px;">'+
      '<button type="button" class="btn primary" id="cap-save">'+iconSVG('check',14)+'<span>'+(editing?'Guardar cambios':'Guardar capacidad')+'</span></button>'+
      '<button type="button" class="btn ghost" id="cap-cancel">Cancelar</button>'+
    '</div>'+
  '</div>';
}
function capacidadesItemCardHTML(it){
  var open = state.capacidadesOpenItemId===it.id;
  var hist = (it.nivelHistory||[]).map(function(e){return e.value;});
  return '<div class="lesson-module">'+
    '<button type="button" class="lesson-module-head" data-cap-item-toggle="'+it.id+'">'+
      iconSVG(open?'chevronDown':'chevronRight',15)+
      '<span class="lesson-module-head-text">'+
        '<span class="lesson-module-title">'+esc(it.nombre||"Sin título")+'</span>'+
        '<span class="lesson-module-count">'+it.nivel+'/10 · '+esc(capacidadesNivelDesc(it.nivel))+'</span>'+
      '</span>'+
    '</button>'+
    (open ? '<div style="padding:0 16px 16px;">'+
      (it.descripcion?'<p class="sub" style="margin:0 0 8px;">'+esc(it.descripcion)+'</p>':'')+
      (it.evidencias?'<p class="sub" style="margin:0 0 8px;"><b>Evidencias:</b> '+esc(it.evidencias)+'</p>':'')+
      (it.fortalezas?'<p class="sub" style="margin:0 0 8px;"><b>Fortalezas:</b> '+esc(it.fortalezas)+'</p>':'')+
      (it.mejorar?'<p class="sub" style="margin:0 0 8px;"><b>A mejorar:</b> '+esc(it.mejorar)+'</p>':'')+
      (hist.length>1 ? sparklineSVG(hist,1,10,'var(--accent)',220,28) : '')+
      '<p class="sub" style="margin:4px 0 8px;font-size:11.5px;">Última evaluación: '+esc(fmtDateLong(it.fechaEvaluacion))+'</p>'+
      '<div class="row" style="gap:8px;"><button type="button" class="btn ghost" data-cap-edit="'+it.id+'">'+iconSVG('edit',13)+'<span>Editar</span></button>'+
        '<button type="button" class="btn ghost danger" data-cap-del="'+it.id+'">'+iconSVG('trash',13)+'<span>Eliminar</span></button></div>'+
    '</div>' : '')+
  '</div>';
}
/* ---- Resumen (radar de categorías + capacidades más/menos desarrolladas) ---- */
function capacidadesResumenHTML(){
  var items = capacidadesSorted();
  var cats = capacidadesCategoriaAverages();
  var catsConDatos = capacidadesAllCategorias().filter(function(c){return cats[c]>0;});
  var top = items.slice().sort(function(a,b){return b.nivel-a.nivel;}).slice(0,5);
  var bottom = items.slice().sort(function(a,b){return a.nivel-b.nivel;}).slice(0,5);
  var enDesarrollo = state.capacidadesNuevas.filter(function(it){return it.estado==="en_desarrollo";});
  var html = '<div class="card"><div class="row wrap" style="gap:18px;">'+
      '<div><div class="mono" style="font-size:22px;font-weight:700;">'+items.length+'</div><div class="sub" style="margin:0;">Capacidades identificadas</div></div>'+
      '<div><div class="mono" style="font-size:22px;font-weight:700;">'+enDesarrollo.length+'</div><div class="sub" style="margin:0;">Nuevas en desarrollo</div></div>'+
    '</div></div>';
  html += '<div class="card"><h2>Nivel promedio por categoría</h2>'+
    (catsConDatos.length ? radarSVG(cats, catsConDatos) : '<p class="sub" style="font-style:italic;">Registra capacidades para ver tu rueda de categorías.</p>')+
  '</div>';
  if(top.length){
    html += '<div class="card"><h2>Capacidades más desarrolladas</h2>'+barsSVG(top.map(function(it){return it.nivel;}),10,'var(--accent)')+
      '<div class="row wrap" style="gap:8px;margin-top:8px;">'+top.map(function(it){return '<span class="pill">'+esc(it.nombre)+' · '+it.nivel+'/10</span>';}).join('')+'</div></div>';
    html += '<div class="card"><h2>Capacidades que necesitan mejorar</h2>'+barsSVG(bottom.map(function(it){return it.nivel;}),10,'var(--gold)')+
      '<div class="row wrap" style="gap:8px;margin-top:8px;">'+bottom.map(function(it){return '<span class="pill">'+esc(it.nombre)+' · '+it.nivel+'/10</span>';}).join('')+'</div></div>';
  }
  return html;
}
function capacidadesActualesHTML(){
  var items = capacidadesSorted();
  var html = items.length ? capacidadesResumenHTML() : '';
  html += capacidadesItemFormHTML();
  if(!items.length){ html += '<div class="card community-empty-cta">'+iconSVG('bolt',30)+'<p class="sub" style="margin-top:8px;">Todavía no registras capacidades.</p></div>'; return html; }
  var byCat = {}, order = [];
  items.forEach(function(it){ var c=it.categoria||"Sin categoría"; if(!byCat[c]){byCat[c]=[];order.push(c);} byCat[c].push(it); });
  order.forEach(function(cat){
    html += '<h3 class="belief-cell-label" style="margin:18px 2px 8px;">'+esc(cat)+'</h3>';
    html += '<div class="card" style="padding:8px 0;">' + byCat[cat].map(capacidadesItemCardHTML).join('') + '</div>';
  });
  return html;
}
/* ---- C/D. Nuevas capacidades + plan de desarrollo ---- */
function capacidadesNuevaFormHTML(){
  var editing = state.capacidadesNuevaEditingId ? state.capacidadesNuevas.find(function(x){return x.id===state.capacidadesNuevaEditingId;}) : null;
  var it = editing || {nombre:"",categoria:capacidadesAllCategorias()[0],porQue:"",comoContribuye:"",nivelActual:1,nivelObjetivo:8,conocimientos:"",actividades:"",recursos:"",fechaInicio:todayISO(),fechaObjetivo:""};
  if(!state.capacidadesNuevaFormOpen && !editing) return '<div class="card"><button type="button" class="btn" id="capn-form-open" style="width:100%;text-align:left;color:var(--muted);">'+iconSVG('plus',15)+'<span>Añadir una nueva capacidad a desarrollar</span></button></div>';
  return '<div class="card">'+
    '<h2>'+(editing?'Editar nueva capacidad':'Nueva capacidad a desarrollar')+'</h2>'+
    '<div class="row wrap config-fields">'+
      configFieldHTML('Nombre de la capacidad', '<input type="text" id="capn-nombre" value="'+esc(it.nombre)+'" placeholder="Ej. Hablar en público">')+
      configFieldHTML('Categoría', capacidadesCategoriaSelectHTML('capn-categoria', it.categoria))+
    '</div>'+
    '<label class="field" style="display:block;margin-top:10px;">¿Por qué quiero desarrollarla?<textarea id="capn-porque" style="width:100%;min-height:50px;">'+esc(it.porQue)+'</textarea></label>'+
    '<label class="field" style="display:block;margin-top:10px;">¿Cómo contribuirá a mi propósito de vida?<textarea id="capn-contribuye" style="width:100%;min-height:50px;">'+esc(it.comoContribuye)+'</textarea></label>'+
    '<div class="row wrap" style="gap:16px;margin-top:10px;">'+
      '<div style="flex:1;min-width:160px;"><span class="sub" style="display:block;margin-bottom:6px;">Nivel actual — <span id="capn-actual-label">'+it.nivelActual+'/10</span></span><input type="range" min="1" max="10" id="capn-actual" value="'+it.nivelActual+'" style="width:100%;"></div>'+
      '<div style="flex:1;min-width:160px;"><span class="sub" style="display:block;margin-bottom:6px;">Nivel objetivo — <span id="capn-objetivo-label">'+it.nivelObjetivo+'/10</span></span><input type="range" min="1" max="10" id="capn-objetivo" value="'+it.nivelObjetivo+'" style="width:100%;"></div>'+
    '</div>'+
    '<label class="field" style="display:block;margin-top:10px;">Conocimientos que necesito adquirir<textarea id="capn-conocimientos" style="width:100%;min-height:50px;">'+esc(it.conocimientos)+'</textarea></label>'+
    '<label class="field" style="display:block;margin-top:10px;">Actividades y ejercicios<textarea id="capn-actividades" style="width:100%;min-height:50px;">'+esc(it.actividades)+'</textarea></label>'+
    '<label class="field" style="display:block;margin-top:10px;">Recursos de aprendizaje (libros, cursos, vídeos, mentores…)<textarea id="capn-recursos" style="width:100%;min-height:50px;">'+esc(it.recursos)+'</textarea></label>'+
    '<div class="row wrap config-fields" style="margin-top:4px;">'+
      configFieldHTML('Fecha de inicio', '<input type="date" id="capn-fecha-inicio" value="'+esc(it.fechaInicio)+'">')+
      configFieldHTML('Fecha objetivo', '<input type="date" id="capn-fecha-objetivo" value="'+esc(it.fechaObjetivo)+'">')+
    '</div>'+
    '<div class="row" style="gap:10px;margin-top:14px;">'+
      '<button type="button" class="btn primary" id="capn-save">'+iconSVG('check',14)+'<span>'+(editing?'Guardar cambios':'Guardar')+'</span></button>'+
      '<button type="button" class="btn ghost" id="capn-cancel">Cancelar</button>'+
    '</div>'+
  '</div>';
}
function capacidadesNuevaCardHTML(it){
  var open = state.capacidadesOpenNuevaId===it.id;
  return '<div class="lesson-module">'+
    '<button type="button" class="lesson-module-head" data-capn-toggle="'+it.id+'">'+
      iconSVG(open?'chevronDown':'chevronRight',15)+
      '<span class="lesson-module-head-text">'+
        '<span class="lesson-module-title">'+esc(it.nombre||"Sin título")+'</span>'+
        '<span class="lesson-module-count">'+it.nivelActual+' → '+it.nivelObjetivo+'/10 · '+esc(it.categoria||"")+'</span>'+
      '</span>'+
    '</button>'+
    (open ? '<div style="padding:0 16px 16px;">'+
      (it.porQue?'<p class="sub" style="margin:0 0 8px;"><b>Por qué:</b> '+esc(it.porQue)+'</p>':'')+
      '<div class="row" style="gap:8px;"><button type="button" class="btn ghost" data-capn-edit="'+it.id+'">'+iconSVG('edit',13)+'<span>Editar</span></button>'+
        '<button type="button" class="btn" data-capn-plan="'+it.id+'">'+iconSVG('flag',13)+'<span>Ver plan de desarrollo</span></button>'+
        '<button type="button" class="btn ghost danger" data-capn-del="'+it.id+'">'+iconSVG('trash',13)+'<span>Eliminar</span></button></div>'+
    '</div>' : '')+
  '</div>';
}
function capacidadesNuevasHTML(){
  var html = capacidadesNuevaFormHTML();
  var groups = {pendiente:[], en_desarrollo:[], conseguida:[]};
  state.capacidadesNuevas.forEach(function(it){ (groups[it.estado]||groups.pendiente).push(it); });
  if(!state.capacidadesNuevas.length){ html += '<div class="card community-empty-cta">'+iconSVG('plus',28)+'<p class="sub" style="margin-top:8px;">Todavía no registras capacidades que quieras desarrollar.</p></div>'; return html; }
  ["en_desarrollo","pendiente","conseguida"].forEach(function(estado){
    if(!groups[estado].length) return;
    html += '<h3 class="belief-cell-label" style="margin:18px 2px 8px;">'+esc(CAPACIDADES_ESTADO_LABEL[estado])+'</h3>';
    html += '<div class="card" style="padding:8px 0;">' + groups[estado].map(capacidadesNuevaCardHTML).join('') + '</div>';
  });
  return html;
}
/* ---- Plan de desarrollo ---- */
function capacidadesPlanBackBtnHTML(){
  return '<button type="button" class="btn ghost" id="capn-plan-back" style="margin-bottom:4px;">'+iconSVG('chevronLeft',14)+'<span>Volver a nuevas capacidades</span></button>';
}
function capacidadesPlanHTML(){
  var nuevas = state.capacidadesNuevas;
  if(!nuevas.length) return capacidadesPlanBackBtnHTML()+'<div class="card community-empty-cta">'+iconSVG('flag',28)+'<p class="sub" style="margin-top:8px;">Primero añade una capacidad en "Nuevas capacidades".</p></div>';
  var activeId = nuevas.some(function(x){return x.id===state.capacidadesPlanActivoId;}) ? state.capacidadesPlanActivoId : nuevas[0].id;
  var it = nuevas.find(function(x){return x.id===activeId;});
  var hist = (it.nivelHistory||[]).map(function(e){return e.value;});
  var html = capacidadesPlanBackBtnHTML();
  html += '<div class="card"><h2>Plan de desarrollo</h2>'+
    '<select id="capn-plan-select" style="margin-top:8px;width:100%;">'+nuevas.map(function(n){ return '<option value="'+n.id+'" '+(n.id===activeId?'selected':'')+'>'+esc(n.nombre||"Sin título")+'</option>'; }).join('')+'</select>'+
  '</div>';
  html += '<div class="card"><div class="row between" style="align-items:flex-start;"><h2 style="margin:0;">'+esc(it.nombre)+'</h2>'+
    '<select id="capn-plan-estado" style="flex:none;">'+Object.keys(CAPACIDADES_ESTADO_LABEL).map(function(k){ return '<option value="'+k+'" '+(k===it.estado?'selected':'')+'>'+CAPACIDADES_ESTADO_LABEL[k]+'</option>'; }).join('')+'</select>'+
  '</div>'+
    '<div class="row wrap" style="gap:16px;margin-top:10px;"><span class="sub" style="margin:0;">Nivel actual: <b>'+it.nivelActual+'/10</b></span><span class="sub" style="margin:0;">Objetivo: <b>'+it.nivelObjetivo+'/10</b></span></div>'+
    (hist.length>1 ? sparklineSVG(hist,1,10,'var(--accent)',260,32) : '')+
    '<div class="row" style="gap:10px;align-items:center;margin-top:10px;"><input type="range" min="1" max="10" id="capn-plan-nivel" value="'+it.nivelActual+'" style="flex:1;"><span class="v mono" id="capn-plan-nivel-out" style="width:26px;text-align:right;">'+it.nivelActual+'</span>'+
      '<button type="button" class="btn ghost" id="capn-plan-registrar">Registrar avance</button></div>'+
  '</div>';
  html += '<div class="card"><h2>Etapas del proceso</h2><textarea id="capn-plan-etapas" style="width:100%;min-height:60px;">'+esc(it.plan.etapas)+'</textarea></div>';
  html += '<div class="card"><h2>Acciones prácticas</h2><textarea id="capn-plan-acciones" style="width:100%;min-height:60px;">'+esc(it.plan.accionesPracticas)+'</textarea></div>';
  html += '<div class="card"><h2>Frecuencia de práctica</h2><input type="text" id="capn-plan-frecuencia" value="'+esc(it.plan.frecuencia)+'" placeholder="Ej. 3 veces por semana" style="width:100%;border:1px solid var(--border);border-radius:var(--radius-sm);padding:9px 10px;"></div>';
  html += '<div class="card"><h2>Evidencias de progreso</h2><textarea id="capn-plan-evidencias" style="width:100%;min-height:60px;">'+esc(it.plan.evidenciasProgreso)+'</textarea></div>';
  return html;
}
/* ---- Categorías ---- */
function capacidadesCategoriasHTML(){
  var cats = capacidadesAllCategorias();
  var html = '<div class="card"><h2>Categorías</h2><p class="sub" style="margin:4px 0 12px;">Las mismas categorías que ves en el desplegable al registrar una capacidad. Edítalas, elimínalas o agrega nuevas.</p>'+
    '<div class="stack" id="cap-cat-manage-list">'+
    cats.map(function(c,i){
      return '<div class="row" style="gap:8px;"><input type="text" data-capcat-edit="'+i+'" value="'+esc(c)+'" style="flex:1;"><button class="btn ghost danger" data-capcat-del="'+i+'">'+iconSVG('close',13)+'</button></div>';
    }).join('')+
    '</div><div class="add-row" style="margin-top:10px;"><input type="text" id="cap-cat-new" placeholder="Nueva categoría"><button class="btn" id="cap-cat-add">+</button></div>'+
  '</div>';
  return html;
}
/* ---- Consolidado ---- */
function capacidadesConsolidadoHTML(){
  var items = capacidadesSorted();
  var byCat = {}, order = [];
  items.forEach(function(it){ var c=it.categoria||"Sin categoría"; if(!byCat[c]){byCat[c]=[];order.push(c);} byCat[c].push(it); });
  var top = items.slice().sort(function(a,b){return b.nivel-a.nivel;}).slice(0,5);
  var html = '<div class="card no-print"><p class="sub" style="margin:0 0 10px;">Este documento se actualiza automáticamente con tu Inventario de Capacidades.</p>'+
    '<button type="button" class="btn primary" id="cap-consolidado-print" style="width:100%;">'+iconSVG('download',14)+'<span>Imprimir / Guardar como PDF</span></button>'+
  '</div>';
  html += '<div class="card consolidado-doc" id="cap-consolidado-print-area">'+
    '<div class="consolidado-doc-head">'+
      '<div class="belief-cell-label" style="margin-bottom:6px;">Mi perfil de capacidades</div>'+
      '<h2 style="margin:0 0 10px;">Mis Capacidades</h2>'+
      '<p class="sub" style="margin:0;">'+items.length+' capacidad'+(items.length===1?'':'es')+' identificada'+(items.length===1?'':'s')+', de '+order.length+' categoría'+(order.length===1?'':'s')+'.</p>'+
    '</div>';
  if(!items.length){
    html += '<p class="sub" style="font-style:italic;">Todavía no has registrado capacidades. Pendiente de completar.</p>';
  } else {
    order.forEach(function(cat, i){
      html += '<div class="consolidado-chapter"><div class="consolidado-chapter-num">Categoría '+(i+1)+'</div><h3>'+esc(cat)+'</h3>'+
        byCat[cat].map(function(it){ return '<div style="margin-bottom:8px;"><b>'+esc(it.nombre)+'</b> — '+it.nivel+'/10 ('+esc(capacidadesNivelDesc(it.nivel))+')</div>'; }).join('')+
      '</div>';
    });
    html += '<div class="consolidado-chapter"><div class="consolidado-chapter-num">Fortalezas</div><h3>Principales fortalezas</h3>'+
      top.map(function(it){return '<p class="sub" style="margin:0 0 4px;">'+esc(it.nombre)+' — '+it.nivel+'/10</p>';}).join('')+
    '</div>';
  }
  if(state.capacidadesNuevas.length){
    html += '<div class="consolidado-chapter"><div class="consolidado-chapter-num">Objetivos</div><h3>Capacidades que quiero desarrollar</h3>'+
      state.capacidadesNuevas.map(function(it){
        return '<div style="margin-bottom:10px;"><b>'+esc(it.nombre)+'</b> ('+it.nivelActual+' → '+it.nivelObjetivo+'/10, '+esc(CAPACIDADES_ESTADO_LABEL[it.estado])+')'+
          (it.plan.etapas?'<p class="sub" style="margin:2px 0 0;">'+esc(it.plan.etapas)+'</p>':'')+'</div>';
      }).join('')+
    '</div>';
  }
  html += '</div>';
  return html;
}
/* El contenido de cada pestaña de Capacidades (actuales/nuevas/plan/categorías/consolidado) se
   reutiliza tal cual desde dos sitios: Tareas diarias (renderCapacidadesDiario) e ICP → Capacidades
   → Recursos (renderCapacidades). Por eso este refresco, y capacidadesModuleView/SetModuleView más
   abajo, miran state.activeTab para saber a cuál de los dos hay que volver a renderizar. */
function capacidadesRefresh(){ if(state.activeTab==="icp") renderCapacidades(); else renderCapacidadesDiario(); }
function wireCapacidadesItemForm(){
  var openBtn = $('#cap-form-open'); if(openBtn) openBtn.addEventListener('click', function(){ state.capacidadesFormOpen=true; capacidadesRefresh(); });
  var nivelInp = $('#cap-nivel'), nivelLabel = $('#cap-nivel-label');
  if(nivelInp && nivelLabel) nivelInp.addEventListener('input', function(){ nivelLabel.textContent = nivelInp.value+"/10 · "+capacidadesNivelDesc(parseInt(nivelInp.value,10)); });
  var addCatBtn = $('#cap-add-categoria');
  if(addCatBtn) addCatBtn.addEventListener('click', function(){
    var inp = $('#cap-new-categoria'); if(!inp || !inp.value.trim()) return;
    capacidadesAddCategoria(inp.value); inp.value=""; capacidadesRefresh();
  });
  var saveBtn = $('#cap-save');
  if(saveBtn) saveBtn.addEventListener('click', function(){
    var nombre = ($('#cap-nombre').value||"").trim(); if(!nombre) return;
    var patch = { nombre:nombre, categoria:$('#cap-categoria').value, descripcion:($('#cap-descripcion').value||"").trim(),
      nivel: parseInt($('#cap-nivel').value,10)||5, evidencias:($('#cap-evidencias').value||"").trim(),
      fortalezas:($('#cap-fortalezas').value||"").trim(), mejorar:($('#cap-mejorar').value||"").trim() };
    if(state.capacidadesEditingId) capacidadesUpdateItem(state.capacidadesEditingId, patch);
    else capacidadesAddItem(patch);
    state.capacidadesEditingId=null; state.capacidadesFormOpen=false;
    capacidadesRefresh();
  });
  var cancelBtn = $('#cap-cancel');
  if(cancelBtn) cancelBtn.addEventListener('click', function(){ state.capacidadesEditingId=null; state.capacidadesFormOpen=false; capacidadesRefresh(); });
}
function wireCapacidadesActuales(){
  wireCapacidadesItemForm();
  $all('[data-cap-item-toggle]').forEach(function(btn){
    btn.addEventListener('click', function(){ var id=btn.getAttribute('data-cap-item-toggle'); state.capacidadesOpenItemId = state.capacidadesOpenItemId===id?null:id; capacidadesRefresh(); });
  });
  $all('[data-cap-edit]').forEach(function(btn){
    btn.addEventListener('click', function(){ state.capacidadesEditingId=btn.getAttribute('data-cap-edit'); state.capacidadesFormOpen=true; capacidadesRefresh(); });
  });
  $all('[data-cap-del]').forEach(function(btn){
    btn.addEventListener('click', function(){ armDangerButton(btn,"¿Eliminar? Toca de nuevo", function(){ capacidadesDeleteItem(btn.getAttribute('data-cap-del')); capacidadesRefresh(); }); });
  });
}
function wireCapacidadesNuevaForm(){
  var openBtn = $('#capn-form-open'); if(openBtn) openBtn.addEventListener('click', function(){ state.capacidadesNuevaFormOpen=true; capacidadesRefresh(); });
  [['#capn-actual','#capn-actual-label',''],['#capn-objetivo','#capn-objetivo-label','']].forEach(function(pair){
    var inp=$(pair[0]), lab=$(pair[1]); if(inp&&lab) inp.addEventListener('input', function(){ lab.textContent = inp.value+"/10"; });
  });
  var saveBtn = $('#capn-save');
  if(saveBtn) saveBtn.addEventListener('click', function(){
    var nombre = ($('#capn-nombre').value||"").trim(); if(!nombre) return;
    var patch = { nombre:nombre, categoria:$('#capn-categoria').value, porQue:($('#capn-porque').value||"").trim(), comoContribuye:($('#capn-contribuye').value||"").trim(),
      nivelActual: parseInt($('#capn-actual').value,10)||1, nivelObjetivo: parseInt($('#capn-objetivo').value,10)||8,
      conocimientos:($('#capn-conocimientos').value||"").trim(), actividades:($('#capn-actividades').value||"").trim(), recursos:($('#capn-recursos').value||"").trim(),
      fechaInicio: $('#capn-fecha-inicio').value||todayISO(), fechaObjetivo: $('#capn-fecha-objetivo').value||"" };
    if(state.capacidadesNuevaEditingId) capacidadesUpdateNueva(state.capacidadesNuevaEditingId, patch);
    else capacidadesAddNueva(patch);
    state.capacidadesNuevaEditingId=null; state.capacidadesNuevaFormOpen=false;
    capacidadesRefresh();
  });
  var cancelBtn = $('#capn-cancel');
  if(cancelBtn) cancelBtn.addEventListener('click', function(){ state.capacidadesNuevaEditingId=null; state.capacidadesNuevaFormOpen=false; capacidadesRefresh(); });
}
function wireCapacidadesNuevas(){
  wireCapacidadesNuevaForm();
  $all('[data-capn-toggle]').forEach(function(btn){
    btn.addEventListener('click', function(){ var id=btn.getAttribute('data-capn-toggle'); state.capacidadesOpenNuevaId = state.capacidadesOpenNuevaId===id?null:id; capacidadesRefresh(); });
  });
  $all('[data-capn-edit]').forEach(function(btn){
    btn.addEventListener('click', function(){ state.capacidadesNuevaEditingId=btn.getAttribute('data-capn-edit'); state.capacidadesNuevaFormOpen=true; capacidadesRefresh(); });
  });
  $all('[data-capn-plan]').forEach(function(btn){
    btn.addEventListener('click', function(){ state.capacidadesPlanActivoId=btn.getAttribute('data-capn-plan'); capacidadesSetModuleView("plan"); capacidadesRefresh(); });
  });
  $all('[data-capn-del]').forEach(function(btn){
    btn.addEventListener('click', function(){ armDangerButton(btn,"¿Eliminar? Toca de nuevo", function(){ capacidadesDeleteNueva(btn.getAttribute('data-capn-del')); capacidadesRefresh(); }); });
  });
}
function wireCapacidadesPlan(){
  var backBtn = $('#capn-plan-back');
  if(backBtn) backBtn.addEventListener('click', function(){ capacidadesSetModuleView("nuevas"); capacidadesRefresh(); });
  var sel = $('#capn-plan-select');
  if(sel) sel.addEventListener('change', function(){ state.capacidadesPlanActivoId = sel.value; capacidadesRefresh(); });
  var estadoSel = $('#capn-plan-estado');
  if(estadoSel) estadoSel.addEventListener('change', function(){ capacidadesUpdateNueva(state.capacidadesPlanActivoId, {estado:estadoSel.value}); capacidadesRefresh(); });
  var nivelInp = $('#capn-plan-nivel'), nivelOut = $('#capn-plan-nivel-out');
  if(nivelInp && nivelOut) nivelInp.addEventListener('input', function(){ nivelOut.textContent = nivelInp.value; });
  var registrarBtn = $('#capn-plan-registrar');
  if(registrarBtn) registrarBtn.addEventListener('click', function(){
    capacidadesUpdateNueva(state.capacidadesPlanActivoId, {nivelActual: parseInt($('#capn-plan-nivel').value,10)});
    capacidadesRefresh();
  });
  [['#capn-plan-etapas','etapas'],['#capn-plan-acciones','accionesPracticas'],['#capn-plan-frecuencia','frecuencia'],['#capn-plan-evidencias','evidenciasProgreso']].forEach(function(pair){
    var inp = $(pair[0]);
    if(inp) inp.addEventListener('input', debounce(function(){
      var patch = {}; patch[pair[1]] = inp.value;
      capacidadesUpdatePlan(state.capacidadesPlanActivoId, patch);
    }, 600));
  });
}
function wireCapacidadesViewContent(view){
  switch(view){
    case "nuevas": wireCapacidadesNuevas(); break;
    case "plan": wireCapacidadesPlan(); break;
    case "categorias":
      $all('[data-capcat-edit]').forEach(function(inp){
        inp.addEventListener('change', function(){
          capacidadesEditCategoria(parseInt(inp.getAttribute('data-capcat-edit'),10), inp.value);
          capacidadesRefresh();
        });
      });
      $all('[data-capcat-del]').forEach(function(btn){
        btn.addEventListener('click', function(){
          armDangerButton(btn, "¿Eliminar? Toca de nuevo", function(){
            capacidadesDeleteCategoria(parseInt(btn.getAttribute('data-capcat-del'),10));
            capacidadesRefresh();
          });
        });
      });
      var capCatAddBtn = $('#cap-cat-add');
      if(capCatAddBtn) capCatAddBtn.addEventListener('click', function(){
        var inp = $('#cap-cat-new'); if(!inp || !inp.value.trim()) return;
        capacidadesAddCategoria(inp.value); inp.value=""; capacidadesRefresh();
      });
      var capCatNewInp = $('#cap-cat-new');
      if(capCatNewInp) capCatNewInp.addEventListener('keydown', function(e){ if(e.key==="Enter") $('#cap-cat-add').click(); });
      break;
    case "consolidado":
      var pBtn = $('#cap-consolidado-print'); if(pBtn) pBtn.addEventListener('click', function(){ window.print(); });
      break;
    default: wireCapacidadesActuales();
  }
}
/* ================= RENDER: TAREAS DIARIAS > MIS CAPACIDADES ================= */
/* El mapa de capacidades (actuales/nuevas/plan/categorías/consolidado) vive en Tareas diarias
   para la práctica del día a día, y también dentro de ICP → Capacidades → Recursos (mismo
   contenido y wiring, mismos datos — ver capacidadesIcpRecursosContentHTML más abajo). "Plan de
   desarrollo" es una vista interna a la que se llega solo desde "Nuevas capacidades" (botón "Ver
   plan de desarrollo") — por eso la pestaña "Nuevas capacidades" del encabezado se marca activa
   también cuando la vista actual es "plan". */
function capacidadesModuleView(){
  if(state.activeTab==="icp") return state.capacidadesIcpRecursosView || "menu";
  var key = "diarioSubtab:"+state.diarioSubtab;
  if(state.diarioModuleViewBySubtab && Object.prototype.hasOwnProperty.call(state.diarioModuleViewBySubtab, key)){
    return state.diarioModuleViewBySubtab[key];
  }
  return "inicio";
}
function capacidadesSetModuleView(v){
  if(state.activeTab==="icp"){ state.capacidadesIcpRecursosView = v; return; }
  state.diarioModuleViewBySubtab["diarioSubtab:"+state.diarioSubtab] = v;
}
function capacidadesDiarioHeadHTML(){
  var view = capacidadesModuleView();
  var nuevasActive = (view==="nuevas" || view==="plan");
  return '<div class="card icp-greeting-card">'+
    '<div class="row between" style="align-items:flex-start;gap:14px;">'+
      '<div><h1 class="icp-greeting-title">Hola, '+esc(profileDisplayName())+'</h1>'+
        '<p class="sub" style="margin:6px 0 0;">Bienvenido a tus capacidades.</p></div>'+
      '<div class="row" style="gap:8px;align-items:center;flex:none;">'+
        '<button type="button" class="icp-head-cta-info icp-comunidad-btn" data-diario-module-tab="comunidad" aria-label="Comunidad" title="Comunidad">'+iconSVG('users',14)+'</button>'+
        '<span class="icp-streak-pill">'+iconSVG('flame',14)+'<span>'+tvDaysLabel(diarioStreakDays())+' de racha</span></span>'+
      '</div>'+
    '</div>'+
    '<div class="text-tabs" style="padding:0;margin-top:18px;">'+
      '<button type="button" class="text-tab'+(view==="inicio"?' active':'')+'" data-diario-module-tab="inicio">Inicio</button>'+
      '<button type="button" class="text-tab'+(view==="actuales"?' active':'')+'" data-diario-module-tab="actuales">Mis capacidades</button>'+
      '<button type="button" class="text-tab'+(nuevasActive?' active':'')+'" data-diario-module-tab="nuevas">Nuevas capacidades</button>'+
      '<button type="button" class="text-tab'+(view==="categorias"?' active':'')+'" data-diario-module-tab="categorias">Categorías</button>'+
      '<button type="button" class="text-tab'+(view==="consolidado"?' active':'')+'" data-diario-module-tab="consolidado">Consolidado</button>'+
    '</div>'+
  '</div>';
}
var CAPACIDADES_INICIO_IMG = { actuales:null, nuevas:null, categorias:null, consolidado:null };
var CAPACIDADES_INICIO_CARDS = [
  {id:"actuales", label:"Mis capacidades", icon:"bolt", color:"#A98BE0"},
  {id:"nuevas", label:"Nuevas capacidades", icon:"plus", color:"#D3C5F1"},
  {id:"categorias", label:"Categorías", icon:"compass", color:"#8E6AD6"},
  {id:"consolidado", label:"Consolidado", icon:"download", color:"#6A47B8"}
];
function capacidadesInicioHTML(){
  var cardsHTML = CAPACIDADES_INICIO_CARDS.map(function(c){
    return diarioInicioNavCardHTML(Object.assign({}, c, { img: CAPACIDADES_INICIO_IMG[c.id] }));
  }).join('');
  return diarioInicioCarouselHTML(cardsHTML, "capacidades");
}
/* Versión anterior (Mis capacidades / Nuevas / Categorías / Consolidado), sustituida por el modelo de fortalezas (ver más abajo). */
function renderCapacidadesDiarioLegacy(){
  var cTitle = capacidadesDiarioHeadHTML();
  var view = capacidadesModuleView();
  if(view==="comunidad"){
    $("#main").innerHTML = cTitle + diarioModuleComunidadHTML("capacidades");
    wireSubnavDropdowns();
    wireDiarioModuleTabs(renderCapacidadesDiario); wireFzDropdown();
    wireDiarioModuleComunidad("capacidades","Capacidades",renderCapacidadesDiario);
    return;
  }
  if(view==="inicio"){
    $("#main").innerHTML = cTitle + capacidadesInicioHTML();
    wireSubnavDropdowns();
    wireDiarioModuleTabs(renderCapacidadesDiario); wireFzDropdown();
    wireDiarioInicioCarousels();
    return;
  }
  if(!state.capacidadesItemsLoaded || !state.capacidadesNuevasLoaded){
    var elapsedCap = state.subscribeStartedAt ? (Date.now()-state.subscribeStartedAt) : 0;
    $("#main").innerHTML = cTitle + loadingOrStuckCard("Capacidades", elapsedCap<=10000);
    wireSubnavDropdowns();
    wireDiarioModuleTabs(renderCapacidadesDiario); wireFzDropdown();
    var rbCap = $('#retry-db-load'); if(rbCap) rbCap.addEventListener('click', function(){ initDb(); });
    if(elapsedCap<=10000) setTimeout(function(){ if(state.activeTab==="diario" && state.diarioSubtab==="capacidades" && (!state.capacidadesItemsLoaded || !state.capacidadesNuevasLoaded)) renderCapacidadesDiario(); }, 2000);
    return;
  }
  var content;
  switch(view){
    case "nuevas": content = capacidadesNuevasHTML(); break;
    case "plan": content = capacidadesPlanHTML(); break;
    case "categorias": content = capacidadesCategoriasHTML(); break;
    case "consolidado": content = capacidadesConsolidadoHTML(); break;
    default: content = capacidadesActualesHTML();
  }
  $("#main").innerHTML = cTitle + content;
  wireSubnavDropdowns();
  wireDiarioModuleTabs(renderCapacidadesDiario); wireFzDropdown();
  wireCapacidadesViewContent(view);
}
/* =====================================================================
   Tareas diarias → Capacidades: modelo de fortalezas humanas (v1.0)
   40 capacidades en 7 dominios. Cada día se marca lo que se hizo (1–3 conductas), cómo salió
   y con cuánta energía se terminó; «Mi historia» añade evidencias del pasado que no caducan.
   Nota 1–10 = 70 % resultado + 30 % energía (motor del paquete «the-value-fortalezas»).
   Datos (privados): config/fortalezas = {logs:[{date,items:[{id,r,e}],pair,medida}],
   hist:{scan:{id:0-4},moments:[{id,date,k,t,caps,e}]}, intents:{id:texto}, updatedAt}.
   Los id de capacidad son los del catálogo: no cambiarlos (los datos guardados dependen de ellos).
   ===================================================================== */
var FZ_TABS = [{id:"inicio", label:"Inicio"}, {id:"descripcion", label:"Descripción"}, {id:"actividades", label:"Meditaciones"}, {id:"test", label:"Test"}, {id:"historia", label:"Registro"}, {id:"hoy", label:"Tareas diarias"}, {id:"capacidades", label:"Mis capacidades"}, {id:"fortalezas", label:"Fortalezas y aprendizaje"}];
var FZ_DOMS = {"sab": {"n": "Sabiduría", "col": "#2f6f62", "desc": "Comprender el mundo y decidir con criterio"}, "cor": {"n": "Coraje", "col": "#b5652a", "desc": "Actuar pese al miedo, el cansancio o la oposición"}, "hum": {"n": "Humanidad", "col": "#9c4a6a", "desc": "Cuidar los vínculos cercanos"}, "jus": {"n": "Justicia y liderazgo", "col": "#4a6a9c", "desc": "Vivir y trabajar bien en grupo"}, "tem": {"n": "Templanza y autogestión", "col": "#6a5a9e", "desc": "Gobernarse a uno mismo"}, "emo": {"n": "Equilibrio emocional", "col": "#a8842c", "desc": "Reconocer y gestionar las propias emociones"}, "tra": {"n": "Trascendencia", "col": "#4f7f8f", "desc": "Conectar con algo más grande que uno mismo"}};
var FZ_DOM_ORDER = ["sab","cor","hum","jus","tem","emo","tra"];
var FZ_CAPS = [{"id": "curiosidad", "d": "sab", "n": "Curiosidad", "c": "Exploré o pregunté por algo nuevo", "def": "Interés activo por explorar y descubrir, preguntando por el placer de entender.", "x": "Dispersión o preguntar lo que no corresponde.", "y": "Apatía ante lo nuevo.", "a": "Cada día, haz una pregunta más antes de dar algo por entendido.", "p": "Elige cada semana un tema o lugar desconocido y explóralo."}, {"id": "creatividad", "d": "sab", "n": "Creatividad", "c": "Tuve o probé una idea nueva", "def": "Generar ideas o formas de hacer originales que además funcionan.", "x": "Novedad sin utilidad, cambiar por cambiar.", "y": "Conformismo, repetir siempre lo mismo.", "a": "Para cada problema, escribe tres soluciones antes de elegir una.", "p": "Asume proyectos en los que haya que inventar desde cero."}, {"id": "critico", "d": "sab", "n": "Pensamiento crítico", "c": "Analicé algo antes de decidir", "def": "Examinar las cosas desde todos los ángulos, pesar la evidencia y cambiar de opinión si hace falta.", "x": "Cinismo o parálisis por análisis.", "y": "Credulidad, aceptar lo primero que se oye.", "a": "Antes de decidir, anota un argumento a favor y uno en contra.", "p": "Ofrécete a revisar decisiones importantes de tu entorno."}, {"id": "aprender", "d": "sab", "n": "Amor por aprender", "c": "Aprendí o estudié algo", "def": "Dominar de forma sistemática nuevas habilidades y conocimientos.", "x": "Acumular saber sin aplicarlo o usarlo para imponerse.", "y": "Estancamiento, creer que ya no hay nada que aprender.", "a": "Explica lo aprendido a otra persona el mismo día.", "p": "Fija un reto de aprendizaje al mes con un resultado visible."}, {"id": "perspectiva", "d": "sab", "n": "Perspectiva", "c": "Di un buen consejo o vi el cuadro completo", "def": "Ver el conjunto y aconsejar con sensatez.", "x": "Dar lecciones sin que las pidan.", "y": "Perderse en lo inmediato.", "a": "Ante un problema, pregúntate qué importará de esto dentro de un año.", "p": "Ofrécete como mentor o consejero."}, {"id": "resolver", "d": "sab", "n": "Resolución de problemas", "c": "Resolví un problema", "def": "Encontrar la causa de un problema y una salida que funcione.", "x": "Querer arreglarlo todo, incluso lo que otros solo querían contar.", "y": "Evitar los problemas o esperar que otro los resuelva.", "a": "Usa los cinco porqués para llegar a la causa antes de actuar.", "p": "Asume los problemas que otros evitan."}, {"id": "valentia", "d": "cor", "n": "Valentía", "c": "Hice algo que me daba miedo", "def": "Actuar según lo que crees correcto aunque haya miedo, riesgo u oposición.", "x": "Temeridad.", "y": "Callar o huir por miedo.", "a": "Cada semana, haz una cosa pequeña que te dé miedo y valga la pena.", "p": "Defiende causas o personas que lo necesiten."}, {"id": "perseverancia", "d": "cor", "n": "Perseverancia", "c": "Seguí con algo aunque costaba", "def": "Terminar lo que se empieza y mantener el esfuerzo pese a los obstáculos.", "x": "Terquedad.", "y": "Abandonar a la primera.", "a": "Divide la meta en pasos de 25 minutos y registra cada paso hecho.", "p": "Sé quien cierra los proyectos que otros abren."}, {"id": "autenticidad", "d": "cor", "n": "Autenticidad y honestidad", "c": "Dije la verdad o fui fiel a mí mismo", "def": "Decir la verdad, mostrarse como uno es y actuar en coherencia con lo que piensa.", "x": "Soltar verdades sin tacto.", "y": "Aparentar o mentir para agradar.", "a": "Cuando digas sí queriendo decir no, anótalo y busca la forma honesta de decirlo.", "p": "Asume roles en los que la confianza sea clave."}, {"id": "vitalidad", "d": "cor", "n": "Vitalidad", "c": "Hice algo con energía y entusiasmo", "def": "Vivir con energía y entusiasmo, haciendo las cosas con ganas.", "x": "Hiperactividad o agotar a los demás.", "y": "Desgana y pasividad.", "a": "Cuida el sueño, el movimiento y el descanso: la vitalidad depende del cuerpo.", "p": "Pon tu energía en el arranque de proyectos para mover al grupo."}, {"id": "iniciativa", "d": "cor", "n": "Iniciativa", "c": "Empecé algo sin que me lo pidieran", "def": "Detectar lo que hace falta y dar el primer paso.", "x": "Impulsividad o invadir el espacio de otros.", "y": "Esperar a que otro actúe.", "a": "Cada día, haz una acción pequeña que nadie te haya pedido y que mejore algo.", "p": "Lidera el arranque de proyectos nuevos."}, {"id": "asertividad", "d": "cor", "n": "Asertividad", "c": "Defendí mi opinión con respeto", "def": "Expresar lo que piensas, necesitas y no aceptas, respetando al otro.", "x": "Imposición o agresividad.", "y": "Callar para evitar el conflicto.", "a": "Practica la fórmula: cuando pasa X, siento Y y necesito Z.", "p": "Representa al grupo en conversaciones difíciles."}, {"id": "vinculo", "d": "hum", "n": "Vínculo afectivo", "c": "Cuidé una relación importante", "def": "Valorar las relaciones cercanas y dar y recibir afecto.", "x": "Dependencia o apego excesivo.", "y": "Aislamiento o frialdad.", "a": "Cada semana, ten una conversación sin pantallas con alguien a quien quieres.", "p": "Crea rituales con tu gente: comidas, llamadas, planes fijos."}, {"id": "amabilidad", "d": "hum", "n": "Amabilidad", "c": "Hice algo bueno por alguien", "def": "Hacer favores y buenas obras por otros sin esperar nada.", "x": "Complacencia, olvidarse de uno mismo.", "y": "Indiferencia o egoísmo.", "a": "Haz un acto amable anónimo cada día durante una semana.", "p": "Organiza ayudas o voluntariado."}, {"id": "empatia", "d": "hum", "n": "Empatía", "c": "Entendí cómo se sentía otro", "def": "Percibir y comprender lo que siente otra persona desde su punto de vista.", "x": "Cargar con las emociones de todos.", "y": "Insensibilidad.", "a": "Antes de opinar, pregunta: ¿cómo lo estás viviendo tú?", "p": "Acompaña a personas en momentos difíciles."}, {"id": "escucha", "d": "hum", "n": "Escucha activa", "c": "Escuché de verdad a alguien", "def": "Atender por completo lo que el otro dice, sin interrumpir ni preparar la respuesta.", "x": "Escuchar siempre y no decir nunca lo que piensas.", "y": "Interrumpir, juzgar o mirar el móvil.", "a": "En tu próxima conversación, resume lo que te dijeron antes de responder.", "p": "Sé la persona a la que acuden para sentirse escuchados."}, {"id": "social", "d": "hum", "n": "Inteligencia social", "c": "Supe qué decir o hacer con la gente", "def": "Entender a las personas y moverse con acierto en situaciones sociales.", "x": "Manipular o actuar siempre según lo que se espera.", "y": "Torpeza social o desconexión.", "a": "Tras una reunión, anota qué notaste en cada persona.", "p": "Presenta a personas que deberían conocerse."}, {"id": "equidad", "d": "jus", "n": "Equidad", "c": "Traté a alguien con justicia", "def": "Tratar a todos con justicia, sin que los sentimientos personales sesguen las decisiones.", "x": "Aplicar la norma sin mirar a la persona.", "y": "Favoritismo o parcialidad.", "a": "Antes de decidir algo que afecte a otros, pregúntate qué opinaría la parte que no está.", "p": "Asume roles de árbitro o de reparto."}, {"id": "equipo", "d": "jus", "n": "Trabajo en equipo", "c": "Colaboré en equipo", "def": "Ser un buen miembro de un grupo: leal, comprometido y cumplidor de tu parte.", "x": "Diluirse en el grupo u obedecer sin pensar.", "y": "Individualismo.", "a": "Al empezar algo en grupo, acuerda quién hace qué y para cuándo.", "p": "Busca proyectos compartidos en lugar de individuales."}, {"id": "liderazgo", "d": "jus", "n": "Liderazgo", "c": "Guié o motivé a otros", "def": "Orientar a un grupo hacia una meta y ayudar a que cada uno dé lo mejor.", "x": "Autoritarismo.", "y": "Evitar la responsabilidad de guiar.", "a": "Pide cada mes a tu equipo una mejora concreta sobre cómo lideras.", "p": "Dirige un proyecto pequeño."}, {"id": "comunicacion", "d": "jus", "n": "Comunicación", "c": "Expliqué una idea con claridad", "def": "Transmitir ideas de forma clara, adaptada y convincente.", "x": "Hablar más de lo necesario o persuadir a toda costa.", "y": "Mensajes confusos o silencio.", "a": "Prepara tus mensajes en tres frases: qué, por qué y qué pides.", "p": "Presenta o explica en nombre del grupo."}, {"id": "mediacion", "d": "jus", "n": "Mediación y negociación", "c": "Llegué a un acuerdo o calmé un conflicto", "def": "Encontrar acuerdos que funcionen para todas las partes.", "x": "Ver cada conversación como una negociación.", "y": "Evitar todo conflicto o imponerse.", "a": "Antes de negociar, define tu mínimo aceptable y tu alternativa si no hay acuerdo.", "p": "Encárgate de acuerdos y conflictos."}, {"id": "desarrollar", "d": "jus", "n": "Desarrollar a otros", "c": "Enseñé o ayudé a alguien a crecer", "def": "Ayudar a otros a aprender y crecer, reconociendo su potencial.", "x": "Enseñar sin que te lo pidan o sobreproteger.", "y": "Desinterés por el crecimiento ajeno.", "a": "Enseña con un ejemplo y deja que la otra persona lo intente sola.", "p": "Sé mentor de alguien que empieza."}, {"id": "autocontrol", "d": "tem", "n": "Autocontrol", "c": "Resistí un impulso", "def": "Regular lo que haces y sientes: resistir impulsos y cumplir lo que te propones.", "x": "Rigidez o represión.", "y": "Impulsividad.", "a": "Usa planes si-entonces: si me apetece X, entonces haré Y.", "p": "Ayuda a otros a construir hábitos."}, {"id": "prudencia", "d": "tem", "n": "Prudencia", "c": "Pensé bien antes de actuar", "def": "Elegir con cuidado, valorar las consecuencias y no correr riesgos innecesarios.", "x": "Indecisión o cautela excesiva.", "y": "Imprudencia.", "a": "Ante decisiones importantes, espera 24 horas y revisa.", "p": "Revisa los riesgos de proyectos ajenos."}, {"id": "humildad", "d": "tem", "n": "Humildad", "c": "Reconocí un error o el mérito de otro", "def": "Ver tus logros y límites con realismo, sin necesidad de destacar.", "x": "Autodesprecio.", "y": "Arrogancia.", "a": "Pide una crítica sincera a alguien de confianza y escúchala sin defenderte.", "p": "Da visibilidad al trabajo de otros."}, {"id": "perdon", "d": "tem", "n": "Perdón", "c": "Perdoné o solté un rencor", "def": "Soltar el resentimiento y dar otra oportunidad, sin negar el daño.", "x": "Permitir el abuso.", "y": "Rencor o venganza.", "a": "Escribe qué te dolió y qué decides soltar; no hace falta enviarlo.", "p": "Ayuda a reconciliar a otros."}, {"id": "foco", "d": "tem", "n": "Foco y concentración", "c": "Me concentré sin distraerme", "def": "Mantener la atención en lo importante e ignorar las distracciones.", "x": "Visión de túnel.", "y": "Dispersión.", "a": "Trabaja en bloques de 25 minutos con el móvil fuera de la vista.", "p": "Reserva tus horas de más foco para lo que más importa."}, {"id": "organizacion", "d": "tem", "n": "Organización y planificación", "c": "Planifiqué u organicé algo", "def": "Ordenar tareas, tiempos y recursos para llegar a una meta.", "x": "Rigidez o control.", "y": "Caos o improvisación constante.", "a": "Cada domingo, define tres prioridades de la semana y el primer paso de cada una.", "p": "Coordina eventos o proyectos con muchas piezas."}, {"id": "flexibilidad", "d": "tem", "n": "Flexibilidad y adaptación", "c": "Me adapté a un cambio", "def": "Cambiar de enfoque o de plan cuando la situación lo pide.", "x": "Perder tu rumbo por adaptarte a todo.", "y": "Rigidez.", "a": "Ante un cambio, escribe qué puedes controlar y qué no.", "p": "Acompaña a otros en los cambios."}, {"id": "autoconciencia", "d": "emo", "n": "Autoconciencia emocional", "c": "Me di cuenta de lo que sentía y por qué", "def": "Reconocer tus emociones en el momento y entender qué las provoca.", "x": "Rumiación o mirarse en exceso.", "y": "Desconexión de lo que sientes.", "a": "Tres veces al día, nombra con una palabra lo que sientes.", "p": "Usa lo que sabes de ti para elegir cuándo decidir."}, {"id": "regulacion", "d": "emo", "n": "Regulación emocional", "c": "Manejé bien una emoción difícil", "def": "Gestionar tus emociones para que no te dominen, sin reprimirlas.", "x": "Frialdad, no mostrar nunca lo que sientes.", "y": "Explosiones o bloqueos.", "a": "Haz tres respiraciones lentas antes de responder en un momento tenso.", "p": "Sé un apoyo en situaciones de crisis."}, {"id": "esperanza", "d": "emo", "n": "Esperanza y optimismo", "c": "Vi una salida o una oportunidad", "def": "Esperar lo mejor y trabajar para conseguirlo.", "x": "Optimismo ingenuo, ignorar riesgos reales.", "y": "Pesimismo o desesperanza.", "a": "Cada noche, escribe tres cosas que salieron bien y por qué.", "p": "Anima a otros en momentos bajos."}, {"id": "confianza", "d": "emo", "n": "Confianza en uno mismo", "c": "Confié en mi capacidad para lograr algo", "def": "Creer en tu capacidad para afrontar retos y lograr lo que te propones.", "x": "Sobrestimarse y subestimar las dificultades.", "y": "Inseguridad o autosabotaje.", "a": "Apunta cada semana un logro pequeño: la confianza se construye con pruebas.", "p": "Asume retos un poco por encima de tu nivel."}, {"id": "humor", "d": "emo", "n": "Humor", "c": "Hice reír o le vi el lado gracioso", "def": "Disfrutar de la risa y aliviar situaciones con ligereza.", "x": "Frivolidad o humor que hiere.", "y": "Seriedad excesiva.", "a": "Busca algo gracioso en tu día y compártelo.", "p": "Usa el humor para unir grupos tensos."}, {"id": "proposito", "d": "tra", "n": "Sentido y propósito", "c": "Hice algo que me importa de verdad", "def": "Tener claro para qué haces lo que haces y orientar tu vida hacia ello.", "x": "Fanatismo, sacrificarlo todo por una causa.", "y": "Vacío, falta de dirección.", "a": "Escribe en una frase para qué haces tu trabajo y revísala cada mes.", "p": "Conecta tus proyectos con tu propósito al explicarlos."}, {"id": "gratitud", "d": "tra", "n": "Gratitud", "c": "Agradecí algo", "def": "Darte cuenta de lo bueno que recibes y agradecerlo.", "x": "Agradecer por compromiso o servilismo.", "y": "Darlo todo por hecho.", "a": "Escribe cada noche tres cosas por las que estás agradecido.", "p": "Agradece en público el trabajo de otros."}, {"id": "belleza", "d": "tra", "n": "Apreciación de la belleza", "c": "Me detuve a admirar algo", "def": "Notar y valorar la belleza y la excelencia en la naturaleza, el arte o las personas.", "x": "Esnobismo o perfeccionismo.", "y": "Indiferencia.", "a": "Da un paseo a la semana solo para fijarte en lo bello.", "p": "Cuida la estética de lo que creas."}, {"id": "conexion", "d": "tra", "n": "Conexión con algo mayor", "c": "Me sentí parte de algo más grande", "def": "Sentir que formas parte de algo mayor que tú: la humanidad, la naturaleza o lo espiritual.", "x": "Fanatismo o desconexión de lo cotidiano.", "y": "Aislamiento o vacío.", "a": "Dedica 10 minutos al día a meditar, orar o contemplar.", "p": "Participa en causas que te superen."}, {"id": "ecuanimidad", "d": "tra", "n": "Ecuanimidad", "c": "Acepté con calma algo que no controlo", "def": "Aceptar con serenidad lo que no puedes cambiar y mantener la estabilidad interior.", "x": "Indiferencia o resignación.", "y": "Ansiedad y reactividad.", "a": "Ante un problema, separa lo que depende de ti de lo que no.", "p": "Acompaña a otros en pérdidas o cambios."}];
var FZ_RESIL = ["perseverancia", "regulacion", "esperanza", "flexibilidad", "vinculo", "confianza", "proposito"];
var FZ_CAP = {}; FZ_CAPS.forEach(function(c){ FZ_CAP[c.id] = c; });
var FZ_R_LBL = ["Mal","Regular","Bien","Muy bien","Excelente"];
var FZ_E_LBL = ["Agotado","Cansado","Igual","Con energía","A tope"];
var FZ_SCAN = [
  {v:0, l:"No lo he vivido"},
  {v:1, l:"Me cuesta", r:2, e:2},
  {v:2, l:"Lo hago, pero me agota", r:4, e:1.5},
  {v:3, l:"Se me da bien", r:4, e:3.5},
  {v:4, l:"Muy bien y lo disfruto", r:5, e:5}
];
var FZ_PROMPTS = [
  {k:"logro", lbl:"Logro", q:"Piensa en un logro del que te sientas orgulloso.", hint:"Ej.: sacar adelante un proyecto, cuidar a alguien, superar algo difícil", max:3, r:5, energy:true},
  {k:"antes", lbl:"Lo que se me daba bien antes", q:"Algo que se te daba bien antes y has dejado de hacer.", hint:"De niño, en otro trabajo, en otra etapa de tu vida…", max:2, r:4.5, e:4},
  {k:"piden", lbl:"Lo que me piden o reconocen", q:"¿Qué te piden o te reconocen siempre los demás?", hint:"Lo que la gente te dice que haces bien", max:3, r:4.5, e:3}
];
var FZ_PROMPT = {}; FZ_PROMPTS.forEach(function(p){ FZ_PROMPT[p.k] = p; });
var FZ_P = {K:2, PRIOR:5.5, HALF:30, W_SCAN:1, W_MOMENT:1.5, UMBRAL:7, UMBRAL_DORMIDA:8};
var FZ_CLS = {fort:["Fortaleza","is-fort"], apr:["Capacidad aprendida","is-apr"], eme:["Fortaleza emergente","is-eme"], des:["A desarrollar","is-des"], none:["Sin datos","is-none"]};

/* ---- Datos ---- */
function fzMem(){
  var m = state.fortalezas = state.fortalezas || {};
  if(!Array.isArray(m.logs)) m.logs = [];
  if(!m.intents || typeof m.intents!=="object") m.intents = {};
  if(m.hist===undefined) m.hist = null;
  return m;
}
function fzHasHist(){ var h = fzMem().hist; return !!(h && (Object.keys(h.scan||{}).length || (h.moments||[]).some(function(m){ return m.caps && m.caps.length; }))); }
function fzHasData(){ return fzMem().logs.length>0 || fzHasHist(); }
function fzPersist(){
  var m = fzMem(); m.updatedAt = nowISO();
  state.fortalezasLocalAt = Date.now();
  if(state.db) uDoc("config/fortalezas").set(JSON.parse(JSON.stringify(m))).catch(function(x){ console.error("fortalezas write failed", x); });
}
var fzPersistSoon = (function(){ var d = debounce(fzPersist, 450); return function(){ state.fortalezasLocalAt = Date.now(); d(); }; })();
function fzEnsureHist(){
  var m = fzMem(); if(!m.hist) m.hist = {scan:{}, moments:[]};
  m.hist.scan = m.hist.scan || {};
  m.hist.moments = (m.hist.moments||[]).filter(function(x){ return x.caps && x.caps.length; });
  if(!Array.isArray(m.hist.tests)) m.hist.tests = [];
  return m.hist;
}

/* ---- Fechas ---- */
function fzToday(){ return todayISO(); }
function fzDaysAgo(s, hoy){ return Math.round((Date.parse((hoy||fzToday())+"T00:00") - Date.parse(s+"T00:00"))/864e5); }
function fzNum(v){ return (Math.round(v*10)/10).toFixed(1).replace(".", ","); }
function fzFDate(d){ return d ? d.split("-").reverse().join("/") : ""; }

/* ---- Motor de puntuación (mismo cálculo que logica/motor.js) ---- */
function fzTo10(v){ return 1 + (v-1)*9/4; }
function fzCompute(){
  var mem = fzMem(), hoy = fzToday(), o = {};
  FZ_CAPS.forEach(function(c){ o[c.id] = {sw:0,sr:0,se:0,pw:0,ps:0,n:0,f30:0,hw:0,hr:0,mx:0,mu:0,mj:0}; });
  mem.logs.forEach(function(l){
    var ago = fzDaysAgo(l.date, hoy), w = Math.pow(0.5, ago/FZ_P.HALF);
    (l.items||[]).forEach(function(it){ var x = o[it.id]; if(!x) return; x.sw += w; x.sr += w*fzTo10(it.r); x.se += w*fzTo10(it.e); x.n++; if(ago<30) x.f30++; });
    if(l.medida && o[l.medida.id] && ago<60){ var m = o[l.medida.id]; if(l.medida.v===3) m.mx++; else if(l.medida.v===1) m.mu++; else if(l.medida.v===2) m.mj++; }
    if(l.pair && l.pair.w){
      var win = l.pair.w, lose = win===l.pair.a ? l.pair.b : l.pair.a;
      if(o[win]){ o[win].pw += w*.5; o[win].ps += w*.5*8; o[win].n += .5; }
      if(o[lose]){ o[lose].pw += w*.5; o[lose].ps += w*.5*3.5; o[lose].n += .5; }
    }
  });
  function addH(id, r, e, w){ var x = o[id]; if(!x) return; x.sw += w; x.sr += w*fzTo10(r); x.se += w*fzTo10(e); x.hw += w; x.hr += w*fzTo10(r); x.n += 1; }
  if(mem.hist){
    Object.keys(mem.hist.scan||{}).forEach(function(id){ var s = FZ_SCAN[mem.hist.scan[id]]; if(s && s.r) addH(id, s.r, s.e, FZ_P.W_SCAN); });
    (mem.hist.moments||[]).forEach(function(mo){ var P = FZ_PROMPT[mo.k]; if(!P) return; (mo.caps||[]).forEach(function(id){ addH(id, P.r, P.energy ? (mo.e||4) : P.e, FZ_P.W_MOMENT); }); });
  }
  return FZ_CAPS.map(function(c){
    var x = o[c.id], K = FZ_P.K, PR = FZ_P.PRIOR;
    var hc = x.hw ? x.hr/x.hw : 0;
    var C = (x.sr + x.ps + K*PR)/(x.sw + x.pw + K);
    var E = (x.se + K*PR)/(x.sw + K);
    var score = Math.min(10, Math.max(1, .7*C + .3*E));
    var cls = "none";
    if(x.n>=1) cls = C>=FZ_P.UMBRAL ? (E>=FZ_P.UMBRAL ? "fort" : "apr") : (E>=FZ_P.UMBRAL ? "eme" : "des");
    var conf = x.n<3 ? "Hipótesis" : (x.n<8 ? "En observación" : "Confirmada");
    var uso = (x.mx>=2 && x.mx>x.mj) ? "exceso" : (x.mu>=2 && x.mu>x.mj) ? "defecto" : null;
    return Object.assign({}, c, {C:C, E:E, score:score, ev:x.n, f30:x.f30, cls:cls, conf:conf, dorm: x.hw>0 && hc>=FZ_P.UMBRAL_DORMIDA && x.f30===0, hc:hc, uso:uso, nm:x.mx+x.mu+x.mj});
  });
}
function fzResilience(res){
  var rs = res.filter(function(c){ return FZ_RESIL.indexOf(c.id)>=0; });
  var ri = rs.reduce(function(t, c){ return t + c.score; }, 0)/rs.length;
  var low = rs.slice().sort(function(a, b){ return a.score - b.score; })[0];
  return {ri:ri, rs:rs, low:low};
}
function fzStreak(){
  var set = {}; fzMem().logs.forEach(function(l){ set[l.date] = 1; });
  var d = new Date(), s = 0;
  if(!set[toISO(d)]) d.setDate(d.getDate()-1);
  while(set[toISO(d)]){ s++; d.setDate(d.getDate()-1); }
  return s;
}
function fzHabituales(){
  var n = {}; fzMem().logs.forEach(function(l){ (l.items||[]).forEach(function(i){ n[i.id] = (n[i.id]||0)+1; }); });
  var top = Object.keys(n).filter(function(id){ return FZ_CAP[id]; }).sort(function(a, b){ return n[b]-n[a]; }).slice(0, 8), i = 0;
  while(top.length<8 && i<80){ var d = FZ_DOM_ORDER[i % FZ_DOM_ORDER.length]; var c = FZ_CAPS.filter(function(x){ return x.d===d; }).find(function(x){ return top.indexOf(x.id)<0; }); if(c) top.push(c.id); i++; }
  return top;
}
function fzPairFor(ck){
  var res = fzCompute().slice().sort(function(a, b){ return a.ev-b.ev || a.id.localeCompare(b.id); });
  var seed = parseInt(fzToday().replace(/-/g, ""), 10) % 5, a = res[seed % res.length];
  var b = res.find(function(x){ return x.d!==a.d && x.id!==a.id && ck.sel.indexOf(x.id)<0; }) || res[1];
  return {a:a.id, b:b.id};
}
function fzMedidaFor(){
  var c = fzCompute().filter(function(x){ return x.C>=FZ_P.UMBRAL && x.ev>=3; }).sort(function(a, b){ return a.nm-b.nm || b.score-a.score; });
  return c.length ? c[0].id : null;
}
function fzCkNew(){ return {sel:[], r:{}, e:{}, pw:null, pair:null, editing:false, mode:null, medId:null, medV:null, q:"", all:false}; }
function fzCk(){ return state.fzCk = state.fzCk || fzCkNew(); }
function fzNm(){ return state.fzNm = state.fzNm || {k:"logro", t:"", caps:[], e:null}; }

/* ---- Cabecera (mismo diseño que el resto de Tareas diarias) ---- */
function fzView(){
  var v = capacidadesModuleView();
  if(v!=="comunidad" && FZ_TABS.every(function(t){ return t.id!==v; })) v = "inicio";
  return v;
}
var FZ_ANALISIS = ["capacidades", "fortalezas"];
function fzTabLabel(id){ var t = FZ_TABS.find(function(x){ return x.id===id; }); return t ? t.label : ""; }
function fzHeadHTML(view){
  var inAn = FZ_ANALISIS.indexOf(view)>=0;
  var where = view==="inicio" || view==="comunidad" ? '' : ' · '+(inAn ? 'Biblioteca › ' : '')+esc(fzTabLabel(view));
  function tab(t){ return '<button type="button" class="text-tab'+(view===t.id?' active':'')+'" data-diario-module-tab="'+t.id+'" role="tab" aria-selected="'+(view===t.id)+'">'+esc(t.label)+'</button>'; }
  var main = FZ_TABS.filter(function(t){ return FZ_ANALISIS.indexOf(t.id)<0; }).map(tab).join('');
  var dd = '<div class="fz-dd'+(inAn?' is-active':'')+'">'+
      '<button type="button" class="text-tab fz-dd-btn'+(inAn?' active':'')+'" data-fz-dd aria-haspopup="true" aria-expanded="false">Biblioteca '+iconSVG('chevronDown',13)+'</button>'+
      '<div class="fz-dd-menu" role="menu">'+FZ_ANALISIS.map(function(id){
        return '<button type="button" role="menuitem" class="fz-dd-item'+(view===id?' is-on':'')+'" data-diario-module-tab="'+id+'">'+esc(fzTabLabel(id))+'</button>';
      }).join('')+'</div>'+
    '</div>';
  return '<div class="card icp-greeting-card">'+
    '<div class="row between" style="align-items:flex-start;gap:14px;">'+
      '<div><h1 class="icp-greeting-title">Hola, '+esc(profileDisplayName())+'</h1>'+
        '<p class="sub fz-where" style="margin:6px 0 0;">Estás en <b>Capacidades y fortalezas</b>'+where+'</p></div>'+
      '<div class="row" style="gap:8px;align-items:center;flex:none;">'+
        '<button type="button" class="icp-head-cta-info icp-comunidad-btn" data-diario-module-tab="comunidad" aria-label="Comunidad" title="Comunidad">'+iconSVG('users',14)+'</button>'+
        '<span class="icp-streak-pill">'+iconSVG('flame',14)+'<span>'+tvDaysLabel(diarioStreakDays())+' de racha</span></span>'+
      '</div>'+
    '</div>'+
    '<div class="text-tabs val-tabs fz-tabs" style="padding:0;margin-top:18px;" role="tablist" aria-label="Capacidades">'+main+dd+'</div>'+
  '</div>';
}
/* Desplegable «Análisis»: el menú va en position:fixed porque la barra de pestañas tiene overflow (lo recortaría). */
function fzCloseDd(){
  $all('.fz-dd.open').forEach(function(d){ d.classList.remove('open'); var b = d.querySelector('[data-fz-dd]'); if(b) b.setAttribute('aria-expanded','false'); });
}
function wireFzDropdown(){
  var btn = document.querySelector('[data-fz-dd]'); if(!btn) return;
  var dd = btn.parentNode, menu = dd.querySelector('.fz-dd-menu');
  btn.addEventListener('click', function(e){
    e.stopPropagation();
    if(dd.classList.contains('open')){ fzCloseDd(); return; }
    dd.classList.add('open'); btn.setAttribute('aria-expanded','true');
    fzPlaceDd();
  });
  var tabs = dd.parentNode; if(tabs) tabs.addEventListener('scroll', fzPlaceDd, {passive:true});
}
function fzPlaceDd(){
  var dd = document.querySelector('.fz-dd.open'); if(!dd) return;
  var btn = dd.querySelector('[data-fz-dd]'), menu = dd.querySelector('.fz-dd-menu'), r = btn.getBoundingClientRect();
  var left = Math.min(r.right - menu.offsetWidth, window.innerWidth - menu.offsetWidth - 12);
  menu.style.left = Math.max(12, left)+'px'; menu.style.top = (r.bottom + 6)+'px';
}
if(!window.__fzDdGlobal){
  window.__fzDdGlobal = true;
  document.addEventListener('click', function(e){ if(!e.target.closest || !e.target.closest('.fz-dd-menu')) fzCloseDd(); });
  window.addEventListener('scroll', fzPlaceDd, {passive:true});
  window.addEventListener('resize', fzCloseDd);
  document.addEventListener('keydown', function(e){ if(e.key==="Escape") fzCloseDd(); });
}
function fzKpisHTML(res){
  var fort = res.filter(function(c){ return c.cls==="fort" && c.conf!=="Hipótesis"; }).length;
  var ri = fzHasData() ? fzNum(fzResilience(res).ri) : '—';
  return '<div class="val-kpis fz-kpis">'+
    '<div><b>'+fzStreak()+'</b><span>días seguidos</span></div>'+
    '<div><b>'+fzMem().logs.length+'</b><span>registros</span></div>'+
    '<div><b>'+fort+'</b><span>fortalezas confirmadas</span></div>'+
    '<div><b>'+ri+'</b><span>índice de resiliencia</span></div>'+
  '</div>';
}

/* ---- Inicio ---- */
/* Inicio con las mismas tarjetas que Tareas diarias › Mis creencias (David, 2026-11-22). */
function fzInicioCardsHTML(){
  var IMG = "dev/Assets/Capacidades.jpg", mem = fzMem(), H = mem.hist || {}, res = fzCompute();
  var todayLog = mem.logs.find(function(l){ return l.date===fzToday(); }), st = fzStreak();
  var tests = fzTests(), last = tests[tests.length-1], nMom = (H.moments||[]).length;
  var fort = res.filter(function(c){ return c.cls==="fort" && c.conf!=="Hipótesis"; }).length;
  var M = FORTALEZAS_MEDITACIONES;
  return dccNavCardsHTML([
    {id:"descripcion", title:"Descripción", cover:"Lo que te hace fuerte", img:IMG, pos:"30% 45%", bg:"#D3C5F1",
      meta:"Cómo funciona el sistema", pct:fzHasData()?100:0, k:"Paso 1", t:"Entiende qué son tus fortalezas", s:"5 min de lectura", foot:"Empieza aquí si es tu primera vez"},
    {id:"actividades", title:"Meditaciones", cover:"Medita y descubre", img:IMG, pos:"55% 40%", bg:"#C4B0EE",
      meta:"Meditaciones guiadas", pct:null, k:"Paso 2", t:M[0].title, s:M.length+" meditaciones · "+M.reduce(function(a,g){ return a+g.minutes; },0)+" min en total", foot:"Hazlas en orden, a tu ritmo"},
    {id:"test", title:"Test", cover:"A lo largo de tu vida", img:IMG, pos:"38% 44%", bg:"#B79CEA",
      meta:tests.length ? (tests.length+(tests.length===1?" test enviado":" tests enviados")) : "Sin hacer todavía", pct:last ? Math.round(Object.keys(last.scan).length*100/40) : 0,
      k:"Paso 3", t:tests.length ? "Repite tu test" : "Haz tu test de capacidades", s:"40 capacidades · 5 min", foot:last ? ("Último: "+fzFDate(last.date)) : "Puedes hacerlo tantas veces como quieras"},
    {id:"historia", title:"Registro", cover:"Mis recuerdos", img:IMG, pos:"70% 50%", bg:"#A98BE0",
      meta:nMom ? (nMom+(nMom===1?" recuerdo":" recuerdos")) : "Aún sin recuerdos", pct:Math.min(100, nMom*20), k:"Paso 4", t:nMom ? "Añade otro recuerdo" : "Cuenta tu primer logro", s:"Logros y lo que te reconocen", foot:"No caduca: cuenta como evidencia"},
    {id:"hoy", title:"Tareas diarias", cover:"Hoy cuenta", img:IMG, pos:"45% 70%", bg:"#8E6AD6",
      meta:st ? ("Racha de "+st+(st===1?" día":" días")) : "Sin racha todavía", pct:todayLog?100:0, k:"Paso 5", t:todayLog ? "Hoy ya registraste" : "Registra lo que hiciste hoy", s:"1 minuto al día", foot:todayLog ? "Vuelve mañana para seguir la racha" : "Qué hiciste, cómo salió y tu energía"},
    {id:"fortalezas", title:"Biblioteca", cover:"Tus fortalezas", img:IMG, pos:"60% 85%", bg:"#6A47B8",
      meta:fort ? (fort+(fort===1?" fortaleza confirmada":" fortalezas confirmadas")) : "Se llena con tus datos", pct:null, k:"Mira", t:"Fortalezas y aprendizaje", s:"Y tus 40 capacidades con su nota", foot:"Está en Biblioteca"}
  ]);
}
function fzInicioHTML(){
  var res = fzCompute(), todayLog = fzMem().logs.find(function(l){ return l.date===fzToday(); });
  var next = !fzTests().length ? {t:'Empieza por el Test', d:'Responde cómo se te ha dado cada capacidad a lo largo de tu vida. Lo puedes repetir cuando quieras.', go:'test', b:'Hacer el test'}
    : !todayLog ? {t:'Tus tareas diarias', d:'En menos de un minuto: qué hiciste, cómo te salió y con cuánta energía terminaste.', go:'hoy', b:'Registrar hoy'}
    : {t:'Registro de hoy completado', d:'Mira cómo van tus fortalezas y lo que te conviene aprender.', go:'fortalezas', b:'Ver mis fortalezas'};
  return diarioInicioCarouselHTML(fzInicioCardsHTML(), "fortalezas")+
    '<div class="val-page fz-page"><section class="card fz-next">'+
      '<div class="fz-next-t"><h3>'+esc(next.t)+'</h3><p class="sub">'+esc(next.d)+'</p></div>'+
      '<button type="button" class="btn primary" data-diario-module-tab="'+next.go+'">'+esc(next.b)+'</button>'+
    '</section>'+
    '<section class="card">'+fzKpisHTML(res)+'</section></div>';
}

/* ---- Descripción ---- */
function fzDescripcionHTML(){
  function step(n, t, d, go){ return '<li class="fz-step"><span class="val-step-n">'+n+'</span><div><b>'+esc(t)+'</b><p class="sub">'+esc(d)+'</p>'+(go?'<button type="button" class="fz-link" data-diario-module-tab="'+go+'">Ir a '+esc(t)+' '+iconSVG('chevronRight',13)+'</button>':'')+'</div></li>'; }
  function cls(c, t, d){ return '<div class="fz-res '+c+'"><b>'+esc(t)+'</b><p>'+esc(d)+'</p></div>'; }
  return '<section class="card val-hero">'+
      '<h2 class="val-hero-t">Descubre tus fortalezas</h2>'+
      '<p>Todos tenemos cosas que hacemos bien. Algunas, además, nos llenan de energía: esas son tus fortalezas. The Value te ayuda a descubrirlas poco a poco, a partir de lo que haces de verdad cada día y de lo que has vivido, no de lo que crees de ti.</p>'+
      '<div class="val-hero-stats"><div><b>40</b><span>capacidades</span></div><div><b>7</b><span>dominios</span></div><div><b>1 min</b><span>al día</span></div></div>'+
      '<button type="button" class="btn primary" data-diario-module-tab="'+(fzTests().length ? 'hoy' : 'test')+'">'+iconSVG('play',14)+'<span>'+(fzHasData() ? 'Seguir' : 'Empezar')+'</span></button>'+
    '</section>'+
    '<div class="val-desc-grid">'+
      '<section class="card"><h3>Qué vas a hacer</h3><ol class="fz-steps">'+
        step(1, "Test", "Responde cómo se te ha dado cada una de las 40 capacidades a lo largo de tu vida y pulsa «Enviar». Puedes repetirlo tantas veces como quieras: la app usa tu último test y guarda los anteriores para que veas cómo cambias.", "test")+
        step(2, "Registro", "Cuenta momentos de tu vida: logros, cosas que se te daban bien o lo que los demás te reconocen. Puedes editar o eliminar cada recuerdo cuando quieras. Así la app conoce lo que ya sabes hacer, aunque hoy no lo uses.", "historia")+
        step(3, "Tareas diarias", "Cada día, en menos de un minuto: marca lo que hiciste, cómo te salió y cómo terminaste de energía. A veces habrá una pregunta extra rápida. Cuantos más días registres, más precisos serán tus resultados.", "hoy")+
        step(4, "Mis capacidades", "Verás tus 40 capacidades con una nota de 1 a 10 que va cambiando contigo. Debajo de cada una verás qué significa.", "capacidades")+
        step(5, "Fortalezas y aprendizaje", "Descubre tus fortalezas, lo que te conviene aprender, lo que tienes dormido y tu nivel de resiliencia, con ideas concretas para mejorar.", "fortalezas")+
      '</ol></section>'+
      '<section class="card"><h3>Qué significan tus resultados</h3>'+
        cls("is-fort", "Fortaleza", "Te sale bien y te da energía. Es lo que más te conviene usar.")+
        cls("is-apr", "Capacidad aprendida", "Te sale bien, pero te cansa. Úsala cuando haga falta, sin abusar.")+
        cls("is-eme", "Fortaleza emergente", "Te gusta y te da energía, pero aún la estás desarrollando. Es tu mayor potencial.")+
        cls("is-dorm", "Capacidad dormida", "Se te daba bien, pero últimamente no la usas. Sigue ahí, esperando.")+
        cls("is-learn", "Lo que debes aprender", "Lo que usas a menudo pero aún puede salirte mejor. Mejorarlo es lo que más se notará en tu día a día.")+
        '<p class="sub" style="margin-top:10px;">Al principio verás muchas «hipótesis»: es normal. Con los días, la app confirma lo que de verdad se repite.</p>'+
      '</section>'+
    '</div>'+
    '<section class="card"><h3>Cómo está organizada la sección</h3><ul class="val-list">'+
      '<li><b>Inicio, Actividades y Descripción</b> son los tres iconos del principio del menú.</li>'+
      '<li><b>Meditaciones</b> tiene 4 meditaciones propias: Descubrir mis fortalezas, Comprender mi potencial y mis capacidades, Convertir mis fortalezas en mi identidad y Utilizar mis fortalezas para contribuir al mundo.</li>'+
      '<li><b>Test</b> (antes «A lo largo de tu vida», dentro de Mi historia) es ahora una pestaña propia y va la primera. Se envía con el botón «Enviar» y se puede repetir.</li>'+
      '<li><b>Registro</b> (antes «Mi historia») guarda tus recuerdos, que ahora puedes editar además de eliminar.</li>'+
      '<li><b>Tareas diarias</b> (antes «Hoy») es tu registro de cada día.</li>'+
      '<li><b>Biblioteca</b> reúne Mis capacidades y Fortalezas y aprendizaje.</li>'+
    '</ul></section>'+
    '<section class="card"><h3>Los 7 dominios</h3><div class="fz-doms">'+FZ_DOM_ORDER.map(function(k){ var d = FZ_DOMS[k]; return '<div class="fz-dom-card"><span class="fz-dot" style="background:'+d.col+'"></span><div><b>'+esc(d.n)+'</b><span>'+esc(d.desc)+'</span></div></div>'; }).join('')+'</div></section>'+
    '<section class="card"><h3>Ten en cuenta</h3><ul class="val-list is-muted">'+
      '<li>No hay respuestas buenas ni malas. Cuanto más sincero seas, más útil será.</li>'+
      '<li>Hasta las fortalezas se pueden usar de más. La app te avisará si te pasa.</li>'+
      '<li>Tus respuestas son privadas: solo las ves tú. Puedes descargarlas o borrarlas desde Configuración.</li>'+
      '<li>The Value es una herramienta para conocerte mejor, no un test psicológico ni un diagnóstico. Si atraviesas un momento difícil, habla con un profesional.</li>'+
    '</ul></section>';
}

