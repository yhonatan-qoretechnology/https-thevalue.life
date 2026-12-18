/* ==== 16 dic · Tareas diarias › Emociones: test, registro, Método RAÍZ y evolución ====
   Según el documento «Sistema de comprensión y transformación emocional»:
   1. Test: las 30 emociones de 0 a 100 %, cada una con «Conocer más» (su descripción).
   2. Registro emocional: ámbito, persona o situación, una o varias emociones con su intensidad y, si quieres, qué pasó.
   3. Tareas diarias = Método RAÍZ: seis fases en tres sesiones (Identificar y Comprender; Descubrir y Cuestionar;
      Construir y Actuar). Una pregunta cada vez, «No lo sé todavía» en todas, preguntas de profundización solo
      cuando las respuestas lo piden, resumen de la fase anterior y avisos de seguridad. Después, 15 días de práctica
      y una evaluación final que compara con el inicio.
   4. Evolución: emociones más frecuentes e intensas, personas y situaciones, ámbitos de bienestar y malestar,
      intensidad en el tiempo y emociones trabajadas.
   + Ejercicio PARA (Pausa, Aire, Revisar, Actuar) con un botón siempre visible.
   Datos nuevos en config/emociones (el mismo documento): t2:[{at, v:{idEmoción:0–100}}],
   reg:[{id, date, cat, per, quien, emos:[{id, i}], desc}], raiz:[{id, emo, cat, per, regId, start, a:{pregunta:respuesta},
   qi, raizFin, prac:{start, d:{fecha:{apar, senal, mirada, resp, txt, int, dif}}}, eval:{…}}].
   El test, el registro diario y los recuerdos anteriores siguen en Biblioteca, sin cambios. */
var ER_DESC = {"alegria": "Sensación de bienestar y satisfacción que aparece cuando vivimos algo que valoramos, conseguimos algo importante o simplemente disfrutamos del momento. Nos conecta con aquello que nos hace sentir vivos y nos recuerda lo que merece la pena.", "entusiasmo": "Energía emocional que despierta en nosotros las ganas de comenzar, experimentar o avanzar hacia algo que nos ilusiona. Nos impulsa a actuar, explorar posibilidades y acercarnos a aquello que deseamos vivir.", "orgullo": "Satisfacción que sentimos al reconocer nuestro propio esfuerzo, nuestras capacidades o algo que hemos conseguido. Nos permite valorar nuestro crecimiento y reconocer que somos capaces de alcanzar aquello que nos proponemos. Puede ser saludable cuando nace del reconocimiento propio y no de sentirnos superiores a los demás.", "gratitud": "Sentimiento de reconocimiento y aprecio por las cosas buenas que forman parte de nuestra vida, especialmente aquellas que hemos recibido de otras personas, de nuestras experiencias o de las circunstancias. Nos ayuda a reconocer lo que tenemos en lugar de centrarnos únicamente en lo que nos falta.", "serenidad": "Estado de tranquilidad y equilibrio interior en el que podemos estar presentes sin sentirnos dominados por la urgencia, la preocupación o la tensión. Nos permite observar lo que sucede con claridad, aceptar el momento y responder sin reaccionar impulsivamente.", "ternura": "Sentimiento de afecto, conexión y cuidado hacia otra persona, hacia nosotros mismos o hacia la vida. Se expresa mediante el deseo de acompañar, proteger, comprender y procurar el bienestar de aquello que queremos. La ternura es su expresión más delicada y cercana.", "esperanza": "Confianza en que existe la posibilidad de que algo bueno suceda, incluso cuando las circunstancias actuales son difíciles. Nos permite imaginar un futuro diferente, encontrar motivos para continuar y mantener abierta la posibilidad de cambio.", "tristeza": "Dolor emocional que aparece cuando perdemos algo importante, vivimos una situación dolorosa o sentimos que algo que deseábamos no ha sucedido. Nos invita a reconocer lo que nos importa, procesar lo ocurrido y dar espacio a aquello que necesitamos aceptar.", "decepcion": "Malestar que sentimos cuando la realidad no coincide con lo que esperábamos de una persona, una situación o de nosotros mismos. Aparece cuando nuestras expectativas se rompen y nos obliga a revisar qué esperábamos, qué sucedió realmente y qué necesitamos aceptar.", "soledad": "Sensación de desconexión emocional que aparece cuando sentimos que nos falta compañía, comprensión o una relación significativa. Podemos experimentarla incluso estando rodeados de personas. Nos señala la importancia de sentirnos vinculados, comprendidos y acompañados.", "nostalgia": "Sentimiento agridulce que aparece cuando recordamos personas, momentos o etapas de nuestra vida que ya no están presentes. Combina el cariño por lo vivido con la tristeza de no poder volver a experimentarlo de la misma manera. Nos conecta con nuestra historia y con aquello que ha sido importante para nosotros.", "desanimo": "Estado de pérdida de motivación y confianza en el que sentimos que nos faltan las ganas o la energía para continuar. Puede aparecer después de varios intentos fallidos, dificultades prolongadas o expectativas frustradas. Nos invita a revisar nuestras fuerzas, nuestros objetivos y lo que necesitamos para recuperar el impulso.", "miedo": "Reacción emocional ante una amenaza real o percibida que puede poner en peligro nuestra seguridad, bienestar o aquello que valoramos. Nos prepara para protegernos, evitar un daño o afrontar un riesgo. También puede aparecer ante situaciones desconocidas que interpretamos como peligrosas.", "ansiedad": "Estado de inquietud que aparece cuando nuestra mente anticipa posibles dificultades, peligros o resultados negativos que todavía no han sucedido. Nos mantiene pendientes de lo que podría salir mal y puede dificultarnos disfrutar del presente. La preocupación es el pensamiento repetitivo sobre esas posibilidades; la ansiedad también puede manifestarse en el cuerpo.", "inseguridad": "Sensación de duda sobre nuestro propio valor, capacidades o decisiones, especialmente cuando tememos no estar a la altura de una situación o no ser aceptados. Nos hace cuestionar nuestras posibilidades y buscar confirmación externa. Puede revelar aspectos de nosotros mismos en los que necesitamos desarrollar confianza.", "agobio": "Estado de tensión física y mental que aparece cuando percibimos que las exigencias, responsabilidades o dificultades superan los recursos que tenemos disponibles para afrontarlas. Puede hacernos sentir saturados, perder claridad y reaccionar con urgencia. Nos señala la necesidad de recuperar equilibrio, reorganizar prioridades o pedir ayuda.", "enfado": "Reacción emocional que aparece cuando percibimos una injusticia, una falta de respeto, una amenaza a nuestros límites o un obstáculo importante para conseguir algo. Nos moviliza para defender lo que consideramos importante, expresar nuestro desacuerdo o intentar cambiar una situación.", "frustracion": "Malestar que sentimos cuando encontramos obstáculos que nos impiden conseguir algo que deseamos o alcanzar un resultado esperado. Aparece cuando nuestros esfuerzos no producen el resultado que buscamos. Nos invita a revisar nuestras estrategias, expectativas y maneras de afrontar las dificultades.", "irritacion": "Estado de enfado leve o moderado que aparece ante molestias, interrupciones o situaciones que nos resultan desagradables. Puede acumularse cuando pequeñas frustraciones se repiten y hacer que reaccionemos con más intensidad de la que merece el acontecimiento. Nos invita a identificar qué está afectando nuestra tranquilidad.", "resentimiento": "Enfado o dolor emocional que permanece cuando sentimos que alguien nos ha hecho daño, nos ha tratado injustamente o no ha reparado una situación que nos afectó. Se mantiene vivo al recordar repetidamente lo sucedido y puede impedirnos avanzar. Nos invita a reconocer la herida, establecer límites y decidir cómo queremos relacionarnos con ese recuerdo.", "celos": "Emoción que aparece cuando sentimos amenazada una relación o un vínculo que consideramos importante por la posible presencia de otra persona. Puede despertar miedo a perder el afecto, la atención o el lugar que ocupamos en la vida de alguien. Nos invita a explorar nuestros temores, la confianza y nuestras necesidades afectivas.", "asco": "Reacción de aversión hacia algo que percibimos como desagradable, contaminante, dañino o profundamente contrario a nuestros límites. Puede surgir ante estímulos físicos, comportamientos o situaciones que consideramos inaceptables. Nos impulsa a tomar distancia o evitar aquello que nos produce rechazo.", "desprecio": "Actitud emocional de rechazo hacia una persona cuando la percibimos como inferior, indigna o carente de valor. Puede manifestarse mediante superioridad, descalificación o falta de respeto. Nos invita a revisar los juicios que hacemos sobre los demás y nuestra capacidad de reconocer su dignidad.", "verguenza": "Sensación dolorosa que aparece cuando creemos que hay algo en nosotros que no es aceptable y tememos que los demás lo descubran, nos juzguen o nos rechacen. Puede hacernos sentir expuestos, insuficientes o indignos de aceptación. Nos invita a revisar la imagen que tenemos de nosotros mismos y aprender a aceptarnos sin depender constantemente de la aprobación externa.", "culpa": "Malestar emocional que sentimos cuando reconocemos que hemos hecho algo que ha dañado a otra persona o que contradice nuestros valores. Nos permite tomar conciencia de nuestra responsabilidad, reconocer nuestros errores, reparar el daño cuando sea posible y actuar de manera diferente.", "envidia": "Emoción que aparece cuando vemos que otra persona tiene algo que deseamos para nosotros, como una cualidad, una oportunidad, un logro o una relación. Puede despertar comparación, frustración o sensación de carencia. También puede revelar deseos, aspiraciones o aspectos de nuestra vida que queremos desarrollar.", "sorpresa": "Reacción emocional breve que aparece cuando sucede algo inesperado y rompe nuestras previsiones. Nos lleva a prestar atención, detener momentáneamente lo que estábamos haciendo y adaptarnos a la nueva información. Puede convertirse en alegría, miedo, tristeza o enfado según cómo interpretemos lo ocurrido.", "confusion": "Estado de desconcierto que aparece cuando no conseguimos comprender una situación, interpretar lo que sucede o identificar con claridad lo que sentimos. Puede surgir cuando recibimos información contradictoria o nos encontramos ante algo que no sabemos cómo afrontar. Nos invita a detenernos, observar y buscar claridad antes de tomar decisiones.", "aburrimiento": "Sensación de falta de interés o estimulación que aparece cuando lo que estamos haciendo no consigue captar nuestra atención o no encontramos significado en ello. Puede surgir cuando necesitamos novedad, desafío, aprendizaje o una actividad más conectada con nuestros intereses.", "apatia": "Estado de desconexión en el que sentimos poca motivación, interés o implicación emocional con lo que sucede a nuestro alrededor. Podemos experimentar una sensación de indiferencia, falta de propósito o ausencia de satisfacción. Nos invita a explorar qué está afectando nuestra conexión con nosotros mismos, con los demás y con aquello que da significado a nuestra vida."};


/* ---------- Pestañas ---------- */
EM_TABS = [{id:"inicio", label:"Inicio"}, {id:"descripcion", label:"Descripción"}, {id:"actividades", label:"Meditaciones"}, {id:"test", label:"Test"},
  {id:"registro", label:"Registro"}, {id:"hoy", label:"Tareas diarias"}, {id:"evolucion", label:"Evolución"},
  {id:"emociones", label:"Mis emociones"}, {id:"resultados", label:"Resultados anteriores"}, {id:"historia", label:"Recuerdos anteriores"}, {id:"hoyant", label:"Registro diario anterior"}];
EM_ANALISIS = ["emociones", "resultados", "historia", "hoyant"];
if(typeof P12_MOD==="object") P12_MOD.emociones = {n:"Emociones", task:"hoy", test:"test", done:function(){ return erTests().length>0 || emTests().length>0; }};

/* ---------- Catálogos ---------- */
var ER_CATS = [
  {id:"familia", n:"Familia", p:["Padre","Madre","Abuelo","Abuela","Hermano","Hermana","Hijo","Hija","Otros familiares"]},
  {id:"pareja", n:"Pareja", p:["Mi pareja","Mi expareja","Alguien que me gusta"]},
  {id:"hijos", n:"Hijos", p:["Hijo","Hija","Mis hijos","La crianza"]},
  {id:"amigos", n:"Amigos", p:["Un amigo","Una amiga","Mi grupo de amigos"]},
  {id:"trabajo", n:"Trabajo", p:["Mi jefe o jefa","Un compañero","Un cliente","Mi equipo","La carga de trabajo"]},
  {id:"profesional", n:"Desarrollo profesional", p:["Mis estudios","Mi carrera","Un proyecto","Buscar trabajo"]},
  {id:"social", n:"Relaciones sociales", p:["Vecinos","Conocidos","Redes sociales","Personas desconocidas"]},
  {id:"salud", n:"Salud y cuerpo", p:["Mi salud","Mi cuerpo","Mi descanso","Mi alimentación"]},
  {id:"economia", n:"Economía", p:["Mis gastos","Mis ingresos","El ahorro","Un pago pendiente"]},
  {id:"hobbies", n:"Hobbies y tiempo libre", p:["Deporte","Ocio","Viajes","Mis aficiones"]},
  {id:"personal", n:"Desarrollo personal", p:["Mis metas","Mis hábitos","Conmigo mismo"]},
  {id:"otros", n:"Otros", p:[]}
];
var ER_CAT = {}; ER_CATS.forEach(function(c){ ER_CAT[c.id] = c; });
var ER_CUERPO = ["Pecho","Estómago","Garganta","Mandíbula","Hombros y cuello","Cabeza","Cara (calor)","Manos","Espalda","Tensión general","Nudo","Temblor"];
var ER_GANAS = ["Contestar mal o gritar","Irme","Callarme","Llorar","Esconderme","Defenderme","Pedir ayuda","Comer o picar algo","Mirar el móvil","Darle vueltas"];
var ER_FREC = ["Casi nunca","Alguna vez al mes","Cada semana","Varias veces por semana","A diario"];
var ER_NECES = ["Respeto","Reconocimiento","Cariño","Seguridad","Libertad","Ser escuchado","Justicia","Calma","Confianza","Apoyo","Autonomía","Descanso"];
var ER_PROTEGE = ["Mi imagen","Mi tiempo","Mi tranquilidad","Una relación","Mi autonomía","Mi autoestima"];
var ER_VALORES = ["Respeto","Libertad","Justicia","Honestidad","Familia","Autonomía","Reconocimiento","Seguridad","Lealtad","Cercanía afectiva","Responsabilidad","Excelencia","Autenticidad","Bondad"];
var ER_ACCION = ["Trabajar mi interpretación","Cuidar cómo me hablo","Hablar con la persona","Poner un límite","Tomar distancia","Pedir ayuda"];
var ER_NS = "__ns";
var ER_RISK = /suicid|quitarme la vida|matarme|no quiero (seguir )?vivir|no vale la pena vivir|hacerme da[nñ]o|autolesi|cortarme|acabar con todo|desaparecer para siempre|hacerle da[nñ]o|matarl[oae]s?\b|me pega|me maltrata|me amenaza/i;
var ER_FASES = [
  {n:1, t:"Identificar", p:"¿Qué estoy sintiendo?", obj:"Pasar de «me siento mal» a una emoción concreta, con su intensidad, lo que notas en el cuerpo y lo que te empuja a hacer."},
  {n:2, t:"Comprender", p:"¿Qué pasó dentro de mí?", obj:"Reconstruir la situación separando lo que ocurrió de lo que esperabas, pensaste e interpretaste."},
  {n:3, t:"Descubrir", p:"¿Qué hay detrás?", obj:"Explorar necesidades, valores, miedos y expectativas. Solo lo que de verdad reconozcas en tu experiencia."},
  {n:4, t:"Cuestionar", p:"¿Es verdad lo que estoy pensando?", obj:"Revisar tus interpretaciones sin invalidar lo que sientes: separar hechos de suposiciones y abrir otras miradas."},
  {n:5, t:"Construir", p:"¿Cómo quiero verlo?", obj:"Construir una mirada nueva, realista y coherente con tus valores, sin positivismo forzado."},
  {n:6, t:"Actuar", p:"¿Qué haré diferente?", obj:"Convertir lo aprendido en una respuesta concreta que puedas practicar en tu vida real."}
];
var ER_SES = {1:1, 2:1, 3:2, 4:2, 5:3, 6:3};

/* ---------- Banco de preguntas del Método RAÍZ ----------
   k: text | chips (varias) | one (una) | emos | ints | pct | two | three | msg. c(A,P) decide si aparece (profundización). */
function erA(P, id){ var v = (P.a || {})[id]; return v===ER_NS ? null : v; }
function erHasFam(P, fam){ return (erA(P, 'p1_emos') || [P.emo]).some(function(id){ return EM_EMO[id] && EM_EMO[id].f===fam; }); }
function erTxt(P){ return Object.keys(P.a || {}).map(function(k){ var v = P.a[k]; return typeof v==="string" ? v : Array.isArray(v) ? v.join(' ') : v && typeof v==="object" ? JSON.stringify(v) : ''; }).join(' '); }
function erEmoN(P){ var e = EM_EMO[P.emo]; return e ? emLow(e.n) : 'esta emoción'; }
var ER_NOPER = ["La carga de trabajo","La crianza","Mis estudios","Mi carrera","Un proyecto","Buscar trabajo","Redes sociales","Mi salud","Mi cuerpo","Mi descanso","Mi alimentación","Mis gastos","Mis ingresos","El ahorro","Un pago pendiente","Deporte","Ocio","Viajes","Mis aficiones","Mis metas","Mis hábitos","Conmigo mismo"];
function erEsPersona(P){ return !!P.per && ER_NOPER.indexOf(P.per)<0; }
function erQuien(P){
  if(!erEsPersona(P)) return 'la otra persona';
  var t = String(P.per);
  if(/^Mis /.test(t)) return 'tus '+t.slice(4).toLowerCase();
  if(/^Mi /.test(t)) return 'tu '+t.slice(3).toLowerCase();
  if(/^Un /.test(t)) return 'ese '+t.slice(3).toLowerCase();
  if(/^Una /.test(t)) return 'esa '+t.slice(4).toLowerCase();
  if(/^(Padre|Madre|Abuelo|Abuela|Hermano|Hermana|Hijo|Hija)$/.test(t)) return 'tu '+t.toLowerCase();
  return 'esa persona';
}
var ER_Q = [
  /* Fase 1 · Identificar */
  {id:"p1_sit", f:1, k:"text", q:function(P){ return '¿En qué situación concreta aparece '+erEmoN(P)+'? Describe la última vez que sucedió.'; }, s:"Piensa solo en la última vez: dónde estabas, con quién y qué estaba pasando.", ej:"En las comidas de los domingos, cuando hablamos de mi trabajo o de cómo educo a mis hijos."},
  {id:"p1_emos", f:1, k:"emos", q:"¿Qué emoción o emociones sentiste?", h:"Puedes marcar varias: a veces se sienten dos a la vez."},
  {id:"p1_int", f:1, k:"ints", q:"¿Con qué intensidad las sentiste?", h:"De 0 a 100 %, cada una."},
  {id:"p1x_enf", f:1, k:"one", o:["Molestia","Frustración","Indignación","Rabia"], q:"Ese enfado, ¿es más bien molestia, frustración, indignación o rabia?", c:function(A, P){ return erHasFam(P, "enf"); }, prof:true},
  {id:"p1x_tri", f:1, k:"one", o:["Decepción","Soledad","Pena","Desánimo"], q:"Esa tristeza, ¿es más bien decepción, soledad, pena o desánimo?", c:function(A, P){ return erHasFam(P, "tri"); }, prof:true},
  {id:"p1x_mie", f:1, k:"one", o:["Preocupación","Inseguridad","Ansiedad","Miedo a perder algo"], q:"Ese miedo, ¿es preocupación, inseguridad, ansiedad o miedo a perder algo?", c:function(A, P){ return erHasFam(P, "mie"); }, prof:true},
  {id:"p1x_aut", f:1, k:"one", o:["Hice algo mal (culpa)","Hay algo malo en mí (vergüenza)","No lo sé"], q:"Cuando te sientes mal contigo, ¿sientes que hiciste algo mal o que hay algo malo en ti?", c:function(A, P){ return erHasFam(P, "aut"); }, prof:true},
  {id:"p1_cuerpo", f:1, k:"chips", o:ER_CUERPO, q:"¿Dónde la notaste en tu cuerpo?", h:"Pecho, estómago, mandíbula, garganta, calor, tensión u otras sensaciones."},
  {id:"p1_ganas", f:1, k:"chips", o:ER_GANAS, q:"¿Qué ganas tuviste de hacer en ese momento?"},
  {id:"p1_hice", f:1, k:"text", q:"¿Y qué terminaste haciendo?", ej:"Tengo ganas de contestar mal, pero termino callándome y me voy antes."},
  {id:"p1_frec", f:1, k:"one", o:ER_FREC, q:"¿Con qué frecuencia te sucede?"},
  {id:"p1_donde", f:1, k:"text", q:"¿Con qué personas o en qué lugares aparece?", opt:true},
  {id:"p1x_otra", f:1, k:"emos", q:"¿Crees que hay otra emoción detrás de la que has identificado?", h:"A veces el enfado protege una tristeza o un miedo. Si no lo ves, sigue.", c:function(A, P){ return erHasFam(P, "enf") || erHasFam(P, "rec"); }, prof:true, opt:true},
  /* Fase 2 · Comprender */
  {id:"p2_hecho", f:2, k:"text", q:"¿Qué ocurrió exactamente? Descríbelo como lo grabaría una cámara: palabras, gestos y acciones, sin interpretaciones.", s:"Escribe solo lo que se vería en un vídeo: quién dijo qué y qué hizo.", ej:"Dijo: «¿Otra vez cambiando de proyecto? A tu edad ya deberías tener algo estable»."},
  {id:"p2_esperaba", f:2, k:"text", q:"¿Qué esperabas que sucediera?", ej:"Que me preguntara cómo me va o que se alegrara por mí."},
  {id:"p2x_comunic", f:2, k:"one", o:["Se lo dije claramente","Se lo insinué","Esperaba que lo entendiera solo","No lo había pensado"], q:function(P){ return '¿Le habías comunicado a '+erQuien(P)+' lo que esperabas, o esperabas que lo entendiera por sí misma?'; }, c:function(A, P){ return erEsPersona(P) && !!erA(P, 'p2_esperaba'); }, prof:true},
  {id:"p2_pense", f:2, k:"text", q:"¿Qué pensaste en ese momento? Escribe la frase tal como apareció en tu mente.", ej:"No confía en mí. Nunca le parece suficiente lo que hago."},
  {id:"p2x_desde", f:2, k:"one", o:["Desde que era niño o niña","Desde la adolescencia","Desde hace unos años","Desde hace poco","No lo sé"], q:"Ese pensamiento habla de ti. ¿Desde cuándo recuerdas tenerlo?", c:function(A, P){ return /no valgo|no importo|no soy suficiente|no sirvo|no soy capaz|nadie me|no me quieren|no merezco/i.test(String(erA(P, 'p2_pense') || '')); }, prof:true},
  {id:"p2_signif", f:2, k:"text", pre:"Cuando hace o dice eso, significa que…", q:"¿Qué significado tuvo para ti lo que ocurrió?", ej:"Cuando dice eso, significa que no confía en mí."},
  {id:"p2_perdia", f:2, k:"chips", o:["Respeto","Reconocimiento","Cariño","Confianza","Tiempo","Libertad","Tranquilidad","Apoyo","Seguridad"], q:"¿Qué sentiste que estabas perdiendo o que no estabas recibiendo?"},
  {id:"p2_protege", f:2, k:"chips", o:ER_PROTEGE, q:"¿Qué estabas intentando proteger?"},
  /* Fase 3 · Descubrir */
  {id:"p3_nec", f:3, k:"chips", o:ER_NECES, q:"¿Qué necesitabas en ese momento?"},
  {id:"p3_valor", f:3, k:"chips", o:ER_VALORES, q:"¿Qué valor personal sentiste que se estaba vulnerando?", h:"Puedes relacionarlo con tu test de Valores."},
  {id:"p3_miedo", f:3, k:"text", q:"¿Qué temías que pudiera suceder si la situación continuaba?"},
  {id:"p3_debe", f:3, k:"two", l:["Yo debería…","Los demás deberían…"], q:"Completa estas frases. ¿Qué regla personal sentiste que no se cumplía?"},
  {id:"p3_repite", f:3, k:"one", o:["Sí, a menudo","A veces","No, solo aquí","No lo sé"], q:"¿Te sucede algo parecido con otras personas o en otros ámbitos de tu vida?"},
  {id:"p3x_quien", f:3, k:"text", q:"¿Con quién más te sucede? ¿Qué tienen en común esas situaciones?", c:function(A, P){ return /^(Sí|A veces)/.test(erA(P, 'p3_repite') || ''); }, prof:true},
  {id:"p3x_desde", f:3, k:"one", o:["Desde la infancia","Desde la adolescencia","Desde hace unos años","Desde hace poco","No lo sé"], q:"¿Desde cuándo recuerdas reaccionar así?", c:function(A, P){ return /^(Sí|A veces)/.test(erA(P, 'p3_repite') || ''); }, prof:true},
  {id:"p3x_fam", f:3, k:"text", q:"¿Cómo se gestionaban estas situaciones en tu familia? ¿Qué aprendiste de ello?", c:function(A, P){ return /^(Sí|A veces)/.test(erA(P, 'p3_repite') || ''); }, prof:true, opt:true},
  {id:"p3x_creo", f:3, k:"two", l:["Sobre mí creo que…","Sobre los demás creo que…"], q:"¿Qué crees sobre ti cuando sucede esto? ¿Y sobre los demás?", c:function(A, P){ return /^(Sí|A veces)/.test(erA(P, 'p3_repite') || ''); }, prof:true},
  {id:"p3x_proy", f:3, k:"one", o:["Sí","Puede que sí","No"], q:"¿Lo que te molesta de esa persona es algo que también rechazas en ti?", c:function(A, P){ return /^(Sí|A veces)/.test(erA(P, 'p3_repite') || '') && (erHasFam(P, "enf") || erHasFam(P, "rec")); }, prof:true, opt:true},
  /* Fase 4 · Cuestionar */
  {id:"p4_cred0", f:4, k:"pct", lo:"No lo creo", hi:"Lo creo totalmente", q:function(P){ var t = erA(P, 'p2_pense'); return t ? 'Ahora mismo, ¿cuánto crees este pensamiento: «'+String(t).slice(0, 160)+'»?' : '¿Cuánto crees ahora mismo lo que pensaste en ese momento?'; }},
  {id:"p4_hecho", f:4, k:"two", l:["Lo que es un hecho","Lo que es interpretación o suposición"], q:"De lo que has escrito, ¿qué parte es un hecho y qué parte es una interpretación?", ej:"Hecho: dijo esas palabras. Suposición: «no confía en mí»."},
  {id:"p4_real", f:4, k:"one", o:["No: es sobre todo mi interpretación","En parte","Sí: hay desprecio, humillación o maltrato"], q:"¿Lo que piensas se apoya en hechos reales de desprecio, humillación o maltrato?"},
  {id:"p4_datos", f:4, k:"two", l:["Datos que apoyan mi interpretación","Datos que no encajan con ella"], q:"¿Qué datos apoyan tu interpretación? ¿Cuáles no encajan?", ej:"Apoyan: me critica a menudo. No encajan: me ayudó a montar mi primer negocio."},
  {id:"p4_alt", f:4, k:"two", l:["Otra explicación posible","Y otra más"], q:"¿Qué otras dos explicaciones podría haber para lo que sucedió?", c:function(A, P){ return !/^Sí/.test(erA(P, 'p4_real') || ''); }},
  {id:"p4_mente", f:4, k:"one", o:["Sí","Puede ser","No, me lo dijo"], q:function(P){ return '¿Estás interpretando las intenciones de '+erQuien(P)+' sin habérselas preguntado?'; }, c:function(A, P){ return erEsPersona(P) && !/^Sí/.test(erA(P, 'p4_real') || ''); }},
  {id:"p4x_comprobar", f:4, k:"text", q:"¿Cómo podrías comprobar si lo que piensas sobre sus intenciones es cierto?", c:function(A, P){ return /^(Sí|Puede)/.test(erA(P, 'p4_mente') || ''); }, prof:true},
  {id:"p4x_gen", f:4, k:"text", q:"Usas palabras como «siempre» o «nunca». ¿De verdad pasa todas las veces? ¿Recuerdas alguna vez en que no fue así?", c:function(A, P){ return /\b(siempre|nunca|todo el mundo|nadie|jamás)\b/i.test(erTxt(P)); }, prof:true},
  {id:"p4x_exig", f:4, k:"one", o:["Una necesidad absoluta","Una preferencia muy importante para mí"], q:"Cuando piensas que alguien debería comportarse de cierta manera, ¿es una necesidad absoluta o una preferencia muy importante?", c:function(A, P){ return /deber[ií]a|tiene que|tienen que/i.test(erTxt(P)); }, prof:true},
  {id:"p4x_pasado", f:4, k:"one", o:["Solo a lo de hoy","También a algo que ya viví","No lo sé"], q:"¿Estás reaccionando solo a lo que pasa hoy o también a algo que ya viviste?", c:function(A, P){ return !!erA(P, 'p2x_desde') || /^(Sí|A veces)/.test(erA(P, 'p3_repite') || ''); }, prof:true},
  {id:"p4x_expect", f:4, k:"text", q:function(P){ return '¿Qué esperas que '+erQuien(P)+' te dé? ¿Es algo que realmente puede ofrecerte?'; }, c:function(A, P){ return erEsPersona(P) && !!erA(P, 'p2_esperaba'); }, prof:true, opt:true},
  {id:"p4_dep", f:4, k:"two", l:["Depende de mí","No depende de mí"], q:"¿Qué parte de esta situación depende de ti y qué parte no?"},
  {id:"p4_amigo", f:4, k:"text", q:"Si un buen amigo te contara exactamente lo mismo, ¿qué le dirías?"},
  {id:"p4_cred1", f:4, k:"pct", lo:"No lo creo", hi:"Lo creo totalmente", q:"Después de revisarlo, ¿cuánto crees ahora aquel pensamiento?", c:function(A, P){ return erA(P, 'p4_cred0')!=null; }},
  /* Fase 5 · Construir */
  {id:"p5_frase", f:5, k:"text", q:"Después de todo lo que has descubierto, ¿cómo describirías ahora la situación en una frase justa y realista?", ej:"Mi madre se preocupa a su manera y esa manera me duele. Puedo entender su miedo sin aceptar que me hable con desprecio."},
  {id:"p5_accion", f:5, k:"chips", o:ER_ACCION, q:"¿Qué parte vas a trabajar en ti y qué parte requiere una acción hacia fuera?"},
  {id:"p5_acepto", f:5, k:"two", l:["Lo que acepto","Lo que no estoy dispuesto a aceptar"], q:"¿Qué necesitas aceptar? ¿Y qué no estás dispuesto a aceptar?", ej:"Acepto que se preocupa por mí. No acepto las críticas delante de mis hijos."},
  {id:"p5x_resig", f:5, k:"one", o:["Me permite estar en paz","Implica tolerar algo que me hace daño"], q:"Aceptar esta situación, ¿te permite estar en paz o implica tolerar algo que te hace daño?", c:function(A, P){ var v = erA(P, 'p5_acepto'); return !!(v && v[0]); }, prof:true},
  {id:"p5_darme", f:5, k:"text", q:function(P){ var n = erA(P, 'p3_nec'); return '¿Cómo puedes darte '+(n && n.length ? emLow(n[0]) : 'lo que necesitabas')+' sin depender solo de otra persona?'; }},
  {id:"p5x_valor", f:5, k:"text", q:"¿El comportamiento de la otra persona define tu valor o habla de su manera de actuar?", c:function(A, P){ return erEsPersona(P); }, prof:true, opt:true},
  {id:"p5x_aprob", f:5, k:"text", q:"¿Cómo actuarías si no necesitaras la aprobación de esa persona?", c:function(A, P){ return (erA(P, 'p3_nec') || []).concat(erA(P, 'p2_perdia') || []).indexOf("Reconocimiento")>=0; }, prof:true, opt:true},
  {id:"p5_amable", f:5, k:"text", q:"Escribe una frase amable y constructiva que quieras recordar cuando vuelvas a sentir esta emoción.", ej:"Su crítica habla de su miedo, no de mi valor."},
  {id:"p5_quien", f:5, k:"one", o:ER_VALORES, q:"¿Quién quieres ser en esta situación? Elige el valor que quieres que guíe tu respuesta."},
  /* Fase 6 · Actuar */
  {id:"p6_dejar", f:6, k:"text", q:"¿Qué haces ahora en esta situación que quieres dejar de hacer?"},
  {id:"p6_hare", f:6, k:"text", q:"¿Qué harás en su lugar? Una acción concreta que puedas llevar a cabo.", ej:"Haré tres respiraciones lentas y responderé con la frase que he preparado."},
  {id:"p6_plan", f:6, k:"three", l:["Cuando suceda…","…y note (señal en mi cuerpo)…","…voy a…"], q:"Completa tu plan."},
  {id:"p6_msg", f:6, k:"msg", q:"¿Necesitas comunicarle algo a alguien? Prepara tu mensaje."},
  {id:"p6x_lim", f:6, k:"three", l:["El límite que voy a poner","Cómo lo comunicaré","Qué haré si no se respeta"], q:"Necesitas poner un límite. Prepáralo.", c:function(A, P){ return (erA(P, 'p5_accion') || []).indexOf("Poner un límite")>=0 || /daño/.test(erA(P, 'p5x_resig') || '') || /^Sí/.test(erA(P, 'p4_real') || ''); }, prof:true},
  {id:"p6_dific", f:6, k:"text", q:"¿Qué podría dificultar que actúes así? ¿Qué harás si sucede?"},
  {id:"p6x_recaida", f:6, k:"text", q:"Si vuelves a reaccionar como antes, ¿qué puedes aprender de ello y qué harás diferente la próxima vez?", prof:true, opt:true},
  {id:"p6_avance", f:6, k:"text", q:"¿Cómo sabrás que estás avanzando?"}
];
var ER_QI = {}; ER_Q.forEach(function(q, i){ q.i = i; ER_QI[q.id] = q; });

/* ---------- Datos ---------- */
function erM(){ var m = emMem(); if(!Array.isArray(m.t2)) m.t2 = []; if(!Array.isArray(m.reg)) m.reg = []; if(!Array.isArray(m.raiz)) m.raiz = []; return m; }
function erTests(){ return erM().t2; }
function erUid(p){ return (p || 'r')+Date.now().toString(36)+Math.random().toString(36).slice(2, 6); }
function erP(id){ return erM().raiz.filter(function(x){ return x.id===id; })[0] || null; }
function erVis(P){ return ER_Q.filter(function(q){ return !q.c || q.c(P.a || {}, P); }); }
function erHas(P, q){ var v = (P.a || {})[q.id]; if(v===ER_NS) return true; if(q.k==="msg") return !!(v && v.si); if(v==null || v==='') return false; if(Array.isArray(v)) return v.length>0 && v.some(function(x){ return String(x||'').trim(); }); if(typeof v==="object") return Object.keys(v).length>0; return String(v).trim().length>0; }
function erQText(q, P){ return typeof q.q==="function" ? q.q(P) : q.q; }
function erFaseDone(P, f){ return erVis(P).filter(function(q){ return q.f===f && !q.opt; }).every(function(q){ return erHas(P, q); }); }
function erSesDone(P, s){ return [1,2,3,4,5,6].filter(function(f){ return ER_SES[f]===s; }).every(function(f){ return erFaseDone(P, f); }); }
function erRisk(P){ return ER_RISK.test(erTxt(P)); }
function erPrincipalInt(P){ var I = erA(P, 'p1_int') || {}; return I[P.emo]!=null ? I[P.emo] : (Object.keys(I).length ? I[Object.keys(I)[0]] : null); }
function erPracDays(P){ return Object.keys((P.prac || {}).d || {}).sort(); }
function erPracDay(P){ return P.prac ? Math.min(15, fzDaysAgo(P.prac.start)+1) : 0; }
function erState(P){ return P.eval ? "fin" : P.prac ? "prac" : P.raizFin ? "plan" : "raiz"; }
function erFmt(v, q){
  if(v===ER_NS) return 'No lo sé todavía';
  if(v==null) return '';
  if(q && q.k==="ints") return Object.keys(v).map(function(id){ return (EM_EMO[id] ? EM_EMO[id].n : id)+' '+v[id]+' %'; }).join(', ');
  if(q && q.k==="emos") return v.map(function(id){ return EM_EMO[id] ? EM_EMO[id].n : id; }).join(', ');
  if(q && q.k==="pct") return v+' %';
  if(q && (q.k==="two" || q.k==="three")) return v.map(function(x, i){ return x ? q.l[i]+' '+x : ''; }).filter(Boolean).join(' · ');
  if(q && q.k==="msg") return v.si==="Sí" ? erMsgText(v) : 'No por ahora';
  if(Array.isArray(v)) return v.join(', ');
  return String(v);
}
function erMsgText(v){ var f = v.f || []; return '«Cuando pasó '+(f[0]||'…')+', me sentí '+(f[1]||'…')+' porque necesito '+(f[2]||'…')+'. Te pido '+(f[3]||'…')+'».'; }

/* ---------- Piezas ---------- */
function erChips(key, opts, sel, one){
  sel = one ? (sel ? [sel] : []) : (sel || []);
  return '<div class="vs-chips" role="group">'+opts.map(function(o){ var on = sel.indexOf(o)>=0;
    return '<button type="button" class="vs-chip'+(on ? ' is-on' : '')+'" aria-pressed="'+on+'" data-er-chip="'+esc(key)+'" data-er-v="'+esc(o)+'"'+(one ? ' data-er-one="1"' : '')+'>'+esc(o)+'</button>'; }).join('')+'</div>';
}
function erEmoPick(key, sel){
  sel = sel || [];
  return '<div class="er-emos">'+EM_FAM_ORDER.map(function(k){ var f = EM_FAMS[k];
    return '<div class="er-emo-f"><span class="er-emo-fn"><i style="background:'+f.col+'"></i>'+esc(f.n)+'</span><div class="vs-chips">'+EM_EMOS.filter(function(e){ return e.f===k; }).map(function(e){ var on = sel.indexOf(e.id)>=0;
      return '<button type="button" class="vs-chip'+(on ? ' is-on' : '')+'" aria-pressed="'+on+'" data-er-emo="'+esc(key)+'" data-er-v="'+e.id+'">'+esc(e.n)+'</button>'; }).join('')+'</div></div>';
  }).join('')+'</div>';
}
function erSafeHTML(kind){
  return '<section class="card em-support er-safe">'+(kind==="risk"
    ? '<h3>Antes de seguir, lo más importante eres tú</h3><p>Algo de lo que has escrito suena a mucho dolor o a peligro. Deja el ejercicio por ahora. Si piensas en hacerte daño o alguien corre peligro, llama ya al <b>024</b> (línea de atención a la conducta suicida, gratuita, 24 horas) o al <b>112</b> si es una emergencia. Si sufres maltrato o violencia de género, el <b>016</b> te atiende y no deja rastro en la factura.</p><p class="sub">Hablar con alguien de confianza o con un profesional puede ayudarte mucho. Tus respuestas están guardadas.</p>'
    : '<h3>Paramos aquí</h3><p>Tu avance está guardado y puedes seguir cuando quieras. Si te sirve ahora: apoya los pies en el suelo y suelta el aire despacio, más largo de lo que entra, cinco veces. Nombra tres cosas que veas a tu alrededor.</p><p class="sub">Si lo que sientes te desborda, habla con alguien de confianza o con un profesional. Si piensas en hacerte daño, llama al <b>024</b> (gratuito, 24 horas); en una emergencia, al <b>112</b>.</p>')+'</section>';
}
function erParaBtn(){ return '<button type="button" class="er-para-btn" data-er="para">'+iconSVG('activity',15)+'<span>Ejercicio PARA</span></button>'; }

/* ---------- 1 · Test ---------- */
function erTestFormHTML(){
  var D = state.erDraft = state.erDraft || {}, n = Object.keys(D).length, last = erTests().length ? erTests()[erTests().length-1] : null;
  var h = '<section class="card vs-hero"><span class="fz-stepk">Test de emociones · 30 emociones</span><h2 class="val-hero-t">¿Cuánto están presentes en tu vida?</h2>'+
    '<p>Mueve cada barra de 0 a 100 %. 0 % es «no me identifico o casi no la siento»; 100 %, «la siento con mucha frecuencia o intensidad». Si dudas, toca «Conocer más».</p>'+
    '<div class="vs-prog"><span id="er-n">'+n+'</span> de 30 respondidas'+'<span class="vs-bar"><i style="width:'+(n*100/30)+'%"></i></span></div></section>';
  EM_FAM_ORDER.forEach(function(k){ var f = EM_FAMS[k];
    h += '<section class="card vs-tcat"><div class="fz-dom"><span class="fz-dot" style="background:'+f.col+'"></span>'+esc(f.n)+'</div>'+
      EM_EMOS.filter(function(e){ return e.f===k; }).map(function(e){
        return '<div class="vs-ti" id="er-ti-'+e.id+'"><div class="vs-ti-h"><b>'+esc(e.n)+'</b><button type="button" class="vs-link" data-er="mas:'+e.id+'" aria-expanded="'+(!!(state.erMas||{})[e.id])+'">'+iconSVG('book',13)+'<span>Conocer más</span></button></div>'+
          ((state.erMas||{})[e.id] ? '<p class="er-mas">'+esc(ER_DESC[e.id] || e.def)+'</p>' : '')+
          tvPctHTML('data-er-t="'+e.id+'"', D[e.id]!=null ? D[e.id] : null, 'No la siento', 'Mucho', e.n)+
          (last && last.v[e.id]!=null ? '<p class="vs-prev">La última vez: '+last.v[e.id]+' %</p>' : '')+'</div>';
      }).join('')+'</section>';
  });
  return h + '<div class="vs-savebar"><p class="vs-err" id="er-test-err" role="alert"></p>'+(erTests().length ? '<button type="button" class="btn" data-er="testno">Cancelar</button>' : '')+
    '<button type="button" class="btn primary" data-er="testsave">'+iconSVG('check',15)+'<span>Guardar test</span></button></div>';
}
function erTestResHTML(){
  var T = erTests(), L = T[T.length-1], P = T.length>1 ? T[T.length-2] : null;
  var ids = Object.keys(L.v).sort(function(a, b){ return L.v[b]-L.v[a]; });
  function lista(f){ var x = ids.filter(function(id){ return EM_EMO[id] && f(EM_EMO[id]); });
    return '<ol class="vs-res">'+x.map(function(id, i){ var v = L.v[id], d = P && P.v[id]!=null ? v - P.v[id] : null;
      return '<li><span class="vs-res-n">'+(i+1)+'</span><div class="vs-res-b"><div class="vs-res-h"><b>'+esc(EM_EMO[id].n)+'</b><span class="vs-res-p">'+v+' %'+(d ? ' <em class="'+(d>0 ? 'is-up' : 'is-down')+'">'+(d>0 ? '+' : '')+d+'</em>' : '')+'</span></div><span class="vs-bar"><i style="width:'+v+'%;background:'+EM_FAMS[EM_EMO[id].f].col+'"></i></span></div></li>'; }).join('')+'</ol>'; }
  return '<section class="card vs-hero"><span class="fz-stepk">Tus resultados · test del '+esc(fzFDate(L.at.slice(0, 10)))+'</span><h2 class="val-hero-t">Tu punto de partida emocional</h2>'+
    '<p>Ordenadas de más a menos presentes. Es una referencia para ver tu evolución, no un diagnóstico.</p>'+
    '<div class="vs-actions"><button type="button" class="btn primary" data-diario-module-tab="registro">'+iconSVG('plus',14)+'<span>Hacer un registro</span></button><button type="button" class="btn" data-er="testnew">'+iconSVG('refresh',14)+'<span>Repetir el test</span></button></div></section>'+
    '<div class="er-two"><section class="card"><h3>Agradables</h3>'+lista(function(e){ return e.v==="+"; })+'</section><section class="card"><h3>Difíciles</h3>'+lista(function(e){ return e.v!=="+"; })+'</section></div>'+
    '<section class="card"><h3>Tus tests</h3><ul class="vs-hist">'+T.slice().reverse().map(function(t){ var k = Object.keys(t.v), neg = k.filter(function(id){ return EM_EMO[id] && EM_EMO[id].v!=="+"; });
      return '<li><span>'+esc(fzFDate(t.at.slice(0, 10)))+'</span><b>'+Math.round(neg.reduce(function(a, id){ return a + t.v[id]; }, 0)/Math.max(1, neg.length))+' %</b><span class="sub">media de las emociones difíciles</span></li>'; }).join('')+'</ul></section>';
}
function erTestHTML(){ return erPasos('test') + (state.erTestOpen || !erTests().length ? erTestFormHTML() : erTestResHTML()); }

/* ---------- 2 · Registro emocional ---------- */
function erRegForm(){ return state.erReg = state.erReg || {cat:null, per:null, quien:"", emos:[], ints:{}, desc:""}; }
function erRegHTML(){
  var F = erRegForm(), m = erM(), C = F.cat ? ER_CAT[F.cat] : null, ed = !!F.editId;
  var h = erPasos('registro') + '<section class="card'+(ed ? ' fz-editing' : '')+' er-reg"><span class="fz-stepk">'+(ed ? 'Editando un registro' : 'Nuevo registro')+'</span><h3>¿Qué has sentido estos días?</h3>'+
    '<p class="sub">Registra las emociones que más se repiten o más te afectan, no todas. Así se construye tu mapa emocional.</p>'+
    '<p class="fz-q">1. ¿En qué ámbito de tu vida?</p>'+erChips('reg:cat', ER_CATS.map(function(c){ return c.n; }), C ? C.n : null, true)+
    (C && C.p.length ? '<p class="fz-q">2. ¿Con quién o con qué situación?</p>'+erChips('reg:per', C.p, F.per, true) : '')+
    (C ? '<input type="text" class="fz-input" id="er-reg-quien" maxlength="80" placeholder="'+(C.p.length ? 'Otra persona o situación (opcional)' : '¿Con quién o con qué situación?')+'" value="'+esc(F.quien)+'" aria-label="Otra persona o situación">' : '')+
    '<p class="fz-q">3. ¿Qué emociones? Puedes marcar varias</p>'+erEmoPick('reg:emos', F.emos)+
    (F.emos.length ? '<p class="fz-q">4. ¿Cuánto te afecta cada una?</p>'+F.emos.map(function(id){ return '<div class="er-int"><b>'+esc(EM_EMO[id].n)+'</b>'+tvPctHTML('data-er-ri="'+id+'"', F.ints[id]!=null ? F.ints[id] : null, 'No me afecta', 'Me afecta muchísimo', EM_EMO[id].n)+'</div>'; }).join('') : '')+
    '<p class="fz-q">5. ¿Qué ocurrió? (opcional)</p><textarea class="fz-input vd-ta" id="er-reg-desc" rows="3" maxlength="1500" placeholder="Qué pasó o qué situación lo provocó">'+esc(F.desc)+'</textarea>'+
    '<div class="vs-savebar"><p class="vs-err" id="er-reg-err" role="alert"></p>'+(ed ? '<button type="button" class="btn" data-er="regcancel">Cancelar</button>' : '')+
      '<button type="button" class="btn primary" data-er="regsave">'+iconSVG('check',15)+'<span>'+(ed ? 'Guardar cambios' : 'Guardar registro')+'</span></button></div></section>';
  if(m.reg.length){
    h += '<section class="card"><h3>Tus registros ('+m.reg.length+')</h3>'+m.reg.slice().reverse().slice(0, state.erRegAll ? 999 : 8).map(function(r){
      return '<div class="er-ritem"><div class="er-ritem-h"><b>'+esc((ER_CAT[r.cat]||{}).n || 'Otros')+(r.per || r.quien ? ' · '+esc([r.per, r.quien].filter(Boolean).join(', ')) : '')+'</b><span class="fz-date">'+esc(fzFDate(r.date))+'</span></div>'+
        '<div class="er-ritem-e">'+r.emos.map(function(e){ var E = EM_EMO[e.id]; return E ? '<span class="er-epill" style="--c:'+EM_FAMS[E.f].col+'">'+esc(E.n)+' <b>'+(e.i!=null ? e.i+' %' : '')+'</b></span>' : ''; }).join('')+'</div>'+
        (r.desc ? '<p class="sub">'+esc(r.desc)+'</p>' : '')+
        '<div class="er-ritem-a"><button type="button" class="vs-link is-strong" data-er="raizreg:'+r.id+'">'+iconSVG('sparkles',13)+'<span>Trabajar con el Método RAÍZ</span></button>'+
        '<button type="button" class="vs-link" data-er="regedit:'+r.id+'">'+iconSVG('edit',13)+'<span>Editar</span></button><button type="button" class="vs-link is-danger" data-er="regdel:'+r.id+'">Eliminar</button></div></div>';
    }).join('')+(m.reg.length>8 && !state.erRegAll ? '<button type="button" class="vs-link" data-er="regall">Ver los '+m.reg.length+' registros</button>' : '')+'</section>';
  }
  return h;
}

/* ---------- 3 · Tareas diarias: Método RAÍZ ---------- */
function erPasos(view){
  var P = [["test","Test"],["registro","Registro"],["hoy","Método RAÍZ"],["evolucion","Evolución"]];
  return '<div class="er-top">'+erParaBtn()+'</div><ol class="vs-steps" aria-label="Cómo funciona">'+P.map(function(p, i){ return '<li class="'+(p[0]===view ? 'is-cur' : '')+'"><button type="button" data-diario-module-tab="'+p[0]+'"><span>'+(i+1)+'</span>'+p[1]+'</button></li>'; }).join('')+'</ol>';
}
function erHoyHTML(){
  if(state.erCur){ var P = erP(state.erCur); if(P) return erPasos('hoy') + erProcHTML(P); state.erCur = null; }
  var m = erM(), h = erPasos('hoy');
  h += '<section class="card vs-hero"><span class="fz-stepk">Método RAÍZ · comprender para transformar</span><h2 class="val-hero-t">Trabaja una emoción concreta, en una situación concreta</h2>'+
    '<p>Seis fases en tres sesiones cortas: <b>Identificar</b> y <b>Comprender</b>; <b>Descubrir</b> y <b>Cuestionar</b>; <b>Construir</b> y <b>Actuar</b>. Después, 15 días de práctica en tu vida real. Una pregunta cada vez, y siempre puedes responder «No lo sé todavía».</p>'+
    '<div class="er-flow">'+ER_FASES.map(function(F){ return '<span><b>'+F.n+'</b>'+esc(F.t)+'</span>'; }).join('')+'</div></section>';
  var act = m.raiz.filter(function(P){ return !P.eval; }), fin = m.raiz.filter(function(P){ return P.eval; });
  if(act.length) h += '<section class="card"><h3>Tus procesos</h3><div class="er-plist">'+act.map(erProcRow).join('')+'</div></section>';
  var regs = m.reg.slice().reverse().slice(0, 6);
  h += '<section class="card"><h3>Empieza un proceso nuevo</h3>'+
    (regs.length ? '<p class="fz-q">Desde tu registro</p><div class="er-plist">'+regs.map(function(r){ var e = r.emos.slice().sort(function(a, b){ return (b.i||0)-(a.i||0); })[0], E = e && EM_EMO[e.id];
      return E ? '<button type="button" class="er-prow" data-er="raizreg:'+r.id+'"><span class="er-epill" style="--c:'+EM_FAMS[E.f].col+'">'+esc(E.n)+'</span><span class="er-prow-t">'+esc(r.per || r.quien || (ER_CAT[r.cat]||{}).n || '')+'</span><span class="sub">'+esc(fzFDate(r.date))+'</span>'+iconSVG('chevronRight',14)+'</button>' : ''; }).join('')+'</div>'
      : '<p class="sub">Aún no tienes registros. Puedes registrar primero lo que sientes o elegir directamente una emoción.</p><button type="button" class="btn" data-diario-module-tab="registro">'+iconSVG('plus',14)+'<span>Hacer un registro</span></button>')+
    '<p class="fz-q">O elige una emoción</p>'+erEmoPick('new:emo', state.erNewEmo ? [state.erNewEmo] : [])+
    (state.erNewEmo ? '<div class="vs-savebar"><button type="button" class="btn primary" data-er="raiznew">'+iconSVG('play',14)+'<span>Empezar con '+esc(EM_EMO[state.erNewEmo].n)+'</span></button></div>' : '')+'</section>';
  if(fin.length) h += '<section class="card"><h3>Procesos terminados</h3><div class="er-plist">'+fin.map(erProcRow).join('')+'</div></section>';
  return h;
}
function erProcRow(P){
  var E = EM_EMO[P.emo], st = erState(P), vis = erVis(P).filter(function(q){ return !q.opt; }), n = vis.filter(function(q){ return erHas(P, q); }).length;
  var lab = st==="fin" ? 'Terminado' : st==="prac" ? 'Práctica · día '+erPracDay(P)+' de 15' : st==="plan" ? 'Plan listo' : 'Sesión '+(erSesDone(P, 2) ? 3 : erSesDone(P, 1) ? 2 : 1)+' de 3 · '+Math.round(n*100/Math.max(1, vis.length))+' %';
  return '<button type="button" class="er-prow" data-er="open:'+P.id+'"><span class="er-epill" style="--c:'+(E ? EM_FAMS[E.f].col : '#888')+'">'+esc(E ? E.n : '')+'</span><span class="er-prow-t">'+esc(P.per || (ER_CAT[P.cat]||{}).n || 'Situación')+'</span><span class="vs-tag">'+esc(lab)+'</span>'+iconSVG('chevronRight',14)+'</button>';
}
function erProcHTML(P){
  var st = erState(P), E = EM_EMO[P.emo];
  var h = '<div class="vd-fhead"><button type="button" class="fz-link" data-er="close">'+iconSVG('chevronLeft',13)+' Todos los procesos</button></div>';
  if(erRisk(P)) h += erSafeHTML("risk");
  if(state.erStop===P.id) return h + erSafeHTML("stop") + '<section class="card"><div class="vs-actions"><button type="button" class="btn primary" data-er="goon">Seguir con el ejercicio</button><button type="button" class="btn" data-er="para">Hacer el ejercicio PARA</button></div></section>';
  if(st==="raiz") return h + erQuestionHTML(P);
  if(st==="plan") return h + erInformeHTML(P, true);
  if(st==="prac") return h + erPracHTML(P);
  return h + erFinalHTML(P);
}
function erQuestionHTML(P){
  var vis = erVis(P), cur = ER_QI[P.qi] && vis.indexOf(ER_QI[P.qi])>=0 ? ER_QI[P.qi] : (vis.filter(function(q){ return !erHas(P, q); })[0] || vis[vis.length-1]);
  P.qi = cur.id;
  var F = ER_FASES[cur.f-1], ses = ER_SES[cur.f], sesQ = vis.filter(function(q){ return ER_SES[q.f]===ses; }), pos = sesQ.indexOf(cur), fq = vis.filter(function(q){ return q.f===cur.f; });
  var first = fq.indexOf(cur)===0, v = (P.a || {})[cur.id], nudge = state.erNudge===cur.id, E = EM_EMO[P.emo];
  var idx = vis.indexOf(cur), last = idx===vis.length-1, nextQ = vis[idx+1], endSes = !nextQ || ER_SES[nextQ.f]!==ses;
  var h = '<section class="card er-qcard"><div class="er-qtop"><span class="er-epill" style="--c:'+(E ? EM_FAMS[E.f].col : '#888')+'">'+esc(E ? E.n : '')+'</span>'+(P.per ? '<span class="sub">'+esc(P.per)+'</span>' : '')+'</div>'+
    '<div class="er-ses">'+[1,2,3].map(function(s){ return '<span class="'+(s===ses ? 'is-cur' : erSesDone(P, s) ? 'is-ok' : '')+'">Sesión '+s+'</span>'; }).join('')+'</div>'+
    '<span class="vs-bar"><i style="width:'+Math.round((pos+1)*100/sesQ.length)+'%"></i></span>'+
    '<span class="fz-stepk">Fase '+F.n+' · '+esc(F.t)+' · pregunta '+(pos+1)+' de '+sesQ.length+(cur.prof ? ' · para profundizar' : '')+(cur.opt ? ' · opcional' : '')+'</span>';
  if(first){
    var prevF = cur.f>1 ? ER_FASES[cur.f-2] : null, res = prevF ? vis.filter(function(q){ return q.f===prevF.n && erHas(P, q) && P.a[q.id]!==ER_NS; }).slice(0, 5) : [];
    if(res.length) h += '<div class="er-sum"><p class="er-sum-t">Lo que descubriste en «'+esc(prevF.t)+'»</p><ul>'+res.map(function(q){ var t = erFmt(P.a[q.id], q); return '<li>'+esc(t.length>200 ? t.slice(0, 197)+'…' : t)+'</li>'; }).join('')+'</ul><p class="sub">¿Es así? Si algo no encaja, <button type="button" class="fz-link" data-er="go:'+res[0].id+'">vuelve y corrígelo</button>.</p></div>';
    h += '<div class="er-fase"><b>'+esc(F.p)+'</b><p>'+esc(F.obj)+'</p></div>';
  }
  var ref = cur.id==="p4_hecho" ? erA(P, 'p2_hecho') : cur.id==="p6_dejar" ? erA(P, 'p1_hice') : cur.id==="p5_darme" ? null : cur.id==="p4_datos" ? erA(P, 'p2_signif') : null;
  if(ref) h += '<p class="sub er-ref">Escribiste: <b>«'+esc(String(ref).slice(0, 240))+'»</b></p>';
  h += '<h3 class="er-q" id="er-q">'+esc(erQText(cur, P))+'</h3>'+(cur.h ? '<p class="sub">'+esc(cur.h)+'</p>' : '');
  if(nudge) h += '<div class="er-nudge"><b>No pasa nada si no lo sabes.</b> '+esc(cur.s || 'Prueba con lo primero que te venga, aunque sea una palabra.')+(cur.ej ? '<br><span class="sub">Ejemplo: '+esc(cur.ej)+'</span>' : '')+'</div>';
  if(v===ER_NS) h += '<p class="er-ns">Marcaste «No lo sé todavía». Puedes responder ahora o seguir.</p>';
  var val = v===ER_NS ? null : v;
  if(cur.k==="text") h += (cur.pre ? '<p class="er-pre">'+esc(cur.pre)+'</p>' : '')+'<textarea class="fz-input vd-ta" rows="4" maxlength="2000" data-er-a="'+cur.id+'" aria-labelledby="er-q">'+esc(val || '')+'</textarea>'+
    (cur.ej && !nudge ? '<details class="er-ej"><summary>Ver un ejemplo</summary><p class="sub">'+esc(cur.ej)+'</p></details>' : '');
  else if(cur.k==="chips") h += erChips('a:'+cur.id, cur.o, val)+'<input type="text" class="fz-input" maxlength="120" data-er-ax="'+cur.id+'" placeholder="Otra (escríbela)" value="'+esc((P.ax || {})[cur.id] || '')+'" aria-label="Otra">';
  else if(cur.k==="one") h += erChips('a1:'+cur.id, cur.o, val, true);
  else if(cur.k==="emos") h += erEmoPick('a:'+cur.id, val);
  else if(cur.k==="ints"){ var em = erA(P, 'p1_emos') || [P.emo]; h += em.map(function(id){ return EM_EMO[id] ? '<div class="er-int"><b>'+esc(EM_EMO[id].n)+'</b>'+tvPctHTML('data-er-ai="'+id+'"', (val || {})[id]!=null ? val[id] : null, 'Nada', 'Muchísimo', EM_EMO[id].n)+'</div>' : ''; }).join('');
    if(val && Object.keys(val).some(function(k){ return val[k]>=90; })) h += '<div class="er-nudge">Está muy intensa. Antes de seguir, respira despacio un par de minutos. Si te desborda, para: puedes continuar más tarde.</div>'; }
  else if(cur.k==="pct") h += tvPctHTML('data-er-ap="'+cur.id+'"', val, cur.lo, cur.hi, erQText(cur, P));
  else if(cur.k==="two" || cur.k==="three"){ var arr = val || [], pre = cur.id==="p6_plan" && !val ? [erA(P, 'p1_sit') || '', (erA(P, 'p1_cuerpo') || []).join(', '), erA(P, 'p6_hare') || ''] : null;
    h += cur.l.map(function(l, i){ return '<label class="er-two-f"><span>'+esc(l)+'</span><textarea class="fz-input vd-ta" rows="2" maxlength="800" data-er-an="'+cur.id+':'+i+'">'+esc(arr[i] || (pre ? pre[i] : '') || '')+'</textarea></label>'; }).join(''); }
  else if(cur.k==="msg"){ var M = val || {}; h += erChips('msg:'+cur.id, ["Sí","No por ahora"], M.si, true);
    if(M.si==="Sí"){ var f = M.f || [erA(P, 'p2_hecho') || '', E ? emLow(E.n) : '', (erA(P, 'p3_nec') || [])[0] ? emLow(erA(P, 'p3_nec')[0]) : '', ''];
      h += '<div class="er-msg"><label>Cuando pasó…<textarea class="fz-input vd-ta" rows="2" data-er-am="0">'+esc(f[0])+'</textarea></label><label>…me sentí…<input type="text" class="fz-input" data-er-am="1" value="'+esc(f[1])+'"></label>'+
        '<label>…porque necesito…<input type="text" class="fz-input" data-er-am="2" value="'+esc(f[2])+'"></label><label>Te pido…<textarea class="fz-input vd-ta" rows="2" data-er-am="3" placeholder="Una petición concreta">'+esc(f[3])+'</textarea></label></div>'; } }
  h += '<div class="er-nav">'+(idx>0 ? '<button type="button" class="btn" data-er="prev">'+iconSVG('chevronLeft',14)+'<span>Anterior</span></button>' : '<span></span>')+
    (!erHas(P, cur) || v===ER_NS ? '<button type="button" class="fz-link" data-er="ns">'+(nudge ? 'Sigo sin saberlo: continuar' : 'No lo sé todavía')+'</button>' : '<span></span>')+
    '<button type="button" class="btn primary" data-er="'+(last ? 'raizfin' : 'next')+'">'+(last ? iconSVG('check',15)+'<span>Terminar y ver mi plan</span>' : endSes ? '<span>Terminar la sesión '+ses+'</span>'+iconSVG('chevronRight',14) : '<span>Siguiente</span>'+iconSVG('chevronRight',14))+'</button></div>'+
    '<p class="vs-err" id="er-q-err" role="alert"></p>'+
    '<button type="button" class="er-stop" data-er="stop">Me está costando demasiado: quiero parar</button></section>';
  return h;
}
function erInformeHTML(P, cta){
  var E = EM_EMO[P.emo], vis = erVis(P);
  var h = '<section class="card vs-hero"><span class="fz-stepk">Tu plan · '+esc(E ? E.n : '')+(P.per ? ' · '+esc(P.per) : '')+'</span><h2 class="val-hero-t">Lo que has comprendido y lo que vas a hacer</h2>';
  var A = function(id){ var q = ER_QI[id]; return erFmt(erA(P, id), q); };
  var key = [["Situación", 'p1_sit'], ["Intensidad", 'p1_int'], ["Lo que pensaste", 'p2_pense'], ["Lo que necesitabas", 'p3_nec'], ["Tu nueva mirada", 'p5_frase'], ["Tu frase", 'p5_amable'], ["Tu plan", 'p6_plan']].filter(function(x){ return A(x[1]); });
  h += '<dl class="er-dl">'+key.map(function(x){ return '<dt>'+esc(x[0])+'</dt><dd>'+esc(A(x[1]))+'</dd>'; }).join('')+'</dl>';
  var c0 = erA(P, 'p4_cred0'), c1 = erA(P, 'p4_cred1');
  if(c0!=null && c1!=null) h += '<p class="er-cred">Credibilidad del pensamiento: <b>'+c0+' %</b> → <b>'+c1+' %</b></p>';
  var msg = erA(P, 'p6_msg'); if(msg && msg.si==="Sí") h += '<div class="er-sum"><p class="er-sum-t">Tu mensaje preparado</p><p>'+esc(erMsgText(msg))+'</p></div>';
  var lim = erA(P, 'p6x_lim'); if(lim && lim.some(Boolean)) h += '<div class="er-sum"><p class="er-sum-t">Tu límite</p><p>'+esc(erFmt(lim, ER_QI.p6x_lim))+'</p></div>';
  if(cta) h += '<div class="er-base"><p class="fz-q">Antes de empezar la práctica</p><b>¿Cuánto sabes reconocer esta emoción cuando aparece?</b>'+tvPctHTML('data-er-base="rec"', (P.base||{}).rec, 'Nada', 'Totalmente', 'Reconocer la emoción')+
    '<b>¿Cuánto puedes regular tu respuesta cuando aparece?</b>'+tvPctHTML('data-er-base="reg"', (P.base||{}).reg, 'Nada', 'Totalmente', 'Regular la respuesta')+'<p class="vs-err" id="er-base-err" role="alert"></p></div>';
  h += (cta ? '<div class="vs-actions"><button type="button" class="btn primary" data-er="pracstart">'+iconSVG('play',14)+'<span>Empezar los 15 días de práctica</span></button><button type="button" class="btn" data-er="go:p1_sit">Revisar respuestas</button></div>' : '')+'</section>';
  h += '<section class="card"><details class="vs-det"><summary>Todas tus respuestas</summary>'+ER_FASES.map(function(F){ var qs = vis.filter(function(q){ return q.f===F.n; });
    return '<h4 class="vs-h4">'+F.n+'. '+esc(F.t)+'</h4>'+qs.map(function(q){ var t = erHas(P, q) ? erFmt(P.a[q.id], q) : 'Pendiente'; return '<p><b>'+esc(erQText(q, P))+'</b><br>'+esc(t)+'</p>'; }).join(''); }).join('')+'</details></section>';
  return h;
}

/* ---------- 15 días de práctica ---------- */
function erPracHTML(P){
  var hoy = fzToday(), day = erPracDay(P), days = erPracDays(P), D = (P.prac.d || {})[hoy], ck = state.erPd && state.erPd.id===P.id ? state.erPd : (state.erPd = {id:P.id, f:D ? JSON.parse(JSON.stringify(D)) : {}});
  var F = ck.f, E = EM_EMO[P.emo], frase = erA(P, 'p5_amable'), plan = erA(P, 'p6_plan'), hare = erA(P, 'p6_hare');
  var h = '<section class="card vs-hero"><span class="fz-stepk">Práctica · día '+day+' de 15 · '+esc(E ? E.n : '')+'</span><h2 class="val-hero-t">Lleva lo aprendido a tu vida real</h2>'+
    '<p>No se trata de dejar de sentir '+esc(E ? emLow(E.n) : 'la emoción')+', sino de reconocerla y responder de otra manera.</p>'+
    '<div class="er-days">'+Array.from({length:15}, function(_, i){ var dd = addDaysISO(P.prac.start, i), done = !!(P.prac.d || {})[dd]; return '<i class="'+(done ? 'is-ok' : '')+(dd===hoy ? ' is-today' : '')+'" title="Día '+(i+1)+'"></i>'; }).join('')+'</div>'+
    '<div class="vs-kpis"><div><b>'+days.length+'</b><span>días registrados</span></div><div><b>'+(15-Math.min(15, day))+'</b><span>días por delante</span></div></div></section>';
  h += '<section class="card er-recuerda"><h3>Tu recordatorio</h3>'+(frase ? '<p class="er-frase">«'+esc(frase)+'»</p>' : '')+(plan ? '<p class="sub"><b>Tu plan:</b> '+esc(erFmt(plan, ER_QI.p6_plan))+'</p>' : hare ? '<p class="sub"><b>Lo que harás:</b> '+esc(hare)+'</p>' : '')+erParaBtn()+'</section>';
  h += '<section class="card vs-prac"><div class="vs-val-h"><div><span class="fz-stepk">Hoy · '+esc(fzFDate(hoy))+'</span><h3>'+(D ? 'Ya registraste hoy; puedes cambiarlo' : '¿Cómo fue hoy?')+'</h3></div></div>'+
    '<div class="vs-q"><b>1. ¿Apareció hoy la situación que despierta esta emoción?</b>'+erChips('pd:apar', ["Sí","No"], F.apar, true)+'</div>';
  if(F.apar==="Sí"){
    h += '<div class="vs-q"><b>2. ¿Reconociste las señales del cuerpo que te avisan?</b>'+erChips('pd:senal', ["Sí","A medias","No"], F.senal, true)+'</div>'+
      '<div class="vs-q"><b>3. ¿Aplicaste la nueva mirada que construiste?</b>'+erChips('pd:mirada', ["Sí","A medias","No"], F.mirada, true)+'</div>'+
      '<div class="vs-q"><b>4. ¿Practicaste la respuesta que elegiste?</b>'+erChips('pd:resp', ["Sí","A medias","No"], F.resp, true)+'</div>'+
      '<div class="vs-q"><b>5. ¿Qué sucedió y cómo reaccionaste?</b><textarea class="fz-input vd-ta" rows="3" data-er-pd="txt" maxlength="1500">'+esc(F.txt || '')+'</textarea></div>'+
      '<div class="vs-q"><b>Intensidad de '+esc(E ? emLow(E.n) : 'la emoción')+'</b>'+tvPctHTML('data-er-pp="int"', F.int, 'Nada', 'Muchísimo', 'Intensidad')+'</div>'+
      '<div class="vs-q"><b>6. ¿Conseguiste responder de manera diferente?</b>'+tvPctHTML('data-er-pp="dif"', F.dif, 'Nada', 'Totalmente', 'Respuesta diferente')+'</div>';
  }
  h += '<div class="vs-savebar"><p class="vs-err" id="er-pd-err" role="alert"></p><button type="button" class="btn primary" data-er="pdsave">'+iconSVG('check',15)+'<span>Guardar el día</span></button></div></section>';
  if(day>=15 || days.length>=15) h += '<section class="card vs-hero"><h3>Has completado los 15 días</h3><p class="sub">Haz la evaluación final para comparar con cómo empezaste.</p><button type="button" class="btn primary" data-er="evalopen">Hacer la evaluación final</button></section>';
  else h += '<section class="card"><button type="button" class="vs-link" data-er="evalopen">Hacer ya la evaluación final</button></section>';
  if(state.erEvalOpen===P.id) h += erEvalFormHTML(P);
  h += erInformeHTML(P, false);
  return h;
}
function erEvalFormHTML(P){
  var V = state.erEv = state.erEv && state.erEv.id===P.id ? state.erEv : {id:P.id, v:{}};
  var it = [["int","Intensidad actual de la emoción","Nada","Muchísimo"],["cred","¿Cuánto crees ahora el pensamiento inicial?","No lo creo","Totalmente"],["rec","Tu capacidad para reconocer la emoción","Ninguna","Total"],["reg","Tu capacidad para regular tu respuesta","Ninguna","Total"]];
  return '<section class="card vs-prac" id="er-eval"><h3>Evaluación final</h3><p class="sub">El éxito no se mide solo por sentir menos: también por comprenderte mejor y responder con más conciencia.</p>'+
    it.map(function(x){ return '<div class="vs-q"><b>'+esc(x[1])+'</b>'+tvPctHTML('data-er-ev="'+x[0]+'"', V.v[x[0]], x[2], x[3], x[1])+'</div>'; }).join('')+
    '<div class="vs-q"><b>¿Con qué frecuencia aparece ahora?</b>'+erChips('ev:frec', ER_FREC, V.v.frec, true)+'</div>'+
    '<div class="vs-q"><b>Cambios en tu comportamiento</b><textarea class="fz-input vd-ta" rows="2" data-er-evt="camb">'+esc(V.v.camb || '')+'</textarea></div>'+
    '<div class="vs-q"><b>Avances y dificultades</b><textarea class="fz-input vd-ta" rows="2" data-er-evt="avan">'+esc(V.v.avan || '')+'</textarea></div>'+
    '<div class="vs-savebar"><p class="vs-err" id="er-ev-err" role="alert"></p><button type="button" class="btn primary" data-er="evalsave">'+iconSVG('check',15)+'<span>Guardar la evaluación</span></button></div></section>';
}
function erFinalHTML(P){
  var E = EM_EMO[P.emo], v = P.eval, b = P.base || {};
  function row(l, a, z, inv){ var d = (z!=null && a!=null) ? z - a : null, good = d==null ? '' : (inv ? d<0 : d>0) ? 'is-up' : d===0 ? '' : 'is-down';
    return '<tr><th>'+esc(l)+'</th><td>'+(a!=null ? a+' %' : '—')+'</td><td>'+(z!=null ? z+' %' : '—')+'</td><td class="'+good+'">'+(d!=null ? (d>0 ? '+' : '')+d : '')+'</td></tr>'; }
  return '<section class="card vs-hero"><span class="fz-stepk">Proceso terminado · '+esc(E ? E.n : '')+'</span><h2 class="val-hero-t">Tu evolución</h2><p>No se trata de dejar de sentir, sino de comprender lo que sientes para decidir cómo quieres actuar.</p>'+
    '<table class="er-tab"><thead><tr><th></th><th>Al empezar</th><th>Ahora</th><th>Cambio</th></tr></thead><tbody>'+
    row("Intensidad", erPrincipalInt(P), v.int, true)+row("Credibilidad del pensamiento", erA(P, 'p4_cred0'), v.cred, true)+row("Reconocer la emoción", b.rec, v.rec)+row("Regular tu respuesta", b.reg, v.reg)+'</tbody></table>'+
    '<p class="sub">Frecuencia: '+esc(erA(P, 'p1_frec') || '—')+' → '+esc(v.frec || '—')+' · '+erPracDays(P).length+' días de práctica registrados</p>'+
    (v.camb ? '<p><b>Cambios:</b> '+esc(v.camb)+'</p>' : '')+(v.avan ? '<p><b>Avances y dificultades:</b> '+esc(v.avan)+'</p>' : '')+'</section>'+erInformeHTML(P, false);
}

/* ---------- 4 · Evolución ---------- */
function erEvoHTML(){
  var m = erM(), R = m.reg, h = erPasos('evolucion');
  if(!R.length && !m.raiz.length) return h + '<section class="card vs-empty"><h3>Aún no hay datos</h3><p class="sub">Tu evolución se construye con tus registros y tus procesos RAÍZ.</p><button type="button" class="btn primary" data-diario-module-tab="registro">Hacer un registro</button></section>';
  var cnt = {}, sum = {}, per = {}, cat = {};
  R.forEach(function(r){ r.emos.forEach(function(e){ if(!EM_EMO[e.id]) return; cnt[e.id] = (cnt[e.id]||0)+1; sum[e.id] = (sum[e.id]||0)+(e.i||0);
    var who = r.per || r.quien; if(who){ var p = per[who] = per[who] || {n:0, e:{}}; p.n++; p.e[e.id] = (p.e[e.id]||0)+1; }
    var c = cat[r.cat || 'otros'] = cat[r.cat || 'otros'] || {pos:0, neg:0}; if(EM_EMO[e.id].v==="+") c.pos += (e.i||0); else c.neg += (e.i||0); }); });
  function bars(list, val, lab){ var mx = Math.max.apply(null, list.map(val).concat([1]));
    return '<ul class="er-bars">'+list.map(function(id){ var E = EM_EMO[id]; return '<li><span>'+esc(E.n)+'</span><span class="vs-bar"><i style="width:'+(val(id)*100/mx)+'%;background:'+EM_FAMS[E.f].col+'"></i></span><b>'+lab(id)+'</b></li>'; }).join('')+'</ul>'; }
  var fre = Object.keys(cnt).sort(function(a, b){ return cnt[b]-cnt[a]; }).slice(0, 8), inten = Object.keys(cnt).sort(function(a, b){ return sum[b]/cnt[b]-sum[a]/cnt[a]; }).slice(0, 8);
  var neg = R.map(function(r){ var x = r.emos.filter(function(e){ return EM_EMO[e.id] && EM_EMO[e.id].v!=="+"; }); return x.length ? {l:fzFDate(r.date), y:Math.round(x.reduce(function(a, e){ return a+(e.i||0); }, 0)/x.length)} : null; }).filter(Boolean);
  var fin = m.raiz.filter(function(P){ return P.eval; });
  h += '<section class="card vs-hero"><span class="fz-stepk">Tu mapa emocional</span><h2 class="val-hero-t">Cómo se mueven tus emociones</h2>'+
    '<div class="val-hero-stats"><div><b>'+R.length+'</b><span>registros</span></div><div><b>'+Object.keys(cnt).length+'</b><span>emociones distintas</span></div><div><b>'+m.raiz.length+'</b><span>procesos RAÍZ</span></div><div><b>'+fin.length+'</b><span>terminados</span></div></div></section>';
  if(fre.length) h += '<div class="er-two"><section class="card"><h3>Las más frecuentes</h3>'+bars(fre, function(id){ return cnt[id]; }, function(id){ return cnt[id]+(cnt[id]===1 ? ' vez' : ' veces'); })+'</section>'+
    '<section class="card"><h3>Las más intensas</h3>'+bars(inten, function(id){ return sum[id]/cnt[id]; }, function(id){ return Math.round(sum[id]/cnt[id])+' %'; })+'</section></div>';
  var pk = Object.keys(per).sort(function(a, b){ return per[b].n-per[a].n; }).slice(0, 8);
  if(pk.length) h += '<section class="card"><h3>Personas y situaciones</h3><ul class="er-per">'+pk.map(function(p){ var es = Object.keys(per[p].e).sort(function(a, b){ return per[p].e[b]-per[p].e[a]; }).slice(0, 3);
    return '<li><b>'+esc(p)+'</b><span>'+es.map(function(id){ var E = EM_EMO[id]; return '<span class="er-epill" style="--c:'+EM_FAMS[E.f].col+'">'+esc(E.n)+(per[p].e[id]>1 ? ' ×'+per[p].e[id] : '')+'</span>'; }).join('')+'</span></li>'; }).join('')+'</ul></section>';
  var ck = Object.keys(cat);
  if(ck.length) h += '<section class="card"><h3>Ámbitos: bienestar y malestar</h3><p class="sub">Peso de las emociones agradables (verde) y difíciles (naranja) en cada ámbito.</p><ul class="er-cats">'+ck.map(function(k){ var c = cat[k], t = Math.max(1, c.pos + c.neg);
    return '<li><span>'+esc((ER_CAT[k]||{}).n || k)+'</span><span class="er-split"><i class="is-pos" style="width:'+(c.pos*100/t)+'%"></i><i class="is-neg" style="width:'+(c.neg*100/t)+'%"></i></span></li>'; }).join('')+'</ul></section>';
  if(neg.length) h += '<section class="card"><h3>Intensidad de las emociones difíciles</h3>'+vsLineSVG(neg, 0)+'</section>';
  if(m.raiz.length) h += '<section class="card"><h3>Emociones trabajadas</h3><div class="er-plist">'+m.raiz.map(function(P){ var E = EM_EMO[P.emo], a = erPrincipalInt(P), z = P.eval ? P.eval.int : null;
    return '<button type="button" class="er-prow" data-er="open:'+P.id+'"><span class="er-epill" style="--c:'+(E ? EM_FAMS[E.f].col : '#888')+'">'+esc(E ? E.n : '')+'</span><span class="er-prow-t">'+esc(P.per || '')+'</span><span class="sub">'+(a!=null ? a+' %' : '—')+(z!=null ? ' → '+z+' %' : '')+'</span>'+iconSVG('chevronRight',14)+'</button>'; }).join('')+'</div></section>';
  return h;
}

/* ---------- Ejercicio PARA (acceso rápido) ---------- */
function erParaOpen(){
  var P = erM().raiz.filter(function(x){ return !x.eval && (erA(x, 'p5_amable') || erA(x, 'p6_hare')); }).slice(-1)[0];
  var el = document.createElement('div'); el.className = 'er-para'; el.setAttribute('role', 'dialog'); el.setAttribute('aria-modal', 'true'); el.setAttribute('aria-label', 'Ejercicio PARA');
  var steps = [["P","Pausa","Detente unos segundos. Nombra lo que sientes y dónde lo notas.","Ej.: «Estoy notando frustración y tensión en la mandíbula»."],
    ["A","Aire","Haz tres respiraciones lentas. Que el aire salga más despacio de lo que entra.",""],
    ["R","Revisar","¿Qué ha pasado de verdad y qué estoy añadiendo con mi interpretación? ¿Qué necesito?",""],
    ["A","Actuar","Elige cómo responder: tu frase preparada, pedir lo que necesitas, poner un límite o no entrar en la discusión.", P ? (erA(P, 'p5_amable') ? 'Tu frase: «'+erA(P, 'p5_amable')+'»' : 'Lo que harás: '+erA(P, 'p6_hare')) : ""]];
  el.innerHTML = '<div class="er-para-in"><button type="button" class="er-para-x" data-er-para="x" aria-label="Cerrar">'+iconSVG('close',18)+'</button><span class="fz-stepk">Para una emoción intensa · 1 minuto</span><h2>Ejercicio PARA</h2>'+
    steps.map(function(s, i){ return '<div class="er-para-s'+(i===0 ? ' is-on' : '')+'" data-s="'+i+'"><span class="er-para-l">'+s[0]+'</span><div><b>'+s[1]+'</b><p>'+esc(s[2])+'</p>'+(s[3] ? '<p class="sub">'+esc(s[3])+'</p>' : '')+(i===1 ? '<div class="er-breath" aria-hidden="true"><i></i></div>' : '')+'</div></div>'; }).join('')+
    '<div class="er-para-nav"><button type="button" class="btn" data-er-para="prev">Anterior</button><button type="button" class="btn primary" data-er-para="next">Siguiente</button></div>'+
    '<p class="sub er-para-foot">Crea un espacio entre lo que sucede y tu respuesta. Si piensas en hacerte daño, llama al 024; en una emergencia, al 112.</p></div>';
  document.body.appendChild(el); el.__i = 0; var nx = el.querySelector('[data-er-para="next"]'); if(nx) nx.focus();
  function show(){ el.querySelectorAll('.er-para-s').forEach(function(s, k){ s.classList.toggle('is-on', k===el.__i); }); el.querySelector('[data-er-para="next"]').textContent = el.__i===3 ? 'Terminar' : 'Siguiente'; el.querySelector('[data-er-para="prev"]').disabled = el.__i===0; }
  show();
  el.addEventListener('click', function(e){ var b = e.target.closest('[data-er-para]'); if(e.target===el) b = {getAttribute:function(){ return 'x'; }}; if(!b) return;
    var a = b.getAttribute('data-er-para'); if(a==='x' || (a==='next' && el.__i===3)){ el.remove(); if(a==='next') tvToast('Bien hecho. Has creado un espacio para elegir tu respuesta.', 'ok'); return; }
    el.__i = Math.max(0, Math.min(3, el.__i + (a==='next' ? 1 : -1))); show(); });
  el.addEventListener('keydown', function(e){ if(e.key==='Escape') el.remove(); });
}

/* ---------- Inicio y descripción ---------- */
emInicioCardsHTML = function(){
  var IMG = "dev/Assets/Emociones.webp", m = erM(), T = erTests(), act = m.raiz.filter(function(P){ return !P.eval; });
  return dccNavCardsHTML([
    {id:"descripcion", title:"Descripción", cover:"Método RAÍZ", img:IMG, pos:"30% 50%", bg:"#cfd9ea", meta:"Cómo funciona", pct:null, k:"Paso 1", t:"Comprender para transformar", s:"3 min de lectura", foot:"Empieza aquí si es tu primera vez"},
    {id:"test", title:"Test", cover:"30 emociones", img:IMG, pos:"50% 60%", bg:"#a9bcdc", meta:T.length ? ("Último: "+fzFDate(T[T.length-1].at.slice(0, 10))) : "Sin hacer", pct:T.length ? 100 : 0, k:"Paso 2", t:T.length ? "Tus resultados" : "Haz tu test", s:"Unos 6 minutos", foot:"Tu punto de partida"},
    {id:"registro", title:"Registro", cover:"Tu mapa", img:IMG, pos:"40% 70%", bg:"#8ea3cc", meta:m.reg.length+(m.reg.length===1 ? " registro" : " registros"), pct:null, k:"Paso 3", t:"Qué sientes y con quién", s:"1 minuto cada vez", foot:"Ámbito, persona, emociones e intensidad"},
    {id:"hoy", title:"Tareas diarias", cover:"Método RAÍZ", img:IMG, pos:"70% 45%", bg:"#6f86b8", meta:act.length ? (act.length+(act.length===1 ? " proceso en curso" : " procesos en curso")) : "Elige una emoción", pct:null, k:"Paso 4", t:"Seis fases y 15 días de práctica", s:"Tres sesiones cortas", foot:"Una pregunta cada vez"},
    {id:"evolucion", title:"Evolución", cover:"Tu avance", img:IMG, pos:"50% 85%", bg:"#4f669c", meta:"Gráficas y resúmenes", pct:null, k:"Paso 5", t:"Tu mundo emocional", s:"Se llena solo", foot:"Con tus registros y tus procesos"},
    {id:"actividades", title:"Meditaciones", cover:"Meditación", img:IMG, pos:"60% 40%", bg:"#dbe4f2", meta:"Meditaciones guiadas", pct:null, k:"Acompaña", t:EMOCIONES_MEDITACIONES[0].title, s:"Para cualquier momento", foot:"Calma el cuerpo antes de pensar"}
  ]);
};
emInicioHTML = function(){
  var m = erM(), T = erTests(), act = m.raiz.filter(function(P){ return !P.eval; }), hoy = fzToday();
  var pr = act.filter(function(P){ return P.prac && !(P.prac.d || {})[hoy]; })[0];
  var next = !T.length ? {t:"Empieza por el test", d:"Puntúa de 0 a 100 % cuánto están presentes en tu vida las 30 emociones.", go:"test", b:"Hacer el test"}
    : !m.reg.length ? {t:"Registra lo que sientes", d:"Ámbito, persona o situación, emociones e intensidad.", go:"registro", b:"Hacer un registro"}
    : pr ? {t:"Tu práctica de hoy", d:"Día "+erPracDay(pr)+" de 15 con "+(EM_EMO[pr.emo] ? emLow(EM_EMO[pr.emo].n) : 'tu emoción')+".", go:"hoy", b:"Practicar hoy"}
    : act.length ? {t:"Sigue tu proceso RAÍZ", d:"Retoma donde lo dejaste.", go:"hoy", b:"Seguir"}
    : {t:"Trabaja una emoción con el Método RAÍZ", d:"Elige una emoción de tu registro y entiéndela paso a paso.", go:"hoy", b:"Empezar"};
  return diarioInicioCarouselHTML(emInicioCardsHTML(), "emociones")+
    '<div class="val-page fz-page em-page vs-page er-page"><section class="card fz-next"><div class="fz-next-t"><h3>'+esc(next.t)+'</h3><p class="sub">'+esc(next.d)+'</p></div>'+
    '<button type="button" class="btn primary" data-diario-module-tab="'+next.go+'">'+esc(next.b)+'</button></section>'+erPasos('')+'</div>';
};
emDescripcionHTML = function(){
  function paso(n, t, d, go){ return '<li class="fz-step"><span class="val-step-n">'+n+'</span><div><b>'+esc(t)+'</b><p class="sub">'+esc(d)+'</p><button type="button" class="fz-link" data-diario-module-tab="'+go+'">Ir a '+esc(t)+' '+iconSVG('chevronRight',13)+'</button></div></li>'; }
  return '<section class="card val-hero"><h2 class="val-hero-t">Comprender lo que sientes para decidir cómo actuar</h2>'+
    '<p>No se trata solo de saber si te sientes bien o mal. Se trata de entender qué emociones aparecen, en qué situaciones, qué significado les das, qué necesidades hay detrás y cómo responder de una manera más consciente.</p>'+
    '<button type="button" class="btn primary" data-diario-module-tab="'+(erTests().length ? 'registro' : 'test')+'">'+iconSVG('play',14)+'<span>'+(erTests().length ? 'Seguir' : 'Empezar por el test')+'</span></button></section>'+
    '<section class="card"><h3>Cómo funciona</h3><ol class="fz-steps">'+
      paso(1, "Test", "Puntúas de 0 a 100 % cuánto están presentes en tu vida las 30 emociones. Cada una tiene «Conocer más».", "test")+
      paso(2, "Registro", "Anotas lo que sientes en cada ámbito de tu vida: con quién o con qué, qué emociones y con qué intensidad. Así se dibuja tu mapa emocional.", "registro")+
      paso(3, "Tareas diarias: Método RAÍZ", "Eliges una emoción concreta y la trabajas en seis fases y tres sesiones: Identificar, Comprender, Descubrir, Cuestionar, Construir y Actuar.", "hoy")+
      paso(4, "15 días de práctica", "Llevas a tu vida real la nueva mirada y la respuesta que elegiste, y al final comparas cómo empezaste y cómo estás.", "hoy")+
      paso(5, "Evolución", "Tus emociones más frecuentes e intensas, con quién aparecen, qué ámbitos te dan bienestar o malestar y cómo cambian.", "evolucion")+
    '</ol></section>'+
    '<section class="card"><h3>Ejercicio PARA</h3><p class="sub">Para el momento en que una emoción se dispara: <b>P</b>ausa, <b>A</b>ire, <b>R</b>evisar y <b>A</b>ctuar. Tienes el botón siempre arriba.</p>'+erParaBtn()+'</section>'+
    '<section class="card em-support"><p class="sub" style="margin:0">Es una herramienta de autoconocimiento: no es un diagnóstico ni sustituye a un profesional. Si piensas en hacerte daño, llama al <b>024</b>; en una emergencia, al <b>112</b>; si sufres maltrato, al <b>016</b>.</p></section>';
};

/* ---------- Pintar ---------- */
(function(){
  var prev = renderEmociones;
  renderEmociones = function(){
    var view = emView();
    if(view==="hoyant"){ state.diarioModuleViewBySubtab["diarioSubtab:emociones"] = "hoyant"; }
    if(["test","registro","hoy","evolucion"].indexOf(view)<0 || !state.emocionesMemLoaded){ var r = prev.apply(this, arguments); erAfter(view); return r; }
    var body = view==="test" ? erTestHTML() : view==="registro" ? erRegHTML() : view==="evolucion" ? erEvoHTML() : erHoyHTML();
    $("#main").innerHTML = emHeadHTML(view) + '<div class="val-page fz-page em-page vs-page er-page is-'+view+'">'+body+'</div>';
    wireSubnavDropdowns(); wireDiarioModuleTabs(renderEmociones); wireFzDropdown();
    try{ p12Apply("emociones"); }catch(e){ console.error(e); }
    erAfter(view);
  };
})();
function erAfter(view){
  if(view==="descripcion" || view==="inicio"){ /* el botón PARA de la descripción usa el mismo manejador */ }
  if(state.erFocusQ){ state.erFocusQ = false; var q = document.getElementById('er-q'); if(q){ var c = q.closest('.er-qcard'); if(c) c.scrollIntoView({block:'start'}); } }
}
function erHere(){ return state.activeTab==="diario" && state.diarioSubtab==="emociones"; }
function erRe(){ emRerender(); }
function erGoQ(P, id){ P.qi = id; state.erNudge = null; state.erFocusQ = true; emPersistSoon(); erRe(); }
function erGo(tab){ state.diarioModuleViewBySubtab = state.diarioModuleViewBySubtab || {}; state.diarioModuleViewBySubtab["diarioSubtab:emociones"] = tab; renderEmociones(); window.scrollTo(0, 0); }
function erNewProc(emo, r){
  var P = {id:erUid('p'), emo:emo, cat:r ? r.cat : null, per:r ? (r.per || r.quien || null) : null, regId:r ? r.id : null, start:fzToday(), a:{}, ax:{}};
  P.a.p1_emos = r ? r.emos.map(function(e){ return e.id; }) : [emo];
  if(r){ var I = {}; r.emos.forEach(function(e){ if(e.i!=null) I[e.id] = e.i; }); if(Object.keys(I).length) P.a.p1_int = I; if(r.desc) P.a.p1_sit = r.desc; }
  erM().raiz.push(P); emPersist(); state.erCur = P.id; state.erNewEmo = null; state.erFocusQ = true; return P;
}

/* ---------- Acciones ---------- */
document.addEventListener('click', function(e){
  var t = e.target && e.target.closest ? e.target : null; if(!t || !erHere()) return;
  var main = document.getElementById('main'); if(!main) return;
  var para = t.closest('[data-er="para"]'); if(para && main.contains(para)){ erParaOpen(); return; }
  var ch = t.closest('[data-er-chip]'), em = t.closest('[data-er-emo]'), b = t.closest('[data-er]');
  if(!(ch || em || b) || !main.contains(ch || em || b)) return;
  var m = erM(), P = state.erCur ? erP(state.erCur) : null;
  if(em){
    var key = em.getAttribute('data-er-emo'), id = em.getAttribute('data-er-v');
    if(key==="reg:emos"){ var F = erRegForm(), i = F.emos.indexOf(id); if(i>=0){ F.emos.splice(i, 1); delete F.ints[id]; } else F.emos.push(id); erRe(); return; }
    if(key==="new:emo"){ state.erNewEmo = state.erNewEmo===id ? null : id; erRe(); return; }
    if(key.indexOf('a:')===0 && P){ var qid = key.slice(2), arr = (P.a[qid] && P.a[qid]!==ER_NS) ? P.a[qid] : [], j = arr.indexOf(id); if(j>=0) arr.splice(j, 1); else arr.push(id); P.a[qid] = arr; emPersistSoon(); erRe(); return; }
    return;
  }
  if(ch){
    var k = ch.getAttribute('data-er-chip'), v = ch.getAttribute('data-er-v'), one = ch.hasAttribute('data-er-one');
    if(k==="reg:cat"){ var c = ER_CATS.filter(function(x){ return x.n===v; })[0], F2 = erRegForm(); F2.cat = F2.cat===c.id ? null : c.id; F2.per = null; erRe(); return; }
    if(k==="reg:per"){ var F3 = erRegForm(); F3.per = F3.per===v ? null : v; erRe(); return; }
    if(k.indexOf('pd:')===0){ var pd = state.erPd; if(pd){ var f = k.slice(3); pd.f[f] = pd.f[f]===v ? null : v; erRe(); } return; }
    if(k==="ev:frec"){ var ev = state.erEv; if(ev){ ev.v.frec = ev.v.frec===v ? null : v; erRe(); } return; }
    if(!P) return;
    if(k.indexOf('msg:')===0){ var qm = k.slice(4), M = (P.a[qm] && P.a[qm]!==ER_NS) ? P.a[qm] : {}; M.si = M.si===v ? null : v; P.a[qm] = M; emPersistSoon(); erRe(); return; }
    var q2 = k.slice(k.indexOf(':')+1);
    if(one){ P.a[q2] = P.a[q2]===v ? null : v; }
    else { var A2 = (P.a[q2] && P.a[q2]!==ER_NS) ? P.a[q2] : [], j2 = A2.indexOf(v); if(j2>=0) A2.splice(j2, 1); else A2.push(v); P.a[q2] = A2; }
    emPersistSoon(); erRe(); return;
  }
  var a = b.getAttribute('data-er').split(':'), x = a.slice(1).join(':');
  switch(a[0]){
    case "mas": state.erMas = Object.assign({}, state.erMas || {}); state.erMas[x] = !state.erMas[x]; erRe(); return;
    case "testnew": state.erTestOpen = true; state.erDraft = {}; erGo("test"); return;
    case "testno": state.erTestOpen = false; state.erDraft = {}; erGo("test"); return;
    case "testsave":
      var D = state.erDraft || {}, falta = EM_EMOS.filter(function(e2){ return D[e2.id]==null; });
      if(falta.length){ var er = document.getElementById('er-test-err'); if(er) er.textContent = 'Te '+(falta.length===1 ? 'falta 1 emoción' : 'faltan '+falta.length+' emociones')+'. Empieza por '+falta[0].n+'.'; var q = document.getElementById('er-ti-'+falta[0].id); if(q) q.scrollIntoView({block:'center', behavior:'smooth'}); return; }
      m.t2.push({at:nowISO(), v:JSON.parse(JSON.stringify(D))}); state.erDraft = {}; state.erTestOpen = false; emPersist(); tvToast("Test guardado", "ok"); erGo("test"); return;
    case "regsave":
      var R = erRegForm(), err = document.getElementById('er-reg-err');
      if(!R.cat){ if(err) err.textContent = 'Elige el ámbito de tu vida.'; return; }
      if(!R.emos.length){ if(err) err.textContent = 'Marca al menos una emoción.'; return; }
      var sinI = R.emos.filter(function(id){ return R.ints[id]==null; }); if(sinI.length){ if(err) err.textContent = 'Indica cuánto te afecta '+emLow(EM_EMO[sinI[0]].n)+'.'; return; }
      var rec = {id:R.editId || erUid('g'), date:R.date || fzToday(), cat:R.cat, per:R.per, quien:String(R.quien || '').trim(), emos:R.emos.map(function(id){ return {id:id, i:R.ints[id]}; }), desc:String(R.desc || '').trim(), at:nowISO()};
      if(R.editId) m.reg = m.reg.map(function(z){ return z.id===R.editId ? rec : z; }); else m.reg.push(rec);
      state.erReg = null; emPersist(); tvToast(R.editId ? "Registro actualizado" : "Registro guardado", "ok"); erRe(); return;
    case "regcancel": state.erReg = null; erRe(); return;
    case "regall": state.erRegAll = true; erRe(); return;
    case "regedit": var r0 = m.reg.filter(function(z){ return z.id===x; })[0]; if(!r0) return;
      var I0 = {}; r0.emos.forEach(function(e3){ I0[e3.id] = e3.i; }); state.erReg = {editId:r0.id, date:r0.date, cat:r0.cat, per:r0.per, quien:r0.quien || '', emos:r0.emos.map(function(e3){ return e3.id; }), ints:I0, desc:r0.desc || ''}; erRe(); window.scrollTo(0, 0); return;
    case "regdel": armDangerButton(b, '¿Eliminar?', function(){ m.reg = m.reg.filter(function(z){ return z.id!==x; }); emPersist(); erRe(); }); return;
    case "raizreg": var r1 = m.reg.filter(function(z){ return z.id===x; })[0]; if(!r1) return; var top = r1.emos.slice().sort(function(p, q3){ return (q3.i||0)-(p.i||0); })[0]; erNewProc(top.id, r1); erGo("hoy"); return;
    case "raiznew": if(!state.erNewEmo) return; erNewProc(state.erNewEmo, null); erRe(); return;
    case "open": state.erCur = x; state.erStop = null; state.erPd = null; erGo("hoy"); return;
    case "close": state.erCur = null; erRe(); window.scrollTo(0, 0); return;
    case "stop": if(P){ state.erStop = P.id; erRe(); window.scrollTo(0, 0); } return;
    case "goon": state.erStop = null; erRe(); return;
    case "go": if(P){ P.raizFin = null; erGoQ(P, x); } return;
    case "ns": if(!P) return; var cq = ER_QI[P.qi];
      if(state.erNudge!==cq.id){ state.erNudge = cq.id; erRe(); return; }
      if(!erHas(P, cq)) P.a[cq.id] = ER_NS; /* sigue */
    /* falls through */
    case "next": if(!P) return; var vis = erVis(P), cur = ER_QI[P.qi], idx = vis.indexOf(cur);
      if(a[0]==="next" && cur.f===1 && ['p1_sit','p1_emos','p1_int'].indexOf(cur.id)>=0 && !erHas(P, cur)){ var e1 = document.getElementById('er-q-err'); if(e1) e1.textContent = 'Esta es necesaria para seguir. Si no la sabes, pulsa «No lo sé todavía».'; return; }
      var nq = vis[idx+1]; if(!nq) return;
      if(ER_SES[nq.f]!==ER_SES[cur.f]){ tvToast("Sesión "+ER_SES[cur.f]+" terminada. Puedes seguir ahora o volver otro día.", "ok"); }
      erGoQ(P, nq.id); return;
    case "prev": if(!P) return; var vs2 = erVis(P), i2 = vs2.indexOf(ER_QI[P.qi]); if(i2>0) erGoQ(P, vs2[i2-1].id); return;
    case "raizfin": if(!P) return; var pend = erVis(P).filter(function(q4){ return !q4.opt && !erHas(P, q4); });
      if(pend.length){ var e2 = document.getElementById('er-q-err'); if(e2) e2.innerHTML = 'Te '+(pend.length===1 ? 'queda 1 pregunta' : 'quedan '+pend.length+' preguntas')+'. <button type="button" class="fz-link" data-er="go:'+pend[0].id+'">Ir a la primera</button>'; return; }
      P.raizFin = nowISO(); emPersist(); tvToast("¡Método RAÍZ completado! Este es tu plan.", "ok"); erRe(); window.scrollTo(0, 0); return;
    case "pracstart": if(!P) return; var B = P.base || {}; if(B.rec==null || B.reg==null){ var be = document.getElementById('er-base-err'); if(be) be.textContent = 'Mueve las dos barras: así podrás comparar al final.'; return; } P.prac = {start:fzToday(), d:{}}; emPersist(); state.erPd = null; tvToast("Empiezan tus 15 días de práctica", "ok"); erRe(); window.scrollTo(0, 0); return;
    case "pdsave": if(!P || !state.erPd) return; var pf = state.erPd.f, pe = document.getElementById('er-pd-err');
      if(!pf.apar){ if(pe) pe.textContent = 'Indica si apareció hoy la situación.'; return; }
      if(pf.apar==="Sí" && pf.int==null){ if(pe) pe.textContent = 'Marca la intensidad de hoy.'; return; }
      P.prac.d = P.prac.d || {}; P.prac.d[fzToday()] = JSON.parse(JSON.stringify(pf)); P.prac.d[fzToday()].at = nowISO();
      state.erPd = null; emPersist(); tvToast("Día guardado", "ok"); erRe(); return;
    case "evalopen": if(!P) return; state.erEvalOpen = P.id; erRe(); setTimeout(function(){ var ev2 = document.getElementById('er-eval'); if(ev2) ev2.scrollIntoView({block:'start'}); }, 60); return;
    case "evalsave": if(!P || !state.erEv) return; var V = state.erEv.v, ee = document.getElementById('er-ev-err');
      var miss = ["int","cred","rec","reg"].filter(function(k2){ return V[k2]==null; }); if(miss.length){ if(ee) ee.textContent = 'Mueve las cuatro barras.'; return; }
      P.eval = JSON.parse(JSON.stringify(V)); P.eval.at = nowISO(); state.erEv = null; state.erEvalOpen = null; emPersist(); tvToast("Evaluación guardada", "ok"); erRe(); window.scrollTo(0, 0); return;
  }
});
document.addEventListener('input', function(e){
  var el = e.target; if(!el || !el.getAttribute || !erHere()) return;
  var P = state.erCur ? erP(state.erCur) : null, v;
  if((v = el.getAttribute('data-er-t'))){ var D = state.erDraft = state.erDraft || {}; D[v] = +el.value; var n = document.getElementById('er-n'); if(n){ var c = Object.keys(D).length; n.textContent = c; var bi = n.parentNode.querySelector('.vs-bar i'); if(bi) bi.style.width = (c*100/30)+'%'; } return; }
  if((v = el.getAttribute('data-er-ri'))){ erRegForm().ints[v] = +el.value; return; }
  if(el.id==="er-reg-quien"){ erRegForm().quien = el.value; return; }
  if(el.id==="er-reg-desc"){ erRegForm().desc = el.value; return; }
  if((v = el.getAttribute('data-er-pd'))){ if(state.erPd) state.erPd.f[v] = el.value; return; }
  if((v = el.getAttribute('data-er-pp'))){ if(state.erPd) state.erPd.f[v] = +el.value; return; }
  if((v = el.getAttribute('data-er-ev'))){ if(state.erEv) state.erEv.v[v] = +el.value; return; }
  if((v = el.getAttribute('data-er-evt'))){ if(state.erEv) state.erEv.v[v] = el.value; return; }
  if(!P) return;
  if((v = el.getAttribute('data-er-base'))){ P.base = P.base || {}; P.base[v] = +el.value; var be2 = document.getElementById('er-base-err'); if(be2) be2.textContent = ''; emPersistSoon(); return; }
  if((v = el.getAttribute('data-er-a'))){ P.a[v] = el.value; emPersistSoon(); return; }
  if((v = el.getAttribute('data-er-ax'))){ P.ax = P.ax || {}; P.ax[v] = el.value; var arr = (P.a[v] && P.a[v]!==ER_NS) ? P.a[v].filter(function(z){ return ER_QI[v].o.indexOf(z)>=0; }) : []; if(el.value.trim()) arr.push(el.value.trim()); P.a[v] = arr; emPersistSoon(); return; }
  if((v = el.getAttribute('data-er-ai'))){ var I = (P.a.p1_int && P.a.p1_int!==ER_NS) ? P.a.p1_int : {}; I[v] = +el.value; P.a.p1_int = I; emPersistSoon(); return; }
  if((v = el.getAttribute('data-er-ap'))){ P.a[v] = +el.value; emPersistSoon(); return; }
  if((v = el.getAttribute('data-er-an'))){ var p = v.split(':'), q = ER_QI[p[0]], A = (P.a[p[0]] && P.a[p[0]]!==ER_NS) ? P.a[p[0]] : q.l.map(function(){ return ''; });
    if(p[0]==="p6_plan" && !P.a.p6_plan){ document.querySelectorAll('[data-er-an^="p6_plan:"]').forEach(function(t2){ A[+t2.getAttribute('data-er-an').split(':')[1]] = t2.value; }); }
    A[+p[1]] = el.value; P.a[p[0]] = A; emPersistSoon(); return; }
  if((v = el.getAttribute('data-er-am'))!=null){ var qm = P.qi, M = (P.a[qm] && P.a[qm]!==ER_NS) ? P.a[qm] : {si:"Sí"};
    if(!M.f){ M.f = []; document.querySelectorAll('[data-er-am]').forEach(function(t3){ M.f[+t3.getAttribute('data-er-am')] = t3.value; }); }
    M.f[+v] = el.value; P.a[qm] = M; emPersistSoon(); return; }
}, true);
/* Un toque en la barra también cuenta */
document.addEventListener('click', function(e){ var r = e.target; if(r && r.type==="range" && r.closest && r.closest('.er-page')) r.dispatchEvent(new Event('input', {bubbles:true})); }, true);
