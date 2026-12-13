# Cambios del 11 y 12 de diciembre (partes 18 a 22)

> **Nota del proyecto (MVC):** este registro viene del paquete del 11-12 de diciembre. En esta estructura las rutas cambian:
> `app/app.js` → `backend/resources/panel/js/` (se construye en `assets/panel/js/app.js` con `php backend/bin/build-app.php`), `app/style.css` → `backend/resources/panel/css/`,
> `index.html` (web) → `backend/views/web/` (partials y pages) + `assets/web/css` y `assets/web/js`.
> Módulos nuevos del panel: JS `3968`-`3971` y CSS `237`-`241`. En la web: `assets/web/css/11-menu-adaptable.css` y `assets/web/js/historia.js`.
> El `app/.htaccess` del paquete (compresión) se añadió en el `.htaccess` raíz, porque aquí los archivos pesados se sirven desde `/assets`, no desde `/app`.
> La prueba gratis primero y el precio en pesos ya están en el registro: el precio en pesos solo aparece si el servidor expone `tasaCOP` (de momento no lo expone, así que no se muestra).

## Parte 22 (12 de diciembre): ajustes de la auditoría de experiencia de uso

- **Día del reto por persona:** el reto de 300 días empieza el día en que se crea la cuenta («Día 1 de 300»).
  Antes era una fecha fija (3 de noviembre) para todos. Se usa `profile.retoInicio` si existe; si no, la fecha
  de alta de la cuenta (`accountCreatedAt`). Las cuentas antiguas sin fecha de alta siguen con el 3 de noviembre.
- **Registro (web):** la prueba gratis sale primero y viene marcada; los planes de pago siguen disponibles.
  Si el país es Colombia, el resumen muestra el precio aproximado en pesos (`tasaCOP`, editable en la
  configuración de la web; hoy 3.800 COP por euro). El cobro sigue en euros.
  Al terminar, la sesión queda iniciada: «Entrar a la app» abre la app sin volver a pedir la contraseña,
  y el botón Atrás ya no vuelve al formulario de pago. Nombre y apellidos deben llevar letras (sin símbolos).
- **Saludos neutros:** «Te damos la bienvenida…» en lugar de «Bienvenido…».
- **Accesibilidad:** con el inicio de sesión o la ventana de lección abiertos, el fondo queda inactivo,
  el foco no se escapa y vuelve a la página al cerrar. Enlace «Saltar al contenido» con el teclado.
  Títulos pequeños de color de módulo y textos grises de las lecciones con contraste suficiente (4,5:1).
- **Carga:** pantalla con el logo y una barra mientras baja la app. Nuevo `app/.htaccess` que comprime
  `app.js` y `style.css` (de 7,6 MB a unos 2 MB). Si en el servidor ya existe un `app/.htaccess`,
  añade su contenido en lugar de reemplazarlo.
- **Al recargar** se vuelve a la misma sección, al mismo curso y a la misma lección.
- **Borradores:** lo escrito en ejercicios y tareas se guarda solo en este navegador y se recupera
  con el aviso «Recuperamos tu borrador sin guardar».
- **Lecciones:** «Marcar como completado» solo se activa con el ejercicio, la tarea y la evaluación hechos;
  mientras tanto dice qué falta. Al hacer las tres, la lección se marca sola, como antes.
- **Barras de porcentaje:** sin responder ya no muestran el círculo en la mitad; dicen «Sin responder».
- Archivos que cambian: `index.html` (web), `app/app.js`, `app/style.css`, `app/index.html` y `app/.htaccess` (nuevo).
  Versión 20261212e.

## Parte 21 (12 de diciembre): ICP · cursos y Visualización

- **Números → porcentaje:** en todos los cursos del ICP, las filas de botones 0–10 o 1–10 (test, ejercicios,
  temas) se muestran como una barra de 0 % a 100 %. Por dentro se guarda el número equivalente, así que
  las respuestas anteriores siguen valiendo.
- **Lista de lecciones al estilo Mindvalley** (todos los cursos): portada en cada lección, minutos estimados,
  módulos plegables con «x de y completadas» y marca de completada o candado.
- **Botón «Todas las lecciones»** más visible, arriba de cada lección.
- **Al completar una lección** se abre una ventana: «¡Bien hecho! Lección N completada», estrellas de 1 a 5,
  «Continuar a la lección N+1» y «Volver a todas las lecciones». La valoración se guarda en el perfil
  (`lessonRatings`) y se puede cambiar al final de la lección.
- **Al terminar las 12 lecciones:** «¡Felicitaciones! Has terminado el curso», botón a la evaluación final
  e insignia nueva «Curso terminado» (1, 3, 6 y 10 cursos). La lista de lecciones también lo muestra.
- **Temas:** se quitó el bloque «Aplícalo a tu vida».
- **Visualización:** la lección 3 explica las 10 técnicas una a una (para qué sirven, pasos, minutos y por qué
  funcionan); el ejercicio de la lección 4 se divide en tres preguntas (escena, obstáculo y plan);
  las 24 preguntas de la evaluación final se reescribieron más claras (mismas respuestas correctas)
  y las opciones se ven como botones de elección.
- **Biblioteca › Referencias:** los libros de divulgación y desarrollo personal se añaden solos al catálogo
  de libros por leer (ICP › Catálogo) como «pendiente», sin duplicar.
- Archivos que cambian: `app/app.js`, `app/style.css`, `app/index.html` (versión 20261212d).

## Parte 20 (12 de diciembre): Visualización

- **Menú:** Registro · Tareas diarias · Evolución · Técnicas. Se quitó «Biblioteca»; «Resultados» pasa a llamarse
  «Evolución» y «Mis técnicas» pasa a «Técnicas», al final.
- **Test de 5 preguntas** (desbloquea las tareas): cada pregunta se responde con una barra de 0 % a 100 %.
  Vale para los cinco módulos que lo usan: Abundancia, Gratitud, Visualización, Valores y Mapa de tu vida.
  Por dentro se guarda de 1 a 5 como antes (1 + % / 25), así que los test ya hechos siguen valiendo.
- **Registro:** primero se elige una de las 10 técnicas; cada técnica tiene sus tres preguntas.
  «Cuánto lo deseas» y «Cuánto crees que puedes» son barras de 0 % a 100 % (no salen en «Lugar de calma»).
  La primera pregunta tiene un botón «?» con la explicación de cómo visualizar con detalle.
  Se quitó el texto «Descríbelo con los sentidos…» y se añadió la fecha en que se cumplirá (opcional).
- **Tareas diarias:** se quitó la visualización guiada de 1 minuto (la cuenta atrás de respiración).
  Ahora se elige una de las cuatro meditaciones y se empieza.
- **Evolución:** cada visualización muestra su técnica, la fecha de cumplimiento y el deseo y la confianza en %.
  El botón «Visualizar ahora · 1 minuto» pasa a «Practicar con una meditación».
- **Descripción:** se quitó «Qué significan tus resultados».
- Datos: cada visualización guarda además `tec` (técnica) y `fecha`. `des` y `conf` siguen de 0 a 10 (% / 10).
- Código: bloque «12 dic · Parte 20» en `app.js` (`P20_*`, `p20*`) y la barra común `tvPctHTML` (`.tv-pct`).

## Parte 19 (12 de diciembre): meditaciones que no se cortan y web

### Meditaciones (app)
- **Arreglado:** las meditaciones sonaban unos segundos y se callaban, y los vídeos grandes no llegaban a cargar.
  La causa era el refresco automático de datos (cada 15 s), que volvía a pintar la página y sustituía el reproductor.
  Ahora, mientras haya un vídeo o audio empezado, el refresco espera. Afecta a todas las meditaciones de la app.

### Web (`index.html`)
- Titular del héroe: «Descubre tu propósito. Sé la versión de ti que siempre soñaste.» La sección siguiente,
  que repetía esa frase, pasa a «Todo tu crecimiento personal, en un solo lugar.»
  Ojo: si en Administración › Web hay un «Titular» escrito, ese manda sobre este.
- Tarjetas de los 11 pasos: se quitó «Paso N · Origen / Quién eres…»; quedan solo los títulos.
- Menú de escritorio y de móvil: «ICP (Índice de Crecimiento Personal)».
- Historia: nueva, con el texto de David, en seis capítulos con menú fijo: la racha (contador animado y
  «Ver mi respuesta»), el cuaderno (cuatro pestañas), por qué 300 días (barra de 1 a 300 que enciende los
  31 niveles), la motivación (tres tarjetas), el nombre (cita) y lo que es hoy (con botones).
- Móvil y tableta: titular más contenido, menú de hamburguesa por debajo de 1200 px, textos a ancho completo
  en tableta, pie en español («Sé la versión de ti que siempre soñaste.»).
- La Historia nueva está solo en español: en inglés se ve en español.

## Parte 18 (11 de diciembre): Creencias en positivo, cuestionario único y menú de la web

### Creencias (Tareas diarias)
- **Test.** Las 37 creencias se preguntan como afirmación positiva («Soy suficiente») con una barra de 0 % a 100 %.
  Debajo, entre paréntesis, la creencia limitante que mide. Se quitó el botón «Trabajar esta creencia» de
  «De dónde viene y cómo cuestionarla». Al guardar el test se abre el Registro.
- **Registro.** Muestra todas las afirmaciones respondidas con su porcentaje, de menor a mayor. Cada fila tiene
  «Trabajar» y, si ya hay ejercicio, su porcentaje. Las creencias escritas a mano van aparte.
- **Tareas diarias.** Se elige una afirmación del Registro y se empieza o continúa su ejercicio. Muestra el
  porcentaje hecho. Debajo sigue el registro diario de un minuto.
- **Ejercicios.** Un solo cuestionario de 24 preguntas en 4 fases (paquete `cuestionario-creencias.zip`, integrado
  con su `patch_cq.py`). Cada pregunta respondida suma porcentaje; arriba sale la lista de ejercicios
  «Sin terminar» y «Terminado».
- **Evaluación.** Se quitó la tarjeta «Autoevaluación en 8 aspectos». Los datos del test salen en porcentaje.
- **Descripción.** «¿Qué vas a hacer?» con los 5 pasos nuevos y el «Recuerda». Se quitó «Tres niveles de creencias».
- Por dentro el test guarda lo mismo que antes (`test.scores`, de 0 a 10): nota = (100 − porcentaje) / 10.
  Los test ya guardados se ven convertidos a porcentaje.

### ICP › Creencias
- Los temas de las lecciones son solo de lectura: se quitó «Aplícalo a tu vida» con su cuadro y su botón.

### Web (`index.html`)
- Menú en móvil y tableta: ahora se abre en lista vertical (antes salía en una fila cortada), con desplazamiento
  propio, botón que cambia a «X», y «Iniciar sesión» y «Empieza ahora» al final.
- El menú de escritorio pasa a hamburguesa por debajo de 1100 px (antes 980) para que no se apriete.

Código: bloque «11 dic · Parte 18» en `app.js` (`P17_*`, `p17*`) y cuestionario `CRM_CQ` / `crmCq*`; estilos `.p17-*`.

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

1. Sube el zip de código y copia su contenido encima del sitio, como siempre (versión `20261212c`).
   Puede ser el de cambios (`the-value-cambios-2026-12-03-parteN.zip`) o el completo
   (`the-value-completo-2026-12-03-parteN.zip`), siempre el de número más alto.
2. Sube los vídeos, audios y subtítulos de las meditaciones a `app/dev/Assets/meditaciones/<carpeta del módulo>/`,
   con los nombres de `app/dev/Assets/meditaciones/LEEME.txt` (parte 14).
3. Comprueba en la app: Tareas diarias › Abundancia, Visualización y Perdón › Meditaciones.

## Archivos que cambian desde el paquete del 24 de noviembre

- `index.html` (web)
- `app/index.html` (versión `20261212c`, para que los navegadores carguen lo nuevo)
- `app/app.js`
- `app/style.css`
- `app/dev/Assets/meditaciones/LEEME.txt` (lista de vídeos y audios con su título)
- `app/data/` (`alimentos-co.json`, `alimentos-es.json` y `.htaccess`, del 25 de noviembre)
- `api/lib/auth.php` (del 25 de noviembre)
- En los zips de meditaciones: `app/dev/Assets/meditaciones/*.mp4` y `*.mp3`
