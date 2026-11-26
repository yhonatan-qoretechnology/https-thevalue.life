/* ---- Muro principal ---- */
function communityMuroHTML(){
  var html = "";
  if(state.me.id) html += communityComposerHTML();
  html += '<div class="community-order-row">'+COMMUNITY_FEED_ORDERS.map(function(o){
    return '<button type="button" class="community-order-btn'+(o.id===state.communityFeedOrder?' active':'')+'" data-feed-order="'+o.id+'">'+esc(o.label)+'</button>';
  }).join('')+'</div>';
  var feed = communityOrderedFeed();
  if(!feed.length){
    html += '<div class="card community-empty-cta">'+iconSVG('sparkles',30)+'<p class="sub" style="margin-top:8px;">Todavía no hay publicaciones aquí. Sé la primera persona en compartir algo.</p></div>';
  } else {
    feed.forEach(function(p){ html += communityPostCardHTML(p); });
  }
  return html;
}
function communityComposerHTML(){
  var pending = state.communitySharePending;
  var open = state.communityComposerOpen;
  if(!open){
    return '<div class="card"><button type="button" class="btn" id="community-open-composer" style="width:100%;text-align:left;color:var(--muted);">'+iconSVG('edit',15)+'<span>¿Qué quieres compartir con la comunidad hoy?</span></button></div>';
  }
  var text = pending ? pending.text : "";
  var cat = pending ? pending.category : COMMUNITY_POST_CATEGORIES[0];
  var sourceChip = pending ? ('<div><span class="post-source-chip">'+iconSVG(communityShareIconFor(pending.sourceModule),13)+'<span>Desde '+esc(pending.sourceLabel)+'</span></span></div>') : "";
  var quickPromptsHTML = (!text && !pending) ? ('<div class="community-order-row" style="margin:0 0 2px;">'+COMMUNITY_QUICK_PROMPTS.map(function(q){
    return '<button type="button" class="community-order-btn" data-quick-prompt="'+esc(q)+'">'+esc(q)+'</button>';
  }).join('')+'</div>') : "";
  var html = '<div class="card"><div class="community-composer">'+sourceChip+
    quickPromptsHTML+
    '<textarea id="community-post-text" placeholder="Comparte una reflexión, un avance, un logro o pide apoyo…">'+esc(text)+'</textarea>'+
    '<div id="cm-media-box">'+communityComposerMediaHTML()+'</div>'+
    '<div class="community-composer-foot">'+
      '<select id="community-post-cat" class="community-cat-select">'+COMMUNITY_POST_CATEGORIES.map(function(c){ return '<option'+(c===cat?' selected':'')+'>'+esc(c)+'</option>'; }).join('')+'</select>'+
      '<label class="btn ghost cm-media-btn">'+iconSVG('image',15)+'<span>Foto o vídeo</span><input type="file" id="community-media-input" accept="image/jpeg,image/png,image/webp,image/gif,video/mp4,video/webm,video/quicktime" multiple hidden></label>'+
      '<span class="row" style="gap:8px;margin-left:auto;">'+
        '<button type="button" class="btn ghost" id="community-share-progress">'+iconSVG('trophy',14)+'<span>Compartir mi progreso</span></button>'+
        '<button type="button" class="btn primary" id="community-publish">'+iconSVG('send',14)+'<span>Publicar</span></button>'+
      '</span>'+
    '</div>'+
    (state.communityShareOpen ? communityShareSourcesHTML() : "")+
  '</div></div>';
  return html;
}
function communityShareSourcesHTML(){
  return '<div class="share-source-grid" style="margin-top:4px;">'+COMMUNITY_SHARE_SOURCES.map(function(s){
    return '<button type="button" class="share-source-btn" data-share-source="'+s.id+'">'+iconSVG(s.icon,16)+'<span>'+esc(s.label)+'</span></button>';
  }).join('')+'</div>'+
  (state.communityShareEmptyNote ? '<p class="sub" style="margin:8px 0 0;color:var(--danger);">'+esc(state.communityShareEmptyNote)+'</p>' : '');
}
function wireCommunityMuro(){
  var openBtn = $('#community-open-composer');
  if(openBtn) openBtn.addEventListener('click', function(){ state.communityComposerOpen = true; renderComunidad(); setTimeout(function(){ var ta=$('#community-post-text'); if(ta) ta.focus(); },30); });
  var shareBtn = $('#community-share-progress');
  if(shareBtn) shareBtn.addEventListener('click', function(){ state.communityShareOpen = !state.communityShareOpen; state.communityShareEmptyNote = null; renderComunidad(); });
  $all('[data-share-source]').forEach(function(btn){
    btn.addEventListener('click', function(){
      var sourceId = btn.getAttribute('data-share-source');
      var suggestion = communityShareSuggestionFor(sourceId);
      if(!suggestion){ state.communityShareEmptyNote = "Todavía no tienes datos registrados en ese módulo para compartir."; renderComunidad(); return; }
      state.communitySharePending = suggestion;
      state.communityShareOpen = false;
      state.communityShareEmptyNote = null;
      renderComunidad();
    });
  });
  var postTextEl = $('#community-post-text');
  if(postTextEl) postTextEl.addEventListener('input', function(){ if(state.communitySharePending) state.communitySharePending.text = postTextEl.value; });
  var pubBtn = $('#community-publish');
  var mediaIn = $('#community-media-input');
  if(mediaIn) mediaIn.addEventListener('change', function(){ communityMediaAdd(mediaIn.files); mediaIn.value = ""; });
  communityComposerRefresh.bound = true;
  if($('#cm-media-box')) communityComposerRefresh();
  if(pubBtn) pubBtn.addEventListener('click', function(){
    var ta = $('#community-post-text');
    var text = (ta.value||"").trim();
    if(communityMediaBusy()) return;
    var media = (state.communityMedia||[]).filter(function(m){ return m.url; }).map(function(m){ return {kind:m.kind, url:m.url}; });
    if(!text && !media.length) return;
    var cat = $('#community-post-cat').value;
    var pending = state.communitySharePending;
    communityCreatePost({ text:text, category:cat, media:media, sourceModule: pending?pending.sourceModule:null, sourceLabel: pending?pending.sourceLabel:null });
    (state.communityMedia||[]).forEach(function(m){ try{ URL.revokeObjectURL(m.preview); }catch(e){} });
    state.communityMedia = [];
    state.communitySharePending = null; state.communityComposerOpen = false; state.communityShareOpen = false;
    renderComunidad();
  });
  $all('[data-feed-order]').forEach(function(btn){
    btn.addEventListener('click', function(){ state.communityFeedOrder = btn.getAttribute('data-feed-order'); renderComunidad(); });
  });
  $all('[data-quick-prompt]').forEach(function(btn){
    btn.addEventListener('click', function(){
      var ta = $('#community-post-text'); if(!ta) return;
      ta.value = btn.getAttribute('data-quick-prompt')+" ";
      if(state.communitySharePending) state.communitySharePending.text = ta.value;
      ta.focus(); ta.setSelectionRange(ta.value.length, ta.value.length);
    });
  });
  wireCommunityPostCards();
}

/* ---- Comunidad › Muro: fotos y vídeos ----
   Hasta 4 fotos o 1 vídeo por publicación. Las fotos se reducen en el navegador (lado largo
   1600 px) antes de subirlas; todo se sube por partes de 1 MB (community/upload/*). */
var TV_MEDIA_MAX_IMG = 4;
function tvMediaUrl(u){ return /^(https?:|data:|blob:|\/)/.test(u||"") ? u : "../"+u; }
function tvMediaShrink(file){
  return new Promise(function(resolve){
    if(!/^image\/(jpeg|png|webp)$/.test(file.type)) return resolve(file);
    var url = URL.createObjectURL(file), img = new Image();
    img.onload = function(){
      var max = 1600, w = img.naturalWidth, h = img.naturalHeight, k = Math.min(1, max/Math.max(w, h));
      if(k>=1 && file.size<1200000){ URL.revokeObjectURL(url); return resolve(file); }
      var c = document.createElement('canvas'); c.width = Math.round(w*k); c.height = Math.round(h*k);
      c.getContext('2d').drawImage(img, 0, 0, c.width, c.height); URL.revokeObjectURL(url);
      c.toBlob(function(b){ resolve(b ? new File([b], "foto.jpg", {type:"image/jpeg"}) : file); }, "image/jpeg", 0.85);
    };
    img.onerror = function(){ URL.revokeObjectURL(url); resolve(file); };
    img.src = url;
  });
}
function tvMediaUpload(file, onProgress){
  var type = file.type === "video/x-m4v" ? "video/mp4" : file.type;
  return tvApiFetch("community/upload/start", {body:{type:type, size:file.size}}).then(function(st){
    var size = st.chunk || 1048576, n = Math.max(1, Math.ceil(file.size/size));
    function send(i){
      if(i>=n) return tvApiFetch("community/upload/finish", {body:{id:st.id}, timeout:120000});
      return tvApiFetch("community/upload/chunk&id="+st.id+"&i="+i, {raw:file.slice(i*size, Math.min(file.size, (i+1)*size)), timeout:120000}).then(function(){
        if(onProgress) onProgress((i+1)/n); return send(i+1);
      });
    }
    return send(0);
  });
}
function communityComposerMediaHTML(){
  var M = state.communityMedia || [];
  if(!M.length) return '';
  return '<div class="cm-media">'+M.map(function(m, i){
    var prev = m.kind==="video" ? '<video src="'+esc(m.preview)+'" muted playsinline preload="metadata"></video><span class="cm-media-play">'+iconSVG('play',18)+'</span>' : '<img src="'+esc(m.preview)+'" alt="">';
    return '<div class="cm-media-it'+(m.err?' is-err':'')+'">'+prev+
      (m.url || m.err ? '' : '<span class="cm-media-prog"><i style="width:'+Math.round((m.p||0)*100)+'%"></i></span>')+
      (m.err ? '<span class="cm-media-errt">'+esc(m.err)+'</span>' : '')+
      '<button type="button" class="cm-media-x" data-cm-media-del="'+i+'" aria-label="Quitar">'+iconSVG('close',13)+'</button></div>';
  }).join('')+'</div>';
}
function communityMediaBusy(){ return (state.communityMedia||[]).some(function(m){ return !m.url && !m.err; }); }
function communityMediaAdd(files){
  var M = state.communityMedia = state.communityMedia || [];
  if(typeof TV_API==="undefined" || !TV_API.active){ if(typeof tvToast==="function") tvToast("Para subir fotos y vídeos, la app tiene que estar conectada al servidor."); return; }
  var hasVideo = M.some(function(m){ return m.kind==="video" && !m.err; });
  Array.prototype.slice.call(files||[]).forEach(function(f){
    var kind = /^video\//.test(f.type) ? "video" : (/^image\//.test(f.type) ? "image" : null);
    if(!kind) return;
    var ok = M.filter(function(m){ return !m.err; });
    if(kind==="video" && (ok.length || hasVideo)){ if(typeof tvToast==="function") tvToast("Un vídeo va solo en su publicación."); return; }
    if(kind==="image" && (hasVideo || ok.length>=TV_MEDIA_MAX_IMG)){ if(typeof tvToast==="function") tvToast(hasVideo ? "Un vídeo va solo en su publicación." : "Puedes añadir hasta "+TV_MEDIA_MAX_IMG+" fotos."); return; }
    if(kind==="video") hasVideo = true;
    var it = {kind:kind, preview:URL.createObjectURL(f), p:0};
    M.push(it);
    (kind==="image" ? tvMediaShrink(f) : Promise.resolve(f)).then(function(ff){
      return tvMediaUpload(ff, function(p){ it.p = p; var bar = document.querySelectorAll('.cm-media-it')[M.indexOf(it)]; var i = bar && bar.querySelector('.cm-media-prog i'); if(i) i.style.width = Math.round(p*100)+'%'; });
    }).then(function(j){ it.url = j.path; communityComposerRefresh(); }, function(e){ it.err = (e && e.message) || "No se pudo subir"; communityComposerRefresh(); });
  });
  communityComposerRefresh();
}
function communityComposerRefresh(){
  if(state.activeTab!=="comunidad") return;
  var box = document.getElementById('cm-media-box'); if(!box){ renderComunidad(); return; }
  box.innerHTML = communityComposerMediaHTML();
  box.querySelectorAll('[data-cm-media-del]').forEach(function(b){ b.addEventListener('click', function(){ state.communityMedia.splice(+b.getAttribute('data-cm-media-del'), 1); communityComposerRefresh(); }); });
  var pub = document.getElementById('community-publish');
  if(pub){ var busy = communityMediaBusy(); pub.disabled = busy; pub.querySelector('span').textContent = busy ? 'Subiendo…' : 'Publicar'; }
}
function communityPostMediaHTML(p){
  var M = (p.media||[]).filter(function(m){ return m && m.url; }); if(!M.length) return '';
  if(M[0].kind==="video") return '<div class="post-media is-video"><video src="'+esc(tvMediaUrl(M[0].url))+'" controls playsinline preload="metadata"></video></div>';
  return '<div class="post-media n'+Math.min(4, M.length)+'">'+M.slice(0, 4).map(function(m){
    return '<a href="'+esc(tvMediaUrl(m.url))+'" target="_blank" rel="noopener" class="post-media-it"><img src="'+esc(tvMediaUrl(m.url))+'" alt="" loading="lazy"></a>';
  }).join('')+'</div>';
}

/* ---- Tarjeta de publicación (reutilizada en muro, grupos y perfiles) ---- */
function communityPostCardHTML(p){
  var author = communityDisplayFor(p.authorId);
  var counts = communityReactionCounts(p.id);
  var mine = communityMyReactionFor(p.id);
  var comments = communityCommentsFor(p.id);
  var open = !!state.communityOpenComments[p.id];
  var canManage = p.authorId===myUid() || state.me.canEdit;
  var authorBadgeCount = communityBadgesFor(communityStatsFor(p.authorId)).length;
  var html = '<div class="card post-card" data-post-id="'+p.id+'">';
  html += '<div class="post-head">';
  html += (author.avatarUrl ? ('<img class="avatar" src="'+author.avatarUrl+'" alt="">') : '<span class="avatar"></span>');
  html += '<div class="post-head-meta">';
  html += '<div class="row between"><span class="post-author-wrap" data-view-profile="'+esc(p.authorId)+'" style="display:inline-flex;align-items:center;gap:5px;cursor:pointer;">'+
    '<span class="post-author">'+esc(author.name||"Alguien")+'</span>'+
    (authorBadgeCount ? ('<span class="post-author-badges" title="'+authorBadgeCount+' insignia(s) ganadas">'+iconSVG('shield',11)+'<span>'+authorBadgeCount+'</span></span>') : '')+
  '</span>';
  html += '<span class="row" style="gap:2px;">';
  if(canManage) html += '<button type="button" class="post-util-btn" data-delete-post="'+p.id+'" title="Eliminar">'+iconSVG('trash',14)+'</button>';
  if(state.me.canEdit) html += '<button type="button" class="post-util-btn" data-pin-post="'+p.id+'" title="Destacar">'+iconSVG('flame',14)+'</button>';
  if(p.authorId!==myUid() && state.me.id) html += '<button type="button" class="post-util-btn" data-report-post="'+p.id+'" title="Reportar">'+iconSVG('flag',14)+'</button>';
  html += '</span></div>';
  html += '<div class="post-meta-line"><span>'+fmtDateTimeShort(p.createdAt)+'</span><span class="post-cat-chip">'+esc(p.category||"")+'</span>'+(p.pinned?('<span class="post-pinned-chip">'+iconSVG('flame',11)+'<span>Destacada</span></span>'):'')+'</div>';
  html += '</div></div>';
  if(p.text) html += '<div class="post-text">'+esc(p.text)+'</div>';
  html += communityPostMediaHTML(p);
  if(p.sourceLabel) html += '<div><span class="post-source-chip">'+iconSVG(communityShareIconFor(p.sourceModule),13)+'<span>Desde '+esc(p.sourceLabel)+'</span></span></div>';
  if(p.challengeId){
    var relChallenge = communityChallengeById(p.challengeId);
    if(relChallenge) html += '<div style="margin-top:4px;"><span class="pill gold">'+iconSVG('trophy',12)+'<span>Reto: '+esc(relChallenge.title)+'</span></span></div>';
  }
  if(state.communityReportOpenFor===p.id){
    html += '<div class="comment-add-row" style="margin-top:8px;">'+
      '<input type="text" placeholder="Motivo del reporte (opcional)" data-report-reason="'+p.id+'">'+
      '<button type="button" class="btn ghost" data-report-cancel="'+p.id+'">Cancelar</button>'+
      '<button type="button" class="btn primary" data-report-send="'+p.id+'">'+iconSVG('flag',14)+'<span>Enviar reporte</span></button>'+
    '</div>';
  }
  html += '<div class="post-actions">';
  html += '<div class="reaction-bar">'+COMMUNITY_REACTIONS.map(function(r){
    var n = counts.counts[r.id]||0;
    return '<button type="button" class="reaction-btn'+(mine===r.id?' mine':'')+'" data-react="'+p.id+'" data-react-type="'+r.id+'" title="'+esc(r.label)+'"><span>'+r.emoji+'</span>'+(n>0?('<span class="n">'+n+'</span>'):'')+'</button>';
  }).join('')+'</div>';
  html += '<button type="button" class="post-util-btn" data-toggle-comments="'+p.id+'">'+iconSVG('message',14)+'<span>'+comments.length+'</span></button>';
  html += '</div>';
  if(open){
    html += '<div class="comments-block">';
    comments.forEach(function(c){ html += communityCommentRowHTML(c); });
    if(state.me.id) html += '<div class="comment-add-row"><input type="text" placeholder="Escribe un comentario de apoyo…" data-comment-input="'+p.id+'"><button type="button" class="btn primary" data-send-comment="'+p.id+'">'+iconSVG('send',14)+'</button></div>';
    html += '</div>';
  }
  html += '</div>';
  return html;
}
function communityCommentRowHTML(c){
  var author = communityDisplayFor(c.authorId);
  var canManage = c.authorId===myUid() || state.me.canEdit;
  return '<div class="comment-row">'+
    (author.avatarUrl ? ('<img class="avatar sm" src="'+author.avatarUrl+'" alt="">') : '<span class="avatar sm"></span>')+
    '<div class="comment-bubble"><div class="row between"><span class="comment-author">'+esc(author.name||"Alguien")+'</span>'+
    (canManage?('<button type="button" class="post-util-btn" data-delete-comment="'+c.id+'">'+iconSVG('trash',12)+'</button>'):'')+
    '</div><div class="comment-text">'+esc(c.text)+'</div><div class="comment-meta">'+fmtDateTimeShort(c.createdAt)+'</div></div></div>';
}
function wireCommunityPostCards(){
  $all('[data-view-profile]').forEach(function(el){
    el.addEventListener('click', function(){
      var uid = el.getAttribute('data-view-profile');
      state.communityViewProfileUid = (uid===myUid()) ? null : uid;
      state.communitySubtab = "perfil";
      renderComunidad();
    });
  });
  $all('[data-react]').forEach(function(btn){
    btn.addEventListener('click', function(){ communityToggleReaction(btn.getAttribute('data-react'), btn.getAttribute('data-react-type')); });
  });
  $all('[data-toggle-comments]').forEach(function(btn){
    btn.addEventListener('click', function(){
      var id = btn.getAttribute('data-toggle-comments');
      state.communityOpenComments[id] = !state.communityOpenComments[id];
      renderComunidad();
    });
  });
  $all('[data-send-comment]').forEach(function(btn){
    btn.addEventListener('click', function(){
      var id = btn.getAttribute('data-send-comment');
      var input = $('[data-comment-input="'+id+'"]');
      if(!input) return;
      communityAddComment(id, input.value);
      input.value="";
    });
  });
  $all('[data-comment-input]').forEach(function(input){
    input.addEventListener('keydown', function(e){
      if(e.key==="Enter"){ var id=input.getAttribute('data-comment-input'); communityAddComment(id, input.value); input.value=""; }
    });
  });
  $all('[data-delete-post]').forEach(function(btn){
    btn.addEventListener('click', function(){ armDangerButton(btn, "¿Eliminar? Toca de nuevo", function(){ communityDeletePost(btn.getAttribute('data-delete-post')); }); });
  });
  $all('[data-pin-post]').forEach(function(btn){
    btn.addEventListener('click', function(){ communityTogglePin(btn.getAttribute('data-pin-post')); });
  });
  $all('[data-report-post]').forEach(function(btn){
    btn.addEventListener('click', function(){
      state.communityReportOpenFor = btn.getAttribute('data-report-post');
      renderComunidad();
    });
  });
  $all('[data-report-cancel]').forEach(function(btn){
    btn.addEventListener('click', function(){ state.communityReportOpenFor = null; renderComunidad(); });
  });
  $all('[data-report-send]').forEach(function(btn){
    btn.addEventListener('click', function(){
      var id = btn.getAttribute('data-report-send');
      var input = $('[data-report-reason="'+id+'"]');
      communityReportContent("post", id, (input&&input.value||"").trim());
      state.communityReportOpenFor = null;
      renderComunidad();
    });
  });
  $all('[data-delete-comment]').forEach(function(btn){
    btn.addEventListener('click', function(){ armDangerButton(btn, "¿Eliminar?", function(){ communityDeleteComment(btn.getAttribute('data-delete-comment')); }); });
  });
}

/* ---- Retos colectivos ---- */
function communityRetosHTML(){
  if(!state.communityChallengesLoaded || !state.communityChallengeProgressLoaded){
    return '<div class="card"><div class="state-panel"><span class="spinner"></span><p class="sub" style="margin:0;">Cargando retos…</p></div></div>';
  }
  var html = "";
  if(state.me.id){
    var prefillGroup = state.communityChallengePrefillGroupId ? communityGroupById(state.communityChallengePrefillGroupId) : null;
    html += '<div class="card">'+
      '<h2>Crear un reto colectivo</h2><p class="sub">Propón un reto y anima a otros a unirse y compartir su avance.</p>'+
      (prefillGroup?('<p class="sub" style="color:var(--accent);">Este reto se creará para el equipo "'+esc(prefillGroup.name)+'". <button type="button" class="post-util-btn" id="challenge-group-clear" style="display:inline-flex;">Quitar</button></p>'):'')+
      '<div class="row wrap config-fields">'+
        configFieldHTML("Título", '<input type="text" id="challenge-title" placeholder="Ej. 30 días de meditación">')+
        configFieldHTML("Meta a alcanzar", '<input type="number" id="challenge-goal" value="30" min="1">')+
        configFieldHTML("Unidad / métrica", '<input type="text" id="challenge-metric" placeholder="días, horas, libros…" value="días">')+
        configFieldHTML("Categoría", '<select id="challenge-category">'+GAM_CHALLENGE_CATEGORIES.map(function(c){return '<option value="'+c.id+'">'+esc(c.label)+'</option>';}).join('')+'</select>')+
        configFieldHTML("Dificultad", '<select id="challenge-difficulty"><option value="facil">Fácil</option><option value="media" selected>Media</option><option value="dificil">Difícil</option></select>')+
        configFieldHTML("Fecha de inicio", '<input type="date" id="challenge-start" value="'+todayISO()+'">')+
      '</div>'+
      '<p class="sub" style="margin:8px 0 0;">Recompensa: '+gamXpValue("reto_comunidad")+' XP al completarlo (fija, igual para todos los retos colectivos).</p>'+
      '<label class="field" style="display:block;margin-top:8px;">Descripción<textarea id="challenge-desc" style="width:100%;min-height:60px;border:1px solid var(--border);border-radius:var(--radius-sm);padding:9px 10px;font-size:13.5px;" placeholder="¿En qué consiste este reto?"></textarea></label>'+
      '<label class="field" style="display:block;margin-top:8px;">Actividades diarias <span class="sub" style="font-weight:400;">(una por línea)</span><textarea id="challenge-activities" style="width:100%;min-height:60px;border:1px solid var(--border);border-radius:var(--radius-sm);padding:9px 10px;font-size:13.5px;" placeholder="Ej.\n10 minutos de meditación\nAnotar una gratitud"></textarea></label>'+
      '<div class="row" style="margin-top:12px;"><button type="button" class="btn primary" id="challenge-create">'+iconSVG('plus',14)+'<span>Crear reto</span></button></div>'+
    '</div>';
  }
  var challenges = state.communityChallenges.slice().sort(function(a,b){ return (b.createdAt||"").localeCompare(a.createdAt||""); });
  if(!challenges.length){
    html += '<div class="card community-empty-cta">'+iconSVG('target',30)+'<p class="sub" style="margin-top:8px;">Todavía no hay retos colectivos. ¡Crea el primero!</p></div>';
  } else {
    html += '<div class="community-grid">'+challenges.map(function(c){ return communityChallengeCardHTML(c); }).join('')+'</div>';
  }
  return html;
}
function communityChallengeCardHTML(ch){
  var participants = communityChallengeParticipants(ch.id);
  var completedCount = participants.filter(function(p){return p.completed;}).length;
  var mine = myUid() ? communityChallengeProgressFor(ch.id, myUid()) : null;
  var pct = (mine && ch.goalValue) ? Math.max(0,Math.min(100, Math.round((mine.progressValue/ch.goalValue)*100))) : 0;
  var creator = communityDisplayFor(ch.createdBy);
  var canManage = ch.createdBy===myUid() || state.me.canEdit;
  var catMeta = GAM_CHALLENGE_CATEGORIES.filter(function(c){return c.id===ch.category;})[0];
  var ranking = participants.slice().sort(function(a,b){return (b.progressValue||0)-(a.progressValue||0);}).slice(0,3);
  var html = '<div class="card challenge-card" data-challenge-id="'+ch.id+'">';
  html += '<div class="challenge-card-top"><div><h2 style="margin-bottom:2px;">'+esc(ch.title)+'</h2><p class="sub" style="margin:0;">'+esc(ch.description||"")+'</p></div>'+
    (canManage?('<button type="button" class="post-util-btn" data-delete-challenge="'+ch.id+'">'+iconSVG('trash',14)+'</button>'):'')+'</div>';
  html += '<div class="row wrap" style="gap:8px;margin:4px 0;">'+
    (catMeta?('<span class="pill">'+iconSVG(catMeta.icon,12)+' '+esc(catMeta.label)+'</span>'):'')+
    (ch.difficulty?('<span class="pill">'+({facil:"Fácil",media:"Media",dificil:"Difícil"}[ch.difficulty]||ch.difficulty)+'</span>'):'')+
    '<span class="pill gold">+'+((typeof ch.xpReward==="number"&&ch.xpReward>0)?ch.xpReward:gamXpValue("reto_comunidad"))+' XP</span>'+
  '</div>';
  html += '<div class="row wrap" style="gap:14px;font-size:12px;color:var(--muted);"><span>Meta: '+ch.goalValue+' '+esc(ch.metricLabel||"")+'</span>'+
    (ch.startDate?('<span>Desde '+esc(fmtDateLong(ch.startDate))+'</span>'):'')+
    '<span>'+participants.length+' participante(s)</span><span>'+completedCount+' completado(s)</span></div>';
  if(ch.dailyActivities && ch.dailyActivities.length){
    html += '<ul style="margin:6px 0 0;padding-left:18px;font-size:12.5px;color:var(--muted);">'+ch.dailyActivities.map(function(a){ return '<li>'+esc(a)+'</li>'; }).join('')+'</ul>';
  }
  if(ranking.length){
    html += '<div class="row wrap" style="gap:10px;font-size:11.5px;color:var(--muted);margin-top:2px;">'+ranking.map(function(p,i){
      var d = communityDisplayFor(p.uid);
      return '<span>'+(i+1)+'. '+esc(d.name||"Alguien")+' ('+(p.progressValue||0)+')'+(p.completed?' 🎉':'')+'</span>';
    }).join('')+'</div>';
  }
  html += '<div class="row" style="font-size:11.5px;color:var(--muted);">Creado por '+esc(creator.name||"Alguien")+'</div>';
  if(state.me.id){
    if(!mine){
      html += '<button type="button" class="btn primary" data-join-challenge="'+ch.id+'">'+iconSVG('plus',14)+'<span>Unirme a este reto</span></button>';
    } else if(!mine.completed){
      html += '<div class="progress-mini"><div class="progress"><span style="width:'+pct+'%;"></span></div><span class="mono" style="font-size:12px;">'+mine.progressValue+'/'+ch.goalValue+'</span></div>'+
        '<div class="row" style="gap:8px;"><input type="number" min="0" style="width:90px;" value="'+mine.progressValue+'" data-progress-input="'+ch.id+'"><button type="button" class="btn ghost" data-update-progress="'+ch.id+'">Actualizar avance</button></div>';
    } else {
      html += '<div class="progress-mini"><div class="progress gold"><span style="width:100%;"></span></div></div><div class="pill done">¡Reto completado! 🎉</div>';
    }
    var myFollowing = (state.communityFollows[myUid()] && state.communityFollows[myUid()].following) || [];
    var notYetIn = myFollowing.filter(function(uid){ return !communityChallengeProgressFor(ch.id, uid); });
    if(notYetIn.length){
      html += '<div class="row" style="gap:8px;margin-top:6px;">'+
        '<select data-invite-select="'+ch.id+'" style="flex:1;">'+notYetIn.map(function(uid){ var d=communityDisplayFor(uid); return '<option value="'+uid+'">'+esc(d.name||"Alguien")+'</option>'; }).join('')+'</select>'+
        '<button type="button" class="btn ghost" data-invite-send="'+ch.id+'">'+iconSVG('userPlus',14)+'<span>Invitar</span></button>'+
      '</div>';
    }
  }
  html += '</div>';
  return html;
}
function wireCommunityRetos(){
  var createBtn = $('#challenge-create');
  if(createBtn) createBtn.addEventListener('click', function(){
    var title = ($('#challenge-title').value||"").trim();
    if(!title) return;
    var catSel = $('#challenge-category'), diffSel = $('#challenge-difficulty');
    var activities = ($('#challenge-activities').value||"").split("\n").map(function(s){return s.trim();}).filter(Boolean);
    communityCreateChallenge({
      title: title,
      description: ($('#challenge-desc').value||"").trim(),
      goalValue: parseFloat($('#challenge-goal').value)||30,
      metricLabel: ($('#challenge-metric').value||"días").trim(),
      category: catSel ? catSel.value : "",
      difficulty: diffSel ? diffSel.value : "media",
      startDate: ($('#challenge-start').value||todayISO()),
      dailyActivities: activities,
      groupId: state.communityChallengePrefillGroupId || null
    });
    state.communityChallengePrefillGroupId = null;
    renderComunidad();
  });
  var clearGroupBtn = $('#challenge-group-clear');
  if(clearGroupBtn) clearGroupBtn.addEventListener('click', function(){ state.communityChallengePrefillGroupId = null; renderComunidad(); });
  wireCommunityChallengeCards();
}
/* Compartido: los retos vinculados a un equipo se muestran de nuevo (con
   communityChallengeCardHTML) dentro del detalle de ese equipo — este wiring cubre ambos
   lugares, para no duplicar los manejadores de unirse/avance/invitar/eliminar. */
function wireCommunityChallengeCards(){
  $all('[data-join-challenge]').forEach(function(btn){
    btn.addEventListener('click', function(){ communityJoinChallenge(btn.getAttribute('data-join-challenge')); renderComunidad(); });
  });
  $all('[data-invite-send]').forEach(function(btn){
    btn.addEventListener('click', function(){
      var chId = btn.getAttribute('data-invite-send');
      var sel = $('[data-invite-select="'+chId+'"]'); if(!sel || !sel.value) return;
      var ch = communityChallengeById(chId); if(!ch) return;
      communitySendDm(sel.value, "¡Te invito al reto colectivo \""+ch.title+"\"! Únete en Comunidad → Retos.");
      renderComunidad();
    });
  });
  $all('[data-update-progress]').forEach(function(btn){
    btn.addEventListener('click', function(){
      var id = btn.getAttribute('data-update-progress');
      var input = $('[data-progress-input="'+id+'"]');
      communityUpdateChallengeProgress(id, parseFloat(input.value)||0);
    });
  });
  $all('[data-delete-challenge]').forEach(function(btn){
    btn.addEventListener('click', function(){
      armDangerButton(btn, "¿Eliminar? Toca de nuevo", function(){
        var id = btn.getAttribute('data-delete-challenge');
        state.communityChallenges = state.communityChallenges.filter(function(c){return c.id!==id;});
        if(state.db) state.db.collection("communityChallenges").doc(id).delete().catch(function(e){});
        renderComunidad();
      });
    });
  });
}

/* ---- Grupos y círculos ----
   Lista con filtros (Todos / Mis equipos / Invitaciones), formulario de creación en su propia
   vista (portada, invitados y validación), tarjetas con portada y pila de miembros. */
function cgIsMember(g){ return !!(myUid() && (g.memberIds||[]).indexOf(myUid())>=0); }
function cgIsInvited(g){ return !!(myUid() && !cgIsMember(g) && (g.invites||[]).indexOf(myUid())>=0); }
function cgCoverStyle(g){
  if(g.cover) return 'background-image:url(\''+esc(tvMediaUrl(g.cover))+'\');';
  var pal = ["linear-gradient(135deg,#2D2A3E,#6B4FA0)","linear-gradient(135deg,#1F3B4D,#3F8F8A)","linear-gradient(135deg,#4A2C2A,#C2703D)","linear-gradient(135deg,#2B3A2A,#7FA35B)","linear-gradient(135deg,#3A2440,#B5577A)"];
  var h = 0; String(g.id||g.name||"").split("").forEach(function(c){ h = (h*31 + c.charCodeAt(0))|0; });
  return 'background:'+pal[Math.abs(h)%pal.length]+';';
}
function cgAvatarsHTML(ids, max){
  ids = (ids||[]).slice(0, max||5);
  return '<span class="cg-avs">'+ids.map(function(uid){
    var d = communityDisplayFor(uid);
    return d.avatarUrl ? '<img src="'+esc(d.avatarUrl)+'" alt="" title="'+esc(d.name||"")+'">' : '<i style="background:'+esc(d.color||"#9B99A3")+'" title="'+esc(d.name||"")+'">'+esc((d.name||"?").charAt(0).toUpperCase())+'</i>';
  }).join('')+'</span>';
}
function communityGruposHTML(){
  if(!state.communityGroupsLoaded) return '<div class="card"><div class="state-panel"><span class="spinner"></span><p class="sub" style="margin:0;">Cargando grupos…</p></div></div>';
  if(state.communityGroupCreate && state.me.id) return communityGroupFormHTML();
  if(state.communityActiveGroupId){
    var g = communityGroupById(state.communityActiveGroupId);
    if(g) return communityGroupDetailHTML(g);
    state.communityActiveGroupId = null;
  }
  var all = state.communityGroups.slice().sort(function(a,b){return (b.createdAt||"").localeCompare(a.createdAt||"");});
  var invited = all.filter(cgIsInvited), mine = all.filter(cgIsMember);
  var f = state.communityGroupFilter || "todos";
  if(f==="invitaciones" && !invited.length) f = "todos";
  var groups = f==="mis" ? mine : (f==="invitaciones" ? invited : all);
  var q = (state.communityGroupSearch||"").trim().toLowerCase();
  if(q) groups = groups.filter(function(g){ return (g.name||"").toLowerCase().indexOf(q)>=0 || (g.category||"").toLowerCase().indexOf(q)>=0; });
  var html = '<div class="card cg-head">'+
    '<div class="cg-head-top"><div><h2 style="margin:0;">Equipos</h2><p class="sub" style="margin:4px 0 0;">Espacios más pequeños para crecer junto a quienes comparten tu enfoque.</p></div>'+
    (state.me.id ? '<button type="button" class="btn primary cg-new" id="group-new">'+iconSVG('plus',15)+'<span>Crear equipo</span></button>' : '')+'</div>'+
    '<div class="cg-tools"><div class="cg-filters">'+
      [["todos","Todos",all.length],["mis","Mis equipos",mine.length]].concat(invited.length?[["invitaciones","Invitaciones",invited.length]]:[]).map(function(x){
        return '<button type="button" class="cg-filter'+(f===x[0]?' is-on':'')+(x[0]==="invitaciones"?' is-inv':'')+'" data-group-filter="'+x[0]+'">'+x[1]+' <b>'+x[2]+'</b></button>';
      }).join('')+'</div>'+
      '<label class="cg-search">'+iconSVG('search',15)+'<input type="text" id="group-search" placeholder="Buscar por nombre o categoría" value="'+esc(state.communityGroupSearch||"")+'"></label>'+
    '</div></div>';
  if(invited.length && f!=="invitaciones"){
    html += '<div class="cg-invbar">'+iconSVG('mail',17)+'<span>Tienes '+(invited.length===1?'una invitación':invited.length+' invitaciones')+' a '+(invited.length===1?'un equipo':'equipos')+'.</span><button type="button" class="btn ghost" data-group-filter="invitaciones">Ver</button></div>';
  }
  if(!groups.length){
    html += '<div class="card community-empty-cta cg-empty">'+iconSVG('users',30)+'<p class="sub" style="margin-top:8px;">'+(q?"Ningún equipo coincide con tu búsqueda.":(f==="mis"?"Todavía no formas parte de ningún equipo.":"Todavía no hay equipos. ¡Crea el primero!"))+'</p>'+
      (state.me.id && !q ? '<button type="button" class="btn primary" data-group-new>'+iconSVG('plus',14)+'<span>Crear equipo</span></button>' : '')+'</div>';
  } else {
    html += '<div class="cg-grid">'+groups.map(function(g){ return communityGroupCardHTML(g); }).join('')+'</div>';
  }
  return html;
}
function cgJoinLabel(g){
  if(cgIsMember(g)) return "Salir";
  if(cgIsInvited(g)) return "Aceptar invitación";
  var requested = !!(myUid() && (g.joinRequests||[]).indexOf(myUid())>=0);
  return g.visibility==="privado" ? (requested?"Cancelar solicitud":"Solicitar unirme") : "Unirme";
}
function communityGroupCardHTML(g){
  var isMember = cgIsMember(g), inv = cgIsInvited(g), n = (g.memberIds||[]).length;
  return '<article class="cg-card'+(inv?' is-inv':'')+'">'+
    '<button type="button" class="cg-cover" data-open-group="'+g.id+'" style="'+cgCoverStyle(g)+'" aria-label="Ver '+esc(g.name)+'">'+
      (g.cover?'':'<span class="cg-cover-ini">'+esc((g.name||"?").charAt(0).toUpperCase())+'</span>')+
      '<span class="cg-badge">'+iconSVG(g.visibility==="privado"?'lock':'globe',11)+(g.visibility==="privado"?"Privado":"Abierto")+'</span>'+
      (isMember?'<span class="cg-badge is-me">'+iconSVG('check',11)+'Miembro</span>':(inv?'<span class="cg-badge is-me">'+iconSVG('mail',11)+'Te invitaron</span>':''))+
    '</button>'+
    '<div class="cg-body">'+
      '<span class="cg-cat">'+esc(g.category||"")+'</span>'+
      '<h3 class="cg-title" data-open-group="'+g.id+'">'+esc(g.name)+'</h3>'+
      (g.description?'<p class="cg-desc">'+esc(g.description)+'</p>':'')+
      '<div class="cg-meta">'+cgAvatarsHTML(g.memberIds,4)+'<span>'+n+' miembro'+(n===1?'':'s')+'</span></div>'+
    '</div>'+
    '<div class="cg-foot">'+
      '<button type="button" class="btn ghost" data-open-group="'+g.id+'">Ver equipo</button>'+
      (state.me.id && !isMember ? ('<button type="button" class="btn primary" data-toggle-group="'+g.id+'">'+cgJoinLabel(g)+'</button>') : '')+
    '</div>'+
  '</article>';
}
/* Formulario de crear / editar equipo. state.communityGroupDraft guarda lo escrito para que
   no se pierda al volver a pintar (subir portada, buscar personas). */
function cgDraft(){
  if(!state.communityGroupDraft){
    var e = state.communityGroupEditId && communityGroupById(state.communityGroupEditId);
    state.communityGroupDraft = e ? {name:e.name||"", category:e.category||COMMUNITY_GROUP_CATEGORIES[0], visibility:e.visibility||"abierto", startDate:e.startDate||todayISO(), endDate:e.endDate||"", description:e.description||"", goal:e.goal||"", cover:e.cover||"", invites:[]}
      : {name:"", category:COMMUNITY_GROUP_CATEGORIES[0], visibility:"abierto", startDate:todayISO(), endDate:"", description:"", goal:"", cover:"", invites:[]};
  }
  return state.communityGroupDraft;
}
function cgInvitePickerHTML(idPrefix, selected){
  return '<div class="cg-inv">'+
    '<label class="cg-search">'+iconSVG('userPlus',15)+'<input type="text" id="'+idPrefix+'-q" placeholder="Busca miembros por su nombre" autocomplete="off"></label>'+
    '<div class="cg-inv-res" id="'+idPrefix+'-res"></div>'+
    '<div class="cg-inv-sel" id="'+idPrefix+'-sel">'+cgInviteChipsHTML(selected)+'</div>'+
  '</div>';
}
function cgInviteChipsHTML(ids){
  if(!(ids||[]).length) return '<span class="cg-hint">Aún no has elegido a nadie.</span>';
  return ids.map(function(uid){ var d = communityDisplayFor(uid);
    return '<span class="cg-chip">'+cgAvatarsHTML([uid],1)+esc(d.name||"Alguien")+'<button type="button" data-inv-del="'+esc(uid)+'" aria-label="Quitar">'+iconSVG('close',11)+'</button></span>'; }).join('');
}
function communityGroupFormHTML(){
  var d = cgDraft(), edit = !!state.communityGroupEditId;
  var ta = 'class="cg-ta"';
  return '<div class="card cg-form">'+
    '<button type="button" class="btn ghost" id="group-form-cancel-top" style="padding:0;margin-bottom:12px;">'+iconSVG('chevronLeft',14)+'<span>Volver a equipos</span></button>'+
    '<h2 style="margin:0;">'+(edit?'Editar equipo':'Crear un equipo')+'</h2><p class="sub" style="margin:4px 0 16px;">Dale una portada, cuenta de qué trata e invita a las personas con quienes quieres crecer.</p>'+
    '<div class="cg-form-grid"><div class="cg-form-main">'+
      '<div class="cg-drop" id="group-cover-drop" style="'+(d.cover?('background-image:url(\''+esc(tvMediaUrl(d.cover))+'\');'):'')+'">'+
        (state.communityGroupCoverBusy?'<span class="cg-drop-in"><span class="spinner"></span>Subiendo imagen…</span>':
         (d.cover?'<span class="cg-drop-acts"><label class="btn">'+iconSVG('image',14)+'<span>Cambiar</span><input type="file" id="group-cover-input" accept="image/jpeg,image/png,image/webp" hidden></label><button type="button" class="btn" id="group-cover-del">'+iconSVG('trash',14)+'<span>Quitar</span></button></span>':
          '<label class="cg-drop-in">'+iconSVG('image',26)+'<b>Añade una imagen de portada</b><small>JPG, PNG o WebP. Se ve mejor en horizontal.</small><input type="file" id="group-cover-input" accept="image/jpeg,image/png,image/webp" hidden></label>'))+
      '</div>'+
      '<label class="cg-field"><span>Nombre del equipo <em>*</em></span><input type="text" id="group-name" maxlength="80" placeholder="Ej. Meditación matutina" value="'+esc(d.name)+'"><small class="cg-err" id="group-name-err" hidden>Escribe un nombre para el equipo.</small></label>'+
      '<label class="cg-field"><span>Descripción</span><textarea id="group-desc" '+ta+' maxlength="600" placeholder="¿De qué trata este equipo y a quién va dirigido?">'+esc(d.description)+'</textarea></label>'+
      '<label class="cg-field"><span>Objetivo colectivo</span><textarea id="group-goal" '+ta+' maxlength="300" placeholder="¿Qué quiere lograr el equipo junto?">'+esc(d.goal)+'</textarea></label>'+
    '</div><div class="cg-form-side">'+
      '<div class="cg-box"><h4>Ajustes</h4>'+
        '<label class="cg-field"><span>Categoría</span><select id="group-category">'+COMMUNITY_GROUP_CATEGORIES.map(function(c){return '<option'+(c===d.category?' selected':'')+'>'+esc(c)+'</option>';}).join('')+'</select></label>'+
        '<div class="cg-field"><span>Visibilidad</span><div class="cg-vis">'+
          '<label class="'+(d.visibility!=="privado"?'is-on':'')+'"><input type="radio" name="group-vis" value="abierto"'+(d.visibility!=="privado"?' checked':'')+'>'+iconSVG('globe',16)+'<b>Abierto</b><small>Cualquiera puede unirse.</small></label>'+
          '<label class="'+(d.visibility==="privado"?'is-on':'')+'"><input type="radio" name="group-vis" value="privado"'+(d.visibility==="privado"?' checked':'')+'>'+iconSVG('lock',16)+'<b>Privado</b><small>Por invitación o solicitud.</small></label>'+
        '</div></div>'+
        '<div class="cg-2"><label class="cg-field"><span>Inicio</span><input type="date" id="group-start" value="'+esc(d.startDate||"")+'"></label>'+
        '<label class="cg-field"><span>Fin (opcional)</span><input type="date" id="group-end" value="'+esc(d.endDate||"")+'"></label></div>'+
      '</div>'+
      (edit?'':'<div class="cg-box"><h4>Invitar miembros</h4><p class="cg-hint" style="margin:0 0 8px;">Les llegará un aviso y verán la invitación en Grupos.</p>'+cgInvitePickerHTML('group-inv', d.invites)+'</div>')+
    '</div></div>'+
    '<div class="cg-form-foot"><button type="button" class="btn ghost" id="group-form-cancel">Cancelar</button>'+
      '<button type="button" class="btn primary" id="group-create"'+(state.communityGroupCoverBusy?' disabled':'')+'>'+iconSVG(edit?'check':'plus',14)+'<span>'+(edit?'Guardar cambios':'Crear equipo')+'</span></button></div>'+
  '</div>';
}
function communityGroupMessageHTML(m){
  var author = communityDisplayFor(m.senderId);
  var mine = m.senderId===myUid();
  return '<div class="dm-bubble '+(mine?'mine':'theirs')+'">'+(mine?'':('<div style="font-weight:700;font-size:11px;margin-bottom:2px;opacity:.75;">'+esc(author.name||"Alguien")+'</div>'))+esc(m.text)+'<div class="dm-time">'+fmtTime((m.createdAt||"").slice(11,16))+'</div></div>';
}
function communityGroupDetailHTML(g){
  var isMember = cgIsMember(g), inv = cgIsInvited(g);
  var canManage = g.createdBy===myUid() || state.me.canEdit;
  var admin = communityDisplayFor(g.createdBy);
  var progress = communityGroupProgress(g.id);
  var groupChallenges = state.communityChallenges.filter(function(c){return c.groupId===g.id;});
  var n = (g.memberIds||[]).length;
  var html = '<div class="card cg-hero">'+
    '<div class="cg-hero-cover" style="'+cgCoverStyle(g)+'">'+
      '<button type="button" class="cg-back" id="group-back">'+iconSVG('chevronLeft',15)+'<span>Equipos</span></button>'+
      (canManage?'<div class="cg-hero-acts"><button type="button" class="cg-iconbtn" data-edit-group="'+g.id+'" title="Editar equipo">'+iconSVG('edit',15)+'</button><button type="button" class="cg-iconbtn" data-delete-group="'+g.id+'" title="Eliminar equipo">'+iconSVG('trash',15)+'</button></div>':'')+
      (g.cover?'':'<span class="cg-cover-ini is-lg">'+esc((g.name||"?").charAt(0).toUpperCase())+'</span>')+
    '</div>'+
    '<div class="cg-hero-body">'+
      '<div class="cg-hero-row"><div>'+
        '<div class="cg-tags"><span class="cg-tag">'+iconSVG(g.visibility==="privado"?'lock':'globe',11)+(g.visibility==="privado"?"Privado":"Abierto")+'</span><span class="cg-tag">'+esc(g.category||"")+'</span></div>'+
        '<h2 class="cg-hero-title">'+esc(g.name)+'</h2>'+
      '</div>'+
      '<div class="cg-hero-cta">'+
        (state.me.id && !isMember ? '<button type="button" class="btn primary cg-join" data-toggle-group="'+g.id+'">'+iconSVG(inv?'check':'userPlus',15)+'<span>'+(inv?'Aceptar invitación':(g.visibility==="privado"?((g.joinRequests||[]).indexOf(myUid())>=0?'Cancelar solicitud':'Solicitar unirme'):'Unirme al equipo'))+'</span></button>' : '')+
        (inv ? '<button type="button" class="btn ghost" data-decline-group="'+g.id+'">Rechazar</button>' : '')+
        (isMember ? '<button type="button" class="btn primary" id="group-invite-open">'+iconSVG('userPlus',15)+'<span>Invitar</span></button><button type="button" class="btn ghost" data-toggle-group="'+g.id+'">Salir</button>' : '')+
      '</div></div>'+
      (g.description?'<p class="cg-hero-desc">'+esc(g.description)+'</p>':'')+
      (g.goal?('<div class="cg-goal">'+iconSVG('target',16)+'<div><b>Objetivo colectivo</b><span>'+esc(g.goal)+'</span></div></div>'):'')+
      '<div class="cg-stats">'+
        '<div><b>'+n+'</b><span>miembro'+(n===1?'':'s')+'</span></div>'+
        '<div><b>'+groupChallenges.length+'</b><span>reto'+(groupChallenges.length===1?'':'s')+'</span></div>'+
        '<div><b>'+(progress?progress.pct+'%':'—')+'</b><span>progreso</span></div>'+
        (g.startDate?('<div><b>'+esc(fmtDateLong(g.startDate))+'</b><span>'+(g.endDate?('hasta '+esc(fmtDateLong(g.endDate))):'inicio')+'</span></div>'):'')+
      '</div>'+
      (progress ? '<div class="progress" style="margin-top:10px;"><span style="width:'+progress.pct+'%;"></span></div>' : '')+
    '</div>'+
  '</div>';
  if(isMember && state.communityGroupInviteOpen){
    html += '<div class="card"><h2>Invitar miembros</h2><p class="sub" style="margin:0 0 10px;">Busca a las personas de la comunidad y envíales la invitación.</p>'+
      cgInvitePickerHTML('group-inv2', state.communityGroupInviteSel||[])+
      '<div class="cg-form-foot"><button type="button" class="btn ghost" id="group-invite-cancel">Cancelar</button><button type="button" class="btn primary" id="group-invite-send">'+iconSVG('send',14)+'<span>Enviar invitaciones</span></button></div></div>';
  }
  html += '<div class="card"><div class="row between"><h2 style="margin:0;">Miembros</h2><span class="sub">'+n+'</span></div><div class="cg-members">'+
    (g.memberIds||[]).map(function(uid){ var d = communityDisplayFor(uid);
      return '<div class="cg-member">'+cgAvatarsHTML([uid],1)+'<div><b>'+esc(d.name||"Alguien")+'</b><small>'+(uid===g.createdBy?'Administrador':'Miembro')+'</small></div></div>'; }).join('')+
    ((g.invites||[]).length && canManage ? '<div class="cg-pend">Invitaciones pendientes: '+(g.invites||[]).map(function(uid){ return esc(communityDisplayFor(uid).name||"Alguien"); }).join(', ')+'</div>' : '')+
  '</div><p class="cg-hint" style="margin:10px 0 0;">Administra: '+esc(admin.name||"Alguien")+'</p></div>';
  if(canManage && (g.joinRequests||[]).length){
    html += '<div class="card"><h2>Solicitudes para unirse</h2>'+g.joinRequests.map(function(uid){
      var d = communityDisplayFor(uid);
      return '<div class="row between" style="padding:6px 0;"><span>'+esc(d.name||"Alguien")+'</span><div class="row" style="gap:6px;">'+
        '<button type="button" class="btn ghost" data-group-request-accept="'+g.id+'" data-uid="'+uid+'">Aceptar</button>'+
        '<button type="button" class="btn ghost" data-group-request-reject="'+g.id+'" data-uid="'+uid+'">Rechazar</button>'+
      '</div></div>';
    }).join('')+'</div>';
  }
  html += '<div class="card"><h2>Retos activos del equipo</h2>'+
    (groupChallenges.length ? groupChallenges.map(function(ch){ return communityChallengeCardHTML(ch); }).join('') : '<p class="sub" style="margin:0;">Este equipo todavía no tiene retos vinculados.</p>')+
    (isMember ? '<button type="button" class="btn ghost" id="group-new-challenge" style="margin-top:8px;">'+iconSVG('plus',13)+'<span>Crear un reto para este equipo</span></button>' : '')+
  '</div>';
  if(isMember){
    html += '<div class="card"><h2>Conversación del grupo</h2>'+
      '<div class="dm-thread" id="group-chat-scroll">'+(g.messages||[]).map(function(m){ return communityGroupMessageHTML(m); }).join('')+'</div>'+
      '<div class="comment-add-row" style="margin-top:10px;"><input type="text" id="group-message-input" placeholder="Escribe algo al grupo…"><button type="button" class="btn primary" id="group-message-send">'+iconSVG('send',14)+'</button></div>'+
    '</div>';
    html += '<div class="card"><h2>Publicar en este grupo</h2><div class="community-composer">'+
      '<textarea id="group-post-text" placeholder="Comparte algo con este grupo…" style="min-height:70px;"></textarea>'+
      '<div class="row" style="justify-content:flex-end;"><button type="button" class="btn primary" id="group-post-send">'+iconSVG('send',14)+'<span>Publicar en el grupo</span></button></div>'+
    '</div></div>';
  }
  var groupPosts = state.communityPosts.filter(function(p){return p.groupId===g.id;}).sort(function(a,b){return (b.createdAt||"").localeCompare(a.createdAt||"");});
  html += '<h2 class="section-title">Publicaciones del grupo</h2>';
  if(!groupPosts.length){ html += '<div class="card community-empty-cta"><p class="sub" style="margin:0;">Nadie ha publicado todavía en este grupo.</p></div>'; }
  else { groupPosts.forEach(function(p){ html += communityPostCardHTML(p); }); }
  return html;
}
function cgReadForm(){
  var d = cgDraft();
  var v = function(id){ var el = $('#'+id); return el ? el.value : null; };
  if($('#group-name')){
    d.name = v('group-name'); d.description = v('group-desc'); d.goal = v('group-goal');
    d.category = v('group-category'); d.startDate = v('group-start'); d.endDate = v('group-end');
    var vis = document.querySelector('input[name="group-vis"]:checked'); if(vis) d.visibility = vis.value;
  }
  return d;
}
function cgCloseForm(){ state.communityGroupCreate = false; state.communityGroupEditId = null; state.communityGroupDraft = null; state.communityGroupCoverBusy = false; }
/* Buscador de personas para invitar: getSel/setSel leen y guardan la selección. */
function cgWireInvitePicker(prefix, getSel, setSel, excl){
  var q = $('#'+prefix+'-q'), res = $('#'+prefix+'-res'), sel = $('#'+prefix+'-sel');
  if(!q || !res || !sel) return;
  function paintSel(){
    sel.innerHTML = cgInviteChipsHTML(getSel());
    $all('[data-inv-del]', sel).forEach(function(b){ b.addEventListener('click', function(){ setSel(getSel().filter(function(u){ return u!==b.getAttribute('data-inv-del'); })); paintSel(); }); });
  }
  paintSel();
  var run = debounce(function(){
    var term = (q.value||"").trim();
    if(!term || !state.userApi){ res.innerHTML = ''; return; }
    state.userApi.search(term).then(function(list){
      var cur = getSel();
      list = (list||[]).filter(function(p){ return !p.isMe && p.id!==myUid() && (excl||[]).indexOf(p.id)<0; }).slice(0, 8);
      list.forEach(function(p){ state.communityProfileCache[p.id] = state.communityProfileCache[p.id] || {name:p.name, avatarUrl:p.avatarUrl, color:p.color}; });
      res.innerHTML = list.length ? list.map(function(p){
        var on = cur.indexOf(p.id)>=0;
        return '<button type="button" class="cg-inv-it'+(on?' is-on':'')+'" data-inv-add="'+esc(p.id)+'">'+cgAvatarsHTML([p.id],1)+'<span>'+esc(p.name||"Alguien")+'</span>'+iconSVG(on?'check':'plus',14)+'</button>';
      }).join('') : '<span class="cg-hint">No encontramos a nadie con ese nombre.</span>';
      $all('[data-inv-add]', res).forEach(function(b){ b.addEventListener('click', function(){
        var id = b.getAttribute('data-inv-add'), c = getSel().slice(), i = c.indexOf(id);
        if(i>=0) c.splice(i,1); else c.push(id);
        setSel(c); b.classList.toggle('is-on', i<0); paintSel();
      }); });
    }).catch(function(){});
  }, 250);
  q.addEventListener('input', run);
}
function wireCommunityGrupos(){
  $all('#group-new, [data-group-new]').forEach(function(b){ b.addEventListener('click', function(){
    state.communityGroupCreate = true; state.communityGroupEditId = null; state.communityGroupDraft = null; renderComunidad(); window.scrollTo(0,0);
  }); });
  $all('[data-group-filter]').forEach(function(b){ b.addEventListener('click', function(){ state.communityGroupFilter = b.getAttribute('data-group-filter'); renderComunidad(); }); });
  $all('[data-edit-group]').forEach(function(b){ b.addEventListener('click', function(){
    state.communityGroupEditId = b.getAttribute('data-edit-group'); state.communityGroupDraft = null; state.communityGroupCreate = true; renderComunidad(); window.scrollTo(0,0);
  }); });
  $all('[data-decline-group]').forEach(function(b){ b.addEventListener('click', function(){ communityDeclineGroupInvite(b.getAttribute('data-decline-group')); }); });
  $all('#group-form-cancel, #group-form-cancel-top').forEach(function(b){ b.addEventListener('click', function(){ cgCloseForm(); renderComunidad(); }); });
  if($('#group-name')){
    $all('.cg-vis input').forEach(function(r){ r.addEventListener('change', function(){
      $all('.cg-vis label').forEach(function(l){ l.classList.toggle('is-on', l.contains(r) ? r.checked : false); });
    }); });
    cgWireInvitePicker('group-inv', function(){ return cgDraft().invites; }, function(v){ cgDraft().invites = v; });
  }
  var coverIn = $('#group-cover-input');
  if(coverIn) coverIn.addEventListener('change', function(){
    var f = coverIn.files && coverIn.files[0]; if(!f) return;
    if(typeof TV_API==="undefined" || !TV_API.active){ tvToast("Para subir la portada, la app tiene que estar conectada al servidor.", "error"); return; }
    cgReadForm(); state.communityGroupCoverBusy = true; renderComunidad();
    tvMediaShrink(f).then(function(ff){ return tvMediaUpload(ff); }).then(function(r){
      cgDraft().cover = r.path || r.url; state.communityGroupCoverBusy = false; renderComunidad();
    }, function(e){
      state.communityGroupCoverBusy = false; renderComunidad();
      tvToast((e && e.message) || "No se pudo subir la imagen.", "error");
    });
  });
  var coverDel = $('#group-cover-del');
  if(coverDel) coverDel.addEventListener('click', function(){ cgReadForm(); cgDraft().cover = ""; renderComunidad(); });
  var createBtn = $('#group-create');
  if(createBtn) createBtn.addEventListener('click', function(){
    var d = cgReadForm(), name = (d.name||"").trim();
    if(!name){ var er = $('#group-name-err'); if(er) er.hidden = false; var ni = $('#group-name'); if(ni){ ni.classList.add('is-err'); ni.focus(); } return; }
    if(d.endDate && d.startDate && d.endDate < d.startDate){ tvToast("La fecha de fin no puede ser anterior a la de inicio.", "error"); return; }
    var obj = { name:name, description:(d.description||"").trim(), goal:(d.goal||"").trim(), category:d.category, visibility:d.visibility,
      startDate:(d.startDate||todayISO()), endDate:(d.endDate||null), cover:d.cover||"" };
    var id;
    if(state.communityGroupEditId){ id = state.communityGroupEditId; communityUpdateGroup(id, obj); tvToast("Equipo actualizado.", "ok"); }
    else {
      var g = communityCreateGroup(obj); if(!g){ tvToast("Necesitas iniciar sesión para crear un equipo.", "error"); return; }
      id = g.id;
      var n = communityInviteToGroup(id, d.invites);
      tvToast("Equipo creado"+(n?(" e invitaciones enviadas a "+n+" persona"+(n===1?"":"s")):"")+".", "ok");
    }
    cgCloseForm(); state.communityActiveGroupId = id; renderComunidad(); window.scrollTo(0,0);
  });
  var invOpen = $('#group-invite-open');
  if(invOpen) invOpen.addEventListener('click', function(){ state.communityGroupInviteOpen = !state.communityGroupInviteOpen; state.communityGroupInviteSel = []; renderComunidad(); });
  if($('#group-inv2-q')){
    var gg = communityGroupById(state.communityActiveGroupId);
    cgWireInvitePicker('group-inv2', function(){ return state.communityGroupInviteSel||[]; }, function(v){ state.communityGroupInviteSel = v; }, gg ? (gg.memberIds||[]).concat(gg.invites||[]) : []);
    $('#group-invite-cancel').addEventListener('click', function(){ state.communityGroupInviteOpen = false; renderComunidad(); });
    $('#group-invite-send').addEventListener('click', function(){
      var sel = state.communityGroupInviteSel||[];
      if(!sel.length){ tvToast("Elige al menos a una persona."); return; }
      var n = communityInviteToGroup(state.communityActiveGroupId, sel);
      tvToast(n ? ("Invitación enviada a "+n+" persona"+(n===1?"":"s")+".") : "Esas personas ya estaban invitadas.", n?"ok":null);
      state.communityGroupInviteOpen = false; state.communityGroupInviteSel = []; renderComunidad();
    });
  }
  var groupSearch = $('#group-search');
  if(groupSearch) groupSearch.addEventListener('input', function(){ state.communityGroupSearch = groupSearch.value; renderComunidad(); });
  $all('[data-open-group]').forEach(function(btn){
    btn.addEventListener('click', function(){ state.communityActiveGroupId = btn.getAttribute('data-open-group'); renderComunidad(); });
  });
  $all('[data-toggle-group]').forEach(function(btn){
    btn.addEventListener('click', function(){ communityToggleGroupMembership(btn.getAttribute('data-toggle-group')); });
  });
  $all('[data-group-request-accept]').forEach(function(btn){
    btn.addEventListener('click', function(){ communityResolveJoinRequest(btn.getAttribute('data-group-request-accept'), btn.getAttribute('data-uid'), true); });
  });
  $all('[data-group-request-reject]').forEach(function(btn){
    btn.addEventListener('click', function(){ communityResolveJoinRequest(btn.getAttribute('data-group-request-reject'), btn.getAttribute('data-uid'), false); });
  });
  var newChallengeBtn = $('#group-new-challenge');
  if(newChallengeBtn) newChallengeBtn.addEventListener('click', function(){
    state.communityChallengePrefillGroupId = state.communityActiveGroupId;
    state.communityActiveGroupId = null;
    state.communitySubtab = "retos";
    renderComunidad();
  });
  var backBtn = $('#group-back');
  if(backBtn) backBtn.addEventListener('click', function(){ state.communityActiveGroupId = null; state.communityGroupInviteOpen = false; renderComunidad(); });
  $all('[data-delete-group]').forEach(function(btn){
    btn.addEventListener('click', function(){ armDangerButton(btn, "¿Eliminar grupo? Toca de nuevo", function(){ communityDeleteGroup(btn.getAttribute('data-delete-group')); }); });
  });
  var sendBtn = $('#group-message-send');
  if(sendBtn) sendBtn.addEventListener('click', function(){
    var input = $('#group-message-input');
    communityPostGroupMessage(state.communityActiveGroupId, input.value);
    input.value="";
  });
  var msgInput = $('#group-message-input');
  if(msgInput) msgInput.addEventListener('keydown', function(e){ if(e.key==="Enter"){ communityPostGroupMessage(state.communityActiveGroupId, msgInput.value); msgInput.value=""; } });
  var groupPostBtn = $('#group-post-send');
  if(groupPostBtn) groupPostBtn.addEventListener('click', function(){
    var ta = $('#group-post-text');
    var text = (ta.value||"").trim(); if(!text) return;
    communityCreatePost({ text:text, category:"Reflexión", groupId:state.communityActiveGroupId });
    ta.value=""; renderComunidad();
  });
  wireCommunityPostCards();
  wireCommunityChallengeCards();
  var scrollEl = $('#group-chat-scroll'); if(scrollEl) scrollEl.scrollTop = scrollEl.scrollHeight;
}

/* ---- Mensajería privada ---- */
function communityDmBubbleHTML(m){
  var mine = m.senderId===myUid();
  return '<div class="dm-bubble '+(mine?'mine':'theirs')+'">'+esc(m.text)+'<div class="dm-time">'+fmtTime((m.createdAt||"").slice(11,16))+'</div></div>';
}
function communityMensajesHTML(){
  if(!state.communityDmThreadsLoaded) return '<div class="card"><div class="state-panel"><span class="spinner"></span><p class="sub" style="margin:0;">Cargando mensajes…</p></div></div>';
  if(!state.me.id) return '<div class="card community-empty-cta"><p class="sub" style="margin:0;">Necesitas una identidad en este enlace para enviar mensajes privados.</p></div>';
  var convos = communityMyConversations();
  var active = state.communityActiveConvUid;
  var html = '<div class="card">';
  html += '<h2>Conversaciones</h2>';
  html += '<div class="row" style="margin:10px 0;"><input type="text" id="dm-search" placeholder="Buscar a alguien para escribirle…" style="flex:1;border:1px solid var(--border);border-radius:var(--radius-sm);padding:8px 10px;"></div>';
  html += '<div id="dm-search-results"></div>';
  if(!convos.length){ html += '<p class="sub">Todavía no tienes conversaciones. Busca a alguien arriba para escribirle.</p>'; }
  else {
    convos.forEach(function(c){
      var other = communityDisplayFor(c.otherUid);
      html += '<div class="conv-row'+(active===c.otherUid?' active':'')+'" data-open-conv="'+c.otherUid+'">'+
        (other.avatarUrl?('<img class="avatar" src="'+other.avatarUrl+'" alt="">'):'<span class="avatar"></span>')+
        '<div class="conv-preview"><div class="conv-name">'+esc(other.name||"Alguien")+'</div><div class="conv-snippet">'+esc(c.lastMessageText||"")+'</div></div>'+
      '</div>';
    });
  }
  html += '</div>';
  if(active){
    var otherP = communityDisplayFor(active);
    var thread = communityThreadFor(active);
    html += '<div class="card"><h2>'+esc(otherP.name||"Conversación")+'</h2>'+
      '<div class="dm-thread" id="dm-thread-scroll">'+((thread&&thread.messages)||[]).map(function(m){ return communityDmBubbleHTML(m); }).join('')+'</div>'+
      '<div class="comment-add-row" style="margin-top:10px;"><input type="text" id="dm-input" placeholder="Escribe un mensaje…"><button type="button" class="btn primary" id="dm-send">'+iconSVG('send',14)+'</button></div>'+
    '</div>';
  }
  return html;
}
function wireCommunityMensajes(){
  $all('[data-open-conv]').forEach(function(row){
    row.addEventListener('click', function(){ state.communityActiveConvUid = row.getAttribute('data-open-conv'); renderComunidad(); });
  });
  var searchInput = $('#dm-search');
  if(searchInput){
    var doSearch = debounce(function(){
      var q = searchInput.value||"";
      if(!state.userApi) return;
      state.userApi.search(q).then(function(results){
        var box = $('#dm-search-results'); if(!box) return;
        box.innerHTML = results.filter(function(p){return !p.isMe;}).map(function(p){
          return '<button type="button" class="share-source-btn" data-start-conv="'+p.id+'" style="width:100%;margin-top:4px;">'+(p.avatarUrl?('<img class="avatar sm" src="'+p.avatarUrl+'">'):'')+'<span>'+esc(p.name||"Alguien")+'</span></button>';
        }).join('');
        $all('[data-start-conv]', box).forEach(function(btn){
          btn.addEventListener('click', function(){ state.communityActiveConvUid = btn.getAttribute('data-start-conv'); renderComunidad(); });
        });
      }).catch(function(){});
    }, 250);
    searchInput.addEventListener('input', doSearch);
    searchInput.addEventListener('focus', doSearch);
  }
  var sendBtn = $('#dm-send');
  if(sendBtn) sendBtn.addEventListener('click', function(){
    var input = $('#dm-input');
    communitySendDm(state.communityActiveConvUid, input.value);
    input.value="";
  });
  var dmInput = $('#dm-input');
  if(dmInput) dmInput.addEventListener('keydown', function(e){ if(e.key==="Enter"){ communitySendDm(state.communityActiveConvUid, dmInput.value); dmInput.value=""; } });
  var scrollEl = $('#dm-thread-scroll'); if(scrollEl) scrollEl.scrollTop = scrollEl.scrollHeight;
}

/* ---- Notificaciones: sección propia de nivel superior, totalmente separada de
   Comunidad — solo logros propios (XP, subir de nivel, insignias), nunca actividad
   social. Se puede borrar cada una (sin perderla: pasa a "Eliminadas") y restaurarla. ---- */
function communityNotifRowHTML(n){
  var delBtn = '<button type="button" class="post-util-btn" data-notif-del="'+esc(n.id)+'" aria-label="Eliminar" title="Eliminar">'+iconSVG('trash',15)+'</button>';
  var restoreBtn = '<button type="button" class="btn ghost" data-notif-restore="'+esc(n.id)+'" style="padding:4px 10px;">'+iconSVG('check',13)+'<span>Restaurar</span></button>';
  if(n.type==="reto" && n.refId){ var rr = rtById(n.refId); if(rr) return rtNotifRowHTML(n, rr, n.deleted ? restoreBtn : delBtn); }
  return '<div class="notif-row gam-notif'+(n.read?'':' unread')+'">'+
    '<span class="notif-dot'+(n.read?' read':'')+'"></span>'+
    '<span class="avatar sm gam-notif-icon">'+iconSVG(n.icon||'trophy',16)+'</span>'+
    '<div style="flex:1;"><div style="font-size:13.5px;">'+esc(n.text||"")+'</div><div class="comment-meta">'+fmtDateTimeShort(n.createdAt)+'</div></div>'+
    (n.deleted ? restoreBtn : delBtn)+
  '</div>';
}
function renderNotificaciones(){
  var elapsed = state.subscribeStartedAt ? (Date.now()-state.subscribeStartedAt) : 0;
  if(!state.communityNotificationsLoaded){
    $("#main").innerHTML = sectionTitleHTML("Notificaciones","Tus retos y tus logros: EXP, niveles e insignias.") + loadingOrStuckCard("Notificaciones", elapsed<=10000);
    var rb0 = $('#retry-db-load'); if(rb0) rb0.addEventListener('click', function(){ initDb(); });
    setTimeout(function(){ if(state.activeTab==="notificaciones" && !state.communityNotificationsLoaded) renderNotificaciones(); }, 2000);
    return;
  }
  var all = (state.communityNotifications.items||[]).filter(function(n){ return n.fromUid==="__gam__"; }).slice().sort(function(a,b){return (b.createdAt||"").localeCompare(a.createdAt||"");});
  var items = all.filter(function(n){ return state.notifTrashView ? !!n.deleted : !n.deleted; });
  var trashCount = all.filter(function(n){ return n.deleted; }).length;
  var html = sectionTitleHTML("Notificaciones","Tus retos y tus logros: EXP, niveles e insignias.");
  html += '<div class="card">';
  html += '<div class="row between" style="margin-bottom:10px;">'+
    '<button type="button" class="btn ghost" id="notif-trash-toggle">'+(state.notifTrashView ? (iconSVG('chevronLeft',13)+'<span>Volver</span>') : (iconSVG('trash',13)+'<span>Eliminadas'+(trashCount?' ('+trashCount+')':'')+'</span>'))+'</button>'+
    (!state.notifTrashView && communityUnreadCount()>0 ? '<button type="button" class="btn ghost" id="notif-mark-read">Marcar todo como leído</button>' : '')+
  '</div>';
  if(!items.length){
    html += '<div class="community-empty-cta">'+iconSVG('bell',28)+'<p class="sub" style="margin-top:8px;">'+(state.notifTrashView ? "No tienes notificaciones eliminadas." : "Todavía no tienes notificaciones.")+'</p></div>';
  } else {
    items.forEach(function(n){ html += communityNotifRowHTML(n); });
  }
  html += '</div>';
  $("#main").innerHTML = html;
  var toggleBtn = $('#notif-trash-toggle');
  if(toggleBtn) toggleBtn.addEventListener('click', function(){ state.notifTrashView = !state.notifTrashView; renderNotificaciones(); });
  var delBtns = $all('[data-notif-del]');
  delBtns.forEach(function(btn){ btn.addEventListener('click', function(){ communityNotifSetDeleted(btn.getAttribute('data-notif-del'), true); }); });
  var restoreBtns = $all('[data-notif-restore]');
  restoreBtns.forEach(function(btn){ btn.addEventListener('click', function(){ communityNotifSetDeleted(btn.getAttribute('data-notif-restore'), false); }); });
  var btn = $('#notif-mark-read');
  if(btn) btn.addEventListener('click', communityMarkAllNotificationsRead);
  rtWireActions();
}

/* ---- Perfil de comunidad (propio o ajeno) ---- */
function communityPerfilHTML(){
  var uid = state.communityViewProfileUid || myUid();
  if(!uid){
    return '<div class="card community-empty-cta"><p class="sub" style="margin:0;">Necesitas una identidad en este enlace para tener un perfil de comunidad.</p></div>';
  }
  var viewingSelf = uid===myUid();
  var display = communityDisplayFor(uid);
  var profile = state.communityProfiles[uid] || defaultCommunityProfile();
  var stats = communityStatsFor(uid);
  var badges = communityBadgesFor(stats);

  var headCard = '<div class="card"><div class="profile-header">'+
    (display.avatarUrl?('<img class="avatar lg" src="'+display.avatarUrl+'" alt="">'):'<span class="avatar lg"></span>')+
    '<div style="flex:1;min-width:0;">'+
      '<h2 style="margin-bottom:2px;">'+esc(display.name||"Alguien")+(viewingSelf?' <span class="sub" style="font-size:12px;">(tú)</span>':'')+'</h2>'+
      (profile.bio?('<p class="sub" style="margin:0 0 6px;">'+esc(profile.bio)+'</p>'):'')+
      '<div class="profile-stats">'+
        '<div class="profile-stat"><span class="n">'+stats.posts+'</span><span class="l">Publicaciones</span></div>'+
        '<div class="profile-stat"><span class="n">'+stats.followers+'</span><span class="l">Seguidores</span></div>'+
        '<div class="profile-stat"><span class="n">'+stats.following+'</span><span class="l">Siguiendo</span></div>'+
        '<div class="profile-stat"><span class="n">'+stats.challengesCompleted+'</span><span class="l">Retos logrados</span></div>'+
      '</div>'+
      ((!viewingSelf && myUid()) ? ('<div class="row wrap" style="margin-top:12px;gap:8px;">'+
        '<button type="button" class="btn'+(communityIsFollowing(uid)?' danger':' primary')+'" data-follow-toggle="'+uid+'">'+(communityIsFollowing(uid)?"Dejar de seguir":"Seguir")+'</button>'+
        '<button type="button" class="btn" data-message-user="'+uid+'">'+iconSVG('mail',14)+'<span>Mensaje</span></button>'+
        '<button type="button" class="btn ghost" data-block-user="'+uid+'">'+(communityIsBlocked(uid)?"Desbloquear":"Bloquear")+'</button>'+
      '</div>') : "")+
      (profile.interests?('<div class="sub" style="margin-top:10px;"><b>Intereses:</b> '+esc(profile.interests)+'</div>'):'')+
      (profile.personalGoals?('<div class="sub" style="margin-top:2px;"><b>Objetivos:</b> '+esc(profile.personalGoals)+'</div>'):'')+
    '</div>'+
  '</div></div>';

  var editCard = "";
  if(viewingSelf){
    var ints = String(profile.interests||"").split(",").map(function(x){ return x.trim(); }).filter(Boolean);
    var bioLen = String(profile.bio||"").length;
    editCard = '<section class="card cpe">'+
      '<header class="cpe-head"><div><span class="cpe-k">'+iconSVG('user',13)+'<span>Perfil público</span></span><h2>Editar mi perfil</h2>'+
        '<p class="sub">Esto es lo que ven los demás miembros de la comunidad cuando abren tu perfil.</p></div>'+
        '<span class="cpe-saved">'+configSavedBadgeHTML("communityProfile")+'</span></header>'+
      '<div class="cpe-grid">'+
        '<div class="cpe-form">'+
          '<div class="cpe-photo">'+(tvMyAvatar() ? '<img src="'+esc(tvMyAvatar())+'" alt="">' : '<span class="cpe-photo-ph">'+esc(String(display.name||"?").charAt(0).toUpperCase())+'</span>')+
            '<div><b>Foto de perfil</b><p class="sub">Se cambia en Configuración › Mi perfil y aparece en todas tus publicaciones.</p>'+
            '<button type="button" class="btn ghost" data-cpe-photo>'+iconSVG('edit',13)+'<span>'+(tvMyAvatar()?'Cambiar foto':'Subir foto')+'</span></button></div></div>'+
          '<label class="cpe-field"><span class="cpe-l">Sobre ti</span><span class="cpe-h">Una o dos frases: quién eres y qué te trae a The Value.</span>'+
            '<textarea id="cp-bio" maxlength="260" rows="4" placeholder="Ej. Padre de dos, emprendedor y aprendiendo a vivir con más calma.">'+esc(profile.bio)+'</textarea>'+
            '<span class="cpe-count" id="cp-bio-n">'+bioLen+'/260</span></label>'+
          '<label class="cpe-field"><span class="cpe-l">Intereses</span><span class="cpe-h">Sepáralos con comas. Ayudan a otros a encontrar afinidades contigo.</span>'+
            '<input type="text" id="cp-interests" maxlength="200" value="'+esc(profile.interests)+'" placeholder="Ej. meditación, running, lectura">'+
            '<span class="cpe-chips" id="cp-int-chips">'+ints.map(function(t){ return '<span class="cpe-chip">'+esc(t)+'</span>'; }).join('')+'</span></label>'+
          '<label class="cpe-field"><span class="cpe-l">Objetivos personales</span><span class="cpe-h">Lo que quieres conseguir este año. La comunidad puede apoyarte.</span>'+
            '<textarea id="cp-goals" maxlength="300" rows="3" placeholder="Ej. Meditar cada día y correr mi primera media maratón.">'+esc(profile.personalGoals)+'</textarea></label>'+
        '</div>'+
        '<aside class="cpe-prev"><span class="cpe-k">'+iconSVG('eye',13)+'<span>Así te ven</span></span>'+
          '<div class="cpe-prev-card">'+
            '<div class="cpe-prev-top">'+(tvMyAvatar() ? '<img src="'+esc(tvMyAvatar())+'" alt="">' : '<span class="cpe-photo-ph">'+esc(String(display.name||"?").charAt(0).toUpperCase())+'</span>')+
              '<div><b>'+esc(display.name||"")+'</b><small>'+stats.posts+' publicaciones · '+stats.followers+' seguidores</small></div></div>'+
            '<p class="cpe-prev-bio" id="cp-prev-bio">'+(profile.bio ? esc(profile.bio) : '<i>Tu presentación aparecerá aquí.</i>')+'</p>'+
            '<div class="cpe-chips" id="cp-prev-ints">'+ints.map(function(t){ return '<span class="cpe-chip">'+esc(t)+'</span>'; }).join('')+'</div>'+
            '<p class="cpe-prev-goal" id="cp-prev-goal">'+(profile.personalGoals ? '<b>Objetivo:</b> '+esc(profile.personalGoals) : '')+'</p>'+
          '</div></aside>'+
      '</div>'+
      '<footer class="cpe-foot"><span class="sub">'+iconSVG('shield',13)+' Tu correo y tus datos personales nunca se muestran en la comunidad.</span>'+
        '<button type="button" class="btn primary" id="cp-save">'+iconSVG('check',14)+'<span>Guardar perfil</span></button></footer>'+
    '</section>';
    editCard += '<section class="card cpe cpe-share"><header class="cpe-head"><div><span class="cpe-k">'+iconSVG('trophy',13)+'<span>Compartir mi progreso</span></span><h2>Sugerencias para compartir</h2>'+
      '<p class="sub">Elige qué secciones te sugerimos al pulsar «Compartir mi progreso». Siempre podrás revisar el texto antes de publicar.</p></div></header>'+
      '<div class="cpe-toggles">'+COMMUNITY_SHARE_SOURCES.map(function(s){ return configToggleHTML(s.label, "", "share_"+s.id, !!(profile.shareDefaults&&profile.shareDefaults[s.id])); }).join('')+'</div>'+
    '</section>';
  }

  var badgesCard = '<div class="card"><h2>Insignias</h2><p class="sub">Calculadas a partir de tu actividad real en la Comunidad.</p>'+
    '<div class="badge-grid">'+COMMUNITY_BADGES.map(function(b){
      var earned = badges.indexOf(b.id)>=0;
      return '<div class="badge-tile'+(earned?' earned':'')+'" title="'+esc(b.desc)+'">'+tvMedalHTML({rarity:'comunidad', icon:b.icon}, {size:48, locked:!earned, lock:false})+'<span class="b-label">'+esc(b.label)+'</span></div>';
    }).join('')+
  '</div></div>';

  var modCard = "";
  if(viewingSelf && state.me.canEdit){
    modCard = '<div class="card" id="community-mod-panel"><h2>'+iconSVG('shield',16)+' Panel de moderación</h2><p class="sub">Reportes recibidos sobre publicaciones, comentarios o personas. Solo las personas con rol de editor/propietario pueden verlos.</p><div id="community-mod-list" class="sub">Cargando reportes…</div></div>';
  }

  var theirPosts = state.communityPosts.filter(function(p){return p.authorId===uid;}).sort(function(a,b){return (b.createdAt||"").localeCompare(a.createdAt||"");});
  var postsCard = '<h2 class="section-title">Publicaciones'+(viewingSelf?' mías':'')+'</h2>';
  if(!theirPosts.length){ postsCard += '<div class="card community-empty-cta"><p class="sub" style="margin:0;">Todavía no hay publicaciones.</p></div>'; }
  else { theirPosts.forEach(function(p){ postsCard += communityPostCardHTML(p); }); }

  return headCard + editCard + badgesCard + modCard + postsCard;
}
function wireCommunityPerfil(){
  var ph = $('[data-cpe-photo]'); if(ph) ph.addEventListener('click', function(){ state.activeTab = "config"; state.configSection = "perfil"; renderAll(); window.scrollTo(0, 0); });
  var bioEl = $('#cp-bio'), intEl = $('#cp-interests'), goalEl = $('#cp-goals');
  function chips(v){ return String(v||"").split(",").map(function(x){ return x.trim(); }).filter(Boolean).map(function(t){ return '<span class="cpe-chip">'+esc(t)+'</span>'; }).join(''); }
  if(bioEl) bioEl.addEventListener('input', function(){ var n = $('#cp-bio-n'); if(n) n.textContent = bioEl.value.length+'/260'; var pv = $('#cp-prev-bio'); if(pv) pv.innerHTML = bioEl.value.trim() ? esc(bioEl.value) : '<i>Tu presentación aparecerá aquí.</i>'; });
  if(intEl) intEl.addEventListener('input', function(){ var c = chips(intEl.value); var a = $('#cp-int-chips'), b = $('#cp-prev-ints'); if(a) a.innerHTML = c; if(b) b.innerHTML = c; });
  if(goalEl) goalEl.addEventListener('input', function(){ var pv = $('#cp-prev-goal'); if(pv) pv.innerHTML = goalEl.value.trim() ? '<b>Objetivo:</b> '+esc(goalEl.value) : ''; });
  var saveBtn = $('#cp-save');
  if(saveBtn) saveBtn.addEventListener('click', function(){
    var mp = myCommunityProfile() || defaultCommunityProfile();
    var shareDefaults = Object.assign({}, mp.shareDefaults);
    COMMUNITY_SHARE_SOURCES.forEach(function(s){
      var el = $('[data-cfg-toggle="share_'+s.id+'"]');
      if(el) shareDefaults[s.id] = el.checked;
    });
    saveMyCommunityProfile({
      bio: ($('#cp-bio').value||"").trim(),
      interests: ($('#cp-interests').value||"").trim(),
      personalGoals: ($('#cp-goals').value||"").trim(),
      shareDefaults: shareDefaults
    });
    renderComunidad();
  });
  // Mismo arreglo que en Configuración → Mi perfil: sin esto, el refresco automático de
  // datos cada 15s podía borrar en silencio lo escrito aquí antes de pulsar "Guardar perfil".
  [["cp-bio","bio"],["cp-interests","interests"],["cp-goals","personalGoals"]].forEach(function(pair){
    var el = $('#'+pair[0]);
    if(!el) return;
    el.addEventListener('input', debounce(function(){
      var uid = myUid(); if(!uid) return;
      var current = state.communityProfiles[uid] || defaultCommunityProfile();
      var updated = Object.assign({}, current, {_localUpdatedAt: Date.now()});
      updated[pair[1]] = el.value;
      state.communityProfiles[uid] = updated;
    }, 400));
  });
  $all('[data-follow-toggle]').forEach(function(btn){
    btn.addEventListener('click', function(){ communityToggleFollow(btn.getAttribute('data-follow-toggle')); });
  });
  $all('[data-message-user]').forEach(function(btn){
    btn.addEventListener('click', function(){
      state.communityActiveConvUid = btn.getAttribute('data-message-user');
      state.communitySubtab = "mensajes";
      renderComunidad();
    });
  });
  $all('[data-block-user]').forEach(function(btn){
    btn.addEventListener('click', function(){ communityToggleBlock(btn.getAttribute('data-block-user')); renderComunidad(); });
  });
  wireCommunityPostCards();
  var modList = $('#community-mod-list');
  if(modList && state.db){
    state.db.collection("communityReports").limit(200).get().then(function(snap){
      var reports = snap.docs.map(function(d){ var v=Object.assign({},d.data()); v.id=d.id; return v; }).filter(function(r){return r.status==="pendiente";});
      if(!reports.length){ modList.textContent = "No hay reportes pendientes."; return; }
      modList.innerHTML = reports.map(function(r){
        var reporter = communityDisplayFor(r.reporterId);
        return '<div class="moderation-row"><div style="flex:1;"><b>'+esc(reporter.name||"Alguien")+'</b> reportó '+esc(r.targetType)+' <span class="mono">'+esc(r.targetId)+'</span>'+(r.reason?(' — "'+esc(r.reason)+'"'):'')+'<div class="comment-meta">'+fmtDateTimeShort(r.createdAt)+'</div></div>'+
          '<button type="button" class="btn ghost" data-resolve-report="'+r.id+'">Marcar resuelto</button></div>';
      }).join('');
      $all('[data-resolve-report]', modList).forEach(function(btn){
        btn.addEventListener('click', function(){
          var id = btn.getAttribute('data-resolve-report');
          state.db.collection("communityReports").doc(id).update({status:"resuelto"}).then(function(){ wireCommunityPerfil(); }).catch(function(){});
        });
      });
    }).catch(function(){ modList.textContent = "No se pudieron cargar los reportes."; });
  }
}

function renderCuerpo(){
  switch(state.cuerpoSubtab){
    case "ejercicios": renderEjercicios(); break;
    case "alimentacion": renderAlimentacion(); break;
    case "sueno": renderSueno(); break;
    case "inicio": renderCuerpoInicio(); break;
    default: renderFisico();
  }
}
function renderCuerpoInicio(){
  var cards = [
    {id:"fisico", icon:"dumbbell", title:"Físico", desc:"Registra tus entrenamientos y sigue tu evolución corporal con medidas."},
    {id:"ejercicios", icon:"timer", title:"Ejercicios", desc:"Rutinas para hombre y mujer con temporizador, contador de repeticiones y calorías."},
    {id:"alimentacion", icon:"utensils", title:"Nutrición", desc:"Tus calorías y macros del día, planes de comidas, recetas con fotos y consejos."},
    {id:"sueno", icon:"moon", title:"Sueño", desc:"Registra cuántas horas dormiste y la calidad de tu descanso cada noche."}
  ];
  $("#main").innerHTML = sectionTitleHTML("Cuerpo","Cuerpo reúne todo lo relacionado con tu físico: tus entrenamientos y rutinas guiadas, la evolución de tus medidas, tu nutrición y tu descanso. Elige una sección para empezar.") +
    moduleLandingGridHTML(cards).replace('class="landing-grid"', 'class="landing-grid is-4"');
  wireModuleLanding("cuerpoSubtab");
}
/* ---------- Inicio: portada con las categorías, a modo de guía de uso ---------- */
var HOME_CARDS = [
  {id:"icp", icon:"brain", title:"ICP", desc:"Descubre quién eres, define tu propósito y eleva tu nivel de conciencia."},
  {id:"diario", icon:"calendar", title:"Tareas diarias", desc:"Construye hábitos que transformen tu día a día."},
  {id:"retos", icon:"flag", title:"Retos diarios", desc:"Supera tus límites y desafíate a ser mejor cada día."},
  {id:"cuerpo", icon:"activity", title:"Cuerpo", desc:"Entrena, cuida tu cuerpo y mide tu evolución física."},
  {id:"evolucion", icon:"trophy", title:"Mi evolución", desc:"Visualiza tus avances y descubre hasta dónde puedes llegar."},
  {id:"analisis", icon:"target", title:"Análisis", desc:"La IA revela patrones y comportamientos que quizás no estás viendo."},
  {id:"comunidad", icon:"users", title:"Comunidad", desc:"Comparte tu camino y crece junto a otros."}
];
/* Ilustraciones vectoriales propias (SVG inline, sin fotos externas) para el espacio 16:9
   de cada tarjeta de Inicio — una escena simple por categoría, coloreada con las mismas
   variables de acento que usa el resto de la app (se adaptan solas a modo claro/oscuro). */
var HOME_CARD_ILLUSTRATIONS = {
  icp: '<svg class="home-card-illustration" viewBox="0 0 160 90" preserveAspectRatio="xMidYMid slice" xmlns="http://www.w3.org/2000/svg">'+
    '<rect width="160" height="90" fill="var(--accent-soft)"/>'+
    '<g fill="none" stroke="var(--accent)" stroke-width="3" stroke-linecap="round">'+
      '<circle cx="80" cy="45" r="22"/>'+
      '<circle cx="80" cy="45" r="10"/>'+
      '<path d="M80 13v8M80 69v8M48 45h8M104 45h8M57.7 22.7l5.7 5.7M96.6 61.6l5.7 5.7M57.7 67.3l5.7-5.7M96.6 28.4l5.7-5.7"/>'+
    '</g>'+
    '<path d="M118 20l2.6 5.8L127 28l-6.4 2.2L118 36l-2.6-5.8L109 28l6.4-2.2z" fill="var(--accent-2)"/>'+
  '</svg>',
  diario: '<svg class="home-card-illustration" viewBox="0 0 160 90" preserveAspectRatio="xMidYMid slice" xmlns="http://www.w3.org/2000/svg">'+
    '<rect width="160" height="90" fill="var(--gold-soft)"/>'+
    '<rect x="50" y="18" width="60" height="54" rx="7" fill="none" stroke="var(--gold)" stroke-width="3"/>'+
    '<path d="M62 18v-6M98 18v-6" stroke="var(--gold)" stroke-width="3" stroke-linecap="round"/>'+
    '<g stroke="var(--gold)" stroke-width="3" stroke-linecap="round">'+
      '<path d="M58 37l4 4 7-8"/><path d="M75 39h25"/>'+
      '<path d="M58 51l4 4 7-8"/><path d="M75 53h25"/>'+
      '<path d="M58 65l4 4 7-8"/><path d="M75 67h17"/>'+
    '</g>'+
  '</svg>',
  retos: '<svg class="home-card-illustration" viewBox="0 0 160 90" preserveAspectRatio="xMidYMid slice" xmlns="http://www.w3.org/2000/svg">'+
    '<rect width="160" height="90" fill="var(--teal-soft)"/>'+
    '<path d="M30 72 68 24l38 48z" fill="none" stroke="var(--teal)" stroke-width="3" stroke-linejoin="round"/>'+
    '<path d="M68 24v-14" stroke="var(--teal)" stroke-width="3" stroke-linecap="round"/>'+
    '<path d="M68 10l16 7-16 7z" fill="var(--teal)"/>'+
    '<path d="M46 72 60 50M60 50l6 6M60 50l-2 9" fill="none" stroke="var(--teal)" stroke-width="2.4" stroke-linecap="round" stroke-dasharray="1 7"/>'+
  '</svg>',
  cuerpo: '<svg class="home-card-illustration" viewBox="0 0 160 90" preserveAspectRatio="xMidYMid slice" xmlns="http://www.w3.org/2000/svg">'+
    '<rect width="160" height="90" fill="var(--accent-2-soft)"/>'+
    '<g stroke="var(--accent-2)" stroke-width="4" stroke-linecap="round">'+
      '<path d="M46 45h68"/>'+
      '<path d="M40 34v22M52 38v14M108 38v14M120 34v22"/>'+
    '</g>'+
    '<path d="M46 66h20l4-9 7 16 6-11 4 4h17" fill="none" stroke="var(--accent-2)" stroke-width="2.6" stroke-linejoin="round" stroke-linecap="round" opacity=".8"/>'+
  '</svg>',
  evolucion: '<svg class="home-card-illustration" viewBox="0 0 160 90" preserveAspectRatio="xMidYMid slice" xmlns="http://www.w3.org/2000/svg">'+
    '<rect width="160" height="90" fill="var(--accent-soft)"/>'+
    '<g fill="var(--accent)">'+
      '<rect x="42" y="54" width="14" height="20" rx="2"/>'+
      '<rect x="64" y="42" width="14" height="32" rx="2"/>'+
      '<rect x="86" y="30" width="14" height="44" rx="2"/>'+
      '<rect x="108" y="18" width="14" height="56" rx="2"/>'+
    '</g>'+
    '<path d="M115 4l2.6 5.8L124 12l-6.4 2.2L115 20l-2.6-5.8L106 12l6.4-2.2z" fill="var(--accent-2)"/>'+
  '</svg>',
  analisis: '<svg class="home-card-illustration" viewBox="0 0 160 90" preserveAspectRatio="xMidYMid slice" xmlns="http://www.w3.org/2000/svg">'+
    '<rect width="160" height="90" fill="var(--gold-soft)"/>'+
    '<polyline points="38,62 58,46 72,56 94,34 112,42" fill="none" stroke="var(--gold)" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round"/>'+
    '<circle cx="104" cy="56" r="16" fill="none" stroke="var(--gold)" stroke-width="4"/>'+
    '<path d="M115 67l11 11" stroke="var(--gold)" stroke-width="5" stroke-linecap="round"/>'+
    '<path d="M48 26l2 4.6L55 32l-5 1.4L48 38l-2-4.6L41 32l5-1.4z" fill="var(--accent-2)"/>'+
  '</svg>',
  comunidad: '<svg class="home-card-illustration" viewBox="0 0 160 90" preserveAspectRatio="xMidYMid slice" xmlns="http://www.w3.org/2000/svg">'+
    '<rect width="160" height="90" fill="var(--teal-soft)"/>'+
    '<path d="M55 56c9 0 15 7 15 16" fill="none" stroke="var(--teal)" stroke-width="2.6" stroke-linecap="round"/>'+
    '<path d="M105 56c-9 0-15 7-15 16" fill="none" stroke="var(--teal)" stroke-width="2.6" stroke-linecap="round"/>'+
    '<g fill="var(--teal)">'+
      '<circle cx="80" cy="38" r="12"/>'+
      '<path d="M80 52c-11 0-19 8-19 20h38c0-12-8-20-19-20z"/>'+
      '<circle cx="48" cy="48" r="8" opacity=".75"/>'+
      '<path d="M48 58c-7.5 0-13 6-13 15h26c0-9-5.5-15-13-15z" opacity=".75"/>'+
      '<circle cx="112" cy="48" r="8" opacity=".75"/>'+
      '<path d="M112 58c-7.5 0-13 6-13 15h26c0-9-5.5-15-13-15z" opacity=".75"/>'+
    '</g>'+
  '</svg>'
};
/* Tarjetas de la portada de Inicio: espacio reservado 16:9 arriba (con una pequeña
   ilustración vectorial propia por categoría) y título+descripción abajo. Clases
   propias (.home-*), separadas de .landing-card: esta portada es la única pantalla
   que debe verse así — las demás galerías (Diario/Cuerpo/ICP/Evolución) siguen igual. */
var HOME_CARD_PHOTOS = {
  icp: "dev/Assets/ICP.jpg",
  diario: "dev/Assets/Tareas.jpg",
  retos: "dev/Assets/Retos%20diarios.jpg",
  cuerpo: "dev/Assets/Cuerpo.jpg"
};
function homeLandingGridHTML(cards){
  return '<div class="home-grid">'+cards.map(function(c){
    // Si la foto no carga (enlace roto en esta vista), cae al icono en vez de dejar el
    // hueco del ícono de imagen rota del navegador — eso es lo que se veía "de otro tamaño".
    var fallback = HOME_CARD_ILLUSTRATIONS[c.id] || iconSVG('image',28);
    var art = HOME_CARD_PHOTOS[c.id]
      ? '<img src="'+esc(HOME_CARD_PHOTOS[c.id])+'" alt="" onerror="this.style.display=\'none\';this.nextElementSibling.style.display=\'flex\';">'+
        '<span style="display:none;width:100%;height:100%;align-items:center;justify-content:center;">'+fallback+'</span>'
      : fallback;
    return '<a class="home-card" href="#'+esc(c.id)+'">'+
      '<span class="home-card-image" aria-hidden="true">'+art+'</span>'+
      '<span class="home-card-body">'+
        '<span class="home-card-title">'+esc(c.title)+'</span>'+
        '<span class="home-card-desc">'+esc(c.desc)+'</span>'+
      '</span>'+
    '</a>';
  }).join('')+'</div>';
}
var HOME_MAIN_CARD_IDS = ["icp","diario","retos","cuerpo"];
/* Destacado: carrusel de tarjetas promocionales grandes, con flechas + puntos — mismo
   patrón visual que un carrusel tipo Mindvalley, pero promocionando secciones reales
   de la propia app (nada de copys inventados sobre terceros). */
var HOME_FEATURED = [
  {id:"icp", kicker:"ICP", title:"Descubre y diseña tu propósito", desc:"16 lecciones para definir qué quieres vivir, en quién quieres convertirte y qué quieres aportar.", cta:"Empezar ahora", bg:"linear-gradient(135deg,#7A3FB0 0%,#C8566F 100%)"},
  {id:"retos", kicker:"RETOS", title:"Supera tus límites cada día", desc:"Acepta retos reales ligados a tus propios datos, o crea uno a tu medida.", cta:"Ver retos", bg:"linear-gradient(135deg,#F07A27 0%,#D9475A 100%)"},
  {id:"analisis", kicker:"ANÁLISIS", title:"Tu espejo personal con IA", desc:"Patrones y comportamientos sobre tu propio progreso que quizás no estás viendo.", cta:"Explorar", bg:"linear-gradient(135deg,#2A2140 0%,#6D4399 55%,#C8566F 100%)"}
];
function homeFeaturedCarouselHTML(){
  return '<div class="home-featured-section">'+
    '<h2 class="home-featured-heading">Destacado</h2>'+
    '<div class="home-featured-wrap">'+
      '<div class="home-featured-row" id="featured-row">'+tvHomeFeatured().map(function(f){
        return '<a href="'+esc(f.link || ('#'+f.id))+'" class="home-featured-card" style="background:'+f.bg+';">'+
          '<span class="home-featured-kicker">'+esc(f.kicker)+'</span>'+
          '<span class="home-featured-title">'+esc(f.title)+'</span>'+
          '<span class="home-featured-desc">'+esc(f.desc)+'</span>'+
          '<span class="home-featured-cta">'+esc(f.cta)+'</span>'+
        '</a>';
      }).join('')+'</div>'+
    '</div>'+
    '<div class="home-featured-controls">'+
      '<button type="button" class="home-featured-arrow left" id="featured-prev" aria-label="Anterior">'+iconSVG('chevronLeft',18)+'</button>'+
      '<div class="home-featured-dots" id="featured-dots">'+tvHomeFeatured().map(function(_,i){ return '<button type="button" class="home-featured-dot'+(i===0?' active':'')+'" data-featured-dot="'+i+'" aria-label="Ir a la tarjeta '+(i+1)+'"></button>'; }).join('')+'</div>'+
      '<button type="button" class="home-featured-arrow right" id="featured-next" aria-label="Siguiente">'+iconSVG('chevronRight',18)+'</button>'+
    '</div>'+
  '</div>';
}
function wireHomeFeatured(){
  var row = $('#featured-row');
  if(!row) return;
  function cardStep(){ var c = row.querySelector('.home-featured-card'); return c ? c.offsetWidth+18 : 300; }
  var prevBtn = $('#featured-prev'), nextBtn = $('#featured-next');
  if(prevBtn) prevBtn.addEventListener('click', function(){ row.scrollBy({left:-cardStep(), behavior:'smooth'}); });
  if(nextBtn) nextBtn.addEventListener('click', function(){ row.scrollBy({left:cardStep(), behavior:'smooth'}); });
  $all('[data-featured-dot]').forEach(function(dot){
    dot.addEventListener('click', function(){ row.scrollTo({left: cardStep()*(+dot.getAttribute('data-featured-dot')), behavior:'smooth'}); });
  });
  row.addEventListener('scroll', debounce(function(){
    var idx = Math.max(0, Math.min(HOME_FEATURED.length-1, Math.round(row.scrollLeft / cardStep())));
    $all('.home-featured-dot').forEach(function(d,i){ d.classList.toggle('active', i===idx); });
  }, 80));
}
/* Banner promocional de ancho completo (patrón "gran banner con CTA"), apuntando a
   Mi evolución — refuerza la narrativa de los 300 días con una llamada a la acción. */
function homePromoBannerHTML(){
  var pr = tvHomePromo();
  return '<a href="'+esc(pr.link)+'" class="home-promo-banner"'+(/^https?:/i.test(pr.link)?' target="_blank" rel="noopener"':'')+'>'+
    '<div class="home-promo-kicker">'+esc(pr.kicker)+'</div>'+
    '<h2 class="home-promo-title">'+esc(pr.title)+'</h2>'+
    '<p class="home-promo-desc">'+esc(pr.desc)+'</p>'+
    '<span class="btn-pill-cta">'+esc(pr.cta)+'</span>'+
  '</a>';
}
function homeGreetingHTML(){
  return '<div class="card icp-greeting-card">'+
    '<h1 class="icp-greeting-title">Hola, '+esc(profileDisplayName())+'</h1>'+
    '<p class="sub" style="margin:6px 0 0;">Esto es lo que te espera hoy en tu camino de 300 días.</p>'+
    '<div class="text-tabs" style="padding:0;margin-top:18px;">'+HOME_SUBTABS.map(function(t){
      return '<button type="button" class="text-tab'+(state.homeSubtab===t.id?' active':'')+'" data-home-subtab="'+t.id+'">'+esc(t.label)+'</button>';
    }).join('')+'</div>'+
  '</div>';
}
function wireHomeGreeting(){
  $all('[data-home-subtab]').forEach(function(btn){
    btn.addEventListener('click', function(){ state.homeSubtab = btn.getAttribute('data-home-subtab'); renderHome(); });
  });
}
/* Actividad reciente: reutiliza el buzón de notificaciones propias que ya alimenta cada
   módulo al otorgar XP (communityNotifications.items con fromUid==="__gam__") — así "lo
   último que hiciste" queda conectado de verdad a toda la app, sin inventar un registro
   paralelo. Si todavía no cargó o no hay nada, la sección simplemente no aparece. */
function homeRecentActivityItems(n){
  if(!state.communityNotificationsLoaded) return null;
  var items = (state.communityNotifications.items||[]).filter(function(x){ return x.fromUid==="__gam__"; })
    .slice().sort(function(a,b){ return (b.createdAt||"").localeCompare(a.createdAt||""); });
  return items.slice(0, n||5);
}
function homeActivityRowHTML(n){
  return '<div class="notif-row read" style="cursor:default;">'+
    '<span class="avatar sm gam-notif-icon">'+iconSVG(n.icon||'sparkles',16)+'</span>'+
    '<div style="flex:1;"><div style="font-size:13.5px;">'+esc(n.text||"")+'</div><div class="comment-meta">'+fmtDateTimeShort(n.createdAt)+'</div></div>'+
  '</div>';
}
function homeRecentActivityHTML(){
  var items = homeRecentActivityItems(5);
  if(!items || !items.length) return '';
  return '<div class="home-spaces-section">'+
    '<h2 class="home-featured-heading">Actividad reciente</h2>'+
    '<div class="card"><div class="stack">'+items.map(homeActivityRowHTML).join('')+'</div></div>'+
    '<div class="row" style="justify-content:flex-end;margin-top:8px;">'+
      '<button type="button" class="btn ghost" data-home-ver-actividad>Ver toda tu actividad</button>'+
    '</div>'+
  '</div>';
}
function wireHomeRecentActivity(){
  var btn = $('[data-home-ver-actividad]');
  if(btn) btn.addEventListener('click', function(){ state.homeSubtab="actividad"; renderHome(); });
}
/* Vista completa de "Actividad" — pestaña propia del encabezado de Inicio (HOME_SUBTABS),
   mismo buzón que la vista previa de la portada, sin tope de 5. */
function homeActividadHTML(){
  var items = homeRecentActivityItems(200);
  if(!items){
    return '<div class="card"><div class="state-panel"><span class="spinner"></span><p class="sub" style="margin:0;">Cargando tu actividad…</p></div></div>';
  }
  if(!items.length){
    return '<div class="card community-empty-cta">'+iconSVG('activity',28)+'<p class="sub" style="margin-top:8px;">Todavía no tienes actividad registrada — empieza por cualquiera de tus espacios.</p></div>';
  }
  return '<div class="card"><div class="stack">'+items.map(homeActivityRowHTML).join('')+'</div></div>';
}
function renderHome(){
  /* El saludo vive en la cabecera (tvRenderPageHead), a la izquierda de la fecha. */
  if(state.homeSubtab==="actividad"){
    $("#main").innerHTML = '<section class="tv-dash tv-dash-single" aria-label="Tu actividad">'+
      '<div class="card tv-c tv-tablecard tv-a-table">'+tvActivityTableHTML(homeRecentActivityItems(200), true)+'</div></section>';
    wireActivityTable($("#main"));
    return;
  }
  $("#main").innerHTML = tvTrialBannerHTML()+tvAnnouncementsHTML()+tvOnbHomeHTML()+tvHomeReminderHTML()+tvHomeQuickHTML()+homeDashboardHTML()+tvHomeWeekHTML()+homeFeaturedCarouselHTML()+homePromoBannerHTML();
  wireHomeDashboard();
  wireHomeFeatured();
}

