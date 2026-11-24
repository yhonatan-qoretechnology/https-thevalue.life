/* ---- Descripción ---- */
function crmDescripcionHTML(){
  function step(n, t, d, go){ return '<li class="fz-step"><span class="val-step-n">'+n+'</span><div><b>'+esc(t)+'</b><p class="sub">'+esc(d)+'</p><button type="button" class="fz-link" data-diario-module-tab="'+go+'">Ir a '+esc(t)+' '+iconSVG('chevronRight',13)+'</button></div></li>'; }
  return '<section class="card val-hero">'+
      '<h2 class="val-hero-t">Lo que crees decide lo que haces</h2>'+
      '<p>Tus creencias son las gafas con las que miras tu vida. Algunas te ayudan; otras te frenan sin que lo notes. Este sistema te ayuda a descubrirlas, cuestionarlas con pruebas, construir creencias nuevas y realistas, y ponerlas a prueba en la vida real, que es lo que de verdad las cambia.</p>'+
      '<div class="val-hero-stats"><div><b>37</b><span>creencias en el test</span></div><div><b>23</b><span>ejercicios</span></div><div><b>90</b><span>días de programa</span></div></div>'+
      '<button type="button" class="btn primary" data-diario-module-tab="'+(crmMem().mis.length ? 'hoy' : 'test')+'">'+iconSVG('play',14)+'<span>'+(crmMem().mis.length ? 'Seguir' : 'Empezar')+'</span></button>'+
    '</section>'+
    '<div class="val-desc-grid">'+
      '<section class="card"><h3>Qué vas a hacer</h3><ol class="fz-steps">'+
        step(1, "Test", "Antes de empezar, puntúa de 0 a 10 cuánto te identificas con cada una de las 37 creencias habituales y guárdalo. Verás las que más te limitan y podrás pasarlas al Registro. Repítelo cuando quieras: el historial te muestra cómo cambian.", "test")+
        step(2, "Registro", "Añade las creencias que quieres trabajar (del test o escritas por ti) y responde a siete preguntas. Al final de cada una puedes guardarla, editarla o eliminarla. Empieza por una o dos.", "mis")+
        step(3, "Tareas diarias", "Cada día, para las creencias de tu Registro: cuánto te creíste la vieja y la nueva, y una prueba a favor de la nueva. Si sigues el programa de 90 días, aquí verás también el día que toca.", "hoy")+
        step(4, "Ejercicios", "23 ejercicios paso a paso en cuatro etapas: descubrir, cuestionar, construir y actuar. En cada uno eliges la creencia del Registro que vas a trabajar.", "ejercicios")+
        step(5, "Meditaciones", "Meditaciones guiadas para mirar tus creencias con calma. Marca cada una como practicada.", "actividades")+
        step(6, "Evaluación", "Todo tu avance junto: cuánto te crees cada creencia al empezar y ahora, la tendencia semana a semana, tus tests, tus ejercicios, tus meditaciones y la autoevaluación en 8 aspectos.", "resultados")+
      '</ol></section>'+
      '<section class="card"><h3>Tres niveles de creencias</h3>'+CRM.niveles.map(function(n){ return '<div class="crm-nivel"><b>'+esc(n[0])+'</b><span class="sub">'+esc(n[1])+'</span><span class="em-msg">'+esc(n[2])+'</span></div>'; }).join('')+
        '<p class="sub">Según la terapia cognitiva de Aaron Beck. Trabajar los pensamientos del día a día ayuda a llegar a las creencias de fondo.</p></section>'+
      '<section class="card pdm-faq"><h3>Preguntas para entender tus creencias</h3>'+CRM.faq.map(function(f){ return '<details><summary>'+esc(f.q)+'</summary><p>'+esc(f.a)+'</p></details>'; }).join('')+'</section>'+
      '<section class="card"><h3>Lo que esto no es</h3><ul class="val-list">'+CRM.noes.map(function(x){ return '<li>'+esc(x)+'</li>'; }).join('')+'</ul></section>'+
      '<section class="card"><h3>De dónde sale</h3><p class="sub">Distinguimos lo que tiene respaldo de investigación de lo que es filosofía, enseñanza espiritual o propuesta de divulgación.</p>'+crmRefsHTML(CRM.refs)+'</section>'+
      '<section class="card"><h3>Antes de empezar</h3><ul class="val-list is-muted">'+
        '<li>Es una herramienta para conocerte, no un tratamiento psicológico.</li>'+
        '<li>Si una creencia está ligada a un trauma o a una depresión o ansiedad intensas, trabájala con un profesional.</li>'+
        '<li>Si lo estás pasando mal, habla con un profesional. Si en algún momento piensas en hacerte daño, llama al <b>024</b> (gratuito, 24 horas). En una emergencia, al <b>112</b>.</li>'+
      '</ul></section>'+
    '</div>';
}

/* ---- Escalas ---- */
function crmPctHTML(cur, act, inv){
  var b = '';
  for(var n=0; n<=100; n+=10) b += '<button type="button" class="abm-s10-b'+(cur===n?' is-on':'')+'" style="'+(cur===n?'background:'+crmPctCol(n, inv)+';border-color:'+crmPctCol(n, inv)+';':'')+'" data-crm="'+act+':'+n+'" aria-pressed="'+(cur===n)+'">'+n+'</button>';
  return '<div class="abm-s10 crm-pct">'+b+'</div><div class="abm-s10l"><span>0 % · Nada</span><span>50 %</span><span>100 % · Totalmente</span></div>';
}
function crmS10HTML(cur, act){
  var b = '';
  for(var n=1; n<=10; n++) b += '<button type="button" class="vd-s10-b'+(cur===n?' is-on':'')+'" style="'+(cur===n?'background:'+crmScoreCol(n)+';border-color:'+crmScoreCol(n)+';':'')+'" data-crm="'+act+':'+n+'" aria-pressed="'+(cur===n)+'">'+n+'</button>';
  return '<div class="vd-s10">'+b+'</div>';
}

/* ---- Hoy ---- */
function crmHoyHTML(){
  var h = '';
  if(crmProgActive()){
    var cd = crmCurDay();
    if(cd===CRM_N+1) h += '<section class="card val-empty fz-done">'+iconSVG('check',30)+'<h3>Has completado los 90 días</h3><p class="sub">Haz tu autoevaluación final y compara con tu punto de partida.</p><button type="button" class="btn primary" data-diario-module-tab="evaluacion">Autoevaluación final</button></section>';
    else if(cd<0) h += '<section class="card val-empty fz-done">'+iconSVG('check',30)+'<h3>Día completado</h3><p class="sub">Mañana: <b>'+esc(CRM_PROG.dias[-cd-1].tema)+'</b>. Vas por el día '+crmDoneCount()+' de '+CRM_N+'.</p><button type="button" class="fz-link" data-diario-module-tab="programa">Ver el programa '+iconSVG('chevronRight',13)+'</button></section>';
    else h += crmDiaHTML(cd);
  }
  return h + crmCheckinHTML();
}
function crmDiaHTML(n){
  var D = CRM_PROG.dias[n-1], S = CRM_PROG.sems[D.sem-1], st = crmMem().prog.days[n] || {}, ck = state.crmDia && state.crmDia.n===n ? state.crmDia : (state.crmDia = {n:n, resp:(st.resp||[]).slice(), eval:st.eval||null, accion:!!st.accion});
  var ej = D.ej ? CRM_EJ_IDX[D.ej] : null;
  return '<section class="card pdm-dia"><span class="fz-stepk">Día '+n+' de '+CRM_N+' · Semana '+D.sem+': '+esc(S.t)+' · '+D.min+' min</span><h3>'+esc(D.tema)+'</h3><p>'+esc(D.conc)+'</p>'+
    (ej ? '<div class="pdm-ejlink"><span>'+iconSVG('edit',15)+' <b>Ejercicio:</b> '+esc(ej.n)+'</span><button type="button" class="btn" data-crm="ej:'+D.ej+'">Hacer el ejercicio</button></div>' : '')+
    D.pregs.map(function(q, i){ return '<p class="fz-q">'+esc(q)+'</p><textarea class="fz-input vd-ta" data-crm-dia="'+i+'" rows="2" maxlength="800">'+esc(ck.resp[i]||"")+'</textarea>'; }).join('')+
    '<button type="button" class="vd-check'+(ck.accion?' is-on':'')+'" data-crm="accion:'+n+'" aria-pressed="'+ck.accion+'"><span class="vd-box">'+(ck.accion?iconSVG('check',14):'')+'</span><span><b>Acción de hoy:</b> '+esc(D.accion)+'</span></button>'+
    '<p class="fz-q">Evaluación personal: ¿cuánto te ha ayudado el día de hoy?</p>'+crmS10HTML(ck.eval, "diaeval")+
    '<div class="fz-savebar"><button type="button" class="btn primary" data-crm="diasave:'+n+'"'+(ck.eval?'':' disabled')+'>'+iconSVG('check',15)+'<span>Completar el día '+n+'</span></button>'+(ck.eval?'':'<span class="sub">Puntúa el día para completarlo</span>')+'</div>'+
  '</section>';
}
function crmCheckinHTML(){
  var m = crmMem(), act = m.mis.filter(function(c){ return c.estado!=="transformada"; });
  if(!act.length) return '<section class="card"><h3>Tu creencia hoy</h3><p class="sub">Cuando añadas una creencia en el Registro, aquí podrás anotar cada día cuánto te la creíste y una prueba a favor de la creencia nueva.</p><button type="button" class="btn" data-diario-module-tab="mis">Ir al registro</button></section>';
  var sel = state.crmCk && crmCre(state.crmCk.id) ? state.crmCk : (state.crmCk = {id:act[0].id, v:null, n:null, ev:""});
  var C = crmCre(sel.id), hoy = fzToday(), done = (C.log||[]).find(function(l){ return l.date===hoy && l.daily; });
  var h = '<section class="card"><span class="fz-stepk">Registro diario · 1 minuto</span><h3>Tu creencia hoy</h3>'+
    (act.length>1 ? '<div class="fz-chips">'+act.map(function(x){ var on = x.id===sel.id; return '<button type="button" class="val-fchip fz-chip'+(on?' is-on':'')+'" data-crm="cksel:'+x.id+'" aria-pressed="'+on+'">'+esc(x.texto)+'</button>'; }).join('')+'</div>' : '<p class="em-msg">«'+esc(C.texto)+'»</p>');
  if(done && !sel.edit) return h + '<p class="em-msg">Hoy anotaste: te creíste la vieja un <b>'+done.vieja+' %</b>'+(done.nueva!==null && done.nueva!==undefined ? ' y la nueva un <b>'+done.nueva+' %</b>' : '')+'.'+(done.ev ? ' Prueba: '+esc(done.ev) : '')+'</p><button type="button" class="fz-link" data-crm="ckedit:0">Cambiar</button></section>'+crmHistHTML(C, 5);
  var ckTail = crmHistHTML(C, 5);
  return h + '<p class="fz-q">¿Cuánto te la creíste hoy?</p>'+crmPctHTML(sel.v, "ckv", true)+
    (C.nueva ? '<p class="fz-q">¿Y cuánto te creíste la nueva? «'+esc(C.nueva)+'»</p>'+crmPctHTML(sel.n, "ckn", false) : '<p class="sub">Escribe una creencia nueva en su ficha para medir también cuánto te la crees.</p>')+
    '<p class="fz-q">Una prueba de hoy a favor de la creencia nueva (opcional)</p><input type="text" class="fz-input" id="crm-ck-ev" maxlength="300" value="'+esc(sel.ev||"")+'" placeholder="Ej.: pedí ayuda en el trabajo y me la dieron">'+
    '<button type="button" class="btn primary fz-mt" data-crm="cksave:0"'+(sel.v!==null ? '' : ' disabled')+'>Guardar</button></section>'+ckTail;
}

/* Historial del registro diario de una creencia: cada día anotado y cada cambio que hiciste ese día. */
function crmHistHTML(c, limit){
  var rows = [];
  (c.log||[]).forEach(function(l){ if(l.daily) rows.push({date:l.date, at:l.at||"", v:l.vieja, n:l.nueva, ev:l.ev, kind:"reg"}); });
  (c.cambios||[]).forEach(function(x){ rows.push({date:x.date, at:x.at||"", v:x.de.vieja, n:x.de.nueva, ev:x.de.ev, kind:"prev", to:x.a}); });
  if(!rows.length) return limit ? '' : '<section class="card"><h3>Historial</h3><p class="sub">Aún no hay registros. Cada vez que anotes o cambies cuánto te la crees en Tareas diarias, quedará aquí.</p></section>';
  rows.sort(function(a, b){ return (b.date+b.at).localeCompare(a.date+a.at); });
  var shown = limit ? rows.slice(0, limit) : rows;
  var pct = function(x){ return x===null || x===undefined ? '—' : x+' %'; };
  return '<section class="card crm-hist"><h3>Historial</h3><ul>'+shown.map(function(r){
    return '<li class="'+(r.kind==="prev"?'is-prev':'')+'"><span class="crm-hist-d">'+esc(fzFDate(r.date))+(r.at ? ' · '+esc(r.at) : '')+'</span>'+
      '<span>'+(r.kind==="prev" ? 'Cambiado: ' : '')+'vieja <b>'+pct(r.v)+'</b> · nueva <b>'+pct(r.n)+'</b>'+(r.kind==="prev" && r.to ? ' → vieja <b>'+pct(r.to.vieja)+'</b> · nueva <b>'+pct(r.to.nueva)+'</b>' : '')+'</span>'+
      (r.ev ? '<span class="sub">Prueba: '+esc(r.ev)+'</span>' : '')+'</li>';
  }).join('')+'</ul>'+(limit && rows.length>limit ? '<button type="button" class="fz-link" data-crm="sel:'+c.id+'">Ver todo el historial '+iconSVG('chevronRight',13)+'</button>' : '')+'</section>';
}

/* ---- Mis creencias ---- */
function crmMisHTML(){
  if(state.crmNew) return crmNuevaHTML();
  if(state.crmSel && crmCre(state.crmSel)) return crmFichaHTML(crmCre(state.crmSel));
  var m = crmMem(), h = '<section class="card"><div class="row between" style="gap:12px;flex-wrap:wrap;align-items:flex-end;"><div><h3>Registro</h3><p class="sub">Las creencias que estás trabajando. Empieza por una o dos. Llena la información y pulsa «Guardar»: pasará a Tareas diarias y podrás añadir otra.</p></div><div class="row" style="gap:8px;"><button type="button" class="btn" data-diario-module-tab="test">Del test</button><button type="button" class="btn primary" data-crm="nueva:0">'+iconSVG('plus',15)+'<span>Escribir la mía</span></button></div></div></section>';
  if(!m.mis.length) return h + '<section class="card val-empty">'+iconSVG('sparkles',30)+'<h3>Aún no has añadido ninguna</h3><p class="sub">Haz el test con 37 creencias habituales y añade las que más te limitan, o escribe la tuya.</p></section>';
  h += '<section class="card"><div class="fz-cap-grid">'+m.mis.map(function(c){
    var v = crmViejaNow(c), n = crmNuevaNow(c), est = CRM.estados.find(function(e){ return e[0]===(c.estado||"activa"); });
    var spark = (c.log||[]).filter(function(l){ return l.vieja!==undefined; }).slice(-14).map(function(l){ return '<i style="height:'+Math.max(6, l.vieja)+'%;background:'+crmPctCol(l.vieja, true)+'"></i>'; }).join('');
    return '<button type="button" class="fz-cap vd-card" data-crm="sel:'+c.id+'"><div class="fz-cap-h"><b>«'+esc(c.texto)+'»</b><span class="fz-score"'+(crmHasLog(c)?' style="color:'+crmPctCol(v, true)+'"':'')+'>'+v+' %</span></div>'+
      (c.nueva ? '<p class="sub">Nueva: «'+esc(c.nueva)+'» · '+n+' %</p>' : '')+
      (spark ? '<div class="vd-spark">'+spark+'</div>' : '')+
      '<div class="fz-tags"><span class="fz-tag '+(est[0]==="transformada"?'is-fort':est[0]==="cuestionando"?'is-eme':'is-des')+'">'+esc(est[1])+'</span><span class="fz-tag is-conf">'+esc(crmCatT(c.cat))+'</span></div></button>';
  }).join('')+'</div></section>';
  return h;
}
function crmNuevaHTML(){
  var n = state.crmNew;
  return '<div class="vd-fhead"><button type="button" class="fz-link" data-crm="nuevacancel:0">'+iconSVG('chevronLeft',13)+' '+(n.edit ? 'Volver a la creencia' : 'Volver al registro')+'</button></div>'+
    '<section class="card"><span class="fz-stepk">'+(n.edit ? 'Editar creencia' : 'Nueva creencia')+'</span><h3>¿Qué crees que te limita?</h3>'+
      '<p class="fz-q">La creencia, en una frase</p><input type="text" class="fz-input" id="crm-n-texto" maxlength="140" value="'+esc(n.texto||"")+'" placeholder="Ej.: Si digo lo que pienso, me rechazarán">'+
      '<p class="fz-q">Ámbito</p><div class="fz-chips">'+crmCats().map(function(c){ var on = n.cat===c.cat; return '<button type="button" class="val-fchip fz-chip'+(on?' is-on':'')+'" data-crm="ncat:'+c.cat+'" aria-pressed="'+on+'">'+esc(c.titulo.replace(/^Creencias sobre /, ""))+'</button>'; }).join('')+
        '<button type="button" class="val-fchip fz-chip'+(n.cat==="otra"?' is-on':'')+'" data-crm="ncat:otra">Otra</button></div>'+
      '<p class="fz-q">¿Cuánto te frena en tu vida?</p><div class="fz-pair pdm-v5">'+["Casi nada","Algo","Bastante","Mucho","Muchísimo"].map(function(r, i){ return '<button type="button" class="fz-pair-b'+(n.imp===i+1?' is-on':'')+'" data-crm="nimp:'+(i+1)+'">'+esc(r)+'</button>'; }).join('')+'</div>'+
      '<p class="fz-q">Creencia nueva (opcional, puedes escribirla más adelante)</p><input type="text" class="fz-input" id="crm-n-nueva" maxlength="160" value="'+esc(n.nueva||"")+'" placeholder="Una alternativa realista que podrías llegar a creer">'+
      '<div class="fz-savebar"><button type="button" class="btn primary" data-crm="nsave:0"'+(String(n.texto||"").trim().length>=4 && n.cat && n.imp ? '' : ' disabled')+'>'+iconSVG('check',15)+'<span>'+(n.edit ? 'Guardar cambios' : 'Guardar creencia')+'</span></button><button type="button" class="btn" data-crm="nuevacancel:0">Cancelar</button><span class="sub">Frase, ámbito y cuánto te frena. Cuánto te la crees lo anotarás en Tareas diarias.</span></div></section>';
}
/* Propuestas para la creencia nueva: la alternativa del catálogo (si la hay) y tres plantillas
   realistas construidas con la frase de la persona. Nada se guarda hasta que elige una. */
function crmNuevaSugs(c){
  var src = c.src && typeof tvSugerenciaById==="function" ? tvSugerenciaById(c.src) : null, t = String(c.texto||"").trim().replace(/[.«»]+$/,"").replace(/^«/,"");
  var low = t.charAt(0).toLowerCase()+t.slice(1), out = [];
  if(src && src.alternativa) out.push(src.alternativa);
  out.push("Aunque a veces piense que "+low+", puedo aprender y mejorar paso a paso.");
  out.push("Tengo pruebas de que «"+t+"» no siempre es verdad, y puedo fijarme en ellas.");
  out.push("Puedo hacer lo que me importa aunque aparezca la idea de que "+low+".");
  return out;
}
function crmFichaHTML(c){
  var resp = c.resp || {}, src = c.src && typeof tvSugerenciaById==="function" ? tvSugerenciaById(c.src) : null;
  var v = crmViejaNow(c), n = crmNuevaNow(c), hechos = crmMem().ejs.filter(function(e){ return e.cre===c.id; });
  var evs = (c.log||[]).filter(function(l){ return l.ev; }).slice(-8).reverse();
  var h = '<div class="vd-fhead"><button type="button" class="fz-link" data-crm="selback:0">'+iconSVG('chevronLeft',13)+' Volver al registro</button></div>'+
    '<section class="card val-hero"><span class="fz-stepk">'+esc(crmCatT(c.cat))+'</span><h2 class="val-hero-t">«'+esc(c.texto)+'»</h2>'+
      '<div class="val-hero-stats"><div><b'+(crmHasLog(c)?' style="color:'+crmPctCol(crmViejaIni(c), true)+'"':'')+'>'+crmViejaIni(c)+' %</b><span>me la creía al empezar</span></div><div><b'+(crmHasLog(c)?' style="color:'+crmPctCol(v, true)+'"':'')+'>'+v+' %</b><span>me la creo ahora</span></div><div><b>'+n+' %</b><span>me creo la nueva</span></div></div>'+
      '<p class="sub crm-note">'+iconSVG('info',13)+' Esto irá cambiando desde <button type="button" class="fz-link" data-diario-module-tab="hoy">Tareas diarias</button>.</p></section>';
  h += '<section class="card"><h3>Mi creencia nueva</h3><p class="sub">Una alternativa realista y creíble, no una afirmación exagerada.'+(src && src.alternativa ? ' Sugerencia: «'+esc(src.alternativa)+'».' : '')+'</p>'+
    '<div class="crm-nueva-row"><input type="text" class="fz-input" data-crm-nueva="'+c.id+'" maxlength="200" value="'+esc(c.nueva||"")+'" placeholder="Ej.: Puedo aprender lo que necesito, paso a paso">'+
      '<button type="button" class="btn crm-help-btn'+(state.crmHelp===c.id?' is-on':'')+'" data-crm="nhelp:'+c.id+'" aria-expanded="'+(state.crmHelp===c.id)+'">'+iconSVG('sparkles',15)+'<span>Ayúdame</span></button></div>'+
    (state.crmHelp===c.id ? '<div class="crm-sugs"><p class="sub">Elige una propuesta para rellenarla. Después puedes cambiarla con tus palabras.</p>'+crmNuevaSugs(c).map(function(s, i){ return '<button type="button" class="crm-sug" data-crm="nusar:'+c.id+':'+i+'">'+iconSVG('check',14)+'<span>'+esc(s)+'</span></button>'; }).join('')+'</div>' : '')+
    '</section>';
  h += '<section class="card"><h3>¿En qué punto estás?</h3><div class="fz-pair pdm-v3">'+CRM.estados.map(function(e){ return '<button type="button" class="fz-pair-b'+((c.estado||"activa")===e[0]?' is-on':'')+'" data-crm="est:'+c.id+':'+e[0]+'">'+esc(e[1])+'</button>'; }).join('')+'</div></section>';
  if(src) h += '<section class="card"><h3>Sobre esta creencia</h3>'+TV_SUG_FIELDS.filter(function(f){ return src[f[0]]; }).map(function(f){ return '<p><b>'+esc(f[1])+':</b> '+esc(src[f[0]])+'</p>'; }).join('')+'</section>';
  h += '<section class="card"><h3>Preguntas para conocerla</h3><p class="sub">Responde a tu ritmo; se guarda solo.</p>'+
    CRM.preguntas.map(function(q){ return '<p class="fz-q">'+esc(q[1])+'</p><textarea class="fz-input vd-ta" data-crm-resp="'+c.id+':'+q[0]+'" rows="2" maxlength="800">'+esc(resp[q[0]]||"")+'</textarea>'; }).join('')+'</section>';
  h += crmHistHTML(c, 0);
  if(evs.length) h += '<section class="card"><h3>Pruebas a favor de la nueva</h3><ul class="val-list">'+evs.map(function(l){ return '<li>'+esc(l.ev)+' <span class="sub">'+esc(fzFDate(l.date))+'</span></li>'; }).join('')+'</ul></section>';
  h += '<section class="card"><h3>Ejercicios para esta creencia</h3>'+CRM_GRUPOS.map(function(g){ return '<div class="fz-dom">'+esc(g[1])+'</div><div class="fz-chips">'+g[2].map(function(id){ var k = hechos.filter(function(z){ return z.ej===id; }).length; return '<button type="button" class="val-fchip fz-chip'+(k?' is-on':'')+'" data-crm="ejc:'+id+':'+c.id+'">'+esc(CRM_EJ_IDX[id].n)+(k ? ' ✓' : '')+'</button>'; }).join('')+'</div>'; }).join('')+'</section>';
  h += '<section class="card crm-ficha-acts"><h3>Esta creencia</h3><p class="sub">Guarda para volver al registro y añadir otra. Puedes editarla o eliminarla cuando quieras.</p>'+
    '<div class="crm-acts"><button type="button" class="btn primary" data-crm="fsave:'+c.id+'">'+iconSVG('check',15)+'<span>Guardar creencia</span></button>'+
    '<button type="button" class="btn" data-crm="edit:'+c.id+'">'+iconSVG('edit',15)+'<span>Editar</span></button>'+
    '<button type="button" class="btn crm-del" data-crm="del:'+c.id+'">'+iconSVG('close',14)+'<span>Eliminar</span></button></div></section>';
  return h;
}

/* ---- Test inicial: puntuar de 0 a 10 cada creencia del catálogo (config/creencias.test) ---- */
function crmTestScores(){ var t = crmMem().test; return t && t.scores ? t.scores : {}; }
function crmTestTotal(){ return crmCats().reduce(function(a, c){ return a + c.items.length; }, 0); }
function crmTestN(){ return Object.keys(crmTestScores()).length; }
function crmTestHTML(){
  var mine = {}, sc = crmTestScores(), tot = crmTestTotal(), nn = crmTestN(), open = state.crmCatOpen || null, hist = crmTestHist();
  crmMem().mis.forEach(function(c){ if(c.src) mine[c.src] = c.id; });
  var h = '<section class="card"><span class="fz-stepk">Test · '+(hist.length ? 'puedes repetirlo cuando quieras' : 'antes de empezar')+'</span><h3>¿Cuánto te identificas con cada creencia?</h3>'+
    '<p class="sub">Puntúa de 0 a 10 cada una de estas '+tot+' creencias habituales (0 = nada, 10 = totalmente). Así verás cuáles son las que más te limitan. Al terminar, pulsa «Guardar test»: queda en tu historial para que, al repetirlo más adelante, veas cómo cambian.</p>'+
    '<div class="crm-tbar"><div class="crm-tbar-in" style="width:'+(tot ? Math.round(nn*100/tot) : 0)+'%"></div></div><p class="sub" style="margin-top:6px;">'+nn+' de '+tot+' puntuadas</p></section>';
  var top = [];
  crmCats().forEach(function(cat){ cat.items.forEach(function(it){ var v = sc[it.id]; if(v!==undefined && v>=6) top.push({it:it, v:v}); }); });
  top.sort(function(a, b){ return b.v - a.v; });
  if(nn) h += '<section class="card crm-ttop"><h3>Las que más te limitan</h3>'+(top.length ?
      '<p class="sub">Las que puntuaste con 6 o más. Añade al Registro una o dos para empezar a trabajarlas.</p><ul class="crm-ttop-l">'+top.slice(0, 8).map(function(x){ var has = mine[x.it.id];
        return '<li><span class="crm-tsc" style="background:'+crmPctCol(x.v*10, true)+'">'+x.v+'</span><span class="crm-ttop-t">'+esc(x.it.texto)+'</span>'+
          '<button type="button" class="btn'+(has?'':' primary')+'" data-crm="'+(has ? 'sel:'+has : 'add:'+esc(x.it.id))+'">'+(has ? 'En el registro' : iconSVG('plus',14)+'<span>Trabajar</span>')+'</button></li>'; }).join('')+'</ul>'
      : '<p class="sub">Por ahora ninguna pasa de 5. Sigue puntuando o escribe la tuya en Registro.</p>')+'</section>';
  if(hist.length) h += crmTestHistHTML();
  crmCats().forEach(function(cat){
    h += '<section class="card"><div class="fz-dom">'+esc(cat.titulo)+'</div><div class="crm-test">'+cat.items.map(function(it){
      var v = sc[it.id], isO = open===String(it.id), has = mine[it.id], b = '';
      for(var k=0; k<=10; k++){ var on = v===k; b += '<button type="button" class="crm-t-b'+(on?' is-on':'')+'"'+(on?' style="background:'+crmPctCol(k*10, true)+';border-color:'+crmPctCol(k*10, true)+'"':'')+' data-crm="tst:'+esc(it.id)+':'+k+'" aria-pressed="'+on+'">'+k+'</button>'; }
      return '<div class="crm-ti'+(v!==undefined?' is-done':'')+'"><div class="crm-ti-h"><b>'+esc(it.texto)+'</b>'+(has ? '<span class="fz-tag is-fort">En el registro</span>' : '')+'</div>'+
        '<div class="crm-t-s" role="group" aria-label="Cuánto te identificas">'+b+'</div><div class="abm-s10l"><span>0 · Nada</span><span>10 · Totalmente</span></div>'+
        '<button type="button" class="fz-link" data-crm="cat:'+esc(it.id)+'" aria-expanded="'+isO+'">'+(isO ? 'Ocultar' : 'Qué significa y cómo cuestionarla')+' '+iconSVG(isO?'chevronDown':'chevronRight',13)+'</button>'+
        (isO ? '<div class="crm-ci-b">'+TV_SUG_FIELDS.filter(function(f){ return it[f[0]]; }).map(function(f){ return '<p><b>'+esc(f[1])+':</b> '+esc(it[f[0]])+'</p>'; }).join('')+
          '<button type="button" class="btn primary" data-crm="'+(has ? 'sel:'+has : 'add:'+esc(it.id))+'">'+(has ? 'Ver en el registro' : iconSVG('plus',14)+'<span>Trabajar esta creencia</span>')+'</button></div>' : '')+'</div>';
    }).join('')+'</div></section>';
  });
  h += '<section class="card crm-tsave"><h3>Guardar el test</h3><p class="sub">'+(nn<tot ? 'Llevas '+nn+' de '+tot+'. Puedes guardarlo aunque no hayas puntuado todas.' : 'Has puntuado las '+tot+'.')+' Se guarda con la fecha de hoy en tu historial y en Evaluación.</p>'+
    '<div class="crm-acts"><button type="button" class="btn primary" data-crm="tsave:0"'+(nn ? '' : ' disabled')+'>'+iconSVG('check',15)+'<span>Guardar test</span></button>'+
    (hist.length && nn ? '<button type="button" class="btn" data-crm="treset:0">Empezar de cero</button>' : '')+'</div></section>';
  return h;
}
function crmTestHist(){ var t = crmMem().test; return t && Array.isArray(t.hist) ? t.hist : []; }
function crmTestStats(scores){
  var ks = Object.keys(scores||{}), sum = 0, lim = 0;
  ks.forEach(function(k){ sum += scores[k]; if(scores[k]>=6) lim++; });
  return {n:ks.length, avg:ks.length ? Math.round(sum*10/ks.length)/10 : 0, lim:lim};
}
function crmFmt1(x){ return String(x).replace(".", ","); }
function crmTestHistHTML(){
  var hist = crmTestHist().slice().reverse();
  return '<section class="card crm-thist"><h3>Tu historial de tests</h3><p class="sub">Cada vez que guardas el test queda aquí. Si la media y el número de creencias limitantes bajan, vas avanzando.</p><ul>'+
    hist.map(function(t, i){ var st = crmTestStats(t.scores), prev = hist[i+1] ? crmTestStats(hist[i+1].scores) : null, d = prev ? Math.round((st.avg-prev.avg)*10)/10 : null;
      return '<li><span class="crm-hist-d">'+esc(fzFDate(t.date))+'</span><span>Media <b>'+crmFmt1(st.avg)+'</b> · <b>'+st.lim+'</b> limitantes (6 o más) · '+st.n+' puntuadas</span>'+
        (d!==null ? '<span class="crm-delta '+(d<0?'is-good':d>0?'is-bad':'')+'">'+(d<0 ? '▼ '+crmFmt1(-d) : d>0 ? '▲ '+crmFmt1(d) : '=')+'</span>' : '<span class="crm-delta">Primer test</span>')+'</li>'; }).join('')+'</ul></section>';
}

/* ---- Catálogo (lo usa ICP › Creencias › Biblioteca) ---- */
function crmCatalogoHTML(){
  var q = fzNorm(state.crmQ||""), mine = {}; crmMem().mis.forEach(function(c){ if(c.src) mine[c.src] = c.id; });
  var open = state.crmCatOpen || null;
  var h = '<section class="card"><h3>37 creencias limitantes habituales</h3><p class="sub">Ábrelas para ver qué significan, de dónde suelen venir, cómo cuestionarlas y una alternativa más realista. Añade al «Registro» las que reconozcas.</p>'+
    '</section>';
  q = "";
  crmCats().forEach(function(cat){
    var items = cat.items.filter(function(it){ return !q || fzNorm(it.texto+" "+(it.significa||"")).indexOf(q)>=0; });
    if(!items.length) return;
    h += '<section class="card"><div class="fz-dom">'+esc(cat.titulo)+'</div><div class="crm-cat">'+items.map(function(it){
      var isO = open===String(it.id), has = mine[it.id];
      return '<div class="crm-ci'+(isO?' is-open':'')+'"><button type="button" class="crm-ci-h" data-crm="cat:'+esc(it.id)+'" aria-expanded="'+isO+'"><span>'+esc(it.texto)+'</span>'+(has ? '<span class="fz-tag is-fort">En el registro</span>' : '')+iconSVG(isO?'chevronDown':'chevronRight',15)+'</button>'+
        (isO ? '<div class="crm-ci-b">'+TV_SUG_FIELDS.filter(function(f){ return it[f[0]]; }).map(function(f){ return '<p><b>'+esc(f[1])+':</b> '+esc(it[f[0]])+'</p>'; }).join('')+
          '<button type="button" class="btn primary" data-crm="'+(has ? 'sel:'+has : 'add:'+esc(it.id))+'">'+(has ? 'Ver en el registro' : iconSVG('plus',14)+'<span>Trabajar esta creencia</span>')+'</button></div>' : '')+'</div>';
    }).join('')+'</div></section>';
  });
  return h;
}

/* ---- Ejercicios ---- */
function crmEjerciciosHTML(){
  if(state.crmEj && CRM_EJ_IDX[state.crmEj]) return crmEjHTML(CRM_EJ_IDX[state.crmEj]);
  var f = state.crmEjF || "todas", m = crmMem();
  var h = '<section class="card"><h3>23 ejercicios</h3><p class="sub">Organizados en cuatro etapas: descubrir, cuestionar, construir y actuar. Cada uno con objetivo, pasos, duración, preguntas, resultado esperado y precauciones.</p>'+
    '<div class="seg fz-seg" role="group" aria-label="Etapa">'+[["todas","Todos"]].concat(CRM_GRUPOS.map(function(g){ return [g[0], g[1]]; })).map(function(o){ return '<button type="button" class="fz-seg-b'+(f===o[0]?' is-on':'')+'" data-crm="ejf:'+o[0]+'">'+o[1]+'</button>'; }).join('')+'</div></section>';
  CRM_GRUPOS.filter(function(g){ return f==="todas" || g[0]===f; }).forEach(function(g){
    h += '<section class="card"><div class="fz-dom">'+esc(g[1])+'</div><div class="fz-cap-grid">'+g[2].map(function(id){ var e = CRM_EJ_IDX[id], k = m.ejs.filter(function(z){ return z.ej===id; }).length;
      return '<button type="button" class="fz-cap vd-card" data-crm="ej:'+id+'"><div class="fz-cap-h"><b>'+esc(e.n)+'</b><span class="fz-tag is-conf">'+e.dur+' min</span></div><p class="sub">'+esc(e.obj)+'</p>'+(k ? '<div class="fz-tags"><span class="fz-tag is-fort">Hecho '+k+' '+(k===1?'vez':'veces')+'</span></div>' : '')+'</button>';
    }).join('')+'</div></section>';
  });
  return h;
}
function crmEjHTML(e){
  var ck = state.crmEjCk && state.crmEjCk.ej===e.id ? state.crmEjCk : (state.crmEjCk = {ej:e.id, cre:state.crmEjCre||(crmMem().mis.length===1 ? crmMem().mis[0].id : null), resp:[]});
  var m = crmMem(), prev = m.ejs.filter(function(z){ return z.ej===e.id; }).slice(-3).reverse(), g = CRM_GRUPO[e.id];
  return '<div class="vd-fhead"><button type="button" class="fz-link" data-crm="ejback:0">'+iconSVG('chevronLeft',13)+' Todos los ejercicios</button></div>'+
    '<section class="card val-hero"><span class="fz-stepk">'+esc(g ? g[1] : "")+' · '+e.dur+' min</span><h2 class="val-hero-t">'+esc(e.n)+'</h2><p><b>Objetivo:</b> '+esc(e.obj)+'</p><p class="sub">'+esc(e.desc)+'</p></section>'+
    '<section class="card"><h3>Paso a paso</h3><ol class="vd-ol">'+e.pasos.map(function(p){ return '<li>'+esc(p)+'</li>'; }).join('')+'</ol><p class="em-msg"><b>Precaución:</b> '+esc(e.precaucion)+'</p></section>'+
    '<section class="card"><h3>Tu ejercicio</h3>'+
      (m.mis.length ? '<p class="fz-q">¿Sobre qué creencia vas a hacer este ejercicio?</p><p class="sub" style="margin-top:0;">Elige la que quieres trabajar ahora. Quedará guardado en su ficha y en tu Evaluación.</p><div class="fz-chips crm-ejcre">'+m.mis.map(function(x){ var on = ck.cre===x.id; return '<button type="button" class="val-fchip fz-chip'+(on?' is-on':'')+'" data-crm="ejcre:'+x.id+'" aria-pressed="'+on+'">'+esc(x.texto)+'</button>'; }).join('')+'</div>'
        : '<div class="em-msg"><p style="margin:0 0 8px;">Para hacer un ejercicio, primero añade en el Registro la creencia que quieres trabajar.</p><button type="button" class="btn" data-diario-module-tab="mis">Ir al registro</button></div>')+
      e.preguntas.map(function(q, i){ return '<p class="fz-q">'+esc(q)+'</p><textarea class="fz-input vd-ta" data-crm-ej="'+i+'" rows="'+(e.preguntas.length===1?5:2)+'" maxlength="3000">'+esc(ck.resp[i]||"")+'</textarea>'; }).join('')+
      '<p class="sub"><b>Resultado esperado:</b> '+esc(e.resultado)+'</p>'+
      '<div class="fz-savebar"><button type="button" class="btn primary" data-crm="ejsave:'+e.id+'"'+(ck.cre && crmCre(ck.cre) ? '' : ' disabled')+'>'+iconSVG('check',15)+'<span>Guardar ejercicio</span></button>'+(ck.cre && crmCre(ck.cre) ? '' : '<span class="sub">Elige primero la creencia</span>')+'</div></section>'+
    (prev.length ? '<section class="card"><h3>Tus veces anteriores</h3>'+prev.map(function(z){ var zc = z.cre && crmCre(z.cre); return '<details class="pdm-prev"><summary>'+esc(fzFDate(z.date))+'</summary><p class="crm-prev-cre"><b>Creencia:</b> '+(zc ? esc(zc.texto) : '<span class="sub">sin creencia elegida</span>')+'</p>'+(z.resp||[]).map(function(r, i){ return r ? '<p><b>'+esc(e.preguntas[i]||"")+'</b> '+esc(r)+'</p>' : ''; }).join('')+'</details>'; }).join('')+'</section>' : '');
}

/* ---- Programa ---- */
function crmProgramaHTML(){
  if(state.crmDiaView) return '<div class="vd-fhead"><button type="button" class="fz-link" data-crm="diaback:0">'+iconSVG('chevronLeft',13)+' Volver al programa</button></div>'+crmDiaHTML(state.crmDiaView);
  var p = crmMem().prog, av = crmAvail();
  var h = '<section class="card val-hero"><h2 class="val-hero-t">Programa de 90 días</h2><p>Tres etapas de 30 días; en cada una, cuatro fases: descubrir, cuestionar, construir y actuar. Cada día: un tema, su explicación, un ejercicio, preguntas, una acción concreta y una evaluación personal. Se abre un día nuevo cada día; si te saltas alguno, no se pierde.</p>'+
    (crmProgActive() ? '<div class="vd-prog"><i style="width:'+Math.round(crmDoneCount()*100/CRM_N)+'%"></i></div><p class="sub" style="margin-top:8px;">'+crmDoneCount()+' de '+CRM_N+' días completados · empezaste el '+esc(fzFDate(p.start))+'</p>' : '<button type="button" class="btn primary" data-crm="pstart:0">'+iconSVG('play',14)+'<span>Empezar hoy</span></button>')+'</section>';
  CRM_PROG.sems.forEach(function(S){
    if(S.ciclo && (S.n-1)%4===0) h += '<h2 class="icp-section-kicker with-divider">'+esc(S.ct)+'</h2>';
    h += '<section class="card"><span class="fz-stepk">Semana '+S.n+'</span><h3>'+esc(S.t)+'</h3><p class="sub">'+esc(S.d)+'</p><div class="pdm-days">'+
      CRM_PROG.dias.map(function(D, i){ return {D:D, n:i+1}; }).filter(function(x){ return x.D.sem===S.n; }).map(function(x){
        var st = p.days[x.n] || {}, open = crmProgActive() && x.n<=av;
        return '<div class="pdm-day'+(st.done?' is-done':'')+(open && !st.done?' is-open':'')+'"><span class="pdm-dn">'+(st.done?iconSVG('check',13):x.n)+'</span><div><b>'+esc(x.D.tema)+'</b><span class="sub">'+x.D.min+' min'+(st.eval ? ' · te ayudó '+st.eval+'/10' : '')+'</span></div>'+
          (open ? '<button type="button" class="fz-link" data-crm="dia:'+x.n+'">'+(st.done?'Revisar':'Hacer')+'</button>' : '')+'</div>';
      }).join('')+'</div></section>';
  });
  if(crmProgActive()) h += '<section class="card"><button type="button" class="fz-link is-danger" data-crm="preset:0">Reiniciar el programa</button></section>';
  return h;
}

/* ---- Evaluación ---- */
function crmEvaluacionHTML(){
  var m = crmMem(), ck = state.crmEv = state.crmEv || {}, last = m.evals.length ? m.evals[m.evals.length-1] : null;
  return '<section class="card"><h3>Evaluación de tus creencias</h3><p class="sub">Puntúa del 1 al 10 cada aspecto, pensando en las últimas dos semanas. En todos, 10 es el mayor avance.</p>'+
      '<p class="em-msg">Cambiar una creencia no significa que la vieja no vuelva a aparecer nunca, sino que decida menos por ti.</p>'+
      (last ? '<p class="sub">Última evaluación: '+esc(fzFDate(last.date))+'.</p>' : '')+'</section>'+
    '<section class="card">'+CRM.evdims.map(function(d){
      var v = ck[d.id] || null;
      return '<div class="fz-rate"><h4>'+esc(d.n)+'</h4>'+crmS10HTML(v, "ev:"+d.id)+
        (v ? '<p class="em-msg vd-band">'+esc(crmBandText(d, v))+'</p>' : '<details class="pdm-bands"><summary>Ver qué significa cada nivel</summary><ul class="vd-escala">'+d.b.map(function(t, i){ return '<li><span class="vd-esc-n" style="background:'+crmScoreCol(i*2+2)+'">'+(i*2+1)+'–'+(i*2+2)+'</span><span>'+esc(t)+'</span></li>'; }).join('')+'</ul></details>')+'</div>';
    }).join('')+
    '<p class="vd-err" id="crm-ev-err" role="alert"></p><div class="fz-savebar"><button type="button" class="btn primary" data-crm="evsave:0">'+iconSVG('check',15)+'<span>Guardar evaluación</span></button><span class="sub">'+Object.keys(ck).length+' de '+CRM.evdims.length+'</span></div></section>';
}

/* ---- Resultados ---- */
function crmResultadosHTML(){
  var m = crmMem(), hist = crmTestHist();
  var meds = (typeof CREENCIAS_MEDITACIONES!=="undefined" && state.icpMeditationCounts) ? CREENCIAS_MEDITACIONES.guiones.reduce(function(a, g){ return a + ((state.icpMeditationCounts[g.id]||{}).count||0); }, 0) : 0;
  var regs = 0; m.mis.forEach(function(c){ regs += (c.log||[]).filter(function(l){ return l.daily; }).length; });
  var trans = m.mis.filter(function(c){ return c.estado==="transformada"; }).length;
  if(!m.mis.length && !hist.length && !m.ejs.length && !meds) return '<section class="card val-empty">'+iconSVG('trophy',30)+'<h3>Aún no hay datos</h3><p class="sub">Tu evaluación se llena sola con lo que haces en Creencias: el test, el registro, las tareas diarias, los ejercicios y las meditaciones.</p><div class="row" style="gap:8px;justify-content:center;flex-wrap:wrap;"><button type="button" class="btn primary" data-diario-module-tab="test">Hacer el test</button><button type="button" class="btn" data-diario-module-tab="mis">Ir al registro</button></div></section>';
  function tile(v, l, go){ return '<button type="button" class="crm-kpi" data-diario-module-tab="'+go+'"><b>'+v+'</b><span>'+esc(l)+'</span></button>'; }
  var h = '<section class="card"><h3>Tu avance en creencias</h3><p class="sub">Todo lo que haces en Creencias, junto. Toca un dato para ir a esa sección.</p><div class="crm-kpis">'+
    tile(m.mis.length, m.mis.length===1 ? 'creencia en trabajo' : 'creencias en trabajo', "mis")+
    tile(trans, trans===1 ? 'transformada' : 'transformadas', "mis")+
    tile(crmStreak(), 'días seguidos', "hoy")+
    tile(regs, 'registros diarios', "hoy")+
    tile(m.ejs.length, 'ejercicios hechos', "ejercicios")+
    tile(meds, 'meditaciones', "actividades")+
    tile(hist.length, hist.length===1 ? 'test guardado' : 'tests guardados', "test")+
    tile(crmProgActive() ? crmDoneCount()+'/'+CRM_N : '—', 'programa 90 días', "hoy")+
  '</div></section>';
  /* Tendencia semanal: media de cuánto te crees la vieja y la nueva, de tus registros diarios */
  var wk = [], now = new Date(fzToday()+"T12:00:00");
  for(var w=7; w>=0; w--){
    var to = new Date(now); to.setDate(to.getDate()-w*7); var fr = new Date(to); fr.setDate(fr.getDate()-6);
    var a = fr.toISOString().slice(0,10), b = to.toISOString().slice(0,10), v = [], n = [];
    m.mis.forEach(function(c){ (c.log||[]).forEach(function(l){ if(l.daily && l.date>=a && l.date<=b){ if(l.vieja!==null && l.vieja!==undefined) v.push(l.vieja); if(l.nueva!==null && l.nueva!==undefined) n.push(l.nueva); } }); });
    wk.push({a:a, v:v.length ? Math.round(v.reduce(function(x,y){return x+y;},0)/v.length) : null, n:n.length ? Math.round(n.reduce(function(x,y){return x+y;},0)/n.length) : null});
  }
  if(wk.some(function(x){ return x.v!==null || x.n!==null; })){
    h += '<section class="card"><h3>Cómo vas, semana a semana</h3><p class="sub">Media de tus registros de Tareas diarias. Vas mejorando si la barra roja (la creencia vieja) baja y la verde (la nueva) sube.</p><div class="crm-wk">'+
      wk.map(function(x){ return '<div class="crm-wk-c"><div class="crm-wk-bars"><i class="is-v" style="height:'+(x.v||0)+'%" title="Vieja '+(x.v===null?'—':x.v+' %')+'"></i><i class="is-n" style="height:'+(x.n||0)+'%" title="Nueva '+(x.n===null?'—':x.n+' %')+'"></i></div><span>'+esc(String(fzFDate(x.a)).replace(/\/\d{4}$/, "").replace(/ de \d{4}$/, ""))+'</span></div>'; }).join('')+
      '</div><div class="crm-wk-l"><span><i class="is-v"></i>Creencia vieja</span><span><i class="is-n"></i>Creencia nueva</span></div></section>';
  }
  /* Cada creencia con todo lo que la toca */
  if(m.mis.length){
    var lastT = hist.length ? hist[hist.length-1].scores : crmTestScores(), firstT = hist.length ? hist[0].scores : null;
    h += '<section class="card"><h3>Tus creencias, una a una</h3><p class="sub">Para cada creencia: cuánto te la creías al empezar y ahora, la creencia nueva, su puntuación en el test y lo que has hecho con ella.</p><div class="crm-ev-list">'+
      m.mis.map(function(c){ var v0 = crmViejaIni(c), v = crmViejaNow(c), n = crmNuevaNow(c), est = CRM.estados.find(function(e){ return e[0]===(c.estado||"activa"); });
        var ej = m.ejs.filter(function(z){ return z.cre===c.id; }).length, dr = (c.log||[]).filter(function(l){ return l.daily; }).length;
        var t1 = c.src && lastT ? lastT[c.src] : undefined, t0 = c.src && firstT ? firstT[c.src] : undefined;
        return '<button type="button" class="crm-ev" data-crm="sel:'+c.id+'"><div class="crm-ev-h"><b>'+esc(c.texto)+'</b><span class="fz-tag '+(est[0]==="transformada"?'is-fort':est[0]==="cuestionando"?'is-eme':'is-des')+'">'+esc(est[1])+'</span></div>'+
          '<div class="crm-ev-r"><span>Me la creo</span><div class="fz-bar"><i style="width:'+v+'%;background:'+crmPctCol(v, true)+'"></i>'+(crmHasLog(c) ? '<em style="left:'+v0+'%"></em>' : '')+'</div><b>'+(crmHasLog(c) ? v0+' → '+v+' %' : '—')+'</b></div>'+
          '<div class="crm-ev-r"><span>La nueva</span><div class="fz-bar"><i style="width:'+n+'%;background:#2f7d4f"></i></div><b>'+(c.nueva ? n+' %' : '—')+'</b></div>'+
          (c.nueva ? '<p class="sub crm-ev-n">Nueva: '+esc(c.nueva)+'</p>' : '<p class="sub crm-ev-n">Aún sin creencia nueva: escríbela en su ficha.</p>')+
          '<div class="fz-tags">'+(t1!==undefined ? '<span class="fz-tag is-conf">Test: '+(t0!==undefined && t0!==t1 ? t0+' → ' : '')+t1+'/10</span>' : '')+'<span class="fz-tag is-conf">'+dr+' '+(dr===1?'registro':'registros')+'</span><span class="fz-tag is-conf">'+ej+' '+(ej===1?'ejercicio':'ejercicios')+'</span></div></button>';
      }).join('')+'</div></section>';
  }
  /* Test: primero frente al último */
  if(hist.length){
    var f = crmTestStats(hist[0].scores), l = crmTestStats(hist[hist.length-1].scores);
    h += '<section class="card"><h3>Lo que te limita según el test</h3><p class="sub">'+(hist.length>1 ? 'Tu primer test ('+esc(fzFDate(hist[0].date))+') frente al último ('+esc(fzFDate(hist[hist.length-1].date))+').' : 'Tu primer test. Repítelo más adelante para ver el cambio.')+'</p>'+
      '<div class="crm-kpis is-2"><div class="crm-kpi"><b>'+(hist.length>1 ? crmFmt1(f.avg)+' → ' : '')+crmFmt1(l.avg)+'</b><span>media de 0 a 10</span></div><div class="crm-kpi"><b>'+(hist.length>1 ? f.lim+' → ' : '')+l.lim+'</b><span>creencias limitantes (6 o más)</span></div></div>'+
      '<button type="button" class="fz-link" data-diario-module-tab="test">Ver el historial de tests '+iconSVG('chevronRight',13)+'</button></section>';
  }
  /* Ejercicios por etapa */
  if(m.ejs.length){
    h += '<section class="card"><h3>Ejercicios por etapa</h3><p class="sub">Cuántos ejercicios distintos has hecho de cada etapa.</p>'+CRM_GRUPOS.map(function(g){
      var done = g[2].filter(function(id){ return m.ejs.some(function(z){ return z.ej===id; }); }).length, pc = Math.round(done*100/g[2].length);
      return '<div class="fz-bars vd-evo"><span>'+esc(g[1])+'</span><div class="fz-bar"><i style="width:'+pc+'%;background:#7A56C8"></i></div><b>'+done+' de '+g[2].length+'</b></div>'; }).join('')+'</section>';
  }
  /* Autoevaluación de 8 aspectos (la pide el programa de 90 días) */
  var ae = '<section class="card"><h3>Autoevaluación en 8 aspectos</h3>';
  if(m.evals.length){
    var a = m.evals[0], b = m.evals[m.evals.length-1];
    ae += '<p class="sub">'+(m.evals.length>1 ? 'Primera ('+esc(fzFDate(a.date))+') frente a la última ('+esc(fzFDate(b.date))+'). La marca es tu punto de partida.' : 'Tu punto de partida. Repítela más adelante para ver el cambio.')+'</p>'+
      CRM.evdims.map(function(d){ var x = a.v[d.id], y = b.v[d.id];
        return '<div class="fz-bars vd-evo"><span>'+esc(d.n)+'</span><div class="fz-bar"><i style="width:'+((y||0)*10)+'%;background:'+crmScoreCol(y||1)+'"></i>'+(m.evals.length>1 && x ? '<em style="left:'+(x*10)+'%"></em>' : '')+'</div><b>'+(m.evals.length>1 ? (x||'—')+' → ' : '')+(y||'—')+'</b></div>'; }).join('');
  } else ae += '<p class="sub">Ocho aspectos del 1 al 10 sobre cómo te relacionas con tus creencias. Hazla al empezar y repítela cada mes para comparar.</p>';
  h += ae + '<button type="button" class="btn fz-mt" data-diario-module-tab="evaluacion">'+(m.evals.length ? 'Repetir la autoevaluación' : 'Hacer la autoevaluación')+'</button></section>';
  return h;
}

/* ---- Render ---- */
function renderDiarioCreencias(){
  var view = crmView(), head = crmHeadHTML(view);
  function wireHead(){ crmLeaveRegistro(); wireSubnavDropdowns(); wireDiarioModuleTabs(renderDiarioCreencias); wireFzDropdown(); }
  function waitFor(ok, label){
    if(ok) return false;
    var el = state.subscribeStartedAt ? (Date.now()-state.subscribeStartedAt) : 0;
    $("#main").innerHTML = head + loadingOrStuckCard(label || "Creencias", el<=10000); wireHead();
    var rb = $('#retry-db-load'); if(rb) rb.addEventListener('click', function(){ initDb(); });
    if(el<=10000) setTimeout(function(){ if(state.activeTab==="diario" && state.diarioSubtab==="creencias") renderDiarioCreencias(); }, 1500);
    return true;
  }
  if(view==="comunidad"){
    $("#main").innerHTML = head + diarioModuleComunidadHTML("creencias");
    wireHead(); wireDiarioModuleComunidad("creencias","Creencias",renderDiarioCreencias);
    return;
  }
  if(view==="descripcion"){
    $("#main").innerHTML = head + '<div class="val-page fz-page crm-page is-descripcion">'+crmDescripcionHTML()+'</div>';
    wireHead(); wireCreenciasMod();
    return;
  }
  if(view==="actividades"){
    if(waitFor(state.icpMeditationCountsLoaded, "Actividades")) return;
    $("#main").innerHTML = head + creenciasActividadesHTML();
    wireHead(); wireCreenciasActividades(crmRerender);
    return;
  }
  if(view==="recursos"){
    if(waitFor(creenciasRecursosLoaded())) return;
    $("#main").innerHTML = head + '<div class="val-page"><section class="card"><p class="sub" style="margin:0;">Las transformaciones de creencias que ya tenías, tal como estaban.</p></section></div>' + creenciasRecursosContentHTML();
    wireHead(); wireCreenciasRecursos();
    return;
  }
  if(view==="sugerencias"){
    if(waitFor(state.icpBeliefsLoaded && state.icpBeliefsListLoaded)) return;
    $("#main").innerHTML = head + '<div class="val-page"><section class="card"><p class="sub" style="margin:0;">Repasa cada día las creencias del catálogo y marca las que hayas repasado. Cuenta para tu hábito diario de Creencias.</p></section></div>' + icpCreenciasActividadHTML();
    wireHead(); wireICPCreenciasActividad();
    return;
  }
  if(view==="actividad"){
    if(waitFor(state.icpMeditationCountsLoaded)) return;
    $("#main").innerHTML = head + icpCreenciasMeditacionHTML();
    wireHead(); wireICPCreenciasMeditacion();
    return;
  }
  if(waitFor(state.creenciasModLoaded)) return;
  if(view==="inicio"){
    $("#main").innerHTML = head + crmInicioHTML();
    wireHead(); wireDiarioInicioCarousels();
    return;
  }
  var body = view==="mis" ? crmMisHTML() : view==="test" ? crmTestHTML() : view==="ejercicios" ? crmEjerciciosHTML()
    : view==="programa" ? crmProgramaHTML() : view==="evaluacion" ? crmEvaluacionHTML() : view==="resultados" ? crmResultadosHTML() : crmHoyHTML();
  $("#main").innerHTML = head + '<div class="val-page fz-page crm-page is-'+view+'">'+body+'</div>';
  wireHead(); wireCreenciasMod();
}
/* Al salir de Registro se cierra la ficha o el formulario abierto, para que al volver
   aparezca la lista con «Escribir la mía» y se pueda añadir otra creencia. */
function crmLeaveRegistro(){
  document.querySelectorAll('#main [data-diario-module-tab]').forEach(function(b){
    b.addEventListener('click', function(){ if(b.getAttribute('data-diario-module-tab')!=="mis"){ state.crmSel = null; state.crmNew = null; state.crmHelp = null; } }, true);
  });
}
function crmRerender(focusSel){
  var y = window.scrollY;
  renderDiarioCreencias();
  tvScrollNow(y);
  if(focusSel){ var f = document.querySelector(focusSel); if(f) try{ f.focus({preventScroll:true}); }catch(x){} }
}
function crmGo(tab){ state.diarioModuleViewBySubtab = state.diarioModuleViewBySubtab || {}; state.diarioModuleViewBySubtab["diarioSubtab:creencias"] = tab; renderDiarioCreencias(); window.scrollTo(0, 0); }

/* ---- Acciones ---- */
function crmAct(a, b, c){
  var m = crmMem(), sel = '[data-crm="'+[a, b, c].filter(function(x){ return x!==undefined; }).join(':')+'"]';
  switch(a){
    case "nueva": state.crmNew = {}; state.crmSel = null; if(crmView()!=="mis") return crmGo("mis"); crmRerender(); window.scrollTo(0, 0); return;
    case "nuevacancel": if(state.crmNew && state.crmNew.edit) state.crmSel = state.crmNew.edit; state.crmNew = null; break;
    case "edit": var ce0 = crmCre(b); if(!ce0) return; state.crmNew = {edit:b, texto:ce0.texto, cat:ce0.cat, imp:ce0.imp||3, nueva:ce0.nueva||""}; state.crmSel = null; crmRerender(); window.scrollTo(0, 0); return;
    case "fsave": crmPersist(); state.crmSel = null; state.crmHelp = null; tvToast("Creencia guardada. Ya está en Tareas diarias.", "ok"); crmRerender(); window.scrollTo(0, 0); return;
    case "tsave": var ts = crmMem(); ts.test = ts.test || {scores:{}}; ts.test.hist = Array.isArray(ts.test.hist) ? ts.test.hist : []; if(!Object.keys(ts.test.scores||{}).length) return;
      var td = fzToday(); ts.test.hist = ts.test.hist.filter(function(x){ return x.date!==td; }); ts.test.hist.push({date:td, scores:JSON.parse(JSON.stringify(ts.test.scores))});
      crmPersist(); tvToast("Test guardado. Lo tienes en tu historial y en Evaluación.", "ok"); crmRerender(); window.scrollTo(0, 0); return;
    case "treset": var tr = crmMem(); if(tr.test) tr.test.scores = {}; crmPersist(); crmRerender(); window.scrollTo(0, 0); return;
    case "tst": var tm = crmMem(); tm.test = tm.test || {scores:{}}; tm.test.scores = tm.test.scores || {}; if(tm.test.scores[b]===+c) delete tm.test.scores[b]; else tm.test.scores[b] = +c; tm.test.date = fzToday(); crmPersistSoon(); break;
    case "ncat": state.crmNew.cat = b; break;
    case "ncree": state.crmNew.cree0 = +b; break;
    case "nimp": state.crmNew.imp = +b; break;
    case "nsave":
      var n = state.crmNew; if(!n || String(n.texto||"").trim().length<4 || !n.cat || !n.imp) return;
      if(n.edit){ var ec = crmCre(n.edit); if(ec){ ec.texto = String(n.texto).trim(); ec.cat = n.cat; ec.imp = n.imp; ec.nueva = String(n.nueva||"").trim(); } state.crmNew = null; state.crmSel = n.edit; crmPersist(); tvToast("Cambios guardados", "ok"); crmRerender(); window.scrollTo(0, 0); return; }
      var cr = {id:crmUid(), texto:String(n.texto).trim(), cat:n.cat, src:null, cree0:null, imp:n.imp, nueva:String(n.nueva||"").trim(), nueva0:null, estado:"activa", resp:{}, log:[], created:nowISO()};
      m.mis.push(cr); state.crmNew = null; state.crmSel = cr.id; crmPersist(); tvToast("Creencia guardada", "ok"); crmRerender(); window.scrollTo(0, 0); return;
    case "add":
      var it = tvSugerenciaById(b); if(!it) return;
      var cr2 = {id:crmUid(), texto:it.texto, cat:it.cat, src:String(it.id), cree0:null, imp:3, nueva:"", nueva0:null, estado:"activa", resp:{}, log:[], created:nowISO()};
      m.mis.push(cr2); state.crmSel = cr2.id; crmPersist(); tvToast("Añadida al registro", "ok"); return crmGo("mis");
    case "sel": state.crmSel = b; state.crmNew = null; if(crmView()!=="mis") return crmGo("mis"); crmRerender(); window.scrollTo(0, 0); return;
    case "nhelp": state.crmHelp = state.crmHelp===b ? null : b; break;
    case "nusar":
      var cu = crmCre(b), sg = cu ? crmNuevaSugs(cu)[+c] : null; if(!cu || !sg) return;
      cu.nueva = sg; state.crmHelp = null; crmPersist(); tvToast("Creencia nueva rellenada. Puedes ajustarla.", "ok"); break;
    case "selback": state.crmSel = null; crmRerender(); window.scrollTo(0, 0); return;
    case "est": var cx = crmCre(b); if(cx){ cx.estado = c; crmPersistSoon(); } break;
    case "del": m.mis = m.mis.filter(function(x){ return x.id!==b; }); state.crmSel = null; crmPersist(); tvToast("Creencia eliminada", "ok"); crmRerender(); window.scrollTo(0, 0); return;
    case "cat": state.crmCatOpen = state.crmCatOpen===b ? null : b; break;
    case "cksel": state.crmCk = {id:b, v:null, n:null, ev:""}; break;
    case "ckedit": var ce = crmCre(state.crmCk.id), cd0 = ce && (ce.log||[]).find(function(l){ return l.date===fzToday() && l.daily; }); state.crmCk.edit = true; if(cd0){ state.crmCk.v = cd0.vieja; state.crmCk.n = (cd0.nueva===undefined ? null : cd0.nueva); state.crmCk.ev = cd0.ev||""; } break;
    case "ckv": state.crmCk.v = +b; break;
    case "ckn": state.crmCk.n = +b; break;
    case "cksave":
      var ck = state.crmCk, C = ck && crmCre(ck.id); if(!C || ck.v===null) return;
      var hoy = fzToday(), ahora = new Date().toTimeString().slice(0, 5), prev = (C.log||[]).find(function(l){ return l.date===hoy && l.daily; });
      var nuevoReg = {date:hoy, at:ahora, daily:true, vieja:ck.v, nueva:ck.n, ev:String(ck.ev||"").trim()};
      if(prev){ C.cambios = C.cambios || []; C.cambios.push({date:hoy, at:prev.at||"", de:{vieja:prev.vieja, nueva:prev.nueva, ev:prev.ev||""}, a:{vieja:nuevoReg.vieja, nueva:nuevoReg.nueva}}); }
      C.log = (C.log||[]).filter(function(l){ return !(l.date===hoy && l.daily); });
      C.log.push(nuevoReg);
      if(C.nueva && C.nueva0===null && ck.n!==null) C.nueva0 = ck.n;
      state.crmCk = {id:ck.id, v:null, n:null, ev:""}; crmPersist(); tvToast("Anotado", "ok");
      break;
    case "ej": state.crmEj = b; state.crmEjCre = null; state.crmEjCk = null; if(crmView()!=="ejercicios") return crmGo("ejercicios"); crmRerender(); window.scrollTo(0, 0); return;
    case "ejc": state.crmEj = b; state.crmEjCre = c; state.crmEjCk = null; return crmGo("ejercicios");
    case "ejback": state.crmEj = null; state.crmEjCk = null; crmRerender(); window.scrollTo(0, 0); return;
    case "ejf": state.crmEjF = b; break;
    case "ejcre": var ec = state.crmEjCk; ec.cre = b; break;
    case "ejsave":
      var e = state.crmEjCk; if(!e) return;
      if(!e.cre || !crmCre(e.cre)){ tvToast("Elige la creencia que trabajas en este ejercicio", "err"); return; }
      if(!e.resp.some(function(r){ return String(r||"").trim(); })){ tvToast("Escribe al menos una respuesta", "err"); return; }
      m.ejs.push({id:crmUid(), ej:b, date:fzToday(), cre:e.cre||null, resp:e.resp.map(function(r){ return String(r||"").trim(); })});
      state.crmEjCk = null; crmPersist(); tvToast("Ejercicio guardado", "ok");
      break;
    case "pstart": m.prog = {start:fzToday(), days:{}}; crmPersist(); tvToast("Programa empezado: día 1 de 90", "ok"); return crmGo("hoy");
    case "preset": m.prog = {start:null, days:{}}; state.crmDia = null; state.crmDiaView = null; crmPersist(); tvToast("Programa reiniciado", "ok"); break;
    case "dia": state.crmDiaView = +b; state.crmDia = null; crmRerender(); window.scrollTo(0, 0); return;
    case "diaback": state.crmDiaView = null; state.crmDia = null; crmRerender(); window.scrollTo(0, 0); return;
    case "accion": state.crmDia.accion = !state.crmDia.accion; break;
    case "diaeval": state.crmDia.eval = +b; break;
    case "diasave":
      var dk = state.crmDia; if(!dk || !dk.eval) return;
      m.prog.days[b] = {done:true, resp:dk.resp.map(function(r){ return String(r||"").trim(); }), eval:dk.eval, accion:!!dk.accion, date:fzToday()};
      state.crmDia = null; state.crmDiaView = null; crmPersist(); tvToast("Día "+b+" completado", "ok");
      crmRerender(); window.scrollTo(0, 0); return;
    case "ev": state.crmEv = state.crmEv || {}; state.crmEv[b] = +c; break;
    case "evsave":
      var ev = state.crmEv || {};
      if(Object.keys(ev).length<CRM.evdims.length){ var er = document.getElementById('crm-ev-err'); if(er){ er.textContent = "Puntúa los "+CRM.evdims.length+" aspectos."; er.classList.add('is-on'); } return; }
      var hoy2 = fzToday(); m.evals = m.evals.filter(function(x){ return x.date!==hoy2; }); m.evals.push({date:hoy2, v:JSON.parse(JSON.stringify(ev))});
      state.crmEv = null; crmPersist(); tvToast("Evaluación guardada", "ok");
      return crmGo("resultados");
  }
  crmRerender(sel);
}
function wireCreenciasMod(){
  var root = document.querySelector('.crm-page'); if(!root) return;
  root.querySelectorAll('[data-crm]').forEach(function(btn){ btn.addEventListener('click', function(){
    var p = btn.getAttribute('data-crm').split(':');
    if(p[0]==="del"){ armDangerButton(btn, '¿Eliminar?', function(){ crmAct("del", p[1]); }); return; }
    if(p[0]==="preset"){ armDangerButton(btn, '¿Reiniciar?', function(){ crmAct("preset"); }); return; }
    if(p[0]==="treset"){ armDangerButton(btn, '¿Borrar las puntuaciones?', function(){ crmAct("treset"); }); return; }
    crmAct(p[0], p[1], p[2]);
  }); });
  var t = root.querySelector('#crm-n-texto'); if(t) t.addEventListener('input', function(){ state.crmNew.texto = t.value; var sb = root.querySelector('[data-crm="nsave:0"]'); var n = state.crmNew; if(sb) sb.disabled = !(String(n.texto||"").trim().length>=4 && n.cat && n.imp); });
  var nv = root.querySelector('#crm-n-nueva'); if(nv) nv.addEventListener('input', function(){ state.crmNew.nueva = nv.value; });
  var ev = root.querySelector('#crm-ck-ev'); if(ev) ev.addEventListener('input', function(){ if(state.crmCk) state.crmCk.ev = ev.value; });
  var q = root.querySelector('#crm-q');
  if(q) q.addEventListener('input', debounce(function(){ state.crmQ = q.value; crmRerender('#crm-q'); var f = document.getElementById('crm-q'); if(f){ var n = f.value.length; try{ f.setSelectionRange(n, n); }catch(x){} } }, 250));
  root.querySelectorAll('[data-crm-resp]').forEach(function(ta){ ta.addEventListener('input', function(){
    var p = ta.getAttribute('data-crm-resp').split(':'), C = crmCre(p[0]); if(!C) return; C.resp = C.resp || {}; C.resp[p[1]] = ta.value; crmPersistSoon();
  }); ta.addEventListener('change', function(){
    var p = ta.getAttribute('data-crm-resp').split(':');
    if(p[1]==="origen" && String(ta.value||"").trim().length>=3) crmOrigenAMapa(p[0]); else tvToast("Guardado", "ok");
  }); });
  root.querySelectorAll('[data-crm-nueva]').forEach(function(inp){ inp.addEventListener('input', function(){ var C = crmCre(inp.getAttribute('data-crm-nueva')); if(C){ C.nueva = inp.value; crmPersistSoon(); } }); inp.addEventListener('change', function(){ tvToast("Creencia nueva guardada", "ok"); }); });
  root.querySelectorAll('[data-crm-ej]').forEach(function(ta){ ta.addEventListener('input', function(){ if(state.crmEjCk) state.crmEjCk.resp[+ta.getAttribute('data-crm-ej')] = ta.value; }); });
  root.querySelectorAll('[data-crm-dia]').forEach(function(ta){ ta.addEventListener('input', function(){ if(state.crmDia) state.crmDia.resp[+ta.getAttribute('data-crm-dia')] = ta.value; }); });
}


/* ================= RENDER: PROPÓSITO ================= */
function purposeOverallPct(){
  var out = {};
  PURPOSE_CATS.forEach(function(c){
    var items = state.purpose.filter(function(p){return p.category===c.id;});
    if(!items.length){ out[c.id]=0; return; }
    var score = items.reduce(function(s,p){ return s + (p.status==="logrado"?1:(p.status==="trabajando"?0.5:0)); },0);
    out[c.id] = Math.round(score/items.length*100);
  });
  return out;
}
function purposeExperienceHelpHTML(){
  function example(titleTxt, general, viva){
    return '<div style="padding:10px 0;border-bottom:1px solid var(--border);">'+
      '<div style="font-weight:700;font-size:12.5px;margin-bottom:6px;">'+esc(titleTxt)+'</div>'+
      '<div class="belief-cell-label" style="color:var(--danger);">Demasiado general</div>'+
      '<p class="sub" style="margin:2px 0 8px;">'+esc(general)+'</p>'+
      '<div class="belief-cell-label" style="color:var(--accent);">Experiencia que quiero vivir</div>'+
      '<p class="sub" style="margin:2px 0 0;">'+esc(viva)+'</p>'+
    '</div>';
  }
  return '<div class="card" style="background:var(--surface-2);margin:10px 0;">'+
    '<p class="sub" style="margin:0 0 4px;">Evita escribir objetivos demasiado generales. Describe lo que realmente quieres vivir.</p>'+
    example("Ejemplo 1 · Hogar","Quiero comprar una casa.","Quiero vivir en una casa moderna, elegante y acogedora frente al mar, donde pueda disfrutar de amaneceres, tranquilidad, reuniones familiares y momentos inolvidables con las personas que amo.")+
    example("Ejemplo 2 · Familia","Quiero pasar tiempo con mi hija.","Quiero viajar con Noah, descubrir el mundo juntos, enseñarle cosas nuevas, jugar, reír y construir una relación en la que siempre seamos cómplices y grandes amigos.")+
    '<div style="padding-top:10px;">'+
      '<div style="font-weight:700;font-size:12.5px;margin-bottom:6px;">El ejercicio que te recomiendo hacer</div>'+
      '<div class="stack" style="gap:8px;">'+
        ['Dedica 90 segundos a escribir todo lo que deseas experimentar, sin juzgar tus respuestas.',
         'No limites tus sueños por tu situación económica actual.',
         'Escribe experiencias concretas, incluyendo con quién quieres vivirlas.',
         'Describe cómo quieres sentirte durante esas experiencias.',
         'Revisa tu lista y elimina aquello que realmente no deseas, sino que has aprendido a desear por influencia social.'
        ].map(function(step,i){
          return '<div class="row" style="gap:10px;align-items:flex-start;"><span class="status-chip trabajando" style="flex:none;">'+(i+1)+'</span><span class="sub" style="margin:0;">'+esc(step)+'</span></div>';
        }).join('')+
      '</div>'+
    '</div>'+
  '</div>';
}
function purposeGrowthHelpHTML(){
  function sectionTitle(t){ return '<div style="font-weight:700;font-size:12.5px;margin:14px 0 6px;">'+esc(t)+'</div>'; }
  var pairs = [
    ["Viajar por el mundo","Idiomas, independencia y apertura cultural"],
    ["Construir una empresa internacional","Liderazgo, estrategia y visión empresarial"],
    ["Tener una relación extraordinaria","Inteligencia emocional, empatía y comunicación"],
    ["Ser un padre excepcional","Paciencia, presencia y comprensión"],
    ["Vivir con libertad financiera","Inteligencia financiera y capacidad empresarial"],
    ["Vivir en paz conmigo mismo","Autoconocimiento, aceptación y gestión emocional"]
  ];
  var starters = ["Quiero desarrollar…","Quiero aprender…","Quiero convertirme en…","Quiero fortalecer…","Quiero superar…","Quiero expandir…"];
  return '<div class="card" style="background:var(--surface-2);margin:10px 0;">'+
    sectionTitle("La clave: conecta cada crecimiento con una experiencia")+
    '<p class="sub" style="margin:0 0 8px;">No debes crecer por crecer. Identifica qué necesitas desarrollar para convertirte en la persona capaz de vivir las experiencias que deseas.</p>'+
    '<div class="stack" style="gap:0;">' + pairs.map(function(pr){
      return '<div style="padding:8px 0;border-bottom:1px solid var(--border);">'+
        '<div class="belief-cell-label" style="color:var(--accent);">Experiencia que quiero vivir</div>'+
        '<p class="sub" style="margin:2px 0 6px;">'+esc(pr[0])+'</p>'+
        '<div class="belief-cell-label">Crecimiento que necesito</div>'+
        '<p class="sub" style="margin:2px 0 0;">'+esc(pr[1])+'</p>'+
      '</div>';
    }).join('') + '</div>'+

    sectionTitle("Cómo redactar tu lista de crecimiento")+
    '<p class="sub" style="margin:0 0 8px;">Haz que cada elemento empiece con una frase que exprese una transformación:</p>'+
    '<p class="sub" style="margin:0 0 10px;">'+starters.map(esc).join(' · ')+'</p>'+
    '<div class="belief-cell-label">Ejemplo · Mi visión de crecimiento</div>'+
    '<p class="sub" style="margin:4px 0 8px;">Quiero convertirme en una persona con una conciencia cada vez más elevada, emocionalmente inteligente, intelectualmente curiosa, físicamente fuerte, disciplinada, libre de creencias limitantes y capaz de construir relaciones extraordinarias.</p>'+
    '<p class="sub" style="margin:0;">Quiero desarrollar las capacidades necesarias para liderar grandes proyectos, comprender mejor al ser humano, vivir con libertad y afrontar desafíos que me permitan descubrir todo mi potencial.</p>'+

    sectionTitle("Cómo pensar esta sección en tu ICP")+
    '<p class="sub" style="margin:0 0 6px;">Tu crecimiento tiene dos ritmos distintos:</p>'+
    '<div class="stack" style="gap:8px;margin-bottom:4px;">'+
      '<div class="row" style="gap:10px;align-items:flex-start;"><span class="status-chip trabajando" style="flex:none;">∞</span><div><strong style="font-size:13px;">Crecimiento permanente</strong><div class="sub" style="margin:2px 0 0;">Cualidades que quieres cultivar durante toda tu vida.</div></div></div>'+
      '<div class="row" style="gap:10px;align-items:flex-start;"><span class="status-chip trabajando" style="flex:none;">90</span><div><strong style="font-size:13px;">Retos de crecimiento</strong><div class="sub" style="margin:2px 0 0;">Capacidades específicas que quieres desarrollar en los próximos 90 días.</div></div></div>'+
    '</div>'+

    sectionTitle("El ejercicio que te propone esta filosofía")+
    '<p style="font-family:var(--font-display);font-style:italic;font-size:13.5px;line-height:1.5;margin:0 0 8px;">“Si pudiera vivir todas las experiencias que deseo, ¿en qué tipo de persona tendría que convertirme para vivirlas plenamente?”</p>'+
    '<p class="sub" style="margin:0;">No pienses solamente en lo que necesitas aprender. Piensa también en tus miedos, tus creencias, tu carácter, tus capacidades y tu conciencia.</p>'+
  '</div>';
}
function purposeContributionHelpHTML(){
  function sectionTitle(t){ return '<div style="font-weight:700;font-size:12.5px;margin:14px 0 6px;">'+esc(t)+'</div>'; }
  function example(titleTxt, general, real){
    return '<div style="padding:10px 0;border-bottom:1px solid var(--border);">'+
      '<div style="font-weight:700;font-size:12.5px;margin-bottom:6px;">'+esc(titleTxt)+'</div>'+
      '<div class="belief-cell-label" style="color:var(--danger);">Demasiado general</div>'+
      '<p class="sub" style="margin:2px 0 8px;">'+esc(general)+'</p>'+
      '<div class="belief-cell-label" style="color:var(--accent);">Contribución que quiero realizar</div>'+
      '<p class="sub" style="margin:2px 0 0;">'+esc(real)+'</p>'+
    '</div>';
  }
  var pairs = [
    ["Dar dinero a alguien","Crear oportunidades para que pueda prosperar"],
    ["Enseñar algo","Desarrollar una metodología que otros puedan utilizar"],
    ["Crear empleo","Construir una organización que genere oportunidades sostenibles"],
    ["Ayudar a un emprendedor","Crear un ecosistema que impulse a cientos de emprendedores"],
    ["Inspirar a una persona","Crear un movimiento que inspire a miles"]
  ];
  return '<div class="card" style="background:var(--surface-2);margin:10px 0;">'+
    '<p class="sub" style="margin:0 0 8px;">No se trata únicamente de donar dinero, hacer voluntariado o ayudar a otras personas. Se trata de descubrir cómo quieres utilizar tus talentos, conocimientos, recursos, experiencias y capacidades para generar un impacto positivo en la vida de los demás.</p>'+
    '<p class="sub" style="margin:0;">La idea es que tu crecimiento no termine en ti mismo: que aquello en lo que te conviertes también beneficie al mundo.</p>'+

    sectionTitle("Diferencia entre contribuir y simplemente ayudar")+
    '<div class="stack" style="gap:0;">' + pairs.map(function(pr){
      return '<div style="padding:8px 0;border-bottom:1px solid var(--border);">'+
        '<div class="belief-cell-label">Ayuda puntual</div>'+
        '<p class="sub" style="margin:2px 0 6px;">'+esc(pr[0])+'</p>'+
        '<div class="belief-cell-label" style="color:var(--accent);">Contribución transformadora</div>'+
        '<p class="sub" style="margin:2px 0 0;">'+esc(pr[1])+'</p>'+
      '</div>';
    }).join('') + '</div>'+
    '<p class="sub" style="margin:10px 0 0;">La contribución no tiene que ser enorme para ser significativa. Lo importante es el valor real que generas para los demás.</p>'+

    sectionTitle("Cómo redactar cada contribución")+
    '<p class="sub" style="margin:0 0 4px;">No escribas únicamente lo que quieres hacer. Describe el impacto que quieres generar.</p>'+
    example("Ejemplo · Emprendimiento","Quiero ayudar a emprendedores.","Quiero ayudar a emprendedores a transformar sus ideas en empresas sostenibles, proporcionándoles conocimientos, herramientas y oportunidades para que puedan desarrollar todo su potencial y generar valor para la sociedad.")+
    example("Ejemplo · Humanidad","Quiero cambiar el mundo.","Quiero contribuir a construir una sociedad en la que más personas tengan acceso a oportunidades, educación y herramientas para desarrollar una vida digna y extraordinaria.")+
  '</div>';
}
/* "Mi propósito" es su propia mini-sección dentro de ICP: banner teal + franja de
   sub-navegación (Inicio/Experiencias/Crecimiento/Contribución/Consolidado) siempre
   visible, con el contenido de la sub-sección activa debajo — mismo patrón visual que
   el Home de la app, aplicado aquí a escala de módulo. */
var PURPOSE_SUBTABS = [
  {id:"inicio", label:"Inicio"},
  {id:"actividades", label:"Meditaciones"},
  {id:"descripcion", label:"Descripción"},
  {id:"lecciones", label:"Lecciones"},
  {id:"evaluacion", label:"Evaluación"},
  {id:"biblioteca", label:"Biblioteca"}
]; /* David (2026-11-22): mismo menú que ICP › Perdón; «Recursos» pasa a Evaluación */
// Fila "Inicio" de "Mi propósito" — mismo patrón carrusel (ícono + color) que lpInicioCardsData,
// con una tarjeta extra para "Comunidad" porque, a diferencia del icono junto al título, esta
// tarjeta sí queda visible dentro del carrusel de Inicio (mismo destino: data-purpose-sub="comunidad").
function purposeInicioCardsData(){
  return [
    {id:"descripcion", label:"Descripción", icon:"info", color:"#D3C5F1"},
    {id:"lecciones", label:"Lecciones", icon:"play", color:"#A98BE0"},
    {id:"recursos", label:"Recursos", icon:"bolt", color:"#8E6AD6"},
    {id:"comunidad", label:"Comunidad", icon:"users", color:"#2E6DA4"}
  ];
}
function purposeInicioContentHTML(){
  var cardsHTML = purposeInicioCardsData().map(function(c){
    return diarioInicioNavCardHTML(Object.assign({}, c, { navAttr:"data-purpose-sub" }));
  }).join('');
  return diarioInicioCarouselHTML(cardsHTML, "proposito");
}
var PURPOSE_RECURSOS = [
  {id:"experiencias", label:"Experiencias", icon:"globe", desc:"Qué experiencias quieres vivir."},
  {id:"crecimiento", label:"Crecimiento", icon:"activity", desc:"En quién necesitas convertirte."},
  {id:"ayudar_mundo", label:"Contribución", icon:"heart", desc:"Cómo quieres aportar al mundo."},
  {id:"consolidado", label:"Consolidado", icon:"book", desc:"Tu documento integral de vida."}
];
var PURPOSE_SUBCAT_CONFIG = {
  experiencias: {label:"Experiencias", cardHeading:"Tus experiencias", placeholder:"Describe la experiencia que quieres vivir…", subcats:PURPOSE_EXPERIENCE_SUBCATS, help:purposeExperienceHelpHTML},
  crecimiento: {label:"Crecimiento", cardHeading:"Tu crecimiento", placeholder:"Describe cómo quieres crecer…", subcats:PURPOSE_GROWTH_SUBCATS, help:purposeGrowthHelpHTML},
  ayudar_mundo: {label:"Contribución", cardHeading:"Tu contribución", placeholder:"Describe la contribución que quieres realizar…", subcats:PURPOSE_CONTRIBUTION_SUBCATS, help:purposeContributionHelpHTML}
};
function purposeCategoryContentHTML(categoryId){
  var cfg = PURPOSE_SUBCAT_CONFIG[categoryId];
  var items = state.purpose.filter(function(p){return p.category===categoryId;});
  var helpPanel = '<div id="purpose-help-'+categoryId+'" hidden>'+cfg.help()+'</div>';
  var addRow = '<div class="stack" style="margin-top:10px;gap:8px;">'+
      '<select data-purpose-subcat="'+categoryId+'"><option value="">Elige una categoría…</option>'+cfg.subcats.map(function(s){return '<option value="'+esc(s.label)+'">'+esc(s.label)+'</option>';}).join('')+'</select>'+
      '<div class="add-row"><input type="text" data-new-cat="'+categoryId+'" placeholder="'+esc(cfg.placeholder)+'" disabled><button class="btn" data-add-cat="'+categoryId+'" disabled>+</button></div>'+
    '</div>';
  return '<div class="card">'+
    '<div class="row between" style="align-items:center;"><h2 style="margin:0;">'+esc(cfg.cardHeading)+'</h2>'+
      '<button type="button" class="btn ghost" data-purpose-help-toggle="'+categoryId+'" style="font-size:11.5px;padding:5px 9px;">'+iconSVG('info',13)+'<span>¿Necesitas ayuda?</span></button>'+
    '</div>'+
    helpPanel+
    '<div class="stack" data-cat-list="'+categoryId+'" style="margin-top:12px;">' + (items.length ? items.map(function(p){
      return '<div class="list-item" style="flex-direction:column;align-items:stretch;gap:6px;">'+
        '<div class="row between"><span class="sensitive-text" style="font-size:13.5px;flex:1;">'+esc(p.title)+'</span><button class="btn ghost danger" data-p-del="'+p.id+'" style="flex:none;">'+iconSVG('close',13)+'</button></div>'+
        (p.subcategory? '<span style="font-size:11.5px;color:var(--muted);">'+esc(p.subcategory)+'</span>' : '')+
        '<button class="status-chip '+p.status+'" data-p-cycle="'+p.id+'" style="align-self:flex-start;">'+STATUS_LABEL[p.status]+'</button>'+
      '</div>';
    }).join("") : '<p class="sub" style="text-align:center;">Todavía no registras nada aquí.</p>') + '</div>'+
    addRow+
  '</div>';
}
/* purposeRefresh: wirePurposeCategoryContent/wireConsolidadoContent se usan desde ICP (ya no,
   ver purposeRecursosContentHTML) y desde Tareas diarias → Propósito (ver renderPropositoDiario)
   — vuelve a dibujar la pantalla correcta según dónde está el usuario, igual que
   capacidadesRefresh. */
function purposeRefresh(){ if(state.activeTab==="diario") renderPropositoDiario(); else renderProposito(); }
function wirePurposeCategoryContent(categoryId){
  $all('[data-p-del]').forEach(function(btn){
    btn.addEventListener('click', function(){
      armDangerButton(btn, "¿Eliminar? Toca de nuevo", function(){
        var id = btn.getAttribute('data-p-del');
        state.purpose = state.purpose.filter(function(p){return p.id!==id;});
        if(state.db) uColl("purpose").doc(id).delete().catch(function(e){console.error(e);});
        purposeRefresh();
      });
    });
  });
  $all('[data-p-cycle]').forEach(function(btn){
    btn.addEventListener('click', function(){
      var id = btn.getAttribute('data-p-cycle');
      var p = state.purpose.find(function(x){return x.id===id;});
      if(!p) return;
      var idx = STATUS_CYCLE.indexOf(p.status);
      p.status = STATUS_CYCLE[(idx+1)%STATUS_CYCLE.length];
      if(state.db) uColl("purpose").doc(id).update({status:p.status}).catch(function(e){console.error(e);});
      purposeRefresh();
    });
  });
  var addBtn = $('[data-add-cat="'+categoryId+'"]');
  var inp = $('[data-new-cat="'+categoryId+'"]');
  var subcatSel = $('[data-purpose-subcat="'+categoryId+'"]');
  function add(){
    var val = inp.value.trim(); if(!val) return;
    var subcat = subcatSel ? subcatSel.value : "";
    if(subcatSel && !subcat) return;
    var id = "pp_"+Date.now()+"_"+Math.floor(Math.random()*999);
    var item = {id:id, category:categoryId, subcategory:subcat, title:val, status:"sin_empezar"};
    state.purpose.push(item);
    if(state.db) uColl("purpose").doc(id).set({category:categoryId,subcategory:subcat,title:val,status:"sin_empezar"}).catch(function(e){console.error(e);});
    inp.value=""; purposeRefresh();
  }
  addBtn.addEventListener('click', add);
  inp.addEventListener('keydown', function(e){ if(e.key==="Enter") add(); });
  if(subcatSel){
    subcatSel.addEventListener('change', function(){
      var on = !!subcatSel.value;
      inp.disabled = !on; addBtn.disabled = !on;
      if(on) inp.focus();
    });
  }
  $all('[data-purpose-help-toggle]').forEach(function(btn){
    btn.addEventListener('click', function(){
      var panel = $('#purpose-help-'+btn.getAttribute('data-purpose-help-toggle'));
      panel.hidden = !panel.hidden;
    });
  });
}
function purposeChapterItemsHTML(items, emptyText){
  if(!items.length) return '<p class="sub" style="font-style:italic;">'+esc(emptyText)+'</p>';
  var groups = {}, order = [];
  items.forEach(function(p){
    var key = p.subcategory || "General";
    if(!groups[key]){ groups[key]=[]; order.push(key); }
    groups[key].push(p);
  });
  return order.map(function(key){
    return '<div style="margin-bottom:14px;">'+
      '<div class="belief-cell-label" style="margin-bottom:6px;">'+esc(key)+'</div>'+
      '<ul style="margin:0;padding-left:18px;">' + groups[key].map(function(p){
        return '<li style="font-size:13.5px;line-height:1.6;margin-bottom:4px;">'+esc(p.title)+'</li>';
      }).join('') + '</ul>'+
    '</div>';
  }).join('');
}
function purposeBeliefsChapterHTML(){
  var items = state.icpBeliefTransforms.filter(function(b){ return (b.text||"").trim() || (b.transformed||"").trim(); });
  if(!items.length) return '';
  return '<div style="margin-top:6px;">'+
    '<div class="belief-cell-label" style="margin-bottom:6px;">Creencias y su transformación</div>'+
    items.map(function(b){
      return '<div style="margin-bottom:10px;padding-bottom:10px;border-bottom:1px solid var(--border);">'+
        '<p class="sub" style="margin:0 0 4px;"><strong>Creencia actual:</strong> '+(b.text? esc(b.text) : '<em>Pendiente de completar</em>')+'</p>'+
        '<p class="sub" style="margin:0;"><strong>Transformación:</strong> '+(b.transformed? esc(b.transformed) : '<em>Pendiente de completar</em>')+'</p>'+
      '</div>';
    }).join('')+
  '</div>';
}
function purposeConsolidadoLoaded(){ return state.purposeLoaded && state.icpBeliefTransformsLoaded; }
function purposeConsolidadoContentHTML(){
  var expItems = state.purpose.filter(function(p){return p.category==="experiencias";});
  var growItems = state.purpose.filter(function(p){return p.category==="crecimiento";});
  var contItems = state.purpose.filter(function(p){return p.category==="ayudar_mundo";});
  var beliefsHTML = purposeBeliefsChapterHTML();

  var growthSection = '';
  if(growItems.length) growthSection += purposeChapterItemsHTML(growItems, "");
  if(beliefsHTML) growthSection += beliefsHTML;
  if(!growthSection) growthSection = '<p class="sub" style="font-style:italic;">Todavía no has definido tu crecimiento ni tus creencias. Pendiente de completar.</p>';

  var html = '<div class="card no-print"><p class="sub" style="margin:0 0 10px;">Este documento se actualiza automáticamente con lo que escribas en Experiencias, Crecimiento y Contribución.</p>'+
    '<button type="button" class="btn primary" id="consolidado-print-btn" style="width:100%;">'+iconSVG('download',14)+'<span>Imprimir / Guardar como PDF</span></button>'+
  '</div>';

  html += '<div class="card consolidado-doc" id="consolidado-print">'+
    '<div class="consolidado-doc-head">'+
      '<div class="belief-cell-label" style="margin-bottom:6px;">Mi visión integral de vida</div>'+
      '<h2 style="margin:0 0 10px;">Consolidado</h2>'+
      '<p class="sub" style="margin:0;">Experiencias: ¿qué quiero vivir? Crecimiento: ¿en quién necesito convertirme para vivirlo? Contribución: ¿cómo uso todo esto para aportar valor al mundo? Este documento conecta las tres respuestas en una sola visión.</p>'+
    '</div>'+

    '<div class="consolidado-chapter">'+
      '<div class="consolidado-chapter-num">Capítulo 1</div><h3>Experiencias — ¿Qué quiero vivir?</h3>'+
      purposeChapterItemsHTML(expItems, "Todavía no has definido tus experiencias. Pendiente de completar.")+
    '</div>'+

    '<div class="consolidado-chapter">'+
      '<div class="consolidado-chapter-num">Capítulo 2</div><h3>Crecimiento y creencias — ¿En quién necesito convertirme?</h3>'+
      growthSection+
    '</div>'+

    '<div class="consolidado-chapter">'+
      '<div class="consolidado-chapter-num">Capítulo 3</div><h3>Contribución — ¿Cómo quiero aportar al mundo?</h3>'+
      purposeChapterItemsHTML(contItems, "Todavía no has definido tu contribución. Pendiente de completar.")+
    '</div>'+
  '</div>';
  return html;
}
function wireConsolidadoContent(){
  var printBtn = $('#consolidado-print-btn');
  if(printBtn) printBtn.addEventListener('click', function(){ window.print(); });
}
/* ---- Descripción: presentación del programa "Descubre y diseña tu propósito" ---- */
function purposeDescripcionContentHTML(){
  var html = '<div class="card">'+
    '<p style="font-family:var(--font-display);font-style:italic;font-size:14.5px;line-height:1.55;margin:0 0 16px;">"Diseña la vida que quieres vivir. Conviértete en quien necesitas ser. Contribuye a un mundo mejor."</p>'+
    '<div class="row wrap" style="gap:10px;">'+
      stat("4 horas","Duración")+stat("16 lecciones","Formato")+stat("15 min","Tiempo por lección")+stat("Propósito personal","Resultado")+
    '</div>'+
  '</div>';
  html += '<div class="card"><h2>La filosofía que integra el programa</h2><div class="stack">'+
    PURPOSE_PROGRAM_PHILOSOPHY.map(function(p){
      return '<div style="padding:8px 0;border-bottom:1px solid var(--border);"><strong style="font-size:13.5px;">'+esc(p.name)+':</strong> <span class="sub">'+esc(p.desc)+'</span></div>';
    }).join('')+
  '</div></div>';
  html += '<div class="card"><h2>La metodología de The Value</h2><div class="stack">'+
    PURPOSE_PROGRAM_METHOD.map(function(m,i){
      return '<div class="row" style="gap:10px;align-items:flex-start;padding:6px 0;"><span class="status-chip trabajando" style="flex:none;">'+(i+1)+'</span><div><strong style="font-size:13px;">'+esc(m.title)+'</strong><div class="sub" style="margin:2px 0 0;">'+esc(m.desc)+'</div></div></div>';
    }).join('')+
  '</div></div>';
  return html;
}

/* ---- Lecciones: 16 lecciones en 4 módulos, con progreso por tareas y navegación ---- */
function purposeTasksDoneFor(lessonId, taskCount){
  var entry = state.purposeLessonProgress[lessonId];
  var arr = (entry && Array.isArray(entry.tasksDone)) ? entry.tasksDone.slice() : [];
  while(arr.length < taskCount) arr.push(false);
  return arr;
}
function purposeAnswersFor(lessonId, taskCount){
  var entry = state.purposeLessonProgress[lessonId];
  var arr = (entry && Array.isArray(entry.answers)) ? entry.answers.slice() : [];
  while(arr.length < taskCount) arr.push("");
  return arr;
}
function purposeSaveTasksDone(lessonId, tasksDone){
  var entry = state.purposeLessonProgress[lessonId] || {};
  state.purposeLessonProgress[lessonId] = {tasksDone: tasksDone, answers: entry.answers||[]};
  if(state.db) uColl("purposeLessonProgress").doc(lessonId).set(state.purposeLessonProgress[lessonId]).catch(function(e){console.error(e);});
}
function purposeSaveAnswer(lessonId, index, value){
  var entry = state.purposeLessonProgress[lessonId] || {};
  var answers = Array.isArray(entry.answers) ? entry.answers.slice() : [];
  while(answers.length <= index) answers.push("");
  answers[index] = value;
  state.purposeLessonProgress[lessonId] = {tasksDone: entry.tasksDone||[], answers: answers};
  if(state.db) uColl("purposeLessonProgress").doc(lessonId).update({answers: answers}).catch(function(){
    uColl("purposeLessonProgress").doc(lessonId).set(state.purposeLessonProgress[lessonId]).catch(function(e2){console.error(e2);});
  });
}
function purposeLeccionRowHTML(lesson, orderNum){
  var done = purposeTasksDoneFor(lesson.id, lesson.tareas.length).filter(Boolean).length;
  var complete = lesson.tareas.length>0 && done===lesson.tareas.length;
  return '<button type="button" class="lesson-row" data-leccion-open="'+lesson.id+'">'+
    '<span class="lesson-thumb'+(complete?' done':'')+'">'+(complete?iconSVG('check',16):orderNum)+'</span>'+
    '<span class="lesson-row-title">'+esc(lesson.title)+'</span>'+
    iconSVG('chevronRight',16)+
  '</button>';
}
function purposeLeccionesListHTML(){
  return '<div class="card" style="padding:8px 0;">' + PURPOSE_PROGRAM_MODULES.map(function(m,i){
    var open = !!state.purposeModulosAbiertos[m.id];
    return '<div class="lesson-module">'+
      '<button type="button" class="lesson-module-head" data-module-toggle="'+m.id+'">'+
        iconSVG(open?'chevronDown':'chevronRight',15)+
        '<span class="lesson-module-head-text">'+
          '<span class="lesson-module-num">Módulo '+(i+1)+'</span>'+
          '<span class="lesson-module-title">'+esc(m.title)+'</span>'+
          '<span class="lesson-module-count">'+m.lecciones.length+' lecciones</span>'+
        '</span>'+
      '</button>'+
      (open ? m.lecciones.map(function(l,li){ return purposeLeccionRowHTML(l, li+1); }).join('') : '')+
    '</div>';
  }).join('') + '</div>';
}
/* "Mi propósito" usa su propio motor de lecciones (no el genérico lp*), pero el botón "Ayuda"
   reutiliza exactamente lpAskAyuda/lpSaveAnswer con este cfg mínimo — progressKey/collection
   coinciden con los que ya usan purposeSaveAnswer/purposeAnswersFor. */
var PURPOSE_LP_CFG = { progressKey:"purposeLessonProgress", collection:"purposeLessonProgress", title:"Mi propósito" };
function purposeLeccionDetailHTML(lesson){
  var taskCount = lesson.tareas.length;
  var tasksDone = purposeTasksDoneFor(lesson.id, taskCount);
  var answers = purposeAnswersFor(lesson.id, taskCount);
  var doneCount = tasksDone.filter(Boolean).length;
  var idx = PURPOSE_PROGRAM_LESSONS_FLAT.findIndex(function(l){return l.id===lesson.id;});
  var prev = idx>0 ? PURPOSE_PROGRAM_LESSONS_FLAT[idx-1] : null;
  var next = idx<PURPOSE_PROGRAM_LESSONS_FLAT.length-1 ? PURPOSE_PROGRAM_LESSONS_FLAT[idx+1] : null;
  var headerCard = '<div class="card lesson-card lesson-card-header">'+
    '<h2 style="margin:0 0 6px;">Lección '+(idx+1)+': '+esc(lesson.title)+'</h2>'+
    '<p class="sub" style="margin:0;">Inspiración: '+esc(lesson.inspiracion)+' · '+esc(lesson.duracion)+'</p>'+
  '</div>';
  var activeIdx = state.purposeConceptoActivo[lesson.id];
  var activeNote = (activeIdx!=null) ? purposeConceptNote(lesson.id, activeIdx) : null;
  var conceptosListCard = '<div class="card lesson-card lesson-card-concepts">'+
    '<div class="section-title">Qué vas a aprender</div>'+
    '<ul class="concepto-list">'+lesson.conceptos.map(function(c,ci){
      var note = purposeConceptNote(lesson.id, ci);
      var isActive = note && activeIdx===ci;
      return '<li class="concepto-item'+(isActive?' active':'')+'">'+
        '<div class="concepto-row">'+
          '<span class="concepto-num">'+(ci+1)+'</span>'+
          '<div class="concepto-body">'+
            '<span class="concepto-text">'+esc(c)+'</span>'+
            (note ? '<button type="button" class="concepto-mas-btn'+(isActive?' active':'')+'" data-concepto-select="'+lesson.id+'|'+ci+'">'+iconSVG('info',13)+'<span>Conoce más</span>'+iconSVG('chevronRight',12)+'</button>' : '')+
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
      var ayudaBusy = !!state.lpAyudaBusy[lpAyudaKey(PURPOSE_LP_CFG.progressKey,lesson.id,i)];
      return '<div class="lesson-task'+(tasksDone[i]?' done':'')+'">'+
        '<div class="lesson-task-row">'+
          '<button type="button" class="lesson-task-head" data-leccion-task="'+i+'">'+
            '<span class="lesson-task-check">'+(tasksDone[i]?iconSVG('check',12):'')+'</span>'+
            '<span>'+esc(t)+'</span>'+
          '</button>'+
          '<button type="button" class="btn ghost lesson-task-ayuda-btn" data-leccion-ayuda="'+i+'"'+(ayudaBusy?' disabled':'')+' title="Autocompletar con información de tu app">'+
            (ayudaBusy?'<span class="spinner sm"></span>':iconSVG('sparkles',13))+'<span>Ayuda</span>'+
          '</button>'+
        '</div>'+
        '<textarea class="lesson-task-answer" data-leccion-answer="'+i+'" placeholder="Escribe tu respuesta...">'+esc(answers[i]||'')+'</textarea>'+
      '</div>';
    }).join('')+'</div>'+
  '</div>';
  var resultadoBody = Array.isArray(lesson.resultado) ?
    '<ol class="resultado-list">'+lesson.resultado.map(function(r){ return '<li>'+esc(r)+'</li>'; }).join('')+'</ol>' :
    '<p class="sub" style="margin:0;">'+esc(lesson.resultado)+'</p>';
  var resultadoCard = '<div class="card lesson-card lesson-card-narrow">'+
    '<div class="section-title">Resultado</div>'+
    resultadoBody+
    (lesson.id==="l2" ? '<button type="button" class="btn primary" data-leccion-mapavida style="margin-top:14px;">'+iconSVG('globe',14)+'<span>Mapa de tu vida</span></button>' : '')+
    (lesson.id==="l3" ? '<button type="button" class="btn primary" data-leccion-valores style="margin-top:14px;">'+iconSVG('compass',14)+'<span>Valores</span></button>' : '')+
  '</div>';
  var navRow = '<div class="row between lesson-nav-row">'+
    (prev? '<button type="button" class="btn ghost" data-leccion-nav="'+prev.id+'">'+iconSVG('chevronLeft',14)+'<span>Anterior</span></button>' : '<span></span>')+
    '<button type="button" class="btn primary" data-leccion-complete="'+lesson.id+'" data-leccion-task-count="'+taskCount+'">'+(doneCount===taskCount?'✓ Completado':'Marcar como completado')+'</button>'+
    (next? '<button type="button" class="btn ghost" data-leccion-nav="'+next.id+'"><span>Siguiente</span>'+iconSVG('chevronRight',14)+'</button>' : '<span></span>')+
  '</div>';
  return '<div class="lesson-detail">'+
    '<button type="button" class="btn ghost" data-leccion-back style="margin-bottom:14px;">'+iconSVG('chevronLeft',14)+'<span>Volver a lecciones</span></button>'+
    headerCard + conceptosLayout + tareasCard + resultadoCard + navRow+
  '</div>';
}
function purposeLeccionesContentHTML(){
  if(state.purposeLeccionActiva){
    var lesson = PURPOSE_PROGRAM_LESSONS_FLAT.find(function(l){return l.id===state.purposeLeccionActiva;});
    if(lesson) return purposeLeccionDetailHTML(lesson);
  }
  return purposeLeccionesListHTML();
}
function wirePurposeLecciones(){
  $all('[data-module-toggle]').forEach(function(btn){
    btn.addEventListener('click', function(){
      var id = btn.getAttribute('data-module-toggle');
      state.purposeModulosAbiertos[id] = !state.purposeModulosAbiertos[id];
      renderProposito();
    });
  });
  $all('[data-leccion-open]').forEach(function(btn){
    btn.addEventListener('click', function(){ state.purposeLeccionActiva = btn.getAttribute('data-leccion-open'); renderProposito(); });
  });
  var backBtn = $('[data-leccion-back]');
  if(backBtn) backBtn.addEventListener('click', function(){ state.purposeLeccionActiva = null; renderProposito(); });
  $all('[data-leccion-nav]').forEach(function(btn){
    btn.addEventListener('click', function(){ state.purposeLeccionActiva = btn.getAttribute('data-leccion-nav'); renderProposito(); });
  });
  var mapaVidaBtn = $('[data-leccion-mapavida]');
  if(mapaVidaBtn) mapaVidaBtn.addEventListener('click', function(){
    state.activeTab="diario"; state.diarioSubtab="mapaVida";
    state.mapaVidaSubtab = "registrar";
    renderAll();
  });
  var valoresBtn = $('[data-leccion-valores]');
  if(valoresBtn) valoresBtn.addEventListener('click', function(){
    state.activeTab="diario"; state.diarioSubtab="valores";
    state.diarioModuleViewBySubtab["diarioSubtab:valores"] = "actividad";
    renderAll();
  });
  $all('[data-leccion-task]').forEach(function(btn){
    btn.addEventListener('click', function(){
      var lesson = PURPOSE_PROGRAM_LESSONS_FLAT.find(function(l){return l.id===state.purposeLeccionActiva;});
      if(!lesson) return;
      var i = parseInt(btn.getAttribute('data-leccion-task'),10);
      var tasksDone = purposeTasksDoneFor(lesson.id, lesson.tareas.length);
      tasksDone[i] = !tasksDone[i];
      purposeSaveTasksDone(lesson.id, tasksDone);
      renderProposito();
    });
  });
  $all('[data-leccion-ayuda]').forEach(function(btn){
    btn.addEventListener('click', function(){
      var lesson = PURPOSE_PROGRAM_LESSONS_FLAT.find(function(l){return l.id===state.purposeLeccionActiva;});
      if(!lesson) return;
      var i = parseInt(btn.getAttribute('data-leccion-ayuda'),10);
      lpAskAyuda(PURPOSE_LP_CFG, lesson, i, renderProposito);
    });
  });
  $all('[data-concepto-select]').forEach(function(btn){
    btn.addEventListener('click', function(){
      var parts = btn.getAttribute('data-concepto-select').split('|');
      var lessonId = parts[0], ci = parseInt(parts[1],10);
      state.purposeConceptoActivo[lessonId] = (state.purposeConceptoActivo[lessonId]===ci) ? null : ci;
      renderProposito();
    });
  });
  var completeBtn = $('[data-leccion-complete]');
  if(completeBtn) completeBtn.addEventListener('click', function(){
    var lessonId = completeBtn.getAttribute('data-leccion-complete');
    var count = parseInt(completeBtn.getAttribute('data-leccion-task-count'),10);
    purposeSaveTasksDone(lessonId, new Array(count).fill(true));
    var lesson = PURPOSE_PROGRAM_LESSONS_FLAT.find(function(l){return l.id===lessonId;});
    if(typeof gamAward==="function") gamAward("leccion_"+PURPOSE_LP_CFG.progressKey+"_"+lessonId, gamXpValue("leccion"), "Lección completada — "+PURPOSE_LP_CFG.title+(lesson?(": "+lesson.title):""), "book");
    renderProposito();
  });
  $all('[data-leccion-answer]').forEach(function(ta){
    ta.addEventListener('input', debounce(function(){
      var i = parseInt(ta.getAttribute('data-leccion-answer'),10);
      purposeSaveAnswer(state.purposeLeccionActiva, i, ta.value);
    }, 500));
  });
}

/* ---- Recursos: Experiencias/Crecimiento/Contribución/Consolidado viven en Tareas diarias →
   Propósito (ver renderPropositoDiario más abajo, junto a Valores/Creencias/Perdón/Mapa de vida) —
   esta pestaña de ICP solo redirige allí, mismo patrón que lpRecursosRedirectCardHTML. ---- */
var PURPOSE_RECURSOS_REDIRECT_TEXT = "Tus experiencias, tu crecimiento, tu contribución y el documento Consolidado viven en Tareas diarias → Propósito, junto al resto de tu práctica diaria.";
function purposeRecursosContentHTML(){
  return lpRecursosRedirectCardHTML({recursosRedirectText: PURPOSE_RECURSOS_REDIRECT_TEXT});
}
function purposeGoDiario(){
  state.activeTab="diario"; state.diarioSubtab="proposito"; state.diarioPropositoSubtab="inicio";
  renderAll();
}

/* ---- Comunidad: puente hacia la pestaña Comunidad general ---- */
function purposeComunidadContentHTML(){
  return '<div class="card" style="text-align:center;">'+
    '<div class="state-icon" style="margin:0 auto 12px;">'+iconSVG('users',20)+'</div>'+
    '<h2 style="margin:0 0 6px;">Comparte tu propósito con la Comunidad</h2>'+
    '<p class="sub" style="margin:0 0 16px;">Esta sección te lleva a la Comunidad general de The Value, donde puedes compartir tu camino y ver el de otros.</p>'+
    '<button type="button" class="btn primary" id="purpose-go-comunidad">Ir a Comunidad</button>'+
  '</div>';
}
function wirePurposeComunidad(){
  var btn = $('#purpose-go-comunidad');
  if(btn) btn.addEventListener('click', function(){ state.activeTab="comunidad"; renderAll(); });
}

/* ---- Router de "Mi propósito" ---- */
function purposeLessonDone(l){ return l.tareas.length>0 && purposeTasksDoneFor(l.id, l.tareas.length).every(Boolean); }
function purposeMentInicioHTML(){
  return icpMentInicioHTML({lessons:PURPOSE_PROGRAM_LESSONS_FLAT, done:purposeLessonDone,
    partes:function(l){ return purposeTasksDoneFor(l.id, l.tareas.length).filter(Boolean).length; },
    lessonGo:function(l){ return 'data-purpose-lesson="'+l.id+'"'; }, subAttr:"data-purpose-sub", M:icpPruebaMeds("prp"), img:"dev/Assets/Proposito.png",
    desc:PURPOSE_PROGRAM_LESSONS_FLAT.length+" lecciones en "+PURPOSE_PROGRAM_MODULES.length+" módulos",
    evalCard:{cover:"Tu práctica", meta:"En Tareas diarias", k:"Practica", t:"Experiencias, crecimiento y contribución", s:"Lo aprendido, en tu día a día", foot:"Se guarda en Tareas diarias › Propósito"},
    bibT:"Autores y lecturas", bibS:PURPOSE_PROGRAM_LESSONS_FLAT.length+" lecciones"});
}
function purposeEvaluacionHTML(){
  return '<div class="icp-val-wrap"><section class="card"><h3>Tu práctica de propósito</h3><p class="sub">Lo que aprendes en las lecciones se practica en Tareas diarias › Propósito: tus experiencias, tu crecimiento, tu contribución y el documento Consolidado.</p>'+
    '<button type="button" class="btn primary" data-lp-diario-redirect>'+iconSVG('edit',13)+'<span>Ir a mi propósito</span></button></section></div>';
}
function purposeBibliotecaHTML(){
  return '<div class="icp-val-wrap"><section class="card"><h3>Autores y lecturas del programa</h3><p class="sub">La inspiración de cada lección, para profundizar cuando quieras.</p>'+
    PURPOSE_PROGRAM_MODULES.map(function(m){
      return '<h4 style="margin:18px 0 6px;">'+esc(m.title)+'</h4><ul style="margin:0;padding-left:18px;">'+m.lecciones.map(function(l){
        return '<li style="margin:4px 0;"><button type="button" class="link-btn" data-purpose-lesson="'+esc(l.id)+'" style="background:none;border:0;padding:0;font:inherit;color:inherit;text-align:left;cursor:pointer;"><b>'+esc(l.title)+'</b></button><br><span class="sub">'+esc(l.inspiracion||"")+(l.duracion?' · '+esc(l.duracion):'')+'</span></li>';
      }).join('')+'</ul>';
    }).join('')+'</section></div>';
}
function purposeSubtabContentHTML(){
  if(state.purposeSubtab==="recursos") state.purposeSubtab = "evaluacion";
  if(state.purposeSubtab==="inicio") return purposeMentInicioHTML();
  if(state.purposeSubtab==="actividades") return icpMentActividadesHTML(icpPruebaMeds("prp"));
  if(state.purposeSubtab==="evaluacion") return purposeEvaluacionHTML();
  if(state.purposeSubtab==="biblioteca") return purposeBibliotecaHTML();
  if(state.purposeSubtab==="lecciones") return purposeLeccionesContentHTML();
  if(state.purposeSubtab==="recursos") return purposeRecursosContentHTML();
  if(state.purposeSubtab==="comunidad") return purposeComunidadContentHTML();
  return purposeDescripcionContentHTML();
}
function wirePurposeSubtabContent(){
  $all('[data-purpose-lesson]').forEach(function(b){ b.addEventListener('click', function(){ state.purposeSubtab="lecciones"; state.purposeLeccionActiva=b.getAttribute('data-purpose-lesson'); renderProposito(); }); });
  if(state.purposeSubtab==="actividades") return wireCreenciasActividades(renderProposito);
  if(state.purposeSubtab==="lecciones") return wirePurposeLecciones();
  if(state.purposeSubtab==="comunidad") return wirePurposeComunidad();
}
function purposeSubtabLoaded(){
  if(state.purposeSubtab==="lecciones") return state.purposeLessonProgressLoaded;
  if(state.purposeSubtab==="actividades") return !!state.icpMeditationCountsLoaded || !state.db;
  return true;
}
function renderProposito(){
  var head = '<div class="card purpose-head-card">'+
      '<div class="purpose-head-image" aria-hidden="true"><img src="dev/Assets/Proposito.png" alt="">'+
        '<div class="icp-head-cta">'+
          '<button type="button" class="btn primary icp-head-cta-btn" data-lp-diario-redirect>'+iconSVG('edit',13)+'<span>Mi propósito</span></button>'+
          '<span class="icp-head-cta-info" tabindex="0" title="A medida que vayas aprendiendo, ve completando tu propósito en Tareas diarias.">'+iconSVG('info',14)+'</span>'+
        '</div>'+
      '</div>'+
      '<div class="row between" style="align-items:flex-start;padding:0 24px;">'+
        '<h1 class="purpose-head-title" style="margin:20px 0 16px;">Propósito</h1>'+
        '<div class="row" style="gap:8px;align-items:center;flex:none;">'+
          '<button type="button" class="icp-head-cta-info icp-comunidad-btn" data-purpose-sub="comunidad" aria-label="Comunidad" title="Comunidad">'+iconSVG('users',14)+'</button>'+
          '<span class="icp-streak-pill">'+iconSVG('flame',14)+'<span>'+tvDaysLabel(appStreakDays())+' de racha</span></span>'+
        '</div>'+
      '</div>'+
      '<div class="text-tabs">'+PURPOSE_SUBTABS.map(function(s){
        var active = state.purposeSubtab===s.id;
        return '<button type="button" class="text-tab'+(active?' active':'')+'" data-purpose-sub="'+s.id+'">'+esc(s.label)+'</button>';
      }).join('')+'</div>'+
    '</div>';
  if(!purposeSubtabLoaded()){
    var elapsedPp = state.subscribeStartedAt ? (Date.now()-state.subscribeStartedAt) : 0;
    $("#main").innerHTML = head + loadingOrStuckCard("Propósito", elapsedPp<=10000);
    var rbPp = $('#retry-db-load'); if(rbPp) rbPp.addEventListener('click', function(){ initDb(); });
    if(elapsedPp<=10000) setTimeout(function(){ if(state.activeTab==="icp" && state.icpSubtab==="proposito" && !purposeSubtabLoaded()) renderProposito(); }, 2000);
    wirePurposeNav();
    return;
  }
  $("#main").innerHTML = head + purposeSubtabContentHTML();
  wirePurposeNav();
  wirePurposeSubtabContent();
  if(state.purposeSubtab==="inicio") wireDiarioInicioCarousels();
}
function wirePurposeNav(){
  $all('[data-purpose-sub]').forEach(function(btn){
    btn.addEventListener('click', function(){
      state.purposeSubtab = btn.getAttribute('data-purpose-sub');
      state.purposeLeccionActiva = null;
      renderProposito();
    });
  });
  $all('[data-lp-diario-redirect]').forEach(function(btn){
    btn.addEventListener('click', purposeGoDiario);
  });
}

