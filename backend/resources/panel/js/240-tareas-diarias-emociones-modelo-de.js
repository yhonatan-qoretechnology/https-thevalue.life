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

/* ---- Pintar y conectar ---- */
function renderEmociones(){
  var view = emView(), head = emHeadHTML(view);
  function wireHead(){ wireSubnavDropdowns(); wireDiarioModuleTabs(renderEmociones); wireFzDropdown(); }
  if(view==="comunidad"){
    $("#main").innerHTML = head + diarioModuleComunidadHTML("emociones");
    wireHead(); wireDiarioModuleComunidad("emociones","Emociones",renderEmociones);
    return;
  }
  if(view==="actividades"){
    if(!state.icpMeditationCountsLoaded){
      $("#main").innerHTML = head + loadingOrStuckCard("Meditaciones", true); wireHead();
      setTimeout(function(){ if(state.activeTab==="diario" && state.diarioSubtab==="emociones" && emView()==="actividades") renderEmociones(); }, 1500);
      return;
    }
    if(!EMOCIONES_MEDITACIONES.some(function(g){ return g.id===state.creenciasActividadSel; })) state.creenciasActividadSel = EMOCIONES_MEDITACIONES[0].id;
    $("#main").innerHTML = head + medActividadesHTML(EMOCIONES_MEDITACIONES, EMOCIONES_MEDITACION_VIDEO);
    wireHead(); wireCreenciasActividades(emRerender);
    return;
  }
  if(view!=="descripcion" && !state.emocionesMemLoaded){
    var el = state.subscribeStartedAt ? (Date.now()-state.subscribeStartedAt) : 0;
    $("#main").innerHTML = head + loadingOrStuckCard("Emociones", el<=10000); wireHead();
    var rb = $('#retry-db-load'); if(rb) rb.addEventListener('click', function(){ initDb(); });
    if(el<=10000) setTimeout(function(){ if(state.activeTab==="diario" && state.diarioSubtab==="emociones" && !state.emocionesMemLoaded) renderEmociones(); }, 1500);
    return;
  }
  if(view==="inicio"){
    $("#main").innerHTML = head + emInicioHTML();
    wireHead(); wireDiarioInicioCarousels();
    return;
  }
  var body = view==="descripcion" ? emDescripcionHTML() : view==="test" ? emTestHTML() : view==="historia" ? emHistoriaHTML() : view==="emociones" ? emEmocionesHTML() : view==="resultados" ? emResultadosHTML() : emHoyHTML();
  $("#main").innerHTML = head + '<div class="val-page fz-page em-page is-'+view+'">'+body+'</div>';
  wireHead(); wireEmocionesMod();
}
function emRerender(focusSel){
  var y = window.scrollY;
  renderEmociones();
  tvScrollNow(y);
  if(focusSel){ var f = document.querySelector(focusSel); if(f) try{ f.focus({preventScroll:true}); }catch(x){} }
}
function emAct(a, b, c){
  var mem = emMem(), ck = emCk(), nm = emNm(), sel = '[data-em="'+[a, b, c].filter(function(x){ return x!==undefined; }).join(':')+'"]';
  switch(a){
    case "tog":
      ck.q = ""; var i = ck.sel.indexOf(b);
      if(i>=0){ ck.sel.splice(i, 1); delete ck.d[b]; } else if(ck.sel.length<2) ck.sel.push(b);
      break;
    case "all": ck.all = b==="1"; break;
    case "i": case "a": case "c": (ck.d[b] = ck.d[b] || {})[a] = +c; break;
    case "s": (ck.d[b] = ck.d[b] || {}).s = c; break;
    case "prop": ck.prop = +b || null; break;
    case "edit":
      var l = mem.logs.find(function(x){ return x.date===fzToday(); }); if(!l) break;
      state.emCk = ck = emCkNew(); ck.editing = true; ck.prop = l.prop ? l.prop.v : null;
      ck.sel = l.emos.map(function(x){ return x.id; });
      l.emos.forEach(function(x){ ck.d[x.id] = {i:x.i, s:x.s, a:x.a, c:x.c}; });
      break;
    case "save":
      if(!ck.sel.length || !ck.sel.every(function(id){ var d = ck.d[id]; return d && d.i && d.s && d.a && d.c; })) return;
      var hoy = fzToday();
      mem.logs = mem.logs.filter(function(x){ return x.date!==hoy; });
      mem.logs.push({date:hoy, emos:ck.sel.map(function(id){ var d = ck.d[id]; return {id:id, i:d.i, s:d.s, a:d.a, c:d.c}; }), prop:ck.prop ? {id:ck.sel[0], v:ck.prop} : null});
      mem.logs.sort(function(x, y){ return x.date<y.date ? -1 : x.date>y.date ? 1 : 0; });
      emPersist(); state.emCk = emCkNew(); tvToast("Registro guardado", "ok");
      if(typeof gamAward==="function") try{ gamAward("registro_emocion_"+hoy, gamXpValue("registro_emocion"), "Emoción registrada", "activity"); gamChallengesRefresh(); }catch(x){}
      renderEmociones(); window.scrollTo(0, 0); return;
    case "nmk": nm.k = b; if(!EM_PROMPT[b].emo) nm.emo = null; if(!EM_PROMPT[b].estr) nm.estr = null; break;
    case "nme": nm.emo = nm.emo===b ? null : b; break;
    case "nms": nm.estr = nm.estr===b ? null : b; break;
    case "addm":
      var P = EM_PROMPT[nm.k]; if((P.emo && !nm.emo) || (P.estrReq && !nm.estr)) return;
      var H = emEnsureHist();
      var ex = nm.editId ? H.moments.find(function(m){ return m.id===nm.editId; }) : null;
      if(ex){ ex.k = nm.k; ex.t = String(nm.t||"").trim(); ex.emo = nm.emo; ex.estr = nm.estr; }
      else H.moments.push({id:"m"+Date.now().toString(36), k:nm.k, t:String(nm.t||"").trim(), emo:nm.emo, estr:nm.estr, date:fzToday()});
      emPersist(); state.emNm = {k:nm.k, t:"", emo:null, estr:null}; tvToast(ex ? "Recuerdo actualizado" : "Recuerdo guardado", "ok"); break;
    case "edm":
      var me = emEnsureHist().moments.find(function(m){ return m.id===b; }); if(!me) return;
      state.emNm = {k:me.k, t:me.t||"", emo:me.emo||null, estr:me.estr||null, editId:me.id};
      emRerender(); var cardEd = document.getElementById('em-nm-card'); if(cardEd) cardEd.scrollIntoView({behavior:'smooth', block:'start'}); return;
    case "cancm": state.emNm = {k:nm.k, t:"", emo:null, estr:null}; break;
    case "tsc": var dr = emTestDr(), tv = +c; if(dr[b]===tv) delete dr[b]; else dr[b] = tv; break;
    case "tclr": state.emTestDr = {}; break;
    case "tcopy": var tc = emTests()[+b]; if(tc) state.emTestDr = JSON.parse(JSON.stringify(tc.scan)); emRerender(); window.scrollTo(0, 0); return;
    case "tsend":
      var drs = emTestDr(); if(!Object.keys(drs).length) return;
      var HT = emEnsureHist(), tl = emTests(), now = new Date();
      tl.push({date:fzToday(), at:String(now.getHours()).padStart(2,"0")+":"+String(now.getMinutes()).padStart(2,"0"), scan:JSON.parse(JSON.stringify(drs))});
      HT.tests = tl; HT.scan = JSON.parse(JSON.stringify(drs)); HT.date = fzToday();
      emPersist(); state.emTestDr = {}; tvToast("Test enviado. Puedes repetirlo cuando quieras", "ok");
      renderEmociones(); window.scrollTo(0, 0); return;
    case "delm":
      var H2 = emEnsureHist(); H2.moments = H2.moments.filter(function(m){ return m.id!==b; }); emPersist(); tvToast("Recuerdo eliminado"); emRerender(); return;
    case "scan":
      var H3 = emEnsureHist(), v = +c; if(H3.scan[b]===v) delete H3.scan[b]; else H3.scan[b] = v; emPersistSoon(); break;
    case "sort": state.emSort = b; break;
  }
  emRerender(sel);
}
function wireEmocionesMod(){
  var root = document.querySelector('.em-page'); if(!root) return;
  root.querySelectorAll('[data-em]').forEach(function(btn){ btn.addEventListener('click', function(){
    var p = btn.getAttribute('data-em').split(':');
    if(p[0]==="delm"){ armDangerButton(btn, '· ¿Seguro?', function(){ emAct("delm", p[1]); }); return; }
    emAct(p[0], p[1], p[2]);
  }); });
  var q = root.querySelector('#em-q');
  if(q) q.addEventListener('input', function(){
    emCk().q = q.value;
    var box = document.getElementById('em-chips-box'); if(box){ box.innerHTML = emChipsListHTML(); box.querySelectorAll('[data-em]').forEach(function(btn){ btn.addEventListener('click', function(){ var p = btn.getAttribute('data-em').split(':'); emAct(p[0], p[1], p[2]); }); }); }
  });
  var t = root.querySelector('#em-nm-t'); if(t) t.addEventListener('input', function(){ emNm().t = t.value; });
  root.querySelectorAll('[data-em-intent]').forEach(function(inp){
    inp.addEventListener('input', function(){ emMem().intents[inp.getAttribute('data-em-intent')] = inp.value; emPersistSoon(); });
    inp.addEventListener('change', function(){ tvToast("Plan guardado", "ok"); });
  });
}


/* ================= TAREAS DIARIAS: PERDÓN ================= */
var PERDON_EMOCIONES_NEGATIVAS = ["Rabia","Tristeza","Decepción","Frustración","Miedo","Humillación","Resentimiento","Culpa"];
var PERDON_MEDITACION_ETAPAS = [
  { title:"Visualiza a la persona", html:
      '<p>Cierra los ojos e imagina frente a ti a la persona que deseas perdonar.</p>'+
      '<p>Visualízala con claridad, como si estuviera sentada delante de ti. Observa su rostro, su expresión y su presencia.</p>'+
      '<p>No intentes modificar lo que sientes. Simplemente reconoce que esa persona está ahí.</p>' },
  { title:"Expón tu caso, como si estuvieras en un tribunal", html:
      '<p>Imagina que estás en una corte y tienes la oportunidad de presentar tu caso. Explícale qué sucedió desde tu perspectiva:</p>'+
      '<ul style="margin:0 0 10px;padding-left:18px;"><li>¿Qué hizo o dijo esa persona?</li><li>¿Qué situación te causó dolor?</li><li>¿Por qué consideras que lo que ocurrió fue injusto?</li><li>¿Qué te habría gustado que hiciera de otra manera?</li></ul>'+
      '<p>Expresa libremente lo que piensas y sientes. No tienes que justificarte ni suavizar tu versión.</p>' },
  { title:"Explica los valores afectados y las emociones negativas generadas", html:
      '<p>Identifica qué valores personales sentiste que fueron vulnerados. Por ejemplo:</p>'+
      '<ul style="margin:0 0 10px;padding-left:18px;"><li>Respeto.</li><li>Honestidad.</li><li>Confianza.</li><li>Lealtad.</li><li>Amor.</li><li>Justicia.</li><li>Libertad.</li><li>Reconocimiento.</li></ul>'+
      '<p>Después, identifica las emociones que esa experiencia generó en ti:</p>'+
      '<ul style="margin:0 0 10px;padding-left:18px;"><li>Rabia.</li><li>Tristeza.</li><li>Decepción.</li><li>Frustración.</li><li>Miedo.</li><li>Humillación.</li><li>Resentimiento.</li><li>Culpa.</li></ul>'+
      '<p>Reconoce cómo te afectó emocionalmente y qué consecuencias tuvo en tu vida.</p>' },
  { title:"Escucha su versión", html:
      '<p>Ahora viene una de las partes más importantes y posiblemente más difíciles.</p>'+
      '<p>Imagina que la otra persona tiene la oportunidad de hablar y explicar su versión de los acontecimientos. Escúchala sin interrumpir, sin juzgar y sin preparar mentalmente una respuesta. Intenta comprender:</p>'+
      '<ul style="margin:0 0 10px;padding-left:18px;"><li>¿Qué pudo estar pensando?</li><li>¿Qué estaba viviendo en ese momento?</li><li>¿Qué miedos, creencias o heridas pudieron influir en su comportamiento?</li><li>¿Cómo interpretó ella lo sucedido?</li><li>¿Qué pudo haberla llevado a actuar de esa manera?</li></ul>'+
      '<p>No significa que tengas que estar de acuerdo con su comportamiento. Se trata de abrirte a comprender una perspectiva diferente de la tuya.</p>' },
  { title:"Perdona y abraza", html:
      '<p>Cuando hayas escuchado su versión, imagina que puedes mirarla desde una perspectiva diferente.</p>'+
      '<p>Reconoce su humanidad y comprende que, al igual que tú, es una persona con experiencias, limitaciones, miedos y errores. Ahora dile mentalmente:</p>'+
      '<p style="font-family:var(--font-display);font-style:italic;">"Te perdono por lo sucedido. Decido dejar de cargar con este resentimiento. No necesito justificar lo que pasó, pero tampoco quiero seguir permitiendo que esta experiencia controle mis emociones."</p>'+
      '<p>Imagina que te acercas y la abrazas. Siente cómo liberas progresivamente la rabia, el dolor y el resentimiento.</p>' },
  { title:"Repite el ejercicio hasta liberar la carga emocional", html:
      '<p>Vuelve a realizar el proceso tantas veces como sea necesario. En cada repetición, vuelve a visualizar a la persona, presenta tu caso, expresa los valores afectados, escucha su versión y vuelve a perdonar.</p>'+
      '<p>Evalúa la intensidad de tus emociones negativas en una escala del 1 al 10.</p>' }
];
var PERDON_MEDITACION_VIDEO = null; // ruta en dev/Assets cuando se suba el video (mp4), ej. "dev/Assets/PerdonMeditacion.mp4"
function perdonMeditacionHTML(){
  var html = '<div class="card" style="grid-column:1/-1;">'+
    (PERDON_MEDITACION_VIDEO ?
      '<video controls preload="metadata" style="width:100%;border-radius:var(--radius-md);display:block;background:#000;" src="'+esc(PERDON_MEDITACION_VIDEO)+'"></video>'
      : '<div class="state-icon" style="margin:0 auto 10px;">'+iconSVG('play',22)+'</div>'+
        '<p class="sub" style="text-align:center;margin:0;">Video de la meditación guiada — próximamente.</p>'
    )+
  '</div>';
  html += '<div class="card">'+
    '<h2 style="margin:0 0 8px;">Meditación para perdonar</h2>'+
    '<p class="sub" style="margin:0 0 10px;"><strong>Objetivo:</strong> liberar progresivamente las emociones negativas asociadas a una persona o experiencia, comprender diferentes perspectivas y recuperar la tranquilidad emocional.</p>'+
    '<p class="sub" style="margin:0;">La práctica consiste en visualizar a la persona con la que existe un conflicto y mantener un diálogo imaginario estructurado en el que ambas partes tienen la oportunidad de expresar su versión. Se repite el ejercicio hasta reducir la intensidad emocional negativa.</p>'+
  '</div>';
  html += '<div class="card"><h2 style="margin:0 0 10px;">Las 6 etapas de la meditación</h2><div class="stack" style="gap:16px;">'+
    PERDON_MEDITACION_ETAPAS.map(function(e,i){
      return '<div class="row" style="gap:10px;align-items:flex-start;">'+
        '<span class="status-chip trabajando" style="flex:none;">'+(i+1)+'</span>'+
        '<div style="flex:1;min-width:0;"><strong style="font-size:13.5px;">'+esc(e.title)+'</strong><div class="sub" style="margin-top:6px;font-size:13px;line-height:1.6;">'+e.html+'</div></div>'+
      '</div>';
    }).join('')+
  '</div></div>';
  html += '<div class="card" style="text-align:center;">'+
    '<p style="font-family:var(--font-display);font-style:italic;font-size:14.5px;line-height:1.55;margin:0 0 8px;">"Perdonar no es cambiar lo que sucedió. Es cambiar la relación emocional que tienes con aquello que sucedió."</p>'+
    '<p class="sub" style="margin:0;">El propósito es dejar de vivir atado emocionalmente al pasado y recuperar la libertad de decidir cómo quieres vivir tu presente.</p>'+
  '</div>';
  return html;
}
function perdonEmocionesChipsHTML(itemId, selected){
  selected = selected||[];
  return '<div class="mv-chips">'+PERDON_EMOCIONES_NEGATIVAS.map(function(v){
    var on = selected.indexOf(v)>=0;
    return '<button type="button" class="mv-chip'+(on?' active':'')+'" data-pd-emocion-toggle="'+esc(itemId)+'|'+esc(v)+'">'+(on?iconSVG('check',11):'')+'<span>'+esc(v)+'</span></button>';
  }).join('')+'</div>';
}
function perdonListHTML(){
  var items = state.forgivenessItems.slice().sort(function(a,b){ return (b.createdAt||"").localeCompare(a.createdAt||""); });
  return '<div class="card">'+
    (items.length ? '<div class="stack">' + items.map(function(it){
      var log = (it.log||[]).slice().sort(function(a,b){return a.date.localeCompare(b.date);});
      var series = log.map(function(l){return l.value;});
      var first = log.length ? log[0] : null;
      var deltaTxt = (log.length>1) ? ('Desde '+fmtDateLong(first.date)+': '+first.value+' → '+it.level+'/10') : '';
      return '<div class="value-item">'+
        '<div class="belief-cell-label" style="margin-bottom:4px;">¿Qué necesito perdonar?</div>'+
        '<textarea data-pd-text-edit="'+it.id+'" style="min-height:48px;margin-bottom:8px;" placeholder="¿Qué necesito perdonar?">'+esc(it.text||"")+'</textarea>'+
        '<div class="belief-cell-label" style="margin-bottom:4px;">¿A quién debo perdonar?</div>'+
        '<input type="text" data-pd-who-edit="'+it.id+'" style="margin-bottom:10px;" placeholder="¿A quién debo perdonar?" value="'+esc(it.who||"")+'">'+
        '<div class="belief-cell-label" style="margin-bottom:4px;">¿Qué valor sientes que te afecta?</div>'+
        '<select data-pd-value-edit="'+it.id+'" style="margin-bottom:10px;">'+
          '<option value=""'+(!it.valueAfectado?' selected':'')+'>Selecciona un valor...</option>'+
          VALUES.map(function(v){ return '<option value="'+esc(v)+'"'+(it.valueAfectado===v?' selected':'')+'>'+esc(v)+'</option>'; }).join('')+
        '</select>'+
        '<div class="belief-cell-label" style="margin-bottom:6px;">¿Cuáles son las emociones negativas que sientes?</div>'+
        perdonEmocionesChipsHTML(it.id, it.emocionesNegativas)+
        '<div class="row between" style="gap:10px;align-items:center;margin-top:12px;margin-bottom:2px;"><span style="font-size:12px;color:var(--muted);">Nivel de dolor-sufrimiento: <span data-pd-level-out="'+it.id+'">'+it.level+'</span>/10</span><input type="range" min="0" max="10" value="'+it.level+'" data-pd-level-edit="'+it.id+'" style="flex:1;"></div>'+
        '<div class="row between" style="margin-bottom:4px;"><span style="font-size:11px;color:var(--muted);">0 · Mínimo</span><span style="font-size:11px;color:var(--muted);">10 · Máximo</span></div>'+
        (deltaTxt ? '<p class="sub" style="margin:4px 0 8px;">'+esc(deltaTxt)+'</p>' : '')+
        (series.length>1 ? sparklineSVG(series,0,10,'var(--accent)',260,36) : '')+
        '<button type="button" class="btn ghost danger" data-pd-del="'+it.id+'" style="margin-top:8px;">'+iconSVG('close',13)+' Eliminar</button>'+
      '</div>';
    }).join('') + '</div>' : '<p class="sub" style="text-align:center;">Todavía no registras nada que perdonar. Añade lo primero que quieras trabajar.</p>')+
    '<div class="stack" style="margin-top:14px;gap:8px;">'+
      '<div class="belief-cell-label">¿Qué necesito perdonar?</div>'+
      '<input type="text" id="pd-new-text" placeholder="¿Qué necesito perdonar?" value="'+esc(state.perdonNewDraft.text||"")+'">'+
      '<div class="belief-cell-label" style="margin-top:2px;">¿A quién debo perdonar?</div>'+
      '<input type="text" id="pd-new-who" placeholder="¿A quién debo perdonar?" value="'+esc(state.perdonNewDraft.who||"")+'">'+
      '<div class="belief-cell-label" style="margin-top:2px;">¿Qué valor sientes que te afecta?</div>'+
      '<select id="pd-new-value">'+
        '<option value=""'+(!state.perdonNewDraft.valueAfectado?' selected':'')+'>Selecciona un valor...</option>'+
        VALUES.map(function(v){ return '<option value="'+esc(v)+'"'+(state.perdonNewDraft.valueAfectado===v?' selected':'')+'>'+esc(v)+'</option>'; }).join('')+
      '</select>'+
      '<div class="belief-cell-label" style="margin-top:4px;">¿Cuáles son las emociones negativas que sientes?</div>'+
      perdonEmocionesChipsHTML("__new__", state.perdonNewDraft.emocionesNegativas)+
      '<div class="row between" style="gap:10px;align-items:center;margin-top:10px;margin-bottom:2px;"><span style="font-size:12px;color:var(--muted);">Nivel de dolor-sufrimiento: <span id="pd-new-level-out">'+state.perdonNewDraft.level+'</span>/10</span><input type="range" min="0" max="10" value="'+state.perdonNewDraft.level+'" id="pd-new-level" style="flex:1;"></div>'+
      '<div class="row between" style="margin-bottom:4px;"><span style="font-size:11px;color:var(--muted);">0 · Mínimo</span><span style="font-size:11px;color:var(--muted);">10 · Máximo</span></div>'+
      '<button type="button" class="btn" id="pd-add" style="width:100%;">+ Añadir</button>'+
    '</div>'+
  '</div>';
}
/* ---- Perdón → Consolidado: las personas que has puesto, con todo lo de cada una junto, y la
   intensidad de la emoción (nivel de dolor-sufrimiento, de 0 a 10) en barras agrupadas por persona.
   La raya sobre cada barra marca el nivel con el que empezaste. ---- */
var PD_BAND_LABEL = {lo:"Leve (0 a 3)", mid:"Moderada (4 a 6)", hi:"Intensa (7 a 10)"};
function pdWhoKey(w){ return String(w||"").trim().toLowerCase().replace(/\s+/g," "); }
function pdStartLevel(it){
  var log = (it.log||[]).slice().sort(function(a,b){ return String(a.date).localeCompare(String(b.date)); });
  return log.length ? (+log[0].value||0) : (+it.level||0);
}
function pdBand(v){ return v>=7 ? 'hi' : (v>=4 ? 'mid' : 'lo'); }
function pdNum(v){ return (Math.round(v*10)/10).toString().replace('.',','); }
function pdGroups(){
  var map = {}, order = [];
  state.forgivenessItems.forEach(function(it){
    var k = pdWhoKey(it.who) || "__sin__";
    if(!map[k]){ map[k] = {key:k, names:{}, items:[]}; order.push(k); }
    var nm = String(it.who||"").trim(); if(nm) map[k].names[nm] = (map[k].names[nm]||0)+1;
    map[k].items.push(it);
  });
  return order.map(function(k){
    var g = map[k];
    g.name = k==="__sin__" ? "Sin persona" : (Object.keys(g.names).sort(function(a,b){ return g.names[b]-g.names[a]; })[0]);
    g.items.sort(function(a,b){ return String(a.createdAt||"").localeCompare(String(b.createdAt||"")); });
    g.avg = g.items.reduce(function(s,it){ return s+(+it.level||0); }, 0)/g.items.length;
    g.start = g.items.reduce(function(s,it){ return s+pdStartLevel(it); }, 0)/g.items.length;
    return g;
  }).sort(function(a,b){
    return ((a.key==="__sin__")-(b.key==="__sin__")) || (b.items.length-a.items.length) || (b.avg-a.avg) || a.name.localeCompare(b.name);
  });
}
function pdConsolidadoChartSVG(groups){
  var barW = 28, gapIn = 8, gapGroup = 28, padL = 42, padR = 16, padT = 26, padB = 62;
  function gw(g){ return g.items.length*barW + (g.items.length-1)*gapIn; }
  function slot(g){ return Math.max(gw(g), 112); }   // hueco mínimo: el nombre de la persona cabe sin pisar al vecino
  var content = groups.reduce(function(s,g){ return s+slot(g)+gapGroup; }, 0);
  var W = Math.max(760, padL+content+padR), H = 340, plotH = H-padT-padB;
  function Y(v){ return padT + (10-v)/10*plotH; }
  var y0 = Y(0);
  var svg = '<svg viewBox="0 0 '+W+' '+H+'" class="pd-svg" style="min-width:'+Math.round(W*0.72)+'px;max-width:'+Math.round(W*1.2)+'px" role="img" aria-label="Intensidad de la emoción por persona, de 0 a 10">';
  for(var v=0; v<=10; v+=2){
    svg += '<line x1="'+padL+'" y1="'+Y(v)+'" x2="'+(W-padR)+'" y2="'+Y(v)+'" class="pd-grid'+(v===0?' is-base':'')+'"/>'+
           '<text x="'+(padL-10)+'" y="'+(Y(v)+4)+'" class="pd-ylab" text-anchor="end">'+v+'</text>';
  }
  var x = padL + Math.max(0, (W-padL-padR-content)/2) + gapGroup/2;
  groups.forEach(function(g, gi){
    var w = gw(g), sw = slot(g), bx0 = x + (sw-w)/2;
    svg += '<rect x="'+(x-gapGroup/2+4)+'" y="'+(padT-10)+'" width="'+(sw+gapGroup-8)+'" height="'+(plotH+10)+'" rx="12" class="pd-band'+(gi%2?' is-alt':'')+'"/>';
    g.items.forEach(function(it, i){
      var lv = Math.max(0, Math.min(10, +it.level||0)), st = pdStartLevel(it), bx = bx0 + i*(barW+gapIn);
      var top = Y(lv), h = Math.max(3, y0-top), band = pdBand(lv);
      var tip = g.name+' · '+(it.text||'Sin descripción')+' — Hoy: '+lv+'/10'+(st!==lv ? ' · Al empezar: '+st+'/10' : '')+((it.emocionesNegativas||[]).length ? ' · '+it.emocionesNegativas.join(', ') : '');
      svg += '<g class="pd-bar-g" tabindex="0" role="img" aria-label="'+esc(tip)+'"><title>'+esc(tip)+'</title>'+
        '<rect x="'+bx+'" y="'+(y0-h)+'" width="'+barW+'" height="'+h+'" rx="6" class="pd-bar is-'+band+'"/>'+
        '<text x="'+(bx+barW/2)+'" y="'+(y0-h-7)+'" class="pd-val" text-anchor="middle">'+lv+'</text>'+
        (st!==lv ? '<line x1="'+(bx-4)+'" y1="'+Y(st)+'" x2="'+(bx+barW+4)+'" y2="'+Y(st)+'" class="pd-start"/>' : '')+
      '</g>';
    });
    var short = g.name.length>15 ? g.name.slice(0,14)+'…' : g.name;
    svg += '<text x="'+(x+sw/2)+'" y="'+(y0+22)+'" class="pd-xlab" text-anchor="middle">'+esc(short)+'</text>'+
           '<text x="'+(x+sw/2)+'" y="'+(y0+39)+'" class="pd-xsub" text-anchor="middle">'+g.items.length+' '+(g.items.length===1?'cosa':'cosas')+'</text>';
    x += sw + gapGroup;
  });
  return svg + '</svg>';
}
function perdonConsolidadoHTML(){
  var items = state.forgivenessItems;
  var head = '<section class="card pd-cons-head"><h2>Tu consolidado</h2>'+
    '<p class="sub" style="margin:2px 0 0;">Las personas que has puesto, lo que trabajas con cada una y la intensidad de la emoción hoy, de 0 a 10.</p>';
  if(!items.length){
    return head + '<div class="ll-empty">'+iconSVG('users',28)+'<p>Aún no hay nada en tu consolidado. Cuando registres lo que quieres perdonar y a quién, aparecerá aquí agrupado por persona.</p>'+
      '<button type="button" class="btn primary" data-diario-module-tab="registro">'+iconSVG('edit',14)+'<span>Ir a Registro</span></button></div></section>';
  }
  var groups = pdGroups();
  var named = groups.filter(function(g){ return g.key!=="__sin__"; }).length;
  var avg = items.reduce(function(s,it){ return s+(+it.level||0); }, 0)/items.length;
  var avgStart = items.reduce(function(s,it){ return s+pdStartLevel(it); }, 0)/items.length;
  var delta = avg-avgStart;
  head += '<div class="pd-stats">'+
      '<div class="pd-stat"><b>'+named+'</b><span>'+(named===1?'persona':'personas')+'</span></div>'+
      '<div class="pd-stat"><b>'+items.length+'</b><span>'+(items.length===1?'cosa por perdonar':'cosas por perdonar')+'</span></div>'+
      '<div class="pd-stat"><b>'+pdNum(avg)+'<small>/10</small></b><span>intensidad media hoy</span></div>'+
      '<div class="pd-stat"><b class="'+(delta<0?'is-down':(delta>0?'is-up':''))+'">'+(delta>0?'+':(delta<0?'−':''))+pdNum(Math.abs(delta))+'</b><span>desde que empezaste</span></div>'+
    '</div>'+
  '</section>';
  var chart = '<section class="card pd-chart-card"><div class="pd-chart-head"><h3>Intensidad por persona</h3>'+
      '<div class="pd-legend" aria-hidden="true"><span><i class="is-lo"></i>'+PD_BAND_LABEL.lo+'</span><span><i class="is-mid"></i>'+PD_BAND_LABEL.mid+'</span><span><i class="is-hi"></i>'+PD_BAND_LABEL.hi+'</span><span><i class="is-start"></i>Al empezar</span></div></div>'+
      '<div class="ll-scroll">'+pdConsolidadoChartSVG(groups)+'</div>'+
      '<p class="pd-note">Cada barra es una cosa que trabajas con esa persona. Cuanto más baja, menos te pesa.</p>'+
    '</section>';
  var people = '<div class="pd-people">'+groups.map(function(g){
    var d = g.avg-g.start;
    return '<article class="card pd-person" data-pd-person="'+esc(g.key)+'">'+
      '<header><span class="pd-avatar" aria-hidden="true">'+esc(g.key==="__sin__" ? "?" : g.name.charAt(0).toUpperCase())+'</span>'+
        '<div class="pd-person-t"><h3>'+esc(g.name)+'</h3><span>'+g.items.length+' '+(g.items.length===1?'cosa':'cosas')+' · intensidad media '+pdNum(g.avg)+'/10'+
          (Math.abs(d)>=0.05 ? ' · <b class="'+(d<0?'is-down':'is-up')+'">'+(d<0?'bajó ':'subió ')+pdNum(Math.abs(d))+'</b>' : '')+'</span></div></header>'+
      '<ul class="pd-things">'+g.items.map(function(it){
        var lv = +it.level||0, st = pdStartLevel(it), band = pdBand(lv);
        var meta = [it.valueAfectado||""].concat(it.emocionesNegativas||[]).filter(Boolean);
        return '<li><span class="pd-lvl is-'+band+'" title="Intensidad hoy">'+lv+'</span>'+
          '<div class="pd-thing"><p>'+esc(it.text||"Sin descripción")+'</p>'+
            (meta.length ? '<div class="pd-chips">'+meta.map(function(m, i){ return '<span class="pd-chip'+(i===0 && it.valueAfectado ? ' is-value' : '')+'">'+esc(m)+'</span>'; }).join('')+'</div>' : '')+
            (st!==lv ? '<span class="pd-trend">Empezaste en '+st+' · hoy '+lv+'</span>' : '')+
          '</div></li>';
      }).join('')+'</ul>'+
    '</article>';
  }).join('')+'</div>';
  return head + chart + people;
}
// Progreso real (%) y lección actual de un programa de LESSON_PROGRAMS — usado por las tarjetas
// de progreso de las filas "Inicio" (Creencias, Perdón, ...) que enlazan a su curso en ICP.
function icpLessonProgressPct(programKey){
  if(programKey==="creencias") return ICR.stats().pct;
  if(programKey==="perdonIcp") return IPD.stats().pct;
  if(programKey==="mapaVida") return IMV.stats().pct;
  if(programKey==="valores") return IVL.stats().pct;
  if(programKey==="capacidades") return ICF.stats().pct;
  if(programKey==="emocionesIcp") return IEM.stats().pct;
  if(programKey==="gratitudIcp") return IGR.stats().pct;
  if(programKey==="abundanciaIcp") return IAB.stats().pct;
  if(programKey==="visualizacionIcp") return IVZ.stats().pct;
  if(programKey==="proposito") return IPP.stats().pct;
  var cfg = LESSON_PROGRAMS[programKey];
  if(!cfg) return 0;
  var total = cfg.lessonsFlat.length;
  var completed = cfg.lessonsFlat.filter(function(l){
    var done = lpTasksDoneFor(cfg, l.id, l.tareas.length);
    return l.tareas.length>0 && done.every(Boolean);
  }).length;
  return total ? Math.round(completed/total*100) : 0;
}
function icpLessonCurrentId(programKey){
  var cfg = LESSON_PROGRAMS[programKey];
  var current = cfg.lessonsFlat.find(function(l){
    var done = lpTasksDoneFor(cfg, l.id, l.tareas.length);
    return !done.every(Boolean);
  }) || cfg.lessonsFlat[cfg.lessonsFlat.length-1];
  return current.id;
}
// Click genérico de una tarjeta de progreso "Inicio" → salta a la lección actual de ese curso en ICP.
function wireInicioProgressGo(cardId, programKey, applyFn){
  var btn = $('[data-inicio-progress-go="'+cardId+'"]');
  if(!btn) return;
  btn.addEventListener('click', function(){
    state.activeTab = "icp";
    applyFn(icpLessonCurrentId(programKey));
    renderAll();
  });
}
// "Inicio" es la pestaña por defecto de Perdón (antes de Actividad), igual que en Creencias; y
// Comunidad pasa de pestaña de texto a ícono arriba a la derecha (mismo patrón que Creencias).
function perdonModuleView(){
  var key = "diarioSubtab:"+state.diarioSubtab;
  if(state.diarioModuleViewBySubtab && Object.prototype.hasOwnProperty.call(state.diarioModuleViewBySubtab, key)){
    return state.diarioModuleViewBySubtab[key];
  }
  return "inicio";
}
var PERDON_INICIO_IMG = { actividad:null, registro:null };
function perdonInicioHTML(){
  var navCards = [
    {id:"actividad", label:"Actividad", icon:"play", color:"#A98BE0", img:PERDON_INICIO_IMG.actividad},
    {id:"registro", label:"Registro", icon:"edit", color:"#D3C5F1", img:PERDON_INICIO_IMG.registro},
    {id:"consolidado", label:"Consolidado", icon:"chart", color:"#6A47B8", img:null}
  ];
  var progressCard = {id:"perdonIcp", label:"Índice de crecimiento personal", icon:"heart", color:"#8E6AD6", pct:icpLessonProgressPct("perdonIcp")};
  var cardsHTML = navCards.map(diarioInicioNavCardHTML).join('') + diarioInicioProgressCardHTML(progressCard);
  return diarioInicioCarouselHTML(cardsHTML, "perdon");
}
function wirePerdonInicioProgress(){
  wireInicioProgressGo("perdonIcp", "perdonIcp", function(){
    state.icpSubtab = "perdonIcp";
    IPD.openLesson(IPD.stats().current);
  });
}
function perdonHeadHTML(){
  var view = perdonModuleView();
  var tabs = [{id:"inicio", label:"Inicio"},{id:"actividad", label:"Actividad"},{id:"registro", label:"Registro"},{id:"consolidado", label:"Consolidado"}];
  return '<div class="card icp-greeting-card">'+
    '<div class="row between" style="align-items:flex-start;gap:14px;">'+
      '<div><h1 class="icp-greeting-title">Hola, '+esc(profileDisplayName())+'</h1>'+
        '<p class="sub" style="margin:6px 0 0;">Te damos la bienvenida a tu perdón.</p></div>'+
      '<div class="row" style="gap:8px;align-items:center;flex:none;">'+
        '<button type="button" class="icp-head-cta-info icp-comunidad-btn" data-diario-module-tab="comunidad" aria-label="Comunidad" title="Comunidad">'+iconSVG('users',14)+'</button>'+
        '<span class="icp-streak-pill">'+iconSVG('flame',14)+'<span>'+tvDaysLabel(diarioStreakDays())+' de racha</span></span>'+
      '</div>'+
    '</div>'+
    '<div class="text-tabs" style="padding:0;margin-top:18px;">'+tabs.map(function(t){
      return '<button type="button" class="text-tab'+(view===t.id?' active':'')+'" data-diario-module-tab="'+t.id+'">'+esc(t.label)+'</button>';
    }).join('')+'</div>'+
  '</div>';
}
function renderPerdonLegacy(){
  var view = perdonModuleView();
  var pdTitle = perdonHeadHTML();
  if(view==="inicio"){
    $("#main").innerHTML = pdTitle + perdonInicioHTML();
    wireSubnavDropdowns();
    wireDiarioModuleTabs(renderPerdon);
    wirePerdonInicioProgress();
    wireDiarioInicioCarousels();
    return;
  }
  if(view==="comunidad"){
    $("#main").innerHTML = pdTitle + diarioModuleComunidadHTML("perdon");
    wireSubnavDropdowns();
    wireDiarioModuleTabs(renderPerdon);
    wireDiarioModuleComunidad("perdon","Perdón",renderPerdon);
    return;
  }
  if(view==="actividad"){
    $("#main").innerHTML = pdTitle + perdonMeditacionHTML();
    wireSubnavDropdowns();
    wireDiarioModuleTabs(renderPerdon);
    return;
  }
  if(!state.forgivenessItemsLoaded){
    var elapsedF = state.subscribeStartedAt ? (Date.now()-state.subscribeStartedAt) : 0;
    $("#main").innerHTML = pdTitle + loadingOrStuckCard("Perdón", elapsedF<=10000);
    wireSubnavDropdowns();
    wireDiarioModuleTabs(renderPerdon);
    var rbF = $('#retry-db-load'); if(rbF) rbF.addEventListener('click', function(){ initDb(); });
    if(elapsedF<=10000) setTimeout(function(){ if(state.activeTab==="diario" && state.diarioSubtab==="perdon" && !state.forgivenessItemsLoaded) renderPerdon(); }, 2000);
    return;
  }
  if(view==="consolidado"){
    $("#main").innerHTML = pdTitle + '<div class="pd-cons" style="grid-column:1 / -1;">'+perdonConsolidadoHTML()+'</div>';
    wireSubnavDropdowns();
    wireDiarioModuleTabs(renderPerdon);
    return;
  }
  var html = pdTitle + perdonListHTML();
  $("#main").innerHTML = html;
  wireSubnavDropdowns();
  wireDiarioModuleTabs(renderPerdon);
  wirePerdon();
}
function wirePerdon(){
  $all('[data-pd-text-edit]').forEach(function(ta){
    ta.addEventListener('input', debounce(function(){
      var id=ta.getAttribute('data-pd-text-edit');
      var it=state.forgivenessItems.find(function(x){return x.id===id;});
      if(!it) return;
      it.text=ta.value;
      if(state.db) uColl("forgivenessItems").doc(id).update({text:ta.value}).catch(function(err){ uColl("forgivenessItems").doc(id).set(it); });
    },500));
  });
  $all('[data-pd-who-edit]').forEach(function(inp){
    inp.addEventListener('input', debounce(function(){
      var id=inp.getAttribute('data-pd-who-edit');
      var it=state.forgivenessItems.find(function(x){return x.id===id;});
      if(!it) return;
      it.who=inp.value;
      if(state.db) uColl("forgivenessItems").doc(id).update({who:inp.value}).catch(function(err){ uColl("forgivenessItems").doc(id).set(it); });
    },500));
  });
  $all('[data-pd-value-edit]').forEach(function(sel){
    sel.addEventListener('change', function(){
      var id=sel.getAttribute('data-pd-value-edit');
      var it=state.forgivenessItems.find(function(x){return x.id===id;});
      if(!it) return;
      it.valueAfectado=sel.value;
      if(state.db) uColl("forgivenessItems").doc(id).update({valueAfectado:sel.value}).catch(function(err){ uColl("forgivenessItems").doc(id).set(it); });
    });
  });
  $all('[data-pd-emocion-toggle]').forEach(function(btn){
    btn.addEventListener('click', function(){
      var parts = btn.getAttribute('data-pd-emocion-toggle').split('|');
      var id = parts[0], val = parts[1];
      if(id==="__new__"){
        var newArr = (state.perdonNewDraft.emocionesNegativas||[]).slice();
        var newIdx = newArr.indexOf(val);
        if(newIdx>=0) newArr.splice(newIdx,1); else newArr.push(val);
        state.perdonNewDraft.emocionesNegativas = newArr;
        renderPerdon();
        return;
      }
      var it = state.forgivenessItems.find(function(x){return x.id===id;});
      if(!it) return;
      var arr = (it.emocionesNegativas||[]).slice();
      var idx = arr.indexOf(val);
      if(idx>=0) arr.splice(idx,1); else arr.push(val);
      it.emocionesNegativas = arr;
      if(state.db) uColl("forgivenessItems").doc(id).update({emocionesNegativas:arr}).catch(function(err){ uColl("forgivenessItems").doc(id).set(it); });
      renderPerdon();
    });
  });
  var newTextInp = $('#pd-new-text');
  if(newTextInp) newTextInp.addEventListener('input', debounce(function(){ state.perdonNewDraft.text = newTextInp.value; }, 400));
  var newWhoInp = $('#pd-new-who');
  if(newWhoInp) newWhoInp.addEventListener('input', debounce(function(){ state.perdonNewDraft.who = newWhoInp.value; }, 400));
  var newValueSel = $('#pd-new-value');
  if(newValueSel) newValueSel.addEventListener('change', function(){ state.perdonNewDraft.valueAfectado = newValueSel.value; });
  var newLevelInp = $('#pd-new-level');
  if(newLevelInp){
    newLevelInp.addEventListener('input', function(){
      state.perdonNewDraft.level = parseInt(newLevelInp.value,10);
      var out = $('#pd-new-level-out'); if(out) out.textContent = newLevelInp.value;
    });
  }
  $all('[data-pd-level-edit]').forEach(function(inp){
    inp.addEventListener('input', function(){ $('[data-pd-level-out="'+inp.getAttribute('data-pd-level-edit')+'"]').textContent = inp.value; });
    inp.addEventListener('change', function(){
      var id=inp.getAttribute('data-pd-level-edit');
      var it=state.forgivenessItems.find(function(x){return x.id===id;});
      if(!it) return;
      var val=parseInt(inp.value,10);
      it.level=val;
      var today=todayISO();
      var log=(it.log||[]).slice();
      var idx=log.findIndex(function(l){return l.date===today;});
      if(idx>=0) log[idx]={date:today,value:val}; else log.push({date:today,value:val});
      it.log=log;
      if(state.db) uColl("forgivenessItems").doc(id).update({level:val,log:log}).catch(function(err){ uColl("forgivenessItems").doc(id).set(it); });
      renderPerdon();
    });
  });
  $all('[data-pd-del]').forEach(function(btn){
    btn.addEventListener('click', function(){
      armDangerButton(btn, "¿Eliminar? Toca de nuevo", function(){
        var id=btn.getAttribute('data-pd-del');
        state.forgivenessItems = state.forgivenessItems.filter(function(x){return x.id!==id;});
        if(state.db) uColl("forgivenessItems").doc(id).delete().catch(function(err){console.error(err);});
        renderPerdon();
      });
    });
  });
  var addBtn=$('#pd-add');
  if(addBtn) addBtn.addEventListener('click', function(){
    var inp=$('#pd-new-text'); var val=inp.value.trim(); if(!val) return;
    var whoInp=$('#pd-new-who'); var whoVal=whoInp?whoInp.value.trim():"";
    var draft = state.perdonNewDraft;
    var valueAfectado = draft.valueAfectado||"";
    var emocionesNegativas = (draft.emocionesNegativas||[]).slice();
    var level = draft.level!=null ? draft.level : 5;
    var id="pd_"+Date.now()+"_"+Math.floor(Math.random()*999);
    var today=todayISO();
    var it={id:id, text:val, who:whoVal, valueAfectado:valueAfectado, emocionesNegativas:emocionesNegativas, level:level, log:[{date:today,value:level}], createdAt:new Date().toISOString()};
    state.forgivenessItems.push(it);
    if(state.db) uColl("forgivenessItems").doc(id).set({text:val,who:whoVal,valueAfectado:valueAfectado,emocionesNegativas:emocionesNegativas,level:level,log:it.log,createdAt:it.createdAt}).catch(function(err){console.error(err);});
    gamAward("registro_perdon_"+id, gamXpValue("registro_perdon"), "Registro de perdón", "leaf");
    gamChallengesRefresh();
    state.perdonNewDraft = {text:"", who:"", valueAfectado:"", emocionesNegativas:[], level:5};
    renderPerdon();
  });
}

/* ================= TAREAS DIARIAS: VISUALIZACIÓN ================= */
function visualizacionModuleView(){
  var key = "diarioSubtab:"+state.diarioSubtab;
  if(state.diarioModuleViewBySubtab && Object.prototype.hasOwnProperty.call(state.diarioModuleViewBySubtab, key)){
    return state.diarioModuleViewBySubtab[key];
  }
  return "inicio";
}
var VISUALIZACION_INICIO_IMG = { actividad:null, registro:null };
function visualizacionInicioHTML(){
  var navCards = [
    {id:"actividad", label:"Meditación", icon:"play", color:"#D69CCC", img:VISUALIZACION_INICIO_IMG.actividad},
    {id:"registro", label:"Registro", icon:"edit", color:"#B86AAE", img:VISUALIZACION_INICIO_IMG.registro}
  ];
  var progressCard = {id:"visualizacionIcp", label:"Visualización en ICP", icon:"image", color:"#C8566F", pct:icpLessonProgressPct("visualizacionIcp")};
  var cardsHTML = navCards.map(diarioInicioNavCardHTML).join('') + diarioInicioProgressCardHTML(progressCard);
  return diarioInicioCarouselHTML(cardsHTML, "visualizacion");
}
function wireVisualizacionInicioProgress(){
  wireInicioProgressGo("visualizacionIcp", "visualizacionIcp", function(id){
    state.icpSubtab = "visualizacionIcp";
    state.visualizacionIcpSubtab = "lecciones";
    state.visualizacionIcpLeccionActiva = id;
  });
}
var VISUALIZACION_MEDITACION_VIDEO = "dQw4w9WgXcQ";
function visualizacionMeditacionHTML(){
  return '<div class="card">'+
    (VISUALIZACION_MEDITACION_VIDEO ?
      '<div style="position:relative;width:100%;padding-top:56.25%;border-radius:var(--radius-md);overflow:hidden;background:#000;">'+
        '<iframe src="https://www.youtube.com/embed/'+esc(VISUALIZACION_MEDITACION_VIDEO)+'" title="Meditacion de visualizacion (referencia)" frameborder="0" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" allowfullscreen style="position:absolute;inset:0;width:100%;height:100%;border:none;"></iframe>'+
      '</div>'+
      '<p class="sub" style="text-align:center;margin:10px 0 0;">Video de referencia, se reemplazara por el video real de la meditacion de visualizacion.</p>'
      : '<div class="state-icon" style="margin:0 auto 10px;">'+iconSVG('play',22)+'</div>'+
        '<p class="sub" style="text-align:center;margin:0;">Video de la meditacion de visualizacion, proximamente.</p>'
    )+
    '<h2 style="margin-top:14px;">Meditación de visualización</h2>'+
    '<p class="sub">Visualizar la vida que deseas vivir, conectar emocionalmente con ella y reforzar la identidad de la persona en la que quieres convertirte. Cada día, dedica entre 5 y 10 minutos a realizar 1 o todos los ejercicios: cierra los ojos, imagina cada situación con detalle, conecta con las emociones que te produce y siente que estás construyendo esa realidad desde el presente.</p>'+
  '</div>';
}
function visualizacionHeadHTML(){
  var view = visualizacionModuleView();
  var tabs = [{id:"inicio", label:"Inicio"},{id:"actividad", label:"Meditación"},{id:"registro", label:"Registro"}];
  return '<div class="card icp-greeting-card">'+
    '<div class="row between" style="align-items:flex-start;gap:14px;">'+
      '<div><h1 class="icp-greeting-title">Hola, '+esc(profileDisplayName())+'</h1>'+
        '<p class="sub" style="margin:6px 0 0;">Te damos la bienvenida a tu visualización.</p></div>'+
      '<div class="row" style="gap:8px;align-items:center;flex:none;">'+
        '<button type="button" class="icp-head-cta-info icp-comunidad-btn" data-diario-module-tab="comunidad" aria-label="Comunidad" title="Comunidad">'+iconSVG('users',14)+'</button>'+
        '<span class="icp-streak-pill">'+iconSVG('flame',14)+'<span>'+tvDaysLabel(diarioStreakDays())+' de racha</span></span>'+
      '</div>'+
    '</div>'+
    '<div class="text-tabs" style="padding:0;margin-top:18px;">'+tabs.map(function(t){
      return '<button type="button" class="text-tab'+(view===t.id?' active':'')+'" data-diario-module-tab="'+t.id+'">'+esc(t.label)+'</button>';
    }).join('')+'</div>'+
  '</div>';
}
function renderVisualizacionLegacy(){
  var view = visualizacionModuleView();
  var vzTitle = visualizacionHeadHTML();
  if(view==="inicio"){
    $("#main").innerHTML = vzTitle + visualizacionInicioHTML();
    wireSubnavDropdowns();
    wireDiarioModuleTabs(renderVisualizacion);
    wireVisualizacionInicioProgress();
    wireDiarioInicioCarousels();
    return;
  }
  if(view==="comunidad"){
    $("#main").innerHTML = vzTitle + diarioModuleComunidadHTML("visualizacion");
    wireSubnavDropdowns();
    wireDiarioModuleTabs(renderVisualizacion);
    wireDiarioModuleComunidad("visualizacion","Visualización",renderVisualizacion);
    return;
  }
  if(view==="actividad"){
    $("#main").innerHTML = vzTitle + visualizacionMeditacionHTML();
    wireSubnavDropdowns();
    wireDiarioModuleTabs(renderVisualizacion);
    return;
  }
  if(!state.visualizationsLoaded){
    var elapsedZ = state.subscribeStartedAt ? (Date.now()-state.subscribeStartedAt) : 0;
    $("#main").innerHTML = vzTitle + loadingOrStuckCard("Visualización", elapsedZ<=10000);
    wireSubnavDropdowns();
    wireDiarioModuleTabs(renderVisualizacion);
    var rbZ = $('#retry-db-load'); if(rbZ) rbZ.addEventListener('click', function(){ initDb(); });
    if(elapsedZ<=10000) setTimeout(function(){ if(state.activeTab==="diario" && state.diarioSubtab==="visualizacion" && visualizacionModuleView()==="registro" && !state.visualizationsLoaded) renderVisualizacion(); }, 2000);
    return;
  }
  var todayId = todayISO();
  var day = getDay(state.selectedDate);
  var st = visualizacionStats();
  var last14=[];
  for(var i=13;i>=0;i--){ var k=addDaysISO(state.selectedDate,-i); var dd=getDay(k); var cnt=VISUALIZACION_DIARIA_ITEMS.filter(function(it){return dd.visualizacionDone[it.id];}).length; last14.push(cnt/VISUALIZACION_DIARIA_ITEMS.length); }
  var html = vzTitle;
  html += '<div class="card"><div class="row between" style="align-items:flex-start;">'+
      '<div><h2>Hoy, '+fmtDateLong(todayId)+'</h2></div>'+
      ringSVG(Math.round(st.doneToday/st.total*100),52,'var(--gold)')+
    '</div>'+
    '<div class="row between" style="margin:2px 0 14px;">'+
      '<span class="mono" style="font-weight:700;font-size:15px;">'+st.doneToday+' / '+st.total+' realizados hoy</span>'+
      '<span style="font-size:12.5px;color:var(--muted);display:inline-flex;align-items:center;gap:4px;">'+iconSVG('flame',13)+' '+st.streak+' día'+(st.streak===1?'':'s')+' seguidos</span>'+
    '</div>'+
    '<div class="stack">' + VISUALIZACION_DIARIA_ITEMS.map(function(it){
      var checked = !!day.visualizacionDone[it.id];
      return '<div class="list-item" style="align-items:flex-start;gap:12px;">'+
        '<span style="flex:none;width:44px;height:44px;border-radius:10px;background:'+it.color+';display:flex;align-items:center;justify-content:center;color:#fff;">'+iconSVG(it.icon,20)+'</span>'+
        '<div style="flex:1;"><strong style="font-size:13.5px;">'+it.num+'. '+esc(it.title)+'</strong><p class="sub" style="margin:4px 0 0;">'+esc(it.desc)+'</p></div>'+
        '<input class="checkbox" type="checkbox" data-vz-done="'+it.id+'" style="flex:none;margin-top:4px;" '+(checked?'checked':'')+'>'+
      '</div>';
    }).join('') + '</div>'+
  '</div>';
  html += '<div class="card"><h2>Constancia</h2><p class="sub">% de ejercicios de visualización realizados en los últimos 14 días</p>'+
    barsSVG(last14,1,'var(--gold)') +
  '</div>';

  $("#main").innerHTML = html;
  wireSubnavDropdowns();
  wireDiarioModuleTabs(renderVisualizacion);
  wireVisualizacion();
}
function wireVisualizacion(){
  var d = state.selectedDate;
  $all('[data-vz-done]').forEach(function(inp){
    inp.addEventListener('change', function(){
      var id = inp.getAttribute('data-vz-done');
      mutateDay(d, function(day){ day.visualizacionDone[id] = inp.checked; });
      if(inp.checked){
        gamAward("registro_visualizacion_"+d, gamXpValue("registro_visualizacion"), "Visualización del día");
        gamChallengesRefresh();
      }
      renderVisualizacion();
    });
  });
}

function pensamientosHeadHTML(){
  var view = diarioModuleView();
  return '<div class="card icp-greeting-card">'+
    '<div class="row between" style="align-items:flex-start;gap:14px;">'+
      '<div><h1 class="icp-greeting-title">Hola, '+esc(profileDisplayName())+'</h1>'+
        '<p class="sub" style="margin:6px 0 0;">Te damos la bienvenida a tus pensamientos.</p></div>'+
      '<div class="row" style="gap:8px;align-items:center;flex:none;">'+
        '<button type="button" class="icp-head-cta-info icp-comunidad-btn" data-diario-module-tab="comunidad" aria-label="Comunidad" title="Comunidad">'+iconSVG('users',14)+'</button>'+
        '<span class="icp-streak-pill">'+iconSVG('flame',14)+'<span>'+tvDaysLabel(diarioStreakDays())+' de racha</span></span>'+
      '</div>'+
    '</div>'+
    '<div class="text-tabs" style="padding:0;margin-top:18px;">'+
      '<button type="button" class="text-tab'+(view==="actividad"?' active':'')+'" data-diario-module-tab="actividad">Actividad</button>'+
      '<button type="button" class="text-tab'+(view==="categorias"?' active':'')+'" data-diario-module-tab="categorias">Gestionar categorías</button>'+
    '</div>'+
  '</div>';
}
function renderDiarioPensamientosLegacy(){
  var ptTitle = pensamientosHeadHTML();
  var view = diarioModuleView();
  if(view==="comunidad"){
    $("#main").innerHTML = ptTitle + diarioModuleComunidadHTML("pensamientos");
    wireSubnavDropdowns();
    wireDiarioModuleTabs(renderDiarioPensamientos);
    wireDiarioModuleComunidad("pensamientos","Pensamientos",renderDiarioPensamientos);
    return;
  }
  if(!icpLoaded()){
    var elapsed = state.subscribeStartedAt ? (Date.now()-state.subscribeStartedAt) : 0;
    $("#main").innerHTML = ptTitle + loadingOrStuckCard("Pensamientos", elapsed<=10000);
    wireSubnavDropdowns();
    wireDiarioModuleTabs(renderDiarioPensamientos);
    var rb = $('#retry-db-load'); if(rb) rb.addEventListener('click', function(){ initDb(); });
    if(elapsed<=10000) setTimeout(function(){ if(state.activeTab==="diario" && state.diarioSubtab==="pensamientos" && !icpLoaded()) renderDiarioPensamientos(); }, 2000);
    return;
  }
  if(view==="categorias"){
    $("#main").innerHTML = ptTitle + icpPensamientosCategoriasHTML();
    wireSubnavDropdowns();
    wireDiarioModuleTabs(renderDiarioPensamientos);
    wireICPPensamientosCategorias();
    return;
  }
  $("#main").innerHTML = ptTitle + icpPensamientosHTML();
  wireSubnavDropdowns();
  wireDiarioModuleTabs(renderDiarioPensamientos);
  wireICPPensamientos();
}
var DIARIO_CARD_DESC = {
  abundancia:"Afirmaciones de abundancia para leer y valorar cada día.",
  gratitud:"Practica gratitud diaria y sigue tu evolución en el tiempo.",
  creencias:"Refuerza las creencias que quieres interiorizar, con lectura y calificación.",
  pensamientos:"Registra tus pensamientos del día, identifica patrones y transforma lo que te limita.",
  emociones:"Toma conciencia de lo que sientes y qué situaciones generan cada emoción.",
  perdon:"Trabaja conscientemente tu proceso de perdón y sigue tu evolución en el tiempo.",
  visualizacion:"Conecta cada día con las experiencias, el crecimiento y el aporte que quieres para tu vida."
};
/* Racha combinada de Tareas diarias para el saludo (mismo lugar donde ICP muestra icpStreakDays) —
   la mejor racha actual entre las prácticas que la calculan. */
function appStreakDays(){ return state.appVisitStreak.streak||0; }
function diarioStreakDays(){ return appStreakDays(); }
/* Mismas tarjetas "curso" que la portada de ICP (icpCourseCardHTML): portada, barra de
   progreso, fila de "lección" y nota al pie — aplicado a las prácticas diarias reales
   (progreso = leídas/hechas hoy, en vez de lecciones) y reutilizando directamente las
   tarjetas de ICP para los 5 enlaces cruzados (mismo dato, solo cambia el "go"). */
function diarioCoursesData(){
  var courses = [];
  var icpById = {}; icpCoursesData().forEach(function(c){ icpById[c.id]=c; });

  (function(){
    var st = icpBeliefsStats();
    courses.push({ id:"creencias", title:"Creencias", coverTitle:"Creencias", icon:DIARIO_SUBTAB_ICON.creencias, accent:"var(--accent-2)", coverBg:"linear-gradient(135deg,#B79CEA,#6A47B8)",
      total:st.total, completed:st.readToday, subLabel: st.total ? (st.readToday+' de '+st.total+' repasadas hoy') : 'Añade tu primera creencia',
      lessonLabel:"Racha", lessonTitle: st.streak+" día"+(st.streak===1?"":"s")+" seguidos",
      footNote: st.total ? "Repasa las sugerencias de hoy." : "Empieza en Actividad.",
      group:"origen", go:function(){ state.activeTab="diario"; state.diarioSubtab="creencias"; } });
  })();
  (function(){
    var avg = perdonOverallAvg(); var count = state.forgivenessItems.length + ((state.perdonMod && Array.isArray(state.perdonMod.heridas)) ? state.perdonMod.heridas.length : 0);
    courses.push({ id:"perdon", title:"Perdón", coverTitle:"Perdón", icon:DIARIO_SUBTAB_ICON.perdon, accent:"var(--teal)", coverBg:"linear-gradient(135deg,#8E6AD6,#432A86)",
      total:10, completed: avg?Math.round(avg):0, subLabel: count ? (count+" registro"+(count===1?"":"s")+" de perdón") : "Aún no registras nada",
      lessonLabel:"Nivel de perdón", lessonTitle: avg ? (avg+"/10") : "Comienza hoy",
      footNote: "Trabaja conscientemente tu proceso de perdón.",
      group:"origen", go:function(){ state.activeTab="diario"; state.diarioSubtab="perdon"; } });
  })();
  (function(){
    var items = mapaVidaSorted();
    var nivel5 = items.filter(function(it){return it.nivel===5;}).length;
    courses.push({ id:"mapaVida", title:"Mapa de tu vida", coverTitle:"Mapa de tu vida", icon:"globe", accent:"var(--accent)", coverBg:"linear-gradient(135deg,#D9CCF5,#8E6AD6)",
      total:10, completed: Math.min(10, items.length),
      subLabel: items.length ? (items.length+" experiencia"+(items.length===1?"":"s")+" registrada"+(items.length===1?"":"s")) : "Aún no registras nada",
      lessonLabel: items.length?"Experiencias transformadoras":"Primer paso", lessonTitle: items.length ? (nivel5+" de nivel 5") : "Reconstruye tu historia",
      footNote: items.length ? "Sigue registrando momentos clave de tu historia." : "Empieza por tu nacimiento y avanza cronológicamente.",
      group:"origen", go:function(){ state.activeTab="diario"; state.diarioSubtab="mapaVida"; } });
  })();
  (function(){
    var st = gratitudeStats();
    courses.push({ id:"gratitud", title:"Gratitud", coverTitle:"Gratitud", icon:DIARIO_SUBTAB_ICON.gratitud, accent:"var(--teal)", coverBg:"linear-gradient(135deg,#A95CA1,#985091)",
      total:st.total, completed:st.readToday, subLabel: st.total ? (st.readToday+' de '+st.total+' leídas hoy') : 'Añade tu primer agradecimiento',
      lessonLabel:"Racha", lessonTitle: st.streak+" día"+(st.streak===1?"":"s")+" seguidos",
      footNote: st.total ? "Lee y siente cada agradecimiento de hoy." : "Empieza en Actividad.",
      group:"mentalidad", go:function(){ state.activeTab="diario"; state.diarioSubtab="gratitud"; } });
  })();
  (function(){
    var st = affirmationStats();
    courses.push({ id:"abundancia", title:"Abundancia", coverTitle:"Abundancia", icon:DIARIO_SUBTAB_ICON.abundancia, accent:"var(--gold)", coverBg:"linear-gradient(135deg,#B86AAE,#A95CA1)",
      total:st.total, completed:st.readToday, subLabel: st.total ? (st.readToday+' de '+st.total+' leídas hoy') : 'Añade tu primera afirmación',
      lessonLabel:"Racha", lessonTitle: st.streak+" día"+(st.streak===1?"":"s")+" seguidos",
      footNote: st.total ? "Lee y valora tus afirmaciones de hoy." : "Empieza en Actividad.",
      group:"mentalidad", go:function(){ state.activeTab="diario"; state.diarioSubtab="abundancia"; } });
  })();
  (function(){
    var st = visualizacionStats();
    courses.push({ id:"visualizacion", title:"Visualización", coverTitle:"Visualización", icon:DIARIO_SUBTAB_ICON.visualizacion, accent:"var(--accent-2)", coverBg:"linear-gradient(135deg,#C97CC0,#B86AAE)",
      total:st.total, completed:st.doneToday, subLabel: st.total ? (st.doneToday+' de '+st.total+' hechos hoy') : 'Pendiente de completar',
      lessonLabel:"Racha", lessonTitle: st.streak+" día"+(st.streak===1?"":"s")+" seguidos",
      footNote: "Conecta cada día con la vida que quieres vivir.",
      group:"mentalidad", go:function(){ state.activeTab="diario"; state.diarioSubtab="visualizacion"; } });
  })();
  (function(){
    var total = state.emotions.length;
    var today = state.emotions.filter(function(e){ return (e.datetime||"").slice(0,10)===state.selectedDate; }).length;
    courses.push({ id:"emociones", title:"Emociones", coverTitle:"Emociones", icon:DIARIO_SUBTAB_ICON.emociones, accent:"var(--accent)", coverBg:"linear-gradient(135deg,#A8445F,#6E2238)",
      total:0, completed:0, subLabel: total ? (total+" registrada"+(total===1?"":"s")+" en total") : "Aún no registras nada",
      lessonLabel:"Hoy", lessonTitle: today+" registrada"+(today===1?"":"s")+" hoy",
      footNote: "Toma conciencia de lo que sientes hoy.",
      group:"eltu", go:function(){ state.activeTab="diario"; state.diarioSubtab="emociones"; } });
  })();
  (function(){
    var ptLogs = (state.pensamientosMod && Array.isArray(state.pensamientosMod.logs)) ? state.pensamientosMod.logs : [];
    var total = state.icpThoughts.length + ptLogs.length;
    var today = state.icpThoughts.filter(function(t){ return (t.datetime||"").slice(0,10)===state.selectedDate; }).length + ptLogs.filter(function(l){ return String(l.fecha||l.d||l.date||"").slice(0,10)===state.selectedDate; }).length;
    if(DIARIO_SUBTABS.some(function(t){ return t.id==="pensamientos"; })) courses.push({ id:"pensamientos", title:"Pensamientos", coverTitle:"Pensamientos", icon:DIARIO_SUBTAB_ICON.pensamientos, accent:"var(--teal)", coverBg:"linear-gradient(135deg,#3b5110,#203500)",
      total:0, completed:0, subLabel: total ? (total+" registrado"+(total===1?"":"s")+" en total") : "Aún no registras nada",
      lessonLabel:"Hoy", lessonTitle: today+" registrado"+(today===1?"":"s")+" hoy",
      footNote: "Registra tus pensamientos y transforma lo que te limita.",
      group:"mentalidad", go:function(){ state.activeTab="diario"; state.diarioSubtab="pensamientos"; } });
  })();
  (function(){
    var vs = valCourseStats();
    courses.push({ id:"valores", title:"Valores", coverTitle:"Valores", icon:DIARIO_SUBTAB_ICON.valores, accent:"var(--gold)", coverBg:"linear-gradient(135deg,#DB7891,#A8445F)",
      total:vs.total, completed:vs.completed, subLabel:vs.sub,
      lessonLabel:"Siguiente", lessonTitle:vs.next,
      footNote: "Descubre tus valores y cuánto los vives de verdad.",
      group:"eltu", go:function(){ state.activeTab="diario"; state.diarioSubtab="valores"; } });
  })();
  (function(){
    var fzm = fzMem(), nLogs = fzm.logs.length, hasData = fzHasData();
    var fzRes = hasData ? fzCompute() : null, nFort = fzRes ? fzRes.filter(function(c){ return c.cls==="fort"; }).length : 0;
    courses.push({ id:"capacidades", title:"Capacidades", coverTitle:"Capacidades", icon:DIARIO_SUBTAB_ICON.capacidades, accent:"var(--gold)", coverBg:"linear-gradient(135deg,#C65C76,#8A3049)",
      total:10, completed: Math.min(10, nLogs), subLabel: hasData ? (nLogs+" registro"+(nLogs===1?"":"s")+" · "+nFort+" fortaleza"+(nFort===1?"":"s")) : "Aún no registras nada",
      lessonLabel:"Resiliencia", lessonTitle: hasData ? (fzNum(fzResilience(fzRes).ri)+"/10") : "Comienza hoy",
      footNote: "Descubre tus fortalezas y lo que te conviene aprender.",
      group:"eltu", go:function(){ state.activeTab="diario"; state.diarioSubtab="capacidades"; } });
  })();
  (function(){
    var items = state.purpose;
    var total = items.length;
    var logrado = items.filter(function(p){return p.status==="logrado";}).length;
    courses.push({ id:"proposito", title:"Propósito", coverTitle:"Mi propósito", icon:"target", accent:"var(--accent)", coverBg:"linear-gradient(135deg,#EF7F2D,#C25B14)",
      total: total||10, completed: logrado, subLabel: total ? (logrado+" de "+total+" logrado"+(logrado===1?"":"s")) : "Aún no registras nada",
      lessonLabel:"Progreso", lessonTitle: total ? (logrado+" logrado"+(logrado===1?"":"s")) : "Comienza hoy",
      footNote: "Define y avanza tu propósito: experiencias, crecimiento y contribución.",
      group:"vision", go:function(){ state.activeTab="diario"; state.diarioSubtab="proposito"; } });
  })();

  var XLINK_TO_ICP_ID = {xlink_principios:"principios"};
  DIARIO_CROSS_LINK_CARDS.forEach(function(c){
    var src = icpById[XLINK_TO_ICP_ID[c.id]];
    if(!src) return;
    courses.push(Object.assign({}, src, { group:c.group, go:diarioCrossLinkGoFns()[c.id] }));
  });
  return courses;
}
var MED_CARD_BG = { Comprender:"linear-gradient(135deg,#E9A895,#B34F6B)", Integrar:"linear-gradient(135deg,#7FD1C2,#2E8C7C)", Contribuir:"linear-gradient(135deg,#F9BE85,#E26A1E)", Infancia:"linear-gradient(135deg,#F9BE85,#E26A1E)", Perspectiva:"linear-gradient(135deg,#B79CEA,#6A47B8)", Personas:"linear-gradient(135deg,#F2A7B8,#C2566F)", Gratitud:"linear-gradient(135deg,#7FD1C2,#2E8C7C)", Distancia:"linear-gradient(135deg,#B79CEA,#6A47B8)", Camino:"linear-gradient(135deg,#F9BE85,#E26A1E)", Presente:"linear-gradient(135deg,#7FD1C2,#2E8C7C)", Calma:"linear-gradient(135deg,#7FD1C2,#2E8C7C)", Soltar:"linear-gradient(135deg,#F9BE85,#E26A1E)", "Compasión":"linear-gradient(135deg,#F2A7B8,#C2566F)", Perdonarme:"linear-gradient(135deg,#B79CEA,#6A47B8)", Cuidar:"linear-gradient(135deg,#F2A7B8,#C2566F)", Cuerpo:"linear-gradient(135deg,#F9BE85,#E26A1E)", Paz:"linear-gradient(135deg,#7FD1C2,#2E8C7C)", Descubrir:"linear-gradient(135deg,#B79CEA,#6A47B8)", Cuestionar:"linear-gradient(135deg,#F2A7B8,#C2566F)", Origen:"linear-gradient(135deg,#F9BE85,#E26A1E)", Construir:"linear-gradient(135deg,#7FD1C2,#2E8C7C)" };
var MED_CARD_POS = ["50% 30%","50% 50%","50% 70%","50% 88%"];
