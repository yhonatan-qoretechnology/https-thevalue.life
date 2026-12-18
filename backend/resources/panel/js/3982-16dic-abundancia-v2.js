/* ==== 16 dic · Tareas diarias › Abundancia (paquete «the-value-abundancia») ====
   Menú: Inicio · Meditaciones · Cómo usar la app · Test · Registro · Tareas diarias · Ejercicios · Evaluación.
   - Test: 25 preguntas de 0 a 100 % (barra de 1 en 1 y casilla numérica), 5 por dimensión.
     D_i = media de sus 5 respuestas; ICA = media de las 5 dimensiones. Cada test se guarda aparte.
   - Registro: índice, dimensiones, más fuerte, principal oportunidad, 5 más altas, 5 más bajas, detalle e historial.
   - Tareas diarias: cada pregunta es un tema; máximo 5 en curso; 21 preguntas en 7 etapas, sin días;
     Continuar · Pausar · Borrar (con doble confirmación); «Pregunta anterior» para revisar y editar;
     control de avance (0-10) en las preguntas 4, 10, 16 y 21; campos especiales (frase, origen, nueva, plan, recreer, retest);
     «Lo que sé hacer» en la pregunta 1 de q8, q11 y q15; seguridad (024 / 112); IA opcional para personalizar la siguiente pregunta.
   - Ejercicios (8) y Evaluación (primer frente a último test, y cada tema con sus criterios de consolidación).
   Datos en config/abundancia.v2 = {tests, borrador_test, temas, temas_activos, habilidades, ejercicios}.
   Lo anterior del módulo (ámbitos y resultados) sigue en Biblioteca si la persona tiene datos. */
var AB2_CAT = {"dimensiones":[{"id":"D1","n":"Mentalidad de abundancia","m":"Cómo interpretas tus posibilidades, afrontas la escasez y te relacionas con el éxito y las oportunidades."},{"id":"D2","n":"Creación de oportunidades y valor","m":"Tu habilidad para transformar ideas, conocimientos y capacidades en oportunidades y resultados."},{"id":"D3","n":"Inteligencia y autonomía financiera","m":"Tu capacidad de generar, administrar, proteger y multiplicar los recursos económicos."},{"id":"D4","n":"Abundancia en relaciones y experiencias","m":"Tu capacidad de construir relaciones enriquecedoras y disfrutar de las experiencias de la vida."},{"id":"D5","n":"Gestión, crecimiento y multiplicación de recursos","m":"Tu capacidad de aprovechar tus recursos, desarrollar tu potencial y construir una vida sostenible."}],"escala":{"min":0,"max":100,"paso":1},"preguntas":[{"id":"q1","dimension":"D1","pregunta":"¿Soy capaz de identificar oportunidades incluso cuando las circunstancias son difíciles?","tema":"Ver oportunidades en lo difícil","creencia_tipica":"Cuando las cosas van mal, no hay salida","situacion":"las circunstancias se pusieron difíciles","accion":"Escribe tres alternativas para un problema actual antes de decidir nada"},{"id":"q2","dimension":"D1","pregunta":"¿Creo que puedo mejorar mi situación independientemente de las circunstancias actuales?","tema":"Creer que puedo mejorar","creencia_tipica":"Mi situación depende de cosas que no controlo","situacion":"pensaste en mejorar tu situación","accion":"Da un paso de 15 minutos hacia una mejora concreta de tu situación"},{"id":"q3","dimension":"D1","pregunta":"¿Evito compararme constantemente con los demás y concentrarme en mi propio crecimiento?","tema":"Dejar de compararme","creencia_tipica":"Voy por detrás de los demás","situacion":"te comparaste con alguien","accion":"Cada vez que notes una comparación hoy, anota un avance tuyo del último mes"},{"id":"q4","dimension":"D1","pregunta":"¿Soy capaz de celebrar el éxito de otras personas sin sentir que amenaza mis propias posibilidades?","tema":"Celebrar el éxito ajeno","creencia_tipica":"Si a otro le va bien, a mí me queda menos","situacion":"alguien cercano consiguió algo que tú deseas","accion":"Felicita sinceramente a alguien y pregúntale qué aprendió por el camino"},{"id":"q5","dimension":"D1","pregunta":"¿Cuando enfrento una limitación, busco alternativas en lugar de concentrarme en lo que me falta?","tema":"Buscar alternativas ante los límites","creencia_tipica":"No tengo lo necesario","situacion":"te faltó dinero, tiempo o algún recurso","accion":"Haz una lista de 10 recursos que sí tienes para un objetivo actual"},{"id":"q6","dimension":"D2","pregunta":"¿Soy capaz de identificar necesidades de otras personas que podría ayudar a resolver?","tema":"Detectar necesidades de otros","creencia_tipica":"No sé qué podría ofrecer yo","situacion":"alguien se quejó de un problema delante de ti","accion":"Anota tres problemas que escuches hoy y quién los tiene"},{"id":"q7","dimension":"D2","pregunta":"¿Convierto mis ideas en acciones concretas que pueden generar resultados?","tema":"De la idea a la acción","creencia_tipica":"Empezaré cuando esté listo","situacion":"tuviste una idea y no la pusiste en marcha","accion":"Da el primer paso de una idea pendiente en menos de 20 minutos"},{"id":"q8","dimension":"D2","pregunta":"¿Desarrollo constantemente habilidades que aumentan mi capacidad de generar valor?","tema":"Desarrollar habilidades de valor","creencia_tipica":"Ya es tarde para aprender algo así","situacion":"pensaste en aprender algo nuevo","accion":"Dedica 20 minutos a una habilidad que otras personas valoren"},{"id":"q9","dimension":"D2","pregunta":"¿Soy capaz de crear oportunidades en lugar de esperar a que aparezcan?","tema":"Crear oportunidades","creencia_tipica":"Las oportunidades son cuestión de suerte","situacion":"esperaste a que algo llegara solo","accion":"Contacta hoy con una persona que pueda abrirte una puerta"},{"id":"q10","dimension":"D2","pregunta":"¿Me atrevo a asumir riesgos calculados cuando identifico una oportunidad de crecimiento?","tema":"Asumir riesgos calculados","creencia_tipica":"Si fallo, demuestro que no valgo","situacion":"dejaste pasar algo por miedo a fallar","accion":"Diseña una prueba pequeña, con un coste máximo que aceptes perder"},{"id":"q11","dimension":"D3","pregunta":"¿Tengo la capacidad de generar ingresos a partir de mis conocimientos, habilidades o actividades?","tema":"Generar ingresos con lo que sé","creencia_tipica":"No sé hacer nada que valga dinero","situacion":"pensaste en cobrar por algo que sabes hacer","accion":"Pon precio a algo que podrías ofrecer y cuéntaselo a una persona"},{"id":"q12","dimension":"D3","pregunta":"¿Sé administrar mis ingresos para cubrir mis necesidades y construir estabilidad económica?","tema":"Administrar mis ingresos","creencia_tipica":"Prefiero no mirar mis cuentas","situacion":"revisaste, o evitaste revisar, tu dinero","accion":"Anota todos tus gastos de hoy, sin juzgarlos"},{"id":"q13","dimension":"D3","pregunta":"¿Mantengo el control de mis gastos y evito decisiones financieras impulsivas?","tema":"Controlar el gasto impulsivo","creencia_tipica":"Me lo merezco, ya lo arreglaré después","situacion":"compraste algo por impulso","accion":"Aplica la regla de las 24 horas a cualquier compra no planificada"},{"id":"q14","dimension":"D3","pregunta":"¿Tengo una estrategia para ahorrar, invertir o construir patrimonio a largo plazo?","tema":"Construir patrimonio a largo plazo","creencia_tipica":"Invertir es para ricos o es como apostar","situacion":"pensaste en tu futuro económico","accion":"Escribe un objetivo económico a cinco años, con una cifra y una fecha"},{"id":"q15","dimension":"D3","pregunta":"¿Estoy desarrollando fuentes de ingresos que no dependan exclusivamente de mi tiempo de trabajo?","tema":"Ingresos que no dependan de mi tiempo","creencia_tipica":"Solo se gana dinero cambiando horas por dinero","situacion":"sentiste que no te alcanzan las horas","accion":"Anota una idea de ingreso que no dependa de tus horas y qué haría falta para probarla"},{"id":"q16","dimension":"D4","pregunta":"¿Construyo relaciones basadas en la confianza, el respeto y el beneficio mutuo?","tema":"Relaciones de beneficio mutuo","creencia_tipica":"En un trato siempre pierde alguien","situacion":"negociaste o llegaste a un acuerdo con alguien","accion":"Pregunta a alguien con quien colaboras qué necesita de ti"},{"id":"q17","dimension":"D4","pregunta":"¿Soy capaz de pedir ayuda, aceptar apoyo y aprovechar la colaboración de otras personas?","tema":"Pedir y aceptar ayuda","creencia_tipica":"Tengo que hacerlo todo solo","situacion":"necesitaste ayuda y no la pediste","accion":"Pide una ayuda concreta a una persona"},{"id":"q18","dimension":"D4","pregunta":"¿Dedico tiempo de calidad a las personas que realmente son importantes en mi vida?","tema":"Tiempo con quien importa","creencia_tipica":"Ya habrá tiempo más adelante","situacion":"pospusiste a alguien importante por otras cosas","accion":"Reserva 30 minutos sin pantallas con alguien importante para ti"},{"id":"q19","dimension":"D4","pregunta":"¿Busco activamente experiencias que enriquecen mi vida y amplían mi perspectiva?","tema":"Experiencias que enriquecen","creencia_tipica":"Disfrutar es perder tiempo o dinero","situacion":"renunciaste a una experiencia que te apetecía","accion":"Planifica una experiencia nueva de bajo coste para esta semana"},{"id":"q20","dimension":"D4","pregunta":"¿Soy capaz de disfrutar lo que tengo sin sentir que siempre necesito conseguir algo más para ser feliz?","tema":"Disfrutar lo que tengo","creencia_tipica":"Seré feliz cuando consiga lo siguiente","situacion":"sentiste que te faltaba algo para estar bien","accion":"Escribe tres cosas que ya tienes y que hace años deseabas"},{"id":"q21","dimension":"D5","pregunta":"¿Gestiono mi tiempo de manera que pueda dedicarlo a las cosas que realmente importan?","tema":"Tiempo para lo importante","creencia_tipica":"No tengo tiempo","situacion":"el día se te fue sin hacer lo importante","accion":"Bloquea 30 minutos para lo importante antes de atender lo urgente"},{"id":"q22","dimension":"D5","pregunta":"¿Cuido mi cuerpo, mi energía y mi bienestar para mantener mi capacidad de crecimiento?","tema":"Cuidar mi energía","creencia_tipica":"Descansar es un lujo que no me puedo permitir","situacion":"sacrificaste descanso o salud por trabajo","accion":"Elige un hábito de energía (sueño, paseo, agua) y cúmplelo hoy"},{"id":"q23","dimension":"D5","pregunta":"¿Aprendo de mis errores y soy capaz de recuperarme después de una dificultad?","tema":"Aprender de los errores","creencia_tipica":"Si me equivoco, es que no sirvo","situacion":"algo te salió mal","accion":"Escribe qué aprendiste de un error reciente y qué harás distinto"},{"id":"q24","dimension":"D5","pregunta":"¿Tengo objetivos claros y un plan de acción para construir la vida que deseo?","tema":"Objetivos y plan de acción","creencia_tipica":"Planificar no sirve, la vida cambia","situacion":"pensaste en lo que quieres para tu vida","accion":"Escribe un objetivo a 90 días y su primer paso con fecha"},{"id":"q25","dimension":"D5","pregunta":"¿Utilizo mis recursos, conocimientos y capacidades para generar un impacto positivo en otras personas?","tema":"Impacto en otras personas","creencia_tipica":"Primero tengo que tener mucho para poder aportar","situacion":"pudiste ayudar a alguien","accion":"Comparte hoy un conocimiento o recurso con alguien que lo necesite"}],"fases":["Qué pienso","Cómo actúo","De dónde viene","¿Es verdad?","Una idea nueva","Paso a la acción","Qué he logrado"],"preguntas_tema":[{"numero":1,"fase":1,"pregunta":"Piensa en una vez reciente en la que {s}. ¿Qué pasó?","ayuda":"Cuéntalo en dos o tres frases, como si se lo explicaras a un amigo: dónde estabas y qué ocurrió.","campo_especial":null,"ejemplo":"El mes pasado una vecina me pidió ayuda con su web. Lo hice gratis y luego pensé que podría haberle cobrado."},{"numero":2,"fase":1,"pregunta":"En ese momento, ¿qué te dijiste por dentro?","ayuda":"Escribe la frase tal como sonó en tu cabeza, aunque te parezca exagerada.","campo_especial":null,"ejemplo":"«No te van a pagar por eso, no eres profesional»."},{"numero":3,"fase":1,"pregunta":"Mucha gente piensa: «{f}». ¿Y tú? Escribe en una sola frase lo que piensas de verdad sobre este tema.","ayuda":"Esta frase te acompañará los próximos días. No tiene que ser bonita, tiene que ser sincera.","campo_especial":"frase","ejemplo":"«Lo que yo sé hacer no vale tanto como para cobrarlo»."},{"numero":4,"fase":2,"pregunta":"Cuando piensas «{F}», ¿qué haces normalmente?","ayuda":"Fíjate en lo que haces, no en lo que piensas. Por ejemplo: lo dejas para después, no lo intentas, pides menos de lo que quieres…","campo_especial":null,"ejemplo":"Digo que sí a todo sin cobrar y luego me quejo de que no me llega el dinero."},{"numero":5,"fase":2,"pregunta":"¿Cómo te sientes cuando aparece esa idea?","ayuda":"Puedes elegir más de una: miedo, vergüenza, enfado, tristeza, cansancio, inseguridad… ¿Lo notas en alguna parte del cuerpo?","campo_especial":null,"ejemplo":"Vergüenza y un poco de miedo. Lo noto en el estómago."},{"numero":6,"fase":2,"pregunta":"¿Qué te has perdido por pensar así?","ayuda":"Piensa en algo concreto del último año: una oportunidad, dinero, tiempo, una relación…","campo_especial":null,"ejemplo":"Dejé pasar dos encargos pagados porque pensé que no estaba a la altura."},{"numero":7,"fase":3,"pregunta":"¿Dónde aprendiste a pensar así?","ayuda":"Piensa en tu familia, en el colegio, en tus primeros trabajos o en alguien que te marcó.","campo_especial":null,"ejemplo":"En casa siempre se decía que el dinero se gana con esfuerzo físico, no con ideas."},{"numero":8,"fase":3,"pregunta":"¿Recuerdas alguna frase que se repetía en casa sobre este tema?","ayuda":"Escríbela tal cual la recuerdas y quién la decía.","campo_especial":null,"ejemplo":"Mi madre decía: «Más vale pájaro en mano que ciento volando»."},{"numero":9,"fase":3,"pregunta":"Esta forma de pensar seguramente te protegió en algún momento. ¿De qué te protegió?","ayuda":"Por ejemplo: de arriesgarte, de que te criticaran, de fracasar o de pasarlo mal. Reconocerlo ayuda a soltarla sin culparte.","campo_especial":"origen","ejemplo":"Me protegió de perder lo poco que teníamos cuando era joven."},{"numero":10,"fase":4,"pregunta":"¿La frase «{F}» se cumple siempre? Escribe una vez en la que no se cumplió.","ayuda":"Busca un hecho real, aunque sea pequeño.","campo_especial":null,"ejemplo":"Una vez vendí unos cuadros en un mercadillo y la gente pagó sin regatear."},{"numero":11,"fase":4,"pregunta":"Piensa en alguien que conoces al que esta idea no le frena. ¿Qué hace diferente?","ayuda":"No hace falta que sea famoso: un familiar, un compañero, un vecino.","campo_especial":null,"ejemplo":"Mi primo cobra por arreglar ordenadores. Pone un precio y no pide perdón por ello."},{"numero":12,"fase":4,"pregunta":"Si un buen amigo te dijera «{F}», ¿qué le contestarías?","ayuda":"Contéstale con cariño y con la verdad, como harías con alguien a quien quieres.","campo_especial":null,"ejemplo":"Le diría que lo que sabe hacer tiene valor y que se lo demuestran quienes le piden ayuda."},{"numero":13,"fase":5,"pregunta":"Ahora cambia tu frase. Escríbela de una forma más justa y realista, que te puedas creer.","ayuda":"No se trata de decir algo positivo, sino algo cierto. Tu frase era: «{F}».","campo_especial":"nueva","ejemplo":"«Sé hacer algunas cosas que a otros les sirven, y puedo aprender a cobrarlas»."},{"numero":14,"fase":5,"pregunta":"Lee tu nueva frase: «{N}». ¿Qué cambiaría en tu día a día si te la creyeras?","ayuda":"Piensa en tu trabajo, tu dinero o tus relaciones.","campo_especial":null,"ejemplo":"Me atrevería a decir un precio cuando alguien me pide algo."},{"numero":15,"fase":5,"pregunta":"Escribe tres cosas pequeñas que haría una persona que piensa así.","ayuda":"Tienen que ser cosas que se puedan ver y hacer, no ideas.","campo_especial":null,"ejemplo":"1. Decir un precio. 2. Enseñar un trabajo que hice. 3. Preguntar a un cliente si quedó contento."},{"numero":16,"fase":6,"pregunta":"Tu reto: {a}. ¿Cuándo y dónde lo vas a hacer?","ayuda":"Elige un momento concreto.","campo_especial":"plan","ejemplo":"Esta tarde a las 7, después de cenar."},{"numero":17,"fase":6,"pregunta":"¿Hiciste el reto? Cuenta qué pasó y cómo te sentiste.","ayuda":"Si no lo hiciste, también vale: cuenta qué te frenó. Eso también es aprender.","campo_especial":null,"ejemplo":"Lo hice. Me temblaba la voz al decir el precio, pero me dijeron que sí."},{"numero":18,"fase":6,"pregunta":"Elige un reto un poco más grande que el anterior. ¿Cuál es y cuándo lo harás?","ayuda":"Un poco más grande es lo mismo con algo más de dificultad o más a menudo.","campo_especial":null,"ejemplo":"Esta semana voy a ofrecer mi servicio a dos personas más."},{"numero":19,"fase":7,"pregunta":"Lee lo que escribiste en la primera pregunta (lo tienes arriba). ¿Qué ves distinto ahora?","ayuda":"Fíjate en cómo pensabas entonces y en cómo piensas ahora.","campo_especial":"recreer","ejemplo":"Antes ni me planteaba cobrar. Ahora lo veo posible, aunque todavía me cuesta."},{"numero":20,"fase":7,"pregunta":"¿Qué es lo más importante que has aprendido de ti en este tema?","ayuda":"Escríbelo en una o dos frases. Es lo que te llevas de este tema.","campo_especial":null,"ejemplo":"Que mi miedo venía de casa y que puedo probar poco a poco."},{"numero":21,"fase":7,"pregunta":"¿Qué vas a seguir haciendo a partir de ahora? Elige una sola cosa y cuándo la harás.","ayuda":"Algo pequeño que puedas repetir cada semana.","campo_especial":"retest","ejemplo":"Cada lunes revisaré si he puesto precio a lo que hago."}],"niveles":[{"desde":0,"hasta":20,"nivel":"Muy bajo","interpretacion":"Existen limitaciones importantes que trabajar."},{"desde":21,"hasta":40,"nivel":"En desarrollo","interpretacion":"Hay capacidades que todavía no se han consolidado."},{"desde":41,"hasta":60,"nivel":"Intermedio","interpretacion":"Existen fortalezas, pero también oportunidades importantes."},{"desde":61,"hasta":80,"nivel":"Alto","interpretacion":"Hay una buena capacidad para generar y gestionar abundancia."},{"desde":81,"hasta":100,"nivel":"Muy alto","interpretacion":"Existe un desarrollo elevado y consistente de estas capacidades."}],"ejercicios":[{"id":"historia","n":"Mi historia con el dinero","d":"Descubre los mensajes sobre el dinero que aprendiste en casa.","f":["Tres frases sobre el dinero que oías de pequeño","Qué hacían con el dinero las personas que te criaron","Una experiencia con el dinero que te marcó","Qué quieres conservar y qué quieres soltar"]},{"id":"inventario","n":"Inventario de recursos","d":"Haz visible todo lo que ya tienes para avanzar.","f":["Capacidades y conocimientos","Personas que pueden ayudarte o abrir puertas","Recursos materiales y económicos","Tiempo disponible a la semana y en qué momentos"]},{"id":"pruebas","n":"Pruebas a favor y en contra","d":"Pon a prueba una creencia con hechos, como en terapia cognitiva.","f":["La creencia que quieres revisar","Pruebas de que es cierta","Pruebas de que no siempre lo es","Una versión más justa con los hechos"]},{"id":"woop","n":"WOOP: deseo, resultado, obstáculo, plan","d":"Método de Gabriele Oettingen para pasar del deseo a la acción.","f":["Deseo: qué quieres conseguir en las próximas semanas","Resultado: cómo te sentirás y qué cambiará","Obstáculo interno principal: qué en ti puede frenarte","Plan: si aparece el obstáculo, entonces haré…"]},{"id":"necesidades","n":"Mapa de necesidades","d":"Detecta problemas de otros que podrías ayudar a resolver.","f":["Problemas o quejas que has escuchado esta semana","Quién los tiene","Qué sabes o tienes que podría ayudar","Una forma pequeña de probarlo"]},{"id":"gastos","n":"Mis gastos de 7 días","d":"Registra tus gastos sin juzgarlos para saber dónde va tu dinero.","f":["Gastos fijos de este mes","Gastos variables de esta semana","Gastos que te dieron valor de verdad","Gastos que repetirías menos"]},{"id":"riesgo","n":"Escalera de riesgo","d":"Divide una oportunidad en pruebas pequeñas con una pérdida aceptable.","f":["La oportunidad que te atrae","Lo máximo que aceptas perder (tiempo o dinero)","Prueba 1, la más pequeña","Qué señal te diría que sigas o pares"]},{"id":"gratitud","n":"Abundancia en relaciones","d":"Reconoce y cuida a las personas que suman a tu vida.","f":["Tres personas que han sumado a tu vida este año","Qué te aportó cada una","Qué podrías aportarles tú","Mensaje que vas a enviar a una de ellas"]}],"meditaciones":[{"orden":1,"titulo":"Abrir la mente a nuevas posibilidades","categoria":"Posibilidades","minutos":13,"color":"#6b3fd1","video_url":null},{"orden":2,"titulo":"Permitirte imaginar","categoria":"Diseñar","minutos":11,"color":"#b8641c","video_url":null},{"orden":3,"titulo":"Dar dirección a tus deseos","categoria":"Crear","minutos":12,"color":"#b82a55","video_url":null},{"orden":4,"titulo":"La vida no siempre ocurre como esperamos","categoria":"Responder","minutos":12,"color":"#1f8a5b","video_url":null}],"biblioteca":[{"autor":"Stephen R. Covey","idea":"Mentalidad de abundancia frente a escasez; acuerdos ganar-ganar.","nivel_evidencia":"Marco divulgativo"},{"autor":"Carol Dweck","idea":"Mentalidad de crecimiento: las capacidades se desarrollan. Los estudios muestran efectos pequeños.","nivel_evidencia":"Evidencia parcial"},{"autor":"Martin Seligman","idea":"Optimismo aprendido: cómo explicas tus fracasos cambia lo que haces después.","nivel_evidencia":"Evidencia sólida"},{"autor":"Viktor Frankl","idea":"Elegir la actitud ante lo que no controlas y dar sentido a lo que haces.","nivel_evidencia":"Marco filosófico"},{"autor":"Napoleon Hill","idea":"Deseo definido, plan y persistencia. Su idea de que el pensamiento atrae riqueza no tiene base científica.","nivel_evidencia":"Divulgativo"},{"autor":"Wallace D. Wattles","idea":"Crear en lugar de competir. Útil como inspiración, no como explicación.","nivel_evidencia":"Propuesta espiritual"},{"autor":"Tony Robbins","idea":"Creencias limitantes, decisiones y estándares personales.","nivel_evidencia":"Marco divulgativo"},{"autor":"Bob Proctor","idea":"Paradigmas: hábitos mentales heredados que guían la conducta.","nivel_evidencia":"Divulgativo"},{"autor":"T. Harv Eker","idea":"El plano financiero que se forma en la infancia. Coincide con la investigación sobre guiones del dinero.","nivel_evidencia":"Marco divulgativo"},{"autor":"Joe Dispenza","idea":"Observar los pensamientos automáticos. Sus explicaciones científicas no están respaldadas.","nivel_evidencia":"Propuesta espiritual"},{"autor":"Vishen Lakhiani","idea":"Cuestionar las reglas heredadas que nadie revisa.","nivel_evidencia":"Marco divulgativo"},{"autor":"Gabriele Oettingen","idea":"Fantasear con el éxito baja la energía; contrastarlo con los obstáculos la aumenta (WOOP).","nivel_evidencia":"Evidencia sólida"},{"autor":"Gollwitzer y Sheeran","idea":"Los planes «si… entonces…» mejoran claramente el logro de metas.","nivel_evidencia":"Evidencia sólida"},{"autor":"Mullainathan y Shafir","idea":"La escasez real consume atención y empeora las decisiones. No es culpa de la persona.","nivel_evidencia":"Evidencia parcial"},{"autor":"Brad Klontz","idea":"Guiones del dinero aprendidos en la infancia: evitación, adoración, estatus y vigilancia.","nivel_evidencia":"Evidencia parcial"},{"autor":"Dunn, Aknin y Norton","idea":"Gastar en otros aumenta la felicidad más que gastar en uno mismo.","nivel_evidencia":"Evidencia parcial"}]};

/* ---------- Constantes del motor (las mismas de motor.js) ---------- */
var AB2_MAX = 5, AB2_TERMO = [4, 10, 16, 21], AB2_DIAS_TEST = 90, AB2_HAB = ["q8", "q11", "q15"];
var AB2_RIESGO = /suicid|quitarme la vida|no quiero vivir|hacerme da(ñ|n)o|matarme|apuestas|casino|ludopat|no puedo pagar|embargo|desahucio/i;
var AB2_APOYO = "Gracias por contarlo. Lo que describes merece más apoyo que un ejercicio. Si estás pasando un momento muy difícil, llama al 024 (atención a la conducta suicida, gratuito, 24 horas) o al 112 si hay peligro inmediato. Para deudas o juego, los servicios sociales de tu ayuntamiento y las asociaciones de consumidores pueden orientarte.";
var AB2_DIM_IC = {D1:"sparkles", D2:"bolt", D3:"crown", D4:"heart", D5:"leaf"};
var AB2_IMG = "dev/Assets/Abundancia.jpg";

/* ---------- Datos: config/abundancia.v2 (mismos nombres que el LEEME del paquete) ---------- */
function ab2M(){
  var m = abmMem(), v = m.v2 = (m.v2 && typeof m.v2==="object") ? m.v2 : {};
  if(!Array.isArray(v.tests)) v.tests = [];
  if(!Array.isArray(v.borrador_test) || v.borrador_test.length!==25){ v.borrador_test = []; for(var i=0; i<25; i++) v.borrador_test.push(null); }
  if(!v.temas || typeof v.temas!=="object") v.temas = {};
  if(!Array.isArray(v.temas_activos)) v.temas_activos = [];
  if(!Array.isArray(v.habilidades)) v.habilidades = [];
  if(!v.ejercicios || typeof v.ejercicios!=="object") v.ejercicios = {};
  return v;
}
function ab2Persist(){ abmPersist(); }
var ab2PT = 0;
function ab2PersistSoon(){ clearTimeout(ab2PT); ab2PT = setTimeout(ab2Persist, 700); }
function ab2Tests(){ return ab2M().tests; }
function ab2Last(){ var T = ab2Tests(); return T.length ? T[T.length-1] : null; }
function ab2Q(id){ for(var i=0; i<AB2_CAT.preguntas.length; i++) if(AB2_CAT.preguntas[i].id===id) return AB2_CAT.preguntas[i]; return null; }
function ab2QIdx(id){ for(var i=0; i<AB2_CAT.preguntas.length; i++) if(AB2_CAT.preguntas[i].id===id) return i; return -1; }
function ab2DimN(id){ for(var i=0; i<AB2_CAT.dimensiones.length; i++) if(AB2_CAT.dimensiones[i].id===id) return AB2_CAT.dimensiones[i].n; return ""; }
function ab2Fecha(iso){ return iso ? fzFDate(String(iso).slice(0, 10)) : "—"; }
function ab2P(x){ return Math.round(x); }

/* ---------- Motor (traducción directa de motor.js) ---------- */
function ab2Clamp(v){ return Math.max(0, Math.min(100, Math.round(Number(v)))); }
function ab2Media(a){ return a.reduce(function(x, y){ return x+y; }, 0)/a.length; }
function ab2Nivel(p){
  var L = AB2_CAT.niveles, n = null;
  for(var i=0; i<L.length; i++) if(p<=L[i].hasta){ n = L[i]; break; }
  n = n || L[L.length-1];
  return {nivel:n.nivel, interpretacion:n.interpretacion};
}
function ab2Calc(resp){
  if(!Array.isArray(resp) || resp.length!==25 || resp.some(function(r){ return r==null || isNaN(r); })) return null;
  var items = resp.map(ab2Clamp);
  var dims = AB2_CAT.dimensiones.map(function(d, i){ var p = ab2Media(items.slice(i*5, i*5+5)); return {id:d.id, nombre:d.n, porcentaje:p, nivel:ab2Nivel(p)}; });
  var ica = ab2Media(dims.map(function(d){ return d.porcentaje; }));
  return {items:items, dimensiones:dims, ica:ica, nivel:ab2Nivel(ica)};
}
function ab2Perfil(R){
  var ord = R.items.map(function(v, i){ return {id:AB2_CAT.preguntas[i].id, tema:AB2_CAT.preguntas[i].tema, porcentaje:v}; }).sort(function(a, b){ return b.porcentaje-a.porcentaje; });
  var D = R.dimensiones, mejor = D.reduce(function(a, b){ return b.porcentaje>a.porcentaje ? b : a; }), peor = D.reduce(function(a, b){ return b.porcentaje<a.porcentaje ? b : a; });
  return {mayor_capacidad:mejor, principal_oportunidad:peor, diferencia:mejor.porcentaje-peor.porcentaje, fortalezas:ord.slice(0, 5), a_desarrollar:ord.slice(-5).reverse()};
}
function ab2Recomendar(R){
  return R.items.map(function(v, i){ var p = AB2_CAT.preguntas[i]; return {id:p.id, tema:p.tema, dimension:p.dimension, porcentaje:v, dim_pct:R.dimensiones[Math.floor(i/5)].porcentaje}; })
    .sort(function(a, b){ return a.porcentaje-b.porcentaje || a.dim_pct-b.dim_pct; })
    .map(function(t, k){ t.recomendado = k<3; return t; });
}
function ab2Iniciar(id, R, hoy){
  var i = ab2QIdx(id);
  return {id:id, inicio:hoy, dia:1, ultimo:null, memoria:{frase:null, origen:null, nueva:null, plan:null, cree0:null, cree1:null, creeN:null},
    sesiones:[], puntuacion_inicial:R ? R.items[i] : null, puntuacion_final:null, siguiente:null};
}
function ab2Fase(dia){ var n = Math.floor((dia-1)/3); return {numero:n+1, nombre:AB2_CAT.fases[n]}; }
function ab2Fill(texto, t){
  var p = ab2Q(t.id), m = t.memoria;
  function minus(s){ return s.charAt(0).toLowerCase()+s.slice(1); }
  return String(texto).replace('{s}', p.situacion).replace('{t}', p.tema.toLowerCase()).replace('{f}', p.creencia_tipica)
    .replace(/\{F\}/g, m.frase || p.creencia_tipica).replace('{N}', m.nueva || 'tu nueva frase')
    .replace('{a}', minus(p.accion)).replace('{P}', m.plan || 'tu plan');
}
function ab2Ses(t, k){ for(var i=0; i<t.sesiones.length; i++) if(t.sesiones[i].dia===k) return t.sesiones[i]; return null; }
/* Lo que muestra la pregunta k (por defecto, la actual) */
function ab2Sesion(t, k){
  k = k || t.dia; if(k>21) return {terminado:true};
  var d = AB2_CAT.preguntas_tema[k-1], p = ab2Q(t.id), hecha = ab2Ses(t, k);
  var ia = !hecha && t.siguiente && t.siguiente.dia===k ? t.siguiente : null;
  var prev = null; for(var j=t.sesiones.length-1; j>=0; j--) if(t.sesiones[j].dia<k){ prev = t.sesiones[j]; break; }
  var ctx = k===19 ? (ab2Ses(t, 1) || prev) : prev;
  return {terminado:false, numero:k, fase:ab2Fase(k), contexto:ctx ? {dia:ctx.dia, respuesta:ctx.respuesta} : null,
    pregunta:hecha ? hecha.pregunta : ia ? ia.q : ab2Fill(d.pregunta, t), ayuda:ia ? ia.deep : ab2Fill(d.ayuda, t), ejemplo:d.ejemplo,
    linea:d.campo_especial==="frase" || d.campo_especial==="nueva",
    termometro:AB2_TERMO.indexOf(k)>=0 ? 'Control de avance: ahora mismo, ¿cuánto pesa en ti tu frase «'+(t.memoria.frase || p.creencia_tipica)+'»? (0 = nada, 10 = muchísimo)' : null,
    personalizada:!!ia, especial:d.campo_especial, pregunta_test:d.campo_especial==="retest" ? p.pregunta : null,
    habilidades:AB2_HAB.indexOf(t.id)>=0 && k===1, hecha:hecha};
}
function ab2Riesgo(txt){ return AB2_RIESGO.test(txt || "") ? AB2_APOYO : null; }
/* Guarda la pregunta k. Si es una ya respondida, la edita (y la memoria del tema). */
function ab2Registrar(t, k, D, hoy){
  var d = AB2_CAT.preguntas_tema[k-1], esp = d.campo_especial, m = t.memoria, resp = String(D.respuesta || "").trim();
  if(resp.length<3) return {error:"Escribe tu respuesta (al menos unas palabras)."};
  if(esp==="plan" && !String(D.especial || "").trim()) return {error:"Completa tu plan: «Si me pasa…, entonces voy a…»."};
  if(AB2_TERMO.indexOf(k)>=0 && D.termometro==null) return {error:"Marca el control de avance de 0 a 10."};
  if(esp==="frase" && D.cree==null) return {error:"Marca de 0 a 10 cuánto te crees tu frase."};
  if(esp==="recreer" && (D.cree==null || D.creeN==null)) return {error:"Marca de 0 a 10 cuánto te crees cada frase."};
  if(esp==="retest" && D.especial==null) return {error:"Marca de 0 a 100 % tu respuesta a la pregunta del test."};
  if(esp==="frase"){ m.frase = resp; m.cree0 = D.cree; }
  if(esp==="origen") m.origen = resp.slice(0, 240);
  if(esp==="nueva") m.nueva = resp;
  if(esp==="plan") m.plan = String(D.especial).trim();
  if(esp==="recreer"){ m.cree1 = D.cree; m.creeN = D.creeN; }
  if(esp==="retest") t.puntuacion_final = ab2Clamp(D.especial);
  var s = ab2Ses(t, k), nueva = !s;
  var ia = nueva && t.siguiente && t.siguiente.dia===k ? t.siguiente : null;
  if(nueva){ s = {dia:k, fecha:hoy, pregunta:ia ? ia.q : ab2Fill(d.pregunta, t)}; t.sesiones.push(s); t.sesiones.sort(function(a, b){ return a.dia-b.dia; }); }
  else s.editada = hoy;
  s.respuesta = resp;
  s.termometro = AB2_TERMO.indexOf(k)>=0 ? Number(D.termometro) : null;
  s.especial = esp==="plan" ? String(D.especial).trim() : esp==="retest" ? ab2Clamp(D.especial) : null;
  if(esp==="frase" || esp==="recreer") s.cree = D.cree;
  if(esp==="recreer") s.creeN = D.creeN;
  if(nueva && k===t.dia){ t.dia = k+1; t.ultimo = hoy; t.siguiente = null; }
  return {ok:true, nueva:nueva, alerta:ab2Riesgo(resp+" "+(typeof s.especial==="string" ? s.especial : ""))};
}
function ab2Evaluar(t){
  var conT = t.sesiones.filter(function(s){ return s.termometro!=null; });
  var fin = conT.length ? conT[conT.length-1].termometro : null;
  var sube = t.puntuacion_final!=null && t.puntuacion_inicial!=null ? t.puntuacion_final - t.puntuacion_inicial : null;
  var crit = {mejora_20:sube!=null && sube>=20, termometro_4:fin!=null && fin<=4, habito_4_semanas:!!t.habito};
  return {respondidas:t.sesiones.length, terminado:t.dia>21, inicial:t.puntuacion_inicial, final:t.puntuacion_final, mejora:sube,
    termometro:conT.map(function(s){ return {dia:s.dia, valor:s.termometro}; }), fin:fin, criterios:crit, consolidado:crit.mejora_20 && crit.termometro_4 && crit.habito_4_semanas};
}
function ab2Historial(){
  var prev = null;
  return ab2Tests().map(function(t, k){
    var R = ab2Calc(t.respuestas); if(!R) return null;
    var f = {n:t.n || k+1, fecha:t.fecha, hora:t.hora || null, ica:R.ica, nivel:R.nivel.nivel, dims:R.dimensiones.map(function(d){ return d.porcentaje; }), cambio:prev==null ? null : R.ica-prev};
    prev = R.ica; return f;
  }).filter(Boolean);
}
/* La siguiente pregunta, a la medida (opcional; si no hay IA se usan las del catálogo) */
function ab2Prompt(t){
  if(t.dia>21) return null;
  var p = ab2Q(t.id), d = AB2_CAT.preguntas_tema[t.dia-1], m = t.memoria;
  var hist = t.sesiones.slice(-5).map(function(s){ return 'Pregunta '+s.dia+': P: '+s.pregunta+' R: '+s.respuesta+(typeof s.especial==="string" ? ' / '+s.especial : ''); }).join('\n');
  var hab = ab2M().habilidades.filter(function(h){ return h.n; }).map(function(h){ return h.n+(h.p!=null ? ' '+h.p+'%' : ''); }).join(', ');
  return 'Eres el motor diario del programa Mentalidad de abundancia de la app The Value. Ayudas a la persona a comprender cómo piensa; nunca uses afirmaciones positivas, no des consejos financieros ni prometas resultados económicos.\n'+
    'Tema: '+p.tema+' (pregunta del test: '+p.pregunta+'). Ahora toca la pregunta '+t.dia+' de 21, etapa '+ab2Fase(t.dia).nombre+'.\n'+
    'Pregunta base: '+ab2Fill(d.pregunta, t)+'\nAyuda base: '+ab2Fill(d.ayuda, t)+'\n'+
    'Memoria: frase: '+(m.frase || '(aún no)')+'; origen: '+(m.origen || '(aún no)')+'; nueva frase: '+(m.nueva || '(aún no)')+'; plan: '+(m.plan || '(aún no)')+'.'+
    (hab ? ' Cosas que sabe hacer (nivel): '+hab+'.' : '')+'\nÚltimas respuestas:\n'+hist+'\n'+
    'La persona no tiene experiencia en desarrollo personal: usa palabras sencillas del día a día, sin términos de psicología (nada de «creencia limitante», «patrón», «paradigma»), frases cortas y una sola pregunta concreta que se pueda responder con un ejemplo real. No repitas ninguna de las preguntas ya hechas. Reescribe la pregunta base para que conecte con lo que la persona ha escrito, usando sus palabras y manteniendo el objetivo de la pregunta. Si la última respuesta fue muy corta, haz la pregunta más concreta. Si ves una contradicción con algo anterior, menciónala con amabilidad en la ayuda. Tono cercano, tuteo, español de España, máximo 30 palabras en la pregunta y 30 en la ayuda.\n'+
    'Preguntas ya hechas: '+t.sesiones.map(function(s){ return s.pregunta; }).join(' | ')+'\n'+
    'Devuelve JSON: {"q":"pregunta del día","deep":"una ayuda breve para responderla"}';
}
function ab2PedirSiguiente(t){
  var pr = ab2Prompt(t); if(!pr || typeof tvConceptSampler!=="function") return;
  var dia = t.dia;
  tvConceptSampler().then(function(sample){
    if(!sample) return;
    return Promise.resolve(sample([{role:"user", content:pr}], {cache:false, max_tokens:300})).then(function(res){
      var o = null; try{ o = typeof tvMxParseJSON==="function" ? tvMxParseJSON(res && res.text) : JSON.parse(res && res.text); }catch(e){ o = null; }
      if(!o || !o.q || t.dia!==dia || ab2Ses(t, dia)) return;
      t.siguiente = {dia:dia, q:String(o.q).slice(0, 300), deep:String(o.deep || "").slice(0, 300)}; ab2PersistSoon();
      /* Si la persona ya está en esa pregunta y aún no ha escrito, se cambia el texto en su sitio */
      var U = state.ab2Ses, box = document.getElementById('ab2-q');
      if(U && U.id===t.id && (U.k || t.dia)===dia && box){
        var ta = document.querySelector('#main .ab2-r');
        if(!ta || !ta.value.trim()){ box.textContent = t.siguiente.q; var h = document.getElementById('ab2-help'); if(h && t.siguiente.deep) h.textContent = t.siguiente.deep;
          var tag = document.getElementById('ab2-ia'); if(tag) tag.hidden = false; }
      }
    });
  }).catch(function(){});
}

/* ---------- Piezas ---------- */
function ab2Bar(p, cls){ return '<span class="vs-bar '+(cls || '')+'" aria-hidden="true"><i style="width:'+Math.max(0, Math.min(100, p || 0))+'%"></i></span>'; }
function ab2Pasos(view){
  var P = [["test","Test"],["registro","Registro"],["hoy","Tareas diarias"],["ejercicios","Ejercicios"],["evaluacion","Evaluación"]];
  return '<ol class="vs-steps cv-steps ab2-steps" aria-label="Cómo funciona">'+P.map(function(p, i){ return '<li class="'+(p[0]===view ? 'is-cur' : '')+'"><button type="button" data-diario-module-tab="'+p[0]+'"><span>'+(i+1)+'</span>'+p[1]+'</button></li>'; }).join('')+'</ol>';
}
function ab2S10(attr, sel, lo, hi){
  var b = '';
  for(var n=0; n<=10; n++) b += '<button type="button" class="abm-s10-b'+(sel===n ? ' is-on' : '')+'" data-ab2-s10="'+attr+':'+n+'" aria-pressed="'+(sel===n)+'">'+n+'</button>';
  return '<div class="abm-s10 ab2-s10" role="group">'+b+'</div><div class="abm-s10l"><span>0 · '+esc(lo || 'Nada')+'</span><span>10 · '+esc(hi || 'Muchísimo')+'</span></div>';
}
function ab2Ring(p){ return typeof cvRing==="function" ? cvRing(p, 124, "#B45309", '<b>'+ab2P(p)+' %</b>') : '<b>'+ab2P(p)+' %</b>'; }
function ab2NivelCls(p){ return p>80 ? 'is-5' : p>60 ? 'is-4' : p>40 ? 'is-3' : p>20 ? 'is-2' : 'is-1'; }

/* ---------- Inicio ---------- */
abmInicioCardsHTML = function(){
  var v = ab2M(), T = ab2Last(), R = T ? ab2Calc(T.respuestas) : null, act = v.temas_activos.length;
  var nEj = Object.keys(v.ejercicios).filter(function(k){ return v.ejercicios[k] && v.ejercicios[k].fecha; }).length;
  var M = abundanciaIcpMeds(), nMed = ab2MedsHechas();
  var t0 = act ? v.temas[v.temas_activos[0]] : null;
  return dccNavCardsHTML([
    {id:"descripcion", title:"Cómo usar la app", cover:"Hay suficiente", img:AB2_IMG, pos:"40% 40%", bg:"#F7B98A", meta:"Cómo funciona el sistema", pct:null, k:"Paso 1", t:"Entiende la mentalidad de abundancia", s:"5 min de lectura", foot:"Empieza aquí si es tu primera vez"},
    {id:"actividades", title:"Meditaciones", cover:"Medita y abre", img:AB2_IMG, pos:"55% 30%", bg:"#F5A66E", meta:nMed ? (nMed+" de "+M.length+" hechas") : "Meditaciones guiadas", pct:M.length ? Math.round(nMed*100/M.length) : 0, k:"Paso 2", t:"Escucha una meditación", s:M.length+" meditaciones · "+M.reduce(function(a, g){ return a+(g.minutes || 0); }, 0)+" min", foot:"Te ayuda a mirar lo que sí tienes"},
    {id:"test", title:"Test", cover:"Mídete", img:AB2_IMG, pos:"50% 60%", bg:"#F09A5B", meta:T ? ("Hecho "+ab2Tests().length+(ab2Tests().length===1 ? " vez" : " veces")) : "Mide tu abundancia", pct:T ? 100 : 0, k:"Paso 3", t:T ? "Repite el test" : "Haz el test de abundancia", s:"25 preguntas · 8 min", foot:"Repítelo cada 90 días para ver tu avance"},
    {id:"registro", title:"Registro", cover:"Tu mapa", img:AB2_IMG, pos:"30% 70%", bg:"#EC8A45", meta:R ? ("Índice "+ab2P(R.ica)+" % · "+R.nivel.nivel) : "Sin resultados todavía", pct:R ? ab2P(R.ica) : 0, k:"Paso 4", t:"Revisa tus resultados", s:"Fortalezas y qué desarrollar", foot:"Aquí se guarda cada test que haces"},
    {id:"hoy", title:"Tareas diarias", cover:"Paso a paso", img:AB2_IMG, pos:"65% 50%", bg:"#E57B30", meta:act ? (act+(act===1 ? " tema en curso" : " temas en curso")) : "Sin temas todavía", pct:t0 ? Math.round(Math.min(21, t0.sesiones.length)*100/21) : 0, k:"Paso 5", t:t0 ? "Sigue con «"+ab2Q(t0.id).tema+"»" : "Trabaja un tema", s:"21 preguntas, a tu ritmo", foot:"Hasta 5 temas a la vez"},
    {id:"ejercicios", title:"Ejercicios", cover:"Practica", img:AB2_IMG, pos:"45% 80%", bg:"#E0701F", meta:nEj+" de "+AB2_CAT.ejercicios.length+" hechos", pct:Math.round(nEj*100/AB2_CAT.ejercicios.length), k:"Paso 6", t:"Haz un ejercicio", s:AB2_CAT.ejercicios.length+" ejercicios prácticos", foot:"Con lo que ya tienes"},
    {id:"evaluacion", title:"Evaluación", cover:"Mira tu avance", img:AB2_IMG, pos:"70% 30%", bg:"#C45A12", meta:ab2Tests().length>1 ? (ab2Tests().length+" tests para comparar") : "Necesita 2 tests", pct:null, k:"Paso 7", t:"Compara tu primer y último test", s:"Y la evolución de cada tema", foot:"Sin compararte con nadie más"}
  ]);
};
function ab2MedsHechas(){
  var C = state.icpMeditationCounts || {};
  try{ return abundanciaIcpMeds().filter(function(g){ return (C[g.id] || {}).count; }).length; }catch(e){ return 0; }
}
abmInicioHTML = function(){
  var v = ab2M(), T = ab2Last(), act = v.temas_activos.map(function(id){ return v.temas[id]; }).filter(Boolean);
  var next = !T ? {t:"Empieza por el test", d:"25 preguntas, cada una de 0 a 100 %. Sabrás de dónde partes en cada una de las 5 dimensiones.", go:"test", b:"Hacer el test"}
    : !act.length ? {t:"Elige un tema para trabajar", d:"Te recomendamos empezar por las tres preguntas en las que has puntuado más bajo.", go:"hoy", b:"Elegir tema"}
    : {t:"Sigue con «"+ab2Q(act[0].id).tema+"»", d:"Vas por la pregunta "+Math.min(21, act[0].dia)+" de 21. Avanza a tu ritmo.", go:"hoy", b:"Continuar"};
  return diarioInicioCarouselHTML(abmInicioCardsHTML(), "abundancia")+
    '<div class="val-page fz-page vs-page ab2-page"><section class="card fz-next"><div class="fz-next-t"><h3>'+esc(next.t)+'</h3><p class="sub">'+esc(next.d)+'</p></div>'+
    '<button type="button" class="btn primary" data-diario-module-tab="'+next.go+'">'+esc(next.b)+'</button></section>'+ab2Pasos('')+'</div>';
};

/* ---------- Cómo usar la app ---------- */
function ab2DescripcionHTML(){
  function paso(n, t, d, go){ return '<li class="fz-step"><span class="val-step-n">'+n+'</span><div><b>'+esc(t)+'</b><p class="sub">'+esc(d)+'</p><button type="button" class="fz-link" data-diario-module-tab="'+go+'">Ir a '+esc(t)+' '+iconSVG('chevronRight',13)+'</button></div></li>'; }
  return '<section class="card vs-hero"><span class="fz-stepk">Cómo usar la app</span><h2 class="val-hero-t">De «no hay suficiente» a «puedo crear más»</h2>'+
      '<p>Este módulo te ayuda a ver cómo piensas sobre el dinero, las oportunidades, tus relaciones y tu tiempo, y a cambiar poco a poco lo que te frena. No se trata de pensar en positivo, sino de mirar con más justicia lo que sí tienes y actuar.</p>'+
      '<button type="button" class="btn primary" data-diario-module-tab="'+(ab2Last() ? 'hoy' : 'test')+'">'+iconSVG('play',14)+'<span>'+(ab2Last() ? 'Seguir' : 'Empezar por el test')+'</span></button></section>'+
    '<section class="card"><h3>Paso a paso</h3><ol class="fz-steps">'+
      paso(1, "Meditaciones", "Cuatro meditaciones en vídeo que se hacen en orden. Al terminar un vídeo se marca como hecha.", "actividades")+
      paso(2, "Test", "25 preguntas, 5 por cada dimensión. Respondes de 0 a 100 % cuánto se parece a ti cada frase. Repítelo cada 90 días: cada test se guarda aparte.", "test")+
      paso(3, "Registro", "Tu índice, tus 5 dimensiones, lo más fuerte y lo que más conviene trabajar, y el historial de todos tus tests.", "registro")+
      paso(4, "Tareas diarias", "Cada pregunta del test es un tema. Eliges hasta 5 a la vez y respondes 21 preguntas por tema, a tu ritmo, sin días fijos.", "hoy")+
      paso(5, "Ejercicios", "Ocho ejercicios prácticos: tu historia con el dinero, tus recursos, tus gastos, un plan WOOP…", "ejercicios")+
      paso(6, "Evaluación", "Compara tu primer y tu último test y mira cómo ha cambiado cada tema.", "evaluacion")+
    '</ol></section>'+
    '<section class="card"><h3>Consejos</h3><ul class="val-list">'+
      '<li>Responde con lo que haces de verdad, no con lo que te gustaría hacer.</li>'+
      '<li>Mejor una respuesta corta y sincera que una larga y bonita.</li>'+
      '<li>Usa ejemplos reales de tu vida: de esta semana, de este mes.</li>'+
      '<li>Lo que escribes aquí se conecta con tus otras áreas (emociones, creencias, valores…) para que veas el cuadro completo.</li>'+
    '</ul></section>'+
    '<section class="card ab2-aviso"><h3>'+iconSVG('alert',16)+' Ten en cuenta</h3><ul class="val-list is-muted">'+
      '<li>Este módulo trabaja creencias y hábitos. No es terapia ni asesoramiento financiero.</li>'+
      '<li>Los niveles del test son orientativos: no son baremos validados.</li>'+
      '<li>Solo te comparas contigo. Tus respuestas son privadas.</li>'+
      '<li>Si en algún momento piensas en hacerte daño, llama al <b>024</b> (gratuito, 24 horas). En una emergencia, al <b>112</b>.</li>'+
    '</ul></section>'+
    '<details class="card ab2-base"><summary><b>En qué se basa el programa</b>'+iconSVG('chevronDown',16)+'</summary>'+ab2BiblioListHTML()+'</details>';
}
function ab2BiblioListHTML(){
  return '<ul class="ab2-bib">'+AB2_CAT.biblioteca.map(function(b){ return '<li><b>'+esc(b.autor)+'</b><span>'+esc(b.idea)+'</span><em class="ab2-ev">'+esc(b.nivel_evidencia)+'</em></li>'; }).join('')+'</ul>';
}

/* ---------- Test ---------- */
function ab2TestFormHTML(){
  var v = ab2M(), D = v.borrador_test, n = D.filter(function(x){ return x!=null; }).length, T = ab2Last();
  var h = '<section class="card vs-hero"><span class="fz-stepk">Test · 25 preguntas en 5 dimensiones</span><h2 class="val-hero-t">¿Cuánto se parece a ti cada frase?</h2>'+
    '<p>Mueve cada barra de 0 a 100 % (o escribe el número) según lo que haces hoy, no lo que te gustaría hacer. Una pregunta sin tocar cuenta como sin responder.</p>'+
    '<p class="sub">'+(ab2Tests().length ? 'Has hecho el test '+ab2Tests().length+(ab2Tests().length===1 ? ' vez' : ' veces')+'. El último, el '+ab2Fecha(T.fecha)+'. ' : '')+'Te lleva unos 8 minutos. Lo ideal es repetirlo cada 90 días.</p>'+
    '<div class="cv-legend"><span><b>0 %</b> Nada</span><span><b>100 %</b> Totalmente</span></div></section>';
  AB2_CAT.dimensiones.forEach(function(d, di){
    var n5 = 0; for(var i=di*5; i<di*5+5; i++) if(D[i]!=null) n5++;
    h += '<details class="card cv-amb ab2-dim" data-ab2-dim="'+di+'"'+(di===0 || n5 ? ' open' : '')+'><summary><span class="cv-amb-t"><b>'+esc(d.n)+'</b><small class="ab2-dim-n">'+n5+' de 5 respondidas</small></span>'+iconSVG('chevronDown',16)+'</summary>'+
      '<div class="cv-amb-b"><p class="sub ab2-dim-m">'+esc(d.m)+'</p>'+
      AB2_CAT.preguntas.slice(di*5, di*5+5).map(function(q, j){
        var i = di*5+j, prev = T && T.respuestas ? T.respuestas[i] : null;
        return '<div class="cv-ti ab2-ti'+(D[i]!=null ? ' is-done' : '')+'" id="ab2-ti-'+i+'"><div class="cv-ti-h"><b>'+esc(q.pregunta)+'</b>'+
          '<label class="ab2-num"><input type="number" min="0" max="100" step="1" inputmode="numeric" data-ab2-n="'+i+'" value="'+(D[i]!=null ? D[i] : '')+'" aria-label="Porcentaje de la pregunta '+(i+1)+'"><span>%</span></label></div>'+
          tvPctHTML('data-ab2-t="'+i+'"', D[i], 'Nada', 'Totalmente', q.pregunta)+
          (prev!=null ? '<p class="vs-prev">La última vez: '+prev+' %</p>' : '')+'</div>';
      }).join('')+'</div></details>';
  });
  h += '<div class="vs-savebar cv-savebar"><div class="cv-sb-p"><b id="ab2-tn">'+n+' de 25 respondidas</b>'+ab2Bar(n*4)+'</div><p class="vs-err" id="ab2-terr" role="alert"></p>'+
    (ab2Tests().length ? '<button type="button" class="btn" data-ab2="testcancel">Cancelar</button>' : '')+
    '<button type="button" class="btn primary" data-ab2="testsave">'+iconSVG('check',15)+'<span>Guardar test</span></button></div>';
  return h;
}
function ab2TestHTML(){
  if(state.ab2TestOpen || !ab2Tests().length) return ab2Pasos('test')+ab2TestFormHTML();
  var T = ab2Last(), R = ab2Calc(T.respuestas), n = ab2Tests().length, prox = addDaysISO(String(T.fecha).slice(0, 10), AB2_DIAS_TEST);
  return ab2Pasos('test')+
    '<section class="card vs-hero"><span class="fz-stepk">Test de abundancia</span><h2 class="val-hero-t">Has hecho el test '+n+(n===1 ? ' vez' : ' veces')+'</h2>'+
      '<p>El último, el '+ab2Fecha(T.fecha)+(T.hora ? ' a las '+esc(T.hora) : '')+'. Tu índice fue del '+ab2P(R.ica)+' % ('+esc(R.nivel.nivel.toLowerCase())+'). Cada test se guarda aparte: nunca se sobrescribe.</p>'+
      '<p class="sub">'+(prox<=fzToday() ? 'Ya han pasado 90 días: es buen momento para repetirlo.' : 'Te recomendamos repetirlo a partir del '+ab2Fecha(prox)+'.')+'</p>'+
      '<div class="vs-actions"><button type="button" class="btn primary" data-ab2="testnew">'+iconSVG('refresh',14)+'<span>Hacer el test otra vez</span></button>'+
      '<button type="button" class="btn" data-diario-module-tab="registro">Ver mis resultados</button></div></section>';
}

/* ---------- Registro ---------- */
function ab2RegistroHTML(){
  var T = ab2Tests();
  if(!T.length) return ab2Pasos('registro')+'<section class="card p12-lock"><span class="p12-lock-ic">'+iconSVG('chart',22)+'</span><h2>Aún no hay resultados</h2><p class="sub">Haz el test y aquí verás tu índice, tus dimensiones, tus fortalezas y lo que más conviene trabajar.</p><button type="button" class="btn primary" data-diario-module-tab="test">Hacer el test</button></section>';
  var sel = state.ab2RegSel!=null && T[state.ab2RegSel] ? state.ab2RegSel : T.length-1, t = T[sel], R = ab2Calc(t.respuestas), P = ab2Perfil(R);
  var h = ab2Pasos('registro');
  if(T.length>1) h += '<div class="vs-chips ab2-tsel" role="group" aria-label="Elige un test">'+T.map(function(x, i){ var on = i===sel;
    return '<button type="button" class="vs-chip'+(on ? ' is-on' : '')+'" aria-pressed="'+on+'" data-ab2="regsel:'+i+'">Test '+(x.n || i+1)+' · '+esc(ab2Fecha(x.fecha))+'</button>'; }).join('')+'</div>';
  h += '<section class="card vs-hero ab2-reg-hero"><span class="fz-stepk">Test '+(t.n || sel+1)+' · '+esc(ab2Fecha(t.fecha))+'</span>'+
    '<div class="ab2-ica">'+ab2Ring(R.ica)+'<div><h2 class="val-hero-t">Índice de abundancia: '+ab2P(R.ica)+' %</h2><p><b>'+esc(R.nivel.nivel)+'.</b> '+esc(R.nivel.interpretacion)+'</p>'+
    '<p class="sub">Es la media de tus 5 dimensiones. Los niveles son orientativos.</p></div></div></section>';
  h += '<section class="card"><h3>Tus 5 dimensiones</h3><ul class="ab2-dims">'+R.dimensiones.map(function(d){
    return '<li><div class="ab2-dl"><span class="ab2-dic">'+iconSVG(AB2_DIM_IC[d.id], 16)+'</span><b>'+esc(d.nombre)+'</b><em class="ab2-lv '+ab2NivelCls(d.porcentaje)+'">'+esc(d.nivel.nivel)+'</em><span class="ab2-pc">'+ab2P(d.porcentaje)+' %</span></div>'+ab2Bar(d.porcentaje)+'</li>'; }).join('')+'</ul></section>';
  h += '<div class="er-two ab2-two"><section class="card ab2-hl is-up"><span class="ab2-hl-ic">'+iconSVG('trophy',18)+'</span><span class="sub">Tu dimensión más fuerte</span><h3>'+esc(P.mayor_capacidad.nombre)+'</h3><b class="ab2-big">'+ab2P(P.mayor_capacidad.porcentaje)+' %</b></section>'+
    '<section class="card ab2-hl is-down"><span class="ab2-hl-ic">'+iconSVG('target',18)+'</span><span class="sub">Tu principal oportunidad</span><h3>'+esc(P.principal_oportunidad.nombre)+'</h3><b class="ab2-big">'+ab2P(P.principal_oportunidad.porcentaje)+' %</b><p class="sub">'+ab2P(P.diferencia)+' puntos por debajo de la más fuerte.</p></section></div>';
  function lista(L, down){ return '<ol class="ab2-top">'+L.map(function(x){ var act = !!ab2M().temas[x.id];
    return '<li><div class="ab2-dl"><b>'+esc(x.tema)+'</b><span class="ab2-pc">'+x.porcentaje+' %</span></div>'+ab2Bar(x.porcentaje)+
      (down ? '<button type="button" class="fz-link" data-ab2="'+(act ? 'abrir:' : 'empezar:')+x.id+'">'+(act ? 'Ver en Tareas diarias' : 'Trabajar este tema')+' '+iconSVG('chevronRight',13)+'</button>' : '')+'</li>'; }).join('')+'</ol>'; }
  h += '<div class="er-two ab2-two"><section class="card"><h3>'+iconSVG('star',16)+' Dónde está tu capacidad</h3><p class="sub">Tus 5 preguntas más altas.</p>'+lista(P.fortalezas, false)+'</section>'+
    '<section class="card"><h3>'+iconSVG('leaf',16)+' Qué necesitas desarrollar</h3><p class="sub">Tus 5 preguntas más bajas. Son los mejores temas para empezar.</p>'+lista(P.a_desarrollar, true)+'</section></div>';
  h += '<section class="card"><h3>Detalle por dimensión</h3>'+AB2_CAT.dimensiones.map(function(d, di){
    return '<details class="ab2-det"><summary><b>'+esc(d.n)+'</b><span class="ab2-pc">'+ab2P(R.dimensiones[di].porcentaje)+' %</span>'+iconSVG('chevronDown',14)+'</summary><ul class="ab2-top">'+
      AB2_CAT.preguntas.slice(di*5, di*5+5).map(function(q, j){ var x = R.items[di*5+j]; return '<li><div class="ab2-dl"><span>'+esc(q.pregunta)+'</span><span class="ab2-pc">'+x+' %</span></div>'+ab2Bar(x)+'</li>'; }).join('')+'</ul></details>';
  }).join('')+'</section>';
  var H = ab2Historial();
  h += '<section class="card"><h3>Historial de tests</h3><p class="sub">Cada vez que terminas el test se guarda como un intento nuevo.</p><div class="ab2-tablewrap"><table class="ab2-table"><thead><tr><th>N.º</th><th>Fecha</th><th>Índice</th>'+
    AB2_CAT.dimensiones.map(function(d){ return '<th title="'+esc(d.n)+'">'+d.id+'</th>'; }).join('')+'<th>Cambio</th><th></th></tr></thead><tbody>'+
    H.map(function(r, i){ return '<tr'+(i===sel ? ' class="is-sel"' : '')+'><td>'+r.n+'</td><td>'+esc(ab2Fecha(r.fecha))+(r.hora ? ' <small>'+esc(r.hora)+'</small>' : '')+'</td><td><b>'+ab2P(r.ica)+' %</b></td>'+
      r.dims.map(function(x){ return '<td>'+ab2P(x)+'</td>'; }).join('')+'<td>'+(r.cambio==null ? '—' : '<span class="ab2-ch '+(r.cambio>=0 ? 'is-up' : 'is-down')+'">'+(r.cambio>=0 ? '+' : '')+ab2P(r.cambio)+'</span>')+'</td>'+
      '<td><button type="button" class="fz-link" data-ab2="regsel:'+i+'">Ver informe</button></td></tr>'; }).join('')+'</tbody></table></div></section>';
  return h;
}

/* ---------- Tareas diarias ---------- */
function ab2Estado(t){ return t.dia>21 ? "hecho" : ab2M().temas_activos.indexOf(t.id)>=0 ? "activo" : "pausa"; }
function ab2Etapas(t){
  var h = '<ol class="ab2-etapas" aria-label="Etapas">';
  for(var e=1; e<=7; e++){ var done = t.sesiones.filter(function(s){ return Math.floor((s.dia-1)/3)+1===e; }).length;
    h += '<li class="'+(done===3 ? 'is-ok' : done ? 'is-half' : '')+(ab2Fase(Math.min(21, t.dia)).numero===e && t.dia<=21 ? ' is-cur' : '')+'" title="'+esc(e+'. '+AB2_CAT.fases[e-1]+' · '+done+' de 3')+'"><i></i></li>'; }
  return h+'</ol>';
}
function ab2TemaCardHTML(t){
  var p = ab2Q(t.id), st = ab2Estado(t), del = state.ab2Del && state.ab2Del.id===t.id ? state.ab2Del.step : 0, k = Math.min(21, t.dia);
  var h = '<article class="card ab2-tema is-'+st+'" id="ab2-tema-'+t.id+'"><div class="ab2-tema-h"><span class="ab2-dic">'+iconSVG(AB2_DIM_IC[p.dimension], 16)+'</span><div><b>'+esc(p.tema)+'</b><span class="sub">'+esc(ab2DimN(p.dimension))+'</span></div>'+
    (st==="hecho" ? '<em class="ab2-badge is-ok">Terminado</em>' : st==="pausa" ? '<em class="ab2-badge">En pausa</em>' : '')+'</div>'+
    (st!=="hecho" ? '<p class="ab2-tema-k">Pregunta '+k+' de 21 · <span>'+esc(ab2Fase(k).nombre)+'</span></p>' : '<p class="ab2-tema-k">21 de 21 preguntas · '+esc(ab2Fecha(t.ultimo))+'</p>')+
    ab2Bar(Math.min(21, t.sesiones.length)*100/21)+ab2Etapas(t);
  if(del===1) h += '<div class="ab2-confirm" role="alert"><p>¿Quieres borrar el tema «'+esc(p.tema)+'»?</p><div class="vs-actions"><button type="button" class="btn ab2-danger" data-ab2="del2:'+t.id+'">Sí, borrar</button><button type="button" class="btn" data-ab2="delno:'+t.id+'">Cancelar</button></div></div>';
  else if(del===2) h += '<div class="ab2-confirm is-2" role="alert"><p>¿Seguro? Esta acción no se puede deshacer: se borrarán también todas sus respuestas.</p><div class="vs-actions"><button type="button" class="btn ab2-danger" data-ab2="delok:'+t.id+'">'+iconSVG('trash',14)+'<span>Borrar definitivamente</span></button><button type="button" class="btn" data-ab2="delno:'+t.id+'">Cancelar</button></div></div>';
  else h += '<div class="vs-actions ab2-tema-acts">'+
    (st==="activo" ? '<button type="button" class="btn primary ab2-go" data-ab2="abrir:'+t.id+'">'+iconSVG('play',14)+'<span>Continuar</span></button><button type="button" class="btn ab2-ic" data-ab2="pausa:'+t.id+'" title="Pausar" aria-label="Pausar el tema">'+iconSVG('pause',15)+'</button>'
      : st==="pausa" ? '<button type="button" class="btn primary" data-ab2="retomar:'+t.id+'">'+iconSVG('play',14)+'<span>Retomar en la pregunta '+k+'</span></button>'
      : '<button type="button" class="btn" data-ab2="abrir:'+t.id+'">Ver respuestas</button><button type="button" class="btn" data-diario-module-tab="evaluacion">Ver evaluación</button>')+
    '<button type="button" class="btn ab2-ic" data-ab2="del1:'+t.id+'" title="Borrar" aria-label="Borrar el tema">'+iconSVG('trash',15)+'</button></div>';
  return h+'</article>';
}
function ab2HoyListHTML(){
  var v = ab2M(), T = ab2Last(), R = T ? ab2Calc(T.respuestas) : null, all = Object.keys(v.temas).map(function(id){ return v.temas[id]; });
  var act = v.temas_activos.map(function(id){ return v.temas[id]; }).filter(Boolean), pau = all.filter(function(t){ return ab2Estado(t)==="pausa"; }), fin = all.filter(function(t){ return ab2Estado(t)==="hecho"; });
  var h = ab2Pasos('hoy')+'<section class="card vs-hero"><span class="fz-stepk">Tareas diarias · '+act.length+' de '+AB2_MAX+' temas en curso</span><h2 class="val-hero-t">Un tema, 21 preguntas, a tu ritmo</h2>'+
    '<p>Cada pregunta del test es un tema. En cada tema respondes 21 preguntas en 7 etapas: qué piensas, cómo actúas, de dónde viene, si es verdad, una idea nueva, el paso a la acción y lo que has logrado. Sin días fijos: puedes responder varias seguidas.</p>'+
    '<div class="vs-flow">'+AB2_CAT.fases.map(function(f){ return '<span>'+esc(f)+'</span>'; }).join('')+'</div></section>';
  if(act.length) h += '<h3 class="ab2-h">En curso</h3><div class="ab2-temas">'+act.map(ab2TemaCardHTML).join('')+'</div>';
  if(pau.length) h += '<h3 class="ab2-h">En pausa</h3><div class="ab2-temas">'+pau.map(ab2TemaCardHTML).join('')+'</div>';
  if(R){
    var rec = ab2Recomendar(R), libre = act.length<AB2_MAX;
    h += '<section class="card ab2-elegir"><h3>'+(act.length ? 'Añadir otro tema' : 'Elige tu primer tema')+'</h3><p class="sub">Ordenados de menor a mayor puntuación en tu último test. Te recomendamos los tres primeros.'+(libre ? '' : ' Ya tienes '+AB2_MAX+' temas en curso: termina o pausa uno para empezar otro.')+'</p><ul class="ab2-rec">'+
      rec.filter(function(r){ return !v.temas[r.id]; }).map(function(r){
        return '<li class="'+(r.recomendado ? 'is-rec' : '')+'"><div class="ab2-dl"><span class="ab2-dic">'+iconSVG(AB2_DIM_IC[r.dimension], 14)+'</span><b>'+esc(r.tema)+'</b>'+(r.recomendado ? '<em class="ab2-badge is-rec">Recomendado</em>' : '')+'<span class="ab2-pc">'+r.porcentaje+' %</span></div>'+ab2Bar(r.porcentaje)+
          '<button type="button" class="btn'+(r.recomendado ? ' primary' : '')+'" data-ab2="empezar:'+r.id+'"'+(libre ? '' : ' disabled')+'>'+iconSVG('plus',14)+'<span>Empezar</span></button></li>'; }).join('')+'</ul></section>';
  }
  if(fin.length) h += '<h3 class="ab2-h">Terminados</h3><div class="ab2-temas">'+fin.map(ab2TemaCardHTML).join('')+'</div>';
  return h;
}
function ab2Draft(t, k){ var D = state.ab2Dr = state.ab2Dr || {}, key = t.id+':'+k; if(!D[key]){ var s = ab2Ses(t, k); D[key] = s ? {respuesta:s.respuesta, termometro:s.termometro, especial:s.especial, cree:s.cree!=null ? s.cree : null, creeN:s.creeN!=null ? s.creeN : null} : {respuesta:"", termometro:null, especial:null, cree:null, creeN:null}; } return D[key]; }
function ab2SesionHTML(){
  var U = state.ab2Ses, v = ab2M(), t = v.temas[U.id]; if(!t){ state.ab2Ses = null; return ab2HoyListHTML(); }
  var p = ab2Q(t.id), k = U.k || t.dia;
  if(U.alerta) return '<button type="button" class="fz-link ab2-back" data-ab2="lista">'+iconSVG('chevronLeft',13)+' Tus temas</button><section class="card ab2-apoyo" role="alert"><span class="ab2-hl-ic">'+iconSVG('heart',20)+'</span><h2>Antes de seguir</h2><p>'+esc(U.alerta)+'</p><p class="sub">Tu respuesta se ha guardado. Puedes volver al tema cuando quieras.</p><div class="vs-actions"><button type="button" class="btn primary" data-ab2="lista">Volver a mis temas</button></div></section>';
  if(k>21) return '<button type="button" class="fz-link ab2-back" data-ab2="lista">'+iconSVG('chevronLeft',13)+' Tus temas</button>'+ab2TemaFinHTML(t);
  var S = ab2Sesion(t, k), D = ab2Draft(t, k), m = t.memoria, viendo = k<t.dia;
  var h = '<button type="button" class="fz-link ab2-back" data-ab2="lista">'+iconSVG('chevronLeft',13)+' Tus temas</button>'+
    '<section class="card vs-hero ab2-ses-hero"><span class="fz-stepk">'+esc(ab2DimN(p.dimension))+'</span><h2 class="val-hero-t">'+esc(p.tema)+'</h2>'+
    '<div class="ab2-ses-k"><b>Pregunta '+k+' de 21</b><span>Etapa '+S.fase.numero+' de 7 · '+esc(S.fase.nombre)+'</span></div>'+ab2Bar(Math.min(21, t.sesiones.length)*100/21)+ab2Etapas(t)+
    (m.frase ? '<p class="ab2-mem"><span>Tu frase</span>«'+esc(m.frase)+'»'+(m.nueva ? '<span>Tu frase nueva</span>«'+esc(m.nueva)+'»' : '')+'</p>' : '')+'</section>';
  h += '<section class="card ab2-q">';
  if(viendo) h += '<p class="ab2-editing">'+iconSVG('edit',14)+' Estás viendo una pregunta ya respondida. Puedes cambiar tu respuesta.</p>';
  if(S.contexto) h += '<blockquote class="ab2-ctx"><span>'+(k===19 && S.contexto.dia===1 ? 'Lo que escribiste en la primera pregunta' : 'Tu respuesta anterior (pregunta '+S.contexto.dia+')')+'</span>'+esc(S.contexto.respuesta)+'</blockquote>';
  h += '<span class="ab2-ia" id="ab2-ia"'+(S.personalizada ? '' : ' hidden')+'>'+iconSVG('sparkles',12)+' Pensada a partir de tus respuestas</span>'+
    '<h3 class="ab2-qt" id="ab2-q">'+esc(S.pregunta)+'</h3><p class="sub" id="ab2-help">'+esc(S.ayuda)+'</p>'+
    (S.ejemplo ? '<details class="ab2-ej"><summary>Ver un ejemplo</summary><p>'+esc(S.ejemplo)+'</p></details>' : '');
  if(S.habilidades) h += ab2HabHTML();
  h += S.linea ? '<input type="text" class="fz-input ab2-r" id="ab2-r-'+t.id+'-'+k+'" data-ab2-f="respuesta" maxlength="180" placeholder="Escribe tu frase" value="'+esc(D.respuesta || '')+'" aria-label="Tu respuesta">'
               : '<textarea class="fz-input vd-ta ab2-r" id="ab2-r-'+t.id+'-'+k+'" data-ab2-f="respuesta" rows="4" placeholder="Escribe tu respuesta" aria-label="Tu respuesta">'+esc(D.respuesta || '')+'</textarea>';
  if(S.especial==="frase") h += '<div class="ab2-extra"><b>¿Cuánto te crees esta frase ahora mismo?</b>'+ab2S10('cree', D.cree, 'Nada', 'Totalmente')+'</div>';
  if(S.especial==="plan") h += '<div class="ab2-extra"><b>Tu plan</b><p class="sub">Escríbelo así: «Si me pasa…, entonces voy a…».</p><input type="text" class="fz-input" data-ab2-f="especial" maxlength="240" placeholder="Si me pasa…, entonces voy a…" value="'+esc(typeof D.especial==="string" ? D.especial : '')+'"></div>';
  if(S.especial==="recreer") h += '<div class="ab2-extra"><b>Tu frase de antes: «'+esc(m.frase || p.creencia_tipica)+'»</b><p class="sub">¿Cuánto te la crees hoy?'+(m.cree0!=null ? ' Al principio: '+m.cree0+' de 10.' : '')+'</p>'+ab2S10('cree', D.cree, 'Nada', 'Totalmente')+
    '<b>Tu frase nueva: «'+esc(m.nueva || 'tu nueva frase')+'»</b><p class="sub">¿Cuánto te la crees hoy?</p>'+ab2S10('creeN', D.creeN, 'Nada', 'Totalmente')+'</div>';
  if(S.especial==="retest") h += '<div class="ab2-extra"><b>Vuelve a responder la pregunta del test</b><p class="sub">'+esc(S.pregunta_test)+(t.puntuacion_inicial!=null ? ' Al empezar respondiste '+t.puntuacion_inicial+' %.' : '')+'</p>'+tvPctHTML('data-ab2-ret="1"', typeof D.especial==="number" ? D.especial : null, 'Nada', 'Totalmente', S.pregunta_test)+'</div>';
  if(S.termometro) h += '<div class="ab2-extra ab2-termo"><b>'+iconSVG('activity',15)+' '+esc(S.termometro)+'</b>'+ab2S10('termometro', D.termometro, 'Nada', 'Muchísimo')+'</div>';
  h += '<p class="vs-err" id="ab2-serr" role="alert"></p><div class="vs-actions ab2-nav">'+
    (k>1 ? '<button type="button" class="btn" data-ab2="prev">'+iconSVG('chevronLeft',14)+'<span>Pregunta anterior</span></button>' : '')+
    (viendo ? '<button type="button" class="btn" data-ab2="next">Siguiente pregunta '+iconSVG('chevronRight',14)+'</button><button type="button" class="fz-link" data-ab2="actual">Volver a la pregunta actual '+iconSVG('chevronRight',13)+'</button>' : '')+
    '<button type="button" class="btn primary" data-ab2="guardar">'+iconSVG('check',15)+'<span>'+(viendo ? 'Guardar cambios' : 'Guardar y continuar')+'</span></button></div></section>';
  return h;
}
function ab2HabHTML(){
  var H = ab2M().habilidades;
  if(!H.length) H.push({n:"", p:null});
  return '<div class="ab2-extra ab2-hab"><b>'+iconSVG('star',15)+' Lo que sé hacer</b><p class="sub">Escribe cosas que sabes hacer y tu nivel de 0 a 100 %. Esta lista es tuya y se usa en todos los temas.</p>'+
    H.map(function(x, i){ return '<div class="ab2-hab-r"><input type="text" class="fz-input" data-ab2-hn="'+i+'" maxlength="60" placeholder="Por ejemplo: cocinar" value="'+esc(x.n || '')+'">'+tvPctHTML('data-ab2-hp="'+i+'"', x.p, 'Empiezo', 'Experto', 'Nivel de '+(x.n || 'esta habilidad'))+'</div>'; }).join('')+
    '<button type="button" class="fz-link" data-ab2="habadd">'+iconSVG('plus',13)+' Añadir otra</button></div>';
}
function ab2TemaFinHTML(t){
  var p = ab2Q(t.id), E = ab2Evaluar(t), m = t.memoria;
  return '<section class="card vs-hero"><span class="fz-stepk">Tema terminado</span><h2 class="val-hero-t">'+esc(p.tema)+'</h2>'+
    '<p>Has respondido las 21 preguntas. '+(E.mejora!=null ? 'En la pregunta del test pasaste de '+E.inicial+' % a '+E.final+' % ('+(E.mejora>=0 ? '+' : '')+E.mejora+' puntos).' : '')+'</p>'+
    (m.frase ? '<p class="ab2-mem"><span>Tu frase de antes</span>«'+esc(m.frase)+'»'+(m.nueva ? '<span>Tu frase nueva</span>«'+esc(m.nueva)+'»' : '')+'</p>' : '')+
    '<div class="vs-actions"><button type="button" class="btn primary" data-diario-module-tab="evaluacion">Ver la evaluación del tema</button><button type="button" class="btn" data-ab2="ver:1">Repasar mis respuestas</button></div></section>';
}
function ab2HoyHTML(){ return state.ab2Ses ? ab2SesionHTML() : ab2HoyListHTML(); }

/* ---------- Ejercicios ---------- */
function ab2EjerciciosHTML(){
  var v = ab2M(), n = AB2_CAT.ejercicios.filter(function(e){ return v.ejercicios[e.id] && v.ejercicios[e.id].fecha; }).length;
  var h = ab2Pasos('ejercicios')+'<section class="card vs-hero"><span class="fz-stepk">Ejercicios · '+n+' de '+AB2_CAT.ejercicios.length+' hechos</span><h2 class="val-hero-t">Practica con lo que ya tienes</h2>'+
    '<p>Ocho ejercicios cortos para mirar tu historia con el dinero, tus recursos, tus gastos y tus relaciones. Puedes repetirlos cuando quieras: se guarda la última vez.</p>'+ab2Bar(n*100/AB2_CAT.ejercicios.length)+'</section><div class="ab2-ejs">';
  AB2_CAT.ejercicios.forEach(function(e, i){
    var x = v.ejercicios[e.id] || {}, done = !!x.fecha, open = state.ab2EjOpen===e.id, D = (state.ab2EjDr || {})[e.id] || x;
    h += '<article class="card ab2-ej'+(done ? ' is-done' : '')+(open ? ' is-open' : '')+'" id="ab2-ej-'+e.id+'"><div class="ab2-ej-h"><span class="ab2-ej-n">'+(i+1)+'</span><div><b>'+esc(e.n)+'</b><span class="sub">'+esc(e.d)+'</span></div>'+
      (done ? '<em class="ab2-badge is-ok">'+iconSVG('check',12)+' '+esc(ab2Fecha(x.fecha))+'</em>' : '')+'</div>';
    if(open) h += '<div class="ab2-ej-f">'+e.f.map(function(f, j){ return '<label><b>'+esc(f)+'</b><textarea class="fz-input vd-ta" rows="3" data-ab2-ej="'+e.id+':'+j+'">'+esc(D[j] || '')+'</textarea></label>'; }).join('')+
      '<p class="vs-err" id="ab2-ejerr-'+e.id+'" role="alert"></p><div class="vs-actions"><button type="button" class="btn primary" data-ab2="ejsave:'+e.id+'">'+iconSVG('check',14)+'<span>Guardar</span></button><button type="button" class="btn" data-ab2="ejclose:'+e.id+'">Cerrar</button></div></div>';
    else h += '<div class="vs-actions"><button type="button" class="btn'+(done ? '' : ' primary')+'" data-ab2="ejopen:'+e.id+'">'+(done ? 'Ver o rehacer' : 'Hacer el ejercicio')+'</button></div>';
    h += '</article>';
  });
  return h+'</div>';
}

/* ---------- Evaluación ---------- */
function ab2EvaluacionHTML(){
  var v = ab2M(), T = ab2Tests(), h = ab2Pasos('evaluacion');
  var temas = Object.keys(v.temas).map(function(id){ return v.temas[id]; });
  var resp = temas.reduce(function(a, t){ return a+t.sesiones.length; }, 0), fin = temas.filter(function(t){ return t.dia>21; }).length;
  h += '<section class="card vs-hero"><span class="fz-stepk">Evaluación</span><h2 class="val-hero-t">Cómo has cambiado</h2><p>Te comparas solo contigo: tu primer test frente al último, y cómo ha ido cada tema.</p>'+
    '<div class="vs-kpis"><div><b>'+T.length+'</b><span>tests</span></div><div><b>'+resp+'</b><span>preguntas respondidas</span></div><div><b>'+fin+'</b><span>temas completados</span></div><div><b>'+ab2MedsHechas()+'</b><span>meditaciones</span></div></div></section>';
  if(T.length<2) h += '<section class="card p12-lock"><span class="p12-lock-ic">'+iconSVG('chart',22)+'</span><h2>Necesitas dos tests para comparar</h2><p class="sub">'+(T.length ? 'Hiciste tu primer test el '+ab2Fecha(T[0].fecha)+'. Repítelo a partir del '+ab2Fecha(addDaysISO(String(T[0].fecha).slice(0, 10), AB2_DIAS_TEST))+' para ver tu avance.' : 'Empieza por el test.')+'</p><button type="button" class="btn primary" data-ab2="testnew">'+(T.length ? 'Repetir el test' : 'Hacer el test')+'</button></section>';
  else {
    var a = ab2Calc(T[0].respuestas), b = ab2Calc(T[T.length-1].respuestas), d = b.ica-a.ica;
    h += '<section class="card"><h3>Tu primer test frente al último</h3><p class="sub">'+esc(ab2Fecha(T[0].fecha))+' → '+esc(ab2Fecha(T[T.length-1].fecha))+'</p>'+
      '<div class="ab2-cmp"><div><span class="sub">Antes</span><b>'+ab2P(a.ica)+' %</b></div><span class="ab2-ch '+(d>=0 ? 'is-up' : 'is-down')+'">'+(d>=0 ? '+' : '')+ab2P(d)+'</span><div><span class="sub">Ahora</span><b>'+ab2P(b.ica)+' %</b></div></div>'+
      '<ul class="ab2-dims is-cmp">'+a.dimensiones.map(function(x, i){ var y = b.dimensiones[i], c = y.porcentaje-x.porcentaje;
        return '<li><div class="ab2-dl"><b>'+esc(x.nombre)+'</b><span class="ab2-pc">'+ab2P(x.porcentaje)+' → '+ab2P(y.porcentaje)+' %</span><span class="ab2-ch '+(c>=0 ? 'is-up' : 'is-down')+'">'+(c>=0 ? '+' : '')+ab2P(c)+'</span></div>'+
          '<span class="ab2-dual">'+ab2Bar(x.porcentaje, 'is-a')+ab2Bar(y.porcentaje, 'is-b')+'</span></li>'; }).join('')+'</ul>'+
      '<div class="pp-legend ab2-leg"><span><i class="is-a"></i>Primer test</span><span><i class="is-b"></i>Último test</span></div></section>'+
      '<section class="card"><h3>Tu índice en cada test</h3>'+vsLineSVG(ab2Historial().map(function(r){ return {l:'Test '+r.n+' · '+ab2Fecha(r.fecha), y:ab2P(r.ica)}; }), 0)+'</section>';
  }
  if(temas.length){
    h += '<h3 class="ab2-h">Cada tema, pregunta a pregunta</h3>';
    temas.forEach(function(t){
      var p = ab2Q(t.id), E = ab2Evaluar(t), hoy = fzToday(), puede = t.dia>21 && t.ultimo && addDaysISO(t.ultimo, 28)<=hoy;
      h += '<section class="card ab2-evt"><div class="ab2-tema-h"><span class="ab2-dic">'+iconSVG(AB2_DIM_IC[p.dimension], 16)+'</span><div><b>'+esc(p.tema)+'</b><span class="sub">'+E.respondidas+' de 21 preguntas</span></div>'+
        (E.consolidado ? '<em class="ab2-badge is-ok">'+iconSVG('check',12)+' Consolidado</em>' : '')+'</div>'+
        (E.termometro.length ? '<p class="sub">Cuánto pesa tu frase (control de avance, de 0 a 10)</p>'+vsLineSVG(E.termometro.map(function(x){ return {l:'Pregunta '+x.dia, y:x.valor*10}; }), 40) : '<p class="sub">El control de avance aparece en las preguntas 4, 10, 16 y 21.</p>')+
        '<ul class="ab2-crit">'+
          '<li class="'+(E.criterios.mejora_20 ? 'is-ok' : '')+'">'+iconSVG(E.criterios.mejora_20 ? 'check' : 'circle',14)+'<span>Sube 20 puntos o más en la pregunta del test'+(E.mejora!=null ? ' ('+E.inicial+' → '+E.final+' %)' : E.inicial!=null ? ' (empezaste en '+E.inicial+' %)' : '')+'</span></li>'+
          '<li class="'+(E.criterios.termometro_4 ? 'is-ok' : '')+'">'+iconSVG(E.criterios.termometro_4 ? 'check' : 'circle',14)+'<span>El control de avance termina en 4 o menos'+(E.fin!=null ? ' (ahora '+E.fin+')' : '')+'</span></li>'+
          '<li class="'+(E.criterios.habito_4_semanas ? 'is-ok' : '')+'">'+iconSVG(E.criterios.habito_4_semanas ? 'check' : 'circle',14)+'<span>Mantienes el hábito 4 semanas después'+(t.habito ? ' (confirmado el '+esc(ab2Fecha(t.habito))+')' : '')+'</span>'+
            (!t.habito && puede ? '<button type="button" class="btn" data-ab2="habito:'+t.id+'">Lo confirmo</button>' : (!t.habito && t.dia>21 ? '<small class="sub">Podrás confirmarlo a partir del '+esc(ab2Fecha(addDaysISO(t.ultimo, 28)))+'.</small>' : ''))+'</li>'+
        '</ul></section>';
    });
  }
  return h;
}

/* ---------- Pestañas, bloqueo y pintado ---------- */
ABM_TABS = [{id:"inicio", label:"Inicio"}, {id:"actividades", label:"Meditaciones"}, {id:"descripcion", label:"Cómo usar la app"},
  {id:"test", label:"Test"}, {id:"registro", label:"Registro"}, {id:"hoy", label:"Tareas diarias"}, {id:"ejercicios", label:"Ejercicios"}, {id:"evaluacion", label:"Evaluación"},
  {id:"biblio", label:"En qué se basa"}, {id:"ambitos", label:"Mis ámbitos (anterior)"}, {id:"resultados", label:"Resultados anteriores"}];
ABM_ANALISIS = ["biblio", "ambitos", "resultados"];
if(typeof P12_MOD==="object") P12_MOD.abundancia = {n:"Abundancia", task:"hoy", test:"test", done:function(){ return ab2Tests().length>0; }};
var AB2_VIEWS = ["inicio", "descripcion", "test", "registro", "hoy", "ejercicios", "evaluacion", "biblio"];
(function(prev){
  renderAbundancia = function(){
    var view = abmView();
    if(AB2_VIEWS.indexOf(view)<0 || (!state.abundanciaModLoaded && view!=="descripcion")) return prev.apply(this, arguments);
    var head = abmHeadHTML(view);
    if(view==="inicio"){ $("#main").innerHTML = head + abmInicioHTML(); }
    else {
      var body = view==="descripcion" ? ab2DescripcionHTML() : view==="test" ? ab2TestHTML() : view==="registro" ? ab2RegistroHTML() : view==="hoy" ? ab2HoyHTML()
        : view==="ejercicios" ? ab2EjerciciosHTML() : view==="evaluacion" ? ab2EvaluacionHTML() : '<section class="card vs-hero"><span class="fz-stepk">Biblioteca</span><h2 class="val-hero-t">En qué se basa el programa</h2><p>Autores e ideas en los que se apoya el módulo, con el nivel de evidencia de cada una.</p></section><section class="card">'+ab2BiblioListHTML()+'</section>';
      $("#main").innerHTML = head + '<div class="val-page fz-page vs-page ab2-page is-'+view+'">'+body+'</div>';
    }
    wireSubnavDropdowns(); wireDiarioModuleTabs(renderAbundancia); wireFzDropdown();
    if(view==="inicio"){ try{ wireDiarioInicioCarousels(); }catch(e){} }
    try{ p12Apply("abundancia"); }catch(e){ console.error(e); }
    if(state.ab2ScrollTo){ var s = state.ab2ScrollTo; state.ab2ScrollTo = null; setTimeout(function(){ var a = document.getElementById(s); if(a) a.scrollIntoView({block:'center', behavior:TV_MOTION && TV_MOTION.reduce ? 'auto' : 'smooth'}); }, 60); }
  };
})(renderAbundancia);
/* Sin datos antiguos, la Biblioteca solo muestra «En qué se basa» */
(function(prev){
  abmHeadHTML = function(view){
    var keep = ABM_TABS, keepA = ABM_ANALISIS;
    if(!abmHasData()){ ABM_TABS = keep.filter(function(t){ return t.id!=="ambitos" && t.id!=="resultados"; }); ABM_ANALISIS = ["biblio"]; }
    try{ return prev(view); } finally { ABM_TABS = keep; ABM_ANALISIS = keepA; }
  };
})(abmHeadHTML);
function ab2Here(){ return state.activeTab==="diario" && state.diarioSubtab==="abundancia" && !!document.querySelector('#main .ab2-page'); }
function ab2Go(view){ state.diarioModuleViewBySubtab["diarioSubtab:abundancia"] = view; renderAbundancia(); window.scrollTo(0, 0); }
function ab2Re(){ var y = window.scrollY; renderAbundancia(); if(typeof tvScrollNow==="function") tvScrollNow(y); else window.scrollTo(0, y); }

/* ---------- Acciones ---------- */
document.addEventListener('click', function(e){
  var b = e.target && e.target.closest ? e.target.closest('[data-ab2], [data-ab2-s10]') : null;
  if(!b || !document.getElementById('main') || !document.getElementById('main').contains(b)) return;
  var v = ab2M(), hoy = fzToday();
  if(b.hasAttribute('data-ab2-s10')){
    var q = b.getAttribute('data-ab2-s10').split(':'), U0 = state.ab2Ses, t0 = U0 && v.temas[U0.id]; if(!t0) return;
    var D0 = ab2Draft(t0, U0.k || t0.dia); D0[q[0]] = +q[1];
    b.parentNode.querySelectorAll('.abm-s10-b').forEach(function(x){ var on = x===b; x.classList.toggle('is-on', on); x.setAttribute('aria-pressed', on); });
    var er0 = document.getElementById('ab2-serr'); if(er0) er0.textContent = '';
    return;
  }
  var a = b.getAttribute('data-ab2').split(':'), id = a[1], t = id ? v.temas[id] : null, U = state.ab2Ses;
  switch(a[0]){
    case "testnew": state.ab2TestOpen = true; ab2Go("test"); return;
    case "testcancel": state.ab2TestOpen = false; ab2Go("test"); return;
    case "testsave":
      var D = v.borrador_test, falta = []; D.forEach(function(x, i){ if(x==null) falta.push(i); });
      if(falta.length){ var er = document.getElementById('ab2-terr'); if(er) er.textContent = 'Te '+(falta.length===1 ? 'falta 1 pregunta' : 'faltan '+falta.length+' preguntas')+'. Empieza por la '+(falta[0]+1)+'.';
        var dd = document.querySelector('[data-ab2-dim="'+Math.floor(falta[0]/5)+'"]'); if(dd) dd.open = true;
        var row = document.getElementById('ab2-ti-'+falta[0]); if(row) row.scrollIntoView({block:'center', behavior:'smooth'}); return; }
      var now = new Date(), hh = ('0'+now.getHours()).slice(-2)+':'+('0'+now.getMinutes()).slice(-2);
      v.tests.push({n:v.tests.length+1, fecha:hoy, hora:hh, respuestas:D.map(ab2Clamp)});
      v.borrador_test = null; ab2M(); state.ab2TestOpen = false; state.ab2RegSel = null; ab2Persist();
      tvToast("Test guardado. Estos son tus resultados.", "ok"); ab2Go("registro"); return;
    case "regsel": state.ab2RegSel = +id; ab2Re(); return;
    case "empezar":
      if(v.temas[id]){ state.ab2Ses = {id:id}; ab2Go("hoy"); return; }
      if(v.temas_activos.length>=AB2_MAX){ tvToast("Ya tienes "+AB2_MAX+" temas en curso. Termina o pausa uno para empezar otro.", "warn"); return; }
      var L = ab2Last(), R = L ? ab2Calc(L.respuestas) : null;
      v.temas[id] = ab2Iniciar(id, R, hoy); v.temas_activos.push(id); ab2Persist();
      state.ab2Ses = {id:id}; tvToast("Empezamos «"+ab2Q(id).tema+"»", "ok"); ab2Go("hoy"); ab2PedirSiguiente(v.temas[id]); return;
    case "abrir": if(!t) return; state.ab2Ses = {id:id}; ab2Go("hoy"); return;
    case "ver": if(U){ U.k = 1; ab2Re(); } return;
    case "pausa": if(!t) return; v.temas_activos = v.temas_activos.filter(function(x){ return x!==id; }); ab2Persist(); tvToast("Tema en pausa. Lo retomas en la misma pregunta.", "ok"); ab2Re(); return;
    case "retomar":
      if(!t) return;
      if(v.temas_activos.length>=AB2_MAX){ tvToast("Ya tienes "+AB2_MAX+" temas en curso. Pausa uno para retomar este.", "warn"); return; }
      v.temas_activos.push(id); ab2Persist(); state.ab2Ses = {id:id}; ab2Go("hoy"); return;
    case "del1": state.ab2Del = {id:id, step:1}; ab2Re(); return;
    case "del2": state.ab2Del = {id:id, step:2}; ab2Re(); return;
    case "delno": state.ab2Del = null; ab2Re(); return;
    case "delok":
      delete v.temas[id]; v.temas_activos = v.temas_activos.filter(function(x){ return x!==id; }); state.ab2Del = null;
      Object.keys(state.ab2Dr || {}).forEach(function(k){ if(k.indexOf(id+':')===0) delete state.ab2Dr[k]; });
      ab2Persist(); tvToast("Tema borrado", "ok"); ab2Re(); return;
    case "lista": state.ab2Ses = null; ab2Go("hoy"); return;
    case "prev": if(!U) return; var tp = v.temas[U.id]; U.k = Math.max(1, (U.k || tp.dia)-1); U.alerta = null; ab2Re(); return;
    case "next": if(!U) return; var tn = v.temas[U.id]; U.k = (U.k || tn.dia)+1; if(U.k>=tn.dia) U.k = null; ab2Re(); return;
    case "actual": if(U){ U.k = null; ab2Re(); } return;
    case "habadd": v.habilidades.push({n:"", p:null}); ab2PersistSoon(); ab2Re(); return;
    case "guardar":
      if(!U) return; var ts = v.temas[U.id]; if(!ts) return;
      var k = U.k || ts.dia, Dr = ab2Draft(ts, k), r = ab2Registrar(ts, k, Dr, hoy);
      if(r.error){ var se = document.getElementById('ab2-serr'); if(se) se.textContent = r.error; return; }
      delete state.ab2Dr[ts.id+':'+k];
      try{ if(typeof p22DraftKey==="function") window.localStorage.removeItem(p22DraftKey('ab2-r-'+ts.id+'-'+k)); }catch(x){}
      if(ts.dia>21) v.temas_activos = v.temas_activos.filter(function(x){ return x!==ts.id; });
      v.habilidades = v.habilidades.filter(function(h){ return String(h.n || '').trim(); });
      ab2Persist();
      if(r.alerta){ U.alerta = r.alerta; U.k = null; ab2Re(); window.scrollTo(0, 0); return; }
      if(U.k){ tvToast("Cambios guardados", "ok"); U.k = U.k+1>=ts.dia ? null : U.k+1; ab2Re(); return; }
      tvToast(ts.dia>21 ? "¡Tema terminado! Has respondido las 21 preguntas." : "Guardado. Pregunta "+ts.dia+" de 21.", "ok");
      ab2Re(); var top = document.querySelector('#main .ab2-q'); if(top) top.scrollIntoView({block:'start', behavior:'smooth'});
      if(ts.dia<=21) ab2PedirSiguiente(ts);
      return;
    case "ejopen": state.ab2EjOpen = id; state.ab2ScrollTo = 'ab2-ej-'+id; ab2Re(); return;
    case "ejclose": state.ab2EjOpen = null; ab2Re(); return;
    case "ejsave":
      var ej = null; AB2_CAT.ejercicios.forEach(function(x){ if(x.id===id) ej = x; }); if(!ej) return;
      var dr = (state.ab2EjDr || {})[id] || v.ejercicios[id] || {}, o = {fecha:hoy}, nFill = 0;
      ej.f.forEach(function(f, j){ var s = String(dr[j] || '').trim(); o[j] = s; if(s) nFill++; });
      if(nFill<ej.f.length){ var ee = document.getElementById('ab2-ejerr-'+id); if(ee) ee.textContent = 'Completa los '+ej.f.length+' apartados (te '+(ej.f.length-nFill===1 ? 'falta 1' : 'faltan '+(ej.f.length-nFill))+').'; return; }
      v.ejercicios[id] = o; if(state.ab2EjDr) delete state.ab2EjDr[id]; state.ab2EjOpen = null; ab2Persist(); tvToast("Ejercicio guardado", "ok"); ab2Re(); return;
    case "habito": if(!t) return; t.habito = hoy; ab2Persist(); tvToast("Hábito confirmado", "ok"); ab2Re(); return;
  }
});
document.addEventListener('input', function(e){
  var el = e.target; if(!el || !el.getAttribute || !ab2Here()) return;
  var v = ab2M(), ti = el.getAttribute('data-ab2-t'), tn = el.getAttribute('data-ab2-n');
  if(ti!=null || tn!=null){
    var i = +(ti!=null ? ti : tn), val = el.value==='' ? null : ab2Clamp(el.value);
    if(tn!=null && el.value!=='' && isNaN(+el.value)) return;
    v.borrador_test[i] = val; ab2PersistSoon();
    var row = document.getElementById('ab2-ti-'+i);
    if(row){ row.classList.toggle('is-done', val!=null);
      if(ti!=null){ var nb = row.querySelector('[data-ab2-n]'); if(nb) nb.value = val; }
      else { var rg = row.querySelector('[data-ab2-t]'); if(rg && val!=null){ rg.value = val; if(typeof tvPctShow==="function") tvPctShow(rg); } } }
    var n = v.borrador_test.filter(function(x){ return x!=null; }).length, lab = document.getElementById('ab2-tn');
    if(lab){ lab.textContent = n+' de 25 respondidas'; var bar = lab.parentNode.querySelector('.vs-bar i'); if(bar) bar.style.width = (n*4)+'%'; }
    var dd = document.querySelector('[data-ab2-dim="'+Math.floor(i/5)+'"] .ab2-dim-n'); if(dd){ var c = 0, b0 = Math.floor(i/5)*5; for(var j=b0; j<b0+5; j++) if(v.borrador_test[j]!=null) c++; dd.textContent = c+' de 5 respondidas'; }
    var er = document.getElementById('ab2-terr'); if(er) er.textContent = '';
    return;
  }
  var U = state.ab2Ses, t = U && v.temas[U.id];
  var f = el.getAttribute('data-ab2-f');
  if(f && t){ ab2Draft(t, U.k || t.dia)[f] = el.value; var se = document.getElementById('ab2-serr'); if(se) se.textContent = ''; return; }
  if(el.hasAttribute('data-ab2-ret') && t){ ab2Draft(t, U.k || t.dia).especial = +el.value; return; }
  var hn = el.getAttribute('data-ab2-hn'), hp = el.getAttribute('data-ab2-hp');
  if(hn!=null){ (v.habilidades[+hn] = v.habilidades[+hn] || {n:"", p:null}).n = el.value; ab2PersistSoon(); return; }
  if(hp!=null){ (v.habilidades[+hp] = v.habilidades[+hp] || {n:"", p:null}).p = +el.value; ab2PersistSoon(); return; }
  var ej = el.getAttribute('data-ab2-ej');
  if(ej){ var p = ej.split(':'), S = state.ab2EjDr = state.ab2EjDr || {}; S[p[0]] = S[p[0]] || Object.assign({}, v.ejercicios[p[0]] || {}); S[p[0]][+p[1]] = el.value; var ee = document.getElementById('ab2-ejerr-'+p[0]); if(ee) ee.textContent = ''; }
}, true);
/* Un toque en la barra (sin arrastrar) también cuenta como respuesta */
document.addEventListener('click', function(e){ var r = e.target; if(r && r.type==="range" && r.closest && r.closest('.ab2-page')) r.dispatchEvent(new Event('input', {bubbles:true})); }, true);
