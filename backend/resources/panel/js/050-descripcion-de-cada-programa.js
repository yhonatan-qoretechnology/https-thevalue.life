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

/* ---- Plan ---- */
function valPlanHTML(){
  var e = valE(), eligible = valEligible();
  if(!valFocus().filter(valEvalDone).length){
    return '<section class="card val-empty">'+iconSVG('target',30)+'<h3>Tu plan sale de tu mapa</h3><p class="sub">Cuando evalúes tu foco te propondremos hasta 3 valores para fortalecer, con pequeñas acciones concretas.</p>'+
      '<button type="button" class="btn primary" data-diario-module-tab="actividad">'+iconSVG('play',14)+'<span>Ir a la actividad</span></button></section>';
  }
  var sel = e.planValues.filter(function(id){ return VAL_IDX[id] && valFocus().indexOf(id)>=0; });
  var prop = eligible.slice(0, 3);
  var html = '<section class="card val-plan-head"><h2>Tu plan</h2><p class="sub">Trabaja como máximo 3 valores a la vez. Te proponemos los que más te importan y más lejos están de lo que vives (importancia × brecha). Tú decides: puedes aceptar, cambiar o rechazar la propuesta.</p>';
  if(!eligible.length && !sel.length){
    html += '<p class="val-notice is-ok">'+iconSVG('check',16)+'<span>No hay brechas importantes que trabajar ahora: vives tus valores importantes con bastante coherencia.</span></p></section>';
  } else {
    var listIds = eligible.concat(sel.filter(function(id){ return eligible.indexOf(id)<0; }));
    html += '<div class="val-prop">'+listIds.map(function(id, k){
      var on = sel.indexOf(id)>=0, d = valLowestDim(id);
      var isProp = prop.indexOf(id)>=0;
      return '<label class="val-prop-i'+(on?' is-on':'')+(isProp?' is-prop':'')+'"><input type="checkbox" data-val-plan-pick="'+id+'"'+(on?' checked':'')+'>'+
        '<span class="val-prop-t"><b>'+esc(VAL_IDX[id].name)+(isProp ? ' <em class="val-prop-badge">Propuesto</em>' : '')+'</b><small>Importancia '+valImp(id)+' · aplicación '+valNum(valAOf(id))+' · brecha '+valNum(valBOf(id))+' · reforzar: '+esc(VAL_DIM_REC[d].l.toLowerCase())+'</small></span>'+
        '<span class="val-prop-check" aria-hidden="true">'+iconSVG('check',13)+'</span></label>';
    }).join('')+'</div>'+
    '<div class="val-prop-act">'+(prop.length && prop.some(function(id){ return sel.indexOf(id)<0; }) ? '<button type="button" class="btn primary" data-val-plan-accept>'+iconSVG('check',14)+'<span>Aceptar la propuesta</span></button>' : '')+
      (sel.length ? '<button type="button" class="btn" data-val-plan-clear>No trabajar ninguno ahora</button>' : '')+
      '<span class="sub" aria-live="polite">'+sel.length+' de 3 elegidos</span></div><p class="val-sc-err" id="val-plan-err" role="alert"></p></section>';
  }
  html += sel.map(function(id){
    var v = VAL_IDX[id], d = valLowestDim(id), rec = VAL_DIM_REC[d], lev = valLever(id), plans = e.plans.filter(function(p){ return p.valor===id; }), ex = VAL_PLAN_EXAMPLES[id];
    return '<section class="card val-pv" data-val-pv="'+id+'"><header><h3>'+esc(v.name)+'</h3><span class="val-chip-b">brecha '+valNum(valBOf(id))+'</span></header>'+
      '<div class="val-pv-dx"><div><small>Qué reforzar</small><b>'+esc(rec.l)+'</b><p>'+esc(rec.diag)+'</p></div><div><small>Cómo</small><p>'+esc(rec.rec)+'</p></div>'+
        (lev ? '<div><small>Tu palanca</small><p>'+esc('Apóyate en «'+VAL_IDX[lev.id].name+'», que ya vives con fuerza ('+valNum(lev.a)+'), para fortalecer «'+v.name+'».')+'</p></div>' : '')+'</div>'+
      '<h4>Tus planes «si… entonces…»</h4>'+
      (plans.length ? '<ul class="val-plans">'+plans.map(function(p){
        var s = valPlanStats(p.id);
        return '<li><p><b>Si</b> '+esc(p.si)+', <b>entonces</b> '+esc(p.entonces)+'.</p>'+
          (p.ind!=null && v.presencia[p.ind] ? '<small>Señal: '+esc(v.presencia[p.ind])+'</small>' : '')+
          '<span class="val-plan-meta">'+(s.n ? s.done+' de '+s.n+' semanas cumplido'+(s.habit ? ' · <b>ya es un hábito: añade otro</b>' : '') : 'Márcalo cada semana en Seguimiento')+'</span>'+
          '<button type="button" class="btn ghost danger" data-val-plan-del="'+p.id+'">Quitar</button></li>';
      }).join('')+'</ul>' : '')+
      (plans.length<3 ? '<form class="val-plan-form" data-val-plan-form="'+id+'" novalidate>'+
        '<label class="val-field"><span>Si…</span><input type="text" name="si" maxlength="140" placeholder="'+esc(ex ? ex.si : 'una situación concreta que se repite')+'"></label>'+
        '<label class="val-field"><span>entonces…</span><input type="text" name="entonces" maxlength="160" placeholder="'+esc(ex ? ex.entonces : 'una conducta que se pueda ver')+'"></label>'+
        '<label class="val-field"><span>Señal con la que se relaciona</span><select name="ind"><option value="">Elige una</option>'+v.presencia.map(function(t, k){ return '<option value="'+k+'">'+esc(t)+'</option>'; }).join('')+'</select></label>'+
        '<ul class="val-plan-rules"><li>Una situación concreta que se repite</li><li>Una conducta que se pueda observar</li><li>Que se haga en menos de 15 minutos</li><li>Relacionada con una señal del valor</li></ul>'+
        '<p class="val-sc-err" role="alert"></p><button type="submit" class="btn primary">'+iconSVG('plus',14)+'<span>Añadir el plan</span></button></form>' : '<p class="sub">Ya tienes 3 planes para este valor.</p>')+
    '</section>';
  }).join('');
  html += '<section class="card val-free"><h3>Tú decides</h3><ul class="val-list is-muted"><li>La importancia la decides solo tú; la app nunca te sugiere cambiarla.</li><li>Ningún valor es mejor o peor que otro.</li><li>Puedes asumir una brecha («sé que no lo vivo y lo acepto ahora») y dejaremos de proponértela.</li><li>Revisar la importancia es tan legítimo como cambiar la conducta: a veces la brecha muestra que un valor era heredado o impuesto, no propio.</li></ul></section>';
  return html;
}

/* ---- Seguimiento ---- */
function valLineHTML(id){
  var months = valMonths().filter(function(k){ var s = state.valoresMeses[k]; return s && s.ev && s.ev[id]; }).slice(-12);
  var pts = months.map(function(k){ var s = state.valoresMeses[k]; return {k:k, a:s.ev[id].a, i:s.imp[id]}; });
  var cur = valAOf(id), curK = valMonthKey();
  if(cur!=null && !pts.some(function(p){ return p.k===curK; })) pts.push({k:curK, a:Math.round(cur*10)/10, i:valImp(id)});
  var W = 300, H = 132, pl = 26, pr = 40, pt = 12, pb = 24, iw = W-pl-pr, ih = H-pt-pb;
  function X(j){ return pl + (pts.length<2 ? iw/2 : j/(pts.length-1)*iw); }
  function Y(v){ return pt + (10-v)/9*ih; }
  var imp = valImp(id), svg = '<svg viewBox="0 0 '+W+' '+H+'" class="val-line-svg" role="img" aria-label="'+esc(VAL_IDX[id].name+': '+pts.map(function(p){ return valMonthLabel(p.k)+' '+valNum(p.a); }).join(', '))+'">';
  [1,4,7,10].forEach(function(v){ svg += '<line x1="'+pl+'" x2="'+(W-pr)+'" y1="'+Y(v)+'" y2="'+Y(v)+'" class="val-line-grid"/><text x="'+(pl-6)+'" y="'+(Y(v)+4)+'" class="val-line-ax" text-anchor="end">'+v+'</text>'; });
  if(imp) svg += '<line x1="'+pl+'" x2="'+(W-pr)+'" y1="'+Y(imp)+'" y2="'+Y(imp)+'" class="val-line-imp"/><text x="'+(W-pr+6)+'" y="'+(Y(imp)+4)+'" class="val-line-lab">I '+imp+'</text>';
  if(pts.length>1) svg += '<polyline points="'+pts.map(function(p, j){ return X(j).toFixed(1)+','+Y(p.a).toFixed(1); }).join(' ')+'" class="val-line-a"/>';
  pts.forEach(function(p, j){
    var tip = valMonthLabel(p.k)+': aplicación '+valNum(p.a)+(p.i ? ', importancia '+p.i : '');
    svg += '<g class="val-line-pt" tabindex="0" data-val-tip="'+esc(tip)+'"><circle cx="'+X(j)+'" cy="'+Y(p.a)+'" r="13" class="val-line-hit"/><circle cx="'+X(j)+'" cy="'+Y(p.a)+'" r="4.5" class="val-line-dot"/></g>';
    svg += '<text x="'+X(j)+'" y="'+(H-6)+'" class="val-line-ax" text-anchor="middle">'+valMonthLabel(p.k)+'</text>';
  });
  if(pts.length) svg += '<text x="'+(X(pts.length-1)+8)+'" y="'+(Y(pts[pts.length-1].a)-8)+'" class="val-line-end">'+valNum(pts[pts.length-1].a)+'</text>';
  return svg+'</svg>';
}
function valSeguimientoHTML(){
  var e = valE(), wk = valWeekKey(), w = valWeek(wk), months = valMonths(), last = months[months.length-1];
  var sel = e.planValues.filter(function(id){ return VAL_IDX[id] && valFocus().indexOf(id)>=0; });
  var weekIds = sel.length ? sel : valFocus().filter(valEvalDone).slice(0, 3);
  var html = '';
  var cur = valMonthKey(), inCourse = e.reevalMonth===cur && !(state.valoresMeses||{})[cur];
  var monthDue = !!e.completedAt && last && last < cur && e.reevalMonth!==cur;
  if(inCourse){
    html += '<section class="card val-due"><span class="val-due-ic" aria-hidden="true">'+iconSVG('refresh',20)+'</span><div><h3>Reevaluación del mes en curso</h3><p class="sub">Llevas '+valEvalCount()+' de '+valFocus().length+' valores. Se guarda sola.</p></div>'+
      '<button type="button" class="btn primary" data-diario-module-tab="actividad">'+iconSVG('play',14)+'<span>Seguir</span></button></section>';
  }
  if(monthDue){
    html += '<section class="card val-due"><span class="val-due-ic" aria-hidden="true">'+iconSVG('calendar',20)+'</span><div><h3>Toca tu reevaluación del mes</h3><p class="sub">Vuelve a recordar lo que hiciste y a puntuar coherencia, consistencia y bajo presión de tu foco. Son unos 15 minutos.</p></div>'+
      '<button type="button" class="btn primary" data-val-reeval>'+iconSVG('refresh',14)+'<span>Empezar la reevaluación</span></button></section>';
  }
  var impOld = e.completedAt && (Date.now() - new Date(e.impReviewedAt || e.completedAt).getTime() > 180*86400000);
  if(impOld) html += '<p class="card val-notice">'+iconSVG('info',16)+'<span>Han pasado seis meses: es buen momento para revisar la importancia de tus valores. Los valores cambian despacio. </span><button type="button" class="btn ghost" data-val-imp-review>Revisar la importancia</button></p>';
  if(!weekIds.length){
    html += '<section class="card val-empty">'+iconSVG('calendar',30)+'<h3>El seguimiento empieza con tu primera evaluación</h3><p class="sub">Después podrás registrar cada semana lo que haces y ver tu evolución mes a mes.</p>'+
      '<button type="button" class="btn primary" data-diario-module-tab="actividad">'+iconSVG('play',14)+'<span>Ir a la actividad</span></button></section>';
  } else {
    var mon = valWeekMonday();
    html += '<section class="card val-week"><header><div><h3>Registro de esta semana</h3><p class="sub">Semana del '+esc(fmtDateLong(mon))+'. Dos minutos por valor.</p></div><span class="val-saved" aria-live="polite">'+iconSVG('check',13)+'<span>Guardado</span></span></header>'+
      weekIds.map(function(id){
        var it = w.items[id] || {}, plans = e.plans.filter(function(p){ return p.valor===id; });
        return '<div class="val-week-v"><h4>'+esc(VAL_IDX[id].name)+'</h4>'+
          '<div class="val-grid2"><label class="val-field"><span>¿Qué hice esta semana que muestra este valor?</span><textarea rows="2" data-val-week="'+id+':hice">'+esc(it.hice||'')+'</textarea></label>'+
          '<label class="val-field"><span>¿Qué hice que lo contradice?</span><textarea rows="2" data-val-week="'+id+':contradice">'+esc(it.contradice||'')+'</textarea></label></div>'+
          plans.map(function(p){ return '<label class="val-chk is-plan"><input type="checkbox" data-val-week-plan="'+p.id+'"'+(w.plans[p.id]?' checked':'')+'><span>Cumplí el plan: <b>si</b> '+esc(p.si)+', <b>entonces</b> '+esc(p.entonces)+'.</span></label>'; }).join('')+
          '<label class="val-chk"><input type="checkbox" data-val-week-pres="'+id+'"'+(it.presion?' checked':'')+'><span>Lo mantuve aunque me costó (tiempo, dinero, comodidad o aprobación).</span></label>'+
        '</div>';
      }).join('')+'</section>';
  }
  var evald = valFocus().filter(function(id){ return valAOf(id)!=null || months.some(function(k){ var s = state.valoresMeses[k]; return s && s.ev && s.ev[id]; }); });
  if(evald.length){
    var order = sel.concat(evald.filter(function(id){ return sel.indexOf(id)<0; }));
    html += '<section class="card val-evo"><h3>Tu evolución mes a mes</h3><p class="sub">La línea es tu aplicación real cada mes; la línea clara, la importancia que le das. Lo que buscas es que se acerquen.'+(months.length<2 ? ' Verás la evolución a partir de tu segunda evaluación mensual.' : '')+'</p>'+
      '<div class="val-evo-grid">'+order.map(function(id){
        var trend = valTrend(id);
        return '<figure class="val-evo-i"><figcaption><b>'+esc(VAL_IDX[id].name)+'</b>'+(trend ? '<span class="val-trend">'+esc(trend)+'</span>' : '')+'</figcaption>'+valLineHTML(id)+'</figure>';
      }).join('')+'</div></section>';
  }
  if(state.valuesHistory && state.valuesHistory.length){
    var hist = state.valuesHistory.slice().reverse();
    html += '<details class="card val-old"><summary><b>Tu rueda de valores anterior</b><span class="sub">'+hist.length+' '+(hist.length===1?'evaluación':'evaluaciones')+' con los 24 valores de antes</span></summary><ul>'+hist.map(function(h){
      var r = h.ratings||{}, ks = Object.keys(r), avg = ks.length ? ks.reduce(function(s, k){ return s+(+r[k]||0); }, 0)/ks.length : 0;
      return '<li><span>'+esc(fmtDateLong(h.id))+'</span><b>'+valNum(avg)+'/10</b></li>';
    }).join('')+'</ul></details>';
  }
  return html;
}
function valTrend(id){
  var months = valMonths().filter(function(k){ var s = state.valoresMeses[k]; return s && s.ev && s.ev[id]; });
  if(months.length<2) return '';
  var first = state.valoresMeses[months[Math.max(0, months.length-4)]].ev[id], lastS = state.valoresMeses[months[months.length-1]].ev[id], d = lastS.a - first.a;
  if(lastS.b<2) return 'Brecha por debajo de 2';
  return Math.abs(d)<0.05 ? 'Sin cambios' : (d>0 ? 'Sube '+valNum(d) : 'Baja '+valNum(-d));
}

/* ---- Pintar y conectar ---- */
function valLoaded(){ return state.valoresEvalLoaded && state.valoresMesesLoaded && state.valoresSemanasLoaded; }
function renderValoresDiarioLegacy(){
  var view = diarioModuleView();
  if(VAL_TABS.every(function(t){ return t.id!==view; }) && view!=="comunidad") view = "actividad";
  var head = valHeadHTML(view);
  if(view==="comunidad"){
    $("#main").innerHTML = head + diarioModuleComunidadHTML("valores");
    wireSubnavDropdowns(); wireDiarioModuleTabs(renderValoresDiario);
    wireDiarioModuleComunidad("valores","Valores",renderValoresDiario);
    return;
  }
  if(view!=="descripcion" && !valLoaded()){
    var el = state.subscribeStartedAt ? (Date.now()-state.subscribeStartedAt) : 0;
    $("#main").innerHTML = head + loadingOrStuckCard("Valores", el<=10000);
    wireSubnavDropdowns(); wireDiarioModuleTabs(renderValoresDiario);
    var rb = $('#retry-db-load'); if(rb) rb.addEventListener('click', function(){ initDb(); });
    if(el<=10000) setTimeout(function(){ if(state.activeTab==="diario" && state.diarioSubtab==="valores" && !valLoaded()) renderValoresDiario(); }, 1500);
    return;
  }
  state.valWasDone = valAllDone();
  var body = view==="descripcion" ? valDescripcionHTML() : view==="mapa" ? valMapaHTML() : view==="plan" ? valPlanHTML() : view==="seguimiento" ? valSeguimientoHTML() : valActividadHTML();
  $("#main").innerHTML = head + '<div class="val-page is-'+view+'">'+body+'</div>';
  wireSubnavDropdowns(); wireDiarioModuleTabs(renderValoresDiario);
  wireValores();
}
/* Repinta la vista conservando el desplazamiento y el foco */
function valRerender(focusSel){
  var y = window.scrollY;
  renderValoresDiario();
  tvScrollNow(y);
  if(focusSel){ var f = document.querySelector(focusSel); if(f) try{ f.focus({preventScroll:true}); }catch(x){} }
}
function valScaleErr(id, dim, msg){
  var el = document.querySelector('[data-val-sc-err="'+id+':'+dim+'"]'); if(el){ el.textContent = msg; el.classList.toggle('is-on', !!msg); }
}
function valSetScore(id, dim, raw){
  var e = valE(), val = raw==="nd" ? "nd" : parseInt(raw, 10), advance = null;
  if(dim==="i"){
    if(val>=9 && !(e.imp[id]>=9) && valHighCount(id)>=7){ valScaleErr(id, dim, 'Ya diste 9 o 10 a 7 valores. Para darle un '+val+' a este, baja antes otro.'); return; }
    var wasEmpty = !(e.imp[id]>=1);
    e.imp[id] = val;
    /* Al puntuar por primera vez, se abre el siguiente valor del área que falte */
    if(wasEmpty && !valImpDone()){
      var area = VAL_AREA_IDX[VAL_IDX[id].area];
      advance = area.values.filter(function(x){ return x!==id && !valImp(x) && !valExcluded(x) && !(VAL_SENSITIVE.indexOf(x)>=0 && !e.consent); })[0] || null;
    }
    if(valImpDone() && e.completedAt) e.impReviewedAt = nowISO();
  } else {
    var ev = e.ev[id] = e.ev[id] || {};
    if(val>=7 && String(ev.ejemplo||"").trim().length<10){
      valScaleErr(id, dim, 'Para puntuar 7 o más, escribe primero un ejemplo real de este mes.');
      var t = document.querySelector('[data-val-text="'+id+':ejemplo"]'); if(t) try{ t.focus(); }catch(x){}
      return;
    }
    ev[dim] = val; ev.at = nowISO(); e.evMonth = valMonthKey();
  }
  valPersistSoon();
  if(advance){
    state.valOpen = state.valOpen || {}; state.valOpen[id] = false; state.valOpen[advance] = true;
    valRerender('details[data-val-item="'+advance+'"] > summary');
    var nx = document.querySelector('details[data-val-item="'+advance+'"]');
    if(nx){ var r = nx.getBoundingClientRect(); if(r.bottom > window.innerHeight-20 || r.top < 70) nx.scrollIntoView({block:'center', behavior: (TV_MOTION && TV_MOTION.reduce) ? 'auto' : 'smooth'}); }
    return;
  }
  valRerender('[data-val-sc="'+id+':'+dim+':'+raw+'"]');
}
function wireValores(){
  var vt = document.getElementById('val-tip'); if(vt) vt.classList.remove('is-on');
  var root = document.querySelector('.val-page'); if(!root) return;
  state.valPhaseShown = valPhase();
  root.querySelectorAll('[data-val-sc]').forEach(function(b){ b.addEventListener('click', function(){
    var p = b.getAttribute('data-val-sc').split(':'); valSetScore(p[0], p[1], p[2]);
  }); });
  root.querySelectorAll('.val-scale-row').forEach(function(row){ row.addEventListener('keydown', function(e){
    if(e.key!=="ArrowRight" && e.key!=="ArrowLeft") return;
    var bs = Array.prototype.slice.call(row.querySelectorAll('.val-sc')), i = bs.indexOf(document.activeElement); if(i<0) return;
    e.preventDefault(); var n = bs[Math.max(0, Math.min(bs.length-1, i+(e.key==="ArrowRight"?1:-1)))]; n.focus();
  }); });
  root.querySelectorAll('details[data-val-item]').forEach(function(d){ d.addEventListener('toggle', function(){ state.valOpen = state.valOpen || {}; state.valOpen[d.getAttribute('data-val-item')] = d.open; }); });
  root.querySelectorAll('details[data-val-more]').forEach(function(d){ d.addEventListener('toggle', function(){ state.valMoreOpen = state.valMoreOpen || {}; state.valMoreOpen[d.getAttribute('data-val-more')] = d.open; }); });
  root.querySelectorAll('[data-val-area]').forEach(function(b){ b.addEventListener('click', function(){
    state.valArea = b.getAttribute('data-val-area'); state.valDetail = true;
    renderValoresDiario();
    var br = document.getElementById('val-browser'), mob = window.matchMedia && window.matchMedia('(max-width:760px)').matches;
    if(br){ var top = br.getBoundingClientRect().top + window.scrollY - 80; if(mob || b.classList.contains('val-next-area')) window.scrollTo(0, Math.max(0, top)); }
    var h = document.getElementById('val-area-t'); if(h){ h.setAttribute('tabindex', '-1'); try{ h.focus({preventScroll:true}); }catch(x){} }
  }); });
  var back = root.querySelector('[data-val-back]'); if(back) back.addEventListener('click', function(){
    state.valDetail = false; renderValoresDiario();
    var br = document.getElementById('val-browser'); if(br) window.scrollTo(0, Math.max(0, br.getBoundingClientRect().top + window.scrollY - 80));
    var on = document.querySelector('.val-nav-b.is-on'); if(on) try{ on.focus({preventScroll:true}); }catch(x){}
  });
  root.querySelectorAll('[data-val-consent]').forEach(function(b){ b.addEventListener('click', function(){
    var e = valE(), yes = b.getAttribute('data-val-consent')==="si"; e.consent = {sensitive:yes, at:nowISO()};
    if(!yes) VAL_SENSITIVE.forEach(function(id){ delete e.imp[id]; delete e.ev[id]; e.focus = e.focus.filter(function(x){ return x!==id; }); e.planValues = e.planValues.filter(function(x){ return x!==id; }); e.plans = e.plans.filter(function(p){ return p.valor!==id; }); });
    valPersistSoon(); valRerender();
  }); });
  root.querySelectorAll('[data-val-focus]').forEach(function(b){ b.addEventListener('click', function(){
    var e = valE(), id = b.getAttribute('data-val-focus'), f = valFocus(), i = f.indexOf(id);
    if(i>=0) f.splice(i, 1); else { if(f.length>=12){ tvToast('Tu foco admite hasta 12 valores. Quita uno antes.', 'warn'); return; } f.push(id); }
    e.focus = f; valPersistSoon(); valRerender('[data-val-focus="'+id+'"]');
  }); });
  var sug = root.querySelector('[data-val-focus-suggest]'); if(sug) sug.addEventListener('click', function(){ valE().focus = valFocusSuggest(); valPersistSoon(); valRerender('[data-val-focus-suggest]'); });
  var fo = root.querySelector('[data-val-focus-open]'); if(fo) fo.addEventListener('click', function(){ state.valFocusOpen = true; valRerender('[data-val-focus-suggest]'); });
  var fd = root.querySelector('[data-val-focus-done]'); if(fd) fd.addEventListener('click', function(){
    state.valFocusOpen = false; valE().focusAt = nowISO(); valPersistSoon();
    var first = valFocus()[0], a = first ? VAL_IDX[first].area : null;
    if(a){ state.valArea = a; state.valOpen = state.valOpen || {}; state.valOpen[first] = true; state.valDetail = true; }
    renderValoresDiario();
    var br = document.getElementById('val-browser'); if(br) window.scrollTo(0, Math.max(0, br.getBoundingClientRect().top + window.scrollY - 80));
  });
  root.querySelectorAll('[data-val-ind]').forEach(function(c){ c.addEventListener('change', function(){
    var p = c.getAttribute('data-val-ind').split(':'), e = valE(), ev = e.ev[p[0]] = e.ev[p[0]] || {}, arr = (ev[p[1]]||[]).slice(), k = +p[2];
    if(c.checked){ if(arr.indexOf(k)<0) arr.push(k); } else arr = arr.filter(function(x){ return x!==k; });
    ev[p[1]] = arr.sort(); e.evMonth = valMonthKey(); valPersistSoon();
  }); });
  root.querySelectorAll('[data-val-text]').forEach(function(t){ t.addEventListener('input', function(){
    var p = t.getAttribute('data-val-text').split(':'), e = valE(), ev = e.ev[p[0]] = e.ev[p[0]] || {};
    ev[p[1]] = t.value; valPersistSoon();
    if(p[1]==="ejemplo"){
      e.evMonth = valMonthKey();
      var h = document.querySelector('[data-val-ex-h="'+p[0]+'"]'); if(h) h.innerHTML = valNeedsExample(ev) ? '<b class="val-warn">Para puntuar 7 o más necesitas un ejemplo real.</b>' : 'Obligatorio si alguna puntuación es de 7 o más.';
      var r = document.querySelector('[data-val-result="'+p[0]+'"]'); if(r) r.innerHTML = valResultHTML(p[0]);
      ["c","f","p"].forEach(function(d){ valScaleErr(p[0], d, ''); });
    }
  }); t.addEventListener('blur', function(){ if(valAllDone()!==state.valWasDone) valRerender(); }); });
  // Mi mapa
  root.querySelectorAll('[data-val-accept]').forEach(function(b){ b.addEventListener('click', function(){ var e = valE(); e.accepted[b.getAttribute('data-val-accept')] = true; e.planValues = e.planValues.filter(function(x){ return x!==b.getAttribute('data-val-accept'); }); valPersistSoon(); valRerender(); tvToast('De acuerdo. Dejamos de proponerte ese valor.', 'ok'); }); });
  var un = root.querySelector('[data-val-unaccept]'); if(un) un.addEventListener('click', function(){ valE().accepted = {}; valPersistSoon(); valRerender(); });
  root.querySelectorAll('[data-val-reimp],[data-val-imp-review]').forEach(function(b){ b.addEventListener('click', function(){
    var id = b.getAttribute('data-val-reimp') || valFocus()[0];
    if(id){ state.valArea = VAL_IDX[id].area; state.valOpen = state.valOpen || {}; state.valOpen[id] = true; state.valDetail = true; }
    state.diarioModuleViewBySubtab["diarioSubtab:valores"] = "actividad"; renderValoresDiario();
    var it = id && document.querySelector('[data-val-item="'+id+'"]'); if(it){ it.scrollIntoView({block:'center'}); var s = it.querySelector('.val-sc.is-on, .val-sc'); if(s) try{ s.focus({preventScroll:true}); }catch(x){} }
  }); });
  // Plan
  root.querySelectorAll('[data-val-plan-pick]').forEach(function(c){ c.addEventListener('change', function(){
    var e = valE(), id = c.getAttribute('data-val-plan-pick'), sel = e.planValues.filter(function(x){ return x!==id; });
    if(c.checked){ if(sel.length>=3){ c.checked = false; var er = document.getElementById('val-plan-err'); if(er){ er.textContent = 'Como máximo 3 valores a la vez. Quita uno antes.'; er.classList.add('is-on'); } return; } sel.push(id); }
    e.planValues = sel; valPersistSoon(); valRerender('[data-val-plan-pick="'+id+'"]');
  }); });
  var pa = root.querySelector('[data-val-plan-accept]'); if(pa) pa.addEventListener('click', function(){ valE().planValues = valEligible().slice(0, 3); valPersistSoon(); valRerender(); });
  var pc = root.querySelector('[data-val-plan-clear]'); if(pc) pc.addEventListener('click', function(){ valE().planValues = []; valPersistSoon(); valRerender(); });
  root.querySelectorAll('[data-val-plan-form]').forEach(function(f){ f.addEventListener('submit', function(ev){
    ev.preventDefault();
    var id = f.getAttribute('data-val-plan-form'), si = f.si.value.trim().replace(/^si\s+/i, ''), en = f.entonces.value.trim().replace(/^entonces\s+/i, ''), ind = f.ind.value, err = f.querySelector('.val-sc-err');
    function bad(m, el){ err.textContent = m; err.classList.add('is-on'); try{ el.focus(); }catch(x){} }
    if(si.length<6) return bad('Escribe la situación concreta que se repite.', f.si);
    if(en.length<6) return bad('Escribe la conducta que harás.', f.entonces);
    if(ind==="") return bad('Elige con qué señal del valor se relaciona.', f.ind);
    var e = valE(); if(e.plans.filter(function(p){ return p.valor===id; }).length>=3) return bad('Ya tienes 3 planes para este valor.', f.si);
    e.plans.push({id:"vp"+Date.now().toString(36), valor:id, si:si.replace(/[.,;]+$/, ''), entonces:en.replace(/[.;]+$/, ''), ind:+ind, createdAt:nowISO()});
    valPersistSoon(); valRerender(); tvToast('Plan añadido. Márcalo cada semana en Seguimiento.', 'ok');
  }); });
  root.querySelectorAll('[data-val-plan-del]').forEach(function(b){ b.addEventListener('click', function(){
    armDangerButton(b, '¿Quitar?', function(){ var e = valE(); e.plans = e.plans.filter(function(p){ return p.id!==b.getAttribute('data-val-plan-del'); }); valPersistSoon(); valRerender(); });
  }); });
  // Seguimiento
  var wk = valWeekKey();
  root.querySelectorAll('[data-val-week]').forEach(function(t){ t.addEventListener('input', function(){
    var p = t.getAttribute('data-val-week').split(':'), w = valWeek(wk); w.items[p[0]] = w.items[p[0]] || {}; w.items[p[0]][p[1]] = t.value; valWeekSaveSoon(wk); valFlashSaved();
  }); });
  root.querySelectorAll('[data-val-week-plan]').forEach(function(c){ c.addEventListener('change', function(){ var w = valWeek(wk); w.plans[c.getAttribute('data-val-week-plan')] = c.checked; valWeekSave(wk, w); valFlashSaved(); }); });
  root.querySelectorAll('[data-val-week-pres]').forEach(function(c){ c.addEventListener('change', function(){ var w = valWeek(wk), id = c.getAttribute('data-val-week-pres'); w.items[id] = w.items[id] || {}; w.items[id].presion = c.checked; valWeekSave(wk, w); valFlashSaved(); }); });
  var re = root.querySelector('[data-val-reeval]'); if(re) re.addEventListener('click', function(){
    var e = valE(); if(e.reevalMonth===valMonthKey()) return;
    e.prev = {}; e.reevalMonth = valMonthKey();
    valFocus().forEach(function(id){ var ev = e.ev[id] || {}; if(ev.c) e.prev[id] = {c:ev.c, f:ev.f, p:ev.p}; e.ev[id] = {resp: ev.resp || ''}; });
    valPersistSoon();
    var first = valFocus()[0]; if(first){ state.valArea = VAL_IDX[first].area; state.valOpen = {}; state.valOpen[first] = true; state.valDetail = true; }
    state.diarioModuleViewBySubtab["diarioSubtab:valores"] = "actividad"; renderValoresDiario(); window.scrollTo(0, 0);
  });
  valWireTips(root);
}
function valFlashSaved(){ var s = document.querySelector('.val-week .val-saved'); if(s){ s.classList.add('is-on'); clearTimeout(valFlashSaved.t); valFlashSaved.t = setTimeout(function(){ s.classList.remove('is-on'); }, 1500); } }
/* Un solo aviso flotante para las gráficas (al pasar el ratón o con el teclado) */
function valWireTips(root){
  var tip = document.getElementById('val-tip');
  if(!tip){ tip = document.createElement('div'); tip.id = 'val-tip'; tip.className = 'val-tip'; tip.setAttribute('role', 'tooltip'); document.body.appendChild(tip); }
  function show(el, x, y){ tip.textContent = el.getAttribute('data-val-tip'); tip.classList.add('is-on'); var r = tip.getBoundingClientRect(); tip.style.left = Math.min(window.innerWidth-r.width-8, Math.max(8, x-r.width/2))+'px'; tip.style.top = Math.max(8, y-r.height-12)+'px'; }
  function hide(){ tip.classList.remove('is-on'); }
  if(!valWireTips.bound){ valWireTips.bound = true; window.addEventListener('scroll', function(){ var t = document.getElementById('val-tip'); if(t) t.classList.remove('is-on'); }, {passive:true}); }
  root.querySelectorAll('[data-val-tip]').forEach(function(el){
    el.addEventListener('pointermove', function(e){ show(el, e.clientX, e.clientY); });
    el.addEventListener('pointerleave', hide);
    el.addEventListener('focus', function(){ var r = el.getBoundingClientRect(); show(el, r.left+r.width/2, r.top); });
    el.addEventListener('blur', hide);
  });
}
/* Tarjeta de Valores en Tareas diarias */
function valCourseStats(){
  var ph = valPhase(), f = valFocus().length, e = valE();
  var next = ph===1 ? (valImpCount() ? 'Sigue con la importancia' : 'Puntúa la importancia') : ph===2 ? 'Elige tu foco' : ph===3 ? 'Evalúa cómo lo vives' : (e.planValues.length ? 'Registro de la semana' : 'Elige tu plan');
  return {total: ph<3 ? valActive().length : f, completed: ph<3 ? valImpCount() : valEvalCount(),
    sub: ph<3 ? (valImpCount()+' de '+valActive().length+' valores puntuados') : (valEvalCount()+' de '+f+' valores evaluados'), next:next};
}

/* ================= RENDER: ICP > CREENCIAS ("Mis creencias": registro, seguimiento y evolución) ================= */
function creenciasRecursosLoaded(){ return state.icpBeliefTransformsLoaded; }
function icpBeliefTransformCatLabel(catId){
  var c = ICP_BELIEF_CATEGORIES_FIXED.filter(function(x){return x.id===catId;})[0];
  return c ? c.label : "Sin categoría";
}
/* key: "governs" (¿cuánto me gobierna?) | "avance" (nivel de avance) — devuelve {value,log} con defaults seguros,
   compatible con registros antiguos que no tenían estos campos. */
function icpBeliefTransformField(item, key){
  var f = item && item[key];
  if(f && typeof f==="object") return {value:(typeof f.value==="number"?f.value:0), log:f.log||[]};
  return {value:0, log:[]};
}
function icpBeliefTransformChipClass(v){
  if(v>=7) return "logrado";
  if(v>=4) return "trabajando";
  return "si";
}
/* Rueda "Mis creencias": promedio del Nivel de avance por categoría — toda la clasificación vive aquí,
   ya no en Sugerencias (que es solo una guía de solo lectura). */
function icpBeliefTransformCategoryAverages(){
  var sums={}, counts={};
  ICP_BELIEF_CATEGORIES_FIXED.forEach(function(c){ sums[c.id]=0; counts[c.id]=0; });
  state.icpBeliefTransforms.forEach(function(it){
    if(!it.cat || !(it.cat in sums)) return;
    sums[it.cat]+=icpBeliefTransformField(it,"avance").value; counts[it.cat]++;
  });
  var out={};
  ICP_BELIEF_CATEGORIES_FIXED.forEach(function(c){ out[c.label]= counts[c.id]? Math.round(sums[c.id]/counts[c.id]*10)/10 : 0; });
  return out;
}
function icpBeliefTransformAvgAvance(){
  if(!state.icpBeliefTransforms.length) return 0;
  var sum=0; state.icpBeliefTransforms.forEach(function(it){ sum+=icpBeliefTransformField(it,"avance").value; });
  return Math.round(sum/state.icpBeliefTransforms.length*10)/10;
}
function icpBeliefTransformListHTML(){
  var items = state.icpBeliefTransforms.slice().sort(function(a,b){ return (b.createdAt||"").localeCompare(a.createdAt||""); });
  var cats = icpBeliefTransformCategoryAverages();
  var catLabels = ICP_BELIEF_CATEGORIES_FIXED.map(function(c){return c.label;});
  var html = '<div class="card">'+
      '<h2>Mis creencias</h2>'+
      '<p class="sub" style="margin:4px 0 0;">Registra tus creencias actuales, define en qué quieres transformarlas y mide tu evolución a lo largo de los 300 días.</p>'+
      '<button type="button" class="btn primary" id="belief-add" style="width:100%;margin-top:14px;">'+iconSVG('plus',14)+'<span>Registrar una creencia</span></button>'+
    '</div>';
  html += '<div class="card"><h2>Tu rueda de creencias</h2><p class="sub">Promedio de avance por categoría · global '+icpBeliefTransformAvgAvance()+'/10</p>'+
    radarSVG(cats, catLabels) +
  '</div>';
  if(!items.length){
    html += '<div class="card"><p class="sub" style="text-align:center;">Todavía no registras creencias. Añade la primera para comenzar tu proceso de transformación.</p></div>';
    return html;
  }
  var byCat = {};
  items.forEach(function(it){ var cat = it.cat||"__sin_cat__"; (byCat[cat]=byCat[cat]||[]).push(it); });
  var catOrder = ICP_BELIEF_CATEGORIES_FIXED.map(function(c){return c.id;}).concat(["__sin_cat__"]);
  html += '<div class="card" style="padding:8px 0;">' + catOrder.filter(function(catId){ return byCat[catId] && byCat[catId].length; }).map(function(catId){
    var catItems = byCat[catId];
    var label = catId==="__sin_cat__" ? "Sin categoría" : icpBeliefTransformCatLabel(catId);
    var open = !!state.icpBeliefTransformCatsOpen[catId];
    return '<div class="lesson-module">'+
      '<button type="button" class="lesson-module-head" data-belief-cat-toggle="'+esc(catId)+'">'+
        iconSVG(open?'chevronDown':'chevronRight',15)+
        '<span class="lesson-module-head-text">'+
          '<span class="lesson-module-title">'+esc(label)+'</span>'+
          '<span class="lesson-module-count">'+catItems.length+' creencia'+(catItems.length===1?'':'s')+'</span>'+
        '</span>'+
      '</button>'+
      (open ? '<div style="padding:0 16px 16px;"><div class="stack">'+catItems.map(function(it){
        var gov = icpBeliefTransformField(it,"governs");
        var adv = icpBeliefTransformField(it,"avance");
        return '<button type="button" class="value-item" data-belief-open="'+it.id+'" style="width:100%;text-align:left;background:none;border:none;cursor:pointer;display:flex;flex-direction:column;gap:6px;">'+
            '<span style="font-size:13.5px;font-weight:600;line-height:1.4;">'+(it.text?esc(it.text):'<span style="color:var(--muted-2);">Sin descripción todavía</span>')+'</span>'+
            '<span class="row" style="gap:6px;flex-wrap:wrap;">'+
              '<span class="status-chip '+icpBeliefTransformChipClass(gov.value)+'">Me gobierna '+gov.value+'/10</span>'+
              '<span class="status-chip '+icpBeliefTransformChipClass(adv.value)+'">Avance '+adv.value+'/10</span>'+
            '</span>'+
            (it.transformed ? '<span style="font-size:12.5px;color:var(--muted);">Quiero transformarla en: '+esc(it.transformed)+'</span>' : '')+
            '<span style="font-size:11px;color:var(--muted-2);">Registrada el '+fmtDateLong((it.createdAt||todayISO()).slice(0,10))+'</span>'+
          '</button>';
      }).join('')+'</div></div>' : '')+
    '</div>';
  }).join('') + '</div>';
  return html;
}
function icpBeliefTransformDetailHTML(it){
  var gov = icpBeliefTransformField(it,"governs");
  var adv = icpBeliefTransformField(it,"avance");
  var govHist = gov.log.map(function(l){return l.value;});
  var advHist = adv.log.map(function(l){return l.value;});
  return '<div class="card">'+
    '<button type="button" class="btn ghost" id="belief-back" style="margin-bottom:14px;">'+iconSVG('chevronLeft',14)+'<span>Volver a mis creencias</span></button>'+
    '<div class="belief-cell-label" style="margin-bottom:6px;">Categoría</div>'+
    '<select id="belief-cat-edit" style="width:100%;margin-bottom:16px;">'+
      '<option value=""'+(!it.cat?' selected':'')+'>Sin categoría</option>'+
      ICP_BELIEF_CATEGORIES_FIXED.map(function(c){ return '<option value="'+esc(c.id)+'"'+(it.cat===c.id?' selected':'')+'>'+esc(c.label)+'</option>'; }).join('')+
    '</select>'+
    '<div class="belief-cell-label" style="margin-bottom:6px;">Mi creencia actual</div>'+
    '<textarea id="belief-text-edit" style="min-height:70px;margin-bottom:18px;" placeholder="¿Qué crees actualmente?">'+esc(it.text||"")+'</textarea>'+
    '<span style="font-size:12.5px;color:var(--muted);">¿Cuánto me gobierna esta creencia? · 0 = no me gobierna, 10 = gobierna completamente</span>'+
    '<div class="row between" style="gap:10px;align-items:center;margin-top:8px;">'+
      '<input type="range" min="0" max="10" value="'+gov.value+'" id="belief-governs-edit" style="flex:1;">'+
      '<span class="v mono" id="belief-governs-out" style="width:20px;text-align:right;">'+gov.value+'</span>'+
    '</div>'+
    (govHist.length>1 ? ('<p class="sub" style="margin:6px 0 0;">Desde '+fmtDateLong(gov.log[0].date)+': '+gov.log[0].value+' → '+gov.value+'/10</p>'+sparklineSVG(govHist,0,10,'var(--accent)',260,36)) : '')+
    '<div class="belief-cell-label" style="margin:20px 0 6px;">¿En qué quiero transformar esta creencia?</div>'+
    '<textarea id="belief-transform-edit" style="min-height:70px;margin-bottom:18px;" placeholder="¿Cómo eliges transformarla?">'+esc(it.transformed||"")+'</textarea>'+
    '<span style="font-size:12.5px;color:var(--muted);">Nivel de avance en esta transformación</span>'+
    '<div class="row between" style="gap:10px;align-items:center;margin-top:8px;">'+
      '<input type="range" min="0" max="10" value="'+adv.value+'" id="belief-avance-edit" style="flex:1;">'+
      '<span class="v mono" id="belief-avance-out" style="width:20px;text-align:right;">'+adv.value+'</span>'+
    '</div>'+
    (advHist.length>1 ? ('<p class="sub" style="margin:6px 0 0;">Desde '+fmtDateLong(adv.log[0].date)+': '+adv.log[0].value+' → '+adv.value+'/10</p>'+sparklineSVG(advHist,0,10,'var(--teal)',260,36)) : '')+
    '<p class="sub" style="margin:20px 0 0;font-size:12px;">Fecha de registro: '+fmtDateLong((it.createdAt||todayISO()).slice(0,10))+'</p>'+
    '<button type="button" class="btn ghost danger" id="belief-del" style="margin-top:18px;">'+iconSVG('close',13)+'<span>Eliminar esta creencia</span></button>'+
  '</div>';
}
function creenciasRecursosContentHTML(){
  if(!creenciasRecursosLoaded()){
    var elapsedC = state.subscribeStartedAt ? (Date.now()-state.subscribeStartedAt) : 0;
    return loadingOrStuckCard("Creencias actuales y su transformación", elapsedC<=10000);
  }
  var sel = state.icpBeliefTransformSelected ? state.icpBeliefTransforms.find(function(x){return x.id===state.icpBeliefTransformSelected;}) : null;
  return sel ? icpBeliefTransformDetailHTML(sel) : icpBeliefTransformListHTML();
}
function icpBeliefTransformPatch(id, patch){
  var b = state.icpBeliefTransforms.find(function(x){return x.id===id;});
  if(!b) return;
  Object.assign(b, patch);
  if(state.db) uColl("icpBeliefTransforms").doc(id).update(patch).catch(function(e){ uColl("icpBeliefTransforms").doc(id).set(b); });
}
function icpBeliefTransformRateChange(id, key, val){
  var b = state.icpBeliefTransforms.find(function(x){return x.id===id;});
  if(!b) return;
  var cur = icpBeliefTransformField(b,key);
  var log = cur.log.slice();
  var today = todayISO();
  var last = log[log.length-1];
  if(last && last.date===today){ log[log.length-1] = {date:today,value:val}; } else { log.push({date:today,value:val}); }
  var next = {value:val, log:log};
  var patch = {}; patch[key] = next;
  icpBeliefTransformPatch(id, patch);
}
function wireCreenciasRecursos(){
  if(!creenciasRecursosLoaded()){
    var rbC = $('#retry-db-load'); if(rbC) rbC.addEventListener('click', function(){ initDb(); });
    return;
  }
  if(state.icpBeliefTransformSelected && !state.icpBeliefTransforms.find(function(x){return x.id===state.icpBeliefTransformSelected;})){
    state.icpBeliefTransformSelected = null;
  }
  if(!state.icpBeliefTransformSelected){
    $all('[data-belief-cat-toggle]').forEach(function(btn){
      btn.addEventListener('click', function(){
        var catId = btn.getAttribute('data-belief-cat-toggle');
        state.icpBeliefTransformCatsOpen[catId] = !state.icpBeliefTransformCatsOpen[catId];
        renderDiarioCreencias();
      });
    });
    $all('[data-belief-open]').forEach(function(btn){
      btn.addEventListener('click', function(){
        state.icpBeliefTransformSelected = btn.getAttribute('data-belief-open');
        renderDiarioCreencias();
      });
    });
    var addBtn = $('#belief-add');
    if(addBtn) addBtn.addEventListener('click', function(){
      var id = "belief_"+Date.now()+"_"+Math.floor(Math.random()*999);
      var b = {id:id, cat:"", text:"", transformed:"", createdAt:new Date().toISOString(), governs:{value:0,log:[]}, avance:{value:0,log:[]}};
      state.icpBeliefTransforms.push(b);
      if(state.db) uColl("icpBeliefTransforms").doc(id).set({cat:"",text:"",transformed:"",createdAt:b.createdAt,governs:b.governs,avance:b.avance}).catch(function(e){console.error(e);});
      state.icpBeliefTransformSelected = id;
      renderDiarioCreencias();
      setTimeout(function(){ var ta=$('#belief-text-edit'); if(ta) ta.focus(); }, 30);
    });
    return;
  }
  var backBtn = $('#belief-back');
  if(backBtn) backBtn.addEventListener('click', function(){ state.icpBeliefTransformSelected = null; renderDiarioCreencias(); });
  var id = state.icpBeliefTransformSelected;
  var catSel = $('#belief-cat-edit');
  if(catSel) catSel.addEventListener('change', function(){ icpBeliefTransformPatch(id, {cat:catSel.value}); });
  var textTa = $('#belief-text-edit');
  if(textTa) textTa.addEventListener('input', debounce(function(){ icpBeliefTransformPatch(id, {text:textTa.value}); },500));
  var transformTa = $('#belief-transform-edit');
  if(transformTa) transformTa.addEventListener('input', debounce(function(){ icpBeliefTransformPatch(id, {transformed:transformTa.value}); },500));
  var govInp = $('#belief-governs-edit');
  if(govInp){
    govInp.addEventListener('input', function(){ var out=$('#belief-governs-out'); if(out) out.textContent=govInp.value; });
    govInp.addEventListener('change', function(){ icpBeliefTransformRateChange(id, "governs", parseInt(govInp.value,10)); renderDiarioCreencias(); });
  }
  var advInp = $('#belief-avance-edit');
  if(advInp){
    advInp.addEventListener('input', function(){ var out=$('#belief-avance-out'); if(out) out.textContent=advInp.value; });
    advInp.addEventListener('change', function(){ icpBeliefTransformRateChange(id, "avance", parseInt(advInp.value,10)); renderDiarioCreencias(); });
  }
  var delBtn = $('#belief-del');
  if(delBtn) delBtn.addEventListener('click', function(){
    armDangerButton(delBtn, "¿Eliminar? Toca de nuevo", function(){
      state.icpBeliefTransforms = state.icpBeliefTransforms.filter(function(x){return x.id!==id;});
      if(state.db) uColl("icpBeliefTransforms").doc(id).delete().catch(function(e){console.error(e);});
      state.icpBeliefTransformSelected = null;
      renderDiarioCreencias();
    });
  });
}

