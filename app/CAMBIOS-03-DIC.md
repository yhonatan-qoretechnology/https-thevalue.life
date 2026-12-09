> **Nota del proyecto (MVC):** este registro viene del paquete del 3-4 de diciembre (partes 8 a 17). En esta estructura las rutas cambian:
> `app/app.js` → `backend/resources/panel/js/` (se construye en `assets/panel/js/app.js` con `php backend/bin/build-app.php`), `app/style.css` → `backend/resources/panel/css/` (se construye en `assets/panel/css/style.css`),
> `app/index.html` → `backend/views/panel/layout.php` + `assets/panel/js/tema.js`, `index.html` → `backend/views/web/layout.php` + `assets/web/`.
> No hay `api/config.php`: la configuración va en `.env`. La versión de caché (`?v=`) la pone sola la función `$asset`, no hace falta tocar `20261204d`.
> Módulos nuevos: `3960-…` a `3967-…` (JS, partes 8 a 16) y `230-…` a `236-…` (CSS, partes 9 a 16). La parte 15 (solo modo claro) y la 17 (duraciones) cambian módulos que ya existían.

# Cambios del 3 de diciembre

Van sobre los paquetes del 25, 26 y 27 de noviembre (ver sus `CAMBIOS-…`). Este paquete incluye todo lo anterior.
No reemplaces el `.env` (no viene en este paquete).

## Parte 17 (4 de diciembre): listado de meditaciones actualizado

- Las 37 meditaciones figuran ya como listas (antes había 20 pendientes).
- Carpetas y nombres de archivo no cambian.
- Se actualizó la duración de las 20 que estaban pendientes (módulos I, III, IV, V y VII) con la del archivo final.
- `app/dev/Assets/meditaciones/LEEME.txt` lleva la lista nueva.

Archivo: `app/app.js` (tabla `MED_MEDIA`).

## Parte 16 (4 de diciembre): test con respuestas concretas

- Los test de Tareas diarias ya no piden un número del 1 al 10. Cada pregunta trae sus respuestas escritas.
- Cada pregunta lleva su explicación debajo, entre paréntesis y en letra más pequeña.
- Perdón › Test: 9 preguntas. Las respuestas son frases propias de cada pregunta
  (por ejemplo, de «Niego o evito lo que me dolió» a «Reconozco mi dolor incluso cuando es incómodo»).
- Creencias › Test: 37 creencias con «No», «Un poco», «No estoy seguro», «Bastante» y «Sí, totalmente».
- Creencias › evaluación de 8 aspectos: mismo formato que el test de Perdón.
- Abundancia, Gratitud, Visualización, Valores y Mapa de tu vida: las 5 frases pasan a ser preguntas.
  Unas se responden con frecuencia («Nunca» a «Siempre») y otras con «No», «No estoy seguro», «En parte» o «Sí».
- Capacidades y Emociones ya tenían respuestas escritas: su explicación ahora va entre paréntesis.
- Por dentro se guarda la misma nota de antes, así que Resultados, el historial y los test ya hechos siguen valiendo.

Código: bloque «4 dic · Parte 16» en `app.js` (`P16_*`, `p16*`), preguntas `P12_MOD` y estilos `.p16-*`.

## Parte 15 (4 de diciembre): solo modo claro

- Se quitó el botón de cambio entre modo claro y oscuro: en la pantalla de entrada, en la barra superior
  y en el carril lateral.
- Se quitó la fila «Tema» de Configuración › Preferencias.
- La app y la web se ven siempre en modo claro, aunque el dispositivo esté en oscuro o el usuario
  hubiera elegido oscuro antes.

Archivos: `app/app.js`, `app/index.html` e `index.html` (la web). Los estilos del modo oscuro siguen en el
CSS, sin uso, por si se quiere recuperar.

## Parte 14 (4 de diciembre): un vídeo por meditación

- Cada una de las 37 meditaciones tiene ahora un solo vídeo, su audio y sus subtítulos, con la voz de Claire.
- Los archivos se suben a mano a `app/dev/Assets/meditaciones/<carpeta del módulo>/`, con el nombre del listado.
  Ejemplo: `app/dev/Assets/meditaciones/II-gratitud/II-1-reconocer-y-agradecer-lo-que-tengo.mp4`, `.mp3` y `.vtt`.
  La lista completa está en `app/dev/Assets/meditaciones/LEEME.txt`.
- Respeta mayúsculas, guiones y carpetas: en el servidor `II-gratitud` y `ii-gratitud` no son lo mismo.
- «Vídeo / Solo audio» debajo del reproductor. El audio usa el MP3 y, si falta, el sonido del vídeo.
- Los subtítulos `.vtt` se activan desde el propio reproductor.
- Si un archivo no está en el servidor, esa meditación muestra «Vídeo en preparación» y se puede leer el guion.
- Al terminar el vídeo o el audio se registra la práctica, una vez al día.
- La duración que se muestra es la real de cada archivo, según el listado.
- Visualización usa los archivos de VIII · Abundancia.
- Ya no se usan los 38 vídeos por etapas del 3 de diciembre (`abundancia-N-NN` y `perdon-NN`): se pueden
  borrar del servidor. Tampoco hacen falta los 5 zips `the-value-meditaciones-….zip`.

Código: bloque «4 dic · Parte 14» en `app.js` (datos `MED_MEDIA`, funciones `p14*`) y estilos `.p14-*`.

## Parte 13: las 37 meditaciones del Libro Maestro

- Las 37 meditaciones llevan el contenido de «Libro Maestro de Meditaciones · The Value»:
  título, objetivo, duración, nivel, técnica, introducción, guion por fases y ejercicio posterior.
- Son 9 módulos: Fortalezas (Capacidades), Gratitud, Mapa de tu vida, Emociones, Creencias, Perdón, Valores,
  Abundancia y Propósito. Visualización sigue mostrando las 4 de Abundancia.
- Cada ficha muestra su código del libro (por ejemplo, «Meditación II.1»), «De qué trata», la duración
  calculada en el libro, el nivel, la técnica y cuándo hacerla.
- El guion se lee por fases, con la duración de cada una. Solo sale lo que se dice en voz alta, sin las
  indicaciones de locución y música.
- Títulos que cambian: «Comprendiendo y profundizando en mis valores», «Transformando mis valores en mi
  identidad», «Integrar mi propósito y comenzar a vivirlo» y «El tribunal interior (sesión extendida)»
  (antes «Meditación para perdonar»).
- Perdón: primero las 4 del recorrido y al final la sesión extendida. «Perdonar a quienes me hicieron daño»
  y «El tribunal interior» llevan el aviso de seguridad que pide el libro.
- Los ids no cambian: se conservan el progreso, las notas y los registros de cada persona.

**Vídeos.** (Cambiado en la parte 14: ahora hay un vídeo nuevo por meditación.) Antes: Abundancia (y Visualización) y «El tribunal interior» conservaban sus vídeos. Esos vídeos
siguen el guion anterior, que era más largo: el guion nuevo dura unos 12 min por meditación (29 min el tribunal).
La ficha lo avisa junto al guion. Las otras 32 siguen con «Vídeo en preparación».
Para grabar las 37 con el guion nuevo, los textos están en `libro/libro.json` (no va en el paquete).

Código: bloque «3 dic · Parte 13» en `app.js` (datos `MED_LIBRO`, funciones `p13*`) y estilos `.p13-*`.

## Parte 12: primero el test, luego las tareas

- En Tareas diarias, la pestaña de tareas de cada módulo sale con candado hasta hacer su test.
- Al abrirla bloqueada aparece «Primero, el test de…». Al guardar el test, las tareas se abren.
- Creencias, Emociones, Perdón y Capacidades usan el test que ya tenían: el botón lleva a su pestaña Test.
- Abundancia, Gratitud, Visualización, Valores y Mapa de tu vida estrenan un test inicial de 5 frases
  (de «Nunca» a «Siempre»). Da una nota de 1 a 5 y queda guardada.
- En Mapa de tu vida se bloquean Registrar, Línea de vida, Aprendizajes, Recuerdos y Consolidado.
- El bloqueo vale también para quien ya usaba la app. El administrador no tiene bloqueo.

Los tests nuevos se guardan en `config/settings.profile.modTests`. No hay que tocar la base de datos.
Código: bloque «3 dic · Parte 12» en `app.js` (funciones `p12*`, preguntas en `P12_MOD`) y estilos `.p12-*`.

## Parte 11: la comunidad como red social

**Muro tipo red social.**
- Arriba, la fila de miembros con su foto y su nivel. Al tocar uno se abre su perfil.
- Cada publicación muestra el nivel y la ciudad de su autor, sus fotos o vídeo, reacciones y comentarios.
- Botón para escribirle un mensaje directo al autor desde la publicación.
- Los perfiles muestran nivel, racha, ciudad y programa, con «Seguir» y «Mensaje».
- El perfil de la comunidad es el mismo de Configuración › Mi perfil.

**Cerca de ti, en vivo.**
- Con la ubicación activada, mientras la pestaña está abierta se actualiza tu zona y la lista de personas cercanas.
- La lista da la distancia aproximada y el nivel de cada persona. Sigue mostrando solo una zona de unos 10 km.
- Al salir de la pestaña se deja de seguir la ubicación.

**10 usuarios de demostración.**
- Diez perfiles de prueba con 12 publicaciones, reacciones y comentarios. Todos llevan la etiqueta «Demo».
- Los ve toda la comunidad. Salen en el muro, en los perfiles y en «Cerca de ti» (colocados alrededor de la zona de cada persona).
- No se guardan en la base de datos: viven en la app. Sus fechas son relativas a hoy, así el muro siempre se ve activo.
- El administrador los apaga o los activa con la barra que le sale arriba del muro.
  Se guarda en `config/gamificationConfig.communityDemoOff`.

**Botón de Comunidad.** En el menú lateral lleva el degradado de la marca. En los otros menús va en morado.

Código: bloque «3 dic · Parte 11» en `app.js` (funciones `p11*`, datos `P11_DEMO` y `P11_POSTS`) y estilos `.p11-*`.

## Parte 10: Cuerpo conectado al perfil

**Cuerpo ya no tiene «Físico».** Quedan Ejercicios, Nutrición y Sueño. Las medidas van en
Mi perfil › Tu físico. Los enlaces antiguos a Físico abren Ejercicios.

**«Tu plan» según el programa del perfil.** Sale arriba en Ejercicios y en Nutrición:
- **Básico:** solo se marca si se hizo o no la tarea del día («Sí, la hice» / «Hoy no»). Con una idea de rutina suave.
- **Intermedio:** las sesiones de la semana con rutinas de su nivel, y el plan de comidas con porciones.
- **Avanzado:** rutinas exigentes, y calorías y macros del día frente al objetivo.
- Las rutinas se eligen por programa, sexo y objetivo. Los días por semana salen de la bienvenida.
- Cada tarjeta muestra la semana: días hechos, días que no y el de hoy.
- «Sí, la hice» cuenta como entrenamiento del día para los retos y para «Tu programa de hoy».
- Sin programa elegido, la tarjeta lleva a Mi perfil.

Lo marcado se guarda en `config/settings.profile.planChecks`. No hay que tocar la base de datos.
Código: bloque «3 dic · Parte 10» en `app.js` (funciones `p10*`) y estilos `.p10-*` en `style.css`.

## Parte 9: perfil y registro

**Configurar el perfil es obligatorio para entrar.**
- Un usuario nuevo no puede cerrar la bienvenida hasta completar su perfil básico:
  nombre, apellidos, usuario, fecha de nacimiento, sexo, ciudad y programa.
- Mientras falta algo no hay «Ahora no» ni botón de cerrar. Tampoco se cierra con Escape ni tocando fuera.
- Al terminar el perfil básico sale «Tu perfil básico está listo»: puede entrar a la app o seguir
  con nutrición, actividad, descanso y crecimiento. Eso se puede completar después.
- A los usuarios que ya existían les pide solo lo que les falte (por ejemplo, la ciudad y el programa).
- El administrador no pasa por este paso.

**Ciudad obligatoria.** Se pide en la bienvenida. En Mi perfil no se puede dejar vacía: se conserva la anterior.

**Programa: Básico, Intermedio o Avanzado.** Se elige en la bienvenida y se cambia en Mi perfil › Tu físico.
Se guarda en `config/settings.profile.trainingLevel`. Rutinas y dietas lo usan (parte 10).

**Mi perfil, rehecho.**
- Sin «Personalización» en el menú.
- Cabecera con foto, usuario, ciudad, programa y el porcentaje de perfil completo.
- Tarjetas en dos columnas, con los campos en rejilla.
- «Tu físico»: sexo, altura, peso, cintura, cadera, pecho, brazo y muslo, más el programa.
- «Tu perfil en la comunidad»: vista previa de cómo te ven, con tu nivel.

**Un solo perfil.** La presentación, los intereses, los objetivos y la ciudad de Mi perfil son los del
perfil de la comunidad. Si se cambian en un lado, cambian en el otro. Se puede ocultar la ciudad.

**Ubicación.** En Mi perfil se activa la ubicación para «Cerca de ti». Solo se comparte una zona
aproximada de unos 10 km. Se actualiza sola cada vez que la persona entra, si el navegador tiene permiso.
Usa las rutas que ya existían (`users/zone` y `users/nearby`). No hay que tocar la base de datos.

Código: bloque «3 dic · Parte 9» en `app.js` (funciones `p9*`, `tvNivel`, `tvBasicMissing`) y estilos
`.pf2-*` y `.p9-*` al final de `style.css`.

## Parte 8: Visualización con los mismos vídeos de Abundancia

**Mismos vídeos y títulos.**
- Las 4 meditaciones de Visualización usan los vídeos y audios de las 4 de Abundancia.
- Llevan sus títulos: «Abrir la mente a nuevas posibilidades», «Permitirte imaginar»,
  «Dar dirección a tus deseos» y «La vida no siempre ocurre como esperamos».
- Tienen las mismas partes, con el título de cada vídeo, y la misma duración: 22, 22, 22 y 25 min.
- Conservan su descripción, su progreso y su registro, aparte de los de Abundancia.
- Igual en Tareas diarias › Visualización, en ICP › Visualización y en la biblioteca de Meditaciones.

**Otros detalles.**
- Al registrar una sesión de Visualización sale «Sesión registrada» con su título, como en las demás.
- En el Inicio de Visualización, la tarjeta de Meditaciones dice «Te ayuda a imaginar y pasar a la acción»
  (antes «Visualizaciones guiadas cortas»).
- No hay vídeos nuevos: usa los mismos archivos de `app/dev/Assets/meditaciones/`.

**Proyecto completo.** Además del zip de cambios, hay un zip con el proyecto entero
(`the-value-completo-…zip`). Lee su `LEEME-COMPLETO.md`.

## Parte 7: las meditaciones con sus vídeos

**Los vídeos ya van dentro.**
- Los 38 vídeos (y sus audios) del chat «Meditaciones guiadas con ElevenLabs», con la voz de Jhenny.
- Van en `app/dev/Assets/meditaciones/`, repartidos en 5 zips, uno por meditación:
  `the-value-meditaciones-abundancia-1.zip` … `-abundancia-4.zip` y `the-value-meditaciones-perdon.zip`.

**Cada parte lleva el título de su vídeo.**
- En la lista de partes, en la barra de debajo del vídeo y en el aviso de «Siguiente» sale el título tal cual
  aparece en la portada del vídeo. Por ejemplo, «Primera etapa. Reconocer tu mentalidad actual».
- Las meditaciones siguen con el título de su guion: «Abrir la mente a nuevas posibilidades»,
  «Permitirte imaginar», «Dar dirección a tus deseos», «La vida no siempre ocurre como esperamos»
  y «Meditación para perdonar».

**Duraciones reales.** Cada parte muestra lo que dura su vídeo, y cada meditación la suma de sus partes:
Abrir la mente a nuevas posibilidades 22 min, Permitirte imaginar 22 min, Dar dirección a tus deseos 22 min,
La vida no siempre ocurre como esperamos 25 min y Meditación para perdonar 30 min.

**«Solo audio».** Usa el MP3 de la parte. Si en el servidor no está el MP3, usa el audio del propio vídeo.

## Cómo subirlo

1. Sube el zip de código y copia su contenido encima del sitio, como siempre (versión `20261204d`).
   Puede ser el de cambios (`the-value-cambios-2026-12-03-parteN.zip`) o el completo
   (`the-value-completo-2026-12-03-parteN.zip`), siempre el de número más alto.
2. Sube los vídeos, audios y subtítulos de las meditaciones a `app/dev/Assets/meditaciones/<carpeta del módulo>/`,
   con los nombres de `app/dev/Assets/meditaciones/LEEME.txt` (parte 14).
3. Comprueba en la app: Tareas diarias › Abundancia, Visualización y Perdón › Meditaciones.

## Archivos que cambian desde el paquete del 24 de noviembre

- `index.html` (web)
- `app/index.html` (versión `20261204d`, para que los navegadores carguen lo nuevo)
- `app/app.js`
- `app/style.css`
- `app/dev/Assets/meditaciones/LEEME.txt` (lista de vídeos y audios con su título)
- `app/data/` (`alimentos-co.json`, `alimentos-es.json` y `.htaccess`, del 25 de noviembre)
- `api/lib/auth.php` (del 25 de noviembre)
- En los zips de meditaciones: `app/dev/Assets/meditaciones/*.mp4` y `*.mp3`
