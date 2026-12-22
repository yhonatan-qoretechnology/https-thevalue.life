# Inicio 3D de The Value

Isla React dentro de la web PHP. Cuenta la historia del inicio en 9 capítulos con
Three.js, GSAP (ScrollTrigger y SplitText) y Lenis.

## Dónde está cada cosa

- `src/content/es.js`, `src/content/en.js` — todos los textos, imágenes y datos de ejemplo.
  Cambia el contenido aquí sin tocar las animaciones.
- `src/config/chapters.js` — capítulos, su tramo del scroll (en %), altura total y tonos de fondo.
- `src/config/motion.js` — tiempos, curvas y opciones de Lenis.
- `src/config/states.js` — cómo está el objeto 3D en cada capítulo.
- `src/three/` — la escena 3D (logo de The Value en arcilla y cristal).
- `src/components/` — preloader, escenario, capítulos, teléfono, sonido.
- `src/lib/` — scroll (Lenis + ScrollTrigger), audio, utilidades.

## Compilar

    npm install
    npm run build

Escribe `assets/web/inicio3d/inicio3d.js` e `inicio3d.css`, que carga `backend/views/web/layout.php`.
Sube a git los archivos compilados: el hosting no compila.
