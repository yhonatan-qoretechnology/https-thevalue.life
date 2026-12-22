/* Textos del inicio 3D en español.
   Los títulos son listas de trozos: un texto normal, o { g: '...' } para el degradado de marca.
   Cambia aquí el contenido: las animaciones no dependen del texto. */
const IMG = 'assets/web/img/app/';
const OBJ = 'app/dev/Assets/objetos/';

export default {
  lang: 'es',
  preloader: {
    micro: 'Preparando tu recorrido de 300 días',
    fallback: 'Tu navegador no muestra 3D. Te enseñamos la versión ligera.'
  },
  hold: { label: 'Mantén pulsado para abrir', alt: 'o desliza', cue: 'Desliza', done: 'Abierto' },
  sound: { on: 'Apagar el sonido', off: 'Encender el sonido' },
  railLabel: 'Capítulos del inicio',

  hero: {
    title: ['Descubre tu propósito. Sé la versión de ti que siempre ', { g: 'soñaste.' }],
    text: 'Un programa de 300 días para conocerte, cambiar tu forma de pensar y medir tu crecimiento con tus propios datos.',
    cta: { label: 'Empieza gratis', href: '#membresia' },
    trial: ['días de Pro gratis, sin tarjeta.']
  },

  problem: {
    kicker: 'El problema',
    title: ['Mucho contenido. ', { g: 'Ningún camino.' }],
    text: 'Un curso a medias, una app de hábitos que ya no abres y un cuaderno de propósitos. Cada cosa va por su lado y ninguna te dice si estás avanzando.',
    pieces: ['Un curso a medias', 'Una app de hábitos', 'Un cuaderno', 'Meditación suelta'],
    meter: { label: 'Tu avance real', value: 'Sin medir' }
  },

  solution: {
    kicker: 'The Value',
    title: ['Todo tu crecimiento, ', { g: 'en un solo lugar.' }],
    text: 'Formación, análisis, tareas diarias, nutrición, ejercicio, sueño y comunidad, conectados en un solo método. Once módulos: un álbum que completas en 300 días.',
    facts: [['300', 'días de programa'], ['11', 'programas en 4 etapas'], ['1', 'ICP cada semana']],
    modules: [
      ['Creencias', OBJ + 'creencias-8.webp'], ['Mapa de tu vida', OBJ + 'mapaVida-7.webp'], ['Perdón', OBJ + 'perdon-3.webp'],
      ['Valores', OBJ + 'valores-12.webp'], ['Capacidades', OBJ + 'capacidades-11.webp'], ['Emociones', OBJ + 'emociones-4.webp'],
      ['Propósito', OBJ + 'proposito-9.webp'], ['Nivel de conciencia', OBJ + 'principios-3.webp'], ['Gratitud', OBJ + 'gratitud-12.webp'],
      ['Abundancia', OBJ + 'abundancia-3.webp'], ['Visualización', OBJ + 'visualizacion-2.webp']
    ]
  },

  personal: {
    kicker: 'Tu programa',
    title: ['Un plan que se ajusta ', { g: 'a ti.' }],
    text: 'Al crear tu perfil eliges tu programa. Ejercicio y nutrición se arman según él, y lo cambias cuando quieras desde Mi perfil.',
    states: [
      { id: 'basico', label: 'Básico', text: 'Cada día solo marcas si hiciste o no la tarea. Sin cantidades ni registros.' },
      { id: 'intermedio', label: 'Intermedio', text: 'Rutinas guiadas y plan de comidas con porciones. Registras lo principal.' },
      { id: 'avanzado', label: 'Avanzado', text: 'Rutinas exigentes, series y cargas, y tus calorías y macros al detalle.' }
    ]
  },

  demo: {
    kicker: 'La app',
    title: ['Así se ve tu día ', { g: 'en la app.' }],
    note: 'Pantallas reales de The Value con datos de ejemplo.',
    scenes: [
      { img: IMG + 'inicio.webp', title: 'Tu siguiente paso', text: 'La app te dice qué hacer hoy, en el orden correcto.',
        cards: [['Día 1 de 300', 'Tu recorrido empieza aquí'], ['Haz el test de Creencias', 'Cinco preguntas, un par de minutos']] },
      { img: IMG + 'creencias.webp', title: 'Tareas diarias', text: 'Cada módulo, con su test, sus pasos y su registro.',
        cards: [['Lo que crees decide', 'Lección de hoy'], ['Test · Lecciones · Registro', 'En el mismo orden siempre']] },
      { img: IMG + 'evolucion.webp', title: 'Mi evolución', text: 'Cómo estás cambiando, con lo que tú registras. No es una puntuación.',
        cards: [['Tu ICP, cada semana', 'Índice de Crecimiento Personal'], ['Mental · Emocional · Espiritual · Conductual', 'Las cuatro áreas que mide']] }
    ]
  },

  evolution: {
    kicker: '300 días',
    title: ['Cada día deja ', { g: 'una capa.' }],
    text: 'Lo que practicas no se pierde: se acumula. Tu recorrido se ordena en tres etapas de 100 días.',
    stages: [['Días 1–100', 'Construir los cimientos'], ['Días 101–200', 'Desarrollar el potencial'], ['Días 201–300', 'Transformar y consolidar']]
  },

  stat: {
    prefix: '×',
    from: 1, to: 19.79,
    title: ['Un 1 % al día no se nota. ', { g: 'En 300 días, lo cambia todo.' }],
    text: 'Mejorar un 1 % cada día te deja 19,8 veces por encima de tu punto de partida el día 300.',
    note: 'Ilustración matemática: 1,01 elevado a 300 es 19,8. No es una promesa de resultados.',
    day: 'Día'
  },

  body: {
    kicker: 'Cuerpo y mente',
    title: ['Entrena, come mejor y crece, ', { g: 'en la misma app.' }],
    items: [
      ['Ejercicios', 'Rutinas guiadas con fotos de cada ejercicio, cuenta atrás y calorías en vivo.'],
      ['Nutrición', 'Calorías y macros para tu objetivo, planes diarios y recetas con sus valores.'],
      ['Sueño y medidas', 'Tus horas de descanso, tu peso y tus medidas, con su tendencia.'],
      ['Un coach que te conoce', 'Te recuerda beber agua y celebra tus logros, con tus datos reales.']
    ],
    screens: [IMG + 'ejercicio.webp', IMG + 'nutricion.webp', IMG + 'sueno.webp', IMG + 'diario.webp'],
    notes: [
      ['Hora de entrenar', 'Rutina guiada · 20 min'],
      ['Agua', '6 de 8 vasos hoy'],
      ['Sueño', '7 h 30 min de descanso'],
      ['Mi diario', 'Guardado desde Gratitud']
    ],
    notesLabel: 'Ejemplos'
  },

  close: {
    title: ['Tu día 1 ', { g: 'empieza hoy.' }],
    text: '300 días para conocerte, cambiar tu forma de pensar y ver tu avance con tus propios datos.',
    trial: ['Pruébala ', '#days', ' días con todo Pro desbloqueado. Sin tarjeta y sin compromiso.'],
    main: { label: 'Empieza gratis', href: '#membresia' },
    second: { label: 'Ver planes', href: '#planes' },
    login: { pre: '¿Ya tienes cuenta?', label: 'Inicia sesión', href: 'app/' },
    secure: 'Pago seguro con Stripe o PayPal'
  },

  chapters: ['Inicio', 'El problema', 'Todo en un lugar', 'Tu programa', 'La app', '300 días', 'Un 1 % al día', 'Cuerpo y mente', 'Tu día 1'],
  fallbackObject: 'Logo de The Value'
};
