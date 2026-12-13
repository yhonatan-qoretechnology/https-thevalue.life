/* ---- Evolución física: entrenamiento, alimentación, sueño — tendencia y constancia, reusando
   los stats ya auditados (nada nuevo que calcular ni que registrar). ---- */
function gamEvolucionFisicaHTML(){
  var phys = physicalStats(), nutri = nutritionStats(), sleep = sleepStats();
  var html = '<div class="card"><h2>Entrenamiento</h2>'+
    icpStatRow("Sesiones totales registradas", phys.totalSessions)+
    icpStatRow("Frecuencia últimos 7 días", phys.freq7+"/7 ("+phys.pct+"%)")+
    icpStatRow("Racha actual", phys.streak+" día(s)")+
    icpStatRow("Entrenaste hoy", phys.trainedToday?"Sí":"No")+
  '</div>';
  html += '<div class="card"><h2>Alimentación</h2>'+
    icpStatRow("Días con alimentación sana", nutri.healthy+"/"+nutri.total+" ("+nutri.pct+"%)")+
    icpStatRow("Racha actual", nutri.streak+" día(s)")+
  '</div>';
  html += '<div class="card"><h2>Sueño</h2>'+
    icpStatRow("Horas promedio", sleep.avgHours!=null ? sleep.avgHours.toFixed(1)+"h" : "—")+
    icpStatRow("Calidad promedio", sleep.avgQuality!=null ? sleep.avgQuality.toFixed(1)+"/10" : "—")+
    icpStatRow("Racha de buen descanso (calidad ≥7)", sleep.streak+" día(s)")+
    icpStatRow("Registraste hoy", sleep.loggedToday?"Sí":"No")+
  '</div>';
  return html;
}
function renderEvolucionInicio(){
  var cards = [
    {id:"resumen", icon:"sparkles", title:"Resumen global", desc:"Tu nivel, tus EXP por dimensión y lo que más está cambiando."},
    {id:"camino", icon:"flag", title:"Ruta de maestría", desc:"31 misiones guiadas y la Maestría personal del nivel 31."},
    {id:"interior", icon:"brain", title:"Evolución interior", desc:"Valores, nivel de conciencia, creencias, pensamientos, emociones, gratitud, perdón y abundancia."},
    {id:"vidaEmocional", icon:"heart", title:"Mi vida emocional", desc:"Tu nivel de alegría y dolor a lo largo del tiempo, según lo has ido registrando en tu Mapa de vida."},
    {id:"proposito", icon:"compass", title:"Propósito y dirección", desc:"Qué tan claro tienes hacia dónde vas, y qué tan alineadas están tus acciones."},
    {id:"desarrollo", icon:"book", title:"Desarrollo personal", desc:"Tu avance en las lecciones de la app y en los talleres externos que llevas registrando."},
    {id:"fisica", icon:"dumbbell", title:"Evolución física", desc:"Entrenamiento, alimentación, sueño y medidas — tu tendencia en el tiempo."},
    {id:"disciplina", icon:"flame", title:"Disciplina y hábitos", desc:"Tus rachas, tu constancia diaria y tus retos activos."},
    {id:"logros", icon:"trophy", title:"Logros", desc:"Insignias que vas desbloqueando a medida que avanzas — algunas son secretas."},
    {id:"clasificacion", icon:"users", title:"Clasificación", desc:"Cómo te comparas con el resto de la Comunidad, si decides mostrarte."}
  ];
  $("#main").innerHTML = sectionTitleHTML("Mi evolución","Cada cosa que registras en el reto (entrenar, leer tus afirmaciones, avanzar en un taller...) suma experiencia real aquí, sin puntos inventados ni duplicados. Elige una sección para ver el detalle.") +
    moduleLandingGridHTML(cards);
  wireModuleLanding("gamSubtab");
}
function renderEvolucion(){
  if(state.gamSubtab==="inicio"){ renderEvolucionInicio(); return; }
  var elapsed = state.subscribeStartedAt ? (Date.now()-state.subscribeStartedAt) : 0;
  var meta = GAM_SUBTAB_TITLE[state.gamSubtab] || GAM_SUBTAB_TITLE.resumen;
  var interiorNeeds = state.gamSubtab==="interior" && !(state.icpThoughtsLoaded && state.icpNegCategoriesLoaded && state.pensamientoAnalisisLoaded);
  var desarrolloNeeds = state.gamSubtab==="desarrollo" && !state.icpWorkshopsLoaded;
  var vidaEmocionalNeeds = state.gamSubtab==="vidaEmocional" && !state.mapaVidaItemsLoaded;
  var emocionesNeeds = state.gamSubtab==="emociones" && !state.emotionsLoaded;
  if(!gamLoaded() || desarrolloNeeds || interiorNeeds || vidaEmocionalNeeds || emocionesNeeds){
    $("#main").innerHTML = sectionTitleHTML(meta[0], meta[1]) + loadingOrStuckCard(meta[0], elapsed<=10000);
    var rb = $('#retry-db-load'); if(rb) rb.addEventListener('click', function(){ initDb(); });
    if(elapsed<=10000) setTimeout(function(){ if(state.activeTab==="evolucion" && (!gamLoaded() || (state.gamSubtab==="desarrollo" && !state.icpWorkshopsLoaded) || (state.gamSubtab==="vidaEmocional" && !state.mapaVidaItemsLoaded) || (state.gamSubtab==="emociones" && !state.emotionsLoaded) || (state.gamSubtab==="interior" && !(state.icpThoughtsLoaded && state.icpNegCategoriesLoaded && state.pensamientoAnalisisLoaded)))) renderEvolucion(); }, 2000);
    return;
  }
  gamEnsure300Challenge();
  gamChallengesRefresh();
  if(state.gamSubtab==="camino" || state.gamSubtab==="resumen") caminoReconcileCompletions();
  var content;
  switch(state.gamSubtab){
    case "camino": content = caminoContentHTML(); break;
    case "interior": content = gamEvolucionInteriorHTML(); break;
    case "vidaEmocional": content = gamVidaEmocionalHTML(); break;
    case "emociones": content = gamEmocionesHTML(); break;
    case "proposito": content = gamPropositoDireccionHTML(); break;
    case "desarrollo": content = gamTalleresHTML(); break;
    case "fisica": content = gamEvolucionFisicaHTML(); break;
    case "disciplina": content = gamDisciplinaHabitosHTML(); break;
    case "logros": content = gamLogrosHTML(); break;
    case "clasificacion": content = gamClasificacionHTML(); break;
    default: content = gamResumenGlobalHTML();
  }
  $("#main").innerHTML = sectionTitleHTML(meta[0], meta[1]) + '<div class="config-shell">'+gamNavHTML()+'<div class="config-body">'+content+'</div></div>'+gamLevelUpOverlayHTML();
  wireGamNav();
  switch(state.gamSubtab){
    case "camino": wireCamino(); break;
    case "interior": wireGamEvolucionInterior(); break;
    case "vidaEmocional": wireGamVidaEmocional(); break;
    case "desarrollo": wireGamTalleres(); break;
    case "disciplina": wireGamDisciplinaHabitos(); break;
    case "logros": wireGamLogros(); break;
    case "clasificacion": wireGamClasificacion(); break;
    default: wireGamResumenGlobal();
  }
  wireGamLevelUpOverlay();
}

/* ---- Retos: ahora es su propia pestaña principal (antes vivía dentro de Mi evolución) ---- */
var RETOS_SUBTABS = [
  {id:"sugeridos", label:"Sugeridos"},
  {id:"crear", label:"Crea tu reto"},
  {id:"aceptados", label:"Retos aceptados"}
];
function retosHeadHTML(){
  var streak = state.gamProfile ? (state.gamProfile.streakDaily.current||0) : 0;
  return '<div class="card icp-greeting-card">'+
    '<div class="row between" style="align-items:flex-start;gap:14px;">'+
      '<div><h1 class="icp-greeting-title">Hola, '+esc(profileDisplayName())+'</h1>'+
        '<p class="sub" style="margin:6px 0 0;">Te damos la bienvenida a tus retos.</p></div>'+
      '<span class="icp-streak-pill">'+iconSVG('flame',14)+'<span>'+tvDaysLabel(streak)+' de racha</span></span>'+
    '</div>'+
    '<div class="text-tabs" style="padding:0;margin-top:18px;">'+RETOS_SUBTABS.map(function(s){
      return '<button type="button" class="text-tab'+(state.retosSubtab===s.id?' active':'')+'" data-retos-sub="'+s.id+'">'+esc(s.label)+'</button>';
    }).join('')+'</div>'+
  '</div>';
}
function wireRetosHead(){
  $all('[data-retos-sub]').forEach(function(btn){
    btn.addEventListener('click', function(){ state.retosSubtab = btn.getAttribute('data-retos-sub'); renderRetosTab(); });
  });
}
function renderRetosTabOld(){
  var elapsedR = state.subscribeStartedAt ? (Date.now()-state.subscribeStartedAt) : 0;
  if(!gamLoaded()){
    $("#main").innerHTML = sectionTitleHTML("Retos","Acepta retos reales ligados a tus propios datos, o crea uno a tu medida") + loadingOrStuckCard("Retos", elapsedR<=10000);
    var rbR = $('#retry-db-load'); if(rbR) rbR.addEventListener('click', function(){ initDb(); });
    if(elapsedR<=10000) setTimeout(function(){ if(state.activeTab==="retos" && !gamLoaded()) renderRetosTab(); }, 2000);
    return;
  }
  gamEnsure300Challenge();
  gamChallengesRefresh();
  $("#main").innerHTML = retosHeadHTML() + gamRetosHTML() + gamLevelUpOverlayHTML();
  wireRetosHead();
  wireGamRetos();
  wireGamLevelUpOverlay();
}

/* ---- Retos: pantallas ---- */
var RT_STATUS = {propuesto:"Nuevo", aceptado:"Aceptado", cumplido:"Cumplido", no_cumplido:"No cumplido", descartado:"Descartado", caducado:"Sin aceptar"};
function rtAnswerLabel(qid, val){
  var q = RT_QUESTIONS.filter(function(x){ return x.id===qid; })[0]; if(!q) return "";
  var o = q.opts.filter(function(x){ return String(x[0])===String(val); })[0];
  return o ? o[1] : "";
}
function rtDefaultAnswers(){
  var rp = state.retoPersonal || {}, a = {};
  var m = rp.crecimiento && +rp.crecimiento.minutos;
  if(m){ a.minutos = m>60 ? 90 : [10,20,30,45,60].reduce(function(best, x){ return Math.abs(x-m) < Math.abs(best-m) ? x : best; }, 10); }
  if(rp.ejercicio && +rp.ejercicio.dias) a.diasEjercicio = clamp(+rp.ejercicio.dias, 1, 7);
  return a;
}
function rtDeadlineLabel(r){
  var t = todayISO();
  if(r.deadline===t) return "Hoy";
  if(r.deadline===addDaysISO(t,1)) return "Mañana";
  return fmtDateLong(r.deadline);
}
function rtCardHTML(r, o){
  o = o || {};
  var C = RT_CATS[r.cat] || RT_CATS.crecimiento, p = rtProgress(r), open = r.status==="propuesto" || r.status==="aceptado";
  var modLbl = r.mod==="dia" ? "Reto del día" : r.mod==="semana" ? "Reto semanal" : "Reto del mes";
  var foot = '';
  if(r.status==="propuesto"){
    foot = '<button type="button" class="btn primary" data-rt-accept="'+esc(r.id)+'">'+iconSVG('check',14)+'<span>Aceptar reto</span></button>'+
      '<button type="button" class="btn ghost" data-rt-skip="'+esc(r.id)+'">Ahora no</button>';
  } else if(r.status==="aceptado"){
    foot = '<button type="button" class="btn primary" data-rt-go="'+esc(r.id)+'">'+iconSVG('play',13)+'<span>Comenzar reto</span></button>'+
      '<button type="button" class="btn ghost" data-rt-done="'+esc(r.id)+'">'+iconSVG('check',13)+'<span>'+(r.verify ? 'Ya lo hice' : 'Marcar como cumplido')+'</span></button>';
  }
  var msg = (state.rtMsg && state.rtMsg.id===r.id) ? '<p class="rt-msg">'+esc(state.rtMsg.text)+'</p>' : '';
  return '<article class="rt-card is-'+r.status+(o.compact?' is-compact':'')+'" style="--rt-c:'+C.color+';">'+
    '<header class="rt-card-h"><span class="rt-cat">'+iconSVG(C.icon,13)+'<span>'+esc(C.label)+'</span></span>'+
      '<span class="rt-status">'+(r.status==="propuesto" ? esc(modLbl) : esc(RT_STATUS[r.status]||""))+'</span></header>'+
    '<h3 class="rt-title">'+esc(r.title)+'</h3>'+
    (o.compact ? '' : '<p class="rt-desc">'+esc(r.desc)+'</p>')+
    '<div class="rt-meta"><span>'+iconSVG('clock',13)+esc(r.min)+' min</span>'+
      '<span>'+iconSVG('calendar',13)+(open ? 'Hasta: '+esc(rtDeadlineLabel(r)) : esc(fmtDateLong(r.date)))+'</span>'+
      '<span class="rt-exp">'+iconSVG('star',13)+'+'+esc(r.exp)+' EXP</span></div>'+
    (p && p.goal>1 && !o.compact ? '<div class="rt-prog"><span class="exp-bar sm"><i style="width:'+Math.round(p.v/p.goal*100)+'%;background:var(--rt-c)"></i></span><span class="sub">'+p.v+' de '+p.goal+'</span></div>' : '')+
    (r.status==="aceptado" && r.verify && !o.compact ? '<p class="rt-hint">'+iconSVG('info',12)+' Se marca como cumplido solo cuando lo registres en su sección.</p>' : '')+
    (r.status==="aceptado" && !r.verify && !o.compact ? '<p class="rt-hint">'+iconSVG('info',12)+' Cuando lo hagas, márcalo como cumplido.</p>' : '')+
    msg+(foot ? '<footer class="rt-foot">'+foot+'</footer>' : '')+
  '</article>';
}
/* Notificación de reto: con todo lo necesario para decidir y empezar desde aquí */
function rtNotifRowHTML(n, r, util){
  return '<div class="notif-row gam-notif rt-notif'+(n.read?'':' unread')+'">'+
    '<span class="notif-dot'+(n.read?' read':'')+'"></span>'+
    '<div style="flex:1;min-width:0;">'+rtCardHTML(r)+'<div class="comment-meta" style="margin-top:6px;">'+fmtDateTimeShort(n.createdAt)+'</div></div>'+util+
  '</div>';
}
function rtPlanSummary(){
  var tot = {crecimiento:0, cuerpo:0, alimentacion:0, descanso:0, comunidad:0}, d = todayISO();
  var start = addDaysISO(d, -rtWeekday(d));
  for(var i=0;i<7;i++){ var m = rtDailyMix(addDaysISO(start,i), false); Object.keys(tot).forEach(function(k){ tot[k] += m[k]||0; }); }
  var wm = rtWeeklyMix();
  return Object.keys(tot).map(function(k){ return {cat:k, dia:tot[k], semana:wm[k]||0}; }).filter(function(x){ return x.dia || x.semana; });
}
function rtFormHTML(){
  var f = state.rtForm, a = f.a, step = f.step, total = RT_QUESTIONS.length;
  if(step===0){
    return '<section class="card rt-intro">'+
      '<span class="rt-intro-k">'+iconSVG('flag',14)+'<span>Tus 300 días</span></span>'+
      '<h2>Diseña tu plan de transformación</h2>'+
      '<p class="sub">Responde 7 preguntas sobre cuánto quieres dedicarte. Con tus respuestas, The Value crea un programa de retos diarios, semanales y mensuales hecho a tu medida, que se ajusta a cómo los vas cumpliendo.</p>'+
      '<div class="rt-stages">'+RT_STAGES.map(function(s){ return '<div class="rt-stage"><b>'+s.n+'</b><div><strong>'+esc(s.title)+'</strong><span>Días '+s.from+' a '+s.to+'</span></div></div>'; }).join('')+'</div>'+
      '<button type="button" class="btn primary rt-cta" data-rt-form-next>'+iconSVG('chevronRight',14)+'<span>Empezar</span></button>'+
    '</section>';
  }
  if(step<=total){
    var q = RT_QUESTIONS[step-1];
    return '<section class="card rt-q">'+
      '<div class="rt-q-top"><span class="sub">Pregunta '+step+' de '+total+'</span>'+(f.edit ? '<button type="button" class="btn ghost" data-rt-form-cancel>Cancelar</button>' : '')+'</div>'+
      '<span class="exp-bar sm rt-q-bar"><i style="width:'+Math.round(step/total*100)+'%"></i></span>'+
      '<h2>'+esc(q.q)+'</h2>'+(q.hint ? '<p class="sub">'+esc(q.hint)+'</p>' : '')+
      '<div class="rt-opts'+(q.opts.length>4 && String(q.opts[0][1]).length<12 ? ' is-grid' : '')+'">'+q.opts.map(function(o){
        var on = String(a[q.id])===String(o[0]);
        return '<button type="button" class="rt-opt'+(on?' is-on':'')+'" data-rt-opt="'+esc(q.id)+'" data-rt-val="'+esc(o[0])+'">'+(on?iconSVG('check',14):'')+'<span>'+esc(o[1])+'</span></button>';
      }).join('')+'</div>'+
      '<div class="rt-q-nav">'+(step>1 || !f.edit ? '<button type="button" class="btn ghost" data-rt-form-back>'+iconSVG('chevronLeft',14)+'<span>Atrás</span></button>' : '<span></span>')+
        (a[q.id]!=null ? '<button type="button" class="btn" data-rt-form-next><span>Siguiente</span>'+iconSVG('chevronRight',14)+'</button>' : '')+'</div>'+
    '</section>';
  }
  return '<section class="card rt-q">'+
    '<div class="rt-q-top"><span class="sub">Tu compromiso</span></div>'+
    '<h2>Así será tu plan</h2><p class="sub">Revisa tus respuestas. Puedes cambiarlas cuando quieras: tus próximos retos se recalculan y tu historial se mantiene.</p>'+
    '<div class="rt-sum">'+RT_QUESTIONS.map(function(q, i){
      return '<button type="button" class="rt-sum-row" data-rt-form-goto="'+(i+1)+'"><span class="sub">'+esc(q.q)+'</span><b>'+esc(rtAnswerLabel(q.id, a[q.id]))+'</b></button>';
    }).join('')+'</div>'+
    '<div class="rt-q-nav"><button type="button" class="btn ghost" data-rt-form-back>'+iconSVG('chevronLeft',14)+'<span>Atrás</span></button>'+
    '<button type="button" class="btn primary rt-cta" data-rt-create>'+iconSVG('sparkles',14)+'<span>'+(f.edit ? 'GUARDAR Y RECALCULAR MI PLAN' : 'CREAR MI PLAN DE TRANSFORMACIÓN')+'</span></button></div>'+
  '</section>';
}
function wireRtForm(){
  var f = state.rtForm; if(!f) return;
  $all('[data-rt-opt]').forEach(function(b){ b.addEventListener('click', function(){
    var q = b.getAttribute('data-rt-opt'), v = b.getAttribute('data-rt-val');
    f.a[q] = /^\d+$/.test(v) ? parseInt(v,10) : v;
    renderRetosTab();
    setTimeout(function(){ if(state.rtForm===f && f.step<=RT_QUESTIONS.length && RT_QUESTIONS[f.step-1].id===q){ f.step++; renderRetosTab(); } }, 220);
  }); });
  var nx = $('[data-rt-form-next]'); if(nx) nx.addEventListener('click', function(){ f.step++; renderRetosTab(); });
  var bk = $('[data-rt-form-back]'); if(bk) bk.addEventListener('click', function(){ f.step = Math.max(0, f.step-1); renderRetosTab(); });
  var cc = $('[data-rt-form-cancel]'); if(cc) cc.addEventListener('click', function(){ state.rtForm = null; renderRetosTab(); });
  $all('[data-rt-form-goto]').forEach(function(b){ b.addEventListener('click', function(){ f.step = parseInt(b.getAttribute('data-rt-form-goto'),10); renderRetosTab(); }); });
  var cr = $('[data-rt-create]'); if(cr) cr.addEventListener('click', function(){
    var ok = RT_QUESTIONS.every(function(q){ return f.a[q.id]!=null; });
    if(!ok){ for(var qi=0; qi<RT_QUESTIONS.length; qi++){ if(f.a[RT_QUESTIONS[qi].id]==null){ f.step = qi+1; break; } } renderRetosTab(); return; }
    rtCreatePlan(Object.assign({}, f.a));
  });
}
function rtExpEarned(){ return expEntries().reduce(function(s, x){ return s + ((x.action==="reto_diario"||x.action==="reto_semanal"||x.action==="reto_mensual") && String(x.source||"").indexOf(":rp_")>0 && expValid(x) ? (+x.amount||0) : 0); }, 0); }
function rtHeroHTML(){
  var day = rtPlanDay(), st = rtStageFor(day), all = rtList();
  var ok = all.filter(function(r){ return r.status==="cumplido"; }).length;
  var pend = all.filter(function(r){ return r.status==="aceptado" || r.status==="propuesto"; }).length;
  var s = rtStats(14);
  return '<section class="card rt-hero">'+
    '<div class="rt-hero-top"><div><span class="rt-hero-k">Etapa '+st.n+' · '+esc(st.title)+'</span>'+
      '<h2>Día '+day+' de '+RT_PLAN_DAYS+'</h2><p class="sub">'+esc(st.goal)+'</p></div>'+
      '<span class="rt-hero-ring" style="--p:'+(day/RT_PLAN_DAYS*100).toFixed(1)+'"><b>'+Math.round(day/RT_PLAN_DAYS*100)+'%</b></span></div>'+
    '<div class="rt-hero-stages">'+RT_STAGES.map(function(x){ var pct = clamp((day-x.from+1)/(x.to-x.from+1)*100, 0, 100); return '<span class="'+(x.n===st.n?'is-on':'')+'"><i style="width:'+pct+'%"></i></span>'; }).join('')+'</div>'+
    '<div class="rt-hero-stats">'+
      '<div><b>'+ok+'</b><span>Cumplidos</span></div>'+
      '<div><b>'+pend+'</b><span>Pendientes</span></div>'+
      '<div><b>'+(s.rate==null ? '—' : Math.round(s.rate*100)+'%')+'</b><span>Cumplimiento 14 días</span></div>'+
      '<div><b>'+expFmt(rtExpEarned())+'</b><span>EXP de retos</span></div>'+
    '</div></section>';
}
function rtTabsHTML(){
  var v = state.rtView || "hoy";
  return '<div class="text-tabs rt-tabs">'+[["hoy","Hoy"],["historial","Cumplidos y no cumplidos"],["compromiso","Mi compromiso"]].map(function(t){
    return '<button type="button" class="text-tab'+(v===t[0]?' active':'')+'" data-rt-view="'+t[0]+'">'+t[1]+'</button>'; }).join('')+'</div>';
}
function rtHoyHTML(){
  var t = todayISO(), wk = expIsoWeek(t), mk = t.slice(0,7), list = rtList(), ad = rtAdaptation();
  var vis = function(r){ return r.status!=="descartado"; };
  var hoy = list.filter(function(r){ return r.mod==="dia" && (r.date===t || (r.status==="aceptado" && r.deadline>=t)) && vis(r); });
  var cur = function(r){ return r.status==="propuesto" || r.status==="aceptado" || r.deadline>=t; };
  var sem = list.filter(function(r){ return r.mod==="semana" && vis(r) && cur(r); });
  var mes = list.filter(function(r){ return r.mod==="mes" && vis(r) && cur(r); });
  var html = '';
  if(state.rtJustCreated){
    html += '<section class="card rt-ready">'+iconSVG('sparkles',18)+'<div><h3>Tu plan está listo</h3><p class="sub">Cada semana recibirás: '+
      rtPlanSummary().map(function(x){ return (x.dia ? x.dia+' '+(x.dia===1?'reto':'retos')+' de '+RT_CATS[x.cat].label.toLowerCase() : '')+(x.semana ? (x.dia?' y ':'')+'1 semanal de '+RT_CATS[x.cat].label.toLowerCase() : ''); }).join(' · ')+
      '. Te llegan a Notificaciones: acéptalos para empezar.</p></div><button type="button" class="post-util-btn" data-rt-ready-close aria-label="Cerrar">'+iconSVG('close',14)+'</button></section>';
  }
  if(ad.recovery) html += '<section class="card rt-recovery">'+iconSVG('heart',18)+'<div><h3>Volvamos al ritmo, paso a paso</h3><p class="sub">Últimamente te costó cumplir algunos retos, así que esta semana te propongo menos y más sencillos. Cuando recuperes la constancia, el plan vuelve a subir.</p></div></section>';
  html += '<section class="card"><div class="rt-sec-h"><h2>Retos de hoy</h2><span class="sub">'+esc(fmtDateLong(t))+'</span></div>'+
    (hoy.length ? '<div class="rt-grid">'+hoy.map(function(r){ return rtCardHTML(r); }).join('')+'</div>' :
      '<p class="sub rt-empty">Hoy es día de descanso en tu plan. Si te apetece, adelanta tu reto semanal.</p>')+'</section>';
  if(sem.length || mes.length) html += '<section class="card"><div class="rt-sec-h"><h2>Retos de la semana y del mes</h2></div><div class="rt-grid">'+sem.concat(mes).map(function(r){ return rtCardHTML(r); }).join('')+'</div></section>';
  /* Próximos desafíos */
  var next = [];
  for(var i=1;i<=3;i++){
    var d = addDaysISO(t, i), m = rtDailyMix(d, ad.recovery);
    var parts = Object.keys(m).filter(function(k){ return m[k]; }).map(function(k){ return '<span class="rt-chip" style="--rt-c:'+RT_CATS[k].color+'">'+iconSVG(RT_CATS[k].icon,12)+m[k]+' '+esc(RT_CATS[k].label)+'</span>'; });
    next.push('<div class="rt-next-row"><b>'+esc(i===1 ? 'Mañana' : fmtDateLong(d))+'</b><div class="rt-chips">'+(parts.length ? parts.join('') : '<span class="sub">Descanso</span>')+'</div></div>');
  }
  var monday = addDaysISO(t, 7-rtWeekday(t));
  html += '<section class="card"><div class="rt-sec-h"><h2>Próximos desafíos</h2></div>'+next.join('')+
    '<p class="sub" style="margin:10px 0 0;">El '+esc(fmtDateLong(monday))+' llegan tus nuevos retos semanales.'+(rtPlanDay()<rtStageFor(rtPlanDay()).to ? ' La etapa '+Math.min(3,rtStageFor(rtPlanDay()).n+1)+' empieza el día '+(rtStageFor(rtPlanDay()).to+1)+'.' : '')+'</p></section>';
  return html;
}
function rtHistorialHTML(){
  var f = state.rtHistFilter || "todos";
  var closed = rtList().filter(function(r){ return r.status==="cumplido" || r.status==="no_cumplido" || r.status==="caducado"; })
    .sort(function(a,b){ return String(b.closedAt||b.date).localeCompare(String(a.closedAt||a.date)); });
  var byCat = {}; closed.forEach(function(r){ var c = byCat[r.cat] = byCat[r.cat] || {ok:0, n:0}; if(r.status!=="caducado"){ c.n++; if(r.status==="cumplido") c.ok++; } });
  var list = closed.filter(function(r){ return f==="todos" || (f==="cumplidos" ? r.status==="cumplido" : r.status!=="cumplido"); });
  var nOk = closed.filter(function(r){ return r.status==="cumplido"; }).length;
  return '<section class="card"><div class="rt-sec-h"><h2>Tu constancia por categoría</h2></div>'+
    (Object.keys(byCat).length ? '<div class="rt-catbars">'+Object.keys(RT_CATS).filter(function(k){ return byCat[k] && byCat[k].n; }).map(function(k){
      var c = byCat[k], pct = Math.round(c.ok/c.n*100);
      return '<div class="rt-catbar" style="--rt-c:'+RT_CATS[k].color+'"><span class="rt-cat">'+iconSVG(RT_CATS[k].icon,13)+'<span>'+esc(RT_CATS[k].label)+'</span></span>'+
        '<span class="exp-bar sm"><i style="width:'+pct+'%;background:var(--rt-c)"></i></span><span class="sub">'+c.ok+' de '+c.n+' · '+pct+'%</span></div>';
    }).join('')+'</div>' : '<p class="sub rt-empty">Cuando cierres tus primeros retos verás aquí en qué eres más constante.</p>')+'</section>'+
  '<section class="card"><div class="rt-sec-h"><h2>Historial</h2><div class="rt-filter">'+[["todos","Todos"],["cumplidos","Cumplidos ("+nOk+")"],["no","No cumplidos ("+(closed.length-nOk)+")"]].map(function(x){
    return '<button type="button" class="chip-btn'+(f===x[0]?' active':'')+'" data-rt-hist="'+x[0]+'">'+x[1]+'</button>'; }).join('')+'</div></div>'+
    (list.length ? '<div class="rt-grid">'+list.slice(0,60).map(function(r){ return rtCardHTML(r, {compact:true}); }).join('')+'</div>' : '<p class="sub rt-empty">Todavía no hay retos aquí.</p>')+'</section>';
}
function rtCompromisoHTML(){
  var c = state.retoCompromiso, a = c.answers || {};
  return '<section class="card"><div class="rt-sec-h"><h2>Mi compromiso</h2><button type="button" class="btn" data-rt-edit>'+iconSVG('edit',13)+'<span>Cambiar mi compromiso</span></button></div>'+
    '<p class="sub">Empezaste tu plan el '+esc(fmtDateLong(c.startDate))+'.'+(c.history && c.history.length ? ' Lo has ajustado '+c.history.length+' '+(c.history.length===1?'vez':'veces')+'.' : '')+' Si lo cambias, tus próximos retos se recalculan y tu historial no se toca.</p>'+
    '<div class="rt-sum">'+RT_QUESTIONS.map(function(q){ return '<div class="rt-sum-row"><span class="sub">'+esc(q.q)+'</span><b>'+esc(rtAnswerLabel(q.id, a[q.id]))+'</b></div>'; }).join('')+'</div></section>'+
  '<section class="card"><div class="rt-sec-h"><h2>Tu semana tipo</h2></div><div class="rt-catbars">'+rtPlanSummary().map(function(x){
    return '<div class="rt-catbar" style="--rt-c:'+RT_CATS[x.cat].color+'"><span class="rt-cat">'+iconSVG(RT_CATS[x.cat].icon,13)+'<span>'+esc(RT_CATS[x.cat].label)+'</span></span><span class="sub">'+
      (x.dia ? x.dia+' '+(x.dia===1?'reto diario':'retos diarios') : '')+(x.semana ? (x.dia?' + ':'')+'1 semanal' : '')+'</span></div>';
  }).join('')+'</div><p class="sub" style="margin-top:10px;">Además, un reto mensual. La dificultad sube con cada etapa y con tu cumplimiento: si cumples con regularidad, el plan te propone más; si te cuesta, baja la carga para que recuperes la constancia.</p></section>';
}
function rtHeadHTML(){
  var streak = state.gamProfile ? (state.gamProfile.streakDaily.current||0) : 0;
  return '<div class="card icp-greeting-card">'+
    '<div class="row between" style="align-items:flex-start;gap:14px;">'+
      '<div><h1 class="icp-greeting-title">Hola, '+esc(profileDisplayName())+'</h1>'+
        '<p class="sub" style="margin:6px 0 0;">'+(state.retoCompromiso ? 'Tus retos de hoy te esperan.' : 'Convierte tus intenciones en acciones diarias.')+'</p></div>'+
      '<span class="icp-streak-pill">'+iconSVG('flame',14)+'<span>'+tvDaysLabel(streak)+' de racha</span></span>'+
    '</div>'+(state.retoCompromiso && !state.rtForm ? rtTabsHTML() : '')+
  '</div>';
}
function renderRetosTab(){
  var elapsedR = state.subscribeStartedAt ? (Date.now()-state.subscribeStartedAt) : 0;
  if(!gamLoaded() || !state.retoCompromisoLoaded || !state.retosPlanLoaded){
    $("#main").innerHTML = sectionTitleHTML("Retos","Tu plan personal de retos para 300 días") + loadingOrStuckCard("Retos", elapsedR<=10000);
    var rbR = $('#retry-db-load'); if(rbR) rbR.addEventListener('click', function(){ initDb(); });
    if(elapsedR<=10000) setTimeout(function(){ if(state.activeTab==="retos") renderRetosTab(); }, 2000);
    return;
  }
  gamEnsure300Challenge();
  if(!state.retoCompromiso && !state.rtForm) state.rtForm = {step:0, a:rtDefaultAnswers()};
  var body;
  if(state.rtForm) body = rtFormHTML();
  else {
    rtEnsure(false);
    var v = state.rtView || "hoy";
    body = rtHeroHTML() + (v==="historial" ? rtHistorialHTML() : v==="compromiso" ? rtCompromisoHTML() : rtHoyHTML());
  }
  $("#main").innerHTML = rtHeadHTML() + '<div class="rt-wrap">'+body+'</div>';
  state.rtMsg = null;
  wireRtForm();
  rtWireActions();
  $all('[data-rt-view]').forEach(function(b){ b.addEventListener('click', function(){ state.rtView = b.getAttribute('data-rt-view'); renderRetosTab(); }); });
  $all('[data-rt-hist]').forEach(function(b){ b.addEventListener('click', function(){ state.rtHistFilter = b.getAttribute('data-rt-hist'); renderRetosTab(); }); });
  var ed = $('[data-rt-edit]'); if(ed) ed.addEventListener('click', function(){ state.rtForm = {step:1, a:Object.assign({}, state.retoCompromiso.answers), edit:true}; renderRetosTab(); window.scrollTo(0,0); });
  var rc = $('[data-rt-ready-close]'); if(rc) rc.addEventListener('click', function(){ state.rtJustCreated = false; renderRetosTab(); });
}

/* ---- Mi progreso ---- */
function gamLevelUpOverlayHTML(){
  return '';   /* La subida de nivel ahora se muestra en cualquier pantalla (expShowLevelUp). */
  if(!state.gamLevelUpPending) return '';
  var lu = state.gamLevelUpPending;
  return '<div class="gam-levelup-overlay" id="gam-levelup-overlay">'+
    '<div class="gam-levelup-card">'+iconSVG('trophy',40)+'<h2>¡Subiste de nivel!</h2>'+
    '<p class="gam-levelup-name">Nivel '+lu.level+' · '+esc(lu.name)+'</p>'+
    '<button type="button" class="btn primary" id="gam-levelup-close">Seguir avanzando</button></div></div>';
}
function wireGamLevelUpOverlay(){
  var btn = $('#gam-levelup-close');
  if(btn) btn.addEventListener('click', function(){ state.gamLevelUpPending = null; renderAll(); });
}
function gamStreakCardHTML(label, icon, s){
  return '<div class="gam-streak-card">'+iconSVG(icon,18)+'<div><span class="n">'+s.current+'</span><span class="l">'+label+'</span></div><div class="gam-streak-best">Mejor: '+s.best+'</div></div>';
}
function gamChallengeSummaryRowHTML(c){
  var prog = gamChallengeProgress(c);
  var pct = c.goalValue ? clamp(Math.round(prog/c.goalValue*100),0,100) : 0;
  return '<div class="list-item" style="cursor:default;">'+
    '<span style="flex:1;min-width:0;"><span style="display:block;font-weight:700;font-size:13.5px;">'+esc(c.title)+'</span>'+
    '<span class="progress" style="margin-top:6px;"><span style="width:'+pct+'%;'+(c.status==="completado"?'background:var(--gold-500,#E0701F);':'')+'"></span></span></span>'+
    '<span class="mono" style="font-size:12px;color:var(--muted);flex:none;margin-left:10px;">'+Math.min(prog,c.goalValue)+'/'+c.goalValue+'</span>'+
  '</div>';
}
/* ---- Resumen global: el dashboard de Mi evolución — índice global (= tu avance real en el
   Camino de 31 niveles, la única fuente que no es conteo de actividad), etapa actual, comparación
   inicial-vs-actual por dimensión (fortalezas = delta positivo, áreas de atención = delta plano o
   negativo), racha, insignias recientes y la siguiente recomendación concreta. Todo reutiliza
   funciones ya existentes — nada nuevo que registrar. ---- */
function expFmt(n){ return (Math.round(+n||0)).toLocaleString("es-ES"); }
function gamResumenGlobalHTML(){
  var p = state.gamProfile;
  var total = expTotal() || p.xp || 0;
  var li = gamLevelInfo(total);
  var lv = GAM_LEVELS[li.level-1] || {}, st = EXP_STAGES[lv.stage] || EXP_STAGES.despertar;
  var week = expIsoWeek(todayISO());
  var byAll = expByDim();
  var mi = expMasteryInfo();
  var recentBadges = (p.badges||[]).slice(-4).reverse();
  var actual = caminoNivelActualNum();

  var html = '<div class="card exp-level-card" style="--exp-c:'+st.color+';">'+
    '<div class="exp-level-top">'+expEmblemSVG(li.level, 84)+
      '<div class="exp-level-txt"><span class="exp-level-k">Etapa '+esc(st.label)+' · Nivel '+li.level+' de 31</span>'+
      '<h2>'+esc(li.name)+'</h2><p class="sub">'+esc(lv.meaning||"")+'</p></div></div>'+
    '<div class="exp-bar" role="progressbar" aria-label="Avance al siguiente nivel" aria-valuemin="0" aria-valuemax="100" aria-valuenow="'+li.pct+'"><i style="width:'+li.pct+'%"></i></div>'+
    '<p class="sub exp-level-next">'+(li.next ? li.pct+' % · te faltan <b>'+expFmt(li.toNext)+' EXP</b> para el nivel '+li.next.level+' ('+esc(li.next.name)+')' : (mi.done ? 'Nivel máximo y Maestría personal completa.' : 'Nivel máximo de EXP. Completa la Maestría personal para el reconocimiento definitivo.'))+'</p>'+
    '<div class="exp-stats">'+
      '<div><b>'+expFmt(expToday())+'</b><span>EXP hoy</span></div>'+
      '<div><b>'+expFmt(expThisWeek())+'</b><span>EXP esta semana</span></div>'+
      '<div><b>'+expFmt(total)+'</b><span>EXP totales</span></div>'+
    '</div>'+
  '</div>';

  html += '<div class="card"><h2>Tus 7 dimensiones</h2><p class="sub" style="margin:4px 0 12px;">Cada dimensión tiene un máximo de EXP por semana: así ninguna actividad repetida puede inflar tu nivel. La barra muestra lo que llevas esta semana.</p>'+
    '<div class="exp-dims">'+EXP_DIMS.map(function(d){
      var cap = EXP_CATALOG.caps[d.id] || 0, use = expWeekCapUse(d.id, week);
      var pct = cap ? clamp(Math.round(use/cap*100),0,100) : 0;
      return '<div class="exp-dim" style="--exp-c:'+d.color+';">'+
        '<span class="exp-dim-ic">'+iconSVG(d.icon,15)+'</span>'+
        '<div class="exp-dim-body"><div class="exp-dim-row"><b>'+esc(d.label)+'</b><span class="mono">'+expFmt(use)+' / '+expFmt(cap)+'</span></div>'+
        '<div class="exp-bar sm"><i style="width:'+pct+'%"></i></div>'+
        '<span class="exp-dim-tot">'+expFmt(byAll[d.id]||0)+' EXP en total'+(pct>=100?' · máximo semanal alcanzado':'')+'</span></div></div>';
    }).join('')+'</div></div>';

  html += '<div class="card exp-mastery-mini"><div class="row between" style="align-items:center;gap:12px;"><div><h2 style="margin:0;">Maestría personal</h2>'+
    '<p class="sub" style="margin:4px 0 0;">El nivel 31 pide algo más que EXP: equilibrio y logros reales en todas tus dimensiones.</p></div>'+
    '<span class="exp-mastery-pct">'+mi.ok+'<small>/'+mi.total+'</small></span></div>'+
    '<div class="exp-bar" style="margin-top:10px;"><i style="width:'+mi.pct+'%"></i></div>'+
    '<button type="button" class="btn ghost" data-exp-go-ruta style="margin-top:10px;">'+iconSVG('chevronRight',14)+'<span>Ver la Ruta de maestría</span></button></div>';

  var sug = expSuggestions();
  if(sug.length){
    html += '<div class="card"><h2>Sugerencias para ti</h2><div class="stack" style="margin-top:8px;">'+sug.map(function(x){
      var d = expDim(x.dim);
      return '<div class="exp-sug" style="--exp-c:'+d.color+';"><span class="exp-dim-ic">'+iconSVG(d.icon,15)+'</span><div><b>'+esc(x.t)+'</b><p class="sub" style="margin:2px 0 0;">'+esc(x.a)+'</p></div>'+
        (x.go ? '<button type="button" class="btn ghost" data-exp-go="'+esc(x.go.replace('#',''))+'">Ir</button>' : '')+'</div>';
    }).join('')+'</div></div>';
  }

  /* Las 3 insignias más cerca de desbloquearse */
  var have = {}; (p.badges||[]).forEach(function(b){ have[b.id]=true; });
  var stats = gamStatsCached(), cand = [];
  gamBadgeCatalogFull().forEach(function(b){
    if(have[b.id] || b.secret || b.manual) return;
    var pr = gamBadgeProgress(b, stats); if(pr && pr.p<1) cand.push({b:b, p:pr.p});
  });
  cand.sort(function(a,b){ return b.p-a.p; });
  if(cand.length){
    html += '<div class="card"><h2>Insignias más cerca</h2><div class="gam-badge-grid" style="margin-top:10px;">'+
      cand.slice(0,3).map(function(c){ return gamBadgeCardHTML(c.b, false, {stats:stats}); }).join('')+'</div></div>';
  }

  var dims = [
    {label:"Valores", delta: gamSnapshotAvgDelta(state.valuesHistory, VALUES)},
    {label:"Nivel de conciencia", delta: gamSnapshotAvgDelta(state.principlesHistory, PRINCIPLES.map(function(pr){return pr.title;}))},
    {label:"Creencias", delta: gamCreenciasInteriorizacionDelta()},
    {label:"Capacidades", delta: gamCapacidadesNivelDelta()}
  ];
  var fortalezas = dims.filter(function(d){return d.delta!=null && d.delta>0;});
  var atencion = dims.filter(function(d){return d.delta!=null && d.delta<=0;});
  var sinDatos = dims.filter(function(d){return d.delta==null;});
  html += '<div class="card"><h2>Tu antes y tu ahora</h2><p class="sub" style="margin:4px 0 12px;">Compara tu primera evaluación con la más reciente en cada dimensión — necesitas al menos 2 evaluaciones guardadas para ver un cambio.</p>'+
    '<div class="section-title">Fortalezas (mejorando)</div>'+
    (fortalezas.length ? '<div class="row wrap" style="gap:8px;">'+fortalezas.map(function(d){return '<span class="pill done">'+esc(d.label)+' +'+d.delta.toFixed(1)+'</span>';}).join('')+'</div>' : '<p class="sub" style="text-align:center;">Todavía no hay suficientes evaluaciones repetidas para ver mejoras.</p>')+
    '<div class="section-title">Áreas de atención (estancadas o sin cambio)</div>'+
    (atencion.length ? '<div class="row wrap" style="gap:8px;">'+atencion.map(function(d){return '<span class="pill">'+esc(d.label)+' '+(d.delta>0?'+':'')+d.delta.toFixed(1)+'</span>';}).join('')+'</div>' : '<p class="sub" style="text-align:center;">Ninguna dimensión evaluada está estancada.</p>')+
    (sinDatos.length ? '<p class="sub" style="margin-top:10px;">Sin suficiente historial todavía: '+sinDatos.map(function(d){return esc(d.label);}).join(', ')+'.</p>' : '')+
  '</div>';

  html += '<div class="card"><div class="row between" style="align-items:center;"><h2 style="margin:0;">Últimas insignias</h2><span class="sub">'+(p.badges||[]).length+' desbloqueadas</span></div>'+
    (recentBadges.length ? '<div class="gam-badge-grid" style="margin-top:10px;">'+recentBadges.map(function(ub){
      var b = gamBadgeCatalogFull().filter(function(x){return x.id===ub.id;})[0]; if(!b) return '';
      return gamBadgeCardHTML(b, true, {at:ub.unlockedAt});
    }).join('')+'</div>' : '<p class="sub" style="text-align:center;">Todavía no desbloqueas insignias — empieza registrando tu actividad diaria.</p>')+
  '</div>';

  var nextDef = caminoNivelDef(actual);
  html += '<div class="card"><h2>Siguiente misión de tu Ruta de maestría</h2>'+
    (nextDef ? ('<p class="sub" style="margin:4px 0 12px;">Misión '+actual+': <b>'+esc(nextDef.title)+'</b> · '+esc(nextDef.destino)+'</p>'+
      '<button type="button" class="btn primary" data-gam-next-nivel="'+actual+'">'+iconSVG('chevronRight',14)+'<span>Ir a esta misión</span></button>')
    : '<p class="sub" style="font-style:italic;">Completaste las 31 misiones de la Ruta de maestría.</p>')+
  '</div>';

  /* Historial de EXP, filtrable por dimensión */
  var f = state.expHistDim || "";
  var hist = expEntries().filter(function(x){ return !f || x.dim===f; })
    .sort(function(a,b){ return String(b.at||b.date||"").localeCompare(String(a.at||a.date||"")); }).slice(0,40);
  html += '<div class="card"><div class="row between" style="align-items:center;flex-wrap:wrap;gap:8px;"><h2 style="margin:0;">Historial de EXP</h2>'+
    '<select id="exp-hist-dim" aria-label="Filtrar por dimensión"><option value="">Todas las dimensiones</option>'+
    EXP_DIMS.map(function(d){ return '<option value="'+d.id+'"'+(f===d.id?' selected':'')+'>'+esc(d.label)+'</option>'; }).join('')+'</select></div>'+
    (hist.length ? '<div class="exp-hist">'+hist.map(function(x){
      var d = expDim(x.dim), mig = x.action==="migracion";
      var tag = x.status==="review" ? '<span class="pill">En revisión</span>' : (x.status==="void" ? '<span class="pill">Anulada</span>' : '');
      return '<div class="exp-hist-row" style="--exp-c:'+d.color+';"><span class="exp-dim-ic">'+iconSVG(mig?'sparkles':d.icon,13)+'</span>'+
        '<div class="exp-hist-t"><b>'+esc(mig ? 'Saldo del sistema anterior' : (x.label||x.action))+'</b><span class="sub">'+(x.date ? esc(fmtDateLong(x.date)) : '')+(mig?'':' · '+esc(d.label))+(x.reason==="weekly_cap"?' · parcial (máximo semanal)':'')+'</span></div>'+
        tag+'<span class="exp-hist-n">+'+expFmt(x.amount)+'</span></div>';
    }).join('')+'</div>' : '<p class="sub" style="text-align:center;margin-top:10px;">Todavía no hay EXP registrada'+(f?' en esta dimensión':'')+'.</p>')+
  '</div>';
  return html;
}
function wireGamResumenGlobal(){
  var btn = $('[data-gam-next-nivel]');
  if(btn) btn.addEventListener('click', function(){ state.gamSubtab="camino"; state.caminoNivelActivo=parseInt(btn.getAttribute('data-gam-next-nivel'),10); renderEvolucion(); });
  var rb = $('[data-exp-go-ruta]');
  if(rb) rb.addEventListener('click', function(){ state.gamSubtab="camino"; renderEvolucion(); });
  var sel = $('#exp-hist-dim');
  if(sel) sel.addEventListener('change', function(){ state.expHistDim = sel.value; renderEvolucion(); });
  $all('[data-exp-go]').forEach(function(b){ b.addEventListener('click', function(){ state.activeTab = b.getAttribute('data-exp-go'); renderAll(); }); });
}
/* ---- Disciplina y hábitos: rachas, estado de hoy y tus retos — la parte "cuánta constancia
   sostienes", separada del índice global (que mide evolución real, no actividad). ---- */
function gamDisciplinaHabitosHTML(){
  var p = state.gamProfile;
  var acceptedChallenges = state.gamChallenges.filter(function(c){return c.status==="activo" && c.catalogId!=="reto_300";});
  var achievedChallenges = state.gamChallenges.filter(function(c){return c.status==="completado";}).sort(function(a,b){return (b.completedAt||"").localeCompare(a.completedAt||"");});
  var todayIsRest = (p.restDays||[]).indexOf(todayISO())>=0;
  var todayActive = gamDidActivityOn(todayISO());

  var html = '<div class="gam-streak-row">'+
    gamStreakCardHTML("Racha diaria","flame",p.streakDaily)+
    gamStreakCardHTML("Semanas activas","calendar",p.streakWeekly)+
    gamStreakCardHTML("Meses activos","sparkles",p.streakMonthly)+
  '</div>';

  html += '<div class="card"><div class="row between" style="align-items:center;">'+
    '<p class="sub" style="margin:0;">'+(todayActive?"Ya registraste actividad hoy — tu racha sigue viva.":(todayIsRest?"Hoy está marcado como descanso programado: tu racha no se rompe.":"Todavía no registras actividad hoy."))+'</p>'+
    (!todayActive && !todayIsRest ? '<button type="button" class="btn ghost" id="gam-mark-rest">Marcar hoy como descanso</button>' : '')+
  '</div></div>';

  html += '<div class="card"><div class="row between" style="align-items:center;"><h2 style="margin:0;">Retos aceptados y logrados</h2>'+
    '<button type="button" class="btn ghost" id="gam-resumen-retos-go" style="font-size:12px;">Ir a Retos</button></div>'+
    '<div class="glance-group-title" style="margin-top:14px;">Aceptados · '+acceptedChallenges.length+'</div>'+
    (acceptedChallenges.length ? '<div class="stack">'+acceptedChallenges.map(gamChallengeSummaryRowHTML).join('')+'</div>' : '<p class="sub" style="text-align:center;">No tienes retos aceptados todavía.</p>')+
    '<div class="glance-group-title" style="margin-top:16px;">Logrados · '+achievedChallenges.length+'</div>'+
    (achievedChallenges.length ? '<div class="stack">'+achievedChallenges.map(gamChallengeSummaryRowHTML).join('')+'</div>' : '<p class="sub" style="text-align:center;">Todavía no completas ningún reto.</p>')+
  '</div>';
  return html;
}
function wireGamDisciplinaHabitos(){
  var btn = $('#gam-mark-rest');
  if(btn) btn.addEventListener('click', function(){
    var p = state.gamProfile;
    if((p.restDays||[]).indexOf(todayISO())===-1){ p.restDays=(p.restDays||[]).concat([todayISO()]); gamProfilePersist(); }
    renderEvolucion();
  });
  var goBtn = $('#gam-resumen-retos-go');
  if(goBtn) goBtn.addEventListener('click', function(){ state.activeTab="retos"; state.rtView="historial"; renderAll(); });
}

/* ---- Retos ---- */
function gamChallengeRowHTML(c){
  var prog = gamChallengeProgress(c);
  var pct = c.goalValue ? clamp(Math.round(prog/c.goalValue*100),0,100) : 0;
  var isCustom = c.custom;
  return '<div class="gam-challenge-card" data-gam-challenge="'+c.id+'">'+
    '<div class="row between" style="align-items:flex-start;">'+
      '<div><h2 style="margin:0 0 2px;font-size:14.5px;">'+esc(c.title)+'</h2>'+
      '<p class="sub" style="margin:0;">'+esc(c.categoryLabel||"")+' · '+({diario:"Diario",semanal:"Semanal",mensual:"Mensual",personalizado:"Personalizado","300dias":"300 días"}[c.modality]||c.modality)+' · +'+gamXpValue(c.xpKey)+' XP</p></div>'+
      (c.status==="activo" ? '<button type="button" class="post-util-btn" data-gam-dismiss="'+c.id+'" aria-label="Abandonar reto">'+iconSVG('close',13)+'</button>' : '')+
    '</div>'+
    '<div class="progress-mini" style="margin-top:6px;"><div class="progress'+(c.status==="completado"?' gold':'')+'"><span style="width:'+pct+'%;"></span></div><span class="mono" style="font-size:12px;">'+Math.min(prog,c.goalValue)+'/'+c.goalValue+'</span></div>'+
    (c.status==="completado" ? '<div class="pill done" style="margin-top:6px;">¡Completado! 🎉</div>' : (c.status==="vencido" ? '<div class="pill" style="margin-top:6px;">Venció — puedes abandonarlo o intentarlo de nuevo</div>' : ''))+
    (isCustom && c.status==="activo" ? '<div class="row" style="gap:8px;margin-top:6px;"><button type="button" class="btn ghost" data-gam-custom-dec="'+c.id+'">−1</button><button type="button" class="btn ghost" data-gam-custom-inc="'+c.id+'">+1</button></div>' : '')+
  '</div>';
}
function retosSugeridosHTML(){
  var active = state.gamChallenges.filter(function(c){return c.status==="activo";});
  var activeIds = {}; active.forEach(function(c){ if(c.catalogId) activeIds[c.catalogId]=true; });
  var catalog = gamFullCatalog().filter(function(t){
    if(activeIds[t.id]) return false;
    if(state.gamChallengeFilterCategory && t.category!==state.gamChallengeFilterCategory) return false;
    if(state.gamChallengeFilterModality && t.modality!==state.gamChallengeFilterModality) return false;
    return true;
  });

  var html = '<div class="card"><h2>Reto de 300 días</h2><p class="sub">El reto que lo contiene todo: llegar al día 300.</p>'+
    (function(){ var c300 = state.gamChallenges.filter(function(c){return c.catalogId==="reto_300";})[0]; return c300 ? gamChallengeRowHTML(c300) : ''; })()+
  '</div>';

  html += '<div class="card"><h2>Retos sugeridos</h2><div class="row wrap config-fields" style="margin-bottom:10px;">'+
    configFieldHTML("Categoría", '<select id="gam-filter-cat"><option value="">Todas</option>'+GAM_CHALLENGE_CATEGORIES.map(function(c){return '<option value="'+c.id+'"'+(state.gamChallengeFilterCategory===c.id?' selected':'')+'>'+esc(c.label)+'</option>';}).join('')+'</select>')+
    configFieldHTML("Frecuencia", '<select id="gam-filter-mod"><option value="">Todas</option><option value="diario"'+(state.gamChallengeFilterModality==="diario"?' selected':'')+'>Diario</option><option value="semanal"'+(state.gamChallengeFilterModality==="semanal"?' selected':'')+'>Semanal</option><option value="mensual"'+(state.gamChallengeFilterModality==="mensual"?' selected':'')+'>Mensual</option></select>')+
  '</div>'+
    (catalog.length ? '<div class="community-grid">'+catalog.map(function(t){
      return '<div class="gam-challenge-card">'+
        '<h2 style="margin:0 0 2px;font-size:14.5px;">'+iconSVG(t.categoryIcon,14)+' '+esc(t.title)+'</h2>'+
        '<p class="sub" style="margin:0;">'+esc(t.categoryLabel)+' · meta '+t.goalValue+' · +'+gamXpValue(t.xpKey)+' XP</p>'+
        '<button type="button" class="btn primary" style="margin-top:8px;width:100%;" data-gam-accept="'+t.id+'">'+iconSVG('plus',14)+'<span>Aceptar reto</span></button>'+
      '</div>';
    }).join('')+'</div>' : '<p class="sub" style="text-align:center;">No hay retos sugeridos con estos filtros — probá cambiarlos.</p>')+
  '</div>';
  return html;
}
/* ---- "Diseña tu propio reto": asistente de 4 pasos + resumen + panel de seguimiento del
   compromiso activo. Los retos que genera reutilizan GAM_CHALLENGE_CATEGORIES/gamMetricValue —
   nunca inventan un seguimiento paralelo al de los módulos existentes. ---- */
function retoWizardNavHTML(step){
  return '<div class="row between" style="margin-top:20px;">'+
    (step>1 ? '<button type="button" class="btn ghost" data-reto-wizard-back>'+iconSVG('chevronLeft',14)+'<span>Atrás</span></button>' : '<span></span>')+
    '<button type="button" class="btn primary" data-reto-wizard-next><span>'+(step<4?'Siguiente':'Ver resumen')+'</span>'+iconSVG('chevronRight',14)+'</button>'+
  '</div>';
}
function retoWizardStepBarHTML(step, total, label){
  var pct = Math.round(step/total*100);
  return '<p class="sub" style="margin:0 0 6px;">Paso '+step+' de '+total+' · '+esc(label)+'</p>'+
    '<div class="progress" style="margin-bottom:18px;"><span style="width:'+pct+'%;"></span></div>';
}
function retoWizardIntroHTML(){
  return '<div class="card" style="text-align:center;">'+
    '<div class="state-icon" style="margin:0 auto 12px;">'+iconSVG('flag',22)+'</div>'+
    '<h2 style="margin:0 0 8px;">Diseña tu propio reto</h2>'+
    '<p class="sub" style="margin:0 auto 18px;max-width:46ch;">Define el compromiso que quieres adquirir contigo mismo. The Value diseñará un programa adaptado a tu disponibilidad y objetivos.</p>'+
    '<button type="button" class="btn primary" data-reto-wizard-start>'+iconSVG('plus',14)+'<span>Comenzar</span></button>'+
  '</div>';
}
function retoWizardStep1HTML(draft){
  return '<div class="card">'+
    '<div class="row between" style="align-items:flex-start;"><div style="flex:1;">'+retoWizardStepBarHTML(1,4,"Crecimiento personal")+'</div>'+
    '<button type="button" class="btn ghost" data-reto-wizard-cancel style="flex:none;margin-left:10px;">Cancelar</button></div>'+
    '<h2 style="margin:0 0 4px;">¿Cuántos minutos al día quieres dedicar a tu crecimiento personal?</h2>'+
    '<p class="sub" style="margin:0 0 14px;">Incluye lecciones, reflexión, visualización, trabajo de creencias, gratitud, emociones y los demás ejercicios del programa The Value.</p>'+
    '<div class="row wrap" style="gap:8px;margin-bottom:12px;">'+
      RETO_PERSONAL_MINUTOS_OPCIONES.map(function(m){
        return '<button type="button" class="chip-btn'+(draft.crecimiento.minutos===m?' active':'')+'" data-reto-minutos="'+m+'">'+m+' min</button>';
      }).join('')+
    '</div>'+
    configFieldHTML("O escribe otra cantidad de minutos", '<input type="number" min="5" step="5" id="reto-minutos-custom" value="'+draft.crecimiento.minutos+'">')+
    retoWizardNavHTML(1)+
  '</div>';
}
function retoWizardStep2HTML(draft){
  return '<div class="card">'+retoWizardStepBarHTML(2,4,"Ejercicio físico")+
    '<h2 style="margin:0 0 4px;">¿Cuántos días a la semana quieres hacer ejercicio?</h2>'+
    '<div class="row wrap" style="gap:8px;margin:12px 0;">'+
      [1,2,3,4,5,6,7].map(function(d){
        return '<button type="button" class="chip-btn'+(draft.ejercicio.dias===d?' active':'')+'" data-reto-ejdias="'+d+'">'+d+'</button>';
      }).join('')+
    '</div>'+
    configFieldHTML("¿Cuántos minutos quieres dedicar cada día?", '<input type="number" min="5" step="5" id="reto-ej-minutos" value="'+draft.ejercicio.minutos+'">')+
    retoWizardNavHTML(2)+
  '</div>';
}
function retoWizardStep3HTML(draft){
  var activo = draft.nutricion.activo;
  return '<div class="card">'+retoWizardStepBarHTML(3,4,"Nutrición")+
    '<h2 style="margin:0 0 4px;">¿Quieres comprometerte a mejorar tu alimentación?</h2>'+
    '<div class="row" style="gap:8px;margin:12px 0;">'+
      '<button type="button" class="chip-btn'+(activo?' active':'')+'" data-reto-nut-toggle="true">Sí</button>'+
      '<button type="button" class="chip-btn'+(!activo?' active':'')+'" data-reto-nut-toggle="false">No</button>'+
    '</div>'+
    (activo ? ('<p class="sub" style="margin:0 0 8px;">Elige los objetivos que quieres trabajar:</p>'+
      RETO_PERSONAL_NUTRICION_OBJETIVOS.map(function(o){
        var checked = draft.nutricion.objetivos.indexOf(o.id)>=0;
        return '<label class="row" style="gap:8px;align-items:center;font-size:13.5px;padding:6px 0;"><input type="checkbox" data-reto-nut-obj="'+o.id+'"'+(checked?' checked':'')+'> <span>'+esc(o.label)+'</span></label>';
      }).join('')) : '')+
    retoWizardNavHTML(3)+
  '</div>';
}
function retoWizardStep4HTML(draft){
  var activo = draft.sueno.activo;
  return '<div class="card">'+retoWizardStepBarHTML(4,4,"Sueño y descanso")+
    '<h2 style="margin:0 0 4px;">¿Quieres mejorar tus hábitos de sueño?</h2>'+
    '<div class="row" style="gap:8px;margin:12px 0;">'+
      '<button type="button" class="chip-btn'+(activo?' active':'')+'" data-reto-sueno-toggle="true">Sí</button>'+
      '<button type="button" class="chip-btn'+(!activo?' active':'')+'" data-reto-sueno-toggle="false">No</button>'+
    '</div>'+
    (activo ? (
      '<div class="row wrap config-fields" style="margin-bottom:10px;">'+
        configFieldHTML("Horas de sueño objetivo", '<input type="number" min="4" max="12" step="0.5" id="reto-sueno-horas" value="'+draft.sueno.horasObjetivo+'">')+
        configFieldHTML("Horario para acostarte", '<input type="time" id="reto-sueno-dormir" value="'+esc(draft.sueno.horaDormir)+'">')+
        configFieldHTML("Horario para levantarte", '<input type="time" id="reto-sueno-despertar" value="'+esc(draft.sueno.horaDespertar)+'">')+
      '</div>'+
      '<p class="sub" style="margin:0 0 8px;">Hábitos de descanso que quieres incorporar:</p>'+
      RETO_PERSONAL_SUENO_HABITOS.map(function(h){
        var checked = draft.sueno.habitos.indexOf(h.id)>=0;
        return '<label class="row" style="gap:8px;align-items:center;font-size:13.5px;padding:6px 0;"><input type="checkbox" data-reto-sueno-habito="'+h.id+'"'+(checked?' checked':'')+'> <span>'+esc(h.label)+'</span></label>';
      }).join('')
    ) : '')+
    retoWizardNavHTML(4)+
  '</div>';
}
function retoPersonalResumenCompromisoHTML(cfg){
  var rows = [
    {icon:"brain", label:"Crecimiento personal", detail: cfg.crecimiento.minutos+" minutos al día"},
    {icon:"dumbbell", label:"Ejercicio físico", detail: cfg.ejercicio.dias+" días por semana · "+cfg.ejercicio.minutos+" min por sesión"},
    {icon:"leaf", label:"Nutrición", detail: cfg.nutricion.activo ? (cfg.nutricion.objetivos.length ? cfg.nutricion.objetivos.map(function(id){ var o=RETO_PERSONAL_NUTRICION_OBJETIVOS.filter(function(x){return x.id===id;})[0]; return o?o.label:id; }).join(", ") : "Compromiso activado") : "No incluido en tu compromiso actual"},
    {icon:"moon", label:"Sueño y descanso", detail: cfg.sueno.activo ? (cfg.sueno.horasObjetivo+"h objetivo · acostarte "+cfg.sueno.horaDormir+" · levantarte "+cfg.sueno.horaDespertar) : "No incluido en tu compromiso actual"}
  ];
  return '<div class="stack">'+rows.map(function(r){
    return '<div class="row" style="gap:10px;align-items:flex-start;padding:8px 0;border-bottom:1px solid var(--border);">'+
      '<span class="state-icon" style="flex:none;">'+iconSVG(r.icon,16)+'</span>'+
      '<div><strong style="font-size:13.5px;">'+esc(r.label)+'</strong><div class="sub" style="margin:2px 0 0;">'+esc(r.detail)+'</div></div>'+
    '</div>';
  }).join('')+'</div>';
}
function retoWizardResumenHTML(draft){
  return '<div class="card" style="text-align:center;">'+
    '<div class="state-icon" style="margin:0 auto 12px;">'+iconSVG('flag',22)+'</div>'+
    '<h2 style="margin:0 0 6px;">Tu reto. Tus reglas. Tu evolución.</h2>'+
    '<p class="sub" style="margin:0 auto 4px;max-width:46ch;">The Value ha diseñado un programa adaptado al compromiso que has decidido adquirir contigo mismo.</p>'+
  '</div>'+
  '<div class="card"><h2>Resumen de tu compromiso</h2>'+retoPersonalResumenCompromisoHTML(draft)+'</div>'+
  '<div class="card">'+
    '<button type="button" class="btn primary" data-reto-wizard-crear style="width:100%;">'+iconSVG('flag',14)+'<span>CREAR MI RETO</span></button>'+
    '<button type="button" class="btn ghost" data-reto-wizard-back style="width:100%;margin-top:8px;">'+iconSVG('chevronLeft',14)+'<span>Atrás</span></button>'+
  '</div>';
}
function gamActiveDaysInLastN(n){
  var count=0, d=todayISO();
  for(var i=0;i<n;i++){ if(gamDidActivityOn(d)) count++; d=addDaysISO(d,-1); }
  return count;
}
function retoPersonalActivoHTML(cfg){
  var ids = cfg.generatedIds||[];
  var mios = state.gamChallenges.filter(function(c){return ids.indexOf(c.id)>=0;});
  var activos = mios.filter(function(c){return c.status==="activo";});
  var completados = mios.filter(function(c){return c.status==="completado";});
  var totalConsiderado = activos.length+completados.length;
  var pct = totalConsiderado ? Math.round(completados.length/totalConsiderado*100) : 0;
  var p = state.gamProfile;
  var diasProg = Math.min(dayNumberFor(todayISO()),300);

  var html = '<div class="card" style="text-align:center;">'+
    '<div class="state-icon" style="margin:0 auto 10px;">'+iconSVG('flag',20)+'</div>'+
    '<h2 style="margin:0 0 6px;">Tu reto. Tus reglas. Tu evolución.</h2>'+
    '<p class="sub" style="margin:0;">Este es el programa que diseñaste para ti — puedes editarlo cuando quieras.</p>'+
  '</div>';

  html += '<div class="card"><h2>Tu compromiso</h2>'+retoPersonalResumenCompromisoHTML(cfg)+
    '<div class="row" style="gap:8px;margin-top:14px;">'+
      '<button type="button" class="btn ghost" data-reto-editar style="flex:1;">'+iconSVG('edit',13)+'<span>Editar mi compromiso</span></button>'+
      '<button type="button" class="btn ghost danger" data-reto-eliminar style="flex:1;">'+iconSVG('close',13)+'<span>Eliminar compromiso</span></button>'+
    '</div>'+
  '</div>';

  html += '<div class="card"><h2>Tu panel de seguimiento</h2>'+
    '<div class="stat-grid">'+
      stat(activos.length, "Retos activos de tu plan")+
      stat(completados.length, "Retos logrados de tu plan")+
      stat(pct+"%", "Cumplimiento de tu plan")+
      stat('<span class="flame">'+iconSVG('flame',14)+'</span>'+(p?p.streakDaily.current:0), "Racha diaria")+
      stat(gamActiveDaysInLastN(7)+"/7", "Activo últimos 7 días")+
      stat(gamActiveDaysInLastN(30)+"/30", "Activo últimos 30 días")+
      stat(diasProg+"/300", "Progreso del reto de 300 días")+
    '</div>'+
    '<button type="button" class="btn ghost" data-reto-ver-retos style="margin-top:12px;width:100%;">'+iconSVG('chevronRight',14)+'<span>Ver el detalle de mis retos</span></button>'+
  '</div>';
  return html;
}
function retosCustomSimpleHTML(){
  return '<div class="card"><h2>¿Prefieres algo más simple?</h2><p class="sub">Crea un reto suelto con tu propio título y meta — tú reportas tu propio avance.</p>'+
    '<div class="row wrap config-fields">'+
      configFieldHTML("Título", '<input type="text" id="gam-custom-title" placeholder="Ej. Leer 5 libros este trimestre">')+
      configFieldHTML("Meta (número)", '<input type="number" id="gam-custom-goal" min="1" value="5">')+
    '</div>'+
    '<button type="button" class="btn primary" id="gam-custom-create" style="margin-top:8px;">'+iconSVG('plus',14)+'<span>Crear reto</span></button>'+
  '</div>';
}
function retosCrearHTML(){
  var step = state.retoWizardStep, draft = state.retoWizardDraft;
  if(step>0 && draft){
    switch(step){
      case 1: return retoWizardStep1HTML(draft);
      case 2: return retoWizardStep2HTML(draft);
      case 3: return retoWizardStep3HTML(draft);
      case 4: return retoWizardStep4HTML(draft);
      default: return retoWizardResumenHTML(draft);
    }
  }
  return (state.retoPersonal ? retoPersonalActivoHTML(state.retoPersonal) : retoWizardIntroHTML()) + retosCustomSimpleHTML();
}
function wireRetoWizard(){
  var startBtn = $('[data-reto-wizard-start]');
  if(startBtn) startBtn.addEventListener('click', function(){ state.retoWizardDraft = retoPersonalDefaultDraft(); state.retoWizardStep = 1; renderRetosTab(); });
  var editBtn = $('[data-reto-editar]');
  if(editBtn) editBtn.addEventListener('click', function(){ state.retoWizardDraft = retoPersonalDefaultDraft(); state.retoWizardStep = 1; renderRetosTab(); });
  var delBtn = $('[data-reto-eliminar]');
  if(delBtn) delBtn.addEventListener('click', function(){
    armDangerButton(delBtn, "¿Eliminar? Toca de nuevo", function(){
      if(state.retoPersonal && Array.isArray(state.retoPersonal.generatedIds)) state.retoPersonal.generatedIds.forEach(function(id){ gamDismissChallengeCore(id); });
      state.retoPersonal = null;
      if(state.db) uDoc("config/retoPersonal").delete().catch(function(e){});
      renderRetosTab();
    });
  });
  var verRetosBtn = $('[data-reto-ver-retos]');
  if(verRetosBtn) verRetosBtn.addEventListener('click', function(){ state.retosSubtab="aceptados"; renderRetosTab(); });

  var draft = state.retoWizardDraft;
  if(draft){
    $all('[data-reto-minutos]').forEach(function(btn){ btn.addEventListener('click', function(){ draft.crecimiento.minutos = parseInt(btn.getAttribute('data-reto-minutos'),10); renderRetosTab(); }); });
    var minCustom = $('#reto-minutos-custom'); if(minCustom) minCustom.addEventListener('input', function(){ draft.crecimiento.minutos = Math.max(5, parseInt(minCustom.value,10)||30); });

    $all('[data-reto-ejdias]').forEach(function(btn){ btn.addEventListener('click', function(){ draft.ejercicio.dias = parseInt(btn.getAttribute('data-reto-ejdias'),10); renderRetosTab(); }); });
    var ejMin = $('#reto-ej-minutos'); if(ejMin) ejMin.addEventListener('input', function(){ draft.ejercicio.minutos = Math.max(5, parseInt(ejMin.value,10)||30); });

    $all('[data-reto-nut-toggle]').forEach(function(btn){ btn.addEventListener('click', function(){ draft.nutricion.activo = btn.getAttribute('data-reto-nut-toggle')==="true"; renderRetosTab(); }); });
    $all('[data-reto-nut-obj]').forEach(function(chk){ chk.addEventListener('change', function(){
      var id = chk.getAttribute('data-reto-nut-obj'); var idx = draft.nutricion.objetivos.indexOf(id);
      if(chk.checked && idx===-1) draft.nutricion.objetivos.push(id);
      else if(!chk.checked && idx>=0) draft.nutricion.objetivos.splice(idx,1);
    }); });

    $all('[data-reto-sueno-toggle]').forEach(function(btn){ btn.addEventListener('click', function(){ draft.sueno.activo = btn.getAttribute('data-reto-sueno-toggle')==="true"; renderRetosTab(); }); });
    var sHoras = $('#reto-sueno-horas'); if(sHoras) sHoras.addEventListener('input', function(){ draft.sueno.horasObjetivo = parseFloat(sHoras.value)||8; });
    var sDormir = $('#reto-sueno-dormir'); if(sDormir) sDormir.addEventListener('change', function(){ draft.sueno.horaDormir = sDormir.value; });
    var sDespertar = $('#reto-sueno-despertar'); if(sDespertar) sDespertar.addEventListener('change', function(){ draft.sueno.horaDespertar = sDespertar.value; });
    $all('[data-reto-sueno-habito]').forEach(function(chk){ chk.addEventListener('change', function(){
      var id = chk.getAttribute('data-reto-sueno-habito'); var idx = draft.sueno.habitos.indexOf(id);
      if(chk.checked && idx===-1) draft.sueno.habitos.push(id);
      else if(!chk.checked && idx>=0) draft.sueno.habitos.splice(idx,1);
    }); });

    var backBtn = $('[data-reto-wizard-back]');
    if(backBtn) backBtn.addEventListener('click', function(){ state.retoWizardStep = Math.max(1, state.retoWizardStep-1); renderRetosTab(); });
    var nextBtn = $('[data-reto-wizard-next]');
    if(nextBtn) nextBtn.addEventListener('click', function(){ state.retoWizardStep = Math.min(5, state.retoWizardStep+1); renderRetosTab(); });
    var crearBtn = $('[data-reto-wizard-crear]');
    if(crearBtn) crearBtn.addEventListener('click', function(){ retoPersonalGenerar(draft); });
    var cancelBtn = $('[data-reto-wizard-cancel]');
    if(cancelBtn) cancelBtn.addEventListener('click', function(){ state.retoWizardStep = 0; state.retoWizardDraft = null; renderRetosTab(); });
  }
}
function retosAceptadosHTML(){
  var active = state.gamChallenges.filter(function(c){return c.status==="activo" && c.catalogId!=="reto_300";});
  var completed = state.gamChallenges.filter(function(c){return c.status==="completado";}).sort(function(a,b){return (b.completedAt||"").localeCompare(a.completedAt||"");});
  var html = '<div class="card"><h2>Mis retos activos</h2>'+
    (active.length ? '<div class="stack">'+active.map(gamChallengeRowHTML).join('')+'</div>' : '<p class="sub" style="text-align:center;">No tienes retos activos todavía — ve a "Sugeridos" para aceptar uno.</p>')+
  '</div>';
  html += '<div class="card"><h2>Retos completados</h2>'+
    (completed.length ? '<div class="stack">'+completed.map(gamChallengeRowHTML).join('')+'</div>' : '<p class="sub" style="text-align:center;">Todavía no completas ningún reto.</p>')+
  '</div>';
  return html;
}
function gamRetosHTML(){
  switch(state.retosSubtab){
    case "crear": return retosCrearHTML();
    case "aceptados": return retosAceptadosHTML();
    default: return retosSugeridosHTML();
  }
}
function wireGamRetos(){
  var catSel=$('#gam-filter-cat'), modSel=$('#gam-filter-mod');
  if(catSel) catSel.addEventListener('change', function(){ state.gamChallengeFilterCategory=catSel.value; renderEvolucion(); });
  if(modSel) modSel.addEventListener('change', function(){ state.gamChallengeFilterModality=modSel.value; renderEvolucion(); });
  $all('[data-gam-accept]').forEach(function(btn){ btn.addEventListener('click', function(){ gamAcceptChallenge(btn.getAttribute('data-gam-accept')); }); });
  $all('[data-gam-dismiss]').forEach(function(btn){ btn.addEventListener('click', function(){ gamDismissChallenge(btn.getAttribute('data-gam-dismiss')); }); });
  $all('[data-gam-custom-inc]').forEach(function(btn){ btn.addEventListener('click', function(){ gamCustomChallengeAdvance(btn.getAttribute('data-gam-custom-inc'),1); }); });
  $all('[data-gam-custom-dec]').forEach(function(btn){ btn.addEventListener('click', function(){ gamCustomChallengeAdvance(btn.getAttribute('data-gam-custom-dec'),-1); }); });
  var createBtn = $('#gam-custom-create');
  if(createBtn) createBtn.addEventListener('click', function(){
    var title = ($('#gam-custom-title').value||"").trim();
    var goal = parseFloat($('#gam-custom-goal').value)||0;
    if(!title || goal<=0) return;
    gamAddCustomChallenge(title, goal);
  });
  wireRetoWizard();
}

/* ---- Logros ---- */
function wireGamLogros(){
  $all('[data-gam-admin-grant]').forEach(function(btn){
    btn.addEventListener('click', function(){ gamAdminGrantBadge(btn.getAttribute('data-gam-admin-grant')); });
  });
}

/* ---- Clasificación ---- */
function gamClasificacionHTML(){
  var scope = state.gamLeaderboardScope||"historico";
  var rows = gamLeaderboardRows(scope);
  var uid = myUid();
  var optIn = gamRankingOptIn();
  if(!optIn){
    return '<div class="card" style="text-align:center;">'+
      '<div class="state-icon" style="margin:0 auto 12px;">'+iconSVG('trophy',22)+'</div>'+
      '<h2 style="margin:0 0 8px;">La clasificación es opcional</h2>'+
      '<p class="sub" style="margin:0 auto 16px;max-width:48ch;">Tu evolución es personal: no compites con nadie. Si te motiva ver tu nivel junto al de otras personas que también lo eligieron, puedes activarla y desactivarla cuando quieras.</p>'+
      '<label class="row" style="gap:8px;justify-content:center;align-items:center;font-size:13.5px;"><input type="checkbox" id="gam-lb-optin"> Mostrar mi nivel en la clasificación</label>'+
    '</div>';
  }
  var html = '<div class="card"><div class="row wrap" style="gap:8px;">'+
    '<button type="button" class="tab-btn'+(scope==="historico"?" active":"")+'" data-gam-lb-scope="historico">Histórico</button>'+
    '<button type="button" class="tab-btn'+(scope==="amigos"?" active":"")+'" data-gam-lb-scope="amigos">Amigos</button>'+
  '</div>'+
  '<label class="row" style="gap:8px;margin-top:10px;align-items:center;font-size:13px;color:var(--muted);"><input type="checkbox" id="gam-lb-optin" checked> Mostrar mi nivel en la clasificación (solo la ven quienes también la activaron)</label>'+
  '</div>';
  html += '<div class="card">'+
    (rows.length ? '<div class="stack">'+rows.map(function(r,i){
      var d = communityDisplayFor(r.uid);
      var isMe = r.uid===uid;
      return '<div class="row between'+(isMe?' gam-lb-me':'')+'" style="padding:8px 0;border-bottom:1px solid var(--border);align-items:center;">'+
        '<div class="row" style="gap:10px;align-items:center;"><span class="mono" style="width:24px;text-align:right;">'+(i+1)+'.</span>'+
        (d.avatarUrl?('<img class="avatar sm" src="'+d.avatarUrl+'" alt="">'):'<span class="avatar sm"></span>')+
        '<div><b>'+esc(d.name||"Alguien")+'</b>'+(isMe?' <span class="sub" style="font-size:11px;">(tú)</span>':'')+'<div class="sub" style="margin:0;font-size:11.5px;">Nv. '+r.level+' · '+esc(r.levelName)+'</div></div></div>'+
        '<div class="row" style="gap:14px;font-size:12.5px;color:var(--muted);"><span class="mono">'+expFmt(r.xp)+' EXP</span><span>'+iconSVG('flame',12)+' '+r.streak+'</span><span>'+iconSVG('trophy',12)+' '+r.badgeCount+'</span></div>'+
      '</div>';
    }).join('')+'</div>' : '<p class="sub" style="text-align:center;">Todavía no hay nadie visible en esta clasificación.</p>')+
  '</div>';
  return html;
}
function wireGamClasificacion(){
  $all('[data-gam-lb-scope]').forEach(function(btn){
    btn.addEventListener('click', function(){ state.gamLeaderboardScope = btn.getAttribute('data-gam-lb-scope'); renderEvolucion(); });
  });
  var optChk = $('#gam-lb-optin');
  if(optChk) optChk.addEventListener('change', function(){
    state.settings.prefs.gamLeaderboardOptIn = optChk.checked;
    saveSettingsSection("prefs", state.settings.prefs);
    gamSyncPublicProfile();
    renderEvolucion();
  });
}

/* ====================================================================
   Panel de administración de gamificación (dentro de Configuración,
   solo visible para state.me.isOwner) — permite ajustar niveles,
   valores de XP, e insignias/retos EXTRA sin tocar código.
   ==================================================================== */
var GAM_ADMIN_TABS = [
  {id:"niveles", label:"Niveles"},
  {id:"xp", label:"Valores de EXP"},
  {id:"insignias", label:"Insignias extra"},
  {id:"retos", label:"Retos extra"}
];
function gamConfigPersist(){
  if(!state.db) return;
  state.db.doc("config/gamificationConfig").set(state.gamConfig||{}).catch(function(e){ console.error("gamificationConfig write failed",e); });
}
function gamAdminHTML(){
  if(!state.gamConfigLoaded){
    return '<div class="card"><div class="state-panel"><span class="spinner"></span><p class="sub" style="margin:0;">Cargando configuración de gamificación…</p></div></div>';
  }
  var cfg = state.gamConfig||{};
  var html = '<div class="card"><p class="sub">Desde aquí ajustas los niveles, los valores de experiencia y agregas insignias o retos adicionales al catálogo de "Mi evolución" — sin tocar código. Los cambios se aplican a toda la Comunidad.</p>'+
    '<div class="row wrap" style="gap:8px;margin-top:8px;">'+GAM_ADMIN_TABS.map(function(t){
      return '<button type="button" class="tab-btn'+(t.id===state.gamAdminTab?' active':'')+'" data-gam-admin-tab="'+t.id+'">'+esc(t.label)+'</button>';
    }).join('')+'</div></div>';

  if(state.gamAdminTab==="xp"){
    var ov = cfg.expValues || {};
    html += '<div class="card"><h2>EXP por acción</h2><p class="sub">Valores de la matriz de EXP. Si cambias uno, se aplica a partir de ahora; lo ya concedido no cambia. Los techos semanales por dimensión siguen aplicándose.</p>'+
      EXP_DIMS.map(function(d){
        var acts = Object.keys(EXP_CATALOG.actions).filter(function(k){ var a = EXP_CATALOG.actions[k]; return a.dim===d.id && !a.byRef; });
        if(!acts.length) return '';
        return '<h3 style="margin:14px 0 6px;">'+esc(d.label)+' <span class="sub" style="font-weight:400;">· techo semanal '+EXP_CATALOG.caps[d.id]+' EXP</span></h3><div class="row wrap config-fields">'+
          acts.map(function(k){
            var a = EXP_CATALOG.actions[k], v = (typeof ov[k]==="number") ? ov[k] : a.exp;
            return configFieldHTML(a.label, '<input type="number" min="0" max="5000" step="5" value="'+v+'" data-gam-xp-input="'+k+'">');
          }).join('')+'</div>';
      }).join('')+
    '<button type="button" class="btn primary" id="gam-admin-save-xp" style="margin-top:10px;">Guardar valores de EXP</button></div>'+
    (TV_API.active ? '<div class="card"><h2>Transacciones en revisión</h2><p class="sub">Cuando alguien registra más de 40 acciones del mismo día en una hora, quedan en revisión y no suman hasta que las valides.</p><div id="gam-admin-review"><p class="sub">Cargando…</p></div></div>' : '');
  } else if(state.gamAdminTab==="niveles"){
    var levels = gamLevelsList();
    html += '<div class="card"><h2>Niveles</h2><p class="sub">Puedes cambiar los nombres. Los EXP de cada nivel siguen la curva fija del sistema (el nivel 31 exige además la Maestría personal).</p><div class="stack">'+levels.map(function(l,i){
      return '<div class="row wrap config-fields" style="align-items:flex-end;">'+
        configFieldHTML("Nivel "+l.level+" — nombre", '<input type="text" value="'+esc(l.name)+'" data-gam-level-name="'+i+'">')+
        configFieldHTML("EXP acumulados", '<input type="number" value="'+l.xp+'" disabled>')+
      '</div>';
    }).join('')+'</div><button type="button" class="btn primary" id="gam-admin-save-levels" style="margin-top:10px;">Guardar nombres</button></div>';
  } else if(state.gamAdminTab==="insignias"){
    var extraB = (cfg.extraBadges||[]);
    html += '<div class="card"><h2>Insignias extra</h2>'+
      (extraB.length ? '<div class="stack">'+extraB.map(function(b){
        return '<div class="row between" style="padding:6px 0;border-bottom:1px solid var(--border);"><span>'+iconSVG(b.icon||'trophy',16)+' <b>'+esc(b.label)+'</b> — '+esc(b.desc||"")+' ('+esc(b.category||"")+', '+esc(b.rarity||"bronce")+')</span><button type="button" class="post-util-btn" data-gam-admin-delbadge="'+b.id+'">'+iconSVG('trash',13)+'</button></div>';
      }).join('')+'</div>' : '<p class="sub">Todavía no agregaste insignias extra.</p>')+
      '<p class="sub" style="margin-top:10px;">Nota: las insignias extra se otorgan a mano desde la pestaña "Logros" (botón "Otorgar"), ya que su condición de desbloqueo no se define aquí.</p>'+
      '<div class="row wrap config-fields" style="margin-top:8px;">'+
        configFieldHTML("Nombre", '<input type="text" id="gam-newbadge-label" placeholder="Ej. Mentor de la comunidad">')+
        configFieldHTML("Descripción", '<input type="text" id="gam-newbadge-desc" placeholder="¿Por qué se otorga?">')+
        configFieldHTML("Categoría", '<input type="text" id="gam-newbadge-cat" placeholder="Ej. Especial" value="Especial">')+
        configFieldHTML("Rareza", '<select id="gam-newbadge-rarity"><option value="bronce">Bronce</option><option value="plata">Plata</option><option value="oro">Oro</option><option value="platino">Platino</option></select>')+
      '</div><button type="button" class="btn primary" id="gam-admin-add-badge" style="margin-top:8px;">Agregar insignia</button></div>';
  } else {
    var extraC = (cfg.extraChallenges||[]);
    html += '<div class="card"><h2>Retos extra del catálogo</h2>'+
      (extraC.length ? '<div class="stack">'+extraC.map(function(c){
        return '<div class="row between" style="padding:6px 0;border-bottom:1px solid var(--border);"><span><b>'+esc(c.title)+'</b> — '+esc(c.categoryLabel||"")+' · '+esc(c.modality||"")+' · meta '+c.goalValue+'</span><button type="button" class="post-util-btn" data-gam-admin-delchallenge="'+c.id+'">'+iconSVG('trash',13)+'</button></div>';
      }).join('')+'</div>' : '<p class="sub">Todavía no agregaste retos extra.</p>')+
      '<div class="row wrap config-fields" style="margin-top:8px;">'+
        configFieldHTML("Título", '<input type="text" id="gam-newchal-title" placeholder="Ej. Lee 10 páginas hoy">')+
        configFieldHTML("Categoría", '<select id="gam-newchal-cat">'+GAM_CHALLENGE_CATEGORIES.map(function(c){return '<option value="'+c.id+'">'+esc(c.label)+'</option>';}).join('')+'</select>')+
        configFieldHTML("Frecuencia", '<select id="gam-newchal-mod"><option value="diario">Diario</option><option value="semanal">Semanal</option><option value="mensual">Mensual</option></select>')+
        configFieldHTML("Meta", '<input type="number" id="gam-newchal-goal" min="1" value="1">')+
      '</div><button type="button" class="btn primary" id="gam-admin-add-challenge" style="margin-top:8px;">Agregar reto</button></div>';
  }
  return html;
}
function wireGamAdmin(){
  $all('[data-gam-admin-tab]').forEach(function(btn){
    btn.addEventListener('click', function(){ state.gamAdminTab = btn.getAttribute('data-gam-admin-tab'); renderConfig(); });
  });
  var saveXp = $('#gam-admin-save-xp');
  if(saveXp) saveXp.addEventListener('click', function(){
    var vals = {};
    $all('[data-gam-xp-input]').forEach(function(inp){ vals[inp.getAttribute('data-gam-xp-input')] = parseFloat(inp.value)||0; });
    state.gamConfig = Object.assign({}, state.gamConfig, {expValues: vals});
    gamConfigPersist();
    renderConfig();
  });
  var rev = $('#gam-admin-review');
  if(rev && TV_API.active) tvApiFetch("admin/exp/review").then(function(res){
    var it = (res && res.items) || [];
    rev.innerHTML = it.length ? '<div class="stack">'+it.map(function(x){
      return '<div class="row between" style="padding:6px 0;border-bottom:1px solid var(--border);gap:8px;"><span><b>'+esc(x.email||x.user_id)+'</b> · '+esc(x.label||x.action)+' · '+esc(x.day)+' · '+(+x.exp)+' EXP</span>'+
        '<span class="row" style="gap:6px;"><button type="button" class="btn sm" data-exp-rev="'+x.id+'" data-st="valid">Validar</button><button type="button" class="btn sm ghost" data-exp-rev="'+x.id+'" data-st="void">Anular</button></span></div>';
    }).join('')+'</div>' : '<p class="sub">No hay nada en revisión.</p>';
    $all('[data-exp-rev]').forEach(function(b){ b.addEventListener('click', function(){
      tvApiFetch("admin/exp/resolve", {body:{id:+b.getAttribute('data-exp-rev'), status:b.getAttribute('data-st')}}).then(function(){ renderConfig(); }, function(e){ tvToast(e.message||"No se pudo guardar", "error"); });
    }); });
  }, function(){ rev.innerHTML = '<p class="sub">No se pudo cargar.</p>'; });
  var saveLevels = $('#gam-admin-save-levels');
  if(saveLevels) saveLevels.addEventListener('click', function(){
    var base = gamLevelsList();
    var updated = base.map(function(l,i){
      var nameInp = $('[data-gam-level-name="'+i+'"]'); var xpInp = $('[data-gam-level-xp="'+i+'"]');
      return {level:l.level, name: nameInp?(nameInp.value||l.name):l.name};
    });
    state.gamConfig = Object.assign({}, state.gamConfig, {levels: updated});
    gamConfigPersist();
    renderConfig();
  });
  var addBadge = $('#gam-admin-add-badge');
  if(addBadge) addBadge.addEventListener('click', function(){
    var label = ($('#gam-newbadge-label').value||"").trim(); if(!label) return;
    var b = { id:"extra_"+Date.now(), label:label, desc:($('#gam-newbadge-desc').value||"").trim(),
      category:($('#gam-newbadge-cat').value||"Especial").trim(), rarity:$('#gam-newbadge-rarity').value, icon:"trophy", secret:false };
    var extra = (state.gamConfig && state.gamConfig.extraBadges) || [];
    state.gamConfig = Object.assign({}, state.gamConfig, {extraBadges: extra.concat([b])});
    gamConfigPersist();
    renderConfig();
  });
  $all('[data-gam-admin-delbadge]').forEach(function(btn){
    btn.addEventListener('click', function(){
      var id = btn.getAttribute('data-gam-admin-delbadge');
      var extra = ((state.gamConfig && state.gamConfig.extraBadges)||[]).filter(function(b){return b.id!==id;});
      state.gamConfig = Object.assign({}, state.gamConfig, {extraBadges: extra});
      gamConfigPersist();
      renderConfig();
    });
  });
  var addChal = $('#gam-admin-add-challenge');
  if(addChal) addChal.addEventListener('click', function(){
    var title = ($('#gam-newchal-title').value||"").trim(); if(!title) return;
    var catSel = $('#gam-newchal-cat'), modSel = $('#gam-newchal-mod');
    var catMeta = GAM_CHALLENGE_CATEGORIES.filter(function(c){return c.id===catSel.value;})[0];
    var mod = modSel.value;
    var c = { id:"extra_"+Date.now(), category:catSel.value, categoryLabel:catMeta?catMeta.label:catSel.value, categoryIcon:catMeta?catMeta.icon:"flag",
      modality:mod, title:title, goalValue: parseFloat($('#gam-newchal-goal').value)||1,
      xpKey: mod==="diario"?"reto_diario":(mod==="semanal"?"reto_semanal":"reto_mensual") };
    var extra = (state.gamConfig && state.gamConfig.extraChallenges) || [];
    state.gamConfig = Object.assign({}, state.gamConfig, {extraChallenges: extra.concat([c])});
    gamConfigPersist();
    renderConfig();
  });
  $all('[data-gam-admin-delchallenge]').forEach(function(btn){
    btn.addEventListener('click', function(){
      var id = btn.getAttribute('data-gam-admin-delchallenge');
      var extra = ((state.gamConfig && state.gamConfig.extraChallenges)||[]).filter(function(c){return c.id!==id;});
      state.gamConfig = Object.assign({}, state.gamConfig, {extraChallenges: extra});
      gamConfigPersist();
      renderConfig();
    });
  });
}


var COMUNIDAD_SUBTAB_TITLE = {
  muro: ["Comunidad", "Comparte tu camino, apoya a otros y celebra cada avance — juntos."],
  retos: ["Retos colectivos", "Súmate a un reto, reporta tu avance y celebra cuando lo completes."],
  grupos: ["Grupos y círculos", "Espacios más pequeños para crecer con quienes comparten tu enfoque."],
  mensajes: ["Mensajes", "Conversaciones privadas con otros miembros de la comunidad."],
  cerca: ["Cerca de ti", "Descubre qué miembros viven en tu zona. Solo se muestra una zona aproximada, nunca una dirección."],
  perfil: ["Mi perfil de comunidad", "Tu presencia pública dentro de la comunidad de The Value."]
};
/* Galería de banners ilustrados para el encabezado de "Mi perfil de comunidad" — alternan
   solos vía CSS (ver sectionGalleryFade en style.css), sin fotografía de stock. */
var COMMUNITY_PROFILE_BANNERS = [
  "dev/Assets/Comunidad/banner-conexion.svg",
  "dev/Assets/Comunidad/banner-crecimiento.svg",
  "dev/Assets/Comunidad/banner-logros.svg",
  "dev/Assets/Comunidad/banner-pertenencia.svg"
];
function sectionGalleryHeadHTML(title, subtitle, banners){
  var meta = SECTION_HEAD_META[title] || {kicker:"Sección", glyph:"sparkles"};
  var slides = banners.map(function(src){ return '<span class="section-head-gallery-slide" style="background-image:url(\''+src+'\');"></span>'; }).join('');
  return '<div class="card section-head-card section-head-card-gallery">'+
    '<span class="section-head-gallery">'+slides+'</span>'+
    '<span class="section-head-kicker">'+iconSVG(meta.glyph,13)+'<span>'+meta.kicker+'</span></span>'+
    '<h2>'+title+'</h2>'+(subtitle?'<p class="sub">'+subtitle+'</p>':'')+
    '<span class="section-head-glyph" aria-hidden="true">'+iconSVG(meta.glyph,72)+'</span>'+
    '</div>';
}
function comunidadSectionHeadHTML(meta){
  if(meta[0]==="Mi perfil de comunidad") return sectionGalleryHeadHTML(meta[0], meta[1], COMMUNITY_PROFILE_BANNERS);
  return sectionTitleHTML(meta[0], meta[1]);
}
/* Mi foto en Comunidad: la de Configuración › Mi perfil. Se sube al servidor (auth/profile, avatar)
   para que los demás también la vean; se sincroniza al guardarla y al entrar en Comunidad. */
function tvMyAvatar(){ return (state.settings && state.settings.profile && state.settings.profile.photoDataUrl) || state.me.avatarUrl || ""; }
function tvSyncAvatar(force){
  if(typeof TV_API==="undefined" || !TV_API.active || !TV_API.token || !TV_API.user) return;
  var want = (state.settings && state.settings.profile && state.settings.profile.photoDataUrl) || "";
  if(!force && (!state.settingsLoaded || tvSyncAvatar.done || want===(TV_API.user.avatarUrl||""))) return;
  tvSyncAvatar.done = true;
  tvApiFetch("auth/profile", {body:{avatar:want}}).then(function(j){ if(j && j.user) tvApiSetUser(j.user); }, function(e){ console.warn("avatar sync failed", e); });
}
function renderComunidad(){
  tvSyncAvatar(false);
  var elapsed = state.subscribeStartedAt ? (Date.now()-state.subscribeStartedAt) : 0;
  var meta = COMUNIDAD_SUBTAB_TITLE[state.communitySubtab] || COMUNIDAD_SUBTAB_TITLE.muro;
  if(!state.userApiLoaded || !communityCoreLoaded()){
    $("#main").innerHTML = comunidadSectionHeadHTML(meta) + loadingOrStuckCard(meta[0], elapsed<=10000);
    var rb = $('#retry-db-load'); if(rb) rb.addEventListener('click', function(){ initDb(); });
    // Sigue revisando cada 2s aunque ya hayamos mostrado el mensaje de "no se pudo
    // cargar" — initDb()/subscribeAll() reintentan solos en segundo plano (ver
    // subscribeAll), así que esta pantalla debe reaccionar sola en cuanto lleguen los
    // datos, sin que la persona tenga que encontrar y tocar "Reintentar conexión".
    setTimeout(function(){ if(state.activeTab==="comunidad" && !communityCoreLoaded()) renderComunidad(); }, 2000);
    return;
  }
  var head = comunidadSectionHeadHTML(meta);
  var noIdentityBanner = (!state.me.id) ? ('<div class="reminder-banner">'+iconSVG('info',18)+'<div class="t">Estás viendo la Comunidad sin una identidad propia en este enlace — puedes leer, pero para publicar, reaccionar o seguir a alguien necesitas acceso como colaborador sobre este Reto.</div></div>') : "";
  var content;
  switch(state.communitySubtab){
    case "retos": content = communityRetosHTML(); break;
    case "grupos": content = communityGruposHTML(); break;
    case "mensajes": content = communityMensajesHTML(); break;
    case "cerca": content = communityCercaHTML(); break;
    case "perfil": content = communityPerfilHTML(); break;
    default: content = communityMuroHTML();
  }
  $("#main").innerHTML = head + noIdentityBanner + '<div class="config-shell">' + comunidadNavHTML() + '<div class="config-body">'+content+'</div></div>' +
    (state.me.id ? ('<button type="button" class="community-fab" id="community-fab" aria-label="Nueva publicación">'+iconSVG('plus',24)+'</button>') : "");
  wireComunidadNav();
  switch(state.communitySubtab){
    case "retos": wireCommunityRetos(); break;
    case "grupos": wireCommunityGrupos(); break;
    case "mensajes": wireCommunityMensajes(); break;
    case "cerca": wireCommunityCerca(); break;
    case "perfil": wireCommunityPerfil(); break;
    default: wireCommunityMuro();
  }
  var fab = $("#community-fab");
  if(fab) fab.addEventListener('click', function(){
    state.communitySubtab = "muro"; state.communityComposerOpen = true; renderComunidad();
    setTimeout(function(){ var ta=$('#community-post-text'); if(ta) ta.focus(); }, 50);
  });
}
function comunidadNavHTML(){
  return '<nav class="config-nav">'+COMMUNITY_SUBTABS.map(function(s){
    return '<button type="button" class="config-nav-btn'+(s.id===state.communitySubtab?' active':'')+'" data-comunidad-sec="'+s.id+'">'+iconSVG(COMMUNITY_SUBTAB_ICON[s.id],16)+'<span>'+s.label+'</span></button>';
  }).join('')+'</nav>';
}
function wireComunidadNav(){
  $all('[data-comunidad-sec]').forEach(function(btn){
    btn.addEventListener('click', function(){
      state.communitySubtab = btn.getAttribute('data-comunidad-sec');
      state.communityActiveGroupId = null; state.communityActiveConvUid = null; state.communityViewProfileUid = null;
      renderComunidad();
    });
  });
}

/* ---- Comunidad › Cerca de ti ----
   Mapa de miembros por zona (nunca por dirección): el servidor guarda solo el centro de una
   celda de unos 10 km (users/zone) y devuelve los miembros que han elegido aparecer (users/nearby).
   El mapa es propio (teselas de OpenStreetMap), con zoom limitado para que no se vea más
   detalle que la zona. */
var TV_NEAR_MAXZ = 10, TV_NEAR_MINZ = 2, TV_NEAR_RADII = [10, 25, 50, 100, 0];
function tvNearKm(a, b){
  var R = 6371, r = Math.PI/180, dLa = (b.lat-a.lat)*r, dLo = (b.lng-a.lng)*r;
  var h = Math.sin(dLa/2)*Math.sin(dLa/2) + Math.cos(a.lat*r)*Math.cos(b.lat*r)*Math.sin(dLo/2)*Math.sin(dLo/2);
  return 2*R*Math.asin(Math.min(1, Math.sqrt(h)));
}
function tvNearLoad(force){
  var N = state.near = state.near || {loaded:false, loading:false, members:[], mine:null, radius:50, err:""};
  if(N.loading || (N.loaded && !force)) return;
  if(typeof TV_API==="undefined" || !TV_API.active){ N.loaded = true; N.err = "local"; return; }
  N.loading = true;
  tvApiFetch("users/nearby").then(function(j){
    N.members = j.members || []; N.mine = j.mine || null; N.loaded = true; N.loading = false; N.err = "";
    if(state.activeTab==="comunidad" && state.communitySubtab==="cerca") renderComunidad();
  }, function(e){ N.loading = false; N.loaded = true; N.err = (e && e.message) || "No se pudo cargar el mapa.";
    if(state.activeTab==="comunidad" && state.communitySubtab==="cerca") renderComunidad(); });
}
function tvNearSetZone(lat, lng){
  var N = state.near;
  N.busy = true; renderComunidad();
  return tvApiFetch("users/zone", {body:{lat:lat, lng:lng}}).then(function(j){
    N.mine = j.zone; N.busy = false; N.picking = false; N.view = {lat:j.zone.lat, lng:j.zone.lng, z:9};
    if(typeof tvToast==="function") tvToast("Ya apareces en el mapa por tu zona aproximada.", "ok");
    renderComunidad();
  }, function(e){ N.busy = false; if(typeof tvToast==="function") tvToast((e && e.message) || "No se pudo guardar tu zona."); renderComunidad(); });
}
function tvNearList(){
  var N = state.near || {}; if(!N.mine) return [];
  return (N.members||[]).map(function(m){ return {m:m, km:tvNearKm(N.mine, m)}; })
    .filter(function(x){ return !N.radius || x.km<=N.radius; })
    .sort(function(a, b){ return a.km-b.km; });
}
function communityCercaHTML(){
  tvNearLoad(false);
  var N = state.near;
  if(!N.loaded) return '<section class="card"><p class="sub">Cargando el mapa…</p></section>';
  if(N.err==="local") return '<section class="card"><h3>Cerca de ti</h3><p class="sub">El mapa de miembros necesita la app conectada al servidor.</p></section>';
  var h = '<section class="card near-intro"><div class="near-intro-t"><h3>Miembros cerca de ti</h3>'+
    '<p class="sub">Solo se muestra una <b>zona aproximada de unos 10 km</b>, nunca tu dirección. Apareces en el mapa solo si tú lo eliges, y puedes dejar de aparecer cuando quieras.</p></div>'+
    '<div class="near-actions">'+
      (N.mine
        ? '<span class="near-on">'+iconSVG('check',14)+'<span>Apareces en el mapa</span></span><button type="button" class="btn ghost" data-near="pick">Cambiar mi zona</button><button type="button" class="btn ghost danger" data-near="off">Dejar de aparecer</button>'
        : '<button type="button" class="btn primary" data-near="geo"'+(N.busy?' disabled':'')+'>'+iconSVG('globe',14)+'<span>Usar mi ubicación</span></button><button type="button" class="btn" data-near="pick">Elegir mi zona en el mapa</button>')+
    '</div>'+(N.err ? '<p class="near-err">'+esc(N.err)+'</p>' : '')+
    (N.picking ? '<p class="near-pick">'+iconSVG('info',14)+'<span>Toca en el mapa la zona donde vives. Solo se guarda una zona aproximada.</span> <button type="button" class="fz-link" data-near="pickcancel">Cancelar</button></p>' : '')+
  '</section>';
  h += '<section class="card near-mapcard"><div class="near-map'+(N.picking?' is-picking':'')+'" id="near-map" role="application" aria-label="Mapa de miembros por zona">'+
      '<div class="near-tiles"></div><div class="near-marks"></div>'+
      '<div class="near-zoom"><button type="button" data-near-z="1" aria-label="Acercar">'+iconSVG('plus',18)+'</button><button type="button" data-near-z="-1" aria-label="Alejar">'+iconSVG('minus',18)+'</button></div>'+
      '<span class="near-attr">© <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">OpenStreetMap</a></span>'+
      '<div class="near-pop" hidden></div>'+
    '</div></section>';
  if(N.mine){
    var list = tvNearList();
    h += '<section class="card near-listcard"><div class="row between" style="gap:10px;flex-wrap:wrap;align-items:center;"><h3 style="margin:0;">Cerca de tu zona</h3><div class="near-radii">'+
      TV_NEAR_RADII.map(function(r){ var on = (N.radius||0)===r; return '<button type="button" class="community-order-btn'+(on?' active':'')+'" data-near-r="'+r+'">'+(r ? r+' km' : 'Todos')+'</button>'; }).join('')+'</div></div>'+
      (list.length ? '<ul class="near-list">'+list.map(function(x){ var m = x.m;
        return '<li><button type="button" class="near-item" data-view-profile="'+esc(m.id)+'">'+
          (m.avatarUrl ? '<img class="avatar" src="'+esc(m.avatarUrl)+'" alt="">' : '<span class="avatar near-ini" style="background:'+esc(m.color||'#8E6AD6')+'">'+esc(String(m.name||"?").charAt(0).toUpperCase())+'</span>')+
          '<span class="near-item-t"><b>'+esc(m.name||"Miembro")+'</b><small>'+(x.km<5 ? 'En tu zona' : 'A unos '+(x.km<20 ? Math.round(x.km) : Math.round(x.km/5)*5)+' km')+'</small></span>'+iconSVG('chevronRight',15)+'</button></li>';
      }).join('')+'</ul>' : '<p class="sub">Todavía no hay miembros en este radio. Prueba con un radio mayor.</p>')+
    '</section>';
  }
  return h;
}
/* Mapa propio de teselas (proyección Web Mercator). */
function tvNearMap(){
  var el = document.getElementById('near-map'); if(!el) return;
  var N = state.near, T = 256;
  var v = N.view || (N.view = N.mine ? {lat:N.mine.lat, lng:N.mine.lng, z:9} : {lat:40.2, lng:-3.7, z:5});
  var tiles = el.querySelector('.near-tiles'), marks = el.querySelector('.near-marks'), pop = el.querySelector('.near-pop');
  function wx(lng, z){ return (lng+180)/360*T*Math.pow(2, z); }
  function wy(lat, z){ var s = Math.sin(lat*Math.PI/180); return (0.5 - Math.log((1+s)/(1-s))/(4*Math.PI))*T*Math.pow(2, z); }
  function lngOf(x, z){ return x/(T*Math.pow(2, z))*360-180; }
  function latOf(y, z){ var n = Math.PI - 2*Math.PI*y/(T*Math.pow(2, z)); return 180/Math.PI*Math.atan(0.5*(Math.exp(n)-Math.exp(-n))); }
  function paint(){
    var W = el.clientWidth, H = el.clientHeight, z = v.z, cx = wx(v.lng, z), cy = wy(v.lat, z), n = Math.pow(2, z);
    var x0 = cx - W/2, y0 = cy - H/2, html = '';
    for(var ty = Math.floor(y0/T); ty <= Math.floor((y0+H)/T); ty++){
      if(ty<0 || ty>=n) continue;
      for(var tx = Math.floor(x0/T); tx <= Math.floor((x0+W)/T); tx++){
        var wxT = ((tx % n)+n) % n;
        html += '<img src="https://tile.openstreetmap.org/'+z+'/'+wxT+'/'+ty+'.png" alt="" draggable="false" style="left:'+Math.round(tx*T-x0)+'px;top:'+Math.round(ty*T-y0)+'px;">';
      }
    }
    tiles.innerHTML = html;
    /* Agrupa miembros por zona: un círculo por celda con el número de personas. */
    var cells = {};
    (N.members||[]).forEach(function(m){ var k = m.lat.toFixed(2)+','+m.lng.toFixed(2); (cells[k] = cells[k] || {lat:m.lat, lng:m.lng, ms:[]}).ms.push(m); });
    var r = Math.max(14, Math.min(70, 10000/(40075000*Math.cos(v.lat*Math.PI/180)/(T*n))/2));   // ~5 km de radio en píxeles
    var mh = '';
    Object.keys(cells).forEach(function(k){ var c = cells[k], px = wx(c.lng, z)-x0, py = wy(c.lat, z)-y0;
      if(px<-80 || py<-80 || px>W+80 || py>H+80) return;
      mh += '<button type="button" class="near-zone" data-near-cell="'+k+'" style="left:'+Math.round(px)+'px;top:'+Math.round(py)+'px;width:'+Math.round(r*2)+'px;height:'+Math.round(r*2)+'px;" aria-label="'+c.ms.length+' miembros en esta zona"><b>'+c.ms.length+'</b></button>';
    });
    if(N.mine){ var mx = wx(N.mine.lng, z)-x0, my = wy(N.mine.lat, z)-y0;
      mh += '<span class="near-zone is-me" style="left:'+Math.round(mx)+'px;top:'+Math.round(my)+'px;width:'+Math.round(r*2)+'px;height:'+Math.round(r*2)+'px;"><b>Tú</b></span>'; }
    marks.innerHTML = mh;
    el.querySelector('[data-near-z="1"]').disabled = z>=TV_NEAR_MAXZ;
    el.querySelector('[data-near-z="-1"]').disabled = z<=TV_NEAR_MINZ;
    marks.querySelectorAll('[data-near-cell]').forEach(function(b){ b.addEventListener('click', function(e){ e.stopPropagation();
      var c = cells[b.getAttribute('data-near-cell')];
      pop.hidden = false; pop.style.left = b.style.left; pop.style.top = b.style.top;
      pop.innerHTML = '<b>'+c.ms.length+(c.ms.length===1?' miembro':' miembros')+' en esta zona</b>'+c.ms.slice(0, 8).map(function(m){ return '<button type="button" class="near-pop-m" data-view-profile="'+esc(m.id)+'">'+esc(m.name||"Miembro")+'</button>'; }).join('')+(c.ms.length>8?'<small>y '+(c.ms.length-8)+' más</small>':'');
      pop.querySelectorAll('[data-view-profile]').forEach(function(x){ x.addEventListener('click', function(){ state.communityViewProfileUid = x.getAttribute('data-view-profile'); state.communitySubtab = "perfil"; renderComunidad(); }); });
    }); });
  }
  function zoomBy(d, ax, ay){
    var nz = Math.max(TV_NEAR_MINZ, Math.min(TV_NEAR_MAXZ, v.z+d)); if(nz===v.z) return;
    var W = el.clientWidth, H = el.clientHeight;
    if(ax===undefined){ ax = W/2; ay = H/2; }
    var px = wx(v.lng, v.z)-W/2+ax, py = wy(v.lat, v.z)-H/2+ay, la = latOf(py, v.z), lo = lngOf(px, v.z);
    var ncx = wx(lo, nz)-ax+W/2, ncy = wy(la, nz)-ay+H/2;
    v.z = nz; v.lng = lngOf(ncx, nz); v.lat = Math.max(-80, Math.min(80, latOf(ncy, nz)));
    pop.hidden = true; paint();
  }
  el.querySelectorAll('[data-near-z]').forEach(function(b){ b.addEventListener('click', function(e){ e.stopPropagation(); zoomBy(+b.getAttribute('data-near-z')); }); });
  el.addEventListener('wheel', function(e){ e.preventDefault(); var rc = el.getBoundingClientRect(); var now = Date.now(); if(now-(el._wt||0)<250) return; el._wt = now; zoomBy(e.deltaY<0 ? 1 : -1, e.clientX-rc.left, e.clientY-rc.top); }, {passive:false});
  var drag = null;
  el.addEventListener('pointerdown', function(e){ if(e.target.closest('button,a,.near-pop')) return; drag = {x:e.clientX, y:e.clientY, cx:wx(v.lng, v.z), cy:wy(v.lat, v.z), moved:false}; try{ el.setPointerCapture(e.pointerId); }catch(x){} });
  el.addEventListener('pointermove', function(e){ if(!drag) return; var dx = e.clientX-drag.x, dy = e.clientY-drag.y; if(Math.abs(dx)+Math.abs(dy)>4) drag.moved = true; if(!drag.moved) return;
    v.lng = lngOf(drag.cx-dx, v.z); v.lat = Math.max(-80, Math.min(80, latOf(drag.cy-dy, v.z))); pop.hidden = true; paint(); });
  el.addEventListener('pointerup', function(e){ var d = drag; drag = null; if(!d || d.moved) return;
    if(N.picking){ var rc = el.getBoundingClientRect(), W = el.clientWidth, H = el.clientHeight;
      var px = wx(v.lng, v.z)-W/2+(e.clientX-rc.left), py = wy(v.lat, v.z)-H/2+(e.clientY-rc.top);
      tvNearSetZone(latOf(py, v.z), lngOf(px, v.z)); return; }
    pop.hidden = true; });
  el.addEventListener('dblclick', function(e){ var rc = el.getBoundingClientRect(); zoomBy(1, e.clientX-rc.left, e.clientY-rc.top); });
  paint();
  if(window.ResizeObserver){ var ro = new ResizeObserver(function(){ if(!document.body.contains(el)){ ro.disconnect(); return; } paint(); }); ro.observe(el); }
}
function wireCommunityCerca(){
  var N = state.near; if(!N || !N.loaded) return;
  $all('[data-near]').forEach(function(b){ b.addEventListener('click', function(){
    var a = b.getAttribute('data-near');
    if(a==="geo"){
      if(!navigator.geolocation){ N.err = "Tu navegador no permite usar la ubicación. Elige tu zona en el mapa."; renderComunidad(); return; }
      N.busy = true; N.err = ""; renderComunidad();
      navigator.geolocation.getCurrentPosition(function(p){ tvNearSetZone(p.coords.latitude, p.coords.longitude); },
        function(){ N.busy = false; N.err = "No se pudo obtener tu ubicación. Puedes elegir tu zona tocando en el mapa."; N.picking = true; renderComunidad(); },
        {enableHighAccuracy:false, timeout:12000, maximumAge:600000});
    } else if(a==="pick"){ N.picking = true; N.err = ""; renderComunidad(); }
    else if(a==="pickcancel"){ N.picking = false; renderComunidad(); }
    else if(a==="off"){
      tvApiFetch("users/zone", {body:{off:true}}).then(function(){ N.mine = null; if(typeof tvToast==="function") tvToast("Ya no apareces en el mapa.", "ok"); renderComunidad(); },
        function(){ if(typeof tvToast==="function") tvToast("No se pudo guardar. Inténtalo de nuevo."); });
    }
  }); });
  $all('[data-near-r]').forEach(function(b){ b.addEventListener('click', function(){ N.radius = +b.getAttribute('data-near-r'); renderComunidad(); }); });
  $all('.near-list [data-view-profile]').forEach(function(x){ x.addEventListener('click', function(){ state.communityViewProfileUid = x.getAttribute('data-view-profile'); state.communitySubtab = "perfil"; renderComunidad(); }); });
  tvNearMap();
}

