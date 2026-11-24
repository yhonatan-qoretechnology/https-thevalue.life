/* ---- Hoy ---- */
function vzmHoyHTML(){
  var mem = vzmMem(), ck = vzmCk(), hoy = fzToday(), todayLog = mem.logs.find(function(l){ return l.date===hoy; });
  var h = '<section class="card">'+vzmKpisHTML(vzmCompute())+'</section>';
  var pend = mem.reg.filter(function(r){ return vzmCompleta(r) && (r.estado||1)<3; });
  if(pend.length) h += '<section class="card vzm-guided"><span class="fz-stepk" style="color:#6a5a9e">Visualización guiada · 1 minuto</span><p class="sub">Practica tu plan: <b>'+esc(pend[0].q)+'</b></p><button type="button" class="btn primary vzm-violet" data-vzm="guiar:'+pend[0].id+'">'+iconSVG('play',14)+'<span>Visualizar ahora</span></button></section>';
  if(todayLog && !ck.editing){
    var manual = todayLog.items.filter(function(i){ return !i.guiada; });
    return h + '<section class="card val-empty fz-done">'+iconSVG('check',30)+'<h3>Registro de hoy completado</h3>'+
      '<p class="sub">Hoy practicaste: '+esc(todayLog.items.map(function(i){ return VZM_TE[i.id] ? emLow(VZM_TE[i.id].n) : i.id; }).filter(function(v, i, a){ return a.indexOf(v)===i; }).join(" y "))+'.</p>'+
      '<div class="row" style="gap:8px;justify-content:center;flex-wrap:wrap;"><button type="button" class="btn primary" data-diario-module-tab="resultados">Ver mis resultados</button>'+(manual.length ? '<button type="button" class="btn" data-vzm="edit:0">Editar</button>' : '<button type="button" class="btn" data-vzm="edit:0">Añadir una técnica</button>')+'</div>'+
      '<p class="sub" style="margin-top:12px;">¿Tienes una meta en mente? Conviértela en un plan en <button type="button" class="fz-link" data-diario-module-tab="registro">Registro</button>.</p></section>';
  }
  function chip(t){ var on = ck.sel.indexOf(t.id)>=0; return '<button type="button" class="val-fchip fz-chip'+(on?' is-on':'')+'" data-vzm="tog:'+t.id+'"'+(!on && ck.sel.length>=2?' disabled':'')+' aria-pressed="'+on+'"><span class="fz-dot" style="background:'+VZM_GRUPOS[t.g].col+'"></span>'+esc(t.n)+'</button>'; }
  h += '<section class="card"><span class="fz-stepk">Paso 1 de 2 · 10 segundos</span><h3>¿Qué visualizaste hoy?</h3><p class="sub">Elige una o dos técnicas. Si aún no has visualizado, elige una y practícala ahora con su guion.</p>';
  if(ck.all) h += VZM_GRUPO_ORDER.map(function(k){ var g = VZM_GRUPOS[k]; return '<div class="fz-dom"><span class="fz-dot" style="background:'+g.col+'"></span>'+esc(g.n)+'</div><div class="fz-chips">'+VZM_TECNICAS.filter(function(t){ return t.g===k; }).map(chip).join('')+'</div>'; }).join('')+'<button type="button" class="fz-link" data-vzm="all:0">Ver solo mis habituales</button>';
  else { var top = vzmHabituales(), extra = ck.sel.filter(function(id){ return top.indexOf(id)<0; });
    h += '<div class="fz-dom">Tus habituales</div><div class="fz-chips">'+top.concat(extra).map(function(id){ return chip(VZM_TE[id]); }).join('')+'</div><button type="button" class="fz-link" data-vzm="all:1">Ver todas (10)</button>'; }
  h += '</section>';
  if(ck.sel.length){
    h += '<section class="card"><span class="fz-stepk">Paso 2 de 2 · 40 segundos</span><h3>¿Cómo fue?</h3>';
    ck.sel.forEach(function(id){
      var t = VZM_TE[id], d = ck.d[id] || (ck.d[id] = {t:""});
      h += '<div class="fz-rate"><h4>'+esc(t.n)+'</h4><p class="em-msg"><b>Cómo hacerla ('+t.min+' min):</b> '+esc(t.como)+'</p>'+
        '<input type="text" class="fz-input" data-vzm-t="'+id+'" maxlength="200" placeholder="Qué visualizaste, en una frase (opcional)" value="'+esc(d.t||"")+'">'+
        '<p class="fz-q">¿Con qué claridad lo viste?</p><div class="fz-scale">'+VZM_VIV.map(function(l, i){ return '<button type="button" class="fz-sc'+(d.viv===i+1?' is-on':'')+'" data-vzm="viv:'+id+':'+(i+1)+'" aria-pressed="'+(d.viv===i+1)+'"><b>'+(i+1)+'</b><span>'+esc(l)+'</span></button>'; }).join('')+'</div>'+
        (t.obst ? '<p class="fz-q">¿Incluiste los obstáculos?</p><div class="fz-pair">'+["No","Sí"].map(function(l, i){ return '<button type="button" class="fz-pair-b'+(d.obs===i?' is-on':'')+'" data-vzm="obs:'+id+':'+i+'">'+l+'</button>'; }).join('')+'</div>'+
          (d.obs===0 ? '<p class="em-msg">Imaginar solo el final feliz quita energía. La próxima vez, añade el obstáculo y cómo lo superarías.</p>' : '') : '')+
        '<p class="fz-q">¿Qué hiciste después?</p><div class="fz-pair">'+VZM_ACTUO.map(function(a){ return '<button type="button" class="fz-pair-b'+(d.act===a.v?' is-on':'')+'" data-vzm="act:'+id+':'+a.v+'">'+esc(a.n)+'</button>'; }).join('')+'</div></div>';
    });
    h += '</section>';
    var ok = ck.sel.every(function(id){ var d = ck.d[id]; return d && d.viv && d.act && (!VZM_TE[id].obst || d.obs!==undefined); });
    h += '<div class="fz-savebar"><button type="button" class="btn primary" data-vzm="save:0"'+(ok?'':' disabled')+'>'+iconSVG('check',15)+'<span>Guardar registro de hoy</span></button>'+(ok?'':'<span class="sub">Responde las preguntas de cada técnica.</span>')+'</div>';
  }
  return h;
}

/* ---- Mis técnicas ---- */
function vzmTecnicasHTML(){
  var R = vzmCompute(), U = vzmUi(), T = {}; R.tecnicas.forEach(function(t){ T[t.id] = t; });
  var usadas = R.tecnicas.filter(function(t){ return t.ev>=1; }), mejor = usadas.slice().sort(function(a, b){ return b.C-a.C; })[0];
  var h = '<section class="card"><h3>Tus 10 técnicas</h3><p class="sub">Cada técnica sirve para algo distinto. La nota de 1 a 10 mide lo bien que te funciona: con qué claridad la vives y cuánto te mueve a actuar. Sin datos, todas parten de 5,5.</p>'+
    '<div class="vzm-tsum">'+VZM_GRUPO_ORDER.map(function(k){ var g = VZM_GRUPOS[k], L = R.tecnicas.filter(function(t){ return t.g===k; }), u = L.filter(function(t){ return t.ev>=1; }), m = u.length ? u.reduce(function(s, t){ return s + t.C; }, 0)/u.length : null;
      return '<div class="vzm-tsumc" style="border-top-color:'+g.col+'"><b>'+(m ? fzNum(m) : '–')+'</b><span>'+esc(g.n)+'</span><small>'+u.length+' de '+L.length+' usadas</small></div>'; }).join('')+'</div>'+
    (mejor ? '<p class="sub" style="margin-top:10px;">La que mejor te funciona: <b>'+esc(mejor.n)+'</b> ('+fzNum(mejor.C)+').</p>' : '')+'</section>';
  VZM_GRUPO_ORDER.forEach(function(k){
    var g = VZM_GRUPOS[k];
    h += '<section class="card"><div class="fz-dom" style="margin-top:0"><span class="fz-dot" style="background:'+g.col+'"></span>'+esc(g.n)+'</div><div class="fz-cap-grid">';
    VZM_TECNICAS.filter(function(t){ return t.g===k; }).forEach(function(t0){
      var t = T[t0.id], open = !!U.tecOpen[t.id];
      h += '<div class="fz-cap" style="border-left:4px solid '+g.col+'">'+
        '<div class="fz-cap-h"><b>'+esc(t.n)+'</b><span class="fz-score'+(t.ev?'':' is-muted')+'">'+fzNum(t.C)+'</span></div>'+
        '<p class="sub">'+esc(t.para)+'</p>'+
        '<div class="fz-bars"><span>Te funciona</span><div class="fz-bar"><i style="width:'+(t.C*10)+'%;background:'+g.col+'"></i></div></div>'+
        '<div class="fz-tags"><span class="fz-tag is-conf">⏱ '+t.min+' min</span>'+(t.obst ? '<span class="fz-tag is-dorm">Incluye el obstáculo</span>' : '')+'<span class="fz-tag '+VZM_CLS[t.cls][1]+'">'+VZM_CLS[t.cls][0]+'</span>'+(t.f30 ? '<span class="fz-tag is-conf">'+t.f30+' '+(t.f30===1?'vez':'veces')+' este mes</span>' : '')+'</div>'+
        (open ? '<div class="vzm-tbody"><div class="fz-lbl">Cómo hacerla</div><ol class="vzm-tsteps">'+(t.pasos||[t.como]).map(function(p){ return '<li>'+esc(p)+'</li>'; }).join('')+'</ol><p class="em-msg"><b>Por qué funciona:</b> '+esc(t.evid)+'</p></div>' : '')+
        '<div class="row between" style="gap:8px;margin-top:10px;flex-wrap:wrap;"><button type="button" class="fz-link" data-vzm="ttec:'+t.id+'">'+(open ? 'Ocultar' : 'Ver cómo hacerla')+'</button>'+
          (t.id==="woop" ? '<button type="button" class="btn" data-diario-module-tab="registro">Crear un WOOP</button>' : '<button type="button" class="btn" data-vzm="practicar:'+t.id+'">Practicar y registrar</button>')+'</div>'+
      '</div>';
    });
    h += '</div></section>';
  });
  return h;
}

/* ---- Resultados ---- */
function vzmHistHTML(x){
  return '<div class="pp-hist">'+x.log.slice().sort(function(p, q){ return p.f<q.f ? 1 : -1; }).map(function(l){
    var t = esc(VZM_CAMPO[l.campo]||l.campo)+': '+esc(VZM_TIPO[l.tipo]||l.tipo);
    if(l.campo==="des" || l.campo==="conf") t += l.antes==null ? ' «'+l.despues+'/10»' : ' ('+l.antes+'/10 → '+l.despues+'/10)';
    else if(l.campo==="estado") t += ' ('+esc(VZM_EST_LBL[l.antes-1]||"–")+' → '+esc(VZM_EST_LBL[l.despues-1]||"")+')';
    else if(l.tipo==="editado") t += '<br><span class="sub">Antes: «'+esc(ppCorto(l.antes))+'»<br>Ahora: «'+esc(ppCorto(l.despues))+'»</span>';
    else if(l.despues) t += ' «'+esc(ppCorto(l.despues))+'»';
    return '<div class="pp-hist-i"><b>'+ppFdt(l.f)+'</b> · '+t+'</div>';
  }).join('')+'</div>';
}
function vzmColsHTML(){
  var U = vzmUi(), mem = vzmMem();
  var M = mem.reg.slice().sort(function(p, q){ return (p.id===U.recien ? -1 : q.id===U.recien ? 1 : 0) || (((p.estado||1)===3)-((q.estado||1)===3)) || (vzmUltimo(q)<vzmUltimo(p) ? -1 : 1); });
  var h = '<section class="card"><h3>Tus visualizaciones en tres columnas</h3><p class="sub">Lo que visualizas, el obstáculo y tu plan para superarlo.</p>';
  if(!M.length) return h+'<p class="sub">Aún no has registrado ninguna visualización.</p><button type="button" class="fz-link" data-diario-module-tab="registro">Ir a Registro '+iconSVG('chevronRight',13)+'</button></section>';
  h += '<div class="pp-cols pp-colhead">'+VZM_MSTEP.map(function(s){ return '<div class="pp-colh" style="background:'+s.col+'">'+esc(s.n)+'</div>'; }).join('')+'</div>';
  M.forEach(function(x){
    var nuevo = x.id===U.recien, est = x.estado||1, ng = mem.logs.reduce(function(t, l){ return t + (l.items||[]).filter(function(i){ return i.guiada===x.id; }).length; }, 0);
    h += '<div class="pp-exp'+(nuevo?' is-new':'')+'" id="vzm-row-'+x.id+'"><div class="pp-cols">'+VZM_MSTEP.map(function(s, i){
      var cambios = x.log.filter(function(l){ return l.campo===s.k; }).sort(function(a, b){ return a.f<b.f ? -1 : 1; }), ult = cambios[cambios.length-1];
      if(U.colEd && U.colEd.id===x.id && U.colEd.k===s.k){
        var sel = '';
        if(i===0) ["des","conf"].forEach(function(f){ sel += '<label class="fz-q" for="vzm-c'+f+'-'+x.id+'" style="margin:6px 0 2px;">'+(f==="des" ? 'Deseo' : 'Confianza')+' (0-10)</label><select class="fz-input" id="vzm-c'+f+'-'+x.id+'">'; for(var n=0; n<=10; n++) sel += '<option value="'+n+'"'+(x[f]===n?' selected':'')+'>'+n+'</option>'; sel += '</select>'; });
        return '<div class="pp-colc is-edit" style="border-top-color:'+s.col+'"><span class="pp-colk" style="color:'+s.col+'">'+esc(s.n)+'</span><textarea class="fz-input pp-ta" id="vzm-ce-'+x.id+'-'+s.k+'" rows="4">'+esc(x[s.k]||"")+'</textarea>'+sel+
          '<button type="button" class="btn primary" style="background:'+s.col+';border-color:'+s.col+'" data-vzm="cellsave:'+x.id+':'+s.k+'">Guardar</button><button type="button" class="fz-link" data-vzm="cellcancel:0">Cancelar</button></div>';
      }
      if(!x[s.k]){ var ok = vzmPasoListo(x, i); return '<div class="pp-colc is-empty"><span class="pp-colk">'+esc(s.n)+'</span>'+(ok ? 'Pendiente<br><button type="button" class="fz-link" data-vzm="celled:'+x.id+':'+s.k+'">Definir</button>' : '🔒 Se habilita al definir el obstáculo')+'</div>'; }
      return '<div class="pp-colc" style="border-top-color:'+s.col+'"><span class="pp-colk" style="color:'+s.col+'">'+esc(s.n)+'</span><p>'+esc(x[s.k])+'</p>'+
        (i===0 ? '<div class="fz-tags"><span class="fz-tag" style="background:'+vzmIntCol(x.des)+';color:#fff;">Deseo '+x.des+'/10</span><span class="fz-tag" style="background:'+vzmIntCol(x.conf)+';color:#fff;">Confianza '+x.conf+'/10</span></div>' : '')+
        (i===2 ? '<div class="fz-tags"><span class="fz-tag '+(est===3 ? 'is-fort' : est===2 ? 'is-eme' : 'is-des')+'">'+VZM_EST_LBL[est-1]+'</span>'+(ng ? '<span class="fz-tag is-conf">'+ng+' '+(ng===1 ? 'guiada' : 'guiadas')+'</span>' : '')+'</div>' : '')+
        '<p class="pp-cmeta">'+(cambios.length>1 ? (cambios.length-1)+' '+(cambios.length===2 ? 'cambio' : 'cambios')+' · último '+ppFdt(ult.f) : ult ? 'Definido el '+ppFdt(ult.f) : '')+'</p>'+
        '<button type="button" class="fz-link" data-vzm="celled:'+x.id+':'+s.k+'">Editar</button></div>';
    }).join('')+'</div>'+
    (nuevo ? '<p class="pp-new">'+iconSVG('check',13)+' Acabas de completar esta visualización. Practícala ahora en un minuto.</p>' : '')+
    (vzmCompleta(x) ? '<button type="button" class="btn primary vzm-violet vzm-guiar" data-vzm="guiar:'+x.id+'">'+iconSVG('play',14)+'<span>Visualizar ahora · 1 minuto</span></button>'+
      '<div class="fz-pair is-3 pp-est">'+VZM_EST_LBL.map(function(l, j){ return '<button type="button" class="fz-pair-b'+(est===j+1?' is-on':'')+'" data-vzm="est:'+x.id+':'+(j+1)+'">'+esc(l)+'</button>'; }).join('')+'</div>' : '')+
    '<div class="pp-links">'+
      '<button type="button" class="fz-link" data-vzm="thist:'+x.id+'">'+(U.histOpen[x.id] ? 'Ocultar' : 'Ver')+' historial ('+x.log.length+')</button>'+
      '<button type="button" class="fz-link is-danger" data-vzm="delreg:'+x.id+'">'+(U.delPend===x.id ? '¿Seguro? Pulsa otra vez' : 'Eliminar')+'</button>'+
    '</div>'+
    (U.histOpen[x.id] ? vzmHistHTML(x) : '')+
    '</div>';
  });
  var inc = M.filter(function(x){ return !vzmCompleta(x); }).length;
  return h+(inc ? '<p class="sub" style="margin-top:8px;">'+(inc===1 ? 'Una visualización está' : inc+' visualizaciones están')+' sin completar.</p>' : '')+'<button type="button" class="fz-link" data-diario-module-tab="registro">Ir a Registro '+iconSVG('chevronRight',13)+'</button></section>';
}
function vzmResultadosHTML(){
  var mem = vzmMem(), R = vzmCompute(), con = R.tecnicas.filter(function(t){ return t.ev>=1; }), hoy = fzToday();
  var h = '';
  var nada = mem.logs.filter(function(l){ return fzDaysAgo(l.date, hoy)<14; }).reduce(function(t, l){ return t + (l.items||[]).filter(function(i){ return i.viv===1; }).length; }, 0);
  if(nada>=5) h += '<section class="card em-support"><h3>¿Te cuesta ver imágenes?</h3><p>Has marcado varias veces «Nada claro». Es más común de lo que parece: algunas personas apenas forman imágenes mentales, y no pasa nada. Visualizar también funciona con <b>palabras</b> (descríbetelo por dentro), con <b>sensaciones</b> (qué sentirías en el cuerpo) o <b>escribiéndolo</b>. Lo importante es el obstáculo, el plan y la acción.</p></section>';
  h += vzmColsHTML();
  if(!con.length) return h+'<section class="card val-empty">'+iconSVG('sparkles',30)+'<h3>Faltan registros</h3><p class="sub">Para ver el resto de resultados haz algún registro en «Tareas diarias» o completa una visualización en «Registro».</p><div class="row" style="justify-content:center;"><button type="button" class="btn primary" data-diario-module-tab="hoy">Registrar hoy</button></div></section>';
  var idx = vzmIndice(R.tecnicas);
  h += '<section class="card fz-resil"><div class="row between" style="align-items:baseline;gap:12px;"><h3>Índice de visualización efectiva</h3><span class="fz-big">'+fzNum(idx)+'</span></div>'+
    '<div class="fz-bar is-lg"><i style="width:'+(idx*10)+'%"></i></div><p class="sub">Lo bien que visualizas para actuar: con claridad, con obstáculos y pasando a la acción.</p></section>';
  if(R.r30){
    if(R.conObst!=null){ var p = R.conObst;
      h += '<section class="card"><h3>Con obstáculo o fantasía</h3><p class="sub">Cuando visualizas un resultado, incluyes el obstáculo el <b>'+Math.round(p*100)+' %</b> de las veces.</p>'+
        '<div class="em-meter"><i style="width:'+(p*100)+'%;background:var(--accent)"></i><i style="flex:1;background:var(--warn, #b5652a)"></i></div>'+
        (p<VZM_P.AVISO_OBST ? '<div class="fz-res is-dorm"><div class="fz-res-top"><b>Cuidado con la fantasía positiva</b></div><p>Imaginar solo el final feliz hace que la mente se relaje como si ya lo hubieras logrado y te quita energía para conseguirlo. Añade siempre el obstáculo y cómo lo superarías, o usa el Registro WOOP.</p></div>' : '<p class="sub">Bien: incluir el obstáculo convierte la visualización en preparación.</p>')+'</section>'; }
    h += '<section class="card"><h3>Claridad y acción</h3>'+
      '<div class="abm-big2">'+fzNum(R.viv)+' <span>de 5 de claridad media</span></div>'+
      '<div class="abm-big2">'+Math.round(R.accion*100)+' % <span>de tus visualizaciones te llevaron a dar un paso</span></div>'+
      '<p class="sub">'+(R.accion>=.5 ? 'Tus visualizaciones se convierten en acción. Así es como funcionan.' : 'Una visualización vale lo que te mueve a hacer. Al terminar, decide un paso pequeño para hoy.')+'</p></section>';
  }
  var baja = mem.reg.filter(function(r){ return vzmCompleta(r) && (r.estado||1)<3 && r.conf!=null && r.conf<=VZM_P.CONF_BAJA; });
  if(baja.length) h += '<section class="card"><h3>Confianza baja</h3><p class="sub">Cuando crees poco que puedes lograrlo, es mejor visualizar un paso más pequeño de la meta.</p><div class="fz-res-list">'+baja.map(function(r){
      return '<div class="fz-res is-learn"><div class="fz-res-top"><b>'+esc(r.q)+'</b><span>'+r.conf+'/10</span></div><p>¿Cuál es el primer paso de esta meta en el que confías al menos un 7? Visualiza ese paso.</p><button type="button" class="fz-link" data-vzm="celled:'+r.id+':q">Editar esta visualización</button></div>'; }).join('')+'</div></section>';
  var bien = con.filter(function(t){ return t.cls==="bien"; }).sort(function(a, b){ return b.C-a.C; }).slice(0, 4);
  if(bien.length) h += '<section class="card"><h3>Técnicas que mejor te funcionan</h3><div class="fz-res-list">'+bien.map(function(t){ return '<div class="fz-res is-fort"><div class="fz-res-top"><b>'+esc(t.n)+'</b><span>'+fzNum(t.C)+'</span></div><p>'+esc(t.para)+'</p></div>'; }).join('')+'</div></section>';
  var probar = R.tecnicas.filter(function(t){ return t.ev<1; }).slice(0, 3);
  if(probar.length) h += '<section class="card"><h3>Técnicas por probar</h3><p class="sub">Tener varias técnicas te da una para cada momento.</p><div class="fz-res-list">'+probar.map(function(t){ return '<div class="fz-res is-dorm"><div class="fz-res-top"><b>'+esc(t.n)+'</b><span class="sub">'+t.min+' min</span></div><p>'+esc(t.como)+'</p><button type="button" class="fz-link" data-vzm="practicar:'+t.id+'">Practicar y registrar</button></div>'; }).join('')+'</div></section>';
  return h;
}

/* ---- Visualización guiada de 1 minuto (capa a pantalla completa) ---- */
function vzmGuiar(id){
  var x = vzmFind(id); if(!x || !vzmCompleta(x)) return;
  vzmPausar();
  state.vzmGd = {id:id, i:0, left:10, fin:false, fases:[
    {t:"Respira", s:10, txt:"Cierra los ojos si puedes. Respira hondo tres veces, despacio."},
    {t:"Tu deseo", s:20, txt:x.q, ayuda:"Imagina que ya está pasando. ¿Qué ves? ¿Qué oyes? ¿Qué sientes en el cuerpo?"},
    {t:"El obstáculo", s:15, txt:x.c, ayuda:"Imagina el momento exacto en que aparece. Míralo de frente."},
    {t:"Tu plan", s:20, txt:x.d, ayuda:"Ahora imagínate haciéndolo, paso a paso, en ese mismo momento."}
  ]};
  var el = document.getElementById('vzm-guia');
  if(!el){ el = document.createElement('div'); el.id = 'vzm-guia'; el.setAttribute('role', 'dialog'); el.setAttribute('aria-modal', 'true'); el.setAttribute('aria-label', 'Visualización guiada'); el.innerHTML = '<div class="vzm-gbox"></div>'; document.body.appendChild(el);
    el.addEventListener('click', function(ev){ var b = ev.target.closest('[data-vzg]'); if(!b) return; var p = b.getAttribute('data-vzg').split(':');
      if(p[0]==="sig") vzmGuiaSaltar(); else if(p[0]==="salir") vzmCerrarGuia(); else if(p[0]==="fin") vzmFinGuia(+p[1]); }); }
  vzmPintarGuia(); clearInterval(state.vzmGdTm); state.vzmGdTm = setInterval(vzmGuiaTick, 1000);
}
function vzmGuiaTick(){ var gd = state.vzmGd; if(!gd || gd.fin) return; gd.left--; if(gd.left<=0){ gd.i++; if(gd.i>=gd.fases.length){ gd.fin = true; clearInterval(state.vzmGdTm); } else gd.left = gd.fases[gd.i].s; } vzmPintarGuia(); }
function vzmGuiaSaltar(){ var gd = state.vzmGd; if(!gd) return; gd.i++; if(gd.i>=gd.fases.length){ gd.fin = true; clearInterval(state.vzmGdTm); } else gd.left = gd.fases[gd.i].s; vzmPintarGuia(); }
function vzmCerrarGuia(){ clearInterval(state.vzmGdTm); state.vzmGd = null; var el = document.getElementById('vzm-guia'); if(el) el.classList.remove('show'); document.body.classList.remove('vzm-lock'); }
function vzmPintarGuia(){
  var el = document.getElementById('vzm-guia'), gd = state.vzmGd; if(!el) return;
  if(!gd){ el.classList.remove('show'); return; }
  el.classList.add('show'); document.body.classList.add('vzm-lock');
  var box = el.querySelector('.vzm-gbox');
  if(gd.fin){ box.innerHTML = '<span class="vzm-gk">Visualización completada</span><h2>¿Con qué claridad lo has visto?</h2>'+
      '<div class="fz-scale vzm-gscale">'+VZM_VIV.map(function(l, i){ return '<button type="button" class="fz-sc" data-vzg="fin:'+(i+1)+'"><b>'+(i+1)+'</b><span>'+esc(l)+'</span></button>'; }).join('')+'</div>'+
      '<p class="vzm-gsub">Si te cuesta ver imágenes, no pasa nada: pensarlo con palabras o sensaciones también funciona.</p>'+
      '<button type="button" class="fz-link vzm-glink" data-vzg="salir:0">Cerrar sin guardar</button>'; return; }
  var f = gd.fases[gd.i], tot = gd.fases.reduce(function(t, x){ return t + x.s; }, 0), hecho = gd.fases.slice(0, gd.i).reduce(function(t, x){ return t + x.s; }, 0) + (f.s - gd.left);
  box.innerHTML = '<div class="vzm-gbar"><i style="width:'+(hecho/tot*100)+'%"></i></div>'+
    '<span class="vzm-gk">'+(gd.i+1)+' de '+gd.fases.length+' · '+esc(f.t)+'</span>'+
    '<div class="vzm-gnum" aria-live="off">'+gd.left+'</div>'+
    '<p class="vzm-gtxt">'+esc(f.txt)+'</p>'+(f.ayuda ? '<p class="vzm-gsub">'+esc(f.ayuda)+'</p>' : '')+
    '<div class="row" style="justify-content:center;gap:10px;margin-top:14px;"><button type="button" class="btn vzm-ghost" data-vzg="sig:0">Siguiente</button><button type="button" class="fz-link vzm-glink" data-vzg="salir:0">Salir</button></div>';
}
function vzmFinGuia(v){
  var gd = state.vzmGd, x = gd && vzmFind(gd.id); if(!x){ vzmCerrarGuia(); return; }
  var mem = vzmMem(), hoy = fzToday(), l = mem.logs.find(function(y){ return y.date===hoy; });
  if(!l){ l = {date:hoy, items:[]}; mem.logs.push(l); mem.logs.sort(function(p, q){ return p.date<q.date ? -1 : p.date>q.date ? 1 : 0; }); }
  l.items.push({id:"woop", t:ppCorto(x.q), viv:v, obs:1, act:2, guiada:x.id});
  vzmPersist(); vzmCerrarGuia(); tvToast("Visualización guardada", "ok");
  if(state.activeTab==="diario" && state.diarioSubtab==="visualizacion") vzmRerender();
}

/* ---- Pintar y conectar ---- */
function renderVisualizacion(){
  var view = vzmView(), head = vzmHeadHTML(view);
  function wireHead(){ wireSubnavDropdowns(); wireDiarioModuleTabs(renderVisualizacion); wireFzDropdown(); }
  vzmPausar();
  if(view==="actividades"){ diarioMedActividades(head, vzmActMeds(), vzmActVideos(), wireHead, vzmRerender, "visualizacion", vzmView); return; }
  if(view==="comunidad"){
    $("#main").innerHTML = head + diarioModuleComunidadHTML("visualizacion");
    wireHead(); wireDiarioModuleComunidad("visualizacion","Visualización",renderVisualizacion);
    return;
  }
  if(view!=="descripcion" && !state.visualizacionModLoaded){
    var el = state.subscribeStartedAt ? (Date.now()-state.subscribeStartedAt) : 0;
    $("#main").innerHTML = head + loadingOrStuckCard("Visualización", el<=10000); wireHead();
    var rb = $('#retry-db-load'); if(rb) rb.addEventListener('click', function(){ initDb(); });
    if(el<=10000) setTimeout(function(){ if(state.activeTab==="diario" && state.diarioSubtab==="visualizacion" && !state.visualizacionModLoaded) renderVisualizacion(); }, 1500);
    return;
  }
  if(view==="inicio"){
    $("#main").innerHTML = head + vzmInicioHTML();
    wireHead(); wireVisualizacionInicioProgress(); wireDiarioInicioCarousels();
    return;
  }
  if(view!=="resultados") vzmUi().colEd = null;
  var body = view==="descripcion" ? vzmDescripcionHTML() : view==="actividades" ? vzmActividadesHTML() : view==="registro" ? vzmRegistroHTML() : view==="tecnicas" ? vzmTecnicasHTML() : view==="resultados" ? vzmResultadosHTML() : vzmHoyHTML();
  $("#main").innerHTML = head + '<div class="val-page fz-page vzm-page is-'+view+'">'+body+'</div>';
  wireHead(); wireVisualizacionMod();
}
function vzmSyncDraft(){ var U = vzmUi(), wz = document.getElementById('vzm-wz'); if(wz && U.ed) U.ed.draft = wz.value; }
function vzmRerender(focusSel){
  var y = window.scrollY;
  renderVisualizacion();
  tvScrollNow(y);
  if(focusSel){ var f = document.querySelector(focusSel); if(f) try{ f.focus({preventScroll:true}); }catch(x){} }
}
function vzmGuardarPaso(){
  var U = vzmUi(), ed = U.ed, mem = vzmMem(), st = VZM_MSTEP[ed.step], wz = document.getElementById('vzm-wz'), v = ((wz && wz.value) || "").trim();
  if(!v){ tvToast(ed.step===0 ? "Describe lo que quieres visualizar" : ed.step===1 ? "Escribe el obstáculo para continuar" : "Escribe tu plan si-entonces"); return; }
  var x = ed.id ? vzmFind(ed.id) : null;
  if(ed.step>0 && !vzmPasoListo(x, ed.step)){ tvToast("Completa antes el paso anterior"); return; }
  if(ed.step===0){
    var de = ed.des!==undefined ? ed.des : (x ? x.des : null), co = ed.conf!==undefined ? ed.conf : (x ? x.conf : null);
    if(de==null || co==null){ tvToast("Valora de 0 a 10 cuánto lo deseas y cuánto crees que puedes lograrlo"); return; }
    if(!x){ x = {id:"v"+Date.now(), q:v, des:de, conf:co, c:"", d:"", estado:1, creado:ppNowISO(), log:[]}; vzmLogCh(x, "q", "creado", null, v); vzmLogCh(x, "des", "creado", null, de); vzmLogCh(x, "conf", "creado", null, co); mem.reg.push(x); ed.id = x.id; }
    else { if(x.q!==v){ vzmLogCh(x, "q", "editado", x.q, v); x.q = v; } if(x.des!==de){ vzmLogCh(x, "des", "cambiado", x.des, de); x.des = de; } if(x.conf!==co){ vzmLogCh(x, "conf", "cambiado", x.conf, co); x.conf = co; } }
  } else if(x[st.k]!==v){ vzmLogCh(x, st.k, x[st.k] ? "editado" : "creado", x[st.k]||null, v); x[st.k] = v; }
  vzmPersist(); ed.draft = null; delete ed.des; delete ed.conf;
  if(ed.modo==="nuevo" && ed.step<2){ ed.step++; tvToast(ed.step===1 ? "Ahora imagina el obstáculo" : "Último paso: tu plan"); renderVisualizacion(); window.scrollTo(0, 0); return; }
  if(ed.modo==="editar"){ tvToast("Cambios guardados", "ok"); U.ed = null; renderVisualizacion(); window.scrollTo(0, 0); return; }
  U.recien = ed.id; U.ed = null; tvToast("¡Visualización completa!", "ok");
  state.diarioModuleViewBySubtab["diarioSubtab:visualizacion"] = "resultados";
  renderVisualizacion();
  setTimeout(function(){ var r = document.getElementById("vzm-row-"+U.recien); if(r) r.scrollIntoView({behavior:"smooth", block:"center"}); }, 60);
}
function vzmAct(a, b, c){
  var mem = vzmMem(), ck = vzmCk(), U = vzmUi(), sel = '[data-vzm="'+[a, b, c].filter(function(x){ return x!==undefined; }).join(':')+'"]', x;
  vzmSyncDraft();
  switch(a){
    case "tog":
      var i = ck.sel.indexOf(b);
      if(i>=0){ ck.sel.splice(i, 1); delete ck.d[b]; } else if(ck.sel.length<2) ck.sel.push(b);
      break;
    case "all": ck.all = b==="1"; break;
    case "viv": case "obs": case "act": (ck.d[b] = ck.d[b] || {t:""})[a] = +c; break;
    case "edit":
      var l = mem.logs.find(function(y){ return y.date===fzToday(); }); if(!l) break;
      state.vzmCk = ck = vzmCkNew(); ck.editing = true;
      l.items.forEach(function(y){ if(!y.guiada && ck.sel.indexOf(y.id)<0 && ck.sel.length<2){ ck.sel.push(y.id); ck.d[y.id] = {t:y.t||"", viv:y.viv, obs:y.obs==null ? undefined : y.obs, act:y.act}; } });
      break;
    case "save":
      if(!ck.sel.length || !ck.sel.every(function(id){ var d = ck.d[id]; return d && d.viv && d.act && (!VZM_TE[id].obst || d.obs!==undefined); })) return;
      var hoy = fzToday(), prev = mem.logs.find(function(y){ return y.date===hoy; }), guiadas = prev ? (prev.items||[]).filter(function(y){ return y.guiada; }) : [];
      mem.logs = mem.logs.filter(function(y){ return y.date!==hoy; });
      mem.logs.push({date:hoy, items:ck.sel.map(function(id){ var d = ck.d[id]; return {id:id, t:String(d.t||"").trim(), viv:d.viv, obs:VZM_TE[id].obst ? d.obs : null, act:d.act}; }).concat(guiadas)});
      mem.logs.sort(function(p, q){ return p.date<q.date ? -1 : p.date>q.date ? 1 : 0; });
      vzmPersist(); state.vzmCk = vzmCkNew(); tvToast("Registro guardado", "ok");
      renderVisualizacion(); window.scrollTo(0, 0); return;
    case "practicar":
      state.vzmCk = vzmCkNew(); state.vzmCk.sel = [b];
      state.diarioModuleViewBySubtab["diarioSubtab:visualizacion"] = "hoy";
      renderVisualizacion(); window.scrollTo(0, 0); return;
    case "paso": vzmGuardarPaso(); return;
    case "edclose": U.ed = null; break;
    case "des": case "conf": if(U.ed) U.ed[a] = +b; break;
    case "est":
      x = vzmFind(b); var e = +c; if(!x || (x.estado||1)===e) break;
      vzmLogCh(x, "estado", "cambiado", x.estado||1, e); x.estado = e; vzmPersist();
      tvToast(e===2 ? "¡En marcha!" : e===3 ? "¡Logrado!" : "Marcado como pendiente", "ok"); break;
    case "delreg":
      if(U.delPend!==b){ U.delPend = b; break; }
      mem.reg = mem.reg.filter(function(y){ return y.id!==b; }); U.delPend = null; vzmPersist(); tvToast("Eliminado"); break;
    case "thist": U.histOpen[b] = !U.histOpen[b]; break;
    case "ttec": U.tecOpen[b] = !U.tecOpen[b]; break;
    case "guiar": vzmGuiar(b); return;
    case "celled":
      U.colEd = {id:b, k:c}; vzmRerender('#vzm-ce-'+b+'-'+c);
      var row = document.getElementById('vzm-row-'+b); if(row) row.scrollIntoView({block:"center"}); return;
    case "cellcancel": U.colEd = null; break;
    case "cellsave":
      x = vzmFind(b); var ta = document.getElementById('vzm-ce-'+b+'-'+c), v = ((ta && ta.value) || "").trim(), si = VZM_MSTEP.findIndex(function(s){ return s.k===c; });
      if(!x) break;
      if(!v){ tvToast("Este campo no puede quedar vacío"); return; }
      if(!vzmPasoListo(x, si)){ tvToast("Completa antes el paso anterior"); return; }
      var cambio = false;
      if(x[c]!==v){ vzmLogCh(x, c, x[c] ? "editado" : "creado", x[c]||null, v); x[c] = v; cambio = true; }
      ["des","conf"].forEach(function(f){ var el = document.getElementById('vzm-c'+f+'-'+b); if(el){ var n = +el.value; if(x[f]!==n){ vzmLogCh(x, f, "cambiado", x[f], n); x[f] = n; cambio = true; } } });
      if(cambio){ vzmPersist(); tvToast("Cambio guardado", "ok"); }
      U.colEd = null; break;
    /* Actividades */
    case "medgo": vzmElegirMed(b); return;
    case "play": vzmReproducir(); vzmRerender(); return;
    case "pausa": vzmPausar(); vzmRerender(); return;
    case "fase":
      var mp = vzmMp(), m = VZM_MD[mp.id]; if(mp.fin) return;
      mp.i++; if(mp.i>=m.fases.length){ vzmCompletarMed(); return; } mp.left = m.fases[mp.i].s; vzmPintarPlayer(); return;
  }
  vzmRerender(sel);
}
function vzmBind(scope){ scope.querySelectorAll('[data-vzm]').forEach(function(btn){ btn.addEventListener('click', function(){ var p = btn.getAttribute('data-vzm').split(':'); vzmAct(p[0], p[1], p[2]); }); }); }
function wireVisualizacionMod(){
  var root = document.querySelector('.vzm-page'); if(!root) return;
  vzmBind(root);
  root.querySelectorAll('[data-vzm-t]').forEach(function(inp){ inp.addEventListener('input', function(){ var id = inp.getAttribute('data-vzm-t'); (vzmCk().d[id] = vzmCk().d[id] || {t:""}).t = inp.value; }); });
  var vid = document.getElementById('vzm-video'); if(vid) vid.addEventListener('ended', function(){ vzmCompletarMed(); });
}
function vzmDiasCount(){ return vzmMem().logs.length; }


/* =====================================================================
   Tareas diarias → Pensamientos (grupo Mentalidad): gestión de pensamientos (v1.0, paquete «the-value-pensamientos»)
   22 trampas de pensamiento en 6 familias y 14 estrategias (10 recomendables, 4 de riesgo). Cada día se eligen
   1–2 trampas: cuánto se la creyó (b0), qué hizo (s), cuánto se la cree después (b1) y si actuó como quería (c).
   Gestión de un registro = 50 % cuánto dejó de creérselo + 50 % si actuó como quería (−1 con estrategia de riesgo).
   Datos (privados): config/pensamientos = {logs:[{date,pens:[{id,t,b0,s,b1,c}],hi}],
   hist:{scan:{id:0-4},moments:[{id,date,k,t,pen,estr}]}, intents:{id:texto}, updatedAt}.
   Los id son los del catálogo: no cambiarlos. El registro antiguo de pensamientos (icpThoughts) se conserva
   en «Registro libre» y sigue contando para los retos.
   ===================================================================== */
var PT_TABS = [{id:"inicio", label:"Inicio"}, {id:"descripcion", label:"Descripción"}, {id:"actividades", label:"Meditaciones"}, {id:"historia", label:"Registro"}, {id:"hoy", label:"Tareas diarias"}, {id:"trampas", label:"Mis trampas"}, {id:"resultados", label:"Resultados"}, {id:"libre", label:"Registro libre"}];
var PT_ANALISIS = ["trampas", "resultados", "libre"];
var PT_FAMS = {"exa": {"n": "Exagerar", "col": "#b5652a"}, "adi": {"n": "Adivinar", "col": "#6a5a9e"}, "fil": {"n": "Filtrar", "col": "#4a6a9c"}, "juz": {"n": "Juzgar", "col": "#9c4a6a"}, "cul": {"n": "Culpar y controlar", "col": "#a8842c"}, "ata": {"n": "Atascarse", "col": "#4f7f8f"}};
var PT_PENS = [{"id": "catastrofismo", "f": "exa", "n": "Catastrofismo", "suena": "«Si sale mal, será un desastre y no lo superaré.»", "def": "Imaginar el peor resultado posible y darlo por probable.", "detectar": "Usas palabras como desastre, horrible o insoportable.", "conf": "Prever riesgos: prever es pensar qué puede fallar para prepararte; catastrofizar es darlo por hecho y bloquearte.", "cuesta": "Ansiedad y bloqueo ante cosas que casi nunca pasan.", "preg": "¿Qué es lo más probable que pase, no lo peor?", "alt": "«Puede salir mal, y si pasa, sabré qué hacer.»"}, {"id": "todo_nada", "f": "exa", "n": "Todo o nada", "suena": "«Si no me sale perfecto, he fracasado.»", "def": "Ver las cosas en blanco o negro, sin término medio.", "detectar": "Piensas en éxito o fracaso, bueno o malo, siempre o nunca.", "conf": "Tener principios claros: los principios orientan; el todo o nada no admite matices.", "cuesta": "Frustración constante y abandonar a la mínima.", "preg": "¿Qué parte sí salió bien?", "alt": "«No salió perfecto, pero avancé bastante.»"}, {"id": "generalizar", "f": "exa", "n": "Generalizar", "suena": "«Siempre me pasa lo mismo.»", "def": "Sacar una regla general de uno o pocos hechos.", "detectar": "Usas siempre, nunca, todo o nadie.", "conf": "Aprender de la experiencia: aprender usa varios casos; generalizar parte de uno.", "cuesta": "Desánimo y profecías que se cumplen solas.", "preg": "¿De verdad siempre? ¿Cuándo no pasó?", "alt": "«Esta vez salió mal; otras veces salió bien.»"}, {"id": "magnificar", "f": "exa", "n": "Agrandar lo malo", "suena": "«Ese error lo estropea todo; lo que hice bien no cuenta.»", "def": "Dar mucho peso a lo negativo y poco a lo positivo.", "detectar": "Recuerdas un fallo durante días y olvidas los aciertos en minutos.", "conf": "Ser exigente: la exigencia mira todo; agrandar lo malo solo ve los fallos.", "cuesta": "Una imagen injusta de ti mismo y poca motivación.", "preg": "¿Qué peso le daría alguien que me aprecia?", "alt": "«Fallé en algo concreto y acerté en mucho más.»"}, {"id": "leer_mente", "f": "adi", "n": "Leer la mente", "suena": "«Seguro que piensa que soy un inútil.»", "def": "Dar por hecho lo que otros piensan sin preguntarlo.", "detectar": "Interpretas un gesto o un silencio como una opinión sobre ti.", "conf": "Empatía: la empatía pregunta y comprueba; leer la mente supone.", "cuesta": "Malentendidos, conflictos y distancia.", "preg": "¿Qué pruebas tengo? ¿Puedo preguntarlo?", "alt": "«No sé lo que piensa; puedo preguntárselo.»"}, {"id": "adivinar", "f": "adi", "n": "Adivinar el futuro", "suena": "«No me van a dar el trabajo, ¿para qué intentarlo?»", "def": "Predecir que algo saldrá mal y actuar como si ya fuera seguro.", "detectar": "Das por perdido algo antes de intentarlo.", "conf": "Planificar: planificar prepara opciones; adivinar cierra puertas.", "cuesta": "Oportunidades perdidas por no intentarlo.", "preg": "¿Cuántas veces he acertado al predecir lo malo?", "alt": "«No sé cómo saldrá; si no lo intento, seguro que no.»"}, {"id": "emocional", "f": "adi", "n": "Razonamiento emocional", "suena": "«Me siento un fracaso, así que lo soy.»", "def": "Tomar lo que sientes como prueba de que algo es verdad.", "detectar": "Tus conclusiones empiezan por «siento que…».", "conf": "Intuición: la intuición es una pista que luego compruebas; aquí el sentimiento se toma como prueba.", "cuesta": "Decisiones tomadas por el estado de ánimo del momento.", "preg": "Si mañana me sintiera mejor, ¿pensaría lo mismo?", "alt": "«Me siento mal, y eso no demuestra que lo sea.»"}, {"id": "filtro", "f": "fil", "n": "Filtro negativo", "suena": "«El día ha sido horrible» (por un solo momento malo).", "def": "Fijarte solo en lo negativo e ignorar el resto.", "detectar": "Un detalle malo tiñe todo el día.", "conf": "Realismo: el realismo ve lo bueno y lo malo.", "cuesta": "Sensación de que todo va mal aunque no sea así.", "preg": "¿Qué más pasó hoy, además de eso?", "alt": "«Hubo un mal momento en un día con cosas buenas.»"}, {"id": "descalificar", "f": "fil", "n": "Quitar valor a lo bueno", "suena": "«Me felicitaron, pero solo por cumplir.»", "def": "Restar mérito a lo bueno con excusas.", "detectar": "Respondes a un elogio con un «sí, pero…».", "conf": "Humildad: la humildad acepta el mérito con medida; aquí se niega.", "cuesta": "Nunca sientes que tus logros cuentan.", "preg": "¿Y si simplemente lo hice bien?", "alt": "«Lo hice bien y me lo he ganado.»"}, {"id": "confirmacion", "f": "fil", "n": "Ver solo lo que confirma", "suena": "«Lo sabía: otra prueba de que no le importo.»", "def": "Fijarte en lo que confirma lo que ya crees e ignorar lo que lo contradice.", "detectar": "Encuentras pruebas para tu idea con mucha facilidad y ninguna en contra.", "conf": "Tener criterio: el criterio cambia con datos nuevos; este sesgo los filtra.", "cuesta": "Creencias que no cambian aunque la realidad sí.", "preg": "¿Qué dato iría en contra de lo que pienso?", "alt": "«Esto encaja con mi idea, pero también hay cosas que no.»"}, {"id": "etiquetar", "f": "juz", "n": "Etiquetar", "suena": "«Soy un desastre.» «Es un egoísta.»", "def": "Reducir a una persona, tú incluido, a una etiqueta por un hecho.", "detectar": "Dices «soy un…» o «es un…» después de un error.", "conf": "Describir: describir habla de una conducta concreta; etiquetar, de toda la persona.", "cuesta": "Te encierra a ti o a otros en una idea fija.", "preg": "¿Qué hice exactamente, sin juzgar quién soy?", "alt": "«Cometí un error; no soy un error.»"}, {"id": "deberia", "f": "juz", "n": "Los «debería»", "suena": "«Debería poder con todo.» «No debería haber pasado.»", "def": "Reglas rígidas sobre cómo tienes que ser tú, los demás o el mundo.", "detectar": "Abundan los «debería», «tengo que» y «no hay derecho».", "conf": "Valores: un valor orienta y admite flexibilidad; el «debería» exige sin excepción.", "cuesta": "Culpa contigo, enfado con otros y frustración con la vida.", "preg": "¿Qué preferiría, en lugar de qué exijo?", "alt": "«Me gustaría poder con todo; a veces no puedo, y está bien.»"}, {"id": "comparar", "f": "juz", "n": "Compararte", "suena": "«Los demás lo hacen mejor que yo.»", "def": "Medir tu valor comparándote con otros, casi siempre con quien está mejor.", "detectar": "Miras la vida de otros y sales sintiéndote peor.", "conf": "Inspirarte: inspirarte es aprender de otros; compararte es medirte contra ellos.", "cuesta": "Envidia, inseguridad y no valorar tu propio camino.", "preg": "¿Comparado con mi yo de hace un año, cómo voy?", "alt": "«Cada uno va a su ritmo; yo he avanzado en esto.»"}, {"id": "autocritica", "f": "juz", "n": "Autocrítica dura", "suena": "«Eres un idiota, siempre la fastidias.»", "def": "Hablarte con una dureza que no usarías con nadie.", "detectar": "Te insultas o te repites lo mal que lo haces.", "conf": "Autoexigencia sana: busca mejorar con respeto; la autocrítica dura castiga.", "cuesta": "Vergüenza, menos motivación y miedo a intentarlo.", "preg": "¿Qué le diría a un amigo en mi situación?", "alt": "«Me ha salido mal; ¿qué puedo aprender para la próxima?»"}, {"id": "perfeccionismo", "f": "juz", "n": "Perfeccionismo", "suena": "«Si no está perfecto, no lo entrego.»", "def": "Exigirte un nivel imposible y no aceptar nada por debajo.", "detectar": "Retrasas, revisas sin fin o no empiezas por miedo a no hacerlo perfecto.", "conf": "Excelencia: la excelencia busca hacerlo muy bien; el perfeccionismo no deja terminar.", "cuesta": "Retrasos, agotamiento y miedo a equivocarte.", "preg": "¿Qué sería «suficientemente bueno» aquí?", "alt": "«Está bien hecho; lo mejoraré si hace falta.»"}, {"id": "personalizar", "f": "cul", "n": "Personalizar", "suena": "«Está serio por algo que he hecho yo.»", "def": "Creer que eres la causa de cosas que no dependen solo de ti.", "detectar": "Ante algo malo, lo primero que piensas es «es culpa mía».", "conf": "Responsabilidad: asume tu parte real; personalizar lo asume todo.", "cuesta": "Culpa que no te corresponde.", "preg": "¿Qué otras causas puede tener?", "alt": "«Puede estar serio por muchas razones; si tengo dudas, pregunto.»"}, {"id": "culpar", "f": "cul", "n": "Culpar a otros", "suena": "«Si no fuera por él, estaría bien.»", "def": "Poner fuera toda la responsabilidad de lo que te pasa.", "detectar": "Explicas tus problemas siempre por lo que hicieron otros.", "conf": "Señalar un daño: reconocer un daño real es sano; culpar de todo a otros te quita poder.", "cuesta": "Te deja sin margen para cambiar nada.", "preg": "¿Qué parte depende de mí?", "alt": "«Él influyó, y yo decido qué hago ahora.»"}, {"id": "justicia", "f": "cul", "n": "La vida debería ser justa", "suena": "«No es justo, yo me lo merecía.»", "def": "Esperar que el mundo funcione según lo que consideras justo y sufrir cuando no.", "detectar": "Repites «no hay derecho» ante cosas que no puedes cambiar.", "conf": "Defender la justicia: actuar contra una injusticia es valioso; darle vueltas sin actuar, no.", "cuesta": "Resentimiento y amargura.", "preg": "¿Qué puedo hacer, aunque no sea justo?", "alt": "«No es justo, y aun así puedo elegir mi siguiente paso.»"}, {"id": "control", "f": "cul", "n": "Todo o nada depende de mí", "suena": "«Tengo que controlarlo todo» o «haga lo que haga, da igual».", "def": "Creer que puedes controlarlo todo o que no puedes influir en nada.", "detectar": "Pasas de querer controlarlo todo a sentir que nada depende de ti.", "conf": "Aceptación: la aceptación distingue lo que depende de ti de lo que no.", "cuesta": "Agotamiento por controlar o pasividad por rendirte.", "preg": "¿Qué parte depende de mí y qué parte no?", "alt": "«No controlo todo, pero sí cómo respondo.»"}, {"id": "rumiacion", "f": "ata", "n": "Rumiación", "suena": "«¿Por qué me pasa esto? ¿Por qué soy así?»", "def": "Dar vueltas a lo que ya pasó o a cómo te sientes, sin llegar a nada.", "detectar": "Llevas tiempo pensando lo mismo y no has decidido nada.", "conf": "Reflexionar: reflexionar llega a una conclusión o a una acción; rumiar, no.", "cuesta": "Más tristeza, peores soluciones y menos ganas de actuar.", "preg": "¿Esto me lleva a algún paso concreto?", "alt": "«Ya lo he pensado bastante; mi siguiente paso es…»"}, {"id": "preocupacion", "f": "ata", "n": "Preocupación en bucle", "suena": "«¿Y si…? ¿Y si…?»", "def": "Pensar una y otra vez en lo que podría salir mal en el futuro.", "detectar": "Encadenas «¿y si…?» sin llegar a un plan.", "conf": "Prevenir: prevenir acaba en un plan; preocuparse da vueltas sin cerrar.", "cuesta": "Ansiedad, mal sueño y cansancio mental.", "preg": "¿Puedo hacer algo ahora? Si no, ¿puedo dejarlo para luego?", "alt": "«Si pasa, lo resolveré; ahora no puedo hacer nada más.»"}, {"id": "impotencia", "f": "ata", "n": "«No puedo, no sirve de nada»", "suena": "«No puedo con esto. ¿Para qué intentarlo?»", "def": "Creer que no tienes capacidad ni opciones antes de intentarlo.", "detectar": "Abandonas antes de empezar.", "conf": "Reconocer un límite: reconocerlo es realista; la impotencia lo da por hecho en todo.", "cuesta": "Dejas de intentar cosas que sí podrías lograr.", "preg": "¿Cuál es el paso más pequeño que sí puedo dar?", "alt": "«Todavía no sé cómo, pero puedo dar un primer paso.»"}];
var PT_ESTR = [{"id": "detectar", "n": "Ponerle nombre a la trampa", "tipo": "ok", "mom": "Detectar", "def": "Reconocer qué tipo de trampa es: «esto es catastrofismo».", "cuando": "Siempre, como primer paso.", "ev": "Las trampas de pensamiento se pueden identificar y medir, y son la base de la terapia cognitiva."}, {"id": "pruebas", "n": "Buscar pruebas", "tipo": "ok", "mom": "Cuestionar", "def": "Anotar los datos a favor y en contra del pensamiento.", "cuando": "Catastrofismo, leer la mente, adivinar el futuro, generalizar.", "ev": "Es el núcleo de la reestructuración cognitiva, con amplia evidencia en terapia cognitivo-conductual."}, {"id": "alternativa", "n": "Buscar otra explicación", "tipo": "ok", "mom": "Cuestionar", "def": "Pensar al menos dos explicaciones distintas de lo que pasó.", "cuando": "Personalizar, leer la mente, culpar a otros.", "ev": "Forma parte de la reestructuración cognitiva."}, {"id": "amigo", "n": "Hablarme como a un amigo", "tipo": "ok", "mom": "Responder", "def": "Decirte lo que le dirías a alguien a quien quieres en tu situación.", "cuando": "Autocrítica dura, etiquetar, perfeccionismo.", "ev": "La autocompasión se asocia con menos ansiedad, depresión y estrés."}, {"id": "distancia", "n": "Tomar distancia", "tipo": "ok", "mom": "Tomar distancia", "def": "Decirte «estoy teniendo el pensamiento de que…»: es un pensamiento, no un hecho.", "cuando": "Pensamientos que se repiten y no ceden al razonar.", "ev": "Las técnicas de defusión reducen cuánto te crees un pensamiento y el malestar que causa."}, {"id": "escribir", "n": "Escribirlo", "tipo": "ok", "mom": "Detectar", "def": "Escribir el pensamiento, la situación y cómo te sentiste.", "cuando": "Cuando hay mucho ruido mental.", "ev": "Los registros de pensamientos son de las tareas más usadas en terapia cognitiva."}, {"id": "probar", "n": "Comprobarlo en la realidad", "tipo": "ok", "mom": "Cuestionar", "def": "Hacer una pequeña prueba para ver si lo que temes pasa de verdad.", "cuando": "Adivinar el futuro, impotencia, leer la mente.", "ev": "Los experimentos conductuales se viven como más convincentes que solo razonar."}, {"id": "valores", "n": "Actuar según mis valores", "tipo": "ok", "mom": "Responder", "def": "Hacer lo que te importa aunque el pensamiento siga ahí.", "cuando": "Impotencia, adivinar el futuro, perfeccionismo.", "ev": "Es el objetivo de la terapia de aceptación y compromiso: que el pensamiento no decida por ti."}, {"id": "aplazar", "n": "Aplazarlo a un rato fijo", "tipo": "ok", "mom": "Responder", "def": "Dejar la preocupación para un momento del día, por ejemplo 15 minutos a las 19:00.", "cuando": "Preocupación en bucle, rumiación.", "ev": "Aplazar la preocupación reduce su frecuencia y duración en el día a día."}, {"id": "presente", "n": "Volver al presente", "tipo": "ok", "mom": "Tomar distancia", "def": "Llevar la atención a lo que haces: la respiración, los sentidos, la tarea.", "cuando": "Rumiación, preocupación, catastrofismo.", "ev": "Ayuda a cortar los bucles de pensamiento; práctica habitual, no medida en este análisis."}, {"id": "rumiar", "n": "Darle más vueltas", "tipo": "riesgo", "mom": "Atascarse", "def": "Seguir analizándolo esperando encontrar la respuesta.", "cuando": "Mejor cambiarla por escribirlo y decidir un paso.", "ev": "La rumiación empeora el ánimo, aumenta el pensamiento negativo y dificulta resolver problemas."}, {"id": "suprimir", "n": "Intentar no pensarlo", "tipo": "riesgo", "mom": "Evitar", "def": "Forzarte a quitarte el pensamiento de la cabeza.", "cuando": "Mejor tomar distancia o aplazarlo.", "ev": "Intentar suprimir un pensamiento suele hacer que vuelva después con más fuerza."}, {"id": "certeza", "n": "Buscar que me tranquilicen", "tipo": "riesgo", "mom": "Evitar", "def": "Preguntar, comprobar o buscar en internet una y otra vez para quedarte tranquilo.", "cuando": "Mejor tolerar la duda un rato y seguir con tu día.", "ev": "Alivia al momento, pero mantiene y empeora la ansiedad."}, {"id": "evitar", "n": "Evitar la situación", "tipo": "riesgo", "mom": "Evitar", "def": "No hacer algo para no tener que enfrentarte al pensamiento.", "cuando": "Mejor una prueba pequeña.", "ev": "Evitar impide comprobar que lo que temes no se cumple."}];
var PT_ALERTA = ["impotencia", "autocritica", "rumiacion", "etiquetar"];
var PT_FAM_ORDER = Object.keys(PT_FAMS);
var PT_PEN = {}; PT_PENS.forEach(function(p){ PT_PEN[p.id] = p; });
var PT_EST = {}; PT_ESTR.forEach(function(s){ PT_EST[s.id] = s; });
var PT_B_LBL = ["Nada","Poco","A medias","Bastante","Totalmente"];
var PT_C_LBL = ["Nada","Poco","A medias","Bastante","Totalmente"];
var PT_H_LBL = ["Un hecho","Una interpretación"];
var PT_SCAN = [{v:0,l:"No me pasa"},{v:1,l:"Me atrapa",g:2.5},{v:2,l:"Me cuesta soltarla",g:4},{v:3,l:"La detecto y la suelto",g:7.5},{v:4,l:"La veo venir",g:9}];
var PT_PROMPTS = [
  {k:"bien", lbl:"Dejé de creérmelo", q:"Una vez que dejé de creerme un pensamiento que me frenaba.", hint:"Ej.: pensé que me dirían que no, lo pedí igual y me dijeron que sí", pen:true, estr:true, estrReq:false},
  {k:"repite", lbl:"Se me repite", q:"Un pensamiento que se me repite mucho.", hint:"Ej.: «no soy suficiente»", pen:true, estr:false},
  {k:"ayuda", lbl:"Me ayuda a salir de mi cabeza", q:"Lo que me ayuda a salir de mi cabeza.", hint:"Ej.: escribirlo, salir a caminar", pen:false, estr:true, estrReq:true}
];
var PT_PROMPT = {}; PT_PROMPTS.forEach(function(p){ PT_PROMPT[p.k] = p; });
var PT_P = {K:2, K_ESTR:1, PRIOR:5.5, HALF:30, PEN_RIESGO:1, BIEN:7, CAMINO:5};
var PT_SUGERIDA = {exa:"pruebas", adi:"probar", fil:"alternativa", juz:"amigo", cul:"alternativa", ata:"aplazar"};
var PT_CLS = {bien:["La manejas bien","is-fort"], camino:["Vas en camino","is-eme"], cuesta:["Te atrapa","is-des"], none:["Sin datos","is-none"]};

/* ---- Datos ---- */
function ptMem(){
  var m = state.pensamientosMod = state.pensamientosMod || {};
  if(!Array.isArray(m.logs)) m.logs = [];
  if(!m.intents || typeof m.intents!=="object") m.intents = {};
  if(m.hist===undefined) m.hist = null;
  return m;
}
function ptHasHist(){ var h = ptMem().hist; return !!(h && (Object.keys(h.scan||{}).length || (h.moments||[]).length)); }
function ptHasData(){ return ptMem().logs.length>0 || ptHasHist(); }
function ptPersist(){
  var m = ptMem(); m.updatedAt = nowISO();
  state.pensamientosModLocalAt = Date.now();
  if(state.db) uDoc("config/pensamientos").set(JSON.parse(JSON.stringify(m))).catch(function(x){ console.error("pensamientos write failed", x); });
}
var ptPersistSoon = (function(){ var d = debounce(ptPersist, 450); return function(){ state.pensamientosModLocalAt = Date.now(); d(); }; })();
function ptEnsureHist(){
  var m = ptMem(); if(!m.hist) m.hist = {scan:{}, moments:[]};
  m.hist.scan = m.hist.scan || {}; m.hist.moments = m.hist.moments || [];
  return m.hist;
}

/* ---- Motor (mismo cálculo que logica/motor.js) ---- */
function ptGestion(it){ var s = PT_EST[it.s]; return Math.min(10, Math.max(1, .5*fzTo10(6-it.b1) + .5*fzTo10(it.c) - (s && s.tipo==="riesgo" ? PT_P.PEN_RIESGO : 0))); }
function ptCompute(){
  var mem = ptMem(), hoy = fzToday(), o = {}, st = {}, es = {};
  PT_PENS.forEach(function(p){ o[p.id] = {sw:0,sg:0,n:0,f30:0,b0:0,b1:0,bc:0}; es[p.id] = {}; });
  PT_ESTR.forEach(function(s){ st[s.id] = {sw:0,sg:0,n:0,f30:0}; });
  mem.logs.forEach(function(l){
    var ago = fzDaysAgo(l.date, hoy), w = Math.pow(.5, ago/PT_P.HALF);
    (l.pens||[]).forEach(function(it){
      var x = o[it.id]; if(!x) return; var g = ptGestion(it);
      x.sw += w; x.sg += w*g; x.n++; if(ago<30){ x.f30++; x.b0 += it.b0; x.b1 += it.b1; x.bc++; }
      if(st[it.s]){ st[it.s].sw += w; st[it.s].sg += w*g; st[it.s].n++; if(ago<30) st[it.s].f30++;
        var p = es[it.id][it.s] || (es[it.id][it.s] = {sw:0,sg:0}); p.sw += w; p.sg += w*g; }
    });
  });
  if(mem.hist){
    Object.keys(mem.hist.scan||{}).forEach(function(id){ var m = PT_SCAN[mem.hist.scan[id]]; if(m && m.g && o[id]){ o[id].sw += 1; o[id].sg += m.g; o[id].n += 1; } });
    (mem.hist.moments||[]).forEach(function(mo){
      if(mo.k==="bien"){ if(o[mo.pen]){ o[mo.pen].sw += 1.5; o[mo.pen].sg += 1.5*9; o[mo.pen].n += 1; } if(st[mo.estr]){ st[mo.estr].sw += 1; st[mo.estr].sg += 9; st[mo.estr].n += 1; } }
      if(mo.k==="repite" && o[mo.pen]){ o[mo.pen].sw += 1.5; o[mo.pen].sg += 1.5*2.5; o[mo.pen].n += 1; }
      if(mo.k==="ayuda" && st[mo.estr]){ st[mo.estr].sw += 1; st[mo.estr].sg += 9; st[mo.estr].n += 1; }
    });
  }
  var pens = PT_PENS.map(function(p){
    var x = o[p.id], C = (x.sg + PT_P.K*PT_P.PRIOR)/(x.sw + PT_P.K);
    var mejor = null, mv = 0;
    Object.keys(es[p.id]).forEach(function(s){ var q = es[p.id][s]; if(PT_EST[s].tipo!=="riesgo"){ var v = q.sg/q.sw; if(v>mv){ mv = v; mejor = s; } } });
    return Object.assign({}, p, {C:C, ev:x.n, f30:x.f30, b0m:x.bc ? x.b0/x.bc : 0, b1m:x.bc ? x.b1/x.bc : 0,
      cls: x.n<1 ? "none" : C>=PT_P.BIEN ? "bien" : C>=PT_P.CAMINO ? "camino" : "cuesta", conf: x.n<3 ? "Hipótesis" : (x.n<8 ? "En observación" : "Confirmada"), mejor:mejor});
  });
  var estr = PT_ESTR.map(function(s){ var x = st[s.id]; return Object.assign({}, s, {E:(x.sg + PT_P.K_ESTR*PT_P.PRIOR)/(x.sw + PT_P.K_ESTR), usos:x.n, f30:x.f30}); });
  return {pens:pens, estr:estr};
}
function ptIndice(pens){ var w = pens.filter(function(p){ return p.ev>=1; }); if(!w.length) return null; var a = 0, b = 0; w.forEach(function(p){ a += p.C*(p.f30+1); b += p.f30+1; }); return a/b; }
function ptSugerida(p){ return p.mejor || PT_SUGERIDA[p.f]; }
function ptStreak(){
  var set = {}; ptMem().logs.forEach(function(l){ set[l.date] = 1; });
  var d = new Date(), s = 0; if(!set[toISO(d)]) d.setDate(d.getDate()-1);
  while(set[toISO(d)]){ s++; d.setDate(d.getDate()-1); }
  return s;
}
function ptHabituales(){
  var n = {}; ptMem().logs.forEach(function(l){ (l.pens||[]).forEach(function(i){ n[i.id] = (n[i.id]||0)+1; }); });
  var top = Object.keys(n).filter(function(id){ return PT_PEN[id]; }).sort(function(a, b){ return n[b]-n[a]; }).slice(0, 8);
  ["catastrofismo","leer_mente","autocritica","preocupacion","deberia","generalizar","rumiacion","comparar"].forEach(function(id){ if(top.length<8 && top.indexOf(id)<0 && PT_PEN[id]) top.push(id); });
  return top;
}
function ptAvisoApoyo(){
  var hoy = fzToday();
  return ptMem().logs.filter(function(l){ return fzDaysAgo(l.date, hoy)<14; }).reduce(function(t, l){ return t + (l.pens||[]).filter(function(i){ return PT_ALERTA.indexOf(i.id)>=0 && i.b0>=4; }).length; }, 0) >= 5;
}
function ptCkNew(){ return {sel:[], d:{}, q:"", all:false, hi:null, editing:false}; }
function ptCk(){ return state.ptCk = state.ptCk || ptCkNew(); }
function ptNm(){ return state.ptNm = state.ptNm || {k:"bien", t:"", pen:null, estr:null}; }

/* ---- Cabecera ---- */
function ptView(){
  var v = diarioModuleView();
  if(v!=="comunidad" && PT_TABS.every(function(t){ return t.id!==v; })) v = "inicio";
  return v;
}
function ptTabLabel(id){ var t = PT_TABS.find(function(x){ return x.id===id; }); return t ? t.label : ""; }
function ptHeadHTML(view){
  var inAn = PT_ANALISIS.indexOf(view)>=0;
  var where = view==="inicio" || view==="comunidad" ? '' : ' · '+(inAn ? 'Biblioteca › ' : '')+esc(ptTabLabel(view));
  function tab(t){ return '<button type="button" class="text-tab'+(view===t.id?' active':'')+'" data-diario-module-tab="'+t.id+'" role="tab" aria-selected="'+(view===t.id)+'">'+esc(t.label)+'</button>'; }
  var main = PT_TABS.filter(function(t){ return PT_ANALISIS.indexOf(t.id)<0; }).map(tab).join('');
  var dd = '<div class="fz-dd'+(inAn?' is-active':'')+'">'+
      '<button type="button" class="text-tab fz-dd-btn'+(inAn?' active':'')+'" data-fz-dd aria-haspopup="true" aria-expanded="false">Biblioteca '+iconSVG('chevronDown',13)+'</button>'+
      '<div class="fz-dd-menu" role="menu">'+PT_ANALISIS.map(function(id){
        return '<button type="button" role="menuitem" class="fz-dd-item'+(view===id?' is-on':'')+'" data-diario-module-tab="'+id+'">'+esc(ptTabLabel(id))+'</button>';
      }).join('')+'</div>'+
    '</div>';
  return '<div class="card icp-greeting-card">'+
    '<div class="row between" style="align-items:flex-start;gap:14px;">'+
      '<div><h1 class="icp-greeting-title">Hola, '+esc(profileDisplayName())+'</h1>'+
        '<p class="sub fz-where" style="margin:6px 0 0;">Estás en <b>Pensamientos</b>'+where+'</p></div>'+
      '<div class="row" style="gap:8px;align-items:center;flex:none;">'+
        '<button type="button" class="icp-head-cta-info icp-comunidad-btn" data-diario-module-tab="comunidad" aria-label="Comunidad" title="Comunidad">'+iconSVG('users',14)+'</button>'+
        '<span class="icp-streak-pill">'+iconSVG('flame',14)+'<span>'+tvDaysLabel(diarioStreakDays())+' de racha</span></span>'+
      '</div>'+
    '</div>'+
    '<div class="text-tabs val-tabs fz-tabs" style="padding:0;margin-top:18px;" role="tablist" aria-label="Pensamientos">'+main+dd+'</div>'+
  '</div>';
}
function ptKpisHTML(R){
  var idx = ptIndice(R.pens), hoy = fzToday();
  var dist = {}; ptMem().logs.forEach(function(l){ if(fzDaysAgo(l.date, hoy)<30) (l.pens||[]).forEach(function(i){ dist[i.id] = 1; }); });
  return '<div class="val-kpis fz-kpis">'+
    '<div><b>'+ptStreak()+'</b><span>días seguidos</span></div>'+
    '<div><b>'+ptMem().logs.length+'</b><span>registros</span></div>'+
    '<div><b>'+Object.keys(dist).length+'</b><span>trampas detectadas este mes</span></div>'+
    '<div><b>'+(idx ? fzNum(idx) : '—')+'</b><span>índice de gestión</span></div>'+
  '</div>';
}

/* ---- Inicio ---- */
var PT_INICIO_CARDS = [
  {id:"descripcion", label:"Descripción", icon:"info", color:"#E6B8DD"},
  {id:"actividades", label:"Meditaciones", icon:"play", color:"#D99BD0"},
  {id:"hoy", label:"Tareas diarias", icon:"edit", color:"#C97CC0"},
  {id:"historia", label:"Registro", icon:"book", color:"#B86AAE"},
  {id:"trampas", label:"Mis trampas", icon:"message", color:"#A0559A"},
  {id:"resultados", label:"Resultados", icon:"trophy", color:"#8A4583"}
];
function ptInicioHTML(){
  var R = ptCompute(), todayLog = ptMem().logs.find(function(l){ return l.date===fzToday(); });
  var cards = ptInicioCardsHTML();
  var next = !ptHasHist() ? {t:'Empieza por «Registro»', d:'Cuenta en qué trampas de pensamiento sueles caer y qué te ayuda. A tu ritmo, cuando quieras.', go:'historia', b:'Ir a Registro'}
    : !todayLog ? {t:'Tu registro de hoy', d:'En menos de un minuto: la trampa en la que caíste, cuánto te la creíste, qué hiciste y cuánto te la crees ahora.', go:'hoy', b:'Registrar hoy'}
    : {t:'Registro de hoy completado', d:'Mira qué trampas te conviene aprender a gestionar y qué estrategias te funcionan.', go:'resultados', b:'Ver mis resultados'};
  return diarioInicioCarouselHTML(cards, "pensamientos")+
    '<div class="val-page fz-page"><section class="card fz-next">'+
      '<div class="fz-next-t"><h3>'+esc(next.t)+'</h3><p class="sub">'+esc(next.d)+'</p></div>'+
      '<button type="button" class="btn primary" data-diario-module-tab="'+next.go+'">'+esc(next.b)+'</button>'+
    '</section>'+
    '<section class="card">'+ptKpisHTML(R)+'</section></div>';
}

/* ---- Descripción ---- */
function ptDescripcionHTML(){
  function step(n, t, d, go){ return '<li class="fz-step"><span class="val-step-n">'+n+'</span><div><b>'+esc(t)+'</b><p class="sub">'+esc(d)+'</p><button type="button" class="fz-link" data-diario-module-tab="'+go+'">Ir a '+esc(t)+' '+iconSVG('chevronRight',13)+'</button></div></li>'; }
  function cls(c, t, d){ return '<div class="fz-res '+c+'"><b>'+esc(t)+'</b><p>'+esc(d)+'</p></div>'; }
  return '<section class="card val-hero">'+
      '<h2 class="val-hero-t">Que tus pensamientos no decidan por ti</h2>'+
      '<p>Tu mente produce pensamientos sin parar, y algunos te hacen trampas: exageran, adivinan o te juzgan con dureza. No se trata de pensar en positivo, sino de detectar esas trampas, creértelas en su justa medida y actuar según lo que te importa. The Value te ayuda a descubrir en qué trampas caes y qué te funciona para salir de ellas.</p>'+
      '<div class="val-hero-stats"><div><b>22</b><span>trampas</span></div><div><b>14</b><span>estrategias</span></div><div><b>1 min</b><span>al día</span></div></div>'+
      '<button type="button" class="btn primary" data-diario-module-tab="'+(ptHasHist() ? 'hoy' : 'historia')+'">'+iconSVG('play',14)+'<span>'+(ptHasData() ? 'Seguir' : 'Empezar')+'</span></button>'+
    '</section>'+
    '<div class="val-desc-grid">'+
      '<section class="card"><h3>Qué vas a hacer</h3><ol class="fz-steps">'+
        step(1, "Registro", "Cuenta en qué trampas sueles caer, una vez que dejaste de creerte algo que te frenaba o lo que te ayuda a salir de tu cabeza. A tu ritmo, cuando quieras.", "historia")+
        step(2, "Tareas diarias", "Cada día, en menos de un minuto: elige la trampa en la que caíste, cuánto te la creíste, qué hiciste y cuánto te la crees ahora.", "hoy")+
        step(3, "Mis trampas", "Verás las 22 trampas con una nota de 1 a 10 de cómo sales de cada una, cómo suenan y una pregunta para salir.", "trampas")+
        step(4, "Resultados", "Descubre qué trampas te conviene aprender a gestionar, cuánto bajan tus pensamientos cuando los trabajas y qué estrategias te funcionan.", "resultados")+
      '</ol></section>'+
      '<section class="card"><h3>Qué significan tus resultados</h3>'+
        cls("is-fort", "La manejas bien", "Cuando aparece, la detectas y no te arrastra.")+
        cls("is-eme", "Vas en camino", "A veces sales de ella y otras te atrapa.")+
        cls("is-learn", "Te atrapa", "Te la sueles creer y decide por ti. Aquí está tu mayor margen de mejora.")+
        cls("is-apr", "Estrategias de riesgo", "Darle más vueltas, intentar no pensarlo, buscar que te tranquilicen o evitar la situación alivian un momento, pero suelen mantener el pensamiento. La app te avisará si las usas a menudo.")+
        '<p class="sub" style="margin-top:10px;">Al principio verás muchas «hipótesis»: es normal. Con los días, los resultados se confirman.</p>'+
      '</section>'+
    '</div>'+
    '<section class="card"><h3>Las 6 familias de trampas</h3><div class="fz-doms">'+PT_FAM_ORDER.map(function(k){ var f = PT_FAMS[k]; return '<div class="fz-dom-card"><span class="fz-dot" style="background:'+f.col+'"></span><div><b>'+esc(f.n)+'</b><span>'+esc(PT_PENS.filter(function(p){ return p.f===k; }).map(function(p){ return p.n; }).join(", "))+'</span></div></div>'; }).join('')+'</div></section>'+
    '<section class="card"><h3>Ten en cuenta</h3><ul class="val-list is-muted">'+
      '<li>Todo el mundo cae en estas trampas. Detectarlas ya es avanzar.</li>'+
      '<li>Un pensamiento no es un hecho, aunque lo parezca.</li>'+
      '<li>Tus respuestas son privadas: solo las ves tú. Puedes descargarlas o borrarlas desde Configuración.</li>'+
      '<li>The Value es una herramienta para conocerte mejor, no un test psicológico ni un tratamiento.</li>'+
      '<li>Si lo estás pasando mal, habla con un profesional. Si en algún momento piensas en hacerte daño, llama al <b>024</b> (gratuito, 24 horas). En una emergencia, al <b>112</b>.</li>'+
    '</ul></section>';
}

/* ---- Hoy ---- */
function ptScaleHTML(labels, cur, act, id){
  return '<div class="fz-scale">'+labels.map(function(l, i){
    return '<button type="button" class="fz-sc'+(cur===i+1?' is-on':'')+'" data-pt="'+act+':'+id+':'+(i+1)+'" aria-pressed="'+(cur===i+1)+'"><b>'+(i+1)+'</b><span>'+esc(l)+'</span></button>';
  }).join('')+'</div>';
}
function ptChipHTML(p, on, disabled, act){
  return '<button type="button" class="val-fchip fz-chip'+(on?' is-on':'')+'" data-pt="'+act+':'+p.id+'"'+(disabled?' disabled':'')+' aria-pressed="'+on+'"><span class="fz-dot" style="background:'+PT_FAMS[p.f].col+'"></span>'+esc(p.n)+'</button>';
}
function ptStrChipHTML(s, on, act){
  return '<button type="button" class="val-fchip fz-chip'+(on?' is-on':'')+(s.tipo==="riesgo"?' is-risk':'')+'" data-pt="'+act+'" aria-pressed="'+on+'" title="'+esc(s.def)+'">'+esc(s.n)+'</button>';
}
function ptChipsListHTML(){
  var ck = ptCk();
  function chip(p){ var on = ck.sel.indexOf(p.id)>=0; return ptChipHTML(p, on, !on && ck.sel.length>=2, "tog"); }
  if(ck.q){
    var q = fzNorm(ck.q), m = PT_PENS.filter(function(p){ return fzNorm(p.n+" "+p.suena+" "+p.def).indexOf(q)>=0; });
    return m.length ? '<div class="fz-chips">'+m.map(chip).join('')+'</div>' : '<p class="sub">No hay ninguna trampa con «'+esc(ck.q)+'».</p>';
  }
  if(ck.all){
    return PT_FAM_ORDER.map(function(k){ var f = PT_FAMS[k]; return '<div class="fz-dom"><span class="fz-dot" style="background:'+f.col+'"></span>'+esc(f.n)+'</div><div class="fz-chips">'+PT_PENS.filter(function(p){ return p.f===k; }).map(chip).join('')+'</div>'; }).join('')+
      '<button type="button" class="fz-link" data-pt="all:0">Ver solo mis habituales</button>';
  }
  var top = ptHabituales(), extra = ck.sel.filter(function(id){ return top.indexOf(id)<0; });
  return '<div class="fz-dom">Tus habituales</div><div class="fz-chips">'+top.concat(extra).map(function(id){ return chip(PT_PEN[id]); }).join('')+'</div>'+
    '<button type="button" class="fz-link" data-pt="all:1">Ver todas (22)</button>';
}
function ptHoyHTML(){
  var mem = ptMem(), ck = ptCk(), hoy = fzToday(), todayLog = mem.logs.find(function(l){ return l.date===hoy; });
  var h = '<section class="card">'+ptKpisHTML(ptCompute())+'</section>';
  if(!ptHasHist()) h += '<section class="card fz-banner"><div class="val-notice">'+iconSVG('book',18)+'<div><b>Empieza por «Registro»</b><p class="sub">Cuéntale a la app en qué trampas sueles caer y qué te ayuda. A tu ritmo, cuando quieras.</p><button type="button" class="btn" data-diario-module-tab="historia" style="margin-top:10px;">Hacer Mi historia</button></div></div></section>';
  if(todayLog && !ck.editing){
    return h + '<section class="card val-empty fz-done">'+iconSVG('check',30)+'<h3>Registro de hoy completado</h3>'+
      '<p class="sub">Hoy detectaste: '+esc(todayLog.pens.map(function(i){ return PT_PEN[i.id] ? PT_PEN[i.id].n.toLowerCase() : i.id; }).join(" y "))+'.</p>'+
      '<div class="row" style="gap:8px;justify-content:center;flex-wrap:wrap;"><button type="button" class="btn primary" data-diario-module-tab="resultados">Ver mis resultados</button><button type="button" class="btn" data-pt="edit:0">Editar</button></div></section>';
  }
  h += '<section class="card"><span class="fz-stepk">Paso 1 de 3 · 15 segundos</span><h3>¿En qué trampa caíste hoy?</h3><p class="sub">Piensa en el pensamiento que más te pesó y elige una o dos trampas.</p>'+
    '<label class="fz-search">'+iconSVG('search',15)+'<input type="search" id="pt-q" placeholder="Buscar una trampa…" value="'+esc(ck.q||"")+'" aria-label="Buscar una trampa"></label>'+
    '<div id="pt-chips-box">'+ptChipsListHTML()+'</div></section>';
  if(ck.sel.length){
    h += '<section class="card"><span class="fz-stepk">Paso 2 de 3 · 40 segundos</span><h3>¿Cómo lo gestionaste?</h3>';
    ck.sel.forEach(function(id){
      var p = PT_PEN[id], d = ck.d[id] || (ck.d[id] = {t:""});
      h += '<div class="fz-rate"><h4>'+esc(p.n)+'</h4><p class="em-msg"><i>'+esc(p.suena)+'</i></p>'+
        '<input type="text" class="fz-input" data-pt-t="'+id+'" maxlength="200" placeholder="Tu pensamiento en una frase (opcional)" value="'+esc(d.t||"")+'">'+
        '<p class="fz-q">Al principio, ¿cuánto te lo creíste?</p>'+ptScaleHTML(PT_B_LBL, d.b0, "b0", id)+
        '<p class="fz-q">¿Qué hiciste con él?</p><div class="fz-chips">'+PT_ESTR.map(function(s){ return ptStrChipHTML(s, d.s===s.id, "s:"+id+":"+s.id); }).join('')+'</div>'+
        (d.s && PT_EST[d.s] && PT_EST[d.s].tipo==="riesgo" && PT_EST[d.s].cuando ? '<p class="em-msg">'+esc(PT_EST[d.s].cuando)+'</p>' : '')+
        '<p class="fz-q">¿Y ahora, cuánto te lo crees?</p>'+ptScaleHTML(PT_B_LBL, d.b1, "b1", id)+
        '<p class="fz-q">¿Actuaste como querías?</p>'+ptScaleHTML(PT_C_LBL, d.c, "c", id)+
        '<p class="em-msg" style="margin-top:10px;"><b>Pregunta para salir:</b> '+esc(p.preg)+'</p></div>';
    });
    h += '</section>';
    var p0 = PT_PEN[ck.sel[0]];
    h += '<section class="card"><span class="fz-stepk">Paso 3 de 3 · 5 segundos · opcional</span><h3>Pregunta del día</h3>'+
      '<p class="sub">Ese pensamiento de <b>'+esc(p0.n.toLowerCase())+'</b>, ¿era un hecho o una interpretación?</p>'+
      '<div class="fz-pair">'+PT_H_LBL.map(function(l, i){ return '<button type="button" class="fz-pair-b'+(ck.hi===i+1?' is-on':'')+'" data-pt="hi:'+(i+1)+'">'+esc(l)+'</button>'; }).join('')+'</div>'+
      '<button type="button" class="fz-link" data-pt="hi:0">No lo sé</button></section>';
    var ok = ck.sel.every(function(id){ var d = ck.d[id]; return d && d.b0 && d.s && d.b1 && d.c; });
    h += '<div class="fz-savebar"><button type="button" class="btn primary" data-pt="save:0"'+(ok?'':' disabled')+'>'+iconSVG('check',15)+'<span>Guardar registro de hoy</span></button>'+(ok?'':'<span class="sub">Responde las cuatro preguntas de cada trampa.</span>')+'</div>';
  }
  return h;
}

/* ---- Mi historia ---- */
function ptHistoriaHTML(){
  var H = ptEnsureHist(), nm = ptNm(), P = PT_PROMPT[nm.k];
  var h = '<section class="card"><h3>Mi historia</h3><p class="sub">Tus trampas de pensamiento no aparecen solo estos días: llevan tiempo contigo. Aquí puedes contar tu experiencia a tu ritmo, añadir recuerdos cuando quieras y cambiar tus respuestas siempre que lo necesites. Todo cuenta y no caduca.</p></section>';
  h += '<section class="card"><span class="fz-stepk">Añadir un recuerdo</span><h3>¿Qué quieres contar?</h3>'+
    '<div class="fz-prompts">'+PT_PROMPTS.map(function(x){ return '<button type="button" class="fz-pair-b'+(nm.k===x.k?' is-on':'')+'" data-pt="nmk:'+x.k+'">'+esc(x.q)+'</button>'; }).join('')+'</div>'+
    '<input type="text" class="fz-input" id="pt-nm-t" maxlength="200" placeholder="'+esc(P.hint)+'" value="'+esc(nm.t)+'" aria-label="Describe el recuerdo">';
  if(P.pen) h += '<p class="fz-q">¿Qué trampa era?</p><div class="fz-chips">'+PT_PENS.map(function(p){ return ptChipHTML(p, nm.pen===p.id, false, "nmp"); }).join('')+'</div>';
  if(P.estr) h += '<p class="fz-q">'+(P.estrReq ? '¿Qué te ayuda?' : '¿Qué hiciste? (opcional)')+'</p><div class="fz-chips">'+PT_ESTR.filter(function(s){ return s.tipo!=="riesgo"; }).map(function(s){ return ptStrChipHTML(s, nm.estr===s.id, "nms:"+s.id); }).join('')+'</div>';
  var ok = (!P.pen || nm.pen) && (!P.estrReq || nm.estr);
  h += '<button type="button" class="btn primary fz-mt" data-pt="addm:0"'+(ok?'':' disabled')+'>'+iconSVG('plus',15)+'<span>Guardar recuerdo</span></button></section>';

  h += '<section class="card"><h3>Tus recuerdos ('+H.moments.length+')</h3>';
  if(!H.moments.length) h += '<p class="sub">Aún no has añadido ninguno. Empieza por una vez que dejaste de creerte algo que te frenaba.</p>';
  H.moments.slice().reverse().forEach(function(m){
    h += '<div class="fz-res is-dorm"><div class="fz-res-top"><b>'+esc((PT_PROMPT[m.k]||{}).lbl||"")+'</b><span class="fz-date">'+fzFDate(m.date)+'</span></div>'+
      (m.t ? '<p>'+esc(m.t)+'</p>' : '')+
      '<div class="fz-tags">'+(m.pen && PT_PEN[m.pen] ? '<span class="fz-tag is-dorm">'+esc(PT_PEN[m.pen].n)+'</span>' : '')+(m.estr && PT_EST[m.estr] ? '<span class="fz-tag is-fort">'+esc(PT_EST[m.estr].n)+'</span>' : '')+'</div>'+
      '<button type="button" class="fz-link is-danger" data-pt="delm:'+esc(m.id)+'">Eliminar</button></div>';
  });
  h += '</section>';

  var done = Object.keys(H.scan).length;
  h += '<section class="card"><span class="fz-stepk">Repaso rápido · '+done+'/22 · se guarda solo</span><h3>¿Cómo te va con…?</h3><p class="sub">Responde las que quieras, cuando quieras, y cámbialas si cambias de opinión.</p>';
  PT_FAM_ORDER.forEach(function(k){
    var f = PT_FAMS[k];
    h += '<div class="fz-dom"><span class="fz-dot" style="background:'+f.col+'"></span>'+esc(f.n)+'</div>';
    PT_PENS.filter(function(p){ return p.f===k; }).forEach(function(p){
      h += '<div class="fz-srow"><div class="fz-srow-n"><b>'+esc(p.n)+'</b><span>'+esc(p.suena)+'</span></div><div class="fz-sopts">'+PT_SCAN.map(function(o){
        var on = H.scan[p.id]===o.v; return '<button type="button" class="fz-so'+(on?' is-on':'')+'" data-pt="scan:'+p.id+':'+o.v+'" aria-pressed="'+on+'">'+esc(o.l)+'</button>';
      }).join('')+'</div></div>';
    });
  });
  return h + '</section>';
}

/* ---- Mis trampas ---- */
function ptEmptyHTML(msg){
  return '<section class="card val-empty">'+iconSVG('message',30)+'<h3>Aún no hay datos</h3><p class="sub">'+esc(msg)+'</p>'+
    '<div class="row" style="gap:8px;justify-content:center;flex-wrap:wrap;"><button type="button" class="btn primary" data-diario-module-tab="hoy">Registrar hoy</button><button type="button" class="btn" data-diario-module-tab="historia">Hacer Mi historia</button></div></section>';
}
function ptTrampasHTML(){
  if(!ptHasData()) return ptEmptyHTML("Haz tu primer registro en «Tareas diarias» o cuenta algo en «Registro» para ver tus 22 trampas con su nota.");
  var R = ptCompute(), sort = state.ptSort || "freq";
  function row(p){
    var col = PT_FAMS[p.f].col;
    return '<div class="fz-cap">'+
      '<div class="fz-cap-h"><span class="fz-dot" style="background:'+col+'"></span><b>'+esc(p.n)+'</b><span class="fz-score'+(p.ev?'':' is-muted')+'">'+fzNum(p.C)+'</span></div>'+
      '<p class="em-msg"><i>'+esc(p.suena)+'</i></p><p class="sub">'+esc(p.def)+'</p>'+
      '<p class="em-msg"><b>Pregunta para salir:</b> '+esc(p.preg)+'</p>'+
      '<div class="fz-bars"><span>Gestión</span><div class="fz-bar"><i style="width:'+(p.C*10)+'%;background:'+col+'"></i></div></div>'+
      '<div class="fz-tags"><span class="fz-tag '+PT_CLS[p.cls][1]+'">'+PT_CLS[p.cls][0]+'</span>'+
        (p.f30 ? '<span class="fz-tag is-conf">'+p.f30+' '+(p.f30===1?'vez':'veces')+' este mes</span>' : '')+
        (p.ev ? '<span class="fz-tag is-conf">'+p.conf+'</span>' : '')+'</div>'+
    '</div>';
  }
  var body;
  if(sort==="freq") body = '<div class="fz-cap-grid">'+R.pens.slice().sort(function(a, b){ return ((b.ev>0)-(a.ev>0)) || (b.f30-a.f30) || (b.ev-a.ev); }).map(row).join('')+'</div>';
  else body = PT_FAM_ORDER.map(function(k){ var f = PT_FAMS[k]; return '<div class="fz-dom"><span class="fz-dot" style="background:'+f.col+'"></span>'+esc(f.n)+'</div><div class="fz-cap-grid">'+R.pens.filter(function(p){ return p.f===k; }).map(row).join('')+'</div>'; }).join('');
  return '<section class="card"><div class="row between" style="gap:12px;flex-wrap:wrap;align-items:flex-end;"><div><h3>Tus 22 trampas de pensamiento</h3><p class="sub">La nota de 1 a 10 mide lo bien que sales de cada trampa, no cuántas veces caes. Sin datos, todas parten de 5,5.</p></div>'+
    '<div class="seg fz-seg" role="group" aria-label="Ordenar"><button type="button" class="fz-seg-b'+(sort==="freq"?' is-on':'')+'" data-pt="sort:freq">Más frecuentes</button><button type="button" class="fz-seg-b'+(sort==="fam"?' is-on':'')+'" data-pt="sort:fam">Por familia</button></div></div>'+
    body+'</section>';
}

/* ---- Resultados ---- */
function ptResultadosHTML(){
  var mem = ptMem(), R = ptCompute(), con = R.pens.filter(function(p){ return p.ev>=1; }), hoy = fzToday();
  if(!con.length) return ptEmptyHTML("Necesitas algunos datos para ver resultados. Haz el test, tus tareas diarias o cuenta algo en «Registro».");
  var h = '';
  if(ptAvisoApoyo()) h += '<section class="card em-support"><h3>Tu mente está siendo dura contigo estas semanas</h3><p>Has registrado varias veces pensamientos muy duros sobre ti o de que nada tiene salida, y te los creías mucho. No tienes que llevarlo solo: hablar con alguien de confianza o con un profesional puede ayudarte. Si en algún momento piensas en hacerte daño, llama al <b>024</b> (gratuito, 24 horas). En una emergencia, al <b>112</b>.</p></section>';
  var idx = ptIndice(R.pens);
  h += '<section class="card fz-resil"><div class="row between" style="align-items:baseline;gap:12px;"><h3>Índice de gestión de pensamientos</h3><span class="fz-big">'+fzNum(idx)+'</span></div>'+
    '<div class="fz-bar is-lg"><i style="width:'+(idx*10)+'%"></i></div>'+
    '<p class="sub">Media de lo bien que sales de tus trampas, contando más las que aparecen a menudo.</p></section>';
  var r30 = []; mem.logs.forEach(function(l){ if(fzDaysAgo(l.date, hoy)<30) (l.pens||[]).forEach(function(i){ r30.push(i); }); });
  if(r30.length){
    var b0 = r30.reduce(function(t, i){ return t + i.b0; }, 0)/r30.length, b1 = r30.reduce(function(t, i){ return t + i.b1; }, 0)/r30.length;
    h += '<section class="card"><h3>Cuánto bajan tus pensamientos</h3><p class="sub">Cuánto te creías de media tus pensamientos difíciles este mes, de 1 a 5.</p>'+
      '<div class="abm-big2">'+fzNum(b0)+' <span>al principio</span> → '+fzNum(b1)+' <span>después de trabajarlos</span></div>'+
      '<p class="sub">'+(b0-b1>=1 ? 'Cuando los trabajas, pierden fuerza de verdad.' : b0-b1>0 ? 'Bajan un poco. Prueba otras estrategias para que pierdan más fuerza.' : 'Todavía no bajan. Prueba a tomar distancia o a buscar pruebas.')+'</p></section>';
  }
  var learn = con.filter(function(p){ return p.C<PT_P.BIEN; }).map(function(p){ return Object.assign({}, p, {pri:(p.f30+1)*(10-p.C)*((p.b0m||3)/3)}); }).sort(function(a, b){ return b.pri-a.pri; }).slice(0, 3);
  h += '<section class="card"><h3>Lo que debes aprender a gestionar</h3><p class="sub">Las trampas en las que caes a menudo, que te crees mucho y de las que aún te cuesta salir.</p>';
  if(!learn.length) h += '<p class="sub">Ahora mismo manejas bien todas las trampas que has registrado.</p>';
  h += '<div class="fz-res-list">';
  learn.forEach(function(p, i){
    var s = PT_EST[ptSugerida(p)];
    h += '<div class="fz-res is-learn"><div class="fz-res-top"><b>'+(i+1)+'. '+esc(p.n)+'</b><span>'+fzNum(p.C)+'</span></div>'+
      '<p class="sub">'+p.f30+' '+(p.f30===1?'vez':'veces')+' este mes'+(p.b0m ? ' · te la crees '+fzNum(p.b0m)+' de 5 al principio' : '')+'</p>'+
      '<p class="em-msg"><i>'+esc(p.suena)+'</i></p>'+
      '<div class="fz-lbl">Qué te cuesta</div><p>'+esc(p.cuesta)+'</p>'+
      '<div class="fz-lbl">Pregunta para salir</div><p>'+esc(p.preg)+'</p>'+
      '<div class="fz-lbl">Una alternativa</div><p>'+esc(p.alt)+'</p>'+
      (s ? '<div class="fz-lbl">'+(p.mejor ? 'Lo que mejor te ha funcionado' : 'Prueba esta estrategia')+'</div><p><b>'+esc(s.n)+':</b> '+esc(emLow(s.def))+'</p>' : '')+
      '<label class="fz-intent"><b>Tu plan:</b> «Cuando piense '+esc(String(p.suena).replace(/[«»]/g, "").replace(/[.]$/, ""))+', entonces…»<input type="text" class="fz-input" maxlength="240" data-pt-intent="'+p.id+'" placeholder="Ej.: …me preguntaré qué es lo más probable" value="'+esc(mem.intents[p.id]||"")+'"></label></div>';
  });
  h += '</div></section>';

  var usadas = R.estr.filter(function(s){ return s.usos>0; }).sort(function(a, b){ return b.E-a.E; });
  var riesgo = R.estr.filter(function(s){ return s.tipo==="riesgo" && s.f30>=3; }).sort(function(a, b){ return b.f30-a.f30; });
  h += '<section class="card"><h3>Tus estrategias</h3><p class="sub">Nota de eficacia de 1 a 10: cómo te va cuando usas cada una.</p>';
  if(riesgo.length) h += '<div class="fz-res is-apr"><div class="fz-res-top"><b>Ojo con '+esc(riesgo.map(function(s){ return emLow(s.n); }).join(" y "))+'</b></div><p>'+(riesgo.length>1 ? 'Las has usado a menudo este mes. Alivian' : 'La has usado '+riesgo[0].f30+' veces este mes. Alivia')+' en el momento, pero suele mantener el pensamiento. '+esc(PT_EST[riesgo[0].id].cuando||"")+'</p></div>';
  if(usadas.length) h += '<div class="fz-cap-grid">'+usadas.map(function(s){
    var col = s.tipo==="riesgo" ? "var(--warn, #b5652a)" : "var(--accent)";
    return '<div class="fz-cap"><div class="fz-cap-h"><b>'+esc(s.n)+'</b><span class="fz-score">'+fzNum(s.E)+'</span></div>'+
      '<div class="fz-bars"><span>Eficacia</span><div class="fz-bar"><i style="width:'+(s.E*10)+'%;background:'+col+'"></i></div></div>'+
      '<div class="fz-tags">'+(s.tipo==="riesgo" ? '<span class="fz-tag is-apr">De riesgo</span>' : '')+'<span class="fz-tag is-conf">Usada '+s.usos+' '+(s.usos===1?'vez':'veces')+'</span></div></div>';
  }).join('')+'</div>';
  var nuevas = PT_ESTR.filter(function(s){ return s.tipo!=="riesgo" && !usadas.find(function(u){ return u.id===s.id; }); }).slice(0, 3);
  if(nuevas.length) h += '<p class="sub" style="margin-top:12px;">Aún no has probado: '+esc(nuevas.map(function(s){ return emLow(s.n); }).join(", "))+'. Tener varias estrategias te da más opciones.</p>';
  h += '</section>';

  var bien = con.filter(function(p){ return p.cls==="bien"; }).sort(function(a, b){ return b.C-a.C; }).slice(0, 5);
  if(bien.length){
    h += '<section class="card"><h3>Trampas que manejas bien</h3><p class="sub">Aquí ya sabes salir: recuerda cómo lo haces.</p><div class="fz-res-list">';
    bien.forEach(function(p){ h += '<div class="fz-res is-fort"><div class="fz-res-top"><b>'+esc(p.n)+'</b><span>'+fzNum(p.C)+'</span></div>'+(p.mejor ? '<p>Lo que mejor te funciona: <b>'+esc(emLow(PT_EST[p.mejor].n))+'</b>.</p>' : '')+'</div>'; });
    h += '</div></section>';
  }
  var hi = mem.logs.filter(function(l){ return fzDaysAgo(l.date, hoy)<30 && l.hi; }).map(function(l){ return l.hi.v; });
  if(hi.length){
    var pi = hi.filter(function(v){ return v===2; }).length/hi.length;
    h += '<section class="card"><h3>Hechos o interpretaciones</h3><p class="sub">De los pensamientos difíciles que revisaste este mes, reconociste como interpretación el <b>'+Math.round(pi*100)+' %</b>.</p>'+
      '<div class="em-meter"><i style="width:'+(pi*100)+'%;background:var(--accent)"></i><i style="flex:1;background:var(--warn, #b5652a)"></i></div>'+
      '<p class="sub">'+(pi>=.6 ? 'Cada vez separas mejor lo que pasa de lo que piensas de ello.' : 'Muchos pensamientos que parecen hechos son interpretaciones. Pregúntate: ¿lo vería igual cualquier persona?')+'</p></section>';
  }
  return h;
}

/* ---- Pintar y conectar ---- */
function renderDiarioPensamientos(){
  var view = ptView(), head = ptHeadHTML(view);
  function wireHead(){ wireSubnavDropdowns(); wireDiarioModuleTabs(renderDiarioPensamientos); wireFzDropdown(); }
  if(view==="comunidad"){
    $("#main").innerHTML = head + diarioModuleComunidadHTML("pensamientos");
    wireHead(); wireDiarioModuleComunidad("pensamientos","Pensamientos",renderDiarioPensamientos);
    return;
  }
  if(view==="actividades"){
    if(!state.icpMeditationCountsLoaded){
      $("#main").innerHTML = head + loadingOrStuckCard("Meditaciones", true); wireHead();
      setTimeout(function(){ if(state.activeTab==="diario" && state.diarioSubtab==="pensamientos" && ptView()==="actividades") renderDiarioPensamientos(); }, 1500);
      return;
    }
    diarioMedActividades(head, icpPruebaMeds("d_pt"), {}, wireHead, ptRerender, "pensamientos", ptView);
    return;
  }
  if(view==="libre"){
    /* Registro libre: el registro anterior de pensamientos (icpThoughts), con sus categorías. */
    if(!icpLoaded()){
      var el0 = state.subscribeStartedAt ? (Date.now()-state.subscribeStartedAt) : 0;
      $("#main").innerHTML = head + loadingOrStuckCard("Pensamientos", el0<=10000); wireHead();
      if(el0<=10000) setTimeout(function(){ if(state.activeTab==="diario" && state.diarioSubtab==="pensamientos" && !icpLoaded()) renderDiarioPensamientos(); }, 2000);
      return;
    }
    if(state.ptLibreCat){
      $("#main").innerHTML = head + '<div class="val-page"><button type="button" class="fz-link" id="pt-libre-back">'+iconSVG('chevronLeft',13)+' Volver al registro libre</button></div>' + icpPensamientosCategoriasHTML();
      wireHead(); wireICPPensamientosCategorias();
      var bk = document.getElementById('pt-libre-back'); if(bk) bk.addEventListener('click', function(){ state.ptLibreCat = false; renderDiarioPensamientos(); });
      return;
    }
    $("#main").innerHTML = head + '<div class="val-page"><section class="card"><p class="sub" style="margin:0;">Tu registro anterior de pensamientos: escribe un pensamiento, su categoría y su intensidad, y reformúlalo. <button type="button" class="fz-link" id="pt-libre-cat">Gestionar categorías</button></p></section></div>' + icpPensamientosHTML();
    wireHead(); wireICPPensamientos();
    var cb = document.getElementById('pt-libre-cat'); if(cb) cb.addEventListener('click', function(){ state.ptLibreCat = true; renderDiarioPensamientos(); });
    return;
  }
  if(view!=="descripcion" && !state.pensamientosModLoaded){
    var el = state.subscribeStartedAt ? (Date.now()-state.subscribeStartedAt) : 0;
    $("#main").innerHTML = head + loadingOrStuckCard("Pensamientos", el<=10000); wireHead();
    var rb = $('#retry-db-load'); if(rb) rb.addEventListener('click', function(){ initDb(); });
    if(el<=10000) setTimeout(function(){ if(state.activeTab==="diario" && state.diarioSubtab==="pensamientos" && !state.pensamientosModLoaded) renderDiarioPensamientos(); }, 1500);
    return;
  }
  if(view==="inicio"){
    $("#main").innerHTML = head + ptInicioHTML();
    wireHead(); wireDiarioInicioCarousels();
    return;
  }
  var body = view==="descripcion" ? ptDescripcionHTML() : view==="historia" ? ptHistoriaHTML() : view==="trampas" ? ptTrampasHTML() : view==="resultados" ? ptResultadosHTML() : ptHoyHTML();
  $("#main").innerHTML = head + '<div class="val-page fz-page pt-page is-'+view+'">'+body+'</div>';
  wireHead(); wirePensamientosMod();
}
function ptRerender(focusSel){
  var y = window.scrollY;
  renderDiarioPensamientos();
  tvScrollNow(y);
  if(focusSel){ var f = document.querySelector(focusSel); if(f) try{ f.focus({preventScroll:true}); }catch(x){} }
}
function ptAct(a, b, c){
  var mem = ptMem(), ck = ptCk(), nm = ptNm(), sel = '[data-pt="'+[a, b, c].filter(function(x){ return x!==undefined; }).join(':')+'"]';
  switch(a){
    case "tog":
      ck.q = ""; var i = ck.sel.indexOf(b);
      if(i>=0){ ck.sel.splice(i, 1); delete ck.d[b]; } else if(ck.sel.length<2) ck.sel.push(b);
      break;
    case "all": ck.all = b==="1"; break;
    case "b0": case "b1": case "c": (ck.d[b] = ck.d[b] || {t:""})[a] = +c; break;
    case "s": (ck.d[b] = ck.d[b] || {t:""}).s = c; break;
    case "hi": ck.hi = +b || null; break;
    case "edit":
      var l = mem.logs.find(function(x){ return x.date===fzToday(); }); if(!l) break;
      state.ptCk = ck = ptCkNew(); ck.editing = true; ck.hi = l.hi ? l.hi.v : null;
      ck.sel = l.pens.map(function(x){ return x.id; });
      l.pens.forEach(function(x){ ck.d[x.id] = {t:x.t||"", b0:x.b0, s:x.s, b1:x.b1, c:x.c}; });
      break;
    case "save":
      if(!ck.sel.length || !ck.sel.every(function(id){ var d = ck.d[id]; return d && d.b0 && d.s && d.b1 && d.c; })) return;
      var hoy = fzToday();
      mem.logs = mem.logs.filter(function(x){ return x.date!==hoy; });
      mem.logs.push({date:hoy, pens:ck.sel.map(function(id){ var d = ck.d[id]; return {id:id, t:String(d.t||"").trim(), b0:d.b0, s:d.s, b1:d.b1, c:d.c}; }), hi:ck.hi ? {id:ck.sel[0], v:ck.hi} : null});
      mem.logs.sort(function(x, y){ return x.date<y.date ? -1 : x.date>y.date ? 1 : 0; });
      ptPersist(); state.ptCk = ptCkNew(); tvToast("Registro guardado", "ok");
      renderDiarioPensamientos(); window.scrollTo(0, 0); return;
    case "nmk": nm.k = b; if(!PT_PROMPT[b].pen) nm.pen = null; if(!PT_PROMPT[b].estr) nm.estr = null; break;
    case "nmp": nm.pen = nm.pen===b ? null : b; break;
    case "nms": nm.estr = nm.estr===b ? null : b; break;
    case "addm":
      var P = PT_PROMPT[nm.k]; if((P.pen && !nm.pen) || (P.estrReq && !nm.estr)) return;
      var H = ptEnsureHist();
      H.moments.push({id:"m"+Date.now().toString(36), k:nm.k, t:String(nm.t||"").trim(), pen:nm.pen, estr:nm.estr, date:fzToday()});
      ptPersist(); state.ptNm = {k:nm.k, t:"", pen:null, estr:null}; tvToast("Recuerdo guardado", "ok"); break;
    case "delm":
      var H2 = ptEnsureHist(); H2.moments = H2.moments.filter(function(m){ return m.id!==b; }); ptPersist(); tvToast("Recuerdo eliminado"); ptRerender(); return;
    case "scan":
      var H3 = ptEnsureHist(), v = +c; if(H3.scan[b]===v) delete H3.scan[b]; else H3.scan[b] = v; ptPersistSoon(); break;
    case "sort": state.ptSort = b; break;
  }
  ptRerender(sel);
}
function wirePensamientosMod(){
  var root = document.querySelector('.pt-page'); if(!root) return;
  function bind(scope){ scope.querySelectorAll('[data-pt]').forEach(function(btn){ btn.addEventListener('click', function(){
    var p = btn.getAttribute('data-pt').split(':');
    if(p[0]==="delm"){ armDangerButton(btn, '¿Eliminar?', function(){ ptAct("delm", p[1]); }); return; }
    ptAct(p[0], p[1], p[2]);
  }); }); }
  bind(root);
  var q = root.querySelector('#pt-q');
  if(q) q.addEventListener('input', function(){
    ptCk().q = q.value;
    var box = document.getElementById('pt-chips-box'); if(box){ box.innerHTML = ptChipsListHTML(); bind(box); }
  });
  root.querySelectorAll('[data-pt-t]').forEach(function(inp){ inp.addEventListener('input', function(){ var id = inp.getAttribute('data-pt-t'); (ptCk().d[id] = ptCk().d[id] || {t:""}).t = inp.value; }); });
  var t = root.querySelector('#pt-nm-t'); if(t) t.addEventListener('input', function(){ ptNm().t = t.value; });
  root.querySelectorAll('[data-pt-intent]').forEach(function(inp){
    inp.addEventListener('input', function(){ ptMem().intents[inp.getAttribute('data-pt-intent')] = inp.value; ptPersistSoon(); });
    inp.addEventListener('change', function(){ tvToast("Plan guardado", "ok"); });
  });
}
function ptDiasCount(){ return ptMem().logs.length; }


/* =====================================================================
   Tareas diarias → Valores: sistema integral de valores (catálogo, fichas, práctica diaria, escala 1–10
   y programa de 90 días). Mantiene la evaluación anterior (Importancia, foco, coherencia, consistencia y
   bajo presión; config/valoresEval) en «Evaluación», «Mi mapa», «Plan» y «Seguimiento».
   Las 40 fichas (VD_FICHAS) amplían VALORES_CATALOGO con: ámbito (10), objetivo, por qué importa, qué cambia,
   6 prácticas diarias, reflexión, desafío, situación real, obstáculos, creencias a cuestionar, habilidades,
   valores complementarios, errores habituales, indicadores y referencias (tipo: f filosofía, c investigación,
   e enseñanza espiritual, o divulgación u opinión).
   Datos (privados): config/valoresDiario = {logs:[{date,val,prac:[i],done:[i],ev,score,refl}],
   prog:{start,vals:[id×3],semanas:{n:{reto,refl}},evals:{"0"|"30"|"60"|"90":{id:{v,ev}}}},
   fichas:{id:{b1,b2,b3,b4,c1}}, niveles:{id:[{date,v,ev}]}, hoyVal, updatedAt}.
   ===================================================================== */
var VD_TABS = [{id:"inicio", label:"Inicio"}, {id:"descripcion", label:"Descripción"}, {id:"actividades", label:"Meditaciones"}, {id:"actividad", label:"Registro"}, {id:"hoy", label:"Tareas diarias"},
  {id:"fichas", label:"Mis valores"}, {id:"resultados", label:"Resultados"}, {id:"mapa", label:"Mi mapa"}, {id:"plan", label:"Plan"}, {id:"seguimiento", label:"Seguimiento"}];
var VD_ANALISIS = ["fichas", "resultados", "mapa", "plan", "seguimiento"];
var VD_OCULTAS = [];   // David (2026-11-22): se quitó el programa de 90 días
var VD_CATS = [
  {id:"identidad", l:"Personales e identidad", d:"Cómo te defines, te cuidas y diriges tu vida."},
  {id:"emocional", l:"Emocionales", d:"Cómo te relacionas con lo que sientes y con lo que vives."},
  {id:"sabiduria", l:"Intelectuales y sabiduría", d:"Cómo piensas, aprendes y decides."},
  {id:"conciencia", l:"Espirituales y conciencia", d:"Tu relación con el sentido, la trascendencia y tus raíces."},
  {id:"etica", l:"Éticos y morales", d:"Lo que consideras correcto y cómo tratas a los demás."},
  {id:"relacional", l:"Relacionales y familiares", d:"Cómo cuidas a las personas cercanas."},
  {id:"social", l:"Sociales y comunitarios", d:"Cómo convives con personas distintas y con las normas comunes."},
  {id:"liderazgo", l:"Liderazgo y responsabilidad", d:"Cómo asumes, diriges e influyes."},
  {id:"superacion", l:"Disciplina y superación", d:"Cómo sostienes el esfuerzo y creces."},
  {id:"contribucion", l:"Contribución y humanidad", d:"Lo que aportas a otros y al mundo."}
];
var VD_CAT = {}; VD_CATS.forEach(function(c, i){ VD_CAT[c.id] = c; c.n = i+1; });
var VD_FICHAS = {"honestidad":{"cat":"etica","obj":"Decir la verdad y no crear impresiones falsas, tampoco con silencios ni medias verdades.","porque":"Sin honestidad no hay confianza, y sin confianza ninguna relación, equipo o acuerdo se sostiene. También te ahorra el esfuerzo de mantener versiones distintas de la realidad.","cambia":"La gente sabe a qué atenerse contigo. Hablas con más calma porque no tienes nada que recordar ni que ocultar.","practicas":["Antes de responder a algo incómodo, pregúntate «¿esto es verdad?» y di solo lo que lo sea.","Corrige hoy un malentendido que te favorezca.","Cuando no sepas algo, dilo: «no lo sé, lo compruebo».","Cambia una excusa por el motivo real, con tacto.","Revisa un dato que vayas a compartir (cifra, hora, fuente) antes de darlo.","Por la noche, anota si hoy exageraste, omitiste o maquillaste algo."],"reflexion":"¿En qué conversación de hoy dije algo distinto de lo que pensaba, y qué temía que pasara si decía la verdad?","desafio":"Durante 7 días, cero «mentiras piadosas»: cuando aparezca una, busca una forma verdadera y amable de decirlo.","situacion":"Alguien te pregunta qué opinas de su trabajo y no te convence del todo.","obstaculos":["Miedo al conflicto o al rechazo.","Querer quedar bien o proteger la imagen.","Costumbre de exagerar para hacer las historias más interesantes."],"creencias":["«Una mentira pequeña no hace daño a nadie».","«Si digo la verdad, me van a dejar de querer»."],"habilidades":["Comunicación asertiva.","Dar feedback con tacto."],"complementa":["respeto","valentia","integridad"],"errores":["Confundir honestidad con decir todo lo que se piensa sin tacto.","Usar «yo soy así, muy sincero» para justificar la crueldad."],"indicadores":["Has corregido algún malentendido a tu favor.","Has admitido un error sin que te lo descubrieran.","No has puesto excusas falsas esta semana."],"refs":[["Kant, Fundamentación de la metafísica de las costumbres","f"],["Confucio, Analectas","f"],["La deshonestidad de la gente honesta (Mazar, Amir y Ariely, 2008)","c"]]},"integridad":{"cat":"etica","obj":"Que tus actos coincidan con los principios que dices tener, también cuando nadie mira.","porque":"La integridad es el valor que mide a todos los demás: une lo que declaras con lo que haces. Sin ella, los demás valores son solo palabras.","cambia":"Duermes tranquilo, tomas decisiones más rápido porque sabes qué es negociable y qué no, y los demás te confían lo importante.","practicas":["Escribe por la mañana un principio que hoy quieres respetar pase lo que pase.","Cumple una promesa pequeña que nadie va a comprobar.","Ante una decisión, pregúntate: «¿lo haría igual si esto se publicara?».","Di «no» a algo que va contra tus principios, aunque cueste.","Cuando descubras una incoherencia tuya, corrígela hoy mismo.","Por la noche, compara lo que dijiste que valoras con lo que hiciste."],"reflexion":"¿Dónde hay hoy distancia entre lo que digo valorar y lo que hago? ¿Qué la explica?","desafio":"Durante una semana, elige un principio y cúmplelo en todas las situaciones, incluidas las que nadie ve.","situacion":"Te ofrecen una ventaja pequeña que nadie notaría, pero que sabes que no es correcta.","obstaculos":["Ceder ante la presión del grupo.","Justificar excepciones «solo esta vez».","No tener claros los propios principios."],"creencias":["«Todo el mundo lo hace».","«Si nadie se entera, no cuenta»."],"habilidades":["Clarificar los propios principios.","Poner límites."],"complementa":["honestidad","responsabilidad","valentia"],"errores":["Confundir integridad con rigidez o perfeccionismo moral.","Exigir a otros una coherencia que uno no se exige."],"indicadores":["Has actuado igual con y sin testigos.","Has rechazado algo que iba contra tus principios.","Has corregido una incoherencia propia."],"refs":[["Marco Aurelio, Meditaciones","f"],["Aristóteles, Ética a Nicómaco","f"],["Disonancia cognitiva (Festinger, 1957)","c"]]},"responsabilidad":{"cat":"liderazgo","obj":"Asumir tus compromisos y las consecuencias de tus actos sin culpar a otros ni a las circunstancias.","porque":"Responsabilizarte es lo que te da poder para cambiar las cosas: si todo es culpa de otros, nada depende de ti.","cambia":"Pasas de quejarte a actuar. Los demás pueden contar contigo y tú ganas sensación de control sobre tu vida.","practicas":["Termina hoy una tarea que te comprometiste a hacer.","Cuando algo salga mal, di primero qué parte depende de ti.","Cambia una queja por una acción concreta.","Avisa con antelación si no vas a poder cumplir algo.","Revisa tus compromisos pendientes y elige uno para cerrarlo hoy.","Por la noche, anota una decisión de la que te hiciste cargo."],"reflexion":"¿Qué situación de mi vida estoy atribuyendo a otros y qué parte sí depende de mí?","desafio":"Durante 7 días, cero excusas: ante cada fallo, di «esto es lo que haré distinto».","situacion":"Un proyecto en el que participas se retrasa y en parte es por tu culpa.","obstaculos":["Miedo a quedar mal.","Sobrecarga de compromisos.","Hábito de buscar culpables."],"creencias":["«Las cosas me pasan, no las elijo».","«Reconocer un error es mostrar debilidad»."],"habilidades":["Gestión del tiempo y de los compromisos.","Análisis de causas sin culpa."],"complementa":["integridad","perseverancia","honestidad"],"errores":["Cargar con responsabilidades que no son tuyas.","Confundir responsabilidad con culpa."],"indicadores":["Has cumplido lo que prometiste.","Has reconocido tu parte en un error.","Has avisado a tiempo cuando no pudiste cumplir."],"refs":[["Epicteto, Enquiridión (lo que depende y no depende de mí)","f"],["Frankl, El hombre en busca de sentido","f"],["Locus de control (Rotter, 1966)","c"]]},"valentia":{"cat":"superacion","obj":"Actuar según lo que consideras correcto o importante a pesar del miedo, el riesgo o el rechazo.","porque":"Casi todo lo valioso (decir una verdad, empezar algo, defender a alguien) da miedo. Sin valentía, los demás valores se quedan en intenciones.","cambia":"Tu vida deja de estar dirigida por lo que temes. Ganas confianza cada vez que actúas a pesar del miedo.","practicas":["Haz hoy una cosa pequeña que llevas tiempo evitando.","Di en voz alta una opinión distinta a la del grupo, con respeto.","Pide ayuda o feedback cuando te dé vergüenza.","Pon nombre a tu miedo antes de una conversación difícil.","Defiende a alguien que está siendo tratado injustamente.","Por la noche, anota en qué momento actuaste aunque tuvieras miedo."],"reflexion":"¿Qué estoy evitando por miedo y qué me costaría seguir evitándolo un año más?","desafio":"Una acción incómoda al día durante 7 días, de menor a mayor dificultad.","situacion":"En una reunión ves un error importante y nadie lo menciona.","obstaculos":["Miedo al rechazo o al ridículo.","Perfeccionismo.","Experiencias pasadas de castigo por hablar."],"creencias":["«Ser valiente es no tener miedo».","«Si me equivoco, será un desastre»."],"habilidades":["Tolerancia a la incomodidad.","Exposición gradual."],"complementa":["autenticidad","integridad","perseverancia"],"errores":["Confundir valentía con temeridad.","Creer que hay que dejar de sentir miedo para actuar."],"indicadores":["Has hecho algo que evitabas.","Has expresado un desacuerdo con respeto.","Has pedido algo que te daba vergüenza."],"refs":[["Aristóteles, Ética a Nicómaco (el término medio entre cobardía y temeridad)","f"],["Brown, Frágiles / Daring Greatly (2012)","o"],["Fortaleza de valentía en VIA (Peterson y Seligman, 2004)","c"]]},"humildad":{"cat":"conciencia","obj":"Verte con realismo, reconocer tus límites y la contribución de los demás.","porque":"La humildad te mantiene abierto a aprender y evita que el ego decida por ti. Facilita las relaciones y el trabajo en equipo.","cambia":"Escuchas más, aprendes más rápido y pides perdón con naturalidad. Los demás se sienten valorados a tu lado.","practicas":["Reconoce en público el mérito de otra persona.","Pregunta «¿qué se me está escapando?» antes de decidir algo.","Admite un error sin justificarte.","Escucha una conversación entera sin hablar de ti.","Pide feedback sobre algo que crees que haces bien.","Por la noche, anota algo que aprendiste de alguien."],"reflexion":"¿En qué momento de hoy necesité tener razón o quedar por encima? ¿Qué temía perder?","desafio":"Durante 7 días, pide a una persona distinta cada día qué podrías hacer mejor.","situacion":"Un compañero más joven te corrige algo delante de otros.","obstaculos":["Necesidad de aprobación.","Inseguridad que se disfraza de arrogancia.","Entornos muy competitivos."],"creencias":["«Si reconozco que no sé, perderé autoridad».","«Ser humilde es pensar que valgo poco»."],"habilidades":["Escucha activa.","Autoevaluación realista."],"complementa":["aprendizaje","gratitud","respeto"],"errores":["Confundir humildad con baja autoestima o falsa modestia.","Rechazar todo reconocimiento."],"indicadores":["Has reconocido un mérito ajeno.","Has admitido no saber algo.","Has cambiado de opinión ante un buen argumento."],"refs":[["Sócrates, Apología («solo sé que no sé nada»)","f"],["Dalai Lama, El arte de la felicidad","e"],["Humildad intelectual (Leary et al., 2017)","c"]]},"bondad":{"cat":"contribucion","obj":"Procurar el bienestar de otras personas mediante actos concretos de ayuda y cuidado, sin esperar nada a cambio.","porque":"La bondad mejora la vida de quien la recibe y también la de quien la practica: ayudar a otros se asocia con más bienestar y sentido.","cambia":"Te vuelves más atento a lo que necesitan los demás y tus relaciones ganan calidez.","practicas":["Haz un acto amable a alguien que no lo espera.","Pregunta a una persona cómo está y escucha la respuesta de verdad.","Ofrece tu ayuda en algo concreto, sin que te la pidan.","Trata con amabilidad a alguien que te atiende (camarero, repartidor, teleoperador).","Háblate a ti mismo con la amabilidad con la que hablarías a un amigo.","Por la noche, anota un acto de bondad que hiciste y uno que recibiste."],"reflexion":"¿A quién podría hacerle hoy la vida un poco más fácil, y qué me lo impide?","desafio":"Cinco actos de bondad en un mismo día, una vez por semana.","situacion":"Ves a alguien con dificultades y tienes prisa.","obstaculos":["Prisa y falta de atención.","Miedo a molestar o a parecer ingenuo.","Cansancio emocional."],"creencias":["«Si soy bueno, se aprovecharán de mí».","«Ayudar solo sirve si es algo grande»."],"habilidades":["Empatía.","Atención al otro."],"complementa":["generosidad","respeto","perdon"],"errores":["Confundir bondad con no saber decir que no.","Ayudar para recibir reconocimiento."],"indicadores":["Has hecho actos amables sin que te los pidan.","Has tratado bien a alguien que no podía darte nada.","Te has hablado con amabilidad tras un error."],"refs":[["Dalai Lama, compasión y bondad","e"],["Actos de bondad y bienestar (Lyubomirsky, Sheldon y Schkade, 2005)","c"],["Confucio, ren (humanidad)","f"]]},"lealtad":{"cat":"relacional","obj":"Ser fiel a las personas y grupos con los que tienes un vínculo, también cuando no están delante.","porque":"La lealtad crea relaciones seguras: las personas saben que no las abandonarás ni hablarás mal de ellas a sus espaldas.","cambia":"Construyes vínculos profundos y duraderos, y te conviertes en alguien de confianza.","practicas":["Defiende a alguien ausente cuando se hable mal de él.","Guarda una confidencia aunque sea tentador contarla.","Cumple un compromiso con un amigo aunque surja un plan mejor.","Llama a alguien que está pasando un mal momento.","Di a la cara lo que te molesta en vez de comentarlo con otros.","Por la noche, anota un gesto de lealtad que tuviste."],"reflexion":"¿A quién le soy leal, y en qué casos la lealtad me está pidiendo callar algo que no está bien?","desafio":"Durante 7 días, cero críticas a personas ausentes.","situacion":"En una comida, el grupo empieza a criticar a un amigo común que no está.","obstaculos":["Ganas de encajar con el grupo.","Resentimientos no hablados.","Confundir lealtad con obediencia."],"creencias":["«Ser leal es callar aunque algo esté mal».","«Si me fallaron una vez, ya no merecen lealtad»."],"habilidades":["Comunicación directa.","Gestión de conflictos."],"complementa":["honestidad","cercania-afectiva","familia"],"errores":["Mantener la lealtad a quien te daña o hace daño a otros.","Lealtad ciega que tapa injusticias."],"indicadores":["Has defendido a alguien ausente.","Has guardado una confidencia.","Has cumplido un compromiso con alguien cercano."],"refs":[["Confucio, Analectas (lealtad, zhong)","f"],["Teoría de los fundamentos morales (Haidt y Graham, 2007)","c"],["Schwartz, benevolencia-fiabilidad (2012)","c"]]},"generosidad":{"cat":"contribucion","obj":"Compartir lo tuyo (tiempo, dinero, conocimiento, atención) en beneficio de otros.","porque":"La generosidad fortalece las comunidades y las relaciones. Dar de forma proporcionada se asocia con más felicidad que gastar en uno mismo.","cambia":"Sales de la mentalidad de escasez y descubres que tienes más para dar de lo que creías.","practicas":["Dedica 15 minutos a ayudar a alguien con algo que sabes hacer.","Comparte un recurso útil (libro, contacto, idea) con quien lo necesita.","Da algo sin anunciarlo.","Invita, regala o paga algo pequeño a alguien sin motivo.","Ofrece tu atención completa a alguien durante una conversación.","Por la noche, anota qué diste hoy y cómo te sentiste."],"reflexion":"¿Qué tengo en abundancia (tiempo, saber, recursos) que podría compartir esta semana?","desafio":"Durante 7 días, da algo cada día: tiempo, conocimiento, atención o un objeto.","situacion":"Un compañero te pide que le enseñes algo que te costó años aprender.","obstaculos":["Mentalidad de escasez.","Miedo a que se aprovechen.","Falta de tiempo percibida."],"creencias":["«Si doy, me quedaré sin».","«Solo merece la pena dar cosas grandes»."],"habilidades":["Detectar necesidades ajenas.","Poner límites sanos al dar."],"complementa":["bondad","gratitud","compromiso-social"],"errores":["Dar para comprar afecto o crear deuda.","Dar más de lo que uno puede, hasta agotarse."],"indicadores":["Has compartido tiempo o conocimiento.","Has dado algo sin esperar nada.","Has dado de forma proporcionada a tus recursos."],"refs":[["Séneca, De los beneficios","f"],["Gastar en otros y felicidad (Dunn, Aknin y Norton, 2008)","c"],["Aristóteles, liberalidad","f"]]},"gratitud":{"cat":"emocional","obj":"Reconocer y apreciar lo positivo de tu vida y lo que recibes de otros.","porque":"La gratitud entrena la atención para ver lo que funciona. Las prácticas de gratitud se asocian con más bienestar y mejores relaciones.","cambia":"Notas más lo bueno, te quejas menos y las personas a tu alrededor se sienten valoradas.","practicas":["Identifica tres cosas por las que estás agradecido.","Reconoce a una persona que haya contribuido positivamente a tu día.","Expresa agradecimiento genuino a alguien.","Dedica un momento a apreciar algo que normalmente das por sentado.","Antes de dormir, identifica algo positivo que hayas experimentado.","Reconoce una dificultad que te haya dejado un aprendizaje."],"reflexion":"¿Qué doy por sentado que echaría mucho de menos si lo perdiera mañana?","desafio":"Escribe y entrega (o lee) una carta de agradecimiento a alguien importante para ti.","situacion":"Un día malo en el que todo parece ir en tu contra.","obstaculos":["Comparación con otros.","Sesgo hacia lo negativo.","Creer que agradecer es conformarse."],"creencias":["«Si agradezco lo que tengo, dejaré de mejorar».","«No tengo nada que agradecer»."],"habilidades":["Atención plena a lo positivo.","Expresar reconocimiento."],"complementa":["humildad","generosidad","apreciacion-de-la-belleza"],"errores":["Usar la gratitud para negar problemas reales.","Agradecer de forma automática, sin sentirlo."],"indicadores":["Has expresado gratitud a alguien.","Has anotado cosas buenas del día.","Has encontrado algo valioso en una dificultad."],"refs":[["Emmons y McCullough, 2003 (diario de gratitud)","c"],["Séneca, De los beneficios","f"],["Thich Nhat Hanh, atención plena","e"]]},"perdon":{"cat":"emocional","obj":"Soltar el resentimiento y el deseo de venganza hacia quien te dañó, sin negar el daño.","porque":"El resentimiento te ata al pasado y desgasta tu salud y tus relaciones. Perdonar es liberarte tú, no justificar al otro.","cambia":"Recuperas energía emocional, piensas menos en lo que te hicieron y tienes más libertad para decidir cómo relacionarte.","practicas":["Identifica una ofensa pequeña de hoy y decide soltarla.","Escribe lo que te dolió sin enviarlo a nadie.","Intenta entender qué llevó a la otra persona a actuar así.","Perdónate un error pequeño hablándote con amabilidad.","Pide perdón por algo que hiciste.","Por la noche, revisa si te llevas algún rencor a la cama."],"reflexion":"¿Qué resentimiento sigo cargando y qué me está costando mantenerlo?","desafio":"Usa el método REACH (recordar, empatizar, regalo altruista, comprometerse, mantener) con una ofensa concreta.","situacion":"Alguien cercano te falla en algo importante y te pide perdón.","obstaculos":["Confundir perdonar con aprobar.","Sentir que perdonar es perder.","Heridas que aún no se han procesado."],"creencias":["«Si perdono, le doy la razón».","«Perdonar significa volver a confiar como antes»."],"habilidades":["Regulación emocional.","Toma de perspectiva."],"complementa":["bondad","humildad","autocuidado"],"errores":["Perdonar rápido para no sentir el dolor.","Creer que perdonar obliga a reconciliarse o a seguir expuesto al daño."],"indicadores":["Has soltado una ofensa pequeña.","Has pedido perdón.","Has pensado menos en un agravio antiguo."],"refs":[["Worthington, modelo REACH","c"],["Metaanálisis de intervenciones de perdón (Wade et al., 2014)","c"],["Thich Nhat Hanh y Dalai Lama, compasión","e"]]},"cercania-afectiva":{"cat":"relacional","obj":"Cuidar tus relaciones íntimas (pareja, amistades) con presencia, afecto y reciprocidad.","porque":"La calidad de las relaciones cercanas es uno de los predictores más sólidos de bienestar y salud a lo largo de la vida.","cambia":"Las personas importantes se sienten vistas por ti, y tú tienes una red de apoyo real cuando la necesitas.","practicas":["Escribe o llama a una persona querida solo para saber de ella.","Durante una comida o charla, deja el móvil fuera de la vista.","Expresa a alguien algo que valoras de él o ella.","Haz una pregunta profunda («¿cómo estás de verdad?») y escucha.","Planifica un rato de calidad con alguien importante esta semana.","Por la noche, anota un momento de conexión real del día."],"reflexion":"¿Con quién quiero estar más cerca y qué pequeño gesto lo haría posible?","desafio":"Una conversación sin pantallas de al menos 30 minutos con una persona importante, tres veces esta semana.","situacion":"Llegas cansado a casa y tu pareja o un amigo quiere contarte su día.","obstaculos":["Falta de tiempo y prisa.","Miedo a mostrarse vulnerable.","Distracciones digitales."],"creencias":["«Las relaciones buenas se mantienen solas».","«Si muestro lo que siento, me harán daño»."],"habilidades":["Escucha empática.","Expresar afecto y necesidades."],"complementa":["lealtad","familia","consideracion"],"errores":["Confundir cercanía con dependencia o control.","Dar por hecho que el otro sabe que lo quieres."],"indicadores":["Has tenido conversaciones sin pantallas.","Has expresado afecto en voz alta.","Has contactado con alguien sin motivo práctico."],"refs":[["Estudio de Harvard sobre el desarrollo adulto (Waldinger y Schulz, 2023)","c"],["Brown, vulnerabilidad y conexión","o"],["Rogers, aceptación incondicional","c"]]},"respeto":{"cat":"etica","obj":"Reconocer la dignidad de toda persona y tratarla en consecuencia, piense como piense y sea quien sea.","porque":"El respeto es la base mínima de cualquier convivencia: permite discrepar sin destruir la relación.","cambia":"Discutes sin herir, la gente se siente segura contigo y tus desacuerdos se resuelven mejor.","practicas":["Escucha a alguien sin interrumpir hasta que termine.","Trata con el mismo respeto a quien puede darte algo y a quien no.","Pide permiso antes de dar un consejo.","Discrepa sin descalificar a la persona: habla de la idea.","Sé puntual con alguien que te espera.","Por la noche, revisa si faltaste al respeto a alguien y repáralo."],"reflexion":"¿Con quién me cuesta más ser respetuoso y qué dice eso de mí?","desafio":"Durante 7 días, ni un comentario despectivo ni una burla, ni en persona ni en redes.","situacion":"Alguien defiende con vehemencia una opinión que te parece absurda.","obstaculos":["Enfado y reactividad.","Jerarquías y prejuicios.","Cultura de la burla en redes."],"creencias":["«El respeto hay que ganárselo» (para la dignidad básica).","«Si no estoy de acuerdo, no le debo respeto»."],"habilidades":["Autocontrol emocional.","Comunicación no violenta."],"complementa":["tolerancia","consideracion","justicia"],"errores":["Confundir respeto con miedo o sumisión.","Creer que respetar es estar de acuerdo."],"indicadores":["Has escuchado sin interrumpir.","Has discrepado sin descalificar.","Has tratado igual a personas de distinto estatus."],"refs":[["Kant, dignidad humana","f"],["Confucio, li (cortesía)","f"],["Rosenberg, Comunicación no violenta","o"]]},"justicia":{"cat":"etica","obj":"Tratar a las personas con equidad, dando a cada una lo que le corresponde, sin favoritismos.","porque":"La justicia sostiene la confianza en grupos, familias y sociedades. Sin ella, aparece el resentimiento.","cambia":"Tus decisiones son más ecuánimes y las personas aceptan mejor tus resultados, aunque no les favorezcan.","practicas":["Antes de juzgar un conflicto, escucha a las dos partes.","Reparte una tarea o un recurso con criterios claros.","Reconoce el mérito de quien lo tiene, aunque no te caiga bien.","Detecta un sesgo propio en una decisión de hoy.","Habla si ves que a alguien se le trata injustamente.","Por la noche, revisa si hoy aplicaste dos varas de medir."],"reflexion":"¿Dónde estoy aplicando reglas distintas a personas distintas sin una buena razón?","desafio":"Durante una semana, explica en voz alta el criterio de cada decisión que afecte a otros.","situacion":"Tienes que decidir quién de tu equipo lleva un proyecto atractivo y uno de los candidatos es tu amigo.","obstaculos":["Sesgos inconscientes.","Favoritismo hacia los cercanos.","Miedo a enfrentarse a una injusticia."],"creencias":["«Ser justo es tratar a todos exactamente igual».","«La vida es injusta, no merece la pena intentarlo»."],"habilidades":["Toma de perspectiva.","Argumentar con criterios."],"complementa":["respeto","prudencia","valentia"],"errores":["Confundir justicia con venganza o castigo.","Igualdad mecánica que ignora necesidades distintas."],"indicadores":["Has escuchado a todas las partes antes de decidir.","Has explicado tus criterios.","Has señalado una injusticia."],"refs":[["Platón, La República","f"],["Aristóteles, justicia distributiva","f"],["Justicia procedimental (Tyler, 2006)","c"]]},"tolerancia":{"cat":"social","obj":"Aceptar y comprender a personas con creencias, culturas y modos de vida distintos de los tuyos.","porque":"Vivimos en sociedades diversas: la tolerancia permite convivir y aprender de la diferencia en lugar de temerla.","cambia":"Amplías tu mirada, discutes con menos rigidez y te relacionas con más tipos de personas.","practicas":["Escucha o lee una opinión contraria a la tuya intentando entenderla.","Haz una pregunta curiosa en vez de juzgar.","Detecta una etiqueta que usas sobre un grupo y cuestiónala.","Habla con alguien de otra generación, cultura o ideología.","Evita reenviar contenidos que ridiculizan a un colectivo.","Por la noche, anota una diferencia que hoy aceptaste."],"reflexion":"¿Qué tipo de persona me cuesta más tolerar y qué sé realmente de su experiencia?","desafio":"Durante 7 días, una conversación o lectura diaria con un punto de vista distinto al tuyo.","situacion":"Un familiar expresa ideas políticas opuestas a las tuyas en una cena.","obstaculos":["Prejuicios y estereotipos.","Burbuja informativa.","Miedo a lo desconocido."],"creencias":["«Tolerar es aceptar cualquier cosa».","«Los que piensan distinto son malas personas»."],"habilidades":["Escucha sin juicio.","Pensamiento crítico."],"complementa":["respeto","libertad-de-pensamiento","humildad"],"errores":["Confundir tolerancia con indiferencia o relativismo absoluto.","Tolerar conductas que dañan a otros."],"indicadores":["Has escuchado opiniones contrarias.","Has cuestionado un estereotipo propio.","Has convivido sin conflicto con una diferencia."],"refs":[["Schwartz, universalismo-tolerancia","c"],["Hipótesis del contacto (Allport, 1954)","c"],["Voltaire, Tratado sobre la tolerancia","f"]]},"compromiso-social":{"cat":"contribucion","obj":"Contribuir de forma activa al bienestar de tu comunidad y de personas que no conoces.","porque":"Lo que cada uno aporta mantiene vivas las comunidades. Contribuir también da sentido y pertenencia.","cambia":"Sientes que tu vida suma a algo más grande que tú y conectas con personas con propósito.","practicas":["Dedica tiempo a una causa o asociación, aunque sea poco.","Infórmate a fondo sobre un problema de tu barrio o ciudad.","Compra a un comercio local o de comercio justo.","Ayuda a un vecino con algo concreto.","Comparte tu conocimiento de forma gratuita con quien lo necesita.","Por la noche, anota qué aportaste hoy a tu comunidad."],"reflexion":"¿Qué problema de mi entorno me importa de verdad y qué podría hacer este mes?","desafio":"Participa en una acción comunitaria (voluntariado, recogida, mentoría) esta semana.","situacion":"Tu barrio organiza una iniciativa y te piden ayuda un sábado.","obstaculos":["Sensación de que uno solo no cambia nada.","Falta de tiempo.","Desconocer por dónde empezar."],"creencias":["«Eso le toca a otros (al gobierno, a las ONG)».","«Mi aportación es demasiado pequeña»."],"habilidades":["Organización.","Trabajo con otros."],"complementa":["generosidad","cooperacion","justicia"],"errores":["Activismo de postureo en redes sin acción real.","Descuidar lo propio por salvar el mundo."],"indicadores":["Has dedicado tiempo a tu comunidad.","Has ayudado a alguien fuera de tu círculo.","Te has informado antes de opinar."],"refs":[["Frankl, sentido y contribución","f"],["Voluntariado y bienestar (Jenkinson et al., 2013)","c"],["Maslow, autotrascendencia","c"]]},"cuidado-de-la-naturaleza":{"cat":"contribucion","obj":"Proteger el medio natural y reducir el daño que tus hábitos le causan.","porque":"Dependemos de la naturaleza para vivir. Además, el contacto con ella mejora el bienestar físico y mental.","cambia":"Consumes con más conciencia, desperdicias menos y te sientes más conectado con tu entorno.","practicas":["Lleva tu bolsa, botella o táper para evitar un envase.","Camina, ve en bici o en transporte público en un trayecto.","Separa bien los residuos de hoy.","Aprovecha restos de comida en lugar de tirarlos.","Pasa 15 minutos en un espacio natural, con atención.","Por la noche, anota un gesto de cuidado ambiental que hiciste."],"reflexion":"¿Qué hábito mío tiene más impacto ambiental y cuál sería un primer paso realista para cambiarlo?","desafio":"Una semana sin plásticos de un solo uso.","situacion":"Tienes prisa y lo más cómodo es coger el coche para un trayecto corto.","obstaculos":["Comodidad y costumbre.","Sensación de impotencia.","Coste o falta de opciones."],"creencias":["«Lo que yo haga no cambia nada».","«Ser ecológico es caro y complicado»."],"habilidades":["Planificación del consumo.","Conocer el impacto de los hábitos."],"complementa":["moderacion","compromiso-social","apreciacion-de-la-belleza"],"errores":["Culpabilizarse por todo, lo que paraliza.","Gestos simbólicos que ocultan impactos grandes."],"indicadores":["Has evitado envases desechables.","Has elegido un transporte de menor impacto.","Has pasado tiempo en la naturaleza."],"refs":[["Schwartz, universalismo-naturaleza","c"],["Contacto con la naturaleza y salud (White et al., 2019)","c"],["Thich Nhat Hanh, interser","e"]]},"cooperacion":{"cat":"social","obj":"Trabajar con otros por un objetivo común, poniendo el resultado del grupo por delante del lucimiento propio.","porque":"Los grandes logros humanos son colectivos. Cooperar multiplica lo que una persona sola podría hacer.","cambia":"Trabajas mejor en equipo, generas confianza y los proyectos avanzan con menos fricción.","practicas":["Ofrece ayuda a un compañero que va atrasado.","Comparte información útil en lugar de guardártela.","Pregunta a tu equipo qué necesita de ti.","Reconoce públicamente la aportación de otros.","Cede en algo secundario para desbloquear un acuerdo.","Por la noche, anota qué aportaste a un objetivo común."],"reflexion":"¿En qué proyecto estoy compitiendo cuando debería estar colaborando?","desafio":"Esta semana, propón y lidera una tarea en la que el mérito sea de todo el grupo.","situacion":"Un compañero propone una idea que compite con la tuya.","obstaculos":["Competitividad y ego.","Desconfianza.","Malas experiencias de trabajo en grupo."],"creencias":["«Si quieres algo bien hecho, hazlo tú solo».","«Si ayudo, me quitan el mérito»."],"habilidades":["Comunicación en equipo.","Negociación."],"complementa":["humildad","responsabilidad","compromiso-social"],"errores":["Confundir cooperar con no aportar criterio propio.","Cooperar con quien busca un fin dañino."],"indicadores":["Has ayudado a alguien del equipo.","Has compartido información útil.","Has reconocido el trabajo de otros."],"refs":[["Teoría de juegos y cooperación (Axelrod, 1984)","c"],["Confucio, armonía","f"],["Seguridad psicológica en equipos (Edmondson, 1999)","c"]]},"libertad-de-pensamiento":{"cat":"sabiduria","obj":"Formarte tus propias ideas a partir de la reflexión y la evidencia, sin adoptarlas por presión o costumbre.","porque":"Pensar por ti mismo te protege de la manipulación y te permite decidir con criterio propio.","cambia":"Opinas con más fundamento, cambias de idea cuando hay razones y te dejas arrastrar menos por la masa.","practicas":["Antes de compartir una noticia, busca la fuente original.","Pregúntate «¿por qué creo esto?» sobre una opinión tuya.","Lee un argumento sólido de la postura contraria.","Separa en una discusión hechos de interpretaciones.","Di «no lo tengo claro» cuando sea verdad.","Por la noche, anota una idea que revisaste hoy."],"reflexion":"¿Qué creencia importante tengo solo porque la tiene mi entorno?","desafio":"Durante 7 días, antes de opinar sobre un tema, busca dos fuentes distintas.","situacion":"Todo tu grupo comparte una opinión y tú no estás seguro.","obstaculos":["Presión social.","Sesgo de confirmación.","Exceso de información rápida."],"creencias":["«Si mucha gente lo cree, será verdad».","«Cambiar de opinión es de débiles»."],"habilidades":["Pensamiento crítico.","Evaluar fuentes."],"complementa":["aprendizaje","autonomia","tolerancia"],"errores":["Confundirla con llevar la contraria siempre.","Rechazar el conocimiento experto por sistema."],"indicadores":["Has contrastado una información.","Has cambiado de opinión con razones.","Has expresado una idea propia en un grupo."],"refs":[["Sócrates, examen de la propia vida","f"],["Kant, ¿Qué es la Ilustración? («atrévete a saber»)","f"],["Experimentos de conformidad (Asch, 1951)","c"]]},"autonomia":{"cat":"identidad","obj":"Decidir y dirigir tu propia vida según tus criterios, asumiendo las consecuencias.","porque":"La autonomía es una necesidad psicológica básica: cuando sientes que eliges, aumentan la motivación y el bienestar.","cambia":"Vives más según tus decisiones que según expectativas ajenas, y tu motivación nace de dentro.","practicas":["Toma hoy una decisión pequeña sin pedir opinión.","Detecta un «tengo que» y conviértelo en «elijo» o en «no quiero».","Di que no a una petición que no encaja contigo.","Dedica tiempo a algo que elegiste tú, no por obligación.","Resuelve un problema antes de pedir ayuda.","Por la noche, anota una decisión que tomaste por ti mismo."],"reflexion":"¿Qué parte de mi vida está decidida por lo que otros esperan de mí?","desafio":"Esta semana, toma una decisión importante que llevas tiempo posponiendo esperando aprobación.","situacion":"Tu familia espera que elijas un camino distinto al que quieres.","obstaculos":["Necesidad de aprobación.","Miedo a equivocarse.","Dependencia económica o emocional."],"creencias":["«Si decido yo y sale mal, será culpa mía».","«No sé lo suficiente para decidir»."],"habilidades":["Toma de decisiones.","Asertividad."],"complementa":["responsabilidad","autenticidad","libertad-de-pensamiento"],"errores":["Confundir autonomía con aislamiento o con no pedir nunca ayuda.","Usarla para ignorar a quienes te afectan."],"indicadores":["Has tomado decisiones propias.","Has dicho que no cuando no encajaba.","Has resuelto algo sin depender de otros."],"refs":[["Teoría de la autodeterminación (Deci y Ryan, 2000)","c"],["Epicteto, libertad interior","f"],["Schwartz, autodirección","c"]]},"aprendizaje":{"cat":"sabiduria","obj":"Ampliar de forma continua tus conocimientos y tu comprensión del mundo.","porque":"Aprender te mantiene adaptable y curioso. Ver las capacidades como algo que crece con práctica favorece el esfuerzo y la resiliencia.","cambia":"Los errores se vuelven información, te aburres menos y te adaptas mejor a los cambios.","practicas":["Dedica 20 minutos a aprender algo que te interese.","Haz una pregunta en lugar de fingir que entiendes.","Explica a alguien lo que aprendiste hoy.","Analiza un error: qué pasó, qué aprendes, qué harás distinto.","Pide feedback sobre algo que hiciste.","Por la noche, anota una cosa nueva que sabes."],"reflexion":"¿Qué quiero aprender este año y qué me lo está impidiendo?","desafio":"Aprende una habilidad nueva y concreta en 7 días (por ejemplo, una receta, una función de Excel o 50 palabras de otro idioma).","situacion":"Te asignan una tarea que no sabes hacer.","obstaculos":["Miedo a parecer ignorante.","Falta de tiempo.","Creer que ya es tarde para aprender."],"creencias":["«No se me da bien, nunca aprenderé».","«A mi edad ya no se aprende»."],"habilidades":["Práctica deliberada.","Gestión de la frustración."],"complementa":["humildad","perseverancia","creatividad"],"errores":["Acumular cursos sin aplicar nada.","Aprender para aparentar, no para comprender."],"indicadores":["Has dedicado tiempo a aprender.","Has aplicado algo aprendido.","Has pedido feedback."],"refs":[["Mentalidad de crecimiento (Dweck, 2006)","c"],["Práctica deliberada (Ericsson, 1993)","c"],["Sócrates, autoconocimiento","f"]]},"creatividad":{"cat":"sabiduria","obj":"Buscar formas nuevas y útiles de hacer, pensar o expresar.","porque":"La creatividad permite resolver problemas, adaptarse y expresar lo que eres. No es solo cosa de artistas.","cambia":"Ves más opciones donde antes veías un callejón sin salida y disfrutas más de lo que haces.","practicas":["Escribe 10 ideas para un problema, sin juzgarlas.","Haz una tarea rutinaria de forma distinta.","Dedica 15 minutos a crear algo (escribir, dibujar, cocinar, tocar).","Combina dos ideas que no tengan relación.","Comparte una idea incompleta y pide aportaciones.","Por la noche, anota una idea nueva del día."],"reflexion":"¿Dónde me estoy limitando a hacer las cosas como siempre se han hecho?","desafio":"Crea algo pequeño cada día durante 7 días y enséñalo a alguien al final.","situacion":"Un problema en el trabajo o en casa no se resuelve con la solución de siempre.","obstaculos":["Miedo al juicio.","Perfeccionismo.","Rutina y falta de estímulos."],"creencias":["«Yo no soy creativo».","«Si no es original del todo, no vale»."],"habilidades":["Pensamiento divergente.","Tolerancia al error."],"complementa":["aprendizaje","autenticidad","aventura"],"errores":["Confundir creatividad con ocurrencias sin utilidad.","Esperar la inspiración para empezar."],"indicadores":["Has generado varias ideas.","Has probado una forma nueva de hacer algo.","Has terminado algo creado por ti."],"refs":[["VIA, creatividad (Peterson y Seligman, 2004)","c"],["Csikszentmihalyi, Creatividad (1996)","c"],["Nietzsche, crear valores propios","f"]]},"autenticidad":{"cat":"identidad","obj":"Vivir y mostrarte de acuerdo con lo que eres, sin fingir para agradar o encajar.","porque":"Fingir agota y aleja. Ser auténtico permite relaciones reales y decisiones alineadas contigo.","cambia":"Te sientes más ligero y las personas que te rodean te quieren por quien eres.","practicas":["Di lo que prefieres cuando te pregunten, en lugar de «me da igual».","Detecta un momento en que actúas para agradar y cámbialo.","Comparte una opinión o gusto que sueles callar.","Viste, habla o actúa hoy de una forma que te represente.","Reconoce una emoción en voz alta cuando sea oportuno.","Por la noche, anota un momento en el que fuiste tú."],"reflexion":"¿En qué ambiente me pongo una máscara y qué temo que pase si me la quito?","desafio":"Durante 7 días, un acto diario de autenticidad: decir una preferencia, un límite o una emoción.","situacion":"Tu grupo hace bromas que no te gustan y todos se ríen.","obstaculos":["Miedo al rechazo.","Necesidad de aprobación.","No saber bien quién eres."],"creencias":["«Si me muestro como soy, no gustaré».","«Ser auténtico es decir todo lo que pienso»."],"habilidades":["Autoconocimiento.","Asertividad."],"complementa":["valentia","honestidad","autonomia"],"errores":["Usar «soy así» para no cambiar nada.","Confundir autenticidad con impulsividad."],"indicadores":["Has expresado preferencias reales.","Has puesto un límite.","Has dejado de fingir en alguna situación."],"refs":[["Rogers, El proceso de convertirse en persona (1961)","c"],["Nietzsche, «llega a ser el que eres»","f"],["Brown, Los dones de la imperfección (2010)","o"]]},"perseverancia":{"cat":"superacion","obj":"Sostener el esfuerzo hacia lo que te propones a pesar de los obstáculos y el cansancio.","porque":"Casi todo lo que merece la pena tarda más de lo que esperamos. La perseverancia convierte intentos en resultados.","cambia":"Terminas lo que empiezas y confías más en tu capacidad para lograr objetivos a largo plazo.","practicas":["Avanza hoy en un objetivo a largo plazo, aunque sean 10 minutos.","Cuando quieras abandonar, haz cinco minutos más.","Divide una tarea grande en un primer paso pequeño y hazlo.","Registra tu progreso en algo que te importa.","Ante un fallo, anota qué ajustar y vuelve a intentarlo.","Por la noche, anota qué hiciste aunque no te apeteciera."],"reflexion":"¿Qué abandoné recientemente y fue por decisión o por cansancio?","desafio":"No rompas la cadena: 7 días seguidos avanzando en un mismo objetivo.","situacion":"Llevas semanas con un proyecto personal y no ves resultados.","obstaculos":["Esperar resultados rápidos.","Objetivos demasiado grandes.","Desmotivación tras un fallo."],"creencias":["«Si cuesta tanto, es que no es para mí».","«Hay que estar motivado para empezar»."],"habilidades":["Planificación por pasos.","Gestión de la frustración."],"complementa":["excelencia","responsabilidad","orden"],"errores":["Insistir en un camino que claramente no funciona.","Confundir perseverancia con no descansar nunca."],"indicadores":["Has avanzado en un objetivo varios días seguidos.","Has retomado algo tras un fallo.","Has terminado algo que empezaste."],"refs":[["Grit (Duckworth, 2016)","c"],["Séneca, Cartas a Lucilio","f"],["Formación de hábitos (Lally et al., 2010)","c"]]},"excelencia":{"cat":"superacion","obj":"Hacer las cosas bien, con calidad y competencia, buscando mejorar de forma continua.","porque":"Buscar la excelencia da orgullo por el trabajo bien hecho y hace que los demás confíen en tu competencia.","cambia":"Tu trabajo gana calidad, aprendes más rápido y disfrutas del oficio.","practicas":["Elige una tarea de hoy y hazla con atención total.","Revisa tu trabajo una vez más antes de entregarlo.","Pide a alguien experto que te diga qué mejorar.","Mejora un 1 % un proceso que repites a menudo.","Termina una tarea pendiente en vez de dejarla «casi».","Por la noche, anota algo que hiciste mejor que ayer."],"reflexion":"¿En qué ámbito me conformo con «suficiente» cuando podría hacerlo excelente?","desafio":"Esta semana elige una tarea y llévala al máximo nivel que puedas, cuidando cada detalle.","situacion":"Tienes que entregar algo y está «aceptable», pero sabes que puede quedar mejor.","obstaculos":["Prisa.","Perfeccionismo que paraliza.","Falta de feedback."],"creencias":["«Si no es perfecto, no vale».","«Total, nadie lo va a notar»."],"habilidades":["Atención al detalle.","Mejora continua."],"complementa":["perseverancia","aprendizaje","orden"],"errores":["Confundir excelencia con perfeccionismo.","Medir tu valor personal por tus resultados."],"indicadores":["Has revisado tu trabajo antes de entregarlo.","Has pedido feedback de calidad.","Has mejorado algo concreto."],"refs":[["Aristóteles, areté («somos lo que hacemos repetidamente», según la paráfrasis de Durant)","f"],["Práctica deliberada (Ericsson, 1993)","c"],["Kaizen, mejora continua","o"]]},"influencia":{"cat":"liderazgo","obj":"Tener un impacto positivo sobre personas y situaciones, dirigiendo y decidiendo cuando hace falta.","porque":"Saber influir te permite movilizar a otros hacia objetivos que importan. Usada con ética, es la base del liderazgo.","cambia":"Das dirección en lugar de esperar a que otros decidan, y tus ideas llegan más lejos.","practicas":["Propón una solución concreta en una reunión o conversación.","Explica el porqué de una petición, no solo el qué.","Escucha qué le importa a alguien antes de intentar convencerle.","Da ejemplo con una conducta que pides a otros.","Ayuda a alguien a tomar una decisión sin decidir por él.","Por la noche, anota en qué influiste hoy y para qué."],"reflexion":"¿Para qué quiero influir: para mi imagen o para el bien común?","desafio":"Lidera esta semana una pequeña iniciativa en tu casa, trabajo o comunidad.","situacion":"Tu equipo está bloqueado y nadie toma la iniciativa.","obstaculos":["Miedo a destacar.","Confundir influir con imponer.","Falta de habilidades de comunicación."],"creencias":["«Liderar es mandar».","«No tengo autoridad para opinar»."],"habilidades":["Comunicación persuasiva y ética.","Escucha."],"complementa":["responsabilidad","humildad","justicia"],"errores":["Manipular en lugar de persuadir.","Buscar poder por el poder."],"indicadores":["Has propuesto soluciones.","Has dado ejemplo.","Has movilizado a otros hacia un objetivo común."],"refs":[["Schwartz, poder-dominio","c"],["Liderazgo de servicio (Greenleaf, 1970)","o"],["Robbins, estándares personales","o"]]},"prosperidad":{"cat":"liderazgo","obj":"Generar, administrar y hacer crecer recursos materiales con criterio y responsabilidad.","porque":"Los recursos dan seguridad, libertad de elección y capacidad de ayudar a otros. Gestionarlos bien reduce el estrés.","cambia":"Tomas decisiones económicas más conscientes y vives con menos angustia por el dinero.","practicas":["Anota todos tus gastos de hoy.","Revisa una suscripción o gasto recurrente y decide si lo necesitas.","Aparta una cantidad para ahorro, aunque sea pequeña.","Dedica 20 minutos a aprender algo de finanzas personales.","Valora tu trabajo y cobra lo que vale.","Por la noche, revisa si tus gastos de hoy fueron coherentes con tus prioridades."],"reflexion":"¿Qué relación tengo con el dinero y qué creencias heredé sobre él?","desafio":"Una semana registrando cada gasto y eligiendo un recorte que no te quite bienestar.","situacion":"Te ofrecen una compra impulsiva con «descuento» que no habías planificado.","obstaculos":["Impulsividad.","Creencias negativas sobre el dinero.","Desconocimiento financiero."],"creencias":["«El dinero es sucio».","«Nunca tendré suficiente»."],"habilidades":["Presupuesto.","Negociación."],"complementa":["moderacion","responsabilidad","generosidad"],"errores":["Medir el valor de las personas por su dinero.","Sacrificar salud o relaciones por acumular."],"indicadores":["Has registrado tus gastos.","Has ahorrado algo.","Has tomado una decisión económica meditada."],"refs":[["Schwartz, poder-recursos","c"],["Ingresos y bienestar (Killingsworth, 2021; Kahneman y Deaton, 2010)","c"],["Aristóteles, liberalidad y crematística","f"]]},"reconocimiento":{"cat":"liderazgo","obj":"Cuidar tu imagen y tu reputación de forma sana, obteniendo aprecio por lo que aportas.","porque":"Una buena reputación abre puertas y genera confianza. Querer reconocimiento es humano; el reto es buscarlo por aportar, no por aparentar.","cambia":"Muestras tu trabajo sin falsa modestia y sin depender del aplauso para sentirte valioso.","practicas":["Comparte un logro tuyo de forma sencilla, sin exagerar.","Reconoce públicamente el trabajo de otra persona.","Cumple un compromiso visible que refuerce tu palabra.","Detecta una acción que haces solo para que te vean y pregúntate si la harías igual sin público.","Pide una referencia o testimonio por un trabajo bien hecho.","Por la noche, anota qué aportaste hoy, te lo reconocieran o no."],"reflexion":"¿Cuánto depende mi autoestima de lo que otros piensan de mí?","desafio":"Durante 7 días, haz algo valioso cada día sin contárselo a nadie.","situacion":"Otra persona presenta como suyo un trabajo en el que tú participaste mucho.","obstaculos":["Dependencia de la aprobación.","Falsa modestia.","Comparación en redes sociales."],"creencias":["«Si no me reconocen, no valgo».","«Hablar de mis logros es de creídos»."],"habilidades":["Comunicar logros con naturalidad.","Autoestima estable."],"complementa":["humildad","excelencia","integridad"],"errores":["Vivir para la imagen.","Rechazar todo reconocimiento por miedo a parecer vanidoso."],"indicadores":["Has mostrado tu trabajo con naturalidad.","Has reconocido a otros.","Has actuado igual con y sin público."],"refs":[["Schwartz, imagen pública (face)","c"],["Maslow, necesidad de estima","c"],["Epicteto, no depender de la opinión ajena","f"]]},"seguridad":{"cat":"identidad","obj":"Procurar estabilidad y protección para ti y los tuyos frente a riesgos evitables.","porque":"Sentirse seguro es una necesidad básica: sin una base estable, es difícil crecer, crear o ayudar.","cambia":"Vives con menos ansiedad porque has previsto lo importante, y puedes arriesgarte con cabeza en lo demás.","practicas":["Revisa un riesgo de tu casa o tu salud y actúa (detector, chequeo, cerradura).","Aparta dinero para un fondo de emergencia.","Haz una copia de seguridad de tus documentos importantes.","Ten un plan B para un compromiso clave.","Cuida tu descanso y tus rutinas básicas.","Por la noche, anota qué hiciste hoy por tu estabilidad."],"reflexion":"¿Qué riesgo importante estoy ignorando y qué paso pequeño reduciría mi preocupación?","desafio":"Esta semana resuelve un tema de seguridad que llevas tiempo posponiendo (seguro, revisión, documento).","situacion":"Te ofrecen un cambio de trabajo atractivo pero inestable.","obstaculos":["Ansiedad que lleva a evitar.","Exceso de control.","Falta de previsión."],"creencias":["«Nunca estaré seguro del todo, así que da igual».","«Si me arriesgo, todo saldrá mal»."],"habilidades":["Planificación de riesgos.","Tolerancia a la incertidumbre."],"complementa":["prudencia","orden","autocuidado"],"errores":["Confundir seguridad con evitar todo riesgo.","Controlar a otros para sentirse seguro."],"indicadores":["Has resuelto un riesgo pendiente.","Has ahorrado para imprevistos.","Has cuidado tus rutinas básicas."],"refs":[["Maslow, necesidades de seguridad","c"],["Schwartz, seguridad personal y social","c"],["Séneca, premeditatio malorum","f"]]},"prudencia":{"cat":"sabiduria","obj":"Pensar antes de actuar, sopesando consecuencias y evitando riesgos innecesarios.","porque":"La prudencia es la sabiduría práctica: elegir bien en cada situación concreta. Aristóteles la consideraba la virtud que guía a las demás.","cambia":"Te arrepientes menos, decides con más calma y reaccionas menos en caliente.","practicas":["Antes de responder un mensaje que te enfada, espera 10 minutos.","Ante una decisión, escribe pros, contras y consecuencias a un año.","Pide la opinión de alguien sensato antes de un paso importante.","Lee la letra pequeña antes de firmar o aceptar algo.","Pregúntate «¿qué podría salir mal?» y prepara una respuesta.","Por la noche, anota una decisión que tomaste con calma."],"reflexion":"¿Qué decisión reciente tomé en caliente y qué habría hecho con más calma?","desafio":"Durante 7 días, aplica la regla de las 24 horas a cualquier compra o decisión no urgente.","situacion":"Recibes un correo que te indigna y quieres contestar de inmediato.","obstaculos":["Impulsividad.","Prisa.","Exceso de confianza."],"creencias":["«Si lo pienso mucho, perderé la oportunidad».","«Ser prudente es ser cobarde»."],"habilidades":["Pausa antes de reaccionar.","Análisis de consecuencias."],"complementa":["moderacion","justicia","seguridad"],"errores":["Confundir prudencia con indecisión o miedo.","Analizar tanto que no se actúa nunca."],"indicadores":["Has esperado antes de reaccionar.","Has valorado consecuencias.","Has pedido consejo antes de decidir."],"refs":[["Aristóteles, phronesis","f"],["Kahneman, Pensar rápido, pensar despacio (2011)","c"],["Séneca, Sobre la ira","f"]]},"moderacion":{"cat":"superacion","obj":"Mantener el equilibrio en deseos, consumos y reacciones, sin dejarte llevar por los excesos.","porque":"La templanza protege la salud, el dinero y las relaciones. Te deja elegir en lugar de reaccionar a cada impulso.","cambia":"Disfrutas más de las cosas porque no las consumes en exceso, y tienes más control sobre tus hábitos.","practicas":["Elige de antemano cuánto vas a consumir (pantallas, comida, alcohol) y cúmplelo.","Detén una reacción de enfado contando hasta diez.","Haz una pausa antes de una compra no planificada.","Termina una comida antes de sentirte lleno.","Pasa una hora sin móvil.","Por la noche, anota un impulso que supiste gestionar."],"reflexion":"¿En qué área de mi vida (pantallas, comida, trabajo, gasto) se me va la mano y qué busco ahí?","desafio":"Una semana con un límite claro en el hábito que más se te desborda.","situacion":"Después de un día duro te apetece pedir comida, ver series hasta tarde y no parar de mirar el móvil.","obstaculos":["Estrés y cansancio.","Entornos diseñados para el exceso.","Usar el consumo para gestionar emociones."],"creencias":["«Me lo merezco» como permiso para todo.","«Moderarse es aburrido»."],"habilidades":["Autocontrol.","Diseño del entorno."],"complementa":["prudencia","autocuidado","disfrute"],"errores":["Confundir moderación con prohibición total.","Rigidez que termina en atracones."],"indicadores":["Has respetado tus propios límites.","Has gestionado un impulso.","Has reaccionado con calma ante algo que te enfadó."],"refs":[["Aristóteles, templanza (sophrosyne)","f"],["Séneca, Cartas a Lucilio","f"],["Autocontrol y resultados vitales (Moffitt et al., 2011)","c"]]},"autocuidado":{"cat":"identidad","obj":"Atender tu salud física y mental como base para vivir todo lo demás.","porque":"Sin energía, sueño ni salud, el resto de valores se resienten. Cuidarte no es egoísmo: es lo que te permite cuidar a otros.","cambia":"Tienes más energía, gestionas mejor el estrés y estás más disponible para lo que te importa.","practicas":["Muévete al menos 20 minutos.","Acuéstate a una hora que te permita dormir siete u ocho horas.","Come al menos una comida tranquila y sin pantallas.","Haz una pausa de cinco minutos para respirar.","Di que no a algo que te sobrecarga.","Por la noche, anota cómo te cuidaste hoy."],"reflexion":"¿Qué señales me da mi cuerpo o mi mente de que me estoy descuidando?","desafio":"Durante 7 días, cumple tres básicos: sueño suficiente, movimiento diario y una pausa sin pantallas.","situacion":"Una semana de mucho trabajo en la que dejas de dormir y hacer ejercicio.","obstaculos":["Sentir que cuidarse es egoísta.","Falta de tiempo percibida.","Poner siempre a los demás primero."],"creencias":["«Descansar es perder el tiempo».","«Primero los demás, yo después»."],"habilidades":["Escuchar las señales del cuerpo.","Poner límites."],"complementa":["moderacion","seguridad","perdon"],"errores":["Confundir autocuidado con darse caprichos.","Usarlo como excusa para evitar responsabilidades."],"indicadores":["Has dormido lo suficiente.","Te has movido a diario.","Has hecho pausas reales."],"refs":[["ACT, valores y acción comprometida (Hayes et al.)","c"],["Autocompasión (Neff, 2003)","c"],["Thich Nhat Hanh, cuidar el propio cuerpo","e"]]},"orden":{"cat":"superacion","obj":"Organizar tu entorno, tu tiempo y tus tareas de forma clara y previsible.","porque":"El orden reduce la carga mental, ahorra tiempo y facilita cumplir compromisos.","cambia":"Encuentras lo que buscas, olvidas menos cosas y sientes más calma.","practicas":["Planifica por la noche las tres prioridades de mañana.","Ordena un espacio pequeño durante 10 minutos.","Termina una tarea antes de empezar otra innecesariamente.","Respeta el horario que te has comprometido a cumplir.","Vacía tu bandeja de entrada o lista de pendientes.","Por la noche, revisa si tu día siguió el plan."],"reflexion":"¿Qué desorden (físico, digital o de agenda) me está quitando más energía?","desafio":"Durante 7 días, planifica cada noche el día siguiente y revisa al acabar cuánto cumpliste.","situacion":"Tienes muchas tareas a la vez y no sabes por cuál empezar.","obstaculos":["Sobrecarga de tareas.","Procrastinación.","Rigidez cuando algo cambia."],"creencias":["«Soy desordenado por naturaleza».","«Ordenar es perder el tiempo»."],"habilidades":["Priorización.","Planificación."],"complementa":["perseverancia","responsabilidad","excelencia"],"errores":["Obsesionarse con el orden y no tolerar imprevistos.","Ordenar para evitar lo importante."],"indicadores":["Has planificado tus días.","Has terminado tareas antes de empezar otras.","Tu entorno está más ordenado."],"refs":[["Intenciones de implementación (Gollwitzer, 1999)","c"],["Schwartz, seguridad y orden","c"],["Confucio, armonía y orden","f"]]},"tradicion":{"cat":"conciencia","obj":"Respetar y mantener vivas las costumbres e ideas de tu cultura, familia o religión que consideras valiosas.","porque":"Las tradiciones dan raíces, identidad y continuidad entre generaciones.","cambia":"Te sientes parte de una historia más larga y transmites lo que valoras a quienes vienen detrás.","practicas":["Pregunta a un mayor por una costumbre familiar y su sentido.","Participa con atención en un ritual o celebración.","Cocina una receta familiar.","Cuenta a alguien más joven una historia de tus raíces.","Reflexiona sobre una tradición que quieras mantener y otra que quieras revisar.","Por la noche, anota qué te conectó hoy con tus raíces."],"reflexion":"¿Qué tradiciones mantengo por convicción y cuáles por costumbre u obligación?","desafio":"Esta semana recupera una tradición familiar o cultural que se esté perdiendo.","situacion":"Tu familia quiere celebrar una fiesta tradicional y a ti te da pereza.","obstaculos":["Ritmo de vida acelerado.","Distancia con la familia.","Rechazo a lo impuesto."],"creencias":["«Lo tradicional es anticuado».","«Si cambio una tradición, traiciono a los míos»."],"habilidades":["Transmisión de historias.","Pensamiento crítico respetuoso."],"complementa":["familia","respeto","espiritualidad"],"errores":["Mantener tradiciones que dañan a alguien.","Imponer las propias tradiciones a otros."],"indicadores":["Has participado en un ritual con sentido.","Has transmitido una historia o costumbre.","Has revisado una tradición con criterio."],"refs":[["Schwartz, tradición","c"],["Confucio, li (ritos)","f"],["Haidt, fundamentos morales","c"]]},"cumplimiento-de-normas":{"cat":"social","obj":"Respetar las leyes, reglas y obligaciones que regulan la convivencia.","porque":"Las normas compartidas permiten la confianza entre desconocidos y protegen a los más vulnerables.","cambia":"Eres alguien fiable en cualquier organización y contribuyes a una convivencia más justa.","practicas":["Cumple una norma que sueles saltarte (velocidad, ruido, colas).","Paga o declara algo correctamente aunque nadie lo compruebe.","Lee las normas de un sitio antes de usarlo.","Si una norma te parece injusta, cuestiónala por la vía adecuada.","Cumple un plazo administrativo pendiente.","Por la noche, anota una norma que cumpliste aunque te costara."],"reflexion":"¿Qué norma me salto con facilidad y qué pasaría si todo el mundo hiciera lo mismo?","desafio":"Una semana sin pequeñas infracciones (aparcar mal, saltarse colas, conducir con el móvil).","situacion":"Llegas tarde y podrías aparcar en un sitio prohibido «solo cinco minutos».","obstaculos":["Prisa.","Sensación de impunidad.","Normas que parecen absurdas."],"creencias":["«Las normas están para saltárselas».","«Si no me pillan, no pasa nada»."],"habilidades":["Autocontrol.","Cuestionar normas por vías legítimas."],"complementa":["responsabilidad","consideracion","justicia"],"errores":["Obediencia ciega a normas injustas.","Juzgar con dureza a quien se salta una norma menor."],"indicadores":["Has cumplido normas que solías saltarte.","Has cumplido plazos.","Has cuestionado una norma por la vía adecuada."],"refs":[["Schwartz, conformidad con las normas","c"],["Sócrates, Critón (respeto a las leyes)","f"],["Kant, deber","f"]]},"consideracion":{"cat":"relacional","obj":"Evitar molestar o dañar a otros con tu conducta, teniendo en cuenta cómo les afecta.","porque":"La consideración hace la convivencia diaria más fácil y amable, en casa, en el trabajo y en la calle.","cambia":"Los demás se sienten tenidos en cuenta y los pequeños conflictos se reducen.","practicas":["Avisa si vas a llegar tarde.","Baja el volumen (móvil, música, voz) en espacios compartidos.","Pregunta antes de tomar una decisión que afecta a otros.","Deja un espacio común mejor de como lo encontraste.","Ten en cuenta el estado de ánimo del otro antes de pedirle algo.","Por la noche, anota un gesto de consideración que tuviste."],"reflexion":"¿A quién afecta mi conducta diaria sin que yo me dé cuenta?","desafio":"Durante 7 días, antes de cada decisión compartida, pregunta «¿cómo te afecta esto?».","situacion":"Compartes casa u oficina y tienes una llamada larga.","obstaculos":["Ir con prisa.","Centrarse solo en uno mismo.","No conocer las necesidades de los demás."],"creencias":["«Si no me dicen nada, es que no les molesta».","«Cada uno que se preocupe de lo suyo»."],"habilidades":["Empatía.","Observación."],"complementa":["respeto","cercania-afectiva","cumplimiento-de-normas"],"errores":["Anularse por no molestar.","Ser considerado solo con quien interesa."],"indicadores":["Has avisado de retrasos.","Has preguntado antes de decidir por otros.","Has cuidado espacios comunes."],"refs":[["Schwartz, conformidad interpersonal","c"],["Confucio, regla de oro","f"],["Kant, tratar a los demás como fines","f"]]},"familia":{"cat":"relacional","obj":"Dar prioridad a los vínculos familiares y al bienestar de tu familia, tal como tú la defines.","porque":"La familia es, para muchas personas, la principal fuente de apoyo, identidad y sentido.","cambia":"Tus relaciones familiares ganan calidad y presencia, más allá de las obligaciones.","practicas":["Comparte una comida o un rato sin pantallas con tu familia.","Llama a un familiar con el que hablas poco.","Pregunta a alguien de tu familia cómo está y escucha.","Ayuda en una tarea de casa sin que te lo pidan.","Expresa a un familiar algo que agradeces de él o ella.","Por la noche, anota un momento familiar valioso del día."],"reflexion":"¿Cómo quiero que me recuerde mi familia y qué hago hoy para que sea así?","desafio":"Esta semana organiza un momento especial con tu familia (comida, paseo, juego).","situacion":"El trabajo te pide quedarte hasta tarde el día del cumpleaños de un familiar.","obstaculos":["Conflictos pasados.","Falta de tiempo.","Distancia física."],"creencias":["«La familia siempre estará ahí, no hace falta cuidarla».","«Mi familia es como es, no puedo hacer nada»."],"habilidades":["Comunicación afectiva.","Gestión de conflictos familiares."],"complementa":["cercania-afectiva","lealtad","tradicion"],"errores":["Sacrificarlo todo por la familia hasta anularse.","Tolerar relaciones familiares dañinas por obligación."],"indicadores":["Has pasado tiempo de calidad en familia.","Has contactado con familiares.","Has ayudado en casa."],"refs":[["Confucio, piedad filial","f"],["Estudio de Harvard sobre el desarrollo adulto","c"],["Teoría del apego (Bowlby)","c"]]},"disfrute":{"cat":"emocional","obj":"Valorar el placer, la diversión y el juego como parte legítima de una buena vida.","porque":"Disfrutar recarga energía y da color a la vida. Saborear los buenos momentos aumenta las emociones positivas.","cambia":"Vives con más ligereza, te recuperas mejor del estrés y aprecias lo que tienes.","practicas":["Haz algo solo porque te gusta, sin culpa.","Saborea con atención un momento agradable (comida, música, sol).","Ríete con alguien.","Planifica algo que te ilusione.","Juega a algo, aunque sea cinco minutos.","Por la noche, anota el mejor momento del día."],"reflexion":"¿Cuándo fue la última vez que disfruté sin culpa y sin mirar el reloj?","desafio":"Durante 7 días, reserva cada día 20 minutos solo para disfrutar.","situacion":"Tienes una tarde libre y sientes que deberías aprovecharla para trabajar.","obstaculos":["Culpa por descansar.","Productividad constante.","Placeres automáticos que no se disfrutan."],"creencias":["«Primero el deber, luego (nunca) el placer».","«Disfrutar es de irresponsables»."],"habilidades":["Saborear (savoring).","Atención plena."],"complementa":["moderacion","gratitud","apreciacion-de-la-belleza"],"errores":["Confundir disfrute con exceso.","Buscar placer para evitar emociones difíciles."],"indicadores":["Has dedicado tiempo al disfrute.","Has saboreado momentos.","Has disfrutado sin culpa."],"refs":[["Epicuro, Carta a Meneceo","f"],["Saborear (Bryant y Veroff, 2007)","c"],["Schwartz, hedonismo","c"]]},"aventura":{"cat":"superacion","obj":"Buscar novedad, emoción y retos que te saquen de la rutina y te hagan crecer.","porque":"La novedad estimula el aprendizaje y la vitalidad. Salir de la zona de confort amplía lo que crees posible.","cambia":"Te sientes más vivo, te adaptas mejor a los cambios y descubres capacidades nuevas.","practicas":["Prueba algo que nunca hayas hecho (comida, ruta, actividad).","Haz un camino distinto al de siempre.","Habla con alguien a quien no conoces.","Apúntate a un reto con fecha.","Di que sí a una propuesta que normalmente rechazarías.","Por la noche, anota qué hiciste hoy por primera vez."],"reflexion":"¿Qué aventura llevo años posponiendo y qué primer paso podría dar este mes?","desafio":"Una «primera vez» cada día durante 7 días.","situacion":"Te proponen un viaje o actividad que te da algo de vértigo.","obstaculos":["Miedo a lo desconocido.","Rutina cómoda.","Responsabilidades."],"creencias":["«La aventura es para gente joven o sin cargas».","«Si salgo de mi zona de confort, lo pasaré mal»."],"habilidades":["Tolerancia a la incertidumbre.","Planificar riesgos."],"complementa":["valentia","creatividad","prudencia"],"errores":["Buscar emociones fuertes sin medir riesgos.","Huir de los problemas con novedades constantes."],"indicadores":["Has probado cosas nuevas.","Has salido de tu rutina.","Has aceptado un reto."],"refs":[["Schwartz, estimulación","c"],["VIA, vitalidad y entusiasmo","c"],["Lakhiani, El código de las mentes extraordinarias","o"]]},"apreciacion-de-la-belleza":{"cat":"emocional","obj":"Detenerte a percibir y valorar la belleza y la excelencia en la naturaleza, el arte y las personas.","porque":"La capacidad de asombro amplía la mirada, reduce el estrés y aumenta la sensación de conexión.","cambia":"Tu día está lleno de pequeños momentos de asombro que antes pasaban desapercibidos.","practicas":["Detente un minuto a observar algo bello (cielo, árbol, luz).","Escucha una pieza de música con atención plena.","Visita un lugar bonito o una exposición.","Admira en voz alta una habilidad de alguien.","Fotografía o dibuja algo que te parezca bello.","Por la noche, anota algo bello que viste hoy."],"reflexion":"¿Qué belleza tengo cerca cada día y no estoy mirando?","desafio":"Durante 7 días, un «paseo de asombro» de 15 minutos fijándote en lo que te sorprenda.","situacion":"Vas con prisa por un parque o una calle bonita.","obstaculos":["Prisa.","Pantallas.","Costumbre de no mirar."],"creencias":["«Eso es perder el tiempo».","«La belleza es solo para artistas o entendidos»."],"habilidades":["Atención plena.","Contemplación."],"complementa":["gratitud","disfrute","espiritualidad"],"errores":["Elitismo estético.","Contemplar para evitar actuar."],"indicadores":["Has dedicado tiempo a contemplar.","Has expresado admiración.","Has visitado lugares o expresiones artísticas."],"refs":[["VIA, apreciación de la belleza","c"],["Paseos de asombro (Sturm et al., 2022)","c"],["Platón, la belleza como camino al bien","f"]]},"espiritualidad":{"cat":"conciencia","obj":"Buscar sentido, propósito y conexión con algo que trasciende a ti mismo, sea religioso o no.","porque":"Tener un marco de sentido ayuda a afrontar la adversidad y orienta las decisiones importantes.","cambia":"Vives con más presencia, das sentido a lo que te ocurre y te sientes conectado con algo mayor.","practicas":["Dedica 10 minutos a meditar, orar o estar en silencio.","Practica la atención plena en una actividad cotidiana.","Lee un texto que te inspire y reflexiona sobre él.","Pregúntate para qué haces lo que haces hoy.","Conecta con la naturaleza de forma consciente.","Por la noche, anota un momento de presencia o de sentido."],"reflexion":"¿Qué da sentido a mi vida cuando las cosas van mal?","desafio":"Siete días seguidos de práctica de silencio o meditación de al menos 10 minutos.","situacion":"Una pérdida o un fracaso que te hace cuestionarte todo.","obstaculos":["Ruido y prisa.","Rechazo a lo religioso.","Buscar respuestas rápidas."],"creencias":["«La espiritualidad es solo religión».","«No tengo tiempo para eso»."],"habilidades":["Meditación.","Reflexión sobre el sentido."],"complementa":["humildad","gratitud","apreciacion-de-la-belleza"],"errores":["Usar la espiritualidad para evitar problemas reales (bypass espiritual).","Imponer las propias creencias."],"indicadores":["Has practicado silencio o meditación.","Has reflexionado sobre el sentido.","Has vivido momentos de presencia."],"refs":[["Frankl, El hombre en busca de sentido","f"],["Tolle, El poder del ahora","e"],["Mindfulness y bienestar (Khoury et al., 2015)","c"]]}};
var VD_REF_T = {f:["Filosofía","is-f"], c:["Investigación","is-c"], e:["Espiritual","is-e"], o:["Divulgación","is-o"]};
var VD_ESCALA = [
  {a:1, b:2, t:"No lo reconoces o prácticamente no lo practicas."},
  {a:3, b:4, t:"Lo comprendes, pero lo aplicas de vez en cuando."},
  {a:5, b:6, t:"Lo practicas en determinadas circunstancias."},
  {a:7, b:8, t:"Lo incorporas habitualmente en tu comportamiento."},
  {a:9, b:10, t:"Lo demuestras de forma constante, incluso en situaciones difíciles."}
];
var VD_FASES = [
  {d0:1, d1:7, t:"Evaluación inicial", d:"Haz la evaluación, elige tus 3 valores prioritarios y puntúa tu nivel de partida."},
  {d0:8, d1:35, t:"Valor 1", d:"Cuatro semanas centradas en tu primer valor: prácticas diarias, un reto por semana y una reflexión el domingo.", v:0},
  {d0:36, d1:63, t:"Valor 2", d:"Cuatro semanas con tu segundo valor. Mantienes una práctica al día del primero.", v:1},
  {d0:64, d1:90, t:"Valor 3", d:"Cuatro semanas con tu tercer valor, sin soltar los anteriores. El día 90 haces la evaluación final.", v:2}
];
var VD_HITOS = [{k:"0", d:1, t:"Inicial"}, {k:"30", d:30, t:"Día 30"}, {k:"60", d:60, t:"Día 60"}, {k:"90", d:90, t:"Final"}];
var VD_B = [
  "¿En qué situaciones lo practico?",
  "¿En qué situaciones dejo de practicarlo?",
  "¿Qué pensamientos o emociones me impiden aplicarlo?",
  "¿Qué experiencias han condicionado mi relación con este valor?"
];
var VD_INICIO_CARDS = [
  {id:"descripcion", label:"Descripción", icon:"info", color:"#F2C7B8"},
  {id:"actividades", label:"Meditaciones", icon:"play", color:"#E9A895"},
  {id:"actividad", label:"Registro", icon:"compass", color:"#DB7891"},
  {id:"hoy", label:"Tareas diarias", icon:"edit", color:"#C95F7B"},
  {id:"fichas", label:"Mis valores", icon:"book", color:"#B34F6B"},
  {id:"resultados", label:"Resultados", icon:"trophy", color:"#86304A"}
];

/* ---- Datos ---- */
function vdMem(){
  var m = state.valoresDiario = state.valoresDiario || {};
  if(!Array.isArray(m.logs)) m.logs = [];
  if(!m.fichas || typeof m.fichas!=="object") m.fichas = {};
  if(!m.niveles || typeof m.niveles!=="object") m.niveles = {};
  if(!m.prog || typeof m.prog!=="object") m.prog = {start:null, vals:[], semanas:{}, evals:{}};
  m.prog.vals = m.prog.vals || []; m.prog.semanas = m.prog.semanas || {}; m.prog.evals = m.prog.evals || {};
  return m;
}
function vdPersist(){
  var m = vdMem(); m.updatedAt = nowISO();
  state.valoresDiarioLocalAt = Date.now();
  if(state.db) uDoc("config/valoresDiario").set(JSON.parse(JSON.stringify(m))).catch(function(x){ console.error("valoresDiario write failed", x); });
}
var vdPersistSoon = (function(){ var d = debounce(vdPersist, 450); return function(){ state.valoresDiarioLocalAt = Date.now(); d(); }; })();
function vdName(id){ return VAL_IDX[id] ? VAL_IDX[id].name : id; }
function vdCat(id){ return VD_CAT[(VD_FICHAS[id]||{}).cat] || VD_CATS[0]; }
function vdBand(v){ return VD_ESCALA.find(function(e){ return v>=e.a && v<=e.b; }); }
function vdCol(v){ return v>=9 ? "#2f7d4f" : v>=7 ? "#4f9a5f" : v>=5 ? "#c9a227" : v>=3 ? "#d9822b" : "#c0473a"; }
function vdDay(){ var s = vdMem().prog.start; if(!s) return 0; return Math.max(1, Math.min(90, fzDaysAgo(s)+1)); }
/* David (2026-11-22): sin programa de 90 días. Los datos de quien lo empezó se conservan, pero ya no se usan. */
function vdProgActive(){ return false; }
function vdFase(){ var d = vdDay(); if(!d) return null; for(var i=VD_FASES.length-1; i>=0; i--) if(d>=VD_FASES[i].d0) return VD_FASES[i]; return VD_FASES[0]; }
function vdWeek(){ var d = vdDay(); return d ? Math.min(13, Math.floor((d-1)/7)+1) : 0; }
function vdFocoVal(){
  var p = vdMem().prog, f = vdFase();
  if(vdProgActive() && f && f.v!==undefined) return p.vals[f.v] || p.vals[0];
  if(vdProgActive()) return p.vals[0];
  return null;
}
function vdHoyVal(){
  var m = vdMem();
  if(state.vdHoyPick && VD_FICHAS[state.vdHoyPick]) return state.vdHoyPick;
  return vdFocoVal() || (m.hoyVal && VD_FICHAS[m.hoyVal] ? m.hoyVal : null);
}
function vdSuggest(){
  /* Sugerencia de prioritarios: el plan anterior, después los del foco con más distancia entre importancia y vivencia */
  var e = valE(), out = [];
  (e.planValues||[]).forEach(function(id){ if(VD_FICHAS[id] && out.indexOf(id)<0) out.push(id); });
  var f = valFocus().filter(valEvalDone).slice().sort(function(a, b){ return (valBOf(b)||0) - (valBOf(a)||0); });
  f.forEach(function(id){ if(VD_FICHAS[id] && out.indexOf(id)<0) out.push(id); });
  return out.slice(0, 3);
}
function vdLogsOf(id){ return vdMem().logs.filter(function(l){ return l.val===id; }); }
function vdTodayLog(id){ var h = fzToday(); return vdMem().logs.find(function(l){ return l.date===h && l.val===id; }); }
function vdStreak(){
  var days = {}; vdMem().logs.forEach(function(l){ days[l.date] = 1; });
  var n = 0, d = fzToday(); if(!days[d]) d = toISO(new Date(Date.parse(d+"T00:00")-864e5));
  while(days[d]){ n++; d = toISO(new Date(Date.parse(d+"T00:00")-864e5)); }
  return n;
}
function vdAvg(arr){ return arr.length ? arr.reduce(function(t, x){ return t+x; }, 0)/arr.length : null; }
function vdStats(id){
  var L = vdLogsOf(id).slice().sort(function(a, b){ return a.date<b.date ? -1 : 1; });
  var sc = L.filter(function(l){ return l.score; }).map(function(l){ return l.score; });
  var hoy = fzToday(), last7 = L.filter(function(l){ return l.score && fzDaysAgo(l.date, hoy)<7; }).map(function(l){ return l.score; });
  var prac = 0, done = 0; L.forEach(function(l){ prac += (l.prac||[]).length; done += (l.done||[]).length; });
  var cnt = {}; L.forEach(function(l){ (l.done||[]).forEach(function(i){ cnt[i] = (cnt[i]||0)+1; }); });
  var top = Object.keys(cnt).sort(function(a, b){ return cnt[b]-cnt[a]; }).slice(0, 3).map(function(i){ return {i:+i, n:cnt[i]}; });
  var niv = (vdMem().niveles[id]||[]);
  return {logs:L, n:L.length, first:vdAvg(sc.slice(0, 7)), last:vdAvg(sc.slice(-7)), last7:vdAvg(last7), pct: prac ? Math.round(done*100/prac) : null, top:top, scores:sc, nivel: niv.length ? niv[niv.length-1] : null};
}
function vdValsConDatos(){
  var ids = []; vdMem().logs.forEach(function(l){ if(ids.indexOf(l.val)<0) ids.push(l.val); });
  Object.keys(vdMem().niveles).forEach(function(id){ if(ids.indexOf(id)<0 && vdMem().niveles[id].length) ids.push(id); });
  return ids;
}
function vdDiasCount(){ var d = {}; vdMem().logs.forEach(function(l){ d[l.date] = 1; }); return Object.keys(d).length; }

/* ---- Cabecera ---- */
function vdView(){
  var v = diarioModuleView();
  if(v!=="comunidad" && VD_TABS.every(function(t){ return t.id!==v; })) v = "inicio";
  return v;
}
function vdTabLabel(id){ var t = VD_TABS.find(function(x){ return x.id===id; }); return t ? t.label : ""; }
function vdHeadHTML(view){
  var inAn = VD_ANALISIS.indexOf(view)>=0;
  var where = view==="inicio" || view==="comunidad" ? '' : ' · '+(inAn ? 'Biblioteca › ' : '')+esc(vdTabLabel(view));
  function tab(t){ return '<button type="button" class="text-tab'+(view===t.id?' active':'')+'" data-diario-module-tab="'+t.id+'" role="tab" aria-selected="'+(view===t.id)+'">'+esc(t.label)+'</button>'; }
  var main = VD_TABS.filter(function(t){ return VD_ANALISIS.indexOf(t.id)<0 && VD_OCULTAS.indexOf(t.id)<0; }).map(tab).join('');
  var dd = '<div class="fz-dd'+(inAn?' is-active':'')+'">'+
      '<button type="button" class="text-tab fz-dd-btn'+(inAn?' active':'')+'" data-fz-dd aria-haspopup="true" aria-expanded="false">Biblioteca '+iconSVG('chevronDown',13)+'</button>'+
      '<div class="fz-dd-menu" role="menu">'+VD_ANALISIS.map(function(id){
        return '<button type="button" role="menuitem" class="fz-dd-item'+(view===id?' is-on':'')+'" data-diario-module-tab="'+id+'">'+esc(vdTabLabel(id))+'</button>';
      }).join('')+'</div>'+
    '</div>';
  return '<div class="card icp-greeting-card">'+
    '<div class="row between" style="align-items:flex-start;gap:14px;">'+
      '<div><h1 class="icp-greeting-title">Hola, '+esc(profileDisplayName())+'</h1>'+
        '<p class="sub fz-where" style="margin:6px 0 0;">Estás en <b>Valores</b>'+where+'</p></div>'+
      '<div class="row" style="gap:8px;align-items:center;flex:none;">'+
        '<button type="button" class="icp-head-cta-info icp-comunidad-btn" data-diario-module-tab="comunidad" aria-label="Comunidad" title="Comunidad">'+iconSVG('users',14)+'</button>'+
        '<span class="icp-streak-pill">'+iconSVG('flame',14)+'<span>'+tvDaysLabel(diarioStreakDays())+' de racha</span></span>'+
      '</div>'+
    '</div>'+
    '<div class="text-tabs val-tabs fz-tabs" style="padding:0;margin-top:18px;" role="tablist" aria-label="Valores">'+main+dd+'</div>'+
  '</div>';
}
function vdKpisHTML(){
  var m = vdMem(), hoy = fzToday(), last = m.logs.filter(function(l){ return l.score && fzDaysAgo(l.date, hoy)<7; }).map(function(l){ return l.score; });
  var a = vdAvg(last);
  return '<div class="val-kpis fz-kpis">'+
    '<div><b>'+vdStreak()+'</b><span>días seguidos</span></div>'+
    '<div><b>'+vdDiasCount()+'</b><span>días practicados</span></div>'+
    '<div><b>'+vdValsConDatos().length+'</b><span>valores practicados</span></div>'+
    '<div><b>'+(a ? fzNum(a) : '—')+'</b><span>nivel demostrado (7 días)</span></div>'+
  '</div>';
}

/* ---- Inicio ---- */
/* Inicio con las mismas tarjetas limpias que Creencias y Perdón (David, 2026-11-22). */
function vdInicioCardsHTML(){
  var IMG = "dev/Assets/Valores.jpg", ph = valPhase(), act = vdProgActive(), d = act ? vdDay() : 0;
  var hv = vdHoyVal(), hoyOk = !!(hv && vdTodayLog(hv)), st = vdStreak(), dias = vdDiasCount(), conDatos = vdValsConDatos().length;
  return dccNavCardsHTML([
    {id:"descripcion", title:"Descripción", cover:"Vive tus valores", img:IMG, pos:"30% 50%", bg:"#F2C7B8",
      meta:"Cómo funciona", pct:null, k:"Paso 1", t:"Entiende el sistema", s:"5 min de lectura", foot:"Empieza aquí si es tu primera vez"},
    {id:"actividades", title:"Meditaciones", cover:"Meditación", img:IMG, pos:"60% 40%", bg:"#E9A895",
      meta:"4 meditaciones guiadas", pct:null, k:"Paso 2", t:VALORES_MEDITACIONES[0].title, s:VALORES_MEDITACIONES.reduce(function(a,g){ return a+g.minutes; },0)+" min en total", foot:"Hazlas en orden: descubrir, comprender, integrar y contribuir"},
    {id:"actividad", title:"Registro", cover:"Lo que importa", img:IMG, pos:"50% 64%", bg:"#DB7891",
      meta:ph>=4 ? "Registro completo" : ("Parte "+ph+" de 4"), pct:Math.round((ph-1)*100/3), k:"Paso 3", t:ph>=4 ? "Revisa tu registro" : "Haz tu registro de valores", s:"Unos 40 min la primera vez", foot:"Qué te importa y cuánto lo vives"},
    {id:"hoy", title:"Tareas diarias", cover:"Hoy cuenta", img:IMG, pos:"40% 70%", bg:"#C95F7B",
      meta:st ? ("Racha de "+st+(st===1?" día":" días")) : "Sin racha todavía", pct:hoyOk?100:0, k:"Paso 4", t:hoyOk ? "Hoy ya practicaste" : (hv ? ("Practica "+vdName(hv)) : "Practica un valor hoy"), s:"2 min al día", foot:hoyOk ? "Vuelve mañana para seguir la racha" : "1 a 3 acciones y una nota del 1 al 10"},
    {id:"fichas", title:"Mis valores", cover:"40 valores", img:IMG, pos:"70% 45%", bg:"#B34F6B",
      meta:"Definiciones", pct:null, k:"Explora", t:"Qué significa cada valor", s:"10 ámbitos", foot:"Está en Biblioteca"},
    {id:"resultados", title:"Resultados", cover:"Tu evolución", img:IMG, pos:"50% 85%", bg:"#86304A",
      meta:dias ? (dias+(dias===1?" día practicado":" días practicados")) : "Se llena con tus prácticas", pct:conDatos ? Math.min(100, Math.round(conDatos*100/3)) : 0, k:"Mira", t:"Cómo vas avanzando", s:conDatos+(conDatos===1?" valor con datos":" valores con datos"), foot:"Los datos salen de tus Tareas diarias"}
  ]);
}
function vdInicioHTML(){
  var cards = vdInicioCardsHTML();
  var hv = vdHoyVal(), done = hv && vdTodayLog(hv);
  var next = valPhase()<4 ? {t:'Empieza por el registro', d:'Descubre qué valores son más importantes para ti y cuánto los vives de verdad.', go:'actividad', b:'Ir al registro'}
    : !done ? {t:'Tu práctica de hoy: '+vdName(hv), d:'Elige 1 a 3 acciones concretas, márcalas al hacerlas y puntúa del 1 al 10 cuánto demostraste el valor con tus actos.', go:'hoy', b:'Practicar hoy'}
    : {t:'Práctica de hoy completada', d:'Mira cómo evoluciona lo que demuestras con tus actos, valor a valor.', go:'resultados', b:'Ver mis resultados'};
  return diarioInicioCarouselHTML(cards, "valores")+
    '<div class="val-page fz-page vd-page"><section class="card fz-next">'+
      '<div class="fz-next-t"><h3>'+esc(next.t)+'</h3><p class="sub">'+esc(next.d)+'</p></div>'+
      '<button type="button" class="btn primary" data-diario-module-tab="'+next.go+'">'+esc(next.b)+'</button>'+
    '</section>'+
    '<section class="card">'+vdKpisHTML()+'</section></div>';
}

/* ---- Descripción ---- */
function vdDescripcionHTML(){
  function step(n, t, d, go){ return '<li class="fz-step"><span class="val-step-n">'+n+'</span><div><b>'+esc(t)+'</b><p class="sub">'+esc(d)+'</p><button type="button" class="fz-link" data-diario-module-tab="'+go+'">Ir a '+esc(t)+' '+iconSVG('chevronRight',13)+'</button></div></li>'; }
  var difs = [["Valor","Lo que consideras importante y quieres que guíe tu vida. Lo eliges tú. Ejemplo: la honestidad."],
    ["Virtud","Un valor convertido en carácter: lo practicas tanto que te sale de forma natural (la tradición aristotélica)."],
    ["Principio","Una regla de conducta que se deriva de un valor. Ejemplo: «no prometo lo que no puedo cumplir»."],
    ["Fortaleza","Una capacidad psicológica que se te da bien y te llena (por ejemplo, la curiosidad). Se mide en Capacidades."],
    ["Hábito","Una conducta automática. Los hábitos son la forma de demostrar un valor cada día."],
    ["Objetivo","Algo que se consigue y se tacha. Un valor nunca se termina: es una dirección, no un destino."]];
  var refs = [
    ["Filosofía clásica y moderna","f","Aristóteles (virtud, prudencia, justicia, templanza y valentía), Sócrates (examen de la propia vida), Platón (justicia y armonía), Marco Aurelio, Séneca y Epicteto (dominio de uno mismo y responsabilidad), Confucio (humanidad, rectitud, respeto), Kant (dignidad y deber) y Nietzsche (autenticidad y superación)."],
    ["Psicología e investigación","c","Teoría de los valores básicos de Schwartz (1992, 2012), fortalezas del carácter VIA de Peterson y Seligman (2004), autodeterminación de Deci y Ryan, terapia de aceptación y compromiso (Hayes), intenciones de implementación (Gollwitzer, 1999), formación de hábitos (Lally, 2010), gratitud (Emmons y McCullough, 2003) y autocompasión (Neff)."],
    ["Psicología humanista","c","Maslow (autorrealización), Rogers (autenticidad y aceptación), Frankl (sentido y responsabilidad) y Goleman (inteligencia emocional). Son marcos muy influyentes; algunas de sus ideas tienen más respaldo empírico que otras."],
    ["Espiritualidad","e","Dalai Lama (compasión y bondad), Thich Nhat Hanh (atención plena), Eckhart Tolle (presencia) y Neale Donald Walsch (amor y conciencia). Son enseñanzas, no resultados científicos."],
    ["Divulgación y crecimiento personal","o","Brené Brown (vulnerabilidad y valentía), Tony Robbins (estándares y acción), Vishen Lakhiani (crecimiento consciente) y Wayne Dyer (intención y responsabilidad). Son propuestas útiles para reflexionar, basadas en experiencia y opinión."]
  ];
  var por = {}; Object.keys(VD_FICHAS).forEach(function(id){ var c = VD_FICHAS[id].cat; (por[c] = por[c] || []).push(vdName(id)); });
  return '<section class="card val-hero">'+
      '<h2 class="val-hero-t">Demuestra con tus actos la persona que quieres ser</h2>'+
      '<p>Decir que valoras la honestidad, la familia o la disciplina es fácil. Lo difícil es que se note en lo que haces cada día. Este sistema convierte 40 valores humanos en acciones concretas, te ayuda a practicarlos uno a uno y mide tu progreso por lo que haces, no por lo que crees de ti.</p>'+
      '<div class="val-hero-stats"><div><b>40</b><span>valores</span></div><div><b>240</b><span>prácticas diarias</span></div><div><b>4</b><span>meditaciones</span></div></div>'+
      '<button type="button" class="btn primary" data-diario-module-tab="'+(valPhase()<4 ? 'actividad' : 'hoy')+'">'+iconSVG('play',14)+'<span>'+(valE().startedAt ? 'Seguir' : 'Empezar')+'</span></button>'+
    '</section>'+
    '<div class="val-desc-grid">'+
      '<section class="card"><h3>Qué vas a hacer</h3><ol class="fz-steps">'+
        step(1, "Registro", "Puntúa la importancia de los 40 valores, elige tu foco y evalúa cómo vives cada uno con ejemplos reales del último mes. La primera vez lleva unos 40 minutos.", "actividad")+
        step(2, "Tareas diarias", "Cada día, en dos minutos: elige 1 a 3 prácticas del valor del momento, márcalas al hacerlas, anota la evidencia y puntúa del 1 al 10.", "hoy")+
        step(3, "Mis valores", "La definición de cada uno de los 40 valores, en Biblioteca.", "fichas")+
        step(4, "Mi mapa", "Una gráfica con lo que has hecho en el Registro: lo que valoras y lo que vives, valor a valor.", "mapa")+
        step(5, "Resultados", "Cómo evoluciona lo que demuestras con tus actos y qué prácticas te funcionan.", "resultados")+
      '</ol></section>'+
      '<section class="card"><h3>Cómo se mide</h3><p class="sub">No medimos cuánto crees que tienes un valor, sino cuánto lo demuestras. Por eso, para puntuar 7 o más hay que escribir una evidencia concreta.</p>'+
        '<ul class="vd-escala">'+VD_ESCALA.map(function(e){ return '<li><span class="vd-esc-n" style="background:'+vdCol(e.b)+'">'+e.a+'–'+e.b+'</span><span>'+esc(e.t)+'</span></li>'; }).join('')+'</ul></section>'+
      '<section class="card"><h3>Los 10 ámbitos</h3><ul class="vd-cats">'+VD_CATS.map(function(c){ return '<li><b>'+c.n+'. '+esc(c.l)+'</b><span class="sub">'+esc((por[c.id]||[]).join(' · '))+'</span></li>'; }).join('')+'</ul></section>'+
      '<section class="card"><h3>Valores, virtudes, principios…</h3><dl class="val-dims">'+difs.map(function(d){ return '<div><dt>'+esc(d[0])+'</dt><dd>'+esc(d[1])+'</dd></div>'; }).join('')+'</dl></section>'+
      '<section class="card"><h3>De dónde sale</h3><p class="sub">Cada ficha indica el tipo de fuente para que distingas lo que está investigado de lo que es filosofía, enseñanza espiritual u opinión.</p>'+
        refs.map(function(r){ return '<div class="vd-ref-b"><span class="vd-ref '+VD_REF_T[r[1]][1]+'">'+esc(VD_REF_T[r[1]][0])+'</span><b>'+esc(r[0])+'</b><p class="sub">'+esc(r[2])+'</p></div>'; }).join('')+'</section>'+
      '<section class="card"><h3>Antes de empezar</h3><ul class="val-list is-muted">'+
        '<li>No hay valores mejores ni peores ni una única jerarquía moral verdadera. Tú decides qué te importa.</li>'+
        '<li>Es una herramienta para conocerte y crecer, no un diagnóstico ni un test validado.</li>'+
        '<li>Tus respuestas son privadas y solo las ves tú.</li>'+
        '<li>Si lo estás pasando mal, habla con un profesional. Si en algún momento piensas en hacerte daño, llama al <b>024</b> (gratuito, 24 horas). En una emergencia, al <b>112</b>.</li>'+
      '</ul></section>'+
    '</div>';
}

/* ---- Escala 1–10 ---- */
function vdScaleHTML(cur, act){
  var b = '';
  for(var n=1; n<=10; n++) b += '<button type="button" class="vd-s10-b'+(cur===n?' is-on':'')+'" style="'+(cur===n?'background:'+vdCol(n)+';border-color:'+vdCol(n)+';':'')+'" data-vd="'+act+':'+n+'" aria-pressed="'+(cur===n)+'">'+n+'</button>';
  var band = cur ? vdBand(cur) : null;
  return '<div class="vd-s10">'+b+'</div><div class="abm-s10l"><span>1 · No lo practico</span><span>5 · A veces</span><span>10 · Siempre</span></div>'+
    (band ? '<p class="em-msg vd-band">'+esc(band.t)+'</p>' : '');
}

/* ---- Hoy ---- */
function vdCk(){ return state.vdCk = state.vdCk || {val:null, prac:[], done:[], ev:"", score:null, refl:"", editing:false}; }
function vdPickerHTML(sel, act){
  return VD_CATS.map(function(c){
    var ids = Object.keys(VD_FICHAS).filter(function(id){ return VD_FICHAS[id].cat===c.id && !valExcluded(id); });
    if(!ids.length) return '';
    return '<div class="fz-dom">'+esc(c.l)+'</div><div class="fz-chips">'+ids.map(function(id){
      var on = sel.indexOf(id)>=0;
      return '<button type="button" class="val-fchip fz-chip'+(on?' is-on':'')+'" data-vd="'+act+':'+id+'" aria-pressed="'+on+'">'+esc(vdName(id))+'</button>';
    }).join('')+'</div>';
  }).join('');
}
function vdHoyHTML(){
  var id = vdHoyVal(), m = vdMem();
  if(!id || state.vdHoyChange){
    var sug = vdSuggest();
    return '<section class="card"><span class="fz-stepk">Elige el valor</span><h3>¿Qué valor quieres practicar hoy?</h3>'+
      '<p class="sub">'+'Elige el valor que quieres trabajar hoy. Puedes cambiarlo cuando quieras.'+'</p>'+
      (sug.length ? '<div class="fz-dom">Sugeridos por tu evaluación</div><div class="fz-chips">'+sug.map(function(x){ return '<button type="button" class="val-fchip fz-chip" data-vd="hoyval:'+x+'">'+esc(vdName(x))+'</button>'; }).join('')+'</div>' : '')+
      vdPickerHTML(id ? [id] : [], "hoyval")+
      (state.vdHoyChange && id ? '<button type="button" class="fz-link" data-vd="hoycancel:0">Cancelar</button>' : '')+
    '</section>';
  }
  var F = VD_FICHAS[id], log = vdTodayLog(id), ck = vdCk();
  if(ck.val!==id){ state.vdCk = ck = {val:id, prac:[], done:[], ev:"", score:null, refl:"", editing:false}; }
  var head = '<section class="card vd-hoy-head"><div class="row between" style="gap:12px;align-items:flex-start;flex-wrap:wrap;"><div>'+
      '<span class="fz-stepk">'+esc(vdCat(id).l)+''+'</span><h3>'+esc(vdName(id))+'</h3><p class="sub">'+esc(F.obj)+'</p></div>'+
      '<div class="row" style="gap:8px;"><button type="button" class="btn" data-vd="ficha:'+id+'">'+iconSVG('book',14)+'<span>Ver ficha</span></button><button type="button" class="btn ghost" data-vd="hoychange:0">Cambiar valor</button></div></div></section>';
  if(log && !ck.editing){
    var band = log.score ? vdBand(log.score) : null;
    return head + '<section class="card val-empty fz-done">'+iconSVG('check',30)+'<h3>Práctica de hoy completada</h3>'+
      '<p class="sub">Hiciste '+(log.done||[]).length+' de '+(log.prac||[]).length+' prácticas y te diste un <b>'+(log.score||'—')+'</b>'+(band ? ': '+esc(band.t.toLowerCase()) : '')+'</p>'+
      (log.ev ? '<p class="em-msg"><b>Tu evidencia:</b> '+esc(log.ev)+'</p>' : '')+
      '<div class="row" style="gap:8px;justify-content:center;flex-wrap:wrap;"><button type="button" class="btn primary" data-diario-module-tab="resultados">Ver mis resultados</button><button type="button" class="btn" data-vd="edit:0">Editar</button></div></section>'+
      vdRetoHTML(id);
  }
  var h = head;
  h += '<section class="card"><span class="fz-stepk">Paso 1 de 3 · Por la mañana</span><h3>Elige de 1 a 3 prácticas para hoy</h3><p class="sub">Acciones concretas que puedes hacer hoy. Cuantas menos, más fácil cumplirlas.</p><div class="vd-pracs">'+
    F.practicas.map(function(p, i){ var on = ck.prac.indexOf(i)>=0; return '<button type="button" class="vd-prac'+(on?' is-on':'')+'" data-vd="prac:'+i+'" aria-pressed="'+on+'"'+(!on && ck.prac.length>=3 ? ' disabled' : '')+'><span class="vd-prac-n">'+(i+1)+'</span><span>'+esc(p)+'</span></button>'; }).join('')+'</div>'+
    '<div class="med-more vd-hoy-txt"><p class="fz-q">Escríbelo con tus palabras (opcional)</p><textarea class="fz-input vd-ta" id="vd-hoy-txt" maxlength="1500" rows="3" placeholder="Qué vas a hacer hoy para vivir '+esc(vdName(id).toLowerCase())+', o cualquier cosa que quieras anotar">'+esc(state.vdHoyTxt||"")+'</textarea>'+
    '<div class="med-diary"><button type="button" class="btn primary med-diary-btn" data-diary-send data-diary-title="'+esc('Valores · '+vdName(id))+'">'+iconSVG('send',14)+'<span>Enviar a mi diario</span></button><span class="med-diary-st" role="status"></span></div></div></section>';
  if(ck.prac.length){
    h += '<section class="card"><span class="fz-stepk">Paso 2 de 3 · A lo largo del día</span><h3>Marca las que hiciste</h3><div class="vd-checks">'+
      ck.prac.map(function(i){ var on = ck.done.indexOf(i)>=0; return '<button type="button" class="vd-check'+(on?' is-on':'')+'" data-vd="done:'+i+'" aria-pressed="'+on+'"><span class="vd-box">'+(on?iconSVG('check',14):'')+'</span><span>'+esc(F.practicas[i])+'</span></button>'; }).join('')+'</div>'+
      '<p class="fz-q">Evidencia: ¿qué hiciste exactamente?</p><textarea class="fz-input vd-ta" id="vd-ev" maxlength="400" rows="2" placeholder="Ej.: le dije a mi jefe que no llegaba al plazo, en vez de poner una excusa">'+esc(ck.ev)+'</textarea></section>';
    h += '<section class="card"><span class="fz-stepk">Paso 3 de 3 · Por la noche</span><h3>¿Cuánto demostraste hoy '+esc(vdName(id).toLowerCase())+' con tus actos?</h3>'+
      '<p class="sub">Puntúa lo que hiciste, no lo que te gustaría ser. Para 7 o más, escribe la evidencia.</p>'+vdScaleHTML(ck.score, "score")+
      '<p class="vd-err" id="vd-err" role="alert"></p>'+
      '<p class="fz-q">Reflexión (opcional): '+esc(F.reflexion)+'</p><textarea class="fz-input vd-ta" id="vd-refl" maxlength="600" rows="2">'+esc(ck.refl)+'</textarea></section>';
    var ok = !!ck.score;
    h += '<div class="fz-savebar"><button type="button" class="btn primary" data-vd="save:0"'+(ok?'':' disabled')+'>'+iconSVG('check',15)+'<span>Guardar práctica de hoy</span></button>'+(ok?'':'<span class="sub">Puntúa el día para guardar</span>')+'</div>';
  }
  return h + vdRetoHTML(id);
}
function vdRetoHTML(id){
  var F = VD_FICHAS[id], w = vdWeek(), sem = vdProgActive() && vdFocoVal()===id ? (vdMem().prog.semanas[w] || {}) : null;
  return '<section class="card"><h3>Reto de la semana</h3><p>'+esc(F.desafio)+'</p><p class="sub"><b>Situación para practicar:</b> '+esc(F.situacion)+'</p>'+
    (sem ? '<button type="button" class="vd-check'+(sem.reto?' is-on':'')+'" data-vd="reto:'+w+'" aria-pressed="'+!!sem.reto+'"><span class="vd-box">'+(sem.reto?iconSVG('check',14):'')+'</span><span>Reto de la semana '+w+' cumplido</span></button>' : '')+
  '</section>';
}

/* ---- Mis valores (fichas) ---- */
/* Mis valores (David, 2026-11-22): solo las definiciones, en un acordeón por ámbito. Abrir y buscar
   no repinta la página (así no salta); lo abierto se recuerda en state.vdDefOpen. */
function vdFichasHTML(){
  var open = state.vdDefOpen || {}, rich = typeof valRich==="function" ? valRich : esc;
  var h = '<section class="card vd-defs-head"><h3>Mis valores: qué significa cada uno</h3><p class="sub">Las definiciones de los 40 valores, agrupadas en 10 ámbitos. Toca un valor para leer su definición.</p>'+
    '<label class="fz-search">'+iconSVG('search',15)+'<input type="search" id="vd-def-q" placeholder="Buscar un valor…" value="'+esc(state.vdQ||"")+'" aria-label="Buscar un valor"></label>'+
    '<p class="sub vd-def-none" id="vd-def-none" hidden>No hay ningún valor con ese nombre.</p></section>';
  VD_CATS.forEach(function(c){
    var ids = Object.keys(VD_FICHAS).filter(function(id){ return VD_FICHAS[id].cat===c.id; });
    if(!ids.length) return;
    h += '<section class="card vd-def-cat" data-vd-def-cat><div class="fz-dom">'+c.n+'. '+esc(c.l)+'</div><p class="sub" style="margin-top:0;">'+esc(c.d)+'</p><div class="vd-defs">'+ids.map(function(id){
      var F = VD_FICHAS[id], V = VAL_IDX[id] || {};
      var concepto = V.concepto ? V.concepto.charAt(0).toUpperCase()+V.concepto.slice(1) : '';
      return '<details class="vd-def" id="vd-def-'+id+'" data-vd-def="'+id+'" data-vd-def-txt="'+esc(fzNorm(vdName(id)+' '+F.obj))+'"'+(open[id]?' open':'')+'>'+
        '<summary><span class="vd-def-t"><b>'+esc(vdName(id))+'</b><span class="sub">'+esc(F.obj)+'</span></span>'+iconSVG('chevronDown',16)+'</summary>'+
        '<div class="vd-def-b">'+
          (concepto ? '<p><b>Qué significa.</b> '+rich(concepto)+'</p>' : '')+
          (V.operativa ? '<p><b>En la vida cotidiana.</b> '+rich(V.operativa)+'</p>' : '')+
          (F.porque ? '<p><b>Por qué es importante.</b> '+esc(F.porque)+'</p>' : '')+
          (V.ejemplo ? '<p class="em-msg"><b>Ejemplo.</b> '+rich(V.ejemplo)+'</p>' : '')+
          (V.diferencia ? '<p class="sub"><b>No confundir.</b> '+rich(V.diferencia)+'</p>' : '')+
          (F.complementa && F.complementa.length ? '<p class="fz-q">Lo complementan</p><div class="fz-chips">'+F.complementa.map(function(x){ return '<button type="button" class="val-fchip fz-chip" data-vd-def-go="'+x+'">'+esc(vdName(x))+'</button>'; }).join('')+'</div>' : '')+
        '</div></details>';
    }).join('')+'</div></section>';
  });
  return h;
}
function wireVdDefs(root){
  function filtrar(qv){
    var q = fzNorm(qv||""), any = false;
    root.querySelectorAll('[data-vd-def-cat]').forEach(function(sec){
      var vis = 0;
      sec.querySelectorAll('[data-vd-def]').forEach(function(d){ var ok = !q || d.getAttribute('data-vd-def-txt').indexOf(q)>=0; d.hidden = !ok; if(ok) vis++; });
      sec.hidden = !vis; if(vis) any = true;
    });
    var none = root.querySelector('#vd-def-none'); if(none) none.hidden = any;
  }
  var q = root.querySelector('#vd-def-q');
  if(q){ q.addEventListener('input', function(){ state.vdQ = q.value; filtrar(q.value); }); if(q.value) filtrar(q.value); }
  root.querySelectorAll('details[data-vd-def]').forEach(function(d){ d.addEventListener('toggle', function(){
    var o = state.vdDefOpen = Object.assign({}, state.vdDefOpen||{}), id = d.getAttribute('data-vd-def');
    if(d.open) o[id] = true; else delete o[id];
  }); });
  root.querySelectorAll('[data-vd-def-go]').forEach(function(b){ b.addEventListener('click', function(){
    var id = b.getAttribute('data-vd-def-go'), d = root.querySelector('#vd-def-'+id); if(!d) return;
    if(q && q.value){ q.value = ""; state.vdQ = ""; filtrar(""); }
    d.open = true; d.scrollIntoView({behavior: tvReducedMotion() ? 'auto' : 'smooth', block:'center'});
  }); });
}
function vdFichasLegacyHTML(){
  if(state.vdFicha && VD_FICHAS[state.vdFicha]) return vdFichaHTML(state.vdFicha);
  var q = fzNorm(state.vdQ||""), stats = {};
  vdValsConDatos().forEach(function(id){ stats[id] = vdStats(id); });
  var h = '<section class="card"><h3>Los 40 valores</h3><p class="sub">Cada ficha tiene cinco partes: comprensión, autoconocimiento, desarrollo, práctica diaria y evaluación.</p>'+
    '<label class="fz-search">'+iconSVG('search',15)+'<input type="search" id="vd-q" placeholder="Buscar un valor…" value="'+esc(state.vdQ||"")+'" aria-label="Buscar un valor"></label></section>';
  VD_CATS.forEach(function(c){
    var ids = Object.keys(VD_FICHAS).filter(function(id){ return VD_FICHAS[id].cat===c.id && (!q || fzNorm(vdName(id)+" "+VD_FICHAS[id].obj).indexOf(q)>=0); });
    if(!ids.length) return;
    h += '<section class="card"><div class="fz-dom">'+c.n+'. '+esc(c.l)+'</div><p class="sub" style="margin-top:0;">'+esc(c.d)+'</p><div class="fz-cap-grid">'+ids.map(function(id){
      var s = stats[id], lv = s && (s.nivel ? s.nivel.v : s.last ? Math.round(s.last) : null), prio = vdMem().prog.vals.indexOf(id)>=0;
      return '<button type="button" class="fz-cap vd-card" data-vd="ficha:'+id+'"><div class="fz-cap-h"><b>'+esc(vdName(id))+'</b>'+(lv ? '<span class="fz-score" style="color:'+vdCol(lv)+'">'+lv+'</span>' : '')+'</div>'+
        '<p class="sub">'+esc(VD_FICHAS[id].obj)+'</p>'+
        '<div class="fz-tags">'+(prio ? '<span class="fz-tag is-fort">Prioritario</span>' : '')+(s && s.n ? '<span class="fz-tag is-conf">'+s.n+' '+(s.n===1?'día':'días')+'</span>' : '')+'</div></button>';
    }).join('')+'</div></section>';
  });
  return h;
}
function vdFichaHTML(id){
  var F = VD_FICHAS[id], V = VAL_IDX[id], ans = vdMem().fichas[id] || {}, s = vdStats(id), niv = vdMem().niveles[id] || [];
  var open = state.vdFichaSec || "a";
  function sec(k, t, body){ return '<details class="card vd-sec" data-vd-sec="'+k+'"'+(open===k?' open':'')+'><summary><span class="vd-sec-k">'+k.toUpperCase()+'</span><h3>'+esc(t)+'</h3>'+iconSVG('chevronDown',16)+'</summary><div class="vd-sec-b">'+body+'</div></details>'; }
  function li(arr){ return '<ul class="val-list">'+arr.map(function(x){ return '<li>'+esc(x)+'</li>'; }).join('')+'</ul>'; }
  function ta(k, q, ph){ return '<p class="fz-q">'+esc(q)+'</p><textarea class="fz-input vd-ta" data-vd-ans="'+id+':'+k+'" rows="2" maxlength="600" placeholder="'+esc(ph||"Escribe con ejemplos reales…")+'">'+esc(ans[k]||"")+'</textarea>'; }
  var rich = typeof valRich==="function" ? valRich : esc;
  var A = '<p><b>¿Qué significa?</b> '+rich(V.concepto.charAt(0).toUpperCase()+V.concepto.slice(1))+'</p>'+
    '<p><b>En la vida cotidiana:</b> '+rich(V.operativa)+'</p>'+
    '<p><b>¿Por qué es importante?</b> '+esc(F.porque)+'</p>'+
    '<p><b>¿Qué cambia en quien lo desarrolla?</b> '+esc(F.cambia)+'</p>'+
    '<p class="em-msg"><b>Ejemplo:</b> '+rich(V.ejemplo)+'</p>'+
    '<p class="sub"><b>No confundir:</b> '+rich(V.diferencia)+'</p>'+
    '<p class="fz-q">Errores e interpretaciones equivocadas</p>'+li(F.errores)+
    '<p class="fz-q">Valores que lo complementan</p><div class="fz-chips">'+F.complementa.map(function(c){ return '<button type="button" class="val-fchip fz-chip" data-vd="ficha:'+c+'">'+esc(vdName(c))+'</button>'; }).join('')+'</div>'+
    '<p class="fz-q">Referencias</p><div class="vd-refs">'+F.refs.map(function(r){ return '<div><span class="vd-ref '+VD_REF_T[r[1]][1]+'">'+esc(VD_REF_T[r[1]][0])+'</span> '+esc(r[0])+'</div>'; }).join('')+'</div>';
  var B = '<p class="sub">Tus respuestas son privadas y se guardan solas.</p>'+VD_B.map(function(q, i){ return ta('b'+(i+1), q); }).join('');
  var C = '<p class="fz-q">Qué debes aprender</p>'+li(F.habilidades.map(function(x){ return x; }))+
    '<p class="fz-q">Creencias que conviene cuestionar</p>'+li(F.creencias)+
    '<p class="fz-q">Obstáculos habituales</p>'+li(F.obstaculos)+
    '<p class="fz-q">Señales de que falta</p>'+li(V.ausencia)+
    ta('c1', '¿Qué comportamiento concreto voy a modificar?', 'Ej.: dejar de poner excusas cuando llego tarde');
  var D = '<p class="sub"><b>Objetivo:</b> '+esc(F.obj)+'</p><ol class="vd-ol">'+F.practicas.map(function(p){ return '<li>'+esc(p)+'</li>'; }).join('')+'</ol>'+
    '<p><b>Ejercicio de reflexión:</b> '+esc(F.reflexion)+'</p><p><b>Desafío conductual:</b> '+esc(F.desafio)+'</p><p><b>Situación real para practicarlo:</b> '+esc(F.situacion)+'</p>'+
    '<button type="button" class="btn primary" data-vd="practicar:'+id+'">'+iconSVG('play',14)+'<span>Practicarlo hoy</span></button>';
  var lv = state.vdNivel && state.vdNivel.id===id ? state.vdNivel : {id:id, v:null, ev:""};
  var E = '<p class="fz-q">Indicadores de progreso</p>'+li(F.indicadores)+
    '<p class="fz-q">Evidencias de que lo practicas</p>'+li(V.presencia)+
    '<p class="fz-q">Pregunta de autoevaluación</p><p class="em-msg">'+esc(V.pregunta)+'</p>'+
    '<p class="fz-q">Escala de desarrollo</p><ul class="vd-escala">'+VD_ESCALA.map(function(e){ return '<li><span class="vd-esc-n" style="background:'+vdCol(e.b)+'">'+e.a+'–'+e.b+'</span><span>'+esc(e.t)+'</span></li>'; }).join('')+'</ul>'+
    '<div class="vd-nivel"><h4>Mi nivel ahora</h4>'+vdScaleHTML(lv.v, "nivel")+
      '<textarea class="fz-input vd-ta" id="vd-nivel-ev" rows="2" maxlength="400" placeholder="Evidencia: un hecho concreto de las últimas semanas">'+esc(lv.ev)+'</textarea>'+
      '<p class="vd-err" id="vd-nivel-err" role="alert"></p>'+
      '<button type="button" class="btn" data-vd="nivelsave:'+id+'"'+(lv.v?'':' disabled')+'>Guardar mi nivel</button>'+
      (niv.length ? '<div class="vd-hist">'+niv.slice(-6).reverse().map(function(n){ return '<div><b style="color:'+vdCol(n.v)+'">'+n.v+'</b> <span class="sub">'+esc(fzFDate(n.date))+'</span>'+(n.ev ? ' · '+esc(n.ev) : '')+'</div>'; }).join('')+'</div>' : '')+
    '</div>';
  return '<div class="vd-fhead"><button type="button" class="fz-link" data-vd="fichaback:0">'+iconSVG('chevronLeft',13)+' Todos los valores</button></div>'+
    '<section class="card val-hero vd-fhero"><span class="fz-stepk">'+esc(vdCat(id).n+'. '+vdCat(id).l)+'</span><h2 class="val-hero-t">'+esc(vdName(id))+'</h2><p>'+esc(F.obj)+'</p>'+
      '<div class="val-hero-stats"><div><b>'+s.n+'</b><span>días practicado</span></div><div><b>'+(s.last ? fzNum(s.last) : s.nivel ? s.nivel.v : '—')+'</b><span>'+(s.last ? 'nivel demostrado' : 'mi nivel')+'</span></div><div><b>'+(s.pct!==null ? s.pct+' %' : '—')+'</b><span>prácticas cumplidas</span></div></div></section>'+
    sec("a", "Comprensión", A)+sec("b", "Autoconocimiento", B)+sec("c", "Desarrollo", C)+sec("d", "Práctica diaria", D)+sec("e", "Evaluación", E);
}

