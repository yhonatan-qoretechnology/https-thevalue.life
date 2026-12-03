/* =====================================================================
   26 nov · Parte 3: Nivel de conciencia en Tareas diarias
   Antes la tarjeta llevaba al curso del ICP. Ahora tiene su práctica diaria, hecha con las
   12 dimensiones de las lecciones del ICP (TV_PROGRAMAS.conciencia): una dimensión por semana,
   una idea y una práctica de sus conceptos, una pregunta de sus tareas y cuánta conciencia
   viviste hoy. Con registro, compromiso por dimensión, autoevaluación y resultados.
   Datos: config/concienciaDiario {logs:[{date,p,c,q,t,prac,v}], prog:{actual}, comp:{p:{t,at}}, evals:[{date,at,s:{p:v}}]}
   ===================================================================== */
var CD_TABS = [{id:"inicio", label:"Inicio"}, {id:"descripcion", label:"Descripción"}, {id:"hoy", label:"Tareas diarias"}, {id:"registro", label:"Registro"}, {id:"evaluacion", label:"Evaluación"}, {id:"resultados", label:"Resultados"}];
var CD_V_LBL = ["Nada","Poco","A medias","Bastante","Totalmente"];
var CD_ETIQ = {"EVIDENCIA CONSOLIDADA":"Con evidencia", "HIPÓTESIS / MODELO DE DESARROLLO":"Hipótesis", "MODELO ORIGINAL THE VALUE":"Modelo de The Value"};
function cdProg(){ return (typeof TV_PROGRAMAS!=="undefined" && TV_PROGRAMAS.conciencia) ? TV_PROGRAMAS.conciencia : {pilares:[]}; }
function cdPil(n){ return cdProg().pilares.filter(function(p){ return p.n===+n; })[0] || null; }
function cdMem(){
  var m = state.concienciaDiario = state.concienciaDiario || {};
  if(!Array.isArray(m.logs)) m.logs = [];
  if(!Array.isArray(m.evals)) m.evals = [];
  if(!m.comp || typeof m.comp!=="object") m.comp = {};
  if(!m.prog || typeof m.prog!=="object") m.prog = {actual:1};
  if(!cdPil(m.prog.actual)) m.prog.actual = 1;
  return m;
}
function cdPersist(){
  var m = cdMem(); m.updatedAt = nowISO(); state.concienciaDiarioLocalAt = Date.now();
  if(state.db) uDoc("config/concienciaDiario").set(JSON.parse(JSON.stringify(m))).catch(function(e){ console.error("concienciaDiario write failed", e); });
}
var cdPersistSoon = (function(){ var d = debounce(cdPersist, 450); return function(){ state.concienciaDiarioLocalAt = Date.now(); d(); }; })();
function cdView(){ var v = diarioModuleView(); if(v!=="comunidad" && CD_TABS.every(function(t){ return t.id!==v; })) v = "inicio"; return v; }
function cdTodayLog(){ var hoy = fzToday(); return cdMem().logs.filter(function(l){ return l.date===hoy; })[0] || null; }
/* Lo que toca hoy: concepto y pregunta van rotando con cada registro de esa dimensión */
function cdToday(){
  var m = cdMem(), p = cdPil(m.prog.actual), log = cdTodayLog();
  if(log && cdPil(log.p)) p = cdPil(log.p);
  var done = m.logs.filter(function(l){ return l.p===p.n && (!log || l!==log); }).length;
  var qs = []; (p.tareas||[]).forEach(function(t, i){ if(t.tipo!=="Compromiso de evolución") qs.push(i); });
  var c = log ? log.c : done % Math.max(1, (p.conceptos||[]).length), q = log ? log.q : qs[done % Math.max(1, qs.length)];
  return {p:p, c:c, q:q, log:log, n:done + (log ? 1 : 0)};
}
function cdStats(){
  var m = cdMem(), days = {}, byP = {}, hoy = fzToday();
  m.logs.forEach(function(l){ days[l.date] = 1; var o = byP[l.p] = byP[l.p] || {n:0, v:[]}; o.n++; if(l.v) o.v.push(l.v); });
  var streak = 0; for(var d = hoy; days[d] || (d===hoy && !streak && days[addDaysISO(hoy, -1)]); d = addDaysISO(d, -1)){ if(days[d]) streak++; else if(d!==hoy) break; if(streak>400) break; }
  var last7 = m.logs.filter(function(l){ return l.v && fzDaysAgo(l.date, hoy)<7; }).map(function(l){ return l.v; });
  return {days:Object.keys(days).length, streak:streak, dims:Object.keys(byP).length, byP:byP, avg7:last7.length ? last7.reduce(function(s, x){ return s+x; }, 0)/last7.length : null};
}
function cdTabLabel(id){ var t = CD_TABS.filter(function(x){ return x.id===id; })[0]; return t ? t.label : ""; }
function cdHeadHTML(view){
  var where = view==="inicio" || view==="comunidad" ? '' : ' · '+esc(cdTabLabel(view));
  return '<div class="card icp-greeting-card">'+
    '<div class="row between" style="align-items:flex-start;gap:14px;">'+
      '<div><h1 class="icp-greeting-title">Hola, '+esc(profileDisplayName())+'</h1><p class="sub fz-where" style="margin:6px 0 0;">Estás en <b>Nivel de conciencia</b>'+where+'</p></div>'+
      '<div class="row" style="gap:8px;align-items:center;flex:none;">'+
        '<button type="button" class="icp-head-cta-info icp-comunidad-btn" data-diario-module-tab="comunidad" aria-label="Comunidad" title="Comunidad">'+iconSVG('users',14)+'</button>'+
        '<span class="icp-streak-pill">'+iconSVG('flame',14)+'<span>'+tvDaysLabel(diarioStreakDays())+' de racha</span></span></div>'+
    '</div>'+
    '<div class="text-tabs val-tabs fz-tabs" style="padding:0;margin-top:18px;" role="tablist" aria-label="Nivel de conciencia">'+CD_TABS.map(function(t){
      return '<button type="button" class="text-tab'+(view===t.id?' active':'')+'" data-diario-module-tab="'+t.id+'" role="tab" aria-selected="'+(view===t.id)+'">'+esc(t.label)+'</button>'; }).join('')+'</div>'+
  '</div>';
}
function cdScaleHTML(cur, act){
  return '<div class="cd-scale" role="radiogroup">'+CD_V_LBL.map(function(l, i){ var v = i+1, on = cur===v;
    return '<button type="button" class="cd-sc'+(on ? ' is-on' : '')+'" role="radio" aria-checked="'+on+'" data-cd="'+act+':'+v+'"><b>'+v+'</b><span>'+esc(l)+'</span></button>'; }).join('')+'</div>';
}
function cdDimRingHTML(n, size){
  var tot = cdProg().pilares.length || 12, segs = '';
  for(var i=1; i<=tot; i++){ var a0 = (i-1)/tot*360 - 90 + 2, a1 = i/tot*360 - 90 - 2, r = 42, c = 50;
    var x0 = c + r*Math.cos(a0*Math.PI/180), y0 = c + r*Math.sin(a0*Math.PI/180), x1 = c + r*Math.cos(a1*Math.PI/180), y1 = c + r*Math.sin(a1*Math.PI/180);
    var st = cdStats().byP[i] ? 'is-done' : '', cur = i===n ? ' is-cur' : '';
    segs += '<path d="M'+x0.toFixed(2)+' '+y0.toFixed(2)+' A'+r+' '+r+' 0 0 1 '+x1.toFixed(2)+' '+y1.toFixed(2)+'" class="cd-seg '+st+cur+'" style="--k:'+i+'"/>'; }
  return '<svg class="tv-chart cd-ring" data-chart-key="cd_ring" viewBox="0 0 100 100" width="'+(size||120)+'" height="'+(size||120)+'" aria-hidden="true">'+segs+'</svg>';
}

/* -- Inicio -- */
function cdInicioHTML(){
  var T = cdToday(), S = cdStats(), m = cdMem(), p = T.p, tot = cdProg().pilares.length;
  return '<section class="card cd-hero"><div class="cd-hero-ring">'+cdDimRingHTML(p.n, 132)+'<div class="cd-hero-n"><b>'+p.n+'</b><span>de '+tot+'</span></div></div>'+
      '<div class="cd-hero-txt"><span class="tvmx-kick">'+iconSVG('shield', 14)+'<span>Dimensión de esta semana</span></span><h2>'+esc(p.titulo)+'</h2><p>'+esc(p.intro)+'</p>'+
      '<div class="tvmx-row"><button type="button" class="btn primary" data-diario-module-tab="hoy">'+iconSVG(T.log ? 'check' : 'play', 15)+'<span>'+(T.log ? 'Ver la tarea de hoy' : 'Hacer la tarea de hoy')+'</span></button>'+
      '<button type="button" class="btn ghost" data-cd="dims:0">Cambiar de dimensión</button></div></div></section>'+
    (state.cdDims ? cdDimsPickHTML() : '')+
    '<div class="cd-kpis">'+[[S.days, 'días practicados', 'calendar'], [S.streak, S.streak===1 ? 'día seguido' : 'días seguidos', 'flame'], [S.dims+'/'+tot, 'dimensiones trabajadas', 'layers'], [S.avg7==null ? '—' : tvNum(S.avg7, 1), 'conciencia vivida (7 días, de 1 a 5)', 'eye']].map(function(k, i){
      return '<div class="card cd-kpi" style="--j:'+i+'"><span class="cd-kpi-ic">'+iconSVG(k[2], 16)+'</span><b class="tv-kpi-value">'+k[0]+'</b><span>'+esc(k[1])+'</span></div>'; }).join('')+'</div>'+
    '<section class="card cd-how"><h3>Cómo funciona</h3><ol class="tvmx-steps">'+[["calendar","Una dimensión por semana","Son las 12 dimensiones de las lecciones de Nivel de conciencia. Tú eliges el orden."],["sparkles","5 minutos al día","Una idea, una práctica y una pregunta. Y cuánta conciencia viviste hoy."],["chart","Ves tu evolución","Tu registro, tu autoevaluación cada mes y tus resultados por dimensión."]].map(function(s, i){
      return '<li style="--j:'+i+'"><span class="tvmx-step-ic">'+iconSVG(s[0], 18)+'</span><b>'+s[1]+'</b><span>'+s[2]+'</span></li>'; }).join('')+'</ol>'+
      '<button type="button" class="fz-link" data-cd="icp:0">Ver las lecciones completas en el ICP '+iconSVG('chevronRight', 13)+'</button></section>';
}
function cdDimsPickHTML(){
  var m = cdMem(), S = cdStats();
  return '<section class="card cd-dims"><h3>Elige la dimensión que quieres trabajar</h3><p class="sub">Lo ideal es una por semana, pero tú decides el orden.</p><div class="cd-dim-grid">'+cdProg().pilares.map(function(p){
    var on = p.n===m.prog.actual, st = S.byP[p.n];
    return '<button type="button" class="cd-dim'+(on ? ' is-on' : '')+'" data-cd="set:'+p.n+'" aria-pressed="'+on+'"><span class="cd-dim-n">'+p.n+'</span><b>'+esc(p.titulo)+'</b><small>'+(st ? st.n+' '+(st.n===1 ? 'día' : 'días') : 'Sin empezar')+'</small></button>'; }).join('')+'</div></section>';
}

/* -- Tareas diarias -- */
function cdHoyHTML(){
  var T = cdToday(), p = T.p, co = (p.conceptos||[])[T.c] || {}, ta = (p.tareas||[])[T.q] || {}, log = T.log, m = cdMem(), ck = state.cdCk || {};
  var editing = !log || ck.edit, comp = (p.tareas||[]).filter(function(t){ return t.tipo==="Compromiso de evolución"; })[0], myComp = m.comp[p.n];
  if(editing && log && !ck.init){ ck = state.cdCk = {edit:true, init:true, t:log.t || '', prac:!!log.prac, v:log.v || null}; }
  var h = '<section class="card cd-day"><header class="cd-day-h"><div><span class="fz-stepk">Dimensión '+p.n+' de '+cdProg().pilares.length+' · día '+Math.max(1, T.n)+'</span><h3>'+esc(p.titulo)+'</h3></div>'+
    '<button type="button" class="btn ghost" data-cd="dims:0">'+iconSVG('layers', 14)+'<span>Cambiar</span></button></header>'+
    (state.cdDims ? cdDimsPickHTML() : '')+
    '<div class="cd-idea"><span class="cd-badge">'+esc(CD_ETIQ[co.etiqueta] || 'Idea')+'</span><h4>'+esc(co.titulo || '')+'</h4><p class="cd-idea-big">'+esc(co.idea || co.explicacion || '')+'</p>'+
      (co.explicacion && co.idea ? '<details class="cd-more"><summary>Leer más</summary><p>'+esc(co.explicacion)+'</p>'+(co.ejemplo ? '<p><b>Ejemplo:</b> '+esc(co.ejemplo)+'</p>' : '')+'</details>' : '')+'</div>';
  if(!editing){
    h += '<div class="cd-done">'+iconSVG('check', 18)+'<div><b>Tarea de hoy hecha</b><p>'+(log.prac ? 'Hiciste la práctica. ' : '')+'Conciencia vivida: <b>'+esc(CD_V_LBL[(log.v||1)-1] || '—')+'</b>.</p>'+
      (log.t ? '<blockquote>'+esc(log.t)+'</blockquote>' : '')+(ta.criterio ? '<p class="cd-crit">'+iconSVG('info', 13)+' Para revisar tu respuesta: '+esc(ta.criterio)+'</p>' : '')+
      '<button type="button" class="fz-link" data-cd="edit:0">Cambiar</button></div></div>';
  } else {
    h += '<div class="cd-block"><span class="cd-step">1</span><div><p class="fz-q">Practica hoy</p><p class="cd-prac">'+esc(co.aplicacion || '')+'</p>'+
        '<button type="button" class="vd-check'+(ck.prac ? ' is-on' : '')+'" data-cd="prac:0" aria-pressed="'+!!ck.prac+'"><span class="vd-box">'+(ck.prac ? iconSVG('check', 14) : '')+'</span><span>Lo he practicado</span></button></div></div>'+
      '<div class="cd-block"><span class="cd-step">2</span><div><p class="fz-q">Pregunta del día · '+esc(ta.tipo || '')+'</p><p class="cd-q">'+esc(ta.texto || '')+'</p>'+
        '<textarea class="fz-input vd-ta" id="cd-t" rows="3" maxlength="1200" placeholder="Escribe con tus palabras. No hay respuestas buenas ni malas.">'+esc(ck.t || '')+'</textarea></div></div>'+
      '<div class="cd-block"><span class="cd-step">3</span><div><p class="fz-q">¿Con cuánta conciencia viviste hoy esta dimensión?</p>'+cdScaleHTML(ck.v || null, 'v')+'</div></div>'+
      '<div class="fz-savebar"><button type="button" class="btn primary" data-cd="save:0"'+(ck.v ? '' : ' disabled')+'>'+iconSVG('check', 15)+'<span>Guardar</span></button>'+
        (log ? '<button type="button" class="btn" data-cd="cancel:0">Cancelar</button>' : (ck.v ? '' : '<span class="sub">Marca cuánta conciencia viviste para guardar.</span>'))+'</div>';
  }
  h += '</section>';
  if(comp) h += '<section class="card cd-comp"><span class="tvmx-kick">'+iconSVG('flag', 13)+'<span>Tu compromiso con esta dimensión</span></span><p class="cd-q">'+esc(comp.texto)+'</p>'+
    (myComp && !state.cdCompEdit ? '<blockquote>'+esc(myComp.t)+'</blockquote><p class="sub">Desde el '+esc(fmtDateLong(tvMxDay(myComp.at)))+'</p><button type="button" class="fz-link" data-cd="cedit:0">Cambiar</button>'
      : '<textarea class="fz-input vd-ta" id="cd-comp" rows="2" maxlength="600" placeholder="Por ejemplo: cada noche anotaré una emoción del día sin juzgarla.">'+esc(myComp ? myComp.t : '')+'</textarea><div class="tvmx-row cd-comp-acts"><button type="button" class="btn" data-cd="csave:0">'+iconSVG('flag', 14)+'<span>Guardar compromiso</span></button></div>')+'</section>';
  return h;
}

/* -- Registro -- */
function cdRegistroHTML(){
  var m = cdMem(), f = state.cdFil || 0, logs = m.logs.slice().sort(function(a, b){ return a.date<b.date ? 1 : -1; }).filter(function(l){ return !f || l.p===f; });
  var used = {}; m.logs.forEach(function(l){ used[l.p] = 1; });
  var h = '<section class="card"><h3>Tu registro</h3><p class="sub">Cada día que practicas queda aquí, con tu respuesta y cuánta conciencia viviste.</p>'+
    (Object.keys(used).length>1 ? '<div class="tvh-filter"><button type="button" class="val-fchip'+(!f ? ' is-on' : '')+'" data-cd="fil:0">Todas</button>'+Object.keys(used).sort(function(a, b){ return a-b; }).map(function(n){ var p = cdPil(n); return p ? '<button type="button" class="val-fchip'+(f===+n ? ' is-on' : '')+'" data-cd="fil:'+n+'">'+esc(p.titulo)+'</button>' : ''; }).join('')+'</div>' : '');
  if(!logs.length) return h + '<p class="sub" style="margin-top:12px;">Aún no hay registros. Empieza en «Tareas diarias».</p></section>';
  return h + '<ol class="cd-log">'+logs.slice(0, state.cdMore ? 400 : 30).map(function(l){ var p = cdPil(l.p) || {}, ta = (p.tareas||[])[l.q] || {};
    return '<li><div class="cd-log-top"><b>'+esc(fmtDateLong(l.date))+'</b><span class="tvh-k">'+esc(p.titulo || '')+'</span><span class="cd-log-v" title="Conciencia vivida">'+esc(CD_V_LBL[(l.v||1)-1] || '—')+'</span></div>'+
      (ta.texto ? '<p class="cd-log-q">'+esc(ta.texto)+'</p>' : '')+(l.t ? '<blockquote>'+esc(l.t)+'</blockquote>' : '')+(l.prac ? '<p class="cd-log-p">'+iconSVG('check', 13)+' Hizo la práctica</p>' : '')+'</li>'; }).join('')+'</ol>'+
    (logs.length>30 && !state.cdMore ? '<button type="button" class="btn ghost" data-cd="more:0">Ver todo</button>' : '')+'</section>';
}

/* -- Evaluación (autoevaluación de las 12 dimensiones, repetible) -- */
function cdEvalHTML(){
  var m = cdMem(), dr = state.cdEv = state.cdEv || {}, n = Object.keys(dr).length, tot = cdProg().pilares.length;
  var last = m.evals[m.evals.length-1], prev = m.evals.length>1 ? m.evals[m.evals.length-2] : null;
  var h = '';
  if(last){
    var up = [], down = [];
    if(prev) Object.keys(last.s).forEach(function(k){ var p = cdPil(k); if(!p || prev.s[k]==null) return; if(last.s[k]>prev.s[k]) up.push(p.titulo); else if(last.s[k]<prev.s[k]) down.push(p.titulo); });
    h += '<section class="card tvfz-hist"><div class="tvfz-top"><div class="tvfz-big"><span class="tvfz-k">'+iconSVG('history', 14)+' Última autoevaluación</span><b>'+esc(fmtDateLong(last.date))+'</b><span class="sub">'+esc(tvFzRel(fzDaysAgo(last.date)))+'</span></div>'+
      '<div class="tvfz-stat"><b>'+m.evals.length+'</b><span>'+(m.evals.length===1 ? 'evaluación' : 'evaluaciones')+'</span></div></div>'+
      cdBarsCmpHTML(last, prev)+
      (prev ? '<div class="tvfz-diff">'+(up.length ? '<p class="tvfz-up">'+iconSVG('arrowUp', 14)+' <span><b>Creces en:</b> '+esc(up.join(', '))+'</span></p>' : '')+(down.length ? '<p class="tvfz-down">'+iconSVG('arrowUp', 14)+' <span><b>Bajas en:</b> '+esc(down.join(', '))+'</span></p>' : '')+(!up.length && !down.length ? '<p class="sub">Sin cambios desde la anterior.</p>' : '')+'</div>' : '')+
      (fzDaysAgo(last.date)>=30 ? '<p class="em-msg tvfz-due">Han pasado '+fzDaysAgo(last.date)+' días. Es buen momento para evaluarte otra vez.</p>' : '')+'</section>';
  }
  h += '<section class="card"><span class="fz-stepk">Autoevaluación · '+n+'/'+tot+' respondidas</span><h3>¿Cuánto vives hoy cada dimensión?</h3><p class="sub">Responde con honestidad. Puedes repetirla cada mes para ver tu evolución.</p>'+
    cdProg().pilares.map(function(p){ return '<div class="cd-ev-row"><div><b>'+p.n+'. '+esc(p.titulo)+'</b><span>'+esc(p.intro)+'</span></div>'+cdScaleHTML(dr[p.n] || null, 'ev:'+p.n)+'</div>'; }).join('')+
    '<div class="fz-savebar"><button type="button" class="btn primary" data-cd="evsave:0"'+(n ? '' : ' disabled')+'>'+iconSVG('send', 15)+'<span>Guardar evaluación</span></button><span class="sub">'+(n<tot ? 'Puedes guardar aunque falte alguna.' : '¡Completa!')+'</span></div></section>';
  return h;
}
function cdBarsCmpHTML(a, b){
  return '<div class="tv-chart cd-bars" data-chart-key="cd_ev_'+a.date+'">'+cdProg().pilares.map(function(p, i){ var va = a.s[p.n], vb = b ? b.s[p.n] : null;
    return '<div class="cd-bar-r"><span title="'+esc(p.titulo)+'">'+p.n+'. '+esc(p.titulo.replace(/^Conciencia (de |del |)/i, '').replace(/^./, function(c){ return c.toUpperCase(); }))+'</span><b>'+
      (vb!=null ? '<i class="is-prev" style="--w:'+(vb/5).toFixed(2)+'"></i>' : '')+(va!=null ? '<i class="is-now" style="--w:'+(va/5).toFixed(2)+';--k:'+i+'"></i>' : '')+'</b><em>'+(va!=null ? va : '—')+'</em></div>'; }).join('')+'</div>'+
    (b ? '<div class="tvh-legend"><span><i class="is-a"></i>Ahora</span><span><i class="is-prev"></i>Anterior</span></div>' : '');
}

/* -- Resultados -- */
function cdResultadosHTML(){
  var m = cdMem(), S = cdStats(), tot = cdProg().pilares.length, h = '';
  if(!m.logs.length && !m.evals.length) return '<section class="card val-empty">'+iconSVG('chart', 30)+'<h3>Aún no hay resultados</h3><p class="sub">Haz tu primera tarea o tu autoevaluación y aquí verás tu evolución.</p><button type="button" class="btn primary" data-diario-module-tab="hoy">Ir a Tareas diarias</button></section>';
  h += '<div class="cd-kpis">'+[[S.days, 'días practicados', 'calendar'], [S.streak, 'racha actual', 'flame'], [S.dims+'/'+tot, 'dimensiones trabajadas', 'layers'], [S.avg7==null ? '—' : tvNum(S.avg7, 1), 'conciencia vivida (7 días)', 'eye']].map(function(k, i){
    return '<div class="card cd-kpi" style="--j:'+i+'"><span class="cd-kpi-ic">'+iconSVG(k[2], 16)+'</span><b class="tv-kpi-value">'+k[0]+'</b><span>'+esc(k[1])+'</span></div>'; }).join('')+'</div>';
  var avgs = cdProg().pilares.map(function(p){ var o = S.byP[p.n]; return o && o.v.length ? o.v.reduce(function(s, x){ return s+x; }, 0)/o.v.length : null; });
  if(avgs.some(function(x){ return x!=null; })) h += '<section class="card"><h3>Conciencia vivida por dimensión</h3><p class="sub">Media de lo que marcas cada día (de 1 a 5).</p>'+
    '<div class="tv-chart cd-bars" data-chart-key="cd_res">'+cdProg().pilares.map(function(p, i){ var v = avgs[i]; return '<div class="cd-bar-r"><span>'+p.n+'. '+esc(p.titulo.replace(/^Conciencia (de |del |)/i, '').replace(/^./, function(c){ return c.toUpperCase(); }))+'</span><b>'+(v!=null ? '<i class="is-now" style="--w:'+(v/5).toFixed(2)+';--k:'+i+'"></i>' : '')+'</b><em>'+(v!=null ? tvNum(v, 1) : '—')+'</em></div>'; }).join('')+'</div></section>';
  var last30 = []; for(var d=29; d>=0; d--){ var day = addDaysISO(fzToday(), -d), l = m.logs.filter(function(x){ return x.date===day; })[0]; last30.push(l && l.v ? l.v : null); }
  if(last30.filter(function(x){ return x!=null; }).length>=2 && typeof tvMxLinesHTML==="function") h += '<section class="card"><h3>Tus últimos 30 días</h3><p class="sub">Cuánta conciencia viviste cada día que practicaste.</p>'+
    tvMxLinesHTML([{v:last30, cls:'is-b'}], 30, 1, 5, 'cd_30', [tvShortDate(addDaysISO(fzToday(), -29)), tvShortDate(fzToday())])+'</section>';
  if(m.evals.length) h += '<section class="card"><h3>Tu autoevaluación</h3>'+cdBarsCmpHTML(m.evals[m.evals.length-1], m.evals.length>1 ? m.evals[0] : null).replace('Anterior', 'Primera')+'</section>';
  var comps = Object.keys(m.comp).filter(function(k){ return m.comp[k] && m.comp[k].t; });
  if(comps.length) h += '<section class="card tvmx-list"><h3>'+iconSVG('flag', 16)+' Tus compromisos</h3><ul>'+comps.map(function(k){ var p = cdPil(k); return '<li><b>'+esc(p ? p.titulo : k)+':</b> '+esc(m.comp[k].t)+'</li>'; }).join('')+'</ul></section>';
  return h;
}

/* -- Descripción -- */
function cdDescripcionHTML(){
  var P = cdProg(), obj = ((String(P.objetivo || '').match(/[^.]+\.+/g)) || []).slice(0, 2).join('').trim();
  return '<section class="card val-hero"><h3>Nivel de conciencia</h3><p>'+esc(obj)+'</p></section>'+
    '<section class="card"><h3>Las 12 dimensiones</h3><p class="sub">Salen de las lecciones del ICP. Cada semana te centras en una.</p><div class="cd-dim-list">'+P.pilares.map(function(p, i){
      return '<div class="cd-dim-card" style="--j:'+i+'"><span class="cd-dim-n">'+p.n+'</span><div><b>'+esc(p.titulo)+'</b><p>'+esc(p.intro)+'</p></div></div>'; }).join('')+'</div></section>'+
    '<section class="card"><h3>Cómo es cada día</h3><ul class="val-list"><li><b>Una idea</b> de uno de los conceptos de la dimensión.</li><li><b>Una práctica</b> para llevarla a tu día.</li><li><b>Una pregunta</b> de las tareas de la lección: autoconocimiento, aplicación, reflexión o comprensión.</li><li><b>Cuánta conciencia viviste</b>, de 1 a 5. Con eso ves tu evolución.</li></ul></section>'+
    (P.aviso ? '<section class="card"><h3>Ten en cuenta</h3><p class="sub">'+esc(P.aviso)+'</p></section>' : '');
}

/* -- Render -- */
function renderConcienciaDiario(){
  var view = cdView(), head = cdHeadHTML(view);
  function wireHead(){ wireSubnavDropdowns(); wireDiarioModuleTabs(renderConcienciaDiario); }
  if(view==="comunidad"){ $("#main").innerHTML = head + diarioModuleComunidadHTML("conciencia"); wireHead(); wireDiarioModuleComunidad("conciencia", "Nivel de conciencia", renderConcienciaDiario); return; }
  if(!state.concienciaDiarioLoaded){
    var el = state.subscribeStartedAt ? Date.now()-state.subscribeStartedAt : 0;
    $("#main").innerHTML = head + loadingOrStuckCard("Nivel de conciencia", el<=10000); wireHead();
    if(el<=10000) setTimeout(function(){ if(state.activeTab==="diario" && state.diarioSubtab==="conciencia") renderConcienciaDiario(); }, 1200);
    return;
  }
  var body = view==="descripcion" ? cdDescripcionHTML() : view==="hoy" ? cdHoyHTML() : view==="registro" ? cdRegistroHTML() : view==="evaluacion" ? cdEvalHTML() : view==="resultados" ? cdResultadosHTML() : cdInicioHTML();
  $("#main").innerHTML = head + '<div class="val-page fz-page cd-page is-'+view+'">'+body+'</div>';
  wireHead();
  var main = $("#main"); try{ tvAnimateNewCharts(main); tvCountUps(main); }catch(e){}
}
function cdRerender(focusSel){ var y = window.scrollY; renderConcienciaDiario(); tvScrollNow(y); if(focusSel){ var f = document.querySelector(focusSel); if(f) try{ f.focus({preventScroll:true}); }catch(x){} } }
function cdGoView(v){ state.diarioModuleViewBySubtab = state.diarioModuleViewBySubtab || {}; state.diarioModuleViewBySubtab["diarioSubtab:conciencia"] = v; renderConcienciaDiario(); window.scrollTo(0, 0); }
document.addEventListener('click', function(e){
  var t = e.target && e.target.closest ? e.target.closest('#main [data-cd]') : null; if(!t) return;
  e.preventDefault();
  var p = t.getAttribute('data-cd').split(':'), a = p[0], b = p[1], m = cdMem(), ck = state.cdCk = state.cdCk || {};
  var ta = document.getElementById('cd-t'); if(ta) ck.t = ta.value;
  switch(a){
    case "dims": state.cdDims = !state.cdDims; break;
    case "set": m.prog.actual = +b; state.cdDims = false; if(!cdTodayLog()) state.cdCk = {}; cdPersistSoon(); tvToast("Esta semana: "+cdPil(b).titulo, "ok"); break;
    case "icp": state.activeTab = "icp"; state.icpSubtab = "principios"; renderAll(); window.scrollTo(0, 0); return;
    case "prac": ck.prac = !ck.prac; break;
    case "v": ck.v = +b; break;
    case "edit": state.cdCk = {edit:true}; break;
    case "cancel": state.cdCk = {}; break;
    case "save":
      if(!ck.v) return;
      var T = cdToday(), hoy = fzToday();
      m.logs = m.logs.filter(function(l){ return l.date!==hoy; });
      m.logs.push({date:hoy, p:T.p.n, c:T.c, q:T.q, t:String(ck.t||'').trim(), prac:!!ck.prac, v:ck.v});
      m.logs.sort(function(x, y){ return x.date<y.date ? -1 : x.date>y.date ? 1 : 0; });
      state.cdCk = {}; cdPersist(); tvToast("Tarea de hoy guardada", "ok");
      break;
    case "cedit": state.cdCompEdit = true; break;
    case "csave": var c = document.getElementById('cd-comp'), v = c ? String(c.value||'').trim() : ''; if(v.length<4){ tvToast("Escribe tu compromiso", "err"); return; }
      var T2 = cdToday(); m.comp[T2.p.n] = {t:v, at:nowISO()}; state.cdCompEdit = false; cdPersist(); tvToast("Compromiso guardado", "ok"); break;
    case "fil": state.cdFil = +b || 0; break;
    case "more": state.cdMore = true; break;
    case "ev": state.cdEv = state.cdEv || {}; var vv = +p[2]; if(state.cdEv[b]===vv) delete state.cdEv[b]; else state.cdEv[b] = vv; break;
    case "evsave":
      var dr = state.cdEv || {}; if(!Object.keys(dr).length) return;
      var now = new Date(); m.evals.push({date:fzToday(), at:now.toISOString(), s:JSON.parse(JSON.stringify(dr))}); state.cdEv = {};
      cdPersist(); tvToast("Autoevaluación guardada", "ok"); renderConcienciaDiario(); window.scrollTo(0, 0); return;
  }
  cdRerender();
});
document.addEventListener('input', function(e){ if(e.target && e.target.id==='cd-t'){ (state.cdCk = state.cdCk || {}).t = e.target.value; } });

/* -- En Tareas diarias: pestaña, tarjeta y menú -- */
if(!DIARIO_SUBTABS.some(function(t){ return t.id==="conciencia"; })){
  var cdIx = -1; DIARIO_SUBTABS.forEach(function(t, i){ if(t.id==="visualizacion") cdIx = i; });
  DIARIO_SUBTABS.splice(cdIx>=0 ? cdIx+1 : DIARIO_SUBTABS.length, 0, {id:"conciencia", label:"Nivel de conciencia"});
}
DIARIO_SUBTAB_GROUP.conciencia = "mentalidad";
DIARIO_SUBTAB_ICON.conciencia = "shield";
DIARIO_GROUP_ORDER.mentalidad = DIARIO_GROUP_ORDER.mentalidad.map(function(id){ return id==="principios" ? "conciencia" : id; });
if(DIARIO_GROUP_ORDER.mentalidad.indexOf("conciencia")<0) DIARIO_GROUP_ORDER.mentalidad.unshift("conciencia");
for(var cdi = DIARIO_CROSS_LINK_CARDS.length-1; cdi>=0; cdi--){ if(DIARIO_CROSS_LINK_CARDS[cdi].id==="xlink_principios") DIARIO_CROSS_LINK_CARDS.splice(cdi, 1); }
COURSE_CARD_ART.conciencia = COURSE_CARD_ART.principios ? Object.assign({}, COURSE_CARD_ART.principios) : {tags:["Más conciencia","Mejor ser humano"]};
var cdCoursesBase = diarioCoursesData;
diarioCoursesData = function(){
  var courses = cdCoursesBase.apply(this, arguments).filter(function(c){ return c.id!=="principios"; });
  try{
    var T = cdToday(), S = cdStats(), tot = cdProg().pilares.length;
    courses.push({id:"conciencia", title:"Nivel de conciencia", coverTitle:"Nivel de conciencia", icon:"shield", accent:"var(--teal)", coverBg:"linear-gradient(135deg,#985091,#8A4583)",
      total:tot, completed:S.dims, subLabel:S.days ? (S.days+(S.days===1 ? ' día' : ' días')+' · '+S.dims+' de '+tot+' dimensiones') : 'Aún no registras nada',
      lessonLabel:"Esta semana", lessonTitle:T.p.titulo, footNote:T.log ? "Tarea de hoy hecha." : "5 minutos: una idea, una práctica y una pregunta.",
      group:"mentalidad", go:function(){ state.activeTab="diario"; state.diarioSubtab="conciencia"; }});
  }catch(e){}
  return courses;
};
var cdRenderDiarioBase = renderDiario;
renderDiario = function(){
  if(state.activeTab==="diario" && state.diarioSubtab==="conciencia") return renderConcienciaDiario();
  return cdRenderDiarioBase.apply(this, arguments);
};

/* -- Para Mi análisis y Mi evolución -- */
if(typeof TVMX_MOD_ICON!=="undefined"){ TVMX_MOD_ICON["Nivel de conciencia"] = "shield"; TVMX_MOD_GO["Nivel de conciencia"] = "diario:conciencia"; TVMX_DEST["diario:conciencia"] = "Nivel de conciencia (Tareas diarias)"; }
if(typeof TVMX_METRICS!=="undefined" && !TVMX_METRICS.some(function(x){ return x.id==='conc'; })) TVMX_METRICS.splice(4, 0, {id:'conc', l:'Conciencia que vives cada día', u:'/5', dec:1, good:'up', ic:'shield', max:5});
function tvCdMxRecords(add, q){
  var m = state.concienciaDiario || {};
  (m.logs||[]).forEach(function(l){ var p = cdPil(l.p); if(!p) return; var ta = (p.tareas||[])[l.q] || {};
    add(l.date, 'Nivel de conciencia', p.titulo+': '+[ta.texto ? 'pregunta «'+tvMxTxt(ta.texto, 140)+'»' : '', l.t ? 'su respuesta '+q(l.t, 300) : '', l.prac ? 'hizo la práctica' : '', l.v ? 'conciencia vivida: '+tvMxLow(CD_V_LBL[l.v-1]) : ''].filter(Boolean).join(' · '),
      {txt:!!l.t, x:{g:'conc', v:+l.v||null, p:l.p}}); });
  Object.keys(m.comp||{}).forEach(function(k){ var p = cdPil(k), c = m.comp[k]; if(p && c && c.t) add(tvMxDay(c.at), 'Nivel de conciencia', 'Su compromiso con «'+p.titulo+'»: '+q(c.t, 300), {txt:true, x:{g:'conc', declara:true}}); });
  (m.evals||[]).forEach(function(ev){ var parts = Object.keys(ev.s||{}).map(function(k){ var p = cdPil(k); return p ? p.titulo+' '+ev.s[k]+'/5' : ''; }).filter(Boolean);
    if(parts.length) add(ev.date, 'Nivel de conciencia', 'Autoevaluación de su conciencia: '+parts.join('; '), {x:{g:'conc'}}); });
}

