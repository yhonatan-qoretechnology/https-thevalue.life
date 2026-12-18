/* ==== 16 dic · Tareas diarias › Creencias: rediseño UX/UI ====
   Mismos datos y mismas acciones (config/creencias), con otra forma de verlos:
   - Test: los 6 ámbitos como apartados plegables, filas compactas, información en un desplegable que no mueve
     la página y barra de guardado siempre visible.
   - Registro → «Tu mapa de creencias»: media por ámbito (y cambio respecto al test anterior), las tres
     afirmaciones por las que conviene empezar y el resto en tres grupos: por fortalecer, en camino y fortalezas.
   - Tareas diarias: tres pasos visibles (elegir, ejercicio y registro diario), la afirmación en grande,
     barras de 0 a 100 % en lugar de 11 botones y un «banco de pruebas» con todo lo que ya demostraste.
   - Evaluación: el mapa por ámbito comparando tu primer test con el último. */

function cvAmbitos(scores){
  return crmCats().map(function(cat){
    var vals = cat.items.map(function(it){ return scores && scores[it.id]!==undefined ? p17P(scores[it.id]) : null; }).filter(function(v){ return v!==null; });
    return {id:cat.id || cat.titulo, n:cat.titulo.replace(/^Creencias sobre /, "").replace(/^./, function(c){ return c.toUpperCase(); }), total:cat.items.length, resp:vals.length, avg:vals.length ? Math.round(vals.reduce(function(a, b){ return a+b; }, 0)/vals.length) : null};
  });
}
function cvBar(p, col){ return '<span class="vs-bar"><i style="width:'+Math.max(0, Math.min(100, p||0))+'%;background:'+col+'"></i></span>'; }
function cvRing(p, size, col, inner){
  var r = 44, c = 2*Math.PI*r;
  return '<span class="cv-ring" style="--s:'+size+'px"><svg viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="50" r="'+r+'" class="cv-ring-t"/><circle cx="50" cy="50" r="'+r+'" class="cv-ring-a" stroke="'+col+'" stroke-dasharray="'+(Math.max(0, Math.min(100, p))/100*c).toFixed(1)+' '+c.toFixed(1)+'" transform="rotate(-90 50 50)"/></svg><b>'+inner+'</b></span>';
}
function cvPasos(view){
  var P = [["test","Test"],["mis","Registro"],["hoy","Tareas diarias"],["ejercicios","Ejercicio"],["resultados","Evaluación"]];
  return '<ol class="vs-steps cv-steps" aria-label="Cómo funciona">'+P.map(function(p, i){ return '<li class="'+(p[0]===view ? 'is-cur' : '')+'"><button type="button" data-diario-module-tab="'+p[0]+'"><span>'+(i+1)+'</span>'+p[1]+'</button></li>'; }).join('')+'</ol>';
}

/* ---------- Test ---------- */
crmTestHTML = function(){
  var sc = crmTestScores(), tot = crmTestTotal(), nn = crmTestN(), hist = crmTestHist(), A = cvAmbitos(sc), firstOpen = -1;
  A.forEach(function(a, i){ if(firstOpen<0 && a.resp<a.total) firstOpen = i; });
  var h = cvPasos('test') + '<section class="card vs-hero"><span class="fz-stepk">Test · '+tot+' afirmaciones en '+A.length+' ámbitos</span><h2 class="val-hero-t">¿Cuánto crees hoy cada afirmación?</h2>'+
    '<p>Mueve cada barra según cuánto te identificas de verdad, no cuánto te gustaría. Las que salgan más bajas son las que más conviene trabajar.</p>'+
    '<div class="cv-legend"><span><b>0 %</b> No me identifico</span><span><b>100 %</b> Me identifico plenamente</span></div></section>';
  crmCats().forEach(function(cat, ci){
    var a = A[ci];
    h += '<details class="card cv-amb"'+(ci===(firstOpen<0 ? 0 : firstOpen) ? ' open' : '')+' data-cv-amb="'+ci+'"><summary><span class="cv-amb-t"><b>'+esc(a.n)+'</b><span class="sub"><span class="cv-amb-n">'+a.resp+'</span> de '+a.total+' respondidas</span></span>'+
      '<span class="cv-amb-p">'+(a.avg!==null ? a.avg+' %' : '')+'</span>'+iconSVG('chevronDown',16)+'</summary><div class="cv-amb-b">'+
      cat.items.map(function(it){
        var has = sc[it.id]!==undefined, v = has ? p17P(sc[it.id]) : 50, qid = 'p17-q-'+it.id;
        var info = TV_SUG_FIELDS.filter(function(f){ return it[f[0]]; });
        return '<div class="crm-ti p17-ti cv-ti'+(has ? ' is-done' : '')+'"><div class="cv-ti-h"><b id="'+qid+'">'+esc(p17Pos(it))+'</b>'+
            '<details class="cv-info"><summary aria-label="Más información">'+iconSVG('book',14)+'<span>De dónde viene</span></summary><div class="cv-info-b"><p class="sub">Mide la creencia limitante «'+esc(it.texto)+'».</p>'+
            info.map(function(f){ return '<p><b>'+esc(f[1])+':</b> '+esc(it[f[0]])+'</p>'; }).join('')+'</div></details></div>'+
          '<div class="p17-rng cv-rng"><input type="range" min="0" max="100" step="1" value="'+v+'" data-p17-r="'+esc(it.id)+'" aria-labelledby="'+qid+'" style="--p:'+v+'%"><output class="p17-num">'+(has ? v+' %' : '—')+'</output></div></div>';
      }).join('')+'</div></details>';
  });
  h += '<div class="vs-savebar cv-savebar"><div class="cv-sb-p"><b id="p17-tn">'+nn+' de '+tot+' respondidas</b><span class="vs-bar"><i id="p17-tbar" style="width:'+(tot ? Math.round(nn*100/tot) : 0)+'%"></i></span></div>'+
    (hist.length && nn ? '<button type="button" class="btn" data-crm="treset:0">Empezar de cero</button>' : '')+
    '<button type="button" class="btn primary" data-crm="tsave:0"'+(nn ? '' : ' disabled')+'>'+iconSVG('check',15)+'<span>Guardar test</span></button></div>';
  if(hist.length){
    h += '<details class="card cv-hist"><summary><b>Tu historial de tests ('+hist.length+')</b>'+iconSVG('chevronDown',16)+'</summary>'+
      (hist.length>1 ? vsLineSVG(hist.map(function(t){ return {l:fzFDate(t.date), y:p17P(crmTestStats(t.scores).avg)}; }), 0) : '')+
      '<ul class="vs-hist">'+hist.slice().reverse().map(function(t){ var st = crmTestStats(t.scores); return '<li><span>'+esc(fzFDate(t.date))+'</span><b>'+p17P(st.avg)+' %</b><span class="sub">'+st.lim+' por fortalecer · '+st.n+' respondidas</span></li>'; }).join('')+'</ul></details>';
  }
  return h;
};
/* El contador de cada ámbito se actualiza al responder, sin repintar */
document.addEventListener('change', function(e){
  var r = e.target; if(!r || !r.getAttribute || !r.getAttribute('data-p17-r')) return;
  setTimeout(function(){
    var sc = crmTestScores(), A = cvAmbitos(sc);
    document.querySelectorAll('[data-cv-amb]').forEach(function(d){ var a = A[+d.getAttribute('data-cv-amb')]; if(!a) return; var n = d.querySelector('.cv-amb-n'), p = d.querySelector('.cv-amb-p'); if(n) n.textContent = a.resp; if(p) p.textContent = a.avg!==null ? a.avg+' %' : ''; });
    var b = document.getElementById('p17-tn'); if(b) b.textContent = crmTestN()+' de '+crmTestTotal()+' respondidas';
  }, 0);
});

/* ---------- Registro → Tu mapa de creencias ---------- */
function cvRow(x){
  var key = x.c ? 'c:'+x.c.id : 's:'+x.it.id, name = x.it ? p17Pos(x.it) : x.c.texto, prog = x.c ? p17Prog(x.c.id) : 0, col = x.pct!=null ? crmPctCol(x.pct) : '#aaa';
  return '<li class="cv-row"><div class="cv-row-t"><b>'+esc(name)+'</b>'+(x.it ? '<span class="sub">Frente a «'+esc(x.it.texto)+'»</span>' : '<span class="sub">Creencia propia</span>')+'</div>'+
    (x.pct!=null ? '<div class="cv-row-b">'+cvBar(x.pct, col)+'<b style="color:'+col+'">'+x.pct+' %</b></div>' : '<div class="cv-row-b"></div>')+
    '<div class="cv-row-a">'+(prog ? '<span class="vs-tag">'+(prog>=100 ? 'Ejercicio hecho' : 'Ejercicio '+prog+' %')+'</span>' : '')+
      '<button type="button" class="btn'+(prog>0 && prog<100 ? ' primary' : '')+'" data-crm="p17work:'+key+'">'+(prog>=100 ? 'Repasar' : prog>0 ? 'Continuar' : 'Trabajar')+'</button></div></li>';
}
crmMisHTML = function(){
  if(state.crmNew) return crmNuevaHTML();
  if(state.crmSel && crmCre(state.crmSel)) return crmFichaHTML(crmCre(state.crmSel));
  var m = crmMem(), rows = p17RegRows(), tot = crmTestTotal(), propias = m.mis.filter(function(c){ return !p17Item(c); }), hist = crmTestHist();
  var h = cvPasos('mis') + '<section class="card vs-hero cv-maphead"><div><span class="fz-stepk">Tu mapa de creencias</span><h2 class="val-hero-t">Lo que crees hoy, de un vistazo</h2>'+
    '<p>Cuanto más bajo el porcentaje, más te limita esa creencia y más conviene trabajarla.</p></div>'+
    '<div class="vs-actions"><button type="button" class="btn" data-diario-module-tab="test">'+iconSVG('refresh',14)+'<span>'+(rows.length ? 'Repetir el test' : 'Hacer el test')+'</span></button><button type="button" class="btn" data-crm="nueva:0">'+iconSVG('plus',14)+'<span>Escribir la mía</span></button></div></section>';
  if(!rows.length) return h + '<section class="card vs-empty"><h3>Aún no has hecho el test</h3><p class="sub">Responde las '+tot+' afirmaciones y aquí verás tu mapa.</p><button type="button" class="btn primary" data-diario-module-tab="test">Hacer el test</button></section>'+
    (propias.length ? '<section class="card"><h3>Tus creencias propias</h3><ol class="cv-list">'+propias.map(function(c){ return cvRow({c:c, it:null, pct:null}); }).join('')+'</ol></section>' : '');
  var A = cvAmbitos(p17Scores()), P = hist.length>1 ? cvAmbitos(hist[hist.length-2].scores) : null, avgAll = Math.round(rows.reduce(function(a, x){ return a+x.pct; }, 0)/rows.length);
  var low = rows.filter(function(x){ return x.pct<=40; }), mid = rows.filter(function(x){ return x.pct>40 && x.pct<70; }), hi = rows.filter(function(x){ return x.pct>=70; });
  h += '<section class="card cv-map"><div class="cv-map-k">'+cvRing(avgAll, 112, crmPctCol(avgAll), avgAll+' %')+'<div><b>Tu media</b><span class="sub">'+rows.length+' de '+tot+' afirmaciones</span><span class="cv-chips"><span class="cv-c is-low">'+low.length+' por fortalecer</span><span class="cv-c is-mid">'+mid.length+' en camino</span><span class="cv-c is-hi">'+hi.length+' fortalezas</span></span></div></div>'+
    '<ul class="cv-amb-l">'+A.map(function(a, i){ if(a.avg===null) return ''; var d = P && P[i].avg!==null ? a.avg - P[i].avg : null;
      return '<li><span>'+esc(a.n)+'</span>'+cvBar(a.avg, crmPctCol(a.avg))+'<b>'+a.avg+' %</b>'+(d ? '<em class="'+(d>0 ? 'is-up' : 'is-down')+'">'+(d>0 ? '+' : '')+d+'</em>' : '<em></em>')+'</li>'; }).join('')+'</ul></section>';
  var start = rows.filter(function(x){ return !(x.c && p17Prog(x.c.id)>=100); }).slice(0, 3);
  if(start.length) h += '<section class="card cv-start"><h3>Empieza por estas</h3><p class="sub">Las que menos crees hoy y aún no has trabajado.</p><div class="cv-start-g">'+start.map(function(x){ var key = x.c ? 'c:'+x.c.id : 's:'+x.it.id;
    return '<div class="cv-sc">'+cvRing(x.pct, 64, crmPctCol(x.pct), x.pct+'%')+'<div><b>'+esc(p17Pos(x.it))+'</b><span class="sub">Frente a «'+esc(x.it.texto)+'»</span></div><button type="button" class="btn primary" data-crm="p17work:'+key+'">Trabajar</button></div>'; }).join('')+'</div></section>';
  [[low, "Por fortalecer", "40 % o menos", true], [mid, "En camino", "Entre 41 % y 69 %", false], [hi, "Fortalezas", "70 % o más", false]].forEach(function(g){
    if(!g[0].length) return;
    h += '<details class="card cv-grp"'+(g[3] ? ' open' : '')+'><summary><b>'+g[1]+' <span class="sub">('+g[0].length+')</span></b><span class="sub">'+g[2]+'</span>'+iconSVG('chevronDown',16)+'</summary><ol class="cv-list">'+g[0].map(cvRow).join('')+'</ol></details>';
  });
  if(rows.length<tot) h += '<p class="sub cv-falta">Te faltan '+(tot-rows.length)+' afirmaciones por responder. <button type="button" class="fz-link" data-diario-module-tab="test">Completar el test</button></p>';
  if(propias.length) h += '<section class="card"><h3>Tus creencias propias</h3><ol class="cv-list">'+propias.map(function(c){ return cvRow({c:c, it:null, pct:null}); }).join('')+'</ol></section>';
  return h;
};

/* ---------- Tareas diarias ---------- */
function cvPruebas(C){ return (C.log || []).filter(function(l){ return l.daily && String(l.ev || '').trim(); }).map(function(l){ return {d:l.date, t:l.ev}; }).reverse(); }
p17HoyHTML = function(){
  var m = crmMem(), rows = p17RegRows(), sel = p17Sel(), C = sel ? crmCre(sel) : null, hoy = fzToday();
  if(!rows.length && !m.mis.length) return cvPasos('hoy') + '<section class="card vs-empty"><h3>Primero, el test</h3><p class="sub">Después podrás elegir aquí cualquier afirmación de tu mapa y trabajarla.</p><button type="button" class="btn primary" data-diario-module-tab="test">Hacer el test</button></section>';
  var p = sel ? p17Prog(sel) : 0, d = sel ? crmCqD(sel) : null, n = d ? crmCqCount(d) : 0, reg = C && (C.log || []).some(function(l){ return l.date===hoy && l.daily; });
  var h = '<ol class="cv-today" aria-label="Tu práctica de hoy">'+
    [["Elige una afirmación", !!C], ["Haz su ejercicio", p>=100], ["Anota tu día", !!reg]].map(function(s, i){ return '<li class="'+(s[1] ? 'is-ok' : '')+'"><span>'+(s[1] ? iconSVG('check',13) : (i+1))+'</span>'+s[0]+'</li>'; }).join('')+'</ol>';
  if(C){
    var it = p17Item(C), prue = cvPruebas(C);
    h += '<section class="card cv-hero"><div class="cv-hero-t"><span class="fz-stepk">Estás trabajando</span><h2>'+esc(p17Name(C))+'</h2>'+(it ? '<p class="sub">Para dejar atrás «'+esc(it.texto)+'»</p>' : '')+'</div>'+
      cvRing(p, 96, '#5B2E91', p+' %')+
      '<div class="cv-hero-a"><p class="sub">'+(p>=100 ? 'Ejercicio terminado. Puedes hacer otra ronda cuando quieras.' : n ? 'Llevas '+n+' de '+CRM_CQ.length+' preguntas.' : CRM_CQ.length+' preguntas, una a una. Puedes parar y seguir otro día.')+'</p>'+
      '<div class="vs-actions"><button type="button" class="btn primary" data-crm="'+(p>=100 && !n ? 'cqnew:'+sel : 'cqcre:'+sel)+'">'+iconSVG('play',14)+'<span>'+(p>=100 && !n ? 'Hacer otra ronda' : n ? 'Continuar el ejercicio' : 'Empezar el ejercicio')+'</span></button><button type="button" class="btn" data-crm="sel:'+sel+'">Ver su ficha</button></div></div></section>';
    h += '<section class="card cv-bank"><div class="cv-bank-h">'+iconSVG('trophy',18)+'<div><h3>Tu banco de pruebas</h3><span class="sub">'+(prue.length ? prue.length+(prue.length===1 ? ' prueba' : ' pruebas')+' a favor de «'+esc(p17Name(C))+'»' : 'Cada día, anota una prueba a favor de tu nueva creencia. Aquí se van juntando.')+'</span></div><b class="cv-bank-n">'+prue.length+'</b></div>'+
      (prue.length ? '<ul class="cv-bank-l">'+prue.slice(0, 5).map(function(x){ return '<li><span class="fz-date">'+esc(fzFDate(x.d))+'</span>'+esc(x.t)+'</li>'; }).join('')+'</ul>' : '')+'</section>';
  }
  var list = rows.filter(function(x){ return !x.c || x.c.id!==sel; });
  list.sort(function(a, b){ var pa = a.prog>0 && a.prog<100 ? 0 : 1, pb = b.prog>0 && b.prog<100 ? 0 : 1; return pa-pb || a.pct-b.pct; });
  var propias = m.mis.filter(function(c){ return !p17Item(c) && c.id!==sel; }), all = state.p17All, show = all ? list : list.slice(0, 5);
  if(list.length || propias.length) h += '<details class="card cv-grp"'+(C ? '' : ' open')+'><summary><b>'+(C ? 'Elegir otra afirmación' : 'Elige una afirmación')+'</b><span class="sub">Arriba, las que tienes a medias y las que menos crees</span>'+iconSVG('chevronDown',16)+'</summary><ol class="cv-list">'+
    show.map(cvRow).join('')+(all || !list.length ? propias.map(function(c){ return cvRow({c:c, it:null, pct:null}); }).join('') : '')+'</ol>'+
    (list.length>show.length ? '<button type="button" class="fz-link" data-crm="p17all:1">Ver todas ('+(list.length+propias.length)+')</button>' : '')+'</details>';
  return h;
};
/* Registro diario con barras de 0 a 100 % (antes, 11 botones) */
crmPctHTML = function(cur, act, inv){
  return tvPctHTML('data-cv-pct="'+act+'"', cur, inv ? 'No me la creo' : 'Nada', inv ? 'Me la creo totalmente' : 'Totalmente', act==="ckv" ? 'Cuánto te creíste la creencia vieja' : 'Cuánto te creíste la nueva');
};
document.addEventListener('input', function(e){
  var r = e.target; if(!r || !r.getAttribute) return; var a = r.getAttribute('data-cv-pct'); if(!a || !state.crmCk) return;
  if(a==="ckv") state.crmCk.v = +r.value; else if(a==="ckn") state.crmCk.n = +r.value;
  var b = document.querySelector('.crm-page [data-crm="cksave:0"]'); if(b && state.crmCk.v!==null) b.disabled = false;
}, true);
document.addEventListener('click', function(e){ var r = e.target; if(r && r.type==="range" && r.hasAttribute && r.hasAttribute('data-cv-pct')) r.dispatchEvent(new Event('input', {bubbles:true})); }, true);

/* ---------- Evaluación: mapa del primer test frente al último ---------- */
crmResultadosHTML = (function(orig){ return function(){
  var hist = crmTestHist(), base = orig();
  if(!hist.length) return cvPasos('resultados') + base;
  var F = cvAmbitos(hist[0].scores), L = cvAmbitos(hist[hist.length-1].scores), one = hist.length===1;
  var card = '<section class="card cv-cmp"><h3>'+(one ? 'Tu mapa por ámbito' : 'Tu mapa: primer test frente al último')+'</h3><p class="sub">'+(one ? 'Repite el test más adelante para ver el cambio.' : 'Del '+esc(fzFDate(hist[0].date))+' al '+esc(fzFDate(hist[hist.length-1].date))+'.')+'</p>'+
    '<ul class="cv-cmp-l">'+L.map(function(a, i){ if(a.avg===null) return ''; var f = F[i].avg, d = f!==null && !one ? a.avg - f : null;
      return '<li><span>'+esc(a.n)+'</span><span class="cv-cmp-b">'+(f!==null && !one ? '<i class="is-f" style="width:'+f+'%"></i>' : '')+'<i class="is-l" style="width:'+a.avg+'%;background:'+crmPctCol(a.avg)+'"></i></span><b>'+a.avg+' %</b>'+(d ? '<em class="'+(d>0 ? 'is-up' : 'is-down')+'">'+(d>0 ? '+' : '')+d+'</em>' : '<em></em>')+'</li>'; }).join('')+'</ul>'+
    (one ? '' : '<p class="cv-cmp-k"><span><i class="is-f"></i>Primer test</span><span><i class="is-l"></i>Último test</span></p>')+'</section>';
  return cvPasos('resultados') + card + base;
}; })(crmResultadosHTML);

/* ---------- Ejercicio: pasos arriba ---------- */
crmEjerciciosHTML = (function(orig){ return function(){ return cvPasos('ejercicios') + orig(); }; })(crmEjerciciosHTML);
