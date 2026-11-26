/* ---- Análisis del cumplimiento: ajusta la dificultad y detecta cuándo bajar la carga ---- */
function rtStats(days){
  var since = addDaysISO(todayISO(), -(days||14));
  var closed = rtList().filter(function(r){ return r.date>=since && (r.status==="cumplido" || r.status==="no_cumplido"); });
  var ok = closed.filter(function(r){ return r.status==="cumplido"; }).length;
  var ignored = rtList().filter(function(r){ return r.date>=since && r.status==="caducado"; }).length;
  return {closed:closed.length, ok:ok, fail:closed.length-ok, ignored:ignored, rate: closed.length ? ok/closed.length : null};
}
function rtAdaptation(){
  var s = rtStats(14);
  var lastAccepted = rtList().filter(function(r){ return r.status==="cumplido" || r.status==="no_cumplido"; })
    .sort(function(a,b){ return String(b.closedAt||b.date).localeCompare(String(a.closedAt||a.date)); }).slice(0,3);
  var streakFail = lastAccepted.length===3 && lastAccepted.every(function(r){ return r.status==="no_cumplido"; });
  var recovery = streakFail || (s.closed>=4 && s.rate<0.4) || (s.ok===0 && s.ignored>=6);
  var adj = recovery ? -1 : ((s.closed>=6 && s.rate>=0.85) ? 1 : 0);
  return {recovery:recovery, adj:adj, stats:s};
}
function rtLevel(stageN){
  var a = rtAnswers() || {};
  var base = stageN + (a.compromiso==="empezar" ? -1 : 0) + (a.compromiso==="total" && stageN>1 ? 0 : 0);
  return clamp(base + rtAdaptation().adj, 1, 3);
}
/* Días desde la última vez que hiciste algo de cada área (para proponerte lo más descuidado) */
function rtAreaStaleness(){
  var last = {};
  var map = {practica:null, icp_leccion:"lecciones", icp_quiz:"lecciones", icp_ejercicio:"lecciones", meditacion:"meditacion", diario_entrada:"reflexion",
    emocion:"emociones", pensamiento:"pensamientos", perdon_registro:"perdon", capacidad_eval:"capacidades", mapavida_momento:"mapavida",
    entreno:"entreno", entreno_extra:"entreno", alimentacion:"registro", sueno:"registro", com_publicacion:"publicar", com_comentario:"apoyo"};
  expEntries().forEach(function(x){
    if(!x.date || !(x.action in map)) return;
    var area = map[x.action] || String(x.source||"").split(":")[2] || "";
    if(!area) return;
    if(!last[area] || x.date>last[area]) last[area] = x.date;
  });
  return last;
}
/* El programa ICP para un reto de lecciones: el que tengas a medias; si no, uno que no hayas empezado */
function rtPickProgram(kind, seed){
  var lec = {}; expEntries().forEach(function(x){ if(x.action==="icp_leccion"){ var r = String(x.source||"").split(":")[2]||""; var k = r.split("_")[0]; lec[k] = (lec[k]||0)+1; } });
  var tests = expRefsOf("icp_test"), progs = EXP_ICP_PROGRAMS.slice();
  var cand;
  if(kind==="sinTest") cand = progs.filter(function(p){ return !tests[p.key]; });
  else {
    var done = expRefsOf("icp_programa");
    cand = progs.filter(function(p){ return lec[p.key] && !done[p.key]; });
    if(!cand.length) cand = progs.filter(function(p){ return !done[p.key]; });
  }
  if(!cand.length) return null;
  return cand[rtHash(seed) % cand.length];
}
function rtFill(s, ctx){
  return String(s||"").replace(/\{P\}/g, ctx.P ? ctx.P.label : "un programa").replace(/\{SUB\}/g, ctx.P ? (RT_ICP_SUB[ctx.P.key]||"inicio") : "inicio")
    .replace(/\{MIN\}/g, ctx.min).replace(/\{N\}/g, ctx.n).replace(/\{HORA\}/g, ctx.hora||"23:00");
}
function rtBuild(t, date, deadline, stageN, lvl, key){
  var ctx = {min:t.min, n:1, hora:(state.retoPersonal && state.retoPersonal.sueno && state.retoPersonal.sueno.horaDormir) || "23:00"};
  if(t.minByLvl) ctx.min = t.minByLvl[lvl-1];
  if(t.nByLvl) ctx.n = t.nByLvl[lvl-1];
  if(t.nFrom){ var a = rtAnswers()||{}; ctx.n = Math.max(1, Math.min(7, +a[t.nFrom] || 3)); if(rtAdaptation().recovery) ctx.n = Math.max(1, ctx.n-1); }
  if(t.prog){ ctx.P = rtPickProgram(t.prog, date+t.id); if(!ctx.P) return null; }
  var verify = t.verify ? Object.assign({}, t.verify) : null;
  if(verify && verify.n==="N") verify.n = ctx.n;
  if(verify && ctx.P && t.prog) verify.refPrefix = ctx.P.key;
  return {id:"rp_"+key+"_"+t.id, tpl:t.id, cat:t.cat, mod:t.mod, title:rtFill(t.title, ctx), desc:rtFill(t.desc, ctx),
    min:ctx.min, exp:rtExpFor(t.mod), date:date, deadline:deadline, status:"propuesto", createdAt:nowISO(),
    acceptedAt:null, closedAt:null, go:rtFill(t.go, ctx), verify:verify, stage:stageN, lvl:lvl};
}
/* Elige n plantillas de una categoría y modalidad: respeta etapa y dificultad, evita repetir
   las de los últimos días y prioriza las áreas que llevas más tiempo sin trabajar. */
function rtChoose(cat, mod, n, stageN, lvl, date, exclude){
  if(n<=0) return [];
  var recentIds = {}, horizon = addDaysISO(date, mod==="dia" ? -3 : -21);
  rtList().forEach(function(r){ if(r.date>=horizon) recentIds[r.tpl] = true; });
  var stale = rtAreaStaleness();
  var pool = RT_TEMPLATES.filter(function(t){ return t.cat===cat && t.mod===mod && (t.stage||1)<=stageN && (t.lvl||1)<=lvl && !exclude[t.id]; });
  pool.sort(function(a,b){
    var ra = recentIds[a.id]?1:0, rb = recentIds[b.id]?1:0; if(ra!==rb) return ra-rb;
    var sa = stale[a.area] ? dayNumberFor(date)-dayNumberFor(stale[a.area]) : 999, sb = stale[b.area] ? dayNumberFor(date)-dayNumberFor(stale[b.area]) : 999;
    if(sa!==sb) return sb-sa;
    return rtHash(date+a.id) - rtHash(date+b.id);
  });
  var out = [], areas = {};
  pool.forEach(function(t){ if(out.length<n && !areas[t.area]){ out.push(t); areas[t.area] = true; } });
  return out;
}
/* Cuántos retos de cada categoría tocan un día concreto según tu compromiso */
function rtDailyMix(date, recovery){
  var a = rtAnswers(); if(!a) return {};
  var wd = rtWeekday(date), mix = {};
  var gDays = RT_GROWTH_DAYS[a.diasCrec] || RT_GROWTH_DAYS[5];
  var g = {10:1, 20:1, 30:2, 45:2, 60:3, 90:3}[a.minutos] || 1;
  if(a.compromiso==="empezar") g = Math.max(1, g-1);
  mix.crecimiento = gDays.indexOf(wd)>=0 ? g : 0;
  mix.cuerpo = (RT_EX_DAYS[a.diasEjercicio] || []).indexOf(wd)>=0 ? 1 : 0;
  mix.alimentacion = a.alimentacion==="mucho" ? 1 : (a.alimentacion==="poco" && [0,2,4].indexOf(wd)>=0 ? 1 : 0);
  mix.descanso = a.sueno==="mucho" ? 1 : (a.sueno==="horario" && [0,1,2,3,6].indexOf(wd)>=0 ? 1 : 0);
  mix.comunidad = a.comunidad==="activa" && [1,4].indexOf(wd)>=0 ? 1 : 0;
  if(recovery){ /* Semana suave: lo esencial y nada más */
    mix.crecimiento = mix.crecimiento ? 1 : 0; mix.comunidad = 0;
    if(mix.alimentacion && mix.descanso) mix.descanso = 0;
  }
  return mix;
}
function rtWeeklyMix(){
  var a = rtAnswers() || {};
  return {crecimiento:1, cuerpo:(+a.diasEjercicio>=2 ? 1 : 0), alimentacion:(a.alimentacion==="ya" || a.alimentacion==="mucho" ? 1 : 0),
    descanso:(a.sueno==="ya" || a.sueno==="mucho" ? 1 : 0), comunidad:(a.comunidad==="activa" || a.comunidad==="ocasional" ? 1 : 0)};
}

/* ---- Comprobación con tus datos reales ---- */
function rtProgress(r){
  var v = r.verify; if(!v) return null;
  var goal = +v.n || 1, end = r.deadline || r.date;
  if(v.fn==="principios"){
    var hit = (state.principlesHistory||[]).some(function(x){ var d = String(x.date||x.id||"").slice(0,10); return d>=r.date && d<=end; });
    return {v:hit?1:0, goal:1};
  }
  var acts = [].concat(v.a);
  var dates = {}, count = 0;
  expEntries().forEach(function(x){
    if(acts.indexOf(x.action)<0 || x.status==="void" || !x.date || x.date<r.date || x.date>end) return;
    var ref = String(x.source||"").split(":")[2] || "";
    if(x.action==="practica" && v.ref && ref!==v.ref) return;
    if(v.refPrefix && x.action!=="practica" && ref.indexOf(v.refPrefix)!==0) return;
    count++; dates[x.date] = true;
  });
  var val = v.days ? Object.keys(dates).length : count;
  return {v:Math.min(val, goal), goal:goal};
}
function rtIsMet(r){ var p = rtProgress(r); return !!(p && p.v>=p.goal); }

/* ---- Persistencia ---- */
function rtSave(r){ r._localUpdatedAt = Date.now(); if(state.db) uColl("retosPlan").doc(r.id).set(stripLocal(r)).catch(function(e){ console.error("retosPlan save failed", e); }); }
function rtCompromisoSave(c){ state.retoCompromiso = c; if(state.db) uDoc("config/retoCompromiso").set(c).catch(function(e){ console.error("retoCompromiso save failed", e); }); }
/* Varias notificaciones en una sola escritura (evita perder alguna) */
function rtNotify(list){
  var uid = myUid(); if(!uid || !list.length) return;
  var entries = list.map(function(n){ return Object.assign({id:cid("notif"), fromUid:"__gam__", read:false, deleted:false, createdAt:nowISO()}, n); });
  state.communityNotifications = {items:(state.communityNotifications.items||[]).concat(entries).slice(-80), _localUpdatedAt:Date.now()};
  if(state.db) state.db.doc("communityNotifications/"+uid).get().then(function(snap){
    var items = ((snap.exists && snap.data() && snap.data().items) || []).concat(entries).slice(-80);
    state.db.doc("communityNotifications/"+uid).set({items:items}).catch(function(e){});
  }).catch(function(e){});
}

/* ---- Motor diario: cierra lo vencido y entrega los retos que tocan ---- */
function rtCloseOverdue(today){
  var celebrate = [];
  rtList().forEach(function(r){
    if(r.status==="aceptado" && rtIsMet(r)){ rtComplete(r, true); celebrate.push(r); return; }
    if(r.deadline && r.deadline<today){
      if(r.status==="propuesto"){ r.status = "caducado"; r.closedAt = nowISO(); rtSave(r); }
      else if(r.status==="aceptado"){ r.status = "no_cumplido"; r.closedAt = nowISO(); rtSave(r); }
    }
  });
  return celebrate;
}
function rtComplete(r, silent){
  if(r.status==="cumplido") return;
  r.status = "cumplido"; r.closedAt = nowISO(); rtSave(r);
  expAward(RT_EXP_ACTION[r.mod]||"reto_diario", r.id, todayISO(), "Reto cumplido · "+r.title, "flag");
  if(!silent) rtNotify([{type:"reto_ok", icon:"trophy", refId:r.id, text:"¡Reto cumplido! "+r.title+" · +"+r.exp+" EXP"}]);
}
function rtGenerate(today, force){
  var c = state.retoCompromiso; if(!c || !rtAnswers()) return [];
  var day = rtPlanDay(today), stage = rtStageFor(day), ad = rtAdaptation(), lvl = rtLevel(stage.n);
  var existing = {}; rtList().forEach(function(r){ existing[r.id] = true; });
  var created = [], exclude = {};
  function add(t, deadline, key, extra){
    var r = rtBuild(t, today, deadline, stage.n, lvl, key); if(!r) return;
    if(extra) Object.assign(r, extra);
    var base = r.id, i = 0;
    while(existing[r.id]){ var old = rtById(r.id); if(!old || old.status!=="descartado" || i>4) return; i++; r.id = base+"_"+i; }
    exclude[t.id] = true; state.retosPlan.push(r); rtSave(r); created.push(r); existing[r.id] = true;
  }
  /* Diarios */
  var hasToday = rtList().some(function(r){ return r.mod==="dia" && r.date===today && r.reason!=="recalculado"; });
  if(!hasToday || force){
    var mix = rtDailyMix(today, ad.recovery), cap = ad.recovery ? 2 : 5, n = 0;
    ["crecimiento","cuerpo","alimentacion","descanso","comunidad"].forEach(function(cat){
      var k = Math.min(mix[cat]||0, cap-n); if(k<=0) return;
      rtChoose(cat, "dia", k, stage.n, lvl, today, exclude).forEach(function(t){ add(t, addDaysISO(today, t.plusDays||0), today); n++; });
    });
  }
  /* Semanales: el primer día que abres la app en la semana */
  /* El fin de semana ya se entrega el reto de la semana siguiente (con 7 días para cumplirlo) */
  var wkDate = rtWeekday(today)>=5 ? addDaysISO(today, 7-rtWeekday(today)) : today, wk = expIsoWeek(wkDate);
  if(!rtList().some(function(r){ return r.mod==="semana" && (r.week||expIsoWeek(r.date))===wk && r.reason!=="recalculado"; })){
    var wm = rtWeeklyMix();
    Object.keys(wm).forEach(function(cat){ if(wm[cat] && !(ad.recovery && cat!=="crecimiento" && cat!=="cuerpo")) rtChoose(cat, "semana", 1, stage.n, lvl, today, exclude).forEach(function(t){ add(t, rtWeekEnd(wkDate), wk, {week:wk}); }); });
  }
  /* Mensual: uno al mes (si no estás en modo recuperación) */
  /* A partir del día 25 ya se entrega el reto del mes siguiente */
  var mDate = +today.slice(8,10)>=25 ? addDaysISO(rtMonthEnd(today), 1) : today, mk = mDate.slice(0,7);
  if(!ad.recovery && day>=7 && !rtList().some(function(r){ return r.mod==="mes" && (r.month||r.date.slice(0,7))===mk && r.reason!=="recalculado"; })){
    var cats = ["crecimiento"]; var a = rtAnswers();
    if(+a.diasEjercicio>=2) cats.push("cuerpo"); if(a.comunidad==="activa" && stage.n>=3) cats.push("comunidad");
    var cat = cats[rtHash(mk) % cats.length];
    rtChoose(cat, "mes", 1, stage.n, lvl, today, exclude).forEach(function(t){ add(t, rtMonthEnd(mDate), mk, {month:mk}); });
  }
  return {created:created, stage:stage, day:day, recovery:ad.recovery};
}
var rtLastRun = 0;
function rtEnsure(force){
  if(!myUid() || !state.retoCompromisoLoaded || !state.retosPlanLoaded || !state.gamXpHistoryLoaded || !state.retoCompromiso) return;
  if(!force && Date.now()-rtLastRun < 4000) return;
  rtLastRun = Date.now();
  var today = todayISO(), c = state.retoCompromiso;
  var done = rtCloseOverdue(today);
  var g = rtGenerate(today, false) || {created:[]};
  var notes = [];
  done.forEach(function(r){ notes.push({type:"reto_ok", icon:"trophy", refId:r.id, text:"¡Reto cumplido! "+r.title+" · +"+r.exp+" EXP"}); });
  g.created.forEach(function(r){ notes.push({type:"reto", icon:RT_CATS[r.cat].icon, refId:r.id, text:(r.mod==="dia"?"Reto del día: ":r.mod==="semana"?"Reto de la semana: ":"Reto del mes: ")+r.title}); });
  /* Hitos y motivación (como mucho una vez por motivo) */
  var flags = c.flags || {}, changed = false;
  if(g.recovery && (!flags.recoveryAt || dayNumberFor(today)-dayNumberFor(flags.recoveryAt)>=7)){
    notes.push({type:"reto_info", icon:"heart", text:"Esta semana te propongo menos retos y más sencillos. Lo importante es volver a la constancia, paso a paso."}); flags.recoveryAt = today; changed = true;
  }
  if(g.stage && g.stage.n>1 && !flags["etapa"+g.stage.n]){
    notes.push({type:"reto_info", icon:"star", text:"Día "+g.day+" de 300: empiezas la etapa "+g.stage.n+", «"+g.stage.title+"». Los retos suben un poco de nivel."}); flags["etapa"+g.stage.n] = today; changed = true;
  }
  [30,100,200,300].forEach(function(m){ if(g.day>=m && !flags["dia"+m]){ flags["dia"+m] = today; changed = true; if(g.day===m) notes.push({type:"reto_info", icon:"trophy", text:"¡Llegaste al día "+m+" de tus 300 días de transformación!"}); } });
  if(changed){ c.flags = flags; rtCompromisoSave(c); }
  rtNotify(notes);
  if(notes.length && (state.activeTab==="retos" || state.activeTab==="notificaciones")) setTimeout(function(){ renderAll(); }, 50);
}
function rtEnsureSoon(){ setTimeout(function(){ try{ rtEnsure(false); }catch(e){ console.error("retos", e); } }, 600); }

/* ---- Acciones ---- */
function rtAccept(id){ var r = rtById(id); if(!r || r.status!=="propuesto") return; r.status = "aceptado"; r.acceptedAt = nowISO(); rtSave(r); if(rtIsMet(r)) rtComplete(r); renderAll(); }
function rtSkip(id){ var r = rtById(id); if(!r || r.status!=="propuesto") return; r.status = "descartado"; r.closedAt = nowISO(); rtSave(r); renderAll(); }
function rtMarkDone(id){
  var r = rtById(id); if(!r || r.status!=="aceptado") return;
  if(r.verify && !rtIsMet(r)){ state.rtMsg = {id:id, text:"Todavía no veo esta actividad registrada. Cuando la hagas en su sección, el reto se marca solo."}; renderAll(); return; }
  rtComplete(r); renderAll();
}
function rtGo(go){
  var p = String(go||"").split(":");
  state.activeTab = p[0] || "retos";
  if(p[0]==="icp"){ state.icpSubtab = p[1] || "inicio"; }
  else if(p[0]==="diario"){ state.diarioSubtab = p[1] || "inicio"; }
  else if(p[0]==="cuerpo"){ state.cuerpoSubtab = p[1] || "inicio"; if(p[2]) state.fisicoSubtab = p[2]; }
  else if(p[0]==="comunidad"){ state.communitySubtab = p[1] || "muro"; }
  renderAll(); try{ window.scrollTo(0,0); }catch(e){}
}
function rtWireActions(){
  $all('[data-rt-accept]').forEach(function(b){ b.addEventListener('click', function(e){ e.stopPropagation(); rtAccept(b.getAttribute('data-rt-accept')); }); });
  $all('[data-rt-skip]').forEach(function(b){ b.addEventListener('click', function(e){ e.stopPropagation(); rtSkip(b.getAttribute('data-rt-skip')); }); });
  $all('[data-rt-done]').forEach(function(b){ b.addEventListener('click', function(e){ e.stopPropagation(); rtMarkDone(b.getAttribute('data-rt-done')); }); });
  $all('[data-rt-go]').forEach(function(b){ b.addEventListener('click', function(e){ e.stopPropagation(); var r = rtById(b.getAttribute('data-rt-go')); if(r){ if(r.status==="propuesto") rtAccept(r.id); rtGo(r.go); } }); });
}
/* Los retos del sistema anterior quedan archivados (no se borran) */
function rtArchiveOld(){
  (state.gamChallenges||[]).forEach(function(ch){
    if(ch.status==="activo" && ch.catalogId!=="reto_300"){ ch.status = "archivado"; ch._localUpdatedAt = Date.now();
      if(state.db) uColl("gamificationChallenges").doc(ch.id).update({status:"archivado"}).catch(function(e){}); }
  });
}
function rtCreatePlan(answers){
  var prev = state.retoCompromiso, now = nowISO(), today = todayISO();
  var c = prev ? Object.assign({}, prev) : {v:1, startDate:today, createdAt:now, flags:{}};
  c.history = (c.history||[]).concat(prev && prev.answers ? [{at:now, answers:prev.answers}] : []).slice(-20);
  c.answers = answers; c.updatedAt = now;
  rtCompromisoSave(c);
  rtArchiveOld();
  if(prev){ /* Recalcula lo que aún no aceptaste; el historial no se toca */
    rtList().forEach(function(r){ if(r.status==="propuesto"){ r.status = "descartado"; r.closedAt = now; r.reason = "recalculado"; rtSave(r); } });
  }
  state.rtForm = null; state.rtView = "hoy"; state.rtJustCreated = !prev;
  rtLastRun = 0; rtEnsure(true);
  if(prev) rtNotify([{type:"reto_info", icon:"sliders", text:"Actualizaste tu compromiso. Tus próximos retos ya se adaptan a tus nuevas respuestas."}]);
  renderAll();
}

/* ---- Hook de los días (ver también saveDay) ---- */
function gamOnDaySaved(dateISO, fullDayObj){
  if(!myUid() || !state.gamProfile) return;
  var d = dateISO;
  expAward("checkin", "", d, "Check-in del día", "calendar");
  function nTrue(o){ return Object.keys(o||{}).filter(function(k){ return o[k]===true; }).length; }
  if(nTrue(fullDayObj.affirmationsRead)>=3) expAward("practica", "abundancia", d, "Práctica de Abundancia", "sparkles");
  if(nTrue(fullDayObj.gratitudeRead)>=3) expAward("practica", "gratitud", d, "Práctica de Gratitud", "heart");
  if(nTrue(fullDayObj.icpBeliefsRead)>=3) expAward("practica", "creencias", d, "Práctica de Creencias", "bolt");
  var sl = fullDayObj.sleep;
  if(sl && (sl.hours!=null || sl.quality!=null)){
    expAward("sueno", "", d, "Sueño registrado", "moon");
    if(+sl.hours>=7 && (sl.quality==null || +sl.quality>=7)) expAward("sueno_bueno", "", d, "Buen descanso", "moon");
  }
  if(fullDayObj.nutrition && fullDayObj.nutrition.healthy!=null) expAward("alimentacion", "", d, "Alimentación registrada", "leaf");
  gamChallengesRefresh();
}

/* ====================================================================
   Mi evolución — interfaz
   ==================================================================== */
var GAM_SUBTAB_TITLE = {
  resumen: ["Resumen global", "Tu nivel, tus EXP por dimensión y lo que más está cambiando"],
  camino: ["Ruta de maestría", "31 misiones guiadas y la Maestría personal que corona el nivel 31"],
  interior: ["Evolución interior", "Valores, nivel de conciencia, creencias, pensamientos, emociones, gratitud, perdón y abundancia — tu antes y tu ahora"],
  vidaEmocional: ["Mi vida emocional", "Tu nivel de alegría y dolor a lo largo del tiempo, según lo has ido registrando en tu Mapa de vida"],
  emociones: ["Emociones", "Control y recuento de las emociones que registras en Tareas diarias → Emociones: cuántas son positivas o negativas y cuáles se repiten más"],
  proposito: ["Propósito y dirección", "Qué tan claro tienes hacia dónde vas, y qué tan alineadas están tus acciones"],
  desarrollo: ["Desarrollo personal", "Tu avance en las lecciones de la app y en los talleres externos que llevas registrando"],
  fisica: ["Evolución física", "Entrenamiento, alimentación, sueño y medidas — tu tendencia en el tiempo"],
  disciplina: ["Disciplina y hábitos", "Tus rachas, tu constancia diaria y tus retos activos"],
  logros: ["Logros", "Insignias que vas desbloqueando a medida que avanzas — algunas son secretas"],
  clasificacion: ["Clasificación", "Cómo te comparas con el resto de la Comunidad (si decides mostrarte)"]
};
function gamLoaded(){ return state.gamProfileLoaded && state.gamXpHistoryLoaded && state.gamChallengesLoaded && state.retoPersonalLoaded && state.caminoCompromisosLoaded && state.caminoPotencialLoaded && state.caminoBarrerasLoaded && state.caminoRelacionesLoaded && state.caminoContribucionLoaded && state.caminoProyectoLoaded && state.caminoReflexionFinalLoaded && state.caminoLevelsCompletedLoaded; }

/* ====================================================================
   Camino de 31 niveles — recorrido guiado de transformación. No duplica
   datos: reutiliza Propósito, Nivel de conciencia, Valores, Creencias,
   Comunidad, Cuerpo, Tareas diarias y Retos siempre que existe una sección
   real a la que mapear; cada nivel se completa automáticamente en cuanto
   el dato real ya existe (nunca se puede "marcar" a mano). Los pocos
   niveles sin una sección existente (16, 22, 25, 28-31) tienen su propio
   campo mínimo embebido directamente en el nivel. Los 31 niveles de las
   5 etapas están completos. */
var CAMINO_ETAPAS = [
  { id:"e1", num:1, title:"Descubre tu propósito", rango:[1,8], objetivo:"Construye una dirección clara para tu vida.",
    resultado:"Tienes una dirección de vida, conoces los valores que quieres practicar y empiezas a construir un entorno que favorezca tu evolución." },
  { id:"e2", num:2, title:"Construye tu interior", rango:[9,16], objetivo:"Desarrolla la mentalidad y la inteligencia emocional para vivir de acuerdo con tu propósito." },
  { id:"e3", num:3, title:"Transforma tu cuerpo y tus hábitos", rango:[17,21], objetivo:"Cuida y desarrolla tu cuerpo con disciplina y consistencia." },
  { id:"e4", num:4, title:"Desarrolla tu potencial", rango:[22,27], objetivo:"Pasa del autoconocimiento a la acción y al desarrollo de capacidades." },
  { id:"e5", num:5, title:"Vive y contribuye", rango:[28,31], objetivo:"Lleva tu evolución a tus relaciones, tu comunidad y tu impacto en el mundo." }
];
function caminoEtapaFor(n){ return CAMINO_ETAPAS.filter(function(e){ return n>=e.rango[0] && n<=e.rango[1]; })[0] || CAMINO_ETAPAS[0]; }
var CAMINO_NIVELES = [
  { n:1, etapa:"e1", title:"Define las experiencias que quieres vivir",
    porque:"Antes de establecer objetivos necesitas saber qué experiencias quieres vivir. Tu propósito debe darte una dirección.",
    aprender:"Comprender la diferencia entre tener objetivos y definir las experiencias que realmente quieres vivir.",
    reto:"Escribe las experiencias que quieres vivir en las diferentes áreas de tu vida.",
    ejercicio:["Familia y relaciones.","Aventuras y experiencias.","Desarrollo personal.","Experiencias profesionales.","Bienestar y estilo de vida."],
    resultado:"Experiencias vitales definidas, guardadas en Tareas diarias → Propósito → Experiencias.",
    destino:"Tareas diarias → Propósito → Experiencias",
    ir:function(){ state.activeTab="diario"; state.diarioSubtab="proposito"; state.diarioPropositoSubtab="experiencias"; },
    hecho:function(){ return state.purpose.some(function(p){ return p.category==="experiencias"; }); } },
  { n:2, etapa:"e1", title:"Define cómo quieres crecer",
    porque:"El crecimiento personal es el proceso que te permite desarrollar las capacidades necesarias para vivir las experiencias que definiste.",
    aprender:"Qué significa crecer en lo intelectual, emocional, espiritual, físico y profesional.",
    reto:"Define en quién quieres convertirte y qué capacidades necesitas desarrollar.",
    ejercicio:["Desarrollo intelectual.","Desarrollo emocional.","Desarrollo espiritual.","Desarrollo físico.","Desarrollo profesional."],
    resultado:"Dirección de crecimiento personal, guardada en Tareas diarias → Propósito → Crecimiento.",
    destino:"Tareas diarias → Propósito → Crecimiento",
    ir:function(){ state.activeTab="diario"; state.diarioSubtab="proposito"; state.diarioPropositoSubtab="crecimiento"; },
    hecho:function(){ return state.purpose.some(function(p){ return p.category==="crecimiento"; }); } },
  { n:3, etapa:"e1", title:"Define cómo quieres contribuir",
    porque:"Tu propósito se completa cuando entiendes cómo tu vida puede aportar valor a otras personas y al mundo.",
    aprender:"Qué significa contribuir y de qué formas puedes hacerlo.",
    reto:"Identifica cómo quieres ayudar a otras personas, a la sociedad y al mundo.",
    ejercicio:["Contribución familiar.","Contribución social.","Contribución profesional.","Contribución humanitaria."],
    resultado:"Propósito de contribución, guardado en Tareas diarias → Propósito → Contribución.",
    destino:"Tareas diarias → Propósito → Contribución",
    ir:function(){ state.activeTab="diario"; state.diarioSubtab="proposito"; state.diarioPropositoSubtab="ayudar_mundo"; },
    hecho:function(){ return state.purpose.some(function(p){ return p.category==="ayudar_mundo"; }); } },
  { n:4, etapa:"e1", title:"Descubre los niveles de conciencia",
    porque:"La evolución del ser humano no se mide solo por logros materiales, sino por el nivel de conciencia desde el que vive.",
    aprender:"Los 16 principios de conciencia propuestos por Neale Donald Walsch: unidad, verdad, congruencia y los demás.",
    reto:"Revisa los principios y evalúa honestamente cuánto los estás viviendo hoy.",
    ejercicio:["Lee las lecciones de Nivel de conciencia.","Evalúa del 1 al 10 cuánto vives cada principio en Recursos."],
    resultado:"Primera evaluación de tu nivel de conciencia, guardada en ICP → Nivel de conciencia.",
    destino:"ICP → Nivel de conciencia",
    ir:function(){ state.activeTab="icp"; state.icpSubtab="principios"; state.principiosSubtab="lecciones"; },
    hecho:function(){
      if(state.principlesHistory.length>0) return true;
      var cfg = LESSON_PROGRAMS.principios;
      return cfg.lessonsFlat.some(function(l){ return lpTasksDoneFor(cfg,l.id,l.tareas.length).some(Boolean); });
    } },
  { n:5, etapa:"e1", title:"Descubre tus valores",
    porque:"Tus valores son los criterios que usas para decidir cómo vivir. Sin conocerlos, decides sin dirección.",
    aprender:"Qué son los valores humanos y cómo se manifiestan en la vida cotidiana.",
    reto:"Descubre qué valores te importan de verdad y cuánto los vives.",
    ejercicio:["Abre Tareas diarias → Valores → Actividad.","Puntúa la importancia de los 40 valores y elige tu foco.","Evalúa cómo vives cada valor de tu foco con ejemplos reales del último mes."],
    resultado:"Tu mapa personal de valores, en Tareas diarias → Valores → Mi mapa.",
    destino:"Tareas diarias → Valores",
    ir:function(){ state.activeTab="diario"; state.diarioSubtab="valores"; },
    hecho:function(){ return state.valuesHistory.length>0 || !!(state.valoresEval && state.valoresEval.completedAt); } },
  { n:6, etapa:"e1", title:"Transforma tus creencias",
    porque:"Las creencias que sostienes hoy pueden impulsarte o limitarte — no siempre vivimos la realidad, sino la interpretación que hacemos de ella.",
    aprender:"La diferencia entre una creencia potenciadora y una limitante, y cómo cuestionarla.",
    reto:"Identifica al menos una creencia limitante y escribe cómo eliges transformarla.",
    ejercicio:["Escribe una creencia actual.","Escribe cómo eliges transformarla."],
    resultado:"Primera transformación consciente de creencias, guardada en Tareas diarias → Mis creencias → Recursos.",
    destino:"Tareas diarias → Mis creencias → Recursos",
    ir:function(){ state.activeTab="diario"; state.diarioSubtab="creencias"; state.diarioModuleViewBySubtab["diarioSubtab:creencias"]="recursos"; },
    hecho:function(){ return state.icpBeliefTransforms.some(function(b){ return (b.text||"").trim() && (b.transformed||"").trim(); }); } },
  { n:7, etapa:"e1", title:"Comparte tu propósito",
    porque:"Expresar tu propósito en voz alta lo hace real y te conecta con quienes pueden apoyarte.",
    aprender:"Cómo comunicar tu propósito con claridad y honestidad.",
    reto:"Publica tu propósito en la Comunidad de The Value.",
    ejercicio:["Revisa tu propósito consolidado en Recursos → Consolidado.","Publícalo en Comunidad."],
    resultado:"Propósito expresado y conectado con la comunidad.",
    destino:"Comunidad",
    ir:function(){ state.activeTab="comunidad"; },
    hecho:function(){ var me=state.me.id; return !!me && state.communityPosts.some(function(p){ return p.authorId===me; }); } },
  { n:8, etapa:"e1", title:"Conecta con personas que te ayuden a crecer",
    porque:"El entorno que te rodea influye directamente en tu evolución — rodearte de las personas correctas acelera tu crecimiento.",
    aprender:"Por qué las relaciones y el entorno influyen en tu desarrollo personal.",
    reto:"Explora la Comunidad y conecta con al menos una persona.",
    ejercicio:["Explora perfiles en Comunidad.","Sigue a alguien o inicia una conversación."],
    resultado:"Primera conexión de crecimiento.",
    destino:"Comunidad",
    ir:function(){ state.activeTab="comunidad"; },
    hecho:function(){ return communityFollowingList().length>0; } },
  { n:9, etapa:"e2", title:"Desarrolla una mentalidad de abundancia",
    porque:"Lo que te repites a diario moldea tu manera de interpretar el mundo. Practicar la abundancia a diario debilita los pensamientos de escasez.",
    aprender:"La diferencia entre una mentalidad de escasez y una de abundancia, y cómo se manifiesta en lo cotidiano.",
    reto:"Lee y califica al menos tres afirmaciones de abundancia en Tareas diarias.",
    ejercicio:["Lee una afirmación de abundancia.","Califica del 1 al 10 cuánto la sientes como tuya.","Repite con al menos tres afirmaciones distintas."],
    resultado:"Primera práctica de mentalidad de abundancia, guardada en Tareas diarias → Abundancia.",
    destino:"Tareas diarias → Abundancia",
    ir:function(){ state.activeTab="diario"; state.diarioSubtab="abundancia"; },
    hecho:function(){ return Object.keys(state.affirmationRatings).length>=3; } },
  { n:10, etapa:"e2", title:"Incorpora la gratitud",
    porque:"Reconocer y valorar lo que ya tienes entrena tu atención para ver posibilidades en vez de carencias.",
    aprender:"Qué es la gratitud y cómo practicarla de forma concreta, no solo como una idea abstracta.",
    reto:"Lee y califica al menos cinco afirmaciones de gratitud en Tareas diarias.",
    ejercicio:["Lee una afirmación de gratitud.","Califica del 1 al 10 cuánto la sientes.","Repite hasta registrar cinco."],
    resultado:"Primera práctica de gratitud, guardada en Tareas diarias → Gratitud.",
    destino:"Tareas diarias → Gratitud",
    ir:function(){ state.activeTab="diario"; state.diarioSubtab="gratitud"; },
    hecho:function(){ return Object.keys(state.gratitudeRatings).length>=5; } },
  { n:11, etapa:"e2", title:"Aprende a perdonar",
    porque:"Cargar con resentimiento consume energía que podrías usar para evolucionar. Perdonar no significa justificar ni reconciliarte — es liberarte tú.",
    aprender:"Que perdonar no obliga a reconciliarte ni a renunciar a tus límites personales.",
    reto:"Registra al menos una situación o persona que necesites perdonar.",
    ejercicio:["Describe la situación.","Identifica qué emoción te genera.","Escribe qué significaría perdonar en este caso."],
    resultado:"Primer registro de perdón, guardado en Tareas diarias → Perdón.",
    destino:"Tareas diarias → Perdón",
    ir:function(){ state.activeTab="diario"; state.diarioSubtab="perdon"; state.diarioModuleViewBySubtab["diarioSubtab:perdon"]="registro"; },
    hecho:function(){ return state.forgivenessItems.length>0; } },
  { n:12, etapa:"e2", title:"Desarrolla tu visualización creativa",
    porque:"Visualizar con detalle tu propósito, tu crecimiento y tu contribución refuerza la dirección hacia la que avanzas cada día.",
    aprender:"Cómo visualizar de forma concreta, conectando imágenes mentales con emociones y acciones.",
    reto:"Crea al menos una visualización en Tareas diarias.",
    ejercicio:["Visualiza una experiencia que quieras vivir.","Visualiza en quién te estás convirtiendo.","Visualiza tu contribución al mundo."],
    resultado:"Primera visualización registrada, guardada en Tareas diarias → Visualización.",
    destino:"Tareas diarias → Visualización",
    ir:function(){ state.activeTab="diario"; state.diarioSubtab="visualizacion"; },
    hecho:function(){ return state.visualizations.length>0; } },
  { n:13, etapa:"e2", title:"Comprende tus emociones",
    porque:"Reconocer qué sientes y qué lo provoca es el primer paso para dejar de reaccionar en automático.",
    aprender:"Cómo identificar una emoción, su intensidad y el acontecimiento que la generó.",
    reto:"Registra al menos tres emociones en Tareas diarias.",
    ejercicio:["Describe el acontecimiento.","Identifica la emoción e intensidad del 1 al 10.","Repite hasta registrar tres."],
    resultado:"Primeros registros de inteligencia emocional, guardados en Tareas diarias → Emociones.",
    destino:"Tareas diarias → Emociones",
    ir:function(){ state.activeTab="diario"; state.diarioSubtab="emociones"; },
    hecho:function(){ return state.emotions.length>=3; } },
  { n:14, etapa:"e2", title:"Comprende tus pensamientos",
    porque:"Tus pensamientos automáticos influyen en tus emociones mucho más de lo que crees.",
    aprender:"La relación entre un acontecimiento, el pensamiento que generas sobre él y la emoción que produce.",
    reto:"Registra al menos tres pensamientos en Tareas diarias.",
    ejercicio:["Describe la situación.","Escribe el pensamiento automático.","Registra la emoción que te genera."],
    resultado:"Identificación de patrones de pensamiento, guardada en Tareas diarias → Pensamientos.",
    destino:"Tareas diarias → Pensamientos",
    ir:function(){ state.activeTab="diario"; state.diarioSubtab="pensamientos"; },
    hecho:function(){ return state.icpThoughts.length>=3; } },
  { n:15, etapa:"e2", title:"Aprende a gestionar tus emociones y pensamientos",
    porque:"Comprender no es suficiente — necesitas herramientas para responder de forma consciente en el momento.",
    aprender:"Cómo cuestionar un pensamiento automático y construir una interpretación alternativa más útil.",
    reto:"Reformula al menos tres de tus pensamientos registrados.",
    ejercicio:["Elige un pensamiento registrado.","Escribe una interpretación alternativa.","Repite con al menos tres pensamientos."],
    resultado:"Primeras herramientas de gestión emocional, guardadas en Tareas diarias → Pensamientos.",
    destino:"Tareas diarias → Pensamientos",
    ir:function(){ state.activeTab="diario"; state.diarioSubtab="pensamientos"; },
    hecho:function(){ return state.icpThoughts.filter(function(t){ return (t.reframe||"").trim(); }).length>=3; } },
  { n:16, etapa:"e2", title:"Construye tu compromiso personal",
    porque:"El conocimiento solo se convierte en transformación cuando se traduce en compromisos concretos y sostenibles.",
    aprender:"Cómo elegir compromisos realistas que puedas sostener en el tiempo, en vez de proponerte demasiado a la vez.",
    reto:"Escribe al menos tres compromisos diarios, semanales o mensuales que quieras mantener.",
    ejercicio:["Un compromiso diario.","Un compromiso semanal.","Un compromiso mensual."],
    resultado:"Primer plan de disciplina personal.",
    destino:"aquí mismo",
    inline:"compromisos",
    ir:function(){},
    hecho:function(){ return caminoMeaningfulCount(caminoCompromisosList())>=3; } },
  { n:17, etapa:"e3", title:"Diseña tu plan de ejercicio",
    porque:"Sin un punto de partida claro no puedes medir si realmente estás avanzando con tu cuerpo.",
    aprender:"Qué objetivo físico persigues y por qué registrar tus medidas iniciales importa.",
    reto:"Registra tus medidas corporales iniciales en Cuerpo.",
    ejercicio:["Define tu objetivo físico.","Registra tu primera medición corporal."],
    resultado:"Plan físico establecido, con medidas iniciales guardadas en Cuerpo → Físico → Medidas.",
    destino:"Cuerpo → Físico → Medidas",
    ir:function(){ state.activeTab="cuerpo"; state.cuerpoSubtab="fisico"; state.fisicoSubtab="medidas"; },
    hecho:function(){ return state.fisicoMedidas.length>=1; } },
  { n:18, etapa:"e3", title:"Comienza a entrenar",
    porque:"Un plan solo sirve si lo llevas a la práctica — la constancia empieza con la primera sesión.",
    aprender:"Cómo registrar un entrenamiento: ejercicios, series, repeticiones y cargas.",
    reto:"Completa y registra al menos tres sesiones de entrenamiento.",
    ejercicio:["Registra tu primera sesión.","Registra una segunda sesión.","Registra una tercera sesión."],
    resultado:"Rutina de ejercicio iniciada, guardada en Cuerpo → Físico → Registro.",
    destino:"Cuerpo → Físico → Registro",
    ir:function(){ state.activeTab="cuerpo"; state.cuerpoSubtab="fisico"; state.fisicoSubtab="registro"; },
    hecho:function(){ return state.fisicoEntrenamientos.length>=3; } },
  { n:19, etapa:"e3", title:"Diseña tu alimentación saludable",
    porque:"Lo que comes a diario influye directamente en tu energía, tu cuerpo y tu bienestar general.",
    aprender:"Los principios básicos de una alimentación equilibrada y cómo reconocer tus propios hábitos.",
    reto:"Registra al menos tres días de alimentación saludable.",
    ejercicio:["Registra tu alimentación de hoy.","Repite al día siguiente.","Repite un tercer día."],
    resultado:"Alimentación saludable iniciada, guardada en Cuerpo → Alimentación.",
    destino:"Cuerpo → Alimentación",
    ir:function(){ state.activeTab="cuerpo"; state.cuerpoSubtab="alimentacion"; },
    hecho:function(){ return nutritionStats().total>=3; } },
  { n:20, etapa:"e3", title:"Mejora tu calidad de sueño",
    porque:"El descanso influye tanto en tu rendimiento como en tu bienestar emocional, y rara vez se le presta atención real.",
    aprender:"Por qué establecer horarios de sueño constantes mejora tu calidad de descanso.",
    reto:"Registra al menos tres noches de sueño.",
    ejercicio:["Registra tus horas y calidad de sueño de hoy.","Repite la noche siguiente.","Repite una tercera noche."],
    resultado:"Seguimiento del descanso iniciado, guardado en Cuerpo → Sueño.",
    destino:"Cuerpo → Sueño",
    ir:function(){ state.activeTab="cuerpo"; state.cuerpoSubtab="sueno"; },
    hecho:function(){ var s=sleepStats(); return Math.max(s.countHours,s.countQuality)>=3; } },
  { n:21, etapa:"e3", title:"Evalúa tu evolución física",
    porque:"Comparar tu punto de partida con tu estado actual es la única forma honesta de saber si estás avanzando.",
    aprender:"Cómo leer tus propios datos de entrenamiento, alimentación, descanso y medidas para sacar conclusiones reales.",
    reto:"Registra una segunda medición corporal para poder comparar tu evolución.",
    ejercicio:["Revisa tus entrenamientos, alimentación y sueño registrados.","Registra una nueva medición corporal.","Compara ambos puntos."],
    resultado:"Primera evaluación física comparativa, disponible en Cuerpo → Físico.",
    destino:"Cuerpo → Físico → Medidas",
    ir:function(){ state.activeTab="cuerpo"; state.cuerpoSubtab="fisico"; state.fisicoSubtab="medidas"; },
    hecho:function(){ return state.fisicoMedidas.length>=2; } },
  { n:22, etapa:"e4", title:"Descubre tu potencial",
    porque:"No puedes desarrollar lo que no reconoces — identificar tus fortalezas, debilidades, habilidades y oportunidades te da un punto de partida honesto.",
    aprender:"Cómo distinguir una fortaleza de una habilidad, y una debilidad de una oportunidad de mejora.",
    reto:"Completa tu matriz personal de potencial.",
    ejercicio:["Escribe tus fortalezas.","Escribe tus debilidades.","Escribe tus habilidades.","Escribe tus oportunidades."],
    resultado:"Diagnóstico personal de potencial.",
    destino:"aquí mismo", inline:"potencial", ir:function(){},
    hecho:function(){ return caminoPotencialDone(); } },
  { n:23, etapa:"e4", title:"Establece tus objetivos",
    porque:"Las aspiraciones sin plazo ni indicador rara vez se cumplen — convertirlas en objetivos concretos las hace alcanzables.",
    aprender:"La diferencia entre un deseo y un objetivo medible, con plazo e indicador.",
    reto:"Acepta o crea al menos tres objetivos/retos medibles en Retos.",
    ejercicio:["Acepta o crea un primer objetivo.","Acepta o crea un segundo objetivo.","Acepta o crea un tercer objetivo."],
    resultado:"Plan de objetivos personales, guardado en Retos.",
    destino:"Retos",
    ir:function(){ state.activeTab="retos"; },
    hecho:function(){ return state.gamChallenges.length>=3; } },
  { n:24, etapa:"e4", title:"Aprende algo nuevo cada día",
    porque:"El aprendizaje continuo es lo que convierte el tiempo en crecimiento real.",
    aprender:"Cómo elegir un área de aprendizaje y sostenerla con una rutina formativa simple.",
    reto:"Registra al menos un avance en un taller de Mi evolución → Desarrollo personal.",
    ejercicio:["Elige o crea un taller en Catálogo.","Registra un avance en Mi evolución → Desarrollo personal."],
    resultado:"Plan de aprendizaje iniciado, guardado en Mi evolución → Desarrollo personal.",
    destino:"Mi evolución → Desarrollo personal",
    ir:function(){ state.activeTab="evolucion"; state.gamSubtab="desarrollo"; },
    hecho:function(){ return state.icpWorkshops.some(function(w){ return (w.dailyLog||[]).length>=1; }); } },
  { n:25, etapa:"e4", title:"Supera tus límites",
    porque:"Los miedos y las excusas se sostienen mejor en la vaguedad — nombrarlos con claridad es el primer paso para superarlos.",
    aprender:"Cómo diferenciar un miedo real de una excusa, y cómo definir una acción progresiva frente a cada barrera.",
    reto:"Identifica al menos tres barreras personales.",
    ejercicio:["Escribe una barrera y qué acción tomarás frente a ella.","Escribe una segunda barrera y su acción.","Escribe una tercera barrera y su acción."],
    resultado:"Plan de superación personal.",
    destino:"aquí mismo", inline:"barreras", ir:function(){},
    hecho:function(){ return caminoMeaningfulCount(caminoBarrerasList())>=3; } },
  { n:26, etapa:"e4", title:"Desarrolla tu disciplina",
    porque:"La disciplina se demuestra cuando falta la motivación — sostener un hábito varios días seguidos es la prueba real.",
    aprender:"La diferencia entre motivación y disciplina, y por qué la constancia importa más que la intensidad.",
    reto:"Mantén una racha de al menos 7 días en entrenamiento, alimentación o sueño.",
    ejercicio:["Elige un hábito que ya estés registrando.","Sostenlo 7 días seguidos sin interrupción."],
    resultado:"Primera experiencia estructurada de disciplina.",
    destino:"Cuerpo",
    ir:function(){ state.activeTab="cuerpo"; state.cuerpoSubtab="fisico"; state.fisicoSubtab="dashboard"; },
    hecho:function(){ return Math.max(physicalStats().streak, nutritionStats().streak, sleepStats().streak)>=7; } },
  { n:27, etapa:"e4", title:"Convierte tus objetivos en resultados",
    porque:"Un objetivo solo tiene valor cuando se traduce en una acción ejecutada y un resultado medible.",
    aprender:"Cómo dividir un objetivo en acciones concretas y dar seguimiento a su avance hasta completarlo.",
    reto:"Completa al menos uno de tus retos en Retos.",
    ejercicio:["Revisa tus retos activos.","Avanza su progreso hasta completarlo."],
    resultado:"Un objetivo convertido en plan de ejecución y resultado real.",
    destino:"Retos",
    ir:function(){ state.activeTab="retos"; },
    hecho:function(){ return gamRetosPersonalesCompletados()>=1; } },
  { n:28, etapa:"e5", title:"Construye relaciones extraordinarias",
    porque:"Las relaciones que te rodean moldean quién te conviertes — cuidarlas con intención es tan importante como cuidar cualquier otro hábito.",
    aprender:"Cómo identificar qué necesita una relación para fortalecerse: más comunicación, más respeto, más tiempo o más confianza.",
    reto:"Identifica al menos tres relaciones importantes y define una acción positiva para cada una.",
    ejercicio:["Elige una relación importante y su acción.","Elige una segunda relación y su acción.","Elige una tercera relación y su acción."],
    resultado:"Plan de mejora de relaciones.",
    destino:"aquí mismo", inline:"relaciones", ir:function(){},
    hecho:function(){ return caminoMeaningfulCount(caminoRelacionesList())>=3; } },
  { n:29, etapa:"e5", title:"Aprende a contribuir a los demás",
    porque:"Contribuir no requiere grandes gestos — empieza por reconocer qué puedes ofrecer hoy, con lo que ya tienes.",
    aprender:"Cómo identificar necesidades reales de tu entorno y los conocimientos o capacidades que puedes compartir.",
    reto:"Define al menos tres formas concretas de contribuir a otras personas.",
    ejercicio:["Define una primera forma de contribuir.","Define una segunda forma de contribuir.","Define una tercera forma de contribuir."],
    resultado:"Primera práctica de contribución.",
    destino:"aquí mismo", inline:"contribucion", ir:function(){},
    hecho:function(){ return caminoMeaningfulCount(caminoContribucionList())>=3; } },
  { n:30, etapa:"e5", title:"Crea tu proyecto de contribución",
    porque:"Una intención se convierte en impacto real cuando se transforma en un proyecto concreto, con beneficiarios y un plan.",
    aprender:"Cómo estructurar una idea de contribución en nombre, beneficiarios, plan de acción e indicadores de impacto.",
    reto:"Diseña tu proyecto de contribución.",
    ejercicio:["Nombra tu proyecto y a quién ayuda.","Define tu plan de acción.","Define cómo medirás el impacto."],
    resultado:"Iniciativa de contribución en marcha.",
    destino:"aquí mismo", inline:"proyecto", ir:function(){},
    hecho:function(){ return caminoProyectoDone(); } },
  { n:31, etapa:"e5", title:"Consolida tu evolución",
    porque:"Tu evolución no se mide en un solo ejercicio, sino en la capacidad de mirar atrás, reconocer tu camino y decidir hacia dónde sigues.",
    aprender:"Cómo leer tu propio recorrido — propósito, valores, creencias, hábitos y contribución — como una sola historia conectada.",
    reto:"Revisa tu Consolidado y escribe tu reflexión final.",
    ejercicio:["Revisa tu documento Consolidado en Tareas diarias → Propósito.","Escribe tu reflexión final sobre tu evolución."],
    resultado:"Los 31 niveles completados y el recorrido de formación inicial consolidado.",
    destino:"Tareas diarias → Propósito → Consolidado", inline:"reflexionFinal",
    ir:function(){ state.activeTab="diario"; state.diarioSubtab="proposito"; state.diarioPropositoSubtab="consolidado"; },
    hecho:function(){ return (state.caminoReflexionFinalText||"").trim().length>=20; } }
];
var CAMINO_NIVELES_PROXIMOS = [];
function caminoNivelDef(n){ return CAMINO_NIVELES.filter(function(l){return l.n===n;})[0]; }
/* "Completado" se lee del snapshot persistido (caminoLevelsCompleted), no de hecho() en vivo —
   así un nivel alcanzado nunca retrocede si se borra después el dato que lo cumplió. hecho() se
   sigue usando para detectar cuándo un nivel se completa por primera vez (ver
   caminoReconcileCompletions). Para cada nivel individual se usa caminoIsCompleted (puede ser
   cualquier nivel, en cualquier orden); para el contador agregado "X/31" se cuenta solo la racha
   contigua desde el nivel 1, así nunca contradice "vas por el nivel X". */
function caminoIsCompleted(n){ return !!state.caminoLevelsCompleted[n]; }
function caminoNivelStatus(n){
  var def = caminoNivelDef(n);
  if(!def) return "proximamente";
  if(caminoIsCompleted(n)) return "completado";
  if(n===1) return "disponible";
  if(caminoIsCompleted(n-1)) return "disponible";
  return "bloqueado";
}
function caminoNivelActualNum(){
  for(var i=0;i<CAMINO_NIVELES.length;i++){ if(!caminoIsCompleted(CAMINO_NIVELES[i].n)) return CAMINO_NIVELES[i].n; }
  return CAMINO_NIVELES.length+1;
}
function caminoCompletedCount(){ return caminoNivelActualNum()-1; }
/* Reconcilia hecho() contra el snapshot persistido: la primera vez que un nivel pasa a hecho()==true
   se guarda para siempre y se otorga su XP (150 por nivel, +500 al completar una etapa entera,
   +2000 al llegar al nivel 31) — el Camino no otorgaba XP hasta ahora pese a ser el recorrido más
   exigente de la app. Se llama al entrar a la pestaña Camino (igual que gamChallengesRefresh se
   llama al entrar a Retos). */
function caminoReconcileCompletions(){
  var map = state.caminoLevelsCompleted;
  var changed = false;
  CAMINO_NIVELES.forEach(function(def){
    if(!map[def.n] && def.hecho()){
      map[def.n] = {completedAt: nowISO()};
      changed = true;
      gamAward("camino_nivel_"+def.n, 150, "Ruta de maestría · Misión "+def.n+": "+def.title);
      var etapa = caminoEtapaFor(def.n);
      if(def.n===etapa.rango[1]){
        var etapaDone = true;
        for(var i=etapa.rango[0]; i<=etapa.rango[1]; i++){ if(!map[i]){ etapaDone=false; break; } }
        if(etapaDone) gamAward("camino_etapa_"+etapa.id, 500, "Ruta de maestría · Etapa completa: "+etapa.title);
      }
      if(def.n===31) gamAward("camino_31", 2000, "Ruta de maestría completa");
    }
  });
  if(changed && state.db) uDoc("config/caminoLevelsCompleted").set(map).catch(function(e){ console.error("save caminoLevelsCompleted failed",e); });
}
/* ---- Maestría personal: requisitos del nivel 31 además de la EXP ---- */
function expMasteryPanelHTML(){
  var mi = expMasteryInfo(), li = gamLevelInfo(expTotal() || (state.gamProfile||{}).xp || 0);
  var groups = EXP_DIMS.map(function(d){ return {d:d, items:mi.items.filter(function(i){ return i.dim===d.id; })}; }).filter(function(g){ return g.items.length; });
  return '<div class="card exp-mastery">'+
    '<div class="row between" style="align-items:flex-start;gap:12px;"><div><h2 style="margin:0;">Maestría personal</h2>'+
    '<p class="sub" style="margin:4px 0 0;max-width:56ch;">Para el reconocimiento de <b>Maestro/a de su vida</b> necesitas el nivel 31 de EXP y estos logros en todas tus dimensiones. Ninguno se gana repitiendo una sola actividad.</p></div>'+
    '<span class="exp-mastery-pct">'+mi.ok+'<small>/'+mi.total+'</small></span></div>'+
    '<div class="exp-bar" style="margin:12px 0 4px;"><i style="width:'+mi.pct+'%"></i></div>'+
    '<p class="sub" style="margin:0 0 10px;">Nivel actual: '+li.level+' de 31'+(li.level>=31 ? (mi.done ? ' · Maestría completa' : ' · te falta completar la Maestría') : '')+'</p>'+
    groups.map(function(g){
      return '<div class="exp-mastery-group" style="--exp-c:'+g.d.color+';"><div class="exp-mastery-gh"><span class="exp-dim-ic">'+iconSVG(g.d.icon,14)+'</span><b>'+esc(g.d.label)+'</b></div>'+
        g.items.map(function(i){
          return '<div class="exp-mastery-item'+(i.ok?' ok':'')+'"><span class="exp-mastery-ck">'+(i.ok ? iconSVG('check',12) : '')+'</span><span class="exp-mastery-l">'+esc(i.label)+'</span><span class="sub">'+esc(i.detail||'')+'</span></div>';
        }).join('')+'</div>';
    }).join('')+
  '</div>';
}
function caminoProgressHeaderHTML(){
  var completed = caminoCompletedCount(), total = 31;
  var pct = Math.round(completed/total*100);
  var actual = caminoNivelActualNum();
  var etapaActual = caminoEtapaFor(actual);
  return '<div class="card">'+
    '<h2 style="margin:0 0 4px;">Tus 31 misiones</h2>'+
    '<p class="sub" style="margin:0;">'+(completed>=31 ? "Completaste las 31 misiones — tu evolución sigue con los Retos y la Maestría personal." : "Vas por la misión "+actual+" de 31 · Etapa "+etapaActual.num+": "+esc(etapaActual.title))+'</p>'+
    '<div class="camino-progress-track"><span class="camino-progress-fill" style="width:'+pct+'%;"></span></div>'+
    '<p class="sub" style="margin:8px 0 0;">'+completed+' de '+total+' misiones completadas · cada misión da EXP, pero tu nivel se mide con la EXP de todas tus dimensiones.</p>'+
  '</div>';
}
function caminoNivelRowHTML(n){
  var def = caminoNivelDef(n);
  var proximo = CAMINO_NIVELES_PROXIMOS.filter(function(l){return l.n===n;})[0];
  var status = caminoNivelStatus(n);
  var title = def ? def.title : (proximo ? proximo.title : ("Misión "+n));
  var locked = (status==="bloqueado" || status==="proximamente");
  var badgeContent = status==="completado" ? iconSVG('check',14) : (locked ? iconSVG('lock',13) : n);
  var attrs = (def && !locked) ? ' data-camino-nivel="'+n+'"' : '';
  return '<div class="camino-nivel-row'+(locked?' locked':'')+'"'+attrs+'>'+
    '<span class="camino-nivel-badge'+(status==="completado"?' done':'')+(locked?' locked':'')+'">'+badgeContent+'</span>'+
    '<span style="flex:1;min-width:0;">'+
      '<span class="camino-nivel-sub">Misión '+n+'</span>'+
      '<span class="camino-nivel-title" style="display:block;">'+esc(title)+(!def?' · próximamente':'')+'</span>'+
    '</span>'+
    ((def && !locked) ? iconSVG('chevronRight',15) : '')+
  '</div>';
}
function caminoEtapaListHTML(){
  return CAMINO_ETAPAS.map(function(e){
    var niveles = []; for(var n=e.rango[0]; n<=e.rango[1]; n++) niveles.push(n);
    var doneInEtapa = niveles.filter(function(n){ return caminoIsCompleted(n); }).length;
    return '<div class="card camino-etapa-card">'+
      '<div class="camino-etapa-head">'+
        '<span class="camino-etapa-num">'+e.num+'</span>'+
        '<div><strong style="font-size:14px;">'+esc(e.title)+'</strong><div class="sub" style="margin:2px 0 0;">'+esc(e.objetivo)+' · '+doneInEtapa+'/'+niveles.length+' completados</div></div>'+
      '</div>'+
      niveles.map(caminoNivelRowHTML).join('')+
    '</div>';
  }).join('');
}
function caminoNivelDetailHTML(n){
  var def = caminoNivelDef(n);
  if(!def) return '<div class="card"><p class="sub" style="margin:0;">Esta misión todavía no está disponible — seguimos construyendo las siguientes etapas.</p></div>';
  var etapa = caminoEtapaFor(n);
  var done = caminoIsCompleted(n);
  return '<div class="card">'+
    '<button type="button" class="btn ghost" data-camino-back style="margin-bottom:14px;">'+iconSVG('chevronLeft',14)+'<span>Volver a la Ruta</span></button>'+
    '<p class="camino-nivel-sub">MISIÓN '+n+' · ETAPA '+etapa.num+'</p>'+
    '<h2 style="margin:4px 0 16px;">'+esc(def.title)+'</h2>'+
    '<div class="section-title">¿Por qué es importante?</div>'+
    '<p class="sub" style="margin:0 0 16px;">'+esc(def.porque)+'</p>'+
    '<div class="section-title">¿Qué tienes que aprender?</div>'+
    '<p class="sub" style="margin:0 0 16px;">'+esc(def.aprender)+'</p>'+
    '<div class="section-title">Tu reto</div>'+
    '<p class="sub" style="margin:0 0 10px;">'+esc(def.reto)+'</p>'+
    '<ul style="margin:0 0 16px;padding-left:18px;">'+def.ejercicio.map(function(i){return '<li style="font-size:13.5px;line-height:1.6;margin-bottom:4px;">'+esc(i)+'</li>';}).join('')+'</ul>'+
    '<p class="sub" style="margin:0 0 20px;"><strong>Resultado esperado:</strong> '+esc(def.resultado)+'</p>'+
    (def.inline==="compromisos" ?
      '<div class="section-title">Tus compromisos</div>'+
      '<textarea id="camino-compromisos-input" placeholder="Un compromiso por línea — por ejemplo: Leer 10 minutos cada día" style="min-height:110px;margin-bottom:10px;">'+esc(state.caminoCompromisosText||"")+'</textarea>'+
      '<p class="sub" style="margin:0 0 16px;">'+caminoMeaningfulCount(caminoCompromisosList())+' compromiso'+(caminoMeaningfulCount(caminoCompromisosList())===1?'':'s')+' con suficiente detalle (mínimo 15 caracteres) · necesitas al menos 3.</p>'+
      '<span class="status-chip '+(done?'logrado':'trabajando')+'">'+(done?'✓ Completado':'Pendiente')+'</span>'
    : def.inline==="potencial" ?
      '<div class="section-title">Tu matriz de potencial</div>'+
      '<label class="field" style="margin-bottom:10px;">Fortalezas<textarea id="camino-potencial-fortalezas" placeholder="¿En qué eres bueno?">'+esc(state.caminoPotencial.fortalezas||"")+'</textarea></label>'+
      '<label class="field" style="margin-bottom:10px;">Debilidades<textarea id="camino-potencial-debilidades" placeholder="¿Qué te cuesta más?">'+esc(state.caminoPotencial.debilidades||"")+'</textarea></label>'+
      '<label class="field" style="margin-bottom:10px;">Habilidades<textarea id="camino-potencial-habilidades" placeholder="¿Qué sabes hacer?">'+esc(state.caminoPotencial.habilidades||"")+'</textarea></label>'+
      '<label class="field" style="margin-bottom:16px;">Oportunidades<textarea id="camino-potencial-oportunidades" placeholder="¿Qué puedes aprovechar?">'+esc(state.caminoPotencial.oportunidades||"")+'</textarea></label>'+
      '<span class="status-chip '+(done?'logrado':'trabajando')+'">'+(done?'✓ Completado':'Pendiente')+'</span>'
    : def.inline==="barreras" ?
      '<div class="section-title">Tus barreras</div>'+
      '<textarea id="camino-barreras-input" placeholder="Una barrera por línea — por ejemplo: Miedo a hablar en público → practicar una vez por semana" style="min-height:110px;margin-bottom:10px;">'+esc(state.caminoBarrerasText||"")+'</textarea>'+
      '<p class="sub" style="margin:0 0 16px;">'+caminoMeaningfulCount(caminoBarrerasList())+' barrera'+(caminoMeaningfulCount(caminoBarrerasList())===1?'':'s')+' con suficiente detalle (mínimo 15 caracteres) · necesitas al menos 3.</p>'+
      '<span class="status-chip '+(done?'logrado':'trabajando')+'">'+(done?'✓ Completado':'Pendiente')+'</span>'
    : def.inline==="relaciones" ?
      '<div class="section-title">Tus relaciones</div>'+
      '<textarea id="camino-relaciones-input" placeholder="Una relación y su acción por línea — por ejemplo: Mi madre → llamarla cada domingo" style="min-height:110px;margin-bottom:10px;">'+esc(state.caminoRelacionesText||"")+'</textarea>'+
      '<p class="sub" style="margin:0 0 16px;">'+caminoMeaningfulCount(caminoRelacionesList())+' relación'+(caminoMeaningfulCount(caminoRelacionesList())===1?'':'es')+' con suficiente detalle (mínimo 15 caracteres) · necesitas al menos 3.</p>'+
      '<span class="status-chip '+(done?'logrado':'trabajando')+'">'+(done?'✓ Completado':'Pendiente')+'</span>'
    : def.inline==="contribucion" ?
      '<div class="section-title">Tus formas de contribuir</div>'+
      '<textarea id="camino-contribucion-input" placeholder="Una forma de contribuir por línea — por ejemplo: Enseñar a un amigo algo que sé hacer" style="min-height:110px;margin-bottom:10px;">'+esc(state.caminoContribucionText||"")+'</textarea>'+
      '<p class="sub" style="margin:0 0 16px;">'+caminoMeaningfulCount(caminoContribucionList())+' forma'+(caminoMeaningfulCount(caminoContribucionList())===1?'':'s')+' con suficiente detalle (mínimo 15 caracteres) · necesitas al menos 3.</p>'+
      '<span class="status-chip '+(done?'logrado':'trabajando')+'">'+(done?'✓ Completado':'Pendiente')+'</span>'
    : def.inline==="proyecto" ?
      '<div class="section-title">Tu proyecto de contribución</div>'+
      '<label class="field" style="margin-bottom:10px;">Nombre y a quién ayuda<textarea id="camino-proyecto-nombre" placeholder="¿Cómo se llama tu proyecto y quiénes son los beneficiarios?">'+esc(state.caminoProyecto.nombre||"")+'</textarea></label>'+
      '<label class="field" style="margin-bottom:10px;">El problema que resuelve<textarea id="camino-proyecto-beneficiarios" placeholder="¿Qué necesidad o problema atiende?">'+esc(state.caminoProyecto.beneficiarios||"")+'</textarea></label>'+
      '<label class="field" style="margin-bottom:10px;">Tu plan de acción<textarea id="camino-proyecto-plan" placeholder="¿Qué vas a hacer y con qué recursos?">'+esc(state.caminoProyecto.plan||"")+'</textarea></label>'+
      '<label class="field" style="margin-bottom:16px;">Cómo medirás el impacto<textarea id="camino-proyecto-indicadores" placeholder="¿Cómo sabrás que está funcionando?">'+esc(state.caminoProyecto.indicadores||"")+'</textarea></label>'+
      '<span class="status-chip '+(done?'logrado':'trabajando')+'">'+(done?'✓ Completado':'Pendiente')+'</span>'
    : def.inline==="reflexionFinal" ?
      '<div class="section-title">Revisa tu evolución</div>'+
      '<button type="button" class="btn ghost" data-camino-go="'+n+'" style="margin-bottom:16px;">'+iconSVG('chevronRight',14)+'<span>Revisar mi Consolidado</span></button>'+
      '<div class="section-title">Tu reflexión final</div>'+
      '<textarea id="camino-reflexion-input" placeholder="¿Qué descubriste en este recorrido? ¿En quién te estás convirtiendo?" style="min-height:120px;margin-bottom:10px;">'+esc(state.caminoReflexionFinalText||"")+'</textarea>'+
      '<span class="status-chip '+(done?'logrado':'trabajando')+'">'+(done?'✓ Completado':'Pendiente')+'</span>'
    :
      '<div class="row between" style="align-items:center;flex-wrap:wrap;gap:10px;">'+
        '<span class="status-chip '+(done?'logrado':'trabajando')+'">'+(done?'✓ Completado':'Pendiente')+'</span>'+
        '<button type="button" class="btn primary" data-camino-go="'+n+'">'+(done?'Revisar en '+esc(def.destino):'Ir a completar en '+esc(def.destino))+'</button>'+
      '</div>'
    )+
  '</div>';
}
function caminoCompromisosList(){ return (state.caminoCompromisosText||"").split("\n").map(function(s){ return s.trim(); }).filter(Boolean); }
/* Umbral mínimo de calidad para los niveles de texto libre del Camino (16/25/28/29): una línea
   cuenta para el "hecho()" solo si tiene al menos 15 caracteres — evita que una sola palabra baste
   para marcar el nivel como completado, sin exigir redacción elaborada. */
function caminoMeaningfulCount(list){ return list.filter(function(s){ return s.trim().length>=15; }).length; }
function caminoSaveCompromisos(text){
  state.caminoCompromisosText = text;
  if(state.db) uDoc("config/caminoCompromisos").set({text:text}).catch(function(e){ console.error("save caminoCompromisos failed",e); });
}
function caminoPotencialDone(){
  var p = state.caminoPotencial;
  return (p.fortalezas||"").trim().length>=15 && (p.debilidades||"").trim().length>=15 && (p.habilidades||"").trim().length>=15 && (p.oportunidades||"").trim().length>=15;
}
function caminoSavePotencial(field, value){
  state.caminoPotencial[field] = value;
  if(state.db) uDoc("config/caminoPotencial").set(state.caminoPotencial).catch(function(e){ console.error("save caminoPotencial failed",e); });
}
function caminoBarrerasList(){ return (state.caminoBarrerasText||"").split("\n").map(function(s){ return s.trim(); }).filter(Boolean); }
function caminoSaveBarreras(text){
  state.caminoBarrerasText = text;
  if(state.db) uDoc("config/caminoBarreras").set({text:text}).catch(function(e){ console.error("save caminoBarreras failed",e); });
}
function caminoRelacionesList(){ return (state.caminoRelacionesText||"").split("\n").map(function(s){ return s.trim(); }).filter(Boolean); }
function caminoSaveRelaciones(text){
  state.caminoRelacionesText = text;
  if(state.db) uDoc("config/caminoRelaciones").set({text:text}).catch(function(e){ console.error("save caminoRelaciones failed",e); });
}
function caminoContribucionList(){ return (state.caminoContribucionText||"").split("\n").map(function(s){ return s.trim(); }).filter(Boolean); }
function caminoSaveContribucion(text){
  state.caminoContribucionText = text;
  if(state.db) uDoc("config/caminoContribucion").set({text:text}).catch(function(e){ console.error("save caminoContribucion failed",e); });
}
function caminoProyectoDone(){
  var p = state.caminoProyecto;
  return (p.nombre||"").trim().length>=15 && (p.beneficiarios||"").trim().length>=15 && (p.plan||"").trim().length>=15 && (p.indicadores||"").trim().length>=15;
}
function caminoSaveProyecto(field, value){
  state.caminoProyecto[field] = value;
  if(state.db) uDoc("config/caminoProyecto").set(state.caminoProyecto).catch(function(e){ console.error("save caminoProyecto failed",e); });
}
function caminoSaveReflexionFinal(text){
  state.caminoReflexionFinalText = text;
  if(state.db) uDoc("config/caminoReflexionFinal").set({text:text}).catch(function(e){ console.error("save caminoReflexionFinal failed",e); });
}
function caminoContentHTML(){
  if(state.caminoNivelActivo) return caminoNivelDetailHTML(state.caminoNivelActivo);
  return expMasteryPanelHTML() + caminoProgressHeaderHTML() + caminoEtapaListHTML();
}
function wireCamino(){
  $all('[data-camino-nivel]').forEach(function(el){
    el.addEventListener('click', function(){ state.caminoNivelActivo = parseInt(el.getAttribute('data-camino-nivel'),10); renderEvolucion(); });
  });
  var back = $('[data-camino-back]');
  if(back) back.addEventListener('click', function(){ state.caminoNivelActivo = null; renderEvolucion(); });
  var goBtn = $('[data-camino-go]');
  if(goBtn) goBtn.addEventListener('click', function(){
    var n = parseInt(goBtn.getAttribute('data-camino-go'),10);
    var def = caminoNivelDef(n);
    if(def) def.ir();
    renderAll();
  });
  var compromisosInput = $('#camino-compromisos-input');
  if(compromisosInput) compromisosInput.addEventListener('input', debounce(function(){
    caminoSaveCompromisos(compromisosInput.value);
  }, 600));
  [['fortalezas','camino-potencial-fortalezas'],['debilidades','camino-potencial-debilidades'],['habilidades','camino-potencial-habilidades'],['oportunidades','camino-potencial-oportunidades']].forEach(function(pair){
    var inp = $('#'+pair[1]);
    if(inp) inp.addEventListener('input', debounce(function(){ caminoSavePotencial(pair[0], inp.value); }, 600));
  });
  var barrerasInput = $('#camino-barreras-input');
  if(barrerasInput) barrerasInput.addEventListener('input', debounce(function(){
    caminoSaveBarreras(barrerasInput.value);
  }, 600));
  var relacionesInput = $('#camino-relaciones-input');
  if(relacionesInput) relacionesInput.addEventListener('input', debounce(function(){
    caminoSaveRelaciones(relacionesInput.value);
  }, 600));
  var contribucionInput = $('#camino-contribucion-input');
  if(contribucionInput) contribucionInput.addEventListener('input', debounce(function(){
    caminoSaveContribucion(contribucionInput.value);
  }, 600));
  [['nombre','camino-proyecto-nombre'],['beneficiarios','camino-proyecto-beneficiarios'],['plan','camino-proyecto-plan'],['indicadores','camino-proyecto-indicadores']].forEach(function(pair){
    var inp = $('#'+pair[1]);
    if(inp) inp.addEventListener('input', debounce(function(){ caminoSaveProyecto(pair[0], inp.value); }, 600));
  });
  var reflexionInput = $('#camino-reflexion-input');
  if(reflexionInput) reflexionInput.addEventListener('input', debounce(function(){
    caminoSaveReflexionFinal(reflexionInput.value);
  }, 600));
}
/* ---- Talleres: lecciones reales de la app + talleres externos (antes vivía en Tareas
   diarias → "Talleres en curso"; ahora conecta además con el avance real de los 8
   programas de lecciones, sin duplicar su cálculo — reutiliza icpCoursesData). ---- */
function gamLessonProgramsSummaryHTML(){
  var ids = ["proposito","principios","valores","creencias","gratitudIcp","abundanciaIcp","emocionesIcp","visualizacionIcp","perdonIcp"];
  var courses = icpCoursesData().filter(function(c){ return ids.indexOf(c.id)>=0; });
  return '<div class="card"><h2>Lecciones de la app</h2><p class="sub" style="margin:4px 0 12px;">Tu avance real en cada programa de lecciones — toca una para continuarla.</p>'+
    '<div class="stack">'+courses.map(function(c){
      var pct = c.total ? Math.round(c.completed/c.total*100) : 0;
      return '<button type="button" class="list-item" data-gam-course-go="'+c.id+'" style="cursor:pointer;width:100%;text-align:left;">'+
        '<span style="flex:1;min-width:0;"><span style="display:block;font-weight:700;font-size:13.5px;">'+esc(c.coverTitle)+'</span>'+
          '<span class="progress" style="margin-top:6px;"><span style="width:'+pct+'%;background:'+c.accent+';"></span></span>'+
        '</span>'+
        '<span class="mono" style="font-size:12px;color:var(--muted);flex:none;margin-left:10px;">'+c.completed+'/'+c.total+'</span>'+
      '</button>';
    }).join('')+
  '</div></div>';
}
function gamTalleresHTML(){
  return gamLessonProgramsSummaryHTML()+
    '<div class="card"><h2>Talleres externos</h2><p class="sub" style="margin:4px 0 0;">Talleres que llevas por tu cuenta, fuera de la app. ¿Empezaste uno nuevo? Agrégalo desde <a href="#catalogo">el Catálogo</a>.</p></div>'+
    icpEnCursoHTML();
}
function wireGamTalleres(){
  $all('[data-gam-course-go]').forEach(function(btn){
    btn.addEventListener('click', function(){ state.activeTab="icp"; state.icpSubtab=btn.getAttribute('data-gam-course-go'); renderAll(); });
  });
  wireICPEnCurso();
}
function gamNavHTML(){
  return '<nav class="config-nav">'+GAM_SUBTABS.map(function(s){
    return '<button type="button" class="config-nav-btn'+(s.id===state.gamSubtab?' active':'')+'" data-gam-sec="'+s.id+'">'+iconSVG(GAM_SUBTAB_ICON[s.id],16)+'<span>'+s.label+'</span></button>';
  }).join('')+'</nav>';
}
function wireGamNav(){
  $all('[data-gam-sec]').forEach(function(btn){
    btn.addEventListener('click', function(){ state.gamSubtab = btn.getAttribute('data-gam-sec'); renderEvolucion(); });
  });
}
/* ---- Pensamiento: análisis y evolución de los pensamientos registrados en Tareas diarias
   (el registro y el trabajo diario viven en Tareas diarias → Pensamientos; aquí solo se analiza
   y se visualiza, sin duplicar el almacenamiento — misma fuente de datos: state.icpThoughts). ---- */
function pensamientoHistRowHTML(t){
  return '<div class="list-item" style="flex-direction:column;align-items:stretch;gap:4px;cursor:default;">'+
    '<div class="row between" style="align-items:center;"><span style="font-size:11.5px;color:var(--muted);">'+fmtDateTimeShort(t.datetime)+'</span>'+
      '<span style="font-size:11.5px;color:var(--muted);">Intensidad '+t.intensity+'/10</span></div>'+
    '<p class="sensitive-text" style="margin:0;font-size:13.5px;">'+esc(t.text)+'</p>'+
    '<div class="row wrap" style="gap:8px;">'+
      '<span class="status-chip trabajando" style="flex:none;">'+esc(t.category)+'</span>'+
      (t.emotion? '<span class="status-chip si" style="flex:none;">'+esc(t.emotion)+'</span>' : '')+
    '</div>'+
    (t.reframe? '<p class="sub" style="margin:0;color:var(--teal);">↻ '+esc(t.reframe)+'</p>' : '')+
  '</div>';
}
function pensamientoAnalysisPrompt(){
  var list = state.icpThoughts.slice().sort(function(a,b){ return new Date(a.datetime||0)-new Date(b.datetime||0); });
  var reframed = list.filter(function(t){ return (t.reframe||"").trim(); }).length;
  var lines = ["Eres el asistente de autoconocimiento integrado en la app personal 'The Value' de este usuario. Tu única fuente de información son los pensamientos negativos reales que te entrego a continuación — nunca inventes pensamientos, categorías o patrones que no estén ahí.\n",
    "Analiza estos "+list.length+" pensamientos registrados ("+reframed+" ya reformulados) e identifica: pensamientos o preocupaciones recurrentes, categorías y emociones que predominan, patrones negativos que se repiten, señales de progreso o cambio positivo (especialmente en los pensamientos ya reformulados), y cómo ha evolucionado su forma de pensar a lo largo del tiempo. Fundamenta cada conclusión citando ejemplos concretos. Responde en español, en un tono cálido y claro, organizado en secciones cortas con un título en negrita (**Título**) por sección. Si no hay suficientes datos para alguna conclusión, dilo con honestidad en vez de inventar.\n",
    "Pensamientos registrados (de más antiguo a más reciente):"];
  list.forEach(function(t){
    lines.push("- "+(t.datetime||"").slice(0,10)+" · "+(t.category||"—")+" · "+(t.emotion||"—")+" · intensidad "+t.intensity+"/10: \""+(t.text||"")+"\""+(t.reframe?(" | Reformulado como: \""+t.reframe+"\""):""));
  });
  return lines.join("\n");
}
function pensamientoGenerateAnalysis(){
  if(state.pensamientoAnalisisBusy) return;
  if(!state.icpThoughts.length) return;
  state.pensamientoAnalisisBusy = true;
  renderEvolucion();
  if(!window.claude || !window.claude.use){ state.pensamientoAnalisisUnavailable=true; state.pensamientoAnalisisBusy=false; renderEvolucion(); return; }
  window.claude.use("sample").then(function(sample){
    if(!sample){ state.pensamientoAnalisisUnavailable=true; state.pensamientoAnalisisBusy=false; renderEvolucion(); return; }
    sample(pensamientoAnalysisPrompt(), {cache:false}).then(function(res){
      state.pensamientoAnalisis = { text:(res&&res.text)||"No obtuve una respuesta.", generatedAt: nowISO() };
      state.pensamientoAnalisisBusy = false;
      if(state.db) uDoc("config/pensamientoAnalisis").set(state.pensamientoAnalisis).catch(function(e){console.error(e);});
      renderEvolucion();
    }).catch(function(e){
      if(e && e.code==="not_granted") state.pensamientoAnalisisUnavailable = true;
      state.pensamientoAnalisisBusy = false;
      renderEvolucion();
    });
  }).catch(function(){ state.pensamientoAnalisisUnavailable=true; state.pensamientoAnalisisBusy=false; renderEvolucion(); });
}
function gamPensamientoHTML(){
  var f = state.icpThoughtFilter;
  var allCats = state.icpNegCategories;
  var filtered = icpFilteredThoughts();
  var total = state.icpThoughts.length;
  var reframedCount = state.icpThoughts.filter(function(t){ return (t.reframe||"").trim(); }).length;
  var reframedPct = total ? Math.round(reframedCount/total*100) : 0;
  var byCat = icpThoughtsByCategory(filtered);
  var catsSorted = Object.keys(byCat).sort(function(a,b){return byCat[b]-byCat[a];});
  var byEmo = icpThoughtsByEmotion(filtered);
  var emosSorted = Object.keys(byEmo).sort(function(a,b){return byEmo[b]-byEmo[a];});
  var topRepeated = icpTopRepeatedThoughts(filtered,6);
  var avgInt = icpAvgIntensity(filtered);
  var series30 = icpDailySeries(filtered,30);
  var maxSeries30 = Math.max.apply(null, series30.map(function(s){return s.count;}).concat([1]));
  var intSeries = series30.map(function(d){
    var dayThoughts = filtered.filter(function(t){return (t.datetime||"").slice(0,10)===d.date;});
    return dayThoughts.length ? icpAvgIntensity(dayThoughts) : 0;
  });
  var periodLabels = {all:"Todo el tiempo", week:"Última semana", month:"Último mes", "90":"Últimos 90 días"};

  var html = '<div class="card"><h2>Resumen</h2>'+
    icpStatRow("Pensamientos registrados", total)+
    icpStatRow("Reformulados (progreso positivo)", reframedCount+" · "+reframedPct+"%")+
    icpStatRow("Intensidad promedio", avgInt+"/10")+
  '</div>';

  html += '<div class="card"><h2>Patrones</h2><p class="sub">Pensamientos recurrentes y qué categorías y emociones predominan.</p>'+
    '<div class="row wrap config-fields" style="margin:10px 0;">'+
      configFieldHTML("Período", '<select id="gam-pt-filter-period">'+['all','week','month','90'].map(function(p){return '<option value="'+p+'" '+(f.period===p?'selected':'')+'>'+periodLabels[p]+'</option>';}).join('')+'</select>')+
      configFieldHTML("Categoría", '<select id="gam-pt-filter-cat"><option value="">Todas</option>'+allCats.map(function(c){return '<option value="'+esc(c)+'" '+(f.category===c?'selected':'')+'>'+esc(c)+'</option>';}).join('')+'</select>')+
    '</div>'+
    '<div class="section-title">Pensamientos más repetidos</div>'+
    (topRepeated.length ? '<div class="stack">'+topRepeated.map(function(t){
      return '<div class="row between" style="padding:6px 0;border-bottom:1px solid var(--border);"><span style="font-size:13px;flex:1;">'+esc(t.text)+'</span><span class="mono" style="font-size:12px;color:var(--muted);">×'+t.count+'</span></div>';
    }).join('')+'</div>' : '<p class="sub" style="text-align:center;">Todavía no hay pensamientos repetidos.</p>')+
    '<div class="section-title">Frecuencia por categoría</div>'+
    (catsSorted.length ? catsSorted.map(function(cat){
      var count=byCat[cat]; var pct=Math.round(count/filtered.length*100);
      return '<div style="margin-bottom:8px;"><div class="row between" style="margin-bottom:4px;"><span style="font-size:13px;">'+esc(cat)+'</span><span class="mono" style="font-size:12px;color:var(--muted);">'+count+' · '+pct+'%</span></div><div class="progress gold"><span style="width:'+pct+'%;"></span></div></div>';
    }).join('') : '<p class="sub" style="text-align:center;">Sin registros en este período.</p>')+
    '<div class="section-title">Emociones más frecuentes</div>'+
    (emosSorted.length ? emosSorted.map(function(e){
      var count=byEmo[e]; var pct=Math.round(count/filtered.length*100);
      return '<div style="margin-bottom:8px;"><div class="row between" style="margin-bottom:4px;"><span style="font-size:13px;">'+esc(e)+'</span><span class="mono" style="font-size:12px;color:var(--muted);">'+count+' · '+pct+'%</span></div><div class="progress"><span style="width:'+pct+'%;"></span></div></div>';
    }).join('') : '')+
  '</div>';

  html += '<div class="card"><h2>Evolución en el tiempo</h2><p class="sub">Frecuencia e intensidad de tus pensamientos en los últimos 30 días.</p>'+
    '<div class="section-title">Pensamientos registrados por día</div>'+
    barsSVG(series30.map(function(s){return s.count;}), maxSeries30)+
    '<div class="section-title">Intensidad promedio diaria</div>'+
    sparklineSVG(intSeries,0,10,'var(--danger)',280,40)+
  '</div>';

  html += '<div class="card"><h2>Análisis con IA</h2><p class="sub" style="margin:4px 0 12px;">Identifica pensamientos recurrentes, patrones positivos y negativos, y cómo ha evolucionado tu forma de pensar — basado únicamente en lo que has registrado.</p>'+
    (state.pensamientoAnalisisUnavailable ? '<p class="sub" style="color:var(--danger);">El análisis con IA no está disponible en esta vista por ahora.</p>' :
     (!total ? '<p class="sub" style="font-style:italic;">Registra al menos un pensamiento en Tareas diarias → Pensamientos para poder generar un análisis.</p>' :
      '<button type="button" class="btn primary" id="pt-analisis-gen" '+(state.pensamientoAnalisisBusy?'disabled':'')+'>'+iconSVG('sparkles',14)+'<span>'+(state.pensamientoAnalisisBusy?'Analizando…':(state.pensamientoAnalisis?'Volver a analizar':'Generar análisis'))+'</span></button>'))+
  '</div>';
  if(state.pensamientoAnalisis && state.pensamientoAnalisis.text){
    html += '<div class="card"><p class="sub" style="margin:0 0 8px;">Generado el '+esc(fmtDateLong(state.pensamientoAnalisis.generatedAt.slice(0,10)))+'.</p>'+analisisRenderReportText(state.pensamientoAnalisis.text)+'</div>';
  }

  html += '<div class="card"><h2>Historial de pensamientos</h2>'+
    (filtered.length ? '<div class="stack">'+filtered.slice(0,100).map(pensamientoHistRowHTML).join('')+'</div>' : '<p class="sub" style="text-align:center;">No hay pensamientos registrados en este período.</p>')+
  '</div>';
  return html;
}
function wireGamPensamiento(){
  var periodSel = $('#gam-pt-filter-period'); if(periodSel) periodSel.addEventListener('change', function(){ state.icpThoughtFilter.period=this.value; renderEvolucion(); });
  var catSel = $('#gam-pt-filter-cat'); if(catSel) catSel.addEventListener('change', function(){ state.icpThoughtFilter.category=this.value; renderEvolucion(); });
  var genBtn = $('#pt-analisis-gen'); if(genBtn) genBtn.addEventListener('click', pensamientoGenerateAnalysis);
}
/* ---- Evolución interior: todo lo que mide tu "antes y ahora" emocional/mental en una sola
   pestaña — Valores, Nivel de conciencia, Creencias, Gratitud, Abundancia, Perdón (snapshot actual
   + delta desde tu primera evaluación) y Pensamientos (motor existente, embebido tal cual). ---- */
function gamEvoInteriorSnapshotRowHTML(label, avgNow, delta, maxScale){
  maxScale = maxScale||10;
  var pct = avgNow!=null ? clamp(Math.round(avgNow/maxScale*100),0,100) : 0;
  var deltaHTML = delta==null ? '<span class="sub" style="font-size:11.5px;">sin historial suficiente</span>' :
    ('<span class="pill '+(delta>0?'done':'pending')+'" style="font-size:11px;">'+(delta>0?'+':'')+delta.toFixed(1)+' desde tu primera evaluación</span>');
  return '<div style="margin-bottom:12px;"><div class="row between" style="margin-bottom:4px;align-items:center;">'+
    '<span style="font-size:13px;font-weight:600;">'+esc(label)+'</span>'+
    '<span class="mono" style="font-size:12px;color:var(--muted);">'+(avgNow!=null?avgNow.toFixed(1):"—")+'/'+maxScale+'</span></div>'+
    '<div class="progress"><span style="width:'+pct+'%;"></span></div>'+
    '<div style="margin-top:4px;">'+deltaHTML+'</div>'+
  '</div>';
}
function gamEvolucionInteriorHTML(){
  var vsnap = latestValuesSnapshot();
  var vAvg = vsnap ? (VALUES.reduce(function(s,v){return s+(vsnap.ratings[v]||0);},0)/VALUES.length) : null;
  var vDelta = gamSnapshotAvgDelta(state.valuesHistory, VALUES);
  var psnap = latestPrinciplesSnapshot();
  var pAvg = psnap ? (PRINCIPLES.reduce(function(s,p){return s+(psnap.ratings[p.title]||0);},0)/PRINCIPLES.length) : null;
  var pDelta = gamSnapshotAvgDelta(state.principlesHistory, PRINCIPLES.map(function(p){return p.title;}));
  var cAvg = state.icpBeliefsList.length ? icpBeliefsAvgInteriorization() : null;
  var cDelta = gamCreenciasInteriorizacionDelta();
  var gStats = gratitudeStats(), aStats = affirmationStats(), perdonAvg = perdonOverallAvg();

  var html = '<div class="card"><h2>Tu antes y tu ahora</h2><p class="sub" style="margin:4px 0 14px;">Promedio actual de cada evaluación, comparado con tu primera vez que la hiciste — así ves evolución real, no solo actividad.</p>'+
    gamEvoInteriorSnapshotRowHTML("Valores", vAvg, vDelta, 10)+
    gamEvoInteriorSnapshotRowHTML("Nivel de conciencia", pAvg, pDelta, 10)+
    gamEvoInteriorSnapshotRowHTML("Interiorización de creencias", cAvg, cDelta, 10)+
    (perdonAvg!=null ? gamEvoInteriorSnapshotRowHTML("Nivel de perdón", parseFloat(perdonAvg), null, 10) : '')+
  '</div>';

  html += '<div class="card"><h2>Gratitud y abundancia</h2>'+
    icpStatRow("Gratitudes leídas hoy", gStats.readToday+"/"+gStats.total)+
    icpStatRow("Racha de gratitud", gStats.streak+" día(s)")+
    icpStatRow("Afirmaciones leídas hoy", aStats.readToday+"/"+aStats.total)+
    icpStatRow("Racha de abundancia", aStats.streak+" día(s)")+
    icpStatRow("Índice de mentalidad (combinado)", (mentalidadIndiceGlobal()||"—"))+
  '</div>';

  html += '<div class="card"><h2>'+iconSVG('bolt',16)+' Creencias</h2>'+
    icpStatRow("Meditaciones completadas", icpMeditationTotalCount())+
    icpStatRow("Tiempo total practicado", fmtHoursMinutes(icpMeditationTotalMinutes()/60))+
    icpStatRow("Creencias registradas", state.icpBeliefTransforms.length)+
    icpStatRow("Avance promedio", (state.icpBeliefTransforms.length ? (icpBeliefTransformAvgAvance()*10)+"%" : "—"))+
  '</div>';

  html += gamPensamientoHTML();
  return html;
}
function wireGamEvolucionInterior(){ wireGamPensamiento(); }
/* ---- Mi vida emocional: gráfica cronológica de "nivel de alegría/dolor" (-5..+5) tomada
   directamente de mapaVidaItems — nunca inventa puntos para experiencias sin ese dato. ---- */

function gamVidaEmocionalHTML(){
  var rango = state.gamVidaEmocionalRango || "todo";
  var all = state.mapaVidaItems.filter(function(it){ return it.nivelAlegriaDolor!=null && it.anio; });
  var thisYear = new Date().getFullYear();
  var items = all.filter(function(it){
    if(rango==="5y") return it.anio>=thisYear-5;
    if(rango==="1y") return it.anio>=thisYear-1;
    return true;
  }).slice().sort(function(a,b){
    if(a.anio!==b.anio) return a.anio-b.anio;
    return (a.createdAt||"").localeCompare(b.createdAt||"");
  });

  var filtros = [{id:"todo",label:"Toda la historia"},{id:"5y",label:"Últimos 5 años"},{id:"1y",label:"Último año"}];
  var filterRow = '<div class="community-order-row" style="margin-bottom:0;">'+filtros.map(function(f){
    return '<button type="button" class="community-order-btn'+(f.id===rango?' active':'')+'" data-ve-rango="'+f.id+'">'+esc(f.label)+'</button>';
  }).join('')+'</div>';

  var head = '<div class="card"><h2>Mi vida emocional</h2>'+
    '<p class="sub" style="margin:4px 0 12px;">Tu nivel de alegría y dolor en cada experiencia de tu Mapa de vida que tiene este dato, ordenadas por año — '+all.length+' registro'+(all.length===1?'':'s')+' en total.</p>'+
    filterRow+'</div>';

  if(!all.length){
    return head+'<div class="card community-empty-cta">'+iconSVG('heart',28)+'<p class="sub" style="margin-top:8px;">Todavía no has elegido un nivel de alegría/dolor en ninguna experiencia. Ve a Mapa de vida → Registrar y elige cómo te sentiste en alguna — ahí empezará esta gráfica.</p></div>';
  }
  if(!items.length){
    return head+'<div class="card community-empty-cta"><p class="sub" style="margin:0;">No hay registros en este período.</p></div>';
  }

  var chart = mapaVidaJoyChartSVG(items);
  var listCard = '<div class="card"><h2>Tus registros</h2>'+items.slice().reverse().map(function(it){
    var n = it.nivelAlegriaDolor;
    var sign = n<0?'neg':(n>0?'pos':'zero');
    return '<button type="button" class="list-item" data-ve-open="'+it.id+'" style="width:100%;text-align:left;cursor:pointer;background:none;border:none;border-bottom:1px solid var(--border);font-family:inherit;">'+
      '<span style="flex:1;min-width:0;"><b>'+esc(it.anio)+'</b> · '+esc(it.nombre||"Sin título")+'</span>'+
      '<span class="ve-pill ve-pill-'+sign+'">'+(n>0?'+':'')+n+'</span>'+
    '</button>';
  }).join('')+'</div>';

  return head + chart + listCard;
}
function wireGamVidaEmocional(){
  $all('[data-ve-rango]').forEach(function(btn){
    btn.addEventListener('click', function(){ state.gamVidaEmocionalRango = btn.getAttribute('data-ve-rango'); renderEvolucion(); });
  });
  $all('[data-ve-point],[data-ve-open]').forEach(function(el){
    el.addEventListener('click', function(){
      var id = el.getAttribute('data-ve-point') || el.getAttribute('data-ve-open');
      state.activeTab = "diario"; state.diarioSubtab = "mapaVida"; state.mapaVidaSubtab = "linea";
      state.mapaVidaLineaFiltro = "todo"; state.mapaVidaOpenItemId = id;
      renderAll();
    });
  });
}
/* ---- Emociones: control y recuento de lo registrado en Tareas diarias → Emociones (positivas vs.
   negativas y cuáles se repiten más) — distinto de "Mi vida emocional", que mide alegría/dolor por
   experiencia del Mapa de vida. Solo lectura: el registro y la edición viven en Tareas diarias. ---- */
function gamEmocionesHTML(){
  var list = state.emotions.slice().sort(function(a,b){ return (b.datetime||"").localeCompare(a.datetime||""); });
  if(!list.length){
    return '<div class="card"><h2>Emociones</h2><p class="sub" style="margin:4px 0 0;">Control y recuento de las emociones que registras en Tareas diarias → Emociones.</p></div>'+
      '<div class="card community-empty-cta">'+iconSVG('activity',28)+'<p class="sub" style="margin-top:8px;">Todavía no registras emociones. Ve a Tareas diarias → Emociones para empezar.</p></div>';
  }
  var positivas = list.filter(function(e){ return e.tipo==="positiva"; }).length;
  var negativas = list.filter(function(e){ return e.tipo==="negativa"; }).length;
  var pctPos = Math.round(positivas/list.length*100);
  var pctNeg = Math.round(negativas/list.length*100);
  var byEmo = emotionsByLabel(list);
  var sorted = Object.keys(byEmo).sort(function(a,b){return byEmo[b]-byEmo[a];});

  var html = '<div class="card"><h2>Emociones</h2><p class="sub" style="margin:4px 0 14px;">Control y recuento de las emociones que registras en Tareas diarias → Emociones — '+list.length+' registro'+(list.length===1?'':'s')+' en total.</p>'+
    '<div class="row wrap" style="gap:18px;">'+
      '<div><div class="mono" style="font-size:22px;font-weight:700;">'+list.length+'</div><div class="sub" style="margin:0;">Registradas en total</div></div>'+
      '<div><div class="mono" style="font-size:22px;font-weight:700;color:var(--accent);">'+positivas+'</div><div class="sub" style="margin:0;">Positivas</div></div>'+
      '<div><div class="mono" style="font-size:22px;font-weight:700;color:var(--gold);">'+negativas+'</div><div class="sub" style="margin:0;">Negativas</div></div>'+
    '</div>'+
  '</div>';

  html += '<div class="card"><h2>Positivas vs. negativas</h2>'+
    '<div class="row between" style="margin-bottom:4px;"><span style="font-size:13px;">Positivas</span><span class="mono" style="font-size:12px;color:var(--muted);">'+positivas+' · '+pctPos+'%</span></div><div class="progress"><span style="width:'+pctPos+'%;"></span></div>'+
    '<div class="row between" style="margin:12px 0 4px;"><span style="font-size:13px;">Negativas</span><span class="mono" style="font-size:12px;color:var(--muted);">'+negativas+' · '+pctNeg+'%</span></div><div class="progress gold"><span style="width:'+pctNeg+'%;"></span></div>'+
  '</div>';

  html += '<div class="card"><h2>Emociones más frecuentes</h2>'+
    sorted.slice(0,8).map(function(k){
      var count=byEmo[k]; var pct=Math.round(count/list.length*100);
      return '<div style="margin-bottom:8px;"><div class="row between" style="margin-bottom:4px;"><span style="font-size:13px;">'+esc(k)+'</span><span class="mono" style="font-size:12px;color:var(--muted);">'+count+' · '+pct+'%</span></div><div class="progress"><span style="width:'+pct+'%;"></span></div></div>';
    }).join('')+
  '</div>';

  html += '<div class="card"><h2>Historial</h2><div class="stack">'+list.map(function(e){
    var chipClass = e.tipo==="negativa" ? "trabajando" : (e.tipo==="positiva" ? "logrado" : "si");
    return '<div class="list-item" style="flex-direction:column;align-items:stretch;gap:4px;cursor:default;">'+
      '<div class="row between" style="align-items:center;"><span style="font-size:11.5px;color:var(--muted);">'+fmtDateLong((e.datetime||"").slice(0,10))+'</span><span class="mono" style="font-size:12px;">'+(e.intensidad!=null?e.intensidad:'—')+'/10</span></div>'+
      (e.situacion?'<p class="sub" style="margin:0;">'+esc(e.situacion)+'</p>':'')+
      (e.emocion?'<div class="row wrap" style="gap:8px;"><span class="status-chip '+chipClass+'" style="flex:none;">'+esc(e.emocion)+'</span></div>':'')+
    '</div>';
  }).join('')+'</div></div>';

  return html;
}
/* ---- Propósito y dirección: % de claridad por categoría (Experiencias/Crecimiento/Contribución)
   más la coherencia entre ese propósito y las primeras acciones del Camino (niveles 1-3, que
   piden justamente definir cada una de esas tres categorías). ---- */
function gamPropositoDireccionHTML(){
  var pct = purposeOverallPct();
  var coherenciaMap = {experiencias:1, crecimiento:2, ayudar_mundo:3};
  var html = '<div class="card"><h2>Claridad de propósito por categoría</h2><p class="sub" style="margin:4px 0 14px;">Qué tan definido y en marcha tienes cada área — se calcula con tus propios ítems de ICP → Propósito.</p>'+
    PURPOSE_CATS.map(function(c){
      var v = pct[c.id]||0;
      return '<div style="margin-bottom:12px;"><div class="row between" style="margin-bottom:4px;"><span style="font-size:13px;font-weight:600;">'+esc(c.label)+'</span><span class="mono" style="font-size:12px;color:var(--muted);">'+v+'%</span></div><div class="progress gold"><span style="width:'+v+'%;"></span></div></div>';
    }).join('')+
  '</div>';

  html += '<div class="card"><h2>Coherencia propósito → acciones</h2><p class="sub" style="margin:4px 0 12px;">Las 3 primeras misiones de la Ruta de maestría te piden definir exactamente estas 3 categorías — si ya las completaste ahí, tu propósito no es solo una idea, ya se tradujo en una acción concreta.</p>'+
    PURPOSE_CATS.map(function(c){
      var n = coherenciaMap[c.id];
      var done = caminoIsCompleted(n);
      return '<div class="row between" style="padding:6px 0;border-bottom:1px solid var(--border);"><span style="font-size:13px;">'+esc(c.label)+' · Misión '+n+'</span><span class="pill '+(done?'done':'pending')+'">'+(done?'Completado':'Pendiente')+'</span></div>';
    }).join('')+
  '</div>';
  return html;
}
