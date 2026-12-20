/* ==== 18 dic · Ejercicio: Sugerencias, Mis rutinas, Registro y Progreso ====
   - Sugerencias: las rutinas que propone la plataforma (tu plan según tu programa + el catálogo).
   - Mis rutinas: solo tus rutinas. Sin sugerencias y sin «¿Entrenaste hoy?».
   - Registro: el día que eliges arriba. «¿Hiciste ejercicio?», y lo que hiciste de verdad: una rutina
     tuya o sugerida (que puedes editar: menos series, otro peso…), ejercicios sueltos u otra
     actividad (caminar, correr, yoga…). Muestra las calorías aproximadas.
   - Progreso: días entrenados, constancia, rutinas hechas, evolución de pesos, series y
     repeticiones, y comparación con el periodo anterior.
   - En «Crea tu rutina» cada serie se anota por separado (repeticiones, peso e intensidad).
   Los entrenamientos se guardan donde siempre (fisicoEntrenamientos). Campos nuevos: k, setList,
   activity, intensity y source "registro". */

TV_WK_TABS.length = 0;
TV_WK_TABS.push({id:"rutinas", label:"Sugerencias", icon:"sparkles"}, {id:"mias", label:"Mis rutinas", icon:"edit"},
  {id:"registro", label:"Registro", icon:"calendar"}, {id:"progreso", label:"Progreso", icon:"chart"});

/* ---------- Plan sugerido: sin «¿Entrenaste hoy?» (eso va en Registro) ---------- */
var _e18P10Ej = p10EjHTML;
p10EjHTML = function(){
  return _e18P10Ej().replace(/<div class="p10-ask">[\s\S]*?<\/div><\/div>/,
    '<div class="e18-plan-cta"><span>'+iconSVG('calendar',15)+'¿Ya entrenaste? Anótalo en tu registro del día.</span><button type="button" class="btn" data-e18-go="registro">'+iconSVG('edit',14)+'<span>Ir a Registro</span></button></div>')
    .replace(/<p class="p10-note">[\s\S]*?<\/p>/, '');
};

/* ---------- Vistas ---------- */
var _e18Cat = tvWkCatalogHTML;
tvWkCatalogHTML = function(){
  var v = state.wkSubtab || "rutinas";
  if(v==="mias") return e18MineHTML();
  if(v==="registro") return e18LogHTML();
  return _e18Cat();
};
function e18MineHTML(){
  if(state.db && !state.wkCustomLoaded) return '<div class="tv-span-all">'+loadingOrStuckCard("Mis rutinas", true)+'</div>';
  var list = tvWkCustomList().slice().sort(function(a, b){ return String(b.updatedAt||"").localeCompare(String(a.updatedAt||"")); }), w = tvBodyWeight();
  var head = '<section class="card e18-mine-h tv-span-all"><div><h2>Mis rutinas</h2><p class="sub">Crea y guarda tus propias rutinas para usarlas cuando quieras. Lo que haces cada día se anota en Registro.</p></div>'+
    '<button type="button" class="btn primary" data-wk-build>'+iconSVG('plus',14)+'<span>Crear rutina</span></button></section>';
  if(!list.length) return head+'<div class="card tv-wk-mine-empty tv-span-all">'+
      '<span class="tv-wk-mine-ic" aria-hidden="true">'+iconSVG('dumbbell',26)+'</span>'+
      '<h2>Aún no tienes rutinas</h2>'+
      '<p class="sub">Elige la parte del cuerpo y los ejercicios, y anota cada serie con su peso y sus repeticiones.</p>'+
      '<button type="button" class="btn primary" data-wk-build>'+iconSVG('plus',14)+'<span>Crear mi primera rutina</span></button></div>';
  return head+'<p class="tv-wk-count tv-span-all">'+list.length+(list.length===1 ? ' rutina tuya' : ' rutinas tuyas')+'</p>'+
    '<div class="tv-body-block tv-span-all tv-routine-grid">'+list.map(function(c, i){ return tvWkCardHTML(tvWkCustomRoutine(c), i, w); }).join('')+'</div>';
}

/* ---------- Series una a una ---------- */
var _e18NewItem = tvWBNewItem;
tvWBNewItem = function(k){ return e18EnsureSets(_e18NewItem(k)); };
function e18EnsureSets(it){
  var ex = TV_EX[it.k] || {};
  if(!Array.isArray(it.setList) || !it.setList.length){
    it.setList = [];
    for(var i=0; i<Math.max(1, +it.sets||1); i++) it.setList.push(ex.t==="time" ? {secs:+it.secs||30, kg:+it.kg||0} : {reps:+it.reps||10, kg:+it.kg||0});
  }
  e18SyncItem(it);
  return it;
}
function e18SyncItem(it){
  var ex = TV_EX[it.k] || {}, L = it.setList || [];
  it.sets = L.length;
  if(L.length){
    if(ex.t==="time") it.secs = +L[0].secs || 0; else it.reps = +L[0].reps || 0;
    it.kg = L.reduce(function(m, s){ return Math.max(m, +s.kg||0); }, 0);
  }
}
var _e18FromRoutine = tvWBFromRoutine;
tvWBFromRoutine = function(r){
  var items = _e18FromRoutine(r), lists = r.exSets || [];
  return items.map(function(it, i){ if(lists[i] && lists[i].length) it.setList = JSON.parse(JSON.stringify(lists[i])); return e18EnsureSets(it); });
};
var _e18CustomRoutine = tvWkCustomRoutine;
tvWkCustomRoutine = function(c){
  var r = _e18CustomRoutine(c);
  r.exSets = (c.items||[]).filter(function(it){ return TV_EX[it.k]; }).map(function(it){ return it.setList || null; });
  return r;
};
var _e18ItemCalc = tvWkItemCalc;
tvWkItemCalc = function(it, idx, n, intensity, kg){
  var ex = TV_EX[it.k]; if(!ex) return {sec:0, kcal:0, met:0};
  if(!Array.isArray(it.setList) || !it.setList.length) return _e18ItemCalc(it, idx, n, intensity, kg);
  var L = it.setList, work = 0, kcal = 0, metMin = 0;
  L.forEach(function(s){
    var sec = ex.t==="time" ? (+s.secs||0) : (+s.reps||0)*TV_WK_REP_S, met = tvWkMet(ex, s.int || intensity);
    work += sec; kcal += tvKcal(met, kg, sec/60); metMin += met*sec/60;
  });
  var rest = (idx===n-1 ? Math.max(0, L.length-1) : L.length)*(+it.rest||0) + (idx ? TV_WK_SWITCH_S : 0), rmet = tvWkMet(ex, intensity);
  kcal += tvKcal(rmet, kg, rest/60); metMin += rmet*rest/60;
  var total = work + rest;
  return {sec:total, met:total ? metMin/(total/60) : rmet, kcal:kcal};
};
var _e18Calc = tvWkCalc;
tvWkCalc = function(items, intensity, kg){
  var c = _e18Calc(items, intensity, kg);
  var reps = 0, volume = 0, sets = 0;
  items.forEach(function(it){
    var ex = TV_EX[it.k]; if(!ex) return;
    if(Array.isArray(it.setList) && it.setList.length){
      sets += it.setList.length;
      if(ex.t!=="time") it.setList.forEach(function(s){ reps += +s.reps||0; if(ex.w && +s.kg>0) volume += (+s.reps||0)*(+s.kg); });
    } else {
      sets += +it.sets||0;
      if(ex.t!=="time"){ reps += it.sets*it.reps; if(ex.w && +it.kg>0) volume += it.sets*it.reps*it.kg; }
    }
  });
  c.sets = sets; c.reps = reps; c.volume = volume;
  return c;
};
var E18_INT = [["suave","Suave"],["media","Moderada"],["intensa","Intensa"]];
tvWBItemHTML = function(it, i){
  e18EnsureSets(it);
  var ex = TV_EX[it.k], n = tvWB.items.length, kg = tvBodyWeight().kg, c = tvWkItemCalc(it, i, n, tvWB.intensity, kg);
  var unit = ex.u==="min" ? 'Minutos' : ex.t==="time" ? 'Segundos' : 'Reps';
  var rows = it.setList.map(function(s, j){
    var amount = ex.u==="min" ? Math.round((+s.secs||0)/60) : ex.t==="time" ? (+s.secs||0) : (+s.reps||0);
    return '<tr><th scope="row">'+(j+1)+'</th>'+
      '<td><input type="number" inputmode="numeric" min="0" step="'+(ex.t==="time" && ex.u!=="min" ? 5 : 1)+'" value="'+amount+'" data-wbs-f="'+i+'|'+j+'|'+(ex.u==="min" ? 'min' : ex.t==="time" ? 'secs' : 'reps')+'" aria-label="'+esc(unit+' de la serie '+(j+1))+'"></td>'+
      (ex.w ? '<td><input type="number" inputmode="decimal" min="0" max="500" step="0.5" placeholder="—" value="'+(+s.kg>0 ? s.kg : '')+'" data-wbs-f="'+i+'|'+j+'|kg" aria-label="'+esc('Peso de la serie '+(j+1))+'"></td>' : '')+
      '<td><select data-wbs-f="'+i+'|'+j+'|int" aria-label="'+esc('Intensidad de la serie '+(j+1))+'">'+E18_INT.map(function(o){ return '<option value="'+o[0]+'"'+((s.int||tvWB.intensity)===o[0] ? ' selected' : '')+'>'+o[1]+'</option>'; }).join('')+'</select></td>'+
      '<td>'+(it.setList.length>1 ? '<button type="button" class="tv-iconbtn" data-wbs-del="'+i+'|'+j+'" aria-label="'+esc('Quitar la serie '+(j+1))+'">'+iconSVG('close',12)+'</button>' : '')+'</td></tr>';
  }).join('');
  return '<li class="tv-wb-item e18-item" data-wb-item="'+i+'">'+
    '<div class="tv-wb-item-top"><span class="tv-wb-n">'+(i+1)+'</span>'+
      '<span class="tv-wb-item-name"><b>'+esc(ex.n)+'</b><small>'+esc(tvWBPartLabel(ex.g))+' · '+esc(TV_EQUIP[ex.e] || '')+'</small></span>'+
      '<span class="tv-wb-ord"><button type="button" class="tv-iconbtn" data-wb-move="'+i+'|-1"'+(i ? '' : ' disabled')+' aria-label="Subir '+esc(ex.n)+'">'+iconSVG('arrowUp',14)+'</button>'+
        '<button type="button" class="tv-iconbtn tv-wb-down" data-wb-move="'+i+'|1"'+(i<n-1 ? '' : ' disabled')+' aria-label="Bajar '+esc(ex.n)+'">'+iconSVG('arrowUp',14)+'</button>'+
        '<button type="button" class="tv-iconbtn" data-wb-del="'+i+'" aria-label="Quitar '+esc(ex.n)+'">'+iconSVG('close',14)+'</button></span></div>'+
    '<table class="e18-sets"><thead><tr><th scope="col">Serie</th><th scope="col">'+unit+'</th>'+(ex.w ? '<th scope="col">Peso (kg)</th>' : '')+'<th scope="col">Intensidad</th><th scope="col"><span class="tv-sr">Quitar</span></th></tr></thead><tbody>'+rows+'</tbody></table>'+
    '<div class="e18-item-f"><button type="button" class="tv-link" data-wbs-add="'+i+'">'+iconSVG('plus',13)+'<span>Añadir serie</span></button>'+
      (it.setList.length>1 || i<n-1 ? '<label class="e18-rest"><span>Descanso</span><select data-wb-f="'+i+'|rest">'+TV_WB_RESTS.map(function(s){ return '<option value="'+s+'"'+(+it.rest===s ? ' selected' : '')+'>'+(s ? (s>=60 && s%60===0 ? (s/60)+' min' : s>=60 ? Math.floor(s/60)+' min '+(s%60)+' s' : s+' s') : 'Sin descanso')+'</option>'; }).join('')+'</select></label>' : '')+
      '<p class="tv-wb-item-calc" data-wb-calc="'+i+'">≈ '+tvNum(c.sec/60, 1)+' min · '+Math.round(c.kcal)+' kcal</p></div>'+
  '</li>';
};
var _e18OnInput = tvWBOnInput;
tvWBOnInput = function(e){
  var t = e.target; if(!tvWB || !t.getAttribute) return;
  var f = t.getAttribute('data-wbs-f');
  if(f){
    var sp = f.split('|'), it = tvWB.items[+sp[0]], s = it && it.setList[+sp[1]], field = sp[2]; if(!s) return;
    if(field==="int"){ s.int = t.value; }
    else {
      var raw = String(t.value).replace(',', '.'); if(raw==="" && field!=="kg") return;
      var v = raw==="" ? 0 : parseFloat(raw); if(!isFinite(v)) return;
      if(field==="min") s.secs = Math.max(1, Math.min(240, Math.round(v)))*60;
      else if(field==="secs") s.secs = Math.max(5, Math.min(1800, Math.round(v)));
      else if(field==="reps") s.reps = Math.max(0, Math.min(200, Math.round(v)));
      else if(field==="kg") s.kg = Math.max(0, Math.min(500, Math.round(v*10)/10));
    }
    e18SyncItem(it); tvWBRenderStats(); return;
  }
  return _e18OnInput(e);
};
var _e18OnClick = tvWBOnClick;
tvWBOnClick = function(e){
  var t = e.target && e.target.closest ? e.target : null; if(!t || !tvWB) return;
  var b;
  if((b = t.closest('[data-wbs-add]'))){
    var i = +b.getAttribute('data-wbs-add'), it = tvWB.items[i]; if(!it) return;
    var last = it.setList[it.setList.length-1] || {};
    if(it.setList.length>=20) return;
    it.setList.push(JSON.parse(JSON.stringify(last))); e18SyncItem(it);
    tvWBRenderItems(); tvWBRenderStats();
    var inp = document.querySelector('[data-wb-item="'+i+'"] tbody tr:last-child input'); if(inp) try{ inp.focus({preventScroll:true}); }catch(err){}
    return;
  }
  if((b = t.closest('[data-wbs-del]'))){
    var sp = b.getAttribute('data-wbs-del').split('|'), it2 = tvWB.items[+sp[0]]; if(!it2 || it2.setList.length<2) return;
    it2.setList.splice(+sp[1], 1); e18SyncItem(it2); tvWBRenderItems(); tvWBRenderStats(); return;
  }
  if(t.closest('[data-wbl-save]')){ e18LogSave(); return; }
  if(t.closest('[data-wb-save]') && tvWB.mode==="log"){ e18LogSave(); return; }
  return _e18OnClick(e);
};
/* Guardar rutina con sus series */
tvWBSave = function(start){
  var err = document.getElementById('tv-wb-err');
  if(!tvWB.items.length){ if(err) err.textContent = 'Añade al menos un ejercicio a tu rutina.'; return; }
  var now = nowISO(), name = (tvWB.name || "").trim() || ("Mi rutina " + (tvWkCustomList().length + 1));
  var c = {id:tvWB.id || ("mine_"+Date.now().toString(36)+Math.floor(Math.random()*1296).toString(36)), name:name.slice(0, 50), intensity:tvWB.intensity,
    items:tvWB.items.map(e18ItemOut), createdAt:tvWB.created || now, updatedAt:now};
  var list = tvWkCustomList().filter(function(x){ return x.id!==c.id; });
  list.push(c); state.wkCustom = list; state.wkCustomLoaded = true;
  tvWkCustomPersist();
  var editing = !!tvWB.id;
  tvModalClose(true);
  if(start){ tvWkStart(c.id); return; }
  tvToast(editing ? 'Rutina guardada.' : 'Rutina creada: la tienes en «Mis rutinas».', 'ok');
  if(state.activeTab==="cuerpo" && state.cuerpoSubtab==="ejercicios"){ state.wkSubtab = "mias"; renderEjercicios(); }
};
function e18ItemOut(it){
  e18SyncItem(it);
  var ex = TV_EX[it.k], o = {k:it.k, sets:it.sets, rest:+it.rest||0};
  if(ex.t==="time") o.secs = it.secs; else o.reps = it.reps;
  if(+it.kg>0) o.kg = +it.kg;
  o.setList = (it.setList||[]).map(function(s){ var x = {}; if(ex.t==="time") x.secs = +s.secs||0; else x.reps = +s.reps||0; if(+s.kg>0) x.kg = +s.kg; if(s.int) x.int = s.int; return x; });
  return o;
}

/* ---------- Registro del día ---------- */
var E18_ACTS = [
  {id:"caminar", l:"Caminar", icon:"mueve", met:[3.0,4.3,5.0]},
  {id:"correr", l:"Correr", icon:"flame", met:[7.0,9.8,11.5]},
  {id:"bici", l:"Bicicleta", icon:"activity", met:[4.0,6.8,8.0]},
  {id:"nadar", l:"Nadar", icon:"drop", met:[5.8,8.3,9.8]},
  {id:"yoga", l:"Yoga o estiramientos", icon:"leaf", met:[2.3,2.5,3.0]},
  {id:"movilidad", l:"Movilidad", icon:"leaf", met:[2.3,2.3,2.8]},
  {id:"bailar", l:"Bailar", icon:"music", met:[4.5,5.5,7.8]},
  {id:"deporte", l:"Deporte (fútbol, tenis…)", icon:"trophy", met:[5.0,7.0,8.0]},
  {id:"senderismo", l:"Senderismo", icon:"compass", met:[5.3,6.0,7.8]},
  {id:"otra", l:"Otra actividad", icon:"dumbbell", met:[3.0,4.5,6.0]}
];
function e18Act(id){ return E18_ACTS.filter(function(a){ return a.id===id; })[0] || null; }
function e18DaySessions(d){ return (state.fisicoEntrenamientos||[]).filter(function(e){ return e && e.date===d && String(e.id||"").indexOf("fent_chk_")!==0; }); }
function e18Placeholder(d){ return (state.fisicoEntrenamientos||[]).filter(function(e){ return e && e.id==="fent_chk_"+d; })[0] || null; }
function e18Persist(entry){
  var L = state.fisicoEntrenamientos = state.fisicoEntrenamientos || [], i = -1;
  L.forEach(function(x, j){ if(x && x.id===entry.id) i = j; });
  var data = JSON.parse(JSON.stringify(entry)); delete data.id; delete data._localUpdatedAt;
  var local = Object.assign({}, entry, {_localUpdatedAt:Date.now()});
  if(i>=0) L[i] = local; else L.push(local);
  if(state.db) uColl("fisicoEntrenamientos").doc(entry.id).set(data).catch(function(e){ console.error("workout save failed", e); });
}
function e18Remove(id){
  state.fisicoEntrenamientos = (state.fisicoEntrenamientos||[]).filter(function(x){ return x && x.id!==id; });
  if(state.db) uColl("fisicoEntrenamientos").doc(id).delete().catch(function(e){ console.error(e); });
}
function e18Mark(d, yes){
  p10Set(d, "ej", yes);
  var ph = e18Placeholder(d), real = e18DaySessions(d).length;
  if(yes && !ph && !real){
    e18Persist({id:"fent_chk_"+d, date:d, exercises:[{name:"Actividad del día", sets:"1", group:"General"}], source:"check", createdAt:nowISO()});
    try{ gamAward("entrenamiento_fent_chk_"+d, gamXpValue("entrenamiento"), "Actividad del día hecha", "dumbbell"); }catch(e){}
  } else if(!yes && ph) e18Remove(ph.id);
  try{ gamChallengesRefresh(); }catch(e){}
}
function e18AfterSave(entry, isNew){
  var ph = e18Placeholder(entry.date); if(ph) e18Remove(ph.id);
  p10Set(entry.date, "ej", true);
  if(isNew) try{ gamAward("entrenamiento_"+entry.id, gamXpValue("entrenamiento"), "Entrenamiento registrado", "dumbbell"); gamChallengesRefresh(); }catch(e){ console.error(e); }
}
function e18SessionLine(e){
  if(e.activity){ var a = e18Act(e.activity); return (a ? a.l : 'Actividad')+(e.minutes ? ' · '+e.minutes+' min' : ''); }
  return (e.exercises||[]).map(function(x){
    var L = x.setList, s;
    if(L && L.length){
      var kgs = L.map(function(z){ return +z.kg||0; }).filter(Boolean), reps = L.map(function(z){ return z.reps!=null ? z.reps : (z.secs ? z.secs+' s' : ''); });
      s = L.length+' series ('+reps.join(', ')+')'+(kgs.length ? ' · '+(Math.min.apply(null, kgs)===Math.max.apply(null, kgs) ? tvNum(kgs[0], 1) : tvNum(Math.min.apply(null, kgs), 1)+'–'+tvNum(Math.max.apply(null, kgs), 1))+' kg' : '');
    } else s = (x.reps || x.secs ? (x.sets ? x.sets+' × ' : '')+(x.reps ? x.reps : x.secs+' s') : (x.sets ? x.sets+(+x.sets===1 ? ' serie' : ' series') : ''))+(x.kg ? ' · '+tvNum(+x.kg, 1)+' kg' : '');
    return x.name+(s.trim() ? ': '+s : '');
  }).join(' · ');
}
function e18LogHTML(){
  if(!state.fisicoEntrenamientosLoaded && state.db) return '<div class="tv-span-all">'+loadingOrStuckCard("Tu registro", true)+'</div>';
  var d = state.selectedDate, list = e18DaySessions(d), flag = p10Get(d, "ej"), yes = list.length ? true : (flag===true || !!e18Placeholder(d) ? true : flag===false ? false : null);
  var totMin = list.reduce(function(a, e){ return a+(+e.minutes||0); }, 0), totK = list.reduce(function(a, e){ return a+(+e.kcal||0); }, 0);
  var mine = tvWkCustomList(), sug = p10Routines(4);
  var html = '<section class="card e18-log tv-span-all">'+
    '<header class="e18-log-h"><div><h2>Registro del '+esc(fmtDateLong(d))+'</h2><p class="sub">Anota lo que hiciste de verdad. Usa las flechas de arriba para cambiar de día.</p></div>'+
      (list.length ? '<div class="e18-tot"><span><b>'+list.length+'</b>'+(list.length===1 ? ' sesión' : ' sesiones')+'</span><span><b>'+Math.round(totMin)+'</b> min</span><span><b>≈'+Math.round(totK)+'</b> kcal</span></div>' : '')+'</header>'+
    '<div class="e18-q"><b>¿Hiciste ejercicio este día?</b>'+
      (list.length ? '<p class="e18-yes">'+iconSVG('check',14)+'<span>Sí: tienes '+(list.length===1 ? 'un entrenamiento registrado' : list.length+' entrenamientos registrados')+'.</span></p>'
        : s18YN('data-e18-did', yes, 'Sí, hice ejercicio', 'No hice'))+'</div>';
  if(yes===false && !list.length){
    html += '<p class="e18-rest-note">'+iconSVG('moon',14)+'<span>Anotado como día de descanso. Descansar también es parte del entrenamiento.</span></p></section>';
    return html;
  }
  if(yes || list.length){
    html += '<div class="e18-add"><h3>Selecciona los ejercicios que vas a trabajar o que trabajaste hoy</h3>'+
      '<p class="sub">Elige una rutina y ajústala a lo que hiciste, o anota ejercicios sueltos u otra actividad.</p>'+
      '<div class="e18-ways">'+
        '<button type="button" class="e18-way" data-e18-free>'+iconSVG('dumbbell',20)+'<b>Ejercicios sueltos</b><small>Elige cada ejercicio y anota tus series</small></button>'+
        '<button type="button" class="e18-way" data-e18-act>'+iconSVG('mueve',20)+'<b>Otra actividad</b><small>Caminar, correr, bici, yoga, deporte…</small></button>'+
      '</div>'+
      (mine.length ? '<p class="e18-lbl">De Mis rutinas</p><div class="e18-chips">'+mine.map(function(c){ return '<button type="button" class="e18-chip" data-e18-from="'+esc(c.id)+'">'+iconSVG('edit',13)+'<span>'+esc(c.name)+'</span></button>'; }).join('')+'</div>' : '')+
      (sug.length ? '<p class="e18-lbl">De Sugerencias</p><div class="e18-chips">'+sug.map(function(r){ return '<button type="button" class="e18-chip" data-e18-from="'+esc(r.id)+'">'+iconSVG('sparkles',13)+'<span>'+esc(r.name)+'</span></button>'; }).join('')+
        '<button type="button" class="e18-chip is-more" data-e18-go="rutinas">'+iconSVG('search',13)+'<span>Ver todas</span></button></div>' : '')+
    '</div>';
  } else {
    html += '<p class="e18-hint">'+iconSVG('info',14)+'<span>Responde para anotar tu día. Si hiciste ejercicio, podrás elegir qué hiciste.</span></p>';
  }
  if(list.length){
    html += '<div class="e18-list"><h3>Lo que registraste</h3><ul>'+list.map(function(e){
      var a = e.activity ? e18Act(e.activity) : null;
      return '<li><span class="e18-li-ic">'+iconSVG(a ? a.icon : (e.routineId ? 'timer' : 'dumbbell'), 16)+'</span>'+
        '<div class="e18-li-tx"><b>'+esc(e.routineName || (a ? a.l : 'Entrenamiento'))+'</b><small>'+esc(e18SessionLine(e))+'</small></div>'+
        '<span class="e18-li-n">'+(e.minutes ? '<span><b>'+Math.round(e.minutes)+'</b> min</span>' : '')+(e.kcal ? '<span><b>≈'+Math.round(e.kcal)+'</b> kcal</span>' : '')+'</span>'+
        '<span class="e18-li-act"><button type="button" class="tv-iconbtn" data-e18-edit="'+esc(e.id)+'" aria-label="Editar">'+iconSVG('edit',14)+'</button>'+
        '<button type="button" class="tv-iconbtn" data-e18-del="'+esc(e.id)+'" aria-label="Eliminar">'+iconSVG('trash',14)+'</button></span></li>';
    }).join('')+'</ul></div>';
  }
  html += '<p class="tv-body-note">'+iconSVG('info',13)+'<span>Calorías aproximadas para '+tvNum(tvBodyWeight().kg, 1)+' kg, con los valores MET del Compendio de Actividades Físicas.</span></p></section>';
  return html;
}
/* El constructor en modo «registro»: lo que hiciste ese día, no una rutina nueva */
function e18LogBuilder(opts){
  opts = opts || {};
  var entry = opts.entryId ? (state.fisicoEntrenamientos||[]).filter(function(x){ return x.id===opts.entryId; })[0] : null;
  tvWkBuilder(opts.from && !entry ? {from:opts.from} : {});
  if(!tvWB) return;
  tvWB.mode = "log"; tvWB.date = entry ? entry.date : state.selectedDate; tvWB.entryId = entry ? entry.id : null;
  tvWB.routineId = entry ? (entry.routineId || null) : (opts.from || null);
  var r = opts.from ? tvRoutine(opts.from) : null;
  tvWB.routineName = entry ? (entry.routineName || "") : (r ? r.name : "");
  tvWB.name = tvWB.routineName;
  if(entry){
    tvWB.intensity = entry.intensity || "media";
    tvWB.items = (entry.exercises||[]).filter(function(x){ return x.k && TV_EX[x.k]; }).map(function(x){
      var ex = TV_EX[x.k], it = {k:x.k, sets:+x.sets||1, rest:+x.rest||60, kg:+x.kg||0};
      if(ex.t==="time") it.secs = +x.secs||30; else it.reps = +x.reps||10;
      if(x.setList && x.setList.length) it.setList = JSON.parse(JSON.stringify(x.setList));
      return e18EnsureSets(it);
    });
  }
  var card = document.getElementById('tv-wb');
  if(card){
    var h = card.querySelector('#tv-modal-title'); if(h) h.textContent = entry ? 'Editar lo que hice' : 'Lo que hice el '+fmtDateLong(tvWB.date);
    var sub = card.querySelector('.tv-wb-head .sub'); if(sub) sub.textContent = 'Ajusta cada serie a lo que hiciste de verdad: repeticiones, peso e intensidad. Te mostramos el tiempo y las calorías aproximadas.';
    var nm = card.querySelector('.tv-wb-name span'); if(nm) nm.textContent = 'Nombre (opcional)';
    var inp = card.querySelector('#tv-wb-name'); if(inp){ inp.value = tvWB.name; inp.placeholder = 'Por ejemplo: Pierna en el gimnasio'; }
    var t1 = card.querySelector('#tv-wb-pick-t'); if(t1) t1.textContent = 'Selecciona los ejercicios que vas a trabajar o que trabajaste hoy';
    var t2 = card.querySelector('#tv-wb-mine-t'); if(t2) t2.textContent = 'Anota cada serie como la hiciste';
    var wk = card.querySelector('#tv-wb-week'); if(wk) wk.hidden = true;
    var acts = card.querySelector('.tv-wb-actions');
    if(acts) acts.innerHTML = '<label class="e18-also"><input type="checkbox" id="e18-also"'+(tvWB.routineId ? '' : '')+'><span>Guardarla también en Mis rutinas</span></label>'+
      '<button type="button" class="btn ghost" data-tv-modal-close>Cancelar</button>'+
      '<button type="button" class="btn primary" data-wbl-save>'+iconSVG('check',14)+'<span>'+(entry ? 'Guardar cambios' : 'Guardar en mi registro')+'</span></button>';
    if(tvWB.items.length){ var g0 = (TV_EX[tvWB.items[0].k] || {}).g; if(g0) tvWB.part = g0; }
    tvWBRenderAll();
  }
}
function e18LogSave(){
  var err = document.getElementById('tv-wb-err');
  if(!tvWB.items.length){ if(err) err.textContent = 'Añade al menos un ejercicio.'; return; }
  var w = tvBodyWeight(), c = tvWkCalc(tvWB.items, tvWB.intensity, w.kg), d = tvWB.date || state.selectedDate, isNew = !tvWB.entryId;
  var name = (tvWB.name || "").trim();
  var entry = {id:tvWB.entryId || ("fent_"+Date.now()+"_"+Math.floor(Math.random()*999)), date:d,
    exercises:tvWB.items.map(function(it){
      var o = e18ItemOut(it), ex = TV_EX[it.k];
      o.name = ex.n; o.group = TV_WK_GROUP_MAP[ex.g] || ex.g; o.part = ex.g; o.sets = String(o.sets); if(o.reps!=null) o.reps = String(o.reps);
      return o;
    }),
    routineId:tvWB.routineId || null, routineName:name || (tvWB.items.length===1 ? TV_EX[tvWB.items[0].k].n : 'Entrenamiento'),
    minutes:Math.max(1, Math.round(c.minutes)), kcal:Math.round(c.kcal), volume:Math.round(c.volume||0), intensity:tvWB.intensity, source:"registro", manual:true, createdAt:nowISO()};
  if(!entry.routineId) delete entry.routineId;
  e18Persist(entry); e18AfterSave(entry, isNew);
  var also = document.getElementById('e18-also');
  if(also && also.checked){
    var now = nowISO(), cr = {id:"mine_"+Date.now().toString(36)+Math.floor(Math.random()*1296).toString(36), name:(name || ("Mi rutina "+(tvWkCustomList().length+1))).slice(0, 50), intensity:tvWB.intensity,
      items:tvWB.items.map(e18ItemOut), createdAt:now, updatedAt:now};
    state.wkCustom = tvWkCustomList().concat([cr]); state.wkCustomLoaded = true; tvWkCustomPersist();
  }
  tvModalClose(true);
  tvToast((isNew ? 'Anotado: ' : 'Cambios guardados: ')+entry.routineName+' · '+entry.minutes+' min · ≈'+entry.kcal+' kcal.', 'ok');
  if(state.activeTab==="cuerpo" && state.cuerpoSubtab==="ejercicios"){ state.wkSubtab = "registro"; renderEjercicios(); }
}
/* Otra actividad (caminar, correr, yoga…) */
function e18ActModal(entryId){
  var entry = entryId ? (state.fisicoEntrenamientos||[]).filter(function(x){ return x.id===entryId; })[0] : null;
  var st = {act:entry ? entry.activity : "caminar", min:entry ? (+entry.minutes||30) : 30, int:entry ? (entry.intensity||"media") : "media", note:entry ? (entry.note||"") : ""};
  var card = tvModalOpen('<div class="e18-am"><h2 id="tv-modal-title">'+(entry ? 'Editar actividad' : '¿Qué actividad hiciste?')+'</h2>'+
    '<p class="sub">Del '+esc(fmtDateLong(entry ? entry.date : state.selectedDate))+'. Calculamos las calorías aproximadas.</p>'+
    '<div class="e18-am-acts" role="radiogroup" aria-label="Actividad">'+E18_ACTS.map(function(a){ return '<button type="button" role="radio" data-e18-am="'+a.id+'">'+iconSVG(a.icon,16)+'<span>'+esc(a.l)+'</span></button>'; }).join('')+'</div>'+
    '<div class="e18-am-row"><span class="e18-am-l">Minutos</span><div class="tv-mc-stepper"><button type="button" data-e18-amstep="-5" aria-label="Menos">−</button><input type="number" id="e18-am-min" min="1" max="600" inputmode="numeric" value="'+st.min+'" aria-label="Minutos"><button type="button" data-e18-amstep="5" aria-label="Más">+</button></div></div>'+
    '<div class="e18-am-row"><span class="e18-am-l">Intensidad</span><div class="tv-seg2 sm" role="radiogroup" aria-label="Intensidad">'+E18_INT.map(function(o){ return '<button type="button" role="radio" data-e18-amint="'+o[0]+'">'+o[1]+'</button>'; }).join('')+'</div></div>'+
    '<label class="field">Nota (opcional)<input type="text" id="e18-am-note" maxlength="120" value="'+esc(st.note)+'" placeholder="Por ejemplo: 5 km por el parque"></label>'+
    '<div class="e18-am-f"><p id="e18-am-k" aria-live="polite"></p><div><button type="button" class="btn ghost" data-tv-modal-close>Cancelar</button>'+
    '<button type="button" class="btn primary" data-e18-amsave>'+iconSVG('check',14)+'<span>'+(entry ? 'Guardar cambios' : 'Guardar en mi registro')+'</span></button></div></div></div>', {});
  function paint(){
    $all('[data-e18-am]', card).forEach(function(b){ var on = b.getAttribute('data-e18-am')===st.act; b.classList.toggle('is-on', on); b.setAttribute('aria-checked', String(on)); });
    $all('[data-e18-amint]', card).forEach(function(b){ var on = b.getAttribute('data-e18-amint')===st.int; b.classList.toggle('active', on); b.setAttribute('aria-checked', String(on)); });
    var a = e18Act(st.act), i = (TV_WK_INT[st.int] || TV_WK_INT.media).i, kcal = Math.round(tvKcal(a.met[i], tvBodyWeight().kg, st.min));
    var k = card.querySelector('#e18-am-k'); if(k) k.innerHTML = '≈ <b>'+kcal+' kcal</b> en '+st.min+' min';
  }
  card.addEventListener('click', function(e){
    var b;
    if((b = e.target.closest('[data-e18-am]'))){ st.act = b.getAttribute('data-e18-am'); paint(); return; }
    if((b = e.target.closest('[data-e18-amint]'))){ st.int = b.getAttribute('data-e18-amint'); paint(); return; }
    if((b = e.target.closest('[data-e18-amstep]'))){ st.min = Math.max(1, Math.min(600, st.min + (+b.getAttribute('data-e18-amstep')))); card.querySelector('#e18-am-min').value = st.min; paint(); return; }
    if(e.target.closest('[data-e18-amsave]')){
      var a = e18Act(st.act), i = (TV_WK_INT[st.int] || TV_WK_INT.media).i, d = entry ? entry.date : state.selectedDate, isNew = !entry;
      var data = {id:entry ? entry.id : ("fent_"+Date.now()+"_"+Math.floor(Math.random()*999)), date:d, activity:st.act, routineName:a.l, minutes:st.min,
        kcal:Math.round(tvKcal(a.met[i], tvBodyWeight().kg, st.min)), intensity:st.int, note:(card.querySelector('#e18-am-note').value||"").trim(),
        exercises:[{name:a.l, sets:"1", secs:st.min*60, group:st.act==="yoga" || st.act==="movilidad" ? "Movilidad" : "Cardio"}], source:"registro", manual:true, createdAt:nowISO()};
      e18Persist(data); e18AfterSave(data, isNew);
      tvModalClose(true); tvToast('Anotado: '+a.l+' · '+st.min+' min · ≈'+data.kcal+' kcal.', 'ok');
      if(state.activeTab==="cuerpo" && state.cuerpoSubtab==="ejercicios"){ state.wkSubtab = "registro"; renderEjercicios(); }
    }
  });
  card.addEventListener('input', function(e){ if(e.target.id==="e18-am-min"){ var v = parseInt(e.target.value, 10); if(v>0){ st.min = Math.min(600, v); paint(); } } });
  paint();
}

/* ---------- Progreso ---------- */
var E18_PER = [{id:"semana", label:"Semana", n:7}, {id:"mes", label:"Mes", n:30}, {id:"tres", label:"3 meses", n:90}];
tvWkProgressHTML = function(){
  if(!state.fisicoEntrenamientosLoaded && state.db) return '<div class="tv-span-all">'+loadingOrStuckCard("Tu progreso", true)+'</div>';
  var per = E18_PER.filter(function(p){ return p.id===(state.wkPer || "mes"); })[0] || E18_PER[1];
  var end = state.selectedDate > todayISO() ? state.selectedDate : todayISO(), start = addDaysISO(end, -(per.n-1)), pStart = addDaysISO(start, -per.n), pEnd = addDaysISO(start, -1);
  var all = (state.fisicoEntrenamientos||[]).filter(function(e){ return e && e.date; });
  function inR(a, b){ return all.filter(function(e){ return e.date>=a && e.date<=b; }); }
  var cur = inR(start, end), prev = inR(pStart, pEnd);
  function sum(L){
    var days = {}, o = {ses:0, min:0, kcal:0, vol:0, sets:0, reps:0};
    L.forEach(function(e){ days[e.date] = 1; if(String(e.id||"").indexOf("fent_chk_")!==0) o.ses++; o.min += +e.minutes||0; o.kcal += +e.kcal||0;
      (e.exercises||[]).forEach(function(x){ var S = x.setList; if(S && S.length){ o.sets += S.length; S.forEach(function(s){ o.reps += +s.reps||0; o.vol += (+s.reps||0)*(+s.kg||0); }); } else { o.sets += parseInt(x.sets, 10)||0; var r = parseInt(x.reps, 10)||0; o.reps += r*(parseInt(x.sets, 10)||0); o.vol += r*(parseInt(x.sets, 10)||0)*(+x.kg||0); } }); });
    o.days = Object.keys(days).length; return o;
  }
  var A = sum(cur), B = sum(prev), goalDays = Math.round(p10Dias()*per.n/7), pct = goalDays ? Math.min(100, Math.round(A.days/goalDays*100)) : 0;
  function delta(a, b, unit){ if(!b && !a) return ''; if(!b) return '<em class="is-up">Nuevo</em>'; var d = Math.round((a-b)/b*100); return '<em class="'+(d>0 ? 'is-up' : d<0 ? 'is-down' : '')+'">'+(d>0 ? '+' : '')+d+' % vs. antes</em>'; }
  var head = '<section class="card c18-prog e18-prog tv-span-all"><div class="c18-ph"><div><h2>Tu progreso</h2><p class="sub">Del '+esc(fmtDateLong(start))+' al '+esc(fmtDateLong(end))+'</p></div>'+
    '<div class="c18-period"><div class="tv-seg2 sm c18-seg" role="radiogroup" aria-label="Periodo">'+E18_PER.map(function(p){ var on = p.id===per.id; return '<button type="button" role="radio" class="'+(on?'active':'')+'" aria-checked="'+on+'" data-e18-per="'+p.id+'">'+p.label+'</button>'; }).join('')+'</div></div></div>';
  if(!all.length) return head+c18Empty('dumbbell', 'Aún no hay entrenamientos', 'Cuando anotes lo que haces en Registro, aquí verás tus días, tu constancia y cómo suben tus pesos.', '<button type="button" class="btn primary" data-e18-go="registro">'+iconSVG('edit',14)+'<span>Ir a Registro</span></button>')+'</section>';
  var kpis = '<div class="c18-kpis">'+
    c18Kpi('Días que entrenaste', A.days+'<small> de '+per.n+'</small>', delta(A.days, B.days), 'calendar', A.days ? 'good' : '')+
    c18Kpi('Constancia', pct+' %', 'Objetivo: '+goalDays+' días', 'target', pct>=80 ? 'good' : pct>=50 ? 'mid' : 'low')+
    c18Kpi('Sesiones', String(A.ses), delta(A.ses, B.ses), 'dumbbell')+
    c18Kpi('Minutos', String(Math.round(A.min)), delta(A.min, B.min), 'timer')+
    c18Kpi('Calorías', '≈'+Math.round(A.kcal), delta(A.kcal, B.kcal), 'flame')+
    c18Kpi('Racha', String(fisicoStreak()), fisicoStreak()===1 ? 'día seguido' : 'días seguidos', 'bolt', fisicoStreak()>=3 ? 'good' : '')+
  '</div>';
  /* Calendario de días entrenados */
  var dset = {}; cur.forEach(function(e){ dset[e.date] = (dset[e.date]||0) + (+e.minutes||0) + 1; });
  var cal = '<div class="e18-cal'+(per.n>30 ? ' is-long' : '')+'">';
  var first = parseISO(start), lead = (first.getDay()+6)%7;
  ['L','M','X','J','V','S','D'].forEach(function(l){ cal += '<span class="e18-cal-h">'+l+'</span>'; });
  for(var i=0; i<lead; i++) cal += '<span class="e18-cal-c is-pad"></span>';
  for(var j=0; j<per.n; j++){ var dd = addDaysISO(start, j), v = dset[dd]; cal += '<span class="e18-cal-c'+(v ? (v>45 ? ' is-3' : v>20 ? ' is-2' : ' is-1') : '')+(dd===todayISO() ? ' is-today' : '')+'" title="'+esc(fmtDateLong(dd)+(v ? ': entrenaste' : ''))+'">'+parseInt(dd.slice(8,10),10)+'</span>'; }
  cal += '</div>';
  /* Minutos por semana (o por día en la vista semanal) */
  var bars = [];
  if(per.n===7){ for(var k=0; k<7; k++){ var x = addDaysISO(start, k), m = cur.filter(function(e){ return e.date===x; }).reduce(function(a, e){ return a+(+e.minutes||0); }, 0); bars.push({v:m, l:C18_DOW[parseISO(x).getDay()], tip:fmtDateLong(x)+': '+Math.round(m)+' min', tone:m ? 'good' : ''}); } }
  else { for(var s0=start; s0<=end; s0=addDaysISO(s0, 7)){ var s1 = addDaysISO(s0, 6) > end ? end : addDaysISO(s0, 6), mm = inR(s0, s1).reduce(function(a, e){ return a+(+e.minutes||0); }, 0); bars.push({v:mm, l:parseInt(s0.slice(8,10),10)+'/'+parseInt(s0.slice(5,7),10), tip:'Semana del '+fmtDateLong(s0)+': '+Math.round(mm)+' min', tone:mm ? 'good' : ''}); } }
  /* Rutinas hechas */
  var rc = {}; cur.forEach(function(e){ if(String(e.id||"").indexOf("fent_chk_")===0) return; var n = e.routineName || (e.activity && (e18Act(e.activity)||{}).l) || 'Entrenamiento'; rc[n] = (rc[n]||0) + 1; });
  var rl = Object.keys(rc).map(function(n){ return {n:n, c:rc[n]}; }).sort(function(a, b){ return b.c-a.c; }).slice(0, 8);
  /* Evolución por ejercicio (con peso o repeticiones) */
  var exs = e18ExerciseSeries(all), keys = Object.keys(exs).filter(function(k){ return exs[k].length>=1; }).sort(function(a, b){
    var ka = exs[a].some(function(p){ return p.kg>0; }) ? 1 : 0, kb = exs[b].some(function(p){ return p.kg>0; }) ? 1 : 0;
    return (kb-ka) || (exs[b].length-exs[a].length); });
  var sel = state.wkEvoEx && exs[state.wkEvoEx] ? state.wkEvoEx : keys[0];
  return head+kpis+
    '<div class="c18-charts">'+
      '<div class="c18-chart"><h3>Días que entrenaste</h3><p class="sub">Más intenso cuanto más tiempo entrenaste.</p>'+cal+'</div>'+
      '<div class="c18-chart"><h3>'+(per.n===7 ? 'Minutos por día' : 'Minutos por semana')+'</h3>'+c18Bars(bars, {h:150})+'</div>'+
      '<div class="c18-chart is-wide"><h3>Evolución de tus ejercicios</h3>'+(keys.length ? e18EvoHTML(keys, sel, exs[sel]) : '<p class="sub">Cuando anotes ejercicios con series, repeticiones y peso, aquí verás cómo progresas.</p>')+'</div>'+
    '</div>'+
    '<div class="e18-cols"><div class="c18-insw"><h3>Rutinas y actividades que hiciste</h3>'+(rl.length ? '<ul class="e18-rl">'+rl.map(function(x){ var w = Math.round(x.c/rl[0].c*100); return '<li><span>'+esc(x.n)+'</span><i><b style="width:'+w+'%"></b></i><em>'+x.c+(x.c===1 ? ' vez' : ' veces')+'</em></li>'; }).join('')+'</ul>' : '<p class="sub">Sin sesiones en este periodo.</p>')+'</div>'+
    '<div class="c18-insw"><h3>Frente al periodo anterior</h3><ul class="e18-cmp">'+
      e18CmpRow('Días entrenados', A.days, B.days, '')+e18CmpRow('Series', A.sets, B.sets, '')+e18CmpRow('Repeticiones', A.reps, B.reps, '')+e18CmpRow('Peso total movido', Math.round(A.vol), Math.round(B.vol), ' kg')+e18CmpRow('Minutos', Math.round(A.min), Math.round(B.min), '')+
    '</ul></div></div>'+
  '</section>';
};
function e18CmpRow(l, a, b, u){
  var d = a-b, cls = d>0 ? 'is-up' : d<0 ? 'is-down' : '';
  return '<li><span>'+esc(l)+'</span><b>'+tvKgFmt(a)+u+'</b><em class="'+cls+'">'+(d>0 ? '▲ +' : d<0 ? '▼ ' : '')+(d ? tvKgFmt(Math.abs(d))+u : 'igual')+'</em></li>';
}
function e18ExerciseSeries(all){
  var out = {};
  all.slice().sort(function(a, b){ return String(a.date).localeCompare(String(b.date)); }).forEach(function(e){
    (e.exercises||[]).forEach(function(x){
      if(!x.name || x.name==="Actividad del día" || e.activity) return;
      var L = x.setList && x.setList.length ? x.setList : null, sets = L ? L.length : (parseInt(x.sets, 10)||0);
      var reps = L ? L.reduce(function(a, s){ return a+(+s.reps||0); }, 0) : (parseInt(x.reps, 10)||0)*sets;
      var maxKg = L ? L.reduce(function(m, s){ return Math.max(m, +s.kg||0); }, 0) : (+x.kg||0);
      var secs = L ? L.reduce(function(a, s){ return a+(+s.secs||0); }, 0) : (+x.secs||0)*sets;
      if(!sets || !(reps || maxKg || secs)) return;
      (out[x.name] = out[x.name] || []).push({d:e.date, sets:sets, reps:reps, kg:maxKg, secs:secs});
    });
  });
  return out;
}
function e18EvoHTML(keys, sel, pts){
  var hasKg = pts.some(function(p){ return p.kg>0; }), hasReps = pts.some(function(p){ return p.reps>0; }), metric = hasKg ? 'kg' : hasReps ? 'reps' : 'secs', last = pts.slice(-12);
  function fmt(p){ return metric==='kg' ? tvNum(p.kg, 1)+' kg' : metric==='reps' ? p.reps+' repeticiones' : s18HM(p.secs/60).replace(/^0 min$/, p.secs+' s'); }
  var bars = last.map(function(p){ return {v:p[metric], l:parseInt(p.d.slice(8,10),10)+'/'+parseInt(p.d.slice(5,7),10), tip:fmtDateLong(p.d)+': '+fmt(p)+' · '+p.sets+' series', tone:'good'}; });
  var a = pts[0], b = pts[pts.length-1], diff = b[metric]-a[metric], pc = a[metric] ? Math.round(diff/a[metric]*100) : 0;
  var msg = pts.length<2 ? 'Anota este ejercicio otra vez para ver cómo cambia.' :
    (diff>0 ? 'Subiste de '+fmt(a)+' a '+fmt(b)+' (+'+pc+' %). ¡Vas mejorando!' :
     diff<0 ? 'Bajaste de '+fmt(a)+' a '+fmt(b)+'. Es normal en semanas de descarga o cansancio.' : 'Te mantienes estable. Prueba subir un poco el peso o una repetición más.');
  return '<div class="e18-evo-h"><label class="e18-evo-sel"><span>Ejercicio</span><select data-e18-evo>'+keys.map(function(k){ return '<option'+(k===sel ? ' selected' : '')+'>'+esc(k)+'</option>'; }).join('')+'</select></label>'+
    '<p class="e18-evo-msg">'+iconSVG(diff>0 ? 'arrowUp' : 'info',14)+'<span>'+esc(msg)+'</span></p></div>'+
    '<p class="sub">'+(metric==='kg' ? 'Peso más alto de cada sesión (kg)' : metric==='reps' ? 'Repeticiones totales de cada sesión' : 'Tiempo total de cada sesión')+'</p>'+c18Bars(bars, {h:150})+
    '<ul class="e18-evo-t">'+last.slice().reverse().slice(0, 5).map(function(p){ return '<li><span>'+esc(fmtDateLong(p.d))+'</span><span>'+p.sets+' series</span><span>'+(p.reps ? p.reps+' reps' : p.secs ? Math.round(p.secs)+' s' : '—')+'</span><span>'+(p.kg ? tvNum(p.kg, 1)+' kg' : '—')+'</span></li>'; }).join('')+'</ul>';
}

/* ---------- Eventos ---------- */
document.addEventListener('click', function(e){
  var t = e.target && e.target.closest ? e.target : null; if(!t) return;
  var b;
  if((b = t.closest('[data-e18-go]'))){ e.preventDefault(); state.wkSubtab = b.getAttribute('data-e18-go'); if(state.activeTab!=="cuerpo" || state.cuerpoSubtab!=="ejercicios"){ state.activeTab = "cuerpo"; state.cuerpoSubtab = "ejercicios"; renderAll(); } else renderEjercicios(); window.scrollTo(0, 0); return; }
  if((b = t.closest('[data-e18-did]'))){ var yes = b.getAttribute('data-e18-did')==="1"; e18Mark(state.selectedDate, yes); tvToast(yes ? 'Anotado. Ahora elige qué hiciste.' : 'Anotado: día de descanso.', 'ok'); renderEjercicios(); return; }
  if(t.closest('[data-e18-free]')){ e18LogBuilder({}); return; }
  if(t.closest('[data-e18-act]')){ e18ActModal(null); return; }
  if((b = t.closest('[data-e18-from]'))){ e18LogBuilder({from:b.getAttribute('data-e18-from')}); return; }
  if((b = t.closest('[data-e18-edit]'))){
    var id = b.getAttribute('data-e18-edit'), en = (state.fisicoEntrenamientos||[]).filter(function(x){ return x.id===id; })[0]; if(!en) return;
    if(en.activity) e18ActModal(id);
    else if((en.exercises||[]).some(function(x){ return x.k; })) e18LogBuilder({entryId:id});
    else if(en.routineId && tvRoutine(en.routineId)){ e18Remove(id); e18LogBuilder({from:en.routineId}); }
    else tvToast('Este entrenamiento se registró con el reproductor y no se puede editar aquí. Puedes eliminarlo y anotarlo de nuevo.');
    return;
  }
  if((b = t.closest('[data-e18-del]'))){
    var did = b.getAttribute('data-e18-del');
    armDangerButton(b, '¿Eliminar?', function(){ e18Remove(did); try{ gamChallengesRefresh(); }catch(err){} tvToast('Entrenamiento eliminado.', 'ok'); renderEjercicios(); });
    return;
  }
  if((b = t.closest('[data-e18-per]'))){ state.wkPer = b.getAttribute('data-e18-per'); renderEjercicios(); return; }
});
document.addEventListener('change', function(e){
  var s = e.target && e.target.matches && e.target.matches('[data-e18-evo]') ? e.target : null; if(!s) return;
  state.wkEvoEx = s.value; renderEjercicios();
});
/* «Ya la hice» en la ficha de una rutina: se anota en Registro y se puede ajustar */
document.addEventListener('click', function(e){
  var b = e.target && e.target.closest ? e.target.closest('[data-wk-log]') : null; if(!b) return;
  e.preventDefault(); e.stopImmediatePropagation();
  var id = b.getAttribute('data-wk-log'); tvModalClose(true);
  if(!(state.activeTab==="cuerpo" && state.cuerpoSubtab==="ejercicios")){ state.activeTab = "cuerpo"; state.cuerpoSubtab = "ejercicios"; }
  state.wkSubtab = "registro"; renderAll();
  setTimeout(function(){ e18LogBuilder({from:id}); }, 60);
}, true);
