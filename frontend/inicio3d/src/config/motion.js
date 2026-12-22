/* Tiempos y curvas. Cambia aquí cómo se siente el movimiento. */
export const MOTION = {
  scrub: 0.5,                       // segundos que tarda la animación en alcanzar al scroll (más bajo = más ágil)
  lenis: { lerp: 0.12, wheelMultiplier: 1, smoothWheel: true },
  title: { in: 'power3.out', out: 'power2.in', inY: 105, outY: -80 },
  text:  { inY: 12 },
  holdSeconds: 1.1,                 // mantener pulsado para abrir
  openAt: 0.092,                    // punto del recorrido donde el objeto ya está abierto
  preloaderMin: 900,                // ms mínimos del preloader
  preloaderMax: 6500                // si algo tarda más, se entra igual
};
