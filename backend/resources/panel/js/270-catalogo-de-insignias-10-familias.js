/* ---- Catálogo de insignias: 10 familias × 4 rarezas + 12 insignias secretas ---- */
var GAM_UNIT_ONE = {"retos completados":"reto completado", "puntos de mejora promedio desde tu primera evaluación":"punto de mejora promedio desde tu primera evaluación"};
function gamTierBadges(famId, famLabel, icon, category, metricKey, thresholds, unitLabel){
  var tierNames=["Bronce","Plata","Oro","Platino"], tierClass=["bronce","plata","oro","platino"];
  return thresholds.map(function(th,i){
    return {
      id: famId+"_"+tierClass[i], label: famLabel+" · "+tierNames[i],
      fam: famLabel, metric: metricKey, goal: th,
      desc: metricKey==="level_" ? "Llega al nivel "+th+"." : "Alcanza "+th+" "+(th===1 && GAM_UNIT_ONE[unitLabel] ? GAM_UNIT_ONE[unitLabel] : unitLabel)+".",
      icon: icon, category: category, rarity: tierClass[i], secret:false,
      cond: function(s){ return s[metricKey] >= th; }
    };
  });
}
var GAM_BADGE_CATALOG = [].concat(
  gamTierBadges("constancia","Constancia","flame","Constancia","streakDailyBest",[7,30,100,300],"días de racha diaria"),
  gamTierBadges("entrenamiento","Cuerpo en acción","dumbbell","Físicas","entrenamientosCount",[5,25,100,300],"sesiones de entrenamiento"),
  gamTierBadges("alimentacion","Nutrición consciente","leaf","Físicas","diasNutricionSana",[7,30,90,200],"días de alimentación sana"),
  gamTierBadges("abundancia","Mentalidad de abundancia","sparkles","Constancia","diasAbundancia",[10,50,150,300],"días leyendo afirmaciones"),
  gamTierBadges("gratitud","Corazón agradecido","heart","Constancia","diasGratitud",[10,50,150,300],"días practicando gratitud"),
  gamTierBadges("creencias","Mente reprogramada","bolt","Constancia","diasCreencias",[10,50,150,300],"días repasando creencias"),
  gamTierBadges("talleres","Formación continua","book","Aprendizaje","talleresHoras",[5,25,75,150],"horas de talleres"),
  gamTierBadges("reflexion","Observador interior","brain","Aprendizaje","pensamientosCount",[10,50,150,300],"pensamientos registrados"),
  gamTierBadges("retos","Superador de retos","flag","Disciplina","retosCompletadosTotal",[1,10,30,100],"retos completados"),
  gamTierBadges("nivel","Ascenso","trophy","Disciplina","level_",[5,10,20,31],"nivel alcanzado"),
  gamTierBadges("emociones","Inteligencia emocional","activity","Constancia","emocionesCount",[10,50,150,300],"emociones registradas"),
  gamTierBadges("perdon","Liberación","leaf","Constancia","perdonCount",[5,20,60,150],"registros de perdón"),
  gamTierBadges("visualizacion","Visionario/a","image","Constancia","diasVisualizacion",[10,50,150,300],"días practicando visualización"),
  gamTierBadges("capacidades","Constructor/a de capacidades","bolt","Aprendizaje","capacidadesCount",[3,10,25,50],"capacidades evaluadas"),
  gamTierBadges("sueno","Buen descanso","moon","Físicas","diasSueno",[7,30,90,200],"noches de sueño registradas"),
  gamTierBadges("transformacion","Transformación real","sparkles","Transformación","transformacionDelta",[1,2,3,4],"puntos de mejora promedio desde tu primera evaluación")
);
var GAM_SECRET_BADGES = [
  {id:"madrugador", label:"Madrugador/a", desc:"Registraste una actividad antes de las 6:00 de la mañana.", icon:"sparkles", category:"Especiales", rarity:"oro", secret:true, cond:function(s){return s.madrugador;}},
  {id:"nocturno", label:"Ave nocturna", desc:"Registraste una actividad después de las 23:00.", icon:"sparkles", category:"Especiales", rarity:"oro", secret:true, cond:function(s){return s.nocturno;}},
  {id:"dia_perfecto", label:"Día perfecto", desc:"En un mismo día completaste actividad en 4 o más categorías distintas.", icon:"trophy", category:"Especiales", rarity:"platino", secret:true, cond:function(s){return s.diaPerfectoMax>=4;}},
  {id:"resiliente", label:"Resiliente", desc:"Tu racha se rompió y la volviste a llevar a 7 días o más.", icon:"flame", category:"Especiales", rarity:"platino", secret:true, cond:function(s){return s.recoveredFromBreak;}},
  {id:"explorador_completo", label:"Explorador/a completo/a", desc:"Probaste retos personales de las 16 categorías.", icon:"compass", category:"Especiales", rarity:"platino", secret:true, cond:function(s){return s.categoriasRetosProbadas>=16;}},
  {id:"coleccionista", label:"Coleccionista", desc:"Desbloqueaste 10 insignias.", icon:"trophy", category:"Especiales", rarity:"oro", secret:true, cond:function(s){return s.badgesUnlockedCount>=10;}},
  {id:"centenario", label:"Centenario/a", desc:"Llegaste al día 100 de The Value.", icon:"flag", category:"Especiales", rarity:"plata", secret:true, cond:function(s){return s.diaDelReto>=100;}},
  {id:"dia_300", label:"Día 300", desc:"Llegaste al último día de The Value.", icon:"trophy", category:"Especiales", rarity:"platino", secret:true, cond:function(s){return s.diaDelReto>=300;}},
  {id:"mente_abierta", label:"Mente abierta", desc:"Agregaste 5 o más creencias propias al catálogo.", icon:"bolt", category:"Especiales", rarity:"plata", secret:true, cond:function(s){return s.nuevasCreencias>=5;}},
  {id:"proposito_vivo", label:"Propósito vivo", desc:"Marcaste 5 o más logros de propósito como alcanzados.", icon:"flag", category:"Propósito y contribución", rarity:"plata", secret:true, cond:function(s){return s.propositoLogrado>=5;}},
  {id:"comunidad_activa", label:"Alma comunitaria", desc:"Te uniste a 3 o más grupos de la Comunidad.", icon:"users", category:"Propósito y contribución", rarity:"bronce", secret:true, cond:function(s){return s.gruposUnidos>=3;}},
  {id:"reflexion_300", label:"300 reflexiones", desc:"Registraste 300 o más pensamientos y reencuadres en ICP.", icon:"brain", category:"Especiales", rarity:"platino", secret:true, cond:function(s){return s.pensamientosCount>=300;}}
];
GAM_BADGE_CATALOG = GAM_BADGE_CATALOG.concat(GAM_SECRET_BADGES);
/* EXP (2026-11): insignias nuevas y las 8 categorías (Mentalidad, Autoconocimiento, Cuerpo, Aprendizaje,
   Disciplina, Retos, Comunidad, Propósito). Las ya ganadas se conservan con su mismo id. */
GAM_BADGE_CATALOG = GAM_BADGE_CATALOG.concat(
  gamTierBadges("dia_completo","Día completo","sparkles","Disciplina","diasCompletos",[1,10,50,150],"días completos"),
  gamTierBadges("meditacion","Mente en calma","meditate","Mentalidad","meditacionesCount",[10,50,150,400],"meditaciones completadas"),
  gamTierBadges("mapa_completo","Mapa completo","brain","Autoconocimiento","testsIniciales",[3,6,9,11],"programas ICP con test inicial"),
  gamTierBadges("mi_historia","Mi historia","globe","Autoconocimiento","mapaMomentos",[10,50,150,300],"momentos en tu Mapa de vida"),
  gamTierBadges("lector","Lector/a constante","book","Aprendizaje","leccionesCount",[10,50,100,132],"lecciones leídas"),
  gamTierBadges("aplicado","Aprendizaje aplicado","edit","Aprendizaje","ejerciciosCount",[10,40,80,132],"ejercicios aplicados"),
  gamTierBadges("programa","Programa superado","trophy","Aprendizaje","programasCount",[1,3,6,11],"programas ICP superados"),
  gamTierBadges("reto_largo","Reto largo","flag","Retos","retosMensuales",[1,3,6,12],"retos mensuales"),
  gamTierBadges("apoyo","Apoyo constante","message","Comunidad","comentariosApoyo",[10,50,150,400],"comentarios de apoyo"),
  gamTierBadges("juntos","Juntos","users","Comunidad","retosColectivos",[1,3,10,25],"retos colectivos"),
  gamTierBadges("proposito_vivo2","Propósito en acción","flag","Propósito","logrosProposito",[1,15,30,50],"logros de propósito"),
  gamTierBadges("ruta","Ruta de maestría","compass","Propósito","rutaEtapas",[1,3,4,5],"etapas de la Ruta de maestría"),
  [{id:"primera_evaluacion", label:"Primera evaluación", desc:"Hiciste tu primer test inicial en ICP.", icon:"brain", category:"Autoconocimiento", rarity:"bronce", secret:false, metric:"testsIniciales", goal:1, cond:function(s){ return s.testsIniciales>=1; }},
   {id:"primera_contribucion", label:"Primera contribución", desc:"Un recuerdo que aportaste entró en el Mapa de vida de otra persona.", icon:"globe", category:"Comunidad", rarity:"plata", secret:false, metric:"aportesMapa", goal:1, cond:function(s){ return s.aportesMapa>=1; }},
   {id:"transformacion_fisica", label:"Primera transformación física", desc:"Dos registros de medidas con 8 semanas o más de diferencia.", icon:"ruler", category:"Cuerpo", rarity:"plata", secret:false, metric:"transformacionFisica", goal:1, cond:function(s){ return s.transformacionFisica>=1; }}]
);
var GAM_BADGE_CAT_MAP = {constancia:"Disciplina", resiliente:"Disciplina", entrenamiento:"Cuerpo", alimentacion:"Cuerpo", sueno:"Cuerpo",
  abundancia:"Mentalidad", gratitud:"Mentalidad", creencias:"Mentalidad", reflexion:"Mentalidad", emociones:"Mentalidad", perdon:"Mentalidad", visualizacion:"Mentalidad",
  talleres:"Aprendizaje", capacidades:"Autoconocimiento", transformacion:"Autoconocimiento", retos:"Retos", nivel:"Disciplina",
  explorador_completo:"Retos", dia_300:"Retos", comunidad_activa:"Comunidad", proposito_vivo:"Propósito", mente_abierta:"Mentalidad",
  reflexion_300:"Mentalidad", madrugador:"Disciplina", nocturno:"Disciplina", dia_perfecto:"Disciplina", coleccionista:"Disciplina", centenario:"Disciplina"};
GAM_BADGE_CATALOG.forEach(function(b){ var fam = String(b.id).replace(/_(bronce|plata|oro|platino)$/,""); if(GAM_BADGE_CAT_MAP[fam]) b.category = GAM_BADGE_CAT_MAP[fam]; });
GAM_BADGE_CATALOG.forEach(function(b){ if(b.id==="proposito_vivo") b.secret = false; });
function gamBadgeCatalogFull(){
  var extra = (state.gamConfig && Array.isArray(state.gamConfig.extraBadges)) ? state.gamConfig.extraBadges : [];
  return GAM_BADGE_CATALOG.concat(extra.map(function(b){ return Object.assign({manual:true}, b, {cond:function(){return false;}}); }));
}
function gamCheckBadges(){
  var p = state.gamProfile; if(!p) return [];
  var stats = gamStatsSnapshot();
  var have = {}; (p.badges||[]).forEach(function(b){have[b.id]=true;});
  var unlocked = [];
  gamBadgeCatalogFull().forEach(function(b){
    if(have[b.id] || b.manual) return;
    try{ if(b.cond(stats)){ have[b.id]=true; unlocked.push(b); } }catch(e){}
  });
  if(unlocked.length) p.badges = (p.badges||[]).concat(unlocked.map(function(b){return {id:b.id, unlockedAt:nowISO()};}));
  return unlocked;
}
function gamAdminGrantBadge(badgeId){
  if(!state.me.isOwner || !state.gamProfile) return;
  var have = (state.gamProfile.badges||[]).some(function(b){return b.id===badgeId;});
  if(have) return;
  state.gamProfile.badges = (state.gamProfile.badges||[]).concat([{id:badgeId, unlockedAt:nowISO()}]);
  gamProfilePersist();
  renderAll();
}

/* ====================================================================
   EXP — sistema de experiencia (David, 2026-11-22).
   Un solo libro de transacciones (gamificationXp, documentos v:2). Con servidor (Hostinger) el EXP lo
   concede api/?r=exp/award, que aplica el catálogo, el tope del periodo y el techo semanal de la
   dimensión; la persona no puede escribir ese libro. Sin servidor (modo local) la app aplica las mismas
   reglas. El catálogo es el mismo archivo que lee el servidor (api/lib/exp_catalog.json).
   ==================================================================== */
var EXP_DIMS = [
  {id:"tareas",    label:"Tareas diarias",           icon:"calendar", color:"#A98BE0"},
  {id:"icp",       label:"ICP y autoconocimiento",   icon:"brain",    color:"#C97CC0"},
  {id:"cuerpo",    label:"Tu cuerpo",                icon:"dumbbell", color:"#E57B30"},
  {id:"lecciones", label:"Lecciones y talleres",     icon:"book",     color:"#5B8DEF"},
  {id:"retos",     label:"Retos",                    icon:"flag",     color:"#E0566F"},
  {id:"comunidad", label:"Comunidad y contribución", icon:"users",    color:"#2FA37A"},
  {id:"evolucion", label:"Evolución y objetivos",    icon:"target",   color:"#C9A227"}
];
var EXP_STAGES = {
  despertar:{label:"Despertar", color:"#A98BE0", from:1, to:6},
  construccion:{label:"Construcción", color:"#F7B27A", from:7, to:12},
  dominio:{label:"Dominio", color:"#EFA7B6", from:13, to:18},
  expansion:{label:"Expansión", color:"#C97CC0", from:19, to:24},
  contribucion:{label:"Contribución", color:"#C9A227", from:25, to:31}
};
var EXP_DIM_PHRASES = {
  tareas:"Cada práctica diaria suma a tu mejor versión.", icp:"Conocerte es la base de tu evolución.",
  cuerpo:"Tu cuerpo agradece la constancia.", lecciones:"Lo que aplicas se queda contigo.",
  retos:"Superarte también es un hábito.", comunidad:"Lo que aportas a otros también te hace crecer.",
  evolucion:"Tu evolución se ve en el tiempo."
};
function expDim(id){ return EXP_DIMS.filter(function(d){ return d.id===id; })[0] || {id:id, label:id, icon:"sparkles", color:"#999"}; }
function expIsoWeek(d){
  var t = new Date(d+"T12:00:00Z"); if(isNaN(t)) t = new Date();
  var wd = (t.getUTCDay()+6)%7; t.setUTCDate(t.getUTCDate()-wd+3);
  var y = t.getUTCFullYear(), f = new Date(Date.UTC(y,0,4));
  var w = 1 + Math.round(((t-f)/864e5 - 3 + ((f.getUTCDay()+6)%7))/7);
  return y+"-W"+(w<10?"0":"")+w;
}
function expPeriodKey(period, d){ return period==="day" ? d : period==="week" ? expIsoWeek(d) : period==="month" ? d.slice(0,7) : "once"; }
function expCleanRef(s){ return String(s==null?"":s).replace(/[^A-Za-z0-9_-]/g,"").slice(0,60); }
function expDocId(k){ return String(k).replace(/[^A-Za-z0-9_:-]/g,"_").slice(0,150); }
function expAction(a){ return EXP_CATALOG.actions[a] || null; }
function expAmountFor(action, a, ref){
  if(a.byRef) return +(a.byRef[ref]||0);
  var o = state.gamConfig && state.gamConfig.expValues;
  if(o && typeof o[action]==="number") return Math.max(0, Math.min(5000, Math.round(o[action])));
  return a.exp;
}
function expEntries(){ return (state.gamXpHistory||[]).filter(function(x){ return x && x.v===2; }); }
function expValid(x){ return x.status!=="review" && x.status!=="void"; }
function expTotal(){ return expEntries().reduce(function(s,x){ return s + (expValid(x) ? (+x.amount||0) : 0); }, 0); }
function expByDim(filterFn){
  var out = {}; EXP_DIMS.forEach(function(d){ out[d.id]=0; });
  expEntries().forEach(function(x){ if(expValid(x) && out[x.dim]!=null && (!filterFn || filterFn(x))) out[x.dim] += (+x.amount||0); });
  return out;
}
function expSumWhere(fn){ return expEntries().reduce(function(s,x){ return s + (expValid(x) && fn(x) ? (+x.amount||0) : 0); }, 0); }
function expToday(){ var t = todayISO(); return expSumWhere(function(x){ return x.action!=="migracion" && x.date===t; }); }
function expThisWeek(){ var w = expIsoWeek(todayISO()); return expSumWhere(function(x){ return x.action!=="migracion" && x.week===w; }); }
function expWeekCapUse(dim, week){ return expEntries().reduce(function(s,x){ return s + (x.dim===dim && x.week===week && x.capped && x.status!=="void" ? (+x.amount||0) : 0); }, 0); }
function expLevelFloor(){
  var m = expEntries().filter(function(x){ return x.action==="migracion"; })[0];
  return m && m.levelFloor ? Math.max(1, Math.min(31, +m.levelFloor)) : 1;
}
function expHasKey(k){ return !!(state.gamAwardedKeys[k] || state.expInflight[k]); }

/* Concede EXP por una acción del catálogo. Devuelve true si se ha enviado (no si se han concedido). */
function expAward(action, ref, dateISO, label, icon){
  if(!myUid() || !state.gamProfile || !state.gamXpHistoryLoaded) return false;
  var a = expAction(action); if(!a) return false;
  ref = expCleanRef(ref);
  var date = /^\d{4}-\d{2}-\d{2}$/.test(dateISO||"") ? dateISO : todayISO();
  var pkey = expPeriodKey(a.period, date);
  var k = action+":"+pkey+(ref ? ":"+ref : "");
  if(expHasKey(k)) return false;
  if(state.expBudget!=null){ if(state.expBudget<=0){ state.expBudgetHit = true; return false; } }
  if(a.period!=="once"){
    var n = expEntries().filter(function(x){ return x.action===action && expPeriodKey(a.period, x.date||"")===pkey; }).length;
    if(n >= (a.max||1)) return false;
  }
  if(state.expBudget!=null) state.expBudget--;
  if(TV_API.active){
    state.expInflight[k] = true;
    tvApiFetch("exp/award", {body:{action:action, ref:ref, date:date, label:label||""}}).then(function(res){
      delete state.expInflight[k];
      state.gamAwardedKeys[k] = true;
      if(res && res.entry) expAfterEntry(Object.assign({id:res.docId}, res.entry), icon);
    }, function(err){
      delete state.expInflight[k];
      if(err && err.status===400) state.gamAwardedKeys[k] = true;   // acción rechazada: no reintentar
    });
    return true;
  }
  /* Modo local: mismas reglas que el servidor. */
  var capped = (a.capped!=null) ? !!a.capped : (a.period!=="once");
  var week = expIsoWeek(date), exp = expAmountFor(action, a, ref), reason = "";
  if(capped){
    var left = Math.max(0, (EXP_CATALOG.caps[a.dim]||0) - expWeekCapUse(a.dim, week));
    if(exp > left){ exp = left; reason = "weekly_cap"; }
  }
  var entry = {v:2, source:k, action:action, dim:a.dim, amount:exp, label:String(label||a.label).slice(0,140), at:nowISO(),
               date:date, week:week, status:"valid", capped:capped};
  if(reason) entry.reason = reason;
  var id = expDocId(k);
  state.gamAwardedKeys[k] = true;
  if(state.db) uColl("gamificationXp").doc(id).set(entry).catch(function(e){ console.error("gamificationXp write failed", e); });
  expAfterEntry(Object.assign({id:id}, entry), icon);
  return true;
}
function expAfterEntry(entry, icon){
  if((state.gamXpHistory||[]).some(function(x){ return x.id===entry.id; })) return;
  state.gamXpHistory = (state.gamXpHistory||[]).concat([entry]);
  if(entry.source) state.gamAwardedKeys[entry.source] = true;
  var p = state.gamProfile; if(!p) return;
  var prevLevel = gamLevelInfo(p.xp).level;
  p.xp = expTotal();
  var li = gamLevelInfo(p.xp);
  p.level = li.level; p.expV2 = true;
  var hr = new Date().getHours();
  if(entry.action!=="migracion"){ if(hr<6) p.madrugador = true; if(hr>=23) p.nocturno = true; }
  gamRecalcStreaks();
  var newly = gamCheckBadges();
  gamProfilePersist();
  gamSyncPublicProfile();
  if(entry.action!=="migracion" && entry.amount>0 && expValid(entry)) expShowPill(entry, li);
  if(li.level>prevLevel && entry.action!=="migracion"){
    state.gamLevelUpPending = {level:li.level, name:li.name};
    gamNotifySelf("level_up", "¡Subiste a nivel "+li.level+": "+li.name+"!", "trophy", "level_"+li.level);
    expShowLevelUp(li);
  }
  newly.forEach(function(b){ gamNotifySelf("badge", "Nueva insignia desbloqueada: "+b.label, b.icon||"trophy", b.id); });
  expDayCompleteCheck(entry);
  if(state.activeTab==="evolucion") expRenderSoon();
}
var expRenderTimer = null;
function expRenderSoon(){ clearTimeout(expRenderTimer); expRenderTimer = setTimeout(function(){ if(state.activeTab==="evolucion") renderAll(); }, 400); }

/* Saldo inicial: el XP del sistema anterior entra al libro una vez y el nivel que tenía queda como suelo. */
function expEnsureMigration(){
  if(state.expMigrationAsked || !state.gamProfile || !state.gamXpHistoryLoaded || !myUid()) return;
  if(expEntries().some(function(x){ return x.action==="migracion"; })){ state.expMigrationAsked = true; return; }
  state.expMigrationAsked = true;
  var p = state.gamProfile;
  if(TV_API.active){
    tvApiFetch("exp/me").then(function(res){ if(res && res.migration) expAfterEntry(Object.assign({id:"migracion"}, res.migration)); }, function(){ state.expMigrationAsked = false; });
    return;
  }
  var entry = {v:2, source:"migracion", action:"migracion", dim:"migracion", amount:Math.max(0, p.legacyXp||0), label:"Saldo inicial (sistema anterior)",
               at:nowISO(), date:todayISO(), week:expIsoWeek(todayISO()), status:"valid", capped:false, levelFloor:Math.max(1, Math.min(31, p.legacyLevel||1))};
  state.gamAwardedKeys.migracion = true;
  if(state.db) uColl("gamificationXp").doc("migracion").set(entry).catch(function(e){ console.error(e); });
  expAfterEntry(Object.assign({id:"migracion"}, entry));
}

/* Día completo: 4 secciones distintas de Tareas diarias el mismo día. */
var EXP_DAY_ACTIONS = {practica:1, pensamiento:1, emocion:1, perdon_registro:1, mapavida_momento:1, capacidad_eval:1, meditacion:1, diario_entrada:1};
function expDayCompleteCheck(entry){
  if(!entry || !EXP_DAY_ACTIONS[entry.action] || !entry.date) return;
  var seen = {};
  expEntries().forEach(function(x){
    if(x.date!==entry.date || !EXP_DAY_ACTIONS[x.action]) return;
    var parts = String(x.source||"").split(":");
    seen[x.action==="practica" ? "practica_"+(parts[2]||"") : x.action] = true;
  });
  if(Object.keys(seen).length>=4) expAward("dia_completo", "", entry.date, "Día completo: 4 prácticas distintas");
}

/* Compatibilidad: las llamadas antiguas gamAward("<clave>", …) se traducen a una acción del catálogo. */
function gamAward(key, amount, label, icon){
  var m, today = todayISO(), s = String(key||"");
  function byId(list, id){ return (list||[]).filter(function(x){ return x.id===id; })[0]; }
  if((m = /^entrenamiento_(.+)$/.exec(s))){
    var ses = byId(state.fisicoEntrenamientos, m[1]), d = (ses && ses.date) || today;
    var had = expEntries().some(function(x){ return x.action==="entreno" && x.date===d; }) || Object.keys(state.expInflight).some(function(k){ return k.indexOf("entreno:"+d)===0; });
    var r = expAward(had ? "entreno_extra" : "entreno", m[1], d, label, icon);
    expWeekActiveCheck(d);
    return r;
  }
  if((m = /^registro_medidas_(.+)$/.exec(s))){ var md = byId(state.fisicoMedidas, m[1]); return expAward("medidas", m[1], (md && md.date) || today, label, icon); }
  if((m = /^leccion_(.+)$/.exec(s))) return expAward("icp_leccion", m[1], today, label, icon);
  if(/^registro_valores_/.test(s)) return expAward("practica", "valores", today, "Valores evaluados", icon);
  if((m = /^meditacion_(.+)$/.exec(s))) return expAward("taller_sesion", m[1], today, label, icon);
  if((m = /^registro_pensamiento_(.+)$/.exec(s))) return expAward("pensamiento", m[1], today, label, icon);
  if((m = /^registro_mapavida_(.+)$/.exec(s))) return expAward("mapavida_momento", m[1], today, label, icon);
  if((m = /^registro_capacidad_(.+)$/.exec(s))) return expAward("capacidad_eval", m[1], today, label, icon);
  if((m = /^registro_emocion_(.+)$/.exec(s))) return expAward("emocion", m[1], today, label, icon);
  if((m = /^registro_perdon_(.+)$/.exec(s))) return expAward("perdon_registro", m[1], today, label, icon);
  if((m = /^registro_visualizacion_(.+)$/.exec(s))) return expAward("practica", "visualizacion", m[1], "Visualización del día", icon);
  if((m = /^retocom_(.+?)_[^_]+$/.exec(s))) return expAward("reto_colectivo", m[1], today, label, icon);
  if((m = /^racha_(\d+)dias$/.exec(s))) return expAward("racha", m[1], today, "Racha de "+m[1]+" días", "flame");
  if((m = /^camino_nivel_(\d+)$/.exec(s))) return expAward("ruta_mision", m[1], today, label, icon);
  if((m = /^camino_etapa_(.+)$/.exec(s))) return expAward("ruta_etapa", m[1], today, label, icon);
  if(s==="camino_31") return expAward("ruta_completa", "", today, label, icon);
  if((m = /^reto_(.+)$/.exec(s))){
    var c = byId(state.gamChallenges, m[1]);
    var act = !c ? "reto_diario" : c.catalogId==="reto_300" ? "reto_300" : c.custom ? "reto_personal" :
      c.modality==="semanal" ? "reto_semanal" : c.modality==="mensual" ? "reto_mensual" : "reto_diario";
    return expAward(act, act==="reto_personal" ? "" : m[1], today, label, icon);
  }
  if((m = /^registro_alimentacion_(.+)$/.exec(s))) return expAward("alimentacion", "", m[1], label, icon);
  if((m = /^dieta_(.+)$/.exec(s))) return expAward("dieta_cumplida", "", m[1], label, icon);
  return false;
}
/* Semana activa: 3 entrenamientos en la misma semana. */
function expWeekActiveCheck(d){
  var w = expIsoWeek(d);
  var n = (state.fisicoEntrenamientos||[]).filter(function(s){ return s.date && expIsoWeek(s.date)===w; }).length;
  if(n>=3) expAward("semana_activa", "", d, "Semana activa: 3 entrenamientos");
}

/* ---- Recompensa visible: píldora de EXP y pantalla de subida de nivel ---- */
var expPillQueue = {timer:null, total:0, label:"", dim:null, el:null};
function expShowPill(entry, li){
  if(typeof document==="undefined") return;
  var q = expPillQueue;
  q.total += (+entry.amount||0);
  q.label = q.total===(+entry.amount||0) ? (entry.label||"") : "Varias actividades";
  q.dim = entry.dim;
  var el = q.el;
  if(!el || !el.parentNode){
    el = document.createElement("div"); el.className = "exp-pill"; el.setAttribute("role","status"); el.setAttribute("aria-live","polite");
    document.body.appendChild(el); q.el = el;
    requestAnimationFrame(function(){ el.classList.add("in"); });
  }
  var d = expDim(q.dim);
  el.style.setProperty("--exp-c", d.color);
  el.innerHTML = '<span class="exp-pill-ic">'+iconSVG(d.icon,16)+'</span>'+
    '<span class="exp-pill-txt"><span><b>+<span class="exp-pill-n">'+q.total+'</span> EXP</b> · '+esc(q.label)+'</span>'+
    '<small>'+esc(EXP_DIM_PHRASES[q.dim]||"")+'</small></span>'+
    '<span class="exp-pill-bar"><i style="width:'+(li?li.pct:0)+'%"></i></span>';
  clearTimeout(q.timer);
  q.timer = setTimeout(function(){
    el.classList.remove("in"); el.classList.add("out");
    setTimeout(function(){ if(el.parentNode) el.parentNode.removeChild(el); }, 320);
    q.total = 0; q.el = null;
  }, 2600);
}
function expShowLevelUp(li){
  if(typeof document==="undefined") return;
  var lv = GAM_LEVELS[li.level-1] || {}, st = EXP_STAGES[lv.stage] || EXP_STAGES.despertar;
  var stageChange = li.level===st.from && li.level>1;
  var old = document.getElementById("exp-levelup"); if(old) old.parentNode.removeChild(old);
  var el = document.createElement("div");
  el.id = "exp-levelup"; el.className = "exp-levelup"+(stageChange ? " is-stage" : "");
  el.style.setProperty("--exp-c", st.color);
  el.setAttribute("role","dialog"); el.setAttribute("aria-modal","true"); el.setAttribute("aria-label","Nuevo nivel");
  el.innerHTML = '<div class="exp-levelup-card">'+
    '<div class="exp-levelup-emblem">'+expEmblemSVG(li.level, 96)+'</div>'+
    '<p class="exp-levelup-k">'+(stageChange ? 'Nueva etapa · '+esc(st.label) : 'Etapa '+esc(st.label))+'</p>'+
    '<p class="exp-levelup-n">Nivel '+li.level+'</p>'+
    '<h2 class="exp-levelup-name">'+esc(li.name)+'</h2>'+
    '<p class="exp-levelup-m">'+esc(lv.meaning||"")+'</p>'+
    (lv.reward ? '<p class="exp-levelup-r">'+iconSVG('trophy',14)+' '+esc(lv.reward)+'</p>' : '')+
    (li.level===31 && !expMasteryInfo().done ? '<p class="exp-levelup-r">Te falta completar la Maestría personal para el reconocimiento definitivo.</p>' : '')+
    '<button type="button" class="btn primary" data-exp-levelup-close>Continuar</button></div>';
  document.body.appendChild(el);
  requestAnimationFrame(function(){ el.classList.add("in"); });
  var close = function(){ state.gamLevelUpPending = null; el.classList.remove("in"); setTimeout(function(){ if(el.parentNode) el.parentNode.removeChild(el); }, 300); };
  el.querySelector('[data-exp-levelup-close]').addEventListener('click', close);
  el.addEventListener('click', function(e){ if(e.target===el) close(); });
  var b = el.querySelector('button'); if(b) setTimeout(function(){ try{ b.focus(); }catch(x){} }, 50);
}
/* Emblema de cada nivel: la forma cambia por etapa y gana trazos dentro de la etapa. */
function expEmblemSVG(level, size){
  level = Math.max(1, Math.min(31, level||1)); size = size||48;
  var lv = GAM_LEVELS[level-1] || {}, st = EXP_STAGES[lv.stage] || EXP_STAGES.despertar, c = st.color;
  var step = level - st.from + 1, of = st.to - st.from + 1, svg = '';
  function poly(n, r, rot){ var pts=[]; for(var i=0;i<n;i++){ var a=(Math.PI*2*i/n)+(rot||0); pts.push((50+r*Math.cos(a)).toFixed(1)+','+(50+r*Math.sin(a)).toFixed(1)); } return pts.join(' '); }
  if(lv.stage==="despertar"){ for(var i=0;i<step;i++) svg += '<circle cx="50" cy="50" r="'+(14+i*6)+'" fill="none" stroke="'+c+'" stroke-width="'+(i===step-1?3:1.5)+'" opacity="'+(0.4+0.6*(i+1)/step)+'"/>'; }
  else if(lv.stage==="construccion"){ svg += '<polygon points="'+poly(6,40,Math.PI/6)+'" fill="none" stroke="'+c+'" stroke-width="1.5" opacity=".35"/>'; for(var j=0;j<step;j++) svg += '<polygon points="'+poly(6,14+j*5,Math.PI/6)+'" fill="none" stroke="'+c+'" stroke-width="2.4"/>'; }
  else if(lv.stage==="dominio"){ svg += '<polygon points="50,8 88,50 50,92 12,50" fill="none" stroke="'+c+'" stroke-width="2.4"/>'; for(var k=0;k<step;k++) svg += '<line x1="50" y1="50" x2="'+(50+38*Math.cos(Math.PI/2*k-Math.PI/2)).toFixed(1)+'" y2="'+(50+38*Math.sin(Math.PI/2*k-Math.PI/2)).toFixed(1)+'" stroke="'+c+'" stroke-width="2"/>'; svg += '<polygon points="50,'+(50-6*step)+' '+(50+6*step)+',50 50,'+(50+6*step)+' '+(50-6*step)+',50" fill="'+c+'" opacity=".35"/>'; }
  else if(lv.stage==="expansion"){ var pts=[]; for(var s=0;s<12;s++){ var r = s%2 ? 16+step*2 : 40; var an = Math.PI*2*s/12 - Math.PI/2; pts.push((50+r*Math.cos(an)).toFixed(1)+','+(50+r*Math.sin(an)).toFixed(1)); } svg += '<polygon points="'+pts.join(' ')+'" fill="'+c+'" fill-opacity="'+(0.12+0.1*step)+'" stroke="'+c+'" stroke-width="2"/>'; }
  else { var rays = 6 + step*2; for(var q=0;q<rays;q++){ var aa = Math.PI*2*q/rays; svg += '<line x1="'+(50+24*Math.cos(aa)).toFixed(1)+'" y1="'+(50+24*Math.sin(aa)).toFixed(1)+'" x2="'+(50+42*Math.cos(aa)).toFixed(1)+'" y2="'+(50+42*Math.sin(aa)).toFixed(1)+'" stroke="'+c+'" stroke-width="2.2" stroke-linecap="round"/>'; } svg += '<circle cx="50" cy="50" r="18" fill="'+c+'" fill-opacity="'+(level===31?1:0.25+0.1*step)+'" stroke="'+c+'" stroke-width="2"/>'; }
  return '<svg class="exp-emblem" width="'+size+'" height="'+size+'" viewBox="0 0 100 100" aria-hidden="true">'+svg+
    '<text x="50" y="56" text-anchor="middle" font-size="18" font-weight="700" fill="currentColor">'+level+'</text></svg>';
}

/* ---- Revisión de datos: concede EXP por lo que ya está guardado (idempotente) ----
   En vez de tocar cada pantalla, lee los datos reales (programas ICP, Tareas diarias, Propósito,
   talleres, Comunidad, diario) y pide las recompensas que falten. Cada clave se concede una vez. */
var EXP_ICP_PROGRAMS = [
  {key:"creencias", st:"creenciasIcp", label:"Creencias"}, {key:"perdon", st:"perdonIcpProg", label:"Perdón"},
  {key:"mapavida", st:"mapaVidaProg", label:"Mapa de tu vida"}, {key:"valores", st:"valoresProg", label:"Valores"},
  {key:"capacidades", st:"capacidadesProg", label:"Capacidades"}, {key:"emociones", st:"emocionesProg", label:"Emociones"},
  {key:"proposito", st:"propositoProg", label:"Propósito"}, {key:"gratitud", st:"gratitudProg", label:"Gratitud"},
  {key:"abundancia", st:"abundanciaProg", label:"Abundancia"}, {key:"visualizacion", st:"visualizacionProg", label:"Visualización"}
];
var EXP_DIARIO_MEMS = [
  {ref:"gratitud", st:"agradecimiento", label:"Gratitud"}, {ref:"abundancia", st:"abundanciaMod", label:"Abundancia"},
  {ref:"visualizacion", st:"visualizacionMod", label:"Visualización"}, {ref:"pensamientos", st:"pensamientosMod", label:"Pensamientos"},
  {ref:"proposito", st:"propositoMod", label:"Propósito"}, {ref:"emociones", st:"emocionesMem", label:"Emociones"},
  {ref:"capacidades", st:"fortalezas", label:"Capacidades"}, {ref:"valores", st:"valoresDiario", label:"Valores"},
  {ref:"perdon", st:"perdonMod", label:"Perdón"}, {ref:"creencias", st:"creenciasMod", label:"Creencias"}
];
function expRecent(d){ return /^\d{4}-\d{2}-\d{2}/.test(d||"") && dayNumberFor(String(d).slice(0,10)) > dayNumberFor(todayISO())-395 && String(d).slice(0,10) <= todayISO(); }
function expNumAvg(o){
  var s = 0, n = 0;
  (function walk(v){ if(typeof v==="number" && isFinite(v)){ s+=v; n++; } else if(v && typeof v==="object") Object.keys(v).forEach(function(k){ walk(v[k]); }); })(o);
  return n ? s/n : null;
}
function expScanIcpProgram(P){
  var mem = state[P.st]; if(!mem || typeof mem!=="object") return;
  var prog = mem.prog || {}, fin = 0;
  Object.keys(prog).forEach(function(id){
    var p = prog[id] || {}, ref = P.key+"_"+id, lab = P.label+" · lección "+id;
    if(p.leidos && Object.keys(p.leidos).length) expAward("icp_leccion", ref, todayISO(), "Lección leída · "+lab, "book");
    if(p.quizOk) expAward("icp_quiz", ref, String(p.quizOk).slice(0,10), "Quiz aprobado · "+lab, "book");
    if(p.ej) expAward("icp_ejercicio", ref, String(p.ej).slice(0,10), "Ejercicio aplicado · "+lab, "edit");
    if(p.fin) fin++;
  });
  var evo = (mem.evo||[]).filter(function(x){ return x && x.f; }).slice().sort(function(a,b){ return a.f<b.f?-1:1; });
  evo.forEach(function(x, i){
    var d = String(x.f).slice(0,10); if(!expRecent(d)) return;
    if(i===0){ expAward("icp_test", P.key, d, "Test inicial · "+P.label, "brain"); return; }
    expAward("icp_reeval", P.key, d, "Reevaluación · "+P.label, "brain");
    var a = expNumAvg(x.r), b = expNumAvg(evo[i-1].r);
    if(a!=null && b!=null && a>b) expAward("icp_mejora", P.key, d, "Evolución demostrada · "+P.label, "sparkles");
  });
  var ev = (mem.eval||[]).filter(function(x){ return x && x.aprobado; });
  if(ev.length){
    var e0 = ev[0], d0 = e0.f ? String(e0.f).slice(0,10) : todayISO();
    expAward("icp_eval_final", P.key, d0, "Evaluación final aprobada · "+P.label, "trophy");
    if(ev.some(function(x){ return x.total && x.ok/x.total>=0.9; })) expAward("icp_eval_excelente", P.key, d0, "Evaluación final con 90 % o más · "+P.label, "trophy");
    if(fin>=12) expAward("icp_programa", P.key, todayISO(), "Programa completo · "+P.label, "trophy");
  }
  (mem.med||[]).forEach(function(m){ if(m && m.f && expRecent(m.f)) expAward("meditacion", P.key+"_"+expCleanRef(m.id), String(m.f).slice(0,10), "Meditación · "+P.label, "meditate"); });
}
function expScanAll(){
  if(!myUid() || !state.gamProfile || !state.gamXpHistoryLoaded) return;
  expEnsureMigration();
  var p = state.gamProfile, tot = expTotal();
  if(expEntries().length && p.xp!==tot){ p.xp = tot; p.level = gamLevelInfo(tot).level; }
  if(!expEntries().some(function(x){ return x.action==="migracion"; })) return;   // primero el saldo inicial
  var uid = myUid(), today = todayISO();
  state.expBudget = 40; state.expBudgetHit = false;
  try{ expScanBody(uid, today); } finally { state.expBudget = null; }
  if(state.expBudgetHit) expScanSoon();   // quedan cosas por reconocer: sigue en unos segundos
}
function expScanBody(uid, today){
  EXP_ICP_PROGRAMS.forEach(expScanIcpProgram);
  /* Nivel de conciencia: su evaluación vive en principlesHistory. */
  var ph = (state.principlesHistory||[]).slice().sort(function(a,b){ return a.id<b.id?-1:1; });
  ph.forEach(function(h, i){
    if(!expRecent(h.id)) return;
    if(i===0) expAward("icp_test", "conciencia", h.id, "Test inicial · Nivel de conciencia", "shield");
    else {
      expAward("icp_reeval", "conciencia", h.id, "Reevaluación · Nivel de conciencia", "shield");
      var a = expNumAvg(h.ratings), b = expNumAvg(ph[i-1].ratings);
      if(a!=null && b!=null && a>b) expAward("icp_mejora", "conciencia", h.id, "Evolución demostrada · Nivel de conciencia", "sparkles");
    }
  });
  /* Tareas diarias: un registro del día en cada sección = práctica de esa sección. */
  EXP_DIARIO_MEMS.forEach(function(D){
    var m = state[D.st]; if(!m || !Array.isArray(m.logs)) return;
    m.logs.forEach(function(l){ if(l && expRecent(l.date)) expAward("practica", D.ref, l.date, "Práctica de "+D.label, "calendar"); });
  });
  /* Propósito: experiencias u objetivos logrados. */
  (state.purpose||[]).forEach(function(pp){ if(pp && pp.status==="logrado") expAward("proposito_logro", pp.id, today, "Logrado: "+(pp.title||pp.text||pp.name||"objetivo de propósito"), "flag"); });
  /* Capacidades nuevas que llegan a su nivel objetivo. */
  (state.capacidadesNuevas||[]).forEach(function(c){
    if(c && +c.nivelObjetivo>0 && +c.nivelActual>=+c.nivelObjetivo) expAward("capacidad_objetivo", c.id, today, "Capacidad alcanzada: "+(c.nombre||""), "bolt");
  });
  /* Talleres completados. */
  (state.icpWorkshops||[]).forEach(function(w){ if(w && w.status==="completado") expAward("taller_completo", w.id, (w.endDate && expRecent(w.endDate)) ? w.endDate : today, "Taller completado: "+(w.name||""), "book"); });
  /* Diario personal: entradas de 150 caracteres o más. */
  (state.journalEntries||[]).forEach(function(e){ if(e && expRecent(e.id) && String(e.text||"").trim().length>=150) expAward("diario_entrada", "", e.id, "Entrada del diario personal", "edit"); });
  /* Comunidad: aportes reales, nunca popularidad. */
  var COM_CATS = {"Avance personal":1, "Logro":1, "Experiencia y aprendizaje":1, "Reflexión":1, "Estadísticas y resultados":1};
  (state.communityPosts||[]).forEach(function(p){
    if(p && p.authorId===uid && expRecent(p.createdAt) && String(p.text||"").trim().length>=80 && COM_CATS[p.category])
      expAward("com_publicacion", p.id, String(p.createdAt).slice(0,10), "Publicaste un avance en Comunidad", "users");
  });
  var postAuthor = {}; (state.communityPosts||[]).forEach(function(p){ if(p) postAuthor[p.id] = p.authorId; });
  (state.communityComments||[]).forEach(function(c){
    if(c && c.authorId===uid && postAuthor[c.postId] && postAuthor[c.postId]!==uid && expRecent(c.createdAt) && String(c.text||"").trim().length>=40)
      expAward("com_comentario", c.id, String(c.createdAt).slice(0,10), "Comentario de apoyo", "message");
  });
  (state.mapaVidaContribuciones||[]).forEach(function(c){
    if(c && c.fromUid===uid && c.forUid!==uid && c.status==="aceptado") expAward("com_aporte_mapa", c.id, (c.createdAt && expRecent(c.createdAt)) ? String(c.createdAt).slice(0,10) : today, "Tu aporte entró en el Mapa de vida de otra persona", "globe");
  });
  (state.communityGroups||[]).forEach(function(g){ if(g && g.createdBy===uid && (g.memberIds||[]).length>=3) expAward("com_grupo", g.id, today, "Tu grupo ya tiene 3 miembros: "+(g.name||""), "users"); });
  /* Informes de evolución (uno al mes). */
  (state.analisisReports||[]).forEach(function(r){ if(r && r.generatedAt && expRecent(r.generatedAt)) expAward("informe", "", String(r.generatedAt).slice(0,10), "Informe de evolución revisado", "chart"); });
  /* Semana equilibrada: actividad en 5 de las 7 dimensiones (esta semana o la anterior). */
  [0,7].forEach(function(back){
    var d = addDaysISO(today, -back), w = expIsoWeek(d), dims = {};
    expEntries().forEach(function(x){ if(x.week===w && x.amount>0 && x.dim!=="migracion" && x.action!=="semana_equilibrada") dims[x.dim] = true; });
    if(Object.keys(dims).length>=5) expAward("semana_equilibrada", "", d, "Semana equilibrada: 5 dimensiones activas", "target");
  });
}
var expScanTimer = null, expScanLast = 0;
function expScanSoon(){
  clearTimeout(expScanTimer);
  var wait = Math.max(600, 5000 - (Date.now()-expScanLast));
  expScanTimer = setTimeout(function(){ expScanLast = Date.now(); try{ expScanAll(); }catch(e){ console.error("expScanAll", e); } }, wait);
}

/* ---- Maestría personal: requisitos del nivel 31 (además de los EXP) ---- */
var EXP_MASTERY_MIN = {tareas:50000, icp:20000, cuerpo:30000, lecciones:15000, retos:30000, comunidad:5000, evolucion:5000};
function expCount(action, fn){ return expEntries().filter(function(x){ return x.action===action && expValid(x) && (!fn || fn(x)); }).length; }
function expRefsOf(action){ var o = {}; expEntries().forEach(function(x){ if(x.action===action && expValid(x)){ var r = String(x.source||"").split(":")[2]||""; o[r] = (o[r]||0)+1; } }); return o; }
function expMasteryInfo(){
  var by = expByDim(), tot = EXP_DIMS.reduce(function(s,d){ return s+by[d.id]; }, 0);
  var prof = state.gamProfile || {}, sd = prof.streakDaily || {};
  var activeDays = Object.keys(gamActiveDaySet ? gamActiveDaySet() : {}).length;
  var reevals = expRefsOf("icp_reeval"), mejoras = expRefsOf("icp_mejora");
  var progReeval2 = Object.keys(reevals).filter(function(k){ return reevals[k]>=2; }).length;
  var progMejora = Object.keys(mejoras).length;
  var med = (state.fisicoMedidas||[]).map(function(m){ return m.date; }).filter(Boolean).sort();
  var medSpan = med.length>=2 ? dayNumberFor(med[med.length-1]) - dayNumberFor(med[0]) : 0;
  var cats = {}; (state.gamChallenges||[]).forEach(function(c){ if(c.status==="completado" && c.category) cats[c.category] = true; });
  var R = function(dim, ok, label, detail){ return {dim:dim, ok:!!ok, label:label, detail:detail}; };
  var items = [];
  EXP_DIMS.forEach(function(d){ items.push(R(d.id, by[d.id]>=EXP_MASTERY_MIN[d.id], (EXP_MASTERY_MIN[d.id]).toLocaleString("es-ES")+" EXP en "+d.label, by[d.id].toLocaleString("es-ES")+" EXP")); });
  items.push(R("tareas", activeDays>=365, "365 días activos en total", activeDays+" días"));
  items.push(R("tareas", (sd.best||0)>=100, "Una racha de 100 días", "Mejor racha: "+(sd.best||0)));
  items.push(R("icp", expCount("icp_test")>=EXP_ICP_PROGRAMS.length, "Test inicial en los "+EXP_ICP_PROGRAMS.length+" programas ICP", expCount("icp_test")+" de "+EXP_ICP_PROGRAMS.length));
  items.push(R("icp", progReeval2>=6 && progMejora>=4, "2 reevaluaciones en 6 programas, con mejora en 4", progReeval2+" programas · mejora en "+progMejora));
  items.push(R("icp", expCount("ruta_completa")>=1, "Ruta de maestría completa (31 misiones)", (typeof caminoCompletedCount==="function" ? caminoCompletedCount() : 0)+" de 31"));
  items.push(R("cuerpo", expCount("entreno")+expCount("entreno_extra")>=200, "200 entrenamientos", (expCount("entreno")+expCount("entreno_extra"))+" de 200"));
  items.push(R("cuerpo", medSpan>=365, "Medidas al inicio y 12 meses después", medSpan ? Math.round(medSpan/30.4)+" meses entre medidas" : "Sin dos registros"));
  items.push(R("cuerpo", expCount("sueno_bueno")>=150, "150 noches con 7 h o más", expCount("sueno_bueno")+" de 150"));
  items.push(R("lecciones", expCount("icp_programa")>=8, "8 programas completos con evaluación aprobada", expCount("icp_programa")+" de 8"));
  items.push(R("lecciones", expCount("icp_ejercicio")>=60, "60 ejercicios aplicados", expCount("icp_ejercicio")+" de 60"));
  items.push(R("retos", expCount("reto_300")>=1, "Reto de 300 días", expCount("reto_300") ? "Completado" : "Pendiente"));
  items.push(R("retos", expCount("reto_mensual")>=6, "6 retos mensuales", expCount("reto_mensual")+" de 6"));
  items.push(R("retos", Object.keys(cats).length>=5, "Retos en 5 categorías distintas", Object.keys(cats).length+" de 5"));
  items.push(R("comunidad", expCount("com_aporte_mapa")>=3 || (typeof caminoProyectoDone==="function" && caminoProyectoDone()), "3 aportes aceptados o tu proyecto de contribución", expCount("com_aporte_mapa")+" aportes"));
  items.push(R("comunidad", expCount("reto_colectivo")>=3, "3 retos colectivos", expCount("reto_colectivo")+" de 3"));
  items.push(R("evolucion", expCount("proposito_logro")>=5, "5 logros de propósito", expCount("proposito_logro")+" de 5"));
  items.push(R("evolucion", expCount("informe")>=12, "12 informes de evolución revisados", expCount("informe")+" de 12"));
  var maxShare = tot ? Math.max.apply(null, EXP_DIMS.map(function(d){ return by[d.id]/tot; })) : 0;
  items.push(R("evolucion", tot>0 && maxShare<=0.45, "Ninguna dimensión pasa del 45 % de tus EXP", Math.round(maxShare*100)+" % la mayor"));
  var ok = items.filter(function(i){ return i.ok; }).length;
  return {items:items, ok:ok, total:items.length, done:ok===items.length, pct:Math.round(ok*100/items.length)};
}

/* ---- Sugerencias (no tocan EXP): dimensiones descuidadas y siguiente paso ---- */
function expSuggestions(){
  var out = [], today = todayISO(), since = addDaysISO(today, -14);
  var recent = expByDim(function(x){ return x.date && x.date>=since && x.action!=="migracion"; });
  var tips = {
    tareas:{t:"Llevas 2 semanas sin Tareas diarias.", a:"Haz hoy un registro corto en Gratitud o Abundancia.", go:"#diario"},
    icp:{t:"Tu autoconocimiento lleva 2 semanas parado.", a:"Retoma un programa ICP o repite un test para ver tu evolución.", go:"#icp"},
    cuerpo:{t:"Llevas 2 semanas sin registrar tu cuerpo.", a:"Un entrenamiento corto o registrar tu sueño te devuelve al ritmo.", go:"#cuerpo"},
    lecciones:{t:"Hace 2 semanas que no aprendes algo nuevo.", a:"Lee una lección y haz su ejercicio: vale más aplicar que leer.", go:"#icp"},
    retos:{t:"No tienes retos completados en 2 semanas.", a:"Acepta un reto diario de tu dimensión más baja.", go:"#retos"},
    comunidad:{t:"Tu contribución a otros está en pausa.", a:"Comenta con apoyo una publicación o aporta un recuerdo a alguien.", go:"#comunidad"}
  };
  Object.keys(tips).forEach(function(k){ if(!recent[k]) out.push(Object.assign({dim:k}, tips[k])); });
  (state.purpose||[]).forEach(function(pp){
    if(out.length>=6 || !pp || pp.status==="logrado") return;
    var upd = String(pp.updatedAt||pp.createdAt||"").slice(0,10);
    if(upd && dayNumberFor(upd) < dayNumberFor(today)-30) out.push({dim:"evolucion", t:"«"+(pp.title||pp.text||pp.name||"Un objetivo")+"» lleva más de 30 días sin avance.", a:"Define el siguiente paso pequeño en Propósito.", go:"#icp"});
  });
  return out.slice(0,4);
}

/* ---- Notificaciones propias de Mi evolución (reutiliza el buzón de Comunidad) ---- */
function gamNotifySelf(type, text, icon, refId){
  var uid = myUid(); if(!uid) return;
  var entry = {id:cid("notif"), type:type, fromUid:"__gam__", icon:icon||"trophy", refId:refId||null, text:text, createdAt:nowISO(), read:false, deleted:false};
  var items = (state.communityNotifications.items||[]).concat([entry]).slice(-60);
  state.communityNotifications = {items:items, _localUpdatedAt:Date.now()};
  if(state.db) state.db.doc("communityNotifications/"+uid).get().then(function(snap){
    var serverItems = (snap.exists && snap.data() && snap.data().items) || [];
    serverItems = serverItems.concat([entry]).slice(-60);
    state.db.doc("communityNotifications/"+uid).set({items:serverItems}).catch(function(e){});
  }).catch(function(e){});
}
function gamNotifyDailyChallenge(inst){
  if(inst.modality==="diario") gamNotifySelf("reto_diario", "Nuevo reto diario: "+inst.title, "target", inst.id);
}

/* ---- Perfil público (para la clasificación) — se apoya en communityProfiles/{uid} ---- */
/* La clasificación es opcional y está apagada por defecto: solo apareces si lo eliges. */
function gamRankingOptIn(){ return !!(state.settings && state.settings.prefs && state.settings.prefs.gamLeaderboardOptIn===true); }
function gamSyncPublicProfile(){
  var uid = myUid(); if(!uid || !state.db) return;
  var p = state.gamProfile; if(!p) return;
  var li = gamLevelInfo(p.xp);
  var pub = {
    gamXp: p.xp, gamLevel: li.level, gamLevelName: li.name,
    gamStreakDaily: p.streakDaily.current||0, gamStreakDailyBest: p.streakDaily.best||0,
    gamBadgeCount: (p.badges||[]).length,
    gamVisible: gamRankingOptIn(),
    gamUpdatedAt: nowISO()
  };
  state.communityProfiles[uid] = Object.assign({}, state.communityProfiles[uid]||defaultCommunityProfile(), pub, {_localUpdatedAt:Date.now()});
  state.db.doc("communityProfiles/"+uid).update(pub).catch(function(e){
    state.db.doc("communityProfiles/"+uid).set(Object.assign({}, defaultCommunityProfile(), pub)).catch(function(e2){ console.error("gamSyncPublicProfile failed",e2); });
  });
}
function gamLeaderboardRows(scope){
  var uid = myUid();
  var rows = Object.keys(state.communityProfiles).map(function(id){
    var cp = state.communityProfiles[id];
    if(!cp || typeof cp.gamXp !== "number") return null;
    return {uid:id, xp:cp.gamXp, level:cp.gamLevel||1, levelName:cp.gamLevelName||"", streak:cp.gamStreakDailyBest||0, badgeCount:cp.gamBadgeCount||0, visible: cp.gamVisible!==false};
  }).filter(Boolean);
  if(scope==="amigos"){
    var following = (state.communityFollows[uid] && state.communityFollows[uid].following) || [];
    rows = rows.filter(function(r){ return r.uid===uid || (r.visible && following.indexOf(r.uid)>=0); });
  } else {
    rows = rows.filter(function(r){ return r.uid===uid || r.visible; });
  }
  rows.sort(function(a,b){ return b.xp - a.xp; });
  return rows;
}

/* ---- Catálogo de retos (línea base + progreso en vivo, sin fechas-rango frágiles) ---- */
var GAM_GOALS_BY_MODALITY = {
  alimentacion:{diario:1,semanal:4,mensual:15}, entrenamiento:{diario:1,semanal:2,mensual:8},
  medidas:{diario:1,semanal:1,mensual:2}, abundancia:{diario:1,semanal:4,mensual:15},
  gratitud:{diario:1,semanal:4,mensual:15}, creencias:{diario:1,semanal:4,mensual:15},
  pensamientos:{diario:1,semanal:3,mensual:10}, talleres:{diario:1,semanal:3,mensual:10},
  valores:{diario:1,semanal:1,mensual:1}, principios:{diario:1,semanal:1,mensual:1},
  proposito:{diario:1,semanal:1,mensual:2},
  emociones:{diario:1,semanal:3,mensual:10}, perdon:{diario:1,semanal:2,mensual:6},
  visualizacion:{diario:1,semanal:4,mensual:15}, capacidades:{diario:1,semanal:1,mensual:2},
  sueno:{diario:1,semanal:5,mensual:20}
};
var GAM_CHALLENGE_TITLES = {
  alimentacion:{diario:"Come sano hoy", semanal:"4 días de alimentación sana esta semana", mensual:"15 días de alimentación sana este mes"},
  entrenamiento:{diario:"Entrena hoy", semanal:"2 sesiones de entrenamiento esta semana", mensual:"8 sesiones de entrenamiento este mes"},
  medidas:{diario:"Registra una medida hoy", semanal:"Registra tus medidas esta semana", mensual:"Registra tus medidas 2 veces este mes"},
  abundancia:{diario:"Lee tus afirmaciones hoy", semanal:"4 días de afirmaciones esta semana", mensual:"15 días de afirmaciones este mes"},
  gratitud:{diario:"Practica gratitud hoy", semanal:"4 días de gratitud esta semana", mensual:"15 días de gratitud este mes"},
  creencias:{diario:"Repasa tus creencias hoy", semanal:"4 días repasando creencias esta semana", mensual:"15 días repasando creencias este mes"},
  pensamientos:{diario:"Registra un pensamiento hoy", semanal:"3 pensamientos esta semana", mensual:"10 pensamientos este mes"},
  talleres:{diario:"Avanza un taller hoy", semanal:"3 sesiones de taller esta semana", mensual:"10 sesiones de taller este mes"},
  valores:{diario:"Evalúa tus valores hoy", semanal:"Evalúa tus valores esta semana", mensual:"Evalúa tus valores este mes"},
  principios:{diario:"Evalúa tu nivel de conciencia hoy", semanal:"Evalúa tu nivel de conciencia esta semana", mensual:"Evalúa tu nivel de conciencia este mes"},
  proposito:{diario:"Avanza tu propósito hoy", semanal:"Logra un avance de propósito esta semana", mensual:"Logra 2 avances de propósito este mes"},
  emociones:{diario:"Registra una emoción hoy", semanal:"3 emociones esta semana", mensual:"10 emociones este mes"},
  perdon:{diario:"Registra un perdón hoy", semanal:"2 registros de perdón esta semana", mensual:"6 registros de perdón este mes"},
  visualizacion:{diario:"Visualiza hoy", semanal:"4 días de visualización esta semana", mensual:"15 días de visualización este mes"},
  capacidades:{diario:"Evalúa una capacidad hoy", semanal:"Evalúa una capacidad esta semana", mensual:"Evalúa 2 capacidades este mes"},
  sueno:{diario:"Registra tu sueño hoy", semanal:"5 noches de buen descanso esta semana", mensual:"20 noches de buen descanso este mes"}
};
function gamBuildCatalog(){
  var out=[];
  GAM_CHALLENGE_CATEGORIES.forEach(function(cat){
    ["diario","semanal","mensual"].forEach(function(mod){
      out.push({
        id: cat.id+"_"+mod, category:cat.id, categoryLabel:cat.label, categoryIcon:cat.icon, modality:mod,
        title: GAM_CHALLENGE_TITLES[cat.id][mod], goalValue: GAM_GOALS_BY_MODALITY[cat.id][mod],
        xpKey: mod==="diario"?"reto_diario":(mod==="semanal"?"reto_semanal":"reto_mensual")
      });
    });
  });
  return out;
}
var GAM_CHALLENGE_CATALOG = gamBuildCatalog();
function gamCatalogExtra(){ return (state.gamConfig && Array.isArray(state.gamConfig.extraChallenges)) ? state.gamConfig.extraChallenges : []; }
function gamFullCatalog(){ return GAM_CHALLENGE_CATALOG.concat(gamCatalogExtra()); }
function gamChallengeDeadline(modality){
  if(modality==="diario") return todayISO();
  if(modality==="semanal") return addDaysISO(todayISO(), 6);
  if(modality==="mensual") return addDaysISO(todayISO(), 29);
  return null;
}
/* Núcleo sin renderAll — reutilizado por la aceptación manual (un reto, re-renderiza al final)
   y por el generador de "Diseña tu propio reto" (varios retos de una vez, un solo renderAll). */
function gamAcceptChallengeCore(catalogId){
  var uid = myUid(); if(!uid) return null;
  var tmpl = gamFullCatalog().filter(function(t){return t.id===catalogId;})[0]; if(!tmpl) return null;
  var already = state.gamChallenges.some(function(c){ return c.catalogId===catalogId && c.status==="activo"; });
  if(already) return null;
  var id = "gch_"+Date.now()+"_"+Math.floor(Math.random()*999);
  var inst = {
    id:id, catalogId:catalogId, category:tmpl.category, categoryLabel:tmpl.categoryLabel, modality:tmpl.modality,
    title:tmpl.title, goalValue:tmpl.goalValue, xpKey:tmpl.xpKey,
    baseline: gamMetricValue(tmpl.category), status:"activo", startedAt:nowISO(),
    deadline: gamChallengeDeadline(tmpl.modality), completedAt:null, custom:false, _localUpdatedAt:Date.now()
  };
  state.gamChallenges.push(inst);
  gamNotifyDailyChallenge(inst);
  var p = state.gamProfile;
  if(p && (p.categoriasRetosProbadas||[]).indexOf(tmpl.category)===-1){ p.categoriasRetosProbadas=(p.categoriasRetosProbadas||[]).concat([tmpl.category]); gamProfilePersist(); }
  if(state.db) uColl("gamificationChallenges").doc(id).set(stripLocal(inst)).catch(function(e){console.error(e);});
  return id;
}
function gamAcceptChallenge(catalogId){ if(gamAcceptChallengeCore(catalogId)) renderAll(); }
function gamAddCustomChallenge(title, goalValue){
  var uid=myUid(); if(!uid || !title || !goalValue) return;
  var id="gch_"+Date.now()+"_"+Math.floor(Math.random()*999);
  var inst = {id:id, catalogId:null, category:"personalizado", categoryLabel:"Personalizado", modality:"personalizado",
    title:title, goalValue:goalValue, xpKey:"reto_personalizado", baseline:0, manualProgress:0,
    status:"activo", startedAt:nowISO(), deadline:null, completedAt:null, custom:true, _localUpdatedAt:Date.now()};
  state.gamChallenges.push(inst);
  if(state.db) uColl("gamificationChallenges").doc(id).set(stripLocal(inst)).catch(function(e){console.error(e);});
  renderAll();
}
function gamCustomChallengeAdvance(id, delta){
  var c = state.gamChallenges.filter(function(x){return x.id===id;})[0]; if(!c || !c.custom) return;
  c.manualProgress = Math.max(0, (c.manualProgress||0)+delta); c._localUpdatedAt=Date.now();
  if(state.db) uColl("gamificationChallenges").doc(id).update({manualProgress:c.manualProgress}).catch(function(e){});
  gamChallengeCheckCompletion(c);
  renderAll();
}
function gamDismissChallengeCore(id){
  state.gamChallenges = state.gamChallenges.filter(function(c){return c.id!==id;});
  if(state.db) uColl("gamificationChallenges").doc(id).delete().catch(function(e){});
}
function gamDismissChallenge(id){ gamDismissChallengeCore(id); renderAll(); }
function gamChallengeProgress(c){
  if(c.custom) return c.manualProgress||0;
  if(c.catalogId==="reto_300") return Math.min(dayNumberFor(todayISO()), 300);
  var cur = gamMetricValue(c.category) - (c.baseline||0);
  return Math.max(0, cur);
}
function gamChallengeCheckCompletion(c){
  if(c.status!=="activo") return;
  var prog = gamChallengeProgress(c);
  var expired = c.deadline && dayNumberFor(todayISO()) > dayNumberFor(c.deadline);
  if(prog >= c.goalValue){
    c.status="completado"; c.completedAt=nowISO(); c._localUpdatedAt=Date.now();
    if(state.db) uColl("gamificationChallenges").doc(c.id).update({status:c.status, completedAt:c.completedAt}).catch(function(e){});
    gamAward("reto_"+c.id, gamXpValue(c.xpKey), "Reto completado: "+c.title, "flag");
  } else if(expired){
    c.status="vencido"; c._localUpdatedAt=Date.now();
    if(state.db) uColl("gamificationChallenges").doc(c.id).update({status:c.status}).catch(function(e){});
  }
}
function gamChallengesRefresh(){ (state.gamChallenges||[]).forEach(gamChallengeCheckCompletion); }
function gamEnsure300Challenge(){
  if(!myUid()) return;
  var exists = state.gamChallenges.some(function(c){return c.catalogId==="reto_300";});
  if(exists) return;
  var id="gch_300_"+myUid();
  var inst = {id:id, catalogId:"reto_300", category:"general", categoryLabel:"The Value", modality:"300dias",
    title:"Completa el reto de 300 días de transformación", goalValue:300, xpKey:"reto_300",
    baseline:0, status:"activo", startedAt:nowISO(), deadline:null, completedAt:null, custom:false, _localUpdatedAt:Date.now()};
  state.gamChallenges.push(inst);
  if(state.db) uColl("gamificationChallenges").doc(id).set(stripLocal(inst)).catch(function(e){console.error(e);});
}

/* ====================================================================
   "Diseña tu propio reto" — configurador personal de 4 compromisos
   (crecimiento personal, ejercicio físico, nutrición, sueño) que se
   traducen en retos reales del mismo motor de arriba: cada reto generado
   sigue conectado a los datos reales del módulo correspondiente vía
   gamMetricValue, así que nunca duplica el seguimiento de otra sección.
   ==================================================================== */
var RETO_PERSONAL_CRECIMIENTO_CATEGORIAS = ["principios","valores","creencias","gratitud","abundancia","emociones","perdon","visualizacion","pensamientos","proposito","capacidades","talleres"];
var RETO_PERSONAL_MINUTOS_OPCIONES = [15,20,30,45,60,90];
function retoPersonalCategoriasParaMinutos(minutos){
  if(minutos>=90) return 6; if(minutos>=60) return 4; if(minutos>=45) return 3; if(minutos>=30) return 2; return 1;
}
var RETO_PERSONAL_NUTRICION_OBJETIVOS = [
  {id:"calidad", label:"Mejorar la calidad de los alimentos"},
  {id:"equilibrada", label:"Mantener una alimentación equilibrada"},
  {id:"habitos", label:"Mejorar los hábitos alimenticios"},
  {id:"hidratacion", label:"Mantener una hidratación adecuada"},
  {id:"reducir", label:"Reducir hábitos alimenticios poco saludables"}
];
var RETO_PERSONAL_SUENO_HABITOS = [
  {id:"pantallas", label:"Evitar pantallas antes de dormir"},
  {id:"rutina", label:"Mantener una rutina relajante antes de acostarte"},
  {id:"horario", label:"Mantener un horario regular"},
  {id:"cafeina", label:"Evitar cafeína por la tarde"}
];
function retoPersonalDefaultDraft(){
  var e = state.retoPersonal || {};
  var ec = e.crecimiento||{}, ee = e.ejercicio||{}, en = e.nutricion||{}, es = e.sueno||{};
  return {
    crecimiento:{ minutos: ec.minutos!=null ? ec.minutos : 30 },
    ejercicio:{ dias: ee.dias!=null ? ee.dias : 3, minutos: ee.minutos!=null ? ee.minutos : 30 },
    nutricion:{ activo: !!en.activo, objetivos: (en.objetivos||[]).slice() },
    sueno:{ activo: !!es.activo, horasObjetivo: es.horasObjetivo!=null ? es.horasObjetivo : 8,
      horaDormir: es.horaDormir || "22:30", horaDespertar: es.horaDespertar || "06:30", habitos: (es.habitos||[]).slice() }
  };
}
function gamAddGeneratedChallenge(category, modality, goalValue, title, xpKey){
  var uid = myUid(); if(!uid) return null;
  var categoryLabel = (GAM_CHALLENGE_CATEGORIES.filter(function(c){return c.id===category;})[0]||{}).label || category;
  var id = "gch_"+Date.now()+"_"+Math.floor(Math.random()*999);
  var inst = {
    id:id, catalogId:null, category:category, categoryLabel:categoryLabel, modality:modality,
    title:title, goalValue:goalValue, xpKey:xpKey,
    baseline: gamMetricValue(category), status:"activo", startedAt:nowISO(),
    deadline: gamChallengeDeadline(modality), completedAt:null, custom:false, generatedByPlan:true, _localUpdatedAt:Date.now()
  };
  state.gamChallenges.push(inst);
  gamNotifyDailyChallenge(inst);
  if(state.db) uColl("gamificationChallenges").doc(id).set(stripLocal(inst)).catch(function(e){console.error(e);});
  return id;
}
function retoPersonalPersist(cfg){
  state.retoPersonal = cfg;
  if(state.db) uDoc("config/retoPersonal").set(cfg).catch(function(e){console.error(e);});
}
function retoPersonalGenerar(draft){
  // Si ya existía un compromiso, retira primero sus retos generados — evita duplicados cuando
  // el usuario edita su compromiso en vez de crear uno nuevo.
  if(state.retoPersonal && Array.isArray(state.retoPersonal.generatedIds)){
    state.retoPersonal.generatedIds.forEach(function(id){ gamDismissChallengeCore(id); });
  }

  var generatedIds = [];

  // A. Crecimiento personal: reparte los minutos elegidos entre categorías de crecimiento ya
  // existentes en la app, aceptando su reto diario real — nunca inventa un seguimiento paralelo.
  var n = retoPersonalCategoriasParaMinutos(draft.crecimiento.minutos);
  RETO_PERSONAL_CRECIMIENTO_CATEGORIAS.slice(0, n).forEach(function(cat){
    var id = gamAcceptChallengeCore(cat+"_diario");
    if(id) generatedIds.push(id);
  });

  // B. Ejercicio físico: respeta los días y minutos elegidos por el usuario (no el valor fijo
  // del catálogo), pero el progreso sigue leyendo los entrenamientos reales de Cuerpo → Físico.
  var exDiarioId = gamAddGeneratedChallenge("entrenamiento","diario",1,"Entrena hoy ("+draft.ejercicio.minutos+" min)","reto_diario");
  var exSemanalId = gamAddGeneratedChallenge("entrenamiento","semanal",draft.ejercicio.dias,"Entrena "+draft.ejercicio.dias+" días esta semana ("+draft.ejercicio.minutos+" min por sesión)","reto_semanal");
  if(exDiarioId) generatedIds.push(exDiarioId);
  if(exSemanalId) generatedIds.push(exSemanalId);

  // C. Nutrición — los objetivos elegidos (calidad, hidratación...) se guardan como contexto del
  // compromiso; el reto que se activa reutiliza el seguimiento real de Tareas diarias → Alimentación.
  if(draft.nutricion.activo){
    var nutId = gamAcceptChallengeCore("alimentacion_diario");
    if(nutId) generatedIds.push(nutId);
  }

  // D. Sueño y descanso — conectado al registro real de Cuerpo → Sueño.
  if(draft.sueno.activo){
    var sueDiarioId = gamAddGeneratedChallenge("sueno","diario",1,"Registra tu sueño hoy (meta: "+draft.sueno.horasObjetivo+"h)","reto_diario");
    var sueSemanalId = gamAddGeneratedChallenge("sueno","semanal",5,"5 noches de buen descanso esta semana","reto_semanal");
    if(sueDiarioId) generatedIds.push(sueDiarioId);
    if(sueSemanalId) generatedIds.push(sueSemanalId);
  }

  retoPersonalPersist(Object.assign({}, draft, {generatedIds:generatedIds, createdAt: nowISO()}));
  state.retoWizardStep = 0;
  state.retoWizardDraft = null;
  renderAll();
}

/* ====================================================================
   Retos — Sistema inteligente de compromiso (300 días)
   La persona define su compromiso (7 preguntas, config/retoCompromiso). Cada día el motor
   genera retos diarios (y semanales/mensuales) adaptados a ese compromiso, a la etapa del
   plan (1-100, 101-200, 201-300) y a su cumplimiento real. Cada reto llega a Notificaciones,
   hay que aceptarlo y lleva al módulo que ya existe (lección, meditación, Tareas diarias,
   Cuerpo, Comunidad). Cuando el módulo registra la actividad (libro de EXP), el reto se
   cumple solo; los que no se pueden medir se marcan a mano. Al cumplirlo se concede EXP
   (reto_diario / reto_semanal / reto_mensual) dentro del sistema de 31 niveles.
   Datos: retosPlan/{id} = {id,tpl,cat,mod,title,desc,min,exp,date,deadline,status,
   createdAt,acceptedAt,closedAt,go,verify,stage,lvl}. status: propuesto · aceptado ·
   cumplido · no_cumplido · descartado · caducado.
   ==================================================================== */
var RT_PLAN_DAYS = 300;
var RT_CATS = {
  crecimiento:{label:"Crecimiento personal", icon:"sparkles", color:"#A98BE0"},
  cuerpo:{label:"Cuerpo y actividad física", icon:"dumbbell", color:"#E57B30"},
  alimentacion:{label:"Alimentación", icon:"utensils", color:"#2FA37A"},
  descanso:{label:"Descanso y bienestar", icon:"moon", color:"#5B8DEF"},
  comunidad:{label:"Comunidad y contribución", icon:"users", color:"#E0566F"}
};
var RT_STAGES = [
  {n:1, from:1, to:100, title:"Construir los cimientos", goal:"Crear conciencia, establecer hábitos y generar constancia."},
  {n:2, from:101, to:200, title:"Desarrollar el potencial", goal:"Profundizar en tu crecimiento, fortalecer la disciplina y subir el nivel de los desafíos."},
  {n:3, from:201, to:300, title:"Transformar y consolidar", goal:"Consolidar hábitos, fortalecer tu identidad y convertir lo aprendido en estilo de vida."}
];
var RT_QUESTIONS = [
  {id:"minutos", q:"¿Cuántos minutos al día quieres dedicar a tu crecimiento personal?", hint:"Incluye lecciones, reflexión, visualización, trabajo de creencias, gratitud, emociones, propósito y los demás ejercicios de The Value.",
    opts:[[10,"10 minutos"],[20,"20 minutos"],[30,"30 minutos"],[45,"45 minutos"],[60,"60 minutos"],[90,"Más de 60 minutos"]]},
  {id:"diasCrec", q:"¿Cuántos días a la semana quieres dedicar a tu crecimiento personal?",
    opts:[[2,"2 días"],[3,"3 días"],[4,"4 días"],[5,"5 días"],[6,"6 días"],[7,"7 días"]]},
  {id:"diasEjercicio", q:"¿Cuántos días a la semana quieres hacer ejercicio físico?",
    opts:[[1,"1 día"],[2,"2 días"],[3,"3 días"],[4,"4 días"],[5,"5 días"],[6,"6 días"],[7,"7 días"]]},
  {id:"alimentacion", q:"¿Quieres comprometerte a mejorar tu alimentación?",
    opts:[["mucho","Sí, quiero mejorar significativamente mi alimentación."],["poco","Sí, quiero incorporar pequeños cambios."],["ya","Ya tengo buenos hábitos alimenticios."],["no","Por ahora no es una prioridad."]]},
  {id:"sueno", q:"¿Quieres mejorar tus hábitos de sueño?",
    opts:[["mucho","Sí, quiero mejorar la calidad y regularidad de mi sueño."],["horario","Quiero establecer horarios más consistentes."],["ya","Ya tengo buenos hábitos de sueño."],["no","Por ahora no es una prioridad."]]},
  {id:"comunidad", q:"¿Quieres formar parte de la comunidad The Value?",
    opts:[["activa","Sí, quiero participar activamente, compartir experiencias y ayudar a otras personas."],["ocasional","Sí, quiero participar ocasionalmente."],["individual","Prefiero aprender y evolucionar individualmente."],["nose","Todavía no lo tengo decidido."]]},
  {id:"compromiso", q:"¿Estás dispuesto a comprometerte con tu transformación personal durante los próximos 300 días?",
    opts:[["total","Sí, estoy completamente comprometido."],["ritmo","Sí, quiero intentarlo y avanzar a mi ritmo."],["empezar","Quiero comenzar, aunque todavía no sé cuánto podré comprometerme."]]}
];
/* Programas ICP → pestaña del ICP donde se abren */
var RT_ICP_SUB = {creencias:"creencias", perdon:"perdonIcp", mapavida:"mapaVida", valores:"valores", capacidades:"capacidades",
  emociones:"emocionesIcp", proposito:"proposito", gratitud:"gratitudIcp", abundancia:"abundanciaIcp", visualizacion:"visualizacionIcp"};
/* Plantillas. stage: etapa mínima · lvl: dificultad mínima (1-3) · area: para rotar y analizar
   qué tienes más descuidado · verify: cómo se comprueba con tus datos reales (null = lo marcas tú). */
var RT_TEMPLATES = [
  /* A. Crecimiento personal — diarios */
  {id:"g_leccion", cat:"crecimiento", mod:"dia", area:"lecciones", prog:true, min:10, title:"Aprende algo nuevo: {P}", desc:"Lee una lección del programa {P} del ICP y quédate con una idea que puedas aplicar hoy.", go:"icp:{SUB}", verify:{a:"icp_leccion"}},
  {id:"g_quiz", cat:"crecimiento", mod:"dia", area:"lecciones", prog:true, lvl:2, min:10, title:"Pon a prueba lo aprendido en {P}", desc:"Lee una lección de {P} y aprueba su pequeño cuestionario.", go:"icp:{SUB}", verify:{a:"icp_quiz"}},
  {id:"g_ejercicio", cat:"crecimiento", mod:"dia", area:"lecciones", prog:true, lvl:2, min:20, title:"Lleva una lección a tu vida", desc:"Haz el ejercicio práctico de una lección de {P}. Lo que aplicas es lo que te transforma.", go:"icp:{SUB}", verify:{a:"icp_ejercicio"}},
  {id:"g_gratitud", cat:"crecimiento", mod:"dia", area:"gratitud", min:5, title:"Tres motivos para agradecer", desc:"En Tareas diarias › Gratitud, escribe tres cosas concretas por las que hoy das las gracias y por qué.", go:"diario:gratitud", verify:{a:"practica", ref:"gratitud"}},
  {id:"g_abundancia", cat:"crecimiento", mod:"dia", area:"abundancia", min:5, title:"Mentalidad de abundancia", desc:"Haz tu práctica de Abundancia: lee tus afirmaciones y registra una oportunidad que ves hoy.", go:"diario:abundancia", verify:{a:"practica", ref:"abundancia"}},
  {id:"g_creencias", cat:"crecimiento", mod:"dia", area:"creencias", min:10, title:"Cuestiona una creencia limitante", desc:"Elige una creencia que te frena, busca evidencias en contra y escribe una creencia nueva que te impulse.", go:"diario:creencias", verify:{a:"practica", ref:"creencias"}},
  {id:"g_visualizacion", cat:"crecimiento", mod:"dia", area:"visualizacion", min:10, title:"Visualiza tu mejor versión", desc:"Dedica unos minutos a visualizar con detalle la persona que quieres ser y cómo se siente vivir así.", go:"diario:visualizacion", verify:{a:"practica", ref:"visualizacion"}},
  {id:"g_emocion", cat:"crecimiento", mod:"dia", area:"emociones", min:5, title:"Ponle nombre a lo que sientes", desc:"Identifica una emoción importante de hoy, qué la provocó y qué necesitas de ella.", go:"diario:emociones", verify:{a:["emocion","practica"], ref:"emociones"}},
  {id:"g_perdon", cat:"crecimiento", mod:"dia", area:"perdon", min:10, title:"Un paso hacia el perdón", desc:"Escribe sobre una situación que todavía te pesa y da un paso pequeño para soltarla.", go:"diario:perdon", verify:{a:["perdon_registro","practica"], ref:"perdon"}},
  {id:"g_proposito", cat:"crecimiento", mod:"dia", area:"proposito", min:15, title:"Conecta con tu propósito", desc:"Reflexiona sobre las experiencias que quieres vivir, la persona en la que quieres convertirte y cómo quieres contribuir al mundo.", go:"diario:proposito", verify:{a:"practica", ref:"proposito"}},
  {id:"g_valores", cat:"crecimiento", mod:"dia", area:"valores", min:5, title:"Vive uno de tus valores", desc:"Elige uno de tus valores, decide una acción concreta para vivirlo hoy y regístrala.", go:"diario:valores", verify:{a:"practica", ref:"valores"}},
  {id:"g_capacidades", cat:"crecimiento", mod:"dia", area:"capacidades", min:10, title:"Entrena una capacidad", desc:"Elige una capacidad que quieras fortalecer y regístrala en Tareas diarias › Capacidades.", go:"diario:capacidades", verify:{a:["capacidad_eval","practica"], ref:"capacidades"}},
  {id:"g_meditacion", cat:"crecimiento", mod:"dia", area:"meditacion", min:10, minByLvl:[10,15,20], title:"Medita {MIN} minutos", desc:"Elige una meditación guiada y regálate {MIN} minutos de calma consciente.", go:"meditaciones", verify:{a:"meditacion"}},
  {id:"g_diario", cat:"crecimiento", mod:"dia", area:"reflexion", min:10, title:"Escribe en tu diario", desc:"Escribe al menos unas líneas en Mi diario: qué aprendiste hoy y qué harías distinto.", go:"journal", verify:{a:"diario_entrada"}},
  {id:"g_mapavida", cat:"crecimiento", mod:"dia", area:"mapavida", lvl:2, min:15, title:"Un momento de tu Mapa de vida", desc:"Registra un momento importante de tu historia y qué aprendiste de él.", go:"diario:mapaVida", verify:{a:"mapavida_momento"}},
  /* Crecimiento — semanales y mensuales */
  {id:"gw_lecciones", cat:"crecimiento", mod:"semana", area:"lecciones", min:60, nByLvl:[2,3,5], title:"Avanza {N} lecciones esta semana", desc:"Completa {N} lecciones del ICP antes del domingo. Elige el programa que más te llame.", go:"icp:inicio", verify:{a:"icp_leccion", n:"N"}},
  {id:"gw_practica", cat:"crecimiento", mod:"semana", area:"practica", min:70, title:"{N} días de práctica", nFrom:"diasCrec", desc:"Haz al menos una práctica de Tareas diarias en {N} días distintos de esta semana.", go:"diario:inicio", verify:{a:"practica", n:"N", days:true}},
  {id:"gw_conciencia", cat:"crecimiento", mod:"semana", area:"conciencia", stage:1, min:15, title:"Evalúa tu nivel de conciencia", desc:"Haz la evaluación de Nivel de conciencia en el ICP y observa en qué principio estás más fuerte y en cuál más débil.", go:"icp:principios", verify:{fn:"principios"}},
  {id:"gw_test", cat:"crecimiento", mod:"semana", area:"test", prog:"sinTest", min:20, title:"Conócete: test inicial de {P}", desc:"Haz el test inicial del programa {P}. Te da tu punto de partida para medir tu evolución.", go:"icp:{SUB}", verify:{a:"icp_test"}},
  {id:"gm_reeval", cat:"crecimiento", mod:"mes", area:"test", stage:2, min:30, title:"Mide tu evolución", desc:"Repite el test de un programa ICP que ya hiciste y compara tu resultado con el anterior.", go:"icp:inicio", verify:{a:"icp_reeval"}},
  {id:"gm_eval", cat:"crecimiento", mod:"mes", area:"lecciones", stage:2, lvl:2, min:60, title:"Cierra un programa", desc:"Aprueba la evaluación final de un programa del ICP este mes.", go:"icp:inicio", verify:{a:"icp_eval_final"}},
  {id:"gm_meditar", cat:"crecimiento", mod:"mes", area:"meditacion", min:150, nByLvl:[8,12,20], title:"{N} meditaciones este mes", desc:"Completa {N} meditaciones antes de que termine el mes.", go:"meditaciones", verify:{a:"meditacion", n:"N"}},
  /* B. Cuerpo */
  {id:"c_entreno", cat:"cuerpo", mod:"dia", area:"entreno", min:30, minByLvl:[20,30,45], title:"Entrena {MIN} minutos", desc:"Haz tu entrenamiento de hoy y regístralo en Cuerpo › Físico.", go:"cuerpo:fisico:registro", verify:{a:["entreno","entreno_extra"]}},
  {id:"c_caminar", cat:"cuerpo", mod:"dia", area:"caminar", min:20, minByLvl:[20,30,45], title:"Camina {MIN} minutos", desc:"Sal a caminar {MIN} minutos a buen ritmo. Si puedes, sin el móvil en la mano.", go:"cuerpo:fisico:registro", verify:null},
  {id:"c_movilidad", cat:"cuerpo", mod:"dia", area:"movilidad", min:10, title:"10 minutos de movilidad", desc:"Moviliza cuello, hombros, cadera y tobillos durante 10 minutos.", go:"cuerpo:fisico:registro", verify:null},
  {id:"c_fuerza", cat:"cuerpo", mod:"dia", area:"entreno", lvl:2, min:35, title:"Sesión de fuerza", desc:"Haz una sesión de fuerza (con peso o con tu cuerpo) y regístrala en Cuerpo › Físico.", go:"cuerpo:fisico:registro", verify:{a:["entreno","entreno_extra"]}},
  {id:"c_yoga", cat:"cuerpo", mod:"dia", area:"yoga", min:15, title:"Yoga o estiramientos", desc:"Dedica 15 minutos a yoga o estiramientos suaves al final del día.", go:"cuerpo:fisico:registro", verify:null},
  {id:"cw_dias", cat:"cuerpo", mod:"semana", area:"entreno", min:120, nFrom:"diasEjercicio", title:"Entrena {N} días esta semana", desc:"Registra {N} entrenamientos en días distintos antes del domingo.", go:"cuerpo:fisico:registro", verify:{a:["entreno","entreno_extra"], n:"N", days:true}},
  {id:"cm_medidas", cat:"cuerpo", mod:"mes", area:"medidas", min:10, title:"Registra tus medidas", desc:"Mide y registra peso y medidas este mes para ver tu evolución física.", go:"cuerpo:fisico:medidas", verify:{a:"medidas"}},
  /* C. Alimentación */
  {id:"a_registro", cat:"alimentacion", mod:"dia", area:"registro", min:5, title:"Registra tu alimentación", desc:"Anota lo que comes hoy en Cuerpo › Alimentación. Lo que se mide, mejora.", go:"cuerpo:alimentacion", verify:{a:"alimentacion"}},
  {id:"a_saludable", cat:"alimentacion", mod:"dia", area:"saludable", min:5, title:"Verdura o fruta en cada comida", desc:"Incorpora una ración de verdura o fruta en cada comida de hoy.", go:"cuerpo:alimentacion", verify:null},
  {id:"a_agua", cat:"alimentacion", mod:"dia", area:"hidratacion", min:2, nByLvl:[6,8,8], title:"Bebe {N} vasos de agua", desc:"Ten agua a la vista y llega a {N} vasos antes de la noche.", go:"cuerpo:alimentacion", verify:null},
  {id:"a_planifica", cat:"alimentacion", mod:"dia", area:"planificacion", min:10, title:"Planifica las comidas de mañana", desc:"Decide hoy qué vas a comer mañana y deja preparado lo que puedas.", go:"cuerpo:alimentacion", verify:null},
  {id:"a_reducir", cat:"alimentacion", mod:"dia", area:"reducir", lvl:2, min:2, title:"Un día sin ultraprocesados", desc:"Hoy evita bollería, refrescos y comida ultraprocesada. Elige comida real.", go:"cuerpo:alimentacion", verify:null},
  {id:"a_dieta", cat:"alimentacion", mod:"dia", area:"registro", lvl:2, min:5, title:"Cumple tu plan de alimentación", desc:"Sigue hoy tu plan de alimentación y márcalo como cumplido en Cuerpo › Alimentación.", go:"cuerpo:alimentacion", verify:{a:"dieta_cumplida"}},
  {id:"aw_registro", cat:"alimentacion", mod:"semana", area:"registro", min:35, nByLvl:[3,5,6], title:"Registra tu alimentación {N} días", desc:"Registra lo que comes en {N} días distintos esta semana.", go:"cuerpo:alimentacion", verify:{a:"alimentacion", n:"N", days:true}},
  /* D. Descanso y bienestar */
  {id:"d_registro", cat:"descanso", mod:"dia", area:"registro", min:2, title:"Registra cómo dormiste", desc:"Anota tus horas y la calidad de tu sueño en Cuerpo › Sueño.", go:"cuerpo:sueno", verify:{a:"sueno"}},
  {id:"d_hora", cat:"descanso", mod:"dia", area:"horario", min:2, title:"A la cama antes de las {HORA}", desc:"Prepárate para acostarte antes de las {HORA}. Un horario constante es la base de un buen descanso.", go:"cuerpo:sueno", verify:null},
  {id:"d_pantallas", cat:"descanso", mod:"dia", area:"pantallas", min:30, title:"30 minutos sin pantallas", desc:"Apaga móvil, tableta y televisión 30 minutos antes de dormir.", go:"cuerpo:sueno", verify:null},
  {id:"d_relax", cat:"descanso", mod:"dia", area:"relajacion", min:10, title:"Relájate antes de dormir", desc:"Haz una meditación o 5 minutos de respiración lenta antes de acostarte.", go:"meditaciones", verify:null},
  {id:"d_7h", cat:"descanso", mod:"dia", area:"horas", lvl:2, min:2, plusDays:1, title:"Duerme 7 horas o más", desc:"Organiza tu noche para dormir al menos 7 horas y regístralo mañana en Cuerpo › Sueño.", go:"cuerpo:sueno", verify:{a:"sueno_bueno"}},
  {id:"dw_noches", cat:"descanso", mod:"semana", area:"horas", min:15, nByLvl:[3,4,5], title:"{N} noches de buen descanso", desc:"Consigue {N} noches de 7 horas o más esta semana y regístralas.", go:"cuerpo:sueno", verify:{a:"sueno_bueno", n:"N", days:true}},
  /* E. Comunidad y contribución */
  {id:"m_aprendizaje", cat:"comunidad", mod:"dia", area:"publicar", min:10, title:"Comparte un aprendizaje", desc:"Publica en la Comunidad algo que hayas aprendido estos días y cómo lo aplicas.", go:"comunidad", verify:{a:"com_publicacion"}},
  {id:"m_experiencia", cat:"comunidad", mod:"dia", area:"publicar", lvl:2, min:10, title:"Comparte una experiencia personal", desc:"Cuenta a la Comunidad un momento de tu proceso: un logro, una dificultad o un cambio.", go:"comunidad", verify:{a:"com_publicacion"}},
  {id:"m_ayuda", cat:"comunidad", mod:"dia", area:"apoyo", min:5, title:"Anima a otra persona", desc:"Deja un comentario de apoyo sincero en la publicación de otro miembro.", go:"comunidad", verify:{a:"com_comentario"}},
  {id:"m_reconoce", cat:"comunidad", mod:"dia", area:"apoyo", min:5, title:"Reconoce el progreso de alguien", desc:"Busca a alguien que esté avanzando y díselo con un comentario concreto.", go:"comunidad", verify:{a:"com_comentario"}},
  {id:"mw_colectivo", cat:"comunidad", mod:"semana", area:"colectivo", min:30, title:"Únete a un reto colectivo", desc:"Entra en Comunidad › Retos y participa en un reto colectivo esta semana.", go:"comunidad:retos", verify:null},
  {id:"mw_mapa", cat:"comunidad", mod:"semana", area:"aporte", stage:2, min:15, title:"Aporta un recuerdo", desc:"Aporta un recuerdo al Mapa de vida de alguien que te importe.", go:"comunidad", verify:{a:"com_aporte_mapa"}},
  {id:"mm_iniciativa", cat:"comunidad", mod:"mes", area:"iniciativa", stage:3, min:30, title:"Propón una iniciativa positiva", desc:"Propón en la Comunidad una iniciativa que ayude a otras personas a crecer.", go:"comunidad", verify:null}
];
var RT_EXP_ACTION = {dia:"reto_diario", semana:"reto_semanal", mes:"reto_mensual"};
var RT_GROWTH_DAYS = {2:[1,4], 3:[0,2,4], 4:[0,1,3,5], 5:[0,1,2,3,4], 6:[0,1,2,3,4,5], 7:[0,1,2,3,4,5,6]};
var RT_EX_DAYS = {1:[2], 2:[1,4], 3:[0,2,4], 4:[0,1,3,5], 5:[0,1,2,3,4], 6:[0,1,2,3,4,5], 7:[0,1,2,3,4,5,6]};

function rtWeekday(d){ return (parseISO(d).getDay()+6)%7; }
function rtHash(s){ var h = 0; s = String(s); for(var i=0;i<s.length;i++){ h = ((h<<5)-h + s.charCodeAt(i))|0; } return Math.abs(h); }
function rtTpl(id){ return RT_TEMPLATES.filter(function(t){ return t.id===id; })[0] || null; }
function rtAnswers(){ return (state.retoCompromiso && state.retoCompromiso.answers) || null; }
function rtStartDate(){ var c = state.retoCompromiso; return (c && c.startDate) || todayISO(); }
function rtPlanDay(d){ return clamp(dayNumberFor(d||todayISO()) - dayNumberFor(rtStartDate()) + 1, 1, RT_PLAN_DAYS); }
function rtStageFor(day){ return RT_STAGES.filter(function(s){ return day>=s.from && day<=s.to; })[0] || RT_STAGES[2]; }
function rtList(){ return state.retosPlan || []; }
function rtById(id){ return rtList().filter(function(r){ return r.id===id; })[0] || null; }
function rtWeekEnd(d){ return addDaysISO(d, 6 - rtWeekday(d)); }
function rtMonthEnd(d){ var x = parseISO(d); return toISO(new Date(x.getFullYear(), x.getMonth()+1, 0)); }
function rtExpFor(mod){ var a = RT_EXP_ACTION[mod]; var def = EXP_CATALOG.actions[a] || {exp:0}; var ov = state.gamConfig && state.gamConfig.expValues; return (ov && typeof ov[a]==="number") ? ov[a] : def.exp; }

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

