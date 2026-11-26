/* ---------- Motor genérico de "programa de lecciones" (Descripción/Lecciones/Recursos/Comunidad),
   reutilizado por Nivel de conciencia, Valores y Creencias — mismo diseño y lógica que Propósito,
   que mantiene su propio código ya probado y no pasa por este motor. ---------- */
var LP_SUBTABS = [
  {id:"inicio", label:"Inicio"},
  {id:"descripcion", label:"Descripción"},
  {id:"lecciones", label:"Lecciones"},
  {id:"recursos", label:"Recursos"}
];
// Tarjetas de navegación de la fila "Inicio" de cada programa de ICP — mismo patrón carrusel
// (ícono + color de respaldo) que las filas "Inicio" de Tareas diarias (ver diarioInicioNavCardHTML).
function lpInicioCardsData(cfg){
  var cards = [
    {id:"descripcion", label:"Descripción", icon:"info", color:"#D3C5F1"},
    {id:"lecciones", label:"Lecciones", icon:"play", color:"#A98BE0"}
  ];
  if(cfg.actividadesHTML) cards.splice(1, 0, {id:"actividades", label:"Meditaciones", icon:"heart", color:"#B79CEA", img:cfg.actividadesImg||null});
  if(!cfg.hideRecursos) cards.push({id:"recursos", label:"Recursos", icon:"bolt", color:"#8E6AD6"});
  if(tvProgHasBiblioteca(cfg)) cards.push({id:"biblioteca", label:"Biblioteca", icon:"book", color:"#6A47B8"});
  return cards;
}
function lpInicioContentHTML(cfg){
  var cardsHTML = lpInicioCardsData(cfg).map(function(c){
    return diarioInicioNavCardHTML(Object.assign({}, c, { navAttr:"data-lp-sub" }));
  }).join('');
  return diarioInicioCarouselHTML(cardsHTML, "lp"+cfg.key);
}
function lpTasksDoneFor(cfg, lessonId, taskCount){
  var entry = state[cfg.progressKey][lessonId];
  var arr = (entry && Array.isArray(entry.tasksDone)) ? entry.tasksDone.slice() : [];
  while(arr.length < taskCount) arr.push(false);
  return arr;
}
function lpAnswersFor(cfg, lessonId, taskCount){
  var entry = state[cfg.progressKey][lessonId];
  var arr = (entry && Array.isArray(entry.answers)) ? entry.answers.slice() : [];
  while(arr.length < taskCount) arr.push("");
  return arr;
}
function lpSaveTasksDone(cfg, lessonId, tasksDone){
  var map = state[cfg.progressKey];
  var entry = map[lessonId] || {};
  map[lessonId] = {tasksDone: tasksDone, answers: entry.answers||[]};
  if(state.db) uColl(cfg.collection).doc(lessonId).set(map[lessonId]).catch(function(e){console.error(e);});
}
function lpSaveAnswer(cfg, lessonId, index, value){
  var map = state[cfg.progressKey];
  var entry = map[lessonId] || {};
  var answers = Array.isArray(entry.answers) ? entry.answers.slice() : [];
  while(answers.length <= index) answers.push("");
  answers[index] = value;
  map[lessonId] = {tasksDone: entry.tasksDone||[], answers: answers};
  if(state.db) uColl(cfg.collection).doc(lessonId).update({answers: answers}).catch(function(){
    uColl(cfg.collection).doc(lessonId).set(map[lessonId]).catch(function(e2){console.error(e2);});
  });
}
/* ---- "Ayuda": autocompleta el borrador de una respuesta usando los datos reales ya
   guardados en la app (ver analisisBuildDataSummary) — el usuario decide después si lo deja,
   lo edita o lo borra. Un mismo mecanismo para los 9 programas que comparten el motor
   lpLeccionDetailHTML/Redesigned; "Mi propósito" tiene su versión gemela más abajo porque usa
   su propio motor de lecciones (purposeLeccionDetailHTML). */
function lpAyudaKey(ns, lessonId, i){ return ns+"|"+lessonId+"|"+i; }
function ayudaDraftPrompt(programLabel, lessonTitle, tareaText){
  return "Eres el asistente de autoconocimiento integrado en la app personal 'The Value'. El usuario está en el programa \""+programLabel+"\", lección \""+lessonTitle+"\", y debe responder esta pregunta de autorreflexión:\n\n«"+tareaText+"»\n\n"+
    "Redacta un BORRADOR breve de respuesta en primera persona, como si el propio usuario la estuviera escribiendo, usando SOLO los datos reales de la app que te doy abajo. El usuario decidirá después si deja este borrador, lo edita o lo descarta por completo — nunca lo presentes como una respuesta definitiva.\n\n"+
    "Reglas: (1) Usa solo los datos reales de abajo; si no hay datos de la app relevantes para esta pregunta en particular, escribe en su lugar una respuesta breve de punto de partida (2 a 4 frases) que invite a reflexionar, sin inventar datos, nombres, cifras o eventos que no estén ahí. (2) Responde en español, en primera persona, 2 a 5 frases, tono cercano y honesto, sin encabezados, sin listas ni comillas. (3) No repitas literalmente la pregunta.\n\n"+
    analisisBuildDataSummary();
}
function lpAskAyuda(cfg, lesson, i, renderFn){
  var key = lpAyudaKey(cfg.progressKey, lesson.id, i);
  if(state.lpAyudaBusy[key]) return;
  state.lpAyudaBusy[key] = true;
  renderFn(cfg);
  if(!window.claude || !window.claude.use){ state.lpAyudaBusy[key]=false; state.analisisEspejoUnavailable=true; renderFn(cfg); return; }
  window.claude.use("sample").then(function(sample){
    if(!sample){ state.lpAyudaBusy[key]=false; state.analisisEspejoUnavailable=true; renderFn(cfg); return; }
    sample(ayudaDraftPrompt(cfg.title, lesson.title, lesson.tareas[i]), {cache:false}).then(function(res){
      var text = ((res && res.text) || "").trim();
      if(text) lpSaveAnswer(cfg, lesson.id, i, text);
      state.lpAyudaBusy[key] = false;
      renderFn(cfg);
    }).catch(function(e){
      state.lpAyudaBusy[key] = false;
      if(e && e.code==="not_granted") state.analisisEspejoUnavailable = true;
      renderFn(cfg);
    });
  }).catch(function(){ state.lpAyudaBusy[key]=false; state.analisisEspejoUnavailable=true; renderFn(cfg); });
}
function lpLeccionRowHTML(cfg, lesson, orderNum){
  var done = lpTasksDoneFor(cfg, lesson.id, lesson.tareas.length).filter(Boolean).length;
  var complete = lesson.tareas.length>0 && done===lesson.tareas.length;
  return '<button type="button" class="lesson-row" data-lp-open="'+lesson.id+'">'+
    '<span class="lesson-thumb'+(complete?' done':'')+'">'+(complete?iconSVG('check',16):orderNum)+'</span>'+
    '<span class="lesson-row-title">'+esc(lesson.title)+'</span>'+
    iconSVG('chevronRight',16)+
  '</button>';
}
function lpLeccionesListHTML(cfg){
  var openMap = state[cfg.modulesOpenKey];
  return '<div class="card" style="padding:8px 0;">' + cfg.modules.map(function(m,i){
    var open = !!openMap[m.id];
    return '<div class="lesson-module">'+
      '<button type="button" class="lesson-module-head" data-lp-module-toggle="'+m.id+'">'+
        iconSVG(open?'chevronDown':'chevronRight',15)+
        '<span class="lesson-module-head-text">'+
          '<span class="lesson-module-num">Módulo '+(i+1)+'</span>'+
          '<span class="lesson-module-title">'+esc(m.title)+'</span>'+
          '<span class="lesson-module-count">'+m.lecciones.length+' lecciones</span>'+
        '</span>'+
      '</button>'+
      (open ? m.lecciones.map(function(l,li){ return lpLeccionRowHTML(cfg, l, li+1); }).join('') : '')+
    '</div>';
  }).join('') + '</div>';
}
function lpLeccionDetailHTML(cfg, lesson){
  var taskCount = lesson.tareas.length;
  var tasksDone = lpTasksDoneFor(cfg, lesson.id, taskCount);
  var answers = lpAnswersFor(cfg, lesson.id, taskCount);
  var doneCount = tasksDone.filter(Boolean).length;
  var idx = cfg.lessonsFlat.findIndex(function(l){return l.id===lesson.id;});
  var prev = idx>0 ? cfg.lessonsFlat[idx-1] : null;
  var next = idx<cfg.lessonsFlat.length-1 ? cfg.lessonsFlat[idx+1] : null;
  return '<div class="card">'+
    '<button type="button" class="btn ghost" data-lp-back style="margin-bottom:14px;">'+iconSVG('chevronLeft',14)+'<span>Volver a lecciones</span></button>'+
    '<h2 style="margin:0 0 4px;">Lección '+(idx+1)+': '+esc(lesson.title)+'</h2>'+
    '<p class="sub" style="margin:0 0 16px;">'+(lesson.inspiracion ? 'Inspiración: '+esc(lesson.inspiracion)+' · ' : '')+esc(lesson.duracion)+'</p>'+
    '<div class="section-title">Qué vas a aprender</div>'+
    '<ul style="margin:0 0 16px;padding-left:18px;">'+lesson.conceptos.map(function(c){return '<li style="font-size:13.5px;line-height:1.6;margin-bottom:4px;">'+esc(c)+'</li>';}).join('')+'</ul>'+
    '<div class="section-title">'+doneCount+' / '+taskCount+' tareas completadas</div>'+
    '<div class="stack" style="gap:10px;margin-bottom:16px;">'+lesson.tareas.map(function(t,i){
      var ayudaBusy = !!state.lpAyudaBusy[lpAyudaKey(cfg.progressKey,lesson.id,i)];
      return '<div class="lesson-task'+(tasksDone[i]?' done':'')+'">'+
        '<div class="lesson-task-row">'+
          '<button type="button" class="lesson-task-head" data-lp-task="'+i+'">'+
            '<span class="lesson-task-check">'+(tasksDone[i]?iconSVG('check',12):'')+'</span>'+
            '<span>'+esc(t)+'</span>'+
          '</button>'+
          '<button type="button" class="btn ghost lesson-task-ayuda-btn" data-lp-ayuda="'+i+'"'+(ayudaBusy?' disabled':'')+' title="Autocompletar con información de tu app">'+
            (ayudaBusy?'<span class="spinner sm"></span>':iconSVG('sparkles',13))+'<span>Ayuda</span>'+
          '</button>'+
        '</div>'+
        '<textarea class="lesson-task-answer" data-lp-answer="'+i+'" placeholder="Escribe tu respuesta...">'+esc(answers[i]||'')+'</textarea>'+
      '</div>';
    }).join('')+'</div>'+
    '<p class="sub" style="margin:0 0 20px;"><strong>Resultado:</strong> '+esc(lesson.resultado)+'</p>'+
    '<div class="row between" style="align-items:center;">'+
      (prev? '<button type="button" class="btn ghost" data-lp-nav="'+prev.id+'">'+iconSVG('chevronLeft',14)+'<span>Anterior</span></button>' : '<span></span>')+
      '<button type="button" class="btn primary" data-lp-complete="'+lesson.id+'" data-lp-task-count="'+taskCount+'">'+(doneCount===taskCount?'✓ Completado':'Marcar como completado')+'</button>'+
      (next? '<button type="button" class="btn ghost" data-lp-nav="'+next.id+'"><span>Siguiente</span>'+iconSVG('chevronRight',14)+'</button>' : '<span></span>')+
    '</div>'+
  '</div>';
}
function lpConceptNote(cfg, lessonId, idx){
  var notes = cfg.conceptNotes;
  var byLesson = notes && notes[lessonId];
  return (byLesson && byLesson[idx]) || null;
}
/* Misma diagramación en cuadros independientes que "Mi propósito" (encabezado / conceptos
   numerados + panel "Conoce más" / tareas / resultado), pero genérica sobre cfg — así puede
   reutilizarse para cualquier programa de LESSON_PROGRAMS que active cfg.redesigned, sin
   duplicar lógica ni afectar a los que se quedan con lpLeccionDetailHTML. */
function lpLeccionDetailHTMLRedesigned(cfg, lesson){
  var taskCount = lesson.tareas.length;
  var tasksDone = lpTasksDoneFor(cfg, lesson.id, taskCount);
  var answers = lpAnswersFor(cfg, lesson.id, taskCount);
  var doneCount = tasksDone.filter(Boolean).length;
  var idx = cfg.lessonsFlat.findIndex(function(l){return l.id===lesson.id;});
  var prev = idx>0 ? cfg.lessonsFlat[idx-1] : null;
  var next = idx<cfg.lessonsFlat.length-1 ? cfg.lessonsFlat[idx+1] : null;

  var headerCard = '<div class="card lesson-card lesson-card-header">'+
    '<h2 style="margin:0 0 6px;">Lección '+(idx+1)+': '+esc(lesson.title)+'</h2>'+
    '<p class="sub" style="margin:0;">'+(lesson.inspiracion ? 'Inspiración: '+esc(lesson.inspiracion)+' · ' : '')+esc(lesson.duracion)+'</p>'+
  '</div>';

  var activeMap = state[cfg.conceptoActivoKey] || {};
  var activeIdx = activeMap[lesson.id];
  var activeNote = (activeIdx!=null) ? lpConceptNote(cfg, lesson.id, activeIdx) : null;
  var conceptosListCard = '<div class="card lesson-card lesson-card-concepts">'+
    '<div class="section-title">Qué vas a aprender</div>'+
    '<ul class="concepto-list">'+lesson.conceptos.map(function(c,ci){
      var note = lpConceptNote(cfg, lesson.id, ci);
      var isActive = note && activeIdx===ci;
      return '<li class="concepto-item'+(isActive?' active':'')+'">'+
        '<div class="concepto-row">'+
          '<span class="concepto-num">'+(ci+1)+'</span>'+
          '<div class="concepto-body">'+
            '<span class="concepto-text">'+esc(c)+'</span>'+
            (note ? '<button type="button" class="concepto-mas-btn'+(isActive?' active':'')+'" data-lp-concepto-select="'+lesson.id+'|'+ci+'">'+iconSVG('info',13)+'<span>Conoce más</span>'+iconSVG('chevronRight',12)+'</button>' : '')+
          '</div>'+
        '</div>'+
      '</li>';
    }).join('')+'</ul>'+
  '</div>';
  var conceptosNoteCard = activeNote ?
    '<div class="card lesson-card lesson-card-note">'+
      '<div class="section-title">Conoce más</div>'+
      '<div class="concepto-nota">'+activeNote+'</div>'+
    '</div>' :
    '<div class="card lesson-card lesson-card-note empty">'+
      '<div class="state-icon" style="margin:0 auto 10px;">'+iconSVG('info',18)+'</div>'+
      '<p class="sub" style="margin:0;text-align:center;">Elige "Conoce más" en un concepto para ver aquí la explicación completa.</p>'+
    '</div>';
  var conceptosLayout = '<div class="concepto-layout">'+conceptosListCard+conceptosNoteCard+'</div>';

  var tareasCard = '<div class="card lesson-card lesson-card-narrow">'+
    '<div class="section-title">'+doneCount+' / '+taskCount+' tareas completadas</div>'+
    '<div class="stack" style="gap:10px;">'+lesson.tareas.map(function(t,i){
      var ayudaBusy = !!state.lpAyudaBusy[lpAyudaKey(cfg.progressKey,lesson.id,i)];
      return '<div class="lesson-task'+(tasksDone[i]?' done':'')+'">'+
        '<div class="lesson-task-row">'+
          '<button type="button" class="lesson-task-head" data-lp-task="'+i+'">'+
            '<span class="lesson-task-check">'+(tasksDone[i]?iconSVG('check',12):'')+'</span>'+
            '<span>'+esc(t)+'</span>'+
          '</button>'+
          '<button type="button" class="btn ghost lesson-task-ayuda-btn" data-lp-ayuda="'+i+'"'+(ayudaBusy?' disabled':'')+' title="Autocompletar con información de tu app">'+
            (ayudaBusy?'<span class="spinner sm"></span>':iconSVG('sparkles',13))+'<span>Ayuda</span>'+
          '</button>'+
        '</div>'+
        '<textarea class="lesson-task-answer" data-lp-answer="'+i+'" placeholder="Escribe tu respuesta...">'+esc(answers[i]||'')+'</textarea>'+
      '</div>';
    }).join('')+'</div>'+
  '</div>';

  var resultadoBody = Array.isArray(lesson.resultado) ?
    '<ol class="resultado-list">'+lesson.resultado.map(function(r){ return '<li>'+esc(r)+'</li>'; }).join('')+'</ol>' :
    '<p class="sub" style="margin:0;">'+esc(lesson.resultado)+'</p>';
  var resultadoCard = '<div class="card lesson-card lesson-card-narrow">'+
    '<div class="section-title">Resultado</div>'+
    resultadoBody+
    (cfg.key==="perdonIcp" && lesson.id==="p3" ? '<button type="button" class="btn primary" data-lp-perdon-registro style="margin-top:14px;">'+iconSVG('leaf',14)+'<span>Perdón, registro</span></button>' : '')+
  '</div>';

  var navRow = '<div class="row between lesson-nav-row">'+
    (prev? '<button type="button" class="btn ghost" data-lp-nav="'+prev.id+'">'+iconSVG('chevronLeft',14)+'<span>Anterior</span></button>' : '<span></span>')+
    '<button type="button" class="btn primary" data-lp-complete="'+lesson.id+'" data-lp-task-count="'+taskCount+'">'+(doneCount===taskCount?'✓ Completado':'Marcar como completado')+'</button>'+
    (next? '<button type="button" class="btn ghost" data-lp-nav="'+next.id+'"><span>Siguiente</span>'+iconSVG('chevronRight',14)+'</button>' : '<span></span>')+
  '</div>';

  return '<div class="lesson-detail">'+
    '<button type="button" class="btn ghost" data-lp-back style="margin-bottom:14px;">'+iconSVG('chevronLeft',14)+'<span>Volver a lecciones</span></button>'+
    headerCard + conceptosLayout + tareasCard + resultadoCard + navRow+
  '</div>';
}
function lpLeccionesContentHTML(cfg){
  var activeId = state[cfg.activeLessonKey];
  if(activeId){
    var lesson = cfg.lessonsFlat.find(function(l){return l.id===activeId;});
    if(lesson) return lesson.v2 ? lpLeccionDetailHTMLv2(cfg, lesson) : (cfg.redesigned ? lpLeccionDetailHTMLRedesigned(cfg, lesson) : lpLeccionDetailHTML(cfg, lesson));
  }
  return cfg.programa ? tvProgPilaresListHTML(cfg) : lpLeccionesListHTML(cfg);
}
function wireLessonProgram(cfg, renderFn){
  renderFn = renderFn || renderLessonProgram;
  if(cfg.programa) tvProgWireLesson(cfg, renderFn);
  $all('[data-lp-module-toggle]').forEach(function(btn){
    btn.addEventListener('click', function(){
      var id = btn.getAttribute('data-lp-module-toggle');
      var openMap = state[cfg.modulesOpenKey];
      openMap[id] = !openMap[id];
      renderFn(cfg);
    });
  });
  $all('[data-lp-open]').forEach(function(btn){
    btn.addEventListener('click', function(){ state[cfg.activeLessonKey] = btn.getAttribute('data-lp-open'); renderFn(cfg); });
  });
  $all('[data-lp-concepto-select]').forEach(function(btn){
    btn.addEventListener('click', function(){
      if(!cfg.conceptoActivoKey) return;
      var parts = btn.getAttribute('data-lp-concepto-select').split('|');
      var lessonId = parts[0], ci = parseInt(parts[1],10);
      var map = state[cfg.conceptoActivoKey] || (state[cfg.conceptoActivoKey] = {});
      map[lessonId] = (map[lessonId]===ci) ? null : ci;
      renderFn(cfg);
    });
  });
  var backBtn = $('[data-lp-back]');
  if(backBtn) backBtn.addEventListener('click', function(){ state[cfg.activeLessonKey] = null; renderFn(cfg); });
  $all('[data-lp-nav]').forEach(function(btn){
    btn.addEventListener('click', function(){ state[cfg.activeLessonKey] = btn.getAttribute('data-lp-nav'); renderFn(cfg); });
  });
  $all('[data-lp-task]').forEach(function(btn){
    btn.addEventListener('click', function(){
      var lesson = cfg.lessonsFlat.find(function(l){return l.id===state[cfg.activeLessonKey];});
      if(!lesson) return;
      var i = parseInt(btn.getAttribute('data-lp-task'),10);
      var tasksDone = lpTasksDoneFor(cfg, lesson.id, lesson.tareas.length);
      tasksDone[i] = !tasksDone[i];
      lpSaveTasksDone(cfg, lesson.id, tasksDone);
      renderFn(cfg);
    });
  });
  $all('[data-lp-ayuda]').forEach(function(btn){
    btn.addEventListener('click', function(){
      var lesson = cfg.lessonsFlat.find(function(l){return l.id===state[cfg.activeLessonKey];});
      if(!lesson) return;
      var i = parseInt(btn.getAttribute('data-lp-ayuda'),10);
      lpAskAyuda(cfg, lesson, i, renderFn);
    });
  });
  var completeBtn = $('[data-lp-complete]');
  if(completeBtn) completeBtn.addEventListener('click', function(){
    var lessonId = completeBtn.getAttribute('data-lp-complete');
    var count = parseInt(completeBtn.getAttribute('data-lp-task-count'),10);
    lpSaveTasksDone(cfg, lessonId, new Array(count).fill(true));
    var lesson = cfg.lessonsFlat.find(function(l){return l.id===lessonId;});
    if(typeof gamAward==="function") gamAward("leccion_"+cfg.key+"_"+lessonId, gamXpValue("leccion"), "Lección completada — "+(cfg.title||"")+(lesson?(": "+lesson.title):""), "book");
    renderFn(cfg);
  });
  var perdonRegistroBtn = $('[data-lp-perdon-registro]');
  if(perdonRegistroBtn) perdonRegistroBtn.addEventListener('click', function(){
    state.activeTab="diario"; state.diarioSubtab="perdon";
    state.diarioModuleViewBySubtab["diarioSubtab:perdon"] = "registro";
    renderAll();
  });
  $all('[data-lp-answer]').forEach(function(ta){
    ta.addEventListener('input', debounce(function(){
      var i = parseInt(ta.getAttribute('data-lp-answer'),10);
      lpSaveAnswer(cfg, state[cfg.activeLessonKey], i, ta.value);
    }, 500));
  });
}
function lpComunidadContentHTML(cfg){
  return '<div class="card" style="text-align:center;">'+
    '<div class="state-icon" style="margin:0 auto 12px;">'+iconSVG('users',20)+'</div>'+
    '<h2 style="margin:0 0 6px;">Comparte tu progreso con la Comunidad</h2>'+
    '<p class="sub" style="margin:0 0 16px;">Esta sección te lleva a la Comunidad general de The Value, donde puedes compartir tu camino en '+esc(cfg.title)+' y ver el de otros.</p>'+
    '<button type="button" class="btn primary" data-lp-go-comunidad>Ir a Comunidad</button>'+
  '</div>';
}
function wireLpComunidad(){
  var btn = $('[data-lp-go-comunidad]');
  if(btn) btn.addEventListener('click', function(){ state.activeTab="comunidad"; renderAll(); });
}
// Tarjeta de redirección genérica para la pestaña "Recursos" de un programa de ICP cuya
// práctica real vive en Tareas diarias (Creencias, Perdón, Mapa de tu vida) — cfg.recursosIsRedirect
// activa esta tarjeta en vez de cfg.recursosHTML(), y cfg.recursosRedirectText da el mensaje.
function lpRecursosRedirectCardHTML(cfg){
  return '<div class="card" style="text-align:center;">'+
    '<div class="state-icon" style="margin:0 auto 12px;">'+iconSVG('compass',20)+'</div>'+
    '<h2 style="margin:0 0 6px;">Esto se completa en Tareas diarias</h2>'+
    '<p class="sub" style="margin:0 0 16px;">'+cfg.recursosRedirectText+'</p>'+
    '<button type="button" class="btn primary" data-lp-diario-redirect>Ir a Tareas diarias</button>'+
  '</div>';
}
/* Botón genérico de la cabecera ("Mis X") + icono de información que lleva al registro del
   programa en Tareas diarias — activado por cfg.diarioRedirect, igual para Creencias y Perdón. */
function wireLpDiarioRedirect(cfg){
  if(!cfg.diarioRedirect) return;
  $all('[data-lp-diario-redirect]').forEach(function(btn){
    btn.addEventListener('click', function(){ cfg.diarioRedirect.go(); });
  });
}
function renderLessonProgram(cfg){
  var head = '<div class="card purpose-head-card">'+
      '<div class="purpose-head-image" aria-hidden="true">'+(cfg.headImage ? '<img src="'+esc(cfg.headImage)+'" alt="">' : iconSVG('image',28))+
        (cfg.diarioRedirect ?
          '<div class="icp-head-cta">'+
            '<button type="button" class="btn primary icp-head-cta-btn" data-lp-diario-redirect>'+iconSVG('edit',13)+'<span>'+esc(cfg.diarioRedirect.label)+'</span></button>'+
            '<span class="icp-head-cta-info" tabindex="0" title="'+esc(cfg.diarioRedirect.tooltip)+'">'+iconSVG('info',14)+'</span>'+
          '</div>' : '')+
      '</div>'+
      '<div class="row between" style="align-items:center;padding:0 24px;">'+
        '<h1 class="purpose-head-title" style="margin:20px 0 16px;">'+esc(cfg.title)+'</h1>'+
        '<div class="row" style="gap:8px;align-items:center;flex:none;">'+
          '<button type="button" class="icp-head-cta-info icp-comunidad-btn" data-lp-sub="comunidad" aria-label="Comunidad" title="Comunidad">'+iconSVG('users',14)+'</button>'+
          '<span class="icp-streak-pill">'+iconSVG('flame',14)+'<span>'+tvDaysLabel(appStreakDays())+' de racha</span></span>'+
        '</div>'+
      '</div>'+
      '<div class="text-tabs">'+(cfg.tabs || lpSubtabsFor(cfg).concat(tvProgHasBiblioteca(cfg) ? [{id:"biblioteca", label:"Biblioteca"}] : [])).filter(function(s){ return !(s.id==="recursos" && cfg.hideRecursos); }).map(function(s){
        var active = state[cfg.subtabKey]===s.id;
        return '<button type="button" class="text-tab'+(active?' active':'')+'" data-lp-sub="'+s.id+'">'+esc(s.label)+'</button>';
      }).join('')+'</div>'+
    '</div>';
  var subtab = state[cfg.subtabKey];
  if(cfg.hideRecursos && subtab==="recursos"){ subtab = "descripcion"; state[cfg.subtabKey] = "descripcion"; }
  if(cfg.tabs && subtab!=="comunidad" && !cfg.tabs.some(function(t){ return t.id===subtab; })){ subtab = subtab==="recursos" ? "evaluacion" : "inicio"; state[cfg.subtabKey] = subtab; }
  if(subtab==="biblioteca" && !tvProgHasBiblioteca(cfg) && !cfg.bibliotecaHTML){ subtab = "descripcion"; state[cfg.subtabKey] = "descripcion"; }
  if(cfg.recursosIsRedirect && subtab==="recursos"){
    $("#main").innerHTML = head + lpRecursosRedirectCardHTML(cfg);
    wireLessonProgramNav(cfg);
    return;
  }
  var loaded = subtab==="lecciones" ? state[cfg.progressLoadedKey] : (subtab==="recursos" ? cfg.recursosLoaded() : (subtab==="evaluacion" && cfg.evaluacionLoaded) ? cfg.evaluacionLoaded() : true);
  if(!loaded){
    var elapsed = state.subscribeStartedAt ? (Date.now()-state.subscribeStartedAt) : 0;
    $("#main").innerHTML = head + loadingOrStuckCard(cfg.title, elapsed<=10000);
    wireLessonProgramNav(cfg);
    var rb = $('#retry-db-load'); if(rb) rb.addEventListener('click', function(){ initDb(); });
    if(elapsed<=10000) setTimeout(function(){
      if(state.activeTab==="icp" && state.icpSubtab===cfg.key && state[cfg.subtabKey]===subtab){
        var stillLoaded = subtab==="lecciones" ? state[cfg.progressLoadedKey] : (subtab==="evaluacion" && cfg.evaluacionLoaded) ? cfg.evaluacionLoaded() : cfg.recursosLoaded();
        if(!stillLoaded) renderLessonProgram(cfg);
      }
    }, 2000);
    return;
  }
  var content;
  if(subtab==="inicio") content = cfg.inicioHTML ? cfg.inicioHTML() : lpInicioContentHTML(cfg);
  else if(subtab==="evaluacion" && cfg.evaluacionHTML) content = cfg.evaluacionHTML();
  else if(subtab==="biblioteca" && cfg.bibliotecaHTML) content = cfg.bibliotecaHTML();
  else if(subtab==="descripcion") content = cfg.descripcionHTML();
  else if(subtab==="actividades" && cfg.actividadesHTML) content = (cfg.actividadesLoaded && !cfg.actividadesLoaded()) ? loadingOrStuckCard(cfg.title, true) : cfg.actividadesHTML();
  else if(subtab==="lecciones") content = lpLeccionesContentHTML(cfg);
  else if(subtab==="recursos") content = cfg.recursosHTML();
  else if(subtab==="biblioteca") content = tvProgBibliotecaHTML(cfg);
  else content = lpComunidadContentHTML(cfg);
  $("#main").innerHTML = head + content;
  wireLessonProgramNav(cfg);
  if(cfg.programa && (subtab==="descripcion" || subtab==="biblioteca")) tvProgWireCommon(cfg, renderLessonProgram);
  if(subtab==="inicio") wireDiarioInicioCarousels();
  else if(subtab==="biblioteca" && cfg.wireBiblioteca) cfg.wireBiblioteca();
  else if(subtab==="evaluacion" && cfg.wireEvaluacion) cfg.wireEvaluacion();
  else if(subtab==="evaluacion" && cfg.diarioRedirect) $all('[data-icpval-registro]').forEach(function(b){ b.addEventListener('click', function(){ cfg.diarioRedirect.go(); }); });
  else if(subtab==="lecciones") wireLessonProgram(cfg);
  else if(subtab==="recursos") cfg.wireRecursos();
  else if(subtab==="comunidad") wireLpComunidad();
  else if(subtab==="actividades" && cfg.wireActividades) cfg.wireActividades();
}
/* Pestañas de un programa de ICP: «Actividades» va justo después de «Descripción» si el programa la tiene. */
function lpSubtabsFor(cfg){
  if(!cfg.actividadesHTML) return LP_SUBTABS;
  var out = [];
  LP_SUBTABS.forEach(function(s){ out.push(s); if(s.id==="descripcion") out.push({id:"actividades", label:"Meditaciones"}); });
  return out;
}
function wireLessonProgramNav(cfg){
  $all('[data-lp-lesson]').forEach(function(btn){
    btn.addEventListener('click', function(){
      state[cfg.subtabKey] = "lecciones";
      state[cfg.activeLessonKey] = btn.getAttribute('data-lp-lesson');
      renderLessonProgram(cfg); window.scrollTo(0, 0);
    });
  });
  $all('[data-lp-sub]').forEach(function(btn){
    btn.addEventListener('click', function(){
      state[cfg.subtabKey] = btn.getAttribute('data-lp-sub');
      state[cfg.activeLessonKey] = null;
      renderLessonProgram(cfg);
    });
  });
  wireLpDiarioRedirect(cfg);
}

/* ---- Descripción de cada programa ---- */
function principiosDescripcionContentHTML(){ return tvProgDescripcionHTML(LESSON_PROGRAMS.principios); } // Programas v2
function valoresDescripcionContentHTML(){
  var html = '<div class="card">'+
    '<p style="font-family:var(--font-display);font-style:italic;font-size:14.5px;line-height:1.55;margin:0 0 16px;">"No vivas según lo que los demás esperan de ti. Aprende a identificar lo que verdaderamente valoras y conviértelo en la brújula de tus decisiones."</p>'+
    '<div class="row wrap" style="gap:10px;">'+
      stat(VALORES_PROGRAM_LESSONS_FLAT.length+" lecciones","Formato")+stat("15 min","Tiempo por lección")+stat(VALORES_PROGRAM_MODULES.length+" temas","Estructura")+stat("Mi código de valores","Resultado")+
    '</div>'+
  '</div>';
  html += '<div class="card"><h2>Introducción al programa</h2>'+
    '<p class="sub" style="margin:0 0 10px;">Los valores son criterios internos que orientan aquello que consideramos importante y deseable. Influyen en nuestras decisiones, relaciones, prioridades, comportamientos y en la manera como interpretamos el mundo.</p>'+
    '<p class="sub" style="margin:0 0 10px;">Sin embargo, muchas personas nunca se detienen a descubrir cuáles son sus valores. Los reciben de su familia, educación, cultura, religión, entorno social o experiencias personales, y terminan viviendo de acuerdo con ellos sin preguntarse si realmente los representan.</p>'+
    '<p class="sub" style="margin:0;">Este programa te invita a pasar de tener una lista de valores que suenan bien a desarrollar una vida en la que las decisiones reflejen conscientemente aquello que consideras importante.</p>'+
  '</div>';
  html += '<div class="card"><h2>Objetivo general</h2><p class="sub" style="margin:0;">Construir una vida coherente: pensar, sentir y actuar desde lo que realmente importa. No aprender los valores como palabras bonitas que hay que memorizar, sino como principios internos que determinan cómo pensamos, cómo decidimos, cómo tratamos a los demás y cómo actuamos cuando nadie nos está mirando.</p></div>';
  html += '<div class="card"><h2>Qué vas a desarrollar</h2><p class="sub" style="margin:0 0 10px;">Al terminar el programa podrás:</p><ul style="margin:0;padding-left:18px;">'+
    ["Comprender qué son los valores y cómo funcionan.","Diferenciar valores propios de creencias, metas, necesidades y expectativas sociales.","Identificar los valores que realmente dirigen tu vida.","Descubrir contradicciones entre tus valores declarados y tus comportamientos.","Comprender por qué algunos valores entran en conflicto.","Definir una jerarquía personal de valores sin convertirla en una lista rígida.","Utilizar los valores como criterios para tomar decisiones.","Construir relaciones y proyectos coherentes con lo que consideras importante.","Aprender a vivir tus valores incluso cuando hacerlo implica sacrificios.","Transformar los valores en comportamientos observables y hábitos cotidianos."]
      .map(function(t){ return '<li style="font-size:13.5px;line-height:1.7;">'+esc(t)+'</li>'; }).join('')+
  '</ul></div>';
  html += '<div class="card"><h2>Los '+VALORES_PROGRAM_MODULES.length+' temas del programa</h2><div class="stack">'+
    VALORES_PROGRAM_MODULES.map(function(m,i){
      return '<div class="row" style="gap:10px;align-items:flex-start;padding:6px 0;"><span class="status-chip trabajando" style="flex:none;">'+(i+1)+'</span><div><strong style="font-size:13px;">'+esc(m.title)+'</strong><div class="sub" style="margin:2px 0 0;">'+esc(m.objetivo)+'</div></div></div>';
    }).join('')+
  '</div></div>';
  return html;
}
function creenciasDescripcionContentHTML(){ return tvProgDescripcionHTML(LESSON_PROGRAMS.creencias); } // Programas v2
var GRATITUD_CONCEPT_NOTES = {} /* Programas v2: cada concepto trae su explicación completa en la lección */;
function gratitudIcpDescripcionContentHTML(){ return tvProgDescripcionHTML(LESSON_PROGRAMS.gratitudIcp); } // Programas v2
var GRATITUD_ICP_RECURSOS = [
  {id:"gratitud", icon:"heart", title:"Gratitud", desc:"Practica gratitud diaria y sigue tu evolución en el tiempo."}
];
function gratitudIcpRecursosContentHTML(){
  return moduleLandingGridHTML(GRATITUD_ICP_RECURSOS);
}
function wireGratitudIcpRecursos(){
  $all('[data-landing-go]').forEach(function(btn){
    btn.addEventListener('click', function(){
      state.activeTab = "diario";
      state.diarioSubtab = btn.getAttribute('data-landing-go');
      renderAll();
    });
  });
}
var ABUNDANCIA_CONCEPT_NOTES = {} /* Programas v2: cada concepto trae su explicación completa en la lección */;
function abundanciaIcpDescripcionContentHTML(){ return tvProgDescripcionHTML(LESSON_PROGRAMS.abundanciaIcp); } // Programas v2
var ABUNDANCIA_ICP_RECURSOS = [
  {id:"abundancia", icon:"bolt", title:"Abundancia", desc:"Lee y califica afirmaciones de mentalidad de abundancia."}
];
function abundanciaIcpRecursosContentHTML(){
  return moduleLandingGridHTML(ABUNDANCIA_ICP_RECURSOS);
}
function wireAbundanciaIcpRecursos(){
  $all('[data-landing-go]').forEach(function(btn){
    btn.addEventListener('click', function(){
      state.activeTab = "diario";
      state.diarioSubtab = btn.getAttribute('data-landing-go');
      renderAll();
    });
  });
}
function emocionesIcpDescripcionContentHTML(){ return tvProgDescripcionHTML(LESSON_PROGRAMS.emocionesIcp); } // Programas v2
var EMOCIONES_ICP_RECURSOS = [
  {id:"emociones", icon:"activity", title:"Emociones", desc:"Registra y comprende lo que sientes cada día."}
];
function emocionesIcpRecursosContentHTML(){
  return moduleLandingGridHTML(EMOCIONES_ICP_RECURSOS);
}
function wireEmocionesIcpRecursos(){
  $all('[data-landing-go]').forEach(function(btn){
    btn.addEventListener('click', function(){
      state.activeTab = "diario";
      state.diarioSubtab = btn.getAttribute('data-landing-go');
      renderAll();
    });
  });
}
var VISUALIZACION_CONCEPT_NOTES = {} /* Programas v2: cada concepto trae su explicación completa en la lección */;
function visualizacionIcpDescripcionContentHTML(){ return tvProgDescripcionHTML(LESSON_PROGRAMS.visualizacionIcp); } // Programas v2
var VISUALIZACION_ICP_RECURSOS = [
  {id:"visualizacion", icon:"image", title:"Visualización diaria", desc:"Conecta cada día con las experiencias, la identidad y el propósito que quieres construir."}
];
function visualizacionIcpRecursosContentHTML(){
  return moduleLandingGridHTML(VISUALIZACION_ICP_RECURSOS);
}
function wireVisualizacionIcpRecursos(){
  $all('[data-landing-go]').forEach(function(btn){
    btn.addEventListener('click', function(){
      state.activeTab = "diario";
      state.diarioSubtab = btn.getAttribute('data-landing-go');
      renderAll();
    });
  });
}

/* ================= RENDER: PRINCIPIOS ================= */
function latestPrinciplesSnapshot(){
  return state.principlesHistory.length ? state.principlesHistory[state.principlesHistory.length-1] : null;
}
var pendingPrincipleRatings = null;
function principiosRecursosLoaded(){ return state.principlesLoaded; }
function principiosRecursosContentHTML(){
  if(!principiosRecursosLoaded()){
    var elapsedP = state.subscribeStartedAt ? (Date.now()-state.subscribeStartedAt) : 0;
    return loadingOrStuckCard("Nivel de conciencia de un ser evolucionado", elapsedP<=10000);
  }
  var psnap = latestPrinciplesSnapshot();
  var ratings = pendingPrincipleRatings || (psnap ? Object.assign({},psnap.ratings) : {});
  PRINCIPLES.forEach(function(p){ if(ratings[p.title]==null) ratings[p.title]=5; });
  var avg = (PRINCIPLES.reduce(function(s,p){return s+(ratings[p.title]||0);},0)/PRINCIPLES.length).toFixed(1);

  var html = '<div class="card"><h2>Los 16 comportamientos de los seres altamente evolucionados</h2><p class="sub">Califica del 1 al 10 cuánto sientes que has evolucionado como ser humano. Promedio actual: '+avg+'/10</p><div class="stack">' + PRINCIPLES.map(function(p,i){
    return '<div style="padding:12px 0;border-bottom:1px solid var(--border);">'+
      '<div style="font-weight:700;font-size:14px;margin-bottom:3px;">'+(i+1)+'. '+esc(p.title)+'</div>'+
      '<div style="font-size:12.5px;color:var(--muted);line-height:1.5;margin-bottom:8px;">'+esc(p.desc)+'</div>'+
      '<div class="value-row" style="border-bottom:none;padding:0;"><input type="range" min="1" max="10" value="'+ratings[p.title]+'" data-prin="'+esc(p.title)+'"><span class="v mono" data-prin-out="'+esc(p.title)+'">'+ratings[p.title]+'</span></div>'+
    '</div>';
  }).join("") + '</div>'+
    '<button class="btn primary" id="save-principles" style="margin-top:14px;width:100%;">Guardar evaluación de hoy</button>'+
  '</div>';

  // El registro completo de evaluaciones va al final, bien organizado: una fila por fecha
  // (promedio del día, orden del más reciente al más antiguo) que se expande para ver el
  // detalle de los 16 principios de ese día.
  if(state.principlesHistory.length){
    var histP0 = state.principlesHistory.slice().reverse();
    html += '<div class="card"><h2>Registro de evaluaciones</h2><p class="sub">'+histP0.length+' evaluación'+(histP0.length===1?'':'es')+' guardada'+(histP0.length===1?'':'s')+', de la más reciente a la más antigua · toca una fecha para ver el detalle completo</p>'+
      '<div class="stack">' + histP0.map(function(entry){
        var avgEntry = (PRINCIPLES.reduce(function(s,p){return s+(entry.ratings[p.title]||0);},0)/PRINCIPLES.length).toFixed(1);
        return '<div class="value-item">'+
          '<div class="value-row" style="border-bottom:none;">'+
            '<button type="button" class="value-toggle" data-toggle-ph="'+entry.id+'" aria-label="Ver detalle">▾</button>'+
            '<span class="name">'+fmtDateLong(entry.id)+'</span>'+
            '<span class="v mono">'+avgEntry+'/10</span>'+
          '</div>'+
          '<div class="value-desc" data-ph-panel="'+entry.id+'" hidden><div class="stack">' + PRINCIPLES.map(function(p){
            return '<div class="row between" style="padding:3px 0;"><span style="font-size:12.5px;">'+esc(p.title)+'</span><span class="mono" style="font-size:12.5px;">'+(entry.ratings[p.title]!=null?entry.ratings[p.title]:'—')+'</span></div>';
          }).join("") + '</div></div>'+
        '</div>';
      }).join("") + '</div></div>';
  }
  if(state.principlesHistory.length>1){
    var first = state.principlesHistory[0], last = state.principlesHistory[state.principlesHistory.length-1];
    html += '<div class="card"><h2>Evolución</h2><p class="sub">Desde tu primera evaluación ('+fmtDateLong(first.id)+')</p>'+
      '<div class="stack">' + PRINCIPLES.map(function(p){
        var delta = (last.ratings[p.title]||0) - (first.ratings[p.title]||0);
        var sign = delta>0?'+':''; var color = delta>0?'var(--accent)':(delta<0?'var(--danger)':'var(--muted)');
        return '<div class="row between" style="padding:5px 0;"><span style="font-size:13px;">'+esc(p.title)+'</span><span class="mono" style="color:'+color+';font-size:13px;">'+sign+delta+'</span></div>';
      }).join("") + '</div></div>';
  }
  return html;
}
function wirePrincipiosRecursos(){
  if(!principiosRecursosLoaded()){
    var rbP = $('#retry-db-load'); if(rbP) rbP.addEventListener('click', function(){ initDb(); });
    return;
  }
  var psnap = latestPrinciplesSnapshot();
  var ratings = pendingPrincipleRatings || (psnap ? Object.assign({},psnap.ratings) : {});
  PRINCIPLES.forEach(function(p){ if(ratings[p.title]==null) ratings[p.title]=5; });
  $all('[data-prin]').forEach(function(inp){
    inp.addEventListener('input', function(){
      var k = inp.getAttribute('data-prin');
      pendingPrincipleRatings = pendingPrincipleRatings || Object.assign({},ratings);
      pendingPrincipleRatings[k] = parseInt(inp.value,10);
      $('[data-prin-out="'+k+'"]').textContent = inp.value;
    });
  });
  $all('[data-toggle-ph]').forEach(function(btn){
    btn.addEventListener('click', function(){
      var d = btn.getAttribute('data-toggle-ph');
      var panel = $('[data-ph-panel="'+d+'"]');
      panel.hidden = !panel.hidden;
      btn.textContent = panel.hidden ? '▾' : '▴';
      btn.classList.toggle('open', !panel.hidden);
    });
  });
  $('#save-principles').addEventListener('click', function(){
    var toSave = pendingPrincipleRatings || ratings;
    var dateId = todayISO();
    var payload = {date:dateId, ratings:toSave};
    if(state.db) uColl("principlesHistory").doc(dateId).set(payload).catch(function(e){console.error(e);});
    var idx = state.principlesHistory.findIndex(function(s){return s.id===dateId;});
    if(idx>=0) state.principlesHistory[idx]=Object.assign({id:dateId},payload);
    else state.principlesHistory.push(Object.assign({id:dateId},payload));
    pendingPrincipleRatings = null;
    var btn=$('#save-principles'); btn.textContent='✓ Guardado'; btn.disabled=true;
    setTimeout(function(){ renderPrincipios(); }, 700);
  });
}

/* ================= RENDER: VALORES (Recursos: rueda de valores existente) ================= */
function valoresRecursosLoaded(){ return state.valuesLoaded; }
function valoresRecursosContentHTML(){
  if(!valoresRecursosLoaded()){
    var elapsedV = state.subscribeStartedAt ? (Date.now()-state.subscribeStartedAt) : 0;
    return loadingOrStuckCard("Rueda de valores", elapsedV<=10000);
  }
  var vsnap = latestValuesSnapshot();
  var ratings = pendingRatings || (vsnap ? Object.assign({},vsnap.ratings) : {});
  VALUES.forEach(function(v){ if(ratings[v]==null) ratings[v]=5; });

  var html = '';
  if(state.valuesHistory.length){
    var histV = state.valuesHistory.slice().reverse();
    html += '<div class="card"><h2>📅 Historial de registros</h2><p class="sub">'+histV.length+' evaluación'+(histV.length===1?'':'es')+' guardada'+(histV.length===1?'':'s')+' · toca una fecha para ver el detalle completo</p>'+
      '<div class="stack">' + histV.map(function(entry){
        var avgEntry = (VALUES.reduce(function(s,v){return s+(entry.ratings[v]||0);},0)/VALUES.length).toFixed(1);
        return '<div class="value-item">'+
          '<div class="value-row" style="border-bottom:none;">'+
            '<button type="button" class="value-toggle" data-toggle-vh="'+entry.id+'" aria-label="Ver detalle">▾</button>'+
            '<span class="name">'+fmtDateLong(entry.id)+'</span>'+
            '<span class="v mono">'+avgEntry+'/10</span>'+
          '</div>'+
          '<div class="value-desc" data-vh-panel="'+entry.id+'" hidden><div class="stack">' + VALUES.map(function(v){
            return '<div class="row between" style="padding:3px 0;"><span style="font-size:12.5px;">'+esc(v)+'</span><span class="mono" style="font-size:12.5px;">'+(entry.ratings[v]!=null?entry.ratings[v]:'—')+'</span></div>';
          }).join("") + '</div></div>'+
        '</div>';
      }).join("") + '</div></div>';
  }

  html += '<div class="card" id="rueda-valores-card"><h2>Rueda de valores</h2><p class="sub">Califica de 1 (muy por desarrollar) a 10 (muy avanzado) · toca el valor para ver su definición</p>'+
    radarSVG(ratings,VALUES) +
    '<div class="stack" style="margin-top:14px;">' + VALUES.map(function(v){
      var lastDate = lastUpdatedDateFor(state.valuesHistory, v);
      var dateLabel = lastDate ? fmtDateLong(lastDate) : 'aún sin registrar';
      return '<div class="value-item">'+
        '<div class="value-row" style="border-bottom:none;">'+
          '<button type="button" class="value-toggle" data-toggle="'+esc(v)+'" aria-label="Ver definición">▾</button>'+
          '<span class="name">'+esc(v)+'</span>'+
          '<input type="range" min="1" max="10" value="'+ratings[v]+'" data-val="'+esc(v)+'">'+
          '<span class="v mono" data-val-out="'+esc(v)+'">'+ratings[v]+'</span>'+
        '</div>'+
        '<div class="value-date">Última actualización: '+dateLabel+'</div>'+
        '<div class="value-desc" data-desc-panel="'+esc(v)+'" hidden>'+
          '<p class="sub" style="margin:0 0 8px;"><b>Definición:</b> '+esc(VALUES_DEFAULT_DEFINITIONS[v]||"")+'</p>'+
          '<textarea data-def="'+esc(v)+'" placeholder="Escribe tu propia versión de esta definición (opcional)">'+esc(state.valueDefinitions[v]||"")+'</textarea>'+
          '<button type="button" class="btn ghost" data-def-accept="'+esc(v)+'" style="margin-top:8px;">'+iconSVG('check',13)+'<span>Aceptar esta definición</span></button>'+
        '</div>'+
      '</div>';
    }).join("") + '</div>'+
    '<button class="btn primary" id="save-values" style="margin-top:14px;width:100%;">Guardar evaluación de hoy</button>'+
  '</div>';

  if(state.valuesHistory.length>1){
    var first = state.valuesHistory[0], last = state.valuesHistory[state.valuesHistory.length-1];
    html += '<div class="card"><h2>Evolución</h2><p class="sub">Desde tu primera evaluación ('+fmtDateLong(first.id)+') · '+state.valuesHistory.length+' registros guardados</p>'+
      '<div class="stack">' + VALUES.map(function(v){
        var series = state.valuesHistory.map(function(s){ return (s.ratings && s.ratings[v]!=null) ? s.ratings[v] : null; }).filter(function(x){return x!=null;});
        var delta = (last.ratings[v]||0) - (first.ratings[v]||0);
        var sign = delta>0?'+':''; var color = delta>0?'var(--accent)':(delta<0?'var(--danger)':'var(--muted)');
        return '<div class="row between" style="padding:7px 0;border-bottom:1px solid var(--border);align-items:center;gap:10px;"><span style="font-size:12.5px;flex:1;min-width:0;">'+esc(v)+'</span>'+sparklineSVG(series,1,10,color)+'<span class="mono" style="color:'+color+';font-size:13px;width:32px;text-align:right;">'+sign+delta+'</span></div>';
      }).join("") + '</div></div>';
  }
  return html;
}
function wireValoresRecursos(){
  if(!valoresRecursosLoaded()){
    var rbV = $('#retry-db-load'); if(rbV) rbV.addEventListener('click', function(){ initDb(); });
    return;
  }
  var vsnap = latestValuesSnapshot();
  var ratings = pendingRatings || (vsnap ? Object.assign({},vsnap.ratings) : {});
  VALUES.forEach(function(v){ if(ratings[v]==null) ratings[v]=5; });
  $all('[data-toggle]').forEach(function(btn){
    btn.addEventListener('click', function(){
      var v = btn.getAttribute('data-toggle');
      var panel = $('[data-desc-panel="'+v+'"]');
      panel.hidden = !panel.hidden;
      btn.textContent = panel.hidden ? '▾' : '▴';
      btn.classList.toggle('open', !panel.hidden);
    });
  });
  $all('[data-toggle-vh]').forEach(function(btn){
    btn.addEventListener('click', function(){
      var d = btn.getAttribute('data-toggle-vh');
      var panel = $('[data-vh-panel="'+d+'"]');
      panel.hidden = !panel.hidden;
      btn.textContent = panel.hidden ? '▾' : '▴';
      btn.classList.toggle('open', !panel.hidden);
    });
  });
  $all('[data-def]').forEach(function(ta){
    ta.addEventListener('input', debounce(function(){
      var v = ta.getAttribute('data-def');
      mutateValueDefinitions(function(obj){ obj[v]=ta.value; });
    },600));
  });
  $all('[data-def-accept]').forEach(function(btn){
    btn.addEventListener('click', function(){
      var v = btn.getAttribute('data-def-accept');
      var def = VALUES_DEFAULT_DEFINITIONS[v]||"";
      mutateValueDefinitions(function(obj){ obj[v]=def; });
      var ta = $('[data-def="'+v+'"]'); if(ta) ta.value = def;
    });
  });
  $all('[data-val]').forEach(function(inp){
    inp.addEventListener('input', function(){
      var v = inp.getAttribute('data-val');
      pendingRatings = pendingRatings || Object.assign({},ratings);
      pendingRatings[v] = parseInt(inp.value,10);
      $('[data-val-out="'+v+'"]').textContent = inp.value;
      var svgHolder = $("#rueda-valores-card");
      svgHolder.querySelector('svg').outerHTML = radarSVG(pendingRatings,VALUES);
    });
  });
  $('#save-values').addEventListener('click', function(){
    var toSave = pendingRatings || ratings;
    var dateId = todayISO();
    var payload = {date:dateId, ratings:toSave};
    if(state.db) uColl("valuesHistory").doc(dateId).set(payload).catch(function(e){console.error(e);});
    var existingIdx = state.valuesHistory.findIndex(function(s){return s.id===dateId;});
    if(existingIdx>=0) state.valuesHistory[existingIdx]=Object.assign({id:dateId},payload);
    else state.valuesHistory.push(Object.assign({id:dateId},payload));
    if(typeof gamAward==="function") gamAward("registro_valores_"+dateId, gamXpValue("registro_valores"), "Rueda de valores actualizada", "compass");
    pendingRatings = null;
    var btn = $('#save-values'); btn.textContent = '✓ Guardado'; btn.disabled = true;
    setTimeout(function(){ renderValoresDiario(); }, 700);
  });
}
/* ================= RENDER: TAREAS DIARIAS > MIS VALORES ================= */
/* Catálogo de Valores (documento «Tareas valores»): 8 áreas y 40 valores con su definición, indicadores
   de presencia y ausencia, ejemplos, diferenciación y pregunta de autoevaluación. Generado por val_convert.py. */
var VALORES_AREAS = [{"id": "integridad","letter": "A","label": "Integridad y carácter","desc": "Valores que definen si se puede confiar en la palabra y en los actos de una persona.","values": ["honestidad","integridad","responsabilidad","valentia","humildad"]},{"id": "vinculos","letter": "B","label": "Vínculos y cuidado","desc": "Valores que orientan cómo la persona trata a quienes tiene cerca.","values": ["bondad","lealtad","generosidad","gratitud","perdon","cercania-afectiva","respeto"]},{"id": "justicia","letter": "C","label": "Justicia y bien común","desc": "Valores que miran más allá del círculo propio: la sociedad, los desconocidos y el entorno.","values": ["justicia","tolerancia","compromiso-social","cuidado-de-la-naturaleza","cooperacion"]},{"id": "autonomia","letter": "D","label": "Autonomía y crecimiento","desc": "Valores que orientan a pensar, decidir y desarrollarse por uno mismo.","values": ["libertad-de-pensamiento","autonomia","aprendizaje","creatividad","autenticidad"]},{"id": "logro","letter": "E","label": "Logro, esfuerzo e influencia","desc": "Valores de autopromoción y esfuerzo. Son legítimos y universales; se evalúan igual que los demás, sin juicio moral previo.","values": ["perseverancia","excelencia","influencia","prosperidad","reconocimiento"]},{"id": "seguridad","letter": "F","label": "Seguridad y cuidado de uno mismo","desc": "Valores de protección, estabilidad y gestión de uno mismo.","values": ["seguridad","prudencia","moderacion","autocuidado","orden"]},{"id": "tradicion","letter": "G","label": "Tradición y pertenencia","desc": "Valores de continuidad, normas compartidas y vínculo con el grupo de origen.","values": ["tradicion","cumplimiento-de-normas","consideracion","familia"]},{"id": "vitalidad","letter": "H","label": "Vitalidad y trascendencia","desc": "Valores que dan energía, placer y sentido a la experiencia de vivir.","values": ["disfrute","aventura","apreciacion-de-la-belleza","espiritualidad"]}];
var VALORES_CATALOGO = [{"id": "honestidad","n": 1,"area": "integridad","name": "Honestidad","presencia": ["Admite sus errores sin esperar a que se descubran.","Corrige un malentendido aunque le favorezca.","Da su opinión real cuando se la piden, con tacto.","Declara correctamente datos en formularios, facturas y declaraciones.","Reconoce cuando no sabe algo en lugar de improvisar."],"ausencia": ["Usa «mentiras piadosas» de forma habitual para evitar incómodos.","Exagera logros o reduce culpas al contar lo ocurrido.","Calla información relevante para obtener ventaja.","Dice a cada persona lo que quiere oír.","Pone excusas falsas para cancelar compromisos."],"concepto": "compromiso con decir la verdad y no crear impresiones falsas, ni con palabras ni con silencios. Sostiene la confianza, base de cualquier relación y acuerdo.","operativa": "la persona dice lo que sabe y piensa cuando es relevante, corrige malentendidos que la benefician y no omite información que el otro necesita para decidir.","ejemplo": "el camarero cobra de menos y la persona lo avisa antes de irse.","contradiccion": "alguien exige transparencia a su pareja, pero oculta gastos en la cuenta común.","diferencia": "la honestidad se refiere a la verdad de lo que se dice; la *integridad*, a la coherencia entre principios y actos; la *autenticidad*, a no fingir lo que uno es.","pregunta": "¿Cuántas veces este mes dije algo falso u omití algo importante para quedar bien o evitar un problema?"},{"id": "integridad","n": 2,"area": "integridad","name": "Integridad","presencia": ["Actúa igual cuando sabe que no será descubierta.","Aplica a sí misma las exigencias que pone a otros.","Rechaza beneficios que contradicen sus principios.","Mantiene su postura ante presión del grupo.","Explica sus decisiones con razones que podría defender en público."],"ausencia": ["Critica en otros conductas que ella misma tiene.","Cambia de criterio según quién esté delante.","Justifica una excepción «porque esta vez es distinto» de forma repetida.","Hace en privado lo que censura en público.","Rompe una norma propia si el beneficio es grande."],"concepto": "coherencia entre los principios que uno declara y lo que hace, también cuando nadie mira. Es el valor que mide la propia brecha valor-conducta.","operativa": "la persona mantiene el mismo criterio en público y en privado, con personas poderosas y con personas vulnerables, y no cambia de norma según le convenga.","ejemplo": "un responsable aplica a su amigo del equipo la misma evaluación que al resto.","contradiccion": "alguien predica en redes sobre ética laboral y paga en negro a quien limpia su casa.","diferencia": "la honestidad es no engañar a otros; la integridad es no contradecirse a uno mismo. Se puede ser honesto y poco íntegro: confesar sin problema que uno no cumple lo que predica.","pregunta": "¿Qué haría distinto esta semana si todo lo que hago fuera público?"},{"id": "responsabilidad","n": 3,"area": "integridad","name": "Responsabilidad","presencia": ["Cumple los plazos acordados o avisa antes de que venzan.","Reconoce su parte en un problema sin buscar culpables.","Repara o compensa lo que estropea.","Termina las tareas que empieza o las traspasa de forma ordenada.","No acepta compromisos que sabe que no podrá cumplir."],"ausencia": ["Atribuye sus fallos a las circunstancias o a otros.","Olvida con frecuencia lo que promete.","Avisa del incumplimiento cuando ya es tarde.","Deja que otros asuman las consecuencias de sus decisiones.","Dice «sí» a todo y luego no llega."],"concepto": "asumir los compromisos adquiridos y las consecuencias de los propios actos. Convierte a la persona en alguien fiable para los demás.","operativa": "la persona cumple lo que promete en el plazo acordado, avisa con antelación si no puede y repara los daños que causa.","ejemplo": "alguien ralla el coche de otro al aparcar y deja una nota con su teléfono.","contradiccion": "un padre exige a sus hijos que cumplan su palabra, pero cancela a menudo lo prometido con ellos.","diferencia": "la responsabilidad mira a los compromisos y sus consecuencias; la *lealtad*, a las personas y grupos; la *perseverancia*, a sostener el esfuerzo ante la dificultad.","pregunta": "¿Qué porcentaje de lo que prometí este mes cumplí a tiempo, y qué hice con lo que no cumplí?"},{"id": "valentia","n": 4,"area": "integridad","name": "Valentía","presencia": ["Defiende a alguien que está siendo tratado injustamente.","Inicia conversaciones difíciles en lugar de aplazarlas.","Expresa desacuerdo con una autoridad cuando tiene razones.","Afronta situaciones que teme si son importantes para ella.","Asume un riesgo calculado por un proyecto que valora."],"ausencia": ["Calla ante injusticias para no exponerse.","Evita indefinidamente conversaciones pendientes.","Cambia de opinión en cuanto percibe oposición.","Renuncia a oportunidades importantes por miedo al fracaso.","Delega en otros las decisiones incómodas."],"concepto": "actuar según lo que uno considera correcto o importante a pesar del miedo, el riesgo o el rechazo. No es ausencia de miedo, sino no dejar que decida por uno.","operativa": "la persona dice lo que cree justo aunque sea impopular, afronta conversaciones difíciles y asume riesgos razonables por lo que valora.","ejemplo": "en una reunión, alguien señala un error del plan del jefe que todos han visto y nadie menciona.","contradiccion": "alguien se define como «muy directo», pero solo critica a los ausentes.","diferencia": "la valentía es actuar pese al miedo por algo valioso; la *aventura* es buscar la novedad por el placer del estímulo. La temeridad, riesgo sin propósito, no es valentía.","pregunta": "¿Qué dejé de decir o hacer este mes solo por miedo, sabiendo que era importante?"},{"id": "humildad","n": 5,"area": "integridad","name": "Humildad","presencia": ["Pide opinión a otros antes de decidir algo importante.","Reconoce en público la aportación de otras personas.","Cambia de idea cuando le dan mejores argumentos.","Dice «me equivoqué» sin añadir justificaciones.","No interrumpe para contar algo propio mejor."],"ausencia": ["Se atribuye logros de equipo.","Desprecia opiniones de personas con menos estatus.","Reacciona con enfado a cualquier corrección.","Habla sobre todo de sí misma en las conversaciones.","Necesita tener siempre la última palabra."],"concepto": "valoración realista de uno mismo, que reconoce los propios límites y la contribución de otros. Schwartz la define como reconocer la propia insignificancia en un esquema mayor de las cosas.","operativa": "la persona escucha críticas sin defenderse de inmediato, reconoce el mérito ajeno y no necesita ser el centro de atención.","ejemplo": "alguien recibe una felicitación por un proyecto y nombra a quienes lo hicieron posible.","contradiccion": "alguien dice «no me importa el reconocimiento» y se molesta si no lo mencionan en el acta.","diferencia": "la humildad no es baja autoestima: es exactitud sobre uno mismo. Se opone al *reconocimiento* como motivación dominante, pero no a la *excelencia*.","pregunta": "¿Cuándo fue la última vez que cambié de opinión por lo que me dijo otra persona?"},{"id": "bondad","n": 6,"area": "vinculos","name": "Bondad","presencia": ["Ofrece ayuda sin que se la pidan cuando ve a alguien en apuros.","Pregunta cómo está alguien y escucha la respuesta.","Trata con amabilidad a camareros, repartidores o personal de limpieza.","Dedica tiempo a acompañar a alguien que lo pasa mal.","Hace pequeños favores sin anunciarlos."],"ausencia": ["Solo ayuda cuando obtiene algo a cambio.","Ignora el malestar evidente de otros.","Trata con desprecio a quien considera inferior.","Está siempre «demasiado ocupada» para quien la necesita.","Usa la ayuda que da para reclamarla después."],"concepto": "disposición a procurar el bienestar de otras personas mediante actos de ayuda y cuidado, sin esperar nada a cambio. Corresponde a la benevolencia-cuidado de Schwartz y a la bondad de VIA.","operativa": "la persona detecta necesidades ajenas y actúa para aliviarlas: ayuda, acompaña, presta atención y trata con amabilidad también a quien no puede devolverle el favor.","ejemplo": "alguien ve a una persona mayor con la compra en la escalera y se la sube.","contradiccion": "alguien se describe como «muy buena persona» y habla con desprecio al personal de un restaurante.","diferencia": "la bondad es ayudar a quien lo necesita; la *generosidad* es compartir recursos propios; la *consideración* es evitar molestar o dañar.","pregunta": "¿Qué hice esta semana por alguien que no podía devolverme nada?"},{"id": "lealtad","n": 7,"area": "vinculos","name": "Lealtad","presencia": ["Guarda las confidencias que le hacen.","Defiende a un amigo ausente cuando lo critican injustamente.","Mantiene el contacto en las malas rachas, no solo en las buenas.","Habla primero con la persona antes de quejarse de ella a terceros.","Cumple los acuerdos implícitos de la relación."],"ausencia": ["Cuenta secretos ajenos.","Se suma a críticas contra alguien cercano para encajar.","Desaparece cuando el otro tiene problemas.","Cambia de bando según le convenga.","Mantiene relaciones solo mientras le son útiles."],"concepto": "fidelidad sostenida a las personas y grupos con los que uno tiene un vínculo. Schwartz la llama benevolencia-fiabilidad: ser un miembro digno de confianza del grupo propio.","operativa": "la persona está presente en los momentos difíciles, defiende a los suyos cuando no están y guarda lo que le confían.","ejemplo": "un compañero es criticado en una comida y alguien dice: «prefiero que se lo comentemos a él».","contradiccion": "alguien valora «la amistad por encima de todo» y desaparece cuando un amigo pierde el trabajo.","diferencia": "la lealtad mira a personas y grupos; la *responsabilidad*, a compromisos concretos. La lealtad no exige encubrir faltas graves: eso entra en conflicto con la *justicia* y la *honestidad*.","pregunta": "¿Cómo hablo de las personas cercanas cuando no están delante?"},{"id": "generosidad","n": 8,"area": "vinculos","name": "Generosidad","presencia": ["Comparte su conocimiento con compañeros sin miedo a perder ventaja.","Dona dinero, objetos o tiempo de forma periódica.","Invita o paga su parte con naturalidad.","Presta cosas sin llevar la cuenta.","Da más de lo mínimo exigido cuando puede."],"ausencia": ["Calcula al céntimo lo que da y lo que recibe.","Retiene información útil para mantener ventaja.","Da solo cuando hay público.","Recuerda a los demás lo que les ha dado.","Pospone siempre la ayuda «para cuando tenga más»."],"concepto": "disposición a compartir lo propio (tiempo, dinero, conocimiento, objetos) en beneficio de otros. La ética clásica la sitúa entre la tacañería y el despilfarro.","operativa": "la persona da o comparte recursos de forma regular y proporcionada a sus posibilidades, sin que se lo exijan.","ejemplo": "alguien enseña a un compañero nuevo un atajo que le costó meses aprender.","contradiccion": "alguien critica la avaricia de las empresas y nunca comparte gastos con sus amigos.","diferencia": "la generosidad es dar recursos propios; la *bondad*, atender necesidades, con o sin recursos; el *compromiso social* se dirige a causas colectivas.","pregunta": "¿Qué di este mes, de tiempo, dinero o saber, que realmente me costó algo?"},{"id": "gratitud","n": 9,"area": "vinculos","name": "Gratitud","presencia": ["Da las gracias de forma concreta, diciendo por qué.","Reconoce ante otros la ayuda que recibió.","Devuelve favores o se interesa por quien la ayudó.","Comenta lo que va bien, no solo lo que falla.","Agradece el trabajo cotidiano de las personas con las que convive."],"ausencia": ["Da por hecho lo que otros hacen por ella.","Solo comenta lo que falta o falla.","Olvida a quien le ayudó cuando ya no lo necesita.","Considera que todo lo bueno lo ha logrado sola.","Recibe ayuda con quejas sobre cómo se la dieron."],"concepto": "reconocer y expresar lo que uno recibe de otros y de la vida. En VIA, conciencia de lo bueno que ocurre y tiempo para agradecerlo.","operativa": "la persona agradece de forma explícita y específica, reconoce la ayuda recibida y no da por supuesto lo que otros hacen por ella.","ejemplo": "alguien escribe a un antiguo profesor para decirle que un consejo suyo le cambió la carrera.","contradiccion": "alguien publica frases de gratitud y nunca da las gracias a quien cocina en casa.","diferencia": "la gratitud no es una emoción momentánea de agradecimiento: aquí se evalúa su expresión en actos. Se distingue de la *apreciación de la belleza*, que no necesita a otra persona.","pregunta": "¿A quién di las gracias esta semana de forma concreta, y a quién debía dárselas y no lo hice?"},{"id": "perdon","n": 10,"area": "vinculos","name": "Perdón","presencia": ["Acepta disculpas sinceras sin exigir humillación.","No recuerda una ofensa antigua en cada conflicto nuevo.","Da una segunda oportunidad cuando hay cambio real.","Habla del daño con la persona en lugar de vengarse.","Se perdona a sí misma los errores reparados."],"ausencia": ["Guarda rencor durante años.","Busca devolver el daño recibido.","Usa ofensas pasadas como arma en discusiones.","Retira la palabra como castigo prolongado.","Dice «te perdono» y sigue actuando con resentimiento."],"concepto": "renunciar al resentimiento y a la venganza hacia quien nos ha dañado, sin negar el daño. VIA lo define como perdonar a quienes han obrado mal y dar segundas oportunidades.","operativa": "la persona no castiga de forma indefinida, no saca viejos agravios en cada discusión y, cuando es posible, reconstruye la relación.","ejemplo": "un hermano pide perdón por una broma hiriente y la persona no vuelve a sacarla en las cenas familiares.","contradiccion": "alguien dice «yo no soy rencoroso» y lleva tres años sin hablar con un antiguo socio por una discusión.","diferencia": "perdonar no es olvidar ni volver a confiar a ciegas: se puede perdonar y poner límites. Se distingue de la *tolerancia*, que acepta diferencias, no daños.","pregunta": "¿Hay alguien a quien sigo castigando, abierta o discretamente, por algo que ya reparó?"},{"id": "cercania-afectiva","n": 11,"area": "vinculos","name": "Cercanía afectiva","presencia": ["Reserva tiempo regular para las personas que quiere.","Expresa afecto con palabras o gestos.","Cuenta lo que siente y piensa a sus personas de confianza.","Se acuerda de lo importante en la vida del otro.","Está presente sin pantallas cuando comparte tiempo."],"ausencia": ["Deja que las relaciones se enfríen por falta de contacto.","Comparte tiempo, pero distraída.","Evita mostrarse vulnerable incluso con personas cercanas.","Solo llama cuando necesita algo.","Olvida fechas o acontecimientos importantes del otro."],"concepto": "dar prioridad a las relaciones íntimas, de pareja y amistad, basadas en el afecto mutuo, la presencia y la reciprocidad. Equivale a la fortaleza «amor» de VIA.","operativa": "la persona dedica tiempo de calidad a sus relaciones, expresa afecto, se deja conocer y cuida el vínculo de forma activa.","ejemplo": "alguien llama a un amigo el día de su entrevista para preguntarle cómo fue.","contradiccion": "alguien dice que su pareja es lo más importante y mira el móvil durante toda la cena.","diferencia": "la cercanía afectiva se refiere a la intimidad; la *lealtad*, a la fidelidad; la *familia*, al vínculo familiar como tal, que puede existir sin cercanía.","pregunta": "¿Cuánto tiempo de atención plena di esta semana a las personas que digo que más quiero?"},{"id": "respeto","n": 12,"area": "vinculos","name": "Respeto","presencia": ["Escucha sin interrumpir ni ridiculizar.","Acepta un «no» sin insistir ni presionar.","Critica ideas o conductas, no a la persona.","Trata igual a quien tiene poder y a quien no.","Pide permiso antes de usar algo ajeno o compartir información de otro."],"ausencia": ["Usa insultos, motes o sarcasmo hiriente.","Insiste cuando alguien ya ha dicho que no.","Habla de otros con desprecio.","Revisa pertenencias o mensajes ajenos sin permiso.","Cambia el trato según el estatus de la persona."],"concepto": "reconocer la dignidad de toda persona, con independencia de su estatus, opinión o utilidad, y tratarla en consecuencia.","operativa": "la persona escucha sin humillar, respeta los límites ajenos, no invade la intimidad y discute ideas sin atacar a quien las sostiene.","ejemplo": "en una discusión política familiar, alguien rebate los argumentos de su tío sin burlarse de él.","contradiccion": "alguien exige respeto a sus hijos y les grita delante de sus amigos.","diferencia": "el respeto protege la dignidad de la persona; la *tolerancia* acepta diferencias de creencias o modos de vida; la *consideración* evita molestar.","pregunta": "¿Traté esta semana a alguien de forma que no aceptaría que me trataran a mí?"},{"id": "justicia","n": 13,"area": "justicia","name": "Justicia","presencia": ["Aplica las mismas reglas a personas que le caen bien y mal.","Reparte tareas y méritos de forma proporcional al esfuerzo.","Escucha a ambas partes antes de juzgar un conflicto.","Señala un trato desigual aunque no le afecte a ella.","Renuncia a una ventaja que sabe inmerecida."],"ausencia": ["Favorece a amigos o familiares en decisiones que afectan a otros.","Juzga a alguien por su origen, aspecto o grupo.","Acepta beneficios injustos si le tocan a ella.","Decide sin escuchar a una de las partes.","Mira hacia otro lado ante abusos que no le afectan."],"concepto": "tratar a todas las personas con equidad, dando a cada una lo que le corresponde y sin dejar que preferencias o prejuicios decidan. VIA la llama equidad.","operativa": "la persona aplica los mismos criterios a todos, reparte cargas y beneficios de forma proporcionada y actúa cuando ve un trato desigual.","ejemplo": "una madre reparte las tareas de casa entre sus hijos según su edad y no según quién protesta menos.","contradiccion": "alguien denuncia el enchufismo en política y coloca a su sobrino en la empresa sin proceso de selección.","diferencia": "la justicia es equidad en el trato; el *compromiso social* es actuar por el bien colectivo; el *cumplimiento de normas* es seguir las reglas, que pueden ser injustas.","pregunta": "¿He tomado alguna decisión reciente que habría sido distinta si la persona afectada me cayera mejor o peor?"},{"id": "tolerancia","n": 14,"area": "justicia","name": "Tolerancia","presencia": ["Tiene relaciones cercanas con personas de ideas distintas.","Pregunta para entender antes de opinar sobre otra cultura o creencia.","Corrige comentarios despectivos sobre grupos.","Lee o escucha fuentes con las que no está de acuerdo.","Acepta formas de vivir distintas sin intentar cambiarlas."],"ausencia": ["Se ríe de chistes que desprecian a grupos.","Evita a personas solo por su ideología, religión u origen.","Atribuye mala fe a quien opina distinto.","Generaliza sobre colectivos a partir de casos aislados.","Rompe relaciones por desacuerdos de opinión."],"concepto": "aceptar y comprender a personas con creencias, culturas y modos de vida distintos de los propios. Corresponde al universalismo-tolerancia de Schwartz.","operativa": "la persona convive y colabora con quien piensa distinto, intenta entender su punto de vista y no lo excluye por sus diferencias.","ejemplo": "alguien con ideas políticas opuestas a las de su cuñado mantiene con él una relación cordial y conversaciones honestas.","contradiccion": "alguien se define como «muy abierto» y bloquea en redes a todo el que vota distinto.","diferencia": "la tolerancia acepta diferencias legítimas; no obliga a aceptar daños ni abusos. Se distingue del *respeto*, que protege la dignidad de cualquier persona, y de la *libertad de pensamiento*, que se refiere a las propias ideas.","pregunta": "¿Con cuántas personas que piensan muy distinto a mí tengo una relación real?"},{"id": "compromiso-social","n": 15,"area": "justicia","name": "Compromiso social","presencia": ["Hace voluntariado o colabora con una causa de forma regular.","Participa en su comunidad: vecinos, colegio, asociación.","Se informa antes de votar o decidir sobre temas públicos.","Cuida los espacios y servicios públicos.","Usa sus conocimientos para ayudar a gente que no conoce."],"ausencia": ["Critica los problemas sociales sin hacer nada al respecto.","Considera que los asuntos comunes «no van con ella».","Evade deberes cívicos cuando puede.","Solo participa cuando el problema le afecta directamente.","Delega siempre en «los que mandan»."],"concepto": "contribuir de forma activa al bienestar de la comunidad y de personas desconocidas. Reúne el universalismo-compromiso de Schwartz y la ciudadanía de ACT.","operativa": "la persona dedica tiempo, dinero o esfuerzo a causas colectivas, participa en su comunidad y cumple sus deberes cívicos.","ejemplo": "una persona dedica dos tardes al mes a dar clases de apoyo en una asociación del barrio.","contradiccion": "alguien comparte a diario contenido sobre causas sociales y no ha dedicado una hora a ninguna en el último año.","diferencia": "el compromiso social se dirige a la comunidad y a desconocidos; la *bondad*, a personas concretas; la *justicia*, a la equidad en el trato.","pregunta": "¿Cuántas horas o recursos dediqué este mes a personas que no conozco?"},{"id": "cuidado-de-la-naturaleza","n": 16,"area": "justicia","name": "Cuidado de la naturaleza","presencia": ["Separa y reduce sus residuos de forma habitual.","Elige transporte de menor impacto cuando es posible.","Compra menos y repara antes de sustituir.","Ahorra agua y energía en su día a día.","Respeta los espacios naturales cuando los visita."],"ausencia": ["Tira residuos fuera de su lugar.","Desperdicia comida, agua o energía sin pensarlo.","Compra objetos de usar y tirar por comodidad.","Usa el coche para trayectos que podría hacer a pie.","Considera que su impacto individual no importa."],"concepto": "proteger el medio natural y reducir el daño propio sobre él. Schwartz lo identifica como un valor distinto dentro del universalismo.","operativa": "la persona ajusta su consumo, transporte, residuos y uso de recursos para reducir su impacto ambiental, aunque le cueste comodidad o dinero.","ejemplo": "alguien lleva su propia bolsa y su botella reutilizable al trabajo.","contradiccion": "alguien se declara ecologista y cambia de móvil cada año aunque funcione.","diferencia": "el cuidado de la naturaleza mira al entorno; la *apreciación de la belleza* puede incluir la naturaleza, pero como experiencia, no como protección.","pregunta": "¿Qué hábito concreto mantuve este mes para reducir mi impacto, aunque me resultara incómodo?"},{"id": "cooperacion","n": 17,"area": "justicia","name": "Cooperación","presencia": ["Cumple su parte del trabajo común en plazo.","Comparte información que ayuda al grupo.","Ayuda a un compañero atascado aunque no sea su tarea.","Acepta y apoya decisiones colectivas que no eligió.","Celebra los logros del equipo como propios."],"ausencia": ["Se apunta los méritos del grupo.","Trabaja por su cuenta ignorando lo acordado.","Boicotea decisiones que no comparte.","Deja que otros carguen con el trabajo pesado.","Compite con sus propios compañeros."],"concepto": "trabajar con otros por un objetivo común, poniendo el resultado del grupo por delante del lucimiento propio. Corresponde al trabajo en equipo de VIA.","operativa": "la persona hace su parte, comparte información, apoya a los demás miembros y acepta decisiones de grupo aunque no sean las suyas.","ejemplo": "en un trabajo de grupo, alguien asume una parte poco visible porque es la que el equipo necesita.","contradiccion": "alguien dice ser «muy de equipo» y nunca comparte sus plantillas ni sus contactos.","diferencia": "la cooperación es trabajar con otros por algo común; la *lealtad* es fidelidad al grupo; el *compromiso social* se dirige a la comunidad en sentido amplio.","pregunta": "¿Qué hice este mes por el resultado del grupo que no me dio ningún mérito personal?"},{"id": "libertad-de-pensamiento","n": 18,"area": "autonomia","name": "Libertad de pensamiento","presencia": ["Busca varias fuentes antes de formarse una opinión.","Puede explicar con razones propias por qué piensa lo que piensa.","Cuestiona ideas aceptadas en su entorno cuando no le convencen.","Revisa sus creencias ante nueva evidencia.","Distingue entre lo que sabe y lo que ha oído."],"ausencia": ["Repite opiniones de su grupo sin examinarlas.","Comparte noticias sin comprobarlas.","Cambia de opinión según la última persona con la que habló.","Evita pensar en temas complejos y delega el juicio.","No sabe explicar por qué cree algo importante."],"concepto": "formarse ideas y criterios propios a partir de la reflexión y la evidencia, en lugar de adoptarlos por presión o costumbre. Schwartz la distingue como autodirección de pensamiento.","operativa": "la persona contrasta información, se pregunta por qué cree lo que cree y sostiene una opinión propia argumentada, aunque sea minoritaria.","ejemplo": "antes de reenviar un mensaje alarmante al grupo familiar, alguien comprueba su origen.","contradiccion": "alguien presume de «pensar por sí mismo» y solo consume medios que confirman lo que ya cree.","diferencia": "la libertad de pensamiento se refiere a las ideas; la *autonomía*, a las decisiones y acciones; el *aprendizaje*, a ampliar conocimientos.","pregunta": "¿Qué creencia mía revisé este año tras buscar información por mi cuenta?"},{"id": "autonomia","n": 19,"area": "autonomia","name": "Autonomía","presencia": ["Toma decisiones importantes tras escuchar, sin delegar la decisión.","Organiza su tiempo según sus prioridades.","Dice «no» a peticiones que no encajan con su vida.","Resuelve problemas por sí misma antes de pedir ayuda.","Mantiene una decisión meditada aunque otros la desaprueben."],"ausencia": ["Pide permiso o aprobación para decisiones que le corresponden.","Deja que otros decidan para no responsabilizarse.","Sigue un camino vital elegido por otros sin cuestionarlo.","Cede casi siempre a la presión del entorno.","Se queja de su vida sin tomar decisiones para cambiarla."],"concepto": "decidir y dirigir la propia vida según los propios criterios. Schwartz la llama autodirección de acción: libertad para determinar las propias acciones.","operativa": "la persona toma sus decisiones importantes, asume sus consecuencias y no depende de la aprobación ajena para actuar.","ejemplo": "alguien rechaza un ascenso que exige mudarse porque ha decidido priorizar estar cerca de sus hijos.","contradiccion": "alguien dice valorar su independencia y consulta con sus padres cada gasto relevante.","diferencia": "autonomía no es aislamiento: se puede pedir consejo y decidir uno. Se diferencia de la *autenticidad*, que se refiere a mostrarse como uno es, y de la *aventura*, que busca novedad.","pregunta": "¿Qué decisión importante de mi vida actual tomé yo, y cuál dejé en manos de otros?"},{"id": "aprendizaje","n": 20,"area": "autonomia","name": "Aprendizaje","presencia": ["Dedica tiempo cada semana a leer, estudiar o formarse.","Pregunta cuando no entiende algo.","Pide valoraciones sobre su trabajo para mejorar.","Explora temas nuevos por interés propio.","Aplica lo aprendido a su vida."],"ausencia": ["Finge entender para no preguntar.","Hace años que no aprende nada nuevo por iniciativa propia.","Rechaza la formación por considerar que ya sabe bastante.","Abandona los cursos que empieza al primer obstáculo.","Consume contenidos de entretenimiento casi en exclusiva."],"concepto": "ampliar de forma continuada los propios conocimientos y comprensión del mundo. Reúne la curiosidad y el amor por aprender de VIA.","operativa": "la persona dedica tiempo regular a aprender, pregunta lo que no sabe y busca experiencias que la obliguen a crecer.","ejemplo": "alguien que lleva veinte años en su oficio pide a una compañera joven que le enseñe una herramienta nueva.","contradiccion": "alguien cuenta que «le encanta aprender» y tiene doce libros empezados y ninguno terminado en tres años.","diferencia": "el aprendizaje busca conocimiento; la *libertad de pensamiento*, criterio propio; la *creatividad*, producir algo nuevo; la *excelencia*, hacer bien lo que se hace.","pregunta": "¿Qué aprendí este mes que antes no sabía, y cuánto tiempo le dediqué?"},{"id": "creatividad","n": 21,"area": "autonomia","name": "Creatividad","presencia": ["Propone alternativas cuando una solución no funciona.","Dedica tiempo a crear algo propio: escribir, diseñar, cocinar, construir.","Combina ideas de campos distintos.","Tolera el error como parte de probar algo nuevo.","Comparte sus creaciones aunque no sean perfectas."],"ausencia": ["Repite siempre la misma solución por comodidad.","Descarta ideas nuevas antes de probarlas.","Abandona proyectos propios por miedo al juicio.","Copia sin aportar nada propio.","Dice «no soy creativo» y no lo intenta."],"concepto": "buscar formas nuevas y útiles de hacer, pensar o expresar. VIA la define como originalidad unida a utilidad.","operativa": "la persona prueba soluciones distintas, produce ideas u obras propias y se permite experimentar aunque el resultado sea imperfecto.","ejemplo": "un padre inventa un juego para que su hijo practique las tablas de multiplicar.","contradiccion": "alguien se define como persona creativa y lleva años sin terminar ningún proyecto propio.","diferencia": "la creatividad aquí es el valor de buscar lo nuevo, no el talento artístico. Se distingue del *aprendizaje*, que absorbe, y de la *aventura*, que busca experiencias.","pregunta": "¿Qué hice este mes de una forma nueva, por iniciativa propia?"},{"id": "autenticidad","n": 22,"area": "autonomia","name": "Autenticidad","presencia": ["Muestra sus opiniones reales aunque no sean populares.","Reconoce sus gustos e intereses sin avergonzarse.","Actúa de forma parecida en distintos grupos.","Expresa sus emociones de forma adecuada en lugar de ocultarlas siempre.","Elige actividades por interés propio, no por imagen."],"ausencia": ["Cambia de personalidad según el grupo.","Finge interesarse por cosas para encajar.","Proyecta en redes una vida muy distinta de la real.","Oculta sistemáticamente lo que siente.","Sigue modas que no le gustan por presión."],"concepto": "vivir y mostrarse de acuerdo con lo que uno es, sin fingir para agradar o encajar. VIA la incluye dentro de la honestidad como presentarse de forma genuina.","operativa": "la persona expresa sus gustos, opiniones y emociones de forma genuina, y no mantiene una imagen falsa de sí misma.","ejemplo": "alguien dice en una cena de empresa que no bebe alcohol en lugar de fingir con una copa en la mano.","contradiccion": "alguien dice «yo soy como soy» y cambia de opinión en cada reunión para coincidir con el jefe.","diferencia": "la autenticidad es no fingir lo que uno es; la *honestidad*, no engañar sobre hechos; la *integridad*, actuar según los principios. Autenticidad no justifica la falta de *respeto*.","pregunta": "¿En qué situación reciente actué como alguien que no soy para ser aceptado?"},{"id": "perseverancia","n": 23,"area": "logro","name": "Perseverancia","presencia": ["Termina los proyectos que empieza o los cierra de forma consciente.","Vuelve a intentarlo tras un fracaso, ajustando el método.","Mantiene hábitos durante meses, no solo semanas.","Trabaja en lo importante aunque no le apetezca.","Divide los objetivos difíciles en pasos y los sigue."],"ausencia": ["Abandona en cuanto aparece la primera dificultad.","Acumula proyectos empezados y sin terminar.","Cambia de objetivo cada pocas semanas.","Depende de la motivación del momento para actuar.","Culpa a la falta de suerte de no avanzar."],"concepto": "sostener el esfuerzo hacia lo que uno se propone a pesar de los obstáculos, el cansancio o la falta de resultados inmediatos. VIA la define como terminar lo que se empieza.","operativa": "la persona mantiene sus proyectos en el tiempo, retoma la tarea tras un fracaso y no abandona al primer contratiempo.","ejemplo": "alguien suspende el examen teórico de conducir dos veces y se apunta a la siguiente convocatoria con un plan de estudio distinto.","contradiccion": "alguien dice «yo nunca me rindo» y se ha dado de baja de cuatro gimnasios en un año.","diferencia": "la perseverancia sostiene el esfuerzo; la *excelencia* busca la calidad del resultado; la *responsabilidad* cumple compromisos con otros. Persistir en algo que ya no tiene sentido no es perseverancia: la *prudencia* ayuda a distinguirlo.","pregunta": "¿Qué objetivo importante abandoné este año, y lo abandoné por decisión o por cansancio?"},{"id": "excelencia","n": 24,"area": "logro","name": "Excelencia","presencia": ["Revisa su trabajo antes de entregarlo.","Se fija metas medibles y comprueba si las alcanza.","Busca formación o consejo para mejorar su desempeño.","Cuida los detalles aunque nadie vaya a notarlos.","Compara su trabajo con referentes de calidad."],"ausencia": ["Entrega lo mínimo para cumplir.","No revisa ni mejora lo que hace.","Evita evaluaciones de su rendimiento.","Se conforma con «ya vale» en lo que considera importante.","Deja tareas a medias cuando dejan de ser visibles."],"concepto": "aspirar a hacer las cosas bien, con calidad y competencia, y demostrar valía según estándares exigentes. Recoge el logro de Schwartz y la *areté* clásica.","operativa": "la persona se marca estándares altos, revisa y mejora su trabajo, y busca ser competente en lo que hace.","ejemplo": "un carpintero lija también la cara del mueble que irá contra la pared.","contradiccion": "alguien dice ser muy exigente consigo mismo y entrega sus informes sin releerlos.","diferencia": "la excelencia busca hacerlo bien; el *reconocimiento* busca que se vea. El perfeccionismo paralizante, que impide terminar, es un exceso y no un grado alto de este valor.","pregunta": "¿Qué parte de mi trabajo de este mes haría mejor si la volviera a hacer, y por qué no la hice así?"},{"id": "influencia","n": 25,"area": "logro","name": "Influencia","presencia": ["Toma la iniciativa de organizar a un grupo cuando nadie lo hace.","Interviene en las decisiones que afectan a su entorno.","Asume puestos de responsabilidad cuando se los ofrecen.","Prepara sus argumentos para convencer.","Se responsabiliza del resultado de quienes dirige."],"ausencia": ["Deja que otros decidan y luego se queja.","Rechaza liderar por miedo a equivocarse.","No defiende sus propuestas en las reuniones.","Evita cualquier posición que implique decidir por otros.","Ejerce el mando sin asumir las consecuencias."],"concepto": "orientación a dirigir, decidir y tener impacto sobre personas, grupos y situaciones. Corresponde al poder-dominio de Schwartz y, en su versión prosocial, al liderazgo de VIA.","operativa": "la persona asume la dirección cuando hace falta, participa en las decisiones que le afectan y busca posiciones desde las que pueda cambiar las cosas.","ejemplo": "una vecina organiza una reunión de la comunidad para resolver una avería que nadie gestionaba.","contradiccion": "alguien dice querer llegar a dirigir y no se presenta a ninguna promoción interna.","diferencia": "la influencia busca impacto y dirección; el *reconocimiento*, prestigio; la *prosperidad*, recursos. La influencia ejercida sin *respeto* ni *justicia* se convierte en abuso: la plataforma lo muestra como tensión entre valores.","pregunta": "¿En qué decisión reciente que me importaba influí de verdad, y en cuál me quedé al margen?"},{"id": "prosperidad","n": 26,"area": "logro","name": "Prosperidad","presencia": ["Conoce cuánto ingresa y gasta cada mes.","Ahorra o invierte de forma regular.","Busca activamente mejorar su situación económica.","Negocia condiciones, precios o salario cuando procede.","Cuida y mantiene lo que posee."],"ausencia": ["No sabe en qué se va su dinero.","Gasta por impulso lo que había planeado ahorrar.","Rechaza oportunidades de mejora por inercia.","Acepta condiciones económicas sin revisarlas.","Pospone indefinidamente decisiones financieras."],"concepto": "orientación a generar, administrar y hacer crecer recursos materiales y económicos. Corresponde al poder-recursos de Schwartz. El valor es la conducta orientada a ello, no la riqueza como resultado.","operativa": "la persona planifica sus finanzas, busca oportunidades de mejorar sus ingresos y cuida sus recursos.","ejemplo": "alguien revisa sus suscripciones y cancela las que no usa.","contradiccion": "alguien dice que su prioridad es la estabilidad económica y no ha mirado su cuenta en tres meses.","diferencia": "la prosperidad busca recursos; la *seguridad*, protección frente a riesgos; la *generosidad*, compartir. Puede convivir con ellas o entrar en tensión.","pregunta": "¿Qué decisión concreta tomé este mes para mejorar mi situación económica?"},{"id": "reconocimiento","n": 27,"area": "logro","name": "Reconocimiento","presencia": ["Comunica sus logros en los espacios adecuados.","Cuida la imagen que transmite en el trabajo y en redes.","Mantiene una reputación de fiabilidad.","Pide referencias o valoraciones de su trabajo.","Evita conductas que podrían perjudicar su prestigio."],"ausencia": ["Oculta logros importantes por no saber comunicarlos.","Descuida la imagen profesional cuando le importa.","Deja que otros se lleven su mérito y luego lo lamenta.","No presta atención a cómo le perciben en espacios clave.","Actúa de forma que daña su reputación por impulso."],"concepto": "importancia de mantener una buena imagen pública y obtener aprecio y prestigio. Schwartz la llama imagen pública (*face*): proteger la reputación y evitar la humillación.","operativa": "la persona cuida su reputación, da a conocer sus logros y evita conductas que la dejen en mal lugar.","ejemplo": "una autónoma actualiza su perfil profesional con los proyectos que ha terminado.","contradiccion": "alguien dice que su reputación es lo más importante y publica comentarios agresivos con su nombre.","diferencia": "el reconocimiento busca que los demás valoren; la *excelencia*, hacerlo bien aunque nadie lo vea. Entra en tensión con la *humildad* y la *autenticidad*: su equilibrio lo decide cada persona.","pregunta": "¿Qué hice este mes para que mi trabajo sea conocido por quien debe conocerlo?"},{"id": "seguridad","n": 28,"area": "seguridad","name": "Seguridad","presencia": ["Mantiene un colchón de ahorro o seguro para imprevistos.","Revisa la seguridad de su casa, sus datos y sus documentos.","Planifica a medio plazo en lugar de improvisar.","Evita riesgos innecesarios para sí y su familia.","Mantiene en orden contratos, papeles y compromisos legales."],"ausencia": ["No tiene ningún margen ante un imprevisto.","Usa la misma contraseña en todo y no protege sus datos.","Asume riesgos graves sin calcularlos.","Deja vencer seguros, papeles o revisiones.","Vive al día sin plan para lo previsible."],"concepto": "procurar estabilidad y protección para uno mismo y los suyos frente a amenazas y riesgos. Reúne la seguridad personal y social de Schwartz.","operativa": "la persona anticipa riesgos, se protege frente a ellos y construye una base estable para su vida y la de quienes dependen de ella.","ejemplo": "alguien revisa la caldera antes del invierno y renueva el seguro de hogar.","contradiccion": "alguien dice que lo más importante es la tranquilidad de su familia y conduce sin respetar los límites de velocidad.","diferencia": "la seguridad protege de amenazas; la *prudencia* es el juicio antes de decidir; el *orden*, la organización del entorno. Un exceso de seguridad se opone a la *aventura* y a la *autonomía*.","pregunta": "Si mañana surgiera un imprevisto serio, ¿qué he preparado de verdad para afrontarlo?"},{"id": "prudencia","n": 29,"area": "seguridad","name": "Prudencia","presencia": ["Espera antes de responder a un mensaje que le ha enfadado.","Compara opciones antes de una compra o decisión importante.","Lee los contratos antes de firmarlos.","Considera las consecuencias a largo plazo, no solo las inmediatas.","Pide una segunda opinión en decisiones de alto impacto."],"ausencia": ["Toma decisiones importantes por impulso.","Responde en caliente y luego se arrepiente.","Firma sin leer.","Ignora señales de riesgo evidentes.","Promete cosas sin pensar si podrá cumplirlas."],"concepto": "pensar antes de actuar, sopesando consecuencias y evitando riesgos innecesarios. VIA la define como cuidado al elegir y no decir ni hacer cosas de las que uno podría arrepentirse.","operativa": "la persona se da tiempo antes de decisiones importantes, busca información, considera alternativas y no reacciona en caliente.","ejemplo": "alguien recibe una oferta de inversión «irrepetible» y espera una semana para informarse antes de responder.","contradiccion": "alguien se considera muy prudente y compra un coche el mismo día que lo ve.","diferencia": "la prudencia es juicio previo a la acción; la *moderación* regula impulsos y apetitos; la *seguridad* busca protección. La prudencia no es inacción: decidir no decidir también tiene costes.","pregunta": "¿Qué decisión reciente tomé en caliente que habría tomado distinto con un día de reflexión?"},{"id": "moderacion","n": 30,"area": "seguridad","name": "Moderación","presencia": ["Pone límites a su uso del móvil o las redes y los respeta.","Disfruta sin pasarse en celebraciones y salidas.","Controla el tono cuando está enfadada.","Compra lo que planeaba, no lo que le tienta en el momento.","Señala por sí misma cuándo es suficiente."],"ausencia": ["Pierde la noción del tiempo con pantallas de forma habitual.","Bebe o gasta más de lo que se había propuesto.","Explota con gritos o portazos ante frustraciones pequeñas.","Pasa de un extremo a otro en sus hábitos.","Necesita que otros le pongan límites."],"concepto": "mantener el equilibrio en deseos, consumos y reacciones, sin dejarse llevar por los excesos. Es la templanza clásica; VIA la recoge como autorregulación.","operativa": "la persona regula su consumo de alcohol, pantallas, compras u otros placeres, y gestiona sus reacciones emocionales sin desbordarse.","ejemplo": "alguien sale a celebrar un cumpleaños, se marca una hora de vuelta y la cumple.","contradiccion": "alguien critica la adicción de los jóvenes al móvil y pasa cuatro horas diarias en redes.","diferencia": "la moderación regula apetitos y reacciones; la *prudencia* evalúa decisiones; el *disfrute* busca el placer. Moderación no es privación: es disfrutar sin perder el control.","pregunta": "¿En qué hábito me pasé este mes de lo que yo misma me había propuesto?"},{"id": "autocuidado","n": 31,"area": "seguridad","name": "Autocuidado","presencia": ["Mantiene horarios de descanso razonables.","Hace actividad física de forma regular.","Acude al médico o a un profesional cuando algo no va bien.","Se toma pausas antes de llegar al agotamiento.","Pide ayuda cuando atraviesa una etapa difícil."],"ausencia": ["Duerme poco de forma habitual sin necesidad.","Ignora síntomas o pospone revisiones.","Trabaja hasta el agotamiento como norma.","Considera que cuidarse es egoísta.","Se olvida de sí por cuidar a todos los demás."],"concepto": "atender de forma activa la propia salud física y mental como condición para vivir los demás valores. ACT lo trata como un dominio vital: salud y bienestar físico.","operativa": "la persona cuida su descanso, movimiento, alimentación y salud mental, acude a profesionales cuando lo necesita y protege su energía.","ejemplo": "alguien con mucho trabajo se reserva una hora a la semana para hacer deporte y la defiende en su agenda.","contradiccion": "alguien dice que la salud es lo primero y lleva dos años aplazando una revisión médica.","diferencia": "el autocuidado atiende la salud; la *moderación*, los excesos; el *disfrute*, el placer. No es egoísmo: sostiene la capacidad de cuidar a otros.","pregunta": "¿Qué hice esta semana por mi salud, y qué llevo tiempo aplazando?"},{"id": "orden","n": 32,"area": "seguridad","name": "Orden","presencia": ["Usa una agenda o sistema para sus tareas y citas.","Mantiene su espacio de trabajo y casa organizados.","Guarda documentos de forma que puede encontrarlos.","Planifica la semana con antelación.","Llega puntual a sus citas."],"ausencia": ["Pierde objetos o documentos con frecuencia.","Olvida citas y plazos.","Vive en un desorden que le genera problemas.","Improvisa tareas que podría haber planificado.","Llega tarde de forma habitual."],"concepto": "organizar el propio entorno, tiempo y tareas de forma estructurada y previsible. Comparte la meta de estabilidad de la seguridad de Schwartz y se relaciona con la responsabilidad-escrupulosidad estudiada en la psicología de la personalidad.","operativa": "la persona planifica su tiempo, mantiene su espacio organizado y sigue sistemas para no olvidar lo importante.","ejemplo": "alguien prepara el domingo la ropa, la comida y la agenda de la semana.","contradiccion": "alguien dice necesitar orden para estar tranquila y tiene seis meses de facturas sin abrir.","diferencia": "el orden estructura el entorno; la *responsabilidad* cumple compromisos; la *seguridad* protege de riesgos. Un exceso de orden choca con la *creatividad* y la *aventura*.","pregunta": "¿Cuántas veces este mes perdí algo, olvidé una cita o llegué tarde por falta de organización?"},{"id": "tradicion","n": 33,"area": "tradicion","name": "Tradición","presencia": ["Participa en celebraciones y ritos de su familia o comunidad.","Transmite costumbres, recetas o historias a las nuevas generaciones.","Conoce el origen y sentido de sus tradiciones.","Mantiene prácticas tradicionales aunque no estén de moda.","Cuida objetos, lugares o lenguas ligados a su historia."],"ausencia": ["Falta a las celebraciones que dice valorar.","Desconoce el sentido de las costumbres que defiende.","No transmite nada de su herencia a quienes vienen detrás.","Abandona prácticas por comodidad mientras critica que se pierdan.","Desprecia las tradiciones de sus mayores."],"concepto": "respeto y compromiso con las costumbres e ideas de la propia cultura, familia o religión. Schwartz la define como mantener y preservar tradiciones culturales, familiares o religiosas.","operativa": "la persona participa en las costumbres y celebraciones de su grupo, las transmite y las mantiene aunque requieran esfuerzo.","ejemplo": "alguien aprende de su abuela a cocinar el plato típico de las fiestas del pueblo y lo prepara con sus hijos.","contradiccion": "alguien se queja de que «se están perdiendo las tradiciones» y nunca va a las fiestas de su localidad.","diferencia": "la tradición preserva costumbres heredadas; el *cumplimiento de normas* sigue reglas sociales vigentes; la *espiritualidad* busca sentido trascendente, con o sin tradición religiosa.","pregunta": "¿Qué costumbre de mi familia o cultura practiqué o transmití este año?"},{"id": "cumplimiento-de-normas","n": 34,"area": "tradicion","name": "Cumplimiento de normas","presencia": ["Respeta las normas de tráfico aunque no haya radares.","Paga sus impuestos y tasas correctamente.","Sigue las normas de su trabajo, comunidad o club.","Respeta colas, turnos y espacios reservados.","Si una norma le parece injusta, la cuestiona por cauces formales."],"ausencia": ["Se salta normas cuando cree que no la verán.","Busca atajos para evitar obligaciones.","Aparca en lugares reservados «un momento».","Ignora reglas que le resultan incómodas.","Presume de saltarse normas."],"concepto": "respeto por las leyes, reglas y obligaciones formales que regulan la convivencia. Schwartz lo distingue como conformidad con las normas.","operativa": "la persona cumple las leyes y normas de su entorno también cuando no hay vigilancia y cree que hacerlo protege la convivencia.","ejemplo": "alguien espera a que el semáforo se ponga verde aunque no venga ningún coche.","contradiccion": "alguien exige mano dura contra quien incumple las leyes y defrauda en sus declaraciones.","diferencia": "el cumplimiento de normas sigue reglas formales; la *consideración* evita molestar a otros, aunque no haya norma; la *justicia* juzga si las normas son justas. Cumplir una norma injusta puede entrar en conflicto con la *justicia* o la *valentía*.","pregunta": "¿Qué norma me salté este mes porque creía que nadie se enteraría?"},{"id": "consideracion","n": 35,"area": "tradicion","name": "Consideración","presencia": ["Baja la voz en espacios compartidos.","Avisa si va a llegar tarde.","Deja los espacios comunes como los encontró.","Piensa cómo puede sentarle algo a otro antes de decirlo.","Respeta el descanso de vecinos y convivientes."],"ausencia": ["Habla por teléfono en voz alta en el transporte.","Deja sus cosas ocupando espacios comunes.","Hace ruido a deshoras sin pensar en otros.","Hace comentarios hirientes y luego dice «era broma».","No avisa de cambios que afectan a otros."],"concepto": "evitar molestar, incomodar o dañar a otras personas con la propia conducta. Corresponde a la conformidad interpersonal de Schwartz.","operativa": "la persona tiene en cuenta cómo afecta su conducta a quienes la rodean y la ajusta: ruido, tono, horarios, espacios compartidos.","ejemplo": "alguien que trabaja desde casa con su pareja usa cascos para las videollamadas.","contradiccion": "alguien se queja del ruido de sus vecinos y pone música alta los domingos por la mañana.","diferencia": "la consideración evita molestar; la *bondad* busca ayudar; el *respeto* protege la dignidad. Una consideración excesiva puede chocar con la *autenticidad* y la *honestidad*.","pregunta": "¿Qué cosa hago con frecuencia que molesta a quienes conviven conmigo y no he cambiado?"},{"id": "familia","n": 36,"area": "tradicion","name": "Familia","presencia": ["Dedica tiempo regular a sus hijos, padres o familia elegida.","Está presente en los momentos importantes de los suyos.","Ayuda a familiares que lo necesitan.","Cuida la relación con familiares aunque haya diferencias.","Organiza su agenda teniendo en cuenta las necesidades familiares."],"ausencia": ["Pone el trabajo siempre por delante de la familia sin necesidad real.","Falta a acontecimientos familiares importantes.","Se entera tarde de lo que les pasa a los suyos.","Solo contacta con la familia por obligación.","Está en casa pero ausente."],"concepto": "dar prioridad a los vínculos familiares y al bienestar de la familia, en la forma en que cada persona la defina. ACT la considera uno de los dominios vitales centrales.","operativa": "la persona dedica tiempo, atención y recursos a su familia, está presente en sus momentos importantes y cuida la relación con sus miembros.","ejemplo": "un padre separado reserva las tardes que tiene a sus hijos sin compromisos de trabajo y las dedica a estar con ellos.","contradiccion": "alguien dice que su familia es lo primero y lleva meses sin llamar a su madre.","diferencia": "el valor familia se centra en el vínculo familiar; la *cercanía afectiva*, en la intimidad, sea familiar o no; la *tradición*, en las costumbres heredadas.","pregunta": "¿Cuánto tiempo de calidad di este mes a mi familia, y qué momento importante me perdí?"},{"id": "disfrute","n": 37,"area": "vitalidad","name": "Disfrute","presencia": ["Reserva tiempo semanal para actividades que le gustan.","Saborea comidas, paseos o conversaciones sin prisa.","Planifica momentos de ocio y los protege.","Se permite descansar sin sentirse culpable.","Busca experiencias placenteras nuevas de vez en cuando."],"ausencia": ["Aplaza el ocio de forma indefinida «para cuando tenga tiempo».","Se siente culpable cuando descansa.","Hace actividades placenteras pensando en otras cosas.","No sabe decir qué le gusta hacer en su tiempo libre.","Usa el tiempo libre solo para tareas pendientes."],"concepto": "dar valor al placer, la diversión y la gratificación de los sentidos como parte legítima de una buena vida. Corresponde al hedonismo de Schwartz y al dominio de ocio de ACT.","operativa": "la persona reserva tiempo para actividades que le dan placer, se permite disfrutarlas sin culpa y presta atención a lo que vive mientras lo vive.","ejemplo": "alguien se toma el café del sábado en una terraza, sin móvil, durante media hora.","contradiccion": "alguien dice que «la vida es para disfrutarla» y lleva dos años sin vacaciones por no organizarlas.","diferencia": "el disfrute busca el placer; la *aventura*, la novedad y el riesgo; la *apreciación de la belleza*, la admiración. El exceso de disfrute sin *moderación* se vuelve dañino.","pregunta": "¿Cuántas horas dediqué esta semana a algo solo porque me gusta, y lo disfruté de verdad?"},{"id": "aventura","n": 38,"area": "vitalidad","name": "Aventura","presencia": ["Prueba actividades, comidas o lugares que no conoce.","Viaja o explora sitios nuevos de su entorno.","Acepta retos que le generan nervios y emoción.","Cambia rutinas cuando se vuelven monótonas.","Dice «sí» a propuestas inesperadas que le atraen."],"ausencia": ["Repite las mismas actividades durante años sin elegirlo.","Rechaza toda propuesta que se salga de lo conocido.","Habla de viajes o experiencias que nunca planifica.","Se aburre pero no cambia nada.","Deja que el miedo a lo nuevo decida por ella."],"concepto": "buscar novedad, emoción y desafíos en la vida. Corresponde a la estimulación de Schwartz y conecta con el entusiasmo o vitalidad de VIA.","operativa": "la persona prueba cosas nuevas con regularidad, sale de su rutina y acepta retos que le generan emoción.","ejemplo": "alguien se apunta a un curso de escalada a los cincuenta años.","contradiccion": "alguien se describe como «muy aventurero» y lleva diez años veraneando en el mismo hotel.","diferencia": "la aventura busca estímulo y novedad; la *valentía* afronta el miedo por algo valioso; la *creatividad* produce algo nuevo. Se opone a la *seguridad* en el círculo de Schwartz.","pregunta": "¿Qué hice por primera vez en los últimos tres meses?"},{"id": "apreciacion-de-la-belleza","n": 39,"area": "vitalidad","name": "Apreciación de la belleza","presencia": ["Visita museos, conciertos, espacios naturales o lugares bellos.","Se detiene a observar un paisaje, un edificio o un gesto.","Cuida la estética de su entorno cotidiano.","Reconoce y admira el talento de otros.","Dedica tiempo a música, lectura u otras artes."],"ausencia": ["Pasa por lugares bellos sin mirarlos.","No recuerda la última vez que se emocionó con una obra.","Considera el arte una pérdida de tiempo.","No dedica tiempo al contacto con la naturaleza.","Desvaloriza el trabajo bien hecho de otros."],"concepto": "detenerse a percibir y valorar la belleza y la excelencia en la naturaleza, el arte, las personas y las obras humanas. VIA la incluye en la virtud de trascendencia.","operativa": "la persona busca contacto con el arte, la naturaleza o el trabajo bien hecho, y se detiene a apreciarlo con atención.","ejemplo": "alguien se para en el paseo marítimo a ver la puesta de sol antes de volver a casa.","contradiccion": "alguien dice que le encanta la música y solo la escucha de fondo mientras hace otras cosas.","diferencia": "la apreciación de la belleza es admiración; el *disfrute* es placer; la *espiritualidad* busca sentido último. Se puede tener una sin las otras.","pregunta": "¿Cuándo fue la última vez que me detuve a contemplar algo bello sin hacer nada más?"},{"id": "espiritualidad","n": 40,"area": "vitalidad","name": "Espiritualidad","presencia": ["Mantiene una práctica regular de reflexión, oración o meditación.","Puede explicar qué da sentido a su vida.","Toma decisiones importantes a la luz de ese sentido.","Busca espacios de silencio o recogimiento.","Afronta las pérdidas desde un marco de significado."],"ausencia": ["Dice tener creencias que no influyen en ninguna decisión.","No dedica tiempo a reflexionar sobre el sentido de su vida.","Abandona sus prácticas cuando la vida va bien.","Usa la espiritualidad para evitar problemas reales.","Vive en piloto automático sin preguntarse para qué."],"concepto": "buscar sentido, propósito y conexión con algo que trasciende a uno mismo, sea religioso o no. VIA la define como creencias coherentes sobre el propósito y el sentido de la vida que guían la conducta.","operativa": "la persona dedica tiempo a la reflexión, la oración, la meditación u otras prácticas de sentido, y orienta sus decisiones hacia un propósito que va más allá de su interés inmediato.","ejemplo": "alguien dedica quince minutos cada mañana a meditar y pensar qué quiere aportar ese día.","contradiccion": "alguien se define como muy espiritual y trata con desprecio a quien no comparte sus creencias.","diferencia": "la espiritualidad busca sentido trascendente; la *tradición* preserva costumbres; la *apreciación de la belleza* admira. No requiere religión.","pregunta": "¿Qué decisión de este mes tomé pensando en el sentido que quiero dar a mi vida?"}];
/* =========================== Valores: descubre tus valores y cuánto los vives ===========================
   Documento «Tareas valores». Menú de la actividad: Descripción · Actividad · Mi mapa · Plan · Seguimiento.
   Actividad: menú interno con las 8 áreas (en móvil, lista y detalle) y cada valor desplegable.
   Método: 1) importancia de los 40 (máximo 7 con 9 o 10), 2) foco de 8 a 12, 3) por cada valor del foco:
   señales de los últimos 30 días, un ejemplo real y coherencia (C), consistencia (F) y bajo presión (P);
   7 o más exige ejemplo y P puede quedar «sin datos». A = media de C, F y P; B = I − A; B ≥ 3 es contradicción.
   Datos (privados): config/valoresEval = {imp, focus, ev:{id:{pres,aus,ejemplo,c,f,p,resp}}, accepted,
   planValues, plans:[{id,valor,si,entonces,ind}], consent, prev, impReviewedAt, startedAt, completedAt},
   valoresMeses/<AAAA-MM> (foto de cada evaluación) y valoresSemanas/<AAAA-Www> (registro semanal). ---- */
var VAL_TABS = [{id:"descripcion", label:"Descripción"}, {id:"actividad", label:"Actividad"}, {id:"mapa", label:"Mi mapa"}, {id:"plan", label:"Plan"}, {id:"seguimiento", label:"Seguimiento"}];
var VAL_DIMS = {
  i:{l:"Importancia", q:"¿Cuánto quieres que este valor guíe tu vida?", a:["No es relevante para mí","Casi irrelevante","Poco importante","Algo importante, no prioritario","Moderadamente importante","Importante","Muy importante","Entre mis prioridades","Una de mis 3 a 5 prioridades centrales","Innegociable"]},
  c:{l:"Coherencia", q:"¿Tus actos de este mes muestran este valor?", a:["Mis actos muestran lo contrario","Predominan las señales de que no lo aplico","Algún acto aislado","Hay de todo, con más ausencia","Presencia y ausencia equilibradas","Predominan las señales de que lo vivo","Varias señales claras, alguna ausencia","Casi todas las señales, ausencias raras","Todas las señales, sin ausencias recientes","Conducta ejemplar que otros podrían confirmar"]},
  f:{l:"Consistencia", q:"De cada 10 ocasiones, ¿en cuántas actuaste así?", a:["Nunca o casi nunca","1 de cada 10 ocasiones","2 o 3 de cada 10","4 de cada 10","La mitad de las veces","6 de cada 10","7 de cada 10","8 de cada 10","9 de cada 10","Siempre que surge la ocasión"]},
  p:{l:"Bajo presión", q:"Cuando te costó tiempo, dinero, comodidad o aprobación, ¿lo mantuviste?", a:["Lo abandono ante cualquier coste","Lo abandono ante costes mínimos","Solo lo mantengo si no cuesta nada","Lo mantengo con costes muy pequeños","Lo mantengo o lo abandono según el día","Lo mantengo con costes pequeños","Lo mantengo con costes moderados","Lo mantengo aunque me cueste aprobación o comodidad","Lo mantengo con costes altos","Lo mantengo aunque suponga una pérdida importante"]}
};
/* Respuestas que pueden revelar creencias religiosas o ideas políticas (categorías especiales del RGPD) */
var VAL_SENSITIVE = ["espiritualidad", "tradicion", "compromiso-social"];
/* Tensiones habituales: motivaciones opuestas en el círculo de Schwartz */
var VAL_TENSIONS = [["aventura","seguridad"],["aventura","prudencia"],["influencia","humildad"],["reconocimiento","humildad"],["autonomia","cumplimiento-de-normas"],["libertad-de-pensamiento","tradicion"],["prosperidad","generosidad"],["disfrute","moderacion"]];
var VAL_PLAN_EXAMPLES = {
  familia:{si:"son las 19:00 de un día laborable", entonces:"dejo el móvil en la entrada hasta después de cenar"},
  honestidad:{si:"me piden opinión sobre un trabajo", entonces:"digo primero algo real que funciona y después algo real que mejoraría"},
  valentia:{si:"en una reunión veo un problema que nadie menciona", entonces:"lo digo antes de que termine la reunión"}
};
var VAL_DIM_REC = {
  c:{l:"Coherencia", diag:"Todavía no sabes cómo llevar este valor a actos concretos.", rec:"Elige 2 señales de las que se notan cuando lo vives y practícalas."},
  f:{l:"Consistencia", diag:"Actúas así a veces, pero aún no es un hábito.", rec:"Haz planes «si… entonces…» ligados a situaciones que se repiten."},
  p:{l:"Bajo presión", diag:"El valor cede cuando cuesta.", rec:"Practícalo primero en situaciones de poco coste y sube poco a poco."}
};
var VAL_IDX = {}; VALORES_CATALOGO.forEach(function(v){ VAL_IDX[v.id] = v; });
var VAL_AREA_IDX = {}; VALORES_AREAS.forEach(function(a){ VAL_AREA_IDX[a.id] = a; });

/* ---- Estado y cálculos ---- */
function valE(){
  var e = state.valoresEval = state.valoresEval || {};
  ["imp","ev","accepted"].forEach(function(k){ if(!e[k] || typeof e[k]!=="object" || Array.isArray(e[k])) e[k] = {}; });
  ["focus","plans","planValues"].forEach(function(k){ if(!Array.isArray(e[k])) e[k] = []; });
  return e;
}
function valRich(t){ return esc(t||"").replace(/\*([^*]+)\*/g, '<em>$1</em>'); }
function valCap(t){ t = String(t||""); return t.charAt(0).toUpperCase()+t.slice(1); }
function valNum(x){ return tvNum(Math.round(x*10)/10, 1); }
function valSigned(x){ return x<0 ? '−'+valNum(-x) : valNum(x); }
function valExcluded(id){ var e = valE(); return VAL_SENSITIVE.indexOf(id)>=0 && !!e.consent && e.consent.sensitive===false; }
function valActive(){ return VALORES_CATALOGO.filter(function(v){ return !valExcluded(v.id); }); }
function valImp(id){ var x = valE().imp[id]; return x>=1 && x<=10 ? x : 0; }
function valImpCount(){ return valActive().filter(function(v){ return valImp(v.id); }).length; }
function valImpDone(){ return valImpCount() >= valActive().length; }
function valHighCount(except){ var e = valE(); return valActive().filter(function(v){ return v.id!==except && e.imp[v.id]>=9; }).length; }
function valFocus(){ return valE().focus.filter(function(id){ return VAL_IDX[id] && !valExcluded(id); }); }
function valFocusOk(){ var n = valFocus().length; return n>=8 && n<=12; }
function valEv(id){ var e = valE(); return e.ev[id] || {}; }
function valA(ev){
  if(!(ev.c>=1 && ev.f>=1)) return null;
  if(ev.p>=1) return (ev.c+ev.f+ev.p)/3;
  return ev.p==="nd" ? (ev.c+ev.f)/2 : null;
}
function valNeedsExample(ev){ return (ev.c>=7 || ev.f>=7 || ev.p>=7) && String(ev.ejemplo||"").trim().length<10; }
function valEvalDone(id){ var ev = valEv(id); return valA(ev)!=null && !valNeedsExample(ev); }
function valAOf(id){ return valEvalDone(id) ? valA(valEv(id)) : null; }
function valBOf(id){ var a = valAOf(id), i = valImp(id); return a==null || !i ? null : i-a; }
function valEvalCount(){ return valFocus().filter(valEvalDone).length; }
function valAllDone(){ return valImpDone() && valFocusOk() && !!valE().focusAt && valEvalCount()===valFocus().length; }
function valPhase(){ if(!valImpDone()) return 1; if(!valFocusOk() || !valE().focusAt) return 2; if(valEvalCount()<valFocus().length) return 3; return 4; }
function valFocusSuggest(){
  var e = valE(), list = valActive().filter(function(v){ return valImp(v.id); }).sort(function(a, b){ return (e.imp[b.id]-e.imp[a.id]) || (a.n-b.n); });
  var pick = list.filter(function(v){ return e.imp[v.id]>=8; }).map(function(v){ return v.id; }).slice(0, 12);
  for(var i=0; pick.length<8 && i<list.length; i++){ if(pick.indexOf(list[i].id)<0) pick.push(list[i].id); }
  return pick;
}
function valPattern(id){
  var i = valImp(id), a = valAOf(id); if(a==null) return null;
  var b = i-a;
  if(i>=7 && b<=1) return "fortaleza";
  if(i>=7 && b>=3) return "contradiccion";
  if(i<=5 && a>=7) return "norma";
  if(i<=5 && a<=5) return "noprioritario";
  return "camino";
}
function valCalm(id){ var ev = valEv(id); return valEvalDone(id) && ev.c>=7 && ev.f>=7 && ev.p>=1 && ev.p<=4; }
function valEligible(){
  var e = valE();
  return valFocus().filter(function(id){ var b = valBOf(id); return b!=null && valImp(id)>=7 && b>=2 && !e.accepted[id]; })
    .sort(function(x, y){ return valImp(y)*valBOf(y) - valImp(x)*valBOf(x); });
}
function valLowestDim(id){
  var ev = valEv(id), d = [["c", ev.c], ["f", ev.f]]; if(ev.p>=1) d.push(["p", ev.p]);
  d.sort(function(x, y){ return x[1]-y[1]; }); return d[0][0];
}
function valLever(id){
  var best = null;
  valFocus().forEach(function(x){ if(x===id) return; var a = valAOf(x), b = valBOf(x); if(a!=null && b<=1 && (!best || a>best.a)) best = {id:x, a:a}; });
  return best;
}
function valImpPhrase(i){ return i>=10 ? "innegociable" : i===9 ? "una de tus prioridades centrales" : i===8 ? "una de tus prioridades" : "muy importante"; }
function valLowerFirst(t){ t = String(t||"").replace(/\.$/, ""); return t.charAt(0).toLowerCase()+t.slice(1); }
function valListJoin(arr){ return arr.length<2 ? (arr[0]||"") : arr.slice(0, -1).join(', ')+' y '+arr[arr.length-1]; }
function valMonthKey(){ return todayISO().slice(0, 7); }
function valMonthLabel(k){ var m = ["ene","feb","mar","abr","may","jun","jul","ago","sep","oct","nov","dic"][(+k.slice(5,7))-1]; return m+' '+k.slice(2,4); }
function valWeekKey(d){
  var t = parseISO(d || todayISO()), dow = (t.getDay()+6)%7, th = new Date(t.getFullYear(), t.getMonth(), t.getDate()-dow+3);
  var y = th.getFullYear(), jan4 = new Date(y, 0, 4), w1 = new Date(y, 0, 4-((jan4.getDay()+6)%7));
  return y+'-W'+pad(1+Math.round((th-w1)/604800000));
}
function valWeekMonday(){ var t = parseISO(todayISO()); return addDaysISO(todayISO(), -((t.getDay()+6)%7)); }
function valMonths(){ return Object.keys(state.valoresMeses||{}).filter(function(k){ return /^\d{4}-\d{2}$/.test(k); }).sort(); }

/* ---- Guardar ---- */
function valSnapshot(){
  var e = valE(), k = e.evMonth || valMonthKey(), snap = {month:k, at:nowISO(), imp:{}, ev:{}};
  valFocus().forEach(function(id){
    var ev = valEv(id), a = valA(ev);
    snap.imp[id] = valImp(id);
    snap.ev[id] = {c:ev.c, f:ev.f, p:ev.p, a:Math.round(a*10)/10, b:Math.round((valImp(id)-a)*10)/10, pres:(ev.pres||[]).length, aus:(ev.aus||[]).length};
  });
  var first = !(state.valoresMeses||{})[k];
  state.valoresMeses = state.valoresMeses || {}; state.valoresMeses[k] = snap; state.valoresMesesLocalAt = Date.now();
  if(state.db) uColl("valoresMeses").doc(k).set(snap).catch(function(x){ console.error("valoresMeses write failed", x); });
  if(!e.completedAt) e.completedAt = nowISO();
  if(first){ try{ gamAward("registro_valores_"+k, gamXpValue("registro_valores"), "Valores evaluados", "compass"); gamChallengesRefresh(); }catch(x){} }
  return first;
}
function valPersist(){
  var e = valE(), wasDone = !!state.valWasDone;
  e.v = 1; e.updatedAt = nowISO(); if(!e.startedAt) e.startedAt = e.updatedAt;
  var done = valAllDone(), first = false;
  if(done) first = valSnapshot();
  state.valWasDone = done;
  state.valoresEvalLocalAt = Date.now();
  if(state.db) uDoc("config/valoresEval").set(JSON.parse(JSON.stringify(e))).catch(function(x){ console.error("valoresEval write failed", x); });
  if(done && !wasDone) tvToast(first ? 'Evaluación guardada. Mira tu mapa de valores.' : 'Evaluación actualizada.', 'ok');
  var s = document.querySelector('.val-saved'); if(s){ s.classList.add('is-on'); clearTimeout(valPersist.t); valPersist.t = setTimeout(function(){ s.classList.remove('is-on'); }, 1500); }
}
var valPersistSoon = (function(){ var d = debounce(valPersist, 450); return function(){ state.valoresEvalLocalAt = Date.now(); d(); }; })();
function valWeekSave(k, w){
  state.valoresSemanas = state.valoresSemanas || {}; w.week = k; w.at = nowISO();
  state.valoresSemanas[k] = w; state.valoresSemanasLocalAt = Date.now();
  if(state.db) uColl("valoresSemanas").doc(k).set(JSON.parse(JSON.stringify(w))).catch(function(x){ console.error("valoresSemanas write failed", x); });
}
var valWeekSaveSoon = (function(){ var d = debounce(function(k){ valWeekSave(k, valWeek(k)); }, 500); return function(k){ state.valoresSemanasLocalAt = Date.now(); d(k); }; })();
function valWeek(k){ var w = (state.valoresSemanas||{})[k]; if(!w){ w = {items:{}, plans:{}}; state.valoresSemanas = state.valoresSemanas || {}; state.valoresSemanas[k] = w; } w.items = w.items || {}; w.plans = w.plans || {}; return w; }
function valPlanStats(pid){
  var weeks = Object.keys(state.valoresSemanas||{}).filter(function(k){ var w = state.valoresSemanas[k]; return w && w.at; }).sort().reverse().slice(0, 4);
  var done = weeks.filter(function(k){ return !!(state.valoresSemanas[k].plans||{})[pid]; }).length;
  return {n:weeks.length, done:done, pct: weeks.length ? Math.round(done/weeks.length*100) : 0, habit: weeks.length>=4 && done/weeks.length>=0.7};
}
function valCount(){ return Object.keys(state.valoresMeses||{}).length + Object.keys(state.valoresSemanas||{}).filter(function(k){ return state.valoresSemanas[k] && state.valoresSemanas[k].at; }).length; }

/* ---- Cabecera con el menú de la actividad ---- */
function valHeadHTML(view){
  return '<div class="card icp-greeting-card">'+
    '<div class="row between" style="align-items:flex-start;gap:14px;">'+
      '<div><h1 class="icp-greeting-title">Hola, '+esc(profileDisplayName())+'</h1>'+
        '<p class="sub" style="margin:6px 0 0;">Descubre tus valores y cuánto los vives de verdad.</p></div>'+
      '<div class="row" style="gap:8px;align-items:center;flex:none;">'+
        '<button type="button" class="icp-head-cta-info icp-comunidad-btn" data-diario-module-tab="comunidad" aria-label="Comunidad" title="Comunidad">'+iconSVG('users',14)+'</button>'+
        '<span class="icp-streak-pill">'+iconSVG('flame',14)+'<span>'+tvDaysLabel(diarioStreakDays())+' de racha</span></span>'+
      '</div>'+
    '</div>'+
    '<div class="text-tabs val-tabs" style="padding:0;margin-top:18px;" role="tablist" aria-label="Valores">'+VAL_TABS.map(function(t){
      return '<button type="button" class="text-tab'+(view===t.id?' active':'')+'" data-diario-module-tab="'+t.id+'" role="tab" aria-selected="'+(view===t.id)+'">'+esc(t.label)+'</button>';
    }).join('')+'</div>'+
  '</div>';
}

/* ---- Descripción ---- */
function valDescripcionHTML(){
  var dims = [["Importancia","cuánto quieres que ese valor guíe tu vida."],["Coherencia","cuánto se parecen tus actos de este mes a ese valor."],["Consistencia","con qué frecuencia actúas así cuando surge la ocasión."],["Bajo presión","si lo mantienes cuando te cuesta tiempo, dinero o la aprobación de otros."]];
  return '<section class="card val-hero">'+
      '<h2 class="val-hero-t">Descubre tus valores… y cuánto los vives de verdad</h2>'+
      '<p>Todos tenemos principios que consideramos importantes: la honestidad, la familia, la libertad, el esfuerzo, la lealtad… Pero entre lo que decimos valorar y lo que hacemos cada día suele haber una distancia. Esta actividad te ayuda a verla con claridad.</p>'+
      '<div class="val-hero-stats"><div><b>40</b><span>valores</span></div><div><b>8</b><span>áreas de la vida</span></div><div><b>40 min</b><span>la primera vez; luego, cada mes</span></div></div>'+
      '<button type="button" class="btn primary" data-diario-module-tab="actividad">'+iconSVG('play',14)+'<span>'+(valE().startedAt ? 'Seguir con la actividad' : 'Empezar la actividad')+'</span></button>'+
    '</section>'+
    '<div class="val-desc-grid">'+
      '<section class="card"><h3>Qué vas a hacer</h3><p class="sub">Recorrerás un catálogo de 40 valores humanos organizados en 8 áreas de la vida:</p>'+
        '<ul class="val-area-chips">'+VALORES_AREAS.map(function(a){ return '<li>'+esc(a.label)+'</li>'; }).join('')+'</ul>'+
        '<p class="sub">Cada valor tiene una definición clara y ejemplos de cómo se nota en la vida real. También incluye las señales que indican que no lo estás aplicando.</p></section>'+
      '<section class="card"><h3>Cómo funciona</h3><p class="sub">Primero eliges qué valores son más importantes para ti. Después evalúas cada uno del 1 al 10 en cuatro aspectos:</p>'+
        '<dl class="val-dims">'+dims.map(function(d){ return '<div><dt>'+esc(d[0])+'</dt><dd>'+esc(d[1])+'</dd></div>'; }).join('')+'</dl>'+
        '<p class="sub">La clave está en responder con lo que has hecho, no con lo que te gustaría ser. Por eso te pediremos ejemplos reales del último mes.</p></section>'+
      '<section class="card"><h3>Qué obtienes</h3><ul class="val-list">'+
        ['Tu mapa personal de valores: los que vives con fuerza, los que declaras pero no aplicas y las tensiones entre ellos.','Las contradicciones más importantes entre lo que valoras y lo que haces.','Un plan de pequeñas acciones concretas para fortalecer hasta tres valores.','Un seguimiento mensual para ver tu evolución.'].map(function(t){ return '<li>'+esc(t)+'</li>'; }).join('')+'</ul></section>'+
      '<section class="card"><h3>Antes de empezar</h3><p class="sub">En esta actividad no hay valores mejores ni peores, ni respuestas correctas. Tú decides qué te importa; la app solo te ayuda a vivirlo con más coherencia. Tus respuestas son privadas.</p>'+
        '<ul class="val-list is-muted"><li>Es una herramienta para conocerte, no un diagnóstico ni un test científico validado.</li><li>No sirve para evaluar a otras personas ni para procesos de selección.</li><li>Si al hacerla sientes un malestar intenso, habla con un profesional.</li><li>Algunas respuestas, como las de Espiritualidad, Tradición o Compromiso social, pueden revelar creencias religiosas o ideas políticas. Antes de guardarlas te pediremos permiso.</li></ul></section>'+
    '</div>';
}

/* ---- Actividad ---- */
function valStepsHTML(){
  var ph = valPhase(), nAct = valActive().length, imp = valImpCount(), f = valFocus().length, ev = valEvalCount(), high = valHighCount();
  function st(n, title, txt, prog, state2){
    return '<li class="val-step is-'+state2+'"><span class="val-step-n" aria-hidden="true">'+(state2==="done" ? iconSVG('check',14) : n)+'</span>'+
      '<span class="val-step-t"><b>'+esc(title)+'</b><small>'+esc(txt)+'</small></span><span class="val-step-p">'+esc(prog)+'</span></li>';
  }
  return '<section class="card val-steps-card"><ol class="val-steps">'+
      st(1, "Importancia", "Cuánto quieres que cada valor guíe tu vida.", imp+' de '+nAct, ph>1 ? 'done' : 'now')+
      st(2, "Tu foco", "De 8 a 12 valores para mirarlos a fondo.", f ? f+' valores' : 'Por elegir', ph>2 ? 'done' : (ph===2 ? 'now' : 'next'))+
      st(3, "Cómo lo vives", "Señales, un ejemplo real y tres puntuaciones.", f ? ev+' de '+f : '—', ph>3 ? 'done' : (ph===3 ? 'now' : 'next'))+
    '</ol>'+
    '<div class="val-steps-foot"><span class="val-high'+(high>=7?' is-full':'')+'">'+iconSVG('star',13)+'<span>Con 9 o 10: <b>'+high+' de 7</b></span></span>'+
      '<span class="val-saved" aria-live="polite">'+iconSVG('check',13)+'<span>Guardado</span></span>'+
      (ph===4 ? '<button type="button" class="btn primary" data-diario-module-tab="mapa">'+iconSVG('chart',14)+'<span>Ver mi mapa</span></button>' : '')+
    '</div></section>';
}
function valConsentHTML(){
  var e = valE();
  if(e.consent) return '';
  return '<section class="card val-consent" role="region" aria-label="Permiso para respuestas sensibles">'+
    '<span class="val-consent-ic" aria-hidden="true">'+iconSVG('shield',20)+'</span>'+
    '<div><h3>Antes de empezar</h3><p>Algunas respuestas, como las de <b>Espiritualidad</b>, <b>Tradición</b> o <b>Compromiso social</b>, pueden revelar creencias religiosas o ideas políticas. Se guardan en tu cuenta, solo las ves tú y no se comparten con nadie.</p>'+
      '<div class="val-consent-act"><button type="button" class="btn primary" data-val-consent="si">Acepto y quiero responderlas</button><button type="button" class="btn" data-val-consent="no">Prefiero no responder esos valores</button></div></div>'+
  '</section>';
}
function valFocusPanelHTML(){
  if(!valImpDone()) return '';
  var e = valE(), focus = valFocus(), n = focus.length, open = !valFocusOk() || !e.focusAt || state.valFocusOpen;
  var list = valActive().slice().sort(function(a, b){ return (valImp(b.id)-valImp(a.id)) || (a.n-b.n); });
  if(!open){
    return '<section class="card val-focus is-closed"><div class="val-focus-head"><div><h3>Tu foco</h3><p class="sub">'+n+' valores: '+esc(valListJoin(focus.map(function(id){ return VAL_IDX[id].name; })))+'.</p></div>'+
      '<button type="button" class="btn" data-val-focus-open>'+iconSVG('edit',14)+'<span>Cambiar mi foco</span></button></div></section>';
  }
  return '<section class="card val-focus" id="val-focus"><div class="val-focus-head"><div><h3>Elige tu foco</h3>'+
      '<p class="sub">De 8 a 12 valores para mirar a fondo. Te sugerimos los que puntuaste con 8 o más; puedes añadir alguno que te dé curiosidad.</p></div>'+
      '<span class="val-focus-n'+(n>=8 && n<=12 ? ' is-ok' : '')+'" aria-live="polite">'+n+' de 8 a 12</span></div>'+
    '<div class="val-focus-chips" role="group" aria-label="Valores de tu foco">'+list.map(function(v){
      var on = focus.indexOf(v.id)>=0;
      return '<button type="button" class="val-fchip'+(on?' is-on':'')+'" data-val-focus="'+v.id+'" aria-pressed="'+on+'"><span>'+esc(v.name)+'</span><b>'+valImp(v.id)+'</b></button>';
    }).join('')+'</div>'+
    '<div class="val-focus-act"><button type="button" class="btn" data-val-focus-suggest>'+iconSVG('sparkles',14)+'<span>Usar la sugerencia</span></button>'+
      (valFocusOk() ? '<button type="button" class="btn primary" data-val-focus-done>'+iconSVG('check',14)+'<span>'+(e.focusAt ? 'Listo' : 'Listo, evaluar mi foco')+'</span></button>' : '')+'</div>'+
  '</section>';
}
function valScaleHTML(id, dim, val, opts){
  opts = opts || {};
  var D = VAL_DIMS[dim];
  return '<div class="val-scale" data-val-scale-wrap="'+id+':'+dim+'">'+
    '<div class="val-scale-q"><b>'+esc(opts.label || D.l)+'</b><span>'+esc(D.q)+'</span></div>'+
    '<div class="val-scale-row" role="radiogroup" aria-label="'+esc((opts.label || D.l)+': '+VAL_IDX[id].name)+'">'+[1,2,3,4,5,6,7,8,9,10].map(function(n){
      return '<button type="button" class="val-sc'+(val===n?' is-on':'')+'" role="radio" aria-checked="'+(val===n)+'" data-val-sc="'+id+':'+dim+':'+n+'" aria-label="'+n+': '+esc(D.a[n-1])+'">'+n+'</button>';
    }).join('')+
    (opts.nd ? '<button type="button" class="val-sc is-nd'+(val==="nd"?' is-on':'')+'" role="radio" aria-checked="'+(val==="nd")+'" data-val-sc="'+id+':'+dim+':nd">No tuve ocasión</button>' : '')+
    '</div>'+
    '<p class="val-anchor" aria-live="polite">'+(val>=1 ? '<b>'+val+'</b> '+esc(D.a[val-1]) : (val==="nd" ? 'Sin datos: este mes no hubo situaciones de presión.' : 'Elige un número del 1 al 10.'))+'</p>'+
    '<p class="val-sc-err" data-val-sc-err="'+id+':'+dim+'" role="alert"></p>'+
  '</div>';
}
function valContentHTML(v, compact){
  return '<div class="val-content">'+
    '<p class="val-oper"><b>Cómo se ve en la práctica:</b> '+valRich(v.operativa)+'</p>'+
    (compact ? '' : '<div class="val-ind-cols"><div><h5>'+iconSVG('check',13)+'Cómo se nota cuando lo vives</h5><ul>'+v.presencia.map(function(t){ return '<li>'+esc(t)+'</li>'; }).join('')+'</ul></div>'+
      '<div><h5>'+iconSVG('alert',13)+'Señales de que no lo estás aplicando</h5><ul>'+v.ausencia.map(function(t){ return '<li>'+esc(t)+'</li>'; }).join('')+'</ul></div></div>')+
    '<dl class="val-ex"><div><dt>Ejemplo cotidiano</dt><dd>'+valRich(valCap(v.ejemplo))+'</dd></div><div><dt>Ejemplo de contradicción</dt><dd>'+valRich(valCap(v.contradiccion))+'</dd></div><div><dt>No es lo mismo que…</dt><dd>'+valRich(valCap(v.diferencia))+'</dd></div></dl>'+
    (compact ? '' : '<p class="val-q">'+iconSVG('help',14)+'<span>'+esc(v.pregunta)+'</span></p>')+
  '</div>';
}
function valEvalFormHTML(v){
  var ev = valEv(v.id), pres = ev.pres || [], aus = ev.aus || [], prev = (valE().prev||{})[v.id], a = valA(ev), i = valImp(v.id);
  return '<div class="val-eval" data-val-eval="'+v.id+'">'+
    '<p class="val-eval-lead">'+iconSVG('calendar',14)+'<span>Piensa en <b>los últimos 30 días</b>. Primero recuerda lo que hiciste; después puntúa.</span></p>'+
    (prev ? '<p class="val-prev">El mes pasado: coherencia '+prev.c+', consistencia '+prev.f+', bajo presión '+(prev.p==="nd" ? 'sin datos' : prev.p)+'.</p>' : '')+
    '<div class="val-ind-cols is-check">'+
      '<fieldset><legend>'+iconSVG('check',13)+'Lo que has hecho</legend>'+v.presencia.map(function(t, k){
        return '<label class="val-chk"><input type="checkbox" data-val-ind="'+v.id+':pres:'+k+'"'+(pres.indexOf(k)>=0?' checked':'')+'><span>'+esc(t)+'</span></label>';
      }).join('')+'</fieldset>'+
      '<fieldset><legend>'+iconSVG('alert',13)+'Lo que te ha pasado</legend>'+v.ausencia.map(function(t, k){
        return '<label class="val-chk"><input type="checkbox" data-val-ind="'+v.id+':aus:'+k+'"'+(aus.indexOf(k)>=0?' checked':'')+'><span>'+esc(t)+'</span></label>';
      }).join('')+'</fieldset>'+
    '</div>'+
    '<label class="val-field"><span>Un ejemplo real de este mes</span><textarea rows="3" data-val-text="'+v.id+':ejemplo" placeholder="Qué pasó, cuándo y qué hiciste.">'+esc(ev.ejemplo||'')+'</textarea>'+
      '<small class="val-field-h" data-val-ex-h="'+v.id+'">'+(valNeedsExample(ev) ? '<b class="val-warn">Para puntuar 7 o más necesitas un ejemplo real.</b>' : 'Obligatorio si alguna puntuación es de 7 o más.')+'</small></label>'+
    valScaleHTML(v.id, "c", ev.c)+valScaleHTML(v.id, "f", ev.f)+valScaleHTML(v.id, "p", ev.p, {nd:true})+
    '<label class="val-field"><span>'+esc(v.pregunta)+' <i>Opcional</i></span><textarea rows="2" data-val-text="'+v.id+':resp">'+esc(ev.resp||'')+'</textarea></label>'+
    '<div class="val-result" data-val-result="'+v.id+'">'+valResultHTML(v.id)+'</div>'+
    '<details class="val-more"><summary>Ejemplos y diferencias</summary>'+valContentHTML(v, true)+'</details>'+
  '</div>';
}
function valResultHTML(id){
  var ev = valEv(id), a = valA(ev), i = valImp(id);
  if(a==null) return '<span class="val-res-wait">Cuando tengas las tres puntuaciones verás tu aplicación real y tu brecha.</span>';
  var b = i-a, tag = b>=3 ? '<span class="val-tag is-gap">'+iconSVG('alert',12)+'Contradicción relevante</span>' : (b<=1 ? '<span class="val-tag is-ok">'+iconSVG('check',12)+'Lo vives</span>' : '');
  return '<div><small>Aplicación real</small><b>'+valNum(a)+'</b></div><div><small>Importancia</small><b>'+i+'</b></div><div><small>Brecha</small><b>'+valSigned(b)+'</b></div>'+tag+
    (valNeedsExample(ev) ? '<p class="val-warn">Falta el ejemplo real para contar esta evaluación.</p>' : '');
}
function valItemHTML(v){
  var e = valE(), i = valImp(v.id), focus = valFocus().indexOf(v.id)>=0, ph = valPhase(), open = !!(state.valOpen||{})[v.id];
  var excluded = valExcluded(v.id), done = focus && valEvalDone(v.id), ask = VAL_SENSITIVE.indexOf(v.id)>=0 && !e.consent;
  var badges = (excluded ? '<span class="val-badge is-off">No lo respondes</span>' : '')+
    (i ? '<span class="val-badge" title="Importancia">'+i+'</span>' : '')+
    (focus ? '<span class="val-badge is-focus">Foco</span>' : '')+
    (done ? '<span class="val-done" title="Evaluado" aria-label="Evaluado">'+iconSVG('check',12)+'</span>' : '');
  var body;
  if(ask){
    body = '<p class="val-concept">'+valRich(valCap(v.concepto))+'</p><div class="val-ask"><p>'+iconSVG('shield',14)+'<span>Tus respuestas sobre este valor pueden revelar creencias religiosas o ideas políticas. Se guardan en tu cuenta y solo las ves tú.</span></p>'+
      '<div class="val-consent-act"><button type="button" class="btn primary" data-val-consent="si">Acepto y quiero responder</button><button type="button" class="btn" data-val-consent="no">Prefiero no responder</button></div></div>';
  } else if(excluded){
    body = '<p class="val-concept">'+valRich(valCap(v.concepto))+'</p><p class="sub">Decidiste no responder los valores que pueden revelar creencias religiosas o ideas políticas. <button type="button" class="btn ghost" data-val-consent="si">Quiero responderlos</button></p>';
  } else {
    body = '<p class="val-concept">'+valRich(valCap(v.concepto))+'</p>'+
      valScaleHTML(v.id, "i", i || null, {label:"Importancia"})+
      (focus && ph>=3 ? valEvalFormHTML(v) :
        ((ph===1 ? '<p class="val-hint">'+iconSVG('info',13)+'<span>Te recomendamos puntuar la importancia antes de leer las señales: así lo que haces no cambia lo que valoras.</span></p>' : '')+
        '<details class="val-more"'+((state.valMoreOpen||{})[v.id] ? ' open' : '')+' data-val-more="'+v.id+'"><summary>Cómo se nota, señales y ejemplos</summary>'+valContentHTML(v)+'</details>'+
        (ph>=3 && !focus && valFocus().length<12 ? '<button type="button" class="btn ghost val-add-focus" data-val-focus="'+v.id+'">'+iconSVG('plus',13)+'<span>Añadir a mi foco</span></button>' : '')));
  }
  return '<details class="val-item'+(focus?' is-focus':'')+(done?' is-done':'')+'" data-val-item="'+v.id+'"'+(open?' open':'')+'>'+
    '<summary><span class="val-item-n">'+v.n+'</span><span class="val-item-name">'+esc(v.name)+'</span><span class="val-item-badges">'+badges+'</span>'+
      '<span class="val-item-chev" aria-hidden="true">'+iconSVG('chevronDown',16)+'</span></summary>'+
    '<div class="val-item-body">'+body+'</div></details>';
}
function valAreaProgress(a){
  var ids = a.values.filter(function(id){ return !valExcluded(id); }), ph = valPhase();
  if(ph>=3){ var f = ids.filter(function(id){ return valFocus().indexOf(id)>=0; }); return f.length ? {txt:f.filter(valEvalDone).length+'/'+f.length+' foco', done:f.every(valEvalDone)} : {txt:'—', done:false, none:true}; }
  var n = ids.filter(function(id){ return valImp(id); }).length;
  return {txt:n+'/'+ids.length, done:n===ids.length};
}
function valActividadHTML(){
  var cur = VAL_AREA_IDX[state.valArea] ? state.valArea : VALORES_AREAS[0].id, area = VAL_AREA_IDX[cur];
  var nav = '<nav class="val-nav" aria-label="Áreas de valores"><ul>'+VALORES_AREAS.map(function(a){
    var p = valAreaProgress(a), on = a.id===cur;
    return '<li><button type="button" class="val-nav-b'+(on?' is-on':'')+(p.done?' is-done':'')+'" data-val-area="'+a.id+'"'+(on?' aria-current="true"':'')+'>'+
      '<span class="val-nav-l">'+esc(a.label)+'</span><span class="val-nav-p">'+(p.done ? iconSVG('check',12) : '')+esc(p.txt)+'</span>'+
      '<span class="val-nav-go" aria-hidden="true">'+iconSVG('chevronRight',16)+'</span></button></li>';
  }).join('')+'</ul></nav>';
  var detail = '<section class="val-area" aria-labelledby="val-area-t">'+
    '<button type="button" class="val-back" data-val-back>'+iconSVG('chevronLeft',16)+'<span>Áreas</span></button>'+
    '<header class="val-area-head"><h2 id="val-area-t">'+esc(area.label)+'</h2><p class="sub">'+esc(area.desc)+'</p></header>'+
    '<div class="val-items">'+area.values.map(function(id){ return valItemHTML(VAL_IDX[id]); }).join('')+'</div>'+
    valAreaNextHTML(cur)+
  '</section>';
  return valStepsHTML()+valConsentHTML()+valFocusPanelHTML()+
    '<div class="val-browser'+(state.valDetail ? ' is-detail' : '')+'" id="val-browser">'+nav+detail+'</div>';
}
function valAreaNextHTML(cur){
  var i = VALORES_AREAS.map(function(a){ return a.id; }).indexOf(cur), nx = VALORES_AREAS[i+1];
  return nx ? '<button type="button" class="val-next-area" data-val-area="'+nx.id+'"><span>Siguiente área</span><b>'+esc(nx.label)+'</b>'+iconSVG('chevronRight',16)+'</button>' : '';
}

/* ---- Mi mapa (David, 2026-11-22): solo una gráfica con lo hecho en el Registro ----
   Cada valor puntuado: barra clara = importancia (fase 1); barra oscura = aplicación real, si ya lo evaluaste (fase 3).
   Funciona con el Registro a medias: antes el mapa no aparecía hasta terminar las cuatro partes. */
function vdMapaChartHTML(){
  var ids = valActive().map(function(v){ return v.id; }).filter(function(id){ return valImp(id); });
  if(!ids.length){
    return '<section class="card val-empty">'+iconSVG('compass',30)+'<h3>Tu mapa aparece cuando empieces el Registro</h3><p class="sub">Puntúa en el Registro cuánto te importa cada valor y aquí verás la gráfica.</p>'+
      '<button type="button" class="btn primary" data-diario-module-tab="actividad">'+iconSVG('play',14)+'<span>Ir al Registro</span></button></section>';
  }
  ids.sort(function(x, y){ var ax = valAOf(x)!=null ? 1 : 0, ay = valAOf(y)!=null ? 1 : 0; return (ay-ax) || (valImp(y)-valImp(x)) || (VAL_IDX[x].n-VAL_IDX[y].n); });
  var nEv = ids.filter(function(id){ return valAOf(id)!=null; }).length;
  return '<section class="card vd-chart"><h3>Mi mapa</h3>'+
    '<p class="sub">'+ids.length+(ids.length===1?' valor puntuado':' valores puntuados')+' en el Registro'+(nEv ? ' · '+nEv+' con aplicación real' : '')+'.</p>'+
    '<div class="vd-ch-legend" aria-hidden="true"><span><i class="is-i"></i>Importancia</span><span><i class="is-a"></i>Lo que vives</span></div>'+
    '<div class="vd-ch-axis" aria-hidden="true"><span></span><div>'+[0,2,4,6,8,10].map(function(n){ return '<em style="left:'+(n*10)+'%">'+n+'</em>'; }).join('')+'</div><span></span></div>'+
    ids.map(function(id){
      var i = valImp(id), a = valAOf(id), name = VAL_IDX[id].name;
      return '<div class="vd-ch-row" role="img" aria-label="'+esc(name+': importancia '+i+(a!=null ? ', aplicación real '+valNum(a) : ''))+'">'+
        '<span class="vd-ch-n">'+esc(name)+'</span>'+
        '<span class="vd-ch-bars"><i class="is-i" style="width:'+(i*10)+'%"></i>'+(a!=null ? '<i class="is-a" style="width:'+(a*10).toFixed(1)+'%"></i>' : '')+'</span>'+
        '<b class="vd-ch-v">'+i+(a!=null ? ' · '+valNum(a) : '')+'</b>'+
      '</div>';
    }).join('')+
  '</section>';
}
function valDumbbellHTML(ids){
  var rows = ids.slice().sort(function(x, y){ return (valBOf(y)-valBOf(x)) || (valImp(y)-valImp(x)); });
  function x(v){ return ((v-1)/9*100).toFixed(2)+'%'; }
  return '<div class="val-db" role="group" aria-label="Importancia frente a aplicación real por valor">'+
    '<div class="val-db-legend" aria-hidden="true"><span><i class="is-i"></i>Importancia: lo que valoras</span><span><i class="is-a"></i>Aplicación real: lo que vives</span></div>'+
    '<div class="val-db-axis" aria-hidden="true"><span></span><div>'+[1,4,7,10].map(function(n){ return '<em style="left:'+x(n)+'">'+n+'</em>'; }).join('')+'</div><span class="val-db-gh">Brecha</span></div>'+
    rows.map(function(id){
      var i = valImp(id), a = valAOf(id), b = i-a, lo = Math.min(i, a), hi = Math.max(i, a), name = VAL_IDX[id].name;
      var tip = name+': importancia '+i+', aplicación real '+valNum(a)+', brecha '+valNum(b);
      return '<div class="val-db-row" tabindex="0" data-val-tip="'+esc(tip)+'" aria-label="'+esc(tip)+'">'+
        '<span class="val-db-name">'+esc(name)+'</span>'+
        '<span class="val-db-track"><span class="val-db-grid"></span>'+
          '<span class="val-db-link" style="left:'+x(lo)+';right:calc(100% - '+x(hi)+')"></span>'+
          '<span class="val-db-dot is-i" style="left:'+x(i)+'"></span><span class="val-db-dot is-a" style="left:'+x(a)+'"></span></span>'+
        '<span class="val-db-gap'+(b>=3?' is-gap':'')+'">'+(b>=3 ? iconSVG('alert',12) : '')+valSigned(b)+'</span>'+
      '</div>';
    }).join('')+
  '</div>';
}
function valTableHTML(ids){
  return '<details class="val-table-wrap"><summary>Ver los números</summary><div class="val-table-scroll"><table class="val-table"><thead><tr><th scope="col">Valor</th><th scope="col">Importancia</th><th scope="col">Coherencia</th><th scope="col">Consistencia</th><th scope="col">Bajo presión</th><th scope="col">Aplicación</th><th scope="col">Brecha</th></tr></thead><tbody>'+
    ids.map(function(id){ var ev = valEv(id); return '<tr><th scope="row">'+esc(VAL_IDX[id].name)+'</th><td>'+valImp(id)+'</td><td>'+ev.c+'</td><td>'+ev.f+'</td><td>'+(ev.p==="nd" ? 'sin datos' : ev.p)+'</td><td>'+valNum(valAOf(id))+'</td><td>'+valNum(valBOf(id))+'</td></tr>'; }).join('')+
  '</tbody></table></div></details>';
}
function valMapaHTML(){
  var ids = valFocus().filter(valEvalDone);
  if(!ids.length){
    return '<section class="card val-empty">'+iconSVG('compass',30)+'<h3>Tu mapa aparece cuando evalúes tu foco</h3><p class="sub">Puntúa la importancia de los 40 valores, elige de 8 a 12 para mirar a fondo y evalúa cómo los vives.</p>'+
      '<button type="button" class="btn primary" data-diario-module-tab="actividad">'+iconSVG('play',14)+'<span>Ir a la actividad</span></button></section>';
  }
  var e = valE(), by = {fortaleza:[], contradiccion:[], norma:[], noprioritario:[], camino:[]};
  ids.forEach(function(id){ by[valPattern(id)].push(id); });
  /* Las contradicciones, de mayor a menor brecha; el resto, por importancia */
  by.contradiccion.sort(function(x, y){ return valBOf(y)-valBOf(x); });
  ["fortaleza","camino","norma","noprioritario"].forEach(function(k){ by[k].sort(function(x, y){ return (valImp(y)-valImp(x)) || (VAL_IDX[x].n-VAL_IDX[y].n); }); });
  var calm = ids.filter(valCalm), avgA = ids.reduce(function(s, id){ return s+valAOf(id); }, 0)/ids.length;
  var allLow = ids.every(function(id){ var ev = valEv(id); return ev.c<=3 && ev.f<=3 && (ev.p==="nd" || ev.p<=3); });
  var tens = VAL_TENSIONS.filter(function(t){ return valImp(t[0])>=8 && valImp(t[1])>=8 && !valExcluded(t[0]) && !valExcluded(t[1]); });
  var partial = valEvalCount()<valFocus().length;
  function names(list){ return list.map(function(id){ return VAL_IDX[id].name; }); }
  var html = '<section class="card val-map-head"><div><h2>Tu mapa de valores</h2><p class="sub">'+(partial ? 'Con los '+ids.length+' valores que ya evaluaste. ' : '')+'La distancia entre lo que dices valorar y lo que haces este mes.</p></div>'+
    '<div class="val-kpis"><div><b>'+ids.length+'</b><span>valores evaluados</span></div><div><b>'+valNum(avgA)+'</b><span>aplicación media</span></div><div><b>'+by.contradiccion.length+'</b><span>'+(by.contradiccion.length===1?'contradicción':'contradicciones')+'</span></div><div><b>'+by.fortaleza.length+'</b><span>'+(by.fortaleza.length===1?'fortaleza':'fortalezas')+'</span></div></div></section>';
  if(allLow) html += '<p class="card val-notice">'+iconSVG('heart',16)+'<span>Todas tus puntuaciones son muy bajas. Recuerda que esto sirve para orientarte, no para juzgarte. Si te cuesta, empieza por un solo valor.</span></p>';
  html += '<section class="card val-chart-card"><h3>Lo que valoras y lo que vives</h3>'+valDumbbellHTML(ids)+valTableHTML(ids)+'</section>';
  function group(key, title, txt, icon, list, extra){
    if(!list.length) return '';
    return '<section class="card val-group is-'+key+'"><header><span class="val-group-ic" aria-hidden="true">'+iconSVG(icon,16)+'</span><div><h3>'+esc(title)+'</h3><p class="sub">'+esc(txt)+'</p></div></header>'+
      '<ul class="val-group-list">'+list.map(function(id){ return '<li>'+(extra ? extra(id) : '<b>'+esc(VAL_IDX[id].name)+'</b><span>Importancia '+valImp(id)+' · aplicación '+valNum(valAOf(id))+'</span>')+'</li>'; }).join('')+'</ul></section>';
  }
  html += '<div class="val-groups">';
  html += group("contradiccion", "Lo declaras, pero no lo vives", "Te importa mucho y este mes lo aplicaste bastante menos. Es lo primero que te proponemos fortalecer.", "alert", by.contradiccion, function(id){
    var v = VAL_IDX[id], ev = valEv(id), marks = (ev.aus||[]).map(function(k){ return valLowerFirst(v.ausencia[k]); });
    return '<b>'+esc(v.name)+' <span class="val-chip-b">brecha '+valNum(valBOf(id))+'</span></b>'+
      '<span>'+esc('Dices que «'+v.name+'» es '+valImpPhrase(valImp(id))+' ('+valImp(id)+').')+(marks.length ? ' '+esc('Este mes marcaste: «'+valListJoin(marks)+'».') : '')+'</span>'+
      '<small>'+valRich('Ejemplo del catálogo: '+v.contradiccion)+'</small>'+
      '<span class="val-row-act">'+(e.accepted[id] ? '<span class="val-tag">'+iconSVG('check',12)+'La asumes por ahora</span>' : '<button type="button" class="btn ghost" data-val-accept="'+id+'">Lo asumo por ahora</button>')+'<button type="button" class="btn ghost" data-val-reimp="'+id+'">Revisar su importancia</button></span>';
  });
  html += group("fortaleza", "Lo vives con fuerza", "Te importa y lo aplicas. Puedes apoyarte en estos valores para fortalecer otros.", "check", by.fortaleza);
  html += group("camino", "En camino", "Te importan y los aplicas a medias: la brecha es pequeña o moderada.", "activity", by.camino);
  html += group("norma", "Lo haces, pero no por convicción", "Lo aplicas mucho aunque no te parece importante. ¿Quieres mantenerlo o es algo que te impusieron?", "help", by.norma);
  html += group("tranquilos", "Valores de tiempos tranquilos", "Los vives con coherencia y constancia, pero ceden cuando cuesta. Practícalos en situaciones de poco coste y ve subiendo.", "shield", calm);
  html += group("noprioritario", "No son prioridad para ti", "Ni te importan mucho ni los aplicas. Es una elección legítima: no te recomendamos nada.", "leaf", by.noprioritario);
  html += '</div>';
  if(tens.length){
    html += '<section class="card val-tens"><h3>Tensiones entre tus valores</h3><p class="sub">Estos valores importantes para ti tiran en direcciones opuestas. No hay que corregirlo: se trata de decidir qué valor manda en cada ámbito (trabajo, casa, amigos…).</p><ul>'+
      tens.map(function(t){ return '<li><b>'+esc(VAL_IDX[t[0]].name)+'</b> ('+valImp(t[0])+') <span aria-hidden="true">↔</span><span class="tv-sr"> y </span> <b>'+esc(VAL_IDX[t[1]].name)+'</b> ('+valImp(t[1])+')</li>'; }).join('')+'</ul></section>';
  }
  var acc = Object.keys(e.accepted).filter(function(id){ return e.accepted[id] && VAL_IDX[id]; });
  if(acc.length) html += '<p class="val-accepted">'+iconSVG('info',13)+'<span>Brechas que asumes por ahora: '+esc(valListJoin(names(acc)))+'. </span><button type="button" class="btn ghost" data-val-unaccept>Volver a tenerlas en cuenta</button></p>';
  html += '<p class="val-fine">'+iconSVG('info',13)+'<span>Es una herramienta para conocerte, no un diagnóstico. Si al hacerla sientes un malestar intenso, habla con un profesional.</span></p>';
  return html;
}

