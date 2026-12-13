/* ==== 12 dic · Parte 20: Visualización ====
   - Menú: Registro · Tareas diarias · Evolución · Técnicas (sin «Biblioteca»).
   - Registro: primero se elige la técnica; cada técnica tiene sus 3 preguntas. Deseo y confianza de 0 % a 100 %
     (se guardan de 0 a 10 como antes: x.des = % / 10). Ayuda en la primera pregunta y fecha de cumplimiento (x.fecha).
   - Tareas diarias: en vez de la visualización guiada de 1 minuto, se elige una de las 4 meditaciones.
   - Descripción: sin «Qué significan tus resultados». */
(function(){
  var L = {resultados:"Evolución", tecnicas:"Técnicas"}, order = ["inicio","descripcion","actividades","registro","hoy","resultados","tecnicas"];
  VZM_TABS.forEach(function(t){ if(L[t.id]) t.label = L[t.id]; });
  VZM_TABS.sort(function(a, b){ return order.indexOf(a.id) - order.indexOf(b.id); });
  VZM_ANALISIS = [];
  VZM_INICIO_CARDS.forEach(function(c){ if(L[c.id]) c.label = L[c.id]; });
  VZM_INICIO_CARDS.sort(function(a, b){ return order.indexOf(a.id) - order.indexOf(b.id); });
})();
vzmHeadHTML = function(view){
  var where = view==="inicio" || view==="comunidad" ? '' : ' · '+esc(vzmTabLabel(view));
  var tabs = VZM_TABS.map(function(t){ return '<button type="button" class="text-tab'+(view===t.id?' active':'')+'" data-diario-module-tab="'+t.id+'" role="tab" aria-selected="'+(view===t.id)+'">'+esc(t.label)+'</button>'; }).join('');
  return '<div class="card icp-greeting-card">'+
    '<div class="row between" style="align-items:flex-start;gap:14px;">'+
      '<div><h1 class="icp-greeting-title">Hola, '+esc(profileDisplayName())+'</h1>'+
        '<p class="sub fz-where" style="margin:6px 0 0;">Estás en <b>Visualización</b>'+where+'</p></div>'+
      '<div class="row" style="gap:8px;align-items:center;flex:none;">'+
        '<button type="button" class="icp-head-cta-info icp-comunidad-btn" data-diario-module-tab="comunidad" aria-label="Comunidad" title="Comunidad">'+iconSVG('users',14)+'</button>'+
        '<span class="icp-streak-pill">'+iconSVG('flame',14)+'<span>'+tvDaysLabel(diarioStreakDays())+' de racha</span></span>'+
      '</div>'+
    '</div>'+
    '<div class="text-tabs val-tabs fz-tabs" style="padding:0;margin-top:18px;" role="tablist" aria-label="Visualización">'+tabs+'</div>'+
  '</div>';
};

/* ---- Preguntas de cada técnica (k: q, c, d como siempre) ---- */
var P20_AYUDA = "Realiza la visualización con el mayor nivel de detalle posible, como si estuvieras viviendo esa experiencia en este mismo instante. Imagina dónde estás, qué ves, quién te acompaña, qué escuchas, qué sucede a tu alrededor, qué dices y qué haces, y a qué otras personas ayuda tu visualización. Conecta con cada sensación y emoción: ¿qué sientes?, ¿qué experimenta tu cuerpo?, ¿qué pensamientos aparecen? No te limites a imaginar el resultado: recrea cada momento de la experiencia, con todos tus sentidos, y permítete sentir las emociones como si realmente estuviera sucediendo.";
var P20_STEPS = {
  woop:[["Lo que visualizo","¿Qué quieres lograr y cómo es el momento en que lo consigues?","","Ej.: inauguro mi segundo local, veo a las familias entrar sonriendo, oigo a los niños reír y siento orgullo y calma"],
        ["El obstáculo","¿Qué hay dentro de ti que puede frenarte?","No el obstáculo de fuera, sino el tuyo: una emoción, un hábito o una creencia. Imagina el momento exacto en que aparece.","Ej.: cuando tengo que pedir financiación, me entra el miedo al «no» y lo voy dejando"],
        ["Mi plan","Si aparece ese obstáculo, ¿qué harás?","Escríbelo como «si… entonces…». Una acción concreta que puedas hacer en ese momento. Luego imagínate haciéndola.","Ej.: si noto el miedo al «no», entonces enviaré el correo en los siguientes 5 minutos sin releerlo"]],
  proceso:[["La meta","¿Qué meta quieres alcanzar y cómo es el momento en que la consigues?","","Ej.: termino mi primera media maratón y cruzo la meta con mi familia esperándome"],
        ["El próximo paso","¿Cuál es el próximo paso concreto y cómo te ves haciéndolo?","Dónde estás, qué hora es y qué haces primero.","Ej.: el martes a las 7:00 salgo a correr 5 km por el parque, con la ropa preparada la noche antes"],
        ["La dificultad y cómo la resuelvo","¿Qué dificultad puede aparecer en ese paso y cómo la resuelves?","Imagínate resolviéndola y terminando el paso.","Ej.: si llueve, corro en la cinta del gimnasio y lo apunto igual"]],
  resultado:[["El resultado","¿Cómo es el momento en que lo logras?","","Ej.: recibo la llamada: me han dado el puesto. Estoy en la cocina, siento el corazón acelerado y llamo a mi madre"],
        ["El obstáculo principal","¿Cuál es el principal obstáculo entre hoy y ese momento?","Puede estar fuera o dentro de ti. Imagínalo con detalle.","Ej.: mi inglés todavía no es suficiente para la entrevista"],
        ["Mi paso de hoy","¿Qué cosa pequeña harás hoy para acercarte?","Algo que puedas hacer antes de que acabe el día.","Ej.: hoy practico 20 minutos de conversación en inglés"]],
  mejor_yo:[["Mi mejor yo","¿Cómo es tu vida dentro de unos años, si todo sale tan bien como puede gracias a tu esfuerzo?","","Ej.: dentro de cinco años trabajo en lo que me apasiona, vivo cerca del mar y tengo tiempo para mis hijos"],
        ["Lo que más me importa","¿Qué parte de ese futuro te emociona más y por qué?","Fíjate en lo que sientes al imaginarla.","Ej.: tener tiempo para mis hijos, porque yo no lo tuve con mi padre"],
        ["Lo que empiezo esta semana","¿Qué puedes empezar a construir esta misma semana?","Algo pequeño y concreto.","Ej.: el sábado reservo la tarde entera para ir al parque con ellos"]],
  yo_futuro:[["Mi yo futuro","¿Cómo es tu yo de dentro de 10 años? Descríbelo con detalle.","","Ej.: tiene canas, se mueve con calma, sonríe mucho y habla con seguridad"],
        ["Su consejo","¿Qué te agradece y qué te aconseja hacer hoy?","Escucha lo que te diría con sus propias palabras.","Ej.: me agradece que empezara a cuidarme. Me aconseja no aplazar más la conversación con mi socio"],
        ["Lo que haré hoy","¿Qué harás hoy que tu yo futuro te agradecería?","","Ej.: hoy llamo a mi socio y fijamos una reunión"]],
  dia_perfecto:[["Mi día perfecto","¿Cómo es un día normal de tu vida ideal, de la mañana a la noche?","","Ej.: me despierto sin alarma, desayuno en la terraza, trabajo cuatro horas en mi proyecto y ceno con amigos"],
        ["Lo que me separa","¿Qué hay dentro de ti que te separa hoy de ese día?","Una emoción, un hábito o una creencia.","Ej.: creo que no merezco tener tiempo libre"],
        ["Lo que acerco esta semana","¿Qué cosa de ese día puedes acercar a tu vida esta semana?","","Ej.: el jueves desayuno en la terraza sin mirar el móvil"]],
  ensayo:[["La situación","¿Qué situación vas a ensayar y cómo te ves en ella de principio a fin?","","Ej.: la reunión con mi jefe del lunes para pedir el aumento, en su despacho, a las 10:00"],
        ["Lo que puede salir mal","¿Qué puede salir mal?","Imagínalo con calma, en el mismo lugar.","Ej.: que me diga que no hay presupuesto este año"],
        ["Mi respuesta","¿Cómo respondes con calma y claridad?","Escribe lo que dices y cómo te sientes al decirlo.","Ej.: respiro, le pido qué tendría que pasar para revisarlo en seis meses y lo dejo por escrito"]],
  habilidad:[["La habilidad","¿Qué habilidad vas a practicar y cómo te ves ejecutándola en el lugar real?","","Ej.: el saque de tenis, en mi pista, con mi raqueta, al ritmo de partido"],
        ["Lo que siento al hacerla","¿Qué sientes en el cuerpo mientras la ejecutas?","Movimientos, ritmo, respiración y sonidos.","Ej.: el peso pasa al pie de delante, el brazo sube relajado y oigo el golpe limpio"],
        ["Lo que corrijo","¿Qué detalle vas a mejorar en la próxima práctica real?","","Ej.: lanzar la bola un poco más adelante"]],
  adversidad:[["El contratiempo","¿Qué te preocupa que pueda salir mal?","Descríbelo con calma, como si lo vieras desde fuera.","Ej.: que el cliente cancele el contrato a final de mes"],
        ["Cómo lo afronto","¿Qué harías primero y a quién pedirías ayuda?","","Ej.: revisaría los gastos y llamaría a dos clientes antiguos esa misma semana"],
        ["Lo que depende de mí","¿Qué depende de ti hoy y qué harás al respecto?","","Ej.: hoy envío la propuesta a un cliente nuevo"]],
  calma:[["Mi lugar de calma","¿Cómo es tu lugar de calma?","","Ej.: una playa al amanecer, el agua tibia en los pies, el olor a sal y el sonido de las olas"],
        ["Lo que siento allí","¿Qué sientes en el cuerpo cuando estás allí?","Respira despacio mientras lo imaginas.","Ej.: los hombros bajan, la respiración se hace lenta y noto calor en el pecho"],
        ["Cuándo volveré","¿En qué momento de tu día vas a volver a este lugar?","","Ej.: antes de cada reunión difícil, durante un minuto"]]
};
function p20Tec(x, ed){ var id = (x && x.tec) || (ed && ed.tec) || "woop"; return VZM_TE[id] ? id : "woop"; }
function p20Steps(id){
  var S = P20_STEPS[id] || P20_STEPS.woop, base = VZM_MSTEP, nx = ["Guardar y seguir","Guardar y seguir","Guardar mi visualización"];
  return S.map(function(s, i){ return {k:base[i].k, n:s[0], col:base[i].col, q:s[1], d:s[2], hint:s[3], next:nx[i]}; });
}
function p20Metas(id){ return VZM_TE[id] && VZM_TE[id].g!=="bie"; }   /* deseo y confianza: no en «Lugar de calma» */
function p20Pct(v){ return v==null ? null : Math.round(v*10); }
function p20Fecha(f){ if(!f) return ""; var p = String(f).split("-"); return p.length===3 ? p[2]+"/"+p[1]+"/"+p[0] : f; }

/* ---- Registro ---- */
vzmRegistroHTML = function(){
  var U = vzmUi(), M = vzmMem().reg;
  if(!U.ed) U.ed = {id:null, step:0, modo:"nuevo"};
  var ed = U.ed, x = ed.id ? vzmFind(ed.id) : null;
  if(ed.id && !x){ U.ed = ed = {id:null, step:0, modo:"nuevo"}; }
  var tec = p20Tec(x, ed), T = VZM_TE[tec], S = p20Steps(tec), st = S[ed.step], g = VZM_GRUPOS[T.g];
  var h = '<section class="card p20-intro"><h3>Tu registro de visualizaciones</h3><p class="sub">Elige la técnica, responde sus tres preguntas y guárdala. Cada técnica te hace las preguntas que necesita.</p></section>';
  if(!x){
    h += '<section class="card p20-pick"><span class="fz-stepk">1 · Elige la técnica</span><h3>¿Qué técnica vas a usar?</h3>'+
      VZM_GRUPO_ORDER.map(function(k){ var G = VZM_GRUPOS[k];
        return '<div class="p20-grp"><span class="fz-dot" style="background:'+G.col+'"></span>'+esc(G.n)+'</div><div class="p20-tecs">'+VZM_TECNICAS.filter(function(t){ return t.g===k; }).map(function(t){ var on = t.id===tec;
          return '<button type="button" class="p20-tec'+(on?' is-on':'')+'" style="--c:'+G.col+'" data-vzm="p20tec:'+t.id+'" aria-pressed="'+on+'"><b>'+esc(t.n)+'</b><span>'+esc(t.para)+'</span></button>'; }).join('')+'</div>'; }).join('')+
    '</section>';
  }
  h += '<section class="card pp-wz p20-wz" style="--c:'+st.col+'">'+
    '<div class="p20-wz-top"><span class="p20-tag" style="--c:'+g.col+'">'+esc(T.n)+'</span>'+(x ? '' : '<span class="fz-stepk">2 · Responde las preguntas</span>')+'</div>'+
    '<ol class="p20-steps">'+S.map(function(s, i){
      var hecho = x && x[s.k], act = i===ed.step, ok = vzmPasoListo(x, i);
      return '<li class="'+(act?'is-act':hecho?'is-done':'')+(ok?'':' is-lock')+'"><span>'+(hecho && !act ? '✓' : i+1)+'</span>'+esc(s.n)+'</li>';
    }).join('')+'</ol>'+
    '<div class="p20-qh"><h3>'+esc(st.q)+'</h3>'+(ed.step===0 ? '<button type="button" class="p20-help" data-p20-help aria-expanded="false" aria-controls="p20-ayuda" title="Ayuda">?</button>' : '')+'</div>'+
    (ed.step===0 ? '<div class="p20-ayuda" id="p20-ayuda" hidden><b>Cómo hacerlo</b><p>'+esc(P20_AYUDA)+'</p></div>' : '')+
    (st.d ? '<p class="sub">'+esc(st.d)+'</p>' : '');
  S.slice(0, ed.step).forEach(function(s){ if(x && x[s.k]) h += '<div class="p20-prev" style="--c:'+s.col+'"><span>'+esc(s.n)+'</span><p>'+esc(x[s.k])+'</p></div>'; });
  var val = ed.draft!=null ? ed.draft : (x ? x[st.k] : "");
  h += '<textarea class="fz-input pp-ta" id="vzm-wz" rows="4" placeholder="'+esc(st.hint)+'">'+esc(val||"")+'</textarea>';
  if(ed.step===0){
    var fe = ed.fecha!==undefined ? ed.fecha : (x ? x.fecha||"" : "");
    if(p20Metas(tec)){
      var de = ed.des!==undefined ? ed.des : (x ? x.des : null), co = ed.conf!==undefined ? ed.conf : (x ? x.conf : null);
      h += '<div class="p20-scales"><div><p class="fz-q">¿Cuánto lo deseas?</p>'+tvPctHTML('data-p20-pct="des"', p20Pct(de), "Nada", "Muchísimo", "¿Cuánto lo deseas?")+'</div>'+
        '<div><p class="fz-q">¿Cuánto crees que puedes lograrlo?</p>'+tvPctHTML('data-p20-pct="conf"', p20Pct(co), "Nada", "Totalmente", "¿Cuánto crees que puedes lograrlo?")+'</div></div>'+
        (co!=null && co<=VZM_P.CONF_BAJA ? '<p class="em-msg">Tu confianza es baja. Prueba a visualizar un paso más pequeño de esta meta: así el plan te comprometerá más.</p>' : '');
    }
    h += '<label class="p20-date"><span class="fz-q">¿Cuándo se va a cumplir esta visualización?</span><input type="date" class="fz-input" id="p20-fecha" value="'+esc(fe)+'"><small>Opcional. Te ayuda a ponerle fecha a lo que imaginas.</small></label>';
  }
  h += '<div class="row" style="gap:8px;margin-top:16px;flex-wrap:wrap;"><button type="button" class="btn primary p20-go" data-vzm="paso:0">'+esc(ed.modo==="editar" ? "Guardar cambios" : st.next)+'</button>'+
    (ed.id ? '<button type="button" class="btn" data-vzm="edclose:0">'+(ed.modo==="editar" ? 'Cancelar' : 'Terminar más tarde')+'</button>' : '')+'</div>'+
    '</section>';
  if(M.length) h += '<p class="sub" style="text-align:center;">Tus visualizaciones guardadas están en <button type="button" class="fz-link" data-diario-module-tab="resultados">Evolución</button>.</p>';
  return h;
};
vzmGuardarPaso = function(){
  var U = vzmUi(), ed = U.ed, mem = vzmMem(), x = ed.id ? vzmFind(ed.id) : null, tec = p20Tec(x, ed), st = p20Steps(tec)[ed.step];
  var wz = document.getElementById('vzm-wz'), v = ((wz && wz.value) || "").trim(), fe = document.getElementById('p20-fecha');
  if(fe) ed.fecha = fe.value || "";
  if(!v){ tvToast("Responde la pregunta para continuar"); return; }
  if(ed.step>0 && !vzmPasoListo(x, ed.step)){ tvToast("Completa antes el paso anterior"); return; }
  if(ed.step===0){
    var metas = p20Metas(tec), de = ed.des!==undefined ? ed.des : (x ? x.des : null), co = ed.conf!==undefined ? ed.conf : (x ? x.conf : null);
    if(metas && (de==null || co==null)){ tvToast("Mueve las dos barras: cuánto lo deseas y cuánto crees que puedes lograrlo"); return; }
    if(!metas){ de = null; co = null; }
    if(!x){ x = {id:"v"+Date.now(), tec:tec, q:v, des:de, conf:co, fecha:ed.fecha||"", c:"", d:"", estado:1, creado:ppNowISO(), log:[]};
      vzmLogCh(x, "q", "creado", null, v); if(metas){ vzmLogCh(x, "des", "creado", null, de); vzmLogCh(x, "conf", "creado", null, co); } if(x.fecha) vzmLogCh(x, "fecha", "creado", null, x.fecha);
      mem.reg.push(x); ed.id = x.id; }
    else {
      if(x.q!==v){ vzmLogCh(x, "q", "editado", x.q, v); x.q = v; }
      if(metas && x.des!==de){ vzmLogCh(x, "des", "cambiado", x.des, de); x.des = de; }
      if(metas && x.conf!==co){ vzmLogCh(x, "conf", "cambiado", x.conf, co); x.conf = co; }
      if((x.fecha||"")!==(ed.fecha||"")){ vzmLogCh(x, "fecha", x.fecha ? "cambiado" : "creado", x.fecha||null, ed.fecha||null); x.fecha = ed.fecha||""; }
      if(!x.tec) x.tec = tec;
    }
  } else if(x[st.k]!==v){ vzmLogCh(x, st.k, x[st.k] ? "editado" : "creado", x[st.k]||null, v); x[st.k] = v; }
  vzmPersist(); ed.draft = null; delete ed.des; delete ed.conf; delete ed.fecha;
  if(ed.modo==="nuevo" && ed.step<2){ ed.step++; tvToast("Guardado. Sigue con: "+p20Steps(tec)[ed.step].n); renderVisualizacion(); window.scrollTo(0, 0); return; }
  if(ed.modo==="editar"){ tvToast("Cambios guardados", "ok"); U.ed = null; renderVisualizacion(); window.scrollTo(0, 0); return; }
  U.recien = ed.id; U.ed = null; tvToast("Visualización completa", "ok");
  state.diarioModuleViewBySubtab["diarioSubtab:visualizacion"] = "resultados";
  renderVisualizacion();
  setTimeout(function(){ var r = document.getElementById("vzm-row-"+U.recien); if(r) r.scrollIntoView({behavior:"smooth", block:"center"}); }, 60);
};

/* ---- Evolución ---- */
vzmHistHTML = function(x){
  var S = p20Steps(p20Tec(x)), N = {q:S[0].n, c:S[1].n, d:S[2].n, des:"Cuánto lo deseo", conf:"Cuánto creo que puedo", fecha:"Fecha de cumplimiento", estado:"Estado"};
  return '<div class="pp-hist">'+x.log.slice().sort(function(p, q){ return p.f<q.f ? 1 : -1; }).map(function(l){
    var t = esc(N[l.campo]||l.campo)+': '+esc(VZM_TIPO[l.tipo]||l.tipo);
    if(l.campo==="des" || l.campo==="conf") t += l.antes==null ? ' «'+p20Pct(l.despues)+' %»' : ' ('+p20Pct(l.antes)+' % → '+p20Pct(l.despues)+' %)';
    else if(l.campo==="fecha") t += ' ('+(l.antes ? esc(p20Fecha(l.antes))+' → ' : '')+esc(p20Fecha(l.despues)||"sin fecha")+')';
    else if(l.campo==="estado") t += ' ('+esc(VZM_EST_LBL[l.antes-1]||"–")+' → '+esc(VZM_EST_LBL[l.despues-1]||"")+')';
    else if(l.tipo==="editado") t += '<br><span class="sub">Antes: «'+esc(ppCorto(l.antes))+'»<br>Ahora: «'+esc(ppCorto(l.despues))+'»</span>';
    else if(l.despues) t += ' «'+esc(ppCorto(l.despues))+'»';
    return '<div class="pp-hist-i"><b>'+ppFdt(l.f)+'</b> · '+t+'</div>';
  }).join('')+'</div>';
};
vzmColsHTML = function(){
  var U = vzmUi(), mem = vzmMem();
  var M = mem.reg.slice().sort(function(p, q){ return (p.id===U.recien ? -1 : q.id===U.recien ? 1 : 0) || (((p.estado||1)===3)-((q.estado||1)===3)) || (vzmUltimo(q)<vzmUltimo(p) ? -1 : 1); });
  var h = '<section class="card"><h3>Tus visualizaciones</h3><p class="sub">Cada una con su técnica, sus tres respuestas y su fecha.</p>';
  if(!M.length) return h+'<p class="sub">Aún no has registrado ninguna visualización.</p><button type="button" class="fz-link" data-diario-module-tab="registro">Ir a Registro '+iconSVG('chevronRight',13)+'</button></section>';
  M.forEach(function(x){
    var tec = p20Tec(x), T = VZM_TE[tec], S = p20Steps(tec), G = VZM_GRUPOS[T.g], nuevo = x.id===U.recien, est = x.estado||1;
    h += '<div class="pp-exp p20-row'+(nuevo?' is-new':'')+'" id="vzm-row-'+x.id+'">'+
      '<div class="p20-row-h"><span class="p20-tag" style="--c:'+G.col+'">'+esc(T.n)+'</span>'+(x.fecha ? '<span class="p20-when">'+iconSVG('calendar',13)+'Se cumple el '+esc(p20Fecha(x.fecha))+'</span>' : '')+'</div>'+
      '<div class="pp-cols">'+S.map(function(s, i){
      var cambios = x.log.filter(function(l){ return l.campo===s.k; }).sort(function(a, b){ return a.f<b.f ? -1 : 1; }), ult = cambios[cambios.length-1];
      if(U.colEd && U.colEd.id===x.id && U.colEd.k===s.k){
        var extra = '';
        if(i===0){
          if(p20Metas(tec)) extra += '<p class="fz-q">Cuánto lo deseas</p>'+tvPctHTML('id="vzm-cdes-'+x.id+'"', p20Pct(x.des), "Nada", "Muchísimo", "Cuánto lo deseas")+'<p class="fz-q">Cuánto crees que puedes</p>'+tvPctHTML('id="vzm-cconf-'+x.id+'"', p20Pct(x.conf), "Nada", "Totalmente", "Cuánto crees que puedes");
          extra += '<label class="p20-date"><span class="fz-q">Fecha de cumplimiento</span><input type="date" class="fz-input" id="vzm-cfecha-'+x.id+'" value="'+esc(x.fecha||"")+'"></label>';
        }
        return '<div class="pp-colc is-edit" style="border-top-color:'+s.col+'"><span class="pp-colk" style="color:'+s.col+'">'+esc(s.n)+'</span><textarea class="fz-input pp-ta" id="vzm-ce-'+x.id+'-'+s.k+'" rows="4">'+esc(x[s.k]||"")+'</textarea>'+extra+
          '<button type="button" class="btn primary" style="background:'+s.col+';border-color:'+s.col+'" data-vzm="cellsave:'+x.id+':'+s.k+'">Guardar</button><button type="button" class="fz-link" data-vzm="cellcancel:0">Cancelar</button></div>';
      }
      if(!x[s.k]){ var ok = vzmPasoListo(x, i); return '<div class="pp-colc is-empty"><span class="pp-colk">'+esc(s.n)+'</span>'+(ok ? 'Pendiente<br><button type="button" class="fz-link" data-vzm="celled:'+x.id+':'+s.k+'">Responder</button>' : '🔒 Se habilita al responder el paso anterior')+'</div>'; }
      return '<div class="pp-colc" style="border-top-color:'+s.col+'"><span class="pp-colk" style="color:'+s.col+'">'+esc(s.n)+'</span><p>'+esc(x[s.k])+'</p>'+
        (i===0 && x.des!=null ? '<div class="p20-mini"><span>Deseo</span><div class="fz-bar"><i style="width:'+p20Pct(x.des)+'%;background:'+vzmIntCol(x.des)+'"></i></div><b>'+p20Pct(x.des)+' %</b><span>Confianza</span><div class="fz-bar"><i style="width:'+p20Pct(x.conf)+'%;background:'+vzmIntCol(x.conf)+'"></i></div><b>'+p20Pct(x.conf)+' %</b></div>' : '')+
        (i===2 ? '<div class="fz-tags"><span class="fz-tag '+(est===3 ? 'is-fort' : est===2 ? 'is-eme' : 'is-des')+'">'+VZM_EST_LBL[est-1]+'</span></div>' : '')+
        '<p class="pp-cmeta">'+(cambios.length>1 ? (cambios.length-1)+' '+(cambios.length===2 ? 'cambio' : 'cambios')+' · último '+ppFdt(ult.f) : ult ? 'Escrito el '+ppFdt(ult.f) : '')+'</p>'+
        '<button type="button" class="fz-link" data-vzm="celled:'+x.id+':'+s.k+'">Editar</button></div>';
    }).join('')+'</div>'+
    (nuevo ? '<p class="pp-new">'+iconSVG('check',13)+' Acabas de completar esta visualización. Practícala con una de las meditaciones.</p>' : '')+
    (vzmCompleta(x) ? '<div class="p20-row-act"><button type="button" class="btn primary vzm-violet" data-vzm="p20med:0">'+iconSVG('play',14)+'<span>Practicar con una meditación</span></button>'+
      '<div class="fz-pair is-3 pp-est">'+VZM_EST_LBL.map(function(l, j){ return '<button type="button" class="fz-pair-b'+(est===j+1?' is-on':'')+'" data-vzm="est:'+x.id+':'+(j+1)+'">'+esc(l)+'</button>'; }).join('')+'</div></div>' : '')+
    '<div class="pp-links">'+
      '<button type="button" class="fz-link" data-vzm="thist:'+x.id+'">'+(U.histOpen[x.id] ? 'Ocultar' : 'Ver')+' historial ('+x.log.length+')</button>'+
      '<button type="button" class="fz-link is-danger" data-vzm="delreg:'+x.id+'">'+(U.delPend===x.id ? '¿Seguro? Pulsa otra vez' : 'Eliminar')+'</button>'+
    '</div>'+
    (U.histOpen[x.id] ? vzmHistHTML(x) : '')+
    '</div>';
  });
  return h+'<button type="button" class="fz-link" data-diario-module-tab="registro">Nueva visualización '+iconSVG('chevronRight',13)+'</button></section>';
};

/* ---- Tareas diarias: elegir una de las 4 meditaciones ---- */
function p20MedPickHTML(){
  var L = vzmActMeds().slice(0, 4);
  return '<section class="card p20-meds" id="p20-meds"><span class="fz-stepk">Tarea de hoy</span><h3>Elige una meditación y haz tu visualización</h3>'+
    '<p class="sub">Son las cuatro meditaciones de Visualización. Elige la que te pida el día y practícala ahora.</p><div class="p20-medg">'+
    L.map(function(g, i){ var n = (state.icpMeditationCounts && state.icpMeditationCounts[g.id] && state.icpMeditationCounts[g.id].count) || 0;
      return '<button type="button" class="p20-med" data-vzm="p20go:'+g.id+'"><span class="p20-med-n">'+(i+1)+'</span><b>'+esc(g.title)+'</b>'+
        '<span class="p20-med-m">'+iconSVG('clock',13)+(g.minutes||'')+' min'+(n ? ' · '+n+' '+(n===1?'vez':'veces') : '')+'</span><span class="p20-med-go">'+iconSVG('play',14)+'Empezar</span></button>'; }).join('')+
    '</div></section>';
}
vzmHoyHTML = (function(orig){ return function(){
  var h = orig.apply(this, arguments).replace(/<section class="card vzm-guided">[\s\S]*?<\/section>/, '');
  var i = h.indexOf('</section>');
  return i<0 ? p20MedPickHTML()+h : h.slice(0, i+10) + p20MedPickHTML() + h.slice(i+10);
}; })(vzmHoyHTML);

/* ---- Descripción ---- */
vzmDescripcionHTML = (function(orig){ return function(){
  return orig.apply(this, arguments)
    .replace(/<section class="card"><h3>Qué significan tus resultados<\/h3>[\s\S]*?<\/section>/, '')
    .replace('<div class="val-desc-grid">', '<div class="val-desc-grid p20-one">')
    .replace(/Mis técnicas/g, 'Técnicas').replace(/Ir a Resultados/g, 'Ir a Evolución').replace('<b>Resultados</b>', '<b>Evolución</b>')
    .replace('cuánto lo deseas y crees posible, de 0 a 10', 'cuánto lo deseas y crees posible, de 0 % a 100 %')
    .replace('Convierte una meta en un plan con el método WOOP: lo que visualizas', 'Elige una técnica y responde sus tres preguntas. Por ejemplo, con WOOP: lo que visualizas')
    .replace('En menos de un minuto: qué técnica practicaste', 'Elige una de las cuatro meditaciones y, en menos de un minuto, apunta qué técnica practicaste')
    .replace('la visualización guiada de 1 minuto y lo efectivo', 'tu historial y lo efectivo');
}; })(vzmDescripcionHTML);

/* ---- Acciones ---- */
vzmAct = (function(orig){ return function(a, b, c){
  var U = vzmUi();
  if(a==="p20tec"){ vzmSyncDraft(); if(U.ed && !U.ed.id){ U.ed.tec = b; } vzmRerender(); return; }
  if(a==="p20go"){ state.creenciasActividadSel = b; state.diarioModuleViewBySubtab["diarioSubtab:visualizacion"] = "actividades"; renderVisualizacion(); window.scrollTo(0, 0); return; }
  if(a==="p20med"){ state.diarioModuleViewBySubtab["diarioSubtab:visualizacion"] = "hoy"; renderVisualizacion(); setTimeout(function(){ var m = document.getElementById('p20-meds'); if(m) m.scrollIntoView({block:"start"}); }, 30); return; }
  if(a==="cellsave"){
    var x = vzmFind(b), ta = document.getElementById('vzm-ce-'+b+'-'+c), v = ((ta && ta.value) || "").trim(), si = VZM_MSTEP.findIndex(function(s){ return s.k===c; });
    if(!x) return orig(a, b, c);
    if(!v){ tvToast("Este campo no puede quedar vacío"); return; }
    if(!vzmPasoListo(x, si)){ tvToast("Completa antes el paso anterior"); return; }
    var cambio = false;
    if(x[c]!==v){ vzmLogCh(x, c, x[c] ? "editado" : "creado", x[c]||null, v); x[c] = v; cambio = true; }
    ["des","conf"].forEach(function(f){ var el = document.getElementById('vzm-c'+f+'-'+b); if(el && el.closest('.tv-pct').classList.contains('is-set')){ var n = (+el.value)/10; if(x[f]!==n){ vzmLogCh(x, f, "cambiado", x[f], n); x[f] = n; cambio = true; } } });
    var fe = document.getElementById('vzm-cfecha-'+b); if(fe && (x.fecha||"")!==(fe.value||"")){ vzmLogCh(x, "fecha", x.fecha ? "cambiado" : "creado", x.fecha||null, fe.value||null); x.fecha = fe.value||""; cambio = true; }
    if(cambio){ vzmPersist(); tvToast("Cambio guardado", "ok"); }
    U.colEd = null; vzmRerender(); return;
  }
  return orig(a, b, c);
}; })(vzmAct);
wireVisualizacionMod = (function(orig){ return function(){
  orig.apply(this, arguments);
  var root = document.querySelector('.vzm-page'); if(!root) return;
  root.querySelectorAll('[data-p20-pct]').forEach(function(r){
    function set(){ var U = vzmUi(); if(U.ed) U.ed[r.getAttribute('data-p20-pct')] = (+r.value)/10; }
    r.addEventListener('input', set); r.addEventListener('change', set); r.addEventListener('click', set);
  });
  var fe = root.querySelector('#p20-fecha'); if(fe) fe.addEventListener('change', function(){ var U = vzmUi(); if(U.ed) U.ed.fecha = fe.value || ""; });
  var hb = root.querySelector('[data-p20-help]');
  if(hb) hb.addEventListener('click', function(){ var p = document.getElementById('p20-ayuda'), open = p.hidden; p.hidden = !open; hb.setAttribute('aria-expanded', open); });
}; })(wireVisualizacionMod);

