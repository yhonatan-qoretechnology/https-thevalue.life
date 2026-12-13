/* ==== 3 dic · Parte 12: primero el test, luego las tareas ====
   En Tareas diarias, la pestaña de tareas de cada módulo sale bloqueada hasta hacer su test.
   - Creencias, Emociones, Perdón y Capacidades usan el test que ya tenían.
   - Abundancia, Gratitud, Visualización, Valores y Mapa de tu vida estrenan un test inicial de 5 preguntas.
     Se guarda en config/settings.profile.modTests = {modulo: {at, a:[1..5], avg}}.
   El administrador no tiene bloqueo. */
/* Cada pregunta: [pregunta, explicación, escala]. F = con qué frecuencia; S = sí o no. La nota sigue siendo de 1 a 5. */
var P12_ESCALAS = {
  F:[[1,"Nunca"], [2,"Pocas veces"], [3,"A veces"], [4,"Casi siempre"], [5,"Siempre"]],
  S:[[1,"No"], [2,"No estoy seguro"], [3,"En parte"], [5,"Sí"]]
};
var P12_MOD = {
  abundancia:{n:"Abundancia", task:"hoy", q:[["¿Ves opciones cuando algo no sale como esperabas?", "Abundancia es notar que casi siempre hay más de un camino.", "F"], ["¿Te alegras de los logros de otras personas?", "El éxito de otros no te quita nada: muestra que es posible.", "F"], ["¿Sientes que tienes lo suficiente para dar el siguiente paso?", "No hace falta tenerlo todo: basta lo necesario para empezar.", "S"], ["¿Hablas de dinero y de recursos sin angustia?", "Poder hablar del tema con calma es señal de una relación sana con el dinero.", "F"], ["¿Conviertes tus deseos en planes concretos?", "Un plan concreto tiene un primer paso y una fecha.", "F"]]},
  gratitud:{n:"Gratitud", task:"hoy", q:[["¿Notas cosas buenas en un día normal?", "La gratitud empieza por fijarse en lo pequeño: un café, una charla, un rato de calma.", "F"], ["¿Das las gracias a las personas que te ayudan?", "Decirlo en voz alta o por mensaje, no solo pensarlo.", "F"], ["¿Valoras lo que tu cuerpo te permite hacer?", "Caminar, ver, abrazar, descansar: lo que haces cada día gracias a él.", "F"], ["En un mal día, ¿encuentras algo que agradecer?", "No se trata de negar lo malo, sino de ver también lo que sí estuvo bien.", "F"], ["¿Disfrutas lo que tienes sin compararte?", "Compararte con otros suele quitarle valor a lo que ya tienes.", "F"]]},
  visualizacion:{n:"Visualización", task:"hoy", q:[["¿Puedes imaginar con detalle algo que quieres lograr?", "Con detalle: dónde estás, qué ves, qué oyes y qué sientes.", "S"], ["Antes de un reto, ¿lo ensayas en tu mente?", "Por ejemplo, repasar una conversación difícil o una presentación antes de vivirla.", "F"], ["¿Imaginas también los obstáculos y cómo responder?", "Visualizar el plan B te prepara mejor que imaginar solo el éxito.", "F"], ["Después de imaginar algo, ¿das un primer paso?", "La visualización sirve cuando termina en una acción, aunque sea pequeña.", "F"], ["¿Tienes clara la vida que quieres dentro de un año?", "Dónde vives, en qué trabajas, con quién estás y cómo te sientes.", "S"]]},
  valores:{n:"Valores", task:"hoy", q:[["¿Sabes nombrar tus tres valores más importantes?", "Un valor es lo que más te importa al decidir: familia, libertad, honestidad…", "S"], ["¿Tus decisiones de esta semana reflejan tus valores?", "Mira lo que hiciste, no lo que te gustaría haber hecho.", "F"], ["¿Dices que no cuando algo va contra lo que te importa?", "Poner un límite también es vivir tus valores.", "F"], ["¿Dedicas tiempo a lo que dices que es importante?", "Tu agenda muestra tus prioridades reales.", "F"], ["¿Te sientes en paz con cómo actuaste hoy?", "Esa paz suele aparecer cuando actúas de acuerdo con tus valores.", "S"]]},
  mapaVida:{n:"Mapa de tu vida", task:"registrar", cur:function(){ return ["registrar","linea","aprendizajes","recuerdos","consolidado"].indexOf(state.mapaVidaSubtab)>=0; }, q:[["¿Puedes contar las etapas de tu vida con calma?", "Infancia, adolescencia, juventud y hoy: sin que te desborde ninguna.", "S"], ["¿Reconoces lo que aprendiste de tus momentos difíciles?", "No hace falta agradecer lo que pasó: solo ver qué te enseñó.", "S"], ["¿Recuerdas a las personas que te marcaron?", "Quienes influyeron en ti, para bien o para mal.", "S"], ["¿Ves cómo tu pasado explica quién eres hoy?", "Tus gustos, tus miedos y tus fortalezas suelen tener una historia.", "S"], ["¿Miras tu historia sin juzgarte?", "Hiciste lo que pudiste con lo que sabías en ese momento.", "F"]]},
  creencias:{n:"Creencias", task:"hoy", test:"test", done:function(){ return crmTestHist().length>0; }},
  emociones:{n:"Emociones", task:"hoy", test:"test", done:function(){ return emTests().length>0; }},
  perdon:{n:"Perdón", task:"hoy", test:"evaluacion", done:function(){ return pdmMem().evals.length>0; }},
  capacidades:{n:"Capacidades", task:"hoy", test:"test", done:function(){ return fzHasHist(); }}
};
function p12Tests(){ return (state.settings && state.settings.profile && state.settings.profile.modTests) || {}; }
function p12Done(mod){
  var M = P12_MOD[mod]; if(!M) return true;
  if(M.done){ try{ return !!M.done(); }catch(e){ return true; } }
  return !!(p12Tests()[mod] && p12Tests()[mod].at);
}
function p12Locked(mod){ return !!P12_MOD[mod] && !(typeof tvIsAdmin==="function" && tvIsAdmin()) && !p12Done(mod); }
var p12Draft = {};
function p12QuizHTML(mod){
  /* 12 dic: cada pregunta se responde con una barra de 0 % a 100 %. Por dentro se guarda de 1 a 5 (1 + %/25). */
  var M = P12_MOD[mod], d = p12Draft[mod] = p12Draft[mod] || {};
  return '<form class="p12-quiz" data-p12-quiz="'+mod+'" novalidate>'+M.q.map(function(q, i){
    var lo = q[2]==="S" ? "No" : "Nunca", hi = q[2]==="S" ? "Sí, totalmente" : "Siempre";
    return '<fieldset class="p12-q"><legend><span>'+(i+1)+'</span><div>'+esc(q[0])+'<small>('+esc(q[1])+')</small></div></legend>'+
      tvPctHTML('data-p12-r="'+i+'"', d[i] ? Math.round((d[i]-1)*25) : null, lo, hi, q[0])+'</fieldset>';
  }).join('')+'<p class="p12-err" role="alert"></p><button type="submit" class="btn primary p12-send">'+iconSVG('check',15)+'<span>Guardar test y desbloquear</span></button></form>';
}
function p12LockHTML(mod){
  var M = P12_MOD[mod];
  return '<section class="card p12-lock"><span class="p12-lock-ic">'+iconSVG('lock',22)+'</span>'+
    '<h2>Primero, el test de '+esc(M.n)+'</h2>'+
    '<p class="sub">Tus tareas diarias se desbloquean al hacer el test. Así sabes de dónde partes y puedes ver tu avance después.</p>'+
    (M.test ? '<button type="button" class="btn primary" data-p12-go="'+esc(M.test)+'">'+iconSVG('book',15)+'<span>Hacer el test</span></button>'
            : '<p class="p12-how">Son 5 preguntas. Mueve cada barra de 0 % a 100 % según cuánto se parece a ti. Te toma un minuto.</p>'+p12QuizHTML(mod))+
  '</section>';
}
function p12Apply(mod){
  if(state.activeTab!=="diario" || state.diarioSubtab!==mod) return;
  var M = P12_MOD[mod], main = document.getElementById('main'); if(!M || !main) return;
  var locked = p12Locked(mod), tabs = main.querySelectorAll('.tv-sticky-tabs [data-diario-module-tab="'+M.task+'"], .text-tabs [data-diario-module-tab="'+M.task+'"]');
  tabs.forEach(function(t){
    if(locked && !t.querySelector('.p12-tablock')){ t.classList.add('p12-is-locked'); t.insertAdjacentHTML('beforeend', '<span class="p12-tablock" aria-label="Bloqueado hasta hacer el test">'+iconSVG('lock',11)+'</span>'); }
  });
  var act = main.querySelector('.tv-sticky-tabs .active[data-diario-module-tab], .text-tabs .active[data-diario-module-tab]');
  var onTask = M.cur ? M.cur() : !!(act && act.getAttribute('data-diario-module-tab')===M.task);
  if(!locked || !onTask) return;
  /* El contenido es todo lo que va después de la cabecera y de las pestañas. */
  var rest = Array.prototype.filter.call(main.children, function(c){ return !c.classList.contains('icp-greeting-card') && !c.classList.contains('tv-sticky-tabs') && !c.classList.contains('diario-module-head-card'); });
  var page = rest[0]; if(!page){ page = document.createElement('div'); main.appendChild(page); }
  rest.slice(1).forEach(function(c){ c.parentNode.removeChild(c); });
  page.className = 'p12-page';
  page.innerHTML = p12LockHTML(mod);
  var go = page.querySelector('[data-p12-go]');
  if(go) go.addEventListener('click', function(){ state.diarioModuleViewBySubtab["diarioSubtab:"+mod] = go.getAttribute('data-p12-go'); renderDiario(); window.scrollTo(0, 0); });
  var f = page.querySelector('[data-p12-quiz]');
  if(f){
    ['input','change','click'].forEach(function(ev){ f.addEventListener(ev, function(e){
      var r = e.target; if(!r || !r.hasAttribute || !r.hasAttribute('data-p12-r')) return;
      p12Draft[mod][+r.getAttribute('data-p12-r')] = 1 + (+r.value)/25;
      f.querySelector('.p12-err').textContent = '';
    }); });
    f.addEventListener('submit', function(e){
      e.preventDefault();
      var d = p12Draft[mod], a = M.q.map(function(_, i){ return d[i]||0; }), miss = a.indexOf(0);
      if(miss>=0){ f.querySelector('.p12-err').textContent = 'Te falta responder la pregunta '+(miss+1)+'.'; var q = f.querySelectorAll('.p12-q')[miss]; if(q) q.scrollIntoView({block:'center'}); return; }
      var avg = Math.round(a.reduce(function(x, y){ return x+y; }, 0)/a.length*100)/100, all = Object.assign({}, p12Tests());
      all[mod] = {at:nowISO(), a:a, avg:avg, prev:(all[mod] && all[mod].avg) || null};
      saveSettingsSection('profile', Object.assign({}, state.settings.profile, {modTests:all}));
      delete p12Draft[mod];
      tvToast('Test guardado: '+Math.round((avg-1)*25)+' %. '+(avg<2.5 ? 'Aquí tienes mucho por ganar.' : (avg<3.8 ? 'Buena base para crecer.' : 'Partes de un punto fuerte.'))+' Tus tareas ya están abiertas.', 'ok');
      renderDiario(); window.scrollTo(0, 0);
    });
  }
}
(function(){
  function wrap(get, set, mod){ var orig = get(); set(function(){ orig.apply(this, arguments); try{ p12Apply(mod); }catch(e){ console.error(e); } }); }
  wrap(function(){ return renderAbundancia; }, function(f){ renderAbundancia = f; }, "abundancia");
  wrap(function(){ return renderGratitud; }, function(f){ renderGratitud = f; }, "gratitud");
  wrap(function(){ return renderVisualizacion; }, function(f){ renderVisualizacion = f; }, "visualizacion");
  wrap(function(){ return renderValoresDiario; }, function(f){ renderValoresDiario = f; }, "valores");
  wrap(function(){ return renderMapaVidaDiario; }, function(f){ renderMapaVidaDiario = f; }, "mapaVida");
  wrap(function(){ return renderDiarioCreencias; }, function(f){ renderDiarioCreencias = f; }, "creencias");
  wrap(function(){ return renderEmociones; }, function(f){ renderEmociones = f; }, "emociones");
  wrap(function(){ return renderPerdon; }, function(f){ renderPerdon = f; }, "perdon");
  wrap(function(){ return renderCapacidadesDiario; }, function(f){ renderCapacidadesDiario = f; }, "capacidades");
})();

