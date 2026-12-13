/* ---- Acciones ---- */
function pdmAct(a, b, c){
  var m = pdmMem(), sel = '[data-pdm="'+[a, b, c].filter(function(x){ return x!==undefined; }).join(':')+'"]';
  switch(a){
    case "nueva": state.pdmNew = {emos:[]}; state.pdmHer = null; if(pdmView()!=="heridas") return pdmGo("heridas"); pdmRerender(); window.scrollTo(0, 0); return;
    case "nuevacancel": state.pdmNew = null; break;
    case "ndim": state.pdmNew.dim = b; state.pdmNew.tipo = null; break;
    case "ntipo": state.pdmNew.tipo = b; break;
    case "nemo": var em = state.pdmNew.emos = state.pdmNew.emos || [], ei = em.indexOf(b); if(ei>=0) em.splice(ei, 1); else em.push(b); break;
    case "nint": state.pdmNew.int = +b; break;
    case "nant": state.pdmNew.ant = b; break;
    case "nrep": state.pdmNew.rep = +b; break;
    case "nprof": state.pdmNew.prof = !state.pdmNew.prof; break;
    case "nsave":
      var n = state.pdmNew; if(!n || !n.dim || !n.tipo || n.int===undefined || n.int===null || !n.ant || !n.rep) return;
      var hr = {id:pdmUid(), dim:n.dim, tipo:n.tipo, quien:String(n.quien||"").trim(), que:String(n.que||"").trim(), emos:(n.emos||[]).slice(), int:n.int, ant:n.ant, rep:n.rep, prof:!!n.prof, estado:"activa", resp:{}, log:[{date:fzToday(), int:n.int}], created:nowISO()};
      m.heridas.push(hr); state.pdmNew = null; state.pdmHer = hr.id; pdmPersist(); tvToast("Perdón registrado", "ok");
      pdmRerender(); window.scrollTo(0, 0); return;
    case "her": state.pdmHer = b; state.pdmNew = null; if(pdmView()!=="heridas") return pdmGo("heridas"); pdmRerender(); window.scrollTo(0, 0); return;
    case "herback": state.pdmHer = null; pdmRerender(); window.scrollTo(0, 0); return;
    case "hest": var hx = pdmHerida(b); if(hx){ hx.estado = c; pdmPersistSoon(); } break;
    case "hdel": m.heridas = m.heridas.filter(function(x){ return x.id!==b; }); state.pdmHer = null; pdmPersist(); tvToast("Perdón eliminado", "ok"); pdmRerender(); window.scrollTo(0, 0); return;
    case "cksel": state.pdmCk = {id:b, int:null, v:null}; break;
    case "ckedit": state.pdmCk.edit = true; break;
    case "ckint": state.pdmCk.int = +b; break;
    case "ckv": state.pdmCk.v = +b; break;
    case "cksave":
      var ck = state.pdmCk, H = ck && pdmHerida(ck.id); if(!H || ck.int===null || ck.v===null) return;
      var hoy = fzToday(); H.log = (H.log||[]).filter(function(l){ return !(l.date===hoy && l.vueltas!==undefined); });
      H.log.push({date:hoy, int:ck.int, vueltas:ck.v}); state.pdmCk = {id:ck.id, int:null, v:null};
      pdmPersist(); tvToast("Anotado", "ok");
      break;
    case "ej": state.pdmEj = b; state.pdmEjHer = null; state.pdmEjCk = null; if(pdmView()!=="ejercicios") return pdmGo("ejercicios"); pdmRerender(); window.scrollTo(0, 0); return;
    case "ejh": state.pdmEj = b; state.pdmEjHer = c; state.pdmEjCk = null; return pdmGo("ejercicios");
    case "ejback": state.pdmEj = null; state.pdmEjCk = null; pdmRerender(); window.scrollTo(0, 0); return;
    case "ejf": state.pdmEjF = b; break;
    case "ejher": var ec = state.pdmEjCk; ec.herida = ec.herida===b ? null : b; break;
    case "ejsave":
      var e = state.pdmEjCk; if(!e) return;
      if(!e.resp.some(function(r){ return String(r||"").trim(); })){ tvToast("Escribe al menos una respuesta", "err"); return; }
      m.ejs.push({id:pdmUid(), ej:b, date:fzToday(), herida:e.herida||null, resp:e.resp.map(function(r){ return String(r||"").trim(); })});
      state.pdmEjCk = null; pdmPersist(); tvToast("Ejercicio guardado", "ok");
      break;
    case "med": pdmGuiaOpen(b); return;
    case "pstart": m.prog = {start:fzToday(), days:{}}; pdmPersist(); tvToast("Programa empezado: día 1 de 300", "ok"); return pdmGo("hoy");
    case "preset": m.prog = {start:null, days:{}}; state.pdmDia = null; state.pdmDiaView = null; pdmPersist(); tvToast("Programa reiniciado", "ok"); break;
    case "dia": state.pdmDiaView = +b; state.pdmDia = null; pdmRerender(); window.scrollTo(0, 0); return;
    case "diaback": state.pdmDiaView = null; state.pdmDia = null; pdmRerender(); window.scrollTo(0, 0); return;
    case "accion": state.pdmDia.accion = !state.pdmDia.accion; break;
    case "diaeval": state.pdmDia.eval = +b; break;
    case "diasave":
      var dk = state.pdmDia; if(!dk || !dk.eval) return;
      m.prog.days[b] = {done:true, resp:dk.resp.map(function(r){ return String(r||"").trim(); }), eval:dk.eval, accion:!!dk.accion, date:fzToday()};
      state.pdmDia = null; state.pdmDiaView = null; pdmPersist(); tvToast("Día "+b+" completado", "ok");
      pdmRerender(); window.scrollTo(0, 0); return;
    case "ev": state.pdmEv = state.pdmEv || {}; state.pdmEv[b] = +c; break;
    case "evsave":
      var ev = state.pdmEv || {};
      if(Object.keys(ev).length<9){ var er = document.getElementById('pdm-ev-err'); if(er){ er.textContent = "Te falta responder alguna pregunta."; er.classList.add('is-on'); } return; }
      var hoy2 = fzToday(); m.evals = m.evals.filter(function(x){ return x.date!==hoy2; }); m.evals.push({date:hoy2, v:JSON.parse(JSON.stringify(ev))});
      state.pdmEv = null; pdmPersist(); tvToast("Test guardado", "ok");
      return pdmGo("resultados");
  }
  pdmRerender(sel);
}
function wirePerdonMod(){
  var root = document.querySelector('.pdm-page'); if(!root) return;
  document.querySelectorAll('#main [data-pdm]').forEach(function(btn){ btn.addEventListener('click', function(){
    var p = btn.getAttribute('data-pdm').split(':');
    if(p[0]==="hdel"){ armDangerButton(btn, '¿Eliminar?', function(){ pdmAct("hdel", p[1]); }); return; }
    if(p[0]==="preset"){ armDangerButton(btn, '¿Reiniciar?', function(){ pdmAct("preset"); }); return; }
    if(p[0]==="ntipo" || p[0]==="nemo"){ pdmAct(p[0], p.slice(1).join(':')); return; }
    pdmAct(p[0], p[1], p[2]);
  }); });
  var q = root.querySelector('#pdm-n-quien'); if(q) q.addEventListener('input', function(){ state.pdmNew.quien = q.value; });
  var t = root.querySelector('#pdm-n-que'); if(t) t.addEventListener('input', function(){ state.pdmNew.que = t.value; });
  root.querySelectorAll('[data-pdm-resp]').forEach(function(ta){ ta.addEventListener('input', function(){
    var p = ta.getAttribute('data-pdm-resp').split(':'), H = pdmHerida(p[0]); if(!H) return; H.resp = H.resp || {}; H.resp[p[1]] = ta.value; pdmPersistSoon();
  }); ta.addEventListener('change', function(){ tvToast("Guardado", "ok"); }); });
  root.querySelectorAll('[data-pdm-ej]').forEach(function(ta){ ta.addEventListener('input', function(){ if(state.pdmEjCk) state.pdmEjCk.resp[+ta.getAttribute('data-pdm-ej')] = ta.value; }); });
  root.querySelectorAll('[data-pdm-dia]').forEach(function(ta){ ta.addEventListener('input', function(){ if(state.pdmDia) state.pdmDia.resp[+ta.getAttribute('data-pdm-dia')] = ta.value; }); });
  root.querySelectorAll('details[data-pdm-dim]').forEach(function(dt){ dt.addEventListener('toggle', function(){ if(dt.open) state.pdmDimOpen = dt.getAttribute('data-pdm-dim'); }); });
}


/* =====================================================================
   Tareas diarias → Creencias: sistema integral de creencias (descubrir, cuestionar, construir y actuar).
   Fundamentos (12 preguntas), catálogo de 37 creencias limitantes (TV_CREENCIAS_SUGERENCIAS), mis creencias
   con 7 preguntas, 23 ejercicios, meditaciones de Actividades, evaluación en 8 aspectos (1–10) y programa de
   30 días. Se conservan en Análisis: Repaso diario (sugerencias, hábito icpBeliefsRead), Transformaciones
   anteriores (icpBeliefTransforms) y Meditaciones anteriores.
   Datos (privados): config/creencias = {mis:[{id,texto,cat,src,cree0,imp,nueva,nueva0,estado,resp:{},
   log:[{date,vieja,nueva,ev}],created}], ejs:[{id,ej,date,cre,resp:[]}], prog:{start,days:{n:{done,resp,eval,accion,date}}},
   evals:[{date,v:{dim:n}}], updatedAt}.
   ===================================================================== */
var CRM_TABS = [{id:"inicio", label:"Inicio"}, {id:"descripcion", label:"Descripción"}, {id:"actividades", label:"Meditaciones"}, {id:"test", label:"Test"}, {id:"mis", label:"Registro"}, {id:"hoy", label:"Tareas diarias"},
  {id:"ejercicios", label:"Ejercicios"}, {id:"resultados", label:"Evaluación"}, {id:"programa", label:"Programa 90 días"}, {id:"evaluacion", label:"Autoevaluación"},
  {id:"sugerencias", label:"Repaso diario"}, {id:"recursos", label:"Transformaciones anteriores"}, {id:"actividad", label:"Meditaciones anteriores"}];
var CRM_ANALISIS = [];
/* Vistas que no salen en el menú: el programa se abre desde Tareas diarias; las tres anteriores ya no se muestran. */
var CRM_OCULTAS = ["programa", "evaluacion", "sugerencias", "recursos", "actividad"];
var CRM_N = 90;
var CRM = {"faq":[{"q":"¿Qué es una creencia?","a":"Una idea que das por cierta sobre ti, los demás, el mundo o el futuro, y desde la que interpretas lo que te pasa. Muchas no se eligieron conscientemente: se aprendieron y funcionan como gafas que no sabes que llevas puestas."},{"q":"¿Cómo se forman?","a":"A partir de experiencias repetidas o muy intensas, de lo que oíste en tu familia y tu entorno, de la cultura y de las conclusiones que sacaste de niño para entender lo que vivías. En su momento tuvieron sentido; el problema es que a veces siguen funcionando cuando ya no encajan con tu vida."},{"q":"¿Qué tipos hay?","a":"La terapia cognitiva distingue tres niveles: creencias nucleares (ideas profundas y globales, como «no valgo»), creencias intermedias (reglas y suposiciones, como «si no lo hago perfecto, me rechazarán») y pensamientos automáticos (lo que te dices en el momento, como «lo voy a estropear»). Trabajar los pensamientos ayuda a llegar a las creencias."},{"q":"¿Qué es una creencia limitante?","a":"Una creencia que te impide actuar según lo que te importa o que te hace sufrir más de lo necesario, y que además no se ajusta del todo a los hechos. No es «una creencia negativa»: «hay riesgos al invertir» es negativa pero útil."},{"q":"¿Por qué se mantienen aunque nos hagan daño?","a":"Porque nos fijamos más en lo que las confirma (sesgo de confirmación), evitamos las situaciones que podrían desmentirlas y a veces actuamos de forma que las hace realidad (profecía autocumplida). También pueden protegernos: «no soy capaz» evita el riesgo de intentarlo y fracasar."},{"q":"¿Una creencia es lo mismo que un hecho?","a":"No. «Suspendí el examen» es un hecho; «soy torpe» es una creencia. Las creencias se sienten como hechos porque llevan mucho tiempo con nosotros. Distinguirlos es el primer paso para cambiarlas."},{"q":"¿Se pueden cambiar?","a":"Sí, aunque lleva tiempo. La terapia cognitiva tiene buena evidencia en cambiar creencias mediante el cuestionamiento y, sobre todo, los experimentos conductuales: probar en la realidad lo que predice la creencia. La investigación sobre mentalidad de crecimiento muestra que creer que las capacidades pueden desarrollarse cambia cómo afrontamos los retos, aunque los efectos de las intervenciones breves son modestos."},{"q":"¿Sirven las afirmaciones positivas?","a":"Depende. Repetirte algo que no crees en absoluto («soy maravilloso») puede tener el efecto contrario en personas con baja autoestima. Funcionan mejor las creencias alternativas creíbles y realistas, y sobre todo reunir pruebas reales a su favor."},{"q":"¿Qué papel tiene la acción?","a":"Central. Las creencias cambian más con experiencias que con argumentos. Actuar «como si» la creencia nueva fuera cierta, en pasos pequeños, genera las pruebas que la mente necesita."},{"q":"¿Cuánto se tarda?","a":"Depende de lo antigua y profunda que sea la creencia. Algunas pierden fuerza en semanas; las nucleares pueden llevar meses. Lo normal es que la credibilidad baje poco a poco, con altibajos."},{"q":"¿Cómo sé que una creencia está cambiando?","a":"Te la crees menos cuando aparece, la detectas antes, actúas aunque aparezca y encuentras pruebas de la creencia nueva sin buscarlas tanto."},{"q":"¿Cuándo conviene pedir ayuda profesional?","a":"Cuando una creencia está ligada a un trauma, a una depresión o ansiedad intensas, o te hace pensar que no merece la pena vivir. Un psicólogo puede trabajarla contigo con seguridad."}],"noes":["No es pensar en positivo ni negar los problemas reales.","No es culparte por lo que crees: las creencias se aprendieron.","No es sustituir una idea por otra a la fuerza.","No es despreciar lo que aprendiste de tu familia: puedes agradecerlo y revisarlo.","No es un tratamiento psicológico."],"niveles":[["Nuclear","Idea profunda sobre ti, los demás o el mundo.","«No soy suficiente»"],["Intermedia","Regla o suposición que se deriva de ella.","«Si no lo hago perfecto, me rechazarán»"],["Pensamiento automático","Lo que te dices en el momento.","«Seguro que lo estropeo»"]],"preguntas":[["dice","¿Qué me dice exactamente esta creencia? ¿Qué regla me impone?"],["origen","¿Desde cuándo la tengo? ¿De quién o de qué experiencia la aprendí?"],["protege","¿De qué me ha protegido? ¿Para qué me sirvió en su momento?"],["cuesta","¿Qué me está costando hoy? ¿Qué no hago por culpa de ella?"],["favor","¿Qué pruebas reales tengo a favor?"],["contra","¿Qué pruebas tengo en contra o qué excepciones recuerdo?"],["sinella","¿Qué haría distinto esta semana si no me la creyera?"]],"estados":[["activa","Me limita"],["cuestionando","La estoy cuestionando"],["transformada","Ya no me limita"]],"evdims":[{"id":"detectar","n":"Detectar mis creencias","b":["No sé qué creencias me limitan.","Las intuyo, pero me cuesta nombrarlas.","Identifico algunas cuando alguien me las señala.","Detecto mis creencias en el momento en que aparecen.","Las veo venir y sé qué situaciones las activan."]},{"id":"hechos","n":"Separar hechos de interpretaciones","b":["Mis creencias me parecen hechos indiscutibles.","A veces dudo, pero suelo darlas por ciertas.","Distingo hechos de interpretaciones si me paro a pensarlo.","Suelo distinguirlos en el momento.","Distingo con facilidad lo que pasó de lo que me cuento."]},{"id":"cuestionar","n":"Cuestionarlas","b":["Nunca cuestiono lo que creo.","Lo intento, pero vuelvo enseguida a la creencia.","Busco pruebas a favor y en contra de vez en cuando.","Cuestiono mis creencias con preguntas concretas.","Las cuestiono con curiosidad, sin juzgarme."]},{"id":"credibilidad","n":"Libre de la creencia limitante","b":["Me la creo totalmente.","Me la creo casi siempre.","Me la creo a medias.","Me la creo poco y solo en momentos difíciles.","Apenas me la creo; la reconozco como una idea vieja."]},{"id":"nueva","n":"Fuerza de la creencia nueva","b":["No me creo la alternativa.","Me parece cierta solo en teoría.","A veces la siento cierta.","La siento cierta la mayor parte del tiempo.","Es mi forma natural de verlo."]},{"id":"accion","n":"Actuar a pesar de la creencia","b":["La creencia decide lo que hago.","Evito casi todo lo que la desafía.","Actúo a pesar de ella en situaciones fáciles.","Actúo a pesar de ella la mayoría de las veces.","Hago lo que me importa aunque la creencia aparezca."]},{"id":"flexibilidad","n":"Mentalidad de crecimiento","b":["Creo que soy como soy y no puedo cambiar.","Creo que otros pueden cambiar, pero yo no.","Creo que puedo mejorar en algunas cosas.","Veo los errores como información para aprender.","Busco retos porque sé que me hacen crecer."]},{"id":"compasion","n":"Tratarme con comprensión","b":["Me castigo por tener estas creencias.","Me juzgo a menudo por ellas.","Alterno el juicio con algo de comprensión.","Entiendo de dónde vienen mis creencias.","Me trato con comprensión mientras las cambio."]}],"refs":[]};
var CRM_EJ = [{"id":"detectar","n":"Detectar la creencia","f":"detectar","dur":10,"obj":"Poner en palabras una creencia que te limita.","desc":"Muchas creencias funcionan en silencio. Se detectan mirando las situaciones en las que te frenas o sufres más de la cuenta.","pasos":["Piensa en una situación reciente en la que te frenaste o te sentiste mal.","Escribe qué te dijiste en ese momento, tal cual.","Pregúntate: «Si eso fuera verdad, ¿qué diría de mí, de los demás o del mundo?».","Escribe la creencia en una frase corta."],"preguntas":["La situación:","Lo que me dije:","La creencia que hay debajo:"],"resultado":"Una creencia concreta con la que trabajar.","precaucion":"Si aparece una creencia muy dolorosa sobre tu valor como persona, trabájala poco a poco o con apoyo."},{"id":"flecha","n":"La flecha descendente","f":"detectar","dur":12,"obj":"Llegar de un pensamiento automático a la creencia profunda que lo sostiene.","desc":"Técnica de la terapia cognitiva: preguntarse repetidamente qué significaría si el pensamiento fuera cierto.","pasos":["Escribe un pensamiento que te moleste (por ejemplo: «Mi jefe no ha contestado mi correo»).","Pregúntate: «Si eso fuera cierto, ¿qué significaría?». Escribe la respuesta.","Repite la pregunta con la nueva respuesta, tres o cuatro veces.","Para cuando llegues a una frase sobre ti, los demás o el mundo. Esa es la creencia."],"preguntas":["Pensamiento de partida:","¿Y eso qué significaría?","¿Y eso qué significaría?","La creencia de fondo:"],"resultado":"Ver cómo un pensamiento pequeño se conecta con una creencia grande.","precaucion":"Es normal que la creencia final remueva. Respira y trátate con amabilidad."},{"id":"hechos","n":"Hecho o interpretación","f":"hechos","dur":8,"obj":"Separar lo que ocurrió de lo que te cuentas sobre ello.","desc":"Basado en la filosofía estoica y en la terapia cognitiva: las creencias se disfrazan de hechos.","pasos":["Escribe la situación solo con hechos observables, como lo grabaría una cámara.","Escribe tu interpretación.","Escribe dos interpretaciones alternativas posibles.","Pregúntate cuál es más probable con los datos que tienes."],"preguntas":["Los hechos:","Mi interpretación:","Otras dos interpretaciones:"],"resultado":"Más distancia entre lo que pasa y lo que crees que significa.","precaucion":"Algunas interpretaciones negativas son correctas. No se trata de negarlas, sino de comprobarlas."},{"id":"abc","n":"El modelo ABC","f":"hechos","dur":10,"obj":"Ver cómo una creencia conecta una situación con tu emoción y tu reacción.","desc":"Modelo ABC: A (acontecimiento) no causa C (consecuencia emocional) directamente; pasa por B (creencia).","pasos":["A: describe el acontecimiento.","C: describe cómo te sentiste y qué hiciste.","B: escribe qué creíste en ese momento que explica esa reacción.","Pregúntate: con otra creencia, ¿cómo habría sido C?"],"preguntas":["A · Acontecimiento:","B · Creencia:","C · Emoción y reacción:","Con otra creencia, ¿qué habría pasado?"],"resultado":"Entender que puedes influir en tu reacción cambiando la creencia.","precaucion":"No significa que tus emociones sean culpa tuya; solo que tienes margen."},{"id":"evidencias","n":"Pruebas a favor y en contra","f":"cuestionar","dur":15,"obj":"Examinar la creencia como lo haría un buen juez: con pruebas.","desc":"El cuestionamiento de evidencias es una de las técnicas centrales de la terapia cognitiva.","pasos":["Escribe la creencia y cuánto te la crees (0–100 %).","Escribe las pruebas a favor: hechos, no sensaciones.","Escribe las pruebas en contra y las excepciones.","Escribe una conclusión equilibrada.","Vuelve a puntuar cuánto te la crees."],"preguntas":["Pruebas a favor:","Pruebas en contra y excepciones:","Conclusión equilibrada:"],"resultado":"Una visión más realista, que suele bajar la credibilidad de la creencia.","precaucion":"Si no encuentras pruebas en contra, pide ayuda a alguien de confianza: a solas es fácil no verlas."},{"id":"socratico","n":"Preguntas socráticas","f":"cuestionar","dur":10,"obj":"Cuestionar la creencia con preguntas, sin pelearte con ella.","desc":"Inspirado en el método socrático: preguntar en lugar de afirmar.","pasos":["¿Es siempre verdad? ¿Hay alguna excepción?","¿Cómo lo sé? ¿Lo pensaría igual otra persona?","¿Qué le diría a un amigo que pensara esto?","¿Qué es lo peor, lo mejor y lo más probable que pase?","¿Me ayuda pensarlo así?"],"preguntas":["Mis respuestas:"],"resultado":"Abrir grietas en una creencia rígida.","precaucion":"Hazlo con curiosidad, no como un juicio contra ti."},{"id":"doble","n":"El doble rasero","f":"cuestionar","dur":8,"obj":"Comprobar si te aplicas una regla más dura que a los demás.","desc":"Solemos juzgarnos con más dureza que a cualquier otra persona.","pasos":["Imagina que un amigo te cuenta que cree esto de sí mismo.","Escribe qué le dirías.","Pregúntate por qué no te lo dices a ti."],"preguntas":["Lo que le diría a un amigo:","¿Por qué no me lo digo a mí?"],"resultado":"Una mirada más justa y compasiva sobre ti.","precaucion":"Si te cuesta, imagina a alguien concreto a quien quieras."},{"id":"continuo","n":"El continuo","f":"cuestionar","dur":10,"obj":"Pasar del todo o nada a una escala de grises.","desc":"Las creencias nucleares suelen ser absolutas («soy un fracaso»). Situarlas en una escala las hace más realistas.","pasos":["Dibuja una línea de 0 a 100 sobre la cualidad (por ejemplo, «éxito»).","Coloca a varias personas que conoces.","Colócate a ti, con datos.","Observa si de verdad estás en el extremo."],"preguntas":["Dónde me sitúo y por qué:"],"resultado":"Reconocer que no eres «todo» ni «nada».","precaucion":"Compárate con personas reales, no con ideales."},{"id":"origen","n":"De dónde viene","f":"detectar","dur":12,"obj":"Entender cuándo y de quién aprendiste la creencia.","desc":"Conocer el origen ayuda a ver la creencia como algo aprendido, no como una verdad sobre ti.","pasos":["Recuerda la primera vez que pensaste así o lo oíste.","Escribe quién lo decía o qué experiencia lo enseñó.","Pregúntate si esa persona o situación tenía razón, o solo su punto de vista.","Escribe qué tenía sentido entonces y ya no."],"preguntas":["Cuándo y de quién la aprendí:","Lo que tenía sentido entonces:","Lo que ya no encaja hoy:"],"resultado":"Más distancia: «esto lo aprendí, no lo soy».","precaucion":"No se trata de culpar a nadie. Si aparece un recuerdo doloroso, para cuando lo necesites."},{"id":"costes","n":"Coste y beneficio","f":"accion","dur":10,"obj":"Ver qué te da y qué te quita la creencia.","desc":"Las creencias se mantienen porque algo nos dan (protección, comodidad). Ver los costes da motivación para cambiarlas.","pasos":["Escribe qué te aporta creerla (por ejemplo, evitar el riesgo de fracasar).","Escribe qué te cuesta (oportunidades, relaciones, salud).","Decide si quieres seguir pagando ese precio."],"preguntas":["Lo que me aporta:","Lo que me cuesta:","Mi decisión:"],"resultado":"Una razón propia para cambiar.","precaucion":"Reconocer el beneficio no es un fallo: es entenderte."},{"id":"alternativa","n":"Construir la creencia nueva","f":"nueva","dur":12,"obj":"Formular una creencia alternativa realista y creíble.","desc":"Funciona mejor una alternativa creíble que una afirmación exagerada.","pasos":["Escribe la creencia limitante.","Escribe una alternativa que sea verdad aunque te cueste sentirla («puedo aprender…» mejor que «soy brillante»).","Puntúa cuánto te la crees (0–100 %). Si es menos de 20 %, suavízala.","Escribe tres pruebas, aunque sean pequeñas, de que la nueva es cierta."],"preguntas":["Creencia nueva:","Tres pruebas a favor:"],"resultado":"Una creencia nueva con la que puedes empezar a trabajar.","precaucion":"Evita las alternativas que niegan problemas reales."},{"id":"registro","n":"Registro de pruebas positivas","f":"nueva","dur":3,"obj":"Reunir cada día pruebas de la creencia nueva.","desc":"Técnica de terapia cognitiva: anotar a diario pequeños datos que apoyan la creencia nueva, porque la mente tiende a no verlos.","pasos":["Escribe tu creencia nueva arriba.","Cada noche, anota al menos una situación del día que la apoye, por pequeña que sea.","Una vez por semana, relee la lista."],"preguntas":["Pruebas de hoy:"],"resultado":"Con las semanas, la creencia nueva gana peso.","precaucion":"Cuenta también las pruebas pequeñas: son las que más se olvidan."},{"id":"experimento","n":"Experimento conductual","f":"accion","dur":20,"obj":"Poner a prueba la creencia en la vida real.","desc":"Los experimentos conductuales son de lo más eficaz para cambiar creencias: la experiencia convence más que los argumentos.","pasos":["Escribe la predicción de la creencia («si pido ayuda, me dirán que no»).","Diseña una prueba pequeña y segura.","Hazla.","Escribe qué pasó de verdad.","Compara con la predicción y saca una conclusión."],"preguntas":["Predicción:","Mi prueba:","Qué pasó:","Conclusión:"],"resultado":"Datos reales que suelen contradecir la creencia, o que te ayudan a ajustarla.","precaucion":"Empieza por pruebas pequeñas y seguras. Si la predicción se cumple, aprende de ello sin castigarte."},{"id":"comosi","n":"Actuar como si","f":"accion","dur":5,"obj":"Comportarte un día como si la creencia nueva fuera cierta.","desc":"Las acciones crean pruebas. Actuar según la creencia nueva, en pasos pequeños, la refuerza.","pasos":["Elige una situación de hoy.","Pregúntate: «Si creyera lo nuevo, ¿qué haría aquí?».","Hazlo, aunque sea en pequeño.","Por la noche, escribe qué pasó y cómo te sentiste."],"preguntas":["Qué hice:","Qué pasó:"],"resultado":"Experiencias que la mente puede usar como pruebas.","precaucion":"«Como si» no significa fingir emociones, sino probar conductas."},{"id":"intencion","n":"Si… entonces…","f":"accion","dur":5,"obj":"Preparar una respuesta para cuando aparezca la creencia.","desc":"Las intenciones de implementación aumentan la probabilidad de actuar como queremos.","pasos":["Identifica la situación en la que suele aparecer la creencia.","Escribe: «Si aparece [creencia] cuando [situación], entonces [acción concreta]».","Repítela en voz alta."],"preguntas":["Mi plan si… entonces…:"],"resultado":"Una respuesta automática nueva ante un disparador viejo.","precaucion":"Elige acciones pequeñas y realistas."},{"id":"palabras","n":"Siempre, nunca, todo, nadie","f":"hechos","dur":5,"obj":"Detectar las palabras absolutas que sostienen la creencia.","desc":"Las creencias limitantes suelen usar absolutos. Cambiarlos por palabras más precisas las ajusta a la realidad.","pasos":["Escribe la creencia.","Subraya los absolutos: siempre, nunca, todo, nadie, nada.","Reescríbela con palabras precisas: «a veces», «en esta situación», «todavía»."],"preguntas":["La creencia reescrita:"],"resultado":"Una versión más justa y menos pesada.","precaucion":"No cambies solo las palabras: comprueba que la nueva frase es verdad."},{"id":"todavia","n":"El poder del «todavía»","f":"flexibilidad","dur":5,"obj":"Pasar de una mentalidad fija a una de crecimiento.","desc":"Añadir «todavía» a «no sé» o «no puedo» recuerda que las capacidades se desarrollan.","pasos":["Escribe tres frases del tipo «no soy capaz de…» o «no sé…».","Añade «todavía» a cada una.","Escribe un primer paso para aprenderlo."],"preguntas":["Mis frases con «todavía»:","Primer paso:"],"resultado":"Ver tus límites como puntos de partida.","precaucion":"No todo se puede aprender a cualquier nivel; el objetivo es mejorar, no la perfección."},{"id":"exitos","n":"Mi historia de logros","f":"nueva","dur":15,"obj":"Recordar momentos que contradicen la creencia.","desc":"La memoria favorece lo que confirma nuestras creencias. Recuperar logros olvidados equilibra la balanza.","pasos":["Divide tu vida en etapas (infancia, estudios, trabajo, relaciones…).","Escribe al menos un logro o momento de valía en cada etapa.","Relee la lista y pregúntate qué dice de ti."],"preguntas":["Mis logros por etapas:","Qué dicen de mí:"],"resultado":"Pruebas acumuladas a favor de una visión más justa de ti.","precaucion":"Cuentan también los logros pequeños o que nadie vio."},{"id":"preguntar","n":"Preguntar a otros","f":"cuestionar","dur":10,"obj":"Contrastar la creencia con la mirada de personas de confianza.","desc":"Una prueba de realidad social: los demás no siempre nos ven como creemos.","pasos":["Elige a dos o tres personas de confianza.","Pregúntales algo concreto relacionado con la creencia (por ejemplo, «¿en qué crees que soy bueno?»).","Escribe sus respuestas sin discutirlas."],"preguntas":["Lo que me dijeron:","Lo que me sorprendió:"],"resultado":"Información externa que suele desmentir la creencia.","precaucion":"Elige personas que te traten bien."},{"id":"autocompasion","n":"Comprender mis creencias","f":"compasion","dur":8,"obj":"Tratarte con comprensión por tener creencias limitantes.","desc":"Las creencias se aprendieron por buenas razones. Juzgarte por tenerlas solo añade otra creencia limitante.","pasos":["Escribe la creencia.","Escribe qué viviste que hace comprensible que la creyeras.","Dite: «Tiene sentido que lo creyera. Ahora puedo elegir otra cosa»."],"preguntas":["Por qué tiene sentido que la creyera:"],"resultado":"Cambiar desde la amabilidad, no desde el reproche.","precaucion":"Si aparece mucho dolor de la infancia, considera hacerlo acompañado."},{"id":"carta","n":"Carta de despedida a la creencia","f":"credibilidad","dur":15,"obj":"Despedirte de una creencia que ya no te sirve.","desc":"Escribir a la creencia como si fuera alguien que te acompañó ayuda a reconocer su función y soltarla (escritura expresiva).","pasos":["Escribe a la creencia: «Querida creencia de que…».","Agradécele lo que te protegió.","Dile lo que te ha costado.","Dile qué creencia ocupará su lugar."],"preguntas":["Mi carta:"],"resultado":"Un cierre simbólico que refuerza el cambio.","precaucion":"Puede remover emociones; date tiempo después."},{"id":"futuro","n":"Mi yo con la creencia nueva","f":"nueva","dur":10,"obj":"Imaginar con detalle cómo vivirías con la creencia nueva.","desc":"Imaginar conductas concretas prepara para hacerlas, sobre todo si después se planifican.","pasos":["Imagina un día dentro de un año en el que ya crees lo nuevo.","Escribe qué haces, cómo hablas y qué decides.","Escribe qué obstáculo podría aparecer.","Escribe qué harás cuando aparezca."],"preguntas":["Cómo es ese día:","El obstáculo y qué haré:"],"resultado":"Una imagen clara y un plan para acercarte a ella.","precaucion":"Imaginar no sustituye a actuar: termina con una acción concreta."},{"id":"identidad","n":"De creencia a identidad","f":"nueva","dur":8,"obj":"Convertir la creencia nueva en hábitos que la demuestren.","desc":"Cada acción es un voto por la persona que quieres ser. Los hábitos pequeños sostienen la creencia nueva.","pasos":["Escribe la creencia nueva como identidad («soy alguien que…»).","Elige un hábito diario de dos minutos que la demuestre.","Decide cuándo y dónde lo harás."],"preguntas":["Soy alguien que…","Mi hábito de dos minutos:","Cuándo y dónde:"],"resultado":"Un gesto diario que refuerza la creencia nueva.","precaucion":"Empieza tan pequeño que no puedas fallar."}];
var CRM_PROG = {"sems":[{"n":1,"t":"Descubrir","d":"Detectar tus creencias, entender de dónde vienen y separar hechos de interpretaciones."},{"n":2,"t":"Cuestionar","d":"Examinar tus creencias con pruebas y preguntas, con curiosidad y sin juzgarte."},{"n":3,"t":"Construir","d":"Formular creencias nuevas, realistas y creíbles, y empezar a reunir pruebas a su favor."},{"n":4,"t":"Actuar e integrar","d":"Ponerlas a prueba en la vida real y convertirlas en hábitos."}],"dias":[{"sem":1,"tema":"Qué es una creencia","conc":"Una creencia es una idea que das por cierta y desde la que interpretas lo que te pasa. Muchas se aprendieron sin elegirlas.","ej":"","pregs":["¿Qué creencia sobre mí he dado siempre por cierta?"],"accion":"Lee en Descripción las preguntas para entender las creencias.","min":10},{"sem":1,"tema":"Mi test","conc":"Puntuar creencias habituales ayuda a reconocer las propias.","ej":"","pregs":["¿Cuáles de estas creencias me suenan?"],"accion":"Haz el test y añade al «Registro» las dos que más te limiten.","min":15},{"sem":1,"tema":"Detectar la creencia","conc":"Las creencias aparecen en las situaciones en las que te frenas o sufres más de la cuenta.","ej":"detectar","pregs":["¿En qué situación de hoy apareció?"],"accion":"Haz el ejercicio con una situación reciente.","min":10},{"sem":1,"tema":"Bajar a la raíz","conc":"Debajo de cada pensamiento automático suele haber una creencia más profunda.","ej":"flecha","pregs":["¿A qué creencia de fondo llegué?"],"accion":"Haz la flecha descendente.","min":12},{"sem":1,"tema":"De dónde viene","conc":"Ver la creencia como algo aprendido te da distancia: «esto lo aprendí, no lo soy».","ej":"origen","pregs":["¿De quién o de qué la aprendí?"],"accion":"Haz el ejercicio y responde en tu creencia «¿desde cuándo la tengo?».","min":12},{"sem":1,"tema":"Hechos e interpretaciones","conc":"Las creencias se disfrazan de hechos. Separarlos es el primer paso para cambiarlas.","ej":"hechos","pregs":["¿Qué parte era hecho y qué parte interpretación?"],"accion":"Haz el ejercicio con algo que te pasó esta semana.","min":8},{"sem":1,"tema":"Evaluación inicial","conc":"Medimos tu punto de partida en ocho aspectos. Cambiar una creencia es un proceso, no un interruptor.","ej":"","pregs":["¿Qué he descubierto esta semana?"],"accion":"Haz tu autoevaluación inicial desde la pestaña Evaluación.","min":10},{"sem":2,"tema":"El modelo ABC","conc":"Entre lo que pasa y cómo reaccionas hay una creencia.","ej":"abc","pregs":["¿Cómo habría reaccionado con otra creencia?"],"accion":"Haz el ABC de una situación de hoy.","min":10},{"sem":2,"tema":"Pruebas a favor y en contra","conc":"Examina la creencia como un juez: con hechos, no con sensaciones.","ej":"evidencias","pregs":["¿Qué conclusión equilibrada saco?"],"accion":"Haz el ejercicio con tu creencia principal y anota cuánto te la crees antes y después.","min":15},{"sem":2,"tema":"Preguntas socráticas","conc":"Preguntar abre grietas en las ideas rígidas mejor que discutir con ellas.","ej":"socratico","pregs":["¿Qué pregunta me ha hecho dudar más?"],"accion":"Responde a las cinco preguntas.","min":10},{"sem":2,"tema":"El doble rasero","conc":"Solemos juzgarnos con una dureza que no aplicaríamos a nadie.","ej":"doble","pregs":["¿Qué le diría a un amigo?"],"accion":"Haz el ejercicio y dite en voz alta lo que le dirías a ese amigo.","min":8},{"sem":2,"tema":"Todo o nada","conc":"Las creencias absolutas se suavizan cuando las colocas en una escala.","ej":"continuo","pregs":["¿Dónde me sitúo de verdad?"],"accion":"Haz el continuo.","min":10},{"sem":2,"tema":"Siempre y nunca","conc":"Los absolutos sostienen las creencias. Las palabras precisas las ajustan a la realidad.","ej":"palabras","pregs":["¿Cómo queda la creencia reescrita?"],"accion":"Reescribe tu creencia sin absolutos.","min":5},{"sem":2,"tema":"Lo que me cuesta","conc":"Las creencias se mantienen porque algo nos dan. Ver lo que nos quitan da motivación.","ej":"costes","pregs":["¿Quiero seguir pagando este precio?"],"accion":"Haz el ejercicio de coste y beneficio.","min":10},{"sem":3,"tema":"Comprender mis creencias","conc":"Tus creencias tuvieron sentido. Juzgarte por ellas no ayuda a cambiarlas.","ej":"autocompasion","pregs":["¿Por qué tiene sentido que lo creyera?"],"accion":"Haz el ejercicio y escucha una de las Meditaciones.","min":15},{"sem":3,"tema":"La creencia nueva","conc":"Una alternativa creíble funciona mejor que una afirmación exagerada.","ej":"alternativa","pregs":["¿Cuánto me creo la nueva (0–100 %)?"],"accion":"Escribe la creencia nueva en tu ficha del «Registro».","min":12},{"sem":3,"tema":"Reunir pruebas","conc":"La mente no ve las pruebas de lo nuevo si no las busca.","ej":"registro","pregs":["¿Qué prueba encontré hoy?"],"accion":"Anota en Tareas diarias una prueba a favor de la creencia nueva. Hazlo cada día desde hoy.","min":5},{"sem":3,"tema":"Mi historia de logros","conc":"Recuperar logros olvidados equilibra la balanza de la memoria.","ej":"exitos","pregs":["¿Qué dicen de mí estos logros?"],"accion":"Escribe al menos un logro por etapa de tu vida.","min":15},{"sem":3,"tema":"Lo que ven otros","conc":"Los demás no siempre nos ven como creemos.","ej":"preguntar","pregs":["¿Qué me sorprendió?"],"accion":"Pregunta a dos personas de confianza.","min":10},{"sem":3,"tema":"El poder del «todavía»","conc":"Las capacidades se desarrollan con práctica.","ej":"todavia","pregs":["¿Qué primer paso puedo dar?"],"accion":"Reescribe tres «no puedo» con «todavía».","min":5},{"sem":3,"tema":"Mi yo con la creencia nueva","conc":"Imaginar y luego planificar los obstáculos prepara para actuar.","ej":"futuro","pregs":["¿Qué obstáculo aparecerá y qué haré?"],"accion":"Haz el ejercicio y elige una acción para mañana.","min":10},{"sem":4,"tema":"Experimento conductual","conc":"La experiencia convence más que los argumentos.","ej":"experimento","pregs":["¿Qué pasó comparado con la predicción?"],"accion":"Diseña y haz un experimento pequeño y seguro.","min":20},{"sem":4,"tema":"Actuar como si","conc":"Las acciones crean las pruebas que la creencia nueva necesita.","ej":"comosi","pregs":["¿Qué hice distinto hoy?"],"accion":"Actúa hoy una vez como si creyeras lo nuevo.","min":5},{"sem":4,"tema":"Si… entonces…","conc":"Preparar la respuesta aumenta la probabilidad de actuar como quieres.","ej":"intencion","pregs":["¿Cuál es mi plan?"],"accion":"Escribe tu plan y repítelo en voz alta.","min":5},{"sem":4,"tema":"Segundo experimento","conc":"Repetir pruebas en situaciones distintas consolida el cambio.","ej":"experimento","pregs":["¿Qué he aprendido de los dos experimentos?"],"accion":"Haz un experimento algo más difícil que el primero.","min":20},{"sem":4,"tema":"De creencia a identidad","conc":"Cada acción es un voto por la persona que quieres ser.","ej":"identidad","pregs":["¿Soy alguien que…?"],"accion":"Elige tu hábito de dos minutos y hazlo hoy.","min":8},{"sem":4,"tema":"Despedir la creencia vieja","conc":"Reconocer lo que la creencia te dio ayuda a soltarla.","ej":"carta","pregs":["¿Qué le agradezco y qué le digo adiós?"],"accion":"Escribe tu carta de despedida.","min":15},{"sem":4,"tema":"Repasar las pruebas","conc":"Releer las pruebas acumuladas refuerza la creencia nueva.","ej":"","pregs":["¿Cuánto me creo ahora la vieja y la nueva?"],"accion":"Relee tus registros de Tareas diarias y actualiza el estado de tus creencias.","min":10},{"sem":4,"tema":"Mi siguiente creencia","conc":"El método sirve para cualquier creencia. Elegir la siguiente mantiene el impulso.","ej":"","pregs":["¿Qué creencia quiero trabajar después?"],"accion":"Elige la siguiente creencia en tu lista.","min":10},{"sem":4,"tema":"Evaluación final","conc":"Compara con tu punto de partida. Avanzar no es no tener nunca la creencia vieja, sino que decida menos por ti.","ej":"","pregs":["¿Qué ha cambiado en estos 30 días?","¿Qué quiero seguir practicando?"],"accion":"Haz la evaluación final en Biblioteca › Evaluación.","min":15}]};
/* Programa de 90 días: tres etapas de 30 días (cuatro fases cada una) sobre la base de 30 días. */
(function(){
  var base = CRM_PROG.dias.slice(0, 30), bs = CRM_PROG.sems.slice(0, 4), sems = [], dias = [];
  var ciclos = [["Etapa 1", "Tu primera creencia"], ["Etapa 2", "Profundizar con otra creencia"], ["Etapa 3", "Consolidar e integrar"]];
  ciclos.forEach(function(cy, ci){
    bs.forEach(function(s){ sems.push({n:ci*4+s.n, t:s.t, d:s.d, ciclo:ci+1, ct:cy[0]+": "+cy[1]}); });
    base.forEach(function(d0, i){
      var x = JSON.parse(JSON.stringify(d0)); x.sem = ci*4+d0.sem;
      if(ci>0 && i===0){ x.tema = ci===1 ? "Nueva etapa: otra creencia" : "Última etapa: consolidar"; x.ej = "";
        x.conc = ci===1 ? "Empiezas la segunda etapa. Aplicas el mismo método a otra creencia, o profundizas en la primera si aún pesa mucho." : "Empiezas la última etapa. Ahora se trata de que lo nuevo se vuelva costumbre.";
        x.pregs = [ci===1 ? "¿Qué creencia trabajaré en esta etapa?" : "¿Qué ha cambiado desde el día 1?"]; x.accion = ci===1 ? "Elige en Registro la creencia de esta etapa y rellena su ficha." : "Relee tu Registro y marca en qué punto está cada creencia."; }
      else if(ci>0 && i===6){ x.tema = "Revisión de la semana"; x.ej = ""; x.conc = "Mirar atrás una semana ayuda a ver cambios que en el día a día no se notan.";
        x.pregs = ["¿Qué ha cambiado esta semana?"]; x.accion = "Compara en Tareas diarias cuánto te crees la vieja y la nueva con hace una semana."; }
      else if(ci===2 && i===28){ x.tema = "Mi plan para seguir"; x.ej = ""; x.conc = "Terminar el programa no es dejar de practicar. Elegir pocas prácticas y mantenerlas es lo que sostiene el cambio.";
        x.pregs = ["¿Qué prácticas mantendré después de los 90 días?"]; x.accion = "Escribe las dos o tres prácticas que vas a mantener."; }
      else if(i===29 && ci<2){ x.tema = "Evaluación de seguimiento"; x.conc = "Mide cómo vas en los ocho aspectos y compáralo con tu punto de partida. Cambiar una creencia es un proceso con altibajos.";
        x.pregs = ["¿Qué ha cambiado en esta etapa?", "¿Qué quiero trabajar en la siguiente?"]; x.accion = "Haz una autoevaluación desde la pestaña Evaluación."; }
      else if(i===29 && ci===2){ x.pregs = ["¿Qué ha cambiado en estos 90 días?", "¿Qué quiero seguir practicando?"]; }
      else if(ci>0 && x.conc){ x.conc = (ci===1 ? "Con tu creencia de esta etapa: " : "Para afianzar el cambio: ")+x.conc.charAt(0).toLowerCase()+x.conc.slice(1); }
      dias.push(x);
    });
  });
  CRM_PROG.sems = sems; CRM_PROG.dias = dias;
})();
var CRM_EJ_IDX = {}; CRM_EJ.forEach(function(e){ CRM_EJ_IDX[e.id] = e; });
var CRM_GRUPOS = [["detectar","Descubrir",["detectar","flecha","origen","hechos","abc","palabras"]],["cuestionar","Cuestionar",["evidencias","socratico","doble","continuo","preguntar","costes"]],["nueva","Construir",["alternativa","registro","exitos","futuro","todavia","carta"]],["actuar","Actuar",["experimento","comosi","intencion","identidad","autocompasion"]]];
var CRM_GRUPO = {}; CRM_GRUPOS.forEach(function(g){ g[2].forEach(function(id){ CRM_GRUPO[id] = g; }); });
/* ---- Cuestionario unificado de creencias (sustituye a los 23 ejercicios sueltos) ----
   Basado en la «Investigación maestra» de The Value: cuatro etapas (Descubrir, Cuestionar,
   Construir, Actuar), escala de identificación 0–100 separada de la disposición al cambio,
   comprensión antes que sustitución y acción pequeña y medible. Una pregunta por pantalla.
   Es un cuestionario de autoconocimiento: no es un diagnóstico ni una escala validada.
   Borrador por creencia en config/creencias.cq[creId]; cada avance se guarda también en
   m.ejs (ej:"cuestionario") para Evaluación y vuelca en la ficha (resp, nueva, log). */
var CRM_CQ_ETAPAS = {
  detectar:{p:"¿Qué creo y por qué lo creo?", obj:"Identificar la creencia con tus propias palabras, entender de dónde viene, qué función cumple y cómo influye en tu vida.",
    edu:"Una creencia es una idea que das por cierta y desde la que interpretas lo que te pasa. Muchas se aprendieron por buenas razones y funcionan sin que las notemos: se descubren mirando situaciones concretas.",
    res:"Tu creencia formulada, su origen y cuánto te identificas con ella.", av:"Para avanzar: haber escrito la creencia con tus palabras y puntuado cuánto te identificas con ella."},
  cuestionar:{p:"¿Es realmente cierto lo que creo?", obj:"Examinar la creencia con pruebas, buscar generalizaciones, sesgos y contradicciones, y ver qué consecuencias tiene.",
    edu:"Cuestionar no es pelearse con la creencia ni cambiarla por una frase positiva. Es comprobarla como lo haría un buen juez: algunas partes pueden ser ciertas y otras no.",
    res:"Una evaluación crítica y equilibrada de la creencia.", av:"Para avanzar: haber revisado pruebas a favor y en contra y escrito una conclusión equilibrada."},
  nueva:{p:"¿Qué interpretación tiene más sentido?", obj:"Formular una creencia alternativa realista, flexible, coherente con tus valores y que sientas verdadera.",
    edu:"Funciona mejor una creencia más precisa que una afirmación exagerada. La nueva no tiene que ser perfecta ni positiva: tiene que poder sostenerse con hechos y orientar decisiones.",
    res:"Una creencia nueva formulada conscientemente y las pruebas que la sostienen.", av:"Para avanzar: haber formulado la creencia nueva y puntuado cuánto te identificas con ella."},
  actuar:{p:"¿Qué voy a hacer para vivir de acuerdo con ella?", obj:"Convertir la nueva perspectiva en una acción pequeña, ponerla a prueba, observar qué pasa y aprender.",
    edu:"Las creencias cambian sobre todo con experiencias: cada acción pequeña te da datos reales para evaluar la creencia nueva y fortalecerla.",
    res:"Un plan de acción concreto y, después, evidencia de lo que pasó.", av:"Para terminar: haber definido una primera acción y, cuando la hagas, volver a puntuar ambas creencias."}
};
var CRM_CQ = [
  /* DESCUBRIR · de la situación concreta a la creencia, su significado, origen y función */
  {id:"d_sit", f:"detectar", q:"Piensa en una situación reciente en la que apareció esta creencia. ¿Qué pasó (solo hechos, como lo grabaría una cámara) y qué pensaste en ese momento?", h:"Primero los hechos; después la frase tal como sonó en tu cabeza.", de:["detectar","hechos","abc","flecha"]},
  {id:"d_emo", f:"detectar", q:"¿Qué sentiste, qué decidiste y qué hiciste? ¿En qué otras situaciones te pasa algo parecido?", h:"Piensa en el trabajo, la pareja, la familia, el dinero o tus proyectos. No buscamos culpables: solo ver el patrón.", de:["abc","detectar"]},
  {id:"d_flecha", f:"detectar", q:"Si eso que pensaste fuera cierto, ¿qué significaría para ti o qué temes que pasaría? Repite la pregunta con cada respuesta hasta llegar a una frase sobre ti, los demás, el mundo o el futuro.", h:"Es normal que la frase final remueva. Respira y trátate con amabilidad.", de:["flecha"]},
  {id:"d_cre", f:"detectar", r:["dice"], q:"Escribe con tus palabras la creencia a la que llegas. ¿Qué te pide o te prohíbe hacer?", h:"Puede ser una regla («tengo que…», «si…, entonces…») o una idea sobre ti, los demás o el mundo. Tú decides cómo se formula; puede coincidir o no con la que elegiste.", de:["detectar","flecha"]},
  {id:"d_origen", f:"detectar", r:["origen","protege"], q:"¿Cuándo y de quién o de qué experiencias la aprendiste? ¿Qué función cumplía: de qué te protegía o qué necesidad cubría?", h:"No se trata de culpar a nadie. Tiene sentido que la creyeras: se aprendió por algo.", de:["origen","autocompasion","costes"]},
  {id:"d_pct", f:"detectar", k:"pct", q:"¿Hasta qué punto te identificas hoy con esta creencia?", h:"Responde pensando en cómo sueles verlo en general, no solo en cómo te sientes hoy. Mide intensidad, no es un diagnóstico.", de:["evidencias"]},
  {id:"d_disp", f:"detectar", k:"pct", q:"¿Hasta qué punto quieres revisar esta creencia ahora?", h:"Es una medida distinta: puedes creerla mucho y no querer revisarla todavía. Las dos respuestas son válidas.", de:[]},
  /* CUESTIONAR · evidencias, generalización y sesgos, alternativas, vigencia y consecuencias */
  {id:"c_evid", f:"cuestionar", r:["favor","contra"], q:"¿Qué evidencia tienes a favor (solo hechos) y qué evidencia la contradice? ¿Recuerdas excepciones?", h:"Fíjate también en contradicciones entre lo que piensas, dices y haces. Si no encuentras nada en contra, pregunta a alguien de confianza.", de:["evidencias","socratico","preguntar"]},
  {id:"c_gen", f:"cuestionar", q:"¿Estás convirtiendo una o varias experiencias en una regla universal (siempre, nunca, todo, nadie)? ¿Qué atajos de la mente pueden influir: suponer lo que piensan otros, esperar lo peor, verlo en blanco o negro, tomártelo como algo personal?", h:"Reescribe la frase con palabras más precisas: «a veces», «en esta situación», «todavía».", de:["palabras","continuo","socratico"]},
  {id:"c_otras", f:"cuestionar", q:"¿Qué otras explicaciones podría tener lo que pasó? ¿Qué le dirías a alguien que quieres si pensara esto de sí mismo?", h:"Algunas interpretaciones negativas son correctas: no se trata de descartarlas, sino de comprobarlas.", de:["hechos","doble","socratico"]},
  {id:"c_valor", f:"cuestionar", r:["cuesta"], q:"¿Sigue siendo válida hoy? ¿Qué parte sí es cierta o útil, y qué te cuesta mantenerla (decisiones, relaciones, oportunidades que dejas pasar)?", h:"Una creencia puede haber sido útil antes y no serlo ahora, o ser cierta solo en parte.", de:["costes","origen"]},
  {id:"c_concl", f:"cuestionar", q:"Con todo lo anterior, ¿qué conclusión equilibrada sacas? ¿Qué quieres conservar y qué quieres revisar?", h:"Una conclusión equilibrada reconoce lo que sí es cierto y lo que no.", de:["evidencias","costes"]},
  {id:"c_pct", f:"cuestionar", k:"pct", q:"Después de examinarla, ¿hasta qué punto te identificas ahora con la creencia?", h:"Puede no cambiar, y está bien: el cambio suele llegar con la experiencia.", de:["evidencias"]},
  /* CONSTRUIR · revisar y reconocer la necesidad, creencia nueva auténtica, pruebas, cambios */
  {id:"n_rev", f:"nueva", q:"¿Qué parte de la creencia antigua no se sostiene? ¿Cómo podrías cubrir de otra manera la necesidad que había detrás?", h:"Quédate con lo que sí sea cierto: no hace falta tirarlo todo.", de:["alternativa","costes","autocompasion"]},
  {id:"n_nueva", f:"nueva", q:"Formula tu creencia nueva: una frase realista, flexible y coherente con tus valores, que puedas sentir verdadera aunque todavía te cueste. Por ejemplo: «Mi valor no depende de demostrar siempre mi capacidad; puedo aprender y mejorar».", h:"No es una afirmación positiva forzada: tiene que poder sostenerse con hechos. Si suena falsa, hazla más precisa o añade «todavía».", de:["alternativa","todavia","carta"]},
  {id:"n_pct", f:"nueva", k:"pct", q:"¿Hasta qué punto te identificas con la creencia nueva?", h:"Si es menos de 25, suavízala hasta que te resulte creíble. Es normal empezar bajo.", de:["alternativa"]},
  {id:"n_pruebas", f:"nueva", q:"¿Qué pruebas tienes ya, aunque sean pequeñas, de que la nueva es cierta? ¿Qué evidencia te ayudaría a fortalecerla en las próximas semanas?", h:"Repasa también logros de distintas etapas de tu vida: los pequeños son los que más se olvidan.", de:["registro","exitos","alternativa"]},
  {id:"n_cambio", f:"nueva", r:["sinella"], q:"Si la creyeras de verdad, ¿qué pensamientos, decisiones y comportamientos cambiarían?", h:"Piensa en un día concreto de tu vida.", de:["futuro"]},
  /* ACTUAR · acción pequeña y medible, prueba, plan si-entonces y hábito, aprendizaje */
  {id:"a_accion", f:"actuar", q:"¿Qué primera acción, pequeña, concreta y medible, demostraría la nueva perspectiva? ¿Qué harás, cuándo y dónde?", h:"Tan pequeña que puedas hacerla esta semana. «Como si» no es fingir emociones, sino probar conductas.", de:["comosi","experimento"]},
  {id:"a_prueba", f:"actuar", q:"¿Qué predice la creencia antigua que pasará? ¿Qué observarás para saber cómo fue?", h:"Anótalo en Tareas diarias: cuánto te crees cada creencia y la prueba del día.", de:["experimento","registro"]},
  {id:"a_si", f:"actuar", q:"Prepara tu plan: «Si aparece la creencia antigua cuando [situación], entonces [acción]». ¿Qué hábito de dos minutos demostrará cada día quién quieres ser («Soy alguien que…»)?", h:"Empieza tan pequeño que no puedas fallar.", de:["intencion","identidad","futuro"]},
  {id:"a_result", f:"actuar", opt:1, q:"Después de actuar: ¿qué pasó de verdad y qué has aprendido?", h:"Si aún no lo has hecho, sáltala: queda guardado y puedes volver. Si la predicción se cumplió, aprende de ello sin castigarte.", de:["experimento","comosi"]},
  {id:"a_pct", f:"actuar", k:"pct", q:"Hoy, ¿hasta qué punto te identificas con la creencia antigua?", h:"Compárala con lo que pusiste al principio.", de:["evidencias"]},
  {id:"a_pctn", f:"actuar", k:"pct", q:"¿Y con la creencia nueva?", h:"Vuelve a puntuar las dos dentro de unas semanas para ver tu evolución.", de:["alternativa"]}
];
var CRM_CQ_IDX = {}; CRM_CQ.forEach(function(q, i){ q.i = i; CRM_CQ_IDX[q.id] = q; });
/* Cada ejercicio antiguo abre el cuestionario en la pregunta que lo recoge (programa de 90 días, enlaces viejos) */
var CRM_CQ_DE = {detectar:"d_sit", hechos:"d_sit", abc:"d_emo", flecha:"d_flecha", origen:"d_origen", autocompasion:"d_origen", palabras:"c_gen", evidencias:"c_evid", socratico:"c_evid", doble:"c_otras", continuo:"c_gen", preguntar:"c_evid", costes:"c_valor",
  alternativa:"n_rev", registro:"n_pruebas", exitos:"n_pruebas", todavia:"n_nueva", futuro:"n_cambio", carta:"n_nueva", experimento:"a_prueba", comosi:"a_accion", intencion:"a_si", identidad:"a_si"};
var CRM_CQ_ESC = [[0,"No me identifico en absoluto"],[25,"Me identifico ligeramente"],[50,"Me identifico parcialmente"],[75,"Me identifico bastante"],[100,"Me identifico plenamente"]];
CRM_EJ_IDX.cuestionario = {id:"cuestionario", n:"Cuestionario de creencias", preguntas:CRM_CQ.map(function(q){ return q.q; })};
function crmCqFases(){ return CRM_GRUPOS.map(function(g){ return {id:g[0], n:g[1], qs:CRM_CQ.filter(function(q){ return q.f===g[0]; })}; }); }
function crmCqFase(id){ return crmCqFases().find(function(F){ return F.id===id; }); }
function crmCqD(cid, create){
  var m = crmMem(); if(!m.cq || typeof m.cq!=="object" || Array.isArray(m.cq)) m.cq = {};
  var d = m.cq[cid];
  if(!d && create) d = m.cq[cid] = {sid:crmUid(), i:0, resp:{}, fases:{}, ap:{}, start:fzToday(), upd:nowISO()};
  if(d){ d.resp = d.resp || {}; d.fases = d.fases || {}; d.ap = d.ap || {}; d.i = Math.max(0, Math.min(CRM_CQ.length-1, +d.i||0)); }
  return d || null;
}
function crmCqVal(d, q, C){ var v = d ? d.resp[q.id] : undefined; if(q.id==="n_nueva" && v===undefined && C) v = C.nueva || ""; return v; }
function crmCqHas(d, q){ var v = d ? d.resp[q.id] : undefined; return q.k==="pct" ? typeof v==="number" : String(v==null ? "" : v).trim().length>0; }
function crmCqCount(d, F){ var qs = F ? F.qs : CRM_CQ; return qs.filter(function(q){ return crmCqHas(d, q); }).length; }
function crmCqRounds(cid){ return crmMem().ejs.filter(function(z){ return z.ej==="cuestionario" && z.cre===cid && z.fin; }); }
function crmCqFaseDone(cid, f){
  var d = crmCqD(cid); if(d && d.fases[f]) return true;
  return crmMem().ejs.some(function(z){ return z.ej==="cuestionario" && z.cre===cid && (z.fases||[]).indexOf(f)>=0; });
}
function crmCqCur(){
  var m = crmMem(), cid = state.crmCqCre;
  if(cid && crmCre(cid)) return cid;
  if(m.mis.length===1) return m.mis[0].id;
  var best = null; Object.keys(m.cq||{}).forEach(function(k){ var d = m.cq[k]; if(crmCre(k) && d && (!best || String(d.upd||"")>String(m.cq[best].upd||""))) best = k; });
  return best;
}
/* Guarda el avance: entrada en m.ejs (Evaluación) y vuelca a la ficha de la creencia */
function crmCqCommit(cid){
  var m = crmMem(), C = crmCre(cid), d = crmCqD(cid); if(!C || !d) return false;
  var ans = {}, any = false;
  CRM_CQ.forEach(function(q){ var v = d.resp[q.id];
    if(q.k==="pct"){ if(typeof v==="number"){ ans[q.id] = v; any = true; } }
    else { v = String(v==null ? "" : v).trim(); if(v){ ans[q.id] = v; any = true; } } });
  if(!any) return false;
  var rec = {id:d.sid, ej:"cuestionario", date:fzToday(), start:d.start, cre:cid, ans:ans, fin:!!d.fin,
    fases:Object.keys(d.fases).filter(function(k){ return d.fases[k]; }),
    resp:CRM_CQ.map(function(q){ return ans[q.id]===undefined ? "" : (q.k==="pct" ? ans[q.id]+" %" : ans[q.id]); })};
  var e = m.ejs.find(function(z){ return z.id===d.sid; });
  if(e) Object.assign(e, rec); else m.ejs.push(rec);
  /* Ficha: «Preguntas para conocerla» (solo si estaban vacías o las rellenó este cuestionario) */
  C.resp = C.resp || {}; var newOrigen = false;
  CRM_CQ.forEach(function(q){ if(!q.r || !ans[q.id]) return; [].concat(q.r).forEach(function(k){ var cur = String(C.resp[k]||"").trim();
    if(!cur || cur===d.ap[k]){ if(k==="origen" && !cur) newOrigen = true; C.resp[k] = ans[q.id]; d.ap[k] = ans[q.id]; } }); });
  if(ans.n_nueva) C.nueva = ans.n_nueva;
  C.log = C.log || [];
  function logSet(tag, o){ var t = d.sid+":"+tag, k = C.log.findIndex(function(l){ return l.cq===t; });
    o.cq = t; o.at = new Date().toTimeString().slice(0, 5); o.date = k>=0 ? C.log[k].date : fzToday();
    if(k>=0) C.log[k] = o; else C.log.push(o); }
  if(typeof ans.d_pct==="number") logSet("v0", {vieja:ans.d_pct});
  if(typeof ans.c_pct==="number") logSet("vc", {vieja:ans.c_pct});
  if(typeof ans.n_pct==="number" || ans.n_pruebas) logSet("n", {nueva:typeof ans.n_pct==="number" ? ans.n_pct : null, ev:ans.n_pruebas||""});
  if(typeof ans.a_pct==="number" || typeof ans.a_pctn==="number") logSet("v1", {vieja:typeof ans.a_pct==="number" ? ans.a_pct : null, nueva:typeof ans.a_pctn==="number" ? ans.a_pctn : null});
  if(typeof ans.n_pct==="number" && (C.nueva0===null || C.nueva0===undefined)) C.nueva0 = ans.n_pct;
  if(d.fases.cuestionar && (C.estado||"activa")==="activa") C.estado = "cuestionando";
  d.upd = nowISO();
  crmPersist();
  if(newOrigen && typeof crmOrigenAMapa==="function"){ crmOrigenAMapa(cid); return true; }
  return false;
}
function crmCqEscT(v){ var t = CRM_CQ_ESC[0][1]; CRM_CQ_ESC.forEach(function(e){ if(Math.abs(e[0]-v)<=12.5) t = e[1]; }); return t; }
function crmCqPctHTML(cur, q){
  var disp = q && q.id==="d_disp", has = typeof cur==="number", v = has ? cur : 50;
  return '<div class="crm-cq-rng'+(has?' is-set':'')+'"><output class="crm-cq-num" id="crm-cq-num">'+(has ? v : '—')+'</output>'+
    '<input type="range" min="0" max="100" step="1" value="'+v+'" data-crm-cqr="'+q.id+'" aria-labelledby="crm-cq-q" style="--p:'+v+'%">'+
    '<div class="abm-s10l"><span>0</span><span>25</span><span>50</span><span>75</span><span>100</span></div>'+
    '<p class="em-msg crm-cq-sel" id="crm-cq-sel">'+(has ? esc(disp ? crmCqDispT(v) : crmCqEscT(v)) : 'Desliza o toca la barra para elegir cualquier número del 0 al 100.')+'</p></div>'+
    (disp ? '' : '<div class="crm-cq-esc">'+CRM_CQ_ESC.map(function(e){ return '<span><b>'+e[0]+'</b> '+esc(e[1])+'</span>'; }).join('')+'</div>');
}
function crmCqDispT(v){ return v<15 ? "Todavía no quiero revisarla" : v<40 ? "Quiero revisarla un poco" : v<65 ? "Quiero revisarla bastante" : v<90 ? "Quiero revisarla mucho" : "Quiero revisarla del todo"; }
function crmCqCss(){
  if(document.getElementById('crm-cq-css')) return;
  document.addEventListener('input', function(e){
    var t = e.target; if(!t || !t.getAttribute || !t.getAttribute('data-crm-cqr')) return;
    var cid = crmCqCur(), d = cid && crmCqD(cid, true); if(!d) return;
    var v = Math.max(0, Math.min(100, Math.round(+t.value))), id = t.getAttribute('data-crm-cqr');
    d.resp[id] = v; d.upd = nowISO(); crmPersistSoon();
    t.style.setProperty('--p', v+'%'); var w = t.closest('.crm-cq-rng'); if(w) w.classList.add('is-set');
    var n = document.getElementById('crm-cq-num'), sl = document.getElementById('crm-cq-sel');
    if(n) n.textContent = v; if(sl) sl.textContent = id==="d_disp" ? crmCqDispT(v) : crmCqEscT(v);
    var sk = document.querySelector('.crm-cq-nav .fz-link[data-crm="cqnext:0"]'); if(sk) sk.remove();
  });
  var s = document.createElement('style'); s.id = 'crm-cq-css';
  s.textContent = '.crm-cq-bar{height:8px;border-radius:99px;background:var(--border);overflow:hidden;margin:10px 0 6px}.crm-cq-bar i{display:block;height:100%;background:#7A56C8;border-radius:99px;transition:width .25s}'+
    '.crm-cq-q{font-size:19px;line-height:1.35;margin:6px 0 8px}.crm-cq-cre{margin:0 0 10px;font-weight:650}.crm-cq-de{margin-top:10px;font-size:12.5px}'+
    '.crm-cq-nav{display:flex;align-items:center;gap:10px;flex-wrap:wrap;margin-top:14px}.crm-cq-nav .crm-cq-sp{flex:1}.crm-cq-nav .btn{display:inline-flex;align-items:center;gap:6px}'+
    '.crm-cq-rng{margin-top:8px}.crm-cq-num{display:block;font-size:44px;font-weight:800;line-height:1;margin:4px 0 10px;color:var(--muted)}.crm-cq-rng.is-set .crm-cq-num{color:#7A56C8}.crm-cq-rng input[type=range]{-webkit-appearance:none;appearance:none;width:100%;height:12px;border-radius:99px;background:linear-gradient(90deg,#7A56C8 var(--p),var(--border) var(--p));outline:none;margin:10px 0 4px;cursor:pointer}.crm-cq-rng:not(.is-set) input[type=range]{background:var(--border)}.crm-cq-rng input[type=range]::-webkit-slider-thumb{-webkit-appearance:none;width:30px;height:30px;border-radius:50%;background:#fff;border:3px solid #7A56C8;box-shadow:0 2px 6px rgba(0,0,0,.2)}.crm-cq-rng input[type=range]::-moz-range-thumb{width:26px;height:26px;border-radius:50%;background:#fff;border:3px solid #7A56C8}.crm-cq-rng input[type=range]:focus-visible{outline:2px solid #7A56C8;outline-offset:4px}.crm-cq-esc{display:flex;flex-wrap:wrap;gap:4px 14px;margin-top:8px;font-size:12.5px;color:var(--muted)}.crm-cq-esc b{color:var(--fg)}.crm-cq-sel{margin-top:10px}.crm-cq-intro{margin:10px 0 14px}.crm-cq-intro p{margin:4px 0}.crm-cq-pq{font-size:15px;font-weight:700;margin:0 0 4px}'+
    '.crm-cq-list{list-style:none;margin:0;padding:0}.crm-cq-list li{border-top:1px solid var(--border)}.crm-cq-list li:first-child{border-top:0}.crm-cq-it{display:flex;gap:10px;width:100%;text-align:left;padding:10px 2px;border:0;background:none;font:inherit;color:inherit;cursor:pointer}.crm-cq-it .pdm-dn{flex:none}.crm-cq-it span.sub{display:block;margin-top:3px;white-space:pre-wrap}'+
    '.crm-cq-fp{display:flex;gap:6px;flex-wrap:wrap;margin:8px 0}.fz-seg-b small{opacity:.7;font-weight:600;margin-left:4px}'+
    '@media (max-width:520px){.crm-cq-q{font-size:17px}}';
  document.head.appendChild(s);
}
function crmCqHTML(){
  crmCqCss();
  var m = crmMem(), FS = crmCqFases(), cid0 = crmCqCur(), d0 = cid0 ? crmCqD(cid0) : null;
  var h = d0 && crmCqCount(d0) ? '' : '<section class="card val-hero"><span class="fz-stepk">Ejercicios · '+CRM_CQ.length+' preguntas · 4 etapas</span><h2 class="val-hero-t">Cuestionario de creencias</h2>'+
    '<p>Una sola guía para trabajar una creencia de principio a fin: descubrir qué crees y por qué, cuestionar si es cierto, construir una interpretación más precisa y actuar para comprobarla. Una pregunta cada vez.</p>'+
    '<p class="sub">Trabaja una creencia cada vez. Se guarda solo: puedes parar y seguir otro día. Lo que respondes pasa a la ficha de la creencia y a tu Evaluación. Es una herramienta de autoconocimiento, no un diagnóstico.</p></section>';
  if(!m.mis.length) return h+'<section class="card"><div class="em-msg"><p style="margin:0 0 8px;">Para empezar, añade en el Registro la creencia que quieres trabajar.</p><button type="button" class="btn" data-diario-module-tab="mis">Ir al registro</button></div></section>';
  var cid = crmCqCur();
  h += '<section class="card"><p class="fz-q" style="margin-top:0;">¿Sobre qué creencia vas a trabajar?</p><p class="sub" style="margin-top:0;">Elige la que quieres trabajar ahora. Quedará guardado en su ficha y en tu Evaluación.</p><div class="fz-chips crm-ejcre">'+
    m.mis.map(function(x){ var on = cid===x.id, dx = crmCqD(x.id), n = dx ? crmCqCount(dx) : 0, r = crmCqRounds(x.id).length;
      return '<button type="button" class="val-fchip fz-chip'+(on?' is-on':'')+'" data-crm="cqcre:'+x.id+'" aria-pressed="'+on+'">'+esc(x.texto)+(n ? ' · '+Math.round(n*100/CRM_CQ.length)+' %' : r ? ' ✓' : '')+'</button>'; }).join('')+'</div></section>';
  if(!cid) return h;
  var C = crmCre(cid);
  if(state.crmCqDone && state.crmCqDone===cid){
    return h+'<section class="card val-hero"><span class="fz-stepk">Cuestionario terminado</span><h2 class="val-hero-t">Buen trabajo</h2>'+
      '<p>Has recorrido las cuatro fases con «'+esc(C.texto)+'». Tus respuestas están en su ficha y en tu Evaluación.</p>'+
      '<p class="em-msg">Tiene sentido que lo creyeras. Ahora puedes elegir otra cosa. Cambiar una creencia no significa que la vieja no vuelva a aparecer, sino que decida menos por ti. Lleva tu acción a la práctica, anota lo que pase en Tareas diarias y vuelve a hacer el cuestionario en unas semanas para comparar.</p>'+
      '<div class="crm-acts"><button type="button" class="btn primary" data-crm="sel:'+cid+'">Ver la ficha</button><button type="button" class="btn" data-diario-module-tab="hoy">Anotar en Tareas diarias</button><button type="button" class="btn" data-crm="cqnew:'+cid+'">Empezar otra ronda</button></div></section>'+crmCqPrevHTML(cid);
  }
  var d = crmCqD(cid, true);
  if(state.crmCqJump!==null && state.crmCqJump!==undefined){ d.i = state.crmCqJump; state.crmCqJump = null; state.crmCqF = null; }
  var q = CRM_CQ[d.i], all = state.crmCqF==="todas", cur = all ? "todas" : q.f, n = crmCqCount(d);
  h += '<section class="card"><div class="seg fz-seg" role="group" aria-label="Fase">'+
    [["todas","Todos", ""]].concat(FS.map(function(F){ return [F.id, F.n, crmCqCount(d, F)+'/'+F.qs.length]; })).map(function(o){
      return '<button type="button" class="fz-seg-b'+(cur===o[0]?' is-on':'')+'" data-crm="cqf:'+o[0]+'"'+(cur===o[0]?' aria-current="step"':'')+'>'+o[1]+(o[2] ? '<small>'+o[2]+'</small>' : '')+'</button>'; }).join('')+'</div>'+
    '<div class="crm-cq-bar"><i style="width:'+Math.round(n*100/CRM_CQ.length)+'%"></i></div><p class="sub" style="margin:0;"><b>'+Math.round(n*100/CRM_CQ.length)+' % del ejercicio</b> · '+n+' de '+CRM_CQ.length+' respondidas'+(d.start ? ' · empezaste el '+esc(fzFDate(d.start)) : '')+'</p></section>';
  if(all){
    FS.forEach(function(F){
      h += '<section class="card"><div class="fz-dom">'+esc(F.n)+(crmCqFaseDone(cid, F.id) ? ' ✓' : '')+'</div><ul class="crm-cq-list">'+F.qs.map(function(x){ var has = crmCqHas(d, x), v = d.resp[x.id];
        return '<li><button type="button" class="crm-cq-it" data-crm="cqgo:'+x.i+'"><span class="pdm-dn">'+(has ? iconSVG('check',13) : (x.i+1))+'</span><span><b>'+esc(x.q)+'</b><span class="sub">'+(has ? esc(x.k==="pct" ? v+' %' : v) : (x.opt ? 'Opcional · sin responder' : 'Sin responder'))+'</span></span></button></li>'; }).join('')+'</ul></section>';
    });
    return h + crmCqPrevHTML(cid);
  }
  var F = crmCqFase(q.f), pos = F.qs.indexOf(q), last = d.i===CRM_CQ.length-1, lastF = pos===F.qs.length-1, nextF = lastF && !last ? crmCqFase(CRM_CQ[d.i+1].f) : null;
  var v = crmCqVal(d, q, C), src = q.id==="n1" && C.src && typeof tvSugerenciaById==="function" ? tvSugerenciaById(C.src) : null;
  h += '<section class="card crm-cq-card"><span class="fz-stepk">'+esc(F.n)+' · Pregunta '+(pos+1)+' de '+F.qs.length+(q.opt ? ' · opcional' : '')+'</span>'+
    (pos===0 && CRM_CQ_ETAPAS[q.f] ? '<div class="em-msg crm-cq-intro"><p class="crm-cq-pq">'+esc(CRM_CQ_ETAPAS[q.f].p)+'</p><p><b>Objetivo:</b> '+esc(CRM_CQ_ETAPAS[q.f].obj)+'</p><p>'+esc(CRM_CQ_ETAPAS[q.f].edu)+'</p><p><b>Resultado:</b> '+esc(CRM_CQ_ETAPAS[q.f].res)+'</p></div>' : '')+
    '<p class="sub crm-cq-cre">«'+esc(C.texto)+'»</p>'+
    '<h3 class="crm-cq-q" id="crm-cq-q">'+esc(q.q)+'</h3>'+(q.h ? '<p class="sub">'+esc(q.h)+'</p>' : '')+
    (src && src.alternativa ? '<p class="sub">Sugerencia: «'+esc(src.alternativa)+'».</p>' : '')+
    (q.k==="pct" ? crmCqPctHTML(typeof v==="number" ? v : null, q)
      : '<textarea class="fz-input vd-ta" data-crm-cq="'+q.id+'" aria-labelledby="crm-cq-q" rows="'+(q.id==="n_pruebas"||q.id==="d_flecha"||q.id==="d_sit" ? 6 : 4)+'" maxlength="3000">'+esc(v==null ? "" : v)+'</textarea>')+
    (lastF && CRM_CQ_ETAPAS[q.f] ? '<p class="sub crm-cq-de"><b>'+esc(CRM_CQ_ETAPAS[q.f].av)+'</b></p>' : '')+
    (q.de.length ? '<p class="sub crm-cq-de">Reúne: ' : '<span hidden>')+q.de.map(function(id){ return CRM_EJ_IDX[id] ? esc(CRM_EJ_IDX[id].n) : ''; }).filter(Boolean).join(' · ')+(q.de.length ? '</p>' : '</span>')+
    '<div class="crm-cq-nav">'+(d.i>0 ? '<button type="button" class="btn" data-crm="cqprev:0">'+iconSVG('chevronLeft',14)+'<span>Anterior</span></button>' : '')+
      '<span class="crm-cq-sp"></span>'+(!last && !crmCqHas(d, q) ? '<button type="button" class="fz-link" data-crm="cqnext:0">Saltar</button>' : '')+
      '<button type="button" class="btn primary" data-crm="'+(last ? 'cqfin:0' : 'cqnext:0')+'">'+(last ? iconSVG('check',15)+'<span>Terminar y guardar</span>' : nextF ? '<span>Guardar y pasar a '+esc(nextF.n)+'</span>'+iconSVG('chevronRight',14) : '<span>Siguiente</span>'+iconSVG('chevronRight',14))+'</button></div></section>';
  return h + crmCqPrevHTML(cid);
}
function crmCqAnsHTML(z){
  if(z.ans) return Object.keys(z.ans).map(function(k){ var q = CRM_CQ_IDX[k]; return '<p><b>'+esc(q ? q.q : 'Respuesta')+'</b> '+esc(q && q.k==="pct" ? z.ans[k]+' %' : z.ans[k])+'</p>'; }).join('');
  var e = CRM_EJ_IDX[z.ej]; return (z.resp||[]).map(function(r, i){ return r ? '<p><b>'+esc(e && e.preguntas[i] || "")+'</b> '+esc(r)+'</p>' : ''; }).join('');
}
function crmCqPrevHTML(cid){
  var prev = crmMem().ejs.filter(function(z){ return z.cre===cid && (z.ej!=="cuestionario" || z.fin); }).slice(-5).reverse();
  if(!prev.length) return '';
  return '<section class="card"><h3>Tus veces anteriores con esta creencia</h3>'+prev.map(function(z){ var e = CRM_EJ_IDX[z.ej];
    return '<details class="pdm-prev"><summary>'+esc(fzFDate(z.date))+' · '+esc(e ? e.n : 'Ejercicio')+'</summary>'+crmCqAnsHTML(z)+'</details>'; }).join('')+'</section>';
}
function crmCqFichaHTML(c){
  var d = crmCqD(c.id), n = d ? crmCqCount(d) : 0, r = crmCqRounds(c.id).length;
  return '<section class="card"><h3>Cuestionario de esta creencia</h3><p class="sub">'+(n ? 'Llevas el '+Math.round(n*100/CRM_CQ.length)+' %: '+n+' de '+CRM_CQ.length+' preguntas.' : r ? 'Lo has completado '+r+' '+(r===1?'vez':'veces')+'.' : CRM_CQ.length+' preguntas en cuatro fases, una a una.')+'</p>'+
    '<div class="crm-cq-fp">'+crmCqFases().map(function(F){ var ok = crmCqFaseDone(c.id, F.id); return '<span class="fz-tag '+(ok?'is-fort':'is-conf')+'">'+esc(F.n)+(ok?' ✓':'')+'</span>'; }).join('')+'</div>'+
    '<button type="button" class="btn primary" data-crm="cqcre:'+c.id+'">'+iconSVG('play',14)+'<span>'+(n ? 'Seguir el cuestionario' : r ? 'Hacer otra ronda' : 'Empezar el cuestionario')+'</span></button></section>'+crmCqPrevHTML(c.id);
}
function crmCqScroll(){
  var el = document.querySelector('.crm-cq-card'); if(!el){ window.scrollTo(0, 0); return; }
  window.scrollTo(0, Math.max(0, el.getBoundingClientRect().top + window.scrollY - 90));
}
function crmCqAct(a, b, c){
  var cid = crmCqCur(), d = cid ? crmCqD(cid, a!=="cqcre" && a!=="cqnew") : null;
  switch(a){
    case "cqcre": state.crmCqCre = b; state.crmCqDone = null; state.crmCqF = null; state.crmSel = null; if(crmView()!=="ejercicios") return crmGo("ejercicios"); crmRerender(); window.scrollTo(0, 0); return;
    case "cqnew": state.crmCqDone = null; state.crmCqF = null; state.crmCqCre = b; crmCqD(b, true); crmPersist(); crmRerender(); window.scrollTo(0, 0); return;
    case "cqf":
      if(b==="todas"){ state.crmCqF = "todas"; break; }
      state.crmCqF = null; var F = crmCqFase(b); if(d && F){ var nx = F.qs.find(function(q){ return !crmCqHas(d, q); }) || F.qs[0]; d.i = nx.i; crmCqCommit(cid); } break;
    case "cqgo": state.crmCqF = null; if(d){ d.i = +b; crmCqCommit(cid); } crmRerender(); crmCqScroll(); return;
    case "cqpct": if(d){ var q = CRM_CQ[d.i]; d.resp[q.id] = d.resp[q.id]===+b ? null : +b; crmPersistSoon(); } break;
    case "cqprev": if(d && d.i>0){ d.i--; crmCqCommit(cid); } crmRerender(); crmCqScroll(); return;
    case "cqnext":
      if(!d) return; var q2 = CRM_CQ[d.i], F2 = crmCqFase(q2.f), lastF = F2.qs[F2.qs.length-1]===q2;
      if(lastF) d.fases[q2.f] = true;
      if(d.i<CRM_CQ.length-1) d.i++;
      var o = crmCqCommit(cid);
      if(lastF && !o) tvToast("Fase «"+F2.n+"» guardada en la ficha y en tu Evaluación", "ok");
      crmRerender(); crmCqScroll(); return;
    case "cqfin":
      if(!d) return; if(!crmCqCount(d)){ tvToast("Responde al menos una pregunta", "err"); return; }
      crmCqFases().forEach(function(F){ d.fases[F.id] = true; }); d.fin = true;
      crmCqCommit(cid); delete crmMem().cq[cid]; crmPersist();
      state.crmCqCre = cid; state.crmCqDone = cid; tvToast("Cuestionario guardado en la ficha y en tu Evaluación", "ok"); crmRerender(); window.scrollTo(0, 0); return;
  }
  crmRerender();
}
/* ---- fin del cuestionario de creencias ---- */
var CRM_REF_T = {f:["Filosofía","is-f"], c:["Investigación","is-c"], e:["Espiritual","is-e"], o:["Divulgación","is-o"]};
var CRM_INICIO_CARDS = [
  {id:"descripcion", label:"Descripción", icon:"info", color:"#D3C5F1"},
  {id:"actividades", label:"Meditaciones", icon:"play", color:"#B79CEA"},
  {id:"mis", label:"Registro", icon:"sparkles", color:"#A98BE0"},
  {id:"hoy", label:"Tareas diarias", icon:"edit", color:"#8E6AD6"},
  {id:"test", label:"Test", icon:"book", color:"#7A56C8"},
  {id:"programa", label:"Programa 90 días", icon:"calendar", color:"#6A47B8"},
  {id:"resultados", label:"Evaluación", icon:"trophy", color:"#432A86"}
];

/* ---- Datos ---- */
function crmMem(){
  var m = state.creenciasMod = state.creenciasMod || {};
  if(!Array.isArray(m.mis)) m.mis = [];
  if(!Array.isArray(m.ejs)) m.ejs = [];
  if(!Array.isArray(m.evals)) m.evals = [];
  if(!Array.isArray(m.mvPend)) m.mvPend = [];
  if(!m.prog || typeof m.prog!=="object") m.prog = {start:null, days:{}};
  m.prog.days = m.prog.days || {};
  return m;
}
/* «¿Desde cuándo la tengo?…» pasa a Mapa de tu vida › Recuerdos como tarea pendiente, con aviso.
   Se guarda en el documento de creencias (mvPend) y Mapa de tu vida lo lee de ahí. */
function crmOrigenAMapa(creId){
  var m = crmMem(), C = crmCre(creId); if(!C) return;
  var txt = String((C.resp||{}).origen||"").trim(); if(!txt) return;
  var p = m.mvPend.find(function(x){ return x.creId===creId && !x.done; });
  if(p){ p.origen = txt; p.texto = C.texto; crmPersist(); tvToast("Guardado. Actualizado también en Mapa de tu vida.", "ok"); return; }
  m.mvPend.push({id:crmUid(), creId:creId, texto:C.texto, origen:txt, date:fzToday(), done:false});
  crmPersist();
  if(typeof gamNotifySelf==="function") gamNotifySelf("tarea", "Tienes una tarea en Mapa de tu vida: completa de dónde viene «"+C.texto+"» en Recuerdos.", "globe", "crm_origen_"+creId);
  tvToast("Guardado. Lo tienes en Mapa de tu vida › Recuerdos para completarlo.", "ok");
}
function crmMvPendList(){ return crmMem().mvPend.filter(function(x){ return !x.done; }); }
function crmMvPendDone(id, itemId){ var p = crmMem().mvPend.find(function(x){ return x.id===id; }); if(p){ p.done = true; p.itemId = itemId||null; p.doneAt = nowISO(); crmPersist(); } }
function crmMvPendStart(id){
  var p = crmMem().mvPend.find(function(x){ return x.id===id; }); if(!p) return;
  state.mapaVidaEditingId = null;
  state.mapaVidaFormDraft = Object.assign(mapaVidaDraftDefault(), { nombre: "De dónde viene «"+p.texto+"»", descripcion: p.origen, crmPendId: p.id });
  state.mapaVidaFormDraftKey = "__new__"; state.mvTriedSave = false; state.mapaVidaSubtab = "registrar";
  renderMapaVidaDiario(); window.scrollTo(0, 0);
}
function crmPersist(){
  var m = crmMem(); m.updatedAt = nowISO();
  state.creenciasModLocalAt = Date.now();
  if(state.db) uDoc("config/creencias").set(JSON.parse(JSON.stringify(m))).catch(function(x){ console.error("creencias write failed", x); });
}
var crmPersistSoon = (function(){ var d = debounce(crmPersist, 450); return function(){ state.creenciasModLocalAt = Date.now(); d(); }; })();
function crmUid(){ return "c" + Date.now().toString(36) + Math.random().toString(36).slice(2, 6); }
function crmCre(id){ return crmMem().mis.find(function(c){ return c.id===id; }); }
function crmCats(){ return typeof TV_CREENCIAS_SUGERENCIAS!=="undefined" ? TV_CREENCIAS_SUGERENCIAS.categorias : []; }
function crmCatT(cat){ var c = crmCats().find(function(x){ return x.cat===cat; }); return c ? c.titulo : "Otra"; }
function crmHasLog(c){ return (c.log||[]).some(function(x){ return x.vieja!==undefined && x.vieja!==null; }); }
function crmViejaIni(c){ var l = (c.log||[]).filter(function(x){ return x.vieja!==undefined && x.vieja!==null; }); return l.length ? l[0].vieja : 0; }
function crmViejaNow(c){ var l = (c.log||[]).filter(function(x){ return x.vieja!==undefined && x.vieja!==null; }); return l.length ? l[l.length-1].vieja : 0; }
function crmNuevaNow(c){ var l = (c.log||[]).filter(function(x){ return x.nueva!==undefined && x.nueva!==null; }); return l.length ? l[l.length-1].nueva : 0; }
function crmPctCol(v, inv){ var x = inv ? 100-v : v; return x>=80 ? "#2f7d4f" : x>=60 ? "#4f9a5f" : x>=40 ? "#c9a227" : x>=20 ? "#d9822b" : "#c0473a"; }
function crmScoreCol(v){ return v>=9 ? "#2f7d4f" : v>=7 ? "#4f9a5f" : v>=5 ? "#c9a227" : v>=3 ? "#d9822b" : "#c0473a"; }
function crmProgActive(){ return !!crmMem().prog.start; }
function crmAvail(){ var s = crmMem().prog.start; return s ? Math.max(1, Math.min(CRM_N, fzDaysAgo(s)+1)) : 0; }
function crmDoneCount(){ var d = crmMem().prog.days; return Object.keys(d).filter(function(k){ return d[k] && d[k].done; }).length; }
function crmCurDay(){
  var d = crmMem().prog.days, av = crmAvail();
  for(var n=1; n<=CRM_N; n++){ if(!(d[n] && d[n].done)) return n<=av ? n : -n; }
  return CRM_N+1;
}
function crmDays(){
  var days = {}, m = crmMem();
  m.ejs.forEach(function(e){ days[e.date] = 1; });
  Object.keys(m.prog.days).forEach(function(k){ var x = m.prog.days[k]; if(x && x.done && x.date) days[x.date] = 1; });
  m.mis.forEach(function(c){ (c.log||[]).forEach(function(l){ if(l.daily) days[l.date] = 1; }); });
  return days;
}
function crmDiasCount(){ return Object.keys(crmDays()).length; }
function crmStreak(){
  var days = crmDays(), n = 0, d = fzToday(); if(!days[d]) d = toISO(new Date(Date.parse(d+"T00:00")-864e5));
  while(days[d]){ n++; d = toISO(new Date(Date.parse(d+"T00:00")-864e5)); }
  return n;
}
function crmBandText(dim, v){ return dim.b[Math.min(4, Math.floor((v-1)/2))]; }
function crmRefsHTML(refs){ return '<div class="vd-refs">'+refs.map(function(r){ return '<div><span class="vd-ref '+CRM_REF_T[r[1]][1]+'">'+esc(CRM_REF_T[r[1]][0])+'</span> '+esc(r[0])+'</div>'; }).join('')+'</div>'; }

/* ---- Cabecera ---- */
function crmView(){
  var v = diarioModuleView();
  if(v==="catalogo") v = "test";
  if(v!=="comunidad" && CRM_TABS.every(function(t){ return t.id!==v; })) v = "inicio";
  return v;
}
function crmTabLabel(id){ var t = CRM_TABS.find(function(x){ return x.id===id; }); return t ? t.label : ""; }
function crmHeadHTML(view){
  var inAn = CRM_ANALISIS.indexOf(view)>=0;
  var where = view==="inicio" || view==="comunidad" ? '' : ' · '+(inAn ? 'Biblioteca › ' : '')+esc(crmTabLabel(view));
  function tab(t){ return '<button type="button" class="text-tab'+(view===t.id?' active':'')+'" data-diario-module-tab="'+t.id+'" role="tab" aria-selected="'+(view===t.id)+'">'+esc(t.label)+'</button>'; }
  var main = CRM_TABS.filter(function(t){ return CRM_ANALISIS.indexOf(t.id)<0 && CRM_OCULTAS.indexOf(t.id)<0; }).map(tab).join('');
  var dd = !CRM_ANALISIS.length ? '' : '<div class="fz-dd'+(inAn?' is-active':'')+'">'+
      '<button type="button" class="text-tab fz-dd-btn'+(inAn?' active':'')+'" data-fz-dd aria-haspopup="true" aria-expanded="false">Biblioteca '+iconSVG('chevronDown',13)+'</button>'+
      '<div class="fz-dd-menu" role="menu">'+CRM_ANALISIS.map(function(id){
        return '<button type="button" role="menuitem" class="fz-dd-item'+(view===id?' is-on':'')+'" data-diario-module-tab="'+id+'">'+esc(crmTabLabel(id))+'</button>';
      }).join('')+'</div>'+
    '</div>';
  return '<div class="card icp-greeting-card">'+
    '<div class="row between" style="align-items:flex-start;gap:14px;">'+
      '<div><h1 class="icp-greeting-title">Hola, '+esc(profileDisplayName())+'</h1>'+
        '<p class="sub fz-where" style="margin:6px 0 0;">Estás en <b>Creencias</b>'+where+'</p></div>'+
      '<div class="row" style="gap:8px;align-items:center;flex:none;">'+
        '<button type="button" class="icp-head-cta-info icp-comunidad-btn" data-diario-module-tab="comunidad" aria-label="Comunidad" title="Comunidad">'+iconSVG('users',14)+'</button>'+
        '<span class="icp-streak-pill">'+iconSVG('flame',14)+'<span>'+tvDaysLabel(diarioStreakDays())+' de racha</span></span>'+
      '</div>'+
    '</div>'+
    '<div class="text-tabs val-tabs fz-tabs" style="padding:0;margin-top:18px;" role="tablist" aria-label="Creencias">'+main+dd+'</div>'+
  '</div>';
}
function crmKpisHTML(){
  var m = crmMem();
  return '<div class="val-kpis fz-kpis">'+
    '<div><b>'+crmStreak()+'</b><span>días seguidos</span></div>'+
    '<div><b>'+m.mis.length+'</b><span>creencias en trabajo</span></div>'+
    '<div><b>'+m.ejs.length+'</b><span>ejercicios hechos</span></div>'+
    '<div><b>'+(crmProgActive() ? crmDoneCount()+'/'+CRM_N : '—')+'</b><span>programa de 90 días</span></div>'+
  '</div>';
}

/* ---- Inicio ---- */
/* Tarjetas de Inicio de Creencias con el diseño limpio de las tarjetas de Tareas diarias (.dcc):
   cabecera con miniatura, título, dato y barra amarilla; portada con título; paso, acción y pie. */
function crmInicioCardsHTML(){
  var m = crmMem(), n = m.mis.length;
  var trans = m.mis.filter(function(c){ return c.estado==="transformada"; }).length;
  var con = m.mis.filter(function(c){ return c.nueva; }).length;
  var hoy = fzToday();
  var hoyOk = m.mis.some(function(c){ return (c.log||[]).some(function(l){ return l.date===hoy && l.daily; }); });
  var done = crmDoneCount(), st = crmStreak();
  var IMG = "dev/Assets/Creencias.webp", IMG2 = "dev/Assets/CreenciasActividad.webp";
  var cards = [
    {id:"descripcion", title:"Descripción", cover:"Lo que crees decide", img:IMG, pos:"20% 40%", bg:"#D3C5F1",
      meta:"Cómo funciona el sistema", pct:n?100:0, k:"Paso 1", t:"Entiende qué son tus creencias", s:"5 min de lectura", foot:"Empieza aquí si es tu primera vez"},
    {id:"actividades", title:"Meditaciones", cover:"Medita y suelta", img:IMG2, pos:"50% 50%", bg:"#B79CEA",
      meta:"Meditaciones guiadas", pct:null, k:"Paso 2", t:"Escucha una meditación", s:"Para cualquier día", foot:"Te ayuda a mirar tus creencias con calma"},
    {id:"test", title:"Test", cover:"37 creencias", img:IMG, pos:"75% 45%", bg:"#7A56C8",
      meta:crmTestN() ? (crmTestN()+' de '+crmTestTotal()+' respondidas') : 'Sin empezar', pct:crmTestTotal() ? Math.round(crmTestN()*100/crmTestTotal()) : 0, k:"Antes de empezar", t:"¿Cuánto te identificas con cada afirmación?", s:"6 ámbitos de la vida", foot:"Verás cuáles te limitan más"},
    {id:"mis", title:"Registro", cover:"Mis creencias", img:IMG, pos:"40% 55%", bg:"#A98BE0",
      meta:n ? (n+(n===1?' creencia':' creencias')+' en trabajo') : 'Aún sin creencias', pct:n?Math.round(con*100/n):0, k:"Paso 3", t:n ? "Revisa tus creencias" : "Añade tu primera creencia", s:n ? (con+' de '+n+' con creencia nueva') : 'Empieza por una o dos', foot:"Lo que llenes aquí pasa a Tareas diarias"},
    {id:"hoy", title:"Tareas diarias", cover:"Hoy cuenta", img:IMG, pos:"60% 62%", bg:"#8E6AD6",
      meta:st ? ('Racha de '+st+(st===1?' día':' días')) : 'Sin racha todavía', pct:hoyOk?100:0, k:"Paso 4", t:hoyOk ? "Hoy ya anotaste" : "Haz tu registro de hoy", s:"2 a 5 min al día", foot:hoyOk ? "Vuelve mañana para seguir la racha" : "Cuánto te crees la vieja y la nueva"},
    {id:"programa", title:"Programa 90 días", cover:"90 días", img:IMG, pos:"90% 60%", bg:"#6A47B8",
      meta:crmProgActive() ? (done+' de '+CRM_N+' días') : 'Sin empezar', pct:Math.round(done*100/CRM_N), k:crmProgActive() ? ('Día '+Math.min(CRM_N, done+1)) : "Día 1", t:crmProgActive() ? "Sigue tu programa" : "Empieza el programa", s:"3 etapas de 30 días", foot:"Descubrir, cuestionar, construir y actuar"},
    {id:"resultados", title:"Evaluación", cover:"Tu evolución", img:IMG, pos:"50% 80%", bg:"#432A86",
      meta:trans ? (trans+(trans===1?' transformada':' transformadas')) : 'Se llena con tus registros', pct:n?Math.round(trans*100/n):0, k:"Mira", t:"Cómo vas cambiando", s:m.evals.length+(m.evals.length===1?' evaluación':' evaluaciones'), foot:"Los porcentajes salen de tu Tareas diarias"}
  ];
  return dccNavCardsHTML(cards);
}
/* Tarjetas limpias (.dcc) de navegación para el Inicio de una sección de Tareas. */
/* ICP › Creencias y Perdón › Inicio: tarjetas limpias (.dcc), como las de Tareas diarias.
   o: {pre, imgs[2], R (resumen), la (lección actual o null), partes, total, mods, med:{n,count,next,min},
       evalBest, evalTotal, desc, bibDesc, bgs[5]} */
/* ICP (David, 2026-11-22): al pulsar un botón dentro de una lección, la vista se vuelve a pintar.
   Se mantiene el botón pulsado en el mismo sitio de la pantalla para que nada salte arriba o abajo.
   No se aplica a la navegación (abrir otra lección o sección), que sí debe mover la página. */
function tvIcpRunKeep(el, attr, run){
  var code = el.getAttribute(attr) || "", t0 = el.getBoundingClientRect().top, y0 = window.scrollY;
  var nav = /Top\(\)|abrirLec|\bgo\(|curL\s*=|irLec|navLec/.test(code);
  run(code);
  if(nav || window.scrollY !== y0) return;
  var n = document.contains(el) ? el : null;
  if(!n){ var all = document.querySelectorAll('['+attr+']'); for(var i=0;i<all.length;i++){ if(all[i].getAttribute(attr)===code){ n = all[i]; break; } } }
  if(!n) return;
  var d = n.getBoundingClientRect().top - t0;
  if(Math.abs(d) > 2) tvScrollNow(window.scrollY + d);
}
/* Volver a una posición de scroll sin animación: html tiene scroll-behavior:smooth y cada
   repintado que restauraba la posición se veía como un deslizamiento arriba/abajo. */
function tvScrollNow(y){
  var h = document.documentElement, prev = h.style.scrollBehavior;
  h.style.scrollBehavior = "auto"; window.scrollTo(0, y); h.style.scrollBehavior = prev;
}
/* Refresco de datos (cada 15 s y al guardar): repinta la misma vista sin moverla de sitio.
   Antes, al reconstruir la página el documento se acortaba un instante, el scroll se recortaba
   y la lección "saltaba" sola hacia arriba. */
function tvRenderAllKeep(){
  var k = function(){ return state.activeTab+"|"+state.icpSubtab+"|"+state.diarioSubtab; }, k0 = k(), y = window.pageYOffset;
  renderAll();
  if(k() === k0 && Math.abs(window.pageYOffset - y) > 1) tvScrollNow(y);
}
/* Barra de navegación al final de cada lección de ICP: ← Anterior · Marcar como completado · Siguiente → */
if(!window.__tvIcpCarousel){
  window.__tvIcpCarousel = true;
  document.addEventListener('click', function(e){
    var b = e.target && e.target.closest ? e.target.closest('.icp-dcc-carousel [data-inicio-carousel-prev], .icp-dcc-carousel [data-inicio-carousel-next]') : null; if(!b) return;
    var row = b.closest('.icp-dcc-carousel').querySelector('.diario-inicio-row'); if(!row) return;
    row.scrollBy({left:(b.hasAttribute('data-inicio-carousel-prev') ? -1 : 1)*Math.max(234, Math.round(row.clientWidth*0.8)), behavior:'smooth'});
  });
}
/* ICP (David, 2026-11-22): sin comillas « » en todo ICP. Se quitan del texto ya pintado (no de lo que escribe la persona). */
function tvIcpNoQuotes(root){
  if(!root || state.activeTab!=="icp") return;
  var w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, {acceptNode:function(n){ var p = n.parentNode; if(!p || /^(TEXTAREA|INPUT|SCRIPT|STYLE)$/.test(p.nodeName)) return NodeFilter.FILTER_REJECT; return /[«»]/.test(n.nodeValue) ? NodeFilter.FILTER_ACCEPT : NodeFilter.FILTER_SKIP; }});
  var list = [], n; while((n = w.nextNode())) list.push(n);
  list.forEach(function(t){ t.nodeValue = t.nodeValue.replace(/[«»]/g, ""); });
}
if(!window.__tvIcpNoQuotes){
  window.__tvIcpNoQuotes = true;
  var tvNqT = null;
  new MutationObserver(function(){ if(state.activeTab!=="icp") return; clearTimeout(tvNqT); tvNqT = setTimeout(function(){ tvIcpNoQuotes(document.getElementById('main')); document.querySelectorAll('[id$="-pnl"]').forEach(tvIcpNoQuotes); }, 0); }).observe(document.body, {childList:true, subtree:true});
}
function icpLecNavHTML(pre, id, total, done, nextOpen){
  var a = 'data-'+pre+'-c';
  return '<div class="icp-lnav">'+
    '<button type="button" class="icp-lnav-side"'+(id>1 ? ' '+a+'="navLec(-1)"' : ' disabled')+'>'+iconSVG('arrowLeft',18)+'<span>Anterior</span></button>'+
    (done ? '<span class="icp-lnav-done">'+iconSVG('check',15)+'<span>Completada</span></span>'
          : '<button type="button" class="icp-lnav-main" '+a+'="marcarLec('+id+')">Marcar como completado</button>')+
    '<button type="button" class="icp-lnav-side'+(nextOpen ? '' : ' is-locked')+'"'+(id<total ? ' '+a+'="navLec(1)"' : ' disabled')+'><span>Siguiente</span>'+iconSVG('arrowRight',18)+'</button>'+
  '</div>';
}
function icpProgInicioHTML(o){
  var R = o.R, la = o.la, I1 = o.imgs[0], I2 = o.imgs[1], pct = Math.round(R.hechas*100/o.total);
  var cards = [
    {id:"lecciones", go:la ? ("abrirLec("+la.id+")") : "go('lecciones')", title:"Lecciones", cover:la ? ("Lección "+la.id) : "Completado", img:I1, pos:"55% 40%", bg:o.bgs[0],
      meta:R.hechas+" de "+o.total+" lecciones completadas", pct:pct, k:la ? ("Lección "+la.id) : "Programa completado", t:la ? la.titulo : "Repasa cuando quieras",
      s:la ? ("Esta lección: "+o.partes+" de 3 partes") : (o.total+" lecciones"), foot:la ? ("Tu programa actualmente está en la Lección "+la.id) : "Has terminado las "+o.total+" lecciones"},
    {id:"actividad", go:"go('actividad')", title:"Meditaciones", cover:o.med.n+" meditaciones", img:I2, pos:"50% 45%", bg:o.bgs[1],
      meta:"Meditaciones guiadas", pct:null, k:"Meditación", t:o.med.next, s:o.med.min+" min",
      foot:o.med.count ? ("Has hecho "+o.med.count+(o.med.count===1?" sesión":" sesiones")) : "Aún no has hecho ninguna sesión"},
    {id:"como", go:"go('como')", title:"Descripción", cover:"Cómo funciona", img:I1, pos:"25% 55%", bg:o.bgs[2],
      meta:"Qué es el programa", pct:null, k:"Empieza aquí", t:"Qué es y cómo usarlo", s:"5 min de lectura", foot:o.desc},
    {id:"evaluacion", go:"go('evaluacion')", title:"Evaluación", cover:"Evaluación final", img:I2, pos:"75% 60%", bg:o.bgs[3],
      meta:o.evalBest!=null ? ("Mejor resultado: "+o.evalBest+"/"+o.evalTotal) : "Sin hacer todavía", pct:o.evalBest!=null ? Math.round(o.evalBest*100/o.evalTotal) : 0,
      k:"Evaluación final", t:"Comprueba lo que has aprendido", s:o.evalTotal+" preguntas", foot:"Se aprueba con el 70 %"},
    o.ejer ? {id:"ejercicios", go:"go('ejercicios')", title:"Ejercicios", cover:o.ejer.n+" ejercicios", img:I1, pos:"35% 70%", bg:o.bgs[3],
      meta:o.ejer.done+" de "+o.ejer.n+" hechos", pct:Math.round(o.ejer.done*100/o.ejer.n), k:"Practica", t:"Elige un ejercicio", s:"Paso a paso, con ejemplo", foot:"Con objetivo, fundamento y precauciones"} : null,
    {id:"biblioteca", go:"go('biblioteca')", title:"Biblioteca", cover:"Biblioteca", img:I1, pos:"85% 35%", bg:o.bgs[4],
      meta:"Material de consulta", pct:null, k:"Consulta", t:o.bibT||"Ejercicios y fundamentos", s:o.bibDesc, foot:"Vuelve a ella cuando la necesites"}
  ];
  if(o.test) cards.splice(3, 0, {id:"test", go:"go('test')", title:"Test", cover:o.test.dims, img:I2, pos:"60% 30%", bg:o.bgs[2],
      meta:o.test.n ? (o.test.n+(o.test.n===1?" test hecho":" tests hechos")) : "Sin hacer todavía", pct:o.test.n ? 100 : 0, k:"Test", t:o.test.n ? "Repite el test" : "Haz el test",
      s:"Unos 3 minutos", foot:"Al empezar, a mitad y al final, para ver tu evolución"});
  cards = cards.filter(Boolean);
  if(o.extra) cards.splice(1, 0, o.extra);
  return '<div class="icp-dcc-carousel">'+diarioInicioCarouselHTML(dccNavCardsHTML(cards, function(c){ return 'data-'+o.pre+'-c="'+c.go+'"'; }), "icp-"+o.pre)+'</div>'+
    '<div class="stats"><div class="stat"><b>'+R.hechas+'/'+o.total+'</b><span>lecciones</span></div><div class="stat"><b>'+R.temas+'/'+R.temasTot+'</b><span>temas explorados</span></div><div class="stat"><b>'+o.med.count+'</b><span>meditaciones</span></div></div>';
}
function dccNavCardsHTML(cards, goAttr){
  return cards.map(function(c){
    var go = goAttr ? goAttr(c) : 'data-diario-module-tab="'+c.id+'"';
    var pic = function(cls){ return '<img class="'+cls+'-img" src="'+esc(c.img)+'" alt="" loading="lazy" decoding="async" style="object-position:'+c.pos+';">'; };
    return '<article class="dcc crm-dcc" style="--dcc-bg:'+c.bg+';">'+
      '<button type="button" class="dcc-head" '+go+'>'+
        '<span class="dcc-thumb">'+pic('dcc-thumb')+'</span>'+
        '<span class="dcc-hinfo"><span class="dcc-htitle">'+esc(c.title)+'</span><span class="dcc-hmeta">'+esc(c.meta)+'</span>'+
        (c.pct===null ? '' : '<span class="dcc-bar" role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-valuenow="'+c.pct+'"><i style="width:'+c.pct+'%;"></i></span>')+'</span>'+
      '</button>'+
      '<button type="button" class="dcc-cover" '+go+' tabindex="-1" aria-hidden="true">'+pic('dcc-cover')+'<span class="dcc-cover-t">'+esc(c.cover)+'</span></button>'+
      '<button type="button" class="dcc-body" '+go+'>'+
        '<span class="dcc-k">'+esc(c.k)+'</span>'+
        '<span class="dcc-row"><span class="dcc-t">'+esc(c.t)+'</span>'+iconSVG('chevronRight',18)+'</span>'+
        '<span class="dcc-s">'+esc(c.s)+'</span>'+
      '</button>'+
      '<div class="dcc-foot">'+iconSVG('info',14)+'<span>'+esc(c.foot)+'</span></div>'+
    '</article>';
  }).join('');
}
function crmInicioHTML(){
  var m = crmMem(), cards = crmInicioCardsHTML();
  var cd = crmCurDay();
  var next = !m.mis.length ? {t:'Empieza por tus creencias', d:'Haz el test de 37 creencias habituales o escribe la tuya, y añade al Registro las que más te frenan.', go:'test', b:'Hacer el test'}
    : !crmProgActive() ? null
    : cd>0 && cd<=CRM_N ? {t:'Día '+cd+': '+CRM_PROG.dias[cd-1].tema, d:CRM_PROG.dias[cd-1].conc, go:'hoy', b:'Hacer el día '+cd}
    : cd===CRM_N+1 ? {t:'Has completado los 90 días', d:'Haz tu autoevaluación final y compara con tu punto de partida.', go:'evaluacion', b:'Autoevaluación final'}
    : {t:'Día de hoy completado', d:'Mañana: '+CRM_PROG.dias[-cd-1].tema+'. Mientras, anota en Tareas diarias una prueba a favor de tu creencia nueva.', go:'hoy', b:'Ir a Tareas diarias'};
  return diarioInicioCarouselHTML(cards, "creencias")+
    '<div class="val-page fz-page crm-page">'+(next ? '<section class="card fz-next">'+
      '<div class="fz-next-t"><h3>'+esc(next.t)+'</h3><p class="sub">'+esc(next.d)+'</p></div>'+
      '<button type="button" class="btn primary" data-diario-module-tab="'+next.go+'">'+esc(next.b)+'</button>'+
    '</section>' : '')+
    '<section class="card">'+crmKpisHTML()+'</section></div>';
}

/* ---- Descripción ---- */
function crmDescripcionHTML(){
  function step(n, t, d, go){ return '<li class="fz-step"><span class="val-step-n">'+n+'</span><div><b>'+esc(t)+'</b><p class="sub">'+esc(d)+'</p><button type="button" class="fz-link" data-diario-module-tab="'+go+'">Ir a '+esc(t)+' '+iconSVG('chevronRight',13)+'</button></div></li>'; }
  return '<section class="card val-hero">'+
      '<h2 class="val-hero-t">Lo que crees decide lo que haces</h2>'+
      '<p>Tus creencias son las gafas con las que miras tu vida. Algunas te ayudan; otras te frenan sin que lo notes. Este sistema te ayuda a descubrirlas, cuestionarlas con pruebas, construir creencias nuevas y realistas, y ponerlas a prueba en la vida real, que es lo que de verdad las cambia.</p>'+
      '<div class="val-hero-stats"><div><b>37</b><span>creencias en el test</span></div><div><b>23</b><span>ejercicios</span></div><div><b>90</b><span>días de programa</span></div></div>'+
      '<button type="button" class="btn primary" data-diario-module-tab="'+(crmMem().mis.length ? 'hoy' : 'test')+'">'+iconSVG('play',14)+'<span>'+(crmMem().mis.length ? 'Seguir' : 'Empezar')+'</span></button>'+
    '</section>'+
    '<div class="val-desc-grid">'+
      '<section class="card"><h3>Qué vas a hacer</h3><ol class="fz-steps">'+
        step(1, "Test", "Antes de empezar, responde si te identificas con cada una de las 37 creencias habituales y guárdalo. Verás las que más te limitan y podrás pasarlas al Registro. Repítelo cuando quieras: el historial te muestra cómo cambian.", "test")+
        step(2, "Registro", "Añade las creencias que quieres trabajar (del test o escritas por ti) y responde a siete preguntas. Al final de cada una puedes guardarla, editarla o eliminarla. Empieza por una o dos.", "mis")+
        step(3, "Tareas diarias", "Cada día, para las creencias de tu Registro: cuánto te creíste la vieja y la nueva, y una prueba a favor de la nueva. Si sigues el programa de 90 días, aquí verás también el día que toca.", "hoy")+
        step(4, "Ejercicios", "Un solo cuestionario, pregunta a pregunta, que reúne los ejercicios en cuatro fases: descubrir, cuestionar, construir y actuar. Eliges la creencia del Registro que vas a trabajar y se guarda solo.", "ejercicios")+
        step(5, "Meditaciones", "Meditaciones guiadas para mirar tus creencias con calma. Marca cada una como practicada.", "actividades")+
        step(6, "Evaluación", "Todo tu avance junto: cuánto te crees cada creencia al empezar y ahora, la tendencia semana a semana, tus tests, tus ejercicios, tus meditaciones y la autoevaluación en 8 aspectos.", "resultados")+
      '</ol></section>'+
      '<section class="card"><h3>Tres niveles de creencias</h3>'+CRM.niveles.map(function(n){ return '<div class="crm-nivel"><b>'+esc(n[0])+'</b><span class="sub">'+esc(n[1])+'</span><span class="em-msg">'+esc(n[2])+'</span></div>'; }).join('')+
        '<p class="sub">Trabajar los pensamientos del día a día ayuda a llegar a las creencias de fondo.</p></section>'+
      '<section class="card pdm-faq"><h3>Preguntas para entender tus creencias</h3>'+CRM.faq.map(function(f){ return '<details><summary>'+esc(f.q)+'</summary><p>'+esc(f.a)+'</p></details>'; }).join('')+'</section>'+
      '<section class="card"><h3>Lo que esto no es</h3><ul class="val-list">'+CRM.noes.map(function(x){ return '<li>'+esc(x)+'</li>'; }).join('')+'</ul></section>'+
      '<section class="card"><h3>Antes de empezar</h3><ul class="val-list is-muted">'+
        '<li>Es una herramienta para conocerte, no un tratamiento psicológico.</li>'+
        '<li>Si una creencia está ligada a un trauma o a una depresión o ansiedad intensas, trabájala con un profesional.</li>'+
        '<li>Si lo estás pasando mal, habla con un profesional. Si en algún momento piensas en hacerte daño, llama al <b>024</b> (gratuito, 24 horas). En una emergencia, al <b>112</b>.</li>'+
      '</ul></section>'+
    '</div>';
}

/* ---- Escalas ---- */
function crmPctHTML(cur, act, inv){
  var b = '';
  for(var n=0; n<=100; n+=10) b += '<button type="button" class="abm-s10-b'+(cur===n?' is-on':'')+'" style="'+(cur===n?'background:'+crmPctCol(n, inv)+';border-color:'+crmPctCol(n, inv)+';':'')+'" data-crm="'+act+':'+n+'" aria-pressed="'+(cur===n)+'">'+n+'</button>';
  return '<div class="abm-s10 crm-pct">'+b+'</div><div class="abm-s10l"><span>0 % · Nada</span><span>50 %</span><span>100 % · Totalmente</span></div>';
}
function crmS10HTML(cur, act){
  var b = '';
  for(var n=1; n<=10; n++) b += '<button type="button" class="vd-s10-b'+(cur===n?' is-on':'')+'" style="'+(cur===n?'background:'+crmScoreCol(n)+';border-color:'+crmScoreCol(n)+';':'')+'" data-crm="'+act+':'+n+'" aria-pressed="'+(cur===n)+'">'+n+'</button>';
  return '<div class="vd-s10">'+b+'</div>';
}

/* ---- Hoy ---- */
function crmHoyHTML(){
  var h = '';
  if(crmProgActive()){
    var cd = crmCurDay();
    if(cd===CRM_N+1) h += '<section class="card val-empty fz-done">'+iconSVG('check',30)+'<h3>Has completado los 90 días</h3><p class="sub">Haz tu autoevaluación final y compara con tu punto de partida.</p><button type="button" class="btn primary" data-diario-module-tab="evaluacion">Autoevaluación final</button></section>';
    else if(cd<0) h += '<section class="card val-empty fz-done">'+iconSVG('check',30)+'<h3>Día completado</h3><p class="sub">Mañana: <b>'+esc(CRM_PROG.dias[-cd-1].tema)+'</b>. Vas por el día '+crmDoneCount()+' de '+CRM_N+'.</p><button type="button" class="fz-link" data-diario-module-tab="programa">Ver el programa '+iconSVG('chevronRight',13)+'</button></section>';
    else h += crmDiaHTML(cd);
  }
  return h + crmCheckinHTML();
}
function crmDiaHTML(n){
  var D = CRM_PROG.dias[n-1], S = CRM_PROG.sems[D.sem-1], st = crmMem().prog.days[n] || {}, ck = state.crmDia && state.crmDia.n===n ? state.crmDia : (state.crmDia = {n:n, resp:(st.resp||[]).slice(), eval:st.eval||null, accion:!!st.accion});
  var ej = D.ej ? CRM_EJ_IDX[D.ej] : null;
  return '<section class="card pdm-dia"><span class="fz-stepk">Día '+n+' de '+CRM_N+' · Semana '+D.sem+': '+esc(S.t)+' · '+D.min+' min</span><h3>'+esc(D.tema)+'</h3><p>'+esc(D.conc)+'</p>'+
    (ej ? '<div class="pdm-ejlink"><span>'+iconSVG('edit',15)+' <b>Ejercicio:</b> '+esc(ej.n)+'</span><button type="button" class="btn" data-crm="ej:'+D.ej+'">Hacer el ejercicio</button></div>' : '')+
    D.pregs.map(function(q, i){ return '<p class="fz-q">'+esc(q)+'</p><textarea class="fz-input vd-ta" data-crm-dia="'+i+'" rows="2" maxlength="800">'+esc(ck.resp[i]||"")+'</textarea>'; }).join('')+
    '<button type="button" class="vd-check'+(ck.accion?' is-on':'')+'" data-crm="accion:'+n+'" aria-pressed="'+ck.accion+'"><span class="vd-box">'+(ck.accion?iconSVG('check',14):'')+'</span><span><b>Acción de hoy:</b> '+esc(D.accion)+'</span></button>'+
    '<p class="fz-q">Evaluación personal: ¿cuánto te ha ayudado el día de hoy?</p>'+crmS10HTML(ck.eval, "diaeval")+
    '<div class="fz-savebar"><button type="button" class="btn primary" data-crm="diasave:'+n+'"'+(ck.eval?'':' disabled')+'>'+iconSVG('check',15)+'<span>Completar el día '+n+'</span></button>'+(ck.eval?'':'<span class="sub">Puntúa el día para completarlo</span>')+'</div>'+
  '</section>';
}
function crmCheckinHTML(){
  var m = crmMem(), act = m.mis.filter(function(c){ return c.estado!=="transformada"; });
  if(!act.length) return '<section class="card"><h3>Tu creencia hoy</h3><p class="sub">Cuando añadas una creencia en el Registro, aquí podrás anotar cada día cuánto te la creíste y una prueba a favor de la creencia nueva.</p><button type="button" class="btn" data-diario-module-tab="mis">Ir al registro</button></section>';
  var sel = state.crmCk && crmCre(state.crmCk.id) ? state.crmCk : (state.crmCk = {id:act[0].id, v:null, n:null, ev:""});
  var C = crmCre(sel.id), hoy = fzToday(), done = (C.log||[]).find(function(l){ return l.date===hoy && l.daily; });
  var h = '<section class="card"><span class="fz-stepk">Registro diario · 1 minuto</span><h3>Tu creencia hoy</h3>'+
    (act.length>1 ? '<div class="fz-chips">'+act.map(function(x){ var on = x.id===sel.id; return '<button type="button" class="val-fchip fz-chip'+(on?' is-on':'')+'" data-crm="cksel:'+x.id+'" aria-pressed="'+on+'">'+esc(x.texto)+'</button>'; }).join('')+'</div>' : '<p class="em-msg">«'+esc(C.texto)+'»</p>');
  if(done && !sel.edit) return h + '<p class="em-msg">Hoy anotaste: te creíste la vieja un <b>'+done.vieja+' %</b>'+(done.nueva!==null && done.nueva!==undefined ? ' y la nueva un <b>'+done.nueva+' %</b>' : '')+'.'+(done.ev ? ' Prueba: '+esc(done.ev) : '')+'</p><button type="button" class="fz-link" data-crm="ckedit:0">Cambiar</button></section>'+crmHistHTML(C, 5);
  var ckTail = crmHistHTML(C, 5);
  return h + '<p class="fz-q">¿Cuánto te la creíste hoy?</p>'+crmPctHTML(sel.v, "ckv", true)+
    (C.nueva ? '<p class="fz-q">¿Y cuánto te creíste la nueva? «'+esc(C.nueva)+'»</p>'+crmPctHTML(sel.n, "ckn", false) : '<p class="sub">Escribe una creencia nueva en su ficha para medir también cuánto te la crees.</p>')+
    '<p class="fz-q">Una prueba de hoy a favor de la creencia nueva (opcional)</p><input type="text" class="fz-input" id="crm-ck-ev" maxlength="300" value="'+esc(sel.ev||"")+'" placeholder="Ej.: pedí ayuda en el trabajo y me la dieron">'+
    '<button type="button" class="btn primary fz-mt" data-crm="cksave:0"'+(sel.v!==null ? '' : ' disabled')+'>Guardar</button></section>'+ckTail;
}

/* Historial del registro diario de una creencia: cada día anotado y cada cambio que hiciste ese día. */
function crmHistHTML(c, limit){
  var rows = [];
  (c.log||[]).forEach(function(l){ if(l.daily) rows.push({date:l.date, at:l.at||"", v:l.vieja, n:l.nueva, ev:l.ev, kind:"reg"}); });
  (c.cambios||[]).forEach(function(x){ rows.push({date:x.date, at:x.at||"", v:x.de.vieja, n:x.de.nueva, ev:x.de.ev, kind:"prev", to:x.a}); });
  if(!rows.length) return limit ? '' : '<section class="card"><h3>Historial</h3><p class="sub">Aún no hay registros. Cada vez que anotes o cambies cuánto te la crees en Tareas diarias, quedará aquí.</p></section>';
  rows.sort(function(a, b){ return (b.date+b.at).localeCompare(a.date+a.at); });
  var shown = limit ? rows.slice(0, limit) : rows;
  var pct = function(x){ return x===null || x===undefined ? '—' : x+' %'; };
  return '<section class="card crm-hist"><h3>Historial</h3><ul>'+shown.map(function(r){
    return '<li class="'+(r.kind==="prev"?'is-prev':'')+'"><span class="crm-hist-d">'+esc(fzFDate(r.date))+(r.at ? ' · '+esc(r.at) : '')+'</span>'+
      '<span>'+(r.kind==="prev" ? 'Cambiado: ' : '')+'vieja <b>'+pct(r.v)+'</b> · nueva <b>'+pct(r.n)+'</b>'+(r.kind==="prev" && r.to ? ' → vieja <b>'+pct(r.to.vieja)+'</b> · nueva <b>'+pct(r.to.nueva)+'</b>' : '')+'</span>'+
      (r.ev ? '<span class="sub">Prueba: '+esc(r.ev)+'</span>' : '')+'</li>';
  }).join('')+'</ul>'+(limit && rows.length>limit ? '<button type="button" class="fz-link" data-crm="sel:'+c.id+'">Ver todo el historial '+iconSVG('chevronRight',13)+'</button>' : '')+'</section>';
}

/* ---- Mis creencias ---- */
function crmMisHTML(){
  if(state.crmNew) return crmNuevaHTML();
  if(state.crmSel && crmCre(state.crmSel)) return crmFichaHTML(crmCre(state.crmSel));
  var m = crmMem(), h = '<section class="card"><div class="row between" style="gap:12px;flex-wrap:wrap;align-items:flex-end;"><div><h3>Registro</h3><p class="sub">Las creencias que estás trabajando. Empieza por una o dos. Llena la información y pulsa «Guardar»: pasará a Tareas diarias y podrás añadir otra.</p></div><div class="row" style="gap:8px;"><button type="button" class="btn" data-diario-module-tab="test">Del test</button><button type="button" class="btn primary" data-crm="nueva:0">'+iconSVG('plus',15)+'<span>Escribir la mía</span></button></div></div></section>';
  if(!m.mis.length) return h + '<section class="card val-empty">'+iconSVG('sparkles',30)+'<h3>Aún no has añadido ninguna</h3><p class="sub">Haz el test con 37 creencias habituales y añade las que más te limitan, o escribe la tuya.</p></section>';
  h += '<section class="card"><div class="fz-cap-grid">'+m.mis.map(function(c){
    var v = crmViejaNow(c), n = crmNuevaNow(c), est = CRM.estados.find(function(e){ return e[0]===(c.estado||"activa"); });
    var spark = (c.log||[]).filter(function(l){ return l.vieja!==undefined; }).slice(-14).map(function(l){ return '<i style="height:'+Math.max(6, l.vieja)+'%;background:'+crmPctCol(l.vieja, true)+'"></i>'; }).join('');
    return '<button type="button" class="fz-cap vd-card" data-crm="sel:'+c.id+'"><div class="fz-cap-h"><b>«'+esc(c.texto)+'»</b><span class="fz-score"'+(crmHasLog(c)?' style="color:'+crmPctCol(v, true)+'"':'')+'>'+v+' %</span></div>'+
      (c.nueva ? '<p class="sub">Nueva: «'+esc(c.nueva)+'» · '+n+' %</p>' : '')+
      (spark ? '<div class="vd-spark">'+spark+'</div>' : '')+
      '<div class="fz-tags"><span class="fz-tag '+(est[0]==="transformada"?'is-fort':est[0]==="cuestionando"?'is-eme':'is-des')+'">'+esc(est[1])+'</span><span class="fz-tag is-conf">'+esc(crmCatT(c.cat))+'</span></div></button>';
  }).join('')+'</div></section>';
  return h;
}
function crmNuevaHTML(){
  var n = state.crmNew;
  return '<div class="vd-fhead"><button type="button" class="fz-link" data-crm="nuevacancel:0">'+iconSVG('chevronLeft',13)+' '+(n.edit ? 'Volver a la creencia' : 'Volver al registro')+'</button></div>'+
    '<section class="card"><span class="fz-stepk">'+(n.edit ? 'Editar creencia' : 'Nueva creencia')+'</span><h3>¿Qué crees que te limita?</h3>'+
      '<p class="fz-q">La creencia, en una frase</p><input type="text" class="fz-input" id="crm-n-texto" maxlength="140" value="'+esc(n.texto||"")+'" placeholder="Ej.: Si digo lo que pienso, me rechazarán">'+
      '<p class="fz-q">Ámbito</p><div class="fz-chips">'+crmCats().map(function(c){ var on = n.cat===c.cat; return '<button type="button" class="val-fchip fz-chip'+(on?' is-on':'')+'" data-crm="ncat:'+c.cat+'" aria-pressed="'+on+'">'+esc(c.titulo.replace(/^Creencias sobre /, ""))+'</button>'; }).join('')+
        '<button type="button" class="val-fchip fz-chip'+(n.cat==="otra"?' is-on':'')+'" data-crm="ncat:otra">Otra</button></div>'+
      '<p class="fz-q">¿Cuánto te frena en tu vida?</p><div class="fz-pair pdm-v5">'+["Casi nada","Algo","Bastante","Mucho","Muchísimo"].map(function(r, i){ return '<button type="button" class="fz-pair-b'+(n.imp===i+1?' is-on':'')+'" data-crm="nimp:'+(i+1)+'">'+esc(r)+'</button>'; }).join('')+'</div>'+
      '<p class="fz-q">Creencia nueva (opcional, puedes escribirla más adelante)</p><input type="text" class="fz-input" id="crm-n-nueva" maxlength="160" value="'+esc(n.nueva||"")+'" placeholder="Una alternativa realista que podrías llegar a creer">'+
      '<div class="fz-savebar"><button type="button" class="btn primary" data-crm="nsave:0"'+(String(n.texto||"").trim().length>=4 && n.cat && n.imp ? '' : ' disabled')+'>'+iconSVG('check',15)+'<span>'+(n.edit ? 'Guardar cambios' : 'Guardar creencia')+'</span></button><button type="button" class="btn" data-crm="nuevacancel:0">Cancelar</button><span class="sub">Frase, ámbito y cuánto te frena. Cuánto te la crees lo anotarás en Tareas diarias.</span></div></section>';
}
/* Propuestas para la creencia nueva: la alternativa del catálogo (si la hay) y tres plantillas
   realistas construidas con la frase de la persona. Nada se guarda hasta que elige una. */
function crmNuevaSugs(c){
  var src = c.src && typeof tvSugerenciaById==="function" ? tvSugerenciaById(c.src) : null, t = String(c.texto||"").trim().replace(/[.«»]+$/,"").replace(/^«/,"");
  var low = t.charAt(0).toLowerCase()+t.slice(1), out = [];
  if(src && src.alternativa) out.push(src.alternativa);
  out.push("Aunque a veces piense que "+low+", puedo aprender y mejorar paso a paso.");
  out.push("Tengo pruebas de que «"+t+"» no siempre es verdad, y puedo fijarme en ellas.");
  out.push("Puedo hacer lo que me importa aunque aparezca la idea de que "+low+".");
  return out;
}
function crmFichaHTML(c){
  var resp = c.resp || {}, src = c.src && typeof tvSugerenciaById==="function" ? tvSugerenciaById(c.src) : null;
  var v = crmViejaNow(c), n = crmNuevaNow(c), hechos = crmMem().ejs.filter(function(e){ return e.cre===c.id; });
  var evs = (c.log||[]).filter(function(l){ return l.ev; }).slice(-8).reverse();
  var h = '<div class="vd-fhead"><button type="button" class="fz-link" data-crm="selback:0">'+iconSVG('chevronLeft',13)+' Volver al registro</button></div>'+
    '<section class="card val-hero"><span class="fz-stepk">'+esc(crmCatT(c.cat))+'</span><h2 class="val-hero-t">«'+esc(c.texto)+'»</h2>'+
      '<div class="val-hero-stats"><div><b'+(crmHasLog(c)?' style="color:'+crmPctCol(crmViejaIni(c), true)+'"':'')+'>'+crmViejaIni(c)+' %</b><span>me la creía al empezar</span></div><div><b'+(crmHasLog(c)?' style="color:'+crmPctCol(v, true)+'"':'')+'>'+v+' %</b><span>me la creo ahora</span></div><div><b>'+n+' %</b><span>me creo la nueva</span></div></div>'+
      '<p class="sub crm-note">'+iconSVG('info',13)+' Esto irá cambiando desde <button type="button" class="fz-link" data-diario-module-tab="hoy">Tareas diarias</button>.</p></section>';
  h += '<section class="card"><h3>Mi creencia nueva</h3><p class="sub">Una alternativa realista y creíble, no una afirmación exagerada.'+(src && src.alternativa ? ' Sugerencia: «'+esc(src.alternativa)+'».' : '')+'</p>'+
    '<div class="crm-nueva-row"><input type="text" class="fz-input" data-crm-nueva="'+c.id+'" maxlength="200" value="'+esc(c.nueva||"")+'" placeholder="Ej.: Puedo aprender lo que necesito, paso a paso">'+
      '<button type="button" class="btn crm-help-btn'+(state.crmHelp===c.id?' is-on':'')+'" data-crm="nhelp:'+c.id+'" aria-expanded="'+(state.crmHelp===c.id)+'">'+iconSVG('sparkles',15)+'<span>Ayúdame</span></button></div>'+
    (state.crmHelp===c.id ? '<div class="crm-sugs"><p class="sub">Elige una propuesta para rellenarla. Después puedes cambiarla con tus palabras.</p>'+crmNuevaSugs(c).map(function(s, i){ return '<button type="button" class="crm-sug" data-crm="nusar:'+c.id+':'+i+'">'+iconSVG('check',14)+'<span>'+esc(s)+'</span></button>'; }).join('')+'</div>' : '')+
    '</section>';
  h += '<section class="card"><h3>¿En qué punto estás?</h3><div class="fz-pair pdm-v3">'+CRM.estados.map(function(e){ return '<button type="button" class="fz-pair-b'+((c.estado||"activa")===e[0]?' is-on':'')+'" data-crm="est:'+c.id+':'+e[0]+'">'+esc(e[1])+'</button>'; }).join('')+'</div></section>';
  if(src) h += '<section class="card"><h3>Sobre esta creencia</h3>'+TV_SUG_FIELDS.filter(function(f){ return src[f[0]]; }).map(function(f){ return '<p><b>'+esc(f[1])+':</b> '+esc(src[f[0]])+'</p>'; }).join('')+'</section>';
  h += '<section class="card"><h3>Preguntas para conocerla</h3><p class="sub">Responde a tu ritmo; se guarda solo.</p>'+
    CRM.preguntas.map(function(q){ return '<p class="fz-q">'+esc(q[1])+'</p><textarea class="fz-input vd-ta" data-crm-resp="'+c.id+':'+q[0]+'" rows="2" maxlength="800">'+esc(resp[q[0]]||"")+'</textarea>'; }).join('')+'</section>';
  h += crmHistHTML(c, 0);
  if(evs.length) h += '<section class="card"><h3>Pruebas a favor de la nueva</h3><ul class="val-list">'+evs.map(function(l){ return '<li>'+esc(l.ev)+' <span class="sub">'+esc(fzFDate(l.date))+'</span></li>'; }).join('')+'</ul></section>';
  h += crmCqFichaHTML(c);
  h += '<section class="card crm-ficha-acts"><h3>Esta creencia</h3><p class="sub">Guarda para volver al registro y añadir otra. Puedes editarla o eliminarla cuando quieras.</p>'+
    '<div class="crm-acts"><button type="button" class="btn primary" data-crm="fsave:'+c.id+'">'+iconSVG('check',15)+'<span>Guardar creencia</span></button>'+
    '<button type="button" class="btn" data-crm="edit:'+c.id+'">'+iconSVG('edit',15)+'<span>Editar</span></button>'+
    '<button type="button" class="btn crm-del" data-crm="del:'+c.id+'">'+iconSVG('close',14)+'<span>Eliminar</span></button></div></section>';
  return h;
}

/* ---- Test inicial: puntuar de 0 a 10 cada creencia del catálogo (config/creencias.test) ---- */
function crmTestScores(){ var t = crmMem().test; return t && t.scores ? t.scores : {}; }
function crmTestTotal(){ return crmCats().reduce(function(a, c){ return a + c.items.length; }, 0); }
function crmTestN(){ return Object.keys(crmTestScores()).length; }
function crmTestHTML(){
  var mine = {}, sc = crmTestScores(), tot = crmTestTotal(), nn = crmTestN(), open = state.crmCatOpen || null, hist = crmTestHist();
  crmMem().mis.forEach(function(c){ if(c.src) mine[c.src] = c.id; });
  var h = '<section class="card"><span class="fz-stepk">Test · '+(hist.length ? 'puedes repetirlo cuando quieras' : 'antes de empezar')+'</span><h3>¿Cuánto te identificas con cada creencia?</h3>'+
    '<p class="sub">Puntúa de 0 a 10 cada una de estas '+tot+' creencias habituales (0 = nada, 10 = totalmente). Así verás cuáles son las que más te limitan. Al terminar, pulsa «Guardar test»: queda en tu historial para que, al repetirlo más adelante, veas cómo cambian.</p>'+
    '<div class="crm-tbar"><div class="crm-tbar-in" style="width:'+(tot ? Math.round(nn*100/tot) : 0)+'%"></div></div><p class="sub" style="margin-top:6px;">'+nn+' de '+tot+' puntuadas</p></section>';
  var top = [];
  crmCats().forEach(function(cat){ cat.items.forEach(function(it){ var v = sc[it.id]; if(v!==undefined && v>=6) top.push({it:it, v:v}); }); });
  top.sort(function(a, b){ return b.v - a.v; });
  if(nn) h += '<section class="card crm-ttop"><h3>Las que más te limitan</h3>'+(top.length ?
      '<p class="sub">Las que puntuaste con 6 o más. Añade al Registro una o dos para empezar a trabajarlas.</p><ul class="crm-ttop-l">'+top.slice(0, 8).map(function(x){ var has = mine[x.it.id];
        return '<li><span class="crm-tsc" style="background:'+crmPctCol(x.v*10, true)+'">'+x.v+'</span><span class="crm-ttop-t">'+esc(x.it.texto)+'</span>'+
          '<button type="button" class="btn'+(has?'':' primary')+'" data-crm="'+(has ? 'sel:'+has : 'add:'+esc(x.it.id))+'">'+(has ? 'En el registro' : iconSVG('plus',14)+'<span>Trabajar</span>')+'</button></li>'; }).join('')+'</ul>'
      : '<p class="sub">Por ahora ninguna pasa de 5. Sigue puntuando o escribe la tuya en Registro.</p>')+'</section>';
  if(hist.length) h += crmTestHistHTML();
  crmCats().forEach(function(cat){
    h += '<section class="card"><div class="fz-dom">'+esc(cat.titulo)+'</div><div class="crm-test">'+cat.items.map(function(it){
      var v = sc[it.id], isO = open===String(it.id), has = mine[it.id], b = '';
      for(var k=0; k<=10; k++){ var on = v===k; b += '<button type="button" class="crm-t-b'+(on?' is-on':'')+'"'+(on?' style="background:'+crmPctCol(k*10, true)+';border-color:'+crmPctCol(k*10, true)+'"':'')+' data-crm="tst:'+esc(it.id)+':'+k+'" aria-pressed="'+on+'">'+k+'</button>'; }
      return '<div class="crm-ti'+(v!==undefined?' is-done':'')+'"><div class="crm-ti-h"><b>'+esc(it.texto)+'</b>'+(has ? '<span class="fz-tag is-fort">En el registro</span>' : '')+'</div>'+
        '<div class="crm-t-s" role="group" aria-label="Cuánto te identificas">'+b+'</div><div class="abm-s10l"><span>0 · Nada</span><span>10 · Totalmente</span></div>'+
        '<button type="button" class="fz-link" data-crm="cat:'+esc(it.id)+'" aria-expanded="'+isO+'">'+(isO ? 'Ocultar' : 'Qué significa y cómo cuestionarla')+' '+iconSVG(isO?'chevronDown':'chevronRight',13)+'</button>'+
        (isO ? '<div class="crm-ci-b">'+TV_SUG_FIELDS.filter(function(f){ return it[f[0]]; }).map(function(f){ return '<p><b>'+esc(f[1])+':</b> '+esc(it[f[0]])+'</p>'; }).join('')+
          '<button type="button" class="btn primary" data-crm="'+(has ? 'sel:'+has : 'add:'+esc(it.id))+'">'+(has ? 'Ver en el registro' : iconSVG('plus',14)+'<span>Trabajar esta creencia</span>')+'</button></div>' : '')+'</div>';
    }).join('')+'</div></section>';
  });
  h += '<section class="card crm-tsave"><h3>Guardar el test</h3><p class="sub">'+(nn<tot ? 'Llevas '+nn+' de '+tot+'. Puedes guardarlo aunque no hayas puntuado todas.' : 'Has puntuado las '+tot+'.')+' Se guarda con la fecha de hoy en tu historial y en Evaluación.</p>'+
    '<div class="crm-acts"><button type="button" class="btn primary" data-crm="tsave:0"'+(nn ? '' : ' disabled')+'>'+iconSVG('check',15)+'<span>Guardar test</span></button>'+
    (hist.length && nn ? '<button type="button" class="btn" data-crm="treset:0">Empezar de cero</button>' : '')+'</div></section>';
  return h;
}
function crmTestHist(){ var t = crmMem().test; return t && Array.isArray(t.hist) ? t.hist : []; }
function crmTestStats(scores){
  var ks = Object.keys(scores||{}), sum = 0, lim = 0;
  ks.forEach(function(k){ sum += scores[k]; if(scores[k]>=6) lim++; });
  return {n:ks.length, avg:ks.length ? Math.round(sum*10/ks.length)/10 : 0, lim:lim};
}
function crmFmt1(x){ return String(x).replace(".", ","); }
function crmTestHistHTML(){
  var hist = crmTestHist().slice().reverse();
  return '<section class="card crm-thist"><h3>Tu historial de tests</h3><p class="sub">Cada vez que guardas el test queda aquí. Si la media y el número de creencias limitantes bajan, vas avanzando.</p><ul>'+
    hist.map(function(t, i){ var st = crmTestStats(t.scores), prev = hist[i+1] ? crmTestStats(hist[i+1].scores) : null, d = prev ? Math.round((st.avg-prev.avg)*10)/10 : null;
      return '<li><span class="crm-hist-d">'+esc(fzFDate(t.date))+'</span><span>Media <b>'+crmFmt1(st.avg)+'</b> · <b>'+st.lim+'</b> limitantes · '+st.n+' respondidas</span>'+
        (d!==null ? '<span class="crm-delta '+(d<0?'is-good':d>0?'is-bad':'')+'">'+(d<0 ? '▼ '+crmFmt1(-d) : d>0 ? '▲ '+crmFmt1(d) : '=')+'</span>' : '<span class="crm-delta">Primer test</span>')+'</li>'; }).join('')+'</ul></section>';
}

/* ---- Catálogo (lo usa ICP › Creencias › Biblioteca) ---- */
function crmCatalogoHTML(){
  var q = fzNorm(state.crmQ||""), mine = {}; crmMem().mis.forEach(function(c){ if(c.src) mine[c.src] = c.id; });
  var open = state.crmCatOpen || null;
  var h = '<section class="card"><h3>37 creencias limitantes habituales</h3><p class="sub">Ábrelas para ver qué significan, de dónde suelen venir, cómo cuestionarlas y una alternativa más realista. Añade al «Registro» las que reconozcas.</p>'+
    '</section>';
  q = "";
  crmCats().forEach(function(cat){
    var items = cat.items.filter(function(it){ return !q || fzNorm(it.texto+" "+(it.significa||"")).indexOf(q)>=0; });
    if(!items.length) return;
    h += '<section class="card"><div class="fz-dom">'+esc(cat.titulo)+'</div><div class="crm-cat">'+items.map(function(it){
      var isO = open===String(it.id), has = mine[it.id];
      return '<div class="crm-ci'+(isO?' is-open':'')+'"><button type="button" class="crm-ci-h" data-crm="cat:'+esc(it.id)+'" aria-expanded="'+isO+'"><span>'+esc(it.texto)+'</span>'+(has ? '<span class="fz-tag is-fort">En el registro</span>' : '')+iconSVG(isO?'chevronDown':'chevronRight',15)+'</button>'+
        (isO ? '<div class="crm-ci-b">'+TV_SUG_FIELDS.filter(function(f){ return it[f[0]]; }).map(function(f){ return '<p><b>'+esc(f[1])+':</b> '+esc(it[f[0]])+'</p>'; }).join('')+
          '<button type="button" class="btn primary" data-crm="'+(has ? 'sel:'+has : 'add:'+esc(it.id))+'">'+(has ? 'Ver en el registro' : iconSVG('plus',14)+'<span>Trabajar esta creencia</span>')+'</button></div>' : '')+'</div>';
    }).join('')+'</div></section>';
  });
  return h;
}

/* ---- Ejercicios ---- */
function crmEjerciciosHTML(){
  return crmCqHTML();
  var f = state.crmEjF || "todas", m = crmMem();
  var h = '<section class="card"><h3>23 ejercicios</h3><p class="sub">Organizados en cuatro etapas: descubrir, cuestionar, construir y actuar. Cada uno con objetivo, pasos, duración, preguntas, resultado esperado y precauciones.</p>'+
    '<div class="seg fz-seg" role="group" aria-label="Etapa">'+[["todas","Todos"]].concat(CRM_GRUPOS.map(function(g){ return [g[0], g[1]]; })).map(function(o){ return '<button type="button" class="fz-seg-b'+(f===o[0]?' is-on':'')+'" data-crm="ejf:'+o[0]+'">'+o[1]+'</button>'; }).join('')+'</div></section>';
  CRM_GRUPOS.filter(function(g){ return f==="todas" || g[0]===f; }).forEach(function(g){
    h += '<section class="card"><div class="fz-dom">'+esc(g[1])+'</div><div class="fz-cap-grid">'+g[2].map(function(id){ var e = CRM_EJ_IDX[id], k = m.ejs.filter(function(z){ return z.ej===id; }).length;
      return '<button type="button" class="fz-cap vd-card" data-crm="ej:'+id+'"><div class="fz-cap-h"><b>'+esc(e.n)+'</b><span class="fz-tag is-conf">'+e.dur+' min</span></div><p class="sub">'+esc(e.obj)+'</p>'+(k ? '<div class="fz-tags"><span class="fz-tag is-fort">Hecho '+k+' '+(k===1?'vez':'veces')+'</span></div>' : '')+'</button>';
    }).join('')+'</div></section>';
  });
  return h;
}
function crmEjHTML(e){
  var ck = state.crmEjCk && state.crmEjCk.ej===e.id ? state.crmEjCk : (state.crmEjCk = {ej:e.id, cre:state.crmEjCre||(crmMem().mis.length===1 ? crmMem().mis[0].id : null), resp:[]});
  var m = crmMem(), prev = m.ejs.filter(function(z){ return z.ej===e.id; }).slice(-3).reverse(), g = CRM_GRUPO[e.id];
  return '<div class="vd-fhead"><button type="button" class="fz-link" data-crm="ejback:0">'+iconSVG('chevronLeft',13)+' Todos los ejercicios</button></div>'+
    '<section class="card val-hero"><span class="fz-stepk">'+esc(g ? g[1] : "")+' · '+e.dur+' min</span><h2 class="val-hero-t">'+esc(e.n)+'</h2><p><b>Objetivo:</b> '+esc(e.obj)+'</p><p class="sub">'+esc(e.desc)+'</p></section>'+
    '<section class="card"><h3>Paso a paso</h3><ol class="vd-ol">'+e.pasos.map(function(p){ return '<li>'+esc(p)+'</li>'; }).join('')+'</ol><p class="em-msg"><b>Precaución:</b> '+esc(e.precaucion)+'</p></section>'+
    '<section class="card"><h3>Tu ejercicio</h3>'+
      (m.mis.length ? '<p class="fz-q">¿Sobre qué creencia vas a hacer este ejercicio?</p><p class="sub" style="margin-top:0;">Elige la que quieres trabajar ahora. Quedará guardado en su ficha y en tu Evaluación.</p><div class="fz-chips crm-ejcre">'+m.mis.map(function(x){ var on = ck.cre===x.id; return '<button type="button" class="val-fchip fz-chip'+(on?' is-on':'')+'" data-crm="ejcre:'+x.id+'" aria-pressed="'+on+'">'+esc(x.texto)+'</button>'; }).join('')+'</div>'
        : '<div class="em-msg"><p style="margin:0 0 8px;">Para hacer un ejercicio, primero añade en el Registro la creencia que quieres trabajar.</p><button type="button" class="btn" data-diario-module-tab="mis">Ir al registro</button></div>')+
      e.preguntas.map(function(q, i){ return '<p class="fz-q">'+esc(q)+'</p><textarea class="fz-input vd-ta" data-crm-ej="'+i+'" rows="'+(e.preguntas.length===1?5:2)+'" maxlength="3000">'+esc(ck.resp[i]||"")+'</textarea>'; }).join('')+
      '<p class="sub"><b>Resultado esperado:</b> '+esc(e.resultado)+'</p>'+
      '<div class="fz-savebar"><button type="button" class="btn primary" data-crm="ejsave:'+e.id+'"'+(ck.cre && crmCre(ck.cre) ? '' : ' disabled')+'>'+iconSVG('check',15)+'<span>Guardar ejercicio</span></button>'+(ck.cre && crmCre(ck.cre) ? '' : '<span class="sub">Elige primero la creencia</span>')+'</div></section>'+
    (prev.length ? '<section class="card"><h3>Tus veces anteriores</h3>'+prev.map(function(z){ var zc = z.cre && crmCre(z.cre); return '<details class="pdm-prev"><summary>'+esc(fzFDate(z.date))+'</summary><p class="crm-prev-cre"><b>Creencia:</b> '+(zc ? esc(zc.texto) : '<span class="sub">sin creencia elegida</span>')+'</p>'+(z.resp||[]).map(function(r, i){ return r ? '<p><b>'+esc(e.preguntas[i]||"")+'</b> '+esc(r)+'</p>' : ''; }).join('')+'</details>'; }).join('')+'</section>' : '');
}

/* ---- Programa ---- */
function crmProgramaHTML(){
  if(state.crmDiaView) return '<div class="vd-fhead"><button type="button" class="fz-link" data-crm="diaback:0">'+iconSVG('chevronLeft',13)+' Volver al programa</button></div>'+crmDiaHTML(state.crmDiaView);
  var p = crmMem().prog, av = crmAvail();
  var h = '<section class="card val-hero"><h2 class="val-hero-t">Programa de 90 días</h2><p>Tres etapas de 30 días; en cada una, cuatro fases: descubrir, cuestionar, construir y actuar. Cada día: un tema, su explicación, un ejercicio, preguntas, una acción concreta y una evaluación personal. Se abre un día nuevo cada día; si te saltas alguno, no se pierde.</p>'+
    (crmProgActive() ? '<div class="vd-prog"><i style="width:'+Math.round(crmDoneCount()*100/CRM_N)+'%"></i></div><p class="sub" style="margin-top:8px;">'+crmDoneCount()+' de '+CRM_N+' días completados · empezaste el '+esc(fzFDate(p.start))+'</p>' : '<button type="button" class="btn primary" data-crm="pstart:0">'+iconSVG('play',14)+'<span>Empezar hoy</span></button>')+'</section>';
  CRM_PROG.sems.forEach(function(S){
    if(S.ciclo && (S.n-1)%4===0) h += '<h2 class="icp-section-kicker with-divider">'+esc(S.ct)+'</h2>';
    h += '<section class="card"><span class="fz-stepk">Semana '+S.n+'</span><h3>'+esc(S.t)+'</h3><p class="sub">'+esc(S.d)+'</p><div class="pdm-days">'+
      CRM_PROG.dias.map(function(D, i){ return {D:D, n:i+1}; }).filter(function(x){ return x.D.sem===S.n; }).map(function(x){
        var st = p.days[x.n] || {}, open = crmProgActive() && x.n<=av;
        return '<div class="pdm-day'+(st.done?' is-done':'')+(open && !st.done?' is-open':'')+'"><span class="pdm-dn">'+(st.done?iconSVG('check',13):x.n)+'</span><div><b>'+esc(x.D.tema)+'</b><span class="sub">'+x.D.min+' min'+(st.eval ? ' · te ayudó '+st.eval+'/10' : '')+'</span></div>'+
          (open ? '<button type="button" class="fz-link" data-crm="dia:'+x.n+'">'+(st.done?'Revisar':'Hacer')+'</button>' : '')+'</div>';
      }).join('')+'</div></section>';
  });
  if(crmProgActive()) h += '<section class="card"><button type="button" class="fz-link is-danger" data-crm="preset:0">Reiniciar el programa</button></section>';
  return h;
}

/* ---- Evaluación ---- */
function crmEvaluacionHTML(){
  var m = crmMem(), ck = state.crmEv = state.crmEv || {}, last = m.evals.length ? m.evals[m.evals.length-1] : null;
  return '<section class="card"><h3>Evaluación de tus creencias</h3><p class="sub">Puntúa del 1 al 10 cada aspecto, pensando en las últimas dos semanas. En todos, 10 es el mayor avance.</p>'+
      '<p class="em-msg">Cambiar una creencia no significa que la vieja no vuelva a aparecer nunca, sino que decida menos por ti.</p>'+
      (last ? '<p class="sub">Última evaluación: '+esc(fzFDate(last.date))+'.</p>' : '')+'</section>'+
    '<section class="card">'+CRM.evdims.map(function(d){
      var v = ck[d.id] || null;
      return '<div class="fz-rate"><h4>'+esc(d.n)+'</h4>'+crmS10HTML(v, "ev:"+d.id)+
        (v ? '<p class="em-msg vd-band">'+esc(crmBandText(d, v))+'</p>' : '<details class="pdm-bands"><summary>Ver qué significa cada nivel</summary><ul class="vd-escala">'+d.b.map(function(t, i){ return '<li><span class="vd-esc-n" style="background:'+crmScoreCol(i*2+2)+'">'+(i*2+1)+'–'+(i*2+2)+'</span><span>'+esc(t)+'</span></li>'; }).join('')+'</ul></details>')+'</div>';
    }).join('')+
    '<p class="vd-err" id="crm-ev-err" role="alert"></p><div class="fz-savebar"><button type="button" class="btn primary" data-crm="evsave:0">'+iconSVG('check',15)+'<span>Guardar evaluación</span></button><span class="sub">'+Object.keys(ck).length+' de '+CRM.evdims.length+'</span></div></section>';
}

/* ---- Resultados ---- */
function crmResultadosHTML(){
  var m = crmMem(), hist = crmTestHist();
  var meds = (typeof CREENCIAS_MEDITACIONES!=="undefined" && state.icpMeditationCounts) ? CREENCIAS_MEDITACIONES.guiones.reduce(function(a, g){ return a + ((state.icpMeditationCounts[g.id]||{}).count||0); }, 0) : 0;
  var regs = 0; m.mis.forEach(function(c){ regs += (c.log||[]).filter(function(l){ return l.daily; }).length; });
  var trans = m.mis.filter(function(c){ return c.estado==="transformada"; }).length;
  if(!m.mis.length && !hist.length && !m.ejs.length && !meds) return '<section class="card val-empty">'+iconSVG('trophy',30)+'<h3>Aún no hay datos</h3><p class="sub">Tu evaluación se llena sola con lo que haces en Creencias: el test, el registro, las tareas diarias, los ejercicios y las meditaciones.</p><div class="row" style="gap:8px;justify-content:center;flex-wrap:wrap;"><button type="button" class="btn primary" data-diario-module-tab="test">Hacer el test</button><button type="button" class="btn" data-diario-module-tab="mis">Ir al registro</button></div></section>';
  function tile(v, l, go){ return '<button type="button" class="crm-kpi" data-diario-module-tab="'+go+'"><b>'+v+'</b><span>'+esc(l)+'</span></button>'; }
  var h = '<section class="card"><h3>Tu avance en creencias</h3><p class="sub">Todo lo que haces en Creencias, junto. Toca un dato para ir a esa sección.</p><div class="crm-kpis">'+
    tile(m.mis.length, m.mis.length===1 ? 'creencia en trabajo' : 'creencias en trabajo', "mis")+
    tile(trans, trans===1 ? 'transformada' : 'transformadas', "mis")+
    tile(crmStreak(), 'días seguidos', "hoy")+
    tile(regs, 'registros diarios', "hoy")+
    tile(m.ejs.length, 'ejercicios hechos', "ejercicios")+
    tile(meds, 'meditaciones', "actividades")+
    tile(hist.length, hist.length===1 ? 'test guardado' : 'tests guardados', "test")+
    tile(crmProgActive() ? crmDoneCount()+'/'+CRM_N : '—', 'programa 90 días', "hoy")+
  '</div></section>';
  /* Tendencia semanal: media de cuánto te crees la vieja y la nueva, de tus registros diarios */
  var wk = [], now = new Date(fzToday()+"T12:00:00");
  for(var w=7; w>=0; w--){
    var to = new Date(now); to.setDate(to.getDate()-w*7); var fr = new Date(to); fr.setDate(fr.getDate()-6);
    var a = fr.toISOString().slice(0,10), b = to.toISOString().slice(0,10), v = [], n = [];
    m.mis.forEach(function(c){ (c.log||[]).forEach(function(l){ if(l.daily && l.date>=a && l.date<=b){ if(l.vieja!==null && l.vieja!==undefined) v.push(l.vieja); if(l.nueva!==null && l.nueva!==undefined) n.push(l.nueva); } }); });
    wk.push({a:a, v:v.length ? Math.round(v.reduce(function(x,y){return x+y;},0)/v.length) : null, n:n.length ? Math.round(n.reduce(function(x,y){return x+y;},0)/n.length) : null});
  }
  if(wk.some(function(x){ return x.v!==null || x.n!==null; })){
    h += '<section class="card"><h3>Cómo vas, semana a semana</h3><p class="sub">Media de tus registros de Tareas diarias. Vas mejorando si la barra roja (la creencia vieja) baja y la verde (la nueva) sube.</p><div class="crm-wk">'+
      wk.map(function(x){ return '<div class="crm-wk-c"><div class="crm-wk-bars"><i class="is-v" style="height:'+(x.v||0)+'%" title="Vieja '+(x.v===null?'—':x.v+' %')+'"></i><i class="is-n" style="height:'+(x.n||0)+'%" title="Nueva '+(x.n===null?'—':x.n+' %')+'"></i></div><span>'+esc(String(fzFDate(x.a)).replace(/\/\d{4}$/, "").replace(/ de \d{4}$/, ""))+'</span></div>'; }).join('')+
      '</div><div class="crm-wk-l"><span><i class="is-v"></i>Creencia vieja</span><span><i class="is-n"></i>Creencia nueva</span></div></section>';
  }
  /* Cada creencia con todo lo que la toca */
  if(m.mis.length){
    var lastT = hist.length ? hist[hist.length-1].scores : crmTestScores(), firstT = hist.length ? hist[0].scores : null;
    h += '<section class="card"><h3>Tus creencias, una a una</h3><p class="sub">Para cada creencia: cuánto te la creías al empezar y ahora, la creencia nueva, su porcentaje en el test y lo que has hecho con ella.</p><div class="crm-ev-list">'+
      m.mis.map(function(c){ var v0 = crmViejaIni(c), v = crmViejaNow(c), n = crmNuevaNow(c), est = CRM.estados.find(function(e){ return e[0]===(c.estado||"activa"); });
        var ej = m.ejs.filter(function(z){ return z.cre===c.id; }).length, dr = (c.log||[]).filter(function(l){ return l.daily; }).length;
        var t1 = c.src && lastT ? lastT[c.src] : undefined, t0 = c.src && firstT ? firstT[c.src] : undefined;
        return '<button type="button" class="crm-ev" data-crm="sel:'+c.id+'"><div class="crm-ev-h"><b>'+esc(c.texto)+'</b><span class="fz-tag '+(est[0]==="transformada"?'is-fort':est[0]==="cuestionando"?'is-eme':'is-des')+'">'+esc(est[1])+'</span></div>'+
          '<div class="crm-ev-r"><span>Me la creo</span><div class="fz-bar"><i style="width:'+v+'%;background:'+crmPctCol(v, true)+'"></i>'+(crmHasLog(c) ? '<em style="left:'+v0+'%"></em>' : '')+'</div><b>'+(crmHasLog(c) ? v0+' → '+v+' %' : '—')+'</b></div>'+
          '<div class="crm-ev-r"><span>La nueva</span><div class="fz-bar"><i style="width:'+n+'%;background:#2f7d4f"></i></div><b>'+(c.nueva ? n+' %' : '—')+'</b></div>'+
          (c.nueva ? '<p class="sub crm-ev-n">Nueva: '+esc(c.nueva)+'</p>' : '<p class="sub crm-ev-n">Aún sin creencia nueva: escríbela en su ficha.</p>')+
          '<div class="fz-tags">'+(t1!==undefined ? '<span class="fz-tag is-conf">Test: '+(t0!==undefined && t0!==t1 ? p17P(t0)+' → ' : '')+p17P(t1)+' %</span>' : '')+'<span class="fz-tag is-conf">'+dr+' '+(dr===1?'registro':'registros')+'</span><span class="fz-tag is-conf">'+ej+' '+(ej===1?'ejercicio':'ejercicios')+'</span></div></button>';
      }).join('')+'</div></section>';
  }
  /* Test: primero frente al último */
  if(hist.length){
    var f = crmTestStats(hist[0].scores), l = crmTestStats(hist[hist.length-1].scores);
    h += '<section class="card"><h3>Tus afirmaciones según el test</h3><p class="sub">'+(hist.length>1 ? 'Tu primer test ('+esc(fzFDate(hist[0].date))+') frente al último ('+esc(fzFDate(hist[hist.length-1].date))+').' : 'Tu primer test. Repítelo más adelante para ver el cambio.')+'</p>'+
      '<div class="crm-kpis is-2"><div class="crm-kpi"><b>'+(hist.length>1 ? p17P(f.avg)+' → ' : '')+p17P(l.avg)+' %</b><span>identificación media</span></div><div class="crm-kpi"><b>'+(hist.length>1 ? f.lim+' → ' : '')+l.lim+'</b><span>afirmaciones por fortalecer (40 % o menos)</span></div></div>'+
      '<button type="button" class="fz-link" data-diario-module-tab="test">Ver el historial de tests '+iconSVG('chevronRight',13)+'</button></section>';
  }
  /* Cuestionario por fase */
  if(m.mis.length && (m.ejs.length || Object.keys(m.cq||{}).length)){
    h += '<section class="card"><h3>Cuestionario por fase</h3><p class="sub">Cuántas de tus creencias han pasado por cada fase del cuestionario.</p>'+crmCqFases().map(function(F){
      var done = m.mis.filter(function(c){ return crmCqFaseDone(c.id, F.id); }).length, pc = Math.round(done*100/m.mis.length);
      return '<div class="fz-bars vd-evo"><span>'+esc(F.n)+'</span><div class="fz-bar"><i style="width:'+pc+'%;background:#7A56C8"></i></div><b>'+done+' de '+m.mis.length+'</b></div>'; }).join('')+
      '<button type="button" class="btn fz-mt" data-diario-module-tab="ejercicios">Ir al cuestionario</button></section>';
  }

  return h;
}

/* ---- Render ---- */
function renderDiarioCreencias(){
  var view = crmView(), head = crmHeadHTML(view);
  function wireHead(){ crmLeaveRegistro(); wireSubnavDropdowns(); wireDiarioModuleTabs(renderDiarioCreencias); wireFzDropdown(); }
  function waitFor(ok, label){
    if(ok) return false;
    var el = state.subscribeStartedAt ? (Date.now()-state.subscribeStartedAt) : 0;
    $("#main").innerHTML = head + loadingOrStuckCard(label || "Creencias", el<=10000); wireHead();
    var rb = $('#retry-db-load'); if(rb) rb.addEventListener('click', function(){ initDb(); });
    if(el<=10000) setTimeout(function(){ if(state.activeTab==="diario" && state.diarioSubtab==="creencias") renderDiarioCreencias(); }, 1500);
    return true;
  }
  if(view==="comunidad"){
    $("#main").innerHTML = head + diarioModuleComunidadHTML("creencias");
    wireHead(); wireDiarioModuleComunidad("creencias","Creencias",renderDiarioCreencias);
    return;
  }
  if(view==="descripcion"){
    $("#main").innerHTML = head + '<div class="val-page fz-page crm-page is-descripcion">'+crmDescripcionHTML()+'</div>';
    wireHead(); wireCreenciasMod();
    return;
  }
  if(view==="actividades"){
    if(waitFor(state.icpMeditationCountsLoaded, "Actividades")) return;
    $("#main").innerHTML = head + creenciasActividadesHTML();
    wireHead(); wireCreenciasActividades(crmRerender);
    return;
  }
  if(view==="recursos"){
    if(waitFor(creenciasRecursosLoaded())) return;
    $("#main").innerHTML = head + '<div class="val-page"><section class="card"><p class="sub" style="margin:0;">Las transformaciones de creencias que ya tenías, tal como estaban.</p></section></div>' + creenciasRecursosContentHTML();
    wireHead(); wireCreenciasRecursos();
    return;
  }
  if(view==="sugerencias"){
    if(waitFor(state.icpBeliefsLoaded && state.icpBeliefsListLoaded)) return;
    $("#main").innerHTML = head + '<div class="val-page"><section class="card"><p class="sub" style="margin:0;">Repasa cada día las creencias del catálogo y marca las que hayas repasado. Cuenta para tu hábito diario de Creencias.</p></section></div>' + icpCreenciasActividadHTML();
    wireHead(); wireICPCreenciasActividad();
    return;
  }
  if(view==="actividad"){
    if(waitFor(state.icpMeditationCountsLoaded)) return;
    $("#main").innerHTML = head + icpCreenciasMeditacionHTML();
    wireHead(); wireICPCreenciasMeditacion();
    return;
  }
  if(waitFor(state.creenciasModLoaded)) return;
  if(view==="inicio"){
    $("#main").innerHTML = head + crmInicioHTML();
    wireHead(); wireDiarioInicioCarousels();
    return;
  }
  var body = view==="mis" ? crmMisHTML() : view==="test" ? crmTestHTML() : view==="ejercicios" ? crmEjerciciosHTML()
    : view==="programa" ? crmProgramaHTML() : view==="evaluacion" ? crmEvaluacionHTML() : view==="resultados" ? crmResultadosHTML() : crmHoyHTML();
  $("#main").innerHTML = head + '<div class="val-page fz-page crm-page is-'+view+'">'+body+'</div>';
  wireHead(); wireCreenciasMod();
}
/* Al salir de Registro se cierra la ficha o el formulario abierto, para que al volver
   aparezca la lista con «Escribir la mía» y se pueda añadir otra creencia. */
function crmLeaveRegistro(){
  document.querySelectorAll('#main [data-diario-module-tab]').forEach(function(b){
    b.addEventListener('click', function(){ if(b.getAttribute('data-diario-module-tab')!=="mis"){ state.crmSel = null; state.crmNew = null; state.crmHelp = null; } }, true);
  });
}
function crmRerender(focusSel){
  var y = window.scrollY;
  renderDiarioCreencias();
  tvScrollNow(y);
  if(focusSel){ var f = document.querySelector(focusSel); if(f) try{ f.focus({preventScroll:true}); }catch(x){} }
}
function crmGo(tab){ state.diarioModuleViewBySubtab = state.diarioModuleViewBySubtab || {}; state.diarioModuleViewBySubtab["diarioSubtab:creencias"] = tab; renderDiarioCreencias(); window.scrollTo(0, 0); }

/* ---- Acciones ---- */
function crmAct(a, b, c){
  var m = crmMem(), sel = '[data-crm="'+[a, b, c].filter(function(x){ return x!==undefined; }).join(':')+'"]';
  if(/^cq/.test(a)) return crmCqAct(a, b, c);
  switch(a){
    case "nueva": state.crmNew = {}; state.crmSel = null; if(crmView()!=="mis") return crmGo("mis"); crmRerender(); window.scrollTo(0, 0); return;
    case "nuevacancel": if(state.crmNew && state.crmNew.edit) state.crmSel = state.crmNew.edit; state.crmNew = null; break;
    case "edit": var ce0 = crmCre(b); if(!ce0) return; state.crmNew = {edit:b, texto:ce0.texto, cat:ce0.cat, imp:ce0.imp||3, nueva:ce0.nueva||""}; state.crmSel = null; crmRerender(); window.scrollTo(0, 0); return;
    case "fsave": crmPersist(); state.crmSel = null; state.crmHelp = null; tvToast("Creencia guardada. Ya está en Tareas diarias.", "ok"); crmRerender(); window.scrollTo(0, 0); return;
    case "tsave": var ts = crmMem(); ts.test = ts.test || {scores:{}}; ts.test.hist = Array.isArray(ts.test.hist) ? ts.test.hist : []; if(!Object.keys(ts.test.scores||{}).length) return;
      var td = fzToday(); ts.test.hist = ts.test.hist.filter(function(x){ return x.date!==td; }); ts.test.hist.push({date:td, scores:JSON.parse(JSON.stringify(ts.test.scores))});
      crmPersist(); tvToast("Test guardado. Lo tienes en tu historial y en Evaluación.", "ok"); crmRerender(); window.scrollTo(0, 0); return;
    case "treset": var tr = crmMem(); if(tr.test) tr.test.scores = {}; crmPersist(); crmRerender(); window.scrollTo(0, 0); return;
    case "tst": var tm = crmMem(); tm.test = tm.test || {scores:{}}; tm.test.scores = tm.test.scores || {}; if(tm.test.scores[b]===+c) delete tm.test.scores[b]; else tm.test.scores[b] = +c; tm.test.date = fzToday(); crmPersistSoon(); break;
    case "ncat": state.crmNew.cat = b; break;
    case "ncree": state.crmNew.cree0 = +b; break;
    case "nimp": state.crmNew.imp = +b; break;
    case "nsave":
      var n = state.crmNew; if(!n || String(n.texto||"").trim().length<4 || !n.cat || !n.imp) return;
      if(n.edit){ var ec = crmCre(n.edit); if(ec){ ec.texto = String(n.texto).trim(); ec.cat = n.cat; ec.imp = n.imp; ec.nueva = String(n.nueva||"").trim(); } state.crmNew = null; state.crmSel = n.edit; crmPersist(); tvToast("Cambios guardados", "ok"); crmRerender(); window.scrollTo(0, 0); return; }
      var cr = {id:crmUid(), texto:String(n.texto).trim(), cat:n.cat, src:null, cree0:null, imp:n.imp, nueva:String(n.nueva||"").trim(), nueva0:null, estado:"activa", resp:{}, log:[], created:nowISO()};
      m.mis.push(cr); state.crmNew = null; state.crmSel = cr.id; crmPersist(); tvToast("Creencia guardada", "ok"); crmRerender(); window.scrollTo(0, 0); return;
    case "add":
      var it = tvSugerenciaById(b); if(!it) return;
      var cr2 = {id:crmUid(), texto:it.texto, cat:it.cat, src:String(it.id), cree0:null, imp:3, nueva:"", nueva0:null, estado:"activa", resp:{}, log:[], created:nowISO()};
      m.mis.push(cr2); state.crmSel = cr2.id; crmPersist(); tvToast("Añadida al registro", "ok"); return crmGo("mis");
    case "sel": state.crmSel = b; state.crmNew = null; if(crmView()!=="mis") return crmGo("mis"); crmRerender(); window.scrollTo(0, 0); return;
    case "nhelp": state.crmHelp = state.crmHelp===b ? null : b; break;
    case "nusar":
      var cu = crmCre(b), sg = cu ? crmNuevaSugs(cu)[+c] : null; if(!cu || !sg) return;
      cu.nueva = sg; state.crmHelp = null; crmPersist(); tvToast("Creencia nueva rellenada. Puedes ajustarla.", "ok"); break;
    case "selback": state.crmSel = null; crmRerender(); window.scrollTo(0, 0); return;
    case "est": var cx = crmCre(b); if(cx){ cx.estado = c; crmPersistSoon(); } break;
    case "del": m.mis = m.mis.filter(function(x){ return x.id!==b; }); state.crmSel = null; crmPersist(); tvToast("Creencia eliminada", "ok"); crmRerender(); window.scrollTo(0, 0); return;
    case "cat": state.crmCatOpen = state.crmCatOpen===b ? null : b; break;
    case "cksel": state.crmCk = {id:b, v:null, n:null, ev:""}; break;
    case "ckedit": var ce = crmCre(state.crmCk.id), cd0 = ce && (ce.log||[]).find(function(l){ return l.date===fzToday() && l.daily; }); state.crmCk.edit = true; if(cd0){ state.crmCk.v = cd0.vieja; state.crmCk.n = (cd0.nueva===undefined ? null : cd0.nueva); state.crmCk.ev = cd0.ev||""; } break;
    case "ckv": state.crmCk.v = +b; break;
    case "ckn": state.crmCk.n = +b; break;
    case "cksave":
      var ck = state.crmCk, C = ck && crmCre(ck.id); if(!C || ck.v===null) return;
      var hoy = fzToday(), ahora = new Date().toTimeString().slice(0, 5), prev = (C.log||[]).find(function(l){ return l.date===hoy && l.daily; });
      var nuevoReg = {date:hoy, at:ahora, daily:true, vieja:ck.v, nueva:ck.n, ev:String(ck.ev||"").trim()};
      if(prev){ C.cambios = C.cambios || []; C.cambios.push({date:hoy, at:prev.at||"", de:{vieja:prev.vieja, nueva:prev.nueva, ev:prev.ev||""}, a:{vieja:nuevoReg.vieja, nueva:nuevoReg.nueva}}); }
      C.log = (C.log||[]).filter(function(l){ return !(l.date===hoy && l.daily); });
      C.log.push(nuevoReg);
      if(C.nueva && C.nueva0===null && ck.n!==null) C.nueva0 = ck.n;
      state.crmCk = {id:ck.id, v:null, n:null, ev:""}; crmPersist(); tvToast("Anotado", "ok");
      break;
    case "ej": case "ejc": var jq = CRM_CQ_IDX[CRM_CQ_DE[b]]; state.crmEj = null; state.crmEjCk = null; state.crmCqDone = null; state.crmCqF = null; state.crmCqJump = jq ? jq.i : null; if(c) state.crmCqCre = c; if(crmView()!=="ejercicios") return crmGo("ejercicios"); crmRerender(); window.scrollTo(0, 0); return;
    case "ejback": state.crmEj = null; state.crmEjCk = null; crmRerender(); window.scrollTo(0, 0); return;
    case "ejf": state.crmEjF = b; break;
    case "ejcre": var ec = state.crmEjCk; ec.cre = b; break;
    case "ejsave":
      var e = state.crmEjCk; if(!e) return;
      if(!e.cre || !crmCre(e.cre)){ tvToast("Elige la creencia que trabajas en este ejercicio", "err"); return; }
      if(!e.resp.some(function(r){ return String(r||"").trim(); })){ tvToast("Escribe al menos una respuesta", "err"); return; }
      m.ejs.push({id:crmUid(), ej:b, date:fzToday(), cre:e.cre||null, resp:e.resp.map(function(r){ return String(r||"").trim(); })});
      state.crmEjCk = null; crmPersist(); tvToast("Ejercicio guardado", "ok");
      break;
    case "pstart": m.prog = {start:fzToday(), days:{}}; crmPersist(); tvToast("Programa empezado: día 1 de 90", "ok"); return crmGo("hoy");
    case "preset": m.prog = {start:null, days:{}}; state.crmDia = null; state.crmDiaView = null; crmPersist(); tvToast("Programa reiniciado", "ok"); break;
    case "dia": state.crmDiaView = +b; state.crmDia = null; crmRerender(); window.scrollTo(0, 0); return;
    case "diaback": state.crmDiaView = null; state.crmDia = null; crmRerender(); window.scrollTo(0, 0); return;
    case "accion": state.crmDia.accion = !state.crmDia.accion; break;
    case "diaeval": state.crmDia.eval = +b; break;
    case "diasave":
      var dk = state.crmDia; if(!dk || !dk.eval) return;
      m.prog.days[b] = {done:true, resp:dk.resp.map(function(r){ return String(r||"").trim(); }), eval:dk.eval, accion:!!dk.accion, date:fzToday()};
      state.crmDia = null; state.crmDiaView = null; crmPersist(); tvToast("Día "+b+" completado", "ok");
      crmRerender(); window.scrollTo(0, 0); return;
    case "ev": state.crmEv = state.crmEv || {}; state.crmEv[b] = +c; break;
    case "evsave":
      var ev = state.crmEv || {};
      if(Object.keys(ev).length<CRM.evdims.length){ var er = document.getElementById('crm-ev-err'); if(er){ er.textContent = "Te falta responder alguna pregunta."; er.classList.add('is-on'); } return; }
      var hoy2 = fzToday(); m.evals = m.evals.filter(function(x){ return x.date!==hoy2; }); m.evals.push({date:hoy2, v:JSON.parse(JSON.stringify(ev))});
      state.crmEv = null; crmPersist(); tvToast("Evaluación guardada", "ok");
      return crmGo("resultados");
  }
  crmRerender(sel);
}
function wireCreenciasMod(){
  var root = document.querySelector('.crm-page'); if(!root) return;
  root.querySelectorAll('[data-crm]').forEach(function(btn){ btn.addEventListener('click', function(){
    var p = btn.getAttribute('data-crm').split(':');
    if(p[0]==="del"){ armDangerButton(btn, '¿Eliminar?', function(){ crmAct("del", p[1]); }); return; }
    if(p[0]==="preset"){ armDangerButton(btn, '¿Reiniciar?', function(){ crmAct("preset"); }); return; }
    if(p[0]==="treset"){ armDangerButton(btn, '¿Borrar las puntuaciones?', function(){ crmAct("treset"); }); return; }
    crmAct(p[0], p[1], p[2]);
  }); });
  var t = root.querySelector('#crm-n-texto'); if(t) t.addEventListener('input', function(){ state.crmNew.texto = t.value; var sb = root.querySelector('[data-crm="nsave:0"]'); var n = state.crmNew; if(sb) sb.disabled = !(String(n.texto||"").trim().length>=4 && n.cat && n.imp); });
  var nv = root.querySelector('#crm-n-nueva'); if(nv) nv.addEventListener('input', function(){ state.crmNew.nueva = nv.value; });
  var ev = root.querySelector('#crm-ck-ev'); if(ev) ev.addEventListener('input', function(){ if(state.crmCk) state.crmCk.ev = ev.value; });
  var q = root.querySelector('#crm-q');
  if(q) q.addEventListener('input', debounce(function(){ state.crmQ = q.value; crmRerender('#crm-q'); var f = document.getElementById('crm-q'); if(f){ var n = f.value.length; try{ f.setSelectionRange(n, n); }catch(x){} } }, 250));
  root.querySelectorAll('[data-crm-resp]').forEach(function(ta){ ta.addEventListener('input', function(){
    var p = ta.getAttribute('data-crm-resp').split(':'), C = crmCre(p[0]); if(!C) return; C.resp = C.resp || {}; C.resp[p[1]] = ta.value; crmPersistSoon();
  }); ta.addEventListener('change', function(){
    var p = ta.getAttribute('data-crm-resp').split(':');
    if(p[1]==="origen" && String(ta.value||"").trim().length>=3) crmOrigenAMapa(p[0]); else tvToast("Guardado", "ok");
  }); });
  root.querySelectorAll('[data-crm-nueva]').forEach(function(inp){ inp.addEventListener('input', function(){ var C = crmCre(inp.getAttribute('data-crm-nueva')); if(C){ C.nueva = inp.value; crmPersistSoon(); } }); inp.addEventListener('change', function(){ tvToast("Creencia nueva guardada", "ok"); }); });
  root.querySelectorAll('[data-crm-ej]').forEach(function(ta){ ta.addEventListener('input', function(){ if(state.crmEjCk) state.crmEjCk.resp[+ta.getAttribute('data-crm-ej')] = ta.value; }); });
  root.querySelectorAll('[data-crm-cq]').forEach(function(ta){ ta.addEventListener('input', function(){ var cid = crmCqCur(), d = cid && crmCqD(cid, true); if(d){ d.resp[ta.getAttribute('data-crm-cq')] = ta.value; d.upd = nowISO(); crmPersistSoon(); } }); });
  root.querySelectorAll('[data-crm-dia]').forEach(function(ta){ ta.addEventListener('input', function(){ if(state.crmDia) state.crmDia.resp[+ta.getAttribute('data-crm-dia')] = ta.value; }); });
}


/* ================= RENDER: PROPÓSITO ================= */
function purposeOverallPct(){
  var out = {};
  PURPOSE_CATS.forEach(function(c){
    var items = state.purpose.filter(function(p){return p.category===c.id;});
    if(!items.length){ out[c.id]=0; return; }
    var score = items.reduce(function(s,p){ return s + (p.status==="logrado"?1:(p.status==="trabajando"?0.5:0)); },0);
    out[c.id] = Math.round(score/items.length*100);
  });
  return out;
}
function purposeExperienceHelpHTML(){
  function example(titleTxt, general, viva){
    return '<div style="padding:10px 0;border-bottom:1px solid var(--border);">'+
      '<div style="font-weight:700;font-size:12.5px;margin-bottom:6px;">'+esc(titleTxt)+'</div>'+
      '<div class="belief-cell-label" style="color:var(--danger);">Demasiado general</div>'+
      '<p class="sub" style="margin:2px 0 8px;">'+esc(general)+'</p>'+
      '<div class="belief-cell-label" style="color:var(--accent);">Experiencia que quiero vivir</div>'+
      '<p class="sub" style="margin:2px 0 0;">'+esc(viva)+'</p>'+
    '</div>';
  }
  return '<div class="card" style="background:var(--surface-2);margin:10px 0;">'+
    '<p class="sub" style="margin:0 0 4px;">Evita escribir objetivos demasiado generales. Describe lo que realmente quieres vivir.</p>'+
    example("Ejemplo 1 · Hogar","Quiero comprar una casa.","Quiero vivir en una casa moderna, elegante y acogedora frente al mar, donde pueda disfrutar de amaneceres, tranquilidad, reuniones familiares y momentos inolvidables con las personas que amo.")+
    example("Ejemplo 2 · Familia","Quiero pasar tiempo con mi hija.","Quiero viajar con Noah, descubrir el mundo juntos, enseñarle cosas nuevas, jugar, reír y construir una relación en la que siempre seamos cómplices y grandes amigos.")+
    '<div style="padding-top:10px;">'+
      '<div style="font-weight:700;font-size:12.5px;margin-bottom:6px;">El ejercicio que te recomiendo hacer</div>'+
      '<div class="stack" style="gap:8px;">'+
        ['Dedica 90 segundos a escribir todo lo que deseas experimentar, sin juzgar tus respuestas.',
         'No limites tus sueños por tu situación económica actual.',
         'Escribe experiencias concretas, incluyendo con quién quieres vivirlas.',
         'Describe cómo quieres sentirte durante esas experiencias.',
         'Revisa tu lista y elimina aquello que realmente no deseas, sino que has aprendido a desear por influencia social.'
        ].map(function(step,i){
          return '<div class="row" style="gap:10px;align-items:flex-start;"><span class="status-chip trabajando" style="flex:none;">'+(i+1)+'</span><span class="sub" style="margin:0;">'+esc(step)+'</span></div>';
        }).join('')+
      '</div>'+
    '</div>'+
  '</div>';
}
function purposeGrowthHelpHTML(){
  function sectionTitle(t){ return '<div style="font-weight:700;font-size:12.5px;margin:14px 0 6px;">'+esc(t)+'</div>'; }
  var pairs = [
    ["Viajar por el mundo","Idiomas, independencia y apertura cultural"],
    ["Construir una empresa internacional","Liderazgo, estrategia y visión empresarial"],
    ["Tener una relación extraordinaria","Inteligencia emocional, empatía y comunicación"],
    ["Ser un padre excepcional","Paciencia, presencia y comprensión"],
    ["Vivir con libertad financiera","Inteligencia financiera y capacidad empresarial"],
    ["Vivir en paz conmigo mismo","Autoconocimiento, aceptación y gestión emocional"]
  ];
  var starters = ["Quiero desarrollar…","Quiero aprender…","Quiero convertirme en…","Quiero fortalecer…","Quiero superar…","Quiero expandir…"];
  return '<div class="card" style="background:var(--surface-2);margin:10px 0;">'+
    sectionTitle("La clave: conecta cada crecimiento con una experiencia")+
    '<p class="sub" style="margin:0 0 8px;">No debes crecer por crecer. Identifica qué necesitas desarrollar para convertirte en la persona capaz de vivir las experiencias que deseas.</p>'+
    '<div class="stack" style="gap:0;">' + pairs.map(function(pr){
      return '<div style="padding:8px 0;border-bottom:1px solid var(--border);">'+
        '<div class="belief-cell-label" style="color:var(--accent);">Experiencia que quiero vivir</div>'+
        '<p class="sub" style="margin:2px 0 6px;">'+esc(pr[0])+'</p>'+
        '<div class="belief-cell-label">Crecimiento que necesito</div>'+
        '<p class="sub" style="margin:2px 0 0;">'+esc(pr[1])+'</p>'+
      '</div>';
    }).join('') + '</div>'+

    sectionTitle("Cómo redactar tu lista de crecimiento")+
    '<p class="sub" style="margin:0 0 8px;">Haz que cada elemento empiece con una frase que exprese una transformación:</p>'+
    '<p class="sub" style="margin:0 0 10px;">'+starters.map(esc).join(' · ')+'</p>'+
    '<div class="belief-cell-label">Ejemplo · Mi visión de crecimiento</div>'+
    '<p class="sub" style="margin:4px 0 8px;">Quiero convertirme en una persona con una conciencia cada vez más elevada, emocionalmente inteligente, intelectualmente curiosa, físicamente fuerte, disciplinada, libre de creencias limitantes y capaz de construir relaciones extraordinarias.</p>'+
    '<p class="sub" style="margin:0;">Quiero desarrollar las capacidades necesarias para liderar grandes proyectos, comprender mejor al ser humano, vivir con libertad y afrontar desafíos que me permitan descubrir todo mi potencial.</p>'+

    sectionTitle("Cómo pensar esta sección en tu ICP")+
    '<p class="sub" style="margin:0 0 6px;">Tu crecimiento tiene dos ritmos distintos:</p>'+
    '<div class="stack" style="gap:8px;margin-bottom:4px;">'+
      '<div class="row" style="gap:10px;align-items:flex-start;"><span class="status-chip trabajando" style="flex:none;">∞</span><div><strong style="font-size:13px;">Crecimiento permanente</strong><div class="sub" style="margin:2px 0 0;">Cualidades que quieres cultivar durante toda tu vida.</div></div></div>'+
      '<div class="row" style="gap:10px;align-items:flex-start;"><span class="status-chip trabajando" style="flex:none;">90</span><div><strong style="font-size:13px;">Retos de crecimiento</strong><div class="sub" style="margin:2px 0 0;">Capacidades específicas que quieres desarrollar en los próximos 90 días.</div></div></div>'+
    '</div>'+

    sectionTitle("El ejercicio que te propone esta filosofía")+
    '<p style="font-family:var(--font-display);font-style:italic;font-size:13.5px;line-height:1.5;margin:0 0 8px;">“Si pudiera vivir todas las experiencias que deseo, ¿en qué tipo de persona tendría que convertirme para vivirlas plenamente?”</p>'+
    '<p class="sub" style="margin:0;">No pienses solamente en lo que necesitas aprender. Piensa también en tus miedos, tus creencias, tu carácter, tus capacidades y tu conciencia.</p>'+
  '</div>';
}
function purposeContributionHelpHTML(){
  function sectionTitle(t){ return '<div style="font-weight:700;font-size:12.5px;margin:14px 0 6px;">'+esc(t)+'</div>'; }
  function example(titleTxt, general, real){
    return '<div style="padding:10px 0;border-bottom:1px solid var(--border);">'+
      '<div style="font-weight:700;font-size:12.5px;margin-bottom:6px;">'+esc(titleTxt)+'</div>'+
      '<div class="belief-cell-label" style="color:var(--danger);">Demasiado general</div>'+
      '<p class="sub" style="margin:2px 0 8px;">'+esc(general)+'</p>'+
      '<div class="belief-cell-label" style="color:var(--accent);">Contribución que quiero realizar</div>'+
      '<p class="sub" style="margin:2px 0 0;">'+esc(real)+'</p>'+
    '</div>';
  }
  var pairs = [
    ["Dar dinero a alguien","Crear oportunidades para que pueda prosperar"],
    ["Enseñar algo","Desarrollar una metodología que otros puedan utilizar"],
    ["Crear empleo","Construir una organización que genere oportunidades sostenibles"],
    ["Ayudar a un emprendedor","Crear un ecosistema que impulse a cientos de emprendedores"],
    ["Inspirar a una persona","Crear un movimiento que inspire a miles"]
  ];
  return '<div class="card" style="background:var(--surface-2);margin:10px 0;">'+
    '<p class="sub" style="margin:0 0 8px;">No se trata únicamente de donar dinero, hacer voluntariado o ayudar a otras personas. Se trata de descubrir cómo quieres utilizar tus talentos, conocimientos, recursos, experiencias y capacidades para generar un impacto positivo en la vida de los demás.</p>'+
    '<p class="sub" style="margin:0;">La idea es que tu crecimiento no termine en ti mismo: que aquello en lo que te conviertes también beneficie al mundo.</p>'+

    sectionTitle("Diferencia entre contribuir y simplemente ayudar")+
    '<div class="stack" style="gap:0;">' + pairs.map(function(pr){
      return '<div style="padding:8px 0;border-bottom:1px solid var(--border);">'+
        '<div class="belief-cell-label">Ayuda puntual</div>'+
        '<p class="sub" style="margin:2px 0 6px;">'+esc(pr[0])+'</p>'+
        '<div class="belief-cell-label" style="color:var(--accent);">Contribución transformadora</div>'+
        '<p class="sub" style="margin:2px 0 0;">'+esc(pr[1])+'</p>'+
      '</div>';
    }).join('') + '</div>'+
    '<p class="sub" style="margin:10px 0 0;">La contribución no tiene que ser enorme para ser significativa. Lo importante es el valor real que generas para los demás.</p>'+

    sectionTitle("Cómo redactar cada contribución")+
    '<p class="sub" style="margin:0 0 4px;">No escribas únicamente lo que quieres hacer. Describe el impacto que quieres generar.</p>'+
    example("Ejemplo · Emprendimiento","Quiero ayudar a emprendedores.","Quiero ayudar a emprendedores a transformar sus ideas en empresas sostenibles, proporcionándoles conocimientos, herramientas y oportunidades para que puedan desarrollar todo su potencial y generar valor para la sociedad.")+
    example("Ejemplo · Humanidad","Quiero cambiar el mundo.","Quiero contribuir a construir una sociedad en la que más personas tengan acceso a oportunidades, educación y herramientas para desarrollar una vida digna y extraordinaria.")+
  '</div>';
}
/* "Mi propósito" es su propia mini-sección dentro de ICP: banner teal + franja de
   sub-navegación (Inicio/Experiencias/Crecimiento/Contribución/Consolidado) siempre
   visible, con el contenido de la sub-sección activa debajo — mismo patrón visual que
   el Home de la app, aplicado aquí a escala de módulo. */
var PURPOSE_SUBTABS = [
  {id:"inicio", label:"Inicio"},
  {id:"actividades", label:"Meditaciones"},
  {id:"descripcion", label:"Descripción"},
  {id:"lecciones", label:"Lecciones"},
  {id:"evaluacion", label:"Evaluación"},
  {id:"biblioteca", label:"Biblioteca"}
]; /* David (2026-11-22): mismo menú que ICP › Perdón; «Recursos» pasa a Evaluación */
// Fila "Inicio" de "Mi propósito" — mismo patrón carrusel (ícono + color) que lpInicioCardsData,
// con una tarjeta extra para "Comunidad" porque, a diferencia del icono junto al título, esta
// tarjeta sí queda visible dentro del carrusel de Inicio (mismo destino: data-purpose-sub="comunidad").
function purposeInicioCardsData(){
  return [
    {id:"descripcion", label:"Descripción", icon:"info", color:"#D3C5F1"},
    {id:"lecciones", label:"Lecciones", icon:"play", color:"#A98BE0"},
    {id:"recursos", label:"Recursos", icon:"bolt", color:"#8E6AD6"},
    {id:"comunidad", label:"Comunidad", icon:"users", color:"#2E6DA4"}
  ];
}
function purposeInicioContentHTML(){
  var cardsHTML = purposeInicioCardsData().map(function(c){
    return diarioInicioNavCardHTML(Object.assign({}, c, { navAttr:"data-purpose-sub" }));
  }).join('');
  return diarioInicioCarouselHTML(cardsHTML, "proposito");
}
var PURPOSE_RECURSOS = [
  {id:"experiencias", label:"Experiencias", icon:"globe", desc:"Qué experiencias quieres vivir."},
  {id:"crecimiento", label:"Crecimiento", icon:"activity", desc:"En quién necesitas convertirte."},
  {id:"ayudar_mundo", label:"Contribución", icon:"heart", desc:"Cómo quieres aportar al mundo."},
  {id:"consolidado", label:"Consolidado", icon:"book", desc:"Tu documento integral de vida."}
];
var PURPOSE_SUBCAT_CONFIG = {
  experiencias: {label:"Experiencias", cardHeading:"Tus experiencias", placeholder:"Describe la experiencia que quieres vivir…", subcats:PURPOSE_EXPERIENCE_SUBCATS, help:purposeExperienceHelpHTML},
  crecimiento: {label:"Crecimiento", cardHeading:"Tu crecimiento", placeholder:"Describe cómo quieres crecer…", subcats:PURPOSE_GROWTH_SUBCATS, help:purposeGrowthHelpHTML},
  ayudar_mundo: {label:"Contribución", cardHeading:"Tu contribución", placeholder:"Describe la contribución que quieres realizar…", subcats:PURPOSE_CONTRIBUTION_SUBCATS, help:purposeContributionHelpHTML}
};
function purposeCategoryContentHTML(categoryId){
  var cfg = PURPOSE_SUBCAT_CONFIG[categoryId];
  var items = state.purpose.filter(function(p){return p.category===categoryId;});
  var helpPanel = '<div id="purpose-help-'+categoryId+'" hidden>'+cfg.help()+'</div>';
  var addRow = '<div class="stack" style="margin-top:10px;gap:8px;">'+
      '<select data-purpose-subcat="'+categoryId+'"><option value="">Elige una categoría…</option>'+cfg.subcats.map(function(s){return '<option value="'+esc(s.label)+'">'+esc(s.label)+'</option>';}).join('')+'</select>'+
      '<div class="add-row"><input type="text" data-new-cat="'+categoryId+'" placeholder="'+esc(cfg.placeholder)+'" disabled><button class="btn" data-add-cat="'+categoryId+'" disabled>+</button></div>'+
    '</div>';
  return '<div class="card">'+
    '<div class="row between" style="align-items:center;"><h2 style="margin:0;">'+esc(cfg.cardHeading)+'</h2>'+
      '<button type="button" class="btn ghost" data-purpose-help-toggle="'+categoryId+'" style="font-size:11.5px;padding:5px 9px;">'+iconSVG('info',13)+'<span>¿Necesitas ayuda?</span></button>'+
    '</div>'+
    helpPanel+
    '<div class="stack" data-cat-list="'+categoryId+'" style="margin-top:12px;">' + (items.length ? items.map(function(p){
      return '<div class="list-item" style="flex-direction:column;align-items:stretch;gap:6px;">'+
        '<div class="row between"><span class="sensitive-text" style="font-size:13.5px;flex:1;">'+esc(p.title)+'</span><button class="btn ghost danger" data-p-del="'+p.id+'" style="flex:none;">'+iconSVG('close',13)+'</button></div>'+
        (p.subcategory? '<span style="font-size:11.5px;color:var(--muted);">'+esc(p.subcategory)+'</span>' : '')+
        '<button class="status-chip '+p.status+'" data-p-cycle="'+p.id+'" style="align-self:flex-start;">'+STATUS_LABEL[p.status]+'</button>'+
      '</div>';
    }).join("") : '<p class="sub" style="text-align:center;">Todavía no registras nada aquí.</p>') + '</div>'+
    addRow+
  '</div>';
}
/* purposeRefresh: wirePurposeCategoryContent/wireConsolidadoContent se usan desde ICP (ya no,
   ver purposeRecursosContentHTML) y desde Tareas diarias → Propósito (ver renderPropositoDiario)
   — vuelve a dibujar la pantalla correcta según dónde está el usuario, igual que
   capacidadesRefresh. */
function purposeRefresh(){ if(state.activeTab==="diario") renderPropositoDiario(); else renderProposito(); }
function wirePurposeCategoryContent(categoryId){
  $all('[data-p-del]').forEach(function(btn){
    btn.addEventListener('click', function(){
      armDangerButton(btn, "¿Eliminar? Toca de nuevo", function(){
        var id = btn.getAttribute('data-p-del');
        state.purpose = state.purpose.filter(function(p){return p.id!==id;});
        if(state.db) uColl("purpose").doc(id).delete().catch(function(e){console.error(e);});
        purposeRefresh();
      });
    });
  });
  $all('[data-p-cycle]').forEach(function(btn){
    btn.addEventListener('click', function(){
      var id = btn.getAttribute('data-p-cycle');
      var p = state.purpose.find(function(x){return x.id===id;});
      if(!p) return;
      var idx = STATUS_CYCLE.indexOf(p.status);
      p.status = STATUS_CYCLE[(idx+1)%STATUS_CYCLE.length];
      if(state.db) uColl("purpose").doc(id).update({status:p.status}).catch(function(e){console.error(e);});
      purposeRefresh();
    });
  });
  var addBtn = $('[data-add-cat="'+categoryId+'"]');
  var inp = $('[data-new-cat="'+categoryId+'"]');
  var subcatSel = $('[data-purpose-subcat="'+categoryId+'"]');
  function add(){
    var val = inp.value.trim(); if(!val) return;
    var subcat = subcatSel ? subcatSel.value : "";
    if(subcatSel && !subcat) return;
    var id = "pp_"+Date.now()+"_"+Math.floor(Math.random()*999);
    var item = {id:id, category:categoryId, subcategory:subcat, title:val, status:"sin_empezar"};
    state.purpose.push(item);
    if(state.db) uColl("purpose").doc(id).set({category:categoryId,subcategory:subcat,title:val,status:"sin_empezar"}).catch(function(e){console.error(e);});
    inp.value=""; purposeRefresh();
  }
  addBtn.addEventListener('click', add);
  inp.addEventListener('keydown', function(e){ if(e.key==="Enter") add(); });
  if(subcatSel){
    subcatSel.addEventListener('change', function(){
      var on = !!subcatSel.value;
      inp.disabled = !on; addBtn.disabled = !on;
      if(on) inp.focus();
    });
  }
  $all('[data-purpose-help-toggle]').forEach(function(btn){
    btn.addEventListener('click', function(){
      var panel = $('#purpose-help-'+btn.getAttribute('data-purpose-help-toggle'));
      panel.hidden = !panel.hidden;
    });
  });
}
function purposeChapterItemsHTML(items, emptyText){
  if(!items.length) return '<p class="sub" style="font-style:italic;">'+esc(emptyText)+'</p>';
  var groups = {}, order = [];
  items.forEach(function(p){
    var key = p.subcategory || "General";
    if(!groups[key]){ groups[key]=[]; order.push(key); }
    groups[key].push(p);
  });
  return order.map(function(key){
    return '<div style="margin-bottom:14px;">'+
      '<div class="belief-cell-label" style="margin-bottom:6px;">'+esc(key)+'</div>'+
      '<ul style="margin:0;padding-left:18px;">' + groups[key].map(function(p){
        return '<li style="font-size:13.5px;line-height:1.6;margin-bottom:4px;">'+esc(p.title)+'</li>';
      }).join('') + '</ul>'+
    '</div>';
  }).join('');
}
function purposeBeliefsChapterHTML(){
  var items = state.icpBeliefTransforms.filter(function(b){ return (b.text||"").trim() || (b.transformed||"").trim(); });
  if(!items.length) return '';
  return '<div style="margin-top:6px;">'+
    '<div class="belief-cell-label" style="margin-bottom:6px;">Creencias y su transformación</div>'+
    items.map(function(b){
      return '<div style="margin-bottom:10px;padding-bottom:10px;border-bottom:1px solid var(--border);">'+
        '<p class="sub" style="margin:0 0 4px;"><strong>Creencia actual:</strong> '+(b.text? esc(b.text) : '<em>Pendiente de completar</em>')+'</p>'+
        '<p class="sub" style="margin:0;"><strong>Transformación:</strong> '+(b.transformed? esc(b.transformed) : '<em>Pendiente de completar</em>')+'</p>'+
      '</div>';
    }).join('')+
  '</div>';
}
function purposeConsolidadoLoaded(){ return state.purposeLoaded && state.icpBeliefTransformsLoaded; }
function purposeConsolidadoContentHTML(){
  var expItems = state.purpose.filter(function(p){return p.category==="experiencias";});
  var growItems = state.purpose.filter(function(p){return p.category==="crecimiento";});
  var contItems = state.purpose.filter(function(p){return p.category==="ayudar_mundo";});
  var beliefsHTML = purposeBeliefsChapterHTML();

  var growthSection = '';
  if(growItems.length) growthSection += purposeChapterItemsHTML(growItems, "");
  if(beliefsHTML) growthSection += beliefsHTML;
  if(!growthSection) growthSection = '<p class="sub" style="font-style:italic;">Todavía no has definido tu crecimiento ni tus creencias. Pendiente de completar.</p>';

  var html = '<div class="card no-print"><p class="sub" style="margin:0 0 10px;">Este documento se actualiza automáticamente con lo que escribas en Experiencias, Crecimiento y Contribución.</p>'+
    '<button type="button" class="btn primary" id="consolidado-print-btn" style="width:100%;">'+iconSVG('download',14)+'<span>Imprimir / Guardar como PDF</span></button>'+
  '</div>';

  html += '<div class="card consolidado-doc" id="consolidado-print">'+
    '<div class="consolidado-doc-head">'+
      '<div class="belief-cell-label" style="margin-bottom:6px;">Mi visión integral de vida</div>'+
      '<h2 style="margin:0 0 10px;">Consolidado</h2>'+
      '<p class="sub" style="margin:0;">Experiencias: ¿qué quiero vivir? Crecimiento: ¿en quién necesito convertirme para vivirlo? Contribución: ¿cómo uso todo esto para aportar valor al mundo? Este documento conecta las tres respuestas en una sola visión.</p>'+
    '</div>'+

    '<div class="consolidado-chapter">'+
      '<div class="consolidado-chapter-num">Capítulo 1</div><h3>Experiencias — ¿Qué quiero vivir?</h3>'+
      purposeChapterItemsHTML(expItems, "Todavía no has definido tus experiencias. Pendiente de completar.")+
    '</div>'+

    '<div class="consolidado-chapter">'+
      '<div class="consolidado-chapter-num">Capítulo 2</div><h3>Crecimiento y creencias — ¿En quién necesito convertirme?</h3>'+
      growthSection+
    '</div>'+

    '<div class="consolidado-chapter">'+
      '<div class="consolidado-chapter-num">Capítulo 3</div><h3>Contribución — ¿Cómo quiero aportar al mundo?</h3>'+
      purposeChapterItemsHTML(contItems, "Todavía no has definido tu contribución. Pendiente de completar.")+
    '</div>'+
  '</div>';
  return html;
}
function wireConsolidadoContent(){
  var printBtn = $('#consolidado-print-btn');
  if(printBtn) printBtn.addEventListener('click', function(){ window.print(); });
}
