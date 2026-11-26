/* ---- Abrir, pintar y moverse ---- */
function onbOpen(at){
  if(!myUid() || !state.settings) return;
  var d = state.onboarding = state.onboarding || {};
  if(!d.startedAt) d.startedAt = nowISO();
  if(d.nutriPre===undefined) d.nutriPre = !!state.nutriProfile;
  onbPrefill();
  var start = at || (d.completedAt ? onbFirstOf("perfil") : (d.at || "intro"));
  if(onbIdx(start)<0) start = "intro";
  state.onbAt = start; state.onbDir = 0; state.onbFinishing = false;
  var card = tvModalOpen('<div class="onb" id="onb"></div>', {wide:true, onClose:onbOnClose});
  if(tvModalState.el) tvModalState.el.classList.add('onb-modal');
  var x = card.querySelector('.tv-modal-x'); if(x){ x.setAttribute('aria-label', 'Seguir más tarde'); x.setAttribute('title', 'Seguir más tarde'); }
  var root = card.querySelector('#onb');
  root.addEventListener('click', function(e){
    var s = e.target.closest ? e.target.closest('[data-onb-sug]') : null; if(!s) return;
    var u = s.getAttribute('data-onb-sug'), inp = root.querySelector('[data-onb-uname]');
    if(inp){ inp.value = u; onbSet("username", u); onbUnameCheck(u); inp.focus(); }
  });
  onbRender();
}
function onbOnClose(){
  if(!state.onbFinishing){ tvLSSet(onbLaterKey(), String(Date.now())); onbPersist(); }
  state.onbFinishing = false;
  /* Repinta todo (también el saludo de la cabecera, por si cambiaste tu nombre). */
  if(state.activeTab==="home" || state.activeTab==="config") renderAll();
}
function onbRailHTML(cur){
  var curStep = (ONB_SCREENS.filter(function(s){ return s.id===cur; })[0]||{}).step, curN = onbStepNum(curStep), fin = cur==="fin";
  var reached = onbDoc().maxAt || 0;
  return '<aside class="onb-rail" aria-label="Pasos de la bienvenida">'+
    '<p class="onb-rail-t">Tu punto de partida</p>'+
    '<ol class="onb-rail-steps">'+ONB_STEPS.map(function(s, i){
      var n = i+1, now = n===curN, done = !now && (fin || (curN && n<curN) || onbDone());
      var can = onbIdx(onbFirstOf(s.id))<=reached && !now;
      return '<li class="'+(done?'is-done':'')+(now?' is-now':'')+'"'+(now?' aria-current="step"':'')+'>'+
        '<button type="button" data-onb-goto="'+onbFirstOf(s.id)+'"'+(can?'':' disabled')+'>'+
          '<span class="onb-rail-ic" aria-hidden="true">'+(done ? iconSVG('check',15) : iconSVG(s.icon,15))+'</span>'+
          '<span class="onb-rail-tx"><b>'+esc(s.label)+'</b><small>'+(done ? 'Listo' : (now ? 'Ahora' : 'Paso '+n))+'</small></span>'+
        '</button></li>';
    }).join('')+'</ol>'+
    '<p class="onb-rail-q">El crecimiento pide cuerpo, alimentación, descanso y desarrollo interior.</p>'+
  '</aside>';
}
function onbSegsHTML(cur){
  var scr = ONB_SCREENS.filter(function(s){ return s.id===cur; })[0] || {}, curN = onbStepNum(scr.step), fin = cur==="fin";
  return '<div class="onb-segs" aria-hidden="true">'+ONB_STEPS.map(function(s, i){
    var n = i+1, fill = 0;
    if(fin || (curN && n<curN)) fill = 100;
    else if(n===curN){
      var list = onbScreens().filter(function(x){ return x.step===s.id; }).map(function(x){ return x.id; });
      fill = Math.round((list.indexOf(cur)+0.5)/list.length*100);
    }
    return '<span class="onb-seg"><i style="width:'+fill+'%"></i></span>';
  }).join('')+'</div>';
}
function onbRender(){
  var root = document.getElementById('onb'); if(!root) return;
  var id = state.onbAt, def = ONB_DEF[id], a = onbAns(), scr = ONB_SCREENS.filter(function(s){ return s.id===id; })[0] || {};
  var step = onbStep(scr.step), n = onbStepNum(scr.step), pct = onbPct(id), list = onbScreens(), i = onbIdx(id);
  var d = state.onboarding; d.at = id; d.maxAt = Math.max(d.maxAt||0, i);
  var kicker = step ? '<p class="onb-kicker">'+iconSVG(step.icon,14)+'<span>Paso '+n+' de 5 · '+esc(step.label)+'</span></p>' :
    (id==="fin" ? '<p class="onb-kicker is-done">'+iconSVG('check',14)+'<span>Bienvenida completa</span></p>' : '<p class="onb-kicker">'+iconSVG('sparkles',14)+'<span>Bienvenida</span></p>');
  var back = id==="intro" ? '<button type="button" class="btn ghost onb-later" data-onb-later>Ahora no</button>' :
    '<button type="button" class="btn onb-back" data-onb-back>'+iconSVG('chevronLeft',15)+'<span>Atrás</span></button>';
  root.className = 'onb is-'+id;
  root.innerHTML = onbRailHTML(id)+
    '<section class="onb-main">'+
      '<div class="onb-top">'+onbSegsHTML(id)+
        '<div class="onb-bar" role="progressbar" aria-label="Progreso de la bienvenida" aria-valuemin="0" aria-valuemax="100" aria-valuenow="'+pct+'" aria-valuetext="'+pct+' %"><i style="width:'+pct+'%"></i></div></div>'+
      '<div class="onb-scroll"><div class="onb-pane'+(state.onbDir>0 ? ' is-fwd' : (state.onbDir<0 ? ' is-back' : ''))+'">'+
        kicker+
        '<h2 id="tv-modal-title" class="onb-h" tabindex="-1">'+esc(def.title(a))+'</h2>'+
        '<p class="onb-sub">'+esc(def.sub(a))+'</p>'+
        '<div class="onb-body">'+def.body(a)+'</div>'+
        '<p class="onb-err" id="onb-err" role="alert"></p>'+
      '</div></div>'+
      '<footer class="onb-foot">'+back+'<span class="onb-saved" aria-live="polite"></span>'+
        '<button type="button" class="btn primary onb-next" data-onb-next>'+esc(def.next || "Continuar")+(id==="fin" ? '' : iconSVG('chevronRight',15))+'</button></footer>'+
    '</section>';
  onbWire(root);
  if(state.onbDir!==0){
    var h = root.querySelector('.onb-h');
    setTimeout(function(){ try{ h.focus({preventScroll:true}); }catch(e){} }, 30);
  } else {
    var f = root.querySelector('.onb-body input:not([type=radio]):not([type=checkbox])') || root.querySelector('[data-onb-next]');
    setTimeout(function(){ try{ f.focus({preventScroll:true}); }catch(e){} }, 80);
  }
  onbPersistSoon();
}
function onbErr(msg, k, sugs){
  var e = document.getElementById('onb-err'); if(!e) return;
  e.innerHTML = msg ? iconSVG('alert',14)+'<span>'+esc(msg)+'</span>'+(sugs && sugs.length ? '<span class="tv-uname-sugs">Libres: '+sugs.map(function(s){ return '<button type="button" class="tv-uname-sug" data-onb-sug="'+esc(s)+'">@'+esc(s)+'</button>'; }).join('')+'</span>' : '') : '';
  e.classList.toggle('is-on', !!msg);
  if(msg && k){
    var f = document.querySelector('#onb [data-onb-k="'+k+'"], #onb [data-onb-multi="'+k+'"]');
    if(f) try{ f.focus({preventScroll:false}); }catch(x){}
  }
}
function onbGo(id, dir){
  state.onbAt = id; state.onbDir = dir;
  var sc = document.querySelector('#onb .onb-scroll'); if(sc) sc.scrollTop = 0;
  onbRender();
}
function onbNext(){
  var id = state.onbAt, def = ONB_DEF[id], a = onbAns();
  if(id==="fin"){ onbFinish(); return; }
  var bad = def.validate ? def.validate(a) : null;
  if(bad){ onbErr(bad.msg, bad.k); return; }
  var btn = document.querySelector('#onb [data-onb-next]');
  var res = null;
  try{ res = def.apply ? def.apply(a) : null; }catch(e){ console.error(e); }
  function go(){ var l = onbScreens(), i = onbIdx(id); onbPersist(); onbGo(l[Math.min(l.length-1, i+1)].id, 1); }
  if(res && typeof res.then==="function"){
    if(btn){ btn.disabled = true; btn.classList.add('is-busy'); }
    res.then(go, function(e){
      if(btn){ btn.disabled = false; btn.classList.remove('is-busy'); }
      onbErr((e && (e.msg || e.message)) || "No se pudo guardar. Inténtalo de nuevo.", e && e.k, e && e.sugs);
    });
  } else go();
}
function onbBack(){
  var l = onbScreens(), i = onbIdx(state.onbAt);
  if(i>0) onbGo(l[i-1].id, -1);
}
function onbFinish(){
  var a = onbAns(), d = state.onboarding, first = !d.completedAt;
  onbApplyProfile(a); onbApplyNutri(a);
  d.completedAt = d.completedAt || nowISO(); d.appliedAt = nowISO(); d.at = "fin";
  onbPersist();
  tvLSSet(onbLaterKey(), null);
  state.onbFinishing = true;
  tvModalClose();
  tvGo("home");
  window.scrollTo(0, 0);
  onbApplyReto(a);
  var n = onbName();
  tvToast(first ? (n ? n+', tu programa está listo.' : 'Tu programa está listo.') : 'Tu programa se actualizó.', 'ok');
}
function onbSet(k, v){ var a = onbAns(); a[k] = v; onbErr(''); onbPersistSoon(); }
function onbWire(root){
  root.querySelectorAll('[data-onb-k]').forEach(function(inp){
    var k = inp.getAttribute('data-onb-k'), isInt = inp.hasAttribute('data-onb-int');
    if(inp.type==="radio"){
      inp.addEventListener('change', function(){
        if(!inp.checked) return;
        onbSet(k, isInt ? parseInt(inp.value, 10) : inp.value);
        root.querySelectorAll('input[name="'+inp.name+'"]').forEach(function(o){ var l = o.closest('label'); if(l) l.classList.toggle('is-on', o.checked); });
        if(k==="sex" || k==="goal"){ var a = onbAns(); if(a.programa && a.programa!=="propia" && onbPlanOptions(a).every(function(p){ return p.id!==a.programa; })) a.programa = ""; }
      });
    } else {
      inp.addEventListener('input', function(){
        var v = inp.value;
        if(inp.hasAttribute('data-onb-uname')){
          var clean = v.toLowerCase().replace(/\s+/g, '').replace(/^@+/, '');
          if(clean!==v){ inp.value = clean; v = clean; }
        }
        onbSet(k, v);
        if(k==="acostarse" || k==="despertar"){
          var h = onbBedHours(onbAns()), el = document.querySelector('#onb-bed span');
          if(el) el.innerHTML = h!=null ? 'Pasas unas <b>'+esc(onbHoursLabel(h))+'</b> en la cama.' : '';
        }
        if(inp.hasAttribute('data-onb-uname')) onbUnameCheck(v);
      });
      inp.addEventListener('keydown', function(e){ if(e.key==="Enter"){ e.preventDefault(); onbNext(); } });
    }
  });
  root.querySelectorAll('[data-onb-multi]').forEach(function(inp){
    var k = inp.getAttribute('data-onb-multi');
    inp.addEventListener('change', function(){
      var a = onbAns(), arr = (a[k]||[]).slice(), v = inp.value, only = inp.hasAttribute('data-onb-only');
      if(inp.checked){
        if(only) arr = [v];
        else { arr = arr.filter(function(x){ var o = root.querySelector('[data-onb-multi="'+k+'"][value="'+x+'"]'); return !(o && o.hasAttribute('data-onb-only')); }); if(arr.indexOf(v)<0) arr.push(v); }
      } else arr = arr.filter(function(x){ return x!==v; });
      onbSet(k, arr);
      root.querySelectorAll('[data-onb-multi="'+k+'"]').forEach(function(o){ o.checked = arr.indexOf(o.value)>=0; var l = o.closest('label'); if(l) l.classList.toggle('is-on', o.checked); });
    });
  });
  var nx = root.querySelector('[data-onb-next]'); if(nx) nx.addEventListener('click', onbNext);
  var bk = root.querySelector('[data-onb-back]'); if(bk) bk.addEventListener('click', onbBack);
  var lt = root.querySelector('[data-onb-later]'); if(lt) lt.addEventListener('click', function(){ tvModalClose(); });
  root.querySelectorAll('[data-onb-goto]').forEach(function(b){ b.addEventListener('click', function(){
    var to = b.getAttribute('data-onb-goto'); onbGo(to, onbIdx(to) < onbIdx(state.onbAt) ? -1 : 1);
  }); });
  if(root.querySelector('[data-onb-uname]')) onbUnameCheck(onbAns().username||"");
}
var onbUnameSeq = 0;
var onbUnameCheck = debounce(function(raw){
  var st = document.getElementById('onb-uname-st'); if(!st) return;
  var u = tvUnameNorm(raw), my = ++onbUnameSeq, cur = tvUnameNorm(tvAcct().username);
  function set(kind, msg, sugs){
    st.className = 'tv-uname-st'+(kind ? ' is-'+kind : '');
    st.innerHTML = (kind==='ok' ? iconSVG('check',13) : kind==='err' ? iconSVG('close',13) : kind==='wait' ? '<span class="spinner sm"></span>' : '')+'<span>'+esc(msg)+'</span>'+
      (sugs && sugs.length ? '<span class="tv-uname-sugs">Libres: '+sugs.map(function(s){ return '<button type="button" class="tv-uname-sug" data-onb-sug="'+esc(s)+'">@'+esc(s)+'</button>'; }).join('')+'</span>' : '');
  }
  if(!u){ set('', 'De 3 a 20 caracteres: letras sin tilde, números, punto o guion.'); return; }
  var err = tvUnameError(u); if(err){ set('err', err); return; }
  if(u===cur){ set('ok', 'Es tu nombre de usuario.'); return; }
  set('wait', 'Comprobando si está libre…');
  tvUsernameCheck(u).then(function(r){
    if(my!==onbUnameSeq) return;
    if(r.available) set('ok', '@'+u+' está libre.');
    else if(r.reason==="taken") set('err', '@'+u+' ya está en uso.', r.suggestions);
    else set('err', r.message || 'Ese nombre no sirve.');
  }, function(e){ if(my===onbUnameSeq) set('err', (e && e.message) || 'No se pudo comprobar. Revisa tu conexión.'); });
}, 320);
document.addEventListener('click', function(e){
  var b = e.target && e.target.closest ? e.target.closest('[data-onb-open]') : null; if(!b) return;
  e.preventDefault();
  onbOpen(b.getAttribute('data-onb-open') || null);
});

/* ---- Inicio: seguir la bienvenida o «Tu programa de hoy» ---- */
function onbWeekSessions(){
  var t = parseISO(todayISO()), dow = (t.getDay()+6)%7, mon = addDaysISO(todayISO(), -dow), seen = {};
  (state.fisicoEntrenamientos||[]).forEach(function(e){ if(e.date && e.date>=mon && e.date<=todayISO()) seen[e.date] = 1; });
  return Object.keys(seen).length;
}
function onbGrowthToday(){
  var d = todayISO(), s = tvDayPracticeSplit(d);
  return s.mind + (tvJournalCombined(d).trim() ? 1 : 0);
}
function onbProgramRows(){
  var a = onbAns(), g = onbGrowth(a.crecimiento), today = todayISO();
  var gN = onbGrowthToday(), wk = onbWeekSessions(), dias = +a.dias || 3;
  var t = tvNutriTargets(), tot = tvNutriTotals(tvNutriDay(today)), day = getDay(today), slept = day.sleep && typeof day.sleep.hours==="number" ? day.sleep.hours : null, target = onbSleepTarget(a);
  return [
    {go:"diario", icon:"sparkles", label:"Crecimiento personal", goal:g.v+' min al día', val:Math.min(gN, g.n)+' de '+g.n+' prácticas hoy', pct:gN/g.n},
    {go:"cuerpo:fisico", icon:"dumbbell", label:"Actividad física", goal:dias+' '+(dias===1?'día':'días')+' · '+(+a.minutos||30)+' min', val:Math.min(wk, dias)+' de '+dias+' esta semana', pct:wk/dias},
    {go:"cuerpo:alimentacion", icon:"utensils", label:"Nutrición", goal: t ? t.kcal+' kcal al día' : (onbProgramLabel(a.programa) || 'Tu programa'),
      val: t ? Math.round(tot.kcal)+' de '+t.kcal+' kcal hoy' : (tot.kcal ? Math.round(tot.kcal)+' kcal hoy' : 'Apunta lo que comes'), pct: t ? tot.kcal/t.kcal : (tot.kcal ? 1 : 0)},
    {go:"cuerpo:sueno", icon:"moon", label:"Descanso", goal:'Dormir '+onbHoursLabel(target)+' · a las '+(a.acostarse||'23:00'), val: slept!=null ? 'Anoche: '+onbHoursLabel(slept) : 'Apunta cómo dormiste', pct: slept!=null ? slept/target : 0}
  ];
}
function tvOnbHomeHTML(){
  if(!state.onboardingLoaded || !onbEligible() || state.selectedDate!==todayISO()) return '';
  if(!onbDone()){
    var d = onbDoc(), started = !!(d.at && d.at!=="intro"), pct = started ? onbPct(d.at) : 0;
    var scr = ONB_SCREENS.filter(function(s){ return s.id===d.at; })[0] || {}, n = onbStepNum(scr.step);
    return '<div class="card onb-resume tv-home-block">'+
      '<span class="onb-resume-ic" aria-hidden="true">'+iconSVG('sparkles',20)+'</span>'+
      '<div class="onb-resume-t"><b>'+(started ? 'Termina tu bienvenida' : 'Haz tu bienvenida')+'</b>'+
        '<span>'+(d.at==="fin" ? 'Ya casi: solo falta ver tu programa y confirmarlo.' : (started && n ? 'Vas por el paso '+n+' de 5. ' : '5 pasos, unos 3 minutos. ')+'Con tus respuestas armamos tu programa diario.')+'</span>'+
        (started ? '<span class="onb-resume-bar" aria-hidden="true"><i style="width:'+pct+'%"></i></span>' : '')+'</div>'+
      '<button type="button" class="btn primary" data-onb-open>'+(started ? 'Seguir' : 'Empezar')+'</button></div>';
  }
  var rows = onbProgramRows();
  return '<section class="card onb-prog tv-home-block" aria-label="Tu programa de hoy">'+
    '<div class="onb-prog-head"><div><h2>Tu programa de hoy</h2><p class="sub">Hecho con tus respuestas de la bienvenida.</p></div>'+
      '<button type="button" class="tv-quick-edit" data-onb-open="nombre" aria-label="Cambiar mis respuestas" title="Cambiar mis respuestas">'+iconSVG('edit',14)+'</button></div>'+
    '<div class="onb-prog-grid">'+rows.map(function(r){
      var p = Math.max(0, Math.min(1, r.pct||0));
      return '<button type="button" class="onb-prog-row'+(p>=1?' is-done':'')+'" data-tv-go="'+r.go+'">'+
        '<span class="onb-prog-ic" aria-hidden="true">'+iconSVG(p>=1 ? 'check' : r.icon,16)+'</span>'+
        '<span class="onb-prog-tx"><b>'+esc(r.label)+'</b><small>'+esc(r.goal)+'</small></span>'+
        '<span class="onb-prog-val">'+esc(r.val)+'</span>'+
        '<span class="onb-prog-bar" aria-hidden="true"><i style="width:'+Math.round(p*100)+'%"></i></span>'+
      '</button>';
    }).join('')+'</div></section>';
}
/* ---- Mi perfil: tu programa y «Cambiar mis respuestas» ---- */
function tvOnbProfileCardHTML(){
  if(!state.onboardingLoaded || !onbEligible()) return '';
  if(!onbDone()){
    return '<div class="card tv-set onb-pf"><div class="tv-pf-card-head"><div><h2>Tu programa</h2><p class="sub">Responde la bienvenida (5 pasos, unos 3 minutos) y armamos tu programa diario.</p></div></div>'+
      '<button type="button" class="btn primary" data-onb-open>'+iconSVG('sparkles',14)+'<span>'+(onbDoc().at && onbDoc().at!=="intro" ? 'Seguir la bienvenida' : 'Empezar la bienvenida')+'</span></button></div>';
  }
  var a = onbAns(), g = onbGrowth(a.crecimiento), t = tvNutriTargets();
  var items = [
    ['Crecimiento personal', g.v+' minutos al día'],
    ['Actividad física', (+a.dias||3)+' días por semana, '+(+a.minutos||30)+' minutos'],
    ['Nutrición', (TV_NGOALS[a.goal] ? TV_NGOALS[a.goal].l : '—')+(onbProgramLabel(a.programa) ? ' · '+onbProgramLabel(a.programa) : '')+(t ? ' · '+t.kcal+' kcal' : '')],
    ['Descanso', 'Dormir '+onbHoursLabel(onbSleepTarget(a))+', de '+(a.acostarse||'23:00')+' a '+(a.despertar||'07:00')]
  ];
  return '<div class="card tv-set onb-pf"><div class="tv-pf-card-head"><div><h2>Tu programa</h2><p class="sub">Lo armamos con tus respuestas de la bienvenida.</p></div></div>'+
    '<dl class="onb-pf-list">'+items.map(function(x){ return '<div><dt>'+esc(x[0])+'</dt><dd>'+esc(x[1])+'</dd></div>'; }).join('')+'</dl>'+
    '<button type="button" class="btn" data-onb-open="nombre">'+iconSVG('edit',14)+'<span>Cambiar mis respuestas</span></button></div>';
}
/* ---- Sueño: tu objetivo a la vista ---- */
function tvOnbSleepGoalHTML(){
  var r = state.retoPersonal, s = r && r.sueno && r.sueno.activo ? r.sueno : null, a = onbDone() ? onbAns() : null;
  var h = s ? s.horasObjetivo : (a ? onbSleepTarget(a) : null);
  if(h==null) return '';
  var bed = s ? s.horaDormir : a.acostarse, wake = s ? s.horaDespertar : a.despertar;
  return '<p class="onb-goal">'+iconSVG('target',14)+'<span>Tu objetivo: <b>'+esc(onbHoursLabel(+h))+'</b>'+(bed && wake ? ', de '+esc(bed)+' a '+esc(wake) : '')+'.</span></p>';
}

/* ---- Aviso al entrar: «Comencemos por llenar tu perfil» ----
   Sale si falta algún paso. «Ahora no» lo pospone hasta el día siguiente. */
function tvProfilePromptKey(){ return "thevalue_profile_prompt_"+(myUid()||""); }
function tvProfilePromptMaybe(){
  if(state.profilePromptChecked || !state.settingsLoaded || !myUid()) return;
  if(navigator.webdriver && !window.__tvProfilePromptE2E && !window.__tvOnboardingE2E){ state.profilePromptChecked = true; return; }   // pruebas automáticas
  var au = document.getElementById('tv-auth');
  if(au && !au.classList.contains('tv-auth-leave')){ setTimeout(tvProfilePromptMaybe, 1200); return; }
  if(tvModalState.el || (typeof tvCoach!=="undefined" && tvCoach.open)){ setTimeout(tvProfilePromptMaybe, 2500); return; }
  if(!state.onboardingLoaded || !state.nutriProfileLoaded || !state.retoPersonalLoaded){ setTimeout(tvProfilePromptMaybe, 1200); return; }
  state.profilePromptChecked = true;
  if(tvAcct().mode==="none" || tvIsAdmin()) return;
  /* Primero la bienvenida de 5 pasos (ya incluye nombre y usuario). Si la dejas para luego, no
     insistimos con el aviso del perfil: en Inicio queda la tarjeta para seguirla. */
  if(onbEligible() && !onbDone()){ if(!onbSnoozed()) onbOpen(); return; }
  var left = tvProfileSteps().filter(function(s){ return !s.done; });
  if(!left.length) return;
  var last = +(tvLSGet(tvProfilePromptKey())||0);
  if(last && Date.now()-last < 20*3600*1000) return;
  tvProfilePromptOpen();
}
function tvProfilePromptOpen(){
  var steps = tvProfileSteps(), done = steps.filter(function(s){ return s.done; }).length;
  var first = String(state.settings.profile.preferredName || state.settings.profile.firstName || tvAcct().name || "").trim().split(/\s+/)[0];
  var card = tvModalOpen(
    '<div class="tv-pp">'+
      '<span class="tv-pp-ic">'+iconSVG('user',26)+'</span>'+
      '<h2 id="tv-modal-title">Comencemos por llenar tu perfil</h2>'+
      '<p class="sub">'+(first ? esc(first)+', así ' : 'Así ')+'The Value se adapta a ti. Son 3 pasos y te toma un par de minutos.</p>'+
      '<ol class="tv-pp-steps">'+steps.map(function(s, i){
        return '<li class="'+(s.done?'is-done':'')+'"><span class="tv-pp-n">'+(s.done?iconSVG('check',13):(i+1))+'</span><span class="tv-pp-tx"><b>'+esc(s.label)+'</b><small>'+esc(s.done?'Listo':s.hint)+'</small></span></li>';
      }).join('')+'</ol>'+
      '<div class="tv-pp-act"><button type="button" class="btn ghost" data-pp-later>Ahora no</button><button type="button" class="btn primary" data-pp-go>'+(done ? 'Seguir con mi perfil' : 'Llenar mi perfil')+'</button></div>'+
    '</div>', {onClose: function(){ tvLSSet(tvProfilePromptKey(), String(Date.now())); }});
  var go = card.querySelector('[data-pp-go]');
  setTimeout(function(){ try{ go.focus({preventScroll:true}); }catch(e){} }, 80);
  card.querySelector('[data-pp-later]').addEventListener('click', function(){ tvModalClose(); });
  go.addEventListener('click', function(){
    var next = tvProfileSteps().filter(function(s){ return !s.done; })[0];
    tvModalClose();
    tvGo("config", {configSection:"perfil"});
    try{ history.replaceState(null, "", location.pathname + location.search + "#config"); }catch(e){}
    window.scrollTo(0, 0);
    if(next && next.id!=="correo") setTimeout(function(){ tvProfileGoStep(next.id); }, 520);
    else if(next) setTimeout(function(){ var el = document.getElementById('tv-acct'); if(el) el.scrollIntoView({block:'center'}); }, 520);
  });
}

/* ---- Seguridad y privacidad ----
   Antes decía que no había usuario ni contraseña (texto de cuando la app vivía en Claude).
   Ahora: cambiar la contraseña, modo discreto, descargar y borrar tus datos. */
function configSeguridadHTML(){
  var sec = state.settings.security, api = !!TV_API.active, c = tvContact();
  var html = '<div class="card tv-set" data-set-card="pass"><div class="tv-pf-card-head"><div><h2>Contraseña</h2><p class="sub">'+
      (api ? 'Al cambiarla, cerramos tu sesión en los demás dispositivos.' : 'Cambia la contraseña con la que entras.')+'</p></div><span class="tv-autosave" aria-live="polite"></span></div>'+
    '<form class="tv-pass" id="tv-pass-form" novalidate autocomplete="off">'+
      '<input type="text" name="username" autocomplete="username" value="'+esc(tvAcct().email)+'" hidden>'+
      configFieldHTML('Contraseña actual', '<input type="password" name="current" autocomplete="current-password" required>')+
      configFieldHTML('Contraseña nueva', '<input type="password" name="password" autocomplete="new-password" minlength="8" required placeholder="Mínimo 8 caracteres">')+
      configFieldHTML('Repite la nueva', '<input type="password" name="password2" autocomplete="new-password" minlength="8" required>')+
      '<p class="tv-pass-err" id="tv-pass-err" role="alert"></p>'+
      '<div class="tv-pass-act"><button type="submit" class="btn primary">'+iconSVG('lock',14)+'<span>Cambiar contraseña</span></button>'+
        (api ? '<span class="sub tv-pass-hint">¿No la recuerdas? Cierra sesión y usa «¿Olvidaste tu contraseña?».</span>' : '')+'</div>'+
    '</form></div>';
  html += tvSetCardHTML('screen', 'Privacidad en pantalla', '',
    tvSetRowHTML('Modo discreto', 'Difumina tus textos más personales (tu propósito, tus pensamientos) hasta que pasas el cursor o tocas. Útil si compartes pantalla.', tvSwitchHTML('data-cfg-toggle="discreetMode"', !!sec.discreetMode, 'Modo discreto')));
  html += '<div class="card tv-set"><h2>Descargar tus datos</h2><p class="sub">Una copia de todo lo que has registrado, en un archivo .json que puedes guardar o abrir con otro programa.</p>'+
    '<button class="btn" type="button" id="config-download-data">'+iconSVG('download',14)+'<span>Descargar mis datos</span></button>'+
    '<p id="config-download-status" class="sub" style="margin:8px 0 0;"></p></div>';
  html += '<div class="card tv-set tv-danger-card"><h2>Borrar todos mis datos</h2>'+
    '<p class="sub">Borra para siempre lo que registraste en el programa: prácticas, diario, medidas, talleres, tu perfil… No se puede deshacer. Tu cuenta sigue activa y puedes volver a empezar.'+
      (c.support ? ' Si además quieres borrar tu cuenta, escríbenos a <a href="mailto:'+esc(c.support)+'">'+esc(c.support)+'</a>.' : ' Si además quieres borrar tu cuenta, escríbenos.')+'</p>'+
    '<label class="field" style="max-width:300px;">Escribe ELIMINAR para confirmar<input type="text" id="config-delete-confirm" autocomplete="off"></label>'+
    '<button class="btn tv-danger-btn" type="button" id="config-delete-all" disabled>'+iconSVG('trash',14)+'<span>Borrar todos mis datos</span></button>'+
    '<p id="config-delete-status" class="sub" style="margin:8px 0 0;"></p></div>';
  return html;
}
function tvChangePassword(current, next){
  if(TV_API.active) return tvApiFetch("auth/password", {body:{current:current, password:next}});
  if(TV_LOCAL.active && TV_LOCAL.user){
    var u = TV_LOCAL.user;
    if(!tvLocalLogin(u.email, current)) return Promise.reject({message:"Tu contraseña actual no es correcta."});
    tvLocalSetPassword(u, next);
    return Promise.resolve({ok:true});
  }
  return Promise.reject({message:"No se pudo cambiar la contraseña."});
}
function wireConfigSeguridad(){
  var form = document.getElementById('tv-pass-form');
  if(form) form.addEventListener('submit', function(e){
    e.preventDefault();
    var err = document.getElementById('tv-pass-err'), f = form.elements, btn = form.querySelector('[type=submit]');
    err.textContent = '';
    [f.current, f.password, f.password2].forEach(function(x){ x.classList.remove('field-invalid'); });
    if(!f.current.value){ err.textContent = 'Escribe tu contraseña actual.'; f.current.classList.add('field-invalid'); f.current.focus(); return; }
    if(f.password.value.length < 8){ err.textContent = 'La contraseña nueva necesita al menos 8 caracteres.'; f.password.classList.add('field-invalid'); f.password.focus(); return; }
    if(f.password.value !== f.password2.value){ err.textContent = 'Las dos contraseñas nuevas no coinciden.'; f.password2.classList.add('field-invalid'); f.password2.focus(); return; }
    if(f.password.value === f.current.value){ err.textContent = 'La nueva tiene que ser distinta de la actual.'; f.password.classList.add('field-invalid'); f.password.focus(); return; }
    btn.disabled = true;
    tvChangePassword(f.current.value, f.password.value).then(function(){
      btn.disabled = false; form.reset();
      tvPfStatus(form.closest('.tv-set'), 'saved', 'Contraseña cambiada');
      tvToast(TV_API.active ? 'Contraseña cambiada. Cerramos tus otras sesiones.' : 'Contraseña cambiada.', 'ok');
    }, function(e2){
      btn.disabled = false;
      err.textContent = (e2 && e2.message) || 'No se pudo cambiar la contraseña.';
      if(/actual/.test(err.textContent)){ f.current.classList.add('field-invalid'); f.current.focus(); }
    });
  });
  var dm = document.querySelector('[data-cfg-toggle="discreetMode"]');
  if(dm) dm.addEventListener('change', function(){ saveSettingsSection('security', Object.assign({}, state.settings.security, {discreetMode:dm.checked})); tvSetSaved(dm, dm.checked ? 'Activado' : 'Desactivado'); });
  var dl = document.getElementById('config-download-data');
  if(dl) dl.addEventListener('click', function(){ downloadMyData(); });
  var confirmInp = document.getElementById('config-delete-confirm'), delBtn = document.getElementById('config-delete-all');
  if(confirmInp && delBtn){
    confirmInp.addEventListener('input', function(){ delBtn.disabled = confirmInp.value.trim().toUpperCase()!=="ELIMINAR"; });
    delBtn.addEventListener('click', function(){
      if(confirmInp.value.trim().toUpperCase()!=="ELIMINAR") return;
      delBtn.disabled = true; delBtn.querySelector('span').textContent = "Borrando…";
      deleteAllMyData(function(){ var st = document.getElementById('config-delete-status'); if(st) st.textContent = "Listo. Se borraron todos tus registros. Tu cuenta sigue activa."; });
    });
  }
}

/* ---- Piezas comunes de los ajustes: filas claras, control segmentado y guardado al momento ---- */
function tvSetRowHTML(title, descHTML, controlHTML, extraCls){
  return '<div class="tv-set-row'+(extraCls?' '+extraCls:'')+'"><div class="tv-set-tx"><b>'+esc(title)+'</b>'+(descHTML?'<small>'+descHTML+'</small>':'')+'</div>'+
    (controlHTML ? '<div class="tv-set-ctl">'+controlHTML+'</div>' : '')+'</div>';
}
function tvSetCardHTML(key, title, desc, inner){
  return '<div class="card tv-set" data-set-card="'+key+'"><div class="tv-pf-card-head"><div><h2>'+esc(title)+'</h2>'+(desc?'<p class="sub">'+esc(desc)+'</p>':'')+'</div><span class="tv-autosave" aria-live="polite"></span></div>'+
    '<div class="tv-set-list">'+inner+'</div></div>';
}
function tvSwitchHTML(attr, checked, label){
  return '<label class="switch"><input type="checkbox" '+attr+(checked?' checked':'')+' aria-label="'+esc(label)+'"><span class="switch-track"></span></label>';
}
function tvSetSegHTML(name, value, options, label){
  return '<div class="tv-seg" role="radiogroup" aria-label="'+esc(label)+'" data-seg="'+name+'"><span class="tv-seg-ind" aria-hidden="true"></span>'+options.map(function(o){
    var on = o.v===value;
    return '<button type="button" role="radio" aria-checked="'+on+'" tabindex="'+(on?'0':'-1')+'" data-seg-v="'+esc(o.v)+'">'+(o.icon?iconSVG(o.icon,14):'')+'<span>'+esc(o.l)+'</span></button>';
  }).join('')+'</div>';
}
/* La pastilla del control segmentado se desliza hasta la opción elegida. */
function tvSegPlace(g, animate){
  var ind = g.querySelector('.tv-seg-ind'), on = g.querySelector('[aria-checked="true"]');
  if(!ind || !on) return;
  if(!animate) ind.style.transition = 'none';
  ind.style.width = on.offsetWidth+'px';
  ind.style.transform = 'translateX('+on.offsetLeft+'px)';
  if(!animate){ void ind.offsetWidth; ind.style.transition = ''; }
}
function wireSeg(root, onPick){
  $all('[data-seg]', root).forEach(function(g){
    var btns = $all('[role="radio"]', g);
    tvSegPlace(g, false);
    function pick(b, focus){
      btns.forEach(function(x){ var on = x===b; x.setAttribute('aria-checked', on ? 'true' : 'false'); x.tabIndex = on ? 0 : -1; });
      tvSegPlace(g, true);
      if(focus) b.focus();
      onPick(g.getAttribute('data-seg'), b.getAttribute('data-seg-v'), g);
    }
    btns.forEach(function(b, i){
      b.addEventListener('click', function(){ if(b.getAttribute('aria-checked')!=="true") pick(b); });
      b.addEventListener('keydown', function(e){
        var d = (e.key==="ArrowRight" || e.key==="ArrowDown") ? 1 : (e.key==="ArrowLeft" || e.key==="ArrowUp") ? -1 : 0;
        if(!d) return; e.preventDefault(); pick(btns[(i+d+btns.length)%btns.length], true);
      });
    });
  });
}
window.addEventListener('resize', debounce(function(){ $all('[data-seg]').forEach(function(g){ tvSegPlace(g, false); }); }, 150));
function tvSetSaved(el, msg){ var c = el && el.closest ? el.closest('.tv-set') : null; if(c) tvPfStatus(c, 'saved', msg || 'Guardado'); }
function tvFmtDateAs(s, fmt){
  var keep = state.settings.prefs.dateFormat; state.settings.prefs.dateFormat = fmt;
  var out = fmtDateLong(s); state.settings.prefs.dateFormat = keep; return out;
}

/* ---- Preferencias de la aplicación ----
   Antes: campos sueltos de distinto alto, selects desactivados y un botón para guardar.
   Ahora: filas por tema (apariencia, fecha y hora, inicio, idioma) que se aplican al momento. */
function configPreferenciasHTML(){
  var pr = state.settings.prefs, today = todayISO();
  var home = TABS.filter(function(t){ return t.id!=="config" && t.id!=="notificaciones"; });
  return '<p class="tv-set-intro">'+iconSVG('check',13)+'<span>Los cambios se aplican y se guardan al momento.</span></p>'+
    tvSetCardHTML('look', 'Apariencia', '',
      tvSetRowHTML('Tema', 'Automático sigue el modo claro u oscuro de tu dispositivo.',
        tvSetSegHTML('theme', pr.theme || 'auto', [{v:'auto', l:'Automático'}, {v:'light', l:'Claro', icon:'sun'}, {v:'dark', l:'Oscuro', icon:'moon'}], 'Tema')) +
      tvSetRowHTML('Densidad', 'Compacta junta un poco más las tarjetas para ver más en pantalla.',
        tvSetSegHTML('density', pr.density || 'comodo', [{v:'comodo', l:'Cómoda'}, {v:'compacto', l:'Compacta'}], 'Densidad'))) +
    tvSetCardHTML('time', 'Fecha y hora', '',
      tvSetRowHTML('Formato de fecha', 'Así se verá: <b class="tv-set-ex" data-ex="date">'+esc(tvFmtDateAs(today, pr.dateFormat || 'largo'))+'</b>',
        tvSetSegHTML('dateFormat', pr.dateFormat || 'largo', [{v:'largo', l:'Largo'}, {v:'corto', l:'Corto'}, {v:'iso', l:'ISO'}], 'Formato de fecha')) +
      tvSetRowHTML('Formato de hora', 'Así se verá: <b class="tv-set-ex" data-ex="time">'+(pr.timeFormat==="12h" ? '6:30 pm' : '18:30')+'</b>',
        tvSetSegHTML('timeFormat', pr.timeFormat || '24h', [{v:'24h', l:'24 horas'}, {v:'12h', l:'12 horas'}], 'Formato de hora'))) +
    tvSetCardHTML('start', 'Al abrir The Value', '',
      tvSetRowHTML('Empezar en', 'La sección que ves primero al entrar.',
        '<select class="tv-set-select" data-pref-sel="defaultHome" aria-label="Empezar en">'+home.map(function(t){ return '<option value="'+t.id+'"'+(pr.defaultHome===t.id?' selected':'')+'>'+esc(t.label)+'</option>'; }).join('')+'</select>')) +
    tvSetCardHTML('lang', 'Idioma y unidades', '',
      tvSetRowHTML('Idioma', 'Por ahora The Value solo está en español.', '<span class="tv-set-val">Español</span>') +
      tvSetRowHTML('Unidades', 'Fijas, para no alterar tu historial de medidas.', '<span class="tv-set-val">Métrico · kg y cm</span>'));
}
function wireConfigPreferencias(){
  var root = document.querySelector('.config-body'); if(!root) return;
  wireSeg(root, function(name, v, g){
    var pr = Object.assign({}, state.settings.prefs); pr[name] = v;
    saveSettingsSection('prefs', pr);
    if(name==="dateFormat"){ var ex = root.querySelector('[data-ex="date"]'); if(ex) ex.textContent = fmtDateLong(todayISO()); renderTopbar(); }
    if(name==="timeFormat"){ var ex2 = root.querySelector('[data-ex="time"]'); if(ex2) ex2.textContent = v==="12h" ? "6:30 pm" : "18:30"; }
    if(name==="density") $all('[data-seg]', root).forEach(function(x){ tvSegPlace(x, false); });
    tvSetSaved(g);
  });
  var sel = root.querySelector('[data-pref-sel="defaultHome"]');
  if(sel) sel.addEventListener('change', function(){ saveSettingsSection('prefs', Object.assign({}, state.settings.prefs, {defaultHome:sel.value})); tvSetSaved(sel); });
}

/* ---- Notificaciones ----
   Antes decía que no había avisos fuera de la app y no mencionaba al coach, que es quien te
   escribe. Ahora explica cada aviso, dónde sale y se activa al momento. */
function tvRemindItems(){
  var nf = state.settings.notifications;
  if(Array.isArray(nf.remindItems)) return nf.remindItems;
  var out = [];
  if(nf.remindAbundancia!==false) out.push("abundancia");
  if(nf.remindGratitud!==false) out.push("gratitud");
  if(nf.remindCreencias!==false) out.push("creencias");
  if(nf.remindEntrenamiento!==false) out.push("fisico");
  return out;
}
function configNotificacionesHTML(){
  var nf = state.settings.notifications, coachOk = tvPlanKeyAllowed("coach");
  var muted = state.coachThreadLoaded ? !!tvCoachT().muted : false;
  var rems = state.coachRemindersLoaded ? tvCoachR().items.filter(function(r){ return !r.done; }).length : 0;
  var perm = ("Notification" in window) ? Notification.permission : "unsupported";
  var habits = tvHabitsFor(todayISO()), items = tvRemindItems();
  var permCtl = perm==="granted" ? '<span class="tv-set-val is-ok">'+iconSVG('check',13)+'<span>Activados</span></span>' :
                perm==="denied" ? '<span class="tv-set-val">Bloqueados</span>' :
                '<button type="button" class="btn" data-nf-perm>'+iconSVG('bell',14)+'<span>Activar</span></button>';
  var html = '<p class="tv-set-intro">'+iconSVG('info',13)+'<span>Aquí decides qué avisos te da The Value y dónde aparecen. Se guarda al momento.</span></p>';
  html += tvSetCardHTML('coach', 'Coach The Value', 'Tu asistente de mensajes: el botón con forma de teléfono, a la derecha de la pantalla.',
    tvSetRowHTML('Mensajes del coach', 'Te saluda cada mañana y te escribe a mediodía (agua y comida), por la tarde (prácticas que te faltan) y por la noche (tu diario).',
      coachOk ? tvSwitchHTML('data-nf-coach', !muted, 'Mensajes del coach') : '<span class="tv-set-val">Incluido en Pro</span>') +
    tvSetRowHTML('Tus recordatorios', 'Pídeselos al coach con un mensaje, por ejemplo «recuérdame beber agua a las 17:00». '+(rems ? 'Ahora tienes <b>'+rems+'</b> '+(rems===1 ? 'recordatorio activo.' : 'recordatorios activos.') : 'Ahora no tienes ninguno.'),
      coachOk ? '<button type="button" class="btn" data-nf-coach-open>'+iconSVG('message',14)+'<span>Abrir el coach</span></button>' : '') +
    (perm!=="unsupported" ? tvSetRowHTML('Avisos del navegador', perm==="denied" ? 'Están bloqueados para esta web. Puedes permitirlos en los ajustes del sitio de tu navegador.' : 'Para que tus recordatorios te lleguen aunque estés en otra pestaña. The Value tiene que estar abierto.', permCtl) : ''));
  html += tvSetCardHTML('home', 'En Inicio', 'Lo que ves arriba al abrir el panel.',
    tvSetRowHTML('Prácticas pendientes', 'Si hoy te falta alguna práctica, te lo recordamos arriba en Inicio, con un botón para ir a ella.', tvSwitchHTML('data-nf="remindersEnabled"', !!nf.remindersEnabled, 'Prácticas pendientes')) +
    '<div class="tv-set-sub'+(nf.remindersEnabled?'':' is-off')+'" id="tv-nf-items"><span class="tv-set-sub-l">Avísame de</span><div class="tv-picks">'+habits.map(function(h){
      var on = items.indexOf(h.id)>=0;
      return '<label class="tv-pick"><input type="checkbox" data-nf-item="'+h.id+'"'+(on?' checked':'')+(nf.remindersEnabled?'':' disabled')+'><span>'+iconSVG(h.icon,14)+esc(h.label)+'</span></label>';
    }).join('')+'</div></div>' +
    tvSetRowHTML('Resumen de tu semana', 'Una tarjeta en Inicio con tus prácticas de los últimos 7 días.', tvSwitchHTML('data-nf="weeklySummary"', !!nf.weeklySummary, 'Resumen de tu semana')));
  html += tvSetCardHTML('other', 'Campana y correo', '',
    tvSetRowHTML('La campana', 'Arriba a la derecha. Ahí quedan tus avisos de logros, retos y comunidad.', '<button type="button" class="btn" data-tv-go="notificaciones">'+iconSVG('bell',14)+'<span>Ver mis avisos</span></button>') +
    tvSetRowHTML('Correo', 'Solo te escribimos sobre tu cuenta: validar tu correo, recuperar tu contraseña y tus pagos.', ''));
  return html;
}
function wireConfigNotificaciones(){
  var root = document.querySelector('.config-body'); if(!root) return;
  function saveNf(patch, el, msg){
    var nf = Object.assign({}, state.settings.notifications, patch);
    if(!Array.isArray(nf.remindItems)) nf.remindItems = tvRemindItems();
    saveSettingsSection('notifications', nf); tvSetSaved(el, msg);
  }
  $all('[data-nf]', root).forEach(function(inp){
    inp.addEventListener('change', function(){
      var k = inp.getAttribute('data-nf'), p = {}; p[k] = inp.checked;
      saveNf(p, inp, inp.checked ? 'Activado' : 'Desactivado');
      if(k==="remindersEnabled"){ var box = document.getElementById('tv-nf-items'); if(box){ box.classList.toggle('is-off', !inp.checked); $all('input', box).forEach(function(c){ c.disabled = !inp.checked; }); } }
    });
  });
  $all('[data-nf-item]', root).forEach(function(cb){
    cb.addEventListener('change', function(){
      saveNf({remindItems: $all('[data-nf-item]', root).filter(function(x){ return x.checked; }).map(function(x){ return x.getAttribute('data-nf-item'); })}, cb);
    });
  });
  var cs = root.querySelector('[data-nf-coach]');
  if(cs) cs.addEventListener('change', function(){ var th = tvCoachT(); th.muted = !cs.checked; tvCoachSave(); tvSetSaved(cs, cs.checked ? 'Activado' : 'Desactivado'); });
  var co = root.querySelector('[data-nf-coach-open]');
  if(co) co.addEventListener('click', function(){ tvCoachOpen(); });
  var pb = root.querySelector('[data-nf-perm]');
  if(pb) pb.addEventListener('click', function(){
    try{ Promise.resolve(Notification.requestPermission()).then(function(){ renderConfig(); }); }catch(e){ renderConfig(); }
  });
}

/* ---- Personalización ----
   Antes los accesos rápidos solo salían en Análisis y el orden solo tocaba el menú lateral,
   así que parecía que no hacía nada. Ahora los accesos van arriba en Inicio y el orden
   también ordena la página de Tareas diarias. */
var TV_FAV_ICON = {abundancia:"sparkles", gratitud:"heart", fisico:"dumbbell", alimentacion:"utensils", sueno:"moon", valores:"compass", principios:"shield", proposito:"target", diario:"calendar", icp:"brain"};
function tvFavItems(favs){
  return (favs||[]).map(function(id){ return CONFIG_FAVORITE_OPTIONS.filter(function(f){ return f.id===id; })[0]; }).filter(Boolean);
}
function tvFavPreviewHTML(favs){
  var items = tvFavItems(favs);
  if(!items.length) return '<p class="tv-fav-empty">Marca alguna sección y aparecerá aquí, igual que en Inicio.</p>';
  return '<span class="tv-fav-l">Así se verá en Inicio</span><div class="tv-quick is-preview">'+items.map(function(f){ return '<span class="tv-quick-a">'+iconSVG(TV_FAV_ICON[f.id]||'star',15)+'<span>'+esc(f.label)+'</span></span>'; }).join('')+'</div>';
}
function configPersonalizacionHTML(){
  var org = state.settings.org, favs = tvFavItems(org.favorites).map(function(f){ return f.id; });
  var order = orderedDiarioSubtabs();
  var html = '<p class="tv-set-intro">'+iconSVG('check',13)+'<span>Los cambios se ven al momento y se guardan solos.</span></p>';
  html += '<div class="card tv-set" data-set-card="favs"><div class="tv-pf-card-head"><div><h2>Accesos rápidos en Inicio</h2><p class="sub">Elige las secciones que más usas. Salen arriba en Inicio, en el orden en que las marques.</p></div><span class="tv-autosave" aria-live="polite"></span></div>'+
    '<div class="tv-picks is-lg">'+CONFIG_FAVORITE_OPTIONS.map(function(f){
      var on = favs.indexOf(f.id)>=0;
      return '<label class="tv-pick"><input type="checkbox" data-cfg-fav="'+f.id+'"'+(on?' checked':'')+'><span>'+iconSVG(TV_FAV_ICON[f.id]||'star',14)+esc(f.label)+'</span></label>';
    }).join('')+'</div>'+
    '<div class="tv-fav-preview" id="tv-fav-preview">'+tvFavPreviewHTML(favs)+'</div>'+
  '</div>';
  html += '<div class="card tv-set" data-set-card="order"><div class="tv-pf-card-head"><div><h2>Orden de Tareas diarias</h2><p class="sub">Pon primero las prácticas que más haces. Cambia el orden de los grupos y las tarjetas en la página de Tareas diarias, y del menú lateral en el ordenador.</p></div><span class="tv-autosave" aria-live="polite"></span></div>'+
    '<ol class="tv-order" id="config-order-list">'+order.map(function(t, i){
      return '<li class="tv-order-row" data-order-id="'+t.id+'"><span class="tv-order-n">'+(i+1)+'</span><span class="tv-order-ic">'+iconSVG(DIARIO_SUBTAB_ICON[t.id],15)+'</span><span class="tv-order-l">'+esc(t.label)+'</span>'+
        '<span class="tv-order-btns"><button type="button" class="tv-order-b" data-order-up="'+t.id+'"'+(i===0?' disabled':'')+' aria-label="Subir '+esc(t.label)+'"><span class="tv-rot">'+iconSVG('chevronDown',15)+'</span></button>'+
        '<button type="button" class="tv-order-b" data-order-down="'+t.id+'"'+(i===order.length-1?' disabled':'')+' aria-label="Bajar '+esc(t.label)+'">'+iconSVG('chevronDown',15)+'</button></span></li>';
    }).join('')+'</ol>'+
    (org.diarioOrder ? '<button type="button" class="tv-linkbtn tv-order-reset" data-order-reset>Volver al orden original</button>' : '')+
  '</div>';
  html += '<div class="card tv-set"><h2>Restaurar ajustes</h2><p class="sub">Deja como al principio tus preferencias, avisos, accesos rápidos, orden y modo discreto. No borra tus registros ni tu perfil.</p>'+
    '<button class="btn" type="button" id="config-reset-defaults">'+iconSVG('refresh',14)+'<span>Restaurar ajustes</span></button></div>';
  return html;
}
function tvOrderRects(){ var m = {}; $all('#config-order-list [data-order-id]').forEach(function(el){ m[el.getAttribute('data-order-id')] = el.getBoundingClientRect().top; }); return m; }
function tvOrderFlip(before){
  if(TV_MOTION && TV_MOTION.reduce) return;
  $all('#config-order-list [data-order-id]').forEach(function(el){
    var t0 = before[el.getAttribute('data-order-id')]; if(t0==null) return;
    var dy = t0 - el.getBoundingClientRect().top; if(Math.abs(dy) < 1 || !el.animate) return;
    el.animate([{transform:'translateY('+dy+'px)'}, {transform:'none'}], {duration:300, easing:'cubic-bezier(.22,1,.36,1)'});
  });
}
function moveDiarioOrder(id, dir){
  var cur = orderedDiarioSubtabs().map(function(t){ return t.id; }), idx = cur.indexOf(id), j = idx+dir;
  if(idx<0 || j<0 || j>=cur.length) return;
  var before = tvOrderRects(), tmp = cur[idx]; cur[idx] = cur[j]; cur[j] = tmp;
  saveSettingsSection('org', Object.assign({}, state.settings.org, {diarioOrder:cur}));
  renderConfig(); tvOrderFlip(before);
  var b = document.querySelector('[data-order-'+(dir<0?'up':'down')+'="'+id+'"]');
  if(!b || b.disabled) b = document.querySelector('[data-order-'+(dir<0?'down':'up')+'="'+id+'"]');
  if(b) b.focus();
  var card = document.querySelector('[data-set-card="order"]'); if(card) tvPfStatus(card, 'saved', 'Guardado');
}
function wireConfigPersonalizacion(){
  var root = document.querySelector('.config-body'); if(!root) return;
  $all('[data-cfg-fav]', root).forEach(function(cb){
    cb.addEventListener('change', function(){
      var id = cb.getAttribute('data-cfg-fav'), favs = (state.settings.org.favorites||[]).filter(function(x){ return x!==id; });
      if(cb.checked) favs.push(id);
      saveSettingsSection('org', Object.assign({}, state.settings.org, {favorites:favs}));
      var pv = document.getElementById('tv-fav-preview'); if(pv) pv.innerHTML = tvFavPreviewHTML(favs);
      tvSetSaved(cb);
    });
  });
  $all('[data-order-up]', root).forEach(function(b){ b.addEventListener('click', function(){ moveDiarioOrder(b.getAttribute('data-order-up'), -1); }); });
  $all('[data-order-down]', root).forEach(function(b){ b.addEventListener('click', function(){ moveDiarioOrder(b.getAttribute('data-order-down'), 1); }); });
  var ro = root.querySelector('[data-order-reset]');
  if(ro) ro.addEventListener('click', function(){ var before = tvOrderRects(); saveSettingsSection('org', Object.assign({}, state.settings.org, {diarioOrder:null})); renderConfig(); tvOrderFlip(before); var c = document.querySelector('[data-set-card="order"]'); if(c) tvPfStatus(c, 'saved', 'Orden original'); });
  var resetBtn = document.getElementById('config-reset-defaults');
  if(resetBtn) resetBtn.addEventListener('click', function(){
    var d = defaultSettings();
    saveSettingsSection('security', d.security);
    saveSettingsSection('prefs', d.prefs);
    saveSettingsSection('notifications', d.notifications);
    saveSettingsSection('org', d.org);
    renderAll();
    tvToast('Listo. Tus ajustes vuelven a ser los de siempre.', 'ok');
  });
}

/* ---- En Inicio: accesos rápidos, prácticas pendientes y tu semana (según tus ajustes) ---- */
function tvHomeQuickHTML(){
  var items = tvFavItems(state.settings.org.favorites);
  if(!items.length) return '';
  return '<nav class="tv-quick tv-home-block" aria-label="Tus accesos rápidos"><span class="tv-quick-l">Accesos rápidos</span>'+
    items.map(function(f){ return '<a class="tv-quick-a" href="'+f.hash+'">'+iconSVG(TV_FAV_ICON[f.id]||'star',15)+'<span>'+esc(f.label)+'</span></a>'; }).join('')+
    '<button type="button" class="tv-quick-edit" data-tv-go="config:personalizacion" aria-label="Elegir accesos rápidos">'+iconSVG('edit',14)+'</button></nav>';
}
function tvHomeReminderHTML(){
  var nf = state.settings.notifications;
  if(!nf.remindersEnabled || state.selectedDate!==todayISO()) return '';
  var items = tvRemindItems(), pend = tvHabitsFor(todayISO()).filter(function(h){ return !h.done && items.indexOf(h.id)>=0; });
  if(!pend.length) return '';
  return '<div class="tv-remind tv-home-block" role="status"><span class="tv-remind-ic">'+iconSVG('bell',17)+'</span>'+
    '<span class="tv-remind-t">Hoy todavía te falta: <b>'+esc(tvCoachList(pend.map(function(h){ return h.label; })))+'</b>.</span>'+
    '<span class="tv-remind-act">'+pend.slice(0,3).map(function(h){ return '<button type="button" class="tv-remind-b" data-tv-go="'+esc(TV_COACH_HABIT_GO[h.id]||"diario")+'">'+esc(h.label)+'</button>'; }).join('')+'</span></div>';
}
function tvHomeWeekHTML(){
  if(!state.settings.notifications.weeklySummary) return '';
  var today = todayISO(), days = [], total = 0, dows = ["D","L","M","X","J","V","S"];
  for(var i=6; i>=0; i--){ var d = addDaysISO(today, -i), n = tvDayPracticeCount(d); total += n; days.push({d:d, n:n}); }
  var best = days.reduce(function(a, b){ return b.n>a.n ? b : a; }, days[0]);
  return '<div class="card tv-c tv-week tv-home-block"><div class="tv-week-head"><div><h2>Tu semana</h2><p class="sub">'+total+' de 56 prácticas en los últimos 7 días'+(best.n ? '. Tu mejor día: '+esc(fmtDateLong(best.d))+' ('+best.n+').' : '.')+'</p></div>'+
    '<button type="button" class="tv-quick-edit" data-tv-go="config:notificaciones" aria-label="Ajustar los avisos de Inicio">'+iconSVG('gear',14)+'</button></div>'+
    '<div class="tv-week-bars" role="img" aria-label="'+esc('Prácticas por día: '+days.map(function(x){ return dows[parseISO(x.d).getDay()]+' '+x.n; }).join(', '))+'">'+days.map(function(x){
      return '<div class="tv-week-col'+(x.d===today?' is-today':'')+'"><span class="tv-week-bar"><i style="height:'+Math.max(x.n?6:0, Math.round(x.n/8*100))+'%"></i></span><b>'+x.n+'</b><small>'+dows[parseISO(x.d).getDay()]+'</small></div>';
    }).join('')+'</div></div>';
}

/* ---- Ayuda y soporte ----
   Antes: preguntas de cuando la app vivía en Claude («se guarda en este artefacto»), un correo
   de soporte que se abría hacia tu propio correo y una nota de privacidad que no era cierta.
   Ahora: respuestas que cuentan cómo funciona de verdad (dónde se guarda, quién lo ve, IA,
   WhatsApp, pagos), el correo de soporte que pone el administrador y los datos legales. */
function tvContact(){
  var site = state.cmsSite || (TV_API.config && TV_API.config.site) || {};
  var t = function(k){ return String(site[k]||"").trim(); };
  /* David (2026-11-24): datos fijos de VDN Value, S.L. si Administración no tiene otros; sin Registro Mercantil. */
  return {name:t('legalName') || 'VDN Value, S.L.', nif:t('legalNif') || 'B05838172', address:t('legalAddress') || 'Calle Medina Azahara 13, 29630 Benalmádena (Málaga), España', registry:'',
          privacy:t('privacyEmail') || 'david@vdnvalue.com', dpo:t('dpoEmail'), support:t('supportEmail') || t('privacyEmail') || 'david@vdnvalue.com'};
}
function tvLegalURL(view){ return TV_SITE_URL + '#' + view; }
function tvFaqData(){
  var cfg = tvPlansConfig(), P = cfg.plans.pro, B = cfg.plans.basico, trial = cfg.trial, c = tvContact();
  var api = !!TV_API.active, mail = c.support ? '<a href="mailto:'+esc(c.support)+'">'+esc(c.support)+'</a>' : 'nuestro correo de soporte';
  var priv = c.privacy ? '<a href="mailto:'+esc(c.privacy)+'">'+esc(c.privacy)+'</a>' : mail;
  var link = function(view, label){ return '<a href="'+esc(tvLegalURL(view))+'" target="_blank" rel="noopener">'+label+'</a>'; };
  return [
    {group:"Tu cuenta", items:[
      {q:"¿Para qué sirve validar mi correo?", a:"Confirma que el correo es tuyo, te permite recuperar la contraseña y es el paso con el que aceptas la "+link('privacidad','Política de privacidad y tratamiento de datos')+". Se hace en <b>Configuración → Mi perfil → Validar correo</b>: te enviamos un código de 6 dígitos y lo escribes allí. El código caduca a los 30 minutos."},
      {q:"¿Cómo cambio mi contraseña? ¿Y si la olvidé?", a:"Cámbiala en <b>Configuración → Seguridad y privacidad</b>."+(api ? " Si la olvidaste, cierra sesión y pulsa «¿Olvidaste tu contraseña?» en la pantalla de entrada: te llega un enlace por correo que caduca en una hora." : "")},
      {q:"¿Cómo cambio mi nombre de usuario?", a:"En <b>Configuración → Mi perfil → Tu cuenta</b>. Mientras escribes te decimos si está libre. Puede tener de 3 a 20 caracteres: letras sin tilde, números, punto, guion o guion bajo."},
      {q:"¿Por qué no puedo cambiar el correo con el que entro?", a:"Por seguridad, el correo de acceso solo lo cambia el equipo de The Value. Escríbenos a "+mail+" desde tu correo actual. Después tendrás que validar el nuevo."}
    ]},
    {group:"Tus datos y privacidad", items:[
      {q:"¿Dónde se guardan mis datos?", a: api ?
        "En la base de datos de The Value, en el servidor (alojamiento web) donde está instalada la plataforma. Viajan por una conexión cifrada (HTTPS) y tu contraseña se guarda con hash, así que nadie puede leerla. Los datos de tu tarjeta no pasan por aquí: los gestionan Stripe o PayPal." :
        "En esta versión de demostración (sin servidor) se guardan solo en este navegador. En la versión instalada se guardan en la base de datos de The Value, en el servidor donde está la plataforma."},
      {q:"¿Quién puede ver lo que escribo?", a:"Solo tú. Tus registros del programa (prácticas, diario, pensamientos, medidas…) son privados: no los ven otros miembros ni el equipo desde la plataforma. El equipo solo ve los datos de tu cuenta (nombre, correo, teléfono, plan y pagos) para darte soporte."},
      {q:"¿Qué ven los demás en Comunidad?", a:"Tu nombre, tu foto si la subes, tu perfil de comunidad y lo que publicas o compartes. En <b>Comunidad → Mi perfil</b> eliges qué actividades se comparten. Los mensajes directos solo los ven las personas de la conversación."},
      {q:"¿La IA de Value o el coach leen mis datos?", a:"Para responderte usan tus registros. Si el administrador activó la IA, tu consulta y un resumen de tus registros se envían a un proveedor de inteligencia artificial (Anthropic) solo para generar la respuesta. Si no está activada, el coach responde con reglas dentro de la propia app."},
      {q:"¿Qué pasa si conecto WhatsApp?", a:"Lo que escribes al número de The Value se guarda como nota en tu diario. Para eso tu número y tus mensajes pasan por WhatsApp (Meta). Puedes desconectarlo cuando quieras en <b>Mi diario</b> o escribiendo «desconectar» en el chat."},
      {q:"¿Cómo descargo o borro mis datos?", a:"En <b>Configuración → Seguridad y privacidad</b>: «Descargar mis datos» te da un archivo .json con todo; «Borrar todos mis datos» lo elimina para siempre (tu cuenta sigue activa). Para borrar también la cuenta, escríbenos a "+mail+"."}
    ]},
    {group:"Planes y pagos", items:[
      {q:"¿Cómo funciona la prueba gratis?", a: (trial.active && trial.days>0) ?
        "Al registrarte tienes <b>"+trial.days+" días de Pro gratis</b>, sin tarjeta. Al terminar eliges un plan. Si no eliges, tus datos se quedan guardados y vuelves a tenerlo todo cuando contrates." :
        "Ahora mismo no hay prueba gratis. Puedes elegir un plan en <b>Configuración → Mi perfil</b>."},
      {q:"¿Qué planes hay?", a:"<b>Pro</b>: el programa completo, pago único de "+esc(tvMoney(P.price))+(P.durationDays ? ' por '+P.durationDays+' días' : '')+". <b>Básico</b>: "+esc(tvMoney(B.price))+" al mes, con renovación automática hasta que canceles. Los precios incluyen IVA."},
      {q:"¿Cómo pago? ¿Guardan mi tarjeta?", a:"Con tarjeta, Apple Pay o Google Pay a través de Stripe, o con PayPal. The Value no guarda los datos de tu tarjeta: los gestiona la pasarela de pago. Tus pagos quedan en <b>Mi perfil → Tu membresía</b>."},
      {q:"¿Puedo cancelar o pedir la devolución?", a:"Sí. Tienes <b>15 días de garantía</b>: si el programa no es para ti, te devolvemos el 100 %. Para cancelar el plan Básico: si pagaste con PayPal, desde tu cuenta de PayPal; si pagaste con tarjeta, escríbenos a "+mail+". Más detalles en los "+link('terminos','Términos y condiciones')+"."}
    ]},
    {group:"El programa", items:[
      {q:"¿The Value sustituye a un psicólogo o a un médico?", a:"No. Es un programa educativo y de desarrollo personal. Si estás pasando por un momento de riesgo, busca a un profesional o llama al número de emergencias de tu país (112 en España, 123 en Colombia)."},
      {q:"¿Puedo usar The Value en el móvil?", a: api ? "Sí, desde el navegador del móvil, con la misma cuenta. Lo que guardas en un dispositivo aparece en los demás." : "Sí, desde el navegador del móvil. En esta demostración sin servidor, cada navegador guarda sus propios datos."}
    ]}
  ];
}
function configAyudaHTML(){
  var c = tvContact(), a = tvAcct(), p = state.settings.profile, admin = tvIsAdmin();
  var faq = tvFaqData();
  var html = '<div class="card tv-set tv-help"><div class="tv-help-head"><div><h2>Centro de ayuda</h2><p class="sub">Respuestas sobre tu cuenta, tus datos, los pagos y el programa.</p></div></div>'+
    '<label class="tv-help-search">'+iconSVG('search',16)+'<input type="search" id="tv-help-q" placeholder="Busca una pregunta" aria-label="Buscar en la ayuda" autocomplete="off"></label>'+
    faq.map(function(g){
      return '<section class="tv-help-group"><h3>'+esc(g.group)+'</h3>'+g.items.map(function(f){
        return '<details class="tv-faq"><summary><span>'+esc(f.q)+'</span>'+iconSVG('chevronDown',16)+'</summary><div class="tv-faq-a">'+f.a+'</div></details>';
      }).join('')+'</section>';
    }).join('')+
    '<p class="tv-help-none" id="tv-help-none" hidden>No encontramos nada con esas palabras. Escríbenos y te ayudamos.</p>'+
  '</div>';

  html += '<div class="card tv-set tv-help-contact"><h2>Escríbenos</h2>'+
    (c.support ?
      '<p class="sub">Cuéntanos qué pasó. Se abre tu correo con el mensaje listo para <b>'+esc(c.support)+'</b>, con la versión de la app para que podamos ayudarte antes.</p>'+
      '<textarea id="config-support-msg" placeholder="Describe el problema o tu consulta" rows="4"></textarea>'+
      '<div class="tv-help-act"><button class="btn primary" type="button" id="config-support-send">'+iconSVG('mail',14)+'<span>Escribir a soporte</span></button>'+
      '<a class="tv-linkbtn" href="mailto:'+esc(c.support)+'">'+esc(c.support)+'</a></div>'
    : (admin ?
      '<p class="tv-admin-warn">'+iconSVG('alert',15)+'<span>Falta el correo de soporte. Añádelo en <b>Administración → Textos de la web → Datos legales y contacto</b> y aparecerá aquí para todos.</span></p>'
      : '<p class="sub">Pronto podrás escribirnos desde aquí. Mientras tanto, usa el correo con el que contrataste.</p>'))+
  '</div>';

  var missing = [];
  if(!c.name) missing.push('razón social'); if(!c.nif) missing.push('NIF/CIF'); if(!c.address) missing.push('domicilio'); if(!c.privacy) missing.push('correo de privacidad');
  html += '<div class="card tv-set tv-legal"><h2>Legal y privacidad</h2>'+
    (admin && missing.length ? '<p class="tv-admin-warn">'+iconSVG('alert',15)+'<span>Solo lo ves tú: faltan '+esc(missing.join(', '))+'. Mientras falten, la web muestra huecos entre corchetes. Complétalo en <b>Administración → Textos de la web</b>.</span></p>' : '')+
    '<div class="tv-legal-who">'+
      '<div><span class="tv-acct-label">Responsable de tus datos</span><b>'+esc(c.name || 'The Value (Grupo VDN)')+'</b>'+
        (c.nif ? '<small>NIF/CIF: '+esc(c.nif)+'</small>' : '')+(c.address ? '<small>'+esc(c.address)+'</small>' : '')+(c.registry ? '<small>'+esc(c.registry)+'</small>' : '')+'</div>'+
      (c.privacy ? '<div><span class="tv-acct-label">Privacidad y tus derechos</span><b><a href="mailto:'+esc(c.privacy)+'">'+esc(c.privacy)+'</a></b><small>Acceso, corrección, borrado, oposición, limitación y portabilidad.</small></div>' : '')+
      (c.dpo ? '<div><span class="tv-acct-label">Delegado de protección de datos</span><b><a href="mailto:'+esc(c.dpo)+'">'+esc(c.dpo)+'</a></b></div>' : '')+
    '</div>'+
    '<div class="tv-legal-consent">'+(a.policyAcceptedAt ?
      iconSVG('check',15)+'<span>Aceptaste la Política de privacidad y tratamiento de datos el '+esc(tvFmtDate(a.policyAcceptedAt))+(a.policyVersion ? ' (versión del '+esc(tvFmtDate(a.policyVersion+'T12:00:00Z'))+')' : '')+'.</span>' :
      iconSVG('alert',15)+'<span>Aún no has aceptado la Política de privacidad y tratamiento de datos. Se hace al validar tu correo.</span><button type="button" class="btn" data-acct-verify>Validar correo</button>')+'</div>'+
    '<nav class="tv-legal-links" aria-label="Documentos legales">'+
      [['privacidad','Política de privacidad'],['terminos','Términos y condiciones'],['aviso-legal','Aviso legal'],['cookies','Política de cookies']].map(function(d){
        return '<a href="'+esc(tvLegalURL(d[0]))+'" target="_blank" rel="noopener">'+iconSVG('external',14)+'<span>'+d[1]+'</span></a>';
      }).join('')+
    '</nav>'+
    '<p class="sub tv-legal-note">Si crees que no tratamos bien tus datos, puedes reclamar ante la autoridad de protección de datos (en España, la AEPD).</p>'+
  '</div>';

  html += '<div class="card tv-set"><h2>Información de la app</h2><div class="tv-set-list">'+
    tvSetRowHTML('Versión', '', '<span class="tv-set-val">v'+esc(String(APP_BUILD))+'</span>')+
    tvSetRowHTML('Tu cuenta', '', '<span class="tv-set-val">'+(p.accountCreatedAt ? 'Desde el '+esc(tvFmtDate(p.accountCreatedAt+'T12:00:00Z')) : '—')+'</span>')+
    tvSetRowHTML('Programa', '', '<span class="tv-set-val">'+TOTAL_DAYS+' días</span>')+
  '</div></div>';
  return html;
}
function wireConfigAyuda(){
  var q = document.getElementById('tv-help-q');
  if(q) q.addEventListener('input', function(){
    var t = tvCoachNorm(q.value), any = false;
    $all('.tv-help-group').forEach(function(g){
      var shown = 0;
      $all('.tv-faq', g).forEach(function(d){
        var hit = !t || tvCoachNorm(d.textContent).indexOf(t)>=0;
        d.hidden = !hit; if(hit) shown++;
        if(t && hit && !d.open) d.open = true;
        if(!t) d.open = false;
      });
      g.hidden = !shown; if(shown) any = true;
    });
    var none = document.getElementById('tv-help-none'); if(none) none.hidden = any;
  });
  var vb = document.querySelector('.tv-legal [data-acct-verify]'); if(vb) vb.addEventListener('click', tvVerifyOpen);
  var btn = document.getElementById('config-support-send');
  if(btn) btn.addEventListener('click', function(){
    var c = tvContact(), a = tvAcct(), msg = (document.getElementById('config-support-msg').value||"").trim();
    if(!c.support) return;
    var subject = encodeURIComponent("Soporte The Value");
    var body = encodeURIComponent((msg || "(Escribe aquí tu consulta)")+"\n\n—\nCuenta: "+(a.email||"")+(a.username ? " (@"+a.username+")" : "")+"\nVersión: v"+APP_BUILD+"\nFecha: "+todayISO()+"\nNavegador: "+String(navigator.userAgent||"").slice(0,140));
    window.location.href = "mailto:"+c.support+"?subject="+subject+"&body="+body;
  });
}

/* ---- Exportar / eliminar todos los datos ---- */
function buildFullDataExport(){
  return {
    exportedAt: new Date().toISOString(),
    appBuild: APP_BUILD,
    profile: state.settings.profile,
    settings: state.settings,
    days: state.days,
    purpose: state.purpose,
    valuesHistory: state.valuesHistory,
    valoresEval: state.valoresEval,
    valoresPractica: state.valoresDiario,
    perdonPrograma: state.perdonMod,
    creenciasPrograma: state.creenciasMod,
    creenciasIcpPrograma: state.creenciasIcp,
    perdonIcpPrograma: state.perdonIcpProg,
    mapaVidaPrograma: state.mapaVidaProg,
    valoresIcpPrograma: state.valoresProg,
    capacidadesIcpPrograma: state.capacidadesProg,
    emocionesIcpPrograma: state.emocionesProg,
    gratitudIcpPrograma: state.gratitudProg,
    abundanciaIcpPrograma: state.abundanciaProg,
    visualizacionIcpPrograma: state.visualizacionProg,
    propositoIcpPrograma: state.propositoProg,
    fortalezas: state.fortalezas,
    emocionesGestion: state.emocionesMem,
    propositoRegistro: state.propositoMod,
    agradecimiento: state.agradecimiento,
    abundanciaMentalidad: state.abundanciaMod,
    visualizacionWoop: state.visualizacionMod,
    pensamientosGestion: state.pensamientosMod,
    valoresMeses: state.valoresMeses,
    valoresSemanas: state.valoresSemanas,
    valueDefinitions: state.valueDefinitions,
    principlesHistory: state.principlesHistory,
    icpWorkshops: state.icpWorkshops,
    icpBeliefRatings: state.icpBeliefRatings,
    icpThoughts: state.icpThoughts,
    icpBeliefTransforms: state.icpBeliefTransforms,
    icpMeditationCounts: state.icpMeditationCounts,
    icpMeditationNotes: state.icpMeditationNotes,
    purposeLessonProgress: state.purposeLessonProgress,
    principiosLessonProgress: state.principiosLessonProgress,
    valoresLessonProgress: state.valoresLessonProgress,
    creenciasLessonProgress: state.creenciasLessonProgress,
    gratitudIcpLessonProgress: state.gratitudIcpLessonProgress,
    abundanciaIcpLessonProgress: state.abundanciaIcpLessonProgress,
    emocionesIcpLessonProgress: state.emocionesIcpLessonProgress,
    visualizacionIcpLessonProgress: state.visualizacionIcpLessonProgress,
    perdonIcpLessonProgress: state.perdonIcpLessonProgress,
    mapaVidaLessonProgress: state.mapaVidaLessonProgress,
    emotions: state.emotions,
    forgivenessItems: state.forgivenessItems,
    visualizations: state.visualizations,
    journalEntries: state.journalEntries,
    journalNotes: state.journalNotes,
    icpNegCategories: state.icpNegCategories,
    fisicoEntrenamientos: state.fisicoEntrenamientos,
    fisicoMedidas: state.fisicoMedidas,
    nutritionProfile: state.nutriProfile,
    onboarding: state.onboarding,
    nutritionLog: state.nutriLog,
    nutritionDiets: {items: state.nutriDiets, active: state.nutriDietActive, ingredients: state.nutriIngredients},
    affirmationRatings: state.affirmationRatings,
    affirmationsList: state.affirmationsList,
    gratitudeList: state.gratitudeList,
    gratitudeRatings: state.gratitudeRatings,
    caminoCompromisosText: state.caminoCompromisosText,
    caminoPotencial: state.caminoPotencial,
    caminoBarrerasText: state.caminoBarrerasText,
    caminoRelacionesText: state.caminoRelacionesText,
    caminoContribucionText: state.caminoContribucionText,
    caminoProyecto: state.caminoProyecto,
    caminoReflexionFinalText: state.caminoReflexionFinalText,
    mapaVidaItems: state.mapaVidaItems,
    mapaVidaActividad: state.mapaVidaActividad,
    mapaVidaCategorias: state.mapaVidaCats,
    capacidadesItems: state.capacidadesItems,
    capacidadesNuevas: state.capacidadesNuevas,
    caminoLevelsCompleted: state.caminoLevelsCompleted
  };
}
function showDownloadStatus(msg){
  var el = document.getElementById('config-download-status');
  if(el) el.textContent = msg;
}
function downloadMyData(){
  var data = buildFullDataExport();
  var json = JSON.stringify(data,null,2);
  var filename = "thevalue_datos_"+todayISO()+".json";
  if(!window.claude || !window.claude.use){ showDownloadStatus("Este navegador no permite descargar el archivo. Prueba desde otro navegador."); return; }
  showDownloadStatus("Preparando descarga…");
  window.claude.use("downloads").then(function(downloads){
    if(!downloads){ showDownloadStatus("Este navegador no permite descargar el archivo. Prueba desde otro navegador."); return; }
    downloads.save({filename:filename, data:json}).then(function(res){
      showDownloadStatus(res.status==="saved" ? "Descarga lista." : "Archivo enviado.");
    }).catch(function(err){
      var code = err && err.code;
      if(code==="declined") showDownloadStatus("Descarga cancelada.");
      else if(code==="rate_limited") showDownloadStatus("Ya hay una descarga en curso — espera un momento e inténtalo de nuevo.");
      else showDownloadStatus("No se pudo descargar: "+(err && err.message ? err.message : "error desconocido"));
    });
  }).catch(function(){ showDownloadStatus("No se pudo preparar la descarga. Inténtalo de nuevo."); });
}
function deleteAllMyData(onDone){
  if(!state.db){ if(onDone) onDone(); return; }
  // Incluye gamificationXp/gamificationChallenges: antes se quedaban huérfanas tras "Eliminar
  // todos mis datos" (todo el historial de XP, nivel y retos sobrevivía al borrado "total").
  var cols = ["days","purpose","igpHistory","valuesHistory","valoresMeses","valoresSemanas","principlesHistory","icpWorkshops","icpThoughts","icpBeliefTransforms","purposeLessonProgress","principiosLessonProgress","valoresLessonProgress","creenciasLessonProgress","gratitudIcpLessonProgress","abundanciaIcpLessonProgress","emocionesIcpLessonProgress","visualizacionIcpLessonProgress","perdonIcpLessonProgress","mapaVidaLessonProgress","emotions","forgivenessItems","visualizations","journalEntries","journalNotes","fisicoEntrenamientos","fisicoMedidas","gamificationXp","gamificationChallenges","retosPlan","mapaVidaItems","mapaVidaWhatsappRequests","capacidadesItems","capacidadesNuevas","capacidadesLessonProgress","nutritionLog"];
  var pending = cols.length;
  function colDone(){ pending--; if(pending<=0) finishReset(); }
  cols.forEach(function(name){
    uColl(name).get().then(function(snap){
      snap.docs.forEach(function(d){ uColl(name).doc(d.id).delete().catch(function(e){console.error(e);}); });
      colDone();
    }).catch(function(e){ console.error(e); colDone(); });
  });
  // Incluye icpBeliefsList (tus creencias personalizadas de "código personal"), gamificationProfile
  // (nivel/XP acumulada) y analisisReports (informes guardados): mismo motivo que arriba.
  var cfgDocs = ["creenciasIcp","perdonIcpPrograma","mapaVidaPrograma","valoresPrograma","capacidadesPrograma","emocionesPrograma","gratitudPrograma","abundanciaPrograma","visualizacionPrograma","propositoPrograma","affirmationRatings","affirmationsList","gratitudeRatings","gratitudeList","icpBeliefRatings","icpMeditationCounts","icpMeditationNotes","mapaVidaActividad","mapaVidaCategorias","icpNegCategories","valueDefinitions","settings","icpBeliefsList","gamificationProfile","analisisReports","caminoCompromisos","caminoPotencial","caminoBarreras","caminoRelaciones","caminoContribucion","caminoProyecto","caminoReflexionFinal","caminoLevelsCompleted","mapaVidaAnalisis","capacidadesCategorias","capacidadesAnalisis","pensamientoAnalisis","nutritionProfile","nutritionDiets","onboarding","valoresEval","fortalezas","emociones","propositoMod","agradecimiento","abundancia","visualizacion","pensamientos","valoresDiario","perdon","creencias"];
  cfgDocs.forEach(function(name){ uDoc("config/"+name).delete().catch(function(e){}); });
  mvMyInvites().forEach(function(v){ if(state.db) state.db.collection("mapaVidaInvitaciones").doc(v.id).delete().catch(function(e){}); });
  state.mapaVidaInvites = [];
  function finishReset(){
    state.days={}; state.purpose=[]; state.valuesHistory=[]; state.principlesHistory=[];
    state.valoresEval={}; state.valoresMeses={}; state.valoresSemanas={}; state.fortalezas={}; state.fzCk=null; state.fzNm=null; state.emocionesMem={}; state.emCk=null; state.emNm=null; state.propositoMod={}; state.creenciasIcp={}; state.perdonIcpProg={}; state.mapaVidaProg={}; state.valoresProg={}; state.capacidadesProg={}; state.emocionesProg={}; state.gratitudProg={}; state.abundanciaProg={}; state.visualizacionProg={}; state.propositoProg={}; state.ppCk=null; state.ppUi=null; state.agradecimiento={}; state.grCk=null; state.grUi=null; state.abundanciaMod={}; state.abmCk=null; state.abmUi=null; state.visualizacionMod={}; state.vzmCk=null; state.vzmUi=null; state.pensamientosMod={}; state.ptCk=null; state.ptNm=null; state.valoresDiario={}; state.vdCk=null; state.perdonMod={}; state.pdmCk=null; state.pdmNew=null; state.pdmHer=null; state.creenciasMod={}; state.crmCk=null; state.crmNew=null; state.crmSel=null; state.vdProgSel=null; state.vdEvalK=null;
    state.icpWorkshops=[]; state.icpThoughts=[]; state.icpBeliefTransforms=[]; state.purposeLessonProgress={}; state.principiosLessonProgress={}; state.valoresLessonProgress={}; state.creenciasLessonProgress={}; state.gratitudIcpLessonProgress={}; state.abundanciaIcpLessonProgress={}; state.emocionesIcpLessonProgress={}; state.visualizacionIcpLessonProgress={}; state.perdonIcpLessonProgress={}; state.mapaVidaLessonProgress={}; state.emotions=[]; state.forgivenessItems=[]; state.visualizations=[]; state.journalEntries=[]; state.journalNotes=[]; state.fisicoEntrenamientos=[]; state.fisicoMedidas=[]; state.mapaVidaItems=[]; state.mapaVidaWhatsappRequests=[]; state.capacidadesItems=[]; state.capacidadesNuevas=[]; state.capacidadesCategorias=[]; state.capacidadesLessonProgress={}; state.pensamientoAnalisis=null;
    state.affirmationRatings={}; state.gratitudeRatings={}; state.icpBeliefRatings={}; state.icpMeditationCounts={}; state.icpMeditationNotes={}; state.mapaVidaActividad={}; state.mapaVidaCats={list:[]}; state.valueDefinitions={}; state.caminoCompromisosText=""; state.caminoPotencial={fortalezas:"",debilidades:"",habilidades:"",oportunidades:""}; state.caminoBarrerasText=""; state.caminoRelacionesText=""; state.caminoContribucionText=""; state.caminoProyecto={nombre:"",beneficiarios:"",plan:"",indicadores:""}; state.caminoReflexionFinalText=""; state.caminoLevelsCompleted={};
    state.settings = defaultSettings();
    state.icpBeliefsList = ICP_BELIEFS_FIXED.slice();
    state.affirmationsList = AFFIRMATIONS.slice();
    state.gratitudeList = GRATITUDE_ITEMS.slice();
    state.analisisReports = [];
    state.onboarding = {};
    state.nutriLog = {}; state.nutriProfile = null; state.nutriDiets = []; state.nutriDietActive = null; state.nutriIngredients = []; state.dietDraft = null;
    state.gamProfile = gamDefaultProfile();
    state.gamXpHistory = []; state.gamChallenges = []; state.gamAwardedKeys = {};
    state.lastAccessStamped = false;
    applySettingsSideEffects();
    renderAll();
    if(onDone) onDone();
  }
}

/* ---- Router principal de Configuración ---- */
function renderConfig(){
  var cfgTitle = sectionTitleHTML("Configuración","Tu centro de administración personal: perfil, seguridad, preferencias y más");
  if(!state.settingsLoaded){
    var elapsed = state.subscribeStartedAt ? (Date.now()-state.subscribeStartedAt) : 0;
    $("#main").innerHTML = cfgTitle + loadingOrStuckCard("Configuración", elapsed<=10000);
    var rb = $('#retry-db-load'); if(rb) rb.addEventListener('click', function(){ initDb(); });
    if(elapsed<=10000) setTimeout(function(){ if(state.activeTab==="config" && !state.settingsLoaded) renderConfig(); }, 2000);
    return;
  }
  if(state.configSection==="admin_gamificacion" && !state.me.isOwner) state.configSection = "perfil";
  if(state.configSection==="admin" && !tvIsAdmin()) state.configSection = "perfil";
  if(state.configSection==="admin"){
    $("#main").innerHTML = sectionTitleHTML("Administración", "Construye la app: módulos, usuarios, contenido y planes") + '<div data-admin-host>'+tvAdminHTML()+'</div>';
    tvWireAdmin();
    return;
  }
  var content;
  switch(state.configSection){
    case "seguridad": content = configSeguridadHTML(); break;
    case "preferencias": content = configPreferenciasHTML(); break;
    case "notificaciones": content = configNotificacionesHTML(); break;
    case "personalizacion": content = configPersonalizacionHTML(); break;
    case "admin_gamificacion": content = gamAdminHTML(); break;
    case "admin": content = tvAdminHTML(); break;
    case "ayuda": content = configAyudaHTML(); break;
    default: content = configPerfilHTML();
  }
  $("#main").innerHTML = cfgTitle + '<div class="config-shell">' + configNavHTML() + '<div class="config-body">'+content+'</div></div>';
  wireConfigNav();
  switch(state.configSection){
    case "seguridad": wireConfigSeguridad(); break;
    case "preferencias": wireConfigPreferencias(); break;
    case "notificaciones": wireConfigNotificaciones(); break;
    case "personalizacion": wireConfigPersonalizacion(); break;
    case "admin_gamificacion": wireGamAdmin(); break;
    case "admin": tvWireAdmin(); break;
    case "ayuda": wireConfigAyuda(); break;
    default: wireConfigPerfil();
  }
}

/* ====================================================================
   COMUNIDAD — espacio social privado de The Value
   ==================================================================== */
function cid(prefix){ return prefix+"_"+Date.now()+"_"+Math.random().toString(36).slice(2,8); }
function nowISO(){ return new Date().toISOString(); }
function myUid(){ return state.me && state.me.id; }
function stripLocal(obj){
  var o = Object.assign({}, obj);
  delete o._localUpdatedAt; delete o._localDeleted; delete o.id;
  return o;
}
function communityCoreLoaded(){
  return state.userApiLoaded && state.communityProfilesLoaded && state.communityPostsLoaded && state.communityCommentsLoaded && state.communityReactionsLoaded && state.communityFollowsLoaded;
}

/* ---- Perfil comunitario propio ---- */
function defaultCommunityProfile(){
  return { bio:"", interests:"", personalGoals:"", joinedAt: nowISO(), blockedUids:[],
    shareDefaults:{fisico:true, alimentacion:true, icpWorkshops:true, abundancia:true, gratitud:false, creencias:false} };
}
function myCommunityProfile(){
  var uid = myUid();
  return (uid && state.communityProfiles[uid]) || null;
}
function saveMyCommunityProfile(patch){
  var uid = myUid(); if(!uid) return;
  var current = state.communityProfiles[uid] || defaultCommunityProfile();
  var merged = Object.assign({}, current, patch, {_localUpdatedAt: Date.now()});
  state.communityProfiles[uid] = merged;
  state.settingsJustSaved.communityProfile = Date.now();
  if(state.db) state.db.doc("communityProfiles/"+uid).set(stripLocal(merged)).catch(function(e){ console.error(e); });
}
function communityIsBlocked(uid){
  var mp = myCommunityProfile();
  return !!(mp && mp.blockedUids && mp.blockedUids.indexOf(uid)>=0);
}
function communityToggleBlock(uid){
  var mp = myCommunityProfile() || defaultCommunityProfile();
  var list = (mp.blockedUids||[]).slice();
  var i = list.indexOf(uid);
  if(i>=0) list.splice(i,1); else list.push(uid);
  saveMyCommunityProfile({blockedUids:list});
}

/* ---- Resolución de identidad en vivo (nunca se guarda) ---- */
function communityResolveProfiles(ids, onReady){
  ids = (ids||[]).filter(function(id){ return id && !state.communityProfileCache[id]; });
  if(!state.userApi || ids.length===0){ if(onReady) onReady(); return; }
  state.userApi.profiles(ids).then(function(map){
    Object.keys(map).forEach(function(id){ state.communityProfileCache[id] = map[id]; });
    if(onReady) onReady();
    else if(state.activeTab==="comunidad") renderAll();
  }).catch(function(){ if(onReady) onReady(); });
}
function communityDisplayFor(uid){
  if(!uid) return {name:"Alguien", avatarUrl:"", color:"#6B6A74", isMe:false};
  if(state.me.id && uid===state.me.id) return {name: state.me.name||"Tú", avatarUrl: tvMyAvatar(), color: state.me.color, isMe:true};
  var p = state.communityProfileCache[uid];
  if(p) return {name: p.name || "Alguien", avatarUrl: p.avatarUrl, color: p.color, isMe:false, guest: p.guest};
  communityResolveProfiles([uid]);
  return {name:"Cargando…", avatarUrl:"", color:"#9B99A3", isMe:false};
}

/* ---- Seguir ---- */
function communityFollowingList(){
  var uid = myUid();
  var f = uid && state.communityFollows[uid];
  return (f && f.following) || [];
}
function communityIsFollowing(uid){ return communityFollowingList().indexOf(uid)>=0; }
function communityToggleFollow(uid){
  var me = myUid(); if(!me || me===uid) return;
  var list = communityFollowingList().slice();
  var i = list.indexOf(uid);
  var wasFollowing = i>=0;
  if(i>=0) list.splice(i,1); else list.push(uid);
  var merged = {following:list, _localUpdatedAt:Date.now()};
  state.communityFollows[me] = merged;
  if(state.db) state.db.doc("communityFollows/"+me).set(stripLocal(merged)).catch(function(e){ console.error(e); });
  if(!wasFollowing) communityNotify(uid, "follow", "Te empezó a seguir", null);
  renderAll();
}

/* ---- Reacciones ---- */
function communityMyReactionFor(postId){
  var uid = myUid();
  var r = uid && state.communityReactions[uid];
  return (r && r.byPost && r.byPost[postId]) || null;
}
function communityReactionCounts(postId){
  var counts = {}; var total = 0;
  Object.keys(state.communityReactions).forEach(function(uid){
    var r = state.communityReactions[uid];
    var t = r && r.byPost && r.byPost[postId];
    if(t){ counts[t] = (counts[t]||0)+1; total++; }
  });
  return {counts:counts, total:total};
}
function communityToggleReaction(postId, type){
  var uid = myUid(); if(!uid) return;
  var current = state.communityReactions[uid] || {byPost:{}};
  var byPost = Object.assign({}, current.byPost);
  var isSame = byPost[postId]===type;
  if(isSame) delete byPost[postId]; else byPost[postId] = type;
  var merged = {byPost:byPost, _localUpdatedAt:Date.now()};
  state.communityReactions[uid] = merged;
  if(state.db) state.db.doc("communityReactions/"+uid).set(stripLocal(merged)).catch(function(e){ console.error(e); });
  if(!isSame){
    var post = state.communityPosts.filter(function(p){return p.id===postId;})[0];
    if(post && post.authorId!==uid) communityNotify(post.authorId, "reaction", "reaccionó a tu publicación", postId);
  }
  renderAll();
}

/* ---- Publicaciones ---- */
function communityVisiblePosts(){
  var mp = myCommunityProfile();
  var blockedByMe = (mp && mp.blockedUids) || [];
  return state.communityPosts.filter(function(p){ return blockedByMe.indexOf(p.authorId)<0; });
}
function communityOrderedFeed(){
  var posts = communityVisiblePosts();
  if(state.communityFeedGroupFilter) posts = posts.filter(function(p){ return p.groupId===state.communityFeedGroupFilter; });
  if(state.communityFeedOrder==="siguiendo"){
    var following = communityFollowingList();
    posts = posts.filter(function(p){ return following.indexOf(p.authorId)>=0 || p.authorId===myUid(); });
  } else if(state.communityFeedOrder==="destacadas"){
    posts = posts.filter(function(p){ return !!p.pinned; });
  }
  posts = posts.slice().sort(function(a,b){ return (b.createdAt||"").localeCompare(a.createdAt||""); });
  if(state.communityFeedOrder==="populares"){
    posts = posts.slice().sort(function(a,b){
      var sa = communityReactionCounts(a.id).total + communityCommentsFor(a.id).length;
      var sb = communityReactionCounts(b.id).total + communityCommentsFor(b.id).length;
      return sb-sa;
    });
  }
  return posts;
}
function communityCreatePost(obj){
  var uid = myUid(); if(!uid) return;
  var id = cid("p");
  var data = Object.assign({
    authorId: uid, createdAt: nowISO(), category: "Reflexión", text:"", groupId:null, challengeId:null,
    sourceModule:null, sourceLabel:null, pinned:false
  }, obj, {id:id, _localUpdatedAt: Date.now()});
  state.communityPosts.push(data);
  if(state.db) state.db.collection("communityPosts").doc(id).set(stripLocal(data)).catch(function(e){ console.error(e); });
  return data;
}
function communityDeletePost(postId){
  var post = state.communityPosts.filter(function(p){return p.id===postId;})[0];
  if(!post) return;
  if(!(post.authorId===myUid() || state.me.canEdit)) return;
  state.communityPosts = state.communityPosts.filter(function(p){ return p.id!==postId; });
  if(state.db) state.db.collection("communityPosts").doc(postId).delete().catch(function(e){ console.error(e); });
  var toRemove = state.communityComments.filter(function(c){ return c.postId===postId; });
  toRemove.forEach(function(c){ if(state.db) state.db.collection("communityComments").doc(c.id).delete().catch(function(){}); });
  state.communityComments = state.communityComments.filter(function(c){ return c.postId!==postId; });
  renderAll();
}
function communityTogglePin(postId){
  if(!state.me.canEdit) return;
  var post = state.communityPosts.filter(function(p){return p.id===postId;})[0];
  if(!post) return;
  post.pinned = !post.pinned; post._localUpdatedAt = Date.now();
  if(state.db) state.db.collection("communityPosts").doc(postId).update({pinned:post.pinned}).catch(function(e){});
  renderAll();
}

/* ---- Comentarios ---- */
function communityCommentsFor(postId){
  return state.communityComments.filter(function(c){ return c.postId===postId; }).sort(function(a,b){ return (a.createdAt||"").localeCompare(b.createdAt||""); });
}
function communityAddComment(postId, text){
  var uid = myUid(); if(!uid || !text || !text.trim()) return;
  var id = cid("c");
  var data = {id:id, postId:postId, authorId:uid, text:text.trim(), createdAt:nowISO(), _localUpdatedAt:Date.now()};
  state.communityComments.push(data);
  if(state.db) state.db.collection("communityComments").doc(id).set(stripLocal(data)).catch(function(e){ console.error(e); });
  var post = state.communityPosts.filter(function(p){return p.id===postId;})[0];
  if(post && post.authorId!==uid) communityNotify(post.authorId, "comment", "comentó tu publicación", postId);
  renderAll();
}
function communityDeleteComment(commentId){
  var c = state.communityComments.filter(function(x){return x.id===commentId;})[0];
  if(!c) return;
  if(!(c.authorId===myUid() || state.me.canEdit)) return;
  state.communityComments = state.communityComments.filter(function(x){ return x.id!==commentId; });
  if(state.db) state.db.collection("communityComments").doc(commentId).delete().catch(function(e){});
  renderAll();
}

/* ---- Notificaciones ---- */
function communityNotify(toUid, type, text, refId){
  if(!state.db || !toUid || toUid===myUid()) return;
  state.db.doc("communityNotifications/"+toUid).get().then(function(snap){
    var items = (snap.exists && snap.data() && snap.data().items) || [];
    items = items.concat([{id:cid("notif"), type:type, fromUid:myUid(), refId:refId||null, text:text, createdAt:nowISO(), read:false, deleted:false}]).slice(-60);
    state.db.doc("communityNotifications/"+toUid).set({items:items}).catch(function(e){});
  }).catch(function(e){});
}
function communityUnreadCount(){
  // La bandeja de Notificaciones solo muestra logros propios (XP, niveles, insignias) —
  // ver renderNotificaciones(). El contador y el punto de "sin leer" deben coincidir con
  // eso: ni la actividad social (que vive en Comunidad), ni lo ya eliminado.
  return (state.communityNotifications.items||[]).filter(function(n){return !n.read && !n.deleted && n.fromUid==="__gam__";}).length;
}
function communityMarkAllNotificationsRead(){
  var uid = myUid(); if(!uid) return;
  var items = (state.communityNotifications.items||[]).map(function(n){ return (n.fromUid==="__gam__") ? Object.assign({},n,{read:true}) : n; });
  state.communityNotifications = {items:items, _localUpdatedAt:Date.now()};
  if(state.db) state.db.doc("communityNotifications/"+uid).update({items:items}).catch(function(e){ state.db.doc("communityNotifications/"+uid).set({items:items}); });
  renderAll();
}
function communityNotifSetDeleted(id, deleted){
  var uid = myUid(); if(!uid) return;
  var items = (state.communityNotifications.items||[]).map(function(n){
    return (n.id===id) ? Object.assign({},n,{deleted:deleted, deletedAt: deleted ? nowISO() : null}) : n;
  });
  state.communityNotifications = {items:items, _localUpdatedAt:Date.now()};
  if(state.db) state.db.doc("communityNotifications/"+uid).update({items:items}).catch(function(e){ state.db.doc("communityNotifications/"+uid).set({items:items}); });
  renderAll();
}

