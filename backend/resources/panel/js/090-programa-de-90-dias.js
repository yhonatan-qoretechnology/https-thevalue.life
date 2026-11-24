/* ---- Programa de 90 días ---- */
function vdProgramaHTML(){
  var m = vdMem(), p = m.prog;
  if(!vdProgActive()){
    var sel = state.vdProgSel || vdSuggest();
    state.vdProgSel = sel;
    return '<section class="card val-hero"><h2 class="val-hero-t">Programa de 90 días</h2>'+
        '<p>Intentar desarrollar todos los valores a la vez no funciona. Elige 3 valores prioritarios y trabájalos uno a uno, cuatro semanas cada uno, sin soltar los anteriores. Formar un hábito lleva de media unos dos meses (Lally y otros, 2010), por eso el programa es progresivo.</p></section>'+
      '<section class="card"><h3>Las fases</h3><ol class="fz-steps">'+VD_FASES.map(function(f, i){ return '<li class="fz-step"><span class="val-step-n">'+(i+1)+'</span><div><b>'+esc(f.t)+' · días '+f.d0+'–'+f.d1+'</b><p class="sub">'+esc(f.d)+'</p></div></li>'; }).join('')+'</ol>'+
        '<p class="sub">Cada semana: un reto conductual y una reflexión. Los días 30, 60 y 90 vuelves a puntuar del 1 al 10 tus valores con evidencias, y al final comparas con tu punto de partida.</p></section>'+
      '<section class="card"><h3>Elige tus 3 valores prioritarios</h3><p class="sub">'+(valPhase()>=4 ? 'Te sugerimos los de tu plan y los de mayor distancia entre lo que te importa y lo que haces. ' : 'Si haces antes la evaluación, te sugeriremos los más útiles. ')+'Elige en el orden en que quieres trabajarlos.</p>'+
        (sel.length ? '<div class="vd-orden">'+sel.map(function(id, i){ return '<span class="fz-tag is-fort">'+(i+1)+'. '+esc(vdName(id))+'</span>'; }).join('')+'</div>' : '')+
        vdPickerHTML(sel, "psel")+
        '<div class="fz-savebar"><button type="button" class="btn primary" data-vd="pstart:0"'+(sel.length===3?'':' disabled')+'>'+iconSVG('play',15)+'<span>Empezar el programa</span></button><span class="sub">'+sel.length+' de 3 elegidos</span></div></section>';
  }
  var d = vdDay(), f = vdFase(), w = vdWeek();
  var h = '<section class="card val-hero"><span class="fz-stepk">Día '+d+' de 90 · Semana '+w+' de 13</span><h2 class="val-hero-t">'+esc(f.t)+(f.v!==undefined ? ': '+esc(vdName(p.vals[f.v])) : '')+'</h2><p>'+esc(f.d)+'</p>'+
    '<div class="vd-prog"><i style="width:'+Math.round(d*100/90)+'%"></i></div></section>';
  h += '<section class="card"><h3>Tus valores prioritarios</h3><div class="fz-cap-grid">'+p.vals.map(function(id, i){
    var ph = VD_FASES[i+1], st = d>ph.d1 ? "Trabajado" : d>=ph.d0 ? "Ahora" : "Próximo";
    var s = vdStats(id);
    return '<div class="fz-cap"><div class="fz-cap-h"><b>'+(i+1)+'. '+esc(vdName(id))+'</b><span class="fz-tag '+(st==="Ahora"?'is-fort':'is-conf')+'">'+st+'</span></div><p class="sub">Días '+ph.d0+'–'+ph.d1+' · '+s.n+' '+(s.n===1?'día':'días')+' practicado'+(s.last ? ' · nivel '+fzNum(s.last) : '')+'</p>'+
      '<button type="button" class="fz-link" data-vd="ficha:'+id+'">Ver definición '+iconSVG('chevronRight',13)+'</button></div>';
  }).join('')+'</div></section>';
  /* Evaluaciones periódicas */
  h += '<section class="card"><h3>Evaluaciones</h3><p class="sub">Puntúa del 1 al 10 cuánto demuestras cada valor, con una evidencia. La inicial se hace la primera semana; las demás, a partir de los días 30, 60 y 90.</p><div class="vd-evals">'+
    VD_HITOS.map(function(H){
      var ev = p.evals[H.k], disp = d>=H.d, done = ev && p.vals.every(function(id){ return ev[id] && ev[id].v; });
      return '<div class="vd-eval'+(done?' is-done':'')+'"><b>'+esc(H.t)+'</b><span class="sub">'+(done ? p.vals.map(function(id){ return esc(vdName(id))+' '+ev[id].v; }).join(' · ') : disp ? 'Disponible' : 'Desde el día '+H.d)+'</span>'+
        (disp ? '<button type="button" class="btn'+(done?'':' primary')+'" data-vd="evalopen:'+H.k+'">'+(done?'Revisar':'Hacer')+'</button>' : '')+'</div>';
    }).join('')+'</div>';
  if(state.vdEvalK){
    var k = state.vdEvalK, cur = state.vdEvalCk = state.vdEvalCk || JSON.parse(JSON.stringify(p.evals[k] || {}));
    h += '<div class="vd-evalform"><h4>Evaluación '+esc(VD_HITOS.find(function(x){ return x.k===k; }).t.toLowerCase())+'</h4>'+p.vals.map(function(id){
      var c = cur[id] || {};
      return '<div class="fz-rate"><h4>'+esc(vdName(id))+'</h4><p class="em-msg">'+esc(VAL_IDX[id].pregunta)+'</p>'+vdScaleHTML(c.v||null, "ev:"+k+":"+id)+
        '<textarea class="fz-input vd-ta" data-vd-evev="'+id+'" rows="2" maxlength="400" placeholder="Evidencia concreta (obligatoria para 7 o más)">'+esc(c.ev||"")+'</textarea></div>';
    }).join('')+'<p class="vd-err" id="vd-eval-err" role="alert"></p><div class="fz-savebar"><button type="button" class="btn primary" data-vd="evalsave:'+k+'">Guardar evaluación</button><button type="button" class="btn ghost" data-vd="evalclose:0">Cerrar</button></div></div>';
  }
  h += '</section>';
  /* Semanas */
  var fv = vdFocoVal();
  var sem = p.semanas[w] || {};
  h += '<section class="card"><h3>Semana '+w+'</h3>'+(fv ? '<p><b>Reto:</b> '+esc(VD_FICHAS[fv].desafio)+'</p>' : '<p class="sub">Esta semana: completa la evaluación inicial y familiarízate con las fichas de tus valores.</p>')+
    (fv ? '<button type="button" class="vd-check'+(sem.reto?' is-on':'')+'" data-vd="reto:'+w+'" aria-pressed="'+!!sem.reto+'"><span class="vd-box">'+(sem.reto?iconSVG('check',14):'')+'</span><span>Reto cumplido</span></button>' : '')+
    '<p class="fz-q">Reflexión de la semana: '+esc(fv ? VD_B[(w-2+VD_B.length)%VD_B.length] : '¿Por qué elegí estos tres valores y qué cambiaría en mi vida si los viviera de verdad?')+'</p>'+
    '<textarea class="fz-input vd-ta" data-vd-semrefl="'+w+'" rows="3" maxlength="800">'+esc(sem.refl||"")+'</textarea>'+
    '<div class="vd-weeks">'+Array.apply(null, Array(13)).map(function(_, i){ var n = i+1, s = p.semanas[n]||{}; return '<span class="vd-wk'+(n===w?' is-now':'')+(s.reto?' is-reto':'')+(s.refl?' is-refl':'')+'" title="Semana '+n+'">'+n+'</span>'; }).join('')+'</div>'+
    '<p class="sub vd-wk-l"><span class="vd-wk is-reto"></span> reto cumplido <span class="vd-wk is-refl"></span> reflexión escrita</p></section>';
  h += '<section class="card"><button type="button" class="fz-link is-danger" data-vd="preset:0">Reiniciar el programa</button></section>';
  return h;
}

/* ---- Resultados ---- */
function vdResultadosHTML(){
  var ids = vdValsConDatos(), m = vdMem();
  if(!ids.length) return '<section class="card val-empty">'+iconSVG('trophy',30)+'<h3>Aún no hay datos</h3><p class="sub">Haz tu primera práctica en «Hoy» o puntúa tu nivel en la ficha de un valor.</p>'+
    '<div class="row" style="gap:8px;justify-content:center;flex-wrap:wrap;"><button type="button" class="btn primary" data-diario-module-tab="hoy">Practicar hoy</button><button type="button" class="btn" data-diario-module-tab="actividad">Registro</button></div></section>';
  var h = '<section class="card">'+vdKpisHTML()+'</section>';
  var p = m.prog;
  if(vdProgActive() && p.evals["0"]){
    var last = ["90","60","30"].find(function(k){ return p.evals[k]; });
    h += '<section class="card"><h3>Tu evolución en el programa</h3><p class="sub">Evaluación inicial frente a la más reciente'+(last ? ' ('+esc(VD_HITOS.find(function(x){ return x.k===last; }).t.toLowerCase())+')' : '')+'.</p>'+
      p.vals.map(function(id){
        var a = (p.evals["0"][id]||{}).v, b = last ? (p.evals[last][id]||{}).v : null;
        return '<div class="fz-bars vd-evo"><span>'+esc(vdName(id))+'</span><div class="fz-bar"><i style="width:'+((b||a||0)*10)+'%;background:'+vdCol(b||a||1)+'"></i>'+(a ? '<em style="left:'+(a*10)+'%" title="Inicial"></em>' : '')+'</div><b>'+(a||'—')+' → '+(b||'—')+'</b></div>';
      }).join('')+'</section>';
  }
  h += '<section class="card"><h3>Lo que demuestras, valor a valor</h3><p class="sub">Media de tus puntuaciones diarias. La barra pequeña son tus últimos 14 días.</p><div class="fz-cap-grid">'+
    ids.map(function(id){ return {id:id, s:vdStats(id)}; }).sort(function(a, b){ return b.s.n-a.s.n; }).map(function(x){
      var s = x.s, F = VD_FICHAS[x.id], trend = s.first && s.last && s.n>=8 ? (s.last-s.first) : null;
      var spark = s.scores.slice(-14).map(function(v){ return '<i style="height:'+(v*10)+'%;background:'+vdCol(v)+'"></i>'; }).join('');
      return '<div class="fz-cap"><div class="fz-cap-h"><b>'+esc(vdName(x.id))+'</b><span class="fz-score" style="color:'+vdCol(s.last||(s.nivel&&s.nivel.v)||5)+'">'+(s.last ? fzNum(s.last) : s.nivel ? s.nivel.v : '—')+'</span></div>'+
        (spark ? '<div class="vd-spark">'+spark+'</div>' : '')+
        '<div class="fz-tags"><span class="fz-tag is-conf">'+s.n+' '+(s.n===1?'día':'días')+'</span>'+(s.pct!==null ? '<span class="fz-tag is-conf">'+s.pct+' % de prácticas cumplidas</span>' : '')+
          (trend!==null ? '<span class="fz-tag '+(trend>=0.5?'is-fort':trend<=-0.5?'is-des':'is-eme')+'">'+(trend>=0.5?'Subiendo':trend<=-0.5?'Bajando':'Estable')+'</span>' : '')+'</div>'+
        (s.top.length ? '<p class="sub"><b>Te funciona:</b> '+esc(F.practicas[s.top[0].i])+'</p>' : '')+
        (s.last && s.last<5 && s.n>=5 ? '<p class="em-msg">Te está costando. Mira en la ficha qué creencias y obstáculos lo frenan, y elige prácticas más pequeñas.</p>' : '')+
      '</div>';
    }).join('')+'</div></section>';
  h += '<section class="card"><h3>Tu mapa de valores</h3><p class="sub">La importancia que das a cada valor frente a cómo lo vives, según tu evaluación.</p><button type="button" class="btn" data-diario-module-tab="mapa">Ver mi mapa</button></section>';
  return h;
}

/* ---- Render ---- */
function renderValoresDiario(){
  var view = vdView();
  if(view==="programa"){
    state.diarioModuleViewBySubtab = state.diarioModuleViewBySubtab || {};
    state.diarioModuleViewBySubtab["diarioSubtab:valores"] = "descripcion";
    view = "descripcion";
  }
  var head = vdHeadHTML(view);
  function wireHead(){ wireSubnavDropdowns(); wireDiarioModuleTabs(renderValoresDiario); wireFzDropdown(); }
  if(view==="comunidad"){
    $("#main").innerHTML = head + diarioModuleComunidadHTML("valores");
    wireHead(); wireDiarioModuleComunidad("valores","Valores",renderValoresDiario);
    return;
  }
  if(view==="actividades"){
    if(!state.icpMeditationCountsLoaded){
      $("#main").innerHTML = head + loadingOrStuckCard("Meditaciones", true); wireHead();
      setTimeout(function(){ if(state.activeTab==="diario" && state.diarioSubtab==="valores" && vdView()==="actividades") renderValoresDiario(); }, 1500);
      return;
    }
    if(!VALORES_MEDITACIONES.some(function(g){ return g.id===state.creenciasActividadSel; })) state.creenciasActividadSel = VALORES_MEDITACIONES[0].id;
    $("#main").innerHTML = head + valoresActividadesHTML();
    wireHead(); wireCreenciasActividades(vdRerender);
    return;
  }
  if(!valLoaded() || !state.valoresDiarioLoaded){
    var el = state.subscribeStartedAt ? (Date.now()-state.subscribeStartedAt) : 0;
    $("#main").innerHTML = head + loadingOrStuckCard("Valores", el<=10000); wireHead();
    var rb = $('#retry-db-load'); if(rb) rb.addEventListener('click', function(){ initDb(); });
    if(el<=10000) setTimeout(function(){ if(state.activeTab==="diario" && state.diarioSubtab==="valores" && (!valLoaded() || !state.valoresDiarioLoaded)) renderValoresDiario(); }, 1500);
    return;
  }
  if(view==="inicio"){
    $("#main").innerHTML = head + vdInicioHTML();
    wireHead(); wireDiarioInicioCarousels();
    return;
  }
  if(view==="actividad" || view==="mapa" || view==="plan" || view==="seguimiento"){
    /* La evaluación anterior, con su mismo funcionamiento */
    state.valWasDone = valAllDone();
    var lb = view==="mapa" ? vdMapaChartHTML() : view==="plan" ? valPlanHTML() : view==="seguimiento" ? valSeguimientoHTML() : valActividadHTML();
    $("#main").innerHTML = head + '<div class="val-page is-'+view+'">'+lb+'</div>';
    wireHead(); wireValores();
    return;
  }
  var body = view==="descripcion" ? vdDescripcionHTML() : view==="fichas" ? vdFichasHTML() : view==="programa" ? vdProgramaHTML() : view==="resultados" ? vdResultadosHTML() : vdHoyHTML();
  $("#main").innerHTML = head + '<div class="val-page fz-page vd-page is-'+view+'">'+body+'</div>';
  wireHead(); wireValoresDiario();
  if(state.vdScrollProg){
    state.vdScrollProg = false;
    setTimeout(function(){ var a = document.getElementById('vd-programa'); if(a) a.scrollIntoView({block:'start'}); }, 60);
  }
  if(state.vdDefScroll){
    var dsid = state.vdDefScroll; state.vdDefScroll = null;
    setTimeout(function(){ var a = document.getElementById('vd-def-'+dsid); if(a) a.scrollIntoView({block:'center'}); }, 60);
  }
}
function vdRerender(focusSel){
  var y = window.scrollY;
  renderValoresDiario();
  tvScrollNow(y);
  if(focusSel){ var f = document.querySelector(focusSel); if(f) try{ f.focus({preventScroll:true}); }catch(x){} }
}
function vdGo(tab){ state.diarioModuleViewBySubtab = state.diarioModuleViewBySubtab || {}; state.diarioModuleViewBySubtab["diarioSubtab:valores"] = tab; renderValoresDiario(); window.scrollTo(0, 0); }
function vdErr(id, msg){ var e = document.getElementById(id); if(e){ e.textContent = msg; e.classList.toggle('is-on', !!msg); } }

/* ---- Acciones ---- */
function vdAct(a, b, c, d){
  var m = vdMem(), ck = vdCk(), sel = '[data-vd="'+[a, b, c, d].filter(function(x){ return x!==undefined; }).join(':')+'"]';
  switch(a){
    case "hoyval": state.vdHoyPick = b; state.vdHoyChange = false; m.hoyVal = b; vdPersistSoon(); state.vdCk = null; vdRerender(); window.scrollTo(0, 0); return;
    case "hoychange": state.vdHoyChange = true; break;
    case "hoycancel": state.vdHoyChange = false; break;
    case "prac":
      var i = +b, k = ck.prac.indexOf(i);
      if(k>=0){ ck.prac.splice(k, 1); var j = ck.done.indexOf(i); if(j>=0) ck.done.splice(j, 1); } else if(ck.prac.length<3) ck.prac.push(i);
      ck.prac.sort(function(x, y){ return x-y; });
      break;
    case "done": var i2 = +b, k2 = ck.done.indexOf(i2); if(k2>=0) ck.done.splice(k2, 1); else ck.done.push(i2); break;
    case "score": ck.score = +b; break;
    case "save":
      if(!ck.score) return;
      if(ck.score>=7 && String(ck.ev||"").trim().length<10){ vdErr("vd-err", "Para puntuar 7 o más, escribe la evidencia: qué hiciste exactamente."); var t = document.getElementById('vd-ev'); if(t) try{ t.focus(); }catch(x){} return; }
      var hoy = fzToday();
      m.logs = m.logs.filter(function(l){ return !(l.date===hoy && l.val===ck.val); });
      m.logs.push({date:hoy, val:ck.val, prac:ck.prac.slice(), done:ck.done.slice(), ev:String(ck.ev||"").trim(), score:ck.score, refl:String(ck.refl||"").trim()});
      ck.editing = false; vdPersist(); tvToast("Práctica guardada", "ok");
      vdRerender(); window.scrollTo(0, 0); return;
    case "edit":
      var l = vdTodayLog(vdHoyVal()); if(!l) break;
      state.vdCk = {val:l.val, prac:(l.prac||[]).slice(), done:(l.done||[]).slice(), ev:l.ev||"", score:l.score||null, refl:l.refl||"", editing:true};
      break;
    case "reto":
      var s = m.prog.semanas[b] = m.prog.semanas[b] || {}; s.reto = !s.reto; vdPersistSoon(); if(s.reto) tvToast("Reto cumplido", "ok");
      break;
    case "ficha": state.vdDefOpen = Object.assign({}, state.vdDefOpen||{}); state.vdDefOpen[b] = true; state.vdQ = ""; state.vdDefScroll = b; return vdGo("fichas");
    case "fichaback": state.vdFicha = null; vdRerender(); window.scrollTo(0, 0); return;
    case "practicar": state.vdHoyPick = b; state.vdHoyChange = false; m.hoyVal = b; state.vdCk = null; vdPersistSoon(); return vdGo("hoy");
    case "nivel": state.vdNivel = state.vdNivel && state.vdNivel.id===state.vdFicha ? state.vdNivel : {id:state.vdFicha, v:null, ev:""}; state.vdNivel.v = +b; state.vdFichaSec = "e"; break;
    case "nivelsave":
      var N = state.vdNivel; if(!N || !N.v) return;
      if(N.v>=7 && String(N.ev||"").trim().length<10){ vdErr("vd-nivel-err", "Para puntuar 7 o más, escribe una evidencia concreta."); return; }
      (m.niveles[b] = m.niveles[b] || []).push({date:fzToday(), v:N.v, ev:String(N.ev||"").trim()});
      state.vdNivel = null; state.vdFichaSec = "e"; vdPersist(); tvToast("Nivel guardado", "ok");
      break;
    case "psel":
      var ps = state.vdProgSel = (state.vdProgSel || []).slice(), pk = ps.indexOf(b);
      if(pk>=0) ps.splice(pk, 1); else if(ps.length<3) ps.push(b); else { tvToast("Ya elegiste 3. Quita uno para cambiarlo.", "warn"); return; }
      break;
    case "pstart":
      var sv = state.vdProgSel || []; if(sv.length!==3) return;
      m.prog = {start:fzToday(), vals:sv.slice(), semanas:{}, evals:{}};
      state.vdEvalK = "0"; state.vdEvalCk = null; state.vdHoyPick = null;
      vdPersist(); tvToast("Programa empezado: día 1 de 90", "ok");
      break;
    case "preset":
      m.prog = {start:null, vals:[], semanas:{}, evals:{}}; state.vdProgSel = null; state.vdEvalK = null; vdPersist(); tvToast("Programa reiniciado", "ok");
      vdRerender(); window.scrollTo(0, 0); return;
    case "evalopen": state.vdEvalK = b; state.vdEvalCk = null; break;
    case "evalclose": state.vdEvalK = null; state.vdEvalCk = null; break;
    case "ev":
      var E = state.vdEvalCk = state.vdEvalCk || {}; (E[c] = E[c] || {}).v = +d; break;
    case "evalsave":
      var E2 = state.vdEvalCk || {}, vals = m.prog.vals;
      if(!vals.every(function(id){ return E2[id] && E2[id].v; })){ vdErr("vd-eval-err", "Puntúa los tres valores."); return; }
      var bad = vals.find(function(id){ return E2[id].v>=7 && String(E2[id].ev||"").trim().length<10; });
      if(bad){ vdErr("vd-eval-err", "Para puntuar 7 o más en "+vdName(bad)+", escribe una evidencia concreta."); return; }
      vals.forEach(function(id){ E2[id].ev = String(E2[id].ev||"").trim(); });
      m.prog.evals[b] = JSON.parse(JSON.stringify(E2)); m.prog.evals[b].at = fzToday();
      state.vdEvalK = null; state.vdEvalCk = null; vdPersist(); tvToast("Evaluación guardada", "ok");
      break;
  }
  vdRerender(sel);
}
function wireValoresDiario(){
  var root = document.querySelector('.vd-page'); if(!root) return;
  var htx = root.querySelector('#vd-hoy-txt'); if(htx) htx.addEventListener('input', function(){ state.vdHoyTxt = htx.value; });
  root.querySelectorAll('[data-vd]').forEach(function(btn){ btn.addEventListener('click', function(ev){
    var p = btn.getAttribute('data-vd').split(':');
    if(p[0]==="preset"){ armDangerButton(btn, '¿Reiniciar el programa?', function(){ vdAct("preset"); }); return; }
    if(btn.tagName==="SUMMARY") return;
    vdAct(p[0], p[1], p[2], p[3]);
  }); });
  wireVdDefs(root);
  var q = root.querySelector('#vd-q');
  if(q) q.addEventListener('input', debounce(function(){ state.vdQ = q.value; vdRerender('#vd-q'); var f = document.getElementById('vd-q'); if(f){ var n = f.value.length; try{ f.setSelectionRange(n, n); }catch(x){} } }, 250));
  var ev = root.querySelector('#vd-ev'); if(ev) ev.addEventListener('input', function(){ vdCk().ev = ev.value; vdErr("vd-err", ""); });
  var rf = root.querySelector('#vd-refl'); if(rf) rf.addEventListener('input', function(){ vdCk().refl = rf.value; });
  var nv = root.querySelector('#vd-nivel-ev'); if(nv) nv.addEventListener('input', function(){
    state.vdNivel = state.vdNivel && state.vdNivel.id===state.vdFicha ? state.vdNivel : {id:state.vdFicha, v:null, ev:""}; state.vdNivel.ev = nv.value;
  });
  root.querySelectorAll('[data-vd-ans]').forEach(function(t){ t.addEventListener('input', function(){
    var p = t.getAttribute('data-vd-ans').split(':'), f = vdMem().fichas[p[0]] = vdMem().fichas[p[0]] || {}; f[p[1]] = t.value; vdPersistSoon();
  }); t.addEventListener('change', function(){ tvToast("Guardado", "ok"); }); });
  root.querySelectorAll('[data-vd-evev]').forEach(function(t){ t.addEventListener('input', function(){
    var E = state.vdEvalCk = state.vdEvalCk || {}, id = t.getAttribute('data-vd-evev'); (E[id] = E[id] || {}).ev = t.value;
  }); });
  root.querySelectorAll('[data-vd-semrefl]').forEach(function(t){ t.addEventListener('input', function(){
    var w = t.getAttribute('data-vd-semrefl'), s = vdMem().prog.semanas[w] = vdMem().prog.semanas[w] || {}; s.refl = t.value; vdPersistSoon();
  }); t.addEventListener('change', function(){ tvToast("Reflexión guardada", "ok"); }); });
  root.querySelectorAll('details[data-vd-sec]').forEach(function(dt){ dt.addEventListener('toggle', function(){ if(dt.open) state.vdFichaSec = dt.getAttribute('data-vd-sec'); }); });
}


/* =====================================================================
   Tareas diarias → Perdón: programa integral del perdón (perdonarte, perdonar a otros y aceptar la vida).
   Fundamentos (15 preguntas), catálogo de heridas con 7 preguntas de introspección, 3 fichas de desarrollo,
   24 ejercicios, 4 meditaciones guiadas, evaluación en 9 aspectos (1–10) y programa de 30 días en 4 semanas.
   El registro anterior (forgivenessItems) se conserva en Biblioteca › Registro anterior y Consolidado anterior.
   Datos (privados): config/perdon = {heridas:[{id,dim,tipo,quien,que,emos,int,ant,rep,prof,estado,resp:{},
   log:[{date,int,vueltas}],created}], ejs:[{id,ej,date,herida,resp:[]}], meds:{id:n},
   prog:{start,days:{n:{done,resp:[],eval,accion,date}}}, evals:[{date,v:{dim:n}}], updatedAt}.
   ===================================================================== */
var PDM_N = 300;   // duración del programa (David, 2026-11-21): 10 etapas de 30 días
/* David, 2026-11-22: sin programa de 300 días; Ejercicios y Test (antes Evaluación) en el menú principal. */
var PDM_TABS = [{id:"inicio", label:"Inicio"}, {id:"actividades", label:"Meditaciones"}, {id:"descripcion", label:"Descripción"}, {id:"heridas", label:"Registro"}, {id:"hoy", label:"Tareas diarias"},
  {id:"ejercicios", label:"Ejercicios"}, {id:"evaluacion", label:"Test"}, {id:"dimensiones", label:"Las 3 dimensiones"}, {id:"resultados", label:"Resultados"}];
var PDM_ANALISIS = ["dimensiones", "resultados"];
var PDM = {"faq":[{"q":"¿Qué es realmente perdonar?","a":"Perdonar es un proceso interno por el que reduces el resentimiento y el deseo de venganza hacia quien te dañó (o hacia ti), y das paso, poco a poco, a una actitud más neutral o incluso compasiva. Reconoces el daño, no lo niegas. Enright lo describe como renunciar al resentimiento al que uno tendría derecho; Worthington distingue entre decidir perdonar y que las emociones cambien después."},{"q":"¿Por qué nos cuesta perdonar?","a":"Porque el resentimiento cumple funciones: protege de volver a ser herido, mantiene viva la sensación de injusticia y a veces sostiene la identidad («soy a quien le hicieron esto»). También influyen la gravedad del daño, que el otro no reconozca lo ocurrido, la rumiación y creencias como «si perdono, pierdo»."},{"q":"¿Qué diferencia hay entre perdonar, olvidar, aceptar y reconciliarse?","a":"Perdonar es soltar el resentimiento. Olvidar es perder el recuerdo, y no es necesario ni deseable: recordar te protege. Aceptar es reconocer que algo ocurrió y no puede cambiarse, sin aprobarlo. Reconciliarse es restablecer una relación, y requiere que el otro sea de fiar. Reparar es lo que hace quien causó el daño para compensarlo."},{"q":"¿Se puede perdonar sin volver a relacionarse con esa persona?","a":"Sí. El perdón ocurre dentro de ti; la reconciliación es una decisión aparte que depende de la seguridad y de la conducta del otro. Puedes perdonar y mantener la distancia, o perdonar a alguien que ya no está."},{"q":"¿Por qué algunas personas necesitan conservar el resentimiento?","a":"Porque a veces parece la única forma de que el daño importe, de mantener a raya al otro o de no sentir la tristeza que hay debajo del enfado. Mientras el resentimiento cumpla una función, soltarlo da miedo. Por eso conviene preguntarse qué protege."},{"q":"¿Qué relación hay entre el orgullo, el ego y no poder perdonar?","a":"El orgullo herido convierte la ofensa en una cuestión de valía personal: perdonar se vive como perder o como darle la razón al otro. Cuando separas tu valor de lo que te hicieron, perdonar deja de sentirse como una humillación."},{"q":"¿Cómo influye la interpretación en el sufrimiento?","a":"Los hechos duelen, pero las interpretaciones que añadimos («lo hizo para humillarme», «nunca le importé») pueden multiplicar y prolongar el dolor. Esta idea está en Epicteto y en la terapia cognitiva de Beck. Revisar la interpretación no significa negar el daño, sino ver si lo que te cuentas es exacto."},{"q":"¿Qué relación hay entre el perdón y la libertad emocional?","a":"Mientras el resentimiento manda, la otra persona sigue ocupando espacio en tu mente y condiciona tus reacciones. Perdonar te devuelve la capacidad de decidir cómo vivir el presente, aunque el pasado no cambie."},{"q":"¿Cómo afecta el resentimiento a las relaciones y al bienestar?","a":"La rumiación y el rencor se asocian con más estrés, ansiedad y síntomas depresivos, y con peor calidad de las relaciones. Las intervenciones de perdón muestran mejoras moderadas en bienestar y reducción de la depresión y la ansiedad (Wade y otros, 2014). Son asociaciones y efectos medios, no garantías."},{"q":"¿Se puede perdonar a alguien que nunca ha pedido perdón?","a":"Sí. El perdón no depende de que el otro se disculpe; si dependiera, tu paz quedaría en sus manos. Una disculpa facilita el proceso, pero no es imprescindible."},{"q":"¿Es posible perdonar sin recibir explicaciones?","a":"Sí, aunque cuesta más. Parte del trabajo es aceptar que quizá nunca entenderás del todo por qué ocurrió, y construir una explicación suficiente para seguir adelante."},{"q":"¿Cómo saber si he perdonado?","a":"Señales habituales: puedes recordar sin quedarte atrapado, piensas menos en ello, ya no deseas que al otro le vaya mal, hablas del tema con menos carga y tomas decisiones sin que lo ocurrido las dirija. Puede seguir habiendo tristeza o enfado puntual."},{"q":"¿Qué pasa si creo haber perdonado y sigo sintiendo dolor?","a":"Es normal. Worthington distingue el perdón decisional (decidir no vengarte y tratar al otro sin hostilidad) del emocional (que cambien los sentimientos), que llega más despacio. El dolor puede volver con recuerdos o fechas; no significa que hayas fracasado."},{"q":"¿Cuánto tiempo puede llevar el proceso?","a":"No hay un plazo. Las ofensas pequeñas pueden trabajarse en días; las heridas profundas, en meses o años. En los estudios, más horas de trabajo se asocian con más perdón. Forzar el ritmo suele ser contraproducente."},{"q":"¿Qué papel tienen la empatía y la comprensión?","a":"Entender las circunstancias, limitaciones o historia de quien te dañó ayuda a ver a una persona y no solo una ofensa. Es uno de los pasos centrales del modelo REACH. Comprender no es justificar: puedes entender por qué ocurrió y seguir considerando que estuvo mal."}],"noes":["Perdonar no es justificar el abuso ni decir que no fue para tanto.","No es renunciar a la justicia: puedes perdonar y denunciar o pedir reparación.","No es olvidar lo ocurrido.","No es quitar los límites que te protegen.","No es obligatorio volver a la relación.","No es una obligación moral: es una opción que puede ayudarte, cuando y si tú quieres."],"tipos":{"decisional":"Perdón decisional: decides no buscar venganza y tratar a la otra persona sin hostilidad. Puede ocurrir en un momento.","emocional":"Perdón emocional: tus emociones hacia la persona o la experiencia cambian, del resentimiento hacia algo más neutral o compasivo. Suele llevar tiempo."},"dims":{"a":{"t":"Perdonarte a ti","short":"A ti","col":"#8E6AD6","d":"Liberarte de la culpa, la vergüenza, el arrepentimiento y el juicio permanente sobre tu pasado, sin dejar de asumir tu responsabilidad.","incluye":["Culpa por decisiones equivocadas","Vergüenza por comportamientos pasados","Arrepentimiento por oportunidades perdidas","Errores cometidos contra otras personas","Decisiones tomadas por desconocimiento o inmadurez","Expectativas personales incumplidas","Autocastigo y autocrítica excesiva","Dificultad para aceptar quién fuiste","Necesidad de reparar el daño causado"],"clave":"Responsabilidad auténtica frente a autocastigo. La responsabilidad mira al daño y a cómo repararlo; el autocastigo mira a tu valor como persona y no repara nada. La culpa sana dice «hice algo mal»; la vergüenza dice «soy malo». La investigación sobre autocompasión (Neff) muestra que tratarse con comprensión no reduce la responsabilidad: facilita reconocer errores y cambiar.","pasos":["Reconocer el error con precisión, sin agrandarlo ni minimizarlo.","Asumir tu parte, sin cargar con la de otros.","Reparar cuando sea posible y seguro (pedir perdón, compensar, cambiar la conducta).","Extraer el aprendizaje: qué harías distinto hoy.","Tratarte como tratarías a un amigo que hizo lo mismo.","Dejar de usar el pasado como condena: el castigo no repara, el cambio sí."],"senales":["Recuerdas el error sin hundirte.","Has reparado lo que se podía reparar.","Te hablas con más amabilidad.","Has cambiado algo concreto en tu conducta."],"refs":[["Neff, autocompasión (2003, 2011)","c"],["Tangney y Dearing, culpa y vergüenza (2002)","c"],["Gilbert, terapia centrada en la compasión","c"],["Cornish y Wade, perdón a uno mismo (2015)","c"],["Louise Hay, autoaceptación","o"]]},"b":{"t":"Perdonar a otros","short":"A otros","col":"#6A47B8","d":"Trabajar el daño que te causaron otras personas: comprender qué te dolió, soltar el resentimiento y decidir libremente qué relación quieres tener.","incluye":["Traición","Mentiras","Abandono","Rechazo","Humillación","Injusticia","Deslealtad","Falta de respeto","Manipulación","Expectativas incumplidas","Daño de familiares, pareja o amistades"],"clave":"Comprender sin justificar. Puedes entender por qué alguien actuó como actuó y seguir sosteniendo que estuvo mal. Puedes perdonar y poner límites, y aceptar que quizá nunca recibas una disculpa. Si hubo abuso o violencia, tu seguridad va primero y conviene acompañamiento profesional.","pasos":["Identificar exactamente qué te dolió.","Separar el hecho de la interpretación.","Reconocer las emociones que siguen ahí.","Comprender el contexto del otro sin justificarlo.","Dejar de alimentar el resentimiento (rumiación, conversaciones repetidas).","Poner límites saludables.","Aceptar que quizá no habrá disculpa.","Decidir libremente si mantienes o terminas la relación."],"senales":["Piensas menos en lo ocurrido.","Ya no deseas que le vaya mal.","Tus límites están claros.","Has decidido qué relación quieres, sin que el rencor decida por ti."],"refs":[["Enright, modelo de 4 fases (descubrir, decidir, trabajar, profundizar)","c"],["Worthington, modelo REACH","c"],["Luskin, Forgive for Good (2002)","c"],["Séneca, Sobre la ira","f"],["Dalai Lama, compasión","e"]]},"c":{"t":"Aceptar la vida","short":"La vida","col":"#432A86","d":"Dejar de luchar mentalmente contra lo que ya ocurrió y no dependía de ti: pérdidas, fracasos, injusticias o cambios inesperados.","incluye":["Pérdidas personales","Oportunidades que no llegaron","Fracasos","Experiencias injustas","Situaciones familiares difíciles","Cambios inesperados","Decisiones de otros que afectaron tu vida","Expectativas que no se cumplieron","Situaciones que no puedes cambiar"],"clave":"Aceptar no es resignarse. Aceptar es reconocer la realidad tal como es para poder actuar desde ahí; resignarse es rendirse y dejar de actuar. No hace falta encontrar algo positivo en todo sufrimiento: algunas cosas solo duelen, y basta con que dejen de decidir tu futuro.","pasos":["Distinguir lo que depende de ti de lo que no (Epicteto).","Nombrar la pérdida y permitir el duelo.","Notar los «debería haber sido» y soltarlos poco a poco.","Elegir qué haces hoy con lo que sí depende de ti.","Si surge, reconocer un aprendizaje, sin forzarlo."],"senales":["Hablas de lo ocurrido como algo pasado.","Has dejado de buscar culpables.","Has vuelto a hacer planes.","Sientes tristeza sin desesperación."],"refs":[["Epicteto, Enquiridión","f"],["Marco Aurelio, Meditaciones","f"],["Terapia de aceptación y compromiso (Hayes)","c"],["Frankl, El hombre en busca de sentido","f"],["Thich Nhat Hanh y Eckhart Tolle, aceptación y presencia","e"]]}},"emos":["Enfado","Tristeza","Rencor","Culpa","Vergüenza","Miedo","Decepción","Humillación","Impotencia","Ansiedad","Soledad","Nostalgia"],"ant":[["semanas","Semanas"],["meses","Meses"],["1-5","1 a 5 años"],["5+","Más de 5 años"]],"rep":["Casi nada","Algo","Bastante","Mucho","Lo condiciona todo"],"preguntas":[["esperaba","¿Qué esperaba de esa persona o situación?"],["necesidad","¿Qué necesidad emocional no fue atendida?"],["pensamientos","¿Qué pensamientos repito cuando lo recuerdo?"],["perdi","¿Qué siento que perdí?"],["sigo","¿Qué sigo esperando todavía?"],["condiciona","¿Qué parte de mi vida sigue condicionada por esto?"],["necesitaria","¿Qué necesitaría para empezar a liberarme?"]],"evdims":[{"id":"reconocer","n":"Reconocer el dolor","b":["Niego o evito lo que me dolió.","Lo intuyo pero me cuesta nombrarlo.","Sé qué me dolió en algunas situaciones.","Nombro con claridad lo que me dolió y lo que siento.","Reconozco mi dolor incluso cuando es incómodo, sin exagerarlo ni minimizarlo."]},{"id":"aceptar","n":"Aceptar lo sucedido","b":["Lucho constantemente contra lo que pasó.","A ratos lo acepto, pero vuelvo a pelearme con ello.","Acepto los hechos, aunque me cuesta.","Lo acepto la mayor parte del tiempo y actúo desde ahí.","Lo acepto sin resignarme y decido qué hacer con mi vida."]},{"id":"resentimiento","n":"Libre de resentimiento","b":["El rencor me ocupa casi todo el tiempo.","El rencor aparece a menudo y con fuerza.","Aparece a veces, con menos intensidad.","Aparece poco y se va pronto.","Apenas aparece y no dirige mis decisiones."]},{"id":"autocritica","n":"Libre de autocastigo","b":["Me castigo constantemente por el pasado.","Me juzgo con dureza a menudo.","Alterno la autocrítica con algo de comprensión.","Me trato con comprensión la mayor parte del tiempo.","Asumo mis errores sin castigarme."]},{"id":"responsabilidad","n":"Asumir responsabilidades","b":["Culpo a otros o me culpo de todo.","Me cuesta ver qué parte era mía.","Distingo mi parte en algunas situaciones.","Asumo mi parte y reparo cuando puedo.","Asumo lo que me toca, reparo y no cargo con lo ajeno."]},{"id":"limites","n":"Poner límites","b":["Permito que se repita lo que me dañó.","Sé qué no quiero, pero no lo digo.","Pongo algunos límites, con dificultad.","Pongo límites claros la mayoría de las veces.","Mantengo mis límites con calma, sin culpa."]},{"id":"rumiacion","n":"Menos vueltas al pasado","b":["Le doy vueltas casi todo el día.","Le doy vueltas varias veces al día.","Aparece a diario, pero puedo cortarlo.","Aparece algunas veces por semana.","Rara vez le doy vueltas."]},{"id":"recordar","n":"Recordar sin quedar atrapado","b":["Recordarlo me desborda.","Recordarlo me afecta durante horas.","Me afecta, pero me recupero en un rato.","Lo recuerdo con algo de tristeza que pasa pronto.","Lo recuerdo con serenidad, aunque a veces duela."]},{"id":"compasion","n":"Compasión hacia mí y hacia otros","b":["No siento compasión por nadie implicado, ni por mí.","Siento algo de compasión, solo a ratos.","Puedo comprender a alguna de las partes.","Siento compasión por mí y empiezo a comprender al otro.","Me trato con compasión y puedo comprender al otro sin justificarlo."]}],"refs":[["Enright y Fitzgibbons, Forgiveness Therapy (2015)","c"],["Worthington, Forgiveness and Reconciliation (2006); modelo REACH","c"],["Wade, Hoyt, Kidwell y Worthington, metaanálisis de intervenciones de perdón (2014)","c"],["Luskin, Forgive for Good (2002)","c"],["McCullough, rumiación y perdón (2007)","c"],["Neff, autocompasión (2003)","c"],["Beck, terapia cognitiva","c"],["Arendt, La condición humana (1958): el perdón como posibilidad de comenzar de nuevo","f"],["Nietzsche, La genealogía de la moral: el resentimiento","f"],["Séneca, Sobre la ira; Epicteto, Enquiridión; Marco Aurelio, Meditaciones","f"],["Confucio, Analectas (shu, reciprocidad)","f"],["Thich Nhat Hanh, La ira (2001)","e"],["Dalai Lama y Tutu, El libro de la alegría (2016)","e"],["Tolle, El poder del ahora","e"],["Robbins, Dyer, Walsch y Hay: propuestas de crecimiento personal","o"]]};
var PDM_EJ = [{"id":"reconocer","n":"Reconocer el dolor","dim":"t","dur":10,"obj":"Identificar una experiencia que todavía te genera malestar y nombrar las emociones que siguen ahí.","desc":"No se puede soltar lo que no se ha mirado. Este ejercicio pone nombre a lo que duele, sin juzgarlo.","pasos":["Elige una experiencia de intensidad tolerable (empieza por algo de 3 a 6 sobre 10).","Describe en pocas frases qué ocurrió, como si lo contara una cámara.","Escribe las emociones que aparecen ahora al recordarlo.","Puntúa del 0 al 10 cuánto te pesa hoy."],"preguntas":["¿Qué ocurrió?","¿Qué emociones aparecen al recordarlo?","¿Dónde lo noto en el cuerpo?"],"resultado":"Una descripción clara de lo que te pesa y de lo que sientes, que será el punto de partida.","precaucion":"Si el recuerdo te desborda, para, respira y elige una experiencia más leve. Ante trauma, abuso o violencia, trabájalo con un profesional."},{"id":"hechos","n":"Separar los hechos de las interpretaciones","dim":"t","dur":12,"obj":"Distinguir lo que ocurrió objetivamente del significado que le has dado.","desc":"Basado en la terapia cognitiva (Beck) y en Epicteto: no nos perturban solo los hechos, sino lo que pensamos de ellos.","pasos":["Escribe solo los hechos observables: quién, qué, cuándo, qué palabras.","Escribe ahora tu interpretación: qué crees que significa, qué crees que pensaba el otro.","Pregúntate qué otras interpretaciones serían posibles.","Valora cuál es más probable con los datos que tienes."],"preguntas":["Solo los hechos:","Mi interpretación:","Otra interpretación posible:"],"resultado":"Ver qué parte del dolor viene del hecho y qué parte de lo que te cuentas sobre él.","precaucion":"Revisar la interpretación no es negar el daño. Si el hecho fue grave, la interpretación «me hicieron daño» es correcta."},{"id":"expectativas","n":"Reconocer las expectativas","dim":"b","dur":10,"obj":"Identificar qué esperabas de la otra persona y por qué su conducta te afectó tanto.","desc":"Gran parte del dolor viene de la distancia entre lo que esperábamos y lo que ocurrió. Algunas expectativas eran justas; otras, quizá nunca se acordaron.","pasos":["Escribe qué esperabas de esa persona.","Pregúntate si esa expectativa era explícita o la diste por hecha.","Identifica la necesidad que había detrás (respeto, cuidado, lealtad…).","Decide si esa expectativa sigue teniendo sentido hoy."],"preguntas":["¿Qué esperaba?","¿Qué necesidad había detrás?","¿Sigo esperando algo de esa persona?"],"resultado":"Entender por qué te dolió y qué necesidad tuya merece atención, con o sin esa persona.","precaucion":"No se trata de culparte por haber esperado algo: muchas expectativas eran legítimas."},{"id":"control","n":"Lo que dependía de mí","dim":"t","dur":12,"obj":"Diferenciar qué dependía de ti, qué dependía de otros y qué estaba fuera de control.","desc":"Inspirado en la dicotomía del control de Epicteto. Pone cada parte del peso en su sitio.","pasos":["Dibuja tres columnas: Dependía de mí · Dependía de otros · Nadie lo controlaba.","Reparte en ellas los elementos de la situación.","Revisa la columna «de mí»: ¿qué podías saber o hacer de verdad en ese momento?","Escribe qué depende de ti hoy."],"preguntas":["Dependía de mí:","Dependía de otros:","Nadie lo controlaba:","¿Qué depende de mí hoy?"],"resultado":"Una responsabilidad proporcionada: ni cargar con todo ni negar tu parte.","precaucion":"Si sufriste abuso, la responsabilidad del daño no era tuya."},{"id":"autocompasion","n":"Pausa de autocompasión","dim":"a","dur":5,"obj":"Tratarte con comprensión sin negar tus errores ni evitar tus responsabilidades.","desc":"Basada en la autocompasión de Kristin Neff: atención plena, humanidad compartida y amabilidad hacia uno mismo.","pasos":["Piensa en algo de lo que te culpas. Nota el malestar.","Dite: «Esto es un momento difícil» (atención plena).","Dite: «Equivocarse es humano; no soy el único» (humanidad compartida).","Ponte una mano en el pecho y dite: «Que pueda tratarme con amabilidad» (amabilidad).","Pregúntate qué te diría alguien que te quiere."],"preguntas":["¿Qué me diría alguien que me quiere?","¿Qué necesito ahora?"],"resultado":"Bajar el volumen de la autocrítica para poder mirar el error con claridad.","precaucion":"Si te resulta muy difícil ser amable contigo, empieza imaginando que hablas a un amigo."},{"id":"carta","n":"Carta de liberación","dim":"t","dur":20,"obj":"Expresar lo que sientes por escrito, sin necesidad de enviarlo.","desc":"La escritura expresiva (Pennebaker) ayuda a ordenar y procesar experiencias dolorosas.","pasos":["Dirige la carta a la persona (o a ti, o a la vida).","Escribe qué pasó y cómo te afectó.","Escribe lo que necesitabas y no recibiste.","Escribe qué quieres hacer ahora con esto (soltarlo, poner límites, tomar distancia).","Guárdala o destrúyela. No hace falta enviarla."],"preguntas":["Mi carta:"],"resultado":"Sacar fuera lo que estaba dentro y ver con más claridad lo que necesitas.","precaucion":"No la envíes en caliente. Si decides comunicar algo, hazlo días después y solo si es seguro."},{"id":"resentimiento","n":"Transformar el resentimiento","dim":"b","dur":10,"obj":"Identificar los pensamientos que mantienen vivo el dolor y relacionarte con ellos de otra manera.","desc":"La rumiación mantiene el rencor (McCullough). Aquí aprendes a notar el pensamiento sin seguirlo.","pasos":["Escribe las frases que te repites cuando lo recuerdas.","Detecta cuál es la más frecuente.","Cuando aparezca, nómbrala: «Ahí está otra vez la historia de…».","Pregúntate si darle vueltas te está ayudando a algo.","Redirige la atención a una acción concreta del presente."],"preguntas":["Las frases que me repito:","¿Qué me aporta darle vueltas? ¿Qué me cuesta?"],"resultado":"Que el pensamiento aparezca con menos fuerza y durante menos tiempo.","precaucion":"No intentes suprimir el pensamiento a la fuerza: suele volver más."},{"id":"limites","n":"Establecer límites","dim":"b","dur":15,"obj":"Identificar qué comportamientos no quieres volver a permitir y qué decisiones protegen tu bienestar.","desc":"Perdonar no es exponerse de nuevo al daño. Los límites hacen posible el perdón.","pasos":["Escribe qué conductas no aceptarás más.","Decide qué harás si vuelven a ocurrir.","Escribe cómo lo comunicarías, si es seguro hacerlo, en una frase clara y sin ataques.","Elige una primera decisión concreta."],"preguntas":["Lo que no volveré a permitir:","Qué haré si ocurre:","Mi primera decisión:"],"resultado":"Sentirte más seguro y menos obligado a vigilar o a guardar rencor.","precaucion":"Si la relación es peligrosa, prioriza tu seguridad y busca apoyo profesional o llama al 016 (violencia de género) o al 112."},{"id":"aprendizaje","n":"Lo que aprendí","dim":"t","dur":10,"obj":"Reconocer qué has aprendido y qué harías distinto en el futuro.","desc":"Extraer un aprendizaje ayuda a integrar la experiencia, sin obligarte a ver algo positivo en todo.","pasos":["Escribe qué sabes hoy que no sabías entonces.","Escribe qué harías distinto si ocurriera algo parecido.","Si no encuentras nada, está bien: escribe solo qué necesitas ahora."],"preguntas":["Lo que sé ahora:","Lo que haría distinto:"],"resultado":"Que la experiencia te deje algo útil en lugar de solo una herida.","precaucion":"No es obligatorio agradecer lo que te hizo daño."},{"id":"liberacion","n":"Liberación consciente","dim":"t","dur":8,"obj":"Reconocer que el pasado no puede cambiarse, pero sí tu relación actual con él.","desc":"Práctica de reflexión inspirada en la aceptación (ACT) y en la idea de Arendt del perdón como comienzo.","pasos":["Siéntate, respira tres veces despacio.","Di en voz baja: «Esto ocurrió. No puedo cambiarlo».","Di: «Puedo elegir cómo vivo a partir de hoy».","Escribe una cosa que harás hoy que no esté decidida por lo que pasó."],"preguntas":["Lo que elijo hacer hoy:"],"resultado":"Una sensación de margen de decisión en el presente.","precaucion":"Si aparecen emociones intensas, permítelas; no tienes que soltarlo hoy."},{"id":"reach","n":"Los 5 pasos REACH","dim":"b","dur":25,"obj":"Recorrer el modelo REACH de Worthington con una ofensa concreta.","desc":"Uno de los modelos de perdón con más investigación. R: recordar el daño; E: empatizar; A: regalo altruista; C: comprometerse; H: mantener.","pasos":["Recordar el daño de forma objetiva, sin culparte ni demonizar al otro.","Empatizar: imagina qué pensaba y sentía la otra persona, sin justificarla.","Regalo altruista: recuerda una vez en que tú fuiste perdonado y cómo te sentiste.","Comprométete: escribe «hoy decido trabajar el perdón hacia…».","Mantén: cuando vuelvan las dudas, relee lo que escribiste."],"preguntas":["Recordar:","Empatizar:","Una vez en que me perdonaron:","Mi compromiso:"],"resultado":"Pasar del perdón decisional al inicio del emocional.","precaucion":"Si aún estás en peligro o el daño continúa, este no es el momento: primero, protegerte."},{"id":"enright","n":"Descubrir el coste del rencor","dim":"b","dur":12,"obj":"Ver cómo el resentimiento afecta a tu vida, primera fase del modelo de Enright.","desc":"Enright propone empezar por descubrir el impacto de la ofensa en uno mismo; muchas personas deciden perdonar al ver cuánto les cuesta no hacerlo.","pasos":["Escribe cuánto tiempo y energía dedicas a esto.","Escribe cómo afecta a tu salud, a tu sueño y a otras relaciones.","Escribe qué harías con esa energía si la recuperaras."],"preguntas":["Lo que me cuesta el rencor:","Qué haría con esa energía:"],"resultado":"Una motivación propia, no impuesta, para trabajar el perdón.","precaucion":"No se trata de culparte por sentir rencor: es una reacción comprensible."},{"id":"reparar","n":"Plan de reparación","dim":"a","dur":15,"obj":"Pasar de la culpa a la acción: reparar cuando sea posible y seguro.","desc":"La culpa sana impulsa a reparar. El autocastigo, en cambio, no repara nada.","pasos":["Escribe a quién afectó tu error y cómo.","Piensa qué reparación sería útil para esa persona (no para aliviarte a ti).","Valora si contactar es oportuno y seguro para ella.","Si no es posible reparar directamente, elige una reparación simbólica o hacia otros."],"preguntas":["A quién afectó y cómo:","Qué reparación haré:","Cuándo:"],"resultado":"Sentir que has hecho lo que estaba en tu mano.","precaucion":"Respeta si la otra persona no quiere contacto."},{"id":"culpa","n":"Culpa o vergüenza","dim":"a","dur":10,"obj":"Distinguir entre «hice algo mal» (culpa) y «soy malo» (vergüenza).","desc":"La culpa se centra en la conducta y se asocia con reparar; la vergüenza se centra en la identidad y se asocia con esconderse (Tangney).","pasos":["Escribe la frase que te dices sobre lo que hiciste.","Detecta si habla de tu conducta o de tu persona.","Reescríbela hablando solo de la conducta.","Añade qué harás distinto."],"preguntas":["Lo que me digo:","Reescrito sobre la conducta:"],"resultado":"Asumir el error sin que defina quién eres.","precaucion":"Si la vergüenza es muy intensa y constante, habla con un profesional."},{"id":"quienfui","n":"Carta a quien fui","dim":"a","dur":15,"obj":"Aceptar a la persona que fuiste, con lo que sabías entonces.","desc":"Muchos errores se tomaron con menos información, experiencia o recursos de los que tienes hoy.","pasos":["Escribe a tu yo de entonces.","Describe lo que vivía, lo que sabía y lo que no.","Dile lo que hoy comprendes de por qué actuó así.","Dile qué te llevas de él o ella."],"preguntas":["Mi carta a quien fui:"],"resultado":"Más comprensión hacia tu historia, sin justificar lo que estuvo mal.","precaucion":"Si aparece mucho dolor de infancia, considera hacerlo acompañado."},{"id":"expectpropias","n":"Mis expectativas incumplidas","dim":"a","dur":10,"obj":"Revisar las metas o expectativas sobre ti mismo que no se cumplieron.","desc":"A veces lo que no nos perdonamos es no haber llegado a donde esperábamos.","pasos":["Escribe qué esperabas haber logrado.","Escribe de dónde venía esa expectativa (tú, tu familia, la sociedad).","Pregúntate si sigue siendo tuya.","Escribe qué quieres hoy, desde tu situación real."],"preguntas":["Lo que esperaba de mí:","De dónde venía:","Lo que quiero hoy:"],"resultado":"Soltar metas que ya no son tuyas y elegir otras posibles.","precaucion":"Ajustar una expectativa no es rendirse."},{"id":"duelo","n":"Nombrar la pérdida","dim":"c","dur":15,"obj":"Reconocer lo que perdiste para poder hacer el duelo.","desc":"Las pérdidas no nombradas se quedan sin procesar. Este ejercicio da espacio a la tristeza.","pasos":["Escribe qué perdiste (una persona, una oportunidad, una etapa, una idea de cómo sería tu vida).","Escribe qué echas de menos de ello.","Escribe qué te gustaría conservar (un recuerdo, un valor, una costumbre).","Haz un pequeño gesto simbólico de despedida, si te ayuda."],"preguntas":["Lo que perdí:","Lo que echo de menos:","Lo que quiero conservar:"],"resultado":"Sentir la tristeza con menos lucha.","precaucion":"El duelo no tiene plazos. Si la tristeza te impide funcionar durante semanas, pide ayuda."},{"id":"deberia","n":"Soltar los «debería haber sido»","dim":"c","dur":10,"obj":"Detectar la lucha mental contra lo que ya ocurrió.","desc":"Frases como «esto no debería haber pasado» son comprensibles, pero mantienen la pelea con la realidad (ACT).","pasos":["Escribe tus «debería» y «no debería» sobre lo ocurrido.","Al lado de cada uno escribe: «Ocurrió así, y me duele que…».","Nota si cambia algo en el cuerpo al leerlo."],"preguntas":["Mis «debería»:","Reescritos:"],"resultado":"Menos tensión al pensar en lo ocurrido.","precaucion":"Aceptar no significa estar de acuerdo con lo que pasó."},{"id":"aceptarresignar","n":"Aceptar sin resignarme","dim":"c","dur":10,"obj":"Diferenciar lo que hay que aceptar de lo que todavía puedes cambiar.","desc":"Aceptar es el punto de partida para actuar; resignarse es dejar de actuar.","pasos":["Escribe lo que no puedes cambiar de esta situación.","Escribe lo que sí puedes hacer a partir de ahora.","Elige una acción pequeña para esta semana."],"preguntas":["Lo que acepto:","Lo que sí puedo hacer:","Mi acción de esta semana:"],"resultado":"Pasar de la queja o la parálisis a una acción posible.","precaucion":"Algunas situaciones requieren tiempo antes de poder actuar."},{"id":"sentido","n":"Buscar sentido, sin forzarlo","dim":"c","dur":12,"obj":"Explorar si la experiencia puede tener algún significado para ti hoy.","desc":"Frankl propuso que podemos elegir nuestra actitud ante lo que no podemos cambiar. No es obligatorio encontrar un sentido.","pasos":["Pregúntate qué te importa más desde que ocurrió.","Pregúntate si esta experiencia podría servir para ayudar a alguien.","Si no encuentras nada, escribe: «Todavía no, y está bien»."],"preguntas":["Lo que me importa más ahora:","¿Podría servir a alguien?"],"resultado":"Abrir la puerta a un significado, si llega.","precaucion":"Nadie debe decirte qué sentido tiene tu sufrimiento."},{"id":"humanidad","n":"Ver a la persona, no solo la ofensa","dim":"b","dur":10,"obj":"Ampliar la imagen de quien te dañó para comprender sin justificar.","desc":"Enright y Worthington incluyen la empatía y la «replanteamiento» de la persona como pasos centrales.","pasos":["Escribe tres datos de la historia o las circunstancias de esa persona.","Escribe qué heridas o limitaciones podían influir en su conducta.","Escribe: «Comprendo que…, y aun así no estuvo bien que…»."],"preguntas":["Lo que sé de su historia:","Comprendo que… y aun así…"],"resultado":"Pasar de ver un enemigo a ver a una persona limitada que te dañó.","precaucion":"Si es alguien que te sigue dañando, prioriza tus límites antes que la empatía."},{"id":"sindisculpa","n":"Aceptar que no habrá disculpa","dim":"b","dur":10,"obj":"Dejar de esperar la disculpa o la explicación del otro para recuperar tu paz.","desc":"Mientras esperas la disculpa, tu tranquilidad depende del otro. Aquí escribes la disculpa que necesitabas.","pasos":["Escribe la disculpa que te habría gustado recibir.","Léela despacio.","Escribe: «Puede que nunca la reciba. Mi paz no depende de ello»."],"preguntas":["La disculpa que necesitaba:"],"resultado":"Recuperar la sensación de que tu bienestar depende de ti.","precaucion":"Puede traer tristeza; es parte del proceso."},{"id":"diario","n":"Registro de rumiación","dim":"t","dur":3,"obj":"Medir cuántas veces vuelve el recuerdo y qué lo dispara.","desc":"Observar la rumiación es el primer paso para reducirla.","pasos":["Cada vez que vuelva el pensamiento, anota la hora y qué lo disparó.","Por la noche, cuenta cuántas veces apareció.","Busca patrones: lugares, personas, momentos del día."],"preguntas":["Veces hoy y qué lo disparó:"],"resultado":"Conocer tus disparadores para prepararte ante ellos.","precaucion":"Si las vueltas son constantes y te impiden dormir o trabajar, consulta con un profesional."},{"id":"decidir","n":"Decidir sobre la relación","dim":"b","dur":15,"obj":"Decidir libremente si mantienes, cambias o terminas una relación.","desc":"Perdonar y reconciliarse son decisiones distintas. Esta se toma con la cabeza fría.","pasos":["Escribe qué te aporta la relación y qué te cuesta.","Escribe si la otra persona ha reconocido el daño y ha cambiado.","Elige una opción: mantener, mantener con límites, distanciarte o terminar.","Escribe el primer paso."],"preguntas":["Lo que aporta y lo que cuesta:","Mi decisión:","Primer paso:"],"resultado":"Una decisión propia, no dictada por la culpa ni por el rencor.","precaucion":"Nunca es recomendable retomar una relación en la que corres peligro."}];
var PDM_MED = [{"id":"m1","n":"Perdonarme a mí","min":12,"obj":"Tratarte con compasión ante un error del pasado, sin negarlo ni castigarte.","fund":"Basada en la autocompasión de Kristin Neff y en la terapia centrada en la compasión de Paul Gilbert. Hay investigación que asocia la autocompasión con menos autocrítica y rumiación.","prep":"Siéntate cómodo en un lugar tranquilo. Elige un error de intensidad moderada, no el más doloroso. Puedes parar cuando quieras.","guion":[{"t":"Cierra los ojos o deja la mirada baja. Respira despacio tres veces y nota el apoyo del cuerpo en la silla.","s":45},{"t":"Trae a la mente el error que has elegido. No hace falta revivirlo con detalle; basta con recordarlo. Nota qué sientes y dónde lo notas en el cuerpo.","s":60},{"t":"Reconoce en silencio: «Esto me duele. Me equivoqué y me importa». Deja que la emoción esté, sin empujarla.","s":60},{"t":"Recuerda que equivocarse es humano. Millones de personas han sentido esta misma culpa. No estás solo en esto.","s":60},{"t":"Imagina a tu yo de entonces. Mira lo que vivía, lo que sabía y lo que no. Si puedes, míralo con la misma comprensión que tendrías con un amigo.","s":75},{"t":"Pon una mano en el pecho. Dite despacio: «Que pueda asumir mi responsabilidad sin castigarme. Que pueda aprender. Que pueda tratarme con amabilidad».","s":75},{"t":"Pregúntate: ¿hay algo que pueda reparar? No hace falta responder ahora; deja que la pregunta repose.","s":60},{"t":"Vuelve a la respiración. Nota cómo está ahora el cuerpo. Mueve los dedos y, cuando quieras, abre los ojos.","s":45}],"reflex":["¿Qué sentí al hablarme con amabilidad?","¿Hay algo que pueda reparar?"],"frases":["Me equivoqué, y no soy solo mi error.","Puedo asumir mi responsabilidad sin castigarme.","Hoy sé cosas que entonces no sabía."],"cierre":"Bebe agua y anota una frase de lo que te llevas. Si ha aparecido mucho malestar, haz algo que te calme (caminar, hablar con alguien)."},{"id":"m2","n":"Perdonar a otra persona","min":15,"obj":"Reducir el resentimiento hacia alguien que te hizo daño, comprendiendo sin justificar y manteniendo tus límites.","fund":"Inspirada en el modelo REACH de Worthington y en la meditación de bondad amorosa (metta) de la tradición budista. La bondad amorosa tiene investigación sobre emociones positivas; las frases de buenos deseos son una práctica espiritual, no un tratamiento.","prep":"Elige a alguien que te haya dañado de forma moderada. No elijas a quien te maltrató o abusó de ti para esta práctica. Puedes parar en cualquier momento.","guion":[{"t":"Respira despacio. Siente los pies en el suelo y el peso del cuerpo. Estás a salvo, aquí y ahora.","s":45},{"t":"Empieza por ti. Dite: «Que esté en paz. Que me libere del sufrimiento». Repítelo dos veces.","s":60},{"t":"Trae a la mente a la persona, a una distancia cómoda, como si la vieras lejos. Si te incomoda, imagínala aún más lejos o detrás de un cristal.","s":60},{"t":"Recuerda lo que ocurrió sin entrar en detalles. Reconoce: «Me hiciste daño. Me dolió». Tu dolor es válido.","s":60},{"t":"Ahora mira a esa persona con más perspectiva. ¿Qué miedos, heridas o limitaciones podía tener? No para justificarla, sino para ver a una persona completa.","s":75},{"t":"Recuerda una vez en que tú hiciste daño a alguien y fuiste perdonado. Nota cómo te sentiste.","s":60},{"t":"Si te sientes preparado, dile en silencio: «Elijo no cargar más con este rencor. Mantengo mis límites. Que puedas encontrar tu camino». Si no estás preparado, dite: «Todavía no, y está bien».","s":75},{"t":"Deja ir la imagen de la persona. Vuelve a ti: «Que esté en paz. Que esté a salvo».","s":45},{"t":"Respira tres veces. Nota el cuerpo. Abre los ojos cuando quieras.","s":30}],"reflex":["¿Cómo cambió lo que siento al ver a la persona completa?","¿Qué límite quiero mantener?"],"frases":["Comprendo, y no justifico.","Mi paz no depende de su disculpa.","Puedo perdonar y mantener mis límites."],"cierre":"Anota cómo está tu resentimiento del 0 al 10. No esperes que desaparezca en una sesión: el perdón emocional lleva tiempo."},{"id":"m3","n":"Soltar el resentimiento y el dolor","min":10,"obj":"Relacionarte de otra manera con los pensamientos y emociones que mantienen vivo el dolor.","fund":"Basada en la atención plena (mindfulness) y en la defusión de la terapia de aceptación y compromiso. La investigación asocia el mindfulness con menos rumiación.","prep":"No necesitas elegir un recuerdo concreto. Trabajarás con lo que aparezca, a una intensidad tolerable.","guion":[{"t":"Siéntate con la espalda recta y relajada. Lleva la atención a la respiración, sin cambiarla.","s":60},{"t":"Deja que aparezca un pensamiento relacionado con lo que te dolió. Obsérvalo como si fuera una frase escrita en una pantalla.","s":60},{"t":"Añádele delante: «Estoy teniendo el pensamiento de que…». Nota cómo cambia un poco la distancia.","s":60},{"t":"Busca en el cuerpo dónde está la emoción: pecho, garganta, estómago. Respira hacia esa zona, como si le hicieras espacio.","s":75},{"t":"Imagina que tus pensamientos son hojas que caen en un río. Pon cada pensamiento sobre una hoja y deja que el agua se la lleve. Si vuelve, déjalo en otra hoja.","s":90},{"t":"Si aparece mucho malestar, abre los ojos, mira a tu alrededor y nombra cinco cosas que ves. Puedes volver o terminar aquí.","s":30},{"t":"Vuelve a la respiración. Dite: «Los pensamientos van y vienen. Yo no soy mis pensamientos».","s":45},{"t":"Estira el cuerpo y abre los ojos.","s":20}],"reflex":["¿Qué pensamiento apareció más?","¿Cambió algo al verlo como un pensamiento?"],"frases":["Estoy teniendo el pensamiento de que…","No tengo que seguir cada pensamiento.","Puedo sentir sin quedarme atrapado."],"cierre":"Haz una actividad que te conecte con el presente: caminar, ducharte, cocinar con atención."},{"id":"m4","n":"Aceptar el pasado","min":12,"obj":"Dejar de luchar contra lo que ocurrió y no dependía de ti, y abrir espacio a lo que puedes elegir hoy.","fund":"Inspirada en la aceptación de la terapia de aceptación y compromiso, en la dicotomía del control de Epicteto y en la presencia de Eckhart Tolle (esto último, enseñanza espiritual).","prep":"Piensa en una situación que no podías controlar (una pérdida, un cambio, una oportunidad que no llegó). Elige algo que puedas sostener.","guion":[{"t":"Respira despacio. Nota los sonidos a tu alrededor y la temperatura del aire. Estás en el presente.","s":45},{"t":"Trae a la mente la situación. Reconoce: «Esto ocurrió. Ojalá no hubiera sido así».","s":60},{"t":"Nota la lucha: los «debería», el deseo de que fuera distinto. Obsérvala sin juzgarla; es comprensible.","s":60},{"t":"Imagina que sostienes esa situación entre las manos. Siente su peso. No tienes que soltarla; solo deja de apretar un poco.","s":75},{"t":"Dite: «No puedo cambiar lo que pasó. Puedo elegir qué hago hoy».","s":45},{"t":"Imagina un día de tu vida dentro de un año en el que esto ya no decide por ti. ¿Qué estás haciendo? ¿Con quién estás?","s":90},{"t":"Elige un pequeño paso hacia esa vida que puedas dar esta semana.","s":45},{"t":"Respira tres veces y abre los ojos cuando quieras.","s":30}],"reflex":["¿Qué parte de esto acepto ya?","¿Qué paso daré esta semana?"],"frases":["Acepto lo que ocurrió; no me rindo.","El pasado no cambia; mi relación con él, sí.","Elijo qué hago hoy."],"cierre":"Anota el paso que elegiste y cuándo lo darás."}];
var PDM_PROG = {"sems":[{"n":1,"t":"Reconocimiento y comprensión","d":"Identificar experiencias, emociones, resentimientos y culpas pendientes."},{"n":2,"t":"Aceptación y responsabilidad","d":"Comprender lo sucedido, distinguir responsabilidades y trabajar las expectativas."},{"n":3,"t":"Compasión y liberación","d":"Desarrollar autocompasión, empatía y otra forma de relacionarte con los recuerdos."},{"n":4,"t":"Integración y evolución","d":"Consolidar lo aprendido, poner límites, tomar decisiones y construir una relación más sana con el pasado."}],"dias":[{"sem":1,"tema":"Qué es perdonar","conc":"Perdonar es soltar el resentimiento, no olvidar, ni justificar, ni volver a la relación. Es una opción, no una obligación.","ej":"","pregs":["¿Qué creía que significaba perdonar?","¿Qué me frenaba de esa idea?"],"accion":"Lee en Descripción las preguntas frecuentes y lo que el perdón no es.","min":10},{"sem":1,"tema":"Mi mapa de perdones","conc":"Antes de trabajar el perdón conviene saber qué hay pendiente: hacia ti, hacia otros y hacia la vida.","ej":"","pregs":["¿A quién siento que todavía no he perdonado?","¿De qué me culpo todavía?"],"accion":"Registra en «Registro» al menos dos experiencias, empezando por las menos intensas.","min":15},{"sem":1,"tema":"Reconocer el dolor","conc":"Nombrar lo que duele reduce su carga. No se puede soltar lo que no se ha mirado.","ej":"reconocer","pregs":["¿Qué fue exactamente lo que me dolió?"],"accion":"Haz el ejercicio con un perdón de intensidad media.","min":10},{"sem":1,"tema":"Las emociones que quedan","conc":"Debajo del enfado suele haber tristeza, miedo o humillación. Todas son legítimas.","ej":"","pregs":["¿Qué emoción hay debajo de mi enfado?"],"accion":"Marca en tu perdón las emociones que siguen presentes y su intensidad.","min":8},{"sem":1,"tema":"El coste del rencor","conc":"El resentimiento consume tiempo, energía y salud. Verlo ayuda a decidir si quieres seguir cargándolo.","ej":"enright","pregs":["¿Qué me está costando esto?"],"accion":"Haz el ejercicio «Descubrir el coste del rencor».","min":12},{"sem":1,"tema":"Cuánto le doy vueltas","conc":"La rumiación mantiene vivo el dolor. Medirla es el primer paso para reducirla.","ej":"diario","pregs":["¿Qué dispara el recuerdo?"],"accion":"Anota hoy cada vez que vuelva el pensamiento.","min":5},{"sem":1,"tema":"Evaluación inicial","conc":"Medimos tu punto de partida en nueve aspectos. Avanzar no es dejar de sentir: es dejar de estar atrapado.","ej":"","pregs":["¿Qué he descubierto esta semana?"],"accion":"Haz tu evaluación inicial en Biblioteca › Evaluación.","min":10},{"sem":2,"tema":"Hechos e interpretaciones","conc":"Los hechos duelen, pero lo que nos contamos sobre ellos puede multiplicar el dolor (Epicteto, Beck).","ej":"hechos","pregs":["¿Qué parte es hecho y qué parte es interpretación?"],"accion":"Haz el ejercicio con el perdón que más te pesa.","min":12},{"sem":2,"tema":"Lo que esperaba","conc":"El dolor nace muchas veces de la distancia entre lo que esperábamos y lo que ocurrió.","ej":"expectativas","pregs":["¿Qué necesidad mía no fue atendida?"],"accion":"Haz el ejercicio «Reconocer las expectativas».","min":10},{"sem":2,"tema":"Lo que dependía de mí","conc":"Poner cada parte del peso en su sitio: ni cargar con todo ni negar tu parte.","ej":"control","pregs":["¿Qué depende de mí hoy?"],"accion":"Haz el ejercicio de las tres columnas.","min":12},{"sem":2,"tema":"Culpa o vergüenza","conc":"La culpa dice «hice algo mal» y empuja a reparar. La vergüenza dice «soy malo» y empuja a esconderse.","ej":"culpa","pregs":["¿Qué me digo sobre lo que hice?"],"accion":"Reescribe una frase de vergüenza en frase de culpa sana.","min":10},{"sem":2,"tema":"Reparar","conc":"La responsabilidad auténtica busca reparar el daño; el autocastigo no repara nada.","ej":"reparar","pregs":["¿Qué reparación sería útil para la otra persona?"],"accion":"Haz tu plan de reparación (o una reparación simbólica).","min":15},{"sem":2,"tema":"Aceptar no es resignarse","conc":"Aceptar es reconocer la realidad para actuar desde ella; resignarse es dejar de actuar.","ej":"aceptarresignar","pregs":["¿Qué acepto y qué puedo cambiar?"],"accion":"Elige una acción pequeña para esta semana.","min":10},{"sem":2,"tema":"Los «debería»","conc":"Luchar mentalmente contra lo que ya pasó prolonga el sufrimiento.","ej":"deberia","pregs":["¿Qué «debería» me repito más?"],"accion":"Haz el ejercicio y escucha la meditación «Aceptar el pasado».","min":20},{"sem":3,"tema":"Autocompasión","conc":"Tratarte con comprensión no te vuelve irresponsable: te ayuda a mirar el error y cambiar (Neff).","ej":"autocompasion","pregs":["¿Qué me diría alguien que me quiere?"],"accion":"Haz la pausa de autocompasión dos veces hoy.","min":10},{"sem":3,"tema":"Perdonarme","conc":"Puedes reconocer el error, reparar y, aun así, dejar de condenarte.","ej":"m1","pregs":["¿Qué sentí al hablarme con amabilidad?"],"accion":"Escucha la meditación «Perdonarme a mí».","min":12},{"sem":3,"tema":"Quien fui","conc":"Tomaste decisiones con lo que sabías y tenías entonces.","ej":"quienfui","pregs":["¿Qué comprendo hoy de quien fui?"],"accion":"Escribe la carta a quien fuiste.","min":15},{"sem":3,"tema":"Ver a la persona completa","conc":"Comprender las circunstancias del otro no es justificarle: es ver a una persona, no solo una ofensa.","ej":"humanidad","pregs":["Comprendo que… y aun así…"],"accion":"Haz el ejercicio con alguien que te dañó de forma moderada.","min":10},{"sem":3,"tema":"El modelo REACH","conc":"Recordar, empatizar, recordar que te perdonaron, comprometerte y mantenerlo (Worthington).","ej":"reach","pregs":["¿Qué compromiso hago hoy?"],"accion":"Recorre los cinco pasos con una ofensa concreta.","min":25},{"sem":3,"tema":"Perdonar a otro","conc":"El perdón decisional puede ocurrir hoy; el emocional llega con el tiempo.","ej":"m2","pregs":["¿Cómo está mi resentimiento ahora?"],"accion":"Escucha la meditación «Perdonar a otra persona».","min":15},{"sem":3,"tema":"Soltar el resentimiento","conc":"No tienes que creerte cada pensamiento ni seguir cada recuerdo.","ej":"resentimiento","pregs":["¿Qué frase me repito más?"],"accion":"Haz el ejercicio y la meditación «Soltar el resentimiento».","min":20},{"sem":4,"tema":"La carta de liberación","conc":"Escribir lo que sientes ayuda a ordenarlo (Pennebaker).","ej":"carta","pregs":["¿Qué necesitaba decir?"],"accion":"Escribe tu carta. No hace falta enviarla.","min":20},{"sem":4,"tema":"Sin disculpa","conc":"Tu paz no puede depender de que el otro se disculpe.","ej":"sindisculpa","pregs":["¿Qué disculpa necesitaba?"],"accion":"Escribe la disculpa que te habría gustado recibir.","min":10},{"sem":4,"tema":"Mis límites","conc":"Perdonar no es exponerse de nuevo al daño. Los límites hacen posible el perdón.","ej":"limites","pregs":["¿Qué no volveré a permitir?"],"accion":"Define un límite y tu primera decisión.","min":15},{"sem":4,"tema":"Decidir sobre la relación","conc":"Perdonar y reconciliarse son decisiones distintas.","ej":"decidir","pregs":["¿Qué relación quiero tener con esa persona?"],"accion":"Toma una decisión y escribe el primer paso.","min":15},{"sem":4,"tema":"La pérdida","conc":"Algunas heridas son pérdidas que necesitan duelo.","ej":"duelo","pregs":["¿Qué quiero conservar?"],"accion":"Haz el ejercicio «Nombrar la pérdida».","min":15},{"sem":4,"tema":"El aprendizaje","conc":"Reconocer lo aprendido integra la experiencia, sin obligarte a agradecer el daño.","ej":"aprendizaje","pregs":["¿Qué haría distinto hoy?"],"accion":"Haz el ejercicio «Lo que aprendí».","min":10},{"sem":4,"tema":"El sentido","conc":"Podemos elegir nuestra actitud ante lo que no podemos cambiar (Frankl). No es obligatorio encontrar un sentido.","ej":"sentido","pregs":["¿Qué me importa más ahora?"],"accion":"Haz el ejercicio y escribe una frase de lo que te llevas.","min":12},{"sem":4,"tema":"Liberación consciente","conc":"El pasado no cambia; tu relación con él, sí (Arendt: el perdón permite comenzar de nuevo).","ej":"liberacion","pregs":["¿Qué elijo hacer hoy que no decida el pasado?"],"accion":"Haz la práctica y realiza esa acción.","min":10},{"sem":4,"tema":"Evaluación final","conc":"Compara con tu punto de partida. Avanzar no es no sentir nada: es que el pasado decida menos tu presente.","ej":"","pregs":["¿Qué ha cambiado en estos 30 días?","¿Qué quiero seguir trabajando?"],"accion":"Haz la evaluación final en Biblioteca › Evaluación y revisa tu Registro.","min":15}]};
/* Programa de 300 días: diez etapas de 30 días (cuatro fases cada una) sobre la base de 30 días.
   Cada etapa pone el foco en un tipo de perdón; el primer día la presenta, el 7 revisa la semana
   y el 30 es una evaluación de seguimiento (la del día 300, la final). */
(function(){
  var base = PDM_PROG.dias.slice(0, 30), bs = PDM_PROG.sems.slice(0, 4), sems = [], dias = [];
  var E = [
    ["Tu primer perdón", "Aprendes el método completo con algo de intensidad tolerable.", ""],
    ["Perdonarte a ti", "Aplicas el método a algo de lo que todavía te culpas.", "Elige en Registro algo de lo que te culpas y rellena su ficha."],
    ["Perdonar a otros", "Trabajas el daño que te hizo otra persona, comprendiendo sin justificar.", "Elige en Registro a una persona a la que te cuesta perdonar."],
    ["Aceptar la vida", "Trabajas algo que ocurrió y no dependía de ti: una pérdida, un fracaso o un cambio.", "Elige en Registro algo de la vida que te cuesta aceptar."],
    ["Lo que más pesa", "Vuelves a lo que todavía tiene más intensidad, con lo aprendido hasta ahora.", "Mira en Registro qué sigue pesando más y elígelo para esta etapa."],
    ["Límites y relaciones", "Te centras en los límites que te protegen y en qué relación quieres tener.", "Elige en Registro una relación en la que necesitas poner límites."],
    ["Lo que viene de lejos", "Miras experiencias antiguas, de la familia o de otras épocas, que todavía influyen.", "Elige en Registro algo antiguo que todavía influye en ti. Si es muy doloroso, hazlo acompañado."],
    ["Compasión", "Profundizas en la compasión hacia ti y la comprensión hacia los demás.", "Elige en Registro el perdón en el que más te cuesta sentir compasión."],
    ["Consolidar", "Repasas todo tu Registro y afianzas lo que ya has soltado.", "Relee tu Registro y marca en qué punto está cada perdón."],
    ["Integrar y seguir", "Conviertes lo aprendido en una forma de vivir y preparas cómo seguir.", "Relee tu Registro y elige qué prácticas quieres mantener."]
  ];
  E.forEach(function(cy, ci){
    bs.forEach(function(s0){ sems.push({n:ci*4+s0.n, t:s0.t, d:s0.d, ciclo:ci+1, ct:"Etapa "+(ci+1)+": "+cy[0]}); });
    base.forEach(function(d0, i){
      var x = JSON.parse(JSON.stringify(d0)); x.sem = ci*4+d0.sem;
      if(ci>0 && i===0){ x.tema = "Etapa "+(ci+1)+": "+cy[0]; x.ej = ""; x.conc = cy[1]+" Usas el mismo método que en la primera etapa.";
        x.pregs = ["¿Qué quiero trabajar en esta etapa?", "¿Qué he aprendido en la etapa anterior?"]; x.accion = cy[2]; }
      else if(ci>0 && i===6){ x.tema = "Revisión de la semana"; x.ej = ""; x.conc = "Mirar atrás una semana ayuda a ver cambios que en el día a día no se notan.";
        x.pregs = ["¿Qué ha cambiado esta semana?"]; x.accion = "Compara en Registro cuánto te pesa hoy con hace una semana."; }
      else if(ci===9 && i===28){ x.tema = "Mi plan para seguir"; x.ej = ""; x.conc = "Terminar el programa no es dejar de practicar. Elegir pocas prácticas y mantenerlas es lo que sostiene el cambio.";
        x.pregs = ["¿Qué prácticas mantendré después de los 300 días?"]; x.accion = "Escribe las dos o tres prácticas que vas a mantener."; }
      else if(i===29 && ci<9){ x.tema = "Evaluación de seguimiento"; x.ej = ""; x.conc = "Mide cómo vas en los nueve aspectos y compáralo con tu punto de partida. Perdonar es un proceso con altibajos.";
        x.pregs = ["¿Qué ha cambiado en esta etapa?", "¿Qué quiero trabajar en la siguiente?"]; x.accion = "Haz una evaluación en Biblioteca › Evaluación."; }
      else if(i===29 && ci===9){ x.pregs = ["¿Qué ha cambiado en estos 300 días?", "¿Qué quiero seguir practicando?"]; }
      else if(ci>0 && x.conc){ x.conc = "Con lo que trabajas en esta etapa: "+x.conc.charAt(0).toLowerCase()+x.conc.slice(1); }
      dias.push(x);
    });
  });
  PDM_PROG.sems = sems; PDM_PROG.dias = dias;
})();
var PDM_EJ_IDX = {}; PDM_EJ.forEach(function(e){ PDM_EJ_IDX[e.id] = e; });
var PDM_MED_IDX = {}; PDM_MED.forEach(function(m){ PDM_MED_IDX[m.id] = m; m.min = Math.max(1, Math.round(m.guion.reduce(function(t, g){ return t+g.s; }, 0)/60)); });
var PDM_DIM_T = {t:"Todas", a:"A ti", b:"A otros", c:"La vida"};
var PDM_VUELTAS = ["Nada","Pocas veces","Varias veces","Muchas veces"];
var PDM_ESTADOS = [["activa","Me pesa"],["trabajando","La estoy trabajando"],["liberada","Ya no me ata"]];
var PDM_REF_T = {f:["Filosofía","is-f"], c:["Investigación","is-c"], e:["Espiritual","is-e"], o:["Divulgación","is-o"]};
var PDM_INICIO_CARDS = [
  {id:"descripcion", label:"Descripción", icon:"info", color:"#D3C5F1"},
  {id:"actividades", label:"Meditaciones", icon:"play", color:"#BFA9EA"},
  {id:"heridas", label:"Registro", icon:"heart", color:"#A98BE0"},
  {id:"hoy", label:"Tareas diarias", icon:"edit", color:"#8E6AD6"},
  {id:"ejercicios", label:"Ejercicios", icon:"book", color:"#7A56C8"},
  {id:"resultados", label:"Resultados", icon:"trophy", color:"#432A86"}
];

/* ---- Datos ---- */
function pdmMem(){
  var m = state.perdonMod = state.perdonMod || {};
  if(!Array.isArray(m.heridas)) m.heridas = [];
  if(!Array.isArray(m.ejs)) m.ejs = [];
  if(!Array.isArray(m.evals)) m.evals = [];
  if(!m.meds || typeof m.meds!=="object") m.meds = {};
  if(!m.prog || typeof m.prog!=="object") m.prog = {start:null, days:{}};
  m.prog.days = m.prog.days || {};
  return m;
}
function pdmPersist(){
  var m = pdmMem(); m.updatedAt = nowISO();
  state.perdonModLocalAt = Date.now();
  if(state.db) uDoc("config/perdon").set(JSON.parse(JSON.stringify(m))).catch(function(x){ console.error("perdon write failed", x); });
}
var pdmPersistSoon = (function(){ var d = debounce(pdmPersist, 450); return function(){ state.perdonModLocalAt = Date.now(); d(); }; })();
function pdmUid(){ return "h" + Date.now().toString(36) + Math.random().toString(36).slice(2, 6); }
function pdmHerida(id){ return pdmMem().heridas.find(function(h){ return h.id===id; }); }
function pdmIntNow(h){ var l = h.log && h.log.length ? h.log[h.log.length-1] : null; return l ? l.int : h.int; }
function pdmIntCol(v){ return v>=8 ? "#c0473a" : v>=6 ? "#d9822b" : v>=4 ? "#c9a227" : v>=2 ? "#4f9a5f" : "#2f7d4f"; }
function pdmScoreCol(v){ return v>=9 ? "#2f7d4f" : v>=7 ? "#4f9a5f" : v>=5 ? "#c9a227" : v>=3 ? "#d9822b" : "#c0473a"; }
function pdmNeedsProf(h){ return !!(h.prof || pdmIntNow(h)>=9); }
function pdmProgActive(){ return !!pdmMem().prog.start; }
function pdmAvail(){ var s = pdmMem().prog.start; return s ? Math.max(1, Math.min(PDM_N, fzDaysAgo(s)+1)) : 0; }
function pdmDoneCount(){ var d = pdmMem().prog.days; return Object.keys(d).filter(function(k){ return d[k] && d[k].done; }).length; }
function pdmCurDay(){
  var d = pdmMem().prog.days, av = pdmAvail();
  for(var n=1; n<=PDM_N; n++){ if(!(d[n] && d[n].done)) return n<=av ? n : -n; }
  return PDM_N+1;
}
function pdmDiasCount(){
  var days = {}, m = pdmMem();
  m.ejs.forEach(function(e){ days[e.date] = 1; });
  Object.keys(m.prog.days).forEach(function(k){ var x = m.prog.days[k]; if(x && x.done && x.date) days[x.date] = 1; });
  m.heridas.forEach(function(h){ (h.log||[]).forEach(function(l){ if(l.vueltas!==undefined) days[l.date] = 1; }); });
  return Object.keys(days).length;
}
function pdmStreak(){
  var days = {}, m = pdmMem();
  m.ejs.forEach(function(e){ days[e.date] = 1; });
  Object.keys(m.prog.days).forEach(function(k){ var x = m.prog.days[k]; if(x && x.done && x.date) days[x.date] = 1; });
  m.heridas.forEach(function(h){ (h.log||[]).forEach(function(l){ days[l.date] = 1; }); });
  var n = 0, d = fzToday(); if(!days[d]) d = toISO(new Date(Date.parse(d+"T00:00")-864e5));
  while(days[d]){ n++; d = toISO(new Date(Date.parse(d+"T00:00")-864e5)); }
  return n;
}
function pdmBandText(dim, v){ return dim.b[Math.min(4, Math.floor((v-1)/2))]; }

/* ---- Cabecera ---- */
function pdmView(){
  var v = diarioModuleView();
  if(v==="actividad") v = "actividades";
  if(v==="registro") v = "heridas";
  if(v==="consolidado") v = "resultados";
  if(v!=="comunidad" && PDM_TABS.every(function(t){ return t.id!==v; })) v = "inicio";
  return v;
}
function pdmTabLabel(id){ var t = PDM_TABS.find(function(x){ return x.id===id; }); return t ? t.label : ""; }
function pdmHeadHTML(view){
  var inAn = PDM_ANALISIS.indexOf(view)>=0;
  var where = view==="inicio" || view==="comunidad" ? '' : ' · '+(inAn ? 'Biblioteca › ' : '')+esc(pdmTabLabel(view));
  function tab(t){ return '<button type="button" class="text-tab'+(view===t.id?' active':'')+'" data-diario-module-tab="'+t.id+'" role="tab" aria-selected="'+(view===t.id)+'">'+esc(t.label)+'</button>'; }
  var main = PDM_TABS.filter(function(t){ return PDM_ANALISIS.indexOf(t.id)<0; }).map(tab).join('');
  var dd = '<div class="fz-dd'+(inAn?' is-active':'')+'">'+
      '<button type="button" class="text-tab fz-dd-btn'+(inAn?' active':'')+'" data-fz-dd aria-haspopup="true" aria-expanded="false">Biblioteca '+iconSVG('chevronDown',13)+'</button>'+
      '<div class="fz-dd-menu" role="menu">'+PDM_ANALISIS.map(function(id){
        return '<button type="button" role="menuitem" class="fz-dd-item'+(view===id?' is-on':'')+'" data-diario-module-tab="'+id+'">'+esc(pdmTabLabel(id))+'</button>';
      }).join('')+'</div>'+
    '</div>';
  return '<div class="card icp-greeting-card">'+
    '<div class="row between" style="align-items:flex-start;gap:14px;">'+
      '<div><h1 class="icp-greeting-title">Hola, '+esc(profileDisplayName())+'</h1>'+
        '<p class="sub fz-where" style="margin:6px 0 0;">Estás en <b>Perdón</b>'+where+'</p></div>'+
      '<div class="row" style="gap:8px;align-items:center;flex:none;">'+
        '<button type="button" class="icp-head-cta-info icp-comunidad-btn" data-diario-module-tab="comunidad" aria-label="Comunidad" title="Comunidad">'+iconSVG('users',14)+'</button>'+
        '<span class="icp-streak-pill">'+iconSVG('flame',14)+'<span>'+tvDaysLabel(diarioStreakDays())+' de racha</span></span>'+
      '</div>'+
    '</div>'+
    '<div class="text-tabs val-tabs fz-tabs" style="padding:0;margin-top:18px;" role="tablist" aria-label="Perdón">'+main+dd+'</div>'+
  '</div>';
}
function pdmKpisHTML(){
  var m = pdmMem();
  return '<div class="val-kpis fz-kpis">'+
    '<div><b>'+pdmStreak()+'</b><span>días seguidos</span></div>'+
    '<div><b>'+m.heridas.length+'</b><span>perdones registrados</span></div>'+
    '<div><b>'+m.ejs.length+'</b><span>ejercicios hechos</span></div>'+
    '<div><b>'+m.evals.length+'</b><span>'+(m.evals.length===1?'test hecho':'tests hechos')+'</span></div>'+
  '</div>';
}
function pdmSupportHTML(title){
  return '<section class="card em-support"><h3>'+esc(title || 'No tienes que hacerlo solo')+'</h3><p>Algunas heridas, sobre todo si hubo trauma, abuso o violencia, no se trabajan bien solo con ejercicios. Un psicólogo puede acompañarte con seguridad. Si en algún momento piensas en hacerte daño, llama al <b>024</b> (gratuito, 24 horas). Si sufres violencia de género, al <b>016</b>. En una emergencia, al <b>112</b>.</p></section>';
}
function pdmRefsHTML(refs){ return '<div class="vd-refs">'+refs.map(function(r){ return '<div><span class="vd-ref '+PDM_REF_T[r[1]][1]+'">'+esc(PDM_REF_T[r[1]][0])+'</span> '+esc(r[0])+'</div>'; }).join('')+'</div>'; }

/* ---- Inicio ---- */
function pdmInicioCardsHTML(){
  var m = pdmMem(), n = m.heridas.length, hoy = fzToday();
  var lib = m.heridas.filter(function(h){ return h.estado==="liberada"; }).length;
  var hoyOk = m.heridas.some(function(h){ return (h.log||[]).some(function(l){ return l.date===hoy && l.vueltas!==undefined; }); });
  var st = pdmStreak(), mc = perdonIcpMeds().reduce(function(t, g){ return t+(((state.icpMeditationCounts||{})[g.id]||{}).count||0); }, 0);
  var IMG = "dev/Assets/Perdon.jpg", IMG2 = "dev/Assets/PerdonIcp.webp";
  return dccNavCardsHTML([
    {id:"descripcion", title:"Descripción", cover:"Soltar es libertad", img:IMG, pos:"30% 40%", bg:"#D3C5F1",
      meta:"Cómo funciona el sistema", pct:n?100:0, k:"Paso 1", t:"Entiende qué es perdonar", s:"5 min de lectura", foot:"Empieza aquí si es tu primera vez"},
    {id:"actividades", title:"Meditaciones", cover:"4 meditaciones", img:IMG2, pos:"62% 42%", bg:"#B79CEA",
      meta:"Meditaciones guiadas", pct:null, k:"Paso 2", t:"Elige una meditación", s:mc ? ('Hechas '+mc+(mc===1?' vez':' veces')) : "8 a 10 min · para cualquier día", foot:"Te ayuda a mirar lo que te pesa con calma"},
    {id:"heridas", title:"Registro", cover:"Mis perdones", img:IMG, pos:"50% 50%", bg:"#A98BE0",
      meta:n ? (n+(n===1?' perdón en trabajo':' perdones en trabajo')) : 'Aún sin perdones', pct:n?Math.round(lib*100/n):0, k:"Paso 3", t:n ? "Revisa tus perdones" : "Registra tu primer perdón", s:n ? (lib+' de '+n+' ya no te atan') : 'Empieza por lo menos intenso', foot:"Lo que registres aquí pasa a Tareas diarias"},
    {id:"hoy", title:"Tareas diarias", cover:"Hoy cuenta", img:IMG2, pos:"40% 60%", bg:"#8E6AD6",
      meta:st ? ('Racha de '+st+(st===1?' día':' días')) : 'Sin racha todavía', pct:hoyOk?100:0, k:"Paso 4", t:hoyOk ? "Hoy ya anotaste" : "Haz tu registro de hoy", s:"2 a 5 min al día", foot:hoyOk ? "Vuelve mañana para seguir la racha" : "Cuánto te pesa hoy y cuántas vueltas le das"},
    {id:"ejercicios", title:"Ejercicios", cover:"24 ejercicios", img:IMG, pos:"70% 45%", bg:"#7A56C8",
      meta:"Paso a paso", pct:null, k:"Explora", t:"Elige un ejercicio", s:m.ejs.length+(m.ejs.length===1?' hecho':' hechos'), foot:"Para ti, para otros y para la vida"},
    {id:"evaluacion", title:"Test", cover:"Nueve aspectos", img:IMG2, pos:"80% 50%", bg:"#6A47B8",
      meta:m.evals.length ? (m.evals.length+(m.evals.length===1?' test hecho':' tests hechos')) : 'Sin hacer', pct:m.evals.length?100:0, k:"Mide", t:m.evals.length ? "Repite el test" : "Haz tu test inicial", s:"3 min · 9 aspectos del 1 al 10", foot:"Para ver tu avance con el tiempo"},
    {id:"resultados", title:"Resultados", cover:"Tu evolución", img:IMG, pos:"50% 75%", bg:"#432A86",
      meta:lib ? (lib+(lib===1?' perdón liberado':' perdones liberados')) : 'Se llena con tus registros', pct:n?Math.round(lib*100/n):0, k:"Mira", t:"Cómo vas avanzando", s:m.evals.length+(m.evals.length===1?' test':' tests'), foot:"Los datos salen de tu Registro y Tareas diarias"}
  ]);
}
function pdmInicioHTML(){
  var m = pdmMem(), cards = pdmInicioCardsHTML();
  var next = !m.heridas.length ? {t:'Empieza por «Registro»', d:'Registra lo que todavía te pesa: algo de lo que te culpas, alguien a quien no has perdonado o algo de la vida que te cuesta aceptar. Empieza por lo menos intenso.', go:'heridas', b:'Registrar un perdón'}
    : !m.evals.length ? {t:'Haz tu test inicial', d:'Nueve aspectos del 1 al 10, en unos 3 minutos. Te servirá de punto de partida para ver tu avance.', go:'evaluacion', b:'Hacer el test'}
    : null;
  return diarioInicioCarouselHTML(cards, "perdon")+
    '<div class="val-page fz-page pdm-page">'+(next ? '<section class="card fz-next">'+
      '<div class="fz-next-t"><h3>'+esc(next.t)+'</h3><p class="sub">'+esc(next.d)+'</p></div>'+
      '<button type="button" class="btn primary" data-diario-module-tab="'+next.go+'">'+esc(next.b)+'</button>'+
    '</section>' : '')+
    '<section class="card">'+pdmKpisHTML()+'</section></div>';
}

/* ---- Descripción ---- */
function pdmDescripcionHTML(){
  function step(n, t, d, go){ return '<li class="fz-step"><span class="val-step-n">'+n+'</span><div><b>'+esc(t)+'</b><p class="sub">'+esc(d)+'</p><button type="button" class="fz-link" data-diario-module-tab="'+go+'">Ir a '+esc(t)+' '+iconSVG('chevronRight',13)+'</button></div></li>'; }
  return '<section class="card val-hero">'+
      '<h2 class="val-hero-t">Que el pasado deje de decidir tu presente</h2>'+
      '<p>Perdonar no es olvidar ni justificar lo que te hicieron, ni volver con quien te dañó. Es un proceso para soltar el resentimiento, la culpa o la lucha contra lo que ya ocurrió, y recuperar tu libertad emocional. Este programa te acompaña en tres dimensiones: perdonarte, perdonar a otros y aceptar las experiencias de la vida.</p>'+
      '<div class="val-hero-stats"><div><b>24</b><span>ejercicios</span></div><div><b>4</b><span>meditaciones</span></div><div><b>9</b><span>aspectos en el test</span></div></div>'+
      '<button type="button" class="btn primary" data-diario-module-tab="'+(pdmMem().heridas.length ? 'hoy' : 'heridas')+'">'+iconSVG('play',14)+'<span>'+(pdmMem().heridas.length ? 'Seguir' : 'Empezar')+'</span></button>'+
    '</section>'+
    '<div class="val-desc-grid">'+
      '<section class="card"><h3>Qué vas a hacer</h3><ol class="fz-steps">'+
        step(1, "Registro", "Registra lo que te pesa, clasificado por tipo, intensidad, antigüedad y cuánto condiciona tu vida, y responde a siete preguntas de introspección.", "heridas")+
        step(2, "Tareas diarias", "Un registro rápido, de 2 a 5 minutos, de cuánto te pesa hoy cada perdón y cuántas vueltas le has dado.", "hoy")+
        step(3, "Ejercicios", "24 ejercicios paso a paso para perdonarte, perdonar a otros y aceptar la vida, con lo que escribas guardado en tu historial.", "ejercicios")+
        step(4, "Meditaciones", "Cuatro meditaciones guiadas: Reconocer mis heridas y emociones, Comprender y liberar lo que me duele, Perdonar a quienes me hicieron daño y Perdonarme y comenzar de nuevo.", "actividades")+
        step(5, "Test", "Nueve aspectos del 1 al 10. Hazlo al empezar y repítelo cada cierto tiempo para ver tu avance en Biblioteca › Resultados.", "evaluacion")+
      '</ol></section>'+
      '<section class="card"><h3>Lo que el perdón no es</h3><ul class="val-list">'+PDM.noes.map(function(x){ return '<li>'+esc(x)+'</li>'; }).join('')+'</ul>'+
        '<p class="sub"><b>Dos tipos de perdón.</b> '+esc(PDM.tipos.decisional)+' '+esc(PDM.tipos.emocional)+'</p></section>'+
      '<section class="card pdm-faq"><h3>Preguntas para comprender el perdón</h3>'+PDM.faq.map(function(f){ return '<details><summary>'+esc(f.q)+'</summary><p>'+esc(f.a)+'</p></details>'; }).join('')+'</section>'+
      '<section class="card"><h3>Las tres dimensiones</h3>'+['a','b','c'].map(function(k){ var d = PDM.dims[k]; return '<div class="pdm-dimrow"><span class="pdm-dot" style="background:'+d.col+'"></span><div><b>'+esc(d.t)+'</b><p class="sub">'+esc(d.d)+'</p></div></div>'; }).join('')+
        '<button type="button" class="fz-link" data-diario-module-tab="dimensiones">Ver las fichas de desarrollo '+iconSVG('chevronRight',13)+'</button></section>'+
      '<section class="card"><h3>De dónde sale</h3><p class="sub">Distinguimos lo que tiene respaldo de investigación de lo que es filosofía, enseñanza espiritual o propuesta de divulgación. Las enseñanzas espirituales no son evidencia clínica.</p>'+pdmRefsHTML(PDM.refs)+'</section>'+
      '<section class="card"><h3>Antes de empezar</h3><ul class="val-list is-muted">'+
        '<li>Perdonar es una opción, no una obligación. Tú decides si, cuándo y a quién.</li>'+
        '<li>Empieza por experiencias de intensidad tolerable. No hace falta revivir nada doloroso.</li>'+
        '<li>Avanzar no significa dejar de sentir. Puedes avanzar mucho y seguir sintiendo tristeza o enfado a veces.</li>'+
        '<li>Ante trauma, abuso o violencia, trabaja estos perdones con un profesional. Tu seguridad va primero.</li>'+
        '<li>Si lo estás pasando mal, habla con un profesional. Si en algún momento piensas en hacerte daño, llama al <b>024</b> (gratuito, 24 horas). En una emergencia, al <b>112</b>.</li>'+
      '</ul></section>'+
    '</div>';
}

/* ---- Escalas ---- */
function pdmS11HTML(cur, act){
  var b = '';
  for(var n=0; n<=10; n++) b += '<button type="button" class="abm-s10-b'+(cur===n?' is-on':'')+'" style="'+(cur===n?'background:'+pdmIntCol(n)+';border-color:'+pdmIntCol(n)+';':'')+'" data-pdm="'+act+':'+n+'" aria-pressed="'+(cur===n)+'">'+n+'</button>';
  return '<div class="abm-s10">'+b+'</div><div class="abm-s10l"><span>0 · Nada</span><span>5 · Bastante</span><span>10 · Me desborda</span></div>';
}
function pdmS10HTML(cur, act){
  var b = '';
  for(var n=1; n<=10; n++) b += '<button type="button" class="vd-s10-b'+(cur===n?' is-on':'')+'" style="'+(cur===n?'background:'+pdmScoreCol(n)+';border-color:'+pdmScoreCol(n)+';':'')+'" data-pdm="'+act+':'+n+'" aria-pressed="'+(cur===n)+'">'+n+'</button>';
  return '<div class="vd-s10">'+b+'</div>';
}

/* ---- Hoy ---- */
function pdmHoyHTML(){
  return pdmCheckinHTML();
}
function pdmDiaHTML(n){
  var D = PDM_PROG.dias[n-1], S = PDM_PROG.sems[D.sem-1], st = pdmMem().prog.days[n] || {}, ck = state.pdmDia && state.pdmDia.n===n ? state.pdmDia : (state.pdmDia = {n:n, resp:(st.resp||[]).slice(), eval:st.eval||null, accion:!!st.accion});
  var ej = D.ej ? (PDM_EJ_IDX[D.ej] || PDM_MED_IDX[D.ej]) : null, isMed = D.ej && !!PDM_MED_IDX[D.ej];
  return '<section class="card pdm-dia"><span class="fz-stepk">Día '+n+' de '+PDM_N+' · '+esc(S.ct||'')+' · Fase: '+esc(S.t)+' · '+D.min+' min</span><h3>'+esc(D.tema)+'</h3><p>'+esc(D.conc)+'</p>'+
    (ej ? (isMed
      ? '<div class="pdm-ejlink"><span>'+iconSVG('play',15)+' <b>Meditación:</b> El perdón</span><button type="button" class="btn" data-diario-module-tab="actividades">Ir a la meditación</button></div>'
      : '<div class="pdm-ejlink"><span>'+iconSVG('edit',15)+' <b>Ejercicio:</b> '+esc(ej.n)+'</span><button type="button" class="btn" data-pdm="ej:'+D.ej+'">Hacer el ejercicio</button></div>') : '')+
    D.pregs.map(function(q, i){ return '<p class="fz-q">'+esc(q)+'</p><textarea class="fz-input vd-ta" data-pdm-dia="'+i+'" rows="2" maxlength="800">'+esc(ck.resp[i]||"")+'</textarea>'; }).join('')+
    '<button type="button" class="vd-check'+(ck.accion?' is-on':'')+'" data-pdm="accion:'+n+'" aria-pressed="'+ck.accion+'"><span class="vd-box">'+(ck.accion?iconSVG('check',14):'')+'</span><span><b>Acción de hoy:</b> '+esc(D.accion)+'</span></button>'+
    '<p class="fz-q">Evaluación personal: ¿cuánto te ha ayudado el día de hoy?</p>'+pdmS10HTML(ck.eval, "diaeval")+
    '<div class="fz-savebar"><button type="button" class="btn primary" data-pdm="diasave:'+n+'"'+(ck.eval?'':' disabled')+'>'+iconSVG('check',15)+'<span>Completar el día '+n+'</span></button>'+(ck.eval?'':'<span class="sub">Puntúa el día para completarlo</span>')+'</div>'+
  '</section>';
}
function pdmCheckinHTML(){
  var m = pdmMem(), act = m.heridas.filter(function(h){ return h.estado!=="liberada"; });
  if(!act.length) return '<section class="card"><h3>¿Cómo está hoy tu perdón?</h3><p class="sub">Cuando registres un perdón, aquí podrás anotar cada día cuánto te pesa y cuántas veces le diste vueltas.</p><button type="button" class="btn" data-pdm="nueva:0">Registrar un perdón</button></section>';
  var sel = state.pdmCk && pdmHerida(state.pdmCk.id) ? state.pdmCk : (state.pdmCk = {id:act[0].id, int:null, v:null});
  var H = pdmHerida(sel.id), hoy = fzToday(), done = (H.log||[]).find(function(l){ return l.date===hoy && l.vueltas!==undefined; });
  var h = '<section class="card"><span class="fz-stepk">Registro rápido · 30 segundos</span><h3>¿Cómo está hoy tu perdón?</h3>'+
    (act.length>1 ? '<div class="fz-chips">'+act.map(function(x){ var on = x.id===sel.id; return '<button type="button" class="val-fchip fz-chip'+(on?' is-on':'')+'" data-pdm="cksel:'+x.id+'" aria-pressed="'+on+'">'+esc(pdmHeridaTitulo(x))+'</button>'; }).join('')+'</div>' : '<p class="sub"><b>'+esc(pdmHeridaTitulo(H))+'</b></p>');
  if(done && !sel.edit) return h + '<p class="em-msg">Hoy ya anotaste: te pesa <b>'+done.int+'</b> de 10 y le diste vueltas: <b>'+esc(PDM_VUELTAS[done.vueltas].toLowerCase())+'</b>.</p><button type="button" class="fz-link" data-pdm="ckedit:0">Cambiar</button></section>';
  return h + '<p class="fz-q">¿Cuánto te pesa hoy?</p>'+pdmS11HTML(sel.int, "ckint")+
    '<p class="fz-q">¿Cuántas veces le diste vueltas hoy?</p><div class="fz-pair pdm-v4">'+PDM_VUELTAS.map(function(l, i){ return '<button type="button" class="fz-pair-b'+(sel.v===i?' is-on':'')+'" data-pdm="ckv:'+i+'">'+esc(l)+'</button>'; }).join('')+'</div>'+
    '<button type="button" class="btn primary fz-mt" data-pdm="cksave:0"'+(sel.int!==null && sel.v!==null ? '' : ' disabled')+'>Guardar</button></section>';
}

/* ---- Registro (antes «Mis heridas») ---- */
function pdmHeridaTitulo(h){ return (h.quien ? h.quien+' · ' : '') + (h.tipo || PDM.dims[h.dim].t); }
function pdmHeridasHTML(){
  if(state.pdmNew) return pdmNuevaHTML();
  if(state.pdmHer && pdmHerida(state.pdmHer)) return pdmHeridaHTML(pdmHerida(state.pdmHer));
  var m = pdmMem(), h = '<section class="card"><div class="row between" style="gap:12px;flex-wrap:wrap;align-items:flex-end;"><div><h3>Registro</h3><p class="sub">Lo que todavía te pesa, hacia ti, hacia otros o hacia la vida. Empieza por lo menos intenso.</p></div><button type="button" class="btn primary" data-pdm="nueva:0">'+iconSVG('plus',15)+'<span>Nuevo perdón</span></button></div></section>';
  if(!m.heridas.length) return h + '<section class="card val-empty">'+iconSVG('heart',30)+'<h3>Aún no has registrado nada</h3><p class="sub">Piensa en algo de lo que te culpas, alguien a quien no has perdonado o algo que te cuesta aceptar.</p></section>';
  if(m.heridas.some(pdmNeedsProf)) h += pdmSupportHTML('Alguno de tus perdones merece acompañamiento');
  ['a','b','c'].forEach(function(k){
    var list = m.heridas.filter(function(x){ return x.dim===k; }); if(!list.length) return;
    var D = PDM.dims[k];
    h += '<section class="card"><div class="fz-dom"><span class="pdm-dot" style="background:'+D.col+'"></span>'+esc(D.t)+'</div><div class="fz-cap-grid">'+list.map(function(x){
      var now = pdmIntNow(x), est = PDM_ESTADOS.find(function(e){ return e[0]===(x.estado||"activa"); });
      var spark = (x.log||[]).slice(-14).map(function(l){ return '<i style="height:'+Math.max(6, l.int*10)+'%;background:'+pdmIntCol(l.int)+'"></i>'; }).join('');
      return '<button type="button" class="fz-cap vd-card" data-pdm="her:'+x.id+'"><div class="fz-cap-h"><b>'+esc(pdmHeridaTitulo(x))+'</b><span class="fz-score" style="color:'+pdmIntCol(now)+'">'+now+'</span></div>'+
        (x.que ? '<p class="sub">'+esc(x.que.length>120 ? x.que.slice(0, 118)+'…' : x.que)+'</p>' : '')+
        (spark ? '<div class="vd-spark">'+spark+'</div>' : '')+
        '<div class="fz-tags"><span class="fz-tag '+(est[0]==="liberada"?'is-fort':est[0]==="trabajando"?'is-eme':'is-des')+'">'+esc(est[1])+'</span>'+
          '<span class="fz-tag is-conf">'+esc((PDM.ant.find(function(a){ return a[0]===x.ant; })||["",""])[1])+'</span>'+
          '<span class="fz-tag is-conf">Condiciona: '+esc((PDM.rep[(x.rep||1)-1]||"").toLowerCase())+'</span>'+
          (pdmNeedsProf(x) ? '<span class="fz-tag is-des">Mejor con apoyo</span>' : '')+'</div></button>';
    }).join('')+'</div></section>';
  });
  return h;
}
function pdmNuevaHTML(){
  var n = state.pdmNew;
  var D = n.dim ? PDM.dims[n.dim] : null;
  var h = '<div class="vd-fhead"><button type="button" class="fz-link" data-pdm="nuevacancel:0">'+iconSVG('chevronLeft',13)+' Volver al registro</button></div>'+
    '<section class="card"><span class="fz-stepk">Nuevo perdón</span><h3>¿Qué te pesa?</h3><div class="pdm-dimpick">'+['a','b','c'].map(function(k){ var d = PDM.dims[k], on = n.dim===k; return '<button type="button" class="pdm-dimb'+(on?' is-on':'')+'" data-pdm="ndim:'+k+'" aria-pressed="'+on+'"><span class="pdm-dot" style="background:'+d.col+'"></span><b>'+esc(d.t)+'</b><small>'+esc(d.d)+'</small></button>'; }).join('')+'</div></section>';
  if(!D) return h;
  h += '<section class="card"><p class="fz-q">Tipo de dolor</p><div class="fz-chips">'+D.incluye.map(function(t){ var on = n.tipo===t; return '<button type="button" class="val-fchip fz-chip'+(on?' is-on':'')+'" data-pdm="ntipo:'+esc(t)+'" aria-pressed="'+on+'">'+esc(t)+'</button>'; }).join('')+'</div>'+
    (n.dim==="b" ? '<p class="fz-q">¿Quién? (puedes poner solo una inicial)</p><input type="text" class="fz-input" id="pdm-n-quien" maxlength="60" value="'+esc(n.quien||"")+'" placeholder="Ej.: mi hermano, una expareja, M.">' : '')+
    '<p class="fz-q">¿Qué ocurrió? Solo lo esencial</p><textarea class="fz-input vd-ta" id="pdm-n-que" maxlength="600" rows="3" placeholder="Describe los hechos en pocas frases. No hace falta entrar en detalles dolorosos.">'+esc(n.que||"")+'</textarea>'+
    '<p class="fz-q">Emociones que siguen presentes</p><div class="fz-chips">'+PDM.emos.map(function(e){ var on = (n.emos||[]).indexOf(e)>=0; return '<button type="button" class="val-fchip fz-chip'+(on?' is-on':'')+'" data-pdm="nemo:'+esc(e)+'" aria-pressed="'+on+'">'+esc(e)+'</button>'; }).join('')+'</div>'+
    '<p class="fz-q">Intensidad: ¿cuánto te pesa hoy?</p>'+pdmS11HTML(n.int===undefined?null:n.int, "nint")+
    '<p class="fz-q">Antigüedad</p><div class="fz-pair pdm-v4">'+PDM.ant.map(function(a){ return '<button type="button" class="fz-pair-b'+(n.ant===a[0]?' is-on':'')+'" data-pdm="nant:'+a[0]+'">'+esc(a[1])+'</button>'; }).join('')+'</div>'+
    '<p class="fz-q">¿Cuánto condiciona tu vida hoy?</p><div class="fz-pair pdm-v5">'+PDM.rep.map(function(r, i){ return '<button type="button" class="fz-pair-b'+(n.rep===i+1?' is-on':'')+'" data-pdm="nrep:'+(i+1)+'">'+esc(r)+'</button>'; }).join('')+'</div>'+
    '<button type="button" class="vd-check'+(n.prof?' is-on':'')+'" data-pdm="nprof:0" aria-pressed="'+!!n.prof+'"><span class="vd-box">'+(n.prof?iconSVG('check',14):'')+'</span><span>Hubo trauma, abuso o violencia</span></button>'+
    (n.prof || n.int>=9 ? '<p class="em-msg">Puedes registrarla, pero te recomendamos trabajarla con un profesional y no hacer con ella los ejercicios de revivir recuerdos. Tu seguridad va primero.</p>' : '')+
    '<div class="fz-savebar"><button type="button" class="btn primary" data-pdm="nsave:0"'+(n.tipo && n.int!==undefined && n.int!==null && n.ant && n.rep ? '' : ' disabled')+'>'+iconSVG('check',15)+'<span>Guardar perdón</span></button><span class="sub">Tipo, intensidad, antigüedad y cuánto condiciona</span></div></section>';
  return h;
}
function pdmHeridaHTML(x){
  var D = PDM.dims[x.dim], now = pdmIntNow(x), resp = x.resp || {};
  var ejs = PDM_EJ.filter(function(e){ return e.dim===x.dim || e.dim==="t"; }).slice(0, 6);
  var hecho = pdmMem().ejs.filter(function(e){ return e.herida===x.id; });
  var first = x.int, h = '<div class="vd-fhead"><button type="button" class="fz-link" data-pdm="herback:0">'+iconSVG('chevronLeft',13)+' Volver al registro</button></div>'+
    '<section class="card val-hero"><span class="fz-stepk">'+esc(D.t)+' · '+esc(x.tipo||"")+'</span><h2 class="val-hero-t">'+esc(pdmHeridaTitulo(x))+'</h2>'+(x.que ? '<p>'+esc(x.que)+'</p>' : '')+
      '<div class="val-hero-stats"><div><b style="color:'+pdmIntCol(first)+'">'+first+'</b><span>intensidad al registrarla</span></div><div><b style="color:'+pdmIntCol(now)+'">'+now+'</b><span>intensidad ahora</span></div><div><b>'+hecho.length+'</b><span>ejercicios hechos</span></div></div>'+
      ((x.emos||[]).length ? '<div class="fz-tags">'+x.emos.map(function(e){ return '<span class="fz-tag is-conf">'+esc(e)+'</span>'; }).join('')+'</div>' : '')+'</section>';
  if(pdmNeedsProf(x)) h += pdmSupportHTML();
  h += '<section class="card"><h3>¿En qué punto estás?</h3><div class="fz-pair pdm-v3">'+PDM_ESTADOS.map(function(e){ return '<button type="button" class="fz-pair-b'+((x.estado||"activa")===e[0]?' is-on':'')+'" data-pdm="hest:'+x.id+':'+e[0]+'">'+esc(e[1])+'</button>'; }).join('')+'</div>'+
    '<p class="sub">«Ya no me ata» no significa no sentir nada: significa que puedes recordarlo sin quedarte atrapado.</p></section>';
  h += '<section class="card"><h3>Preguntas de introspección</h3><p class="sub">Responde a tu ritmo; se guarda solo.</p>'+
    PDM.preguntas.map(function(q){ return '<p class="fz-q">'+esc(q[1])+'</p><textarea class="fz-input vd-ta" data-pdm-resp="'+x.id+':'+q[0]+'" rows="2" maxlength="800">'+esc(resp[q[0]]||"")+'</textarea>'; }).join('')+'</section>';
  h += '<section class="card"><h3>Ejercicios para este perdón</h3><div class="pdm-ejlist">'+ejs.map(function(e){ var n = hecho.filter(function(z){ return z.ej===e.id; }).length;
    return '<button type="button" class="pdm-ejrow" data-pdm="ejh:'+e.id+':'+x.id+'"><b>'+esc(e.n)+'</b><span class="sub">'+e.dur+' min'+(n ? ' · hecho '+n+' '+(n===1?'vez':'veces') : '')+'</span>'+iconSVG('chevronRight',15)+'</button>'; }).join('')+'</div>'+
    '<button type="button" class="fz-link" data-diario-module-tab="ejercicios">Ver los 24 ejercicios '+iconSVG('chevronRight',13)+'</button></section>';
  h += '<section class="card"><button type="button" class="fz-link is-danger" data-pdm="hdel:'+x.id+'">Eliminar este perdón</button></section>';
  return h;
}

/* ---- Ejercicios ---- */
function pdmEjerciciosHTML(){
  if(state.pdmEj && PDM_EJ_IDX[state.pdmEj]) return pdmEjHTML(PDM_EJ_IDX[state.pdmEj]);
  var f = state.pdmEjF || "todas", m = pdmMem();
  var list = PDM_EJ.filter(function(e){ return f==="todas" || e.dim===f; });
  return '<section class="card"><h3>24 ejercicios</h3><p class="sub">Cada ejercicio tiene objetivo, pasos, duración, preguntas, resultado esperado y precauciones. Elige uno para empezar.</p>'+
      '<div class="seg fz-seg" role="group" aria-label="Dimensión">'+[["todas","Todos"],["a","A ti"],["b","A otros"],["c","La vida"],["t","Para todo"]].map(function(o){ return '<button type="button" class="fz-seg-b'+(f===o[0]?' is-on':'')+'" data-pdm="ejf:'+o[0]+'">'+o[1]+'</button>'; }).join('')+'</div></section>'+
    '<section class="card"><div class="fz-cap-grid">'+list.map(function(e){
      var n = m.ejs.filter(function(z){ return z.ej===e.id; }).length;
      return '<button type="button" class="fz-cap vd-card" data-pdm="ej:'+e.id+'"><div class="fz-cap-h"><b>'+esc(e.n)+'</b><span class="fz-tag is-conf">'+e.dur+' min</span></div><p class="sub">'+esc(e.obj)+'</p>'+
        '<div class="fz-tags"><span class="fz-tag is-eme">'+esc(PDM_DIM_T[e.dim])+'</span>'+(n ? '<span class="fz-tag is-fort">Hecho '+n+' '+(n===1?'vez':'veces')+'</span>' : '')+'</div></button>';
    }).join('')+'</div></section>';
}
function pdmEjHTML(e){
  var ck = state.pdmEjCk && state.pdmEjCk.ej===e.id ? state.pdmEjCk : (state.pdmEjCk = {ej:e.id, herida:state.pdmEjHer||null, resp:[]});
  var m = pdmMem(), prev = m.ejs.filter(function(z){ return z.ej===e.id; }).slice(-3).reverse();
  var her = m.heridas.filter(function(x){ return e.dim==="t" || x.dim===e.dim; });
  return '<div class="vd-fhead"><button type="button" class="fz-link" data-pdm="ejback:0">'+iconSVG('chevronLeft',13)+' Todos los ejercicios</button></div>'+
    '<section class="card val-hero"><span class="fz-stepk">'+esc(PDM_DIM_T[e.dim])+' · '+e.dur+' min</span><h2 class="val-hero-t">'+esc(e.n)+'</h2><p><b>Objetivo:</b> '+esc(e.obj)+'</p><p class="sub">'+esc(e.desc)+'</p></section>'+
    '<section class="card"><h3>Paso a paso</h3><ol class="vd-ol">'+e.pasos.map(function(p){ return '<li>'+esc(p)+'</li>'; }).join('')+'</ol>'+
      '<p class="em-msg"><b>Precaución:</b> '+esc(e.precaucion)+'</p></section>'+
    '<section class="card"><h3>Tu ejercicio</h3>'+
      (her.length ? '<p class="fz-q">¿Sobre qué perdón? (opcional)</p><div class="fz-chips">'+her.map(function(x){ var on = ck.herida===x.id; return '<button type="button" class="val-fchip fz-chip'+(on?' is-on':'')+'" data-pdm="ejher:'+x.id+'" aria-pressed="'+on+'">'+esc(pdmHeridaTitulo(x))+'</button>'; }).join('')+'</div>' : '')+
      e.preguntas.map(function(q, i){ return '<p class="fz-q">'+esc(q)+'</p><textarea class="fz-input vd-ta" data-pdm-ej="'+i+'" rows="'+(e.preguntas.length===1?6:2)+'" maxlength="3000">'+esc(ck.resp[i]||"")+'</textarea>'; }).join('')+
      '<p class="sub"><b>Resultado esperado:</b> '+esc(e.resultado)+'</p>'+
      '<div class="fz-savebar"><button type="button" class="btn primary" data-pdm="ejsave:'+e.id+'">'+iconSVG('check',15)+'<span>Guardar ejercicio</span></button></div></section>'+
    (prev.length ? '<section class="card"><h3>Tus veces anteriores</h3>'+prev.map(function(z){ return '<details class="pdm-prev"><summary>'+esc(fzFDate(z.date))+(z.herida && pdmHerida(z.herida) ? ' · '+esc(pdmHeridaTitulo(pdmHerida(z.herida))) : '')+'</summary>'+(z.resp||[]).map(function(r, i){ return r ? '<p><b>'+esc(e.preguntas[i]||"")+'</b> '+esc(r)+'</p>' : ''; }).join('')+'</details>'; }).join('')+'</section>' : '');
}

/* ---- Dimensiones ---- */
function pdmDimensionesHTML(){
  return ['a','b','c'].map(function(k){
    var D = PDM.dims[k], ejs = PDM_EJ.filter(function(e){ return e.dim===k; });
    function li(a){ return '<ul class="val-list">'+a.map(function(x){ return '<li>'+esc(x)+'</li>'; }).join('')+'</ul>'; }
    return '<details class="card vd-sec"'+(state.pdmDimOpen===k?' open':'')+' data-pdm-dim="'+k+'"><summary><span class="vd-sec-k" style="background:'+D.col+';color:#fff">'+k.toUpperCase()+'</span><h3>'+esc(D.t)+'</h3>'+iconSVG('chevronDown',16)+'</summary><div class="vd-sec-b">'+
      '<p>'+esc(D.d)+'</p><p class="fz-q">Qué incluye</p><div class="fz-tags">'+D.incluye.map(function(x){ return '<span class="fz-tag is-conf">'+esc(x)+'</span>'; }).join('')+'</div>'+
      '<p class="em-msg">'+esc(D.clave)+'</p><p class="fz-q">El proceso</p><ol class="vd-ol">'+D.pasos.map(function(x){ return '<li>'+esc(x)+'</li>'; }).join('')+'</ol>'+
      '<p class="fz-q">Señales de avance</p>'+li(D.senales)+
      '<p class="fz-q">Ejercicios</p><div class="fz-chips">'+ejs.map(function(e){ return '<button type="button" class="val-fchip fz-chip" data-pdm="ej:'+e.id+'">'+esc(e.n)+'</button>'; }).join('')+'</div>'+
      '<p class="fz-q">Referencias</p>'+pdmRefsHTML(D.refs)+'</div></details>';
  }).join('');
}

/* ---- Programa ---- */
function pdmProgramaHTML(){
  var m = pdmMem(), p = m.prog;
  var h = '<section class="card val-hero"><h2 class="val-hero-t">Programa de 300 días</h2><p>Diez etapas de 30 días; cada una pasa por cuatro fases: reconocer, aceptar, liberar e integrar. Cada día: un tema, su explicación, un ejercicio, preguntas de reflexión, una acción concreta y una evaluación personal. Puedes ir más despacio: un día nuevo se abre cada día, pero no se pierde nada si te saltas alguno.</p>'+
    (pdmProgActive() ? '<div class="vd-prog"><i style="width:'+Math.round(pdmDoneCount()*100/PDM_N)+'%"></i></div><p class="sub" style="margin-top:8px;">'+pdmDoneCount()+' de '+PDM_N+' días completados · empezaste el '+esc(fzFDate(p.start))+'</p>' : '<button type="button" class="btn primary" data-pdm="pstart:0">'+iconSVG('play',14)+'<span>Empezar hoy</span></button>')+'</section>';
  var av = pdmAvail();
  var lastCy = 0;
  PDM_PROG.sems.forEach(function(S){
    if(S.ciclo!==lastCy){ lastCy = S.ciclo; h += '<h3 class="pdm-etapa">'+esc(S.ct)+'</h3>'; }
    h += '<section class="card"><span class="fz-stepk">Fase '+(((S.n-1)%4)+1)+' de 4</span><h3>'+esc(S.t)+'</h3><p class="sub">'+esc(S.d)+'</p><div class="pdm-days">'+
      PDM_PROG.dias.map(function(D, i){ return {D:D, n:i+1}; }).filter(function(x){ return x.D.sem===S.n; }).map(function(x){
        var st = p.days[x.n] || {}, open = pdmProgActive() && x.n<=av;
        return '<div class="pdm-day'+(st.done?' is-done':'')+(open && !st.done?' is-open':'')+'"><span class="pdm-dn">'+(st.done?iconSVG('check',13):x.n)+'</span><div><b>'+esc(x.D.tema)+'</b><span class="sub">'+x.D.min+' min'+(st.eval ? ' · te ayudó '+st.eval+'/10' : '')+'</span></div>'+
          (open ? '<button type="button" class="fz-link" data-pdm="dia:'+x.n+'">'+(st.done?'Revisar':'Hacer')+'</button>' : '')+'</div>';
      }).join('')+'</div></section>';
  });
  if(pdmProgActive()) h += '<section class="card"><button type="button" class="fz-link is-danger" data-pdm="preset:0">Reiniciar el programa</button></section>';
  return h;
}
function pdmDiaViewHTML(n){
  return '<div class="vd-fhead"><button type="button" class="fz-link" data-pdm="diaback:0">'+iconSVG('chevronLeft',13)+' Volver al programa</button></div>'+pdmDiaHTML(n);
}

/* ---- Evaluación ---- */
function pdmEvaluacionHTML(){
  var m = pdmMem(), ck = state.pdmEv = state.pdmEv || {};
  var last = m.evals.length ? m.evals[m.evals.length-1] : null;
  var h = '<section class="card"><h3>Test del perdón</h3><p class="sub">Puntúa del 1 al 10 cada aspecto, pensando en las últimas dos semanas. En todos, 10 es el mayor avance.</p>'+
    '<p class="em-msg">Avanzar no es dejar de sentir. Puedes haber avanzado mucho y seguir sintiendo tristeza, dolor o enfado a veces.</p>'+
    (last ? '<p class="sub">Último test: '+esc(fzFDate(last.date))+'. Repítelo cada cierto tiempo para ver tu avance.</p>' : '')+'</section>';
  h += '<section class="card">'+PDM.evdims.map(function(d){
    var v = ck[d.id] || null;
    return '<div class="fz-rate"><h4>'+esc(d.n)+'</h4>'+pdmS10HTML(v, "ev:"+d.id)+
      (v ? '<p class="em-msg vd-band">'+esc(pdmBandText(d, v))+'</p>' : '<details class="pdm-bands"><summary>Ver qué significa cada nivel</summary><ul class="vd-escala">'+d.b.map(function(t, i){ return '<li><span class="vd-esc-n" style="background:'+pdmScoreCol(i*2+2)+'">'+(i*2+1)+'–'+(i*2+2)+'</span><span>'+esc(t)+'</span></li>'; }).join('')+'</ul></details>')+'</div>';
  }).join('')+
  '<p class="vd-err" id="pdm-ev-err" role="alert"></p><div class="fz-savebar"><button type="button" class="btn primary" data-pdm="evsave:0">'+iconSVG('check',15)+'<span>Guardar test</span></button><span class="sub">'+Object.keys(ck).length+' de 9</span></div></section>';
  return h;
}

/* ---- Resultados ---- */
function pdmResultadosHTML(){
  var m = pdmMem();
  if(!m.heridas.length && !m.evals.length && !m.ejs.length) return '<section class="card val-empty">'+iconSVG('trophy',30)+'<h3>Aún no hay datos</h3><p class="sub">Registra un perdón, haz un ejercicio o tu test inicial.</p><div class="row" style="gap:8px;justify-content:center;flex-wrap:wrap;"><button type="button" class="btn primary" data-diario-module-tab="heridas">Registro</button><button type="button" class="btn" data-diario-module-tab="evaluacion">Test</button></div></section>';
  var h = '<section class="card">'+pdmKpisHTML()+'</section>';
  if(m.evals.length){
    var a = m.evals[0], b = m.evals[m.evals.length-1];
    h += '<section class="card"><h3>Tu evolución</h3><p class="sub">'+(m.evals.length>1 ? 'Primer test ('+esc(fzFDate(a.date))+') frente al último ('+esc(fzFDate(b.date))+'). La marca es tu punto de partida.' : 'Tu punto de partida. Repite el test más adelante para ver el cambio.')+'</p>'+
      PDM.evdims.map(function(d){ var x = a.v[d.id], y = b.v[d.id];
        return '<div class="fz-bars vd-evo"><span>'+esc(d.n)+'</span><div class="fz-bar"><i style="width:'+((y||0)*10)+'%;background:'+pdmScoreCol(y||1)+'"></i>'+(m.evals.length>1 && x ? '<em style="left:'+(x*10)+'%"></em>' : '')+'</div><b>'+(m.evals.length>1 ? (x||'—')+' → ' : '')+(y||'—')+'</b></div>'; }).join('')+'</section>';
  }
  if(m.heridas.length){
    h += '<section class="card"><h3>Tus perdones</h3><p class="sub">Intensidad al registrarlas y ahora (0 a 10).</p>'+m.heridas.map(function(x){ var now = pdmIntNow(x);
      var vs = (x.log||[]).filter(function(l){ return l.vueltas!==undefined; }).slice(-7), vAvg = vs.length ? vs.reduce(function(t, l){ return t+l.vueltas; }, 0)/vs.length : null;
      return '<div class="fz-bars vd-evo"><span>'+esc(pdmHeridaTitulo(x))+'</span><div class="fz-bar"><i style="width:'+(now*10)+'%;background:'+pdmIntCol(now)+'"></i><em style="left:'+(x.int*10)+'%"></em></div><b>'+x.int+' → '+now+'</b></div>'+
        (vAvg!==null ? '<p class="sub pdm-vu">Vueltas en tus últimos registros: '+esc(PDM_VUELTAS[Math.round(vAvg)].toLowerCase())+'</p>' : '');
    }).join('')+'</section>';
    var est = {}; m.heridas.forEach(function(x){ est[x.estado||"activa"] = (est[x.estado||"activa"]||0)+1; });
    h += '<section class="card"><h3>En qué punto están</h3><div class="fz-tags">'+PDM_ESTADOS.map(function(e){ return '<span class="fz-tag '+(e[0]==="liberada"?'is-fort':e[0]==="trabajando"?'is-eme':'is-des')+'">'+esc(e[1])+': '+(est[e[0]]||0)+'</span>'; }).join('')+'</div></section>';
  }
  var cnt = {}; m.ejs.forEach(function(e){ cnt[e.ej] = (cnt[e.ej]||0)+1; });
  var top = Object.keys(cnt).sort(function(x, y){ return cnt[y]-cnt[x]; }).slice(0, 5);
  if(top.length) h += '<section class="card"><h3>Tus ejercicios más hechos</h3>'+top.map(function(id){ return '<div class="pdm-ejrow is-static"><b>'+esc(PDM_EJ_IDX[id].n)+'</b><span class="sub">'+cnt[id]+' '+(cnt[id]===1?'vez':'veces')+'</span></div>'; }).join('')+'</section>';
  var md = Object.keys(m.meds).filter(function(k){ return m.meds[k]; });
  if(md.length) h += '<section class="card"><h3>Meditaciones completadas</h3><div class="fz-tags">'+md.map(function(k){ return '<span class="fz-tag is-conf">'+esc(PDM_MED_IDX[k] ? PDM_MED_IDX[k].n : k)+': '+m.meds[k]+'</span>'; }).join('')+'</div></section>';
  if(m.heridas.some(pdmNeedsProf)) h += pdmSupportHTML();
  return h;
}

/* ---- Actividades: meditaciones guiadas ---- */
function pdmActividadesHTML(){
  if(!perdonIcpMeds().some(function(g){ return g.id===state.creenciasActividadSel; })) state.creenciasActividadSel = perdonIcpMeds()[0].id;
  return perdonActividadesHTML();
}
function pdmGuiaOpen(id){
  var md = PDM_MED_IDX[id]; if(!md) return;
  state.pdmG = {id:id, i:0, left:md.guion[0].s, paused:false, fin:false};
  var ov = document.getElementById('pdm-guia'); if(!ov){ ov = document.createElement('div'); ov.id = 'pdm-guia'; ov.setAttribute('role', 'dialog'); ov.setAttribute('aria-modal', 'true'); document.body.appendChild(ov); }
  document.body.classList.add('vzm-lock');
  pdmGuiaPaint();
  clearInterval(state.pdmGTm);
  state.pdmGTm = setInterval(function(){
    var g = state.pdmG; if(!g || !document.getElementById('pdm-guia')){ clearInterval(state.pdmGTm); return; }
    if(g.paused || g.fin) return;
    g.left--;
    if(g.left<=0){ pdmGuiaNext(); return; }
    var t = document.getElementById('pdm-g-t'); if(t) t.textContent = Math.floor(g.left/60)+':'+('0'+(g.left%60)).slice(-2);
  }, 1000);
}
function pdmGuiaNext(){
  var g = state.pdmG, md = PDM_MED_IDX[g.id];
  if(g.i < md.guion.length-1){ g.i++; g.left = md.guion[g.i].s; } else { g.fin = true; }
  pdmGuiaPaint();
}
function pdmGuiaClose(){
  clearInterval(state.pdmGTm); state.pdmG = null;
  var ov = document.getElementById('pdm-guia'); if(ov) ov.remove();
  document.body.classList.remove('vzm-lock');
}
function pdmGuiaPaint(){
  var g = state.pdmG, md = PDM_MED_IDX[g.id], ov = document.getElementById('pdm-guia'); if(!ov) return;
  var body;
  if(g.fin){
    body = '<span class="vzm-gk">Has terminado</span><h2 class="vzm-gtxt">'+esc(md.n)+'</h2>'+
      '<div class="pdm-gfr">'+md.frases.map(function(f){ return '<p>«'+esc(f)+'»</p>'; }).join('')+'</div>'+
      '<p class="vzm-gsub">'+esc(md.reflex.join(' '))+'</p><p class="vzm-gsub">'+esc(md.cierre)+'</p>'+
      '<div class="vzm-vctl"><button type="button" class="btn primary" data-pdmg="done">Terminar</button></div>';
  } else {
    var ph = md.guion[g.i];
    body = '<span class="vzm-gk">'+esc(md.n)+' · paso '+(g.i+1)+' de '+md.guion.length+'</span>'+
      '<p class="vzm-gtxt pdm-gtxt">'+esc(ph.t)+'</p>'+
      '<div class="vzm-gbar"><i style="width:'+Math.round(g.i*100/md.guion.length)+'%"></i></div>'+
      '<p class="vzm-gnum" id="pdm-g-t">'+Math.floor(g.left/60)+':'+('0'+(g.left%60)).slice(-2)+'</p>'+
      '<div class="vzm-vctl"><button type="button" class="btn" data-pdmg="pause">'+(g.paused?'Seguir':'Pausa')+'</button><button type="button" class="btn primary" data-pdmg="next">Siguiente</button></div>'+
      '<button type="button" class="vzm-glink" data-pdmg="stop">Parar: esto me está generando malestar</button>';
  }
  ov.innerHTML = '<div class="vzm-gbox pdm-gbox"><button type="button" class="pdm-gx" data-pdmg="close" aria-label="Cerrar">×</button>'+body+'</div>';
  ov.querySelectorAll('[data-pdmg]').forEach(function(b){ b.addEventListener('click', function(){
    var a = b.getAttribute('data-pdmg');
    if(a==="pause"){ state.pdmG.paused = !state.pdmG.paused; pdmGuiaPaint(); }
    else if(a==="next") pdmGuiaNext();
    else if(a==="close") pdmGuiaClose();
    else if(a==="stop"){
      ov.innerHTML = '<div class="vzm-gbox pdm-gbox"><span class="vzm-gk">Has parado, y está bien</span><p class="vzm-gtxt pdm-gtxt">Abre los ojos. Nombra cinco cosas que ves, cuatro que oyes y tres que tocas. Respira despacio.</p><p class="vzm-gsub">Puedes volver otro día con un recuerdo más leve. Si el malestar no baja, habla con alguien de confianza o con un profesional. Si piensas en hacerte daño, llama al 024.</p><div class="vzm-vctl"><button type="button" class="btn primary" data-pdmg2="close">Cerrar</button></div></div>';
      clearInterval(state.pdmGTm);
      ov.querySelector('[data-pdmg2]').addEventListener('click', pdmGuiaClose);
    }
    else if(a==="done"){ var m = pdmMem(); m.meds[g.id] = (m.meds[g.id]||0)+1; pdmPersist(); tvToast("Meditación completada", "ok"); pdmGuiaClose(); if(state.activeTab==="diario" && state.diarioSubtab==="perdon") pdmRerender(); }
  }); });
}

/* ---- Render ---- */
function renderPerdon(){
  var view = pdmView(), head = pdmHeadHTML(view);
  function wireHead(){ wireSubnavDropdowns(); wireDiarioModuleTabs(renderPerdon); wireFzDropdown(); }
  if(view==="comunidad"){
    $("#main").innerHTML = head + diarioModuleComunidadHTML("perdon");
    wireHead(); wireDiarioModuleComunidad("perdon","Perdón",renderPerdon);
    return;
  }
  if(view==="descripcion"){
    $("#main").innerHTML = head + '<div class="val-page fz-page pdm-page is-descripcion">'+pdmDescripcionHTML()+'</div>';
    wireHead(); wirePerdonMod();
    return;
  }
  var needLegacy = view==="registro" || view==="consolidado";
  if((needLegacy && !state.forgivenessItemsLoaded) || (!needLegacy && !state.perdonModLoaded)){
    var el = state.subscribeStartedAt ? (Date.now()-state.subscribeStartedAt) : 0;
    $("#main").innerHTML = head + loadingOrStuckCard("Perdón", el<=10000); wireHead();
    var rb = $('#retry-db-load'); if(rb) rb.addEventListener('click', function(){ initDb(); });
    if(el<=10000) setTimeout(function(){ if(state.activeTab==="diario" && state.diarioSubtab==="perdon") renderPerdon(); }, 1500);
    return;
  }
  if(view==="registro"){
    $("#main").innerHTML = head + '<div class="val-page"><section class="card"><p class="sub" style="margin:0;">Tu registro anterior de perdón, tal como lo tenías.</p></section></div>' + perdonListHTML();
    wireHead(); wirePerdon();
    return;
  }
  if(view==="consolidado"){
    $("#main").innerHTML = head + '<div class="pd-cons" style="grid-column:1 / -1;">'+perdonConsolidadoHTML()+'</div>';
    wireHead();
    return;
  }
  if(view==="inicio"){
    $("#main").innerHTML = head + pdmInicioHTML();
    wireHead(); wireDiarioInicioCarousels();
    return;
  }
  if(view==="actividades"){
    $("#main").innerHTML = head + pdmActividadesHTML();
    wireHead(); wireCreenciasActividades(renderPerdon);
    return;
  }
  var body = view==="heridas" ? pdmHeridasHTML() : view==="dimensiones" ? pdmDimensionesHTML() : view==="ejercicios" ? pdmEjerciciosHTML()
    : view==="programa" ? (state.pdmDiaView ? pdmDiaViewHTML(state.pdmDiaView) : pdmProgramaHTML()) : view==="evaluacion" ? pdmEvaluacionHTML() : view==="resultados" ? pdmResultadosHTML() : pdmHoyHTML();
  $("#main").innerHTML = head + '<div class="val-page fz-page pdm-page is-'+view+'">'+body+'</div>';
  wireHead(); wirePerdonMod();
}
function pdmRerender(focusSel){
  var y = window.scrollY;
  renderPerdon();
  tvScrollNow(y);
  if(focusSel){ var f = document.querySelector(focusSel); if(f) try{ f.focus({preventScroll:true}); }catch(x){} }
}
function pdmGo(tab){ state.diarioModuleViewBySubtab = state.diarioModuleViewBySubtab || {}; state.diarioModuleViewBySubtab["diarioSubtab:perdon"] = tab; renderPerdon(); window.scrollTo(0, 0); }

/* ---- Acciones ---- */
function pdmAct(a, b, c){
  var m = pdmMem(), sel = '[data-pdm="'+[a, b, c].filter(function(x){ return x!==undefined; }).join(':')+'"]';
  switch(a){
    case "nueva": state.pdmNew = {emos:[]}; state.pdmHer = null; if(pdmView()!=="heridas") return pdmGo("heridas"); pdmRerender(); window.scrollTo(0, 0); return;
    case "nuevacancel": state.pdmNew = null; break;
    case "ndim": state.pdmNew.dim = b; state.pdmNew.tipo = null; break;
    case "ntipo": state.pdmNew.tipo = b; break;
    case "nemo": var em = state.pdmNew.emos = state.pdmNew.emos || [], ei = em.indexOf(b); if(ei>=0) em.splice(ei, 1); else em.push(b); break;
    case "nint": state.pdmNew.int = +b; break;
    case "nant": state.pdmNew.ant = b; break;
    case "nrep": state.pdmNew.rep = +b; break;
    case "nprof": state.pdmNew.prof = !state.pdmNew.prof; break;
    case "nsave":
      var n = state.pdmNew; if(!n || !n.dim || !n.tipo || n.int===undefined || n.int===null || !n.ant || !n.rep) return;
      var hr = {id:pdmUid(), dim:n.dim, tipo:n.tipo, quien:String(n.quien||"").trim(), que:String(n.que||"").trim(), emos:(n.emos||[]).slice(), int:n.int, ant:n.ant, rep:n.rep, prof:!!n.prof, estado:"activa", resp:{}, log:[{date:fzToday(), int:n.int}], created:nowISO()};
      m.heridas.push(hr); state.pdmNew = null; state.pdmHer = hr.id; pdmPersist(); tvToast("Perdón registrado", "ok");
      pdmRerender(); window.scrollTo(0, 0); return;
    case "her": state.pdmHer = b; state.pdmNew = null; if(pdmView()!=="heridas") return pdmGo("heridas"); pdmRerender(); window.scrollTo(0, 0); return;
    case "herback": state.pdmHer = null; pdmRerender(); window.scrollTo(0, 0); return;
    case "hest": var hx = pdmHerida(b); if(hx){ hx.estado = c; pdmPersistSoon(); } break;
    case "hdel": m.heridas = m.heridas.filter(function(x){ return x.id!==b; }); state.pdmHer = null; pdmPersist(); tvToast("Perdón eliminado", "ok"); pdmRerender(); window.scrollTo(0, 0); return;
    case "cksel": state.pdmCk = {id:b, int:null, v:null}; break;
    case "ckedit": state.pdmCk.edit = true; break;
    case "ckint": state.pdmCk.int = +b; break;
    case "ckv": state.pdmCk.v = +b; break;
    case "cksave":
      var ck = state.pdmCk, H = ck && pdmHerida(ck.id); if(!H || ck.int===null || ck.v===null) return;
      var hoy = fzToday(); H.log = (H.log||[]).filter(function(l){ return !(l.date===hoy && l.vueltas!==undefined); });
      H.log.push({date:hoy, int:ck.int, vueltas:ck.v}); state.pdmCk = {id:ck.id, int:null, v:null};
      pdmPersist(); tvToast("Anotado", "ok");
      break;
    case "ej": state.pdmEj = b; state.pdmEjHer = null; state.pdmEjCk = null; if(pdmView()!=="ejercicios") return pdmGo("ejercicios"); pdmRerender(); window.scrollTo(0, 0); return;
    case "ejh": state.pdmEj = b; state.pdmEjHer = c; state.pdmEjCk = null; return pdmGo("ejercicios");
    case "ejback": state.pdmEj = null; state.pdmEjCk = null; pdmRerender(); window.scrollTo(0, 0); return;
    case "ejf": state.pdmEjF = b; break;
    case "ejher": var ec = state.pdmEjCk; ec.herida = ec.herida===b ? null : b; break;
    case "ejsave":
      var e = state.pdmEjCk; if(!e) return;
      if(!e.resp.some(function(r){ return String(r||"").trim(); })){ tvToast("Escribe al menos una respuesta", "err"); return; }
      m.ejs.push({id:pdmUid(), ej:b, date:fzToday(), herida:e.herida||null, resp:e.resp.map(function(r){ return String(r||"").trim(); })});
      state.pdmEjCk = null; pdmPersist(); tvToast("Ejercicio guardado", "ok");
      break;
    case "med": pdmGuiaOpen(b); return;
    case "pstart": m.prog = {start:fzToday(), days:{}}; pdmPersist(); tvToast("Programa empezado: día 1 de 300", "ok"); return pdmGo("hoy");
    case "preset": m.prog = {start:null, days:{}}; state.pdmDia = null; state.pdmDiaView = null; pdmPersist(); tvToast("Programa reiniciado", "ok"); break;
    case "dia": state.pdmDiaView = +b; state.pdmDia = null; pdmRerender(); window.scrollTo(0, 0); return;
    case "diaback": state.pdmDiaView = null; state.pdmDia = null; pdmRerender(); window.scrollTo(0, 0); return;
    case "accion": state.pdmDia.accion = !state.pdmDia.accion; break;
    case "diaeval": state.pdmDia.eval = +b; break;
    case "diasave":
      var dk = state.pdmDia; if(!dk || !dk.eval) return;
      m.prog.days[b] = {done:true, resp:dk.resp.map(function(r){ return String(r||"").trim(); }), eval:dk.eval, accion:!!dk.accion, date:fzToday()};
      state.pdmDia = null; state.pdmDiaView = null; pdmPersist(); tvToast("Día "+b+" completado", "ok");
      pdmRerender(); window.scrollTo(0, 0); return;
    case "ev": state.pdmEv = state.pdmEv || {}; state.pdmEv[b] = +c; break;
    case "evsave":
      var ev = state.pdmEv || {};
      if(Object.keys(ev).length<9){ var er = document.getElementById('pdm-ev-err'); if(er){ er.textContent = "Puntúa los nueve aspectos."; er.classList.add('is-on'); } return; }
      var hoy2 = fzToday(); m.evals = m.evals.filter(function(x){ return x.date!==hoy2; }); m.evals.push({date:hoy2, v:JSON.parse(JSON.stringify(ev))});
      state.pdmEv = null; pdmPersist(); tvToast("Test guardado", "ok");
      return pdmGo("resultados");
  }
  pdmRerender(sel);
}
function wirePerdonMod(){
  var root = document.querySelector('.pdm-page'); if(!root) return;
  document.querySelectorAll('#main [data-pdm]').forEach(function(btn){ btn.addEventListener('click', function(){
    var p = btn.getAttribute('data-pdm').split(':');
    if(p[0]==="hdel"){ armDangerButton(btn, '¿Eliminar?', function(){ pdmAct("hdel", p[1]); }); return; }
    if(p[0]==="preset"){ armDangerButton(btn, '¿Reiniciar?', function(){ pdmAct("preset"); }); return; }
    if(p[0]==="ntipo" || p[0]==="nemo"){ pdmAct(p[0], p.slice(1).join(':')); return; }
    pdmAct(p[0], p[1], p[2]);
  }); });
  var q = root.querySelector('#pdm-n-quien'); if(q) q.addEventListener('input', function(){ state.pdmNew.quien = q.value; });
  var t = root.querySelector('#pdm-n-que'); if(t) t.addEventListener('input', function(){ state.pdmNew.que = t.value; });
  root.querySelectorAll('[data-pdm-resp]').forEach(function(ta){ ta.addEventListener('input', function(){
    var p = ta.getAttribute('data-pdm-resp').split(':'), H = pdmHerida(p[0]); if(!H) return; H.resp = H.resp || {}; H.resp[p[1]] = ta.value; pdmPersistSoon();
  }); ta.addEventListener('change', function(){ tvToast("Guardado", "ok"); }); });
  root.querySelectorAll('[data-pdm-ej]').forEach(function(ta){ ta.addEventListener('input', function(){ if(state.pdmEjCk) state.pdmEjCk.resp[+ta.getAttribute('data-pdm-ej')] = ta.value; }); });
  root.querySelectorAll('[data-pdm-dia]').forEach(function(ta){ ta.addEventListener('input', function(){ if(state.pdmDia) state.pdmDia.resp[+ta.getAttribute('data-pdm-dia')] = ta.value; }); });
  root.querySelectorAll('details[data-pdm-dim]').forEach(function(dt){ dt.addEventListener('toggle', function(){ if(dt.open) state.pdmDimOpen = dt.getAttribute('data-pdm-dim'); }); });
}


/* =====================================================================
   Tareas diarias → Creencias: sistema integral de creencias (descubrir, cuestionar, construir y actuar).
   Fundamentos (12 preguntas), catálogo de 37 creencias limitantes (TV_CREENCIAS_SUGERENCIAS), mis creencias
   con 7 preguntas, 23 ejercicios, meditaciones de Actividades, evaluación en 8 aspectos (1–10) y programa de
   30 días. Se conservan en Análisis: Repaso diario (sugerencias, hábito icpBeliefsRead), Transformaciones
   anteriores (icpBeliefTransforms) y Meditaciones anteriores.
   Datos (privados): config/creencias = {mis:[{id,texto,cat,src,cree0,imp,nueva,nueva0,estado,resp:{},
   log:[{date,vieja,nueva,ev}],created}], ejs:[{id,ej,date,cre,resp:[]}], prog:{start,days:{n:{done,resp,eval,accion,date}}},
   evals:[{date,v:{dim:n}}], updatedAt}.
   ===================================================================== */
var CRM_TABS = [{id:"inicio", label:"Inicio"}, {id:"descripcion", label:"Descripción"}, {id:"actividades", label:"Meditaciones"}, {id:"test", label:"Test"}, {id:"mis", label:"Registro"}, {id:"hoy", label:"Tareas diarias"},
  {id:"ejercicios", label:"Ejercicios"}, {id:"resultados", label:"Evaluación"}, {id:"programa", label:"Programa 90 días"}, {id:"evaluacion", label:"Autoevaluación"},
  {id:"sugerencias", label:"Repaso diario"}, {id:"recursos", label:"Transformaciones anteriores"}, {id:"actividad", label:"Meditaciones anteriores"}];
var CRM_ANALISIS = [];
/* Vistas que no salen en el menú: el programa se abre desde Tareas diarias; las tres anteriores ya no se muestran. */
var CRM_OCULTAS = ["programa", "evaluacion", "sugerencias", "recursos", "actividad"];
var CRM_N = 90;
var CRM = {"faq":[{"q":"¿Qué es una creencia?","a":"Una idea que das por cierta sobre ti, los demás, el mundo o el futuro, y desde la que interpretas lo que te pasa. Muchas no se eligieron conscientemente: se aprendieron y funcionan como gafas que no sabes que llevas puestas."},{"q":"¿Cómo se forman?","a":"A partir de experiencias repetidas o muy intensas, de lo que oíste en tu familia y tu entorno, de la cultura y de las conclusiones que sacaste de niño para entender lo que vivías. En su momento tuvieron sentido; el problema es que a veces siguen funcionando cuando ya no encajan con tu vida."},{"q":"¿Qué tipos hay?","a":"La terapia cognitiva de Aaron Beck distingue tres niveles: creencias nucleares (ideas profundas y globales, como «no valgo»), creencias intermedias (reglas y suposiciones, como «si no lo hago perfecto, me rechazarán») y pensamientos automáticos (lo que te dices en el momento, como «lo voy a estropear»). Trabajar los pensamientos ayuda a llegar a las creencias."},{"q":"¿Qué es una creencia limitante?","a":"Una creencia que te impide actuar según lo que te importa o que te hace sufrir más de lo necesario, y que además no se ajusta del todo a los hechos. No es «una creencia negativa»: «hay riesgos al invertir» es negativa pero útil."},{"q":"¿Por qué se mantienen aunque nos hagan daño?","a":"Porque nos fijamos más en lo que las confirma (sesgo de confirmación), evitamos las situaciones que podrían desmentirlas y a veces actuamos de forma que las hace realidad (profecía autocumplida). También pueden protegernos: «no soy capaz» evita el riesgo de intentarlo y fracasar."},{"q":"¿Una creencia es lo mismo que un hecho?","a":"No. «Suspendí el examen» es un hecho; «soy torpe» es una creencia. Las creencias se sienten como hechos porque llevan mucho tiempo con nosotros. Distinguirlos es el primer paso para cambiarlas."},{"q":"¿Se pueden cambiar?","a":"Sí, aunque lleva tiempo. La terapia cognitiva tiene buena evidencia en cambiar creencias mediante el cuestionamiento y, sobre todo, los experimentos conductuales: probar en la realidad lo que predice la creencia. La investigación sobre mentalidad de crecimiento (Dweck) muestra que creer que las capacidades pueden desarrollarse cambia cómo afrontamos los retos, aunque los efectos de las intervenciones breves son modestos."},{"q":"¿Sirven las afirmaciones positivas?","a":"Depende. Repetirte algo que no crees en absoluto («soy maravilloso») puede tener el efecto contrario en personas con baja autoestima (Wood y otros, 2009). Funcionan mejor las creencias alternativas creíbles y realistas, y sobre todo reunir pruebas reales a su favor."},{"q":"¿Qué papel tiene la acción?","a":"Central. Las creencias cambian más con experiencias que con argumentos. Actuar «como si» la creencia nueva fuera cierta, en pasos pequeños, genera las pruebas que la mente necesita."},{"q":"¿Cuánto se tarda?","a":"Depende de lo antigua y profunda que sea la creencia. Algunas pierden fuerza en semanas; las nucleares pueden llevar meses. Lo normal es que la credibilidad baje poco a poco, con altibajos."},{"q":"¿Cómo sé que una creencia está cambiando?","a":"Te la crees menos cuando aparece, la detectas antes, actúas aunque aparezca y encuentras pruebas de la creencia nueva sin buscarlas tanto."},{"q":"¿Cuándo conviene pedir ayuda profesional?","a":"Cuando una creencia está ligada a un trauma, a una depresión o ansiedad intensas, o te hace pensar que no merece la pena vivir. Un psicólogo puede trabajarla contigo con seguridad."}],"noes":["No es pensar en positivo ni negar los problemas reales.","No es culparte por lo que crees: las creencias se aprendieron.","No es sustituir una idea por otra a la fuerza.","No es despreciar lo que aprendiste de tu familia: puedes agradecerlo y revisarlo.","No es un tratamiento psicológico."],"niveles":[["Nuclear","Idea profunda sobre ti, los demás o el mundo.","«No soy suficiente»"],["Intermedia","Regla o suposición que se deriva de ella.","«Si no lo hago perfecto, me rechazarán»"],["Pensamiento automático","Lo que te dices en el momento.","«Seguro que lo estropeo»"]],"preguntas":[["dice","¿Qué me dice exactamente esta creencia? ¿Qué regla me impone?"],["origen","¿Desde cuándo la tengo? ¿De quién o de qué experiencia la aprendí?"],["protege","¿De qué me ha protegido? ¿Para qué me sirvió en su momento?"],["cuesta","¿Qué me está costando hoy? ¿Qué no hago por culpa de ella?"],["favor","¿Qué pruebas reales tengo a favor?"],["contra","¿Qué pruebas tengo en contra o qué excepciones recuerdo?"],["sinella","¿Qué haría distinto esta semana si no me la creyera?"]],"estados":[["activa","Me limita"],["cuestionando","La estoy cuestionando"],["transformada","Ya no me limita"]],"evdims":[{"id":"detectar","n":"Detectar mis creencias","b":["No sé qué creencias me limitan.","Las intuyo, pero me cuesta nombrarlas.","Identifico algunas cuando alguien me las señala.","Detecto mis creencias en el momento en que aparecen.","Las veo venir y sé qué situaciones las activan."]},{"id":"hechos","n":"Separar hechos de interpretaciones","b":["Mis creencias me parecen hechos indiscutibles.","A veces dudo, pero suelo darlas por ciertas.","Distingo hechos de interpretaciones si me paro a pensarlo.","Suelo distinguirlos en el momento.","Distingo con facilidad lo que pasó de lo que me cuento."]},{"id":"cuestionar","n":"Cuestionarlas","b":["Nunca cuestiono lo que creo.","Lo intento, pero vuelvo enseguida a la creencia.","Busco pruebas a favor y en contra de vez en cuando.","Cuestiono mis creencias con preguntas concretas.","Las cuestiono con curiosidad, sin juzgarme."]},{"id":"credibilidad","n":"Libre de la creencia limitante","b":["Me la creo totalmente.","Me la creo casi siempre.","Me la creo a medias.","Me la creo poco y solo en momentos difíciles.","Apenas me la creo; la reconozco como una idea vieja."]},{"id":"nueva","n":"Fuerza de la creencia nueva","b":["No me creo la alternativa.","Me parece cierta solo en teoría.","A veces la siento cierta.","La siento cierta la mayor parte del tiempo.","Es mi forma natural de verlo."]},{"id":"accion","n":"Actuar a pesar de la creencia","b":["La creencia decide lo que hago.","Evito casi todo lo que la desafía.","Actúo a pesar de ella en situaciones fáciles.","Actúo a pesar de ella la mayoría de las veces.","Hago lo que me importa aunque la creencia aparezca."]},{"id":"flexibilidad","n":"Mentalidad de crecimiento","b":["Creo que soy como soy y no puedo cambiar.","Creo que otros pueden cambiar, pero yo no.","Creo que puedo mejorar en algunas cosas.","Veo los errores como información para aprender.","Busco retos porque sé que me hacen crecer."]},{"id":"compasion","n":"Tratarme con comprensión","b":["Me castigo por tener estas creencias.","Me juzgo a menudo por ellas.","Alterno el juicio con algo de comprensión.","Entiendo de dónde vienen mis creencias.","Me trato con comprensión mientras las cambio."]}],"refs":[["Beck, terapia cognitiva y niveles de creencias (Beck, 1976; J. Beck, 2011)","c"],["Ellis, modelo ABC de la terapia racional emotiva","c"],["Padesky, registro de datos positivos y experimentos conductuales","c"],["Bennett-Levy y otros, Oxford Guide to Behavioural Experiments (2004)","c"],["Dweck, mentalidad de crecimiento (2006); Sisk y otros, metaanálisis (2018)","c"],["Wood, Perunovic y Lee, afirmaciones positivas (2009)","c"],["Gollwitzer, intenciones de implementación (1999)","c"],["Neff, autocompasión","c"],["Epicteto: «no nos perturban las cosas, sino las opiniones sobre las cosas»","f"],["Sócrates, el método socrático de preguntas","f"],["Robbins, creencias y significado; Lipton, Dispenza, Hay: propuestas de crecimiento personal","o"],["Budismo: ver los pensamientos como pensamientos (Thich Nhat Hanh)","e"]]};
var CRM_EJ = [{"id":"detectar","n":"Detectar la creencia","f":"detectar","dur":10,"obj":"Poner en palabras una creencia que te limita.","desc":"Muchas creencias funcionan en silencio. Se detectan mirando las situaciones en las que te frenas o sufres más de la cuenta.","pasos":["Piensa en una situación reciente en la que te frenaste o te sentiste mal.","Escribe qué te dijiste en ese momento, tal cual.","Pregúntate: «Si eso fuera verdad, ¿qué diría de mí, de los demás o del mundo?».","Escribe la creencia en una frase corta."],"preguntas":["La situación:","Lo que me dije:","La creencia que hay debajo:"],"resultado":"Una creencia concreta con la que trabajar.","precaucion":"Si aparece una creencia muy dolorosa sobre tu valor como persona, trabájala poco a poco o con apoyo."},{"id":"flecha","n":"La flecha descendente","f":"detectar","dur":12,"obj":"Llegar de un pensamiento automático a la creencia profunda que lo sostiene.","desc":"Técnica de la terapia cognitiva (Burns, Beck): preguntarse repetidamente qué significaría si el pensamiento fuera cierto.","pasos":["Escribe un pensamiento que te moleste (por ejemplo: «Mi jefe no ha contestado mi correo»).","Pregúntate: «Si eso fuera cierto, ¿qué significaría?». Escribe la respuesta.","Repite la pregunta con la nueva respuesta, tres o cuatro veces.","Para cuando llegues a una frase sobre ti, los demás o el mundo. Esa es la creencia."],"preguntas":["Pensamiento de partida:","¿Y eso qué significaría?","¿Y eso qué significaría?","La creencia de fondo:"],"resultado":"Ver cómo un pensamiento pequeño se conecta con una creencia grande.","precaucion":"Es normal que la creencia final remueva. Respira y trátate con amabilidad."},{"id":"hechos","n":"Hecho o interpretación","f":"hechos","dur":8,"obj":"Separar lo que ocurrió de lo que te cuentas sobre ello.","desc":"Basado en Epicteto y en la terapia cognitiva: las creencias se disfrazan de hechos.","pasos":["Escribe la situación solo con hechos observables, como lo grabaría una cámara.","Escribe tu interpretación.","Escribe dos interpretaciones alternativas posibles.","Pregúntate cuál es más probable con los datos que tienes."],"preguntas":["Los hechos:","Mi interpretación:","Otras dos interpretaciones:"],"resultado":"Más distancia entre lo que pasa y lo que crees que significa.","precaucion":"Algunas interpretaciones negativas son correctas. No se trata de negarlas, sino de comprobarlas."},{"id":"abc","n":"El modelo ABC","f":"hechos","dur":10,"obj":"Ver cómo una creencia conecta una situación con tu emoción y tu reacción.","desc":"Modelo de Albert Ellis: A (acontecimiento) no causa C (consecuencia emocional) directamente; pasa por B (creencia).","pasos":["A: describe el acontecimiento.","C: describe cómo te sentiste y qué hiciste.","B: escribe qué creíste en ese momento que explica esa reacción.","Pregúntate: con otra creencia, ¿cómo habría sido C?"],"preguntas":["A · Acontecimiento:","B · Creencia:","C · Emoción y reacción:","Con otra creencia, ¿qué habría pasado?"],"resultado":"Entender que puedes influir en tu reacción cambiando la creencia.","precaucion":"No significa que tus emociones sean culpa tuya; solo que tienes margen."},{"id":"evidencias","n":"Pruebas a favor y en contra","f":"cuestionar","dur":15,"obj":"Examinar la creencia como lo haría un buen juez: con pruebas.","desc":"El cuestionamiento de evidencias es una de las técnicas centrales de la terapia cognitiva.","pasos":["Escribe la creencia y cuánto te la crees (0–100 %).","Escribe las pruebas a favor: hechos, no sensaciones.","Escribe las pruebas en contra y las excepciones.","Escribe una conclusión equilibrada.","Vuelve a puntuar cuánto te la crees."],"preguntas":["Pruebas a favor:","Pruebas en contra y excepciones:","Conclusión equilibrada:"],"resultado":"Una visión más realista, que suele bajar la credibilidad de la creencia.","precaucion":"Si no encuentras pruebas en contra, pide ayuda a alguien de confianza: a solas es fácil no verlas."},{"id":"socratico","n":"Preguntas socráticas","f":"cuestionar","dur":10,"obj":"Cuestionar la creencia con preguntas, sin pelearte con ella.","desc":"Inspirado en el método socrático: preguntar en lugar de afirmar.","pasos":["¿Es siempre verdad? ¿Hay alguna excepción?","¿Cómo lo sé? ¿Lo pensaría igual otra persona?","¿Qué le diría a un amigo que pensara esto?","¿Qué es lo peor, lo mejor y lo más probable que pase?","¿Me ayuda pensarlo así?"],"preguntas":["Mis respuestas:"],"resultado":"Abrir grietas en una creencia rígida.","precaucion":"Hazlo con curiosidad, no como un juicio contra ti."},{"id":"doble","n":"El doble rasero","f":"cuestionar","dur":8,"obj":"Comprobar si te aplicas una regla más dura que a los demás.","desc":"Solemos juzgarnos con más dureza que a cualquier otra persona.","pasos":["Imagina que un amigo te cuenta que cree esto de sí mismo.","Escribe qué le dirías.","Pregúntate por qué no te lo dices a ti."],"preguntas":["Lo que le diría a un amigo:","¿Por qué no me lo digo a mí?"],"resultado":"Una mirada más justa y compasiva sobre ti.","precaucion":"Si te cuesta, imagina a alguien concreto a quien quieras."},{"id":"continuo","n":"El continuo","f":"cuestionar","dur":10,"obj":"Pasar del todo o nada a una escala de grises.","desc":"Las creencias nucleares suelen ser absolutas («soy un fracaso»). Situarlas en una escala las hace más realistas (Padesky).","pasos":["Dibuja una línea de 0 a 100 sobre la cualidad (por ejemplo, «éxito»).","Coloca a varias personas que conoces.","Colócate a ti, con datos.","Observa si de verdad estás en el extremo."],"preguntas":["Dónde me sitúo y por qué:"],"resultado":"Reconocer que no eres «todo» ni «nada».","precaucion":"Compárate con personas reales, no con ideales."},{"id":"origen","n":"De dónde viene","f":"detectar","dur":12,"obj":"Entender cuándo y de quién aprendiste la creencia.","desc":"Conocer el origen ayuda a ver la creencia como algo aprendido, no como una verdad sobre ti.","pasos":["Recuerda la primera vez que pensaste así o lo oíste.","Escribe quién lo decía o qué experiencia lo enseñó.","Pregúntate si esa persona o situación tenía razón, o solo su punto de vista.","Escribe qué tenía sentido entonces y ya no."],"preguntas":["Cuándo y de quién la aprendí:","Lo que tenía sentido entonces:","Lo que ya no encaja hoy:"],"resultado":"Más distancia: «esto lo aprendí, no lo soy».","precaucion":"No se trata de culpar a nadie. Si aparece un recuerdo doloroso, para cuando lo necesites."},{"id":"costes","n":"Coste y beneficio","f":"accion","dur":10,"obj":"Ver qué te da y qué te quita la creencia.","desc":"Las creencias se mantienen porque algo nos dan (protección, comodidad). Ver los costes da motivación para cambiarlas.","pasos":["Escribe qué te aporta creerla (por ejemplo, evitar el riesgo de fracasar).","Escribe qué te cuesta (oportunidades, relaciones, salud).","Decide si quieres seguir pagando ese precio."],"preguntas":["Lo que me aporta:","Lo que me cuesta:","Mi decisión:"],"resultado":"Una razón propia para cambiar.","precaucion":"Reconocer el beneficio no es un fallo: es entenderte."},{"id":"alternativa","n":"Construir la creencia nueva","f":"nueva","dur":12,"obj":"Formular una creencia alternativa realista y creíble.","desc":"Funciona mejor una alternativa creíble que una afirmación exagerada (Wood, 2009).","pasos":["Escribe la creencia limitante.","Escribe una alternativa que sea verdad aunque te cueste sentirla («puedo aprender…» mejor que «soy brillante»).","Puntúa cuánto te la crees (0–100 %). Si es menos de 20 %, suavízala.","Escribe tres pruebas, aunque sean pequeñas, de que la nueva es cierta."],"preguntas":["Creencia nueva:","Tres pruebas a favor:"],"resultado":"Una creencia nueva con la que puedes empezar a trabajar.","precaucion":"Evita las alternativas que niegan problemas reales."},{"id":"registro","n":"Registro de pruebas positivas","f":"nueva","dur":3,"obj":"Reunir cada día pruebas de la creencia nueva.","desc":"Técnica de Christine Padesky: anotar a diario pequeños datos que apoyan la creencia nueva, porque la mente tiende a no verlos.","pasos":["Escribe tu creencia nueva arriba.","Cada noche, anota al menos una situación del día que la apoye, por pequeña que sea.","Una vez por semana, relee la lista."],"preguntas":["Pruebas de hoy:"],"resultado":"Con las semanas, la creencia nueva gana peso.","precaucion":"Cuenta también las pruebas pequeñas: son las que más se olvidan."},{"id":"experimento","n":"Experimento conductual","f":"accion","dur":20,"obj":"Poner a prueba la creencia en la vida real.","desc":"Los experimentos conductuales son de lo más eficaz para cambiar creencias (Bennett-Levy, 2004): la experiencia convence más que los argumentos.","pasos":["Escribe la predicción de la creencia («si pido ayuda, me dirán que no»).","Diseña una prueba pequeña y segura.","Hazla.","Escribe qué pasó de verdad.","Compara con la predicción y saca una conclusión."],"preguntas":["Predicción:","Mi prueba:","Qué pasó:","Conclusión:"],"resultado":"Datos reales que suelen contradecir la creencia, o que te ayudan a ajustarla.","precaucion":"Empieza por pruebas pequeñas y seguras. Si la predicción se cumple, aprende de ello sin castigarte."},{"id":"comosi","n":"Actuar como si","f":"accion","dur":5,"obj":"Comportarte un día como si la creencia nueva fuera cierta.","desc":"Las acciones crean pruebas. Actuar según la creencia nueva, en pasos pequeños, la refuerza.","pasos":["Elige una situación de hoy.","Pregúntate: «Si creyera lo nuevo, ¿qué haría aquí?».","Hazlo, aunque sea en pequeño.","Por la noche, escribe qué pasó y cómo te sentiste."],"preguntas":["Qué hice:","Qué pasó:"],"resultado":"Experiencias que la mente puede usar como pruebas.","precaucion":"«Como si» no significa fingir emociones, sino probar conductas."},{"id":"intencion","n":"Si… entonces…","f":"accion","dur":5,"obj":"Preparar una respuesta para cuando aparezca la creencia.","desc":"Las intenciones de implementación (Gollwitzer, 1999) aumentan la probabilidad de actuar como queremos.","pasos":["Identifica la situación en la que suele aparecer la creencia.","Escribe: «Si aparece [creencia] cuando [situación], entonces [acción concreta]».","Repítela en voz alta."],"preguntas":["Mi plan si… entonces…:"],"resultado":"Una respuesta automática nueva ante un disparador viejo.","precaucion":"Elige acciones pequeñas y realistas."},{"id":"palabras","n":"Siempre, nunca, todo, nadie","f":"hechos","dur":5,"obj":"Detectar las palabras absolutas que sostienen la creencia.","desc":"Las creencias limitantes suelen usar absolutos. Cambiarlos por palabras más precisas las ajusta a la realidad.","pasos":["Escribe la creencia.","Subraya los absolutos: siempre, nunca, todo, nadie, nada.","Reescríbela con palabras precisas: «a veces», «en esta situación», «todavía»."],"preguntas":["La creencia reescrita:"],"resultado":"Una versión más justa y menos pesada.","precaucion":"No cambies solo las palabras: comprueba que la nueva frase es verdad."},{"id":"todavia","n":"El poder del «todavía»","f":"flexibilidad","dur":5,"obj":"Pasar de una mentalidad fija a una de crecimiento.","desc":"Añadir «todavía» a «no sé» o «no puedo» recuerda que las capacidades se desarrollan (Dweck).","pasos":["Escribe tres frases del tipo «no soy capaz de…» o «no sé…».","Añade «todavía» a cada una.","Escribe un primer paso para aprenderlo."],"preguntas":["Mis frases con «todavía»:","Primer paso:"],"resultado":"Ver tus límites como puntos de partida.","precaucion":"No todo se puede aprender a cualquier nivel; el objetivo es mejorar, no la perfección."},{"id":"exitos","n":"Mi historia de logros","f":"nueva","dur":15,"obj":"Recordar momentos que contradicen la creencia.","desc":"La memoria favorece lo que confirma nuestras creencias. Recuperar logros olvidados equilibra la balanza.","pasos":["Divide tu vida en etapas (infancia, estudios, trabajo, relaciones…).","Escribe al menos un logro o momento de valía en cada etapa.","Relee la lista y pregúntate qué dice de ti."],"preguntas":["Mis logros por etapas:","Qué dicen de mí:"],"resultado":"Pruebas acumuladas a favor de una visión más justa de ti.","precaucion":"Cuentan también los logros pequeños o que nadie vio."},{"id":"preguntar","n":"Preguntar a otros","f":"cuestionar","dur":10,"obj":"Contrastar la creencia con la mirada de personas de confianza.","desc":"Una prueba de realidad social: los demás no siempre nos ven como creemos.","pasos":["Elige a dos o tres personas de confianza.","Pregúntales algo concreto relacionado con la creencia (por ejemplo, «¿en qué crees que soy bueno?»).","Escribe sus respuestas sin discutirlas."],"preguntas":["Lo que me dijeron:","Lo que me sorprendió:"],"resultado":"Información externa que suele desmentir la creencia.","precaucion":"Elige personas que te traten bien."},{"id":"autocompasion","n":"Comprender mis creencias","f":"compasion","dur":8,"obj":"Tratarte con comprensión por tener creencias limitantes.","desc":"Las creencias se aprendieron por buenas razones. Juzgarte por tenerlas solo añade otra creencia limitante (Neff).","pasos":["Escribe la creencia.","Escribe qué viviste que hace comprensible que la creyeras.","Dite: «Tiene sentido que lo creyera. Ahora puedo elegir otra cosa»."],"preguntas":["Por qué tiene sentido que la creyera:"],"resultado":"Cambiar desde la amabilidad, no desde el reproche.","precaucion":"Si aparece mucho dolor de la infancia, considera hacerlo acompañado."},{"id":"carta","n":"Carta de despedida a la creencia","f":"credibilidad","dur":15,"obj":"Despedirte de una creencia que ya no te sirve.","desc":"Escribir a la creencia como si fuera alguien que te acompañó ayuda a reconocer su función y soltarla (escritura expresiva).","pasos":["Escribe a la creencia: «Querida creencia de que…».","Agradécele lo que te protegió.","Dile lo que te ha costado.","Dile qué creencia ocupará su lugar."],"preguntas":["Mi carta:"],"resultado":"Un cierre simbólico que refuerza el cambio.","precaucion":"Puede remover emociones; date tiempo después."},{"id":"futuro","n":"Mi yo con la creencia nueva","f":"nueva","dur":10,"obj":"Imaginar con detalle cómo vivirías con la creencia nueva.","desc":"Imaginar conductas concretas prepara para hacerlas, sobre todo si después se planifican (contraste mental de Oettingen).","pasos":["Imagina un día dentro de un año en el que ya crees lo nuevo.","Escribe qué haces, cómo hablas y qué decides.","Escribe qué obstáculo podría aparecer.","Escribe qué harás cuando aparezca."],"preguntas":["Cómo es ese día:","El obstáculo y qué haré:"],"resultado":"Una imagen clara y un plan para acercarte a ella.","precaucion":"Imaginar no sustituye a actuar: termina con una acción concreta."},{"id":"identidad","n":"De creencia a identidad","f":"nueva","dur":8,"obj":"Convertir la creencia nueva en hábitos que la demuestren.","desc":"Cada acción es un voto por la persona que quieres ser. Los hábitos pequeños sostienen la creencia nueva.","pasos":["Escribe la creencia nueva como identidad («soy alguien que…»).","Elige un hábito diario de dos minutos que la demuestre.","Decide cuándo y dónde lo harás."],"preguntas":["Soy alguien que…","Mi hábito de dos minutos:","Cuándo y dónde:"],"resultado":"Un gesto diario que refuerza la creencia nueva.","precaucion":"Empieza tan pequeño que no puedas fallar."}];
var CRM_PROG = {"sems":[{"n":1,"t":"Descubrir","d":"Detectar tus creencias, entender de dónde vienen y separar hechos de interpretaciones."},{"n":2,"t":"Cuestionar","d":"Examinar tus creencias con pruebas y preguntas, con curiosidad y sin juzgarte."},{"n":3,"t":"Construir","d":"Formular creencias nuevas, realistas y creíbles, y empezar a reunir pruebas a su favor."},{"n":4,"t":"Actuar e integrar","d":"Ponerlas a prueba en la vida real y convertirlas en hábitos."}],"dias":[{"sem":1,"tema":"Qué es una creencia","conc":"Una creencia es una idea que das por cierta y desde la que interpretas lo que te pasa. Muchas se aprendieron sin elegirlas.","ej":"","pregs":["¿Qué creencia sobre mí he dado siempre por cierta?"],"accion":"Lee en Descripción las preguntas para entender las creencias.","min":10},{"sem":1,"tema":"Mi test","conc":"Puntuar creencias habituales ayuda a reconocer las propias.","ej":"","pregs":["¿Cuáles de estas creencias me suenan?"],"accion":"Haz el test y añade al «Registro» las dos que más te limiten.","min":15},{"sem":1,"tema":"Detectar la creencia","conc":"Las creencias aparecen en las situaciones en las que te frenas o sufres más de la cuenta.","ej":"detectar","pregs":["¿En qué situación de hoy apareció?"],"accion":"Haz el ejercicio con una situación reciente.","min":10},{"sem":1,"tema":"Bajar a la raíz","conc":"Debajo de cada pensamiento automático suele haber una creencia más profunda (Beck).","ej":"flecha","pregs":["¿A qué creencia de fondo llegué?"],"accion":"Haz la flecha descendente.","min":12},{"sem":1,"tema":"De dónde viene","conc":"Ver la creencia como algo aprendido te da distancia: «esto lo aprendí, no lo soy».","ej":"origen","pregs":["¿De quién o de qué la aprendí?"],"accion":"Haz el ejercicio y responde en tu creencia «¿desde cuándo la tengo?».","min":12},{"sem":1,"tema":"Hechos e interpretaciones","conc":"Las creencias se disfrazan de hechos. Separarlos es el primer paso para cambiarlas.","ej":"hechos","pregs":["¿Qué parte era hecho y qué parte interpretación?"],"accion":"Haz el ejercicio con algo que te pasó esta semana.","min":8},{"sem":1,"tema":"Evaluación inicial","conc":"Medimos tu punto de partida en ocho aspectos. Cambiar una creencia es un proceso, no un interruptor.","ej":"","pregs":["¿Qué he descubierto esta semana?"],"accion":"Haz tu autoevaluación inicial desde la pestaña Evaluación.","min":10},{"sem":2,"tema":"El modelo ABC","conc":"Entre lo que pasa y cómo reaccionas hay una creencia (Ellis).","ej":"abc","pregs":["¿Cómo habría reaccionado con otra creencia?"],"accion":"Haz el ABC de una situación de hoy.","min":10},{"sem":2,"tema":"Pruebas a favor y en contra","conc":"Examina la creencia como un juez: con hechos, no con sensaciones.","ej":"evidencias","pregs":["¿Qué conclusión equilibrada saco?"],"accion":"Haz el ejercicio con tu creencia principal y anota cuánto te la crees antes y después.","min":15},{"sem":2,"tema":"Preguntas socráticas","conc":"Preguntar abre grietas en las ideas rígidas mejor que discutir con ellas.","ej":"socratico","pregs":["¿Qué pregunta me ha hecho dudar más?"],"accion":"Responde a las cinco preguntas.","min":10},{"sem":2,"tema":"El doble rasero","conc":"Solemos juzgarnos con una dureza que no aplicaríamos a nadie.","ej":"doble","pregs":["¿Qué le diría a un amigo?"],"accion":"Haz el ejercicio y dite en voz alta lo que le dirías a ese amigo.","min":8},{"sem":2,"tema":"Todo o nada","conc":"Las creencias absolutas se suavizan cuando las colocas en una escala.","ej":"continuo","pregs":["¿Dónde me sitúo de verdad?"],"accion":"Haz el continuo.","min":10},{"sem":2,"tema":"Siempre y nunca","conc":"Los absolutos sostienen las creencias. Las palabras precisas las ajustan a la realidad.","ej":"palabras","pregs":["¿Cómo queda la creencia reescrita?"],"accion":"Reescribe tu creencia sin absolutos.","min":5},{"sem":2,"tema":"Lo que me cuesta","conc":"Las creencias se mantienen porque algo nos dan. Ver lo que nos quitan da motivación.","ej":"costes","pregs":["¿Quiero seguir pagando este precio?"],"accion":"Haz el ejercicio de coste y beneficio.","min":10},{"sem":3,"tema":"Comprender mis creencias","conc":"Tus creencias tuvieron sentido. Juzgarte por ellas no ayuda a cambiarlas (Neff).","ej":"autocompasion","pregs":["¿Por qué tiene sentido que lo creyera?"],"accion":"Haz el ejercicio y escucha una de las Meditaciones.","min":15},{"sem":3,"tema":"La creencia nueva","conc":"Una alternativa creíble funciona mejor que una afirmación exagerada (Wood, 2009).","ej":"alternativa","pregs":["¿Cuánto me creo la nueva (0–100 %)?"],"accion":"Escribe la creencia nueva en tu ficha del «Registro».","min":12},{"sem":3,"tema":"Reunir pruebas","conc":"La mente no ve las pruebas de lo nuevo si no las busca (Padesky).","ej":"registro","pregs":["¿Qué prueba encontré hoy?"],"accion":"Anota en Tareas diarias una prueba a favor de la creencia nueva. Hazlo cada día desde hoy.","min":5},{"sem":3,"tema":"Mi historia de logros","conc":"Recuperar logros olvidados equilibra la balanza de la memoria.","ej":"exitos","pregs":["¿Qué dicen de mí estos logros?"],"accion":"Escribe al menos un logro por etapa de tu vida.","min":15},{"sem":3,"tema":"Lo que ven otros","conc":"Los demás no siempre nos ven como creemos.","ej":"preguntar","pregs":["¿Qué me sorprendió?"],"accion":"Pregunta a dos personas de confianza.","min":10},{"sem":3,"tema":"El poder del «todavía»","conc":"Las capacidades se desarrollan con práctica (Dweck).","ej":"todavia","pregs":["¿Qué primer paso puedo dar?"],"accion":"Reescribe tres «no puedo» con «todavía».","min":5},{"sem":3,"tema":"Mi yo con la creencia nueva","conc":"Imaginar y luego planificar los obstáculos prepara para actuar (Oettingen).","ej":"futuro","pregs":["¿Qué obstáculo aparecerá y qué haré?"],"accion":"Haz el ejercicio y elige una acción para mañana.","min":10},{"sem":4,"tema":"Experimento conductual","conc":"La experiencia convence más que los argumentos.","ej":"experimento","pregs":["¿Qué pasó comparado con la predicción?"],"accion":"Diseña y haz un experimento pequeño y seguro.","min":20},{"sem":4,"tema":"Actuar como si","conc":"Las acciones crean las pruebas que la creencia nueva necesita.","ej":"comosi","pregs":["¿Qué hice distinto hoy?"],"accion":"Actúa hoy una vez como si creyeras lo nuevo.","min":5},{"sem":4,"tema":"Si… entonces…","conc":"Preparar la respuesta aumenta la probabilidad de actuar como quieres (Gollwitzer).","ej":"intencion","pregs":["¿Cuál es mi plan?"],"accion":"Escribe tu plan y repítelo en voz alta.","min":5},{"sem":4,"tema":"Segundo experimento","conc":"Repetir pruebas en situaciones distintas consolida el cambio.","ej":"experimento","pregs":["¿Qué he aprendido de los dos experimentos?"],"accion":"Haz un experimento algo más difícil que el primero.","min":20},{"sem":4,"tema":"De creencia a identidad","conc":"Cada acción es un voto por la persona que quieres ser.","ej":"identidad","pregs":["¿Soy alguien que…?"],"accion":"Elige tu hábito de dos minutos y hazlo hoy.","min":8},{"sem":4,"tema":"Despedir la creencia vieja","conc":"Reconocer lo que la creencia te dio ayuda a soltarla.","ej":"carta","pregs":["¿Qué le agradezco y qué le digo adiós?"],"accion":"Escribe tu carta de despedida.","min":15},{"sem":4,"tema":"Repasar las pruebas","conc":"Releer las pruebas acumuladas refuerza la creencia nueva.","ej":"","pregs":["¿Cuánto me creo ahora la vieja y la nueva?"],"accion":"Relee tus registros de Tareas diarias y actualiza el estado de tus creencias.","min":10},{"sem":4,"tema":"Mi siguiente creencia","conc":"El método sirve para cualquier creencia. Elegir la siguiente mantiene el impulso.","ej":"","pregs":["¿Qué creencia quiero trabajar después?"],"accion":"Elige la siguiente creencia en tu lista.","min":10},{"sem":4,"tema":"Evaluación final","conc":"Compara con tu punto de partida. Avanzar no es no tener nunca la creencia vieja, sino que decida menos por ti.","ej":"","pregs":["¿Qué ha cambiado en estos 30 días?","¿Qué quiero seguir practicando?"],"accion":"Haz la evaluación final en Biblioteca › Evaluación.","min":15}]};
/* Programa de 90 días: tres etapas de 30 días (cuatro fases cada una) sobre la base de 30 días. */
(function(){
  var base = CRM_PROG.dias.slice(0, 30), bs = CRM_PROG.sems.slice(0, 4), sems = [], dias = [];
  var ciclos = [["Etapa 1", "Tu primera creencia"], ["Etapa 2", "Profundizar con otra creencia"], ["Etapa 3", "Consolidar e integrar"]];
  ciclos.forEach(function(cy, ci){
    bs.forEach(function(s){ sems.push({n:ci*4+s.n, t:s.t, d:s.d, ciclo:ci+1, ct:cy[0]+": "+cy[1]}); });
    base.forEach(function(d0, i){
      var x = JSON.parse(JSON.stringify(d0)); x.sem = ci*4+d0.sem;
      if(ci>0 && i===0){ x.tema = ci===1 ? "Nueva etapa: otra creencia" : "Última etapa: consolidar"; x.ej = "";
        x.conc = ci===1 ? "Empiezas la segunda etapa. Aplicas el mismo método a otra creencia, o profundizas en la primera si aún pesa mucho." : "Empiezas la última etapa. Ahora se trata de que lo nuevo se vuelva costumbre.";
        x.pregs = [ci===1 ? "¿Qué creencia trabajaré en esta etapa?" : "¿Qué ha cambiado desde el día 1?"]; x.accion = ci===1 ? "Elige en Registro la creencia de esta etapa y rellena su ficha." : "Relee tu Registro y marca en qué punto está cada creencia."; }
      else if(ci>0 && i===6){ x.tema = "Revisión de la semana"; x.ej = ""; x.conc = "Mirar atrás una semana ayuda a ver cambios que en el día a día no se notan.";
        x.pregs = ["¿Qué ha cambiado esta semana?"]; x.accion = "Compara en Tareas diarias cuánto te crees la vieja y la nueva con hace una semana."; }
      else if(ci===2 && i===28){ x.tema = "Mi plan para seguir"; x.ej = ""; x.conc = "Terminar el programa no es dejar de practicar. Elegir pocas prácticas y mantenerlas es lo que sostiene el cambio.";
        x.pregs = ["¿Qué prácticas mantendré después de los 90 días?"]; x.accion = "Escribe las dos o tres prácticas que vas a mantener."; }
      else if(i===29 && ci<2){ x.tema = "Evaluación de seguimiento"; x.conc = "Mide cómo vas en los ocho aspectos y compáralo con tu punto de partida. Cambiar una creencia es un proceso con altibajos.";
        x.pregs = ["¿Qué ha cambiado en esta etapa?", "¿Qué quiero trabajar en la siguiente?"]; x.accion = "Haz una autoevaluación desde la pestaña Evaluación."; }
      else if(i===29 && ci===2){ x.pregs = ["¿Qué ha cambiado en estos 90 días?", "¿Qué quiero seguir practicando?"]; }
      else if(ci>0 && x.conc){ x.conc = (ci===1 ? "Con tu creencia de esta etapa: " : "Para afianzar el cambio: ")+x.conc.charAt(0).toLowerCase()+x.conc.slice(1); }
      dias.push(x);
    });
  });
  CRM_PROG.sems = sems; CRM_PROG.dias = dias;
})();
var CRM_EJ_IDX = {}; CRM_EJ.forEach(function(e){ CRM_EJ_IDX[e.id] = e; });
var CRM_GRUPOS = [["detectar","Descubrir",["detectar","flecha","origen","hechos","abc","palabras"]],["cuestionar","Cuestionar",["evidencias","socratico","doble","continuo","preguntar","costes"]],["nueva","Construir",["alternativa","registro","exitos","futuro","todavia","carta"]],["actuar","Actuar",["experimento","comosi","intencion","identidad","autocompasion"]]];
var CRM_GRUPO = {}; CRM_GRUPOS.forEach(function(g){ g[2].forEach(function(id){ CRM_GRUPO[id] = g; }); });
var CRM_REF_T = {f:["Filosofía","is-f"], c:["Investigación","is-c"], e:["Espiritual","is-e"], o:["Divulgación","is-o"]};
var CRM_INICIO_CARDS = [
  {id:"descripcion", label:"Descripción", icon:"info", color:"#D3C5F1"},
  {id:"actividades", label:"Meditaciones", icon:"play", color:"#B79CEA"},
  {id:"mis", label:"Registro", icon:"sparkles", color:"#A98BE0"},
  {id:"hoy", label:"Tareas diarias", icon:"edit", color:"#8E6AD6"},
  {id:"test", label:"Test", icon:"book", color:"#7A56C8"},
  {id:"programa", label:"Programa 90 días", icon:"calendar", color:"#6A47B8"},
  {id:"resultados", label:"Evaluación", icon:"trophy", color:"#432A86"}
];

/* ---- Datos ---- */
function crmMem(){
  var m = state.creenciasMod = state.creenciasMod || {};
  if(!Array.isArray(m.mis)) m.mis = [];
  if(!Array.isArray(m.ejs)) m.ejs = [];
  if(!Array.isArray(m.evals)) m.evals = [];
  if(!Array.isArray(m.mvPend)) m.mvPend = [];
  if(!m.prog || typeof m.prog!=="object") m.prog = {start:null, days:{}};
  m.prog.days = m.prog.days || {};
  return m;
}
/* «¿Desde cuándo la tengo?…» pasa a Mapa de tu vida › Recuerdos como tarea pendiente, con aviso.
   Se guarda en el documento de creencias (mvPend) y Mapa de tu vida lo lee de ahí. */
function crmOrigenAMapa(creId){
  var m = crmMem(), C = crmCre(creId); if(!C) return;
  var txt = String((C.resp||{}).origen||"").trim(); if(!txt) return;
  var p = m.mvPend.find(function(x){ return x.creId===creId && !x.done; });
  if(p){ p.origen = txt; p.texto = C.texto; crmPersist(); tvToast("Guardado. Actualizado también en Mapa de tu vida.", "ok"); return; }
  m.mvPend.push({id:crmUid(), creId:creId, texto:C.texto, origen:txt, date:fzToday(), done:false});
  crmPersist();
  if(typeof gamNotifySelf==="function") gamNotifySelf("tarea", "Tienes una tarea en Mapa de tu vida: completa de dónde viene «"+C.texto+"» en Recuerdos.", "globe", "crm_origen_"+creId);
  tvToast("Guardado. Lo tienes en Mapa de tu vida › Recuerdos para completarlo.", "ok");
}
function crmMvPendList(){ return crmMem().mvPend.filter(function(x){ return !x.done; }); }
function crmMvPendDone(id, itemId){ var p = crmMem().mvPend.find(function(x){ return x.id===id; }); if(p){ p.done = true; p.itemId = itemId||null; p.doneAt = nowISO(); crmPersist(); } }
function crmMvPendStart(id){
  var p = crmMem().mvPend.find(function(x){ return x.id===id; }); if(!p) return;
  state.mapaVidaEditingId = null;
  state.mapaVidaFormDraft = Object.assign(mapaVidaDraftDefault(), { nombre: "De dónde viene «"+p.texto+"»", descripcion: p.origen, crmPendId: p.id });
  state.mapaVidaFormDraftKey = "__new__"; state.mvTriedSave = false; state.mapaVidaSubtab = "registrar";
  renderMapaVidaDiario(); window.scrollTo(0, 0);
}
function crmPersist(){
  var m = crmMem(); m.updatedAt = nowISO();
  state.creenciasModLocalAt = Date.now();
  if(state.db) uDoc("config/creencias").set(JSON.parse(JSON.stringify(m))).catch(function(x){ console.error("creencias write failed", x); });
}
var crmPersistSoon = (function(){ var d = debounce(crmPersist, 450); return function(){ state.creenciasModLocalAt = Date.now(); d(); }; })();
function crmUid(){ return "c" + Date.now().toString(36) + Math.random().toString(36).slice(2, 6); }
function crmCre(id){ return crmMem().mis.find(function(c){ return c.id===id; }); }
function crmCats(){ return typeof TV_CREENCIAS_SUGERENCIAS!=="undefined" ? TV_CREENCIAS_SUGERENCIAS.categorias : []; }
function crmCatT(cat){ var c = crmCats().find(function(x){ return x.cat===cat; }); return c ? c.titulo : "Otra"; }
function crmHasLog(c){ return (c.log||[]).some(function(x){ return x.vieja!==undefined && x.vieja!==null; }); }
function crmViejaIni(c){ var l = (c.log||[]).filter(function(x){ return x.vieja!==undefined && x.vieja!==null; }); return l.length ? l[0].vieja : 0; }
function crmViejaNow(c){ var l = (c.log||[]).filter(function(x){ return x.vieja!==undefined && x.vieja!==null; }); return l.length ? l[l.length-1].vieja : 0; }
function crmNuevaNow(c){ var l = (c.log||[]).filter(function(x){ return x.nueva!==undefined && x.nueva!==null; }); return l.length ? l[l.length-1].nueva : 0; }
function crmPctCol(v, inv){ var x = inv ? 100-v : v; return x>=80 ? "#2f7d4f" : x>=60 ? "#4f9a5f" : x>=40 ? "#c9a227" : x>=20 ? "#d9822b" : "#c0473a"; }
function crmScoreCol(v){ return v>=9 ? "#2f7d4f" : v>=7 ? "#4f9a5f" : v>=5 ? "#c9a227" : v>=3 ? "#d9822b" : "#c0473a"; }
function crmProgActive(){ return !!crmMem().prog.start; }
function crmAvail(){ var s = crmMem().prog.start; return s ? Math.max(1, Math.min(CRM_N, fzDaysAgo(s)+1)) : 0; }
function crmDoneCount(){ var d = crmMem().prog.days; return Object.keys(d).filter(function(k){ return d[k] && d[k].done; }).length; }
function crmCurDay(){
  var d = crmMem().prog.days, av = crmAvail();
  for(var n=1; n<=CRM_N; n++){ if(!(d[n] && d[n].done)) return n<=av ? n : -n; }
  return CRM_N+1;
}
function crmDays(){
  var days = {}, m = crmMem();
  m.ejs.forEach(function(e){ days[e.date] = 1; });
  Object.keys(m.prog.days).forEach(function(k){ var x = m.prog.days[k]; if(x && x.done && x.date) days[x.date] = 1; });
  m.mis.forEach(function(c){ (c.log||[]).forEach(function(l){ if(l.daily) days[l.date] = 1; }); });
  return days;
}
function crmDiasCount(){ return Object.keys(crmDays()).length; }
function crmStreak(){
  var days = crmDays(), n = 0, d = fzToday(); if(!days[d]) d = toISO(new Date(Date.parse(d+"T00:00")-864e5));
  while(days[d]){ n++; d = toISO(new Date(Date.parse(d+"T00:00")-864e5)); }
  return n;
}
function crmBandText(dim, v){ return dim.b[Math.min(4, Math.floor((v-1)/2))]; }
function crmRefsHTML(refs){ return '<div class="vd-refs">'+refs.map(function(r){ return '<div><span class="vd-ref '+CRM_REF_T[r[1]][1]+'">'+esc(CRM_REF_T[r[1]][0])+'</span> '+esc(r[0])+'</div>'; }).join('')+'</div>'; }

/* ---- Cabecera ---- */
function crmView(){
  var v = diarioModuleView();
  if(v==="catalogo") v = "test";
  if(v!=="comunidad" && CRM_TABS.every(function(t){ return t.id!==v; })) v = "inicio";
  return v;
}
function crmTabLabel(id){ var t = CRM_TABS.find(function(x){ return x.id===id; }); return t ? t.label : ""; }
function crmHeadHTML(view){
  var inAn = CRM_ANALISIS.indexOf(view)>=0;
  var where = view==="inicio" || view==="comunidad" ? '' : ' · '+(inAn ? 'Biblioteca › ' : '')+esc(crmTabLabel(view));
  function tab(t){ return '<button type="button" class="text-tab'+(view===t.id?' active':'')+'" data-diario-module-tab="'+t.id+'" role="tab" aria-selected="'+(view===t.id)+'">'+esc(t.label)+'</button>'; }
  var main = CRM_TABS.filter(function(t){ return CRM_ANALISIS.indexOf(t.id)<0 && CRM_OCULTAS.indexOf(t.id)<0; }).map(tab).join('');
  var dd = !CRM_ANALISIS.length ? '' : '<div class="fz-dd'+(inAn?' is-active':'')+'">'+
      '<button type="button" class="text-tab fz-dd-btn'+(inAn?' active':'')+'" data-fz-dd aria-haspopup="true" aria-expanded="false">Biblioteca '+iconSVG('chevronDown',13)+'</button>'+
      '<div class="fz-dd-menu" role="menu">'+CRM_ANALISIS.map(function(id){
        return '<button type="button" role="menuitem" class="fz-dd-item'+(view===id?' is-on':'')+'" data-diario-module-tab="'+id+'">'+esc(crmTabLabel(id))+'</button>';
      }).join('')+'</div>'+
    '</div>';
  return '<div class="card icp-greeting-card">'+
    '<div class="row between" style="align-items:flex-start;gap:14px;">'+
      '<div><h1 class="icp-greeting-title">Hola, '+esc(profileDisplayName())+'</h1>'+
        '<p class="sub fz-where" style="margin:6px 0 0;">Estás en <b>Creencias</b>'+where+'</p></div>'+
      '<div class="row" style="gap:8px;align-items:center;flex:none;">'+
        '<button type="button" class="icp-head-cta-info icp-comunidad-btn" data-diario-module-tab="comunidad" aria-label="Comunidad" title="Comunidad">'+iconSVG('users',14)+'</button>'+
        '<span class="icp-streak-pill">'+iconSVG('flame',14)+'<span>'+tvDaysLabel(diarioStreakDays())+' de racha</span></span>'+
      '</div>'+
    '</div>'+
    '<div class="text-tabs val-tabs fz-tabs" style="padding:0;margin-top:18px;" role="tablist" aria-label="Creencias">'+main+dd+'</div>'+
  '</div>';
}
function crmKpisHTML(){
  var m = crmMem();
  return '<div class="val-kpis fz-kpis">'+
    '<div><b>'+crmStreak()+'</b><span>días seguidos</span></div>'+
    '<div><b>'+m.mis.length+'</b><span>creencias en trabajo</span></div>'+
    '<div><b>'+m.ejs.length+'</b><span>ejercicios hechos</span></div>'+
    '<div><b>'+(crmProgActive() ? crmDoneCount()+'/'+CRM_N : '—')+'</b><span>programa de 90 días</span></div>'+
  '</div>';
}

/* ---- Inicio ---- */
/* Tarjetas de Inicio de Creencias con el diseño limpio de las tarjetas de Tareas diarias (.dcc):
   cabecera con miniatura, título, dato y barra amarilla; portada con título; paso, acción y pie. */
function crmInicioCardsHTML(){
  var m = crmMem(), n = m.mis.length;
  var trans = m.mis.filter(function(c){ return c.estado==="transformada"; }).length;
  var con = m.mis.filter(function(c){ return c.nueva; }).length;
  var hoy = fzToday();
  var hoyOk = m.mis.some(function(c){ return (c.log||[]).some(function(l){ return l.date===hoy && l.daily; }); });
  var done = crmDoneCount(), st = crmStreak();
  var IMG = "dev/Assets/Creencias.webp", IMG2 = "dev/Assets/CreenciasActividad.webp";
  var cards = [
    {id:"descripcion", title:"Descripción", cover:"Lo que crees decide", img:IMG, pos:"20% 40%", bg:"#D3C5F1",
      meta:"Cómo funciona el sistema", pct:n?100:0, k:"Paso 1", t:"Entiende qué son tus creencias", s:"5 min de lectura", foot:"Empieza aquí si es tu primera vez"},
    {id:"actividades", title:"Meditaciones", cover:"Medita y suelta", img:IMG2, pos:"50% 50%", bg:"#B79CEA",
      meta:"Meditaciones guiadas", pct:null, k:"Paso 2", t:"Escucha una meditación", s:"Para cualquier día", foot:"Te ayuda a mirar tus creencias con calma"},
    {id:"test", title:"Test", cover:"37 creencias", img:IMG, pos:"75% 45%", bg:"#7A56C8",
      meta:crmTestN() ? (crmTestN()+' de '+crmTestTotal()+' puntuadas') : 'Sin empezar', pct:crmTestTotal() ? Math.round(crmTestN()*100/crmTestTotal()) : 0, k:"Antes de empezar", t:"Puntúa cada creencia de 0 a 10", s:"6 ámbitos de la vida", foot:"Verás cuáles te limitan más"},
    {id:"mis", title:"Registro", cover:"Mis creencias", img:IMG, pos:"40% 55%", bg:"#A98BE0",
      meta:n ? (n+(n===1?' creencia':' creencias')+' en trabajo') : 'Aún sin creencias', pct:n?Math.round(con*100/n):0, k:"Paso 3", t:n ? "Revisa tus creencias" : "Añade tu primera creencia", s:n ? (con+' de '+n+' con creencia nueva') : 'Empieza por una o dos', foot:"Lo que llenes aquí pasa a Tareas diarias"},
    {id:"hoy", title:"Tareas diarias", cover:"Hoy cuenta", img:IMG, pos:"60% 62%", bg:"#8E6AD6",
      meta:st ? ('Racha de '+st+(st===1?' día':' días')) : 'Sin racha todavía', pct:hoyOk?100:0, k:"Paso 4", t:hoyOk ? "Hoy ya anotaste" : "Haz tu registro de hoy", s:"2 a 5 min al día", foot:hoyOk ? "Vuelve mañana para seguir la racha" : "Cuánto te crees la vieja y la nueva"},
    {id:"programa", title:"Programa 90 días", cover:"90 días", img:IMG, pos:"90% 60%", bg:"#6A47B8",
      meta:crmProgActive() ? (done+' de '+CRM_N+' días') : 'Sin empezar', pct:Math.round(done*100/CRM_N), k:crmProgActive() ? ('Día '+Math.min(CRM_N, done+1)) : "Día 1", t:crmProgActive() ? "Sigue tu programa" : "Empieza el programa", s:"3 etapas de 30 días", foot:"Descubrir, cuestionar, construir y actuar"},
    {id:"resultados", title:"Evaluación", cover:"Tu evolución", img:IMG, pos:"50% 80%", bg:"#432A86",
      meta:trans ? (trans+(trans===1?' transformada':' transformadas')) : 'Se llena con tus registros', pct:n?Math.round(trans*100/n):0, k:"Mira", t:"Cómo vas cambiando", s:m.evals.length+(m.evals.length===1?' evaluación':' evaluaciones'), foot:"Los porcentajes salen de tu Tareas diarias"}
  ];
  return dccNavCardsHTML(cards);
}
/* Tarjetas limpias (.dcc) de navegación para el Inicio de una sección de Tareas. */
/* ICP › Creencias y Perdón › Inicio: tarjetas limpias (.dcc), como las de Tareas diarias.
   o: {pre, imgs[2], R (resumen), la (lección actual o null), partes, total, mods, med:{n,count,next,min},
       evalBest, evalTotal, desc, bibDesc, bgs[5]} */
/* ICP (David, 2026-11-22): al pulsar un botón dentro de una lección, la vista se vuelve a pintar.
   Se mantiene el botón pulsado en el mismo sitio de la pantalla para que nada salte arriba o abajo.
   No se aplica a la navegación (abrir otra lección o sección), que sí debe mover la página. */
function tvIcpRunKeep(el, attr, run){
  var code = el.getAttribute(attr) || "", t0 = el.getBoundingClientRect().top, y0 = window.scrollY;
  var nav = /Top\(\)|abrirLec|\bgo\(|curL\s*=|irLec|navLec/.test(code);
  run(code);
  if(nav || window.scrollY !== y0) return;
  var n = document.contains(el) ? el : null;
  if(!n){ var all = document.querySelectorAll('['+attr+']'); for(var i=0;i<all.length;i++){ if(all[i].getAttribute(attr)===code){ n = all[i]; break; } } }
  if(!n) return;
  var d = n.getBoundingClientRect().top - t0;
  if(Math.abs(d) > 2) tvScrollNow(window.scrollY + d);
}
/* Volver a una posición de scroll sin animación: html tiene scroll-behavior:smooth y cada
   repintado que restauraba la posición se veía como un deslizamiento arriba/abajo. */
function tvScrollNow(y){
  var h = document.documentElement, prev = h.style.scrollBehavior;
  h.style.scrollBehavior = "auto"; window.scrollTo(0, y); h.style.scrollBehavior = prev;
}
/* Refresco de datos (cada 15 s y al guardar): repinta la misma vista sin moverla de sitio.
   Antes, al reconstruir la página el documento se acortaba un instante, el scroll se recortaba
   y la lección "saltaba" sola hacia arriba. */
function tvRenderAllKeep(){
  var k = function(){ return state.activeTab+"|"+state.icpSubtab+"|"+state.diarioSubtab; }, k0 = k(), y = window.pageYOffset;
  renderAll();
  if(k() === k0 && Math.abs(window.pageYOffset - y) > 1) tvScrollNow(y);
}
/* Barra de navegación al final de cada lección de ICP: ← Anterior · Marcar como completado · Siguiente → */
if(!window.__tvIcpCarousel){
  window.__tvIcpCarousel = true;
  document.addEventListener('click', function(e){
    var b = e.target && e.target.closest ? e.target.closest('.icp-dcc-carousel [data-inicio-carousel-prev], .icp-dcc-carousel [data-inicio-carousel-next]') : null; if(!b) return;
    var row = b.closest('.icp-dcc-carousel').querySelector('.diario-inicio-row'); if(!row) return;
    row.scrollBy({left:(b.hasAttribute('data-inicio-carousel-prev') ? -1 : 1)*Math.max(234, Math.round(row.clientWidth*0.8)), behavior:'smooth'});
  });
}
/* ICP (David, 2026-11-22): sin comillas « » en todo ICP. Se quitan del texto ya pintado (no de lo que escribe la persona). */
function tvIcpNoQuotes(root){
  if(!root || state.activeTab!=="icp") return;
  var w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, {acceptNode:function(n){ var p = n.parentNode; if(!p || /^(TEXTAREA|INPUT|SCRIPT|STYLE)$/.test(p.nodeName)) return NodeFilter.FILTER_REJECT; return /[«»]/.test(n.nodeValue) ? NodeFilter.FILTER_ACCEPT : NodeFilter.FILTER_SKIP; }});
  var list = [], n; while((n = w.nextNode())) list.push(n);
  list.forEach(function(t){ t.nodeValue = t.nodeValue.replace(/[«»]/g, ""); });
}
if(!window.__tvIcpNoQuotes){
  window.__tvIcpNoQuotes = true;
  var tvNqT = null;
  new MutationObserver(function(){ if(state.activeTab!=="icp") return; clearTimeout(tvNqT); tvNqT = setTimeout(function(){ tvIcpNoQuotes(document.getElementById('main')); document.querySelectorAll('[id$="-pnl"]').forEach(tvIcpNoQuotes); }, 0); }).observe(document.body, {childList:true, subtree:true});
}
function icpLecNavHTML(pre, id, total, done, nextOpen){
  var a = 'data-'+pre+'-c';
  return '<div class="icp-lnav">'+
    '<button type="button" class="icp-lnav-side"'+(id>1 ? ' '+a+'="navLec(-1)"' : ' disabled')+'>'+iconSVG('arrowLeft',18)+'<span>Anterior</span></button>'+
    (done ? '<span class="icp-lnav-done">'+iconSVG('check',15)+'<span>Completada</span></span>'
          : '<button type="button" class="icp-lnav-main" '+a+'="marcarLec('+id+')">Marcar como completado</button>')+
    '<button type="button" class="icp-lnav-side'+(nextOpen ? '' : ' is-locked')+'"'+(id<total ? ' '+a+'="navLec(1)"' : ' disabled')+'><span>Siguiente</span>'+iconSVG('arrowRight',18)+'</button>'+
  '</div>';
}
function icpProgInicioHTML(o){
  var R = o.R, la = o.la, I1 = o.imgs[0], I2 = o.imgs[1], pct = Math.round(R.hechas*100/o.total);
  var cards = [
    {id:"lecciones", go:la ? ("abrirLec("+la.id+")") : "go('lecciones')", title:"Lecciones", cover:la ? ("Lección "+la.id) : "Completado", img:I1, pos:"55% 40%", bg:o.bgs[0],
      meta:R.hechas+" de "+o.total+" lecciones completadas", pct:pct, k:la ? ("Lección "+la.id) : "Programa completado", t:la ? la.titulo : "Repasa cuando quieras",
      s:la ? ("Esta lección: "+o.partes+" de 3 partes") : (o.total+" lecciones"), foot:la ? ("Tu programa actualmente está en la Lección "+la.id) : "Has terminado las "+o.total+" lecciones"},
    {id:"actividad", go:"go('actividad')", title:"Meditaciones", cover:o.med.n+" meditaciones", img:I2, pos:"50% 45%", bg:o.bgs[1],
      meta:"Meditaciones guiadas", pct:null, k:"Meditación", t:o.med.next, s:o.med.min+" min",
      foot:o.med.count ? ("Has hecho "+o.med.count+(o.med.count===1?" sesión":" sesiones")) : "Aún no has hecho ninguna sesión"},
    {id:"como", go:"go('como')", title:"Descripción", cover:"Cómo funciona", img:I1, pos:"25% 55%", bg:o.bgs[2],
      meta:"Qué es el programa", pct:null, k:"Empieza aquí", t:"Qué es y cómo usarlo", s:"5 min de lectura", foot:o.desc},
    {id:"evaluacion", go:"go('evaluacion')", title:"Evaluación", cover:"Evaluación final", img:I2, pos:"75% 60%", bg:o.bgs[3],
      meta:o.evalBest!=null ? ("Mejor resultado: "+o.evalBest+"/"+o.evalTotal) : "Sin hacer todavía", pct:o.evalBest!=null ? Math.round(o.evalBest*100/o.evalTotal) : 0,
      k:"Evaluación final", t:"Comprueba lo que has aprendido", s:o.evalTotal+" preguntas", foot:"Se aprueba con el 70 %"},
    o.ejer ? {id:"ejercicios", go:"go('ejercicios')", title:"Ejercicios", cover:o.ejer.n+" ejercicios", img:I1, pos:"35% 70%", bg:o.bgs[3],
      meta:o.ejer.done+" de "+o.ejer.n+" hechos", pct:Math.round(o.ejer.done*100/o.ejer.n), k:"Practica", t:"Elige un ejercicio", s:"Paso a paso, con ejemplo", foot:"Con objetivo, fundamento y precauciones"} : null,
    {id:"biblioteca", go:"go('biblioteca')", title:"Biblioteca", cover:"Biblioteca", img:I1, pos:"85% 35%", bg:o.bgs[4],
      meta:"Material de consulta", pct:null, k:"Consulta", t:o.bibT||"Ejercicios y fundamentos", s:o.bibDesc, foot:"Vuelve a ella cuando la necesites"}
  ];
  if(o.test) cards.splice(3, 0, {id:"test", go:"go('test')", title:"Test", cover:o.test.dims, img:I2, pos:"60% 30%", bg:o.bgs[2],
      meta:o.test.n ? (o.test.n+(o.test.n===1?" test hecho":" tests hechos")) : "Sin hacer todavía", pct:o.test.n ? 100 : 0, k:"Test", t:o.test.n ? "Repite el test" : "Haz el test",
      s:"Unos 3 minutos", foot:"Al empezar, a mitad y al final, para ver tu evolución"});
  cards = cards.filter(Boolean);
  if(o.extra) cards.splice(1, 0, o.extra);
  return '<div class="icp-dcc-carousel">'+diarioInicioCarouselHTML(dccNavCardsHTML(cards, function(c){ return 'data-'+o.pre+'-c="'+c.go+'"'; }), "icp-"+o.pre)+'</div>'+
    '<div class="stats"><div class="stat"><b>'+R.hechas+'/'+o.total+'</b><span>lecciones</span></div><div class="stat"><b>'+R.temas+'/'+R.temasTot+'</b><span>temas explorados</span></div><div class="stat"><b>'+o.med.count+'</b><span>meditaciones</span></div></div>';
}
function dccNavCardsHTML(cards, goAttr){
  return cards.map(function(c){
    var go = goAttr ? goAttr(c) : 'data-diario-module-tab="'+c.id+'"';
    var pic = function(cls){ return '<img class="'+cls+'-img" src="'+esc(c.img)+'" alt="" loading="lazy" decoding="async" style="object-position:'+c.pos+';">'; };
    return '<article class="dcc crm-dcc" style="--dcc-bg:'+c.bg+';">'+
      '<button type="button" class="dcc-head" '+go+'>'+
        '<span class="dcc-thumb">'+pic('dcc-thumb')+'</span>'+
        '<span class="dcc-hinfo"><span class="dcc-htitle">'+esc(c.title)+'</span><span class="dcc-hmeta">'+esc(c.meta)+'</span>'+
        (c.pct===null ? '' : '<span class="dcc-bar" role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-valuenow="'+c.pct+'"><i style="width:'+c.pct+'%;"></i></span>')+'</span>'+
      '</button>'+
      '<button type="button" class="dcc-cover" '+go+' tabindex="-1" aria-hidden="true">'+pic('dcc-cover')+'<span class="dcc-cover-t">'+esc(c.cover)+'</span></button>'+
      '<button type="button" class="dcc-body" '+go+'>'+
        '<span class="dcc-k">'+esc(c.k)+'</span>'+
        '<span class="dcc-row"><span class="dcc-t">'+esc(c.t)+'</span>'+iconSVG('chevronRight',18)+'</span>'+
        '<span class="dcc-s">'+esc(c.s)+'</span>'+
      '</button>'+
      '<div class="dcc-foot">'+iconSVG('info',14)+'<span>'+esc(c.foot)+'</span></div>'+
    '</article>';
  }).join('');
}
function crmInicioHTML(){
  var m = crmMem(), cards = crmInicioCardsHTML();
  var cd = crmCurDay();
  var next = !m.mis.length ? {t:'Empieza por tus creencias', d:'Haz el test de 37 creencias habituales o escribe la tuya, y añade al Registro las que más te frenan.', go:'test', b:'Hacer el test'}
    : !crmProgActive() ? null
    : cd>0 && cd<=CRM_N ? {t:'Día '+cd+': '+CRM_PROG.dias[cd-1].tema, d:CRM_PROG.dias[cd-1].conc, go:'hoy', b:'Hacer el día '+cd}
    : cd===CRM_N+1 ? {t:'Has completado los 90 días', d:'Haz tu autoevaluación final y compara con tu punto de partida.', go:'evaluacion', b:'Autoevaluación final'}
    : {t:'Día de hoy completado', d:'Mañana: '+CRM_PROG.dias[-cd-1].tema+'. Mientras, anota en Tareas diarias una prueba a favor de tu creencia nueva.', go:'hoy', b:'Ir a Tareas diarias'};
  return diarioInicioCarouselHTML(cards, "creencias")+
    '<div class="val-page fz-page crm-page">'+(next ? '<section class="card fz-next">'+
      '<div class="fz-next-t"><h3>'+esc(next.t)+'</h3><p class="sub">'+esc(next.d)+'</p></div>'+
      '<button type="button" class="btn primary" data-diario-module-tab="'+next.go+'">'+esc(next.b)+'</button>'+
    '</section>' : '')+
    '<section class="card">'+crmKpisHTML()+'</section></div>';
}

