/* ==== 16 dic · ICP Valores y Emociones: ejercicios guiados ====
   Antes cada lección terminaba en un único cuadro «Tu ejercicio» para escribir libremente.
   Ahora cada ejercicio tiene sus propias casillas, de acuerdo con lo que pide:
   - listas desplegables con los 40 valores (agrupados por categoría) o las 30 emociones (por familia),
   - opciones cerradas donde tiene sentido (de dónde viene un valor, dónde notas una emoción, qué trampa del pensamiento…),
   - tres casillas por cada pregunta para guiarte,
   - Valores, lección 1: glosario con los 40 valores; lección 2: los cuatro polos explicados y 10 casos de tensión.
   Lo que se responde se guarda en la lección (progOf(id).ejForm) y, como texto legible, en el ejercicio de siempre
   (ejTxt), así que «Guardar y marcar como hecho», la evaluación y el resto del curso siguen funcionando igual.
   También: las barras de porcentaje ya no hacen saltar la página al soltarlas. */

var EJG_ON = {ivl:true, iem:true};
var EJG_DRAFT = {};            /* borrador por curso y lección: sobrevive a los repintados */
var EJG_SAVE_T = {};
var EJG_FOCUS = null;          /* {key, row, a, b, at}: para devolver el cursor tras un repintado */

/* ---------- Catálogos ---------- */
function ejgValores(){ return IVL_CATALOG.valores; }
function ejgValById(id){ var L = ejgValores().lista; for(var i=0; i<L.length; i++) if(L[i].id===id) return L[i]; return null; }
function ejgEmos(){ return IEM_CATALOG.emociones; }
var EJG_POLOS = [
  {id:"cambio",  n:"Apertura al cambio", par:"conserv", d:"Te mueven a explorar, pensar por ti, crear y vivir cosas nuevas.", ids:[4,18,19,20,21,22,37,38]},
  {id:"conserv", n:"Conservación", par:"cambio", d:"Buscan estabilidad, orden, protección y continuidad con lo de siempre.", ids:[5,28,29,30,31,32,33,34,35,36]},
  {id:"yo",      n:"Yo: logro y promoción personal", par:"otros", d:"Ponen el foco en tus logros, tu éxito, tu imagen y tu influencia.", ids:[23,24,25,26,27]},
  {id:"otros",   n:"Los demás: cuidado y bien común", par:"yo", d:"Miran por el bienestar de otras personas, de la sociedad y del mundo.", ids:[1,2,3,6,7,8,9,10,11,12,13,14,15,16,17,39,40]}
];
var EJG_ORIGEN = ["Mi madre","Mi padre","Mi abuela","Mi abuelo","Mis hermanos","Otro familiar","Mi infancia en casa","El colegio","Mis amigos","Mi pareja","Mi religión o espiritualidad","Mi cultura o mi país","Mi trabajo","Una experiencia difícil","Una experiencia buena","Un libro, una película o un referente","Lo elegí yo"];
var EJG_PERSONAS = ["Mi pareja","Mi madre","Mi padre","Un hijo o una hija","Un hermano o una hermana","Un amigo o una amiga","Un compañero de trabajo","Mi jefe o mi jefa","Otra persona"];
var EJG_CUERPO = ["Pecho","Estómago","Garganta","Mandíbula","Hombros y cuello","Cabeza","Cara (calor)","Manos","Espalda","Piernas","Todo el cuerpo"];
var EJG_SENS = ["Tensión","Calor","Frío","Nudo","Presión","Temblor","Vacío","Cosquilleo","Peso","Aceleración"];
var EJG_NECES = ["Respeto","Reconocimiento","Cariño","Seguridad","Libertad","Ser escuchado","Justicia","Calma","Descanso","Conexión","Apoyo","Autonomía","Sentido","Orden"];
var EJG_TRAMPAS = ["Generalizar (siempre, nunca)","Leer la mente","Adelantar lo peor","Ponerme etiquetas","Exigencias (debería)","Tomármelo como algo personal","Todo o nada","Ninguna"];
var EJG_GENERICAS = ["Estrés","Estoy mal","Agobio","Raro","Nervios","Bajón","Cansancio","Otra"];
var EJG_DIAS = ["Lunes","Martes","Miércoles","Jueves","Viernes","Sábado","Domingo"];
var EJG_N10 = ["1","2","3","4","5","6","7","8","9","10"];

/* ---------- Ejercicio de cada lección ----------
   Bloques: glos (glosario), polos (los cuatro polos), polepick (tus valores en cada polo),
   rows (tabla de casillas), pick (varios desplegables), text (una casilla), casos (10 casos de tensión),
   repaso (las 30 emociones), q3 (tres casillas por pregunta).
   Columnas: t = text | area | val | emo | sel (o = opciones) | n10 (1 a 10). */
var EJG_SCHEMA = {
  ivl: {
    1: [{t:"glos", open:true},
        {t:"rows", k:"lista", title:"Escribe lo que te importa", sub:"Hasta diez cosas, sin filtrar. Después marca qué es cada una y elige el valor que hay detrás.", n:10, show:5,
          cols:[{k:"que", lab:"Lo que me importa", t:"text", ph:"Ej.: tener una casa grande"},
                {k:"tipo", lab:"¿Qué es?", t:"sel", o:["Una meta","Una emoción","Un resultado","Ya es un valor"]},
                {k:"val", lab:"Valor que hay detrás", t:"val"}]},
        {t:"pick", k:"top", title:"Quédate con cinco", sub:"Los cinco valores que más te representan hoy.", n:5, kind:"val"},
        {t:"q3"}],
    2: [{t:"polos"},
        {t:"polepick", k:"polo", title:"Marca tus valores en cada polo", sub:"Elige hasta tres por polo. Cada lista solo muestra los valores de ese polo."},
        {t:"casos", k:"casos", n:10, show:3},
        {t:"q3"}],
    3: [{t:"glos"},
        {t:"rows", k:"arbol", title:"El árbol de tus valores", sub:"Raíces: tu familia y tu infancia. Tronco: tu cultura y tus grupos. Ramas: tus propias experiencias.", n:8, show:4,
          cols:[{k:"val", lab:"Valor", t:"val"},
                {k:"de", lab:"¿De quién o de dónde lo aprendiste?", t:"sel", o:EJG_ORIGEN},
                {k:"parte", lab:"Parte del árbol", t:"sel", o:["Raíces (familia e infancia)","Tronco (cultura y grupos)","Ramas (mis experiencias)"]},
                {k:"como", lab:"¿Cómo llegó a ti?", t:"sel", o:["Lo adopté tal cual","Lo elegí en oposición","Cambió tras una experiencia"]},
                {k:"dec", lab:"¿Qué harás con él?", t:"sel", o:["Lo conservo","Lo reviso"]}]},
        {t:"q3"}],
    4: [{t:"glos"},
        {t:"rows", k:"senal", title:"Tus tres señales", fixed:["Un momento de orgullo","Una persona que admiro","Algo que me indigna"],
          cols:[{k:"txt", lab:"Escríbelo", t:"text", ph:"Qué pasó o quién es, y por qué"}, {k:"val", lab:"Valor que hay detrás", t:"val"}]},
        {t:"q3"}],
    5: [{t:"glos"},
        {t:"rows", k:"jer", title:"Tu jerarquía", sub:"Puntúa de 1 a 10 cuánto quieres que guíe tu vida. Que no haya más de 7 con 9 o 10.", n:12, show:6,
          cols:[{k:"val", lab:"Valor", t:"val"}, {k:"imp", lab:"Importancia (1 a 10)", t:"n10"}]},
        {t:"pick", k:"foco", title:"Tus valores de foco", sub:"De 8 a 12 valores para evaluar en profundidad.", n:8, kind:"val"},
        {t:"q3"}],
    6: [{t:"rows", k:"por", title:"¿Por qué lo valoras?", sub:"Puntúa de 1 a 10 cada razón. El resultado es (convicción + me llena) − (me lo exigen + culpa). Si sale negativo, revísalo.", n:5, show:3, calc:"motivo",
          cols:[{k:"val", lab:"Valor", t:"val"}, {k:"exi", lab:"Me lo exigen", t:"n10"}, {k:"cul", lab:"Me sentiría culpable", t:"n10"}, {k:"con", lab:"Creo que es importante", t:"n10"}, {k:"lle", lab:"Me llena", t:"n10"}]},
        {t:"q3"}],
    7: [{t:"rows", k:"aud", title:"Tu auditoría de 30 días", n:6, show:3,
          cols:[{k:"val", lab:"Valor de foco", t:"val"}, {k:"ej", lab:"Un ejemplo real de estos 30 días", t:"text", ph:"Qué hiciste y cuándo"},
                {k:"coh", lab:"Coherencia", t:"sel", o:EJG_N10.concat(["Sin datos"])}, {k:"cons", lab:"Consistencia", t:"sel", o:EJG_N10.concat(["Sin datos"])}, {k:"pres", lab:"Bajo presión", t:"sel", o:EJG_N10.concat(["Sin datos"])}]},
        {t:"q3"}],
    8: [{t:"pick", k:"quien", title:"Tu persona de confianza", n:1, kind:"sel", o:EJG_PERSONAS},
        {t:"rows", k:"esp", title:"Tres valores observables", n:3,
          cols:[{k:"val", lab:"Valor", t:"val"}, {k:"yo", lab:"Lo que veo yo", t:"text"}, {k:"otro", lab:"Lo que ve esa persona", t:"text"},
                {k:"cmp", lab:"Resultado", t:"sel", o:["Coincidimos","Me ve mejor que yo","Me ve peor que yo"]}]},
        {t:"q3"}],
    9: [{t:"rows", k:"plan", title:"Tus planes si… entonces…", sub:"Específico, observable, de menos de 15 minutos y ligado al valor.", n:3,
          cols:[{k:"val", lab:"Valor", t:"val"}, {k:"si", lab:"Si… (situación que se repite)", t:"text", ph:"Ej.: son las 19:00 del lunes"},
                {k:"ent", lab:"Entonces… (conducta)", t:"text", ph:"Ej.: llamo a mi madre 10 minutos"},
                {k:"ok", lab:"¿Cumple las cuatro condiciones?", t:"sel", o:["Sí, las cuatro","Casi","Todavía no"]}]},
        {t:"q3"}],
    10:[{t:"pick", k:"valor", title:"El valor que más te cuesta bajo presión", n:1, kind:"val"},
        {t:"rows", k:"esc", title:"Tu escalera", sub:"Cinco situaciones donde mantenerlo cuesta, de menos a más.", fixed:["Peldaño 1","Peldaño 2","Peldaño 3","Peldaño 4","Peldaño 5"],
          cols:[{k:"sit", lab:"Situación", t:"text"}, {k:"cos", lab:"Coste", t:"sel", o:["Bajo","Medio","Alto"]}]},
        {t:"text", k:"paso", title:"Qué pasó al practicar el primer peldaño y cómo te sentiste", rows:3},
        {t:"q3"}],
    11:[{t:"text", k:"dil", title:"Tu dilema en dos frases", rows:2},
        {t:"pick", k:"juego", title:"Los valores en juego", n:2, kind:"val"},
        {t:"pick", k:"central", title:"¿Cuál es más central en este caso?", n:1, kind:"val"},
        {t:"text", k:"tercera", title:"Una opción que respete los dos", rows:2},
        {t:"text", k:"admiro", title:"¿Qué haría la persona que admiras?", rows:2},
        {t:"text", k:"cinco", title:"¿Cómo te verás dentro de cinco años?", rows:2},
        {t:"text", k:"dec", title:"Tu decisión", rows:2},
        {t:"text", k:"ren", title:"Las renuncias que asumes", rows:2},
        {t:"q3"}],
    12:[{t:"rows", k:"bru", title:"Tu brújula", sub:"De tres a cinco valores centrales.", n:5, show:3,
          cols:[{k:"val", lab:"Valor", t:"val"}, {k:"frase", lab:"Con tus palabras", t:"text"}, {k:"cond", lab:"Una conducta que lo muestra", t:"text"}, {k:"preg", lab:"Una pregunta para los momentos difíciles", t:"text"}]},
        {t:"text", k:"final", title:"Una frase final que los resuma", rows:2},
        {t:"pick", k:"donde", title:"Dónde la vas a guardar", n:1, kind:"sel", o:["Fondo de pantalla del móvil","La nevera","Mi agenda","El espejo","Mi escritorio","Otro sitio"]},
        {t:"q3"}]
  },
  iem: {
    1: [{t:"glos"},
        {t:"rows", k:"mol", title:"Tres emociones que te molesta sentir", n:3,
          cols:[{k:"emo", lab:"Emoción", t:"emo"}, {k:"sit", lab:"Una situación en que apareció", t:"text"}, {k:"avisa", lab:"¿De qué te avisaba o para qué te preparaba?", t:"text"}, {k:"ayudo", lab:"Una vez que te ayudó", t:"text"}]},
        {t:"q3"}],
    2: [{t:"repaso", k:"rep"},
        {t:"pick", k:"cuestan", title:"Las tres que más te cuestan", n:3, kind:"emo"},
        {t:"q3"}],
    3: [{t:"rows", k:"cuerpo", title:"Tu mapa del cuerpo", sub:"Tus tres emociones más frecuentes.", n:3,
          cols:[{k:"emo", lab:"Emoción", t:"emo"}, {k:"vez", lab:"La última vez", t:"text"}, {k:"donde", lab:"Dónde la notaste", t:"sel", o:EJG_CUERPO},
                {k:"como", lab:"Cómo era", t:"sel", o:EJG_SENS}, {k:"primera", lab:"La primera señal (cuando está en 3 o 4)", t:"text"}]},
        {t:"q3"}],
    4: [{t:"rows", k:"nom", title:"Más allá de «estoy mal»", n:6, show:3,
          cols:[{k:"gen", lab:"Palabra genérica", t:"sel", o:EJG_GENERICAS}, {k:"sit", lab:"Situación reciente", t:"text"}, {k:"emo", lab:"Emoción precisa", t:"emo"}, {k:"int", lab:"Intensidad (1 a 10)", t:"n10"}]},
        {t:"q3"}],
    5: [{t:"rows", k:"msg", title:"Mensaje y necesidad", n:3,
          cols:[{k:"emo", lab:"Emoción de foco", t:"emo"}, {k:"dice", lab:"Qué te dice a ti", t:"text"}, {k:"nec", lab:"Necesidad que hay detrás", t:"sel", o:EJG_NECES}, {k:"aten", lab:"Cómo atenderla", t:"text"}]},
        {t:"q3"}],
    6: [{t:"rows", k:"pens", title:"El pensamiento que la enciende", n:3,
          cols:[{k:"sit", lab:"Situación", t:"text"}, {k:"pen", lab:"Pensamiento", t:"text"}, {k:"emo", lab:"Emoción", t:"emo"}, {k:"int", lab:"Intensidad (1 a 10)", t:"n10"},
                {k:"tra", lab:"¿Cae en alguna trampa?", t:"sel", o:EJG_TRAMPAS}, {k:"ref", lab:"Reformúlalo", t:"text", ph:"Estoy teniendo el pensamiento de que…"}]},
        {t:"q3"}],
    7: [{t:"rows", k:"sitio", title:"Hacer sitio", n:2,
          cols:[{k:"emo", lab:"Emoción difícil", t:"emo"}, {k:"donde", lab:"Dónde la notas", t:"sel", o:EJG_CUERPO}, {k:"amable", lab:"Tu frase amable", t:"text", ph:"Puedo sentir esto"}]},
        {t:"q3"}],
    8: [{t:"rows", k:"est", title:"Tus estrategias, con honestidad", n:4, show:3,
          cols:[{k:"emo", lab:"Emoción de foco", t:"emo"}, {k:"estr", lab:"Estrategia que usas", t:"estr"}, {k:"fue", lab:"¿Cómo te fue?", t:"sel", o:["Me ayudó","A medias","Me salió cara"]}, {k:"ej", lab:"Un ejemplo real", t:"text"}]},
        {t:"q3"}],
    9: [{t:"rows", k:"herr", title:"Tu caja de herramientas", fixed:["Respiración 4-6 (1 minuto)","Movimiento (5 minutos)","Frase para pedir una pausa"],
          cols:[{k:"efe", lab:"¿Te calmó?", t:"sel", o:["Mucho","Algo","Nada","No la he probado"]}, {k:"nota", lab:"Nota", t:"text"}]},
        {t:"pick", k:"mejor", title:"La que mejor te funciona", n:1, kind:"sel", o:["Respiración 4-6","Movimiento","Pedir una pausa"]},
        {t:"text", k:"plan", title:"Tu plan: «Si noto…, entonces…»", rows:2, ph:"Si noto calor en la cara, entonces respiro 4-6 durante un minuto"},
        {t:"q3"}],
    10:[{t:"text", k:"sit", title:"La situación que te sigue molestando", rows:2},
        {t:"pick", k:"antes", title:"Intensidad ahora (1 a 10)", n:1, kind:"n10"},
        {t:"rows", k:"int", title:"Tres interpretaciones posibles", fixed:["Interpretación 1","Interpretación 2","Interpretación 3"], cols:[{k:"t", lab:"Escríbela", t:"text"}]},
        {t:"text", k:"anio", title:"Cómo lo verás dentro de un año (háblate por tu nombre)", rows:2},
        {t:"text", k:"dep", title:"Lo que depende de ti", rows:2},
        {t:"text", k:"paso", title:"Tu primer paso", rows:2},
        {t:"pick", k:"despues", title:"Intensidad al terminar (1 a 10)", n:1, kind:"n10"},
        {t:"q3"}],
    11:[{t:"pick", k:"quien", title:"¿A quién se lo quieres decir?", n:1, kind:"sel", o:EJG_PERSONAS},
        {t:"text", k:"cuando", title:"Cuando…", rows:2, ph:"Cuando llegas tarde sin avisar"},
        {t:"pick", k:"siento", title:"…me siento…", n:1, kind:"emo"},
        {t:"pick", k:"necesito", title:"…porque necesito…", n:1, kind:"sel", o:EJG_NECES},
        {t:"text", k:"podrias", title:"…¿podrías…?", rows:2, ph:"¿Podrías escribirme si vas a tardar?"},
        {t:"text", k:"momento", title:"El momento en que se lo dirás", rows:1},
        {t:"rows", k:"red", title:"Personas a las que puedes acudir", n:3, cols:[{k:"p", lab:"Persona", t:"sel", o:EJG_PERSONAS}, {k:"c", lab:"Cómo contactarla", t:"text"}]},
        {t:"text", k:"senales", title:"Tus señales para pedir ayuda profesional", rows:2},
        {t:"q3"}],
    12:[{t:"rows", k:"plan", title:"Tu plan emocional", n:4, show:3,
          cols:[{k:"emo", lab:"Emoción de foco", t:"emo"}, {k:"sen", lab:"Su señal", t:"text"}, {k:"msg", lab:"Su mensaje", t:"text"}, {k:"estr", lab:"Tu estrategia principal", t:"estr"}]},
        {t:"text", k:"red", title:"Tu red de apoyo", rows:2},
        {t:"text", k:"alarma", title:"Tus señales de alarma", rows:2},
        {t:"text", k:"frase", title:"Una frase para recordar cómo quieres relacionarte con tus emociones", rows:2},
        {t:"pick", k:"dia", title:"Tu día de revisión", n:1, kind:"sel", o:EJG_DIAS},
        {t:"q3"}]
  }
};

/* ---------- Desplegables ---------- */
function ejgOpt(v, lab, sel){ return '<option value="'+esc(v)+'"'+(String(sel)===String(v) && sel!=='' ? ' selected' : '')+'>'+esc(lab)+'</option>'; }
function ejgSelVal(sel, only){
  var V = ejgValores(), h = '<option value="">Elige un valor</option>';
  V.categorias.forEach(function(c){
    var L = V.lista.filter(function(x){ return x.cat===c.id && (!only || only.indexOf(x.id)>=0); });
    if(L.length) h += '<optgroup label="'+esc(c.n)+'">'+L.map(function(x){ return ejgOpt(x.n, x.n, sel); }).join('')+'</optgroup>';
  });
  return h;
}
function ejgSelEmo(sel){
  var E = ejgEmos(), h = '<option value="">Elige una emoción</option>';
  E.familias.forEach(function(f){
    var L = E.lista.filter(function(x){ return x.fam===f.id; });
    if(L.length) h += '<optgroup label="'+esc(f.n)+'">'+L.map(function(x){ return ejgOpt(x.n, x.n, sel); }).join('')+'</optgroup>';
  });
  return h;
}
function ejgSelEstr(sel){ return '<option value="">Elige una estrategia</option>'+ejgEmos().estrategias.map(function(x){ return ejgOpt(x.n, x.n, sel); }).join(''); }
function ejgSelList(o, sel, ph){ return '<option value="">'+esc(ph || 'Elige una opción')+'</option>'+o.map(function(x){ return ejgOpt(x, x, sel); }).join(''); }

function ejgField(col, key, val){
  var a = ' data-ejg="'+esc(key)+'" aria-label="'+esc(col.lab || '')+'"';
  if(col.t==="val") return '<select class="ejg-in"'+a+'>'+ejgSelVal(val, col.only)+'</select>';
  if(col.t==="emo") return '<select class="ejg-in"'+a+'>'+ejgSelEmo(val)+'</select>';
  if(col.t==="estr") return '<select class="ejg-in"'+a+'>'+ejgSelEstr(val)+'</select>';
  if(col.t==="sel") return '<select class="ejg-in"'+a+'>'+ejgSelList(col.o, val)+'</select>';
  if(col.t==="n10") return '<select class="ejg-in ejg-n"'+a+'>'+ejgSelList(EJG_N10, val, '—')+'</select>';
  if(col.t==="area") return '<textarea class="ejg-in" rows="'+(col.rows||2)+'"'+a+(col.ph ? ' placeholder="'+esc(col.ph)+'"' : '')+'>'+esc(val||'')+'</textarea>';
  return '<input type="text" class="ejg-in"'+a+(col.ph ? ' placeholder="'+esc(col.ph)+'"' : '')+' value="'+esc(val||'')+'">';
}

/* ---------- Bloques ---------- */
function ejgHead(b){ return (b.title ? '<h4 class="ejg-t">'+esc(b.title)+'</h4>' : '')+(b.sub ? '<p class="ejg-sub">'+esc(b.sub)+'</p>' : ''); }
function ejgRowsShown(b, D){ if(b.fixed) return b.fixed.length; var n = +D['_n.'+b.k] || b.show || b.n; return Math.max(1, Math.min(b.n, n)); }
function ejgRowsHTML(b, D){
  var n = ejgRowsShown(b, D), h = '<div class="ejg-blk">'+ejgHead(b)+'<ol class="ejg-rows'+(b.cols.length>2 ? ' is-wide' : '')+'">';
  for(var i=0; i<n; i++){
    h += '<li class="ejg-row"><span class="ejg-row-n">'+(b.fixed ? esc(b.fixed[i]) : (i+1))+'</span><div class="ejg-cols">'+
      b.cols.map(function(c){ var key = b.k+'.'+i+'.'+c.k; return '<label class="ejg-c ejg-c-'+c.t+'"><span>'+esc(c.lab)+'</span>'+ejgField(c, key, D[key])+'</label>'; }).join('')+
      (b.calc==="motivo" ? '<output class="ejg-calc" data-ejg-calc="'+b.k+'.'+i+'">'+ejgMotivo(D, b.k, i)+'</output>' : '')+
    '</div></li>';
  }
  h += '</ol>';
  if(!b.fixed && n < b.n) h += '<button type="button" class="ejg-more" data-ejg-more="'+b.k+'">'+iconSVG('plus',14)+'<span>Añadir otra fila</span></button>';
  return h+'</div>';
}
function ejgMotivo(D, k, i){
  var g = function(x){ var v = D[k+'.'+i+'.'+x]; return v ? +v : null; };
  var a = g('con'), b = g('lle'), c = g('exi'), d = g('cul');
  if([a, b, c, d].some(function(x){ return x===null; })) return 'Resultado: —';
  var r = (a+b)-(c+d);
  return 'Resultado: <b class="'+(r<0 ? 'is-neg' : 'is-pos')+'">'+(r>0 ? '+' : '')+r+'</b>'+(r<0 ? ' · revísalo' : '');
}
function ejgPickHTML(b, D){
  var h = '<div class="ejg-blk">'+ejgHead(b)+'<div class="ejg-pick">';
  for(var i=0; i<b.n; i++){
    var key = b.k+'.'+i, col = {t:b.kind, o:b.o, lab:b.title+(b.n>1 ? ' '+(i+1) : '')};
    h += ejgField(col, key, D[key]);
  }
  return h+'</div></div>';
}
function ejgTextHTML(b, D){ return '<div class="ejg-blk">'+ejgHead(b)+ejgField({t:"area", rows:b.rows||2, ph:b.ph, lab:b.title}, b.k, D[b.k])+'</div>'; }
function ejgQ3HTML(X, D){
  if(!X.preg || !X.preg.length) return '';
  return '<div class="ejg-blk"><h4 class="ejg-t">Preguntas para guiarte</h4><p class="ejg-sub">Hasta tres respuestas cortas por pregunta. Puedes dejar en blanco las que no te sirvan.</p>'+
    X.preg.map(function(q, i){
      return '<div class="ejg-q"><b>'+esc(q)+'</b><div class="ejg-q3">'+[0,1,2].map(function(j){ var key = 'q.'+i+'.'+j;
        return '<input type="text" class="ejg-in" data-ejg="'+key+'" aria-label="'+esc(q)+' · respuesta '+(j+1)+'" placeholder="'+(j+1)+'." value="'+esc(D[key]||'')+'">'; }).join('')+'</div></div>';
    }).join('')+'</div>';
}
function ejgGlosHTML(pre, b){
  if(pre==="iem"){
    var E = ejgEmos();
    return '<details class="ejg-glos"'+(b.open ? ' open' : '')+'><summary>'+iconSVG('book',15)+'<span><b>Glosario de emociones</b><small>Las '+E.lista.length+' emociones del curso, con lo que significa cada una</small></span>'+iconSVG('chevronDown',15)+'</summary><div class="ejg-glos-b">'+
      E.familias.map(function(f){ var L = E.lista.filter(function(x){ return x.fam===f.id; }); if(!L.length) return '';
        return '<details class="ejg-glos-cat"><summary><i style="background:'+f.col+'"></i>'+esc(f.n)+' <small>'+L.length+'</small></summary><dl>'+
          L.map(function(x){ return '<dt>'+esc(x.n)+'</dt><dd>'+esc(x.def)+(x.dice ? ' <span>'+esc(x.dice)+'</span>' : '')+'</dd>'; }).join('')+'</dl></details>'; }).join('')+'</div></details>';
  }
  var V = ejgValores();
  return '<details class="ejg-glos"'+(b.open ? ' open' : '')+'><summary>'+iconSVG('book',15)+'<span><b>Glosario de valores</b><small>Los '+V.lista.length+' valores del curso, con lo que significa cada uno</small></span>'+iconSVG('chevronDown',15)+'</summary><div class="ejg-glos-b">'+
    V.categorias.map(function(c){ var L = V.lista.filter(function(x){ return x.cat===c.id; });
      return '<details class="ejg-glos-cat"><summary><i style="background:'+c.col+'"></i>'+esc(c.n)+' <small>'+L.length+'</small></summary><dl>'+
        L.map(function(x){ return '<dt>'+esc(x.n)+'</dt><dd>'+esc(x.def.charAt(0).toUpperCase()+x.def.slice(1))+'</dd>'; }).join('')+'</dl></details>'; }).join('')+'</div></details>';
}
function ejgPolosHTML(){
  return '<div class="ejg-blk"><h4 class="ejg-t">Los cuatro polos</h4><p class="ejg-sub">Los valores se ordenan en un círculo. Los polos opuestos tiran en direcciones contrarias: por eso a veces dos valores que te importan chocan. Despliega cada polo para ver sus valores.</p>'+
    '<div class="ejg-polos">'+EJG_POLOS.map(function(p){
      var par = EJG_POLOS.filter(function(x){ return x.id===p.par; })[0];
      return '<details class="ejg-polo ejg-polo-'+p.id+'"><summary><b>'+esc(p.n)+'</b><small>'+esc(p.d)+'</small><em>Choca con: '+esc(par.n)+'</em></summary><ul>'+
        p.ids.map(function(id){ var v = ejgValById(id); return v ? '<li><b>'+esc(v.n)+'</b> '+esc(v.def.split('.')[0])+'.</li>' : ''; }).join('')+'</ul></details>';
    }).join('')+'</div></div>';
}
function ejgPolePickHTML(b, D){
  return '<div class="ejg-blk">'+ejgHead(b)+'<div class="ejg-polepick">'+EJG_POLOS.map(function(p){
    return '<div class="ejg-pp ejg-polo-'+p.id+'"><b>'+esc(p.n)+'</b>'+[0,1,2].map(function(i){ var key = b.k+'.'+p.id+'.'+i;
      return '<select class="ejg-in" data-ejg="'+key+'" aria-label="'+esc(p.n)+' · valor '+(i+1)+'">'+ejgSelVal(D[key], p.ids)+'</select>'; }).join('')+'</div>';
  }).join('')+'</div></div>';
}
function ejgCasosHTML(b, D){
  var n = +D['_n.'+b.k] || b.show, pares = (ejgValores().tensiones || []).map(function(t){ var a = ejgValById(t[0]), c = ejgValById(t[1]); return a && c ? [a.n, c.n] : null; }).filter(Boolean);
  var h = '<div class="ejg-blk"><h4 class="ejg-t">Diez casos de tensión</h4><p class="ejg-sub">Elige dos valores que te importen y choquen, cuenta una situación reciente y marca cuál ganó. Para empezar más rápido, toca una pareja frecuente:</p>'+
    '<div class="ejg-chips">'+pares.map(function(p){ return '<button type="button" class="ejg-chip" data-ejg-pair="'+esc(p[0])+'|'+esc(p[1])+'">'+esc(p[0])+' <i>vs</i> '+esc(p[1])+'</button>'; }).join('')+'</div><ol class="ejg-rows is-wide">';
  for(var i=0; i<Math.min(b.n, n); i++){
    var k = b.k+'.'+i, A = D[k+'.a'] || 'el primero', B = D[k+'.b'] || 'el segundo';
    h += '<li class="ejg-row"><span class="ejg-row-n">Caso '+(i+1)+'</span><div class="ejg-cols">'+
      '<label class="ejg-c ejg-c-val"><span>Valor 1</span><select class="ejg-in" data-ejg="'+k+'.a">'+ejgSelVal(D[k+'.a'])+'</select></label>'+
      '<label class="ejg-c ejg-c-val"><span>Valor 2</span><select class="ejg-in" data-ejg="'+k+'.b">'+ejgSelVal(D[k+'.b'])+'</select></label>'+
      '<label class="ejg-c ejg-c-text"><span>Situación en que chocaron</span><input type="text" class="ejg-in" data-ejg="'+k+'.sit" value="'+esc(D[k+'.sit']||'')+'" placeholder="Ej.: quería viajar pero me daba miedo perder el trabajo"></label>'+
      '<label class="ejg-c ejg-c-sel"><span>¿Cuál ganó?</span><select class="ejg-in" data-ejg="'+k+'.gana">'+ejgSelList(["Ganó "+A, "Ganó "+B, "Encontré un equilibrio"], D[k+'.gana'])+'</select></label>'+
    '</div></li>';
  }
  h += '</ol>';
  if(n < b.n) h += '<button type="button" class="ejg-more" data-ejg-more="'+b.k+'">'+iconSVG('plus',14)+'<span>Añadir otro caso</span></button>';
  return h+'</div>';
}
function ejgRepasoHTML(b, D){
  var E = ejgEmos(), R = E.repaso.map(function(r){ return r.n; });
  return '<div class="ejg-blk"><h4 class="ejg-t">Tu primer repaso</h4><p class="ejg-sub">Responde rápido para cada emoción. Si dudas, abre el glosario.</p>'+ejgGlosHTML('iem', {})+
    E.familias.map(function(f){ var L = E.lista.filter(function(x){ return x.fam===f.id; }); if(!L.length) return '';
      return '<div class="ejg-rep"><b class="ejg-rep-f"><i style="background:'+f.col+'"></i>'+esc(f.n)+'</b>'+L.map(function(x){ var key = b.k+'.'+x.id;
        return '<label class="ejg-rep-i"><span>'+esc(x.n)+'</span><select class="ejg-in" data-ejg="'+key+'" aria-label="'+esc(x.n)+'">'+ejgSelList(R, D[key], 'Sin responder')+'</select></label>'; }).join('')+'</div>';
    }).join('')+'</div>';
}

function ejgFormHTML(pre, lid, X, D){
  var S = (EJG_SCHEMA[pre] || {})[lid];
  if(!S) S = [{t:"q3"}];
  return '<div class="ejg" data-ejg-pre="'+pre+'" data-ejg-lid="'+lid+'"><div class="ejg-top"><b>Completa el ejercicio</b><span>Se guarda solo mientras respondes</span></div>'+
    S.map(function(b){
      if(b.t==="glos") return ejgGlosHTML(pre, b);
      if(b.t==="polos") return ejgPolosHTML();
      if(b.t==="polepick") return ejgPolePickHTML(b, D);
      if(b.t==="rows") return ejgRowsHTML(b, D);
      if(b.t==="pick") return ejgPickHTML(b, D);
      if(b.t==="text") return ejgTextHTML(b, D);
      if(b.t==="casos") return ejgCasosHTML(b, D);
      if(b.t==="repaso") return ejgRepasoHTML(b, D);
      if(b.t==="q3") return ejgQ3HTML(X, D);
      return '';
    }).join('')+'</div>';
}

/* ---------- Texto legible para ejTxt ---------- */
function ejgToText(pre, lid, X, D){
  var S = (EJG_SCHEMA[pre] || {})[lid] || [{t:"q3"}], out = [];
  S.forEach(function(b){
    if(b.t==="rows"){
      var lines = [];
      for(var i=0; i<(b.fixed ? b.fixed.length : b.n); i++){
        var parts = b.cols.map(function(c){ var v = D[b.k+'.'+i+'.'+c.k]; return v ? c.lab+': '+v : ''; }).filter(Boolean);
        if(parts.length) lines.push('- '+(b.fixed ? b.fixed[i]+' · ' : '')+parts.join(' · '));
      }
      if(lines.length) out.push(b.title+'\n'+lines.join('\n'));
    } else if(b.t==="pick"){
      var vs = []; for(var j=0; j<b.n; j++) if(D[b.k+'.'+j]) vs.push(D[b.k+'.'+j]);
      if(vs.length) out.push(b.title+': '+vs.join(', '));
    } else if(b.t==="text"){
      if(D[b.k]) out.push(b.title+'\n'+D[b.k]);
    } else if(b.t==="polepick"){
      var pl = EJG_POLOS.map(function(p){ var a = [0,1,2].map(function(i){ return D[b.k+'.'+p.id+'.'+i]; }).filter(Boolean); return a.length ? '- '+p.n+': '+a.join(', ') : ''; }).filter(Boolean);
      if(pl.length) out.push(b.title+'\n'+pl.join('\n'));
    } else if(b.t==="casos"){
      var cs = [];
      for(var k=0; k<b.n; k++){ var p = b.k+'.'+k; if(D[p+'.a'] || D[p+'.b'] || D[p+'.sit']) cs.push('- '+[D[p+'.a'], D[p+'.b']].filter(Boolean).join(' vs ')+(D[p+'.sit'] ? ': '+D[p+'.sit'] : '')+(D[p+'.gana'] ? ' · '+D[p+'.gana'] : '')); }
      if(cs.length) out.push('Casos de tensión\n'+cs.join('\n'));
    } else if(b.t==="repaso"){
      var rp = ejgEmos().lista.map(function(x){ var v = D[b.k+'.'+x.id]; return v ? x.n+': '+v : ''; }).filter(Boolean);
      if(rp.length) out.push('Mi primer repaso\n'+rp.join('\n'));
    } else if(b.t==="q3"){
      (X.preg || []).forEach(function(q, i){ var a = [0,1,2].map(function(j){ return D['q.'+i+'.'+j]; }).filter(Boolean); if(a.length) out.push(q+'\n'+a.map(function(x){ return '- '+x; }).join('\n')); });
    }
  });
  return out.join('\n\n');
}

/* ---------- Guardar ---------- */
function ejgCollect(box){
  var pre = box.getAttribute('data-ejg-pre'), lid = +box.getAttribute('data-ejg-lid'), id = pre+'-'+lid;
  var D = EJG_DRAFT[id] || (EJG_DRAFT[id] = {});
  box.querySelectorAll('[data-ejg]').forEach(function(el){ var v = String(el.value || '').trim(); if(v) D[el.getAttribute('data-ejg')] = el.value; else delete D[el.getAttribute('data-ejg')]; });
  return {pre:pre, lid:lid, id:id, D:D};
}
function ejgSync(box, noStore){
  var c = ejgCollect(box), X = ejgEx(c.pre, c.lid), ta = document.getElementById('ejt-'+c.lid);
  if(ta && X){ var txt = ejgToText(c.pre, c.lid, X, c.D); ta.value = txt; ta.dispatchEvent(new Event('input', {bubbles:true})); }
  box.querySelectorAll('[data-ejg-calc]').forEach(function(o){ var p = o.getAttribute('data-ejg-calc').split('.'); o.innerHTML = ejgMotivo(c.D, p[0], +p[1]); });
  if(noStore) return;
  clearTimeout(EJG_SAVE_T[c.id]);
  EJG_SAVE_T[c.id] = setTimeout(function(){ ejgStore(c.pre, c.lid, c.D); }, 500);
}
function ejgStore(pre, lid, D){
  window.__ejgSave = JSON.parse(JSON.stringify(D));
  try{ p21Run(pre, 'progOf('+lid+').ejForm = window.__ejgSave; save();'); }catch(e){ console.error('ejg guardar', e); }
}
function ejgLoad(pre, lid){
  var id = pre+'-'+lid; if(EJG_DRAFT[id]) return EJG_DRAFT[id];
  window.__ejgLoad = null;
  try{ p21Run(pre, 'window.__ejgLoad = (mem.prog['+lid+'] || {}).ejForm || null;'); }catch(e){}
  return (EJG_DRAFT[id] = Object.assign({}, window.__ejgLoad || {}));
}
function ejgEx(pre, lid){ var C = P21_CAT[pre]; var L = C && C.lecciones && C.lecciones[lid-1]; return L ? L.ejercicio : null; }

/* ---------- Montaje dentro de la lección ---------- */
function ejgMount(){
  var pre = typeof p21Pre==="function" ? p21Pre() : null; if(!pre || !EJG_ON[pre]) return;
  var view = document.getElementById(pre+'-view'); if(!view) return;
  var ta = view.querySelector('textarea[id^="ejt-"]'); if(!ta || ta.getAttribute('data-ejg')) return;
  var lid = +ta.id.slice(4), X = ejgEx(pre, lid); if(!X) return;
  ta.setAttribute('data-ejg', '1'); ta.classList.add('p21-off'); ta.hidden = true;
  var lab = ta.previousElementSibling; if(lab && lab.classList.contains('ask') && /tu ejercicio/i.test(lab.textContent)) lab.hidden = true;
  var D = ejgLoad(pre, lid);
  /* Si había un texto libre de antes y aún no hay casillas, se conserva para no perderlo */
  var prevTxt = (ta.value || '').trim(), hasForm = Object.keys(D).some(function(k){ return k.charAt(0)!=='_'; });
  var holder = document.createElement('div');
  holder.innerHTML = ejgFormHTML(pre, lid, X, D)+(prevTxt && !hasForm ? '<details class="ejg-old"><summary>Lo que escribiste antes</summary><p>'+esc(prevTxt).replace(/\n/g, '<br>')+'</p></details>' : '');
  while(holder.firstChild) ta.parentNode.insertBefore(holder.firstChild, ta);
  if(hasForm){ var box = view.querySelector('.ejg'); if(box) ejgSync(box, true); }
  /* Devolver el cursor si se repintó mientras escribías */
  if(EJG_FOCUS && Date.now() - EJG_FOCUS.at < 4000){
    var el = view.querySelector('[data-ejg="'+EJG_FOCUS.key.replace(/"/g, '')+'"]');
    if(el){ el.focus({preventScroll:true}); try{ if(el.setSelectionRange && EJG_FOCUS.a!=null) el.setSelectionRange(EJG_FOCUS.a, EJG_FOCUS.b); }catch(e){} }
  }
}

document.addEventListener('input', function(e){
  var el = e.target; if(!el || !el.closest) return;
  var box = el.closest('.ejg'); if(!box || !el.hasAttribute('data-ejg')) return;
  EJG_FOCUS = {key:el.getAttribute('data-ejg'), a:el.selectionStart, b:el.selectionEnd, at:Date.now()};
  ejgSync(box);
});
document.addEventListener('change', function(e){
  var el = e.target; if(!el || !el.closest) return;
  var box = el.closest('.ejg'); if(!box || !el.hasAttribute('data-ejg')) return;
  ejgSync(box);
  /* En los casos de tensión, la opción «Ganó…» lleva el nombre de los valores elegidos */
  var m = /^(casos\.\d+)\.(a|b)$/.exec(el.getAttribute('data-ejg'));
  if(m){ var s = box.querySelector('[data-ejg="'+m[1]+'.gana"]'); if(s){ var D = ejgCollect(box).D, A = D[m[1]+'.a'] || 'el primero', B = D[m[1]+'.b'] || 'el segundo', cur = s.selectedIndex;
    s.innerHTML = ejgSelList(["Ganó "+A, "Ganó "+B, "Encontré un equilibrio"], ''); s.selectedIndex = cur; ejgSync(box); } }
});
document.addEventListener('focusin', function(e){
  var el = e.target; if(el && el.hasAttribute && el.hasAttribute('data-ejg')) EJG_FOCUS = {key:el.getAttribute('data-ejg'), a:el.selectionStart, b:el.selectionEnd, at:Date.now()};
});
document.addEventListener('click', function(e){
  var t = e.target && e.target.closest ? e.target : null; if(!t) return;
  var more = t.closest('[data-ejg-more]'), pair = t.closest('[data-ejg-pair]');
  if(!more && !pair) return;
  var box = t.closest('.ejg'); if(!box) return;
  var c = ejgCollect(box), k;
  if(more){
    k = more.getAttribute('data-ejg-more');
    var b = ((EJG_SCHEMA[c.pre] || {})[c.lid] || []).filter(function(x){ return x.k===k; })[0]; if(!b) return;
    c.D['_n.'+k] = Math.min(b.n, (+c.D['_n.'+k] || b.show || b.n) + 1);
  } else {
    var p = pair.getAttribute('data-ejg-pair').split('|'), bb = ((EJG_SCHEMA[c.pre] || {})[c.lid] || []).filter(function(x){ return x.t==="casos"; })[0]; if(!bb) return;
    var shown = +c.D['_n.'+bb.k] || bb.show, i = 0;
    while(i < bb.n && (c.D[bb.k+'.'+i+'.a'] || c.D[bb.k+'.'+i+'.b'])) i++;
    if(i >= bb.n){ tvToast('Ya tienes los diez casos'); return; }
    c.D[bb.k+'.'+i+'.a'] = p[0]; c.D[bb.k+'.'+i+'.b'] = p[1];
    if(i >= shown) c.D['_n.'+bb.k] = i+1;
  }
  /* Repintar solo el formulario, sin tocar el resto de la lección */
  var y = window.pageYOffset, X = ejgEx(c.pre, c.lid), h = document.createElement('div');
  h.innerHTML = ejgFormHTML(c.pre, c.lid, X, c.D); box.replaceWith(h.firstChild);
  tvScrollNow(y);
  var nb = document.querySelector('.ejg[data-ejg-pre="'+c.pre+'"]'); if(nb) ejgSync(nb);
  if(pair && nb){ var s = nb.querySelector('[data-ejg="'+bb.k+'.'+i+'.sit"]'); if(s) s.focus({preventScroll:true}); }
});

/* ---------- Barras de porcentaje: que no salten al soltarlas ----------
   Al soltar, la lección se vuelve a pintar entera; guardamos dónde estaba la barra en la pantalla
   y, tras el repintado, colocamos la página para que siga exactamente en el mismo sitio. */
var EJG_ANCHOR = null;
document.addEventListener('change', function(e){
  var r = e.target; if(!r || r.type!=="range" || !r.closest) return;
  var w = r.closest('.p21-pct'); if(!w) return;
  var all = [].slice.call(document.querySelectorAll('#main .p21-pct'));
  EJG_ANCHOR = {i:all.indexOf(w), top:w.getBoundingClientRect().top, at:Date.now()};
}, true);
function ejgRestoreAnchor(){
  if(!EJG_ANCHOR || Date.now() - EJG_ANCHOR.at > 1500) return;
  var all = document.querySelectorAll('#main .p21-pct'), w = all[EJG_ANCHOR.i]; if(!w) return;
  var d = w.getBoundingClientRect().top - EJG_ANCHOR.top;
  if(Math.abs(d) > 1) tvScrollNow(window.pageYOffset + d);
  EJG_ANCHOR = null;
}

/* ---------- Recorrido ---------- */
(function(){
  if(!window.MutationObserver) return;
  var raf = 0, busy = false;
  function scan(){ if(busy) return; busy = true; try{ ejgMount(); ejgRestoreAnchor(); }catch(e){ console.error('ejg', e); } busy = false; }
  function start(){
    new MutationObserver(function(){ if(busy) return; cancelAnimationFrame(raf); raf = requestAnimationFrame(scan); }).observe(document.body, {childList:true, subtree:true});
    scan();
  }
  if(document.body) start(); else document.addEventListener('DOMContentLoaded', start);
})();
