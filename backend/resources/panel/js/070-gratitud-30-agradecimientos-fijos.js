/* ================= RENDER: GRATITUD (30 agradecimientos fijos) ================= */
var GRATITUD_MEDITACION_VIDEO = "dQw4w9WgXcQ";
function gratitudMeditacionHTML(){
  return '<div class="card">'+
    (GRATITUD_MEDITACION_VIDEO ?
      '<div style="position:relative;width:100%;padding-top:56.25%;border-radius:var(--radius-md);overflow:hidden;background:#000;">'+
        '<iframe src="https://www.youtube.com/embed/'+esc(GRATITUD_MEDITACION_VIDEO)+'" title="Meditacion de gratitud (referencia)" frameborder="0" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" allowfullscreen style="position:absolute;inset:0;width:100%;height:100%;border:none;"></iframe>'+
      '</div>'+
      '<p class="sub" style="text-align:center;margin:10px 0 0;">Video de referencia, se reemplazara por el video real de la meditacion de gratitud.</p>'
      : '<div class="state-icon" style="margin:0 auto 10px;">'+iconSVG('play',22)+'</div>'+
        '<p class="sub" style="text-align:center;margin:0;">Video de la meditacion de gratitud, proximamente.</p>'
    )+
    '<h2 style="margin-top:14px;">Meditación de gratitud</h2>'+
    '<p class="sub">Antes de registrar tus agradecimientos de hoy, tómate un momento para esta práctica guiada: respira profundo, cierra los ojos y recorre mentalmente cada agradecimiento de tu lista, sintiendo genuinamente por qué lo agradeces. No se trata de repetir palabras, se trata de sentir en el cuerpo la emoción de la gratitud antes de ponerla en palabras.</p>'+
  '</div>';
}
function gratitudActividadHTML(){
  var d = state.selectedDate;
  var day = getDay(d);
  var last14=[];
  for(var i=13;i>=0;i--){ var k=addDaysISO(d,-i); var dd=getDay(k); var cnt=state.gratitudeList.filter(function(g){return dd.gratitudeRead[g.id];}).length; last14.push(cnt/(state.gratitudeList.length||1)); }
  var cats = gratitudeCategoryAverages();
  var catLabels = GRATITUDE_CATEGORIES.map(function(c){return c.label;});

  var html = '<div class="card"><h2>Tu rueda de gratitud</h2><p class="sub">Promedio por categoría · global '+gratitudeOverallAvg()+'/10</p>'+
    radarSVG(cats, catLabels) +
  '</div>';

  html += '<div class="card" style="padding:8px 0;">' + GRATITUDE_CATEGORIES.map(function(c){
    var open = !!state.gratitudCatsOpen[c.id];
    var items = state.gratitudeList.filter(function(g){return g.cat===c.id;});
    return '<div class="lesson-module">'+
      '<button type="button" class="lesson-module-head" data-gratitud-cat-toggle="'+c.id+'">'+
        iconSVG(open?'chevronDown':'chevronRight',15)+
        '<span class="lesson-module-head-text">'+
          '<span class="lesson-module-title">'+esc(c.label)+'</span>'+
          '<span class="lesson-module-count">'+items.length+' pregunta'+(items.length===1?'':'s')+'</span>'+
        '</span>'+
      '</button>'+
      (open ? '<div style="padding:0 16px 16px;">'+
        '<div class="stack">'+items.map(function(g,i){
          var level = gratitudeRating(g.id);
          var hist = gratitudeHistory(g.id).map(function(e){return e.value;});
          return '<div class="list-item" style="flex-direction:column;align-items:stretch;gap:6px;">'+
            '<div class="check-row" style="border-bottom:none;padding-bottom:0;gap:8px;align-items:flex-start;">'+
              '<input class="checkbox" type="checkbox" data-grat-read="'+g.id+'" style="margin-top:10px;" '+(day.gratitudeRead[g.id]?'checked':'')+'>'+
              '<textarea data-grat-text-edit="'+g.id+'" style="flex:1;min-height:38px;" placeholder="Escribe el agradecimiento...">'+esc(g.text)+'</textarea>'+
            '</div>'+
            '<div class="row between" style="gap:10px;align-items:center;">'+
              '<span style="font-size:12px;color:var(--muted);">¿Qué tan profundamente lo sientes hoy?</span>'+
            '</div>'+
            '<div class="row between" style="gap:10px;align-items:center;">'+
              '<input type="range" min="1" max="10" value="'+level+'" data-grat-rate="'+g.id+'" style="flex:1;">'+
              '<span class="v mono" data-grat-rate-out="'+g.id+'" style="width:20px;text-align:right;">'+level+'</span>'+
            '</div>'+
            (hist.length>1 ? sparklineSVG(hist,1,10,'var(--gold)',220,28) : '')+
            '<div class="row between" style="gap:6px;">'+
              '<span class="row" style="gap:4px;">'+
                '<button class="btn ghost" type="button" data-grat-up="'+g.id+'" '+(i===0?'disabled':'')+' aria-label="Subir"><span style="display:inline-flex;transform:rotate(180deg);">'+iconSVG('chevronDown',13)+'</span></button>'+
                '<button class="btn ghost" type="button" data-grat-down="'+g.id+'" '+(i===items.length-1?'disabled':'')+' aria-label="Bajar">'+iconSVG('chevronDown',13)+'</button>'+
              '</span>'+
              '<button type="button" class="btn ghost danger" data-grat-del="'+g.id+'">'+iconSVG('close',13)+' Eliminar</button>'+
            '</div>'+
          '</div>';
        }).join('')+'</div>'+
        '<div class="add-row" style="margin-top:12px;"><input type="text" data-grat-new-cat="'+c.id+'" placeholder="Nuevo agradecimiento..."><button type="button" class="btn" data-grat-add-cat="'+c.id+'">+</button></div>'+
      '</div>' : '')+
    '</div>';
  }).join('') + '</div>';

  html += '<div class="card"><h2>Constancia</h2><p class="sub">% de agradecimientos leídos en los últimos 14 días</p>'+
    barsSVG(last14,1,'var(--gold)') +
  '</div>';
  return html;
}
function wireGratitudActividad(){
  var d = state.selectedDate;
  $all('[data-gratitud-cat-toggle]').forEach(function(btn){
    btn.addEventListener('click', function(){
      var id = btn.getAttribute('data-gratitud-cat-toggle');
      state.gratitudCatsOpen[id] = !state.gratitudCatsOpen[id];
      renderGratitud();
    });
  });
  $all('[data-grat-read]').forEach(function(inp){
    inp.addEventListener('change', function(){
      var id = inp.getAttribute('data-grat-read');
      mutateDay(d, function(day){ day.gratitudeRead[id] = inp.checked; });
      renderGratitud();
    });
  });
  $all('[data-grat-text-edit]').forEach(function(ta){
    ta.addEventListener('input', debounce(function(){
      updateGratitudeText(ta.getAttribute('data-grat-text-edit'), ta.value);
    },500));
  });
  wireGratitudRateDisplay();
  wireGratitudRateAutosave();
  $all('[data-grat-up]').forEach(function(btn){ btn.addEventListener('click', function(){ moveGratitude(btn.getAttribute('data-grat-up'), -1); renderGratitud(); }); });
  $all('[data-grat-down]').forEach(function(btn){ btn.addEventListener('click', function(){ moveGratitude(btn.getAttribute('data-grat-down'), 1); renderGratitud(); }); });
  $all('[data-grat-del]').forEach(function(btn){
    btn.addEventListener('click', function(){
      armDangerButton(btn, "¿Eliminar? Toca de nuevo", function(){
        deleteGratitude(btn.getAttribute('data-grat-del'));
        renderGratitud();
      });
    });
  });
  $all('[data-grat-add-cat]').forEach(function(btn){
    btn.addEventListener('click', function(){
      var cat = btn.getAttribute('data-grat-add-cat');
      var inp = $('[data-grat-new-cat="'+cat+'"]');
      if(inp && addGratitude(cat, inp.value)){ inp.value=""; renderGratitud(); }
    });
  });
}
function wireGratitudRateDisplay(){
  $all('[data-grat-rate]').forEach(function(inp){
    inp.addEventListener('input', function(){
      var id=inp.getAttribute('data-grat-rate'); var out=$('[data-grat-rate-out="'+id+'"]'); if(out) out.textContent=inp.value;
    });
  });
}
function wireGratitudRateAutosave(){
  $all('[data-grat-rate]').forEach(function(inp){
    inp.addEventListener('change', function(){
      var id=inp.getAttribute('data-grat-rate'); var val=parseInt(inp.value,10);
      var obj = Object.assign({}, state.gratitudeRatings);
      var cur = Object.assign({value:5,log:[]}, obj[id]);
      var log = (cur.log||[]).slice();
      var today = todayISO();
      var last = log[log.length-1];
      if(last && last.date===today){ log[log.length-1] = {date:today,value:val}; } else { log.push({date:today,value:val}); }
      cur.log = log; cur.value = val;
      obj[id] = cur;
      state.gratitudeRatings = obj;
      var patch = {}; patch[id] = cur;
      if(state.db) uDoc("config/gratitudeRatings").update(patch).catch(function(e){ uDoc("config/gratitudeRatings").set(obj); });
      renderGratitud();
    });
  });
}
function gratitudModuleView(){
  var key = "diarioSubtab:"+state.diarioSubtab;
  if(state.diarioModuleViewBySubtab && Object.prototype.hasOwnProperty.call(state.diarioModuleViewBySubtab, key)){
    return state.diarioModuleViewBySubtab[key];
  }
  return "inicio";
}
var GRATITUD_INICIO_IMG = { actividad:null, registro:null };
function gratitudInicioHTML(){
  var navCards = [
    {id:"actividad", label:"Meditación", icon:"play", color:"#F7B98A", img:GRATITUD_INICIO_IMG.actividad},
    {id:"registro", label:"Registro", icon:"edit", color:"#F09A5B", img:GRATITUD_INICIO_IMG.registro}
  ];
  var progressCard = {id:"gratitudIcp", label:"Gratitud en ICP", icon:"heart", color:"#E0701F", pct:icpLessonProgressPct("gratitudIcp")};
  var cardsHTML = navCards.map(diarioInicioNavCardHTML).join('') + diarioInicioProgressCardHTML(progressCard);
  return diarioInicioCarouselHTML(cardsHTML, "gratitud");
}
function wireGratitudInicioProgress(){
  wireInicioProgressGo("gratitudIcp", "gratitudIcp", function(id){
    state.icpSubtab = "gratitudIcp";
    state.gratitudIcpSubtab = "lecciones";
    state.gratitudIcpLeccionActiva = id;
  });
}
function gratitudHeadHTML(){
  var view = gratitudModuleView();
  var tabs = [{id:"inicio", label:"Inicio"},{id:"actividad", label:"Meditación"},{id:"registro", label:"Registro"}];
  return '<div class="card icp-greeting-card">'+
    '<div class="row between" style="align-items:flex-start;gap:14px;">'+
      '<div><h1 class="icp-greeting-title">Hola, '+esc(profileDisplayName())+'</h1>'+
        '<p class="sub" style="margin:6px 0 0;">Bienvenido a tu gratitud.</p></div>'+
      '<div class="row" style="gap:8px;align-items:center;flex:none;">'+
        '<button type="button" class="icp-head-cta-info icp-comunidad-btn" data-diario-module-tab="comunidad" aria-label="Comunidad" title="Comunidad">'+iconSVG('users',14)+'</button>'+
        '<span class="icp-streak-pill">'+iconSVG('flame',14)+'<span>'+tvDaysLabel(diarioStreakDays())+' de racha</span></span>'+
      '</div>'+
    '</div>'+
    '<div class="text-tabs" style="padding:0;margin-top:18px;">'+tabs.map(function(t){
      return '<button type="button" class="text-tab'+(view===t.id?' active':'')+'" data-diario-module-tab="'+t.id+'">'+esc(t.label)+'</button>';
    }).join('')+'</div>'+
  '</div>';
}
function renderGratitudLegacy(){
  var view = gratitudModuleView();
  var grTitle = gratitudHeadHTML();
  if(view==="inicio"){
    $("#main").innerHTML = grTitle + gratitudInicioHTML();
    wireSubnavDropdowns();
    wireDiarioModuleTabs(renderGratitud);
    wireGratitudInicioProgress();
    wireDiarioInicioCarousels();
    return;
  }
  if(view==="comunidad"){
    $("#main").innerHTML = grTitle + diarioModuleComunidadHTML("gratitud");
    wireSubnavDropdowns();
    wireDiarioModuleTabs(renderGratitud);
    wireDiarioModuleComunidad("gratitud","Gratitud",renderGratitud);
    return;
  }
  if(view==="actividad"){
    $("#main").innerHTML = grTitle + gratitudMeditacionHTML();
    wireSubnavDropdowns();
    wireDiarioModuleTabs(renderGratitud);
    return;
  }
  if(!state.gratitudeRatingsLoaded || !state.gratitudeListLoaded){
    var elapsed = state.subscribeStartedAt ? (Date.now()-state.subscribeStartedAt) : 0;
    $("#main").innerHTML = grTitle + loadingOrStuckCard("Gratitud", elapsed<=10000);
    wireSubnavDropdowns();
    wireDiarioModuleTabs(renderGratitud);
    var rb = $('#retry-db-load'); if(rb) rb.addEventListener('click', function(){ initDb(); });
    if(elapsed<=10000) setTimeout(function(){ if(state.activeTab==="diario" && state.diarioSubtab==="gratitud" && gratitudModuleView()==="registro" && (!state.gratitudeRatingsLoaded || !state.gratitudeListLoaded)) renderGratitud(); }, 2000);
    return;
  }
  var html = grTitle + gratitudActividadHTML();
  $("#main").innerHTML = html;
  wireSubnavDropdowns();
  wireDiarioModuleTabs(renderGratitud);
  wireGratitudActividad();
}

/* =====================================================================
   Tareas diarias → Gratitud: modelo de agradecimiento (v1.0, paquete «the-value-agradecimiento»)
   12 fuentes de gratitud en 3 grupos y 8 formas de expresarla. Hoy: 1–3 cosas, cuánto se sintió y si
   se expresó. Registro (gratitud profunda): A quién o a qué → Qué cambió en mí → Cómo lo devuelvo,
   en orden obligatorio y con historial de cambios. Nota diaria = 50 % sentido + 50 % expresión.
   Datos (privados): config/agradecimiento = {logs:[{date,items:[{id,t,s,e}],falta}],
   reg:[{id,fuente,forma,estado,creado,q,c,d,log:[...]}], updatedAt}.
   Los id son los del catálogo: no cambiarlos (los datos guardados dependen de ellos).
   La lista antigua de 30 agradecimientos (gratitudeList / gratitudeRead) se conserva y sigue contando para los retos.
   ===================================================================== */
var GR_TABS = [{id:"inicio", label:"Inicio"}, {id:"descripcion", label:"Descripción"}, {id:"actividades", label:"Meditaciones"}, {id:"registro", label:"Registro"}, {id:"hoy", label:"Tareas diarias"}, {id:"resultados", label:"Resultados"}];
var GR_ANALISIS = []; /* David (2026-11-22): sin Biblioteca; Mis fuentes va dentro de Resultados */
var GR_GRUPOS = {"per": {"n": "Personas", "col": "#b5652a"}, "tu": {"n": "Tú", "col": "#6a5a9e"}, "mun": {"n": "Tu mundo", "col": "#2f6f62"}};
var GR_FUENTES = [{"id": "familia", "g": "per", "n": "Familia y pareja", "desc": "Tu pareja, tus hijos, tus padres, tus hermanos o la familia que tú eliges.", "ej": "Mi hijo me abrazó sin motivo al llegar a casa.", "preg": "¿Qué hace esta persona por ti que das por hecho?", "prac": "Dile hoy a alguien de tu familia una cosa concreta que le agradeces."}, {"id": "amigos", "g": "per", "n": "Amigos", "desc": "Las personas que eliges y que te eligen.", "ej": "Un amigo me llamó solo para saber cómo estaba.", "preg": "¿Qué amigo estuvo ahí cuando lo necesitaste?", "prac": "Envía un mensaje de agradecimiento a un amigo, sin pedir nada."}, {"id": "trabajo", "g": "per", "n": "Compañeros, clientes y equipo", "desc": "Las personas con las que trabajas o a las que sirves.", "ej": "Una compañera me cubrió cuando tuve que irme antes.", "preg": "¿Quién hace posible tu trabajo sin que se note?", "prac": "Reconoce en voz alta el trabajo de alguien de tu equipo."}, {"id": "maestros", "g": "per", "n": "Maestros y mentores", "desc": "Quien te enseñó, te guió o creyó en ti.", "ej": "Recordé al profesor que me animó a seguir estudiando.", "preg": "¿Quién te enseñó algo que todavía usas?", "prac": "Escribe una carta de gratitud a alguien que te enseñó algo importante."}, {"id": "desconocidos", "g": "per", "n": "Desconocidos y comunidad", "desc": "Gestos de personas que no conoces y tu comunidad.", "ej": "Un desconocido me ayudó a cargar las bolsas.", "preg": "¿Qué personas que no ves hacen tu día posible?", "prac": "Da las gracias mirando a los ojos a alguien que te sirve hoy."}, {"id": "cuerpo", "g": "tu", "n": "Salud y cuerpo", "desc": "Tu cuerpo, tu energía, tus sentidos y tu salud.", "ej": "Pude subir la cuesta sin cansarme.", "preg": "¿Qué puede hacer hoy tu cuerpo que otros no pueden?", "prac": "Antes de dormir, agradece una cosa que tu cuerpo hizo por ti hoy."}, {"id": "logros", "g": "tu", "n": "Tus logros y esfuerzos", "desc": "Lo que has conseguido con tu trabajo y tu constancia.", "ej": "Terminé el proyecto que llevaba semanas atrasado.", "preg": "¿Qué hiciste tú para que esto saliera bien?", "prac": "Escribe un logro pequeño de hoy y qué hiciste para conseguirlo."}, {"id": "dificultades", "g": "tu", "n": "Dificultades que te enseñaron", "desc": "Problemas, errores o pérdidas de los que aprendiste algo.", "ej": "Aquel despido me llevó a empezar mi propio negocio.", "preg": "¿Qué aprendiste de algo difícil que no habrías aprendido de otra forma?", "prac": "Piensa en un problema pasado y escribe una cosa buena que te dejó."}, {"id": "naturaleza", "g": "mun", "n": "Naturaleza", "desc": "El mar, el sol, los animales, las plantas, el cielo.", "ej": "Vi el atardecer desde la playa.", "preg": "¿Qué parte de la naturaleza te da paz?", "prac": "Dedica cinco minutos a mirar algo de la naturaleza sin el móvil."}, {"id": "hogar", "g": "mun", "n": "Hogar y lo que tienes", "desc": "Tu casa, tu comida, tus cosas, tu seguridad.", "ej": "Tuve agua caliente en una mañana fría.", "preg": "¿Qué tienes hoy que hace años solo podías soñar?", "prac": "Imagina un día sin algo que das por hecho y agradécelo."}, {"id": "momentos", "g": "mun", "n": "Momentos pequeños", "desc": "Un café, una canción, una risa, un rato de calma.", "ej": "El primer café de la mañana, en silencio.", "preg": "¿Qué momento pequeño de hoy te hizo sonreír?", "prac": "Para diez segundos y saborea a fondo algo agradable."}, {"id": "oportunidades", "g": "mun", "n": "Oportunidades y libertad", "desc": "Poder elegir, aprender, viajar, emprender, vivir en paz.", "ej": "Pude elegir a qué dedicarme.", "preg": "¿Qué oportunidades tienes que otros no tienen?", "prac": "Escribe una oportunidad que tienes hoy y cómo vas a aprovecharla."}];
var GR_EXPR = [{"id": "carta", "n": "Carta de gratitud", "tipo": "decir", "def": "Escribir una carta explicando qué hizo y qué cambió en tu vida. Puedes enviarla o no."}, {"id": "visita", "n": "Visita de gratitud", "tipo": "decir", "def": "Leerle la carta en persona. Es la práctica con más efecto en los estudios de Seligman."}, {"id": "mensaje", "n": "Mensaje o llamada", "tipo": "decir", "def": "Un mensaje concreto: qué hizo y qué significó para ti."}, {"id": "decirlo", "n": "Decirlo en persona", "tipo": "decir", "def": "Darle las gracias mirándole a los ojos, con detalle."}, {"id": "publico", "n": "Reconocerlo ante otros", "tipo": "decir", "def": "Contar delante de otras personas lo que hizo por ti."}, {"id": "gesto", "n": "Un gesto o regalo", "tipo": "devolver", "def": "Hacer algo por esa persona que sepas que le importa."}, {"id": "devolver", "n": "Devolverlo a otra persona", "tipo": "devolver", "def": "Ayudar a otra persona como te ayudaron a ti."}, {"id": "cuidar", "n": "Cuidarlo mejor", "tipo": "devolver", "def": "Para cosas o lugares: cuidar mejor lo que agradeces (tu salud, tu casa, la naturaleza)."}];
var GR_SENT = ["Nada", "Poco", "Algo", "Bastante", "Mucho"];
var GR_EXPRESO = [{"v": 1, "n": "No", "g": 1}, {"v": 2, "n": "Lo pensé", "g": 4}, {"v": 3, "n": "Lo dije o lo escribí", "g": 7.5}, {"v": 4, "n": "Lo devolví con un gesto", "g": 10}];
var GR_GRUPO_ORDER = Object.keys(GR_GRUPOS);
var GR_FU = {}; GR_FUENTES.forEach(function(f){ GR_FU[f.id] = f; });
var GR_EX = {}; GR_EXPR.forEach(function(e){ GR_EX[e.id] = e; });
var GR_EXG = {}; GR_EXPRESO.forEach(function(e){ GR_EXG[e.v] = e.g; });
var GR_P = {K:2, PRIOR:5.5, HALF:30};
var GR_REG_G = {1:[7,1], 2:[9,1.5], 3:[10,1.5]};
var GR_CLS = {bien:["Gratitud viva","is-fort"], camino:["A ratos","is-eme"], cuesta:["Por descubrir","is-des"], none:["Sin datos","is-none"]};
var GR_COL = {q:"#b5652a", c:"#6a5a9e", d:"#2f6f62"};
var GR_MSTEP = [
  {k:"q", n:"A quién o a qué", col:GR_COL.q, q:"¿A quién o a qué estás agradecido?", d:"Una persona, un hecho o una cosa. Sé concreto: qué hizo o qué te dio.", hint:"Ej.: a mi madre, por cuidar de mis hijos cuando yo trabajaba", next:"Guardar y seguir"},
  {k:"c", n:"Qué cambió en mí", col:GR_COL.c, q:"¿Qué cambió en tu vida gracias a ello?", d:"Imagina que no hubiera pasado: ¿qué no tendrías o quién no serías hoy?", hint:"Ej.: pude sacar adelante el negocio sin sentir que abandonaba a mis hijos", next:"Guardar y decidir cómo devolverlo"},
  {k:"d", n:"Cómo lo devuelvo", col:GR_COL.d, q:"¿Cómo vas a expresarlo o devolverlo?", d:"Elige una forma y escribe qué vas a hacer y cuándo.", hint:"Ej.: le escribiré una carta y se la leeré el domingo en la comida", next:"Guardar mi gratitud"}
];
var GR_EST_LBL = ["Pendiente","Expresada","Devuelta"];
var GR_CAMPO = {q:"A quién o a qué", c:"Qué cambió", d:"Cómo lo devuelvo", fuente:"Fuente", forma:"Forma", estado:"Estado"};
var GR_TIPO = {creado:"definido", editado:"editado", cambiado:"cambiado"};

/* ---- Datos ---- */
function grMem(){
  var m = state.agradecimiento = state.agradecimiento || {};
  if(!Array.isArray(m.logs)) m.logs = [];
  if(!Array.isArray(m.reg)) m.reg = [];
  m.reg.forEach(function(x){ x.log = x.log||[]; });
  return m;
}
function grHasData(){ var m = grMem(); return m.logs.length>0 || m.reg.length>0; }
function grPersist(){
  var m = grMem(); m.updatedAt = nowISO();
  state.agradecimientoLocalAt = Date.now();
  if(state.db) uDoc("config/agradecimiento").set(JSON.parse(JSON.stringify(m))).catch(function(x){ console.error("agradecimiento write failed", x); });
}
function grUi(){ return state.grUi = state.grUi || {ed:null, histOpen:{}, cartaOpen:{}, delPend:null, recien:null, colEd:null}; }
function grCkNew(){ return {sel:[], d:{}, q:"", all:false, falta:"", editing:false}; }
function grCk(){ return state.grCk = state.grCk || grCkNew(); }
function grCompleta(x){ return !!(x.q && x.c && x.d); }
function grUltimo(x){ return (x.log && x.log.length) ? x.log.slice().sort(function(a, b){ return a.f<b.f ? 1 : -1; })[0].f : x.creado; }
function grLogCh(x, campo, tipo, antes, despues){ x.log.push({f:ppNowISO(), campo:campo, tipo:tipo, antes:antes==null?null:antes, despues:despues==null?null:despues}); }
function grPasoListo(x, i){ return i===0 || (i===1 && x && !!x.q) || (i===2 && x && !!x.q && !!x.c); }
function grFind(id){ return grMem().reg.find(function(y){ return y.id===id; }); }

/* ---- Motor (mismo cálculo que logica/motor.js) ---- */
function grNota(it){ return Math.min(10, Math.max(1, .5*fzTo10(it.s) + .5*(GR_EXG[it.e]||1))); }
function grCompute(){
  var mem = grMem(), hoy = fzToday(), o = {}, r30 = 0, ex30 = 0, vistas = {};
  GR_FUENTES.forEach(function(f){ o[f.id] = {sw:0,sg:0,n:0,f30:0,s30:0}; });
  mem.logs.forEach(function(l){
    var ago = fzDaysAgo(l.date, hoy), w = Math.pow(.5, ago/GR_P.HALF);
    (l.items||[]).forEach(function(it){ var x = o[it.id]; if(!x) return; var g = grNota(it);
      x.sw += w; x.sg += w*g; x.n++; if(ago<30){ x.f30++; x.s30 += it.s; r30++; if(it.e>=3) ex30++; vistas[it.id] = 1; } });
  });
  mem.reg.forEach(function(r){ if(!grCompleta(r) || !o[r.fuente]) return; var gw = GR_REG_G[r.estado||1], x = o[r.fuente]; x.sw += gw[1]; x.sg += gw[1]*gw[0]; x.n += 1;
    if(fzDaysAgo(String(grUltimo(r)).slice(0, 10), hoy)<30) vistas[r.fuente] = 1; });
  var fuentes = GR_FUENTES.map(function(f){ var x = o[f.id], C = (x.sg + GR_P.K*GR_P.PRIOR)/(x.sw + GR_P.K);
    return Object.assign({}, f, {C:C, ev:x.n, f30:x.f30, sMed:x.f30 ? x.s30/x.f30 : 0,
      cls: x.n<1 ? "none" : C>=7 ? "bien" : C>=5 ? "camino" : "cuesta", conf: x.n<3 ? "Hipótesis" : (x.n<8 ? "En observación" : "Confirmada"), vista:!!vistas[f.id]}); });
  return {fuentes:fuentes, r30:r30, ex30:ex30, variedad:Object.keys(vistas).length};
}
function grIndice(F){ var w = F.filter(function(f){ return f.ev>=1; }); if(!w.length) return null; var s = 0, b = 0; w.forEach(function(f){ s += f.C*(f.f30+1); b += f.f30+1; }); return s/b; }
function grStreak(){
  var set = {}; grMem().logs.forEach(function(l){ set[l.date] = 1; });
  var d = new Date(), s = 0; if(!set[toISO(d)]) d.setDate(d.getDate()-1);
  while(set[toISO(d)]){ s++; d.setDate(d.getDate()-1); }
  return s;
}
function grHabituales(){
  var n = {}; grMem().logs.forEach(function(l){ (l.items||[]).forEach(function(i){ n[i.id] = (n[i.id]||0)+1; }); });
  var top = Object.keys(n).filter(function(id){ return GR_FU[id]; }).sort(function(a, b){ return n[b]-n[a]; }).slice(0, 8);
  ["familia","momentos","cuerpo","amigos","trabajo","naturaleza","logros","hogar"].forEach(function(id){ if(top.length<8 && top.indexOf(id)<0 && GR_FU[id]) top.push(id); });
  return top;
}
function grCarta(x){
  var quien = String(x.q).replace(/[.]$/, ""), cambio = String(x.c).replace(/[.]$/, ""), dev = String(x.d).replace(/[.]$/, "");
  return "Querido/a …:\n\nQuiero darte las gracias. "+quien.charAt(0).toUpperCase()+quien.slice(1)+".\n\nGracias a ello, "+emLow(cambio)+". No sé si alguna vez te lo he dicho, pero ha marcado mi vida.\n\nPor eso quiero devolvértelo: "+emLow(dev)+".\n\nGracias de corazón.";
}

/* ---- Cabecera ---- */
function grView(){
  var v = diarioModuleView(); if(v==="fuentes") v = "resultados";
  if(v!=="comunidad" && GR_TABS.every(function(t){ return t.id!==v; })) v = "inicio";
  return v;
}
function grTabLabel(id){ var t = GR_TABS.find(function(x){ return x.id===id; }); return t ? t.label : ""; }
function grHeadHTML(view){
  var inAn = GR_ANALISIS.indexOf(view)>=0;
  var where = view==="inicio" || view==="comunidad" ? '' : ' · '+(inAn ? 'Biblioteca › ' : '')+esc(grTabLabel(view));
  function tab(t){ return '<button type="button" class="text-tab'+(view===t.id?' active':'')+'" data-diario-module-tab="'+t.id+'" role="tab" aria-selected="'+(view===t.id)+'">'+esc(t.label)+'</button>'; }
  var main = GR_TABS.filter(function(t){ return GR_ANALISIS.indexOf(t.id)<0; }).map(tab).join('');
  var dd = !GR_ANALISIS.length ? '' : '<div class="fz-dd'+(inAn?' is-active':'')+'">'+
      '<button type="button" class="text-tab fz-dd-btn'+(inAn?' active':'')+'" data-fz-dd aria-haspopup="true" aria-expanded="false">Biblioteca '+iconSVG('chevronDown',13)+'</button>'+
      '<div class="fz-dd-menu" role="menu">'+GR_ANALISIS.map(function(id){
        return '<button type="button" role="menuitem" class="fz-dd-item'+(view===id?' is-on':'')+'" data-diario-module-tab="'+id+'">'+esc(grTabLabel(id))+'</button>';
      }).join('')+'</div>'+
    '</div>';
  return '<div class="card icp-greeting-card">'+
    '<div class="row between" style="align-items:flex-start;gap:14px;">'+
      '<div><h1 class="icp-greeting-title">Hola, '+esc(profileDisplayName())+'</h1>'+
        '<p class="sub fz-where" style="margin:6px 0 0;">Estás en <b>Gratitud</b>'+where+'</p></div>'+
      '<div class="row" style="gap:8px;align-items:center;flex:none;">'+
        '<button type="button" class="icp-head-cta-info icp-comunidad-btn" data-diario-module-tab="comunidad" aria-label="Comunidad" title="Comunidad">'+iconSVG('users',14)+'</button>'+
        '<span class="icp-streak-pill">'+iconSVG('flame',14)+'<span>'+tvDaysLabel(diarioStreakDays())+' de racha</span></span>'+
      '</div>'+
    '</div>'+
    '<div class="text-tabs val-tabs fz-tabs" style="padding:0;margin-top:18px;" role="tablist" aria-label="Gratitud">'+main+dd+'</div>'+
  '</div>';
}
function grKpisHTML(R){
  var idx = grIndice(R.fuentes);
  return '<div class="val-kpis fz-kpis">'+
    '<div><b>'+grStreak()+'</b><span>días seguidos</span></div>'+
    '<div><b>'+grMem().logs.length+'</b><span>registros</span></div>'+
    '<div><b>'+grMem().reg.length+'</b><span>gratitudes profundas</span></div>'+
    '<div><b>'+(idx ? fzNum(idx) : '—')+'</b><span>índice de gratitud</span></div>'+
  '</div>';
}

/* ---- Inicio ---- */
var GR_INICIO_CARDS = [
  {id:"descripcion", label:"Descripción", icon:"info", color:"#F7B98A"},
  {id:"actividades", label:"Meditaciones", icon:"play", color:"#F5A66E"},
  {id:"registro", label:"Registro", icon:"heart", color:"#F09A5B"},
  {id:"hoy", label:"Tareas diarias", icon:"edit", color:"#EC8A45"},
  {id:"fuentes", label:"Mis fuentes", icon:"sparkles", color:"#E57B30"},
  {id:"resultados", label:"Resultados", icon:"trophy", color:"#E0701F"}
];

/* Tareas diarias › Tu mentalidad y Propósito (David, 2026-11-22): Inicio con las tarjetas de Creencias
   y Actividades con el diseño de Creencias. Meditaciones de referencia («Prueba 1…4») donde aún no
   hay meditaciones propias. */
function diarioMentStreakCard(o){
  return {id:"hoy", title:"Tareas diarias", cover:"Hoy cuenta", img:o.img, pos:"60% 62%", bg:o.bgs[3],
    meta:o.st ? ('Racha de '+o.st+(o.st===1?' día':' días')) : 'Sin racha todavía', pct:o.ok?100:0, k:"Paso 4", t:o.ok ? "Hoy ya anotaste" : "Haz tu registro de hoy", s:"1 minuto al día",
    foot:o.ok ? "Vuelve mañana para seguir la racha" : o.foot};
}
function diarioMentCardsHTML(o){
  var M = o.meds, B = o.bgs || ["#D3C5F1","#B79CEA","#A98BE0","#8E6AD6","#7A56C8","#6A47B8"], I = o.img;
  return dccNavCardsHTML([
    {id:"descripcion", title:"Descripción", cover:o.descCover, img:I, pos:"20% 40%", bg:B[0],
      meta:"Cómo funciona el sistema", pct:o.has?100:0, k:"Paso 1", t:o.descT, s:"5 min de lectura", foot:"Empieza aquí si es tu primera vez"},
    {id:"actividades", title:"Meditaciones", cover:o.actCover, img:o.imgAct||I, pos:"50% 50%", bg:B[1],
      meta:"Meditaciones guiadas", pct:null, k:"Paso 2", t:"Escucha una meditación", s:M.length+" meditaciones · "+M.reduce(function(a,g){ return a+g.minutes; },0)+" min", foot:o.actFoot},
    {id:o.reg.id, title:"Registro", cover:o.reg.cover, img:I, pos:"40% 55%", bg:B[2],
      meta:o.reg.n ? (o.reg.n+' '+(o.reg.n===1?o.reg.u1:o.reg.u2)) : o.reg.empty, pct:Math.min(100, o.reg.n*20), k:"Paso 3", t:o.reg.n ? o.reg.t1 : o.reg.t0, s:o.reg.s, foot:o.reg.foot},
    diarioMentStreakCard({img:I, bgs:B, st:o.st, ok:o.ok, foot:o.hoyFoot}),
    o.bib ? {id:o.bib.id, title:o.bib.title, cover:o.bib.cover, img:I, pos:"75% 45%", bg:B[4],
      meta:o.bib.meta, pct:null, k:"Explora", t:o.bib.t, s:o.bib.s, foot:"Está en Biblioteca"} : null,
    {id:"resultados", title:"Resultados", cover:"Tu evolución", img:I, pos:"50% 80%", bg:B[5],
      meta:o.has ? "Se actualiza con tus registros" : "Se llena con tus registros", pct:null, k:"Mira", t:"Cómo vas cambiando", s:o.resS, foot:o.resFoot||"Está en Biblioteca"}
  ].filter(Boolean));
}
function grInicioCardsHTML(){
  var m = grMem(), hoy = fzToday();
  return diarioMentCardsHTML({img:"dev/Assets/Gratitud.jpg", meds:gratitudIcpMeds(), has:grHasData(), st:grStreak(), ok:m.logs.some(function(l){ return l.date===hoy; }),
    bgs:["#F7B98A","#F5A66E","#F09A5B","#EC8A45","#E57B30","#E0701F"],
    descCover:"Lo bueno que recibes", descT:"Entiende cómo agradecer de verdad", actCover:"Medita y agradece", actFoot:"Te ayuda a darte cuenta de lo bueno",
    reg:{id:"registro", cover:"Mis gratitudes", n:m.reg.length, u1:"gratitud", u2:"gratitudes", empty:"Aún sin gratitudes", t0:"Agradece algo de verdad", t1:"Revisa tus gratitudes", s:"Nombrar, darte cuenta y devolver", foot:"Lo que llenes aquí pasa a Resultados"},
    hoyFoot:"Por qué das las gracias hoy",
    bib:null, resFoot:"Tus registros, tus tareas diarias y tus 12 fuentes",
    resS:"Cuánta gratitud viva hay en tu vida"});
}
function abmInicioCardsHTML(){
  var m = abmMem(), hoy = fzToday();
  return diarioMentCardsHTML({img:"dev/Assets/Abundancia.jpg", meds:abundanciaIcpMeds(), has:abmHasData(), st:abmStreak(), ok:m.logs.some(function(l){ return l.date===hoy; }),
    bgs:["#F7B98A","#F5A66E","#F09A5B","#EC8A45","#E57B30","#E0701F"],
    descCover:"Hay suficiente", descT:"Entiende la mentalidad de abundancia", actCover:"Medita y abre", actFoot:"Te ayuda a mirar lo que sí tienes",
    reg:{id:"registro", cover:"Mis cambios", n:m.reg.length, u1:"cambio", u2:"cambios", empty:"Aún sin cambios", t0:"Transforma una creencia de escasez", t1:"Revisa tus cambios", s:"De la escasez a la acción", foot:"Lo que llenes aquí pasa a Resultados"},
    hoyFoot:"Dónde notaste escasez o abundancia hoy",
    bib:{id:"ambitos", title:"Mis ámbitos", cover:"Tus ámbitos", meta:"Dónde manda la escasez", t:"Mira tus ámbitos", s:"Las áreas de tu vida"},
    resS:"Cuánto cambia tu mirada al actuar"});
}
function vzmInicioCardsHTML(){
  var m = vzmMem(), hoy = fzToday();
  return diarioMentCardsHTML({img:"dev/Assets/Visualizacion.jpg", meds:vzmActMeds(), has:vzmHasData(), st:vzmStreak(), ok:m.logs.some(function(l){ return l.date===hoy; }),
    bgs:["#E6B8DD","#D69CCC","#C987BE","#B86AAE","#A85A9E","#C8566F"],
    descCover:"Lo que imaginas, lo haces", descT:"Entiende cómo visualizar bien", actCover:"Imagina y actúa", actFoot:"Visualizaciones guiadas cortas",
    reg:{id:"registro", cover:"Mis metas", n:m.reg.length, u1:"meta", u2:"metas", empty:"Aún sin metas", t0:"Convierte una meta en un plan", t1:"Revisa tus metas", s:"Deseo, obstáculo y plan", foot:"Lo que llenes aquí pasa a Resultados"},
    hoyFoot:"Qué técnica practicaste hoy",
    bib:{id:"tecnicas", title:"Mis técnicas", cover:"Tus técnicas", meta:"Las que mejor te funcionan", t:"Mira tus técnicas", s:"Técnicas de visualización"},
    resS:"Qué técnicas te mueven a actuar"});
}
function ptInicioCardsHTML(){
  var m = ptMem(), hoy = fzToday(), H = m.hist || {}, n = (H.moments||[]).length;
  return diarioMentCardsHTML({img:"dev/Assets/ICP.jpg", meds:icpPruebaMeds("d_pt"), has:ptHasData(), st:ptStreak(), ok:m.logs.some(function(l){ return l.date===hoy; }),
    bgs:["#E6B8DD","#D99BD0","#C97CC0","#B86AAE","#A0559A","#8A4583"],
    descCover:"No creas todo lo que piensas", descT:"Entiende tus trampas de pensamiento", actCover:"Medita y observa", actFoot:"Te ayuda a mirar tus pensamientos con calma",
    reg:{id:"historia", cover:"Mi historia", n:n, u1:"recuerdo", u2:"recuerdos", empty:ptHasHist() ? "Empezado" : "Aún sin empezar", t0:ptHasHist() ? "Sigue tu registro" : "Cuenta tus trampas", t1:"Añade otro recuerdo", s:"Las trampas en las que sueles caer", foot:"Lo que llenes aquí pasa a Resultados"},
    hoyFoot:"La trampa en la que caíste hoy",
    bib:{id:"trampas", title:"Mis trampas", cover:"22 trampas", meta:"Trampas de pensamiento", t:"Encuentra las que te suenan", s:"22 trampas habituales"},
    resS:"Qué estrategias te funcionan"});
}
function ppInicioCardsHTML(){
  var m = ppMem(), hoy = fzToday();
  return diarioMentCardsHTML({img:"dev/Assets/Proposito.png", imgAct:"dev/Assets/PropositoCrecimiento.jpg", meds:PROPOSITO_MEDITACIONES(), has:ppHasData(), st:ppStreak(), ok:m.logs.some(function(l){ return l.date===hoy; }),
    bgs:["#D3C5F1","#C4B0EE","#B79CEA","#A98BE0","#8E6AD6","#6A47B8"],
    descCover:"Vive con sentido", descT:"Entiende cómo funciona tu propósito", actCover:"Medita y elige", actFoot:"Te ayuda a conectar con lo que importa",
    reg:{id:"registro", cover:"Mi propósito", n:m.mapa.length, u1:"experiencia", u2:"experiencias", empty:"Aún sin experiencias", t0:"Define tu primera experiencia", t1:"Revisa tu propósito", s:"Experiencia, crecimiento y contribución", foot:"Lo que llenes aquí pasa a Resultados"},
    hoyFoot:"A qué dedicaste tu energía hoy",
    bib:{id:"areas", title:"Mis áreas", cover:"Tus áreas", meta:"Las áreas de tu vida", t:"Mira tus áreas", s:"Las que conviene reconectar"},
    resS:"Tu propósito en tres columnas"});
}
/* Visualización › Actividades: sus 4 visualizaciones guiadas, con el diseño de Creencias. */
var _vzmActMeds = null;
function vzmActMeds(){
  if(_vzmActMeds) return _vzmActMeds;
  return (_vzmActMeds = VZM_MED.map(function(m, i){
    var d = String(m.desc||"").replace(/\.\s*$/, "");
    return {id:"vzm_"+m.id, num:i+1, title:m.n, phase:["Descubrir","Construir","Integrar","Calma"][i%4], minutes:Math.max(1, Math.round(m.min||3)),
      subtitle:esc(d), para:esc(d.charAt(0).toLowerCase()+d.slice(1)), prepara:"un lugar tranquilo y unos minutos sin interrupciones.",
      escribe:["Qué imaginaste.","El primer paso que eliges."], cierre:"", guion:m.fases||[], video:m.video||null};
  }));
}
function vzmActVideos(){ var v = {}; vzmActMeds().forEach(function(g){ if(g.video) v[g.id] = g.video; }); return v; }
/* Actividades de Tareas diarias con el diseño de Creencias. */
function diarioMedActividades(head, list, videos, wireHead, rerender, subtab, viewFn){
  if(!state.icpMeditationCountsLoaded){
    $("#main").innerHTML = head + loadingOrStuckCard("Meditaciones", true); wireHead();
    setTimeout(function(){ if(state.activeTab==="diario" && state.diarioSubtab===subtab && viewFn()==="actividades") rerender(); }, 1500);
    return;
  }
  if(!list.some(function(g){ return g.id===state.creenciasActividadSel; })) state.creenciasActividadSel = list[0].id;
  $("#main").innerHTML = head + medActividadesHTML(list, videos||{});
  wireHead(); wireCreenciasActividades(rerender);
}
function grInicioHTML(){
  var R = grCompute(), todayLog = grMem().logs.find(function(l){ return l.date===fzToday(); });
  var cards = grInicioCardsHTML();
  var pend = grMem().reg.filter(function(r){ return grCompleta(r) && (r.estado||1)===1; });
  var next = !todayLog ? {t:'Tu registro de hoy', d:'En menos de un minuto: por qué das las gracias hoy, cuánto lo sentiste y si lo expresaste.', go:'hoy', b:'Registrar hoy'}
    : !grMem().reg.length ? {t:'Agradece algo de verdad', d:'En «Registro»: a quién o a qué, qué cambió en tu vida gracias a ello y cómo vas a devolverlo.', go:'registro', b:'Ir a Registro'}
    : pend.length ? {t:'Gratitud pendiente', d:'Tienes '+(pend.length===1 ? 'una gratitud' : pend.length+' gratitudes')+' sin expresar. Solo falta hacerlo.', go:'resultados', b:'Ver en Resultados'}
    : {t:'Registro de hoy completado', d:'Mira cuánta gratitud viva hay en tu vida y qué fuentes no estás mirando.', go:'resultados', b:'Ver mis resultados'};
  return diarioInicioCarouselHTML(cards, "gratitud")+
    '<div class="val-page fz-page"><section class="card fz-next">'+
      '<div class="fz-next-t"><h3>'+esc(next.t)+'</h3><p class="sub">'+esc(next.d)+'</p></div>'+
      '<button type="button" class="btn primary" data-diario-module-tab="'+next.go+'">'+esc(next.b)+'</button>'+
    '</section>'+
    '<section class="card">'+grKpisHTML(R)+'</section></div>';
}

/* ---- Descripción ---- */
function grDescripcionHTML(){
  function step(n, t, d, go){ return '<li class="fz-step"><span class="val-step-n">'+n+'</span><div><b>'+esc(t)+'</b><p class="sub">'+esc(d)+'</p><button type="button" class="fz-link" data-diario-module-tab="'+go+'">Ir a '+esc(t)+' '+iconSVG('chevronRight',13)+'</button></div></li>'; }
  function cls(c, t, d){ return '<div class="fz-res '+c+'"><b>'+esc(t)+'</b><p>'+esc(d)+'</p></div>'; }
  return '<section class="card val-hero">'+
      '<h2 class="val-hero-t">Date cuenta de lo bueno y devuélvelo</h2>'+
      '<p>Agradecer no es obligarte a estar contento. Es darte cuenta de lo bueno que recibes, reconocer de dónde viene y devolverlo. Practicarla, y sobre todo expresarla, mejora el bienestar y une más a las personas.</p>'+
      '<div class="val-hero-stats"><div><b>12</b><span>fuentes de gratitud</span></div><div><b>8</b><span>formas de expresarla</span></div><div><b>1 min</b><span>al día</span></div></div>'+
      '<button type="button" class="btn primary" data-diario-module-tab="hoy">'+iconSVG('play',14)+'<span>'+(grHasData() ? 'Seguir' : 'Empezar')+'</span></button>'+
    '</section>'+
    '<section class="card"><h3>Agradecer de verdad tiene tres pasos</h3><p class="sub"><b>Nombrar</b> lo que recibiste, darte cuenta de <b>qué cambió en tu vida</b> gracias a ello y <b>devolverlo</b>. Expresar la gratitud es lo que más bienestar da y lo que más une a las personas.</p>'+
      '<div class="pp-legend">'+GR_MSTEP.map(function(s, i){ return '<span><i style="background:'+s.col+'"></i>'+(i+1)+'. '+esc(s.n)+'</span>'; }).join('<span class="pp-arrow">→</span>')+'</div></section>'+
    '<div class="val-desc-grid">'+
      '<section class="card"><h3>Qué vas a hacer</h3><ol class="fz-steps">'+
        step(1, "Registro", "Cuando quieras agradecer algo de verdad: a quién o a qué, qué cambió en tu vida gracias a ello y cómo vas a devolverlo. Tres pasos, en orden.", "registro")+
        step(2, "Tareas diarias", "En menos de un minuto: elige de una a tres cosas por las que das las gracias, cuánto lo sentiste y si lo expresaste. No hace falta hacerlo todos los días.", "hoy")+
        step(3, "Resultados", "Todo lo que registras, junto: tus gratitudes en tres columnas, tus tareas diarias recientes, cuánto expresas lo que sientes, lo que tienes pendiente de devolver y tus 12 fuentes de gratitud con una nota de 1 a 10.", "resultados")+
      '</ol></section>'+
      '<section class="card"><h3>Qué significan tus resultados</h3>'+
        cls("is-fort", "Gratitud viva", "En esta fuente notas lo bueno y lo expresas.")+
        cls("is-eme", "A ratos", "A veces lo notas; otras veces lo das por hecho.")+
        cls("is-learn", "Por descubrir", "Aquí hay cosas buenas que aún no estás mirando.")+
        '<p class="sub" style="margin-top:10px;">Al principio verás muchas «hipótesis»: es normal. Con los días, los resultados se confirman.</p>'+
      '</section>'+
    '</div>'+
    '<section class="card"><h3>Las 12 fuentes de gratitud</h3><div class="fz-doms">'+GR_GRUPO_ORDER.map(function(k){ var g = GR_GRUPOS[k]; return '<div class="fz-dom-card"><span class="fz-dot" style="background:'+g.col+'"></span><div><b>'+esc(g.n)+'</b><span>'+esc(GR_FUENTES.filter(function(f){ return f.g===k; }).map(function(f){ return f.n; }).join(", "))+'</span></div></div>'; }).join('')+'</div></section>'+
    '<section class="card"><h3>Ten en cuenta</h3><ul class="val-list is-muted">'+
      '<li>Si un día no sientes gratitud, no pasa nada. Responder «Nada» también vale.</li>'+
      '<li>No tienes que agradecer lo que te hizo daño.</li>'+
      '<li>La gratitud ayuda, pero no sustituye la ayuda profesional si lo estás pasando mal.</li>'+
      '<li>Tus respuestas son privadas: solo las ves tú. Las cartas no se envían solas.</li>'+
      '<li>Si te cuesta sentir algo durante mucho tiempo, habla con un profesional. Si en algún momento piensas en hacerte daño, llama al <b>024</b> (gratuito, 24 horas). En una emergencia, al <b>112</b>.</li>'+
    '</ul></section>';
}

/* ---- Registro ---- */
function grRegistroHTML(){
  var U = grUi(), M = grMem().reg;
  if(!U.ed) U.ed = {id:null, step:0, modo:"nuevo"};
  var ed = U.ed, x = ed.id ? grFind(ed.id) : null;
  if(ed.id && !x){ U.ed = ed = {id:null, step:0, modo:"nuevo"}; }
  var st = GR_MSTEP[ed.step];
  var h = '<section class="card"><h3>Tu registro de gratitud</h3><p class="sub">Agradecer de verdad tiene tres pasos: <b>nombrar</b> lo que recibiste, darte cuenta de <b>qué cambió en tu vida</b> gracias a ello y <b>devolverlo</b>. Expresar la gratitud es lo que más bienestar da y lo que más une a las personas.</p>'+
    '<div class="pp-legend">'+GR_MSTEP.map(function(s, i){ return '<span><i style="background:'+s.col+'"></i>'+(i+1)+'. '+esc(s.n)+'</span>'; }).join('<span class="pp-arrow">→</span>')+'</div></section>';
  h += '<section class="card pp-wz" style="border-top:4px solid '+st.col+'">'+
    '<div class="pp-steps">'+GR_MSTEP.map(function(s, i){
      var hecho = x && x[s.k], act = i===ed.step, ok = grPasoListo(x, i);
      return '<span class="pp-step'+(act?' is-act':hecho?' is-done':'')+'" style="'+(act?'background:'+s.col+';':'')+'">'+(hecho && !act ? '✓ ' : ok ? '' : '🔒 ')+(i+1)+'. '+esc(s.n)+'</span>';
    }).join('')+'</div>'+
    '<span class="fz-stepk" style="color:'+st.col+'">'+(!ed.id ? 'Nueva gratitud · ' : '')+'Paso '+(ed.step+1)+' de 3 · '+esc(st.n)+(ed.modo==="editar" ? ' · editando' : '')+'</span>'+
    '<h3>'+esc(st.q)+'</h3><p class="sub">'+esc(st.d)+'</p>';
  if(ed.step>=1) h += '<div class="fz-res" style="border-left-color:'+GR_COL.q+'"><div class="fz-lbl" style="margin-top:0">A quién o a qué</div><p>'+esc(x.q)+'</p></div>';
  if(ed.step>=2) h += '<div class="fz-res" style="border-left-color:'+GR_COL.c+';margin-top:8px"><div class="fz-lbl" style="margin-top:0">Qué cambió en mí</div><p>'+esc(x.c)+'</p></div>';
  var val = ed.draft!=null ? ed.draft : (x ? x[st.k] : "");
  h += '<textarea class="fz-input pp-ta" id="gr-wz" rows="3" placeholder="'+esc(st.hint)+'">'+esc(val||"")+'</textarea>';
  if(ed.step===0){
    var fSel = ed.fuente!==undefined ? ed.fuente : (x ? x.fuente : null);
    h += '<select class="fz-input" id="gr-wzf"><option value="">¿De qué fuente es? (opcional)</option>'+GR_GRUPO_ORDER.map(function(k){ return '<optgroup label="'+esc(GR_GRUPOS[k].n)+'">'+GR_FUENTES.filter(function(f){ return f.g===k; }).map(function(f){ return '<option value="'+f.id+'"'+(fSel===f.id?' selected':'')+'>'+esc(f.n)+'</option>'; }).join('')+'</optgroup>'; }).join('')+'</select>';
  }
  if(ed.step===2){
    var fm = ed.forma!==undefined ? ed.forma : (x ? x.forma : null);
    h += '<p class="fz-q">Forma (opcional)</p><div class="fz-chips">'+GR_EXPR.map(function(e){ var on = fm===e.id; return '<button type="button" class="val-fchip fz-chip'+(on?' is-on':'')+'" title="'+esc(e.def)+'" data-gr="forma:'+e.id+'" aria-pressed="'+on+'">'+esc(e.n)+'</button>'; }).join('')+'</div>'+
      (fm && GR_EX[fm] ? '<p class="sub" style="margin-top:8px;">'+esc(GR_EX[fm].def)+'</p>' : '');
  }
  h += '<div class="row" style="gap:8px;margin-top:14px;flex-wrap:wrap;"><button type="button" class="btn primary" style="background:'+st.col+';border-color:'+st.col+'" data-gr="paso:0">'+esc(ed.modo==="editar" ? "Guardar cambios" : st.next)+'</button>'+
    (ed.id ? '<button type="button" class="btn" data-gr="edclose:0">'+(ed.modo==="editar" ? 'Cancelar' : 'Terminar más tarde')+'</button>' : '')+'</div>';
  if(ed.modo==="nuevo" && ed.step===2) h += '<p class="sub" style="margin-top:8px;">Este paso se habilita solo cuando has escrito qué cambió en ti.</p>';
  h += '</section>';
  if(M.length) h += '<p class="sub" style="text-align:center;">Tus gratitudes guardadas están en <button type="button" class="fz-link" data-diario-module-tab="resultados">Resultados</button>.</p>';
  return h;
}

/* ---- Hoy ---- */
function grChipsListHTML(){
  var ck = grCk();
  function chip(f){ var on = ck.sel.indexOf(f.id)>=0; return '<button type="button" class="val-fchip fz-chip'+(on?' is-on':'')+'" data-gr="tog:'+f.id+'"'+(!on && ck.sel.length>=3?' disabled':'')+' aria-pressed="'+on+'"><span class="fz-dot" style="background:'+GR_GRUPOS[f.g].col+'"></span>'+esc(f.n)+'</button>'; }
  if(ck.q){
    var q = fzNorm(ck.q), m = GR_FUENTES.filter(function(f){ return fzNorm(f.n+" "+f.desc).indexOf(q)>=0; });
    return m.length ? '<div class="fz-chips">'+m.map(chip).join('')+'</div>' : '<p class="sub">No hay ninguna fuente con «'+esc(ck.q)+'».</p>';
  }
  if(ck.all){
    return GR_GRUPO_ORDER.map(function(k){ var g = GR_GRUPOS[k]; return '<div class="fz-dom"><span class="fz-dot" style="background:'+g.col+'"></span>'+esc(g.n)+'</div><div class="fz-chips">'+GR_FUENTES.filter(function(f){ return f.g===k; }).map(chip).join('')+'</div>'; }).join('')+
      '<button type="button" class="fz-link" data-gr="all:0">Ver solo mis habituales</button>';
  }
  var top = grHabituales(), extra = ck.sel.filter(function(id){ return top.indexOf(id)<0; });
  return '<div class="fz-dom">Tus habituales</div><div class="fz-chips">'+top.concat(extra).map(function(id){ return chip(GR_FU[id]); }).join('')+'</div>'+
    '<button type="button" class="fz-link" data-gr="all:1">Ver todas (12)</button>';
}
function grHoyHTML(){
  var mem = grMem(), ck = grCk(), hoy = fzToday(), todayLog = mem.logs.find(function(l){ return l.date===hoy; });
  var h = '<section class="card">'+grKpisHTML(grCompute())+'</section>';
  var pend = mem.reg.filter(function(r){ return grCompleta(r) && (r.estado||1)===1; });
  if(pend.length) h += '<section class="card fz-banner"><div class="val-notice">'+iconSVG('heart',18)+'<div><b>Gratitud pendiente</b><p class="sub">Tienes '+(pend.length===1 ? 'una gratitud' : pend.length+' gratitudes')+' sin expresar. La primera: <b>'+esc(pend[0].q)+'</b>.</p><button type="button" class="btn" data-diario-module-tab="resultados" style="margin-top:10px;">Ver en Resultados</button></div></div></section>';
  if(todayLog && !ck.editing){
    return h + '<section class="card val-empty fz-done">'+iconSVG('check',30)+'<h3>Registro de hoy completado</h3>'+
      '<p class="sub">Hoy diste las gracias por: '+esc(todayLog.items.map(function(i){ return GR_FU[i.id] ? emLow(GR_FU[i.id].n) : i.id; }).join(", "))+'.</p>'+
      '<div class="row" style="gap:8px;justify-content:center;flex-wrap:wrap;"><button type="button" class="btn primary" data-diario-module-tab="resultados">Ver mis resultados</button><button type="button" class="btn" data-gr="edit:0">Editar</button></div>'+
      '<p class="sub" style="margin-top:12px;">¿Hay alguien a quien quieras agradecer de verdad? Hazlo en <button type="button" class="fz-link" data-diario-module-tab="registro">Registro</button>.</p></section>';
  }
  h += '<section class="card"><span class="fz-stepk">Paso 1 de 3 · 10 segundos</span><h3>¿Por qué das las gracias hoy?</h3><p class="sub">Elige de una a tres cosas. Si hoy no te sale, no pasa nada: vuelve otro día.</p>'+
    '<label class="fz-search">'+iconSVG('search',15)+'<input type="search" id="gr-q" placeholder="Buscar una fuente…" value="'+esc(ck.q||"")+'" aria-label="Buscar una fuente"></label>'+
    '<div id="gr-chips-box">'+grChipsListHTML()+'</div></section>';
  if(ck.sel.length){
    h += '<section class="card"><span class="fz-stepk">Paso 2 de 3 · 40 segundos</span><h3>¿Qué fue y lo expresaste?</h3>';
    ck.sel.forEach(function(id){
      var f = GR_FU[id], d = ck.d[id] || (ck.d[id] = {t:""});
      h += '<div class="fz-rate"><h4>'+esc(f.n)+'</h4>'+
        '<input type="text" class="fz-input" data-gr-t="'+id+'" maxlength="200" placeholder="Qué fue, en una frase. Ej.: '+esc(f.ej)+'" value="'+esc(d.t||"")+'">'+
        '<p class="fz-q">¿Cuánto lo sentiste?</p><div class="fz-scale">'+GR_SENT.map(function(l, i){ return '<button type="button" class="fz-sc'+(d.s===i+1?' is-on':'')+'" data-gr="s:'+id+':'+(i+1)+'" aria-pressed="'+(d.s===i+1)+'"><b>'+(i+1)+'</b><span>'+esc(l)+'</span></button>'; }).join('')+'</div>'+
        '<p class="fz-q">¿Lo expresaste?</p><div class="fz-pair">'+GR_EXPRESO.map(function(e){ return '<button type="button" class="fz-pair-b'+(d.e===e.v?' is-on':'')+'" data-gr="e:'+id+':'+e.v+'">'+esc(e.n)+'</button>'; }).join('')+'</div></div>';
    });
    h += '</section>';
    h += '<section class="card"><span class="fz-stepk">Paso 3 de 3 · 10 segundos · opcional</span><h3>Imagina que no hubiera pasado</h3>'+
      '<p class="sub">¿Qué te faltaría hoy si <b>'+esc(emLow(GR_FU[ck.sel[0]].n))+'</b> no estuviera en tu vida?</p>'+
      '<input type="text" class="fz-input" id="gr-falta" maxlength="200" placeholder="Ej.: me sentiría mucho más solo" value="'+esc(ck.falta||"")+'"></section>';
    var ok = ck.sel.every(function(id){ var d = ck.d[id]; return d && d.s && d.e; });
    h += '<div class="fz-savebar"><button type="button" class="btn primary" data-gr="save:0"'+(ok?'':' disabled')+'>'+iconSVG('check',15)+'<span>Guardar registro de hoy</span></button>'+(ok?'':'<span class="sub">Responde las dos preguntas de cada cosa.</span>')+'</div>';
  }
  return h;
}

/* ---- Mis fuentes ---- */
function grEmptyHTML(msg){
  return '<section class="card val-empty">'+iconSVG('heart',30)+'<h3>Aún no hay datos</h3><p class="sub">'+esc(msg)+'</p>'+
    '<div class="row" style="gap:8px;justify-content:center;flex-wrap:wrap;"><button type="button" class="btn primary" data-diario-module-tab="hoy">Registrar hoy</button><button type="button" class="btn" data-diario-module-tab="registro">Ir a Registro</button></div></section>';
}
function grFuentesHTML(){
  if(!grHasData()) return grEmptyHTML("Haz tu primer registro en «Tareas diarias» o completa una gratitud en «Registro» para ver tus 12 fuentes con su nota.");
  var R = grCompute(), sort = state.grSort || "nota", M = grMem().reg;
  function row(f){
    var col = GR_GRUPOS[f.g].col, nreg = M.filter(function(r){ return r.fuente===f.id; }).length;
    return '<div class="fz-cap">'+
      '<div class="fz-cap-h"><span class="fz-dot" style="background:'+col+'"></span><b>'+esc(f.n)+'</b><span class="fz-score'+(f.ev?'':' is-muted')+'">'+fzNum(f.C)+'</span></div>'+
      '<p class="sub">'+esc(f.desc)+'</p><p class="em-msg"><b>Pregúntate:</b> '+esc(f.preg)+'</p>'+
      '<div class="fz-bars"><span>Gratitud</span><div class="fz-bar"><i style="width:'+(f.C*10)+'%;background:'+col+'"></i></div></div>'+
      '<div class="fz-tags"><span class="fz-tag '+GR_CLS[f.cls][1]+'">'+GR_CLS[f.cls][0]+'</span>'+
        (f.f30 ? '<span class="fz-tag is-conf">'+f.f30+' '+(f.f30===1?'vez':'veces')+' este mes</span>' : '')+
        (nreg ? '<span class="fz-tag is-dorm">'+nreg+' en tu registro</span>' : '')+
        (f.ev ? '<span class="fz-tag is-conf">'+f.conf+'</span>' : '')+'</div>'+
    '</div>';
  }
  var body;
  if(sort==="nota") body = '<div class="fz-cap-grid">'+R.fuentes.slice().sort(function(a, b){ return ((b.ev>0)-(a.ev>0)) || (b.C-a.C); }).map(row).join('')+'</div>';
  else body = GR_GRUPO_ORDER.map(function(k){ var g = GR_GRUPOS[k]; return '<div class="fz-dom"><span class="fz-dot" style="background:'+g.col+'"></span>'+esc(g.n)+'</div><div class="fz-cap-grid">'+R.fuentes.filter(function(f){ return f.g===k; }).map(row).join('')+'</div>'; }).join('');
  return '<section class="card"><div class="row between" style="gap:12px;flex-wrap:wrap;align-items:flex-end;"><div><h3>Tus 12 fuentes de gratitud</h3><p class="sub">La nota de 1 a 10 mide cuánta gratitud viva hay en cada fuente: cuánto la sientes y cuánto la expresas. Sin datos, todas parten de 5,5.</p></div>'+
    '<div class="seg fz-seg" role="group" aria-label="Ordenar"><button type="button" class="fz-seg-b'+(sort==="nota"?' is-on':'')+'" data-gr="sort:nota">Por nota</button><button type="button" class="fz-seg-b'+(sort==="grupo"?' is-on':'')+'" data-gr="sort:grupo">Por grupo</button></div></div>'+
    body+'</section>';
}

/* ---- Resultados ---- */
function grHistHTML(x){
  return '<div class="pp-hist">'+x.log.slice().sort(function(p, q){ return p.f<q.f ? 1 : -1; }).map(function(l){
    var t = esc(GR_CAMPO[l.campo]||l.campo)+': '+esc(GR_TIPO[l.tipo]||l.tipo);
    if(l.campo==="fuente") t += ' ('+esc(l.antes && GR_FU[l.antes] ? GR_FU[l.antes].n : "sin fuente")+' → '+esc(l.despues && GR_FU[l.despues] ? GR_FU[l.despues].n : "sin fuente")+')';
    else if(l.campo==="forma") t += ' ('+esc(l.antes && GR_EX[l.antes] ? GR_EX[l.antes].n : "sin forma")+' → '+esc(l.despues && GR_EX[l.despues] ? GR_EX[l.despues].n : "sin forma")+')';
    else if(l.campo==="estado") t += ' ('+esc(GR_EST_LBL[l.antes-1]||"–")+' → '+esc(GR_EST_LBL[l.despues-1]||"")+')';
    else if(l.tipo==="editado") t += '<br><span class="sub">Antes: «'+esc(ppCorto(l.antes))+'»<br>Ahora: «'+esc(ppCorto(l.despues))+'»</span>';
    else if(l.despues) t += ' «'+esc(ppCorto(l.despues))+'»';
    return '<div class="pp-hist-i"><b>'+ppFdt(l.f)+'</b> · '+t+'</div>';
  }).join('')+'</div>';
}
function grColsHTML(){
  var U = grUi();
  var M = grMem().reg.slice().sort(function(p, q){ return (p.id===U.recien ? -1 : q.id===U.recien ? 1 : 0) || (((p.estado||1)===3)-((q.estado||1)===3)) || (grUltimo(q)<grUltimo(p) ? -1 : 1); });
  var h = '<section class="card"><h3>Tu gratitud en tres columnas</h3><p class="sub">Lo que recibiste, lo que cambió en ti y cómo lo devuelves.</p>';
  if(!M.length) return h+'<p class="sub">Aún no has registrado ninguna gratitud profunda.</p><button type="button" class="fz-link" data-diario-module-tab="registro">Ir a Registro '+iconSVG('chevronRight',13)+'</button></section>';
  h += '<div class="pp-cols pp-colhead">'+GR_MSTEP.map(function(s){ return '<div class="pp-colh" style="background:'+s.col+'">'+esc(s.n)+'</div>'; }).join('')+'</div>';
  M.forEach(function(x){
    var nuevo = x.id===U.recien, est = x.estado||1;
    h += '<div class="pp-exp'+(nuevo?' is-new':'')+'" id="gr-row-'+x.id+'"><div class="pp-cols">'+GR_MSTEP.map(function(s, i){
      var cambios = x.log.filter(function(l){ return l.campo===s.k; }).sort(function(a, b){ return a.f<b.f ? -1 : 1; }), ult = cambios[cambios.length-1];
      if(U.colEd && U.colEd.id===x.id && U.colEd.k===s.k) return '<div class="pp-colc is-edit" style="border-top-color:'+s.col+'"><span class="pp-colk" style="color:'+s.col+'">'+esc(s.n)+'</span><textarea class="fz-input pp-ta" id="gr-ce-'+x.id+'-'+s.k+'" rows="4">'+esc(x[s.k]||"")+'</textarea>'+
        '<button type="button" class="btn primary" style="background:'+s.col+';border-color:'+s.col+'" data-gr="cellsave:'+x.id+':'+s.k+'">Guardar</button><button type="button" class="fz-link" data-gr="cellcancel:0">Cancelar</button></div>';
      if(!x[s.k]){ var ok = grPasoListo(x, i); return '<div class="pp-colc is-empty"><span class="pp-colk">'+esc(s.n)+'</span>'+(ok ? 'Pendiente<br><button type="button" class="fz-link" data-gr="celled:'+x.id+':'+s.k+'">Definir</button>' : '🔒 Se habilita al definir qué cambió en ti')+'</div>'; }
      return '<div class="pp-colc" style="border-top-color:'+s.col+'"><span class="pp-colk" style="color:'+s.col+'">'+esc(s.n)+'</span><p>'+esc(x[s.k])+'</p>'+
        (i===0 && x.fuente && GR_FU[x.fuente] ? '<div class="fz-tags"><span class="fz-tag is-dorm">'+esc(GR_FU[x.fuente].n)+'</span></div>' : '')+
        (i===2 ? '<div class="fz-tags">'+(x.forma && GR_EX[x.forma] ? '<span class="fz-tag is-conf">'+esc(GR_EX[x.forma].n)+'</span>' : '')+'<span class="fz-tag '+(est===3 ? 'is-fort' : est===2 ? 'is-eme' : 'is-des')+'">'+GR_EST_LBL[est-1]+'</span></div>' : '')+
        '<p class="pp-cmeta">'+(cambios.length>1 ? (cambios.length-1)+' '+(cambios.length===2 ? 'cambio' : 'cambios')+' · último '+ppFdt(ult.f) : ult ? 'Definido el '+ppFdt(ult.f) : '')+'</p>'+
        '<button type="button" class="fz-link" data-gr="celled:'+x.id+':'+s.k+'">Editar</button></div>';
    }).join('')+'</div>'+
    (nuevo ? '<p class="pp-new">'+iconSVG('check',13)+' Acabas de completar esta gratitud</p>' : '')+
    (grCompleta(x) ? '<div class="fz-pair is-3 pp-est">'+GR_EST_LBL.map(function(l, j){ return '<button type="button" class="fz-pair-b'+(est===j+1?' is-on':'')+'" data-gr="est:'+x.id+':'+(j+1)+'">'+esc(l)+'</button>'; }).join('')+'</div>' : '')+
    '<div class="pp-links">'+
      (grCompleta(x) ? '<button type="button" class="fz-link" data-gr="tcarta:'+x.id+'">'+(U.cartaOpen[x.id] ? 'Ocultar' : 'Ver')+' borrador de carta</button>' : '')+
      '<button type="button" class="fz-link" data-gr="thist:'+x.id+'">'+(U.histOpen[x.id] ? 'Ocultar' : 'Ver')+' historial ('+x.log.length+')</button>'+
      '<button type="button" class="fz-link is-danger" data-gr="delreg:'+x.id+'">'+(U.delPend===x.id ? '¿Seguro? Pulsa otra vez' : 'Eliminar')+'</button>'+
    '</div>'+
    (U.cartaOpen[x.id] && grCompleta(x) ? '<div class="fz-res" style="border-left-color:'+GR_COL.d+'"><div class="fz-lbl" style="margin-top:0">Borrador de carta de gratitud</div><p class="sub">Cámbiala a tu manera. La app no la envía: tú decides si la mandas o se la lees en persona.</p><textarea class="fz-input pp-ta" id="gr-carta-'+x.id+'" rows="9">'+esc(grCarta(x))+'</textarea><div class="row" style="margin-top:8px;"><button type="button" class="btn" data-gr="copiar:'+x.id+'">'+iconSVG('download',14)+'<span>Copiar carta</span></button></div></div>' : '')+
    (U.histOpen[x.id] ? grHistHTML(x) : '')+
    '</div>';
  });
  var inc = M.filter(function(x){ return !grCompleta(x); }).length;
  return h+(inc ? '<p class="sub" style="margin-top:8px;">'+(inc===1 ? 'Una gratitud está' : inc+' gratitudes están')+' sin completar.</p>' : '')+'<button type="button" class="fz-link" data-diario-module-tab="registro">Ir a Registro '+iconSVG('chevronRight',13)+'</button></section>';
}
function grResultadosHTML(){
  var mem = grMem(), R = grCompute(), con = R.fuentes.filter(function(f){ return f.ev>=1; }), hoy = fzToday();
  var h = '';
  var nada = mem.logs.filter(function(l){ return fzDaysAgo(l.date, hoy)<14; }).reduce(function(t, l){ return t + (l.items||[]).filter(function(i){ return i.s===1; }).length; }, 0);
  if(nada>=5) h += '<section class="card em-support"><h3>Estos días te cuesta sentir gratitud</h3><p>Es normal tener épocas así, y no es culpa tuya. Si llevas tiempo sin sentir casi nada, puede ser señal de desánimo: hablar con alguien de confianza o con un profesional puede ayudarte. Si en algún momento piensas en hacerte daño, llama al <b>024</b> (gratuito, 24 horas). En una emergencia, al <b>112</b>.</p></section>';
  h += '<section class="card">'+grKpisHTML(R)+'</section>';
  h += grColsHTML() + grDiasHTML();
  if(!con.length) return h+'<section class="card val-empty">'+iconSVG('heart',30)+'<h3>Faltan registros</h3><p class="sub">Para ver el resto de resultados haz algún registro en «Tareas diarias» o completa una gratitud en «Registro».</p><div class="row" style="justify-content:center;"><button type="button" class="btn primary" data-diario-module-tab="hoy">Registrar hoy</button></div></section>';
  var idx = grIndice(R.fuentes);
  h += '<section class="card fz-resil"><div class="row between" style="align-items:baseline;gap:12px;"><h3>Índice de gratitud</h3><span class="fz-big">'+fzNum(idx)+'</span></div>'+
    '<div class="fz-bar is-lg"><i style="width:'+(idx*10)+'%"></i></div><p class="sub">Cuánta gratitud viva hay en tu vida: cuánto la sientes y cuánto la expresas.</p></section>';
  if(R.r30){
    var pe = R.ex30/R.r30;
    h += '<section class="card"><h3>Cuánto la expresas</h3><p class="sub">Este mes dijiste, escribiste o devolviste el <b>'+Math.round(pe*100)+' %</b> de lo que agradeciste.</p>'+
      '<div class="em-meter"><i style="width:'+(pe*100)+'%;background:var(--accent)"></i></div>'+
      '<p class="sub">'+(pe>=.5 ? 'Expresar la gratitud es lo que más bienestar da y lo que más une a las personas. Sigue así.' : 'Sentir gratitud está bien, pero <b>decirla</b> es lo que más efecto tiene. Prueba hoy con un mensaje concreto: qué hizo y qué significó para ti.')+'</p></section>';
  }
  var pend = mem.reg.filter(function(r){ return grCompleta(r) && (r.estado||1)===1; });
  if(pend.length){
    h += '<section class="card"><h3>Gratitud pendiente de expresar</h3><p class="sub">Ya sabes qué quieres devolver. Solo falta hacerlo.</p><div class="fz-res-list">'+pend.map(function(r){
      return '<div class="fz-res is-learn"><div class="fz-res-top"><b>'+esc(r.q)+'</b></div><p><b>Tu plan:</b> '+esc(r.d)+'</p><div class="row" style="gap:8px;margin-top:10px;flex-wrap:wrap;"><button type="button" class="btn" data-gr="est:'+r.id+':2">Ya lo expresé</button><button type="button" class="fz-link" data-gr="vercarta:'+r.id+'">Ver borrador de carta</button></div></div>';
    }).join('')+'</div></section>';
  }
  var top = con.filter(function(f){ return f.cls==="bien"; }).sort(function(a, b){ return b.C-a.C; }).slice(0, 5);
  if(top.length) h += '<section class="card"><h3>Donde tu gratitud está viva</h3><p class="sub">Aquí lo bueno no te pasa desapercibido.</p><div class="fz-res-list">'+top.map(function(f){ return '<div class="fz-res is-fort"><div class="fz-res-top"><b>'+esc(f.n)+'</b><span>'+fzNum(f.C)+'</span></div></div>'; }).join('')+'</div></section>';
  var olv = R.fuentes.filter(function(f){ return !f.vista; });
  h += '<section class="card"><h3>Variedad</h3><p class="sub">Este mes has mirado <b>'+R.variedad+' de 12</b> fuentes de gratitud. Cuantas más fuentes miras, menos se gasta la costumbre de agradecer.</p>'+
    '<div class="em-meter"><i style="width:'+(R.variedad/12*100)+'%;background:#6a5a9e"></i></div>';
  if(olv.length){
    h += '<div class="fz-lbl">Fuentes que no estás mirando</div><div class="fz-res-list">'+olv.slice(0, 4).map(function(f){ return '<div class="fz-res is-dorm"><div class="fz-res-top"><b>'+esc(f.n)+'</b></div><p><b>Prueba:</b> '+esc(f.prac)+'</p></div>'; }).join('')+'</div>';
    if(olv.length>4) h += '<p class="sub" style="margin-top:10px;">Y '+(olv.length-4)+' más: '+esc(olv.slice(4).map(function(f){ return emLow(f.n); }).join(", "))+'.</p>';
  }
  return h+'</section>'+grFuentesHTML();
}
/* Resultados › tus tareas diarias: los últimos registros diarios (David, 2026-11-22). */
function grDiasHTML(){
  var L = grMem().logs.slice().sort(function(p, q){ return p.date<q.date ? 1 : -1; }), U = grUi(), n = U.diasAll ? L.length : 7;
  var h = '<section class="card"><h3>Tus tareas diarias</h3><p class="sub">Lo que agradeciste cada día, cuánto lo sentiste y si lo expresaste.</p>';
  if(!L.length) return h+'<p class="sub">Aún no has hecho ningún registro diario.</p><button type="button" class="fz-link" data-diario-module-tab="hoy">Ir a Tareas diarias '+iconSVG('chevronRight',13)+'</button></section>';
  h += '<div class="fz-res-list">'+L.slice(0, n).map(function(l){
    return '<div class="fz-res is-learn"><div class="fz-res-top"><b>'+esc(fzFDate(l.date))+'</b><span>'+(l.items||[]).length+'</span></div>'+
      (l.items||[]).map(function(i){ var f = GR_FU[i.id], ex = GR_EXPRESO.find(function(e){ return e.v===i.e; });
        return '<p><b>'+esc(f ? f.n : i.id)+'</b>'+(i.t ? ': '+esc(i.t) : '')+' <span class="sub">· '+esc(GR_SENT[(i.s||1)-1]||"")+(ex ? ' · '+esc(ex.n) : '')+'</span></p>'; }).join('')+
      (l.falta ? '<p class="sub">Si no hubiera pasado: '+esc(l.falta)+'</p>' : '')+'</div>';
  }).join('')+'</div>';
  if(L.length>7) h += '<button type="button" class="fz-link" data-gr="dias:0" style="margin-top:8px;">'+(U.diasAll ? 'Ver menos' : 'Ver los '+L.length+' días')+'</button>';
  return h+'</section>';
}

/* ---- Actividades: la meditación de gratitud de la sección ---- */
function grActividadesHTML(){ return '<div class="val-page fz-page gr-page is-actividades">'+gratitudMeditacionHTML()+'</div>'; }

/* ---- Pintar y conectar ---- */
function renderGratitud(){
  var view = grView(), head = grHeadHTML(view);
  function wireHead(){ wireSubnavDropdowns(); wireDiarioModuleTabs(renderGratitud); wireFzDropdown(); }
  if(view==="comunidad"){
    $("#main").innerHTML = head + diarioModuleComunidadHTML("gratitud");
    wireHead(); wireDiarioModuleComunidad("gratitud","Gratitud",renderGratitud);
    return;
  }
  if(view==="actividades"){ diarioMedActividades(head, gratitudIcpMeds(), {}, wireHead, grRerender, "gratitud", grView); return; }
  if(view!=="descripcion" && !state.agradecimientoLoaded){
    var el = state.subscribeStartedAt ? (Date.now()-state.subscribeStartedAt) : 0;
    $("#main").innerHTML = head + loadingOrStuckCard("Gratitud", el<=10000); wireHead();
    var rb = $('#retry-db-load'); if(rb) rb.addEventListener('click', function(){ initDb(); });
    if(el<=10000) setTimeout(function(){ if(state.activeTab==="diario" && state.diarioSubtab==="gratitud" && !state.agradecimientoLoaded) renderGratitud(); }, 1500);
    return;
  }
  if(view==="inicio"){
    $("#main").innerHTML = head + grInicioHTML();
    wireHead(); wireGratitudInicioProgress(); wireDiarioInicioCarousels();
    return;
  }
  if(view!=="resultados") grUi().colEd = null;
  var body = view==="descripcion" ? grDescripcionHTML() : view==="registro" ? grRegistroHTML() : view==="fuentes" ? grFuentesHTML() : view==="resultados" ? grResultadosHTML() : grHoyHTML();
  $("#main").innerHTML = head + '<div class="val-page fz-page gr-page is-'+view+'">'+body+'</div>';
  wireHead(); wireGratitudMod();
}
function grSyncDraft(){
  var U = grUi(), wz = document.getElementById('gr-wz'); if(wz && U.ed) U.ed.draft = wz.value;
  var f = document.getElementById('gr-wzf'); if(f && U.ed) U.ed.fuente = f.value || null;
}
function grRerender(focusSel){
  var y = window.scrollY;
  renderGratitud();
  tvScrollNow(y);
  if(focusSel){ var f = document.querySelector(focusSel); if(f) try{ f.focus({preventScroll:true}); }catch(x){} }
}
function grGuardarPaso(){
  var U = grUi(), ed = U.ed, mem = grMem(), st = GR_MSTEP[ed.step], wz = document.getElementById('gr-wz'), v = ((wz && wz.value) || "").trim();
  if(!v){ tvToast(ed.step===0 ? "Escribe a quién o a qué estás agradecido" : ed.step===1 ? "Escribe qué cambió en tu vida para continuar" : "Escribe cómo vas a devolverlo"); return; }
  var x = ed.id ? grFind(ed.id) : null;
  if(ed.step>0 && !grPasoListo(x, ed.step)){ tvToast("Completa antes el paso anterior"); return; }
  if(!x){ x = {id:"g"+Date.now(), q:v, c:"", d:"", fuente:null, forma:null, estado:1, creado:ppNowISO(), log:[]}; grLogCh(x, "q", "creado", null, v); mem.reg.push(x); ed.id = x.id; }
  else if(x[st.k]!==v){ grLogCh(x, st.k, x[st.k] ? "editado" : "creado", x[st.k]||null, v); x[st.k] = v; }
  if(ed.step===0){ var fEl = document.getElementById('gr-wzf'), fu = (fEl && fEl.value) || null; if(fu!==x.fuente){ if(x.log.length>1 || ed.modo==="editar") grLogCh(x, "fuente", "cambiado", x.fuente, fu); x.fuente = fu; } }
  if(ed.step===2 && ed.forma!==undefined && ed.forma!==x.forma){ grLogCh(x, "forma", "cambiado", x.forma, ed.forma); x.forma = ed.forma; }
  grPersist(); ed.draft = null; delete ed.forma; delete ed.fuente;
  if(ed.modo==="nuevo" && ed.step<2){ ed.step++; tvToast(ed.step===1 ? "Ahora, ¿qué cambió en ti gracias a ello?" : "Último paso: cómo lo devuelves"); renderGratitud(); window.scrollTo(0, 0); return; }
  if(ed.modo==="editar"){ tvToast("Cambios guardados", "ok"); U.ed = null; renderGratitud(); window.scrollTo(0, 0); return; }
  U.recien = ed.id; U.ed = null; tvToast("¡Gratitud completa!", "ok");
  state.diarioModuleViewBySubtab["diarioSubtab:gratitud"] = "resultados";
  renderGratitud();
  setTimeout(function(){ var r = document.getElementById("gr-row-"+U.recien); if(r) r.scrollIntoView({behavior:"smooth", block:"center"}); }, 60);
}
function grAct(a, b, c){
  var mem = grMem(), ck = grCk(), U = grUi(), sel = '[data-gr="'+[a, b, c].filter(function(x){ return x!==undefined; }).join(':')+'"]', x;
  grSyncDraft();
  switch(a){
    case "tog":
      ck.q = ""; var i = ck.sel.indexOf(b);
      if(i>=0){ ck.sel.splice(i, 1); delete ck.d[b]; } else if(ck.sel.length<3) ck.sel.push(b);
      break;
    case "all": ck.all = b==="1"; break;
    case "s": case "e": (ck.d[b] = ck.d[b] || {t:""})[a] = +c; break;
    case "dias": U.diasAll = !U.diasAll; break;
    case "edit":
      var l = mem.logs.find(function(y){ return y.date===fzToday(); }); if(!l) break;
      state.grCk = ck = grCkNew(); ck.editing = true; ck.falta = l.falta || "";
      ck.sel = l.items.map(function(y){ return y.id; });
      l.items.forEach(function(y){ ck.d[y.id] = {t:y.t||"", s:y.s, e:y.e}; });
      break;
    case "save":
      if(!ck.sel.length || !ck.sel.every(function(id){ var d = ck.d[id]; return d && d.s && d.e; })) return;
      var hoy = fzToday();
      mem.logs = mem.logs.filter(function(y){ return y.date!==hoy; });
      mem.logs.push({date:hoy, items:ck.sel.map(function(id){ var d = ck.d[id]; return {id:id, t:String(d.t||"").trim(), s:d.s, e:d.e}; }), falta:String(ck.falta||"").trim() || null});
      mem.logs.sort(function(p, q){ return p.date<q.date ? -1 : p.date>q.date ? 1 : 0; });
      grPersist(); state.grCk = grCkNew(); tvToast("Registro guardado", "ok");
      renderGratitud(); window.scrollTo(0, 0); return;
    case "paso": grGuardarPaso(); return;
    case "edclose": U.ed = null; break;
    case "forma":
      var xx = U.ed && U.ed.id ? grFind(U.ed.id) : null, cur = U.ed.forma!==undefined ? U.ed.forma : (xx ? xx.forma : null);
      U.ed.forma = cur===b ? null : b; break;
    case "est":
      x = grFind(b); var e = +c; if(!x || (x.estado||1)===e) break;
      grLogCh(x, "estado", "cambiado", x.estado||1, e); x.estado = e; grPersist();
      tvToast(e===2 ? "¡Gratitud expresada!" : e===3 ? "¡Gratitud devuelta!" : "Marcada como pendiente", "ok"); break;
    case "delreg":
      if(U.delPend!==b){ U.delPend = b; break; }
      mem.reg = mem.reg.filter(function(y){ return y.id!==b; }); U.delPend = null; grPersist(); tvToast("Gratitud eliminada"); break;
    case "tcarta": U.cartaOpen[b] = !U.cartaOpen[b]; break;
    case "thist": U.histOpen[b] = !U.histOpen[b]; break;
    case "vercarta":
      U.cartaOpen[b] = true; renderGratitud();
      var row = document.getElementById('gr-row-'+b); if(row) row.scrollIntoView({block:"center"}); return;
    case "copiar":
      var t = document.getElementById('gr-carta-'+b); if(!t) return;
      try{ navigator.clipboard.writeText(t.value).then(function(){ tvToast("Carta copiada", "ok"); }, function(){ t.select(); tvToast("Selecciona y copia el texto"); }); }catch(err){ t.select(); tvToast("Selecciona y copia el texto"); }
      return;
    case "celled": U.colEd = {id:b, k:c}; grRerender('#gr-ce-'+b+'-'+c); return;
    case "cellcancel": U.colEd = null; break;
    case "cellsave":
      x = grFind(b); var ta = document.getElementById('gr-ce-'+b+'-'+c), v = ((ta && ta.value) || "").trim(), si = GR_MSTEP.findIndex(function(s){ return s.k===c; });
      if(!x) break;
      if(!v){ tvToast("Este campo no puede quedar vacío"); return; }
      if(!grPasoListo(x, si)){ tvToast("Completa antes el paso anterior"); return; }
      if(x[c]!==v){ grLogCh(x, c, x[c] ? "editado" : "creado", x[c]||null, v); x[c] = v; grPersist(); tvToast("Cambio guardado", "ok"); }
      U.colEd = null; break;
    case "sort": state.grSort = b; break;
  }
  grRerender(sel);
}
function wireGratitudMod(){
  var root = document.querySelector('.gr-page'); if(!root) return;
  root.querySelectorAll('[data-gr]').forEach(function(btn){ btn.addEventListener('click', function(){
    var p = btn.getAttribute('data-gr').split(':'); grAct(p[0], p[1], p[2]);
  }); });
  var q = root.querySelector('#gr-q');
  if(q) q.addEventListener('input', function(){
    grCk().q = q.value;
    var box = document.getElementById('gr-chips-box'); if(box){ box.innerHTML = grChipsListHTML(); box.querySelectorAll('[data-gr]').forEach(function(btn){ btn.addEventListener('click', function(){ var p = btn.getAttribute('data-gr').split(':'); grAct(p[0], p[1], p[2]); }); }); }
  });
  root.querySelectorAll('[data-gr-t]').forEach(function(inp){ inp.addEventListener('input', function(){ var id = inp.getAttribute('data-gr-t'); (grCk().d[id] = grCk().d[id] || {t:""}).t = inp.value; }); });
  var fa = root.querySelector('#gr-falta'); if(fa) fa.addEventListener('input', function(){ grCk().falta = fa.value; });
}
function grDiasCount(){ return grMem().logs.length; }


/* =====================================================================
   Tareas diarias → Abundancia: mentalidad de abundancia (v1.0, paquete «the-value-abundancia»)
   12 ámbitos en 3 grupos y 12 acciones (8 de abundancia, 4 de escasez). Hoy: 1–2 ámbitos, cómo se vio
   al principio (v0), qué se hizo (a) y cómo se ve después (v1). Registro (cambio de creencia):
   Escasez que siento (+ intensidad 0–10) → Lo que sí tengo → Lo que voy a hacer, en orden obligatorio
   y con historial. Nota diaria = 50 % v0 + 50 % v1, −1 si la acción fue de escasez.
   Datos (privados): config/abundancia = {logs:[{date,items:[{id,t,v0,a,v1}],manana}],
   reg:[{id,int,amb,acc,estado,creado,q,c,d,log:[...]}], intents:{}, updatedAt}.
   Los id son los del catálogo: no cambiarlos. Las afirmaciones antiguas (affirmationsRead) se conservan.
   Prefijo abm/ABM_ para no chocar con AB_* (otro código de la app).
   ===================================================================== */
var ABM_TABS = [{id:"inicio", label:"Inicio"}, {id:"descripcion", label:"Descripción"}, {id:"actividades", label:"Meditaciones"}, {id:"registro", label:"Registro"}, {id:"hoy", label:"Tareas diarias"}, {id:"ambitos", label:"Mis ámbitos"}, {id:"resultados", label:"Resultados"}];
var ABM_ANALISIS = ["ambitos", "resultados"];
var ABM_GRUPOS = {"rec": {"n": "Recursos", "col": "#a8842c"}, "per": {"n": "Personas", "col": "#b5652a"}, "pos": {"n": "Posibilidades", "col": "#2f6f62"}};
var ABM_AMBITOS = [{"id": "dinero", "g": "rec", "n": "Dinero", "desc": "Ingresos, ahorro, gastos y lo que puedes hacer con tu dinero.", "esc": "«Nunca hay suficiente dinero.»", "abu": "El dinero es una herramienta: puedo aprender a ganarlo, cuidarlo y usarlo para lo que importa.", "preg": "¿Qué puedo hacer con lo que sí tengo hoy?", "paso": "Anota tres formas en las que hoy podrías crear valor para otros."}, {"id": "tiempo", "g": "rec", "n": "Tiempo", "desc": "Tus horas, tu agenda y cómo las repartes.", "esc": "«No tengo tiempo para nada.»", "abu": "Tengo 24 horas como todos: puedo elegir a qué dárselas.", "preg": "¿Qué es lo importante que sí cabe hoy?", "paso": "Elige una cosa que no harás hoy para dar ese tiempo a algo que importa."}, {"id": "energia", "g": "rec", "n": "Energía y salud", "desc": "Tu cuerpo, tu descanso y tu vitalidad.", "esc": "«Estoy agotado, no puedo con más.»", "abu": "Puedo recargar: descansar también es invertir.", "preg": "¿Qué me daría energía en vez de quitármela?", "paso": "Haz una pausa de 10 minutos sin pantallas."}, {"id": "conocimiento", "g": "rec", "n": "Conocimiento", "desc": "Lo que sabes y lo que puedes aprender.", "esc": "«No sé lo suficiente para hacerlo.»", "abu": "Todo lo que necesito saber se puede aprender, y lo que sé puede servir a otros.", "preg": "¿Qué podría aprender esta semana para avanzar?", "paso": "Pregunta a alguien que sepa más que tú."}, {"id": "amor", "g": "per", "n": "Amor y relaciones", "desc": "Afecto, pareja, amistad y compañía.", "esc": "«Nadie me va a querer como necesito.»", "abu": "El afecto crece cuanto más se da.", "preg": "¿A quién puedo dar hoy el cariño que me gustaría recibir?", "paso": "Dedica atención plena a alguien durante 15 minutos."}, {"id": "reconocimiento", "g": "per", "n": "Reconocimiento", "desc": "Que valoren lo que haces y quién eres.", "esc": "«Nadie valora lo que hago.»", "abu": "Puedo reconocer mi valor y reconocer el de otros: el reconocimiento no se gasta.", "preg": "¿Qué he hecho bien hoy, aunque nadie lo haya visto?", "paso": "Reconoce en voz alta el trabajo de otra persona."}, {"id": "exito_otros", "g": "per", "n": "El éxito de los demás", "desc": "Cómo vives que a otros les vaya bien.", "esc": "«Si a él le va bien, a mí me queda menos.»", "abu": "El éxito de otros me enseña que es posible, y puede abrirme puertas.", "preg": "¿Qué puedo aprender de quien lo ha conseguido?", "paso": "Felicita de verdad a alguien por un logro."}, {"id": "colaboracion", "g": "per", "n": "Colaborar o competir", "desc": "Trabajo en equipo, socios, competencia.", "esc": "«Si comparto mi idea, me la roban.»", "abu": "Juntos se crea un pastel más grande para todos.", "preg": "¿Con quién podría crear algo que ninguno haría solo?", "paso": "Propón a alguien una colaboración pequeña."}, {"id": "oportunidades", "g": "pos", "n": "Oportunidades", "desc": "Puertas que se abren o que podrías abrir.", "esc": "«Las buenas oportunidades ya las cogieron otros.»", "abu": "Las oportunidades se crean: cada problema es una posibilidad.", "preg": "¿Qué problema a mi alrededor podría resolver?", "paso": "Escribe tres problemas que veas y una idea para cada uno."}, {"id": "clientes", "g": "pos", "n": "Clientes y negocio", "desc": "Ventas, clientes, mercado y competencia.", "esc": "«No hay clientes para todos.»", "abu": "Hay muchas personas que necesitan lo que ofrezco; mi trabajo es llegar a ellas y servirlas bien.", "preg": "¿A quién más podría ayudar lo que hago?", "paso": "Contacta con un cliente para preguntarle qué más necesita."}, {"id": "talento", "g": "pos", "n": "Tu talento", "desc": "Tus capacidades y lo que puedes aportar.", "esc": "«No soy lo bastante bueno.»", "abu": "Tengo capacidades que puedo desarrollar y compartir.", "preg": "¿Qué sé hacer que a otros les cuesta?", "paso": "Ofrece tu ayuda en algo que se te dé bien."}, {"id": "futuro", "g": "pos", "n": "El futuro", "desc": "Lo que esperas que venga.", "esc": "«Lo que viene será peor.»", "abu": "El futuro se construye con lo que hago hoy.", "preg": "¿Qué pequeño paso de hoy mejora mi mañana?", "paso": "Escribe una cosa que harás hoy por tu yo de dentro de un año."}];
var ABM_ACC = [{"id": "compartir", "tipo": "abundancia", "n": "Compartí", "def": "Di lo que tenía (conocimiento, tiempo, recursos) sin miedo a quedarme sin ello."}, {"id": "colaborar", "tipo": "abundancia", "n": "Colaboré", "def": "Busqué un beneficio para los dos en vez de competir."}, {"id": "celebrar", "tipo": "abundancia", "n": "Celebré el éxito de otro", "def": "Me alegré de verdad de que a alguien le fuera bien."}, {"id": "invertir", "tipo": "abundancia", "n": "Invertí en crecer", "def": "Dediqué tiempo o dinero a aprender o mejorar."}, {"id": "pedir", "tipo": "abundancia", "n": "Pedí ayuda", "def": "Pedí lo que necesitaba, confiando en que hay para todos."}, {"id": "crear", "tipo": "abundancia", "n": "Creé valor", "def": "Propuse, construí o resolví algo útil para otros."}, {"id": "agradecer", "tipo": "abundancia", "n": "Agradecí lo que tengo", "def": "Me fijé en lo que sí tengo en vez de en lo que falta."}, {"id": "dar", "tipo": "abundancia", "n": "Di sin esperar", "def": "Ayudé o regalé algo sin esperar nada a cambio."}, {"id": "guardar", "tipo": "escasez", "n": "Me lo guardé por miedo", "def": "No compartí por miedo a quedarme sin ello.", "cuando": "Guardar por miedo protege un momento, pero cierra puertas. Prueba a compartir algo pequeño."}, {"id": "comparar", "tipo": "escasez", "n": "Me comparé o compití", "def": "Viví al otro como rival en vez de como posible aliado.", "cuando": "Compararte te quita energía. Pregúntate qué puedes aprender de esa persona."}, {"id": "evitar", "tipo": "escasez", "n": "No me arriesgué por miedo a perder", "def": "Dejé pasar algo por miedo a perder lo que tengo.", "cuando": "El miedo a perder es normal. Busca un paso pequeño con poco riesgo."}, {"id": "criticar", "tipo": "escasez", "n": "Critiqué el éxito ajeno", "def": "Le quité valor a lo que otro consiguió.", "cuando": "Criticar el éxito ajeno suele esconder deseo. Pregúntate qué quieres tú."}];
var ABM_VISTA = ["No hay suficiente", "Falta", "Justo", "Hay bastante", "Hay para todos"];
var ABM_GRUPO_ORDER = Object.keys(ABM_GRUPOS);
var ABM_AM = {}; ABM_AMBITOS.forEach(function(a){ ABM_AM[a.id] = a; });
var ABM_AC = {}; ABM_ACC.forEach(function(a){ ABM_AC[a.id] = a; });
var ABM_ABU = ABM_ACC.filter(function(a){ return a.tipo==="abundancia"; });
var ABM_P = {K:2, PRIOR:5.5, HALF:30, PEN:1, AVISO:0.35};
var ABM_REG_G = {1:[7,1], 2:[8.5,1.5], 3:[10,1.5]};
var ABM_CLS = {bien:["Ves abundancia","is-fort"], camino:["En transición","is-eme"], cuesta:["Manda la escasez","is-des"], none:["Sin datos","is-none"]};
var ABM_COL = {q:"#a8842c", c:"#6a5a9e", d:"#2f6f62"};
var ABM_MSTEP = [
  {k:"q", n:"Escasez que siento", col:ABM_COL.q, q:"¿Dónde sientes que no hay suficiente?", d:"Escribe la creencia tal como la piensas, sin juzgarla. Ponerle nombre es el primer paso para salir del túnel.", hint:"Ej.: no hay clientes suficientes para mi negocio en esta zona", next:"Guardar y mirar lo que sí tengo"},
  {k:"c", n:"Lo que sí tengo", col:ABM_COL.c, q:"¿Qué sí tienes y qué podrías crear?", d:"Sal del túnel: recursos, personas, capacidades, contactos y posibilidades que ves cuando miras más allá de lo que falta.", hint:"Ej.: clientes contentos que me recomiendan, redes sociales que apenas uso y la idea de nuevos servicios", next:"Guardar y decidir qué haré"},
  {k:"d", n:"Lo que voy a hacer", col:ABM_COL.d, q:"¿Qué vas a hacer, crear o compartir?", d:"Una acción concreta, con fecha si puedes. Elige qué tipo de acción de abundancia es.", hint:"Ej.: pediré a 5 clientes que me recomienden y crearé un servicio nuevo antes de fin de mes", next:"Guardar mi cambio de creencia"}
];
var ABM_EST_LBL = ["Pendiente","En marcha","Hecho"];
var ABM_CAMPO = {int:"Intensidad de la escasez", q:"Escasez que siento", c:"Lo que sí tengo", d:"Lo que voy a hacer", amb:"Ámbito", acc:"Tipo de acción", estado:"Estado"};
var ABM_TIPO = {creado:"definido", editado:"editado", cambiado:"cambiado"};

/* ---- Datos ---- */
function abmMem(){
  var m = state.abundanciaMod = state.abundanciaMod || {};
  if(!Array.isArray(m.logs)) m.logs = [];
  if(!Array.isArray(m.reg)) m.reg = [];
  if(!m.intents || typeof m.intents!=="object") m.intents = {};
  m.reg.forEach(function(x){ x.log = x.log||[]; });
  return m;
}
function abmHasData(){ var m = abmMem(); return m.logs.length>0 || m.reg.length>0; }
function abmPersist(){
  var m = abmMem(); m.updatedAt = nowISO();
  state.abundanciaModLocalAt = Date.now();
  if(state.db) uDoc("config/abundancia").set(JSON.parse(JSON.stringify(m))).catch(function(x){ console.error("abundancia write failed", x); });
}
function abmUi(){ return state.abmUi = state.abmUi || {ed:null, histOpen:{}, creeOpen:{}, delPend:null, recien:null, colEd:null}; }
function abmCkNew(){ return {sel:[], d:{}, q:"", all:false, manana:"", editing:false}; }
function abmCk(){ return state.abmCk = state.abmCk || abmCkNew(); }
function abmCompleta(x){ return !!(x.q && x.c && x.d); }
function abmUltimo(x){ return (x.log && x.log.length) ? x.log.slice().sort(function(a, b){ return a.f<b.f ? 1 : -1; })[0].f : x.creado; }
function abmLogCh(x, campo, tipo, antes, despues){ x.log.push({f:ppNowISO(), campo:campo, tipo:tipo, antes:antes==null?null:antes, despues:despues==null?null:despues}); }
function abmPasoListo(x, i){ return i===0 || (i===1 && x && !!x.q) || (i===2 && x && !!x.q && !!x.c); }
function abmFind(id){ return abmMem().reg.find(function(y){ return y.id===id; }); }
function abmIntCol(n){ return n>=7 ? "#c0392b" : n>=4 ? "#c89b2c" : "var(--accent)"; }

/* ---- Motor (mismo cálculo que logica/motor.js) ---- */
function abmNota(it){ var a = ABM_AC[it.a]; return Math.min(10, Math.max(1, .5*fzTo10(it.v0) + .5*fzTo10(it.v1) - (a && a.tipo==="escasez" ? ABM_P.PEN : 0))); }
function abmCompute(){
  var mem = abmMem(), hoy = fzToday(), o = {}, ac = {}, r30 = 0, esc30 = 0, v0s = 0, v1s = 0;
  ABM_AMBITOS.forEach(function(a){ o[a.id] = {sw:0,sg:0,n:0,f30:0}; });
  ABM_ACC.forEach(function(a){ ac[a.id] = 0; });
  mem.logs.forEach(function(l){
    var ago = fzDaysAgo(l.date, hoy), w = Math.pow(.5, ago/ABM_P.HALF);
    (l.items||[]).forEach(function(it){ var x = o[it.id]; if(!x) return; var g = abmNota(it);
      x.sw += w; x.sg += w*g; x.n++;
      if(ago<30){ x.f30++; r30++; v0s += it.v0; v1s += it.v1; if(ac[it.a]!==undefined) ac[it.a]++; if(ABM_AC[it.a] && ABM_AC[it.a].tipo==="escasez") esc30++; } });
  });
  mem.reg.forEach(function(r){ if(!abmCompleta(r) || !o[r.amb]) return; var gw = ABM_REG_G[r.estado||1], x = o[r.amb]; x.sw += gw[1]; x.sg += gw[1]*gw[0]; x.n += 1; });
  var ambitos = ABM_AMBITOS.map(function(a){ var x = o[a.id], C = (x.sg + ABM_P.K*ABM_P.PRIOR)/(x.sw + ABM_P.K);
    return Object.assign({}, a, {C:C, ev:x.n, f30:x.f30, cls: x.n<1 ? "none" : C>=7 ? "bien" : C>=5 ? "camino" : "cuesta", conf: x.n<3 ? "Hipótesis" : (x.n<8 ? "En observación" : "Confirmada")}); });
  return {ambitos:ambitos, r30:r30, esc30:esc30, v0:r30 ? v0s/r30 : 0, v1:r30 ? v1s/r30 : 0, acciones:ac};
}
function abmIndice(A){ var w = A.filter(function(a){ return a.ev>=1; }); if(!w.length) return null; var s = 0, b = 0; w.forEach(function(a){ s += a.C*(a.f30+1); b += a.f30+1; }); return s/b; }
function abmStreak(){
  var set = {}; abmMem().logs.forEach(function(l){ set[l.date] = 1; });
  var d = new Date(), s = 0; if(!set[toISO(d)]) d.setDate(d.getDate()-1);
  while(set[toISO(d)]){ s++; d.setDate(d.getDate()-1); }
  return s;
}
function abmHabituales(){
  var n = {}; abmMem().logs.forEach(function(l){ (l.items||[]).forEach(function(i){ n[i.id] = (n[i.id]||0)+1; }); });
  var top = Object.keys(n).filter(function(id){ return ABM_AM[id]; }).sort(function(a, b){ return n[b]-n[a]; }).slice(0, 8);
  ["dinero","tiempo","clientes","exito_otros","reconocimiento","oportunidades","talento","colaboracion"].forEach(function(id){ if(top.length<8 && top.indexOf(id)<0 && ABM_AM[id]) top.push(id); });
  return top;
}
function abmCreencia(x){
  function s(t){ return String(t).replace(/[.]$/, ""); }
  function cap(t){ return t.charAt(0).toUpperCase()+t.slice(1); }
  return "Antes pensaba: "+cap(s(x.q))+".\nAhora veo que: "+cap(s(x.c))+".\nPor eso voy a: "+emLow(s(x.d))+".";
}

/* ---- Cabecera ---- */
function abmView(){
  var v = diarioModuleView();
  if(v!=="comunidad" && ABM_TABS.every(function(t){ return t.id!==v; })) v = "inicio";
  return v;
}
function abmTabLabel(id){ var t = ABM_TABS.find(function(x){ return x.id===id; }); return t ? t.label : ""; }
function abmHeadHTML(view){
  var inAn = ABM_ANALISIS.indexOf(view)>=0;
  var where = view==="inicio" || view==="comunidad" ? '' : ' · '+(inAn ? 'Biblioteca › ' : '')+esc(abmTabLabel(view));
  function tab(t){ return '<button type="button" class="text-tab'+(view===t.id?' active':'')+'" data-diario-module-tab="'+t.id+'" role="tab" aria-selected="'+(view===t.id)+'">'+esc(t.label)+'</button>'; }
  var main = ABM_TABS.filter(function(t){ return ABM_ANALISIS.indexOf(t.id)<0; }).map(tab).join('');
  var dd = '<div class="fz-dd'+(inAn?' is-active':'')+'">'+
      '<button type="button" class="text-tab fz-dd-btn'+(inAn?' active':'')+'" data-fz-dd aria-haspopup="true" aria-expanded="false">Biblioteca '+iconSVG('chevronDown',13)+'</button>'+
      '<div class="fz-dd-menu" role="menu">'+ABM_ANALISIS.map(function(id){
        return '<button type="button" role="menuitem" class="fz-dd-item'+(view===id?' is-on':'')+'" data-diario-module-tab="'+id+'">'+esc(abmTabLabel(id))+'</button>';
      }).join('')+'</div>'+
    '</div>';
  return '<div class="card icp-greeting-card">'+
    '<div class="row between" style="align-items:flex-start;gap:14px;">'+
      '<div><h1 class="icp-greeting-title">Hola, '+esc(profileDisplayName())+'</h1>'+
        '<p class="sub fz-where" style="margin:6px 0 0;">Estás en <b>Abundancia</b>'+where+'</p></div>'+
      '<div class="row" style="gap:8px;align-items:center;flex:none;">'+
        '<button type="button" class="icp-head-cta-info icp-comunidad-btn" data-diario-module-tab="comunidad" aria-label="Comunidad" title="Comunidad">'+iconSVG('users',14)+'</button>'+
        '<span class="icp-streak-pill">'+iconSVG('flame',14)+'<span>'+tvDaysLabel(diarioStreakDays())+' de racha</span></span>'+
      '</div>'+
    '</div>'+
    '<div class="text-tabs val-tabs fz-tabs" style="padding:0;margin-top:18px;" role="tablist" aria-label="Abundancia">'+main+dd+'</div>'+
  '</div>';
}
function abmKpisHTML(R){
  var idx = abmIndice(R.ambitos);
  return '<div class="val-kpis fz-kpis">'+
    '<div><b>'+abmStreak()+'</b><span>días seguidos</span></div>'+
    '<div><b>'+abmMem().logs.length+'</b><span>registros</span></div>'+
    '<div><b>'+abmMem().reg.length+'</b><span>cambios de creencia</span></div>'+
    '<div><b>'+(idx ? fzNum(idx) : '—')+'</b><span>índice de abundancia</span></div>'+
  '</div>';
}

/* ---- Inicio ---- */
var ABM_INICIO_CARDS = [
  {id:"descripcion", label:"Descripción", icon:"info", color:"#F7B98A"},
  {id:"actividades", label:"Meditaciones", icon:"play", color:"#F5A66E"},
  {id:"registro", label:"Registro", icon:"sparkles", color:"#F09A5B"},
  {id:"hoy", label:"Tareas diarias", icon:"edit", color:"#EC8A45"},
  {id:"ambitos", label:"Mis ámbitos", icon:"target", color:"#E57B30"},
  {id:"resultados", label:"Resultados", icon:"trophy", color:"#E0701F"}
];
function abmInicioHTML(){
  var R = abmCompute(), todayLog = abmMem().logs.find(function(l){ return l.date===fzToday(); });
  var cards = abmInicioCardsHTML();
  var pend = abmMem().reg.filter(function(r){ return abmCompleta(r) && (r.estado||1)===1; });
  var next = !todayLog ? {t:'Tu registro de hoy', d:'En menos de un minuto: dónde notaste escasez o abundancia, cómo lo viste, qué hiciste y cómo lo ves ahora.', go:'hoy', b:'Registrar hoy'}
    : !abmMem().reg.length ? {t:'Transforma una creencia de escasez', d:'En «Registro»: dónde sientes que no hay suficiente, qué sí tienes y qué vas a hacer.', go:'registro', b:'Ir a Registro'}
    : pend.length ? {t:'Pendiente de hacer', d:'Tienes '+(pend.length===1 ? 'un cambio' : pend.length+' cambios')+' de creencia sin empezar. Ya sabes qué hacer.', go:'resultados', b:'Ver en Resultados'}
    : {t:'Registro de hoy completado', d:'Mira cuánto cambia tu mirada al actuar y dónde manda todavía la escasez.', go:'resultados', b:'Ver mis resultados'};
  return diarioInicioCarouselHTML(cards, "abundancia")+
    '<div class="val-page fz-page"><section class="card fz-next">'+
      '<div class="fz-next-t"><h3>'+esc(next.t)+'</h3><p class="sub">'+esc(next.d)+'</p></div>'+
      '<button type="button" class="btn primary" data-diario-module-tab="'+next.go+'">'+esc(next.b)+'</button>'+
    '</section>'+
    '<section class="card">'+abmKpisHTML(R)+'</section></div>';
}

/* ---- Descripción ---- */
function abmDescripcionHTML(){
  function step(n, t, d, go){ return '<li class="fz-step"><span class="val-step-n">'+n+'</span><div><b>'+esc(t)+'</b><p class="sub">'+esc(d)+'</p><button type="button" class="fz-link" data-diario-module-tab="'+go+'">Ir a '+esc(t)+' '+iconSVG('chevronRight',13)+'</button></div></li>'; }
  function cls(c, t, d){ return '<div class="fz-res '+c+'"><b>'+esc(t)+'</b><p>'+esc(d)+'</p></div>'; }
  return '<section class="card val-hero">'+
      '<h2 class="val-hero-t">De «no hay suficiente» a «puedo crear más»</h2>'+
      '<p>La mentalidad de escasez ve la vida como un pastel fijo: si otro coge más, a ti te queda menos. La de abundancia ve lo que sí hay y lo que se puede crear, se alegra del éxito ajeno y prefiere compartir y colaborar. No se trata de pensar en positivo ni de esperar que el dinero llegue solo: se trata de mirar más allá de lo que falta y actuar.</p>'+
      '<div class="val-hero-stats"><div><b>12</b><span>ámbitos</span></div><div><b>12</b><span>acciones</span></div><div><b>1 min</b><span>al día</span></div></div>'+
      '<button type="button" class="btn primary" data-diario-module-tab="hoy">'+iconSVG('play',14)+'<span>'+(abmHasData() ? 'Seguir' : 'Empezar')+'</span></button>'+
    '</section>'+
    '<section class="card"><h3>Cambiar una creencia tiene tres pasos</h3><p class="sub"><b>Nombrar</b> la escasez que sientes, <b>mirar lo que sí tienes</b> y lo que podrías crear, y <b>decidir qué harás</b>. Lo que cambia tu mentalidad no es repetir frases, sino actuar.</p>'+
      '<div class="pp-legend">'+ABM_MSTEP.map(function(s, i){ return '<span><i style="background:'+s.col+'"></i>'+(i+1)+'. '+esc(s.n)+'</span>'; }).join('<span class="pp-arrow">→</span>')+'</div></section>'+
    '<div class="val-desc-grid">'+
      '<section class="card"><h3>Qué vas a hacer</h3><ol class="fz-steps">'+
        step(1, "Registro", "Cuando una creencia de escasez te frene: escribe dónde sientes que no hay suficiente, qué sí tienes y qué podrías crear, y qué vas a hacer. Tres pasos, en orden.", "registro")+
        step(2, "Tareas diarias", "En menos de un minuto: elige dónde notaste escasez o abundancia, cómo lo viste, qué hiciste y cómo lo ves ahora.", "hoy")+
        step(3, "Mis ámbitos", "Tus 12 ámbitos (dinero, tiempo, clientes, el éxito de otros…) con una nota de 1 a 10.", "ambitos")+
        step(4, "Resultados", "Tus cambios de creencia en tres columnas, cuánto cambia tu mirada al actuar y dónde manda todavía la escasez.", "resultados")+
      '</ol></section>'+
      '<section class="card"><h3>Qué significan tus resultados</h3>'+
        cls("is-fort", "Ves abundancia", "En este ámbito ves posibilidades y actúas compartiendo, colaborando o creando.")+
        cls("is-eme", "En transición", "A veces ves posibilidades; otras te atrapa el «no hay suficiente».")+
        cls("is-learn", "Manda la escasez", "Aquí el miedo a que falte decide por ti. Es tu mayor margen de cambio.")+
        cls("is-dorm", "Acciones de escasez", "Guardarte las cosas por miedo, compararte, no arriesgarte o criticar el éxito ajeno son reacciones normales. La app te ayudará a ver cuándo se repiten.")+
        '<p class="sub" style="margin-top:10px;">Al principio verás muchas «hipótesis»: es normal. Con los días, los resultados se confirman.</p>'+
      '</section>'+
    '</div>'+
    '<section class="card"><h3>Los 12 ámbitos</h3><div class="fz-doms">'+ABM_GRUPO_ORDER.map(function(k){ var g = ABM_GRUPOS[k]; return '<div class="fz-dom-card"><span class="fz-dot" style="background:'+g.col+'"></span><div><b>'+esc(g.n)+'</b><span>'+esc(ABM_AMBITOS.filter(function(a){ return a.g===k; }).map(function(a){ return a.n; }).join(", "))+'</span></div></div>'; }).join('')+'</div></section>'+
    '<section class="card"><h3>Ten en cuenta</h3><ul class="val-list is-muted">'+
      '<li>Pensar en riqueza no la atrae. Lo que cambia las cosas es lo que haces.</li>'+
      '<li>Si te falta dinero o apoyo de verdad, no es un problema de mentalidad: busca ayuda práctica.</li>'+
      '<li>Desconfía de quien te prometa hacerte rico rápido.</li>'+
      '<li>Tus respuestas son privadas: solo las ves tú.</li>'+
      '<li>Si te sientes desbordado, habla con un profesional. Si en algún momento piensas en hacerte daño, llama al <b>024</b> (gratuito, 24 horas). En una emergencia, al <b>112</b>.</li>'+
    '</ul></section>';
}

/* ---- Registro ---- */
function abmEscala10HTML(sel){
  var b = '';
  for(var n=0; n<=10; n++) b += '<button type="button" class="abm-s10-b'+(sel===n?' is-on':'')+'" style="'+(sel===n?'background:'+abmIntCol(n)+';border-color:'+abmIntCol(n)+';':'')+'" data-abm="int:'+n+'" aria-pressed="'+(sel===n)+'">'+n+'</button>';
  return '<div class="abm-s10">'+b+'</div><div class="abm-s10l"><span>0 · Nada</span><span>5 · Bastante</span><span>10 · Total</span></div>';
}
function abmRegistroHTML(){
  var U = abmUi(), M = abmMem().reg;
  if(!U.ed) U.ed = {id:null, step:0, modo:"nuevo"};
  var ed = U.ed, x = ed.id ? abmFind(ed.id) : null;
  if(ed.id && !x){ U.ed = ed = {id:null, step:0, modo:"nuevo"}; }
  var st = ABM_MSTEP[ed.step];
  var h = '<section class="card"><h3>Tu registro de cambios de creencia</h3><p class="sub">La escasez estrecha la mirada: solo ves lo que falta. Aquí la transformas en tres pasos: <b>nombras</b> la escasez que sientes, <b>miras lo que sí tienes</b> y lo que podrías crear, y <b>decides qué harás</b>. Lo que cambia tu mentalidad no es repetir frases, sino actuar.</p>'+
    '<div class="pp-legend">'+ABM_MSTEP.map(function(s, i){ return '<span><i style="background:'+s.col+'"></i>'+(i+1)+'. '+esc(s.n)+'</span>'; }).join('<span class="pp-arrow">→</span>')+'</div></section>';
  h += '<section class="card pp-wz" style="border-top:4px solid '+st.col+'">'+
    '<div class="pp-steps">'+ABM_MSTEP.map(function(s, i){
      var hecho = x && x[s.k], act = i===ed.step, ok = abmPasoListo(x, i);
      return '<span class="pp-step'+(act?' is-act':hecho?' is-done':'')+'" style="'+(act?'background:'+s.col+';':'')+'">'+(hecho && !act ? '✓ ' : ok ? '' : '🔒 ')+(i+1)+'. '+esc(s.n)+'</span>';
    }).join('')+'</div>'+
    '<span class="fz-stepk" style="color:'+st.col+'">'+(!ed.id ? 'Nuevo cambio · ' : '')+'Paso '+(ed.step+1)+' de 3 · '+esc(st.n)+(ed.modo==="editar" ? ' · editando' : '')+'</span>'+
    '<h3>'+esc(st.q)+'</h3><p class="sub">'+esc(st.d)+'</p>';
  if(ed.step>=1) h += '<div class="fz-res" style="border-left-color:'+ABM_COL.q+'"><div class="fz-lbl" style="margin-top:0">Escasez que siento'+(x.int!=null ? ' · '+x.int+'/10' : '')+'</div><p>'+esc(x.q)+'</p></div>';
  if(ed.step>=1 && x.amb && ABM_AM[x.amb]) h += '<p class="em-msg"><b>Otra mirada posible:</b> '+esc(ABM_AM[x.amb].abu)+'</p>';
  if(ed.step>=2) h += '<div class="fz-res" style="border-left-color:'+ABM_COL.c+';margin-top:8px"><div class="fz-lbl" style="margin-top:0">Lo que sí tengo</div><p>'+esc(x.c)+'</p></div>';
  var val = ed.draft!=null ? ed.draft : (x ? x[st.k] : "");
  h += '<textarea class="fz-input pp-ta" id="abm-wz" rows="3" placeholder="'+esc(st.hint)+'">'+esc(val||"")+'</textarea>';
  if(ed.step===0){
    var ai = ed.int!==undefined ? ed.int : (x && x.int!=null ? x.int : null);
    var aSel = ed.amb!==undefined ? ed.amb : (x ? x.amb : null);
    h += '<p class="fz-q">¿Cuánta escasez sientes, de 0 a 10?</p>'+abmEscala10HTML(ai);
    h += '<select class="fz-input" id="abm-wza" style="margin-top:12px;"><option value="">¿En qué ámbito? (opcional)</option>'+ABM_GRUPO_ORDER.map(function(k){ return '<optgroup label="'+esc(ABM_GRUPOS[k].n)+'">'+ABM_AMBITOS.filter(function(a){ return a.g===k; }).map(function(a){ return '<option value="'+a.id+'"'+(aSel===a.id?' selected':'')+'>'+esc(a.n)+'</option>'; }).join('')+'</optgroup>'; }).join('')+'</select>';
  }
  if(ed.step===2){
    var ac = ed.acc!==undefined ? ed.acc : (x ? x.acc : null);
    h += '<p class="fz-q">Tipo de acción (opcional)</p><div class="fz-chips">'+ABM_ABU.map(function(c){ var on = ac===c.id; return '<button type="button" class="val-fchip fz-chip'+(on?' is-on':'')+'" title="'+esc(c.def)+'" data-abm="acc:'+c.id+'" aria-pressed="'+on+'">'+esc(c.n)+'</button>'; }).join('')+'</div>'+
      (ac && ABM_AC[ac] ? '<p class="sub" style="margin-top:8px;">'+esc(ABM_AC[ac].def)+'</p>' : '');
  }
  h += '<div class="row" style="gap:8px;margin-top:14px;flex-wrap:wrap;"><button type="button" class="btn primary" style="background:'+st.col+';border-color:'+st.col+'" data-abm="paso:0">'+esc(ed.modo==="editar" ? "Guardar cambios" : st.next)+'</button>'+
    (ed.id ? '<button type="button" class="btn" data-abm="edclose:0">'+(ed.modo==="editar" ? 'Cancelar' : 'Terminar más tarde')+'</button>' : '')+'</div>';
  if(ed.modo==="nuevo" && ed.step===2) h += '<p class="sub" style="margin-top:8px;">Este paso se habilita solo cuando has mirado lo que sí tienes.</p>';
  h += '</section>';
  if(M.length) h += '<p class="sub" style="text-align:center;">Tus cambios de creencia guardados están en <button type="button" class="fz-link" data-diario-module-tab="resultados">Biblioteca › Resultados</button>.</p>';
  return h;
}

/* ---- Hoy ---- */
function abmChipsListHTML(){
  var ck = abmCk();
  function chip(a){ var on = ck.sel.indexOf(a.id)>=0; return '<button type="button" class="val-fchip fz-chip'+(on?' is-on':'')+'" data-abm="tog:'+a.id+'"'+(!on && ck.sel.length>=2?' disabled':'')+' aria-pressed="'+on+'"><span class="fz-dot" style="background:'+ABM_GRUPOS[a.g].col+'"></span>'+esc(a.n)+'</button>'; }
  if(ck.q){
    var q = fzNorm(ck.q), m = ABM_AMBITOS.filter(function(a){ return fzNorm(a.n+" "+a.desc).indexOf(q)>=0; });
    return m.length ? '<div class="fz-chips">'+m.map(chip).join('')+'</div>' : '<p class="sub">No hay ningún ámbito con «'+esc(ck.q)+'».</p>';
  }
  if(ck.all){
    return ABM_GRUPO_ORDER.map(function(k){ var g = ABM_GRUPOS[k]; return '<div class="fz-dom"><span class="fz-dot" style="background:'+g.col+'"></span>'+esc(g.n)+'</div><div class="fz-chips">'+ABM_AMBITOS.filter(function(a){ return a.g===k; }).map(chip).join('')+'</div>'; }).join('')+
      '<button type="button" class="fz-link" data-abm="all:0">Ver solo mis habituales</button>';
  }
  var top = abmHabituales(), extra = ck.sel.filter(function(id){ return top.indexOf(id)<0; });
  return '<div class="fz-dom">Tus habituales</div><div class="fz-chips">'+top.concat(extra).map(function(id){ return chip(ABM_AM[id]); }).join('')+'</div>'+
    '<button type="button" class="fz-link" data-abm="all:1">Ver todos (12)</button>';
}
function abmHoyHTML(){
  var mem = abmMem(), ck = abmCk(), hoy = fzToday(), todayLog = mem.logs.find(function(l){ return l.date===hoy; });
  var h = '<section class="card">'+abmKpisHTML(abmCompute())+'</section>';
  var ayer = mem.logs.filter(function(l){ return l.date<hoy && fzDaysAgo(l.date, hoy)<=2 && l.manana; }).sort(function(a, b){ return a.date<b.date ? 1 : -1; })[0];
  if(ayer){ var dd = fzDaysAgo(ayer.date, hoy); h += '<section class="card fz-banner"><div class="val-notice">'+iconSVG('sparkles',18)+'<div><b>'+(dd===1 ? 'Ayer' : 'Hace '+dd+' días')+' te propusiste crear o compartir</b><p class="sub">«'+esc(ayer.manana)+'»</p></div></div></section>'; }
  if(todayLog && !ck.editing){
    return h + '<section class="card val-empty fz-done">'+iconSVG('check',30)+'<h3>Registro de hoy completado</h3>'+
      '<p class="sub">Hoy miraste: '+esc(todayLog.items.map(function(i){ return ABM_AM[i.id] ? emLow(ABM_AM[i.id].n) : i.id; }).join(" y "))+'.'+(todayLog.manana ? '<br>Mañana: «'+esc(todayLog.manana)+'».' : '')+'</p>'+
      '<div class="row" style="gap:8px;justify-content:center;flex-wrap:wrap;"><button type="button" class="btn primary" data-diario-module-tab="resultados">Ver mis resultados</button><button type="button" class="btn" data-abm="edit:0">Editar</button></div>'+
      '<p class="sub" style="margin-top:12px;">¿Hay una creencia de escasez que quieras transformar? Hazlo en <button type="button" class="fz-link" data-diario-module-tab="registro">Registro</button>.</p></section>';
  }
  h += '<section class="card"><span class="fz-stepk">Paso 1 de 3 · 10 segundos</span><h3>¿Dónde notaste hoy escasez o abundancia?</h3><p class="sub">Elige uno o dos ámbitos en los que hoy pensaste «no hay suficiente» o «hay para todos».</p>'+
    '<label class="fz-search">'+iconSVG('search',15)+'<input type="search" id="abm-q" placeholder="Buscar un ámbito…" value="'+esc(ck.q||"")+'" aria-label="Buscar un ámbito"></label>'+
    '<div id="abm-chips-box">'+abmChipsListHTML()+'</div></section>';
  if(ck.sel.length){
    h += '<section class="card"><span class="fz-stepk">Paso 2 de 3 · 40 segundos</span><h3>¿Cómo lo viste y qué hiciste?</h3>';
    ck.sel.forEach(function(id){
      var a = ABM_AM[id], d = ck.d[id] || (ck.d[id] = {t:""});
      function escala(k){ return '<div class="fz-scale">'+ABM_VISTA.map(function(l, i){ return '<button type="button" class="fz-sc'+(d[k]===i+1?' is-on':'')+'" data-abm="'+k+':'+id+':'+(i+1)+'" aria-pressed="'+(d[k]===i+1)+'"><b>'+(i+1)+'</b><span>'+esc(l)+'</span></button>'; }).join('')+'</div>'; }
      h += '<div class="fz-rate"><h4>'+esc(a.n)+'</h4><p class="em-msg"><i>'+esc(a.esc)+'</i></p>'+
        '<input type="text" class="fz-input" data-abm-t="'+id+'" maxlength="200" placeholder="Qué pasó, en una frase (opcional)" value="'+esc(d.t||"")+'">'+
        '<p class="fz-q">Al principio, ¿cómo lo viste?</p>'+escala("v0")+
        '<p class="fz-q">¿Qué hiciste?</p><div class="fz-chips">'+ABM_ACC.map(function(c){ var on = d.a===c.id; return '<button type="button" class="val-fchip fz-chip'+(c.tipo==="escasez"?' abm-risk':'')+(on?' is-on':'')+'" title="'+esc(c.def)+'" data-abm="a:'+id+':'+c.id+'" aria-pressed="'+on+'">'+esc(c.n)+'</button>'; }).join('')+'</div>'+
        (d.a && ABM_AC[d.a] && ABM_AC[d.a].tipo==="escasez" ? '<p class="em-msg">'+esc(ABM_AC[d.a].cuando)+'</p>' : '')+
        '<p class="fz-q">¿Y ahora, cómo lo ves?</p>'+escala("v1")+
        '<p class="em-msg" style="margin-top:10px;"><b>Pregúntate:</b> '+esc(a.preg)+'</p></div>';
    });
    h += '</section>';
    h += '<section class="card"><span class="fz-stepk">Paso 3 de 3 · 10 segundos · opcional</span><h3>¿Qué podrías crear o compartir mañana?</h3>'+
      '<p class="sub">Una cosa pequeña y concreta. Mañana te la recordaremos.</p>'+
      '<input type="text" class="fz-input" id="abm-manana" maxlength="200" placeholder="Ej.: enseñar a un compañero lo que aprendí" value="'+esc(ck.manana||"")+'"></section>';
    var ok = ck.sel.every(function(id){ var d = ck.d[id]; return d && d.v0 && d.a && d.v1; });
    h += '<div class="fz-savebar"><button type="button" class="btn primary" data-abm="save:0"'+(ok?'':' disabled')+'>'+iconSVG('check',15)+'<span>Guardar registro de hoy</span></button>'+(ok?'':'<span class="sub">Responde las tres preguntas de cada ámbito.</span>')+'</div>';
  }
  return h;
}

/* ---- Mis ámbitos ---- */
function abmEmptyHTML(msg){
  return '<section class="card val-empty">'+iconSVG('sparkles',30)+'<h3>Aún no hay datos</h3><p class="sub">'+esc(msg)+'</p>'+
    '<div class="row" style="gap:8px;justify-content:center;flex-wrap:wrap;"><button type="button" class="btn primary" data-diario-module-tab="hoy">Registrar hoy</button><button type="button" class="btn" data-diario-module-tab="registro">Ir a Registro</button></div></section>';
}
function abmAmbitosHTML(){
  if(!abmHasData()) return abmEmptyHTML("Haz tu primer registro en «Tareas diarias» o completa un cambio en «Registro» para ver tus 12 ámbitos con su nota.");
  var R = abmCompute(), sort = state.abmSort || "nota", M = abmMem().reg;
  function row(a){
    var col = ABM_GRUPOS[a.g].col, nreg = M.filter(function(r){ return r.amb===a.id; }).length;
    return '<div class="fz-cap">'+
      '<div class="fz-cap-h"><span class="fz-dot" style="background:'+col+'"></span><b>'+esc(a.n)+'</b><span class="fz-score'+(a.ev?'':' is-muted')+'">'+fzNum(a.C)+'</span></div>'+
      '<p class="sub">'+esc(a.desc)+'</p><p class="em-msg"><b>Escasez:</b> <i>'+esc(a.esc)+'</i></p><p class="em-msg"><b>Abundancia:</b> '+esc(a.abu)+'</p>'+
      '<div class="fz-bars"><span>Abundancia</span><div class="fz-bar"><i style="width:'+(a.C*10)+'%;background:'+col+'"></i></div></div>'+
      '<div class="fz-tags"><span class="fz-tag '+ABM_CLS[a.cls][1]+'">'+ABM_CLS[a.cls][0]+'</span>'+
        (a.f30 ? '<span class="fz-tag is-conf">'+a.f30+' '+(a.f30===1?'vez':'veces')+' este mes</span>' : '')+
        (nreg ? '<span class="fz-tag is-dorm">'+nreg+' en tu registro</span>' : '')+
        (a.ev ? '<span class="fz-tag is-conf">'+a.conf+'</span>' : '')+'</div>'+
    '</div>';
  }
  var body;
  if(sort==="nota") body = '<div class="fz-cap-grid">'+R.ambitos.slice().sort(function(a, b){ return ((b.ev>0)-(a.ev>0)) || (b.C-a.C); }).map(row).join('')+'</div>';
  else body = ABM_GRUPO_ORDER.map(function(k){ var g = ABM_GRUPOS[k]; return '<div class="fz-dom"><span class="fz-dot" style="background:'+g.col+'"></span>'+esc(g.n)+'</div><div class="fz-cap-grid">'+R.ambitos.filter(function(a){ return a.g===k; }).map(row).join('')+'</div>'; }).join('');
  return '<section class="card"><div class="row between" style="gap:12px;flex-wrap:wrap;align-items:flex-end;"><div><h3>Tus 12 ámbitos</h3><p class="sub">La nota de 1 a 10 mide cuánta abundancia hay en cómo miras y actúas en cada ámbito. Sin datos, todos parten de 5,5.</p></div>'+
    '<div class="seg fz-seg" role="group" aria-label="Ordenar"><button type="button" class="fz-seg-b'+(sort==="nota"?' is-on':'')+'" data-abm="sort:nota">Por nota</button><button type="button" class="fz-seg-b'+(sort==="grupo"?' is-on':'')+'" data-abm="sort:grupo">Por grupo</button></div></div>'+
    body+'</section>';
}

/* ---- Resultados ---- */
function abmHistHTML(x){
  return '<div class="pp-hist">'+x.log.slice().sort(function(p, q){ return p.f<q.f ? 1 : -1; }).map(function(l){
    var t = esc(ABM_CAMPO[l.campo]||l.campo)+': '+esc(ABM_TIPO[l.tipo]||l.tipo);
    if(l.campo==="int") t += l.antes==null ? ' «'+l.despues+'/10»' : ' ('+l.antes+'/10 → '+l.despues+'/10)';
    else if(l.campo==="amb") t += ' ('+esc(l.antes && ABM_AM[l.antes] ? ABM_AM[l.antes].n : "sin ámbito")+' → '+esc(l.despues && ABM_AM[l.despues] ? ABM_AM[l.despues].n : "sin ámbito")+')';
    else if(l.campo==="acc") t += ' ('+esc(l.antes && ABM_AC[l.antes] ? ABM_AC[l.antes].n : "sin tipo")+' → '+esc(l.despues && ABM_AC[l.despues] ? ABM_AC[l.despues].n : "sin tipo")+')';
    else if(l.campo==="estado") t += ' ('+esc(ABM_EST_LBL[l.antes-1]||"–")+' → '+esc(ABM_EST_LBL[l.despues-1]||"")+')';
    else if(l.tipo==="editado") t += '<br><span class="sub">Antes: «'+esc(ppCorto(l.antes))+'»<br>Ahora: «'+esc(ppCorto(l.despues))+'»</span>';
    else if(l.despues) t += ' «'+esc(ppCorto(l.despues))+'»';
    return '<div class="pp-hist-i"><b>'+ppFdt(l.f)+'</b> · '+t+'</div>';
  }).join('')+'</div>';
}
function abmColsHTML(){
  var U = abmUi();
  var M = abmMem().reg.slice().sort(function(p, q){ return (p.id===U.recien ? -1 : q.id===U.recien ? 1 : 0) || (((p.estado||1)===3)-((q.estado||1)===3)) || (abmUltimo(q)<abmUltimo(p) ? -1 : 1); });
  var h = '<section class="card"><h3>Tu cambio de mirada en tres columnas</h3><p class="sub">La escasez que sentías, lo que sí tienes y lo que vas a hacer.</p>';
  if(!M.length) return h+'<p class="sub">Aún no has registrado ningún cambio de creencia.</p><button type="button" class="fz-link" data-diario-module-tab="registro">Ir a Registro '+iconSVG('chevronRight',13)+'</button></section>';
  h += '<div class="pp-cols pp-colhead">'+ABM_MSTEP.map(function(s){ return '<div class="pp-colh" style="background:'+s.col+'">'+esc(s.n)+'</div>'; }).join('')+'</div>';
  M.forEach(function(x){
    var nuevo = x.id===U.recien, est = x.estado||1;
    h += '<div class="pp-exp'+(nuevo?' is-new':'')+'" id="abm-row-'+x.id+'"><div class="pp-cols">'+ABM_MSTEP.map(function(s, i){
      var cambios = x.log.filter(function(l){ return l.campo===s.k; }).sort(function(a, b){ return a.f<b.f ? -1 : 1; }), ult = cambios[cambios.length-1];
      if(U.colEd && U.colEd.id===x.id && U.colEd.k===s.k){
        var intSel = '';
        if(i===0){ intSel = '<label class="fz-q" for="abm-ci-'+x.id+'" style="margin:6px 0 2px;">Escasez (0-10)</label><select class="fz-input" id="abm-ci-'+x.id+'">'; for(var n=0; n<=10; n++) intSel += '<option value="'+n+'"'+(x.int===n?' selected':'')+'>'+n+'</option>'; intSel += '</select>'; }
        return '<div class="pp-colc is-edit" style="border-top-color:'+s.col+'"><span class="pp-colk" style="color:'+s.col+'">'+esc(s.n)+'</span><textarea class="fz-input pp-ta" id="abm-ce-'+x.id+'-'+s.k+'" rows="4">'+esc(x[s.k]||"")+'</textarea>'+intSel+
          '<button type="button" class="btn primary" style="background:'+s.col+';border-color:'+s.col+'" data-abm="cellsave:'+x.id+':'+s.k+'">Guardar</button><button type="button" class="fz-link" data-abm="cellcancel:0">Cancelar</button></div>';
      }
      if(!x[s.k]){ var ok = abmPasoListo(x, i); return '<div class="pp-colc is-empty"><span class="pp-colk">'+esc(s.n)+'</span>'+(ok ? 'Pendiente<br><button type="button" class="fz-link" data-abm="celled:'+x.id+':'+s.k+'">Definir</button>' : '🔒 Se habilita al definir lo que sí tienes')+'</div>'; }
      return '<div class="pp-colc" style="border-top-color:'+s.col+'"><span class="pp-colk" style="color:'+s.col+'">'+esc(s.n)+'</span><p>'+esc(x[s.k])+'</p>'+
        (i===0 ? '<div class="fz-tags">'+(x.int!=null ? '<span class="fz-tag" style="background:'+abmIntCol(x.int)+';color:#fff;">Escasez '+x.int+'/10</span>' : '')+(x.amb && ABM_AM[x.amb] ? '<span class="fz-tag is-dorm">'+esc(ABM_AM[x.amb].n)+'</span>' : '')+'</div>' : '')+
        (i===2 ? '<div class="fz-tags">'+(x.acc && ABM_AC[x.acc] ? '<span class="fz-tag is-conf">'+esc(ABM_AC[x.acc].n)+'</span>' : '')+'<span class="fz-tag '+(est===3 ? 'is-fort' : est===2 ? 'is-eme' : 'is-des')+'">'+ABM_EST_LBL[est-1]+'</span></div>' : '')+
        '<p class="pp-cmeta">'+(cambios.length>1 ? (cambios.length-1)+' '+(cambios.length===2 ? 'cambio' : 'cambios')+' · último '+ppFdt(ult.f) : ult ? 'Definido el '+ppFdt(ult.f) : '')+'</p>'+
        '<button type="button" class="fz-link" data-abm="celled:'+x.id+':'+s.k+'">Editar</button></div>';
    }).join('')+'</div>'+
    (nuevo ? '<p class="pp-new">'+iconSVG('check',13)+' Acabas de completar este cambio de creencia</p>' : '')+
    (abmCompleta(x) ? '<div class="fz-pair is-3 pp-est">'+ABM_EST_LBL.map(function(l, j){ return '<button type="button" class="fz-pair-b'+(est===j+1?' is-on':'')+'" data-abm="est:'+x.id+':'+(j+1)+'">'+esc(l)+'</button>'; }).join('')+'</div>' : '')+
    '<div class="pp-links">'+
      (abmCompleta(x) ? '<button type="button" class="fz-link" data-abm="tcree:'+x.id+'">'+(U.creeOpen[x.id] ? 'Ocultar' : 'Ver')+' mi cambio de creencia</button>' : '')+
      '<button type="button" class="fz-link" data-abm="thist:'+x.id+'">'+(U.histOpen[x.id] ? 'Ocultar' : 'Ver')+' historial ('+x.log.length+')</button>'+
      '<button type="button" class="fz-link is-danger" data-abm="delreg:'+x.id+'">'+(U.delPend===x.id ? '¿Seguro? Pulsa otra vez' : 'Eliminar')+'</button>'+
    '</div>'+
    (U.creeOpen[x.id] && abmCompleta(x) ? '<div class="fz-res abm-cree" id="abm-cree-'+x.id+'" style="border-left-color:'+ABM_COL.d+'"><div class="fz-lbl" style="margin-top:0">Mi cambio de creencia</div><p>'+esc(abmCreencia(x))+'</p></div>' : '')+
    (U.histOpen[x.id] ? abmHistHTML(x) : '')+
    '</div>';
  });
  var inc = M.filter(function(x){ return !abmCompleta(x); }).length;
  return h+(inc ? '<p class="sub" style="margin-top:8px;">'+(inc===1 ? 'Un cambio está' : inc+' cambios están')+' sin completar.</p>' : '')+'<button type="button" class="fz-link" data-diario-module-tab="registro">Ir a Registro '+iconSVG('chevronRight',13)+'</button></section>';
}
function abmResultadosHTML(){
  var mem = abmMem(), R = abmCompute(), con = R.ambitos.filter(function(a){ return a.ev>=1; }), hoy = fzToday();
  var h = '';
  var falta = mem.logs.filter(function(l){ return fzDaysAgo(l.date, hoy)<14; }).reduce(function(t, l){ return t + (l.items||[]).filter(function(i){ return i.v0===1; }).length; }, 0);
  if(falta>=5) h += '<section class="card em-support"><h3>Cuando la escasez es real, no es solo mentalidad</h3><p>Estas semanas has sentido a menudo que no hay suficiente. Si te falta dinero, tiempo o apoyo de verdad, cambiar la mirada ayuda, pero lo que más ayuda es la ayuda práctica: los servicios sociales de tu ayuntamiento, una asesoría gratuita sobre deudas o pedir apoyo a personas cercanas. No es culpa tuya. Si te sientes desbordado o piensas en hacerte daño, llama al <b>024</b> (gratuito, 24 horas). En una emergencia, al <b>112</b>.</p></section>';
  h += abmColsHTML();
  var conInt = mem.reg.filter(function(r){ return r.int!=null; });
  if(conInt.length){
    var m = conInt.reduce(function(t, r){ return t + r.int; }, 0)/conInt.length, top1 = conInt.slice().sort(function(a, b){ return b.int-a.int; })[0];
    h += '<section class="card"><h3>Intensidad de tu escasez</h3><p class="sub">De media, las creencias de tu registro pesan <b>'+fzNum(m)+' de 10</b>.</p>'+
      '<div class="em-meter"><i style="width:'+(m*10)+'%;background:'+abmIntCol(Math.round(m))+'"></i></div>'+
      '<p class="sub">La que más pesa: <b>«'+esc(top1.q)+'»</b> ('+top1.int+'/10).'+((top1.estado||1)===1 ? ' Empieza por ella.' : '')+'</p></section>';
  }
  if(!con.length) return h+'<section class="card val-empty">'+iconSVG('sparkles',30)+'<h3>Faltan registros</h3><p class="sub">Para ver el resto de resultados haz algún registro en «Tareas diarias» o completa un cambio en «Registro».</p><div class="row" style="justify-content:center;"><button type="button" class="btn primary" data-diario-module-tab="hoy">Registrar hoy</button></div></section>';
  var idx = abmIndice(R.ambitos);
  h += '<section class="card fz-resil"><div class="row between" style="align-items:baseline;gap:12px;"><h3>Índice de abundancia</h3><span class="fz-big">'+fzNum(idx)+'</span></div>'+
    '<div class="fz-bar is-lg"><i style="width:'+(idx*10)+'%"></i></div><p class="sub">Cuánta abundancia hay en cómo miras y cómo actúas, contando más los ámbitos que aparecen a menudo.</p></section>';
  if(R.r30){
    var dv = R.v1-R.v0;
    h += '<section class="card"><h3>Cuánto cambia tu mirada</h3><p class="sub">De media este mes, de 1 («no hay suficiente») a 5 («hay para todos»).</p>'+
      '<div class="abm-big2">'+fzNum(R.v0)+' <span>al principio</span> → '+fzNum(R.v1)+' <span>después de actuar</span></div>'+
      '<p class="sub">'+(dv>=1 ? 'Cuando actúas, ves más posibilidades. Así se construye la abundancia.' : dv>0 ? 'Tu mirada mejora un poco al actuar. Prueba acciones como colaborar o crear valor.' : 'Tu mirada aún no cambia al actuar. Prueba a preguntarte qué sí tienes antes de decidir.')+'</p></section>';
    var pe = R.esc30/R.r30, usadas = ABM_ACC.filter(function(a){ return R.acciones[a.id]>0; }).sort(function(a, b){ return R.acciones[b.id]-R.acciones[a.id]; });
    h += '<section class="card"><h3>Tus acciones</h3><p class="sub">Este mes, el <b>'+Math.round((1-pe)*100)+' %</b> de lo que hiciste nació de la abundancia y el <b>'+Math.round(pe*100)+' %</b> de la escasez.</p>'+
      '<div class="em-meter abm-meter"><i style="width:'+((1-pe)*100)+'%;background:var(--accent)"></i><i style="flex:1;background:var(--warn, #b5652a)"></i></div>';
    var topEsc = usadas.find(function(a){ return a.tipo==="escasez"; });
    if(pe>=ABM_P.AVISO && topEsc) h += '<div class="fz-res is-dorm" style="margin-top:10px;"><div class="fz-res-top"><b>Ojo con «'+esc(emLow(topEsc.n))+'»</b></div><p>Es tu reacción de escasez más repetida ('+R.acciones[topEsc.id]+' veces). '+esc(topEsc.cuando)+'</p></div>';
    h += '<div class="fz-tags" style="margin-top:10px;">'+usadas.map(function(a){ return '<span class="fz-tag '+(a.tipo==="escasez" ? 'is-des' : 'is-fort')+'">'+esc(a.n)+' · '+R.acciones[a.id]+'</span>'; }).join('')+'</div></section>';
  }
  var pend = mem.reg.filter(function(r){ return abmCompleta(r) && (r.estado||1)===1; });
  if(pend.length){
    h += '<section class="card"><h3>Pendiente de hacer</h3><p class="sub">Ya sabes qué vas a hacer. Solo falta empezar.</p><div class="fz-res-list">'+pend.map(function(r){
      return '<div class="fz-res is-learn"><div class="fz-res-top"><b>'+esc(r.d)+'</b></div><p>Para dejar atrás: «'+esc(r.q)+'»</p><div class="row" style="gap:8px;margin-top:10px;flex-wrap:wrap;"><button type="button" class="btn" data-abm="est:'+r.id+':2">Lo he empezado</button></div></div>';
    }).join('')+'</div></section>';
  }
  var bien = con.filter(function(a){ return a.cls==="bien"; }).sort(function(a, b){ return b.C-a.C; }).slice(0, 5);
  if(bien.length) h += '<section class="card"><h3>Donde ya ves abundancia</h3><p class="sub">Aquí ves posibilidades en vez de carencias.</p><div class="fz-res-list">'+bien.map(function(a){ return '<div class="fz-res is-fort"><div class="fz-res-top"><b>'+esc(a.n)+'</b><span>'+fzNum(a.C)+'</span></div></div>'; }).join('')+'</div></section>';
  var learn = con.filter(function(a){ return a.C<7; }).map(function(a){ return Object.assign({}, a, {pri:(a.f30+1)*(10-a.C)}); }).sort(function(a, b){ return b.pri-a.pri; }).slice(0, 3);
  if(learn.length){
    h += '<section class="card"><h3>Donde manda la escasez</h3><p class="sub">Los ámbitos en los que más te conviene cambiar la mirada.</p><div class="fz-res-list">'+learn.map(function(a, i){
      return '<div class="fz-res is-learn"><div class="fz-res-top"><b>'+(i+1)+'. '+esc(a.n)+'</b><span>'+fzNum(a.C)+'</span></div>'+
        '<p class="sub">'+a.f30+' '+(a.f30===1 ? 'vez' : 'veces')+' este mes</p>'+
        '<div class="fz-lbl">La voz de la escasez</div><p><i>'+esc(a.esc)+'</i></p>'+
        '<div class="fz-lbl">Otra mirada posible</div><p>'+esc(a.abu)+'</p>'+
        '<div class="fz-lbl">Pregúntate</div><p>'+esc(a.preg)+'</p>'+
        '<div class="fz-lbl">Un paso pequeño</div><p>'+esc(a.paso)+'</p>'+
        '<div class="fz-lbl">Tu plan: esta semana, en '+esc(emLow(a.n))+', voy a…</div>'+
        '<input type="text" class="fz-input" data-abm-int="'+a.id+'" maxlength="200" placeholder="Ej.: '+esc(emLow(String(a.paso).replace(/[.]$/, "")))+'" value="'+esc(mem.intents[a.id]||"")+'"></div>';
    }).join('')+'</div></section>';
  }
  return h;
}

