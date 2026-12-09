/* ==== 4 dic · Parte 16: test con respuestas concretas ====
   Los test de Perdón y Creencias ya no piden un número. Cada pregunta trae sus respuestas escritas
   y una explicación corta entre paréntesis. Por dentro se guarda la misma nota de antes (0 a 10),
   así que Resultados, el historial y las comparaciones siguen funcionando. */
var P16_PDM = {
  reconocer:["¿Reconoces lo que te dolió?", "Saber nombrar la herida y lo que sientes es el primer paso para perdonar."],
  aceptar:["¿Aceptas lo que pasó?", "Aceptar no es aprobarlo ni resignarte: es dejar de pelear con un hecho que ya ocurrió."],
  resentimiento:["¿Cuánto rencor sientes hoy?", "El rencor es el enfado que se queda y vuelve cuando piensas en esa persona o situación."],
  autocritica:["¿Cómo te tratas por tus errores del pasado?", "Mira si te castigas o si te hablas con comprensión."],
  responsabilidad:["¿Asumes la parte que te toca?", "Ni cargar con toda la culpa ni ponerla toda fuera: solo tu parte."],
  limites:["¿Pones límites para que no se repita?", "Perdonar no obliga a permitir lo mismo otra vez. Un límite te protege."],
  rumiacion:["¿Cuántas vueltas le das al pasado?", "Dar vueltas es repasar lo ocurrido una y otra vez sin llegar a nada nuevo."],
  recordar:["¿Qué te pasa cuando lo recuerdas?", "Perdonar no borra el recuerdo: cambia cuánto te afecta."],
  compasion:["¿Sientes compasión por ti y por la otra persona?", "Comprender no es justificar: es ver a cada uno como humano."]
};
var P16_CRM = {
  detectar:["¿Sabes qué creencias te limitan?", "Una creencia limitante es una idea que das por cierta y te frena, como «no soy capaz»."],
  hechos:["¿Distingues lo que pasó de lo que te cuentas?", "Un hecho se puede comprobar. Una interpretación es lo que tú le añades."],
  cuestionar:["¿Pones a prueba lo que crees?", "Cuestionar es buscar pruebas a favor y en contra antes de darlo por cierto."],
  credibilidad:["¿Cuánto te crees hoy tu creencia limitante?", "Piensa en la que más te pesa ahora."],
  nueva:["¿Cuánto te crees la creencia nueva?", "Es la alternativa más realista con la que quieres reemplazar la vieja."],
  accion:["¿Actúas aunque la creencia aparezca?", "El cambio se nota cuando haces lo que te importa aunque la duda siga ahí."],
  flexibilidad:["¿Crees que puedes cambiar y aprender?", "Mentalidad de crecimiento: las capacidades se desarrollan con práctica."],
  compasion:["¿Cómo te tratas por tener estas creencias?", "Todas las personas las tienen. Juzgarte por ellas las refuerza."]
};
/* Cinco respuestas por pregunta: son las cinco descripciones de nivel que ya tenía cada aspecto (valen 2, 4, 6, 8 y 10). */
function p16DimHTML(d, i, v, attr, T, col){
  var t = T[d.id] || [d.n, ""], sel = v ? Math.min(4, Math.floor((v-1)/2)) : -1;
  return '<div class="fz-rate p16-q'+(v?' is-done':'')+'" role="group" aria-label="'+esc(t[0])+'"><h4><span class="p16-n">'+(i+1)+'</span><span>'+esc(t[0])+(t[1] ? ' <small class="p16-exp">('+esc(t[1])+')</small>' : '')+'</span></h4>'+
    '<div class="p16-opts">'+d.b.map(function(txt, k){ var on = sel===k, val = k*2+2;
      return '<button type="button" class="p16-o'+(on?' is-on':'')+'"'+(on?' style="border-color:'+col(val)+';--p16c:'+col(val)+'"':'')+' '+attr+'="ev:'+esc(d.id)+':'+val+'" aria-pressed="'+on+'"><i aria-hidden="true"></i><span>'+esc(txt)+'</span></button>'; }).join('')+'</div></div>';
}
pdmEvaluacionHTML = function(){
  var m = pdmMem(), ck = state.pdmEv = state.pdmEv || {}, last = m.evals.length ? m.evals[m.evals.length-1] : null;
  return '<section class="card"><h3>Test del perdón</h3><p class="sub">Son nueve preguntas. En cada una, elige la frase que más se parece a ti en las últimas dos semanas. No hay respuestas buenas ni malas.</p>'+
    '<p class="em-msg">Avanzar no es dejar de sentir. Puedes haber avanzado mucho y seguir sintiendo tristeza, dolor o enfado a veces.</p>'+
    (last ? '<p class="sub">Último test: '+esc(fzFDate(last.date))+'. Repítelo cada cierto tiempo para ver tu avance.</p>' : '')+'</section>'+
    '<section class="card">'+PDM.evdims.map(function(d, i){ return p16DimHTML(d, i, ck[d.id] || null, 'data-pdm', P16_PDM, pdmScoreCol); }).join('')+
    '<p class="vd-err" id="pdm-ev-err" role="alert"></p><div class="fz-savebar"><button type="button" class="btn primary" data-pdm="evsave:0">'+iconSVG('check',15)+'<span>Guardar test</span></button><span class="sub">'+Object.keys(ck).length+' de 9</span></div></section>';
};
crmEvaluacionHTML = function(){
  var m = crmMem(), ck = state.crmEv = state.crmEv || {}, last = m.evals.length ? m.evals[m.evals.length-1] : null, N = CRM.evdims.length;
  return '<section class="card"><h3>Evaluación de tus creencias</h3><p class="sub">Son '+N+' preguntas. En cada una, elige la frase que más se parece a ti en las últimas dos semanas. No hay respuestas buenas ni malas.</p>'+
    '<p class="em-msg">Cambiar una creencia no significa que la vieja no vuelva a aparecer nunca, sino que decida menos por ti.</p>'+
    (last ? '<p class="sub">Última evaluación: '+esc(fzFDate(last.date))+'.</p>' : '')+'</section>'+
    '<section class="card">'+CRM.evdims.map(function(d, i){ return p16DimHTML(d, i, ck[d.id] || null, 'data-crm', P16_CRM, crmScoreCol); }).join('')+
    '<p class="vd-err" id="crm-ev-err" role="alert"></p><div class="fz-savebar"><button type="button" class="btn primary" data-crm="evsave:0">'+iconSVG('check',15)+'<span>Guardar evaluación</span></button><span class="sub">'+Object.keys(ck).length+' de '+N+'</span></div></section>';
};

/* ---- Test de creencias: «¿Te identificas con esta creencia?» ---- */
var P16_IDENT = [{v:0, l:"No"}, {v:3, l:"Un poco"}, {v:5, l:"No estoy seguro"}, {v:7, l:"Bastante"}, {v:10, l:"Sí, totalmente"}];
function p16Ident(v){
  if(v===undefined || v===null) return null;
  return P16_IDENT.reduce(function(a, o){ return Math.abs(o.v-v) < Math.abs(a.v-v) ? o : a; }, P16_IDENT[0]);
}
crmTestHTML = function(){
  var mine = {}, sc = crmTestScores(), tot = crmTestTotal(), nn = crmTestN(), open = state.crmCatOpen || null, hist = crmTestHist();
  crmMem().mis.forEach(function(c){ if(c.src) mine[c.src] = c.id; });
  var h = '<section class="card"><span class="fz-stepk">Test · '+(hist.length ? 'puedes repetirlo cuando quieras' : 'antes de empezar')+'</span><h3>¿Te identificas con esta creencia?</h3>'+
    '<p class="sub">Verás '+tot+' creencias habituales. En cada una, elige la respuesta que más se parece a ti. Así verás cuáles son las que más te limitan. Al terminar, pulsa «Guardar test»: queda en tu historial para que, al repetirlo más adelante, veas cómo cambian.</p>'+
    '<div class="crm-tbar"><div class="crm-tbar-in" style="width:'+(tot ? Math.round(nn*100/tot) : 0)+'%"></div></div><p class="sub" style="margin-top:6px;">'+nn+' de '+tot+' respondidas</p></section>';
  var top = [];
  crmCats().forEach(function(cat){ cat.items.forEach(function(it){ var v = sc[it.id]; if(v!==undefined && v>=6) top.push({it:it, v:v}); }); });
  top.sort(function(a, b){ return b.v - a.v; });
  if(nn) h += '<section class="card crm-ttop"><h3>Las que más te limitan</h3>'+(top.length ?
      '<p class="sub">Las que marcaste «Bastante» o «Sí, totalmente». Añade al Registro una o dos para empezar a trabajarlas.</p><ul class="crm-ttop-l">'+top.slice(0, 8).map(function(x){ var has = mine[x.it.id];
        return '<li><span class="crm-tsc p16-tsc" style="background:'+crmPctCol(x.v*10, true)+'">'+esc(p16Ident(x.v).l)+'</span><span class="crm-ttop-t">'+esc(x.it.texto)+'</span>'+
          '<button type="button" class="btn'+(has?'':' primary')+'" data-crm="'+(has ? 'sel:'+has : 'add:'+esc(x.it.id))+'">'+(has ? 'En el registro' : iconSVG('plus',14)+'<span>Trabajar</span>')+'</button></li>'; }).join('')+'</ul>'
      : '<p class="sub">Por ahora no te identificas mucho con ninguna. Sigue respondiendo o escribe la tuya en Registro.</p>')+'</section>';
  if(hist.length) h += crmTestHistHTML();
  crmCats().forEach(function(cat){
    h += '<section class="card"><div class="fz-dom">'+esc(cat.titulo)+'</div><div class="crm-test">'+cat.items.map(function(it){
      var v = sc[it.id], sel = p16Ident(v), isO = open===String(it.id), has = mine[it.id];
      var b = P16_IDENT.map(function(o){ var on = !!sel && sel.v===o.v, col = crmPctCol(o.v*10, true);
        /* Si ya está marcada, el botón lleva la nota guardada: al tocarlo otra vez se desmarca. */
        return '<button type="button" class="crm-t-b p16-ib'+(on?' is-on':'')+'"'+(on?' style="background:'+col+';border-color:'+col+'"':'')+' data-crm="tst:'+esc(it.id)+':'+(on ? v : o.v)+'" aria-pressed="'+on+'">'+esc(o.l)+'</button>'; }).join('');
      return '<div class="crm-ti'+(v!==undefined?' is-done':'')+'"><div class="crm-ti-h"><b>«'+esc(it.texto)+'»'+(it.significa ? ' <small class="p16-exp">('+esc(it.significa)+')</small>' : '')+'</b>'+(has ? '<span class="fz-tag is-fort">En el registro</span>' : '')+'</div>'+
        '<div class="crm-t-s p16-is" role="group" aria-label="¿Te identificas con esta creencia?">'+b+'</div>'+
        '<button type="button" class="fz-link" data-crm="cat:'+esc(it.id)+'" aria-expanded="'+isO+'">'+(isO ? 'Ocultar' : 'De dónde viene y cómo cuestionarla')+' '+iconSVG(isO?'chevronDown':'chevronRight',13)+'</button>'+
        (isO ? '<div class="crm-ci-b">'+TV_SUG_FIELDS.filter(function(f){ return it[f[0]]; }).map(function(f){ return '<p><b>'+esc(f[1])+':</b> '+esc(it[f[0]])+'</p>'; }).join('')+
          '<button type="button" class="btn primary" data-crm="'+(has ? 'sel:'+has : 'add:'+esc(it.id))+'">'+(has ? 'Ver en el registro' : iconSVG('plus',14)+'<span>Trabajar esta creencia</span>')+'</button></div>' : '')+'</div>';
    }).join('')+'</div></section>';
  });
  h += '<section class="card crm-tsave"><h3>Guardar el test</h3><p class="sub">'+(nn<tot ? 'Llevas '+nn+' de '+tot+'. Puedes guardarlo aunque no hayas respondido todas.' : 'Has respondido las '+tot+'.')+' Se guarda con la fecha de hoy en tu historial y en Evaluación.</p>'+
    '<div class="crm-acts"><button type="button" class="btn primary" data-crm="tsave:0"'+(nn ? '' : ' disabled')+'>'+iconSVG('check',15)+'<span>Guardar test</span></button>'+
    (hist.length && nn ? '<button type="button" class="btn" data-crm="treset:0">Empezar de cero</button>' : '')+'</div></section>';
  return h;
};

