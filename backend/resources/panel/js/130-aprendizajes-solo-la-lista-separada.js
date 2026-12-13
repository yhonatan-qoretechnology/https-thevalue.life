/* ---- Aprendizajes: solo la lista, separada en positivos y negativos. ---- */
function mapaVidaAprendizajesHTML(){
  var items = mapaVidaSorted().filter(function(it){ return mvAprendizajeTexto(it); });
  var pos = items.filter(function(it){ return mvAprendizajeTipo(it)==="positivo"; });
  var neg = items.filter(function(it){ return mvAprendizajeTipo(it)==="negativo"; });
  var none = items.filter(function(it){ return !mvAprendizajeTipo(it); });
  function li(it, classify){
    var e = it.anio ? mapaVidaAgeAt(it.anio) : null;
    return '<li class="ap-item">'+
      '<p class="ap-text">'+esc(mvAprendizajeTexto(it))+'</p>'+
      '<div class="ap-meta"><span>'+esc(it.nombre||'Sin título')+(it.anio?' · '+it.anio:'')+(e!=null?' · '+e+' años':'')+'</span>'+
        (classify ? '<span class="ap-classify"><button type="button" class="mv-seg-btn is-pos" data-mv-ap-tipo="'+it.id+':positivo">'+iconSVG('plus',12)+'<span>Positivo</span></button><button type="button" class="mv-seg-btn is-neg" data-mv-ap-tipo="'+it.id+':negativo">'+iconSVG('minus',12)+'<span>Negativo</span></button></span>'
                  : '<button type="button" class="ap-edit" data-mv-edit="'+it.id+'">Editar</button>')+
      '</div></li>';
  }
  function col(cls, title, icon, list, empty){
    return '<section class="card ap-col '+cls+'"><h3><span class="ap-ico">'+iconSVG(icon,14)+'</span>'+title+'<span class="ap-n">'+list.length+'</span></h3>'+
      (list.length ? '<ul class="ap-list">'+list.map(function(it){ return li(it, false); }).join('')+'</ul>' : '<p class="ap-empty">'+empty+'</p>')+'</section>';
  }
  var html = '<div class="card ap-head"><h2>Mis aprendizajes</h2><p class="sub" style="margin:2px 0 0;">Lo que te dejó cada experiencia, separado en positivo y negativo.</p></div>';
  if(!items.length){
    return html + '<div class="card community-empty-cta">'+iconSVG('book',28)+'<p class="sub" style="margin-top:8px;">Aún no hay aprendizajes. Al registrar una experiencia, escribe qué te llevaste y marca si fue positivo o negativo.</p></div>';
  }
  html += '<div class="ap-cols">'+
    col('is-pos', 'Positivos', 'plus', pos, 'Aún no hay aprendizajes positivos.')+
    col('is-neg', 'Negativos', 'minus', neg, 'Aún no hay aprendizajes negativos.')+
  '</div>';
  if(none.length){
    html += '<section class="card ap-col is-none"><h3><span class="ap-ico">'+iconSVG('help',14)+'</span>Sin clasificar<span class="ap-n">'+none.length+'</span></h3>'+
      '<p class="sub" style="margin:-4px 0 10px;">Marca si cada uno fue positivo o negativo.</p>'+
      '<ul class="ap-list">'+none.map(function(it){ return li(it, true); }).join('')+'</ul></section>';
  }
  return html;
}
/* ---- Recuerdos por enlace: pides un recuerdo por WhatsApp, por correo o copiando el enlace. La
   otra persona abre app/recuerdo.php (sin cuenta y sin ver nada de tu mapa), escribe su recuerdo
   y te llega aquí para que lo añadas. La invitación vive en mapaVidaInvitaciones/<token> (solo la
   ve quien la crea); con servidor, el recuerdo lo guarda la API (ruta mv/recuerdo); sin servidor
   (demostración), la página lo deja en este navegador y la app lo recoge. ---- */
var MV_LOCAL_INBOX_KEY = "thevalue_mv_inbox_v1";
function mvNewToken(){
  var a = new Uint8Array(16);
  try{ (window.crypto || window.msCrypto).getRandomValues(a); }catch(e){ for(var i=0;i<16;i++) a[i] = Math.floor(Math.random()*256); }
  return Array.prototype.map.call(a, function(b){ return ('0'+b.toString(16)).slice(-2); }).join('');
}
function mvInviteLink(token){
  try{ return new URL('recuerdo.php?t='+token, location.href).href; }catch(e){ return 'recuerdo.php?t='+token; }
}
function mvFirstName(){ return String(profileDisplayName()||"").trim().split(/\s+/)[0] || "Yo"; }
function mvInviteMessage(inv, linkText){
  return "Hola"+(inv.invitado?" "+inv.invitado:"")+", estoy construyendo mi Mapa de Vida en The Value y me encantaría que me cuentes un recuerdo tuyo sobre mí: algo que vivimos juntos o que crees que me marcó. "+
    "Entra aquí, te tomará unos minutos y no necesitas cuenta: "+(linkText || mvInviteLink(inv.id));
}
function mvMyInvites(){
  var me = myUid();
  return state.mapaVidaInvites.filter(function(v){ return v.forUid===me; }).sort(function(a,b){ return String(b.createdAt||"").localeCompare(String(a.createdAt||"")); });
}
function mvCreateInvite(nombre, canal){
  var token = mvNewToken();
  var data = {forUid:myUid(), forName:mvFirstName(), invitado:String(nombre||"").trim().slice(0,60), canal:canal, createdAt:nowISO(), respuestas:0, revoked:false};
  state.mapaVidaInvites.push(Object.assign({id:token, _localUpdatedAt:Date.now()}, data));
  if(state.db) state.db.collection("mapaVidaInvitaciones").doc(token).set(data).catch(function(e){ console.error("mapaVidaInvitaciones write failed", e); });
  return Object.assign({id:token}, data);
}
function mvRevokeInvite(id){
  var v = state.mapaVidaInvites.find(function(x){ return x.id===id; }); if(!v) return;
  v.revoked = true; v._localUpdatedAt = Date.now();
  if(state.db) state.db.collection("mapaVidaInvitaciones").doc(id).update({revoked:true}).catch(function(e){ console.error(e); });
}
function mvCopy(text){
  function fallback(){
    var ta = document.createElement('textarea'); ta.value = text; ta.setAttribute('readonly',''); ta.style.position='fixed'; ta.style.opacity='0';
    document.body.appendChild(ta); ta.select(); var ok = false; try{ ok = document.execCommand('copy'); }catch(e){} ta.remove(); return ok;
  }
  try{ if(navigator.clipboard && window.isSecureContext) return navigator.clipboard.writeText(text).then(function(){ return true; }, function(){ return fallback(); }); }catch(e){}
  return Promise.resolve(fallback());
}
function mvShareInvite(inv, canal, destino){
  var msg = mvInviteMessage(inv);
  if(canal==="whatsapp"){
    var digits = String(destino||"").replace(/[^0-9]/g,"");
    window.open("https://wa.me/"+digits+"?text="+encodeURIComponent(msg), "_blank", "noopener");
  } else if(canal==="correo"){
    var href = "mailto:"+encodeURIComponent(String(destino||"").trim())+"?subject="+encodeURIComponent("¿Me cuentas un recuerdo para mi Mapa de Vida?")+"&body="+encodeURIComponent(msg);
    var a = document.createElement('a'); a.href = href; a.rel = "noopener"; document.body.appendChild(a); a.click(); a.remove();
  } else {
    mvCopy(mvInviteLink(inv.id)).then(function(ok){ mvAfterCopy(inv.id, ok, "Enlace copiado. Pégalo donde quieras."); });
  }
}
function mvAfterCopy(id, ok, msg){
  if(ok){ if(typeof tvToast==="function") tvToast(msg); return; }
  state.mvShowLinkId = id;
  if(typeof tvToast==="function") tvToast("No se pudo copiar solo. Tienes el enlace en «Pedidos enviados» para copiarlo a mano.");
  if(state.mapaVidaSubtab==="recuerdos") renderMapaVidaDiario();
}
/* Aceptar = queda incorporado (lo hace el formulario al guardar). Descartar = rechazado. */
function mapaVidaAcceptContribution(id, itemId){
  var c = state.mapaVidaContribuciones.find(function(x){return x.id===id;});
  if(!c) return;
  c.status = "aceptado"; if(itemId) c.itemId = itemId;
  var patch = {status:"aceptado"}; if(itemId) patch.itemId = itemId;
  if(state.db) state.db.collection("mapaVidaContribuciones").doc(id).update(patch).catch(function(e){console.error(e);});
}
function mvStartFromContribution(id){
  var c = state.mapaVidaContribuciones.find(function(x){return x.id===id;}); if(!c) return;
  state.mapaVidaEditingId = null;
  state.mapaVidaFormDraft = Object.assign(mapaVidaDraftDefault(), {
    nombre: c.nombre || ("Un recuerdo de "+(c.fromName||"alguien")), anio: c.anio || "",
    descripcion: c.texto || "", influencia: c.huella || "",
    fuente:"aportado", personaAportante: c.fromName || "", contribId: c.id
  });
  state.mapaVidaFormDraftKey = "__new__";
  state.mvTriedSave = false;
  state.mapaVidaSubtab = "registrar";
  renderMapaVidaDiario();
  window.scrollTo(0, 0);
}
/* Sin servidor: la página del enlace deja el recuerdo en este navegador (otra clave, para no pisar
   la base de datos local) y aquí se recoge. */
function mvImportLocalInbox(db){
  if(!db || TV_API.active) return false;
  var list = []; try{ list = JSON.parse(tvLSGet(MV_LOCAL_INBOX_KEY) || "[]") || []; }catch(e){ list = []; }
  if(!Array.isArray(list) || !list.length) return false;
  tvLSSet(MV_LOCAL_INBOX_KEY, null);
  var raw = db._raw || {}, n = 0;
  list.forEach(function(c){
    if(!c || !/^[a-f0-9]{32}$/.test(String(c.inviteId||"")) || !c.id) return;
    var inv = raw["mapaVidaInvitaciones/"+c.inviteId];
    if(!inv || inv.revoked || raw["mapaVidaContribuciones/"+c.id]) return;
    var data = {forUid:inv.forUid, forName:inv.forName||"", fromUid:"link:"+c.inviteId, fromName:String(c.nombre||"").slice(0,80) || "Alguien",
      relacion:String(c.relacion||"").slice(0,60), nombre:"", texto:String(c.texto||"").slice(0,4000), huella:String(c.huella||"").slice(0,1500),
      anio:(parseInt(c.anio,10)||null), status:"pendiente", via:"enlace", inviteId:c.inviteId, createdAt:c.createdAt||nowISO()};
    db.collection("mapaVidaContribuciones").doc(c.id).set(data);
    var up = Object.assign({}, inv, {respuestas:(inv.respuestas||0)+1, lastAt:data.createdAt});
    db.collection("mapaVidaInvitaciones").doc(c.inviteId).set(up);
    n++;
  });
  return n>0;
}
function mvRefreshShared(){
  var db = state.db; if(!db) return;
  db.collection("mapaVidaContribuciones").limit(1000).get().then(function(snap){
    state.mapaVidaContribuciones = snap.docs.map(function(d){ var v=Object.assign({},d.data()); v.id=d.id; return v; });
    return db.collection("mapaVidaInvitaciones").limit(500).get();
  }).then(function(snap){
    if(snap) mvSetInvitesFromSnap(snap);
    onDataChange();
  }).catch(function(){});
}
function mvSetInvitesFromSnap(snap){
  var me = myUid();
  var fresh = snap.docs.map(function(d){ var v=Object.assign({},d.data()); v.id=d.id; return v; }).filter(function(v){ return v.forUid===me; });
  // Lo que llega de la base de datos manda (ya incluye lo escrito aquí). Solo se conserva un enlace
  // recién creado que todavía no aparezca en la lectura.
  var now = Date.now();
  state.mapaVidaInvites.forEach(function(v){
    if(v._localUpdatedAt && now-v._localUpdatedAt<25000 && !fresh.some(function(f){ return f.id===v.id; })) fresh.push(v);
  });
  state.mapaVidaInvites = fresh;
  state.mapaVidaInvitesLoaded = true;
}
try{
  window.addEventListener('storage', function(e){
    if(e.key===MV_LOCAL_INBOX_KEY && e.newValue && state.db && !TV_API.active){ if(mvImportLocalInbox(state.db)) mvRefreshShared(); }
  });
}catch(e){}

function mapaVidaRecuerdosHTML(){
  var f = state.mvInviteForm;
  var pending = mapaVidaMyPendingContribs().slice().sort(function(a,b){ return String(b.createdAt||"").localeCompare(String(a.createdAt||"")); });
  var invites = mvMyInvites();
  var demo = !TV_API.active;
  var canales = [{id:"whatsapp", label:"WhatsApp", icon:"message"},{id:"correo", label:"Correo", icon:"mail"},{id:"enlace", label:"Copiar enlace", icon:"external"}];
  var cta = f.canal==="whatsapp" ? "Enviar por WhatsApp" : (f.canal==="correo" ? "Escribir el correo" : "Crear y copiar el enlace");
  var preview = mvInviteMessage({invitado:f.nombre||""}, "(aquí va tu enlace)");
  var html = '<section class="card rc-hero">'+
    '<div class="rc-hero-text">'+
      '<h2>Pide un recuerdo a tu gente</h2>'+
      '<p>Envía un enlace a tu familia o a tus amigos. Lo abren en el móvil, escriben un recuerdo sobre ti y te llega aquí para que lo añadas a tu mapa.</p>'+
      '<ul class="rc-points"><li>'+iconSVG('lock',14)+'<span>No ven nada de tu mapa: solo tu nombre y la pregunta.</span></li><li>'+iconSVG('user',14)+'<span>No necesitan cuenta ni descargar nada.</span></li><li>'+iconSVG('check',14)+'<span>Tú decides qué recuerdos añades.</span></li></ul>'+
      '<figure class="rc-peek" aria-hidden="true">'+
        '<span class="rc-peek-card"><span class="rc-peek-photo" style="background-image:url(\''+MV_PANORAMA_IMG+'\');"><b>'+esc(mvFirstName())+' te pide un recuerdo</b></span>'+
          '<span class="rc-peek-body"><span class="rc-peek-label">Tu recuerdo</span><span class="rc-peek-field"></span><span class="rc-peek-btn">Enviar mi recuerdo</span></span></span>'+
        '<figcaption>Así lo verá en su móvil</figcaption>'+
      '</figure>'+
    '</div>'+
    '<form class="rc-form" id="mv-inv-form" novalidate>'+
      mvFieldHTML('¿A quién se lo pides?', '<input type="text" id="mv-inv-nombre" value="'+esc(f.nombre||"")+'" placeholder="Ej. Mamá, tía Rosa, Andrés" maxlength="60" autocomplete="off">')+
      '<div class="rc-channels" role="radiogroup" aria-label="Cómo lo envías">'+canales.map(function(c){
        var on = f.canal===c.id;
        return '<button type="button" class="rc-ch'+(on?' active':'')+'" role="radio" aria-checked="'+on+'" data-mv-inv-canal="'+c.id+'">'+iconSVG(c.icon,15)+'<span>'+c.label+'</span></button>';
      }).join('')+'</div>'+
      (f.canal==="whatsapp" ? mvFieldHTML('Su número (opcional)', '<input type="tel" id="mv-inv-dest" value="'+esc(f.destino||"")+'" placeholder="Con prefijo, ej. +57 300 123 4567" autocomplete="off">')+'<p class="mv-field-help" style="margin:-4px 0 0;">Si lo dejas vacío, WhatsApp te deja elegir el contacto. No guardamos el número.</p>' : '')+
      (f.canal==="correo" ? mvFieldHTML('Su correo (opcional)', '<input type="email" id="mv-inv-dest" value="'+esc(f.destino||"")+'" placeholder="nombre@correo.com" autocomplete="off">')+'<p class="mv-field-help" style="margin:-4px 0 0;">Se abre tu programa de correo con el mensaje escrito. No guardamos la dirección.</p>' : '')+
      '<button type="submit" class="btn primary rc-send">'+iconSVG(f.canal==="enlace"?'external':'send',14)+'<span>'+cta+'</span></button>'+
      '<details class="rc-preview"><summary>Ver el mensaje</summary><p>'+esc(preview)+'</p></details>'+
      (demo ? '<p class="rc-demo">'+iconSVG('info',13)+'<span>Modo demostración: el enlace solo funciona en este mismo navegador. Con el servidor instalado funciona en cualquier móvil.</span></p>' : '')+
    '</form>'+
  '</section>';

  var crmPend = typeof crmMvPendList==="function" ? crmMvPendList() : [];
  if(crmPend.length){
    html += '<section class="card rc-inbox crm-mvpend"><h2>Desde tus creencias <span class="ap-n">'+crmPend.length+'</span></h2>'+
      '<p class="sub" style="margin:2px 0 12px;">Escribiste de dónde viene cada una. Complétalo con todo lo que recuerdes y pasará a tu línea de vida.</p>'+
      crmPend.map(function(p){
        return '<article class="rc-memo"><p class="rc-memo-title">«'+esc(p.texto)+'»</p><p class="rc-memo-text">'+esc(p.origen)+'</p>'+
          '<div class="rc-memo-actions"><button type="button" class="btn primary" data-crm-mvpend="'+p.id+'">'+iconSVG('edit',14)+'<span>Completar en mi mapa</span></button></div></article>';
      }).join('')+'</section>';
  }
  if(pending.length){
    html += '<section class="card rc-inbox"><h2>Recuerdos por añadir <span class="ap-n">'+pending.length+'</span></h2>'+
      '<p class="sub" style="margin:2px 0 12px;">Léelos y decide. Al añadir uno se abre «Registrar» con el texto, para que lo completes a tu manera.</p>'+
      pending.map(function(c){
        return '<article class="rc-memo" data-mv-contrib="'+c.id+'">'+
          '<header><span class="rc-avatar" aria-hidden="true">'+esc(String(c.fromName||"?").trim().charAt(0).toUpperCase()||"?")+'</span>'+
            '<div><b>'+esc(c.fromName||"Alguien")+'</b>'+(c.relacion?'<span class="rc-rel"> · '+esc(c.relacion)+'</span>':'')+
            '<span class="rc-when">'+(c.anio?'Recuerdo de '+esc(c.anio)+' · ':'')+(c.via==="enlace"?'por enlace':'en The Value')+(c.createdAt?' · '+esc(tvFmtDate(c.createdAt)):'')+'</span></div></header>'+
          (c.nombre?'<p class="rc-memo-title">'+esc(c.nombre)+'</p>':'')+
          '<p class="rc-memo-text">'+esc(c.texto||"")+'</p>'+
          (c.huella?'<p class="rc-memo-huella"><b>Cómo cree que te marcó:</b> '+esc(c.huella)+'</p>':'')+
          '<div class="rc-memo-actions"><button type="button" class="btn primary" data-mv-contrib-add="'+c.id+'">'+iconSVG('plus',14)+'<span>Añadir a mi mapa</span></button>'+
            '<button type="button" class="btn ghost danger" data-mv-contrib-reject="'+c.id+'">Descartar</button></div>'+
        '</article>';
      }).join('')+
    '</section>';
  }

  var legacyWa = state.mapaVidaWhatsappRequests || [];
  if(invites.length || legacyWa.length){
    html += '<section class="card rc-sent"><h2>Pedidos enviados</h2><ul class="rc-sent-list">'+
      invites.map(function(v){
        var st = v.revoked ? '<span class="rc-st is-off">Enlace cerrado</span>' : (v.respuestas>0 ? '<span class="rc-st is-ok">'+v.respuestas+' recuerdo'+(v.respuestas===1?'':'s')+' recibido'+(v.respuestas===1?'':'s')+'</span>' : '<span class="rc-st">Esperando respuesta</span>');
        var ch = v.canal==="whatsapp" ? "WhatsApp" : (v.canal==="correo" ? "Correo" : "Enlace");
        return '<li class="rc-sent-row'+(v.revoked?' is-off':'')+'"><div class="rc-sent-who"><b>'+esc(v.invitado||"Sin nombre")+'</b><span>'+ch+(v.createdAt?' · '+esc(tvFmtDate(v.createdAt)):'')+'</span></div>'+st+
          (v.revoked ? '' : '<div class="rc-sent-act"><button type="button" class="btn ghost" data-mv-inv-copy="'+v.id+'">'+iconSVG('external',13)+'<span>Copiar enlace</span></button><button type="button" class="btn ghost danger" data-mv-inv-close="'+v.id+'">Cerrar</button></div>')+
          (!v.revoked && state.mvShowLinkId===v.id ? '<input type="text" class="rc-link" readonly value="'+esc(mvInviteLink(v.id))+'" aria-label="Enlace para '+esc(v.invitado||'esta persona')+'">' : '')+'</li>';
      }).join('')+
      legacyWa.map(function(r){
        return '<li class="rc-sent-row"><div class="rc-sent-who"><b>'+esc(r.nombre||"Alguien")+'</b><span>WhatsApp (sin enlace)'+(r.createdAt?' · '+esc(tvFmtDate(r.createdAt)):'')+'</span></div><span class="rc-st">Te responde por WhatsApp</span>'+
          '<div class="rc-sent-act"><button type="button" class="btn ghost" data-mv-wa-done="'+r.id+'">Ya lo registré</button></div></li>';
      }).join('')+
    '</ul></section>';
  }
  var sent = mapaVidaMySentContribs();
  if(sent.length){
    html += '<section class="card"><h2>Recuerdos que has aportado</h2>'+sent.map(function(c){
      return '<div class="row between" style="padding:8px 0;border-bottom:1px solid var(--border);"><span class="sub" style="margin:0;">Para <b>'+esc(c.forName)+'</b>'+(c.nombre?(': "'+esc(c.nombre)+'"'):"")+'</span>'+
        '<span class="pill'+(c.status==="aceptado"?' done':'')+'">'+esc(c.status)+'</span></div>';
    }).join('')+'</section>';
  }
  return html;
}
function wireMapaVidaRecuerdos(){
  var f = state.mvInviteForm;
  var nom = $('#mv-inv-nombre'); if(nom) nom.addEventListener('input', function(){ f.nombre = nom.value; });
  var dest = $('#mv-inv-dest'); if(dest) dest.addEventListener('input', function(){ f.destino = dest.value; });
  $all('[data-mv-inv-canal]').forEach(function(b){
    b.addEventListener('click', function(){ f.canal = b.getAttribute('data-mv-inv-canal'); f.destino = ""; renderMapaVidaDiario(); });
  });
  var form = $('#mv-inv-form');
  if(form) form.addEventListener('submit', function(e){
    e.preventDefault();
    var inv = mvCreateInvite(f.nombre, f.canal);
    mvShareInvite(inv, f.canal, f.destino);
    if(f.canal!=="enlace" && typeof tvToast==="function") tvToast("Pedido creado. Cuando te responda, lo verás aquí.");
    state.mvInviteForm = {nombre:"", canal:f.canal, destino:""};
    renderMapaVidaDiario();
  });
  $all('[data-mv-inv-copy]').forEach(function(b){
    b.addEventListener('click', function(){
      var id = b.getAttribute('data-mv-inv-copy');
      mvCopy(mvInviteLink(id)).then(function(ok){ mvAfterCopy(id, ok, "Enlace copiado."); });
    });
  });
  var rl = $('.rc-link'); if(rl){ rl.addEventListener('focus', function(){ rl.select(); }); rl.addEventListener('click', function(){ rl.select(); }); }
  $all('[data-mv-inv-close]').forEach(function(b){
    b.addEventListener('click', function(){
      armDangerButton(b, "¿Cerrar? Toca de nuevo", function(){ mvRevokeInvite(b.getAttribute('data-mv-inv-close')); renderMapaVidaDiario(); });
    });
  });
  $all('[data-crm-mvpend]').forEach(function(b){ b.addEventListener('click', function(){ crmMvPendStart(b.getAttribute('data-crm-mvpend')); }); });
  $all('[data-mv-contrib-add]').forEach(function(b){
    b.addEventListener('click', function(){ mvStartFromContribution(b.getAttribute('data-mv-contrib-add')); });
  });
  $all('[data-mv-contrib-reject]').forEach(function(b){
    b.addEventListener('click', function(){
      armDangerButton(b, "¿Descartar? Toca de nuevo", function(){ mapaVidaRejectContribution(b.getAttribute('data-mv-contrib-reject')); renderMapaVidaDiario(); });
    });
  });
  $all('[data-mv-wa-done]').forEach(function(btn){
    btn.addEventListener('click', function(){ mapaVidaRemoveWhatsappRequest(btn.getAttribute('data-mv-wa-done')); renderMapaVidaDiario(); });
  });
}
function mapaVidaRemoveWhatsappRequest(id){
  state.mapaVidaWhatsappRequests = state.mapaVidaWhatsappRequests.filter(function(x){return x.id!==id;});
  if(state.db) uColl("mapaVidaWhatsappRequests").doc(id).delete().catch(function(e){console.error(e);});
}
function mapaVidaConsolidadoHTML(){
  var items = mapaVidaSorted();
  var byEtapa = {}, etapaOrder = [];
  items.forEach(function(it){ var e=mapaVidaEtapaFor(mapaVidaAgeAt(it.anio)); if(!byEtapa[e]){byEtapa[e]=[];etapaOrder.push(e);} byEtapa[e].push(it); });
  var valorCount = {};
  items.forEach(function(it){ (it.valores||[]).forEach(function(v){ valorCount[v]=(valorCount[v]||0)+1; }); });
  var topValores = Object.keys(valorCount).sort(function(a,b){return valorCount[b]-valorCount[a];}).slice(0,6);
  var accepted = state.mapaVidaContribuciones.filter(function(c){ return c.forUid===myUid() && c.status==="aceptado"; });

  var html = '<div class="card no-print"><p class="sub" style="margin:0 0 10px;">Este documento se actualiza automáticamente con lo que registres en tu Mapa de Vida.</p>'+
    '<button type="button" class="btn primary" id="mv-consolidado-print" style="width:100%;">'+iconSVG('download',14)+'<span>Imprimir / Guardar como PDF</span></button>'+
  '</div>';

  html += '<div class="card consolidado-doc" id="mv-consolidado-print-area">'+
    '<div class="consolidado-doc-head">'+
      '<div class="belief-cell-label" style="margin-bottom:6px;">Mi historia consolidada</div>'+
      '<h2 style="margin:0 0 10px;">Mapa de Vida</h2>'+
      '<p class="sub" style="margin:0;">'+items.length+' experiencia'+(items.length===1?'':'s')+' registrada'+(items.length===1?'':'s')+', de '+etapaOrder.length+' etapa'+(etapaOrder.length===1?'':'s')+' de vida.</p>'+
    '</div>';

  var llPts = mvAllPoints(items);
  if(llPts.length) html += '<div class="consolidado-chapter"><div class="consolidado-chapter-num">Tu línea de vida</div><h3>Cómo recuerdas cada momento</h3>'+mvLifeLineSVG(llPts, {compact:true})+'</div>';
  if(!items.length){
    html += '<p class="sub" style="font-style:italic;">Todavía no has registrado experiencias. Pendiente de completar.</p>';
  } else {
    etapaOrder.forEach(function(etapa, i){
      html += '<div class="consolidado-chapter"><div class="consolidado-chapter-num">Capítulo '+(i+1)+'</div><h3>'+esc(etapa)+'</h3>'+
        byEtapa[etapa].map(function(it){
          return '<div style="margin-bottom:10px;"><b>'+esc(it.anio||"—")+' · '+esc(it.nombre||"Sin título")+'</b>'+
            (it.aprendizaje?'<p class="sub" style="margin:2px 0 0;">'+esc(it.aprendizaje)+'</p>':'')+'</div>';
        }).join('')+
      '</div>';
    });
    html += '<div class="consolidado-chapter"><div class="consolidado-chapter-num">Valores más presentes</div><h3>Evolución de valores</h3>'+
      (topValores.length ? '<p class="sub" style="margin:0;">'+topValores.join(" · ")+'</p>' : '<p class="sub" style="font-style:italic;">Todavía no asocias valores a tus experiencias.</p>')+
    '</div>';
  }
  if(accepted.length){
    html += '<div class="consolidado-chapter"><div class="consolidado-chapter-num">Aportaciones</div><h3>Familiares y amigos</h3>'+
      accepted.map(function(c){ return '<p class="sub" style="margin:0 0 6px;"><b>'+esc(c.fromName)+':</b> '+esc(c.texto)+'</p>'; }).join('')+
    '</div>';
  }
  html += '</div>';
  return html;
}
function mapaVidaRecursoContentHTML(){
  switch(state.mapaVidaSubtab){
    case "linea": return mapaVidaLineaHTML();
    case "aprendizajes": return mapaVidaAprendizajesHTML();
    case "recuerdos": return mapaVidaRecuerdosHTML();
    case "consolidado": return mapaVidaConsolidadoHTML();
    default: return mapaVidaFormHTML();
  }
}

function wireMapaVidaRecurso(){
  switch(state.mapaVidaSubtab){
    case "linea":
      $all('[data-mv-linea-filtro]').forEach(function(btn){ btn.addEventListener('click', function(){ state.mapaVidaLineaFiltro = btn.getAttribute('data-mv-linea-filtro'); renderMapaVidaDiario(); }); });
      $all('[data-mv-linea-modo]').forEach(function(btn){ btn.addEventListener('click', function(){ state.mvLineaModo = btn.getAttribute('data-mv-linea-modo'); renderMapaVidaDiario(); }); });
      $all('[data-mv-cat-chip]').forEach(function(btn){ btn.addEventListener('click', function(){
        var id = btn.getAttribute('data-mv-cat-chip'), o = Object.assign({}, state.mvLineaOcultas||{});
        if(o[id]) delete o[id]; else o[id] = true;
        state.mvLineaOcultas = o; renderMapaVidaDiario();
      }); });
      var lcAdd = $('#mv-linea-cat-add'); if(lcAdd) lcAdd.addEventListener('click', function(){ state.mvLineaCatAdding = true; renderMapaVidaDiario(); var i = $('#mv-linea-cat-new'); if(i) try{ i.focus({preventScroll:true}); }catch(e){} });
      var lcX = $('#mv-linea-cat-x'); if(lcX) lcX.addEventListener('click', function(){ state.mvLineaCatAdding = false; renderMapaVidaDiario(); });
      function lcSave(){ var i = $('#mv-linea-cat-new'); var c = i ? mvAddCat(i.value) : null; if(!c){ if(i) i.focus(); return; } state.mvLineaCatAdding = false; renderMapaVidaDiario(); if(typeof tvToast==="function") tvToast("Categoría «"+c.label+"» añadida. Elígela al registrar una experiencia."); }
      var lcOk = $('#mv-linea-cat-ok'); if(lcOk) lcOk.addEventListener('click', lcSave);
      var lcIn = $('#mv-linea-cat-new'); if(lcIn) lcIn.addEventListener('keydown', function(e){ if(e.key==="Enter"){ e.preventDefault(); lcSave(); } });
      $all('[data-ve-point]').forEach(function(el){
        function openIt(){
          state.mapaVidaOpenItemId = el.getAttribute('data-ve-point'); renderMapaVidaDiario();
          var row = $('[data-mv-item="'+state.mapaVidaOpenItemId+'"]'); if(row) row.scrollIntoView({behavior: tvReducedMotion() ? 'auto' : 'smooth', block:'center'});
        }
        el.addEventListener('click', openIt);
        el.addEventListener('keydown', function(e){ if(e.key==='Enter' || e.key===' '){ e.preventDefault(); openIt(); } });
      });
      wireMapaVidaItemCards();
      break;
    case "aprendizajes":
      $all('[data-mv-ap-tipo]').forEach(function(b){
        b.addEventListener('click', function(){ var p = b.getAttribute('data-mv-ap-tipo').split(':'); mapaVidaUpdateItem(p[0], {aprendizajeTipo:p[1]}); renderMapaVidaDiario(); });
      });
      wireMapaVidaItemCards();
      break;
    case "recuerdos": wireMapaVidaRecuerdos(); break;
    case "consolidado":
      var pBtn = $('#mv-consolidado-print'); if(pBtn) pBtn.addEventListener('click', function(){ window.print(); });
      break;
    default: wireMapaVidaForm();
  }
}
function wireMapaVidaItemCards(){
  $all('[data-mv-item-toggle]').forEach(function(btn){
    btn.addEventListener('click', function(){
      var id = btn.getAttribute('data-mv-item-toggle');
      state.mapaVidaOpenItemId = state.mapaVidaOpenItemId===id ? null : id;
      renderMapaVidaDiario();
    });
  });
  $all('[data-mv-edit]').forEach(function(btn){
    btn.addEventListener('click', function(){ state.mapaVidaEditingId = btn.getAttribute('data-mv-edit'); state.mapaVidaSubtab="registrar"; renderMapaVidaDiario(); });
  });
  $all('[data-mv-nivel-edit]').forEach(function(sel){
    sel.addEventListener('change', function(){
      mapaVidaUpdateItem(sel.getAttribute('data-mv-nivel-edit'), {nivel: parseInt(sel.value,10)});
      renderMapaVidaDiario();
    });
  });
  $all('[data-mv-del]').forEach(function(btn){
    btn.addEventListener('click', function(){
      armDangerButton(btn, "¿Eliminar? Toca de nuevo", function(){ mapaVidaDeleteItem(btn.getAttribute('data-mv-del')); renderMapaVidaDiario(); });
    });
  });
}

/* ---- router de Mapa de Vida ---- */
// Tarjeta de progreso de "Inicio" — mismo patrón carrusel que Creencias/Perdón: salta a la
// lección actual del curso de ICP (ver LESSON_PROGRAMS.mapaVida / renderMapaVidaLeccionesIcp).
function wireMapaVidaInicioProgress(){
  wireInicioProgressGo("mapaVidaLecciones", "mapaVida", function(){
    state.icpSubtab = "mapaVida";
    IMV.openLesson(IMV.stats().current);
  });
}
/* ---- Inicio de Mapa de tu vida: seis tarjetas que, juntas, forman la foto de una vida de la
   infancia a la vejez (dev/Assets/MapaVida.webp, seis retratos). Cada tarjeta muestra un tramo
   de la foto y lleva a una sección con su dato en vivo. ---- */
var MV_PANORAMA_IMG = "dev/Assets/MapaVida.webp";
/* ---- Descripción (Tareas diarias › Mapa de tu vida). Texto escrito por Claude: revisar. ---- */
function mvDescripcionHTML(){
  function step(n, t, d, go){ return '<li class="fz-step"><span class="val-step-n">'+n+'</span><div><b>'+esc(t)+'</b><p class="sub">'+esc(d)+'</p><button type="button" class="fz-link" data-mv-subtab="'+go+'">Ir a '+esc(t)+' '+iconSVG('chevronRight',13)+'</button></div></li>'; }
  var items = state.mapaVidaItems || [];
  return '<section class="card val-hero">'+
      '<h2 class="val-hero-t">Tu historia, vista en una línea</h2>'+
      '<p>Mapa de tu vida es el espacio para recordar los momentos que te marcaron, ver cómo los viviste y descubrir qué te enseñaron. No se trata de juzgar tu pasado, sino de entenderlo para decidir con más libertad cómo quieres seguir.</p>'+
      '<div class="val-hero-stats"><div><b>-5 a +5</b><span>del dolor a la alegría</span></div><div><b>'+mvCats().length+'</b><span>categorías, y puedes crear las tuyas</span></div><div><b>Mes a mes</b><span>para lo que duró en el tiempo</span></div></div>'+
      '<button type="button" class="btn primary" data-mv-subtab="registrar">'+iconSVG('edit',14)+'<span>'+(items.length ? 'Registrar otra experiencia' : 'Registrar mi primera experiencia')+'</span></button>'+
    '</section>'+
    '<div class="val-desc-grid">'+
      '<section class="card"><h3>Qué vas a hacer</h3><ol class="fz-steps">'+
        step(1, "Meditaciones", "Cuatro meditaciones guiadas para despertar la memoria antes de escribir: «Un viaje por mi historia: recordar mi vida», «Las personas y experiencias que dejaron huella», «Los momentos que cambiaron mi vida» y «Comprender mi historia y reconocer quién soy». Al terminar, márcala como practicada y anota lo que recordaste; puedes enviarlo a tu diario.", "actividad")+
        step(2, "Registrar", "Cada experiencia con su año, a qué se relaciona (familia, dinero, salud, «Mamá»…), cómo la recuerdas de -5 a +5 y, si duró varios meses, cómo te sentiste en cada uno. También lo que te enseñó.", "registrar")+
        step(3, "Línea de vida", "Una gráfica con una línea por categoría. Así ves, por ejemplo, cómo ha ido tu relación con el dinero o con tu madre a lo largo de los años.", "linea")+
        step(4, "Biblioteca › Aprendizajes", "Lo positivo y lo negativo que te dejó cada experiencia, reunido en un solo sitio.", "aprendizajes")+
        step(5, "Biblioteca › Recuerdos", "Envía un enlace a tu familia o a tus amigos para que te cuenten un recuerdo sobre ti. No ven tu mapa ni necesitan cuenta, y tú decides qué recuerdos añades. Aquí llegan también los orígenes de creencias que mandas desde Creencias.", "recuerdos")+
        step(6, "Biblioteca › Consolidado", "Tu historia completa en un documento, lista para leer o imprimir. Se llena sola con lo que registras.", "consolidado")+
      '</ol></section>'+
      '<section class="card"><h3>Cómo se lee la escala</h3>'+
        '<div class="fz-res is-fort"><b>De +1 a +5: alegría</b><p>Lo recuerdas como algo bueno. +5 es la máxima alegría y plenitud.</p></div>'+
        '<div class="fz-res is-eme"><b>0: neutral</b><p>Ni bien ni mal. También es una respuesta válida.</p></div>'+
        '<div class="fz-res is-learn"><b>De -1 a -5: dolor</b><p>Lo recuerdas con dolor. -5 es el máximo sufrimiento.</p></div>'+
        '<p class="sub" style="margin-top:10px;">Marca cómo lo recuerdas hoy, no cómo «debería» haber sido. Una misma experiencia puede tener meses buenos y meses malos.</p>'+
      '</section>'+
    '</div>'+
    '<section class="card"><h3>Categorías: una línea para cada parte de tu vida</h3>'+
      '<p class="sub">Al registrar, elige con qué se relaciona la experiencia. Cada categoría tiene su propio color y su propia línea. Si falta una que te importa, como una persona concreta («Mamá», «Mi hermano») o un proyecto, añádela desde el registro o desde la Línea de vida.</p>'+
      '<div class="ll-cats" style="margin-top:10px;">'+mvCats().map(function(c){ return '<span class="ll-cat active is-static"><i style="background:'+esc(c.color)+'"></i><span>'+esc(c.label)+'</span></span>'; }).join('')+'</div>'+
    '</section>'+
    '<section class="card"><h3>Experiencias que duran meses</h3>'+
      '<p class="sub">Hay vivencias que no son un instante. Si ganaste 10.000.000 y en 6 meses los perdiste, marca «Duró varios meses», pon 6 y valora cada mes: quizá +5 al principio, luego +2, 0, -2… hasta -5 en el sexto. En la Línea de vida verás esa subida y esa caída mes a mes.</p>'+
    '</section>'+
    '<section class="card"><h3>Curso en ICP: Mapa de tu vida</h3>'+
      '<p class="sub">Si quieres profundizar, en ICP › Mapa de tu vida tienes el programa completo: 12 lecciones en 6 etapas (Mi historia y mi memoria, Preparar el viaje, Recuperar mis etapas, Lo que me ha marcado, Comprender y conectar, e Integrar mi historia), con las mismas 4 meditaciones y una evaluación final. Lo que registras aquí es tu práctica del curso.</p>'+
      '<button type="button" class="fz-link" data-inicio-progress-go="mapaVidaLecciones">Ir al curso '+iconSVG('chevronRight',13)+'</button>'+
    '</section>'+
    '<section class="card"><h3>Ten en cuenta</h3><ul class="val-list is-muted">'+
      '<li>Ve a tu ritmo. Solo son obligatorios el nombre y cómo recuerdas la experiencia; lo demás puedes completarlo otro día.</li>'+
      '<li>Tu mapa es privado: solo lo ves tú, salvo los recuerdos que tú mismo pidas a otras personas.</li>'+
      '<li>Recordar momentos difíciles puede remover emociones. Si una experiencia te desborda, para, respira y vuelve otro día.</li>'+
      '<li>Este espacio no sustituye la ayuda profesional. Si en algún momento piensas en hacerte daño, llama al <b>024</b> (gratuito, 24 horas). En una emergencia, al <b>112</b>.</li>'+
    '</ul></section>';
}
function mapaVidaInicioHTML(){
  var items = state.mapaVidaItems, pts = mvAllPoints();
  var pos = 0, neg = 0;
  items.forEach(function(it){ if(!mvAprendizajeTexto(it)) return; var t = mvAprendizajeTipo(it); if(t==="positivo") pos++; else if(t==="negativo") neg++; });
  var pend = mapaVidaMyPendingContribs().length;
  var waiting = mvMyInvites().filter(function(v){ return !v.revoked && !(v.respuestas>0); }).length;
  var pct = icpLessonProgressPct("mapaVida");
  function pl(n, one, many){ return n+' '+(n===1?one:many); }
  var act = mvActTotals();
  var tiles = [
    {id:"actividad", label:"Meditaciones", desc:"Cuatro meditaciones guiadas para recordar tu historia.", stat: act.done ? (act.done+' de 4 hechas') : '4 meditaciones · '+act.allMin+' min'},
    {id:"registrar", label:"Registrar", desc:"Añade un momento que te marcó.", stat: items.length ? pl(items.length,'experiencia','experiencias') : 'Empieza aquí'},
    {id:"linea", label:"Línea de vida", desc:"Tus altibajos, de -5 a +5.", stat: pts.length ? pl(pts.length,'momento','momentos')+' en la línea' : 'Aún sin puntos'},
    {id:"aprendizajes", label:"Aprendizajes", desc:"Lo positivo y lo negativo que te dejó.", stat: (pos||neg) ? (pos+' positivo'+(pos===1?'':'s')+', '+neg+' negativo'+(neg===1?'':'s')) : 'Aún sin aprendizajes'},
    {id:"recuerdos", label:"Recuerdos", desc:"Pide a tu gente que te cuente uno.", stat: pend ? pl(pend,'recuerdo por añadir','recuerdos por añadir') : (waiting ? pl(waiting,'pedido esperando','pedidos esperando') : 'Pide el primero'), hot: pend>0},
    {id:"consolidado", label:"Consolidado", desc:"Tu historia en un documento.", stat: items.length ? 'Listo para imprimir' : 'Se llena solo'}
  ];
  return '<section class="mvp" aria-label="Secciones de Mapa de tu vida">'+
    '<div class="mvp-row">'+tiles.map(function(t, i){
      var attr = t.course ? 'data-inicio-progress-go="mapaVidaLecciones"' : 'data-diario-module-tab="'+t.id+'"';
      return '<button type="button" class="mvp-tile" '+attr+' style="--mvp-x:'+(i*20)+'%;">'+
        '<span class="mvp-photo" aria-hidden="true" style="background-image:url(\''+MV_PANORAMA_IMG+'\');"></span>'+
        '<span class="mvp-shade" aria-hidden="true"></span>'+
        '<span class="mvp-stat'+(t.hot?' is-hot':'')+'">'+esc(t.stat)+'</span>'+
        '<span class="mvp-body">'+
          '<span class="mvp-title">'+esc(t.label)+'</span>'+
          '<span class="mvp-desc">'+esc(t.desc)+'</span>'+
          (t.course ? '<span class="mvp-bar" aria-hidden="true"><i style="width:'+t.pct+'%;"></i></span>' : '')+
        '</span>'+
        '<span class="mvp-go" aria-hidden="true">'+iconSVG('chevronRight',16)+'</span>'+
      '</button>';
    }).join('')+'</div>'+
    '<button type="button" class="mvp-course" data-inicio-progress-go="mapaVidaLecciones">'+
      '<span class="mvp-course-ico" aria-hidden="true">'+iconSVG('book',18)+'</span>'+
      '<span class="mvp-course-t"><b>Curso en ICP: Mapa de tu vida</b><span>El programa completo para entender tu historia · '+pct+' % completado</span></span>'+
      '<span class="mvp-course-bar" aria-hidden="true"><i style="width:'+pct+'%;"></i></span>'+
      '<span class="mvp-course-go" aria-hidden="true">'+iconSVG('chevronRight',18)+'</span>'+
    '</button>'+
  '</section>';
}
/* Mi vida emocional (Evolución) usa la misma gráfica que la Línea de vida. */
function mapaVidaJoyChartSVG(items){
  var pts = mvAllPoints(items);
  if(!pts.length) return '';
  return '<div class="card ve-chart-card"><div class="ll-scroll">'+mvLifeLineSVG(pts)+'</div></div>';
}
/* ---- Mapa de tu vida → Actividad: cuatro prácticas guiadas para preparar la memoria antes de
   registrar. Mismo formato que las meditaciones de Creencias: minutos, audio (cuando esté grabado,
   en MAPA_VIDA_ACTIVIDAD_AUDIO), «Marcar como practicada» y notas privadas al terminar, con el paso
   siguiente (Registrar o Recuerdos). Todo en config/mapaVidaActividad: {id: {count, lastAt, note, noteAt}}. ---- */
var MAPA_VIDA_ACTIVIDADES = [
  {id:"terreno", num:1, title:"Preparar el terreno", minutes:8,
   desc:"Antes de mirar atrás: llegar a la calma, respirar y elegir desde dónde vas a recordar.",
   after:"Anota cómo llegas hoy y qué etapa de tu vida te gustaría mirar primero.", next:null},
  {id:"casa", num:2, title:"La casa donde crecí", minutes:15,
   desc:"Vuelve con la imaginación a la casa de tu infancia, habitación por habitación, y deja que aparezcan los recuerdos.",
   after:"Escribe los recuerdos que aparecieron. Los que te marcaron, pásalos a Registrar.", next:"registrar"},
  {id:"etapa", num:3, title:"Recorrido por una etapa", minutes:15,
   desc:"Elige una etapa de tu vida y recórrela con calma: los lugares, las personas y los momentos que la marcaron.",
   after:"Anota los momentos de esa etapa. Cada uno puede ser un punto de tu línea de vida.", next:"registrar"},
  {id:"personas", num:4, title:"Personas que me acompañaron", minutes:15,
   desc:"Trae a la mente a las personas que estuvieron a tu lado en cada etapa y lo que cada una te dejó.",
   after:"Escribe sus nombres y lo que te dejaron. Si quieres, pídeles que te cuenten un recuerdo.", next:"recuerdos"}
];
var MAPA_VIDA_ACTIVIDAD_AUDIO = { terreno:null, casa:null, etapa:null, personas:null };
var MV_ACT_TONE = ["lav","rose","amber","teal"];
function mvActData(id){ return (state.mapaVidaActividad && state.mapaVidaActividad[id]) || {}; }
function mvActTotals(){
  var L = mapaIcpMeds(), C = state.icpMeditationCounts || {};
  return {count:L.reduce(function(a, g){ return a + ((C[g.id]||{}).count||0); }, 0), minutes:L.reduce(function(a, g){ return a + ((C[g.id]||{}).count||0)*g.minutes; }, 0),
    done:L.filter(function(g){ return ((C[g.id]||{}).count||0)>0; }).length, allMin:L.reduce(function(a, g){ return a + g.minutes; }, 0)};
}
function mvActTotalsLegacy(){
  var n = 0, min = 0;
  MAPA_VIDA_ACTIVIDADES.forEach(function(a){ var c = mvActData(a.id).count||0; n += c; min += c*a.minutes; });
  return {count:n, minutes:min, done:MAPA_VIDA_ACTIVIDADES.filter(function(a){ return (mvActData(a.id).count||0)>0; }).length};
}
function mvActPersist(id, patch){
  var obj = Object.assign({}, state.mapaVidaActividad);
  obj[id] = Object.assign({}, obj[id], patch);
  state.mapaVidaActividad = obj;
  state.mapaVidaActividadLocalAt = Date.now();
  if(state.db) uDoc("config/mapaVidaActividad").set(stripLocal(obj)).catch(function(e){ console.error("mapaVidaActividad write failed", e); });
}
var mvActNotePersist = debounce(function(id){
  mvActPersist(id, {note: (mvActData(id).note||""), noteAt: nowISO()});
  var st = $('[data-mv-act-note-st="'+id+'"]'); if(st) st.textContent = "Guardado";
}, 700);
function mapaVidaActividadHTML(){
  var tot = mvActTotals();
  var totalMin = MAPA_VIDA_ACTIVIDADES.reduce(function(s,a){ return s+a.minutes; }, 0);
  var html = '<section class="card med-hero">'+
    '<h2 class="med-hero-title">Actividades para recordar</h2>'+
    '<p class="med-hero-sub">Cuatro prácticas guiadas para preparar tu memoria antes de registrar: llegar en calma, volver a la casa donde creciste, recorrer una etapa y recordar a quienes te acompañaron.</p>'+
    '<div class="med-hero-stats">'+
      '<span><b>4</b> actividades</span><span><b>'+totalMin+'</b> min en total</span>'+
      '<span><b>'+tot.count+'</b> '+(tot.count===1?'sesión hecha':'sesiones hechas')+'</span><span><b>'+esc(fmtHoursMinutes(tot.minutes/60))+'</b> practicado</span>'+
    '</div>'+
    '<ul class="med-hero-notes">'+
      '<li>'+iconSVG('edit',14)+'<span>Al terminar cada una, apunta lo que recordaste. Lo que te marcó puede ir directo a Registrar.</span></li>'+
      '<li class="is-care">'+iconSVG('heart',14)+'<span>Si algún recuerdo remueve un dolor muy antiguo o muy intenso, detente y considera trabajarlo con un psicólogo.</span></li>'+
    '</ul>'+
  '</section>';
  html += '<div class="med-list">'+MAPA_VIDA_ACTIVIDADES.map(function(a, i){
    var d = mvActData(a.id), count = d.count||0;
    var lastDay = d.lastAt ? toISO(new Date(d.lastAt)) : null, lastToday = lastDay===todayISO();
    var tone = MV_ACT_TONE[i%4], audio = MAPA_VIDA_ACTIVIDAD_AUDIO[a.id];
    var open = !!(state.mvActNotesOpen && state.mvActNotesOpen[a.id]) || !!d.note;
    var nextBtn = a.next==="registrar" ? '<button type="button" class="btn ghost" data-mv-subtab="registrar">'+iconSVG('edit',14)+'<span>Registrar una experiencia</span></button>'
      : (a.next==="recuerdos" ? '<button type="button" class="btn ghost" data-mv-subtab="recuerdos">'+iconSVG('users',14)+'<span>Pedir un recuerdo</span></button>' : '');
    return '<article class="card med-card" data-mv-act="'+a.id+'">'+
      '<header class="med-card-head">'+
        '<span class="med-num tone-'+tone+'">'+a.num+'</span>'+
        '<div class="med-card-titles"><span class="med-phase tone-'+tone+'">Práctica guiada · '+a.minutes+' min</span><h3>'+esc(a.title)+'</h3><p class="med-sub">'+esc(a.desc)+'</p></div>'+
      '</header>'+
      (audio ? '<audio class="med-audio" controls preload="none" src="'+esc(audio)+'"></audio>'
             : '<p class="med-audio-soon">'+iconSVG('play',15)+'<span>El audio está en grabación. Muy pronto podrás escucharla aquí.</span></p>')+
      '<div class="med-actions">'+
        '<button type="button" class="btn primary" data-mv-act-done="'+a.id+'">'+iconSVG('check',14)+'<span>'+(lastToday?'Registrar otra sesión':'Marcar como practicada')+'</span></button>'+
        '<span class="med-count">'+(count ? ('Practicada '+count+' '+(count===1?'vez':'veces')+(lastDay?' · la última, '+esc(lastToday?'hoy':fmtDateLong(lastDay)):'')) : 'Aún no la has practicado')+'</span>'+
      '</div>'+
      '<details class="med-more" data-mv-act-qs="'+a.id+'"'+(open?' open':'')+'><summary>'+iconSVG('edit',14)+'<span>Al terminar, escribe</span></summary>'+
        '<p class="med-act-after">'+esc(a.after)+'</p>'+
        '<label class="med-note"><span>Tus notas</span><textarea data-mv-act-note="'+a.id+'" rows="4" placeholder="Escribe aquí lo que te salga…">'+esc(d.note||"")+'</textarea></label>'+
        '<div class="med-diary"><button type="button" class="btn primary med-diary-btn" data-diary-send data-diary-title="'+esc('Mapa de tu vida · '+a.title)+'">'+iconSVG('send',14)+'<span>Enviar a mi diario</span></button><span class="med-diary-st" aria-live="polite"></span></div>'+
        '<span class="med-note-st" data-mv-act-note-st="'+a.id+'">'+(d.note?'Guardado':'')+'</span>'+
        (nextBtn ? '<div class="med-act-next">'+nextBtn+'</div>' : '')+
      '</details>'+
    '</article>';
  }).join('')+'</div>';
  return html;
}
function wireMapaVidaActividad(){
  $all('[data-mv-act-done]').forEach(function(b){
    b.addEventListener('click', function(){
      var id = b.getAttribute('data-mv-act-done'), d = mvActData(id);
      mvActPersist(id, {count:(d.count||0)+1, lastAt:new Date().toISOString()});
      var a = MAPA_VIDA_ACTIVIDADES.filter(function(x){ return x.id===id; })[0];
      if(a && typeof tvToast==="function") tvToast("Sesión registrada: "+a.title+".");
      renderMapaVidaDiario();
    });
  });
  $all('[data-mv-act-qs]').forEach(function(d){
    d.addEventListener('toggle', function(){ state.mvActNotesOpen = state.mvActNotesOpen||{}; state.mvActNotesOpen[d.getAttribute('data-mv-act-qs')] = d.open; });
  });
  $all('[data-mv-act-note]').forEach(function(ta){
    ta.addEventListener('input', function(){
      var id = ta.getAttribute('data-mv-act-note');
      var obj = Object.assign({}, state.mapaVidaActividad); obj[id] = Object.assign({}, obj[id], {note: ta.value});
      state.mapaVidaActividad = obj; state.mapaVidaActividadLocalAt = Date.now();
      var st = $('[data-mv-act-note-st="'+id+'"]'); if(st) st.textContent = "Guardando…";
      mvActNotePersist(id);
    });
  });
}
// Pestañas de nivel superior: Inicio + los antiguos sub-menús de "Actividad diaria"
// (Registrar/Línea de vida/Aprendizajes/Recuerdos/Consolidado), ahora sueltos aquí mismo en vez
// de anidados en un menú lateral aparte. "Lecciones" vive solo del lado de ICP (ver
// renderMapaVidaLeccionesIcp) — este módulo de Tareas diarias es la práctica, no el curso.
var MAPA_VIDA_TABS = [{id:"inicio",label:"Inicio"},{id:"actividad",label:"Meditaciones"},{id:"descripcion",label:"Descripción"},{id:"registrar",label:"Registrar"},{id:"linea",label:"Línea de vida"}];
var MAPA_VIDA_BIBLIOTECA = [{id:"aprendizajes",label:"Aprendizajes"},{id:"recuerdos",label:"Recuerdos"},{id:"consolidado",label:"Consolidado"}];
function mapaVidaHeadHTML(){
  var view = state.mapaVidaSubtab;
  var pendientesRecuerdos = mapaVidaMyPendingContribs().length;
  return '<div class="card icp-greeting-card">'+
    '<div class="row between" style="align-items:flex-start;gap:14px;">'+
      '<div><h1 class="icp-greeting-title">Hola, '+esc(profileDisplayName())+'</h1>'+
        '<p class="sub fz-where" style="margin:6px 0 0;">Estás en <b>Mapa de tu vida</b>'+(function(){ var all = MAPA_VIDA_TABS.concat(MAPA_VIDA_BIBLIOTECA), t = all.find(function(x){ return x.id===view; }); if(!t || view==="inicio") return ''; return ' · '+(MAPA_VIDA_BIBLIOTECA.indexOf(t)>=0?'Biblioteca › ':'')+esc(t.label); })()+'</p></div>'+
      '<div class="row" style="gap:8px;align-items:center;flex:none;">'+
        '<button type="button" class="icp-head-cta-info icp-comunidad-btn" data-diario-module-tab="comunidad" aria-label="Comunidad" title="Comunidad">'+iconSVG('users',14)+'</button>'+
        '<span class="icp-streak-pill">'+iconSVG('flame',14)+'<span>'+tvDaysLabel(diarioStreakDays())+' de racha</span></span>'+
      '</div>'+
    '</div>'+
    '<div class="text-tabs val-tabs fz-tabs" style="padding:0;margin-top:18px;">'+
      MAPA_VIDA_TABS.map(function(t){
        return '<button type="button" class="text-tab'+(view===t.id?' active':'')+'" data-mv-subtab="'+t.id+'">'+esc(t.label)+'</button>';
      }).join('')+
      (function(){
        var inB = MAPA_VIDA_BIBLIOTECA.some(function(b){ return b.id===view; });
        var badge = pendientesRecuerdos>0 ? ' <span class="pill done" style="padding:2px 7px;font-size:10px;">'+pendientesRecuerdos+'</span>' : '';
        return '<div class="fz-dd'+(inB?' is-active':'')+'">'+
          '<button type="button" class="text-tab fz-dd-btn'+(inB?' active':'')+'" data-fz-dd aria-haspopup="true" aria-expanded="false">Biblioteca'+badge+' '+iconSVG('chevronDown',13)+'</button>'+
          '<div class="fz-dd-menu" role="menu">'+MAPA_VIDA_BIBLIOTECA.map(function(b){
            var bb = (b.id==="recuerdos" && pendientesRecuerdos>0) ? ' ('+pendientesRecuerdos+')' : '';
            return '<button type="button" role="menuitem" class="fz-dd-item'+(view===b.id?' is-on':'')+'" data-mv-subtab="'+b.id+'">'+esc(b.label+bb)+'</button>';
          }).join('')+'</div>'+
        '</div>';
      })()+
    '</div>'+
  '</div>';
}
function renderMapaVidaDiario(){
  var head = mapaVidaHeadHTML();
  var content;
  switch(state.mapaVidaSubtab){
    case "comunidad": content = diarioModuleComunidadHTML("mapaVida"); break;
    case "actividad":
      if(!state.icpMeditationCountsLoaded && state.db){ content = loadingOrStuckCard("Meditaciones", true); setTimeout(function(){ if(state.activeTab==="diario" && state.mapaVidaSubtab==="actividad") renderMapaVidaDiario(); }, 1200); break; }
      state.icpMeditationCounts = state.icpMeditationCounts || {}; state.icpMeditationNotes = state.icpMeditationNotes || {};
      content = medActividadesHTML(mapaIcpMeds(), mapaIcpMedVideos()); break;
    case "descripcion": content = '<div class="mv-page" style="grid-column:1 / -1;">'+mvDescripcionHTML()+'</div>'; break;
    case "registrar": case "linea": case "aprendizajes": case "recuerdos": case "consolidado":
      content = '<div class="mv-page" style="grid-column:1 / -1;">'+mapaVidaRecursoContentHTML()+'</div>'; break;
    default: content = mapaVidaInicioHTML();
  }
  $("#main").innerHTML = head + content;
  function goTo(id){ state.mapaVidaSubtab = id; state.mapaVidaEditingId=null; renderMapaVidaDiario(); }
  $all('[data-mv-subtab]').forEach(function(btn){
    btn.addEventListener('click', function(){ goTo(btn.getAttribute('data-mv-subtab')); });
  });
  $all('[data-diario-module-tab]').forEach(function(btn){
    btn.addEventListener('click', function(){ goTo(btn.getAttribute('data-diario-module-tab')); });
  });
  wireFzDropdown();
  switch(state.mapaVidaSubtab){
    case "descripcion": wireMapaVidaInicioProgress(); break;
    case "comunidad": wireDiarioModuleComunidad("mapaVida","Mapa de tu vida",renderMapaVidaDiario); break;
    case "actividad": wireCreenciasActividades(function(){ var y = window.scrollY; renderMapaVidaDiario(); tvScrollNow(y); }); break;
    case "registrar": case "linea": case "aprendizajes": case "recuerdos": case "consolidado":
      wireMapaVidaRecurso(); break;
    default: wireDiarioInicioCarousels(); wireMapaVidaInicioProgress();
  }
}
/* ---- Mapa de tu vida — lado ICP: el curso guiado de 10 lecciones vive en
   LESSON_PROGRAMS.mapaVida (ver renderMapaVidaLeccionesIcp, definido junto a los demás
   programas). La práctica (Registrar/Línea de vida/Aprendizajes/Recuerdos/Consolidado) vive
   en Tareas diarias → Mapa de tu vida (ver renderMapaVidaDiario arriba). ---- */

/* ================= RENDER: TAREAS DIARIAS > MI PROPÓSITO ================= */
/* Experiencias/Crecimiento/Contribución/Consolidado viven aquí (mismo patrón que Valores,
   Creencias, Perdón y Mapa de tu vida) — ICP → Propósito → Recursos solo redirige a este módulo
   (ver purposeRecursosContentHTML). El curso guiado de 16 lecciones sigue viviendo en ICP
   (ver renderProposito) y comparte la misma colección "purpose" sin duplicar nada. */
var PROPOSITO_DIARIO_INICIO_CARDS = [
  {id:"experiencias", label:"Experiencias", icon:"globe", color:"#D3C5F1", img:"dev/Assets/PropositoExperiencias.jpg"},
  {id:"crecimiento", label:"Crecimiento", icon:"activity", color:"#A98BE0", img:"dev/Assets/PropositoCrecimiento.jpg"},
  {id:"ayudar_mundo", label:"Contribución", icon:"heart", color:"#8E6AD6", img:"dev/Assets/PropositoContribucion.jpg"},
  {id:"consolidado", label:"Consolidado", icon:"book", color:"#6A47B8"}
];
function propositoDiarioInicioHTML(){
  var cardsHTML = PROPOSITO_DIARIO_INICIO_CARDS.map(function(c){
    return diarioInicioNavCardHTML(Object.assign({}, c, { navAttr:"data-pd-subtab" }));
  }).join('');
  return diarioInicioCarouselHTML(cardsHTML, "propositoDiario");
}
function propositoDiarioHeadHTML(){
  var view = state.diarioPropositoSubtab;
  var tabs = [{id:"inicio",label:"Inicio"}].concat(PURPOSE_RECURSOS.map(function(r){ return {id:r.id, label:r.label}; }));
  return '<div class="card icp-greeting-card">'+
    '<div class="row between" style="align-items:flex-start;gap:14px;">'+
      '<div><h1 class="icp-greeting-title">Hola, '+esc(profileDisplayName())+'</h1>'+
        '<p class="sub" style="margin:6px 0 0;">Te damos la bienvenida a tu propósito.</p></div>'+
      '<div class="row" style="gap:8px;align-items:center;flex:none;">'+
        '<button type="button" class="icp-head-cta-info icp-comunidad-btn" data-pd-subtab="comunidad" aria-label="Comunidad" title="Comunidad">'+iconSVG('users',14)+'</button>'+
        '<span class="icp-streak-pill">'+iconSVG('flame',14)+'<span>'+tvDaysLabel(diarioStreakDays())+' de racha</span></span>'+
      '</div>'+
    '</div>'+
    '<div class="text-tabs" style="padding:0;margin-top:18px;">'+
      tabs.map(function(t){
        return '<button type="button" class="text-tab'+(view===t.id?' active':'')+'" data-pd-subtab="'+t.id+'">'+esc(t.label)+'</button>';
      }).join('')+
    '</div>'+
  '</div>';
}
function renderPropositoDiarioLegacy(){
  var head = propositoDiarioHeadHTML();
  var view = state.diarioPropositoSubtab;
  function wireNav(){
    wireSubnavDropdowns();
    $all('[data-pd-subtab]').forEach(function(btn){
      btn.addEventListener('click', function(){ state.diarioPropositoSubtab = btn.getAttribute('data-pd-subtab'); renderPropositoDiario(); });
    });
  }
  if(view==="comunidad"){
    $("#main").innerHTML = head + diarioModuleComunidadHTML("proposito");
    wireNav();
    wireDiarioModuleComunidad("proposito","Propósito",renderPropositoDiario);
    return;
  }
  if(view==="inicio"){
    $("#main").innerHTML = head + propositoDiarioInicioHTML();
    wireNav();
    wireDiarioInicioCarousels();
    return;
  }
  var needsConsolidado = (view==="consolidado");
  var loaded = needsConsolidado ? purposeConsolidadoLoaded() : state.purposeLoaded;
  if(!loaded){
    var elapsedPd = state.subscribeStartedAt ? (Date.now()-state.subscribeStartedAt) : 0;
    $("#main").innerHTML = head + loadingOrStuckCard("Propósito", elapsedPd<=10000);
    wireNav();
    var rbPd = $('#retry-db-load'); if(rbPd) rbPd.addEventListener('click', function(){ initDb(); });
    if(elapsedPd<=10000) setTimeout(function(){
      if(state.activeTab==="diario" && state.diarioSubtab==="proposito" && state.diarioPropositoSubtab===view){
        var stillLoaded = needsConsolidado ? purposeConsolidadoLoaded() : state.purposeLoaded;
        if(!stillLoaded) renderPropositoDiario();
      }
    }, 2000);
    return;
  }
  var content = needsConsolidado ? purposeConsolidadoContentHTML() : ('<div class="card">'+purposeCategoryContentHTML(view)+'</div>');
  $("#main").innerHTML = head + content;
  wireNav();
  if(needsConsolidado) wireConsolidadoContent();
  else wirePurposeCategoryContent(view);
}

/* ================= Mis Capacidades ================= */
var CAPACIDADES_CATEGORIAS_DEFAULT = ["Intelectuales y cognitivas","Emocionales","Sociales y relacionales","Liderazgo y dirección","Profesionales y empresariales","Físicas y corporales","Personales y de ejecución","Creativas y expresivas"];
var CAPACIDADES_ESTADO_LABEL = {pendiente:"Pendiente", en_desarrollo:"En desarrollo", conseguida:"Conseguida"};
function capacidadesAllCategorias(){ return state.capacidadesCategorias.length ? state.capacidadesCategorias : CAPACIDADES_CATEGORIAS_DEFAULT; }
function capacidadesNivelDesc(n){
  if(n<=2) return "Nivel inicial"; if(n<=4) return "Nivel básico"; if(n<=6) return "Nivel intermedio";
  if(n<=8) return "Nivel avanzado"; if(n===9) return "Nivel experto"; return "Dominio excepcional";
}
function capacidadesSorted(){ return state.capacidadesItems.slice().sort(function(a,b){ return (a.categoria||"").localeCompare(b.categoria||"")||(a.nombre||"").localeCompare(b.nombre||""); }); }
function capacidadesPersist(id, data){ if(state.db) uColl("capacidadesItems").doc(id).set(stripLocal(data)).catch(function(e){console.error("capacidadesItems write failed",e);}); }
function capacidadesAddItem(obj){
  var id = cid("cap");
  var data = Object.assign({ nombre:"", categoria:capacidadesAllCategorias()[0], descripcion:"", nivel:5, evidencias:"", fortalezas:"", mejorar:"",
    fechaEvaluacion: todayISO(), nivelHistory:[{date:todayISO(), value:obj.nivel||5}], createdAt:nowISO() }, obj, {id:id, _localUpdatedAt:Date.now()});
  state.capacidadesItems.push(data);
  capacidadesPersist(id, data);
  gamAward("registro_capacidad_"+id, gamXpValue("registro_capacidad"), "Nueva capacidad evaluada", "bolt");
  gamChallengesRefresh();
  return data;
}
function capacidadesUpdateItem(id, patch){
  var item = state.capacidadesItems.find(function(x){return x.id===id;});
  if(!item) return;
  if(typeof patch.nivel==="number" && patch.nivel!==item.nivel){
    item.nivelHistory = (item.nivelHistory||[]).concat([{date:todayISO(), value:patch.nivel}]);
  }
  Object.assign(item, patch, {fechaEvaluacion: todayISO()});
  item._localUpdatedAt = Date.now();
  capacidadesPersist(id, item);
}
function capacidadesDeleteItem(id){
  state.capacidadesItems = state.capacidadesItems.filter(function(x){return x.id!==id;});
  if(state.db) uColl("capacidadesItems").doc(id).delete().catch(function(e){console.error(e);});
}
function capacidadesNuevasPersist(id, data){ if(state.db) uColl("capacidadesNuevas").doc(id).set(stripLocal(data)).catch(function(e){console.error("capacidadesNuevas write failed",e);}); }
function capacidadesAddNueva(obj){
  var id = cid("capn");
  var data = Object.assign({ nombre:"", categoria:capacidadesAllCategorias()[0], porQue:"", comoContribuye:"", nivelActual:1, nivelObjetivo:8,
    conocimientos:"", actividades:"", recursos:"", fechaInicio:todayISO(), fechaObjetivo:"", estado:"pendiente",
    plan:{etapas:"", accionesPracticas:"", frecuencia:"", evidenciasProgreso:""}, nivelHistory:[{date:todayISO(), value:obj.nivelActual||1}], createdAt:nowISO() }, obj, {id:id, _localUpdatedAt:Date.now()});
  state.capacidadesNuevas.push(data);
  capacidadesNuevasPersist(id, data);
  return data;
}
function capacidadesUpdateNueva(id, patch){
  var item = state.capacidadesNuevas.find(function(x){return x.id===id;});
  if(!item) return;
  if(typeof patch.nivelActual==="number" && patch.nivelActual!==item.nivelActual){
    item.nivelHistory = (item.nivelHistory||[]).concat([{date:todayISO(), value:patch.nivelActual}]);
  }
  Object.assign(item, patch);
  item._localUpdatedAt = Date.now();
  capacidadesNuevasPersist(id, item);
}
function capacidadesUpdatePlan(id, planPatch){
  var item = state.capacidadesNuevas.find(function(x){return x.id===id;});
  if(!item) return;
  item.plan = Object.assign({}, item.plan, planPatch);
  item._localUpdatedAt = Date.now();
  capacidadesNuevasPersist(id, item);
}
function capacidadesDeleteNueva(id){
  state.capacidadesNuevas = state.capacidadesNuevas.filter(function(x){return x.id!==id;});
  if(state.db) uColl("capacidadesNuevas").doc(id).delete().catch(function(e){console.error(e);});
}
function capacidadesAddCategoria(name){
  name = (name||"").trim(); if(!name) return;
  var list = capacidadesAllCategorias(); if(list.indexOf(name)>=0) return;
  state.capacidadesCategorias = list.concat([name]);
  if(state.db) uDoc("config/capacidadesCategorias").set({list:state.capacidadesCategorias}).catch(function(e){console.error(e);});
}
function capacidadesSaveCategorias(list){
  state.capacidadesCategorias = list;
  if(state.db) uDoc("config/capacidadesCategorias").set({list:list}).catch(function(e){console.error(e);});
}
function capacidadesEditCategoria(i, name){
  var list = capacidadesAllCategorias().slice();
  list[i] = (name||"").trim() || list[i];
  capacidadesSaveCategorias(list);
}
function capacidadesDeleteCategoria(i){
  var list = capacidadesAllCategorias().slice();
  list.splice(i,1);
  capacidadesSaveCategorias(list);
}
/* ---- Visualización ---- */
function capacidadesCategoriaAverages(){
  var out = {};
  capacidadesAllCategorias().forEach(function(cat){
    var items = state.capacidadesItems.filter(function(it){return it.categoria===cat;});
    out[cat] = items.length ? (items.reduce(function(s,it){return s+(it.nivel||0);},0)/items.length) : 0;
  });
  return out;
}
/* ---- Descripción ---- */
function capacidadesDescripcionHTML(){ return tvProgDescripcionHTML(CAPACIDADES_LESSON_CFG); } // Programas v2
/* ---- Lecciones ---- */
var CAPACIDADES_LESSON_MODULES = tvProgModules("potencial") /* Programas v2: pilares del documento (TV_PROGRAMAS.potencial) */;
var CAPACIDADES_LESSONS_FLAT = [];
CAPACIDADES_LESSON_MODULES.forEach(function(m){ m.lecciones.forEach(function(l){ CAPACIDADES_LESSONS_FLAT.push(l); }); });
var CAPACIDADES_CONCEPT_NOTES = {} /* Programas v2: cada concepto trae su explicación completa en la lección */;
var CAPACIDADES_LESSON_CFG = {
  modules: CAPACIDADES_LESSON_MODULES, lessonsFlat: CAPACIDADES_LESSONS_FLAT,
  progressKey:"capacidadesLessonProgress", activeLessonKey:"capacidadesLeccionActiva", modulesOpenKey:"capacidadesModulosAbiertos",
  collection:"capacidadesLessonProgress", title:"Mis Capacidades",
  redesigned:true, conceptoActivoKey:"capacidadesConceptoActivo", conceptNotes: CAPACIDADES_CONCEPT_NOTES
};
// Capacidades usa el programa "Descubrimiento y desarrollo del potencial personal".
tvProgAttach(CAPACIDADES_LESSON_CFG, "potencial", {key:"capacidades", subtabKey:"capacidadesSubtab", bibSecKey:"capacidadesBibSec"});
function capacidadesLeccionesHTML(){
  return lpLeccionesContentHTML(CAPACIDADES_LESSON_CFG);
}
function wireCapacidadesLecciones(){
  wireLessonProgram(CAPACIDADES_LESSON_CFG, function(){ renderCapacidades(); });
}
/* ---- Recursos: nav ---- */
function capacidadesCategoriaSelectHTML(id, selected){
  return '<select id="'+id+'">'+capacidadesAllCategorias().map(function(c){ return '<option'+(c===selected?' selected':'')+'>'+esc(c)+'</option>'; }).join('')+'</select>';
}
/* ---- A/B. Mis capacidades actuales ---- */
function capacidadesItemFormHTML(){
  var editing = state.capacidadesEditingId ? state.capacidadesItems.find(function(x){return x.id===state.capacidadesEditingId;}) : null;
  var it = editing || {nombre:"",categoria:capacidadesAllCategorias()[0],descripcion:"",nivel:5,evidencias:"",fortalezas:"",mejorar:""};
  if(!state.capacidadesFormOpen && !editing) return '<div class="card"><button type="button" class="btn" id="cap-form-open" style="width:100%;text-align:left;color:var(--muted);">'+iconSVG('plus',15)+'<span>Añadir una capacidad</span></button></div>';
  return '<div class="card">'+
    '<h2>'+(editing?'Editar capacidad':'Nueva capacidad')+'</h2>'+
    '<div class="row wrap config-fields">'+
      configFieldHTML('Nombre de la capacidad', '<input type="text" id="cap-nombre" value="'+esc(it.nombre)+'" placeholder="Ej. Comunicación">')+
      configFieldHTML('Categoría', capacidadesCategoriaSelectHTML('cap-categoria', it.categoria))+
    '</div>'+
    '<div class="add-row" style="margin-top:4px;"><input type="text" id="cap-new-categoria" placeholder="…o crea una categoría nueva"><button type="button" class="btn" id="cap-add-categoria">+</button></div>'+
    '<label class="field" style="display:block;margin-top:10px;">Descripción<textarea id="cap-descripcion" style="width:100%;min-height:60px;">'+esc(it.descripcion)+'</textarea></label>'+
    '<div style="margin-top:12px;"><span class="sub" style="display:block;margin-bottom:6px;">Nivel actual — <span id="cap-nivel-label">'+it.nivel+'/10 · '+esc(capacidadesNivelDesc(it.nivel))+'</span></span>'+
      '<input type="range" min="1" max="10" id="cap-nivel" value="'+it.nivel+'" style="width:100%;">'+
    '</div>'+
    '<label class="field" style="display:block;margin-top:10px;">Evidencias (ejemplos reales donde la has demostrado)<textarea id="cap-evidencias" style="width:100%;min-height:50px;">'+esc(it.evidencias)+'</textarea></label>'+
    '<label class="field" style="display:block;margin-top:10px;">Fortalezas relacionadas<input type="text" id="cap-fortalezas" value="'+esc(it.fortalezas)+'"></label>'+
    '<label class="field" style="display:block;margin-top:10px;">Aspectos que necesitas mejorar<input type="text" id="cap-mejorar" value="'+esc(it.mejorar)+'"></label>'+
    '<div class="row" style="gap:10px;margin-top:14px;">'+
      '<button type="button" class="btn primary" id="cap-save">'+iconSVG('check',14)+'<span>'+(editing?'Guardar cambios':'Guardar capacidad')+'</span></button>'+
      '<button type="button" class="btn ghost" id="cap-cancel">Cancelar</button>'+
    '</div>'+
  '</div>';
}
function capacidadesItemCardHTML(it){
  var open = state.capacidadesOpenItemId===it.id;
  var hist = (it.nivelHistory||[]).map(function(e){return e.value;});
  return '<div class="lesson-module">'+
    '<button type="button" class="lesson-module-head" data-cap-item-toggle="'+it.id+'">'+
      iconSVG(open?'chevronDown':'chevronRight',15)+
      '<span class="lesson-module-head-text">'+
        '<span class="lesson-module-title">'+esc(it.nombre||"Sin título")+'</span>'+
        '<span class="lesson-module-count">'+it.nivel+'/10 · '+esc(capacidadesNivelDesc(it.nivel))+'</span>'+
      '</span>'+
    '</button>'+
    (open ? '<div style="padding:0 16px 16px;">'+
      (it.descripcion?'<p class="sub" style="margin:0 0 8px;">'+esc(it.descripcion)+'</p>':'')+
      (it.evidencias?'<p class="sub" style="margin:0 0 8px;"><b>Evidencias:</b> '+esc(it.evidencias)+'</p>':'')+
      (it.fortalezas?'<p class="sub" style="margin:0 0 8px;"><b>Fortalezas:</b> '+esc(it.fortalezas)+'</p>':'')+
      (it.mejorar?'<p class="sub" style="margin:0 0 8px;"><b>A mejorar:</b> '+esc(it.mejorar)+'</p>':'')+
      (hist.length>1 ? sparklineSVG(hist,1,10,'var(--accent)',220,28) : '')+
      '<p class="sub" style="margin:4px 0 8px;font-size:11.5px;">Última evaluación: '+esc(fmtDateLong(it.fechaEvaluacion))+'</p>'+
      '<div class="row" style="gap:8px;"><button type="button" class="btn ghost" data-cap-edit="'+it.id+'">'+iconSVG('edit',13)+'<span>Editar</span></button>'+
        '<button type="button" class="btn ghost danger" data-cap-del="'+it.id+'">'+iconSVG('trash',13)+'<span>Eliminar</span></button></div>'+
    '</div>' : '')+
  '</div>';
}
/* ---- Resumen (radar de categorías + capacidades más/menos desarrolladas) ---- */
function capacidadesResumenHTML(){
  var items = capacidadesSorted();
  var cats = capacidadesCategoriaAverages();
  var catsConDatos = capacidadesAllCategorias().filter(function(c){return cats[c]>0;});
  var top = items.slice().sort(function(a,b){return b.nivel-a.nivel;}).slice(0,5);
  var bottom = items.slice().sort(function(a,b){return a.nivel-b.nivel;}).slice(0,5);
  var enDesarrollo = state.capacidadesNuevas.filter(function(it){return it.estado==="en_desarrollo";});
  var html = '<div class="card"><div class="row wrap" style="gap:18px;">'+
      '<div><div class="mono" style="font-size:22px;font-weight:700;">'+items.length+'</div><div class="sub" style="margin:0;">Capacidades identificadas</div></div>'+
      '<div><div class="mono" style="font-size:22px;font-weight:700;">'+enDesarrollo.length+'</div><div class="sub" style="margin:0;">Nuevas en desarrollo</div></div>'+
    '</div></div>';
  html += '<div class="card"><h2>Nivel promedio por categoría</h2>'+
    (catsConDatos.length ? radarSVG(cats, catsConDatos) : '<p class="sub" style="font-style:italic;">Registra capacidades para ver tu rueda de categorías.</p>')+
  '</div>';
  if(top.length){
    html += '<div class="card"><h2>Capacidades más desarrolladas</h2>'+barsSVG(top.map(function(it){return it.nivel;}),10,'var(--accent)')+
      '<div class="row wrap" style="gap:8px;margin-top:8px;">'+top.map(function(it){return '<span class="pill">'+esc(it.nombre)+' · '+it.nivel+'/10</span>';}).join('')+'</div></div>';
    html += '<div class="card"><h2>Capacidades que necesitan mejorar</h2>'+barsSVG(bottom.map(function(it){return it.nivel;}),10,'var(--gold)')+
      '<div class="row wrap" style="gap:8px;margin-top:8px;">'+bottom.map(function(it){return '<span class="pill">'+esc(it.nombre)+' · '+it.nivel+'/10</span>';}).join('')+'</div></div>';
  }
  return html;
}
function capacidadesActualesHTML(){
  var items = capacidadesSorted();
  var html = items.length ? capacidadesResumenHTML() : '';
  html += capacidadesItemFormHTML();
  if(!items.length){ html += '<div class="card community-empty-cta">'+iconSVG('bolt',30)+'<p class="sub" style="margin-top:8px;">Todavía no registras capacidades.</p></div>'; return html; }
  var byCat = {}, order = [];
  items.forEach(function(it){ var c=it.categoria||"Sin categoría"; if(!byCat[c]){byCat[c]=[];order.push(c);} byCat[c].push(it); });
  order.forEach(function(cat){
    html += '<h3 class="belief-cell-label" style="margin:18px 2px 8px;">'+esc(cat)+'</h3>';
    html += '<div class="card" style="padding:8px 0;">' + byCat[cat].map(capacidadesItemCardHTML).join('') + '</div>';
  });
  return html;
}
/* ---- C/D. Nuevas capacidades + plan de desarrollo ---- */
function capacidadesNuevaFormHTML(){
  var editing = state.capacidadesNuevaEditingId ? state.capacidadesNuevas.find(function(x){return x.id===state.capacidadesNuevaEditingId;}) : null;
  var it = editing || {nombre:"",categoria:capacidadesAllCategorias()[0],porQue:"",comoContribuye:"",nivelActual:1,nivelObjetivo:8,conocimientos:"",actividades:"",recursos:"",fechaInicio:todayISO(),fechaObjetivo:""};
  if(!state.capacidadesNuevaFormOpen && !editing) return '<div class="card"><button type="button" class="btn" id="capn-form-open" style="width:100%;text-align:left;color:var(--muted);">'+iconSVG('plus',15)+'<span>Añadir una nueva capacidad a desarrollar</span></button></div>';
  return '<div class="card">'+
    '<h2>'+(editing?'Editar nueva capacidad':'Nueva capacidad a desarrollar')+'</h2>'+
    '<div class="row wrap config-fields">'+
      configFieldHTML('Nombre de la capacidad', '<input type="text" id="capn-nombre" value="'+esc(it.nombre)+'" placeholder="Ej. Hablar en público">')+
      configFieldHTML('Categoría', capacidadesCategoriaSelectHTML('capn-categoria', it.categoria))+
    '</div>'+
    '<label class="field" style="display:block;margin-top:10px;">¿Por qué quiero desarrollarla?<textarea id="capn-porque" style="width:100%;min-height:50px;">'+esc(it.porQue)+'</textarea></label>'+
    '<label class="field" style="display:block;margin-top:10px;">¿Cómo contribuirá a mi propósito de vida?<textarea id="capn-contribuye" style="width:100%;min-height:50px;">'+esc(it.comoContribuye)+'</textarea></label>'+
    '<div class="row wrap" style="gap:16px;margin-top:10px;">'+
      '<div style="flex:1;min-width:160px;"><span class="sub" style="display:block;margin-bottom:6px;">Nivel actual — <span id="capn-actual-label">'+it.nivelActual+'/10</span></span><input type="range" min="1" max="10" id="capn-actual" value="'+it.nivelActual+'" style="width:100%;"></div>'+
      '<div style="flex:1;min-width:160px;"><span class="sub" style="display:block;margin-bottom:6px;">Nivel objetivo — <span id="capn-objetivo-label">'+it.nivelObjetivo+'/10</span></span><input type="range" min="1" max="10" id="capn-objetivo" value="'+it.nivelObjetivo+'" style="width:100%;"></div>'+
    '</div>'+
    '<label class="field" style="display:block;margin-top:10px;">Conocimientos que necesito adquirir<textarea id="capn-conocimientos" style="width:100%;min-height:50px;">'+esc(it.conocimientos)+'</textarea></label>'+
    '<label class="field" style="display:block;margin-top:10px;">Actividades y ejercicios<textarea id="capn-actividades" style="width:100%;min-height:50px;">'+esc(it.actividades)+'</textarea></label>'+
    '<label class="field" style="display:block;margin-top:10px;">Recursos de aprendizaje (libros, cursos, vídeos, mentores…)<textarea id="capn-recursos" style="width:100%;min-height:50px;">'+esc(it.recursos)+'</textarea></label>'+
    '<div class="row wrap config-fields" style="margin-top:4px;">'+
      configFieldHTML('Fecha de inicio', '<input type="date" id="capn-fecha-inicio" value="'+esc(it.fechaInicio)+'">')+
      configFieldHTML('Fecha objetivo', '<input type="date" id="capn-fecha-objetivo" value="'+esc(it.fechaObjetivo)+'">')+
    '</div>'+
    '<div class="row" style="gap:10px;margin-top:14px;">'+
      '<button type="button" class="btn primary" id="capn-save">'+iconSVG('check',14)+'<span>'+(editing?'Guardar cambios':'Guardar')+'</span></button>'+
      '<button type="button" class="btn ghost" id="capn-cancel">Cancelar</button>'+
    '</div>'+
  '</div>';
}
function capacidadesNuevaCardHTML(it){
  var open = state.capacidadesOpenNuevaId===it.id;
  return '<div class="lesson-module">'+
    '<button type="button" class="lesson-module-head" data-capn-toggle="'+it.id+'">'+
      iconSVG(open?'chevronDown':'chevronRight',15)+
      '<span class="lesson-module-head-text">'+
        '<span class="lesson-module-title">'+esc(it.nombre||"Sin título")+'</span>'+
        '<span class="lesson-module-count">'+it.nivelActual+' → '+it.nivelObjetivo+'/10 · '+esc(it.categoria||"")+'</span>'+
      '</span>'+
    '</button>'+
    (open ? '<div style="padding:0 16px 16px;">'+
      (it.porQue?'<p class="sub" style="margin:0 0 8px;"><b>Por qué:</b> '+esc(it.porQue)+'</p>':'')+
      '<div class="row" style="gap:8px;"><button type="button" class="btn ghost" data-capn-edit="'+it.id+'">'+iconSVG('edit',13)+'<span>Editar</span></button>'+
        '<button type="button" class="btn" data-capn-plan="'+it.id+'">'+iconSVG('flag',13)+'<span>Ver plan de desarrollo</span></button>'+
        '<button type="button" class="btn ghost danger" data-capn-del="'+it.id+'">'+iconSVG('trash',13)+'<span>Eliminar</span></button></div>'+
    '</div>' : '')+
  '</div>';
}
function capacidadesNuevasHTML(){
  var html = capacidadesNuevaFormHTML();
  var groups = {pendiente:[], en_desarrollo:[], conseguida:[]};
  state.capacidadesNuevas.forEach(function(it){ (groups[it.estado]||groups.pendiente).push(it); });
  if(!state.capacidadesNuevas.length){ html += '<div class="card community-empty-cta">'+iconSVG('plus',28)+'<p class="sub" style="margin-top:8px;">Todavía no registras capacidades que quieras desarrollar.</p></div>'; return html; }
  ["en_desarrollo","pendiente","conseguida"].forEach(function(estado){
    if(!groups[estado].length) return;
    html += '<h3 class="belief-cell-label" style="margin:18px 2px 8px;">'+esc(CAPACIDADES_ESTADO_LABEL[estado])+'</h3>';
    html += '<div class="card" style="padding:8px 0;">' + groups[estado].map(capacidadesNuevaCardHTML).join('') + '</div>';
  });
  return html;
}
/* ---- Plan de desarrollo ---- */
function capacidadesPlanBackBtnHTML(){
  return '<button type="button" class="btn ghost" id="capn-plan-back" style="margin-bottom:4px;">'+iconSVG('chevronLeft',14)+'<span>Volver a nuevas capacidades</span></button>';
}
function capacidadesPlanHTML(){
  var nuevas = state.capacidadesNuevas;
  if(!nuevas.length) return capacidadesPlanBackBtnHTML()+'<div class="card community-empty-cta">'+iconSVG('flag',28)+'<p class="sub" style="margin-top:8px;">Primero añade una capacidad en "Nuevas capacidades".</p></div>';
  var activeId = nuevas.some(function(x){return x.id===state.capacidadesPlanActivoId;}) ? state.capacidadesPlanActivoId : nuevas[0].id;
  var it = nuevas.find(function(x){return x.id===activeId;});
  var hist = (it.nivelHistory||[]).map(function(e){return e.value;});
  var html = capacidadesPlanBackBtnHTML();
  html += '<div class="card"><h2>Plan de desarrollo</h2>'+
    '<select id="capn-plan-select" style="margin-top:8px;width:100%;">'+nuevas.map(function(n){ return '<option value="'+n.id+'" '+(n.id===activeId?'selected':'')+'>'+esc(n.nombre||"Sin título")+'</option>'; }).join('')+'</select>'+
  '</div>';
  html += '<div class="card"><div class="row between" style="align-items:flex-start;"><h2 style="margin:0;">'+esc(it.nombre)+'</h2>'+
    '<select id="capn-plan-estado" style="flex:none;">'+Object.keys(CAPACIDADES_ESTADO_LABEL).map(function(k){ return '<option value="'+k+'" '+(k===it.estado?'selected':'')+'>'+CAPACIDADES_ESTADO_LABEL[k]+'</option>'; }).join('')+'</select>'+
  '</div>'+
    '<div class="row wrap" style="gap:16px;margin-top:10px;"><span class="sub" style="margin:0;">Nivel actual: <b>'+it.nivelActual+'/10</b></span><span class="sub" style="margin:0;">Objetivo: <b>'+it.nivelObjetivo+'/10</b></span></div>'+
    (hist.length>1 ? sparklineSVG(hist,1,10,'var(--accent)',260,32) : '')+
    '<div class="row" style="gap:10px;align-items:center;margin-top:10px;"><input type="range" min="1" max="10" id="capn-plan-nivel" value="'+it.nivelActual+'" style="flex:1;"><span class="v mono" id="capn-plan-nivel-out" style="width:26px;text-align:right;">'+it.nivelActual+'</span>'+
      '<button type="button" class="btn ghost" id="capn-plan-registrar">Registrar avance</button></div>'+
  '</div>';
  html += '<div class="card"><h2>Etapas del proceso</h2><textarea id="capn-plan-etapas" style="width:100%;min-height:60px;">'+esc(it.plan.etapas)+'</textarea></div>';
  html += '<div class="card"><h2>Acciones prácticas</h2><textarea id="capn-plan-acciones" style="width:100%;min-height:60px;">'+esc(it.plan.accionesPracticas)+'</textarea></div>';
  html += '<div class="card"><h2>Frecuencia de práctica</h2><input type="text" id="capn-plan-frecuencia" value="'+esc(it.plan.frecuencia)+'" placeholder="Ej. 3 veces por semana" style="width:100%;border:1px solid var(--border);border-radius:var(--radius-sm);padding:9px 10px;"></div>';
  html += '<div class="card"><h2>Evidencias de progreso</h2><textarea id="capn-plan-evidencias" style="width:100%;min-height:60px;">'+esc(it.plan.evidenciasProgreso)+'</textarea></div>';
  return html;
}
/* ---- Categorías ---- */
function capacidadesCategoriasHTML(){
  var cats = capacidadesAllCategorias();
  var html = '<div class="card"><h2>Categorías</h2><p class="sub" style="margin:4px 0 12px;">Las mismas categorías que ves en el desplegable al registrar una capacidad. Edítalas, elimínalas o agrega nuevas.</p>'+
    '<div class="stack" id="cap-cat-manage-list">'+
    cats.map(function(c,i){
      return '<div class="row" style="gap:8px;"><input type="text" data-capcat-edit="'+i+'" value="'+esc(c)+'" style="flex:1;"><button class="btn ghost danger" data-capcat-del="'+i+'">'+iconSVG('close',13)+'</button></div>';
    }).join('')+
    '</div><div class="add-row" style="margin-top:10px;"><input type="text" id="cap-cat-new" placeholder="Nueva categoría"><button class="btn" id="cap-cat-add">+</button></div>'+
  '</div>';
  return html;
}
/* ---- Consolidado ---- */
function capacidadesConsolidadoHTML(){
  var items = capacidadesSorted();
  var byCat = {}, order = [];
  items.forEach(function(it){ var c=it.categoria||"Sin categoría"; if(!byCat[c]){byCat[c]=[];order.push(c);} byCat[c].push(it); });
  var top = items.slice().sort(function(a,b){return b.nivel-a.nivel;}).slice(0,5);
  var html = '<div class="card no-print"><p class="sub" style="margin:0 0 10px;">Este documento se actualiza automáticamente con tu Inventario de Capacidades.</p>'+
    '<button type="button" class="btn primary" id="cap-consolidado-print" style="width:100%;">'+iconSVG('download',14)+'<span>Imprimir / Guardar como PDF</span></button>'+
  '</div>';
  html += '<div class="card consolidado-doc" id="cap-consolidado-print-area">'+
    '<div class="consolidado-doc-head">'+
      '<div class="belief-cell-label" style="margin-bottom:6px;">Mi perfil de capacidades</div>'+
      '<h2 style="margin:0 0 10px;">Mis Capacidades</h2>'+
      '<p class="sub" style="margin:0;">'+items.length+' capacidad'+(items.length===1?'':'es')+' identificada'+(items.length===1?'':'s')+', de '+order.length+' categoría'+(order.length===1?'':'s')+'.</p>'+
    '</div>';
  if(!items.length){
    html += '<p class="sub" style="font-style:italic;">Todavía no has registrado capacidades. Pendiente de completar.</p>';
  } else {
    order.forEach(function(cat, i){
      html += '<div class="consolidado-chapter"><div class="consolidado-chapter-num">Categoría '+(i+1)+'</div><h3>'+esc(cat)+'</h3>'+
        byCat[cat].map(function(it){ return '<div style="margin-bottom:8px;"><b>'+esc(it.nombre)+'</b> — '+it.nivel+'/10 ('+esc(capacidadesNivelDesc(it.nivel))+')</div>'; }).join('')+
      '</div>';
    });
    html += '<div class="consolidado-chapter"><div class="consolidado-chapter-num">Fortalezas</div><h3>Principales fortalezas</h3>'+
      top.map(function(it){return '<p class="sub" style="margin:0 0 4px;">'+esc(it.nombre)+' — '+it.nivel+'/10</p>';}).join('')+
    '</div>';
  }
  if(state.capacidadesNuevas.length){
    html += '<div class="consolidado-chapter"><div class="consolidado-chapter-num">Objetivos</div><h3>Capacidades que quiero desarrollar</h3>'+
      state.capacidadesNuevas.map(function(it){
        return '<div style="margin-bottom:10px;"><b>'+esc(it.nombre)+'</b> ('+it.nivelActual+' → '+it.nivelObjetivo+'/10, '+esc(CAPACIDADES_ESTADO_LABEL[it.estado])+')'+
          (it.plan.etapas?'<p class="sub" style="margin:2px 0 0;">'+esc(it.plan.etapas)+'</p>':'')+'</div>';
      }).join('')+
    '</div>';
  }
  html += '</div>';
  return html;
}
/* El contenido de cada pestaña de Capacidades (actuales/nuevas/plan/categorías/consolidado) se
   reutiliza tal cual desde dos sitios: Tareas diarias (renderCapacidadesDiario) e ICP → Capacidades
   → Recursos (renderCapacidades). Por eso este refresco, y capacidadesModuleView/SetModuleView más
   abajo, miran state.activeTab para saber a cuál de los dos hay que volver a renderizar. */
function capacidadesRefresh(){ if(state.activeTab==="icp") renderCapacidades(); else renderCapacidadesDiario(); }
function wireCapacidadesItemForm(){
  var openBtn = $('#cap-form-open'); if(openBtn) openBtn.addEventListener('click', function(){ state.capacidadesFormOpen=true; capacidadesRefresh(); });
  var nivelInp = $('#cap-nivel'), nivelLabel = $('#cap-nivel-label');
  if(nivelInp && nivelLabel) nivelInp.addEventListener('input', function(){ nivelLabel.textContent = nivelInp.value+"/10 · "+capacidadesNivelDesc(parseInt(nivelInp.value,10)); });
  var addCatBtn = $('#cap-add-categoria');
  if(addCatBtn) addCatBtn.addEventListener('click', function(){
    var inp = $('#cap-new-categoria'); if(!inp || !inp.value.trim()) return;
    capacidadesAddCategoria(inp.value); inp.value=""; capacidadesRefresh();
  });
  var saveBtn = $('#cap-save');
  if(saveBtn) saveBtn.addEventListener('click', function(){
    var nombre = ($('#cap-nombre').value||"").trim(); if(!nombre) return;
    var patch = { nombre:nombre, categoria:$('#cap-categoria').value, descripcion:($('#cap-descripcion').value||"").trim(),
      nivel: parseInt($('#cap-nivel').value,10)||5, evidencias:($('#cap-evidencias').value||"").trim(),
      fortalezas:($('#cap-fortalezas').value||"").trim(), mejorar:($('#cap-mejorar').value||"").trim() };
    if(state.capacidadesEditingId) capacidadesUpdateItem(state.capacidadesEditingId, patch);
    else capacidadesAddItem(patch);
    state.capacidadesEditingId=null; state.capacidadesFormOpen=false;
    capacidadesRefresh();
  });
  var cancelBtn = $('#cap-cancel');
  if(cancelBtn) cancelBtn.addEventListener('click', function(){ state.capacidadesEditingId=null; state.capacidadesFormOpen=false; capacidadesRefresh(); });
}
function wireCapacidadesActuales(){
  wireCapacidadesItemForm();
  $all('[data-cap-item-toggle]').forEach(function(btn){
    btn.addEventListener('click', function(){ var id=btn.getAttribute('data-cap-item-toggle'); state.capacidadesOpenItemId = state.capacidadesOpenItemId===id?null:id; capacidadesRefresh(); });
  });
  $all('[data-cap-edit]').forEach(function(btn){
    btn.addEventListener('click', function(){ state.capacidadesEditingId=btn.getAttribute('data-cap-edit'); state.capacidadesFormOpen=true; capacidadesRefresh(); });
  });
  $all('[data-cap-del]').forEach(function(btn){
    btn.addEventListener('click', function(){ armDangerButton(btn,"¿Eliminar? Toca de nuevo", function(){ capacidadesDeleteItem(btn.getAttribute('data-cap-del')); capacidadesRefresh(); }); });
  });
}
function wireCapacidadesNuevaForm(){
  var openBtn = $('#capn-form-open'); if(openBtn) openBtn.addEventListener('click', function(){ state.capacidadesNuevaFormOpen=true; capacidadesRefresh(); });
  [['#capn-actual','#capn-actual-label',''],['#capn-objetivo','#capn-objetivo-label','']].forEach(function(pair){
    var inp=$(pair[0]), lab=$(pair[1]); if(inp&&lab) inp.addEventListener('input', function(){ lab.textContent = inp.value+"/10"; });
  });
  var saveBtn = $('#capn-save');
  if(saveBtn) saveBtn.addEventListener('click', function(){
    var nombre = ($('#capn-nombre').value||"").trim(); if(!nombre) return;
    var patch = { nombre:nombre, categoria:$('#capn-categoria').value, porQue:($('#capn-porque').value||"").trim(), comoContribuye:($('#capn-contribuye').value||"").trim(),
      nivelActual: parseInt($('#capn-actual').value,10)||1, nivelObjetivo: parseInt($('#capn-objetivo').value,10)||8,
      conocimientos:($('#capn-conocimientos').value||"").trim(), actividades:($('#capn-actividades').value||"").trim(), recursos:($('#capn-recursos').value||"").trim(),
      fechaInicio: $('#capn-fecha-inicio').value||todayISO(), fechaObjetivo: $('#capn-fecha-objetivo').value||"" };
    if(state.capacidadesNuevaEditingId) capacidadesUpdateNueva(state.capacidadesNuevaEditingId, patch);
    else capacidadesAddNueva(patch);
    state.capacidadesNuevaEditingId=null; state.capacidadesNuevaFormOpen=false;
    capacidadesRefresh();
  });
  var cancelBtn = $('#capn-cancel');
  if(cancelBtn) cancelBtn.addEventListener('click', function(){ state.capacidadesNuevaEditingId=null; state.capacidadesNuevaFormOpen=false; capacidadesRefresh(); });
}
function wireCapacidadesNuevas(){
  wireCapacidadesNuevaForm();
  $all('[data-capn-toggle]').forEach(function(btn){
    btn.addEventListener('click', function(){ var id=btn.getAttribute('data-capn-toggle'); state.capacidadesOpenNuevaId = state.capacidadesOpenNuevaId===id?null:id; capacidadesRefresh(); });
  });
  $all('[data-capn-edit]').forEach(function(btn){
    btn.addEventListener('click', function(){ state.capacidadesNuevaEditingId=btn.getAttribute('data-capn-edit'); state.capacidadesNuevaFormOpen=true; capacidadesRefresh(); });
  });
  $all('[data-capn-plan]').forEach(function(btn){
    btn.addEventListener('click', function(){ state.capacidadesPlanActivoId=btn.getAttribute('data-capn-plan'); capacidadesSetModuleView("plan"); capacidadesRefresh(); });
  });
  $all('[data-capn-del]').forEach(function(btn){
    btn.addEventListener('click', function(){ armDangerButton(btn,"¿Eliminar? Toca de nuevo", function(){ capacidadesDeleteNueva(btn.getAttribute('data-capn-del')); capacidadesRefresh(); }); });
  });
}
function wireCapacidadesPlan(){
  var backBtn = $('#capn-plan-back');
  if(backBtn) backBtn.addEventListener('click', function(){ capacidadesSetModuleView("nuevas"); capacidadesRefresh(); });
  var sel = $('#capn-plan-select');
  if(sel) sel.addEventListener('change', function(){ state.capacidadesPlanActivoId = sel.value; capacidadesRefresh(); });
  var estadoSel = $('#capn-plan-estado');
  if(estadoSel) estadoSel.addEventListener('change', function(){ capacidadesUpdateNueva(state.capacidadesPlanActivoId, {estado:estadoSel.value}); capacidadesRefresh(); });
  var nivelInp = $('#capn-plan-nivel'), nivelOut = $('#capn-plan-nivel-out');
  if(nivelInp && nivelOut) nivelInp.addEventListener('input', function(){ nivelOut.textContent = nivelInp.value; });
  var registrarBtn = $('#capn-plan-registrar');
  if(registrarBtn) registrarBtn.addEventListener('click', function(){
    capacidadesUpdateNueva(state.capacidadesPlanActivoId, {nivelActual: parseInt($('#capn-plan-nivel').value,10)});
    capacidadesRefresh();
  });
  [['#capn-plan-etapas','etapas'],['#capn-plan-acciones','accionesPracticas'],['#capn-plan-frecuencia','frecuencia'],['#capn-plan-evidencias','evidenciasProgreso']].forEach(function(pair){
    var inp = $(pair[0]);
    if(inp) inp.addEventListener('input', debounce(function(){
      var patch = {}; patch[pair[1]] = inp.value;
      capacidadesUpdatePlan(state.capacidadesPlanActivoId, patch);
    }, 600));
  });
}
function wireCapacidadesViewContent(view){
  switch(view){
    case "nuevas": wireCapacidadesNuevas(); break;
    case "plan": wireCapacidadesPlan(); break;
    case "categorias":
      $all('[data-capcat-edit]').forEach(function(inp){
        inp.addEventListener('change', function(){
          capacidadesEditCategoria(parseInt(inp.getAttribute('data-capcat-edit'),10), inp.value);
          capacidadesRefresh();
        });
      });
      $all('[data-capcat-del]').forEach(function(btn){
        btn.addEventListener('click', function(){
          armDangerButton(btn, "¿Eliminar? Toca de nuevo", function(){
            capacidadesDeleteCategoria(parseInt(btn.getAttribute('data-capcat-del'),10));
            capacidadesRefresh();
          });
        });
      });
      var capCatAddBtn = $('#cap-cat-add');
      if(capCatAddBtn) capCatAddBtn.addEventListener('click', function(){
        var inp = $('#cap-cat-new'); if(!inp || !inp.value.trim()) return;
        capacidadesAddCategoria(inp.value); inp.value=""; capacidadesRefresh();
      });
      var capCatNewInp = $('#cap-cat-new');
      if(capCatNewInp) capCatNewInp.addEventListener('keydown', function(e){ if(e.key==="Enter") $('#cap-cat-add').click(); });
      break;
    case "consolidado":
      var pBtn = $('#cap-consolidado-print'); if(pBtn) pBtn.addEventListener('click', function(){ window.print(); });
      break;
    default: wireCapacidadesActuales();
  }
}
