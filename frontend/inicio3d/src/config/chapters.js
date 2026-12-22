/* Capítulos de la historia: su tramo del scroll (en % del recorrido total),
   cómo se reparten sus cuatro momentos y el tono del fondo.
   La historia mide 2300vh en escritorio y 1900vh en móvil. */
export const STORY_VH = { desktop: 2300, mobile: 1900 };

/* Entrada 0–20 %, permanencia 20–75 %, salida 75–100 % de cada tramo */
export const PHASES = { enter: 0.2, leave: 0.75 };

export const CHAPTERS = [
  { id: 'hero',      from: 0,  to: 10,  tone: 'night' },
  { id: 'problem',   from: 10, to: 20,  tone: 'mist' },
  { id: 'solution',  from: 20, to: 30,  tone: 'dawn' },
  { id: 'personal',  from: 30, to: 42,  tone: 'level' },
  { id: 'demo',      from: 42, to: 65,  tone: 'lilac' },
  { id: 'evolution', from: 65, to: 75,  tone: 'dusk' },
  { id: 'stat',      from: 75, to: 83,  tone: 'pale' },
  { id: 'body',      from: 83, to: 93,  tone: 'mist' },
  { id: 'close',     from: 93, to: 100, tone: 'dawn' }
];

/* Colores del fondo atmosférico: arriba, abajo, halo */
export const TONES = {
  night: ['#140F1A', '#2A1A33', '#6D4399'],
  mist:  ['#F7EFF6', '#EEE4F6', '#C99BEA'],
  dawn:  ['#FFF4EA', '#FBE5EE', '#F6A97E'],
  level: ['#F4EEFA', '#ECE4F8', '#C3A7F0'],
  lilac: ['#F6F0FB', '#EDE5F8', '#C99BEA'],
  dusk:  ['#EEE4F8', '#E3D5F2', '#A985E0'],
  pale:  ['#FCF6F8', '#F6EBF3', '#F2A6B8']
};

/* En el capítulo «Tu programa» el fondo cambia con el programa elegido */
export const LEVEL_TONES = {
  basico:     ['#F2EEFB', '#E6E2F8', '#B3A3EE'],
  intermedio: ['#FCEFF6', '#F4E0EF', '#E79AC0'],
  avanzado:   ['#FFF0E5', '#FBDFE2', '#F39A6B']
};
