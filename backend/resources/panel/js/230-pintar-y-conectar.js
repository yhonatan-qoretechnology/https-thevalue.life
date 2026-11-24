/* ---- Pintar y conectar ---- */
function renderEmociones(){
  var view = emView(), head = emHeadHTML(view);
  function wireHead(){ wireSubnavDropdowns(); wireDiarioModuleTabs(renderEmociones); wireFzDropdown(); }
  if(view==="comunidad"){
    $("#main").innerHTML = head + diarioModuleComunidadHTML("emociones");
    wireHead(); wireDiarioModuleComunidad("emociones","Emociones",renderEmociones);
    return;
  }
  if(view==="actividades"){
    if(!state.icpMeditationCountsLoaded){
      $("#main").innerHTML = head + loadingOrStuckCard("Meditaciones", true); wireHead();
      setTimeout(function(){ if(state.activeTab==="diario" && state.diarioSubtab==="emociones" && emView()==="actividades") renderEmociones(); }, 1500);
      return;
    }
    if(!EMOCIONES_MEDITACIONES.some(function(g){ return g.id===state.creenciasActividadSel; })) state.creenciasActividadSel = EMOCIONES_MEDITACIONES[0].id;
    $("#main").innerHTML = head + medActividadesHTML(EMOCIONES_MEDITACIONES, EMOCIONES_MEDITACION_VIDEO);
    wireHead(); wireCreenciasActividades(emRerender);
    return;
  }
  if(view!=="descripcion" && !state.emocionesMemLoaded){
    var el = state.subscribeStartedAt ? (Date.now()-state.subscribeStartedAt) : 0;
    $("#main").innerHTML = head + loadingOrStuckCard("Emociones", el<=10000); wireHead();
    var rb = $('#retry-db-load'); if(rb) rb.addEventListener('click', function(){ initDb(); });
    if(el<=10000) setTimeout(function(){ if(state.activeTab==="diario" && state.diarioSubtab==="emociones" && !state.emocionesMemLoaded) renderEmociones(); }, 1500);
    return;
  }
  if(view==="inicio"){
    $("#main").innerHTML = head + emInicioHTML();
    wireHead(); wireDiarioInicioCarousels();
    return;
  }
  var body = view==="descripcion" ? emDescripcionHTML() : view==="test" ? emTestHTML() : view==="historia" ? emHistoriaHTML() : view==="emociones" ? emEmocionesHTML() : view==="resultados" ? emResultadosHTML() : emHoyHTML();
  $("#main").innerHTML = head + '<div class="val-page fz-page em-page is-'+view+'">'+body+'</div>';
  wireHead(); wireEmocionesMod();
}
function emRerender(focusSel){
  var y = window.scrollY;
  renderEmociones();
  tvScrollNow(y);
  if(focusSel){ var f = document.querySelector(focusSel); if(f) try{ f.focus({preventScroll:true}); }catch(x){} }
}
function emAct(a, b, c){
  var mem = emMem(), ck = emCk(), nm = emNm(), sel = '[data-em="'+[a, b, c].filter(function(x){ return x!==undefined; }).join(':')+'"]';
  switch(a){
    case "tog":
      ck.q = ""; var i = ck.sel.indexOf(b);
      if(i>=0){ ck.sel.splice(i, 1); delete ck.d[b]; } else if(ck.sel.length<2) ck.sel.push(b);
      break;
    case "all": ck.all = b==="1"; break;
    case "i": case "a": case "c": (ck.d[b] = ck.d[b] || {})[a] = +c; break;
    case "s": (ck.d[b] = ck.d[b] || {}).s = c; break;
    case "prop": ck.prop = +b || null; break;
    case "edit":
      var l = mem.logs.find(function(x){ return x.date===fzToday(); }); if(!l) break;
      state.emCk = ck = emCkNew(); ck.editing = true; ck.prop = l.prop ? l.prop.v : null;
      ck.sel = l.emos.map(function(x){ return x.id; });
      l.emos.forEach(function(x){ ck.d[x.id] = {i:x.i, s:x.s, a:x.a, c:x.c}; });
      break;
    case "save":
      if(!ck.sel.length || !ck.sel.every(function(id){ var d = ck.d[id]; return d && d.i && d.s && d.a && d.c; })) return;
      var hoy = fzToday();
      mem.logs = mem.logs.filter(function(x){ return x.date!==hoy; });
      mem.logs.push({date:hoy, emos:ck.sel.map(function(id){ var d = ck.d[id]; return {id:id, i:d.i, s:d.s, a:d.a, c:d.c}; }), prop:ck.prop ? {id:ck.sel[0], v:ck.prop} : null});
      mem.logs.sort(function(x, y){ return x.date<y.date ? -1 : x.date>y.date ? 1 : 0; });
      emPersist(); state.emCk = emCkNew(); tvToast("Registro guardado", "ok");
      if(typeof gamAward==="function") try{ gamAward("registro_emocion_"+hoy, gamXpValue("registro_emocion"), "Emoción registrada", "activity"); gamChallengesRefresh(); }catch(x){}
      renderEmociones(); window.scrollTo(0, 0); return;
    case "nmk": nm.k = b; if(!EM_PROMPT[b].emo) nm.emo = null; if(!EM_PROMPT[b].estr) nm.estr = null; break;
    case "nme": nm.emo = nm.emo===b ? null : b; break;
    case "nms": nm.estr = nm.estr===b ? null : b; break;
    case "addm":
      var P = EM_PROMPT[nm.k]; if((P.emo && !nm.emo) || (P.estrReq && !nm.estr)) return;
      var H = emEnsureHist();
      var ex = nm.editId ? H.moments.find(function(m){ return m.id===nm.editId; }) : null;
      if(ex){ ex.k = nm.k; ex.t = String(nm.t||"").trim(); ex.emo = nm.emo; ex.estr = nm.estr; }
      else H.moments.push({id:"m"+Date.now().toString(36), k:nm.k, t:String(nm.t||"").trim(), emo:nm.emo, estr:nm.estr, date:fzToday()});
      emPersist(); state.emNm = {k:nm.k, t:"", emo:null, estr:null}; tvToast(ex ? "Recuerdo actualizado" : "Recuerdo guardado", "ok"); break;
    case "edm":
      var me = emEnsureHist().moments.find(function(m){ return m.id===b; }); if(!me) return;
      state.emNm = {k:me.k, t:me.t||"", emo:me.emo||null, estr:me.estr||null, editId:me.id};
      emRerender(); var cardEd = document.getElementById('em-nm-card'); if(cardEd) cardEd.scrollIntoView({behavior:'smooth', block:'start'}); return;
    case "cancm": state.emNm = {k:nm.k, t:"", emo:null, estr:null}; break;
    case "tsc": var dr = emTestDr(), tv = +c; if(dr[b]===tv) delete dr[b]; else dr[b] = tv; break;
    case "tclr": state.emTestDr = {}; break;
    case "tcopy": var tc = emTests()[+b]; if(tc) state.emTestDr = JSON.parse(JSON.stringify(tc.scan)); emRerender(); window.scrollTo(0, 0); return;
    case "tsend":
      var drs = emTestDr(); if(!Object.keys(drs).length) return;
      var HT = emEnsureHist(), tl = emTests(), now = new Date();
      tl.push({date:fzToday(), at:String(now.getHours()).padStart(2,"0")+":"+String(now.getMinutes()).padStart(2,"0"), scan:JSON.parse(JSON.stringify(drs))});
      HT.tests = tl; HT.scan = JSON.parse(JSON.stringify(drs)); HT.date = fzToday();
      emPersist(); state.emTestDr = {}; tvToast("Test enviado. Puedes repetirlo cuando quieras", "ok");
      renderEmociones(); window.scrollTo(0, 0); return;
    case "delm":
      var H2 = emEnsureHist(); H2.moments = H2.moments.filter(function(m){ return m.id!==b; }); emPersist(); tvToast("Recuerdo eliminado"); emRerender(); return;
    case "scan":
      var H3 = emEnsureHist(), v = +c; if(H3.scan[b]===v) delete H3.scan[b]; else H3.scan[b] = v; emPersistSoon(); break;
    case "sort": state.emSort = b; break;
  }
  emRerender(sel);
}
function wireEmocionesMod(){
  var root = document.querySelector('.em-page'); if(!root) return;
  root.querySelectorAll('[data-em]').forEach(function(btn){ btn.addEventListener('click', function(){
    var p = btn.getAttribute('data-em').split(':');
    if(p[0]==="delm"){ armDangerButton(btn, '· ¿Seguro?', function(){ emAct("delm", p[1]); }); return; }
    emAct(p[0], p[1], p[2]);
  }); });
  var q = root.querySelector('#em-q');
  if(q) q.addEventListener('input', function(){
    emCk().q = q.value;
    var box = document.getElementById('em-chips-box'); if(box){ box.innerHTML = emChipsListHTML(); box.querySelectorAll('[data-em]').forEach(function(btn){ btn.addEventListener('click', function(){ var p = btn.getAttribute('data-em').split(':'); emAct(p[0], p[1], p[2]); }); }); }
  });
  var t = root.querySelector('#em-nm-t'); if(t) t.addEventListener('input', function(){ emNm().t = t.value; });
  root.querySelectorAll('[data-em-intent]').forEach(function(inp){
    inp.addEventListener('input', function(){ emMem().intents[inp.getAttribute('data-em-intent')] = inp.value; emPersistSoon(); });
    inp.addEventListener('change', function(){ tvToast("Plan guardado", "ok"); });
  });
}


/* ================= TAREAS DIARIAS: PERDÓN ================= */
var PERDON_EMOCIONES_NEGATIVAS = ["Rabia","Tristeza","Decepción","Frustración","Miedo","Humillación","Resentimiento","Culpa"];
var PERDON_MEDITACION_ETAPAS = [
  { title:"Visualiza a la persona", html:
      '<p>Cierra los ojos e imagina frente a ti a la persona que deseas perdonar.</p>'+
      '<p>Visualízala con claridad, como si estuviera sentada delante de ti. Observa su rostro, su expresión y su presencia.</p>'+
      '<p>No intentes modificar lo que sientes. Simplemente reconoce que esa persona está ahí.</p>' },
  { title:"Expón tu caso, como si estuvieras en un tribunal", html:
      '<p>Imagina que estás en una corte y tienes la oportunidad de presentar tu caso. Explícale qué sucedió desde tu perspectiva:</p>'+
      '<ul style="margin:0 0 10px;padding-left:18px;"><li>¿Qué hizo o dijo esa persona?</li><li>¿Qué situación te causó dolor?</li><li>¿Por qué consideras que lo que ocurrió fue injusto?</li><li>¿Qué te habría gustado que hiciera de otra manera?</li></ul>'+
      '<p>Expresa libremente lo que piensas y sientes. No tienes que justificarte ni suavizar tu versión.</p>' },
  { title:"Explica los valores afectados y las emociones negativas generadas", html:
      '<p>Identifica qué valores personales sentiste que fueron vulnerados. Por ejemplo:</p>'+
      '<ul style="margin:0 0 10px;padding-left:18px;"><li>Respeto.</li><li>Honestidad.</li><li>Confianza.</li><li>Lealtad.</li><li>Amor.</li><li>Justicia.</li><li>Libertad.</li><li>Reconocimiento.</li></ul>'+
      '<p>Después, identifica las emociones que esa experiencia generó en ti:</p>'+
      '<ul style="margin:0 0 10px;padding-left:18px;"><li>Rabia.</li><li>Tristeza.</li><li>Decepción.</li><li>Frustración.</li><li>Miedo.</li><li>Humillación.</li><li>Resentimiento.</li><li>Culpa.</li></ul>'+
      '<p>Reconoce cómo te afectó emocionalmente y qué consecuencias tuvo en tu vida.</p>' },
  { title:"Escucha su versión", html:
      '<p>Ahora viene una de las partes más importantes y posiblemente más difíciles.</p>'+
      '<p>Imagina que la otra persona tiene la oportunidad de hablar y explicar su versión de los acontecimientos. Escúchala sin interrumpir, sin juzgar y sin preparar mentalmente una respuesta. Intenta comprender:</p>'+
      '<ul style="margin:0 0 10px;padding-left:18px;"><li>¿Qué pudo estar pensando?</li><li>¿Qué estaba viviendo en ese momento?</li><li>¿Qué miedos, creencias o heridas pudieron influir en su comportamiento?</li><li>¿Cómo interpretó ella lo sucedido?</li><li>¿Qué pudo haberla llevado a actuar de esa manera?</li></ul>'+
      '<p>No significa que tengas que estar de acuerdo con su comportamiento. Se trata de abrirte a comprender una perspectiva diferente de la tuya.</p>' },
  { title:"Perdona y abraza", html:
      '<p>Cuando hayas escuchado su versión, imagina que puedes mirarla desde una perspectiva diferente.</p>'+
      '<p>Reconoce su humanidad y comprende que, al igual que tú, es una persona con experiencias, limitaciones, miedos y errores. Ahora dile mentalmente:</p>'+
      '<p style="font-family:var(--font-display);font-style:italic;">"Te perdono por lo sucedido. Decido dejar de cargar con este resentimiento. No necesito justificar lo que pasó, pero tampoco quiero seguir permitiendo que esta experiencia controle mis emociones."</p>'+
      '<p>Imagina que te acercas y la abrazas. Siente cómo liberas progresivamente la rabia, el dolor y el resentimiento.</p>' },
  { title:"Repite el ejercicio hasta liberar la carga emocional", html:
      '<p>Vuelve a realizar el proceso tantas veces como sea necesario. En cada repetición, vuelve a visualizar a la persona, presenta tu caso, expresa los valores afectados, escucha su versión y vuelve a perdonar.</p>'+
      '<p>Evalúa la intensidad de tus emociones negativas en una escala del 1 al 10.</p>' }
];
var PERDON_MEDITACION_VIDEO = null; // ruta en dev/Assets cuando se suba el video (mp4), ej. "dev/Assets/PerdonMeditacion.mp4"
function perdonMeditacionHTML(){
  var html = '<div class="card" style="grid-column:1/-1;">'+
    (PERDON_MEDITACION_VIDEO ?
      '<video controls preload="metadata" style="width:100%;border-radius:var(--radius-md);display:block;background:#000;" src="'+esc(PERDON_MEDITACION_VIDEO)+'"></video>'
      : '<div class="state-icon" style="margin:0 auto 10px;">'+iconSVG('play',22)+'</div>'+
        '<p class="sub" style="text-align:center;margin:0;">Video de la meditación guiada — próximamente.</p>'
    )+
  '</div>';
  html += '<div class="card">'+
    '<h2 style="margin:0 0 8px;">Meditación para perdonar</h2>'+
    '<p class="sub" style="margin:0 0 10px;"><strong>Objetivo:</strong> liberar progresivamente las emociones negativas asociadas a una persona o experiencia, comprender diferentes perspectivas y recuperar la tranquilidad emocional.</p>'+
    '<p class="sub" style="margin:0;">La práctica consiste en visualizar a la persona con la que existe un conflicto y mantener un diálogo imaginario estructurado en el que ambas partes tienen la oportunidad de expresar su versión. Se repite el ejercicio hasta reducir la intensidad emocional negativa.</p>'+
  '</div>';
  html += '<div class="card"><h2 style="margin:0 0 10px;">Las 6 etapas de la meditación</h2><div class="stack" style="gap:16px;">'+
    PERDON_MEDITACION_ETAPAS.map(function(e,i){
      return '<div class="row" style="gap:10px;align-items:flex-start;">'+
        '<span class="status-chip trabajando" style="flex:none;">'+(i+1)+'</span>'+
        '<div style="flex:1;min-width:0;"><strong style="font-size:13.5px;">'+esc(e.title)+'</strong><div class="sub" style="margin-top:6px;font-size:13px;line-height:1.6;">'+e.html+'</div></div>'+
      '</div>';
    }).join('')+
  '</div></div>';
  html += '<div class="card" style="text-align:center;">'+
    '<p style="font-family:var(--font-display);font-style:italic;font-size:14.5px;line-height:1.55;margin:0 0 8px;">"Perdonar no es cambiar lo que sucedió. Es cambiar la relación emocional que tienes con aquello que sucedió."</p>'+
    '<p class="sub" style="margin:0;">El propósito es dejar de vivir atado emocionalmente al pasado y recuperar la libertad de decidir cómo quieres vivir tu presente.</p>'+
  '</div>';
  return html;
}
function perdonEmocionesChipsHTML(itemId, selected){
  selected = selected||[];
  return '<div class="mv-chips">'+PERDON_EMOCIONES_NEGATIVAS.map(function(v){
    var on = selected.indexOf(v)>=0;
    return '<button type="button" class="mv-chip'+(on?' active':'')+'" data-pd-emocion-toggle="'+esc(itemId)+'|'+esc(v)+'">'+(on?iconSVG('check',11):'')+'<span>'+esc(v)+'</span></button>';
  }).join('')+'</div>';
}
function perdonListHTML(){
  var items = state.forgivenessItems.slice().sort(function(a,b){ return (b.createdAt||"").localeCompare(a.createdAt||""); });
  return '<div class="card">'+
    (items.length ? '<div class="stack">' + items.map(function(it){
      var log = (it.log||[]).slice().sort(function(a,b){return a.date.localeCompare(b.date);});
      var series = log.map(function(l){return l.value;});
      var first = log.length ? log[0] : null;
      var deltaTxt = (log.length>1) ? ('Desde '+fmtDateLong(first.date)+': '+first.value+' → '+it.level+'/10') : '';
      return '<div class="value-item">'+
        '<div class="belief-cell-label" style="margin-bottom:4px;">¿Qué necesito perdonar?</div>'+
        '<textarea data-pd-text-edit="'+it.id+'" style="min-height:48px;margin-bottom:8px;" placeholder="¿Qué necesito perdonar?">'+esc(it.text||"")+'</textarea>'+
        '<div class="belief-cell-label" style="margin-bottom:4px;">¿A quién debo perdonar?</div>'+
        '<input type="text" data-pd-who-edit="'+it.id+'" style="margin-bottom:10px;" placeholder="¿A quién debo perdonar?" value="'+esc(it.who||"")+'">'+
        '<div class="belief-cell-label" style="margin-bottom:4px;">¿Qué valor sientes que te afecta?</div>'+
        '<select data-pd-value-edit="'+it.id+'" style="margin-bottom:10px;">'+
          '<option value=""'+(!it.valueAfectado?' selected':'')+'>Selecciona un valor...</option>'+
          VALUES.map(function(v){ return '<option value="'+esc(v)+'"'+(it.valueAfectado===v?' selected':'')+'>'+esc(v)+'</option>'; }).join('')+
        '</select>'+
        '<div class="belief-cell-label" style="margin-bottom:6px;">¿Cuáles son las emociones negativas que sientes?</div>'+
        perdonEmocionesChipsHTML(it.id, it.emocionesNegativas)+
        '<div class="row between" style="gap:10px;align-items:center;margin-top:12px;margin-bottom:2px;"><span style="font-size:12px;color:var(--muted);">Nivel de dolor-sufrimiento: <span data-pd-level-out="'+it.id+'">'+it.level+'</span>/10</span><input type="range" min="0" max="10" value="'+it.level+'" data-pd-level-edit="'+it.id+'" style="flex:1;"></div>'+
        '<div class="row between" style="margin-bottom:4px;"><span style="font-size:11px;color:var(--muted);">0 · Mínimo</span><span style="font-size:11px;color:var(--muted);">10 · Máximo</span></div>'+
        (deltaTxt ? '<p class="sub" style="margin:4px 0 8px;">'+esc(deltaTxt)+'</p>' : '')+
        (series.length>1 ? sparklineSVG(series,0,10,'var(--accent)',260,36) : '')+
        '<button type="button" class="btn ghost danger" data-pd-del="'+it.id+'" style="margin-top:8px;">'+iconSVG('close',13)+' Eliminar</button>'+
      '</div>';
    }).join('') + '</div>' : '<p class="sub" style="text-align:center;">Todavía no registras nada que perdonar. Añade lo primero que quieras trabajar.</p>')+
    '<div class="stack" style="margin-top:14px;gap:8px;">'+
      '<div class="belief-cell-label">¿Qué necesito perdonar?</div>'+
      '<input type="text" id="pd-new-text" placeholder="¿Qué necesito perdonar?" value="'+esc(state.perdonNewDraft.text||"")+'">'+
      '<div class="belief-cell-label" style="margin-top:2px;">¿A quién debo perdonar?</div>'+
      '<input type="text" id="pd-new-who" placeholder="¿A quién debo perdonar?" value="'+esc(state.perdonNewDraft.who||"")+'">'+
      '<div class="belief-cell-label" style="margin-top:2px;">¿Qué valor sientes que te afecta?</div>'+
      '<select id="pd-new-value">'+
        '<option value=""'+(!state.perdonNewDraft.valueAfectado?' selected':'')+'>Selecciona un valor...</option>'+
        VALUES.map(function(v){ return '<option value="'+esc(v)+'"'+(state.perdonNewDraft.valueAfectado===v?' selected':'')+'>'+esc(v)+'</option>'; }).join('')+
      '</select>'+
      '<div class="belief-cell-label" style="margin-top:4px;">¿Cuáles son las emociones negativas que sientes?</div>'+
      perdonEmocionesChipsHTML("__new__", state.perdonNewDraft.emocionesNegativas)+
      '<div class="row between" style="gap:10px;align-items:center;margin-top:10px;margin-bottom:2px;"><span style="font-size:12px;color:var(--muted);">Nivel de dolor-sufrimiento: <span id="pd-new-level-out">'+state.perdonNewDraft.level+'</span>/10</span><input type="range" min="0" max="10" value="'+state.perdonNewDraft.level+'" id="pd-new-level" style="flex:1;"></div>'+
      '<div class="row between" style="margin-bottom:4px;"><span style="font-size:11px;color:var(--muted);">0 · Mínimo</span><span style="font-size:11px;color:var(--muted);">10 · Máximo</span></div>'+
      '<button type="button" class="btn" id="pd-add" style="width:100%;">+ Añadir</button>'+
    '</div>'+
  '</div>';
}
/* ---- Perdón → Consolidado: las personas que has puesto, con todo lo de cada una junto, y la
   intensidad de la emoción (nivel de dolor-sufrimiento, de 0 a 10) en barras agrupadas por persona.
   La raya sobre cada barra marca el nivel con el que empezaste. ---- */
var PD_BAND_LABEL = {lo:"Leve (0 a 3)", mid:"Moderada (4 a 6)", hi:"Intensa (7 a 10)"};
function pdWhoKey(w){ return String(w||"").trim().toLowerCase().replace(/\s+/g," "); }
function pdStartLevel(it){
  var log = (it.log||[]).slice().sort(function(a,b){ return String(a.date).localeCompare(String(b.date)); });
  return log.length ? (+log[0].value||0) : (+it.level||0);
}
function pdBand(v){ return v>=7 ? 'hi' : (v>=4 ? 'mid' : 'lo'); }
function pdNum(v){ return (Math.round(v*10)/10).toString().replace('.',','); }
function pdGroups(){
  var map = {}, order = [];
  state.forgivenessItems.forEach(function(it){
    var k = pdWhoKey(it.who) || "__sin__";
    if(!map[k]){ map[k] = {key:k, names:{}, items:[]}; order.push(k); }
    var nm = String(it.who||"").trim(); if(nm) map[k].names[nm] = (map[k].names[nm]||0)+1;
    map[k].items.push(it);
  });
  return order.map(function(k){
    var g = map[k];
    g.name = k==="__sin__" ? "Sin persona" : (Object.keys(g.names).sort(function(a,b){ return g.names[b]-g.names[a]; })[0]);
    g.items.sort(function(a,b){ return String(a.createdAt||"").localeCompare(String(b.createdAt||"")); });
    g.avg = g.items.reduce(function(s,it){ return s+(+it.level||0); }, 0)/g.items.length;
    g.start = g.items.reduce(function(s,it){ return s+pdStartLevel(it); }, 0)/g.items.length;
    return g;
  }).sort(function(a,b){
    return ((a.key==="__sin__")-(b.key==="__sin__")) || (b.items.length-a.items.length) || (b.avg-a.avg) || a.name.localeCompare(b.name);
  });
}
function pdConsolidadoChartSVG(groups){
  var barW = 28, gapIn = 8, gapGroup = 28, padL = 42, padR = 16, padT = 26, padB = 62;
  function gw(g){ return g.items.length*barW + (g.items.length-1)*gapIn; }
  function slot(g){ return Math.max(gw(g), 112); }   // hueco mínimo: el nombre de la persona cabe sin pisar al vecino
  var content = groups.reduce(function(s,g){ return s+slot(g)+gapGroup; }, 0);
  var W = Math.max(760, padL+content+padR), H = 340, plotH = H-padT-padB;
  function Y(v){ return padT + (10-v)/10*plotH; }
  var y0 = Y(0);
  var svg = '<svg viewBox="0 0 '+W+' '+H+'" class="pd-svg" style="min-width:'+Math.round(W*0.72)+'px;max-width:'+Math.round(W*1.2)+'px" role="img" aria-label="Intensidad de la emoción por persona, de 0 a 10">';
  for(var v=0; v<=10; v+=2){
    svg += '<line x1="'+padL+'" y1="'+Y(v)+'" x2="'+(W-padR)+'" y2="'+Y(v)+'" class="pd-grid'+(v===0?' is-base':'')+'"/>'+
           '<text x="'+(padL-10)+'" y="'+(Y(v)+4)+'" class="pd-ylab" text-anchor="end">'+v+'</text>';
  }
  var x = padL + Math.max(0, (W-padL-padR-content)/2) + gapGroup/2;
  groups.forEach(function(g, gi){
    var w = gw(g), sw = slot(g), bx0 = x + (sw-w)/2;
    svg += '<rect x="'+(x-gapGroup/2+4)+'" y="'+(padT-10)+'" width="'+(sw+gapGroup-8)+'" height="'+(plotH+10)+'" rx="12" class="pd-band'+(gi%2?' is-alt':'')+'"/>';
    g.items.forEach(function(it, i){
      var lv = Math.max(0, Math.min(10, +it.level||0)), st = pdStartLevel(it), bx = bx0 + i*(barW+gapIn);
      var top = Y(lv), h = Math.max(3, y0-top), band = pdBand(lv);
      var tip = g.name+' · '+(it.text||'Sin descripción')+' — Hoy: '+lv+'/10'+(st!==lv ? ' · Al empezar: '+st+'/10' : '')+((it.emocionesNegativas||[]).length ? ' · '+it.emocionesNegativas.join(', ') : '');
      svg += '<g class="pd-bar-g" tabindex="0" role="img" aria-label="'+esc(tip)+'"><title>'+esc(tip)+'</title>'+
        '<rect x="'+bx+'" y="'+(y0-h)+'" width="'+barW+'" height="'+h+'" rx="6" class="pd-bar is-'+band+'"/>'+
        '<text x="'+(bx+barW/2)+'" y="'+(y0-h-7)+'" class="pd-val" text-anchor="middle">'+lv+'</text>'+
        (st!==lv ? '<line x1="'+(bx-4)+'" y1="'+Y(st)+'" x2="'+(bx+barW+4)+'" y2="'+Y(st)+'" class="pd-start"/>' : '')+
      '</g>';
    });
    var short = g.name.length>15 ? g.name.slice(0,14)+'…' : g.name;
    svg += '<text x="'+(x+sw/2)+'" y="'+(y0+22)+'" class="pd-xlab" text-anchor="middle">'+esc(short)+'</text>'+
           '<text x="'+(x+sw/2)+'" y="'+(y0+39)+'" class="pd-xsub" text-anchor="middle">'+g.items.length+' '+(g.items.length===1?'cosa':'cosas')+'</text>';
    x += sw + gapGroup;
  });
  return svg + '</svg>';
}
function perdonConsolidadoHTML(){
  var items = state.forgivenessItems;
  var head = '<section class="card pd-cons-head"><h2>Tu consolidado</h2>'+
    '<p class="sub" style="margin:2px 0 0;">Las personas que has puesto, lo que trabajas con cada una y la intensidad de la emoción hoy, de 0 a 10.</p>';
  if(!items.length){
    return head + '<div class="ll-empty">'+iconSVG('users',28)+'<p>Aún no hay nada en tu consolidado. Cuando registres lo que quieres perdonar y a quién, aparecerá aquí agrupado por persona.</p>'+
      '<button type="button" class="btn primary" data-diario-module-tab="registro">'+iconSVG('edit',14)+'<span>Ir a Registro</span></button></div></section>';
  }
  var groups = pdGroups();
  var named = groups.filter(function(g){ return g.key!=="__sin__"; }).length;
  var avg = items.reduce(function(s,it){ return s+(+it.level||0); }, 0)/items.length;
  var avgStart = items.reduce(function(s,it){ return s+pdStartLevel(it); }, 0)/items.length;
  var delta = avg-avgStart;
  head += '<div class="pd-stats">'+
      '<div class="pd-stat"><b>'+named+'</b><span>'+(named===1?'persona':'personas')+'</span></div>'+
      '<div class="pd-stat"><b>'+items.length+'</b><span>'+(items.length===1?'cosa por perdonar':'cosas por perdonar')+'</span></div>'+
      '<div class="pd-stat"><b>'+pdNum(avg)+'<small>/10</small></b><span>intensidad media hoy</span></div>'+
      '<div class="pd-stat"><b class="'+(delta<0?'is-down':(delta>0?'is-up':''))+'">'+(delta>0?'+':(delta<0?'−':''))+pdNum(Math.abs(delta))+'</b><span>desde que empezaste</span></div>'+
    '</div>'+
  '</section>';
  var chart = '<section class="card pd-chart-card"><div class="pd-chart-head"><h3>Intensidad por persona</h3>'+
      '<div class="pd-legend" aria-hidden="true"><span><i class="is-lo"></i>'+PD_BAND_LABEL.lo+'</span><span><i class="is-mid"></i>'+PD_BAND_LABEL.mid+'</span><span><i class="is-hi"></i>'+PD_BAND_LABEL.hi+'</span><span><i class="is-start"></i>Al empezar</span></div></div>'+
      '<div class="ll-scroll">'+pdConsolidadoChartSVG(groups)+'</div>'+
      '<p class="pd-note">Cada barra es una cosa que trabajas con esa persona. Cuanto más baja, menos te pesa.</p>'+
    '</section>';
  var people = '<div class="pd-people">'+groups.map(function(g){
    var d = g.avg-g.start;
    return '<article class="card pd-person" data-pd-person="'+esc(g.key)+'">'+
      '<header><span class="pd-avatar" aria-hidden="true">'+esc(g.key==="__sin__" ? "?" : g.name.charAt(0).toUpperCase())+'</span>'+
        '<div class="pd-person-t"><h3>'+esc(g.name)+'</h3><span>'+g.items.length+' '+(g.items.length===1?'cosa':'cosas')+' · intensidad media '+pdNum(g.avg)+'/10'+
          (Math.abs(d)>=0.05 ? ' · <b class="'+(d<0?'is-down':'is-up')+'">'+(d<0?'bajó ':'subió ')+pdNum(Math.abs(d))+'</b>' : '')+'</span></div></header>'+
      '<ul class="pd-things">'+g.items.map(function(it){
        var lv = +it.level||0, st = pdStartLevel(it), band = pdBand(lv);
        var meta = [it.valueAfectado||""].concat(it.emocionesNegativas||[]).filter(Boolean);
        return '<li><span class="pd-lvl is-'+band+'" title="Intensidad hoy">'+lv+'</span>'+
          '<div class="pd-thing"><p>'+esc(it.text||"Sin descripción")+'</p>'+
            (meta.length ? '<div class="pd-chips">'+meta.map(function(m, i){ return '<span class="pd-chip'+(i===0 && it.valueAfectado ? ' is-value' : '')+'">'+esc(m)+'</span>'; }).join('')+'</div>' : '')+
            (st!==lv ? '<span class="pd-trend">Empezaste en '+st+' · hoy '+lv+'</span>' : '')+
          '</div></li>';
      }).join('')+'</ul>'+
    '</article>';
  }).join('')+'</div>';
  return head + chart + people;
}
// Progreso real (%) y lección actual de un programa de LESSON_PROGRAMS — usado por las tarjetas
// de progreso de las filas "Inicio" (Creencias, Perdón, ...) que enlazan a su curso en ICP.
function icpLessonProgressPct(programKey){
  if(programKey==="creencias") return ICR.stats().pct;
  if(programKey==="perdonIcp") return IPD.stats().pct;
  if(programKey==="mapaVida") return IMV.stats().pct;
  if(programKey==="valores") return IVL.stats().pct;
  if(programKey==="capacidades") return ICF.stats().pct;
  if(programKey==="emocionesIcp") return IEM.stats().pct;
  if(programKey==="gratitudIcp") return IGR.stats().pct;
  if(programKey==="abundanciaIcp") return IAB.stats().pct;
  if(programKey==="visualizacionIcp") return IVZ.stats().pct;
  if(programKey==="proposito") return IPP.stats().pct;
  var cfg = LESSON_PROGRAMS[programKey];
  if(!cfg) return 0;
  var total = cfg.lessonsFlat.length;
  var completed = cfg.lessonsFlat.filter(function(l){
    var done = lpTasksDoneFor(cfg, l.id, l.tareas.length);
    return l.tareas.length>0 && done.every(Boolean);
  }).length;
  return total ? Math.round(completed/total*100) : 0;
}
function icpLessonCurrentId(programKey){
  var cfg = LESSON_PROGRAMS[programKey];
  var current = cfg.lessonsFlat.find(function(l){
    var done = lpTasksDoneFor(cfg, l.id, l.tareas.length);
    return !done.every(Boolean);
  }) || cfg.lessonsFlat[cfg.lessonsFlat.length-1];
  return current.id;
}
// Click genérico de una tarjeta de progreso "Inicio" → salta a la lección actual de ese curso en ICP.
function wireInicioProgressGo(cardId, programKey, applyFn){
  var btn = $('[data-inicio-progress-go="'+cardId+'"]');
  if(!btn) return;
  btn.addEventListener('click', function(){
    state.activeTab = "icp";
    applyFn(icpLessonCurrentId(programKey));
    renderAll();
  });
}
// "Inicio" es la pestaña por defecto de Perdón (antes de Actividad), igual que en Creencias; y
// Comunidad pasa de pestaña de texto a ícono arriba a la derecha (mismo patrón que Creencias).
function perdonModuleView(){
  var key = "diarioSubtab:"+state.diarioSubtab;
  if(state.diarioModuleViewBySubtab && Object.prototype.hasOwnProperty.call(state.diarioModuleViewBySubtab, key)){
    return state.diarioModuleViewBySubtab[key];
  }
  return "inicio";
}
var PERDON_INICIO_IMG = { actividad:null, registro:null };
function perdonInicioHTML(){
  var navCards = [
    {id:"actividad", label:"Actividad", icon:"play", color:"#A98BE0", img:PERDON_INICIO_IMG.actividad},
    {id:"registro", label:"Registro", icon:"edit", color:"#D3C5F1", img:PERDON_INICIO_IMG.registro},
    {id:"consolidado", label:"Consolidado", icon:"chart", color:"#6A47B8", img:null}
  ];
  var progressCard = {id:"perdonIcp", label:"Índice de crecimiento personal", icon:"heart", color:"#8E6AD6", pct:icpLessonProgressPct("perdonIcp")};
  var cardsHTML = navCards.map(diarioInicioNavCardHTML).join('') + diarioInicioProgressCardHTML(progressCard);
  return diarioInicioCarouselHTML(cardsHTML, "perdon");
}
function wirePerdonInicioProgress(){
  wireInicioProgressGo("perdonIcp", "perdonIcp", function(){
    state.icpSubtab = "perdonIcp";
    IPD.openLesson(IPD.stats().current);
  });
}
function perdonHeadHTML(){
  var view = perdonModuleView();
  var tabs = [{id:"inicio", label:"Inicio"},{id:"actividad", label:"Actividad"},{id:"registro", label:"Registro"},{id:"consolidado", label:"Consolidado"}];
  return '<div class="card icp-greeting-card">'+
    '<div class="row between" style="align-items:flex-start;gap:14px;">'+
      '<div><h1 class="icp-greeting-title">Hola, '+esc(profileDisplayName())+'</h1>'+
        '<p class="sub" style="margin:6px 0 0;">Bienvenido a tu perdón.</p></div>'+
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
function renderPerdonLegacy(){
  var view = perdonModuleView();
  var pdTitle = perdonHeadHTML();
  if(view==="inicio"){
    $("#main").innerHTML = pdTitle + perdonInicioHTML();
    wireSubnavDropdowns();
    wireDiarioModuleTabs(renderPerdon);
    wirePerdonInicioProgress();
    wireDiarioInicioCarousels();
    return;
  }
  if(view==="comunidad"){
    $("#main").innerHTML = pdTitle + diarioModuleComunidadHTML("perdon");
    wireSubnavDropdowns();
    wireDiarioModuleTabs(renderPerdon);
    wireDiarioModuleComunidad("perdon","Perdón",renderPerdon);
    return;
  }
  if(view==="actividad"){
    $("#main").innerHTML = pdTitle + perdonMeditacionHTML();
    wireSubnavDropdowns();
    wireDiarioModuleTabs(renderPerdon);
    return;
  }
  if(!state.forgivenessItemsLoaded){
    var elapsedF = state.subscribeStartedAt ? (Date.now()-state.subscribeStartedAt) : 0;
    $("#main").innerHTML = pdTitle + loadingOrStuckCard("Perdón", elapsedF<=10000);
    wireSubnavDropdowns();
    wireDiarioModuleTabs(renderPerdon);
    var rbF = $('#retry-db-load'); if(rbF) rbF.addEventListener('click', function(){ initDb(); });
    if(elapsedF<=10000) setTimeout(function(){ if(state.activeTab==="diario" && state.diarioSubtab==="perdon" && !state.forgivenessItemsLoaded) renderPerdon(); }, 2000);
    return;
  }
  if(view==="consolidado"){
    $("#main").innerHTML = pdTitle + '<div class="pd-cons" style="grid-column:1 / -1;">'+perdonConsolidadoHTML()+'</div>';
    wireSubnavDropdowns();
    wireDiarioModuleTabs(renderPerdon);
    return;
  }
  var html = pdTitle + perdonListHTML();
  $("#main").innerHTML = html;
  wireSubnavDropdowns();
  wireDiarioModuleTabs(renderPerdon);
  wirePerdon();
}
function wirePerdon(){
  $all('[data-pd-text-edit]').forEach(function(ta){
    ta.addEventListener('input', debounce(function(){
      var id=ta.getAttribute('data-pd-text-edit');
      var it=state.forgivenessItems.find(function(x){return x.id===id;});
      if(!it) return;
      it.text=ta.value;
      if(state.db) uColl("forgivenessItems").doc(id).update({text:ta.value}).catch(function(err){ uColl("forgivenessItems").doc(id).set(it); });
    },500));
  });
  $all('[data-pd-who-edit]').forEach(function(inp){
    inp.addEventListener('input', debounce(function(){
      var id=inp.getAttribute('data-pd-who-edit');
      var it=state.forgivenessItems.find(function(x){return x.id===id;});
      if(!it) return;
      it.who=inp.value;
      if(state.db) uColl("forgivenessItems").doc(id).update({who:inp.value}).catch(function(err){ uColl("forgivenessItems").doc(id).set(it); });
    },500));
  });
  $all('[data-pd-value-edit]').forEach(function(sel){
    sel.addEventListener('change', function(){
      var id=sel.getAttribute('data-pd-value-edit');
      var it=state.forgivenessItems.find(function(x){return x.id===id;});
      if(!it) return;
      it.valueAfectado=sel.value;
      if(state.db) uColl("forgivenessItems").doc(id).update({valueAfectado:sel.value}).catch(function(err){ uColl("forgivenessItems").doc(id).set(it); });
    });
  });
  $all('[data-pd-emocion-toggle]').forEach(function(btn){
    btn.addEventListener('click', function(){
      var parts = btn.getAttribute('data-pd-emocion-toggle').split('|');
      var id = parts[0], val = parts[1];
      if(id==="__new__"){
        var newArr = (state.perdonNewDraft.emocionesNegativas||[]).slice();
        var newIdx = newArr.indexOf(val);
        if(newIdx>=0) newArr.splice(newIdx,1); else newArr.push(val);
        state.perdonNewDraft.emocionesNegativas = newArr;
        renderPerdon();
        return;
      }
      var it = state.forgivenessItems.find(function(x){return x.id===id;});
      if(!it) return;
      var arr = (it.emocionesNegativas||[]).slice();
      var idx = arr.indexOf(val);
      if(idx>=0) arr.splice(idx,1); else arr.push(val);
      it.emocionesNegativas = arr;
      if(state.db) uColl("forgivenessItems").doc(id).update({emocionesNegativas:arr}).catch(function(err){ uColl("forgivenessItems").doc(id).set(it); });
      renderPerdon();
    });
  });
  var newTextInp = $('#pd-new-text');
  if(newTextInp) newTextInp.addEventListener('input', debounce(function(){ state.perdonNewDraft.text = newTextInp.value; }, 400));
  var newWhoInp = $('#pd-new-who');
  if(newWhoInp) newWhoInp.addEventListener('input', debounce(function(){ state.perdonNewDraft.who = newWhoInp.value; }, 400));
  var newValueSel = $('#pd-new-value');
  if(newValueSel) newValueSel.addEventListener('change', function(){ state.perdonNewDraft.valueAfectado = newValueSel.value; });
  var newLevelInp = $('#pd-new-level');
  if(newLevelInp){
    newLevelInp.addEventListener('input', function(){
      state.perdonNewDraft.level = parseInt(newLevelInp.value,10);
      var out = $('#pd-new-level-out'); if(out) out.textContent = newLevelInp.value;
    });
  }
  $all('[data-pd-level-edit]').forEach(function(inp){
    inp.addEventListener('input', function(){ $('[data-pd-level-out="'+inp.getAttribute('data-pd-level-edit')+'"]').textContent = inp.value; });
    inp.addEventListener('change', function(){
      var id=inp.getAttribute('data-pd-level-edit');
      var it=state.forgivenessItems.find(function(x){return x.id===id;});
      if(!it) return;
      var val=parseInt(inp.value,10);
      it.level=val;
      var today=todayISO();
      var log=(it.log||[]).slice();
      var idx=log.findIndex(function(l){return l.date===today;});
      if(idx>=0) log[idx]={date:today,value:val}; else log.push({date:today,value:val});
      it.log=log;
      if(state.db) uColl("forgivenessItems").doc(id).update({level:val,log:log}).catch(function(err){ uColl("forgivenessItems").doc(id).set(it); });
      renderPerdon();
    });
  });
  $all('[data-pd-del]').forEach(function(btn){
    btn.addEventListener('click', function(){
      armDangerButton(btn, "¿Eliminar? Toca de nuevo", function(){
        var id=btn.getAttribute('data-pd-del');
        state.forgivenessItems = state.forgivenessItems.filter(function(x){return x.id!==id;});
        if(state.db) uColl("forgivenessItems").doc(id).delete().catch(function(err){console.error(err);});
        renderPerdon();
      });
    });
  });
  var addBtn=$('#pd-add');
  if(addBtn) addBtn.addEventListener('click', function(){
    var inp=$('#pd-new-text'); var val=inp.value.trim(); if(!val) return;
    var whoInp=$('#pd-new-who'); var whoVal=whoInp?whoInp.value.trim():"";
    var draft = state.perdonNewDraft;
    var valueAfectado = draft.valueAfectado||"";
    var emocionesNegativas = (draft.emocionesNegativas||[]).slice();
    var level = draft.level!=null ? draft.level : 5;
    var id="pd_"+Date.now()+"_"+Math.floor(Math.random()*999);
    var today=todayISO();
    var it={id:id, text:val, who:whoVal, valueAfectado:valueAfectado, emocionesNegativas:emocionesNegativas, level:level, log:[{date:today,value:level}], createdAt:new Date().toISOString()};
    state.forgivenessItems.push(it);
    if(state.db) uColl("forgivenessItems").doc(id).set({text:val,who:whoVal,valueAfectado:valueAfectado,emocionesNegativas:emocionesNegativas,level:level,log:it.log,createdAt:it.createdAt}).catch(function(err){console.error(err);});
    gamAward("registro_perdon_"+id, gamXpValue("registro_perdon"), "Registro de perdón", "leaf");
    gamChallengesRefresh();
    state.perdonNewDraft = {text:"", who:"", valueAfectado:"", emocionesNegativas:[], level:5};
    renderPerdon();
  });
}

/* ================= TAREAS DIARIAS: VISUALIZACIÓN ================= */
function visualizacionModuleView(){
  var key = "diarioSubtab:"+state.diarioSubtab;
  if(state.diarioModuleViewBySubtab && Object.prototype.hasOwnProperty.call(state.diarioModuleViewBySubtab, key)){
    return state.diarioModuleViewBySubtab[key];
  }
  return "inicio";
}
var VISUALIZACION_INICIO_IMG = { actividad:null, registro:null };
function visualizacionInicioHTML(){
  var navCards = [
    {id:"actividad", label:"Meditación", icon:"play", color:"#D69CCC", img:VISUALIZACION_INICIO_IMG.actividad},
    {id:"registro", label:"Registro", icon:"edit", color:"#B86AAE", img:VISUALIZACION_INICIO_IMG.registro}
  ];
  var progressCard = {id:"visualizacionIcp", label:"Visualización en ICP", icon:"image", color:"#C8566F", pct:icpLessonProgressPct("visualizacionIcp")};
  var cardsHTML = navCards.map(diarioInicioNavCardHTML).join('') + diarioInicioProgressCardHTML(progressCard);
  return diarioInicioCarouselHTML(cardsHTML, "visualizacion");
}
function wireVisualizacionInicioProgress(){
  wireInicioProgressGo("visualizacionIcp", "visualizacionIcp", function(id){
    state.icpSubtab = "visualizacionIcp";
    state.visualizacionIcpSubtab = "lecciones";
    state.visualizacionIcpLeccionActiva = id;
  });
}
var VISUALIZACION_MEDITACION_VIDEO = "dQw4w9WgXcQ";
function visualizacionMeditacionHTML(){
  return '<div class="card">'+
    (VISUALIZACION_MEDITACION_VIDEO ?
      '<div style="position:relative;width:100%;padding-top:56.25%;border-radius:var(--radius-md);overflow:hidden;background:#000;">'+
        '<iframe src="https://www.youtube.com/embed/'+esc(VISUALIZACION_MEDITACION_VIDEO)+'" title="Meditacion de visualizacion (referencia)" frameborder="0" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" allowfullscreen style="position:absolute;inset:0;width:100%;height:100%;border:none;"></iframe>'+
      '</div>'+
      '<p class="sub" style="text-align:center;margin:10px 0 0;">Video de referencia, se reemplazara por el video real de la meditacion de visualizacion.</p>'
      : '<div class="state-icon" style="margin:0 auto 10px;">'+iconSVG('play',22)+'</div>'+
        '<p class="sub" style="text-align:center;margin:0;">Video de la meditacion de visualizacion, proximamente.</p>'
    )+
    '<h2 style="margin-top:14px;">Meditación de visualización</h2>'+
    '<p class="sub">Visualizar la vida que deseas vivir, conectar emocionalmente con ella y reforzar la identidad de la persona en la que quieres convertirte. Cada día, dedica entre 5 y 10 minutos a realizar 1 o todos los ejercicios: cierra los ojos, imagina cada situación con detalle, conecta con las emociones que te produce y siente que estás construyendo esa realidad desde el presente.</p>'+
  '</div>';
}
function visualizacionHeadHTML(){
  var view = visualizacionModuleView();
  var tabs = [{id:"inicio", label:"Inicio"},{id:"actividad", label:"Meditación"},{id:"registro", label:"Registro"}];
  return '<div class="card icp-greeting-card">'+
    '<div class="row between" style="align-items:flex-start;gap:14px;">'+
      '<div><h1 class="icp-greeting-title">Hola, '+esc(profileDisplayName())+'</h1>'+
        '<p class="sub" style="margin:6px 0 0;">Bienvenido a tu visualización.</p></div>'+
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
function renderVisualizacionLegacy(){
  var view = visualizacionModuleView();
  var vzTitle = visualizacionHeadHTML();
  if(view==="inicio"){
    $("#main").innerHTML = vzTitle + visualizacionInicioHTML();
    wireSubnavDropdowns();
    wireDiarioModuleTabs(renderVisualizacion);
    wireVisualizacionInicioProgress();
    wireDiarioInicioCarousels();
    return;
  }
  if(view==="comunidad"){
    $("#main").innerHTML = vzTitle + diarioModuleComunidadHTML("visualizacion");
    wireSubnavDropdowns();
    wireDiarioModuleTabs(renderVisualizacion);
    wireDiarioModuleComunidad("visualizacion","Visualización",renderVisualizacion);
    return;
  }
  if(view==="actividad"){
    $("#main").innerHTML = vzTitle + visualizacionMeditacionHTML();
    wireSubnavDropdowns();
    wireDiarioModuleTabs(renderVisualizacion);
    return;
  }
  if(!state.visualizationsLoaded){
    var elapsedZ = state.subscribeStartedAt ? (Date.now()-state.subscribeStartedAt) : 0;
    $("#main").innerHTML = vzTitle + loadingOrStuckCard("Visualización", elapsedZ<=10000);
    wireSubnavDropdowns();
    wireDiarioModuleTabs(renderVisualizacion);
    var rbZ = $('#retry-db-load'); if(rbZ) rbZ.addEventListener('click', function(){ initDb(); });
    if(elapsedZ<=10000) setTimeout(function(){ if(state.activeTab==="diario" && state.diarioSubtab==="visualizacion" && visualizacionModuleView()==="registro" && !state.visualizationsLoaded) renderVisualizacion(); }, 2000);
    return;
  }
  var todayId = todayISO();
  var day = getDay(state.selectedDate);
  var st = visualizacionStats();
  var last14=[];
  for(var i=13;i>=0;i--){ var k=addDaysISO(state.selectedDate,-i); var dd=getDay(k); var cnt=VISUALIZACION_DIARIA_ITEMS.filter(function(it){return dd.visualizacionDone[it.id];}).length; last14.push(cnt/VISUALIZACION_DIARIA_ITEMS.length); }
  var html = vzTitle;
  html += '<div class="card"><div class="row between" style="align-items:flex-start;">'+
      '<div><h2>Hoy, '+fmtDateLong(todayId)+'</h2></div>'+
      ringSVG(Math.round(st.doneToday/st.total*100),52,'var(--gold)')+
    '</div>'+
    '<div class="row between" style="margin:2px 0 14px;">'+
      '<span class="mono" style="font-weight:700;font-size:15px;">'+st.doneToday+' / '+st.total+' realizados hoy</span>'+
      '<span style="font-size:12.5px;color:var(--muted);display:inline-flex;align-items:center;gap:4px;">'+iconSVG('flame',13)+' '+st.streak+' día'+(st.streak===1?'':'s')+' seguidos</span>'+
    '</div>'+
    '<div class="stack">' + VISUALIZACION_DIARIA_ITEMS.map(function(it){
      var checked = !!day.visualizacionDone[it.id];
      return '<div class="list-item" style="align-items:flex-start;gap:12px;">'+
        '<span style="flex:none;width:44px;height:44px;border-radius:10px;background:'+it.color+';display:flex;align-items:center;justify-content:center;color:#fff;">'+iconSVG(it.icon,20)+'</span>'+
        '<div style="flex:1;"><strong style="font-size:13.5px;">'+it.num+'. '+esc(it.title)+'</strong><p class="sub" style="margin:4px 0 0;">'+esc(it.desc)+'</p></div>'+
        '<input class="checkbox" type="checkbox" data-vz-done="'+it.id+'" style="flex:none;margin-top:4px;" '+(checked?'checked':'')+'>'+
      '</div>';
    }).join('') + '</div>'+
  '</div>';
  html += '<div class="card"><h2>Constancia</h2><p class="sub">% de ejercicios de visualización realizados en los últimos 14 días</p>'+
    barsSVG(last14,1,'var(--gold)') +
  '</div>';

  $("#main").innerHTML = html;
  wireSubnavDropdowns();
  wireDiarioModuleTabs(renderVisualizacion);
  wireVisualizacion();
}
function wireVisualizacion(){
  var d = state.selectedDate;
  $all('[data-vz-done]').forEach(function(inp){
    inp.addEventListener('change', function(){
      var id = inp.getAttribute('data-vz-done');
      mutateDay(d, function(day){ day.visualizacionDone[id] = inp.checked; });
      if(inp.checked){
        gamAward("registro_visualizacion_"+d, gamXpValue("registro_visualizacion"), "Visualización del día");
        gamChallengesRefresh();
      }
      renderVisualizacion();
    });
  });
}

function pensamientosHeadHTML(){
  var view = diarioModuleView();
  return '<div class="card icp-greeting-card">'+
    '<div class="row between" style="align-items:flex-start;gap:14px;">'+
      '<div><h1 class="icp-greeting-title">Hola, '+esc(profileDisplayName())+'</h1>'+
        '<p class="sub" style="margin:6px 0 0;">Bienvenido a tus pensamientos.</p></div>'+
      '<div class="row" style="gap:8px;align-items:center;flex:none;">'+
        '<button type="button" class="icp-head-cta-info icp-comunidad-btn" data-diario-module-tab="comunidad" aria-label="Comunidad" title="Comunidad">'+iconSVG('users',14)+'</button>'+
        '<span class="icp-streak-pill">'+iconSVG('flame',14)+'<span>'+tvDaysLabel(diarioStreakDays())+' de racha</span></span>'+
      '</div>'+
    '</div>'+
    '<div class="text-tabs" style="padding:0;margin-top:18px;">'+
      '<button type="button" class="text-tab'+(view==="actividad"?' active':'')+'" data-diario-module-tab="actividad">Actividad</button>'+
      '<button type="button" class="text-tab'+(view==="categorias"?' active':'')+'" data-diario-module-tab="categorias">Gestionar categorías</button>'+
    '</div>'+
  '</div>';
}
function renderDiarioPensamientosLegacy(){
  var ptTitle = pensamientosHeadHTML();
  var view = diarioModuleView();
  if(view==="comunidad"){
    $("#main").innerHTML = ptTitle + diarioModuleComunidadHTML("pensamientos");
    wireSubnavDropdowns();
    wireDiarioModuleTabs(renderDiarioPensamientos);
    wireDiarioModuleComunidad("pensamientos","Pensamientos",renderDiarioPensamientos);
    return;
  }
  if(!icpLoaded()){
    var elapsed = state.subscribeStartedAt ? (Date.now()-state.subscribeStartedAt) : 0;
    $("#main").innerHTML = ptTitle + loadingOrStuckCard("Pensamientos", elapsed<=10000);
    wireSubnavDropdowns();
    wireDiarioModuleTabs(renderDiarioPensamientos);
    var rb = $('#retry-db-load'); if(rb) rb.addEventListener('click', function(){ initDb(); });
    if(elapsed<=10000) setTimeout(function(){ if(state.activeTab==="diario" && state.diarioSubtab==="pensamientos" && !icpLoaded()) renderDiarioPensamientos(); }, 2000);
    return;
  }
  if(view==="categorias"){
    $("#main").innerHTML = ptTitle + icpPensamientosCategoriasHTML();
    wireSubnavDropdowns();
    wireDiarioModuleTabs(renderDiarioPensamientos);
    wireICPPensamientosCategorias();
    return;
  }
  $("#main").innerHTML = ptTitle + icpPensamientosHTML();
  wireSubnavDropdowns();
  wireDiarioModuleTabs(renderDiarioPensamientos);
  wireICPPensamientos();
}
var DIARIO_CARD_DESC = {
  abundancia:"Afirmaciones de abundancia para leer y valorar cada día.",
  gratitud:"Practica gratitud diaria y sigue tu evolución en el tiempo.",
  creencias:"Refuerza las creencias que quieres interiorizar, con lectura y calificación.",
  pensamientos:"Registra tus pensamientos del día, identifica patrones y transforma lo que te limita.",
  emociones:"Toma conciencia de lo que sientes y qué situaciones generan cada emoción.",
  perdon:"Trabaja conscientemente tu proceso de perdón y sigue tu evolución en el tiempo.",
  visualizacion:"Conecta cada día con las experiencias, el crecimiento y el aporte que quieres para tu vida."
};
/* Racha combinada de Tareas diarias para el saludo (mismo lugar donde ICP muestra icpStreakDays) —
   la mejor racha actual entre las prácticas que la calculan. */
function appStreakDays(){ return state.appVisitStreak.streak||0; }
function diarioStreakDays(){ return appStreakDays(); }
/* Mismas tarjetas "curso" que la portada de ICP (icpCourseCardHTML): portada, barra de
   progreso, fila de "lección" y nota al pie — aplicado a las prácticas diarias reales
   (progreso = leídas/hechas hoy, en vez de lecciones) y reutilizando directamente las
   tarjetas de ICP para los 5 enlaces cruzados (mismo dato, solo cambia el "go"). */
function diarioCoursesData(){
  var courses = [];
  var icpById = {}; icpCoursesData().forEach(function(c){ icpById[c.id]=c; });

  (function(){
    var st = icpBeliefsStats();
    courses.push({ id:"creencias", title:"Creencias", coverTitle:"Creencias", icon:DIARIO_SUBTAB_ICON.creencias, accent:"var(--accent-2)", coverBg:"linear-gradient(135deg,#B79CEA,#6A47B8)",
      total:st.total, completed:st.readToday, subLabel: st.total ? (st.readToday+' de '+st.total+' repasadas hoy') : 'Añade tu primera creencia',
      lessonLabel:"Racha", lessonTitle: st.streak+" día"+(st.streak===1?"":"s")+" seguidos",
      footNote: st.total ? "Repasa las sugerencias de hoy." : "Empieza en Actividad.",
      group:"origen", go:function(){ state.activeTab="diario"; state.diarioSubtab="creencias"; } });
  })();
  (function(){
    var avg = perdonOverallAvg(); var count = state.forgivenessItems.length + ((state.perdonMod && Array.isArray(state.perdonMod.heridas)) ? state.perdonMod.heridas.length : 0);
    courses.push({ id:"perdon", title:"Perdón", coverTitle:"Perdón", icon:DIARIO_SUBTAB_ICON.perdon, accent:"var(--teal)", coverBg:"linear-gradient(135deg,#8E6AD6,#432A86)",
      total:10, completed: avg?Math.round(avg):0, subLabel: count ? (count+" registro"+(count===1?"":"s")+" de perdón") : "Aún no registras nada",
      lessonLabel:"Nivel de perdón", lessonTitle: avg ? (avg+"/10") : "Comienza hoy",
      footNote: "Trabaja conscientemente tu proceso de perdón.",
      group:"origen", go:function(){ state.activeTab="diario"; state.diarioSubtab="perdon"; } });
  })();
  (function(){
    var items = mapaVidaSorted();
    var nivel5 = items.filter(function(it){return it.nivel===5;}).length;
    courses.push({ id:"mapaVida", title:"Mapa de tu vida", coverTitle:"Mapa de tu vida", icon:"globe", accent:"var(--accent)", coverBg:"linear-gradient(135deg,#D9CCF5,#8E6AD6)",
      total:10, completed: Math.min(10, items.length),
      subLabel: items.length ? (items.length+" experiencia"+(items.length===1?"":"s")+" registrada"+(items.length===1?"":"s")) : "Aún no registras nada",
      lessonLabel: items.length?"Experiencias transformadoras":"Primer paso", lessonTitle: items.length ? (nivel5+" de nivel 5") : "Reconstruye tu historia",
      footNote: items.length ? "Sigue registrando momentos clave de tu historia." : "Empieza por tu nacimiento y avanza cronológicamente.",
      group:"origen", go:function(){ state.activeTab="diario"; state.diarioSubtab="mapaVida"; } });
  })();
  (function(){
    var st = gratitudeStats();
    courses.push({ id:"gratitud", title:"Gratitud", coverTitle:"Gratitud", icon:DIARIO_SUBTAB_ICON.gratitud, accent:"var(--teal)", coverBg:"linear-gradient(135deg,#A95CA1,#985091)",
      total:st.total, completed:st.readToday, subLabel: st.total ? (st.readToday+' de '+st.total+' leídas hoy') : 'Añade tu primer agradecimiento',
      lessonLabel:"Racha", lessonTitle: st.streak+" día"+(st.streak===1?"":"s")+" seguidos",
      footNote: st.total ? "Lee y siente cada agradecimiento de hoy." : "Empieza en Actividad.",
      group:"mentalidad", go:function(){ state.activeTab="diario"; state.diarioSubtab="gratitud"; } });
  })();
  (function(){
    var st = affirmationStats();
    courses.push({ id:"abundancia", title:"Abundancia", coverTitle:"Abundancia", icon:DIARIO_SUBTAB_ICON.abundancia, accent:"var(--gold)", coverBg:"linear-gradient(135deg,#B86AAE,#A95CA1)",
      total:st.total, completed:st.readToday, subLabel: st.total ? (st.readToday+' de '+st.total+' leídas hoy') : 'Añade tu primera afirmación',
      lessonLabel:"Racha", lessonTitle: st.streak+" día"+(st.streak===1?"":"s")+" seguidos",
      footNote: st.total ? "Lee y valora tus afirmaciones de hoy." : "Empieza en Actividad.",
      group:"mentalidad", go:function(){ state.activeTab="diario"; state.diarioSubtab="abundancia"; } });
  })();
  (function(){
    var st = visualizacionStats();
    courses.push({ id:"visualizacion", title:"Visualización", coverTitle:"Visualización", icon:DIARIO_SUBTAB_ICON.visualizacion, accent:"var(--accent-2)", coverBg:"linear-gradient(135deg,#C97CC0,#B86AAE)",
      total:st.total, completed:st.doneToday, subLabel: st.total ? (st.doneToday+' de '+st.total+' hechos hoy') : 'Pendiente de completar',
      lessonLabel:"Racha", lessonTitle: st.streak+" día"+(st.streak===1?"":"s")+" seguidos",
      footNote: "Conecta cada día con la vida que quieres vivir.",
      group:"mentalidad", go:function(){ state.activeTab="diario"; state.diarioSubtab="visualizacion"; } });
  })();
  (function(){
    var total = state.emotions.length;
    var today = state.emotions.filter(function(e){ return (e.datetime||"").slice(0,10)===state.selectedDate; }).length;
    courses.push({ id:"emociones", title:"Emociones", coverTitle:"Emociones", icon:DIARIO_SUBTAB_ICON.emociones, accent:"var(--accent)", coverBg:"linear-gradient(135deg,#A8445F,#6E2238)",
      total:0, completed:0, subLabel: total ? (total+" registrada"+(total===1?"":"s")+" en total") : "Aún no registras nada",
      lessonLabel:"Hoy", lessonTitle: today+" registrada"+(today===1?"":"s")+" hoy",
      footNote: "Toma conciencia de lo que sientes hoy.",
      group:"eltu", go:function(){ state.activeTab="diario"; state.diarioSubtab="emociones"; } });
  })();
  (function(){
    var ptLogs = (state.pensamientosMod && Array.isArray(state.pensamientosMod.logs)) ? state.pensamientosMod.logs : [];
    var total = state.icpThoughts.length + ptLogs.length;
    var today = state.icpThoughts.filter(function(t){ return (t.datetime||"").slice(0,10)===state.selectedDate; }).length + ptLogs.filter(function(l){ return String(l.fecha||l.d||l.date||"").slice(0,10)===state.selectedDate; }).length;
    if(DIARIO_SUBTABS.some(function(t){ return t.id==="pensamientos"; })) courses.push({ id:"pensamientos", title:"Pensamientos", coverTitle:"Pensamientos", icon:DIARIO_SUBTAB_ICON.pensamientos, accent:"var(--teal)", coverBg:"linear-gradient(135deg,#3b5110,#203500)",
      total:0, completed:0, subLabel: total ? (total+" registrado"+(total===1?"":"s")+" en total") : "Aún no registras nada",
      lessonLabel:"Hoy", lessonTitle: today+" registrado"+(today===1?"":"s")+" hoy",
      footNote: "Registra tus pensamientos y transforma lo que te limita.",
      group:"mentalidad", go:function(){ state.activeTab="diario"; state.diarioSubtab="pensamientos"; } });
  })();
  (function(){
    var vs = valCourseStats();
    courses.push({ id:"valores", title:"Valores", coverTitle:"Valores", icon:DIARIO_SUBTAB_ICON.valores, accent:"var(--gold)", coverBg:"linear-gradient(135deg,#DB7891,#A8445F)",
      total:vs.total, completed:vs.completed, subLabel:vs.sub,
      lessonLabel:"Siguiente", lessonTitle:vs.next,
      footNote: "Descubre tus valores y cuánto los vives de verdad.",
      group:"eltu", go:function(){ state.activeTab="diario"; state.diarioSubtab="valores"; } });
  })();
  (function(){
    var fzm = fzMem(), nLogs = fzm.logs.length, hasData = fzHasData();
    var fzRes = hasData ? fzCompute() : null, nFort = fzRes ? fzRes.filter(function(c){ return c.cls==="fort"; }).length : 0;
    courses.push({ id:"capacidades", title:"Capacidades", coverTitle:"Capacidades", icon:DIARIO_SUBTAB_ICON.capacidades, accent:"var(--gold)", coverBg:"linear-gradient(135deg,#C65C76,#8A3049)",
      total:10, completed: Math.min(10, nLogs), subLabel: hasData ? (nLogs+" registro"+(nLogs===1?"":"s")+" · "+nFort+" fortaleza"+(nFort===1?"":"s")) : "Aún no registras nada",
      lessonLabel:"Resiliencia", lessonTitle: hasData ? (fzNum(fzResilience(fzRes).ri)+"/10") : "Comienza hoy",
      footNote: "Descubre tus fortalezas y lo que te conviene aprender.",
      group:"eltu", go:function(){ state.activeTab="diario"; state.diarioSubtab="capacidades"; } });
  })();
  (function(){
    var items = state.purpose;
    var total = items.length;
    var logrado = items.filter(function(p){return p.status==="logrado";}).length;
    courses.push({ id:"proposito", title:"Propósito", coverTitle:"Mi propósito", icon:"target", accent:"var(--accent)", coverBg:"linear-gradient(135deg,#EF7F2D,#C25B14)",
      total: total||10, completed: logrado, subLabel: total ? (logrado+" de "+total+" logrado"+(logrado===1?"":"s")) : "Aún no registras nada",
      lessonLabel:"Progreso", lessonTitle: total ? (logrado+" logrado"+(logrado===1?"":"s")) : "Comienza hoy",
      footNote: "Define y avanza tu propósito: experiencias, crecimiento y contribución.",
      group:"vision", go:function(){ state.activeTab="diario"; state.diarioSubtab="proposito"; } });
  })();

  var XLINK_TO_ICP_ID = {xlink_principios:"principios"};
  DIARIO_CROSS_LINK_CARDS.forEach(function(c){
    var src = icpById[XLINK_TO_ICP_ID[c.id]];
    if(!src) return;
    courses.push(Object.assign({}, src, { group:c.group, go:diarioCrossLinkGoFns()[c.id] }));
  });
  return courses;
}
var MED_CARD_BG = { Comprender:"linear-gradient(135deg,#E9A895,#B34F6B)", Integrar:"linear-gradient(135deg,#7FD1C2,#2E8C7C)", Contribuir:"linear-gradient(135deg,#F9BE85,#E26A1E)", Infancia:"linear-gradient(135deg,#F9BE85,#E26A1E)", Perspectiva:"linear-gradient(135deg,#B79CEA,#6A47B8)", Personas:"linear-gradient(135deg,#F2A7B8,#C2566F)", Gratitud:"linear-gradient(135deg,#7FD1C2,#2E8C7C)", Distancia:"linear-gradient(135deg,#B79CEA,#6A47B8)", Camino:"linear-gradient(135deg,#F9BE85,#E26A1E)", Presente:"linear-gradient(135deg,#7FD1C2,#2E8C7C)", Calma:"linear-gradient(135deg,#7FD1C2,#2E8C7C)", Soltar:"linear-gradient(135deg,#F9BE85,#E26A1E)", "Compasión":"linear-gradient(135deg,#F2A7B8,#C2566F)", Perdonarme:"linear-gradient(135deg,#B79CEA,#6A47B8)", Cuidar:"linear-gradient(135deg,#F2A7B8,#C2566F)", Cuerpo:"linear-gradient(135deg,#F9BE85,#E26A1E)", Paz:"linear-gradient(135deg,#7FD1C2,#2E8C7C)", Descubrir:"linear-gradient(135deg,#B79CEA,#6A47B8)", Cuestionar:"linear-gradient(135deg,#F2A7B8,#C2566F)", Origen:"linear-gradient(135deg,#F9BE85,#E26A1E)", Construir:"linear-gradient(135deg,#7FD1C2,#2E8C7C)" };
var MED_CARD_POS = ["50% 30%","50% 50%","50% 70%","50% 88%"];
/* ---- Menú principal → Meditaciones: biblioteca única de Tareas diarias ----
   La biblioteca no tiene meditaciones propias: lee en vivo las de cada sección de Tareas diarias
   (las mismas listas y vídeos que usa esa sección), así que cualquier meditación nueva o cambiada
   en una sección aparece aquí sola. Fuente única por sección: DIARIO_MED_FUENTES[subtab].
   Una sección nueva de Tareas diarias que use las meditaciones estándar (diarioMedActividades /
   medActividadesHTML) se registra sola la primera vez que se abre; para que salga desde el
   principio, añade una línea aquí. */
var DIARIO_MED_FUENTES = {
  abundancia:{img:"dev/Assets/Abundancia.jpg", list:function(){ return abundanciaIcpMeds(); }, videos:function(){ return abundanciaIcpMedVideos(); }},
  gratitud:{img:"dev/Assets/Gratitud.jpg", list:function(){ return gratitudIcpMeds(); }, videos:function(){ return gratitudIcpMedVideos(); }},
  creencias:{img:"dev/Assets/CreenciasActividad.webp", list:function(){ return CREENCIAS_MEDITACIONES.guiones; }, videos:function(){ return CREENCIAS_MEDITACION_VIDEO; }},
  emociones:{img:"dev/Assets/Emociones.webp", list:function(){ return EMOCIONES_MEDITACIONES; }, videos:function(){ return EMOCIONES_MEDITACION_VIDEO; }},
  perdon:{img:"dev/Assets/Perdon.jpg", list:function(){ return perdonIcpMeds(); }, videos:function(){ return perdonIcpMedVideos(); }},
  mapaVida:{img:"dev/Assets/MapaVida.webp", list:function(){ return mapaIcpMeds(); }, videos:function(){ return mapaIcpMedVideos(); }},
  visualizacion:{img:"dev/Assets/Visualizacion.jpg", list:function(){ return vzmActMeds(); }, videos:function(){ return vzmActVideos(); }},
  valores:{img:"dev/Assets/Valores.jpg", list:function(){ return VALORES_MEDITACIONES; }, videos:function(){ return VALORES_MEDITACION_VIDEO; }},
  capacidades:{img:"dev/Assets/Capacidades.jpg", list:function(){ return FORTALEZAS_MEDITACIONES; }, videos:function(){ return FORTALEZAS_MEDITACION_VIDEO; }},
  proposito:{img:"dev/Assets/PropositoCrecimiento.jpg", list:function(){ return PROPOSITO_MEDITACIONES(); }, videos:function(){ return PROPOSITO_MEDITACION_VIDEO(); }}
};
/* Red de seguridad: si una sección de Tareas diarias muestra meditaciones que no están registradas,
   se añaden a la biblioteca en ese momento (misma lista, sin copiarla). */
function medLibAutoRegister(list, videos){
  try{
    if(state.activeTab!=="diario" || !Array.isArray(list) || !list.length) return;
    var sub = state.diarioSubtab; if(!sub || sub==="inicio" || DIARIO_MED_FUENTES[sub] || !DIARIO_SUBTABS.some(function(t){ return t.id===sub; })) return;
    var vid = videos || {};
    DIARIO_MED_FUENTES[sub] = {img:(COURSE_CARD_ART["diario_"+sub]||{}).img || "dev/Assets/Tareas.jpg", list:function(){ return list; }, videos:function(){ return vid; }, auto:true};
  }catch(e){}
}
function medLibSections(){
  var secs = orderedDiarioSubtabs().slice();
  if(!secs.some(function(s){ return s.id==="proposito"; })) secs.push({id:"proposito", label:"Propósito"});
  Object.keys(DIARIO_MED_FUENTES).forEach(function(id){ if(!secs.some(function(s){ return s.id===id; })) secs.push({id:id, label:id}); });
  return secs.filter(function(s){ var f = DIARIO_MED_FUENTES[s.id]; try{ return f && (f.list()||[]).length; }catch(e){ return false; } });
}
function medLibNorm(s){ return String(s||"").toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/<[^>]+>/g, " "); }
function medLibItems(){
  var out = [];
  medLibSections().forEach(function(s){
    var f = DIARIO_MED_FUENTES[s.id], list = f.list() || [];
    list.forEach(function(g, i){
      var c = (state.icpMeditationCounts[g.id]||{}).count||0;
      var guion = []; (g.guion||[]).forEach(function(x){ guion.push(typeof x==="string" ? x : [x.t, x.title, x.txt, x.text, x.n].filter(Boolean).join(" ")); });
      out.push({medId:g.id, sec:s.id, secLabel:s.label, num:g.num||i+1, of:list.length, title:g.title, subtitle:g.subtitle||"", phase:g.phase||"",
        minutes:g.minutes||10, done:c, img:f.img, pos:["50% 50%","20% 30%","80% 40%","50% 85%"][i % 4], zoom:(i % 4) ? 1.45 : 1,
        hay:medLibNorm([g.title, g.subtitle, g.phase, s.label, g.para, guion.join(" ")].join(" ")), src:f});
    });
  });
  return out;
}
function medLibTileHTML(m){
  var tone = MED_CARD_BG[m.phase] || "linear-gradient(135deg,#B79CEA,#6A47B8)";
  return '<button type="button" class="mlib-tile" data-med-open="'+esc(m.medId)+'" aria-label="'+esc(m.title+' · '+m.secLabel)+'">'+
    '<span class="mlib-cover" style="--mlib-tone:'+tone+';">'+
      '<img src="'+esc(m.img)+'" alt="" loading="lazy" style="object-position:'+m.pos+';transform-origin:'+m.pos+';--z:'+m.zoom+';">'+
      '<span class="mlib-shade"></span>'+
      (m.done ? '<span class="mlib-badge" title="Hecha">'+iconSVG('check',14)+'</span>' : '')+
      '<span class="mlib-cover-txt"><span class="mlib-cover-k">'+esc(m.secLabel)+'</span><span class="mlib-cover-t">'+esc(m.title)+'</span></span>'+
      '<span class="mlib-play">'+iconSVG('play',16)+'</span>'+
    '</span>'+
    '<span class="mlib-t">'+esc(m.title)+'</span>'+
    '<span class="mlib-s">'+esc(m.secLabel)+(m.phase ? ' · '+esc(m.phase) : '')+'</span>'+
    '<span class="mlib-m">'+(m.done ? '<span class="mlib-done">'+iconSVG('check',11)+'Hecha '+m.done+' '+(m.done===1?'vez':'veces')+'</span> · ' : '')+m.minutes+' min</span>'+
  '</button>';
}
function medLibRowHTML(title, sub, items, key){
  if(!items.length) return '';
  return '<section class="mlib-row"><div class="mlib-row-h"><div><h2>'+esc(title)+'</h2>'+(sub ? '<p class="sub">'+esc(sub)+'</p>' : '')+'</div>'+
    '<div class="mlib-arrows"><button type="button" class="mlib-arrow" data-mlib-scroll="'+key+'" data-dir="-1" aria-label="Anteriores">'+iconSVG('chevronLeft',16)+'</button>'+
    '<button type="button" class="mlib-arrow" data-mlib-scroll="'+key+'" data-dir="1" aria-label="Siguientes">'+iconSVG('chevronRight',16)+'</button></div></div>'+
    '<div class="mlib-track" data-mlib-track="'+key+'">'+items.map(medLibTileHTML).join('')+'</div></section>';
}
function renderMeditaciones(){
  var items = medLibItems();
  var secs = medLibSections();
  var cat = state.medCat && secs.some(function(g){ return g.id===state.medCat; }) ? state.medCat : "todos";
  var sel = state.medView ? items.filter(function(m){ return m.medId===state.medView; })[0] : null;
  var q = String(state.medQ||"").trim(), qn = medLibNorm(q);
  var total = items.reduce(function(s, m){ return s + m.done; }, 0);
  var html = '<div class="mlib-search"><span class="mlib-search-ic">'+iconSVG('search',17)+'</span>'+
    '<input type="search" id="mlib-q" placeholder="Buscar meditaciones: calma, perdón, propósito…" value="'+esc(q)+'" aria-label="Buscar meditaciones" autocomplete="off">'+
    (q ? '<button type="button" class="mlib-search-x" data-mlib-clear aria-label="Borrar búsqueda">'+iconSVG('close',14)+'</button>' : '')+'</div>';
  html += '<nav class="diario-cat-menu" role="tablist" aria-label="Secciones de meditaciones">'+
    '<button type="button" class="diario-cat-btn is-todos'+(cat==="todos"&&!sel?' is-on':'')+'" data-med-cat="todos" role="tab" aria-selected="'+(cat==="todos")+'">Todos</button>'+
    secs.map(function(t){ var on = (sel ? sel.sec===t.id : cat===t.id);
      var g = DIARIO_GROUPS.filter(function(x){ return x.id===(DIARIO_SUBTAB_GROUP[t.id]||(t.id==="proposito"?"vision":"")); })[0] || DIARIO_GROUPS[0];
      return '<button type="button" class="diario-cat-btn'+(on?' is-on':'')+'" data-med-cat="'+t.id+'" role="tab" aria-selected="'+on+'" style="--cat-bg:'+(g.bg||g.color)+';">'+
        '<span class="diario-cat-ic">'+iconSVG(DIARIO_SUBTAB_ICON[t.id]||(t.id==="proposito"?"target":"meditate"),14)+'</span><span>'+esc(t.label)+'</span></button>';
    }).join('')+
  '</nav>';
  if(sel){
    state.creenciasActividadSel = sel.medId;
    html += '<div class="med-page-back"><button type="button" class="btn ghost" data-med-back>'+iconSVG('chevronLeft',15)+'<span>Todas las meditaciones</span></button></div>'+
      '<div class="med-page-detail">'+medActividadesHTML(sel.src.list(), sel.src.videos())+'</div>';
  } else {
    var secLabel = cat==="todos" ? null : (secs.filter(function(s){ return s.id===cat; })[0]||{}).label;
    html += '<section class="mlib-hero"><img src="dev/Assets/Visualizacion.jpg" alt="" style="object-position:50% 55%;"><span class="mlib-hero-shade"></span>'+
      '<div class="mlib-hero-txt"><h1>'+esc(secLabel ? 'Meditaciones de '+secLabel : 'Meditación')+'</h1>'+
      '<p>Prácticas guiadas para cultivar la calma, la atención plena y la conciencia de ti. Todas las de tus Tareas diarias, en un solo lugar.</p>'+
      '<span class="mlib-hero-stats">'+items.length+' meditaciones · '+secs.length+' secciones · '+total+' '+(total===1?'sesión hecha':'sesiones hechas')+'</span></div></section>';
    var pool = items.filter(function(m){ return (cat==="todos" || m.sec===cat) && (!qn || qn.split(/\s+/).every(function(w){ return m.hay.indexOf(w)>=0; })); });
    if(qn){
      html += '<section class="mlib-row"><div class="mlib-row-h"><div><h2>'+pool.length+' '+(pool.length===1?'resultado':'resultados')+' para «'+esc(q)+'»</h2></div></div>'+
        (pool.length ? '<div class="mlib-grid" id="med-grid">'+pool.map(medLibTileHTML).join('')+'</div>' : '<div class="card med-empty" id="med-grid">'+iconSVG('search',26)+'<b>No hay meditaciones con esa búsqueda</b><span class="sub">Prueba con otra palabra o elige una sección.</span></div>')+'</section>';
    } else if(cat!=="todos"){
      html += '<section class="mlib-row" id="med-grid"><div class="mlib-row-h"><div><h2>'+esc(secLabel)+'</h2><p class="sub">'+pool.length+' meditaciones de Tareas diarias › '+esc(secLabel)+'</p></div></div>'+
        '<div class="mlib-grid">'+pool.map(medLibTileHTML).join('')+'</div></section>';
    } else {
      /* Destacado: una por sección, de las que aún no hiciste, rotando cada día */
      var seed = dayNumberFor(todayISO()), feat = [];
      secs.forEach(function(s, si){
        var ofSec = items.filter(function(m){ return m.sec===s.id; }); if(!ofSec.length) return;
        var pend = ofSec.filter(function(m){ return !m.done; }), from = pend.length ? pend : ofSec;
        feat.push(from[(seed + si) % from.length]);
      });
      html += '<div id="med-grid">'+medLibRowHTML("Destacado", "Una de cada sección, elegida para hoy", feat, "destacado");
      secs.forEach(function(s){ html += medLibRowHTML(s.label, "Tareas diarias › "+s.label, items.filter(function(m){ return m.sec===s.id; }), "s_"+s.id); });
      html += '</div>';
    }
  }
  $("#main").innerHTML = html;
  var stuckNow = function(){ var menu = document.querySelector('.diario-cat-menu'), top0 = menu ? (parseFloat(getComputedStyle(menu).top)||0) : 0;
    return {on: menu && menu.getBoundingClientRect().top <= top0 + 1 && window.scrollY > 0, top0:top0}; };
  var keepTop = function(st){ var grid = document.getElementById('med-grid') || document.querySelector('.med-page-back'), m2 = document.querySelector('.diario-cat-menu');
    if(st.on && grid && m2) window.scrollTo(0, Math.max(0, grid.getBoundingClientRect().top + window.scrollY - m2.offsetHeight - st.top0 - 8)); };
  $all('[data-med-cat]').forEach(function(btn){ btn.addEventListener('click', function(){
    var st = stuckNow(); state.medCat = btn.getAttribute('data-med-cat'); state.medView = null; renderMeditaciones(); keepTop(st); }); });
  $all('[data-med-open]').forEach(function(btn){ btn.addEventListener('click', function(){
    state.medView = btn.getAttribute('data-med-open'); renderMeditaciones(); window.scrollTo(0, 0); }); });
  $all('[data-mlib-scroll]').forEach(function(btn){ btn.addEventListener('click', function(){
    var tr = document.querySelector('[data-mlib-track="'+btn.getAttribute('data-mlib-scroll')+'"]'); if(!tr) return;
    tr.scrollBy({left:(+btn.getAttribute('data-dir'))*Math.max(240, tr.clientWidth*0.85), behavior:'smooth'}); }); });
  var qi = $('#mlib-q');
  if(qi){
    var tmr = null;
    qi.addEventListener('input', function(){ clearTimeout(tmr); tmr = setTimeout(function(){
      state.medQ = qi.value; state.medView = null; var pos = qi.selectionStart; renderMeditaciones();
      var n = $('#mlib-q'); if(n){ n.focus(); try{ n.setSelectionRange(pos, pos); }catch(e){} } }, 220); });
  }
  var qx = $('[data-mlib-clear]'); if(qx) qx.addEventListener('click', function(){ state.medQ = ""; renderMeditaciones(); });
  var back = $('[data-med-back]'); if(back) back.addEventListener('click', function(){ var st = stuckNow(); state.medView = null; renderMeditaciones(); keepTop(st); });
  if(sel) wireCreenciasActividades(function(){ state.medView = state.creenciasActividadSel; renderMeditaciones(); });
}
function renderDiarioInicio(){
  var courses = diarioCoursesData();
  // Mismo encabezado "saludo" que ICP (card blanca simple) en vez del banner de color — unifica
  // la identidad visual de las dos secciones.
  var html = '<div class="card icp-greeting-card">'+
    '<div class="row between" style="align-items:flex-start;gap:14px;">'+
      '<div><h1 class="icp-greeting-title">Tareas diarias</h1>'+
        '<p class="sub" style="margin:6px 0 0;">Tu práctica diaria: abundancia, gratitud, creencias, emociones, perdón, visualización y más.</p></div>'+
      '<span class="icp-streak-pill">'+iconSVG('flame',14)+'<span>'+tvDaysLabel(diarioStreakDays())+' de racha</span></span>'+
    '</div>'+
  '</div>';
  /* Si elegiste un orden en Configuración → Personalización, manda: primero los grupos que
     contienen tus primeras prácticas y, dentro de cada grupo, tus tarjetas en tu orden. */
  var custom = Array.isArray(state.settings.org.diarioOrder) && state.settings.org.diarioOrder.length ? state.settings.org.diarioOrder : null;
  var rankOf = function(id){ var r = custom ? custom.indexOf(id) : -1; return r<0 ? 999 : r; };
  var groups = DIARIO_GROUPS.slice();
  if(custom){
    var gRank = function(g){ return Math.min.apply(null, courses.filter(function(c){ return c.group===g.id; }).map(function(c){ return rankOf(c.id); }).concat([999])); };
    groups.sort(function(a, b){ return gRank(a)-gRank(b) || DIARIO_GROUPS.indexOf(a)-DIARIO_GROUPS.indexOf(b); });
  }
  /* Menú fijo de categorías: «Todos» + una por grupo. Al elegir una, solo se muestran sus
     tarjetas; todas van seguidas en una rejilla de tres por fila. */
  var present = groups.filter(function(g){ return courses.some(function(c){ return c.group===g.id; }); });
  var cat = state.diarioCat && present.some(function(g){ return g.id===state.diarioCat; }) ? state.diarioCat : "todos";
  html += '<nav class="diario-cat-menu" role="tablist" aria-label="Categorías de tareas diarias">'+
    '<button type="button" class="diario-cat-btn is-todos'+(cat==="todos"?' is-on':'')+'" data-diario-cat="todos" role="tab" aria-selected="'+(cat==="todos")+'">Todos</button>'+
    present.map(function(g){ var on = cat===g.id;
      return '<button type="button" class="diario-cat-btn'+(on?' is-on':'')+'" data-diario-cat="'+g.id+'" role="tab" aria-selected="'+on+'" style="--cat-bg:'+(g.bg||g.color)+';">'+
        '<span class="diario-cat-ic">'+iconSVG(g.icon,14)+'</span><span>'+esc(g.label.split(" - ")[0])+'</span></button>';
    }).join('')+
  '</nav>';
  var shown = [];
  groups.forEach(function(g){
    if(cat!=="todos" && g.id!==cat) return;
    var items = courses.filter(function(c){ return c.group===g.id; });
    var order = DIARIO_GROUP_ORDER[g.id] || [];
    items.sort(function(a,b){ return (custom ? rankOf(a.id)-rankOf(b.id) : 0) || order.indexOf(a.id)-order.indexOf(b.id); });
    shown = shown.concat(items);
  });
  html += '<div class="diario-grid" id="diario-grid">' + shown.map(diarioCleanCardHTML).join('') + '</div>';
  $("#main").innerHTML = html;
  (function(){ var mn = document.querySelector('.diario-cat-menu'), on = mn && mn.querySelector('.diario-cat-btn.is-on');
    if(mn && on && mn.scrollWidth > mn.clientWidth) mn.scrollLeft = Math.max(0, on.offsetLeft - (mn.clientWidth - on.offsetWidth)/2); })();
  $all('[data-diario-cat]').forEach(function(btn){
    btn.addEventListener('click', function(){
      var menu = document.querySelector('.diario-cat-menu'), top0 = menu ? (parseFloat(getComputedStyle(menu).top)||0) : 0;
      var stuck = menu && menu.getBoundingClientRect().top <= top0 + 1 && window.scrollY > 0;
      state.diarioCat = btn.getAttribute('data-diario-cat');
      renderDiarioInicio();
      var grid = document.getElementById('diario-grid'), m2 = document.querySelector('.diario-cat-menu');
      if(stuck && grid && m2) window.scrollTo(0, Math.max(0, grid.getBoundingClientRect().top + window.scrollY - m2.offsetHeight - top0 - 8));
    });
  });
  $all('[data-icp-course-go]').forEach(function(btn){
    btn.addEventListener('click', function(){
      var course = courses.find(function(c){return c.id===btn.getAttribute('data-icp-course-go');});
      if(course) course.go();
      renderAll();
    });
  });
}
// "Inicio" es la pestaña por defecto de Creencias (antes de Actividad); a diferencia del resto de
// módulos (cuyo default compartido es "actividad" via diarioModuleView), aquí el default es "inicio".
function creenciasModuleView(){
  var key = "diarioSubtab:"+state.diarioSubtab;
  if(state.diarioModuleViewBySubtab && Object.prototype.hasOwnProperty.call(state.diarioModuleViewBySubtab, key)){
    return state.diarioModuleViewBySubtab[key];
  }
  return "inicio";
}
function creenciasHeadHTML(){
  var view = creenciasModuleView();
  return '<div class="card icp-greeting-card">'+
    '<div class="row between" style="align-items:flex-start;gap:14px;">'+
      '<div><h1 class="icp-greeting-title">Hola, '+esc(profileDisplayName())+'</h1>'+
        '<p class="sub" style="margin:6px 0 0;">Bienvenido a tus creencias.</p></div>'+
      '<div class="row" style="gap:8px;align-items:center;flex:none;">'+
        '<button type="button" class="icp-head-cta-info icp-comunidad-btn" data-diario-module-tab="comunidad" aria-label="Comunidad" title="Comunidad">'+iconSVG('users',14)+'</button>'+
        '<span class="icp-streak-pill">'+iconSVG('flame',14)+'<span>'+tvDaysLabel(diarioStreakDays())+' de racha</span></span>'+
      '</div>'+
    '</div>'+
    '<div class="text-tabs" style="padding:0;margin-top:18px;">'+
      '<button type="button" class="text-tab'+(view==="inicio"?' active':'')+'" data-diario-module-tab="inicio">Inicio</button>'+
      '<button type="button" class="text-tab'+(view==="actividad"?' active':'')+'" data-diario-module-tab="actividad">Actividad</button>'+
      '<button type="button" class="text-tab'+(view==="sugerencias"?' active':'')+'" data-diario-module-tab="sugerencias">Sugerencias</button>'+
      '<button type="button" class="text-tab'+(view==="recursos"?' active':'')+'" data-diario-module-tab="recursos">Mis creencias</button>'+
    '</div>'+
  '</div>';
}
// Tarjetas de acceso a Actividad / Sugerencias / Mis creencias, estilo carrusel (ref. Mindvalley).
// CREENCIAS_INICIO_IMG queda vacío hasta que el usuario suba sus 3 imágenes — mientras tanto cada
// tarjeta reserva el mismo tamaño que tendrá la imagen final, con un fondo de color de respaldo.
var CREENCIAS_INICIO_IMG = { actividad:"dev/Assets/CreenciasActividad.webp", sugerencias:null, recursos:null };
var CREENCIAS_INICIO_CARDS = [
  {id:"actividad", label:"Actividad", icon:"play", color:"#A98BE0"},
  {id:"sugerencias", label:"Sugerencias", icon:"compass", color:"#D3C5F1"},
  {id:"recursos", label:"Mis creencias", icon:"bolt", color:"#8E6AD6"}
];
// Tarjeta de navegación (foto o color de respaldo) para una fila "Inicio" — compartida entre
// módulos de Tareas diarias (Creencias, Perdón, ...).
function diarioInicioNavCardHTML(c){
  var img = c.img;
  var bg = img ? ('background-image:url(\''+esc(img)+'\');background-size:cover;background-position:center;') : ('background:'+c.color+';');
  var attr = c.navAttr || 'data-diario-module-tab';
  return '<button type="button" class="diario-inicio-card" '+attr+'="'+c.id+'" style="'+bg+'">'+
    (img?'<span class="diario-inicio-card-scrim"></span>':'')+
    '<span class="diario-inicio-card-icon">'+iconSVG(c.icon,40)+'</span>'+
    '<span class="diario-inicio-card-title">'+esc(c.label)+'</span>'+
  '</button>';
}
// Tarjeta de progreso (anillo %) para una fila "Inicio" — enlaza a una lección/curso de ICP.
function diarioInicioProgressCardHTML(c){
  return '<button type="button" class="diario-inicio-card diario-inicio-card-progress" data-inicio-progress-go="'+c.id+'" style="background:'+c.color+';">'+
    '<span class="diario-inicio-card-icon">'+iconSVG(c.icon,32)+'</span>'+
    '<span class="diario-inicio-progress-ring">'+ringSVG(c.pct,88,'#fff','rgba(255,255,255,.35)','#fff')+'</span>'+
    '<span class="diario-inicio-card-title">'+esc(c.label)+'</span>'+
  '</button>';
}
// Envuelve una fila de tarjetas "Inicio" en un carrusel con flechas prev/next (ref. Mindvalley) —
// idPrefix identifica qué fila mueven las flechas cuando hay varias en la página.
function diarioInicioCarouselHTML(cardsHTML, idPrefix){
  return '<div class="diario-inicio-carousel" data-inicio-carousel="'+idPrefix+'">'+
    '<div class="diario-inicio-row" data-inicio-row="'+idPrefix+'">'+cardsHTML+'</div>'+
    '<div class="diario-inicio-carousel-nav">'+
      '<button type="button" class="diario-inicio-carousel-btn" data-inicio-carousel-prev="'+idPrefix+'" aria-label="Anterior">'+iconSVG('chevronLeft',18)+'</button>'+
      '<button type="button" class="diario-inicio-carousel-btn" data-inicio-carousel-next="'+idPrefix+'" aria-label="Siguiente">'+iconSVG('chevronRight',18)+'</button>'+
    '</div>'+
  '</div>';
}
function wireDiarioInicioCarousels(){
  $all('[data-inicio-carousel-prev]').forEach(function(btn){
    btn.addEventListener('click', function(){
      var row = $('[data-inicio-row="'+btn.getAttribute('data-inicio-carousel-prev')+'"]');
      if(row) row.scrollBy({left:-234, behavior:'smooth'});
    });
  });
  $all('[data-inicio-carousel-next]').forEach(function(btn){
    btn.addEventListener('click', function(){
      var row = $('[data-inicio-row="'+btn.getAttribute('data-inicio-carousel-next')+'"]');
      if(row) row.scrollBy({left:234, behavior:'smooth'});
    });
  });
}
function creenciasInicioHTML(){
  var cardsHTML = CREENCIAS_INICIO_CARDS.map(function(c){
    return diarioInicioNavCardHTML(Object.assign({}, c, { img: CREENCIAS_INICIO_IMG[c.id] }));
  }).join('') + diarioInicioProgressCardHTML({id:"creenciasIcp", label:"Creencias en ICP", icon:"sparkles", color:"#6A47B8", pct:icpLessonProgressPct("creencias")});
  return diarioInicioCarouselHTML(cardsHTML, "creencias");
}
function wireCreenciasInicioProgress(){
  wireInicioProgressGo("creenciasIcp", "creencias", function(){
    state.icpSubtab = "creencias";
    ICR.openLesson(ICR.stats().current);
  });
}
function renderDiarioCreenciasLegacy(){
  var crTitle = creenciasHeadHTML();
  var view = creenciasModuleView();
  if(view==="inicio"){
    $("#main").innerHTML = crTitle + creenciasInicioHTML();
    wireSubnavDropdowns();
    wireDiarioModuleTabs(renderDiarioCreencias);
    wireCreenciasInicioProgress();
    wireDiarioInicioCarousels();
    return;
  }
  if(view==="comunidad"){
    $("#main").innerHTML = crTitle + diarioModuleComunidadHTML("creencias");
    wireSubnavDropdowns();
    wireDiarioModuleTabs(renderDiarioCreencias);
    wireDiarioModuleComunidad("creencias","Creencias",renderDiarioCreencias);
    return;
  }
  if(view==="recursos"){
    if(!creenciasRecursosLoaded()){
      var elapsedR = state.subscribeStartedAt ? (Date.now()-state.subscribeStartedAt) : 0;
      $("#main").innerHTML = crTitle + loadingOrStuckCard("Creencias", elapsedR<=10000);
      wireSubnavDropdowns();
      wireDiarioModuleTabs(renderDiarioCreencias);
      var rbR = $('#retry-db-load'); if(rbR) rbR.addEventListener('click', function(){ initDb(); });
      if(elapsedR<=10000) setTimeout(function(){ if(state.activeTab==="diario" && state.diarioSubtab==="creencias" && diarioModuleView()==="recursos" && !creenciasRecursosLoaded()) renderDiarioCreencias(); }, 2000);
      return;
    }
    $("#main").innerHTML = crTitle + creenciasRecursosContentHTML();
    wireSubnavDropdowns();
    wireDiarioModuleTabs(renderDiarioCreencias);
    wireCreenciasRecursos();
    return;
  }
  if(view==="sugerencias"){
    if(!state.icpBeliefsLoaded || !state.icpBeliefsListLoaded){
      var elapsed = state.subscribeStartedAt ? (Date.now()-state.subscribeStartedAt) : 0;
      $("#main").innerHTML = crTitle + loadingOrStuckCard("Creencias", elapsed<=10000);
      wireSubnavDropdowns();
      wireDiarioModuleTabs(renderDiarioCreencias);
      var rb = $('#retry-db-load'); if(rb) rb.addEventListener('click', function(){ initDb(); });
      if(elapsed<=10000) setTimeout(function(){ if(state.activeTab==="diario" && state.diarioSubtab==="creencias" && diarioModuleView()==="sugerencias" && (!state.icpBeliefsLoaded || !state.icpBeliefsListLoaded)) renderDiarioCreencias(); }, 2000);
      return;
    }
    $("#main").innerHTML = crTitle + icpCreenciasActividadHTML();
    wireSubnavDropdowns();
    wireDiarioModuleTabs(renderDiarioCreencias);
    wireICPCreenciasActividad();
    return;
  }
  // default: "actividad" — pestaña de meditaciones (video + práctica guiada por categoría)
  if(!state.icpMeditationCountsLoaded){
    var elapsedM = state.subscribeStartedAt ? (Date.now()-state.subscribeStartedAt) : 0;
    $("#main").innerHTML = crTitle + loadingOrStuckCard("Creencias", elapsedM<=10000);
    wireSubnavDropdowns();
    wireDiarioModuleTabs(renderDiarioCreencias);
    var rbM = $('#retry-db-load'); if(rbM) rbM.addEventListener('click', function(){ initDb(); });
    if(elapsedM<=10000) setTimeout(function(){ if(state.activeTab==="diario" && state.diarioSubtab==="creencias" && diarioModuleView()==="actividad" && !state.icpMeditationCountsLoaded) renderDiarioCreencias(); }, 2000);
    return;
  }
  $("#main").innerHTML = crTitle + icpCreenciasMeditacionHTML();
  wireSubnavDropdowns();
  wireDiarioModuleTabs(renderDiarioCreencias);
  wireICPCreenciasMeditacion();
}

