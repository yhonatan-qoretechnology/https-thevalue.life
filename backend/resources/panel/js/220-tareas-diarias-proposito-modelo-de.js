/* =====================================================================
   Tareas diarias → Propósito: modelo de propósito (v1.0, paquete «the-value-proposito»)
   12 áreas de vida en 4 grupos, 9 motivos (5 fines y 4 medios) y 3 pilares (experiencias,
   crecimiento, contribución). Registro: experiencias en cadena obligatoria Experiencia → Crecimiento
   → Contribución, con acciones, capacidades (ids del módulo Fortalezas) e historial de cambios.
   Nota de un registro diario = 50 % cuánto le acercó + 50 % cómo se sintió (−0,5 si fue por un medio).
   Datos (privados): config/propositoMod = {logs:[{date,areas:[{id,t,m,a,e}],intent:{t,v}}], hist:null,
   intents:{area:texto}, proposito:"", mapa:[{id,area,estado,creado,e,c,a,acc:[{id,t,ok}],caps:[],log:[...]}], updatedAt}.
   Los id son los del catálogo: no cambiarlos (los datos guardados dependen de ellos).
   ===================================================================== */
var PP_TABS = [{id:"inicio", label:"Inicio"}, {id:"descripcion", label:"Descripción"}, {id:"actividades", label:"Meditaciones"}, {id:"registro", label:"Registro"}, {id:"hoy", label:"Tareas diarias"}, {id:"areas", label:"Mis áreas"}, {id:"resultados", label:"Resultados"}];
var PP_ANALISIS = ["areas", "resultados"];
var PP_FAMS = {"rel": {"n": "Relaciones", "col": "#b5652a"}, "ser": {"n": "Tu ser", "col": "#6a5a9e"}, "hac": {"n": "Lo que haces", "col": "#4a6a9c"}, "viv": {"n": "Cómo vives", "col": "#4f7f8f"}};
var PP_AREAS = [{"id": "pareja", "f": "rel", "n": "Relación de pareja", "desc": "Cómo vives el amor y la pareja, tengas pareja o no.", "exp": "¿Qué momentos quieres vivir en el amor?", "crec": "¿Qué clase de pareja quieres ser?", "apor": "¿Qué quieres dar a la persona que quieres?", "brule": "«A mi edad ya debería estar casado» o «el amor se acaba con los años».", "paso": "Dedica 20 minutos sin móvil a alguien que quieres, o escribe cómo te gustaría vivir el amor."}, {"id": "amistades", "f": "rel", "n": "Amistades", "desc": "Las personas que eliges y que te eligen.", "exp": "¿Qué quieres vivir con tus amigos?", "crec": "¿Qué clase de amigo quieres ser?", "apor": "¿Cómo quieres estar para ellos?", "brule": "«Los amigos de verdad son los de toda la vida» o «no tengo tiempo para amigos».", "paso": "Escribe hoy a un amigo con el que hace tiempo que no hablas."}, {"id": "familia", "f": "rel", "n": "Vida familiar", "desc": "Tu familia, sea como sea: hijos, padres, hermanos o la familia que tú eliges.", "exp": "¿Qué momentos quieres vivir con tu familia?", "crec": "¿Qué clase de padre, madre, hijo o hermano quieres ser?", "apor": "¿Qué quieres dejarles?", "brule": "«Una familia de verdad es la tradicional» o «primero el trabajo y luego la familia».", "paso": "Planea un momento de calidad con alguien de tu familia esta semana, aunque sean 15 minutos."}, {"id": "comunidad", "f": "rel", "n": "Vida comunitaria", "desc": "Tu barrio, tu ciudad, las causas que te importan y el mundo.", "exp": "¿De qué grupos o causas quieres formar parte?", "crec": "¿Qué quieres aprender de los demás?", "apor": "¿Qué huella quieres dejar en tu comunidad o en el mundo?", "brule": "«Yo solo no puedo cambiar nada» o «eso es cosa de otros».", "paso": "Haz un pequeño gesto por alguien que no conoces, o busca una causa que te mueva."}, {"id": "salud", "f": "ser", "n": "Salud y forma física", "desc": "Tu cuerpo, tu energía, tu descanso y cómo te cuidas.", "exp": "¿Qué quieres poder hacer con tu cuerpo?", "crec": "¿Cómo quieres sentirte cada día dentro de 5, 10 o 20 años?", "apor": "¿A quién quieres poder cuidar o acompañar gracias a tu salud?", "brule": "«Con la edad es normal estar cansado» o «hacer ejercicio es sufrir».", "paso": "Camina 15 minutos hoy o acuéstate media hora antes."}, {"id": "intelectual", "f": "ser", "n": "Vida intelectual", "desc": "Lo que aprendes, lees y piensas por el gusto de entender.", "exp": "¿Qué te gustaría entender o descubrir?", "crec": "¿Qué libros, ideas o temas te harían crecer?", "apor": "¿Qué conocimiento quieres compartir?", "brule": "«Aprender es cosa del colegio» o «yo no soy de leer».", "paso": "Lee o escucha 10 minutos sobre algo que te dé curiosidad."}, {"id": "espiritual", "f": "ser", "n": "Vida espiritual", "desc": "Tu paz interior, tu sentido y tu conexión con algo más grande, sea cual sea tu forma de vivirlo.", "exp": "¿Qué te hace sentir en paz o conectado?", "crec": "¿Qué prácticas te ayudan a estar presente?", "apor": "¿Cómo quieres que tu calma ayude a otros?", "brule": "«Espiritualidad es religión» o «no tengo tiempo para parar».", "paso": "Dedica 5 minutos a meditar, rezar, agradecer o simplemente respirar en silencio."}, {"id": "carrera", "f": "hac", "n": "Carrera y trabajo", "desc": "Tu trabajo, tu negocio y cómo te ganas la vida.", "exp": "¿Qué quieres vivir en tu trabajo?", "crec": "¿En qué quieres llegar a ser muy bueno?", "apor": "¿Qué quieres mejorar o crear con tu trabajo?", "brule": "«El trabajo no tiene que gustarte» o «hay que sufrir para tener éxito».", "paso": "Dedica 30 minutos a la parte de tu trabajo que más sentido tiene para ti."}, {"id": "habilidades", "f": "hac", "n": "Habilidades", "desc": "Lo que quieres aprender a hacer: idiomas, deporte, oficios, instrumentos.", "exp": "¿Qué te gustaría saber hacer?", "crec": "¿Qué habilidad te haría sentir más libre?", "apor": "¿Qué quieres poder enseñar a otros?", "brule": "«Ya soy mayor para aprender eso» o «no tengo talento».", "paso": "Practica 15 minutos una habilidad que quieras tener."}, {"id": "creativa", "f": "hac", "n": "Vida creativa", "desc": "Crear cosas: escribir, pintar, cocinar, diseñar, construir, emprender.", "exp": "¿Qué te gustaría crear?", "crec": "¿Cómo quieres expresarte?", "apor": "¿Qué quieres que tu creación aporte a otros?", "brule": "«Yo no soy creativo» o «crear es una pérdida de tiempo».", "paso": "Crea algo pequeño hoy, sin juzgar el resultado."}, {"id": "aventuras", "f": "viv", "n": "Aventuras", "desc": "Viajes, experiencias nuevas y lo que te hace sentir vivo.", "exp": "¿Qué lugares quieres conocer y qué quieres vivir?", "crec": "¿Qué aventura te sacaría de tu zona cómoda?", "apor": "¿Con quién quieres compartir tus aventuras?", "brule": "«Viajar es para cuando me jubile» o «eso no es para gente como yo».", "paso": "Haz algo que nunca hayas hecho, aunque sea pequeño: una ruta nueva, un plato nuevo."}, {"id": "entorno", "f": "viv", "n": "Entorno y hogar", "desc": "Dónde vives, tu casa, tu espacio de trabajo y lo que te rodea.", "exp": "¿En qué tipo de lugar quieres vivir?", "crec": "¿Qué entorno te ayudaría a ser tu mejor versión?", "apor": "¿Cómo quieres que se sientan los demás en tu casa?", "brule": "«Ya me arreglaré la casa cuando tenga tiempo» o «hay que vivir donde nací».", "paso": "Ordena o mejora un rincón de tu casa durante 10 minutos."}];
var PP_MOT = [{"id": "vivir", "tipo": "fin", "pilar": "exp", "n": "Por vivirlo y disfrutarlo", "def": "Lo hice por la experiencia en sí: me hacía sentir vivo."}, {"id": "crecer", "tipo": "fin", "pilar": "crec", "n": "Para crecer o aprender", "def": "Lo hice para ser mejor persona, aprender o superarme."}, {"id": "aportar", "tipo": "fin", "pilar": "apor", "n": "Para aportar a otros", "def": "Lo hice para ayudar, cuidar o dejar algo a alguien."}, {"id": "valores", "tipo": "fin", "pilar": "crec", "n": "Porque va con mis valores", "def": "Lo hice porque es coherente con quien quiero ser."}, {"id": "pasion", "tipo": "fin", "pilar": "exp", "n": "Porque me apasiona", "def": "Lo haría aunque nadie me pagara ni me viera."}, {"id": "obligacion", "tipo": "medio", "pilar": null, "n": "Porque tocaba", "def": "Lo hice porque era mi obligación, sin conectarlo con nada más."}, {"id": "dinero", "tipo": "medio", "pilar": null, "n": "Por dinero o estatus", "def": "Lo hice por el dinero, un título o la imagen. Es un medio, no un fin."}, {"id": "aprobacion", "tipo": "medio", "pilar": null, "n": "Para quedar bien", "def": "Lo hice para que otros me aprobaran o no me juzgaran."}, {"id": "costumbre", "tipo": "medio", "pilar": null, "n": "Por costumbre o inercia", "def": "Lo hice porque siempre se ha hecho así (una regla que no elegí)."}];
var PP_PILARES = {"exp": "Experiencias", "crec": "Crecimiento", "apor": "Contribución"};
var PP_CAPDOMS = {"sab": {"n": "Sabiduría", "col": "#2f6f62"}, "cor": {"n": "Coraje", "col": "#b5652a"}, "hum": {"n": "Humanidad", "col": "#9c4a6a"}, "jus": {"n": "Justicia y liderazgo", "col": "#4a6a9c"}, "tem": {"n": "Templanza y autogestión", "col": "#6a5a9e"}, "emo": {"n": "Equilibrio emocional", "col": "#a8842c"}, "tra": {"n": "Trascendencia", "col": "#4f7f8f"}};
var PP_CAPAS = [{"id": "curiosidad", "d": "sab", "n": "Curiosidad", "def": "Interés activo por explorar y descubrir, preguntando por el placer de entender."}, {"id": "creatividad", "d": "sab", "n": "Creatividad", "def": "Generar ideas o formas de hacer originales que además funcionan."}, {"id": "critico", "d": "sab", "n": "Pensamiento crítico", "def": "Examinar las cosas desde todos los ángulos, pesar la evidencia y cambiar de opinión si hace falta."}, {"id": "aprender", "d": "sab", "n": "Amor por aprender", "def": "Dominar de forma sistemática nuevas habilidades y conocimientos."}, {"id": "perspectiva", "d": "sab", "n": "Perspectiva", "def": "Ver el conjunto y aconsejar con sensatez."}, {"id": "resolver", "d": "sab", "n": "Resolución de problemas", "def": "Encontrar la causa de un problema y una salida que funcione."}, {"id": "valentia", "d": "cor", "n": "Valentía", "def": "Actuar según lo que crees correcto aunque haya miedo, riesgo u oposición."}, {"id": "perseverancia", "d": "cor", "n": "Perseverancia", "def": "Terminar lo que se empieza y mantener el esfuerzo pese a los obstáculos."}, {"id": "autenticidad", "d": "cor", "n": "Autenticidad y honestidad", "def": "Decir la verdad, mostrarse como uno es y actuar en coherencia con lo que piensa."}, {"id": "vitalidad", "d": "cor", "n": "Vitalidad", "def": "Vivir con energía y entusiasmo, haciendo las cosas con ganas."}, {"id": "iniciativa", "d": "cor", "n": "Iniciativa", "def": "Detectar lo que hace falta y dar el primer paso."}, {"id": "asertividad", "d": "cor", "n": "Asertividad", "def": "Expresar lo que piensas, necesitas y no aceptas, respetando al otro."}, {"id": "vinculo", "d": "hum", "n": "Vínculo afectivo", "def": "Valorar las relaciones cercanas y dar y recibir afecto."}, {"id": "amabilidad", "d": "hum", "n": "Amabilidad", "def": "Hacer favores y buenas obras por otros sin esperar nada."}, {"id": "empatia", "d": "hum", "n": "Empatía", "def": "Percibir y comprender lo que siente otra persona desde su punto de vista."}, {"id": "escucha", "d": "hum", "n": "Escucha activa", "def": "Atender por completo lo que el otro dice, sin interrumpir ni preparar la respuesta."}, {"id": "social", "d": "hum", "n": "Inteligencia social", "def": "Entender a las personas y moverse con acierto en situaciones sociales."}, {"id": "equidad", "d": "jus", "n": "Equidad", "def": "Tratar a todos con justicia, sin que los sentimientos personales sesguen las decisiones."}, {"id": "equipo", "d": "jus", "n": "Trabajo en equipo", "def": "Ser un buen miembro de un grupo: leal, comprometido y cumplidor de tu parte."}, {"id": "liderazgo", "d": "jus", "n": "Liderazgo", "def": "Orientar a un grupo hacia una meta y ayudar a que cada uno dé lo mejor."}, {"id": "comunicacion", "d": "jus", "n": "Comunicación", "def": "Transmitir ideas de forma clara, adaptada y convincente."}, {"id": "mediacion", "d": "jus", "n": "Mediación y negociación", "def": "Encontrar acuerdos que funcionen para todas las partes."}, {"id": "desarrollar", "d": "jus", "n": "Desarrollar a otros", "def": "Ayudar a otros a aprender y crecer, reconociendo su potencial."}, {"id": "autocontrol", "d": "tem", "n": "Autocontrol", "def": "Regular lo que haces y sientes: resistir impulsos y cumplir lo que te propones."}, {"id": "prudencia", "d": "tem", "n": "Prudencia", "def": "Elegir con cuidado, valorar las consecuencias y no correr riesgos innecesarios."}, {"id": "humildad", "d": "tem", "n": "Humildad", "def": "Ver tus logros y límites con realismo, sin necesidad de destacar."}, {"id": "perdon", "d": "tem", "n": "Perdón", "def": "Soltar el resentimiento y dar otra oportunidad, sin negar el daño."}, {"id": "foco", "d": "tem", "n": "Foco y concentración", "def": "Mantener la atención en lo importante e ignorar las distracciones."}, {"id": "organizacion", "d": "tem", "n": "Organización y planificación", "def": "Ordenar tareas, tiempos y recursos para llegar a una meta."}, {"id": "flexibilidad", "d": "tem", "n": "Flexibilidad y adaptación", "def": "Cambiar de enfoque o de plan cuando la situación lo pide."}, {"id": "autoconciencia", "d": "emo", "n": "Autoconciencia emocional", "def": "Reconocer tus emociones en el momento y entender qué las provoca."}, {"id": "regulacion", "d": "emo", "n": "Regulación emocional", "def": "Gestionar tus emociones para que no te dominen, sin reprimirlas."}, {"id": "esperanza", "d": "emo", "n": "Esperanza y optimismo", "def": "Esperar lo mejor y trabajar para conseguirlo."}, {"id": "confianza", "d": "emo", "n": "Confianza en uno mismo", "def": "Creer en tu capacidad para afrontar retos y lograr lo que te propones."}, {"id": "humor", "d": "emo", "n": "Humor", "def": "Disfrutar de la risa y aliviar situaciones con ligereza."}, {"id": "proposito", "d": "tra", "n": "Sentido y propósito", "def": "Tener claro para qué haces lo que haces y orientar tu vida hacia ello."}, {"id": "gratitud", "d": "tra", "n": "Gratitud", "def": "Darte cuenta de lo bueno que recibes y agradecerlo."}, {"id": "belleza", "d": "tra", "n": "Apreciación de la belleza", "def": "Notar y valorar la belleza y la excelencia en la naturaleza, el arte o las personas."}, {"id": "conexion", "d": "tra", "n": "Conexión con algo mayor", "def": "Sentir que formas parte de algo mayor que tú: la humanidad, la naturaleza o lo espiritual."}, {"id": "ecuanimidad", "d": "tra", "n": "Ecuanimidad", "def": "Aceptar con serenidad lo que no puedes cambiar y mantener la estabilidad interior."}];
var PP_FAM_ORDER = Object.keys(PP_FAMS);
var PP_AR = {}; PP_AREAS.forEach(function(a){ PP_AR[a.id] = a; });
var PP_CP = {}; PP_CAPAS.forEach(function(c){ PP_CP[c.id] = c; });
var PP_MO = {}; PP_MOT.forEach(function(m){ PP_MO[m.id] = m; });
var PP_A_LBL = ["Nada","Poco","Algo","Bastante","Mucho"];
var PP_E_LBL = ["Vacío","Apagado","Normal","Con energía","Pleno"];
var PP_I_LBL = ["Sí","En parte","No"];
var PP_SCAN = [{v:0},{v:1,g:2.5},{v:2,g:4},{v:3,g:7.5},{v:4,g:9}];
var PP_PCOL = {exp:"#b5652a", crec:"#6a5a9e", apor:"#2f6f62"};
var PP_P = {K:2, PRIOR:5.5, HALF:30, PEN_MEDIO:.5};
var PP_CLS = {bien:["Vives con propósito","is-fort"], camino:["En construcción","is-eme"], cuesta:["Desconectada","is-des"], none:["Sin datos","is-none"]};
var PP_MSTEP = [
  {k:"e", n:"Experiencia", col:PP_PCOL.exp, q:"¿Qué experiencia quiero vivir?", d:"Describe aquello que deseas experimentar o alcanzar en tu vida.", hint:"Ej.: viajar con mis hijos a ver la aurora boreal", next:"Guardar y definir mi crecimiento"},
  {k:"c", n:"Crecimiento", col:PP_PCOL.crec, q:"¿Qué debo aprender, desarrollar, mejorar o transformar en mí para poder vivir esta experiencia?", d:"Define las habilidades y los cambios personales que necesitas trabajar para hacerla realidad. Después, añade acciones concretas.", hint:"Ej.: ser más ordenado con el dinero, aprender inglés básico y perder el miedo a volar", next:"Guardar y definir mi contribución"},
  {k:"a", n:"Contribución", col:PP_PCOL.apor, q:"¿Cómo contribuirá al mundo vivir esta experiencia y convertirme en esa persona?", d:"Reflexiona sobre cómo esta experiencia y tu evolución personal pueden aportar valor a otras personas y al mundo.", hint:"Ej.: mis hijos aprenderán que los sueños se planifican y se cumplen", next:"Guardar mi experiencia completa"}
];
var PP_EST_LBL = ["Sueño","En camino","Logrado"];
var PP_CAMPO = {e:"Experiencia", c:"Crecimiento", a:"Contribución", area:"Área", estado:"Estado", accion:"Acción", caps:"Capacidades"};
var PP_TIPO = {creado:{e:"definida",c:"definido",a:"definida"}, editado:{e:"editada",c:"editado",a:"editada"}, cambiado:{area:"cambiada",estado:"cambiado"}};

/* ---- Datos ---- */
function ppMigrarMapa(m){
  if(Array.isArray(m)) return m;
  if(!m) return [];
  return (m.exp||[]).map(function(i){ var f = (i.date||fzToday())+"T12:00:00.000Z"; return {id:i.id, e:i.t, c:"", a:"", acc:[], caps:[], area:i.area||null, estado:i.estado||1, creado:f, log:[{f:f, campo:"e", tipo:"creado", antes:null, despues:i.t}]}; });
}
function ppMem(){
  var m = state.propositoMod = state.propositoMod || {};
  if(!Array.isArray(m.logs)) m.logs = [];
  if(!m.intents || typeof m.intents!=="object") m.intents = {};
  if(m.hist===undefined) m.hist = null;
  if(typeof m.proposito!=="string") m.proposito = "";
  m.mapa = ppMigrarMapa(m.mapa);
  m.mapa.forEach(function(x){ x.acc = x.acc||[]; x.caps = x.caps||[]; x.log = x.log||[]; });
  return m;
}
function ppHasData(){ var m = ppMem(); return m.logs.length>0 || m.mapa.length>0; }
function ppPersist(){
  var m = ppMem(); m.updatedAt = nowISO();
  state.propositoModLocalAt = Date.now();
  if(state.db) uDoc("config/propositoMod").set(JSON.parse(JSON.stringify(m))).catch(function(x){ console.error("propositoMod write failed", x); });
}
var ppPersistSoon = (function(){ var d = debounce(ppPersist, 450); return function(){ state.propositoModLocalAt = Date.now(); d(); }; })();
function ppUi(){ return state.ppUi = state.ppUi || {ed:null, histOpen:{}, accOpen:{}, capOpen:{}, delPend:null, recien:null, colEd:null}; }
function ppCkNew(){ return {sel:[], d:{}, q:"", all:false, intent:"", editing:false}; }
function ppCk(){ return state.ppCk = state.ppCk || ppCkNew(); }
function ppNowISO(){ return new Date().toISOString(); }
function ppFdt(iso){ var d = new Date(iso); return pad(d.getDate())+"/"+pad(d.getMonth()+1)+"/"+d.getFullYear()+" "+pad(d.getHours())+":"+pad(d.getMinutes()); }
function ppCorto(t){ t = String(t||""); return t.length>90 ? t.slice(0, 87)+"…" : t; }
function ppUltimo(x){ return (x.log && x.log.length) ? x.log[x.log.length-1].f : x.creado; }
function ppLogCh(x, campo, tipo, antes, despues){ x.log.push({f:ppNowISO(), campo:campo, tipo:tipo, antes:antes==null?null:antes, despues:despues==null?null:despues}); }
function ppPasoListo(x, i){ return i===0 || (i===1 && x && !!x.e) || (i===2 && x && !!x.e && !!x.c); }
function ppFind(id){ return ppMem().mapa.find(function(y){ return y.id===id; }); }

/* ---- Motor (mismo cálculo que logica/motor.js) ---- */
function ppNota(it){ var m = PP_MO[it.m]; return Math.min(10, Math.max(1, .5*fzTo10(it.a) + .5*fzTo10(it.e) - (m && m.tipo==="medio" ? PP_P.PEN_MEDIO : 0))); }
function ppCompute(){
  var mem = ppMem(), hoy = fzToday(), o = {}, st = {}, pil = {exp:0, crec:0, apor:0}, r30 = 0, med30 = 0, intT = 0, intS = 0;
  PP_AREAS.forEach(function(a){ o[a.id] = {sw:0,sg:0,n:0,f30:0,nc:0,na:0}; });
  PP_MOT.forEach(function(m){ st[m.id] = {sw:0,sg:0,n:0,f30:0}; });
  mem.logs.forEach(function(l){
    var ago = fzDaysAgo(l.date, hoy), w = Math.pow(.5, ago/PP_P.HALF);
    (l.areas||[]).forEach(function(it){
      var x = o[it.id]; if(!x) return; var g = ppNota(it), m = PP_MO[it.m];
      x.sw += w; x.sg += w*g; x.n++;
      if(ago<30){ x.f30++; r30++; if(m && m.tipo==="medio") med30++; if(m && m.pilar){ pil[m.pilar]++; if(m.pilar==="crec") x.nc++; if(m.pilar==="apor") x.na++; } }
      if(st[it.m]){ st[it.m].sw += w; st[it.m].sg += w*g; st[it.m].n++; if(ago<30) st[it.m].f30++; }
    });
    if(l.intent && l.intent.v && ago<31){ intT++; intS += l.intent.v===1 ? 1 : l.intent.v===2 ? .5 : 0; }
  });
  var H = mem.hist || {};
  Object.keys(H.scan||{}).forEach(function(id){ var s = PP_SCAN[H.scan[id]]; if(s && s.g && o[id]){ o[id].sw += 1; o[id].sg += s.g; o[id].n += 1; } });
  (H.moments||[]).forEach(function(mo){
    var x = o[mo.area]; if(!x) return;
    if(mo.k==="sentido"){ x.sw += 1.5; x.sg += 1.5*9; x.n += 1; var m = PP_MO[mo.mot]; if(m && m.pilar) pil[m.pilar]++; if(st[mo.mot]){ st[mo.mot].sw += 1; st[mo.mot].sg += 9; st[mo.mot].n += 1; } }
    if(mo.k==="regla"){ x.sw += 1.5; x.sg += 1.5*4; x.n += 1; }
    if(mo.k==="gratis"){ x.sw += 1; x.sg += 9; x.n += 1; }
  });
  var areas = PP_AREAS.map(function(a){
    var x = o[a.id], C = (x.sg + PP_P.K*PP_P.PRIOR)/(x.sw + PP_P.K);
    return Object.assign({}, a, {C:C, ev:x.n, f30:x.f30, nCrec:x.nc, nApor:x.na,
      cls: x.n<1 ? "none" : C>=7 ? "bien" : C>=5 ? "camino" : "cuesta",
      conf: x.n<3 ? "Hipótesis" : (x.n<8 ? "En observación" : "Confirmada"), noPri:(H.scan||{})[a.id]===0});
  });
  var mots = PP_MOT.map(function(m){ var x = st[m.id]; return Object.assign({}, m, {E:(x.sg + PP_P.PRIOR)/(x.sw + 1), usos:x.n, f30:x.f30}); });
  return {areas:areas, mots:mots, pil:pil, r30:r30, med30:med30, intT:intT, intS:intS};
}
function ppIndice(areas){ var w = areas.filter(function(a){ return a.ev>=1; }); if(!w.length) return null; var s = 0, b = 0; w.forEach(function(a){ s += a.C*(a.f30+1); b += a.f30+1; }); return s/b; }
function ppStreak(){
  var set = {}; ppMem().logs.forEach(function(l){ set[l.date] = 1; });
  var d = new Date(), s = 0; if(!set[toISO(d)]) d.setDate(d.getDate()-1);
  while(set[toISO(d)]){ s++; d.setDate(d.getDate()-1); }
  return s;
}
function ppFrase(R){
  var mem = ppMem(), con = R.areas.filter(function(a){ return a.ev>=1; });
  if(!con.length) return "";
  var q = (mem.hist && mem.hist.q) || {};
  function byC(a, b){ return b.C-a.C; }
  function conQ(k){ return PP_AREAS.filter(function(a){ return q[a.id] && q[a.id][k]; }).map(function(a){ return R.areas.find(function(x){ return x.id===a.id; }); }).sort(byC); }
  var best = conQ("e")[0] || con.slice().sort(byC)[0];
  var crecA = conQ("c")[0] || con.slice().sort(function(a, b){ return b.nCrec-a.nCrec || byC(a, b); }).find(function(a){ return a.id!==best.id; }) || best;
  var aporA = conQ("a")[0] || con.slice().sort(function(a, b){ return b.nApor-a.nApor || byC(a, b); }).find(function(a){ return a.id!==best.id && a.id!==crecA.id; }) || crecA;
  function cl(t){ t = String(t).trim().replace(/[.]$/, ""); return t.charAt(0).toUpperCase()+t.slice(1); }
  var comp = mem.mapa.filter(function(x){ return x.e && x.c && x.a; });
  var ch = comp.filter(function(x){ return x.estado!==3; }).sort(function(p, r){ return ppUltimo(r)<ppUltimo(p) ? -1 : 1; })[0] || comp[0];
  var soloE = mem.mapa.find(function(x){ return x.e && x.estado!==3; });
  var ex = ch ? cl(ch.e) : soloE ? cl(soloE.e) : (q[best.id] && q[best.id].e) ? cl(q[best.id].e) : "Más momentos plenos en "+emLow(best.n);
  var cr = ch ? cl(ch.c) : (q[crecA.id] && q[crecA.id].c) ? cl(q[crecA.id].c) : "Crecer en "+emLow(crecA.n);
  var ap = ch ? cl(ch.a) : (q[aporA.id] && q[aporA.id].a) ? cl(q[aporA.id].a) : "Aportar a los demás a través de "+emLow(aporA.n);
  return "Vivir: "+ex+".\nCrecer: "+cr.replace(/^Crecer en/, "En")+".\nAportar: "+ap.replace(/^Aportar a/, "A")+".";
}
function ppHabituales(){
  var n = {}; ppMem().logs.forEach(function(l){ (l.areas||[]).forEach(function(i){ n[i.id] = (n[i.id]||0)+1; }); });
  var top = Object.keys(n).filter(function(id){ return PP_AR[id]; }).sort(function(a, b){ return n[b]-n[a]; }).slice(0, 8);
  ["carrera","familia","salud","amistades","pareja","habilidades","creativa","intelectual"].forEach(function(id){ if(top.length<8 && top.indexOf(id)<0 && PP_AR[id]) top.push(id); });
  return top;
}
function ppPendingIntent(){
  var hoy = fzToday();
  return ppMem().logs.filter(function(l){ return l.date<hoy && fzDaysAgo(l.date, hoy)<=2 && l.intent && l.intent.t && !l.intent.v; }).sort(function(a, b){ return a.date<b.date ? 1 : -1; })[0];
}

/* ---- Cabecera ---- */
function ppView(){
  var v = diarioModuleView();
  if(v!=="comunidad" && PP_TABS.every(function(t){ return t.id!==v; })) v = "inicio";
  return v;
}
function ppTabLabel(id){ var t = PP_TABS.find(function(x){ return x.id===id; }); return t ? t.label : ""; }
function ppHeadHTML(view){
  var inAn = PP_ANALISIS.indexOf(view)>=0;
  var where = view==="inicio" || view==="comunidad" ? '' : ' · '+(inAn ? 'Biblioteca › ' : '')+esc(ppTabLabel(view));
  function tab(t){ return '<button type="button" class="text-tab'+(view===t.id?' active':'')+'" data-diario-module-tab="'+t.id+'" role="tab" aria-selected="'+(view===t.id)+'">'+esc(t.label)+'</button>'; }
  var main = PP_TABS.filter(function(t){ return PP_ANALISIS.indexOf(t.id)<0; }).map(tab).join('');
  var dd = '<div class="fz-dd'+(inAn?' is-active':'')+'">'+
      '<button type="button" class="text-tab fz-dd-btn'+(inAn?' active':'')+'" data-fz-dd aria-haspopup="true" aria-expanded="false">Biblioteca '+iconSVG('chevronDown',13)+'</button>'+
      '<div class="fz-dd-menu" role="menu">'+PP_ANALISIS.map(function(id){
        return '<button type="button" role="menuitem" class="fz-dd-item'+(view===id?' is-on':'')+'" data-diario-module-tab="'+id+'">'+esc(ppTabLabel(id))+'</button>';
      }).join('')+'</div>'+
    '</div>';
  return '<div class="card icp-greeting-card">'+
    '<div class="row between" style="align-items:flex-start;gap:14px;">'+
      '<div><h1 class="icp-greeting-title">Hola, '+esc(profileDisplayName())+'</h1>'+
        '<p class="sub fz-where" style="margin:6px 0 0;">Estás en <b>Propósito</b>'+where+'</p></div>'+
      '<div class="row" style="gap:8px;align-items:center;flex:none;">'+
        '<button type="button" class="icp-head-cta-info icp-comunidad-btn" data-diario-module-tab="comunidad" aria-label="Comunidad" title="Comunidad">'+iconSVG('users',14)+'</button>'+
        '<span class="icp-streak-pill">'+iconSVG('flame',14)+'<span>'+tvDaysLabel(diarioStreakDays())+' de racha</span></span>'+
      '</div>'+
    '</div>'+
    '<div class="text-tabs val-tabs fz-tabs" style="padding:0;margin-top:18px;" role="tablist" aria-label="Propósito">'+main+dd+'</div>'+
  '</div>';
}
function ppKpisHTML(R){
  var idx = ppIndice(R.areas), M = ppMem().mapa;
  return '<div class="val-kpis fz-kpis">'+
    '<div><b>'+ppStreak()+'</b><span>días seguidos</span></div>'+
    '<div><b>'+ppMem().logs.length+'</b><span>registros</span></div>'+
    '<div><b>'+M.length+'</b><span>experiencias en tu registro</span></div>'+
    '<div><b>'+(idx ? fzNum(idx) : '—')+'</b><span>índice de propósito</span></div>'+
  '</div>';
}

/* ---- Inicio ---- */
var PP_INICIO_CARDS = [
  {id:"descripcion", label:"Descripción", icon:"info", color:"#B79CEA"},
  {id:"actividades", label:"Meditaciones", icon:"play", color:"#C4B0EE"},
  {id:"registro", label:"Registro", icon:"target", color:"#D3C5F1"},
  {id:"hoy", label:"Tareas diarias", icon:"edit", color:"#A98BE0"},
  {id:"areas", label:"Mis áreas", icon:"compass", color:"#8E6AD6"},
  {id:"resultados", label:"Resultados", icon:"trophy", color:"#6A47B8"}
];
function ppInicioHTML(){
  var R = ppCompute(), todayLog = ppMem().logs.find(function(l){ return l.date===fzToday(); });
  var cards = ppInicioCardsHTML();
  var next = !ppMem().mapa.length ? {t:'Empieza por «Registro»', d:'Define una experiencia que quieres vivir, el crecimiento que necesitas para lograrla y lo que aportará al mundo.', go:'registro', b:'Ir a Registro'}
    : !todayLog ? {t:'Tu registro de hoy', d:'En menos de un minuto: a qué dedicaste tu energía, por qué lo hiciste y cómo te fue.', go:'hoy', b:'Registrar hoy'}
    : {t:'Registro de hoy completado', d:'Mira tu propósito en tres columnas, tus pilares y las áreas que conviene reconectar.', go:'resultados', b:'Ver mis resultados'};
  return diarioInicioCarouselHTML(cards, "proposito")+
    '<div class="val-page fz-page"><section class="card fz-next">'+
      '<div class="fz-next-t"><h3>'+esc(next.t)+'</h3><p class="sub">'+esc(next.d)+'</p></div>'+
      '<button type="button" class="btn primary" data-diario-module-tab="'+next.go+'">'+esc(next.b)+'</button>'+
    '</section>'+
    '<section class="card">'+ppKpisHTML(R)+'</section></div>';
}

/* ---- Descripción ---- */
function ppDescripcionHTML(){
  function step(n, t, d, go){ return '<li class="fz-step"><span class="val-step-n">'+n+'</span><div><b>'+esc(t)+'</b><p class="sub">'+esc(d)+'</p><button type="button" class="fz-link" data-diario-module-tab="'+go+'">Ir a '+esc(t)+' '+iconSVG('chevronRight',13)+'</button></div></li>'; }
  function cls(c, t, d){ return '<div class="fz-res '+c+'"><b>'+esc(t)+'</b><p>'+esc(d)+'</p></div>'; }
  return '<section class="card val-hero">'+
      '<h2 class="val-hero-t">Descubre qué da sentido a tu vida</h2>'+
      '<p>Tu propósito no es una frase que se encuentra de golpe: se construye con lo que haces cada día. The Value te ayuda a ver en qué áreas de tu vida pones tu energía, si lo haces por algo que te importa o por inercia, y a escribir, poco a poco, tu propia frase de propósito.</p>'+
      '<div class="val-hero-stats"><div><b>12</b><span>áreas de vida</span></div><div><b>3</b><span>pilares</span></div><div><b>1 min</b><span>al día</span></div></div>'+
      '<button type="button" class="btn primary" data-diario-module-tab="'+(ppMem().mapa.length ? 'hoy' : 'registro')+'">'+iconSVG('play',14)+'<span>'+(ppHasData() ? 'Seguir' : 'Empezar')+'</span></button>'+
    '</section>'+
    '<section class="card"><h3>Las 3 preguntas más importantes</h3><p class="sub">Todo lo que da sentido a una vida cabe en tres preguntas: <b>¿qué quieres vivir?</b>, <b>¿cómo quieres crecer?</b> y <b>¿cómo quieres aportar?</b> Las responderás en «Registro», y cada día verás cómo las vives en las 12 áreas de tu vida.</p>'+
      '<div class="pp-legend">'+PP_MSTEP.map(function(s, i){ return '<span><i style="background:'+s.col+'"></i>'+(i+1)+'. '+esc(s.n)+'</span>'; }).join('<span class="pp-arrow">→</span>')+'</div></section>'+
    '<div class="val-desc-grid">'+
      '<section class="card"><h3>Qué vas a hacer</h3><ol class="fz-steps">'+
        step(1, "Registro", "Por cada experiencia que quieres vivir, define el crecimiento que necesitas para lograrla y, después, cómo aportará al mundo. Es el registro detallado de tu propósito.", "registro")+
        step(2, "Tareas diarias", "Cada día, en menos de un minuto: elige a qué dedicaste tu energía, por qué lo hiciste, cuánto te acercó a la vida que quieres y cómo te sentiste. Si quieres, deja una intención para mañana.", "hoy")+
        step(3, "Mis áreas", "Verás tus 12 áreas con una nota de 1 a 10 de cuánto vives con propósito en cada una.", "areas")+
        step(4, "Resultados", "Tu propósito en tres columnas, tu frase de propósito, tus tres pilares, las áreas que conviene reconectar y cuánto te mueves por fines o por medios.", "resultados")+
      '</ol></section>'+
      '<section class="card"><h3>Qué significan tus resultados</h3>'+
        cls("is-fort", "Vives con propósito", "Lo que haces en esta área te acerca a la vida que quieres y te llena.")+
        cls("is-eme", "En construcción", "Hay momentos con sentido, pero aún no es lo habitual.")+
        cls("is-learn", "Desconectada", "Lo que haces aquí te aleja de lo que quieres o te deja vacío. Aquí está tu mayor margen.")+
        '<p class="sub" style="margin-top:10px;">Al principio verás muchas «hipótesis»: es normal. Con los días, los resultados se confirman.</p>'+
      '</section>'+
    '</div>'+
    '<div class="val-desc-grid">'+
      '<section class="card"><h3>Fines y medios</h3>'+
        cls("is-fort", "Un fin", "Lo que haces porque te hace sentir vivo, te hace crecer, aporta a otros, va con tus valores o te apasiona. Esto construye tu propósito.")+
        cls("is-apr", "Un medio", "Lo que haces por obligación, dinero o estatus, por quedar bien o por costumbre. No está mal, pero no da sentido por sí solo. La app te ayudará a ver para qué lo haces.")+
      '</section>'+
      '<section class="card"><h3>Las 12 áreas de vida</h3><div class="fz-doms">'+PP_FAM_ORDER.map(function(k){ var f = PP_FAMS[k]; return '<div class="fz-dom-card"><span class="fz-dot" style="background:'+f.col+'"></span><div><b>'+esc(f.n)+'</b><span>'+esc(PP_AREAS.filter(function(a){ return a.f===k; }).map(function(a){ return a.n; }).join(", "))+'</span></div></div>'; }).join('')+'</div></section>'+
    '</div>'+
    '<section class="card"><h3>Ten en cuenta</h3><ul class="val-list is-muted">'+
      '<li>No hay un único propósito escondido que tengas que descubrir. El tuyo puede cambiar con la vida, y está bien.</li>'+
      '<li>Tus respuestas son privadas: solo las ves tú. Puedes descargarlas o borrarlas desde Configuración.</li>'+
      '<li>The Value es una herramienta para conocerte mejor, no un test psicológico ni un tratamiento.</li>'+
      '<li>Si te sientes vacío a menudo, habla con un profesional. Si en algún momento piensas en hacerte daño, llama al <b>024</b> (gratuito, 24 horas). En una emergencia, al <b>112</b>.</li>'+
    '</ul></section>';
}

/* ---- Registro (formulario en tres pasos) ---- */
function ppCapTags(x){ var c = x.caps||[]; return c.length ? '<div class="fz-tags">'+c.map(function(id){ return PP_CP[id] ? '<span class="fz-tag is-dorm">'+esc(PP_CP[id].n)+'</span>' : ''; }).join('')+'</div>' : ''; }
function ppCapBox(sel, act){
  var h = '<div class="pp-capbox"><div class="fz-res-top"><b>¿Qué capacidades necesitas para lograr esta experiencia?</b><span class="pp-capn">'+sel.length+' elegidas</span></div>'+
    '<p class="sub">Elige las que tendrás que usar o desarrollar. Mantén el dedo o el ratón encima para ver qué significa cada una.</p>';
  Object.keys(PP_CAPDOMS).forEach(function(k){
    var d = PP_CAPDOMS[k];
    h += '<div class="fz-dom"><span class="fz-dot" style="background:'+d.col+'"></span>'+esc(d.n)+'</div><div class="fz-chips">'+PP_CAPAS.filter(function(c){ return c.d===k; }).map(function(c){
      var on = sel.indexOf(c.id)>=0;
      return '<button type="button" class="val-fchip fz-chip'+(on?' is-on':'')+'" title="'+esc(c.def)+'" data-pp="'+act+':'+c.id+'" aria-pressed="'+on+'">'+esc(c.n)+'</button>';
    }).join('')+'</div>';
  });
  return h+'</div>';
}
function ppAccList(x, inpId){
  return (x.acc||[]).map(function(a){
    return '<div class="pp-acc"><label><input type="checkbox" data-pp-acc-tog="'+x.id+':'+a.id+'"'+(a.ok?' checked':'')+'><span class="'+(a.ok?'is-done':'')+'">'+esc(a.t)+'</span></label><button type="button" class="fz-link is-danger" data-pp="delacc:'+x.id+':'+a.id+'">Quitar</button></div>';
  }).join('')+
  '<div class="pp-acc-add"><input type="text" class="fz-input" id="'+inpId+'" data-pp-acc-inp="'+x.id+'" maxlength="160" placeholder="Ej.: ahorrar 100 € al mes"><button type="button" class="btn" data-pp="addacc:'+x.id+':'+inpId+'">Añadir</button></div>';
}
function ppRegistroHTML(){
  var U = ppUi(), M = ppMem().mapa;
  if(!U.ed) U.ed = {id:null, step:0, modo:"nuevo"};
  var ed = U.ed, x = ed.id ? ppFind(ed.id) : null;
  if(ed.id && !x){ U.ed = ed = {id:null, step:0, modo:"nuevo"}; }
  var st = PP_MSTEP[ed.step];
  var h = '<section class="card"><h3>El registro de tu propósito</h3><p class="sub">Cada experiencia que quieres vivir te pide <b>crecer</b>, y ese crecimiento te permite <b>aportar</b>. Por eso cada experiencia se define en orden: primero <b>qué quieres vivir</b>, después <b>en quién debes convertirte</b> para lograrlo y, al final, <b>qué aportará al mundo</b>.</p>'+
    '<div class="pp-legend">'+PP_MSTEP.map(function(s, i){ return '<span><i style="background:'+s.col+'"></i>'+(i+1)+'. '+esc(s.n)+'</span>'; }).join('<span class="pp-arrow">→</span>')+'</div></section>';
  h += '<section class="card pp-wz" style="border-top:4px solid '+st.col+'">'+
    '<div class="pp-steps">'+PP_MSTEP.map(function(s, i){
      var hecho = x && x[s.k], act = i===ed.step, ok = ppPasoListo(x, i);
      return '<span class="pp-step'+(act?' is-act':hecho?' is-done':'')+'" style="'+(act?'background:'+s.col+';':'')+'">'+(hecho && !act ? '✓ ' : ok ? '' : '🔒 ')+(i+1)+'. '+esc(s.n)+'</span>';
    }).join('')+'</div>'+
    '<span class="fz-stepk" style="color:'+st.col+'">'+(!ed.id ? 'Nueva experiencia · ' : '')+'Paso '+(ed.step+1)+' de 3 · '+esc(st.n)+(ed.modo==="editar" ? ' · editando' : '')+'</span>'+
    '<h3>'+esc(st.q)+'</h3><p class="sub">'+esc(st.d)+'</p>';
  if(ed.step>=1) h += '<div class="fz-res" style="border-left-color:'+PP_PCOL.exp+'"><div class="fz-lbl" style="margin-top:0">Experiencia</div><p>'+esc(x.e)+'</p></div>';
  if(ed.step>=2) h += '<div class="fz-res" style="border-left-color:'+PP_PCOL.crec+';margin-top:8px"><div class="fz-lbl" style="margin-top:0">Crecimiento</div><p>'+esc(x.c)+'</p>'+ppCapTags(x)+'</div>';
  var val = ed.draft!=null ? ed.draft : (x ? x[st.k] : "");
  h += '<textarea class="fz-input pp-ta" id="pp-wz" rows="3" placeholder="'+esc(st.hint)+'">'+esc(val||"")+'</textarea>';
  if(ed.step===0){
    var arSel = ed.area!==undefined ? ed.area : (x ? x.area : null);
    h += '<select class="fz-input" id="pp-wzarea"><option value="">Área de vida (opcional)</option>'+PP_AREAS.map(function(a){ return '<option value="'+a.id+'"'+(arSel===a.id?' selected':'')+'>'+esc(a.n)+'</option>'; }).join('')+'</select>';
  }
  if(ed.step===1){
    h += ppCapBox(ed.caps!=null ? ed.caps : ((x && x.caps) || []), "capwz");
    if(x && x.c) h += '<p class="fz-q">Acciones concretas (opcional)</p>'+ppAccList(x, "pp-wzacc");
    else h += '<p class="sub" style="margin-top:10px;">Cuando guardes tu crecimiento podrás añadir acciones concretas.</p>';
  }
  h += '<div class="row" style="gap:8px;margin-top:14px;flex-wrap:wrap;"><button type="button" class="btn primary" style="background:'+st.col+';border-color:'+st.col+'" data-pp="paso:0">'+esc(ed.modo==="editar" ? "Guardar cambios" : st.next)+'</button>'+
    (ed.id ? '<button type="button" class="btn" data-pp="edclose:0">'+(ed.modo==="editar" ? 'Cancelar' : 'Terminar más tarde')+'</button>' : '')+'</div>';
  if(ed.modo==="nuevo" && ed.step===2) h += '<p class="sub" style="margin-top:8px;">La contribución se habilita solo cuando has definido tu crecimiento.</p>';
  h += '</section>';
  if(M.length) h += '<p class="sub" style="text-align:center;">Tus experiencias guardadas están en <button type="button" class="fz-link" data-diario-module-tab="resultados">Biblioteca › Resultados</button>.</p>';
  return h;
}

/* ---- Hoy ---- */
function ppChipHTML(a, on, disabled){
  return '<button type="button" class="val-fchip fz-chip'+(on?' is-on':'')+'" data-pp="tog:'+a.id+'"'+(disabled?' disabled':'')+' aria-pressed="'+on+'"><span class="fz-dot" style="background:'+PP_FAMS[a.f].col+'"></span>'+esc(a.n)+'</button>';
}
function ppChipsListHTML(){
  var ck = ppCk();
  function chip(a){ var on = ck.sel.indexOf(a.id)>=0; return ppChipHTML(a, on, !on && ck.sel.length>=2); }
  if(ck.q){
    var q = fzNorm(ck.q), m = PP_AREAS.filter(function(a){ return fzNorm(a.n+" "+a.desc).indexOf(q)>=0; });
    return m.length ? '<div class="fz-chips">'+m.map(chip).join('')+'</div>' : '<p class="sub">No hay ningún área con «'+esc(ck.q)+'».</p>';
  }
  if(ck.all){
    return PP_FAM_ORDER.map(function(k){ var f = PP_FAMS[k]; return '<div class="fz-dom"><span class="fz-dot" style="background:'+f.col+'"></span>'+esc(f.n)+'</div><div class="fz-chips">'+PP_AREAS.filter(function(a){ return a.f===k; }).map(chip).join('')+'</div>'; }).join('')+
      '<button type="button" class="fz-link" data-pp="all:0">Ver solo mis habituales</button>';
  }
  var top = ppHabituales(), extra = ck.sel.filter(function(id){ return top.indexOf(id)<0; });
  return '<div class="fz-dom">Tus habituales</div><div class="fz-chips">'+top.concat(extra).map(function(id){ return chip(PP_AR[id]); }).join('')+'</div>'+
    '<button type="button" class="fz-link" data-pp="all:1">Ver todas (12)</button>';
}
function ppScaleHTML(labels, cur, act, id){
  return '<div class="fz-scale">'+labels.map(function(l, i){
    return '<button type="button" class="fz-sc'+(cur===i+1?' is-on':'')+'" data-pp="'+act+':'+id+':'+(i+1)+'" aria-pressed="'+(cur===i+1)+'"><b>'+(i+1)+'</b><span>'+esc(l)+'</span></button>';
  }).join('')+'</div>';
}
function ppHoyHTML(){
  var mem = ppMem(), ck = ppCk(), hoy = fzToday(), todayLog = mem.logs.find(function(l){ return l.date===hoy; });
  var h = '<section class="card">'+ppKpisHTML(ppCompute())+'</section>';
  var pi = ppPendingIntent();
  if(pi){ var dA = fzDaysAgo(pi.date, hoy);
    h += '<section class="card"><span class="fz-stepk">'+(dA===1 ? 'Ayer' : 'Hace '+dA+' días')+' te propusiste</span><h3>«'+esc(pi.intent.t)+'»</h3><p class="sub">¿Lo hiciste?</p>'+
      '<div class="fz-pair is-3">'+PP_I_LBL.map(function(l, i){ return '<button type="button" class="fz-pair-b" data-pp="ans:'+pi.date+':'+(i+1)+'">'+esc(l)+'</button>'; }).join('')+'</div></section>'; }
  if(!mem.mapa.length) h += '<section class="card fz-banner"><div class="val-notice">'+iconSVG('target',18)+'<div><b>Empieza por «Registro»</b><p class="sub">Define una experiencia que quieres vivir, el crecimiento que necesitas para lograrla y lo que aportará al mundo. A tu ritmo, cuando quieras.</p><button type="button" class="btn" data-diario-module-tab="registro" style="margin-top:10px;">Ir a Registro</button></div></div></section>';
  if(todayLog && !ck.editing){
    return h + '<section class="card val-empty fz-done">'+iconSVG('check',30)+'<h3>Registro de hoy completado</h3>'+
      '<p class="sub">Hoy pusiste tu energía en: '+esc(todayLog.areas.map(function(i){ return PP_AR[i.id] ? emLow(PP_AR[i.id].n) : i.id; }).join(" y "))+'.'+(todayLog.intent && todayLog.intent.t ? '<br>Mañana: «'+esc(todayLog.intent.t)+'».' : '')+'</p>'+
      '<div class="row" style="gap:8px;justify-content:center;flex-wrap:wrap;"><button type="button" class="btn primary" data-diario-module-tab="resultados">Ver mis resultados</button><button type="button" class="btn" data-pp="edit:0">Editar</button></div></section>';
  }
  h += '<section class="card"><span class="fz-stepk">Paso 1 de 3 · 10 segundos</span><h3>¿A qué dedicaste hoy tu energía?</h3><p class="sub">Elige una o dos áreas de tu vida donde hiciste algo que importa.</p>'+
    '<label class="fz-search">'+iconSVG('search',15)+'<input type="search" id="pp-q" placeholder="Buscar un área…" value="'+esc(ck.q||"")+'" aria-label="Buscar un área"></label>'+
    '<div id="pp-chips-box">'+ppChipsListHTML()+'</div></section>';
  if(ck.sel.length){
    h += '<section class="card"><span class="fz-stepk">Paso 2 de 3 · 40 segundos</span><h3>¿Por qué lo hiciste y cómo te fue?</h3>';
    ck.sel.forEach(function(id){
      var a = PP_AR[id], d = ck.d[id] || (ck.d[id] = {t:""});
      h += '<div class="fz-rate"><h4>'+esc(a.n)+'</h4>'+
        '<input type="text" class="fz-input" data-pp-t="'+id+'" maxlength="200" placeholder="Qué hiciste, en una frase (opcional)" value="'+esc(d.t||"")+'">'+
        '<p class="fz-q">¿Por qué lo hiciste?</p><div class="fz-chips">'+PP_MOT.map(function(m){
          var on = d.m===m.id; return '<button type="button" class="val-fchip fz-chip'+(on?' is-on':'')+(m.tipo==="medio"?' is-risk':'')+'" data-pp="m:'+id+':'+m.id+'" title="'+esc(m.def)+'" aria-pressed="'+on+'">'+esc(m.n)+'</button>';
        }).join('')+'</div>'+
        (d.m && PP_MO[d.m].tipo==="medio" ? '<p class="sub" style="margin-top:8px;">Es un medio, no un fin. No pasa nada: pregúntate para qué te sirve.</p>' : '')+
        '<p class="fz-q">¿Cuánto te acercó a la vida que quieres?</p>'+ppScaleHTML(PP_A_LBL, d.a, "a", id)+
        '<p class="fz-q">¿Cómo te sentiste haciéndolo?</p>'+ppScaleHTML(PP_E_LBL, d.e, "e", id)+'</div>';
    });
    h += '</section>';
    h += '<section class="card"><span class="fz-stepk">Paso 3 de 3 · 10 segundos · opcional</span><h3>¿Qué harás mañana con propósito?</h3><p class="sub">Una sola cosa, pequeña y concreta. Mañana te preguntaremos si la hiciste.</p>'+
      '<input type="text" class="fz-input" id="pp-intent" maxlength="200" placeholder="Ej.: llamar a mi madre sin prisas" value="'+esc(ck.intent||"")+'"></section>';
    var ok = ck.sel.every(function(id){ var d = ck.d[id]; return d && d.m && d.a && d.e; });
    h += '<div class="fz-savebar"><button type="button" class="btn primary" data-pp="save:0"'+(ok?'':' disabled')+'>'+iconSVG('check',15)+'<span>Guardar registro de hoy</span></button>'+(ok?'':'<span class="sub">Responde las tres preguntas de cada área.</span>')+'</div>';
  }
  return h;
}

/* ---- Mis áreas ---- */
function ppEmptyHTML(msg){
  return '<section class="card val-empty">'+iconSVG('target',30)+'<h3>Aún no hay datos</h3><p class="sub">'+esc(msg)+'</p>'+
    '<div class="row" style="gap:8px;justify-content:center;flex-wrap:wrap;"><button type="button" class="btn primary" data-diario-module-tab="hoy">Registrar hoy</button><button type="button" class="btn" data-diario-module-tab="registro">Ir a Registro</button></div></section>';
}
function ppAreasHTML(){
  if(!ppHasData()) return ppEmptyHTML("Haz tu primer registro en «Tareas diarias» o define una experiencia en «Registro» para ver tus 12 áreas con su nota.");
  var R = ppCompute(), sort = state.ppSort || "nota", M = ppMem().mapa;
  function row(a){
    var col = PP_FAMS[a.f].col, nm = M.filter(function(x){ return x.area===a.id; }).length;
    return '<div class="fz-cap">'+
      '<div class="fz-cap-h"><span class="fz-dot" style="background:'+col+'"></span><b>'+esc(a.n)+'</b><span class="fz-score'+(a.ev?'':' is-muted')+'">'+fzNum(a.C)+'</span></div>'+
      '<p class="sub">'+esc(a.desc)+'</p>'+
      '<div class="fz-bars"><span>Propósito</span><div class="fz-bar"><i style="width:'+(a.C*10)+'%;background:'+col+'"></i></div></div>'+
      '<div class="fz-tags">'+(nm ? '<span class="fz-tag is-dorm">'+nm+' en tu registro</span>' : '')+'<span class="fz-tag '+PP_CLS[a.cls][1]+'">'+PP_CLS[a.cls][0]+'</span>'+
        (a.noPri ? '<span class="fz-tag is-conf">No es prioridad ahora</span>' : '')+
        (a.f30 ? '<span class="fz-tag is-conf">'+a.f30+' '+(a.f30===1?'vez':'veces')+' este mes</span>' : '')+
        (a.ev ? '<span class="fz-tag is-conf">'+a.conf+'</span>' : '')+'</div>'+
    '</div>';
  }
  var body;
  if(sort==="nota") body = '<div class="fz-cap-grid">'+R.areas.slice().sort(function(a, b){ return ((b.ev>0)-(a.ev>0)) || (b.C-a.C); }).map(row).join('')+'</div>';
  else body = PP_FAM_ORDER.map(function(k){ var f = PP_FAMS[k]; return '<div class="fz-dom"><span class="fz-dot" style="background:'+f.col+'"></span>'+esc(f.n)+'</div><div class="fz-cap-grid">'+R.areas.filter(function(a){ return a.f===k; }).map(row).join('')+'</div>'; }).join('');
  return '<section class="card"><div class="row between" style="gap:12px;flex-wrap:wrap;align-items:flex-end;"><div><h3>Tus 12 áreas de vida</h3><p class="sub">La nota de 1 a 10 mide cuánto vives con propósito en cada área: cuánto te acerca a la vida que quieres y cómo te sientes. Sin datos, todas parten de 5,5.</p></div>'+
    '<div class="seg fz-seg" role="group" aria-label="Ordenar"><button type="button" class="fz-seg-b'+(sort==="nota"?' is-on':'')+'" data-pp="sort:nota">Por nota</button><button type="button" class="fz-seg-b'+(sort==="grupo"?' is-on':'')+'" data-pp="sort:grupo">Por grupo</button></div></div>'+
    body+'</section>';
}

/* ---- Resultados ---- */
function ppHistHTML(x){
  return '<div class="pp-hist">'+x.log.slice().sort(function(p, q){ return p.f<q.f ? 1 : -1; }).map(function(l){
    var t;
    if(l.campo==="caps"){
      if(l.tipo==="cambiado"){ var a = l.antes||[], d = l.despues||[], mas = d.filter(function(i){ return a.indexOf(i)<0; }), menos = a.filter(function(i){ return d.indexOf(i)<0; });
        t = 'Capacidades cambiadas'+(mas.length ? '<br><span class="sub">Añadidas: '+esc(mas.map(function(i){ return PP_CP[i] ? PP_CP[i].n : i; }).join(", "))+'</span>' : '')+(menos.length ? '<br><span class="sub">Quitadas: '+esc(menos.map(function(i){ return PP_CP[i] ? PP_CP[i].n : i; }).join(", "))+'</span>' : ''); }
      else t = 'Capacidad '+esc(l.tipo)+' «'+esc(PP_CP[l.despues] ? PP_CP[l.despues].n : l.despues)+'»';
    } else {
      t = esc(PP_CAMPO[l.campo]||l.campo)+' '+esc((PP_TIPO[l.tipo] && PP_TIPO[l.tipo][l.campo]) || l.tipo);
      if(l.campo==="area") t += ' ('+esc(l.antes && PP_AR[l.antes] ? PP_AR[l.antes].n : "sin área")+' → '+esc(l.despues && PP_AR[l.despues] ? PP_AR[l.despues].n : "sin área")+')';
      else if(l.campo==="estado") t += ' ('+esc(PP_EST_LBL[l.antes-1]||"–")+' → '+esc(PP_EST_LBL[l.despues-1]||"")+')';
      else if(l.tipo==="editado") t += '<br><span class="sub">Antes: «'+esc(ppCorto(l.antes))+'»<br>Ahora: «'+esc(ppCorto(l.despues))+'»</span>';
      else if(l.despues) t += ' «'+esc(ppCorto(l.despues))+'»';
    }
    return '<div class="pp-hist-i"><b>'+ppFdt(l.f)+'</b> · '+t+'</div>';
  }).join('')+'</div>';
}
function ppColsHTML(){
  var U = ppUi(), mem = ppMem();
  var M = mem.mapa.slice().sort(function(p, q){ return (p.id===U.recien ? -1 : q.id===U.recien ? 1 : 0) || ((p.estado===3)-(q.estado===3)) || (ppUltimo(q)<ppUltimo(p) ? -1 : 1); });
  var h = '<section class="card"><h3>Tu propósito en tres columnas</h3><p class="sub">Cada experiencia que quieres vivir te pide crecer, y ese crecimiento te permite aportar.</p>';
  if(!M.length) return h+'<p class="sub">Aún no has definido ninguna experiencia.</p><button type="button" class="fz-link" data-diario-module-tab="registro">Ir a Registro '+iconSVG('chevronRight',13)+'</button></section>';
  h += '<div class="pp-cols pp-colhead">'+PP_MSTEP.map(function(s){ return '<div class="pp-colh" style="background:'+s.col+'">'+esc(s.n)+'</div>'; }).join('')+'</div>';
  M.forEach(function(x){
    var nuevo = x.id===U.recien, nAcc = (x.acc||[]).length;
    h += '<div class="pp-exp'+(nuevo?' is-new':'')+'" id="pp-row-'+x.id+'"><div class="pp-cols">'+PP_MSTEP.map(function(s, i){
      var cambios = x.log.filter(function(l){ return l.campo===s.k; }), ult = cambios[cambios.length-1];
      if(U.colEd && U.colEd.id===x.id && U.colEd.k===s.k) return '<div class="pp-colc is-edit" style="border-top-color:'+s.col+'"><span class="pp-colk" style="color:'+s.col+'">'+esc(s.n)+'</span><textarea class="fz-input pp-ta" id="pp-ce-'+x.id+'-'+s.k+'" rows="4">'+esc(x[s.k]||"")+'</textarea>'+
        '<button type="button" class="btn primary" style="background:'+s.col+';border-color:'+s.col+'" data-pp="cellsave:'+x.id+':'+s.k+'">Guardar</button><button type="button" class="fz-link" data-pp="cellcancel:0">Cancelar</button></div>';
      if(!x[s.k]){ var ok = ppPasoListo(x, i); return '<div class="pp-colc is-empty"><span class="pp-colk">'+esc(s.n)+'</span>'+(ok ? 'Pendiente<br><button type="button" class="fz-link" data-pp="celled:'+x.id+':'+s.k+'">Definir</button>' : '🔒 Se habilita al definir '+(i===2 ? 'el crecimiento' : 'la experiencia'))+'</div>'; }
      return '<div class="pp-colc" style="border-top-color:'+s.col+'"><span class="pp-colk" style="color:'+s.col+'">'+esc(s.n)+'</span><p>'+esc(x[s.k])+'</p>'+
        (i===0 ? '<div class="fz-tags"><span class="fz-tag '+(x.estado===3 ? 'is-fort' : x.estado===2 ? 'is-eme' : 'is-conf')+'">'+PP_EST_LBL[(x.estado||1)-1]+'</span>'+(x.area && PP_AR[x.area] ? '<span class="fz-tag is-conf">'+esc(PP_AR[x.area].n)+'</span>' : '')+'</div>' : '')+
        (i===1 ? ppCapTags(x) : '')+(i===1 && nAcc ? '<p class="pp-cmeta">'+x.acc.filter(function(a){ return a.ok; }).length+'/'+nAcc+' acciones</p>' : '')+
        '<p class="pp-cmeta">'+(cambios.length>1 ? (cambios.length-1)+' '+(cambios.length===2 ? 'cambio' : 'cambios')+' · último '+ppFdt(ult.f) : ult ? 'Definido el '+ppFdt(ult.f) : '')+'</p>'+
        '<button type="button" class="fz-link" data-pp="celled:'+x.id+':'+s.k+'">Editar</button></div>';
    }).join('')+'</div>'+
    (nuevo ? '<p class="pp-new">'+iconSVG('check',13)+' Acabas de completar esta experiencia</p>' : '')+
    '<div class="fz-pair is-3 pp-est">'+PP_EST_LBL.map(function(l, j){ return '<button type="button" class="fz-pair-b'+((x.estado||1)===j+1?' is-on':'')+'" data-pp="est:'+x.id+':'+(j+1)+'">'+esc(l)+'</button>'; }).join('')+'</div>'+
    '<div class="pp-links">'+
      (x.c ? '<button type="button" class="fz-link" data-pp="tcap:'+x.id+'">'+(U.capOpen[x.id] ? 'Ocultar' : 'Ver')+' capacidades ('+(x.caps||[]).length+')</button>' : '')+
      (x.c ? '<button type="button" class="fz-link" data-pp="tacc:'+x.id+'">'+(U.accOpen[x.id] ? 'Ocultar' : 'Ver')+' acciones ('+nAcc+')</button>' : '')+
      '<button type="button" class="fz-link" data-pp="thist:'+x.id+'">'+(U.histOpen[x.id] ? 'Ocultar' : 'Ver')+' historial ('+x.log.length+')</button>'+
      '<button type="button" class="fz-link is-danger" data-pp="delexp:'+x.id+'">'+(U.delPend===x.id ? '¿Seguro? Pulsa otra vez' : 'Eliminar')+'</button>'+
    '</div>'+
    (U.accOpen[x.id] && x.c ? '<div class="fz-res" style="border-left-color:'+PP_PCOL.crec+'"><div class="fz-lbl" style="margin-top:0">Acciones de crecimiento</div>'+(nAcc ? '' : '<p class="sub">Aún no hay acciones.</p>')+ppAccList(x, "pp-acc-"+x.id)+'</div>' : '')+
    (U.capOpen[x.id] && x.c ? ppCapBox(x.caps||[], "capr:"+x.id) : '')+
    (U.histOpen[x.id] ? ppHistHTML(x) : '')+
    '</div>';
  });
  var inc = M.filter(function(x){ return !(x.e && x.c && x.a); }).length;
  return h+(inc ? '<p class="sub" style="margin-top:8px;">'+(inc===1 ? 'Una experiencia está' : inc+' experiencias están')+' sin completar.</p>' : '')+'<button type="button" class="fz-link" data-diario-module-tab="registro">Ir a Registro '+iconSVG('chevronRight',13)+'</button></section>';
}
function ppResultadosHTML(){
  var mem = ppMem(), R = ppCompute(), con = R.areas.filter(function(a){ return a.ev>=1; }), hoy = fzToday();
  var cols = ppColsHTML();
  if(!con.length) return cols+'<section class="card val-empty">'+iconSVG('target',30)+'<h3>Faltan registros diarios</h3><p class="sub">Para ver el resto de resultados necesitas algunos registros diarios. Haz tu registro en «Tareas diarias».</p><div class="row" style="justify-content:center;"><button type="button" class="btn primary" data-diario-module-tab="hoy">Registrar hoy</button></div></section>';
  var h = '';
  var vac = mem.logs.filter(function(l){ return fzDaysAgo(l.date, hoy)<14; }).reduce(function(t, l){ return t + (l.areas||[]).filter(function(i){ return i.e===1; }).length; }, 0);
  if(vac>=5) h += '<section class="card em-support"><h3>Estos días te has sentido vacío a menudo</h3><p>Sentir vacío muchas veces seguidas merece atención. No tienes que llevarlo solo: hablar con alguien de confianza o con un profesional puede ayudarte. Si en algún momento piensas en hacerte daño, llama al <b>024</b> (gratuito, 24 horas). En una emergencia, al <b>112</b>.</p></section>';
  h += cols;
  var idx = ppIndice(R.areas);
  h += '<section class="card fz-resil"><div class="row between" style="align-items:baseline;gap:12px;"><h3>Índice de vida con propósito</h3><span class="fz-big">'+fzNum(idx)+'</span></div>'+
    '<div class="fz-bar is-lg"><i style="width:'+(idx*10)+'%"></i></div><p class="sub">Cuánto vives con propósito en tus áreas, contando más las que ocupan tus días.</p></section>';
  var sug = ppFrase(R);
  h += '<section class="card"><h3>Tu propósito en construcción</h3><p class="sub">'+(mem.proposito ? 'Esta es tu frase. Cámbiala cuando sientas que tu vida va por otro camino.' : 'Te proponemos una frase a partir de lo que has vivido y respondido. Hazla tuya: cámbiala hasta que suene a ti.')+'</p>'+
    '<textarea class="fz-input pp-ta" id="pp-frase" rows="4">'+esc(mem.proposito || sug)+'</textarea>'+
    '<div class="row" style="gap:8px;margin-top:10px;flex-wrap:wrap;">'+(mem.proposito ? '<button type="button" class="btn" data-pp="fsug:0">Ver la propuesta de la app</button><button type="button" class="btn primary" data-pp="fsave:0">Guardar cambios</button>' : '<button type="button" class="btn primary" data-pp="fsave:0">Guardar como mi frase</button>')+'</div>'+
    '<p class="sub" style="margin-top:10px;">Cuanto más completes «Registro», más se parecerá a ti.</p></section>';
  var M = mem.mapa, mc = M.filter(function(x){ return x.e && x.c && x.a; }), acc = [], pend = M.filter(function(x){ return !(x.e && x.c && x.a); }), nl = M.filter(function(x){ return x.estado===3; }).length;
  M.forEach(function(x){ (x.acc||[]).forEach(function(a){ acc.push(a); }); });
  var accOk = acc.filter(function(a){ return a.ok; }).length;
  var nC = {}; M.forEach(function(x){ (x.caps||[]).forEach(function(c){ nC[c] = (nC[c]||0)+1; }); });
  var topC = Object.keys(nC).filter(function(c){ return PP_CP[c]; }).sort(function(a, b){ return nC[b]-nC[a]; }).slice(0, 6);
  h += '<section class="card"><h3>Tu registro</h3>'+(M.length ?
      '<p class="sub"><b>'+M.length+'</b> '+(M.length===1 ? 'experiencia' : 'experiencias')+' · <b>'+mc.length+'</b> con la cadena completa · <b>'+M.filter(function(x){ return x.estado===2; }).length+'</b> en camino · <b>'+nl+'</b> '+(nl===1 ? 'lograda' : 'logradas')+'</p>'+
      (acc.length ? '<div class="em-meter"><i style="width:'+(accOk/acc.length*100)+'%;background:'+PP_PCOL.crec+'"></i></div><p class="sub">Acciones de crecimiento: '+accOk+' de '+acc.length+' hechas.</p>' : '')+
      (pend.length ? '<p class="sub">'+(pend.length===1 ? 'Una experiencia espera' : pend.length+' experiencias esperan')+' que completes su '+(pend.some(function(x){ return !x.c; }) ? 'crecimiento' : 'contribución')+'.</p>' : '')
    : '<p class="sub">Aún no has definido ninguna experiencia: qué quieres vivir, en quién debes convertirte y qué aportarás.</p>')+
    (topC.length ? '<div class="fz-lbl">Capacidades que más necesitas</div><div class="fz-tags">'+topC.map(function(c){ return '<span class="fz-tag is-dorm">'+esc(PP_CP[c].n)+(nC[c]>1 ? ' · '+nC[c] : '')+'</span>'; }).join('')+'</div><p class="sub" style="margin-top:8px;">Trabájalas en Tareas diarias → Capacidades: son las que te acercan a la vida que quieres.</p>' : '')+
    '</section>';
  var pt = R.pil.exp + R.pil.crec + R.pil.apor;
  if(pt){
    var pc = function(k){ return Math.round(R.pil[k]/pt*100); }, top = Object.keys(R.pil).sort(function(a, b){ return R.pil[b]-R.pil[a]; }), low = top[2];
    h += '<section class="card"><h3>Tus tres pilares</h3><p class="sub">De dónde sale el sentido de lo que haces: lo que vives, cómo creces y lo que aportas.</p>'+
      '<div class="em-meter">'+["exp","crec","apor"].map(function(k){ return '<i style="width:'+pc(k)+'%;background:'+PP_PCOL[k]+'"></i>'; }).join('')+'</div>'+
      '<div class="pp-legend">'+["exp","crec","apor"].map(function(k){ return '<span><i style="background:'+PP_PCOL[k]+'"></i>'+esc(PP_PILARES[k])+' '+pc(k)+' %</span>'; }).join('')+'</div>'+
      '<p class="sub" style="margin-top:10px;">Tu pilar más fuerte es <b>'+esc(emLow(PP_PILARES[top[0]]))+'</b>. '+(pc(low)<20 ? 'Hay poco de <b>'+esc(emLow(PP_PILARES[low]))+'</b>: '+(low==="apor" ? 'aportar a otros es lo que más sentido da a largo plazo.' : low==="crec" ? 'crecer da dirección a lo que vives.' : 'disfrutar de lo que haces también es propósito.') : 'Tienes un buen equilibrio entre los tres.')+'</p></section>';
  }
  var learn = con.filter(function(a){ return a.C<7 && !a.noPri; }).map(function(a){ return Object.assign({}, a, {pri:(a.f30+1)*(10-a.C)}); }).sort(function(a, b){ return b.pri-a.pri; }).slice(0, 3);
  var q = (mem.hist && mem.hist.q) || {};
  h += '<section class="card"><h3>Áreas que conviene reconectar</h3><p class="sub">Donde más margen tienes para vivir con sentido.</p>';
  if(!learn.length) h += '<p class="sub">Ahora mismo vives con propósito en todas las áreas que has registrado.</p>';
  h += '<div class="fz-res-list">';
  learn.forEach(function(a, i){
    var qa = q[a.id] || {};
    h += '<div class="fz-res is-learn"><div class="fz-res-top"><b>'+(i+1)+'. '+esc(a.n)+'</b><span>'+fzNum(a.C)+'</span></div>'+
      '<p class="sub">'+(a.f30 ? a.f30+' '+(a.f30===1 ? 'vez' : 'veces')+' este mes' : 'No aparece en tus registros de este mes')+'</p>'+
      '<div class="fz-lbl">Pregúntate</div><p>'+(qa.e ? '<b>Vivir:</b> '+esc(qa.e) : esc(a.exp))+'<br>'+(qa.c ? '<b>Crecer:</b> '+esc(qa.c) : esc(a.crec))+'<br>'+(qa.a ? '<b>Aportar:</b> '+esc(qa.a) : esc(a.apor))+'</p>'+
      '<div class="fz-lbl">¿Sigues alguna regla que no elegiste?</div><p>'+esc(a.brule)+'</p>'+
      '<div class="fz-lbl">Un paso pequeño</div><p>'+esc(a.paso)+'</p>'+
      '<label class="fz-intent"><b>Tu plan:</b> Esta semana, en '+esc(emLow(a.n))+', voy a…<input type="text" class="fz-input" maxlength="240" data-pp-intent="'+a.id+'" placeholder="Ej.: '+esc(emLow(a.paso).replace(/[.]$/, ""))+'" value="'+esc(mem.intents[a.id]||"")+'"></label></div>';
  });
  h += '</div></section>';
  if(R.r30){
    var pm = R.med30/R.r30, usados = R.mots.filter(function(m){ return m.f30>0; }).sort(function(a, b){ return b.f30-a.f30; });
    h += '<section class="card"><h3>Fines y medios</h3><p class="sub">Este mes, el <b>'+Math.round((1-pm)*100)+' %</b> de lo que registraste lo hiciste por un fin y el <b>'+Math.round(pm*100)+' %</b> por un medio.</p>'+
      '<div class="em-meter"><i style="width:'+((1-pm)*100)+'%;background:var(--accent)"></i><i style="width:'+(pm*100)+'%;background:var(--gold)"></i></div>';
    if(pm>=.4) h += '<div class="fz-res is-apr"><div class="fz-res-top"><b>Muchos medios</b></div><p>Buena parte de tu energía va a cosas que haces por obligación, dinero, quedar bien o costumbre. No están mal, pero no dan sentido por sí solas. Pregúntate: <b>¿para qué hago esto?</b> Si la respuesta es vivir, crecer o aportar, conéctalo con ello.</p></div>';
    h += '<div class="fz-cap-grid" style="margin-top:12px;">'+usados.map(function(m){
      return '<div class="fz-cap"><div class="fz-cap-h"><b>'+esc(m.n)+'</b><span class="fz-score">'+fzNum(m.E)+'</span></div>'+
        '<div class="fz-bars"><span>Propósito</span><div class="fz-bar"><i style="width:'+(m.E*10)+'%;background:'+(m.tipo==="medio" ? 'var(--gold)' : 'var(--accent)')+'"></i></div></div>'+
        '<div class="fz-tags">'+(m.tipo==="medio" ? '<span class="fz-tag is-apr">Medio</span>' : '<span class="fz-tag is-fort">Fin</span>')+'<span class="fz-tag is-conf">'+m.f30+' '+(m.f30===1 ? 'vez' : 'veces')+' este mes</span></div></div>';
    }).join('')+'</div></section>';
  }
  var bien = con.filter(function(a){ return a.cls==="bien"; }).sort(function(a, b){ return b.C-a.C; }).slice(0, 5);
  if(bien.length){
    h += '<section class="card"><h3>Dónde ya vives con propósito</h3><p class="sub">Aquí lo que haces tiene sentido para ti. Cuídalo.</p><div class="fz-res-list">'+
      bien.map(function(a){ return '<div class="fz-res is-fort"><div class="fz-res-top"><b>'+esc(a.n)+'</b><span>'+fzNum(a.C)+'</span></div></div>'; }).join('')+'</div></section>';
  }
  if(R.intT){
    var pi = R.intS/R.intT;
    h += '<section class="card"><h3>Intenciones cumplidas</h3><p class="sub">De las intenciones que revisaste este mes, cumpliste el <b>'+Math.round(pi*100)+' %</b>.</p>'+
      '<div class="em-meter"><i style="width:'+(pi*100)+'%;background:var(--accent)"></i></div>'+
      '<p class="sub">'+(pi>=.7 ? 'Haces lo que te propones. Así se construye un propósito.' : 'Prueba con intenciones más pequeñas y concretas: es más fácil cumplirlas.')+'</p></section>';
  }
  var usadas = {}; mem.logs.forEach(function(l){ if(fzDaysAgo(l.date, hoy)<30) (l.areas||[]).forEach(function(i){ usadas[i.id] = 1; }); });
  var olv = R.areas.filter(function(a){ return !usadas[a.id] && !a.noPri; });
  if(olv.length && olv.length<12) h += '<section class="card"><h3>Áreas olvidadas este mes</h3><p class="sub">No aparecen en tus registros. ¿Es una elección o un descuido?</p><div class="fz-tags">'+olv.map(function(a){ return '<span class="fz-tag is-conf">'+esc(a.n)+'</span>'; }).join('')+'</div></section>';
  return h;
}

/* ---- Pintar y conectar ---- */
function renderPropositoDiario(){
  var view = ppView(), head = ppHeadHTML(view);
  function wireHead(){ wireSubnavDropdowns(); wireDiarioModuleTabs(renderPropositoDiario); wireFzDropdown(); }
  if(view==="comunidad"){
    $("#main").innerHTML = head + diarioModuleComunidadHTML("proposito");
    wireHead(); wireDiarioModuleComunidad("proposito","Propósito",renderPropositoDiario);
    return;
  }
  if(view==="actividades"){
    if(!state.icpMeditationCountsLoaded){
      $("#main").innerHTML = head + loadingOrStuckCard("Meditaciones", true); wireHead();
      setTimeout(function(){ if(state.activeTab==="diario" && state.diarioSubtab==="proposito" && ppView()==="actividades") renderPropositoDiario(); }, 1500);
      return;
    }
    diarioMedActividades(head, PROPOSITO_MEDITACIONES(), PROPOSITO_MEDITACION_VIDEO(), wireHead, ppRerender, "proposito", ppView);
    return;
  }
  if(view!=="descripcion" && !state.propositoModLoaded){
    var el = state.subscribeStartedAt ? (Date.now()-state.subscribeStartedAt) : 0;
    $("#main").innerHTML = head + loadingOrStuckCard("Propósito", el<=10000); wireHead();
    var rb = $('#retry-db-load'); if(rb) rb.addEventListener('click', function(){ initDb(); });
    if(el<=10000) setTimeout(function(){ if(state.activeTab==="diario" && state.diarioSubtab==="proposito" && !state.propositoModLoaded) renderPropositoDiario(); }, 1500);
    return;
  }
  if(view==="inicio"){
    $("#main").innerHTML = head + ppInicioHTML();
    wireHead(); wireDiarioInicioCarousels();
    return;
  }
  if(view!=="resultados") ppUi().colEd = null;
  var body = view==="descripcion" ? ppDescripcionHTML() : view==="registro" ? ppRegistroHTML() : view==="areas" ? ppAreasHTML() : view==="resultados" ? ppResultadosHTML() : ppHoyHTML();
  $("#main").innerHTML = head + '<div class="val-page fz-page pp-page is-'+view+'">'+body+'</div>';
  wireHead(); wirePropositoMod();
}
function ppSyncDraft(){
  var U = ppUi(), wz = document.getElementById('pp-wz'); if(wz && U.ed) U.ed.draft = wz.value;
  var ar = document.getElementById('pp-wzarea'); if(ar && U.ed) U.ed.area = ar.value || null;
}
function ppRerender(focusSel){
  var y = window.scrollY;
  renderPropositoDiario();
  tvScrollNow(y);
  if(focusSel){ var f = document.querySelector(focusSel); if(f) try{ f.focus({preventScroll:true}); }catch(x){} }
}
function ppGuardarPaso(){
  var U = ppUi(), ed = U.ed, mem = ppMem(), st = PP_MSTEP[ed.step], wz = document.getElementById('pp-wz'), v = ((wz && wz.value) || "").trim();
  if(!v){ tvToast(ed.step===0 ? "Escribe la experiencia que quieres vivir" : ed.step===1 ? "Define tu crecimiento para continuar" : "Escribe tu contribución"); return; }
  var x = ed.id ? ppFind(ed.id) : null;
  if(ed.step>0 && !ppPasoListo(x, ed.step)){ tvToast("Completa antes el paso anterior"); return; }
  if(!x){ x = {id:"x"+Date.now(), e:v, c:"", a:"", acc:[], caps:[], area:null, estado:1, creado:ppNowISO(), log:[]}; ppLogCh(x, "e", "creado", null, v); mem.mapa.push(x); ed.id = x.id; }
  else if(x[st.k]!==v){ ppLogCh(x, st.k, x[st.k] ? "editado" : "creado", x[st.k]||null, v); x[st.k] = v; }
  if(ed.step===1 && ed.caps!=null){ var nu = ed.caps.slice(), an = (x.caps||[]).slice(); if(nu.slice().sort().join()!==an.slice().sort().join()){ ppLogCh(x, "caps", "cambiado", an, nu); x.caps = nu; } }
  if(ed.step===0){ var arEl = document.getElementById('pp-wzarea'), ar = (arEl && arEl.value) || null; if(ar!==x.area){ if(x.log.length>1 || ed.modo==="editar") ppLogCh(x, "area", "cambiado", x.area, ar); x.area = ar; } }
  ppPersist(); ed.draft = null; ed.caps = null; delete ed.area;
  if(ed.modo==="nuevo" && ed.step<2){ ed.step++; tvToast(ed.step===1 ? "Ahora, ¿en quién debes convertirte?" : "Último paso: tu contribución"); renderPropositoDiario(); window.scrollTo(0, 0); return; }
  if(ed.modo==="editar"){ tvToast("Cambios guardados", "ok"); U.ed = null; renderPropositoDiario(); window.scrollTo(0, 0); return; }
  U.recien = ed.id; U.ed = null; tvToast("¡Tu experiencia está completa!", "ok");
  state.diarioModuleViewBySubtab["diarioSubtab:proposito"] = "resultados";
  renderPropositoDiario();
  setTimeout(function(){ var r = document.getElementById("pp-row-"+U.recien); if(r) r.scrollIntoView({behavior:"smooth", block:"center"}); }, 60);
}
function ppAct(a, b, c){
  var mem = ppMem(), ck = ppCk(), U = ppUi(), sel = '[data-pp="'+[a, b, c].filter(function(x){ return x!==undefined; }).join(':')+'"]', x;
  ppSyncDraft();
  switch(a){
    case "tog":
      ck.q = ""; var i = ck.sel.indexOf(b);
      if(i>=0){ ck.sel.splice(i, 1); delete ck.d[b]; } else if(ck.sel.length<2) ck.sel.push(b);
      break;
    case "all": ck.all = b==="1"; break;
    case "m": (ck.d[b] = ck.d[b] || {t:""}).m = c; break;
    case "a": case "e": (ck.d[b] = ck.d[b] || {t:""})[a] = +c; break;
    case "ans":
      var lg = mem.logs.find(function(l){ return l.date===b; });
      if(lg && lg.intent){ lg.intent.v = +c; ppPersist(); tvToast(+c===1 ? "¡Bien hecho!" : +c===2 ? "Algo es algo" : "Mañana es otra oportunidad", "ok"); }
      break;
    case "edit":
      var l = mem.logs.find(function(y){ return y.date===fzToday(); }); if(!l) break;
      state.ppCk = ck = ppCkNew(); ck.editing = true; ck.intent = l.intent ? l.intent.t : "";
      ck.sel = l.areas.map(function(y){ return y.id; });
      l.areas.forEach(function(y){ ck.d[y.id] = {t:y.t||"", m:y.m, a:y.a, e:y.e}; });
      break;
    case "save":
      if(!ck.sel.length || !ck.sel.every(function(id){ var d = ck.d[id]; return d && d.m && d.a && d.e; })) return;
      var hoy = fzToday(), prev = mem.logs.find(function(y){ return y.date===hoy; }), t = String(ck.intent||"").trim();
      mem.logs = mem.logs.filter(function(y){ return y.date!==hoy; });
      mem.logs.push({date:hoy, areas:ck.sel.map(function(id){ var d = ck.d[id]; return {id:id, t:String(d.t||"").trim(), m:d.m, a:d.a, e:d.e}; }),
        intent: t ? {t:t, v:(prev && prev.intent && prev.intent.t===t) ? prev.intent.v : null} : null});
      mem.logs.sort(function(p, q){ return p.date<q.date ? -1 : p.date>q.date ? 1 : 0; });
      ppPersist(); state.ppCk = ppCkNew(); tvToast("Registro guardado", "ok");
      renderPropositoDiario(); window.scrollTo(0, 0); return;
    case "paso": ppGuardarPaso(); return;
    case "edclose": U.ed = null; break;
    case "capwz":
      var xx = U.ed && U.ed.id ? ppFind(U.ed.id) : null, cur = (U.ed.caps!=null ? U.ed.caps : ((xx && xx.caps) || [])).slice(), k = cur.indexOf(b);
      if(k>=0) cur.splice(k, 1); else cur.push(b); U.ed.caps = cur; break;
    case "capr":
      x = ppFind(b); if(!x) break; x.caps = x.caps||[]; var j = x.caps.indexOf(c);
      if(j>=0){ x.caps.splice(j, 1); ppLogCh(x, "caps", "quitada", null, c); } else { x.caps.push(c); ppLogCh(x, "caps", "añadida", null, c); }
      ppPersist(); break;
    case "addacc":
      x = ppFind(b); var inp = document.getElementById(c), tt = ((inp && inp.value) || "").trim(); if(!x || !tt) return;
      x.acc.push({id:"a"+Date.now(), t:tt, ok:false}); ppLogCh(x, "accion", "añadida", null, tt); ppPersist();
      ppRerender('#'+c); return;
    case "delacc":
      x = ppFind(b); if(!x) break; var ac = x.acc.find(function(z){ return z.id===c; }); if(!ac) break;
      x.acc = x.acc.filter(function(z){ return z.id!==c; }); ppLogCh(x, "accion", "eliminada", null, ac.t); ppPersist(); break;
    case "est":
      x = ppFind(b); var e = +c; if(!x || x.estado===e) break; ppLogCh(x, "estado", "cambiado", x.estado, e); x.estado = e; ppPersist(); if(e===3) tvToast("¡Experiencia lograda!", "ok"); break;
    case "delexp":
      if(U.delPend!==b){ U.delPend = b; break; }
      mem.mapa = mem.mapa.filter(function(y){ return y.id!==b; }); U.delPend = null; ppPersist(); tvToast("Experiencia eliminada"); break;
    case "tcap": U.capOpen[b] = !U.capOpen[b]; break;
    case "tacc": U.accOpen[b] = !U.accOpen[b]; break;
    case "thist": U.histOpen[b] = !U.histOpen[b]; break;
    case "celled": U.colEd = {id:b, k:c}; ppRerender('#pp-ce-'+b+'-'+c); return;
    case "cellcancel": U.colEd = null; break;
    case "cellsave":
      x = ppFind(b); var ta = document.getElementById('pp-ce-'+b+'-'+c), v = ((ta && ta.value) || "").trim(), si = PP_MSTEP.findIndex(function(s){ return s.k===c; });
      if(!x) break;
      if(!v){ tvToast("Este campo no puede quedar vacío"); return; }
      if(!ppPasoListo(x, si)){ tvToast("Completa antes el paso anterior"); return; }
      if(x[c]!==v){ ppLogCh(x, c, x[c] ? "editado" : "creado", x[c]||null, v); x[c] = v; ppPersist(); tvToast("Cambio guardado", "ok"); }
      U.colEd = null; break;
    case "fsave": var fr = document.getElementById('pp-frase'); mem.proposito = ((fr && fr.value) || "").trim(); ppPersist(); tvToast("Frase guardada", "ok"); break;
    case "fsug": var fr2 = document.getElementById('pp-frase'); if(fr2) fr2.value = ppFrase(ppCompute()); return;
    case "sort": state.ppSort = b; break;
  }
  ppRerender(sel);
}
function wirePropositoMod(){
  var root = document.querySelector('.pp-page'); if(!root) return;
  root.querySelectorAll('[data-pp]').forEach(function(btn){ btn.addEventListener('click', function(){
    var p = btn.getAttribute('data-pp').split(':'); ppAct(p[0], p[1], p[2]);
  }); });
  root.querySelectorAll('[data-pp-acc-tog]').forEach(function(cb){ cb.addEventListener('change', function(){
    var p = cb.getAttribute('data-pp-acc-tog').split(':'), x = ppFind(p[0]); if(!x) return;
    var a = x.acc.find(function(z){ return z.id===p[1]; }); if(!a) return;
    ppSyncDraft(); a.ok = cb.checked; ppLogCh(x, "accion", a.ok ? "completada" : "marcada como pendiente", null, a.t); ppPersist(); if(a.ok) tvToast("¡Un paso más!", "ok"); ppRerender();
  }); });
  root.querySelectorAll('[data-pp-acc-inp]').forEach(function(inp){ inp.addEventListener('keydown', function(ev){ if(ev.key==="Enter"){ ev.preventDefault(); ppAct("addacc", inp.getAttribute('data-pp-acc-inp'), inp.id); } }); });
  var q = root.querySelector('#pp-q');
  if(q) q.addEventListener('input', function(){
    ppCk().q = q.value;
    var box = document.getElementById('pp-chips-box'); if(box){ box.innerHTML = ppChipsListHTML(); box.querySelectorAll('[data-pp]').forEach(function(btn){ btn.addEventListener('click', function(){ var p = btn.getAttribute('data-pp').split(':'); ppAct(p[0], p[1], p[2]); }); }); }
  });
  root.querySelectorAll('[data-pp-t]').forEach(function(inp){ inp.addEventListener('input', function(){ var id = inp.getAttribute('data-pp-t'); (ppCk().d[id] = ppCk().d[id] || {t:""}).t = inp.value; }); });
  var it = root.querySelector('#pp-intent'); if(it) it.addEventListener('input', function(){ ppCk().intent = it.value; });
  root.querySelectorAll('[data-pp-intent]').forEach(function(inp){
    inp.addEventListener('input', function(){ ppMem().intents[inp.getAttribute('data-pp-intent')] = inp.value; ppPersistSoon(); });
    inp.addEventListener('change', function(){ tvToast("Plan guardado", "ok"); });
  });
}
function ppLogradasCount(){ return ppMem().mapa.filter(function(x){ return x.estado===3; }).length; }


/* ---------- Router / main render ---------- */
function renderDiario(){
  switch(state.diarioSubtab){
    case "gratitud": renderGratitud(); break;
    case "creencias": renderDiarioCreencias(); break;
    case "pensamientos": renderDiarioPensamientos(); break;
    case "emociones": renderEmociones(); break;
    case "perdon": renderPerdon(); break;
    case "mapaVida": renderMapaVidaDiario(); break;
    case "visualizacion": renderVisualizacion(); break;
    case "valores": renderValoresDiario(); break;
    case "capacidades": renderCapacidadesDiario(); break;
    case "proposito": renderPropositoDiario(); break;
    case "inicio": renderDiarioInicio(); break;
    default: renderAbundancia();
  }
}

/* ================= TAREAS DIARIAS: EMOCIONES ================= */
function emotionsByLabel(list){
  var m={};
  list.forEach(function(e){ var k=(e.emocion||"").trim(); if(!k) return; m[k]=(m[k]||0)+1; });
  return m;
}
var EMOCIONES_NEG_OPCIONES = ["Rabia","Tristeza","Decepción","Frustración","Miedo","Humillación","Resentimiento","Culpa","Ansiedad","Vergüenza"];
var EMOCIONES_POS_OPCIONES = ["Alegría","Gratitud","Calma","Entusiasmo","Orgullo","Amor","Esperanza","Satisfacción","Curiosidad","Serenidad"];
function emocionesHeadHTML(){
  var view = diarioModuleView();
  return '<div class="card icp-greeting-card">'+
    '<div class="row between" style="align-items:flex-start;gap:14px;">'+
      '<div><h1 class="icp-greeting-title">Hola, '+esc(profileDisplayName())+'</h1>'+
        '<p class="sub" style="margin:6px 0 0;">Bienvenido a tus emociones.</p></div>'+
      '<div class="row" style="gap:8px;align-items:center;flex:none;">'+
        '<button type="button" class="icp-head-cta-info icp-comunidad-btn" data-diario-module-tab="comunidad" aria-label="Comunidad" title="Comunidad">'+iconSVG('users',14)+'</button>'+
        '<span class="icp-streak-pill">'+iconSVG('flame',14)+'<span>'+tvDaysLabel(diarioStreakDays())+' de racha</span></span>'+
      '</div>'+
    '</div>'+
    '<div class="text-tabs" style="padding:0;margin-top:18px;">'+
      '<button type="button" class="text-tab'+(view==="actividad"?' active':'')+'" data-diario-module-tab="actividad">Actividad</button>'+
    '</div>'+
  '</div>';
}
function renderEmocionesLegacy(){
  var emTitle = emocionesHeadHTML();
  if(diarioModuleView()==="comunidad"){
    $("#main").innerHTML = emTitle + diarioModuleComunidadHTML("emociones");
    wireSubnavDropdowns();
    wireDiarioModuleTabs(renderEmociones);
    wireDiarioModuleComunidad("emociones","Emociones",renderEmociones);
    return;
  }
  if(!state.emotionsLoaded){
    var elapsedE = state.subscribeStartedAt ? (Date.now()-state.subscribeStartedAt) : 0;
    $("#main").innerHTML = emTitle + loadingOrStuckCard("Emociones", elapsedE<=10000);
    wireSubnavDropdowns();
    wireDiarioModuleTabs(renderEmociones);
    var rbE = $('#retry-db-load'); if(rbE) rbE.addEventListener('click', function(){ initDb(); });
    if(elapsedE<=10000) setTimeout(function(){ if(state.activeTab==="diario" && state.diarioSubtab==="emociones" && !state.emotionsLoaded) renderEmociones(); }, 2000);
    return;
  }
  var tipo = state.emNewTipo==="negativa" ? "negativa" : "positiva";
  var opciones = tipo==="negativa" ? EMOCIONES_NEG_OPCIONES : EMOCIONES_POS_OPCIONES;
  var html = emTitle;
  html += '<div class="card"><h2>Registrar una emoción</h2>'+
    '<div class="stack">'+
      '<label class="field" style="display:block;">¿Qué te pasó?<textarea id="em-new-situacion" style="min-height:60px;width:100%;"></textarea></label>'+
      '<div><span class="sub" style="display:block;margin-bottom:6px;">¿Emoción negativa o positiva?</span>'+
        '<div class="row" style="gap:8px;">'+
          '<button type="button" class="chip-btn'+(tipo==="positiva"?' active':'')+'" data-em-tipo="positiva">Positiva</button>'+
          '<button type="button" class="chip-btn'+(tipo==="negativa"?' active':'')+'" data-em-tipo="negativa">Negativa</button>'+
        '</div>'+
      '</div>'+
      '<label class="field" style="display:block;">¿Qué emoción generó?'+
        '<select id="em-new-emocion" style="width:100%;">'+opciones.map(function(o){ return '<option>'+esc(o)+'</option>'; }).join('')+'</select>'+
      '</label>'+
      '<div class="row between" style="gap:10px;align-items:center;"><span style="font-size:12px;color:var(--muted);flex:none;">Intensidad</span><input type="range" min="1" max="10" value="5" id="em-new-int"><span class="v mono" id="em-new-int-out" style="width:20px;text-align:right;">5</span></div>'+
      '<button type="button" class="btn primary" id="em-add">Registrar</button>'+
    '</div>'+
  '</div>';

  var list = state.emotions.slice().sort(function(a,b){ return (b.datetime||"").localeCompare(a.datetime||""); });
  if(list.length){
    var byEmo = emotionsByLabel(list);
    var sorted = Object.keys(byEmo).sort(function(a,b){return byEmo[b]-byEmo[a];});
    html += '<div class="card"><h2>Emociones más frecuentes</h2>'+
      sorted.slice(0,8).map(function(k){
        var count=byEmo[k]; var pct=Math.round(count/list.length*100);
        return '<div style="margin-bottom:8px;"><div class="row between" style="margin-bottom:4px;"><span style="font-size:13px;">'+esc(k)+'</span><span class="mono" style="font-size:12px;color:var(--muted);">'+count+' · '+pct+'%</span></div><div class="progress"><span style="width:'+pct+'%;"></span></div></div>';
      }).join('')+
    '</div>';
  }

  $("#main").innerHTML = html;
  wireSubnavDropdowns();
  wireDiarioModuleTabs(renderEmociones);
  wireEmociones();
}
function wireEmociones(){
  var intInp = $('#em-new-int'); if(intInp) intInp.addEventListener('input', function(){ $('#em-new-int-out').textContent=this.value; });
  $all('[data-em-tipo]').forEach(function(btn){
    btn.addEventListener('click', function(){ state.emNewTipo = btn.getAttribute('data-em-tipo'); renderEmociones(); });
  });
  var addBtn = $('#em-add');
  if(addBtn) addBtn.addEventListener('click', function(){
    var sitInp=$('#em-new-situacion'); var sit=sitInp.value.trim();
    var emoSel=$('#em-new-emocion'); var emo=emoSel.value;
    var tipo = state.emNewTipo==="negativa" ? "negativa" : "positiva";
    var intensidad = parseInt($('#em-new-int').value,10);
    var now = new Date();
    var datetime = toISO(now)+"T"+pad(now.getHours())+":"+pad(now.getMinutes());
    var id = "emo_"+Date.now()+"_"+Math.floor(Math.random()*999);
    var log = [{date:todayISO(), value:intensidad}];
    var e = {id:id, situacion:sit, emocion:emo, tipo:tipo, intensidad:intensidad, datetime:datetime, log:log};
    state.emotions.push(e);
    if(state.db) uColl("emotions").doc(id).set({situacion:sit,emocion:emo,tipo:tipo,intensidad:intensidad,datetime:datetime,log:log}).catch(function(err){console.error(err);});
    gamAward("registro_emocion_"+id, gamXpValue("registro_emocion"), "Emoción registrada", "activity");
    gamChallengesRefresh();
    renderEmociones();
  });
}

/* =====================================================================
   Tareas diarias → Emociones: modelo de gestión emocional (v1.0)
   30 emociones en 8 familias y 14 estrategias (10 recomendables, 4 de riesgo). Cada día se nombran
   1–2 emociones, qué se hizo con ellas y cómo fue; «Mi historia» añade evidencias que no caducan.
   Gestión de un registro = 50 % cómo quedó + 50 % si actuó como quería (−1 con estrategia de riesgo).
   Motor del paquete «the-value-emociones». Datos (privados): config/emociones =
   {logs:[{date,emos:[{id,i,s,a,c}],prop}], hist:{scan:{id:0-4},moments:[{id,date,k,t,emo,estr}]}, intents:{id:texto}, updatedAt}.
   Los id son los del catálogo: no cambiarlos (los datos guardados dependen de ellos).
   ===================================================================== */
var EM_TABS = [{id:"inicio", label:"Inicio"}, {id:"descripcion", label:"Descripción"}, {id:"actividades", label:"Meditaciones"}, {id:"test", label:"Test"}, {id:"historia", label:"Registro"}, {id:"hoy", label:"Tareas diarias"}, {id:"emociones", label:"Mis emociones"}, {id:"resultados", label:"Resultados"}];
var EM_ANALISIS = ["emociones", "resultados"];
var EM_FAMS = {"ale": {"n": "Alegría y bienestar", "col": "#2f6f62"}, "tri": {"n": "Tristeza", "col": "#4a6a9c"}, "mie": {"n": "Miedo", "col": "#6a5a9e"}, "enf": {"n": "Enfado", "col": "#b5652a"}, "rec": {"n": "Rechazo", "col": "#7a7a4a"}, "aut": {"n": "Emociones sobre uno mismo", "col": "#9c4a6a"}, "sor": {"n": "Sorpresa y desconcierto", "col": "#4f7f8f"}, "apa": {"n": "Apagado", "col": "#8a7f70"}};
var EM_EMOS = [{"id": "alegria", "f": "ale", "n": "Alegría", "v": "+", "act": "alta", "def": "Sensación agradable cuando algo sale bien o te importa.", "msg": "Esto es bueno para ti: repítelo y compártelo.", "cuerpo": "Energía, sonrisa, ligereza en el pecho.", "conf": "Euforia: la alegría deja pensar con claridad; la euforia puede hacerte perder el juicio.", "ayuda": "Te conecta con otros y te da energía.", "dana": "Cuando la buscas a toda costa o te impide ver riesgos.", "g": "Detente 20 segundos a saborearla y cuéntasela a alguien."}, {"id": "entusiasmo", "f": "ale", "n": "Entusiasmo", "v": "+", "act": "alta", "def": "Ganas intensas de hacer algo que te ilusiona.", "msg": "Aquí hay algo que te importa y quieres perseguir.", "cuerpo": "Inquietud agradable, ganas de moverte, pensamiento rápido.", "conf": "Ansiedad: activan el cuerpo igual, pero el entusiasmo mira a lo que ganas y la ansiedad a lo que temes.", "ayuda": "Te impulsa a empezar.", "dana": "Cuando te comprometes a más de lo que puedes cumplir.", "g": "Antes de prometer, anota el primer paso concreto y cuándo lo harás."}, {"id": "orgullo", "f": "ale", "n": "Orgullo", "v": "+", "act": "media", "def": "Satisfacción por algo que has logrado o por quién eres.", "msg": "Has hecho algo valioso: reconócelo.", "cuerpo": "Pecho abierto, postura erguida.", "conf": "Soberbia: el orgullo sano reconoce el logro; la soberbia se pone por encima de otros.", "ayuda": "Refuerza tu confianza y tu esfuerzo.", "dana": "Cuando te impide reconocer errores o pedir ayuda.", "g": "Nombra qué hiciste tú para lograrlo y a quién más se lo debes."}, {"id": "gratitud", "f": "ale", "n": "Gratitud", "v": "+", "act": "baja", "def": "Reconocer algo bueno que has recibido.", "msg": "Alguien o algo te ha aportado: valóralo.", "cuerpo": "Calidez, calma, ganas de acercarte.", "conf": "Deuda: agradecer no obliga a devolver.", "ayuda": "Fortalece tus relaciones y tu bienestar.", "dana": "Casi nunca; solo si la usas para callar lo que te molesta.", "g": "Dilo en voz alta o por escrito a quien corresponda."}, {"id": "serenidad", "f": "ale", "n": "Calma", "v": "+", "act": "baja", "def": "Estado tranquilo en el que no falta ni sobra nada.", "msg": "Estás a salvo: puedes descansar.", "cuerpo": "Respiración lenta, músculos relajados.", "conf": "Apatía: la calma está presente; la apatía está desconectada.", "ayuda": "Te recupera y te deja pensar con claridad.", "dana": "Cuando la usas para no afrontar algo que pide acción.", "g": "Fíjate en qué la ha traído para poder volver a ello."}, {"id": "ternura", "f": "ale", "n": "Amor y ternura", "v": "+", "act": "media", "def": "Afecto y deseo de cuidar a alguien.", "msg": "Esta persona te importa.", "cuerpo": "Calidez, ganas de abrazar o proteger.", "conf": "Dependencia: el amor cuida; la dependencia necesita.", "ayuda": "Crea vínculos y seguridad.", "dana": "Cuando te olvidas de ti por cuidar a otros.", "g": "Exprésalo hoy con un gesto concreto."}, {"id": "esperanza", "f": "ale", "n": "Esperanza", "v": "+", "act": "media", "def": "Confianza en que algo bueno puede llegar.", "msg": "Hay un camino posible: sigue.", "cuerpo": "Alivio, ligereza, ganas de seguir.", "conf": "Ilusión ingenua: la esperanza actúa; la ilusión solo espera.", "ayuda": "Te sostiene en los momentos difíciles.", "dana": "Cuando te hace ignorar señales claras.", "g": "Convierte la esperanza en un paso concreto que dependa de ti."}, {"id": "tristeza", "f": "tri", "n": "Tristeza", "v": "-", "act": "baja", "def": "Dolor por una pérdida o por algo que no salió como querías.", "msg": "Has perdido algo que te importaba: necesitas tiempo y apoyo.", "cuerpo": "Pesadez, nudo en la garganta, ganas de llorar, poca energía.", "conf": "Depresión: la tristeza pasa y tiene motivo; si dura semanas y lo apaga todo, consulta a un profesional.", "ayuda": "Te permite despedirte, pedir apoyo y valorar lo perdido.", "dana": "Cuando te aíslas o le das vueltas sin parar.", "g": "Permítete sentirla y cuéntaselo a alguien de confianza."}, {"id": "decepcion", "f": "tri", "n": "Decepción", "v": "-", "act": "baja", "def": "Malestar cuando algo o alguien no cumple lo que esperabas.", "msg": "Tus expectativas y la realidad no coinciden: revísalas.", "cuerpo": "Bajón repentino, desgana.", "conf": "Enfado: la decepción mira a lo que esperabas; el enfado, a un culpable.", "ayuda": "Sirve para ajustar expectativas.", "dana": "Cuando generalizas: «nunca sale nada bien».", "g": "Pregúntate qué esperabas exactamente y si era realista; luego decide qué pides."}, {"id": "soledad", "f": "tri", "n": "Soledad", "v": "-", "act": "baja", "def": "Sentir que te falta conexión con otros.", "msg": "Necesitas vínculo: busca a alguien.", "cuerpo": "Vacío, frío, desgana.", "conf": "Estar solo: puedes estar acompañado y sentirte solo, o solo y estar bien.", "ayuda": "Te empuja a buscar relaciones.", "dana": "Cuando te encierras más para no molestar.", "g": "Escribe hoy a una persona con la que te apetecería hablar."}, {"id": "nostalgia", "f": "tri", "n": "Nostalgia", "v": "-", "act": "baja", "def": "Echar de menos algo del pasado, con mezcla de dulzura y pena.", "msg": "Aquello fue valioso para ti.", "cuerpo": "Calidez y pena a la vez.", "conf": "Tristeza: la nostalgia tiene dulzura; la tristeza, solo pérdida.", "ayuda": "Te conecta con tu historia y con lo que valoras.", "dana": "Cuando vives más en el pasado que en el presente.", "g": "Pregúntate qué de aquello puedes traer a tu vida de hoy."}, {"id": "desanimo", "f": "tri", "n": "Desánimo", "v": "-", "act": "baja", "def": "Pérdida de ganas y de fuerza para seguir.", "msg": "Lo que haces no te está funcionando o estás agotado.", "cuerpo": "Cansancio, todo cuesta más.", "conf": "Pereza: el desánimo nace de la frustración o el agotamiento, no de la falta de interés.", "ayuda": "Te avisa de que necesitas descanso o cambiar de estrategia.", "dana": "Cuando te lleva a abandonar lo que te importa.", "g": "Haz la versión más pequeña posible de la tarea, solo cinco minutos."}, {"id": "miedo", "f": "mie", "n": "Miedo", "v": "-", "act": "alta", "def": "Reacción ante un peligro real o percibido.", "msg": "Hay algo que puede dañarte: protégete.", "cuerpo": "Corazón acelerado, tensión, ganas de huir o quedarte paralizado.", "conf": "Ansiedad: el miedo responde a un peligro presente; la ansiedad, a uno que imaginas.", "ayuda": "Te protege y te hace prudente.", "dana": "Cuando el peligro no es real o te impide hacer lo que importa.", "g": "Pregúntate cuál es el peligro real y qué puedes hacer ahora."}, {"id": "ansiedad", "f": "mie", "n": "Ansiedad y preocupación", "v": "-", "act": "alta", "def": "Inquietud por algo que podría pasar.", "msg": "Algo te importa y no lo controlas del todo.", "cuerpo": "Tensión, respiración rápida, mente acelerada, dificultad para dormir.", "conf": "Miedo: ver arriba.", "ayuda": "Te prepara para lo que viene.", "dana": "Cuando se vuelve constante o te paraliza.", "g": "Escribe la preocupación, separa lo que depende de ti y da un paso sobre eso."}, {"id": "inseguridad", "f": "mie", "n": "Inseguridad", "v": "-", "act": "media", "def": "Duda sobre tu valor o tu capacidad.", "msg": "Te enfrentas a algo nuevo o importante.", "cuerpo": "Encogerte, voz baja, evitar miradas.", "conf": "Humildad: la humildad se ve con realismo; la inseguridad se ve de menos.", "ayuda": "Te hace prepararte mejor.", "dana": "Cuando te impide intentarlo.", "g": "Recuerda una vez que lo lograste en algo parecido."}, {"id": "agobio", "f": "mie", "n": "Agobio y estrés", "v": "-", "act": "alta", "def": "Sentir que lo que tienes que hacer supera lo que puedes.", "msg": "Tienes más carga que recursos: hay que priorizar.", "cuerpo": "Presión en el pecho, prisa, irritabilidad, cansancio.", "conf": "Ansiedad: el agobio viene de la carga real; la ansiedad, de lo que podría pasar.", "ayuda": "Te avisa de que algo tiene que cambiar.", "dana": "Cuando se vuelve tu estado normal.", "g": "Haz una lista y elige las tres cosas que de verdad importan hoy."}, {"id": "enfado", "f": "enf", "n": "Enfado", "v": "-", "act": "alta", "def": "Reacción ante algo que sientes injusto o que bloquea lo que quieres.", "msg": "Se ha cruzado un límite: defiéndelo.", "cuerpo": "Calor, mandíbula tensa, puños apretados, ganas de atacar.", "conf": "Agresividad: el enfado es la emoción; la agresividad, una forma de actuarla.", "ayuda": "Te da energía para poner límites y defender lo justo.", "dana": "Cuando hieres a otros o decides en caliente.", "g": "Haz una pausa de 90 segundos y luego di lo que necesitas sin atacar."}, {"id": "frustracion", "f": "enf", "n": "Frustración", "v": "-", "act": "alta", "def": "Malestar cuando algo te impide conseguir lo que quieres.", "msg": "Este camino no funciona: busca otro.", "cuerpo": "Tensión, impaciencia, suspiros.", "conf": "Enfado: la frustración es con la situación; el enfado suele tener un culpable.", "ayuda": "Te empuja a buscar otra solución.", "dana": "Cuando te hace abandonar o pagarlo con otros.", "g": "Para, nombra el obstáculo y piensa en otra forma de intentarlo."}, {"id": "irritacion", "f": "enf", "n": "Irritación", "v": "-", "act": "media", "def": "Enfado leve y continuo por pequeñas molestias.", "msg": "Estás cansado o algo te molesta más de lo que crees.", "cuerpo": "Tensión, poca paciencia, respuestas bruscas.", "conf": "Enfado: la irritación es baja y se acumula; el enfado es más intenso y concreto.", "ayuda": "Te avisa de cansancio o de pequeños límites.", "dana": "Cuando la descargas con quien no tiene la culpa.", "g": "Revisa si has dormido, comido y descansado: muchas veces viene de ahí."}, {"id": "resentimiento", "f": "enf", "n": "Resentimiento", "v": "-", "act": "media", "def": "Enfado guardado por un daño del pasado.", "msg": "Hay una herida que no se ha cerrado.", "cuerpo": "Amargura, tensión al recordar.", "conf": "Enfado: el enfado es del presente; el resentimiento, del pasado que vuelve.", "ayuda": "Te recuerda qué no quieres volver a permitir.", "dana": "Cuando te ata al pasado y amarga tus relaciones.", "g": "Decide si hablarlo con la persona o escribir lo que te dolió y soltarlo."}, {"id": "celos", "f": "enf", "n": "Celos", "v": "-", "act": "alta", "def": "Miedo a perder a alguien importante en favor de otra persona.", "msg": "Esta relación te importa y te sientes inseguro en ella.", "cuerpo": "Nudo en el estómago, estar en alerta.", "conf": "Envidia: los celos temen perder lo que tienes; la envidia desea lo que tiene otro.", "ayuda": "Te muestran lo que valoras.", "dana": "Cuando controlas o desconfías sin motivo.", "g": "Habla de lo que necesitas para sentirte seguro, sin acusar."}, {"id": "asco", "f": "rec", "n": "Asco y rechazo", "v": "-", "act": "media", "def": "Rechazo hacia algo que sientes dañino, sucio o inaceptable.", "msg": "Esto puede hacerte daño: aléjate.", "cuerpo": "Náusea, ganas de apartarte, arrugar la nariz.", "conf": "Desprecio: el asco rechaza algo; el desprecio, a una persona.", "ayuda": "Te protege de lo dañino, también en lo moral.", "dana": "Cuando lo diriges a personas o grupos.", "g": "Pregúntate si lo que rechazas es dañino de verdad o solo distinto."}, {"id": "desprecio", "f": "rec", "n": "Desprecio", "v": "-", "act": "media", "def": "Sentirte por encima de alguien y rechazarlo.", "msg": "Crees que alguien no está a la altura.", "cuerpo": "Media sonrisa, mirar por encima.", "conf": "Enfado: el enfado busca cambiar algo; el desprecio rompe la relación.", "ayuda": "Pocas veces; puede señalar valores que te importan.", "dana": "Rompe la confianza en las relaciones.", "g": "Busca qué necesidad tuya no está cubierta y dila como una petición."}, {"id": "verguenza", "f": "aut", "n": "Vergüenza", "v": "-", "act": "media", "def": "Sentir que hay algo malo en ti y que otros lo ven.", "msg": "Temes perder tu lugar ante los demás.", "cuerpo": "Calor en la cara, ganas de esconderte, mirada baja.", "conf": "Culpa: la culpa dice «hice algo mal»; la vergüenza, «soy malo».", "ayuda": "Te hace cuidar normas y relaciones.", "dana": "Cuando te hace esconderte o atacar.", "g": "Háblalo con alguien de confianza: compartida, suele pesar menos."}, {"id": "culpa", "f": "aut", "n": "Culpa", "v": "-", "act": "media", "def": "Malestar por algo que hiciste y que dañó a alguien o a tus valores.", "msg": "Has actuado contra lo que valoras: repáralo.", "cuerpo": "Peso, inquietud, ganas de arreglarlo.", "conf": "Vergüenza: ver arriba.", "ayuda": "Te impulsa a reparar y aprender.", "dana": "Cuando es excesiva o por cosas que no dependen de ti.", "g": "Pide perdón o repara lo que puedas, y luego suéltala."}, {"id": "envidia", "f": "aut", "n": "Envidia", "v": "-", "act": "media", "def": "Malestar por algo que otro tiene y tú deseas.", "msg": "Eso que ves en otro es algo que quieres para ti.", "cuerpo": "Tensión, comparación constante.", "conf": "Celos: ver arriba.", "ayuda": "Te muestra lo que deseas y puede motivarte.", "dana": "Cuando te alegras del mal ajeno o te paraliza.", "g": "Convierte la envidia en meta: ¿qué paso puedes dar tú hacia eso?"}, {"id": "sorpresa", "f": "sor", "n": "Sorpresa", "v": "0", "act": "alta", "def": "Reacción breve ante algo inesperado.", "msg": "Ha pasado algo nuevo: presta atención.", "cuerpo": "Ojos abiertos, sobresalto, pausa.", "conf": "Miedo: la sorpresa dura segundos y puede volverse agradable o desagradable.", "ayuda": "Te prepara para entender lo nuevo.", "dana": "Rara vez; solo si reaccionas antes de entender.", "g": "Respira y espera un momento antes de reaccionar."}, {"id": "confusion", "f": "sor", "n": "Confusión", "v": "-", "act": "media", "def": "No entender lo que pasa o lo que sientes.", "msg": "Te falta información.", "cuerpo": "Bloqueo, cabeza llena, indecisión.", "conf": "Ansiedad: la confusión es falta de claridad; la ansiedad, miedo a lo que viene.", "ayuda": "Te empuja a preguntar y aprender.", "dana": "Cuando decides sin aclararla.", "g": "Escribe qué sabes, qué no sabes y a quién podrías preguntar."}, {"id": "aburrimiento", "f": "apa", "n": "Aburrimiento", "v": "-", "act": "baja", "def": "Falta de interés por lo que estás haciendo.", "msg": "Lo que haces no te aporta: busca sentido o reto.", "cuerpo": "Desgana, el tiempo pasa lento, inquietud.", "conf": "Apatía: en el aburrimiento quieres algo distinto; en la apatía no quieres nada.", "ayuda": "Te empuja a buscar algo con más sentido.", "dana": "Cuando lo tapas con el móvil o con hábitos que no te convienen.", "g": "Pregúntate qué haría esta tarea más interesante o con más sentido."}, {"id": "apatia", "f": "apa", "n": "Apatía y vacío", "v": "-", "act": "baja", "def": "Sensación de no sentir ni querer nada.", "msg": "Puede ser cansancio profundo o desconexión: atiéndete.", "cuerpo": "Pesadez, falta de energía, desconexión.", "conf": "Calma: la calma es presencia; la apatía, ausencia.", "ayuda": "Pocas veces; señala que algo necesita atención.", "dana": "Si dura semanas; en ese caso, consulta a un profesional.", "g": "Haz una actividad pequeña que antes te gustaba, aunque no te apetezca."}];
var EM_ESTR = [{"id": "nombrar", "n": "Ponerle nombre", "tipo": "ok", "mom": "Conciencia", "def": "Decir o escribir con precisión lo que sientes.", "cuando": "Siempre, como primer paso.", "ev": "Etiquetar lo que sientes reduce la reactividad emocional, y distinguir emociones con precisión se asocia a mejor regulación."}, {"id": "respirar", "n": "Respirar lento", "tipo": "ok", "mom": "Respuesta del cuerpo", "def": "Dos inhalaciones por la nariz y una exhalación larga por la boca, durante unos minutos.", "cuando": "Activación alta: enfado, ansiedad, miedo, agobio.", "ev": "En un ensayo controlado, la respiración con exhalación larga mejoró el ánimo más que la meditación."}, {"id": "aceptar", "n": "Aceptarla", "tipo": "ok", "mom": "Relación con la emoción", "def": "Dejar que esté sin pelearte con ella, sabiendo que pasará.", "cuando": "Lo que no puedes cambiar ahora: tristeza, ansiedad, nostalgia.", "ev": "La aceptación es la estrategia más asociada a bienestar en personas con problemas emocionales."}, {"id": "reinterpretar", "n": "Mirarlo de otra forma", "tipo": "ok", "mom": "Cambio cognitivo", "def": "Buscar otra interpretación de lo que pasó, más justa o más útil.", "cuando": "Enfado, decepción, vergüenza, culpa.", "ev": "Es de las estrategias con más respaldo: cambia lo que sientes, no solo lo que muestras."}, {"id": "resolver", "n": "Actuar sobre el problema", "tipo": "ok", "mom": "Modificar la situación", "def": "Hacer algo concreto para cambiar lo que provoca la emoción.", "cuando": "Cuando depende de ti: frustración, agobio, miedo.", "ev": "Se asocia a menos síntomas emocionales."}, {"id": "hablar", "n": "Hablarlo con alguien", "tipo": "ok", "mom": "Apoyo social", "def": "Contar lo que sientes a una persona de confianza.", "cuando": "Tristeza, soledad, vergüenza, culpa.", "ev": "Poner los sentimientos en palabras ayuda a regularlos."}, {"id": "escribir", "n": "Escribirlo", "tipo": "ok", "mom": "Conciencia", "def": "Escribir unos minutos qué pasó y qué sentiste.", "cuando": "Resentimiento, confusión, ansiedad.", "ev": "Escribir sobre experiencias emocionales se asocia a mejoras de salud a largo plazo."}, {"id": "mover", "n": "Moverme", "tipo": "ok", "mom": "Respuesta del cuerpo", "def": "Caminar, hacer ejercicio o estirar.", "cuando": "Enfado, ansiedad, agobio, desánimo.", "ev": "Práctica habitual para bajar la activación; no se ha medido en este análisis."}, {"id": "pausa", "n": "Hacer una pausa", "tipo": "ok", "mom": "Atención y situación", "def": "Alejarte unos minutos antes de responder.", "cuando": "Enfado, irritación, discusiones.", "ev": "Evita decidir en caliente: interviene antes de que la emoción escale."}, {"id": "saborear", "n": "Saborearla o compartirla", "tipo": "ok", "mom": "Emociones agradables", "def": "Detenerte a disfrutarla o contársela a alguien.", "cuando": "Alegría, orgullo, gratitud, ternura.", "ev": "Las emociones agradables amplían tus recursos personales."}, {"id": "rumiar", "n": "Darle vueltas", "tipo": "riesgo", "mom": "Atención", "def": "Repetir el problema en la cabeza sin avanzar.", "cuando": "Mejor evitarla: cámbiala por escribir o actuar.", "ev": "Es la estrategia más asociada a síntomas emocionales."}, {"id": "reprimir", "n": "Aguantármela", "tipo": "riesgo", "mom": "Respuesta", "def": "Esconder o tragarte la emoción.", "cuando": "Solo un momento, si de verdad no es el lugar; luego atiéndela.", "ev": "Cambia lo que muestras, pero apenas lo que sientes."}, {"id": "evitar", "n": "Evitar o taparla", "tipo": "riesgo", "mom": "Situación", "def": "Huir de la situación o taparla con el móvil, la comida u otras cosas.", "cuando": "Mejor evitarla: alivia ahora y suele empeorar después.", "ev": "Se asocia a más malestar y menos bienestar."}, {"id": "explotar", "n": "Descargarla contra otros", "tipo": "riesgo", "mom": "Respuesta", "def": "Gritar, atacar o romper cosas.", "cuando": "Mejor evitarla: cámbiala por una pausa o por moverte.", "ev": "Suele dañar relaciones y dejar culpa."}];
var EM_FAM_ORDER = Object.keys(EM_FAMS);
var EM_EMO = {}; EM_EMOS.forEach(function(e){ EM_EMO[e.id] = e; });
var EM_EST = {}; EM_ESTR.forEach(function(s){ EM_EST[s.id] = s; });
var EM_I_LBL = ["Muy leve","Leve","Media","Fuerte","Muy fuerte"];
var EM_A_LBL = ["Peor","Igual","Algo mejor","Mejor","Mucho mejor"];
var EM_C_LBL = ["Nada","Poco","A medias","Bastante","Totalmente"];
var EM_P_LBL = ["Menos de lo que tocaba","Proporcionado","Más de lo que tocaba"];
var EM_SCAN = [{v:0,l:"Casi no la siento"},{v:1,l:"Me desborda",g:2.5},{v:2,l:"Me la guardo",g:4},{v:3,l:"La manejo bien",g:7.5},{v:4,l:"La manejo muy bien",g:9}];
var EM_PROMPTS = [
  {k:"bien", lbl:"Lo gestioné muy bien", q:"Una vez que gestioné muy bien una emoción difícil.", hint:"Ej.: hablé con calma aunque estaba muy enfadado", emo:true, estr:true, estrReq:false},
  {k:"desborda", lbl:"Suele desbordarme", q:"Una emoción que suele desbordarme.", hint:"Ej.: cuando siento que no me escuchan", emo:true, estr:false},
  {k:"ayuda", lbl:"Me ayuda cuando estoy mal", q:"Lo que me ayuda cuando estoy mal.", hint:"Ej.: salir a caminar, llamar a mi hermana", emo:false, estr:true, estrReq:true}
];
var EM_PROMPT = {}; EM_PROMPTS.forEach(function(p){ EM_PROMPT[p.k] = p; });
var EM_ALERTA = ["tristeza","desanimo","apatia","soledad","ansiedad"];
var EM_P = {K:2, K_ESTR:1, PRIOR:5.5, HALF:30, PEN_RIESGO:1, BIEN:7, CAMINO:5};
var EM_CLS = {bien:["La gestionas bien","is-fort"], camino:["Vas en camino","is-eme"], cuesta:["Te cuesta","is-des"], none:["Sin datos","is-none"]};

/* ---- Datos ---- */
function emMem(){
  var m = state.emocionesMem = state.emocionesMem || {};
  if(!Array.isArray(m.logs)) m.logs = [];
  if(!m.intents || typeof m.intents!=="object") m.intents = {};
  if(m.hist===undefined) m.hist = null;
  return m;
}
function emHasHist(){ var h = emMem().hist; return !!(h && (Object.keys(h.scan||{}).length || (h.moments||[]).length)); }
function emHasData(){ return emMem().logs.length>0 || emHasHist(); }
function emPersist(){
  var m = emMem(); m.updatedAt = nowISO();
  state.emocionesMemLocalAt = Date.now();
  if(state.db) uDoc("config/emociones").set(JSON.parse(JSON.stringify(m))).catch(function(x){ console.error("emociones write failed", x); });
}
var emPersistSoon = (function(){ var d = debounce(emPersist, 450); return function(){ state.emocionesMemLocalAt = Date.now(); d(); }; })();
function emEnsureHist(){
  var m = emMem(); if(!m.hist) m.hist = {scan:{}, moments:[]};
  m.hist.scan = m.hist.scan || {}; m.hist.moments = m.hist.moments || [];
  if(!Array.isArray(m.hist.tests)) m.hist.tests = [];
  return m.hist;
}
/* Test (antes «Repaso rápido» dentro de Mi historia): se envía con «Enviar» y se puede repetir.
   hist.tests = [{date, at, scan}]; hist.scan es siempre el último test enviado (lo usa el motor). */
function emTests(){
  var H = emMem().hist; if(!H) return [];
  if(!Array.isArray(H.tests)) H.tests = [];
  if(!H.tests.length && H.scan && Object.keys(H.scan).length) H.tests.push({date:H.date||fzToday(), at:"", scan:JSON.parse(JSON.stringify(H.scan)), prev:true});
  return H.tests;
}
function emTestDr(){ return state.emTestDr = state.emTestDr || {}; }
function emLow(t){ t = String(t||""); return t.charAt(0).toLowerCase()+t.slice(1); }

/* ---- Motor (mismo cálculo que logica/motor.js) ---- */
function emGestion(it){ var s = EM_EST[it.s]; return Math.min(10, Math.max(1, .5*fzTo10(it.a) + .5*fzTo10(it.c) - (s && s.tipo==="riesgo" ? EM_P.PEN_RIESGO : 0))); }
function emCompute(){
  var mem = emMem(), hoy = fzToday(), o = {}, st = {}, es = {};
  EM_EMOS.forEach(function(e){ o[e.id] = {sw:0,sg:0,n:0,f30:0,is:0,ic:0,px:0,pm:0,pj:0}; es[e.id] = {}; });
  EM_ESTR.forEach(function(s){ st[s.id] = {sw:0,sg:0,n:0,f30:0}; });
  mem.logs.forEach(function(l){
    var ago = fzDaysAgo(l.date, hoy), w = Math.pow(.5, ago/EM_P.HALF);
    (l.emos||[]).forEach(function(it){
      var x = o[it.id]; if(!x) return; var g = emGestion(it);
      x.sw += w; x.sg += w*g; x.n++; if(ago<30){ x.f30++; x.is += it.i; x.ic++; }
      if(st[it.s]){ st[it.s].sw += w; st[it.s].sg += w*g; st[it.s].n++; if(ago<30) st[it.s].f30++;
        var p = es[it.id][it.s] || (es[it.id][it.s] = {sw:0,sg:0}); p.sw += w; p.sg += w*g; }
    });
    if(l.prop && o[l.prop.id] && ago<60){ var x2 = o[l.prop.id]; if(l.prop.v===3) x2.px++; else if(l.prop.v===1) x2.pm++; else if(l.prop.v===2) x2.pj++; }
  });
  if(mem.hist){
    Object.keys(mem.hist.scan||{}).forEach(function(id){ var m = EM_SCAN[mem.hist.scan[id]]; if(m && m.g && o[id]){ o[id].sw += 1; o[id].sg += m.g; o[id].n += 1; } });
    (mem.hist.moments||[]).forEach(function(mo){
      if(mo.k==="bien"){ if(o[mo.emo]){ o[mo.emo].sw += 1.5; o[mo.emo].sg += 1.5*9; o[mo.emo].n += 1; } if(st[mo.estr]){ st[mo.estr].sw += 1; st[mo.estr].sg += 9; st[mo.estr].n += 1; } }
      if(mo.k==="desborda" && o[mo.emo]){ o[mo.emo].sw += 1.5; o[mo.emo].sg += 1.5*2.5; o[mo.emo].n += 1; }
      if(mo.k==="ayuda" && st[mo.estr]){ st[mo.estr].sw += 1; st[mo.estr].sg += 9; st[mo.estr].n += 1; }
    });
  }
  var emos = EM_EMOS.map(function(e){
    var x = o[e.id], C = (x.sg + EM_P.K*EM_P.PRIOR)/(x.sw + EM_P.K);
    var cls = x.n<1 ? "none" : C>=EM_P.BIEN ? "bien" : C>=EM_P.CAMINO ? "camino" : "cuesta";
    var conf = x.n<3 ? "Hipótesis" : (x.n<8 ? "En observación" : "Confirmada");
    var prop = x.px>=2 && x.px>x.pj ? "desborda" : x.pm>=2 && x.pm>x.pj ? "apaga" : null;
    var mejor = null, mv = 0;
    Object.keys(es[e.id]).forEach(function(s){ var p = es[e.id][s]; if(EM_EST[s].tipo!=="riesgo"){ var v = p.sg/p.sw; if(v>mv){ mv = v; mejor = s; } } });
    return Object.assign({}, e, {C:C, ev:x.n, f30:x.f30, imed:x.ic ? x.is/x.ic : 0, cls:cls, conf:conf, prop:prop, mejor:mejor});
  });
  var estr = EM_ESTR.map(function(s){ var x = st[s.id]; return Object.assign({}, s, {E:(x.sg + EM_P.K_ESTR*EM_P.PRIOR)/(x.sw + EM_P.K_ESTR), usos:x.n, f30:x.f30}); });
  return {emos:emos, estr:estr};
}
function emIndice(emos){ var w = emos.filter(function(e){ return e.ev>=1; }); if(!w.length) return null; var a = 0, b = 0; w.forEach(function(e){ a += e.C*(e.f30+1); b += e.f30+1; }); return a/b; }
function emSugerida(e){ return e.mejor || (e.v==="+" ? "saborear" : e.act==="alta" ? "respirar" : "hablar"); }
function emStreak(){
  var set = {}; emMem().logs.forEach(function(l){ set[l.date] = 1; });
  var d = new Date(), s = 0; if(!set[toISO(d)]) d.setDate(d.getDate()-1);
  while(set[toISO(d)]){ s++; d.setDate(d.getDate()-1); }
  return s;
}
function emHabituales(){
  var n = {}; emMem().logs.forEach(function(l){ (l.emos||[]).forEach(function(i){ n[i.id] = (n[i.id]||0)+1; }); });
  var top = Object.keys(n).filter(function(id){ return EM_EMO[id]; }).sort(function(a, b){ return n[b]-n[a]; }).slice(0, 8);
  ["alegria","serenidad","agobio","ansiedad","enfado","frustracion","tristeza","gratitud"].forEach(function(id){ if(top.length<8 && top.indexOf(id)<0 && EM_EMO[id]) top.push(id); });
  return top;
}
function emAvisoApoyo(){
  var hoy = fzToday();
  return emMem().logs.filter(function(l){ return fzDaysAgo(l.date, hoy)<14; }).reduce(function(t, l){ return t + (l.emos||[]).filter(function(i){ return EM_ALERTA.indexOf(i.id)>=0 && i.i>=4; }).length; }, 0) >= 5;
}
function emCkNew(){ return {sel:[], d:{}, q:"", all:false, prop:null, editing:false}; }
function emCk(){ return state.emCk = state.emCk || emCkNew(); }
function emNm(){ return state.emNm = state.emNm || {k:"bien", t:"", emo:null, estr:null}; }

/* ---- Cabecera ---- */
function emView(){
  var v = diarioModuleView();
  if(v!=="comunidad" && EM_TABS.every(function(t){ return t.id!==v; })) v = "inicio";
  return v;
}
function emTabLabel(id){ var t = EM_TABS.find(function(x){ return x.id===id; }); return t ? t.label : ""; }
function emHeadHTML(view){
  var inAn = EM_ANALISIS.indexOf(view)>=0;
  var where = view==="inicio" || view==="comunidad" ? '' : ' · '+(inAn ? 'Biblioteca › ' : '')+esc(emTabLabel(view));
  function tab(t){ return '<button type="button" class="text-tab'+(view===t.id?' active':'')+'" data-diario-module-tab="'+t.id+'" role="tab" aria-selected="'+(view===t.id)+'">'+esc(t.label)+'</button>'; }
  var main = EM_TABS.filter(function(t){ return EM_ANALISIS.indexOf(t.id)<0; }).map(tab).join('');
  var dd = '<div class="fz-dd'+(inAn?' is-active':'')+'">'+
      '<button type="button" class="text-tab fz-dd-btn'+(inAn?' active':'')+'" data-fz-dd aria-haspopup="true" aria-expanded="false">Biblioteca '+iconSVG('chevronDown',13)+'</button>'+
      '<div class="fz-dd-menu" role="menu">'+EM_ANALISIS.map(function(id){
        return '<button type="button" role="menuitem" class="fz-dd-item'+(view===id?' is-on':'')+'" data-diario-module-tab="'+id+'">'+esc(emTabLabel(id))+'</button>';
      }).join('')+'</div>'+
    '</div>';
  return '<div class="card icp-greeting-card">'+
    '<div class="row between" style="align-items:flex-start;gap:14px;">'+
      '<div><h1 class="icp-greeting-title">Hola, '+esc(profileDisplayName())+'</h1>'+
        '<p class="sub fz-where" style="margin:6px 0 0;">Estás en <b>Gestión emocional</b>'+where+'</p></div>'+
      '<div class="row" style="gap:8px;align-items:center;flex:none;">'+
        '<button type="button" class="icp-head-cta-info icp-comunidad-btn" data-diario-module-tab="comunidad" aria-label="Comunidad" title="Comunidad">'+iconSVG('users',14)+'</button>'+
        '<span class="icp-streak-pill">'+iconSVG('flame',14)+'<span>'+tvDaysLabel(diarioStreakDays())+' de racha</span></span>'+
      '</div>'+
    '</div>'+
    '<div class="text-tabs val-tabs fz-tabs" style="padding:0;margin-top:18px;" role="tablist" aria-label="Emociones">'+main+dd+'</div>'+
  '</div>';
}
function emKpisHTML(R){
  var idx = emIndice(R.emos), hoy = fzToday();
  var dist = {}; emMem().logs.forEach(function(l){ if(fzDaysAgo(l.date, hoy)<30) (l.emos||[]).forEach(function(i){ dist[i.id] = 1; }); });
  return '<div class="val-kpis fz-kpis">'+
    '<div><b>'+emStreak()+'</b><span>días seguidos</span></div>'+
    '<div><b>'+emMem().logs.length+'</b><span>registros</span></div>'+
    '<div><b>'+Object.keys(dist).length+'</b><span>emociones nombradas este mes</span></div>'+
    '<div><b>'+(idx ? fzNum(idx) : '—')+'</b><span>índice de gestión</span></div>'+
  '</div>';
}

/* ---- Inicio ---- */
/* Inicio con las mismas tarjetas que Tareas diarias › Mis creencias (David, 2026-11-22). */
function emInicioCardsHTML(){
  var IMG = "dev/Assets/Emociones.webp", mem = emMem(), H = mem.hist || {}, R = emCompute();
  var todayLog = mem.logs.find(function(l){ return l.date===fzToday(); }), st = emStreak();
  var tests = emTests(), last = tests[tests.length-1], nMom = (H.moments||[]).length, M = EMOCIONES_MEDITACIONES;
  return dccNavCardsHTML([
    {id:"descripcion", title:"Descripción", cover:"Lo que sientes importa", img:IMG, pos:"30% 45%", bg:"#D3C5F1",
      meta:"Cómo funciona el sistema", pct:emHasData()?100:0, k:"Paso 1", t:"Entiende tus emociones", s:"5 min de lectura", foot:"Empieza aquí si es tu primera vez"},
    {id:"actividades", title:"Meditaciones", cover:"Medita y siente", img:IMG, pos:"55% 40%", bg:"#C4B0EE",
      meta:"Meditaciones guiadas", pct:null, k:"Paso 2", t:M[0].title, s:M.length+" meditaciones · "+M.reduce(function(a,g){ return a+g.minutes; },0)+" min en total", foot:"Hazlas en orden, a tu ritmo"},
    {id:"test", title:"Test", cover:"Cómo las manejas", img:IMG, pos:"40% 50%", bg:"#B79CEA",
      meta:tests.length ? (tests.length+(tests.length===1?" test enviado":" tests enviados")) : "Sin hacer todavía", pct:last ? Math.round(Object.keys(last.scan).length*100/EM_EMOS.length) : 0,
      k:"Paso 3", t:tests.length ? "Repite tu test" : "Haz tu test de emociones", s:EM_EMOS.length+" emociones · 5 min", foot:last ? ("Último: "+fzFDate(last.date)) : "Puedes hacerlo tantas veces como quieras"},
    {id:"historia", title:"Registro", cover:"Mis recuerdos", img:IMG, pos:"70% 50%", bg:"#A98BE0",
      meta:nMom ? (nMom+(nMom===1?" recuerdo":" recuerdos")) : "Aún sin recuerdos", pct:Math.min(100, nMom*20), k:"Paso 4", t:nMom ? "Añade otro recuerdo" : "Cuenta tu primer recuerdo", s:"Lo que te desborda y lo que te ayuda", foot:"No caduca: cuenta como evidencia"},
    {id:"hoy", title:"Tareas diarias", cover:"Hoy cuenta", img:IMG, pos:"45% 70%", bg:"#8E6AD6",
      meta:st ? ("Racha de "+st+(st===1?" día":" días")) : "Sin racha todavía", pct:todayLog?100:0, k:"Paso 5", t:todayLog ? "Hoy ya registraste" : "Registra lo que sentiste hoy", s:"1 minuto al día", foot:todayLog ? "Vuelve mañana para seguir la racha" : "Qué sentiste, qué hiciste y cómo te fue"},
    {id:"resultados", title:"Biblioteca", cover:"Tus resultados", img:IMG, pos:"60% 85%", bg:"#6A47B8",
      meta:"Se llena con tus datos", pct:null, k:"Mira", t:"Mis emociones y resultados", s:"Lo que te conviene aprender a gestionar", foot:"Está en Biblioteca"}
  ]);
}
function emInicioHTML(){
  var R = emCompute(), todayLog = emMem().logs.find(function(l){ return l.date===fzToday(); });
  var next = !emTests().length ? {t:'Empieza por el Test', d:'Responde cómo sueles manejar cada emoción. Lo puedes repetir cuando quieras.', go:'test', b:'Hacer el test'}
    : !todayLog ? {t:'Tus tareas diarias', d:'En menos de un minuto: nombra lo que sentiste, qué hiciste con ello y cómo te fue.', go:'hoy', b:'Registrar hoy'}
    : {t:'Registro de hoy completado', d:'Mira qué emociones te conviene aprender a gestionar y qué te funciona.', go:'resultados', b:'Ver mis resultados'};
  return diarioInicioCarouselHTML(emInicioCardsHTML(), "emociones")+
    '<div class="val-page fz-page"><section class="card fz-next">'+
      '<div class="fz-next-t"><h3>'+esc(next.t)+'</h3><p class="sub">'+esc(next.d)+'</p></div>'+
      '<button type="button" class="btn primary" data-diario-module-tab="'+next.go+'">'+esc(next.b)+'</button>'+
    '</section>'+
    '<section class="card">'+emKpisHTML(R)+'</section></div>';
}

/* ---- Descripción ---- */
function emDescripcionHTML(){
  function step(n, t, d, go){ return '<li class="fz-step"><span class="val-step-n">'+n+'</span><div><b>'+esc(t)+'</b><p class="sub">'+esc(d)+'</p><button type="button" class="fz-link" data-diario-module-tab="'+go+'">Ir a '+esc(t)+' '+iconSVG('chevronRight',13)+'</button></div></li>'; }
  function cls(c, t, d){ return '<div class="fz-res '+c+'"><b>'+esc(t)+'</b><p>'+esc(d)+'</p></div>'; }
  return '<section class="card val-hero">'+
      '<h2 class="val-hero-t">Entiende y gestiona lo que sientes</h2>'+
      '<p>Todas las emociones traen un mensaje, también las desagradables. No se trata de dejar de sentir, sino de entender lo que sientes y elegir qué hacer con ello. The Value te ayuda a descubrir qué emociones te cuesta manejar y qué te funciona a ti.</p>'+
      '<div class="val-hero-stats"><div><b>30</b><span>emociones</span></div><div><b>8</b><span>familias</span></div><div><b>1 min</b><span>al día</span></div></div>'+
      '<button type="button" class="btn primary" data-diario-module-tab="'+(emTests().length ? 'hoy' : 'test')+'">'+iconSVG('play',14)+'<span>'+(emHasData() ? 'Seguir' : 'Empezar')+'</span></button>'+
    '</section>'+
    '<div class="val-desc-grid">'+
      '<section class="card"><h3>Qué vas a hacer</h3><ol class="fz-steps">'+
        step(1, "Test", "Responde cómo sueles manejar cada una de las 30 emociones y pulsa «Enviar». Puedes repetirlo tantas veces como quieras: la app usa tu último test y guarda los anteriores.", "test")+
        step(2, "Registro", "Cuenta una vez que gestionaste muy bien una emoción, la que suele desbordarte o lo que te ayuda cuando estás mal. Puedes editar o eliminar cada recuerdo cuando quieras.", "historia")+
        step(3, "Tareas diarias", "Cada día, en menos de un minuto: nombra lo que sentiste, qué hiciste con ello y cómo te fue.", "hoy")+
        step(4, "Mis emociones", "Verás tus 30 emociones con una nota de 1 a 10 de cómo las gestionas, y lo que cada una te quiere decir.", "emociones")+
        step(5, "Resultados", "Descubre qué emociones te conviene aprender a gestionar, qué estrategias te funcionan y cuáles te cuestan caro.", "resultados")+
      '</ol></section>'+
      '<section class="card"><h3>Qué significan tus resultados</h3>'+
        cls("is-fort", "La gestionas bien", "Cuando aparece, sabes qué hacer con ella.")+
        cls("is-eme", "Vas en camino", "A veces la manejas bien y otras no tanto.")+
        cls("is-learn", "Te cuesta", "Suele llevarte a donde no quieres. Aquí está tu mayor margen de mejora.")+
        cls("is-apr", "Estrategias de riesgo", "Darle vueltas, aguantártela, evitarla o descargarla contra otros alivian un momento, pero suelen costar después. La app te avisará si las usas a menudo.")+
        '<p class="sub" style="margin-top:10px;">Al principio verás muchas «hipótesis»: es normal. Con los días, los resultados se confirman.</p>'+
      '</section>'+
    '</div>'+
    '<section class="card"><h3>Cómo está organizada la sección</h3><ul class="val-list">'+
      '<li><b>Inicio, Actividades y Descripción</b> son los tres iconos del principio del menú.</li>'+
      '<li><b>Meditaciones</b> tiene 4 meditaciones propias: Reconocer mis emociones, Comprender mis emociones, Aceptar y gestionar mis emociones y Vivir en equilibrio emocional.</li>'+
      '<li><b>Test</b> (antes «Repaso rápido: ¿Cómo sueles manejar…?», dentro de Mi historia) es ahora una pestaña propia y va la primera. Se envía con el botón «Enviar» y se puede repetir.</li>'+
      '<li><b>Registro</b> (antes «Mi historia») guarda tus recuerdos, que ahora puedes editar además de eliminar.</li>'+
      '<li><b>Tareas diarias</b> (antes «Hoy») es tu registro de cada día.</li>'+
      '<li><b>Biblioteca</b> reúne Mis emociones y Resultados.</li>'+
    '</ul></section>'+
    '<section class="card"><h3>Las 8 familias de emociones</h3><div class="fz-doms">'+EM_FAM_ORDER.map(function(k){ var f = EM_FAMS[k]; return '<div class="fz-dom-card"><span class="fz-dot" style="background:'+f.col+'"></span><div><b>'+esc(f.n)+'</b><span>'+esc(EM_EMOS.filter(function(e){ return e.f===k; }).map(function(e){ return e.n; }).join(", "))+'</span></div></div>'; }).join('')+'</div></section>'+
    '<section class="card"><h3>Ten en cuenta</h3><ul class="val-list is-muted">'+
      '<li>Ninguna emoción es buena o mala. Lo que cuenta es lo que haces con ella.</li>'+
      '<li>Sé sincero: nadie más ve tus respuestas.</li>'+
      '<li>Tus respuestas son privadas: solo las ves tú. Puedes descargarlas o borrarlas desde Configuración.</li>'+
      '<li>The Value es una herramienta para conocerte mejor, no un test psicológico ni un diagnóstico.</li>'+
      '<li>Si lo estás pasando mal, habla con un profesional. Si en algún momento piensas en hacerte daño, llama al <b>024</b> (gratuito, 24 horas). En una emergencia, al <b>112</b>.</li>'+
    '</ul></section>';
}

/* ---- Hoy ---- */
function emScaleHTML(labels, cur, act, id){
  return '<div class="fz-scale">'+labels.map(function(l, i){
    return '<button type="button" class="fz-sc'+(cur===i+1?' is-on':'')+'" data-em="'+act+':'+id+':'+(i+1)+'" aria-pressed="'+(cur===i+1)+'"><b>'+(i+1)+'</b><span>'+esc(l)+'</span></button>';
  }).join('')+'</div>';
}
function emChipHTML(e, on, disabled, act){
  return '<button type="button" class="val-fchip fz-chip'+(on?' is-on':'')+'" data-em="'+act+':'+e.id+'"'+(disabled?' disabled':'')+' aria-pressed="'+on+'"><span class="fz-dot" style="background:'+EM_FAMS[e.f].col+'"></span>'+esc(e.n)+'</button>';
}
function emStrChipHTML(s, on, act){
  return '<button type="button" class="val-fchip fz-chip'+(on?' is-on':'')+(s.tipo==="riesgo"?' is-risk':'')+'" data-em="'+act+'" aria-pressed="'+on+'" title="'+esc(s.def)+'">'+esc(s.n)+'</button>';
}
function emChipsListHTML(){
  var ck = emCk();
  function chip(e){ var on = ck.sel.indexOf(e.id)>=0; return emChipHTML(e, on, !on && ck.sel.length>=2, "tog"); }
  if(ck.q){
    var q = fzNorm(ck.q), m = EM_EMOS.filter(function(e){ return fzNorm(e.n+" "+e.def).indexOf(q)>=0; });
    return m.length ? '<div class="fz-chips">'+m.map(chip).join('')+'</div>' : '<p class="sub">No hay ninguna emoción con «'+esc(ck.q)+'».</p>';
  }
  if(ck.all){
    return EM_FAM_ORDER.map(function(k){ var f = EM_FAMS[k]; return '<div class="fz-dom"><span class="fz-dot" style="background:'+f.col+'"></span>'+esc(f.n)+'</div><div class="fz-chips">'+EM_EMOS.filter(function(e){ return e.f===k; }).map(chip).join('')+'</div>'; }).join('')+
      '<button type="button" class="fz-link" data-em="all:0">Ver solo mis habituales</button>';
  }
  var top = emHabituales(), extra = ck.sel.filter(function(id){ return top.indexOf(id)<0; });
  return '<div class="fz-dom">Tus habituales</div><div class="fz-chips">'+top.concat(extra).map(function(id){ return chip(EM_EMO[id]); }).join('')+'</div>'+
    '<button type="button" class="fz-link" data-em="all:1">Ver todas (30)</button>';
}
function emHoyHTML(){
  var mem = emMem(), ck = emCk(), hoy = fzToday(), todayLog = mem.logs.find(function(l){ return l.date===hoy; });
  var h = '<section class="card">'+emKpisHTML(emCompute())+'</section>';
  if(!emHasHist()) h += '<section class="card fz-banner"><div class="val-notice">'+iconSVG('book',18)+'<div><b>Empieza por el Test</b><p class="sub">Cuéntale a la app cómo sueles manejar tus emociones. Puedes repetirlo cuando quieras.</p><button type="button" class="btn" data-diario-module-tab="test" style="margin-top:10px;">Hacer el test</button></div></div></section>';
  if(todayLog && !ck.editing){
    return h + '<section class="card val-empty fz-done">'+iconSVG('check',30)+'<h3>Registro de hoy completado</h3>'+
      '<p class="sub">Hoy registraste: '+esc(todayLog.emos.map(function(i){ return EM_EMO[i.id] ? EM_EMO[i.id].n.toLowerCase() : i.id; }).join(" y "))+'.</p>'+
      '<div class="row" style="gap:8px;justify-content:center;flex-wrap:wrap;"><button type="button" class="btn primary" data-diario-module-tab="resultados">Ver mis resultados</button><button type="button" class="btn" data-em="edit:0">Editar</button></div></section>';
  }
  h += '<section class="card"><span class="fz-stepk">Paso 1 de 3 · 10 segundos</span><h3>¿Qué sentiste hoy con más fuerza?</h3><p class="sub">Elige una o dos emociones. Cuanto más precisa sea la palabra, mejor.</p>'+
    '<label class="fz-search">'+iconSVG('search',15)+'<input type="search" id="em-q" placeholder="Buscar una emoción…" value="'+esc(ck.q||"")+'" aria-label="Buscar una emoción"></label>'+
    '<div id="em-chips-box">'+emChipsListHTML()+'</div></section>';
  if(ck.sel.length){
    h += '<section class="card"><span class="fz-stepk">Paso 2 de 3 · 40 segundos</span><h3>¿Cómo la gestionaste?</h3>';
    ck.sel.forEach(function(id){
      var e = EM_EMO[id], d = ck.d[id] || (ck.d[id] = {});
      h += '<div class="fz-rate"><h4>'+esc(e.n)+'</h4><p class="sub">'+esc(e.msg)+'</p>'+
        '<p class="fz-q">¿Con qué intensidad?</p>'+emScaleHTML(EM_I_LBL, d.i, "i", id)+
        '<p class="fz-q">¿Qué hiciste con ella?</p><div class="fz-chips">'+EM_ESTR.map(function(s){ return emStrChipHTML(s, d.s===s.id, "s:"+id+":"+s.id); }).join('')+'</div>'+
        '<p class="fz-q">¿Cómo quedaste después?</p>'+emScaleHTML(EM_A_LBL, d.a, "a", id)+
        '<p class="fz-q">¿Actuaste como querías?</p>'+emScaleHTML(EM_C_LBL, d.c, "c", id)+'</div>';
    });
    h += '</section>';
    var e0 = EM_EMO[ck.sel[0]];
    h += '<section class="card"><span class="fz-stepk">Paso 3 de 3 · 5 segundos · opcional</span><h3>Pregunta del día</h3>'+
      '<p class="sub">Lo que sentiste de <b>'+esc(e0.n.toLowerCase())+'</b>, ¿fue proporcionado a lo que pasó?</p>'+
      '<div class="fz-pair is-3">'+EM_P_LBL.map(function(l, i){ return '<button type="button" class="fz-pair-b'+(ck.prop===i+1?' is-on':'')+'" data-em="prop:'+(i+1)+'">'+esc(l)+'</button>'; }).join('')+'</div>'+
      '<button type="button" class="fz-link" data-em="prop:0">No sabría decir</button></section>';
    var ok = ck.sel.every(function(id){ var d = ck.d[id]; return d && d.i && d.s && d.a && d.c; });
    h += '<div class="fz-savebar"><button type="button" class="btn primary" data-em="save:0"'+(ok?'':' disabled')+'>'+iconSVG('check',15)+'<span>Guardar registro de hoy</span></button>'+(ok?'':'<span class="sub">Responde las cuatro preguntas de cada emoción.</span>')+'</div>';
  }
  return h;
}

/* ---- Mi historia ---- */
function emHistoriaHTML(){
  var H = emEnsureHist(), nm = emNm(), P = EM_PROMPT[nm.k], ed = !!nm.editId;
  var h = '<section class="card"><h3>Registro</h3><p class="sub">Cómo sueles manejar tus emociones no se ve solo en unos días. Aquí puedes contar tu experiencia a tu ritmo: añade recuerdos cuando quieras y edítalos siempre que lo necesites. Todo cuenta y no caduca.</p></section>';
  h += '<section class="card'+(ed?' fz-editing':'')+'" id="em-nm-card"><span class="fz-stepk">'+(ed?'Editando un recuerdo':'Añadir un recuerdo')+'</span><h3>¿Qué quieres contar?</h3>'+
    '<div class="fz-prompts">'+EM_PROMPTS.map(function(x){ return '<button type="button" class="fz-pair-b'+(nm.k===x.k?' is-on':'')+'" data-em="nmk:'+x.k+'">'+esc(x.q)+'</button>'; }).join('')+'</div>'+
    '<input type="text" class="fz-input" id="em-nm-t" maxlength="200" placeholder="'+esc(P.hint)+'" value="'+esc(nm.t)+'" aria-label="Describe el recuerdo">';
  if(P.emo) h += '<p class="fz-q">¿Qué emoción?</p><div class="fz-chips">'+EM_EMOS.map(function(e){ return emChipHTML(e, nm.emo===e.id, false, "nme"); }).join('')+'</div>';
  if(P.estr) h += '<p class="fz-q">'+(P.estrReq ? '¿Qué te ayuda?' : '¿Qué hiciste? (opcional)')+'</p><div class="fz-chips">'+EM_ESTR.filter(function(s){ return s.tipo!=="riesgo"; }).map(function(s){ return emStrChipHTML(s, nm.estr===s.id, "nms:"+s.id); }).join('')+'</div>';
  var ok = (!P.emo || nm.emo) && (!P.estrReq || nm.estr);
  h += '<div class="row fz-mt" style="gap:8px;flex-wrap:wrap;"><button type="button" class="btn primary" data-em="addm:0"'+(ok?'':' disabled')+'>'+iconSVG(ed?'check':'plus',15)+'<span>'+(ed?'Guardar cambios':'Guardar recuerdo')+'</span></button>'+
    (ed?'<button type="button" class="btn" data-em="cancm:0">Cancelar</button>':'')+'</div></section>';

  h += '<section class="card"><h3>Tus recuerdos ('+H.moments.length+')</h3>';
  if(!H.moments.length) h += '<p class="sub">Aún no has añadido ninguno. Empieza por una vez que gestionaste bien algo difícil.</p>';
  H.moments.slice().reverse().forEach(function(m){
    h += '<div class="fz-res is-dorm fz-mom'+(nm.editId===m.id?' is-editing':'')+'"><div class="fz-res-top"><b>'+esc((EM_PROMPT[m.k]||{}).lbl||"")+'</b><span class="fz-date">'+fzFDate(m.date)+'</span></div>'+
      (m.t ? '<p>'+esc(m.t)+'</p>' : '')+
      '<div class="fz-tags">'+(m.emo && EM_EMO[m.emo] ? '<span class="fz-tag is-dorm">'+esc(EM_EMO[m.emo].n)+'</span>' : '')+(m.estr && EM_EST[m.estr] ? '<span class="fz-tag is-fort">'+esc(EM_EST[m.estr].n)+'</span>' : '')+'</div>'+
      '<div class="fz-mom-acts">'+
        '<button type="button" class="fz-act-btn" data-em="edm:'+esc(m.id)+'">'+iconSVG('edit',14)+'<span>Editar</span></button>'+
        '<button type="button" class="fz-act-btn is-danger" data-em="delm:'+esc(m.id)+'">'+iconSVG('trash',14)+'<span>Eliminar</span></button>'+
      '</div></div>';
  });
  return h + '</section>';
}
function emTestHTML(){
  emEnsureHist();
  var dr = emTestDr(), done = Object.keys(dr).length, tests = emTests(), N = EM_EMOS.length;
  var h = '<section class="card"><span class="fz-stepk">Test · '+done+'/'+N+' respondidas</span><h3>¿Cómo sueles manejar…?</h3><p class="sub">Responde las que quieras y pulsa «Enviar» al final. Puedes hacer el test tantas veces como quieras: la app usa el último que envíes y guarda los anteriores.</p>';
  EM_FAM_ORDER.forEach(function(k){
    var f = EM_FAMS[k];
    h += '<div class="fz-dom"><span class="fz-dot" style="background:'+f.col+'"></span>'+esc(f.n)+'</div>';
    EM_EMOS.filter(function(e){ return e.f===k; }).forEach(function(e){
      h += '<div class="fz-srow"><div class="fz-srow-n"><b>'+esc(e.n)+'</b><span>'+esc(e.def)+'</span></div><div class="fz-sopts">'+EM_SCAN.map(function(o){
        var on = dr[e.id]===o.v; return '<button type="button" class="fz-so'+(on?' is-on':'')+'" data-em="tsc:'+e.id+':'+o.v+'" aria-pressed="'+on+'">'+esc(o.l)+'</button>';
      }).join('')+'</div></div>';
    });
  });
  h += '<div class="fz-savebar"><button type="button" class="btn primary" data-em="tsend:0"'+(done?'':' disabled')+'>'+iconSVG('send',15)+'<span>Enviar</span></button>'+
    (done ? '<button type="button" class="btn" data-em="tclr:0">Empezar de nuevo</button>' : '<span class="sub">Responde al menos una emoción para enviar.</span>')+'</div></section>';
  if(tests.length){
    h += '<section class="card"><h3>Tus tests ('+tests.length+')</h3><p class="sub">El más reciente es el que cuenta para tus resultados.</p>';
    tests.slice().reverse().forEach(function(t, i){
      var vals = Object.keys(t.scan), bien = vals.filter(function(id){ return t.scan[id]>=3 && EM_EMO[id]; }).map(function(id){ return EM_EMO[id].n; }), cuesta = vals.filter(function(id){ return (t.scan[id]===1 || t.scan[id]===2) && EM_EMO[id]; }).map(function(id){ return EM_EMO[id].n; });
      h += '<div class="fz-res '+(i===0?'is-fort':'is-dorm')+'"><div class="fz-res-top"><b>'+(i===0?'Último test':'Test')+' · '+vals.length+'/'+N+'</b><span class="fz-date">'+fzFDate(t.date)+(t.at?' '+esc(t.at):'')+'</span></div>'+
        (bien.length ? '<p class="sub">Manejas bien: '+esc(bien.slice(0,8).join(', '))+(bien.length>8?'…':'')+'</p>' : '')+
        (cuesta.length ? '<p class="sub">Te cuesta: '+esc(cuesta.slice(0,8).join(', '))+(cuesta.length>8?'…':'')+'</p>' : '')+
        '<div class="fz-mom-acts"><button type="button" class="fz-act-btn" data-em="tcopy:'+(tests.length-1-i)+'">'+iconSVG('edit',14)+'<span>Partir de este</span></button></div></div>';
    });
    h += '</section>';
  }
  return h;
}

/* ---- Mis emociones ---- */
function emEmptyHTML(msg){
  return '<section class="card val-empty">'+iconSVG('heart',30)+'<h3>Aún no hay datos</h3><p class="sub">'+esc(msg)+'</p>'+
    '<div class="row" style="gap:8px;justify-content:center;flex-wrap:wrap;"><button type="button" class="btn primary" data-diario-module-tab="hoy">Registrar hoy</button><button type="button" class="btn" data-diario-module-tab="test">Hacer el test</button></div></section>';
}
function emEmocionesHTML(){
  if(!emHasData()) return emEmptyHTML("Haz el test, un registro en «Tareas diarias» o cuenta algo en «Registro» para ver tus 30 emociones con su nota.");
  var R = emCompute(), sort = state.emSort || "freq";
  function row(e){
    var col = EM_FAMS[e.f].col;
    return '<div class="fz-cap">'+
      '<div class="fz-cap-h"><span class="fz-dot" style="background:'+col+'"></span><b>'+esc(e.n)+'</b><span class="fz-score'+(e.ev?'':' is-muted')+'">'+fzNum(e.C)+'</span></div>'+
      '<p class="sub">'+esc(e.def)+'</p>'+
      '<p class="em-msg"><b>Qué te dice:</b> '+esc(emLow(e.msg))+'</p>'+
      '<div class="fz-bars"><span>Gestión</span><div class="fz-bar"><i style="width:'+(e.C*10)+'%;background:'+col+'"></i></div></div>'+
      '<div class="fz-tags"><span class="fz-tag '+EM_CLS[e.cls][1]+'">'+EM_CLS[e.cls][0]+'</span>'+
        (e.prop==="desborda" ? '<span class="fz-tag is-apr">Tiende a desbordarte</span>' : e.prop==="apaga" ? '<span class="fz-tag is-apr">Tiendes a apagarla</span>' : '')+
        (e.f30 ? '<span class="fz-tag is-conf">'+e.f30+' '+(e.f30===1?'vez':'veces')+' este mes · intensidad '+fzNum(e.imed)+'</span>' : '')+
        (e.ev ? '<span class="fz-tag is-conf">'+e.conf+'</span>' : '')+'</div>'+
    '</div>';
  }
  var body;
  if(sort==="freq") body = '<div class="fz-cap-grid">'+R.emos.slice().sort(function(a, b){ return ((b.ev>0)-(a.ev>0)) || (b.f30-a.f30) || (b.ev-a.ev); }).map(row).join('')+'</div>';
  else body = EM_FAM_ORDER.map(function(k){ var f = EM_FAMS[k]; return '<div class="fz-dom"><span class="fz-dot" style="background:'+f.col+'"></span>'+esc(f.n)+'</div><div class="fz-cap-grid">'+R.emos.filter(function(e){ return e.f===k; }).map(row).join('')+'</div>'; }).join('');
  return '<section class="card"><div class="row between" style="gap:12px;flex-wrap:wrap;align-items:flex-end;"><div><h3>Tus 30 emociones</h3><p class="sub">La nota de 1 a 10 mide cómo gestionas cada emoción, no cuánto la sientes. Sin datos, todas parten de 5,5.</p></div>'+
    '<div class="seg fz-seg" role="group" aria-label="Ordenar"><button type="button" class="fz-seg-b'+(sort==="freq"?' is-on':'')+'" data-em="sort:freq">Más frecuentes</button><button type="button" class="fz-seg-b'+(sort==="fam"?' is-on':'')+'" data-em="sort:fam">Por familia</button></div></div>'+
    body+'</section>';
}

/* ---- Resultados ---- */
function emResultadosHTML(){
  var mem = emMem(), R = emCompute(), con = R.emos.filter(function(e){ return e.ev>=1; }), hoy = fzToday();
  if(!con.length) return emEmptyHTML("Necesitas algunos datos para ver resultados. Haz el test, tus tareas diarias o cuenta algo en «Registro».");
  var h = '';
  if(emAvisoApoyo()) h += '<section class="card em-support"><h3>Parece que estas semanas están siendo duras</h3><p>Has registrado varias veces emociones difíciles con mucha intensidad. No tienes que llevarlo solo: hablar con alguien de confianza o con un profesional puede ayudarte mucho. Si en algún momento piensas en hacerte daño, llama al <b>024</b> (gratuito, 24 horas). En una emergencia, llama al <b>112</b>.</p></section>';
  var idx = emIndice(R.emos);
  h += '<section class="card fz-resil"><div class="row between" style="align-items:baseline;gap:12px;"><h3>Índice de gestión emocional</h3><span class="fz-big">'+fzNum(idx)+'</span></div>'+
    '<div class="fz-bar is-lg"><i style="width:'+(idx*10)+'%"></i></div>'+
    '<p class="sub">Media de cómo gestionas tus emociones, contando más las que sientes a menudo.</p></section>';

  var learn = con.filter(function(e){ return e.C<EM_P.BIEN; }).map(function(e){ return Object.assign({}, e, {pri:(e.f30+1)*(10-e.C)*((e.imed||3)/3)}); }).sort(function(a, b){ return b.pri-a.pri; }).slice(0, 3);
  h += '<section class="card"><h3>Lo que debes aprender a gestionar</h3><p class="sub">Las emociones que sientes a menudo, con intensidad, y que aún te cuesta manejar.</p>';
  if(!learn.length) h += '<p class="sub">Ahora mismo gestionas bien todo lo que has registrado.</p>';
  h += '<div class="fz-res-list">';
  learn.forEach(function(e, i){
    var s = EM_EST[emSugerida(e)];
    h += '<div class="fz-res is-learn"><div class="fz-res-top"><b>'+(i+1)+'. '+esc(e.n)+'</b><span>'+fzNum(e.C)+'</span></div>'+
      '<p class="sub">'+e.f30+' '+(e.f30===1?'vez':'veces')+' este mes'+(e.imed ? ' · intensidad media '+fzNum(e.imed)+' de 5' : '')+(e.prop==="desborda" ? ' · tiende a desbordarte' : '')+'</p>'+
      '<div class="fz-lbl">Qué te dice</div><p>'+esc(e.msg)+'</p>'+
      '<div class="fz-lbl">Cómo gestionarla</div><p>'+esc(e.g)+'</p>'+
      '<div class="fz-lbl">'+(e.mejor ? 'Lo que mejor te ha funcionado' : 'Prueba esta estrategia')+'</div><p><b>'+esc(s.n)+':</b> '+esc(emLow(s.def))+'</p>'+
      '<label class="fz-intent"><b>Tu plan:</b> «Si siento '+esc(e.n.toLowerCase())+', entonces…»<input type="text" class="fz-input" maxlength="240" data-em-intent="'+e.id+'" placeholder="Ej.: …haré una pausa y respiraré antes de responder" value="'+esc(mem.intents[e.id]||"")+'"></label></div>';
  });
  h += '</div></section>';

  var usadas = R.estr.filter(function(s){ return s.usos>0; }).sort(function(a, b){ return b.E-a.E; });
  var riesgo = R.estr.filter(function(s){ return s.tipo==="riesgo" && s.f30>=3; }).sort(function(a, b){ return b.f30-a.f30; });
  h += '<section class="card"><h3>Tus estrategias</h3><p class="sub">Nota de eficacia de 1 a 10: cómo te va cuando usas cada una.</p>';
  if(riesgo.length) h += '<div class="fz-res is-apr"><div class="fz-res-top"><b>Ojo con '+esc(riesgo.map(function(s){ return emLow(s.n); }).join(" y "))+'</b></div><p>'+(riesgo.length>1 ? 'Las has usado a menudo este mes. Alivian' : 'La has usado '+riesgo[0].f30+' veces este mes. Alivia')+' en el momento, pero suele costar después. '+esc(EM_EST[riesgo[0].id].cuando)+'</p></div>';
  if(usadas.length) h += '<div class="fz-cap-grid">'+usadas.map(function(s){
    var col = s.tipo==="riesgo" ? "var(--warn, #b5652a)" : "var(--accent)";
    return '<div class="fz-cap"><div class="fz-cap-h"><b>'+esc(s.n)+'</b><span class="fz-score">'+fzNum(s.E)+'</span></div>'+
      '<div class="fz-bars"><span>Eficacia</span><div class="fz-bar"><i style="width:'+(s.E*10)+'%;background:'+col+'"></i></div></div>'+
      '<div class="fz-tags">'+(s.tipo==="riesgo" ? '<span class="fz-tag is-apr">De riesgo</span>' : '')+'<span class="fz-tag is-conf">Usada '+s.usos+' '+(s.usos===1?'vez':'veces')+'</span></div></div>';
  }).join('')+'</div>';
  var nuevas = EM_ESTR.filter(function(s){ return s.tipo!=="riesgo" && !usadas.find(function(u){ return u.id===s.id; }); }).slice(0, 3);
  if(nuevas.length) h += '<p class="sub" style="margin-top:12px;">Aún no has probado: '+esc(nuevas.map(function(s){ return emLow(s.n); }).join(", "))+'. Tener varias estrategias te da más opciones.</p>';
  h += '</section>';

  var bien = con.filter(function(e){ return e.cls==="bien"; }).sort(function(a, b){ return b.C-a.C; }).slice(0, 5);
  if(bien.length){
    h += '<section class="card"><h3>Emociones que gestionas bien</h3><p class="sub">Son tus recursos: recuerda qué haces con ellas.</p><div class="fz-res-list">';
    bien.forEach(function(e){ h += '<div class="fz-res is-fort"><div class="fz-res-top"><b>'+esc(e.n)+'</b><span>'+fzNum(e.C)+'</span></div>'+(e.mejor ? '<p>Lo que mejor te funciona: <b>'+esc(emLow(EM_EST[e.mejor].n))+'</b>.</p>' : '')+'</div>'; });
    h += '</div></section>';
  }
  var prop = con.filter(function(e){ return e.prop; });
  if(prop.length){
    h += '<section class="card"><h3>La medida justa</h3><p class="sub">Según tus respuestas a la pregunta del día.</p><div class="fz-res-list">';
    prop.forEach(function(e){ h += '<div class="fz-res is-apr"><div class="fz-res-top"><b>'+esc(e.n)+'</b></div><p>'+(e.prop==="desborda" ? 'Sueles sentirla con más fuerza de la que la situación pide. Antes de reaccionar, pregúntate: ¿qué intensidad merece esto de verdad?' : 'Sueles sentirla con menos fuerza de la que tocaría. Date permiso para sentirla: también trae información.')+'</p></div>'; });
    h += '</div></section>';
  }
  var r30 = []; mem.logs.forEach(function(l){ if(fzDaysAgo(l.date, hoy)<30) (l.emos||[]).forEach(function(i){ if(EM_EMO[i.id]) r30.push(i); }); });
  var distSet = {}; r30.forEach(function(i){ distSet[i.id] = 1; });
  var dist = Object.keys(distSet).length, pos = r30.filter(function(i){ return EM_EMO[i.id].v==="+"; }).length, neg = r30.filter(function(i){ return EM_EMO[i.id].v==="-"; }).length, tot = r30.length || 1;
  h += '<section class="card"><h3>Vocabulario emocional</h3><p class="sub">Has nombrado <b>'+dist+'</b> emociones distintas este mes. '+(dist<5 ? 'Prueba a ser más preciso: ¿es enfado, frustración o irritación? Poner el nombre exacto ayuda a gestionarla.' : dist<10 ? 'Buen vocabulario. Sigue buscando la palabra exacta.' : 'Tienes un vocabulario emocional rico: eso ayuda a gestionar mejor.')+'</p>'+
    '<h4 class="em-h4">Equilibrio del mes</h4>'+
    '<div class="em-meter"><i style="width:'+(pos/tot*100)+'%;background:var(--accent)"></i><i style="width:'+(neg/tot*100)+'%;background:var(--warn, #b5652a)"></i></div>'+
    '<p class="sub">'+Math.round(pos/tot*100)+' % agradables · '+Math.round(neg/tot*100)+' % desagradables. No hay una proporción ideal: todas las emociones traen información.</p></section>';
  return h;
}

