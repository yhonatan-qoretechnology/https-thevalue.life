/* ---- Descripción ---- */
function grDescripcionHTML(){
  function step(n, t, d, go){ return '<li class="fz-step"><span class="val-step-n">'+n+'</span><div><b>'+esc(t)+'</b><p class="sub">'+esc(d)+'</p><button type="button" class="fz-link" data-diario-module-tab="'+go+'">Ir a '+esc(t)+' '+iconSVG('chevronRight',13)+'</button></div></li>'; }
  function cls(c, t, d){ return '<div class="fz-res '+c+'"><b>'+esc(t)+'</b><p>'+esc(d)+'</p></div>'; }
  return '<section class="card val-hero">'+
      '<h2 class="val-hero-t">Date cuenta de lo bueno y devuélvelo</h2>'+
      '<p>Agradecer no es obligarte a estar contento. Es darte cuenta de lo bueno que recibes, reconocer de dónde viene y devolverlo. Practicarla, y sobre todo expresarla, mejora el bienestar y une más a las personas.</p>'+
      '<div class="val-hero-stats"><div><b>12</b><span>fuentes de gratitud</span></div><div><b>8</b><span>formas de expresarla</span></div><div><b>1 min</b><span>al día</span></div></div>'+
      '<button type="button" class="btn primary" data-diario-module-tab="hoy">'+iconSVG('play',14)+'<span>'+(grHasData() ? 'Seguir' : 'Empezar')+'</span></button>'+
    '</section>'+
    '<section class="card"><h3>Agradecer de verdad tiene tres pasos</h3><p class="sub"><b>Nombrar</b> lo que recibiste, darte cuenta de <b>qué cambió en tu vida</b> gracias a ello y <b>devolverlo</b>. Expresar la gratitud es lo que más bienestar da y lo que más une a las personas.</p>'+
      '<div class="pp-legend">'+GR_MSTEP.map(function(s, i){ return '<span><i style="background:'+s.col+'"></i>'+(i+1)+'. '+esc(s.n)+'</span>'; }).join('<span class="pp-arrow">→</span>')+'</div></section>'+
    '<div class="val-desc-grid">'+
      '<section class="card"><h3>Qué vas a hacer</h3><ol class="fz-steps">'+
        step(1, "Registro", "Cuando quieras agradecer algo de verdad: a quién o a qué, qué cambió en tu vida gracias a ello y cómo vas a devolverlo. Tres pasos, en orden.", "registro")+
        step(2, "Tareas diarias", "En menos de un minuto: elige de una a tres cosas por las que das las gracias, cuánto lo sentiste y si lo expresaste. No hace falta hacerlo todos los días.", "hoy")+
        step(3, "Resultados", "Todo lo que registras, junto: tus gratitudes en tres columnas, tus tareas diarias recientes, cuánto expresas lo que sientes, lo que tienes pendiente de devolver y tus 12 fuentes de gratitud con una nota de 1 a 10.", "resultados")+
      '</ol></section>'+
      '<section class="card"><h3>Qué significan tus resultados</h3>'+
        cls("is-fort", "Gratitud viva", "En esta fuente notas lo bueno y lo expresas.")+
        cls("is-eme", "A ratos", "A veces lo notas; otras veces lo das por hecho.")+
        cls("is-learn", "Por descubrir", "Aquí hay cosas buenas que aún no estás mirando.")+
        '<p class="sub" style="margin-top:10px;">Al principio verás muchas «hipótesis»: es normal. Con los días, los resultados se confirman.</p>'+
      '</section>'+
    '</div>'+
    '<section class="card"><h3>Las 12 fuentes de gratitud</h3><div class="fz-doms">'+GR_GRUPO_ORDER.map(function(k){ var g = GR_GRUPOS[k]; return '<div class="fz-dom-card"><span class="fz-dot" style="background:'+g.col+'"></span><div><b>'+esc(g.n)+'</b><span>'+esc(GR_FUENTES.filter(function(f){ return f.g===k; }).map(function(f){ return f.n; }).join(", "))+'</span></div></div>'; }).join('')+'</div></section>'+
    '<section class="card"><h3>Ten en cuenta</h3><ul class="val-list is-muted">'+
      '<li>Si un día no sientes gratitud, no pasa nada. Responder «Nada» también vale.</li>'+
      '<li>No tienes que agradecer lo que te hizo daño.</li>'+
      '<li>La gratitud ayuda, pero no sustituye la ayuda profesional si lo estás pasando mal.</li>'+
      '<li>Tus respuestas son privadas: solo las ves tú. Las cartas no se envían solas.</li>'+
      '<li>Si te cuesta sentir algo durante mucho tiempo, habla con un profesional. Si en algún momento piensas en hacerte daño, llama al <b>024</b> (gratuito, 24 horas). En una emergencia, al <b>112</b>.</li>'+
    '</ul></section>';
}

/* ---- Registro ---- */
function grRegistroHTML(){
  var U = grUi(), M = grMem().reg;
  if(!U.ed) U.ed = {id:null, step:0, modo:"nuevo"};
  var ed = U.ed, x = ed.id ? grFind(ed.id) : null;
  if(ed.id && !x){ U.ed = ed = {id:null, step:0, modo:"nuevo"}; }
  var st = GR_MSTEP[ed.step];
  var h = '<section class="card"><h3>Tu registro de gratitud</h3><p class="sub">Agradecer de verdad tiene tres pasos: <b>nombrar</b> lo que recibiste, darte cuenta de <b>qué cambió en tu vida</b> gracias a ello y <b>devolverlo</b>. Expresar la gratitud es lo que más bienestar da y lo que más une a las personas.</p>'+
    '<div class="pp-legend">'+GR_MSTEP.map(function(s, i){ return '<span><i style="background:'+s.col+'"></i>'+(i+1)+'. '+esc(s.n)+'</span>'; }).join('<span class="pp-arrow">→</span>')+'</div></section>';
  h += '<section class="card pp-wz" style="border-top:4px solid '+st.col+'">'+
    '<div class="pp-steps">'+GR_MSTEP.map(function(s, i){
      var hecho = x && x[s.k], act = i===ed.step, ok = grPasoListo(x, i);
      return '<span class="pp-step'+(act?' is-act':hecho?' is-done':'')+'" style="'+(act?'background:'+s.col+';':'')+'">'+(hecho && !act ? '✓ ' : ok ? '' : '🔒 ')+(i+1)+'. '+esc(s.n)+'</span>';
    }).join('')+'</div>'+
    '<span class="fz-stepk" style="color:'+st.col+'">'+(!ed.id ? 'Nueva gratitud · ' : '')+'Paso '+(ed.step+1)+' de 3 · '+esc(st.n)+(ed.modo==="editar" ? ' · editando' : '')+'</span>'+
    '<h3>'+esc(st.q)+'</h3><p class="sub">'+esc(st.d)+'</p>';
  if(ed.step>=1) h += '<div class="fz-res" style="border-left-color:'+GR_COL.q+'"><div class="fz-lbl" style="margin-top:0">A quién o a qué</div><p>'+esc(x.q)+'</p></div>';
  if(ed.step>=2) h += '<div class="fz-res" style="border-left-color:'+GR_COL.c+';margin-top:8px"><div class="fz-lbl" style="margin-top:0">Qué cambió en mí</div><p>'+esc(x.c)+'</p></div>';
  var val = ed.draft!=null ? ed.draft : (x ? x[st.k] : "");
  h += '<textarea class="fz-input pp-ta" id="gr-wz" rows="3" placeholder="'+esc(st.hint)+'">'+esc(val||"")+'</textarea>';
  if(ed.step===0){
    var fSel = ed.fuente!==undefined ? ed.fuente : (x ? x.fuente : null);
    h += '<select class="fz-input" id="gr-wzf"><option value="">¿De qué fuente es? (opcional)</option>'+GR_GRUPO_ORDER.map(function(k){ return '<optgroup label="'+esc(GR_GRUPOS[k].n)+'">'+GR_FUENTES.filter(function(f){ return f.g===k; }).map(function(f){ return '<option value="'+f.id+'"'+(fSel===f.id?' selected':'')+'>'+esc(f.n)+'</option>'; }).join('')+'</optgroup>'; }).join('')+'</select>';
  }
  if(ed.step===2){
    var fm = ed.forma!==undefined ? ed.forma : (x ? x.forma : null);
    h += '<p class="fz-q">Forma (opcional)</p><div class="fz-chips">'+GR_EXPR.map(function(e){ var on = fm===e.id; return '<button type="button" class="val-fchip fz-chip'+(on?' is-on':'')+'" title="'+esc(e.def)+'" data-gr="forma:'+e.id+'" aria-pressed="'+on+'">'+esc(e.n)+'</button>'; }).join('')+'</div>'+
      (fm && GR_EX[fm] ? '<p class="sub" style="margin-top:8px;">'+esc(GR_EX[fm].def)+'</p>' : '');
  }
  h += '<div class="row" style="gap:8px;margin-top:14px;flex-wrap:wrap;"><button type="button" class="btn primary" style="background:'+st.col+';border-color:'+st.col+'" data-gr="paso:0">'+esc(ed.modo==="editar" ? "Guardar cambios" : st.next)+'</button>'+
    (ed.id ? '<button type="button" class="btn" data-gr="edclose:0">'+(ed.modo==="editar" ? 'Cancelar' : 'Terminar más tarde')+'</button>' : '')+'</div>';
  if(ed.modo==="nuevo" && ed.step===2) h += '<p class="sub" style="margin-top:8px;">Este paso se habilita solo cuando has escrito qué cambió en ti.</p>';
  h += '</section>';
  if(M.length) h += '<p class="sub" style="text-align:center;">Tus gratitudes guardadas están en <button type="button" class="fz-link" data-diario-module-tab="resultados">Resultados</button>.</p>';
  return h;
}

/* ---- Hoy ---- */
function grChipsListHTML(){
  var ck = grCk();
  function chip(f){ var on = ck.sel.indexOf(f.id)>=0; return '<button type="button" class="val-fchip fz-chip'+(on?' is-on':'')+'" data-gr="tog:'+f.id+'"'+(!on && ck.sel.length>=3?' disabled':'')+' aria-pressed="'+on+'"><span class="fz-dot" style="background:'+GR_GRUPOS[f.g].col+'"></span>'+esc(f.n)+'</button>'; }
  if(ck.q){
    var q = fzNorm(ck.q), m = GR_FUENTES.filter(function(f){ return fzNorm(f.n+" "+f.desc).indexOf(q)>=0; });
    return m.length ? '<div class="fz-chips">'+m.map(chip).join('')+'</div>' : '<p class="sub">No hay ninguna fuente con «'+esc(ck.q)+'».</p>';
  }
  if(ck.all){
    return GR_GRUPO_ORDER.map(function(k){ var g = GR_GRUPOS[k]; return '<div class="fz-dom"><span class="fz-dot" style="background:'+g.col+'"></span>'+esc(g.n)+'</div><div class="fz-chips">'+GR_FUENTES.filter(function(f){ return f.g===k; }).map(chip).join('')+'</div>'; }).join('')+
      '<button type="button" class="fz-link" data-gr="all:0">Ver solo mis habituales</button>';
  }
  var top = grHabituales(), extra = ck.sel.filter(function(id){ return top.indexOf(id)<0; });
  return '<div class="fz-dom">Tus habituales</div><div class="fz-chips">'+top.concat(extra).map(function(id){ return chip(GR_FU[id]); }).join('')+'</div>'+
    '<button type="button" class="fz-link" data-gr="all:1">Ver todas (12)</button>';
}
function grHoyHTML(){
  var mem = grMem(), ck = grCk(), hoy = fzToday(), todayLog = mem.logs.find(function(l){ return l.date===hoy; });
  var h = '<section class="card">'+grKpisHTML(grCompute())+'</section>';
  var pend = mem.reg.filter(function(r){ return grCompleta(r) && (r.estado||1)===1; });
  if(pend.length) h += '<section class="card fz-banner"><div class="val-notice">'+iconSVG('heart',18)+'<div><b>Gratitud pendiente</b><p class="sub">Tienes '+(pend.length===1 ? 'una gratitud' : pend.length+' gratitudes')+' sin expresar. La primera: <b>'+esc(pend[0].q)+'</b>.</p><button type="button" class="btn" data-diario-module-tab="resultados" style="margin-top:10px;">Ver en Resultados</button></div></div></section>';
  if(todayLog && !ck.editing){
    return h + '<section class="card val-empty fz-done">'+iconSVG('check',30)+'<h3>Registro de hoy completado</h3>'+
      '<p class="sub">Hoy diste las gracias por: '+esc(todayLog.items.map(function(i){ return GR_FU[i.id] ? emLow(GR_FU[i.id].n) : i.id; }).join(", "))+'.</p>'+
      '<div class="row" style="gap:8px;justify-content:center;flex-wrap:wrap;"><button type="button" class="btn primary" data-diario-module-tab="resultados">Ver mis resultados</button><button type="button" class="btn" data-gr="edit:0">Editar</button></div>'+
      '<p class="sub" style="margin-top:12px;">¿Hay alguien a quien quieras agradecer de verdad? Hazlo en <button type="button" class="fz-link" data-diario-module-tab="registro">Registro</button>.</p></section>';
  }
  h += '<section class="card"><span class="fz-stepk">Paso 1 de 3 · 10 segundos</span><h3>¿Por qué das las gracias hoy?</h3><p class="sub">Elige de una a tres cosas. Si hoy no te sale, no pasa nada: vuelve otro día.</p>'+
    '<label class="fz-search">'+iconSVG('search',15)+'<input type="search" id="gr-q" placeholder="Buscar una fuente…" value="'+esc(ck.q||"")+'" aria-label="Buscar una fuente"></label>'+
    '<div id="gr-chips-box">'+grChipsListHTML()+'</div></section>';
  if(ck.sel.length){
    h += '<section class="card"><span class="fz-stepk">Paso 2 de 3 · 40 segundos</span><h3>¿Qué fue y lo expresaste?</h3>';
    ck.sel.forEach(function(id){
      var f = GR_FU[id], d = ck.d[id] || (ck.d[id] = {t:""});
      h += '<div class="fz-rate"><h4>'+esc(f.n)+'</h4>'+
        '<input type="text" class="fz-input" data-gr-t="'+id+'" maxlength="200" placeholder="Qué fue, en una frase. Ej.: '+esc(f.ej)+'" value="'+esc(d.t||"")+'">'+
        '<p class="fz-q">¿Cuánto lo sentiste?</p><div class="fz-scale">'+GR_SENT.map(function(l, i){ return '<button type="button" class="fz-sc'+(d.s===i+1?' is-on':'')+'" data-gr="s:'+id+':'+(i+1)+'" aria-pressed="'+(d.s===i+1)+'"><b>'+(i+1)+'</b><span>'+esc(l)+'</span></button>'; }).join('')+'</div>'+
        '<p class="fz-q">¿Lo expresaste?</p><div class="fz-pair">'+GR_EXPRESO.map(function(e){ return '<button type="button" class="fz-pair-b'+(d.e===e.v?' is-on':'')+'" data-gr="e:'+id+':'+e.v+'">'+esc(e.n)+'</button>'; }).join('')+'</div></div>';
    });
    h += '</section>';
    h += '<section class="card"><span class="fz-stepk">Paso 3 de 3 · 10 segundos · opcional</span><h3>Imagina que no hubiera pasado</h3>'+
      '<p class="sub">¿Qué te faltaría hoy si <b>'+esc(emLow(GR_FU[ck.sel[0]].n))+'</b> no estuviera en tu vida?</p>'+
      '<input type="text" class="fz-input" id="gr-falta" maxlength="200" placeholder="Ej.: me sentiría mucho más solo" value="'+esc(ck.falta||"")+'"></section>';
    var ok = ck.sel.every(function(id){ var d = ck.d[id]; return d && d.s && d.e; });
    h += '<div class="fz-savebar"><button type="button" class="btn primary" data-gr="save:0"'+(ok?'':' disabled')+'>'+iconSVG('check',15)+'<span>Guardar registro de hoy</span></button>'+(ok?'':'<span class="sub">Responde las dos preguntas de cada cosa.</span>')+'</div>';
  }
  return h;
}

/* ---- Mis fuentes ---- */
function grEmptyHTML(msg){
  return '<section class="card val-empty">'+iconSVG('heart',30)+'<h3>Aún no hay datos</h3><p class="sub">'+esc(msg)+'</p>'+
    '<div class="row" style="gap:8px;justify-content:center;flex-wrap:wrap;"><button type="button" class="btn primary" data-diario-module-tab="hoy">Registrar hoy</button><button type="button" class="btn" data-diario-module-tab="registro">Ir a Registro</button></div></section>';
}
function grFuentesHTML(){
  if(!grHasData()) return grEmptyHTML("Haz tu primer registro en «Tareas diarias» o completa una gratitud en «Registro» para ver tus 12 fuentes con su nota.");
  var R = grCompute(), sort = state.grSort || "nota", M = grMem().reg;
  function row(f){
    var col = GR_GRUPOS[f.g].col, nreg = M.filter(function(r){ return r.fuente===f.id; }).length;
    return '<div class="fz-cap">'+
      '<div class="fz-cap-h"><span class="fz-dot" style="background:'+col+'"></span><b>'+esc(f.n)+'</b><span class="fz-score'+(f.ev?'':' is-muted')+'">'+fzNum(f.C)+'</span></div>'+
      '<p class="sub">'+esc(f.desc)+'</p><p class="em-msg"><b>Pregúntate:</b> '+esc(f.preg)+'</p>'+
      '<div class="fz-bars"><span>Gratitud</span><div class="fz-bar"><i style="width:'+(f.C*10)+'%;background:'+col+'"></i></div></div>'+
      '<div class="fz-tags"><span class="fz-tag '+GR_CLS[f.cls][1]+'">'+GR_CLS[f.cls][0]+'</span>'+
        (f.f30 ? '<span class="fz-tag is-conf">'+f.f30+' '+(f.f30===1?'vez':'veces')+' este mes</span>' : '')+
        (nreg ? '<span class="fz-tag is-dorm">'+nreg+' en tu registro</span>' : '')+
        (f.ev ? '<span class="fz-tag is-conf">'+f.conf+'</span>' : '')+'</div>'+
    '</div>';
  }
  var body;
  if(sort==="nota") body = '<div class="fz-cap-grid">'+R.fuentes.slice().sort(function(a, b){ return ((b.ev>0)-(a.ev>0)) || (b.C-a.C); }).map(row).join('')+'</div>';
  else body = GR_GRUPO_ORDER.map(function(k){ var g = GR_GRUPOS[k]; return '<div class="fz-dom"><span class="fz-dot" style="background:'+g.col+'"></span>'+esc(g.n)+'</div><div class="fz-cap-grid">'+R.fuentes.filter(function(f){ return f.g===k; }).map(row).join('')+'</div>'; }).join('');
  return '<section class="card"><div class="row between" style="gap:12px;flex-wrap:wrap;align-items:flex-end;"><div><h3>Tus 12 fuentes de gratitud</h3><p class="sub">La nota de 1 a 10 mide cuánta gratitud viva hay en cada fuente: cuánto la sientes y cuánto la expresas. Sin datos, todas parten de 5,5.</p></div>'+
    '<div class="seg fz-seg" role="group" aria-label="Ordenar"><button type="button" class="fz-seg-b'+(sort==="nota"?' is-on':'')+'" data-gr="sort:nota">Por nota</button><button type="button" class="fz-seg-b'+(sort==="grupo"?' is-on':'')+'" data-gr="sort:grupo">Por grupo</button></div></div>'+
    body+'</section>';
}

/* ---- Resultados ---- */
function grHistHTML(x){
  return '<div class="pp-hist">'+x.log.slice().sort(function(p, q){ return p.f<q.f ? 1 : -1; }).map(function(l){
    var t = esc(GR_CAMPO[l.campo]||l.campo)+': '+esc(GR_TIPO[l.tipo]||l.tipo);
    if(l.campo==="fuente") t += ' ('+esc(l.antes && GR_FU[l.antes] ? GR_FU[l.antes].n : "sin fuente")+' → '+esc(l.despues && GR_FU[l.despues] ? GR_FU[l.despues].n : "sin fuente")+')';
    else if(l.campo==="forma") t += ' ('+esc(l.antes && GR_EX[l.antes] ? GR_EX[l.antes].n : "sin forma")+' → '+esc(l.despues && GR_EX[l.despues] ? GR_EX[l.despues].n : "sin forma")+')';
    else if(l.campo==="estado") t += ' ('+esc(GR_EST_LBL[l.antes-1]||"–")+' → '+esc(GR_EST_LBL[l.despues-1]||"")+')';
    else if(l.tipo==="editado") t += '<br><span class="sub">Antes: «'+esc(ppCorto(l.antes))+'»<br>Ahora: «'+esc(ppCorto(l.despues))+'»</span>';
    else if(l.despues) t += ' «'+esc(ppCorto(l.despues))+'»';
    return '<div class="pp-hist-i"><b>'+ppFdt(l.f)+'</b> · '+t+'</div>';
  }).join('')+'</div>';
}
function grColsHTML(){
  var U = grUi();
  var M = grMem().reg.slice().sort(function(p, q){ return (p.id===U.recien ? -1 : q.id===U.recien ? 1 : 0) || (((p.estado||1)===3)-((q.estado||1)===3)) || (grUltimo(q)<grUltimo(p) ? -1 : 1); });
  var h = '<section class="card"><h3>Tu gratitud en tres columnas</h3><p class="sub">Lo que recibiste, lo que cambió en ti y cómo lo devuelves.</p>';
  if(!M.length) return h+'<p class="sub">Aún no has registrado ninguna gratitud profunda.</p><button type="button" class="fz-link" data-diario-module-tab="registro">Ir a Registro '+iconSVG('chevronRight',13)+'</button></section>';
  h += '<div class="pp-cols pp-colhead">'+GR_MSTEP.map(function(s){ return '<div class="pp-colh" style="background:'+s.col+'">'+esc(s.n)+'</div>'; }).join('')+'</div>';
  M.forEach(function(x){
    var nuevo = x.id===U.recien, est = x.estado||1;
    h += '<div class="pp-exp'+(nuevo?' is-new':'')+'" id="gr-row-'+x.id+'"><div class="pp-cols">'+GR_MSTEP.map(function(s, i){
      var cambios = x.log.filter(function(l){ return l.campo===s.k; }).sort(function(a, b){ return a.f<b.f ? -1 : 1; }), ult = cambios[cambios.length-1];
      if(U.colEd && U.colEd.id===x.id && U.colEd.k===s.k) return '<div class="pp-colc is-edit" style="border-top-color:'+s.col+'"><span class="pp-colk" style="color:'+s.col+'">'+esc(s.n)+'</span><textarea class="fz-input pp-ta" id="gr-ce-'+x.id+'-'+s.k+'" rows="4">'+esc(x[s.k]||"")+'</textarea>'+
        '<button type="button" class="btn primary" style="background:'+s.col+';border-color:'+s.col+'" data-gr="cellsave:'+x.id+':'+s.k+'">Guardar</button><button type="button" class="fz-link" data-gr="cellcancel:0">Cancelar</button></div>';
      if(!x[s.k]){ var ok = grPasoListo(x, i); return '<div class="pp-colc is-empty"><span class="pp-colk">'+esc(s.n)+'</span>'+(ok ? 'Pendiente<br><button type="button" class="fz-link" data-gr="celled:'+x.id+':'+s.k+'">Definir</button>' : '🔒 Se habilita al definir qué cambió en ti')+'</div>'; }
      return '<div class="pp-colc" style="border-top-color:'+s.col+'"><span class="pp-colk" style="color:'+s.col+'">'+esc(s.n)+'</span><p>'+esc(x[s.k])+'</p>'+
        (i===0 && x.fuente && GR_FU[x.fuente] ? '<div class="fz-tags"><span class="fz-tag is-dorm">'+esc(GR_FU[x.fuente].n)+'</span></div>' : '')+
        (i===2 ? '<div class="fz-tags">'+(x.forma && GR_EX[x.forma] ? '<span class="fz-tag is-conf">'+esc(GR_EX[x.forma].n)+'</span>' : '')+'<span class="fz-tag '+(est===3 ? 'is-fort' : est===2 ? 'is-eme' : 'is-des')+'">'+GR_EST_LBL[est-1]+'</span></div>' : '')+
        '<p class="pp-cmeta">'+(cambios.length>1 ? (cambios.length-1)+' '+(cambios.length===2 ? 'cambio' : 'cambios')+' · último '+ppFdt(ult.f) : ult ? 'Definido el '+ppFdt(ult.f) : '')+'</p>'+
        '<button type="button" class="fz-link" data-gr="celled:'+x.id+':'+s.k+'">Editar</button></div>';
    }).join('')+'</div>'+
    (nuevo ? '<p class="pp-new">'+iconSVG('check',13)+' Acabas de completar esta gratitud</p>' : '')+
    (grCompleta(x) ? '<div class="fz-pair is-3 pp-est">'+GR_EST_LBL.map(function(l, j){ return '<button type="button" class="fz-pair-b'+(est===j+1?' is-on':'')+'" data-gr="est:'+x.id+':'+(j+1)+'">'+esc(l)+'</button>'; }).join('')+'</div>' : '')+
    '<div class="pp-links">'+
      (grCompleta(x) ? '<button type="button" class="fz-link" data-gr="tcarta:'+x.id+'">'+(U.cartaOpen[x.id] ? 'Ocultar' : 'Ver')+' borrador de carta</button>' : '')+
      '<button type="button" class="fz-link" data-gr="thist:'+x.id+'">'+(U.histOpen[x.id] ? 'Ocultar' : 'Ver')+' historial ('+x.log.length+')</button>'+
      '<button type="button" class="fz-link is-danger" data-gr="delreg:'+x.id+'">'+(U.delPend===x.id ? '¿Seguro? Pulsa otra vez' : 'Eliminar')+'</button>'+
    '</div>'+
    (U.cartaOpen[x.id] && grCompleta(x) ? '<div class="fz-res" style="border-left-color:'+GR_COL.d+'"><div class="fz-lbl" style="margin-top:0">Borrador de carta de gratitud</div><p class="sub">Cámbiala a tu manera. La app no la envía: tú decides si la mandas o se la lees en persona.</p><textarea class="fz-input pp-ta" id="gr-carta-'+x.id+'" rows="9">'+esc(grCarta(x))+'</textarea><div class="row" style="margin-top:8px;"><button type="button" class="btn" data-gr="copiar:'+x.id+'">'+iconSVG('download',14)+'<span>Copiar carta</span></button></div></div>' : '')+
    (U.histOpen[x.id] ? grHistHTML(x) : '')+
    '</div>';
  });
  var inc = M.filter(function(x){ return !grCompleta(x); }).length;
  return h+(inc ? '<p class="sub" style="margin-top:8px;">'+(inc===1 ? 'Una gratitud está' : inc+' gratitudes están')+' sin completar.</p>' : '')+'<button type="button" class="fz-link" data-diario-module-tab="registro">Ir a Registro '+iconSVG('chevronRight',13)+'</button></section>';
}
function grResultadosHTML(){
  var mem = grMem(), R = grCompute(), con = R.fuentes.filter(function(f){ return f.ev>=1; }), hoy = fzToday();
  var h = '';
  var nada = mem.logs.filter(function(l){ return fzDaysAgo(l.date, hoy)<14; }).reduce(function(t, l){ return t + (l.items||[]).filter(function(i){ return i.s===1; }).length; }, 0);
  if(nada>=5) h += '<section class="card em-support"><h3>Estos días te cuesta sentir gratitud</h3><p>Es normal tener épocas así, y no es culpa tuya. Si llevas tiempo sin sentir casi nada, puede ser señal de desánimo: hablar con alguien de confianza o con un profesional puede ayudarte. Si en algún momento piensas en hacerte daño, llama al <b>024</b> (gratuito, 24 horas). En una emergencia, al <b>112</b>.</p></section>';
  h += '<section class="card">'+grKpisHTML(R)+'</section>';
  h += grColsHTML() + grDiasHTML();
  if(!con.length) return h+'<section class="card val-empty">'+iconSVG('heart',30)+'<h3>Faltan registros</h3><p class="sub">Para ver el resto de resultados haz algún registro en «Tareas diarias» o completa una gratitud en «Registro».</p><div class="row" style="justify-content:center;"><button type="button" class="btn primary" data-diario-module-tab="hoy">Registrar hoy</button></div></section>';
  var idx = grIndice(R.fuentes);
  h += '<section class="card fz-resil"><div class="row between" style="align-items:baseline;gap:12px;"><h3>Índice de gratitud</h3><span class="fz-big">'+fzNum(idx)+'</span></div>'+
    '<div class="fz-bar is-lg"><i style="width:'+(idx*10)+'%"></i></div><p class="sub">Cuánta gratitud viva hay en tu vida: cuánto la sientes y cuánto la expresas.</p></section>';
  if(R.r30){
    var pe = R.ex30/R.r30;
    h += '<section class="card"><h3>Cuánto la expresas</h3><p class="sub">Este mes dijiste, escribiste o devolviste el <b>'+Math.round(pe*100)+' %</b> de lo que agradeciste.</p>'+
      '<div class="em-meter"><i style="width:'+(pe*100)+'%;background:var(--accent)"></i></div>'+
      '<p class="sub">'+(pe>=.5 ? 'Expresar la gratitud es lo que más bienestar da y lo que más une a las personas. Sigue así.' : 'Sentir gratitud está bien, pero <b>decirla</b> es lo que más efecto tiene. Prueba hoy con un mensaje concreto: qué hizo y qué significó para ti.')+'</p></section>';
  }
  var pend = mem.reg.filter(function(r){ return grCompleta(r) && (r.estado||1)===1; });
  if(pend.length){
    h += '<section class="card"><h3>Gratitud pendiente de expresar</h3><p class="sub">Ya sabes qué quieres devolver. Solo falta hacerlo.</p><div class="fz-res-list">'+pend.map(function(r){
      return '<div class="fz-res is-learn"><div class="fz-res-top"><b>'+esc(r.q)+'</b></div><p><b>Tu plan:</b> '+esc(r.d)+'</p><div class="row" style="gap:8px;margin-top:10px;flex-wrap:wrap;"><button type="button" class="btn" data-gr="est:'+r.id+':2">Ya lo expresé</button><button type="button" class="fz-link" data-gr="vercarta:'+r.id+'">Ver borrador de carta</button></div></div>';
    }).join('')+'</div></section>';
  }
  var top = con.filter(function(f){ return f.cls==="bien"; }).sort(function(a, b){ return b.C-a.C; }).slice(0, 5);
  if(top.length) h += '<section class="card"><h3>Donde tu gratitud está viva</h3><p class="sub">Aquí lo bueno no te pasa desapercibido.</p><div class="fz-res-list">'+top.map(function(f){ return '<div class="fz-res is-fort"><div class="fz-res-top"><b>'+esc(f.n)+'</b><span>'+fzNum(f.C)+'</span></div></div>'; }).join('')+'</div></section>';
  var olv = R.fuentes.filter(function(f){ return !f.vista; });
  h += '<section class="card"><h3>Variedad</h3><p class="sub">Este mes has mirado <b>'+R.variedad+' de 12</b> fuentes de gratitud. Cuantas más fuentes miras, menos se gasta la costumbre de agradecer.</p>'+
    '<div class="em-meter"><i style="width:'+(R.variedad/12*100)+'%;background:#6a5a9e"></i></div>';
  if(olv.length){
    h += '<div class="fz-lbl">Fuentes que no estás mirando</div><div class="fz-res-list">'+olv.slice(0, 4).map(function(f){ return '<div class="fz-res is-dorm"><div class="fz-res-top"><b>'+esc(f.n)+'</b></div><p><b>Prueba:</b> '+esc(f.prac)+'</p></div>'; }).join('')+'</div>';
    if(olv.length>4) h += '<p class="sub" style="margin-top:10px;">Y '+(olv.length-4)+' más: '+esc(olv.slice(4).map(function(f){ return emLow(f.n); }).join(", "))+'.</p>';
  }
  return h+'</section>'+grFuentesHTML();
}
/* Resultados › tus tareas diarias: los últimos registros diarios (David, 2026-11-22). */
function grDiasHTML(){
  var L = grMem().logs.slice().sort(function(p, q){ return p.date<q.date ? 1 : -1; }), U = grUi(), n = U.diasAll ? L.length : 7;
  var h = '<section class="card"><h3>Tus tareas diarias</h3><p class="sub">Lo que agradeciste cada día, cuánto lo sentiste y si lo expresaste.</p>';
  if(!L.length) return h+'<p class="sub">Aún no has hecho ningún registro diario.</p><button type="button" class="fz-link" data-diario-module-tab="hoy">Ir a Tareas diarias '+iconSVG('chevronRight',13)+'</button></section>';
  h += '<div class="fz-res-list">'+L.slice(0, n).map(function(l){
    return '<div class="fz-res is-learn"><div class="fz-res-top"><b>'+esc(fzFDate(l.date))+'</b><span>'+(l.items||[]).length+'</span></div>'+
      (l.items||[]).map(function(i){ var f = GR_FU[i.id], ex = GR_EXPRESO.find(function(e){ return e.v===i.e; });
        return '<p><b>'+esc(f ? f.n : i.id)+'</b>'+(i.t ? ': '+esc(i.t) : '')+' <span class="sub">· '+esc(GR_SENT[(i.s||1)-1]||"")+(ex ? ' · '+esc(ex.n) : '')+'</span></p>'; }).join('')+
      (l.falta ? '<p class="sub">Si no hubiera pasado: '+esc(l.falta)+'</p>' : '')+'</div>';
  }).join('')+'</div>';
  if(L.length>7) h += '<button type="button" class="fz-link" data-gr="dias:0" style="margin-top:8px;">'+(U.diasAll ? 'Ver menos' : 'Ver los '+L.length+' días')+'</button>';
  return h+'</section>';
}

/* ---- Actividades: la meditación de gratitud de la sección ---- */
function grActividadesHTML(){ return '<div class="val-page fz-page gr-page is-actividades">'+gratitudMeditacionHTML()+'</div>'; }

/* ---- Pintar y conectar ---- */
function renderGratitud(){
  var view = grView(), head = grHeadHTML(view);
  function wireHead(){ wireSubnavDropdowns(); wireDiarioModuleTabs(renderGratitud); wireFzDropdown(); }
  if(view==="comunidad"){
    $("#main").innerHTML = head + diarioModuleComunidadHTML("gratitud");
    wireHead(); wireDiarioModuleComunidad("gratitud","Gratitud",renderGratitud);
    return;
  }
  if(view==="actividades"){ diarioMedActividades(head, gratitudIcpMeds(), {}, wireHead, grRerender, "gratitud", grView); return; }
  if(view!=="descripcion" && !state.agradecimientoLoaded){
    var el = state.subscribeStartedAt ? (Date.now()-state.subscribeStartedAt) : 0;
    $("#main").innerHTML = head + loadingOrStuckCard("Gratitud", el<=10000); wireHead();
    var rb = $('#retry-db-load'); if(rb) rb.addEventListener('click', function(){ initDb(); });
    if(el<=10000) setTimeout(function(){ if(state.activeTab==="diario" && state.diarioSubtab==="gratitud" && !state.agradecimientoLoaded) renderGratitud(); }, 1500);
    return;
  }
  if(view==="inicio"){
    $("#main").innerHTML = head + grInicioHTML();
    wireHead(); wireGratitudInicioProgress(); wireDiarioInicioCarousels();
    return;
  }
  if(view!=="resultados") grUi().colEd = null;
  var body = view==="descripcion" ? grDescripcionHTML() : view==="registro" ? grRegistroHTML() : view==="fuentes" ? grFuentesHTML() : view==="resultados" ? grResultadosHTML() : grHoyHTML();
  $("#main").innerHTML = head + '<div class="val-page fz-page gr-page is-'+view+'">'+body+'</div>';
  wireHead(); wireGratitudMod();
}
function grSyncDraft(){
  var U = grUi(), wz = document.getElementById('gr-wz'); if(wz && U.ed) U.ed.draft = wz.value;
  var f = document.getElementById('gr-wzf'); if(f && U.ed) U.ed.fuente = f.value || null;
}
function grRerender(focusSel){
  var y = window.scrollY;
  renderGratitud();
  tvScrollNow(y);
  if(focusSel){ var f = document.querySelector(focusSel); if(f) try{ f.focus({preventScroll:true}); }catch(x){} }
}
function grGuardarPaso(){
  var U = grUi(), ed = U.ed, mem = grMem(), st = GR_MSTEP[ed.step], wz = document.getElementById('gr-wz'), v = ((wz && wz.value) || "").trim();
  if(!v){ tvToast(ed.step===0 ? "Escribe a quién o a qué estás agradecido" : ed.step===1 ? "Escribe qué cambió en tu vida para continuar" : "Escribe cómo vas a devolverlo"); return; }
  var x = ed.id ? grFind(ed.id) : null;
  if(ed.step>0 && !grPasoListo(x, ed.step)){ tvToast("Completa antes el paso anterior"); return; }
  if(!x){ x = {id:"g"+Date.now(), q:v, c:"", d:"", fuente:null, forma:null, estado:1, creado:ppNowISO(), log:[]}; grLogCh(x, "q", "creado", null, v); mem.reg.push(x); ed.id = x.id; }
  else if(x[st.k]!==v){ grLogCh(x, st.k, x[st.k] ? "editado" : "creado", x[st.k]||null, v); x[st.k] = v; }
  if(ed.step===0){ var fEl = document.getElementById('gr-wzf'), fu = (fEl && fEl.value) || null; if(fu!==x.fuente){ if(x.log.length>1 || ed.modo==="editar") grLogCh(x, "fuente", "cambiado", x.fuente, fu); x.fuente = fu; } }
  if(ed.step===2 && ed.forma!==undefined && ed.forma!==x.forma){ grLogCh(x, "forma", "cambiado", x.forma, ed.forma); x.forma = ed.forma; }
  grPersist(); ed.draft = null; delete ed.forma; delete ed.fuente;
  if(ed.modo==="nuevo" && ed.step<2){ ed.step++; tvToast(ed.step===1 ? "Ahora, ¿qué cambió en ti gracias a ello?" : "Último paso: cómo lo devuelves"); renderGratitud(); window.scrollTo(0, 0); return; }
  if(ed.modo==="editar"){ tvToast("Cambios guardados", "ok"); U.ed = null; renderGratitud(); window.scrollTo(0, 0); return; }
  U.recien = ed.id; U.ed = null; tvToast("¡Gratitud completa!", "ok");
  state.diarioModuleViewBySubtab["diarioSubtab:gratitud"] = "resultados";
  renderGratitud();
  setTimeout(function(){ var r = document.getElementById("gr-row-"+U.recien); if(r) r.scrollIntoView({behavior:"smooth", block:"center"}); }, 60);
}
function grAct(a, b, c){
  var mem = grMem(), ck = grCk(), U = grUi(), sel = '[data-gr="'+[a, b, c].filter(function(x){ return x!==undefined; }).join(':')+'"]', x;
  grSyncDraft();
  switch(a){
    case "tog":
      ck.q = ""; var i = ck.sel.indexOf(b);
      if(i>=0){ ck.sel.splice(i, 1); delete ck.d[b]; } else if(ck.sel.length<3) ck.sel.push(b);
      break;
    case "all": ck.all = b==="1"; break;
    case "s": case "e": (ck.d[b] = ck.d[b] || {t:""})[a] = +c; break;
    case "dias": U.diasAll = !U.diasAll; break;
    case "edit":
      var l = mem.logs.find(function(y){ return y.date===fzToday(); }); if(!l) break;
      state.grCk = ck = grCkNew(); ck.editing = true; ck.falta = l.falta || "";
      ck.sel = l.items.map(function(y){ return y.id; });
      l.items.forEach(function(y){ ck.d[y.id] = {t:y.t||"", s:y.s, e:y.e}; });
      break;
    case "save":
      if(!ck.sel.length || !ck.sel.every(function(id){ var d = ck.d[id]; return d && d.s && d.e; })) return;
      var hoy = fzToday();
      mem.logs = mem.logs.filter(function(y){ return y.date!==hoy; });
      mem.logs.push({date:hoy, items:ck.sel.map(function(id){ var d = ck.d[id]; return {id:id, t:String(d.t||"").trim(), s:d.s, e:d.e}; }), falta:String(ck.falta||"").trim() || null});
      mem.logs.sort(function(p, q){ return p.date<q.date ? -1 : p.date>q.date ? 1 : 0; });
      grPersist(); state.grCk = grCkNew(); tvToast("Registro guardado", "ok");
      renderGratitud(); window.scrollTo(0, 0); return;
    case "paso": grGuardarPaso(); return;
    case "edclose": U.ed = null; break;
    case "forma":
      var xx = U.ed && U.ed.id ? grFind(U.ed.id) : null, cur = U.ed.forma!==undefined ? U.ed.forma : (xx ? xx.forma : null);
      U.ed.forma = cur===b ? null : b; break;
    case "est":
      x = grFind(b); var e = +c; if(!x || (x.estado||1)===e) break;
      grLogCh(x, "estado", "cambiado", x.estado||1, e); x.estado = e; grPersist();
      tvToast(e===2 ? "¡Gratitud expresada!" : e===3 ? "¡Gratitud devuelta!" : "Marcada como pendiente", "ok"); break;
    case "delreg":
      if(U.delPend!==b){ U.delPend = b; break; }
      mem.reg = mem.reg.filter(function(y){ return y.id!==b; }); U.delPend = null; grPersist(); tvToast("Gratitud eliminada"); break;
    case "tcarta": U.cartaOpen[b] = !U.cartaOpen[b]; break;
    case "thist": U.histOpen[b] = !U.histOpen[b]; break;
    case "vercarta":
      U.cartaOpen[b] = true; renderGratitud();
      var row = document.getElementById('gr-row-'+b); if(row) row.scrollIntoView({block:"center"}); return;
    case "copiar":
      var t = document.getElementById('gr-carta-'+b); if(!t) return;
      try{ navigator.clipboard.writeText(t.value).then(function(){ tvToast("Carta copiada", "ok"); }, function(){ t.select(); tvToast("Selecciona y copia el texto"); }); }catch(err){ t.select(); tvToast("Selecciona y copia el texto"); }
      return;
    case "celled": U.colEd = {id:b, k:c}; grRerender('#gr-ce-'+b+'-'+c); return;
    case "cellcancel": U.colEd = null; break;
    case "cellsave":
      x = grFind(b); var ta = document.getElementById('gr-ce-'+b+'-'+c), v = ((ta && ta.value) || "").trim(), si = GR_MSTEP.findIndex(function(s){ return s.k===c; });
      if(!x) break;
      if(!v){ tvToast("Este campo no puede quedar vacío"); return; }
      if(!grPasoListo(x, si)){ tvToast("Completa antes el paso anterior"); return; }
      if(x[c]!==v){ grLogCh(x, c, x[c] ? "editado" : "creado", x[c]||null, v); x[c] = v; grPersist(); tvToast("Cambio guardado", "ok"); }
      U.colEd = null; break;
    case "sort": state.grSort = b; break;
  }
  grRerender(sel);
}
function wireGratitudMod(){
  var root = document.querySelector('.gr-page'); if(!root) return;
  root.querySelectorAll('[data-gr]').forEach(function(btn){ btn.addEventListener('click', function(){
    var p = btn.getAttribute('data-gr').split(':'); grAct(p[0], p[1], p[2]);
  }); });
  var q = root.querySelector('#gr-q');
  if(q) q.addEventListener('input', function(){
    grCk().q = q.value;
    var box = document.getElementById('gr-chips-box'); if(box){ box.innerHTML = grChipsListHTML(); box.querySelectorAll('[data-gr]').forEach(function(btn){ btn.addEventListener('click', function(){ var p = btn.getAttribute('data-gr').split(':'); grAct(p[0], p[1], p[2]); }); }); }
  });
  root.querySelectorAll('[data-gr-t]').forEach(function(inp){ inp.addEventListener('input', function(){ var id = inp.getAttribute('data-gr-t'); (grCk().d[id] = grCk().d[id] || {t:""}).t = inp.value; }); });
  var fa = root.querySelector('#gr-falta'); if(fa) fa.addEventListener('input', function(){ grCk().falta = fa.value; });
}
function grDiasCount(){ return grMem().logs.length; }


/* =====================================================================
   Tareas diarias → Abundancia: mentalidad de abundancia (v1.0, paquete «the-value-abundancia»)
   12 ámbitos en 3 grupos y 12 acciones (8 de abundancia, 4 de escasez). Hoy: 1–2 ámbitos, cómo se vio
   al principio (v0), qué se hizo (a) y cómo se ve después (v1). Registro (cambio de creencia):
   Escasez que siento (+ intensidad 0–10) → Lo que sí tengo → Lo que voy a hacer, en orden obligatorio
   y con historial. Nota diaria = 50 % v0 + 50 % v1, −1 si la acción fue de escasez.
   Datos (privados): config/abundancia = {logs:[{date,items:[{id,t,v0,a,v1}],manana}],
   reg:[{id,int,amb,acc,estado,creado,q,c,d,log:[...]}], intents:{}, updatedAt}.
   Los id son los del catálogo: no cambiarlos. Las afirmaciones antiguas (affirmationsRead) se conservan.
   Prefijo abm/ABM_ para no chocar con AB_* (otro código de la app).
   ===================================================================== */
var ABM_TABS = [{id:"inicio", label:"Inicio"}, {id:"descripcion", label:"Descripción"}, {id:"actividades", label:"Meditaciones"}, {id:"registro", label:"Registro"}, {id:"hoy", label:"Tareas diarias"}, {id:"ambitos", label:"Mis ámbitos"}, {id:"resultados", label:"Resultados"}];
var ABM_ANALISIS = ["ambitos", "resultados"];
var ABM_GRUPOS = {"rec": {"n": "Recursos", "col": "#a8842c"}, "per": {"n": "Personas", "col": "#b5652a"}, "pos": {"n": "Posibilidades", "col": "#2f6f62"}};
var ABM_AMBITOS = [{"id": "dinero", "g": "rec", "n": "Dinero", "desc": "Ingresos, ahorro, gastos y lo que puedes hacer con tu dinero.", "esc": "«Nunca hay suficiente dinero.»", "abu": "El dinero es una herramienta: puedo aprender a ganarlo, cuidarlo y usarlo para lo que importa.", "preg": "¿Qué puedo hacer con lo que sí tengo hoy?", "paso": "Anota tres formas en las que hoy podrías crear valor para otros."}, {"id": "tiempo", "g": "rec", "n": "Tiempo", "desc": "Tus horas, tu agenda y cómo las repartes.", "esc": "«No tengo tiempo para nada.»", "abu": "Tengo 24 horas como todos: puedo elegir a qué dárselas.", "preg": "¿Qué es lo importante que sí cabe hoy?", "paso": "Elige una cosa que no harás hoy para dar ese tiempo a algo que importa."}, {"id": "energia", "g": "rec", "n": "Energía y salud", "desc": "Tu cuerpo, tu descanso y tu vitalidad.", "esc": "«Estoy agotado, no puedo con más.»", "abu": "Puedo recargar: descansar también es invertir.", "preg": "¿Qué me daría energía en vez de quitármela?", "paso": "Haz una pausa de 10 minutos sin pantallas."}, {"id": "conocimiento", "g": "rec", "n": "Conocimiento", "desc": "Lo que sabes y lo que puedes aprender.", "esc": "«No sé lo suficiente para hacerlo.»", "abu": "Todo lo que necesito saber se puede aprender, y lo que sé puede servir a otros.", "preg": "¿Qué podría aprender esta semana para avanzar?", "paso": "Pregunta a alguien que sepa más que tú."}, {"id": "amor", "g": "per", "n": "Amor y relaciones", "desc": "Afecto, pareja, amistad y compañía.", "esc": "«Nadie me va a querer como necesito.»", "abu": "El afecto crece cuanto más se da.", "preg": "¿A quién puedo dar hoy el cariño que me gustaría recibir?", "paso": "Dedica atención plena a alguien durante 15 minutos."}, {"id": "reconocimiento", "g": "per", "n": "Reconocimiento", "desc": "Que valoren lo que haces y quién eres.", "esc": "«Nadie valora lo que hago.»", "abu": "Puedo reconocer mi valor y reconocer el de otros: el reconocimiento no se gasta.", "preg": "¿Qué he hecho bien hoy, aunque nadie lo haya visto?", "paso": "Reconoce en voz alta el trabajo de otra persona."}, {"id": "exito_otros", "g": "per", "n": "El éxito de los demás", "desc": "Cómo vives que a otros les vaya bien.", "esc": "«Si a él le va bien, a mí me queda menos.»", "abu": "El éxito de otros me enseña que es posible, y puede abrirme puertas.", "preg": "¿Qué puedo aprender de quien lo ha conseguido?", "paso": "Felicita de verdad a alguien por un logro."}, {"id": "colaboracion", "g": "per", "n": "Colaborar o competir", "desc": "Trabajo en equipo, socios, competencia.", "esc": "«Si comparto mi idea, me la roban.»", "abu": "Juntos se crea un pastel más grande para todos.", "preg": "¿Con quién podría crear algo que ninguno haría solo?", "paso": "Propón a alguien una colaboración pequeña."}, {"id": "oportunidades", "g": "pos", "n": "Oportunidades", "desc": "Puertas que se abren o que podrías abrir.", "esc": "«Las buenas oportunidades ya las cogieron otros.»", "abu": "Las oportunidades se crean: cada problema es una posibilidad.", "preg": "¿Qué problema a mi alrededor podría resolver?", "paso": "Escribe tres problemas que veas y una idea para cada uno."}, {"id": "clientes", "g": "pos", "n": "Clientes y negocio", "desc": "Ventas, clientes, mercado y competencia.", "esc": "«No hay clientes para todos.»", "abu": "Hay muchas personas que necesitan lo que ofrezco; mi trabajo es llegar a ellas y servirlas bien.", "preg": "¿A quién más podría ayudar lo que hago?", "paso": "Contacta con un cliente para preguntarle qué más necesita."}, {"id": "talento", "g": "pos", "n": "Tu talento", "desc": "Tus capacidades y lo que puedes aportar.", "esc": "«No soy lo bastante bueno.»", "abu": "Tengo capacidades que puedo desarrollar y compartir.", "preg": "¿Qué sé hacer que a otros les cuesta?", "paso": "Ofrece tu ayuda en algo que se te dé bien."}, {"id": "futuro", "g": "pos", "n": "El futuro", "desc": "Lo que esperas que venga.", "esc": "«Lo que viene será peor.»", "abu": "El futuro se construye con lo que hago hoy.", "preg": "¿Qué pequeño paso de hoy mejora mi mañana?", "paso": "Escribe una cosa que harás hoy por tu yo de dentro de un año."}];
var ABM_ACC = [{"id": "compartir", "tipo": "abundancia", "n": "Compartí", "def": "Di lo que tenía (conocimiento, tiempo, recursos) sin miedo a quedarme sin ello."}, {"id": "colaborar", "tipo": "abundancia", "n": "Colaboré", "def": "Busqué un beneficio para los dos en vez de competir."}, {"id": "celebrar", "tipo": "abundancia", "n": "Celebré el éxito de otro", "def": "Me alegré de verdad de que a alguien le fuera bien."}, {"id": "invertir", "tipo": "abundancia", "n": "Invertí en crecer", "def": "Dediqué tiempo o dinero a aprender o mejorar."}, {"id": "pedir", "tipo": "abundancia", "n": "Pedí ayuda", "def": "Pedí lo que necesitaba, confiando en que hay para todos."}, {"id": "crear", "tipo": "abundancia", "n": "Creé valor", "def": "Propuse, construí o resolví algo útil para otros."}, {"id": "agradecer", "tipo": "abundancia", "n": "Agradecí lo que tengo", "def": "Me fijé en lo que sí tengo en vez de en lo que falta."}, {"id": "dar", "tipo": "abundancia", "n": "Di sin esperar", "def": "Ayudé o regalé algo sin esperar nada a cambio."}, {"id": "guardar", "tipo": "escasez", "n": "Me lo guardé por miedo", "def": "No compartí por miedo a quedarme sin ello.", "cuando": "Guardar por miedo protege un momento, pero cierra puertas. Prueba a compartir algo pequeño."}, {"id": "comparar", "tipo": "escasez", "n": "Me comparé o compití", "def": "Viví al otro como rival en vez de como posible aliado.", "cuando": "Compararte te quita energía. Pregúntate qué puedes aprender de esa persona."}, {"id": "evitar", "tipo": "escasez", "n": "No me arriesgué por miedo a perder", "def": "Dejé pasar algo por miedo a perder lo que tengo.", "cuando": "El miedo a perder es normal. Busca un paso pequeño con poco riesgo."}, {"id": "criticar", "tipo": "escasez", "n": "Critiqué el éxito ajeno", "def": "Le quité valor a lo que otro consiguió.", "cuando": "Criticar el éxito ajeno suele esconder deseo. Pregúntate qué quieres tú."}];
var ABM_VISTA = ["No hay suficiente", "Falta", "Justo", "Hay bastante", "Hay para todos"];
var ABM_GRUPO_ORDER = Object.keys(ABM_GRUPOS);
var ABM_AM = {}; ABM_AMBITOS.forEach(function(a){ ABM_AM[a.id] = a; });
var ABM_AC = {}; ABM_ACC.forEach(function(a){ ABM_AC[a.id] = a; });
var ABM_ABU = ABM_ACC.filter(function(a){ return a.tipo==="abundancia"; });
var ABM_P = {K:2, PRIOR:5.5, HALF:30, PEN:1, AVISO:0.35};
var ABM_REG_G = {1:[7,1], 2:[8.5,1.5], 3:[10,1.5]};
var ABM_CLS = {bien:["Ves abundancia","is-fort"], camino:["En transición","is-eme"], cuesta:["Manda la escasez","is-des"], none:["Sin datos","is-none"]};
var ABM_COL = {q:"#a8842c", c:"#6a5a9e", d:"#2f6f62"};
var ABM_MSTEP = [
  {k:"q", n:"Escasez que siento", col:ABM_COL.q, q:"¿Dónde sientes que no hay suficiente?", d:"Escribe la creencia tal como la piensas, sin juzgarla. Ponerle nombre es el primer paso para salir del túnel.", hint:"Ej.: no hay clientes suficientes para mi negocio en esta zona", next:"Guardar y mirar lo que sí tengo"},
  {k:"c", n:"Lo que sí tengo", col:ABM_COL.c, q:"¿Qué sí tienes y qué podrías crear?", d:"Sal del túnel: recursos, personas, capacidades, contactos y posibilidades que ves cuando miras más allá de lo que falta.", hint:"Ej.: clientes contentos que me recomiendan, redes sociales que apenas uso y la idea de nuevos servicios", next:"Guardar y decidir qué haré"},
  {k:"d", n:"Lo que voy a hacer", col:ABM_COL.d, q:"¿Qué vas a hacer, crear o compartir?", d:"Una acción concreta, con fecha si puedes. Elige qué tipo de acción de abundancia es.", hint:"Ej.: pediré a 5 clientes que me recomienden y crearé un servicio nuevo antes de fin de mes", next:"Guardar mi cambio de creencia"}
];
var ABM_EST_LBL = ["Pendiente","En marcha","Hecho"];
var ABM_CAMPO = {int:"Intensidad de la escasez", q:"Escasez que siento", c:"Lo que sí tengo", d:"Lo que voy a hacer", amb:"Ámbito", acc:"Tipo de acción", estado:"Estado"};
var ABM_TIPO = {creado:"definido", editado:"editado", cambiado:"cambiado"};

/* ---- Datos ---- */
function abmMem(){
  var m = state.abundanciaMod = state.abundanciaMod || {};
  if(!Array.isArray(m.logs)) m.logs = [];
  if(!Array.isArray(m.reg)) m.reg = [];
  if(!m.intents || typeof m.intents!=="object") m.intents = {};
  m.reg.forEach(function(x){ x.log = x.log||[]; });
  return m;
}
function abmHasData(){ var m = abmMem(); return m.logs.length>0 || m.reg.length>0; }
function abmPersist(){
  var m = abmMem(); m.updatedAt = nowISO();
  state.abundanciaModLocalAt = Date.now();
  if(state.db) uDoc("config/abundancia").set(JSON.parse(JSON.stringify(m))).catch(function(x){ console.error("abundancia write failed", x); });
}
function abmUi(){ return state.abmUi = state.abmUi || {ed:null, histOpen:{}, creeOpen:{}, delPend:null, recien:null, colEd:null}; }
function abmCkNew(){ return {sel:[], d:{}, q:"", all:false, manana:"", editing:false}; }
function abmCk(){ return state.abmCk = state.abmCk || abmCkNew(); }
function abmCompleta(x){ return !!(x.q && x.c && x.d); }
function abmUltimo(x){ return (x.log && x.log.length) ? x.log.slice().sort(function(a, b){ return a.f<b.f ? 1 : -1; })[0].f : x.creado; }
function abmLogCh(x, campo, tipo, antes, despues){ x.log.push({f:ppNowISO(), campo:campo, tipo:tipo, antes:antes==null?null:antes, despues:despues==null?null:despues}); }
function abmPasoListo(x, i){ return i===0 || (i===1 && x && !!x.q) || (i===2 && x && !!x.q && !!x.c); }
function abmFind(id){ return abmMem().reg.find(function(y){ return y.id===id; }); }
function abmIntCol(n){ return n>=7 ? "#c0392b" : n>=4 ? "#c89b2c" : "var(--accent)"; }

/* ---- Motor (mismo cálculo que logica/motor.js) ---- */
function abmNota(it){ var a = ABM_AC[it.a]; return Math.min(10, Math.max(1, .5*fzTo10(it.v0) + .5*fzTo10(it.v1) - (a && a.tipo==="escasez" ? ABM_P.PEN : 0))); }
function abmCompute(){
  var mem = abmMem(), hoy = fzToday(), o = {}, ac = {}, r30 = 0, esc30 = 0, v0s = 0, v1s = 0;
  ABM_AMBITOS.forEach(function(a){ o[a.id] = {sw:0,sg:0,n:0,f30:0}; });
  ABM_ACC.forEach(function(a){ ac[a.id] = 0; });
  mem.logs.forEach(function(l){
    var ago = fzDaysAgo(l.date, hoy), w = Math.pow(.5, ago/ABM_P.HALF);
    (l.items||[]).forEach(function(it){ var x = o[it.id]; if(!x) return; var g = abmNota(it);
      x.sw += w; x.sg += w*g; x.n++;
      if(ago<30){ x.f30++; r30++; v0s += it.v0; v1s += it.v1; if(ac[it.a]!==undefined) ac[it.a]++; if(ABM_AC[it.a] && ABM_AC[it.a].tipo==="escasez") esc30++; } });
  });
  mem.reg.forEach(function(r){ if(!abmCompleta(r) || !o[r.amb]) return; var gw = ABM_REG_G[r.estado||1], x = o[r.amb]; x.sw += gw[1]; x.sg += gw[1]*gw[0]; x.n += 1; });
  var ambitos = ABM_AMBITOS.map(function(a){ var x = o[a.id], C = (x.sg + ABM_P.K*ABM_P.PRIOR)/(x.sw + ABM_P.K);
    return Object.assign({}, a, {C:C, ev:x.n, f30:x.f30, cls: x.n<1 ? "none" : C>=7 ? "bien" : C>=5 ? "camino" : "cuesta", conf: x.n<3 ? "Hipótesis" : (x.n<8 ? "En observación" : "Confirmada")}); });
  return {ambitos:ambitos, r30:r30, esc30:esc30, v0:r30 ? v0s/r30 : 0, v1:r30 ? v1s/r30 : 0, acciones:ac};
}
function abmIndice(A){ var w = A.filter(function(a){ return a.ev>=1; }); if(!w.length) return null; var s = 0, b = 0; w.forEach(function(a){ s += a.C*(a.f30+1); b += a.f30+1; }); return s/b; }
function abmStreak(){
  var set = {}; abmMem().logs.forEach(function(l){ set[l.date] = 1; });
  var d = new Date(), s = 0; if(!set[toISO(d)]) d.setDate(d.getDate()-1);
  while(set[toISO(d)]){ s++; d.setDate(d.getDate()-1); }
  return s;
}
function abmHabituales(){
  var n = {}; abmMem().logs.forEach(function(l){ (l.items||[]).forEach(function(i){ n[i.id] = (n[i.id]||0)+1; }); });
  var top = Object.keys(n).filter(function(id){ return ABM_AM[id]; }).sort(function(a, b){ return n[b]-n[a]; }).slice(0, 8);
  ["dinero","tiempo","clientes","exito_otros","reconocimiento","oportunidades","talento","colaboracion"].forEach(function(id){ if(top.length<8 && top.indexOf(id)<0 && ABM_AM[id]) top.push(id); });
  return top;
}
function abmCreencia(x){
  function s(t){ return String(t).replace(/[.]$/, ""); }
  function cap(t){ return t.charAt(0).toUpperCase()+t.slice(1); }
  return "Antes pensaba: "+cap(s(x.q))+".\nAhora veo que: "+cap(s(x.c))+".\nPor eso voy a: "+emLow(s(x.d))+".";
}

/* ---- Cabecera ---- */
function abmView(){
  var v = diarioModuleView();
  if(v!=="comunidad" && ABM_TABS.every(function(t){ return t.id!==v; })) v = "inicio";
  return v;
}
function abmTabLabel(id){ var t = ABM_TABS.find(function(x){ return x.id===id; }); return t ? t.label : ""; }
function abmHeadHTML(view){
  var inAn = ABM_ANALISIS.indexOf(view)>=0;
  var where = view==="inicio" || view==="comunidad" ? '' : ' · '+(inAn ? 'Biblioteca › ' : '')+esc(abmTabLabel(view));
  function tab(t){ return '<button type="button" class="text-tab'+(view===t.id?' active':'')+'" data-diario-module-tab="'+t.id+'" role="tab" aria-selected="'+(view===t.id)+'">'+esc(t.label)+'</button>'; }
  var main = ABM_TABS.filter(function(t){ return ABM_ANALISIS.indexOf(t.id)<0; }).map(tab).join('');
  var dd = '<div class="fz-dd'+(inAn?' is-active':'')+'">'+
      '<button type="button" class="text-tab fz-dd-btn'+(inAn?' active':'')+'" data-fz-dd aria-haspopup="true" aria-expanded="false">Biblioteca '+iconSVG('chevronDown',13)+'</button>'+
      '<div class="fz-dd-menu" role="menu">'+ABM_ANALISIS.map(function(id){
        return '<button type="button" role="menuitem" class="fz-dd-item'+(view===id?' is-on':'')+'" data-diario-module-tab="'+id+'">'+esc(abmTabLabel(id))+'</button>';
      }).join('')+'</div>'+
    '</div>';
  return '<div class="card icp-greeting-card">'+
    '<div class="row between" style="align-items:flex-start;gap:14px;">'+
      '<div><h1 class="icp-greeting-title">Hola, '+esc(profileDisplayName())+'</h1>'+
        '<p class="sub fz-where" style="margin:6px 0 0;">Estás en <b>Abundancia</b>'+where+'</p></div>'+
      '<div class="row" style="gap:8px;align-items:center;flex:none;">'+
        '<button type="button" class="icp-head-cta-info icp-comunidad-btn" data-diario-module-tab="comunidad" aria-label="Comunidad" title="Comunidad">'+iconSVG('users',14)+'</button>'+
        '<span class="icp-streak-pill">'+iconSVG('flame',14)+'<span>'+tvDaysLabel(diarioStreakDays())+' de racha</span></span>'+
      '</div>'+
    '</div>'+
    '<div class="text-tabs val-tabs fz-tabs" style="padding:0;margin-top:18px;" role="tablist" aria-label="Abundancia">'+main+dd+'</div>'+
  '</div>';
}
function abmKpisHTML(R){
  var idx = abmIndice(R.ambitos);
  return '<div class="val-kpis fz-kpis">'+
    '<div><b>'+abmStreak()+'</b><span>días seguidos</span></div>'+
    '<div><b>'+abmMem().logs.length+'</b><span>registros</span></div>'+
    '<div><b>'+abmMem().reg.length+'</b><span>cambios de creencia</span></div>'+
    '<div><b>'+(idx ? fzNum(idx) : '—')+'</b><span>índice de abundancia</span></div>'+
  '</div>';
}

/* ---- Inicio ---- */
var ABM_INICIO_CARDS = [
  {id:"descripcion", label:"Descripción", icon:"info", color:"#F7B98A"},
  {id:"actividades", label:"Meditaciones", icon:"play", color:"#F5A66E"},
  {id:"registro", label:"Registro", icon:"sparkles", color:"#F09A5B"},
  {id:"hoy", label:"Tareas diarias", icon:"edit", color:"#EC8A45"},
  {id:"ambitos", label:"Mis ámbitos", icon:"target", color:"#E57B30"},
  {id:"resultados", label:"Resultados", icon:"trophy", color:"#E0701F"}
];
function abmInicioHTML(){
  var R = abmCompute(), todayLog = abmMem().logs.find(function(l){ return l.date===fzToday(); });
  var cards = abmInicioCardsHTML();
  var pend = abmMem().reg.filter(function(r){ return abmCompleta(r) && (r.estado||1)===1; });
  var next = !todayLog ? {t:'Tu registro de hoy', d:'En menos de un minuto: dónde notaste escasez o abundancia, cómo lo viste, qué hiciste y cómo lo ves ahora.', go:'hoy', b:'Registrar hoy'}
    : !abmMem().reg.length ? {t:'Transforma una creencia de escasez', d:'En «Registro»: dónde sientes que no hay suficiente, qué sí tienes y qué vas a hacer.', go:'registro', b:'Ir a Registro'}
    : pend.length ? {t:'Pendiente de hacer', d:'Tienes '+(pend.length===1 ? 'un cambio' : pend.length+' cambios')+' de creencia sin empezar. Ya sabes qué hacer.', go:'resultados', b:'Ver en Resultados'}
    : {t:'Registro de hoy completado', d:'Mira cuánto cambia tu mirada al actuar y dónde manda todavía la escasez.', go:'resultados', b:'Ver mis resultados'};
  return diarioInicioCarouselHTML(cards, "abundancia")+
    '<div class="val-page fz-page"><section class="card fz-next">'+
      '<div class="fz-next-t"><h3>'+esc(next.t)+'</h3><p class="sub">'+esc(next.d)+'</p></div>'+
      '<button type="button" class="btn primary" data-diario-module-tab="'+next.go+'">'+esc(next.b)+'</button>'+
    '</section>'+
    '<section class="card">'+abmKpisHTML(R)+'</section></div>';
}

/* ---- Descripción ---- */
function abmDescripcionHTML(){
  function step(n, t, d, go){ return '<li class="fz-step"><span class="val-step-n">'+n+'</span><div><b>'+esc(t)+'</b><p class="sub">'+esc(d)+'</p><button type="button" class="fz-link" data-diario-module-tab="'+go+'">Ir a '+esc(t)+' '+iconSVG('chevronRight',13)+'</button></div></li>'; }
  function cls(c, t, d){ return '<div class="fz-res '+c+'"><b>'+esc(t)+'</b><p>'+esc(d)+'</p></div>'; }
  return '<section class="card val-hero">'+
      '<h2 class="val-hero-t">De «no hay suficiente» a «puedo crear más»</h2>'+
      '<p>La mentalidad de escasez ve la vida como un pastel fijo: si otro coge más, a ti te queda menos. La de abundancia ve lo que sí hay y lo que se puede crear, se alegra del éxito ajeno y prefiere compartir y colaborar. No se trata de pensar en positivo ni de esperar que el dinero llegue solo: se trata de mirar más allá de lo que falta y actuar.</p>'+
      '<div class="val-hero-stats"><div><b>12</b><span>ámbitos</span></div><div><b>12</b><span>acciones</span></div><div><b>1 min</b><span>al día</span></div></div>'+
      '<button type="button" class="btn primary" data-diario-module-tab="hoy">'+iconSVG('play',14)+'<span>'+(abmHasData() ? 'Seguir' : 'Empezar')+'</span></button>'+
    '</section>'+
    '<section class="card"><h3>Cambiar una creencia tiene tres pasos</h3><p class="sub"><b>Nombrar</b> la escasez que sientes, <b>mirar lo que sí tienes</b> y lo que podrías crear, y <b>decidir qué harás</b>. Lo que cambia tu mentalidad no es repetir frases, sino actuar.</p>'+
      '<div class="pp-legend">'+ABM_MSTEP.map(function(s, i){ return '<span><i style="background:'+s.col+'"></i>'+(i+1)+'. '+esc(s.n)+'</span>'; }).join('<span class="pp-arrow">→</span>')+'</div></section>'+
    '<div class="val-desc-grid">'+
      '<section class="card"><h3>Qué vas a hacer</h3><ol class="fz-steps">'+
        step(1, "Registro", "Cuando una creencia de escasez te frene: escribe dónde sientes que no hay suficiente, qué sí tienes y qué podrías crear, y qué vas a hacer. Tres pasos, en orden.", "registro")+
        step(2, "Tareas diarias", "En menos de un minuto: elige dónde notaste escasez o abundancia, cómo lo viste, qué hiciste y cómo lo ves ahora.", "hoy")+
        step(3, "Mis ámbitos", "Tus 12 ámbitos (dinero, tiempo, clientes, el éxito de otros…) con una nota de 1 a 10.", "ambitos")+
        step(4, "Resultados", "Tus cambios de creencia en tres columnas, cuánto cambia tu mirada al actuar y dónde manda todavía la escasez.", "resultados")+
      '</ol></section>'+
      '<section class="card"><h3>Qué significan tus resultados</h3>'+
        cls("is-fort", "Ves abundancia", "En este ámbito ves posibilidades y actúas compartiendo, colaborando o creando.")+
        cls("is-eme", "En transición", "A veces ves posibilidades; otras te atrapa el «no hay suficiente».")+
        cls("is-learn", "Manda la escasez", "Aquí el miedo a que falte decide por ti. Es tu mayor margen de cambio.")+
        cls("is-dorm", "Acciones de escasez", "Guardarte las cosas por miedo, compararte, no arriesgarte o criticar el éxito ajeno son reacciones normales. La app te ayudará a ver cuándo se repiten.")+
        '<p class="sub" style="margin-top:10px;">Al principio verás muchas «hipótesis»: es normal. Con los días, los resultados se confirman.</p>'+
      '</section>'+
    '</div>'+
    '<section class="card"><h3>Los 12 ámbitos</h3><div class="fz-doms">'+ABM_GRUPO_ORDER.map(function(k){ var g = ABM_GRUPOS[k]; return '<div class="fz-dom-card"><span class="fz-dot" style="background:'+g.col+'"></span><div><b>'+esc(g.n)+'</b><span>'+esc(ABM_AMBITOS.filter(function(a){ return a.g===k; }).map(function(a){ return a.n; }).join(", "))+'</span></div></div>'; }).join('')+'</div></section>'+
    '<section class="card"><h3>Ten en cuenta</h3><ul class="val-list is-muted">'+
      '<li>Pensar en riqueza no la atrae. Lo que cambia las cosas es lo que haces.</li>'+
      '<li>Si te falta dinero o apoyo de verdad, no es un problema de mentalidad: busca ayuda práctica.</li>'+
      '<li>Desconfía de quien te prometa hacerte rico rápido.</li>'+
      '<li>Tus respuestas son privadas: solo las ves tú.</li>'+
      '<li>Si te sientes desbordado, habla con un profesional. Si en algún momento piensas en hacerte daño, llama al <b>024</b> (gratuito, 24 horas). En una emergencia, al <b>112</b>.</li>'+
    '</ul></section>';
}

/* ---- Registro ---- */
function abmEscala10HTML(sel){
  var b = '';
  for(var n=0; n<=10; n++) b += '<button type="button" class="abm-s10-b'+(sel===n?' is-on':'')+'" style="'+(sel===n?'background:'+abmIntCol(n)+';border-color:'+abmIntCol(n)+';':'')+'" data-abm="int:'+n+'" aria-pressed="'+(sel===n)+'">'+n+'</button>';
  return '<div class="abm-s10">'+b+'</div><div class="abm-s10l"><span>0 · Nada</span><span>5 · Bastante</span><span>10 · Total</span></div>';
}
function abmRegistroHTML(){
  var U = abmUi(), M = abmMem().reg;
  if(!U.ed) U.ed = {id:null, step:0, modo:"nuevo"};
  var ed = U.ed, x = ed.id ? abmFind(ed.id) : null;
  if(ed.id && !x){ U.ed = ed = {id:null, step:0, modo:"nuevo"}; }
  var st = ABM_MSTEP[ed.step];
  var h = '<section class="card"><h3>Tu registro de cambios de creencia</h3><p class="sub">La escasez estrecha la mirada: solo ves lo que falta. Aquí la transformas en tres pasos: <b>nombras</b> la escasez que sientes, <b>miras lo que sí tienes</b> y lo que podrías crear, y <b>decides qué harás</b>. Lo que cambia tu mentalidad no es repetir frases, sino actuar.</p>'+
    '<div class="pp-legend">'+ABM_MSTEP.map(function(s, i){ return '<span><i style="background:'+s.col+'"></i>'+(i+1)+'. '+esc(s.n)+'</span>'; }).join('<span class="pp-arrow">→</span>')+'</div></section>';
  h += '<section class="card pp-wz" style="border-top:4px solid '+st.col+'">'+
    '<div class="pp-steps">'+ABM_MSTEP.map(function(s, i){
      var hecho = x && x[s.k], act = i===ed.step, ok = abmPasoListo(x, i);
      return '<span class="pp-step'+(act?' is-act':hecho?' is-done':'')+'" style="'+(act?'background:'+s.col+';':'')+'">'+(hecho && !act ? '✓ ' : ok ? '' : '🔒 ')+(i+1)+'. '+esc(s.n)+'</span>';
    }).join('')+'</div>'+
    '<span class="fz-stepk" style="color:'+st.col+'">'+(!ed.id ? 'Nuevo cambio · ' : '')+'Paso '+(ed.step+1)+' de 3 · '+esc(st.n)+(ed.modo==="editar" ? ' · editando' : '')+'</span>'+
    '<h3>'+esc(st.q)+'</h3><p class="sub">'+esc(st.d)+'</p>';
  if(ed.step>=1) h += '<div class="fz-res" style="border-left-color:'+ABM_COL.q+'"><div class="fz-lbl" style="margin-top:0">Escasez que siento'+(x.int!=null ? ' · '+x.int+'/10' : '')+'</div><p>'+esc(x.q)+'</p></div>';
  if(ed.step>=1 && x.amb && ABM_AM[x.amb]) h += '<p class="em-msg"><b>Otra mirada posible:</b> '+esc(ABM_AM[x.amb].abu)+'</p>';
  if(ed.step>=2) h += '<div class="fz-res" style="border-left-color:'+ABM_COL.c+';margin-top:8px"><div class="fz-lbl" style="margin-top:0">Lo que sí tengo</div><p>'+esc(x.c)+'</p></div>';
  var val = ed.draft!=null ? ed.draft : (x ? x[st.k] : "");
  h += '<textarea class="fz-input pp-ta" id="abm-wz" rows="3" placeholder="'+esc(st.hint)+'">'+esc(val||"")+'</textarea>';
  if(ed.step===0){
    var ai = ed.int!==undefined ? ed.int : (x && x.int!=null ? x.int : null);
    var aSel = ed.amb!==undefined ? ed.amb : (x ? x.amb : null);
    h += '<p class="fz-q">¿Cuánta escasez sientes, de 0 a 10?</p>'+abmEscala10HTML(ai);
    h += '<select class="fz-input" id="abm-wza" style="margin-top:12px;"><option value="">¿En qué ámbito? (opcional)</option>'+ABM_GRUPO_ORDER.map(function(k){ return '<optgroup label="'+esc(ABM_GRUPOS[k].n)+'">'+ABM_AMBITOS.filter(function(a){ return a.g===k; }).map(function(a){ return '<option value="'+a.id+'"'+(aSel===a.id?' selected':'')+'>'+esc(a.n)+'</option>'; }).join('')+'</optgroup>'; }).join('')+'</select>';
  }
  if(ed.step===2){
    var ac = ed.acc!==undefined ? ed.acc : (x ? x.acc : null);
    h += '<p class="fz-q">Tipo de acción (opcional)</p><div class="fz-chips">'+ABM_ABU.map(function(c){ var on = ac===c.id; return '<button type="button" class="val-fchip fz-chip'+(on?' is-on':'')+'" title="'+esc(c.def)+'" data-abm="acc:'+c.id+'" aria-pressed="'+on+'">'+esc(c.n)+'</button>'; }).join('')+'</div>'+
      (ac && ABM_AC[ac] ? '<p class="sub" style="margin-top:8px;">'+esc(ABM_AC[ac].def)+'</p>' : '');
  }
  h += '<div class="row" style="gap:8px;margin-top:14px;flex-wrap:wrap;"><button type="button" class="btn primary" style="background:'+st.col+';border-color:'+st.col+'" data-abm="paso:0">'+esc(ed.modo==="editar" ? "Guardar cambios" : st.next)+'</button>'+
    (ed.id ? '<button type="button" class="btn" data-abm="edclose:0">'+(ed.modo==="editar" ? 'Cancelar' : 'Terminar más tarde')+'</button>' : '')+'</div>';
  if(ed.modo==="nuevo" && ed.step===2) h += '<p class="sub" style="margin-top:8px;">Este paso se habilita solo cuando has mirado lo que sí tienes.</p>';
  h += '</section>';
  if(M.length) h += '<p class="sub" style="text-align:center;">Tus cambios de creencia guardados están en <button type="button" class="fz-link" data-diario-module-tab="resultados">Biblioteca › Resultados</button>.</p>';
  return h;
}

/* ---- Hoy ---- */
function abmChipsListHTML(){
  var ck = abmCk();
  function chip(a){ var on = ck.sel.indexOf(a.id)>=0; return '<button type="button" class="val-fchip fz-chip'+(on?' is-on':'')+'" data-abm="tog:'+a.id+'"'+(!on && ck.sel.length>=2?' disabled':'')+' aria-pressed="'+on+'"><span class="fz-dot" style="background:'+ABM_GRUPOS[a.g].col+'"></span>'+esc(a.n)+'</button>'; }
  if(ck.q){
    var q = fzNorm(ck.q), m = ABM_AMBITOS.filter(function(a){ return fzNorm(a.n+" "+a.desc).indexOf(q)>=0; });
    return m.length ? '<div class="fz-chips">'+m.map(chip).join('')+'</div>' : '<p class="sub">No hay ningún ámbito con «'+esc(ck.q)+'».</p>';
  }
  if(ck.all){
    return ABM_GRUPO_ORDER.map(function(k){ var g = ABM_GRUPOS[k]; return '<div class="fz-dom"><span class="fz-dot" style="background:'+g.col+'"></span>'+esc(g.n)+'</div><div class="fz-chips">'+ABM_AMBITOS.filter(function(a){ return a.g===k; }).map(chip).join('')+'</div>'; }).join('')+
      '<button type="button" class="fz-link" data-abm="all:0">Ver solo mis habituales</button>';
  }
  var top = abmHabituales(), extra = ck.sel.filter(function(id){ return top.indexOf(id)<0; });
  return '<div class="fz-dom">Tus habituales</div><div class="fz-chips">'+top.concat(extra).map(function(id){ return chip(ABM_AM[id]); }).join('')+'</div>'+
    '<button type="button" class="fz-link" data-abm="all:1">Ver todos (12)</button>';
}
function abmHoyHTML(){
  var mem = abmMem(), ck = abmCk(), hoy = fzToday(), todayLog = mem.logs.find(function(l){ return l.date===hoy; });
  var h = '<section class="card">'+abmKpisHTML(abmCompute())+'</section>';
  var ayer = mem.logs.filter(function(l){ return l.date<hoy && fzDaysAgo(l.date, hoy)<=2 && l.manana; }).sort(function(a, b){ return a.date<b.date ? 1 : -1; })[0];
  if(ayer){ var dd = fzDaysAgo(ayer.date, hoy); h += '<section class="card fz-banner"><div class="val-notice">'+iconSVG('sparkles',18)+'<div><b>'+(dd===1 ? 'Ayer' : 'Hace '+dd+' días')+' te propusiste crear o compartir</b><p class="sub">«'+esc(ayer.manana)+'»</p></div></div></section>'; }
  if(todayLog && !ck.editing){
    return h + '<section class="card val-empty fz-done">'+iconSVG('check',30)+'<h3>Registro de hoy completado</h3>'+
      '<p class="sub">Hoy miraste: '+esc(todayLog.items.map(function(i){ return ABM_AM[i.id] ? emLow(ABM_AM[i.id].n) : i.id; }).join(" y "))+'.'+(todayLog.manana ? '<br>Mañana: «'+esc(todayLog.manana)+'».' : '')+'</p>'+
      '<div class="row" style="gap:8px;justify-content:center;flex-wrap:wrap;"><button type="button" class="btn primary" data-diario-module-tab="resultados">Ver mis resultados</button><button type="button" class="btn" data-abm="edit:0">Editar</button></div>'+
      '<p class="sub" style="margin-top:12px;">¿Hay una creencia de escasez que quieras transformar? Hazlo en <button type="button" class="fz-link" data-diario-module-tab="registro">Registro</button>.</p></section>';
  }
  h += '<section class="card"><span class="fz-stepk">Paso 1 de 3 · 10 segundos</span><h3>¿Dónde notaste hoy escasez o abundancia?</h3><p class="sub">Elige uno o dos ámbitos en los que hoy pensaste «no hay suficiente» o «hay para todos».</p>'+
    '<label class="fz-search">'+iconSVG('search',15)+'<input type="search" id="abm-q" placeholder="Buscar un ámbito…" value="'+esc(ck.q||"")+'" aria-label="Buscar un ámbito"></label>'+
    '<div id="abm-chips-box">'+abmChipsListHTML()+'</div></section>';
  if(ck.sel.length){
    h += '<section class="card"><span class="fz-stepk">Paso 2 de 3 · 40 segundos</span><h3>¿Cómo lo viste y qué hiciste?</h3>';
    ck.sel.forEach(function(id){
      var a = ABM_AM[id], d = ck.d[id] || (ck.d[id] = {t:""});
      function escala(k){ return '<div class="fz-scale">'+ABM_VISTA.map(function(l, i){ return '<button type="button" class="fz-sc'+(d[k]===i+1?' is-on':'')+'" data-abm="'+k+':'+id+':'+(i+1)+'" aria-pressed="'+(d[k]===i+1)+'"><b>'+(i+1)+'</b><span>'+esc(l)+'</span></button>'; }).join('')+'</div>'; }
      h += '<div class="fz-rate"><h4>'+esc(a.n)+'</h4><p class="em-msg"><i>'+esc(a.esc)+'</i></p>'+
        '<input type="text" class="fz-input" data-abm-t="'+id+'" maxlength="200" placeholder="Qué pasó, en una frase (opcional)" value="'+esc(d.t||"")+'">'+
        '<p class="fz-q">Al principio, ¿cómo lo viste?</p>'+escala("v0")+
        '<p class="fz-q">¿Qué hiciste?</p><div class="fz-chips">'+ABM_ACC.map(function(c){ var on = d.a===c.id; return '<button type="button" class="val-fchip fz-chip'+(c.tipo==="escasez"?' abm-risk':'')+(on?' is-on':'')+'" title="'+esc(c.def)+'" data-abm="a:'+id+':'+c.id+'" aria-pressed="'+on+'">'+esc(c.n)+'</button>'; }).join('')+'</div>'+
        (d.a && ABM_AC[d.a] && ABM_AC[d.a].tipo==="escasez" ? '<p class="em-msg">'+esc(ABM_AC[d.a].cuando)+'</p>' : '')+
        '<p class="fz-q">¿Y ahora, cómo lo ves?</p>'+escala("v1")+
        '<p class="em-msg" style="margin-top:10px;"><b>Pregúntate:</b> '+esc(a.preg)+'</p></div>';
    });
    h += '</section>';
    h += '<section class="card"><span class="fz-stepk">Paso 3 de 3 · 10 segundos · opcional</span><h3>¿Qué podrías crear o compartir mañana?</h3>'+
      '<p class="sub">Una cosa pequeña y concreta. Mañana te la recordaremos.</p>'+
      '<input type="text" class="fz-input" id="abm-manana" maxlength="200" placeholder="Ej.: enseñar a un compañero lo que aprendí" value="'+esc(ck.manana||"")+'"></section>';
    var ok = ck.sel.every(function(id){ var d = ck.d[id]; return d && d.v0 && d.a && d.v1; });
    h += '<div class="fz-savebar"><button type="button" class="btn primary" data-abm="save:0"'+(ok?'':' disabled')+'>'+iconSVG('check',15)+'<span>Guardar registro de hoy</span></button>'+(ok?'':'<span class="sub">Responde las tres preguntas de cada ámbito.</span>')+'</div>';
  }
  return h;
}

/* ---- Mis ámbitos ---- */
function abmEmptyHTML(msg){
  return '<section class="card val-empty">'+iconSVG('sparkles',30)+'<h3>Aún no hay datos</h3><p class="sub">'+esc(msg)+'</p>'+
    '<div class="row" style="gap:8px;justify-content:center;flex-wrap:wrap;"><button type="button" class="btn primary" data-diario-module-tab="hoy">Registrar hoy</button><button type="button" class="btn" data-diario-module-tab="registro">Ir a Registro</button></div></section>';
}
function abmAmbitosHTML(){
  if(!abmHasData()) return abmEmptyHTML("Haz tu primer registro en «Tareas diarias» o completa un cambio en «Registro» para ver tus 12 ámbitos con su nota.");
  var R = abmCompute(), sort = state.abmSort || "nota", M = abmMem().reg;
  function row(a){
    var col = ABM_GRUPOS[a.g].col, nreg = M.filter(function(r){ return r.amb===a.id; }).length;
    return '<div class="fz-cap">'+
      '<div class="fz-cap-h"><span class="fz-dot" style="background:'+col+'"></span><b>'+esc(a.n)+'</b><span class="fz-score'+(a.ev?'':' is-muted')+'">'+fzNum(a.C)+'</span></div>'+
      '<p class="sub">'+esc(a.desc)+'</p><p class="em-msg"><b>Escasez:</b> <i>'+esc(a.esc)+'</i></p><p class="em-msg"><b>Abundancia:</b> '+esc(a.abu)+'</p>'+
      '<div class="fz-bars"><span>Abundancia</span><div class="fz-bar"><i style="width:'+(a.C*10)+'%;background:'+col+'"></i></div></div>'+
      '<div class="fz-tags"><span class="fz-tag '+ABM_CLS[a.cls][1]+'">'+ABM_CLS[a.cls][0]+'</span>'+
        (a.f30 ? '<span class="fz-tag is-conf">'+a.f30+' '+(a.f30===1?'vez':'veces')+' este mes</span>' : '')+
        (nreg ? '<span class="fz-tag is-dorm">'+nreg+' en tu registro</span>' : '')+
        (a.ev ? '<span class="fz-tag is-conf">'+a.conf+'</span>' : '')+'</div>'+
    '</div>';
  }
  var body;
  if(sort==="nota") body = '<div class="fz-cap-grid">'+R.ambitos.slice().sort(function(a, b){ return ((b.ev>0)-(a.ev>0)) || (b.C-a.C); }).map(row).join('')+'</div>';
  else body = ABM_GRUPO_ORDER.map(function(k){ var g = ABM_GRUPOS[k]; return '<div class="fz-dom"><span class="fz-dot" style="background:'+g.col+'"></span>'+esc(g.n)+'</div><div class="fz-cap-grid">'+R.ambitos.filter(function(a){ return a.g===k; }).map(row).join('')+'</div>'; }).join('');
  return '<section class="card"><div class="row between" style="gap:12px;flex-wrap:wrap;align-items:flex-end;"><div><h3>Tus 12 ámbitos</h3><p class="sub">La nota de 1 a 10 mide cuánta abundancia hay en cómo miras y actúas en cada ámbito. Sin datos, todos parten de 5,5.</p></div>'+
    '<div class="seg fz-seg" role="group" aria-label="Ordenar"><button type="button" class="fz-seg-b'+(sort==="nota"?' is-on':'')+'" data-abm="sort:nota">Por nota</button><button type="button" class="fz-seg-b'+(sort==="grupo"?' is-on':'')+'" data-abm="sort:grupo">Por grupo</button></div></div>'+
    body+'</section>';
}

/* ---- Resultados ---- */
function abmHistHTML(x){
  return '<div class="pp-hist">'+x.log.slice().sort(function(p, q){ return p.f<q.f ? 1 : -1; }).map(function(l){
    var t = esc(ABM_CAMPO[l.campo]||l.campo)+': '+esc(ABM_TIPO[l.tipo]||l.tipo);
    if(l.campo==="int") t += l.antes==null ? ' «'+l.despues+'/10»' : ' ('+l.antes+'/10 → '+l.despues+'/10)';
    else if(l.campo==="amb") t += ' ('+esc(l.antes && ABM_AM[l.antes] ? ABM_AM[l.antes].n : "sin ámbito")+' → '+esc(l.despues && ABM_AM[l.despues] ? ABM_AM[l.despues].n : "sin ámbito")+')';
    else if(l.campo==="acc") t += ' ('+esc(l.antes && ABM_AC[l.antes] ? ABM_AC[l.antes].n : "sin tipo")+' → '+esc(l.despues && ABM_AC[l.despues] ? ABM_AC[l.despues].n : "sin tipo")+')';
    else if(l.campo==="estado") t += ' ('+esc(ABM_EST_LBL[l.antes-1]||"–")+' → '+esc(ABM_EST_LBL[l.despues-1]||"")+')';
    else if(l.tipo==="editado") t += '<br><span class="sub">Antes: «'+esc(ppCorto(l.antes))+'»<br>Ahora: «'+esc(ppCorto(l.despues))+'»</span>';
    else if(l.despues) t += ' «'+esc(ppCorto(l.despues))+'»';
    return '<div class="pp-hist-i"><b>'+ppFdt(l.f)+'</b> · '+t+'</div>';
  }).join('')+'</div>';
}
function abmColsHTML(){
  var U = abmUi();
  var M = abmMem().reg.slice().sort(function(p, q){ return (p.id===U.recien ? -1 : q.id===U.recien ? 1 : 0) || (((p.estado||1)===3)-((q.estado||1)===3)) || (abmUltimo(q)<abmUltimo(p) ? -1 : 1); });
  var h = '<section class="card"><h3>Tu cambio de mirada en tres columnas</h3><p class="sub">La escasez que sentías, lo que sí tienes y lo que vas a hacer.</p>';
  if(!M.length) return h+'<p class="sub">Aún no has registrado ningún cambio de creencia.</p><button type="button" class="fz-link" data-diario-module-tab="registro">Ir a Registro '+iconSVG('chevronRight',13)+'</button></section>';
  h += '<div class="pp-cols pp-colhead">'+ABM_MSTEP.map(function(s){ return '<div class="pp-colh" style="background:'+s.col+'">'+esc(s.n)+'</div>'; }).join('')+'</div>';
  M.forEach(function(x){
    var nuevo = x.id===U.recien, est = x.estado||1;
    h += '<div class="pp-exp'+(nuevo?' is-new':'')+'" id="abm-row-'+x.id+'"><div class="pp-cols">'+ABM_MSTEP.map(function(s, i){
      var cambios = x.log.filter(function(l){ return l.campo===s.k; }).sort(function(a, b){ return a.f<b.f ? -1 : 1; }), ult = cambios[cambios.length-1];
      if(U.colEd && U.colEd.id===x.id && U.colEd.k===s.k){
        var intSel = '';
        if(i===0){ intSel = '<label class="fz-q" for="abm-ci-'+x.id+'" style="margin:6px 0 2px;">Escasez (0-10)</label><select class="fz-input" id="abm-ci-'+x.id+'">'; for(var n=0; n<=10; n++) intSel += '<option value="'+n+'"'+(x.int===n?' selected':'')+'>'+n+'</option>'; intSel += '</select>'; }
        return '<div class="pp-colc is-edit" style="border-top-color:'+s.col+'"><span class="pp-colk" style="color:'+s.col+'">'+esc(s.n)+'</span><textarea class="fz-input pp-ta" id="abm-ce-'+x.id+'-'+s.k+'" rows="4">'+esc(x[s.k]||"")+'</textarea>'+intSel+
          '<button type="button" class="btn primary" style="background:'+s.col+';border-color:'+s.col+'" data-abm="cellsave:'+x.id+':'+s.k+'">Guardar</button><button type="button" class="fz-link" data-abm="cellcancel:0">Cancelar</button></div>';
      }
      if(!x[s.k]){ var ok = abmPasoListo(x, i); return '<div class="pp-colc is-empty"><span class="pp-colk">'+esc(s.n)+'</span>'+(ok ? 'Pendiente<br><button type="button" class="fz-link" data-abm="celled:'+x.id+':'+s.k+'">Definir</button>' : '🔒 Se habilita al definir lo que sí tienes')+'</div>'; }
      return '<div class="pp-colc" style="border-top-color:'+s.col+'"><span class="pp-colk" style="color:'+s.col+'">'+esc(s.n)+'</span><p>'+esc(x[s.k])+'</p>'+
        (i===0 ? '<div class="fz-tags">'+(x.int!=null ? '<span class="fz-tag" style="background:'+abmIntCol(x.int)+';color:#fff;">Escasez '+x.int+'/10</span>' : '')+(x.amb && ABM_AM[x.amb] ? '<span class="fz-tag is-dorm">'+esc(ABM_AM[x.amb].n)+'</span>' : '')+'</div>' : '')+
        (i===2 ? '<div class="fz-tags">'+(x.acc && ABM_AC[x.acc] ? '<span class="fz-tag is-conf">'+esc(ABM_AC[x.acc].n)+'</span>' : '')+'<span class="fz-tag '+(est===3 ? 'is-fort' : est===2 ? 'is-eme' : 'is-des')+'">'+ABM_EST_LBL[est-1]+'</span></div>' : '')+
        '<p class="pp-cmeta">'+(cambios.length>1 ? (cambios.length-1)+' '+(cambios.length===2 ? 'cambio' : 'cambios')+' · último '+ppFdt(ult.f) : ult ? 'Definido el '+ppFdt(ult.f) : '')+'</p>'+
        '<button type="button" class="fz-link" data-abm="celled:'+x.id+':'+s.k+'">Editar</button></div>';
    }).join('')+'</div>'+
    (nuevo ? '<p class="pp-new">'+iconSVG('check',13)+' Acabas de completar este cambio de creencia</p>' : '')+
    (abmCompleta(x) ? '<div class="fz-pair is-3 pp-est">'+ABM_EST_LBL.map(function(l, j){ return '<button type="button" class="fz-pair-b'+(est===j+1?' is-on':'')+'" data-abm="est:'+x.id+':'+(j+1)+'">'+esc(l)+'</button>'; }).join('')+'</div>' : '')+
    '<div class="pp-links">'+
      (abmCompleta(x) ? '<button type="button" class="fz-link" data-abm="tcree:'+x.id+'">'+(U.creeOpen[x.id] ? 'Ocultar' : 'Ver')+' mi cambio de creencia</button>' : '')+
      '<button type="button" class="fz-link" data-abm="thist:'+x.id+'">'+(U.histOpen[x.id] ? 'Ocultar' : 'Ver')+' historial ('+x.log.length+')</button>'+
      '<button type="button" class="fz-link is-danger" data-abm="delreg:'+x.id+'">'+(U.delPend===x.id ? '¿Seguro? Pulsa otra vez' : 'Eliminar')+'</button>'+
    '</div>'+
    (U.creeOpen[x.id] && abmCompleta(x) ? '<div class="fz-res abm-cree" id="abm-cree-'+x.id+'" style="border-left-color:'+ABM_COL.d+'"><div class="fz-lbl" style="margin-top:0">Mi cambio de creencia</div><p>'+esc(abmCreencia(x))+'</p></div>' : '')+
    (U.histOpen[x.id] ? abmHistHTML(x) : '')+
    '</div>';
  });
  var inc = M.filter(function(x){ return !abmCompleta(x); }).length;
  return h+(inc ? '<p class="sub" style="margin-top:8px;">'+(inc===1 ? 'Un cambio está' : inc+' cambios están')+' sin completar.</p>' : '')+'<button type="button" class="fz-link" data-diario-module-tab="registro">Ir a Registro '+iconSVG('chevronRight',13)+'</button></section>';
}
function abmResultadosHTML(){
  var mem = abmMem(), R = abmCompute(), con = R.ambitos.filter(function(a){ return a.ev>=1; }), hoy = fzToday();
  var h = '';
  var falta = mem.logs.filter(function(l){ return fzDaysAgo(l.date, hoy)<14; }).reduce(function(t, l){ return t + (l.items||[]).filter(function(i){ return i.v0===1; }).length; }, 0);
  if(falta>=5) h += '<section class="card em-support"><h3>Cuando la escasez es real, no es solo mentalidad</h3><p>Estas semanas has sentido a menudo que no hay suficiente. Si te falta dinero, tiempo o apoyo de verdad, cambiar la mirada ayuda, pero lo que más ayuda es la ayuda práctica: los servicios sociales de tu ayuntamiento, una asesoría gratuita sobre deudas o pedir apoyo a personas cercanas. No es culpa tuya. Si te sientes desbordado o piensas en hacerte daño, llama al <b>024</b> (gratuito, 24 horas). En una emergencia, al <b>112</b>.</p></section>';
  h += abmColsHTML();
  var conInt = mem.reg.filter(function(r){ return r.int!=null; });
  if(conInt.length){
    var m = conInt.reduce(function(t, r){ return t + r.int; }, 0)/conInt.length, top1 = conInt.slice().sort(function(a, b){ return b.int-a.int; })[0];
    h += '<section class="card"><h3>Intensidad de tu escasez</h3><p class="sub">De media, las creencias de tu registro pesan <b>'+fzNum(m)+' de 10</b>.</p>'+
      '<div class="em-meter"><i style="width:'+(m*10)+'%;background:'+abmIntCol(Math.round(m))+'"></i></div>'+
      '<p class="sub">La que más pesa: <b>«'+esc(top1.q)+'»</b> ('+top1.int+'/10).'+((top1.estado||1)===1 ? ' Empieza por ella.' : '')+'</p></section>';
  }
  if(!con.length) return h+'<section class="card val-empty">'+iconSVG('sparkles',30)+'<h3>Faltan registros</h3><p class="sub">Para ver el resto de resultados haz algún registro en «Tareas diarias» o completa un cambio en «Registro».</p><div class="row" style="justify-content:center;"><button type="button" class="btn primary" data-diario-module-tab="hoy">Registrar hoy</button></div></section>';
  var idx = abmIndice(R.ambitos);
  h += '<section class="card fz-resil"><div class="row between" style="align-items:baseline;gap:12px;"><h3>Índice de abundancia</h3><span class="fz-big">'+fzNum(idx)+'</span></div>'+
    '<div class="fz-bar is-lg"><i style="width:'+(idx*10)+'%"></i></div><p class="sub">Cuánta abundancia hay en cómo miras y cómo actúas, contando más los ámbitos que aparecen a menudo.</p></section>';
  if(R.r30){
    var dv = R.v1-R.v0;
    h += '<section class="card"><h3>Cuánto cambia tu mirada</h3><p class="sub">De media este mes, de 1 («no hay suficiente») a 5 («hay para todos»).</p>'+
      '<div class="abm-big2">'+fzNum(R.v0)+' <span>al principio</span> → '+fzNum(R.v1)+' <span>después de actuar</span></div>'+
      '<p class="sub">'+(dv>=1 ? 'Cuando actúas, ves más posibilidades. Así se construye la abundancia.' : dv>0 ? 'Tu mirada mejora un poco al actuar. Prueba acciones como colaborar o crear valor.' : 'Tu mirada aún no cambia al actuar. Prueba a preguntarte qué sí tienes antes de decidir.')+'</p></section>';
    var pe = R.esc30/R.r30, usadas = ABM_ACC.filter(function(a){ return R.acciones[a.id]>0; }).sort(function(a, b){ return R.acciones[b.id]-R.acciones[a.id]; });
    h += '<section class="card"><h3>Tus acciones</h3><p class="sub">Este mes, el <b>'+Math.round((1-pe)*100)+' %</b> de lo que hiciste nació de la abundancia y el <b>'+Math.round(pe*100)+' %</b> de la escasez.</p>'+
      '<div class="em-meter abm-meter"><i style="width:'+((1-pe)*100)+'%;background:var(--accent)"></i><i style="flex:1;background:var(--warn, #b5652a)"></i></div>';
    var topEsc = usadas.find(function(a){ return a.tipo==="escasez"; });
    if(pe>=ABM_P.AVISO && topEsc) h += '<div class="fz-res is-dorm" style="margin-top:10px;"><div class="fz-res-top"><b>Ojo con «'+esc(emLow(topEsc.n))+'»</b></div><p>Es tu reacción de escasez más repetida ('+R.acciones[topEsc.id]+' veces). '+esc(topEsc.cuando)+'</p></div>';
    h += '<div class="fz-tags" style="margin-top:10px;">'+usadas.map(function(a){ return '<span class="fz-tag '+(a.tipo==="escasez" ? 'is-des' : 'is-fort')+'">'+esc(a.n)+' · '+R.acciones[a.id]+'</span>'; }).join('')+'</div></section>';
  }
  var pend = mem.reg.filter(function(r){ return abmCompleta(r) && (r.estado||1)===1; });
  if(pend.length){
    h += '<section class="card"><h3>Pendiente de hacer</h3><p class="sub">Ya sabes qué vas a hacer. Solo falta empezar.</p><div class="fz-res-list">'+pend.map(function(r){
      return '<div class="fz-res is-learn"><div class="fz-res-top"><b>'+esc(r.d)+'</b></div><p>Para dejar atrás: «'+esc(r.q)+'»</p><div class="row" style="gap:8px;margin-top:10px;flex-wrap:wrap;"><button type="button" class="btn" data-abm="est:'+r.id+':2">Lo he empezado</button></div></div>';
    }).join('')+'</div></section>';
  }
  var bien = con.filter(function(a){ return a.cls==="bien"; }).sort(function(a, b){ return b.C-a.C; }).slice(0, 5);
  if(bien.length) h += '<section class="card"><h3>Donde ya ves abundancia</h3><p class="sub">Aquí ves posibilidades en vez de carencias.</p><div class="fz-res-list">'+bien.map(function(a){ return '<div class="fz-res is-fort"><div class="fz-res-top"><b>'+esc(a.n)+'</b><span>'+fzNum(a.C)+'</span></div></div>'; }).join('')+'</div></section>';
  var learn = con.filter(function(a){ return a.C<7; }).map(function(a){ return Object.assign({}, a, {pri:(a.f30+1)*(10-a.C)}); }).sort(function(a, b){ return b.pri-a.pri; }).slice(0, 3);
  if(learn.length){
    h += '<section class="card"><h3>Donde manda la escasez</h3><p class="sub">Los ámbitos en los que más te conviene cambiar la mirada.</p><div class="fz-res-list">'+learn.map(function(a, i){
      return '<div class="fz-res is-learn"><div class="fz-res-top"><b>'+(i+1)+'. '+esc(a.n)+'</b><span>'+fzNum(a.C)+'</span></div>'+
        '<p class="sub">'+a.f30+' '+(a.f30===1 ? 'vez' : 'veces')+' este mes</p>'+
        '<div class="fz-lbl">La voz de la escasez</div><p><i>'+esc(a.esc)+'</i></p>'+
        '<div class="fz-lbl">Otra mirada posible</div><p>'+esc(a.abu)+'</p>'+
        '<div class="fz-lbl">Pregúntate</div><p>'+esc(a.preg)+'</p>'+
        '<div class="fz-lbl">Un paso pequeño</div><p>'+esc(a.paso)+'</p>'+
        '<div class="fz-lbl">Tu plan: esta semana, en '+esc(emLow(a.n))+', voy a…</div>'+
        '<input type="text" class="fz-input" data-abm-int="'+a.id+'" maxlength="200" placeholder="Ej.: '+esc(emLow(String(a.paso).replace(/[.]$/, "")))+'" value="'+esc(mem.intents[a.id]||"")+'"></div>';
    }).join('')+'</div></section>';
  }
  return h;
}

/* ---- Actividades: la meditación de abundancia de la sección ---- */
function abmActividadesHTML(){ return '<div class="val-page fz-page abm-page is-actividades">'+abundanciaMeditacionHTML()+'</div>'; }

/* ---- Pintar y conectar ---- */
function renderAbundancia(){
  var view = abmView(), head = abmHeadHTML(view);
  function wireHead(){ wireSubnavDropdowns(); wireDiarioModuleTabs(renderAbundancia); wireFzDropdown(); }
  if(view==="comunidad"){
    $("#main").innerHTML = head + diarioModuleComunidadHTML("abundancia");
    wireHead(); wireDiarioModuleComunidad("abundancia","Abundancia",renderAbundancia);
    return;
  }
  if(view==="actividades"){ diarioMedActividades(head, abundanciaIcpMeds(), abundanciaIcpMedVideos(), wireHead, abmRerender, "abundancia", abmView); return; }
  if(view!=="descripcion" && !state.abundanciaModLoaded){
    var el = state.subscribeStartedAt ? (Date.now()-state.subscribeStartedAt) : 0;
    $("#main").innerHTML = head + loadingOrStuckCard("Abundancia", el<=10000); wireHead();
    var rb = $('#retry-db-load'); if(rb) rb.addEventListener('click', function(){ initDb(); });
    if(el<=10000) setTimeout(function(){ if(state.activeTab==="diario" && state.diarioSubtab==="abundancia" && !state.abundanciaModLoaded) renderAbundancia(); }, 1500);
    return;
  }
  if(view==="inicio"){
    $("#main").innerHTML = head + abmInicioHTML();
    wireHead(); wireAbundanciaInicioProgress(); wireDiarioInicioCarousels();
    return;
  }
  if(view!=="resultados") abmUi().colEd = null;
  var body = view==="descripcion" ? abmDescripcionHTML() : view==="registro" ? abmRegistroHTML() : view==="ambitos" ? abmAmbitosHTML() : view==="resultados" ? abmResultadosHTML() : abmHoyHTML();
  $("#main").innerHTML = head + '<div class="val-page fz-page abm-page is-'+view+'">'+body+'</div>';
  wireHead(); wireAbundanciaMod();
}
function abmSyncDraft(){
  var U = abmUi(), wz = document.getElementById('abm-wz'); if(wz && U.ed) U.ed.draft = wz.value;
  var a = document.getElementById('abm-wza'); if(a && U.ed) U.ed.amb = a.value || null;
}
function abmRerender(focusSel){
  var y = window.scrollY;
  renderAbundancia();
  tvScrollNow(y);
  if(focusSel){ var f = document.querySelector(focusSel); if(f) try{ f.focus({preventScroll:true}); }catch(x){} }
}
function abmGuardarPaso(){
  var U = abmUi(), ed = U.ed, mem = abmMem(), st = ABM_MSTEP[ed.step], wz = document.getElementById('abm-wz'), v = ((wz && wz.value) || "").trim();
  if(!v){ tvToast(ed.step===0 ? "Escribe dónde sientes escasez" : ed.step===1 ? "Escribe lo que sí tienes para continuar" : "Escribe qué vas a hacer"); return; }
  var x = ed.id ? abmFind(ed.id) : null;
  if(ed.step>0 && !abmPasoListo(x, ed.step)){ tvToast("Completa antes el paso anterior"); return; }
  var ni = ed.int!==undefined ? ed.int : (x && x.int!=null ? x.int : null);
  if(ed.step===0 && ni==null){ tvToast("Indica de 0 a 10 cuánta escasez sientes"); return; }
  var aEl = document.getElementById('abm-wza'), am = (aEl && aEl.value) || null;
  if(!x){ x = {id:"b"+Date.now(), q:v, int:ni, c:"", d:"", amb:am, acc:null, estado:1, creado:ppNowISO(), log:[]}; abmLogCh(x, "q", "creado", null, v); abmLogCh(x, "int", "creado", null, ni); mem.reg.push(x); ed.id = x.id; }
  else {
    if(x[st.k]!==v){ abmLogCh(x, st.k, x[st.k] ? "editado" : "creado", x[st.k]||null, v); x[st.k] = v; }
    if(ed.step===0 && x.int!==ni){ abmLogCh(x, "int", x.int==null ? "creado" : "cambiado", x.int, ni); x.int = ni; }
    if(ed.step===0 && am!==x.amb){ abmLogCh(x, "amb", "cambiado", x.amb, am); x.amb = am; }
  }
  if(ed.step===2 && ed.acc!==undefined && ed.acc!==x.acc){ abmLogCh(x, "acc", "cambiado", x.acc, ed.acc); x.acc = ed.acc; }
  abmPersist(); ed.draft = null; delete ed.acc; delete ed.int; delete ed.amb;
  if(ed.modo==="nuevo" && ed.step<2){ ed.step++; tvToast(ed.step===1 ? "Ahora mira lo que sí tienes" : "Último paso: qué vas a hacer"); renderAbundancia(); window.scrollTo(0, 0); return; }
  if(ed.modo==="editar"){ tvToast("Cambios guardados", "ok"); U.ed = null; renderAbundancia(); window.scrollTo(0, 0); return; }
  U.recien = ed.id; U.ed = null; tvToast("¡Cambio de creencia completo!", "ok");
  state.diarioModuleViewBySubtab["diarioSubtab:abundancia"] = "resultados";
  renderAbundancia();
  setTimeout(function(){ var r = document.getElementById("abm-row-"+U.recien); if(r) r.scrollIntoView({behavior:"smooth", block:"center"}); }, 60);
}
function abmAct(a, b, c){
  var mem = abmMem(), ck = abmCk(), U = abmUi(), sel = '[data-abm="'+[a, b, c].filter(function(x){ return x!==undefined; }).join(':')+'"]', x;
  abmSyncDraft();
  switch(a){
    case "tog":
      ck.q = ""; var i = ck.sel.indexOf(b);
      if(i>=0){ ck.sel.splice(i, 1); delete ck.d[b]; } else if(ck.sel.length<2) ck.sel.push(b);
      break;
    case "all": ck.all = b==="1"; break;
    case "v0": case "v1": (ck.d[b] = ck.d[b] || {t:""})[a] = +c; break;
    case "a": (ck.d[b] = ck.d[b] || {t:""}).a = c; break;
    case "edit":
      var l = mem.logs.find(function(y){ return y.date===fzToday(); }); if(!l) break;
      state.abmCk = ck = abmCkNew(); ck.editing = true; ck.manana = l.manana || "";
      ck.sel = l.items.map(function(y){ return y.id; });
      l.items.forEach(function(y){ ck.d[y.id] = {t:y.t||"", v0:y.v0, a:y.a, v1:y.v1}; });
      break;
    case "save":
      if(!ck.sel.length || !ck.sel.every(function(id){ var d = ck.d[id]; return d && d.v0 && d.a && d.v1; })) return;
      var hoy = fzToday();
      mem.logs = mem.logs.filter(function(y){ return y.date!==hoy; });
      mem.logs.push({date:hoy, items:ck.sel.map(function(id){ var d = ck.d[id]; return {id:id, t:String(d.t||"").trim(), v0:d.v0, a:d.a, v1:d.v1}; }), manana:String(ck.manana||"").trim() || null});
      mem.logs.sort(function(p, q){ return p.date<q.date ? -1 : p.date>q.date ? 1 : 0; });
      abmPersist(); state.abmCk = abmCkNew(); tvToast("Registro guardado", "ok");
      renderAbundancia(); window.scrollTo(0, 0); return;
    case "paso": abmGuardarPaso(); return;
    case "edclose": U.ed = null; break;
    case "int": if(U.ed) U.ed.int = +b; break;
    case "acc":
      var xx = U.ed && U.ed.id ? abmFind(U.ed.id) : null, cur = U.ed.acc!==undefined ? U.ed.acc : (xx ? xx.acc : null);
      U.ed.acc = cur===b ? null : b; break;
    case "est":
      x = abmFind(b); var e = +c; if(!x || (x.estado||1)===e) break;
      abmLogCh(x, "estado", "cambiado", x.estado||1, e); x.estado = e; abmPersist();
      tvToast(e===2 ? "¡En marcha!" : e===3 ? "¡Hecho!" : "Marcado como pendiente", "ok"); break;
    case "delreg":
      if(U.delPend!==b){ U.delPend = b; break; }
      mem.reg = mem.reg.filter(function(y){ return y.id!==b; }); U.delPend = null; abmPersist(); tvToast("Eliminado"); break;
    case "tcree": U.creeOpen[b] = !U.creeOpen[b]; break;
    case "thist": U.histOpen[b] = !U.histOpen[b]; break;
    case "celled": U.colEd = {id:b, k:c}; abmRerender('#abm-ce-'+b+'-'+c); return;
    case "cellcancel": U.colEd = null; break;
    case "cellsave":
      x = abmFind(b); var ta = document.getElementById('abm-ce-'+b+'-'+c), v = ((ta && ta.value) || "").trim(), si = ABM_MSTEP.findIndex(function(s){ return s.k===c; });
      if(!x) break;
      if(!v){ tvToast("Este campo no puede quedar vacío"); return; }
      if(!abmPasoListo(x, si)){ tvToast("Completa antes el paso anterior"); return; }
      var cambio = false;
      if(x[c]!==v){ abmLogCh(x, c, x[c] ? "editado" : "creado", x[c]||null, v); x[c] = v; cambio = true; }
      var ci = document.getElementById('abm-ci-'+b);
      if(ci){ var n = +ci.value; if(x.int!==n){ abmLogCh(x, "int", x.int==null ? "creado" : "cambiado", x.int==null ? null : x.int, n); x.int = n; cambio = true; } }
      if(cambio){ abmPersist(); tvToast("Cambio guardado", "ok"); }
      U.colEd = null; break;
    case "sort": state.abmSort = b; break;
  }
  abmRerender(sel);
}
function wireAbundanciaMod(){
  var root = document.querySelector('.abm-page'); if(!root) return;
  function bind(scope){ scope.querySelectorAll('[data-abm]').forEach(function(btn){ btn.addEventListener('click', function(){
    var p = btn.getAttribute('data-abm').split(':'); abmAct(p[0], p[1], p[2]);
  }); }); }
  bind(root);
  var q = root.querySelector('#abm-q');
  if(q) q.addEventListener('input', function(){
    abmCk().q = q.value;
    var box = document.getElementById('abm-chips-box'); if(box){ box.innerHTML = abmChipsListHTML(); bind(box); }
  });
  root.querySelectorAll('[data-abm-t]').forEach(function(inp){ inp.addEventListener('input', function(){ var id = inp.getAttribute('data-abm-t'); (abmCk().d[id] = abmCk().d[id] || {t:""}).t = inp.value; }); });
  var mn = root.querySelector('#abm-manana'); if(mn) mn.addEventListener('input', function(){ abmCk().manana = mn.value; });
  root.querySelectorAll('[data-abm-int]').forEach(function(inp){ inp.addEventListener('change', function(){
    var m = abmMem(), id = inp.getAttribute('data-abm-int'), v = inp.value.trim();
    if(v) m.intents[id] = v; else delete m.intents[id];
    abmPersist(); tvToast("Plan guardado", "ok");
  }); });
}
function abmDiasCount(){ return abmMem().logs.length; }


/* =====================================================================
   Tareas diarias → Visualización (v1.0, paquete «the-value-visualizacion»)
   10 técnicas en 3 grupos, 4 meditaciones guiadas (Actividades), Registro WOOP (Lo que visualizo con deseo y
   confianza 0–10 → El obstáculo → Mi plan si-entonces, en orden obligatorio y con historial), visualización
   guiada de 1 minuto a pantalla completa y Hoy (técnica, claridad 1–5, obstáculo y qué hizo después).
   Nota diaria = 50 % claridad + 50 % acción, −1 si la técnica pide obstáculo y no se incluyó.
   Datos (privados): config/visualizacion = {logs:[{date,items:[{id,t,viv,obs,act,guiada?}]}], med:[{id,f}],
   reg:[{id,des,conf,estado,creado,q,c,d,log:[...]}], updatedAt}. Los id son los del catálogo: no cambiarlos.
   Vídeos: rellenar "video" de cada meditación en VZM_MED (mp4 o YouTube); vacío = versión guiada por fases.
   Los ejercicios antiguos (day.visualizacionDone) se conservan y siguen contando para los retos.
   ===================================================================== */
var VZM_TABS = [{id:"inicio", label:"Inicio"}, {id:"descripcion", label:"Descripción"}, {id:"actividades", label:"Meditaciones"}, {id:"registro", label:"Registro"}, {id:"hoy", label:"Tareas diarias"}, {id:"tecnicas", label:"Mis técnicas"}, {id:"resultados", label:"Resultados"}];
var VZM_ANALISIS = ["tecnicas", "resultados"];
var VZM_GRUPOS = {"met": {"n": "Metas y futuro", "col": "#6a5a9e"}, "ren": {"n": "Rendimiento", "col": "#b5652a"}, "bie": {"n": "Bienestar", "col": "#2f6f62"}};
var VZM_TECNICAS = [{"id": "woop", "g": "met", "n": "Contraste mental (WOOP)", "para": "Convertir un deseo en un plan que se cumple.", "como": "Imagina tu deseo cumplido con detalle. Después imagina el obstáculo interno que puede frenarte. Termina con un plan: «Si aparece ese obstáculo, entonces haré…».", "evid": "Combinar contraste mental y plan si-entonces mejora el logro de metas (meta-análisis de 21 estudios).", "obst": false, "min": 3, "pasos": ["Piensa en un deseo importante para ti que sea posible en las próximas semanas.", "Imagina el mejor resultado con todos los sentidos: qué ves, qué oyes, qué sientes.", "Imagina el obstáculo que hay dentro de ti y el momento exacto en que aparece.", "Crea tu plan: «Si aparece ese obstáculo, entonces haré…». Imagínate haciéndolo."]}, {"id": "proceso", "g": "met", "n": "Los pasos del proceso", "para": "Avanzar hacia una meta concreta.", "como": "Imagínate haciendo los pasos que te llevan a la meta: dónde estás, qué haces, cómo resuelves cada dificultad.", "evid": "Visualizar el proceso mejoró el estudio y las notas más que visualizar solo el resultado (Taylor y Pham).", "obst": false, "min": 2, "pasos": ["Elige la meta y el próximo paso concreto para acercarte a ella.", "Imagínate haciendo ese paso: dónde estás, qué hora es, qué haces primero.", "Imagina una dificultad que aparece por el camino y cómo la resuelves.", "Termina viéndote al final del paso, con la tarea hecha."]}, {"id": "resultado", "g": "met", "n": "El resultado deseado", "para": "Conectar con por qué quieres algo.", "como": "Imagina el momento en que lo logras con todos los sentidos. Después, imagina el principal obstáculo que hay entre hoy y ese momento.", "evid": "Imaginar solo el resultado quita energía (Kappes y Oettingen). Con el obstáculo, se convierte en contraste mental.", "obst": true, "min": 2, "pasos": ["Cierra los ojos y respira despacio unos segundos.", "Imagina el momento en que lo logras, en primera persona: qué ves, qué oyes, qué sientes.", "Ahora imagina el principal obstáculo que hay entre hoy y ese momento.", "Decide una cosa pequeña que harás hoy para acercarte."]}, {"id": "mejor_yo", "g": "met", "n": "Tu mejor yo posible", "para": "Ganar optimismo y claridad sobre lo que quieres.", "como": "Imagina tu vida dentro de unos años, cuando todo ha salido tan bien como podía gracias a tu esfuerzo. Escríbelo durante unos minutos.", "evid": "Mejora el bienestar, el optimismo y las emociones positivas (meta-análisis de 29 estudios).", "obst": false, "min": 5, "pasos": ["Elige un horizonte: dentro de uno, cinco o diez años.", "Imagina que todo ha salido tan bien como podía gracias a tu esfuerzo.", "Escribe durante 5 minutos cómo es tu vida: trabajo, relaciones, salud, cómo te sientes.", "Subraya una cosa de ese futuro que puedas empezar a construir esta semana."]}, {"id": "yo_futuro", "g": "met", "n": "Encuentro con tu yo futuro", "para": "Decidir pensando en la persona que serás.", "como": "Imagina que te encuentras con tu yo de dentro de 10 años. Mira cómo es, qué te agradece y qué te aconseja hacer hoy.", "evid": "Sentirse conectado con el yo futuro se asocia a mejores decisiones a largo plazo (Hershfield).", "obst": false, "min": 3, "pasos": ["Imagina que llaman a la puerta y es tu yo de dentro de 10 años.", "Míralo con detalle: cómo está, cómo habla, qué ha conseguido.", "Pregúntale qué te agradece y qué te aconseja hacer hoy.", "Apunta su consejo y haz hoy una cosa que él te agradecería."]}, {"id": "dia_perfecto", "g": "met", "n": "Tu día perfecto", "para": "Aclarar cómo quieres vivir.", "como": "Imagina un día normal de tu vida ideal, de la mañana a la noche. Luego elige una cosa de ese día que puedas acercar a tu vida esta semana.", "evid": "Práctica de visualización de Vishen Lakhiani. Sin el paso a la acción, puede quedarse en fantasía.", "obst": true, "min": 3, "pasos": ["Imagina un día normal de tu vida ideal, desde que te despiertas.", "Recorre la mañana, la tarde y la noche: dónde estás, con quién, qué haces.", "Fíjate en qué te hace sentir mejor de ese día.", "Elige una cosa de ese día que puedas acercar a tu vida esta semana."]}, {"id": "ensayo", "g": "ren", "n": "Ensayo de una situación difícil", "para": "Prepararte para una conversación, una presentación o una reunión.", "como": "Imagina la situación de principio a fin, incluido lo que puede salir mal, y cómo respondes con calma y claridad.", "evid": "El ensayo mental mejora la planificación y reduce la ansiedad ante la situación.", "obst": false, "min": 3, "pasos": ["Elige la situación: una conversación, una presentación o una reunión.", "Imagínala de principio a fin, en el lugar real y en primera persona.", "Imagina lo que puede salir mal y cómo respondes con calma y claridad.", "Termina viéndote salir de la situación tranquilo y satisfecho."]}, {"id": "habilidad", "g": "ren", "n": "Práctica mental de una habilidad", "para": "Mejorar una habilidad física o técnica.", "como": "Imagina que ejecutas la habilidad en primera persona, en el lugar real, al ritmo real, sintiendo los movimientos (modelo PETTLEP).", "evid": "La práctica mental mejora el rendimiento, sobre todo combinada con la práctica real (Driskell y colaboradores).", "obst": false, "min": 3, "pasos": ["Elige la habilidad y un movimiento o parte concreta para practicar.", "Colócate mentalmente en el lugar real, con la ropa y el material de verdad.", "Ejecútala en primera persona y al ritmo real, sintiendo cada movimiento.", "Repítelo 3 a 5 veces y, si puedes, practícalo después de verdad."]}, {"id": "adversidad", "g": "ren", "n": "Prepararte para la adversidad", "para": "Reducir el miedo a lo que puede salir mal.", "como": "Imagina con calma un contratiempo posible y cómo lo afrontarías. Termina recordando lo que sí depende de ti.", "evid": "Práctica estoica (premeditatio malorum). Prepara para los problemas sin quedarse en ellos.", "obst": false, "min": 2, "pasos": ["Elige algo que te preocupa que pueda salir mal.", "Imagínalo con calma, como si lo vieras desde fuera.", "Imagina cómo lo afrontarías: qué harías primero y a quién pedirías ayuda.", "Termina recordando qué depende de ti hoy y haz una cosa al respecto."]}, {"id": "calma", "g": "bie", "n": "Lugar de calma", "para": "Bajar el estrés y recuperar la calma.", "como": "Imagina un lugar donde te sientes a salvo: qué ves, qué oyes, qué temperatura hace. Respira despacio mientras estás allí.", "evid": "La imaginería guiada se usa para reducir el estrés. No necesita metas ni obstáculos.", "obst": false, "min": 2, "pasos": ["Siéntate cómodo y respira despacio tres veces.", "Imagina un lugar donde te sientes a salvo, real o inventado.", "Recórrelo con los sentidos: qué ves, qué oyes, qué temperatura hace, a qué huele.", "Quédate allí un minuto respirando despacio y vuelve cuando estés listo."]}];
var VZM_VIV = ["Nada claro", "Poco claro", "Algo claro", "Claro", "Muy claro"];
var VZM_ACTUO = [{"v": 1, "n": "Nada", "g": 1}, {"v": 2, "n": "Lo pensé", "g": 4}, {"v": 3, "n": "Di un paso", "g": 7.5}, {"v": 4, "n": "Lo hice o lo practiqué", "g": 10}];
var VZM_MED = [{"id": "m1", "n": "Mi mente está llena de posibilidades", "video": "", "desc": "Para cuando sientes que no hay salida. Abre tu mente a nuevas opciones y elige un primer paso.", "fases": [{"t": "Llega", "s": 20, "txt": "Siéntate cómodo. Cierra los ojos si puedes. Respira hondo tres veces, despacio."}, {"t": "Observa", "s": 25, "txt": "Fíjate en algún pensamiento de «no puedo» o «no hay manera». No lo discutas. Solo míralo pasar, como una nube."}, {"t": "Las puertas", "s": 30, "txt": "Imagina un pasillo con muchas puertas. Detrás de cada una hay una forma distinta de resolver lo que te preocupa."}, {"t": "Abre", "s": 30, "txt": "Abre una puerta. Luego otra. Mira qué posibilidades aparecen: personas que pueden ayudarte, cosas que sabes hacer, caminos que no habías visto."}, {"t": "Elige", "s": 25, "txt": "Elige una de esas posibilidades. Imagínate dando el primer paso: dónde estás, qué haces, cómo te sientes."}, {"t": "Vuelve", "s": 20, "txt": "Respira hondo. Llévate esa posibilidad contigo. Cuando estés listo, abre los ojos y anota el primer paso."}], "min": 2.5}, {"id": "m2", "n": "Diseñando la vida que quiero vivir", "video": "", "desc": "Recorre un día de tu vida ideal y elige una cosa para acercarla esta semana.", "fases": [{"t": "Llega", "s": 20, "txt": "Respira despacio. Deja que el cuerpo se apoye. No tienes que hacer nada más que imaginar."}, {"t": "La mañana", "s": 30, "txt": "Imagina que te despiertas en un día normal de la vida que quieres vivir. ¿Dónde estás? ¿Quién está contigo? ¿Cómo te sientes al abrir los ojos?"}, {"t": "El día", "s": 30, "txt": "Recorre tu mañana y tu tarde. ¿A qué dedicas tu tiempo? ¿Qué haces que te llena? Fíjate en los detalles."}, {"t": "La noche", "s": 25, "txt": "Llega la noche. ¿Con quién la compartes? ¿Qué sientes al pensar en el día que has vivido?"}, {"t": "Lo esencial", "s": 25, "txt": "De todo ese día, ¿qué es lo que más te importa? ¿Qué parte ya está, aunque sea un poco, en tu vida de hoy?"}, {"t": "Un paso", "s": 20, "txt": "Elige una sola cosa de ese día que puedas acercar a tu vida esta semana. Respira y abre los ojos."}], "min": 2.5}, {"id": "m3", "n": "Transformando mis deseos en realidad", "video": "", "desc": "Meditación guiada del método WOOP: tu deseo, el obstáculo y el plan para superarlo.", "fases": [{"t": "Llega", "s": 20, "txt": "Respira hondo tres veces. Piensa en un deseo importante para ti que sea posible en las próximas semanas."}, {"t": "El deseo", "s": 30, "txt": "Imagina el mejor resultado de ese deseo. Míralo con todos los sentidos: qué ves, qué oyes, qué sientes en el cuerpo."}, {"t": "El obstáculo", "s": 30, "txt": "Ahora busca dentro de ti: ¿qué puede frenarte? Una emoción, un hábito, una creencia. Imagina el momento exacto en que aparece."}, {"t": "El plan", "s": 30, "txt": "Crea tu plan: «Si aparece ese obstáculo, entonces haré…». Imagínate haciéndolo en ese mismo momento."}, {"t": "Ensaya", "s": 25, "txt": "Repítelo una vez más: aparece el obstáculo y tú haces lo que has decidido. Nota cómo se siente."}, {"t": "Vuelve", "s": 15, "txt": "Respira y abre los ojos. Si quieres, guarda este plan en el Registro."}], "min": 2.5}, {"id": "m4", "n": "La abundancia también está en mi capacidad de responder", "video": "", "desc": "Entre lo que te pasa y lo que haces hay un espacio. En ese espacio está tu libertad.", "fases": [{"t": "Llega", "s": 20, "txt": "Respira despacio. Siente el apoyo del suelo. Estás aquí, ahora."}, {"t": "Recuerda", "s": 30, "txt": "Recuerda una situación reciente en la que sentiste que no tenías suficiente: tiempo, dinero, paciencia o apoyo."}, {"t": "El espacio", "s": 30, "txt": "Entre lo que pasó y lo que hiciste hubo un pequeño espacio. Imagina que lo haces más grande. Respira dentro de ese espacio."}, {"t": "Tus recursos", "s": 30, "txt": "Desde ahí, mira lo que sí tienes: tu calma, tu experiencia, las personas que te quieren, tu capacidad de aprender."}, {"t": "Tu respuesta", "s": 30, "txt": "Imagina cómo responderías ahora, eligiendo desde esos recursos en vez de desde la escasez. Mírate haciéndolo."}, {"t": "Gracias", "s": 20, "txt": "Da las gracias por esa capacidad de responder: siempre va contigo. Respira y abre los ojos."}], "min": 2.7}];
var VZM_GRUPO_ORDER = Object.keys(VZM_GRUPOS);
var VZM_TE = {}; VZM_TECNICAS.forEach(function(t){ VZM_TE[t.id] = t; });
var VZM_ACG = {}; VZM_ACTUO.forEach(function(a){ VZM_ACG[a.v] = a.g; });
var VZM_MD = {}; VZM_MED.forEach(function(m){ VZM_MD[m.id] = m; });
var VZM_P = {K:2, PRIOR:5.5, HALF:30, PEN:1, AVISO_OBST:0.6, CONF_BAJA:4};
var VZM_REG_G = {1:[7,1], 2:[8.5,1.5], 3:[10,1.5]};
var VZM_CLS = {bien:["Te funciona","is-fort"], camino:["En práctica","is-eme"], cuesta:["Por mejorar","is-des"], none:["Sin datos","is-none"]};
var VZM_COL = {q:"#6a5a9e", c:"#b5652a", d:"#2f6f62"};
var VZM_MSTEP = [
  {k:"q", n:"Lo que visualizo", col:VZM_COL.q, q:"¿Qué quieres lograr y cómo es el momento en que lo consigues?", d:"Descríbelo con los sentidos y en primera persona: dónde estás, qué ves, qué oyes, qué sientes en el cuerpo.", hint:"Ej.: inauguro mi segundo local, veo a las familias entrar sonriendo, oigo a los niños reír y siento orgullo y calma", next:"Guardar e imaginar el obstáculo"},
  {k:"c", n:"El obstáculo", col:VZM_COL.c, q:"¿Qué hay dentro de ti que puede frenarte?", d:"No el obstáculo de fuera, sino el tuyo: una emoción, un hábito o una creencia. Imagina el momento exacto en que aparece.", hint:"Ej.: cuando tengo que pedir financiación, me entra el miedo al «no» y lo voy dejando", next:"Guardar y crear mi plan"},
  {k:"d", n:"Mi plan", col:VZM_COL.d, q:"Si aparece ese obstáculo, ¿qué harás?", d:"Escríbelo como «si… entonces…». Una acción concreta que puedas hacer en ese momento. Luego imagínate haciéndola.", hint:"Ej.: si noto el miedo al «no», entonces enviaré el correo en los siguientes 5 minutos sin releerlo", next:"Guardar mi visualización"}
];
var VZM_EST_LBL = ["Pendiente","En marcha","Logrado"];
var VZM_CAMPO = {des:"Cuánto lo deseo", conf:"Cuánto creo que puedo", q:"Lo que visualizo", c:"El obstáculo", d:"Mi plan", estado:"Estado"};
var VZM_TIPO = {creado:"definido", editado:"editado", cambiado:"cambiado"};

/* ---- Datos ---- */
function vzmMem(){
  var m = state.visualizacionMod = state.visualizacionMod || {};
  if(!Array.isArray(m.logs)) m.logs = [];
  if(!Array.isArray(m.reg)) m.reg = [];
  if(!Array.isArray(m.med)) m.med = [];
  m.reg.forEach(function(x){ x.log = x.log||[]; });
  return m;
}
function vzmHasData(){ var m = vzmMem(); return m.logs.length>0 || m.reg.length>0; }
function vzmPersist(){
  var m = vzmMem(); m.updatedAt = nowISO();
  state.visualizacionModLocalAt = Date.now();
  if(state.db) uDoc("config/visualizacion").set(JSON.parse(JSON.stringify(m))).catch(function(x){ console.error("visualizacion write failed", x); });
}
function vzmUi(){ return state.vzmUi = state.vzmUi || {ed:null, histOpen:{}, tecOpen:{}, delPend:null, recien:null, colEd:null}; }
function vzmCkNew(){ return {sel:[], d:{}, all:false, editing:false}; }
function vzmCk(){ return state.vzmCk = state.vzmCk || vzmCkNew(); }
function vzmCompleta(x){ return !!(x.q && x.c && x.d); }
function vzmUltimo(x){ return (x.log && x.log.length) ? x.log.slice().sort(function(a, b){ return a.f<b.f ? 1 : -1; })[0].f : x.creado; }
function vzmLogCh(x, campo, tipo, antes, despues){ x.log.push({f:ppNowISO(), campo:campo, tipo:tipo, antes:antes==null?null:antes, despues:despues==null?null:despues}); }
function vzmPasoListo(x, i){ return i===0 || (i===1 && x && !!x.q) || (i===2 && x && !!x.q && !!x.c); }
function vzmFind(id){ return vzmMem().reg.find(function(y){ return y.id===id; }); }
function vzmIntCol(n){ return n>=7 ? "var(--accent)" : n>=4 ? "#c89b2c" : "#c0392b"; }
function vzmMmss(s){ return Math.floor(s/60)+":"+String(Math.round(s%60)).padStart(2, "0"); }
function vzmMedTot(m){ return m.fases.reduce(function(t, f){ return t + f.s; }, 0); }

/* ---- Motor (mismo cálculo que logica/motor.js) ---- */
function vzmNota(it){ var t = VZM_TE[it.id]; return Math.min(10, Math.max(1, .5*fzTo10(it.viv) + .5*(VZM_ACG[it.act]||1) - (t && t.obst && it.obs===0 ? VZM_P.PEN : 0))); }
function vzmCompute(){
  var mem = vzmMem(), hoy = fzToday(), o = {}, r30 = 0, viv30 = 0, act30 = 0, ob30 = 0, obT30 = 0;
  VZM_TECNICAS.forEach(function(t){ o[t.id] = {sw:0,sg:0,n:0,f30:0}; });
  mem.logs.forEach(function(l){
    var ago = fzDaysAgo(l.date, hoy), w = Math.pow(.5, ago/VZM_P.HALF);
    (l.items||[]).forEach(function(it){ var x = o[it.id]; if(!x) return; var g = vzmNota(it);
      x.sw += w; x.sg += w*g; x.n++;
      if(ago<30){ x.f30++; r30++; viv30 += it.viv; if(it.act>=3) act30++; if(VZM_TE[it.id].obst){ obT30++; if(it.obs===1) ob30++; } } });
  });
  mem.reg.forEach(function(r){ if(!vzmCompleta(r)) return; var gw = VZM_REG_G[r.estado||1], x = o.woop; x.sw += gw[1]; x.sg += gw[1]*gw[0]; x.n += 1; });
  var tecnicas = VZM_TECNICAS.map(function(t){ var x = o[t.id], C = (x.sg + VZM_P.K*VZM_P.PRIOR)/(x.sw + VZM_P.K);
    return Object.assign({}, t, {C:C, ev:x.n, f30:x.f30, cls: x.n<1 ? "none" : C>=7 ? "bien" : C>=5 ? "camino" : "cuesta", conf: x.n<3 ? "Hipótesis" : (x.n<8 ? "En observación" : "Confirmada")}); });
  return {tecnicas:tecnicas, r30:r30, viv:r30 ? viv30/r30 : 0, accion:r30 ? act30/r30 : 0, conObst:obT30 ? ob30/obT30 : null};
}
function vzmIndice(T){ var w = T.filter(function(t){ return t.ev>=1; }); if(!w.length) return null; var s = 0, b = 0; w.forEach(function(t){ s += t.C*(t.f30+1); b += t.f30+1; }); return s/b; }
function vzmStreak(){
  var set = {}; vzmMem().logs.forEach(function(l){ set[l.date] = 1; });
  var d = new Date(), s = 0; if(!set[toISO(d)]) d.setDate(d.getDate()-1);
  while(set[toISO(d)]){ s++; d.setDate(d.getDate()-1); }
  return s;
}
function vzmHabituales(){
  var n = {}; vzmMem().logs.forEach(function(l){ (l.items||[]).forEach(function(i){ n[i.id] = (n[i.id]||0)+1; }); });
  var top = Object.keys(n).filter(function(id){ return VZM_TE[id]; }).sort(function(a, b){ return n[b]-n[a]; }).slice(0, 6);
  ["woop","proceso","ensayo","mejor_yo","calma","resultado"].forEach(function(id){ if(top.length<6 && top.indexOf(id)<0 && VZM_TE[id]) top.push(id); });
  return top;
}

/* ---- Cabecera ---- */
function vzmView(){
  var v = diarioModuleView();
  if(v!=="comunidad" && VZM_TABS.every(function(t){ return t.id!==v; })) v = "inicio";
  return v;
}
function vzmTabLabel(id){ var t = VZM_TABS.find(function(x){ return x.id===id; }); return t ? t.label : ""; }
function vzmHeadHTML(view){
  var inAn = VZM_ANALISIS.indexOf(view)>=0;
  var where = view==="inicio" || view==="comunidad" ? '' : ' · '+(inAn ? 'Biblioteca › ' : '')+esc(vzmTabLabel(view));
  function tab(t){ return '<button type="button" class="text-tab'+(view===t.id?' active':'')+'" data-diario-module-tab="'+t.id+'" role="tab" aria-selected="'+(view===t.id)+'">'+esc(t.label)+'</button>'; }
  var main = VZM_TABS.filter(function(t){ return VZM_ANALISIS.indexOf(t.id)<0; }).map(tab).join('');
  var dd = '<div class="fz-dd'+(inAn?' is-active':'')+'">'+
      '<button type="button" class="text-tab fz-dd-btn'+(inAn?' active':'')+'" data-fz-dd aria-haspopup="true" aria-expanded="false">Biblioteca '+iconSVG('chevronDown',13)+'</button>'+
      '<div class="fz-dd-menu" role="menu">'+VZM_ANALISIS.map(function(id){
        return '<button type="button" role="menuitem" class="fz-dd-item'+(view===id?' is-on':'')+'" data-diario-module-tab="'+id+'">'+esc(vzmTabLabel(id))+'</button>';
      }).join('')+'</div>'+
    '</div>';
  return '<div class="card icp-greeting-card">'+
    '<div class="row between" style="align-items:flex-start;gap:14px;">'+
      '<div><h1 class="icp-greeting-title">Hola, '+esc(profileDisplayName())+'</h1>'+
        '<p class="sub fz-where" style="margin:6px 0 0;">Estás en <b>Visualización</b>'+where+'</p></div>'+
      '<div class="row" style="gap:8px;align-items:center;flex:none;">'+
        '<button type="button" class="icp-head-cta-info icp-comunidad-btn" data-diario-module-tab="comunidad" aria-label="Comunidad" title="Comunidad">'+iconSVG('users',14)+'</button>'+
        '<span class="icp-streak-pill">'+iconSVG('flame',14)+'<span>'+tvDaysLabel(diarioStreakDays())+' de racha</span></span>'+
      '</div>'+
    '</div>'+
    '<div class="text-tabs val-tabs fz-tabs" style="padding:0;margin-top:18px;" role="tablist" aria-label="Visualización">'+main+dd+'</div>'+
  '</div>';
}
function vzmKpisHTML(R){
  var idx = vzmIndice(R.tecnicas);
  return '<div class="val-kpis fz-kpis">'+
    '<div><b>'+vzmStreak()+'</b><span>días seguidos</span></div>'+
    '<div><b>'+vzmMem().logs.length+'</b><span>registros</span></div>'+
    '<div><b>'+vzmMem().med.length+'</b><span>meditaciones</span></div>'+
    '<div><b>'+(idx ? fzNum(idx) : '—')+'</b><span>índice de visualización</span></div>'+
  '</div>';
}

/* ---- Inicio ---- */
var VZM_INICIO_CARDS = [
  {id:"descripcion", label:"Descripción", icon:"info", color:"#E6B8DD"},
  {id:"actividades", label:"Meditaciones", icon:"play", color:"#D69CCC"},
  {id:"registro", label:"Registro", icon:"target", color:"#C987BE"},
  {id:"hoy", label:"Tareas diarias", icon:"edit", color:"#B86AAE"},
  {id:"tecnicas", label:"Mis técnicas", icon:"sparkles", color:"#A85A9E"},
  {id:"resultados", label:"Resultados", icon:"trophy", color:"#C8566F"}
];
function vzmInicioHTML(){
  var R = vzmCompute(), todayLog = vzmMem().logs.find(function(l){ return l.date===fzToday(); });
  var cards = vzmInicioCardsHTML();
  var pend = vzmMem().reg.filter(function(r){ return vzmCompleta(r) && (r.estado||1)<3; });
  var next = !todayLog ? {t:'Tu registro de hoy', d:'En menos de un minuto: qué técnica practicaste, con qué claridad, si incluiste el obstáculo y qué hiciste después.', go:'hoy', b:'Registrar hoy'}
    : !vzmMem().reg.length ? {t:'Convierte una meta en un plan', d:'En «Registro», con el método WOOP: lo que visualizas, el obstáculo que hay dentro de ti y tu plan si-entonces.', go:'registro', b:'Ir a Registro'}
    : pend.length ? {t:'Visualiza tu plan en 1 minuto', d:'Practica «'+String(pend[0].q).slice(0, 80)+(String(pend[0].q).length>80 ? '…' : '')+'» con la visualización guiada.', go:'resultados', b:'Ver en Resultados'}
    : {t:'Registro de hoy completado', d:'Mira qué técnicas te funcionan mejor y cuánto te mueven a actuar.', go:'resultados', b:'Ver mis resultados'};
  return diarioInicioCarouselHTML(cards, "visualizacion")+
    '<div class="val-page fz-page"><section class="card fz-next">'+
      '<div class="fz-next-t"><h3>'+esc(next.t)+'</h3><p class="sub">'+esc(next.d)+'</p></div>'+
      '<button type="button" class="btn primary" data-diario-module-tab="'+next.go+'">'+esc(next.b)+'</button>'+
    '</section>'+
    '<section class="card">'+vzmKpisHTML(R)+'</section></div>';
}

/* ---- Descripción ---- */
function vzmDescripcionHTML(){
  function step(n, t, d, go){ return '<li class="fz-step"><span class="val-step-n">'+n+'</span><div><b>'+esc(t)+'</b><p class="sub">'+esc(d)+'</p><button type="button" class="fz-link" data-diario-module-tab="'+go+'">Ir a '+esc(t)+' '+iconSVG('chevronRight',13)+'</button></div></li>'; }
  function cls(c, t, d){ return '<div class="fz-res '+c+'"><b>'+esc(t)+'</b><p>'+esc(d)+'</p></div>'; }
  return '<section class="card val-hero">'+
      '<h2 class="val-hero-t">Visualizar para actuar, no para soñar</h2>'+
      '<p>Imaginar solo el final feliz se siente bien, pero hace que tu mente se relaje como si ya lo hubieras logrado. Lo que funciona es visualizar el camino, imaginar el obstáculo y preparar un plan para superarlo. Así lo hacen los deportistas de élite y así lo confirma la investigación.</p>'+
      '<div class="val-hero-stats"><div><b>10</b><span>técnicas</span></div><div><b>4</b><span>meditaciones</span></div><div><b>1 min</b><span>visualización guiada</span></div></div>'+
      '<button type="button" class="btn primary" data-diario-module-tab="actividades">'+iconSVG('play',14)+'<span>'+(vzmHasData() ? 'Seguir' : 'Empezar')+'</span></button>'+
    '</section>'+
    '<section class="card"><h3>Las 5 claves</h3><ul class="val-list">'+
      '<li><b>Con todos los sentidos</b> y en primera persona.</li>'+
      '<li><b>El camino</b>, no solo la meta.</li>'+
      '<li><b>Con el obstáculo</b> que hay dentro de ti.</li>'+
      '<li><b>Con un plan</b>: «si pasa esto, entonces haré esto otro».</li>'+
      '<li><b>Seguida de una acción</b>, aunque sea pequeña.</li>'+
    '</ul><div class="pp-legend">'+VZM_MSTEP.map(function(s, i){ return '<span><i style="background:'+s.col+'"></i>'+(i+1)+'. '+esc(s.n)+'</span>'; }).join('<span class="pp-arrow">→</span>')+'</div></section>'+
    '<div class="val-desc-grid">'+
      '<section class="card"><h3>Qué vas a hacer</h3><ol class="fz-steps">'+
        step(1, "Actividades", "Cuatro meditaciones guiadas: abre tu mente a las posibilidades, diseña tu vida, convierte tus deseos en planes y descubre tu capacidad de responder.", "actividades")+
        step(2, "Registro", "Convierte una meta en un plan con el método WOOP: lo que visualizas (y cuánto lo deseas y crees posible, de 0 a 10), el obstáculo y tu plan si-entonces.", "registro")+
        step(3, "Tareas diarias", "En menos de un minuto: qué técnica practicaste, con qué claridad, si incluiste los obstáculos y qué hiciste después.", "hoy")+
        step(4, "Mis técnicas", "Las 10 técnicas con su guion, para qué sirve cada una y lo bien que te funciona.", "tecnicas")+
        step(5, "Resultados", "Tus visualizaciones en tres columnas, la visualización guiada de 1 minuto y lo efectivo que es tu modo de visualizar.", "resultados")+
      '</ol></section>'+
      '<section class="card"><h3>Qué significan tus resultados</h3>'+
        cls("is-fort", "Te funciona", "La vives con claridad y te mueve a actuar.")+
        cls("is-eme", "En práctica", "A veces te ayuda; otras se queda en una imagen.")+
        cls("is-learn", "Por mejorar", "Aún no te mueve a actuar. Prueba a añadir el obstáculo y un paso pequeño.")+
        '<p class="sub" style="margin-top:10px;">Al principio verás muchas «hipótesis»: es normal. Con los días, los resultados se confirman.</p>'+
      '</section>'+
    '</div>'+
    '<section class="card"><h3>Las 10 técnicas</h3><div class="fz-doms">'+VZM_GRUPO_ORDER.map(function(k){ var g = VZM_GRUPOS[k]; return '<div class="fz-dom-card"><span class="fz-dot" style="background:'+g.col+'"></span><div><b>'+esc(g.n)+'</b><span>'+esc(VZM_TECNICAS.filter(function(t){ return t.g===k; }).map(function(t){ return t.n; }).join(", "))+'</span></div></div>'; }).join('')+'</div></section>'+
    '<section class="card"><h3>Ten en cuenta</h3><ul class="val-list is-muted">'+
      '<li>Visualizar no hace que las cosas lleguen solas: te prepara para conseguirlas.</li>'+
      '<li>Si no ves imágenes con claridad, no pasa nada: puedes visualizar con palabras, sensaciones o escribiendo.</li>'+
      '<li>Si una imagen te angustia, para, respira y vuelve a algo que sí depende de ti.</li>'+
      '<li>Tus respuestas son privadas: solo las ves tú.</li>'+
      '<li>Si tienes miedos intensos o imágenes difíciles que se repiten, habla con un profesional. Si en algún momento piensas en hacerte daño, llama al <b>024</b> (gratuito, 24 horas). En una emergencia, al <b>112</b>.</li>'+
    '</ul></section>';
}

/* ---- Actividades: vídeo + 4 meditaciones (versión guiada por fases si no hay vídeo) ---- */
function vzmMp(){ return state.vzmMp = state.vzmMp || {id:"m1", i:0, left:VZM_MED[0].fases[0].s, playing:false, fin:false}; }
function vzmYtId(u){ var m = String(u||"").match(/(?:youtu\.be\/|v=|embed\/)([\w-]{11})/); return m ? m[1] : null; }
function vzmVecesMed(id){ return vzmMem().med.filter(function(x){ return x.id===id; }).length; }
function vzmPlayerHTML(){
  var mp = vzmMp(), m = VZM_MD[mp.id];
  if(m.video){ var y = vzmYtId(m.video);
    return y ? '<div class="vzm-vbox"><iframe src="https://www.youtube.com/embed/'+esc(y)+'?rel=0" title="'+esc(m.n)+'" allow="autoplay; encrypted-media; picture-in-picture" allowfullscreen></iframe></div>'
             : '<div class="vzm-vbox"><video id="vzm-video" src="'+esc(m.video)+'" controls playsinline></video></div>'; }
  var tot = vzmMedTot(m), idx = VZM_MED.findIndex(function(x){ return x.id===mp.id; });
  if(mp.fin) return '<div class="vzm-vbox vzm-gv"><div class="vzm-gvin"><span class="vzm-gk">Meditación completada</span><div class="vzm-gtxt">Gracias por regalarte este momento.</div>'+
    '<div class="row" style="justify-content:center;gap:8px;"><button type="button" class="btn" data-vzm="medgo:'+mp.id+'">Repetir</button>'+(idx<VZM_MED.length-1 ? '<button type="button" class="btn vzm-ghost" data-vzm="medgo:'+VZM_MED[idx+1].id+'">Siguiente</button>' : '')+'</div></div></div>';
  var f = m.fases[mp.i], hecho = m.fases.slice(0, mp.i).reduce(function(t, x){ return t + x.s; }, 0) + (f.s - mp.left);
  return '<div class="vzm-vbox vzm-gv"><div class="vzm-gvin">'+
      '<span class="vzm-gk">'+(mp.i+1)+' de '+m.fases.length+' · '+esc(f.t)+'</span>'+
      '<div class="vzm-gtxt">'+esc(mp.playing || hecho>0 ? f.txt : m.n)+'</div>'+
      (!mp.playing && hecho===0 ? '<p class="vzm-gsub">Busca un lugar tranquilo. Pulsa reproducir cuando estés listo.</p>' : '')+'</div>'+
    '<div class="vzm-vctl"><button type="button" class="vzm-vplay" data-vzm="'+(mp.playing ? 'pausa:0' : 'play:0')+'" aria-label="'+(mp.playing ? 'Pausar' : 'Reproducir')+'">'+(mp.playing ? '❚❚' : '▶')+'</button>'+
      '<button type="button" class="vzm-vbar" data-vzm="fase:0" aria-label="Saltar a la siguiente fase"><i style="width:'+(hecho/tot*100)+'%"></i></button><span class="vzm-vtime">'+vzmMmss(hecho)+' / '+vzmMmss(tot)+'</span></div></div>';
}
function vzmActividadesHTML(){
  var mp = vzmMp(), m = VZM_MD[mp.id], mem = vzmMem();
  var h = '<section class="card vzm-player"><div id="vzm-player">'+vzmPlayerHTML()+'</div>'+
    '<h3 style="margin:12px 2px 2px;">'+esc(m.n)+'</h3><p class="sub" style="margin:0 2px;">'+esc(m.desc)+' · '+vzmMmss(vzmMedTot(m))+' min</p></section>'+
    '<div class="fz-dom"><span class="fz-dot" style="background:#6a5a9e"></span>Meditaciones</div>';
  VZM_MED.forEach(function(x, n){ var on = x.id===mp.id, v = vzmVecesMed(x.id);
    h += '<button type="button" class="card vzm-medc'+(on?' is-on':'')+'" data-vzm="medgo:'+x.id+'">'+
      '<span class="vzm-mnum">'+(on && mp.playing ? '▶' : n+1)+'</span>'+
      '<span class="vzm-medt"><b>'+esc(x.n)+'</b><span class="sub">'+esc(x.desc)+'</span>'+
      '<span class="fz-tags"><span class="fz-tag is-conf">⏱ '+vzmMmss(vzmMedTot(x))+' min</span>'+(x.video ? '<span class="fz-tag is-fort">Vídeo</span>' : '<span class="fz-tag is-conf">Guiada</span>')+(v ? '<span class="fz-tag is-fort">✓ '+v+' '+(v===1 ? 'vez' : 'veces')+'</span>' : '')+'</span></span></button>';
  });
  if(mem.med.length) h += '<p class="sub" style="text-align:center;">Has completado '+mem.med.length+' '+(mem.med.length===1 ? 'meditación' : 'meditaciones')+'. Última: '+ppFdt(mem.med[mem.med.length-1].f)+'.</p>';
  return h;
}
function vzmPintarPlayer(){ var el = document.getElementById('vzm-player'); if(el){ el.innerHTML = vzmPlayerHTML(); vzmBind(el); } }
function vzmPausar(){ var mp = vzmMp(); mp.playing = false; clearInterval(state.vzmMpTm); state.vzmMpTm = null; }
function vzmReproducir(){
  var mp = vzmMp(); if(mp.fin) return; mp.playing = true; clearInterval(state.vzmMpTm);
  state.vzmMpTm = setInterval(vzmTickMed, 1000);
}
function vzmTickMed(){
  if(!document.getElementById('vzm-player')){ vzmPausar(); return; }   /* el usuario salió de Actividades */
  var mp = vzmMp(), m = VZM_MD[mp.id]; mp.left--;
  if(mp.left<=0){ mp.i++; if(mp.i>=m.fases.length){ vzmCompletarMed(); return; } mp.left = m.fases[mp.i].s; }
  vzmPintarPlayer();
}
function vzmCompletarMed(){
  var mp = vzmMp(); vzmPausar(); mp.fin = true;
  vzmMem().med.push({id:mp.id, f:ppNowISO()}); vzmPersist(); tvToast("Meditación completada", "ok");
  if(document.getElementById('vzm-player')) vzmRerender();
}
function vzmElegirMed(id){
  vzmPausar(); state.vzmMp = {id:id, i:0, left:VZM_MD[id].fases[0].s, playing:false, fin:false};
  if(!VZM_MD[id].video) vzmReproducir();
  renderVisualizacion(); window.scrollTo(0, 0);
}

/* ---- Registro (WOOP) ---- */
function vzmEscala10HTML(sel, k, lo, hi){
  var b = '';
  for(var n=0; n<=10; n++) b += '<button type="button" class="abm-s10-b'+(sel===n?' is-on':'')+'" style="'+(sel===n?'background:'+vzmIntCol(n)+';border-color:transparent;':'')+'" data-vzm="'+k+':'+n+'" aria-pressed="'+(sel===n)+'">'+n+'</button>';
  return '<div class="abm-s10">'+b+'</div><div class="abm-s10l"><span>0 · '+esc(lo)+'</span><span>10 · '+esc(hi)+'</span></div>';
}
function vzmRegistroHTML(){
  var U = vzmUi(), M = vzmMem().reg;
  if(!U.ed) U.ed = {id:null, step:0, modo:"nuevo"};
  var ed = U.ed, x = ed.id ? vzmFind(ed.id) : null;
  if(ed.id && !x){ U.ed = ed = {id:null, step:0, modo:"nuevo"}; }
  var st = VZM_MSTEP[ed.step];
  var h = '<section class="card"><h3>Tu registro de visualizaciones</h3><p class="sub">Imaginar solo el final feliz quita energía. Lo que funciona es el método <b>WOOP</b>: ver con detalle lo que quieres, imaginar el <b>obstáculo</b> que hay dentro de ti y preparar un <b>plan si-entonces</b> para superarlo. Tres pasos, en orden.</p>'+
    '<div class="pp-legend">'+VZM_MSTEP.map(function(s, i){ return '<span><i style="background:'+s.col+'"></i>'+(i+1)+'. '+esc(s.n)+'</span>'; }).join('<span class="pp-arrow">→</span>')+'</div></section>';
  h += '<section class="card pp-wz" style="border-top:4px solid '+st.col+'">'+
    '<div class="pp-steps">'+VZM_MSTEP.map(function(s, i){
      var hecho = x && x[s.k], act = i===ed.step, ok = vzmPasoListo(x, i);
      return '<span class="pp-step'+(act?' is-act':hecho?' is-done':'')+'" style="'+(act?'background:'+s.col+';':'')+'">'+(hecho && !act ? '✓ ' : ok ? '' : '🔒 ')+(i+1)+'. '+esc(s.n)+'</span>';
    }).join('')+'</div>'+
    '<span class="fz-stepk" style="color:'+st.col+'">'+(!ed.id ? 'Nueva visualización · ' : '')+'Paso '+(ed.step+1)+' de 3 · '+esc(st.n)+(ed.modo==="editar" ? ' · editando' : '')+'</span>'+
    '<h3>'+esc(st.q)+'</h3><p class="sub">'+esc(st.d)+'</p>';
  if(ed.step>=1) h += '<div class="fz-res" style="border-left-color:'+VZM_COL.q+'"><div class="fz-lbl" style="margin-top:0">Lo que visualizo · deseo '+x.des+'/10 · confianza '+x.conf+'/10</div><p>'+esc(x.q)+'</p></div>';
  if(ed.step>=2) h += '<div class="fz-res" style="border-left-color:'+VZM_COL.c+';margin-top:8px"><div class="fz-lbl" style="margin-top:0">El obstáculo</div><p>'+esc(x.c)+'</p></div>';
  var val = ed.draft!=null ? ed.draft : (x ? x[st.k] : "");
  h += '<textarea class="fz-input pp-ta" id="vzm-wz" rows="3" placeholder="'+esc(st.hint)+'">'+esc(val||"")+'</textarea>';
  if(ed.step===0){
    var de = ed.des!==undefined ? ed.des : (x ? x.des : null), co = ed.conf!==undefined ? ed.conf : (x ? x.conf : null);
    h += '<p class="fz-q">¿Cuánto lo deseas, de 0 a 10?</p>'+vzmEscala10HTML(de, "des", "Nada", "Muchísimo")+
      '<p class="fz-q">¿Cuánto crees que puedes lograrlo, de 0 a 10?</p>'+vzmEscala10HTML(co, "conf", "Nada", "Totalmente")+
      (co!=null && co<=VZM_P.CONF_BAJA ? '<p class="em-msg">Tu confianza es baja. Prueba a visualizar un paso más pequeño de esta meta: así el plan te comprometerá más.</p>' : '');
  }
  h += '<div class="row" style="gap:8px;margin-top:14px;flex-wrap:wrap;"><button type="button" class="btn primary" style="background:'+st.col+';border-color:'+st.col+'" data-vzm="paso:0">'+esc(ed.modo==="editar" ? "Guardar cambios" : st.next)+'</button>'+
    (ed.id ? '<button type="button" class="btn" data-vzm="edclose:0">'+(ed.modo==="editar" ? 'Cancelar' : 'Terminar más tarde')+'</button>' : '')+'</div>';
  if(ed.modo==="nuevo" && ed.step===2) h += '<p class="sub" style="margin-top:8px;">Este paso se habilita solo cuando has imaginado el obstáculo.</p>';
  h += '</section>';
  if(M.length) h += '<p class="sub" style="text-align:center;">Tus visualizaciones guardadas están en <button type="button" class="fz-link" data-diario-module-tab="resultados">Biblioteca › Resultados</button>.</p>';
  return h;
}

