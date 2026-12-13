/* ==== 12 dic · Parte 21: ICP (todos los cursos) y Visualización ====
   - Toda fila de números (0–10, 1–10) se ve como una barra de 0 % a 100 %; por dentro se pulsa el número equivalente.
   - Temas sin «Aplícalo a tu vida».
   - Al completar una lección: ventana con estrellas de 1 a 5 y botones para seguir; al terminar el curso, felicitación,
     insignia «Curso terminado» y acceso a la evaluación final.
   - Lista de lecciones con portada, minutos y módulos plegables («x de y completadas»).
   - Visualización: lección 3 con las 10 técnicas explicadas; ejercicio de la lección 4 en tres preguntas.
   - Bibliografía de divulgación y desarrollo personal → catálogo de libros por leer (pendiente). */
var P21_PRE = ['icr','ipd','imv','ivl','icf','iem','ipp','igr','iab','ivz'];
var P21_CAT = {icr:ICR_CATALOG, ipd:IPD_CATALOG, imv:IMV_CATALOG, ivl:IVL_CATALOG, icf:ICF_CATALOG, iem:IEM_CATALOG, ipp:IPP_CATALOG, igr:IGR_CATALOG, iab:IAB_CATALOG, ivz:IVZ_CATALOG};
var P21_NAME = {icr:"Creencias", ipd:"Perdón", imv:"Mapa de tu vida", ivl:"Valores", icf:"Capacidades", iem:"Emociones", ipp:"Propósito", igr:"Gratitud", iab:"Abundancia", ivz:"Visualización"};
/* Las meditaciones dentro de los cursos también frenan el refresco automático */
tvMediaBusy = function(){
  var list = document.querySelectorAll('video, audio');
  for(var i=0; i<list.length; i++){ var m = list[i]; if(m.closest && m.closest('.hv-media')) continue; if(m.ended) continue;
    if(!m.paused || m.hasAttribute('data-tv-started') || m.currentTime > 0) return true; }
  return false;
};
function p21Pre(){ for(var i=0; i<P21_PRE.length; i++) if(document.getElementById(P21_PRE[i]+'-view')) return P21_PRE[i]; return null; }
/* Ejecuta código dentro del programa (mismo mecanismo que sus propios botones) */
function p21Run(pre, code){
  var root = document.getElementById(pre+'-root') || document.getElementById(pre+'-pnl-host'); if(!root) return;
  var b = document.createElement('button'); b.type = 'button'; b.hidden = true; b.setAttribute('data-'+pre+'-c', code);
  root.appendChild(b); try{ b.click(); }finally{ if(b.parentNode) b.parentNode.removeChild(b); }
}
function p21Info(pre){
  window.__p21i = null;
  p21Run(pre, 'window.__p21i = {L:curL, N:LEC.length, done:LEC.filter(function(l){ return leccionCompleta(l.id); }).map(function(l){ return l.id; })};');
  return window.__p21i || null;
}
function p21Cover(){ var i = document.querySelector('#main .purpose-head-image img'); return i ? i.getAttribute('src') : ''; }

/* ---------- 1 · Filas de números → barra de porcentaje ---------- */
function p21NumRow(row){
  var bs = [].filter.call(row.children, function(x){ return x.tagName==='BUTTON'; });
  if(bs.length<10 || bs.length>11 || bs.length!==row.children.length) return null;
  var v = bs.map(function(b){ return /^\d+$/.test(b.textContent.trim()) ? +b.textContent.trim() : NaN; });
  for(var i=0; i<v.length; i++){ if(isNaN(v[i]) || (i && v[i]!==v[i-1]+1)) return null; }
  if(v[0]<0 || v[0]>1) return null;
  var on = bs.filter(function(b){ return b.classList.contains('on'); })[0];
  return {bs:bs, lo:v[0], hi:v[v.length-1], sel: on ? +on.textContent.trim() : null};
}
function p21Ends(lab){
  if(!lab || !lab.classList || !lab.classList.contains('s10lbl')) return ['', ''];
  var s = lab.querySelectorAll('span');
  function clean(s){ return String(s||'').replace(/^\s*\d+\s*%?\s*·\s*/, '').trim(); }
  return s.length ? [clean(s[0].textContent), clean(s[s.length-1].textContent)] : ['', ''];
}
function p21ConvertRows(scope){
  if(!scope) return;
  scope.querySelectorAll('.s10:not([data-p21])').forEach(function(row){
    row.setAttribute('data-p21', '1');
    var R = p21NumRow(row); if(!R) return;
    var lab = row.nextElementSibling && row.nextElementSibling.classList.contains('s10lbl') ? row.nextElementSibling : null, e = p21Ends(lab);
    var pct = R.sel==null ? null : Math.round((R.sel-R.lo)*100/(R.hi-R.lo));
    var w = document.createElement('div'); w.className = 'p21-pct';
    w.innerHTML = tvPctHTML('data-p21-r', pct, e[0], e[1], 'Elige un porcentaje de 0 a 100');
    row.classList.add('p21-off'); if(lab) lab.classList.add('p21-off');
    (lab || row).insertAdjacentElement('afterend', w);
    var input = w.querySelector('input');
    input.addEventListener('change', function(){
      var n = R.lo + Math.round((+input.value)*(R.hi-R.lo)/100), b = R.bs.filter(function(x){ return +x.textContent.trim()===n; })[0];
      if(b && b.isConnected) b.click();
    });
  });
}

/* ---------- 2 · Temas sin «Aplícalo a tu vida» ---------- */
function p21NoApl(scope){
  if(!scope) return;
  scope.querySelectorAll('.blk').forEach(function(b){ var l = b.querySelector('.lbl'); if(l && /apl[ií]calo a tu vida/i.test(l.textContent)) b.parentNode.removeChild(b); });
}

/* ---------- 3 · Estrellas de 1 a 5 por lección ---------- */
var P21_STAR = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2.5l2.9 6.1 6.6.8-4.9 4.6 1.3 6.6L12 17.3l-5.9 3.3 1.3-6.6-4.9-4.6 6.6-.8z"/></svg>';
function p21Ratings(){ return (state.settings && state.settings.profile && state.settings.profile.lessonRatings) || {}; }
function p21Rate(pre, L, n){
  var all = Object.assign({}, p21Ratings()); all[pre+'-'+L] = {n:n, at:new Date().toISOString()};
  try{ saveSettingsSection('profile', Object.assign({}, (state.settings && state.settings.profile) || {}, {lessonRatings:all})); }catch(e){ console.error('p21 valorar', e); }
}
function p21StarsHTML(pre, L){
  var n = (p21Ratings()[pre+'-'+L] || {}).n || 0, h = '<div><div class="p21-stars" role="radiogroup" aria-label="Califica esta lección de 1 a 5 estrellas">';
  for(var i=1; i<=5; i++) h += '<button type="button" role="radio" aria-checked="'+(i===n)+'" aria-label="'+i+(i===1?' estrella':' estrellas')+'" class="'+(i<=n?'is-on':'')+'" data-p21-star="'+i+'" data-p21-key="'+pre+'-'+L+'">'+P21_STAR+'</button>';
  return h+'</div><p class="p21-stars-msg" aria-live="polite">'+(n ? 'Tu valoración: '+n+' de 5.' : '')+'</p></div>';
}
document.addEventListener('click', function(e){
  var b = e.target.closest && e.target.closest('[data-p21-star]'); if(!b) return;
  var n = +b.getAttribute('data-p21-star'), k = b.getAttribute('data-p21-key').split('-'), box = b.parentNode;
  box.querySelectorAll('button').forEach(function(x){ var i = +x.getAttribute('data-p21-star'); x.classList.toggle('is-on', i<=n); x.setAttribute('aria-checked', i===n); });
  var m = box.parentNode.querySelector('.p21-stars-msg'); if(m) m.textContent = '¡Gracias! Tu valoración: '+n+' de 5.';
  p21Rate(k[0], +k[1], n);
});

function p21CursoBadge(){
  try{
    var nb = gamCheckBadges(); if(!nb.length) return null;
    gamProfilePersist();
    nb.forEach(function(b){ gamNotifySelf("badge", "Nueva insignia desbloqueada: "+b.label, b.icon||"trophy", b.id); });
    return nb.filter(function(b){ return /^curso_/.test(b.id); })[0] || nb[0];
  }catch(e){ return null; }
}
function p21Modal(pre, info){
  var L = info.L, N = info.N, todo = info.done.length>=N, cover = p21Cover(), badge = todo ? p21CursoBadge() : null;
  var el = document.getElementById('p21-modal');
  if(!el){ el = document.createElement('div'); el.id = 'p21-modal'; el.setAttribute('role', 'dialog'); el.setAttribute('aria-modal', 'true'); document.body.appendChild(el); }
  el.setAttribute('aria-label', todo ? 'Curso terminado' : 'Lección completada');
  el.innerHTML = '<div class="p21-m-box">'+
    '<button type="button" class="p21-m-x" data-p21-m="close" aria-label="Cerrar">×</button>'+
    '<div class="p21-m-art">'+(cover ? '<img src="'+esc(cover)+'" alt="" onerror="this.remove()">' : '')+'<span>'+(todo ? 'Curso terminado' : 'Lección '+L+' de '+N)+'</span></div>'+
    '<div class="p21-m-body">'+
      (todo ? '<h2>¡Felicitaciones! Has terminado el curso de '+esc(P21_NAME[pre]||'')+'.</h2><p>Has completado las '+N+' lecciones. Ahora mide tu aprendizaje en la evaluación final.</p>'
            : '<h2>¡Bien hecho! Lección '+L+' completada.</h2>')+
      (badge ? '<div class="p21-m-badge">'+iconSVG(badge.icon||'trophy', 18)+'<span>Nueva insignia: <b>'+esc(badge.label)+'</b></span></div>' : '')+
      '<p class="p21-m-k">Califica esta lección</p>'+p21StarsHTML(pre, L)+
      '<div class="p21-m-acts">'+
        (todo ? '<button type="button" class="btn primary" data-p21-m="eval">Hacer la evaluación final</button>'
              : (L<N ? '<button type="button" class="btn primary" data-p21-m="next">Continuar a la lección '+(L+1)+'</button>' : ''))+
        '<button type="button" class="fz-link" data-p21-m="list">Volver a todas las lecciones</button>'+
      '</div></div></div>';
  el.classList.add('show'); document.body.classList.add('p21-lock');
  el.onclick = function(e){
    var b = e.target.closest('[data-p21-m]'); if(!b && e.target!==el) return;
    var a = b ? b.getAttribute('data-p21-m') : 'close';
    el.classList.remove('show'); document.body.classList.remove('p21-lock');
    if(a==='next') p21Run(pre, 'abrirLec('+(L+1)+')');
    else if(a==='list') p21Run(pre, 'curL=null;render()');
    else if(a==='eval') p21Run(pre, "curL=null;go('evaluacion')");
    if(a!=='close') window.scrollTo(0, 0);
  };
  var f = el.querySelector('[data-p21-m="next"],[data-p21-m="eval"]') || el.querySelector('[data-p21-star]'); if(f) try{ f.focus({preventScroll:true}); }catch(x){}
}
document.addEventListener('keydown', function(e){ var el = document.getElementById('p21-modal'); if(e.key==='Escape' && el && el.classList.contains('show')){ el.classList.remove('show'); document.body.classList.remove('p21-lock'); } });
tvToast = (function(orig){ return function(msg){
  var r = orig.apply(this, arguments);
  try{
    if(/lecci[oó]n completada|programa completado/i.test(String(msg||''))){
      var pre = p21Pre();
      if(pre){ var info = p21Info(pre); if(info && info.L) setTimeout(function(){ p21Modal(pre, info); }, 350); }
    }
  }catch(e){ console.error(e); }
  return r;
}; })(tvToast);

/* ---------- 4 · Insignia «Curso terminado» (todas las lecciones, sin contar la evaluación) ---------- */
GAM_BADGE_CATALOG = GAM_BADGE_CATALOG.concat(gamTierBadges("curso","Curso terminado","book","Aprendizaje","cursosLecciones",[1,3,6,10],"cursos con todas sus lecciones"));
gamStatsSnapshot = (function(orig){ return function(){
  var s = orig.apply(this, arguments), n = 0;
  try{ EXP_ICP_PROGRAMS.forEach(function(P){ var m = state[P.st], pr = m && m.prog || {}, f = Object.keys(pr).filter(function(k){ return pr[k] && pr[k].fin; }).length; if(f>=12) n++; }); }catch(e){}
  s.cursosLecciones = n; return s;
}; })(gamStatsSnapshot);

/* ---------- 5 · Lista de lecciones con portada y módulos plegables ---------- */
var p21Closed = {};
function p21LesMin(pre, id){
  var C = P21_CAT[pre], l = C && C.lecciones && C.lecciones.filter(function(x){ return x.id===id; })[0]; if(!l) return null;
  var ej = l.ejercicio && /(\d+)/.exec(String(l.ejercicio.dur||'')), t = (l.temas||[]).length;
  return t*4 + (ej ? +ej[1] : 10) + 5;
}
function p21List(pre, view){
  var rows = view.querySelectorAll('.les[data-'+pre+'-c^="abrirLec("]'); if(!rows.length || view.querySelector('.p21-thumb')) return;
  view.classList.add('p21-list');
  var cover = p21Cover(), info = p21Info(pre);
  if(info && info.done.length>=info.N){
    view.insertAdjacentHTML('afterbegin', '<div class="card p21-fin"><div class="p21-fin-ic">'+iconSVG('trophy', 26)+'</div><div><h2>¡Felicitaciones! Has terminado el curso.</h2><p class="sub">Completaste las '+info.N+' lecciones. Mide lo que has aprendido en la evaluación final.</p></div><button type="button" class="btn primary" data-'+pre+'-c="go(\'evaluacion\')">Hacer la evaluación final</button></div>');
  }
  var mods = [];
  rows.forEach(function(r){ var c = r.closest('.card'); if(c && mods.indexOf(c)<0) mods.push(c); });
  mods.forEach(function(card, mi){
    card.classList.add('p21-mod');
    var st = card.querySelector(':scope > .step'), obj = card.querySelector(':scope > p.msg'), les = card.querySelectorAll('.les');
    var done = [].filter.call(les, function(r){ return /✓/.test((r.querySelector('.num')||{}).textContent||''); }).length;
    var key = pre+'-'+mi, closed = !!p21Closed[key];
    if(st){
      var col = st.style.color || '', title = st.textContent.trim();
      var h = document.createElement('button'); h.type = 'button'; h.className = 'p21-mod-h'; h.setAttribute('aria-expanded', !closed);
      h.innerHTML = '<span class="p21-chev" aria-hidden="true">'+iconSVG('chevronDown', 18)+'</span><span class="p21-mod-t"><b style="color:'+col+'">'+esc(title)+'</b><small>'+done+' de '+les.length+' completadas</small></span>';
      st.replaceWith(h);
      h.addEventListener('click', function(){ var c = !card.classList.contains('is-closed'); card.classList.toggle('is-closed', c); p21Closed[key] = c; h.setAttribute('aria-expanded', !c); });
    }
    if(obj){ obj.classList.add('p21-mod-obj'); obj.innerHTML = obj.innerHTML.replace(/\.\.(\s*)$/, '.$1'); }
    card.classList.toggle('is-closed', closed);
    les.forEach(function(r){
      var m = /abrirLec\((\d+)\)/.exec(r.getAttribute('data-'+pre+'-c')||''), id = m ? +m[1] : 0;
      var num = r.querySelector('.num'), nt = num ? num.textContent.trim() : '', ok = /✓/.test(nt), lock = r.classList.contains('lock');
      var tt = r.querySelector('.tt'), b = tt && tt.querySelector('b'), msg = tt && tt.querySelector('.msg'), min = p21LesMin(pre, id), rt = (p21Ratings()[pre+'-'+id] || {}).n;
      r.classList.add('p21-les'); r.setAttribute('role', 'button'); r.setAttribute('tabindex', lock ? '-1' : '0');
      if(num) num.classList.add('p21-off');
      r.insertAdjacentHTML('afterbegin', '<div class="p21-thumb" aria-hidden="true">'+(cover ? '<img src="'+esc(cover)+'" alt="" loading="lazy" onerror="this.remove()">' : '')+'<span>Lección '+id+'</span></div>');
      if(tt){
        tt.innerHTML = '<b>'+(b ? b.innerHTML : '')+'</b><span class="p21-les-m">'+(min ? min+' minutos' : '')+(msg ? (min ? ' · ' : '')+esc(msg.textContent) : '')+(rt ? ' · '+rt+' ★' : '')+'</span>';
      }
      r.insertAdjacentHTML('beforeend', '<span class="p21-les-end'+(ok?' is-ok':lock?' is-lock':'')+'" aria-hidden="true">'+iconSVG(ok ? 'check' : lock ? 'lock' : 'chevronRight', ok ? 15 : 18)+'</span>');
    });
  });
}
document.addEventListener('keydown', function(e){ if((e.key==='Enter' || e.key===' ') && e.target.classList && e.target.classList.contains('p21-les')){ e.preventDefault(); e.target.click(); } });

/* ---------- 6 · Lección abierta: botón de volver, estrellas al final ---------- */
function p21Lesson(pre, view){
  var back = view.querySelector(':scope > button.link');
  if(back && !back.classList.contains('p21-back')){ back.classList.add('p21-back'); back.innerHTML = iconSVG('chevronLeft', 16)+'<span>Todas las lecciones</span>'; }
  var head = view.querySelector(':scope > .card .step'), m = head && /lecci[oó]n\s+(\d+)\s+de\s+(\d+)/i.exec(head.textContent); if(!m) return;
  var L = +m[1];
  if(!view.querySelector('.p21-rate-card') && !view.querySelector('.p21-mark')){
    view.insertAdjacentHTML('beforeend', '<i class="p21-mark" hidden></i>');
    var info = p21Info(pre);
    if(info && info.done.indexOf(L)>=0) view.insertAdjacentHTML('beforeend', '<div class="card p21-rate-card"><div><h3>¿Qué te pareció esta lección?</h3><p class="sub">Tu valoración nos ayuda a mejorar el programa.</p></div>'+p21StarsHTML(pre, L)+'</div>');
  }
  if(pre==='ivz' && L===3) p21Tec10(view);
  if(pre==='ivz' && L===4) p21Ej4(view);
}
function p21TecCard(t){
  return p21Dots('<details class="p21-tec"><summary><b>'+esc(t.n)+'</b><span>'+esc(t.para)+'</span></summary>'+
    '<p><b>Cómo se hace:</b> '+esc(t.como)+'</p>'+(t.pasos ? '<ol>'+t.pasos.map(function(p){ return '<li>'+esc(p)+'</li>'; }).join('')+'</ol>' : '')+
    '<p class="p21-tec-m">'+iconSVG('clock', 13)+' '+t.min+' minutos'+(t.obst ? ' · Incluye el obstáculo' : '')+'</p>'+(t.evid ? '<p class="p21-tec-e"><b>Por qué funciona:</b> '+esc(t.evid)+'</p>' : '')+'</details>');
}
function p21Dots(h){ return h.replace(/\.{4,}/g, '…').replace(/…\./g, '…'); }
function p21Tec10(view){
  if(view.querySelector('.p21-tec10')) return;
  var intro = view.querySelector('#tv-les-intro') || view.querySelector('.tv-les-sec');
  var h = '<div class="card p21-tec10"><div class="step">Las 10 técnicas, una a una</div><p class="sub">Toca cada técnica para ver para qué sirve, cómo se hace paso a paso y por qué funciona.</p>'+
    VZM_GRUPO_ORDER.map(function(k){ var g = VZM_GRUPOS[k], L = VZM_TECNICAS.filter(function(t){ return t.g===k; });
      return '<div class="p21-tec-g" style="--c:'+g.col+'"><div class="p21-tec-gh"><span class="fz-dot" style="background:'+g.col+'"></span>'+esc(g.n)+' · '+L.length+' '+(L.length===1?'técnica':'técnicas')+'</div>'+L.map(p21TecCard).join('')+'</div>'; }).join('')+'</div>';
  if(intro) intro.insertAdjacentHTML('afterend', h); else view.insertAdjacentHTML('beforeend', h);
}
function p21Pnl(pre){
  var P = document.getElementById(pre+'-pnl'); if(!P) return;
  p21NoApl(P); p21ConvertRows(P);
  if(pre==='ivz'){
    var st = P.querySelector('.step'), m = st && /lecci[oó]n\s+3\s+·\s+tema\s+(\d+)/i.exec(st.textContent);
    if(m && !P.querySelector('.p21-tec10')){
      var i = +m[1]-1, gk = ['met','ren','bie'][i], L = gk ? VZM_TECNICAS.filter(function(t){ return t.g===gk; }) : VZM_TECNICAS;
      var res = P.querySelector('.res');
      var h = '<div class="p21-tec10 is-pnl"><div class="lbl">'+(gk ? 'Las técnicas de este grupo' : 'Las 10 técnicas en un vistazo')+'</div>'+L.map(p21TecCard).join('')+'</div>';
      if(res) res.insertAdjacentHTML('afterend', h); else P.insertAdjacentHTML('beforeend', h);
    }
  }
}
/* Visualización · lección 4: el ejercicio en tres preguntas */
var P21_EJ4 = [["Escena","1. Tu escena","Escribe en primera persona y en presente lo que quieres vivir, con al menos tres detalles: qué ves, qué oyes y qué sientes.","Ej.: el sábado a las 10:00 estoy en el parque, noto el aire frío y oigo mis pasos mientras corro 20 minutos"],
               ["Obstáculo","2. Tu obstáculo interno","¿Qué hay dentro de ti que puede frenarte? Una emoción, un hábito o una creencia.","Ej.: las ganas de quedarme en la cama"],
               ["Plan","3. Tu plan si-entonces","Si aparece ese obstáculo, ¿qué harás? Escribe cuándo y qué.","Ej.: si a las 9:30 me apetece quedarme, entonces me pongo la ropa de correr antes de decidir"]];
function p21Ej4(view){
  var ta = view.querySelector('#ejt-4'); if(!ta || ta.getAttribute('data-p21e')) return;
  ta.setAttribute('data-p21e', '1');
  var v = ta.value || '', parts = ['', '', ''], m = /Escena:\s*([\s\S]*?)\n+Obst[aá]culo:\s*([\s\S]*?)\n+Plan:\s*([\s\S]*)$/.exec(v);
  if(m) parts = [m[1].trim(), m[2].trim(), m[3].trim()]; else parts[0] = v.trim();
  var box = document.createElement('div'); box.className = 'p21-ej3';
  box.innerHTML = P21_EJ4.map(function(q, i){ return '<label class="p21-ej3-q"><b>'+esc(q[1])+'</b><span class="sub">'+esc(q[2])+'</span><textarea class="txt" rows="3" data-p21-ej="'+i+'" placeholder="'+esc(q[3])+'">'+esc(parts[i])+'</textarea></label>'; }).join('');
  ta.classList.add('p21-off'); ta.insertAdjacentElement('afterend', box);
  box.addEventListener('input', function(){
    var t = box.querySelectorAll('[data-p21-ej]'), out = P21_EJ4.map(function(q, i){ return q[0]+': '+t[i].value.trim(); }).join('\n');
    if(![].some.call(t, function(x){ return x.value.trim(); })) out = '';
    ta.value = out; ta.dispatchEvent(new Event('input', {bubbles:true}));
  });
}

/* ---------- 7 · Bibliografía → catálogo de libros por leer ---------- */
var p21BooksDone = {};
function p21Books(pre){
  var C = P21_CAT[pre]; if(!C || !C.biblioteca || !Array.isArray(C.biblioteca.bibliografia)) return [];
  var out = [];
  C.biblioteca.bibliografia.forEach(function(s){
    if(!/divulgaci|desarrollo personal|espiritual/i.test(s.n)) return;
    s.refs.forEach(function(r){
      var t = /<i>([^<]+)<\/i>/.exec(r) || /\*([^*]+)\*/.exec(r); if(!t) return;
      var au = String(r).split(/\s*\(\d{4}/)[0].replace(/<[^>]+>/g, '').trim(), title = t[1].replace(/\.\s*$/, '').trim();
      var surname = au.split(',')[0].trim();
      out.push({name:title+(surname ? ' — '+surname : ''), title:title, sec:s.n});
    });
  });
  return out;
}
function p21SyncBooks(pre){
  if(p21BooksDone[pre] || !state.icpWorkshopsLoaded || !Array.isArray(state.icpWorkshops)) return 0;
  p21BooksDone[pre] = true;
  var have = state.icpWorkshops.map(function(w){ return String(w.name||'').toLowerCase(); }), n = 0;
  p21Books(pre).forEach(function(b){
    var key = b.title.toLowerCase(); if(have.some(function(h){ return h.indexOf(key)>=0; })) return;
    var id = "icpw_"+Date.now()+"_"+Math.floor(Math.random()*9999)+"_"+n;
    var w = {id:id, name:b.name, tipo:"libro", description:"Recomendado en el programa "+(P21_NAME[pre]||"")+" del ICP.", institution:"", category:P21_NAME[pre]||"", startDate:todayISO(), endDate:"", status:"pendiente", baseHours:0, targetHours:0, rating:5, learnings:"", dailyLog:[], _localUpdatedAt:Date.now()};
    state.icpWorkshops.push(w); have.push(key); n++;
    if(state.db) uColl("icpWorkshops").doc(id).set({name:w.name, tipo:w.tipo, description:w.description, institution:"", category:w.category, startDate:w.startDate, endDate:"", status:"pendiente", baseHours:0, targetHours:0, rating:5, learnings:"", dailyLog:[]}).catch(function(e){ console.error("p21 libro", e); });
  });
  if(n) tvToast(n===1 ? 'Añadimos 1 libro a tu catálogo de libros por leer.' : 'Añadimos '+n+' libros a tu catálogo de libros por leer.', 'ok');
  return n;
}
function p21Bib(pre, view){
  view.querySelectorAll('.card > h3').forEach(function(h){
    if(!/divulgaci|desarrollo personal|espiritual/i.test(h.textContent)) return;
    var card = h.parentNode; if(card.querySelector('.p21-bib')) return;
    p21SyncBooks(pre);
    card.insertAdjacentHTML('beforeend', '<p class="p21-bib">'+iconSVG('book', 14)+'<span>Estos libros ya están en tu <b>catálogo de libros por leer</b> (ICP › Catálogo), marcados como pendientes.</span></p>');
  });
}

/* ---------- Recorrido ---------- */
var p21Busy = false, p21Raf = 0;
function p21Scan(){
  if(p21Busy) return; p21Busy = true;
  try{
    var main = document.getElementById('main');
    if(main) p21ConvertRows(main);
    var pre = p21Pre();
    if(pre){
      var v = document.getElementById(pre+'-view');
      p21NoApl(v); p21Pnl(pre);
      v.classList.toggle('p21-list', !!v.querySelector('.les[data-'+pre+'-c^="abrirLec("]'));
      if(v.querySelector('.les[data-'+pre+'-c^="abrirLec("]')) p21List(pre, v);
      if(v.querySelector(':scope > button.link')) p21Lesson(pre, v);
      p21Bib(pre, v);
    }
  }catch(e){ console.error('p21', e); }
  p21Busy = false;
}
(function(){
  if(!window.MutationObserver) return;
  function start(){ new MutationObserver(function(){ if(p21Busy) return; cancelAnimationFrame(p21Raf); p21Raf = requestAnimationFrame(p21Scan); }).observe(document.body, {childList:true, subtree:true}); p21Scan(); }
  if(document.body) start(); else document.addEventListener('DOMContentLoaded', start);
})();

