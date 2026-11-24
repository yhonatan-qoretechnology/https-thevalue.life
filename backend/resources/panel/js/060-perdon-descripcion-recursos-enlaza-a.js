/* ---- Perdón: descripción + recursos (enlaza a la herramienta real de Tareas diarias →
   Perdón, mismos forgivenessItems — no duplica esa lógica, solo le da aquí un programa de
   16 lecciones encima, igual que gratitudIcp/abundanciaIcp hacen con sus prácticas diarias). ---- */
function perdonIcpDescripcionContentHTML(){
  var html = '<div class="card">'+
    '<p style="font-family:var(--font-display);font-style:italic;font-size:14.5px;line-height:1.55;margin:0 0 16px;">"El perdón no cambia lo que ocurrió. Puede cambiar la manera en que decidimos relacionarnos con aquello que ocurrió."</p>'+
    '<div class="row wrap" style="gap:10px;">'+
      stat(PERDON_ICP_PROGRAM_LESSONS_FLAT.length+" lecciones","Formato")+stat("15 min","Tiempo por lección")+stat(PERDON_ICP_PROGRAM_MODULES.length+" temas","Estructura")+stat("Mi proceso de perdón","Resultado")+
    '</div>'+
  '</div>';
  html += '<div class="card"><h2>Introducción al programa</h2>'+
    '<p class="sub" style="margin:0 0 10px;">A lo largo de nuestra vida todos experimentamos situaciones que pueden producir dolor: una traición, una decepción, una injusticia, una pérdida, una humillación o un daño provocado por alguien a quien queríamos. Algunas experiencias dejan una huella profunda y seguimos reviviéndolas, aunque la vida continúe.</p>'+
    '<p class="sub" style="margin:0 0 10px;">El perdón es una de las cuestiones humanas más complejas porque se encuentra en la intersección de nuestras emociones, nuestra dignidad, nuestra responsabilidad moral y nuestra relación con los demás. Perdonar no significa afirmar que lo ocurrido estuvo bien. Tampoco implica olvidar, justificar, reconciliarse o volver a confiar.</p>'+
    '<p class="sub" style="margin:0;">Este programa propone comprender el perdón desde diferentes perspectivas para que puedas decidir qué significa para ti, cuándo puede ser conveniente y cómo avanzar sin traicionar tu dignidad ni tus necesidades.</p>'+
  '</div>';
  html += '<div class="card"><h2>Objetivo general</h2><p class="sub" style="margin:0;">Desarrollar la capacidad de comprender el dolor, procesar el resentimiento, reconocer responsabilidades, trabajar el perdón hacia los demás y hacia uno mismo, y construir relaciones más conscientes con el pasado y el presente.</p></div>';
  html += '<div class="card"><h2>Qué vas a desarrollar</h2><p class="sub" style="margin:0 0 10px;">Al terminar el programa podrás:</p><ul style="margin:0;padding-left:18px;">'+
    ["Comprender qué es el perdón y qué no es.","Diferenciar perdonar, olvidar, aceptar, excusar y reconciliarte.","Reconocer las emociones que aparecen después de una experiencia dolorosa.","Identificar el resentimiento y comprender cómo se mantiene.","Explorar las consecuencias de permanecer emocionalmente vinculado a una ofensa.","Aprender a trabajar el perdón sin negar la injusticia.","Desarrollar autocompasión y responsabilidad para perdonarte.","Establecer límites saludables.","Reconstruir la confianza cuando existan condiciones para hacerlo.","Integrar el perdón en una filosofía personal de vida."]
      .map(function(t){ return '<li style="font-size:13.5px;line-height:1.7;">'+esc(t)+'</li>'; }).join('')+
  '</ul></div>';
  html += '<div class="card"><h2>Los '+PERDON_ICP_PROGRAM_MODULES.length+' temas del programa</h2><div class="stack">'+
    PERDON_ICP_PROGRAM_MODULES.map(function(m,i){
      return '<div class="row" style="gap:10px;align-items:flex-start;padding:6px 0;"><span class="status-chip trabajando" style="flex:none;">'+(i+1)+'</span><div><strong style="font-size:13px;">'+esc(m.title)+'</strong><div class="sub" style="margin:2px 0 0;">'+esc(m.objetivo)+'</div></div></div>';
    }).join('')+
  '</div></div>';
  return html;
}
var PERDON_ICP_RECURSOS = [
  {id:"perdon", icon:"leaf", title:"Perdón", desc:"Registra a quién debes perdonar y sigue tu nivel de perdón en el tiempo."}
];
function perdonIcpRecursosContentHTML(){
  return moduleLandingGridHTML(PERDON_ICP_RECURSOS);
}
function wirePerdonIcpRecursos(){
  $all('[data-landing-go]').forEach(function(btn){
    btn.addEventListener('click', function(){
      state.activeTab = "diario";
      state.diarioSubtab = btn.getAttribute('data-landing-go');
      state.diarioModuleViewBySubtab["diarioSubtab:"+state.diarioSubtab] = "registro";
      renderAll();
    });
  });
}
/* ---- Mapa de tu vida — programa de ICP (Descripción + 10 lecciones en 4 módulos), mismo
   patrón redesigned:true que Creencias/Perdón, investigado a partir de memoria autobiográfica
   (Conway y Pleydell-Pearce, McAdams, Fivush, Wardell y Palombo, Butler y Erikson), filosofía y
   estoicismo (Sócrates, Aristóteles, Epicteto, Séneca, Marco Aurelio), psicología profunda y
   logoterapia (Jung, Frankl), budismo y terapia narrativa (Michael White). La práctica —
   Registrar/Línea de vida/Aprendizajes/Recuerdos/Consolidado — vive aparte, en Tareas diarias →
   Mapa de tu vida (ver renderMapaVidaDiario). ---- */
var MAPA_VIDA_PROGRAM_PHILOSOPHY = [
  {name:"Martin Conway y Christopher Pleydell-Pearce", desc:"Comprender cómo tu identidad actual influye en qué recuerdos seleccionas e interpretas."},
  {name:"Dan P. McAdams", desc:"Construir la identidad narrativa: la historia que te cuentas sobre quién eres, más allá de los hechos."},
  {name:"Robyn Fivush", desc:"Recuperar contexto a través de las conversaciones y los recuerdos de quienes compartieron tu historia."},
  {name:"Victoria Wardell y Daniela J. Palombo", desc:"Reconocer que un recuerdo intenso no es necesariamente una reproducción exacta del pasado."},
  {name:"Robert Butler y Erik Erikson", desc:"Revisar la vida como un recorrido completo, con sus logros, decepciones y contradicciones."},
  {name:"Sócrates", desc:"Examinar por qué tomaste tus decisiones y qué creencias las guiaron."},
  {name:"Aristóteles", desc:"Observar cómo tus hábitos y acciones repetidas han desarrollado tu carácter."},
  {name:"Epicteto y Séneca", desc:"Diferenciar lo que dependía de ti de lo que no, y convertir la revisión en un hábito de aprendizaje, no de autocastigo."},
  {name:"Marco Aurelio", desc:"Usar la escritura para observar tus propios juicios y actuar con mayor coherencia."},
  {name:"Carl Gustav Jung", desc:"Integrar también los aspectos de ti mismo que has rechazado o dejado de reconocer."},
  {name:"Viktor Frankl", desc:"Conectar tu pasado con el sentido que quieres darle a tu vida y tu responsabilidad ante las circunstancias."},
  {name:"Michael White", desc:"No dejar que una única interpretación domine toda tu historia personal."}
];
var MAPA_VIDA_PROGRAM_METHOD = [
  {title:"Recordar", desc:"Reconstruye tu historia — recupera y organiza recuerdos, personas, lugares, experiencias, acontecimientos y decisiones."},
  {title:"Comprender", desc:"Descubre cómo te has construido — explora tus emociones, creencias, comportamientos, aprendizajes y patrones personales."},
  {title:"Evolucionar", desc:"Decide cómo quieres continuar — integra los aprendizajes, cuestiona lo que ya no te representa y define cómo quieres vivir."}
];
var MAPA_VIDA_PROGRAM_MODULES = [
  { id:"m1", title:"Comprende tu historia", objetivo:"Entender cómo funciona tu memoria antes de empezar a reconstruir tu historia, para no confundir recuerdos con interpretaciones o información inventada.", lecciones:[
    { id:"mv1", title:"Aprende a comprender tu memoria", inspiracion:"Martin Conway y Christopher Pleydell-Pearce", duracion:"15 minutos",
      conceptos:["Qué es la memoria autobiográfica y cómo se relaciona con tu identidad actual.","Por qué no recuperamos todos los recuerdos de forma indiscriminada: tus objetivos y preocupaciones presentes influyen en qué recuerdos buscas.","La memoria asociativa: cómo una canción, un olor o un lugar pueden activar recuerdos.","Por qué un recuerdo puede cambiar con el tiempo sin que lo notes.","La diferencia entre recordar, imaginar, interpretar y conocer algo por otras fuentes."],
      tareas:["Elige una canción que escuchabas en tu infancia o juventud y escúchala con calma.","Escribe qué lugares, personas o situaciones te vienen a la mente al escucharla.","Describe lo que recuerdas sin completar los espacios en blanco con suposiciones.","Anota qué información es un recuerdo propio y cuál es una asociación o interpretación posterior.","Repite el ejercicio con una fotografía, un olor o un objeto de aquella época.","¿Qué aprendiste sobre cómo funciona tu memoria al hacer este ejercicio?"],
      resultado:"Comprendes cómo funciona tu memoria y puedes empezar a explorar tu pasado sin forzar recuerdos ni confundir imaginación con experiencia real." }
  ]},
  { id:"m2", title:"Reconstruye tu historia", objetivo:"Recuperar y organizar los recuerdos, etapas, personas y acontecimientos que forman tu historia personal, antes de interpretarlos.", lecciones:[
    { id:"mv2", title:"Divide tu vida en etapas", inspiracion:"Robyn Fivush y Dan P. McAdams", duracion:"15 minutos",
      conceptos:["Cómo se organiza la memoria autobiográfica en etapas y transiciones.","El papel del entorno familiar, social y cultural en cada período de tu vida.","Los lugares donde viviste y cómo marcaron cada etapa.","Los cambios que suelen marcar el comienzo de una nueva etapa."],
      tareas:["Divide tu vida en etapas (no necesitas usar edades exactas).","Para cada etapa: ¿dónde vivía? ¿con quién vivía? ¿cómo era mi casa?","¿Cómo era mi relación con mis padres y hermanos en esa etapa?","¿A qué colegio o universidad iba? ¿quiénes eran mis amigos?","¿Qué actividades hacía, qué me gustaba, qué me preocupaba?","¿Qué soñaba con hacer y qué estaba cambiando en mi vida en ese momento?"],
      resultado:"Tienes una estructura cronológica de tu vida y una primera descripción de cómo era tu día a día en cada etapa." },
    { id:"mv3", title:"Aprende a recuperar recuerdos que habías olvidado", inspiracion:"Robyn Fivush", duracion:"15 minutos",
      conceptos:["La memoria asociativa y las claves visuales, auditivas, olfativas y contextuales que activan recuerdos.","Cómo usar fotografías, vídeos, mensajes y documentos antiguos para recuperar contexto.","Cómo realizar entrevistas familiares abiertas, sin preguntas sugestivas.","Por qué es importante registrar recuerdos parciales y las dudas que tengas sobre ellos."],
      tareas:["Elige una etapa de tu vida que quieras explorar.","Recorre las siete puertas de tu memoria: lugares, personas, objetos, música, acontecimientos, emociones y decisiones.","Para cada categoría, revisa fotografías, objetos o recuerdos relacionados y escribe todo lo que aparece, aunque sea incompleto.","Añade una fecha aproximada a cada recuerdo si puedes.","Identifica de dónde procede cada información: recuerdo propio, documento, o algo que te contaron.","No fuerces una respuesta cuando no recuerdes algo con claridad."],
      resultado:"Amplías tu mapa de vida con experiencias que no habías registrado al principio, usando nuevas pistas para recuperar recuerdos." },
    { id:"mv4", title:"Identifica los acontecimientos que marcaron tu vida", inspiracion:"Dan P. McAdams", duracion:"15 minutos",
      conceptos:["Qué convierte un acontecimiento en significativo, más allá de lo extraordinario.","Los primeros recuerdos y las experiencias tempranas que ayudan a reconstruir tu historia.","Los momentos de alegría, logro, dificultad y pérdida que marcan una trayectoria.","Las decisiones que cambiaron tu dirección y las experiencias que transformaron tus prioridades.","La importancia de no limitarte a los acontecimientos extraordinarios: muchas experiencias cotidianas también dejan aprendizajes."],
      tareas:["Identifica tus primeros recuerdos y tus momentos más felices.","Identifica tus experiencias más difíciles y tus mayores logros y fracasos.","Identifica las decisiones que cambiaron tu vida y las personas que llegaron o se fueron.","Identifica las experiencias que te hicieron madurar y los momentos en que descubriste algo importante sobre ti.","Para cada hito: qué ocurrió, cuándo, quién participó, qué recuerdas y qué cambió a partir de entonces.","Ve a \"Registrar\" en Tareas diarias → Mapa de tu vida y añade al menos tres de estos hitos como experiencias."],
      resultado:"Identificas los principales hitos de tu trayectoria y empiezas a construir una cronología de experiencias significativas." },
    { id:"mv5", title:"Comprende el papel de las personas en tu historia", inspiracion:"Robyn Fivush", duracion:"15 minutos",
      conceptos:["Las primeras relaciones familiares y el papel de padres, cuidadores y hermanos.","Cómo amistades, profesores, mentores y relaciones sentimentales influyeron en tu desarrollo.","Las personas que te apoyaron y las personas con las que viviste conflictos importantes.","Cómo han evolucionado tus relaciones con el tiempo."],
      tareas:["Elige a una persona importante de tu historia y crea una ficha: quién es, en qué etapa estuvo presente, cómo era vuestra relación.","Qué experiencias compartisteis y qué recuerdas especialmente de esa relación.","Qué aprendiste de esa relación y qué influencia crees que tuvo en tu vida.","Cómo es tu relación con esa persona actualmente.","Repite el ejercicio con al menos dos personas más de etapas distintas.","Si es posible, contrasta algún acontecimiento con esa persona usando preguntas abiertas, sin sugerir respuestas."],
      resultado:"Identificas las relaciones significativas de tu vida y comprendes mejor el papel que han tenido en tu desarrollo." }
  ]},
  { id:"m3", title:"Comprende cómo te has construido", objetivo:"Explorar las emociones, creencias y patrones que se esconden detrás de tus experiencias, para comprender cómo han influido en quién eres hoy.", lecciones:[
    { id:"mv6", title:"Reconoce las emociones de tu historia", inspiracion:"Victoria Wardell y Daniela J. Palombo", duracion:"15 minutos",
      conceptos:["Cómo se relacionan las emociones con la memoria, y por qué un recuerdo intenso no es necesariamente exacto.","La diferencia entre la emoción que sentiste en su momento y la emoción que sientes hoy al recordarlo.","Emociones agradables y desagradables, primarias y complejas.","Por qué es importante reconocer una emoción sin juzgarla, y cuándo conviene detener una exploración emocional."],
      tareas:["Selecciona cinco acontecimientos de tu mapa de vida.","Para cada uno: ¿qué ocurrió? ¿qué emoción recuerdas haber sentido? ¿qué intensidad crees que tuvo?","¿Qué sientes actualmente al recordarlo? ¿qué necesitabas en aquella situación?","¿Qué habrías necesitado escuchar o recibir? ¿qué significado le das hoy?","No es necesario revivir la experiencia ni exponerte deliberadamente a recuerdos dolorosos."],
      resultado:"Reconoces mejor las emociones asociadas a tu historia y aprendes a observarlas desde tu perspectiva actual." },
    { id:"mv7", title:"Descubre las creencias que has construido", inspiracion:"Sócrates", duracion:"15 minutos",
      conceptos:["Cómo aprendemos a interpretar el mundo a partir de la familia y el entorno.","Creencias sobre el amor, el dinero, el éxito, la confianza y tu propia capacidad.","El sesgo de confirmación: por qué tendemos a buscar solo evidencias que apoyan lo que ya creemos.","Cómo examinar una creencia buscando también las experiencias que la contradicen."],
      tareas:["Selecciona cinco creencias actuales importantes para ti.","Para cada una: ¿qué creo actualmente? ¿en qué situaciones aparece? ¿cuánto influye en mi comportamiento, de 0 a 10?","¿Recuerdo alguna experiencia relacionada con esta creencia y qué aprendí de ella?","¿Qué evidencias apoyan esta creencia y qué experiencias la contradicen?","¿Sigue siendo útil para mi vida actual, o qué interpretación más completa puedo desarrollar?"],
      resultado:"Identificas creencias importantes, comprendes algunas de sus posibles influencias y aprendes a examinarlas de forma crítica." },
    { id:"mv8", title:"Descubre los patrones de tu vida", inspiracion:"Aristóteles", duracion:"15 minutos",
      conceptos:["Cómo el carácter se desarrolla mediante hábitos y acciones repetidas.","Patrones familiares, sociales, en las relaciones, en las decisiones y en las emociones.","Cómo influyen tus hábitos en tu evolución personal.","La importancia de reconocer excepciones y experiencias que contradicen un patrón."],
      tareas:["Revisa tu mapa y busca situaciones que parezcan repetirse en tus relaciones.","¿Qué haces cuando tienes miedo? ¿cómo reaccionas ante los conflictos?","¿Qué sueles hacer cuando algo no sale como esperabas? ¿qué decisiones tiendes a posponer?","¿En qué situaciones demuestras mayor fortaleza? ¿qué comportamientos te han ayudado a avanzar?","Para cada posible patrón, registra tres ejemplos y, si existe, al menos una excepción.","¿Qué patrones quieres mantener y cuáles quieres modificar?"],
      resultado:"Identificas tendencias de comportamiento y desarrollas mayor conciencia sobre las decisiones que puedes trabajar en el presente." }
  ]},
  { id:"m4", title:"Integra tu historia y evoluciona", objetivo:"Utilizar lo descubierto para comprender mejor quién eres hoy, revisar tus interpretaciones y decidir conscientemente cómo quieres continuar.", lecciones:[
    { id:"mv9", title:"Aprende a reinterpretar tu pasado", inspiracion:"Epicteto, Marco Aurelio y la filosofía budista", duracion:"15 minutos",
      conceptos:["La diferencia entre lo que depende de ti y lo que no depende de ti.","Cómo cambia tu perspectiva de un acontecimiento con la edad y la experiencia.","La diferencia entre aceptación y justificación, y entre responsabilidad y culpabilidad.","La impermanencia: por qué un fracaso o una pérdida no definen permanentemente tu identidad."],
      tareas:["Selecciona un acontecimiento que quieras comprender mejor y que puedas explorar sin desbordarte emocionalmente.","¿Qué ocurrió? ¿qué recuerdo con seguridad? ¿qué interpretación hice en aquel momento?","¿Qué sabía y qué no sabía entonces? ¿qué circunstancias estaban fuera de mi control?","¿Qué perspectiva tengo hoy? ¿qué otras interpretaciones son posibles?","¿Qué puedo aprender de esta experiencia y qué quiero dejar de atribuirme injustamente?","¿Qué decisión puedo tomar ahora, con la perspectiva que tengo hoy?"],
      resultado:"Desarrollas una interpretación más amplia y equilibrada de tus experiencias, diferenciando tu historia de las conclusiones que construiste sobre ella." },
    { id:"mv10", title:"Integra tu historia y construye tu siguiente capítulo", inspiracion:"Viktor Frankl, Michael White, Robert Butler y Erik Erikson", duracion:"15 minutos",
      conceptos:["Cómo construir una narrativa personal integrada que reconozca los momentos de crecimiento.","Los valores que han permanecido y los que han cambiado a lo largo de tu historia.","Las tres vías de sentido de Viktor Frankl: lo que creas, lo que experimentas y la actitud ante lo que no puedes cambiar.","La reautoría narrativa: no dejar que una única interpretación domine toda tu historia personal."],
      tareas:["Lo que quiero conservar: qué capacidades, relaciones, valores y experiencias quiero mantener.","Lo que quiero comprender mejor: qué aspectos de mi historia todavía necesito explorar.","Lo que quiero transformar: qué creencias, hábitos o comportamientos ya no representan la vida que quiero construir.","Lo que quiero experimentar: qué experiencias deseo vivir durante los próximos años.","Lo que quiero aportar: qué quiero contribuir a mi familia, a las personas que me rodean y al mundo.","Escribe una página breve titulada: \"La historia que he vivido y el capítulo que quiero escribir\"."],
      resultado:["Has construido un mapa de vida y reconoces tus principales aprendizajes.","Dispones de una dirección más clara para continuar tu proceso de crecimiento."] }
  ]}
];
var MAPA_VIDA_PROGRAM_LESSONS_FLAT = [];
MAPA_VIDA_PROGRAM_MODULES.forEach(function(m){ m.lecciones.forEach(function(l){ MAPA_VIDA_PROGRAM_LESSONS_FLAT.push(l); }); });
/* "Conoce más" — una nota de profundización por lección (el referente más relevante de esa
   lección), mismo formato que PURPOSE_CONCEPT_NOTES/CREENCIAS_CONCEPT_NOTES. */
var MAPA_VIDA_CONCEPT_NOTES = {
  mv1: {
    0: '<p>El modelo del <strong>Self-Memory System</strong> de Conway y Pleydell-Pearce explica que la memoria autobiográfica funciona en interacción con el concepto que tienes de ti mismo y con tus objetivos presentes — no recuperamos todos los recuerdos de forma indiscriminada.</p>'+
      '<p>Tus objetivos, preocupaciones e identidad actual influyen en qué recuerdos buscas y cuáles resultan accesibles. Por ejemplo, si estás intentando comprender por qué te cuesta confiar en los demás, es probable que revises primero experiencias relacionadas con la confianza y las relaciones — pero también deberías explorar recuerdos que contradigan esa interpretación: momentos en los que sí confiaste, recibiste apoyo o construiste relaciones saludables.</p>'+
      '<p style="margin-top:10px;font-size:12px;color:var(--muted);">Referentes: Conway y Pleydell-Pearce, The Construction of Autobiographical Memories in the Self-Memory System (2000).</p>',
    1: '<p>El sistema de memoria autobiográfica no es un archivo neutral que se consulta igual en cualquier momento: lo que Conway llama el <strong>"yo de trabajo" (working self)</strong> filtra qué recuerdos resultan accesibles según tus objetivos y preocupaciones actuales.</p>'+
      '<p>Por eso, si en este momento te preocupa el dinero, es más probable que emerjan recuerdos relacionados con la escasez o la abundancia económica que otros igualmente reales pero menos relevantes para tu "yo" presente. Reconocer este filtro te ayuda a buscar deliberadamente recuerdos que tu estado de ánimo actual tendería a dejar fuera.</p>',
    2: '<p>La memoria autobiográfica es, en gran parte, <strong>dependiente de claves</strong>: un olor, una canción o un lugar pueden activar un recuerdo completo que llevaba años sin visitarse — un fenómeno popularizado como "efecto Proust", en referencia a la magdalena de Marcel Proust.</p>'+
      '<p>Estas claves sensoriales acceden a recuerdos por una vía distinta a la del recuerdo deliberado: no los buscas, aparecen. Por eso este programa te invita a usar objetos, música o fotografías como puertas de entrada a experiencias que un esfuerzo puramente verbal no conseguiría recuperar.</p>',
    3: '<p>La memoria no funciona como una grabación que se reproduce sin cambios: cada vez que recuerdas algo, ese recuerdo puede reconsolidarse incorporando información, interpretaciones o emociones del presente — un proceso que ocurre sin que lo notes.</p>'+
      '<p>Esto no significa que tus recuerdos sean falsos, sino que conviene sostenerlos con cierta humildad: lo que crees recordar con total nitidez puede haberse modificado ligeramente con cada evocación, especialmente en los detalles periféricos más que en el núcleo emocional del acontecimiento.</p>',
    4: '<p>El marco del <strong>"source monitoring"</strong> (seguimiento de la fuente) distingue entre recordar algo que viviste directamente, imaginar una escena, interpretar lo ocurrido a partir de tus creencias, y conocer un hecho porque alguien te lo contó o lo viste en una fotografía.</p>'+
      '<p>Mezclar estas fuentes sin darte cuenta es habitual: una foto que has visto muchas veces puede sentirse como un recuerdo propio, y una interpretación repetida puede sentirse como un hecho verificado. Separarlas conscientemente es parte de reconstruir tu historia con honestidad.</p>'
  },
  mv2: {
    0: '<p>Dan P. McAdams desarrolló el modelo de <strong>identidad narrativa</strong>: no solo somos el conjunto de acontecimientos que hemos vivido, también somos la historia que construimos para darles sentido.</p>'+
      '<p>Dos personas pueden haber vivido un fracaso profesional similar: una puede interpretar que demuestra que no tiene capacidad, y otra puede interpretarlo como la experiencia que le permitió descubrir nuevas habilidades y cambiar de dirección. McAdams distingue tres dimensiones del yo: el yo como actor (personalidad y roles), el yo como agente (objetivos y valores) y el yo como autor (la historia que construyes sobre ti mismo).</p>'+
      '<p style="margin-top:10px;font-size:12px;color:var(--muted);">Referentes: McAdams, The Psychology of Life Stories (2001); McAdams y McLean, Narrative Identity (2013).</p>',
    1: '<p>Cada etapa de tu vida estuvo enmarcada por un entorno que no elegiste del todo: la familia en la que naciste, las normas culturales de tu época y lugar, y el grupo social al que perteneciste moldearon qué experiencias tuviste disponibles y cómo las interpretaste.</p>'+
      '<p>Fivush muestra que el estilo con el que los adultos hablaban contigo sobre el pasado —más o menos elaborado, más o menos abierto— influyó directamente en cómo aprendiste a contar tu propia historia. Reconocer ese entorno te ayuda a distinguir qué parte de tu etapa fue decisión tuya y qué parte fue contexto heredado.</p>',
    2: '<p>Los lugares no son solo el escenario de tus recuerdos: la psicología ambiental muestra que el espacio físico donde vivimos —una casa, un barrio, una ciudad— queda asociado a rutinas, relaciones y estados de ánimo específicos, generando lo que se conoce como <strong>apego al lugar</strong>.</p>'+
      '<p>Por eso recordar dónde vivías en cada etapa suele abrir una cadena de recuerdos secundarios: la distribución de la casa, el trayecto al colegio, el sonido del barrio. Estos detalles espaciales son una vía fiable para recuperar contexto que de otro modo permanecería disperso.</p>',
    3: '<p>McAdams utiliza el concepto de <strong>punto de inflexión (turning point)</strong>: un acontecimiento que el narrador identifica, al mirar atrás, como el momento en que algo cambió de dirección — una mudanza, un cambio de colegio, una pérdida, el inicio de una relación.</p>'+
      '<p>No todas las etapas comienzan con un acontecimiento dramático; muchas transiciones son graduales y solo se vuelven visibles en retrospectiva. Identificar estos puntos de inflexión, grandes o pequeños, es lo que te permite trazar una cronología con sentido en lugar de una lista plana de años.</p>'
  },
  mv3: {
    0: '<p>Robyn Fivush estudia cómo se desarrolla la memoria autobiográfica y cómo las conversaciones sobre el pasado influyen en la construcción de los recuerdos. No reconstruimos nuestra vida únicamente desde la memoria individual: también podemos recuperar contexto a través de las personas que compartieron nuestra historia.</p>'+
      '<p>Las conversaciones familiares elaboradas —las que añaden detalle, contexto y preguntas abiertas, en vez de limitarse a confirmar o negar— ayudan a organizar acontecimientos y construir relatos más completos. Por eso una entrevista con un familiar debe hacerse con preguntas abiertas, sin sugerir respuestas ni dar por hecho lo que la otra persona recuerda.</p>'+
      '<p style="margin-top:10px;font-size:12px;color:var(--muted);">Referentes: Fivush, The Development of Autobiographical Memory (2011).</p>',
    1: '<p>Las fotografías, vídeos, mensajes y documentos antiguos funcionan como <strong>claves externas de recuperación</strong>: no sustituyen tu memoria, pero activan asociaciones que el recuerdo por sí solo no habría generado, porque fijan un instante concreto con detalles que tu mente no conservó.</p>'+
      '<p>Revisarlos sin prisa —deteniéndote en una imagen en lugar de pasar rápido por un álbum completo— incrementa la probabilidad de que emerjan recuerdos secundarios: quién tomó la foto, qué pasó justo antes o después, qué sentiste en ese momento.</p>',
    2: '<p>El estilo de pregunta importa tanto como la pregunta misma. Fivush distingue entre un estilo <strong>elaborativo</strong> (preguntas abiertas que invitan a añadir detalle: "¿qué más recuerdas de ese día?") y un estilo <strong>repetitivo o cerrado</strong> (preguntas de sí/no que limitan la respuesta).</p>'+
      '<p>Al entrevistar a un familiar sobre un recuerdo compartido, evita sugerir la respuesta ("¿no es cierto que...?") y deja espacio para que la otra persona complete el relato con su propia perspectiva, aunque difiera de la tuya — ambas versiones son información válida.</p>',
    3: '<p>No todo recuerdo necesita llegar completo para ser útil. Registrar lo que recuerdas con dudas — "creo que fue en esa casa, pero no estoy seguro del año" — es más honesto, y más valioso para tu mapa de vida, que forzar una versión definitiva que en realidad no tienes.</p>'+
      '<p>Esta práctica también te protege de un riesgo real de la reconstrucción de memoria: cuanto más presionas por completar un hueco, mayor es la probabilidad de rellenar ese hueco con una suposición plausible que termine sintiéndose como un recuerdo real sin serlo.</p>'
  },
  mv4: {
    0: '<p>La investigación distingue tres funciones de la memoria autobiográfica: una función <strong>directiva</strong> (recordamos experiencias para orientar decisiones futuras), una función <strong>identitaria</strong> (nuestros recuerdos ayudan a responder quién soy y qué me importa) y una función <strong>social</strong> (compartir recuerdos construye vínculos).</p>'+
      '<p>Un acontecimiento se vuelve significativo cuando cumple alguna de estas funciones con intensidad: cambió una decisión futura, modificó cómo te ves a ti mismo, o marcó una relación importante. No hace falta que sea extraordinario — muchas experiencias cotidianas cumplen estas funciones sin que lo notemos hasta que las revisamos con atención.</p>',
    1: '<p>La mayoría de las personas no conserva recuerdos verificables antes de los tres o cuatro años — un fenómeno conocido como <strong>amnesia infantil</strong>, relacionado con el desarrollo tardío de las estructuras cerebrales implicadas en la memoria autobiográfica y con la ausencia inicial de lenguaje narrativo.</p>'+
      '<p>Tus primeros recuerdos verificables, aunque fragmentados, suelen marcar el punto de partida simbólico de tu historia personal: no porque antes no ocurriera nada relevante, sino porque es ahí donde tu memoria autobiográfica, tal como la experimentas hoy, comienza a tomar forma.</p>',
    2: '<p>La investigación sobre <strong>recuerdos autodefinitorios</strong> (self-defining memories) muestra que no son los acontecimientos más extraordinarios los que más influyen en tu identidad, sino aquellos cargados de una emoción intensa y conectados repetidamente con preguntas centrales sobre quién eres.</p>'+
      '<p>Tanto los logros como las pérdidas cumplen esta función: ambos te obligan a replantear expectativas, capacidades o vínculos. Por eso vale la pena registrar unos y otros con el mismo nivel de atención, en lugar de dar más peso solo a lo positivo.</p>',
    3: '<p>Las decisiones que cambiaron tu dirección —aceptar un trabajo, terminar una relación, mudarte de ciudad— suelen convertirse en los puntos de inflexión que estructuran tu relato de vida, porque marcan un "antes" y un "después" identificable.</p>'+
      '<p>Revisarlas no es solo un ejercicio de nostalgia: te permite ver qué valores o prioridades estaban guiando tus decisiones en cada momento, y cómo esos criterios han cambiado — o se han mantenido — hasta hoy.</p>',
    4: '<p>Existe una tendencia natural a registrar solo lo extraordinario — el viaje, el logro, la crisis — y a dejar fuera lo cotidiano: una rutina compartida, una conversación en la cocina, un hábito sostenido durante años.</p>'+
      '<p>Sin embargo, buena parte de quién eres se formó en lo repetido, no solo en lo excepcional. Incluir experiencias ordinarias en tu mapa de vida evita que tu historia se reduzca a una colección de titulares y recupere también el tejido cotidiano que realmente la sostuvo.</p>'
  },
  mv5: {
    0: '<p>La función social de la memoria autobiográfica explica por qué compartir recuerdos con otras personas fortalece los vínculos y nos ayuda a comprender que nuestra historia también forma parte de historias compartidas.</p>'+
      '<p>Las personas que te rodearon en cada etapa no solo fueron testigos de tu vida: participaron activamente en moldear cómo la recuerdas y cómo la interpretas. Por eso explorar el papel de cada relación —incluidas las que terminaron o se transformaron— aporta una perspectiva que la memoria individual, por sí sola, no puede ofrecer.</p>',
    1: '<p>Más allá de la familia de origen, la psicología del desarrollo reconoce un <strong>"convoy social"</strong>: el conjunto de personas que te acompañan y cambian a lo largo de la vida — amistades, profesores, mentores, parejas — cada una aportando un tipo distinto de influencia y apoyo.</p>'+
      '<p>Un profesor puede haber ampliado lo que creías posible para ti; una amistad puede haberte mostrado otra forma de vivir; una relación sentimental puede haber puesto a prueba tus creencias sobre el amor o la confianza. Revisar cada tipo de vínculo por separado evita reducir tu historia relacional solo a la familia.</p>',
    2: '<p>No solo las relaciones de apoyo moldean quién eres: los conflictos significativos — una ruptura, un distanciamiento, una traición — también dejan huella, a menudo enseñando límites, necesidades o patrones que de otro modo habrían permanecido invisibles.</p>'+
      '<p>Registrar ambos tipos de relación con el mismo cuidado, sin idealizar a quienes te apoyaron ni demonizar a quienes entraron en conflicto contigo, da una imagen más completa y útil de cómo se construyó tu forma de vincularte.</p>',
    3: '<p>Las relaciones no son estáticas: una amistad cercana en la infancia puede volverse distante en la adultez, y una relación inicialmente difícil puede transformarse en una de las más valiosas con el tiempo.</p>'+
      '<p>Observar esta evolución —en lugar de fijar a cada persona en el papel que tuvo en un solo momento— te permite reconocer que tanto tú como las personas de tu historia han seguido cambiando, y que la relación actual no tiene por qué estar determinada por cómo empezó.</p>'
  },
  mv6: {
    0: '<p>La revisión de Victoria Wardell y Daniela J. Palombo (2024, Nature Reviews Psychology) estudia la estabilidad y la maleabilidad de los recuerdos autobiográficos emocionales. Su conclusión central: un recuerdo intenso no es necesariamente una reproducción exacta de lo que sucedió.</p>'+
      '<p>Los recuerdos emocionales pueden conservar elementos importantes y, al mismo tiempo, cambiar con el paso del tiempo — pueden perder detalles o incorporar información posterior. Por eso, al registrar una experiencia, conviene diferenciar lo que recuerdas personalmente, lo que sabes por documentos o fotografías, lo que otras personas te han contado y lo que interpretas actualmente.</p>'+
      '<p style="margin-top:10px;font-size:12px;color:var(--muted);">Referentes: Wardell y Palombo, Stability and Malleability of Emotional Autobiographical Memories (2024).</p>',
    1: '<p>La investigación sobre memoria emocional describe un <strong>sesgo de desvanecimiento afectivo</strong> (fading affect bias): la intensidad de las emociones desagradables tiende a disminuir más rápido con el tiempo que la de las emociones agradables, lo cual puede hacer que un recuerdo difícil se sienta hoy más manejable de lo que fue en su momento.</p>'+
      '<p>Por eso conviene distinguir explícitamente ambas preguntas: qué sentiste entonces, con la información y la madurez que tenías en ese momento, y qué sientes hoy, revisando esa experiencia con la perspectiva actual. Ambas respuestas son válidas, pero no son la misma.</p>',
    2: '<p>Las emociones primarias —alegría, tristeza, miedo, ira, sorpresa, asco— son reconocibles en prácticamente todas las culturas, mientras que las emociones complejas —culpa, nostalgia, orgullo, vergüenza, gratitud— combinan varias emociones primarias con una evaluación social o moral de la situación.</p>'+
      '<p>Identificar con precisión qué emoción sentiste, y no solo si fue "buena" o "mala", mejora tu capacidad de comprender la experiencia: no es lo mismo tristeza que vergüenza, aunque ambas puedan sentirse como malestar general si no te detienes a distinguirlas.</p>',
    3: '<p>Observar una emoción sin juzgarla significa notar que está presente —"siento tristeza al recordar esto"— sin añadir inmediatamente una valoración sobre si deberías sentirla o no. Juzgar la emoción suele intensificar el malestar en lugar de ayudarte a comprenderlo.</p>'+
      '<p>Al mismo tiempo, esta exploración tiene un límite razonable: si al revisar un recuerdo sientes una activación emocional muy intensa, difícil de regular, o si reaparecen síntomas de un trauma no resuelto, es momento de detener el ejercicio y, si es necesario, buscar acompañamiento profesional.</p>'
  },
  mv7: {
    0: '<p>Sócrates sostenía que "una vida sin examen no merece ser vivida": no basta con actuar según tus creencias, hay que poder explicarlas y ponerlas a prueba. Aplicado a tu historia, esto significa preguntarte no solo qué crees, sino de dónde viene esa creencia y si realmente la elegiste.</p>'+
      '<p>Gran parte de lo que crees sobre ti mismo, los demás y el mundo se formó antes de que pudieras cuestionarlo: lo absorbiste de tu familia, tu entorno cultural y tus primeras experiencias, de la misma forma casi automática con la que aprendiste un idioma.</p>',
    1: '<p>Las creencias no se distribuyen al azar: suelen organizarse en torno a unos pocos dominios centrales — el amor y la confianza, el dinero y la seguridad, el éxito y el mérito, tu propia capacidad y tu valor como persona — y una creencia en un dominio puede contaminar a otro sin que lo notes.</p>'+
      '<p>Por ejemplo, una creencia sobre no merecer amor puede manifestarse también en cómo te relacionas con el dinero o con tus logros profesionales. Mapear tus creencias por dominio ayuda a ver estas conexiones ocultas.</p>',
    2: '<p>El <strong>sesgo de confirmación</strong> es la tendencia, ampliamente documentada en psicología cognitiva, a buscar, interpretar y recordar con más facilidad la información que confirma lo que ya creemos, mientras ignoramos o restamos importancia a la que lo contradice.</p>'+
      '<p>Este sesgo no es un fallo ocasional: es el modo por defecto en que procesamos información sobre nosotros mismos. Por eso una creencia puede sentirse "comprobada por la experiencia" incluso cuando esa experiencia fue, en realidad, seleccionada de forma parcial.</p>',
    3: '<p>Examinar una creencia en serio exige un paso incómodo: buscar activamente las experiencias que la contradicen, no solo repasar las que la confirman. Es el mismo método que usaba Sócrates en sus diálogos — el <strong>elenchus</strong>, o refutación mediante preguntas — para poner a prueba una afirmación hasta encontrar sus límites.</p>'+
      '<p>Si no encuentras ninguna excepción por más que buscas, la creencia puede estar mejor fundamentada de lo que pensabas. Si encuentras varias, probablemente necesite una versión más matizada que la original.</p>'
  },
  mv8: {
    0: '<p>Para Aristóteles, el carácter no es un rasgo con el que naces, sino algo que se construye mediante la repetición: "somos lo que hacemos repetidamente; la excelencia, entonces, no es un acto sino un hábito." Nadie nace valiente, paciente o generoso — nos volvemos así haciendo repetidamente aquello que esas cualidades requieren.</p>'+
      '<p>Esta misma lógica aplica en sentido inverso: los patrones que no te sirven —evitar conflictos, postergar decisiones, dudar de tu capacidad— también se consolidaron mediante repetición, no porque sean parte fija de quién eres.</p>',
    1: '<p>Los patrones no se limitan al comportamiento visible: pueden repetirse en el tipo de pareja que eliges, en cómo reaccionas ante la autoridad, en qué decisiones postergas sistemáticamente o en qué emoción aparece primero ante una dificultad.</p>'+
      '<p>Revisar cada dominio por separado —familiar, social, relacional, en las decisiones, en las emociones— evita que un patrón evidente en un área (por ejemplo, evitar conflictos en el trabajo) oculte el mismo patrón operando, de forma menos visible, en otra (evitar conflictos también en la pareja).</p>',
    2: '<p>La ciencia moderna del hábito describe un circuito de tres partes — una señal, una rutina y una recompensa — que se repite hasta volverse automático. Con el tiempo, estos circuitos consumen cada vez menos esfuerzo consciente, lo cual explica por qué un patrón puede sentirse "parte de ti" aunque sea, en realidad, aprendido.</p>'+
      '<p>Esto es una buena noticia: si un hábito se construyó mediante repetición, también puede modificarse identificando la señal que lo activa y practicando deliberadamente una rutina distinta ante esa misma señal.</p>',
    3: '<p>Observar los patrones de tu historia no es buscar etiquetas fijas ("soy una persona que siempre abandona"), sino identificar qué comportamientos se repiten, en qué circunstancias, y qué excepciones existen.</p>'+
      '<p>Una sola excepción —un momento en que persististe, confiaste o actuaste distinto— es evidencia de que el patrón no te define por completo, y es precisamente ese tipo de excepción el que abre espacio para decidir, de forma consciente, qué patrón quieres fortalecer a partir de ahora.</p>'
  },
  mv9: {
    0: '<p>Epicteto enseñaba a distinguir entre lo que depende de nosotros —nuestros juicios, decisiones y respuestas presentes— y lo que no depende de nosotros —lo que otros hicieron, las circunstancias en las que naciste, lo que ya ocurrió—. Esta distinción no significa que debas responsabilizarte de las injusticias que sufriste, sino reconocer con claridad dónde tienes margen de acción hoy.</p>'+
      '<p style="margin-top:10px;font-size:12px;color:var(--muted);">Referentes: Epicteto, Manual.</p>',
    1: '<p>Marco Aurelio, en sus Meditaciones, practicaba observar los acontecimientos "desde arriba" —con la distancia que da el tiempo y la perspectiva de toda una vida— para reducir la intensidad con la que un episodio concreto parecía dominarlo todo.</p>'+
      '<p>Con los años, sueles acceder a información que no tenías en el momento de un acontecimiento: cómo terminó una situación, qué aprendiste después, qué capacidad desarrollaste a partir de ella. Revisar un recuerdo con esta distancia no cambia lo que pasó, pero sí puede cambiar qué significado le das.</p>',
    2: '<p>Aceptar un acontecimiento no es lo mismo que justificarlo: puedes reconocer plenamente que algo ocurrió e incluso que te dañó, sin por ello estar de acuerdo con que estuvo bien o que debía pasar. La aceptación estoica se refiere a dejar de luchar contra la realidad de lo ya ocurrido, no a aprobarlo moralmente.</p>'+
      '<p>De la misma manera, asumir responsabilidad sobre tu vida actual —tus decisiones, tus patrones, tu forma de responder— es distinto de sentirte culpable por lo que otros te hicieron. La responsabilidad mira hacia adelante; la culpa, mal dirigida, te mantiene atrapado en el pasado.</p>',
    3: '<p>La filosofía budista aporta la noción de <strong>impermanencia</strong>: la identidad no es algo completamente fijo e inmutable, sino un proceso en constante cambio. Haber fracasado no significa ser un fracasado; haber sufrido una pérdida no significa que tu vida esté definida por esa pérdida.</p>'+
      '<p>Reconocer la impermanencia no resta importancia a lo vivido — te permite sostener tu historia sin convertir cada acontecimiento difícil en una sentencia permanente sobre quién eres o quién puedes llegar a ser.</p>'+
      '<p style="margin-top:10px;font-size:12px;color:var(--muted);">Referentes: filosofía budista sobre la impermanencia.</p>'
  },
  mv10: {
    0: '<p>Robert Butler describió la <strong>revisión de vida (life review)</strong> como un proceso natural en el que recordamos y reorganizamos nuestra experiencia para darle coherencia e integridad, no como un ejercicio exclusivo de la vejez, sino como algo que puedes practicar conscientemente en cualquier etapa.</p>'+
      '<p>Erik Erikson situó esta tarea en la última etapa de su modelo del desarrollo: integridad del yo frente a desesperación. Lograrla no significa que todo en tu historia haya sido positivo, sino que puedes mirarla en conjunto y reconocerla como tuya, con sus logros y sus límites, en lugar de rechazarla o negarla.</p>',
    1: '<p>Algunos valores que guiaron tus primeras etapas de vida probablemente se han mantenido estables, mientras que otros han cambiado a medida que acumulaste experiencia, cambiaste de entorno o atravesaste acontecimientos que pusieron a prueba tus prioridades anteriores.</p>'+
      '<p>Distinguir cuáles son cuáles es valioso: los valores que se mantuvieron a pesar de las dificultades suelen señalar algo central en quién eres; los que cambiaron muestran en qué dirección ha evolucionado realmente tu forma de entender lo que importa.</p>',
    2: '<p>Viktor Frankl distingue tres vías para encontrar sentido: lo que creamos o aportamos al mundo, lo que experimentamos y recibimos de la vida, y la actitud que adoptamos ante circunstancias que no podemos cambiar. No es necesario encontrar una lección positiva en cada sufrimiento — el significado no debe imponerse a quien ha vivido una experiencia dolorosa.</p>'+
      '<p>Revisar tu historia desde estas tres vías —en lugar de solo desde los logros— suele revelar fuentes de sentido que habías pasado por alto, especialmente en lo que has experimentado y recibido, y en cómo respondiste ante lo que no pudiste controlar.</p>'+
      '<p style="margin-top:10px;font-size:12px;color:var(--muted);">Referentes: Viktor Frankl, Logoterapia.</p>',
    3: '<p>Michael White, desde la terapia narrativa, propone la <strong>reautoría</strong>: buscar acontecimientos que contradicen la historia dominante que te cuentas sobre ti mismo. Alguien que se define como alguien que siempre abandona puede descubrir momentos en los que perseveró, sostuvo compromisos o superó dificultades — y esos momentos también forman parte legítima de su historia.</p>'+
      '<p>Escribir tu "siguiente capítulo" no es inventar una historia nueva que ignore la anterior, sino ampliar la narrativa que ya tienes, incorporando estos resultados excepcionales que la versión dominante había dejado fuera.</p>'+
      '<p style="margin-top:10px;font-size:12px;color:var(--muted);">Referentes: Michael White, prácticas de externalización y reautoría narrativa.</p>'
  }
};
function mapaVidaProgramDescripcionHTML(){
  var html = '<div class="card">'+
    '<p style="font-family:var(--font-display);font-style:italic;font-size:14.5px;line-height:1.55;margin:0 0 16px;">"Tu pasado explica parte de quién eres, pero no determina todo lo que puedes llegar a ser. Comprender tu historia te permite dejar de vivirla inconscientemente y empezar a construir tu futuro con mayor libertad."</p>'+
    '<div class="row wrap" style="gap:10px;">'+
      stat(MAPA_VIDA_PROGRAM_LESSONS_FLAT.length+" lecciones","Formato")+stat("15 min","Tiempo por lección")+stat(MAPA_VIDA_PROGRAM_MODULES.length+" módulos","Estructura")+stat("Mi mapa de vida integrado","Resultado")+
    '</div>'+
  '</div>';
  html += '<div class="card"><h2>Introducción al programa</h2>'+
    '<p class="sub" style="margin:0 0 10px;">A lo largo de nuestra vida vivimos situaciones que transforman nuestra manera de pensar, sentir, actuar y relacionarnos con los demás. Algunas parecen insignificantes en su momento, mientras que otras dejan una huella profunda que cambia nuestra forma de entender el mundo.</p>'+
    '<p class="sub" style="margin:0 0 10px;">Este programa integra tres procesos que normalmente se trabajan por separado: reconstruir tu historia (recuperar y organizar los recuerdos que forman parte de tu vida), comprenderla (identificar cómo tus experiencias han influido en tu identidad, tus emociones, tus creencias y tus decisiones) y transformar tu relación con ella (reconocer lo aprendido, cuestionar las interpretaciones que ya no te sirven y decidir conscientemente cómo quieres vivir a partir de ahora).</p>'+
    '<p class="sub" style="margin:0;">No se trata de juzgar tu pasado, sino de comprenderlo, reconocer tu evolución y descubrir todo lo que has aprendido en el camino.</p>'+
  '</div>';
  html += '<div class="card"><h2>La filosofía que integra el programa</h2><div class="stack">'+
    MAPA_VIDA_PROGRAM_PHILOSOPHY.map(function(p){
      return '<div style="padding:8px 0;border-bottom:1px solid var(--border);"><strong style="font-size:13.5px;">'+esc(p.name)+':</strong> <span class="sub">'+esc(p.desc)+'</span></div>';
    }).join('')+
  '</div></div>';
  html += '<div class="card"><h2>La metodología de The Value</h2><div class="stack">'+
    MAPA_VIDA_PROGRAM_METHOD.map(function(m,i){
      return '<div class="row" style="gap:10px;align-items:flex-start;padding:6px 0;"><span class="status-chip trabajando" style="flex:none;">'+(i+1)+'</span><div><strong style="font-size:13px;">'+esc(m.title)+'</strong><div class="sub" style="margin:2px 0 0;">'+esc(m.desc)+'</div></div></div>';
    }).join('')+
  '</div></div>';
  html += '<div class="card"><h2>Qué vas a desarrollar</h2><p class="sub" style="margin:0 0 10px;">Al terminar el programa podrás decir:</p><ul style="margin:0;padding-left:18px;">'+
    ["Sé de dónde proceden muchas de mis experiencias.","Reconozco los acontecimientos que han marcado mi vida.","Comprendo mejor algunas de mis creencias.","Identifico comportamientos que quiero mantener y otros que quiero cambiar.","Reconozco mis capacidades y aprendizajes.","Puedo aceptar aspectos de mi historia sin definir mi identidad exclusivamente por ellos.","Tengo más claridad sobre cómo quiero continuar mi vida."]
      .map(function(t){ return '<li style="font-size:13.5px;line-height:1.7;">'+esc(t)+'</li>'; }).join('')+
  '</ul></div>';
  html += '<div class="card"><h2>Los '+MAPA_VIDA_PROGRAM_MODULES.length+' módulos del programa</h2><div class="stack">'+
    MAPA_VIDA_PROGRAM_MODULES.map(function(m,i){
      return '<div class="row" style="gap:10px;align-items:flex-start;padding:6px 0;"><span class="status-chip trabajando" style="flex:none;">'+(i+1)+'</span><div><strong style="font-size:13px;">'+esc(m.title)+'</strong><div class="sub" style="margin:2px 0 0;">'+esc(m.objetivo)+'</div></div></div>';
    }).join('')+
  '</div></div>';
  return html;
}

/* ---- Registro de los 3 programas genéricos + wrappers que mantienen los nombres de función
   que ya usa el router de ICP (renderPrincipios/renderValores/renderCreenciasICP) ---- */
var LESSON_PROGRAMS = {
  principios: {
    key:"principios", title:"Nivel de conciencia", headImage:null,
    modules: PRINCIPIOS_PROGRAM_MODULES, lessonsFlat: PRINCIPIOS_PROGRAM_LESSONS_FLAT,
    progressKey:"principiosLessonProgress", progressLoadedKey:"principiosLessonProgressLoaded",
    activeLessonKey:"principiosLeccionActiva", modulesOpenKey:"principiosModulosAbiertos", subtabKey:"principiosSubtab",
    collection:"principiosLessonProgress",
    descripcionHTML: principiosDescripcionContentHTML, recursosHTML: principiosRecursosContentHTML,
    recursosLoaded: principiosRecursosLoaded, wireRecursos: wirePrincipiosRecursos,
    redesigned:true, conceptoActivoKey:"principiosConceptoActivo"
  },
  valores: {
    key:"valores", title:"Valores", headImage:"dev/Assets/Valores.jpg",
    modules: VALORES_PROGRAM_MODULES, lessonsFlat: VALORES_PROGRAM_LESSONS_FLAT,
    progressKey:"valoresLessonProgress", progressLoadedKey:"valoresLessonProgressLoaded",
    activeLessonKey:"valoresLeccionActiva", modulesOpenKey:"valoresModulosAbiertos", subtabKey:"valoresSubtab",
    collection:"valoresLessonProgress",
    descripcionHTML: valoresDescripcionContentHTML,
    redesigned:true, conceptoActivoKey:"valoresConceptoActivo", conceptNotes: VALORES_CONCEPT_NOTES,
    recursosIsRedirect:true, recursosRedirectText:"Tu evaluación de valores vive en Tareas diarias → Valores, junto al resto de tu práctica diaria.",
    /* David (2026-11-22): mismo menú y diseño que ICP › Perdón. */
    tabs:[{id:"inicio",label:"Inicio"},{id:"actividades",label:"Meditaciones"},{id:"descripcion",label:"Descripción"},{id:"lecciones",label:"Lecciones"},{id:"evaluacion",label:"Evaluación"},{id:"biblioteca",label:"Biblioteca"}],
    inicioHTML:function(){ return icpValInicioHTML(); },
    actividadesHTML:function(){
      if(!VALORES_MEDITACIONES.some(function(g){ return g.id===state.creenciasActividadSel; })) state.creenciasActividadSel = VALORES_MEDITACIONES[0].id;
      return '<div class="icp-val-wrap">'+valoresActividadesHTML()+'</div>';
    },
    actividadesLoaded:function(){ return !!state.icpMeditationCountsLoaded; },
    wireActividades:function(){ wireCreenciasActividades(function(){ renderLessonProgram(LESSON_PROGRAMS.valores); }); },
    evaluacionHTML:function(){ return icpValEvaluacionHTML(); },
    bibliotecaHTML:function(){ return '<div class="icp-val-wrap val-page fz-page vd-page is-fichas">'+vdFichasHTML()+'</div>'; },
    wireBiblioteca:function(){ var r = document.querySelector('.icp-val-wrap.vd-page'); if(r) wireVdDefs(r); },
    diarioRedirect: {
      label:"Mis valores",
      tooltip:"A medida que vayas aprendiendo, vuelve a evaluar tus valores en Tareas diarias.",
      go:function(){
        state.activeTab="diario"; state.diarioSubtab="valores";
        state.diarioModuleViewBySubtab["diarioSubtab:valores"] = "actividad";
        state.valoresSubtab = "descripcion";
        renderAll();
      }
    }
  },
  creencias: {
    key:"creencias", title:"Creencias", headImage:"dev/Assets/Creencias.webp",
    modules: CREENCIAS_PROGRAM_MODULES, lessonsFlat: CREENCIAS_PROGRAM_LESSONS_FLAT,
    progressKey:"creenciasLessonProgress", progressLoadedKey:"creenciasLessonProgressLoaded",
    activeLessonKey:"creenciasLeccionActiva", modulesOpenKey:"creenciasModulosAbiertos", subtabKey:"creenciasSubtab",
    collection:"creenciasLessonProgress",
    descripcionHTML: creenciasDescripcionContentHTML, recursosHTML: creenciasRecursosContentHTML,
    recursosLoaded: creenciasRecursosLoaded, wireRecursos: wireCreenciasRecursos,
    actividadesHTML: function(){ return creenciasActividadesHTML(); }, wireActividades: function(){ wireCreenciasActividades(); },
    actividadesLoaded: function(){ return !!state.icpMeditationCountsLoaded; }, actividadesImg:"dev/Assets/CreenciasActividad.webp",
    redesigned:true, conceptoActivoKey:"creenciasConceptoActivo", conceptNotes: CREENCIAS_CONCEPT_NOTES,
    recursosIsRedirect:true, recursosRedirectText:"La transformación de tus creencias vive en Tareas diarias → Mis creencias, junto al resto de tu práctica diaria.",
    diarioRedirect: {
      label:"Mis creencias",
      tooltip:"A medida que vayas aprendiendo, ve llenando tus creencias en Tareas diarias.",
      go:function(){
        state.activeTab="diario"; state.diarioSubtab="creencias";
        state.diarioModuleViewBySubtab["diarioSubtab:creencias"] = "recursos";
        state.creenciasSubtab = "descripcion";
        renderAll();
      }
    }
  },
  gratitudIcp: {
    key:"gratitudIcp", title:"Gratitud", headImage:"dev/Assets/Gratitud.jpg",
    modules: GRATITUD_ICP_PROGRAM_MODULES, lessonsFlat: GRATITUD_ICP_PROGRAM_LESSONS_FLAT,
    progressKey:"gratitudIcpLessonProgress", progressLoadedKey:"gratitudIcpLessonProgressLoaded",
    activeLessonKey:"gratitudIcpLeccionActiva", modulesOpenKey:"gratitudIcpModulosAbiertos", subtabKey:"gratitudIcpSubtab",
    collection:"gratitudIcpLessonProgress",
    descripcionHTML: gratitudIcpDescripcionContentHTML, recursosHTML: gratitudIcpRecursosContentHTML,
    recursosLoaded: function(){ return true; }, wireRecursos: wireGratitudIcpRecursos,
    redesigned:true, conceptoActivoKey:"gratitudIcpConceptoActivo", conceptNotes: GRATITUD_CONCEPT_NOTES
  },
  abundanciaIcp: {
    key:"abundanciaIcp", title:"Abundancia", headImage:"dev/Assets/Abundancia.jpg",
    modules: ABUNDANCIA_ICP_PROGRAM_MODULES, lessonsFlat: ABUNDANCIA_ICP_PROGRAM_LESSONS_FLAT,
    progressKey:"abundanciaIcpLessonProgress", progressLoadedKey:"abundanciaIcpLessonProgressLoaded",
    activeLessonKey:"abundanciaIcpLeccionActiva", modulesOpenKey:"abundanciaIcpModulosAbiertos", subtabKey:"abundanciaIcpSubtab",
    collection:"abundanciaIcpLessonProgress",
    descripcionHTML: abundanciaIcpDescripcionContentHTML, recursosHTML: abundanciaIcpRecursosContentHTML,
    recursosLoaded: function(){ return true; }, wireRecursos: wireAbundanciaIcpRecursos,
    redesigned:true, conceptoActivoKey:"abundanciaIcpConceptoActivo", conceptNotes: ABUNDANCIA_CONCEPT_NOTES
  },
  emocionesIcp: {
    key:"emocionesIcp", title:"Emociones", headImage:"dev/Assets/Emociones.webp",
    modules: EMOCIONES_ICP_PROGRAM_MODULES, lessonsFlat: EMOCIONES_ICP_PROGRAM_LESSONS_FLAT,
    progressKey:"emocionesIcpLessonProgress", progressLoadedKey:"emocionesIcpLessonProgressLoaded",
    activeLessonKey:"emocionesIcpLeccionActiva", modulesOpenKey:"emocionesIcpModulosAbiertos", subtabKey:"emocionesIcpSubtab",
    collection:"emocionesIcpLessonProgress",
    descripcionHTML: emocionesIcpDescripcionContentHTML, recursosHTML: emocionesIcpRecursosContentHTML,
    recursosLoaded: function(){ return true; }, wireRecursos: wireEmocionesIcpRecursos,
    redesigned:true, conceptoActivoKey:"emocionesIcpConceptoActivo", conceptNotes: EMOCIONES_CONCEPT_NOTES,
    /* David (2026-11-22): mismo menú y diseño que ICP › Perdón; Actividades con las 4 meditaciones de Tareas diarias › Emociones. */
    tabs:[{id:"inicio",label:"Inicio"},{id:"actividades",label:"Meditaciones"},{id:"descripcion",label:"Descripción"},{id:"lecciones",label:"Lecciones"},{id:"evaluacion",label:"Evaluación"},{id:"biblioteca",label:"Biblioteca"}],
    inicioHTML:function(){ return icpEmoInicioHTML(); },
    actividadesHTML:function(){
      if(!EMOCIONES_MEDITACIONES.some(function(g){ return g.id===state.creenciasActividadSel; })) state.creenciasActividadSel = EMOCIONES_MEDITACIONES[0].id;
      return '<div class="icp-val-wrap">'+medActividadesHTML(EMOCIONES_MEDITACIONES, EMOCIONES_MEDITACION_VIDEO)+'</div>';
    },
    actividadesLoaded:function(){ return !!state.icpMeditationCountsLoaded; },
    wireActividades:function(){ wireCreenciasActividades(function(){ renderLessonProgram(LESSON_PROGRAMS.emocionesIcp); }); },
    evaluacionHTML:function(){ return '<div class="icp-val-wrap"><section class="card"><h3>Tu práctica de emociones</h3><p class="sub">Lo que aprendes en las lecciones se practica en Tareas diarias › Emociones: el test, tu registro de recuerdos y tus tareas diarias. Elige por dónde seguir.</p></section>'+emocionesIcpRecursosContentHTML()+'</div>'; },
    wireEvaluacion: wireEmocionesIcpRecursos
  },
  visualizacionIcp: {
    key:"visualizacionIcp", title:"Visualización", headImage:null,
    modules: VISUALIZACION_ICP_PROGRAM_MODULES, lessonsFlat: VISUALIZACION_ICP_PROGRAM_LESSONS_FLAT,
    progressKey:"visualizacionIcpLessonProgress", progressLoadedKey:"visualizacionIcpLessonProgressLoaded",
    activeLessonKey:"visualizacionIcpLeccionActiva", modulesOpenKey:"visualizacionIcpModulosAbiertos", subtabKey:"visualizacionIcpSubtab",
    collection:"visualizacionIcpLessonProgress",
    descripcionHTML: visualizacionIcpDescripcionContentHTML, recursosHTML: visualizacionIcpRecursosContentHTML,
    recursosLoaded: function(){ return true; }, wireRecursos: wireVisualizacionIcpRecursos,
    redesigned:true, conceptoActivoKey:"visualizacionIcpConceptoActivo", conceptNotes: VISUALIZACION_CONCEPT_NOTES
  },
  perdonIcp: {
    key:"perdonIcp", title:"Perdón", headImage:"dev/Assets/PerdonIcp.webp",
    modules: PERDON_ICP_PROGRAM_MODULES, lessonsFlat: PERDON_ICP_PROGRAM_LESSONS_FLAT,
    progressKey:"perdonIcpLessonProgress", progressLoadedKey:"perdonIcpLessonProgressLoaded",
    activeLessonKey:"perdonIcpLeccionActiva", modulesOpenKey:"perdonIcpModulosAbiertos", subtabKey:"perdonIcpSubtab",
    collection:"perdonIcpLessonProgress",
    descripcionHTML: perdonIcpDescripcionContentHTML, recursosHTML: perdonIcpRecursosContentHTML,
    recursosLoaded: function(){ return true; }, wireRecursos: wirePerdonIcpRecursos,
    redesigned:true, conceptoActivoKey:"perdonIcpConceptoActivo", conceptNotes: PERDON_CONCEPT_NOTES,
    recursosIsRedirect:true, recursosRedirectText:"El registro de tu proceso de perdón vive en Tareas diarias → Mi perdón, junto al resto de tu práctica diaria.",
    diarioRedirect: {
      label:"Mi perdón",
      tooltip:"A medida que vayas avanzando, ve registrando tu proceso de perdón en Tareas diarias.",
      go:function(){
        state.activeTab="diario"; state.diarioSubtab="perdon";
        state.diarioModuleViewBySubtab["diarioSubtab:perdon"] = "registro";
        state.perdonIcpSubtab = "descripcion";
        renderAll();
      }
    }
  },
  mapaVida: {
    key:"mapaVida", title:"Mapa de tu vida", headImage:"dev/Assets/MapaVida.webp",
    modules: MAPA_VIDA_PROGRAM_MODULES, lessonsFlat: MAPA_VIDA_PROGRAM_LESSONS_FLAT,
    progressKey:"mapaVidaLessonProgress", progressLoadedKey:"mapaVidaLessonProgressLoaded",
    activeLessonKey:"mapaVidaLeccionActiva", modulesOpenKey:"mapaVidaModulosAbiertos", subtabKey:"mapaVidaIcpSubtab",
    collection:"mapaVidaLessonProgress",
    descripcionHTML: mapaVidaProgramDescripcionHTML,
    recursosLoaded: function(){ return true; }, wireRecursos: function(){},
    redesigned:true, conceptoActivoKey:"mapaVidaConceptoActivo", conceptNotes: MAPA_VIDA_CONCEPT_NOTES,
    recursosIsRedirect:true, recursosRedirectText:"La práctica de tu mapa de vida (Registrar, Línea de vida, Aprendizajes, Recuerdos, Consolidado) vive en Tareas diarias → Mapa de tu vida, junto al resto de tu práctica diaria.",
    diarioRedirect: {
      label:"Mi mapa de vida",
      tooltip:"A medida que vayas avanzando, ve registrando tus experiencias en Tareas diarias.",
      go:function(){
        state.activeTab="diario"; state.diarioSubtab="mapaVida";
        state.mapaVidaSubtab = "registrar";
        state.mapaVidaIcpSubtab = "descripcion";
        renderAll();
      }
    }
  }
};
/* Programas v2: Nivel de conciencia, Creencias, Gratitud, Abundancia, Visualización (Manifestación
   consciente) y Emociones (Inteligencia emocional) se generan desde los documentos de noviembre 2026. */
tvProgAttach(LESSON_PROGRAMS.principios, "conciencia");
tvProgAttach(LESSON_PROGRAMS.creencias, "creencias");
tvProgAttach(LESSON_PROGRAMS.gratitudIcp, "gratitud");
tvProgAttach(LESSON_PROGRAMS.abundanciaIcp, "abundancia");
tvProgAttach(LESSON_PROGRAMS.visualizacionIcp, "manifestacion");
tvProgAttach(LESSON_PROGRAMS.emocionesIcp, "emociones");
/* ICP › Mentalidad (David, 2026-11-22): Propósito, Nivel de conciencia, Gratitud, Abundancia y Visualización
   con el mismo menú y diseño que ICP › Perdón y Emociones: iconos (Inicio, Actividades, Descripción),
   Lecciones, Evaluación y Biblioteca. Actividades lleva 4 meditaciones de referencia («Prueba 1…4")
   hasta que lleguen las definitivas. */
var ICP_MENT_TABS = [{id:"inicio",label:"Inicio"},{id:"actividades",label:"Meditaciones"},{id:"descripcion",label:"Descripción"},{id:"lecciones",label:"Lecciones"},{id:"evaluacion",label:"Evaluación"},{id:"biblioteca",label:"Biblioteca"}];
var ICP_PRUEBA_MEDS = {};
function icpPruebaMeds(prefix){
  if(ICP_PRUEBA_MEDS[prefix]) return ICP_PRUEBA_MEDS[prefix];
  return (ICP_PRUEBA_MEDS[prefix] = [1,2,3,4].map(function(i){
    return {id:prefix+"_p"+i, num:i, title:"Prueba "+i, phase:"Prueba", minutes:10,
      subtitle:"Meditación de referencia", para:"ver cómo quedará esta sección mientras preparamos la meditación definitiva.",
      prepara:"un lugar tranquilo y unos minutos sin interrupciones.",
      escribe:["Qué notaste durante la práctica.","Qué te llevas para hoy."], cierre:"",
      guion:[{t:"Llegar",s:60,txt:"Siéntate cómodo, con los pies en el suelo, y respira despacio tres veces."},
        {t:"Práctica",s:480,txt:"Texto de prueba. Aquí irá el guion de la meditación definitiva."},
        {t:"Volver",s:60,txt:"Respira hondo dos veces, mueve las manos y abre los ojos."}]};
  }));
}
/* Inicio con tarjetas limpias (igual que ICP › Perdón). o: {lessons, done(l), partes(l), lessonGo(l), subAttr, M, img, bgs, evalCard, desc} */
function icpMentInicioHTML(o){
  var L = o.lessons, total = L.length, hechas = L.filter(o.done).length;
  var la = L.find(function(l){ return !o.done(l); }) || null, idx = la ? L.indexOf(la)+1 : total;
  var M = o.M, cnt = M.reduce(function(a,g){ return a+((state.icpMeditationCounts[g.id]||{}).count||0); }, 0);
  var nx = M.find(function(g){ return !((state.icpMeditationCounts[g.id]||{}).count); }) || M[0];
  var I = o.img, bgs = o.bgs || ["#D3C5F1","#C4B0EE","#B79CEA","#8E6AD6","#6A47B8"], sub = function(id){ return o.subAttr+'="'+id+'"'; };
  var ec = o.evalCard;
  var cards = [
    {go:la ? o.lessonGo(la) : sub("lecciones"), title:"Lecciones", cover:la ? ("Lección "+idx) : "Completado", img:I, pos:"55% 40%", bg:bgs[0],
      meta:hechas+" de "+total+" lecciones completadas", pct:total ? Math.round(hechas*100/total) : 0, k:la ? ("Lección "+idx) : "Programa completado", t:la ? la.title : "Repasa cuando quieras",
      s:la ? ("Esta lección: "+o.partes(la)+" de "+la.tareas.length+" partes") : (total+" lecciones"), foot:la ? ("Tu programa actualmente está en la Lección "+idx) : ("Has terminado las "+total+" lecciones")},
    {go:sub("actividades"), title:"Meditaciones", cover:M.length+" meditaciones", img:I, pos:"50% 45%", bg:bgs[1],
      meta:"Meditaciones guiadas", pct:null, k:"Meditación", t:nx.title, s:nx.minutes+" min",
      foot:cnt ? ("Has hecho "+cnt+(cnt===1?" sesión":" sesiones")) : "Aún no has hecho ninguna sesión"},
    {go:sub("descripcion"), title:"Descripción", cover:"Cómo funciona", img:I, pos:"25% 55%", bg:bgs[2],
      meta:"Qué es el programa", pct:null, k:"Empieza aquí", t:"Qué es y cómo usarlo", s:"5 min de lectura", foot:o.desc || (total+" lecciones · "+M.length+" meditaciones")},
    {go:sub("evaluacion"), title:"Evaluación", cover:ec.cover, img:I, pos:"75% 60%", bg:bgs[3],
      meta:ec.meta, pct:null, k:ec.k, t:ec.t, s:ec.s, foot:ec.foot},
    {go:sub("biblioteca"), title:"Biblioteca", cover:"Biblioteca", img:I, pos:"85% 35%", bg:bgs[4],
      meta:"Material de consulta", pct:null, k:"Consulta", t:o.bibT || "Fundamentos del programa", s:o.bibS || "Material de apoyo", foot:"Vuelve a ella cuando la necesites"}
  ];
  return '<div class="icp-val-wrap"><div class="icp-dcc-grid">'+dccNavCardsHTML(cards, function(c){ return c.go; })+'</div>'+
    '<section class="card icp-val-kpis"><div class="val-kpis fz-kpis"><div><b>'+hechas+'/'+total+'</b><span>lecciones</span></div><div><b>'+cnt+'</b><span>meditaciones</span></div><div><b>'+M.length+'</b><span>meditaciones guiadas</span></div></div></section></div>';
}
function icpMentActividadesHTML(M){
  if(!M.some(function(g){ return g.id===state.creenciasActividadSel; })) state.creenciasActividadSel = M[0].id;
  return '<div class="icp-val-wrap">'+medActividadesHTML(M, {})+'</div>';
}
/* o: {prefix, img, practica:{h,p}, evalCard, recHTML, recWire, evalLoaded, noWrapIntro} */
function icpMentSetup(cfg, o){
  var M = icpPruebaMeds(o.prefix);
  if(o.headImage && !cfg.headImage) cfg.headImage = o.headImage;
  cfg.tabs = ICP_MENT_TABS;
  cfg.inicioHTML = function(){
    var nb = cfg.programa && cfg.programa.biblioteca ? cfg.programa.biblioteca.length : 0;
    return icpMentInicioHTML({lessons:cfg.lessonsFlat,
      done:function(l){ var d = lpTasksDoneFor(cfg, l.id, l.tareas.length); return l.tareas.length>0 && d.every(Boolean); },
      partes:function(l){ return lpTasksDoneFor(cfg, l.id, l.tareas.length).filter(Boolean).length; },
      lessonGo:function(l){ return 'data-lp-lesson="'+l.id+'"'; }, subAttr:"data-lp-sub", M:M, img:o.img, evalCard:o.evalCard,
      bibS: nb ? (nb+" secciones") : "Material de apoyo"});
  };
  cfg.actividadesHTML = function(){ return icpMentActividadesHTML(M); };
  cfg.actividadesLoaded = function(){ return !!state.icpMeditationCountsLoaded; };
  cfg.wireActividades = function(){ wireCreenciasActividades(function(){ renderLessonProgram(cfg); }); };
  cfg.evaluacionHTML = function(){
    return '<div class="icp-val-wrap">'+(o.practica ? '<section class="card"><h3>'+esc(o.practica.h)+'</h3><p class="sub">'+esc(o.practica.p)+'</p></section>' : '')+o.recHTML()+'</div>';
  };
  cfg.wireEvaluacion = o.recWire;
  if(o.evalLoaded) cfg.evaluacionLoaded = o.evalLoaded;
}
icpMentSetup(LESSON_PROGRAMS.principios, {prefix:"nc", img:"dev/Assets/NivelConciencia.webp", headImage:"dev/Assets/NivelConciencia.webp",
  practica:{h:"Tu nivel de conciencia", p:"Puntúa del 1 al 10 cómo vives hoy cada principio. Repite la evaluación cuando quieras para ver cómo cambias."},
  evalCard:{cover:"Tu evaluación", meta:"Los principios del 1 al 10", k:"Evalúate", t:"Tu nivel de conciencia", s:"Unos 10 minutos", foot:"Repítela cuando quieras"},
  recHTML:principiosRecursosContentHTML, recWire:wirePrincipiosRecursos, evalLoaded:principiosRecursosLoaded});
icpMentSetup(LESSON_PROGRAMS.gratitudIcp, {prefix:"grt", img:"dev/Assets/Gratitud.jpg",
  practica:{h:"Tu práctica de gratitud", p:"Lo que aprendes en las lecciones se practica en Tareas diarias. Elige por dónde seguir."},
  evalCard:{cover:"Tu práctica", meta:"En Tareas diarias", k:"Practica", t:"Lleva la gratitud a tu día", s:"Lo aprendido, en tu día a día", foot:"Se guarda en Tareas diarias"},
  recHTML:gratitudIcpRecursosContentHTML, recWire:wireGratitudIcpRecursos});
icpMentSetup(LESSON_PROGRAMS.abundanciaIcp, {prefix:"abn", img:"dev/Assets/Abundancia.jpg",
  practica:{h:"Tu práctica de abundancia", p:"Lo que aprendes en las lecciones se practica en Tareas diarias. Elige por dónde seguir."},
  evalCard:{cover:"Tu práctica", meta:"En Tareas diarias", k:"Practica", t:"Lleva la abundancia a tu día", s:"Lo aprendido, en tu día a día", foot:"Se guarda en Tareas diarias"},
  recHTML:abundanciaIcpRecursosContentHTML, recWire:wireAbundanciaIcpRecursos});
icpMentSetup(LESSON_PROGRAMS.visualizacionIcp, {prefix:"vzi", img:"dev/Assets/Visualizacion.jpg", headImage:"dev/Assets/Visualizacion.jpg",
  practica:{h:"Tu práctica de visualización", p:"Lo que aprendes en las lecciones se practica en Tareas diarias. Elige por dónde seguir."},
  evalCard:{cover:"Tu práctica", meta:"En Tareas diarias", k:"Practica", t:"Visualiza cada día", s:"Lo aprendido, en tu día a día", foot:"Se guarda en Tareas diarias"},
  recHTML:visualizacionIcpRecursosContentHTML, recWire:wireVisualizacionIcpRecursos});
function renderPrincipios(){ renderLessonProgram(LESSON_PROGRAMS.principios); }
function renderValores(){ IVL.page(); } /* ICP › Valores usa el programa «Vivir mis valores» v1.0 (IVL) */
/* ICP › Valores › Inicio: tarjetas limpias, igual que ICP › Perdón y Creencias (icpProgInicioHTML). */
/* ICP › Emociones › Inicio: tarjetas limpias, igual que ICP › Perdón y Valores. */
function icpEmoInicioHTML(){
  var cfg = LESSON_PROGRAMS.emocionesIcp, L = cfg.lessonsFlat, total = L.length;
  function done(l){ var d = lpTasksDoneFor(cfg, l.id, l.tareas.length); return l.tareas.length>0 && d.every(Boolean); }
  var hechas = L.filter(done).length, la = L.find(function(l){ return !done(l); }) || null, idx = la ? L.indexOf(la)+1 : total;
  var partes = la ? lpTasksDoneFor(cfg, la.id, la.tareas.length).filter(Boolean).length : 0;
  var M = EMOCIONES_MEDITACIONES, cnt = M.reduce(function(a,g){ return a+((state.icpMeditationCounts[g.id]||{}).count||0); }, 0);
  var nx = M.find(function(g){ return !((state.icpMeditationCounts[g.id]||{}).count); }) || M[0];
  var nb = cfg.programa && cfg.programa.biblioteca ? cfg.programa.biblioteca.length : 0;
  var I = "dev/Assets/Emociones.webp", bgs = ["#D3C5F1","#C4B0EE","#B79CEA","#8E6AD6","#6A47B8"];
  var cards = [
    {go:la ? 'data-lp-lesson="'+la.id+'"' : 'data-lp-sub="lecciones"', title:"Lecciones", cover:la ? ("Lección "+idx) : "Completado", img:I, pos:"55% 40%", bg:bgs[0],
      meta:hechas+" de "+total+" lecciones completadas", pct:Math.round(hechas*100/total), k:la ? ("Lección "+idx) : "Programa completado", t:la ? la.title : "Repasa cuando quieras",
      s:la ? ("Esta lección: "+partes+" de "+la.tareas.length+" partes") : (total+" lecciones"), foot:la ? ("Tu programa actualmente está en la Lección "+idx) : ("Has terminado las "+total+" lecciones")},
    {go:'data-lp-sub="actividades"', title:"Meditaciones", cover:M.length+" meditaciones", img:I, pos:"50% 45%", bg:bgs[1],
      meta:"Meditaciones guiadas", pct:null, k:"Meditación", t:nx.title, s:nx.minutes+" min",
      foot:cnt ? ("Has hecho "+cnt+(cnt===1?" sesión":" sesiones")) : "Aún no has hecho ninguna sesión"},
    {go:'data-lp-sub="descripcion"', title:"Descripción", cover:"Cómo funciona", img:I, pos:"25% 55%", bg:bgs[2],
      meta:"Qué es el programa", pct:null, k:"Empieza aquí", t:"Qué es y cómo usarlo", s:"5 min de lectura", foot:total+" lecciones · "+EMOCIONES_MEDITACIONES.length+" meditaciones"},
    {go:'data-lp-sub="evaluacion"', title:"Evaluación", cover:"Tu práctica", img:I, pos:"75% 60%", bg:bgs[3],
      meta:"En Tareas diarias", pct:null, k:"Practica", t:"Test, registro y tareas diarias", s:"Lo aprendido, en tu día a día", foot:"Se guarda en Tareas diarias › Emociones"},
    {go:'data-lp-sub="biblioteca"', title:"Biblioteca", cover:"Biblioteca", img:I, pos:"85% 35%", bg:bgs[4],
      meta:"Material de consulta", pct:null, k:"Consulta", t:"Fundamentos del programa", s:nb ? (nb+" secciones") : "Material de apoyo", foot:"Vuelve a ella cuando la necesites"}
  ];
  return '<div class="icp-val-wrap"><div class="icp-dcc-grid">'+dccNavCardsHTML(cards, function(c){ return c.go; })+'</div>'+
    '<section class="card icp-val-kpis"><div class="val-kpis fz-kpis"><div><b>'+hechas+'/'+total+'</b><span>lecciones</span></div><div><b>'+cnt+'</b><span>meditaciones</span></div><div><b>'+M.length+'</b><span>meditaciones guiadas</span></div></div></section></div>';
}
function icpValInicioHTML(){
  var cfg = LESSON_PROGRAMS.valores, L = cfg.lessonsFlat, total = L.length;
  function done(l){ var d = lpTasksDoneFor(cfg, l.id, l.tareas.length); return l.tareas.length>0 && d.every(Boolean); }
  var hechas = L.filter(done).length, la = L.find(function(l){ return !done(l); }) || null, idx = la ? L.indexOf(la)+1 : total;
  var partes = la ? lpTasksDoneFor(cfg, la.id, la.tareas.length).filter(Boolean).length : 0;
  var M = VALORES_MEDITACIONES, cnt = M.reduce(function(a,g){ return a+((state.icpMeditationCounts[g.id]||{}).count||0); }, 0);
  var nx = M.find(function(g){ return !((state.icpMeditationCounts[g.id]||{}).count); }) || M[0];
  var ph = typeof valPhase==="function" ? valPhase() : 1;
  var I1 = "dev/Assets/Valores.jpg", I2 = "dev/Assets/Valores.jpg", bgs = ["#F2C7B8","#E9A895","#DB7891","#C95F7B","#B34F6B"];
  var cards = [
    {id:"lecciones", go:la ? 'data-lp-lesson="'+la.id+'"' : 'data-lp-sub="lecciones"', title:"Lecciones", cover:la ? ("Lección "+idx) : "Completado", img:I1, pos:"55% 40%", bg:bgs[0],
      meta:hechas+" de "+total+" lecciones completadas", pct:Math.round(hechas*100/total), k:la ? ("Lección "+idx) : "Programa completado", t:la ? la.title : "Repasa cuando quieras",
      s:la ? ("Esta lección: "+partes+" de "+la.tareas.length+" tareas") : (total+" lecciones"), foot:la ? ("Tu programa actualmente está en la Lección "+idx) : ("Has terminado las "+total+" lecciones")},
    {id:"actividades", go:'data-lp-sub="actividades"', title:"Meditaciones", cover:M.length+" meditaciones", img:I2, pos:"50% 45%", bg:bgs[1],
      meta:"Meditaciones guiadas", pct:null, k:"Meditación", t:nx.title, s:nx.minutes+" min",
      foot:cnt ? ("Has hecho "+cnt+(cnt===1?" sesión":" sesiones")) : "Aún no has hecho ninguna sesión"},
    {id:"descripcion", go:'data-lp-sub="descripcion"', title:"Descripción", cover:"Cómo funciona", img:I1, pos:"25% 55%", bg:bgs[2],
      meta:"Qué es el programa", pct:null, k:"Empieza aquí", t:"Qué es y cómo usarlo", s:"5 min de lectura", foot:total+" lecciones en "+VALORES_PROGRAM_MODULES.length+" temas"},
    {id:"evaluacion", go:'data-lp-sub="evaluacion"', title:"Evaluación", cover:"Tu evolución", img:I2, pos:"75% 60%", bg:bgs[3],
      meta:ph>=4 ? "Evaluación completa" : ("Parte "+ph+" de 4"), pct:Math.round((ph-1)*100/3), k:"Tus valores", t:ph>=4 ? "Revisa tu evaluación" : "Evalúa tus valores", s:"Unos 40 min la primera vez", foot:"Qué te importa y cuánto lo vives"},
    {id:"biblioteca", go:'data-lp-sub="biblioteca"', title:"Biblioteca", cover:"40 valores", img:I1, pos:"85% 35%", bg:bgs[4],
      meta:"Material de consulta", pct:null, k:"Consulta", t:"Qué significa cada valor", s:"40 definiciones en 10 ámbitos", foot:"Vuelve a ella cuando la necesites"}
  ];
  return '<div class="icp-val-wrap"><div class="icp-dcc-grid">'+dccNavCardsHTML(cards, function(c){ return c.go; })+'</div>'+
    '<section class="card icp-val-kpis"><div class="val-kpis fz-kpis"><div><b>'+hechas+'/'+total+'</b><span>lecciones</span></div><div><b>'+(ph>=4?'4/4':(ph-1)+'/4')+'</b><span>evaluación</span></div><div><b>'+cnt+'</b><span>meditaciones</span></div></div></section></div>';
}
function icpValEvaluacionHTML(){
  var ph = typeof valPhase==="function" ? valPhase() : 1;
  var pasos = ["Puntúa cuánto te importa cada uno de los 40 valores.","Elige los valores en los que quieres centrarte.","Evalúa cómo vives cada uno con ejemplos reales del último mes.","Mira tu mapa, tu plan y tu seguimiento."];
  return '<div class="icp-val-wrap"><section class="card val-hero"><h2 class="val-hero-t">Tu evaluación de valores</h2>'+
    '<p>Descubre qué valores son los más importantes para ti y cuánto los vives de verdad. Tu evaluación se guarda en Tareas diarias › Valores › Registro, junto a tu práctica diaria, para que lo que aprendes aquí se convierta en acciones.</p>'+
    '<div class="val-hero-stats"><div><b>40</b><span>valores</span></div><div><b>'+(ph>=4?'4/4':(ph-1)+'/4')+'</b><span>partes hechas</span></div><div><b>40 min</b><span>la primera vez</span></div></div>'+
    '<button type="button" class="btn primary" data-icpval-registro>'+iconSVG('play',14)+'<span>'+(ph>=4 ? 'Ver mi evaluación' : ph>1 ? 'Seguir mi evaluación' : 'Empezar mi evaluación')+'</span></button></section>'+
    '<section class="card"><h3>Cómo funciona</h3><ol class="fz-steps">'+pasos.map(function(t, i){ return '<li class="fz-step"><span class="val-step-n">'+(i+1)+'</span><div><p class="sub" style="margin:2px 0 0;">'+(i+1<ph||ph>=4 ? '<b>Hecho.</b> ' : '')+esc(t)+'</p></div></li>'; }).join('')+'</ol></section></div>';
}
function renderCreenciasICP(){ ICR.page(); } /* ICP › Creencias usa el programa v2.1 (ICR) */
function renderGratitudIcp(){ IGR.page(); }
function renderAbundanciaIcp(){ IAB.page(); }
function renderEmocionesIcp(){ IEM.page(); }
function renderVisualizacionIcp(){ IVZ.page(); }
function renderPerdonIcp(){ IPD.page(); } /* ICP › Perdón usa el programa integral v1.0 (IPD) */
function renderMapaVidaLeccionesIcp(){ renderLessonProgram(LESSON_PROGRAMS.mapaVida); }

/* ================= RENDER: ABUNDANCIA (afirmaciones) ================= */
// Al marcar la casilla "leída/realizada" en una pantalla de Lectura diaria, antes se
// volvía a renderizar toda la tarjeta y los controles deslizantes (1-10) se regeneraban
// desde el último valor GUARDADO, descartando cualquier ajuste que la persona acabara
// de hacer con el deslizante pero todavía no hubiera enviado con el botón "Enviar"
// (parecía que el nivel se "reiniciaba" a 5). Esta función conserva esos valores aún no
// guardados a través del nuevo renderizado.
function preserveUnsentRatingsAcross(ratePrefix, rerenderFn){
  var pending = {};
  $all('[data-'+ratePrefix+'-rate]').forEach(function(r){ pending[r.getAttribute('data-'+ratePrefix+'-rate')] = r.value; });
  rerenderFn();
  $all('[data-'+ratePrefix+'-rate]').forEach(function(r){
    var id = r.getAttribute('data-'+ratePrefix+'-rate');
    if(pending.hasOwnProperty(id)){
      r.value = pending[id];
      var out = $('[data-'+ratePrefix+'-rate-out="'+id+'"]'); if(out) out.textContent = pending[id];
    }
  });
}
function wireAffirmationRateDisplay(){
  $all('[data-aff-rate]').forEach(function(inp){
    inp.addEventListener('input', function(){
      var id=inp.getAttribute('data-aff-rate'); var out=$('[data-aff-rate-out="'+id+'"]'); if(out) out.textContent=inp.value;
    });
  });
}
function wireAffirmationRateAutosave(){
  $all('[data-aff-rate]').forEach(function(inp){
    inp.addEventListener('change', function(){
      var id=inp.getAttribute('data-aff-rate'); var val=parseInt(inp.value,10);
      var obj = Object.assign({}, state.affirmationRatings);
      var cur = Object.assign({value:5,log:[]}, obj[id]);
      var log = (cur.log||[]).slice();
      var today = todayISO();
      var last = log[log.length-1];
      if(last && last.date===today){ log[log.length-1] = {date:today,value:val}; } else { log.push({date:today,value:val}); }
      cur.log = log; cur.value = val;
      obj[id] = cur;
      state.affirmationRatings = obj;
      var patch = {}; patch[id] = cur;
      if(state.db) uDoc("config/affirmationRatings").update(patch).catch(function(e){ uDoc("config/affirmationRatings").set(obj); });
      renderAbundancia();
    });
  });
}
var ABUNDANCIA_MEDITACION_VIDEO = "dQw4w9WgXcQ";
function abundanciaMeditacionHTML(){
  return '<div class="card">'+
    (ABUNDANCIA_MEDITACION_VIDEO ?
      '<div style="position:relative;width:100%;padding-top:56.25%;border-radius:var(--radius-md);overflow:hidden;background:#000;">'+
        '<iframe src="https://www.youtube.com/embed/'+esc(ABUNDANCIA_MEDITACION_VIDEO)+'" title="Meditacion de abundancia (referencia)" frameborder="0" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" allowfullscreen style="position:absolute;inset:0;width:100%;height:100%;border:none;"></iframe>'+
      '</div>'+
      '<p class="sub" style="text-align:center;margin:10px 0 0;">Video de referencia, se reemplazara por el video real de la meditacion de abundancia.</p>'
      : '<div class="state-icon" style="margin:0 auto 10px;">'+iconSVG('play',22)+'</div>'+
        '<p class="sub" style="text-align:center;margin:0;">Video de la meditacion de abundancia, proximamente.</p>'
    )+
    '<h2 style="margin-top:14px;">Meditación de abundancia</h2>'+
    '<p class="sub">Antes de leer tus afirmaciones de hoy, tómate un momento para esta práctica guiada: respira profundo, cierra los ojos y repite cada frase diez veces con la forma más alta que puedas en tu cerebro, sintiendo la abundancia como algo que ya eres y ya tienes, no como algo que falta.</p>'+
  '</div>';
}
function abundanciaActividadHTML(){
  var d = state.selectedDate;
  var day = getDay(d);
  var cats = affirmationCategoryAverages();
  var catLabels = AFFIRMATION_CATEGORIES.map(function(c){return c.label;});

  var html = '<div class="card"><h2>Tu rueda de abundancia</h2><p class="sub">Promedio por categoría · global '+affirmationOverallAvg()+'/10</p>'+
    radarSVG(cats, catLabels) +
  '</div>';

  html += '<div class="card" style="padding:8px 0;">' + AFFIRMATION_CATEGORIES.map(function(c){
    var open = !!state.abundanciaCatsOpen[c.id];
    var items = state.affirmationsList.filter(function(a){return a.cat===c.id;});
    return '<div class="lesson-module">'+
      '<button type="button" class="lesson-module-head" data-abundancia-cat-toggle="'+c.id+'">'+
        iconSVG(open?'chevronDown':'chevronRight',15)+
        '<span class="lesson-module-head-text">'+
          '<span class="lesson-module-title">'+esc(c.label)+'</span>'+
          '<span class="lesson-module-count">'+items.length+' pregunta'+(items.length===1?'':'s')+'</span>'+
        '</span>'+
      '</button>'+
      (open ? '<div style="padding:0 16px 16px;">'+
        '<div class="stack">'+items.map(function(a,i){
          var level = affirmationRating(a.id);
          var hist = affirmationHistory(a.id).map(function(e){return e.value;});
          return '<div class="list-item" style="flex-direction:column;align-items:stretch;gap:6px;">'+
            '<div class="check-row" style="border-bottom:none;padding-bottom:0;gap:8px;align-items:flex-start;">'+
              '<input class="checkbox" type="checkbox" data-aff-read="'+a.id+'" style="margin-top:10px;" '+(day.affirmationsRead[a.id]?'checked':'')+'>'+
              '<textarea data-aff-text-edit="'+a.id+'" style="flex:1;min-height:38px;" placeholder="Escribe la afirmación...">'+esc(a.text)+'</textarea>'+
            '</div>'+
            '<div class="row between" style="gap:10px;align-items:center;">'+
              '<span style="font-size:12px;color:var(--muted);">¿Cómo lo sientes en tu alma / en qué proceso de mejora vas?</span>'+
            '</div>'+
            '<div class="row between" style="gap:10px;align-items:center;">'+
              '<input type="range" min="1" max="10" value="'+level+'" data-aff-rate="'+a.id+'" style="flex:1;">'+
              '<span class="v mono" data-aff-rate-out="'+a.id+'" style="width:20px;text-align:right;">'+level+'</span>'+
            '</div>'+
            (hist.length>1 ? sparklineSVG(hist,1,10,'var(--gold)',220,28) : '')+
            '<div class="row between" style="gap:6px;">'+
              '<span class="row" style="gap:4px;">'+
                '<button class="btn ghost" type="button" data-aff-up="'+a.id+'" '+(i===0?'disabled':'')+' aria-label="Subir"><span style="display:inline-flex;transform:rotate(180deg);">'+iconSVG('chevronDown',13)+'</span></button>'+
                '<button class="btn ghost" type="button" data-aff-down="'+a.id+'" '+(i===items.length-1?'disabled':'')+' aria-label="Bajar">'+iconSVG('chevronDown',13)+'</button>'+
              '</span>'+
              '<button type="button" class="btn ghost danger" data-aff-del="'+a.id+'">'+iconSVG('close',13)+' Eliminar</button>'+
            '</div>'+
          '</div>';
        }).join('')+'</div>'+
        '<div class="add-row" style="margin-top:12px;"><input type="text" data-aff-new-cat="'+c.id+'" placeholder="Nueva pregunta o afirmación..."><button type="button" class="btn" data-aff-add-cat="'+c.id+'">+</button></div>'+
      '</div>' : '')+
    '</div>';
  }).join('') + '</div>';

  return html;
}
function wireAbundanciaActividad(){
  var d = state.selectedDate;
  $all('[data-abundancia-cat-toggle]').forEach(function(btn){
    btn.addEventListener('click', function(){
      var id = btn.getAttribute('data-abundancia-cat-toggle');
      state.abundanciaCatsOpen[id] = !state.abundanciaCatsOpen[id];
      renderAbundancia();
    });
  });
  $all('[data-aff-read]').forEach(function(inp){
    inp.addEventListener('change', function(){
      var id = inp.getAttribute('data-aff-read');
      mutateDay(d, function(day){ day.affirmationsRead[id] = inp.checked; });
      renderAbundancia();
    });
  });
  $all('[data-aff-text-edit]').forEach(function(ta){
    ta.addEventListener('input', debounce(function(){
      updateAffirmationText(ta.getAttribute('data-aff-text-edit'), ta.value);
    },500));
  });
  wireAffirmationRateDisplay();
  wireAffirmationRateAutosave();
  $all('[data-aff-up]').forEach(function(btn){ btn.addEventListener('click', function(){ moveAffirmation(btn.getAttribute('data-aff-up'), -1); renderAbundancia(); }); });
  $all('[data-aff-down]').forEach(function(btn){ btn.addEventListener('click', function(){ moveAffirmation(btn.getAttribute('data-aff-down'), 1); renderAbundancia(); }); });
  $all('[data-aff-del]').forEach(function(btn){
    btn.addEventListener('click', function(){
      armDangerButton(btn, "¿Eliminar? Toca de nuevo", function(){
        deleteAffirmation(btn.getAttribute('data-aff-del'));
        renderAbundancia();
      });
    });
  });
  $all('[data-aff-add-cat]').forEach(function(btn){
    btn.addEventListener('click', function(){
      var cat = btn.getAttribute('data-aff-add-cat');
      var inp = $('[data-aff-new-cat="'+cat+'"]');
      if(inp && addAffirmation(cat, inp.value)){ inp.value=""; renderAbundancia(); }
    });
  });
}
function abundanciaModuleView(){
  var key = "diarioSubtab:"+state.diarioSubtab;
  if(state.diarioModuleViewBySubtab && Object.prototype.hasOwnProperty.call(state.diarioModuleViewBySubtab, key)){
    return state.diarioModuleViewBySubtab[key];
  }
  return "inicio";
}
var ABUNDANCIA_INICIO_IMG = { actividad:null, registro:null };
function abundanciaInicioHTML(){
  var navCards = [
    {id:"actividad", label:"Meditación", icon:"play", color:"#F7B98A", img:ABUNDANCIA_INICIO_IMG.actividad},
    {id:"registro", label:"Registro", icon:"edit", color:"#F09A5B", img:ABUNDANCIA_INICIO_IMG.registro}
  ];
  var progressCard = {id:"abundanciaIcp", label:"Abundancia en ICP", icon:"sparkles", color:"#E0701F", pct:icpLessonProgressPct("abundanciaIcp")};
  var cardsHTML = navCards.map(diarioInicioNavCardHTML).join('') + diarioInicioProgressCardHTML(progressCard);
  return diarioInicioCarouselHTML(cardsHTML, "abundancia");
}
function wireAbundanciaInicioProgress(){
  wireInicioProgressGo("abundanciaIcp", "abundanciaIcp", function(id){
    state.icpSubtab = "abundanciaIcp";
    state.abundanciaIcpSubtab = "lecciones";
    state.abundanciaIcpLeccionActiva = id;
  });
}
function abundanciaHeadHTML(){
  var view = abundanciaModuleView();
  var tabs = [{id:"inicio", label:"Inicio"},{id:"actividad", label:"Meditación"},{id:"registro", label:"Registro"}];
  return '<div class="card icp-greeting-card">'+
    '<div class="row between" style="align-items:flex-start;gap:14px;">'+
      '<div><h1 class="icp-greeting-title">Hola, '+esc(profileDisplayName())+'</h1>'+
        '<p class="sub" style="margin:6px 0 0;">Bienvenido a tu abundancia.</p></div>'+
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
function renderAbundanciaLegacy(){
  var view = abundanciaModuleView();
  var abTitle = abundanciaHeadHTML();
  if(view==="inicio"){
    $("#main").innerHTML = abTitle + abundanciaInicioHTML();
    wireSubnavDropdowns();
    wireDiarioModuleTabs(renderAbundancia);
    wireAbundanciaInicioProgress();
    wireDiarioInicioCarousels();
    return;
  }
  if(view==="comunidad"){
    $("#main").innerHTML = abTitle + diarioModuleComunidadHTML("abundancia");
    wireSubnavDropdowns();
    wireDiarioModuleTabs(renderAbundancia);
    wireDiarioModuleComunidad("abundancia","Abundancia",renderAbundancia);
    return;
  }
  if(view==="actividad"){
    $("#main").innerHTML = abTitle + abundanciaMeditacionHTML();
    wireSubnavDropdowns();
    wireDiarioModuleTabs(renderAbundancia);
    return;
  }
  if(!state.affirmationRatingsLoaded || !state.affirmationsListLoaded){
    var elapsed = state.subscribeStartedAt ? (Date.now()-state.subscribeStartedAt) : 0;
    $("#main").innerHTML = abTitle + loadingOrStuckCard("Abundancia", elapsed<=10000);
    wireSubnavDropdowns();
    wireDiarioModuleTabs(renderAbundancia);
    var rb = $('#retry-db-load'); if(rb) rb.addEventListener('click', function(){ initDb(); });
    if(elapsed<=10000) setTimeout(function(){ if(state.activeTab==="diario" && state.diarioSubtab==="abundancia" && abundanciaModuleView()==="registro" && (!state.affirmationRatingsLoaded || !state.affirmationsListLoaded)) renderAbundancia(); }, 2000);
    return;
  }
  var html = abTitle + abundanciaActividadHTML();
  $("#main").innerHTML = html;
  wireSubnavDropdowns();
  wireDiarioModuleTabs(renderAbundancia);
  wireAbundanciaActividad();
}

/* ================= RENDER: GRATITUD (30 agradecimientos fijos) ================= */
var GRATITUD_MEDITACION_VIDEO = "dQw4w9WgXcQ";
function gratitudMeditacionHTML(){
  return '<div class="card">'+
    (GRATITUD_MEDITACION_VIDEO ?
      '<div style="position:relative;width:100%;padding-top:56.25%;border-radius:var(--radius-md);overflow:hidden;background:#000;">'+
        '<iframe src="https://www.youtube.com/embed/'+esc(GRATITUD_MEDITACION_VIDEO)+'" title="Meditacion de gratitud (referencia)" frameborder="0" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" allowfullscreen style="position:absolute;inset:0;width:100%;height:100%;border:none;"></iframe>'+
      '</div>'+
      '<p class="sub" style="text-align:center;margin:10px 0 0;">Video de referencia, se reemplazara por el video real de la meditacion de gratitud.</p>'
      : '<div class="state-icon" style="margin:0 auto 10px;">'+iconSVG('play',22)+'</div>'+
        '<p class="sub" style="text-align:center;margin:0;">Video de la meditacion de gratitud, proximamente.</p>'
    )+
    '<h2 style="margin-top:14px;">Meditación de gratitud</h2>'+
    '<p class="sub">Antes de registrar tus agradecimientos de hoy, tómate un momento para esta práctica guiada: respira profundo, cierra los ojos y recorre mentalmente cada agradecimiento de tu lista, sintiendo genuinamente por qué lo agradeces. No se trata de repetir palabras, se trata de sentir en el cuerpo la emoción de la gratitud antes de ponerla en palabras.</p>'+
  '</div>';
}
function gratitudActividadHTML(){
  var d = state.selectedDate;
  var day = getDay(d);
  var last14=[];
  for(var i=13;i>=0;i--){ var k=addDaysISO(d,-i); var dd=getDay(k); var cnt=state.gratitudeList.filter(function(g){return dd.gratitudeRead[g.id];}).length; last14.push(cnt/(state.gratitudeList.length||1)); }
  var cats = gratitudeCategoryAverages();
  var catLabels = GRATITUDE_CATEGORIES.map(function(c){return c.label;});

  var html = '<div class="card"><h2>Tu rueda de gratitud</h2><p class="sub">Promedio por categoría · global '+gratitudeOverallAvg()+'/10</p>'+
    radarSVG(cats, catLabels) +
  '</div>';

  html += '<div class="card" style="padding:8px 0;">' + GRATITUDE_CATEGORIES.map(function(c){
    var open = !!state.gratitudCatsOpen[c.id];
    var items = state.gratitudeList.filter(function(g){return g.cat===c.id;});
    return '<div class="lesson-module">'+
      '<button type="button" class="lesson-module-head" data-gratitud-cat-toggle="'+c.id+'">'+
        iconSVG(open?'chevronDown':'chevronRight',15)+
        '<span class="lesson-module-head-text">'+
          '<span class="lesson-module-title">'+esc(c.label)+'</span>'+
          '<span class="lesson-module-count">'+items.length+' pregunta'+(items.length===1?'':'s')+'</span>'+
        '</span>'+
      '</button>'+
      (open ? '<div style="padding:0 16px 16px;">'+
        '<div class="stack">'+items.map(function(g,i){
          var level = gratitudeRating(g.id);
          var hist = gratitudeHistory(g.id).map(function(e){return e.value;});
          return '<div class="list-item" style="flex-direction:column;align-items:stretch;gap:6px;">'+
            '<div class="check-row" style="border-bottom:none;padding-bottom:0;gap:8px;align-items:flex-start;">'+
              '<input class="checkbox" type="checkbox" data-grat-read="'+g.id+'" style="margin-top:10px;" '+(day.gratitudeRead[g.id]?'checked':'')+'>'+
              '<textarea data-grat-text-edit="'+g.id+'" style="flex:1;min-height:38px;" placeholder="Escribe el agradecimiento...">'+esc(g.text)+'</textarea>'+
            '</div>'+
            '<div class="row between" style="gap:10px;align-items:center;">'+
              '<span style="font-size:12px;color:var(--muted);">¿Qué tan profundamente lo sientes hoy?</span>'+
            '</div>'+
            '<div class="row between" style="gap:10px;align-items:center;">'+
              '<input type="range" min="1" max="10" value="'+level+'" data-grat-rate="'+g.id+'" style="flex:1;">'+
              '<span class="v mono" data-grat-rate-out="'+g.id+'" style="width:20px;text-align:right;">'+level+'</span>'+
            '</div>'+
            (hist.length>1 ? sparklineSVG(hist,1,10,'var(--gold)',220,28) : '')+
            '<div class="row between" style="gap:6px;">'+
              '<span class="row" style="gap:4px;">'+
                '<button class="btn ghost" type="button" data-grat-up="'+g.id+'" '+(i===0?'disabled':'')+' aria-label="Subir"><span style="display:inline-flex;transform:rotate(180deg);">'+iconSVG('chevronDown',13)+'</span></button>'+
                '<button class="btn ghost" type="button" data-grat-down="'+g.id+'" '+(i===items.length-1?'disabled':'')+' aria-label="Bajar">'+iconSVG('chevronDown',13)+'</button>'+
              '</span>'+
              '<button type="button" class="btn ghost danger" data-grat-del="'+g.id+'">'+iconSVG('close',13)+' Eliminar</button>'+
            '</div>'+
          '</div>';
        }).join('')+'</div>'+
        '<div class="add-row" style="margin-top:12px;"><input type="text" data-grat-new-cat="'+c.id+'" placeholder="Nuevo agradecimiento..."><button type="button" class="btn" data-grat-add-cat="'+c.id+'">+</button></div>'+
      '</div>' : '')+
    '</div>';
  }).join('') + '</div>';

  html += '<div class="card"><h2>Constancia</h2><p class="sub">% de agradecimientos leídos en los últimos 14 días</p>'+
    barsSVG(last14,1,'var(--gold)') +
  '</div>';
  return html;
}
function wireGratitudActividad(){
  var d = state.selectedDate;
  $all('[data-gratitud-cat-toggle]').forEach(function(btn){
    btn.addEventListener('click', function(){
      var id = btn.getAttribute('data-gratitud-cat-toggle');
      state.gratitudCatsOpen[id] = !state.gratitudCatsOpen[id];
      renderGratitud();
    });
  });
  $all('[data-grat-read]').forEach(function(inp){
    inp.addEventListener('change', function(){
      var id = inp.getAttribute('data-grat-read');
      mutateDay(d, function(day){ day.gratitudeRead[id] = inp.checked; });
      renderGratitud();
    });
  });
  $all('[data-grat-text-edit]').forEach(function(ta){
    ta.addEventListener('input', debounce(function(){
      updateGratitudeText(ta.getAttribute('data-grat-text-edit'), ta.value);
    },500));
  });
  wireGratitudRateDisplay();
  wireGratitudRateAutosave();
  $all('[data-grat-up]').forEach(function(btn){ btn.addEventListener('click', function(){ moveGratitude(btn.getAttribute('data-grat-up'), -1); renderGratitud(); }); });
  $all('[data-grat-down]').forEach(function(btn){ btn.addEventListener('click', function(){ moveGratitude(btn.getAttribute('data-grat-down'), 1); renderGratitud(); }); });
  $all('[data-grat-del]').forEach(function(btn){
    btn.addEventListener('click', function(){
      armDangerButton(btn, "¿Eliminar? Toca de nuevo", function(){
        deleteGratitude(btn.getAttribute('data-grat-del'));
        renderGratitud();
      });
    });
  });
  $all('[data-grat-add-cat]').forEach(function(btn){
    btn.addEventListener('click', function(){
      var cat = btn.getAttribute('data-grat-add-cat');
      var inp = $('[data-grat-new-cat="'+cat+'"]');
      if(inp && addGratitude(cat, inp.value)){ inp.value=""; renderGratitud(); }
    });
  });
}
function wireGratitudRateDisplay(){
  $all('[data-grat-rate]').forEach(function(inp){
    inp.addEventListener('input', function(){
      var id=inp.getAttribute('data-grat-rate'); var out=$('[data-grat-rate-out="'+id+'"]'); if(out) out.textContent=inp.value;
    });
  });
}
function wireGratitudRateAutosave(){
  $all('[data-grat-rate]').forEach(function(inp){
    inp.addEventListener('change', function(){
      var id=inp.getAttribute('data-grat-rate'); var val=parseInt(inp.value,10);
      var obj = Object.assign({}, state.gratitudeRatings);
      var cur = Object.assign({value:5,log:[]}, obj[id]);
      var log = (cur.log||[]).slice();
      var today = todayISO();
      var last = log[log.length-1];
      if(last && last.date===today){ log[log.length-1] = {date:today,value:val}; } else { log.push({date:today,value:val}); }
      cur.log = log; cur.value = val;
      obj[id] = cur;
      state.gratitudeRatings = obj;
      var patch = {}; patch[id] = cur;
      if(state.db) uDoc("config/gratitudeRatings").update(patch).catch(function(e){ uDoc("config/gratitudeRatings").set(obj); });
      renderGratitud();
    });
  });
}
function gratitudModuleView(){
  var key = "diarioSubtab:"+state.diarioSubtab;
  if(state.diarioModuleViewBySubtab && Object.prototype.hasOwnProperty.call(state.diarioModuleViewBySubtab, key)){
    return state.diarioModuleViewBySubtab[key];
  }
  return "inicio";
}
var GRATITUD_INICIO_IMG = { actividad:null, registro:null };
function gratitudInicioHTML(){
  var navCards = [
    {id:"actividad", label:"Meditación", icon:"play", color:"#F7B98A", img:GRATITUD_INICIO_IMG.actividad},
    {id:"registro", label:"Registro", icon:"edit", color:"#F09A5B", img:GRATITUD_INICIO_IMG.registro}
  ];
  var progressCard = {id:"gratitudIcp", label:"Gratitud en ICP", icon:"heart", color:"#E0701F", pct:icpLessonProgressPct("gratitudIcp")};
  var cardsHTML = navCards.map(diarioInicioNavCardHTML).join('') + diarioInicioProgressCardHTML(progressCard);
  return diarioInicioCarouselHTML(cardsHTML, "gratitud");
}
function wireGratitudInicioProgress(){
  wireInicioProgressGo("gratitudIcp", "gratitudIcp", function(id){
    state.icpSubtab = "gratitudIcp";
    state.gratitudIcpSubtab = "lecciones";
    state.gratitudIcpLeccionActiva = id;
  });
}
function gratitudHeadHTML(){
  var view = gratitudModuleView();
  var tabs = [{id:"inicio", label:"Inicio"},{id:"actividad", label:"Meditación"},{id:"registro", label:"Registro"}];
  return '<div class="card icp-greeting-card">'+
    '<div class="row between" style="align-items:flex-start;gap:14px;">'+
      '<div><h1 class="icp-greeting-title">Hola, '+esc(profileDisplayName())+'</h1>'+
        '<p class="sub" style="margin:6px 0 0;">Bienvenido a tu gratitud.</p></div>'+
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
function renderGratitudLegacy(){
  var view = gratitudModuleView();
  var grTitle = gratitudHeadHTML();
  if(view==="inicio"){
    $("#main").innerHTML = grTitle + gratitudInicioHTML();
    wireSubnavDropdowns();
    wireDiarioModuleTabs(renderGratitud);
    wireGratitudInicioProgress();
    wireDiarioInicioCarousels();
    return;
  }
  if(view==="comunidad"){
    $("#main").innerHTML = grTitle + diarioModuleComunidadHTML("gratitud");
    wireSubnavDropdowns();
    wireDiarioModuleTabs(renderGratitud);
    wireDiarioModuleComunidad("gratitud","Gratitud",renderGratitud);
    return;
  }
  if(view==="actividad"){
    $("#main").innerHTML = grTitle + gratitudMeditacionHTML();
    wireSubnavDropdowns();
    wireDiarioModuleTabs(renderGratitud);
    return;
  }
  if(!state.gratitudeRatingsLoaded || !state.gratitudeListLoaded){
    var elapsed = state.subscribeStartedAt ? (Date.now()-state.subscribeStartedAt) : 0;
    $("#main").innerHTML = grTitle + loadingOrStuckCard("Gratitud", elapsed<=10000);
    wireSubnavDropdowns();
    wireDiarioModuleTabs(renderGratitud);
    var rb = $('#retry-db-load'); if(rb) rb.addEventListener('click', function(){ initDb(); });
    if(elapsed<=10000) setTimeout(function(){ if(state.activeTab==="diario" && state.diarioSubtab==="gratitud" && gratitudModuleView()==="registro" && (!state.gratitudeRatingsLoaded || !state.gratitudeListLoaded)) renderGratitud(); }, 2000);
    return;
  }
  var html = grTitle + gratitudActividadHTML();
  $("#main").innerHTML = html;
  wireSubnavDropdowns();
  wireDiarioModuleTabs(renderGratitud);
  wireGratitudActividad();
}

/* =====================================================================
   Tareas diarias → Gratitud: modelo de agradecimiento (v1.0, paquete «the-value-agradecimiento»)
   12 fuentes de gratitud en 3 grupos y 8 formas de expresarla. Hoy: 1–3 cosas, cuánto se sintió y si
   se expresó. Registro (gratitud profunda): A quién o a qué → Qué cambió en mí → Cómo lo devuelvo,
   en orden obligatorio y con historial de cambios. Nota diaria = 50 % sentido + 50 % expresión.
   Datos (privados): config/agradecimiento = {logs:[{date,items:[{id,t,s,e}],falta}],
   reg:[{id,fuente,forma,estado,creado,q,c,d,log:[...]}], updatedAt}.
   Los id son los del catálogo: no cambiarlos (los datos guardados dependen de ellos).
   La lista antigua de 30 agradecimientos (gratitudeList / gratitudeRead) se conserva y sigue contando para los retos.
   ===================================================================== */
var GR_TABS = [{id:"inicio", label:"Inicio"}, {id:"descripcion", label:"Descripción"}, {id:"actividades", label:"Meditaciones"}, {id:"registro", label:"Registro"}, {id:"hoy", label:"Tareas diarias"}, {id:"resultados", label:"Resultados"}];
var GR_ANALISIS = []; /* David (2026-11-22): sin Biblioteca; Mis fuentes va dentro de Resultados */
var GR_GRUPOS = {"per": {"n": "Personas", "col": "#b5652a"}, "tu": {"n": "Tú", "col": "#6a5a9e"}, "mun": {"n": "Tu mundo", "col": "#2f6f62"}};
var GR_FUENTES = [{"id": "familia", "g": "per", "n": "Familia y pareja", "desc": "Tu pareja, tus hijos, tus padres, tus hermanos o la familia que tú eliges.", "ej": "Mi hijo me abrazó sin motivo al llegar a casa.", "preg": "¿Qué hace esta persona por ti que das por hecho?", "prac": "Dile hoy a alguien de tu familia una cosa concreta que le agradeces."}, {"id": "amigos", "g": "per", "n": "Amigos", "desc": "Las personas que eliges y que te eligen.", "ej": "Un amigo me llamó solo para saber cómo estaba.", "preg": "¿Qué amigo estuvo ahí cuando lo necesitaste?", "prac": "Envía un mensaje de agradecimiento a un amigo, sin pedir nada."}, {"id": "trabajo", "g": "per", "n": "Compañeros, clientes y equipo", "desc": "Las personas con las que trabajas o a las que sirves.", "ej": "Una compañera me cubrió cuando tuve que irme antes.", "preg": "¿Quién hace posible tu trabajo sin que se note?", "prac": "Reconoce en voz alta el trabajo de alguien de tu equipo."}, {"id": "maestros", "g": "per", "n": "Maestros y mentores", "desc": "Quien te enseñó, te guió o creyó en ti.", "ej": "Recordé al profesor que me animó a seguir estudiando.", "preg": "¿Quién te enseñó algo que todavía usas?", "prac": "Escribe una carta de gratitud a alguien que te enseñó algo importante."}, {"id": "desconocidos", "g": "per", "n": "Desconocidos y comunidad", "desc": "Gestos de personas que no conoces y tu comunidad.", "ej": "Un desconocido me ayudó a cargar las bolsas.", "preg": "¿Qué personas que no ves hacen tu día posible?", "prac": "Da las gracias mirando a los ojos a alguien que te sirve hoy."}, {"id": "cuerpo", "g": "tu", "n": "Salud y cuerpo", "desc": "Tu cuerpo, tu energía, tus sentidos y tu salud.", "ej": "Pude subir la cuesta sin cansarme.", "preg": "¿Qué puede hacer hoy tu cuerpo que otros no pueden?", "prac": "Antes de dormir, agradece una cosa que tu cuerpo hizo por ti hoy."}, {"id": "logros", "g": "tu", "n": "Tus logros y esfuerzos", "desc": "Lo que has conseguido con tu trabajo y tu constancia.", "ej": "Terminé el proyecto que llevaba semanas atrasado.", "preg": "¿Qué hiciste tú para que esto saliera bien?", "prac": "Escribe un logro pequeño de hoy y qué hiciste para conseguirlo."}, {"id": "dificultades", "g": "tu", "n": "Dificultades que te enseñaron", "desc": "Problemas, errores o pérdidas de los que aprendiste algo.", "ej": "Aquel despido me llevó a empezar mi propio negocio.", "preg": "¿Qué aprendiste de algo difícil que no habrías aprendido de otra forma?", "prac": "Piensa en un problema pasado y escribe una cosa buena que te dejó."}, {"id": "naturaleza", "g": "mun", "n": "Naturaleza", "desc": "El mar, el sol, los animales, las plantas, el cielo.", "ej": "Vi el atardecer desde la playa.", "preg": "¿Qué parte de la naturaleza te da paz?", "prac": "Dedica cinco minutos a mirar algo de la naturaleza sin el móvil."}, {"id": "hogar", "g": "mun", "n": "Hogar y lo que tienes", "desc": "Tu casa, tu comida, tus cosas, tu seguridad.", "ej": "Tuve agua caliente en una mañana fría.", "preg": "¿Qué tienes hoy que hace años solo podías soñar?", "prac": "Imagina un día sin algo que das por hecho y agradécelo."}, {"id": "momentos", "g": "mun", "n": "Momentos pequeños", "desc": "Un café, una canción, una risa, un rato de calma.", "ej": "El primer café de la mañana, en silencio.", "preg": "¿Qué momento pequeño de hoy te hizo sonreír?", "prac": "Para diez segundos y saborea a fondo algo agradable."}, {"id": "oportunidades", "g": "mun", "n": "Oportunidades y libertad", "desc": "Poder elegir, aprender, viajar, emprender, vivir en paz.", "ej": "Pude elegir a qué dedicarme.", "preg": "¿Qué oportunidades tienes que otros no tienen?", "prac": "Escribe una oportunidad que tienes hoy y cómo vas a aprovecharla."}];
var GR_EXPR = [{"id": "carta", "n": "Carta de gratitud", "tipo": "decir", "def": "Escribir una carta explicando qué hizo y qué cambió en tu vida. Puedes enviarla o no."}, {"id": "visita", "n": "Visita de gratitud", "tipo": "decir", "def": "Leerle la carta en persona. Es la práctica con más efecto en los estudios de Seligman."}, {"id": "mensaje", "n": "Mensaje o llamada", "tipo": "decir", "def": "Un mensaje concreto: qué hizo y qué significó para ti."}, {"id": "decirlo", "n": "Decirlo en persona", "tipo": "decir", "def": "Darle las gracias mirándole a los ojos, con detalle."}, {"id": "publico", "n": "Reconocerlo ante otros", "tipo": "decir", "def": "Contar delante de otras personas lo que hizo por ti."}, {"id": "gesto", "n": "Un gesto o regalo", "tipo": "devolver", "def": "Hacer algo por esa persona que sepas que le importa."}, {"id": "devolver", "n": "Devolverlo a otra persona", "tipo": "devolver", "def": "Ayudar a otra persona como te ayudaron a ti."}, {"id": "cuidar", "n": "Cuidarlo mejor", "tipo": "devolver", "def": "Para cosas o lugares: cuidar mejor lo que agradeces (tu salud, tu casa, la naturaleza)."}];
var GR_SENT = ["Nada", "Poco", "Algo", "Bastante", "Mucho"];
var GR_EXPRESO = [{"v": 1, "n": "No", "g": 1}, {"v": 2, "n": "Lo pensé", "g": 4}, {"v": 3, "n": "Lo dije o lo escribí", "g": 7.5}, {"v": 4, "n": "Lo devolví con un gesto", "g": 10}];
var GR_GRUPO_ORDER = Object.keys(GR_GRUPOS);
var GR_FU = {}; GR_FUENTES.forEach(function(f){ GR_FU[f.id] = f; });
var GR_EX = {}; GR_EXPR.forEach(function(e){ GR_EX[e.id] = e; });
var GR_EXG = {}; GR_EXPRESO.forEach(function(e){ GR_EXG[e.v] = e.g; });
var GR_P = {K:2, PRIOR:5.5, HALF:30};
var GR_REG_G = {1:[7,1], 2:[9,1.5], 3:[10,1.5]};
var GR_CLS = {bien:["Gratitud viva","is-fort"], camino:["A ratos","is-eme"], cuesta:["Por descubrir","is-des"], none:["Sin datos","is-none"]};
var GR_COL = {q:"#b5652a", c:"#6a5a9e", d:"#2f6f62"};
var GR_MSTEP = [
  {k:"q", n:"A quién o a qué", col:GR_COL.q, q:"¿A quién o a qué estás agradecido?", d:"Una persona, un hecho o una cosa. Sé concreto: qué hizo o qué te dio.", hint:"Ej.: a mi madre, por cuidar de mis hijos cuando yo trabajaba", next:"Guardar y seguir"},
  {k:"c", n:"Qué cambió en mí", col:GR_COL.c, q:"¿Qué cambió en tu vida gracias a ello?", d:"Imagina que no hubiera pasado: ¿qué no tendrías o quién no serías hoy?", hint:"Ej.: pude sacar adelante el negocio sin sentir que abandonaba a mis hijos", next:"Guardar y decidir cómo devolverlo"},
  {k:"d", n:"Cómo lo devuelvo", col:GR_COL.d, q:"¿Cómo vas a expresarlo o devolverlo?", d:"Elige una forma y escribe qué vas a hacer y cuándo.", hint:"Ej.: le escribiré una carta y se la leeré el domingo en la comida", next:"Guardar mi gratitud"}
];
var GR_EST_LBL = ["Pendiente","Expresada","Devuelta"];
var GR_CAMPO = {q:"A quién o a qué", c:"Qué cambió", d:"Cómo lo devuelvo", fuente:"Fuente", forma:"Forma", estado:"Estado"};
var GR_TIPO = {creado:"definido", editado:"editado", cambiado:"cambiado"};

/* ---- Datos ---- */
function grMem(){
  var m = state.agradecimiento = state.agradecimiento || {};
  if(!Array.isArray(m.logs)) m.logs = [];
  if(!Array.isArray(m.reg)) m.reg = [];
  m.reg.forEach(function(x){ x.log = x.log||[]; });
  return m;
}
function grHasData(){ var m = grMem(); return m.logs.length>0 || m.reg.length>0; }
function grPersist(){
  var m = grMem(); m.updatedAt = nowISO();
  state.agradecimientoLocalAt = Date.now();
  if(state.db) uDoc("config/agradecimiento").set(JSON.parse(JSON.stringify(m))).catch(function(x){ console.error("agradecimiento write failed", x); });
}
function grUi(){ return state.grUi = state.grUi || {ed:null, histOpen:{}, cartaOpen:{}, delPend:null, recien:null, colEd:null}; }
function grCkNew(){ return {sel:[], d:{}, q:"", all:false, falta:"", editing:false}; }
function grCk(){ return state.grCk = state.grCk || grCkNew(); }
function grCompleta(x){ return !!(x.q && x.c && x.d); }
function grUltimo(x){ return (x.log && x.log.length) ? x.log.slice().sort(function(a, b){ return a.f<b.f ? 1 : -1; })[0].f : x.creado; }
function grLogCh(x, campo, tipo, antes, despues){ x.log.push({f:ppNowISO(), campo:campo, tipo:tipo, antes:antes==null?null:antes, despues:despues==null?null:despues}); }
function grPasoListo(x, i){ return i===0 || (i===1 && x && !!x.q) || (i===2 && x && !!x.q && !!x.c); }
function grFind(id){ return grMem().reg.find(function(y){ return y.id===id; }); }

/* ---- Motor (mismo cálculo que logica/motor.js) ---- */
function grNota(it){ return Math.min(10, Math.max(1, .5*fzTo10(it.s) + .5*(GR_EXG[it.e]||1))); }
function grCompute(){
  var mem = grMem(), hoy = fzToday(), o = {}, r30 = 0, ex30 = 0, vistas = {};
  GR_FUENTES.forEach(function(f){ o[f.id] = {sw:0,sg:0,n:0,f30:0,s30:0}; });
  mem.logs.forEach(function(l){
    var ago = fzDaysAgo(l.date, hoy), w = Math.pow(.5, ago/GR_P.HALF);
    (l.items||[]).forEach(function(it){ var x = o[it.id]; if(!x) return; var g = grNota(it);
      x.sw += w; x.sg += w*g; x.n++; if(ago<30){ x.f30++; x.s30 += it.s; r30++; if(it.e>=3) ex30++; vistas[it.id] = 1; } });
  });
  mem.reg.forEach(function(r){ if(!grCompleta(r) || !o[r.fuente]) return; var gw = GR_REG_G[r.estado||1], x = o[r.fuente]; x.sw += gw[1]; x.sg += gw[1]*gw[0]; x.n += 1;
    if(fzDaysAgo(String(grUltimo(r)).slice(0, 10), hoy)<30) vistas[r.fuente] = 1; });
  var fuentes = GR_FUENTES.map(function(f){ var x = o[f.id], C = (x.sg + GR_P.K*GR_P.PRIOR)/(x.sw + GR_P.K);
    return Object.assign({}, f, {C:C, ev:x.n, f30:x.f30, sMed:x.f30 ? x.s30/x.f30 : 0,
      cls: x.n<1 ? "none" : C>=7 ? "bien" : C>=5 ? "camino" : "cuesta", conf: x.n<3 ? "Hipótesis" : (x.n<8 ? "En observación" : "Confirmada"), vista:!!vistas[f.id]}); });
  return {fuentes:fuentes, r30:r30, ex30:ex30, variedad:Object.keys(vistas).length};
}
function grIndice(F){ var w = F.filter(function(f){ return f.ev>=1; }); if(!w.length) return null; var s = 0, b = 0; w.forEach(function(f){ s += f.C*(f.f30+1); b += f.f30+1; }); return s/b; }
function grStreak(){
  var set = {}; grMem().logs.forEach(function(l){ set[l.date] = 1; });
  var d = new Date(), s = 0; if(!set[toISO(d)]) d.setDate(d.getDate()-1);
  while(set[toISO(d)]){ s++; d.setDate(d.getDate()-1); }
  return s;
}
function grHabituales(){
  var n = {}; grMem().logs.forEach(function(l){ (l.items||[]).forEach(function(i){ n[i.id] = (n[i.id]||0)+1; }); });
  var top = Object.keys(n).filter(function(id){ return GR_FU[id]; }).sort(function(a, b){ return n[b]-n[a]; }).slice(0, 8);
  ["familia","momentos","cuerpo","amigos","trabajo","naturaleza","logros","hogar"].forEach(function(id){ if(top.length<8 && top.indexOf(id)<0 && GR_FU[id]) top.push(id); });
  return top;
}
function grCarta(x){
  var quien = String(x.q).replace(/[.]$/, ""), cambio = String(x.c).replace(/[.]$/, ""), dev = String(x.d).replace(/[.]$/, "");
  return "Querido/a …:\n\nQuiero darte las gracias. "+quien.charAt(0).toUpperCase()+quien.slice(1)+".\n\nGracias a ello, "+emLow(cambio)+". No sé si alguna vez te lo he dicho, pero ha marcado mi vida.\n\nPor eso quiero devolvértelo: "+emLow(dev)+".\n\nGracias de corazón.";
}

/* ---- Cabecera ---- */
function grView(){
  var v = diarioModuleView(); if(v==="fuentes") v = "resultados";
  if(v!=="comunidad" && GR_TABS.every(function(t){ return t.id!==v; })) v = "inicio";
  return v;
}
function grTabLabel(id){ var t = GR_TABS.find(function(x){ return x.id===id; }); return t ? t.label : ""; }
function grHeadHTML(view){
  var inAn = GR_ANALISIS.indexOf(view)>=0;
  var where = view==="inicio" || view==="comunidad" ? '' : ' · '+(inAn ? 'Biblioteca › ' : '')+esc(grTabLabel(view));
  function tab(t){ return '<button type="button" class="text-tab'+(view===t.id?' active':'')+'" data-diario-module-tab="'+t.id+'" role="tab" aria-selected="'+(view===t.id)+'">'+esc(t.label)+'</button>'; }
  var main = GR_TABS.filter(function(t){ return GR_ANALISIS.indexOf(t.id)<0; }).map(tab).join('');
  var dd = !GR_ANALISIS.length ? '' : '<div class="fz-dd'+(inAn?' is-active':'')+'">'+
      '<button type="button" class="text-tab fz-dd-btn'+(inAn?' active':'')+'" data-fz-dd aria-haspopup="true" aria-expanded="false">Biblioteca '+iconSVG('chevronDown',13)+'</button>'+
      '<div class="fz-dd-menu" role="menu">'+GR_ANALISIS.map(function(id){
        return '<button type="button" role="menuitem" class="fz-dd-item'+(view===id?' is-on':'')+'" data-diario-module-tab="'+id+'">'+esc(grTabLabel(id))+'</button>';
      }).join('')+'</div>'+
    '</div>';
  return '<div class="card icp-greeting-card">'+
    '<div class="row between" style="align-items:flex-start;gap:14px;">'+
      '<div><h1 class="icp-greeting-title">Hola, '+esc(profileDisplayName())+'</h1>'+
        '<p class="sub fz-where" style="margin:6px 0 0;">Estás en <b>Gratitud</b>'+where+'</p></div>'+
      '<div class="row" style="gap:8px;align-items:center;flex:none;">'+
        '<button type="button" class="icp-head-cta-info icp-comunidad-btn" data-diario-module-tab="comunidad" aria-label="Comunidad" title="Comunidad">'+iconSVG('users',14)+'</button>'+
        '<span class="icp-streak-pill">'+iconSVG('flame',14)+'<span>'+tvDaysLabel(diarioStreakDays())+' de racha</span></span>'+
      '</div>'+
    '</div>'+
    '<div class="text-tabs val-tabs fz-tabs" style="padding:0;margin-top:18px;" role="tablist" aria-label="Gratitud">'+main+dd+'</div>'+
  '</div>';
}
function grKpisHTML(R){
  var idx = grIndice(R.fuentes);
  return '<div class="val-kpis fz-kpis">'+
    '<div><b>'+grStreak()+'</b><span>días seguidos</span></div>'+
    '<div><b>'+grMem().logs.length+'</b><span>registros</span></div>'+
    '<div><b>'+grMem().reg.length+'</b><span>gratitudes profundas</span></div>'+
    '<div><b>'+(idx ? fzNum(idx) : '—')+'</b><span>índice de gratitud</span></div>'+
  '</div>';
}

/* ---- Inicio ---- */
var GR_INICIO_CARDS = [
  {id:"descripcion", label:"Descripción", icon:"info", color:"#F7B98A"},
  {id:"actividades", label:"Meditaciones", icon:"play", color:"#F5A66E"},
  {id:"registro", label:"Registro", icon:"heart", color:"#F09A5B"},
  {id:"hoy", label:"Tareas diarias", icon:"edit", color:"#EC8A45"},
  {id:"fuentes", label:"Mis fuentes", icon:"sparkles", color:"#E57B30"},
  {id:"resultados", label:"Resultados", icon:"trophy", color:"#E0701F"}
];

/* Tareas diarias › Tu mentalidad y Propósito (David, 2026-11-22): Inicio con las tarjetas de Creencias
   y Actividades con el diseño de Creencias. Meditaciones de referencia («Prueba 1…4») donde aún no
   hay meditaciones propias. */
function diarioMentStreakCard(o){
  return {id:"hoy", title:"Tareas diarias", cover:"Hoy cuenta", img:o.img, pos:"60% 62%", bg:o.bgs[3],
    meta:o.st ? ('Racha de '+o.st+(o.st===1?' día':' días')) : 'Sin racha todavía', pct:o.ok?100:0, k:"Paso 4", t:o.ok ? "Hoy ya anotaste" : "Haz tu registro de hoy", s:"1 minuto al día",
    foot:o.ok ? "Vuelve mañana para seguir la racha" : o.foot};
}
function diarioMentCardsHTML(o){
  var M = o.meds, B = o.bgs || ["#D3C5F1","#B79CEA","#A98BE0","#8E6AD6","#7A56C8","#6A47B8"], I = o.img;
  return dccNavCardsHTML([
    {id:"descripcion", title:"Descripción", cover:o.descCover, img:I, pos:"20% 40%", bg:B[0],
      meta:"Cómo funciona el sistema", pct:o.has?100:0, k:"Paso 1", t:o.descT, s:"5 min de lectura", foot:"Empieza aquí si es tu primera vez"},
    {id:"actividades", title:"Meditaciones", cover:o.actCover, img:o.imgAct||I, pos:"50% 50%", bg:B[1],
      meta:"Meditaciones guiadas", pct:null, k:"Paso 2", t:"Escucha una meditación", s:M.length+" meditaciones · "+M.reduce(function(a,g){ return a+g.minutes; },0)+" min", foot:o.actFoot},
    {id:o.reg.id, title:"Registro", cover:o.reg.cover, img:I, pos:"40% 55%", bg:B[2],
      meta:o.reg.n ? (o.reg.n+' '+(o.reg.n===1?o.reg.u1:o.reg.u2)) : o.reg.empty, pct:Math.min(100, o.reg.n*20), k:"Paso 3", t:o.reg.n ? o.reg.t1 : o.reg.t0, s:o.reg.s, foot:o.reg.foot},
    diarioMentStreakCard({img:I, bgs:B, st:o.st, ok:o.ok, foot:o.hoyFoot}),
    o.bib ? {id:o.bib.id, title:o.bib.title, cover:o.bib.cover, img:I, pos:"75% 45%", bg:B[4],
      meta:o.bib.meta, pct:null, k:"Explora", t:o.bib.t, s:o.bib.s, foot:"Está en Biblioteca"} : null,
    {id:"resultados", title:"Resultados", cover:"Tu evolución", img:I, pos:"50% 80%", bg:B[5],
      meta:o.has ? "Se actualiza con tus registros" : "Se llena con tus registros", pct:null, k:"Mira", t:"Cómo vas cambiando", s:o.resS, foot:o.resFoot||"Está en Biblioteca"}
  ].filter(Boolean));
}
function grInicioCardsHTML(){
  var m = grMem(), hoy = fzToday();
  return diarioMentCardsHTML({img:"dev/Assets/Gratitud.jpg", meds:gratitudIcpMeds(), has:grHasData(), st:grStreak(), ok:m.logs.some(function(l){ return l.date===hoy; }),
    bgs:["#F7B98A","#F5A66E","#F09A5B","#EC8A45","#E57B30","#E0701F"],
    descCover:"Lo bueno que recibes", descT:"Entiende cómo agradecer de verdad", actCover:"Medita y agradece", actFoot:"Te ayuda a darte cuenta de lo bueno",
    reg:{id:"registro", cover:"Mis gratitudes", n:m.reg.length, u1:"gratitud", u2:"gratitudes", empty:"Aún sin gratitudes", t0:"Agradece algo de verdad", t1:"Revisa tus gratitudes", s:"Nombrar, darte cuenta y devolver", foot:"Lo que llenes aquí pasa a Resultados"},
    hoyFoot:"Por qué das las gracias hoy",
    bib:null, resFoot:"Tus registros, tus tareas diarias y tus 12 fuentes",
    resS:"Cuánta gratitud viva hay en tu vida"});
}
function abmInicioCardsHTML(){
  var m = abmMem(), hoy = fzToday();
  return diarioMentCardsHTML({img:"dev/Assets/Abundancia.jpg", meds:abundanciaIcpMeds(), has:abmHasData(), st:abmStreak(), ok:m.logs.some(function(l){ return l.date===hoy; }),
    bgs:["#F7B98A","#F5A66E","#F09A5B","#EC8A45","#E57B30","#E0701F"],
    descCover:"Hay suficiente", descT:"Entiende la mentalidad de abundancia", actCover:"Medita y abre", actFoot:"Te ayuda a mirar lo que sí tienes",
    reg:{id:"registro", cover:"Mis cambios", n:m.reg.length, u1:"cambio", u2:"cambios", empty:"Aún sin cambios", t0:"Transforma una creencia de escasez", t1:"Revisa tus cambios", s:"De la escasez a la acción", foot:"Lo que llenes aquí pasa a Resultados"},
    hoyFoot:"Dónde notaste escasez o abundancia hoy",
    bib:{id:"ambitos", title:"Mis ámbitos", cover:"Tus ámbitos", meta:"Dónde manda la escasez", t:"Mira tus ámbitos", s:"Las áreas de tu vida"},
    resS:"Cuánto cambia tu mirada al actuar"});
}
function vzmInicioCardsHTML(){
  var m = vzmMem(), hoy = fzToday();
  return diarioMentCardsHTML({img:"dev/Assets/Visualizacion.jpg", meds:vzmActMeds(), has:vzmHasData(), st:vzmStreak(), ok:m.logs.some(function(l){ return l.date===hoy; }),
    bgs:["#E6B8DD","#D69CCC","#C987BE","#B86AAE","#A85A9E","#C8566F"],
    descCover:"Lo que imaginas, lo haces", descT:"Entiende cómo visualizar bien", actCover:"Imagina y actúa", actFoot:"Visualizaciones guiadas cortas",
    reg:{id:"registro", cover:"Mis metas", n:m.reg.length, u1:"meta", u2:"metas", empty:"Aún sin metas", t0:"Convierte una meta en un plan", t1:"Revisa tus metas", s:"Deseo, obstáculo y plan", foot:"Lo que llenes aquí pasa a Resultados"},
    hoyFoot:"Qué técnica practicaste hoy",
    bib:{id:"tecnicas", title:"Mis técnicas", cover:"Tus técnicas", meta:"Las que mejor te funcionan", t:"Mira tus técnicas", s:"Técnicas de visualización"},
    resS:"Qué técnicas te mueven a actuar"});
}
function ptInicioCardsHTML(){
  var m = ptMem(), hoy = fzToday(), H = m.hist || {}, n = (H.moments||[]).length;
  return diarioMentCardsHTML({img:"dev/Assets/ICP.jpg", meds:icpPruebaMeds("d_pt"), has:ptHasData(), st:ptStreak(), ok:m.logs.some(function(l){ return l.date===hoy; }),
    bgs:["#E6B8DD","#D99BD0","#C97CC0","#B86AAE","#A0559A","#8A4583"],
    descCover:"No creas todo lo que piensas", descT:"Entiende tus trampas de pensamiento", actCover:"Medita y observa", actFoot:"Te ayuda a mirar tus pensamientos con calma",
    reg:{id:"historia", cover:"Mi historia", n:n, u1:"recuerdo", u2:"recuerdos", empty:ptHasHist() ? "Empezado" : "Aún sin empezar", t0:ptHasHist() ? "Sigue tu registro" : "Cuenta tus trampas", t1:"Añade otro recuerdo", s:"Las trampas en las que sueles caer", foot:"Lo que llenes aquí pasa a Resultados"},
    hoyFoot:"La trampa en la que caíste hoy",
    bib:{id:"trampas", title:"Mis trampas", cover:"22 trampas", meta:"Trampas de pensamiento", t:"Encuentra las que te suenan", s:"22 trampas habituales"},
    resS:"Qué estrategias te funcionan"});
}
function ppInicioCardsHTML(){
  var m = ppMem(), hoy = fzToday();
  return diarioMentCardsHTML({img:"dev/Assets/Proposito.png", imgAct:"dev/Assets/PropositoCrecimiento.jpg", meds:PROPOSITO_MEDITACIONES(), has:ppHasData(), st:ppStreak(), ok:m.logs.some(function(l){ return l.date===hoy; }),
    bgs:["#D3C5F1","#C4B0EE","#B79CEA","#A98BE0","#8E6AD6","#6A47B8"],
    descCover:"Vive con sentido", descT:"Entiende cómo funciona tu propósito", actCover:"Medita y elige", actFoot:"Te ayuda a conectar con lo que importa",
    reg:{id:"registro", cover:"Mi propósito", n:m.mapa.length, u1:"experiencia", u2:"experiencias", empty:"Aún sin experiencias", t0:"Define tu primera experiencia", t1:"Revisa tu propósito", s:"Experiencia, crecimiento y contribución", foot:"Lo que llenes aquí pasa a Resultados"},
    hoyFoot:"A qué dedicaste tu energía hoy",
    bib:{id:"areas", title:"Mis áreas", cover:"Tus áreas", meta:"Las áreas de tu vida", t:"Mira tus áreas", s:"Las que conviene reconectar"},
    resS:"Tu propósito en tres columnas"});
}
/* Visualización › Actividades: sus 4 visualizaciones guiadas, con el diseño de Creencias. */
var _vzmActMeds = null;
function vzmActMeds(){
  if(_vzmActMeds) return _vzmActMeds;
  return (_vzmActMeds = VZM_MED.map(function(m, i){
    var d = String(m.desc||"").replace(/\.\s*$/, "");
    return {id:"vzm_"+m.id, num:i+1, title:m.n, phase:["Descubrir","Construir","Integrar","Calma"][i%4], minutes:Math.max(1, Math.round(m.min||3)),
      subtitle:esc(d), para:esc(d.charAt(0).toLowerCase()+d.slice(1)), prepara:"un lugar tranquilo y unos minutos sin interrupciones.",
      escribe:["Qué imaginaste.","El primer paso que eliges."], cierre:"", guion:m.fases||[], video:m.video||null};
  }));
}
function vzmActVideos(){ var v = {}; vzmActMeds().forEach(function(g){ if(g.video) v[g.id] = g.video; }); return v; }
/* Actividades de Tareas diarias con el diseño de Creencias. */
function diarioMedActividades(head, list, videos, wireHead, rerender, subtab, viewFn){
  if(!state.icpMeditationCountsLoaded){
    $("#main").innerHTML = head + loadingOrStuckCard("Meditaciones", true); wireHead();
    setTimeout(function(){ if(state.activeTab==="diario" && state.diarioSubtab===subtab && viewFn()==="actividades") rerender(); }, 1500);
    return;
  }
  if(!list.some(function(g){ return g.id===state.creenciasActividadSel; })) state.creenciasActividadSel = list[0].id;
  $("#main").innerHTML = head + medActividadesHTML(list, videos||{});
  wireHead(); wireCreenciasActividades(rerender);
}
function grInicioHTML(){
  var R = grCompute(), todayLog = grMem().logs.find(function(l){ return l.date===fzToday(); });
  var cards = grInicioCardsHTML();
  var pend = grMem().reg.filter(function(r){ return grCompleta(r) && (r.estado||1)===1; });
  var next = !todayLog ? {t:'Tu registro de hoy', d:'En menos de un minuto: por qué das las gracias hoy, cuánto lo sentiste y si lo expresaste.', go:'hoy', b:'Registrar hoy'}
    : !grMem().reg.length ? {t:'Agradece algo de verdad', d:'En «Registro»: a quién o a qué, qué cambió en tu vida gracias a ello y cómo vas a devolverlo.', go:'registro', b:'Ir a Registro'}
    : pend.length ? {t:'Gratitud pendiente', d:'Tienes '+(pend.length===1 ? 'una gratitud' : pend.length+' gratitudes')+' sin expresar. Solo falta hacerlo.', go:'resultados', b:'Ver en Resultados'}
    : {t:'Registro de hoy completado', d:'Mira cuánta gratitud viva hay en tu vida y qué fuentes no estás mirando.', go:'resultados', b:'Ver mis resultados'};
  return diarioInicioCarouselHTML(cards, "gratitud")+
    '<div class="val-page fz-page"><section class="card fz-next">'+
      '<div class="fz-next-t"><h3>'+esc(next.t)+'</h3><p class="sub">'+esc(next.d)+'</p></div>'+
      '<button type="button" class="btn primary" data-diario-module-tab="'+next.go+'">'+esc(next.b)+'</button>'+
    '</section>'+
    '<section class="card">'+grKpisHTML(R)+'</section></div>';
}

