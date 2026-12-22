# DESIGN.md · Web de inicio «Álbum de 300 días»

Sacado del código que se entrega (`assets/web/css/13-inicio-album.css`). Cubre la vista de inicio: las secciones nuevas van dentro de `.alb`; las de antes conservan sus estilos. El resto de la web y la app no cambian.

## Idea

Los 11 módulos son un álbum. Cada objeto 3D de la app es un cromo que se pega en su hueco. Lenguaje Apple: blanco, gris claro, letra grande, la app real dentro del teléfono.

## Color

| Token | Valor | Uso |
|---|---|---|
| `--alb-ink` | #1D1D1F | Texto principal |
| `--alb-ink-2` | #424245 | Respuestas, texto largo |
| `--alb-muted` | #6E6E73 | Texto secundario |
| `--alb-line` | #D2D2D7 | Líneas |
| `--alb-bg` | #FFFFFF | Fondo |
| `--alb-gray` | #F5F5F7 | Secciones alternas |
| `--alb-gray-2` | #EDEDF0 | Huecos del álbum, puntos de días |
| `--alb-brand` | #6D4399 | Botón principal, enlaces, iconos, día actual |
| `--alb-grad` | naranja → rosa → morado | Solo marca (logo). No en texto. |

## Letra

- Familia: `-apple-system`, SF Pro, Hanken Grotesk de respaldo.
- Títulos: 700, interletrado negativo (−0,03 a −0,035 em), `text-wrap: balance`.
- Portada: `clamp(40px, 5.8vw, 78px)`. Secciones: `clamp(34px, 4.6vw, 60px)`.
- Entradilla: `clamp(17px, 1.5vw, 21px)`, color `--alb-muted`.
- Números con `tabular-nums`.

## Forma

- Ancho máximo 1120 px; margen lateral mínimo 22 px.
- Botones tipo píldora, 50 px de alto.
- Cromos: radio 20–24 px, ligera rotación por índice (`--i`).
- Teléfonos: marco oscuro, radio 52/42 px.

## Iconos e imágenes

- Iconos de línea de la app (sprite `alb-i-*`), trazo 1,9.
- Objetos 3D de arcilla: `app/dev/Assets/objetos/*.webp`.
- Capturas reales de la app: `assets/web/img/app/*.webp` (datos de ejemplo).
- Foto: `assets/web/img/cuerpo-mente.jpg`. Vídeo de portada: el de siempre.

## Movimiento (inicio-scroll.js + 14-inicio-scroll.css)

- Títulos: las palabras suben una a una al llegar (se repiten si vuelves a bajar).
- Textos grandes: se encienden palabra a palabra con el scroll.
- Bloques y tarjetas: suben y se asientan siguiendo el scroll, en escalera por columnas.
- Comunidad, App y panel: se abren desde un marco más pequeño (clip-path).
- Capas flotantes (coach, «tu programa de hoy», radar): otra velocidad (parallax).
- Portada: el texto sube y se desvanece; el video se acerca.
- Álbum en escritorio (≥1025 px y si cabe en pantalla): la sección se queda fija y los cromos se pegan uno a uno con una barra de progreso. En móvil se pegan al verlos.
- Solo transform, opacity y clip-path. Con «reducir movimiento» todo queda quieto y completo.

## Tamaños

- 1024 px: álbum de 4 columnas.
- 820 px: ICP y preguntas en una columna; teléfonos de «Cuerpo» en carrusel.
- 640 px: álbum de 2 columnas, botones a todo el ancho.

## Capítulos (21 dic · referencia geodehabits.org) — 15-inicio-geode.css + inicio-geode.js

- Menú en píldora flotante: oscura sobre el video, clara después. La promoción va en una píldora debajo y se recoge al bajar.
- Raíl de capítulos a la derecha (15 puntos, nombre al pasar el ratón). En móvil queda la barra fina de arriba.
- Escenario fijo detrás de todo: cielo pastel de marca, dos halos, colinas y destellos. Alterna tono «amanecer» y «atardecer» por capítulo.
- Títulos display: 800, −0,048 em, interlineado 0,98, alineados a la izquierda.
- Objetos 3D de la app flotando por capítulo, con profundidad (tamaño, desenfoque y parallax).
- La app: el teléfono se queda fijo y su pantalla cambia con cada paso (en móvil, cada paso lleva su pantalla).
- La portada se recoge en una tarjeta redondeada al bajar.
- Mini gráficas en los datos de «Todo tu crecimiento».

## Inicio 3D (21 dic) — isla React en frontend/inicio3d

Sustituye la portada y las secciones que cuenta la historia. Después siguen Lecciones, Explora, Tu ICP, Planes, Descarga, Comunidad, Comparativa, Preguntas y el cierre.

- Escenario fijo de 2300vh (1900vh en móvil) con 9 capítulos en una línea de tiempo maestra (GSAP + ScrollTrigger, scrub 1) y Lenis en el mismo ticker.
- Capas: fondo atmosférico (video de portada → cielos pastel de marca), WebGL (logo de The Value en 3D: piedra cerrada → arcilla y cristal), partículas y piedras, textos HTML, dispositivos y tarjetas, menú, raíl, preloader.
- Títulos con SplitText por líneas y palabras con máscara; entran desde abajo y salen hacia arriba; todo reversible.
- Contenido en src/content (es/en), tramos en src/config/chapters.js, estados del objeto en src/config/states.js, coreografía en src/config/choreography.js.
- Tipografía de marca (Plus Jakarta Sans) en vez de Figtree; degradado de marca (#F39143 → #E2687A → #7A3FB0) a 100°.
- Sin WebGL: logo plano que sigue el mismo recorrido. Sin JavaScript: portada HTML sencilla.
- Fondo en movimiento con el scroll (22 dic): luces, sol, colinas en bucle y polvo se desplazan y giran a distintas velocidades; en 3D las partículas y piedras suben por capas (más cerca, más rápido) y vuelven a entrar por abajo. Tras la historia, soles, colinas y destellos del escenario fijo siguen moviéndose con el scroll. Con «reducir movimiento» el fondo queda quieto.

## Ajustes del inicio (22 dic)

- Márgenes laterales de la historia: --gx = clamp(24px, 6.5vw, 128px); en teléfono 24px a cada lado (también en las secciones de después).
- Los desplegables del menú (Nosotros, idioma) van por encima de la promoción.
- Cambiar de idioma muestra una precarga breve («Cambiando idioma») mientras se cambian los textos y se rehace la historia.
- Menú de móvil: «Nosotros» es un botón que abre y cierra su submenú; empieza recogido cada vez que se abre el menú.
- Teléfono (≤600px): sin «Mantén pulsado» (el logo se abre deslizando); el objeto 3D es algo más pequeño y alto, el anillo de módulos baja para no quedar bajo el menú, y en «300 días» el conjunto sube para no pisar el texto.

## Interiores (21 dic) — 16-interiores.css + interiores.js

- Menú en píldora igual en toda la web; la página activa se marca.
- Programa: marquesina infinita de los 11 programas y producto fijo por etapas (números con contorno, etapa, título, texto, separador, dato).
- Planes: tres tarjetas (prueba, Programa completo en oscuro, mensual) con selector euros / pesos colombianos aproximados.
- Nosotros · Propósito: marquesina de lo que conecta The Value.
