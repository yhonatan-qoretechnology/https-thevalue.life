/* ---- Actividades: la meditación de abundancia de la sección ---- */
function abmActividadesHTML(){ return '<div class="val-page fz-page abm-page is-actividades">'+abundanciaMeditacionHTML()+'</div>'; }

/* ---- Pintar y conectar ---- */
function renderAbundancia(){
  var view = abmView(), head = abmHeadHTML(view);
  function wireHead(){ wireSubnavDropdowns(); wireDiarioModuleTabs(renderAbundancia); wireFzDropdown(); }
  if(view==="comunidad"){
    $("#main").innerHTML = head + diarioModuleComunidadHTML("abundancia");
    wireHead(); wireDiarioModuleComunidad("abundancia","Abundancia",renderAbundancia);
    return;
  }
  if(view==="actividades"){ diarioMedActividades(head, abundanciaIcpMeds(), abundanciaIcpMedVideos(), wireHead, abmRerender, "abundancia", abmView); return; }
  if(view!=="descripcion" && !state.abundanciaModLoaded){
    var el = state.subscribeStartedAt ? (Date.now()-state.subscribeStartedAt) : 0;
    $("#main").innerHTML = head + loadingOrStuckCard("Abundancia", el<=10000); wireHead();
    var rb = $('#retry-db-load'); if(rb) rb.addEventListener('click', function(){ initDb(); });
    if(el<=10000) setTimeout(function(){ if(state.activeTab==="diario" && state.diarioSubtab==="abundancia" && !state.abundanciaModLoaded) renderAbundancia(); }, 1500);
    return;
  }
  if(view==="inicio"){
    $("#main").innerHTML = head + abmInicioHTML();
    wireHead(); wireAbundanciaInicioProgress(); wireDiarioInicioCarousels();
    return;
  }
  if(view!=="resultados") abmUi().colEd = null;
  var body = view==="descripcion" ? abmDescripcionHTML() : view==="registro" ? abmRegistroHTML() : view==="ambitos" ? abmAmbitosHTML() : view==="resultados" ? abmResultadosHTML() : abmHoyHTML();
  $("#main").innerHTML = head + '<div class="val-page fz-page abm-page is-'+view+'">'+body+'</div>';
  wireHead(); wireAbundanciaMod();
}
function abmSyncDraft(){
  var U = abmUi(), wz = document.getElementById('abm-wz'); if(wz && U.ed) U.ed.draft = wz.value;
  var a = document.getElementById('abm-wza'); if(a && U.ed) U.ed.amb = a.value || null;
}
function abmRerender(focusSel){
  var y = window.scrollY;
  renderAbundancia();
  tvScrollNow(y);
  if(focusSel){ var f = document.querySelector(focusSel); if(f) try{ f.focus({preventScroll:true}); }catch(x){} }
}
function abmGuardarPaso(){
  var U = abmUi(), ed = U.ed, mem = abmMem(), st = ABM_MSTEP[ed.step], wz = document.getElementById('abm-wz'), v = ((wz && wz.value) || "").trim();
  if(!v){ tvToast(ed.step===0 ? "Escribe dónde sientes escasez" : ed.step===1 ? "Escribe lo que sí tienes para continuar" : "Escribe qué vas a hacer"); return; }
  var x = ed.id ? abmFind(ed.id) : null;
  if(ed.step>0 && !abmPasoListo(x, ed.step)){ tvToast("Completa antes el paso anterior"); return; }
  var ni = ed.int!==undefined ? ed.int : (x && x.int!=null ? x.int : null);
  if(ed.step===0 && ni==null){ tvToast("Indica de 0 a 10 cuánta escasez sientes"); return; }
  var aEl = document.getElementById('abm-wza'), am = (aEl && aEl.value) || null;
  if(!x){ x = {id:"b"+Date.now(), q:v, int:ni, c:"", d:"", amb:am, acc:null, estado:1, creado:ppNowISO(), log:[]}; abmLogCh(x, "q", "creado", null, v); abmLogCh(x, "int", "creado", null, ni); mem.reg.push(x); ed.id = x.id; }
  else {
    if(x[st.k]!==v){ abmLogCh(x, st.k, x[st.k] ? "editado" : "creado", x[st.k]||null, v); x[st.k] = v; }
    if(ed.step===0 && x.int!==ni){ abmLogCh(x, "int", x.int==null ? "creado" : "cambiado", x.int, ni); x.int = ni; }
    if(ed.step===0 && am!==x.amb){ abmLogCh(x, "amb", "cambiado", x.amb, am); x.amb = am; }
  }
  if(ed.step===2 && ed.acc!==undefined && ed.acc!==x.acc){ abmLogCh(x, "acc", "cambiado", x.acc, ed.acc); x.acc = ed.acc; }
  abmPersist(); ed.draft = null; delete ed.acc; delete ed.int; delete ed.amb;
  if(ed.modo==="nuevo" && ed.step<2){ ed.step++; tvToast(ed.step===1 ? "Ahora mira lo que sí tienes" : "Último paso: qué vas a hacer"); renderAbundancia(); window.scrollTo(0, 0); return; }
  if(ed.modo==="editar"){ tvToast("Cambios guardados", "ok"); U.ed = null; renderAbundancia(); window.scrollTo(0, 0); return; }
  U.recien = ed.id; U.ed = null; tvToast("¡Cambio de creencia completo!", "ok");
  state.diarioModuleViewBySubtab["diarioSubtab:abundancia"] = "resultados";
  renderAbundancia();
  setTimeout(function(){ var r = document.getElementById("abm-row-"+U.recien); if(r) r.scrollIntoView({behavior:"smooth", block:"center"}); }, 60);
}
function abmAct(a, b, c){
  var mem = abmMem(), ck = abmCk(), U = abmUi(), sel = '[data-abm="'+[a, b, c].filter(function(x){ return x!==undefined; }).join(':')+'"]', x;
  abmSyncDraft();
  switch(a){
    case "tog":
      ck.q = ""; var i = ck.sel.indexOf(b);
      if(i>=0){ ck.sel.splice(i, 1); delete ck.d[b]; } else if(ck.sel.length<2) ck.sel.push(b);
      break;
    case "all": ck.all = b==="1"; break;
    case "v0": case "v1": (ck.d[b] = ck.d[b] || {t:""})[a] = +c; break;
    case "a": (ck.d[b] = ck.d[b] || {t:""}).a = c; break;
    case "edit":
      var l = mem.logs.find(function(y){ return y.date===fzToday(); }); if(!l) break;
      state.abmCk = ck = abmCkNew(); ck.editing = true; ck.manana = l.manana || "";
      ck.sel = l.items.map(function(y){ return y.id; });
      l.items.forEach(function(y){ ck.d[y.id] = {t:y.t||"", v0:y.v0, a:y.a, v1:y.v1}; });
      break;
    case "save":
      if(!ck.sel.length || !ck.sel.every(function(id){ var d = ck.d[id]; return d && d.v0 && d.a && d.v1; })) return;
      var hoy = fzToday();
      mem.logs = mem.logs.filter(function(y){ return y.date!==hoy; });
      mem.logs.push({date:hoy, items:ck.sel.map(function(id){ var d = ck.d[id]; return {id:id, t:String(d.t||"").trim(), v0:d.v0, a:d.a, v1:d.v1}; }), manana:String(ck.manana||"").trim() || null});
      mem.logs.sort(function(p, q){ return p.date<q.date ? -1 : p.date>q.date ? 1 : 0; });
      abmPersist(); state.abmCk = abmCkNew(); tvToast("Registro guardado", "ok");
      renderAbundancia(); window.scrollTo(0, 0); return;
    case "paso": abmGuardarPaso(); return;
    case "edclose": U.ed = null; break;
    case "int": if(U.ed) U.ed.int = +b; break;
    case "acc":
      var xx = U.ed && U.ed.id ? abmFind(U.ed.id) : null, cur = U.ed.acc!==undefined ? U.ed.acc : (xx ? xx.acc : null);
      U.ed.acc = cur===b ? null : b; break;
    case "est":
      x = abmFind(b); var e = +c; if(!x || (x.estado||1)===e) break;
      abmLogCh(x, "estado", "cambiado", x.estado||1, e); x.estado = e; abmPersist();
      tvToast(e===2 ? "¡En marcha!" : e===3 ? "¡Hecho!" : "Marcado como pendiente", "ok"); break;
    case "delreg":
      if(U.delPend!==b){ U.delPend = b; break; }
      mem.reg = mem.reg.filter(function(y){ return y.id!==b; }); U.delPend = null; abmPersist(); tvToast("Eliminado"); break;
    case "tcree": U.creeOpen[b] = !U.creeOpen[b]; break;
    case "thist": U.histOpen[b] = !U.histOpen[b]; break;
    case "celled": U.colEd = {id:b, k:c}; abmRerender('#abm-ce-'+b+'-'+c); return;
    case "cellcancel": U.colEd = null; break;
    case "cellsave":
      x = abmFind(b); var ta = document.getElementById('abm-ce-'+b+'-'+c), v = ((ta && ta.value) || "").trim(), si = ABM_MSTEP.findIndex(function(s){ return s.k===c; });
      if(!x) break;
      if(!v){ tvToast("Este campo no puede quedar vacío"); return; }
      if(!abmPasoListo(x, si)){ tvToast("Completa antes el paso anterior"); return; }
      var cambio = false;
      if(x[c]!==v){ abmLogCh(x, c, x[c] ? "editado" : "creado", x[c]||null, v); x[c] = v; cambio = true; }
      var ci = document.getElementById('abm-ci-'+b);
      if(ci){ var n = +ci.value; if(x.int!==n){ abmLogCh(x, "int", x.int==null ? "creado" : "cambiado", x.int==null ? null : x.int, n); x.int = n; cambio = true; } }
      if(cambio){ abmPersist(); tvToast("Cambio guardado", "ok"); }
      U.colEd = null; break;
    case "sort": state.abmSort = b; break;
  }
  abmRerender(sel);
}
function wireAbundanciaMod(){
  var root = document.querySelector('.abm-page'); if(!root) return;
  function bind(scope){ scope.querySelectorAll('[data-abm]').forEach(function(btn){ btn.addEventListener('click', function(){
    var p = btn.getAttribute('data-abm').split(':'); abmAct(p[0], p[1], p[2]);
  }); }); }
  bind(root);
  var q = root.querySelector('#abm-q');
  if(q) q.addEventListener('input', function(){
    abmCk().q = q.value;
    var box = document.getElementById('abm-chips-box'); if(box){ box.innerHTML = abmChipsListHTML(); bind(box); }
  });
  root.querySelectorAll('[data-abm-t]').forEach(function(inp){ inp.addEventListener('input', function(){ var id = inp.getAttribute('data-abm-t'); (abmCk().d[id] = abmCk().d[id] || {t:""}).t = inp.value; }); });
  var mn = root.querySelector('#abm-manana'); if(mn) mn.addEventListener('input', function(){ abmCk().manana = mn.value; });
  root.querySelectorAll('[data-abm-int]').forEach(function(inp){ inp.addEventListener('change', function(){
    var m = abmMem(), id = inp.getAttribute('data-abm-int'), v = inp.value.trim();
    if(v) m.intents[id] = v; else delete m.intents[id];
    abmPersist(); tvToast("Plan guardado", "ok");
  }); });
}
function abmDiasCount(){ return abmMem().logs.length; }


/* =====================================================================
   Tareas diarias → Visualización (v1.0, paquete «the-value-visualizacion»)
   10 técnicas en 3 grupos, 4 meditaciones guiadas (Actividades), Registro WOOP (Lo que visualizo con deseo y
   confianza 0–10 → El obstáculo → Mi plan si-entonces, en orden obligatorio y con historial), visualización
   guiada de 1 minuto a pantalla completa y Hoy (técnica, claridad 1–5, obstáculo y qué hizo después).
   Nota diaria = 50 % claridad + 50 % acción, −1 si la técnica pide obstáculo y no se incluyó.
   Datos (privados): config/visualizacion = {logs:[{date,items:[{id,t,viv,obs,act,guiada?}]}], med:[{id,f}],
   reg:[{id,des,conf,estado,creado,q,c,d,log:[...]}], updatedAt}. Los id son los del catálogo: no cambiarlos.
   Vídeos: rellenar "video" de cada meditación en VZM_MED (mp4 o YouTube); vacío = versión guiada por fases.
   Los ejercicios antiguos (day.visualizacionDone) se conservan y siguen contando para los retos.
   ===================================================================== */
var VZM_TABS = [{id:"inicio", label:"Inicio"}, {id:"descripcion", label:"Descripción"}, {id:"actividades", label:"Meditaciones"}, {id:"registro", label:"Registro"}, {id:"hoy", label:"Tareas diarias"}, {id:"tecnicas", label:"Mis técnicas"}, {id:"resultados", label:"Resultados"}];
var VZM_ANALISIS = ["tecnicas", "resultados"];
var VZM_GRUPOS = {"met": {"n": "Metas y futuro", "col": "#6a5a9e"}, "ren": {"n": "Rendimiento", "col": "#b5652a"}, "bie": {"n": "Bienestar", "col": "#2f6f62"}};
var VZM_TECNICAS = [{"id": "woop", "g": "met", "n": "Contraste mental (WOOP)", "para": "Convertir un deseo en un plan que se cumple.", "como": "Imagina tu deseo cumplido con detalle. Después imagina el obstáculo interno que puede frenarte. Termina con un plan: «Si aparece ese obstáculo, entonces haré…».", "evid": "Combinar contraste mental y plan si-entonces mejora el logro de metas (meta-análisis de 21 estudios).", "obst": false, "min": 3, "pasos": ["Piensa en un deseo importante para ti que sea posible en las próximas semanas.", "Imagina el mejor resultado con todos los sentidos: qué ves, qué oyes, qué sientes.", "Imagina el obstáculo que hay dentro de ti y el momento exacto en que aparece.", "Crea tu plan: «Si aparece ese obstáculo, entonces haré…». Imagínate haciéndolo."]}, {"id": "proceso", "g": "met", "n": "Los pasos del proceso", "para": "Avanzar hacia una meta concreta.", "como": "Imagínate haciendo los pasos que te llevan a la meta: dónde estás, qué haces, cómo resuelves cada dificultad.", "evid": "Visualizar el proceso mejoró el estudio y las notas más que visualizar solo el resultado (Taylor y Pham).", "obst": false, "min": 2, "pasos": ["Elige la meta y el próximo paso concreto para acercarte a ella.", "Imagínate haciendo ese paso: dónde estás, qué hora es, qué haces primero.", "Imagina una dificultad que aparece por el camino y cómo la resuelves.", "Termina viéndote al final del paso, con la tarea hecha."]}, {"id": "resultado", "g": "met", "n": "El resultado deseado", "para": "Conectar con por qué quieres algo.", "como": "Imagina el momento en que lo logras con todos los sentidos. Después, imagina el principal obstáculo que hay entre hoy y ese momento.", "evid": "Imaginar solo el resultado quita energía (Kappes y Oettingen). Con el obstáculo, se convierte en contraste mental.", "obst": true, "min": 2, "pasos": ["Cierra los ojos y respira despacio unos segundos.", "Imagina el momento en que lo logras, en primera persona: qué ves, qué oyes, qué sientes.", "Ahora imagina el principal obstáculo que hay entre hoy y ese momento.", "Decide una cosa pequeña que harás hoy para acercarte."]}, {"id": "mejor_yo", "g": "met", "n": "Tu mejor yo posible", "para": "Ganar optimismo y claridad sobre lo que quieres.", "como": "Imagina tu vida dentro de unos años, cuando todo ha salido tan bien como podía gracias a tu esfuerzo. Escríbelo durante unos minutos.", "evid": "Mejora el bienestar, el optimismo y las emociones positivas (meta-análisis de 29 estudios).", "obst": false, "min": 5, "pasos": ["Elige un horizonte: dentro de uno, cinco o diez años.", "Imagina que todo ha salido tan bien como podía gracias a tu esfuerzo.", "Escribe durante 5 minutos cómo es tu vida: trabajo, relaciones, salud, cómo te sientes.", "Subraya una cosa de ese futuro que puedas empezar a construir esta semana."]}, {"id": "yo_futuro", "g": "met", "n": "Encuentro con tu yo futuro", "para": "Decidir pensando en la persona que serás.", "como": "Imagina que te encuentras con tu yo de dentro de 10 años. Mira cómo es, qué te agradece y qué te aconseja hacer hoy.", "evid": "Sentirse conectado con el yo futuro se asocia a mejores decisiones a largo plazo (Hershfield).", "obst": false, "min": 3, "pasos": ["Imagina que llaman a la puerta y es tu yo de dentro de 10 años.", "Míralo con detalle: cómo está, cómo habla, qué ha conseguido.", "Pregúntale qué te agradece y qué te aconseja hacer hoy.", "Apunta su consejo y haz hoy una cosa que él te agradecería."]}, {"id": "dia_perfecto", "g": "met", "n": "Tu día perfecto", "para": "Aclarar cómo quieres vivir.", "como": "Imagina un día normal de tu vida ideal, de la mañana a la noche. Luego elige una cosa de ese día que puedas acercar a tu vida esta semana.", "evid": "Práctica de visualización de Vishen Lakhiani. Sin el paso a la acción, puede quedarse en fantasía.", "obst": true, "min": 3, "pasos": ["Imagina un día normal de tu vida ideal, desde que te despiertas.", "Recorre la mañana, la tarde y la noche: dónde estás, con quién, qué haces.", "Fíjate en qué te hace sentir mejor de ese día.", "Elige una cosa de ese día que puedas acercar a tu vida esta semana."]}, {"id": "ensayo", "g": "ren", "n": "Ensayo de una situación difícil", "para": "Prepararte para una conversación, una presentación o una reunión.", "como": "Imagina la situación de principio a fin, incluido lo que puede salir mal, y cómo respondes con calma y claridad.", "evid": "El ensayo mental mejora la planificación y reduce la ansiedad ante la situación.", "obst": false, "min": 3, "pasos": ["Elige la situación: una conversación, una presentación o una reunión.", "Imagínala de principio a fin, en el lugar real y en primera persona.", "Imagina lo que puede salir mal y cómo respondes con calma y claridad.", "Termina viéndote salir de la situación tranquilo y satisfecho."]}, {"id": "habilidad", "g": "ren", "n": "Práctica mental de una habilidad", "para": "Mejorar una habilidad física o técnica.", "como": "Imagina que ejecutas la habilidad en primera persona, en el lugar real, al ritmo real, sintiendo los movimientos (modelo PETTLEP).", "evid": "La práctica mental mejora el rendimiento, sobre todo combinada con la práctica real (Driskell y colaboradores).", "obst": false, "min": 3, "pasos": ["Elige la habilidad y un movimiento o parte concreta para practicar.", "Colócate mentalmente en el lugar real, con la ropa y el material de verdad.", "Ejecútala en primera persona y al ritmo real, sintiendo cada movimiento.", "Repítelo 3 a 5 veces y, si puedes, practícalo después de verdad."]}, {"id": "adversidad", "g": "ren", "n": "Prepararte para la adversidad", "para": "Reducir el miedo a lo que puede salir mal.", "como": "Imagina con calma un contratiempo posible y cómo lo afrontarías. Termina recordando lo que sí depende de ti.", "evid": "Práctica estoica (premeditatio malorum). Prepara para los problemas sin quedarse en ellos.", "obst": false, "min": 2, "pasos": ["Elige algo que te preocupa que pueda salir mal.", "Imagínalo con calma, como si lo vieras desde fuera.", "Imagina cómo lo afrontarías: qué harías primero y a quién pedirías ayuda.", "Termina recordando qué depende de ti hoy y haz una cosa al respecto."]}, {"id": "calma", "g": "bie", "n": "Lugar de calma", "para": "Bajar el estrés y recuperar la calma.", "como": "Imagina un lugar donde te sientes a salvo: qué ves, qué oyes, qué temperatura hace. Respira despacio mientras estás allí.", "evid": "La imaginería guiada se usa para reducir el estrés. No necesita metas ni obstáculos.", "obst": false, "min": 2, "pasos": ["Siéntate cómodo y respira despacio tres veces.", "Imagina un lugar donde te sientes a salvo, real o inventado.", "Recórrelo con los sentidos: qué ves, qué oyes, qué temperatura hace, a qué huele.", "Quédate allí un minuto respirando despacio y vuelve cuando estés listo."]}];
var VZM_VIV = ["Nada claro", "Poco claro", "Algo claro", "Claro", "Muy claro"];
var VZM_ACTUO = [{"v": 1, "n": "Nada", "g": 1}, {"v": 2, "n": "Lo pensé", "g": 4}, {"v": 3, "n": "Di un paso", "g": 7.5}, {"v": 4, "n": "Lo hice o lo practiqué", "g": 10}];
var VZM_MED = [{"id": "m1", "n": "Mi mente está llena de posibilidades", "video": "", "desc": "Para cuando sientes que no hay salida. Abre tu mente a nuevas opciones y elige un primer paso.", "fases": [{"t": "Llega", "s": 20, "txt": "Siéntate cómodo. Cierra los ojos si puedes. Respira hondo tres veces, despacio."}, {"t": "Observa", "s": 25, "txt": "Fíjate en algún pensamiento de «no puedo» o «no hay manera». No lo discutas. Solo míralo pasar, como una nube."}, {"t": "Las puertas", "s": 30, "txt": "Imagina un pasillo con muchas puertas. Detrás de cada una hay una forma distinta de resolver lo que te preocupa."}, {"t": "Abre", "s": 30, "txt": "Abre una puerta. Luego otra. Mira qué posibilidades aparecen: personas que pueden ayudarte, cosas que sabes hacer, caminos que no habías visto."}, {"t": "Elige", "s": 25, "txt": "Elige una de esas posibilidades. Imagínate dando el primer paso: dónde estás, qué haces, cómo te sientes."}, {"t": "Vuelve", "s": 20, "txt": "Respira hondo. Llévate esa posibilidad contigo. Cuando estés listo, abre los ojos y anota el primer paso."}], "min": 2.5}, {"id": "m2", "n": "Diseñando la vida que quiero vivir", "video": "", "desc": "Recorre un día de tu vida ideal y elige una cosa para acercarla esta semana.", "fases": [{"t": "Llega", "s": 20, "txt": "Respira despacio. Deja que el cuerpo se apoye. No tienes que hacer nada más que imaginar."}, {"t": "La mañana", "s": 30, "txt": "Imagina que te despiertas en un día normal de la vida que quieres vivir. ¿Dónde estás? ¿Quién está contigo? ¿Cómo te sientes al abrir los ojos?"}, {"t": "El día", "s": 30, "txt": "Recorre tu mañana y tu tarde. ¿A qué dedicas tu tiempo? ¿Qué haces que te llena? Fíjate en los detalles."}, {"t": "La noche", "s": 25, "txt": "Llega la noche. ¿Con quién la compartes? ¿Qué sientes al pensar en el día que has vivido?"}, {"t": "Lo esencial", "s": 25, "txt": "De todo ese día, ¿qué es lo que más te importa? ¿Qué parte ya está, aunque sea un poco, en tu vida de hoy?"}, {"t": "Un paso", "s": 20, "txt": "Elige una sola cosa de ese día que puedas acercar a tu vida esta semana. Respira y abre los ojos."}], "min": 2.5}, {"id": "m3", "n": "Transformando mis deseos en realidad", "video": "", "desc": "Meditación guiada del método WOOP: tu deseo, el obstáculo y el plan para superarlo.", "fases": [{"t": "Llega", "s": 20, "txt": "Respira hondo tres veces. Piensa en un deseo importante para ti que sea posible en las próximas semanas."}, {"t": "El deseo", "s": 30, "txt": "Imagina el mejor resultado de ese deseo. Míralo con todos los sentidos: qué ves, qué oyes, qué sientes en el cuerpo."}, {"t": "El obstáculo", "s": 30, "txt": "Ahora busca dentro de ti: ¿qué puede frenarte? Una emoción, un hábito, una creencia. Imagina el momento exacto en que aparece."}, {"t": "El plan", "s": 30, "txt": "Crea tu plan: «Si aparece ese obstáculo, entonces haré…». Imagínate haciéndolo en ese mismo momento."}, {"t": "Ensaya", "s": 25, "txt": "Repítelo una vez más: aparece el obstáculo y tú haces lo que has decidido. Nota cómo se siente."}, {"t": "Vuelve", "s": 15, "txt": "Respira y abre los ojos. Si quieres, guarda este plan en el Registro."}], "min": 2.5}, {"id": "m4", "n": "La abundancia también está en mi capacidad de responder", "video": "", "desc": "Entre lo que te pasa y lo que haces hay un espacio. En ese espacio está tu libertad.", "fases": [{"t": "Llega", "s": 20, "txt": "Respira despacio. Siente el apoyo del suelo. Estás aquí, ahora."}, {"t": "Recuerda", "s": 30, "txt": "Recuerda una situación reciente en la que sentiste que no tenías suficiente: tiempo, dinero, paciencia o apoyo."}, {"t": "El espacio", "s": 30, "txt": "Entre lo que pasó y lo que hiciste hubo un pequeño espacio. Imagina que lo haces más grande. Respira dentro de ese espacio."}, {"t": "Tus recursos", "s": 30, "txt": "Desde ahí, mira lo que sí tienes: tu calma, tu experiencia, las personas que te quieren, tu capacidad de aprender."}, {"t": "Tu respuesta", "s": 30, "txt": "Imagina cómo responderías ahora, eligiendo desde esos recursos en vez de desde la escasez. Mírate haciéndolo."}, {"t": "Gracias", "s": 20, "txt": "Da las gracias por esa capacidad de responder: siempre va contigo. Respira y abre los ojos."}], "min": 2.7}];
var VZM_GRUPO_ORDER = Object.keys(VZM_GRUPOS);
var VZM_TE = {}; VZM_TECNICAS.forEach(function(t){ VZM_TE[t.id] = t; });
var VZM_ACG = {}; VZM_ACTUO.forEach(function(a){ VZM_ACG[a.v] = a.g; });
var VZM_MD = {}; VZM_MED.forEach(function(m){ VZM_MD[m.id] = m; });
var VZM_P = {K:2, PRIOR:5.5, HALF:30, PEN:1, AVISO_OBST:0.6, CONF_BAJA:4};
var VZM_REG_G = {1:[7,1], 2:[8.5,1.5], 3:[10,1.5]};
var VZM_CLS = {bien:["Te funciona","is-fort"], camino:["En práctica","is-eme"], cuesta:["Por mejorar","is-des"], none:["Sin datos","is-none"]};
var VZM_COL = {q:"#6a5a9e", c:"#b5652a", d:"#2f6f62"};
var VZM_MSTEP = [
  {k:"q", n:"Lo que visualizo", col:VZM_COL.q, q:"¿Qué quieres lograr y cómo es el momento en que lo consigues?", d:"Descríbelo con los sentidos y en primera persona: dónde estás, qué ves, qué oyes, qué sientes en el cuerpo.", hint:"Ej.: inauguro mi segundo local, veo a las familias entrar sonriendo, oigo a los niños reír y siento orgullo y calma", next:"Guardar e imaginar el obstáculo"},
  {k:"c", n:"El obstáculo", col:VZM_COL.c, q:"¿Qué hay dentro de ti que puede frenarte?", d:"No el obstáculo de fuera, sino el tuyo: una emoción, un hábito o una creencia. Imagina el momento exacto en que aparece.", hint:"Ej.: cuando tengo que pedir financiación, me entra el miedo al «no» y lo voy dejando", next:"Guardar y crear mi plan"},
  {k:"d", n:"Mi plan", col:VZM_COL.d, q:"Si aparece ese obstáculo, ¿qué harás?", d:"Escríbelo como «si… entonces…». Una acción concreta que puedas hacer en ese momento. Luego imagínate haciéndola.", hint:"Ej.: si noto el miedo al «no», entonces enviaré el correo en los siguientes 5 minutos sin releerlo", next:"Guardar mi visualización"}
];
var VZM_EST_LBL = ["Pendiente","En marcha","Logrado"];
var VZM_CAMPO = {des:"Cuánto lo deseo", conf:"Cuánto creo que puedo", q:"Lo que visualizo", c:"El obstáculo", d:"Mi plan", estado:"Estado"};
var VZM_TIPO = {creado:"definido", editado:"editado", cambiado:"cambiado"};

/* ---- Datos ---- */
function vzmMem(){
  var m = state.visualizacionMod = state.visualizacionMod || {};
  if(!Array.isArray(m.logs)) m.logs = [];
  if(!Array.isArray(m.reg)) m.reg = [];
  if(!Array.isArray(m.med)) m.med = [];
  m.reg.forEach(function(x){ x.log = x.log||[]; });
  return m;
}
function vzmHasData(){ var m = vzmMem(); return m.logs.length>0 || m.reg.length>0; }
function vzmPersist(){
  var m = vzmMem(); m.updatedAt = nowISO();
  state.visualizacionModLocalAt = Date.now();
  if(state.db) uDoc("config/visualizacion").set(JSON.parse(JSON.stringify(m))).catch(function(x){ console.error("visualizacion write failed", x); });
}
function vzmUi(){ return state.vzmUi = state.vzmUi || {ed:null, histOpen:{}, tecOpen:{}, delPend:null, recien:null, colEd:null}; }
function vzmCkNew(){ return {sel:[], d:{}, all:false, editing:false}; }
function vzmCk(){ return state.vzmCk = state.vzmCk || vzmCkNew(); }
function vzmCompleta(x){ return !!(x.q && x.c && x.d); }
function vzmUltimo(x){ return (x.log && x.log.length) ? x.log.slice().sort(function(a, b){ return a.f<b.f ? 1 : -1; })[0].f : x.creado; }
function vzmLogCh(x, campo, tipo, antes, despues){ x.log.push({f:ppNowISO(), campo:campo, tipo:tipo, antes:antes==null?null:antes, despues:despues==null?null:despues}); }
function vzmPasoListo(x, i){ return i===0 || (i===1 && x && !!x.q) || (i===2 && x && !!x.q && !!x.c); }
function vzmFind(id){ return vzmMem().reg.find(function(y){ return y.id===id; }); }
function vzmIntCol(n){ return n>=7 ? "var(--accent)" : n>=4 ? "#c89b2c" : "#c0392b"; }
function vzmMmss(s){ return Math.floor(s/60)+":"+String(Math.round(s%60)).padStart(2, "0"); }
function vzmMedTot(m){ return m.fases.reduce(function(t, f){ return t + f.s; }, 0); }

/* ---- Motor (mismo cálculo que logica/motor.js) ---- */
function vzmNota(it){ var t = VZM_TE[it.id]; return Math.min(10, Math.max(1, .5*fzTo10(it.viv) + .5*(VZM_ACG[it.act]||1) - (t && t.obst && it.obs===0 ? VZM_P.PEN : 0))); }
function vzmCompute(){
  var mem = vzmMem(), hoy = fzToday(), o = {}, r30 = 0, viv30 = 0, act30 = 0, ob30 = 0, obT30 = 0;
  VZM_TECNICAS.forEach(function(t){ o[t.id] = {sw:0,sg:0,n:0,f30:0}; });
  mem.logs.forEach(function(l){
    var ago = fzDaysAgo(l.date, hoy), w = Math.pow(.5, ago/VZM_P.HALF);
    (l.items||[]).forEach(function(it){ var x = o[it.id]; if(!x) return; var g = vzmNota(it);
      x.sw += w; x.sg += w*g; x.n++;
      if(ago<30){ x.f30++; r30++; viv30 += it.viv; if(it.act>=3) act30++; if(VZM_TE[it.id].obst){ obT30++; if(it.obs===1) ob30++; } } });
  });
  mem.reg.forEach(function(r){ if(!vzmCompleta(r)) return; var gw = VZM_REG_G[r.estado||1], x = o.woop; x.sw += gw[1]; x.sg += gw[1]*gw[0]; x.n += 1; });
  var tecnicas = VZM_TECNICAS.map(function(t){ var x = o[t.id], C = (x.sg + VZM_P.K*VZM_P.PRIOR)/(x.sw + VZM_P.K);
    return Object.assign({}, t, {C:C, ev:x.n, f30:x.f30, cls: x.n<1 ? "none" : C>=7 ? "bien" : C>=5 ? "camino" : "cuesta", conf: x.n<3 ? "Hipótesis" : (x.n<8 ? "En observación" : "Confirmada")}); });
  return {tecnicas:tecnicas, r30:r30, viv:r30 ? viv30/r30 : 0, accion:r30 ? act30/r30 : 0, conObst:obT30 ? ob30/obT30 : null};
}
function vzmIndice(T){ var w = T.filter(function(t){ return t.ev>=1; }); if(!w.length) return null; var s = 0, b = 0; w.forEach(function(t){ s += t.C*(t.f30+1); b += t.f30+1; }); return s/b; }
function vzmStreak(){
  var set = {}; vzmMem().logs.forEach(function(l){ set[l.date] = 1; });
  var d = new Date(), s = 0; if(!set[toISO(d)]) d.setDate(d.getDate()-1);
  while(set[toISO(d)]){ s++; d.setDate(d.getDate()-1); }
  return s;
}
function vzmHabituales(){
  var n = {}; vzmMem().logs.forEach(function(l){ (l.items||[]).forEach(function(i){ n[i.id] = (n[i.id]||0)+1; }); });
  var top = Object.keys(n).filter(function(id){ return VZM_TE[id]; }).sort(function(a, b){ return n[b]-n[a]; }).slice(0, 6);
  ["woop","proceso","ensayo","mejor_yo","calma","resultado"].forEach(function(id){ if(top.length<6 && top.indexOf(id)<0 && VZM_TE[id]) top.push(id); });
  return top;
}

/* ---- Cabecera ---- */
function vzmView(){
  var v = diarioModuleView();
  if(v!=="comunidad" && VZM_TABS.every(function(t){ return t.id!==v; })) v = "inicio";
  return v;
}
function vzmTabLabel(id){ var t = VZM_TABS.find(function(x){ return x.id===id; }); return t ? t.label : ""; }
function vzmHeadHTML(view){
  var inAn = VZM_ANALISIS.indexOf(view)>=0;
  var where = view==="inicio" || view==="comunidad" ? '' : ' · '+(inAn ? 'Biblioteca › ' : '')+esc(vzmTabLabel(view));
  function tab(t){ return '<button type="button" class="text-tab'+(view===t.id?' active':'')+'" data-diario-module-tab="'+t.id+'" role="tab" aria-selected="'+(view===t.id)+'">'+esc(t.label)+'</button>'; }
  var main = VZM_TABS.filter(function(t){ return VZM_ANALISIS.indexOf(t.id)<0; }).map(tab).join('');
  var dd = '<div class="fz-dd'+(inAn?' is-active':'')+'">'+
      '<button type="button" class="text-tab fz-dd-btn'+(inAn?' active':'')+'" data-fz-dd aria-haspopup="true" aria-expanded="false">Biblioteca '+iconSVG('chevronDown',13)+'</button>'+
      '<div class="fz-dd-menu" role="menu">'+VZM_ANALISIS.map(function(id){
        return '<button type="button" role="menuitem" class="fz-dd-item'+(view===id?' is-on':'')+'" data-diario-module-tab="'+id+'">'+esc(vzmTabLabel(id))+'</button>';
      }).join('')+'</div>'+
    '</div>';
  return '<div class="card icp-greeting-card">'+
    '<div class="row between" style="align-items:flex-start;gap:14px;">'+
      '<div><h1 class="icp-greeting-title">Hola, '+esc(profileDisplayName())+'</h1>'+
        '<p class="sub fz-where" style="margin:6px 0 0;">Estás en <b>Visualización</b>'+where+'</p></div>'+
      '<div class="row" style="gap:8px;align-items:center;flex:none;">'+
        '<button type="button" class="icp-head-cta-info icp-comunidad-btn" data-diario-module-tab="comunidad" aria-label="Comunidad" title="Comunidad">'+iconSVG('users',14)+'</button>'+
        '<span class="icp-streak-pill">'+iconSVG('flame',14)+'<span>'+tvDaysLabel(diarioStreakDays())+' de racha</span></span>'+
      '</div>'+
    '</div>'+
    '<div class="text-tabs val-tabs fz-tabs" style="padding:0;margin-top:18px;" role="tablist" aria-label="Visualización">'+main+dd+'</div>'+
  '</div>';
}
function vzmKpisHTML(R){
  var idx = vzmIndice(R.tecnicas);
  return '<div class="val-kpis fz-kpis">'+
    '<div><b>'+vzmStreak()+'</b><span>días seguidos</span></div>'+
    '<div><b>'+vzmMem().logs.length+'</b><span>registros</span></div>'+
    '<div><b>'+vzmMem().med.length+'</b><span>meditaciones</span></div>'+
    '<div><b>'+(idx ? fzNum(idx) : '—')+'</b><span>índice de visualización</span></div>'+
  '</div>';
}

/* ---- Inicio ---- */
var VZM_INICIO_CARDS = [
  {id:"descripcion", label:"Descripción", icon:"info", color:"#E6B8DD"},
  {id:"actividades", label:"Meditaciones", icon:"play", color:"#D69CCC"},
  {id:"registro", label:"Registro", icon:"target", color:"#C987BE"},
  {id:"hoy", label:"Tareas diarias", icon:"edit", color:"#B86AAE"},
  {id:"tecnicas", label:"Mis técnicas", icon:"sparkles", color:"#A85A9E"},
  {id:"resultados", label:"Resultados", icon:"trophy", color:"#C8566F"}
];
function vzmInicioHTML(){
  var R = vzmCompute(), todayLog = vzmMem().logs.find(function(l){ return l.date===fzToday(); });
  var cards = vzmInicioCardsHTML();
  var pend = vzmMem().reg.filter(function(r){ return vzmCompleta(r) && (r.estado||1)<3; });
  var next = !todayLog ? {t:'Tu registro de hoy', d:'En menos de un minuto: qué técnica practicaste, con qué claridad, si incluiste el obstáculo y qué hiciste después.', go:'hoy', b:'Registrar hoy'}
    : !vzmMem().reg.length ? {t:'Convierte una meta en un plan', d:'En «Registro», con el método WOOP: lo que visualizas, el obstáculo que hay dentro de ti y tu plan si-entonces.', go:'registro', b:'Ir a Registro'}
    : pend.length ? {t:'Visualiza tu plan en 1 minuto', d:'Practica «'+String(pend[0].q).slice(0, 80)+(String(pend[0].q).length>80 ? '…' : '')+'» con la visualización guiada.', go:'resultados', b:'Ver en Resultados'}
    : {t:'Registro de hoy completado', d:'Mira qué técnicas te funcionan mejor y cuánto te mueven a actuar.', go:'resultados', b:'Ver mis resultados'};
  return diarioInicioCarouselHTML(cards, "visualizacion")+
    '<div class="val-page fz-page"><section class="card fz-next">'+
      '<div class="fz-next-t"><h3>'+esc(next.t)+'</h3><p class="sub">'+esc(next.d)+'</p></div>'+
      '<button type="button" class="btn primary" data-diario-module-tab="'+next.go+'">'+esc(next.b)+'</button>'+
    '</section>'+
    '<section class="card">'+vzmKpisHTML(R)+'</section></div>';
}

/* ---- Descripción ---- */
function vzmDescripcionHTML(){
  function step(n, t, d, go){ return '<li class="fz-step"><span class="val-step-n">'+n+'</span><div><b>'+esc(t)+'</b><p class="sub">'+esc(d)+'</p><button type="button" class="fz-link" data-diario-module-tab="'+go+'">Ir a '+esc(t)+' '+iconSVG('chevronRight',13)+'</button></div></li>'; }
  function cls(c, t, d){ return '<div class="fz-res '+c+'"><b>'+esc(t)+'</b><p>'+esc(d)+'</p></div>'; }
  return '<section class="card val-hero">'+
      '<h2 class="val-hero-t">Visualizar para actuar, no para soñar</h2>'+
      '<p>Imaginar solo el final feliz se siente bien, pero hace que tu mente se relaje como si ya lo hubieras logrado. Lo que funciona es visualizar el camino, imaginar el obstáculo y preparar un plan para superarlo. Así lo hacen los deportistas de élite y así lo confirma la investigación.</p>'+
      '<div class="val-hero-stats"><div><b>10</b><span>técnicas</span></div><div><b>4</b><span>meditaciones</span></div><div><b>1 min</b><span>visualización guiada</span></div></div>'+
      '<button type="button" class="btn primary" data-diario-module-tab="actividades">'+iconSVG('play',14)+'<span>'+(vzmHasData() ? 'Seguir' : 'Empezar')+'</span></button>'+
    '</section>'+
    '<section class="card"><h3>Las 5 claves</h3><ul class="val-list">'+
      '<li><b>Con todos los sentidos</b> y en primera persona.</li>'+
      '<li><b>El camino</b>, no solo la meta.</li>'+
      '<li><b>Con el obstáculo</b> que hay dentro de ti.</li>'+
      '<li><b>Con un plan</b>: «si pasa esto, entonces haré esto otro».</li>'+
      '<li><b>Seguida de una acción</b>, aunque sea pequeña.</li>'+
    '</ul><div class="pp-legend">'+VZM_MSTEP.map(function(s, i){ return '<span><i style="background:'+s.col+'"></i>'+(i+1)+'. '+esc(s.n)+'</span>'; }).join('<span class="pp-arrow">→</span>')+'</div></section>'+
    '<div class="val-desc-grid">'+
      '<section class="card"><h3>Qué vas a hacer</h3><ol class="fz-steps">'+
        step(1, "Actividades", "Cuatro meditaciones guiadas: abre tu mente a las posibilidades, diseña tu vida, convierte tus deseos en planes y descubre tu capacidad de responder.", "actividades")+
        step(2, "Registro", "Convierte una meta en un plan con el método WOOP: lo que visualizas (y cuánto lo deseas y crees posible, de 0 a 10), el obstáculo y tu plan si-entonces.", "registro")+
        step(3, "Tareas diarias", "En menos de un minuto: qué técnica practicaste, con qué claridad, si incluiste los obstáculos y qué hiciste después.", "hoy")+
        step(4, "Mis técnicas", "Las 10 técnicas con su guion, para qué sirve cada una y lo bien que te funciona.", "tecnicas")+
        step(5, "Resultados", "Tus visualizaciones en tres columnas, la visualización guiada de 1 minuto y lo efectivo que es tu modo de visualizar.", "resultados")+
      '</ol></section>'+
      '<section class="card"><h3>Qué significan tus resultados</h3>'+
        cls("is-fort", "Te funciona", "La vives con claridad y te mueve a actuar.")+
        cls("is-eme", "En práctica", "A veces te ayuda; otras se queda en una imagen.")+
        cls("is-learn", "Por mejorar", "Aún no te mueve a actuar. Prueba a añadir el obstáculo y un paso pequeño.")+
        '<p class="sub" style="margin-top:10px;">Al principio verás muchas «hipótesis»: es normal. Con los días, los resultados se confirman.</p>'+
      '</section>'+
    '</div>'+
    '<section class="card"><h3>Las 10 técnicas</h3><div class="fz-doms">'+VZM_GRUPO_ORDER.map(function(k){ var g = VZM_GRUPOS[k]; return '<div class="fz-dom-card"><span class="fz-dot" style="background:'+g.col+'"></span><div><b>'+esc(g.n)+'</b><span>'+esc(VZM_TECNICAS.filter(function(t){ return t.g===k; }).map(function(t){ return t.n; }).join(", "))+'</span></div></div>'; }).join('')+'</div></section>'+
    '<section class="card"><h3>Ten en cuenta</h3><ul class="val-list is-muted">'+
      '<li>Visualizar no hace que las cosas lleguen solas: te prepara para conseguirlas.</li>'+
      '<li>Si no ves imágenes con claridad, no pasa nada: puedes visualizar con palabras, sensaciones o escribiendo.</li>'+
      '<li>Si una imagen te angustia, para, respira y vuelve a algo que sí depende de ti.</li>'+
      '<li>Tus respuestas son privadas: solo las ves tú.</li>'+
      '<li>Si tienes miedos intensos o imágenes difíciles que se repiten, habla con un profesional. Si en algún momento piensas en hacerte daño, llama al <b>024</b> (gratuito, 24 horas). En una emergencia, al <b>112</b>.</li>'+
    '</ul></section>';
}

/* ---- Actividades: vídeo + 4 meditaciones (versión guiada por fases si no hay vídeo) ---- */
function vzmMp(){ return state.vzmMp = state.vzmMp || {id:"m1", i:0, left:VZM_MED[0].fases[0].s, playing:false, fin:false}; }
function vzmYtId(u){ var m = String(u||"").match(/(?:youtu\.be\/|v=|embed\/)([\w-]{11})/); return m ? m[1] : null; }
function vzmVecesMed(id){ return vzmMem().med.filter(function(x){ return x.id===id; }).length; }
function vzmPlayerHTML(){
  var mp = vzmMp(), m = VZM_MD[mp.id];
  if(m.video){ var y = vzmYtId(m.video);
    return y ? '<div class="vzm-vbox"><iframe src="https://www.youtube.com/embed/'+esc(y)+'?rel=0" title="'+esc(m.n)+'" allow="autoplay; encrypted-media; picture-in-picture" allowfullscreen></iframe></div>'
             : '<div class="vzm-vbox"><video id="vzm-video" src="'+esc(m.video)+'" controls playsinline></video></div>'; }
  var tot = vzmMedTot(m), idx = VZM_MED.findIndex(function(x){ return x.id===mp.id; });
  if(mp.fin) return '<div class="vzm-vbox vzm-gv"><div class="vzm-gvin"><span class="vzm-gk">Meditación completada</span><div class="vzm-gtxt">Gracias por regalarte este momento.</div>'+
    '<div class="row" style="justify-content:center;gap:8px;"><button type="button" class="btn" data-vzm="medgo:'+mp.id+'">Repetir</button>'+(idx<VZM_MED.length-1 ? '<button type="button" class="btn vzm-ghost" data-vzm="medgo:'+VZM_MED[idx+1].id+'">Siguiente</button>' : '')+'</div></div></div>';
  var f = m.fases[mp.i], hecho = m.fases.slice(0, mp.i).reduce(function(t, x){ return t + x.s; }, 0) + (f.s - mp.left);
  return '<div class="vzm-vbox vzm-gv"><div class="vzm-gvin">'+
      '<span class="vzm-gk">'+(mp.i+1)+' de '+m.fases.length+' · '+esc(f.t)+'</span>'+
      '<div class="vzm-gtxt">'+esc(mp.playing || hecho>0 ? f.txt : m.n)+'</div>'+
      (!mp.playing && hecho===0 ? '<p class="vzm-gsub">Busca un lugar tranquilo. Pulsa reproducir cuando estés listo.</p>' : '')+'</div>'+
    '<div class="vzm-vctl"><button type="button" class="vzm-vplay" data-vzm="'+(mp.playing ? 'pausa:0' : 'play:0')+'" aria-label="'+(mp.playing ? 'Pausar' : 'Reproducir')+'">'+(mp.playing ? '❚❚' : '▶')+'</button>'+
      '<button type="button" class="vzm-vbar" data-vzm="fase:0" aria-label="Saltar a la siguiente fase"><i style="width:'+(hecho/tot*100)+'%"></i></button><span class="vzm-vtime">'+vzmMmss(hecho)+' / '+vzmMmss(tot)+'</span></div></div>';
}
function vzmActividadesHTML(){
  var mp = vzmMp(), m = VZM_MD[mp.id], mem = vzmMem();
  var h = '<section class="card vzm-player"><div id="vzm-player">'+vzmPlayerHTML()+'</div>'+
    '<h3 style="margin:12px 2px 2px;">'+esc(m.n)+'</h3><p class="sub" style="margin:0 2px;">'+esc(m.desc)+' · '+vzmMmss(vzmMedTot(m))+' min</p></section>'+
    '<div class="fz-dom"><span class="fz-dot" style="background:#6a5a9e"></span>Meditaciones</div>';
  VZM_MED.forEach(function(x, n){ var on = x.id===mp.id, v = vzmVecesMed(x.id);
    h += '<button type="button" class="card vzm-medc'+(on?' is-on':'')+'" data-vzm="medgo:'+x.id+'">'+
      '<span class="vzm-mnum">'+(on && mp.playing ? '▶' : n+1)+'</span>'+
      '<span class="vzm-medt"><b>'+esc(x.n)+'</b><span class="sub">'+esc(x.desc)+'</span>'+
      '<span class="fz-tags"><span class="fz-tag is-conf">⏱ '+vzmMmss(vzmMedTot(x))+' min</span>'+(x.video ? '<span class="fz-tag is-fort">Vídeo</span>' : '<span class="fz-tag is-conf">Guiada</span>')+(v ? '<span class="fz-tag is-fort">✓ '+v+' '+(v===1 ? 'vez' : 'veces')+'</span>' : '')+'</span></span></button>';
  });
  if(mem.med.length) h += '<p class="sub" style="text-align:center;">Has completado '+mem.med.length+' '+(mem.med.length===1 ? 'meditación' : 'meditaciones')+'. Última: '+ppFdt(mem.med[mem.med.length-1].f)+'.</p>';
  return h;
}
function vzmPintarPlayer(){ var el = document.getElementById('vzm-player'); if(el){ el.innerHTML = vzmPlayerHTML(); vzmBind(el); } }
function vzmPausar(){ var mp = vzmMp(); mp.playing = false; clearInterval(state.vzmMpTm); state.vzmMpTm = null; }
function vzmReproducir(){
  var mp = vzmMp(); if(mp.fin) return; mp.playing = true; clearInterval(state.vzmMpTm);
  state.vzmMpTm = setInterval(vzmTickMed, 1000);
}
function vzmTickMed(){
  if(!document.getElementById('vzm-player')){ vzmPausar(); return; }   /* el usuario salió de Actividades */
  var mp = vzmMp(), m = VZM_MD[mp.id]; mp.left--;
  if(mp.left<=0){ mp.i++; if(mp.i>=m.fases.length){ vzmCompletarMed(); return; } mp.left = m.fases[mp.i].s; }
  vzmPintarPlayer();
}
function vzmCompletarMed(){
  var mp = vzmMp(); vzmPausar(); mp.fin = true;
  vzmMem().med.push({id:mp.id, f:ppNowISO()}); vzmPersist(); tvToast("Meditación completada", "ok");
  if(document.getElementById('vzm-player')) vzmRerender();
}
function vzmElegirMed(id){
  vzmPausar(); state.vzmMp = {id:id, i:0, left:VZM_MD[id].fases[0].s, playing:false, fin:false};
  if(!VZM_MD[id].video) vzmReproducir();
  renderVisualizacion(); window.scrollTo(0, 0);
}

/* ---- Registro (WOOP) ---- */
function vzmEscala10HTML(sel, k, lo, hi){
  var b = '';
  for(var n=0; n<=10; n++) b += '<button type="button" class="abm-s10-b'+(sel===n?' is-on':'')+'" style="'+(sel===n?'background:'+vzmIntCol(n)+';border-color:transparent;':'')+'" data-vzm="'+k+':'+n+'" aria-pressed="'+(sel===n)+'">'+n+'</button>';
  return '<div class="abm-s10">'+b+'</div><div class="abm-s10l"><span>0 · '+esc(lo)+'</span><span>10 · '+esc(hi)+'</span></div>';
}
function vzmRegistroHTML(){
  var U = vzmUi(), M = vzmMem().reg;
  if(!U.ed) U.ed = {id:null, step:0, modo:"nuevo"};
  var ed = U.ed, x = ed.id ? vzmFind(ed.id) : null;
  if(ed.id && !x){ U.ed = ed = {id:null, step:0, modo:"nuevo"}; }
  var st = VZM_MSTEP[ed.step];
  var h = '<section class="card"><h3>Tu registro de visualizaciones</h3><p class="sub">Imaginar solo el final feliz quita energía. Lo que funciona es el método <b>WOOP</b>: ver con detalle lo que quieres, imaginar el <b>obstáculo</b> que hay dentro de ti y preparar un <b>plan si-entonces</b> para superarlo. Tres pasos, en orden.</p>'+
    '<div class="pp-legend">'+VZM_MSTEP.map(function(s, i){ return '<span><i style="background:'+s.col+'"></i>'+(i+1)+'. '+esc(s.n)+'</span>'; }).join('<span class="pp-arrow">→</span>')+'</div></section>';
  h += '<section class="card pp-wz" style="border-top:4px solid '+st.col+'">'+
    '<div class="pp-steps">'+VZM_MSTEP.map(function(s, i){
      var hecho = x && x[s.k], act = i===ed.step, ok = vzmPasoListo(x, i);
      return '<span class="pp-step'+(act?' is-act':hecho?' is-done':'')+'" style="'+(act?'background:'+s.col+';':'')+'">'+(hecho && !act ? '✓ ' : ok ? '' : '🔒 ')+(i+1)+'. '+esc(s.n)+'</span>';
    }).join('')+'</div>'+
    '<span class="fz-stepk" style="color:'+st.col+'">'+(!ed.id ? 'Nueva visualización · ' : '')+'Paso '+(ed.step+1)+' de 3 · '+esc(st.n)+(ed.modo==="editar" ? ' · editando' : '')+'</span>'+
    '<h3>'+esc(st.q)+'</h3><p class="sub">'+esc(st.d)+'</p>';
  if(ed.step>=1) h += '<div class="fz-res" style="border-left-color:'+VZM_COL.q+'"><div class="fz-lbl" style="margin-top:0">Lo que visualizo · deseo '+x.des+'/10 · confianza '+x.conf+'/10</div><p>'+esc(x.q)+'</p></div>';
  if(ed.step>=2) h += '<div class="fz-res" style="border-left-color:'+VZM_COL.c+';margin-top:8px"><div class="fz-lbl" style="margin-top:0">El obstáculo</div><p>'+esc(x.c)+'</p></div>';
  var val = ed.draft!=null ? ed.draft : (x ? x[st.k] : "");
  h += '<textarea class="fz-input pp-ta" id="vzm-wz" rows="3" placeholder="'+esc(st.hint)+'">'+esc(val||"")+'</textarea>';
  if(ed.step===0){
    var de = ed.des!==undefined ? ed.des : (x ? x.des : null), co = ed.conf!==undefined ? ed.conf : (x ? x.conf : null);
    h += '<p class="fz-q">¿Cuánto lo deseas, de 0 a 10?</p>'+vzmEscala10HTML(de, "des", "Nada", "Muchísimo")+
      '<p class="fz-q">¿Cuánto crees que puedes lograrlo, de 0 a 10?</p>'+vzmEscala10HTML(co, "conf", "Nada", "Totalmente")+
      (co!=null && co<=VZM_P.CONF_BAJA ? '<p class="em-msg">Tu confianza es baja. Prueba a visualizar un paso más pequeño de esta meta: así el plan te comprometerá más.</p>' : '');
  }
  h += '<div class="row" style="gap:8px;margin-top:14px;flex-wrap:wrap;"><button type="button" class="btn primary" style="background:'+st.col+';border-color:'+st.col+'" data-vzm="paso:0">'+esc(ed.modo==="editar" ? "Guardar cambios" : st.next)+'</button>'+
    (ed.id ? '<button type="button" class="btn" data-vzm="edclose:0">'+(ed.modo==="editar" ? 'Cancelar' : 'Terminar más tarde')+'</button>' : '')+'</div>';
  if(ed.modo==="nuevo" && ed.step===2) h += '<p class="sub" style="margin-top:8px;">Este paso se habilita solo cuando has imaginado el obstáculo.</p>';
  h += '</section>';
  if(M.length) h += '<p class="sub" style="text-align:center;">Tus visualizaciones guardadas están en <button type="button" class="fz-link" data-diario-module-tab="resultados">Biblioteca › Resultados</button>.</p>';
  return h;
}

/* ---- Hoy ---- */
function vzmHoyHTML(){
  var mem = vzmMem(), ck = vzmCk(), hoy = fzToday(), todayLog = mem.logs.find(function(l){ return l.date===hoy; });
  var h = '<section class="card">'+vzmKpisHTML(vzmCompute())+'</section>';
  var pend = mem.reg.filter(function(r){ return vzmCompleta(r) && (r.estado||1)<3; });
  if(pend.length) h += '<section class="card vzm-guided"><span class="fz-stepk" style="color:#6a5a9e">Visualización guiada · 1 minuto</span><p class="sub">Practica tu plan: <b>'+esc(pend[0].q)+'</b></p><button type="button" class="btn primary vzm-violet" data-vzm="guiar:'+pend[0].id+'">'+iconSVG('play',14)+'<span>Visualizar ahora</span></button></section>';
  if(todayLog && !ck.editing){
    var manual = todayLog.items.filter(function(i){ return !i.guiada; });
    return h + '<section class="card val-empty fz-done">'+iconSVG('check',30)+'<h3>Registro de hoy completado</h3>'+
      '<p class="sub">Hoy practicaste: '+esc(todayLog.items.map(function(i){ return VZM_TE[i.id] ? emLow(VZM_TE[i.id].n) : i.id; }).filter(function(v, i, a){ return a.indexOf(v)===i; }).join(" y "))+'.</p>'+
      '<div class="row" style="gap:8px;justify-content:center;flex-wrap:wrap;"><button type="button" class="btn primary" data-diario-module-tab="resultados">Ver mis resultados</button>'+(manual.length ? '<button type="button" class="btn" data-vzm="edit:0">Editar</button>' : '<button type="button" class="btn" data-vzm="edit:0">Añadir una técnica</button>')+'</div>'+
      '<p class="sub" style="margin-top:12px;">¿Tienes una meta en mente? Conviértela en un plan en <button type="button" class="fz-link" data-diario-module-tab="registro">Registro</button>.</p></section>';
  }
  function chip(t){ var on = ck.sel.indexOf(t.id)>=0; return '<button type="button" class="val-fchip fz-chip'+(on?' is-on':'')+'" data-vzm="tog:'+t.id+'"'+(!on && ck.sel.length>=2?' disabled':'')+' aria-pressed="'+on+'"><span class="fz-dot" style="background:'+VZM_GRUPOS[t.g].col+'"></span>'+esc(t.n)+'</button>'; }
  h += '<section class="card"><span class="fz-stepk">Paso 1 de 2 · 10 segundos</span><h3>¿Qué visualizaste hoy?</h3><p class="sub">Elige una o dos técnicas. Si aún no has visualizado, elige una y practícala ahora con su guion.</p>';
  if(ck.all) h += VZM_GRUPO_ORDER.map(function(k){ var g = VZM_GRUPOS[k]; return '<div class="fz-dom"><span class="fz-dot" style="background:'+g.col+'"></span>'+esc(g.n)+'</div><div class="fz-chips">'+VZM_TECNICAS.filter(function(t){ return t.g===k; }).map(chip).join('')+'</div>'; }).join('')+'<button type="button" class="fz-link" data-vzm="all:0">Ver solo mis habituales</button>';
  else { var top = vzmHabituales(), extra = ck.sel.filter(function(id){ return top.indexOf(id)<0; });
    h += '<div class="fz-dom">Tus habituales</div><div class="fz-chips">'+top.concat(extra).map(function(id){ return chip(VZM_TE[id]); }).join('')+'</div><button type="button" class="fz-link" data-vzm="all:1">Ver todas (10)</button>'; }
  h += '</section>';
  if(ck.sel.length){
    h += '<section class="card"><span class="fz-stepk">Paso 2 de 2 · 40 segundos</span><h3>¿Cómo fue?</h3>';
    ck.sel.forEach(function(id){
      var t = VZM_TE[id], d = ck.d[id] || (ck.d[id] = {t:""});
      h += '<div class="fz-rate"><h4>'+esc(t.n)+'</h4><p class="em-msg"><b>Cómo hacerla ('+t.min+' min):</b> '+esc(t.como)+'</p>'+
        '<input type="text" class="fz-input" data-vzm-t="'+id+'" maxlength="200" placeholder="Qué visualizaste, en una frase (opcional)" value="'+esc(d.t||"")+'">'+
        '<p class="fz-q">¿Con qué claridad lo viste?</p><div class="fz-scale">'+VZM_VIV.map(function(l, i){ return '<button type="button" class="fz-sc'+(d.viv===i+1?' is-on':'')+'" data-vzm="viv:'+id+':'+(i+1)+'" aria-pressed="'+(d.viv===i+1)+'"><b>'+(i+1)+'</b><span>'+esc(l)+'</span></button>'; }).join('')+'</div>'+
        (t.obst ? '<p class="fz-q">¿Incluiste los obstáculos?</p><div class="fz-pair">'+["No","Sí"].map(function(l, i){ return '<button type="button" class="fz-pair-b'+(d.obs===i?' is-on':'')+'" data-vzm="obs:'+id+':'+i+'">'+l+'</button>'; }).join('')+'</div>'+
          (d.obs===0 ? '<p class="em-msg">Imaginar solo el final feliz quita energía. La próxima vez, añade el obstáculo y cómo lo superarías.</p>' : '') : '')+
        '<p class="fz-q">¿Qué hiciste después?</p><div class="fz-pair">'+VZM_ACTUO.map(function(a){ return '<button type="button" class="fz-pair-b'+(d.act===a.v?' is-on':'')+'" data-vzm="act:'+id+':'+a.v+'">'+esc(a.n)+'</button>'; }).join('')+'</div></div>';
    });
    h += '</section>';
    var ok = ck.sel.every(function(id){ var d = ck.d[id]; return d && d.viv && d.act && (!VZM_TE[id].obst || d.obs!==undefined); });
    h += '<div class="fz-savebar"><button type="button" class="btn primary" data-vzm="save:0"'+(ok?'':' disabled')+'>'+iconSVG('check',15)+'<span>Guardar registro de hoy</span></button>'+(ok?'':'<span class="sub">Responde las preguntas de cada técnica.</span>')+'</div>';
  }
  return h;
}

/* ---- Mis técnicas ---- */
function vzmTecnicasHTML(){
  var R = vzmCompute(), U = vzmUi(), T = {}; R.tecnicas.forEach(function(t){ T[t.id] = t; });
  var usadas = R.tecnicas.filter(function(t){ return t.ev>=1; }), mejor = usadas.slice().sort(function(a, b){ return b.C-a.C; })[0];
  var h = '<section class="card"><h3>Tus 10 técnicas</h3><p class="sub">Cada técnica sirve para algo distinto. La nota de 1 a 10 mide lo bien que te funciona: con qué claridad la vives y cuánto te mueve a actuar. Sin datos, todas parten de 5,5.</p>'+
    '<div class="vzm-tsum">'+VZM_GRUPO_ORDER.map(function(k){ var g = VZM_GRUPOS[k], L = R.tecnicas.filter(function(t){ return t.g===k; }), u = L.filter(function(t){ return t.ev>=1; }), m = u.length ? u.reduce(function(s, t){ return s + t.C; }, 0)/u.length : null;
      return '<div class="vzm-tsumc" style="border-top-color:'+g.col+'"><b>'+(m ? fzNum(m) : '–')+'</b><span>'+esc(g.n)+'</span><small>'+u.length+' de '+L.length+' usadas</small></div>'; }).join('')+'</div>'+
    (mejor ? '<p class="sub" style="margin-top:10px;">La que mejor te funciona: <b>'+esc(mejor.n)+'</b> ('+fzNum(mejor.C)+').</p>' : '')+'</section>';
  VZM_GRUPO_ORDER.forEach(function(k){
    var g = VZM_GRUPOS[k];
    h += '<section class="card"><div class="fz-dom" style="margin-top:0"><span class="fz-dot" style="background:'+g.col+'"></span>'+esc(g.n)+'</div><div class="fz-cap-grid">';
    VZM_TECNICAS.filter(function(t){ return t.g===k; }).forEach(function(t0){
      var t = T[t0.id], open = !!U.tecOpen[t.id];
      h += '<div class="fz-cap" style="border-left:4px solid '+g.col+'">'+
        '<div class="fz-cap-h"><b>'+esc(t.n)+'</b><span class="fz-score'+(t.ev?'':' is-muted')+'">'+fzNum(t.C)+'</span></div>'+
        '<p class="sub">'+esc(t.para)+'</p>'+
        '<div class="fz-bars"><span>Te funciona</span><div class="fz-bar"><i style="width:'+(t.C*10)+'%;background:'+g.col+'"></i></div></div>'+
        '<div class="fz-tags"><span class="fz-tag is-conf">⏱ '+t.min+' min</span>'+(t.obst ? '<span class="fz-tag is-dorm">Incluye el obstáculo</span>' : '')+'<span class="fz-tag '+VZM_CLS[t.cls][1]+'">'+VZM_CLS[t.cls][0]+'</span>'+(t.f30 ? '<span class="fz-tag is-conf">'+t.f30+' '+(t.f30===1?'vez':'veces')+' este mes</span>' : '')+'</div>'+
        (open ? '<div class="vzm-tbody"><div class="fz-lbl">Cómo hacerla</div><ol class="vzm-tsteps">'+(t.pasos||[t.como]).map(function(p){ return '<li>'+esc(p)+'</li>'; }).join('')+'</ol><p class="em-msg"><b>Por qué funciona:</b> '+esc(t.evid)+'</p></div>' : '')+
        '<div class="row between" style="gap:8px;margin-top:10px;flex-wrap:wrap;"><button type="button" class="fz-link" data-vzm="ttec:'+t.id+'">'+(open ? 'Ocultar' : 'Ver cómo hacerla')+'</button>'+
          (t.id==="woop" ? '<button type="button" class="btn" data-diario-module-tab="registro">Crear un WOOP</button>' : '<button type="button" class="btn" data-vzm="practicar:'+t.id+'">Practicar y registrar</button>')+'</div>'+
      '</div>';
    });
    h += '</div></section>';
  });
  return h;
}

/* ---- Resultados ---- */
function vzmHistHTML(x){
  return '<div class="pp-hist">'+x.log.slice().sort(function(p, q){ return p.f<q.f ? 1 : -1; }).map(function(l){
    var t = esc(VZM_CAMPO[l.campo]||l.campo)+': '+esc(VZM_TIPO[l.tipo]||l.tipo);
    if(l.campo==="des" || l.campo==="conf") t += l.antes==null ? ' «'+l.despues+'/10»' : ' ('+l.antes+'/10 → '+l.despues+'/10)';
    else if(l.campo==="estado") t += ' ('+esc(VZM_EST_LBL[l.antes-1]||"–")+' → '+esc(VZM_EST_LBL[l.despues-1]||"")+')';
    else if(l.tipo==="editado") t += '<br><span class="sub">Antes: «'+esc(ppCorto(l.antes))+'»<br>Ahora: «'+esc(ppCorto(l.despues))+'»</span>';
    else if(l.despues) t += ' «'+esc(ppCorto(l.despues))+'»';
    return '<div class="pp-hist-i"><b>'+ppFdt(l.f)+'</b> · '+t+'</div>';
  }).join('')+'</div>';
}
function vzmColsHTML(){
  var U = vzmUi(), mem = vzmMem();
  var M = mem.reg.slice().sort(function(p, q){ return (p.id===U.recien ? -1 : q.id===U.recien ? 1 : 0) || (((p.estado||1)===3)-((q.estado||1)===3)) || (vzmUltimo(q)<vzmUltimo(p) ? -1 : 1); });
  var h = '<section class="card"><h3>Tus visualizaciones en tres columnas</h3><p class="sub">Lo que visualizas, el obstáculo y tu plan para superarlo.</p>';
  if(!M.length) return h+'<p class="sub">Aún no has registrado ninguna visualización.</p><button type="button" class="fz-link" data-diario-module-tab="registro">Ir a Registro '+iconSVG('chevronRight',13)+'</button></section>';
  h += '<div class="pp-cols pp-colhead">'+VZM_MSTEP.map(function(s){ return '<div class="pp-colh" style="background:'+s.col+'">'+esc(s.n)+'</div>'; }).join('')+'</div>';
  M.forEach(function(x){
    var nuevo = x.id===U.recien, est = x.estado||1, ng = mem.logs.reduce(function(t, l){ return t + (l.items||[]).filter(function(i){ return i.guiada===x.id; }).length; }, 0);
    h += '<div class="pp-exp'+(nuevo?' is-new':'')+'" id="vzm-row-'+x.id+'"><div class="pp-cols">'+VZM_MSTEP.map(function(s, i){
      var cambios = x.log.filter(function(l){ return l.campo===s.k; }).sort(function(a, b){ return a.f<b.f ? -1 : 1; }), ult = cambios[cambios.length-1];
      if(U.colEd && U.colEd.id===x.id && U.colEd.k===s.k){
        var sel = '';
        if(i===0) ["des","conf"].forEach(function(f){ sel += '<label class="fz-q" for="vzm-c'+f+'-'+x.id+'" style="margin:6px 0 2px;">'+(f==="des" ? 'Deseo' : 'Confianza')+' (0-10)</label><select class="fz-input" id="vzm-c'+f+'-'+x.id+'">'; for(var n=0; n<=10; n++) sel += '<option value="'+n+'"'+(x[f]===n?' selected':'')+'>'+n+'</option>'; sel += '</select>'; });
        return '<div class="pp-colc is-edit" style="border-top-color:'+s.col+'"><span class="pp-colk" style="color:'+s.col+'">'+esc(s.n)+'</span><textarea class="fz-input pp-ta" id="vzm-ce-'+x.id+'-'+s.k+'" rows="4">'+esc(x[s.k]||"")+'</textarea>'+sel+
          '<button type="button" class="btn primary" style="background:'+s.col+';border-color:'+s.col+'" data-vzm="cellsave:'+x.id+':'+s.k+'">Guardar</button><button type="button" class="fz-link" data-vzm="cellcancel:0">Cancelar</button></div>';
      }
      if(!x[s.k]){ var ok = vzmPasoListo(x, i); return '<div class="pp-colc is-empty"><span class="pp-colk">'+esc(s.n)+'</span>'+(ok ? 'Pendiente<br><button type="button" class="fz-link" data-vzm="celled:'+x.id+':'+s.k+'">Definir</button>' : '🔒 Se habilita al definir el obstáculo')+'</div>'; }
      return '<div class="pp-colc" style="border-top-color:'+s.col+'"><span class="pp-colk" style="color:'+s.col+'">'+esc(s.n)+'</span><p>'+esc(x[s.k])+'</p>'+
        (i===0 ? '<div class="fz-tags"><span class="fz-tag" style="background:'+vzmIntCol(x.des)+';color:#fff;">Deseo '+x.des+'/10</span><span class="fz-tag" style="background:'+vzmIntCol(x.conf)+';color:#fff;">Confianza '+x.conf+'/10</span></div>' : '')+
        (i===2 ? '<div class="fz-tags"><span class="fz-tag '+(est===3 ? 'is-fort' : est===2 ? 'is-eme' : 'is-des')+'">'+VZM_EST_LBL[est-1]+'</span>'+(ng ? '<span class="fz-tag is-conf">'+ng+' '+(ng===1 ? 'guiada' : 'guiadas')+'</span>' : '')+'</div>' : '')+
        '<p class="pp-cmeta">'+(cambios.length>1 ? (cambios.length-1)+' '+(cambios.length===2 ? 'cambio' : 'cambios')+' · último '+ppFdt(ult.f) : ult ? 'Definido el '+ppFdt(ult.f) : '')+'</p>'+
        '<button type="button" class="fz-link" data-vzm="celled:'+x.id+':'+s.k+'">Editar</button></div>';
    }).join('')+'</div>'+
    (nuevo ? '<p class="pp-new">'+iconSVG('check',13)+' Acabas de completar esta visualización. Practícala ahora en un minuto.</p>' : '')+
    (vzmCompleta(x) ? '<button type="button" class="btn primary vzm-violet vzm-guiar" data-vzm="guiar:'+x.id+'">'+iconSVG('play',14)+'<span>Visualizar ahora · 1 minuto</span></button>'+
      '<div class="fz-pair is-3 pp-est">'+VZM_EST_LBL.map(function(l, j){ return '<button type="button" class="fz-pair-b'+(est===j+1?' is-on':'')+'" data-vzm="est:'+x.id+':'+(j+1)+'">'+esc(l)+'</button>'; }).join('')+'</div>' : '')+
    '<div class="pp-links">'+
      '<button type="button" class="fz-link" data-vzm="thist:'+x.id+'">'+(U.histOpen[x.id] ? 'Ocultar' : 'Ver')+' historial ('+x.log.length+')</button>'+
      '<button type="button" class="fz-link is-danger" data-vzm="delreg:'+x.id+'">'+(U.delPend===x.id ? '¿Seguro? Pulsa otra vez' : 'Eliminar')+'</button>'+
    '</div>'+
    (U.histOpen[x.id] ? vzmHistHTML(x) : '')+
    '</div>';
  });
  var inc = M.filter(function(x){ return !vzmCompleta(x); }).length;
  return h+(inc ? '<p class="sub" style="margin-top:8px;">'+(inc===1 ? 'Una visualización está' : inc+' visualizaciones están')+' sin completar.</p>' : '')+'<button type="button" class="fz-link" data-diario-module-tab="registro">Ir a Registro '+iconSVG('chevronRight',13)+'</button></section>';
}
function vzmResultadosHTML(){
  var mem = vzmMem(), R = vzmCompute(), con = R.tecnicas.filter(function(t){ return t.ev>=1; }), hoy = fzToday();
  var h = '';
  var nada = mem.logs.filter(function(l){ return fzDaysAgo(l.date, hoy)<14; }).reduce(function(t, l){ return t + (l.items||[]).filter(function(i){ return i.viv===1; }).length; }, 0);
  if(nada>=5) h += '<section class="card em-support"><h3>¿Te cuesta ver imágenes?</h3><p>Has marcado varias veces «Nada claro». Es más común de lo que parece: algunas personas apenas forman imágenes mentales, y no pasa nada. Visualizar también funciona con <b>palabras</b> (descríbetelo por dentro), con <b>sensaciones</b> (qué sentirías en el cuerpo) o <b>escribiéndolo</b>. Lo importante es el obstáculo, el plan y la acción.</p></section>';
  h += vzmColsHTML();
  if(!con.length) return h+'<section class="card val-empty">'+iconSVG('sparkles',30)+'<h3>Faltan registros</h3><p class="sub">Para ver el resto de resultados haz algún registro en «Tareas diarias» o completa una visualización en «Registro».</p><div class="row" style="justify-content:center;"><button type="button" class="btn primary" data-diario-module-tab="hoy">Registrar hoy</button></div></section>';
  var idx = vzmIndice(R.tecnicas);
  h += '<section class="card fz-resil"><div class="row between" style="align-items:baseline;gap:12px;"><h3>Índice de visualización efectiva</h3><span class="fz-big">'+fzNum(idx)+'</span></div>'+
    '<div class="fz-bar is-lg"><i style="width:'+(idx*10)+'%"></i></div><p class="sub">Lo bien que visualizas para actuar: con claridad, con obstáculos y pasando a la acción.</p></section>';
  if(R.r30){
    if(R.conObst!=null){ var p = R.conObst;
      h += '<section class="card"><h3>Con obstáculo o fantasía</h3><p class="sub">Cuando visualizas un resultado, incluyes el obstáculo el <b>'+Math.round(p*100)+' %</b> de las veces.</p>'+
        '<div class="em-meter"><i style="width:'+(p*100)+'%;background:var(--accent)"></i><i style="flex:1;background:var(--warn, #b5652a)"></i></div>'+
        (p<VZM_P.AVISO_OBST ? '<div class="fz-res is-dorm"><div class="fz-res-top"><b>Cuidado con la fantasía positiva</b></div><p>Imaginar solo el final feliz hace que la mente se relaje como si ya lo hubieras logrado y te quita energía para conseguirlo. Añade siempre el obstáculo y cómo lo superarías, o usa el Registro WOOP.</p></div>' : '<p class="sub">Bien: incluir el obstáculo convierte la visualización en preparación.</p>')+'</section>'; }
    h += '<section class="card"><h3>Claridad y acción</h3>'+
      '<div class="abm-big2">'+fzNum(R.viv)+' <span>de 5 de claridad media</span></div>'+
      '<div class="abm-big2">'+Math.round(R.accion*100)+' % <span>de tus visualizaciones te llevaron a dar un paso</span></div>'+
      '<p class="sub">'+(R.accion>=.5 ? 'Tus visualizaciones se convierten en acción. Así es como funcionan.' : 'Una visualización vale lo que te mueve a hacer. Al terminar, decide un paso pequeño para hoy.')+'</p></section>';
  }
  var baja = mem.reg.filter(function(r){ return vzmCompleta(r) && (r.estado||1)<3 && r.conf!=null && r.conf<=VZM_P.CONF_BAJA; });
  if(baja.length) h += '<section class="card"><h3>Confianza baja</h3><p class="sub">Cuando crees poco que puedes lograrlo, es mejor visualizar un paso más pequeño de la meta.</p><div class="fz-res-list">'+baja.map(function(r){
      return '<div class="fz-res is-learn"><div class="fz-res-top"><b>'+esc(r.q)+'</b><span>'+r.conf+'/10</span></div><p>¿Cuál es el primer paso de esta meta en el que confías al menos un 7? Visualiza ese paso.</p><button type="button" class="fz-link" data-vzm="celled:'+r.id+':q">Editar esta visualización</button></div>'; }).join('')+'</div></section>';
  var bien = con.filter(function(t){ return t.cls==="bien"; }).sort(function(a, b){ return b.C-a.C; }).slice(0, 4);
  if(bien.length) h += '<section class="card"><h3>Técnicas que mejor te funcionan</h3><div class="fz-res-list">'+bien.map(function(t){ return '<div class="fz-res is-fort"><div class="fz-res-top"><b>'+esc(t.n)+'</b><span>'+fzNum(t.C)+'</span></div><p>'+esc(t.para)+'</p></div>'; }).join('')+'</div></section>';
  var probar = R.tecnicas.filter(function(t){ return t.ev<1; }).slice(0, 3);
  if(probar.length) h += '<section class="card"><h3>Técnicas por probar</h3><p class="sub">Tener varias técnicas te da una para cada momento.</p><div class="fz-res-list">'+probar.map(function(t){ return '<div class="fz-res is-dorm"><div class="fz-res-top"><b>'+esc(t.n)+'</b><span class="sub">'+t.min+' min</span></div><p>'+esc(t.como)+'</p><button type="button" class="fz-link" data-vzm="practicar:'+t.id+'">Practicar y registrar</button></div>'; }).join('')+'</div></section>';
  return h;
}

/* ---- Visualización guiada de 1 minuto (capa a pantalla completa) ---- */
function vzmGuiar(id){
  var x = vzmFind(id); if(!x || !vzmCompleta(x)) return;
  vzmPausar();
  state.vzmGd = {id:id, i:0, left:10, fin:false, fases:[
    {t:"Respira", s:10, txt:"Cierra los ojos si puedes. Respira hondo tres veces, despacio."},
    {t:"Tu deseo", s:20, txt:x.q, ayuda:"Imagina que ya está pasando. ¿Qué ves? ¿Qué oyes? ¿Qué sientes en el cuerpo?"},
    {t:"El obstáculo", s:15, txt:x.c, ayuda:"Imagina el momento exacto en que aparece. Míralo de frente."},
    {t:"Tu plan", s:20, txt:x.d, ayuda:"Ahora imagínate haciéndolo, paso a paso, en ese mismo momento."}
  ]};
  var el = document.getElementById('vzm-guia');
  if(!el){ el = document.createElement('div'); el.id = 'vzm-guia'; el.setAttribute('role', 'dialog'); el.setAttribute('aria-modal', 'true'); el.setAttribute('aria-label', 'Visualización guiada'); el.innerHTML = '<div class="vzm-gbox"></div>'; document.body.appendChild(el);
    el.addEventListener('click', function(ev){ var b = ev.target.closest('[data-vzg]'); if(!b) return; var p = b.getAttribute('data-vzg').split(':');
      if(p[0]==="sig") vzmGuiaSaltar(); else if(p[0]==="salir") vzmCerrarGuia(); else if(p[0]==="fin") vzmFinGuia(+p[1]); }); }
  vzmPintarGuia(); clearInterval(state.vzmGdTm); state.vzmGdTm = setInterval(vzmGuiaTick, 1000);
}
function vzmGuiaTick(){ var gd = state.vzmGd; if(!gd || gd.fin) return; gd.left--; if(gd.left<=0){ gd.i++; if(gd.i>=gd.fases.length){ gd.fin = true; clearInterval(state.vzmGdTm); } else gd.left = gd.fases[gd.i].s; } vzmPintarGuia(); }
function vzmGuiaSaltar(){ var gd = state.vzmGd; if(!gd) return; gd.i++; if(gd.i>=gd.fases.length){ gd.fin = true; clearInterval(state.vzmGdTm); } else gd.left = gd.fases[gd.i].s; vzmPintarGuia(); }
function vzmCerrarGuia(){ clearInterval(state.vzmGdTm); state.vzmGd = null; var el = document.getElementById('vzm-guia'); if(el) el.classList.remove('show'); document.body.classList.remove('vzm-lock'); }
function vzmPintarGuia(){
  var el = document.getElementById('vzm-guia'), gd = state.vzmGd; if(!el) return;
  if(!gd){ el.classList.remove('show'); return; }
  el.classList.add('show'); document.body.classList.add('vzm-lock');
  var box = el.querySelector('.vzm-gbox');
  if(gd.fin){ box.innerHTML = '<span class="vzm-gk">Visualización completada</span><h2>¿Con qué claridad lo has visto?</h2>'+
      '<div class="fz-scale vzm-gscale">'+VZM_VIV.map(function(l, i){ return '<button type="button" class="fz-sc" data-vzg="fin:'+(i+1)+'"><b>'+(i+1)+'</b><span>'+esc(l)+'</span></button>'; }).join('')+'</div>'+
      '<p class="vzm-gsub">Si te cuesta ver imágenes, no pasa nada: pensarlo con palabras o sensaciones también funciona.</p>'+
      '<button type="button" class="fz-link vzm-glink" data-vzg="salir:0">Cerrar sin guardar</button>'; return; }
  var f = gd.fases[gd.i], tot = gd.fases.reduce(function(t, x){ return t + x.s; }, 0), hecho = gd.fases.slice(0, gd.i).reduce(function(t, x){ return t + x.s; }, 0) + (f.s - gd.left);
  box.innerHTML = '<div class="vzm-gbar"><i style="width:'+(hecho/tot*100)+'%"></i></div>'+
    '<span class="vzm-gk">'+(gd.i+1)+' de '+gd.fases.length+' · '+esc(f.t)+'</span>'+
    '<div class="vzm-gnum" aria-live="off">'+gd.left+'</div>'+
    '<p class="vzm-gtxt">'+esc(f.txt)+'</p>'+(f.ayuda ? '<p class="vzm-gsub">'+esc(f.ayuda)+'</p>' : '')+
    '<div class="row" style="justify-content:center;gap:10px;margin-top:14px;"><button type="button" class="btn vzm-ghost" data-vzg="sig:0">Siguiente</button><button type="button" class="fz-link vzm-glink" data-vzg="salir:0">Salir</button></div>';
}
function vzmFinGuia(v){
  var gd = state.vzmGd, x = gd && vzmFind(gd.id); if(!x){ vzmCerrarGuia(); return; }
  var mem = vzmMem(), hoy = fzToday(), l = mem.logs.find(function(y){ return y.date===hoy; });
  if(!l){ l = {date:hoy, items:[]}; mem.logs.push(l); mem.logs.sort(function(p, q){ return p.date<q.date ? -1 : p.date>q.date ? 1 : 0; }); }
  l.items.push({id:"woop", t:ppCorto(x.q), viv:v, obs:1, act:2, guiada:x.id});
  vzmPersist(); vzmCerrarGuia(); tvToast("Visualización guardada", "ok");
  if(state.activeTab==="diario" && state.diarioSubtab==="visualizacion") vzmRerender();
}

/* ---- Pintar y conectar ---- */
function renderVisualizacion(){
  var view = vzmView(), head = vzmHeadHTML(view);
  function wireHead(){ wireSubnavDropdowns(); wireDiarioModuleTabs(renderVisualizacion); wireFzDropdown(); }
  vzmPausar();
  if(view==="actividades"){ diarioMedActividades(head, vzmActMeds(), vzmActVideos(), wireHead, vzmRerender, "visualizacion", vzmView); return; }
  if(view==="comunidad"){
    $("#main").innerHTML = head + diarioModuleComunidadHTML("visualizacion");
    wireHead(); wireDiarioModuleComunidad("visualizacion","Visualización",renderVisualizacion);
    return;
  }
  if(view!=="descripcion" && !state.visualizacionModLoaded){
    var el = state.subscribeStartedAt ? (Date.now()-state.subscribeStartedAt) : 0;
    $("#main").innerHTML = head + loadingOrStuckCard("Visualización", el<=10000); wireHead();
    var rb = $('#retry-db-load'); if(rb) rb.addEventListener('click', function(){ initDb(); });
    if(el<=10000) setTimeout(function(){ if(state.activeTab==="diario" && state.diarioSubtab==="visualizacion" && !state.visualizacionModLoaded) renderVisualizacion(); }, 1500);
    return;
  }
  if(view==="inicio"){
    $("#main").innerHTML = head + vzmInicioHTML();
    wireHead(); wireVisualizacionInicioProgress(); wireDiarioInicioCarousels();
    return;
  }
  if(view!=="resultados") vzmUi().colEd = null;
  var body = view==="descripcion" ? vzmDescripcionHTML() : view==="actividades" ? vzmActividadesHTML() : view==="registro" ? vzmRegistroHTML() : view==="tecnicas" ? vzmTecnicasHTML() : view==="resultados" ? vzmResultadosHTML() : vzmHoyHTML();
  $("#main").innerHTML = head + '<div class="val-page fz-page vzm-page is-'+view+'">'+body+'</div>';
  wireHead(); wireVisualizacionMod();
}
function vzmSyncDraft(){ var U = vzmUi(), wz = document.getElementById('vzm-wz'); if(wz && U.ed) U.ed.draft = wz.value; }
function vzmRerender(focusSel){
  var y = window.scrollY;
  renderVisualizacion();
  tvScrollNow(y);
  if(focusSel){ var f = document.querySelector(focusSel); if(f) try{ f.focus({preventScroll:true}); }catch(x){} }
}
function vzmGuardarPaso(){
  var U = vzmUi(), ed = U.ed, mem = vzmMem(), st = VZM_MSTEP[ed.step], wz = document.getElementById('vzm-wz'), v = ((wz && wz.value) || "").trim();
  if(!v){ tvToast(ed.step===0 ? "Describe lo que quieres visualizar" : ed.step===1 ? "Escribe el obstáculo para continuar" : "Escribe tu plan si-entonces"); return; }
  var x = ed.id ? vzmFind(ed.id) : null;
  if(ed.step>0 && !vzmPasoListo(x, ed.step)){ tvToast("Completa antes el paso anterior"); return; }
  if(ed.step===0){
    var de = ed.des!==undefined ? ed.des : (x ? x.des : null), co = ed.conf!==undefined ? ed.conf : (x ? x.conf : null);
    if(de==null || co==null){ tvToast("Valora de 0 a 10 cuánto lo deseas y cuánto crees que puedes lograrlo"); return; }
    if(!x){ x = {id:"v"+Date.now(), q:v, des:de, conf:co, c:"", d:"", estado:1, creado:ppNowISO(), log:[]}; vzmLogCh(x, "q", "creado", null, v); vzmLogCh(x, "des", "creado", null, de); vzmLogCh(x, "conf", "creado", null, co); mem.reg.push(x); ed.id = x.id; }
    else { if(x.q!==v){ vzmLogCh(x, "q", "editado", x.q, v); x.q = v; } if(x.des!==de){ vzmLogCh(x, "des", "cambiado", x.des, de); x.des = de; } if(x.conf!==co){ vzmLogCh(x, "conf", "cambiado", x.conf, co); x.conf = co; } }
  } else if(x[st.k]!==v){ vzmLogCh(x, st.k, x[st.k] ? "editado" : "creado", x[st.k]||null, v); x[st.k] = v; }
  vzmPersist(); ed.draft = null; delete ed.des; delete ed.conf;
  if(ed.modo==="nuevo" && ed.step<2){ ed.step++; tvToast(ed.step===1 ? "Ahora imagina el obstáculo" : "Último paso: tu plan"); renderVisualizacion(); window.scrollTo(0, 0); return; }
  if(ed.modo==="editar"){ tvToast("Cambios guardados", "ok"); U.ed = null; renderVisualizacion(); window.scrollTo(0, 0); return; }
  U.recien = ed.id; U.ed = null; tvToast("¡Visualización completa!", "ok");
  state.diarioModuleViewBySubtab["diarioSubtab:visualizacion"] = "resultados";
  renderVisualizacion();
  setTimeout(function(){ var r = document.getElementById("vzm-row-"+U.recien); if(r) r.scrollIntoView({behavior:"smooth", block:"center"}); }, 60);
}
function vzmAct(a, b, c){
  var mem = vzmMem(), ck = vzmCk(), U = vzmUi(), sel = '[data-vzm="'+[a, b, c].filter(function(x){ return x!==undefined; }).join(':')+'"]', x;
  vzmSyncDraft();
  switch(a){
    case "tog":
      var i = ck.sel.indexOf(b);
      if(i>=0){ ck.sel.splice(i, 1); delete ck.d[b]; } else if(ck.sel.length<2) ck.sel.push(b);
      break;
    case "all": ck.all = b==="1"; break;
    case "viv": case "obs": case "act": (ck.d[b] = ck.d[b] || {t:""})[a] = +c; break;
    case "edit":
      var l = mem.logs.find(function(y){ return y.date===fzToday(); }); if(!l) break;
      state.vzmCk = ck = vzmCkNew(); ck.editing = true;
      l.items.forEach(function(y){ if(!y.guiada && ck.sel.indexOf(y.id)<0 && ck.sel.length<2){ ck.sel.push(y.id); ck.d[y.id] = {t:y.t||"", viv:y.viv, obs:y.obs==null ? undefined : y.obs, act:y.act}; } });
      break;
    case "save":
      if(!ck.sel.length || !ck.sel.every(function(id){ var d = ck.d[id]; return d && d.viv && d.act && (!VZM_TE[id].obst || d.obs!==undefined); })) return;
      var hoy = fzToday(), prev = mem.logs.find(function(y){ return y.date===hoy; }), guiadas = prev ? (prev.items||[]).filter(function(y){ return y.guiada; }) : [];
      mem.logs = mem.logs.filter(function(y){ return y.date!==hoy; });
      mem.logs.push({date:hoy, items:ck.sel.map(function(id){ var d = ck.d[id]; return {id:id, t:String(d.t||"").trim(), viv:d.viv, obs:VZM_TE[id].obst ? d.obs : null, act:d.act}; }).concat(guiadas)});
      mem.logs.sort(function(p, q){ return p.date<q.date ? -1 : p.date>q.date ? 1 : 0; });
      vzmPersist(); state.vzmCk = vzmCkNew(); tvToast("Registro guardado", "ok");
      renderVisualizacion(); window.scrollTo(0, 0); return;
    case "practicar":
      state.vzmCk = vzmCkNew(); state.vzmCk.sel = [b];
      state.diarioModuleViewBySubtab["diarioSubtab:visualizacion"] = "hoy";
      renderVisualizacion(); window.scrollTo(0, 0); return;
    case "paso": vzmGuardarPaso(); return;
    case "edclose": U.ed = null; break;
    case "des": case "conf": if(U.ed) U.ed[a] = +b; break;
    case "est":
      x = vzmFind(b); var e = +c; if(!x || (x.estado||1)===e) break;
      vzmLogCh(x, "estado", "cambiado", x.estado||1, e); x.estado = e; vzmPersist();
      tvToast(e===2 ? "¡En marcha!" : e===3 ? "¡Logrado!" : "Marcado como pendiente", "ok"); break;
    case "delreg":
      if(U.delPend!==b){ U.delPend = b; break; }
      mem.reg = mem.reg.filter(function(y){ return y.id!==b; }); U.delPend = null; vzmPersist(); tvToast("Eliminado"); break;
    case "thist": U.histOpen[b] = !U.histOpen[b]; break;
    case "ttec": U.tecOpen[b] = !U.tecOpen[b]; break;
    case "guiar": vzmGuiar(b); return;
    case "celled":
      U.colEd = {id:b, k:c}; vzmRerender('#vzm-ce-'+b+'-'+c);
      var row = document.getElementById('vzm-row-'+b); if(row) row.scrollIntoView({block:"center"}); return;
    case "cellcancel": U.colEd = null; break;
    case "cellsave":
      x = vzmFind(b); var ta = document.getElementById('vzm-ce-'+b+'-'+c), v = ((ta && ta.value) || "").trim(), si = VZM_MSTEP.findIndex(function(s){ return s.k===c; });
      if(!x) break;
      if(!v){ tvToast("Este campo no puede quedar vacío"); return; }
      if(!vzmPasoListo(x, si)){ tvToast("Completa antes el paso anterior"); return; }
      var cambio = false;
      if(x[c]!==v){ vzmLogCh(x, c, x[c] ? "editado" : "creado", x[c]||null, v); x[c] = v; cambio = true; }
      ["des","conf"].forEach(function(f){ var el = document.getElementById('vzm-c'+f+'-'+b); if(el){ var n = +el.value; if(x[f]!==n){ vzmLogCh(x, f, "cambiado", x[f], n); x[f] = n; cambio = true; } } });
      if(cambio){ vzmPersist(); tvToast("Cambio guardado", "ok"); }
      U.colEd = null; break;
    /* Actividades */
    case "medgo": vzmElegirMed(b); return;
    case "play": vzmReproducir(); vzmRerender(); return;
    case "pausa": vzmPausar(); vzmRerender(); return;
    case "fase":
      var mp = vzmMp(), m = VZM_MD[mp.id]; if(mp.fin) return;
      mp.i++; if(mp.i>=m.fases.length){ vzmCompletarMed(); return; } mp.left = m.fases[mp.i].s; vzmPintarPlayer(); return;
  }
  vzmRerender(sel);
}
function vzmBind(scope){ scope.querySelectorAll('[data-vzm]').forEach(function(btn){ btn.addEventListener('click', function(){ var p = btn.getAttribute('data-vzm').split(':'); vzmAct(p[0], p[1], p[2]); }); }); }
function wireVisualizacionMod(){
  var root = document.querySelector('.vzm-page'); if(!root) return;
  vzmBind(root);
  root.querySelectorAll('[data-vzm-t]').forEach(function(inp){ inp.addEventListener('input', function(){ var id = inp.getAttribute('data-vzm-t'); (vzmCk().d[id] = vzmCk().d[id] || {t:""}).t = inp.value; }); });
  var vid = document.getElementById('vzm-video'); if(vid) vid.addEventListener('ended', function(){ vzmCompletarMed(); });
}
function vzmDiasCount(){ return vzmMem().logs.length; }


/* =====================================================================
   Tareas diarias → Pensamientos (grupo Mentalidad): gestión de pensamientos (v1.0, paquete «the-value-pensamientos»)
   22 trampas de pensamiento en 6 familias y 14 estrategias (10 recomendables, 4 de riesgo). Cada día se eligen
   1–2 trampas: cuánto se la creyó (b0), qué hizo (s), cuánto se la cree después (b1) y si actuó como quería (c).
   Gestión de un registro = 50 % cuánto dejó de creérselo + 50 % si actuó como quería (−1 con estrategia de riesgo).
   Datos (privados): config/pensamientos = {logs:[{date,pens:[{id,t,b0,s,b1,c}],hi}],
   hist:{scan:{id:0-4},moments:[{id,date,k,t,pen,estr}]}, intents:{id:texto}, updatedAt}.
   Los id son los del catálogo: no cambiarlos. El registro antiguo de pensamientos (icpThoughts) se conserva
   en «Registro libre» y sigue contando para los retos.
   ===================================================================== */
var PT_TABS = [{id:"inicio", label:"Inicio"}, {id:"descripcion", label:"Descripción"}, {id:"actividades", label:"Meditaciones"}, {id:"historia", label:"Registro"}, {id:"hoy", label:"Tareas diarias"}, {id:"trampas", label:"Mis trampas"}, {id:"resultados", label:"Resultados"}, {id:"libre", label:"Registro libre"}];
var PT_ANALISIS = ["trampas", "resultados", "libre"];
var PT_FAMS = {"exa": {"n": "Exagerar", "col": "#b5652a"}, "adi": {"n": "Adivinar", "col": "#6a5a9e"}, "fil": {"n": "Filtrar", "col": "#4a6a9c"}, "juz": {"n": "Juzgar", "col": "#9c4a6a"}, "cul": {"n": "Culpar y controlar", "col": "#a8842c"}, "ata": {"n": "Atascarse", "col": "#4f7f8f"}};
var PT_PENS = [{"id": "catastrofismo", "f": "exa", "n": "Catastrofismo", "suena": "«Si sale mal, será un desastre y no lo superaré.»", "def": "Imaginar el peor resultado posible y darlo por probable.", "detectar": "Usas palabras como desastre, horrible o insoportable.", "conf": "Prever riesgos: prever es pensar qué puede fallar para prepararte; catastrofizar es darlo por hecho y bloquearte.", "cuesta": "Ansiedad y bloqueo ante cosas que casi nunca pasan.", "preg": "¿Qué es lo más probable que pase, no lo peor?", "alt": "«Puede salir mal, y si pasa, sabré qué hacer.»"}, {"id": "todo_nada", "f": "exa", "n": "Todo o nada", "suena": "«Si no me sale perfecto, he fracasado.»", "def": "Ver las cosas en blanco o negro, sin término medio.", "detectar": "Piensas en éxito o fracaso, bueno o malo, siempre o nunca.", "conf": "Tener principios claros: los principios orientan; el todo o nada no admite matices.", "cuesta": "Frustración constante y abandonar a la mínima.", "preg": "¿Qué parte sí salió bien?", "alt": "«No salió perfecto, pero avancé bastante.»"}, {"id": "generalizar", "f": "exa", "n": "Generalizar", "suena": "«Siempre me pasa lo mismo.»", "def": "Sacar una regla general de uno o pocos hechos.", "detectar": "Usas siempre, nunca, todo o nadie.", "conf": "Aprender de la experiencia: aprender usa varios casos; generalizar parte de uno.", "cuesta": "Desánimo y profecías que se cumplen solas.", "preg": "¿De verdad siempre? ¿Cuándo no pasó?", "alt": "«Esta vez salió mal; otras veces salió bien.»"}, {"id": "magnificar", "f": "exa", "n": "Agrandar lo malo", "suena": "«Ese error lo estropea todo; lo que hice bien no cuenta.»", "def": "Dar mucho peso a lo negativo y poco a lo positivo.", "detectar": "Recuerdas un fallo durante días y olvidas los aciertos en minutos.", "conf": "Ser exigente: la exigencia mira todo; agrandar lo malo solo ve los fallos.", "cuesta": "Una imagen injusta de ti mismo y poca motivación.", "preg": "¿Qué peso le daría alguien que me aprecia?", "alt": "«Fallé en algo concreto y acerté en mucho más.»"}, {"id": "leer_mente", "f": "adi", "n": "Leer la mente", "suena": "«Seguro que piensa que soy un inútil.»", "def": "Dar por hecho lo que otros piensan sin preguntarlo.", "detectar": "Interpretas un gesto o un silencio como una opinión sobre ti.", "conf": "Empatía: la empatía pregunta y comprueba; leer la mente supone.", "cuesta": "Malentendidos, conflictos y distancia.", "preg": "¿Qué pruebas tengo? ¿Puedo preguntarlo?", "alt": "«No sé lo que piensa; puedo preguntárselo.»"}, {"id": "adivinar", "f": "adi", "n": "Adivinar el futuro", "suena": "«No me van a dar el trabajo, ¿para qué intentarlo?»", "def": "Predecir que algo saldrá mal y actuar como si ya fuera seguro.", "detectar": "Das por perdido algo antes de intentarlo.", "conf": "Planificar: planificar prepara opciones; adivinar cierra puertas.", "cuesta": "Oportunidades perdidas por no intentarlo.", "preg": "¿Cuántas veces he acertado al predecir lo malo?", "alt": "«No sé cómo saldrá; si no lo intento, seguro que no.»"}, {"id": "emocional", "f": "adi", "n": "Razonamiento emocional", "suena": "«Me siento un fracaso, así que lo soy.»", "def": "Tomar lo que sientes como prueba de que algo es verdad.", "detectar": "Tus conclusiones empiezan por «siento que…».", "conf": "Intuición: la intuición es una pista que luego compruebas; aquí el sentimiento se toma como prueba.", "cuesta": "Decisiones tomadas por el estado de ánimo del momento.", "preg": "Si mañana me sintiera mejor, ¿pensaría lo mismo?", "alt": "«Me siento mal, y eso no demuestra que lo sea.»"}, {"id": "filtro", "f": "fil", "n": "Filtro negativo", "suena": "«El día ha sido horrible» (por un solo momento malo).", "def": "Fijarte solo en lo negativo e ignorar el resto.", "detectar": "Un detalle malo tiñe todo el día.", "conf": "Realismo: el realismo ve lo bueno y lo malo.", "cuesta": "Sensación de que todo va mal aunque no sea así.", "preg": "¿Qué más pasó hoy, además de eso?", "alt": "«Hubo un mal momento en un día con cosas buenas.»"}, {"id": "descalificar", "f": "fil", "n": "Quitar valor a lo bueno", "suena": "«Me felicitaron, pero solo por cumplir.»", "def": "Restar mérito a lo bueno con excusas.", "detectar": "Respondes a un elogio con un «sí, pero…».", "conf": "Humildad: la humildad acepta el mérito con medida; aquí se niega.", "cuesta": "Nunca sientes que tus logros cuentan.", "preg": "¿Y si simplemente lo hice bien?", "alt": "«Lo hice bien y me lo he ganado.»"}, {"id": "confirmacion", "f": "fil", "n": "Ver solo lo que confirma", "suena": "«Lo sabía: otra prueba de que no le importo.»", "def": "Fijarte en lo que confirma lo que ya crees e ignorar lo que lo contradice.", "detectar": "Encuentras pruebas para tu idea con mucha facilidad y ninguna en contra.", "conf": "Tener criterio: el criterio cambia con datos nuevos; este sesgo los filtra.", "cuesta": "Creencias que no cambian aunque la realidad sí.", "preg": "¿Qué dato iría en contra de lo que pienso?", "alt": "«Esto encaja con mi idea, pero también hay cosas que no.»"}, {"id": "etiquetar", "f": "juz", "n": "Etiquetar", "suena": "«Soy un desastre.» «Es un egoísta.»", "def": "Reducir a una persona, tú incluido, a una etiqueta por un hecho.", "detectar": "Dices «soy un…» o «es un…» después de un error.", "conf": "Describir: describir habla de una conducta concreta; etiquetar, de toda la persona.", "cuesta": "Te encierra a ti o a otros en una idea fija.", "preg": "¿Qué hice exactamente, sin juzgar quién soy?", "alt": "«Cometí un error; no soy un error.»"}, {"id": "deberia", "f": "juz", "n": "Los «debería»", "suena": "«Debería poder con todo.» «No debería haber pasado.»", "def": "Reglas rígidas sobre cómo tienes que ser tú, los demás o el mundo.", "detectar": "Abundan los «debería», «tengo que» y «no hay derecho».", "conf": "Valores: un valor orienta y admite flexibilidad; el «debería» exige sin excepción.", "cuesta": "Culpa contigo, enfado con otros y frustración con la vida.", "preg": "¿Qué preferiría, en lugar de qué exijo?", "alt": "«Me gustaría poder con todo; a veces no puedo, y está bien.»"}, {"id": "comparar", "f": "juz", "n": "Compararte", "suena": "«Los demás lo hacen mejor que yo.»", "def": "Medir tu valor comparándote con otros, casi siempre con quien está mejor.", "detectar": "Miras la vida de otros y sales sintiéndote peor.", "conf": "Inspirarte: inspirarte es aprender de otros; compararte es medirte contra ellos.", "cuesta": "Envidia, inseguridad y no valorar tu propio camino.", "preg": "¿Comparado con mi yo de hace un año, cómo voy?", "alt": "«Cada uno va a su ritmo; yo he avanzado en esto.»"}, {"id": "autocritica", "f": "juz", "n": "Autocrítica dura", "suena": "«Eres un idiota, siempre la fastidias.»", "def": "Hablarte con una dureza que no usarías con nadie.", "detectar": "Te insultas o te repites lo mal que lo haces.", "conf": "Autoexigencia sana: busca mejorar con respeto; la autocrítica dura castiga.", "cuesta": "Vergüenza, menos motivación y miedo a intentarlo.", "preg": "¿Qué le diría a un amigo en mi situación?", "alt": "«Me ha salido mal; ¿qué puedo aprender para la próxima?»"}, {"id": "perfeccionismo", "f": "juz", "n": "Perfeccionismo", "suena": "«Si no está perfecto, no lo entrego.»", "def": "Exigirte un nivel imposible y no aceptar nada por debajo.", "detectar": "Retrasas, revisas sin fin o no empiezas por miedo a no hacerlo perfecto.", "conf": "Excelencia: la excelencia busca hacerlo muy bien; el perfeccionismo no deja terminar.", "cuesta": "Retrasos, agotamiento y miedo a equivocarte.", "preg": "¿Qué sería «suficientemente bueno» aquí?", "alt": "«Está bien hecho; lo mejoraré si hace falta.»"}, {"id": "personalizar", "f": "cul", "n": "Personalizar", "suena": "«Está serio por algo que he hecho yo.»", "def": "Creer que eres la causa de cosas que no dependen solo de ti.", "detectar": "Ante algo malo, lo primero que piensas es «es culpa mía».", "conf": "Responsabilidad: asume tu parte real; personalizar lo asume todo.", "cuesta": "Culpa que no te corresponde.", "preg": "¿Qué otras causas puede tener?", "alt": "«Puede estar serio por muchas razones; si tengo dudas, pregunto.»"}, {"id": "culpar", "f": "cul", "n": "Culpar a otros", "suena": "«Si no fuera por él, estaría bien.»", "def": "Poner fuera toda la responsabilidad de lo que te pasa.", "detectar": "Explicas tus problemas siempre por lo que hicieron otros.", "conf": "Señalar un daño: reconocer un daño real es sano; culpar de todo a otros te quita poder.", "cuesta": "Te deja sin margen para cambiar nada.", "preg": "¿Qué parte depende de mí?", "alt": "«Él influyó, y yo decido qué hago ahora.»"}, {"id": "justicia", "f": "cul", "n": "La vida debería ser justa", "suena": "«No es justo, yo me lo merecía.»", "def": "Esperar que el mundo funcione según lo que consideras justo y sufrir cuando no.", "detectar": "Repites «no hay derecho» ante cosas que no puedes cambiar.", "conf": "Defender la justicia: actuar contra una injusticia es valioso; darle vueltas sin actuar, no.", "cuesta": "Resentimiento y amargura.", "preg": "¿Qué puedo hacer, aunque no sea justo?", "alt": "«No es justo, y aun así puedo elegir mi siguiente paso.»"}, {"id": "control", "f": "cul", "n": "Todo o nada depende de mí", "suena": "«Tengo que controlarlo todo» o «haga lo que haga, da igual».", "def": "Creer que puedes controlarlo todo o que no puedes influir en nada.", "detectar": "Pasas de querer controlarlo todo a sentir que nada depende de ti.", "conf": "Aceptación: la aceptación distingue lo que depende de ti de lo que no.", "cuesta": "Agotamiento por controlar o pasividad por rendirte.", "preg": "¿Qué parte depende de mí y qué parte no?", "alt": "«No controlo todo, pero sí cómo respondo.»"}, {"id": "rumiacion", "f": "ata", "n": "Rumiación", "suena": "«¿Por qué me pasa esto? ¿Por qué soy así?»", "def": "Dar vueltas a lo que ya pasó o a cómo te sientes, sin llegar a nada.", "detectar": "Llevas tiempo pensando lo mismo y no has decidido nada.", "conf": "Reflexionar: reflexionar llega a una conclusión o a una acción; rumiar, no.", "cuesta": "Más tristeza, peores soluciones y menos ganas de actuar.", "preg": "¿Esto me lleva a algún paso concreto?", "alt": "«Ya lo he pensado bastante; mi siguiente paso es…»"}, {"id": "preocupacion", "f": "ata", "n": "Preocupación en bucle", "suena": "«¿Y si…? ¿Y si…?»", "def": "Pensar una y otra vez en lo que podría salir mal en el futuro.", "detectar": "Encadenas «¿y si…?» sin llegar a un plan.", "conf": "Prevenir: prevenir acaba en un plan; preocuparse da vueltas sin cerrar.", "cuesta": "Ansiedad, mal sueño y cansancio mental.", "preg": "¿Puedo hacer algo ahora? Si no, ¿puedo dejarlo para luego?", "alt": "«Si pasa, lo resolveré; ahora no puedo hacer nada más.»"}, {"id": "impotencia", "f": "ata", "n": "«No puedo, no sirve de nada»", "suena": "«No puedo con esto. ¿Para qué intentarlo?»", "def": "Creer que no tienes capacidad ni opciones antes de intentarlo.", "detectar": "Abandonas antes de empezar.", "conf": "Reconocer un límite: reconocerlo es realista; la impotencia lo da por hecho en todo.", "cuesta": "Dejas de intentar cosas que sí podrías lograr.", "preg": "¿Cuál es el paso más pequeño que sí puedo dar?", "alt": "«Todavía no sé cómo, pero puedo dar un primer paso.»"}];
var PT_ESTR = [{"id": "detectar", "n": "Ponerle nombre a la trampa", "tipo": "ok", "mom": "Detectar", "def": "Reconocer qué tipo de trampa es: «esto es catastrofismo».", "cuando": "Siempre, como primer paso.", "ev": "Las trampas de pensamiento se pueden identificar y medir, y son la base de la terapia cognitiva."}, {"id": "pruebas", "n": "Buscar pruebas", "tipo": "ok", "mom": "Cuestionar", "def": "Anotar los datos a favor y en contra del pensamiento.", "cuando": "Catastrofismo, leer la mente, adivinar el futuro, generalizar.", "ev": "Es el núcleo de la reestructuración cognitiva, con amplia evidencia en terapia cognitivo-conductual."}, {"id": "alternativa", "n": "Buscar otra explicación", "tipo": "ok", "mom": "Cuestionar", "def": "Pensar al menos dos explicaciones distintas de lo que pasó.", "cuando": "Personalizar, leer la mente, culpar a otros.", "ev": "Forma parte de la reestructuración cognitiva."}, {"id": "amigo", "n": "Hablarme como a un amigo", "tipo": "ok", "mom": "Responder", "def": "Decirte lo que le dirías a alguien a quien quieres en tu situación.", "cuando": "Autocrítica dura, etiquetar, perfeccionismo.", "ev": "La autocompasión se asocia con menos ansiedad, depresión y estrés."}, {"id": "distancia", "n": "Tomar distancia", "tipo": "ok", "mom": "Tomar distancia", "def": "Decirte «estoy teniendo el pensamiento de que…»: es un pensamiento, no un hecho.", "cuando": "Pensamientos que se repiten y no ceden al razonar.", "ev": "Las técnicas de defusión reducen cuánto te crees un pensamiento y el malestar que causa."}, {"id": "escribir", "n": "Escribirlo", "tipo": "ok", "mom": "Detectar", "def": "Escribir el pensamiento, la situación y cómo te sentiste.", "cuando": "Cuando hay mucho ruido mental.", "ev": "Los registros de pensamientos son de las tareas más usadas en terapia cognitiva."}, {"id": "probar", "n": "Comprobarlo en la realidad", "tipo": "ok", "mom": "Cuestionar", "def": "Hacer una pequeña prueba para ver si lo que temes pasa de verdad.", "cuando": "Adivinar el futuro, impotencia, leer la mente.", "ev": "Los experimentos conductuales se viven como más convincentes que solo razonar."}, {"id": "valores", "n": "Actuar según mis valores", "tipo": "ok", "mom": "Responder", "def": "Hacer lo que te importa aunque el pensamiento siga ahí.", "cuando": "Impotencia, adivinar el futuro, perfeccionismo.", "ev": "Es el objetivo de la terapia de aceptación y compromiso: que el pensamiento no decida por ti."}, {"id": "aplazar", "n": "Aplazarlo a un rato fijo", "tipo": "ok", "mom": "Responder", "def": "Dejar la preocupación para un momento del día, por ejemplo 15 minutos a las 19:00.", "cuando": "Preocupación en bucle, rumiación.", "ev": "Aplazar la preocupación reduce su frecuencia y duración en el día a día."}, {"id": "presente", "n": "Volver al presente", "tipo": "ok", "mom": "Tomar distancia", "def": "Llevar la atención a lo que haces: la respiración, los sentidos, la tarea.", "cuando": "Rumiación, preocupación, catastrofismo.", "ev": "Ayuda a cortar los bucles de pensamiento; práctica habitual, no medida en este análisis."}, {"id": "rumiar", "n": "Darle más vueltas", "tipo": "riesgo", "mom": "Atascarse", "def": "Seguir analizándolo esperando encontrar la respuesta.", "cuando": "Mejor cambiarla por escribirlo y decidir un paso.", "ev": "La rumiación empeora el ánimo, aumenta el pensamiento negativo y dificulta resolver problemas."}, {"id": "suprimir", "n": "Intentar no pensarlo", "tipo": "riesgo", "mom": "Evitar", "def": "Forzarte a quitarte el pensamiento de la cabeza.", "cuando": "Mejor tomar distancia o aplazarlo.", "ev": "Intentar suprimir un pensamiento suele hacer que vuelva después con más fuerza."}, {"id": "certeza", "n": "Buscar que me tranquilicen", "tipo": "riesgo", "mom": "Evitar", "def": "Preguntar, comprobar o buscar en internet una y otra vez para quedarte tranquilo.", "cuando": "Mejor tolerar la duda un rato y seguir con tu día.", "ev": "Alivia al momento, pero mantiene y empeora la ansiedad."}, {"id": "evitar", "n": "Evitar la situación", "tipo": "riesgo", "mom": "Evitar", "def": "No hacer algo para no tener que enfrentarte al pensamiento.", "cuando": "Mejor una prueba pequeña.", "ev": "Evitar impide comprobar que lo que temes no se cumple."}];
var PT_ALERTA = ["impotencia", "autocritica", "rumiacion", "etiquetar"];
var PT_FAM_ORDER = Object.keys(PT_FAMS);
var PT_PEN = {}; PT_PENS.forEach(function(p){ PT_PEN[p.id] = p; });
var PT_EST = {}; PT_ESTR.forEach(function(s){ PT_EST[s.id] = s; });
var PT_B_LBL = ["Nada","Poco","A medias","Bastante","Totalmente"];
var PT_C_LBL = ["Nada","Poco","A medias","Bastante","Totalmente"];
var PT_H_LBL = ["Un hecho","Una interpretación"];
var PT_SCAN = [{v:0,l:"No me pasa"},{v:1,l:"Me atrapa",g:2.5},{v:2,l:"Me cuesta soltarla",g:4},{v:3,l:"La detecto y la suelto",g:7.5},{v:4,l:"La veo venir",g:9}];
var PT_PROMPTS = [
  {k:"bien", lbl:"Dejé de creérmelo", q:"Una vez que dejé de creerme un pensamiento que me frenaba.", hint:"Ej.: pensé que me dirían que no, lo pedí igual y me dijeron que sí", pen:true, estr:true, estrReq:false},
  {k:"repite", lbl:"Se me repite", q:"Un pensamiento que se me repite mucho.", hint:"Ej.: «no soy suficiente»", pen:true, estr:false},
  {k:"ayuda", lbl:"Me ayuda a salir de mi cabeza", q:"Lo que me ayuda a salir de mi cabeza.", hint:"Ej.: escribirlo, salir a caminar", pen:false, estr:true, estrReq:true}
];
var PT_PROMPT = {}; PT_PROMPTS.forEach(function(p){ PT_PROMPT[p.k] = p; });
var PT_P = {K:2, K_ESTR:1, PRIOR:5.5, HALF:30, PEN_RIESGO:1, BIEN:7, CAMINO:5};
var PT_SUGERIDA = {exa:"pruebas", adi:"probar", fil:"alternativa", juz:"amigo", cul:"alternativa", ata:"aplazar"};
var PT_CLS = {bien:["La manejas bien","is-fort"], camino:["Vas en camino","is-eme"], cuesta:["Te atrapa","is-des"], none:["Sin datos","is-none"]};

/* ---- Datos ---- */
function ptMem(){
  var m = state.pensamientosMod = state.pensamientosMod || {};
  if(!Array.isArray(m.logs)) m.logs = [];
  if(!m.intents || typeof m.intents!=="object") m.intents = {};
  if(m.hist===undefined) m.hist = null;
  return m;
}
function ptHasHist(){ var h = ptMem().hist; return !!(h && (Object.keys(h.scan||{}).length || (h.moments||[]).length)); }
function ptHasData(){ return ptMem().logs.length>0 || ptHasHist(); }
function ptPersist(){
  var m = ptMem(); m.updatedAt = nowISO();
  state.pensamientosModLocalAt = Date.now();
  if(state.db) uDoc("config/pensamientos").set(JSON.parse(JSON.stringify(m))).catch(function(x){ console.error("pensamientos write failed", x); });
}
var ptPersistSoon = (function(){ var d = debounce(ptPersist, 450); return function(){ state.pensamientosModLocalAt = Date.now(); d(); }; })();
function ptEnsureHist(){
  var m = ptMem(); if(!m.hist) m.hist = {scan:{}, moments:[]};
  m.hist.scan = m.hist.scan || {}; m.hist.moments = m.hist.moments || [];
  return m.hist;
}

/* ---- Motor (mismo cálculo que logica/motor.js) ---- */
function ptGestion(it){ var s = PT_EST[it.s]; return Math.min(10, Math.max(1, .5*fzTo10(6-it.b1) + .5*fzTo10(it.c) - (s && s.tipo==="riesgo" ? PT_P.PEN_RIESGO : 0))); }
function ptCompute(){
  var mem = ptMem(), hoy = fzToday(), o = {}, st = {}, es = {};
  PT_PENS.forEach(function(p){ o[p.id] = {sw:0,sg:0,n:0,f30:0,b0:0,b1:0,bc:0}; es[p.id] = {}; });
  PT_ESTR.forEach(function(s){ st[s.id] = {sw:0,sg:0,n:0,f30:0}; });
  mem.logs.forEach(function(l){
    var ago = fzDaysAgo(l.date, hoy), w = Math.pow(.5, ago/PT_P.HALF);
    (l.pens||[]).forEach(function(it){
      var x = o[it.id]; if(!x) return; var g = ptGestion(it);
      x.sw += w; x.sg += w*g; x.n++; if(ago<30){ x.f30++; x.b0 += it.b0; x.b1 += it.b1; x.bc++; }
      if(st[it.s]){ st[it.s].sw += w; st[it.s].sg += w*g; st[it.s].n++; if(ago<30) st[it.s].f30++;
        var p = es[it.id][it.s] || (es[it.id][it.s] = {sw:0,sg:0}); p.sw += w; p.sg += w*g; }
    });
  });
  if(mem.hist){
    Object.keys(mem.hist.scan||{}).forEach(function(id){ var m = PT_SCAN[mem.hist.scan[id]]; if(m && m.g && o[id]){ o[id].sw += 1; o[id].sg += m.g; o[id].n += 1; } });
    (mem.hist.moments||[]).forEach(function(mo){
      if(mo.k==="bien"){ if(o[mo.pen]){ o[mo.pen].sw += 1.5; o[mo.pen].sg += 1.5*9; o[mo.pen].n += 1; } if(st[mo.estr]){ st[mo.estr].sw += 1; st[mo.estr].sg += 9; st[mo.estr].n += 1; } }
      if(mo.k==="repite" && o[mo.pen]){ o[mo.pen].sw += 1.5; o[mo.pen].sg += 1.5*2.5; o[mo.pen].n += 1; }
      if(mo.k==="ayuda" && st[mo.estr]){ st[mo.estr].sw += 1; st[mo.estr].sg += 9; st[mo.estr].n += 1; }
    });
  }
  var pens = PT_PENS.map(function(p){
    var x = o[p.id], C = (x.sg + PT_P.K*PT_P.PRIOR)/(x.sw + PT_P.K);
    var mejor = null, mv = 0;
    Object.keys(es[p.id]).forEach(function(s){ var q = es[p.id][s]; if(PT_EST[s].tipo!=="riesgo"){ var v = q.sg/q.sw; if(v>mv){ mv = v; mejor = s; } } });
    return Object.assign({}, p, {C:C, ev:x.n, f30:x.f30, b0m:x.bc ? x.b0/x.bc : 0, b1m:x.bc ? x.b1/x.bc : 0,
      cls: x.n<1 ? "none" : C>=PT_P.BIEN ? "bien" : C>=PT_P.CAMINO ? "camino" : "cuesta", conf: x.n<3 ? "Hipótesis" : (x.n<8 ? "En observación" : "Confirmada"), mejor:mejor});
  });
  var estr = PT_ESTR.map(function(s){ var x = st[s.id]; return Object.assign({}, s, {E:(x.sg + PT_P.K_ESTR*PT_P.PRIOR)/(x.sw + PT_P.K_ESTR), usos:x.n, f30:x.f30}); });
  return {pens:pens, estr:estr};
}
function ptIndice(pens){ var w = pens.filter(function(p){ return p.ev>=1; }); if(!w.length) return null; var a = 0, b = 0; w.forEach(function(p){ a += p.C*(p.f30+1); b += p.f30+1; }); return a/b; }
function ptSugerida(p){ return p.mejor || PT_SUGERIDA[p.f]; }
function ptStreak(){
  var set = {}; ptMem().logs.forEach(function(l){ set[l.date] = 1; });
  var d = new Date(), s = 0; if(!set[toISO(d)]) d.setDate(d.getDate()-1);
  while(set[toISO(d)]){ s++; d.setDate(d.getDate()-1); }
  return s;
}
function ptHabituales(){
  var n = {}; ptMem().logs.forEach(function(l){ (l.pens||[]).forEach(function(i){ n[i.id] = (n[i.id]||0)+1; }); });
  var top = Object.keys(n).filter(function(id){ return PT_PEN[id]; }).sort(function(a, b){ return n[b]-n[a]; }).slice(0, 8);
  ["catastrofismo","leer_mente","autocritica","preocupacion","deberia","generalizar","rumiacion","comparar"].forEach(function(id){ if(top.length<8 && top.indexOf(id)<0 && PT_PEN[id]) top.push(id); });
  return top;
}
function ptAvisoApoyo(){
  var hoy = fzToday();
  return ptMem().logs.filter(function(l){ return fzDaysAgo(l.date, hoy)<14; }).reduce(function(t, l){ return t + (l.pens||[]).filter(function(i){ return PT_ALERTA.indexOf(i.id)>=0 && i.b0>=4; }).length; }, 0) >= 5;
}
function ptCkNew(){ return {sel:[], d:{}, q:"", all:false, hi:null, editing:false}; }
function ptCk(){ return state.ptCk = state.ptCk || ptCkNew(); }
function ptNm(){ return state.ptNm = state.ptNm || {k:"bien", t:"", pen:null, estr:null}; }

/* ---- Cabecera ---- */
function ptView(){
  var v = diarioModuleView();
  if(v!=="comunidad" && PT_TABS.every(function(t){ return t.id!==v; })) v = "inicio";
  return v;
}
function ptTabLabel(id){ var t = PT_TABS.find(function(x){ return x.id===id; }); return t ? t.label : ""; }
function ptHeadHTML(view){
  var inAn = PT_ANALISIS.indexOf(view)>=0;
  var where = view==="inicio" || view==="comunidad" ? '' : ' · '+(inAn ? 'Biblioteca › ' : '')+esc(ptTabLabel(view));
  function tab(t){ return '<button type="button" class="text-tab'+(view===t.id?' active':'')+'" data-diario-module-tab="'+t.id+'" role="tab" aria-selected="'+(view===t.id)+'">'+esc(t.label)+'</button>'; }
  var main = PT_TABS.filter(function(t){ return PT_ANALISIS.indexOf(t.id)<0; }).map(tab).join('');
  var dd = '<div class="fz-dd'+(inAn?' is-active':'')+'">'+
      '<button type="button" class="text-tab fz-dd-btn'+(inAn?' active':'')+'" data-fz-dd aria-haspopup="true" aria-expanded="false">Biblioteca '+iconSVG('chevronDown',13)+'</button>'+
      '<div class="fz-dd-menu" role="menu">'+PT_ANALISIS.map(function(id){
        return '<button type="button" role="menuitem" class="fz-dd-item'+(view===id?' is-on':'')+'" data-diario-module-tab="'+id+'">'+esc(ptTabLabel(id))+'</button>';
      }).join('')+'</div>'+
    '</div>';
  return '<div class="card icp-greeting-card">'+
    '<div class="row between" style="align-items:flex-start;gap:14px;">'+
      '<div><h1 class="icp-greeting-title">Hola, '+esc(profileDisplayName())+'</h1>'+
        '<p class="sub fz-where" style="margin:6px 0 0;">Estás en <b>Pensamientos</b>'+where+'</p></div>'+
      '<div class="row" style="gap:8px;align-items:center;flex:none;">'+
        '<button type="button" class="icp-head-cta-info icp-comunidad-btn" data-diario-module-tab="comunidad" aria-label="Comunidad" title="Comunidad">'+iconSVG('users',14)+'</button>'+
        '<span class="icp-streak-pill">'+iconSVG('flame',14)+'<span>'+tvDaysLabel(diarioStreakDays())+' de racha</span></span>'+
      '</div>'+
    '</div>'+
    '<div class="text-tabs val-tabs fz-tabs" style="padding:0;margin-top:18px;" role="tablist" aria-label="Pensamientos">'+main+dd+'</div>'+
  '</div>';
}
function ptKpisHTML(R){
  var idx = ptIndice(R.pens), hoy = fzToday();
  var dist = {}; ptMem().logs.forEach(function(l){ if(fzDaysAgo(l.date, hoy)<30) (l.pens||[]).forEach(function(i){ dist[i.id] = 1; }); });
  return '<div class="val-kpis fz-kpis">'+
    '<div><b>'+ptStreak()+'</b><span>días seguidos</span></div>'+
    '<div><b>'+ptMem().logs.length+'</b><span>registros</span></div>'+
    '<div><b>'+Object.keys(dist).length+'</b><span>trampas detectadas este mes</span></div>'+
    '<div><b>'+(idx ? fzNum(idx) : '—')+'</b><span>índice de gestión</span></div>'+
  '</div>';
}

/* ---- Inicio ---- */
var PT_INICIO_CARDS = [
  {id:"descripcion", label:"Descripción", icon:"info", color:"#E6B8DD"},
  {id:"actividades", label:"Meditaciones", icon:"play", color:"#D99BD0"},
  {id:"hoy", label:"Tareas diarias", icon:"edit", color:"#C97CC0"},
  {id:"historia", label:"Registro", icon:"book", color:"#B86AAE"},
  {id:"trampas", label:"Mis trampas", icon:"message", color:"#A0559A"},
  {id:"resultados", label:"Resultados", icon:"trophy", color:"#8A4583"}
];
function ptInicioHTML(){
  var R = ptCompute(), todayLog = ptMem().logs.find(function(l){ return l.date===fzToday(); });
  var cards = ptInicioCardsHTML();
  var next = !ptHasHist() ? {t:'Empieza por «Registro»', d:'Cuenta en qué trampas de pensamiento sueles caer y qué te ayuda. A tu ritmo, cuando quieras.', go:'historia', b:'Ir a Registro'}
    : !todayLog ? {t:'Tu registro de hoy', d:'En menos de un minuto: la trampa en la que caíste, cuánto te la creíste, qué hiciste y cuánto te la crees ahora.', go:'hoy', b:'Registrar hoy'}
    : {t:'Registro de hoy completado', d:'Mira qué trampas te conviene aprender a gestionar y qué estrategias te funcionan.', go:'resultados', b:'Ver mis resultados'};
  return diarioInicioCarouselHTML(cards, "pensamientos")+
    '<div class="val-page fz-page"><section class="card fz-next">'+
      '<div class="fz-next-t"><h3>'+esc(next.t)+'</h3><p class="sub">'+esc(next.d)+'</p></div>'+
      '<button type="button" class="btn primary" data-diario-module-tab="'+next.go+'">'+esc(next.b)+'</button>'+
    '</section>'+
    '<section class="card">'+ptKpisHTML(R)+'</section></div>';
}

/* ---- Descripción ---- */
function ptDescripcionHTML(){
  function step(n, t, d, go){ return '<li class="fz-step"><span class="val-step-n">'+n+'</span><div><b>'+esc(t)+'</b><p class="sub">'+esc(d)+'</p><button type="button" class="fz-link" data-diario-module-tab="'+go+'">Ir a '+esc(t)+' '+iconSVG('chevronRight',13)+'</button></div></li>'; }
  function cls(c, t, d){ return '<div class="fz-res '+c+'"><b>'+esc(t)+'</b><p>'+esc(d)+'</p></div>'; }
  return '<section class="card val-hero">'+
      '<h2 class="val-hero-t">Que tus pensamientos no decidan por ti</h2>'+
      '<p>Tu mente produce pensamientos sin parar, y algunos te hacen trampas: exageran, adivinan o te juzgan con dureza. No se trata de pensar en positivo, sino de detectar esas trampas, creértelas en su justa medida y actuar según lo que te importa. The Value te ayuda a descubrir en qué trampas caes y qué te funciona para salir de ellas.</p>'+
      '<div class="val-hero-stats"><div><b>22</b><span>trampas</span></div><div><b>14</b><span>estrategias</span></div><div><b>1 min</b><span>al día</span></div></div>'+
      '<button type="button" class="btn primary" data-diario-module-tab="'+(ptHasHist() ? 'hoy' : 'historia')+'">'+iconSVG('play',14)+'<span>'+(ptHasData() ? 'Seguir' : 'Empezar')+'</span></button>'+
    '</section>'+
    '<div class="val-desc-grid">'+
      '<section class="card"><h3>Qué vas a hacer</h3><ol class="fz-steps">'+
        step(1, "Registro", "Cuenta en qué trampas sueles caer, una vez que dejaste de creerte algo que te frenaba o lo que te ayuda a salir de tu cabeza. A tu ritmo, cuando quieras.", "historia")+
        step(2, "Tareas diarias", "Cada día, en menos de un minuto: elige la trampa en la que caíste, cuánto te la creíste, qué hiciste y cuánto te la crees ahora.", "hoy")+
        step(3, "Mis trampas", "Verás las 22 trampas con una nota de 1 a 10 de cómo sales de cada una, cómo suenan y una pregunta para salir.", "trampas")+
        step(4, "Resultados", "Descubre qué trampas te conviene aprender a gestionar, cuánto bajan tus pensamientos cuando los trabajas y qué estrategias te funcionan.", "resultados")+
      '</ol></section>'+
      '<section class="card"><h3>Qué significan tus resultados</h3>'+
        cls("is-fort", "La manejas bien", "Cuando aparece, la detectas y no te arrastra.")+
        cls("is-eme", "Vas en camino", "A veces sales de ella y otras te atrapa.")+
        cls("is-learn", "Te atrapa", "Te la sueles creer y decide por ti. Aquí está tu mayor margen de mejora.")+
        cls("is-apr", "Estrategias de riesgo", "Darle más vueltas, intentar no pensarlo, buscar que te tranquilicen o evitar la situación alivian un momento, pero suelen mantener el pensamiento. La app te avisará si las usas a menudo.")+
        '<p class="sub" style="margin-top:10px;">Al principio verás muchas «hipótesis»: es normal. Con los días, los resultados se confirman.</p>'+
      '</section>'+
    '</div>'+
    '<section class="card"><h3>Las 6 familias de trampas</h3><div class="fz-doms">'+PT_FAM_ORDER.map(function(k){ var f = PT_FAMS[k]; return '<div class="fz-dom-card"><span class="fz-dot" style="background:'+f.col+'"></span><div><b>'+esc(f.n)+'</b><span>'+esc(PT_PENS.filter(function(p){ return p.f===k; }).map(function(p){ return p.n; }).join(", "))+'</span></div></div>'; }).join('')+'</div></section>'+
    '<section class="card"><h3>Ten en cuenta</h3><ul class="val-list is-muted">'+
      '<li>Todo el mundo cae en estas trampas. Detectarlas ya es avanzar.</li>'+
      '<li>Un pensamiento no es un hecho, aunque lo parezca.</li>'+
      '<li>Tus respuestas son privadas: solo las ves tú. Puedes descargarlas o borrarlas desde Configuración.</li>'+
      '<li>The Value es una herramienta para conocerte mejor, no un test psicológico ni un tratamiento.</li>'+
      '<li>Si lo estás pasando mal, habla con un profesional. Si en algún momento piensas en hacerte daño, llama al <b>024</b> (gratuito, 24 horas). En una emergencia, al <b>112</b>.</li>'+
    '</ul></section>';
}

/* ---- Hoy ---- */
function ptScaleHTML(labels, cur, act, id){
  return '<div class="fz-scale">'+labels.map(function(l, i){
    return '<button type="button" class="fz-sc'+(cur===i+1?' is-on':'')+'" data-pt="'+act+':'+id+':'+(i+1)+'" aria-pressed="'+(cur===i+1)+'"><b>'+(i+1)+'</b><span>'+esc(l)+'</span></button>';
  }).join('')+'</div>';
}
function ptChipHTML(p, on, disabled, act){
  return '<button type="button" class="val-fchip fz-chip'+(on?' is-on':'')+'" data-pt="'+act+':'+p.id+'"'+(disabled?' disabled':'')+' aria-pressed="'+on+'"><span class="fz-dot" style="background:'+PT_FAMS[p.f].col+'"></span>'+esc(p.n)+'</button>';
}
function ptStrChipHTML(s, on, act){
  return '<button type="button" class="val-fchip fz-chip'+(on?' is-on':'')+(s.tipo==="riesgo"?' is-risk':'')+'" data-pt="'+act+'" aria-pressed="'+on+'" title="'+esc(s.def)+'">'+esc(s.n)+'</button>';
}
function ptChipsListHTML(){
  var ck = ptCk();
  function chip(p){ var on = ck.sel.indexOf(p.id)>=0; return ptChipHTML(p, on, !on && ck.sel.length>=2, "tog"); }
  if(ck.q){
    var q = fzNorm(ck.q), m = PT_PENS.filter(function(p){ return fzNorm(p.n+" "+p.suena+" "+p.def).indexOf(q)>=0; });
    return m.length ? '<div class="fz-chips">'+m.map(chip).join('')+'</div>' : '<p class="sub">No hay ninguna trampa con «'+esc(ck.q)+'».</p>';
  }
  if(ck.all){
    return PT_FAM_ORDER.map(function(k){ var f = PT_FAMS[k]; return '<div class="fz-dom"><span class="fz-dot" style="background:'+f.col+'"></span>'+esc(f.n)+'</div><div class="fz-chips">'+PT_PENS.filter(function(p){ return p.f===k; }).map(chip).join('')+'</div>'; }).join('')+
      '<button type="button" class="fz-link" data-pt="all:0">Ver solo mis habituales</button>';
  }
  var top = ptHabituales(), extra = ck.sel.filter(function(id){ return top.indexOf(id)<0; });
  return '<div class="fz-dom">Tus habituales</div><div class="fz-chips">'+top.concat(extra).map(function(id){ return chip(PT_PEN[id]); }).join('')+'</div>'+
    '<button type="button" class="fz-link" data-pt="all:1">Ver todas (22)</button>';
}
function ptHoyHTML(){
  var mem = ptMem(), ck = ptCk(), hoy = fzToday(), todayLog = mem.logs.find(function(l){ return l.date===hoy; });
  var h = '<section class="card">'+ptKpisHTML(ptCompute())+'</section>';
  if(!ptHasHist()) h += '<section class="card fz-banner"><div class="val-notice">'+iconSVG('book',18)+'<div><b>Empieza por «Registro»</b><p class="sub">Cuéntale a la app en qué trampas sueles caer y qué te ayuda. A tu ritmo, cuando quieras.</p><button type="button" class="btn" data-diario-module-tab="historia" style="margin-top:10px;">Hacer Mi historia</button></div></div></section>';
  if(todayLog && !ck.editing){
    return h + '<section class="card val-empty fz-done">'+iconSVG('check',30)+'<h3>Registro de hoy completado</h3>'+
      '<p class="sub">Hoy detectaste: '+esc(todayLog.pens.map(function(i){ return PT_PEN[i.id] ? PT_PEN[i.id].n.toLowerCase() : i.id; }).join(" y "))+'.</p>'+
      '<div class="row" style="gap:8px;justify-content:center;flex-wrap:wrap;"><button type="button" class="btn primary" data-diario-module-tab="resultados">Ver mis resultados</button><button type="button" class="btn" data-pt="edit:0">Editar</button></div></section>';
  }
  h += '<section class="card"><span class="fz-stepk">Paso 1 de 3 · 15 segundos</span><h3>¿En qué trampa caíste hoy?</h3><p class="sub">Piensa en el pensamiento que más te pesó y elige una o dos trampas.</p>'+
    '<label class="fz-search">'+iconSVG('search',15)+'<input type="search" id="pt-q" placeholder="Buscar una trampa…" value="'+esc(ck.q||"")+'" aria-label="Buscar una trampa"></label>'+
    '<div id="pt-chips-box">'+ptChipsListHTML()+'</div></section>';
  if(ck.sel.length){
    h += '<section class="card"><span class="fz-stepk">Paso 2 de 3 · 40 segundos</span><h3>¿Cómo lo gestionaste?</h3>';
    ck.sel.forEach(function(id){
      var p = PT_PEN[id], d = ck.d[id] || (ck.d[id] = {t:""});
      h += '<div class="fz-rate"><h4>'+esc(p.n)+'</h4><p class="em-msg"><i>'+esc(p.suena)+'</i></p>'+
        '<input type="text" class="fz-input" data-pt-t="'+id+'" maxlength="200" placeholder="Tu pensamiento en una frase (opcional)" value="'+esc(d.t||"")+'">'+
        '<p class="fz-q">Al principio, ¿cuánto te lo creíste?</p>'+ptScaleHTML(PT_B_LBL, d.b0, "b0", id)+
        '<p class="fz-q">¿Qué hiciste con él?</p><div class="fz-chips">'+PT_ESTR.map(function(s){ return ptStrChipHTML(s, d.s===s.id, "s:"+id+":"+s.id); }).join('')+'</div>'+
        (d.s && PT_EST[d.s] && PT_EST[d.s].tipo==="riesgo" && PT_EST[d.s].cuando ? '<p class="em-msg">'+esc(PT_EST[d.s].cuando)+'</p>' : '')+
        '<p class="fz-q">¿Y ahora, cuánto te lo crees?</p>'+ptScaleHTML(PT_B_LBL, d.b1, "b1", id)+
        '<p class="fz-q">¿Actuaste como querías?</p>'+ptScaleHTML(PT_C_LBL, d.c, "c", id)+
        '<p class="em-msg" style="margin-top:10px;"><b>Pregunta para salir:</b> '+esc(p.preg)+'</p></div>';
    });
    h += '</section>';
    var p0 = PT_PEN[ck.sel[0]];
    h += '<section class="card"><span class="fz-stepk">Paso 3 de 3 · 5 segundos · opcional</span><h3>Pregunta del día</h3>'+
      '<p class="sub">Ese pensamiento de <b>'+esc(p0.n.toLowerCase())+'</b>, ¿era un hecho o una interpretación?</p>'+
      '<div class="fz-pair">'+PT_H_LBL.map(function(l, i){ return '<button type="button" class="fz-pair-b'+(ck.hi===i+1?' is-on':'')+'" data-pt="hi:'+(i+1)+'">'+esc(l)+'</button>'; }).join('')+'</div>'+
      '<button type="button" class="fz-link" data-pt="hi:0">No lo sé</button></section>';
    var ok = ck.sel.every(function(id){ var d = ck.d[id]; return d && d.b0 && d.s && d.b1 && d.c; });
    h += '<div class="fz-savebar"><button type="button" class="btn primary" data-pt="save:0"'+(ok?'':' disabled')+'>'+iconSVG('check',15)+'<span>Guardar registro de hoy</span></button>'+(ok?'':'<span class="sub">Responde las cuatro preguntas de cada trampa.</span>')+'</div>';
  }
  return h;
}

/* ---- Mi historia ---- */
function ptHistoriaHTML(){
  var H = ptEnsureHist(), nm = ptNm(), P = PT_PROMPT[nm.k];
  var h = '<section class="card"><h3>Mi historia</h3><p class="sub">Tus trampas de pensamiento no aparecen solo estos días: llevan tiempo contigo. Aquí puedes contar tu experiencia a tu ritmo, añadir recuerdos cuando quieras y cambiar tus respuestas siempre que lo necesites. Todo cuenta y no caduca.</p></section>';
  h += '<section class="card"><span class="fz-stepk">Añadir un recuerdo</span><h3>¿Qué quieres contar?</h3>'+
    '<div class="fz-prompts">'+PT_PROMPTS.map(function(x){ return '<button type="button" class="fz-pair-b'+(nm.k===x.k?' is-on':'')+'" data-pt="nmk:'+x.k+'">'+esc(x.q)+'</button>'; }).join('')+'</div>'+
    '<input type="text" class="fz-input" id="pt-nm-t" maxlength="200" placeholder="'+esc(P.hint)+'" value="'+esc(nm.t)+'" aria-label="Describe el recuerdo">';
  if(P.pen) h += '<p class="fz-q">¿Qué trampa era?</p><div class="fz-chips">'+PT_PENS.map(function(p){ return ptChipHTML(p, nm.pen===p.id, false, "nmp"); }).join('')+'</div>';
  if(P.estr) h += '<p class="fz-q">'+(P.estrReq ? '¿Qué te ayuda?' : '¿Qué hiciste? (opcional)')+'</p><div class="fz-chips">'+PT_ESTR.filter(function(s){ return s.tipo!=="riesgo"; }).map(function(s){ return ptStrChipHTML(s, nm.estr===s.id, "nms:"+s.id); }).join('')+'</div>';
  var ok = (!P.pen || nm.pen) && (!P.estrReq || nm.estr);
  h += '<button type="button" class="btn primary fz-mt" data-pt="addm:0"'+(ok?'':' disabled')+'>'+iconSVG('plus',15)+'<span>Guardar recuerdo</span></button></section>';

  h += '<section class="card"><h3>Tus recuerdos ('+H.moments.length+')</h3>';
  if(!H.moments.length) h += '<p class="sub">Aún no has añadido ninguno. Empieza por una vez que dejaste de creerte algo que te frenaba.</p>';
  H.moments.slice().reverse().forEach(function(m){
    h += '<div class="fz-res is-dorm"><div class="fz-res-top"><b>'+esc((PT_PROMPT[m.k]||{}).lbl||"")+'</b><span class="fz-date">'+fzFDate(m.date)+'</span></div>'+
      (m.t ? '<p>'+esc(m.t)+'</p>' : '')+
      '<div class="fz-tags">'+(m.pen && PT_PEN[m.pen] ? '<span class="fz-tag is-dorm">'+esc(PT_PEN[m.pen].n)+'</span>' : '')+(m.estr && PT_EST[m.estr] ? '<span class="fz-tag is-fort">'+esc(PT_EST[m.estr].n)+'</span>' : '')+'</div>'+
      '<button type="button" class="fz-link is-danger" data-pt="delm:'+esc(m.id)+'">Eliminar</button></div>';
  });
  h += '</section>';

  var done = Object.keys(H.scan).length;
  h += '<section class="card"><span class="fz-stepk">Repaso rápido · '+done+'/22 · se guarda solo</span><h3>¿Cómo te va con…?</h3><p class="sub">Responde las que quieras, cuando quieras, y cámbialas si cambias de opinión.</p>';
  PT_FAM_ORDER.forEach(function(k){
    var f = PT_FAMS[k];
    h += '<div class="fz-dom"><span class="fz-dot" style="background:'+f.col+'"></span>'+esc(f.n)+'</div>';
    PT_PENS.filter(function(p){ return p.f===k; }).forEach(function(p){
      h += '<div class="fz-srow"><div class="fz-srow-n"><b>'+esc(p.n)+'</b><span>'+esc(p.suena)+'</span></div><div class="fz-sopts">'+PT_SCAN.map(function(o){
        var on = H.scan[p.id]===o.v; return '<button type="button" class="fz-so'+(on?' is-on':'')+'" data-pt="scan:'+p.id+':'+o.v+'" aria-pressed="'+on+'">'+esc(o.l)+'</button>';
      }).join('')+'</div></div>';
    });
  });
  return h + '</section>';
}

/* ---- Mis trampas ---- */
function ptEmptyHTML(msg){
  return '<section class="card val-empty">'+iconSVG('message',30)+'<h3>Aún no hay datos</h3><p class="sub">'+esc(msg)+'</p>'+
    '<div class="row" style="gap:8px;justify-content:center;flex-wrap:wrap;"><button type="button" class="btn primary" data-diario-module-tab="hoy">Registrar hoy</button><button type="button" class="btn" data-diario-module-tab="historia">Hacer Mi historia</button></div></section>';
}
function ptTrampasHTML(){
  if(!ptHasData()) return ptEmptyHTML("Haz tu primer registro en «Tareas diarias» o cuenta algo en «Registro» para ver tus 22 trampas con su nota.");
  var R = ptCompute(), sort = state.ptSort || "freq";
  function row(p){
    var col = PT_FAMS[p.f].col;
    return '<div class="fz-cap">'+
      '<div class="fz-cap-h"><span class="fz-dot" style="background:'+col+'"></span><b>'+esc(p.n)+'</b><span class="fz-score'+(p.ev?'':' is-muted')+'">'+fzNum(p.C)+'</span></div>'+
      '<p class="em-msg"><i>'+esc(p.suena)+'</i></p><p class="sub">'+esc(p.def)+'</p>'+
      '<p class="em-msg"><b>Pregunta para salir:</b> '+esc(p.preg)+'</p>'+
      '<div class="fz-bars"><span>Gestión</span><div class="fz-bar"><i style="width:'+(p.C*10)+'%;background:'+col+'"></i></div></div>'+
      '<div class="fz-tags"><span class="fz-tag '+PT_CLS[p.cls][1]+'">'+PT_CLS[p.cls][0]+'</span>'+
        (p.f30 ? '<span class="fz-tag is-conf">'+p.f30+' '+(p.f30===1?'vez':'veces')+' este mes</span>' : '')+
        (p.ev ? '<span class="fz-tag is-conf">'+p.conf+'</span>' : '')+'</div>'+
    '</div>';
  }
  var body;
  if(sort==="freq") body = '<div class="fz-cap-grid">'+R.pens.slice().sort(function(a, b){ return ((b.ev>0)-(a.ev>0)) || (b.f30-a.f30) || (b.ev-a.ev); }).map(row).join('')+'</div>';
  else body = PT_FAM_ORDER.map(function(k){ var f = PT_FAMS[k]; return '<div class="fz-dom"><span class="fz-dot" style="background:'+f.col+'"></span>'+esc(f.n)+'</div><div class="fz-cap-grid">'+R.pens.filter(function(p){ return p.f===k; }).map(row).join('')+'</div>'; }).join('');
  return '<section class="card"><div class="row between" style="gap:12px;flex-wrap:wrap;align-items:flex-end;"><div><h3>Tus 22 trampas de pensamiento</h3><p class="sub">La nota de 1 a 10 mide lo bien que sales de cada trampa, no cuántas veces caes. Sin datos, todas parten de 5,5.</p></div>'+
    '<div class="seg fz-seg" role="group" aria-label="Ordenar"><button type="button" class="fz-seg-b'+(sort==="freq"?' is-on':'')+'" data-pt="sort:freq">Más frecuentes</button><button type="button" class="fz-seg-b'+(sort==="fam"?' is-on':'')+'" data-pt="sort:fam">Por familia</button></div></div>'+
    body+'</section>';
}

/* ---- Resultados ---- */
function ptResultadosHTML(){
  var mem = ptMem(), R = ptCompute(), con = R.pens.filter(function(p){ return p.ev>=1; }), hoy = fzToday();
  if(!con.length) return ptEmptyHTML("Necesitas algunos datos para ver resultados. Haz el test, tus tareas diarias o cuenta algo en «Registro».");
  var h = '';
  if(ptAvisoApoyo()) h += '<section class="card em-support"><h3>Tu mente está siendo dura contigo estas semanas</h3><p>Has registrado varias veces pensamientos muy duros sobre ti o de que nada tiene salida, y te los creías mucho. No tienes que llevarlo solo: hablar con alguien de confianza o con un profesional puede ayudarte. Si en algún momento piensas en hacerte daño, llama al <b>024</b> (gratuito, 24 horas). En una emergencia, al <b>112</b>.</p></section>';
  var idx = ptIndice(R.pens);
  h += '<section class="card fz-resil"><div class="row between" style="align-items:baseline;gap:12px;"><h3>Índice de gestión de pensamientos</h3><span class="fz-big">'+fzNum(idx)+'</span></div>'+
    '<div class="fz-bar is-lg"><i style="width:'+(idx*10)+'%"></i></div>'+
    '<p class="sub">Media de lo bien que sales de tus trampas, contando más las que aparecen a menudo.</p></section>';
  var r30 = []; mem.logs.forEach(function(l){ if(fzDaysAgo(l.date, hoy)<30) (l.pens||[]).forEach(function(i){ r30.push(i); }); });
  if(r30.length){
    var b0 = r30.reduce(function(t, i){ return t + i.b0; }, 0)/r30.length, b1 = r30.reduce(function(t, i){ return t + i.b1; }, 0)/r30.length;
    h += '<section class="card"><h3>Cuánto bajan tus pensamientos</h3><p class="sub">Cuánto te creías de media tus pensamientos difíciles este mes, de 1 a 5.</p>'+
      '<div class="abm-big2">'+fzNum(b0)+' <span>al principio</span> → '+fzNum(b1)+' <span>después de trabajarlos</span></div>'+
      '<p class="sub">'+(b0-b1>=1 ? 'Cuando los trabajas, pierden fuerza de verdad.' : b0-b1>0 ? 'Bajan un poco. Prueba otras estrategias para que pierdan más fuerza.' : 'Todavía no bajan. Prueba a tomar distancia o a buscar pruebas.')+'</p></section>';
  }
  var learn = con.filter(function(p){ return p.C<PT_P.BIEN; }).map(function(p){ return Object.assign({}, p, {pri:(p.f30+1)*(10-p.C)*((p.b0m||3)/3)}); }).sort(function(a, b){ return b.pri-a.pri; }).slice(0, 3);
  h += '<section class="card"><h3>Lo que debes aprender a gestionar</h3><p class="sub">Las trampas en las que caes a menudo, que te crees mucho y de las que aún te cuesta salir.</p>';
  if(!learn.length) h += '<p class="sub">Ahora mismo manejas bien todas las trampas que has registrado.</p>';
  h += '<div class="fz-res-list">';
  learn.forEach(function(p, i){
    var s = PT_EST[ptSugerida(p)];
    h += '<div class="fz-res is-learn"><div class="fz-res-top"><b>'+(i+1)+'. '+esc(p.n)+'</b><span>'+fzNum(p.C)+'</span></div>'+
      '<p class="sub">'+p.f30+' '+(p.f30===1?'vez':'veces')+' este mes'+(p.b0m ? ' · te la crees '+fzNum(p.b0m)+' de 5 al principio' : '')+'</p>'+
      '<p class="em-msg"><i>'+esc(p.suena)+'</i></p>'+
      '<div class="fz-lbl">Qué te cuesta</div><p>'+esc(p.cuesta)+'</p>'+
      '<div class="fz-lbl">Pregunta para salir</div><p>'+esc(p.preg)+'</p>'+
      '<div class="fz-lbl">Una alternativa</div><p>'+esc(p.alt)+'</p>'+
      (s ? '<div class="fz-lbl">'+(p.mejor ? 'Lo que mejor te ha funcionado' : 'Prueba esta estrategia')+'</div><p><b>'+esc(s.n)+':</b> '+esc(emLow(s.def))+'</p>' : '')+
      '<label class="fz-intent"><b>Tu plan:</b> «Cuando piense '+esc(String(p.suena).replace(/[«»]/g, "").replace(/[.]$/, ""))+', entonces…»<input type="text" class="fz-input" maxlength="240" data-pt-intent="'+p.id+'" placeholder="Ej.: …me preguntaré qué es lo más probable" value="'+esc(mem.intents[p.id]||"")+'"></label></div>';
  });
  h += '</div></section>';

  var usadas = R.estr.filter(function(s){ return s.usos>0; }).sort(function(a, b){ return b.E-a.E; });
  var riesgo = R.estr.filter(function(s){ return s.tipo==="riesgo" && s.f30>=3; }).sort(function(a, b){ return b.f30-a.f30; });
  h += '<section class="card"><h3>Tus estrategias</h3><p class="sub">Nota de eficacia de 1 a 10: cómo te va cuando usas cada una.</p>';
  if(riesgo.length) h += '<div class="fz-res is-apr"><div class="fz-res-top"><b>Ojo con '+esc(riesgo.map(function(s){ return emLow(s.n); }).join(" y "))+'</b></div><p>'+(riesgo.length>1 ? 'Las has usado a menudo este mes. Alivian' : 'La has usado '+riesgo[0].f30+' veces este mes. Alivia')+' en el momento, pero suele mantener el pensamiento. '+esc(PT_EST[riesgo[0].id].cuando||"")+'</p></div>';
  if(usadas.length) h += '<div class="fz-cap-grid">'+usadas.map(function(s){
    var col = s.tipo==="riesgo" ? "var(--warn, #b5652a)" : "var(--accent)";
    return '<div class="fz-cap"><div class="fz-cap-h"><b>'+esc(s.n)+'</b><span class="fz-score">'+fzNum(s.E)+'</span></div>'+
      '<div class="fz-bars"><span>Eficacia</span><div class="fz-bar"><i style="width:'+(s.E*10)+'%;background:'+col+'"></i></div></div>'+
      '<div class="fz-tags">'+(s.tipo==="riesgo" ? '<span class="fz-tag is-apr">De riesgo</span>' : '')+'<span class="fz-tag is-conf">Usada '+s.usos+' '+(s.usos===1?'vez':'veces')+'</span></div></div>';
  }).join('')+'</div>';
  var nuevas = PT_ESTR.filter(function(s){ return s.tipo!=="riesgo" && !usadas.find(function(u){ return u.id===s.id; }); }).slice(0, 3);
  if(nuevas.length) h += '<p class="sub" style="margin-top:12px;">Aún no has probado: '+esc(nuevas.map(function(s){ return emLow(s.n); }).join(", "))+'. Tener varias estrategias te da más opciones.</p>';
  h += '</section>';

  var bien = con.filter(function(p){ return p.cls==="bien"; }).sort(function(a, b){ return b.C-a.C; }).slice(0, 5);
  if(bien.length){
    h += '<section class="card"><h3>Trampas que manejas bien</h3><p class="sub">Aquí ya sabes salir: recuerda cómo lo haces.</p><div class="fz-res-list">';
    bien.forEach(function(p){ h += '<div class="fz-res is-fort"><div class="fz-res-top"><b>'+esc(p.n)+'</b><span>'+fzNum(p.C)+'</span></div>'+(p.mejor ? '<p>Lo que mejor te funciona: <b>'+esc(emLow(PT_EST[p.mejor].n))+'</b>.</p>' : '')+'</div>'; });
    h += '</div></section>';
  }
  var hi = mem.logs.filter(function(l){ return fzDaysAgo(l.date, hoy)<30 && l.hi; }).map(function(l){ return l.hi.v; });
  if(hi.length){
    var pi = hi.filter(function(v){ return v===2; }).length/hi.length;
    h += '<section class="card"><h3>Hechos o interpretaciones</h3><p class="sub">De los pensamientos difíciles que revisaste este mes, reconociste como interpretación el <b>'+Math.round(pi*100)+' %</b>.</p>'+
      '<div class="em-meter"><i style="width:'+(pi*100)+'%;background:var(--accent)"></i><i style="flex:1;background:var(--warn, #b5652a)"></i></div>'+
      '<p class="sub">'+(pi>=.6 ? 'Cada vez separas mejor lo que pasa de lo que piensas de ello.' : 'Muchos pensamientos que parecen hechos son interpretaciones. Pregúntate: ¿lo vería igual cualquier persona?')+'</p></section>';
  }
  return h;
}

/* ---- Pintar y conectar ---- */
function renderDiarioPensamientos(){
  var view = ptView(), head = ptHeadHTML(view);
  function wireHead(){ wireSubnavDropdowns(); wireDiarioModuleTabs(renderDiarioPensamientos); wireFzDropdown(); }
  if(view==="comunidad"){
    $("#main").innerHTML = head + diarioModuleComunidadHTML("pensamientos");
    wireHead(); wireDiarioModuleComunidad("pensamientos","Pensamientos",renderDiarioPensamientos);
    return;
  }
  if(view==="actividades"){
    if(!state.icpMeditationCountsLoaded){
      $("#main").innerHTML = head + loadingOrStuckCard("Meditaciones", true); wireHead();
      setTimeout(function(){ if(state.activeTab==="diario" && state.diarioSubtab==="pensamientos" && ptView()==="actividades") renderDiarioPensamientos(); }, 1500);
      return;
    }
    diarioMedActividades(head, icpPruebaMeds("d_pt"), {}, wireHead, ptRerender, "pensamientos", ptView);
    return;
  }
  if(view==="libre"){
    /* Registro libre: el registro anterior de pensamientos (icpThoughts), con sus categorías. */
    if(!icpLoaded()){
      var el0 = state.subscribeStartedAt ? (Date.now()-state.subscribeStartedAt) : 0;
      $("#main").innerHTML = head + loadingOrStuckCard("Pensamientos", el0<=10000); wireHead();
      if(el0<=10000) setTimeout(function(){ if(state.activeTab==="diario" && state.diarioSubtab==="pensamientos" && !icpLoaded()) renderDiarioPensamientos(); }, 2000);
      return;
    }
    if(state.ptLibreCat){
      $("#main").innerHTML = head + '<div class="val-page"><button type="button" class="fz-link" id="pt-libre-back">'+iconSVG('chevronLeft',13)+' Volver al registro libre</button></div>' + icpPensamientosCategoriasHTML();
      wireHead(); wireICPPensamientosCategorias();
      var bk = document.getElementById('pt-libre-back'); if(bk) bk.addEventListener('click', function(){ state.ptLibreCat = false; renderDiarioPensamientos(); });
      return;
    }
    $("#main").innerHTML = head + '<div class="val-page"><section class="card"><p class="sub" style="margin:0;">Tu registro anterior de pensamientos: escribe un pensamiento, su categoría y su intensidad, y reformúlalo. <button type="button" class="fz-link" id="pt-libre-cat">Gestionar categorías</button></p></section></div>' + icpPensamientosHTML();
    wireHead(); wireICPPensamientos();
    var cb = document.getElementById('pt-libre-cat'); if(cb) cb.addEventListener('click', function(){ state.ptLibreCat = true; renderDiarioPensamientos(); });
    return;
  }
  if(view!=="descripcion" && !state.pensamientosModLoaded){
    var el = state.subscribeStartedAt ? (Date.now()-state.subscribeStartedAt) : 0;
    $("#main").innerHTML = head + loadingOrStuckCard("Pensamientos", el<=10000); wireHead();
    var rb = $('#retry-db-load'); if(rb) rb.addEventListener('click', function(){ initDb(); });
    if(el<=10000) setTimeout(function(){ if(state.activeTab==="diario" && state.diarioSubtab==="pensamientos" && !state.pensamientosModLoaded) renderDiarioPensamientos(); }, 1500);
    return;
  }
  if(view==="inicio"){
    $("#main").innerHTML = head + ptInicioHTML();
    wireHead(); wireDiarioInicioCarousels();
    return;
  }
  var body = view==="descripcion" ? ptDescripcionHTML() : view==="historia" ? ptHistoriaHTML() : view==="trampas" ? ptTrampasHTML() : view==="resultados" ? ptResultadosHTML() : ptHoyHTML();
  $("#main").innerHTML = head + '<div class="val-page fz-page pt-page is-'+view+'">'+body+'</div>';
  wireHead(); wirePensamientosMod();
}
function ptRerender(focusSel){
  var y = window.scrollY;
  renderDiarioPensamientos();
  tvScrollNow(y);
  if(focusSel){ var f = document.querySelector(focusSel); if(f) try{ f.focus({preventScroll:true}); }catch(x){} }
}
function ptAct(a, b, c){
  var mem = ptMem(), ck = ptCk(), nm = ptNm(), sel = '[data-pt="'+[a, b, c].filter(function(x){ return x!==undefined; }).join(':')+'"]';
  switch(a){
    case "tog":
      ck.q = ""; var i = ck.sel.indexOf(b);
      if(i>=0){ ck.sel.splice(i, 1); delete ck.d[b]; } else if(ck.sel.length<2) ck.sel.push(b);
      break;
    case "all": ck.all = b==="1"; break;
    case "b0": case "b1": case "c": (ck.d[b] = ck.d[b] || {t:""})[a] = +c; break;
    case "s": (ck.d[b] = ck.d[b] || {t:""}).s = c; break;
    case "hi": ck.hi = +b || null; break;
    case "edit":
      var l = mem.logs.find(function(x){ return x.date===fzToday(); }); if(!l) break;
      state.ptCk = ck = ptCkNew(); ck.editing = true; ck.hi = l.hi ? l.hi.v : null;
      ck.sel = l.pens.map(function(x){ return x.id; });
      l.pens.forEach(function(x){ ck.d[x.id] = {t:x.t||"", b0:x.b0, s:x.s, b1:x.b1, c:x.c}; });
      break;
    case "save":
      if(!ck.sel.length || !ck.sel.every(function(id){ var d = ck.d[id]; return d && d.b0 && d.s && d.b1 && d.c; })) return;
      var hoy = fzToday();
      mem.logs = mem.logs.filter(function(x){ return x.date!==hoy; });
      mem.logs.push({date:hoy, pens:ck.sel.map(function(id){ var d = ck.d[id]; return {id:id, t:String(d.t||"").trim(), b0:d.b0, s:d.s, b1:d.b1, c:d.c}; }), hi:ck.hi ? {id:ck.sel[0], v:ck.hi} : null});
      mem.logs.sort(function(x, y){ return x.date<y.date ? -1 : x.date>y.date ? 1 : 0; });
      ptPersist(); state.ptCk = ptCkNew(); tvToast("Registro guardado", "ok");
      renderDiarioPensamientos(); window.scrollTo(0, 0); return;
    case "nmk": nm.k = b; if(!PT_PROMPT[b].pen) nm.pen = null; if(!PT_PROMPT[b].estr) nm.estr = null; break;
    case "nmp": nm.pen = nm.pen===b ? null : b; break;
    case "nms": nm.estr = nm.estr===b ? null : b; break;
    case "addm":
      var P = PT_PROMPT[nm.k]; if((P.pen && !nm.pen) || (P.estrReq && !nm.estr)) return;
      var H = ptEnsureHist();
      H.moments.push({id:"m"+Date.now().toString(36), k:nm.k, t:String(nm.t||"").trim(), pen:nm.pen, estr:nm.estr, date:fzToday()});
      ptPersist(); state.ptNm = {k:nm.k, t:"", pen:null, estr:null}; tvToast("Recuerdo guardado", "ok"); break;
    case "delm":
      var H2 = ptEnsureHist(); H2.moments = H2.moments.filter(function(m){ return m.id!==b; }); ptPersist(); tvToast("Recuerdo eliminado"); ptRerender(); return;
    case "scan":
      var H3 = ptEnsureHist(), v = +c; if(H3.scan[b]===v) delete H3.scan[b]; else H3.scan[b] = v; ptPersistSoon(); break;
    case "sort": state.ptSort = b; break;
  }
  ptRerender(sel);
}
function wirePensamientosMod(){
  var root = document.querySelector('.pt-page'); if(!root) return;
  function bind(scope){ scope.querySelectorAll('[data-pt]').forEach(function(btn){ btn.addEventListener('click', function(){
    var p = btn.getAttribute('data-pt').split(':');
    if(p[0]==="delm"){ armDangerButton(btn, '¿Eliminar?', function(){ ptAct("delm", p[1]); }); return; }
    ptAct(p[0], p[1], p[2]);
  }); }); }
  bind(root);
  var q = root.querySelector('#pt-q');
  if(q) q.addEventListener('input', function(){
    ptCk().q = q.value;
    var box = document.getElementById('pt-chips-box'); if(box){ box.innerHTML = ptChipsListHTML(); bind(box); }
  });
  root.querySelectorAll('[data-pt-t]').forEach(function(inp){ inp.addEventListener('input', function(){ var id = inp.getAttribute('data-pt-t'); (ptCk().d[id] = ptCk().d[id] || {t:""}).t = inp.value; }); });
  var t = root.querySelector('#pt-nm-t'); if(t) t.addEventListener('input', function(){ ptNm().t = t.value; });
  root.querySelectorAll('[data-pt-intent]').forEach(function(inp){
    inp.addEventListener('input', function(){ ptMem().intents[inp.getAttribute('data-pt-intent')] = inp.value; ptPersistSoon(); });
    inp.addEventListener('change', function(){ tvToast("Plan guardado", "ok"); });
  });
}
function ptDiasCount(){ return ptMem().logs.length; }


