/* ---------- Lista de pilares (pestaña Lecciones) ---------- */
function tvProgPilaresListHTML(cfg){
  var total = cfg.lessonsFlat.length;
  var completos = 0;
  var rows = cfg.lessonsFlat.map(function(l, i){
    var n = l.tareas.length;
    var done = lpTasksDoneFor(cfg, l.id, n).filter(Boolean).length;
    var complete = n>0 && done===n;
    if(complete) completos++;
    var num = l.pilar || (i+1);
    return '<button type="button" class="lp2-pilar-row'+(complete?' done':'')+'" data-lp-open="'+esc(l.id)+'">'+
      '<span class="lesson-thumb'+(complete?' done':'')+'">'+(complete?iconSVG('check',16):num)+'</span>'+
      '<span class="lp2-pilar-text">'+
        '<span class="lp2-pilar-eyebrow">Pilar '+num+'</span>'+
        '<span class="lp2-pilar-title">'+esc(l.title)+'</span>'+
        (tvProgSubline(l) ? '<span class="lp2-pilar-sub">'+esc(tvProgSubline(l))+'</span>' : '')+
      '</span>'+
      '<span class="lp2-pilar-count'+(done>0&&!complete?' started':'')+'" title="'+done+' de '+n+' tareas">'+done+'/'+n+'</span>'+
      iconSVG('chevronRight',16)+
    '</button>';
  }).join('');
  var pct = total ? Math.round(completos/total*100) : 0;
  return '<div class="card lp2-pilares">'+
    '<div class="lp2-pilares-head">'+
      '<div><div class="lp2-eyebrow">Tu recorrido</div>'+
      '<div class="lp2-pilares-sum">'+completos+' de '+total+' pilares completados</div></div>'+
      '<div class="lp2-progress-bar" aria-hidden="true"><span style="width:'+pct+'%"></span></div>'+
    '</div>'+
    rows+
  '</div>';
}

/* ---------- Lección (pilar) ---------- */
function tvProgConceptHTML(c, ci){
  var otros = (c.otros || []).map(function(o){
    return '<div class="lp2-field"><div class="lp2-field-label">'+esc(o.k)+'</div><p>'+esc(o.x)+'</p></div>';
  }).join('');
  return '<article class="card lesson-card lp2-concept">'+
    '<header class="lp2-concept-head">'+
      '<span class="concepto-num">'+(ci+1)+'</span>'+
      '<div class="lp2-concept-headtext">'+
        '<h3 class="lp2-concept-title">'+esc(c.titulo)+'</h3>'+
        tvProgTagHTML(c.etiqueta, c.fam)+
      '</div>'+
    '</header>'+
    '<div class="lp2-concept-body">'+
      '<div class="lp2-concept-main">'+
        (c.explicacion ? '<p class="lp2-concept-text">'+esc(c.explicacion)+'</p>' : '')+
        (c.aplicacion ? '<div class="lp2-field"><div class="lp2-field-label">'+iconSVG('target',13)+'<span>Aplicación</span></div><p>'+esc(c.aplicacion)+'</p></div>' : '')+
        otros+
      '</div>'+
      '<div class="lp2-concept-side">'+
        (c.ejemplo ? '<div class="lp2-field lp2-ejemplo"><div class="lp2-field-label">'+iconSVG('message',13)+'<span>Ejemplo</span></div><p>'+esc(c.ejemplo)+'</p></div>' : '')+
        (c.idea ? '<div class="lp2-idea"><div class="lp2-field-label">'+iconSVG('sparkles',13)+'<span>Idea clave</span></div><p>'+esc(c.idea)+'</p></div>' : '')+
      '</div>'+
    '</div>'+
  '</article>';
}
function tvProgPlaceholder(info){
  var t = (info && info.tipo) || "";
  if(/^Compromiso/i.test(t)) return "Escribe tu compromiso en primera persona...";
  if(/^Ejercicio/i.test(t)) return "Anota aquí tu registro del ejercicio...";
  if(/^Reflexi/i.test(t)) return "Escribe tu reflexión...";
  return "Escribe tu respuesta...";
}
function tvProgTaskHTML(cfg, lesson, i, info, done, answer){
  info = info || {texto: lesson.tareas[i]};
  var isMC = !!(info.opciones && info.opciones.length);
  var ayudaBusy = !!state.lpAyudaBusy[lpAyudaKey(cfg.progressKey, lesson.id, i)];
  var head = '<div class="lesson-task-row">'+
    '<button type="button" class="lesson-task-head" data-lp-task="'+i+'" aria-pressed="'+(done?'true':'false')+'" title="'+(done?'Marcar como pendiente':'Marcar como hecha')+'">'+
      '<span class="lesson-task-check">'+(done?iconSVG('check',12):'')+'</span>'+
      '<span class="lp2-task-type">'+(i+1)+' · '+esc(info.tipo || "Tarea")+'</span>'+
    '</button>'+
    (!isMC ? '<button type="button" class="btn ghost lesson-task-ayuda-btn" data-lp-ayuda="'+i+'"'+(ayudaBusy?' disabled':'')+' title="Autocompletar con información de tu app">'+
      (ayudaBusy?'<span class="spinner sm"></span>':iconSVG('sparkles',13))+'<span>Ayuda</span></button>' : '')+
  '</div>';
  var q = '<p class="lp2-task-q">'+esc(info.texto || lesson.tareas[i] || "")+'</p>';
  var body;
  if(isMC){
    var sel = answer ? TV_PROG_LETTERS.indexOf(String(answer).charAt(0).toUpperCase()) : -1;
    var hasKey = typeof info.correcta === "number";
    var correct = hasKey && sel === info.correcta;
    var revealed = correct || !!(state.lp2McReveal || {})[tvProgMcKey(cfg, lesson.id, i)];
    body = '<div class="lp2-mc" role="radiogroup" aria-label="Opciones">'+info.opciones.map(function(o, oi){
        var cls = 'lp2-mc-opt';
        if(oi===sel) cls += (correct || !hasKey) ? ' is-correct' : ' is-wrong';
        else if(revealed && hasKey && oi===info.correcta) cls += ' is-answer';
        return '<button type="button" class="'+cls+'" role="radio" aria-checked="'+(oi===sel?'true':'false')+'" data-lp2-mc="'+i+'|'+oi+'">'+
          '<span class="lp2-mc-letter">'+TV_PROG_LETTERS.charAt(oi)+'</span><span class="lp2-mc-text">'+esc(o)+'</span></button>';
      }).join('')+'</div>';
    if(sel>=0 && hasKey){
      if(correct) body += '<div class="lp2-feedback is-ok" role="status">'+iconSVG('check',14)+'<div><strong>¡Correcto!</strong> '+esc(info.explicacion || "")+'</div></div>';
      else if(revealed) body += '<div class="lp2-feedback is-info" role="status">'+iconSVG('info',14)+'<div><strong>La respuesta correcta es la '+TV_PROG_LETTERS.charAt(info.correcta)+'.</strong> '+esc(info.explicacion || "")+'</div></div>';
      else body += '<div class="lp2-feedback is-no" role="status">'+iconSVG('info',14)+'<div><strong>No es esa.</strong> Repasa los conceptos y vuelve a intentarlo. <button type="button" class="lp2-link" data-lp2-reveal="'+i+'">Ver la respuesta</button></div></div>';
    }
  } else {
    body = (info.respuesta ? '<div class="lp2-task-meta">'+esc(info.respuesta)+'</div>' : '')+
      (info.criterio ? '<div class="lp2-criterio">'+iconSVG('flag',13)+'<div><strong>Criterio de cumplimiento:</strong> '+esc(info.criterio)+'</div></div>' : '')+
      (info.herramienta && tvProgHasBiblioteca(cfg) ? '<button type="button" class="lp2-link lp2-tool-link" data-lp2-tool="'+info.herramienta.join('|')+'">'+iconSVG('book',13)+'<span>Ver esta herramienta en la Biblioteca</span></button>' : '')+
      '<textarea class="lesson-task-answer" data-lp-answer="'+i+'" placeholder="'+esc(tvProgPlaceholder(info))+'" aria-label="Tu respuesta a la tarea '+(i+1)+'">'+esc(answer || "")+'</textarea>';
  }
  return '<div class="lesson-task lp2-task'+(done?' done':'')+(isMC?' is-mc':'')+'">'+head+q+body+'</div>';
}
function lpLeccionDetailHTMLv2(cfg, lesson){
  var infos = lesson.tareasInfo || [];
  var taskCount = lesson.tareas.length;
  var tasksDone = lpTasksDoneFor(cfg, lesson.id, taskCount);
  var answers = lpAnswersFor(cfg, lesson.id, taskCount);
  var doneCount = tasksDone.filter(Boolean).length;
  var idx = cfg.lessonsFlat.findIndex(function(l){ return l.id===lesson.id; });
  var prev = idx>0 ? cfg.lessonsFlat[idx-1] : null;
  var next = idx<cfg.lessonsFlat.length-1 ? cfg.lessonsFlat[idx+1] : null;
  var pct = taskCount ? Math.round(doneCount/taskCount*100) : 0;
  var head = '<div class="card lesson-card lp2-head">'+
    '<div class="lp2-eyebrow">Pilar '+(lesson.pilar || idx+1)+' de '+cfg.lessonsFlat.length+'</div>'+
    '<h2 class="lp2-title">'+esc(lesson.title)+'</h2>'+
    (lesson.subtitulo ? '<p class="lp2-sub">'+esc(lesson.subtitulo)+'</p>' : '')+
    (lesson.intro ? '<div class="lp2-intro">'+tvProgParas(lesson.intro)+'</div>' : '')+
    '<div class="lp2-progress"><div class="lp2-progress-bar" aria-hidden="true"><span style="width:'+pct+'%"></span></div>'+
      '<span class="lp2-progress-label">'+doneCount+' de '+taskCount+' tareas</span></div>'+
  '</div>';
  var conceptos = (lesson.conceptosInfo || []).length ?
    '<div class="lp2-block-title">'+iconSVG('book',14)+'<span>¿Qué vamos a aprender?</span></div>'+
    lesson.conceptosInfo.map(function(c, ci){ return tvProgConceptHTML(c, ci); }).join('') : '';
  var tareas = '<div class="lp2-block-title">'+iconSVG('edit',14)+'<span>Tareas · '+doneCount+' de '+taskCount+' completadas</span></div>'+
    '<div class="card lesson-card lp2-tasks"><div class="lp2-task-list">'+
      lesson.tareas.map(function(t, i){ return tvProgTaskHTML(cfg, lesson, i, infos[i], tasksDone[i], answers[i]); }).join('')+
    '</div></div>';
  var navRow = '<div class="row between lesson-nav-row">'+
    (prev ? '<button type="button" class="btn ghost" data-lp-nav="'+esc(prev.id)+'">'+iconSVG('chevronLeft',14)+'<span>Anterior</span></button>' : '<span></span>')+
    '<button type="button" class="btn primary" data-lp-complete="'+esc(lesson.id)+'" data-lp-task-count="'+taskCount+'">'+(doneCount===taskCount?'✓ Completado':'Marcar como completado')+'</button>'+
    (next ? '<button type="button" class="btn ghost" data-lp-nav="'+esc(next.id)+'"><span>Siguiente</span>'+iconSVG('chevronRight',14)+'</button>' : '<span></span>')+
  '</div>';
  return '<div class="lesson-detail lp2-detail">'+
    '<button type="button" class="btn ghost" data-lp-back style="margin-bottom:14px;">'+iconSVG('chevronLeft',14)+'<span>Volver a lecciones</span></button>'+
    head + conceptos + tareas + navRow +
  '</div>';
}
// Opción múltiple, "ver la respuesta" y enlace a la herramienta — se llama desde wireLessonProgram.
function tvProgWireLesson(cfg, renderFn){
  $all('[data-lp2-mc]').forEach(function(btn){
    btn.addEventListener('click', function(){
      var lesson = cfg.lessonsFlat.find(function(l){ return l.id===state[cfg.activeLessonKey]; });
      if(!lesson) return;
      var parts = btn.getAttribute('data-lp2-mc').split('|');
      var i = parseInt(parts[0],10), oi = parseInt(parts[1],10);
      var info = (lesson.tareasInfo || [])[i] || {};
      lpSaveAnswer(cfg, lesson.id, i, TV_PROG_LETTERS.charAt(oi));
      if(typeof info.correcta==="number" && oi===info.correcta){
        var td = lpTasksDoneFor(cfg, lesson.id, lesson.tareas.length);
        if(!td[i]){ td[i] = true; lpSaveTasksDone(cfg, lesson.id, td); }
      }
      renderFn(cfg);
    });
  });
  $all('[data-lp2-reveal]').forEach(function(btn){
    btn.addEventListener('click', function(){
      var map = state.lp2McReveal || (state.lp2McReveal = {});
      map[tvProgMcKey(cfg, state[cfg.activeLessonKey], btn.getAttribute('data-lp2-reveal'))] = true;
      renderFn(cfg);
    });
  });
  $all('[data-lp2-tool]').forEach(function(btn){
    btn.addEventListener('click', function(){
      var parts = btn.getAttribute('data-lp2-tool').split('|');
      var sec = parseInt(parts[0],10), blk = parseInt(parts[1],10);
      state[cfg.bibSecKey] = sec;
      var key = cfg.bibSecKey+"|"+sec+"|"+blk;
      tvProgOpenMap()[key] = true;
      state.lp2ScrollTo = key;
      // la lección activa se conserva: al volver a "Lecciones" sigue abierta donde estaba
      state[cfg.subtabKey] = "biblioteca";
      renderFn(cfg);
    });
  });
}

/* ---------- Descripción ---------- */
function tvProgDescripcionHTML(cfg){
  var p = cfg.programa;
  if(!p) return '';
  var n = cfg.lessonsFlat.length;
  var tareasPorPilar = (cfg.lessonsFlat[0] && cfg.lessonsFlat[0].tareas.length) || 5;
  var conceptosPorPilar = (cfg.lessonsFlat[0] && cfg.lessonsFlat[0].conceptos.length) || 2;
  var chips = (p.resumen || []).filter(function(r){ return !/^Programa educativo$/i.test(r) && !/^\d+\s+(pilares|lecciones)$/i.test(r); });
  var html = '<div class="card lp2-desc-hero">'+
    '<div class="lp2-eyebrow">Programa educativo</div>'+
    '<h2 class="lp2-desc-title">'+esc(p.titulo)+'</h2>'+
    (p.lema ? '<p class="lp2-desc-lema">'+esc(p.lema)+'</p>' : '')+
    '<div class="lp2-desc-stats">'+
      stat(n+" pilares","Una lección por pilar")+stat(conceptosPorPilar+" conceptos","Por pilar")+stat(tareasPorPilar+" tareas","Por pilar")+
    '</div>'+
    (chips.length ? '<div class="lp2-chips">'+chips.map(function(c){ return '<span class="lp2-chip">'+esc(c)+'</span>'; }).join('')+'</div>' : '')+
  '</div>';
  if(p.objetivo) html += '<div class="card"><h2>Objetivo general</h2>'+tvProgParas(p.objetivo, "sub")+'</div>';
  if((p.competencias || []).length){
    html += '<div class="card"><h2>Qué vas a desarrollar</h2><ol class="lp2-comp">'+
      p.competencias.map(function(c){ return '<li>'+esc(c)+'</li>'; }).join('')+'</ol></div>';
  }
  html += '<div class="card"><h2>Los '+n+' pilares</h2><div class="lp2-desc-pilares">'+
    cfg.lessonsFlat.map(function(l, i){
      return '<button type="button" class="lp2-desc-pilar" data-lp2-goto-lesson="'+esc(l.id)+'">'+
        '<span class="lp2-desc-pilar-num">'+(l.pilar || i+1)+'</span>'+
        '<span class="lp2-desc-pilar-text"><strong>'+esc(l.title)+'</strong>'+(tvProgSubline(l) ? '<span>'+esc(tvProgSubline(l))+'</span>' : '')+'</span>'+
        iconSVG('chevronRight',14)+
      '</button>';
    }).join('')+'</div></div>';
  if((p.etiquetas || []).length){
    html += '<div class="card"><h2>Cómo leer las etiquetas de evidencia</h2>'+tvProgParas(p.etiquetasIntro, "sub")+
      '<div class="lp2-legend">'+p.etiquetas.map(function(e){
        return '<div class="lp2-legend-row">'+tvProgTagHTML(e.nombre, e.fam)+'<p>'+esc(e.desc)+'</p></div>';
      }).join('')+'</div></div>';
  }
  if(tvProgHasBiblioteca(cfg)){
    html += '<div class="card"><h2>Biblioteca del programa</h2><p class="sub">Material de consulta para acompañar las lecciones.</p>'+
      '<div class="lp2-desc-bib">'+p.biblioteca.map(function(b, i){
        return '<button type="button" class="lp2-chip lp2-chip-btn" data-lp2-goto-bib="'+i+'">'+iconSVG('book',13)+'<span>'+esc(b.corto || b.titulo)+'</span></button>';
      }).join('')+'</div></div>';
  }
  if(p.aviso){
    html += '<div class="card lp2-aviso"><div class="lp2-aviso-head">'+iconSVG('info',15)+'<strong>Antes de empezar</strong></div>'+tvProgParas(p.aviso)+'</div>';
  }
  return html;
}

/* ---------- Biblioteca ---------- */
var TV_PROG_FIELD_HL = {"Alternativa más realista":1, "Idea clave":1, "Criterio de cumplimiento":1, "Comportamiento coherente":1, "Cómo gestionarla":1, "Cómo desarrollarla":1, "Cómo desarrollarla con madurez":1, "Limitación a superar":1};
function tvProgBibItemHTML(cfg, sec, item){
  var key = cfg.bibSecKey+"|"+sec+"|"+item.idx;
  var open = !!tvProgOpenMap()[key];
  var body = [], list = [];
  function flushList(){ if(list.length){ body.push('<ul class="lp2-bib-list">'+list.join('')+'</ul>'); list = []; } }
  item.body.forEach(function(bl){
    if(bl.t==="li"){ list.push('<li>'+esc(bl.x)+'</li>'); return; }
    flushList();
    if(bl.t==="field") body.push('<div class="lp2-item-field'+(TV_PROG_FIELD_HL[bl.k]?' is-hl':'')+'"><div class="lp2-item-label">'+esc(bl.k)+'</div><p>'+esc(bl.x)+'</p></div>');
    else if(bl.t==="lema") body.push('<span class="lp2-chip lp2-chip-lema">'+esc(bl.x)+'</span>');
    else body.push('<p class="lp2-item-p">'+esc(bl.x)+'</p>');
  });
  flushList();
  return '<details class="lp2-item" data-lp2-item="'+sec+'|'+item.idx+'" id="lp2-item-'+esc(cfg.bibSecKey)+'-'+sec+'-'+item.idx+'"'+(open?' open':'')+'>'+
    '<summary><span class="lp2-item-title">'+esc(item.title)+'</span>'+iconSVG('chevronDown',15)+'</summary>'+
    '<div class="lp2-item-body">'+body.join('')+'</div>'+
  '</details>';
}
function tvProgBibSectionHTML(cfg, b, sec){
  var blocks = b.bloques || [];
  var out = [], item = null, list = [];
  function flushList(){ if(list.length){ out.push('<ul class="lp2-bib-list">'+list.join('')+'</ul>'); list = []; } }
  function closeItem(){ if(item){ flushList(); out.push(tvProgBibItemHTML(cfg, sec, item)); item = null; } }
  for(var i=0; i<blocks.length; i++){
    var bl = blocks[i], nx = blocks[i+1];
    if(bl.t==="h2"){
      closeItem(); flushList();
      // un h2 seguido directamente de contenido (no de h3 ni de una lista) es en sí un elemento
      if(nx && (nx.t==="p" || nx.t==="field" || nx.t==="lema")) item = {title: bl.x, idx: i, body: []};
      else out.push('<h3 class="lp2-bib-group">'+esc(bl.x)+'</h3>');
      continue;
    }
    if(bl.t==="h3"){ closeItem(); flushList(); item = {title: bl.x, idx: i, body: []}; continue; }
    if(bl.t==="note"){ closeItem(); flushList(); out.push('<p class="lp2-note">'+esc(bl.x)+'</p>'); continue; }
    if(item){ item.body.push(bl); continue; }
    if(bl.t==="li"){ list.push('<li>'+esc(bl.x)+'</li>'); continue; }
    flushList();
    if(bl.t==="lema") out.push(tvProgTagHTML(bl.x, (function(u){ u = u.toUpperCase(); return u.indexOf("CONSOLIDADA")>=0?"c":u.indexOf("PRELIMINAR")>=0?"p":(u.indexOf("MODELO")>=0||u.indexOf("HIPÓTESIS")>=0)?"m":"e"; })(bl.x)));
    else if(bl.t==="field") out.push('<div class="lp2-item-field"><div class="lp2-item-label">'+esc(bl.k)+'</div><p>'+esc(bl.x)+'</p></div>');
    else out.push('<p class="sub lp2-bib-p">'+esc(bl.x)+'</p>');
  }
  closeItem(); flushList();
  var nItems = blocks.filter(function(x, j){ return x.t==="h3" || (x.t==="h2" && blocks[j+1] && (blocks[j+1].t==="p"||blocks[j+1].t==="field"||blocks[j+1].t==="lema")); }).length;
  return '<div class="card lp2-bib-section">'+
    '<div class="row between lp2-bib-section-head">'+
      '<h2>'+esc(b.titulo)+'</h2>'+
      (nItems>3 ? '<button type="button" class="btn ghost lp2-bib-toggle-all" data-lp2-bib-all="'+sec+'">'+iconSVG('layers',13)+'<span>Abrir todo</span></button>' : '')+
    '</div>'+
    out.join('')+
  '</div>';
}
function tvProgBibliotecaHTML(cfg){
  var bib = (cfg.programa && cfg.programa.biblioteca) || [];
  if(!bib.length) return '<div class="card"><p class="sub" style="margin:0;">Este programa todavía no tiene material de consulta.</p></div>';
  var sec = parseInt(state[cfg.bibSecKey], 10);
  if(!(sec>=0 && sec<bib.length)) sec = 0;
  var chips = bib.length>1 ? '<div class="lp2-bib-chips" role="tablist" aria-label="Secciones de la biblioteca">'+bib.map(function(b, i){
      return '<button type="button" role="tab" aria-selected="'+(i===sec?'true':'false')+'" class="lp2-bib-chip'+(i===sec?' active':'')+'" data-lp2-bib-sec="'+i+'">'+esc(b.corto || b.titulo)+'</button>';
    }).join('')+'</div>' : '';
  return '<div class="lp2-split lp2-bib-layout">'+
    '<div class="card lp2-bib-intro">'+
      '<h2>Biblioteca</h2>'+
      '<p class="sub">Material de consulta del programa'+(bib.length>1 ? ': elige una sección.' : '.')+'</p>'+
      chips+
    '</div>'+
    tvProgBibSectionHTML(cfg, bib[sec], sec)+
  '</div>';
}
// Descripción y Biblioteca: enlaces a lecciones y secciones, chips, desplegables y "abrir todo".
function tvProgWireCommon(cfg, renderFn){
  $all('[data-lp2-goto-lesson]').forEach(function(btn){
    btn.addEventListener('click', function(){
      state[cfg.subtabKey] = "lecciones";
      state[cfg.activeLessonKey] = btn.getAttribute('data-lp2-goto-lesson');
      renderFn(cfg);
      try{ window.scrollTo({top:0, behavior:"smooth"}); }catch(e){}
    });
  });
  $all('[data-lp2-goto-bib]').forEach(function(btn){
    btn.addEventListener('click', function(){
      state[cfg.subtabKey] = "biblioteca";
      state[cfg.bibSecKey] = parseInt(btn.getAttribute('data-lp2-goto-bib'), 10) || 0;
      renderFn(cfg);
    });
  });
  $all('[data-lp2-bib-sec]').forEach(function(btn){
    btn.addEventListener('click', function(){
      state[cfg.bibSecKey] = parseInt(btn.getAttribute('data-lp2-bib-sec'), 10) || 0;
      renderFn(cfg);
    });
  });
  $all('details[data-lp2-item]').forEach(function(el){
    el.addEventListener('toggle', function(){
      tvProgOpenMap()[cfg.bibSecKey+"|"+el.getAttribute('data-lp2-item')] = el.open;
      tvProgSyncToggleAll();
    });
  });
  $all('[data-lp2-bib-all]').forEach(function(btn){
    btn.addEventListener('click', function(){
      var items = $all('details[data-lp2-item]');
      var anyClosed = items.some(function(el){ return !el.open; });
      items.forEach(function(el){ el.open = anyClosed; tvProgOpenMap()[cfg.bibSecKey+"|"+el.getAttribute('data-lp2-item')] = anyClosed; });
      tvProgSyncToggleAll();
    });
  });
  tvProgSyncToggleAll();
  if(state.lp2ScrollTo){
    var parts = state.lp2ScrollTo.split('|');
    state.lp2ScrollTo = null;
    var el = document.getElementById('lp2-item-'+parts[0]+'-'+parts[1]+'-'+parts[2]);
    if(el) setTimeout(function(){ try{ el.scrollIntoView({block:"center", behavior:"smooth"}); el.classList.add('is-flash'); }catch(e){} }, 60);
  }
}
function tvProgSyncToggleAll(){
  var btn = $('[data-lp2-bib-all]');
  if(!btn) return;
  var items = $all('details[data-lp2-item]');
  var anyClosed = items.some(function(el){ return !el.open; });
  var lab = btn.querySelector('span');
  if(lab) lab.textContent = anyClosed ? "Abrir todo" : "Cerrar todo";
}

/* ---------- Tareas diarias → Creencias → Sugerencias ----------
   37 creencias limitantes en 6 categorías (TV_CREENCIAS_SUGERENCIAS). Cada una se abre con su
   ficha (qué significa, de dónde suele proceder, pensamientos, emociones, cómo cuestionarla y
   alternativa más realista). La casilla "repasada hoy" sigue alimentando el hábito diario de
   Creencias (day.icpBeliefsRead) y "Trabajar esta creencia" la lleva a "Mis creencias" con la
   creencia como "creencia actual" y la alternativa como punto de partida de la transformación. */
var TV_SUG_FIELDS = [["significa","Qué significa"],["origen","De dónde suele proceder"],["pensamientos","Pensamientos que genera"],["emociones","Emociones que provoca"],["cuestionar","Cómo cuestionarla"],["alternativa","Alternativa más realista"]];
function tvSugerenciasAll(){
  var out = [];
  if(typeof TV_CREENCIAS_SUGERENCIAS==="undefined") return out;
  TV_CREENCIAS_SUGERENCIAS.categorias.forEach(function(c){ c.items.forEach(function(it){ out.push(Object.assign({cat:c.cat, categoria:c.titulo}, it)); }); });
  return out;
}
function tvSugerenciaById(id){
  return tvSugerenciasAll().filter(function(it){ return String(it.id)===String(id); })[0] || null;
}
function tvSugItemHTML(it, day, isOpen){
  var enMis = (state.icpBeliefTransforms || []).some(function(x){ return String(x.sourceBeliefId)===String(it.id); });
  return '<div class="sug-item'+(isOpen?' open':'')+(enMis?' is-mine':'')+'">'+
    '<div class="sug-item-row">'+
      '<input class="checkbox" type="checkbox" data-icpb-read="'+esc(it.id)+'" '+(day.icpBeliefsRead[it.id]?'checked':'')+' aria-label="Repasada hoy: '+esc(it.texto)+'">'+
      '<button type="button" class="sug-item-toggle" data-sug-toggle="'+esc(it.id)+'" aria-expanded="'+(isOpen?'true':'false')+'">'+
        '<span class="sug-item-title">'+esc(it.texto)+'</span>'+(enMis ? '<span class="sug-mine">En Mis creencias</span>' : '')+iconSVG(isOpen?'chevronDown':'chevronRight',15)+
      '</button>'+
    '</div>'+
    (isOpen ? '<div class="sug-item-body">'+
      TV_SUG_FIELDS.map(function(f){
        if(!it[f[0]]) return '';
        return '<div class="sug-field'+(f[0]==="alternativa"?' is-alt':(f[0]==="cuestionar"?' is-q':''))+'"><div class="sug-field-label">'+f[1]+'</div><p>'+esc(it[f[0]])+'</p></div>';
      }).join('')+
      '<button type="button" class="btn primary sug-work-btn" data-sugerencia-open="'+esc(it.id)+'" aria-label="Trabajar «'+esc(it.texto)+'» en Mis creencias">'+iconSVG(enMis?'chevronRight':'edit',13)+'<span>'+(enMis?'Ver en Mis creencias':'Trabajarla en Mis creencias')+'</span></button>'+
    '</div>' : '')+
  '</div>';
}
function tvSugerenciasHTML(){
  var day = getDay(state.selectedDate);
  var S = TV_CREENCIAS_SUGERENCIAS;
  var open = state.sugOpen || (state.sugOpen = {});
  var all = tvSugerenciasAll();
  var readToday = all.filter(function(it){ return !!day.icpBeliefsRead[it.id]; }).length;
  var html = '<div class="lp2-split sug-layout"><div class="card sug-intro">'+
    '<div class="row between" style="align-items:flex-start;gap:12px;">'+
      '<h2 style="margin:0;">Sugerencias</h2>'+
      '<span class="sug-today'+(readToday===all.length&&all.length?' done':'')+'">'+readToday+' de '+all.length+' repasadas hoy</span>'+
    '</div>'+
    '<p class="sub">'+esc(S.intro)+'</p>'+
    '<p class="sub sug-how">'+iconSVG('info',13)+'<span>Abre una creencia para ver de dónde suele venir y cómo cuestionarla. Marca las que repasaste hoy y, si una es tuya, llévala a «Mis creencias» para transformarla.</span></p>'+
  '</div>';
  html += '<div class="card sug-cats" style="padding:8px 0;">'+S.categorias.map(function(c){
    var catOpen = !!state.icpBeliefCatsOpen[c.id];
    var readIn = c.items.filter(function(it){ return !!day.icpBeliefsRead[it.id]; }).length;
    return '<div class="lesson-module">'+
      '<button type="button" class="lesson-module-head" data-creencias-cat-toggle="'+esc(c.id)+'" aria-expanded="'+(catOpen?'true':'false')+'">'+
        iconSVG(catOpen?'chevronDown':'chevronRight',15)+
        '<span class="lesson-module-head-text">'+
          '<span class="lesson-module-title">'+esc(c.titulo)+'</span>'+
          '<span class="lesson-module-count">'+c.items.length+' creencias · '+readIn+' repasada'+(readIn===1?'':'s')+' hoy</span>'+
        '</span>'+
      '</button>'+
      (catOpen ? '<div class="sug-list">'+c.items.map(function(it){ return tvSugItemHTML(it, day, !!open[it.id]); }).join('')+'</div>' : '')+
    '</div>';
  }).join('')+'</div></div>';
  return html;
}
function tvSugerenciasWire(){
  var d = state.selectedDate;
  $all('[data-creencias-cat-toggle]').forEach(function(btn){
    btn.addEventListener('click', function(){
      var id = btn.getAttribute('data-creencias-cat-toggle');
      state.icpBeliefCatsOpen[id] = !state.icpBeliefCatsOpen[id];
      renderDiario();
    });
  });
  $all('[data-sug-toggle]').forEach(function(btn){
    btn.addEventListener('click', function(){
      var id = btn.getAttribute('data-sug-toggle');
      var open = state.sugOpen || (state.sugOpen = {});
      open[id] = !open[id];
      renderDiario();
    });
  });
  $all('[data-icpb-read]').forEach(function(inp){
    inp.addEventListener('change', function(){
      var id = inp.getAttribute('data-icpb-read');
      mutateDay(d, function(day){ day.icpBeliefsRead[id] = inp.checked; });
      renderDiario();
    });
  });
  $all('[data-sugerencia-open]').forEach(function(btn){
    btn.addEventListener('click', function(){
      icpBeliefTransformOpenFromSuggestion(btn.getAttribute('data-sugerencia-open'));
    });
  });
}

var PRINCIPIOS_PROGRAM_MODULES = tvProgModules("conciencia") /* Programas v2: pilares del documento (TV_PROGRAMAS.conciencia) */;
var PRINCIPIOS_PROGRAM_LESSONS_FLAT = [];
PRINCIPIOS_PROGRAM_MODULES.forEach(function(m){ m.lecciones.forEach(function(l){ PRINCIPIOS_PROGRAM_LESSONS_FLAT.push(l); }); });

var VALORES_PROGRAM_MODULES = [
  { id:"m1", title:"Comprender los valores", objetivo:"Entender qué son los valores, por qué existen y cómo influyen en nuestra vida.", lecciones:[
    { id:"va1", title:"¿Qué son realmente los valores?", inspiracion:"Aristóteles y Shalom Schwartz", duracion:"15 minutos",
      conceptos:["Los valores son orientaciones relativamente duraderas sobre aquello que consideramos importante, que funcionan como criterios para evaluar alternativas, organizar prioridades y dirigir comportamientos.","No son simples palabras positivas: un valor se vuelve significativo cuando influye en nuestras decisiones, especialmente cuando actuar de acuerdo con él tiene un coste.","Aristóteles permite estudiar el carácter y la virtud como prácticas; Schwartz aporta un modelo psicológico para estudiar las motivaciones que expresan los valores."],
      tareas:["Escribe qué significa para ti vivir con valores, qué personas consideras que tienen un carácter admirable, qué comportamientos te hacen respetar profundamente a alguien, qué conductas te hacen perder el respeto y qué valor podría explicar esas reacciones.","¿Los valores se descubren, se aprenden o se eligen?","¿Puedo decir que tengo un valor si nunca lo practico?","¿Qué diferencia hay entre admirar un valor y vivirlo?"],
      resultado:"Los valores no se demuestran por lo que decimos, sino por la influencia que tienen en nuestra manera de vivir." },
    { id:"va2", title:"Valores intrínsecos e instrumentales", inspiracion:"La distinción filosófica entre valor intrínseco e instrumental", duracion:"15 minutos",
      conceptos:["La filosofía distingue entre cosas que valoramos por sí mismas y cosas que valoramos por lo que nos permiten conseguir.","El dinero puede representar seguridad, libertad, reconocimiento o capacidad de contribuir; el trabajo puede ser ingreso, pero también creatividad, servicio o excelencia.","No basta con saber qué persigues: necesitas comprender por qué lo persigues."],
      tareas:["Elige tres objetivos personales y pregunta cinco veces por qué los deseas, hasta encontrar el valor que hay detrás de la meta (la cadena del porqué).","¿Qué persigo por sí mismo?","¿Qué persigo porque creo que me dará felicidad?","¿Estoy confundiendo medios con fines?","¿Qué seguiría siendo importante para mí si perdiera mis posesiones?"],
      resultado:"Conocer lo que buscas no es suficiente; necesitas comprender por qué lo buscas." },
    { id:"va3", title:"¿De dónde vienen mis valores?", inspiracion:"Friedrich Nietzsche, Jiddu Krishnamurti y Confucio", duracion:"15 minutos",
      conceptos:["Nuestra primera comprensión de lo correcto, importante y deseable suele desarrollarse dentro de la familia y la cultura, y algunos valores pueden convertirse en parte de nuestra identidad sin que los hayamos examinado.","Nietzsche invita a investigar el origen de los valores; Krishnamurti cuestiona el condicionamiento psicológico y cultural; Confucio estudia la formación moral a través de las relaciones, la educación y las prácticas sociales.","No es necesario rechazar lo que hemos heredado, pero sí tenemos la posibilidad de examinarlo y decidir qué deseamos conservar."],
      tareas:["Selecciona diez valores importantes y clasifícalos en: aprendidos en mi familia, incorporados por mi cultura o entorno, surgidos de experiencias personales, elegidos después de reflexionar, o todavía no sé si los comparto.","¿Qué valores heredé sin cuestionarlos?","¿Qué valores rechacé por experiencias negativas?","¿Qué valores mantengo por miedo a decepcionar?","¿Qué elegiría si nadie pudiera juzgarme?"],
      resultado:"No necesitas rechazar lo que has heredado, pero sí tienes la posibilidad de examinarlo y decidir qué deseas conservar." }
  ]},
  { id:"m2", title:"Descubrir tus verdaderos valores", objetivo:"Identificar qué es importante para ti a través de tus experiencias, decisiones, emociones y admiraciones.", lecciones:[
    { id:"va4", title:"Lo que dices valorar frente a lo que realmente haces", inspiracion:"Carl Rogers", duracion:"15 minutos",
      conceptos:["Es sencillo afirmar que valoramos la salud, la familia, el aprendizaje o la libertad; la dificultad aparece cuando debemos decidir cómo distribuir nuestro tiempo, energía y dinero.","La conducta no siempre refleja de manera perfecta nuestros valores — también influyen las obligaciones, los recursos disponibles, las emociones y las circunstancias.","Carl Rogers aporta la idea de congruencia: la importancia de reducir la distancia entre la experiencia, la conciencia y la expresión de uno mismo."],
      tareas:["Analiza las últimas cuatro semanas: en qué utilizaste tu tiempo, en qué gastaste tu dinero, a qué personas dedicaste atención, qué actividades tuvieron prioridad y qué decisiones postergaste; después compara tus respuestas con tus cinco valores más importantes.","¿Qué dicen mis acciones sobre mis prioridades actuales?","¿Qué valor está recibiendo menos atención de la que deseo?","¿Qué circunstancias explican esa diferencia?","¿Qué pequeño cambio podría reducirla?"],
      resultado:"Tus comportamientos ofrecen información sobre tus prioridades reales, pero deben interpretarse teniendo en cuenta tus circunstancias." },
    { id:"va5", title:"Descubrir tus valores a través de las experiencias", inspiracion:"Autoconocimiento a través de la propia historia personal", duracion:"15 minutos",
      conceptos:["Los momentos de mayor satisfacción, orgullo, pérdida o frustración pueden revelar aspectos importantes de nuestra escala de valores.","No toda emoción identifica automáticamente un valor — hace falta investigar qué significado le damos a la experiencia.","Analizar un momento de orgullo, uno de libertad, uno en que defendiste algo importante, uno de traición a tus principios y uno de sentido, permite reconocer qué valor estaba presente o amenazado en cada caso."],
      tareas:["Recuerda los cinco momentos (orgullo, libertad, defensa de algo importante, traición a tus principios, sentido) y para cada uno responde qué sucedió, qué fue lo más importante, qué valor estaba presente, qué valor estaba siendo amenazado y qué aprendiste sobre ti.","¿Qué experiencias representan mejor quién quiero ser?","¿Qué pérdidas me enseñaron lo que realmente valoraba?","¿Qué decisiones me hicieron sentir orgulloso de mí mismo?"],
      resultado:"Nuestra historia puede convertirse en una fuente de conocimiento sobre lo que realmente nos importa." },
    { id:"va6", title:"Lo que admiras y lo que no toleras", inspiracion:"Las reacciones ante los demás como espejo de los propios valores", duracion:"15 minutos",
      conceptos:["La admiración puede revelar cualidades que deseamos desarrollar; el rechazo puede señalar valores que consideramos vulnerados, aunque también puede estar influido por prejuicios o experiencias pasadas.","Identificar tres personas que admiras, los comportamientos concretos que admiras de cada una y los valores que representan, ayuda a reconocer qué cualidades deseas incorporar.","No se trata de copiar la identidad de quienes admiramos, sino de identificar las cualidades que deseamos desarrollar nosotros mismos."],
      tareas:["Escribe tres personas que admires y tres comportamientos concretos que admiras de cada una, qué valores representan esos comportamientos, y tres conductas que rechazas profundamente con los valores que podrían estar siendo vulnerados.","¿Admiro a alguien por lo que tiene o por cómo vive?","¿Qué cualidades deseo desarrollar?","¿Qué rechazo en los demás podría estar relacionado con mis propias experiencias?","¿Qué valor necesito expresar de una manera más equilibrada?"],
      resultado:"Las personas que admiramos pueden funcionar como espejos, pero la decisión sobre quién queremos ser sigue siendo nuestra." }
  ]},
  { id:"m3", title:"La psicología de los valores", objetivo:"Comprender cómo funcionan los valores dentro de la mente y cómo influyen en la motivación y el comportamiento.", lecciones:[
    { id:"va7", title:"Los diez grandes valores humanos según Schwartz", inspiracion:"Shalom Schwartz", duracion:"15 minutos",
      conceptos:["Schwartz organiza los valores humanos en diez categorías motivacionales: autodirección, estimulación, hedonismo, logro, poder, seguridad, conformidad, tradición, benevolencia y universalismo.","La teoría propone una estructura circular en la que algunos valores tienen motivaciones compatibles y otros pueden entrar en tensión — por ejemplo, autodirección con conformidad, o logro con benevolencia.","El modelo no es un test que determine quién eres: es una herramienta para explorar motivaciones, y comprender sus relaciones ayuda a interpretar nuestros conflictos internos."],
      tareas:["Puntúa del 1 al 10 cuánto representa cada una de las diez categorías de Schwartz tus prioridades actuales, y explica qué experiencias justifican cada puntuación.","¿Qué categorías dominan mis decisiones?","¿Qué valores he descuidado?","¿Qué valores parecen entrar en conflicto?","¿Mi jerarquía actual representa la vida que deseo construir?"],
      resultado:"Los valores no funcionan de manera aislada. Comprender sus relaciones ayuda a interpretar nuestros conflictos internos." },
    { id:"va8", title:"Autonomía, competencia y conexión", inspiracion:"Edward Deci y Richard Ryan", duracion:"15 minutos",
      conceptos:["La teoría de la autodeterminación identifica tres necesidades psicológicas fundamentales: autonomía (sentir que nuestras acciones son elegidas), competencia (poder desarrollar capacidades) y relación (experimentar conexión y pertenencia).","Estas necesidades no son exactamente valores, pero ayudan a entender por qué determinadas experiencias favorecen la motivación y el bienestar.","Una persona puede valorar el crecimiento profesional, pero si no tiene autonomía, no desarrolla capacidades y se siente aislada, su experiencia entra en conflicto con necesidades psicológicas importantes."],
      tareas:["Puntúa del 1 al 10 cuánta autonomía experimentas, cuánto desarrollas tus capacidades y qué calidad tienen tus relaciones, e identifica qué cambios podrían mejorar cada dimensión.","¿Estoy eligiendo mi camino o simplemente respondiendo a expectativas?","¿Dónde estoy desarrollando mi potencial?","¿Qué relaciones contribuyen a mi crecimiento?","¿Qué necesito cambiar para vivir con mayor autonomía?"],
      resultado:"Comprender nuestras necesidades permite distinguir entre aquello que valoramos y las condiciones que facilitan vivir de acuerdo con ello." },
    { id:"va9", title:"Valores, motivación y bienestar", inspiracion:"Investigación psicológica sobre clarificación de valores y bienestar", duracion:"15 minutos",
      conceptos:["La investigación sobre clarificación de valores en contextos de decisión muestra que hacer explícitos los valores puede reducir decisiones incongruentes y conflictos decisionales.","Esto no significa que identificar valores garantice felicidad o elimine el sufrimiento — los resultados sugieren beneficios sobre todo cuando la reflexión se acompaña de acciones coherentes.","La calidad de la evidencia y la variabilidad de los resultados deben tenerse en cuenta antes de generalizar."],
      tareas:["Selecciona cinco valores y responde qué importancia tienen para ti, cuánto los practicas actualmente, qué obstáculos encuentras y qué acción concreta podría acercarte a ellos.","¿Puedo tener una vida valiosa incluso cuando no me siento feliz?","¿Estoy persiguiendo bienestar o aprobación?","¿Qué significa para mí una vida bien vivida?"],
      resultado:"Los valores no garantizan una vida sin dificultades; ofrecen criterios para decidir qué tipo de vida merece la pena construir." }
  ]},
  { id:"m4", title:"Los valores y los conflictos internos", objetivo:"Comprender por qué podemos sentirnos divididos entre distintas prioridades y cómo resolver conflictos sin traicionar aquello que consideramos importante.", lecciones:[
    { id:"va10", title:"Cuando dos valores entran en conflicto", inspiracion:"Filosofía moral y los dilemas de valores", duracion:"15 minutos",
      conceptos:["Los conflictos de valores no siempre se producen entre lo correcto y lo incorrecto — muchas veces aparecen entre dos cosas que consideramos importantes, como libertad frente a seguridad, o ambición frente a familia.","La filosofía moral estudia desde hace siglos este tipo de conflictos, y no todos pueden resolverse con una fórmula universal.","Madurez no significa evitar todos los conflictos, sino aprender a tomar decisiones conscientes cuando no podemos satisfacer todas nuestras prioridades."],
      tareas:["Recuerda tres decisiones difíciles y para cada una identifica el valor A, el valor B, qué decidiste y qué aprendiste.","¿Qué valor estaba intentando proteger?","¿Qué valor estaba sacrificando?","¿La decisión fue consciente?","¿Qué alternativa habría permitido respetar ambos valores parcialmente?"],
      resultado:"Madurez no significa evitar todos los conflictos, sino aprender a tomar decisiones conscientes cuando no podemos satisfacer todas nuestras prioridades." },
    { id:"va11", title:"Tu jerarquía personal de valores", inspiracion:"Construcción de una jerarquía personal de valores", duracion:"15 minutos",
      conceptos:["No todos los valores tienen la misma importancia para cada persona, y además su prioridad puede cambiar según las circunstancias y etapas de la vida.","El riesgo está en crear una jerarquía rígida que no permita reconocer matices.","Reducir una lista de veinte valores a diez y después a cinco centrales no busca una clasificación perfecta, sino reconocer las prioridades actuales."],
      tareas:["Selecciona veinte valores importantes, redúcelos a diez y después a cinco centrales, explicando por qué cada uno merece estar en tu lista y qué podrías estar sacrificando al priorizarlo.","¿Qué valor no estaría dispuesto a sacrificar fácilmente?","¿Qué valor tiene demasiada influencia en mi vida?","¿Qué valor debería recuperar?","¿Mi jerarquía responde a una elección o al miedo?"],
      resultado:"Una jerarquía de valores sirve para orientar, no para encarcelar nuestras decisiones." },
    { id:"va12", title:"El miedo, la aprobación y los valores heredados", inspiracion:"Jiddu Krishnamurti, Jean-Paul Sartre y Carl Rogers", duracion:"15 minutos",
      conceptos:["En ocasiones elegimos una carrera, pareja, estilo de vida o proyecto para cumplir expectativas externas — el problema aparece cuando renunciamos sistemáticamente a nuestras convicciones por miedo a no ser aceptados.","Krishnamurti invita a observar el condicionamiento; Sartre plantea la responsabilidad de nuestras elecciones; Rogers permite estudiar la congruencia personal.","No toda influencia social es negativa — la convivencia implica normas y compromisos, pero conviene distinguir el compromiso legítimo del miedo al rechazo."],
      tareas:["Escribe tres decisiones importantes y responde qué deseas tú, qué espera tu familia, qué espera la sociedad, qué temes que suceda si eliges de otra manera y qué decisión tomarías después de analizar las consecuencias.","¿Qué parte de mi vida estoy construyendo para impresionar?","¿Qué decisiones nacen del miedo?","¿Qué significa para mí ser auténtico sin ignorar mis responsabilidades?"],
      resultado:"Vivir de acuerdo con tus valores requiere reconocer la influencia externa y asumir conscientemente tus decisiones." }
  ]},
  { id:"m5", title:"Los valores en la vida cotidiana", objetivo:"Convertir los valores en criterios de comportamiento y aplicarlos a las distintas áreas de la vida.", lecciones:[
    { id:"va13", title:"De los valores a los comportamientos", inspiracion:"Traducir los valores en comportamientos observables", duracion:"15 minutos",
      conceptos:["Un valor como la disciplina puede significar cosas diferentes para cada persona — por eso necesitamos definir qué comportamiento representa ese valor en nuestra vida.","Ejemplos: honestidad es reconocer un error aunque tenga consecuencias; respeto es escuchar sin humillar; familia es estar presente y cumplir compromisos.","Un valor se vuelve operativo cuando sabemos cómo expresarlo en nuestras acciones, no solo cuando sabemos nombrarlo."],
      tareas:["Para cada valor importante, completa qué significa para ti y qué comportamientos concretos lo demuestran, como en un diccionario personal de valores.","¿Cómo se ve este valor en una situación difícil?","¿Qué conducta contradice este valor?","¿Cómo sabría otra persona que realmente lo practico?"],
      resultado:"Un valor se vuelve operativo cuando sabemos cómo expresarlo en nuestras acciones." },
    { id:"va14", title:"Los valores en las relaciones personales", inspiracion:"Confucio, Jesús y Carl Rogers", duracion:"15 minutos",
      conceptos:["Las relaciones generan conflictos cuando las personas tienen expectativas o prioridades diferentes — valorar la independencia o la cercanía constante no es automáticamente incorrecto en ninguno de los dos casos.","Confucio aporta una reflexión sobre la reciprocidad y la responsabilidad interpersonal; Jesús destaca el amor y la compasión; Rogers permite estudiar la aceptación y la autenticidad en las relaciones.","Compartir una relación no exige compartir todos los valores, pero sí requiere respeto, comunicación y acuerdos sobre aquello que afecta a ambas personas."],
      tareas:["Evalúa qué importancia tienen para ti el respeto, la honestidad, la confianza, la lealtad, la libertad, el compromiso, la comunicación, el afecto, la responsabilidad y la reciprocidad; selecciona los cinco fundamentales y explica cómo deberían expresarse.","¿Qué necesito para sentir que una relación es coherente con mis valores?","¿Qué diferencias puedo aceptar?","¿Qué comportamientos vulneran mis límites?","¿Estoy ofreciendo lo que espero recibir?"],
      resultado:"Compartir una relación no exige compartir todos los valores, pero sí requiere respeto, comunicación y acuerdos sobre aquello que afecta a ambas personas." },
    { id:"va15", title:"Los valores en el trabajo, el dinero y el éxito", inspiracion:"Aristóteles, Viktor Frankl y los estoicos", duracion:"15 minutos",
      conceptos:["La sociedad suele asociar el éxito con ingresos, reconocimiento, estatus o influencia, pero cada persona puede definirlo de manera diferente.","Aristóteles invita a pensar en la vida buena y el desarrollo de las virtudes; Frankl permite explorar el sentido; los estoicos cuestionan la dependencia de la reputación y de los bienes externos.","El éxito puede medirse de muchas maneras; lo importante es decidir cuáles son coherentes con la vida que queremos construir."],
      tareas:["Completa: para mí tener éxito significa, el dinero representa, el reconocimiento representa, no estoy dispuesto a sacrificar, me sentiría orgulloso de mi vida si, y quiero que mi trabajo contribuya a.","¿Estoy persiguiendo un éxito que realmente deseo?","¿Qué precio estoy dispuesto a pagar?","¿Qué precio no quiero pagar?","¿Cómo quiero que me recuerden por mi forma de trabajar?"],
      resultado:"El éxito puede medirse de muchas maneras; lo importante es decidir cuáles son coherentes con la vida que queremos construir." }
  ]},
  { id:"m6", title:"Valores, carácter y conciencia", objetivo:"Comprender cómo los valores participan en la formación del carácter y cómo pueden convertirse en una práctica de crecimiento personal.", lecciones:[
    { id:"va16", title:"Valores y virtudes: ¿son lo mismo?", inspiracion:"Aristóteles y la clasificación VIA de fortalezas del carácter", duracion:"15 minutos",
      conceptos:["Los valores orientan lo que consideramos importante; las virtudes describen cualidades del carácter que se expresan en la conducta — por ejemplo, el valor justicia se expresa en la virtud de actuar con equidad y rectitud.","Aristóteles relaciona las virtudes con la práctica y la formación del carácter: una buena vida no consiste en poseer valores, sino en formarlos mediante hábitos y acciones.","La clasificación VIA estudia 24 fortalezas agrupadas en seis virtudes amplias — es una clasificación psicológica contemporánea, no una lista definitiva de todos los valores humanos."],
      tareas:["Identifica cinco cualidades que consideras fortalezas y cinco que deseas desarrollar, y para cada una escribe un comportamiento que la demuestre.","¿Qué diferencia hay entre querer ser justo y actuar justamente?","¿Qué virtud necesito fortalecer?","¿Qué valor estoy expresando con mayor facilidad?","¿Qué valor me cuesta practicar?"],
      resultado:"No basta con admirar las virtudes; necesitamos desarrollarlas mediante acciones repetidas." },
    { id:"va17", title:"El carácter se construye con decisiones", inspiracion:"Estoicismo, Aristóteles y Albert Bandura", duracion:"15 minutos",
      conceptos:["El carácter no se construye únicamente con grandes decisiones; también se forma en las elecciones cotidianas: cumplir una promesa, reconocer un error, actuar con respeto o mantener un compromiso.","Los estoicos defendían la práctica constante de la virtud; Aristóteles relacionaba el carácter con los hábitos; Bandura aporta herramientas para comprender la influencia de la autoeficacia en nuestra capacidad de actuar.","La identidad que deseamos construir necesita expresarse en las decisiones que repetimos, no solo en las grandes declaraciones."],
      tareas:["Elige una virtud y practícala durante siete días, registrando situación, decisión, acción, dificultad, resultado y qué aprendiste.","¿Qué decisiones repetidas están construyendo mi carácter?","¿Qué pequeñas contradicciones estoy normalizando?","¿Qué comportamiento quiero convertir en una práctica estable?"],
      resultado:"La identidad que deseamos construir necesita expresarse en las decisiones que repetimos." },
    { id:"va18", title:"La sombra: lo que no queremos reconocer", inspiracion:"Carl Jung", duracion:"15 minutos",
      conceptos:["Jung utilizó el concepto de sombra para estudiar aspectos de la personalidad que no reconocemos o que mantenemos fuera de nuestra identidad consciente.","Aplicado a los valores, podemos preguntarnos si rechazamos en otros conductas que también aparecen en nosotros, o si defendemos una imagen de nosotros mismos que no coincide completamente con nuestras acciones.","Esto no significa que toda crítica a los demás sea una proyección — la propuesta es usar la observación como oportunidad de autoconocimiento, no como un diagnóstico."],
      tareas:["Selecciona tres valores que consideres centrales y responde en qué situaciones los contradices, qué justificaciones utilizas, qué emoción aparece cuando alguien te señala esa contradicción y qué parte de ti necesitas reconocer.","¿Qué me cuesta reconocer sobre mí?","¿Qué valor utilizo para juzgar a los demás?","¿Soy tan exigente conmigo como con otras personas?","¿Qué cambiaría si aceptara mis contradicciones sin justificarme?"],
      resultado:"Conocernos también significa reconocer aquello que no encaja con la imagen que tenemos de nosotros mismos." }
  ]},
  { id:"m7", title:"Los valores en las grandes decisiones", objetivo:"Aprender a utilizar los valores para decidir con mayor claridad en situaciones importantes.", lecciones:[
    { id:"va19", title:"Una brújula para tomar decisiones", inspiracion:"Método de decisión en cinco pasos", duracion:"15 minutos",
      conceptos:["Cuando enfrentamos decisiones importantes, no basta con preguntar qué alternativa nos beneficia más a corto plazo — también debemos preguntar qué tipo de persona queremos ser.","El método de cinco pasos: definir el problema real, identificar los valores implicados, evaluar las alternativas, analizar las consecuencias para uno mismo y para los demás, y elegir asumiendo la responsabilidad.","Puntuar cada alternativa según su coherencia con tus valores prioritarios no sustituye al juicio: sirve para hacer visibles los criterios que estás utilizando."],
      tareas:["Aplica el método de cinco pasos a una decisión real, puntuando cada alternativa del 1 al 10 según su coherencia con tus valores prioritarios.","¿Qué valor estoy protegiendo?","¿Qué consecuencias tendrá esta elección?","¿Qué alternativa es más coherente con mis principios?","¿Qué decisión podría respetar mejor a todas las personas involucradas?"],
      resultado:"Una buena decisión no siempre es la más cómoda; es aquella que podemos justificar conscientemente considerando sus consecuencias y nuestros compromisos." },
    { id:"va20", title:"El precio de vivir según tus valores", inspiracion:"Los costes y sacrificios de la coherencia", duracion:"15 minutos",
      conceptos:["La honestidad puede costarnos una oportunidad, la libertad puede implicar incertidumbre, la lealtad puede exigir conversaciones difíciles, la ambición puede requerir disciplina y sacrificios.","No todos los sacrificios son virtuosos — también es importante revisar si estamos justificando sufrimiento innecesario en nombre de un valor.","Los valores adquieren profundidad cuando orientan nuestras decisiones incluso en situaciones difíciles, pero no deben utilizarse para justificar cualquier sacrificio."],
      tareas:["Selecciona tres valores centrales y responde qué estás dispuesto a hacer por ese valor, qué estás dispuesto a renunciar, qué no deberías sacrificar y cómo puedes mantener un equilibrio saludable.","¿Qué valor defiendo solamente cuando no tiene consecuencias?","¿Qué sacrificios son coherentes con mi vida?","¿Cuándo un sacrificio deja de ser razonable?"],
      resultado:"Los valores adquieren profundidad cuando orientan nuestras decisiones incluso en situaciones difíciles, pero no deben utilizarse para justificar cualquier sacrificio." },
    { id:"va21", title:"Responsabilidad, justicia y dilemas éticos", inspiracion:"Immanuel Kant, el utilitarismo, Aristóteles y Confucio", duracion:"15 minutos",
      conceptos:["Una decisión puede ser coherente con nuestras prioridades y, al mismo tiempo, perjudicar injustamente a otros.","Kant permite estudiar la dignidad humana y el deber; el utilitarismo invita a considerar las consecuencias para el bienestar general; Aristóteles aporta la prudencia práctica y Confucio la responsabilidad dentro de las relaciones.","Estas perspectivas pueden llegar a conclusiones diferentes — el objetivo es reconocer las razones de cada posición, no fingir que existe una respuesta única para todos los dilemas."],
      tareas:["Analiza una decisión difícil desde tu bienestar y tus valores, desde los derechos y la dignidad de las personas involucradas, y desde las consecuencias para todos los afectados; después escribe tu conclusión y las razones que la sostienen.","¿Una decisión puede ser buena para mí y perjudicial para otros?","¿Qué responsabilidades tengo?","¿Qué derechos no debería vulnerar?","¿Qué consecuencias estoy ignorando?"],
      resultado:"Vivir con valores requiere integrar la responsabilidad personal con el respeto hacia los demás." }
  ]},
  { id:"m8", title:"Redefinir y actualizar tus valores", objetivo:"Revisar la evolución de los valores y construir una identidad elegida conscientemente.", lecciones:[
    { id:"va22", title:"¿Pueden cambiar nuestros valores?", inspiracion:"Shalom Schwartz, Friedrich Nietzsche y Viktor Frankl", duracion:"15 minutos",
      conceptos:["Los valores pueden mantener cierta estabilidad y, al mismo tiempo, modificarse con las experiencias, la edad, las responsabilidades y los cambios de contexto.","Una persona puede valorar la aventura durante una etapa y dar más importancia a la estabilidad en otra, sin que eso implique necesariamente que haya perdido su esencia.","Schwartz estudia los valores como un sistema motivacional; Nietzsche invita a examinar su transformación; Frankl permite explorar la relación entre sentido y responsabilidad en circunstancias diferentes."],
      tareas:["Compara los valores que considerabas importantes hace diez años, los que consideras importantes hoy y los que deseas priorizar en los próximos diez años, identificando qué cambió y por qué.","¿Qué valor ha ganado importancia?","¿Qué valor ha perdido prioridad?","¿Qué experiencias transformaron mi escala de valores?","¿Estoy evolucionando o reaccionando a una etapa difícil?"],
      resultado:"Cambiar prioridades no significa necesariamente traicionarse; puede ser parte del crecimiento y de una comprensión más profunda de uno mismo." },
    { id:"va23", title:"Soltar valores que ya no te representan", inspiracion:"Revisar compromisos y expectativas heredadas", duracion:"15 minutos",
      conceptos:["A veces continuamos persiguiendo reconocimiento, éxito, estatus o aprobación porque aprendimos que eran señales de una vida valiosa.","La pregunta no es si esos objetivos son malos, sino si realmente representan lo que queremos.","Algunas transformaciones empiezan cuando dejamos de dedicar nuestra vida a objetivos que ya no tienen sentido para nosotros."],
      tareas:["Escribe qué has perseguido durante años, por qué comenzaste a perseguirlo, qué beneficio esperabas obtener, si sigue siendo importante y qué elegirías si pudieras empezar de nuevo.","¿Qué estoy manteniendo por costumbre?","¿Qué expectativas ya no quiero cumplir?","¿Qué temo perder si cambio mis prioridades?","¿Qué espacio se abriría si dejara de perseguirlo?"],
      resultado:"Algunas transformaciones empiezan cuando dejamos de dedicar nuestra vida a objetivos que ya no tienen sentido para nosotros." },
    { id:"va24", title:"Diseñar la persona que deseas ser", inspiracion:"Viktor Frankl, Carl Rogers y Aristóteles", duracion:"15 minutos",
      conceptos:["La identidad no tiene que ser una descripción cerrada: también puede ser una orientación, la persona que deseamos construir mediante nuestras decisiones.","Frankl aporta la reflexión sobre el sentido, Rogers la congruencia, Aristóteles el desarrollo del carácter, y las tradiciones contemplativas la observación de la propia experiencia.","La identidad que construimos se expresa en la manera como vivimos nuestros valores."],
      tareas:["Completa: quiero ser una persona que, quiero que mis relaciones se caractericen por, quiero que mi trabajo represente, quiero utilizar mis capacidades para, quiero que mis decisiones reflejen, y no quiero convertirme en una persona que.","¿Quién quiero ser cuando nadie me está observando?","¿Qué cualidades quiero que definan mi vida?","¿Qué debo empezar a hacer para acercarme a esa identidad?"],
      resultado:"La identidad que construimos se expresa en la manera como vivimos nuestros valores." }
  ]},
  { id:"m9", title:"De los valores al propósito", objetivo:"Comprender cómo los valores pueden orientar el propósito, las experiencias que deseamos vivir y nuestra contribución al mundo.", lecciones:[
    { id:"va25", title:"Valores y propósito: cómo se relacionan", inspiracion:"El propósito como dirección integradora de los valores", duracion:"15 minutos",
      conceptos:["El propósito no es necesariamente una profesión, una meta económica o un único objetivo — puede entenderse como una dirección que integra lo que queremos vivir, cómo deseamos crecer y qué queremos aportar.","Los valores funcionan como criterios para construir esa dirección: el valor aprendizaje puede traducirse en experiencias de explorar culturas, en el crecimiento de desarrollar pensamiento crítico, y en la contribución de compartir conocimientos.","Los valores no determinan un único propósito, pero ayudan a construir una dirección coherente."],
      tareas:["Selecciona tus cinco valores principales y responde qué experiencias quieres vivir gracias a ellos, qué capacidades necesitas desarrollar, cómo pueden beneficiar a otras personas y qué proyectos podrían integrarlos.","¿Mi propósito refleja mis valores?","¿Estoy viviendo una dirección elegida o una expectativa externa?","¿Qué contribución deseo hacer?"],
      resultado:"Los valores no determinan un único propósito, pero ayudan a construir una dirección coherente." },
    { id:"va26", title:"Diseñar una vida que represente tus valores", inspiracion:"Coherencia vital por áreas de vida", duracion:"15 minutos",
      conceptos:["Una vida coherente no consiste en practicar cada valor perfectamente todos los días, sino en construir una estructura de decisiones en la que aquello que consideramos importante tenga espacio real.","Revisar cada área de vida (familia, salud, desarrollo personal, trabajo, finanzas, experiencias, espiritualidad, contribución) permite identificar los valores que deseas expresar, tu situación actual y la brecha existente.","Una vida coherente se construye con decisiones cotidianas, no únicamente con grandes declaraciones."],
      tareas:["Analiza cada área de tu vida e identifica los valores que deseas expresar en ella, tu situación actual, la brecha existente y una acción para reducirla.","¿Qué área de mi vida está menos alineada con mis valores?","¿Qué estoy dejando para después?","¿Qué cambio tendría mayor impacto?","¿Cómo quiero que sea un día normal de mi vida?"],
      resultado:"Una vida coherente se construye con decisiones cotidianas, no únicamente con grandes declaraciones." },
    { id:"va27", title:"La contribución: vivir más allá de uno mismo", inspiracion:"Universalismo y benevolencia (Schwartz), Jesús, Buda y Confucio", duracion:"15 minutos",
      conceptos:["El universalismo y la benevolencia, dentro de la teoría de Schwartz, representan preocupaciones por el bienestar de otras personas y de la sociedad.","Jesús, Buda, Confucio y diferentes pensadores humanistas ofrecen perspectivas distintas sobre la compasión, la responsabilidad y la convivencia.","No todas las personas tienen que contribuir de la misma manera — la contribución puede expresarse en la familia, el trabajo, la educación, la innovación, el cuidado o la participación comunitaria."],
      tareas:["Responde qué problemas del mundo te importan, qué personas quieres ayudar, qué capacidades puedes utilizar, qué contribución puedes realizar desde tu situación actual y qué legado te gustaría dejar.","¿Qué significa para mí vivir una vida útil?","¿Cómo puedo contribuir sin descuidar mi bienestar?","¿Qué impacto quiero que tengan mis decisiones?"],
      resultado:"Los valores pueden ampliar nuestra perspectiva desde el bienestar individual hacia una vida que también tenga en cuenta a los demás." }
  ]},
  { id:"m10", title:"Integrar los valores en tu vida", objetivo:"Consolidar los aprendizajes, construir un sistema personal de valores y establecer un plan de acción.", lecciones:[
    { id:"va28", title:"Construye tu sistema personal de valores", inspiracion:"Síntesis del sistema personal de valores", duracion:"15 minutos",
      conceptos:["No basta con seleccionar valores de una lista — necesitamos definir qué significan para nosotros y cómo se relacionan entre sí.","Seleccionar 5 valores centrales, 5 complementarios, 3 que deseas desarrollar y 3 comportamientos que no quieres normalizar da forma a un sistema personal completo.","Para cada valor central conviene definir: definición personal, por qué es importante, cómo se manifiesta, qué lo amenaza y qué harás para protegerlo."],
      tareas:["Construye tu sistema personal seleccionando 5 valores centrales, 5 complementarios, 3 que deseas desarrollar y 3 comportamientos que no quieres normalizar, definiendo cada valor central en profundidad.","¿Esta lista representa realmente mi vida?","¿Qué valor elegiría si solo pudiera conservar uno?","¿Qué contradicciones debo trabajar?","¿Qué valores necesitan más atención?"],
      resultado:"Tu sistema de valores debe ser personal, comprensible y aplicable." },
    { id:"va29", title:"Tu código personal de principios", inspiracion:"De los valores a los principios de actuación", duracion:"15 minutos",
      conceptos:["Un código personal es una declaración de criterios que decides utilizar para actuar — por ejemplo, «seré honesto incluso cuando reconocer un error resulte incómodo».","Estos ejemplos no son mandamientos universales: cada persona debe construir su propio código, realista y respetuoso con la dignidad de los demás.","Los principios convierten los valores en criterios de actuación concretos y aplicables."],
      tareas:["Redacta diez principios personales que expresen una decisión propia, puedan traducirse en un comportamiento, sean realistas, respeten la dignidad de otras personas y puedan revisarse cuando exista una razón importante.","¿Qué principios quiero defender?","¿Cuáles son negociables?","¿Qué haré cuando dos principios entren en conflicto?","¿Cómo reconoceré que estoy incumpliendo mi propio código?"],
      resultado:"Los principios convierten los valores en criterios de actuación." },
    { id:"va30", title:"Vivir tus valores: el compromiso de 30 días", inspiracion:"De la reflexión a la práctica sostenida", duracion:"15 minutos",
      conceptos:["El conocimiento de los valores tiene poco impacto si no influye en las decisiones — por eso el curso termina con un proceso de experimentación y seguimiento.","El plan de 30 días avanza por cuatro semanas: conciencia (revisar y registrar), acción (practicar comportamientos concretos), coherencia (analizar decisiones importantes) e integración (evaluar cambios y definir compromisos futuros).","Vivir con valores no es completar un curso: es desarrollar una práctica consciente que continúa durante toda la vida."],
      tareas:["Sigue el plan de 30 días: semana 1 revisa tus cinco valores principales y registra decisiones cotidianas; semana 2 selecciona y practica tres comportamientos; semana 3 analiza una decisión importante y revisa prioridades; semana 4 evalúa los cambios y revisa tu código personal, definiendo compromisos para los próximos 90 días.","¿Qué ha cambiado en mi manera de decidir?","¿Qué valor estoy practicando más?","¿Qué contradicción continúa presente?","¿Qué necesito mantener?","¿Qué quiero seguir desarrollando?"],
      resultado:"Vivir con valores no es completar un curso. Es desarrollar una práctica consciente que continúa durante toda la vida." }
  ]}
];
var VALORES_PROGRAM_LESSONS_FLAT = [];
VALORES_PROGRAM_MODULES.forEach(function(m){ m.lecciones.forEach(function(l){ VALORES_PROGRAM_LESSONS_FLAT.push(l); }); });
var VALORES_CONCEPT_NOTES = {
  va1: {
    0: '<p>Los valores son orientaciones relativamente duraderas sobre aquello que consideramos importante. Funcionan como criterios para evaluar alternativas, organizar prioridades y dirigir comportamientos.</p>'+
      '<p style="margin-top:10px;font-size:12px;color:var(--muted);">Referentes: Aristóteles y Shalom Schwartz.</p>',
    1: '<p>No son simples palabras positivas. Decir que valoramos la honestidad no demuestra que actuemos honestamente. El valor se vuelve significativo cuando influye en nuestras decisiones, especialmente cuando actuar de acuerdo con él tiene un coste.</p>',
    2: '<p>Alguien afirma valorar la familia, pero acepta sistemáticamente compromisos laborales que le impiden estar presente. No significa necesariamente que no valore a su familia; puede existir un conflicto entre valores, una necesidad económica o una dificultad para establecer límites. Lo importante es investigar qué está ocurriendo.</p>'
  },
  va2: {
    0: '<p>La filosofía distingue entre cosas que valoramos por sí mismas y cosas que valoramos por lo que nos permiten conseguir.</p>',
    1: '<p>El dinero puede representar seguridad, libertad, reconocimiento o capacidad de contribuir. El trabajo puede ser una fuente de ingresos, pero también una expresión de creatividad, servicio o excelencia. La pregunta importante es: ¿qué hay detrás de aquello que persigo?</p>',
    2: '<p>La cadena del porqué: «Quiero tener una empresa exitosa» → ¿por qué? «Para tener independencia económica» → ¿por qué? «Para disponer de más libertad» → ¿por qué? «Para decidir cómo utilizar mi tiempo» → ¿por qué? «Para estar presente en las experiencias que considero importantes». El valor que aparece detrás de la meta podría ser la libertad, la autonomía o la presencia.</p>'
  },
  va3: {
    0: '<p>Nuestra primera comprensión de lo correcto, importante y deseable suele desarrollarse dentro de la familia y la cultura. Algunos valores pueden convertirse en parte de nuestra identidad sin que hayamos tenido oportunidad de examinarlos.</p>'+
      '<p style="margin-top:10px;font-size:12px;color:var(--muted);">Referentes: Friedrich Nietzsche, Jiddu Krishnamurti y Confucio.</p>',
    1: '<p>Nietzsche invita a investigar el origen de los valores. Krishnamurti cuestiona el condicionamiento psicológico y cultural. Confucio, desde otra perspectiva, estudia la formación moral a través de las relaciones, la educación y las prácticas sociales.</p>',
    2: '<p>No necesitas rechazar lo que has heredado, pero sí tienes la posibilidad de examinarlo y decidir qué deseas conservar — clasificar diez valores en «aprendidos en mi familia», «de mi cultura», «de experiencias personales», «elegidos tras reflexionar» o «todavía no sé si los comparto» ayuda a ver con claridad el origen de cada uno.</p>'
  },
  va4: {
    0: '<p>Es sencillo afirmar que valoramos la salud, la familia, el aprendizaje o la libertad. La dificultad aparece cuando debemos decidir cómo distribuir nuestro tiempo, energía y dinero.</p>'+
      '<p style="margin-top:10px;font-size:12px;color:var(--muted);">Referentes: Carl Rogers.</p>',
    1: '<p>La conducta no siempre refleja de manera perfecta nuestros valores. También influyen las obligaciones, los recursos disponibles, las emociones y las circunstancias. Por eso no debemos utilizar una contradicción como motivo para juzgarnos, sino como información para comprendernos.</p>',
    2: '<p>Carl Rogers aporta la idea de congruencia: la importancia de reducir la distancia entre la experiencia, la conciencia y la expresión de uno mismo. Una auditoría de las últimas cuatro semanas —tiempo, dinero, atención, prioridades, decisiones postergadas— comparada con tus cinco valores más importantes revela esa distancia.</p>'
  },
  va5: {
    0: '<p>Los momentos de mayor satisfacción, orgullo, pérdida o frustración pueden revelar aspectos importantes de nuestra escala de valores.</p>',
    1: '<p>No significa que cada emoción identifique automáticamente un valor. Debemos investigar qué significado le damos a la experiencia.</p>',
    2: '<p>Los cinco momentos: uno de orgullo profundo, uno en que te sentiste libre, uno en que defendiste algo importante, uno en que sentiste que traicionabas tus principios, y uno en que tu vida tuvo sentido. Para cada uno: qué sucedió, qué fue lo más importante, qué valor estaba presente o amenazado, y qué aprendiste sobre ti.</p>'
  },
  va6: {
    0: '<p>La admiración puede revelar cualidades que deseamos desarrollar. El rechazo puede señalar valores que consideramos vulnerados, aunque también puede estar influido por prejuicios, experiencias pasadas o expectativas poco realistas.</p>',
    1: '<p>No copies la identidad de las personas que admiras. Identifica las cualidades que deseas incorporar — tres personas que admiras, tres comportamientos concretos de cada una y los valores que representan.</p>',
    2: '<p>Haz lo mismo en sentido contrario: tres conductas que rechazas profundamente y qué valores podrían estar siendo vulnerados. Las personas que admiramos pueden funcionar como espejos, pero la decisión sobre quién queremos ser sigue siendo nuestra.</p>'
  },
  va7: {
    0: '<p>Schwartz desarrolló una teoría que organiza los valores humanos en diez categorías motivacionales: autodirección, estimulación, hedonismo, logro, poder, seguridad, conformidad, tradición, benevolencia y universalismo.</p>'+
      '<p style="margin-top:10px;font-size:12px;color:var(--muted);">Referentes: Shalom Schwartz.</p>',
    1: '<p>La teoría propone una estructura circular. Algunos valores tienen motivaciones compatibles; otros pueden entrar en tensión: autodirección puede entrar en tensión con conformidad; logro puede entrar en tensión con benevolencia cuando la ambición perjudica relaciones cercanas; seguridad puede entrar en tensión con estimulación cuando una oportunidad implica incertidumbre.</p>',
    2: '<p>El modelo no es un test que determine quién eres. Es una herramienta para explorar motivaciones — puntuar del 1 al 10 cada categoría y explicar qué experiencias justifican cada puntuación ayuda a interpretar tus conflictos internos.</p>'
  },
  va8: {
    0: '<p>La teoría de la autodeterminación, desarrollada por Edward Deci y Richard Ryan, identifica tres necesidades psicológicas fundamentales: autonomía (sentir que nuestras acciones tienen sentido y son elegidas), competencia (sentir que podemos desarrollar capacidades y afrontar desafíos) y relación (experimentar conexión y pertenencia con otras personas).</p>'+
      '<p style="margin-top:10px;font-size:12px;color:var(--muted);">Referentes: Edward Deci y Richard Ryan.</p>',
    1: '<p>Estas necesidades no son exactamente valores, pero ayudan a entender por qué determinadas experiencias favorecen la motivación y el bienestar.</p>',
    2: '<p>Una persona puede valorar el crecimiento profesional, pero si trabaja en un entorno donde no tiene autonomía, no puede desarrollar capacidades y se siente aislada, su experiencia puede entrar en conflicto con necesidades psicológicas importantes.</p>'
  },
  va9: {
    0: '<p>La investigación psicológica ha estudiado la congruencia entre valores, decisiones y objetivos personales. La evidencia sobre clarificación de valores en contextos de decisión muestra que hacer explícitos los valores puede reducir decisiones incongruentes y conflictos decisionales.</p>',
    1: '<p>No significa que identificar valores garantice felicidad o elimine el sufrimiento. También hay investigaciones recientes sobre intervenciones de clarificación de valores y bienestar, con beneficios sobre todo cuando la reflexión se acompaña de acciones coherentes.</p>',
    2: '<p>La calidad de la evidencia y la variabilidad de los resultados deben tenerse en cuenta. Los valores no garantizan una vida sin dificultades; ofrecen criterios para decidir qué tipo de vida merece la pena construir.</p>'
  },
  va10: {
    0: '<p>Los conflictos de valores no siempre se producen entre lo correcto y lo incorrecto. Muchas veces aparecen entre dos cosas que consideramos importantes: libertad frente a seguridad, ambición frente a familia, honestidad frente a protección emocional, lealtad frente a justicia, crecimiento personal frente a estabilidad, individualidad frente a pertenencia.</p>',
    1: '<p>La filosofía moral estudia desde hace siglos este tipo de conflictos. No todos pueden resolverse con una fórmula universal.</p>',
    2: '<p>Para tres decisiones difíciles de tu vida: identifica el valor A, el valor B, qué decidiste y qué aprendiste. Madurez no significa evitar todos los conflictos, sino aprender a tomar decisiones conscientes cuando no podemos satisfacer todas nuestras prioridades.</p>'
  },
  va11: {
    0: '<p>No todos los valores tienen la misma importancia para cada persona. Además, su prioridad puede cambiar según las circunstancias y etapas de la vida.</p>',
    1: '<p>El riesgo está en crear una jerarquía rígida que no permita reconocer matices.</p>',
    2: '<p>Selecciona veinte valores importantes, redúcelos a diez y después a cinco centrales, explicando por qué cada uno merece estar en tu lista y qué podrías estar sacrificando al priorizarlo. No se trata de descubrir una clasificación perfecta, sino de reconocer tus prioridades actuales — una jerarquía de valores sirve para orientar, no para encarcelar tus decisiones.</p>'
  },
  va12: {
    0: '<p>En ocasiones, una persona puede elegir una carrera, pareja, estilo de vida o proyecto para cumplir expectativas externas. Esto no significa que toda influencia social sea negativa: la convivencia implica normas y compromisos.</p>'+
      '<p style="margin-top:10px;font-size:12px;color:var(--muted);">Referentes: Jiddu Krishnamurti, Jean-Paul Sartre y Carl Rogers.</p>',
    1: '<p>El problema aparece cuando renunciamos sistemáticamente a nuestras convicciones por miedo a no ser aceptados. Krishnamurti invita a observar el condicionamiento. Sartre plantea la responsabilidad de nuestras elecciones. Rogers permite estudiar la congruencia personal.</p>',
    2: '<p>Para tres decisiones importantes: ¿qué deseo yo?, ¿qué espera mi familia?, ¿qué espera la sociedad?, ¿qué temo que suceda si elijo de otra manera? Vivir de acuerdo con tus valores requiere reconocer la influencia externa y asumir conscientemente tus decisiones.</p>'
  },
  va13: {
    0: '<p>Un valor como la disciplina puede significar cosas diferentes para cada persona. Por eso necesitamos definir qué comportamiento representa ese valor en nuestra vida.</p>',
    1: '<p>Ejemplos: honestidad es reconocer un error aunque tenga consecuencias; respeto es escuchar sin humillar; salud es cuidar el descanso y el cuerpo; familia es estar presente y cumplir compromisos; aprendizaje es dedicar tiempo a desarrollar capacidades; contribución es utilizar conocimientos y recursos para ayudar a otros.</p>',
    2: '<p>Un diccionario personal de valores —qué significa cada uno para ti y qué comportamientos concretos lo demuestran— convierte una palabra abstracta en un criterio observable. Un valor se vuelve operativo cuando sabemos cómo expresarlo en nuestras acciones.</p>'
  },
  va14: {
    0: '<p>Las relaciones suelen generar conflictos cuando las personas tienen expectativas o prioridades diferentes. Una persona puede valorar profundamente la independencia y otra la cercanía constante — ninguna posición es automáticamente incorrecta, pero necesitan comprender sus diferencias.</p>'+
      '<p style="margin-top:10px;font-size:12px;color:var(--muted);">Referentes: Confucio, Jesús y Carl Rogers.</p>',
    1: '<p>Confucio aporta una reflexión sobre la reciprocidad y la responsabilidad interpersonal. Jesús destaca el amor y la compasión. Rogers permite estudiar la aceptación y la autenticidad en las relaciones.</p>',
    2: '<p>Evalúa qué importancia tienen para ti respeto, honestidad, confianza, lealtad, libertad, compromiso, comunicación, afecto, responsabilidad y reciprocidad, y selecciona los cinco fundamentales. Compartir una relación no exige compartir todos los valores, pero sí requiere respeto, comunicación y acuerdos.</p>'
  },
  va15: {
    0: '<p>La sociedad suele asociar el éxito con ingresos, reconocimiento, estatus o influencia. Sin embargo, cada persona puede definirlo de manera diferente.</p>'+
      '<p style="margin-top:10px;font-size:12px;color:var(--muted);">Referentes: Aristóteles, Viktor Frankl y los estoicos.</p>',
    1: '<p>Aristóteles invita a pensar en la vida buena y el desarrollo de las virtudes. Frankl permite explorar el sentido. Los estoicos cuestionan la dependencia de la reputación y de los bienes externos.</p>',
    2: '<p>Completa: para mí tener éxito significa…, el dinero representa…, no estoy dispuesto a sacrificar…, quiero que mi trabajo contribuya a… El éxito puede medirse de muchas maneras; lo importante es decidir cuáles son coherentes con la vida que queremos construir.</p>'
  },
  va16: {
    0: '<p>Los valores orientan lo que consideramos importante. Las virtudes describen cualidades del carácter que se expresan en la conducta. Ejemplo: valor justicia → virtud de actuar con equidad y rectitud → conducta de tratar de manera justa a alguien incluso cuando no nos beneficia.</p>'+
      '<p style="margin-top:10px;font-size:12px;color:var(--muted);">Referentes: Aristóteles y la clasificación VIA de fortalezas del carácter.</p>',
    1: '<p>Aristóteles es especialmente importante porque relaciona las virtudes con la práctica y la formación del carácter: la virtud se desarrolla practicándola.</p>',
    2: '<p>La clasificación VIA de fortalezas del carácter estudia 24 fortalezas agrupadas en seis virtudes amplias. Es una clasificación psicológica contemporánea, no una lista definitiva de todos los valores humanos. No basta con admirar las virtudes; necesitamos desarrollarlas mediante acciones repetidas.</p>'
  },
  va17: {
    0: '<p>El carácter no se construye únicamente con grandes decisiones. También se forma en las elecciones cotidianas: cumplir una promesa, reconocer un error, actuar con respeto o mantener un compromiso.</p>'+
      '<p style="margin-top:10px;font-size:12px;color:var(--muted);">Referentes: estoicismo, Aristóteles y Albert Bandura.</p>',
    1: '<p>Los estoicos defendían la práctica constante de la virtud. Aristóteles relacionaba el carácter con los hábitos. Bandura aporta herramientas para comprender la influencia de la autoeficacia en nuestra capacidad de actuar.</p>',
    2: '<p>Elige una virtud y practícala durante siete días, registrando situación, decisión, acción, dificultad, resultado y qué aprendiste. La identidad que deseamos construir necesita expresarse en las decisiones que repetimos.</p>'
  },
  va18: {
    0: '<p>Jung utilizó el concepto de sombra para estudiar aspectos de la personalidad que no reconocemos o que mantenemos fuera de nuestra identidad consciente.</p>'+
      '<p style="margin-top:10px;font-size:12px;color:var(--muted);">Referentes: Carl Jung.</p>',
    1: '<p>Aplicado a los valores, podemos preguntarnos si rechazamos en otros conductas que también aparecen en nosotros, o si defendemos una imagen de nosotros mismos que no coincide completamente con nuestras acciones. Esto no significa que toda crítica a los demás sea una proyección.</p>',
    2: '<p>La propuesta es utilizar la observación como una oportunidad de autoconocimiento, no como un diagnóstico — para tres valores centrales: ¿en qué situaciones los contradigo?, ¿qué justificaciones utilizo?, ¿qué emoción aparece cuando alguien me señala esa contradicción?</p>'
  },
  va19: {
    0: '<p>Cuando enfrentamos decisiones importantes, no basta con preguntar qué alternativa nos beneficia más a corto plazo. También debemos preguntar qué tipo de persona queremos ser y qué consecuencias tendrá nuestra decisión.</p>',
    1: '<p>Método de decisión en cinco pasos: definir el problema real, identificar los valores implicados, evaluar las alternativas, analizar las consecuencias para uno mismo y para los demás, elegir y asumir la responsabilidad.</p>',
    2: '<p>Puntúa cada alternativa del 1 al 10 según su coherencia con tus valores prioritarios. No utilices la puntuación como sustituto del juicio: sirve para hacer visibles los criterios que estás utilizando.</p>'
  },
  va20: {
    0: '<p>La honestidad puede costarnos una oportunidad. La libertad puede implicar incertidumbre. La lealtad puede exigir conversaciones difíciles. La ambición puede requerir disciplina y sacrificios.</p>',
    1: '<p>No todos los sacrificios son virtuosos. También es importante revisar si estamos justificando sufrimiento innecesario en nombre de un valor.</p>',
    2: '<p>Para tres valores centrales: ¿qué estoy dispuesto a hacer por este valor?, ¿qué estoy dispuesto a renunciar?, ¿qué no debería sacrificar? Los valores adquieren profundidad cuando orientan nuestras decisiones incluso en situaciones difíciles, pero no deben utilizarse para justificar cualquier sacrificio.</p>'
  },
  va21: {
    0: '<p>Una decisión puede ser coherente con nuestras prioridades y, al mismo tiempo, perjudicar injustamente a otros.</p>'+
      '<p style="margin-top:10px;font-size:12px;color:var(--muted);">Referentes: Immanuel Kant, el utilitarismo, Aristóteles y Confucio.</p>',
    1: '<p>Kant permite estudiar la dignidad humana y el deber. El utilitarismo invita a considerar las consecuencias para el bienestar general. Aristóteles aporta la prudencia práctica y Confucio la responsabilidad dentro de las relaciones.</p>',
    2: '<p>Estas perspectivas pueden llegar a conclusiones diferentes. El curso enseña a reconocer las razones de cada posición, no a fingir que existe una respuesta única para todos los dilemas — analiza una decisión difícil desde tu bienestar, desde los derechos de los demás y desde las consecuencias para todos los afectados.</p>'
  },
  va22: {
    0: '<p>Los valores pueden mantener cierta estabilidad y, al mismo tiempo, modificarse con las experiencias, la edad, las responsabilidades y los cambios de contexto.</p>'+
      '<p style="margin-top:10px;font-size:12px;color:var(--muted);">Referentes: Shalom Schwartz, Friedrich Nietzsche y Viktor Frankl.</p>',
    1: '<p>Una persona puede valorar la aventura durante una etapa y dar más importancia a la estabilidad en otra. Esto no implica necesariamente que haya perdido su esencia.</p>',
    2: '<p>Compara los valores que considerabas importantes hace diez años, los de hoy y los que deseas priorizar en los próximos diez. Cambiar prioridades no significa necesariamente traicionarse; puede ser parte del crecimiento.</p>'
  },
  va23: {
    0: '<p>A veces continuamos persiguiendo reconocimiento, éxito, estatus o aprobación porque aprendimos que eran señales de una vida valiosa.</p>',
    1: '<p>La pregunta no es si esos objetivos son malos. Es si realmente representan lo que queremos.</p>',
    2: '<p>Escribe qué has perseguido durante años, por qué comenzaste a perseguirlo, qué beneficio esperabas obtener y qué elegirías si pudieras empezar de nuevo. Algunas transformaciones empiezan cuando dejamos de dedicar nuestra vida a objetivos que ya no tienen sentido para nosotros.</p>'
  },
  va24: {
    0: '<p>La identidad no tiene que ser una descripción cerrada. También puede ser una orientación: la persona que deseamos construir mediante nuestras decisiones.</p>'+
      '<p style="margin-top:10px;font-size:12px;color:var(--muted);">Referentes: Viktor Frankl, Carl Rogers y Aristóteles.</p>',
    1: '<p>Frankl aporta la reflexión sobre el sentido. Rogers, la congruencia. Aristóteles, el desarrollo del carácter. Las tradiciones contemplativas, la observación de la propia experiencia.</p>',
    2: '<p>Completa: quiero ser una persona que…, quiero que mis relaciones se caractericen por…, no quiero convertirme en una persona que… La identidad que construimos se expresa en la manera como vivimos nuestros valores.</p>'
  },
  va25: {
    0: '<p>El propósito no es necesariamente una profesión, una meta económica o un único objetivo. Puede entenderse como una dirección que integra lo que queremos vivir, cómo deseamos crecer y qué queremos aportar.</p>',
    1: '<p>Los valores funcionan como criterios para construir esa dirección. Ejemplo: valor aprendizaje → experiencia deseada de explorar culturas y conocimientos → crecimiento de desarrollar pensamiento crítico → contribución de compartir conocimientos y ayudar a otros a aprender.</p>',
    2: '<p>Selecciona tus cinco valores principales y responde qué experiencias quieres vivir gracias a ellos, qué capacidades necesitas desarrollar y qué proyectos podrían integrarlos. Los valores no determinan un único propósito, pero ayudan a construir una dirección coherente.</p>'
  },
  va26: {
    0: '<p>Una vida coherente no consiste en practicar cada valor perfectamente todos los días. Consiste en construir una estructura de decisiones en la que aquello que consideramos importante tenga espacio real.</p>',
    1: '<p>Analiza cada área de tu vida —familia y relaciones, salud y bienestar, desarrollo personal, trabajo y proyectos, finanzas, experiencias y ocio, espiritualidad y conciencia, contribución a la sociedad— identificando los valores que deseas expresar, tu situación actual y la brecha existente.</p>',
    2: '<p>Una vida coherente se construye con decisiones cotidianas, no únicamente con grandes declaraciones.</p>'
  },
  va27: {
    0: '<p>El universalismo y la benevolencia, dentro de la teoría de Schwartz, representan preocupaciones por el bienestar de otras personas y de la sociedad.</p>',
    1: '<p>Jesús, Buda, Confucio y diferentes pensadores humanistas ofrecen perspectivas distintas sobre la compasión, la responsabilidad y la convivencia.</p>',
    2: '<p>No todas las personas tienen que contribuir de la misma manera. La contribución puede expresarse en la familia, el trabajo, la educación, la innovación, el cuidado o la participación comunitaria.</p>'
  },
  va28: {
    0: '<p>No basta con seleccionar valores de una lista. Necesitamos definir qué significan para nosotros y cómo se relacionan entre sí.</p>',
    1: '<p>Selecciona 5 valores centrales, 5 complementarios, 3 que deseas desarrollar y 3 comportamientos que no quieres normalizar.</p>',
    2: '<p>Para cada valor central, escribe: definición personal, por qué es importante, cómo se manifiesta, qué lo amenaza y qué harás para protegerlo. Tu sistema de valores debe ser personal, comprensible y aplicable.</p>'
  },
  va29: {
    0: '<p>Un código personal es una declaración de criterios que decides utilizar para actuar. Ejemplos: «Seré honesto incluso cuando reconocer un error resulte incómodo»; «No confundiré éxito económico con valor personal».</p>',
    1: '<p>Estos son ejemplos, no mandamientos universales. Cada persona debe construir su propio código.</p>',
    2: '<p>Redacta diez principios personales. Cada uno debe expresar una decisión propia, poder traducirse en un comportamiento, ser realista y respetar la dignidad de otras personas. Los principios convierten los valores en criterios de actuación.</p>'
  },
  va30: {
    0: '<p>El conocimiento de los valores tiene poco impacto si no influye en las decisiones. La última lección convierte el curso en un proceso de experimentación y seguimiento.</p>',
    1: '<p>Plan de 30 días: semana 1 conciencia (revisar valores, registrar decisiones), semana 2 acción (practicar comportamientos concretos), semana 3 coherencia (analizar una decisión importante), semana 4 integración (evaluar cambios, revisar el código personal).</p>',
    2: '<p>Vivir con valores no es completar un curso. Es desarrollar una práctica consciente que continúa durante toda la vida.</p>'
  }
};

var CREENCIAS_PROGRAM_MODULES = tvProgModules("creencias") /* Programas v2: pilares del documento (TV_PROGRAMAS.creencias) */;
var CREENCIAS_PROGRAM_LESSONS_FLAT = [];
CREENCIAS_PROGRAM_MODULES.forEach(function(m){ m.lecciones.forEach(function(l){ CREENCIAS_PROGRAM_LESSONS_FLAT.push(l); }); });
/* "Conoce más" — notas de profundización por lección de Creencias, mismo formato que
   PURPOSE_CONCEPT_NOTES: {leccionId: {indiceConcepto: "<html>"}}. Vacío por ahora — solo los
   conceptos con una nota aquí muestran el botón "Conoce más". */
var CREENCIAS_CONCEPT_NOTES = {} /* Programas v2: cada concepto trae su explicación completa en la lección */;

/* ---------- Mentalidad: sección aparte en ICP Inicio, debajo de los 4 pilares principales.
   Cada tema (Gratitud, Abundancia, Emociones, Perdón, Visualización) es su propio programa
   independiente de 15-19 lecciones, mismo motor que Propósito/Valores/Creencias. ---------- */
var GRATITUD_ICP_PROGRAM_MODULES = tvProgModules("gratitud") /* Programas v2: pilares del documento (TV_PROGRAMAS.gratitud) */;
var GRATITUD_ICP_PROGRAM_LESSONS_FLAT = [];
GRATITUD_ICP_PROGRAM_MODULES.forEach(function(m){ m.lecciones.forEach(function(l){ GRATITUD_ICP_PROGRAM_LESSONS_FLAT.push(l); }); });

var ABUNDANCIA_ICP_PROGRAM_MODULES = tvProgModules("abundancia") /* Programas v2: pilares del documento (TV_PROGRAMAS.abundancia) */;
var ABUNDANCIA_ICP_PROGRAM_LESSONS_FLAT = [];
ABUNDANCIA_ICP_PROGRAM_MODULES.forEach(function(m){ m.lecciones.forEach(function(l){ ABUNDANCIA_ICP_PROGRAM_LESSONS_FLAT.push(l); }); });

var VISUALIZACION_ICP_PROGRAM_MODULES = tvProgModules("manifestacion") /* Programas v2: pilares del documento (TV_PROGRAMAS.manifestacion) */;
var VISUALIZACION_ICP_PROGRAM_LESSONS_FLAT = [];
VISUALIZACION_ICP_PROGRAM_MODULES.forEach(function(m){ m.lecciones.forEach(function(l){ VISUALIZACION_ICP_PROGRAM_LESSONS_FLAT.push(l); }); });

var PERDON_ICP_PROGRAM_MODULES = [
  { id:"m1", title:"Comprende el significado del perdón", objetivo:"Comprender qué significa perdonar, qué dimensiones intervienen en este proceso y por qué es diferente de otras respuestas ante una ofensa.", lecciones:[
    { id:"p1", title:"¿Qué es realmente el perdón?", inspiracion:"Robert Enright, Everett Worthington y Pamela Hieronymi", duracion:"15 minutos",
      conceptos:["El perdón es una transformación de las motivaciones, emociones y actitudes hacia quien causó el daño, que reduce la dominación del resentimiento y del deseo de venganza.","Perdonar no requiere negar el daño: puedes reconocer que fuiste tratado injustamente y, aun así, decidir no organizar el resto de tu vida alrededor de esa ofensa.","Filosóficamente, perdonar no exige dejar de considerar que la conducta del otro fue incorrecta."],
      tareas:["Piensa en una situación en la que alguien te haya hecho daño y describe qué significa para ti perdonar en ese caso concreto.","¿Qué significa para mí perdonar?","¿Qué creo que tendría que suceder para poder perdonar?","¿Confundo perdonar con permitir que alguien vuelva a entrar en mi vida?","¿Puedo reconocer que alguien actuó mal sin desear que sufra?","¿Qué parte de mí se resiste a la posibilidad de perdonar?"],
      resultado:"Perdonar no es borrar la historia ni negar la responsabilidad: es transformar nuestra relación con una ofensa." },
    { id:"p2", title:"Perdonar, olvidar, aceptar, excusar y reconciliarse", inspiracion:"Pamela Hieronymi, Jeffrie Murphy y la American Psychological Association", duracion:"15 minutos",
      conceptos:["Perdonar, olvidar, aceptar, excusar, reconciliarse, confiar y poner límites son procesos distintos que solemos confundir.","El perdón y la reconciliación no son equivalentes: reconciliarse requiere condiciones relacionales que el perdón individual no puede garantizar por sí solo.","Puedes trabajar el resentimiento hacia alguien y, aun así, decidir terminar la relación con esa persona."],
      tareas:["Escribe una experiencia difícil y responde qué significaría para ti perdonar, aceptar, olvidar y reconciliarte en esa situación.","¿Qué espero que ocurra cuando digo que quiero perdonar?","¿Necesito recuperar una relación para sentir que he perdonado?","¿Qué diferencias existen entre aceptar lo ocurrido y justificarlo?","¿Qué límites seguirían siendo necesarios?"],
      resultado:"Comprender las diferencias permite evitar que el perdón se convierta en una obligación de tolerar comportamientos dañinos." },
    { id:"p3", title:"El perdón como decisión y como proceso emocional", inspiracion:"Everett Worthington y Robert Enright", duracion:"15 minutos",
      conceptos:["El perdón decisional es el compromiso de no actuar desde la venganza; el perdón emocional es la transformación progresiva de las emociones hostiles — y no siempre ocurren al mismo tiempo.","El modelo REACH de Worthington distingue las decisiones relacionadas con el perdón del proceso de perdón emocional, en cinco etapas.","Puedes decidir no vengarte y, aun así, seguir sintiendo dolor al recordar lo sucedido — eso no significa que hayas fracasado."],
      tareas:["Identifica qué parte del proceso estás viviendo: ¿he decidido no vengarme?, ¿sigo sintiendo resentimiento?, ¿qué emociones permanecen?, ¿qué necesitaría para continuar avanzando?","¿Estoy intentando obligarme a sentir algo que todavía no siento?","¿Qué diferencia hay entre decidir perdonar y sentir que he perdonado?","¿Puedo avanzar sin exigir que mis emociones cambien inmediatamente?"],
      resultado:"Comienza a registrar tus actividades diarias. Este será el primer paso para observar, comprender y analizar cada instante de tu vida." }
  ]},
  { id:"m2", title:"Comprende el dolor y las heridas emocionales", objetivo:"Comprender qué sucede cuando vivimos una experiencia dolorosa y por qué algunas ofensas siguen influyendo en nuestra vida.", lecciones:[
    { id:"p4", title:"El dolor: qué ocurre cuando alguien nos hace daño", inspiracion:"Naomi Eisenberger y Matthew Lieberman", duracion:"15 minutos",
      conceptos:["Cuando alguien nos hace daño no solo vivimos el acontecimiento: también podemos perder seguridad, confianza, pertenencia o dignidad.","Conviene distinguir el acontecimiento, la interpretación, las emociones, las necesidades afectadas y las consecuencias posteriores.","La neurociencia estudia cómo procesamos el dolor social y el rechazo, pero el dolor emocional y el físico comparten algunos procesos sin ser idénticos."],
      tareas:["Reconstruye una experiencia dolorosa sin juzgarte: qué ocurrió, qué perdiste, qué necesidad fue afectada, qué sentiste y qué significado le diste.","¿Qué fue exactamente lo que más me dolió?","¿Qué esperaba que sucediera y no ocurrió?","¿Qué necesidad personal quedó afectada?","¿Qué parte del dolor sigue presente?"],
      resultado:"Comprender qué nos dolió permite trabajar sobre la experiencia real, no solamente sobre la historia que repetimos mentalmente." },
    { id:"p5", title:"Las emociones: rabia, tristeza, decepción y resentimiento", inspiracion:"Paul Ekman y Robert Plutchik", duracion:"15 minutos",
      conceptos:["La rabia puede señalar una injusticia o una vulneración de límites; la tristeza, una pérdida; la decepción, la distancia entre lo esperado y lo ocurrido.","La vergüenza afecta a cómo nos vemos a nosotros mismos, la culpa señala que creemos haber actuado contra nuestros valores, y el resentimiento es una hostilidad persistente ante una ofensa percibida.","No todas las emociones necesitan eliminarse: la rabia puede ser una señal legítima de que necesitamos protegernos o exigir responsabilidades."],
      tareas:["Crea un mapa emocional de una experiencia: emoción, intensidad del 1 al 10, situación que la activa, pensamiento asociado, necesidad que expresa y respuesta que elegiste.","¿Qué emoción me cuesta más reconocer?","¿Qué emoción intento ocultar?","¿Qué me está señalando mi rabia?","¿Qué necesito expresar o proteger?"],
      resultado:"Trabajar el perdón no significa reprimir las emociones, sino comprenderlas y aprender a responder ante ellas." },
    { id:"p6", title:"La historia que construimos alrededor del dolor", inspiracion:"Carl Jung, Dan McAdams y Viktor Frankl", duracion:"15 minutos",
      conceptos:["Una experiencia dolorosa puede convertirse en parte de nuestra identidad: «me traicionaron» puede volverse «no se puede confiar en nadie».","La psicología narrativa estudia cómo organizamos nuestra identidad mediante las historias que contamos sobre nuestra vida.","El objetivo no es negar la experiencia, sino evitar que un solo acontecimiento defina completamente quiénes somos."],
      tareas:["Escribe dos versiones de una experiencia: la historia que te has contado hasta ahora, y una interpretación que incorpore todos los hechos, tu aprendizaje y tus posibilidades de hoy.","¿Qué historia repito sobre lo que me ocurrió?","¿Qué parte de mi identidad he construido alrededor de esa experiencia?","¿Qué otras dimensiones de mi vida estoy dejando fuera?","¿Cómo puedo reconocer el pasado sin vivir definido por él?"],
      resultado:"Nuestra historia merece ser reconocida, pero no tiene por qué convertirse en una prisión." }
  ]},
  { id:"m3", title:"El resentimiento: cómo se mantiene y cómo nos afecta", objetivo:"Comprender qué es el resentimiento, cómo se alimenta y qué podemos hacer para dejar de vivir emocionalmente vinculados a una ofensa.", lecciones:[
    { id:"p7", title:"¿Qué es el resentimiento y por qué permanece?", inspiracion:"Friedrich Nietzsche, Pamela Hieronymi, Peter Strawson y Robert Enright", duracion:"15 minutos",
      conceptos:["El resentimiento es una respuesta persistente ante una ofensa, que puede incluir rabia, hostilidad y deseo de que el responsable reconozca el daño.","Se mantiene mediante recuerdos recurrentes, pensamientos repetitivos, fantasías de venganza, interpretaciones rígidas, falta de reconocimiento o contacto continuado con quien causó el daño.","No todo recuerdo doloroso es resentimiento, y no toda persistencia emocional significa que no hayamos avanzado."],
      tareas:["Identifica una ofensa que siga ocupando espacio mental y registra cuándo aparece, qué la activa, qué pensamientos se repiten, qué emoción produce y qué haces después.","¿Qué situaciones siguen despertando resentimiento?","¿Qué sigo esperando de la persona que me hizo daño?","¿Qué necesito que sea reconocido?","¿Qué parte de mi vida está ocupando esta experiencia?"],
      resultado:"El resentimiento puede mantener viva la relación psicológica con una ofensa, incluso cuando el acontecimiento ya terminó." },
    { id:"p8", title:"La venganza: cuando el dolor busca producir más dolor", inspiracion:"Friedrich Nietzsche, Séneca y Aristóteles", duracion:"15 minutos",
      conceptos:["Conviene diferenciar justicia (responsabilidades y consecuencias proporcionales), reparación (corregir el daño), protección (evitar que se repita) y venganza (buscar que el otro sufra).","La justicia puede ser necesaria aunque no exista perdón; la venganza, en cambio, tiende a mantener el conflicto y generar nuevos daños.","La crítica de Nietzsche a ciertas formas de moralidad construidas desde el resentimiento no debe confundirse con una defensa de la crueldad ni con negar toda justicia."],
      tareas:["Analiza una situación en la que hayas deseado que alguien sufriera por lo que hizo.","¿Busco justicia o quiero que la otra persona sufra?","¿Qué reparación sería razonable?","¿Qué consecuencias tendría actuar desde la venganza?","¿Cómo puedo defender mis derechos sin convertirme en aquello que rechazo?"],
      resultado:"Renunciar a la venganza no significa renunciar a la justicia." },
    { id:"p9", title:"El precio de permanecer atados a una ofensa", inspiracion:"Everett Worthington y Robert Enright", duracion:"15 minutos",
      conceptos:["Cuando una experiencia domina nuestros pensamientos, puede afectar nuestra atención, nuestras relaciones y nuestra capacidad de disfrutar otras experiencias.","Podemos desconfiar de quienes no nos han dañado, revivir discusiones o evitar relaciones por interpretar lo nuevo desde heridas antiguas.","Existen asociaciones entre el perdón y ciertos indicadores de bienestar, pero no debe interpretarse como prueba de que el resentimiento sea la causa única de una enfermedad."],
      tareas:["Realiza un balance personal: cuánto tiempo dedico a recordar la ofensa, qué actividades o relaciones se ven afectadas, qué oportunidades he dejado de vivir y qué energía recuperaría si ocupara menos espacio.","¿Qué me cuesta mantener este resentimiento?","¿Qué parte de mi vida estoy posponiendo?","¿Qué estoy esperando que ocurra para poder continuar?","¿Puedo empezar a vivir mejor aunque nunca reciba una disculpa?"],
      resultado:"Recuperar nuestra vida no siempre depende de que el pasado cambie, sino de que deje de dirigir todas nuestras decisiones." }
  ]},
  { id:"m4", title:"Aprende a perdonar a los demás", objetivo:"Conocer diferentes formas de trabajar el perdón hacia las personas que nos han causado daño.", lecciones:[
    { id:"p10", title:"La decisión de no vivir desde la venganza", inspiracion:"Epicteto, Marco Aurelio y Albert Ellis", duracion:"15 minutos",
      conceptos:["Epicteto distinguía entre lo que depende de nosotros y lo que no — no podemos controlar el arrepentimiento ajeno, pero sí examinar nuestras propias decisiones.","Esto no significa controlar inmediatamente nuestras emociones ni eliminar el dolor por pura voluntad.","No podemos cambiar lo que otra persona hizo, pero sí trabajar para que esa experiencia no determine todas nuestras respuestas futuras."],
      tareas:["Divide una hoja en dos columnas: lo que no depende de mí, y lo que sí puedo decidir o intentar.","¿Qué sigo intentando controlar de la otra persona?","¿Qué necesito dejar de esperar?","¿Qué decisiones están en mis manos?","¿Qué respuesta sería coherente con mis valores?"],
      resultado:"Recuperar capacidad de decisión no significa aceptar la injusticia; significa dejar de entregarle todas nuestras decisiones." },
    { id:"p11", title:"La empatía: comprender sin justificar", inspiracion:"Carl Rogers, Martin Hoffman y la tradición budista de la compasión", duracion:"15 minutos",
      conceptos:["La empatía permite intentar comprender la perspectiva, las emociones y las circunstancias de otra persona — comprender no significa aprobar.","Podemos descubrir que alguien actuó desde el miedo, la inmadurez o sus propias heridas, sin concluir que su conducta fue aceptable.","La empatía no debe usarse para obligar a una víctima a comprender al responsable cuando todavía necesita protección o distancia."],
      tareas:["Escribe tres posibles explicaciones de la conducta de esa persona, diferenciando hechos conocidos de hipótesis.","¿Qué sé realmente sobre las circunstancias de esa persona?","¿Qué estoy suponiendo?","¿Puedo comprender sin justificar?","¿Qué responsabilidad sigue teniendo por sus decisiones?"],
      resultado:"La empatía puede ampliar nuestra comprensión, pero no elimina la responsabilidad ni sustituye los límites." },
    { id:"p12", title:"El modelo REACH: un proceso estructurado de perdón", inspiracion:"Everett Worthington", duracion:"15 minutos",
      conceptos:["El modelo REACH propone cinco etapas: recordar la ofensa, empatizar, ofrecer el perdón como un regalo altruista, comprometerse y mantener el compromiso.","Ofrecer el perdón como un regalo altruista implica reflexionar sobre ocasiones en que nosotros también hemos recibido comprensión o perdón.","El modelo no exige reconciliación ni debe usarse para procesar situaciones de abuso o peligro sin el apoyo adecuado."],
      tareas:["Aplica las cinco etapas a una ofensa de intensidad manejable, sin elegir necesariamente la experiencia más dolorosa de tu vida.","¿Puedo describir lo ocurrido sin minimizarlo?","¿Qué puedo comprender de la otra persona?","¿He recibido alguna vez comprensión por mis errores?","¿Qué decisión quiero tomar?","¿Qué haré cuando reaparezca el resentimiento?"],
      resultado:"El perdón puede trabajarse mediante pasos concretos, pero no existe obligación de completar el proceso en un plazo determinado." }
  ]},
  { id:"m5", title:"Aprende a perdonarte a ti mismo", objetivo:"Comprender la culpa, la vergüenza y la responsabilidad personal, y aprender a transformar los errores sin negarlos.", lecciones:[
    { id:"p13", title:"La culpa, la vergüenza y el arrepentimiento", inspiracion:"June Tangney, Carl Rogers, Paul Gilbert y Aristóteles", duracion:"15 minutos",
      conceptos:["La culpa suele referirse a una conducta («hice algo que considero incorrecto»); la vergüenza se extiende a la identidad («soy una persona indigna»).","El arrepentimiento implica reconocer que desearíamos haber actuado de otra manera, y puede motivar la reparación y el cambio.","Cuando estas emociones se vuelven persistentes o desproporcionadas, pueden dificultar el aprendizaje en vez de facilitarlo."],
      tareas:["Analiza un error personal: qué hice, qué consecuencias tuvo, qué responsabilidad me corresponde, qué siento y qué podría reparar.","¿Me arrepiento de una acción o estoy condenando toda mi persona?","¿Qué responsabilidad me corresponde realmente?","¿Estoy exagerando mi responsabilidad?","¿Qué necesito aprender?"],
      resultado:"Reconocer un error no requiere destruir nuestra autoestima." },
    { id:"p14", title:"Asumir la responsabilidad y reparar el daño", inspiracion:"Aristóteles y Viktor Frankl", duracion:"15 minutos",
      conceptos:["Perdonarse no consiste en decir «todo está bien» cuando hemos causado daño.","Un proceso responsable incluye reconocer lo sucedido, evitar excusas, comprender las consecuencias, pedir disculpas, reparar cuando sea posible y modificar el comportamiento.","La responsabilidad debe ser proporcional a nuestra participación real — no debemos asumir culpas que corresponden a otras personas."],
      tareas:["Redacta una carta de responsabilidad que incluya qué hice, qué impacto pudo tener, qué reconozco, qué puedo reparar y qué haré diferente.","¿Qué parte del daño fue responsabilidad mía?","¿Qué estoy evitando reconocer?","¿Qué reparación sería posible?","¿Estoy dispuesto a cambiar aunque no reciba reconocimiento?"],
      resultado:"El autoperdón más sólido se construye junto a la responsabilidad y la transformación del comportamiento." },
    { id:"p15", title:"Aprender a perdonarte sin justificar tus errores", inspiracion:"Kristin Neff, Carl Rogers y Paul Gilbert", duracion:"15 minutos",
      conceptos:["El autoperdón implica modificar la relación con una conducta pasada, sin negar que pudo ser incorrecta.","La autocompasión de Kristin Neff incluye tres dimensiones: amabilidad hacia uno mismo, reconocimiento de la humanidad compartida y atención equilibrada a la experiencia.","La autocompasión no significa complacencia: podemos tratarnos con respeto y, al mismo tiempo, exigirnos cambios."],
      tareas:["Escribe una carta a ti mismo como si hablaras con alguien a quien quieres y que ha cometido el mismo error.","¿Qué me sigo reprochando?","¿Qué habría necesitado saber o comprender entonces?","¿Qué he aprendido desde aquella experiencia?","¿Puedo responsabilizarme sin castigarme indefinidamente?","¿Qué necesito hacer para seguir adelante?"],
      resultado:"Perdonarte no significa borrar tu responsabilidad; significa permitirte aprender y construir una vida distinta." }
  ]},
  { id:"m6", title:"El perdón desde la filosofía y la espiritualidad", objetivo:"Descubrir cómo distintas tradiciones han interpretado el perdón, la compasión, la ira, la justicia y la libertad interior.", lecciones:[
    { id:"p16", title:"Los estoicos: libertad interior frente a las ofensas", inspiracion:"Epicteto, Séneca, Marco Aurelio y Musonio Rufo", duracion:"15 minutos",
      conceptos:["Epicteto enseñaba a distinguir entre lo que depende de nosotros y lo que no; Séneca analizó la ira como una pasión que puede alterar nuestro juicio.","Estas enseñanzas no deben interpretarse como una orden de tolerar abusos o renunciar a exigir justicia.","La libertad interior consiste en desarrollar una respuesta consciente, no en fingir que nada nos afecta."],
      tareas:["Escribe una situación dolorosa y separa el hecho, tu interpretación, lo que depende de ti, lo que no depende de ti y la respuesta más coherente con tus valores.","¿Qué parte de mi sufrimiento procede del hecho y qué parte de mis interpretaciones?","¿Qué puedo controlar realmente?","¿Cómo respondería si no necesitara demostrar nada?","¿Qué sería actuar con dignidad?"],
      resultado:"El estoicismo ofrece herramientas para responder con conciencia, sin confundir fortaleza con insensibilidad." },
    { id:"p17", title:"Buda, Jesús y la compasión: diferentes caminos hacia el perdón", inspiracion:"Jesús de Nazaret y Buda", duracion:"15 minutos",
      conceptos:["Jesús enseña el amor a los enemigos, la misericordia y el perdón, cuestionando la lógica de responder al daño con más daño — sin que esto signifique permitir cualquier conducta.","En el budismo, el odio y la aversión se consideran fuentes de sufrimiento, y la compasión busca transformar la relación con los demás y con la propia mente.","La tradición budista no siempre usa el concepto de perdón en el mismo sentido que la tradición cristiana — conviene no confundir ambos sistemas."],
      tareas:["Reflexiona sobre la diferencia entre compasión y permisividad.","¿Puedo desear que una persona deje de hacer daño sin aprobar lo que hizo?","¿Qué significa amar sin permitir que me dañen?","¿Qué relación existe entre compasión y libertad?","¿Puedo tratarme a mí mismo con la misma compasión que intento ofrecer a otros?"],
      resultado:"La compasión no necesita negar el daño para buscar una respuesta menos destructiva." },
    { id:"p18", title:"Nietzsche, Kant y la filosofía de la justicia: ¿debemos perdonar siempre?", inspiracion:"Friedrich Nietzsche, Immanuel Kant y Aristóteles", duracion:"15 minutos",
      conceptos:["Nietzsche examinó cómo la impotencia puede transformarse en condena moral, invitando a reflexionar sobre la afirmación de la vida y la superación del pasado.","Desde una perspectiva kantiana, no deberíamos convertir a una persona en un mero instrumento de nuestra venganza, pero tampoco abandonar la justicia y la responsabilidad.","Aristóteles estudió la ira y la moderación, pero no formuló una teoría moderna del perdón interpersonal — no debemos atribuirle una doctrina que no desarrolló."],
      tareas:["Analiza tres escenarios — un error menor con disculpa, una conducta dañina repetida sin arrepentimiento y un daño grave e irreparable — y reflexiona qué significaría perdonar en cada caso.","¿Existe alguna situación en la que no deba exigirse el perdón?","¿Qué diferencia hay entre perdonar y absolver?","¿Puede el perdón convertirse en una forma de injusticia?","¿Qué responsabilidades deben mantenerse después de perdonar?"],
      resultado:"El perdón no debe convertirse en un dogma moral: necesita considerar la dignidad, la seguridad, la justicia y el contexto." }
  ]},
  { id:"m7", title:"Reconstruye tu relación con los demás", objetivo:"Comprender cómo el perdón se relaciona con la confianza, los límites, las disculpas y la reconstrucción de las relaciones.", lecciones:[
    { id:"p19", title:"La confianza después de una ofensa", inspiracion:"John Gottman y Carl Rogers", duracion:"15 minutos",
      conceptos:["La confianza no se recupera solo con una decisión emocional — necesita comportamientos consistentes, transparencia, responsabilidad y tiempo.","Perdón, confianza y reconciliación son procesos distintos: transformar nuestra respuesta a la ofensa, esperar que la otra persona actúe de manera fiable, y decidir mutuamente reconstruir la relación.","Una disculpa puede ser un primer paso, pero la confianza requiere evidencias sostenidas en el tiempo."],
      tareas:["Evalúa una relación que ha sufrido una ruptura de confianza: qué ocurrió, si se ha reconocido el daño, qué comportamientos han cambiado, qué condiciones necesitarías para volver a confiar y si realmente quieres reconstruir la relación.","¿Qué diferencia hay entre querer perdonar y querer continuar una relación?","¿Qué pruebas necesito para confiar?","¿Estoy ignorando señales importantes por miedo a perder a alguien?","¿Qué decisión respeta mejor mi dignidad?"],
      resultado:"El perdón puede ser personal; la confianza debe construirse mediante hechos." },
    { id:"p20", title:"Aprender a establecer límites sin vivir desde el resentimiento", inspiracion:"Nedra Glover Tawwab y Carl Rogers", duracion:"15 minutos",
      conceptos:["Los límites son decisiones y acuerdos que protegen nuestra integridad física, emocional y relacional.","Pueden incluir limitar temas de conversación, reducir el contacto, terminar una relación o recurrir a mecanismos legales cuando sea necesario.","Un límite no es un castigo ni una forma de venganza: es una decisión sobre lo que estamos dispuestos a aceptar."],
      tareas:["Redacta tres límites que necesitas establecer en tu vida.","¿Qué comportamientos no quiero seguir aceptando?","¿Qué límites no he comunicado?","¿Qué temo que ocurra si los establezco?","¿Qué diferencia hay entre protegerme y castigar a alguien?"],
      resultado:"Perdonar no requiere renunciar a los límites; una relación sana necesita respeto y responsabilidad." },
    { id:"p21", title:"Las disculpas, el arrepentimiento y la reparación", inspiracion:"Aaron Lazare y Everett Worthington", duracion:"15 minutos",
      conceptos:["Una disculpa significativa suele incluir reconocer lo ocurrido, asumir la responsabilidad, mostrar comprensión del impacto, expresar arrepentimiento, proponer una reparación y modificar el comportamiento.","Una disculpa no garantiza el perdón — la persona dañada conserva el derecho a decidir cómo responder.","No es necesario esperar una disculpa para empezar a trabajar el propio bienestar, aunque la ausencia de reconocimiento puede hacer el proceso más difícil."],
      tareas:["Analiza una disculpa que hayas recibido o que necesites ofrecer.","¿La persona reconoce realmente lo que hizo?","¿Está asumiendo la responsabilidad?","¿Qué comportamientos deberían cambiar?","¿Qué necesito para considerar una reconciliación?","¿Estoy dispuesto a pedir disculpas sin exigir que me perdonen?"],
      resultado:"Las palabras pueden abrir una puerta, pero la responsabilidad se demuestra mediante acciones." }
  ]},
  { id:"m8", title:"Transforma el perdón en libertad interior", objetivo:"Convertir los aprendizajes en una transformación de nuestra relación con el pasado, las emociones y la vida presente.", lecciones:[
    { id:"p22", title:"Soltar el pasado sin negar lo que ocurrió", inspiracion:"Eckhart Tolle y Viktor Frankl", duracion:"15 minutos",
      conceptos:["Soltar no significa borrar los recuerdos ni dejar de considerar importante lo que ocurrió.","Significa desarrollar una relación diferente con la experiencia: reconocerla, aprender de ella y reducir su capacidad para dirigir nuestras decisiones actuales.","El perdón puede disminuir la hostilidad y el resentimiento, pero no siempre elimina la tristeza o el recuerdo."],
      tareas:["Escribe lo que ocurrió, lo que ya no puedes cambiar, lo que todavía necesitas proteger y lo que puedes construir a partir de hoy.","¿Qué sigo intentando cambiar del pasado?","¿Qué necesito dejar de esperar?","¿Qué aprendizaje quiero conservar?","¿Qué parte de mi vida merece ahora más atención?"],
      resultado:"Soltar no es negar la historia; es dejar de exigir que el pasado sea diferente para poder vivir el presente." },
    { id:"p23", title:"Aceptación y libertad interior", inspiracion:"Epicteto, Marco Aurelio y Viktor Frankl", duracion:"15 minutos",
      conceptos:["Aceptar una experiencia significa reconocer que ocurrió y que forma parte de nuestra historia — no que estuvo bien ni que debamos renunciar a la justicia.","La filosofía estoica distingue entre los acontecimientos y nuestros juicios sobre ellos; Frankl reflexionó sobre la libertad de adoptar una actitud ante circunstancias que no siempre podemos modificar.","En situaciones de violencia, enfermedad o injusticia, la acción, la protección y el apoyo externo también son fundamentales — estas ideas deben aplicarse con sensibilidad."],
      tareas:["Identifica una circunstancia que no puedes modificar y tres decisiones que sí puedes tomar.","¿Qué realidad estoy resistiendo?","¿Qué diferencia hay entre aceptar y aprobar?","¿Qué puedo hacer para protegerme?","¿Qué actitud quiero desarrollar ante lo que no puedo cambiar?"],
      resultado:"Aceptar la realidad es un punto de partida para actuar, no una obligación de resignarse." },
    { id:"p24", title:"Recuperar el presente y reconstruir la propia vida", inspiracion:"Viktor Frankl", duracion:"15 minutos",
      conceptos:["Una experiencia dolorosa puede ocupar una parte importante de nuestra atención, pero nuestra identidad y nuestra vida incluyen mucho más que esa experiencia.","Podemos recuperar espacio para relaciones significativas, proyectos, aprendizaje, salud, experiencias nuevas, contribución y propósito.","El concepto de sentido de Frankl y la atención plena pueden ayudarnos a observar pensamientos y emociones sin reaccionar automáticamente."],
      tareas:["Diseña una semana en la que dediques tiempo a tres actividades que representen lo que realmente valoras.","¿Qué parte de mi vida he dejado en segundo plano?","¿Qué quiero volver a experimentar?","¿Qué personas y proyectos merecen mi atención?","¿Cómo sería mi vida si esta experiencia dejara de ocupar el centro?"],
      resultado:"Avanzar no significa dejar de recordar, sino volver a participar plenamente en la vida." }
  ]},
  { id:"m9", title:"Integra el perdón en tu filosofía de vida", objetivo:"Integrar el conocimiento adquirido en una filosofía personal basada en la responsabilidad, la compasión, la justicia y la libertad.", lecciones:[
    { id:"p25", title:"La persona que quiero ser cuando alguien me hace daño", inspiracion:"Marco Aurelio, Séneca, Aristóteles y Carl Rogers", duracion:"15 minutos",
      conceptos:["No siempre podemos decidir cómo nos tratan los demás, pero podemos desarrollar criterios conscientes para responder.","El objetivo no es dejar de sentir rabia nunca, sino desarrollar la capacidad de decidir qué hacer con ella.","Podemos protegernos sin deshumanizar al otro, y ser firmes sin dejar de ser justos."],
      tareas:["Define cinco principios que quieras aplicar cuando alguien te haga daño.","¿Qué tipo de persona quiero ser en los conflictos?","¿Qué valores no quiero sacrificar?","¿Cómo puedo ser firme sin ser cruel?","¿Qué diferencia existe entre fortaleza y dureza emocional?"],
      resultado:"El perdón puede formar parte de una filosofía de vida, siempre que se integre con la dignidad y la justicia." },
    { id:"p26", title:"Compasión, responsabilidad y contribución", inspiracion:"Buda, Jesús de Nazaret, Viktor Frankl y Martin Luther King Jr.", duracion:"15 minutos",
      conceptos:["La compasión reconoce el sufrimiento propio y ajeno; la responsabilidad recuerda que nuestras acciones tienen consecuencias; la justicia protege los derechos y la dignidad.","No podemos construir relaciones sanas si la compasión significa permitir cualquier comportamiento.","Tampoco podemos construir una convivencia sana si toda equivocación conduce a la condena permanente — ambas dimensiones deben convivir."],
      tareas:["Reflexiona sobre cómo puedes aplicar el aprendizaje del perdón en tu familia, trabajo y comunidad.","¿Cómo puedo ofrecer comprensión sin renunciar a mis límites?","¿Qué responsabilidad tengo en los conflictos que he vivido?","¿Cómo puedo ayudar a evitar que el daño se repita?","¿Qué ejemplo quiero transmitir a las personas que me rodean?"],
      resultado:"La compasión y la responsabilidad no son opuestas: juntas pueden contribuir a relaciones más humanas y justas." },
    { id:"p27", title:"Mi filosofía personal del perdón", inspiracion:"Robert Enright, Everett Worthington y Viktor Frankl", duracion:"15 minutos",
      conceptos:["El perdón no tiene que ser una obligación universal ni una meta que debamos alcanzar en todas las circunstancias — puede ser una decisión, un proceso, una práctica o una manera de relacionarnos con las ofensas.","Una filosofía personal del perdón debe permitirte reconocer el daño, exigir responsabilidades, proteger tu dignidad y trabajar el resentimiento cuando estés preparado.","También incluye perdonarte por tus propios errores, reconstruir relaciones cuando existan condiciones, y continuar viviendo sin quedar definido por el pasado."],
      tareas:["Completa tu declaración personal sobre el perdón: lo que has comprendido, las experiencias que todavía necesitas procesar, los resentimientos que quieres trabajar, las responsabilidades que debes asumir, los límites que necesitas mantener, las relaciones que quieres reconstruir si existen condiciones, los errores por los que necesitas perdonarte, la persona que quieres ser ante los conflictos, los principios que quieres transmitir y tu compromiso con una vida más consciente.","¿Qué ha cambiado en mi comprensión del perdón?","¿Qué necesito dejar de exigir al pasado?","¿Qué responsabilidades quiero asumir?","¿Qué límites necesito proteger?","¿Qué significa para mí vivir en libertad interior?"],
      resultado:"El verdadero aprendizaje no consiste en perdonar a todo el mundo, sino en desarrollar la capacidad de responder al dolor sin perder nuestra dignidad, nuestros valores ni nuestra libertad de construir el futuro." }
  ]}
];
var PERDON_ICP_PROGRAM_LESSONS_FLAT = [];
PERDON_ICP_PROGRAM_MODULES.forEach(function(m){ m.lecciones.forEach(function(l){ PERDON_ICP_PROGRAM_LESSONS_FLAT.push(l); }); });
var PERDON_CONCEPT_NOTES = {
  p1: {
    0: '<p>Desde la psicología, el perdón puede entenderse como una transformación de las motivaciones, emociones y actitudes hacia quien ha causado el daño, reduciendo la dominación del resentimiento y de los deseos de venganza. Desde la filosofía, el problema es más complejo: ¿qué significa dejar de responsabilizar a alguien por lo que hizo? ¿Podemos perdonar sin dejar de considerar que su conducta fue incorrecta?</p>'+
      '<p style="margin-top:10px;font-size:12px;color:var(--muted);">Referentes: Robert Enright, Everett Worthington, Pamela Hieronymi y la Stanford Encyclopedia of Philosophy.</p>',
    1: '<p>El perdón no requiere negar el daño. Una persona puede reconocer que fue tratada injustamente y, aun así, decidir no organizar el resto de su vida alrededor de esa ofensa. Tampoco implica olvidar, justificar, reconciliarse o volver a confiar — son procesos distintos que conviene no mezclar.</p>',
    2: '<p>Un amigo revela una información privada que le habías confiado. Puedes reconocer que actuó mal, expresar tu decepción, establecer distancia y trabajar para no vivir atrapado en el resentimiento. Ninguna de esas decisiones exige volver a confiar en él.</p>'
  },
  p2: {
    0: '<p>Estos conceptos tienen significados diferentes: <strong>perdonar</strong> (transformar la relación emocional y moral con quien causó el daño), <strong>olvidar</strong> (dejar de recordar, no es un requisito del perdón), <strong>aceptar</strong> (reconocer que algo ocurrió sin afirmar que estuvo bien), <strong>excusar</strong> (reconocer circunstancias que reducen la responsabilidad), <strong>reconciliarse</strong> (reconstruir una relación), <strong>confiar</strong> (considerar a alguien digno de confianza) y <strong>poner límites</strong> (proteger la propia integridad).</p>'+
      '<p style="margin-top:10px;font-size:12px;color:var(--muted);">Referentes: Pamela Hieronymi, Jeffrie Murphy y las definiciones de la American Psychological Association.</p>',
    1: '<p>El perdón y la reconciliación no son equivalentes. La reconciliación requiere condiciones relacionales — comportamientos consistentes, reconocimiento del daño, tiempo — que el perdón individual no puede garantizar por sí solo.</p>',
    2: '<p>Una persona que ha sufrido una infidelidad puede decidir trabajar el resentimiento y, aun así, terminar la relación. Perdonar no la obliga a continuar en una relación en la que ya no desea estar.</p>'
  },
  p3: {
    0: '<p>Una persona puede tomar una decisión consciente de no buscar venganza y, sin embargo, continuar sintiendo rabia o tristeza. Esto permite distinguir entre el <strong>perdón decisional</strong> (compromiso de no actuar desde la venganza y de cambiar la manera de responder) y el <strong>perdón emocional</strong> (transformación progresiva de las emociones hostiles, que puede incluir compasión o comprensión).</p>'+
      '<p style="margin-top:10px;font-size:12px;color:var(--muted);">Referentes: Everett Worthington y Robert Enright.</p>',
    1: '<p>La investigación de Worthington distingue entre las decisiones relacionadas con el perdón y el proceso de perdón emocional. El modelo REACH propone cinco etapas de trabajo (recordar, empatizar, ofrecer el perdón como un regalo, comprometerse y mantener el compromiso) que se desarrollan con más detalle más adelante en el programa.</p>',
    2: '<p>Puedes decidir que no vas a buscar venganza contra alguien que te perjudicó. Sin embargo, cuando recuerdas lo sucedido, todavía sientes dolor. Eso no significa que hayas fracasado — la decisión y la emoción pueden avanzar a ritmos distintos.</p>'
  },
  p4: {
    0: '<p>Cuando alguien nos hace daño, no experimentamos únicamente el acontecimiento. También podemos experimentar la pérdida de seguridad, confianza, pertenencia o dignidad. Una traición puede doler por lo que ocurrió, pero también por lo que significa para nosotros: «no era la persona que creía», «no puedo confiar» o «no fui importante».</p>'+
      '<p style="margin-top:10px;font-size:12px;color:var(--muted);">Referentes: Naomi Eisenberger y Matthew Lieberman.</p>',
    1: '<p>Es necesario distinguir el acontecimiento, la interpretación, las emociones, las necesidades afectadas y las consecuencias posteriores. La neurociencia estudia cómo el cerebro procesa el dolor social, el rechazo y la amenaza, aunque el dolor emocional y el dolor físico, sin ser idénticos, pueden compartir algunos procesos.</p>',
    2: '<p>Después de una ruptura, una persona puede experimentar tristeza por la pérdida, rabia por cómo terminó la relación y miedo ante la posibilidad de volver a confiar — distintas necesidades afectadas al mismo tiempo.</p>'
  },
  p5: {
    0: '<p>Las emociones cumplen funciones diferentes: la <strong>rabia</strong> puede señalar una injusticia, una amenaza o una vulneración de límites; la <strong>tristeza</strong> puede aparecer ante una pérdida; la <strong>decepción</strong> refleja la distancia entre lo que esperábamos y lo que ocurrió.</p>'+
      '<p style="margin-top:10px;font-size:12px;color:var(--muted);">Referentes: Paul Ekman y Robert Plutchik.</p>',
    1: '<p>La <strong>vergüenza</strong> puede afectar a cómo nos vemos a nosotros mismos; la <strong>culpa</strong> puede señalar que creemos haber hecho algo contrario a nuestros valores; el <strong>resentimiento</strong> es una respuesta hostil persistente relacionada con una ofensa percibida. No todas las emociones necesitan eliminarse: la rabia puede ser una señal legítima de que necesitamos protegernos.</p>',
    2: '<p>Un mapa emocional registra, para cada emoción: intensidad del 1 al 10, situación que la activa, pensamiento asociado, necesidad que expresa y respuesta que elegiste. Trabajar el perdón no significa reprimir las emociones, sino comprenderlas.</p>'
  },
  p6: {
    0: '<p>Una experiencia dolorosa puede llegar a convertirse en una parte importante de nuestra identidad. Por ejemplo: «me traicionaron» puede convertirse en «no se puede confiar en nadie»; «me rechazaron» puede convertirse en «no soy suficiente»; «cometí un error» puede convertirse en «soy una mala persona».</p>'+
      '<p style="margin-top:10px;font-size:12px;color:var(--muted);">Referentes: Carl Jung, Dan McAdams y Viktor Frankl.</p>',
    1: '<p>Carl Jung exploró cómo aspectos de nuestra experiencia pueden quedar fuera de la conciencia e influir en la vida psíquica — un marco interpretativo, no una explicación neurocientífica demostrada. La psicología narrativa, por su parte, estudia cómo organizamos nuestra identidad mediante las historias que contamos sobre nuestra vida.</p>',
    2: '<p>El ejercicio de escribir dos versiones de una experiencia — la historia repetida hasta ahora, y una interpretación que incorpore todos los hechos, el aprendizaje y las posibilidades de hoy — busca evitar que un acontecimiento defina completamente nuestra identidad, sin negar la experiencia.</p>'
  },
  p7: {
    0: '<p>El resentimiento es una respuesta persistente ante una ofensa, que puede incluir rabia, hostilidad, sensación de injusticia y deseo de que el responsable reconozca el daño.</p>'+
      '<p style="margin-top:10px;font-size:12px;color:var(--muted);">Referentes: Friedrich Nietzsche, Pamela Hieronymi, Peter Strawson y Robert Enright.</p>',
    1: '<p>Puede mantenerse mediante recuerdos recurrentes, pensamientos repetitivos, fantasías de reparación o venganza, interpretaciones rígidas, falta de reconocimiento, ausencia de justicia o reparación, y contacto continuado con la persona que causa daño. No todo recuerdo doloroso es resentimiento, y no toda persistencia emocional indica que una persona no ha avanzado.</p>',
    2: '<p>Una persona lleva años recordando una humillación laboral. Cada vez que piensa en el antiguo jefe, revive la discusión y siente la necesidad de demostrar que tenía razón — el resentimiento puede mantener viva la relación psicológica con una ofensa, incluso cuando el acontecimiento ya terminó.</p>'
  },
  p8: {
    0: '<p>Cuando alguien nos perjudica, puede aparecer el deseo de que experimente consecuencias. Sin embargo, debemos diferenciar: <strong>justicia</strong> (establecer responsabilidades y consecuencias proporcionales), <strong>reparación</strong> (intentar corregir o compensar el daño), <strong>protección</strong> (evitar que vuelva a ocurrir) y <strong>venganza</strong> (buscar que el responsable sufra como respuesta a nuestro sufrimiento).</p>'+
      '<p style="margin-top:10px;font-size:12px;color:var(--muted);">Referentes: Friedrich Nietzsche, Séneca y Aristóteles.</p>',
    1: '<p>La justicia puede ser necesaria aunque no exista perdón. La venganza, en cambio, puede mantener el conflicto y generar nuevos daños. Nietzsche criticó determinadas formas de moralidad construidas desde el resentimiento y la impotencia — una crítica que no debe simplificarse como defensa de la crueldad ni como negación de toda justicia.</p>',
    2: '<p>Un socio incumple un acuerdo y genera pérdidas económicas. Reclamar judicialmente, documentar los hechos y proteger el negocio son acciones distintas de intentar destruir su reputación por venganza.</p>'
  },
  p9: {
    0: '<p>Cuando una experiencia domina nuestros pensamientos, puede afectar a nuestra atención, nuestras relaciones y nuestra capacidad para disfrutar de otras experiencias.</p>'+
      '<p style="margin-top:10px;font-size:12px;color:var(--muted);">Referentes: Everett Worthington y Robert Enright.</p>',
    1: '<p>Podemos desconfiar de personas que no nos han hecho daño, interpretar situaciones nuevas desde experiencias antiguas, evitar relaciones, revivir discusiones y desperdiciar energía en conflictos que no podemos resolver, dificultando nuestra capacidad de disfrutar el presente.</p>',
    2: '<p>La investigación encuentra asociaciones entre el perdón y determinados indicadores de salud, especialmente psicológica — pero no debe interpretarse como prueba de que el resentimiento sea la causa única de una enfermedad, ni de que perdonar garantice una mejor salud física.</p>'
  },
  p10: {
    0: '<p>No podemos cambiar lo que otra persona hizo. Sin embargo, podemos trabajar para que esa experiencia no determine todas nuestras respuestas futuras. Epicteto distinguía entre lo que depende de nosotros y lo que no depende de nosotros.</p>'+
      '<p style="margin-top:10px;font-size:12px;color:var(--muted);">Referentes: Epicteto, Marco Aurelio y Albert Ellis.</p>',
    1: '<p>Aplicado con cuidado al perdón, esto nos recuerda que no podemos controlar el arrepentimiento ajeno, pero sí podemos examinar nuestras propias decisiones. Esto no significa que controlemos inmediatamente nuestras emociones ni que podamos eliminar el dolor mediante la voluntad.</p>',
    2: '<p>Una persona te ha tratado injustamente. No puedes obligarla a reconocerlo, pero sí puedes decidir qué límites establecer, qué acciones legales considerar y cómo quieres continuar tu vida.</p>'
  },
  p11: {
    0: '<p>La empatía permite intentar comprender la perspectiva, las emociones y las circunstancias de otra persona. Comprender no significa aprobar.</p>'+
      '<p style="margin-top:10px;font-size:12px;color:var(--muted);">Referentes: Carl Rogers, Martin Hoffman, Jesús de Nazaret y la tradición budista de la compasión.</p>',
    1: '<p>Podemos descubrir que alguien actuó desde el miedo, la inmadurez, la ignorancia o sus propias heridas, sin concluir que por ello su conducta fue aceptable. La empatía tampoco debe utilizarse para obligar a una víctima a comprender al responsable cuando todavía necesita protección o distancia.</p>',
    2: '<p>Un familiar te habló de manera hiriente. Puedes explorar qué estaba viviendo y comprender sus dificultades sin aceptar que vuelva a tratarte de la misma manera.</p>'
  },
  p12: {
    0: '<p>Everett Worthington desarrolló el modelo REACH, una intervención estructurada para trabajar el perdón, con cinco etapas: <strong>Recordar</strong> la ofensa sin minimizarla, <strong>Empatizar</strong> con la otra persona sin excusar el daño, ofrecer el perdón como un <strong>regalo altruista</strong> reflexionando sobre ocasiones en que también hemos recibido comprensión, <strong>Comprometerse</strong> con una decisión de trabajar el perdón, y <strong>Mantener</strong> el compromiso cuando reaparecen emociones difíciles.</p>'+
      '<p style="margin-top:10px;font-size:12px;color:var(--muted);">Referentes: Everett Worthington y sus investigaciones sobre el modelo REACH.</p>',
    1: '<p>El modelo no exige reconciliación ni debe utilizarse para procesar situaciones de abuso o peligro sin el apoyo adecuado.</p>',
    2: '<p>Al aplicar las cinco etapas conviene elegir una ofensa de intensidad manejable — no necesariamente la experiencia más dolorosa de tu vida — para practicar el proceso con seguridad.</p>'
  },
  p13: {
    0: '<p>La <strong>culpa</strong> suele estar relacionada con una conducta: «hice algo que considero incorrecto». La <strong>vergüenza</strong> puede extenderse a la identidad: «soy una persona indigna». El <strong>arrepentimiento</strong> implica reconocer que desearíamos haber actuado de otra manera.</p>'+
      '<p style="margin-top:10px;font-size:12px;color:var(--muted);">Referentes: June Tangney, Carl Rogers, Paul Gilbert y la filosofía moral de Aristóteles.</p>',
    1: '<p>Estas emociones pueden motivar la reparación y el cambio, pero cuando se vuelven persistentes o desproporcionadas pueden dificultar el aprendizaje en vez de facilitarlo.</p>',
    2: '<p>Una persona reconoce que descuidó una relación importante. Puede sentir culpa por no haber estado presente y vergüenza al considerarse egoísta. Trabajar el autoperdón requiere examinar la conducta, no condenar toda su identidad.</p>'
  },
  p14: {
    0: '<p>Perdonarse no consiste en decir «todo está bien» cuando hemos causado daño. Un proceso responsable puede incluir: reconocer lo sucedido, evitar excusas, comprender las consecuencias, pedir disculpas cuando corresponda, reparar el daño cuando sea posible y apropiado, modificar el comportamiento, y aprender a convivir con las consecuencias que no pueden revertirse.</p>'+
      '<p style="margin-top:10px;font-size:12px;color:var(--muted);">Referentes: Aristóteles, Viktor Frankl y las investigaciones sobre culpa y reparación interpersonal.</p>',
    1: '<p>La responsabilidad debe ser proporcional a nuestra participación real. No debemos asumir culpas que corresponden a otras personas.</p>',
    2: '<p>Una persona ha herido a un amigo con comentarios injustos. Puede pedir disculpas, escuchar el impacto de sus palabras y cambiar su manera de comunicarse. No puede exigir que el amigo la perdone.</p>'
  },
  p15: {
    0: '<p>El autoperdón implica modificar la relación con una conducta pasada, sin negar que pudo ser incorrecta. La autocompasión estudiada por Kristin Neff incluye tres dimensiones: amabilidad hacia uno mismo, reconocimiento de la humanidad compartida, y atención equilibrada a la experiencia.</p>'+
      '<p style="margin-top:10px;font-size:12px;color:var(--muted);">Referentes: Kristin Neff, Carl Rogers, Paul Gilbert y Viktor Frankl.</p>',
    1: '<p>La autocompasión no significa complacencia. Podemos tratarnos con respeto y, al mismo tiempo, exigirnos cambios.</p>',
    2: '<p>Una persona toma una mala decisión económica y pierde dinero. Puede aprender de sus errores, asumir las consecuencias y dejar de utilizar ese episodio como prueba de que nunca será capaz de gestionar bien sus finanzas.</p>'
  },
  p16: {
    0: '<p>Epicteto enseñaba a distinguir entre lo que depende de nosotros y lo que no. Marco Aurelio reflexionaba sobre la naturaleza humana y la posibilidad de responder con comprensión ante quienes actúan equivocadamente. Séneca analizó la ira como una pasión que puede alterar nuestro juicio y conducirnos a respuestas destructivas.</p>'+
      '<p style="margin-top:10px;font-size:12px;color:var(--muted);">Referentes: Epicteto, Séneca, Marco Aurelio y Musonio Rufo.</p>',
    1: '<p>Estas enseñanzas no deben interpretarse como una orden de tolerar abusos o renunciar a exigir justicia. La libertad interior consiste en desarrollar una respuesta consciente, no en fingir que nada nos afecta.</p>',
    2: '<p>Alguien te insulta públicamente. No eliges sus palabras, pero puedes elegir si respondes impulsivamente, estableces un límite o utilizas los mecanismos adecuados para protegerte.</p>'
  },
  p17: {
    0: '<p>En los evangelios, Jesús enseña el amor a los enemigos, la misericordia y el perdón. Estas enseñanzas cuestionan la lógica de responder al daño con más daño, sin reducirse a permitir cualquier conducta — la compasión, la justicia y la responsabilidad también forman parte de la reflexión cristiana.</p>'+
      '<p style="margin-top:10px;font-size:12px;color:var(--muted);">Referentes: Jesús de Nazaret y Buda.</p>',
    1: '<p>En el budismo, el odio y la aversión se consideran fuentes de sufrimiento. La práctica de la compasión y la benevolencia busca transformar la relación con los demás y con nuestra propia mente. La tradición budista no siempre utiliza el concepto de perdón en el mismo sentido que la tradición cristiana — conviene no confundir ambos sistemas.</p>',
    2: '<p>Una persona ha sido injustamente tratada. Puede reconocer su dolor, trabajar para no alimentar el odio y, al mismo tiempo, buscar protección y justicia.</p>'
  },
  p18: {
    0: '<p>Nietzsche criticó determinadas formas de resentimiento moral y examinó cómo la impotencia puede transformarse en condena moral, invitando también a reflexionar sobre la afirmación de la vida y la capacidad de superar el pasado.</p>'+
      '<p style="margin-top:10px;font-size:12px;color:var(--muted);">Referentes: Friedrich Nietzsche, Immanuel Kant y Aristóteles.</p>',
    1: '<p>Kant defendió la dignidad de las personas y la importancia de los principios morales. Desde una perspectiva kantiana, no deberíamos convertir a una persona en un mero instrumento de nuestra venganza, pero tampoco debemos abandonar la justicia y la responsabilidad.</p>',
    2: '<p>Aristóteles estudió la ira, la moderación y las virtudes relacionadas con la convivencia, pero no desarrolló una teoría moderna del perdón interpersonal — no debemos atribuirle una doctrina que no formuló. Hay daños que requieren protección, justicia y consecuencias; perdonar no tiene que significar renunciar a esas exigencias.</p>'
  },
  p19: {
    0: '<p>La confianza no se recupera simplemente mediante una decisión emocional. Necesita comportamientos consistentes, transparencia, responsabilidad y tiempo. Una disculpa puede ser un primer paso, pero la confianza requiere evidencias.</p>'+
      '<p style="margin-top:10px;font-size:12px;color:var(--muted);">Referentes: John Gottman y Carl Rogers.</p>',
    1: '<p>Podemos distinguir: <strong>perdón</strong> (transformación de nuestra respuesta a la ofensa), <strong>confianza</strong> (expectativa de que la otra persona actuará de manera fiable) y <strong>reconciliación</strong> (decisión mutua de reconstruir una relación).</p>',
    2: '<p>Evaluar una relación tras una ruptura de confianza implica revisar qué ocurrió, si se ha reconocido el daño, qué comportamientos han cambiado y qué condiciones necesitarías para volver a confiar.</p>'
  },
  p20: {
    0: '<p>Los límites son decisiones y acuerdos que protegen nuestra integridad física, emocional y relacional.</p>'+
      '<p style="margin-top:10px;font-size:12px;color:var(--muted);">Referentes: Nedra Glover Tawwab y Carl Rogers.</p>',
    1: '<p>Pueden incluir limitar determinados temas de conversación, establecer condiciones para mantener una relación, reducir o suspender el contacto, terminar una relación, solicitar apoyo o protección, o recurrir a mecanismos legales cuando sea necesario. Un límite no es un castigo ni una forma de venganza.</p>',
    2: '<p>Un familiar hace comentarios humillantes de manera repetida. Puedes explicarle que no continuarás conversaciones en las que se te trate así y terminar la interacción si vuelve a ocurrir.</p>'
  },
  p21: {
    0: '<p>Una disculpa significativa suele incluir: reconocer lo ocurrido, asumir la responsabilidad, mostrar comprensión del impacto, expresar arrepentimiento, proponer una reparación y modificar el comportamiento.</p>'+
      '<p style="margin-top:10px;font-size:12px;color:var(--muted);">Referentes: Aaron Lazare y Everett Worthington.</p>',
    1: '<p>Una disculpa no garantiza el perdón. La persona dañada conserva el derecho a decidir cómo responder.</p>',
    2: '<p>Tampoco es necesario esperar una disculpa para empezar a trabajar el propio bienestar, aunque la ausencia de reconocimiento puede hacer el proceso más difícil.</p>'
  },
  p22: {
    0: '<p>Soltar no significa borrar los recuerdos ni dejar de considerar importante lo que ocurrió. Significa desarrollar una relación diferente con la experiencia: reconocerla, aprender de ella y reducir su capacidad para dirigir nuestras decisiones actuales.</p>'+
      '<p style="margin-top:10px;font-size:12px;color:var(--muted);">Referentes: Eckhart Tolle y Viktor Frankl.</p>',
    1: '<p>El perdón puede ayudar a algunas personas a disminuir la hostilidad y el resentimiento, pero no siempre elimina la tristeza o el recuerdo.</p>',
    2: '<p>El ejercicio de escribir lo que ocurrió, lo que ya no puedes cambiar, lo que todavía necesitas proteger y lo que puedes construir desde hoy, ayuda a separar la historia del control que ejerce sobre el presente.</p>'
  },
  p23: {
    0: '<p>Aceptar una experiencia significa reconocer que ocurrió y que forma parte de nuestra historia. No significa que estuvo bien, que no debamos exigir justicia, que tengamos que continuar una relación, que no podamos sentir dolor, o que debamos olvidar.</p>'+
      '<p style="margin-top:10px;font-size:12px;color:var(--muted);">Referentes: Epicteto, Marco Aurelio, Viktor Frankl y las terapias de aceptación.</p>',
    1: '<p>La filosofía estoica distingue entre los acontecimientos y nuestros juicios sobre ellos. Viktor Frankl reflexionó sobre la libertad de adoptar una actitud ante circunstancias que no siempre podemos modificar.</p>',
    2: '<p>Estas ideas deben aplicarse con sensibilidad: en situaciones de violencia, enfermedad o injusticia, la acción, la protección y el apoyo externo también son fundamentales.</p>'
  },
  p24: {
    0: '<p>Una experiencia dolorosa puede ocupar una parte importante de nuestra atención. Sin embargo, nuestra identidad y nuestra vida incluyen mucho más que esa experiencia.</p>'+
      '<p style="margin-top:10px;font-size:12px;color:var(--muted);">Referentes: Viktor Frankl.</p>',
    1: '<p>Podemos recuperar espacio para relaciones significativas, proyectos, aprendizaje, salud, experiencias nuevas, contribución y propósito.</p>',
    2: '<p>El concepto de sentido de Viktor Frankl permite reflexionar sobre cómo orientar nuestra vida hacia aquello que consideramos valioso. La atención plena puede ayudar a observar pensamientos y emociones sin reaccionar automáticamente.</p>'
  },
  p25: {
    0: '<p>No siempre podemos decidir cómo nos tratan los demás, pero podemos desarrollar criterios para responder: ¿quiero responder desde la venganza o desde la justicia?, ¿cómo puedo protegerme sin deshumanizar al otro?</p>'+
      '<p style="margin-top:10px;font-size:12px;color:var(--muted);">Referentes: Marco Aurelio, Séneca, Aristóteles y Carl Rogers.</p>',
    1: '<p>El objetivo no es convertirse en una persona que nunca siente rabia, sino desarrollar capacidad para decidir qué hacer con ella.</p>',
    2: '<p>Definir cinco principios personales para los conflictos ayuda a sostener los valores propios incluso bajo presión — la fortaleza no es lo mismo que la dureza emocional.</p>'
  },
  p26: {
    0: '<p>La compasión permite reconocer el sufrimiento propio y ajeno. La responsabilidad nos recuerda que nuestras acciones tienen consecuencias. La justicia protege los derechos y la dignidad. Estas tres dimensiones deben convivir.</p>'+
      '<p style="margin-top:10px;font-size:12px;color:var(--muted);">Referentes: Buda, Jesús de Nazaret, Viktor Frankl y Martin Luther King Jr.</p>',
    1: '<p>No podemos construir relaciones sanas si la compasión significa permitir cualquier comportamiento.</p>',
    2: '<p>Tampoco podemos construir una convivencia humana si toda equivocación conduce a la condena permanente. La compasión y la responsabilidad no son opuestas: juntas pueden contribuir a relaciones más humanas y justas.</p>'
  },
  p27: {
    0: '<p>El perdón no tiene que ser una obligación universal ni una meta que debamos alcanzar en todas las circunstancias. Puede ser una decisión, un proceso, una práctica o una manera de relacionarnos con las ofensas.</p>'+
      '<p style="margin-top:10px;font-size:12px;color:var(--muted);">Síntesis del programa, apoyada en Robert Enright, Everett Worthington y Viktor Frankl.</p>',
    1: '<p>Una filosofía personal consciente del perdón debe permitirnos: reconocer el daño, exigir responsabilidades, proteger nuestra dignidad, trabajar el resentimiento cuando estemos preparados, perdonarnos por nuestros errores, reconstruir relaciones cuando existan condiciones, y continuar viviendo sin quedar definidos por el pasado.</p>',
    2: '<p>El verdadero aprendizaje no consiste en perdonar a todo el mundo, sino en desarrollar la capacidad de responder al dolor sin perder nuestra dignidad, nuestros valores ni nuestra libertad de construir el futuro.</p>'
  }
};

var EMOCIONES_ICP_PROGRAM_MODULES = tvProgModules("emociones") /* Programas v2: pilares del documento (TV_PROGRAMAS.emociones) */;
var EMOCIONES_ICP_PROGRAM_LESSONS_FLAT = [];
EMOCIONES_ICP_PROGRAM_MODULES.forEach(function(m){ m.lecciones.forEach(function(l){ EMOCIONES_ICP_PROGRAM_LESSONS_FLAT.push(l); }); });
var EMOCIONES_CONCEPT_NOTES = {} /* Programas v2: cada concepto trae su explicación completa en la lección */;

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
    '<p class="sub" style="margin:0 0 16px;">Inspiración: '+esc(lesson.inspiracion)+' · '+esc(lesson.duracion)+'</p>'+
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
    '<p class="sub" style="margin:0;">Inspiración: '+esc(lesson.inspiracion)+' · '+esc(lesson.duracion)+'</p>'+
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

