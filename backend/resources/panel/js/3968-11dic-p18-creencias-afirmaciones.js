
/* ==== 11 dic · Parte 18: Creencias con afirmaciones en positivo ====
   - Test: cada creencia limitante se pregunta como afirmación positiva, de 0 % a 100 %.
   - Registro: todas las afirmaciones del test con su porcentaje, de menor a mayor.
   - Tareas diarias: se elige una afirmación del Registro y se trabaja con el ejercicio (cuestionario).
   - Ejercicios: cada creencia muestra el porcentaje de ejercicio hecho.
   Por dentro el test sigue guardando test.scores[id] de 0 a 10 como «cuánto limita»:
   nota = (100 − porcentaje) / 10. Así el historial y los test anteriores siguen valiendo. */
var P17_POS = {
  lim1:"Soy suficiente", lim2:"Soy capaz", lim3:"Tengo talento", lim4:"Merezco cosas buenas", lim5:"Soy inteligente",
  lim6:"Puedo cambiar", lim7:"Tengo algo valioso que ofrecer", lim8:"Acierto muchas veces y aprendo de mis errores",
  lim9:"El éxito también es posible para mí", lim10:"Puedo triunfar sin sacrificarlo todo", lim11:"Puedo desarrollar las capacidades que necesito",
  lim12:"Valgo aunque fracase", lim13:"Estoy a tiempo de empezar", lim14:"Puedo conseguir grandes resultados",
  lim15:"El dinero es una herramienta que puede hacer bien", lim16:"Puedo tener dinero y ser una persona generosa", lim17:"Puedo llegar a tener suficiente",
  lim18:"Soy capaz de generar riqueza", lim19:"Puedo ganar dinero sin dedicarle toda mi vida", lim20:"Merezco prosperar",
  lim21:"Puedo encontrar a alguien que me quiera", lim22:"Las relaciones pueden salir bien", lim23:"Puedo confiar en quien me demuestra que es de fiar",
  lim24:"Pueden quererme tal como soy", lim25:"Puedo estar bien sin pareja", lim26:"El amor puede vivirse sin sufrimiento",
  lim27:"Puedo sentirme a salvo en el mundo", lim28:"Hay personas en las que se puede confiar", lim29:"Existen oportunidades para mí",
  lim30:"Puedo avanzar colaborando con otras personas", lim31:"Puedo hacer algo ante lo que me parece injusto",
  lim32:"A mi edad puedo seguir aprendiendo y cambiando", lim33:"Puedo aprender cosas nuevas", lim34:"Mis capacidades pueden mejorar",
  lim35:"Puedo ser diferente de como he sido", lim36:"Tengo disciplina", lim37:"Puedo cambiar mis hábitos"
};
function p17Pos(it){ return (it && P17_POS[it.id]) || (it ? it.texto : ""); }
function p17Items(){ var out = []; crmCats().forEach(function(cat){ cat.items.forEach(function(it){ out.push(it); }); }); return out; }
function p17P(v){ return Math.max(0, Math.min(100, Math.round(100 - v*10))); }
function p17Scores(){ var s = crmTestScores(); if(Object.keys(s).length) return s; var h = crmTestHist(); return h.length ? h[h.length-1].scores : {}; }
function p17CreBySrc(id){ return crmMem().mis.find(function(c){ return String(c.src)===String(id); }) || null; }
function p17Item(c){ return c && c.src && typeof tvSugerenciaById==="function" ? tvSugerenciaById(c.src) : null; }
/* Título para mostrar una creencia del Registro: la afirmación si viene del test, o su texto. */
function p17Name(c){ var it = p17Item(c); return it ? p17Pos(it) : c.texto; }
/* Porcentaje de ejercicio hecho con una creencia: cada pregunta respondida suma. */
function p17Prog(cid){
  var d = crmCqD(cid), n = d ? crmCqCount(d) : 0;
  if(n) return Math.round(n*100/CRM_CQ.length);
  return crmCqRounds(cid).length ? 100 : 0;
}
function p17ProgTag(cid){
  var p = p17Prog(cid);
  return !p ? '' : p>=100 ? '<span class="fz-tag is-fort">Ejercicio terminado</span>' : '<span class="fz-tag is-eme">Ejercicio '+p+' %</span>';
}
function p17Bar(p, col){ return '<div class="fz-bar p17-bar"><i style="width:'+p+'%;background:'+col+'"></i></div>'; }

/* ---- Test ---- */
crmTestHistHTML = function(){
  var hist = crmTestHist().slice().reverse();
  return '<section class="card crm-thist"><h3>Tu historial de tests</h3><p class="sub">Cada vez que guardas el test queda aquí. Si tu identificación media sube y bajan las afirmaciones por fortalecer, vas avanzando.</p><ul>'+
    hist.map(function(t, i){ var st = crmTestStats(t.scores), prev = hist[i+1] ? crmTestStats(hist[i+1].scores) : null, a = p17P(st.avg), d = prev ? a - p17P(prev.avg) : null;
      return '<li><span class="crm-hist-d">'+esc(fzFDate(t.date))+'</span><span>Media <b>'+a+' %</b> · <b>'+st.lim+'</b> por fortalecer · '+st.n+' respondidas</span>'+
        (d!==null ? '<span class="crm-delta '+(d>0?'is-good':d<0?'is-bad':'')+'">'+(d>0 ? '▲ '+d+' puntos' : d<0 ? '▼ '+(-d)+' puntos' : '=')+'</span>' : '<span class="crm-delta">Primer test</span>')+'</li>'; }).join('')+'</ul></section>';
};
crmTestHTML = function(){
  var sc = crmTestScores(), tot = crmTestTotal(), nn = crmTestN(), open = state.crmCatOpen || null, hist = crmTestHist();
  var h = '<section class="card"><span class="fz-stepk">Test · '+(hist.length ? 'puedes repetirlo cuando quieras' : 'antes de empezar')+'</span><h3>¿Cuánto te identificas con cada afirmación?</h3>'+
    '<p class="sub">Verás '+tot+' afirmaciones. En cada una, mueve la barra entre 0 % y 100 % según cuánto la crees de verdad hoy. Las que puntúes más bajo son las que más conviene trabajar. Al terminar, pulsa «Guardar test».</p>'+
    '<ul class="p17-esc"><li><b>0 %</b> No me identifico en absoluto con la afirmación.</li><li><b>100 %</b> Me identifico plenamente con la afirmación.</li></ul>'+
    '<div class="crm-tbar"><div class="crm-tbar-in" id="p17-tbar" style="width:'+(tot ? Math.round(nn*100/tot) : 0)+'%"></div></div><p class="sub" style="margin-top:6px;" id="p17-tn">'+nn+' de '+tot+' respondidas</p></section>';
  if(hist.length) h += crmTestHistHTML();
  crmCats().forEach(function(cat){
    h += '<section class="card"><div class="fz-dom">'+esc(cat.titulo.replace(/^Creencias sobre /, "Sobre "))+'</div><div class="crm-test">'+cat.items.map(function(it){
      var has = sc[it.id]!==undefined, v = has ? p17P(sc[it.id]) : 50, isO = open===String(it.id), qid = 'p17-q-'+it.id;
      return '<div class="crm-ti p17-ti'+(has?' is-done':'')+'"><div class="crm-ti-h"><b id="'+qid+'">«'+esc(p17Pos(it))+'» <small class="p16-exp">(Mide la creencia limitante «'+esc(it.texto)+'».)</small></b></div>'+
        '<div class="p17-rng"><input type="range" min="0" max="100" step="1" value="'+v+'" data-p17-r="'+esc(it.id)+'" aria-labelledby="'+qid+'" style="--p:'+v+'%"><output class="p17-num">'+(has ? v+' %' : '—')+'</output></div>'+
        '<div class="p17-ends" aria-hidden="true"><span>0 % · Nada</span><span>50 %</span><span>100 % · Plenamente</span></div>'+
        '<button type="button" class="fz-link" data-crm="cat:'+esc(it.id)+'" aria-expanded="'+isO+'">'+(isO ? 'Ocultar' : 'De dónde viene y cómo cuestionarla')+' '+iconSVG(isO?'chevronDown':'chevronRight',13)+'</button>'+
        (isO ? '<div class="crm-ci-b">'+TV_SUG_FIELDS.filter(function(f){ return it[f[0]]; }).map(function(f){ return '<p><b>'+esc(f[1])+':</b> '+esc(it[f[0]])+'</p>'; }).join('')+'</div>' : '')+'</div>';
    }).join('')+'</div></section>';
  });
  h += '<section class="card crm-tsave"><h3>Guardar el test</h3><p class="sub"><span id="p17-tsub">'+(nn<tot ? 'Llevas '+nn+' de '+tot+'. Puedes guardarlo aunque no hayas respondido todas.' : 'Has respondido las '+tot+'.')+'</span> Se guarda con la fecha de hoy. Después verás todas tus afirmaciones ordenadas en el Registro.</p>'+
    '<div class="crm-acts"><button type="button" class="btn primary" data-crm="tsave:0"'+(nn ? '' : ' disabled')+'>'+iconSVG('check',15)+'<span>Guardar test</span></button>'+
    (nn ? '<button type="button" class="btn" data-diario-module-tab="mis">Ver mi Registro</button>' : '')+
    (hist.length && nn ? '<button type="button" class="btn" data-crm="treset:0">Empezar de cero</button>' : '')+'</div></section>';
  return h;
};
/* La barra se guarda sin volver a pintar la página, para no perder el foco ni la posición. */
function p17WireTest(root){
  root.querySelectorAll('[data-p17-r]').forEach(function(r){
    var out = r.parentNode.querySelector('.p17-num'), box = r.closest('.p17-ti');
    function show(){ r.style.setProperty('--p', r.value+'%'); if(out) out.textContent = r.value+' %'; }
    function commit(){
      var m = crmMem(), id = r.getAttribute('data-p17-r'); m.test = m.test || {scores:{}}; m.test.scores = m.test.scores || {};
      m.test.scores[id] = (100 - (+r.value))/10; m.test.date = fzToday(); crmPersistSoon(); show();
      if(box) box.classList.add('is-done');
      var nn = crmTestN(), tot = crmTestTotal(), a = document.getElementById('p17-tn'), b = document.getElementById('p17-tbar'), c = document.getElementById('p17-tsub'), s = root.querySelector('[data-crm="tsave:0"]');
      if(a) a.textContent = nn+' de '+tot+' respondidas';
      if(b) b.style.width = (tot ? Math.round(nn*100/tot) : 0)+'%';
      if(c) c.textContent = nn<tot ? 'Llevas '+nn+' de '+tot+'. Puedes guardarlo aunque no hayas respondido todas.' : 'Has respondido las '+tot+'.';
      if(s) s.disabled = !nn;
    }
    r.addEventListener('input', show);
    r.addEventListener('change', commit);
    r.addEventListener('click', commit);   /* tocar la barra sin moverla también cuenta como respuesta */
  });
}

/* ---- Registro ---- */
function p17RegRows(limit){
  var sc = p17Scores(), rows = [];
  p17Items().forEach(function(it){ if(sc[it.id]===undefined) return; var c = p17CreBySrc(it.id); rows.push({it:it, c:c, pct:p17P(sc[it.id]), prog:c ? p17Prog(c.id) : 0}); });
  rows.sort(function(a, b){ return a.pct - b.pct; });
  return limit ? rows.slice(0, limit) : rows;
}
function p17RowHTML(x, compact){
  var key = x.c ? 'c:'+x.c.id : 's:'+x.it.id, name = x.it ? p17Pos(x.it) : x.c.texto, prog = x.c ? p17Prog(x.c.id) : 0;
  return '<li class="p17-row"><div class="p17-row-t"><b>«'+esc(name)+'»</b>'+(x.it ? '<small class="p16-exp">(Creencia limitante: «'+esc(x.it.texto)+'».)</small>' : '')+
      (x.c && !compact ? '<div class="fz-tags">'+p17ProgTag(x.c.id)+'</div>' : '')+'</div>'+
    (x.pct===null || x.pct===undefined ? '<span class="p17-pct is-na">—</span>' : '<div class="p17-row-b">'+p17Bar(x.pct, crmPctCol(x.pct))+'<b class="p17-pct" style="color:'+crmPctCol(x.pct)+'">'+x.pct+' %</b></div>')+
    '<div class="p17-row-a"><button type="button" class="btn'+(prog>0 && prog<100 ? ' primary' : '')+'" data-crm="p17work:'+key+'">'+(prog>=100 ? 'Repasar' : prog>0 ? 'Continuar · '+prog+' %' : 'Trabajar')+'</button>'+
      (x.c && !compact ? '<button type="button" class="fz-link" data-crm="sel:'+x.c.id+'">Ver ficha</button>' : '')+'</div></li>';
}
crmMisHTML = function(){
  if(state.crmNew) return crmNuevaHTML();
  if(state.crmSel && crmCre(state.crmSel)) return crmFichaHTML(crmCre(state.crmSel));
  var m = crmMem(), rows = p17RegRows(), tot = crmTestTotal(), propias = m.mis.filter(function(c){ return !p17Item(c); });
  var h = '<section class="card"><div class="row between" style="gap:12px;flex-wrap:wrap;align-items:flex-end;"><div><h3>Registro</h3><p class="sub">Todas las afirmaciones del test con tu porcentaje, de menor a mayor. Las primeras son las que menos crees hoy: son las que más conviene trabajar.</p></div>'+
    '<div class="row" style="gap:8px;"><button type="button" class="btn" data-diario-module-tab="test">'+(rows.length ? 'Repetir el test' : 'Hacer el test')+'</button><button type="button" class="btn" data-crm="nueva:0">'+iconSVG('plus',15)+'<span>Escribir la mía</span></button></div></div></section>';
  if(!rows.length) h += '<section class="card val-empty">'+iconSVG('sparkles',30)+'<h3>Aún no has hecho el test</h3><p class="sub">Responde el test de '+tot+' afirmaciones. Aquí las verás ordenadas con su porcentaje.</p><button type="button" class="btn primary" data-diario-module-tab="test">Hacer el test</button></section>';
  else h += '<section class="card"><ol class="p17-list">'+rows.map(function(x){ return p17RowHTML(x); }).join('')+'</ol>'+
    (rows.length<tot ? '<p class="sub p17-falta">Te faltan '+(tot-rows.length)+' afirmaciones por responder. <button type="button" class="fz-link" data-diario-module-tab="test">Completar el test '+iconSVG('chevronRight',13)+'</button></p>' : '')+'</section>';
  if(propias.length) h += '<section class="card"><h3>Tus creencias propias</h3><p class="sub">Las que escribiste tú. No tienen porcentaje del test.</p><ol class="p17-list">'+propias.map(function(c){ return p17RowHTML({c:c, it:null, pct:null}); }).join('')+'</ol></section>';
  return h;
};

/* ---- Tareas diarias ---- */
function p17Sel(){
  var id = state.p17Cre; if(id && crmCre(id)) return id;
  id = crmCqCur(); return id && crmCre(id) ? id : null;
}
function p17HoyHTML(){
  var m = crmMem(), rows = p17RegRows(), sel = p17Sel(), C = sel ? crmCre(sel) : null, h = '';
  if(!rows.length && !m.mis.length) return '<section class="card"><span class="fz-stepk">Tarea de hoy</span><h3>Elige una afirmación para trabajar</h3><p class="sub">Primero haz el test. Después podrás elegir aquí cualquier afirmación de tu Registro y empezar su ejercicio.</p><button type="button" class="btn primary" data-diario-module-tab="test">Hacer el test</button></section>';
  if(C){
    var it = p17Item(C), p = p17Prog(sel), d = crmCqD(sel), n = d ? crmCqCount(d) : 0;
    h += '<section class="card p17-work"><span class="fz-stepk">Tarea de hoy</span><h3>Estás trabajando: «'+esc(p17Name(C))+'»</h3>'+
      (it ? '<p class="sub">(Creencia limitante: «'+esc(it.texto)+'».)</p>' : '')+
      '<div class="p17-prog"><div class="p17-prog-h"><span>Ejercicio</span><b>'+p+' %</b></div>'+p17Bar(p, '#7A56C8')+
        '<p class="sub">'+(p>=100 ? 'Ejercicio terminado. Puedes hacer otra ronda cuando quieras.' : n ? 'Llevas '+n+' de '+CRM_CQ.length+' preguntas. Puedes seguir donde lo dejaste.' : 'Son '+CRM_CQ.length+' preguntas, una a una. Cada respuesta suma. Puedes parar y seguir otro día.')+'</p></div>'+
      '<div class="crm-acts"><button type="button" class="btn primary" data-crm="'+(p>=100 && !n ? 'cqnew:'+sel : 'cqcre:'+sel)+'">'+iconSVG('play',14)+'<span>'+(p>=100 && !n ? 'Hacer otra ronda' : n ? 'Continuar el ejercicio' : 'Empezar el ejercicio')+'</span></button>'+
        '<button type="button" class="btn" data-crm="sel:'+sel+'">Ver su ficha</button></div></section>';
  }
  /* Lista para elegir: primero las que tienen el ejercicio a medias; después, de menor a mayor porcentaje. */
  var list = rows.filter(function(x){ return !x.c || x.c.id!==sel; });
  list.sort(function(a, b){ var pa = a.prog>0 && a.prog<100 ? 0 : 1, pb = b.prog>0 && b.prog<100 ? 0 : 1; return pa-pb || a.pct-b.pct; });
  var propias = m.mis.filter(function(c){ return !p17Item(c) && c.id!==sel; }), all = state.p17All, show = all ? list : list.slice(0, 6);
  if(list.length || propias.length){
    h += '<section class="card"><h3>'+(C ? 'Elegir otra afirmación' : 'Elige una afirmación para trabajar')+'</h3><p class="sub">Salen de tu Registro. Arriba, las que tienes a medias y las que menos crees hoy.</p><ol class="p17-list is-compact">'+
      show.map(function(x){ return p17RowHTML(x, true); }).join('')+(all || !list.length ? propias.map(function(c){ return p17RowHTML({c:c, it:null, pct:null}, true); }).join('') : '')+'</ol>'+
      (list.length>show.length || (!all && propias.length && list.length) ? '<button type="button" class="fz-link" data-crm="p17all:1">Ver todas ('+(list.length+propias.length)+') '+iconSVG('chevronDown',13)+'</button>' : '')+'</section>';
  }
  return h;
}
crmHoyHTML = (function(orig){ return function(){
  /* El día del programa de 90 días va primero, como antes; después la tarea y el registro diario. */
  var sel = p17Sel();
  if(sel && crmCre(sel).estado!=="transformada" && !(state.crmCk && state.crmCk.id===sel && (state.crmCk.v!==null || state.crmCk.ev))) state.crmCk = {id:sel, v:null, n:null, ev:""};
  var all = orig(), ck = crmCheckinHTML(), head = all.slice(-ck.length)===ck ? all.slice(0, all.length-ck.length) : '';
  return head + p17HoyHTML() + (crmMem().mis.length ? ck : '');
}; })(crmHoyHTML);

/* ---- Ejercicios: resumen de lo que está a medias ---- */
function p17EjResumenHTML(){
  var m = crmMem(), cur = crmCqCur(), rows = m.mis.map(function(c){ return {c:c, p:p17Prog(c.id)}; }).filter(function(x){ return x.p>0; });
  if(!rows.length) return '';
  rows.sort(function(a, b){ return (a.p>=100)-(b.p>=100) || b.p-a.p; });
  var pend = rows.filter(function(x){ return x.p<100; }).length;
  return '<section class="card"><h3>Tus ejercicios</h3><p class="sub">'+(pend ? 'Tienes '+pend+' '+(pend===1?'ejercicio sin terminar':'ejercicios sin terminar')+'. Cada pregunta respondida suma.' : 'No tienes ejercicios a medias.')+'</p><ol class="p17-list is-compact">'+
    rows.map(function(x){ var it = p17Item(x.c), on = x.c.id===cur;
      return '<li class="p17-row'+(on?' is-on':'')+'"><div class="p17-row-t"><b>«'+esc(p17Name(x.c))+'»</b>'+(it ? '<small class="p16-exp">(Creencia limitante: «'+esc(it.texto)+'».)</small>' : '')+'</div>'+
        '<div class="p17-row-b">'+p17Bar(x.p, x.p>=100 ? '#2f7d4f' : '#7A56C8')+'<b class="p17-pct">'+x.p+' %</b></div>'+
        '<div class="p17-row-a">'+(x.p>=100 ? '<span class="fz-tag is-fort">Terminado</span>' : '<span class="fz-tag is-eme">Sin terminar</span>')+
          (on ? '' : '<button type="button" class="btn" data-crm="cqcre:'+x.c.id+'">'+(x.p>=100 ? 'Abrir' : 'Continuar')+'</button>')+'</div></li>'; }).join('')+'</ol></section>';
}
crmCqHTML = (function(orig){ return function(){
  if(!crmMem().mis.length){ crmCqCss();
    return '<section class="card val-hero"><span class="fz-stepk">Ejercicios · '+CRM_CQ.length+' preguntas · 4 etapas</span><h2 class="val-hero-t">Ejercicio de creencias</h2>'+
      '<p>Una sola guía para trabajar una creencia de principio a fin: descubrir qué crees y por qué, cuestionar si es cierto, construir una interpretación más precisa y actuar para comprobarla.</p>'+
      '<div class="em-msg"><p style="margin:0 0 8px;">Para empezar, elige en Tareas diarias la afirmación de tu Registro que quieres trabajar.</p><button type="button" class="btn primary" data-diario-module-tab="hoy">Ir a Tareas diarias</button></div></section>'; }
  return p17EjResumenHTML() + orig();
}; })(crmCqHTML);
crmEjerciciosHTML = function(){ return crmCqHTML(); };

/* ---- Descripción ---- */
crmDescripcionHTML = function(){
  function step(n, t, d, btns){ return '<li class="fz-step"><span class="val-step-n">'+n+'</span><div><b>'+esc(t)+'</b><p class="sub">'+esc(d)+'</p>'+btns+'</div></li>'; }
  function go(tab, label){ return '<button type="button" class="fz-link" data-diario-module-tab="'+tab+'">'+esc(label)+' '+iconSVG('chevronRight',13)+'</button>'; }
  var started = crmTestHist().length>0;
  return '<section class="card val-hero">'+
      '<h2 class="val-hero-t">Lo que crees decide lo que haces</h2>'+
      '<p>Tus creencias son las gafas con las que miras tu vida. Algunas te ayudan; otras te frenan sin que lo notes. Este sistema te ayuda a descubrirlas, cuestionarlas con pruebas, construir creencias nuevas y realistas, y ponerlas a prueba en la vida real, que es lo que de verdad las cambia.</p>'+
      '<div class="val-hero-stats"><div><b>'+crmTestTotal()+'</b><span>afirmaciones en el test</span></div><div><b>'+CRM_CQ.length+'</b><span>preguntas en el ejercicio</span></div><div><b>90</b><span>días de programa</span></div></div>'+
      '<button type="button" class="btn primary" data-diario-module-tab="'+(started ? 'hoy' : 'test')+'">'+iconSVG('play',14)+'<span>'+(started ? 'Seguir' : 'Empezar por el test')+'</span></button>'+
    '</section>'+
    '<div class="val-desc-grid">'+
      '<section class="card p17-que"><h3>¿Qué vas a hacer?</h3><ol class="fz-steps">'+
        step(1, "Completa el test de tus creencias.", "Identifica las creencias que hoy están presentes en tu vida y descubre qué tan arraigadas están en ti.", go("test", "Ir al test"))+
        step(2, "Consulta tu registro de creencias.", "Podrás visualizar todas tus creencias, clasificadas de mayor a menor según su nivel de arraigo. Así sabrás cuáles tienen mayor influencia en tu forma de pensar, sentir y actuar.", go("mis", "Ir al Registro"))+
        step(3, "Elige una creencia para trabajar.", "Desde el apartado de Tareas podrás seleccionar la creencia en la que deseas trabajar. Esta se vinculará automáticamente con tu registro y te permitirá comenzar el ejercicio correspondiente.", go("hoy", "Ir a Tareas diarias"))+
        step(4, "Realiza el ejercicio a tu propio ritmo.", "Puedes completar el ejercicio en una sola sesión o dividirlo en varios momentos y retomarlo cuando quieras. Lo importante es avanzar en el proceso de transformación.", go("ejercicios", "Ir a Ejercicios"))+
        step(5, "Complementa tu proceso de transformación.", "Apóyate en el curso de creencias disponible en el ICP y en las meditaciones recomendadas. Estos recursos te ayudarán a profundizar en tu autoconocimiento y fortalecer el trabajo que estás realizando.", go("actividades", "Ir a Meditaciones")+'<button type="button" class="fz-link" data-tv-go="icp">Ir al ICP '+iconSVG('chevronRight',13)+'</button>')+
      '</ol><p class="em-msg p17-rec"><b>Recuerda:</b> transformar una creencia no consiste únicamente en cambiar lo que piensas, sino en comprender por qué lo piensas y empezar a construir una nueva forma de verte a ti mismo y relacionarte con el mundo.</p></section>'+
      '<section class="card pdm-faq"><h3>Preguntas para entender tus creencias</h3>'+CRM.faq.map(function(f){ return '<details><summary>'+esc(f.q)+'</summary><p>'+esc(f.a)+'</p></details>'; }).join('')+'</section>'+
      '<section class="card"><h3>Lo que esto no es</h3><ul class="val-list">'+CRM.noes.map(function(x){ return '<li>'+esc(x)+'</li>'; }).join('')+'</ul></section>'+
      '<section class="card"><h3>Antes de empezar</h3><ul class="val-list is-muted">'+
        '<li>Es una herramienta para conocerte, no un tratamiento psicológico.</li>'+
        '<li>Si una creencia está ligada a un trauma o a una depresión o ansiedad intensas, trabájala con un profesional.</li>'+
        '<li>Si lo estás pasando mal, habla con un profesional. Si en algún momento piensas en hacerte daño, llama al <b>024</b> (gratuito, 24 horas). En una emergencia, al <b>112</b>.</li>'+
      '</ul></section>'+
    '</div>';
};

/* ---- Acciones ---- */
crmAct = (function(orig){ return function(a, b, c){
  if(a==="p17all"){ state.p17All = true; crmRerender(); return; }
  if(a==="p17work"){
    var m = crmMem(), C = null;
    if(b==="c") C = crmCre(c);
    else { C = p17CreBySrc(c);
      if(!C){ var it = tvSugerenciaById(c); if(!it) return;
        C = {id:crmUid(), texto:it.texto, cat:it.cat, src:String(it.id), cree0:null, imp:3, nueva:"", nueva0:null, estado:"activa", resp:{}, log:[], created:nowISO()};
        m.mis.push(C); crmPersist(); } }
    if(!C) return;
    state.p17Cre = C.id; state.crmCqCre = C.id; state.crmCqDone = null; state.crmCqF = null; state.crmSel = null; state.crmNew = null; state.p17All = false;
    state.crmCk = C.estado!=="transformada" ? {id:C.id, v:null, n:null, ev:""} : state.crmCk;
    if(crmView()!=="hoy") return crmGo("hoy");
    crmRerender(); window.scrollTo(0, 0); return;
  }
  if(a==="cqcre" || a==="cqnew") state.p17Cre = b;
  if(a==="cksel") state.p17Cre = b;
  if(a==="tsave"){ var r = orig(a, b, c); if(crmTestHist().length && crmView()==="test") return crmGo("mis"); return r; }
  return orig(a, b, c);
}; })(crmAct);
wireCreenciasMod = (function(orig){ return function(){
  var r = orig.apply(this, arguments), root = document.querySelector('.crm-page');
  if(root) p17WireTest(root);
  return r;
}; })(wireCreenciasMod);

/* ==== 12 dic · Las meditaciones ya no se cortan ====
   El refresco automático de datos (cada 15 s) volvía a pintar la página y sustituía el reproductor:
   el audio sonaba unos segundos y se callaba, y los vídeos grandes no llegaban a cargar.
   Ahora, mientras haya un vídeo o audio empezado en pantalla, el refresco automático espera. */
document.addEventListener('play', function(e){ var m = e.target; if(m && m.setAttribute) m.setAttribute('data-tv-started', '1'); }, true);
function tvMediaBusy(){
  var list = document.querySelectorAll('#main video, #main audio, .icr-pnl video, .icr-pnl audio, [data-p14-media]');
  for(var i=0; i<list.length; i++){
    var m = list[i];
    if(m.ended) continue;
    if(!m.paused || m.hasAttribute('data-tv-started') || m.currentTime > 0) return true;
  }
  return false;
}
tvRenderAllKeep = (function(orig){ return function(){
  if(tvMediaBusy()){ state.tvRenderPending = true; return; }
  state.tvRenderPending = false;
  return orig.apply(this, arguments);
}; })(tvRenderAllKeep);
document.addEventListener('ended', function(e){
  var m = e.target; if(!m || !m.tagName || !/^(VIDEO|AUDIO)$/.test(m.tagName)) return;
  m.removeAttribute('data-tv-started');
}, true);

/* ==== 12 dic · Barra de porcentaje para toda la app ====
   tvPctHTML(atributos, valor 0–100 o null, texto a la izquierda, texto a la derecha, etiqueta accesible)
   pinta una barra de 0 % a 100 %. Mientras no se toca, muestra «—» y no cuenta como respondida. */
function tvPctHTML(attrs, v, lo, hi, label){
  var has = v!=null && v!=="" && !isNaN(v), val = has ? Math.max(0, Math.min(100, Math.round(+v))) : 50;
  return '<div class="tv-pct'+(has?' is-set':'')+'"><div class="tv-pct-row"><input type="range" min="0" max="100" step="1" value="'+val+'" '+attrs+(label ? ' aria-label="'+esc(label)+'"' : '')+' style="--p:'+val+'%"><output>'+(has ? val+' %' : 'Sin responder')+'</output></div>'+
    '<div class="tv-pct-ends" aria-hidden="true"><span>0 %'+(lo ? ' · '+esc(lo) : '')+'</span><span>50 %</span><span>100 %'+(hi ? ' · '+esc(hi) : '')+'</span></div></div>';
}
function tvPctShow(r){
  var box = r.closest('.tv-pct'); if(!box) return;
  box.classList.add('is-set'); r.style.setProperty('--p', r.value+'%');
  var o = box.querySelector('output'); if(o) o.textContent = r.value+' %';
}
['input','change','click'].forEach(function(ev){
  document.addEventListener(ev, function(e){ var r = e.target; if(r && r.type==="range" && r.closest && r.closest('.tv-pct')) tvPctShow(r); }, true);
});

