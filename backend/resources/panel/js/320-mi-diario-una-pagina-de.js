/* ---------- Mi diario: una página de texto libre por día ---------- */
/* Comparte el selector de fecha global del topbar (state.selectedDate) con "Tareas diarias" y
   "Cuerpo" — las flechas de día anterior/siguiente mueven también la página del diario que ves,
   en vez de inventar un segundo selector de fecha independiente. */
var JOURNAL_SUBTABS = [
  {id:"escribir", label:"Escribir"},
  {id:"calendario", label:"Calendario"},
  {id:"buscar", label:"Buscar"}
];
function journalEntryFor(dateISO){ return state.journalEntries.filter(function(e){ return e.id===dateISO; })[0] || null; }
function journalTextFor(dateISO){ var e = journalEntryFor(dateISO); return e ? (e.text||"") : ""; }
function journalSetLocal(dateISO, text){
  var e = journalEntryFor(dateISO);
  if(e){ e.text = text; e.updatedAt = nowISO(); }
  else { state.journalEntries.push({id:dateISO, text:text, createdAt:nowISO(), updatedAt:nowISO()}); }
}
function journalPersist(dateISO){
  if(!state.db) return;
  var e = journalEntryFor(dateISO);
  var text = e ? (e.text||"") : "";
  if(!text.trim()){
    // Entrada vaciada: la quitamos en vez de dejar un documento vacío acumulándose.
    state.journalEntries = state.journalEntries.filter(function(x){ return x.id!==dateISO; });
    uColl("journalEntries").doc(dateISO).delete().catch(function(err){});
  } else {
    uColl("journalEntries").doc(dateISO).set({text:text, createdAt:e.createdAt, updatedAt:e.updatedAt}).catch(function(err){ console.error("journalEntries save failed",err); });
  }
}
/* «Enviar a mi diario» (David, 2026-11-22): las respuestas de cualquier Actividad (ICP y Tareas
   diarias) se añaden al final de la página de hoy de «Mi diario», con el nombre de la actividad y
   la hora. Un único manejador delegado sirve para todos los botones [data-diary-send]. */
function journalAppendToday(title, body){
  var d = todayISO(), cur = journalTextFor(d), txt = String(body||"").trim();
  if(!txt) return "empty";
  if(cur.indexOf(txt)>=0) return "dup";
  var t = new Date(), hh = pad(t.getHours())+":"+pad(t.getMinutes());
  var block = "— "+title+" ("+hh+")\n"+txt;
  journalSetLocal(d, cur.trim() ? (cur.replace(/\s+$/,"")+"\n\n"+block) : block);
  journalPersist(d);
  return "ok";
}
if(!window.__tvDiarySend){
  window.__tvDiarySend = true;
  document.addEventListener('click', function(e){
    var b = e.target && e.target.closest ? e.target.closest('[data-diary-send]') : null; if(!b) return;
    e.preventDefault();
    var box = b.closest('.med-more') || b.parentNode, ta = box ? box.querySelector('textarea') : null;
    if(b.hasAttribute('data-diary-multi')){
      var card = b.closest('.card'), parts = [];
      if(card) card.querySelectorAll('.qz').forEach(function(q){ var t = q.querySelector('textarea'), lab = q.querySelector('b'); if(t && t.value.trim()) parts.push((lab ? lab.textContent.trim()+"\n" : "")+t.value.trim()); });
      ta = {value: parts.join("\n\n"), focus: function(){ var f = card && card.querySelector('textarea'); if(f) f.focus(); }};
    }
    var st = b.parentNode.querySelector('.med-diary-st');
    function say(m){ if(st) st.textContent = m; if(typeof tvToast==="function") tvToast(m); }
    if(!state.journalEntriesLoaded){ say("Tu diario aún se está cargando. Inténtalo en unos segundos."); return; }
    var r = journalAppendToday(b.getAttribute('data-diary-title')||"Actividad", ta ? ta.value : "");
    if(r==="empty"){ say("Escribe primero tus respuestas."); if(ta) try{ ta.focus(); }catch(x){} return; }
    if(r==="dup"){ say("Esto ya está en tu diario de hoy."); return; }
    say("Enviado a tu diario de hoy.");
  });
}
function journalMonthDays(ym){
  var parts = ym.split("-"), y = parseInt(parts[0],10), m = parseInt(parts[1],10)-1;
  var startWeekday = new Date(y,m,1).getDay();
  var daysInMonth = new Date(y,m+1,0).getDate();
  var cells = [];
  for(var i=0;i<startWeekday;i++) cells.push(null);
  for(var d=1; d<=daysInMonth; d++) cells.push(y+"-"+pad(m+1)+"-"+pad(d));
  return cells;
}
function journalShiftMonth(ym, delta){
  var parts = ym.split("-"), y = parseInt(parts[0],10), m = parseInt(parts[1],10)-1;
  var d = new Date(y, m+delta, 1);
  return d.getFullYear()+"-"+pad(d.getMonth()+1);
}
function journalSearchResults(q){
  q = (q||"").trim().toLowerCase();
  if(!q) return [];
  var days = {};
  state.journalEntries.forEach(function(e){ days[e.id] = 1; });
  (state.journalNotes||[]).forEach(function(n){ if(n.date) days[n.date] = 1; });
  return Object.keys(days).map(function(d){ return {id:d, text:tvJournalCombined(d)}; })
    .filter(function(e){ return e.text.toLowerCase().indexOf(q)>=0; })
    .sort(function(a,b){ return (b.id||"").localeCompare(a.id||""); });
}
function journalSnippet(text, q){
  var idx = text.toLowerCase().indexOf(q.toLowerCase());
  if(idx<0) return text.slice(0,140);
  var start = Math.max(0, idx-40);
  var end = Math.min(text.length, start+160);
  return (start>0?"… ":"")+text.slice(start,end)+(end<text.length?" …":"");
}
function journalHeadHTML(){
  return '<div class="card icp-greeting-card">'+
    '<h1 class="icp-greeting-title">Mi diario</h1>'+
    '<p class="sub" style="margin:6px 0 0;">Un espacio privado para escribir lo que te pasó, lo que pensaste y lo que sentiste cada día.</p>'+
    '<div class="text-tabs" style="padding:0;margin-top:18px;">'+JOURNAL_SUBTABS.map(function(t){
      return '<button type="button" class="text-tab'+(state.journalSubtab===t.id?' active':'')+'" data-journal-subtab="'+t.id+'">'+esc(t.label)+'</button>';
    }).join('')+'</div>'+
  '</div>';
}
function journalEscribirHTML(){
  var dateISO = state.selectedDate;
  var text = journalTextFor(dateISO);
  var count = text.trim() ? text.trim().split(/\s+/).length : 0;
  return '<div class="tv-jwrap"><div class="card tv-jwrite">'+
    '<div class="section-title">'+esc(fmtDateLong(dateISO))+'</div>'+
    '<p class="sub" style="margin:0 0 12px;">Usa las flechas de arriba para moverte a otro día — cada día tiene su propia página, y se guarda sola mientras escribes.</p>'+
    '<textarea id="journal-text-input" placeholder="¿Qué pasó hoy? ¿Qué pensaste, sentiste o aprendiste?" style="min-height:280px;">'+esc(text)+'</textarea>'+
    '<div class="row between" style="align-items:center;margin-top:8px;">'+
      '<button type="button" class="btn primary" id="journal-save-btn">'+iconSVG('check',14)+'<span>Guardar</span></button>'+
      '<p class="sub" id="journal-word-count" style="margin:0;">'+count+' palabra'+(count===1?'':'s')+'</p>'+
    '</div>'+
  '</div>'+
  '<div class="tv-jside"><div class="tv-jnotes-slot">'+tvJournalNotesHTML(dateISO)+'</div><div class="tv-wa-slot">'+tvWaCardHTML()+'</div></div></div>';
}
function journalCalendarioHTML(){
  var ym = state.journalCalMonth || state.selectedDate.slice(0,7);
  var cells = journalMonthDays(ym);
  var monthNames = ["enero","febrero","marzo","abril","mayo","junio","julio","agosto","septiembre","octubre","noviembre","diciembre"];
  var monthLabel = monthNames[parseInt(ym.split("-")[1],10)-1]+" "+ym.split("-")[0];
  var today = todayISO(), dow = ["D","L","M","M","J","V","S"];
  return '<div class="card">'+
    '<div class="row between" style="align-items:center;margin-bottom:14px;">'+
      '<button type="button" class="btn ghost" data-journal-cal-prev aria-label="Mes anterior">'+iconSVG('chevronLeft',16)+'</button>'+
      '<h3 style="margin:0;text-transform:capitalize;">'+esc(monthLabel)+'</h3>'+
      '<button type="button" class="btn ghost" data-journal-cal-next aria-label="Mes siguiente">'+iconSVG('chevronRight',16)+'</button>'+
    '</div>'+
    '<div class="journal-cal-grid">'+
      dow.map(function(l){ return '<div class="journal-cal-dow">'+l+'</div>'; }).join('')+
      cells.map(function(dateISO){
        if(!dateISO) return '<div class="journal-cal-cell empty"></div>';
        var cls = 'journal-cal-cell';
        if(tvJournalCombined(dateISO).trim()) cls += ' has-entry';
        if(dateISO===today) cls += ' today';
        if(dateISO===state.selectedDate) cls += ' selected';
        if(dateISO<START_DATE) cls += ' out-of-range';
        return '<button type="button" class="'+cls+'" data-journal-cal-day="'+dateISO+'">'+parseInt(dateISO.slice(8,10),10)+'</button>';
      }).join('')+
    '</div>'+
    '<p class="sub" style="margin:14px 0 0;">'+iconSVG('edit',12)+' = tienes una entrada escrita ese día.</p>'+
  '</div>';
}
function journalBuscarHTML(){
  var q = state.journalSearchQuery||"";
  var results = journalSearchResults(q);
  var html = '<div class="card">'+
    configFieldHTML("Buscar en tu diario", '<input type="text" id="journal-search-input" placeholder="Busca una palabra, un recuerdo, un nombre…" value="'+esc(q)+'">')+
  '</div>';
  if(!q.trim()){
    html += '<div class="card community-empty-cta">'+iconSVG('search',28)+'<p class="sub" style="margin-top:8px;">Escribe algo para buscar en todas tus entradas.</p></div>';
  } else if(!results.length){
    html += '<div class="card community-empty-cta">'+iconSVG('search',28)+'<p class="sub" style="margin-top:8px;">No encontramos nada con "'+esc(q)+'".</p></div>';
  } else {
    html += '<div class="card"><div class="stack">'+results.map(function(e){
      return '<button type="button" class="journal-search-result" data-journal-goto="'+e.id+'">'+
        '<div class="journal-search-date">'+esc(fmtDateLong(e.id))+'</div>'+
        '<div class="journal-search-snippet">'+esc(journalSnippet(e.text, q))+'</div>'+
      '</button>';
    }).join('')+'</div></div>';
  }
  return html;
}
function renderJournal(){
  if(!state.journalEntriesLoaded){
    $("#main").innerHTML = journalHeadHTML()+'<div class="card"><div class="state-panel"><span class="spinner"></span><p class="sub" style="margin:0;">Cargando tu diario…</p></div></div>';
    return;
  }
  var content = state.journalSubtab==="calendario" ? journalCalendarioHTML()
    : state.journalSubtab==="buscar" ? journalBuscarHTML()
    : journalEscribirHTML();
  $("#main").innerHTML = journalHeadHTML()+content;
  wireJournal();
}
function wireJournal(){
  $all('[data-journal-subtab]').forEach(function(btn){
    btn.addEventListener('click', function(){ state.journalSubtab = btn.getAttribute('data-journal-subtab'); renderJournal(); });
  });
  if(state.journalSubtab==="calendario"){
    var prevBtn = $('[data-journal-cal-prev]');
    if(prevBtn) prevBtn.addEventListener('click', function(){ state.journalCalMonth = journalShiftMonth(state.journalCalMonth || state.selectedDate.slice(0,7), -1); renderJournal(); });
    var nextBtn = $('[data-journal-cal-next]');
    if(nextBtn) nextBtn.addEventListener('click', function(){ state.journalCalMonth = journalShiftMonth(state.journalCalMonth || state.selectedDate.slice(0,7), 1); renderJournal(); });
    $all('[data-journal-cal-day]').forEach(function(btn){
      btn.addEventListener('click', function(){
        var d = btn.getAttribute('data-journal-cal-day');
        if(d < START_DATE) return;
        state.selectedDate = d;
        state.journalSubtab = "escribir";
        renderAll();
      });
    });
  } else if(state.journalSubtab==="buscar"){
    var searchInput = $('#journal-search-input');
    if(searchInput) searchInput.addEventListener('input', debounce(function(){ state.journalSearchQuery = searchInput.value; renderJournal(); }, 300));
    $all('[data-journal-goto]').forEach(function(btn){
      btn.addEventListener('click', function(){
        state.selectedDate = btn.getAttribute('data-journal-goto');
        state.journalSubtab = "escribir";
        renderAll();
      });
    });
  } else {
    var dateISO = state.selectedDate;
    var ta = $('#journal-text-input');
    if(ta){
      var persistDebounced = debounce(function(){ journalPersist(dateISO); }, 600);
      ta.addEventListener('input', function(){
        journalSetLocal(dateISO, ta.value);
        persistDebounced();
        var counter = $('#journal-word-count');
        if(counter){
          var count = ta.value.trim() ? ta.value.trim().split(/\s+/).length : 0;
          counter.textContent = count+' palabra'+(count===1?'':'s');
        }
      });
    }
    var saveBtn = $('#journal-save-btn');
    if(saveBtn) saveBtn.addEventListener('click', function(){
      journalSetLocal(dateISO, ta ? ta.value : journalTextFor(dateISO));
      journalPersist(dateISO);
      saveBtn.innerHTML = iconSVG('check',14)+'<span>Guardado</span>';
      setTimeout(function(){ saveBtn.innerHTML = iconSVG('check',14)+'<span>Guardar</span>'; }, 1500);
    });
  }
}

function renderTab(){
  var gate = tvGateFor();
  if(gate){ renderLockedView(gate); return; }
  if(String(state.activeTab).indexOf("m_")===0){ renderCustomModule(); return; }
  if(tvModuleHidden(state.activeTab) && !tvIsAdmin()){ renderModuleOff(); return; }
  switch(state.activeTab){
    case "home": renderHome(); break;
    case "evolucion": renderEvolucion(); break;
    case "diario": renderDiario(); break;
    case "meditaciones": renderMeditaciones(); break;
    case "catalogo": renderCatalogo(); break;
    case "retos": renderRetosTab(); break;
    case "cuerpo": renderCuerpo(); break;
    case "icp": renderICP(); break;
    case "analisis": renderAnalisis(); break;
    case "comunidad": renderComunidad(); break;
    case "notificaciones": renderNotificaciones(); break;
    case "config": renderConfig(); break;
    case "journal": renderJournal(); break;
  }
}
/* Al entrar en una sección de Tareas diarias (desde otra sección u otra pestaña) se abre
   siempre su pestaña Inicio. Si un enlace pidió una vista concreta justo antes de entrar
   (el valor cambió desde que se salió de la sección), se respeta esa vista. */
function tvDiarioEnterInicio(){
  var map = state.diarioModuleViewBySubtab = state.diarioModuleViewBySubtab || {};
  var snap = state._dvSnap = state._dvSnap || {};
  var cur = state.activeTab==="diario" ? state.diarioSubtab : null, last = state._dvLast || null;
  /* Mapa de tu vida guarda su vista en state.mapaVidaSubtab; el resto, en diarioModuleViewBySubtab. */
  var get = function(sub){ return sub==="mapaVida" ? state.mapaVidaSubtab : map["diarioSubtab:"+sub]; };
  var set = function(sub, v){ if(sub==="mapaVida") state.mapaVidaSubtab = v; else map["diarioSubtab:"+sub] = v; };
  if(last && last!==cur) snap[last] = get(last);
  if(cur && cur!=="inicio" && cur!==last){ if(get(cur)===snap[cur]) set(cur, "inicio"); snap[cur] = get(cur); }
  state._dvLast = cur;
}
function renderAll(){
  if(!(state.activeTab==="icp" && state.icpSubtab==="creencias")) ICR.leave();
  if(!(state.activeTab==="icp" && state.icpSubtab==="perdonIcp")) IPD.leave();
  if(!(state.activeTab==="icp" && state.icpSubtab==="mapaVida")) IMV.leave();
  if(!(state.activeTab==="icp" && state.icpSubtab==="valores")) IVL.leave();
  if(!(state.activeTab==="icp" && state.icpSubtab==="capacidades")) ICF.leave();
  if(!(state.activeTab==="icp" && state.icpSubtab==="emocionesIcp")) IEM.leave();
  if(!(state.activeTab==="icp" && state.icpSubtab==="gratitudIcp")) IGR.leave();
  if(!(state.activeTab==="icp" && state.icpSubtab==="abundanciaIcp")) IAB.leave();
  if(!(state.activeTab==="icp" && state.icpSubtab==="visualizacionIcp")) IVZ.leave();
  if(!(state.activeTab==="icp" && state.icpSubtab==="proposito")) IPP.leave();
  /* Dónde estaba el contenido antes de repintar: si la cabecera cambia de alto, la vista que sale no salta. */
  var mm = document.getElementById('main'); if(mm) TV_MOTION.preMainTop = mm.getBoundingClientRect().top + window.pageYOffset;
  tvDiarioEnterInicio();
  renderTopbar();
  renderTab();
  tvDiarioLook();
  wireSubnavDropdowns();
  tvAfterRenderAll();
}
/* Tareas diarias: el cuerpo lleva una clase y el grupo de la sección abierta, para que el
   estilo de tarjetas oscuras (cabecera, tarjetas de curso y de Inicio) tome el color del grupo. */
function tvDiarioLook(){
  var on = state.activeTab==="diario", b = document.body; if(!b) return;
  b.classList.toggle('tv-diario', on);
  var sub = state.diarioSubtab, grp = !on ? "" : (!sub || sub==="inicio") ? "todos" : (sub==="proposito" ? "vision" : (DIARIO_SUBTAB_GROUP[sub] || "origen"));
  if(grp) b.setAttribute('data-dgrp', grp); else b.removeAttribute('data-dgrp');
}

/* ---------- Global events ---------- */
window.addEventListener('hashchange', function(){
  applyResolvedTab(resolveTabFromHash(location.hash));
  renderAll();
  var m=$("#main"); m.classList.remove('tabfade'); void m.offsetWidth; m.classList.add('tabfade');
});
function handleTopnavTabClick(e){
  var subBtn = e.target.closest('[data-subtab-item]');
  if(subBtn){
    var parentId = subBtn.getAttribute('data-subtab-parent');
    var cfg = TAB_SUBMENU[parentId];
    if(cfg){
      state.activeTab = parentId;
      state[cfg.stateKey] = subBtn.getAttribute('data-subtab-item');
      if(cfg.onSelect) cfg.onSelect();
      renderAll();
      var m=$("#main"); m.classList.remove('tabfade'); void m.offsetWidth; m.classList.add('tabfade');
    }
    return;
  }
  var expBtn = e.target.closest('[data-tab-expand]');
  if(expBtn){
    var tid = expBtn.getAttribute('data-tab-expand');
    state.sidebarOpen[tid] = !isTabOpen(tid);
    renderTopbar();
    return;
  }
  var btn = e.target.closest('[data-tab]');
  if(!btn) return;
  var tid = btn.getAttribute('data-tab');
  if(btn.classList.contains('you-menu-item')) state.sidebarOpen.you = false;
  if(location.hash === "#"+tid){
    // Ya estábamos en esta pestaña (el hash no cambia y no dispara 'hashchange'):
    // si tiene página de inicio propia, volvemos a ella a propósito. Se fija también
    // state.activeTab por si se llegó aquí desde un acceso directo que no tocó la URL.
    state.activeTab = tid;
    if(TAB_LANDING_KEY[tid]) state[TAB_LANDING_KEY[tid]] = "inicio";
    renderAll();
    var m2=$("#main"); m2.classList.remove('tabfade'); void m2.offsetWidth; m2.classList.add('tabfade');
  } else {
    location.hash = "#"+tid;
  }
}
$("#tabs").addEventListener('click', handleTopnavTabClick);
$("#topnav-icons").addEventListener('click', handleTopnavTabClick);
var navAvatarBtn = document.getElementById("config-avatar-btn");
if(navAvatarBtn) navAvatarBtn.addEventListener('click', function(){
  if(location.hash === "#config"){
    renderAll();
    var m3=$("#main"); m3.classList.remove('tabfade'); void m3.offsetWidth; m3.classList.add('tabfade');
  } else {
    location.hash = "#config";
  }
});
var dbBannerRetryBtn = document.getElementById("db-banner-retry");
if(dbBannerRetryBtn) dbBannerRetryBtn.addEventListener('click', function(){ initDb(); });
$("#date-input").addEventListener('change', function(){
  var v = $("#date-input").value || todayISO();
  if(v < START_DATE) v = START_DATE;
  state.selectedDate = v;
  renderAll();
});
$("#prev-day").addEventListener('click', function(){
  var candidate = addDaysISO(state.selectedDate,-1);
  if(candidate < START_DATE) return;
  state.selectedDate = candidate;
  renderAll();
});
$("#next-day").addEventListener('click', function(){ state.selectedDate = addDaysISO(state.selectedDate,1); renderAll(); });

/* ---------- Inicio: panel con tus cifras reales (dashboard) ----------
   Diagramación tomada de un panel de referencia (marco claro, tarjetas planas con paneles
   grises, mosaicos 2×2, barras apiladas con rayado, barra de límite rayada y tabla de
   actividad), con los colores y los contenidos de The Value. Nada se inventa: cada cifra
   sale de lo registrado; si algo no tiene datos, la tarjeta lo dice y lleva a empezar. */
var TV_DOW_INITIAL = ['D','L','M','M','J','V','S'];
var TV_PRACTICES_MAX = 8;
function tvGo(tab, patch){
  state.activeTab = tab;
  delete state.sidebarOpen[tab];
  if(patch) Object.keys(patch).forEach(function(k){ state[k] = patch[k]; });
  renderAll();
}
function tvDaysLabel(n){ return n+(n===1?' día':' días'); }
function tvAnyTrue(obj){ return !!obj && Object.keys(obj).some(function(k){ return obj[k]===true; }); }
/* Prácticas de un día en dos grupos de 4: "Mente" (afirmaciones, gratitud, creencias,
   visualización) y "Cuerpo y diario" (alimentación, sueño, entrenamiento, Mi diario). */
function tvDayPracticeSplit(dateISO){
  var mind = 0, body = 0, d = state.days[dateISO];
  if(d){
    if(tvAnyTrue(d.affirmationsRead)) mind++;
    if(tvAnyTrue(d.gratitudeRead)) mind++;
    if(tvAnyTrue(d.icpBeliefsRead)) mind++;
    if(tvAnyTrue(d.visualizacionDone)) mind++;
    if(d.nutrition && d.nutrition.healthy!=null) body++;
    if(d.sleep && (typeof d.sleep.hours==="number" || typeof d.sleep.quality==="number")) body++;
  }
  if(state.fisicoEntrenamientos.some(function(e){ return e.date===dateISO; })) body++;
  if(tvJournalCombined(dateISO).trim()) body++;
  return {mind:mind, body:body};
}
function tvDayPracticeCount(dateISO){ var s = tvDayPracticeSplit(dateISO); return s.mind+s.body; }
/* Día "activo" para la racha del panel: cualquier práctica registrada (las 8 del panel o las
   que ya cuenta Mi evolución, como los talleres). */
function tvActiveOn(dateISO){
  return dayNumberFor(dateISO)>=1 && (tvDayPracticeCount(dateISO)>0 || gamDidActivityOn(dateISO));
}
/* Racha actual calculada en vivo (sin efectos secundarios): días seguidos con actividad.
   Si hoy todavía no has registrado nada, la racha sigue viva hasta ayer. Los días marcados
   como descanso no la cortan. */
function tvCurrentStreak(){
  var p = state.gamProfile, rest = {};
  ((p && p.restDays) || []).forEach(function(d){ rest[d] = true; });
  var d = todayISO(), cur = 0, guard = 0;
  if(!tvActiveOn(d) && !rest[d]) d = addDaysISO(d,-1);
  while(dayNumberFor(d)>=1 && guard<400){
    if(tvActiveOn(d)){ cur++; d = addDaysISO(d,-1); }
    else if(rest[d]){ d = addDaysISO(d,-1); }
    else break;
    guard++;
  }
  return cur;
}
/* Prácticas del panel de Inicio = las mismas tarjetas de Tareas diarias, en el mismo orden.
   Una tarea cuenta como hecha ese día si cualquiera de sus datos (los del módulo nuevo y los
   anteriores) tiene algo con esa fecha. */
function tvDiarioTouched(src, dateISO){
  if(src===null || src===undefined) return false;
  try{ return JSON.stringify(src).indexOf(dateISO)>=0; }catch(e){ return false; }
}
function tvDayFlag(day, key){ var o = day && day[key]; return !!o && Object.keys(o).some(function(k){ return o[k]===true; }); }
function tvDiarioHabitsFor(dateISO){
  var day = getDay(dateISO), safe = function(fn){ try{ return fn(); }catch(e){ return null; } };
  var defs = [
    ["creencias","Creencias", function(){ return tvDayFlag(day,"icpBeliefsRead") || tvDiarioTouched(state.creenciasMod, dateISO); }],
    ["mapaVida","Mapa de tu vida", function(){ return tvDiarioTouched(state.mapaVidaItems, dateISO); }],
    ["perdon","Perdón", function(){ return tvDiarioTouched(state.perdonMod, dateISO) || tvDiarioTouched(state.forgivenessItems, dateISO); }],
    ["valores","Valores", function(){ return tvDiarioTouched(state.valoresDiario, dateISO) || tvDiarioTouched(state.valuesHistory, dateISO); }],
    ["capacidades","Capacidades", function(){ return tvDiarioTouched(safe(fzMem), dateISO) || tvDiarioTouched(state.capacidadesItems, dateISO); }],
    ["emociones","Emociones", function(){ return tvDiarioTouched(safe(emMem), dateISO) || tvDiarioTouched(state.emotions, dateISO); }],
    ["proposito","Propósito", function(){ return tvDiarioTouched(safe(ppMem), dateISO) || tvDiarioTouched(state.purpose, dateISO); }],
    ["principios","Nivel de conciencia", function(){ return tvDiarioTouched(state.principlesHistory, dateISO) || tvDiarioTouched(state.principiosLessonProgress, dateISO); }],
    ["gratitud","Gratitud", function(){ return tvDayFlag(day,"gratitudeRead") || tvDiarioTouched(safe(grMem), dateISO); }],
    ["abundancia","Abundancia", function(){ return tvDayFlag(day,"affirmationsRead") || tvDiarioTouched(safe(abmMem), dateISO); }],
    ["visualizacion","Visualización", function(){ return tvDayFlag(day,"visualizacionDone") || tvDiarioTouched(safe(vzmMem), dateISO); }]
  ];
  return defs.map(function(d){
    var id = d[0];
    return {id:id, label:d[1], icon:(DIARIO_SUBTAB_ICON && DIARIO_SUBTAB_ICON[id]) || "sparkles", done: !!safe(d[2]), partial:"",
      go: id==="principios" ? function(){ tvGo("icp",{icpSubtab:"principios", principiosSubtab:"recursos"}); } : function(){ tvGo("diario",{diarioSubtab:id}); }};
  });
}
function tvHabitsFor(dateISO){
  var day = getDay(dateISO);
  var aff = affirmationStats(), grat = gratitudeStats(), bel = icpBeliefsStats(), vis = visualizacionStats();
  return [
    {id:"abundancia", label:"Afirmaciones", icon:"sparkles", done: aff.total>0 && aff.readToday===aff.total, partial: aff.readToday>0 ? aff.readToday+'/'+aff.total : '', go:function(){ tvGo("diario",{diarioSubtab:"abundancia"}); }},
    {id:"gratitud", label:"Gratitud", icon:"heart", done: grat.total>0 && grat.readToday===grat.total, partial: grat.readToday>0 ? grat.readToday+'/'+grat.total : '', go:function(){ tvGo("diario",{diarioSubtab:"gratitud"}); }},
    {id:"creencias", label:"Creencias", icon:"bolt", done: bel.total>0 && bel.readToday===bel.total, partial: bel.readToday>0 ? bel.readToday+'/'+bel.total : '', go:function(){ tvGo("diario",{diarioSubtab:"creencias"}); }},
    {id:"visualizacion", label:"Visualización", icon:"image", done: vis.total>0 && vis.doneToday===vis.total, partial: vis.doneToday>0 ? vis.doneToday+'/'+vis.total : '', go:function(){ tvGo("diario",{diarioSubtab:"visualizacion"}); }},
    {id:"fisico", label:"Entreno", icon:"dumbbell", done: state.fisicoEntrenamientos.some(function(e){ return e.date===dateISO; }), go:function(){ tvGo("cuerpo",{cuerpoSubtab:"fisico"}); }},
    (function(){ var ds = tvDietDayStatus(dateISO); return {id:"alimentacion", label:"Nutrición", icon:"utensils", done: ds ? ds.done===ds.total : (day.nutrition.healthy!=null || tvNutriHasLog(dateISO)), partial: ds && ds.done>0 && ds.done<ds.total ? ds.done+'/'+ds.total : '', go:function(){ tvGo("cuerpo",{cuerpoSubtab:"alimentacion"}); }}; })(),
    {id:"sueno", label:"Sueño", icon:"moon", done: typeof day.sleep.hours==="number" || typeof day.sleep.quality==="number", go:function(){ tvGo("cuerpo",{cuerpoSubtab:"sueno"}); }},
    {id:"journal", label:"Mi diario", icon:"edit", done: !!tvJournalCombined(dateISO).trim(), go:function(){ tvGo("journal",{journalSubtab:"escribir"}); }}
  ];
}
function tvEmptyHTML(icon, text, ctaLabel, ctaAttr){
  return '<div class="tv-empty"><span class="tv-empty-icon">'+iconSVG(icon,18)+'</span><span>'+text+'</span>'+
    (ctaLabel ? '<button type="button" class="btn" '+ctaAttr+'>'+esc(ctaLabel)+'</button>' : '')+'</div>';
}

/* ---- Saludo de la cabecera (fila superior, junto a la fecha) ---- */
function tvGreetingWord(){
  var h = new Date().getHours();
  return h<5 ? "Buenas noches" : (h<12 ? "Buenos días" : (h<19 ? "Buenas tardes" : "Buenas noches"));
}
function tvPageHeadHTML(){
  if(state.activeTab!=="home") return "";
  if(state.homeSubtab==="actividad"){
    return '<div class="tv-hello"><h1>Tu actividad</h1><p>Todo lo que has ido sumando en tu camino de '+TOTAL_DAYS+' días.</p></div>'+
      '<button type="button" class="tv-btn-light tv-hello-back" data-home-subtab="inicio">'+iconSVG('chevronLeft',15)+'<span>Volver al panel</span></button>';
  }
  return '<div class="tv-hello"><h1>'+tvGreetingWord()+', '+esc(profileDisplayName())+'</h1><p>Esto es lo que te espera hoy en tu camino de '+TOTAL_DAYS+' días.</p></div>';
}
function tvRenderPageHead(){
  var el = document.getElementById('tv-page-head'); if(!el) return;
  var html = tvPageHeadHTML();
  if(el.__html!==html){
    el.innerHTML = html; el.__html = html;
    var h = el.querySelector('h1'), t = h ? h.textContent : '';
    if(TV_MOTION.titleSeen && t && t!==TV_MOTION.lastTitle){
      TVM.reveal(h, 'title', 0);
      var sub = el.querySelector('.tv-hello p'); if(sub) TVM.reveal(sub, 'title', 40);
      var back = el.querySelector('.tv-hello-back'); if(back) TVM.reveal(back, 'title', 80);
    }
    TV_MOTION.lastTitle = t; TV_MOTION.titleSeen = true;
  }
  if(el.parentNode) el.parentNode.classList.toggle('has-head', !!html);
}

/* ---- Barras apiladas (HTML): "Cuerpo y diario" abajo en tinta, "Mente" arriba con rayado ---- */
function tvStackedBarsHTML(days, max){
  var grid = [8,6,4,2,0].map(function(v){ return '<span><b>'+v+'</b></span>'; }).join('');
  var bars = days.map(function(x,i){
    var m = x.split.mind, b = x.split.body, total = m+b;
    var tip = fmtDateLong(x.d)+' · '+total+' de '+max+' prácticas\nMente: '+m+' · Cuerpo y diario: '+b;
    if(!x.valid) tip = fmtDateLong(x.d)+' · antes del reto';
    return '<span class="tv-sbar'+(x.today?' today':'')+(total?'':' empty')+'" data-tip="'+esc(tip)+'" style="--d:'+(i*28)+'ms;">'+
      '<i class="tv-sb-mind'+(m&&b?' gap':'')+'" style="height:'+(m/max*100).toFixed(1)+'%;"></i>'+
      '<i class="tv-sb-body" style="height:'+(b/max*100).toFixed(1)+'%;"></i>'+
    '</span>';
  }).join('');
  var xs = days.map(function(x){ return '<span'+(x.today?' class="today"':'')+'>'+x.label+'</span>'; }).join('');
  var last = days[days.length-1], tot = days.reduce(function(sum,x){ return sum+x.split.mind+x.split.body; },0);
  var aria = 'Prácticas por día en los últimos '+days.length+' días: '+tot+' en total. Hoy, '+(last.split.mind+last.split.body)+' de '+max+' (mente '+last.split.mind+', cuerpo y diario '+last.split.body+').';
  return '<div class="tv-chart tv-stack" role="img" aria-label="'+esc(aria)+'" data-chart-key="'+tvKey('stack',days.map(function(x){ return [x.split.mind,x.split.body]; }))+'">'+
    '<div class="tv-stack-plot"><div class="tv-stack-grid">'+grid+'</div><div class="tv-stack-bars">'+bars+'</div></div>'+
    '<div class="tv-stack-x">'+xs+'</div>'+
  '</div>';
}

/* ---- Tabla de actividad reciente (buscar + filtrar, sin recargar la vista) ---- */
var TV_ACT_FILTERS = [{id:"all", label:"Todo"},{id:"xp", label:"XP"},{id:"logros", label:"Logros"},{id:"retos", label:"Retos"}];
function tvActivityKind(n){
  var t = String(n.type||"");
  if(t==="level_up") return {group:"logros", label:"Nivel", st:"Nuevo nivel", cls:"purple"};
  if(t==="badge") return {group:"logros", label:"Insignia", st:"Desbloqueada", cls:"orange"};
  if(t.indexOf("reto")===0 || t.indexOf("challenge")===0) return {group:"retos", label:"Reto", st:"Activo", cls:"rose"};
  return {group:"xp", label:"XP", st:"Completado", cls:"green"};
}
function tvActivityTableHTML(items, full){
  var head = '<div class="tv-table-head"><div><h2>'+(full?'Toda tu actividad':'Actividad reciente')+'</h2>'+
      '<p class="sub">Lo que has ido completando en The Value</p></div>'+
    '<div class="tv-table-tools">'+
      '<label class="tv-search">'+iconSVG('search',16)+'<input type="search" data-tv-act-search placeholder="Buscar" aria-label="Buscar en tu actividad" value="'+esc(state.tvActQuery||"")+'"></label>'+
      '<button type="button" class="tv-filter-btn" data-tv-act-filter aria-label="Cambiar filtro"><span>Filtro: '+esc((TV_ACT_FILTERS.filter(function(f){ return f.id===(state.tvActFilter||"all"); })[0]||TV_ACT_FILTERS[0]).label)+'</span>'+iconSVG('sliders',15)+'</button>'+
    '</div></div>';
  if(!items){
    /* spinner "sm": no cuenta como vista "cargando", así el panel no repite su animación de entrada al llegar los datos */
    return head+'<div class="tv-table-wrap"><div class="state-panel" style="padding:28px 12px;"><span class="spinner sm"></span><p class="sub" style="margin:0;">Cargando tu actividad…</p></div></div>';
  }
  var rows = items.map(function(n){
    var k = tvActivityKind(n);
    var m = /^\+(\d+)\s*XP\s*[—–-]\s*(.*)$/.exec(n.text||"");
    var label = m ? m[2] : (n.text||"");
    return '<tr data-tv-act-row data-kind="'+k.group+'" data-text="'+esc((label+" "+k.label+" "+k.st).toLowerCase())+'">'+
      '<td><span class="tv-act"><span class="tv-act-ic '+k.cls+'">'+iconSVG(n.icon||'sparkles',15)+'</span><span class="tv-act-txt"><span class="tv-act-l">'+esc(label||"Actividad")+'</span><small class="tv-act-date">'+esc(fmtDateTimeShort(n.createdAt))+'</small></span></span></td>'+
      '<td class="tv-td-muted">'+k.label+'</td>'+
      '<td class="mono">'+(m ? '+'+m[1] : '—')+'</td>'+
      '<td><span class="tv-status '+k.cls+'"><i></i><span>'+k.st+'</span></span></td>'+
      '<td class="tv-td-date">'+esc(fmtDateTimeShort(n.createdAt))+'</td>'+
    '</tr>';
  }).join('');
  var empty = '<tr class="tv-table-empty" data-tv-act-empty'+(items.length?' hidden':'')+'><td colspan="5">'+
    (items.length ? 'Nada coincide con tu búsqueda.' : 'Todavía no hay actividad. Completa cualquier práctica y aparecerá aquí.')+'</td></tr>';
  return head+
    '<div class="tv-table-wrap"><table class="tv-table"><thead><tr><th>Actividad</th><th>Tipo</th><th>XP</th><th>Estado</th><th>Fecha</th></tr></thead>'+
    '<tbody>'+rows+empty+'</tbody></table></div>'+
    (full ? '' : '<div class="tv-table-foot">'+(items.length ? '<span class="tv-td-muted">Últimos '+items.length+' movimientos</span>' : '<button type="button" class="btn" data-tv-go="diario">Ir a Tareas diarias</button>')+
      '<button type="button" class="btn ghost" data-home-subtab="actividad">Ver toda tu actividad'+iconSVG('chevronRight',14)+'</button></div>');
}
function wireActivityTable(root){
  var input = root.querySelector('[data-tv-act-search]'), btn = root.querySelector('[data-tv-act-filter]');
  var rows = Array.prototype.slice.call(root.querySelectorAll('[data-tv-act-row]'));
  var emptyRow = root.querySelector('[data-tv-act-empty]');
  function apply(){
    var q = String(state.tvActQuery||"").trim().toLowerCase(), f = state.tvActFilter||"all", shown = 0;
    rows.forEach(function(tr){
      var ok = (!q || tr.getAttribute('data-text').indexOf(q)>=0) && (f==="all" || tr.getAttribute('data-kind')===f);
      tr.hidden = !ok; if(ok) shown++;
    });
    if(emptyRow && rows.length){ emptyRow.hidden = shown>0; }
  }
  if(input) input.addEventListener('input', function(){ state.tvActQuery = input.value; apply(); });
  if(btn) btn.addEventListener('click', function(){
    var i = TV_ACT_FILTERS.map(function(f){ return f.id; }).indexOf(state.tvActFilter||"all");
    var next = TV_ACT_FILTERS[(i+1)%TV_ACT_FILTERS.length];
    state.tvActFilter = next.id;
    btn.querySelector('span').textContent = 'Filtro: '+next.label;
    apply();
  });
  apply();
}

function homeDashboardHTML(){
  var today = todayISO(), sel = state.selectedDate, isToday = sel===today;
  var dayN = clamp(dayNumberFor(today),0,TOTAL_DAYS);
  var pctReto = Math.round(dayN/TOTAL_DAYS*100);
  var prof = state.gamProfile;
  var streak = tvCurrentStreak();
  var best = Math.max(prof ? (prof.streakDaily.best||0) : 0, streak);
  var lvl = gamLevelInfo(prof ? prof.xp : 0);
  var habits = tvDiarioHabitsFor(sel);
  var done = habits.filter(function(h){ return h.done; }).length;
  var partial = habits.filter(function(h){ return !h.done && h.partial; }).length;
  var html = '<section class="tv-dash" aria-label="Tu panel">';

  /* ---- Prácticas de hoy (como "saldo total") ---- */
  html += '<div class="card tv-c tv-a-hoy">'+
    '<div class="tv-c-row"><span class="tv-c-label">'+(isToday?'Prácticas de hoy':'Prácticas del día')+'</span>'+
      '<button type="button" class="tv-pill-btn" data-tv-pick-date aria-label="Elegir otro día">'+iconSVG('calendar',13)+'<span>'+esc(fmtDateLong(sel))+'</span>'+iconSVG('chevronDown',12)+'</button></div>'+
    '<div class="tv-big">'+done+'<small>/ '+habits.length+' completadas</small></div>'+
    '<div class="tv-delta-row"><span class="tv-delta'+(done?'':' flat')+'">'+Math.round(done/habits.length*100)+'%</span><span>'+(partial ? partial+' en progreso' : (done===habits.length ? '¡Día completo!' : 'del día'))+'</span></div>'+
    '<div class="tv-btn-row">'+
      '<button type="button" class="tv-btn-dark" data-tv-go="diario">'+iconSVG('edit',15)+'<span>Registrar</span></button>'+
      '<button type="button" class="tv-btn-light" data-tv-go="journal:escribir">'+iconSVG('book',15)+'<span>Mi diario</span></button>'+
    '</div>'+
    '<div class="tv-inner">'+
      '<div class="tv-inner-head"><b>Tareas diarias</b><span class="tv-sep"></span><span>'+done+' de '+habits.length+' completadas</span></div>'+
      '<div class="tv-habit-grid">'+habits.map(function(h,i){
        var st = h.done ? ' done' : (h.partial ? ' partial' : '');
        var tip = h.label+(h.done ? ' · completado' : (h.partial ? ' · en progreso ('+h.partial+')' : ' · pendiente'));
        return '<button type="button" class="tv-habit'+st+'" data-tv-habit="'+i+'" data-tip="'+esc(tip)+'" aria-label="'+esc(tip)+'"><span class="tv-dot">'+iconSVG('check',9)+'</span><span class="tv-habit-l">'+esc(h.label)+'</span></button>';
      }).join('')+'</div>'+
    '</div>'+
  '</div>';

  /* ---- Mosaicos 2×2 ---- */
  var ment = analisisMentalidadSeries();
  var mentLast = ment.length ? ment[ment.length-1].value : null;
  var mentDelta = ment.length>1 ? analisisRound1(ment[ment.length-1].value-ment[0].value) : null;
  var activeDays = 0;
  for(var ad=0; ad<dayN; ad++){ if(tvActiveOn(addDaysISO(START_DATE, ad))) activeDays++; }
  function tile(o){
    return '<button type="button" class="tv-tile2'+(o.brand?' brand':'')+'" data-tv-go="'+o.go+'" aria-label="'+esc(o.aria)+'">'+
      '<span class="tv-tile2-top"><span>'+esc(o.label)+'</span><span class="tv-tile2-ic">'+iconSVG(o.icon,16)+'</span></span>'+
      '<span class="tv-tile2-val'+(o.text?' is-text':'')+'">'+o.val+(o.unit?'<small>'+esc(o.unit)+'</small>':'')+'</span>'+
      '<span class="tv-tile2-foot"><span class="tv-delta'+(o.deltaCls?' '+o.deltaCls:'')+'">'+esc(o.pill)+'</span><span>'+esc(o.cap)+'</span></span>'+
    '</button>';
  }
  html += '<div class="card tv-c tv-kpis tv-a-kpis">'+
    tile({brand:true, label:"Racha", icon:"flame", val:streak, unit:(streak===1?'día':'días'), pill:'Mejor: '+best, cap:'tu récord', go:"evolucion:disciplina", aria:"Racha: "+streak+" días. Ver disciplina y hábitos"})+
    tile({label:"Nivel "+lvl.level, icon:"trophy", val:esc(lvl.name||('Nivel '+lvl.level)), text:true, pill:lvl.xp+' XP', cap:(lvl.next ? (lvl.span-lvl.into)+' XP para subir' : 'nivel máximo'), go:"evolucion:resumen", aria:"Nivel "+lvl.level+", "+lvl.name+". Ver mi evolución"})+
    tile({label:"Mentalidad", icon:"sparkles", val:(mentLast!=null?mentLast:'—'), unit:(mentLast!=null?'/10':''), pill:(mentDelta!=null?((mentDelta>0?'↑ +':(mentDelta<0?'↓ ':''))+mentDelta):'Sin datos'), deltaCls:(mentDelta==null||mentDelta===0?'flat':(mentDelta<0?'down':'')), cap:(mentDelta!=null?'desde el inicio':'califica para empezar'), go:"diario:abundancia", aria:"Índice de mentalidad. Ir a Abundancia"})+
    tile({label:"Días activos", icon:"calendar", val:activeDays, unit:'', pill:'de '+dayN, deltaCls:'flat', cap:'días del reto', go:"evolucion:resumen", aria:activeDays+" días activos de "+dayN})+
  '</div>';

  /* ---- IA de Value: el concepto más reciente ---- */
  html += tvConceptHomeCardHTML();

  /* ---- Actividad diaria: barras apiladas (como "ingresos totales") ---- */
  var days = [];
  for(var i=13;i>=0;i--){
    var d = addDaysISO(today,-i), valid = dayNumberFor(d)>=1;
    days.push({d:d, valid:valid, today:i===0, label:TV_DOW_INITIAL[parseISO(d).getDay()], split: valid ? tvDayPracticeSplit(d) : {mind:0, body:0}});
  }
  var thisWeek = days.slice(7).reduce(function(s,x){ return s+x.split.mind+x.split.body; },0);
  var prevWeek = days.slice(0,7).reduce(function(s,x){ return s+x.split.mind+x.split.body; },0);
  var deltaW = thisWeek-prevWeek;
  html += '<div class="card tv-c tv-a-chart">'+
    '<div class="tv-c-row tv-c-row-top"><div><h2>Actividad diaria</h2><p class="sub">Tus prácticas de las últimas dos semanas</p></div>'+
      '<div class="tv-chart-figure">'+thisWeek+'<small>esta semana</small>'+
        ((prevWeek||thisWeek) ? '<span class="tv-delta'+(deltaW>0?'':(deltaW<0?' down':' flat'))+'">'+(deltaW>0?'+':'')+deltaW+'</span>' : '')+'</div></div>'+
    '<div class="tv-inner">'+
      '<div class="tv-inner-head tv-inner-head-split"><b>Prácticas por día</b>'+
        '<span class="tv-legend"><span><i class="tv-lg-mind"></i>Mente</span><span><i class="tv-lg-body"></i>Cuerpo y diario</span></span></div>'+
      tvStackedBarsHTML(days, TV_PRACTICES_MAX)+
    '</div>'+
  '</div>';

  /* ---- Columna izquierda: reto (como "límite de gasto") + espacios (como "mis tarjetas") ---- */
  var spaces = tvHomeSpaces();
  html += '<div class="tv-a-left">'+
    '<div class="card tv-c tv-limitcard">'+
      '<div class="tv-c-row"><span class="tv-c-title">Tu reto de '+TOTAL_DAYS+' días</span><span class="tv-delta flat">'+pctReto+'%</span></div>'+
      '<div class="tv-limit" role="progressbar" aria-valuemin="0" aria-valuemax="'+TOTAL_DAYS+'" aria-valuenow="'+dayN+'" aria-label="Días recorridos del reto"><span style="--p:'+(dayN/TOTAL_DAYS*100).toFixed(2)+'%;"></span></div>'+
      '<div class="tv-c-row tv-limit-legend"><span><b>'+dayN+' '+(dayN===1?'día':'días')+'</b> recorridos de</span><b>'+TOTAL_DAYS+' días</b></div>'+
    '</div>'+
    tvHomeBadgesCardHTML()+
    '<div class="card tv-c tv-spacescard">'+
      '<div class="tv-c-row"><span class="tv-c-title"><span class="tv-c-ic">'+iconSVG('grid',16)+'</span>Tus espacios</span>'+
        '<span class="tv-row-btns"><button type="button" class="tv-round-btn" data-tv-space-scroll="-1" aria-label="Espacio anterior">'+iconSVG('chevronLeft',15)+'</button>'+
        '<button type="button" class="tv-round-btn" data-tv-space-scroll="1" aria-label="Espacio siguiente">'+iconSVG('chevronRight',15)+'</button></span></div>'+
      '<div class="tv-space-row" id="tv-space-row">'+spaces.map(function(c){
        var photo = c.photo || HOME_CARD_PHOTOS[c.id];
        return '<a class="tv-space'+(c.photo || HOME_CARD_PHOTOS[c.id] ? '' : ' is-noimg')+'" href="#'+esc(c.id)+'">'+(photo ? '' : '<span class="tv-space-ic" aria-hidden="true">'+iconSVG(c.icon || 'layers', 26)+'</span>')+
          (photo ? '<img src="'+esc(photo)+'" alt="" loading="lazy" onerror="this.remove()">' : '')+
          '<span class="tv-space-pill">'+esc(c.title)+'</span><span class="tv-space-t">'+esc(c.desc)+'</span></a>';
      }).join('')+'</div>'+
    '</div>'+
  '</div>';

  /* ---- Actividad reciente (como "actividades recientes") ---- */
  html += '<div class="card tv-c tv-tablecard tv-a-table">'+tvActivityTableHTML(homeRecentActivityItems(8), false)+'</div>';

  /* ---- Fila inferior: mentalidad, recorrido de 300 días y equilibrio ---- */
  if(ment.length>=2){
    html += '<div class="card tv-c tv-a-ment"><div class="tv-c-row tv-c-row-top"><div><h2>Índice de mentalidad</h2><p class="sub">Abundancia, gratitud, creencias y perdón</p></div>'+
      '<div class="tv-chart-figure">'+mentLast+'<small>/10</small><span class="tv-delta'+(mentDelta>0?'':(mentDelta<0?' down':' flat'))+'">'+(mentDelta>0?'+':'')+mentDelta+'</span></div></div>'+
      '<div class="tv-inner"><div class="tv-line-box" data-tv-line>'+lineChartSVG(ment.slice(-30), {unit:'', min:0, max:10, h:200})+'</div></div></div>';
  } else {
    html += '<div class="card tv-c tv-a-ment"><div class="tv-c-row tv-c-row-top"><div><h2>Índice de mentalidad</h2><p class="sub">Abundancia, gratitud, creencias y perdón</p></div></div>'+
      tvEmptyHTML('sparkles', 'Califica tus afirmaciones o agradecimientos en dos días distintos y aquí verás cómo evoluciona tu mentalidad.', 'Calificar afirmaciones', 'data-tv-go="diario:abundancia"')+'</div>';
  }
  var heat = {};
  Object.keys(state.days).concat(state.fisicoEntrenamientos.map(function(e){ return e.date; })).forEach(function(k){
    if(!k || heat.hasOwnProperty(k)) return;
    var c = tvDayPracticeCount(k); if(c>0) heat[k] = Math.round(c/TV_PRACTICES_MAX*100);
  });
  var hk = Object.keys(heat), totalP = 0, bestDay = null, bestN = 0;
  hk.forEach(function(k){ var c = tvDayPracticeCount(k); totalP += c; if(c>bestN){ bestN = c; bestDay = k; } });
  html += '<div class="card tv-c tv-a-heat"><div class="tv-c-row tv-c-row-top"><div><h2>Tu recorrido de '+TOTAL_DAYS+' días</h2><p class="sub">Cada cuadro es un día; más intenso = más prácticas</p></div>'+
      '<div class="tv-chart-figure">'+hk.length+'<small>días activos</small></div></div>'+
    '<div class="tv-heat-body"><div class="tv-heat-main"><div class="tv-heat-scroll">'+heatmapSVG(heat, START_DATE, addDaysISO(START_DATE, TOTAL_DAYS-1), '--accent', function(v){ return Math.round(v/100*TV_PRACTICES_MAX)+' de '+TV_PRACTICES_MAX+' prácticas'; })+'</div>'+
      '<div class="tv-legend"><span><i style="background:var(--surface-2)"></i>Sin registro</span><span><i style="background:color-mix(in srgb,var(--accent) 40%,var(--surface-2))"></i>Algunas</span><span><i style="background:var(--accent)"></i>Día completo</span><span><i class="tv-lg-future"></i>Por venir</span></div></div>'+
    '<div class="tv-stat-row">'+
      '<div><b>'+totalP+'</b><span>prácticas registradas</span></div>'+
      '<div><b>'+(hk.length ? analisisRound1(totalP/hk.length) : 0)+'</b><span>promedio por día activo</span></div>'+
      '<div><b>'+(bestDay ? bestN+'/'+TV_PRACTICES_MAX : '—')+'</b><span>'+(bestDay ? 'tu mejor día · '+esc(analisisFmtShort(bestDay)) : 'tu mejor día')+'</span></div>'+
    '</div></div></div>';
  var dimLabels = [], dimRatings = {};
  var allVars = analisisVariables();
  ANALISIS_DIMENSIONS.forEach(function(dm){
    var normed = [];
    allVars.forEach(function(v){
      if(v.dim!==dm.id || !v.points.length) return;
      var st = analisisSeriesStats(v.points);
      if(v.unit==="%") normed.push(st.avg/10); else if(v.unit==="/10") normed.push(st.avg);
    });
    if(normed.length){ var short = dm.label.split(' / ')[0].split(' y ')[0]; dimLabels.push(short); dimRatings[short] = analisisRound1(analisisAvg(normed)); }
  });
  html += '<div class="card tv-c tv-a-radar"><div class="tv-c-row tv-c-row-top"><div><h2>Equilibrio de tu evolución</h2><p class="sub">Tus dimensiones en escala 1-10</p></div></div>'+
    (dimLabels.length>=3 ? radarSVG(dimRatings, dimLabels)+'<div class="tv-dim-list">'+dimLabels.map(function(l){ return '<span class="tv-dim-chip">'+esc(l)+' <b>'+dimRatings[l]+'</b></span>'; }).join('')+'</div>'
      : tvEmptyHTML('compass', 'Cuando registres datos en al menos tres dimensiones (por ejemplo afirmaciones, alimentación y pensamientos) aparecerá tu radar.', 'Ir a Tareas diarias', 'data-tv-go="diario"'))+
  '</div>';
  html += '</section>';
  return html;
}
function wireHomeDashboard(){
  var habits = tvDiarioHabitsFor(state.selectedDate);
  $all('[data-tv-habit]').forEach(function(btn){
    btn.addEventListener('click', function(){ var h = habits[+btn.getAttribute('data-tv-habit')]; if(h) h.go(); });
  });
  var row = document.getElementById('tv-space-row');
  $all('[data-tv-space-scroll]').forEach(function(btn){
    btn.addEventListener('click', function(){
      if(!row) return;
      var card = row.querySelector('.tv-space'); var step = card ? card.offsetWidth+12 : 200;
      row.scrollBy({left: step*(+btn.getAttribute('data-tv-space-scroll')), behavior: TV_MOTION.reduce ? 'auto' : 'smooth'});
    });
  });
  var main = document.getElementById('main');
  if(main && main.querySelector('[data-tv-act-search]')) wireActivityTable(main);
  /* El gráfico de mentalidad se dibuja al ancho real de su tarjeta: así el texto y los trazos
     conservan su tamaño en vez de encogerse o agrandarse con la rejilla. */
  var lineBox = main && main.querySelector('[data-tv-line]');
  if(lineBox){
    var lw = Math.round(lineBox.clientWidth), lh = Math.round(lineBox.clientHeight);
    if(lw>=220) lineBox.innerHTML = lineChartSVG(analisisMentalidadSeries().slice(-30), {unit:'', min:0, max:10, w:lw, h:clamp(lh,180,340)});
  }
}
/* El botón de fecha del panel abre el selector nativo del día. */
document.addEventListener('click', function(e){
  var b = e.target && e.target.closest ? e.target.closest('[data-tv-pick-date]') : null;
  if(!b) return;
  var input = document.getElementById('date-input'); if(!input) return;
  try{ if(input.showPicker){ input.showPicker(); return; } }catch(err){}
  input.focus(); input.click();
});
/* Pestañas de Inicio (panel / actividad), estén en la cabecera o en el contenido. */
document.addEventListener('click', function(e){
  var b = e.target && e.target.closest ? e.target.closest('[data-home-subtab]') : null;
  if(!b) return;
  state.activeTab = "home";
  state.homeSubtab = b.getAttribute('data-home-subtab');
  renderAll();
});

/* ====================================================================
   THE VALUE — movimiento e interacción
   - Entrada escalonada de las tarjetas solo cuando cambias de vista (nunca en los
     refrescos automáticos de datos, para que nada "parpadee").
   - Gráficos que se dibujan la primera vez que aparecen; cifras que cuentan hasta su valor.
   - Indicador deslizante en la barra superior, barra de pestañas inferior en móvil.
   - Tooltip compartido para cualquier elemento con data-tip.
   - Mantiene la URL (#pestaña) sincronizada con la vista real, para que los botones de la
     barra superior siempre lleven a donde dicen aunque hayas llegado por un acceso directo.
   Respeta "reducir movimiento" del sistema.
   ==================================================================== */
var TV_MOTION = {lastSig:null, lastTab:null, enterTimer:null, charts:{}, counted:{}, reduce:false};
try{
  var tvMq = window.matchMedia('(prefers-reduced-motion: reduce)');
  TV_MOTION.reduce = tvMq.matches;
  if(tvMq.addEventListener) tvMq.addEventListener('change', function(e){ TV_MOTION.reduce = e.matches; });
}catch(e){}

/* ============================================================
   Movimiento · MOTION SPEC «Soft 3D / Clay-Glass»
   Valores de /motion/MOTION_SPEC.md (sección 3). Sin librerías:
   CSS + Web Animations API. Cada spring se simula una vez y se
   convierte en una curva CSS linear() con su duración, así sirve
   igual en transiciones CSS y en element.animate().
   ============================================================ */
var TVM = (function(){
  var ease = {
    out:     [0.22, 1, 0.36, 1],   // entradas: fade, blur, desplazamientos
    outExpo: [0.16, 1, 0.3, 1],    // contadores, barras, líneas
    inOut:   [0.65, 0, 0.35, 1]    // salidas
  };
  var SPRING_DEF = {
    indicator: {stiffness:500, damping:26, mass:1},  // pill activo: pico ~170 ms (~10 %)
    bouncy:    {stiffness:100, damping:11, mass:1},  // dock, ilustración 3D (~12 %)
    jelly:     {stiffness:350, damping:8,  mass:1},  // panel del carril al cargar (solo 0.95 → 1)
    hover:     {stiffness:400, damping:22, mass:1},  // hover / tap
    pop:       {stiffness:260, damping:22, mass:1}   // pop-in sin rebote visible
  };
  var stagger = {nav:60, cards:65, inner:70, items:45, rows:40, chat:50, exit:35};   // ms
  function bz(p){ return 'cubic-bezier('+p.join(',')+')'; }

  var linearOK = false;
  try{ linearOK = !!(window.CSS && CSS.supports && CSS.supports('animation-timing-function', 'linear(0, 0.5, 1)')); }catch(e){}

  /* Spring 0 → 1 sin velocidad inicial. Euler semi-implícito a 1 ms. Termina cuando queda a
     menos del 0,4 % del destino y casi quieto (ese resto ya no se ve en pantalla). */
  function simulate(s){
    var k = s.stiffness, c = s.damping, m = s.mass || 1, x = 0, v = 0, dt = 1/1000, xs = [0], rest = 0, T = 0;
    for(var i=1; i<=4000; i++){
      var a = (-k*(x-1) - c*v)/m; v += a*dt; x += v*dt; xs.push(x);
      if(Math.abs(x-1) < 0.004 && Math.abs(v) < 0.05){ if(++rest >= 16){ T = i; break; } } else rest = 0;
    }
    if(!T) T = xs.length-1;
    var n = Math.min(64, Math.max(16, Math.round(T/12))), pts = [];
    for(var j=0; j<=n; j++){ var t = Math.round(j*T/n); pts.push(j===n ? 1 : Math.round(xs[t]*10000)/10000); }
    return {duration:T, easing:'linear('+pts.join(', ')+')'};
  }
  var springs = {};
  Object.keys(SPRING_DEF).forEach(function(name){
    var r = simulate(SPRING_DEF[name]);
    springs[name] = linearOK ? r : {
      /* Navegador sin linear(): curva parecida, algo más corta porque una bézier termina en seco. */
      duration: Math.round(r.duration*0.7),
      easing: (name==="pop" || name==="hover") ? bz(ease.out) : 'cubic-bezier(.34,1.3,.64,1)'
    };
  });

  /* Curva bézier como función (contadores en JS). */
  function bezierFn(p){
    var x1 = p[0], y1 = p[1], x2 = p[2], y2 = p[3];
    function cx(t){ return ((1-3*x2+3*x1)*t + (3*x2-6*x1))*t*t + 3*x1*t; }
    function cy(t){ return ((1-3*y2+3*y1)*t + (3*y2-6*y1))*t*t + 3*y1*t; }
    function dx(t){ return 3*(1-3*x2+3*x1)*t*t + 2*(3*x2-6*x1)*t + 3*x1; }
    return function(x){
      if(x<=0) return 0; if(x>=1) return 1;
      var t = x;
      for(var i=0; i<6; i++){ var d = dx(t); if(Math.abs(d) < 1e-6) break; t -= (cx(t)-x)/d; }
      if(t<0 || t>1 || Math.abs(cx(t)-x) > 1e-4){ var lo = 0, hi = 1; t = x; for(var j=0; j<30; j++){ if(cx(t) < x) lo = t; else hi = t; t = (lo+hi)/2; } }
      return cy(t);
    };
  }
  var easeFn = {out:bezierFn(ease.out), outExpo:bezierFn(ease.outExpo), inOut:bezierFn(ease.inOut)};

  function reduce(){ return !!(typeof TV_MOTION!=="undefined" && TV_MOTION.reduce); }

  function animate(el, keyframes, opts){
    if(!el || !el.animate) return null;
    opts = opts || {};
    try{
      return el.animate(keyframes, {
        duration: opts.duration==null ? 300 : opts.duration,
        delay: opts.delay || 0,
        easing: opts.easing || bz(ease.out),
        fill: opts.fill || 'backwards'      // al terminar no queda nada puesto (ni filter ni transform)
      });
    }catch(e){ return null; }
  }

  /* Presets de entrada (sección 3). y/scale en px/unidades, blur en px. */
  var PRESET = {
    blurIn:   {from:{o:0, y:12, s:.98, b:10}, dur:450},
    cardIn:   {from:{o:0, y:12, s:.97, b:10}, dur:450},
    blurInSm: {from:{o:0, y:6, b:6}, dur:350},
    row:      {from:{o:0, y:10, b:8}, dur:400},
    title:    {from:{o:0, y:8, b:4}, dur:300},
    label:    {from:{o:0, b:4}, dur:250},
    fade:     {from:{o:0}, dur:300},
    riseIn:   {from:{o:0, y:48, s:.92, b:8},  spring:'bouncy',    oDur:300, bDur:350, origin:'50% 100%'},
    growIn:   {from:{o:0, y:16, s:.75, b:10}, spring:'pop',       oDur:250, bDur:300, origin:'50% 100%'},
    dock:     {from:{o:0, y:40, s:.9, b:8},   spring:'bouncy',    oDur:300, bDur:350},
    bubble:   {from:{o:0, s:.8, b:8},         spring:'indicator', oDur:250, bDur:300},
    jelly:    {from:{s:.95},                  spring:'jelly',     origin:'50% 100%'}
  };
  function tf(y, s, x){
    var p = [];
    if(x) p.push('translateX('+x+'px)');
    if(y) p.push('translateY('+y+'px)');
    if(s!=null && s!==1) p.push('scale('+s+')');
    return p.length ? p.join(' ') : 'none';
  }
  /* Entrada de un elemento con un preset. opts: {noMove, origin}. Devuelve la animación principal. */
  function reveal(el, name, delay, opts){
    var P = PRESET[name] || PRESET.blurIn, f = P.from; opts = opts || {}; delay = delay || 0;
    if(!el || !el.animate) return null;
    /* Delay negativo = la animación ya iba por la mitad (la vista se volvió a pintar): sigue desde ahí. */
    if(delay < -(P.spring ? springs[P.spring].duration : P.dur)) return null;
    if(reduce()){
      if(f.o==null) return null;
      return animate(el, [{opacity:0},{opacity:1}], {duration:150, delay:Math.min(delay, 120), easing:'ease-out'});
    }
    var move = !opts.noMove && (f.y || f.s!=null);
    if(move){
      /* Un elemento con transform propio (centrado con translate, rotado…) solo hace fade + blur:
         si lo movemos, al terminar saltaría a su transform. */
      try{ var cs = getComputedStyle(el).transform; if(cs && cs!=="none") move = false; }catch(e){}
    }
    var origin = opts.origin || P.origin;
    if(!P.spring){
      var a = {}, b = {};
      if(f.o!=null){ a.opacity = f.o; b.opacity = 1; }
      if(f.b && !opts.noBlur){ a.filter = 'blur('+f.b+'px)'; b.filter = 'blur(0px)'; }
      if(move){ a.transform = tf(f.y, f.s); b.transform = 'none'; if(origin){ a.transformOrigin = b.transformOrigin = origin; } }
      return animate(el, [a, b], {duration:P.dur, delay:delay, easing:bz(ease.out)});
    }
    var sp = springs[P.spring], main = null;
    if(move || name==="jelly"){
      var k0 = {transform:tf(f.y, f.s)}, k1 = {transform:'none'};
      if(origin){ k0.transformOrigin = k1.transformOrigin = origin; }
      main = animate(el, [k0, k1], {duration:sp.duration, delay:delay, easing:sp.easing});
    }
    if(f.o!=null){ var ao = animate(el, [{opacity:f.o},{opacity:1}], {duration:P.oDur||250, delay:delay, easing:bz(ease.out)}); main = main || ao; }
    if(f.b && !opts.noBlur) animate(el, [{filter:'blur('+f.b+'px)'},{filter:'blur(0px)'}], {duration:P.bDur||300, delay:delay, easing:bz(ease.out)});
    return main;
  }

  /* Salida (sección 7): opacity → 0, blur → 8 px, scale → 0.98, 250 ms ease.inOut. Se queda oculto. */
  function exitAnim(el, delay){
    if(reduce()) return animate(el, [{opacity:1},{opacity:0}], {duration:120, delay:0, easing:'linear', fill:'forwards'});
    return animate(el, [{opacity:1, filter:'blur(0px)', transform:'none'}, {opacity:0, filter:'blur(8px)', transform:'scale(.98)'}],
      {duration:250, delay:delay||0, easing:bz(ease.inOut), fill:'forwards'});
  }

  /* Relleno de barras de izquierda a derecha con clip-path (sección 6.10). */
  function fill(el, delay, dur, round){
    if(!el || reduce() || (delay||0) < -(dur || 700)) return null;
    var r = round==null ? ' round 999px' : (round ? ' round '+round : '');
    return animate(el, [{clipPath:'inset(0 100% 0 0'+r+')'}, {clipPath:'inset(0 0% 0 0'+r+')'}],
      {duration:dur || 700, delay:delay||0, easing:bz(ease.outExpo)});
  }

  /* Contador (sección 6.3): de `from` a `to` en ~1.1 s con curva expo-out. Escribe con `write(v)`. */
  function count(from, to, opts){
    opts = opts || {};
    var dur = opts.duration || 1100, delay = opts.delay || 0, fn = easeFn.outExpo, write = opts.write, t0 = null, stopped = false;
    if(reduce() || !(dur>0) || delay <= -dur){ write(to); return {stop:function(){}}; }
    write(delay < 0 ? from + (to-from)*fn(-delay/dur) : from);
    function step(ts){
      if(stopped) return;
      if(opts.alive && !opts.alive()) return;
      if(t0===null) t0 = ts + delay;
      var p = Math.min(1, Math.max(0, (ts-t0)/dur));
      write(p>=1 ? to : from + (to-from)*fn(p));
      if(p<1) requestAnimationFrame(step);
    }
    requestAnimationFrame(step);
    return {stop:function(){ stopped = true; }};
  }

  /* Los springs también como variables CSS, para transiciones de hover/tap/pop. */
  function exposeCSS(){
    try{
      var root = document.documentElement.style;
      ['hover','pop','indicator','bouncy'].forEach(function(n){
        if(linearOK) root.setProperty('--m-spring-'+n, springs[n].easing);
        root.setProperty('--m-spring-'+n+'-dur', springs[n].duration+'ms');
      });
    }catch(e){}
  }
  exposeCSS();

  return {ease:ease, bz:bz, springs:springs, stagger:stagger, easeFn:easeFn, linearOK:linearOK,
    reduce:reduce, animate:animate, reveal:reveal, exitAnim:exitAnim, fill:fill, count:count, PRESET:PRESET};
})();
try{ window.TVMotion = TVM; }catch(e){}   /* para depurar desde la consola */

var TV_SUBTAB_KEY = {diario:"diarioSubtab", cuerpo:"cuerpoSubtab", icp:"icpSubtab", analisis:"analisisSubtab", evolucion:"gamSubtab",
  comunidad:"communitySubtab", config:"configSection", retos:"retosSubtab", journal:"journalSubtab", home:"homeSubtab"};

function tvViewSignature(){
  var keys = Object.keys(state).filter(function(k){
    return /(Subtab|LeccionActiva|NivelActivo|WizardStep|configSection|IcpRecursosView|ActiveGroupId|ActiveConvUid|ViewProfileUid|PlanActivoId)$/.test(k);
  }).sort();
  var parts = [state.activeTab];
  keys.forEach(function(k){ var v = state[k]; parts.push(k+'='+(v==null?'':(typeof v==='object'?JSON.stringify(v):String(v)))); });
  try{ parts.push(JSON.stringify(state.diarioModuleViewBySubtab||{})); }catch(e){}
  var main = document.getElementById('main');
  var loading = !!(main && main.querySelector('.state-panel .spinner:not(.sm)'));
  parts.push(loading ? 'loading' : 'ready');
  return parts.join('|');
}
var TV_GRID_SEL = '.tv-dash,.tv-kpis,.tv-a-left,.grid-2,.home-grid,.landing-grid,.tile-grid,.tv-kpi-grid,.tv-chart-grid,.icp-course-row,.diario-inicio-row,.gam-badge-grid,.badge-grid,.community-grid,.stat-grid,.gam-streak-row,.share-source-grid';
function tvIndexChildren(main){
  var kids = main.children;
  for(var i=0;i<kids.length;i++) kids[i].style.setProperty('--i', Math.min(i,10));
  $all(TV_GRID_SEL, main).forEach(function(g){
    Array.prototype.forEach.call(g.children, function(c,j){ c.style.setProperty('--j', Math.min(j,10)); });
  });
}
/* ---- MOTION SPEC 4–7: cascada de entrada y salida entre vistas ----
   Cada vista nueva entra en orden de lectura con blur reveal: primero el contenedor, luego su
   contenido. Las tarjetas tipo KPI orquestan a sus hijos (etiqueta → valor → variación) y la cifra
   cuenta cuando se vuelve visible. Solo se anima lo que está en pantalla (máx. ~20 blurs a la vez):
   lo de más abajo ya está en su sitio cuando llegas. La vista vieja sale escalonada con blur
   (250 ms, 35 ms entre piezas) y se solapa con la nueva, que empieza a los 250 ms. */
var TV_VT_GROUP = TV_GRID_SEL+',.tv-body-grid,.tv-routine-grid,.tv-recipe-grid,.tv-plan-grid,.tv-tip-grid';
var TV_VT_INNER = '.tv-tile2,.tv-kpi,.stat,.tile,.profile-stat,.gam-streak-card,.tv-trial-banner,.tv-ann,.tv-c.tv-a-hoy';
var TV_VT_BARS = '.progress > span,.camino-progress-fill,.tv-meter > span,.gam-xpbar-fill,.tv-trial-bar > i';
var TV_VT_LIST = '.list-item,.notif-row,.lesson-row,.lesson-task-row,.value-item,.tv-habit,.tv-diet-task,.tv-diet-item,.icp-lesson-item';
var TV_VT_SKIP = '.tv-vt-old,.tv-pill-ind,script,style,template';
function tvVtExitAllowed(){
  /* En navegadores automatizados (pruebas) la vista vieja no se queda 0,4 s duplicada en el DOM. */
  try{ if(navigator.webdriver && !window.__tvMotionE2E) return false; }catch(e){}
  return !TVM.reduce();
}
function tvVtEls(parent){
  var out = [];
  for(var c = parent.firstElementChild; c; c = c.nextElementSibling){
    if(c.matches(TV_VT_SKIP)) continue;
    if(c.offsetWidth===0 && c.offsetHeight===0) continue;
    out.push(c);
  }
  return out;
}
function tvVtInView(el, vh){ var r = el.getBoundingClientRect(); return r.bottom > 0 && r.top < vh && r.width > 0; }
function tvVtBusy(el){
  /* Si ya tiene una entrada CSS propia (gráficos, listas con .tv-anim-in…), no la pisamos. */
  try{ var a = el.getAnimations ? el.getAnimations() : []; for(var i=0;i<a.length;i++){ if(a[i].animationName) return true; } }catch(e){}
  return false;
}
function tvOrchestrate(main, page0, elapsed){
  var vh = window.innerHeight || 800, st = TVM.stagger, last = 0, e = elapsed || 0;
  /* MOTION SPEC 9: máximo ~20 blurs a la vez (contando el shell en la primera carga). Las tarjetas
     siempre llevan blur; sus hijos, listas, filas y burbujas solo si queda sitio (si no, fade + subida). */
  var buckets = {}, LIMIT = TV_MOTION.contentShown ? 16 : 12, later = [];
  function blurOK(t0, dur, force){
    var a = Math.floor(t0/50), z = Math.floor((t0+dur)/50), i;
    if(!force){ for(i=a; i<=z; i++){ if((buckets[i]||0) >= LIMIT) return false; } }
    for(i=a; i<=z; i++) buckets[i] = (buckets[i]||0)+1;
    return true;
  }
  function at(el, t){ el.setAttribute('data-vt-at', String(Math.round(t - e))); if(t>last) last = t; }
  function extras(el, t){
    $all('.tv-chart', el).forEach(function(c){ c.style.setProperty('--vt-base', Math.round(t + 150 - e)+'ms'); });
    if(TVM.reduce()) return;
    $all(TV_VT_BARS, el).forEach(function(b){ if(tvVtInView(b, vh)) TVM.fill(b, t + 180 - e); });
    /* Barra apilada: segmento a segmento, de izquierda a derecha (6.10). */
    $all('.tv-diet-stack', el).forEach(function(sb){
      if(!tvVtInView(sb, vh)) return;
      Array.prototype.forEach.call(sb.children, function(seg, i){ TVM.fill(seg, t + 180 + i*120 - e, 500, 0); });
    });
    /* Filas de tabla cada 40 ms; solo las ~12 primeras visibles (6.13). */
    $all('tbody > tr', el).filter(function(r){ return tvVtInView(r, vh); }).slice(0, 12).forEach(function(r, i){
      var tr = t + 220 + i*st.rows; TVM.reveal(r, 'row', tr - e, {noBlur:!blurOK(tr, 400)});
    });
    /* Ítems de lista cada 45 ms (6.11), sin rebote. */
    $all(TV_VT_LIST, el).filter(function(x){ return !x.hasAttribute('data-vt-at') && tvVtInView(x, vh); }).slice(0, 10).forEach(function(x, i){
      var tx = t + 180 + i*st.items; TVM.reveal(x, 'blurInSm', tx - e, {noBlur:!blurOK(tx, 350)});
    });
    /* Ilustraciones 3D del banner (espacio listo, 6.9): suben con spring.bouncy; la planta crece tarde. */
    $all('.tv-hero-art', el).forEach(function(a){ TVM.reveal(a, 'riseIn', t + 330 - e); });
    $all('.tv-hero-plant', el).forEach(function(a){ TVM.reveal(a, 'growIn', t + 850 - e); });
    /* Burbujas de chat: crecen desde su esquina, una tras otra (6.12). */
    $all('.dm-bubble', el).filter(function(x){ return tvVtInView(x, vh); }).slice(-10).forEach(function(x, i){
      var tb = t + 260 + i*st.chat; TVM.reveal(x, 'bubble', tb - e, {origin: x.classList.contains('mine') ? '100% 100%' : '0% 100%', noBlur:!blurOK(tb, 300)});
    });
  }
  function card(el, t){
    if(tvVtBusy(el)) return;
    blurOK(t, 450, true);
    TVM.reveal(el, el.classList.contains('card') || el.matches(TV_VT_INNER) ? 'cardIn' : 'blurIn', t - e); at(el, t);
    later.push(function(){
      if(el.matches(TV_VT_INNER)){
        tvVtEls(el).forEach(function(k, i){ var tk = t + 130 + i*st.inner; if(tvVtBusy(k)) return; TVM.reveal(k, 'blurInSm', tk - e, {noBlur:!blurOK(tk, 350)}); at(k, tk); });
      }
      extras(el, t);
    });
  }
  function group(el, t){
    var self = el.classList.contains('card');
    if(self){ blurOK(t, 450, true); TVM.reveal(el, 'cardIn', t - e); at(el, t); }
    var j = 0;
    tvVtEls(el).forEach(function(k){
      if(!tvVtInView(k, vh)) return;
      var tk = t + 80 + (j++)*st.cards;
      if(k.matches(TV_VT_GROUP) && k.children.length>1) group(k, tk); else card(k, tk);
    });
    if(self) later.push(function(){ extras(el, t); });
  }
  var slot = 0;
  tvVtEls(main).forEach(function(k){
    if(!tvVtInView(k, vh)) return;
    var t = page0 + (slot++)*st.cards;
    if(k.matches(TV_VT_GROUP) && k.children.length>1) group(k, t); else card(k, t);
  });
  later.forEach(function(fn){ fn(); });
  return last;
}
/* Salida: la vista vieja se queda encima, en el mismo sitio, y se difumina pieza a pieza. */
function tvPageExit(main, nodes, shift){
  var prev = main.querySelector(':scope > .tv-vt-old'); if(prev) prev.parentNode.removeChild(prev);
  TV_MOTION.exitOv = null;
  if(!nodes.length) return;
  var cs = getComputedStyle(main), vh = window.innerHeight || 800;
  var ov = document.createElement('div');
  ov.className = 'tv-vt-old'; ov.setAttribute('aria-hidden', 'true');
  try{ ov.inert = true; }catch(e){}
  ov.style.cssText = 'position:absolute;left:-40px;right:-40px;top:'+(-shift)+'px;z-index:3;pointer-events:none;overflow:hidden;'+
    'box-sizing:border-box;padding:'+cs.paddingTop+' '+(40+(parseFloat(cs.paddingRight)||0))+'px 0 '+(40+(parseFloat(cs.paddingLeft)||0))+'px;display:'+cs.display+';grid-template-columns:'+cs.gridTemplateColumns+';'+
    'column-gap:'+cs.columnGap+';row-gap:'+cs.rowGap+';align-items:'+cs.alignItems+';justify-items:'+cs.justifyItems+';';
  nodes.forEach(function(n){
    /* Sin ids duplicados mientras sale (salvo los <defs> de los SVG, que los rellenos necesitan). */
    if(n.id) n.removeAttribute('id');
    $all('[id]', n).forEach(function(x){ if(!x.closest('defs')) x.removeAttribute('id'); });
    $all('iframe', n).forEach(function(f){
      var ph = document.createElement('div');
      ph.className = f.className; ph.setAttribute('style', (f.getAttribute('style')||'')+';display:block;width:100%;aspect-ratio:16/9;background:var(--surface-2);border-radius:inherit;');
      f.parentNode.replaceChild(ph, f);
    });
    ov.appendChild(n);
  });
  main.appendChild(ov);
  var r = ov.getBoundingClientRect();
  ov.style.height = Math.max(0, Math.min(r.height, vh - r.top))+'px';
  /* Orden de lectura, a nivel de tarjeta: arriba → abajo, izquierda → derecha. */
  var pieces = [];
  tvVtEls(ov).forEach(function(k){
    if(k.matches(TV_VT_GROUP) && k.children.length>1) tvVtEls(k).forEach(function(c){ pieces.push(c); });
    else pieces.push(k);
  });
  var vis = pieces.filter(function(p){ return tvVtInView(p, vh); }).map(function(p){ var b = p.getBoundingClientRect(); return {el:p, y:Math.round(b.top/8), x:b.left}; });
  vis.sort(function(a, b){ return a.y-b.y || a.x-b.x; });
  pieces.forEach(function(p){ if(vis.every(function(v){ return v.el!==p; })) p.style.visibility = 'hidden'; });
  var lastDelay = 0;
  vis.forEach(function(v, i){ var d = Math.min(i, 7)*TVM.stagger.exit; lastDelay = Math.max(lastDelay, d); TVM.exitAnim(v.el, d); });
  clearTimeout(TV_MOTION.exitTimer);
  TV_MOTION.exitOv = ov; TV_MOTION.exitUntil = performance.now() + 250 + lastDelay + 60;
  TV_MOTION.exitTimer = setTimeout(function(){ if(ov.parentNode) ov.parentNode.removeChild(ov); if(TV_MOTION.exitOv===ov) TV_MOTION.exitOv = null; }, 250 + lastDelay + 60);
}
try{ window.TVMotion.info = function(){ return {db:!!state.db, uid:!!myUid(), sig:TV_MOTION.lastSig, shown:!!TV_MOTION.contentShown, shell:!!TV_MOTION.shellDone}; }; }catch(e){}
function tvAfterMainRender(records){
  var main = document.getElementById('main'); if(!main) return;
  var removed = [], added = [];
  (records || []).forEach(function(r){
    if(r.target!==main) return;
    for(var i=0;i<r.addedNodes.length;i++) added.push(r.addedNodes[i]);
    for(var j=0;j<r.removedNodes.length;j++){ var n = r.removedNodes[j]; if(n.nodeType===1 && !n.classList.contains('tv-vt-old')) removed.push(n); }
  });
  /* Si en el mismo lote se pintó y se reemplazó otra vez, esa versión intermedia nunca se vio. */
  removed = removed.filter(function(n){ return added.indexOf(n)<0 && !n.parentNode; });
  /* Cambios que hace la propia transición (añadir o quitar la capa de salida): nada que hacer. */
  var onlyOverlay = (records || []).length && (records || []).every(function(r){
    var all = Array.prototype.slice.call(r.addedNodes).concat(Array.prototype.slice.call(r.removedNodes));
    return all.length && all.every(function(n){ return n.nodeType===1 && n.classList.contains('tv-vt-old'); });
  });
  if(onlyOverlay) return;
  /* Antes de tener sesión (detrás de la pantalla de entrada) no se anima ni se cuenta como vista vista:
     la primera vista con sesión es la que hace la cascada inicial. */
  var au = document.getElementById('tv-auth');
  var ready = !!(state.db && myUid()) && !(au && !au.classList.contains('tv-auth-leave'));
  if(!ready) return;
  var now = performance.now();
  /* La vista se volvió a pintar mientras la vieja aún salía: la capa de salida sigue su curso. */
  var xo = TV_MOTION.exitOv;
  if(xo && !xo.parentNode && now < (TV_MOTION.exitUntil || 0)) main.appendChild(xo);
  var sig = tvViewSignature();
  var isNewView = sig!==TV_MOTION.lastSig;
  var tabChanged = state.activeTab!==TV_MOTION.lastTab;
  var wasLoading = /\|loading$/.test(TV_MOTION.lastSig || '');
  TV_MOTION.lastSig = sig; TV_MOTION.lastTab = state.activeTab;
  if(!isNewView){
    /* Misma vista repintada (llegan datos) en plena cascada: las piezas nuevas siguen donde iban. */
    var el = now - (TV_MOTION.cascadeT0 || -1e9);
    var fresh = added.some(function(n){ return n.nodeType===1 && !n.classList.contains('tv-vt-old'); });
    if(fresh && el < (TV_MOTION.cascadeLen || 0)){
      tvOrchestrate(main, TV_MOTION.cascadePage0, el);
      tvAnimateNewCharts(main, true);
      tvCountUps(main, el);
    }
    return;
  }
  TV_MOTION.charts = {}; TV_MOTION.counted = {};
  /* Al cambiar de vista, si estabas más abajo del inicio del contenido, vuelve arriba. */
  var y0 = window.pageYOffset;
  var anchor = document.querySelector('.topbar') || main;   // incluye la cabecera (saludo / volver)
  var top = anchor.getBoundingClientRect().top + window.pageYOffset - 100;
  if(tabChanged) { if(window.pageYOffset > 0) window.scrollTo(0, 0); }
  else if(window.pageYOffset > top+40) window.scrollTo(0, Math.max(0, top));
  tvIndexChildren(main);
  var loading = /\|loading$/.test(sig);
  if(TV_MOTION.contentShown && !wasLoading && removed.length && tvVtExitAllowed()){
    var mTop = main.getBoundingClientRect().top + window.pageYOffset;
    var moved = TV_MOTION.preMainTop!=null ? mTop - TV_MOTION.preMainTop : 0;
    tvPageExit(main, removed, (y0 - window.pageYOffset) + moved);
  }
  var first = !TV_MOTION.contentShown;
  var page0 = first ? 120 + (au ? 250 : (TV_MOTION.introBase || 0)) : (wasLoading ? 120 : 250);
  TV_MOTION.cascadeT0 = now; TV_MOTION.cascadePage0 = page0;
  TV_MOTION.cascadeLen = tvOrchestrate(main, page0, 0) + 900;
  if(!loading) TV_MOTION.contentShown = true;
  tvAnimateNewCharts(main);
  tvCountUps(main);
}
function tvAnimateNewCharts(root, force){
  var seen = {};
  $all('.tv-chart', root).forEach(function(ch){
    if(ch.closest('.tv-vt-old')) return;   // la vista que sale no se vuelve a dibujar
    var k = ch.getAttribute('data-chart-key') || 'c';
    seen[k] = (seen[k]||0)+1; k += '#'+seen[k];
    if(TV_MOTION.charts[k] && !force) return;
    TV_MOTION.charts[k] = true;
    if(!TV_MOTION.reduce) ch.classList.add('tv-anim');
  });
}
/* Momento en que una cifra se vuelve visible: lo marca la cascada de entrada (data-vt-at, en ms). */
function tvCountDelay(el){
  var host = el.closest ? el.closest('[data-vt-at]') : null;
  var at = host ? parseFloat(host.getAttribute('data-vt-at')) : NaN;
  return isNaN(at) ? 100 : at + 120;
}
/* Cifras que cuentan desde 0 hasta su valor (solo números simples con sufijo, p. ej. 45%, 3.5h). */
var TV_COUNT_SEL = '.tv-big,.tv-tile2-val,.tile-value,.stat .n,.tv-kpi-value,.tv-chart-figure,.profile-stat .n,.gam-streak-card .n';
function tvCountUps(root, elapsed){
  if(TV_MOTION.reduce) return;
  var cont = elapsed!=null;
  var seen = {};
  $all(TV_COUNT_SEL, root).forEach(function(el){
    if(el.closest('.tv-vt-old')) return;   // ni vuelve a contar
    var node = el.firstChild;
    if(!node || node.nodeType!==3) return;
    var txt = node.nodeValue;
    var m = /^(\s*)(\d+(?:\.\d+)?)(\D{0,4})$/.exec(txt);
    if(!m) return;
    var key = txt+'@'+(el.className||'');
    seen[key] = (seen[key]||0)+1; key += '#'+seen[key];
    if(TV_MOTION.counted[key] && !cont) return;
    TV_MOTION.counted[key] = true;
    var target = parseFloat(m[2]);
    if(!(target>0)) return;
    var dec = (m[2].split('.')[1]||'').length;
    /* MOTION SPEC 6.3: cuenta desde 0 en ~1.1 s (expo-out) y arranca cuando la cifra se vuelve visible. */
    TVM.count(0, target, {delay:tvCountDelay(el), alive:function(){ return !!node.parentNode; },
      write:function(v){ node.nodeValue = v>=target ? txt : m[1]+v.toFixed(dec)+m[3]; }});
  });
}

