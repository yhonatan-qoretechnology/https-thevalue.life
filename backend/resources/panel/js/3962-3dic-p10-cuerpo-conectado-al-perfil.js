/* ==== 3 dic · Parte 10: Cuerpo conectado al perfil ====
   - Cuerpo ya no tiene «Físico»: las medidas van en Mi perfil › Tu físico y los entrenamientos en Ejercicios.
   - Ejercicios y Nutrición abren con «Tu plan», según el programa del perfil (trainingLevel):
     Básico = solo marcar si hiciste o no la tarea del día; Intermedio = rutinas y plan de comidas
     con porciones; Avanzado = rutinas exigentes y calorías y macros.
   - Lo marcado se guarda en config/settings.profile.planChecks = {"AAAA-MM-DD": {ej:true|false, al:true|false}}. */
(function(){ for(var i = CUERPO_SUBTABS.length-1; i>=0; i--) if(CUERPO_SUBTABS[i].id==="fisico") CUERPO_SUBTABS.splice(i, 1); })();
var _p10Cuerpo = renderCuerpo;
renderCuerpo = function(){
  if(state.cuerpoSubtab==="fisico") state.cuerpoSubtab = "ejercicios";
  _p10Cuerpo();
};
renderCuerpoInicio = function(){
  var cards = [
    {id:"ejercicios", icon:"timer", title:"Ejercicios", desc:"Tu plan de movimiento según tu programa, con rutinas guiadas, temporizador y tu progreso."},
    {id:"alimentacion", icon:"utensils", title:"Nutrición", desc:"Tu plan de alimentación según tu programa: comidas, recetas, calorías y macros."},
    {id:"sueno", icon:"moon", title:"Sueño", desc:"Registra cuántas horas dormiste y la calidad de tu descanso cada noche."}
  ];
  $("#main").innerHTML = sectionTitleHTML("Cuerpo","Tu movimiento, tu alimentación y tu descanso, conectados con tu perfil. Tus medidas y tu programa se cambian en Mi perfil › Tu físico.") +
    moduleLandingGridHTML(cards).replace('class="landing-grid"', 'class="landing-grid is-3"');
  wireModuleLanding("cuerpoSubtab");
};

function p10Checks(){ return (state.settings && state.settings.profile && state.settings.profile.planChecks) || {}; }
function p10Get(d, k){ var c = p10Checks()[d]; return (c && typeof c[k]==="boolean") ? c[k] : null; }
function p10Set(d, k, v){
  var all = Object.assign({}, p10Checks()), min = addDaysISO(todayISO(), -120);
  Object.keys(all).forEach(function(x){ if(x<min) delete all[x]; });
  all[d] = Object.assign({}, all[d]); all[d][k] = v;
  saveSettingsSection('profile', Object.assign({}, state.settings.profile, {planChecks:all}));
}
function p10Auto(d, k){
  if(k==="ej") return (state.fisicoEntrenamientos||[]).some(function(e){ return e && e.date===d; });
  return tvNivel()==="avanzado" && tvNutriHasLog(d);
}
function p10Done(d, k){ var m = p10Get(d, k); return m!==null ? m : (p10Auto(d, k) ? true : null); }
function p10WeekHTML(k){
  var today = todayISO(), t = parseISO(today), dow = (t.getDay()+6)%7, mon = addDaysISO(today, -dow), n = 0, L = ["L","M","X","J","V","S","D"], h = '';
  for(var i=0; i<7; i++){
    var d = addDaysISO(mon, i), v = d>today ? null : p10Done(d, k);
    if(v===true) n++;
    h += '<span class="p10-day'+(v===true?' is-yes':(v===false?' is-no':''))+(d===today?' is-today':'')+(d>today?' is-future':'')+'"><i>'+(v===true ? iconSVG('check',12) : (v===false ? iconSVG('close',11) : ''))+'</i><small>'+L[i]+'</small></span>';
  }
  return {html:'<div class="p10-week" aria-hidden="true">'+h+'</div>', n:n};
}
function p10AskHTML(k, q, yes){
  var v = p10Done(todayISO(), k);
  return '<div class="p10-ask"><b>'+esc(q)+'</b><div class="p10-ask-b" role="group" aria-label="'+esc(q)+'">'+
    '<button type="button" class="p10-yn'+(v===true?' is-on':'')+'" data-p10-check="'+k+':1" aria-pressed="'+(v===true)+'">'+iconSVG('check',15)+'<span>'+esc(yes)+'</span></button>'+
    '<button type="button" class="p10-yn is-no'+(v===false?' is-on':'')+'" data-p10-check="'+k+':0" aria-pressed="'+(v===false)+'">'+iconSVG('close',14)+'<span>Hoy no</span></button></div></div>';
}
function p10HeadHTML(title, sub){
  var n = tvNivelInfo();
  return '<header class="p10-head"><div><span class="p10-k">'+iconSVG(n ? n.icon : 'user',13)+'<span>'+(n ? 'Programa '+esc(n.l.toLowerCase()) : 'Sin programa')+'</span></span>'+
    '<h2>'+esc(title)+'</h2><p class="sub">'+esc(sub)+'</p></div>'+
    '<button type="button" class="btn ghost p10-change" data-p10-go="perfil">'+iconSVG('edit',13)+'<span>Cambiar programa</span></button></header>';
}
function p10NoLevelHTML(what){
  return '<section class="card p10 tv-span-all">'+p10HeadHTML('Elige tu programa', 'Con tu programa armamos '+what+'. Elige Básico, Intermedio o Avanzado en Mi perfil.')+
    '<div><button type="button" class="btn primary" data-p10-go="perfil">'+iconSVG('user',14)+'<span>Ir a Mi perfil</span></button></div></section>';
}
function p10Dias(){ var a = onbAns(), r = state.retoPersonal; return Math.max(1, Math.min(7, +(r && r.ejercicio && r.ejercicio.dias) || +a.dias || 3)); }
function p10Routines(n){
  var niv = tvNivel(), np = state.nutriProfile || {}, a = onbAns(), sex = (np.sex==="hombre" || np.sex==="mujer") ? np.sex : "";
  var lv = {basico:["Principiante","Inicial"], intermedio:["Intermedio","Principiante"], avanzado:["Avanzado","Intermedio"]}[niv] || ["Principiante"];
  var goal = {perder:"quemar", ganar:"musculo", mantener:"tonificar"}[np.goal || a.goal] || "tonificar";
  var list = TV_ROUTINES.filter(function(r){ return (!sex || r.for===sex || r.for==="todos") && lv.indexOf(r.level)>=0; });
  function score(r){ return (r.level===lv[0] ? 3 : 0) + (r.goal===goal ? 2 : 0) + (sex && r.for===sex ? 1 : 0); }
  list = list.slice().sort(function(x, y){ return score(y)-score(x); });
  var out = [], seen = {};
  list.forEach(function(r){ if(out.length<n && !seen[r.goal]){ seen[r.goal] = 1; out.push(r); } });
  list.forEach(function(r){ if(out.length<n && out.indexOf(r)<0) out.push(r); });
  return out;
}
function p10RoutineRowHTML(r, label, done){
  return '<button type="button" class="p10-row'+(done?' is-done':'')+'" data-wk-open="'+esc(r.id)+'">'+
    '<span class="p10-row-n">'+(done ? iconSVG('check',14) : esc(label))+'</span>'+
    '<span class="p10-row-t"><b>'+esc(r.name)+'</b><small>'+r.minutes+' min · '+esc(r.level)+' · '+esc(r.place||'')+'</small></span>'+iconSVG('chevronRight',15)+'</button>';
}
function p10EjHTML(){
  var niv = tvNivel(); if(!niv) return p10NoLevelHTML('tus rutinas');
  var dias = p10Dias(), wk = p10WeekHTML("ej"), body;
  if(niv==="basico"){
    var idea = p10Routines(1)[0];
    body = p10AskHTML("ej", "¿Hiciste tu actividad de hoy?", "Sí, la hice")+
      (idea ? '<p class="p10-idea">Idea para hoy</p>'+p10RoutineRowHTML(idea, "·", false) : '');
  } else {
    var rs = p10Routines(dias);
    body = '<div class="p10-rows">'+rs.map(function(r, i){ return p10RoutineRowHTML(r, 'Día '+(i+1), i<wk.n); }).join('')+'</div>'+
      p10AskHTML("ej", "¿Entrenaste hoy?", "Sí, entrené")+
      (niv==="avanzado" ? '<p class="p10-note">'+iconSVG('info',13)+'<span>Apunta series y cargas en cada rutina y sigue tu avance en Progreso.</span></p>' : '');
  }
  return '<section class="card p10 tv-span-all">'+
    p10HeadHTML('Tu plan de movimiento', niv==="basico" ? 'Sin registros ni cantidades: cada día solo marcas si te moviste.' : 'Tus '+dias+' '+(dias===1?'sesión':'sesiones')+' de esta semana, elegidas por tu programa, tu objetivo y tu perfil.')+
    '<div class="p10-grid"><div class="p10-main">'+body+'</div>'+
    '<aside class="p10-side"><b class="p10-count">'+Math.min(wk.n, 7)+' de '+dias+'</b><small>'+(dias===1?'día':'días')+' esta semana</small>'+wk.html+'</aside></div></section>';
}
var P10_SLOT = {desayuno:"Desayuno", snack:"Snack", almuerzo:"Almuerzo", comida:"Comida", merienda:"Merienda", cena:"Cena"};
function p10DietPlan(){
  var a = onbAns(), np = state.nutriProfile || {};
  var id = (a.programa && a.programa!=="propia") ? a.programa : onbPlanRecommended({sex:np.sex || a.sex, goal:np.goal || a.goal});
  return TV_DIET_PLANS.filter(function(p){ return p.id===id; })[0] || TV_DIET_PLANS.filter(function(p){ return p.id==="mediterraneo"; })[0] || TV_DIET_PLANS[0];
}
function p10AlHTML(){
  var niv = tvNivel(); if(!niv) return p10NoLevelHTML('tu alimentación');
  var wk = p10WeekHTML("al"), body, sub;
  if(niv==="basico"){
    sub = 'Sin contar calorías: cada día solo marcas si comiste como te propusiste.';
    body = p10AskHTML("al", "¿Seguiste tu alimentación de hoy?", "Sí, la seguí")+
      '<p class="p10-note">'+iconSVG('info',13)+'<span>Una pauta sencilla: verdura o fruta en cada comida, agua a la vista y pocos ultraprocesados.</span></p>';
  } else if(niv==="intermedio"){
    var pl = p10DietPlan();
    sub = 'Tu plan de comidas con porciones: '+pl.name+'.';
    body = '<div class="p10-rows">'+(pl.meals||[]).map(function(m){
        var r = tvRecipe(m[1]);
        return '<div class="p10-row is-static"><span class="p10-row-n">'+iconSVG('utensils',13)+'</span><span class="p10-row-t"><b>'+esc(r ? r.name : m[1])+'</b><small>'+esc(P10_SLOT[m[0]]||m[0])+' · '+tvNum(m[2],1)+' '+(m[2]===1?'porción':'porciones')+(r && r.kcal ? ' · '+Math.round(r.kcal*m[2])+' kcal' : '')+'</small></span></div>';
      }).join('')+'</div>'+
      '<div class="p10-acts"><button type="button" class="btn" data-p10-go="planes">'+iconSVG('list',14)+'<span>Ver planes y recetas</span></button></div>'+
      p10AskHTML("al", "¿Cumpliste tu plan hoy?", "Sí, lo cumplí");
  } else {
    var t = tvNutriTargets(), tot = tvNutriTotals(tvNutriDay(todayISO()));
    sub = 'Tus calorías y macros del día, al detalle.';
    body = (t ? '<div class="p10-macros">'+[["kcal","Calorías",tot.kcal,t.kcal,""],["p","Proteína",tot.p,t.p," g"],["c","Hidratos",tot.c,t.c," g"],["f","Grasa",tot.f,t.f," g"]].map(function(x){
        var pct = Math.max(0, Math.min(100, Math.round(x[2]/x[3]*100)));
        return '<div class="p10-macro"><small>'+x[1]+'</small><b>'+Math.round(x[2])+'<i> / '+x[3]+x[4]+'</i></b><span class="p10-bar"><i style="width:'+pct+'%"></i></span></div>';
      }).join('')+'</div>'
      : '<p class="p10-note">'+iconSVG('info',13)+'<span>Para calcular tus calorías faltan tu sexo, tu altura, tu peso o tu fecha de nacimiento. Complétalos en Mi perfil.</span></p>')+
      '<div class="p10-acts"><button type="button" class="btn" data-p10-go="dieta">'+iconSVG('edit',14)+'<span>Mi dieta a medida</span></button></div>'+
      p10AskHTML("al", "¿Cumpliste tus macros hoy?", "Sí, los cumplí");
  }
  return '<section class="card p10 tv-span-all">'+p10HeadHTML('Tu plan de alimentación', sub)+
    '<div class="p10-grid"><div class="p10-main">'+body+'</div>'+
    '<aside class="p10-side"><b class="p10-count">'+wk.n+' de 7</b><small>días esta semana</small>'+wk.html+'</aside></div></section>';
}
/* «Sí, la hice» cuenta como entrenamiento del día (retos, racha y programa de hoy); «Hoy no» lo retira. */
function p10Session(yes){
  var d = todayISO(), id = "fent_chk_"+d, L = state.fisicoEntrenamientos = state.fisicoEntrenamientos || [];
  var mine = L.filter(function(x){ return x && x.id===id; })[0], other = L.some(function(x){ return x && x.date===d && x.id!==id; });
  if(yes && !mine && !other){
    var data = {date:d, exercises:[{name:"Actividad del día", sets:"1", group:"General"}], source:"check", createdAt:nowISO()};
    L.push(Object.assign({id:id, _localUpdatedAt:Date.now()}, data));
    if(state.db) uColl("fisicoEntrenamientos").doc(id).set(data).catch(function(e){ console.error(e); });
    try{ if(typeof gamAward==="function"){ gamAward("entrenamiento_"+id, gamXpValue("entrenamiento"), "Actividad del día hecha", "dumbbell"); gamChallengesRefresh(); } }catch(e){ console.error(e); }
  } else if(!yes && mine){
    state.fisicoEntrenamientos = L.filter(function(x){ return x!==mine; });
    if(state.db) uColl("fisicoEntrenamientos").doc(id).delete().catch(function(e){ console.error(e); });
    try{ if(typeof gamChallengesRefresh==="function") gamChallengesRefresh(); }catch(e){}
  }
}
var _p10Cat = tvWkCatalogHTML;
tvWkCatalogHTML = function(){ return p10EjHTML() + _p10Cat(); };
var _p10Today = tvNutriTodayHTML;
tvNutriTodayHTML = function(){ return p10AlHTML() + _p10Today(); };
document.addEventListener('click', function(e){
  var t = e.target && e.target.closest ? e.target : null; if(!t) return;
  var c = t.closest('[data-p10-check]');
  if(c){
    var p = c.getAttribute('data-p10-check').split(':'), v = p[1]==="1", cur = p10Get(todayISO(), p[0]);
    if(cur===v) return;
    p10Set(todayISO(), p[0], v);
    if(p[0]==="ej") p10Session(v);
    tvToast(v ? 'Anotado. ¡Bien hecho!' : 'Anotado. Mañana es otro día.', 'ok');
    if(state.activeTab==="cuerpo") renderCuerpo();
    return;
  }
  var g = t.closest('[data-p10-go]');
  if(g){
    var to = g.getAttribute('data-p10-go');
    if(to==="perfil"){ tvGo("config", {configSection:"perfil"}); window.scrollTo(0, 0); setTimeout(function(){ var el = document.querySelector('[data-pf-card="fisico"]'); if(el) el.scrollIntoView({block:'center'}); }, 400); }
    else { state.nutriSubtab = to; renderCuerpo(); window.scrollTo(0, 0); }
  }
});

