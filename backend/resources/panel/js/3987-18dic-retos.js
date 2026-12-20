/* ==== 18 dic · Retos que se llenan ====
   - Al aceptar un reto, la app te lleva a la sección donde se registra (Sueño › Registro,
     Nutrición › Registro, Ejercicio › Registro, la práctica de Tareas diarias…) y muestra arriba
     un aviso con el reto. Así queda registrado y se marca solo.
   - Todos los retos se comprueban con lo que llenas. Los que antes eran «márcalo tú» ahora
     miran tus datos: caminar, movilidad y yoga (Ejercicio › Registro, «Otra actividad»), agua,
     verdura o fruta, ultraprocesados y planificar comidas (Nutrición › Registro), hora de
     acostarte y pantallas (Sueño › Registro), relajarte antes de dormir (una meditación).
   - También al aceptar un reto sugerido de «Mi evolución» te lleva a su sección. */

/* Destino de cada plantilla: "pestaña:sección:vista" */
var RT18_GO = {
  c_entreno:"cuerpo:ejercicios:registro", c_caminar:"cuerpo:ejercicios:registro", c_movilidad:"cuerpo:ejercicios:registro",
  c_fuerza:"cuerpo:ejercicios:registro", c_yoga:"cuerpo:ejercicios:registro", cw_dias:"cuerpo:ejercicios:registro", cm_medidas:"config:perfil",
  a_registro:"cuerpo:alimentacion:registro", a_saludable:"cuerpo:alimentacion:registro", a_agua:"cuerpo:alimentacion:registro",
  a_planifica:"cuerpo:alimentacion:registro", a_reducir:"cuerpo:alimentacion:registro", a_dieta:"cuerpo:alimentacion:registro", aw_registro:"cuerpo:alimentacion:registro",
  d_registro:"cuerpo:sueno:registro", d_hora:"cuerpo:sueno:registro", d_pantallas:"cuerpo:sueno:registro", d_7h:"cuerpo:sueno:registro", dw_noches:"cuerpo:sueno:registro"
};
var RT18_WHERE = {
  "cuerpo:ejercicios:registro":"Cuerpo › Ejercicios › Registro", "cuerpo:alimentacion:registro":"Cuerpo › Nutrición › Registro",
  "cuerpo:sueno:registro":"Cuerpo › Sueño › Registro", "config:perfil":"Mi perfil › Tu físico", meditaciones:"Meditaciones", journal:"Mi diario",
  comunidad:"Comunidad", "comunidad:retos":"Comunidad › Retos"
};
/* Comprobación de los retos que antes se marcaban a mano */
var RT18_VERIFY = {
  c_caminar:{fn:"act", acts:["caminar","senderismo"]},
  c_movilidad:{fn:"act", acts:["movilidad","yoga"], groups:["Movilidad"]},
  c_yoga:{fn:"act", acts:["yoga","movilidad"], groups:["Movilidad"]},
  a_saludable:{fn:"nutri", field:"fruitVeg"},
  a_agua:{fn:"agua"},
  a_planifica:{fn:"nutri", field:"planTomorrow"},
  a_reducir:{fn:"nutri", field:"noUltra"},
  d_hora:{fn:"bed"},
  d_pantallas:{fn:"screens"},
  d_relax:{a:"meditacion"},
  mw_colectivo:{a:"reto_colectivo"},
  mm_iniciativa:{a:"com_publicacion"}
};
(function(){ RT_TEMPLATES.forEach(function(t){ if(!t.verify && RT18_VERIFY[t.id]) t.verify = JSON.parse(JSON.stringify(RT18_VERIFY[t.id])); if(RT18_GO[t.id]) t.go = RT18_GO[t.id]; }); })();
function rt18Patch(r){
  if(!r) return r;
  if(RT18_GO[r.tpl]) r.go = RT18_GO[r.tpl];
  if(!r.verify && RT18_VERIFY[r.tpl]) r.verify = JSON.parse(JSON.stringify(RT18_VERIFY[r.tpl]));
  var v = r.verify;
  if(v && v.fn==="agua" && !v.n){ var m = /(\d+)\s*vasos/.exec(r.title||""); v.n = m ? +m[1] : 8; }
  if(v && v.fn==="bed" && !v.hora){ var h = /(\d{1,2}:\d{2})/.exec(r.title||""); v.hora = h ? h[1] : "23:00"; }
  return r;
}
function rt18Days(r, plus){ var out = [], end = addDaysISO(r.deadline || r.date, plus||0); for(var d = r.date; d<=end; d = addDaysISO(d, 1)) out.push(d); return out; }
var RT18_FN = {
  act:function(r, v){
    var hit = (state.fisicoEntrenamientos||[]).some(function(e){
      if(!e || !e.date || e.date<r.date || e.date>(r.deadline || r.date)) return false;
      if(e.activity && v.acts.indexOf(e.activity)>=0) return true;
      return (v.groups||[]).length && (e.exercises||[]).some(function(x){ return v.groups.indexOf(x.group)>=0 || v.groups.indexOf(x.part)>=0; });
    });
    return {v:hit ? 1 : 0, goal:1};
  },
  agua:function(r, v){
    var hit = rt18Days(r).some(function(d){ return (+((state.nutriLog||{})[d]||{}).water||0) >= (v.n||8); });
    var best = rt18Days(r).reduce(function(m, d){ return Math.max(m, +((state.nutriLog||{})[d]||{}).water||0); }, 0);
    return {v:hit ? (v.n||8) : Math.min(best, (v.n||8)), goal:v.n||8};
  },
  nutri:function(r, v){
    var hit = rt18Days(r).some(function(d){ var n = state.days[d] && state.days[d].nutrition; return !!(n && n[v.field]===true); });
    return {v:hit ? 1 : 0, goal:1};
  },
  bed:function(r, v){
    var lim = s18FromNoon(s18Min(v.hora || "23:00"));
    var hit = rt18Days(r, 1).slice(1).concat([r.date]).some(function(d){ var s = state.days[d] && state.days[d].sleep, m = s ? s18Min(s.bed) : null; return m!=null && s18FromNoon(m) <= lim; });
    return {v:hit ? 1 : 0, goal:1};
  },
  screens:function(r, v){
    var hit = rt18Days(r, 1).some(function(d){ var s = state.days[d] && state.days[d].sleep; return !!(s && s.screens===true); });
    return {v:hit ? 1 : 0, goal:1};
  }
};
var _rt18Progress = rtProgress;
rtProgress = function(r){
  rt18Patch(r);
  var v = r && r.verify;
  if(v && v.fn && RT18_FN[v.fn]) return RT18_FN[v.fn](r, v);
  return _rt18Progress(r);
};

/* Tarjeta: dónde se registra y botón «Ir a registrarlo» */
var _rt18Card = rtCardHTML;
rtCardHTML = function(r, o){
  rt18Patch(r);
  var h = _rt18Card(r, o), where = RT18_WHERE[r.go] || rt18WhereFromGo(r.go);
  if(where && !(o && o.compact) && (r.status==="propuesto" || r.status==="aceptado"))
    h = h.replace(/(<footer class="rt-foot">)/, '<p class="rt18-where">'+iconSVG('edit',12)+'<span>Se registra en <b>'+esc(where)+'</b>'+(r.status==="propuesto" ? '. Al aceptarlo te llevamos ahí.' : '.')+'</span></p>$1');
  return h.replace('<span>Comenzar reto</span>', '<span>Ir a registrarlo</span>').replace('<span>Ya lo hice</span>', '<span>Comprobar</span>');
};
function rt18WhereFromGo(go){
  var p = String(go||"").split(":");
  if(p[0]==="diario"){ var t = (DIARIO_SUBTABS||[]).filter(function(x){ return x.id===p[1]; })[0]; return 'Tareas diarias'+(t ? ' › '+t.label : ''); }
  if(p[0]==="icp") return 'ICP';
  return RT18_WHERE[p[0]] || '';
}

/* Navegación: rutas nuevas de Cuerpo y del perfil */
var _rt18Go = rtGo;
rtGo = function(go){
  var p = String(go||"").split(":");
  if(p[0]==="cuerpo" && p[1]==="fisico"){ p = p[2]==="medidas" ? ["config","perfil"] : ["cuerpo","ejercicios","registro"]; }
  if(p[0]==="cuerpo" && (p[1]==="ejercicios" || p[1]==="alimentacion" || p[1]==="sueno")){
    state.activeTab = "cuerpo"; state.cuerpoSubtab = p[1];
    var view = p[2] || "registro";
    if(p[1]==="ejercicios") state.wkSubtab = view; else if(p[1]==="alimentacion") state.nutriSubtab = view; else state.snSub = view;
    renderAll(); try{ window.scrollTo(0, 0); }catch(e){} return;
  }
  if(p[0]==="config"){
    tvGo("config", {configSection:p[1] || "perfil"}); try{ window.scrollTo(0, 0); }catch(e){}
    setTimeout(function(){ var el = document.querySelector('[data-pf-card="fisico"]'); if(el) el.scrollIntoView({block:'center'}); }, 400);
    return;
  }
  _rt18Go(go);
};

/* Aceptar = ir a la sección, con un aviso arriba del reto que estás haciendo */
var _rt18Accept = rtAccept;
rtAccept = function(id){
  var r = rt18Patch(rtById(id)), was = r && r.status;
  _rt18Accept(id);
  if(r && was==="propuesto" && r.status==="aceptado" && r.go){
    state.rt18Banner = {id:r.id, go:r.go, title:r.title};
    tvToast('Reto aceptado. Regístralo aquí y se marca solo.', 'ok');
    rtGo(r.go);
  }
};
function rt18Here(go){
  var p = String(go||"").split(":"), t = state.activeTab;
  if(p[0]==="cuerpo" && p[1]==="fisico") p = ["cuerpo","ejercicios"];
  if(p[0]!==t) return false;
  if(t==="cuerpo") return state.cuerpoSubtab===p[1];
  if(t==="diario") return !p[1] || state.diarioSubtab===p[1];
  if(t==="icp") return true;
  if(t==="config") return true;
  return true;
}
var _rt18After = tvAfterRenderAll;
tvAfterRenderAll = function(){
  _rt18After.apply(this, arguments);
  var b = state.rt18Banner, main = document.getElementById('main'); if(!b || !main) return;
  var r = rtById(b.id);
  if(!r || r.status!=="aceptado"){ state.rt18Banner = null; return; }
  if(!rt18Here(b.go)) return;
  if(main.querySelector('.rt18-banner')) return;
  var p = rtProgress(r), done = p && p.v>=p.goal;
  main.insertAdjacentHTML('afterbegin', '<div class="rt18-banner tv-span-all" role="status"><span class="rt18-banner-ic">'+iconSVG('flag',16)+'</span>'+
    '<div><small>Reto en curso</small><b>'+esc(r.title)+'</b><p>'+(done ? 'Ya está registrado. ¡Reto cumplido!' : 'Llena aquí lo que hiciste: el reto se marca solo cuando lo registras.')+'</p></div>'+
    '<button type="button" class="tv-iconbtn" data-rt18-x aria-label="Ocultar aviso">'+iconSVG('close',14)+'</button></div>');
};
document.addEventListener('click', function(e){
  if(e.target && e.target.closest && e.target.closest('[data-rt18-x]')){ state.rt18Banner = null; var el = document.querySelector('.rt18-banner'); if(el) el.remove(); }
});

/* Retos sugeridos de «Mi evolución»: al aceptarlos, a su sección */
var RT18_GAM_GO = {alimentacion:"cuerpo:alimentacion:registro", entrenamiento:"cuerpo:ejercicios:registro", medidas:"config:perfil", sueno:"cuerpo:sueno:registro",
  abundancia:"diario:abundancia", gratitud:"diario:gratitud", creencias:"diario:creencias", pensamientos:"diario:creencias", talleres:"catalogo",
  valores:"diario:valores", principios:"icp:principios", proposito:"diario:proposito", emociones:"diario:emociones", perdon:"diario:perdon",
  visualizacion:"diario:visualizacion", capacidades:"diario:capacidades"};
var _rt18GamAccept = gamAcceptChallenge;
gamAcceptChallenge = function(catalogId){
  var before = (state.gamChallenges||[]).length;
  _rt18GamAccept(catalogId);
  var c = (state.gamChallenges||[]).slice(before).filter(function(x){ return x.catalogId===catalogId; })[0];
  var go = c && RT18_GAM_GO[c.category];
  if(go){ tvToast('Reto aceptado. Regístralo aquí para que avance.', 'ok'); if(go==="catalogo") tvGo("catalogo"); else rtGo(go); }
};
