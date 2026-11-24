(function(){
"use strict";

/* ---------- Config ---------- */
var APP_BUILD = 94;
var START_DATE = "2026-11-03";
var TOTAL_DAYS = 300;
var TABS = [
  {id:"home", label:"Inicio"},
  {id:"icp", label:"ICP"},
  {id:"diario", label:"Tareas diarias"},
  {id:"meditaciones", label:"Meditaciones"},
  {id:"retos", label:"Retos"},
  {id:"cuerpo", label:"Cuerpo"},
  {id:"analisis", label:"Análisis"},
  {id:"evolucion", label:"Mi evolución"},
  {id:"journal", label:"Mi diario"},
  {id:"catalogo", label:"Catálogo"},
  {id:"comunidad", label:"Comunidad"},
  {id:"notificaciones", label:"Notificaciones"},
  {id:"config", label:"Configuración"}
];
/* Estos vivían en la fila principal de pestañas; ahora son iconos aparte, a la derecha,
   junto al avatar (#topnav-icons) — ver renderTopbar(). */
var TOPNAV_ICON_TAB_IDS = ["journal","catalogo","comunidad"];
var VALUES = [
  "Autoconciencia","Disciplina","Gratitud","Mentalidad de abundancia","Amor propio",
  "Conexión y relaciones","Coraje","Claridad de propósito","Salud y vitalidad",
  "Generosidad","Paciencia","Autenticidad","Resiliencia","Presencia (mindfulness)",
  "Creatividad","Integridad",
  "Amor","Libertad","Plenitud","Compasión","Poder personal","Paz interior","Trascendencia","Sabiduría"
];
var VALUES_DEFAULT_DEFINITIONS = {
  "Autoconciencia":"La capacidad de observar tus propios pensamientos, emociones y comportamientos con honestidad, sin dejarte arrastrar automáticamente por ellos.",
  "Disciplina":"La capacidad de actuar de forma consistente con tus compromisos, incluso cuando no tienes ganas o motivación en el momento.",
  "Gratitud":"El hábito de reconocer y valorar conscientemente lo que ya tienes, en vez de enfocarte solo en lo que te falta.",
  "Mentalidad de abundancia":"La creencia de que existen suficientes oportunidades y recursos para todos, y que el éxito de otras personas no resta el tuyo.",
  "Amor propio":"El respeto y cuidado genuino hacia ti mismo, sin que tu valor dependa de la aprobación externa.",
  "Conexión y relaciones":"La calidad del vínculo que construyes con las personas importantes de tu vida, basada en presencia, confianza y cuidado mutuo.",
  "Coraje":"La capacidad de actuar a pesar del miedo, cuando algo realmente importa.",
  "Claridad de propósito":"Tener una dirección clara sobre quién quieres ser y hacia dónde quieres llevar tu vida.",
  "Salud y vitalidad":"El cuidado activo de tu cuerpo y tu energía, como base para todo lo demás que quieres construir.",
  "Generosidad":"La disposición a dar tiempo, atención o recursos a otras personas, sin esperar algo a cambio.",
  "Paciencia":"La capacidad de sostener la calma y seguir adelante aunque los resultados tarden en llegar.",
  "Autenticidad":"Vivir y expresarte de forma coherente con quién realmente eres, en vez de actuar según lo que otros esperan.",
  "Resiliencia":"La capacidad de recuperarte y seguir avanzando después de una dificultad o un fracaso.",
  "Presencia (mindfulness)":"La capacidad de estar plenamente consciente de lo que ocurre en el momento actual, sin distraerte en el pasado o el futuro.",
  "Creatividad":"La capacidad de generar ideas, soluciones o expresiones nuevas, conectando las cosas de formas poco obvias.",
  "Integridad":"La coherencia entre lo que piensas, lo que dices y lo que haces, incluso cuando nadie te observa.",
  "Amor":"La capacidad de aceptar, valorar y cuidar genuinamente a otras personas y a ti mismo.",
  "Libertad":"La capacidad de elegir cómo vives tu vida, sin estar atrapado por miedos, hábitos o expectativas ajenas.",
  "Plenitud":"La sensación profunda de que tu vida tiene sentido y de que estás viviendo de acuerdo con lo que más te importa.",
  "Compasión":"La capacidad de reconocer el sufrimiento propio y ajeno, y de responder con comprensión en lugar de juicio.",
  "Poder personal":"La confianza en tu propia capacidad de influir en tu vida y tus circunstancias, en vez de sentirte a merced de ellas.",
  "Paz interior":"Un estado de calma y aceptación que no depende de que las circunstancias externas sean perfectas.",
  "Trascendencia":"La conexión con algo más grande que tú mismo — un propósito, una comunidad o un legado que da sentido a tus acciones.",
  "Sabiduría":"La capacidad de usar la experiencia y el conocimiento acumulado para tomar mejores decisiones."
};
var PRINCIPLES = [
  {title:"Unidad", desc:"Reconocen que toda forma de vida está conectada. No se perciben separados de los demás ni de la naturaleza."},
  {title:"Verdad", desc:"Siempre dicen la verdad, tanto a los demás como a sí mismos. No necesitan vivir detrás de máscaras o engaños."},
  {title:"Congruencia entre lo que dicen y lo que hacen", desc:"Sus palabras y sus acciones están alineadas. Cumplen lo que prometen."},
  {title:"Hacer lo que funciona", desc:"Cuando reconocen una realidad, actúan de acuerdo con ella. No insisten en comportamientos que saben que no producen resultados."},
  {title:"Más allá de la justicia y el castigo", desc:"No construyen su sociedad sobre la venganza, la condena o el castigo, sino sobre la comprensión y la transformación."},
  {title:"Superar la insuficiencia", desc:"No organizan su vida desde la creencia de que nunca hay suficiente para todos. No viven permanentemente desde la escasez."},
  {title:"Administración en lugar de propiedad", desc:"Entienden que los recursos y la naturaleza deben cuidarse y administrarse, no considerarse una posesión absoluta."},
  {title:"Compartir", desc:"Comparten sus recursos y conocimientos con los demás, sin limitarse a hacerlo únicamente cuando reciben algo a cambio."},
  {title:"Equilibrio entre tecnología y naturaleza", desc:"Utilizan la tecnología sin destruir el equilibrio natural. La innovación debe estar al servicio de la vida."},
  {title:"Respeto por la vida", desc:"No acaban deliberadamente con la vida física de otro ser consciente, salvo que este lo solicite directamente."},
  {title:"Protección del medioambiente", desc:"Nunca realizan acciones que puedan perjudicar el entorno físico que sostiene la vida."},
  {title:"No envenenarse a sí mismos", desc:"No introducen voluntariamente sustancias o hábitos que destruyan su propio bienestar."},
  {title:"No competir", desc:"No viven intentando ser superiores a los demás. Comprenden que el progreso colectivo no necesita basarse en la derrota de otros."},
  {title:"No experimentar la necesidad", desc:"No viven desde la sensación de que les falta algo para estar completos. No dependen de conseguir algo externo para experimentar su plenitud."},
  {title:"Amor incondicional", desc:"Experimentan y expresan amor sin condiciones, sin limitarlo a quienes piensan como ellos o les ofrecen algo a cambio."},
  {title:"Comprensión y aplicación de la metafísica", desc:"Reconocen y utilizan la dimensión no física de la existencia: la consciencia, la naturaleza del ser y la relación entre pensamiento, intención y experiencia."}
];
/* ---------- Afirmaciones de abundancia: lectura diaria + calificación 1-10 ---------- */
var AFFIRMATION_CATEGORIES = [
  {id:"mentalidad", label:"Abundancia y mentalidad"},
  {id:"dinero", label:"Dinero y prosperidad"},
  {id:"amor", label:"Amor y relaciones"},
  {id:"exito", label:"Éxito y propósito"},
  {id:"gratitud", label:"Gratitud y felicidad"}
];
var AFFIRMATIONS = [
  {id:1,cat:"mentalidad",text:"Vivo en un mundo lleno de posibilidades y oportunidades."},
  {id:2,cat:"mentalidad",text:"Soy merecedor de todo lo bueno que la vida tiene para ofrecerme."},
  {id:3,cat:"mentalidad",text:"Mi potencial es mucho mayor de lo que actualmente imagino."},
  {id:4,cat:"mentalidad",text:"No pienso desde la escasez, pienso desde las posibilidades."},
  {id:5,cat:"mentalidad",text:"Siempre existen nuevas formas de crear riqueza, bienestar y felicidad."},
  {id:6,cat:"mentalidad",text:"No tengo que limitar mi futuro por las creencias de mi pasado."},
  {id:7,cat:"mentalidad",text:"Estoy abierto a recibir mucho más de lo que hoy puedo imaginar."},
  {id:8,cat:"mentalidad",text:"Mi crecimiento no tiene límites; cada día puedo evolucionar."},
  {id:9,cat:"dinero",text:"El dinero es una herramienta que me permite crear libertad y generar impacto."},
  {id:10,cat:"dinero",text:"Tengo la capacidad de crear riqueza aportando valor a los demás."},
  {id:11,cat:"dinero",text:"Cada día desarrollo nuevas capacidades para multiplicar mis oportunidades."},
  {id:12,cat:"dinero",text:"Me siento cómodo recibiendo grandes cantidades de dinero."},
  {id:13,cat:"dinero",text:"La prosperidad de otras personas no limita la mía."},
  {id:14,cat:"dinero",text:"Administro mi dinero con inteligencia, confianza y responsabilidad."},
  {id:15,cat:"dinero",text:"Mi riqueza crece en la medida en que creo valor para el mundo."},
  {id:16,cat:"amor",text:"Soy merecedor de un amor extraordinario, sano y correspondido."},
  {id:17,cat:"amor",text:"Atraigo relaciones basadas en el respeto, la admiración y el crecimiento mutuo."},
  {id:18,cat:"amor",text:"Tengo mucho amor para dar y estoy abierto a recibirlo."},
  {id:19,cat:"amor",text:"Mi felicidad no depende de otra persona; comparto mi felicidad con los demás."},
  {id:20,cat:"amor",text:"Mi presencia aporta valor a la vida de las personas que me rodean."},
  {id:21,cat:"exito",text:"Soy capaz de construir una vida extraordinaria."},
  {id:22,cat:"exito",text:"Mis proyectos tienen el potencial de transformar positivamente muchas vidas."},
  {id:23,cat:"exito",text:"Cada problema es una oportunidad para aprender y encontrar nuevas soluciones."},
  {id:24,cat:"exito",text:"Actúo con confianza, determinación y claridad."},
  {id:25,cat:"exito",text:"No espero las circunstancias perfectas para avanzar."},
  {id:26,cat:"exito",text:"Mi éxito también se mide por las vidas que consigo mejorar."},
  {id:27,cat:"gratitud",text:"Tengo motivos infinitos para agradecer la vida que tengo."},
  {id:28,cat:"gratitud",text:"Disfruto el presente mientras construyo el futuro que deseo."},
  {id:29,cat:"gratitud",text:"Soy feliz con lo que tengo y estoy emocionado por todo lo que puedo crear."},
  {id:30,cat:"gratitud",text:"Cada día es una nueva oportunidad para vivir, aprender, amar y evolucionar."}
];
/* ---------- Gratitud: 30 agradecimientos fijos, lectura diaria + calificación 1-10 ---------- */
var GRATITUDE_CATEGORIES = [
  {id:"vivo", label:"Agradecimiento por estar vivo"},
  {id:"quien_soy", label:"Agradecimiento por quién soy"},
  {id:"familia", label:"Agradecimiento por mi familia y mis relaciones"},
  {id:"abundancia", label:"Agradecimiento por la abundancia"},
  {id:"experiencias", label:"Agradecimiento por las experiencias"},
  {id:"evolucion", label:"Agradecimiento por mi evolución"}
];
var GRATITUDE_ITEMS = [
  {id:1,cat:"vivo",text:"Estar vivo y tener la oportunidad de experimentar un nuevo día."},
  {id:2,cat:"vivo",text:"Tener salud, energía y un cuerpo que me permite moverme."},
  {id:3,cat:"vivo",text:"Poder respirar, caminar, entrenar y disfrutar de la vida."},
  {id:4,cat:"vivo",text:"Tener la capacidad de aprender y transformar mi realidad."},
  {id:5,cat:"vivo",text:"Tener una nueva oportunidad para hacer las cosas mejor."},
  {id:6,cat:"quien_soy",text:"Por mi capacidad de soñar en grande."},
  {id:7,cat:"quien_soy",text:"Por mi disciplina y voluntad para trabajar por mis objetivos."},
  {id:8,cat:"quien_soy",text:"Por mi capacidad de superar dificultades."},
  {id:9,cat:"quien_soy",text:"Por mi curiosidad y deseo de aprender."},
  {id:10,cat:"quien_soy",text:"Por la libertad de cuestionar mis creencias y reinventarme."},
  {id:11,cat:"familia",text:"Por tus hijos y la oportunidad de verlos crecer."},
  {id:12,cat:"familia",text:"Por poder ser padre, acompañarla y compartir su vida."},
  {id:13,cat:"familia",text:"Por mis padres, mis hermanos y mi familia."},
  {id:14,cat:"familia",text:"Por las personas que me quieren y me aportan algo positivo."},
  {id:15,cat:"familia",text:"Por las personas que llegan a mi vida y las oportunidades de amar."},
  {id:16,cat:"abundancia",text:"Por tener un hogar y un lugar donde vivir."},
  {id:17,cat:"abundancia",text:"Por los recursos económicos que tengo actualmente."},
  {id:18,cat:"abundancia",text:"Por mi capacidad de crear negocios y generar riqueza."},
  {id:19,cat:"abundancia",text:"Por las oportunidades profesionales que aparecen."},
  {id:20,cat:"abundancia",text:"Por la libertad de construir la vida que deseo."},
  {id:21,cat:"experiencias",text:"Por poder viajar y conocer nuevos lugares."},
  {id:22,cat:"experiencias",text:"Por disfrutar de la música, los conciertos y el entretenimiento."},
  {id:23,cat:"experiencias",text:"Por poder entrenar, practicar yoga y meditar."},
  {id:24,cat:"experiencias",text:"Por las conversaciones profundas y las nuevas conexiones."},
  {id:25,cat:"experiencias",text:"Por las pequeñas experiencias que hacen extraordinaria la vida."},
  {id:26,cat:"evolucion",text:"Por los errores que me permiten aprender."},
  {id:27,cat:"evolucion",text:"Por los desafíos que me obligan a desarrollar nuevas capacidades."},
  {id:28,cat:"evolucion",text:"Por las creencias limitantes que estoy aprendiendo a cuestionar."},
  {id:29,cat:"evolucion",text:"Por las oportunidades de ayudar a otras personas."},
  {id:30,cat:"evolucion",text:"Por la persona en la que me estoy convirtiendo y todo lo que todavía puedo llegar a ser."}
];
/* ---------- Visualización (Tareas diarias): 5 ejercicios diarios, marcados con check (sin texto libre) ---------- */
var VISUALIZACION_DIARIA_ITEMS = [
  {id:"vidaIdeal", num:1, title:"Visualiza tu vida ideal", desc:"Imagina las experiencias que quieres vivir: familia, pareja, viajes, hogar, aventuras y momentos que deseas disfrutar. ¿Cómo sería mi vida si pudiera vivirla como realmente deseo?", icon:"image", color:"linear-gradient(135deg,#7A3FB0,#C8566F)"},
  {id:"mejorVersion", num:2, title:"Visualiza tu mejor versión", desc:"Imagínate siendo la persona que deseas llegar a ser: mentalidad, carácter, salud, disciplina, valores y nivel de conciencia. ¿Quién soy y cómo me comporto en mi mejor versión?", icon:"sparkles", color:"linear-gradient(135deg,#C8566F,#7A3FB0)"},
  {id:"abundancia", num:3, title:"Visualiza tu abundancia", desc:"Imagina tu prosperidad económica, libertad financiera, proyectos, logros y posibilidades. ¿Qué realidad económica y profesional quiero construir?", icon:"bolt", color:"linear-gradient(135deg,#E0701F,#F5A25D)"},
  {id:"contribucion", num:4, title:"Visualiza tu contribución", desc:"Imagínate ayudando a otras personas, generando oportunidades y dejando una huella positiva en el mundo. ¿Cómo quiero mejorar la vida de los demás?", icon:"heart", color:"linear-gradient(135deg,#0F9B7F,#0B7A64)"},
  {id:"diaIdeal", num:5, title:"Visualiza tu día ideal", desc:"Imagínate viviendo hoy como esa persona: tomando decisiones, superando obstáculos y actuando de acuerdo con tu propósito. ¿Qué haría hoy mi mejor versión para acercarme a esa vida?", icon:"target", color:"linear-gradient(135deg,#7A3FB0,#0F9B7F)"}
];
var PURPOSE_CATS = [
  {id:"experiencias", label:"Experiencias"},
  {id:"crecimiento", label:"Crecimiento"},
  {id:"ayudar_mundo", label:"Contribución"}
];

/* ---------- Programa "Descubre y diseña tu propósito" (pestaña Lecciones de Mi propósito) ---------- */
var PURPOSE_PROGRAM_PHILOSOPHY = [
  {name:"Vishen Lakhiani", desc:"Diseñar conscientemente la vida mediante experiencias, crecimiento y contribución."},
  {name:"Viktor Frankl", desc:"Encontrar significado, responsabilidad y sentido en nuestra existencia."},
  {name:"Aristóteles", desc:"Alcanzar el florecimiento humano mediante virtudes, excelencia y desarrollo del potencial."},
  {name:"Stephen Covey", desc:"Comenzar con el fin en mente y construir una misión personal."},
  {name:"Tony Robbins", desc:"Comprender la importancia del crecimiento y la contribución para alcanzar una vida plena."}
];
var PURPOSE_PROGRAM_METHOD = [
  {title:"Autodescubrimiento", desc:"Entender quién soy, qué me mueve y qué significado quiero darle a mi vida."},
  {title:"Experiencias", desc:"Diseñar la vida que realmente quiero vivir."},
  {title:"Crecimiento y contribución", desc:"Definir en quién quiero convertirme y qué quiero aportar."},
  {title:"Integración", desc:"Construir mi propósito y convertirlo en una guía para mis decisiones."}
];
var PURPOSE_PROGRAM_MODULES = [
  { id:"m1", title:"Autodescubrimiento: comprender quién soy", objetivo:"Dejar de vivir exclusivamente desde las expectativas externas y comenzar a identificar qué es realmente importante para nosotros.", lecciones:[
    { id:"l1", title:"¿Qué significa vivir una vida extraordinaria?", inspiracion:"Vishen Lakhiani, Aristóteles y Viktor Frankl", duracion:"15 minutos",
      conceptos:["La diferencia entre tener éxito y vivir una vida plena.","La diferencia entre perseguir objetivos impuestos y elegir conscientemente cómo vivir.","El concepto de florecimiento humano de Aristóteles.","El significado como motor de la existencia según Frankl."],
      tareas:["¿Qué significa para mí tener una vida extraordinaria?","¿Qué cosas hacen que mi vida tenga verdadero significado?","¿Qué estoy persiguiendo actualmente?","¿Estoy viviendo la vida que deseo o la que otros esperan de mí?","Si mi vida continuara exactamente como está hoy, ¿estaría satisfecho?"],
      resultado:["Define para ti qué es una vida extraordinaria y tienes que estar 100% de acuerdo con esta definición.","Ve a Recursos y comienza a llenar las experiencias, crecimiento y contribución."] },
    { id:"l2", title:"Mi historia: descubrir qué me ha traído hasta aquí", inspiracion:"Viktor Frankl y Stephen Covey", duracion:"15 minutos",
      conceptos:["Nuestra historia personal y cómo influye en nuestras decisiones.","Experiencias que han marcado nuestra identidad.","Momentos de plenitud, superación y transformación.","La capacidad de elegir nuestra respuesta ante las circunstancias."],
      tareas:["Los cinco momentos más felices de mi vida.","Los cinco momentos que más me han transformado.","Las personas que más han influido en mi desarrollo.","Las experiencias que me han hecho sentir más vivo.","Las decisiones de las que más orgulloso estoy.","¿Qué tienen en común esos momentos? ¿Qué revelan sobre lo que realmente valoro?"],
      resultado:"Comienza tu viaje a través del mapa de tu vida. Aprovecha estas preguntas para recordar, explorar y escribir al menos tres experiencias que hayas vivido y que hayan marcado tu historia." },
    { id:"l3", title:"Mis valores y aquello que realmente importa", inspiracion:"Aristóteles y Stephen Covey", duracion:"15 minutos",
      conceptos:["Qué son los valores y por qué orientan nuestras decisiones.","Diferencia entre valores propios y valores heredados.","Las virtudes como expresión de nuestro carácter.","La coherencia entre lo que pensamos, decimos y hacemos.","Aprende a definir las palabras."],
      tareas:["Identifica los tres valores más importantes.","Define qué significa cada uno personalmente.","Evaluar del 1 al 10 cuánto estoy viviendo cada valor actualmente.","Identificar una situación en la que no estoy siendo coherente con alguno de ellos."],
      resultado:"Construir tu propia estructura de valores es fundamental para tu crecimiento personal. Da el primer paso, identifica aquello que realmente importa para ti y comienza a definir los valores que guiarán tu vida." },
    { id:"l4", title:"¿Qué me hace verdaderamente feliz?", inspiracion:"Aristóteles, Tony Robbins y Vishen Lakhiani", duracion:"15 minutos",
      conceptos:["Diferencia entre placer, satisfacción y plenitud.","Necesidades humanas y fuentes de felicidad.","La importancia de las relaciones, la libertad, el aprendizaje y las experiencias.","Reconocer aquello que nos genera energía y entusiasmo."],
      tareas:["Cinco actividades que me hacen perder la noción del tiempo.","Cinco situaciones en las que siento mayor felicidad.","Las personas con las que más disfruto compartir.","Las experiencias que me gustaría repetir.","Aquellas cosas que hago por obligación y que no representan lo que realmente quiero."],
      resultado:"Mapa personal de felicidad, energía y satisfacción." }
  ]},
  { id:"m2", title:"Experiencias: diseñar la vida que quiero vivir", objetivo:"Construir una visión clara de las experiencias que queremos vivir, sin limitarnos a lo que hoy creemos posible.", lecciones:[
    { id:"l5", title:"Diseñar mi vida ideal", inspiracion:"Vishen Lakhiani y Stephen Covey", duracion:"15 minutos",
      conceptos:["La diferencia entre diseñar una vida y perseguir objetivos aislados.","Pensar desde lo que realmente deseamos, no desde las limitaciones actuales.","La importancia de imaginar diferentes dimensiones de nuestra vida.","La visión de largo plazo."],
      tareas:["¿Dónde quiero vivir?","¿Cómo quiero que sea mi día a día?","¿Qué tipo de familia y relaciones quiero construir?","¿Qué experiencias quiero vivir?","¿Qué quiero hacer profesionalmente?","¿Cómo quiero disfrutar mi tiempo libre?","¿Cómo quiero sentirme emocionalmente?"],
      resultado:"Primera descripción de la vida ideal." },
    { id:"l6", title:"Las experiencias que quiero vivir", inspiracion:"Vishen Lakhiani", duracion:"15 minutos",
      conceptos:["Diferencia entre experiencias materiales y experiencias emocionales.","Experiencias individuales y compartidas.","Las experiencias como fuente de significado y recuerdos.","No confundir posesiones con experiencias."],
      tareas:["Definir experiencias de familia y relaciones.","Definir experiencias de amor y pareja.","Definir experiencias de viajes y exploración.","Definir experiencias de aventura y naturaleza.","Definir experiencias de salud, deporte y bienestar.","Definir experiencias de aprendizaje y cultura.","Definir experiencias de desarrollo profesional y empresarial.","Definir experiencias de libertad, ocio y disfrute."],
      resultado:"Catálogo de experiencias vitales." },
    { id:"l7", title:"Mi visión de futuro: cómo quiero que sea mi vida", inspiracion:"Stephen Covey y Vishen Lakhiani", duracion:"15 minutos",
      conceptos:["Pensar a largo plazo.","Visualizar el futuro sin perder conexión con el presente.","Diferenciar sueños de objetivos.","La importancia de construir una visión coherente."],
      tareas:["Describir mi vida dentro de 3 años.","Describir mi vida dentro de 10 años.","Describir mi vida al final de mi existencia."],
      resultado:"Visión de vida a corto, medio y largo plazo." },
    { id:"l8", title:"Priorizar mis experiencias y definir qué es esencial", inspiracion:"Aristóteles, Covey y Lakhiani", duracion:"15 minutos",
      conceptos:["No todas las experiencias tienen la misma importancia.","La diferencia entre deseos superficiales y aspiraciones profundas.","La importancia de elegir conscientemente.","La coherencia entre experiencias y valores."],
      tareas:["Clasificar mis experiencias como esenciales.","Clasificar mis experiencias como importantes.","Clasificar mis experiencias como deseables.","¿Qué experiencias, si no las viviera, sentiría que me faltó algo fundamental en la vida?"],
      resultado:"Lista priorizada de experiencias vitales." }
  ]},
  { id:"m3", title:"Crecimiento y contribución: en quién quiero convertirme y qué quiero aportar", objetivo:"Comprender que una vida extraordinaria no depende únicamente de lo que experimentamos, sino también de quién nos convertimos y de lo que aportamos a los demás.", lecciones:[
    { id:"l9", title:"Mi evolución personal: la persona que quiero ser", inspiracion:"Aristóteles, Vishen Lakhiani y Tony Robbins", duracion:"15 minutos",
      conceptos:["El crecimiento como parte fundamental de una vida plena.","La diferencia entre conseguir objetivos y evolucionar como persona.","El desarrollo integral: cuerpo, mente, emociones y conciencia.","El concepto aristotélico de desarrollar nuestro potencial."],
      tareas:["¿Cómo quiero pensar?","¿Cómo quiero gestionar mis emociones?","¿Cómo quiero relacionarme con los demás?","¿Cómo quiero cuidar mi cuerpo?","¿Qué capacidades quiero desarrollar?","¿Qué nivel de conciencia quiero alcanzar?","¿Cómo quiero comportarme ante las dificultades?"],
      resultado:"Descripción de mi identidad futura." },
    { id:"l10", title:"Mis capacidades, talentos y potencial", inspiracion:"Aristóteles, Tony Robbins y Covey", duracion:"15 minutos",
      conceptos:["Diferencia entre talento, habilidad y potencial.","Identificar nuestras fortalezas.","Reconocer capacidades que todavía no hemos desarrollado.","Convertir el aprendizaje en una práctica permanente."],
      tareas:["Mis cinco mayores fortalezas.","Las capacidades que otras personas reconocen en mí.","Las actividades en las que destaco.","Las habilidades que quiero desarrollar.","Las limitaciones que necesito superar.","Los conocimientos que quiero adquirir.","¿Qué podría llegar a conseguir si desarrollara plenamente mis capacidades?"],
      resultado:"Mapa de fortalezas y oportunidades de crecimiento." },
    { id:"l11", title:"Mi desarrollo: el camino para convertirme en esa persona", inspiracion:"Tony Robbins, Aristóteles y Vishen Lakhiani", duracion:"15 minutos",
      conceptos:["Crecimiento continuo.","Disciplina y consistencia.","Desarrollo intelectual, físico, emocional y espiritual.","La importancia de los hábitos.","La relación entre crecimiento y experiencias deseadas."],
      tareas:["Definir mi evolución en el área física.","Definir mi evolución en el área intelectual.","Definir mi evolución en el área emocional.","Definir mi evolución en el área espiritual y de conciencia.","Definir mi evolución en el área profesional.","Definir mi evolución en el área de relaciones humanas."],
      resultado:"Mapa de crecimiento personal." },
    { id:"l12", title:"Mi contribución: qué quiero aportar al mundo", inspiracion:"Viktor Frankl, Tony Robbins y Vishen Lakhiani", duracion:"15 minutos",
      conceptos:["La contribución como dimensión fundamental del significado.","Diferencia entre éxito individual e impacto colectivo.","La relación entre talentos personales y necesidades del mundo.","La importancia de generar valor para los demás."],
      tareas:["¿Qué problemas del mundo me preocupan?","¿Qué personas o comunidades me gustaría ayudar?","¿Qué injusticias o situaciones me gustaría cambiar?","¿Qué conocimientos o talentos puedo poner al servicio de otros?","¿Qué proyectos me gustaría construir?","¿Cómo puedo mejorar la vida de las personas?","¿Qué quiero dejar como legado?"],
      resultado:"Mapa de contribución personal." }
  ]},
  { id:"m4", title:"Integración: construir mi propósito y vivirlo", objetivo:"Integrar las tres dimensiones, identificar su conexión y construir una declaración de propósito que sirva como guía para nuestra vida.", lecciones:[
    { id:"l13", title:"Encontrar las conexiones: qué une todo lo que quiero vivir", inspiracion:"Vishen Lakhiani, Frankl y Aristóteles", duracion:"15 minutos",
      conceptos:["Identificar patrones comunes.","Reconocer motivaciones profundas.","Conectar experiencias, valores y aspiraciones.","Diferenciar objetivos individuales de los grandes temas que dan coherencia a nuestra vida."],
      tareas:["Los cinco temas que más se repiten en mis experiencias.","Los cinco atributos que más se repiten en mi crecimiento.","Los cinco temas que más se repiten en mi contribución.","Qué conexiones existen entre las tres dimensiones.","Qué elementos parecen representar mi verdadera esencia."],
      resultado:"Mapa de conexiones y motivaciones fundamentales." },
    { id:"l14", title:"Mi declaración de misión personal", inspiracion:"Stephen Covey y Viktor Frankl", duracion:"15 minutos",
      conceptos:["Qué es una declaración de misión personal.","Diferencia entre propósito, misión y objetivos.","La importancia de definir qué representa nuestra existencia.","La responsabilidad de vivir de acuerdo con nuestras convicciones."],
      tareas:["¿Quién soy?","¿Qué representa mi vida?","¿Qué principios orientan mis decisiones?","¿Qué quiero representar para las personas que amo?","¿Qué quiero que permanezca cuando ya no esté?"],
      resultado:"Primera declaración de misión personal." },
    { id:"l15", title:"Construir mi propósito: integrar experiencias, crecimiento y contribución", inspiracion:"Síntesis de todos los pensadores", duracion:"15 minutos",
      conceptos:["Cómo conectar las tres dimensiones.","Cómo encontrar una dirección común.","Cómo evitar que el propósito sea solamente una lista de deseos.","Cómo formular una declaración auténtica, personal y coherente."],
      tareas:["Completar: «Quiero vivir…» (las experiencias que dan sentido a mi existencia).","Completar: «Quiero convertirme en…» (la persona que deseo ser y desarrollar).","Completar: «Quiero contribuir a…» (el impacto que quiero generar en el mundo).","Redactar la declaración integrada completa."],
      resultado:"Primera versión completa del propósito personal." },
    { id:"l16", title:"Vivir mi propósito: transformar la visión en decisiones", inspiracion:"Stephen Covey, Tony Robbins y Aristóteles", duracion:"15 minutos",
      conceptos:["El propósito como brújula de decisiones.","Diferencia entre intención y acción.","Cómo convertir la visión en comportamientos concretos.","La importancia de revisar y evolucionar.","Coherencia entre propósito y vida cotidiana."],
      tareas:["¿Qué tres cambios debo hacer en mi vida actual?","¿Qué debo dejar de hacer?","¿Qué debo comenzar a hacer?","¿Qué hábitos me acercan a mi propósito?","¿Qué decisiones debo tomar durante los próximos 90 días?","¿Cómo evaluaré si estoy viviendo de acuerdo con mi propósito?"],
      resultado:"Plan de acción de 90 días y compromiso personal." }
  ]}
];
/* Lista plana de las 16 lecciones en orden, para la navegación Anterior/Siguiente y para
   ubicar a qué módulo pertenece una lección dada sin recorrer PURPOSE_PROGRAM_MODULES cada vez. */
var PURPOSE_PROGRAM_LESSONS_FLAT = [];
var PURPOSE_PROGRAM_LESSON_MODULE = {};
PURPOSE_PROGRAM_MODULES.forEach(function(m){
  m.lecciones.forEach(function(l){
    PURPOSE_PROGRAM_LESSONS_FLAT.push(l);
    PURPOSE_PROGRAM_LESSON_MODULE[l.id] = m.id;
  });
});
/* "Conoce más" — notas de profundización por lección, indexadas por posición dentro de
   lesson.conceptos (0-based). Solo los conceptos con una nota aquí muestran el botón "Conoce
   más" en pantalla; el resto de conceptos se listan igual, sin botón, hasta tener su texto. */
var PURPOSE_CONCEPT_NOTES = {
  l1: {
    0: '<p>Para Lakhiani, mucha gente tiene éxito y aun así no se siente plena, porque persigue las metas equivocadas. Sus ideas principales, sobre todo en <em>El código de las mentes extraordinarias</em>:</p>'+
      '<ul style="margin:0;padding-left:18px;">'+
        '<li style="margin-bottom:6px;"><strong>Metas de medio y metas de fin.</strong> Las metas de medio son ganar más dinero, conseguir un título, un ascenso, una casa más grande — caminos hacia algo. Las metas de fin son lo que de verdad quieres sentir y vivir, como libertad, amor, alegría, paz o aventura. El error es confundir el camino con el destino: puedes alcanzar todas tus metas de medio y sentirte vacío.</li>'+
        '<li style="margin-bottom:6px;"><strong>Las "reglas absurdas".</strong> Lakhiani las llama brules (bullshit rules): normas heredadas que nadie cuestiona — "tienes que ir a la universidad", "el éxito es tener mucho dinero", "primero sufre y luego disfruta". Muchas personas viven persiguiendo el éxito que otros les enseñaron a querer.</li>'+
        '<li style="margin-bottom:6px;"><strong>Las 3 preguntas importantes</strong> para encontrar tus metas de fin: Experiencias (¿qué quiero vivir?), Crecimiento (¿en quién quiero convertirme?) y Contribución (¿qué quiero aportar al mundo?).</li>'+
        '<li><strong>Ser feliz ahora mientras persigues tu visión.</strong> No hay que esperar a "llegar" para estar bien. La clave es combinar felicidad en el presente con una gran visión de futuro: si solo tienes visión, vives estresado; si solo tienes felicidad, te estancas.</li>'+
      '</ul>'+
      '<p style="margin:12px 0 0;"><strong>En una frase:</strong> tener éxito es conseguir lo que te dijeron que debías querer. Vivir una vida plena es saber qué quieres sentir, vivir, ser y aportar, y disfrutar el camino mientras vas hacia ello.</p>',
    1: '<p>La idea central: muchas personas viven en "piloto automático", persiguiendo metas que les impusieron otros — la familia, la sociedad, las redes, la cultura. Vivir de verdad empieza cuando te detienes, te preguntas qué quieres tú y eliges conscientemente.</p>'+
      '<p style="margin:12px 0 4px;font-weight:700;">Objetivos impuestos y vida elegida</p>'+
      '<table style="width:100%;border-collapse:collapse;font-size:12.5px;margin-bottom:10px;">'+
        '<tr><td style="padding:5px 8px 5px 0;border-bottom:1px solid var(--border);font-weight:700;">Objetivos impuestos</td><td style="padding:5px 0;border-bottom:1px solid var(--border);font-weight:700;">Vida elegida conscientemente</td></tr>'+
        '<tr><td style="padding:5px 8px 5px 0;border-bottom:1px solid var(--border);">"Debo tener esto"</td><td style="padding:5px 0;border-bottom:1px solid var(--border);">"Quiero vivir esto"</td></tr>'+
        '<tr><td style="padding:5px 8px 5px 0;border-bottom:1px solid var(--border);">Vienen de fuera (familia, sociedad, redes)</td><td style="padding:5px 0;border-bottom:1px solid var(--border);">Nacen de tus valores</td></tr>'+
        '<tr><td style="padding:5px 8px 5px 0;border-bottom:1px solid var(--border);">Se miden por lo que tienes</td><td style="padding:5px 0;border-bottom:1px solid var(--border);">Se miden por quién eres y cómo vives</td></tr>'+
        '<tr><td style="padding:5px 8px 5px 0;border-bottom:1px solid var(--border);">Al conseguirlos, a menudo te sientes vacío</td><td style="padding:5px 0;border-bottom:1px solid var(--border);">El camino ya te llena</td></tr>'+
        '<tr><td style="padding:5px 8px 5px 0;">Reaccionas a lo que pasa</td><td style="padding:5px 0;">Eliges cómo responder</td></tr>'+
      '</table>'+
      '<p style="margin:12px 0 4px;font-weight:700;">Lo que aporta cada autor</p>'+
      '<ul style="margin:0;padding-left:18px;">'+
        '<li style="margin-bottom:6px;"><strong>Vishen Lakhiani: cuestiona las reglas.</strong> Muchas metas son "reglas absurdas" heredadas que nadie se paró a revisar. Pregúntate si lo quieres tú o te enseñaron a quererlo. Distingue el medio (dinero, títulos) del fin (lo que quieres sentir y vivir).</li>'+
        '<li style="margin-bottom:6px;"><strong>Aristóteles: conviértete en quien quieres ser.</strong> La felicidad no está en tener cosas, sino en desarrollar lo mejor de ti con hábitos diarios. Elegir cómo vivir es elegir qué virtudes vas a entrenar cada día.</li>'+
        '<li><strong>Viktor Frankl: elige tu respuesta.</strong> Aunque no controles lo que te pasa, siempre puedes elegir tu actitud. Y una vida plena no se busca para uno mismo: llega cuando te entregas a algo o a alguien con sentido.</li>'+
      '</ul>',
    2: '<p>Aristóteles decía que la felicidad no es sentirse bien un rato, sino llegar a ser la mejor versión de ti mismo.</p>'+
      '<p style="margin:12px 0 4px;font-weight:700;">Él lo explicaba así</p>'+
      '<ul style="margin:0;padding-left:18px;">'+
        '<li style="margin-bottom:6px;"><strong>Todo tiene una función.</strong> Un buen cuchillo corta bien y un buen corredor corre bien. Lo que hace especial al ser humano es pensar y elegir, así que una persona florece cuando piensa bien y actúa bien.</li>'+
        '<li style="margin-bottom:6px;"><strong>Las virtudes se entrenan.</strong> Nadie nace valiente, paciente o generoso. Te vuelves valiente haciendo cosas valientes y constante siendo constante. Como el gimnasio, pero con el carácter.</li>'+
        '<li style="margin-bottom:6px;"><strong>Ni mucho ni poco.</strong> La virtud está en el punto justo. Si te falta valor, eres cobarde. Si te pasas, eres imprudente. Lo bueno está en medio.</li>'+
        '<li style="margin-bottom:6px;"><strong>Es un camino, no un momento.</strong> Un buen día no te hace feliz. Lo que cuenta es cómo vives en conjunto: "una golondrina no hace verano".</li>'+
        '<li><strong>No se florece solo.</strong> Necesitas buenos amigos, salud y una comunidad. Somos seres sociales.</li>'+
      '</ul>'+
      '<p style="margin:12px 0 0;"><strong>En una frase:</strong> la felicidad es lo que pasa cuando, día tras día, te esfuerzas por ser una buena persona y hacer bien lo que haces.</p>',
    3: '<p>Para Viktor Frankl, la <strong>voluntad de sentido</strong> es la motivación más básica del ser humano. Va por delante del placer, que era la apuesta de Freud, y del poder, que era la de Adler. Frankl lo comprobó en primera persona en Auschwitz y Dachau: los prisioneros que tenían un "para qué" (un hijo que los esperaba, una obra por terminar, una persona a la que amar) aguantaban mejor que los que lo habían perdido. Él lo resumía con la frase de Nietzsche: "Quien tiene un porqué para vivir puede soportar casi cualquier cómo".</p>'+
      '<p style="margin:12px 0 4px;font-weight:700;">Las ideas clave</p>'+
      '<ul style="margin:0;padding-left:18px;">'+
        '<li style="margin-bottom:6px;"><strong>El sentido se descubre, no se inventa.</strong> Cada situación trae una pregunta concreta, y es la vida la que nos la plantea. La tarea de cada uno es responderla con sus actos.</li>'+
        '<li style="margin-bottom:6px;"><strong>Tres caminos hacia el sentido:</strong> crear o hacer algo, como un trabajo o una obra (valores de creación); vivir algo o amar a alguien, ya sea la belleza, la verdad o una persona (valores de experiencia); y la actitud ante el sufrimiento inevitable — cuando no se puede cambiar la situación, queda la opción de cambiarse a uno mismo (valores de actitud).</li>'+
        '<li style="margin-bottom:6px;"><strong>La última libertad humana.</strong> Te lo pueden quitar todo menos la libertad de elegir tu actitud ante las circunstancias. Entre el estímulo y la respuesta hay un espacio, y ahí está nuestro poder.</li>'+
        '<li style="margin-bottom:6px;"><strong>Vacío existencial.</strong> Cuando falta el sentido aparecen el aburrimiento, la apatía y las conductas de compensación: adicciones, consumo, búsqueda de placer o de poder. Frankl lo veía como la "neurosis colectiva" de su tiempo.</li>'+
        '<li style="margin-bottom:6px;"><strong>Autotrascendencia.</strong> La felicidad no se puede perseguir de forma directa. Llega como consecuencia de dedicarse a algo o a alguien más allá de uno mismo.</li>'+
        '<li><strong>Responsabilidad.</strong> La libertad sin responsabilidad degenera en arbitrariedad. Por eso Frankl proponía levantar una "Estatua de la Responsabilidad" en la costa oeste de EE. UU., como complemento de la Estatua de la Libertad.</li>'+
      '</ul>'
  },
  l2: {
    0: '<p>Stephen Covey, en <em>Los 7 hábitos de la gente altamente efectiva</em>, distingue entre el "guion" que heredamos de nuestra crianza y cultura, y la capacidad de reescribirlo de forma consciente. Buena parte de lo que hoy consideramos "nuestras" decisiones responde en realidad a patrones aprendidos en la infancia —sobre el dinero, el trabajo, el amor o el riesgo— que nunca examinamos directamente. Revisar la propia historia no es un ejercicio nostálgico: es identificar qué guiones siguen operando sin tu consentimiento explícito.</p>',
    1: '<p>Para Viktor Frankl, no son los acontecimientos en sí los que nos definen, sino el sentido que les atribuimos. Dos personas pueden vivir la misma pérdida y salir de ella con lecturas radicalmente distintas sobre quiénes son. Por eso, al revisar las experiencias que marcaron tu identidad, la pregunta relevante no es solo "qué pasó", sino "qué historia me he contado sobre lo que pasó, y si esa historia sigue sirviéndome".</p>',
    2: '<p>Covey insiste en que los momentos de mayor crecimiento rara vez ocurren en la comodidad: normalmente surgen cuando superamos una dificultad real o atravesamos un cambio que no elegimos. Identificar estos momentos —no solo los logros visibles, sino los procesos internos de superación— revela qué condiciones (reto, apoyo, sentido) tienden a producir tu mejor versión, información que puedes usar deliberadamente en el presente.</p>',
    3: '<p>Frankl formuló esta idea desde la experiencia límite de los campos de concentración: entre el estímulo y la respuesta existe un espacio de libertad que nadie puede arrebatarte, por más que controle las circunstancias externas. Covey retoma esta idea como el primer hábito, "Sé proactivo": la diferencia entre las personas reactivas y proactivas no está en lo que les sucede, sino en que las segundas reconocen y ejercen ese espacio de elección incluso en condiciones adversas.</p>'
  },
  l3: {
    0: '<p>Los valores no son ideas abstractas sobre lo que "está bien", sino los criterios reales que usas, consciente o inconscientemente, para decidir entre alternativas. Covey distingue los valores de los principios: los valores son subjetivos (lo que cada persona considera importante), mientras que los principios —como la honestidad o la justicia— operan como leyes naturales que producen consecuencias predecibles independientemente de si los reconocemos. Vivir con valores claros reduce la fricción interna de decidir una y otra vez lo mismo desde cero.</p>',
    1: '<p>Buena parte de los valores que defendemos como "nuestros" fueron instalados sin revisión por la familia, la religión, la cultura o el grupo social al que pertenecemos. Esto no los hace automáticamente falsos, pero sí indica que nunca pasaron por el filtro de tu propio juicio. La pregunta que propone Covey es simple pero incómoda: si pudieras elegir tus valores desde cero, hoy, con la información que tienes, ¿elegirías exactamente los mismos?</p>',
    2: '<p>Para Aristóteles, las virtudes —coraje, templanza, generosidad, justicia— no son reglas externas que se obedecen, sino rasgos de carácter que se forman mediante la repetición de actos virtuosos, igual que un músico se forma tocando. Un valor que no se traduce en comportamientos repetidos sigue siendo una idea; se convierte en virtud, y por tanto en parte de tu carácter, solo cuando lo practicas de forma consistente, especialmente cuando resulta incómodo.</p>',
    3: '<p>La incoherencia entre valores declarados y comportamiento real es, según Covey, la principal fuente de falta de confianza en uno mismo —lo que llama la "cuenta bancaria personal". Cada vez que actúas en contra de un valor que dices sostener, retiras de esa cuenta; cada vez que actúas de acuerdo con él, depositas. Aristóteles añadiría que esta coherencia no se logra de golpe: se construye hábito a hábito, decisión a decisión, hasta que actuar según el valor deja de requerir esfuerzo consciente.</p>',
    4: '<p>Cuando definas un valor, asegúrate de que su significado sea claro, concreto y comprensible para ti. No basta con escribir una palabra como «tranquilidad» y definirla como «paz», porque eso solo sustituye un concepto por otro sin explicar realmente su significado.</p>'+
      '<p>Tu definición debe ir más allá de las palabras: debe explicar qué significa ese valor en tu vida, cómo se manifiesta en tus pensamientos y comportamientos y qué implica vivir de acuerdo con él.</p>'+
      '<p style="margin:0;">Una buena definición es aquella que no deja dudas, no necesita recurrir a otros conceptos abstractos y no genera nuevas preguntas. Tu cerebro debe poder comprender exactamente qué significa ese valor y cómo aplicarlo en tu vida.</p>'
  },
  l4: {
    0: '<p>Aristóteles ya distinguía la vida hedonista (orientada al placer inmediato) de la vida eudaimónica (orientada al florecimiento y el desarrollo del potencial). El placer es momentáneo y no deja huella duradera; la satisfacción aparece cuando logras algo que te exigió esfuerzo; la plenitud —eudaimonía— surge de vivir de forma coherente con quien quieres ser, independientemente de si cada momento resulta agradable. Confundir las tres lleva a perseguir placer creyendo que se busca plenitud.</p>',
    1: '<p>Tony Robbins propone que todo comportamiento humano busca satisfacer seis necesidades: certeza, variedad, significación, conexión/amor, crecimiento y contribución. Las primeras cuatro pueden satisfacerse de formas constructivas o destructivas (la significación, por ejemplo, se puede buscar logrando algo valioso o generando conflicto para llamar la atención); las dos últimas —crecimiento y contribución— son, para Robbins, las que producen una realización más duradera. Identificar qué necesidades estás priorizando, y cómo las estás satisfaciendo, explica buena parte de tus patrones de comportamiento.</p>',
    2: '<p>Vishen Lakhiani enmarca la felicidad dentro de sus "metas de fin": estados que queremos sentir —libertad, amor, alegría, paz, aventura— en lugar de posesiones o logros que son solo medios. Las relaciones, el aprendizaje continuo y las experiencias vividas suelen producir estos estados de forma más confiable que la acumulación material, precisamente porque generan sentido y conexión en el presente, no solo expectativa de un bienestar futuro que nunca termina de llegar.</p>',
    3: '<p>Las actividades que te hacen "perder la noción del tiempo" —lo que la psicología llama estado de flujo— son una de las señales más fiables de alineación entre lo que haces y quién eres, más confiable incluso que el análisis racional de qué "deberías" disfrutar. Prestar atención sistemática a qué te genera energía, en lugar de solo a qué te produce agotamiento, es una forma práctica de descubrir prioridades que de otro modo permanecerían implícitas.</p>'
  },
  l5: {
    0: '<p>Perseguir objetivos sueltos —un ascenso, un viaje, un título— sin un diseño de conjunto puede llevarte a acumular logros que no construyen la vida que realmente quieres, simplemente porque nunca definiste cómo se articulan entre sí. Lakhiani plantea que diseñar una vida implica decidir primero qué quieres sentir y vivir en su totalidad, y solo después elegir los objetivos concretos que te acercan a ese diseño, en lugar de dejar que los objetivos aislados definan por defecto cómo termina viéndose tu vida.</p>',
    1: '<p>Es habitual diseñar el futuro a partir de lo que parece "realista" según los recursos, el tiempo o las circunstancias actuales —lo que limita la visión antes de haberla formulado siquiera. Lakhiani propone invertir el orden: primero definir sin restricciones qué vida quieres vivir, y solo después razonar cómo conseguirla. Las limitaciones reales no desaparecen, pero dejan de actuar como filtro invisible que recorta la visión antes de que exista.</p>',
    2: '<p>Una visión incompleta de vida ideal suele enfocarse en una sola dimensión —casi siempre la profesional o la económica— dejando fuera la familia, la salud, las relaciones, el tiempo libre o el crecimiento personal. Covey advierte que el éxito en un área no compensa el vacío en otra: una vida "ideal" diseñada de forma parcial tiende a generar, tarde o temprano, la sensación de haber triunfado en lo equivocado.</p>',
    3: '<p>Covey resume su segundo hábito como "empezar con el fin en mente": antes de actuar, conviene tener una imagen clara de hacia dónde se dirige cada decisión cotidiana. Sin una visión de largo plazo, las decisiones del día a día se toman reaccionando a lo urgente, no avanzando hacia lo importante —y es fácil pasar años ocupado sin acercarse realmente a la vida que se quiere construir.</p>'
  },
  l6: {
    0: '<p>Lakhiani distingue las metas de medio —dinero, posesiones, títulos— de las metas de fin, que son los estados emocionales que en realidad perseguimos cuando queremos esas cosas: libertad, seguridad, conexión, asombro. Una experiencia material (comprar una casa) puede o no producir la experiencia emocional que se esperaba (sentirse en paz). Diseñar experiencias deliberadamente desde el estado emocional que buscan, en lugar de desde el objeto que se cree que lo produce, reduce la probabilidad de alcanzar la meta y sentir que "no era eso".</p>',
    1: '<p>No todas las experiencias significativas se viven igual en soledad que en compañía: un mismo viaje puede ser una experiencia de introspección si se hace solo, o una experiencia de vínculo si se comparte. Ser explícito sobre qué experiencias quieres vivir solo y cuáles quieres vivir con otros —y con quién específicamente— evita diseñar una vida ideal genérica que en la práctica no reconoce qué papel juegan las relaciones en tu bienestar.</p>',
    2: '<p>La investigación sobre bienestar muestra de forma consistente que las experiencias generan más satisfacción duradera que las posesiones materiales, en parte porque se convierten en recuerdos e historias que sigues "consumiendo" emocionalmente mucho después de haber terminado, mientras que las posesiones se adaptan rápidamente a la nueva normalidad y dejan de producir el mismo efecto.</p>',
    3: '<p>Es fácil etiquetar como "experiencia" lo que en realidad es una posesión disfrazada: un coche de lujo puede presentarse como "la experiencia de conducir", pero si lo que realmente se busca es la emoción de la primera semana, se trata de una posesión con una experiencia de consumo adosada, no de una experiencia en sí. Lakhiani invita a preguntarse, ante cada deseo, si lo que se anhela es el objeto o el estado que se cree que ese objeto va a producir.</p>'
  },
  l7: {
    0: '<p>La mayoría de las decisiones cotidianas se evalúan por su efecto inmediato, no por su contribución a una visión a varios años. Covey plantea que esto invierte el orden correcto: primero se define la visión de largo plazo y después se usa esa visión como criterio para decidir qué hacer hoy, en lugar de que la suma de decisiones de corto plazo termine definiendo, sin haberlo decidido, el rumbo de largo plazo.</p>',
    1: '<p>Lakhiani advierte sobre el riesgo de vivir permanentemente proyectado hacia un futuro mejor sin disfrutar el presente —lo que él llama perder el "Blissipline", la disciplina de la dicha cotidiana. Una visión de futuro útil no sustituye el bienestar presente; lo complementa: te da dirección sin convertir el ahora en un simple medio desechable para llegar a otro lugar.</p>',
    2: '<p>Un sueño describe un estado deseado sin condiciones concretas de cumplimiento ("quiero ser feliz"); un objetivo lo traduce en algo verificable, con plazo y criterios de éxito ("quiero dedicar una hora diaria a algo que disfrute, a partir de este mes"). Sin esta traducción, la visión de futuro permanece como aspiración difusa que nunca se convierte en comportamiento concreto, precisamente porque no hay manera de saber si se está avanzando hacia ella o no.</p>',
    3: '<p>Una visión de futuro formada por piezas que se contradicen entre sí —por ejemplo, aspirar simultáneamente a una dedicación profesional máxima y a una disponibilidad familiar total sin ningún tipo de renuncia— genera frustración crónica, porque ninguna decisión real puede satisfacer ambas exigencias a la vez. Construir una visión coherente implica reconocer tensiones entre dimensiones de vida y decidir deliberadamente cómo se van a equilibrar, en lugar de evitarlas.</p>'
  },
  l8: {
    0: '<p>Covey introduce la matriz de lo urgente/importante para decisiones cotidianas, pero el mismo principio aplica a las experiencias de vida: no todo lo que se desea vivir tiene el mismo peso en la construcción de una vida con sentido. Tratar todas las experiencias deseadas como igualmente prioritarias —sin jerarquía— equivale, en la práctica, a no tener ninguna prioridad real.</p>',
    1: '<p>Aristóteles distinguía los placeres superficiales de los bienes que contribuyen al florecimiento humano completo. Un deseo superficial suele originarse en una comparación social o en un impulso puntual, y pierde fuerza rápidamente una vez satisfecho; una aspiración profunda persiste en el tiempo y conecta con valores más estables. Distinguir ambos tipos antes de priorizar evita construir una vida ideal centrada en deseos que, al cumplirse, no producen la satisfacción esperada.</p>',
    2: '<p>Lakhiani recuerda que muchas prioridades de vida nunca fueron elegidas: se heredaron de "brules" (reglas absurdas) sobre qué debería importar más. Priorizar conscientemente implica revisar cada experiencia candidata y preguntarse si ocupa ese lugar porque realmente lo mereces para ti, o porque nunca se cuestionó el orden que otros establecieron.</p>',
    3: '<p>Una lista de experiencias prioritarias que no se deriva de los valores identificados previamente corre el riesgo de ser solo una colección de deseos atractivos pero desconectados entre sí. Covey insiste en que la priorización efectiva siempre parte de los principios y valores ya definidos: si una experiencia deseada no se conecta con ningún valor fundamental, vale la pena preguntarse por qué ocupa un lugar tan alto en la lista.</p>'
  },
  l9: {
    0: '<p>Robbins sitúa el crecimiento como una de las seis necesidades humanas fundamentales, y advierte que una vida sin crecimiento, incluso si es cómoda y segura, tiende a generar estancamiento emocional. Aristóteles lo formula de otro modo: el ser humano florece desarrollando su potencial, no simplemente manteniendo lo ya alcanzado. Ambos coinciden en que detener el crecimiento, aunque reduzca el esfuerzo a corto plazo, tiene un costo invisible en la sensación de vitalidad.</p>',
    1: '<p>Es posible acumular logros externos —ascensos, títulos, reconocimientos— sin que la persona que los consigue cambie internamente en absoluto. Lakhiani distingue el crecimiento como acumulación de metas del crecimiento como transformación de quién eres: la primera añade líneas al currículum, la segunda cambia cómo piensas, sientes y te relacionas. Solo la segunda produce la sensación duradera de evolución personal.</p>',
    2: '<p>Un desarrollo centrado en una sola dimensión —por ejemplo, solo intelectual o solo físico— deja descompensadas las demás, y esa descompensación suele manifestarse tarde o temprano como malestar en el área descuidada. Pensar el crecimiento como un proceso integral, que incluye cuerpo, mente, emociones y nivel de conciencia, evita construir una versión de uno mismo desarrollada solo a medias.</p>',
    3: '<p>Para Aristóteles, cada ser tiene una función propia (<em>ergon</em>) que le es específica, y el florecimiento consiste en desempeñarla con excelencia. Trasladado a la persona, esto significa que el crecimiento no es simplemente "mejorar en general", sino identificar las capacidades distintivas propias y llevarlas a su mejor expresión posible, en lugar de medirse exclusivamente contra un estándar genérico de éxito.</p>'
  },
  l10: {
    0: '<p>El talento es una predisposición natural que facilita aprender algo con menos esfuerzo que el promedio; la habilidad es la competencia ya desarrollada mediante práctica, con o sin talento previo; el potencial es la capacidad de llegar a desarrollar una habilidad que todavía no existe. Confundir estos tres conceptos lleva a dos errores opuestos: descartar áreas donde no hay talento evidente (ignorando que la habilidad se construye), o sobrevalorar talentos naturales que nunca se convirtieron en habilidad real por falta de práctica.</p>',
    1: '<p>Las fortalezas suelen ser menos visibles para quien las posee que para quienes lo rodean, precisamente porque lo que resulta natural pasa desapercibido como mérito propio. Covey recomienda contrastar la propia percepción con la retroalimentación de personas de confianza, ya que la brecha entre cómo te ves y cómo te ven suele señalar fortalezas reales que has normalizado hasta volverlas invisibles para ti mismo.</p>',
    2: '<p>Robbins sostiene que la mayoría de las personas usa solo una fracción de su capacidad real, no por falta de potencial sino por falta de exposición a contextos que la exijan. Identificar capacidades no desarrolladas requiere mirar más allá de lo que ya haces bien y preguntarte en qué situaciones —nunca probadas— podrías sorprenderte si te exigieras más de lo habitual.</p>',
    3: '<p>Aristóteles insistía en que ninguna virtud ni capacidad se adquiere de una vez: se cultiva mediante la repetición sostenida, de la misma manera en que un atleta no se forma en una sola sesión de entrenamiento. Tratar el aprendizaje como un evento puntual (un curso, un libro) en lugar de como una práctica continua es la razón más común por la que el potencial identificado nunca llega a convertirse en capacidad real.</p>'
  },
  l11: {
    0: '<p>Robbins utiliza la frase "si no estás creciendo, estás muriendo" para subrayar que el estancamiento no es un estado neutro, sino una forma lenta de deterioro vital. El crecimiento continuo no requiere cambios dramáticos constantes: basta con sostener, de forma sistemática, pequeños avances que se acumulan en el tiempo.</p>',
    1: '<p>Aristóteles recuerda que la virtud se adquiere por repetición, no por intensidad puntual: un solo acto de coraje no hace a alguien valiente, igual que un solo día de disciplina no transforma un hábito. La consistencia moderada y sostenida en el tiempo produce más cambio real que los esfuerzos intensos pero esporádicos, porque es la repetición, no la intensidad aislada, la que esculpe el carácter.</p>',
    2: '<p>Pensar el desarrollo personal como un proceso con varias dimensiones simultáneas —no solo intelectual o profesional— evita que el crecimiento en un área oculte el abandono de otra. Lakhiani encuadra esto dentro de lo que llama "crecimiento", una de sus tres metas de fin: no basta con avanzar en una sola dirección si eso implica detenerse por completo en las demás.</p>',
    3: '<p>Para Aristóteles, el carácter es, literalmente, la suma de los hábitos practicados: "somos lo que hacemos repetidamente". Un plan de desarrollo que depende de la fuerza de voluntad momento a momento es frágil; un plan construido sobre hábitos automatizados sostiene el crecimiento incluso en los días de menor motivación.</p>',
    4: '<p>Muchas de las experiencias que se quieren vivir —un viaje exigente, un proyecto ambicioso, una relación profunda— requieren haber desarrollado antes ciertas capacidades (resistencia, comunicación, autoconocimiento) para poder disfrutarlas plenamente. El crecimiento, en este sentido, no es un objetivo paralelo a las experiencias deseadas: es con frecuencia la condición que las hace posibles.</p>'
  },
  l12: {
    0: '<p>Frankl identificaba la autotrascendencia —dedicarse a algo o a alguien más allá de uno mismo— como una de las vías más confiables hacia una vida con sentido, precisamente porque el sentido no se obtiene buscándolo directamente dentro de uno mismo, sino como consecuencia de entregarse a algo externo. Robbins coincide al situar la contribución como la sexta necesidad humana, la que con mayor frecuencia produce realización duradera frente a la simple satisfacción de necesidades más inmediatas.</p>',
    1: '<p>El éxito individual se mide por lo que uno consigue para sí mismo; el impacto colectivo se mide por lo que cambia en la vida de otros como resultado de lo que uno hace. Es posible tener un éxito individual considerable sin generar ningún impacto colectivo, y viceversa. Lakhiani advierte que perseguir solo el primero, sin conexión con el segundo, suele dejar una sensación de vacío incluso cuando los indicadores externos de éxito son altos.</p>',
    2: '<p>La contribución más sostenible suele aparecer en la intersección entre lo que una persona hace bien (o puede desarrollar) y un problema o necesidad real que existe fuera de ella. Contribuir sin conectar con un talento propio tiende a agotar; desarrollar talentos sin dirigirlos a ninguna necesidad externa tiende a sentirse estéril. Identificar esa intersección es el núcleo de una contribución que se pueda sostener en el tiempo sin desgastarse.</p>',
    3: '<p>Frankl señalaba que preguntarse directamente "¿qué le da sentido a mi vida?" rara vez produce una respuesta útil; el sentido aparece como efecto secundario de responder a lo que la vida —y las personas que te rodean— te están pidiendo en cada momento. Generar valor real para otros, más que la introspección aislada, suele ser el camino más directo hacia experimentar ese sentido.</p>'
  },
  l13: {
    0: '<p>Después de explorar por separado experiencias, crecimiento y contribución, suelen aparecer temas que se repiten en las tres dimensiones sin que se hayan buscado deliberadamente —por ejemplo, una orientación recurrente hacia la creatividad, el cuidado de otros o la exploración de lo desconocido. Identificar estos patrones comunes es el primer paso para pasar de tres listas independientes a una dirección de vida integrada.</p>',
    1: '<p>Detrás de deseos aparentemente distintos —viajar, aprender un idioma, liderar un proyecto— suele haber un número reducido de motivaciones profundas que los explican a todos: la necesidad de libertad, de reconocimiento, de conexión o de dominio, por ejemplo. Preguntarse "¿por qué quiero esto, y por qué quiero eso que creo que esto me va a dar?" de forma repetida suele llevar, en pocos pasos, a esa motivación de fondo.</p>',
    2: '<p>Las experiencias que se quieren vivir, los valores que se han identificado y las aspiraciones de contribución no deberían ser tres listas aisladas: lo esperable es que las experiencias más deseadas reflejen los valores más importantes, y que la contribución que se quiere hacer se apoye en esos mismos valores. Cuando una experiencia deseada no conecta con ningún valor declarado, vale la pena revisar si realmente es prioritaria o si responde a otra cosa.</p>',
    3: '<p>Un objetivo individual (aprender a tocar un instrumento, cambiar de ciudad) tiene un alcance limitado y un final definido; un gran tema de vida (la creatividad, la libertad, el cuidado de la comunidad) es más amplio y puede expresarse en múltiples objetivos distintos a lo largo del tiempo. Aristóteles distinguía entre los bienes instrumentales, que sirven a otra cosa, y los bienes finales, que se buscan por sí mismos: los grandes temas de vida funcionan como esos bienes finales que dan sentido a los objetivos instrumentales que los sirven.</p>'
  },
  l14: {
    0: '<p>Covey define la declaración de misión personal como un documento —no necesariamente largo ni solemne— que articula de forma explícita qué quieres ser y hacer, y en qué valores o principios se basa esa visión. Funciona como una constitución personal: un punto de referencia estable frente al cual evaluar decisiones importantes, en lugar de decidir cada vez desde cero o bajo la presión del momento.</p>',
    1: '<p>El propósito es la razón de fondo, amplia y relativamente estable, por la que se hace algo; la misión es su traducción en una declaración concreta que orienta decisiones; los objetivos son los pasos medibles, con plazo, que se derivan de esa misión. Confundir los tres niveles —tratar un objetivo como si fuera el propósito mismo, por ejemplo— hace que perder un objetivo concreto se sienta como perder el sentido completo de la vida.</p>',
    2: '<p>Frankl observaba que muchas personas viven sin haberse preguntado jamás, de forma explícita, qué quieren que su existencia represente —y descubren la pregunta solo en crisis, cuando ya es más difícil responderla con calma. Definir esto de forma anticipada, mientras hay margen para explorar sin presión, da una base más sólida para las decisiones que inevitablemente llegarán bajo presión más adelante.</p>',
    3: '<p>Una declaración de misión que no se traduce en comportamiento cotidiano es, en la práctica, solo una aspiración decorativa. Frankl ligaba la libertad de elegir el propio sentido con la responsabilidad de actuar en consecuencia: proponía complementar la "Estatua de la Libertad" con una "Estatua de la Responsabilidad", recordando que definir una misión personal compromete a vivir de acuerdo con ella, no solo a redactarla.</p>'
  },
  l15: {
    0: '<p>Experiencias, crecimiento y contribución no deberían funcionar como tres compartimentos separados, sino como tres expresiones de una misma dirección de vida. Lakhiani propone justamente estas tres preguntas como las "3 preguntas más importantes"; la integración ocurre cuando la respuesta a cada una refuerza a las otras dos, en lugar de competir por el tiempo y la energía disponibles.</p>',
    1: '<p>La dirección común no suele aparecer como una frase perfecta descubierta de golpe, sino como el resultado de revisar varias veces las conexiones y patrones ya identificados hasta que algo se repite con suficiente consistencia como para reconocerlo como núcleo. Forzar una formulación brillante antes de tiempo suele producir declaraciones vacías que sonaban bien pero no orientan ninguna decisión real.</p>',
    2: '<p>Una lista de deseos describe qué se quiere tener o conseguir; un propósito describe quién se quiere ser y qué se quiere aportar, independientemente de las circunstancias externas. La diferencia práctica es que una lista de deseos pierde sentido si las circunstancias cambian, mientras que un propósito bien formulado sigue orientando decisiones incluso cuando los deseos concretos ya no son alcanzables en su forma original.</p>',
    3: '<p>Una declaración de propósito prestada —copiada de otra persona o inspirada en una frase atractiva pero genérica— rara vez sostiene su función orientadora en el tiempo, porque no nace de tu propia historia, valores y motivaciones. Covey insiste en que el valor de la declaración está menos en su redacción final que en el proceso honesto de llegar a ella; por eso conviene revisarla y ajustarla con el tiempo, en lugar de tratarla como un texto definitivo e inamovible.</p>'
  },
  l16: {
    0: '<p>Una brújula no decide el camino por ti, pero te permite saber en todo momento si te estás acercando o alejando de la dirección elegida. Covey propone usar la declaración de propósito exactamente así: no como un plan rígido de pasos fijos, sino como un criterio constante para evaluar si una decisión concreta te acerca o te aleja de quién quieres ser.</p>',
    1: '<p>Robbins advierte que la intención, sin acción sostenida, no produce ningún cambio real en la vida: "el poder está en la acción, no en el conocimiento". Es posible tener absoluta claridad sobre el propósito y, aun así, no modificar ningún comportamiento cotidiano. La claridad es necesaria pero no suficiente; sin traducción en acción concreta, permanece como una intención bien formulada que no cambia nada.</p>',
    2: '<p>El paso de la visión a la acción requiere traducir una idea amplia ("quiero vivir con más libertad") en comportamientos específicos, observables y repetibles ("dedicar dos horas semanales a un proyecto propio", "decir no a compromisos que no se alinean con mis valores"). Sin esta traducción, la visión permanece en un nivel demasiado abstracto para guiar la conducta del día a día.</p>',
    3: '<p>Ni el propósito ni los comportamientos que se derivan de él deberían fijarse de forma permanente desde el primer intento. Covey recomienda revisar la declaración de misión periódicamente, ya que la persona que la escribió sigue cambiando con el tiempo; un propósito que nunca se revisa corre el riesgo de quedar desconectado de quien realmente eres varios años después de haberlo formulado.</p>',
    4: '<p>Aristóteles recordaba que la virtud —y, por extensión, el propósito— no se demuestra en una declaración solemne, sino en las decisiones ordinarias y repetidas del día a día. Un propósito que solo se recuerda en los grandes momentos, pero no influye en decisiones cotidianas como cómo usar el tiempo libre o cómo tratar a las personas cercanas, permanece como una idea inspiradora que nunca termina de encarnarse en una vida real.</p>'
  }
};
function purposeConceptNote(lessonId, idx){
  var byLesson = PURPOSE_CONCEPT_NOTES[lessonId];
  return (byLesson && byLesson[idx]) || null;
}
var PURPOSE_EXPERIENCE_SUBCATS = [
  {id:"amor_pareja", label:"Amor y pareja", desc:"Qué tipo de relación quieres vivir, cómo quieres sentirte amado, qué momentos quieres compartir y qué tipo de conexión deseas construir."},
  {id:"familia", label:"Familia", desc:"Qué experiencias quieres vivir con tus hijos, padres, hermanos y personas que amas. Qué recuerdos quieres construir."},
  {id:"estilo_vida", label:"Estilo de vida", desc:"Dónde quieres vivir, cómo quieres que sea tu hogar, qué comodidades deseas y cómo quieres disfrutar de tus días."},
  {id:"viajes_aventuras", label:"Viajes y aventuras", desc:"Países que quieres conocer, culturas que quieres descubrir, aventuras, deportes y experiencias que quieres probar."},
  {id:"experiencias_profesionales", label:"Experiencias profesionales", desc:"Empresas que quieres construir, personas con las que quieres trabajar, proyectos extraordinarios y retos que quieres afrontar."},
  {id:"vida_social", label:"Vida social", desc:"Amistades, conversaciones profundas, eventos, conciertos, teatro y personas con las que quieres compartir tu vida."},
  {id:"salud_bienestar", label:"Salud y bienestar", desc:"Cómo quieres sentirte físicamente, qué actividades quieres disfrutar y qué nivel de energía y vitalidad deseas mantener."},
  {id:"personal_espiritual", label:"Experiencias personales y espirituales", desc:"Momentos de libertad, paz, conexión, descubrimiento, aventura y conexión contigo mismo."}
];
var PURPOSE_GROWTH_SUBCATS = [
  {id:"espiritual", label:"Crecimiento espiritual y conciencia", desc:"Desarrollar mayor conexión conmigo mismo. Vivir con propósito y claridad. Desarrollar mi capacidad de observar mis pensamientos. Alcanzar mayor paz interior. Vivir desde el amor, la gratitud y la compasión."},
  {id:"intelectual", label:"Crecimiento intelectual", desc:"Aprender constantemente. Desarrollar pensamiento crítico. Comprender mejor el mundo y al ser humano. Aprender nuevos idiomas. Ampliar mi cultura y perspectiva."},
  {id:"profesional", label:"Crecimiento profesional y empresarial", desc:"Convertirme en un mejor líder. Desarrollar visión estratégica. Aprender a construir organizaciones extraordinarias. Mejorar mi capacidad de negociación y comunicación. Desarrollar inteligencia financiera."},
  {id:"emocional", label:"Crecimiento emocional", desc:"Desarrollar inteligencia emocional. Aprender a gestionar mis emociones. Desarrollar resiliencia. Superar miedos e inseguridades. Aprender a aceptar y comprender a los demás."},
  {id:"relaciones", label:"Crecimiento en relaciones humanas", desc:"Desarrollar empatía. Aprender a amar incondicionalmente. Ser mejor padre, pareja, amigo y hermano. Mejorar mi capacidad de escuchar. Construir relaciones profundas y auténticas."},
  {id:"fisico", label:"Crecimiento físico", desc:"Desarrollar fuerza y resistencia. Mejorar mi alimentación. Alcanzar una condición física extraordinaria. Mejorar mi descanso y recuperación. Mantener vitalidad y energía a largo plazo."},
  {id:"caracter", label:"Crecimiento del carácter", desc:"Desarrollar disciplina y constancia. Fortalecer mi integridad. Ser más humilde. Desarrollar paciencia. Actuar de acuerdo con mis valores, incluso cuando resulte difícil."},
  {id:"expansion", label:"Crecimiento personal y expansión", desc:"Salir de mi zona de confort. Atreverme a asumir grandes desafíos. Desarrollar creatividad. Aprender cosas que nunca he intentado. Ampliar mis límites y descubrir nuevas capacidades."}
];
var PURPOSE_CONTRIBUTION_SUBCATS = [
  {id:"familia", label:"Contribución a la familia", desc:"Ser un ejemplo positivo para mis hijos. Transmitir valores y principios. Ayudar a mi familia a crecer. Crear oportunidades y recuerdos para quienes amo. Dejar un legado familiar positivo."},
  {id:"otras_personas", label:"Contribución a otras personas", desc:"Compartir mis conocimientos y experiencias. Ayudar a otros a descubrir su potencial. Ser mentor de emprendedores. Facilitar oportunidades a quienes las necesitan. Inspirar a otros a transformar sus vidas."},
  {id:"sociedad", label:"Contribución a la sociedad", desc:"Participar en proyectos que solucionen problemas reales. Reducir desigualdades de oportunidades. Impulsar iniciativas educativas. Apoyar a comunidades vulnerables. Generar cambios sociales positivos."},
  {id:"empresarial", label:"Contribución empresarial", desc:"Crear empresas que resuelvan problemas. Generar empleo de calidad. Desarrollar oportunidades para otros emprendedores. Crear productos y servicios que mejoren vidas. Construir organizaciones responsables y sostenibles."},
  {id:"conocimiento", label:"Contribución mediante conocimiento", desc:"Compartir aprendizajes. Enseñar lo que he aprendido. Crear metodologías que ayuden a otros. Escribir, comunicar e inspirar. Transmitir ideas que generen transformación."},
  {id:"humanitaria", label:"Contribución humanitaria", desc:"Ayudar a personas en situaciones difíciles. Apoyar a niños sin oportunidades. Colaborar con organizaciones sociales. Participar en iniciativas solidarias. Utilizar mis recursos para mejorar vidas."},
  {id:"planeta", label:"Contribución al planeta", desc:"Apoyar la protección del medioambiente. Impulsar proyectos sostenibles. Promover el uso responsable de los recursos. Contribuir a un futuro mejor para las próximas generaciones."},
  {id:"legado", label:"Legado e impacto", desc:"Crear algo que trascienda mi propia vida. Dejar conocimientos y herramientas útiles. Construir proyectos que continúen generando valor. Inspirar a futuras generaciones. Contribuir a que el mundo sea un lugar mejor."}
];
var NEGATIVE_CATEGORIES = ["Miedo","Escasez y dinero","Autoestima / autovaloración","Relaciones","Trabajo y productividad","Salud y cuerpo","Pasado y culpa","Futuro e incertidumbre","Comparación con otros","Rechazo o abandono","Perfeccionismo","Ira o resentimiento","Otro"];
var STATUS_CYCLE = ["sin_empezar","trabajando","logrado"];
var STATUS_LABEL = {sin_empezar:"Sin empezar", trabajando:"Trabajando en esto", logrado:"Logrado"};

/* ---------- Navegación: grupos de nivel superior ---------- */
var DIARIO_SUBTABS = [
  {id:"abundancia", label:"Abundancia"},
  {id:"gratitud", label:"Gratitud"},
  {id:"creencias", label:"Creencias"},
  /* Pensamientos se quitó de Tareas diarias (David, 2026-11-22). Su código y sus datos siguen, sin acceso desde el menú. */
  {id:"emociones", label:"Emociones"},
  {id:"perdon", label:"Perdón"},
  {id:"mapaVida", label:"Mapa de tu vida"},
  {id:"visualizacion", label:"Visualización"},
  {id:"valores", label:"Valores"},
  {id:"capacidades", label:"Capacidades"}
];
/* Los 4 grupos en los que se presenta Tareas diarias (mismo patrón que ICP) — cada
   subtab existente cae en uno. */
var DIARIO_GROUPS = [
  {id:"origen", label:"Origen - Pasado", icon:"book", color:"#A98BE0", bg:"linear-gradient(145deg,#B79CEA 0%,#6A47B8 100%)"},
  {id:"eltu", label:"Quién eres", icon:"target", color:"#EFA7B6", bg:"linear-gradient(145deg,#F2A7B8 0%,#C2566F 100%)"},
  {id:"vision", label:"Propósito", icon:"image", color:"#F7B27A", bg:"linear-gradient(145deg,#F9BE85 0%,#E26A1E 100%)"},
  {id:"mentalidad", label:"Tu mentalidad", icon:"brain", color:"#C97CC0", bg:"linear-gradient(145deg,#D99BD0 0%,#8A4583 100%)"}
];
var DIARIO_SUBTAB_GROUP = { creencias:"origen", perdon:"origen", mapaVida:"origen", emociones:"eltu", pensamientos:"mentalidad", visualizacion:"mentalidad", abundancia:"mentalidad", gratitud:"mentalidad", valores:"eltu", capacidades:"eltu" };
/* Orden explícito de las tarjetas dentro de cada grupo en la página principal de Tareas
   diarias — el orden de "push" en diarioCoursesData() no refleja el orden deseado, así que
   se ordena aquí por id real (los cross-link toman el id de su curso ICP de origen). */
var DIARIO_GROUP_ORDER = {
  origen: ["creencias","mapaVida","perdon"],
  eltu: ["valores","capacidades","emociones"],
  vision: ["proposito"],
  mentalidad: ["principios","gratitud","abundancia","visualizacion"]
};
/* Tarjetas que no son una pestaña de Tareas diarias — llevan a un programa de lecciones de
   ICP que no tiene equivalente de práctica diaria propia (Nivel de conciencia). Se muestran
   mezcladas con las tarjetas reales dentro de su grupo, con el mismo diseño de tarjeta "curso"
   de ICP (ver diarioCoursesData). Cada una toma su título, ícono, portada y progreso real
   directo de icpCoursesData() — solo se define aquí a qué grupo de Tareas diarias pertenece.
   Propósito, Mapa de vida, Valores y Capacidades ya no están aquí: tienen práctica real propia
   en Tareas diarias (ver diarioCoursesData más abajo). */
var DIARIO_CROSS_LINK_CARDS = [
  {id:"xlink_principios", group:"mentalidad"}
];
function diarioCrossLinkGoFns(){
  return {
    xlink_principios: function(){ state.activeTab="icp"; state.icpSubtab="principios"; state.principiosSubtab="recursos"; }
  };
}
var CUERPO_SUBTABS = [
  {id:"fisico", label:"Físico"},
  {id:"ejercicios", label:"Ejercicios"},
  {id:"alimentacion", label:"Nutrición"},
  {id:"sueno", label:"Sueño"}
];

/* ---------- ICP: Inteligencia y Crecimiento Personal ---------- */
var ICP_SUBTABS = [
  {id:"creencias", label:"Creencias"},
  {id:"mapaVida", label:"Mapa de tu vida"},
  {id:"perdonIcp", label:"Perdón"},
  {id:"capacidades", label:"Capacidades"},
  {id:"emocionesIcp", label:"Emociones"},
  {id:"valores", label:"Valores"},
  {id:"proposito", label:"Propósito"},
  {id:"principios", label:"Nivel de conciencia"},
  {id:"abundanciaIcp", label:"Abundancia"},
  {id:"gratitudIcp", label:"Gratitud"},
  {id:"visualizacionIcp", label:"Visualización"}
];
var ICP_NEG_CATEGORIES_DEFAULT = ["Autoestima e inseguridad","Miedo al fracaso","Miedo al rechazo o abandono","Escasez y dinero","Relaciones personales","Futuro e incertidumbre","Trabajo y proyectos","Comparación con otras personas","Culpa y arrepentimiento","Control y perfeccionismo","Otros"];
var ICP_EMOTIONS = ["Miedo","Frustración","Inseguridad","Culpa","Tristeza","Ansiedad","Enfado","Otra"];
var ICP_WORKSHOP_STATUS = ["pendiente","en_curso","completado"];
var ICP_WORKSHOP_STATUS_LABEL = {pendiente:"Pendiente", en_curso:"En curso", completado:"Completado"};
var ICP_WORKSHOP_STATUS_CHIP = {pendiente:"si", en_curso:"trabajando", completado:"logrado"};
/* ---------- Creencias: 68 creencias fijas en 10 categorías + "Mi código personal" (10 creencias maestras) ---------- */
var ICP_BELIEF_CATEGORIES_FIXED = [
  {id:"identidad", label:"Identidad: creo en mi capacidad ilimitada de evolución"},
  {id:"mentalidad", label:"Mentalidad: creo en las posibilidades"},
  {id:"abundancia", label:"Abundancia: creo en la prosperidad"},
  {id:"amor", label:"Amor y relaciones: creo en las conexiones extraordinarias"},
  {id:"salud", label:"Salud y energía: creo en el cuidado de mi cuerpo"},
  {id:"emocional", label:"Inteligencia emocional: creo en mi libertad interior"},
  {id:"proposito", label:"Propósito: creo en una vida con significado"},
  {id:"disciplina", label:"Disciplina y excelencia: creo en la mejora continua"},
  {id:"gratitud", label:"Gratitud y felicidad: creo en disfrutar el presente"},
  {id:"sabiduria", label:"Sabiduría y evolución humana: creo en convertirme en un mejor ser humano"},
  {id:"codigo_personal", label:"Mi código personal (mis 10 creencias maestras)"}
];
var ICP_BELIEFS_FIXED = [
  {id:1,cat:"identidad",text:"Soy un ser humano en constante evolución; nunca dejo de aprender, crecer y mejorar."},
  {id:2,cat:"identidad",text:"Mi pasado no define mi futuro ni limita lo que puedo llegar a ser."},
  {id:3,cat:"identidad",text:"Mi identidad no es fija: puedo reinventarme tantas veces como sea necesario."},
  {id:4,cat:"identidad",text:"Soy responsable de mis pensamientos, decisiones, acciones y resultados."},
  {id:5,cat:"identidad",text:"No necesito demostrar mi valor a nadie; mi valor no depende de la aprobación externa."},
  {id:6,cat:"identidad",text:"Confío en mi capacidad para superar desafíos y aprender de cualquier experiencia."},
  {id:7,cat:"identidad",text:"Elijo conscientemente quién quiero ser, en lugar de vivir condicionado por las expectativas de los demás."},
  {id:8,cat:"mentalidad",text:"Todo lo que hoy considero imposible puede convertirse en una posibilidad si aprendo, evoluciono y encuentro el camino."},
  {id:9,cat:"mentalidad",text:"Los problemas son oportunidades para desarrollar nuevas capacidades."},
  {id:10,cat:"mentalidad",text:"No compito con los demás; compito con mis propias limitaciones."},
  {id:11,cat:"mentalidad",text:"Mi curiosidad es más poderosa que mi miedo a equivocarme."},
  {id:12,cat:"mentalidad",text:"No necesito tener todas las respuestas para comenzar."},
  {id:13,cat:"mentalidad",text:"Siempre existe una manera mejor, más inteligente y más consciente de hacer las cosas."},
  {id:14,cat:"mentalidad",text:"Mis pensamientos influyen en mi realidad, pero mis acciones son las que transforman mis posibilidades en resultados."},
  {id:15,cat:"abundancia",text:"Vivo desde la abundancia, no desde el miedo a perder."},
  {id:16,cat:"abundancia",text:"El dinero es una herramienta para crear libertad, experiencias y bienestar."},
  {id:17,cat:"abundancia",text:"La riqueza se construye creando valor para otras personas."},
  {id:18,cat:"abundancia",text:"Existen oportunidades, recursos y posibilidades que todavía no he descubierto."},
  {id:19,cat:"abundancia",text:"Puedo alcanzar prosperidad económica sin sacrificar mi salud, mi familia ni mi tranquilidad."},
  {id:20,cat:"abundancia",text:"El éxito de otras personas demuestra posibilidades, no amenazas."},
  {id:21,cat:"abundancia",text:"Cuanto más valor soy capaz de aportar al mundo, mayor es mi capacidad de generar prosperidad."},
  {id:22,cat:"amor",text:"El amor comienza por la manera en que me relaciono conmigo mismo."},
  {id:23,cat:"amor",text:"Amar significa aceptar, valorar, dar lo mejor, agradecer, comprender y respetar."},
  {id:24,cat:"amor",text:"Las relaciones extraordinarias se construyen con admiración, confianza, libertad y reciprocidad."},
  {id:25,cat:"amor",text:"No necesito cambiar a nadie para sentirme bien; elijo compartir mi vida con personas cuyos valores sean compatibles con los míos."},
  {id:26,cat:"amor",text:"Escucho para comprender, no solamente para responder."},
  {id:27,cat:"amor",text:"Mi familia merece mi presencia, atención y amor, no solamente mis recursos."},
  {id:28,cat:"amor",text:"Las personas merecen ser valoradas por sus comportamientos presentes, no únicamente por su potencial."},
  {id:29,cat:"salud",text:"Mi cuerpo es el instrumento que me permite experimentar la vida; merece respeto y cuidado."},
  {id:30,cat:"salud",text:"La salud es una prioridad, no algo que atiendo solamente cuando la pierdo."},
  {id:31,cat:"salud",text:"Mi alimentación, descanso, ejercicio y pensamientos influyen en mi calidad de vida."},
  {id:32,cat:"salud",text:"La disciplina física fortalece también mi carácter."},
  {id:33,cat:"salud",text:"Escuchar mi cuerpo es una muestra de inteligencia, no de debilidad."},
  {id:34,cat:"salud",text:"Mi energía es uno de mis activos más importantes."},
  {id:35,cat:"emocional",text:"No puedo controlar todo lo que sucede, pero puedo elegir cómo responder."},
  {id:36,cat:"emocional",text:"Mis emociones son información, no órdenes que deba obedecer."},
  {id:37,cat:"emocional",text:"No permito que el miedo, la ira, los celos o el resentimiento gobiernen mis decisiones."},
  {id:38,cat:"emocional",text:"Puedo reconocer mis errores sin destruir mi autoestima."},
  {id:39,cat:"emocional",text:"Perdonar me permite avanzar sin cargar innecesariamente con el pasado."},
  {id:40,cat:"emocional",text:"No necesito tener siempre la razón; necesito estar dispuesto a aprender."},
  {id:41,cat:"emocional",text:"Mi tranquilidad no depende de que todo ocurra como deseo."},
  {id:42,cat:"proposito",text:"Mi existencia tiene mayor significado cuando contribuyo al bienestar de otras personas."},
  {id:43,cat:"proposito",text:"Mi trabajo debe ser una expresión de mis capacidades, creatividad y propósito."},
  {id:44,cat:"proposito",text:"No vine únicamente a acumular bienes, sino a crear experiencias y dejar un legado."},
  {id:45,cat:"proposito",text:"Puedo construir proyectos extraordinarios sin perder de vista lo verdaderamente importante."},
  {id:46,cat:"proposito",text:"El éxito adquiere mayor valor cuando beneficia a más personas."},
  {id:47,cat:"proposito",text:"Mi tiempo es limitado y elijo invertirlo en aquello que realmente importa."},
  {id:48,cat:"disciplina",text:"La disciplina me permite hacer lo que considero importante, incluso cuando no tengo motivación."},
  {id:49,cat:"disciplina",text:"La constancia supera a la intensidad ocasional."},
  {id:50,cat:"disciplina",text:"Cumplo los compromisos que adquiero conmigo mismo."},
  {id:51,cat:"disciplina",text:"Mi palabra tiene valor y mis acciones deben ser coherentes con ella."},
  {id:52,cat:"disciplina",text:"Busco la excelencia sin exigir perfección."},
  {id:53,cat:"disciplina",text:"Cada día puedo hacer algo que me acerque a mi mejor versión."},
  {id:54,cat:"disciplina",text:"No postergo mi felicidad hasta alcanzar el siguiente objetivo."},
  {id:55,cat:"gratitud",text:"La felicidad no es un destino; es una manera de experimentar la vida."},
  {id:56,cat:"gratitud",text:"Encuentro razones para agradecer incluso en los momentos difíciles."},
  {id:57,cat:"gratitud",text:"Disfruto lo que tengo mientras trabajo por lo que deseo."},
  {id:58,cat:"gratitud",text:"No necesito que mi vida sea perfecta para sentirme profundamente feliz."},
  {id:59,cat:"gratitud",text:"Aprecio las pequeñas experiencias, las personas y los momentos cotidianos."},
  {id:60,cat:"gratitud",text:"La vida es una experiencia que merece ser disfrutada, no solamente conquistada."},
  {id:61,cat:"sabiduria",text:"La humildad me permite aprender de cualquier persona."},
  {id:62,cat:"sabiduria",text:"Trato a los demás con dignidad, independientemente de su posición o condición."},
  {id:63,cat:"sabiduria",text:"No juzgo rápidamente aquello que todavía no comprendo."},
  {id:64,cat:"sabiduria",text:"Soy capaz de cambiar de opinión cuando encuentro mejores argumentos."},
  {id:65,cat:"sabiduria",text:"Actúo con honestidad incluso cuando nadie me observa."},
  {id:66,cat:"sabiduria",text:"No utilizo mi conocimiento para sentirme superior, sino para ayudar."},
  {id:67,cat:"sabiduria",text:"Mi grandeza se refleja en cómo hago sentir a las personas que me rodean."},
  {id:68,cat:"sabiduria",text:"Quiero ser recordado por el valor que aporté a la vida de los demás."},
  {id:69,cat:"codigo_personal",text:"Soy responsable de crear la vida que deseo vivir."},
  {id:70,cat:"codigo_personal",text:"Mi capacidad de evolucionar no tiene por qué tener límites."},
  {id:71,cat:"codigo_personal",text:"Mi paz interior no depende de las circunstancias externas."},
  {id:72,cat:"codigo_personal",text:"La abundancia se construye creando valor para el mundo."},
  {id:73,cat:"codigo_personal",text:"Mi salud, mi familia y mi tiempo son prioridades irrenunciables."},
  {id:74,cat:"codigo_personal",text:"El amor verdadero se expresa mediante aceptación, respeto, admiración y reciprocidad."},
  {id:75,cat:"codigo_personal",text:"Mi disciplina convierte mis aspiraciones en realidades."},
  {id:76,cat:"codigo_personal",text:"Siempre puedo aprender, cambiar y comenzar de nuevo."},
  {id:77,cat:"codigo_personal",text:"Mi éxito tiene mayor significado cuando contribuye al bienestar de otros."},
  {id:78,cat:"codigo_personal",text:"Elijo disfrutar el camino mientras construyo algo extraordinario."}
];
/* ---------- Físico: entrenamiento y evolución corporal ---------- */
var FISICO_SUBTABS = [
  {id:"dashboard", label:"Dashboard"},
  {id:"registro", label:"Registro"},
  {id:"medidas", label:"Medidas"}
];
var FISICO_MUSCLE_GROUPS = ["Brazo","Antebrazo","Pecho","Hombro","Espalda","Pierna","Abdominales frontales","Abdominales laterales","Correr","Bicicleta","Cinta de correr"];
var FISICO_MEASURE_FIELDS = [
  {key:"weight", label:"Peso corporal", unit:"kg"},
  {key:"chest", label:"Pecho", unit:"cm"},
  {key:"arm", label:"Brazo", unit:"cm"},
  {key:"forearm", label:"Antebrazo", unit:"cm"},
  {key:"shoulders", label:"Hombros", unit:"cm"},
  {key:"waist", label:"Cintura", unit:"cm"},
  {key:"abdomen", label:"Abdomen", unit:"cm"},
  {key:"hip", label:"Cadera", unit:"cm"},
  {key:"thigh", label:"Muslo", unit:"cm"},
  {key:"calf", label:"Pantorrilla", unit:"cm"},
  {key:"bodyFat", label:"% grasa corporal", unit:"%", optional:true}
];

/* ---------- Helpers ---------- */
function $(s,root){return (root||document).querySelector(s);}
function $all(s,root){return Array.prototype.slice.call((root||document).querySelectorAll(s));}
function esc(s){ s = (s==null?"":String(s)); return s.replace(/[&<>"']/g, function(c){return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c];}); }
/* Confirmación de borrado sin usar window.confirm() nativo (puede quedar bloqueado dentro del
   iframe del artefacto). Primer click arma el botón (lo marca en rojo con un texto breve);
   un segundo click dentro de ~3.5s ejecuta la acción; si no se confirma, se desarma solo. */
function armDangerButton(btn, confirmLabel, action){
  if(btn.getAttribute('data-armed')==='1'){
    clearTimeout(btn.__armTimer);
    btn.removeAttribute('data-armed');
    btn.classList.remove('danger-armed');
    if(btn.__origHTML!=null) btn.innerHTML = btn.__origHTML;
    action();
    return;
  }
  btn.__origHTML = btn.innerHTML;
  btn.setAttribute('data-armed','1');
  btn.classList.add('danger-armed');
  btn.innerHTML = btn.__origHTML + '<span>'+esc(confirmLabel||'¿Seguro? Toca de nuevo')+'</span>';
  btn.__armTimer = setTimeout(function(){
    btn.removeAttribute('data-armed');
    btn.classList.remove('danger-armed');
    if(btn.__origHTML!=null) btn.innerHTML = btn.__origHTML;
  }, 3500);
}

/* ---------- Iconografía SVG compartida (línea fina, estilo premium) ---------- */
var ICON_PATHS = {
  arrowLeft:'<path d="M19 12H5"/><path d="M12 19l-7-7 7-7"/>',
  arrowRight:'<path d="M5 12h14"/><path d="M12 5l7 7-7 7"/>',
  meditate:'<circle cx="12" cy="4.6" r="2.1"/><path d="M12 7.6v5.2"/><path d="M6.5 13.4c1.8-.4 3.6-1.6 5.5-1.6s3.7 1.2 5.5 1.6"/><path d="M3.5 19c2.6-2.2 5.6-3.4 8.5-3.4s5.9 1.2 8.5 3.4"/><path d="M8 19.5h8"/>',
  bookOpen:'<path d="M2.5 5.5c2.6-1 6-1 9.5 1.2v13c-3.5-2.2-6.9-2.2-9.5-1.2z"/><path d="M21.5 5.5c-2.6-1-6-1-9.5 1.2v13c3.5-2.2 6.9-2.2 9.5-1.2z"/>',
  home:'<path d="M4 11.5 12 4l8 7.5"/><path d="M6 10v9a1 1 0 0 0 1 1h3v-6h4v6h3a1 1 0 0 0 1-1v-9"/>',
  activity:'<path d="M3 12h4l2.5 7L14 5l2.5 7H21"/>',
  leaf:'<path d="M20 4c-9 0-16 7-16 16 9 0 16-7 16-16z"/><path d="M8.5 15.5 18 6"/>',
  brain:'<path d="M9 4.5a3 3 0 0 0-3 3 3 3 0 0 0-1.5 5.6A3 3 0 0 0 7 18.5a3 3 0 0 0 5-1V6a3 3 0 0 0-3-1.5z"/><path d="M15 4.5a3 3 0 0 1 3 3 3 3 0 0 1 1.5 5.6A3 3 0 0 1 17 18.5a3 3 0 0 1-5-1"/>',
  compass:'<circle cx="12" cy="12" r="9"/><path d="M14.8 9.2 13 13l-3.8 1.8L11 11l3.8-1.8z"/>',
  shield:'<path d="M12 3 5 6v6c0 5 3.3 7.6 7 9 3.7-1.4 7-4 7-9V6l-7-3z"/>',
  sparkles:'<path d="M12 3v4M12 17v4M4 12h4M16 12h4"/><path d="M6.5 6.5 9 9M15 15l2.5 2.5M17.5 6.5 15 9M9 15l-2.5 2.5"/>',
  heart:'<path d="M12 20.5s-7-4.3-9.3-8.7C1.3 8.6 2.8 5 6.2 5c2 0 3.4 1.1 4.1 2.3C11 6.1 12.4 5 14.4 5c3.4 0 4.9 3.6 3.5 6.8C19.6 16.2 12 20.5 12 20.5z"/>',
  target:'<circle cx="12" cy="12" r="8.5"/><circle cx="12" cy="12" r="4.5"/><circle cx="12" cy="12" r=".6" fill="currentColor"/>',
  grid:'<rect x="3.5" y="3.5" width="7" height="7" rx="1.4"/><rect x="13.5" y="3.5" width="7" height="7" rx="1.4"/><rect x="3.5" y="13.5" width="7" height="7" rx="1.4"/><rect x="13.5" y="13.5" width="7" height="7" rx="1.4"/>',
  play:'<circle cx="12" cy="12" r="9"/><path d="M10 8.5 15.5 12 10 15.5z" fill="currentColor" stroke="none"/>',
  book:'<path d="M4 5.5A2 2 0 0 1 6 3.5h5v17H6a2 2 0 0 1-2-2z"/><path d="M20 5.5a2 2 0 0 0-2-2h-5v17h5a2 2 0 0 0 2-2z"/>',
  message:'<path d="M4 5.5h16v10.5H9l-4 3.5v-3.5H4z"/>',
  dumbbell:'<path d="M4 9v6M2.5 10.5v3M7 7v10M17 7v10M21.5 10.5v3M20 9v6M7 12h10"/>',
  ruler:'<path d="M4 15 9 20 20 9 15 4z"/><path d="M8 15l1.5 1.5M11 12l1.5 1.5M14 9l1.5 1.5"/>',
  check:'<path d="M5 12.5 9.5 17 19 7"/>',
  close:'<path d="M6 6l12 12M18 6 6 18"/>',
  flame:'<path d="M12 21c-4 0-7-2.8-7-6.5C5 10 8 7 9.5 3c.5 3 3 4 3 7 0 1.2-.6 2-1 2.8C13 11.5 15 9 14.5 6c3 2 4.5 5 4.5 8.5C19 18.2 16 21 12 21z"/>',
  chevronLeft:'<path d="M15 18l-6-6 6-6"/>',
  chevronRight:'<path d="M9 18l6-6-6-6"/>',
  chevronDown:'<path d="M6 9l6 6 6-6"/>',
  calendar:'<rect x="3.5" y="5" width="17" height="15.5" rx="2"/><path d="M3.5 9.5h17M8 3v4M16 3v4"/>',
  clock:'<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/>',
  bolt:'<path d="M13 2 4 14h6l-1 8 9-12h-6l1-8z"/>',
  edit:'<path d="M4 20h4.3L18.5 9.8a2 2 0 0 0 0-2.8l-1.5-1.5a2 2 0 0 0-2.8 0L4 15.7V20z"/><path d="M13.2 7.3l3.5 3.5"/>',
  gear:'<circle cx="12" cy="12" r="3"/><path d="M12 3.5v2.4M12 18.1v2.4M4.5 12H6.9M17.1 12h2.4M6.2 6.2l1.7 1.7M16.1 16.1l1.7 1.7M17.8 6.2l-1.7 1.7M7.9 16.1l-1.7 1.7"/>',
  user:'<circle cx="12" cy="8.2" r="3.7"/><path d="M4.5 20c1.3-4 4-6 7.5-6s6.2 2 7.5 6"/>',
  lock:'<rect x="5" y="10.5" width="14" height="9.5" rx="2"/><path d="M8 10.5V7.8a4 4 0 0 1 8 0v2.7"/>',
  sliders:'<path d="M5 6.5h8M17 6.5h2M5 12h2M9 12h10M5 17.5h12M19 17.5h0"/><circle cx="15" cy="6.5" r="2"/><circle cx="7" cy="12" r="2"/><circle cx="17" cy="17.5" r="2"/>',
  bell:'<path d="M6 10.5a6 6 0 0 1 12 0c0 4 1.5 5.5 1.5 5.5h-15S6 14.5 6 10.5z"/><path d="M10.3 19.5a1.8 1.8 0 0 0 3.4 0"/>',
  info:'<circle cx="12" cy="12" r="9"/><path d="M12 11v6M12 7.5h.01"/>',
  help:'<circle cx="12" cy="12" r="9"/><path d="M9.6 9.3a2.5 2.5 0 0 1 4.9.8c0 1.8-2.5 2.2-2.5 3.8"/><path d="M12 17.3h.01"/>',
  download:'<path d="M12 4v11M7.5 11.5 12 16l4.5-4.5"/><path d="M5 18.5h14"/>',
  logout:'<path d="M9 5H6a2 2 0 0 0-2 2v10a2 2 0 0 0 2 2h3"/><path d="M14 8l4 4-4 4M18 12H9"/>',
  users:'<circle cx="8.5" cy="8" r="3"/><path d="M2.5 19c.8-3.4 3-5.2 6-5.2s5.2 1.8 6 5.2"/><path d="M15.3 8.3a3 3 0 1 1 0 5.9"/><path d="M16.8 14.3c2 .5 3.3 1.9 3.8 4.2"/>',
  plus:'<path d="M12 5v14M5 12h14"/>',
  send:'<path d="M4 11 20 4 13 20l-2-7-7-2z"/>',
  trash:'<path d="M5 7h14M9 7V5a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2M7 7l1 13a1 1 0 0 0 1 1h6a1 1 0 0 0 1-1l1-13"/>',
  flag:'<path d="M6 3v18"/><path d="M6 4h10l-2.5 4L16 12H6z"/>',
  trophy:'<path d="M8 4h8v4a4 4 0 0 1-8 0V4z"/><path d="M8 5H5a1 1 0 0 0-1 1 4 4 0 0 0 4 4M16 5h3a1 1 0 0 1 1 1 4 4 0 0 1-4 4"/><path d="M10 13v2M9 20h6M12 15v5"/>',
  mail:'<rect x="3.5" y="5.5" width="17" height="13" rx="2"/><path d="M4.5 7 12 12.5 19.5 7"/>',
  search:'<circle cx="10.5" cy="10.5" r="6.5"/><path d="M20 20l-4.3-4.3"/>',
  userPlus:'<circle cx="9" cy="8" r="3.7"/><path d="M2.5 20c1.1-3.8 3.6-5.8 6.5-5.8s5.4 2 6.5 5.8"/><path d="M18.5 7.5v5M16 10h5"/>',
  globe:'<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c2.5 2.6 3.8 6 3.8 9s-1.3 6.4-3.8 9c-2.5-2.6-3.8-6-3.8-9s1.3-6.4 3.8-9z"/>',
  moon:'<path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z"/>',
  sun:'<circle cx="12" cy="12" r="4.2"/><path d="M12 2.5v2M12 19.5v2M4.6 4.6 6 6M18 18l1.4 1.4M2.5 12h2M19.5 12h2M4.6 19.4 6 18M18 6l1.4-1.4"/>',
  eye:'<path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12z"/><circle cx="12" cy="12" r="3"/>',
  eyeOff:'<path d="M3 3l18 18"/><path d="M10.6 5.6A9.8 9.8 0 0 1 12 5.5c6 0 9.5 6.5 9.5 6.5a17 17 0 0 1-3.2 3.9M6.2 6.9C3.9 8.6 2.5 12 2.5 12s3.5 6.5 9.5 6.5c1.6 0 3-.4 4.2-1"/><path d="M9.9 9.9a3 3 0 0 0 4.2 4.2"/>',
  image:'<rect x="3" y="4.5" width="18" height="15" rx="2.2"/><circle cx="8.5" cy="10" r="1.6"/><path d="M4 16.5l4.5-4.5 3 3 4-4.5L21 16"/>',
  alert:'<circle cx="12" cy="12" r="9"/><path d="M12 7.5v5.5M12 16.5h.01"/>',
  crown:'<path d="M3 8l4.5 4L12 5l4.5 7L21 8l-2 11H5L3 8z"/>',
  card:'<rect x="2.5" y="5" width="19" height="14" rx="2.5"/><path d="M2.5 10h19M6.5 15h4"/>',
  upload:'<path d="M12 16V4M7 9l5-5 5 5"/><path d="M4 16v2.5A1.5 1.5 0 0 0 5.5 20h13a1.5 1.5 0 0 0 1.5-1.5V16"/>',
  pause:'<rect x="6.5" y="5" width="3.6" height="14" rx="1"/><rect x="13.9" y="5" width="3.6" height="14" rx="1"/>',
  refresh:'<path d="M20 11a8 8 0 1 0-2.3 5.7"/><path d="M20 4v7h-7"/>',
  phone:'<rect x="6.5" y="2.5" width="11" height="19" rx="2.8"/><path d="M10.5 18.5h3"/>',
  star:'<path d="M12 3.5l2.6 5.3 5.9.9-4.3 4.1 1 5.8L12 16.9l-5.2 2.7 1-5.8-4.3-4.1 5.9-.9z"/>',
  utensils:'<path d="M7 3v8M5 3v5a2 2 0 0 0 4 0V3M7 11v10"/><path d="M17 21V3c-2.2 1.2-3.5 3.6-3.5 6.5V14H17"/>',
  timer:'<circle cx="12" cy="13.5" r="7.5"/><path d="M12 9.5v4l2.5 2M9.5 2.5h5"/>',
  skip:'<path d="M6 5l9 7-9 7z"/><path d="M18 5v14"/>',
  minus:'<path d="M5 12h14"/>',
  megaphone:'<path d="M3 10v4a1 1 0 0 0 1 1h3l6 4V5L7 9H4a1 1 0 0 0-1 1z"/><path d="M17 8.5a5 5 0 0 1 0 7"/>',
  layers:'<path d="M12 3l9 5-9 5-9-5 9-5z"/><path d="M3 13l9 5 9-5"/>',
  tag:'<path d="M3 12V4.5A1.5 1.5 0 0 1 4.5 3H12l9 9-9 9-9-9z"/><circle cx="7.5" cy="7.5" r="1.4"/>',
  external:'<path d="M14 4h6v6M20 4l-9 9"/><path d="M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5"/>',
  drop:'<path d="M12 3.5c3.5 4.3 6 7.6 6 10.5a6 6 0 0 1-12 0c0-2.9 2.5-6.2 6-10.5z"/>',
  chart:'<path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/>'
};
function iconSVG(name,size){
  var p = ICON_PATHS[name] || ICON_PATHS.sparkles;
  size = size || 16;
  return '<svg class="icon" width="'+size+'" height="'+size+'" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">'+p+'</svg>';
}
var TAB_ICON = {home:"home", evolucion:"trophy", diario:"calendar", meditaciones:"meditate", journal:"edit", catalogo:"book", retos:"flag", cuerpo:"activity", icp:"brain", analisis:"target", comunidad:"users", notificaciones:"bell", config:"gear"};
var GAM_SUBTABS = [
  {id:"resumen", label:"Resumen global"},
  {id:"camino", label:"Ruta de maestría"},
  {id:"interior", label:"Evolución interior"},
  {id:"vidaEmocional", label:"Mi vida emocional"},
  {id:"emociones", label:"Emociones"},
  {id:"proposito", label:"Propósito y dirección"},
  {id:"desarrollo", label:"Desarrollo personal"},
  {id:"fisica", label:"Evolución física"},
  {id:"disciplina", label:"Disciplina y hábitos"},
  {id:"logros", label:"Logros"},
  {id:"clasificacion", label:"Clasificación"}
];
var GAM_SUBTAB_ICON = {resumen:"sparkles", camino:"flag", interior:"brain", vidaEmocional:"heart", emociones:"activity", proposito:"compass", desarrollo:"book", fisica:"dumbbell", disciplina:"flame", logros:"trophy", clasificacion:"users"};
var DIARIO_SUBTAB_ICON = {abundancia:"sparkles", gratitud:"heart", creencias:"bolt", pensamientos:"message", emociones:"activity", perdon:"leaf", mapaVida:"globe", visualizacion:"image", valores:"compass", capacidades:"bolt"};
var CUERPO_SUBTAB_ICON = {fisico:"dumbbell", ejercicios:"timer", alimentacion:"utensils", sueno:"moon"};
var ICP_SUBTAB_ICON = {valores:"compass", principios:"shield", creencias:"sparkles", proposito:"target", gratitudIcp:"heart", abundanciaIcp:"sparkles", emocionesIcp:"activity", visualizacionIcp:"image", mapaVida:"globe", capacidades:"bolt", perdonIcp:"heart"};
/* ---------- Análisis: centro de inteligencia personal y autoconocimiento ---------- */
var ANALISIS_SUBTABS = [
  {id:"resumen", label:"Resumen"},
  {id:"dashboard", label:"Panel general"},
  {id:"variables", label:"Variables"},
  {id:"dimensiones", label:"Dimensiones"},
  {id:"comparar", label:"Comparar"},
  {id:"espejo", label:"Mi espejo personal"},
  {id:"informes", label:"Informes"}
];
var ANALISIS_SUBTAB_ICON = {resumen:"calendar", dashboard:"grid", variables:"sliders", dimensiones:"compass", comparar:"activity", espejo:"sparkles", informes:"book"};
var ANALISIS_DIMENSIONS = [
  {id:"espiritual", label:"Espiritual", icon:"sparkles", desc:"Abundancia, gratitud y valores — tu conexión con el sentido y la plenitud."},
  {id:"mental", label:"Mental / Creencias", icon:"brain", desc:"Creencias interiorizadas y principios de vida."},
  {id:"fisico", label:"Físico", icon:"dumbbell", desc:"Entrenamiento, alimentación y medidas corporales."},
  {id:"emocional", label:"Emocional", icon:"heart", desc:"Pensamientos e intensidad emocional registrada."},
  {id:"conductual", label:"Conductual / Hábitos", icon:"flag", desc:"Constancia en tus hábitos y dedicación a tu crecimiento."},
  {id:"relacional", label:"Relaciones y vínculos", icon:"users", desc:"Relaciones, familia y amistades."}
];
var FISICO_SUBTAB_ICON = {dashboard:"grid", registro:"dumbbell", medidas:"ruler"};

function pad(n){ return n<10 ? "0"+n : ""+n; }
function toISO(d){ return d.getFullYear()+"-"+pad(d.getMonth()+1)+"-"+pad(d.getDate()); }
function parseISO(s){ var p=s.split("-"); return new Date(parseInt(p[0],10), parseInt(p[1],10)-1, parseInt(p[2],10)); }
function addDaysISO(s,n){ var d=parseISO(s); d.setDate(d.getDate()+n); return toISO(d); }
function todayISO(){ return toISO(new Date()); }
function dayNumberFor(s){ return Math.round((parseISO(s)-parseISO(START_DATE))/86400000)+1; }
function dowFor(s){ return parseISO(s).getDay(); } // 0 sun .. 6 sat
function dayType(s){ var dw=dowFor(s); if(dw>=1&&dw<=5) return "gym"; if(dw===6) return "cardio"; return "rest"; }
function templateIndex(s){ return dowFor(s)-1; } // 0..4 for mon..fri
function clamp(n,a,b){ return Math.max(a,Math.min(b,n)); }
function debounce(fn,ms){ var t; return function(){ var a=arguments; clearTimeout(t); t=setTimeout(function(){ fn.apply(null,a); },ms); }; }
function fmtDateLong(s){
  var d=parseISO(s);
  var fmt = (state.settings && state.settings.prefs && state.settings.prefs.dateFormat) || "largo";
  if(fmt==="corto") return pad(d.getDate())+"/"+pad(d.getMonth()+1)+"/"+d.getFullYear();
  if(fmt==="iso") return s;
  var dows=["domingo","lunes","martes","miércoles","jueves","viernes","sábado"];
  var months=["ene","feb","mar","abr","may","jun","jul","ago","sep","oct","nov","dic"];
  return dows[d.getDay()]+" "+d.getDate()+" "+months[d.getMonth()];
}
function fmtTime(hhmm){
  if(!hhmm) return "";
  var fmt = (state.settings && state.settings.prefs && state.settings.prefs.timeFormat) || "24h";
  if(fmt!=="12h") return hhmm;
  var parts = hhmm.split(":"); var h = parseInt(parts[0],10); var m = parts[1]||"00";
  var ap = h>=12 ? "pm" : "am";
  var h12 = h%12; if(h12===0) h12=12;
  return h12+":"+m+" "+ap;
}
function fmtDateTimeShort(dt){
  if(!dt) return "";
  /* Marcas de tiempo completas (con Z o desfase, como nowISO()) se muestran en tu hora local;
     antes se leía el texto tal cual y salía la hora UTC (p. ej. 5 horas más en Colombia). */
  var s0 = String(dt);
  if(/T\d{2}:\d{2}(:\d{2}(\.\d+)?)?(Z|[+-]\d{2}:?\d{2})$/.test(s0)){
    var d0 = new Date(s0);
    if(!isNaN(d0.getTime())){
      var p2 = function(n){ return (n<10?'0':'')+n; };
      return fmtDateLong(d0.getFullYear()+'-'+p2(d0.getMonth()+1)+'-'+p2(d0.getDate()))+' · '+fmtTime(p2(d0.getHours())+':'+p2(d0.getMinutes()));
    }
  }
  var parts = s0.split("T");
  var d = fmtDateLong(parts[0]);
  var t = parts[1] ? fmtTime(parts[1].slice(0,5)) : "";
  return d + (t ? " · "+t : "");
}

/* ---------- Navegación: compatibilidad con hashes antiguos ---------- */
var LEGACY_HASH_MAP = {
  resumen:{tab:"home", sub:null},
  fisico:{tab:"cuerpo", sub:"fisico"},
  alimentacion:{tab:"cuerpo", sub:"alimentacion"},
  sueno:{tab:"cuerpo", sub:"sueno"},
  valores:{tab:"icp", sub:"valores"},
  principios:{tab:"icp", sub:"principios"},
  proposito:{tab:"icp", sub:"proposito"},
  abundancia:{tab:"diario", sub:"abundancia"},
  gratitud:{tab:"diario", sub:"gratitud"}
};
/* Módulos con página de inicio propia (galería de secciones): al entrar por la pestaña
   principal (sin subsección explícita en el hash) se muestra esta página, en lugar de
   saltar directo a la última subsección vista. */
var TAB_LANDING_KEY = {home:"homeSubtab", diario:"diarioSubtab", cuerpo:"cuerpoSubtab", icp:"icpSubtab", evolucion:"gamSubtab"};
var HOME_SUBTABS = [{id:"inicio", label:"Inicio"},{id:"actividad", label:"Actividad"}];
function resolveTabFromHash(hash){
  var id = (hash||"#home").slice(1) || "home";
  if(LEGACY_HASH_MAP[id]) return LEGACY_HASH_MAP[id];
  if(/^m_[a-z0-9]+$/.test(id)) return {tab:id, sub:null};
  if(TABS.some(function(t){return t.id===id;})) return {tab:id, sub:null};
  return {tab:"home", sub:null};
}
function applyResolvedTab(resolved){
  state.activeTab = resolved.tab;
  delete state.sidebarOpen[resolved.tab];
  if(resolved.sub){
    if(resolved.tab==="diario") state.diarioSubtab = resolved.sub;
    else if(resolved.tab==="cuerpo") state.cuerpoSubtab = resolved.sub;
    else if(resolved.tab==="icp") state.icpSubtab = resolved.sub;
    else if(resolved.tab==="analisis") state.analisisSubtab = resolved.sub;
    else if(resolved.tab==="config") state.configSection = resolved.sub;
  } else if(TAB_LANDING_KEY[resolved.tab]){
    state[TAB_LANDING_KEY[resolved.tab]] = "inicio";
  }
}

/* El menú desplegable "Sección de Diario/Cuerpo/ICP" que vivía aquí arriba del contenido se
   quitó de toda la app: era redundante con el submenú desplegable del riel lateral, que ya
   cubre la misma navegación entre subsecciones. wireSubnavDropdowns() queda como no-op
   seguro porque varias funciones de render todavía la invocan. */
function wireSubnavDropdowns(){}
function orderedDiarioSubtabs(){
  var order = state.settings.org.diarioOrder;
  if(Array.isArray(order)){ var ok = {}; DIARIO_SUBTABS.forEach(function(t){ ok[t.id] = true; }); order = order.filter(function(id){ return ok[id]; }); }
  if(!order || !Array.isArray(order) || order.length!==DIARIO_SUBTABS.length) return DIARIO_SUBTABS;
  var byId = {}; DIARIO_SUBTABS.forEach(function(t){ byId[t.id]=t; });
  var out = order.map(function(id){ return byId[id]; }).filter(Boolean);
  return out.length===DIARIO_SUBTABS.length ? out : DIARIO_SUBTABS;
}
/* Encabezado editorial compartido por cada módulo: etiqueta de sección + título grande + glifo decorativo.
   Mismo contrato (title, subtitle) que antes — cero cambios en los 11 lugares que lo llaman. */
var SECTION_HEAD_META = {
  "Mi físico":{kicker:"Cuerpo", glyph:"dumbbell"},
  "Mi alimentación":{kicker:"Cuerpo", glyph:"leaf"},
  "Mi sueño":{kicker:"Cuerpo", glyph:"moon"},
  "Mis valores":{kicker:"ICP", glyph:"compass"},
  "Mi nivel de conciencia":{kicker:"ICP", glyph:"shield"},
  "Transformación de mis creencias":{kicker:"ICP", glyph:"sparkles"},
  "Mi abundancia":{kicker:"Tareas diarias", glyph:"sparkles"},
  "Mi gratitud":{kicker:"Tareas diarias", glyph:"heart"},
  "Mis emociones":{kicker:"Tareas diarias", glyph:"activity"},
  "Mi proceso de perdón":{kicker:"Tareas diarias", glyph:"leaf"},
  "Mi visualización":{kicker:"Tareas diarias", glyph:"image"},
  "Mi propósito":{kicker:"ICP", glyph:"target"},
  "Catálogo de talleres":{kicker:"Tareas diarias", glyph:"book"},
  "Talleres en curso":{kicker:"Tareas diarias", glyph:"play"},
  "Pensamientos":{kicker:"Tareas diarias", glyph:"message"},
  "Mis creencias":{kicker:"Tareas diarias", glyph:"bolt"},
  "Tareas diarias":{kicker:"Tareas diarias", glyph:"calendar"},
  "Cuerpo":{kicker:"Cuerpo", glyph:"activity"},
  "ICP":{kicker:"ICP", glyph:"brain"},
  "Mi evolución":{kicker:"Evolución", glyph:"trophy"},
  "Configuración":{kicker:"Cuenta", glyph:"gear"},
  "Notificaciones":{kicker:"Notificaciones", glyph:"bell"},
  "Comunidad":{kicker:"Comunidad", glyph:"users"},
  "Retos colectivos":{kicker:"Comunidad", glyph:"target"},
  "Grupos y círculos":{kicker:"Comunidad", glyph:"users"},
  "Mensajes":{kicker:"Comunidad", glyph:"mail"},
  "Mi perfil de comunidad":{kicker:"Comunidad", glyph:"user"},
  "The Value":{kicker:"Inicio", glyph:"home"},
  "Resumen":{kicker:"Análisis", glyph:"calendar"},
  "Panel general":{kicker:"Análisis", glyph:"grid"},
  "Catálogo de variables":{kicker:"Análisis", glyph:"sliders"},
  "Dimensiones de tu evolución":{kicker:"Análisis", glyph:"compass"},
  "Comparar periodos y variables":{kicker:"Análisis", glyph:"activity"},
  "Mi espejo personal":{kicker:"Análisis", glyph:"sparkles"},
  "Informes automáticos":{kicker:"Análisis", glyph:"book"},
  "Mi progreso":{kicker:"Evolución", glyph:"sparkles"},
  "Retos":{kicker:"Retos", glyph:"flag"},
  "Logros":{kicker:"Evolución", glyph:"trophy"},
  "Clasificación":{kicker:"Evolución", glyph:"users"}
};
function sectionTitleHTML(title, subtitle){
  var meta = SECTION_HEAD_META[title] || {kicker:"Sección", glyph:"sparkles"};
  return '<div class="card section-head-card">'+
    '<span class="section-head-kicker">'+iconSVG(meta.glyph,13)+'<span>'+meta.kicker+'</span></span>'+
    '<h2>'+title+'</h2>'+(subtitle?'<p class="sub">'+subtitle+'</p>':'')+
    '<span class="section-head-glyph" aria-hidden="true">'+iconSVG(meta.glyph,72)+'</span>'+
    '</div>';
}

/* ---------- Encabezado compartido de Tareas diarias: imagen + título + pestañas Actividad/Comunidad.
   La imagen es un marcador de color por ahora — se reemplaza por una foto real por sección en cuanto
   el usuario la proporcione (un solo lugar que cambiar: DIARIO_MODULE_ACCENT / DIARIO_MODULE_IMAGE). ---------- */
var DIARIO_MODULE_ACCENT = {
  abundancia:"linear-gradient(135deg,#F7A35C,#E0611A)", gratitud:"linear-gradient(135deg,#E57D96,#B4405F)",
  creencias:"linear-gradient(135deg,#A884E6,#5E3AA6)",
  pensamientos:"linear-gradient(135deg,#9A7BE0,#C8566F)", emociones:"linear-gradient(135deg,#E57D9A,#7A3FB0)",
  perdon:"linear-gradient(135deg,#F09A6A,#C8566F)", visualizacion:"linear-gradient(135deg,#D69CCC,#7A3FB0)",
  valores:"linear-gradient(135deg,#F5A25D,#C8566F)",
  capacidades:"linear-gradient(135deg,#F7B27A,#E0701F)",
  fisico:"linear-gradient(135deg,#F07A27,#C8566F)", alimentacion:"linear-gradient(135deg,#3FC79F,#0F8A70)", sueno:"linear-gradient(135deg,#8E6AD6,#3B2A7A)",
  analisis:"linear-gradient(135deg,#F07A27 0%,#C8566F 50%,#6D4399 100%)", retos:"linear-gradient(135deg,#F59E4A,#D94F3D)", comunidad:"linear-gradient(135deg,#E06F8E,#6D4399)",
  evolucion:"linear-gradient(135deg,#F07A27,#7A3FB0)", catalogo:"linear-gradient(135deg,#B48AE8,#6D4399)", config:"linear-gradient(135deg,#6E6E78,#2B2A31)"
};
/* Banner simple (imagen + título) sin pestañas Actividad/Comunidad — para secciones que ya
   tienen su propia navegación interna (Análisis, Retos, Comunidad, Mi evolución, Configuración). */
function moduleBannerHTML(subtabId, title){
  var img = DIARIO_MODULE_IMAGE[subtabId];
  var cover = img ? ('background-image:url(\''+img+'\');background-size:cover;background-position:center;') : ('background:'+(DIARIO_MODULE_ACCENT[subtabId]||"linear-gradient(135deg,#7A3FB0,#C8566F)")+';');
  return '<div class="card diario-module-head-card">'+
    '<div class="diario-module-image" style="'+cover+'">'+(img?'':iconSVG(DIARIO_SUBTAB_ICON[subtabId]||CUERPO_SUBTAB_ICON[subtabId]||TAB_ICON[subtabId]||"sparkles",40))+'</div>'+
    '<h1 class="diario-module-title" style="margin-bottom:20px;">'+esc(title)+'</h1>'+
  '</div>';
}
var DIARIO_MODULE_IMAGE = {
  perdon: "dev/Assets/Perdon.jpg"
};  // {subtabId: "ruta/a/la/foto.jpg"} — se llena cuando el usuario mande las fotos
/* subtabKeyName deja este mismo encabezado reutilizable fuera de Tareas diarias (ej. Cuerpo
   usa "cuerpoSubtab" en vez de "diarioSubtab"); por defecto sigue siendo "diarioSubtab". */
function diarioModuleView(subtabKeyName){
  subtabKeyName = subtabKeyName || "diarioSubtab";
  var key = subtabKeyName+":"+state[subtabKeyName];
  return (state.diarioModuleViewBySubtab && state.diarioModuleViewBySubtab[key]) || "actividad";
}
function diarioModuleHeaderHTML(subtabId, title, extraTabs, subtabKeyName){
  var view = diarioModuleView(subtabKeyName);
  var img = DIARIO_MODULE_IMAGE[subtabId];
  var cover = img ? ('background-image:url(\''+img+'\');background-size:cover;background-position:center;') : ('background:'+(DIARIO_MODULE_ACCENT[subtabId]||"linear-gradient(135deg,#7A3FB0,#C8566F)")+';');
  var midTabs = (extraTabs||[]).map(function(t){
    return '<button type="button" class="diario-module-tab'+(view===t.id?' active':'')+'" data-diario-module-tab="'+t.id+'">'+esc(t.label)+'</button>';
  }).join('');
  return '<div class="card diario-module-head-card">'+
    '<div class="diario-module-image" style="'+cover+'">'+(img?'':iconSVG(DIARIO_SUBTAB_ICON[subtabId]||CUERPO_SUBTAB_ICON[subtabId]||"sparkles",40))+'</div>'+
    '<h1 class="diario-module-title">'+esc(title)+'</h1>'+
    '<div class="diario-module-tabs">'+
      '<button type="button" class="diario-module-tab'+(view==="actividad"?' active':'')+'" data-diario-module-tab="actividad">Actividad</button>'+
      midTabs+
      '<button type="button" class="diario-module-tab'+(view==="comunidad"?' active':'')+'" data-diario-module-tab="comunidad">Comunidad</button>'+
    '</div>'+
  '</div>';
}
function wireDiarioModuleTabs(rerenderFn, subtabKeyName){
  subtabKeyName = subtabKeyName || "diarioSubtab";
  $all('[data-diario-module-tab]').forEach(function(btn){
    btn.addEventListener('click', function(){
      var key = subtabKeyName+":"+state[subtabKeyName];
      state.diarioModuleViewBySubtab[key] = btn.getAttribute('data-diario-module-tab');
      rerenderFn();
    });
  });
}
function diarioModuleComunidadHTML(sourceModule){
  var feed = state.communityPosts.filter(function(p){ return p.sourceModule===sourceModule; })
    .slice().sort(function(a,b){ return (b.createdAt||"").localeCompare(a.createdAt||""); });
  var html = '<div class="card"><div class="community-composer">'+
    '<textarea id="dm-post-text" placeholder="Comparte algo sobre esto con la comunidad…"></textarea>'+
    '<div class="community-composer-foot"><span class="row" style="gap:8px;margin-left:auto;">'+
      '<button type="button" class="btn primary" id="dm-post-publish">'+iconSVG('send',14)+'<span>Publicar</span></button>'+
    '</span></div></div></div>';
  if(!feed.length){
    html += '<div class="card community-empty-cta">'+iconSVG('sparkles',30)+'<p class="sub" style="margin-top:8px;">Todavía no hay publicaciones aquí. Sé la primera persona en compartir algo.</p></div>';
  } else {
    feed.forEach(function(p){ html += communityPostCardHTML(p); });
  }
  return html;
}
function wireDiarioModuleComunidad(sourceModule, sourceLabel, rerenderFn){
  var pubBtn = $('#dm-post-publish');
  if(pubBtn) pubBtn.addEventListener('click', function(){
    var ta = $('#dm-post-text'); var text=(ta.value||"").trim(); if(!text) return;
    communityCreatePost({ text:text, category:"Reflexión", sourceModule:sourceModule, sourceLabel:sourceLabel });
    rerenderFn();
  });
  wireCommunityPostCards();
}

/* ---------- Páginas de inicio (galería de secciones) de Diario / Cuerpo / ICP / Mi evolución ----------
   Al entrar a uno de estos módulos por su pestaña principal (en vez de por una subsección
   concreta) se muestra esta galería: tarjetas grandes con icono, título y una descripción
   breve de cada sección, de 3 en 3 por fila. Pulsar una tarjeta navega a esa sección exacta,
   igual que hacerlo desde el submenú del riel lateral. */
/* Fotos reales (1080x1080) de cada tarjeta de las páginas de inicio. Vacío por defecto: mientras
   no haya una foto para un id, esa tarjeta sigue mostrando su icono de siempre (fallback automático
   en moduleLandingGridHTML). Cuando David pase las fotos, van aquí como data URI, por id de tarjeta,
   p.ej.: fisico: "data:image/jpeg;base64,...." */
var LANDING_CARD_IMAGES = {
};
function moduleLandingGridHTML(cards){
  var palette = [
    {bg:"var(--accent-soft)", color:"var(--accent)"},
    {bg:"var(--accent-2-soft, var(--accent-soft))", color:"var(--accent-2)"},
    {bg:"var(--gold-soft)", color:"var(--gold)"}
  ];
  return '<div class="landing-grid">'+cards.map(function(c,i){
    var p = palette[i%palette.length];
    var img = LANDING_CARD_IMAGES[c.id];
    var art = img
      ? '<span class="landing-card-art landing-card-photo"><img src="'+esc(img)+'" alt="" loading="lazy"></span>'
      : '<span class="landing-card-art" style="background:'+p.bg+';color:'+p.color+';">'+iconSVG(c.icon,28)+'</span>';
    return '<button type="button" class="landing-card" data-landing-go="'+esc(c.id)+'">'+
      art+
      '<span class="landing-card-title">'+esc(c.title)+'</span>'+
      '<span class="landing-card-desc">'+esc(c.desc)+'</span>'+
    '</button>';
  }).join('')+'</div>';
}
/* Misma diagramación que la portada de Inicio (espacio 16:9 reservado para imagen,
   arriba, y texto debajo) pero navegando a una subsección interna de un módulo en vez
   de a otra pestaña principal — por eso usa data-landing-go + wireModuleLanding() en
   lugar de un <a href="#tab">. */
function homeStyleLandingGridHTML(cards){
  return '<div class="home-grid">'+cards.map(function(c){
    return '<button type="button" class="home-card" data-landing-go="'+esc(c.id)+'">'+
      '<span class="home-card-image" aria-hidden="true">'+iconSVG('image',28)+'</span>'+
      '<span class="home-card-body">'+
        '<span class="home-card-title">'+esc(c.title)+'</span>'+
        '<span class="home-card-desc">'+esc(c.desc)+'</span>'+
      '</span>'+
    '</button>';
  }).join('')+'</div>';
}
function wireModuleLanding(stateKey){
  $all('[data-landing-go]').forEach(function(btn){
    btn.addEventListener('click', function(){
      state[stateKey] = btn.getAttribute('data-landing-go');
      renderAll();
      var m=$("#main"); if(m){ m.classList.remove('tabfade'); void m.offsetWidth; m.classList.add('tabfade'); }
    });
  });
}

/* ---------- Configuración general: perfil, preferencias, notificaciones, personalización ---------- */
var CONFIG_SECTIONS = [
  {id:"perfil", label:"Mi perfil", icon:"user"},
  {id:"seguridad", label:"Seguridad y privacidad", icon:"lock"},
  {id:"preferencias", label:"Preferencias", icon:"sliders"},
  {id:"notificaciones", label:"Notificaciones", icon:"bell"},
  {id:"personalizacion", label:"Personalización", icon:"grid"},
  {id:"admin", label:"Administración", icon:"crown", adminOnly:true},
  {id:"admin_gamificacion", label:"Gamificación (admin)", icon:"trophy", ownerOnly:true},
  {id:"ayuda", label:"Ayuda y soporte", icon:"info"}
];
var CONFIG_FAVORITE_OPTIONS = [
  {id:"abundancia", label:"Abundancia", hash:"#abundancia"},
  {id:"gratitud", label:"Gratitud", hash:"#gratitud"},
  {id:"fisico", label:"Físico", hash:"#fisico"},
  {id:"alimentacion", label:"Alimentación", hash:"#alimentacion"},
  {id:"sueno", label:"Sueño", hash:"#sueno"},
  {id:"valores", label:"Valores", hash:"#valores"},
  {id:"principios", label:"Nivel de conciencia", hash:"#principios"},
  {id:"proposito", label:"Propósito", hash:"#proposito"},
  {id:"diario", label:"Tareas diarias (todo)", hash:"#diario"},
  {id:"icp", label:"ICP (todo)", hash:"#icp"}
];
function defaultSettings(){
  return {
    profile: {
      photoDataUrl:"", firstName:"", lastName:"", preferredName:"", birthDate:"", gender:"", country:"", city:"", address:"", phone:"", email:"", language:"es", timezone:"",
      profession:"", jobTitle:"", company:"", industry:"", bio:"", website:"", linkedin:"", otherNetwork:"",
      interests:"", hobbies:"", personalGoals:"", professionalGoals:"", personalDescription:"", motto:"",
      username:"", accountEmail:"", accountCreatedAt:null, accountStatus:"Activa", accountPlan:"Cuenta personal", lastAccessAt:null
    },
    security: { discreetMode:false },
    prefs: { theme:"auto", dateFormat:"largo", timeFormat:"24h", density:"comodo", defaultHome:"home", gamLeaderboardHidden:false, gamLeaderboardOptIn:false },
    notifications: { remindersEnabled:false, remindAbundancia:true, remindGratitud:true, remindCreencias:true, remindEntrenamiento:true, remindItems:["abundancia","gratitud","creencias","fisico"], weeklySummary:false },
    org: { favorites:[], diarioOrder:null },
    _localUpdatedAt: 0
  };
}
function mergeSettingsDefaults(obj){
  var d = defaultSettings();
  obj = obj || {};
  return {
    profile: Object.assign({}, d.profile, obj.profile||{}),
    security: Object.assign({}, d.security, obj.security||{}),
    prefs: Object.assign({}, d.prefs, obj.prefs||{}),
    notifications: Object.assign({}, d.notifications, obj.notifications||{}),
    org: Object.assign({}, d.org, obj.org||{}),
    _localUpdatedAt: obj._localUpdatedAt || 0
  };
}
function saveSettingsSection(sectionKey, sectionObj){
  state.settings[sectionKey] = sectionObj;
  state.settings._localUpdatedAt = Date.now();
  state.settingsJustSaved[sectionKey] = Date.now();
  var patch = {}; patch[sectionKey] = sectionObj;
  if(state.db){
    uDoc("config/settings").update(patch).catch(function(e){ uDoc("config/settings").set(state.settings); });
  }
  applySettingsSideEffects();
}
function applySettingsSideEffects(){
  var theme = state.settings.prefs.theme;
  var root = document.documentElement, prevTheme = root.getAttribute('data-theme');
  var nextTheme = (theme==="dark" || theme==="light") ? theme : null;
  if(prevTheme!==nextTheme && root.classList && applySettingsSideEffects._ran){
    /* Cambio de tema suave (sin saltos bruscos de brillo). */
    root.classList.add('tv-theme-anim');
    clearTimeout(applySettingsSideEffects._t);
    applySettingsSideEffects._t = setTimeout(function(){ root.classList.remove('tv-theme-anim'); }, 450);
  }
  applySettingsSideEffects._ran = true;
  tvLSSet(TV_THEME_KEY, nextTheme);
  if(nextTheme){ root.setAttribute('data-theme', nextTheme); }
  else { root.removeAttribute('data-theme'); }
  document.body.classList.toggle('density-compact', state.settings.prefs.density==="compacto");
  document.body.classList.toggle('discreet-mode', !!state.settings.security.discreetMode);
}
function profileDisplayName(){
  var p = state.settings.profile;
  var meFirst = (state.me && state.me.name) ? String(state.me.name).split(/\s+/)[0] : "";
  return p.preferredName || p.firstName || meFirst || "David";
}

/* ---------- Comunidad ---------- */
var COMMUNITY_SUBTABS = [
  {id:"muro", label:"Muro"},
  {id:"retos", label:"Retos"},
  {id:"grupos", label:"Grupos"},
  {id:"mensajes", label:"Mensajes"},
  {id:"cerca", label:"Cerca de ti"},
  {id:"perfil", label:"Mi perfil"}
];
var COMMUNITY_SUBTAB_ICON = {muro:"home", retos:"target", grupos:"users", mensajes:"mail", cerca:"globe", perfil:"user"};

/* ---------- Submenús desplegables del riel lateral (desktop) ---------- */
var TAB_SUBMENU = {
  diario: {
    items: function(){ return orderedDiarioSubtabs(); },
    icon: function(id){ return DIARIO_SUBTAB_ICON[id]; },
    stateKey: "diarioSubtab"
  },
  cuerpo: {
    items: function(){ return CUERPO_SUBTABS; },
    icon: function(id){ return CUERPO_SUBTAB_ICON[id]; },
    stateKey: "cuerpoSubtab"
  },
  icp: {
    items: function(){ return ICP_SUBTABS; },
    icon: function(id){ return ICP_SUBTAB_ICON[id]; },
    stateKey: "icpSubtab"
  },
  analisis: {
    items: function(){ return ANALISIS_SUBTABS; },
    icon: function(id){ return ANALISIS_SUBTAB_ICON[id]; },
    stateKey: "analisisSubtab"
  },
  evolucion: {
    items: function(){ return GAM_SUBTABS; },
    icon: function(id){ return GAM_SUBTAB_ICON[id]; },
    stateKey: "gamSubtab"
  },
  comunidad: {
    items: function(){ return COMMUNITY_SUBTABS; },
    icon: function(id){ return COMMUNITY_SUBTAB_ICON[id]; },
    stateKey: "communitySubtab",
    onSelect: function(){ state.communityActiveGroupId=null; state.communityActiveConvUid=null; state.communityViewProfileUid=null; }
  },
  config: {
    items: function(){ return CONFIG_SECTIONS; },
    icon: function(id){ var it = CONFIG_SECTIONS.filter(function(s){return s.id===id;})[0]; return it ? it.icon : "gear"; },
    stateKey: "configSection"
  }
};
function isTabOpen(tabId){
  if(state.sidebarOpen.hasOwnProperty(tabId)) return state.sidebarOpen[tabId];
  return tabId===state.activeTab;
}
function tabRowHTML(t){
  var sub = TAB_SUBMENU[t.id];
  var isActive = t.id===state.activeTab;
  var open = sub ? isTabOpen(t.id) : false;
  var html = '<div class="tab-row">';
  html += '<button class="tab-btn'+(isActive?' active':'')+'" data-tab="'+t.id+'">'+
    '<span class="tab-badge">'+iconSVG(TAB_ICON[t.id],13)+'</span><span>'+t.label+'</span></button>';
  if(sub){
    html += '<button type="button" class="tab-expand-btn'+(open?' open':'')+'" data-tab-expand="'+t.id+'" aria-label="'+(open?'Contraer':'Expandir')+' '+t.label+'">'+iconSVG('chevronDown',13)+'</button>';
  }
  html += '</div>';
  if(sub){
    var items = sub.items();
    var curVal = state[sub.stateKey];
    html += '<div class="tab-submenu"'+(open?'':' hidden')+'>'+items.map(function(it){
      var badge = sub.badge ? sub.badge(it.id) : "";
      return '<button type="button" class="tab-subitem'+(it.id===curVal?' active':'')+'" data-subtab-parent="'+t.id+'" data-subtab-item="'+it.id+'">'+iconSVG(sub.icon(it.id),12)+'<span>'+it.label+'</span>'+badge+'</button>';
    }).join('')+'</div>';
  }
  return html;
}
var YOU_MENU_ITEMS = [
  {id:"analisis", label:"Análisis"},
  {id:"evolucion", label:"Mi evolución"}
];
/* Secciones que viven en el carril lateral en pantallas anchas (≥1100 px). Por debajo de ese
   ancho no hay carril, así que aparecen dentro del menú de tu cuenta (clase tv-no-rail-only). */
var TV_MENU_EXTRA_IDS = ["analisis","evolucion","journal","catalogo","comunidad"];
function tvUserInfo(){
  var prof = (state.settings && state.settings.profile) || {};
  var local = TV_LOCAL.active && TV_LOCAL.user ? TV_LOCAL.user : null;
  return {
    photo: prof.photoDataUrl || (state.me && state.me.avatarUrl) || "",
    name: profileDisplayName(),
    email: local ? local.email : ((state.me && state.me.email) || ""),
    color: (local && local.color) || (state.me && state.me.color) || "#6D4399"
  };
}
function tvAvatarHTML(u, cls){
  if(u.photo) return '<img class="tv-av'+(cls?' '+cls:'')+'" src="'+esc(u.photo)+'" alt="">';
  var ini = String(u.name||"").trim().charAt(0).toUpperCase() || "·";
  return '<span class="tv-av'+(cls?' '+cls:'')+'" style="background:'+esc(u.color)+';" aria-hidden="true">'+esc(ini)+'</span>';
}
/* Píldora de cuenta (avatar, nombre y correo) que abre el menú: Configuración, las secciones
   que no caben en la barra y Cerrar sesión. */
function youTabRowHTML(){
  var open = isTabOpen("you");
  var u = tvUserInfo();
  var lvl = state.gamProfile ? gamLevelInfo(state.gamProfile.xp) : null;
  var sub = u.email || (lvl ? 'Nivel '+lvl.level+' · '+lvl.name : 'Mi cuenta');
  var isActive = state.activeTab==="config" || TV_MENU_EXTRA_IDS.indexOf(state.activeTab)>=0;
  function item(id, extraCls){
    var t = TABS.filter(function(x){ return x.id===id; })[0];
    return '<button type="button" class="you-menu-item'+(extraCls?' '+extraCls:'')+(id===state.activeTab?' active':'')+'" data-tab="'+id+'" role="menuitem">'+
      iconSVG(TAB_ICON[id],15)+'<span>'+esc(t ? t.label : id)+'</span></button>';
  }
  return '<div class="you-menu-wrap">'+
    '<button type="button" class="tv-user-pill'+(isActive?' active':'')+(open?' open':'')+'" data-tab-expand="you" aria-haspopup="menu" aria-expanded="'+(open?'true':'false')+'" aria-label="Tu cuenta y más secciones">'+
      tvAvatarHTML(u)+
      '<span class="tv-user-text"><b>'+esc(u.name)+'</b></span>'+
      '<span class="you-menu-chev">'+iconSVG('chevronDown',14)+'</span>'+
    '</button>'+
    '<div class="you-menu'+(open?' open':'')+'" role="menu">'+
      '<div class="tv-menu-account">'+tvAvatarHTML(u,'lg')+'<span><b>'+esc(u.name)+'</b><small>'+esc(sub)+'</small></span></div>'+
      '<div class="tv-menu-sep"></div>'+
      item("config")+
      '<div class="tv-menu-sep tv-no-rail-only"></div>'+
      TV_MENU_EXTRA_IDS.map(function(id){ return item(id, 'tv-no-rail-only'); }).join('')+
      ((TV_LOCAL.active || TV_API.active) ? '<div class="tv-menu-sep"></div><button type="button" class="you-menu-item tv-logout-item" data-tv-logout role="menuitem">'+iconSVG('logout',15)+'<span>Cerrar sesión</span></button>' : '')+
    '</div>'+
  '</div>';
}
/* Grupo de iconos de la barra superior: buscar en Mi diario, notificaciones y (sin carril) tema. */
function tvIconGroupHTML(){
  return '<div class="tv-icon-group">'+
    notifBellBtnHTML()+
    tvThemeBtnHTML('tv-no-rail-only')+
  '</div>';
}
function notifBellBtnHTML(){
  var active = (state.activeTab==="notificaciones");
  var unread = communityUnreadCount();
  return '<button type="button" class="topnav-icon-btn notif-bell-btn'+(active?' active':'')+'" data-tab="notificaciones" aria-label="Notificaciones" title="Notificaciones">'+
    iconSVG('bell',17)+(unread>0?'<span class="notif-bell-dot"></span>':'')+
  '</button>';
}
var COMMUNITY_REACTIONS = [
  {id:"inspira", emoji:"❤️", label:"Me inspira"},
  {id:"apoyo", emoji:"💪", label:"Te apoyo"},
  {id:"vamos", emoji:"🔥", label:"¡Vamos!"},
  {id:"felicidades", emoji:"🙌", label:"Felicidades"},
  {id:"aprendizaje", emoji:"🧠", label:"Gran aprendizaje"},
  {id:"admirable", emoji:"🌟", label:"Admirable"}
];
var COMMUNITY_POST_CATEGORIES = ["Reflexión","Avance personal","Logro","Experiencia y aprendizaje","Dificultad / pido apoyo","Frase inspiradora","Estadísticas y resultados","Otro"];
var COMMUNITY_QUICK_PROMPTS = ["Hoy logré…","Agradezco…","Necesito apoyo con…","Una reflexión de hoy:","Esto me costó, pero…"];
var COMMUNITY_FEED_ORDERS = [{id:"recientes",label:"Más recientes"},{id:"populares",label:"Más populares"},{id:"siguiendo",label:"Personas que sigo"},{id:"destacadas",label:"Destacadas"}];
var COMMUNITY_GROUP_CATEGORIES = ["Crecimiento personal","Desarrollo espiritual","Transformación física","Meditación y mindfulness","Disciplina y hábitos","Mentalidad de abundancia","Emprendimiento y propósito","Otro"];
var COMMUNITY_SHARE_SOURCES = [
  {id:"fisico", label:"Entrenamiento físico", icon:"dumbbell"},
  {id:"alimentacion", label:"Alimentación", icon:"leaf"},
  {id:"icpWorkshops", label:"Talleres de crecimiento", icon:"book"},
  {id:"abundancia", label:"Abundancia", icon:"sparkles"},
  {id:"gratitud", label:"Gratitud", icon:"heart"},
  {id:"creencias", label:"Creencias", icon:"bolt"}
];
var COMMUNITY_BADGES = [
  {id:"primer_paso", label:"Primer paso", desc:"Publicaste en la comunidad o te uniste a tu primer reto.", icon:"check"},
  {id:"constancia", label:"Constancia", desc:"Has compartido en la comunidad en 5 días distintos.", icon:"flame"},
  {id:"disciplina", label:"Disciplina", desc:"Completaste un reto colectivo de principio a fin.", icon:"target"},
  {id:"inspiracion", label:"Inspiración", desc:"Tus publicaciones recibieron 10 o más reacciones de apoyo.", icon:"sparkles"},
  {id:"transformacion", label:"Transformación", desc:"Completaste 3 o más retos colectivos.", icon:"trophy"},
  {id:"compromiso", label:"Compromiso", desc:"Llevas más de 30 días formando parte de la comunidad.", icon:"shield"}
];
function communityBadgesFor(stats){
  var out = [];
  if(stats.posts>=1 || stats.challengesJoined>=1) out.push("primer_paso");
  if(stats.activeDays>=5) out.push("constancia");
  if(stats.challengesCompleted>=1) out.push("disciplina");
  if(stats.reactionsReceived>=10) out.push("inspiracion");
  if(stats.challengesCompleted>=3) out.push("transformacion");
  if(stats.daysSinceJoined>=30) out.push("compromiso");
  return out;
}

