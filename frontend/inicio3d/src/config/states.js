/* Estado del objeto 3D en cada capítulo. La escena lo interpola con el scroll.
   x, y, z: posición · rx, ry, rz: giro extra · s: escala · open: 0 piedra cerrada, 1 logo abierto
   scatter: piezas sueltas · glow: luz del centro · layers: capas de los 300 días (0–3)
   warm: luz fría (0) o cálida (1) · cam: distancia de la cámara */
export const BASE = { x: 1.9, y: 0.25, z: 0, rx: 0.35, ry: -0.55, rz: 0, s: 0.66, open: 0, scatter: 0, glow: 0.15, layers: 0, warm: 0.2, cam: 11, show: 1 };

export const STATES = {
  heroOpen:  { x: 1.9,  y: 0.3,  z: 0,    rx: 0.05, ry: 0.0,  rz: 0,    s: 0.7,  open: 1, scatter: 0, glow: 1,    warm: 0.6 },
  problem:   { x: 2.3,  y: 0.05, z: -0.6, rx: 0.4,  ry: 0.7,  rz: 0.2,  s: 0.6, open: 1, scatter: 1, glow: 0.15, warm: 0.15 },
  solution:  { x: 2.1,  y: -0.1, z: 0,    rx: 0.1,  ry: -0.2, rz: 0,    s: 0.6,  open: 1, scatter: 0, glow: 1,    warm: 0.9 },
  personal:  { x: 2.2,  y: -0.6, z: 0,    rx: 0.2,  ry: 0.4,  rz: 0,    s: 0.55,  open: 1, scatter: 0, glow: 0.8,  warm: 0.5 },
  demo:      { x: 4.8,  y: 1.9,  z: -5,   rx: 0.3,  ry: 1.2,  rz: 0.1,  s: 0.38,  open: 1, scatter: 0, glow: 0.6,  warm: 0.4 },
  evolution: { x: -1.7, y: 0.35, z: 0,    rx: 0.75, ry: -0.4, rz: 0,    s: 0.55, open: 1, scatter: 0, glow: 0.9,  warm: 0.6, layers: 3 },
  stat:      { x: 0,    y: 2.1,  z: -4,   rx: 0.2,  ry: 0.9,  rz: 0,    s: 0.32, show: 0,  open: 1, scatter: 0, glow: 1,    warm: 0.8, layers: 3 },
  body:      { x: 3.4,  y: 1.5,  z: -3,   rx: 0.3,  ry: -0.8, rz: 0,    s: 0.34, show: 0, open: 1, scatter: 0, glow: 0.7,  warm: 0.5, layers: 0 },
  close:     { x: 0,    y: 1.55, z: 0,   rx: 0.05, ry: 0.0,  rz: 0,    s: 0.36, show: 1, open: 1, scatter: 0, glow: 1,    warm: 0.8, layers: 0 }
};

/* Cómo cambia el objeto con el programa elegido (Básico, Intermedio, Avanzado) */
export const LEVELS = [
  { scale: 0.9,  spin: 0.35, gloss: 0.15, warm: 0.1 },
  { scale: 1.0,  spin: 0.8,  gloss: 0.55, warm: 0.5 },
  { scale: 1.12, spin: 1.5,  gloss: 0.95, warm: 1 }
];
