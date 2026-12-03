/* =====================================================================
   26 nov · Parte 1: ajustes de Tareas diarias
   1) Valores › Registro: el 9 y el 10 siempre se pueden elegir. Con más de 7 valores en 9 o 10
      solo se avisa (la metodología recomienda 7 como máximo). En coherencia, consistencia y bajo
      presión, un 7 o más se marca y se pide el ejemplo real para que cuente.
   2) Valores › Registro: historial de cada cambio con su fecha (config/valoresEval.hist).
   3) Perdón › Tareas diarias: hasta 5 perdones a la vez, cada uno con su registro del día
      (config/perdon.trabajo = [ids]).
   4) Capacidades › Test: cuándo fue el último test, cuántos llevas y qué cambió.
   ===================================================================== */

/* ---------- 1 y 2 · Valores ---------- */
var TV_VALH_DIMS = {i:"Importancia", c:"Coherencia", f:"Consistencia", p:"Bajo presión"};
var TV_VALH_MAX = 2000;
function tvValHist(){ var e = valE(); if(!Array.isArray(e.hist)) e.hist = []; return e.hist; }
/* Guarda un cambio. Si el mismo dato cambia otra vez en menos de 10 minutos, se corrige la última línea. */
function tvValHistLog(id, k, from, to){
  if(from===to || to===undefined) return;
  var H = tvValHist(), now = Date.now(), last = H[H.length-1];
  if(last && last.v===id && last.k===k && now - Date.parse(last.t) < 600000){
    last.a = to; last.t = nowISO();
    if(last.de===last.a) H.pop();
  } else {
    H.push({d:todayISO(), t:nowISO(), v:id, k:k, de:(from===undefined ? null : from), a:to});
  }
  if(H.length > TV_VALH_MAX) valE().hist = H.slice(-TV_VALH_MAX);
}
function tvValHighAdvice(){
  var n = valHighCount("");
  return n > 7 ? 'Tienes '+n+' valores con 9 o 10. Te recomendamos dejar 7 como máximo para que tus prioridades se vean claras. Puedes bajar alguno cuando quieras.' : '';
}
var tvValSetScoreBase = valSetScore;
valSetScore = function(id, dim, raw){
  var e = valE(), val = raw==="nd" ? "nd" : parseInt(raw, 10);
  var before = dim==="i" ? e.imp[id] : (e.ev[id] || {})[dim];
  if(dim==="i" && val>=9 && !(e.imp[id]>=9) && valHighCount(id)>=7){
    /* Se permite: la base lo bloqueaba. Se desactiva el tope solo durante esta llamada. */
    var hc = valHighCount;
    valHighCount = function(){ return 0; };
    try{ tvValSetScoreBase(id, dim, raw); } finally { valHighCount = hc; }
    tvValHistLog(id, dim, before, e.imp[id]);
    var msg = tvValHighAdvice();
    if(msg){ valScaleErr(id, dim, msg); var er = document.querySelector('[data-val-sc-err="'+id+':'+dim+'"]'); if(er) er.classList.add('is-advice'); }
    return;
  }
  if(dim!=="i" && val!=="nd" && val>=7 && String((e.ev[id] || {}).ejemplo || "").trim().length<10){
    /* Se marca el número y se pide el ejemplo: sin él, la evaluación de este valor no se completa. */
    var ev = e.ev[id] = e.ev[id] || {};
    ev[dim] = val; ev.at = nowISO(); e.evMonth = valMonthKey();
    tvValHistLog(id, dim, before, val);
    valPersistSoon();
    valRerender('[data-val-sc="'+id+':'+dim+':'+raw+'"]');
    valScaleErr(id, dim, 'Marcado. Para que cuente un '+val+', escribe arriba un ejemplo real de este mes.');
    var t = document.querySelector('[data-val-text="'+id+':ejemplo"]');
    if(t){ t.classList.add('tv-need'); try{ t.focus({preventScroll:true}); }catch(x){} }
    return;
  }
  tvValSetScoreBase(id, dim, raw);
  tvValHistLog(id, dim, before, dim==="i" ? e.imp[id] : (e.ev[id] || {})[dim]);
  if(dim==="i"){ var adv = tvValHighAdvice(); if(adv){ valScaleErr(id, dim, adv); var er2 = document.querySelector('[data-val-sc-err="'+id+':'+dim+'"]'); if(er2) er2.classList.add('is-advice'); } }
};

function tvValhLabel(x){ return x===null || x===undefined ? '—' : (x==="nd" ? 'sin datos' : String(x)); }
function tvValhRel(iso){
  var d = fzDaysAgo(String(iso).slice(0, 10));
  return d<=0 ? 'hoy' : d===1 ? 'ayer' : 'hace '+d+' días';
}
/* Serie de un valor reconstruida desde el historial: importancia y «cómo lo vives» (media de C, F y P) */
function tvValhSeries(id){
  var I = null, C = null, F = null, P = null, out = [];
  tvValHist().filter(function(h){ return h.v===id; }).forEach(function(h){
    if(h.k==="i") I = h.a; else if(h.k==="c") C = h.a; else if(h.k==="f") F = h.a; else if(h.k==="p") P = h.a;
    var nums = [C, F, P].filter(function(x){ return typeof x==="number"; });
    var A = nums.length ? nums.reduce(function(s, x){ return s+x; }, 0)/nums.length : null;
    var pt = {d:h.d, i:I, a:A};
    if(out.length && out[out.length-1].d===h.d) out[out.length-1] = pt; else out.push(pt);
  });
  return out;
}
var TV_MES_C = ["ene","feb","mar","abr","may","jun","jul","ago","sep","oct","nov","dic"];
function tvShortDate(iso){ var p = String(iso).slice(0, 10).split('-'); return (+p[2])+' '+TV_MES_C[(+p[1])-1]; }
/* Gráfica de un valor: líneas en SVG que se estiran con la tarjeta; números, puntos y fechas en HTML para que se lean igual en móvil */
function tvValhChartHTML(id){
  var pts = tvValhSeries(id), n = pts.length;
  if(n<2) return '<p class="sub tvh-chart-empty">Con dos o más días de cambios verás aquí la línea de este valor.</p>';
  function X(j){ return +(j/(n-1)*100).toFixed(2); }
  function Y(v){ return +((10-v)/9*100).toFixed(2); }
  function line(key, cls){
    var p = []; pts.forEach(function(q, j){ if(q[key]!=null) p.push(X(j)+','+Y(q[key])); });
    return p.length>1 ? '<path d="M'+p.join(' L')+'" class="'+cls+'"/>' : '';
  }
  var svg = '<svg class="tvh-svg" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">'+
    [1, 4, 7, 10].map(function(v){ return '<line x1="0" x2="100" y1="'+Y(v)+'" y2="'+Y(v)+'" class="tvh-grid"/>'; }).join('')+
    line('i', 'tvh-l-i')+line('a', 'tvh-l-a')+'</svg>';
  var yl = [1, 4, 7, 10].map(function(v){ return '<span class="tvh-yl" style="top:'+Y(v)+'%">'+v+'</span>'; }).join('');
  var dots = pts.map(function(q, j){ return q.a==null ? '' : '<i class="tvh-pt" style="left:'+X(j)+'%;top:'+Y(q.a)+'%"></i>'; }).join('');
  var xl = pts.map(function(q, j){
    var cls = j===0 ? 'is-first' : j===n-1 ? 'is-last' : 'is-mid';
    return (cls!=='is-mid' || n<=6) ? '<span class="'+cls+'" style="left:'+X(j)+'%">'+esc(tvShortDate(q.d))+'</span>' : '';
  }).join('');
  var last = pts[n-1], first = pts[0];
  var label = VAL_IDX[id].name+': importancia de '+tvValhLabel(first.i)+' a '+tvValhLabel(last.i)+', cómo lo vives de '+(first.a==null ? '—' : valNum(first.a))+' a '+(last.a==null ? '—' : valNum(last.a));
  return '<div class="tvh-plot" role="img" aria-label="'+esc(label)+'"><div class="tvh-area">'+svg+yl+dots+'</div><div class="tvh-xl">'+xl+'</div></div>'+
    '<div class="tvh-legend"><span><i class="is-i"></i>Importancia</span><span><i class="is-a"></i>Cómo lo vives</span></div>';
}
function tvValhRowHTML(h){
  var up = typeof h.a==="number" && typeof h.de==="number" ? h.a - h.de : 0;
  var dir = up>0 ? 'tvh-up' : up<0 ? 'tvh-down' : 'tvh-same';
  return '<li class="tvh-row '+dir+'"><b>'+esc((VAL_IDX[h.v] || {name:h.v}).name)+'</b><span class="tvh-k">'+esc(TV_VALH_DIMS[h.k] || h.k)+'</span>'+
    '<span class="tvh-ch"><span>'+esc(tvValhLabel(h.de))+'</span>'+iconSVG('chevronRight', 12)+'<b>'+esc(tvValhLabel(h.a))+'</b></span></li>';
}
/* Historial completo (en Seguimiento) o resumen (en Registro) */
function tvValHistHTML(full){
  var H = tvValHist(), months = valMonths();
  if(!H.length && !months.length){
    return full ? '<section class="card tvh" id="tvh-full"><h3>Historial de tus registros</h3><p class="sub">Cada vez que cambies la importancia de un valor o cómo lo vives, quedará aquí con su fecha.</p></section>' : '';
  }
  var last = H[H.length-1];
  if(!full){
    var thisMonth = H.filter(function(h){ return h.d.slice(0, 7)===valMonthKey(); }).length;
    return '<section class="card tvh is-mini"><div class="tvh-mini-top"><span class="tvh-ic" aria-hidden="true">'+iconSVG('history', 18)+'</span><div><h3>Tu historial</h3><p class="sub">'+
        (last ? 'Último cambio '+esc(tvValhRel(last.t))+' · '+thisMonth+' '+(thisMonth===1 ? 'cambio' : 'cambios')+' este mes' : 'Tus evaluaciones mensuales quedan guardadas')+'</p></div>'+
        '<button type="button" class="btn ghost" data-valh-full>Ver historial</button></div>'+
      (H.length ? '<ul class="tvh-list">'+H.slice(-3).reverse().map(tvValhRowHTML).join('')+'</ul>' : '')+'</section>';
  }
  var sel = state.valhSel && VAL_IDX[state.valhSel] ? state.valhSel : '';
  var ids = []; H.forEach(function(h){ if(ids.indexOf(h.v)<0 && VAL_IDX[h.v]) ids.push(h.v); });
  var list = sel ? H.filter(function(h){ return h.v===sel; }) : H;
  var shown = list.slice().reverse().slice(0, state.valhMore ? 400 : 40);
  var groups = [], gi = {};
  shown.forEach(function(h){ if(!(h.d in gi)){ gi[h.d] = groups.length; groups.push({d:h.d, rows:[]}); } groups[gi[h.d]].rows.push(h); });
  var monthsNote = months.length ? '<p class="sub tvh-months">'+iconSVG('calendar', 13)+' Evaluaciones mensuales guardadas: '+months.map(valMonthLabel).join(', ')+'.</p>' : '';
  return '<section class="card tvh" id="tvh-full"><header class="tvh-head"><div><h3>Historial de tus registros</h3><p class="sub">Cada cambio en la importancia de un valor o en cómo lo vives queda guardado con su fecha.</p></div>'+
      '<div class="tvh-count"><b>'+H.length+'</b><span>'+(H.length===1 ? 'cambio' : 'cambios')+'</span></div></header>'+
    (ids.length ? '<div class="tvh-filter" role="group" aria-label="Filtrar por valor"><button type="button" class="val-fchip'+(sel ? '' : ' is-on')+'" data-valh-sel="" aria-pressed="'+!sel+'">Todos</button>'+
      ids.map(function(id){ var on = id===sel; return '<button type="button" class="val-fchip'+(on ? ' is-on' : '')+'" data-valh-sel="'+id+'" aria-pressed="'+on+'">'+esc(VAL_IDX[id].name)+'</button>'; }).join('')+'</div>' : '')+
    (sel ? '<figure class="tvh-chart"><figcaption><b>'+esc(VAL_IDX[sel].name)+'</b><span class="sub">Lo que buscas es que las dos líneas se acerquen.</span></figcaption>'+tvValhChartHTML(sel)+'</figure>' : '')+
    groups.map(function(g){ return '<div class="tvh-day"><div class="tvh-date">'+esc(fmtDateLong(g.d))+'</div><ul class="tvh-list">'+g.rows.map(tvValhRowHTML).join('')+'</ul></div>'; }).join('')+
    (list.length > shown.length ? '<button type="button" class="btn ghost tvh-more" data-valh-more>Ver más cambios</button>' : '')+
    monthsNote+'</section>';
}
var tvValActividadBase = valActividadHTML;
valActividadHTML = function(){ return tvValHistHTML(false) + tvValActividadBase(); };
var tvValSeguimientoBase = valSeguimientoHTML;
valSeguimientoHTML = function(){ return tvValSeguimientoBase() + tvValHistHTML(true); };
document.addEventListener('click', function(ev){
  var t = ev.target && ev.target.closest ? ev.target.closest('[data-valh-full],[data-valh-sel],[data-valh-more]') : null;
  if(!t) return;
  if(t.hasAttribute('data-valh-full')){
    state.diarioModuleViewBySubtab = state.diarioModuleViewBySubtab || {};
    state.diarioModuleViewBySubtab["diarioSubtab:valores"] = "seguimiento";
    renderValoresDiario();
    setTimeout(function(){ var s = document.getElementById('tvh-full'); if(s) s.scrollIntoView({block:'start', behavior:(TV_MOTION && TV_MOTION.reduce) ? 'auto' : 'smooth'}); }, 60);
    return;
  }
  if(t.hasAttribute('data-valh-sel')){ state.valhSel = t.getAttribute('data-valh-sel') || ''; state.valhMore = false; }
  if(t.hasAttribute('data-valh-more')) state.valhMore = true;
  valRerender();
});
/* El ejemplo escrito quita el aviso */
document.addEventListener('input', function(ev){
  var t = ev.target;
  if(t && t.classList && t.classList.contains('tv-need') && String(t.value || '').trim().length>=10) t.classList.remove('tv-need');
});

/* ---------- 3 · Perdón: hasta 5 a la vez ---------- */
var TV_PDM_MAX = 5;
function tvPdmTrabajo(){
  var m = pdmMem(), act = m.heridas.filter(function(h){ return h.estado!=="liberada"; });
  var has = function(id){ return act.some(function(h){ return h.id===id; }); };
  var ids = Array.isArray(m.trabajo) ? m.trabajo.filter(has) : null;
  if(!ids) ids = act.slice(0, TV_PDM_MAX).map(function(h){ return h.id; });
  return {act:act, ids:ids.slice(0, TV_PDM_MAX)};
}
function tvPdmTodayLog(H){ var hoy = fzToday(); return (H.log || []).filter(function(l){ return l.date===hoy && l.vueltas!==undefined; })[0] || null; }
function tvPdmCardHTML(H){
  var ck = (state.pdmMck || {})[H.id] || {}, done = tvPdmTodayLog(H), now = pdmIntNow(H), D = PDM.dims[H.dim] || {};
  var spark = (H.log || []).length<3 ? '' : (H.log || []).slice(-14).map(function(l){ return '<i style="height:'+Math.max(6, l.int*10)+'%;background:'+pdmIntCol(l.int)+'"></i>'; }).join('');
  var h = '<section class="card tvpd-card'+(done && !ck.edit ? ' is-done' : '')+'" id="tvpd-'+H.id+'">'+
    '<header class="tvpd-card-h"><span class="pdm-dot" style="background:'+(D.col || 'var(--accent)')+'"></span><div><b>'+esc(pdmHeridaTitulo(H))+'</b>'+
      '<span class="sub">'+esc(D.t || '')+' · te pesaba '+H.int+' al registrarlo</span></div>'+
      '<span class="fz-score" style="color:'+pdmIntCol(now)+'" title="Cuánto te pesa ahora">'+now+'</span></header>'+
    (spark ? '<div class="vd-spark tvpd-spark" aria-hidden="true">'+spark+'</div>' : '');
  if(done && !ck.edit){
    h += '<div class="tvpd-done">'+iconSVG('check', 15)+'<span>Hoy te pesa <b>'+done.int+'</b> de 10 y le diste vueltas: <b>'+esc(PDM_VUELTAS[done.vueltas].toLowerCase())+'</b>.</span>'+
      '<button type="button" class="fz-link" data-pdm="tmedit:'+H.id+'">Cambiar</button></div>';
  } else {
    var ready = ck.int!=null && ck.v!=null;
    h += '<p class="fz-q">¿Cuánto te pesa hoy?</p>'+pdmS11HTML(ck.int==null ? null : ck.int, "tmint:"+H.id)+
      '<p class="fz-q">¿Cuántas veces le diste vueltas hoy?</p><div class="fz-pair pdm-v4">'+PDM_VUELTAS.map(function(l, i){ return '<button type="button" class="fz-pair-b'+(ck.v===i ? ' is-on' : '')+'" data-pdm="tmv:'+H.id+':'+i+'">'+esc(l)+'</button>'; }).join('')+'</div>'+
      '<div class="tvpd-acts"><button type="button" class="btn primary" data-pdm="tmsave:'+H.id+'"'+(ready ? '' : ' disabled')+'>'+iconSVG('check', 14)+'<span>Guardar</span></button>'+
      (ck.edit ? '<button type="button" class="btn ghost" data-pdm="tmcancel:'+H.id+'">Cancelar</button>' : '')+'</div>';
  }
  return h + '<div class="tvpd-links"><button type="button" class="fz-link" data-pdm="her:'+H.id+'">Ver este perdón '+iconSVG('chevronRight', 13)+'</button></div></section>';
}
pdmCheckinHTML = function(){
  var T = tvPdmTrabajo();
  if(!T.act.length) return '<section class="card"><h3>¿Cómo están hoy tus perdones?</h3><p class="sub">Cuando registres un perdón, aquí podrás anotar cada día cuánto te pesa y cuántas veces le diste vueltas. Puedes trabajar hasta 5 a la vez.</p><button type="button" class="btn primary" data-pdm="nueva:0">'+iconSVG('plus', 15)+'<span>Registrar un perdón</span></button></section>';
  var doneN = T.ids.filter(function(id){ return !!tvPdmTodayLog(pdmHerida(id)); }).length;
  var full = T.ids.length>=TV_PDM_MAX;
  var h = '<section class="card tvpd-head"><span class="fz-stepk">Registro rápido · 30 segundos por perdón</span><h3>¿Cómo están hoy tus perdones?</h3>'+
    '<p class="sub">Trabajas <b>'+T.ids.length+' de '+TV_PDM_MAX+'</b> a la vez. Hoy llevas <b>'+doneN+' de '+T.ids.length+'</b> anotados.</p>'+
    '<div class="tvpd-bar" aria-hidden="true"><i style="transform:scaleX('+(T.ids.length ? (doneN/T.ids.length).toFixed(3) : 0)+')"></i></div>'+
    '<p class="fz-q">Elige con cuáles trabajar</p><div class="fz-chips tvpd-pick">'+T.act.map(function(x){
      var on = T.ids.indexOf(x.id)>=0, off = !on && full;
      return '<button type="button" class="val-fchip fz-chip'+(on ? ' is-on' : '')+'" data-pdm="tmtog:'+x.id+'" aria-pressed="'+on+'"'+(off ? ' aria-disabled="true" title="Ya trabajas 5 a la vez: quita uno para añadir este"' : '')+'>'+(on ? iconSVG('check', 12) : iconSVG('plus', 12))+'<span>'+esc(pdmHeridaTitulo(x))+'</span></button>';
    }).join('')+'</div>'+
    (full ? '' : '<button type="button" class="fz-link tvpd-add" data-pdm="nueva:0">'+iconSVG('plus', 13)+' Registrar otro perdón</button>')+'</section>';
  if(!T.ids.length) return h + '<section class="card val-empty"><p class="sub">Elige arriba al menos un perdón para anotar cómo está hoy.</p></section>';
  return h + '<div class="tvpd-grid">'+T.ids.map(function(id){ return tvPdmCardHTML(pdmHerida(id)); }).join('')+'</div>';
};
var tvPdmActBase = pdmAct;
pdmAct = function(a, b, c){
  var m = pdmMem(), ck = state.pdmMck = state.pdmMck || {};
  switch(a){
    case "tmtog":
      var T = tvPdmTrabajo(), ids = T.ids.slice(), i = ids.indexOf(b);
      if(i>=0) ids.splice(i, 1);
      else if(ids.length>=TV_PDM_MAX){ tvToast("Ya trabajas 5 perdones a la vez. Quita uno para añadir otro.", "err"); return; }
      else ids.push(b);
      m.trabajo = ids; pdmPersistSoon(); break;
    case "tmint": (ck[b] = ck[b] || {}).int = +c; break;
    case "tmv": (ck[b] = ck[b] || {}).v = +c; break;
    case "tmedit": var Hd = pdmHerida(b), dl = Hd && tvPdmTodayLog(Hd); ck[b] = {edit:true, int:dl ? dl.int : null, v:dl ? dl.vueltas : null}; break;
    case "tmcancel": delete ck[b]; break;
    case "tmsave":
      var x = ck[b], H = pdmHerida(b); if(!H || !x || x.int==null || x.v==null) return;
      var hoy = fzToday(); H.log = (H.log || []).filter(function(l){ return !(l.date===hoy && l.vueltas!==undefined); });
      H.log.push({date:hoy, int:x.int, vueltas:x.v}); delete ck[b];
      pdmPersist(); tvToast("Anotado", "ok"); break;
    case "nsave":
      var before = m.heridas.length; tvPdmActBase(a, b, c);
      if(m.heridas.length>before && Array.isArray(m.trabajo) && m.trabajo.length<TV_PDM_MAX && state.pdmHer){ m.trabajo.push(state.pdmHer); pdmPersistSoon(); }
      return;
    default: return tvPdmActBase(a, b, c);
  }
  pdmRerender('[data-pdm="'+[a, b, c].filter(function(v){ return v!==undefined; }).join(':')+'"]');
};

/* ---------- 4 · Capacidades (y Emociones): historial del test ---------- */
function tvFzRel(d){ return d<=0 ? 'hoy' : d===1 ? 'ayer' : 'hace '+d+' días'; }
/* tests: [{date, at, scan:{id:v}}]; nameOf(id) devuelve el nombre o null; N = preguntas del test.
   El valor 0 («No lo he vivido» / «Casi no la siento») no es un nivel: no cuenta como subida ni bajada. */
function tvTestHistHTML(tests, nameOf, N){
  if(!tests.length) return '';
  var last = tests[tests.length-1], prev = tests.length>1 ? tests[tests.length-2] : null, days = fzDaysAgo(last.date);
  var up = [], down = [];
  if(prev) Object.keys(last.scan).forEach(function(id){
    var n = nameOf(id), a = last.scan[id], b = prev.scan[id];
    if(!n || !(a>0) || !(b>0)) return;
    if(a>b) up.push(n); else if(a<b) down.push(n);
  });
  var dots = tests.slice(-8).map(function(t, i, arr){
    return '<li class="tvfz-dot'+(i===arr.length-1 ? ' is-last' : '')+'"><i aria-hidden="true"></i><b>'+esc(fmtDateLong(t.date).replace(/ de \d{4}$/, ''))+'</b><span>'+Object.keys(t.scan).length+'/'+N+'</span></li>';
  }).join('');
  function list(a){ return esc(a.slice(0, 8).join(', '))+(a.length>8 ? '…' : ''); }
  return '<section class="card tvfz-hist"><div class="tvfz-top">'+
      '<div class="tvfz-big"><span class="tvfz-k">'+iconSVG('history', 14)+' Último test</span><b>'+esc(fmtDateLong(last.date))+'</b><span class="sub">'+esc(tvFzRel(days))+(last.at ? ' · a las '+esc(last.at) : '')+'</span></div>'+
      '<div class="tvfz-stat"><b>'+tests.length+'</b><span>'+(tests.length===1 ? 'test hecho' : 'tests hechos')+'</span></div>'+
      '<div class="tvfz-stat"><b>'+Object.keys(last.scan).length+'<small>/'+N+'</small></b><span>respondidas</span></div></div>'+
    (tests.length>1 ? '<ol class="tvfz-line" aria-label="Tus tests en el tiempo">'+dots+'</ol>' : '')+
    (prev ? '<div class="tvfz-diff"><p class="fz-q">Desde el test anterior ('+esc(fmtDateLong(prev.date))+')</p>'+
      (up.length || down.length ?
        (up.length ? '<p class="tvfz-up">'+iconSVG('arrowUp', 14)+' <span><b>Mejoran:</b> '+list(up)+'</span></p>' : '')+
        (down.length ? '<p class="tvfz-down">'+iconSVG('arrowUp', 14)+' <span><b>Bajan:</b> '+list(down)+'</span></p>' : '')
        : '<p class="sub">Tus respuestas no han cambiado.</p>')+'</div>' : '')+
    (days>=30 ? '<p class="em-msg tvfz-due">Han pasado '+days+' días desde tu último test. Es buen momento para repetirlo y ver qué ha cambiado.</p>' : '')+
  '</section>';
}
var tvFzTestBase = fzTestHTML;
fzTestHTML = function(){
  return tvTestHistHTML(fzTests(), function(id){ return FZ_CAP[id] ? FZ_CAP[id].n : null; }, FZ_CAPS.length) + tvFzTestBase();
};
if(typeof emTestHTML==="function" && typeof emTests==="function"){
  var tvEmTestBase = emTestHTML;
  emTestHTML = function(){
    var idx = {}; EM_EMOS.forEach(function(e){ idx[e.id] = e.n; });
    return tvTestHistHTML(emTests(), function(id){ return idx[id] || null; }, EM_EMOS.length) + tvEmTestBase();
  };
}

