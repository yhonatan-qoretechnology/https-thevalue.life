/* ---- Plan ---- */
function valPlanHTML(){
  var e = valE(), eligible = valEligible();
  if(!valFocus().filter(valEvalDone).length){
    return '<section class="card val-empty">'+iconSVG('target',30)+'<h3>Tu plan sale de tu mapa</h3><p class="sub">Cuando evalúes tu foco te propondremos hasta 3 valores para fortalecer, con pequeñas acciones concretas.</p>'+
      '<button type="button" class="btn primary" data-diario-module-tab="actividad">'+iconSVG('play',14)+'<span>Ir a la actividad</span></button></section>';
  }
  var sel = e.planValues.filter(function(id){ return VAL_IDX[id] && valFocus().indexOf(id)>=0; });
  var prop = eligible.slice(0, 3);
  var html = '<section class="card val-plan-head"><h2>Tu plan</h2><p class="sub">Trabaja como máximo 3 valores a la vez. Te proponemos los que más te importan y más lejos están de lo que vives (importancia × brecha). Tú decides: puedes aceptar, cambiar o rechazar la propuesta.</p>';
  if(!eligible.length && !sel.length){
    html += '<p class="val-notice is-ok">'+iconSVG('check',16)+'<span>No hay brechas importantes que trabajar ahora: vives tus valores importantes con bastante coherencia.</span></p></section>';
  } else {
    var listIds = eligible.concat(sel.filter(function(id){ return eligible.indexOf(id)<0; }));
    html += '<div class="val-prop">'+listIds.map(function(id, k){
      var on = sel.indexOf(id)>=0, d = valLowestDim(id);
      var isProp = prop.indexOf(id)>=0;
      return '<label class="val-prop-i'+(on?' is-on':'')+(isProp?' is-prop':'')+'"><input type="checkbox" data-val-plan-pick="'+id+'"'+(on?' checked':'')+'>'+
        '<span class="val-prop-t"><b>'+esc(VAL_IDX[id].name)+(isProp ? ' <em class="val-prop-badge">Propuesto</em>' : '')+'</b><small>Importancia '+valImp(id)+' · aplicación '+valNum(valAOf(id))+' · brecha '+valNum(valBOf(id))+' · reforzar: '+esc(VAL_DIM_REC[d].l.toLowerCase())+'</small></span>'+
        '<span class="val-prop-check" aria-hidden="true">'+iconSVG('check',13)+'</span></label>';
    }).join('')+'</div>'+
    '<div class="val-prop-act">'+(prop.length && prop.some(function(id){ return sel.indexOf(id)<0; }) ? '<button type="button" class="btn primary" data-val-plan-accept>'+iconSVG('check',14)+'<span>Aceptar la propuesta</span></button>' : '')+
      (sel.length ? '<button type="button" class="btn" data-val-plan-clear>No trabajar ninguno ahora</button>' : '')+
      '<span class="sub" aria-live="polite">'+sel.length+' de 3 elegidos</span></div><p class="val-sc-err" id="val-plan-err" role="alert"></p></section>';
  }
  html += sel.map(function(id){
    var v = VAL_IDX[id], d = valLowestDim(id), rec = VAL_DIM_REC[d], lev = valLever(id), plans = e.plans.filter(function(p){ return p.valor===id; }), ex = VAL_PLAN_EXAMPLES[id];
    return '<section class="card val-pv" data-val-pv="'+id+'"><header><h3>'+esc(v.name)+'</h3><span class="val-chip-b">brecha '+valNum(valBOf(id))+'</span></header>'+
      '<div class="val-pv-dx"><div><small>Qué reforzar</small><b>'+esc(rec.l)+'</b><p>'+esc(rec.diag)+'</p></div><div><small>Cómo</small><p>'+esc(rec.rec)+'</p></div>'+
        (lev ? '<div><small>Tu palanca</small><p>'+esc('Apóyate en «'+VAL_IDX[lev.id].name+'», que ya vives con fuerza ('+valNum(lev.a)+'), para fortalecer «'+v.name+'».')+'</p></div>' : '')+'</div>'+
      '<h4>Tus planes «si… entonces…»</h4>'+
      (plans.length ? '<ul class="val-plans">'+plans.map(function(p){
        var s = valPlanStats(p.id);
        return '<li><p><b>Si</b> '+esc(p.si)+', <b>entonces</b> '+esc(p.entonces)+'.</p>'+
          (p.ind!=null && v.presencia[p.ind] ? '<small>Señal: '+esc(v.presencia[p.ind])+'</small>' : '')+
          '<span class="val-plan-meta">'+(s.n ? s.done+' de '+s.n+' semanas cumplido'+(s.habit ? ' · <b>ya es un hábito: añade otro</b>' : '') : 'Márcalo cada semana en Seguimiento')+'</span>'+
          '<button type="button" class="btn ghost danger" data-val-plan-del="'+p.id+'">Quitar</button></li>';
      }).join('')+'</ul>' : '')+
      (plans.length<3 ? '<form class="val-plan-form" data-val-plan-form="'+id+'" novalidate>'+
        '<label class="val-field"><span>Si…</span><input type="text" name="si" maxlength="140" placeholder="'+esc(ex ? ex.si : 'una situación concreta que se repite')+'"></label>'+
        '<label class="val-field"><span>entonces…</span><input type="text" name="entonces" maxlength="160" placeholder="'+esc(ex ? ex.entonces : 'una conducta que se pueda ver')+'"></label>'+
        '<label class="val-field"><span>Señal con la que se relaciona</span><select name="ind"><option value="">Elige una</option>'+v.presencia.map(function(t, k){ return '<option value="'+k+'">'+esc(t)+'</option>'; }).join('')+'</select></label>'+
        '<ul class="val-plan-rules"><li>Una situación concreta que se repite</li><li>Una conducta que se pueda observar</li><li>Que se haga en menos de 15 minutos</li><li>Relacionada con una señal del valor</li></ul>'+
        '<p class="val-sc-err" role="alert"></p><button type="submit" class="btn primary">'+iconSVG('plus',14)+'<span>Añadir el plan</span></button></form>' : '<p class="sub">Ya tienes 3 planes para este valor.</p>')+
    '</section>';
  }).join('');
  html += '<section class="card val-free"><h3>Tú decides</h3><ul class="val-list is-muted"><li>La importancia la decides solo tú; la app nunca te sugiere cambiarla.</li><li>Ningún valor es mejor o peor que otro.</li><li>Puedes asumir una brecha («sé que no lo vivo y lo acepto ahora») y dejaremos de proponértela.</li><li>Revisar la importancia es tan legítimo como cambiar la conducta: a veces la brecha muestra que un valor era heredado o impuesto, no propio.</li></ul></section>';
  return html;
}

/* ---- Seguimiento ---- */
function valLineHTML(id){
  var months = valMonths().filter(function(k){ var s = state.valoresMeses[k]; return s && s.ev && s.ev[id]; }).slice(-12);
  var pts = months.map(function(k){ var s = state.valoresMeses[k]; return {k:k, a:s.ev[id].a, i:s.imp[id]}; });
  var cur = valAOf(id), curK = valMonthKey();
  if(cur!=null && !pts.some(function(p){ return p.k===curK; })) pts.push({k:curK, a:Math.round(cur*10)/10, i:valImp(id)});
  var W = 300, H = 132, pl = 26, pr = 40, pt = 12, pb = 24, iw = W-pl-pr, ih = H-pt-pb;
  function X(j){ return pl + (pts.length<2 ? iw/2 : j/(pts.length-1)*iw); }
  function Y(v){ return pt + (10-v)/9*ih; }
  var imp = valImp(id), svg = '<svg viewBox="0 0 '+W+' '+H+'" class="val-line-svg" role="img" aria-label="'+esc(VAL_IDX[id].name+': '+pts.map(function(p){ return valMonthLabel(p.k)+' '+valNum(p.a); }).join(', '))+'">';
  [1,4,7,10].forEach(function(v){ svg += '<line x1="'+pl+'" x2="'+(W-pr)+'" y1="'+Y(v)+'" y2="'+Y(v)+'" class="val-line-grid"/><text x="'+(pl-6)+'" y="'+(Y(v)+4)+'" class="val-line-ax" text-anchor="end">'+v+'</text>'; });
  if(imp) svg += '<line x1="'+pl+'" x2="'+(W-pr)+'" y1="'+Y(imp)+'" y2="'+Y(imp)+'" class="val-line-imp"/><text x="'+(W-pr+6)+'" y="'+(Y(imp)+4)+'" class="val-line-lab">I '+imp+'</text>';
  if(pts.length>1) svg += '<polyline points="'+pts.map(function(p, j){ return X(j).toFixed(1)+','+Y(p.a).toFixed(1); }).join(' ')+'" class="val-line-a"/>';
  pts.forEach(function(p, j){
    var tip = valMonthLabel(p.k)+': aplicación '+valNum(p.a)+(p.i ? ', importancia '+p.i : '');
    svg += '<g class="val-line-pt" tabindex="0" data-val-tip="'+esc(tip)+'"><circle cx="'+X(j)+'" cy="'+Y(p.a)+'" r="13" class="val-line-hit"/><circle cx="'+X(j)+'" cy="'+Y(p.a)+'" r="4.5" class="val-line-dot"/></g>';
    svg += '<text x="'+X(j)+'" y="'+(H-6)+'" class="val-line-ax" text-anchor="middle">'+valMonthLabel(p.k)+'</text>';
  });
  if(pts.length) svg += '<text x="'+(X(pts.length-1)+8)+'" y="'+(Y(pts[pts.length-1].a)-8)+'" class="val-line-end">'+valNum(pts[pts.length-1].a)+'</text>';
  return svg+'</svg>';
}
function valSeguimientoHTML(){
  var e = valE(), wk = valWeekKey(), w = valWeek(wk), months = valMonths(), last = months[months.length-1];
  var sel = e.planValues.filter(function(id){ return VAL_IDX[id] && valFocus().indexOf(id)>=0; });
  var weekIds = sel.length ? sel : valFocus().filter(valEvalDone).slice(0, 3);
  var html = '';
  var cur = valMonthKey(), inCourse = e.reevalMonth===cur && !(state.valoresMeses||{})[cur];
  var monthDue = !!e.completedAt && last && last < cur && e.reevalMonth!==cur;
  if(inCourse){
    html += '<section class="card val-due"><span class="val-due-ic" aria-hidden="true">'+iconSVG('refresh',20)+'</span><div><h3>Reevaluación del mes en curso</h3><p class="sub">Llevas '+valEvalCount()+' de '+valFocus().length+' valores. Se guarda sola.</p></div>'+
      '<button type="button" class="btn primary" data-diario-module-tab="actividad">'+iconSVG('play',14)+'<span>Seguir</span></button></section>';
  }
  if(monthDue){
    html += '<section class="card val-due"><span class="val-due-ic" aria-hidden="true">'+iconSVG('calendar',20)+'</span><div><h3>Toca tu reevaluación del mes</h3><p class="sub">Vuelve a recordar lo que hiciste y a puntuar coherencia, consistencia y bajo presión de tu foco. Son unos 15 minutos.</p></div>'+
      '<button type="button" class="btn primary" data-val-reeval>'+iconSVG('refresh',14)+'<span>Empezar la reevaluación</span></button></section>';
  }
  var impOld = e.completedAt && (Date.now() - new Date(e.impReviewedAt || e.completedAt).getTime() > 180*86400000);
  if(impOld) html += '<p class="card val-notice">'+iconSVG('info',16)+'<span>Han pasado seis meses: es buen momento para revisar la importancia de tus valores. Los valores cambian despacio. </span><button type="button" class="btn ghost" data-val-imp-review>Revisar la importancia</button></p>';
  if(!weekIds.length){
    html += '<section class="card val-empty">'+iconSVG('calendar',30)+'<h3>El seguimiento empieza con tu primera evaluación</h3><p class="sub">Después podrás registrar cada semana lo que haces y ver tu evolución mes a mes.</p>'+
      '<button type="button" class="btn primary" data-diario-module-tab="actividad">'+iconSVG('play',14)+'<span>Ir a la actividad</span></button></section>';
  } else {
    var mon = valWeekMonday();
    html += '<section class="card val-week"><header><div><h3>Registro de esta semana</h3><p class="sub">Semana del '+esc(fmtDateLong(mon))+'. Dos minutos por valor.</p></div><span class="val-saved" aria-live="polite">'+iconSVG('check',13)+'<span>Guardado</span></span></header>'+
      weekIds.map(function(id){
        var it = w.items[id] || {}, plans = e.plans.filter(function(p){ return p.valor===id; });
        return '<div class="val-week-v"><h4>'+esc(VAL_IDX[id].name)+'</h4>'+
          '<div class="val-grid2"><label class="val-field"><span>¿Qué hice esta semana que muestra este valor?</span><textarea rows="2" data-val-week="'+id+':hice">'+esc(it.hice||'')+'</textarea></label>'+
          '<label class="val-field"><span>¿Qué hice que lo contradice?</span><textarea rows="2" data-val-week="'+id+':contradice">'+esc(it.contradice||'')+'</textarea></label></div>'+
          plans.map(function(p){ return '<label class="val-chk is-plan"><input type="checkbox" data-val-week-plan="'+p.id+'"'+(w.plans[p.id]?' checked':'')+'><span>Cumplí el plan: <b>si</b> '+esc(p.si)+', <b>entonces</b> '+esc(p.entonces)+'.</span></label>'; }).join('')+
          '<label class="val-chk"><input type="checkbox" data-val-week-pres="'+id+'"'+(it.presion?' checked':'')+'><span>Lo mantuve aunque me costó (tiempo, dinero, comodidad o aprobación).</span></label>'+
        '</div>';
      }).join('')+'</section>';
  }
  var evald = valFocus().filter(function(id){ return valAOf(id)!=null || months.some(function(k){ var s = state.valoresMeses[k]; return s && s.ev && s.ev[id]; }); });
  if(evald.length){
    var order = sel.concat(evald.filter(function(id){ return sel.indexOf(id)<0; }));
    html += '<section class="card val-evo"><h3>Tu evolución mes a mes</h3><p class="sub">La línea es tu aplicación real cada mes; la línea clara, la importancia que le das. Lo que buscas es que se acerquen.'+(months.length<2 ? ' Verás la evolución a partir de tu segunda evaluación mensual.' : '')+'</p>'+
      '<div class="val-evo-grid">'+order.map(function(id){
        var trend = valTrend(id);
        return '<figure class="val-evo-i"><figcaption><b>'+esc(VAL_IDX[id].name)+'</b>'+(trend ? '<span class="val-trend">'+esc(trend)+'</span>' : '')+'</figcaption>'+valLineHTML(id)+'</figure>';
      }).join('')+'</div></section>';
  }
  if(state.valuesHistory && state.valuesHistory.length){
    var hist = state.valuesHistory.slice().reverse();
    html += '<details class="card val-old"><summary><b>Tu rueda de valores anterior</b><span class="sub">'+hist.length+' '+(hist.length===1?'evaluación':'evaluaciones')+' con los 24 valores de antes</span></summary><ul>'+hist.map(function(h){
      var r = h.ratings||{}, ks = Object.keys(r), avg = ks.length ? ks.reduce(function(s, k){ return s+(+r[k]||0); }, 0)/ks.length : 0;
      return '<li><span>'+esc(fmtDateLong(h.id))+'</span><b>'+valNum(avg)+'/10</b></li>';
    }).join('')+'</ul></details>';
  }
  return html;
}
function valTrend(id){
  var months = valMonths().filter(function(k){ var s = state.valoresMeses[k]; return s && s.ev && s.ev[id]; });
  if(months.length<2) return '';
  var first = state.valoresMeses[months[Math.max(0, months.length-4)]].ev[id], lastS = state.valoresMeses[months[months.length-1]].ev[id], d = lastS.a - first.a;
  if(lastS.b<2) return 'Brecha por debajo de 2';
  return Math.abs(d)<0.05 ? 'Sin cambios' : (d>0 ? 'Sube '+valNum(d) : 'Baja '+valNum(-d));
}

/* ---- Pintar y conectar ---- */
function valLoaded(){ return state.valoresEvalLoaded && state.valoresMesesLoaded && state.valoresSemanasLoaded; }
function renderValoresDiarioLegacy(){
  var view = diarioModuleView();
  if(VAL_TABS.every(function(t){ return t.id!==view; }) && view!=="comunidad") view = "actividad";
  var head = valHeadHTML(view);
  if(view==="comunidad"){
    $("#main").innerHTML = head + diarioModuleComunidadHTML("valores");
    wireSubnavDropdowns(); wireDiarioModuleTabs(renderValoresDiario);
    wireDiarioModuleComunidad("valores","Valores",renderValoresDiario);
    return;
  }
  if(view!=="descripcion" && !valLoaded()){
    var el = state.subscribeStartedAt ? (Date.now()-state.subscribeStartedAt) : 0;
    $("#main").innerHTML = head + loadingOrStuckCard("Valores", el<=10000);
    wireSubnavDropdowns(); wireDiarioModuleTabs(renderValoresDiario);
    var rb = $('#retry-db-load'); if(rb) rb.addEventListener('click', function(){ initDb(); });
    if(el<=10000) setTimeout(function(){ if(state.activeTab==="diario" && state.diarioSubtab==="valores" && !valLoaded()) renderValoresDiario(); }, 1500);
    return;
  }
  state.valWasDone = valAllDone();
  var body = view==="descripcion" ? valDescripcionHTML() : view==="mapa" ? valMapaHTML() : view==="plan" ? valPlanHTML() : view==="seguimiento" ? valSeguimientoHTML() : valActividadHTML();
  $("#main").innerHTML = head + '<div class="val-page is-'+view+'">'+body+'</div>';
  wireSubnavDropdowns(); wireDiarioModuleTabs(renderValoresDiario);
  wireValores();
}
/* Repinta la vista conservando el desplazamiento y el foco */
function valRerender(focusSel){
  var y = window.scrollY;
  renderValoresDiario();
  tvScrollNow(y);
  if(focusSel){ var f = document.querySelector(focusSel); if(f) try{ f.focus({preventScroll:true}); }catch(x){} }
}
function valScaleErr(id, dim, msg){
  var el = document.querySelector('[data-val-sc-err="'+id+':'+dim+'"]'); if(el){ el.textContent = msg; el.classList.toggle('is-on', !!msg); }
}
function valSetScore(id, dim, raw){
  var e = valE(), val = raw==="nd" ? "nd" : parseInt(raw, 10), advance = null;
  if(dim==="i"){
    if(val>=9 && !(e.imp[id]>=9) && valHighCount(id)>=7){ valScaleErr(id, dim, 'Ya diste 9 o 10 a 7 valores. Para darle un '+val+' a este, baja antes otro.'); return; }
    var wasEmpty = !(e.imp[id]>=1);
    e.imp[id] = val;
    /* Al puntuar por primera vez, se abre el siguiente valor del área que falte */
    if(wasEmpty && !valImpDone()){
      var area = VAL_AREA_IDX[VAL_IDX[id].area];
      advance = area.values.filter(function(x){ return x!==id && !valImp(x) && !valExcluded(x) && !(VAL_SENSITIVE.indexOf(x)>=0 && !e.consent); })[0] || null;
    }
    if(valImpDone() && e.completedAt) e.impReviewedAt = nowISO();
  } else {
    var ev = e.ev[id] = e.ev[id] || {};
    if(val>=7 && String(ev.ejemplo||"").trim().length<10){
      valScaleErr(id, dim, 'Para puntuar 7 o más, escribe primero un ejemplo real de este mes.');
      var t = document.querySelector('[data-val-text="'+id+':ejemplo"]'); if(t) try{ t.focus(); }catch(x){}
      return;
    }
    ev[dim] = val; ev.at = nowISO(); e.evMonth = valMonthKey();
  }
  valPersistSoon();
  if(advance){
    state.valOpen = state.valOpen || {}; state.valOpen[id] = false; state.valOpen[advance] = true;
    valRerender('details[data-val-item="'+advance+'"] > summary');
    var nx = document.querySelector('details[data-val-item="'+advance+'"]');
    if(nx){ var r = nx.getBoundingClientRect(); if(r.bottom > window.innerHeight-20 || r.top < 70) nx.scrollIntoView({block:'center', behavior: (TV_MOTION && TV_MOTION.reduce) ? 'auto' : 'smooth'}); }
    return;
  }
  valRerender('[data-val-sc="'+id+':'+dim+':'+raw+'"]');
}
function wireValores(){
  var vt = document.getElementById('val-tip'); if(vt) vt.classList.remove('is-on');
  var root = document.querySelector('.val-page'); if(!root) return;
  state.valPhaseShown = valPhase();
  root.querySelectorAll('[data-val-sc]').forEach(function(b){ b.addEventListener('click', function(){
    var p = b.getAttribute('data-val-sc').split(':'); valSetScore(p[0], p[1], p[2]);
  }); });
  root.querySelectorAll('.val-scale-row').forEach(function(row){ row.addEventListener('keydown', function(e){
    if(e.key!=="ArrowRight" && e.key!=="ArrowLeft") return;
    var bs = Array.prototype.slice.call(row.querySelectorAll('.val-sc')), i = bs.indexOf(document.activeElement); if(i<0) return;
    e.preventDefault(); var n = bs[Math.max(0, Math.min(bs.length-1, i+(e.key==="ArrowRight"?1:-1)))]; n.focus();
  }); });
  root.querySelectorAll('details[data-val-item]').forEach(function(d){ d.addEventListener('toggle', function(){ state.valOpen = state.valOpen || {}; state.valOpen[d.getAttribute('data-val-item')] = d.open; }); });
  root.querySelectorAll('details[data-val-more]').forEach(function(d){ d.addEventListener('toggle', function(){ state.valMoreOpen = state.valMoreOpen || {}; state.valMoreOpen[d.getAttribute('data-val-more')] = d.open; }); });
  root.querySelectorAll('[data-val-area]').forEach(function(b){ b.addEventListener('click', function(){
    state.valArea = b.getAttribute('data-val-area'); state.valDetail = true;
    renderValoresDiario();
    var br = document.getElementById('val-browser'), mob = window.matchMedia && window.matchMedia('(max-width:760px)').matches;
    if(br){ var top = br.getBoundingClientRect().top + window.scrollY - 80; if(mob || b.classList.contains('val-next-area')) window.scrollTo(0, Math.max(0, top)); }
    var h = document.getElementById('val-area-t'); if(h){ h.setAttribute('tabindex', '-1'); try{ h.focus({preventScroll:true}); }catch(x){} }
  }); });
  var back = root.querySelector('[data-val-back]'); if(back) back.addEventListener('click', function(){
    state.valDetail = false; renderValoresDiario();
    var br = document.getElementById('val-browser'); if(br) window.scrollTo(0, Math.max(0, br.getBoundingClientRect().top + window.scrollY - 80));
    var on = document.querySelector('.val-nav-b.is-on'); if(on) try{ on.focus({preventScroll:true}); }catch(x){}
  });
  root.querySelectorAll('[data-val-consent]').forEach(function(b){ b.addEventListener('click', function(){
    var e = valE(), yes = b.getAttribute('data-val-consent')==="si"; e.consent = {sensitive:yes, at:nowISO()};
    if(!yes) VAL_SENSITIVE.forEach(function(id){ delete e.imp[id]; delete e.ev[id]; e.focus = e.focus.filter(function(x){ return x!==id; }); e.planValues = e.planValues.filter(function(x){ return x!==id; }); e.plans = e.plans.filter(function(p){ return p.valor!==id; }); });
    valPersistSoon(); valRerender();
  }); });
  root.querySelectorAll('[data-val-focus]').forEach(function(b){ b.addEventListener('click', function(){
    var e = valE(), id = b.getAttribute('data-val-focus'), f = valFocus(), i = f.indexOf(id);
    if(i>=0) f.splice(i, 1); else { if(f.length>=12){ tvToast('Tu foco admite hasta 12 valores. Quita uno antes.', 'warn'); return; } f.push(id); }
    e.focus = f; valPersistSoon(); valRerender('[data-val-focus="'+id+'"]');
  }); });
  var sug = root.querySelector('[data-val-focus-suggest]'); if(sug) sug.addEventListener('click', function(){ valE().focus = valFocusSuggest(); valPersistSoon(); valRerender('[data-val-focus-suggest]'); });
  var fo = root.querySelector('[data-val-focus-open]'); if(fo) fo.addEventListener('click', function(){ state.valFocusOpen = true; valRerender('[data-val-focus-suggest]'); });
  var fd = root.querySelector('[data-val-focus-done]'); if(fd) fd.addEventListener('click', function(){
    state.valFocusOpen = false; valE().focusAt = nowISO(); valPersistSoon();
    var first = valFocus()[0], a = first ? VAL_IDX[first].area : null;
    if(a){ state.valArea = a; state.valOpen = state.valOpen || {}; state.valOpen[first] = true; state.valDetail = true; }
    renderValoresDiario();
    var br = document.getElementById('val-browser'); if(br) window.scrollTo(0, Math.max(0, br.getBoundingClientRect().top + window.scrollY - 80));
  });
  root.querySelectorAll('[data-val-ind]').forEach(function(c){ c.addEventListener('change', function(){
    var p = c.getAttribute('data-val-ind').split(':'), e = valE(), ev = e.ev[p[0]] = e.ev[p[0]] || {}, arr = (ev[p[1]]||[]).slice(), k = +p[2];
    if(c.checked){ if(arr.indexOf(k)<0) arr.push(k); } else arr = arr.filter(function(x){ return x!==k; });
    ev[p[1]] = arr.sort(); e.evMonth = valMonthKey(); valPersistSoon();
  }); });
  root.querySelectorAll('[data-val-text]').forEach(function(t){ t.addEventListener('input', function(){
    var p = t.getAttribute('data-val-text').split(':'), e = valE(), ev = e.ev[p[0]] = e.ev[p[0]] || {};
    ev[p[1]] = t.value; valPersistSoon();
    if(p[1]==="ejemplo"){
      e.evMonth = valMonthKey();
      var h = document.querySelector('[data-val-ex-h="'+p[0]+'"]'); if(h) h.innerHTML = valNeedsExample(ev) ? '<b class="val-warn">Para puntuar 7 o más necesitas un ejemplo real.</b>' : 'Obligatorio si alguna puntuación es de 7 o más.';
      var r = document.querySelector('[data-val-result="'+p[0]+'"]'); if(r) r.innerHTML = valResultHTML(p[0]);
      ["c","f","p"].forEach(function(d){ valScaleErr(p[0], d, ''); });
    }
  }); t.addEventListener('blur', function(){ if(valAllDone()!==state.valWasDone) valRerender(); }); });
  // Mi mapa
  root.querySelectorAll('[data-val-accept]').forEach(function(b){ b.addEventListener('click', function(){ var e = valE(); e.accepted[b.getAttribute('data-val-accept')] = true; e.planValues = e.planValues.filter(function(x){ return x!==b.getAttribute('data-val-accept'); }); valPersistSoon(); valRerender(); tvToast('De acuerdo. Dejamos de proponerte ese valor.', 'ok'); }); });
  var un = root.querySelector('[data-val-unaccept]'); if(un) un.addEventListener('click', function(){ valE().accepted = {}; valPersistSoon(); valRerender(); });
  root.querySelectorAll('[data-val-reimp],[data-val-imp-review]').forEach(function(b){ b.addEventListener('click', function(){
    var id = b.getAttribute('data-val-reimp') || valFocus()[0];
    if(id){ state.valArea = VAL_IDX[id].area; state.valOpen = state.valOpen || {}; state.valOpen[id] = true; state.valDetail = true; }
    state.diarioModuleViewBySubtab["diarioSubtab:valores"] = "actividad"; renderValoresDiario();
    var it = id && document.querySelector('[data-val-item="'+id+'"]'); if(it){ it.scrollIntoView({block:'center'}); var s = it.querySelector('.val-sc.is-on, .val-sc'); if(s) try{ s.focus({preventScroll:true}); }catch(x){} }
  }); });
  // Plan
  root.querySelectorAll('[data-val-plan-pick]').forEach(function(c){ c.addEventListener('change', function(){
    var e = valE(), id = c.getAttribute('data-val-plan-pick'), sel = e.planValues.filter(function(x){ return x!==id; });
    if(c.checked){ if(sel.length>=3){ c.checked = false; var er = document.getElementById('val-plan-err'); if(er){ er.textContent = 'Como máximo 3 valores a la vez. Quita uno antes.'; er.classList.add('is-on'); } return; } sel.push(id); }
    e.planValues = sel; valPersistSoon(); valRerender('[data-val-plan-pick="'+id+'"]');
  }); });
  var pa = root.querySelector('[data-val-plan-accept]'); if(pa) pa.addEventListener('click', function(){ valE().planValues = valEligible().slice(0, 3); valPersistSoon(); valRerender(); });
  var pc = root.querySelector('[data-val-plan-clear]'); if(pc) pc.addEventListener('click', function(){ valE().planValues = []; valPersistSoon(); valRerender(); });
  root.querySelectorAll('[data-val-plan-form]').forEach(function(f){ f.addEventListener('submit', function(ev){
    ev.preventDefault();
    var id = f.getAttribute('data-val-plan-form'), si = f.si.value.trim().replace(/^si\s+/i, ''), en = f.entonces.value.trim().replace(/^entonces\s+/i, ''), ind = f.ind.value, err = f.querySelector('.val-sc-err');
    function bad(m, el){ err.textContent = m; err.classList.add('is-on'); try{ el.focus(); }catch(x){} }
    if(si.length<6) return bad('Escribe la situación concreta que se repite.', f.si);
    if(en.length<6) return bad('Escribe la conducta que harás.', f.entonces);
    if(ind==="") return bad('Elige con qué señal del valor se relaciona.', f.ind);
    var e = valE(); if(e.plans.filter(function(p){ return p.valor===id; }).length>=3) return bad('Ya tienes 3 planes para este valor.', f.si);
    e.plans.push({id:"vp"+Date.now().toString(36), valor:id, si:si.replace(/[.,;]+$/, ''), entonces:en.replace(/[.;]+$/, ''), ind:+ind, createdAt:nowISO()});
    valPersistSoon(); valRerender(); tvToast('Plan añadido. Márcalo cada semana en Seguimiento.', 'ok');
  }); });
  root.querySelectorAll('[data-val-plan-del]').forEach(function(b){ b.addEventListener('click', function(){
    armDangerButton(b, '¿Quitar?', function(){ var e = valE(); e.plans = e.plans.filter(function(p){ return p.id!==b.getAttribute('data-val-plan-del'); }); valPersistSoon(); valRerender(); });
  }); });
  // Seguimiento
  var wk = valWeekKey();
  root.querySelectorAll('[data-val-week]').forEach(function(t){ t.addEventListener('input', function(){
    var p = t.getAttribute('data-val-week').split(':'), w = valWeek(wk); w.items[p[0]] = w.items[p[0]] || {}; w.items[p[0]][p[1]] = t.value; valWeekSaveSoon(wk); valFlashSaved();
  }); });
  root.querySelectorAll('[data-val-week-plan]').forEach(function(c){ c.addEventListener('change', function(){ var w = valWeek(wk); w.plans[c.getAttribute('data-val-week-plan')] = c.checked; valWeekSave(wk, w); valFlashSaved(); }); });
  root.querySelectorAll('[data-val-week-pres]').forEach(function(c){ c.addEventListener('change', function(){ var w = valWeek(wk), id = c.getAttribute('data-val-week-pres'); w.items[id] = w.items[id] || {}; w.items[id].presion = c.checked; valWeekSave(wk, w); valFlashSaved(); }); });
  var re = root.querySelector('[data-val-reeval]'); if(re) re.addEventListener('click', function(){
    var e = valE(); if(e.reevalMonth===valMonthKey()) return;
    e.prev = {}; e.reevalMonth = valMonthKey();
    valFocus().forEach(function(id){ var ev = e.ev[id] || {}; if(ev.c) e.prev[id] = {c:ev.c, f:ev.f, p:ev.p}; e.ev[id] = {resp: ev.resp || ''}; });
    valPersistSoon();
    var first = valFocus()[0]; if(first){ state.valArea = VAL_IDX[first].area; state.valOpen = {}; state.valOpen[first] = true; state.valDetail = true; }
    state.diarioModuleViewBySubtab["diarioSubtab:valores"] = "actividad"; renderValoresDiario(); window.scrollTo(0, 0);
  });
  valWireTips(root);
}
function valFlashSaved(){ var s = document.querySelector('.val-week .val-saved'); if(s){ s.classList.add('is-on'); clearTimeout(valFlashSaved.t); valFlashSaved.t = setTimeout(function(){ s.classList.remove('is-on'); }, 1500); } }
/* Un solo aviso flotante para las gráficas (al pasar el ratón o con el teclado) */
function valWireTips(root){
  var tip = document.getElementById('val-tip');
  if(!tip){ tip = document.createElement('div'); tip.id = 'val-tip'; tip.className = 'val-tip'; tip.setAttribute('role', 'tooltip'); document.body.appendChild(tip); }
  function show(el, x, y){ tip.textContent = el.getAttribute('data-val-tip'); tip.classList.add('is-on'); var r = tip.getBoundingClientRect(); tip.style.left = Math.min(window.innerWidth-r.width-8, Math.max(8, x-r.width/2))+'px'; tip.style.top = Math.max(8, y-r.height-12)+'px'; }
  function hide(){ tip.classList.remove('is-on'); }
  if(!valWireTips.bound){ valWireTips.bound = true; window.addEventListener('scroll', function(){ var t = document.getElementById('val-tip'); if(t) t.classList.remove('is-on'); }, {passive:true}); }
  root.querySelectorAll('[data-val-tip]').forEach(function(el){
    el.addEventListener('pointermove', function(e){ show(el, e.clientX, e.clientY); });
    el.addEventListener('pointerleave', hide);
    el.addEventListener('focus', function(){ var r = el.getBoundingClientRect(); show(el, r.left+r.width/2, r.top); });
    el.addEventListener('blur', hide);
  });
}
/* Tarjeta de Valores en Tareas diarias */
function valCourseStats(){
  var ph = valPhase(), f = valFocus().length, e = valE();
  var next = ph===1 ? (valImpCount() ? 'Sigue con la importancia' : 'Puntúa la importancia') : ph===2 ? 'Elige tu foco' : ph===3 ? 'Evalúa cómo lo vives' : (e.planValues.length ? 'Registro de la semana' : 'Elige tu plan');
  return {total: ph<3 ? valActive().length : f, completed: ph<3 ? valImpCount() : valEvalCount(),
    sub: ph<3 ? (valImpCount()+' de '+valActive().length+' valores puntuados') : (valEvalCount()+' de '+f+' valores evaluados'), next:next};
}

/* ================= RENDER: ICP > CREENCIAS ("Mis creencias": registro, seguimiento y evolución) ================= */
function creenciasRecursosLoaded(){ return state.icpBeliefTransformsLoaded; }
function icpBeliefTransformCatLabel(catId){
  var c = ICP_BELIEF_CATEGORIES_FIXED.filter(function(x){return x.id===catId;})[0];
  return c ? c.label : "Sin categoría";
}
/* key: "governs" (¿cuánto me gobierna?) | "avance" (nivel de avance) — devuelve {value,log} con defaults seguros,
   compatible con registros antiguos que no tenían estos campos. */
function icpBeliefTransformField(item, key){
  var f = item && item[key];
  if(f && typeof f==="object") return {value:(typeof f.value==="number"?f.value:0), log:f.log||[]};
  return {value:0, log:[]};
}
function icpBeliefTransformChipClass(v){
  if(v>=7) return "logrado";
  if(v>=4) return "trabajando";
  return "si";
}
/* Rueda "Mis creencias": promedio del Nivel de avance por categoría — toda la clasificación vive aquí,
   ya no en Sugerencias (que es solo una guía de solo lectura). */
function icpBeliefTransformCategoryAverages(){
  var sums={}, counts={};
  ICP_BELIEF_CATEGORIES_FIXED.forEach(function(c){ sums[c.id]=0; counts[c.id]=0; });
  state.icpBeliefTransforms.forEach(function(it){
    if(!it.cat || !(it.cat in sums)) return;
    sums[it.cat]+=icpBeliefTransformField(it,"avance").value; counts[it.cat]++;
  });
  var out={};
  ICP_BELIEF_CATEGORIES_FIXED.forEach(function(c){ out[c.label]= counts[c.id]? Math.round(sums[c.id]/counts[c.id]*10)/10 : 0; });
  return out;
}
function icpBeliefTransformAvgAvance(){
  if(!state.icpBeliefTransforms.length) return 0;
  var sum=0; state.icpBeliefTransforms.forEach(function(it){ sum+=icpBeliefTransformField(it,"avance").value; });
  return Math.round(sum/state.icpBeliefTransforms.length*10)/10;
}
function icpBeliefTransformListHTML(){
  var items = state.icpBeliefTransforms.slice().sort(function(a,b){ return (b.createdAt||"").localeCompare(a.createdAt||""); });
  var cats = icpBeliefTransformCategoryAverages();
  var catLabels = ICP_BELIEF_CATEGORIES_FIXED.map(function(c){return c.label;});
  var html = '<div class="card">'+
      '<h2>Mis creencias</h2>'+
      '<p class="sub" style="margin:4px 0 0;">Registra tus creencias actuales, define en qué quieres transformarlas y mide tu evolución a lo largo de los 300 días.</p>'+
      '<button type="button" class="btn primary" id="belief-add" style="width:100%;margin-top:14px;">'+iconSVG('plus',14)+'<span>Registrar una creencia</span></button>'+
    '</div>';
  html += '<div class="card"><h2>Tu rueda de creencias</h2><p class="sub">Promedio de avance por categoría · global '+icpBeliefTransformAvgAvance()+'/10</p>'+
    radarSVG(cats, catLabels) +
  '</div>';
  if(!items.length){
    html += '<div class="card"><p class="sub" style="text-align:center;">Todavía no registras creencias. Añade la primera para comenzar tu proceso de transformación.</p></div>';
    return html;
  }
  var byCat = {};
  items.forEach(function(it){ var cat = it.cat||"__sin_cat__"; (byCat[cat]=byCat[cat]||[]).push(it); });
  var catOrder = ICP_BELIEF_CATEGORIES_FIXED.map(function(c){return c.id;}).concat(["__sin_cat__"]);
  html += '<div class="card" style="padding:8px 0;">' + catOrder.filter(function(catId){ return byCat[catId] && byCat[catId].length; }).map(function(catId){
    var catItems = byCat[catId];
    var label = catId==="__sin_cat__" ? "Sin categoría" : icpBeliefTransformCatLabel(catId);
    var open = !!state.icpBeliefTransformCatsOpen[catId];
    return '<div class="lesson-module">'+
      '<button type="button" class="lesson-module-head" data-belief-cat-toggle="'+esc(catId)+'">'+
        iconSVG(open?'chevronDown':'chevronRight',15)+
        '<span class="lesson-module-head-text">'+
          '<span class="lesson-module-title">'+esc(label)+'</span>'+
          '<span class="lesson-module-count">'+catItems.length+' creencia'+(catItems.length===1?'':'s')+'</span>'+
        '</span>'+
      '</button>'+
      (open ? '<div style="padding:0 16px 16px;"><div class="stack">'+catItems.map(function(it){
        var gov = icpBeliefTransformField(it,"governs");
        var adv = icpBeliefTransformField(it,"avance");
        return '<button type="button" class="value-item" data-belief-open="'+it.id+'" style="width:100%;text-align:left;background:none;border:none;cursor:pointer;display:flex;flex-direction:column;gap:6px;">'+
            '<span style="font-size:13.5px;font-weight:600;line-height:1.4;">'+(it.text?esc(it.text):'<span style="color:var(--muted-2);">Sin descripción todavía</span>')+'</span>'+
            '<span class="row" style="gap:6px;flex-wrap:wrap;">'+
              '<span class="status-chip '+icpBeliefTransformChipClass(gov.value)+'">Me gobierna '+gov.value+'/10</span>'+
              '<span class="status-chip '+icpBeliefTransformChipClass(adv.value)+'">Avance '+adv.value+'/10</span>'+
            '</span>'+
            (it.transformed ? '<span style="font-size:12.5px;color:var(--muted);">Quiero transformarla en: '+esc(it.transformed)+'</span>' : '')+
            '<span style="font-size:11px;color:var(--muted-2);">Registrada el '+fmtDateLong((it.createdAt||todayISO()).slice(0,10))+'</span>'+
          '</button>';
      }).join('')+'</div></div>' : '')+
    '</div>';
  }).join('') + '</div>';
  return html;
}
function icpBeliefTransformDetailHTML(it){
  var gov = icpBeliefTransformField(it,"governs");
  var adv = icpBeliefTransformField(it,"avance");
  var govHist = gov.log.map(function(l){return l.value;});
  var advHist = adv.log.map(function(l){return l.value;});
  return '<div class="card">'+
    '<button type="button" class="btn ghost" id="belief-back" style="margin-bottom:14px;">'+iconSVG('chevronLeft',14)+'<span>Volver a mis creencias</span></button>'+
    '<div class="belief-cell-label" style="margin-bottom:6px;">Categoría</div>'+
    '<select id="belief-cat-edit" style="width:100%;margin-bottom:16px;">'+
      '<option value=""'+(!it.cat?' selected':'')+'>Sin categoría</option>'+
      ICP_BELIEF_CATEGORIES_FIXED.map(function(c){ return '<option value="'+esc(c.id)+'"'+(it.cat===c.id?' selected':'')+'>'+esc(c.label)+'</option>'; }).join('')+
    '</select>'+
    '<div class="belief-cell-label" style="margin-bottom:6px;">Mi creencia actual</div>'+
    '<textarea id="belief-text-edit" style="min-height:70px;margin-bottom:18px;" placeholder="¿Qué crees actualmente?">'+esc(it.text||"")+'</textarea>'+
    '<span style="font-size:12.5px;color:var(--muted);">¿Cuánto me gobierna esta creencia? · 0 = no me gobierna, 10 = gobierna completamente</span>'+
    '<div class="row between" style="gap:10px;align-items:center;margin-top:8px;">'+
      '<input type="range" min="0" max="10" value="'+gov.value+'" id="belief-governs-edit" style="flex:1;">'+
      '<span class="v mono" id="belief-governs-out" style="width:20px;text-align:right;">'+gov.value+'</span>'+
    '</div>'+
    (govHist.length>1 ? ('<p class="sub" style="margin:6px 0 0;">Desde '+fmtDateLong(gov.log[0].date)+': '+gov.log[0].value+' → '+gov.value+'/10</p>'+sparklineSVG(govHist,0,10,'var(--accent)',260,36)) : '')+
    '<div class="belief-cell-label" style="margin:20px 0 6px;">¿En qué quiero transformar esta creencia?</div>'+
    '<textarea id="belief-transform-edit" style="min-height:70px;margin-bottom:18px;" placeholder="¿Cómo eliges transformarla?">'+esc(it.transformed||"")+'</textarea>'+
    '<span style="font-size:12.5px;color:var(--muted);">Nivel de avance en esta transformación</span>'+
    '<div class="row between" style="gap:10px;align-items:center;margin-top:8px;">'+
      '<input type="range" min="0" max="10" value="'+adv.value+'" id="belief-avance-edit" style="flex:1;">'+
      '<span class="v mono" id="belief-avance-out" style="width:20px;text-align:right;">'+adv.value+'</span>'+
    '</div>'+
    (advHist.length>1 ? ('<p class="sub" style="margin:6px 0 0;">Desde '+fmtDateLong(adv.log[0].date)+': '+adv.log[0].value+' → '+adv.value+'/10</p>'+sparklineSVG(advHist,0,10,'var(--teal)',260,36)) : '')+
    '<p class="sub" style="margin:20px 0 0;font-size:12px;">Fecha de registro: '+fmtDateLong((it.createdAt||todayISO()).slice(0,10))+'</p>'+
    '<button type="button" class="btn ghost danger" id="belief-del" style="margin-top:18px;">'+iconSVG('close',13)+'<span>Eliminar esta creencia</span></button>'+
  '</div>';
}
function creenciasRecursosContentHTML(){
  if(!creenciasRecursosLoaded()){
    var elapsedC = state.subscribeStartedAt ? (Date.now()-state.subscribeStartedAt) : 0;
    return loadingOrStuckCard("Creencias actuales y su transformación", elapsedC<=10000);
  }
  var sel = state.icpBeliefTransformSelected ? state.icpBeliefTransforms.find(function(x){return x.id===state.icpBeliefTransformSelected;}) : null;
  return sel ? icpBeliefTransformDetailHTML(sel) : icpBeliefTransformListHTML();
}
function icpBeliefTransformPatch(id, patch){
  var b = state.icpBeliefTransforms.find(function(x){return x.id===id;});
  if(!b) return;
  Object.assign(b, patch);
  if(state.db) uColl("icpBeliefTransforms").doc(id).update(patch).catch(function(e){ uColl("icpBeliefTransforms").doc(id).set(b); });
}
function icpBeliefTransformRateChange(id, key, val){
  var b = state.icpBeliefTransforms.find(function(x){return x.id===id;});
  if(!b) return;
  var cur = icpBeliefTransformField(b,key);
  var log = cur.log.slice();
  var today = todayISO();
  var last = log[log.length-1];
  if(last && last.date===today){ log[log.length-1] = {date:today,value:val}; } else { log.push({date:today,value:val}); }
  var next = {value:val, log:log};
  var patch = {}; patch[key] = next;
  icpBeliefTransformPatch(id, patch);
}
function wireCreenciasRecursos(){
  if(!creenciasRecursosLoaded()){
    var rbC = $('#retry-db-load'); if(rbC) rbC.addEventListener('click', function(){ initDb(); });
    return;
  }
  if(state.icpBeliefTransformSelected && !state.icpBeliefTransforms.find(function(x){return x.id===state.icpBeliefTransformSelected;})){
    state.icpBeliefTransformSelected = null;
  }
  if(!state.icpBeliefTransformSelected){
    $all('[data-belief-cat-toggle]').forEach(function(btn){
      btn.addEventListener('click', function(){
        var catId = btn.getAttribute('data-belief-cat-toggle');
        state.icpBeliefTransformCatsOpen[catId] = !state.icpBeliefTransformCatsOpen[catId];
        renderDiarioCreencias();
      });
    });
    $all('[data-belief-open]').forEach(function(btn){
      btn.addEventListener('click', function(){
        state.icpBeliefTransformSelected = btn.getAttribute('data-belief-open');
        renderDiarioCreencias();
      });
    });
    var addBtn = $('#belief-add');
    if(addBtn) addBtn.addEventListener('click', function(){
      var id = "belief_"+Date.now()+"_"+Math.floor(Math.random()*999);
      var b = {id:id, cat:"", text:"", transformed:"", createdAt:new Date().toISOString(), governs:{value:0,log:[]}, avance:{value:0,log:[]}};
      state.icpBeliefTransforms.push(b);
      if(state.db) uColl("icpBeliefTransforms").doc(id).set({cat:"",text:"",transformed:"",createdAt:b.createdAt,governs:b.governs,avance:b.avance}).catch(function(e){console.error(e);});
      state.icpBeliefTransformSelected = id;
      renderDiarioCreencias();
      setTimeout(function(){ var ta=$('#belief-text-edit'); if(ta) ta.focus(); }, 30);
    });
    return;
  }
  var backBtn = $('#belief-back');
  if(backBtn) backBtn.addEventListener('click', function(){ state.icpBeliefTransformSelected = null; renderDiarioCreencias(); });
  var id = state.icpBeliefTransformSelected;
  var catSel = $('#belief-cat-edit');
  if(catSel) catSel.addEventListener('change', function(){ icpBeliefTransformPatch(id, {cat:catSel.value}); });
  var textTa = $('#belief-text-edit');
  if(textTa) textTa.addEventListener('input', debounce(function(){ icpBeliefTransformPatch(id, {text:textTa.value}); },500));
  var transformTa = $('#belief-transform-edit');
  if(transformTa) transformTa.addEventListener('input', debounce(function(){ icpBeliefTransformPatch(id, {transformed:transformTa.value}); },500));
  var govInp = $('#belief-governs-edit');
  if(govInp){
    govInp.addEventListener('input', function(){ var out=$('#belief-governs-out'); if(out) out.textContent=govInp.value; });
    govInp.addEventListener('change', function(){ icpBeliefTransformRateChange(id, "governs", parseInt(govInp.value,10)); renderDiarioCreencias(); });
  }
  var advInp = $('#belief-avance-edit');
  if(advInp){
    advInp.addEventListener('input', function(){ var out=$('#belief-avance-out'); if(out) out.textContent=advInp.value; });
    advInp.addEventListener('change', function(){ icpBeliefTransformRateChange(id, "avance", parseInt(advInp.value,10)); renderDiarioCreencias(); });
  }
  var delBtn = $('#belief-del');
  if(delBtn) delBtn.addEventListener('click', function(){
    armDangerButton(delBtn, "¿Eliminar? Toca de nuevo", function(){
      state.icpBeliefTransforms = state.icpBeliefTransforms.filter(function(x){return x.id!==id;});
      if(state.db) uColl("icpBeliefTransforms").doc(id).delete().catch(function(e){console.error(e);});
      state.icpBeliefTransformSelected = null;
      renderDiarioCreencias();
    });
  });
}

/* ---- Perdón: descripción + recursos (enlaza a la herramienta real de Tareas diarias →
   Perdón, mismos forgivenessItems — no duplica esa lógica, solo le da aquí un programa de
   16 lecciones encima, igual que gratitudIcp/abundanciaIcp hacen con sus prácticas diarias). ---- */
function perdonIcpDescripcionContentHTML(){
  var html = '<div class="card">'+
    '<p style="font-family:var(--font-display);font-style:italic;font-size:14.5px;line-height:1.55;margin:0 0 16px;">"El perdón no cambia lo que ocurrió. Puede cambiar la manera en que decidimos relacionarnos con aquello que ocurrió."</p>'+
    '<div class="row wrap" style="gap:10px;">'+
      stat(PERDON_ICP_PROGRAM_LESSONS_FLAT.length+" lecciones","Formato")+stat("15 min","Tiempo por lección")+stat(PERDON_ICP_PROGRAM_MODULES.length+" temas","Estructura")+stat("Mi proceso de perdón","Resultado")+
    '</div>'+
  '</div>';
  html += '<div class="card"><h2>Introducción al programa</h2>'+
    '<p class="sub" style="margin:0 0 10px;">A lo largo de nuestra vida todos experimentamos situaciones que pueden producir dolor: una traición, una decepción, una injusticia, una pérdida, una humillación o un daño provocado por alguien a quien queríamos. Algunas experiencias dejan una huella profunda y seguimos reviviéndolas, aunque la vida continúe.</p>'+
    '<p class="sub" style="margin:0 0 10px;">El perdón es una de las cuestiones humanas más complejas porque se encuentra en la intersección de nuestras emociones, nuestra dignidad, nuestra responsabilidad moral y nuestra relación con los demás. Perdonar no significa afirmar que lo ocurrido estuvo bien. Tampoco implica olvidar, justificar, reconciliarse o volver a confiar.</p>'+
    '<p class="sub" style="margin:0;">Este programa propone comprender el perdón desde diferentes perspectivas para que puedas decidir qué significa para ti, cuándo puede ser conveniente y cómo avanzar sin traicionar tu dignidad ni tus necesidades.</p>'+
  '</div>';
  html += '<div class="card"><h2>Objetivo general</h2><p class="sub" style="margin:0;">Desarrollar la capacidad de comprender el dolor, procesar el resentimiento, reconocer responsabilidades, trabajar el perdón hacia los demás y hacia uno mismo, y construir relaciones más conscientes con el pasado y el presente.</p></div>';
  html += '<div class="card"><h2>Qué vas a desarrollar</h2><p class="sub" style="margin:0 0 10px;">Al terminar el programa podrás:</p><ul style="margin:0;padding-left:18px;">'+
    ["Comprender qué es el perdón y qué no es.","Diferenciar perdonar, olvidar, aceptar, excusar y reconciliarte.","Reconocer las emociones que aparecen después de una experiencia dolorosa.","Identificar el resentimiento y comprender cómo se mantiene.","Explorar las consecuencias de permanecer emocionalmente vinculado a una ofensa.","Aprender a trabajar el perdón sin negar la injusticia.","Desarrollar autocompasión y responsabilidad para perdonarte.","Establecer límites saludables.","Reconstruir la confianza cuando existan condiciones para hacerlo.","Integrar el perdón en una filosofía personal de vida."]
      .map(function(t){ return '<li style="font-size:13.5px;line-height:1.7;">'+esc(t)+'</li>'; }).join('')+
  '</ul></div>';
  html += '<div class="card"><h2>Los '+PERDON_ICP_PROGRAM_MODULES.length+' temas del programa</h2><div class="stack">'+
    PERDON_ICP_PROGRAM_MODULES.map(function(m,i){
      return '<div class="row" style="gap:10px;align-items:flex-start;padding:6px 0;"><span class="status-chip trabajando" style="flex:none;">'+(i+1)+'</span><div><strong style="font-size:13px;">'+esc(m.title)+'</strong><div class="sub" style="margin:2px 0 0;">'+esc(m.objetivo)+'</div></div></div>';
    }).join('')+
  '</div></div>';
  return html;
}
var PERDON_ICP_RECURSOS = [
  {id:"perdon", icon:"leaf", title:"Perdón", desc:"Registra a quién debes perdonar y sigue tu nivel de perdón en el tiempo."}
];
function perdonIcpRecursosContentHTML(){
  return moduleLandingGridHTML(PERDON_ICP_RECURSOS);
}
function wirePerdonIcpRecursos(){
  $all('[data-landing-go]').forEach(function(btn){
    btn.addEventListener('click', function(){
      state.activeTab = "diario";
      state.diarioSubtab = btn.getAttribute('data-landing-go');
      state.diarioModuleViewBySubtab["diarioSubtab:"+state.diarioSubtab] = "registro";
      renderAll();
    });
  });
}
/* ---- Mapa de tu vida — programa de ICP (Descripción + 10 lecciones en 4 módulos), mismo
   patrón redesigned:true que Creencias/Perdón, investigado a partir de memoria autobiográfica
   (Conway y Pleydell-Pearce, McAdams, Fivush, Wardell y Palombo, Butler y Erikson), filosofía y
   estoicismo (Sócrates, Aristóteles, Epicteto, Séneca, Marco Aurelio), psicología profunda y
   logoterapia (Jung, Frankl), budismo y terapia narrativa (Michael White). La práctica —
   Registrar/Línea de vida/Aprendizajes/Recuerdos/Consolidado — vive aparte, en Tareas diarias →
   Mapa de tu vida (ver renderMapaVidaDiario). ---- */
var MAPA_VIDA_PROGRAM_PHILOSOPHY = [
  {name:"Martin Conway y Christopher Pleydell-Pearce", desc:"Comprender cómo tu identidad actual influye en qué recuerdos seleccionas e interpretas."},
  {name:"Dan P. McAdams", desc:"Construir la identidad narrativa: la historia que te cuentas sobre quién eres, más allá de los hechos."},
  {name:"Robyn Fivush", desc:"Recuperar contexto a través de las conversaciones y los recuerdos de quienes compartieron tu historia."},
  {name:"Victoria Wardell y Daniela J. Palombo", desc:"Reconocer que un recuerdo intenso no es necesariamente una reproducción exacta del pasado."},
  {name:"Robert Butler y Erik Erikson", desc:"Revisar la vida como un recorrido completo, con sus logros, decepciones y contradicciones."},
  {name:"Sócrates", desc:"Examinar por qué tomaste tus decisiones y qué creencias las guiaron."},
  {name:"Aristóteles", desc:"Observar cómo tus hábitos y acciones repetidas han desarrollado tu carácter."},
  {name:"Epicteto y Séneca", desc:"Diferenciar lo que dependía de ti de lo que no, y convertir la revisión en un hábito de aprendizaje, no de autocastigo."},
  {name:"Marco Aurelio", desc:"Usar la escritura para observar tus propios juicios y actuar con mayor coherencia."},
  {name:"Carl Gustav Jung", desc:"Integrar también los aspectos de ti mismo que has rechazado o dejado de reconocer."},
  {name:"Viktor Frankl", desc:"Conectar tu pasado con el sentido que quieres darle a tu vida y tu responsabilidad ante las circunstancias."},
  {name:"Michael White", desc:"No dejar que una única interpretación domine toda tu historia personal."}
];
var MAPA_VIDA_PROGRAM_METHOD = [
  {title:"Recordar", desc:"Reconstruye tu historia — recupera y organiza recuerdos, personas, lugares, experiencias, acontecimientos y decisiones."},
  {title:"Comprender", desc:"Descubre cómo te has construido — explora tus emociones, creencias, comportamientos, aprendizajes y patrones personales."},
  {title:"Evolucionar", desc:"Decide cómo quieres continuar — integra los aprendizajes, cuestiona lo que ya no te representa y define cómo quieres vivir."}
];
var MAPA_VIDA_PROGRAM_MODULES = [
  { id:"m1", title:"Comprende tu historia", objetivo:"Entender cómo funciona tu memoria antes de empezar a reconstruir tu historia, para no confundir recuerdos con interpretaciones o información inventada.", lecciones:[
    { id:"mv1", title:"Aprende a comprender tu memoria", inspiracion:"", duracion:"15 minutos",
      conceptos:["Qué es la memoria autobiográfica y cómo se relaciona con tu identidad actual.","Por qué no recuperamos todos los recuerdos de forma indiscriminada: tus objetivos y preocupaciones presentes influyen en qué recuerdos buscas.","La memoria asociativa: cómo una canción, un olor o un lugar pueden activar recuerdos.","Por qué un recuerdo puede cambiar con el tiempo sin que lo notes.","La diferencia entre recordar, imaginar, interpretar y conocer algo por otras fuentes."],
      tareas:["Elige una canción que escuchabas en tu infancia o juventud y escúchala con calma.","Escribe qué lugares, personas o situaciones te vienen a la mente al escucharla.","Describe lo que recuerdas sin completar los espacios en blanco con suposiciones.","Anota qué información es un recuerdo propio y cuál es una asociación o interpretación posterior.","Repite el ejercicio con una fotografía, un olor o un objeto de aquella época.","¿Qué aprendiste sobre cómo funciona tu memoria al hacer este ejercicio?"],
      resultado:"Comprendes cómo funciona tu memoria y puedes empezar a explorar tu pasado sin forzar recuerdos ni confundir imaginación con experiencia real." }
  ]},
  { id:"m2", title:"Reconstruye tu historia", objetivo:"Recuperar y organizar los recuerdos, etapas, personas y acontecimientos que forman tu historia personal, antes de interpretarlos.", lecciones:[
    { id:"mv2", title:"Divide tu vida en etapas", inspiracion:"", duracion:"15 minutos",
      conceptos:["Cómo se organiza la memoria autobiográfica en etapas y transiciones.","El papel del entorno familiar, social y cultural en cada período de tu vida.","Los lugares donde viviste y cómo marcaron cada etapa.","Los cambios que suelen marcar el comienzo de una nueva etapa."],
      tareas:["Divide tu vida en etapas (no necesitas usar edades exactas).","Para cada etapa: ¿dónde vivía? ¿con quién vivía? ¿cómo era mi casa?","¿Cómo era mi relación con mis padres y hermanos en esa etapa?","¿A qué colegio o universidad iba? ¿quiénes eran mis amigos?","¿Qué actividades hacía, qué me gustaba, qué me preocupaba?","¿Qué soñaba con hacer y qué estaba cambiando en mi vida en ese momento?"],
      resultado:"Tienes una estructura cronológica de tu vida y una primera descripción de cómo era tu día a día en cada etapa." },
    { id:"mv3", title:"Aprende a recuperar recuerdos que habías olvidado", inspiracion:"", duracion:"15 minutos",
      conceptos:["La memoria asociativa y las claves visuales, auditivas, olfativas y contextuales que activan recuerdos.","Cómo usar fotografías, vídeos, mensajes y documentos antiguos para recuperar contexto.","Cómo realizar entrevistas familiares abiertas, sin preguntas sugestivas.","Por qué es importante registrar recuerdos parciales y las dudas que tengas sobre ellos."],
      tareas:["Elige una etapa de tu vida que quieras explorar.","Recorre las siete puertas de tu memoria: lugares, personas, objetos, música, acontecimientos, emociones y decisiones.","Para cada categoría, revisa fotografías, objetos o recuerdos relacionados y escribe todo lo que aparece, aunque sea incompleto.","Añade una fecha aproximada a cada recuerdo si puedes.","Identifica de dónde procede cada información: recuerdo propio, documento, o algo que te contaron.","No fuerces una respuesta cuando no recuerdes algo con claridad."],
      resultado:"Amplías tu mapa de vida con experiencias que no habías registrado al principio, usando nuevas pistas para recuperar recuerdos." },
    { id:"mv4", title:"Identifica los acontecimientos que marcaron tu vida", inspiracion:"", duracion:"15 minutos",
      conceptos:["Qué convierte un acontecimiento en significativo, más allá de lo extraordinario.","Los primeros recuerdos y las experiencias tempranas que ayudan a reconstruir tu historia.","Los momentos de alegría, logro, dificultad y pérdida que marcan una trayectoria.","Las decisiones que cambiaron tu dirección y las experiencias que transformaron tus prioridades.","La importancia de no limitarte a los acontecimientos extraordinarios: muchas experiencias cotidianas también dejan aprendizajes."],
      tareas:["Identifica tus primeros recuerdos y tus momentos más felices.","Identifica tus experiencias más difíciles y tus mayores logros y fracasos.","Identifica las decisiones que cambiaron tu vida y las personas que llegaron o se fueron.","Identifica las experiencias que te hicieron madurar y los momentos en que descubriste algo importante sobre ti.","Para cada hito: qué ocurrió, cuándo, quién participó, qué recuerdas y qué cambió a partir de entonces.","Ve a \"Registrar\" en Tareas diarias → Mapa de tu vida y añade al menos tres de estos hitos como experiencias."],
      resultado:"Identificas los principales hitos de tu trayectoria y empiezas a construir una cronología de experiencias significativas." },
    { id:"mv5", title:"Comprende el papel de las personas en tu historia", inspiracion:"", duracion:"15 minutos",
      conceptos:["Las primeras relaciones familiares y el papel de padres, cuidadores y hermanos.","Cómo amistades, profesores, mentores y relaciones sentimentales influyeron en tu desarrollo.","Las personas que te apoyaron y las personas con las que viviste conflictos importantes.","Cómo han evolucionado tus relaciones con el tiempo."],
      tareas:["Elige a una persona importante de tu historia y crea una ficha: quién es, en qué etapa estuvo presente, cómo era vuestra relación.","Qué experiencias compartisteis y qué recuerdas especialmente de esa relación.","Qué aprendiste de esa relación y qué influencia crees que tuvo en tu vida.","Cómo es tu relación con esa persona actualmente.","Repite el ejercicio con al menos dos personas más de etapas distintas.","Si es posible, contrasta algún acontecimiento con esa persona usando preguntas abiertas, sin sugerir respuestas."],
      resultado:"Identificas las relaciones significativas de tu vida y comprendes mejor el papel que han tenido en tu desarrollo." }
  ]},
  { id:"m3", title:"Comprende cómo te has construido", objetivo:"Explorar las emociones, creencias y patrones que se esconden detrás de tus experiencias, para comprender cómo han influido en quién eres hoy.", lecciones:[
    { id:"mv6", title:"Reconoce las emociones de tu historia", inspiracion:"", duracion:"15 minutos",
      conceptos:["Cómo se relacionan las emociones con la memoria, y por qué un recuerdo intenso no es necesariamente exacto.","La diferencia entre la emoción que sentiste en su momento y la emoción que sientes hoy al recordarlo.","Emociones agradables y desagradables, primarias y complejas.","Por qué es importante reconocer una emoción sin juzgarla, y cuándo conviene detener una exploración emocional."],
      tareas:["Selecciona cinco acontecimientos de tu mapa de vida.","Para cada uno: ¿qué ocurrió? ¿qué emoción recuerdas haber sentido? ¿qué intensidad crees que tuvo?","¿Qué sientes actualmente al recordarlo? ¿qué necesitabas en aquella situación?","¿Qué habrías necesitado escuchar o recibir? ¿qué significado le das hoy?","No es necesario revivir la experiencia ni exponerte deliberadamente a recuerdos dolorosos."],
      resultado:"Reconoces mejor las emociones asociadas a tu historia y aprendes a observarlas desde tu perspectiva actual." },
    { id:"mv7", title:"Descubre las creencias que has construido", inspiracion:"", duracion:"15 minutos",
      conceptos:["Cómo aprendemos a interpretar el mundo a partir de la familia y el entorno.","Creencias sobre el amor, el dinero, el éxito, la confianza y tu propia capacidad.","El sesgo de confirmación: por qué tendemos a buscar solo evidencias que apoyan lo que ya creemos.","Cómo examinar una creencia buscando también las experiencias que la contradicen."],
      tareas:["Selecciona cinco creencias actuales importantes para ti.","Para cada una: ¿qué creo actualmente? ¿en qué situaciones aparece? ¿cuánto influye en mi comportamiento, de 0 a 10?","¿Recuerdo alguna experiencia relacionada con esta creencia y qué aprendí de ella?","¿Qué evidencias apoyan esta creencia y qué experiencias la contradicen?","¿Sigue siendo útil para mi vida actual, o qué interpretación más completa puedo desarrollar?"],
      resultado:"Identificas creencias importantes, comprendes algunas de sus posibles influencias y aprendes a examinarlas de forma crítica." },
    { id:"mv8", title:"Descubre los patrones de tu vida", inspiracion:"", duracion:"15 minutos",
      conceptos:["Cómo el carácter se desarrolla mediante hábitos y acciones repetidas.","Patrones familiares, sociales, en las relaciones, en las decisiones y en las emociones.","Cómo influyen tus hábitos en tu evolución personal.","La importancia de reconocer excepciones y experiencias que contradicen un patrón."],
      tareas:["Revisa tu mapa y busca situaciones que parezcan repetirse en tus relaciones.","¿Qué haces cuando tienes miedo? ¿cómo reaccionas ante los conflictos?","¿Qué sueles hacer cuando algo no sale como esperabas? ¿qué decisiones tiendes a posponer?","¿En qué situaciones demuestras mayor fortaleza? ¿qué comportamientos te han ayudado a avanzar?","Para cada posible patrón, registra tres ejemplos y, si existe, al menos una excepción.","¿Qué patrones quieres mantener y cuáles quieres modificar?"],
      resultado:"Identificas tendencias de comportamiento y desarrollas mayor conciencia sobre las decisiones que puedes trabajar en el presente." }
  ]},
  { id:"m4", title:"Integra tu historia y evoluciona", objetivo:"Utilizar lo descubierto para comprender mejor quién eres hoy, revisar tus interpretaciones y decidir conscientemente cómo quieres continuar.", lecciones:[
    { id:"mv9", title:"Aprende a reinterpretar tu pasado", inspiracion:"", duracion:"15 minutos",
      conceptos:["La diferencia entre lo que depende de ti y lo que no depende de ti.","Cómo cambia tu perspectiva de un acontecimiento con la edad y la experiencia.","La diferencia entre aceptación y justificación, y entre responsabilidad y culpabilidad.","La impermanencia: por qué un fracaso o una pérdida no definen permanentemente tu identidad."],
      tareas:["Selecciona un acontecimiento que quieras comprender mejor y que puedas explorar sin desbordarte emocionalmente.","¿Qué ocurrió? ¿qué recuerdo con seguridad? ¿qué interpretación hice en aquel momento?","¿Qué sabía y qué no sabía entonces? ¿qué circunstancias estaban fuera de mi control?","¿Qué perspectiva tengo hoy? ¿qué otras interpretaciones son posibles?","¿Qué puedo aprender de esta experiencia y qué quiero dejar de atribuirme injustamente?","¿Qué decisión puedo tomar ahora, con la perspectiva que tengo hoy?"],
      resultado:"Desarrollas una interpretación más amplia y equilibrada de tus experiencias, diferenciando tu historia de las conclusiones que construiste sobre ella." },
    { id:"mv10", title:"Integra tu historia y construye tu siguiente capítulo", inspiracion:"", duracion:"15 minutos",
      conceptos:["Cómo construir una narrativa personal integrada que reconozca los momentos de crecimiento.","Los valores que han permanecido y los que han cambiado a lo largo de tu historia.","Las tres vías de sentido de Viktor Frankl: lo que creas, lo que experimentas y la actitud ante lo que no puedes cambiar.","La reautoría narrativa: no dejar que una única interpretación domine toda tu historia personal."],
      tareas:["Lo que quiero conservar: qué capacidades, relaciones, valores y experiencias quiero mantener.","Lo que quiero comprender mejor: qué aspectos de mi historia todavía necesito explorar.","Lo que quiero transformar: qué creencias, hábitos o comportamientos ya no representan la vida que quiero construir.","Lo que quiero experimentar: qué experiencias deseo vivir durante los próximos años.","Lo que quiero aportar: qué quiero contribuir a mi familia, a las personas que me rodean y al mundo.","Escribe una página breve titulada: \"La historia que he vivido y el capítulo que quiero escribir\"."],
      resultado:["Has construido un mapa de vida y reconoces tus principales aprendizajes.","Dispones de una dirección más clara para continuar tu proceso de crecimiento."] }
  ]}
];
var MAPA_VIDA_PROGRAM_LESSONS_FLAT = [];
MAPA_VIDA_PROGRAM_MODULES.forEach(function(m){ m.lecciones.forEach(function(l){ MAPA_VIDA_PROGRAM_LESSONS_FLAT.push(l); }); });
/* "Conoce más" — una nota de profundización por lección (el referente más relevante de esa
   lección), mismo formato que PURPOSE_CONCEPT_NOTES/CREENCIAS_CONCEPT_NOTES. */
var MAPA_VIDA_CONCEPT_NOTES = {
  mv1: {
    0: '<p>El modelo del <strong>Self-Memory System</strong> de Conway y Pleydell-Pearce explica que la memoria autobiográfica funciona en interacción con el concepto que tienes de ti mismo y con tus objetivos presentes — no recuperamos todos los recuerdos de forma indiscriminada.</p>'+
      '<p>Tus objetivos, preocupaciones e identidad actual influyen en qué recuerdos buscas y cuáles resultan accesibles. Por ejemplo, si estás intentando comprender por qué te cuesta confiar en los demás, es probable que revises primero experiencias relacionadas con la confianza y las relaciones — pero también deberías explorar recuerdos que contradigan esa interpretación: momentos en los que sí confiaste, recibiste apoyo o construiste relaciones saludables.</p>'+
      '<p style="margin-top:10px;font-size:12px;color:var(--muted);">Referentes: Conway y Pleydell-Pearce, The Construction of Autobiographical Memories in the Self-Memory System (2000).</p>',
    1: '<p>El sistema de memoria autobiográfica no es un archivo neutral que se consulta igual en cualquier momento: lo que Conway llama el <strong>"yo de trabajo" (working self)</strong> filtra qué recuerdos resultan accesibles según tus objetivos y preocupaciones actuales.</p>'+
      '<p>Por eso, si en este momento te preocupa el dinero, es más probable que emerjan recuerdos relacionados con la escasez o la abundancia económica que otros igualmente reales pero menos relevantes para tu "yo" presente. Reconocer este filtro te ayuda a buscar deliberadamente recuerdos que tu estado de ánimo actual tendería a dejar fuera.</p>',
    2: '<p>La memoria autobiográfica es, en gran parte, <strong>dependiente de claves</strong>: un olor, una canción o un lugar pueden activar un recuerdo completo que llevaba años sin visitarse — un fenómeno popularizado como "efecto Proust", en referencia a la magdalena de Marcel Proust.</p>'+
      '<p>Estas claves sensoriales acceden a recuerdos por una vía distinta a la del recuerdo deliberado: no los buscas, aparecen. Por eso este programa te invita a usar objetos, música o fotografías como puertas de entrada a experiencias que un esfuerzo puramente verbal no conseguiría recuperar.</p>',
    3: '<p>La memoria no funciona como una grabación que se reproduce sin cambios: cada vez que recuerdas algo, ese recuerdo puede reconsolidarse incorporando información, interpretaciones o emociones del presente — un proceso que ocurre sin que lo notes.</p>'+
      '<p>Esto no significa que tus recuerdos sean falsos, sino que conviene sostenerlos con cierta humildad: lo que crees recordar con total nitidez puede haberse modificado ligeramente con cada evocación, especialmente en los detalles periféricos más que en el núcleo emocional del acontecimiento.</p>',
    4: '<p>El marco del <strong>"source monitoring"</strong> (seguimiento de la fuente) distingue entre recordar algo que viviste directamente, imaginar una escena, interpretar lo ocurrido a partir de tus creencias, y conocer un hecho porque alguien te lo contó o lo viste en una fotografía.</p>'+
      '<p>Mezclar estas fuentes sin darte cuenta es habitual: una foto que has visto muchas veces puede sentirse como un recuerdo propio, y una interpretación repetida puede sentirse como un hecho verificado. Separarlas conscientemente es parte de reconstruir tu historia con honestidad.</p>'
  },
  mv2: {
    0: '<p>Dan P. McAdams desarrolló el modelo de <strong>identidad narrativa</strong>: no solo somos el conjunto de acontecimientos que hemos vivido, también somos la historia que construimos para darles sentido.</p>'+
      '<p>Dos personas pueden haber vivido un fracaso profesional similar: una puede interpretar que demuestra que no tiene capacidad, y otra puede interpretarlo como la experiencia que le permitió descubrir nuevas habilidades y cambiar de dirección. McAdams distingue tres dimensiones del yo: el yo como actor (personalidad y roles), el yo como agente (objetivos y valores) y el yo como autor (la historia que construyes sobre ti mismo).</p>'+
      '<p style="margin-top:10px;font-size:12px;color:var(--muted);">Referentes: McAdams, The Psychology of Life Stories (2001); McAdams y McLean, Narrative Identity (2013).</p>',
    1: '<p>Cada etapa de tu vida estuvo enmarcada por un entorno que no elegiste del todo: la familia en la que naciste, las normas culturales de tu época y lugar, y el grupo social al que perteneciste moldearon qué experiencias tuviste disponibles y cómo las interpretaste.</p>'+
      '<p>Fivush muestra que el estilo con el que los adultos hablaban contigo sobre el pasado —más o menos elaborado, más o menos abierto— influyó directamente en cómo aprendiste a contar tu propia historia. Reconocer ese entorno te ayuda a distinguir qué parte de tu etapa fue decisión tuya y qué parte fue contexto heredado.</p>',
    2: '<p>Los lugares no son solo el escenario de tus recuerdos: la psicología ambiental muestra que el espacio físico donde vivimos —una casa, un barrio, una ciudad— queda asociado a rutinas, relaciones y estados de ánimo específicos, generando lo que se conoce como <strong>apego al lugar</strong>.</p>'+
      '<p>Por eso recordar dónde vivías en cada etapa suele abrir una cadena de recuerdos secundarios: la distribución de la casa, el trayecto al colegio, el sonido del barrio. Estos detalles espaciales son una vía fiable para recuperar contexto que de otro modo permanecería disperso.</p>',
    3: '<p>McAdams utiliza el concepto de <strong>punto de inflexión (turning point)</strong>: un acontecimiento que el narrador identifica, al mirar atrás, como el momento en que algo cambió de dirección — una mudanza, un cambio de colegio, una pérdida, el inicio de una relación.</p>'+
      '<p>No todas las etapas comienzan con un acontecimiento dramático; muchas transiciones son graduales y solo se vuelven visibles en retrospectiva. Identificar estos puntos de inflexión, grandes o pequeños, es lo que te permite trazar una cronología con sentido en lugar de una lista plana de años.</p>'
  },
  mv3: {
    0: '<p>Robyn Fivush estudia cómo se desarrolla la memoria autobiográfica y cómo las conversaciones sobre el pasado influyen en la construcción de los recuerdos. No reconstruimos nuestra vida únicamente desde la memoria individual: también podemos recuperar contexto a través de las personas que compartieron nuestra historia.</p>'+
      '<p>Las conversaciones familiares elaboradas —las que añaden detalle, contexto y preguntas abiertas, en vez de limitarse a confirmar o negar— ayudan a organizar acontecimientos y construir relatos más completos. Por eso una entrevista con un familiar debe hacerse con preguntas abiertas, sin sugerir respuestas ni dar por hecho lo que la otra persona recuerda.</p>'+
      '<p style="margin-top:10px;font-size:12px;color:var(--muted);">Referentes: Fivush, The Development of Autobiographical Memory (2011).</p>',
    1: '<p>Las fotografías, vídeos, mensajes y documentos antiguos funcionan como <strong>claves externas de recuperación</strong>: no sustituyen tu memoria, pero activan asociaciones que el recuerdo por sí solo no habría generado, porque fijan un instante concreto con detalles que tu mente no conservó.</p>'+
      '<p>Revisarlos sin prisa —deteniéndote en una imagen en lugar de pasar rápido por un álbum completo— incrementa la probabilidad de que emerjan recuerdos secundarios: quién tomó la foto, qué pasó justo antes o después, qué sentiste en ese momento.</p>',
    2: '<p>El estilo de pregunta importa tanto como la pregunta misma. Fivush distingue entre un estilo <strong>elaborativo</strong> (preguntas abiertas que invitan a añadir detalle: "¿qué más recuerdas de ese día?") y un estilo <strong>repetitivo o cerrado</strong> (preguntas de sí/no que limitan la respuesta).</p>'+
      '<p>Al entrevistar a un familiar sobre un recuerdo compartido, evita sugerir la respuesta ("¿no es cierto que...?") y deja espacio para que la otra persona complete el relato con su propia perspectiva, aunque difiera de la tuya — ambas versiones son información válida.</p>',
    3: '<p>No todo recuerdo necesita llegar completo para ser útil. Registrar lo que recuerdas con dudas — "creo que fue en esa casa, pero no estoy seguro del año" — es más honesto, y más valioso para tu mapa de vida, que forzar una versión definitiva que en realidad no tienes.</p>'+
      '<p>Esta práctica también te protege de un riesgo real de la reconstrucción de memoria: cuanto más presionas por completar un hueco, mayor es la probabilidad de rellenar ese hueco con una suposición plausible que termine sintiéndose como un recuerdo real sin serlo.</p>'
  },
  mv4: {
    0: '<p>La investigación distingue tres funciones de la memoria autobiográfica: una función <strong>directiva</strong> (recordamos experiencias para orientar decisiones futuras), una función <strong>identitaria</strong> (nuestros recuerdos ayudan a responder quién soy y qué me importa) y una función <strong>social</strong> (compartir recuerdos construye vínculos).</p>'+
      '<p>Un acontecimiento se vuelve significativo cuando cumple alguna de estas funciones con intensidad: cambió una decisión futura, modificó cómo te ves a ti mismo, o marcó una relación importante. No hace falta que sea extraordinario — muchas experiencias cotidianas cumplen estas funciones sin que lo notemos hasta que las revisamos con atención.</p>',
    1: '<p>La mayoría de las personas no conserva recuerdos verificables antes de los tres o cuatro años — un fenómeno conocido como <strong>amnesia infantil</strong>, relacionado con el desarrollo tardío de las estructuras cerebrales implicadas en la memoria autobiográfica y con la ausencia inicial de lenguaje narrativo.</p>'+
      '<p>Tus primeros recuerdos verificables, aunque fragmentados, suelen marcar el punto de partida simbólico de tu historia personal: no porque antes no ocurriera nada relevante, sino porque es ahí donde tu memoria autobiográfica, tal como la experimentas hoy, comienza a tomar forma.</p>',
    2: '<p>La investigación sobre <strong>recuerdos autodefinitorios</strong> (self-defining memories) muestra que no son los acontecimientos más extraordinarios los que más influyen en tu identidad, sino aquellos cargados de una emoción intensa y conectados repetidamente con preguntas centrales sobre quién eres.</p>'+
      '<p>Tanto los logros como las pérdidas cumplen esta función: ambos te obligan a replantear expectativas, capacidades o vínculos. Por eso vale la pena registrar unos y otros con el mismo nivel de atención, en lugar de dar más peso solo a lo positivo.</p>',
    3: '<p>Las decisiones que cambiaron tu dirección —aceptar un trabajo, terminar una relación, mudarte de ciudad— suelen convertirse en los puntos de inflexión que estructuran tu relato de vida, porque marcan un "antes" y un "después" identificable.</p>'+
      '<p>Revisarlas no es solo un ejercicio de nostalgia: te permite ver qué valores o prioridades estaban guiando tus decisiones en cada momento, y cómo esos criterios han cambiado — o se han mantenido — hasta hoy.</p>',
    4: '<p>Existe una tendencia natural a registrar solo lo extraordinario — el viaje, el logro, la crisis — y a dejar fuera lo cotidiano: una rutina compartida, una conversación en la cocina, un hábito sostenido durante años.</p>'+
      '<p>Sin embargo, buena parte de quién eres se formó en lo repetido, no solo en lo excepcional. Incluir experiencias ordinarias en tu mapa de vida evita que tu historia se reduzca a una colección de titulares y recupere también el tejido cotidiano que realmente la sostuvo.</p>'
  },
  mv5: {
    0: '<p>La función social de la memoria autobiográfica explica por qué compartir recuerdos con otras personas fortalece los vínculos y nos ayuda a comprender que nuestra historia también forma parte de historias compartidas.</p>'+
      '<p>Las personas que te rodearon en cada etapa no solo fueron testigos de tu vida: participaron activamente en moldear cómo la recuerdas y cómo la interpretas. Por eso explorar el papel de cada relación —incluidas las que terminaron o se transformaron— aporta una perspectiva que la memoria individual, por sí sola, no puede ofrecer.</p>',
    1: '<p>Más allá de la familia de origen, la psicología del desarrollo reconoce un <strong>"convoy social"</strong>: el conjunto de personas que te acompañan y cambian a lo largo de la vida — amistades, profesores, mentores, parejas — cada una aportando un tipo distinto de influencia y apoyo.</p>'+
      '<p>Un profesor puede haber ampliado lo que creías posible para ti; una amistad puede haberte mostrado otra forma de vivir; una relación sentimental puede haber puesto a prueba tus creencias sobre el amor o la confianza. Revisar cada tipo de vínculo por separado evita reducir tu historia relacional solo a la familia.</p>',
    2: '<p>No solo las relaciones de apoyo moldean quién eres: los conflictos significativos — una ruptura, un distanciamiento, una traición — también dejan huella, a menudo enseñando límites, necesidades o patrones que de otro modo habrían permanecido invisibles.</p>'+
      '<p>Registrar ambos tipos de relación con el mismo cuidado, sin idealizar a quienes te apoyaron ni demonizar a quienes entraron en conflicto contigo, da una imagen más completa y útil de cómo se construyó tu forma de vincularte.</p>',
    3: '<p>Las relaciones no son estáticas: una amistad cercana en la infancia puede volverse distante en la adultez, y una relación inicialmente difícil puede transformarse en una de las más valiosas con el tiempo.</p>'+
      '<p>Observar esta evolución —en lugar de fijar a cada persona en el papel que tuvo en un solo momento— te permite reconocer que tanto tú como las personas de tu historia han seguido cambiando, y que la relación actual no tiene por qué estar determinada por cómo empezó.</p>'
  },
  mv6: {
    0: '<p>La revisión de Victoria Wardell y Daniela J. Palombo (2024, Nature Reviews Psychology) estudia la estabilidad y la maleabilidad de los recuerdos autobiográficos emocionales. Su conclusión central: un recuerdo intenso no es necesariamente una reproducción exacta de lo que sucedió.</p>'+
      '<p>Los recuerdos emocionales pueden conservar elementos importantes y, al mismo tiempo, cambiar con el paso del tiempo — pueden perder detalles o incorporar información posterior. Por eso, al registrar una experiencia, conviene diferenciar lo que recuerdas personalmente, lo que sabes por documentos o fotografías, lo que otras personas te han contado y lo que interpretas actualmente.</p>'+
      '<p style="margin-top:10px;font-size:12px;color:var(--muted);">Referentes: Wardell y Palombo, Stability and Malleability of Emotional Autobiographical Memories (2024).</p>',
    1: '<p>La investigación sobre memoria emocional describe un <strong>sesgo de desvanecimiento afectivo</strong> (fading affect bias): la intensidad de las emociones desagradables tiende a disminuir más rápido con el tiempo que la de las emociones agradables, lo cual puede hacer que un recuerdo difícil se sienta hoy más manejable de lo que fue en su momento.</p>'+
      '<p>Por eso conviene distinguir explícitamente ambas preguntas: qué sentiste entonces, con la información y la madurez que tenías en ese momento, y qué sientes hoy, revisando esa experiencia con la perspectiva actual. Ambas respuestas son válidas, pero no son la misma.</p>',
    2: '<p>Las emociones primarias —alegría, tristeza, miedo, ira, sorpresa, asco— son reconocibles en prácticamente todas las culturas, mientras que las emociones complejas —culpa, nostalgia, orgullo, vergüenza, gratitud— combinan varias emociones primarias con una evaluación social o moral de la situación.</p>'+
      '<p>Identificar con precisión qué emoción sentiste, y no solo si fue "buena" o "mala", mejora tu capacidad de comprender la experiencia: no es lo mismo tristeza que vergüenza, aunque ambas puedan sentirse como malestar general si no te detienes a distinguirlas.</p>',
    3: '<p>Observar una emoción sin juzgarla significa notar que está presente —"siento tristeza al recordar esto"— sin añadir inmediatamente una valoración sobre si deberías sentirla o no. Juzgar la emoción suele intensificar el malestar en lugar de ayudarte a comprenderlo.</p>'+
      '<p>Al mismo tiempo, esta exploración tiene un límite razonable: si al revisar un recuerdo sientes una activación emocional muy intensa, difícil de regular, o si reaparecen síntomas de un trauma no resuelto, es momento de detener el ejercicio y, si es necesario, buscar acompañamiento profesional.</p>'
  },
  mv7: {
    0: '<p>Sócrates sostenía que "una vida sin examen no merece ser vivida": no basta con actuar según tus creencias, hay que poder explicarlas y ponerlas a prueba. Aplicado a tu historia, esto significa preguntarte no solo qué crees, sino de dónde viene esa creencia y si realmente la elegiste.</p>'+
      '<p>Gran parte de lo que crees sobre ti mismo, los demás y el mundo se formó antes de que pudieras cuestionarlo: lo absorbiste de tu familia, tu entorno cultural y tus primeras experiencias, de la misma forma casi automática con la que aprendiste un idioma.</p>',
    1: '<p>Las creencias no se distribuyen al azar: suelen organizarse en torno a unos pocos dominios centrales — el amor y la confianza, el dinero y la seguridad, el éxito y el mérito, tu propia capacidad y tu valor como persona — y una creencia en un dominio puede contaminar a otro sin que lo notes.</p>'+
      '<p>Por ejemplo, una creencia sobre no merecer amor puede manifestarse también en cómo te relacionas con el dinero o con tus logros profesionales. Mapear tus creencias por dominio ayuda a ver estas conexiones ocultas.</p>',
    2: '<p>El <strong>sesgo de confirmación</strong> es la tendencia, ampliamente documentada en psicología cognitiva, a buscar, interpretar y recordar con más facilidad la información que confirma lo que ya creemos, mientras ignoramos o restamos importancia a la que lo contradice.</p>'+
      '<p>Este sesgo no es un fallo ocasional: es el modo por defecto en que procesamos información sobre nosotros mismos. Por eso una creencia puede sentirse "comprobada por la experiencia" incluso cuando esa experiencia fue, en realidad, seleccionada de forma parcial.</p>',
    3: '<p>Examinar una creencia en serio exige un paso incómodo: buscar activamente las experiencias que la contradicen, no solo repasar las que la confirman. Es el mismo método que usaba Sócrates en sus diálogos — el <strong>elenchus</strong>, o refutación mediante preguntas — para poner a prueba una afirmación hasta encontrar sus límites.</p>'+
      '<p>Si no encuentras ninguna excepción por más que buscas, la creencia puede estar mejor fundamentada de lo que pensabas. Si encuentras varias, probablemente necesite una versión más matizada que la original.</p>'
  },
  mv8: {
    0: '<p>Para Aristóteles, el carácter no es un rasgo con el que naces, sino algo que se construye mediante la repetición: "somos lo que hacemos repetidamente; la excelencia, entonces, no es un acto sino un hábito." Nadie nace valiente, paciente o generoso — nos volvemos así haciendo repetidamente aquello que esas cualidades requieren.</p>'+
      '<p>Esta misma lógica aplica en sentido inverso: los patrones que no te sirven —evitar conflictos, postergar decisiones, dudar de tu capacidad— también se consolidaron mediante repetición, no porque sean parte fija de quién eres.</p>',
    1: '<p>Los patrones no se limitan al comportamiento visible: pueden repetirse en el tipo de pareja que eliges, en cómo reaccionas ante la autoridad, en qué decisiones postergas sistemáticamente o en qué emoción aparece primero ante una dificultad.</p>'+
      '<p>Revisar cada dominio por separado —familiar, social, relacional, en las decisiones, en las emociones— evita que un patrón evidente en un área (por ejemplo, evitar conflictos en el trabajo) oculte el mismo patrón operando, de forma menos visible, en otra (evitar conflictos también en la pareja).</p>',
    2: '<p>La ciencia moderna del hábito describe un circuito de tres partes — una señal, una rutina y una recompensa — que se repite hasta volverse automático. Con el tiempo, estos circuitos consumen cada vez menos esfuerzo consciente, lo cual explica por qué un patrón puede sentirse "parte de ti" aunque sea, en realidad, aprendido.</p>'+
      '<p>Esto es una buena noticia: si un hábito se construyó mediante repetición, también puede modificarse identificando la señal que lo activa y practicando deliberadamente una rutina distinta ante esa misma señal.</p>',
    3: '<p>Observar los patrones de tu historia no es buscar etiquetas fijas ("soy una persona que siempre abandona"), sino identificar qué comportamientos se repiten, en qué circunstancias, y qué excepciones existen.</p>'+
      '<p>Una sola excepción —un momento en que persististe, confiaste o actuaste distinto— es evidencia de que el patrón no te define por completo, y es precisamente ese tipo de excepción el que abre espacio para decidir, de forma consciente, qué patrón quieres fortalecer a partir de ahora.</p>'
  },
  mv9: {
    0: '<p>Epicteto enseñaba a distinguir entre lo que depende de nosotros —nuestros juicios, decisiones y respuestas presentes— y lo que no depende de nosotros —lo que otros hicieron, las circunstancias en las que naciste, lo que ya ocurrió—. Esta distinción no significa que debas responsabilizarte de las injusticias que sufriste, sino reconocer con claridad dónde tienes margen de acción hoy.</p>'+
      '<p style="margin-top:10px;font-size:12px;color:var(--muted);">Referentes: Epicteto, Manual.</p>',
    1: '<p>Marco Aurelio, en sus Meditaciones, practicaba observar los acontecimientos "desde arriba" —con la distancia que da el tiempo y la perspectiva de toda una vida— para reducir la intensidad con la que un episodio concreto parecía dominarlo todo.</p>'+
      '<p>Con los años, sueles acceder a información que no tenías en el momento de un acontecimiento: cómo terminó una situación, qué aprendiste después, qué capacidad desarrollaste a partir de ella. Revisar un recuerdo con esta distancia no cambia lo que pasó, pero sí puede cambiar qué significado le das.</p>',
    2: '<p>Aceptar un acontecimiento no es lo mismo que justificarlo: puedes reconocer plenamente que algo ocurrió e incluso que te dañó, sin por ello estar de acuerdo con que estuvo bien o que debía pasar. La aceptación estoica se refiere a dejar de luchar contra la realidad de lo ya ocurrido, no a aprobarlo moralmente.</p>'+
      '<p>De la misma manera, asumir responsabilidad sobre tu vida actual —tus decisiones, tus patrones, tu forma de responder— es distinto de sentirte culpable por lo que otros te hicieron. La responsabilidad mira hacia adelante; la culpa, mal dirigida, te mantiene atrapado en el pasado.</p>',
    3: '<p>La filosofía budista aporta la noción de <strong>impermanencia</strong>: la identidad no es algo completamente fijo e inmutable, sino un proceso en constante cambio. Haber fracasado no significa ser un fracasado; haber sufrido una pérdida no significa que tu vida esté definida por esa pérdida.</p>'+
      '<p>Reconocer la impermanencia no resta importancia a lo vivido — te permite sostener tu historia sin convertir cada acontecimiento difícil en una sentencia permanente sobre quién eres o quién puedes llegar a ser.</p>'+
      '<p style="margin-top:10px;font-size:12px;color:var(--muted);">Referentes: filosofía budista sobre la impermanencia.</p>'
  },
  mv10: {
    0: '<p>Robert Butler describió la <strong>revisión de vida (life review)</strong> como un proceso natural en el que recordamos y reorganizamos nuestra experiencia para darle coherencia e integridad, no como un ejercicio exclusivo de la vejez, sino como algo que puedes practicar conscientemente en cualquier etapa.</p>'+
      '<p>Erik Erikson situó esta tarea en la última etapa de su modelo del desarrollo: integridad del yo frente a desesperación. Lograrla no significa que todo en tu historia haya sido positivo, sino que puedes mirarla en conjunto y reconocerla como tuya, con sus logros y sus límites, en lugar de rechazarla o negarla.</p>',
    1: '<p>Algunos valores que guiaron tus primeras etapas de vida probablemente se han mantenido estables, mientras que otros han cambiado a medida que acumulaste experiencia, cambiaste de entorno o atravesaste acontecimientos que pusieron a prueba tus prioridades anteriores.</p>'+
      '<p>Distinguir cuáles son cuáles es valioso: los valores que se mantuvieron a pesar de las dificultades suelen señalar algo central en quién eres; los que cambiaron muestran en qué dirección ha evolucionado realmente tu forma de entender lo que importa.</p>',
    2: '<p>Viktor Frankl distingue tres vías para encontrar sentido: lo que creamos o aportamos al mundo, lo que experimentamos y recibimos de la vida, y la actitud que adoptamos ante circunstancias que no podemos cambiar. No es necesario encontrar una lección positiva en cada sufrimiento — el significado no debe imponerse a quien ha vivido una experiencia dolorosa.</p>'+
      '<p>Revisar tu historia desde estas tres vías —en lugar de solo desde los logros— suele revelar fuentes de sentido que habías pasado por alto, especialmente en lo que has experimentado y recibido, y en cómo respondiste ante lo que no pudiste controlar.</p>'+
      '<p style="margin-top:10px;font-size:12px;color:var(--muted);">Referentes: Viktor Frankl, Logoterapia.</p>',
    3: '<p>Michael White, desde la terapia narrativa, propone la <strong>reautoría</strong>: buscar acontecimientos que contradicen la historia dominante que te cuentas sobre ti mismo. Alguien que se define como alguien que siempre abandona puede descubrir momentos en los que perseveró, sostuvo compromisos o superó dificultades — y esos momentos también forman parte legítima de su historia.</p>'+
      '<p>Escribir tu "siguiente capítulo" no es inventar una historia nueva que ignore la anterior, sino ampliar la narrativa que ya tienes, incorporando estos resultados excepcionales que la versión dominante había dejado fuera.</p>'+
      '<p style="margin-top:10px;font-size:12px;color:var(--muted);">Referentes: Michael White, prácticas de externalización y reautoría narrativa.</p>'
  }
};
function mapaVidaProgramDescripcionHTML(){
  var html = '<div class="card">'+
    '<p style="font-family:var(--font-display);font-style:italic;font-size:14.5px;line-height:1.55;margin:0 0 16px;">"Tu pasado explica parte de quién eres, pero no determina todo lo que puedes llegar a ser. Comprender tu historia te permite dejar de vivirla inconscientemente y empezar a construir tu futuro con mayor libertad."</p>'+
    '<div class="row wrap" style="gap:10px;">'+
      stat(MAPA_VIDA_PROGRAM_LESSONS_FLAT.length+" lecciones","Formato")+stat("15 min","Tiempo por lección")+stat(MAPA_VIDA_PROGRAM_MODULES.length+" módulos","Estructura")+stat("Mi mapa de vida integrado","Resultado")+
    '</div>'+
  '</div>';
  html += '<div class="card"><h2>Introducción al programa</h2>'+
    '<p class="sub" style="margin:0 0 10px;">A lo largo de nuestra vida vivimos situaciones que transforman nuestra manera de pensar, sentir, actuar y relacionarnos con los demás. Algunas parecen insignificantes en su momento, mientras que otras dejan una huella profunda que cambia nuestra forma de entender el mundo.</p>'+
    '<p class="sub" style="margin:0 0 10px;">Este programa integra tres procesos que normalmente se trabajan por separado: reconstruir tu historia (recuperar y organizar los recuerdos que forman parte de tu vida), comprenderla (identificar cómo tus experiencias han influido en tu identidad, tus emociones, tus creencias y tus decisiones) y transformar tu relación con ella (reconocer lo aprendido, cuestionar las interpretaciones que ya no te sirven y decidir conscientemente cómo quieres vivir a partir de ahora).</p>'+
    '<p class="sub" style="margin:0;">No se trata de juzgar tu pasado, sino de comprenderlo, reconocer tu evolución y descubrir todo lo que has aprendido en el camino.</p>'+
  '</div>';
  html += '<div class="card"><h2>La filosofía que integra el programa</h2><div class="stack">'+
    MAPA_VIDA_PROGRAM_PHILOSOPHY.map(function(p){
      return '<div style="padding:8px 0;border-bottom:1px solid var(--border);"><strong style="font-size:13.5px;">'+esc(p.name)+':</strong> <span class="sub">'+esc(p.desc)+'</span></div>';
    }).join('')+
  '</div></div>';
  html += '<div class="card"><h2>La metodología de The Value</h2><div class="stack">'+
    MAPA_VIDA_PROGRAM_METHOD.map(function(m,i){
      return '<div class="row" style="gap:10px;align-items:flex-start;padding:6px 0;"><span class="status-chip trabajando" style="flex:none;">'+(i+1)+'</span><div><strong style="font-size:13px;">'+esc(m.title)+'</strong><div class="sub" style="margin:2px 0 0;">'+esc(m.desc)+'</div></div></div>';
    }).join('')+
  '</div></div>';
  html += '<div class="card"><h2>Qué vas a desarrollar</h2><p class="sub" style="margin:0 0 10px;">Al terminar el programa podrás decir:</p><ul style="margin:0;padding-left:18px;">'+
    ["Sé de dónde proceden muchas de mis experiencias.","Reconozco los acontecimientos que han marcado mi vida.","Comprendo mejor algunas de mis creencias.","Identifico comportamientos que quiero mantener y otros que quiero cambiar.","Reconozco mis capacidades y aprendizajes.","Puedo aceptar aspectos de mi historia sin definir mi identidad exclusivamente por ellos.","Tengo más claridad sobre cómo quiero continuar mi vida."]
      .map(function(t){ return '<li style="font-size:13.5px;line-height:1.7;">'+esc(t)+'</li>'; }).join('')+
  '</ul></div>';
  html += '<div class="card"><h2>Los '+MAPA_VIDA_PROGRAM_MODULES.length+' módulos del programa</h2><div class="stack">'+
    MAPA_VIDA_PROGRAM_MODULES.map(function(m,i){
      return '<div class="row" style="gap:10px;align-items:flex-start;padding:6px 0;"><span class="status-chip trabajando" style="flex:none;">'+(i+1)+'</span><div><strong style="font-size:13px;">'+esc(m.title)+'</strong><div class="sub" style="margin:2px 0 0;">'+esc(m.objetivo)+'</div></div></div>';
    }).join('')+
  '</div></div>';
  return html;
}

/* ---- Registro de los 3 programas genéricos + wrappers que mantienen los nombres de función
   que ya usa el router de ICP (renderPrincipios/renderValores/renderCreenciasICP) ---- */
var LESSON_PROGRAMS = {
  principios: {
    key:"principios", title:"Nivel de conciencia", headImage:null,
    modules: PRINCIPIOS_PROGRAM_MODULES, lessonsFlat: PRINCIPIOS_PROGRAM_LESSONS_FLAT,
    progressKey:"principiosLessonProgress", progressLoadedKey:"principiosLessonProgressLoaded",
    activeLessonKey:"principiosLeccionActiva", modulesOpenKey:"principiosModulosAbiertos", subtabKey:"principiosSubtab",
    collection:"principiosLessonProgress",
    descripcionHTML: principiosDescripcionContentHTML, recursosHTML: principiosRecursosContentHTML,
    recursosLoaded: principiosRecursosLoaded, wireRecursos: wirePrincipiosRecursos,
    redesigned:true, conceptoActivoKey:"principiosConceptoActivo"
  },
  valores: {
    key:"valores", title:"Valores", headImage:"dev/Assets/Valores.jpg",
    modules: VALORES_PROGRAM_MODULES, lessonsFlat: VALORES_PROGRAM_LESSONS_FLAT,
    progressKey:"valoresLessonProgress", progressLoadedKey:"valoresLessonProgressLoaded",
    activeLessonKey:"valoresLeccionActiva", modulesOpenKey:"valoresModulosAbiertos", subtabKey:"valoresSubtab",
    collection:"valoresLessonProgress",
    descripcionHTML: valoresDescripcionContentHTML,
    redesigned:true, conceptoActivoKey:"valoresConceptoActivo", conceptNotes: VALORES_CONCEPT_NOTES,
    recursosIsRedirect:true, recursosRedirectText:"Tu evaluación de valores vive en Tareas diarias → Valores, junto al resto de tu práctica diaria.",
    /* David (2026-11-22): mismo menú y diseño que ICP › Perdón. */
    tabs:[{id:"inicio",label:"Inicio"},{id:"actividades",label:"Meditaciones"},{id:"descripcion",label:"Descripción"},{id:"lecciones",label:"Lecciones"},{id:"evaluacion",label:"Evaluación"},{id:"biblioteca",label:"Biblioteca"}],
    inicioHTML:function(){ return icpValInicioHTML(); },
    actividadesHTML:function(){
      if(!VALORES_MEDITACIONES.some(function(g){ return g.id===state.creenciasActividadSel; })) state.creenciasActividadSel = VALORES_MEDITACIONES[0].id;
      return '<div class="icp-val-wrap">'+valoresActividadesHTML()+'</div>';
    },
    actividadesLoaded:function(){ return !!state.icpMeditationCountsLoaded; },
    wireActividades:function(){ wireCreenciasActividades(function(){ renderLessonProgram(LESSON_PROGRAMS.valores); }); },
    evaluacionHTML:function(){ return icpValEvaluacionHTML(); },
    bibliotecaHTML:function(){ return '<div class="icp-val-wrap val-page fz-page vd-page is-fichas">'+vdFichasHTML()+'</div>'; },
    wireBiblioteca:function(){ var r = document.querySelector('.icp-val-wrap.vd-page'); if(r) wireVdDefs(r); },
    diarioRedirect: {
      label:"Mis valores",
      tooltip:"A medida que vayas aprendiendo, vuelve a evaluar tus valores en Tareas diarias.",
      go:function(){
        state.activeTab="diario"; state.diarioSubtab="valores";
        state.diarioModuleViewBySubtab["diarioSubtab:valores"] = "actividad";
        state.valoresSubtab = "descripcion";
        renderAll();
      }
    }
  },
  creencias: {
    key:"creencias", title:"Creencias", headImage:"dev/Assets/Creencias.webp",
    modules: CREENCIAS_PROGRAM_MODULES, lessonsFlat: CREENCIAS_PROGRAM_LESSONS_FLAT,
    progressKey:"creenciasLessonProgress", progressLoadedKey:"creenciasLessonProgressLoaded",
    activeLessonKey:"creenciasLeccionActiva", modulesOpenKey:"creenciasModulosAbiertos", subtabKey:"creenciasSubtab",
    collection:"creenciasLessonProgress",
    descripcionHTML: creenciasDescripcionContentHTML, recursosHTML: creenciasRecursosContentHTML,
    recursosLoaded: creenciasRecursosLoaded, wireRecursos: wireCreenciasRecursos,
    actividadesHTML: function(){ return creenciasActividadesHTML(); }, wireActividades: function(){ wireCreenciasActividades(); },
    actividadesLoaded: function(){ return !!state.icpMeditationCountsLoaded; }, actividadesImg:"dev/Assets/CreenciasActividad.webp",
    redesigned:true, conceptoActivoKey:"creenciasConceptoActivo", conceptNotes: CREENCIAS_CONCEPT_NOTES,
    recursosIsRedirect:true, recursosRedirectText:"La transformación de tus creencias vive en Tareas diarias → Mis creencias, junto al resto de tu práctica diaria.",
    diarioRedirect: {
      label:"Mis creencias",
      tooltip:"A medida que vayas aprendiendo, ve llenando tus creencias en Tareas diarias.",
      go:function(){
        state.activeTab="diario"; state.diarioSubtab="creencias";
        state.diarioModuleViewBySubtab["diarioSubtab:creencias"] = "recursos";
        state.creenciasSubtab = "descripcion";
        renderAll();
      }
    }
  },
  gratitudIcp: {
    key:"gratitudIcp", title:"Gratitud", headImage:"dev/Assets/Gratitud.jpg",
    modules: GRATITUD_ICP_PROGRAM_MODULES, lessonsFlat: GRATITUD_ICP_PROGRAM_LESSONS_FLAT,
    progressKey:"gratitudIcpLessonProgress", progressLoadedKey:"gratitudIcpLessonProgressLoaded",
    activeLessonKey:"gratitudIcpLeccionActiva", modulesOpenKey:"gratitudIcpModulosAbiertos", subtabKey:"gratitudIcpSubtab",
    collection:"gratitudIcpLessonProgress",
    descripcionHTML: gratitudIcpDescripcionContentHTML, recursosHTML: gratitudIcpRecursosContentHTML,
    recursosLoaded: function(){ return true; }, wireRecursos: wireGratitudIcpRecursos,
    redesigned:true, conceptoActivoKey:"gratitudIcpConceptoActivo", conceptNotes: GRATITUD_CONCEPT_NOTES
  },
  abundanciaIcp: {
    key:"abundanciaIcp", title:"Abundancia", headImage:"dev/Assets/Abundancia.jpg",
    modules: ABUNDANCIA_ICP_PROGRAM_MODULES, lessonsFlat: ABUNDANCIA_ICP_PROGRAM_LESSONS_FLAT,
    progressKey:"abundanciaIcpLessonProgress", progressLoadedKey:"abundanciaIcpLessonProgressLoaded",
    activeLessonKey:"abundanciaIcpLeccionActiva", modulesOpenKey:"abundanciaIcpModulosAbiertos", subtabKey:"abundanciaIcpSubtab",
    collection:"abundanciaIcpLessonProgress",
    descripcionHTML: abundanciaIcpDescripcionContentHTML, recursosHTML: abundanciaIcpRecursosContentHTML,
    recursosLoaded: function(){ return true; }, wireRecursos: wireAbundanciaIcpRecursos,
    redesigned:true, conceptoActivoKey:"abundanciaIcpConceptoActivo", conceptNotes: ABUNDANCIA_CONCEPT_NOTES
  },
  emocionesIcp: {
    key:"emocionesIcp", title:"Emociones", headImage:"dev/Assets/Emociones.webp",
    modules: EMOCIONES_ICP_PROGRAM_MODULES, lessonsFlat: EMOCIONES_ICP_PROGRAM_LESSONS_FLAT,
    progressKey:"emocionesIcpLessonProgress", progressLoadedKey:"emocionesIcpLessonProgressLoaded",
    activeLessonKey:"emocionesIcpLeccionActiva", modulesOpenKey:"emocionesIcpModulosAbiertos", subtabKey:"emocionesIcpSubtab",
    collection:"emocionesIcpLessonProgress",
    descripcionHTML: emocionesIcpDescripcionContentHTML, recursosHTML: emocionesIcpRecursosContentHTML,
    recursosLoaded: function(){ return true; }, wireRecursos: wireEmocionesIcpRecursos,
    redesigned:true, conceptoActivoKey:"emocionesIcpConceptoActivo", conceptNotes: EMOCIONES_CONCEPT_NOTES,
    /* David (2026-11-22): mismo menú y diseño que ICP › Perdón; Actividades con las 4 meditaciones de Tareas diarias › Emociones. */
    tabs:[{id:"inicio",label:"Inicio"},{id:"actividades",label:"Meditaciones"},{id:"descripcion",label:"Descripción"},{id:"lecciones",label:"Lecciones"},{id:"evaluacion",label:"Evaluación"},{id:"biblioteca",label:"Biblioteca"}],
    inicioHTML:function(){ return icpEmoInicioHTML(); },
    actividadesHTML:function(){
      if(!EMOCIONES_MEDITACIONES.some(function(g){ return g.id===state.creenciasActividadSel; })) state.creenciasActividadSel = EMOCIONES_MEDITACIONES[0].id;
      return '<div class="icp-val-wrap">'+medActividadesHTML(EMOCIONES_MEDITACIONES, EMOCIONES_MEDITACION_VIDEO)+'</div>';
    },
    actividadesLoaded:function(){ return !!state.icpMeditationCountsLoaded; },
    wireActividades:function(){ wireCreenciasActividades(function(){ renderLessonProgram(LESSON_PROGRAMS.emocionesIcp); }); },
    evaluacionHTML:function(){ return '<div class="icp-val-wrap"><section class="card"><h3>Tu práctica de emociones</h3><p class="sub">Lo que aprendes en las lecciones se practica en Tareas diarias › Emociones: el test, tu registro de recuerdos y tus tareas diarias. Elige por dónde seguir.</p></section>'+emocionesIcpRecursosContentHTML()+'</div>'; },
    wireEvaluacion: wireEmocionesIcpRecursos
  },
  visualizacionIcp: {
    key:"visualizacionIcp", title:"Visualización", headImage:null,
    modules: VISUALIZACION_ICP_PROGRAM_MODULES, lessonsFlat: VISUALIZACION_ICP_PROGRAM_LESSONS_FLAT,
    progressKey:"visualizacionIcpLessonProgress", progressLoadedKey:"visualizacionIcpLessonProgressLoaded",
    activeLessonKey:"visualizacionIcpLeccionActiva", modulesOpenKey:"visualizacionIcpModulosAbiertos", subtabKey:"visualizacionIcpSubtab",
    collection:"visualizacionIcpLessonProgress",
    descripcionHTML: visualizacionIcpDescripcionContentHTML, recursosHTML: visualizacionIcpRecursosContentHTML,
    recursosLoaded: function(){ return true; }, wireRecursos: wireVisualizacionIcpRecursos,
    redesigned:true, conceptoActivoKey:"visualizacionIcpConceptoActivo", conceptNotes: VISUALIZACION_CONCEPT_NOTES
  },
  perdonIcp: {
    key:"perdonIcp", title:"Perdón", headImage:"dev/Assets/PerdonIcp.webp",
    modules: PERDON_ICP_PROGRAM_MODULES, lessonsFlat: PERDON_ICP_PROGRAM_LESSONS_FLAT,
    progressKey:"perdonIcpLessonProgress", progressLoadedKey:"perdonIcpLessonProgressLoaded",
    activeLessonKey:"perdonIcpLeccionActiva", modulesOpenKey:"perdonIcpModulosAbiertos", subtabKey:"perdonIcpSubtab",
    collection:"perdonIcpLessonProgress",
    descripcionHTML: perdonIcpDescripcionContentHTML, recursosHTML: perdonIcpRecursosContentHTML,
    recursosLoaded: function(){ return true; }, wireRecursos: wirePerdonIcpRecursos,
    redesigned:true, conceptoActivoKey:"perdonIcpConceptoActivo", conceptNotes: PERDON_CONCEPT_NOTES,
    recursosIsRedirect:true, recursosRedirectText:"El registro de tu proceso de perdón vive en Tareas diarias → Mi perdón, junto al resto de tu práctica diaria.",
    diarioRedirect: {
      label:"Mi perdón",
      tooltip:"A medida que vayas avanzando, ve registrando tu proceso de perdón en Tareas diarias.",
      go:function(){
        state.activeTab="diario"; state.diarioSubtab="perdon";
        state.diarioModuleViewBySubtab["diarioSubtab:perdon"] = "registro";
        state.perdonIcpSubtab = "descripcion";
        renderAll();
      }
    }
  },
  mapaVida: {
    key:"mapaVida", title:"Mapa de tu vida", headImage:"dev/Assets/MapaVida.webp",
    modules: MAPA_VIDA_PROGRAM_MODULES, lessonsFlat: MAPA_VIDA_PROGRAM_LESSONS_FLAT,
    progressKey:"mapaVidaLessonProgress", progressLoadedKey:"mapaVidaLessonProgressLoaded",
    activeLessonKey:"mapaVidaLeccionActiva", modulesOpenKey:"mapaVidaModulosAbiertos", subtabKey:"mapaVidaIcpSubtab",
    collection:"mapaVidaLessonProgress",
    descripcionHTML: mapaVidaProgramDescripcionHTML,
    recursosLoaded: function(){ return true; }, wireRecursos: function(){},
    redesigned:true, conceptoActivoKey:"mapaVidaConceptoActivo", conceptNotes: MAPA_VIDA_CONCEPT_NOTES,
    recursosIsRedirect:true, recursosRedirectText:"La práctica de tu mapa de vida (Registrar, Línea de vida, Aprendizajes, Recuerdos, Consolidado) vive en Tareas diarias → Mapa de tu vida, junto al resto de tu práctica diaria.",
    diarioRedirect: {
      label:"Mi mapa de vida",
      tooltip:"A medida que vayas avanzando, ve registrando tus experiencias en Tareas diarias.",
      go:function(){
        state.activeTab="diario"; state.diarioSubtab="mapaVida";
        state.mapaVidaSubtab = "registrar";
        state.mapaVidaIcpSubtab = "descripcion";
        renderAll();
      }
    }
  }
};
/* Programas v2: Nivel de conciencia, Creencias, Gratitud, Abundancia, Visualización (Manifestación
   consciente) y Emociones (Inteligencia emocional) se generan desde los documentos de noviembre 2026. */
tvProgAttach(LESSON_PROGRAMS.principios, "conciencia");
tvProgAttach(LESSON_PROGRAMS.creencias, "creencias");
tvProgAttach(LESSON_PROGRAMS.gratitudIcp, "gratitud");
tvProgAttach(LESSON_PROGRAMS.abundanciaIcp, "abundancia");
tvProgAttach(LESSON_PROGRAMS.visualizacionIcp, "manifestacion");
tvProgAttach(LESSON_PROGRAMS.emocionesIcp, "emociones");
/* ICP › Mentalidad (David, 2026-11-22): Propósito, Nivel de conciencia, Gratitud, Abundancia y Visualización
   con el mismo menú y diseño que ICP › Perdón y Emociones: iconos (Inicio, Actividades, Descripción),
   Lecciones, Evaluación y Biblioteca. Actividades lleva 4 meditaciones de referencia («Prueba 1…4")
   hasta que lleguen las definitivas. */
var ICP_MENT_TABS = [{id:"inicio",label:"Inicio"},{id:"actividades",label:"Meditaciones"},{id:"descripcion",label:"Descripción"},{id:"lecciones",label:"Lecciones"},{id:"evaluacion",label:"Evaluación"},{id:"biblioteca",label:"Biblioteca"}];
var ICP_PRUEBA_MEDS = {};
function icpPruebaMeds(prefix){
  if(ICP_PRUEBA_MEDS[prefix]) return ICP_PRUEBA_MEDS[prefix];
  return (ICP_PRUEBA_MEDS[prefix] = [1,2,3,4].map(function(i){
    return {id:prefix+"_p"+i, num:i, title:"Prueba "+i, phase:"Prueba", minutes:10,
      subtitle:"Meditación de referencia", para:"ver cómo quedará esta sección mientras preparamos la meditación definitiva.",
      prepara:"un lugar tranquilo y unos minutos sin interrupciones.",
      escribe:["Qué notaste durante la práctica.","Qué te llevas para hoy."], cierre:"",
      guion:[{t:"Llegar",s:60,txt:"Siéntate cómodo, con los pies en el suelo, y respira despacio tres veces."},
        {t:"Práctica",s:480,txt:"Texto de prueba. Aquí irá el guion de la meditación definitiva."},
        {t:"Volver",s:60,txt:"Respira hondo dos veces, mueve las manos y abre los ojos."}]};
  }));
}
/* Inicio con tarjetas limpias (igual que ICP › Perdón). o: {lessons, done(l), partes(l), lessonGo(l), subAttr, M, img, bgs, evalCard, desc} */
function icpMentInicioHTML(o){
  var L = o.lessons, total = L.length, hechas = L.filter(o.done).length;
  var la = L.find(function(l){ return !o.done(l); }) || null, idx = la ? L.indexOf(la)+1 : total;
  var M = o.M, cnt = M.reduce(function(a,g){ return a+((state.icpMeditationCounts[g.id]||{}).count||0); }, 0);
  var nx = M.find(function(g){ return !((state.icpMeditationCounts[g.id]||{}).count); }) || M[0];
  var I = o.img, bgs = o.bgs || ["#D3C5F1","#C4B0EE","#B79CEA","#8E6AD6","#6A47B8"], sub = function(id){ return o.subAttr+'="'+id+'"'; };
  var ec = o.evalCard;
  var cards = [
    {go:la ? o.lessonGo(la) : sub("lecciones"), title:"Lecciones", cover:la ? ("Lección "+idx) : "Completado", img:I, pos:"55% 40%", bg:bgs[0],
      meta:hechas+" de "+total+" lecciones completadas", pct:total ? Math.round(hechas*100/total) : 0, k:la ? ("Lección "+idx) : "Programa completado", t:la ? la.title : "Repasa cuando quieras",
      s:la ? ("Esta lección: "+o.partes(la)+" de "+la.tareas.length+" partes") : (total+" lecciones"), foot:la ? ("Tu programa actualmente está en la Lección "+idx) : ("Has terminado las "+total+" lecciones")},
    {go:sub("actividades"), title:"Meditaciones", cover:M.length+" meditaciones", img:I, pos:"50% 45%", bg:bgs[1],
      meta:"Meditaciones guiadas", pct:null, k:"Meditación", t:nx.title, s:nx.minutes+" min",
      foot:cnt ? ("Has hecho "+cnt+(cnt===1?" sesión":" sesiones")) : "Aún no has hecho ninguna sesión"},
    {go:sub("descripcion"), title:"Descripción", cover:"Cómo funciona", img:I, pos:"25% 55%", bg:bgs[2],
      meta:"Qué es el programa", pct:null, k:"Empieza aquí", t:"Qué es y cómo usarlo", s:"5 min de lectura", foot:o.desc || (total+" lecciones · "+M.length+" meditaciones")},
    {go:sub("evaluacion"), title:"Evaluación", cover:ec.cover, img:I, pos:"75% 60%", bg:bgs[3],
      meta:ec.meta, pct:null, k:ec.k, t:ec.t, s:ec.s, foot:ec.foot},
    {go:sub("biblioteca"), title:"Biblioteca", cover:"Biblioteca", img:I, pos:"85% 35%", bg:bgs[4],
      meta:"Material de consulta", pct:null, k:"Consulta", t:o.bibT || "Fundamentos del programa", s:o.bibS || "Material de apoyo", foot:"Vuelve a ella cuando la necesites"}
  ];
  return '<div class="icp-val-wrap"><div class="icp-dcc-grid">'+dccNavCardsHTML(cards, function(c){ return c.go; })+'</div>'+
    '<section class="card icp-val-kpis"><div class="val-kpis fz-kpis"><div><b>'+hechas+'/'+total+'</b><span>lecciones</span></div><div><b>'+cnt+'</b><span>meditaciones</span></div><div><b>'+M.length+'</b><span>meditaciones guiadas</span></div></div></section></div>';
}
function icpMentActividadesHTML(M){
  if(!M.some(function(g){ return g.id===state.creenciasActividadSel; })) state.creenciasActividadSel = M[0].id;
  return '<div class="icp-val-wrap">'+medActividadesHTML(M, {})+'</div>';
}
/* o: {prefix, img, practica:{h,p}, evalCard, recHTML, recWire, evalLoaded, noWrapIntro} */
function icpMentSetup(cfg, o){
  var M = icpPruebaMeds(o.prefix);
  if(o.headImage && !cfg.headImage) cfg.headImage = o.headImage;
  cfg.tabs = ICP_MENT_TABS;
  cfg.inicioHTML = function(){
    var nb = cfg.programa && cfg.programa.biblioteca ? cfg.programa.biblioteca.length : 0;
    return icpMentInicioHTML({lessons:cfg.lessonsFlat,
      done:function(l){ var d = lpTasksDoneFor(cfg, l.id, l.tareas.length); return l.tareas.length>0 && d.every(Boolean); },
      partes:function(l){ return lpTasksDoneFor(cfg, l.id, l.tareas.length).filter(Boolean).length; },
      lessonGo:function(l){ return 'data-lp-lesson="'+l.id+'"'; }, subAttr:"data-lp-sub", M:M, img:o.img, evalCard:o.evalCard,
      bibS: nb ? (nb+" secciones") : "Material de apoyo"});
  };
  cfg.actividadesHTML = function(){ return icpMentActividadesHTML(M); };
  cfg.actividadesLoaded = function(){ return !!state.icpMeditationCountsLoaded; };
  cfg.wireActividades = function(){ wireCreenciasActividades(function(){ renderLessonProgram(cfg); }); };
  cfg.evaluacionHTML = function(){
    return '<div class="icp-val-wrap">'+(o.practica ? '<section class="card"><h3>'+esc(o.practica.h)+'</h3><p class="sub">'+esc(o.practica.p)+'</p></section>' : '')+o.recHTML()+'</div>';
  };
  cfg.wireEvaluacion = o.recWire;
  if(o.evalLoaded) cfg.evaluacionLoaded = o.evalLoaded;
}
icpMentSetup(LESSON_PROGRAMS.principios, {prefix:"nc", img:"dev/Assets/NivelConciencia.webp", headImage:"dev/Assets/NivelConciencia.webp",
  practica:{h:"Tu nivel de conciencia", p:"Puntúa del 1 al 10 cómo vives hoy cada principio. Repite la evaluación cuando quieras para ver cómo cambias."},
  evalCard:{cover:"Tu evaluación", meta:"Los principios del 1 al 10", k:"Evalúate", t:"Tu nivel de conciencia", s:"Unos 10 minutos", foot:"Repítela cuando quieras"},
  recHTML:principiosRecursosContentHTML, recWire:wirePrincipiosRecursos, evalLoaded:principiosRecursosLoaded});
icpMentSetup(LESSON_PROGRAMS.gratitudIcp, {prefix:"grt", img:"dev/Assets/Gratitud.jpg",
  practica:{h:"Tu práctica de gratitud", p:"Lo que aprendes en las lecciones se practica en Tareas diarias. Elige por dónde seguir."},
  evalCard:{cover:"Tu práctica", meta:"En Tareas diarias", k:"Practica", t:"Lleva la gratitud a tu día", s:"Lo aprendido, en tu día a día", foot:"Se guarda en Tareas diarias"},
  recHTML:gratitudIcpRecursosContentHTML, recWire:wireGratitudIcpRecursos});
icpMentSetup(LESSON_PROGRAMS.abundanciaIcp, {prefix:"abn", img:"dev/Assets/Abundancia.jpg",
  practica:{h:"Tu práctica de abundancia", p:"Lo que aprendes en las lecciones se practica en Tareas diarias. Elige por dónde seguir."},
  evalCard:{cover:"Tu práctica", meta:"En Tareas diarias", k:"Practica", t:"Lleva la abundancia a tu día", s:"Lo aprendido, en tu día a día", foot:"Se guarda en Tareas diarias"},
  recHTML:abundanciaIcpRecursosContentHTML, recWire:wireAbundanciaIcpRecursos});
icpMentSetup(LESSON_PROGRAMS.visualizacionIcp, {prefix:"vzi", img:"dev/Assets/Visualizacion.jpg", headImage:"dev/Assets/Visualizacion.jpg",
  practica:{h:"Tu práctica de visualización", p:"Lo que aprendes en las lecciones se practica en Tareas diarias. Elige por dónde seguir."},
  evalCard:{cover:"Tu práctica", meta:"En Tareas diarias", k:"Practica", t:"Visualiza cada día", s:"Lo aprendido, en tu día a día", foot:"Se guarda en Tareas diarias"},
  recHTML:visualizacionIcpRecursosContentHTML, recWire:wireVisualizacionIcpRecursos});
function renderPrincipios(){ renderLessonProgram(LESSON_PROGRAMS.principios); }
function renderValores(){ IVL.page(); } /* ICP › Valores usa el programa «Vivir mis valores» v1.0 (IVL) */
/* ICP › Valores › Inicio: tarjetas limpias, igual que ICP › Perdón y Creencias (icpProgInicioHTML). */
/* ICP › Emociones › Inicio: tarjetas limpias, igual que ICP › Perdón y Valores. */
function icpEmoInicioHTML(){
  var cfg = LESSON_PROGRAMS.emocionesIcp, L = cfg.lessonsFlat, total = L.length;
  function done(l){ var d = lpTasksDoneFor(cfg, l.id, l.tareas.length); return l.tareas.length>0 && d.every(Boolean); }
  var hechas = L.filter(done).length, la = L.find(function(l){ return !done(l); }) || null, idx = la ? L.indexOf(la)+1 : total;
  var partes = la ? lpTasksDoneFor(cfg, la.id, la.tareas.length).filter(Boolean).length : 0;
  var M = EMOCIONES_MEDITACIONES, cnt = M.reduce(function(a,g){ return a+((state.icpMeditationCounts[g.id]||{}).count||0); }, 0);
  var nx = M.find(function(g){ return !((state.icpMeditationCounts[g.id]||{}).count); }) || M[0];
  var nb = cfg.programa && cfg.programa.biblioteca ? cfg.programa.biblioteca.length : 0;
  var I = "dev/Assets/Emociones.webp", bgs = ["#D3C5F1","#C4B0EE","#B79CEA","#8E6AD6","#6A47B8"];
  var cards = [
    {go:la ? 'data-lp-lesson="'+la.id+'"' : 'data-lp-sub="lecciones"', title:"Lecciones", cover:la ? ("Lección "+idx) : "Completado", img:I, pos:"55% 40%", bg:bgs[0],
      meta:hechas+" de "+total+" lecciones completadas", pct:Math.round(hechas*100/total), k:la ? ("Lección "+idx) : "Programa completado", t:la ? la.title : "Repasa cuando quieras",
      s:la ? ("Esta lección: "+partes+" de "+la.tareas.length+" partes") : (total+" lecciones"), foot:la ? ("Tu programa actualmente está en la Lección "+idx) : ("Has terminado las "+total+" lecciones")},
    {go:'data-lp-sub="actividades"', title:"Meditaciones", cover:M.length+" meditaciones", img:I, pos:"50% 45%", bg:bgs[1],
      meta:"Meditaciones guiadas", pct:null, k:"Meditación", t:nx.title, s:nx.minutes+" min",
      foot:cnt ? ("Has hecho "+cnt+(cnt===1?" sesión":" sesiones")) : "Aún no has hecho ninguna sesión"},
    {go:'data-lp-sub="descripcion"', title:"Descripción", cover:"Cómo funciona", img:I, pos:"25% 55%", bg:bgs[2],
      meta:"Qué es el programa", pct:null, k:"Empieza aquí", t:"Qué es y cómo usarlo", s:"5 min de lectura", foot:total+" lecciones · "+EMOCIONES_MEDITACIONES.length+" meditaciones"},
    {go:'data-lp-sub="evaluacion"', title:"Evaluación", cover:"Tu práctica", img:I, pos:"75% 60%", bg:bgs[3],
      meta:"En Tareas diarias", pct:null, k:"Practica", t:"Test, registro y tareas diarias", s:"Lo aprendido, en tu día a día", foot:"Se guarda en Tareas diarias › Emociones"},
    {go:'data-lp-sub="biblioteca"', title:"Biblioteca", cover:"Biblioteca", img:I, pos:"85% 35%", bg:bgs[4],
      meta:"Material de consulta", pct:null, k:"Consulta", t:"Fundamentos del programa", s:nb ? (nb+" secciones") : "Material de apoyo", foot:"Vuelve a ella cuando la necesites"}
  ];
  return '<div class="icp-val-wrap"><div class="icp-dcc-grid">'+dccNavCardsHTML(cards, function(c){ return c.go; })+'</div>'+
    '<section class="card icp-val-kpis"><div class="val-kpis fz-kpis"><div><b>'+hechas+'/'+total+'</b><span>lecciones</span></div><div><b>'+cnt+'</b><span>meditaciones</span></div><div><b>'+M.length+'</b><span>meditaciones guiadas</span></div></div></section></div>';
}
function icpValInicioHTML(){
  var cfg = LESSON_PROGRAMS.valores, L = cfg.lessonsFlat, total = L.length;
  function done(l){ var d = lpTasksDoneFor(cfg, l.id, l.tareas.length); return l.tareas.length>0 && d.every(Boolean); }
  var hechas = L.filter(done).length, la = L.find(function(l){ return !done(l); }) || null, idx = la ? L.indexOf(la)+1 : total;
  var partes = la ? lpTasksDoneFor(cfg, la.id, la.tareas.length).filter(Boolean).length : 0;
  var M = VALORES_MEDITACIONES, cnt = M.reduce(function(a,g){ return a+((state.icpMeditationCounts[g.id]||{}).count||0); }, 0);
  var nx = M.find(function(g){ return !((state.icpMeditationCounts[g.id]||{}).count); }) || M[0];
  var ph = typeof valPhase==="function" ? valPhase() : 1;
  var I1 = "dev/Assets/Valores.jpg", I2 = "dev/Assets/Valores.jpg", bgs = ["#F2C7B8","#E9A895","#DB7891","#C95F7B","#B34F6B"];
  var cards = [
    {id:"lecciones", go:la ? 'data-lp-lesson="'+la.id+'"' : 'data-lp-sub="lecciones"', title:"Lecciones", cover:la ? ("Lección "+idx) : "Completado", img:I1, pos:"55% 40%", bg:bgs[0],
      meta:hechas+" de "+total+" lecciones completadas", pct:Math.round(hechas*100/total), k:la ? ("Lección "+idx) : "Programa completado", t:la ? la.title : "Repasa cuando quieras",
      s:la ? ("Esta lección: "+partes+" de "+la.tareas.length+" tareas") : (total+" lecciones"), foot:la ? ("Tu programa actualmente está en la Lección "+idx) : ("Has terminado las "+total+" lecciones")},
    {id:"actividades", go:'data-lp-sub="actividades"', title:"Meditaciones", cover:M.length+" meditaciones", img:I2, pos:"50% 45%", bg:bgs[1],
      meta:"Meditaciones guiadas", pct:null, k:"Meditación", t:nx.title, s:nx.minutes+" min",
      foot:cnt ? ("Has hecho "+cnt+(cnt===1?" sesión":" sesiones")) : "Aún no has hecho ninguna sesión"},
    {id:"descripcion", go:'data-lp-sub="descripcion"', title:"Descripción", cover:"Cómo funciona", img:I1, pos:"25% 55%", bg:bgs[2],
      meta:"Qué es el programa", pct:null, k:"Empieza aquí", t:"Qué es y cómo usarlo", s:"5 min de lectura", foot:total+" lecciones en "+VALORES_PROGRAM_MODULES.length+" temas"},
    {id:"evaluacion", go:'data-lp-sub="evaluacion"', title:"Evaluación", cover:"Tu evolución", img:I2, pos:"75% 60%", bg:bgs[3],
      meta:ph>=4 ? "Evaluación completa" : ("Parte "+ph+" de 4"), pct:Math.round((ph-1)*100/3), k:"Tus valores", t:ph>=4 ? "Revisa tu evaluación" : "Evalúa tus valores", s:"Unos 40 min la primera vez", foot:"Qué te importa y cuánto lo vives"},
    {id:"biblioteca", go:'data-lp-sub="biblioteca"', title:"Biblioteca", cover:"40 valores", img:I1, pos:"85% 35%", bg:bgs[4],
      meta:"Material de consulta", pct:null, k:"Consulta", t:"Qué significa cada valor", s:"40 definiciones en 10 ámbitos", foot:"Vuelve a ella cuando la necesites"}
  ];
  return '<div class="icp-val-wrap"><div class="icp-dcc-grid">'+dccNavCardsHTML(cards, function(c){ return c.go; })+'</div>'+
    '<section class="card icp-val-kpis"><div class="val-kpis fz-kpis"><div><b>'+hechas+'/'+total+'</b><span>lecciones</span></div><div><b>'+(ph>=4?'4/4':(ph-1)+'/4')+'</b><span>evaluación</span></div><div><b>'+cnt+'</b><span>meditaciones</span></div></div></section></div>';
}
function icpValEvaluacionHTML(){
  var ph = typeof valPhase==="function" ? valPhase() : 1;
  var pasos = ["Puntúa cuánto te importa cada uno de los 40 valores.","Elige los valores en los que quieres centrarte.","Evalúa cómo vives cada uno con ejemplos reales del último mes.","Mira tu mapa, tu plan y tu seguimiento."];
  return '<div class="icp-val-wrap"><section class="card val-hero"><h2 class="val-hero-t">Tu evaluación de valores</h2>'+
    '<p>Descubre qué valores son los más importantes para ti y cuánto los vives de verdad. Tu evaluación se guarda en Tareas diarias › Valores › Registro, junto a tu práctica diaria, para que lo que aprendes aquí se convierta en acciones.</p>'+
    '<div class="val-hero-stats"><div><b>40</b><span>valores</span></div><div><b>'+(ph>=4?'4/4':(ph-1)+'/4')+'</b><span>partes hechas</span></div><div><b>40 min</b><span>la primera vez</span></div></div>'+
    '<button type="button" class="btn primary" data-icpval-registro>'+iconSVG('play',14)+'<span>'+(ph>=4 ? 'Ver mi evaluación' : ph>1 ? 'Seguir mi evaluación' : 'Empezar mi evaluación')+'</span></button></section>'+
    '<section class="card"><h3>Cómo funciona</h3><ol class="fz-steps">'+pasos.map(function(t, i){ return '<li class="fz-step"><span class="val-step-n">'+(i+1)+'</span><div><p class="sub" style="margin:2px 0 0;">'+(i+1<ph||ph>=4 ? '<b>Hecho.</b> ' : '')+esc(t)+'</p></div></li>'; }).join('')+'</ol></section></div>';
}
function renderCreenciasICP(){ ICR.page(); } /* ICP › Creencias usa el programa v2.1 (ICR) */
function renderGratitudIcp(){ IGR.page(); }
function renderAbundanciaIcp(){ IAB.page(); }
function renderEmocionesIcp(){ IEM.page(); }
function renderVisualizacionIcp(){ IVZ.page(); }
function renderPerdonIcp(){ IPD.page(); } /* ICP › Perdón usa el programa integral v1.0 (IPD) */
function renderMapaVidaLeccionesIcp(){ renderLessonProgram(LESSON_PROGRAMS.mapaVida); }

/* ================= RENDER: ABUNDANCIA (afirmaciones) ================= */
// Al marcar la casilla "leída/realizada" en una pantalla de Lectura diaria, antes se
// volvía a renderizar toda la tarjeta y los controles deslizantes (1-10) se regeneraban
// desde el último valor GUARDADO, descartando cualquier ajuste que la persona acabara
// de hacer con el deslizante pero todavía no hubiera enviado con el botón "Enviar"
// (parecía que el nivel se "reiniciaba" a 5). Esta función conserva esos valores aún no
// guardados a través del nuevo renderizado.
function preserveUnsentRatingsAcross(ratePrefix, rerenderFn){
  var pending = {};
  $all('[data-'+ratePrefix+'-rate]').forEach(function(r){ pending[r.getAttribute('data-'+ratePrefix+'-rate')] = r.value; });
  rerenderFn();
  $all('[data-'+ratePrefix+'-rate]').forEach(function(r){
    var id = r.getAttribute('data-'+ratePrefix+'-rate');
    if(pending.hasOwnProperty(id)){
      r.value = pending[id];
      var out = $('[data-'+ratePrefix+'-rate-out="'+id+'"]'); if(out) out.textContent = pending[id];
    }
  });
}
function wireAffirmationRateDisplay(){
  $all('[data-aff-rate]').forEach(function(inp){
    inp.addEventListener('input', function(){
      var id=inp.getAttribute('data-aff-rate'); var out=$('[data-aff-rate-out="'+id+'"]'); if(out) out.textContent=inp.value;
    });
  });
}
function wireAffirmationRateAutosave(){
  $all('[data-aff-rate]').forEach(function(inp){
    inp.addEventListener('change', function(){
      var id=inp.getAttribute('data-aff-rate'); var val=parseInt(inp.value,10);
      var obj = Object.assign({}, state.affirmationRatings);
      var cur = Object.assign({value:5,log:[]}, obj[id]);
      var log = (cur.log||[]).slice();
      var today = todayISO();
      var last = log[log.length-1];
      if(last && last.date===today){ log[log.length-1] = {date:today,value:val}; } else { log.push({date:today,value:val}); }
      cur.log = log; cur.value = val;
      obj[id] = cur;
      state.affirmationRatings = obj;
      var patch = {}; patch[id] = cur;
      if(state.db) uDoc("config/affirmationRatings").update(patch).catch(function(e){ uDoc("config/affirmationRatings").set(obj); });
      renderAbundancia();
    });
  });
}
var ABUNDANCIA_MEDITACION_VIDEO = "dQw4w9WgXcQ";
function abundanciaMeditacionHTML(){
  return '<div class="card">'+
    (ABUNDANCIA_MEDITACION_VIDEO ?
      '<div style="position:relative;width:100%;padding-top:56.25%;border-radius:var(--radius-md);overflow:hidden;background:#000;">'+
        '<iframe src="https://www.youtube.com/embed/'+esc(ABUNDANCIA_MEDITACION_VIDEO)+'" title="Meditacion de abundancia (referencia)" frameborder="0" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" allowfullscreen style="position:absolute;inset:0;width:100%;height:100%;border:none;"></iframe>'+
      '</div>'+
      '<p class="sub" style="text-align:center;margin:10px 0 0;">Video de referencia, se reemplazara por el video real de la meditacion de abundancia.</p>'
      : '<div class="state-icon" style="margin:0 auto 10px;">'+iconSVG('play',22)+'</div>'+
        '<p class="sub" style="text-align:center;margin:0;">Video de la meditacion de abundancia, proximamente.</p>'
    )+
    '<h2 style="margin-top:14px;">Meditación de abundancia</h2>'+
    '<p class="sub">Antes de leer tus afirmaciones de hoy, tómate un momento para esta práctica guiada: respira profundo, cierra los ojos y repite cada frase diez veces con la forma más alta que puedas en tu cerebro, sintiendo la abundancia como algo que ya eres y ya tienes, no como algo que falta.</p>'+
  '</div>';
}
function abundanciaActividadHTML(){
  var d = state.selectedDate;
  var day = getDay(d);
  var cats = affirmationCategoryAverages();
  var catLabels = AFFIRMATION_CATEGORIES.map(function(c){return c.label;});

  var html = '<div class="card"><h2>Tu rueda de abundancia</h2><p class="sub">Promedio por categoría · global '+affirmationOverallAvg()+'/10</p>'+
    radarSVG(cats, catLabels) +
  '</div>';

  html += '<div class="card" style="padding:8px 0;">' + AFFIRMATION_CATEGORIES.map(function(c){
    var open = !!state.abundanciaCatsOpen[c.id];
    var items = state.affirmationsList.filter(function(a){return a.cat===c.id;});
    return '<div class="lesson-module">'+
      '<button type="button" class="lesson-module-head" data-abundancia-cat-toggle="'+c.id+'">'+
        iconSVG(open?'chevronDown':'chevronRight',15)+
        '<span class="lesson-module-head-text">'+
          '<span class="lesson-module-title">'+esc(c.label)+'</span>'+
          '<span class="lesson-module-count">'+items.length+' pregunta'+(items.length===1?'':'s')+'</span>'+
        '</span>'+
      '</button>'+
      (open ? '<div style="padding:0 16px 16px;">'+
        '<div class="stack">'+items.map(function(a,i){
          var level = affirmationRating(a.id);
          var hist = affirmationHistory(a.id).map(function(e){return e.value;});
          return '<div class="list-item" style="flex-direction:column;align-items:stretch;gap:6px;">'+
            '<div class="check-row" style="border-bottom:none;padding-bottom:0;gap:8px;align-items:flex-start;">'+
              '<input class="checkbox" type="checkbox" data-aff-read="'+a.id+'" style="margin-top:10px;" '+(day.affirmationsRead[a.id]?'checked':'')+'>'+
              '<textarea data-aff-text-edit="'+a.id+'" style="flex:1;min-height:38px;" placeholder="Escribe la afirmación...">'+esc(a.text)+'</textarea>'+
            '</div>'+
            '<div class="row between" style="gap:10px;align-items:center;">'+
              '<span style="font-size:12px;color:var(--muted);">¿Cómo lo sientes en tu alma / en qué proceso de mejora vas?</span>'+
            '</div>'+
            '<div class="row between" style="gap:10px;align-items:center;">'+
              '<input type="range" min="1" max="10" value="'+level+'" data-aff-rate="'+a.id+'" style="flex:1;">'+
              '<span class="v mono" data-aff-rate-out="'+a.id+'" style="width:20px;text-align:right;">'+level+'</span>'+
            '</div>'+
            (hist.length>1 ? sparklineSVG(hist,1,10,'var(--gold)',220,28) : '')+
            '<div class="row between" style="gap:6px;">'+
              '<span class="row" style="gap:4px;">'+
                '<button class="btn ghost" type="button" data-aff-up="'+a.id+'" '+(i===0?'disabled':'')+' aria-label="Subir"><span style="display:inline-flex;transform:rotate(180deg);">'+iconSVG('chevronDown',13)+'</span></button>'+
                '<button class="btn ghost" type="button" data-aff-down="'+a.id+'" '+(i===items.length-1?'disabled':'')+' aria-label="Bajar">'+iconSVG('chevronDown',13)+'</button>'+
              '</span>'+
              '<button type="button" class="btn ghost danger" data-aff-del="'+a.id+'">'+iconSVG('close',13)+' Eliminar</button>'+
            '</div>'+
          '</div>';
        }).join('')+'</div>'+
        '<div class="add-row" style="margin-top:12px;"><input type="text" data-aff-new-cat="'+c.id+'" placeholder="Nueva pregunta o afirmación..."><button type="button" class="btn" data-aff-add-cat="'+c.id+'">+</button></div>'+
      '</div>' : '')+
    '</div>';
  }).join('') + '</div>';

  return html;
}
function wireAbundanciaActividad(){
  var d = state.selectedDate;
  $all('[data-abundancia-cat-toggle]').forEach(function(btn){
    btn.addEventListener('click', function(){
      var id = btn.getAttribute('data-abundancia-cat-toggle');
      state.abundanciaCatsOpen[id] = !state.abundanciaCatsOpen[id];
      renderAbundancia();
    });
  });
  $all('[data-aff-read]').forEach(function(inp){
    inp.addEventListener('change', function(){
      var id = inp.getAttribute('data-aff-read');
      mutateDay(d, function(day){ day.affirmationsRead[id] = inp.checked; });
      renderAbundancia();
    });
  });
  $all('[data-aff-text-edit]').forEach(function(ta){
    ta.addEventListener('input', debounce(function(){
      updateAffirmationText(ta.getAttribute('data-aff-text-edit'), ta.value);
    },500));
  });
  wireAffirmationRateDisplay();
  wireAffirmationRateAutosave();
  $all('[data-aff-up]').forEach(function(btn){ btn.addEventListener('click', function(){ moveAffirmation(btn.getAttribute('data-aff-up'), -1); renderAbundancia(); }); });
  $all('[data-aff-down]').forEach(function(btn){ btn.addEventListener('click', function(){ moveAffirmation(btn.getAttribute('data-aff-down'), 1); renderAbundancia(); }); });
  $all('[data-aff-del]').forEach(function(btn){
    btn.addEventListener('click', function(){
      armDangerButton(btn, "¿Eliminar? Toca de nuevo", function(){
        deleteAffirmation(btn.getAttribute('data-aff-del'));
        renderAbundancia();
      });
    });
  });
  $all('[data-aff-add-cat]').forEach(function(btn){
    btn.addEventListener('click', function(){
      var cat = btn.getAttribute('data-aff-add-cat');
      var inp = $('[data-aff-new-cat="'+cat+'"]');
      if(inp && addAffirmation(cat, inp.value)){ inp.value=""; renderAbundancia(); }
    });
  });
}
function abundanciaModuleView(){
  var key = "diarioSubtab:"+state.diarioSubtab;
  if(state.diarioModuleViewBySubtab && Object.prototype.hasOwnProperty.call(state.diarioModuleViewBySubtab, key)){
    return state.diarioModuleViewBySubtab[key];
  }
  return "inicio";
}
var ABUNDANCIA_INICIO_IMG = { actividad:null, registro:null };
function abundanciaInicioHTML(){
  var navCards = [
    {id:"actividad", label:"Meditación", icon:"play", color:"#F7B98A", img:ABUNDANCIA_INICIO_IMG.actividad},
    {id:"registro", label:"Registro", icon:"edit", color:"#F09A5B", img:ABUNDANCIA_INICIO_IMG.registro}
  ];
  var progressCard = {id:"abundanciaIcp", label:"Abundancia en ICP", icon:"sparkles", color:"#E0701F", pct:icpLessonProgressPct("abundanciaIcp")};
  var cardsHTML = navCards.map(diarioInicioNavCardHTML).join('') + diarioInicioProgressCardHTML(progressCard);
  return diarioInicioCarouselHTML(cardsHTML, "abundancia");
}
function wireAbundanciaInicioProgress(){
  wireInicioProgressGo("abundanciaIcp", "abundanciaIcp", function(id){
    state.icpSubtab = "abundanciaIcp";
    state.abundanciaIcpSubtab = "lecciones";
    state.abundanciaIcpLeccionActiva = id;
  });
}
function abundanciaHeadHTML(){
  var view = abundanciaModuleView();
  var tabs = [{id:"inicio", label:"Inicio"},{id:"actividad", label:"Meditación"},{id:"registro", label:"Registro"}];
  return '<div class="card icp-greeting-card">'+
    '<div class="row between" style="align-items:flex-start;gap:14px;">'+
      '<div><h1 class="icp-greeting-title">Hola, '+esc(profileDisplayName())+'</h1>'+
        '<p class="sub" style="margin:6px 0 0;">Te damos la bienvenida a tu abundancia.</p></div>'+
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
function renderAbundanciaLegacy(){
  var view = abundanciaModuleView();
  var abTitle = abundanciaHeadHTML();
  if(view==="inicio"){
    $("#main").innerHTML = abTitle + abundanciaInicioHTML();
    wireSubnavDropdowns();
    wireDiarioModuleTabs(renderAbundancia);
    wireAbundanciaInicioProgress();
    wireDiarioInicioCarousels();
    return;
  }
  if(view==="comunidad"){
    $("#main").innerHTML = abTitle + diarioModuleComunidadHTML("abundancia");
    wireSubnavDropdowns();
    wireDiarioModuleTabs(renderAbundancia);
    wireDiarioModuleComunidad("abundancia","Abundancia",renderAbundancia);
    return;
  }
  if(view==="actividad"){
    $("#main").innerHTML = abTitle + abundanciaMeditacionHTML();
    wireSubnavDropdowns();
    wireDiarioModuleTabs(renderAbundancia);
    return;
  }
  if(!state.affirmationRatingsLoaded || !state.affirmationsListLoaded){
    var elapsed = state.subscribeStartedAt ? (Date.now()-state.subscribeStartedAt) : 0;
    $("#main").innerHTML = abTitle + loadingOrStuckCard("Abundancia", elapsed<=10000);
    wireSubnavDropdowns();
    wireDiarioModuleTabs(renderAbundancia);
    var rb = $('#retry-db-load'); if(rb) rb.addEventListener('click', function(){ initDb(); });
    if(elapsed<=10000) setTimeout(function(){ if(state.activeTab==="diario" && state.diarioSubtab==="abundancia" && abundanciaModuleView()==="registro" && (!state.affirmationRatingsLoaded || !state.affirmationsListLoaded)) renderAbundancia(); }, 2000);
    return;
  }
  var html = abTitle + abundanciaActividadHTML();
  $("#main").innerHTML = html;
  wireSubnavDropdowns();
  wireDiarioModuleTabs(renderAbundancia);
  wireAbundanciaActividad();
}

