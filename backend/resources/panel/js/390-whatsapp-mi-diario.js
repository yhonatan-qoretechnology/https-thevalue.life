/* =====================================================================
   WhatsApp → Mi diario
   Cada persona conecta su WhatsApp desde Mi diario (código VALUE-XXXXXX que envía al número de
   The Value). Lo que escribe después llega por el webhook del servidor y se guarda como nota de ese
   día en journalNotes/<id>. Aquí se ven las notas del día, se pasan al texto o se borran.
   Las notas van aparte del texto para que nunca se pisen con lo que la persona está escribiendo.
   ===================================================================== */
function journalNotesFor(dateISO){
  return (state.journalNotes||[]).filter(function(n){ return n && n.date===dateISO && String(n.text||"").trim(); })
    .sort(function(a, b){ return String(a.at||a.time||"").localeCompare(String(b.at||b.time||"")); });
}
function tvJournalCombined(dateISO){
  return [journalTextFor(dateISO)].concat(journalNotesFor(dateISO).map(function(n){ return n.text; }))
    .filter(function(x){ return String(x||"").trim(); }).join("\n\n");
}
var TV_JNOTES_SHOW = 3;
function tvJournalNotesHTML(dateISO){
  var all = journalNotesFor(dateISO); if(!all.length) return '';
  var ns = (all.length > TV_JNOTES_SHOW + 1 && state.jnotesAll!==dateISO) ? all.slice(0, TV_JNOTES_SHOW) : all;
  return '<div class="card tv-jnotes">'+
    '<div class="tv-jnotes-h"><span class="tv-wa-ic">'+iconSVG('message', 17)+'</span><div><b>Desde WhatsApp</b><small>'+all.length+(all.length===1 ? ' nota' : ' notas')+' de este día</small></div>'+
      (all.length > 1 ? '<button type="button" class="btn tv-jnotes-all" data-jnote-mergeall="'+esc(dateISO)+'">Pasar todas al texto</button>' : '')+'</div>'+
    '<ul class="tv-jnotes-list">'+ns.map(function(n){
      return '<li class="tv-jnote" data-jnote="'+esc(n.id)+'"><div class="tv-jnote-b"><p>'+esc(n.text).replace(/\n/g, '<br>')+'</p><span class="tv-jnote-t">'+esc(n.time||'')+'</span></div>'+
        '<div class="tv-jnote-act"><button type="button" class="btn ghost" data-jnote-merge="'+esc(n.id)+'">'+iconSVG('edit', 14)+'<span>Pasar al texto</span></button>'+
        '<button type="button" class="tv-iconbtn danger" data-jnote-del="'+esc(n.id)+'" aria-label="Borrar esta nota">'+iconSVG('trash', 14)+'</button></div></li>';
    }).join('')+'</ul>'+
    (ns.length < all.length ? '<button type="button" class="tv-jnotes-more" data-jnote-more="'+esc(dateISO)+'">'+iconSVG('chevronDown', 15)+'<span>Ver '+(all.length - ns.length)+' más</span></button>' : '')+
  '</div>';
}
function tvJournalNoteLine(n){ return (n.time ? '['+n.time+' · WhatsApp] ' : '') + n.text; }
function tvWaCardHTML(){
  var waIc = '<span class="tv-wa-ic">'+iconSVG('message', 18)+'</span>';
  if(!TV_API.active){
    return tvIsAdmin() ? '<div class="card tv-wa is-off">'+waIc+'<div class="tv-wa-tx"><b>Escribir desde WhatsApp</b><span>Funciona con el servidor de Hostinger: cada persona conecta su número y sus mensajes se guardan aquí. Lo activas en el archivo .env del servidor (ver la guía).</span></div></div>' : '';
  }
  tvWaLoadStatus();   // sin coste si ya está al día (se refresca como mucho una vez por minuto)
  var st = state.waStatus;
  if(!st) return '';
  if(!st.enabled){
    return tvIsAdmin() ? '<div class="card tv-wa is-off">'+waIc+'<div class="tv-wa-tx"><b>WhatsApp aún no está activado</b><span>Pon los datos de tu número de WhatsApp Business en el archivo .env (variables WHATSAPP_…). La guía lo explica paso a paso.</span></div></div>' : '';
  }
  if(st.linked){
    return '<div class="card tv-wa is-linked">'+waIc+'<div class="tv-wa-tx"><b>WhatsApp conectado <span class="tv-wa-ok">'+iconSVG('check', 12)+'</span></b><span>'+esc(st.phone||'')+' · Escribe al número de The Value y se guarda en tu diario del día.</span></div>'+
      '<div class="tv-wa-act"><a class="btn primary" href="'+esc(st.url||'#')+'" target="_blank" rel="noopener">'+iconSVG('external', 14)+'<span>Abrir WhatsApp</span></a><button type="button" class="btn ghost" data-wa-unlink>Desconectar</button></div></div>';
  }
  var lk = state.waLink;
  if(lk && Date.parse(lk.expiresAt) > Date.now()){
    return '<div class="card tv-wa is-pending">'+waIc+'<div class="tv-wa-tx"><b>Envía este mensaje por WhatsApp</b><span>Toca «Abrir WhatsApp» y envíalo tal cual. Caduca en 15 minutos.</span>'+
      '<code class="tv-wa-code">VINCULAR '+esc(lk.code)+'</code><span class="tv-wa-wait" role="status"><i aria-hidden="true"></i>Esperando tu mensaje…</span></div>'+
      '<div class="tv-wa-act"><a class="btn primary" href="'+esc(lk.url)+'" target="_blank" rel="noopener">'+iconSVG('external', 14)+'<span>Abrir WhatsApp</span></a><button type="button" class="btn ghost" data-wa-cancel>Cancelar</button></div></div>';
  }
  return '<div class="card tv-wa">'+waIc+'<div class="tv-wa-tx"><b>Escribe en tu diario desde WhatsApp</b><span>Conecta tu número y manda tus notas con un mensaje. Aparecen aquí, en el día en que las escribiste.</span></div>'+
    '<div class="tv-wa-act"><button type="button" class="btn primary" data-wa-link>'+iconSVG('message', 14)+'<span>Conectar WhatsApp</span></button></div></div>';
}
function tvWaRefresh(){
  var s = document.querySelector('.tv-wa-slot'); if(s) s.innerHTML = tvWaCardHTML();
  var n = document.querySelector('.tv-jnotes-slot'); if(n) n.innerHTML = tvJournalNotesHTML(state.selectedDate);
}
function tvWaLoadStatus(force){
  if(!TV_API.active || state.waLoading) return;
  if(!force && state.waStatus && Date.now() - (state.waStatusAt||0) < 60000) return;
  state.waLoading = true;
  tvApiFetch("wa/status").then(function(j){ state.waStatus = j; }, function(){ state.waStatus = state.waStatus || {enabled:false}; })
    .then(function(){ state.waStatusAt = Date.now(); state.waLoading = false; tvWaRefresh(); });
}
var tvWaPollTimer = null;
function tvWaPoll(){
  clearInterval(tvWaPollTimer);
  tvWaPollTimer = setInterval(function(){
    var lk = state.waLink;
    if(!lk || Date.parse(lk.expiresAt) < Date.now() || !TV_API.active){ clearInterval(tvWaPollTimer); state.waLink = null; tvWaRefresh(); return; }
    if(document.hidden) return;
    tvApiFetch("wa/status").then(function(j){
      if(j && j.linked){
        clearInterval(tvWaPollTimer); state.waLink = null; state.waStatus = j; state.waStatusAt = Date.now();
        tvWaRefresh(); tvToast('WhatsApp conectado. Ya puedes escribir tus notas.', 'ok');
      }
    }, function(){});
  }, 3000);
}
/* Mientras Mi diario está abierto, las notas nuevas aparecen enseguida sin tocar lo que estás escribiendo */
var tvJournalNotesTimer = setInterval(function(){
  if(state.activeTab!=="journal" || (state.journalSubtab && state.journalSubtab!=="escribir") || document.hidden || !state.db || !myUid()) return;
  if(!TV_API.active || !(state.waStatus && state.waStatus.linked)) return;
  var db = state.db;
  Promise.resolve(db._pull ? db._pull(false) : null).catch(function(){}).then(function(){
    return uColl("journalNotes").limit(500).get();
  }).then(function(snap){
    if(!snap) return;
    var fresh = snap.docs.map(function(d){ return Object.assign({}, d.data(), {id:d.id}); });
    if(JSON.stringify(fresh)===JSON.stringify(state.journalNotes||[])) return;
    var before = journalNotesFor(state.selectedDate).length;
    state.journalNotes = fresh; state.journalNotesLoaded = true;
    var slot = document.querySelector('.tv-jnotes-slot'); if(slot) slot.innerHTML = tvJournalNotesHTML(state.selectedDate);
    if(journalNotesFor(state.selectedDate).length > before) tvToast('Nueva nota desde WhatsApp.', 'ok');
  }).catch(function(){});
}, 6000);
document.addEventListener('click', function(e){
  var t = e.target && e.target.closest ? e.target.closest('[data-wa-link], [data-wa-cancel], [data-wa-unlink], [data-jnote-merge], [data-jnote-del], [data-jnote-mergeall], [data-jnote-more]') : null;
  if(!t || t.disabled) return;
  if(t.hasAttribute('data-jnote-more')){
    e.preventDefault(); state.jnotesAll = t.getAttribute('data-jnote-more');
    var sl = document.querySelector('.tv-jnotes-slot'); if(sl) sl.innerHTML = tvJournalNotesHTML(state.selectedDate);
    return;
  }
  if(t.hasAttribute('data-jnote-mergeall')){
    e.preventDefault();
    var md = t.getAttribute('data-jnote-mergeall'), list = journalNotesFor(md);
    if(!list.length) return;
    var mta = document.getElementById('journal-text-input');
    var base = ((mta && md===state.selectedDate) ? mta.value : journalTextFor(md)).replace(/\s+$/, '');
    var lines = list.map(tvJournalNoteLine).join("\n\n");
    journalSetLocal(md, base ? base + "\n\n" + lines : lines);
    journalPersist(md);
    var ids = {}; list.forEach(function(n){ ids[n.id] = 1; });
    state.journalNotes = (state.journalNotes||[]).filter(function(n){ return !ids[n.id]; });
    if(state.db) Object.keys(ids).forEach(function(nid){ uColl("journalNotes").doc(nid)["delete"]().catch(function(err){ console.error("journalNotes delete failed", err); }); });
    if(state.activeTab==="journal") renderJournal();
    tvToast(list.length===1 ? 'Nota añadida a tu texto.' : list.length+' notas añadidas a tu texto.', 'ok');
    return;
  }
  if(t.hasAttribute('data-wa-link')){
    e.preventDefault(); t.disabled = true;
    var tz = ""; try{ tz = Intl.DateTimeFormat().resolvedOptions().timeZone || ""; }catch(err){}
    tvApiFetch("wa/link", {body:{tz:tz}}).then(function(j){ state.waLink = j; tvWaRefresh(); tvWaPoll(); },
      function(err){ t.disabled = false; tvToast((err && err.message) || 'No se pudo crear el código.', 'error'); });
    return;
  }
  if(t.hasAttribute('data-wa-cancel')){ e.preventDefault(); clearInterval(tvWaPollTimer); state.waLink = null; tvWaRefresh(); return; }
  if(t.hasAttribute('data-wa-unlink')){
    e.preventDefault();
    armDangerButton(t, '¿Desconectar?', function(){
      tvApiFetch("wa/unlink", {body:{}}).then(function(){ state.waStatus = Object.assign({}, state.waStatus, {linked:false, phone:''}); tvWaRefresh(); tvToast('WhatsApp desconectado.', 'ok'); },
        function(err){ tvToast((err && err.message) || 'No se pudo desconectar.', 'error'); });
    });
    return;
  }
  var id = t.getAttribute('data-jnote-merge') || t.getAttribute('data-jnote-del');
  var note = (state.journalNotes||[]).filter(function(n){ return n.id===id; })[0];
  if(!note) return;
  e.preventDefault();
  function drop(){
    state.journalNotes = (state.journalNotes||[]).filter(function(n){ return n.id!==id; });
    if(state.db) uColl("journalNotes").doc(id)["delete"]().catch(function(err){ console.error("journalNotes delete failed", err); });
  }
  if(t.hasAttribute('data-jnote-merge')){
    var d = note.date, ta = document.getElementById('journal-text-input');
    var cur = (ta && d===state.selectedDate) ? ta.value : journalTextFor(d);
    var add = tvJournalNoteLine(note);
    journalSetLocal(d, cur.replace(/\s+$/, '') ? cur.replace(/\s+$/, '') + "\n\n" + add : add);
    journalPersist(d); drop();
    if(state.activeTab==="journal") renderJournal();
    tvToast('Nota añadida a tu texto.', 'ok');
    return;
  }
  armDangerButton(t, 'Borrar', function(){ drop(); var slot = document.querySelector('.tv-jnotes-slot'); if(slot) slot.innerHTML = tvJournalNotesHTML(state.selectedDate); tvToast('Nota borrada.', 'ok'); });
});
/* ---- Administración → Resumen: estado de WhatsApp y comprobación con Meta ---- */
function tvAdminWaLoad(force){
  if(tvAdminMode()!=="server" || state.adminWaLoading) return;
  if(!force && state.adminWa && Date.now() - (state.adminWaAt||0) < 30000) return;
  state.adminWaLoading = true;
  tvApiFetch("admin/whatsapp").then(function(j){ state.adminWa = j; }, function(err){ state.adminWa = {error:(err && err.message) || 'No se pudo leer el estado.'}; })
    .then(function(){ state.adminWaAt = Date.now(); state.adminWaLoading = false; tvAdminWaRefresh(); });
}
function tvAdminWaRefresh(){ var s = document.querySelector('[data-adm-wa]'); if(s) s.innerHTML = tvAdminWaInner(); }
function tvAdminWaCardHTML(){ return '<div class="card tv-acard tv-adm-wa" data-adm-wa>'+tvAdminWaInner()+'</div>'; }
function tvAdminWaInner(){
  var head = '<h3>'+iconSVG('message', 16)+'<span>WhatsApp → Mi diario</span></h3>';
  if(tvAdminMode()!=="server") return head+'<p class="sub">Funciona con el servidor de Hostinger: cada persona conecta su WhatsApp en Mi diario y lo que escribe se guarda como nota. Se activa en el archivo <code>.env</code> (variables <code>WHATSAPP_…</code>) (la guía lo explica paso a paso).</p>';
  tvAdminWaLoad();
  var w = state.adminWa;
  if(!w) return head+'<p class="sub"><span class="spinner sm"></span> Leyendo el estado…</p>';
  if(w.enabled===undefined) return head+'<p class="tv-adm-wa-st is-bad">'+iconSVG('alert', 14)+'<span>'+esc(w.error||'No se pudo leer el estado.')+'</span></p>';
  var hook = '<div class="tv-adm-wa-hook"><small>URL del webhook (se pega en Meta)</small><code>'+esc(w.webhook||'')+'</code></div>';
  if(!w.enabled){
    return head+'<p class="tv-adm-wa-st is-off">'+iconSVG('info', 14)+'<span>Sin configurar'+(w.missing && w.missing.length ? '. Falta en .env: '+w.missing.map(esc).join(', ') : '')+'.</span></p>'+hook;
  }
  var chk = state.adminWaCheck, res = '';
  if(chk==="busy") res = '<p class="sub"><span class="spinner sm"></span> Comprobando con Meta…</p>';
  else if(chk && chk.error) res = '<p class="tv-adm-wa-st is-bad">'+iconSVG('alert', 14)+'<span>Meta dice: '+esc(chk.error)+'</span></p>';
  else if(chk && chk.phone){
    res = '<p class="tv-adm-wa-st is-ok">'+iconSVG('check', 14)+'<span>Token correcto: «'+esc(chk.phone.name||'')+'» '+esc(chk.phone.display||'')+(chk.phone.quality ? ' · calidad '+esc(chk.phone.quality) : '')+'</span></p>'+
      (chk.subscribed===true ? '<p class="tv-adm-wa-st is-ok">'+iconSVG('check', 14)+'<span>Tu app está suscrita a la cuenta de WhatsApp Business.</span></p>' : '')+
      (chk.subscribeError ? '<p class="tv-adm-wa-st is-bad">'+iconSVG('alert', 14)+'<span>'+esc(chk.subscribeError)+'</span></p>' : '')+
      (!w.hasBusinessId ? '<p class="sub tv-adm-wa-tip">Si los mensajes reales no llegan, pon también <code>WHATSAPP_BUSINESS_ACCOUNT_ID</code> en .env y vuelve a comprobar: así se suscribe tu app.</p>' : '');
  }
  return head+
    '<p class="tv-adm-wa-st is-ok">'+iconSVG('check', 14)+'<span>Activo · '+w.linked+(w.linked===1 ? ' persona conectada' : ' personas conectadas')+(w.lastAt ? ' · último mensaje: '+esc(fmtDateTimeShort(w.lastAt)) : ' · aún no ha llegado ningún mensaje')+'</span></p>'+
    hook+res+
    '<div class="tv-aquick"><button type="button" class="btn" data-adm-wa-check'+(chk==="busy" ? ' disabled' : '')+'>'+iconSVG('refresh', 15)+'<span>Comprobar conexión</span></button></div>';
}
document.addEventListener('click', function(e){
  var t = e.target && e.target.closest ? e.target.closest('[data-adm-wa-check]') : null;
  if(!t || t.disabled) return;
  e.preventDefault();
  state.adminWaCheck = "busy"; tvAdminWaRefresh();
  tvApiFetch("admin/whatsapp", {body:{}}).then(function(j){ state.adminWaCheck = j; state.adminWa = j; state.adminWaAt = Date.now(); },
    function(err){ state.adminWaCheck = {error:(err && err.message) || 'No se pudo comprobar.'}; })
    .then(tvAdminWaRefresh);
});

/* =====================================================================
   IA de Value en Inicio: una esfera animada (la IA, viva) en lugar del botón.
   Al pasar por encima dice «Ver tu concepto»; al tocarla, el concepto sale en una ventana.
   En móvil (sin ratón) el texto se ve siempre al lado de la esfera.
   ===================================================================== */
function tvIaOrbHTML(opts){
  opts = opts || {};
  return '<span class="tv-ia-orb'+(opts.busy ? ' is-busy' : '')+(opts.cls ? ' '+opts.cls : '')+'" aria-hidden="true">'+
    '<span class="tv-ia-orb-glow"></span>'+
    '<span class="tv-ia-orb-core"><i></i><i></i><i></i></span>'+
    '<span class="tv-ia-orb-ring"></span>'+
    '<span class="tv-ia-orb-ic">'+iconSVG('sparkles', 22)+'</span>'+
  '</span>';
}
function tvIaOrbBtnHTML(label, busy){
  return '<div class="tv-ia-cta"><button type="button" class="tv-ia-orb-btn" data-cpt-modal-open aria-haspopup="dialog">'+
    tvIaOrbHTML({busy:busy})+'<span class="tv-ia-orb-tip">'+esc(label)+'</span></button></div>';
}

/* ---- La ventana del concepto ---- */
function tvConceptModalBodyHTML(){
  if(!state.valueConceptsLoaded){
    return '<div class="tv-cptm-state" role="status">'+tvIaOrbHTML({busy:true, cls:'is-lg'})+'<h2 id="tv-modal-title">Cargando tu concepto…</h2></div>';
  }
  if(state.conceptBusy){
    return '<div class="tv-cptm-state" role="status" aria-live="polite">'+tvIaOrbHTML({busy:true, cls:'is-lg'})+
      '<h2 id="tv-modal-title">Preparando tu concepto…</h2>'+
      '<ol class="tv-cpt-steps"><li>'+iconSVG('book', 15)+'<span>Leyendo tus registros y respuestas</span></li><li>'+iconSVG('activity', 15)+'<span>Mirando tu evolución</span></li><li>'+iconSVG('edit', 15)+'<span>Escribiendo tu concepto</span></li></ol>'+
    '</div>';
  }
  var c = tvConceptLatest();
  if(!c){
    return '<div class="tv-cptm-state">'+tvIaOrbHTML({cls:'is-lg'})+
      '<h2 id="tv-modal-title">Tu concepto, con IA</h2>'+
      '<p class="sub">La IA de Value lee tus registros, lo que has respondido por escrito y cómo has evolucionado. Después te dice en qué momento estás, tus fortalezas, qué te conviene trabajar y una acción para esta semana.</p>'+
      '<button type="button" class="btn primary tv-cpt-cta" data-cpt-new>'+iconSVG('sparkles', 16)+'<span>Pedir mi concepto</span></button>'+
      '<p class="tv-cpt-meta">Tus datos solo se leen cuando lo pides. No es un diagnóstico.</p>'+
    '</div>';
  }
  var cool = tvConceptCooldownLeft();
  function items(list){ return (list||[]).map(function(x){ return '<li>'+esc(x)+'</li>'; }).join(''); }
  return '<header class="tv-cptm-head">'+tvIaOrbHTML({cls:'is-sm'})+
      '<div class="tv-cptm-ht"><span class="tv-cptm-eyebrow">IA de Value · concepto del '+esc(fmtDateLong(c.date))+'</span>'+
        '<h2 id="tv-modal-title">'+esc(c.titular)+'</h2>'+
        '<div class="tv-ia-chips"><span class="tv-cpt-profile">'+esc(c.perfil)+'</span>'+tvConceptTrendHTML(c)+'</div></div>'+
    '</header>'+
    '<div class="tv-cptm-hero"><div class="tv-cptm-score">'+ringSVG(c.score, 112)+'<span>de 100</span></div>'+
      '<div class="tv-cptm-text"><p>'+esc(c.concepto)+'</p>'+(c.frase ? '<p class="tv-cpt-quote">'+esc(c.frase)+'</p>' : '')+'</div></div>'+
    '<div class="tv-cptm-grid">'+
      '<section class="tv-cptm-box is-good"><h3>'+iconSVG('check', 15)+'<span>Tus fortalezas</span></h3><ul>'+items(c.fortalezas)+'</ul></section>'+
      '<section class="tv-cptm-box is-grow"><h3>'+iconSVG('target', 15)+'<span>Para crecer</span></h3><ul>'+items(c.mejorar)+'</ul></section>'+
      '<section class="tv-cptm-box is-next"><h3>'+iconSVG('flag', 15)+'<span>Tu acción de esta semana</span></h3><p>'+esc(c.recomendacion)+'</p></section>'+
    '</div>'+
    '<section class="tv-cptm-dims"><div class="tv-cptm-h"><h3>Tus dimensiones</h3><span class="sub">De 0 a 10</span></div>'+tvConceptDimsHTML(c)+'</section>'+
    '<footer class="tv-cptm-foot"><div class="tv-cptm-actions">'+
      '<button type="button" class="btn primary" data-cpt-new'+(cool ? ' disabled title="Podrás pedir otro en '+Math.ceil(cool/60000)+' min"' : '')+'>'+iconSVG('refresh', 15)+'<span>'+(cool ? 'Nuevo en '+Math.ceil(cool/60000)+' min' : 'Actualizar concepto')+'</span></button>'+
      '<button type="button" class="btn" data-cpt-modal-full>'+iconSVG('chart', 15)+'<span>Ver mi evolución</span></button></div>'+
      '<p class="tv-cpt-meta">'+iconSVG(c.source==="ia" ? 'sparkles' : 'info', 12)+'<span>'+esc(tvConceptSourceTxt(c))+'. No es un diagnóstico.</span></p>'+
    '</footer>';
}
function tvConceptModalOpen(){
  var card = tvOpenDetail('<div class="tv-cptm" data-cpt-modal>'+tvConceptModalBodyHTML()+'</div>');
  if(card) card.classList.add('tv-cptm-card');
}
function tvConceptModalRefresh(){
  var m = document.querySelector('[data-cpt-modal]'); if(!m) return;
  m.innerHTML = tvConceptModalBodyHTML();
  if(!TV_MOTION.reduce) $all('.tv-chart', m).forEach(function(ch){ ch.classList.add('tv-anim'); });
  var card = m.closest('.tv-modal-card');
  if(card && !card.contains(document.activeElement)) try{ card.focus({preventScroll:true}); }catch(e){}
}
document.addEventListener('click', function(e){
  var t = e.target && e.target.closest ? e.target.closest('[data-cpt-modal-open], [data-cpt-modal-full]') : null;
  if(!t) return;
  e.preventDefault();
  if(t.hasAttribute('data-cpt-modal-open')){ tvConceptModalOpen(); return; }
  tvModalClose();
  tvGo("analisis", {analisisSubtab:"concepto"});
});

/* =====================================================================
   Insignias: medallas con el metal de su rareza (bronce, plata, oro, platino), cinta,
   brillo al pasar y progreso en las que faltan. La última (o la próxima) se ve en Inicio.
   ===================================================================== */
var TV_TIER_NAME = {bronce:"Bronce", plata:"Plata", oro:"Oro", platino:"Platino"};
var TV_TIER_ORDER = ["bronce", "plata", "oro", "platino"];
function tvMedalHTML(b, o){
  o = o || {};
  var rar = (TV_TIER_NAME[b.rarity] || b.rarity==="comunidad") ? b.rarity : "bronce";
  var locked = !!o.locked, secret = locked && !!b.secret;
  var face = secret ? '<span class="tv-medal-q">?</span>' : iconSVG(b.icon || 'trophy', 20);
  return '<span class="tv-medal is-'+rar+(locked ? ' is-locked' : '')+(secret ? ' is-secret' : '')+'" style="--s:'+(o.size || 64)+'px" aria-hidden="true">'+
    '<span class="tv-medal-ribbon"></span>'+
    '<span class="tv-medal-rim"><span class="tv-medal-face">'+face+'</span></span>'+
    '<span class="tv-medal-shine"></span>'+
    (locked && !secret && o.lock!==false ? '<span class="tv-medal-lock">'+iconSVG('lock', 11)+'</span>' : '')+
  '</span>';
}
/* Nombre y rareza por separado («Constancia · Bronce» → «Constancia» + «Bronce») */
function gamBadgeName(b){ return b.fam || String(b.label || "").split(" · ")[0]; }
/* Progreso hacia una insignia por niveles (las secretas y las del admin no tienen) */
function gamBadgeProgress(b, stats){
  if(!b.metric || !b.goal || !stats) return null;
  var v = +stats[b.metric] || 0;
  return {v: Math.max(0, Math.min(v, b.goal)), goal: b.goal, p: clamp(v/b.goal, 0, 1)};
}
var tvGamStatsCache = {at:0, v:null};
function gamStatsCached(){
  if(!tvGamStatsCache.v || Date.now() - tvGamStatsCache.at > 3000){ tvGamStatsCache = {at:Date.now(), v:gamStatsSnapshot()}; }
  return tvGamStatsCache.v;
}
/* La insignia más cerca de desbloquearse */
function gamNextBadge(all, have, stats){
  var best = null;
  all.forEach(function(b){
    if(have[b.id] || b.secret || b.manual) return;
    var pr = gamBadgeProgress(b, stats); if(!pr || pr.p>=1) return;
    var tier = TV_TIER_ORDER.indexOf(b.rarity);
    if(!best || pr.p > best.pr.p || (pr.p===best.pr.p && (tier < best.tier || (tier===best.tier && b.goal < best.b.goal)))) best = {b:b, pr:pr, tier:tier};
  });
  return best;
}
function gamBadgeCardHTML(b, unlocked, o){
  o = o || {};
  var secret = !unlocked && !!b.secret;
  var name = secret ? "Insignia secreta" : gamBadgeName(b);
  var tier = TV_TIER_NAME[b.rarity] || "";
  var desc = secret ? "Se revela al desbloquearla." : (b.desc || "");
  var prog = (!unlocked && !secret) ? gamBadgeProgress(b, o.stats) : null;
  var when = unlocked && o.at ? fmtDateLong(String(o.at).slice(0, 10)) : "";
  return '<div class="gam-badge is-'+esc(b.rarity || 'bronce')+(unlocked ? ' is-on' : ' locked')+(secret ? ' secret' : '')+'" title="'+esc(name+(desc ? ' — '+desc : ''))+'">'+
    tvMedalHTML(b, {locked:!unlocked, size:o.size || 64})+
    '<span class="gam-badge-label">'+esc(name)+'</span>'+
    (tier && !secret ? '<span class="gam-badge-tier">'+esc(tier)+'</span>' : '')+
    '<span class="gam-badge-desc">'+esc(desc)+'</span>'+
    (prog ? '<span class="gam-badge-prog" role="progressbar" aria-label="Progreso" aria-valuemin="0" aria-valuemax="'+prog.goal+'" aria-valuenow="'+tvNum(prog.v, 0)+'"><i style="--p:'+(prog.p*100).toFixed(1)+'%"></i></span>'+
      '<span class="gam-badge-progt">'+tvNum(prog.v, 0)+' de '+prog.goal+'</span>' : '')+
    (when ? '<span class="gam-badge-when">'+iconSVG('check', 11)+'<span>'+esc(when)+'</span></span>' : '')+
  '</div>';
}

/* ---- Mi evolución → Logros ---- */
function gamLogrosHTML(){
  var p = state.gamProfile;
  var have = {}; (p.badges||[]).forEach(function(b){ have[b.id] = b; });
  var all = gamBadgeCatalogFull(), stats = gamStatsCached();
  var got = all.filter(function(b){ return have[b.id]; }).length;
  var byCategory = {};
  all.forEach(function(b){ var cat = b.category || "Otras"; (byCategory[cat] = byCategory[cat] || []).push(b); });
  var cats = Object.keys(byCategory).sort(function(a, b){ return a==="Especiales" ? 1 : (b==="Especiales" ? -1 : a.localeCompare(b)); });
  var next = gamNextBadge(all, have, stats);
  var tiers = TV_TIER_ORDER.map(function(t){
    var list = all.filter(function(b){ return b.rarity===t; });
    return {t:t, tot:list.length, got:list.filter(function(b){ return have[b.id]; }).length};
  });
  var html = '<div class="card gam-logros-sum">'+
    '<div class="gam-logros-top"><div><h2>Tus insignias</h2><p class="sub">'+got+' de '+all.length+' desbloqueadas · algunas son secretas</p></div>'+
      '<span class="gam-logros-count">'+got+'<small>/'+all.length+'</small></span></div>'+
    '<span class="gam-logros-bar" role="progressbar" aria-label="Insignias desbloqueadas" aria-valuemin="0" aria-valuemax="'+all.length+'" aria-valuenow="'+got+'"><i style="--p:'+(all.length ? got/all.length*100 : 0).toFixed(1)+'%"></i></span>'+
    '<div class="gam-tier-row">'+tiers.map(function(x){
      return '<span class="gam-tier-chip">'+tvMedalHTML({rarity:x.t, icon:'trophy'}, {size:30, locked:!x.got, lock:false})+'<span><b>'+x.got+'<small>/'+x.tot+'</small></b><em>'+TV_TIER_NAME[x.t]+'</em></span></span>';
    }).join('')+'</div>'+
    (next ? '<div class="gam-logros-next">'+tvMedalHTML(next.b, {locked:true, size:44})+
      '<div><span class="gam-logros-next-k">La siguiente</span><b>'+esc(gamBadgeName(next.b))+' · '+esc(TV_TIER_NAME[next.b.rarity] || '')+'</b>'+
      '<span class="gam-badge-prog"><i style="--p:'+(next.pr.p*100).toFixed(1)+'%"></i></span><span class="gam-badge-progt">'+tvNum(next.pr.v, 0)+' de '+next.pr.goal+' · '+esc(next.b.desc || '')+'</span></div></div>' : '')+
  '</div>';
  cats.forEach(function(cat){
    var list = byCategory[cat], n = list.filter(function(b){ return have[b.id]; }).length;
    html += '<div class="card"><div class="gam-cat-head"><h2>'+esc(cat)+'</h2><span class="sub">'+n+' de '+list.length+'</span></div><div class="gam-badge-grid">'+
      list.map(function(b){
        var unlocked = !!have[b.id];
        var manualGrant = (b.manual && state.me.isOwner && !unlocked) ? '<button type="button" class="btn ghost gam-grant" data-gam-admin-grant="'+esc(b.id)+'">Otorgar (admin)</button>' : '';
        return gamBadgeCardHTML(b, unlocked, {stats:stats, at: unlocked ? have[b.id].unlockedAt : null}) + manualGrant;
      }).join('')+
    '</div></div>';
  });
  return html;
}

/* ---- Inicio: tu insignia ---- */
function tvHomeBadgesCardHTML(){
  var p = state.gamProfile; if(!p) return '';
  var all = gamBadgeCatalogFull(), byId = {}; all.forEach(function(b){ byId[b.id] = b; });
  var have = {}; (p.badges||[]).forEach(function(b){ if(byId[b.id]) have[b.id] = b; });
  var mine = Object.keys(have).map(function(id){ return have[id]; }).sort(function(a, b){ return String(a.unlockedAt||"").localeCompare(String(b.unlockedAt||"")); });
  var stats = gamStatsCached(), next = gamNextBadge(all, have, stats);
  var last = mine.length ? mine[mine.length-1] : null, lb = last ? byId[last.id] : null;
  var head = '<div class="tv-c-row"><span class="tv-c-title"><span class="tv-c-ic">'+iconSVG('trophy', 16)+'</span>Tus insignias</span>'+
    '<button type="button" class="tv-badge-all" data-tv-go="evolucion:logros">'+mine.length+' de '+all.length+iconSVG('chevronRight', 13)+'</button></div>';
  var hero;
  if(lb){
    hero = '<button type="button" class="tv-badge-hero" data-tv-go="evolucion:logros" aria-label="'+esc('Tu última insignia: '+gamBadgeName(lb)+' '+(TV_TIER_NAME[lb.rarity]||'')+'. Ver todas')+'">'+
      tvMedalHTML(lb, {size:78})+
      '<span class="tv-badge-hero-tx"><span class="tv-badge-kicker">Tu última insignia'+(last.unlockedAt ? ' · '+esc(analisisFmtShort(String(last.unlockedAt).slice(0, 10))) : '')+'</span>'+
        '<b>'+esc(gamBadgeName(lb))+'</b><span class="gam-badge-tier is-'+esc(lb.rarity)+'">'+esc(TV_TIER_NAME[lb.rarity] || '')+'</span>'+
        '<span class="tv-badge-desc">'+esc(lb.desc || '')+'</span></span></button>';
  } else if(next){
    hero = '<button type="button" class="tv-badge-hero" data-tv-go="evolucion:logros" aria-label="'+esc('Tu primera insignia: '+gamBadgeName(next.b)+'. Ver todas')+'">'+
      tvMedalHTML(next.b, {size:78, locked:true})+
      '<span class="tv-badge-hero-tx"><span class="tv-badge-kicker">Tu primera insignia</span>'+
        '<b>'+esc(gamBadgeName(next.b))+'</b><span class="gam-badge-tier is-'+esc(next.b.rarity)+'">'+esc(TV_TIER_NAME[next.b.rarity] || '')+'</span>'+
        '<span class="tv-badge-desc">'+esc(next.b.desc || '')+'</span></span></button>';
  } else {
    hero = '<div class="tv-badge-hero"><span class="tv-badge-hero-tx"><b>¡Las tienes todas!</b></span></div>';
  }
  var nextRow = '';
  if(next){
    nextRow = '<div class="tv-badge-next">'+(lb ? tvMedalHTML(next.b, {size:34, locked:true, lock:false}) : '')+
      '<div class="tv-badge-next-tx"><span>'+(lb ? 'Siguiente: <b>'+esc(gamBadgeName(next.b))+' · '+esc(TV_TIER_NAME[next.b.rarity] || '')+'</b>' : 'Tu progreso')+'</span>'+
      '<span class="gam-badge-prog" role="progressbar" aria-label="Progreso hacia la siguiente insignia" aria-valuemin="0" aria-valuemax="'+next.pr.goal+'" aria-valuenow="'+tvNum(next.pr.v, 0)+'"><i style="--p:'+(next.pr.p*100).toFixed(1)+'%"></i></span></div>'+
      '<b class="tv-badge-next-n">'+tvNum(next.pr.v, 0)+'/'+next.pr.goal+'</b></div>';
  }
  var strip = '';
  if(mine.length > 1){
    var recent = mine.slice(-6, -1).reverse();
    strip = '<div class="tv-badge-strip" aria-label="Otras insignias recientes">'+recent.map(function(ub){
      var b = byId[ub.id]; return '<span class="tv-badge-mini" title="'+esc(gamBadgeName(b)+' · '+(TV_TIER_NAME[b.rarity]||''))+'">'+tvMedalHTML(b, {size:30})+'</span>';
    }).join('')+(mine.length > 6 ? '<span class="tv-badge-more">+'+(mine.length-6)+'</span>' : '')+'</div>';
  }
  return '<div class="card tv-c tv-badgecard">'+head+hero+nextRow+strip+'</div>';
}

/* ---- Planes: cada módulo comprueba el acceso también cuando se pinta desde dentro
   (botones internos que llaman a su render sin pasar por renderTab). ---- */
function tvGateWrap(fn, tab){
  return function(){
    if(state.activeTab===tab){ var g = tvGateFor(); if(g){ renderLockedView(g); tvApplyLockBadges(); return; } }
    return fn.apply(this, arguments);
  };
}
renderICP = tvGateWrap(renderICP, "icp");
renderDiario = tvGateWrap(renderDiario, "diario");
renderCuerpo = tvGateWrap(renderCuerpo, "cuerpo");
renderAnalisis = tvGateWrap(renderAnalisis, "analisis");
renderEvolucion = tvGateWrap(renderEvolucion, "evolucion");
renderComunidad = tvGateWrap(renderComunidad, "comunidad");
renderCatalogo = tvGateWrap(renderCatalogo, "catalogo");
renderRetosTab = tvGateWrap(renderRetosTab, "retos");
renderJournal = tvGateWrap(renderJournal, "journal");

/* ---------- Boot ---------- */
renderAll();
$("#main").classList.add('tabfade');
tvBoot();

/* ---- Menú de pestañas fijo (Tareas diarias, ICP y demás secciones con pestañas) ----
   Tras cada pintado, las pestañas (.text-tabs) de la cabecera de la sección salen de su tarjeta a una
   franja propia con position:sticky, para que sigan a la vista al desplazarse. Los botones son los
   mismos nodos, así que conservan sus eventos. */
function tvStickyTop(){
  var nav = document.querySelector('.topnav'), top = 0;
  if(nav){ var cs = getComputedStyle(nav); if((cs.position==="sticky" || cs.position==="fixed") && cs.display!=="none"){ var r = nav.getBoundingClientRect(); if(r.top<=40 && r.bottom>0) top = Math.round(r.bottom); } }
  document.documentElement.style.setProperty('--tv-sticky-top', top+'px');
}
/* Tareas diarias: las tres primeras pestañas de cada sección son siempre Inicio, Actividades y
   Descripción, en ese orden y solo con icono (casa, persona meditando, libro). Se aplica tras cada
   pintado sobre los mismos botones, así que conservan sus eventos. */
var TV_DIARIO_ICON_TABS = [
  {keys:['[data-diario-module-tab="inicio"]','[data-lp-sub="inicio"]','[data-mv-subtab="inicio"]','[data-icr-tab="inicio"]','[data-ipd-tab="inicio"]','[data-imv-tab="inicio"]','[data-ivl-tab="inicio"]','[data-icf-tab="inicio"]','[data-iem-tab="inicio"]','[data-igr-tab="inicio"]','[data-iab-tab="inicio"]','[data-ivz-tab="inicio"]','[data-ipp-tab="inicio"]','[data-purpose-sub="inicio"]'], icon:"home", label:"Inicio"},
  {keys:['[data-diario-module-tab="actividades"]','[data-lp-sub="actividades"]','[data-mv-subtab="actividad"]','[data-icr-tab="actividad"]','[data-ipd-tab="actividad"]','[data-imv-tab="actividad"]','[data-ivl-tab="actividad"]','[data-icf-tab="actividad"]','[data-iem-tab="actividad"]','[data-igr-tab="actividad"]','[data-iab-tab="actividad"]','[data-ivz-tab="actividad"]','[data-ipp-tab="actividad"]','[data-purpose-sub="actividades"]'], icon:"meditate", label:"Meditaciones"},
  {keys:['[data-diario-module-tab="descripcion"]','[data-lp-sub="descripcion"]','[data-mv-subtab="descripcion"]','[data-icr-tab="como"]','[data-ipd-tab="como"]','[data-imv-tab="como"]','[data-ivl-tab="como"]','[data-icf-tab="como"]','[data-iem-tab="como"]','[data-igr-tab="como"]','[data-iab-tab="como"]','[data-ivz-tab="como"]','[data-ipp-tab="como"]','[data-purpose-sub="descripcion"]'], icon:"bookOpen", label:"Descripción"}
];
function tvDiarioIconTabs(){
  if(state.activeTab!=="diario" && !(state.activeTab==="icp" && (state.icpSubtab==="creencias" || state.icpSubtab==="perdonIcp" || state.icpSubtab==="mapaVida" || state.icpSubtab==="valores" || state.icpSubtab==="emocionesIcp" || state.icpSubtab==="capacidades" || state.icpSubtab==="proposito" || state.icpSubtab==="principios" || state.icpSubtab==="gratitudIcp" || state.icpSubtab==="abundanciaIcp" || state.icpSubtab==="visualizacionIcp"))) return;
  document.querySelectorAll('#main .text-tabs:not(.is-diario-icons)').forEach(function(tabs){
    var found = [];
    TV_DIARIO_ICON_TABS.forEach(function(d){
      var btn = null; d.keys.some(function(k){ btn = tabs.querySelector(':scope > '+k); return !!btn; });
      if(btn) found.push([btn, d]);
    });
    if(!found.length) return;
    tabs.classList.add('is-diario-icons');
    found[found.length-1][0].classList.add('is-icon-last');
    for(var i=found.length-1; i>=0; i--){
      var btn = found[i][0], d = found[i][1];
      btn.classList.add('is-icon');
      btn.setAttribute('aria-label', d.label); btn.setAttribute('title', d.label);
      btn.innerHTML = iconSVG(d.icon, 21);
      tabs.insertBefore(btn, tabs.firstChild);
    }
  });
}
/* ICP (David, 2026-11-22): el menú queda fijo como en ICP › Creencias y, al navegar, la página no
   vuelve a la foto. tvPinY() es el scroll en el que la barra de pestañas queda pegada arriba;
   tvIcpMinH() deja sitio debajo para poder quedarse ahí aunque la vista nueva sea corta. */
function tvPinY(){
  var strip = document.querySelector('#main > .tv-sticky-tabs'); if(!strip || !strip.previousElementSibling) return null;
  var top0 = parseFloat(getComputedStyle(strip).top) || 0;
  return Math.max(0, Math.round(strip.previousElementSibling.getBoundingClientRect().bottom + window.scrollY - top0));
}
function tvIcpMinH(){
  var main = document.getElementById('main'); if(!main) return;
  if(state.activeTab!=="icp"){ if(main.style.minHeight){ main.style.minHeight = ''; main.style.alignContent = ''; } return; }
  var y = tvPinY(); if(y==null){ main.style.minHeight = ''; main.style.alignContent = ''; return; }
  var mainTop = main.getBoundingClientRect().top + window.scrollY;
  /* align-content:start: el alto extra queda al final y no estira la cabecera (si no, el menú baja en vistas cortas) */
  main.style.alignContent = 'start';
  main.style.minHeight = Math.max(0, Math.round(y - mainTop + window.innerHeight)) + 'px';
}
if(!window.__tvIcpPin){
  window.__tvIcpPin = true;
  document.addEventListener('click', function(e){
    if(state.activeTab!=="icp" || !e.target || !e.target.closest) return;
    var t = e.target.closest('#main .tv-sticky-tabs button, #main [data-lp-open], #main [data-lp-sub], #main [data-lp-lesson], #main [data-purpose-sub], #main [data-purpose-lesson], #main [data-cap-subtab], #main [data-lp2-goto-lesson]');
    if(!t) return;
    var y = tvPinY(); if(y==null) return;
    var inStrip = !!t.closest('.tv-sticky-tabs'), pinned = window.scrollY >= y - 4;
    if(inStrip && !pinned) return;
    setTimeout(function(){
      if(state.activeTab!=="icp") return;
      tvIcpMinH();
      var y2 = tvPinY(); if(y2!=null) window.scrollTo(0, y2);
    }, 0);
  }, true);
}
function tvStickyTabs(){
  var main = document.getElementById('main'); if(!main || main.querySelector(':scope > .tv-sticky-tabs')) return;
  var card = null;
  for(var i=0; i<Math.min(2, main.children.length); i++){
    var c = main.children[i];
    if(c.classList.contains('card') && c.querySelector(':scope > .text-tabs, :scope > .row + .text-tabs')){ card = c; break; }
  }
  if(!card) return;
  var tabs = card.querySelector(':scope > .text-tabs'); if(!tabs) return;
  var strip = document.createElement('div');
  strip.className = 'tv-sticky-tabs' + (card.classList.contains('icp-greeting-card') ? '' : ' is-on-card');
  card.classList.add('has-sticky-tabs');
  card.parentNode.insertBefore(strip, card.nextSibling);
  if(strip.classList.contains('is-on-card')){ var cs = getComputedStyle(card.parentNode), gap = parseFloat(cs.rowGap)||0; if(cs.display.indexOf('grid')>=0 || cs.display.indexOf('flex')>=0) strip.style.marginTop = (-gap-1)+'px'; }
  strip.appendChild(tabs);
  var on = tabs.querySelector('.active'); if(on && tabs.scrollWidth>tabs.clientWidth) tabs.scrollLeft = Math.max(0, on.getBoundingClientRect().left - tabs.getBoundingClientRect().left + tabs.scrollLeft - 24);
}
(function(){
  var main = document.getElementById('main'); if(!main || !window.MutationObserver) return;
  new MutationObserver(function(){ tvDiarioIconTabs(); tvStickyTabs(); tvIcpMinH(); }).observe(main, {childList:true});
  tvStickyTop(); tvStickyTabs();
  window.addEventListener('resize', debounce(tvStickyTop, 150));
  window.addEventListener('scroll', debounce(tvStickyTop, 300), {passive:true});
})();

})();
