/* ==== 12 dic · Parte 22: ajustes de la auditoría UX ====
   1. El reto de 300 días empieza el día en que la persona crea su cuenta (antes, una fecha fija para todos).
   2. Ventanas accesibles: con el inicio de sesión o la ventana de lección abiertos, el fondo queda inactivo,
      el foco no se escapa y vuelve a su sitio al cerrar. Enlace «Saltar al contenido».
   3. Contraste: los títulos pequeños con color de módulo se oscurecen hasta 4,5:1.
   4. Pantalla de carga mientras baja la app.
   5. Al recargar, se vuelve a la misma sección y al mismo curso.
   6. Borradores: lo escrito en ejercicios y tareas se guarda solo y se recupera al volver.
   7. «Marcar como completado» solo se activa con el ejercicio, la tarea y la evaluación hechos.
   8. Una barra de porcentaje sin responder ya no parece marcada al 50 %. */

/* ---------- 1 · Fecha de inicio del reto por persona ---------- */
var TV_START_LEGACY = START_DATE;
function tvUserStart(){
  var p = (state.settings && state.settings.profile) || {}, s = p.retoInicio || p.accountCreatedAt || TV_START_LEGACY;
  s = String(s).slice(0, 10);
  return /^\d{4}-\d\d-\d\d$/.test(s) && s <= todayISO() ? s : TV_START_LEGACY;
}
function tvApplyUserStart(){
  if(!state.settingsLoaded) return;
  var s = tvUserStart(); if(s===START_DATE) return;
  START_DATE = s;
  ['selectedDate','fisicoDraftDate','fisicoMedDraftDate'].forEach(function(k){ if(state[k] && state[k] < START_DATE) state[k] = todayISO(); });
  setTimeout(function(){ try{ tvRenderAllKeep(); }catch(e){} }, 0);
}
applySettingsSideEffects = (function(orig){ return function(){
  var r = orig.apply(this, arguments);
  try{ tvApplyUserStart(); }catch(e){ console.error('p22 inicio', e); }
  return r;
}; })(applySettingsSideEffects);

/* ---------- 2 · Ventanas: fondo inactivo, foco dentro y vuelta al cerrar ---------- */
var P22_DIALOGS = '#tv-auth, #p21-modal.show';
var p22Dlg = null, p22Opener = null, p22Inert = [];
function p22Visible(el){ var r = el.getBoundingClientRect(); return r.width>0 && r.height>0 && getComputedStyle(el).display!=='none'; }
function p22Focusables(el){ return [].filter.call(el.querySelectorAll('a[href],button:not([disabled]),input:not([disabled]):not([type=hidden]),select:not([disabled]),textarea:not([disabled]),[tabindex]:not([tabindex="-1"])'), function(x){ return !x.hidden && x.getClientRects().length; }); }
function p22Sync(){
  var d = null;
  [].some.call(document.querySelectorAll(P22_DIALOGS), function(x){ if(x.parentNode===document.body && p22Visible(x) && !x.classList.contains('tv-auth-leave')){ d = x; return true; } return false; });
  if(d===p22Dlg) return;
  p22Inert.forEach(function(x){ x.inert = false; x.removeAttribute('aria-hidden'); }); p22Inert = [];
  if(p22Dlg && !d){
    var to = (p22Opener && p22Opener.isConnected) ? p22Opener : document.querySelector('#main .p21-back, #main h1, #main h2');
    if(to){ if(!to.matches('a,button,input,select,textarea,[tabindex]')) to.setAttribute('tabindex', '-1'); try{ to.focus({preventScroll:true}); }catch(e){} }
  }
  if(!p22Dlg && d){ var a = document.activeElement; p22Opener = (a && a!==document.body && !d.contains(a)) ? a : null; }
  p22Dlg = d;
  if(!d) return;
  [].forEach.call(document.body.children, function(x){
    if(x===d || x.tagName==='SCRIPT' || x.tagName==='STYLE' || x.id==='tv-toasts' || /toast/.test(x.className||'') || x.inert) return;
    x.inert = true; x.setAttribute('aria-hidden', 'true'); p22Inert.push(x);
  });
  if(!d.contains(document.activeElement)){ var f = p22Focusables(d)[0]; if(f) try{ f.focus({preventScroll:true}); }catch(e){} }
}
document.addEventListener('keydown', function(e){
  if(e.key!=='Tab' || !p22Dlg) return;
  var f = p22Focusables(p22Dlg); if(!f.length) return;
  var first = f[0], last = f[f.length-1], a = document.activeElement;
  if(!p22Dlg.contains(a)){ e.preventDefault(); first.focus(); }
  else if(e.shiftKey && a===first){ e.preventDefault(); last.focus(); }
  else if(!e.shiftKey && a===last){ e.preventDefault(); first.focus(); }
}, true);

/* Enlace «Saltar al contenido» */
(function(){
  if(document.querySelector('.tv-skip')) return;
  var a = document.createElement('a'); a.className = 'tv-skip'; a.href = '#main'; a.textContent = 'Saltar al contenido';
  a.addEventListener('click', function(e){ e.preventDefault(); var m = document.getElementById('main'); if(!m) return; m.setAttribute('tabindex', '-1'); m.focus(); });
  document.body.insertBefore(a, document.body.firstChild);
})();
/* La imagen de cabecera es decorativa, pero el botón que lleva dentro sí debe leerse */
function p22HeadImages(){
  document.querySelectorAll('.purpose-head-image[aria-hidden="true"]').forEach(function(h){
    if(h.querySelector('button,a,[tabindex]')){ h.removeAttribute('aria-hidden'); h.querySelectorAll('img').forEach(function(i){ if(!i.hasAttribute('alt')) i.setAttribute('alt', ''); }); }
  });
}

/* ---------- 3 · Contraste de títulos pequeños con color ---------- */
function p22Rgb(s){ var m = /rgba?\(([\d.]+),\s*([\d.]+),\s*([\d.]+)/.exec(s||''); return m ? [+m[1], +m[2], +m[3]] : null; }
function p22Lum(c){ return c.map(function(v){ v/=255; return v<=0.03928 ? v/12.92 : Math.pow((v+0.055)/1.055, 2.4); }).reduce(function(a, v, i){ return a + v*[0.2126, 0.7152, 0.0722][i]; }, 0); }
function p22Ratio(a, b){ var x = p22Lum(a), y = p22Lum(b); return (Math.max(x, y)+0.05)/(Math.min(x, y)+0.05); }
function p22Bg(el){ for(var e = el; e && e!==document.documentElement; e = e.parentElement){ var c = p22Rgb(getComputedStyle(e).backgroundColor), a = /rgba\([^)]*,\s*([\d.]+)\)/.exec(getComputedStyle(e).backgroundColor); if(c && (!a || +a[1]>0.9)) return c; } return [255, 255, 255]; }
function p22Contrast(scope){
  (scope || document).querySelectorAll('.step[style*="color"], .p21-mod-h b[style*="color"], .lbl[style*="color"], .tv-les-head .step, .gam-badge-tier').forEach(function(el){
    if(el.getAttribute('data-p22c')) return; el.setAttribute('data-p22c', '1');
    var cs = getComputedStyle(el), fg = p22Rgb(cs.color); if(!fg) return;
    var big = parseFloat(cs.fontSize) >= 24 || (parseFloat(cs.fontSize) >= 18.66 && +cs.fontWeight >= 700); if(big) return;
    var bg = p22Bg(el), c = fg.slice(), n = 0;
    while(p22Ratio(c, bg) < 4.6 && n++ < 30) c = c.map(function(v){ return Math.max(0, Math.round(v*0.92)); });
    if(n) el.style.setProperty('color', 'rgb('+c.join(',')+')', 'important');
  });
}

/* ---------- 4 · Pantalla de carga ---------- */
(function(){
  var b = document.getElementById('tv-boot'); if(!b) return;
  function done(){ if(!b.parentNode) return; b.classList.add('is-out'); setTimeout(function(){ if(b.parentNode) b.parentNode.removeChild(b); }, 260); }
  var t0 = Date.now(), iv = setInterval(function(){
    var m = document.getElementById('main');
    if(document.getElementById('tv-auth') || (m && m.children.length) || Date.now()-t0 > 20000){ clearInterval(iv); done(); }
  }, 120);
})();

/* ---------- 5 · Al recargar, misma sección y mismo curso ---------- */
var P22_NAV_KEY = 'tv-nav-v1', p22NavDone = false;
function p22SS(){ try{ return window.sessionStorage; }catch(e){ return null; } }
var p22NavSaved = (function(){ try{ var ss = p22SS(); return ss ? JSON.parse(ss.getItem(P22_NAV_KEY) || 'null') : null; }catch(e){ return null; } })();
renderAll = (function(orig){ return function(){
  var logged = !!(state.me && state.me.id) && !document.getElementById('tv-auth');
  if(logged && !p22NavDone){
    p22NavDone = true;
    var n = p22NavSaved;
    if(n && n.tab===state.activeTab){ ['icpSubtab','diarioSubtab'].forEach(function(k){ if(n[k] && typeof n[k]==='string') state[k] = n[k]; }); }
  }
  var r = orig.apply(this, arguments);
  p22SaveNav();
  return r;
}; })(renderAll);
function p22SaveNav(){
  if(!p22NavDone || !(state.me && state.me.id)) return;
  try{ var s2 = p22SS(); if(s2) s2.setItem(P22_NAV_KEY, JSON.stringify({tab:state.activeTab, icpSubtab:state.icpSubtab||null, diarioSubtab:state.diarioSubtab||null})); }catch(e){}
}
window.addEventListener('pagehide', p22SaveNav);
document.addEventListener('visibilitychange', function(){ if(document.visibilityState==='hidden') p22SaveNav(); });
document.addEventListener('click', function(){ setTimeout(p22SaveNav, 0); }, true);

/* ---------- 6 · Borradores automáticos ---------- */
var P22_DRAFT_SEL = '#main textarea[id], #icr-pnl-host textarea[id], [id$="-pnl-host"] textarea[id]';
function p22DraftKey(id){ var u = (state.me && state.me.id) || (state.user && state.user.uid) || 'anon'; return 'tv-draft:'+u+':'+id; }
function p22LS(){ try{ return window.localStorage; }catch(e){ return null; } }
document.addEventListener('input', function(e){
  var t = e.target; if(!t || t.tagName!=='TEXTAREA' || !t.id || !t.matches(P22_DRAFT_SEL)) return;
  var ls = p22LS(); if(!ls) return;
  try{ if(t.value.trim()) ls.setItem(p22DraftKey(t.id), JSON.stringify({v:t.value, at:Date.now()})); else ls.removeItem(p22DraftKey(t.id)); }catch(x){}
}, true);
function p22Drafts(){
  var ls = p22LS(); if(!ls) return;
  document.querySelectorAll(P22_DRAFT_SEL).forEach(function(t){
    if(t.getAttribute('data-p22d')) return; t.setAttribute('data-p22d', '1');
    var k = p22DraftKey(t.id), d = null; try{ d = JSON.parse(ls.getItem(k) || 'null'); }catch(e){}
    if(!d || !d.v) return;
    if(Date.now() - (d.at||0) > 30*864e5){ ls.removeItem(k); return; }
    if(t.value.trim()===d.v.trim()){ ls.removeItem(k); return; }   /* ya está guardado */
    if(t.value.trim()) return;                                       /* hay otro texto guardado: no se pisa */
    t.value = d.v;
    var p = t.parentNode.querySelector('.p21-ej3'); if(p && t.id==='ejt-4'){ p.parentNode.removeChild(p); t.removeAttribute('data-p21e'); t.classList.remove('p21-off'); }
    if(!t.parentNode.querySelector('.p22-draft')) t.insertAdjacentHTML('beforebegin', '<p class="p22-draft" role="status">'+iconSVG('edit', 13)+'<span>Recuperamos tu borrador sin guardar. Revísalo y pulsa guardar.</span></p>');
  });
}

/* ---------- 7 · «Marcar como completado» solo con las tres partes hechas ---------- */
function p22MarkBtn(pre, view){
  var b = view.querySelector('[data-'+pre+'-c^="marcarLec("]'); if(!b || b.getAttribute('data-p22m')) return;
  var m = /marcarLec\((\d+)\)/.exec(b.getAttribute('data-'+pre+'-c')); if(!m) return;
  b.setAttribute('data-p22m', '1');
  window.__p22p = null;
  p21Run(pre, 'var __p = (typeof progOf==="function") ? progOf('+m[1]+') : (mem && mem.prog && mem.prog['+m[1]+']) || {}; window.__p22p = {ej:!!__p.ej, tarea:!!__p.tarea, quiz:!!__p.quizOk, fin:!!__p.fin};');
  var p = window.__p22p; if(!p || p.fin) return;
  var falta = []; if(!p.ej) falta.push('el ejercicio'); if(!p.tarea) falta.push('la tarea'); if(!p.quiz) falta.push('la evaluación');
  if(!falta.length) return;
  b.disabled = true; b.setAttribute('aria-disabled', 'true'); b.classList.add('p22-locked');
  var txt = falta.length===1 ? falta[0] : falta.slice(0, -1).join(', ')+' y '+falta[falta.length-1];
  b.insertAdjacentHTML('afterend', '<p class="p22-need">Para completar la lección te falta '+txt+'. Al terminarlas, la lección se marca sola.</p>');
}


/* La lección abierta también se recuerda al recargar */
var P22_LES_KEY = 'tv-les-v1', p22LesRestored = {};
function p22LesNav(pre, v){
  var ss = p22SS(); if(!ss) return;
  var head = v.querySelector(':scope > .card .step'), m = head && /lecci[oó]n\s+(\d+)\s+de\s+\d+/i.exec(head.textContent), saved = null;
  try{ saved = JSON.parse(ss.getItem(P22_LES_KEY) || 'null'); }catch(e){}
  if(!p22LesRestored[pre]){
    p22LesRestored[pre] = true;
    if(saved && saved.pre===pre && saved.L && !(m && +m[1]===saved.L)){ setTimeout(function(){ p21Run(pre, 'abrirLec('+(+saved.L)+')'); }, 0); return; }
  }
  try{
    if(m) ss.setItem(P22_LES_KEY, JSON.stringify({pre:pre, L:+m[1]}));
    else if(v.querySelector('.p21-thumb') && saved && saved.pre===pre) ss.removeItem(P22_LES_KEY);
  }catch(e){}
}
/* ---------- Recorrido ---------- */
var p22Busy = false, p22Raf = 0;
function p22Scan(){
  if(p22Busy) return; p22Busy = true;
  try{
    p22Sync(); p22HeadImages(); p22Contrast(document.getElementById('main')); p22Drafts();
    if(typeof p21Pre==='function'){ var pre = p21Pre(); if(pre){ var v = document.getElementById(pre+'-view'); if(v){ p22MarkBtn(pre, v); p22LesNav(pre, v); } } }
  }catch(e){ console.error('p22', e); }
  p22Busy = false;
}
(function(){
  if(!window.MutationObserver) return;
  function start(){
    new MutationObserver(function(){ if(p22Busy) return; cancelAnimationFrame(p22Raf); p22Raf = requestAnimationFrame(p22Scan); })
      .observe(document.body, {childList:true, subtree:true, attributes:true, attributeFilter:['class']});
    p22Scan();
  }
  if(document.body) start(); else document.addEventListener('DOMContentLoaded', start);
})();

