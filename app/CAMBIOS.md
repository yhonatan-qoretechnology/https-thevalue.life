# The Value — rediseño del panel

## 30 dic · Propósito conectado (documento «Propósito detallado»)

- **Test de ICP Propósito ⇄ registro de Tareas diarias:** las experiencias, el crecimiento y la contribución del test aparecen solos en el registro de Tareas diarias › Propósito, y lo que se escribe allí aparece en el test. Se escribe una vez. En el test, al escribir un crecimiento o una contribución se elige «¿Para qué experiencia?».
- **Reglas prestadas → Creencias:** cada regla prestada del test se crea como creencia propia en Tareas diarias › Creencias › Registro (la regla nueva va como creencia nueva).
- **Registro con guía:** las 12 áreas por grupos con su pregunta para vivir, crecer y aportar (como en el test). Al elegir el área, la pregunta de cada paso es la de esa área. Arriba se explica qué va en Experiencias, Crecimiento y Contribución.
- **Crecimiento:** «Disciplina» en la lista y botón «Añadir otra». Las capacidades añadidas se guardan para futuros registros.
- **Registro diario:** la pregunta 1 elige una experiencia completa (si no hay, se puede registrar por área). La pregunta 2 muestra su nombre. «¿Cuánto te acercó…?» y «¿Cómo te sentiste…?» van de 0 a 100 %. Cada pregunta respondida muestra ✓ y al guardar se señala la que falta.
- **Compromiso de mañana:** al día siguiente llega un aviso (campana, coach y navegador si lo permites) que pregunta si se cumplió, con «Sí» y «No» en el propio aviso. «Sí» queda como «Lograda»; «No», como «Pendiente», y se puede retomar o cambiar. Lista «Tus compromisos».
- **Mis áreas y Resultados en 0-100 %.** Las áreas sin registros dicen «Sin evaluar» y no cuentan en los resultados. La nota sale solo de las respuestas.
- **Resultados:** «Sueño / En camino / Lograda» pasa a un avance de 0 a 100 % y cada experiencia tiene «Mi plan para lograrla».
- **Lecciones de ICP Propósito:**
  - Lección 2: contadores de 0 a 100 % de satisfacción e importancia en las 12 áreas, con todas las puntuaciones juntas. La rueda del test usa los mismos contadores.
  - Lección 5: lista de experiencias escritas; se eligen tres y debajo salen los pasos 2, 3 y 4.
  - Lección 6: muestra lo escrito en la lección 5 y se trabaja sobre ello.
  - Lección 8: al elegir el área salen su experiencia y su crecimiento, con los pasos 3, 4 y 5.
  - Lección 9: la tarea pide «¿Cuál es tu plan para lograrla?» sobre una experiencia completa; el plan aparece en Resultados.
  - Lección 11 (y 12): PDF con todo lo escrito por área (experiencia, crecimiento, contribución, plan y avance), para ver o descargar. También en Mi diario › Anexos (pestaña nueva).
  - Lección 11: al guardar la frase de propósito llega un recordatorio diario durante 7 días, desde el día siguiente.
- **Evaluaciones de todas las lecciones de ICP:** sin la pregunta abierta (la 5). Se aprueba con 3 de 4.
- **Guardar a la primera:** el ejercicio se guarda aunque falte la claridad del final; cada parte muestra «✓ Completado»; «Siguiente» completa la lección si ya tiene sus tres partes y, si no, dice qué falta. Un documento antiguo del servidor ya no pisa lo guardado en el dispositivo (`tvLocalNewer` en `020-state.js`).
- **Niveles:** en los programas ICP con Tareas diarias, los EXP de la evaluación final piden 7 días de práctica acumulados y los del programa completo 21 días. Lo ya ganado no se quita.
- **«Tu propósito» en cada módulo:** franja en Inicio, ICP, Tareas diarias, Meditaciones, Retos, Cuerpo, Análisis, Evolución, Mi diario y Comunidad, con la frase, la experiencia en foco (su avance y si tiene plan) y el % del perfil si falta completarlo.
- Archivos: `js/39893-30dic-proposito-conectado.js`, `css/261-30dic-proposito-conectado.css`, cambios en `js/190` (lecciones) y en la evaluación de `js/140`-`220`.

## 25 dic · Registro corto, perfil guiado, bienvenida y recorrido

- **Registro corto y obligatorio:** nombre, usuario, fecha de nacimiento y sexo, ubicación y programa. Lo demás pasa a «Completa tu perfil».
- **Ubicación con desplegables:** país, provincia o departamento, ciudad y código postal. España (8.132 municipios con sus códigos postales, INE) y Colombia (1.110 municipios, DANE) salen de `assets/panel/data/geo-es.json` y `geo-co.json`, que se cargan solo al abrir la ubicación. Si escribes un código postal de España, la provincia y la ciudad se eligen solas. Otros países: se escriben a mano y los alimentos son los del país más parecido.
- **Completa tu perfil, en 7 pasos:** datos básicos, tu cuerpo, nutrición, actividad física, descanso, crecimiento personal y comunidad. Hay porcentaje, barra, botón «Completar mi perfil» y una guía paso a paso (en Inicio, en Mi perfil y en la bienvenida).
- **Tu cuerpo:** la altura y el peso son obligatorios y las calorías salen al momento. Si eliges «Prefiero no decirlo» en el sexo, se usa el término medio de las dos fórmulas.
- **Días de entreno y minutos por sesión** en desplegables, con sesiones de 10 minutos a 3 horas.
- **Comunidad:** pregunta si quieres formar parte y qué te gustaría (conocer gente cerca, retos en grupo, personas con tus objetivos). También pregunta si quieres mostrar tu nivel, que activa tu nivel en la clasificación.
- **Retos ya no repite preguntas:** el plan de 300 días se crea con tus respuestas del perfil. «Cambiar mi compromiso» abre tu perfil, y si cambias esas respuestas el plan se recalcula.
- **Bienvenida al entrar** por primera vez: tu siguiente paso es completar tu perfil, después tu Ruta de la Maestría y después tu programa de hoy. Si el perfil no está completo, el aviso vuelve como mucho una vez al día. Al terminar el perfil te lleva a la Ruta de la Maestría.
- **Recorrido por The Value:** 11 paradas por las secciones. Cada una explica qué es la sección, cómo se usa y qué te aporta. Puedes seguir, volver o saltar una sección. Se puede volver a ver desde Inicio, Mi perfil, Ayuda y soporte y el menú de tu cuenta.
- **Mi perfil rediseñado:** cabecera con el avance alrededor de la foto, tarjeta «Tu perfil, paso a paso», sexo en Información personal (ya no hay «Género (opcional)») y ubicación con desplegables.
- **Correo ya validado:** quien se registra en la web con el código ya no tiene que volver a validar el correo en el panel. Arreglado en el servidor (`AuthController::register`, `VerificationService::verifiedAt`). Las cuentas creadas en la web desde el 13 dic también cuentan como validadas.
- Código: `backend/resources/panel/js/39892-25dic-perfil-guiado.js` y `css/260-25dic-perfil-guiado.css`.

## 11 y 12 dic · Partes 18 a 22

- Parte 18: Creencias en positivo y cuestionario único (afirmaciones 0-100 %). Parte 19 (web): titular nuevo, Historia interactiva, ICP con nombre completo, menú móvil y meditaciones que no se cortan. Parte 20: Visualización (Registro, Tareas, Evolución y Técnicas). Parte 21: cursos del ICP estilo Mindvalley (portadas, estrellas, insignias, porcentajes). Parte 22: ajustes de la auditoría (reto desde el día de alta, prueba gratis primero, precio en pesos, accesibilidad, carga y compresión).
- Detalle: `CAMBIOS-12-DIC.md`.

## 3 y 4 dic · Partes 8 a 17

- Parte 8: Visualización con los vídeos de Abundancia. Parte 9: perfil y registro. Parte 10: Cuerpo conectado al perfil. Parte 11: la comunidad como red social. Parte 12: primero el test, luego las tareas. Parte 13: las 37 meditaciones del Libro Maestro. Parte 14: un vídeo por meditación. Parte 15: solo modo claro. Parte 16: test con respuestas concretas. Parte 17: duraciones reales de las meditaciones.
- Detalle: `CAMBIOS-03-DIC.md`.

## 26 y 27 nov · Partes 1 a 6

- Parte 1: ajustes de Tareas diarias. Parte 2: «Mi análisis» y «Mi evolución» (motor de inteligencia personal; IA por el servidor con `AI_API_KEY`). Parte 3: nivel de conciencia diario. Parte 4: Mapa de vida automático. Parte 5: pulido visual. Parte 6: meditaciones guiadas en vídeo (`app/dev/Assets/meditaciones/`).
- Detalle: `CAMBIOS-26-NOV.md` y `CAMBIOS-27-NOV.md`.

## v=20261123l · Tareas diarias sin Pensamientos

- Se quitó Pensamientos de Tareas diarias: tarjeta, menú de secciones, «Prácticas de hoy» en Inicio, biblioteca de Meditaciones y retos del plan. Los datos ya guardados no se borran.
- Las misiones 14 y 15 de la Ruta de maestría siguen llevando a la página de Pensamientos (es donde se registran), aunque ya no esté en el menú.

## v=20261123k · Meditaciones: biblioteca única de Tareas diarias

- **Sin contenido propio:** la sección Meditaciones ya no tiene una lista suya. Lee en vivo las meditaciones de cada sección de Tareas diarias (Abundancia, Gratitud, Creencias, Pensamientos, Emociones, Perdón, Mapa de tu vida, Visualización, Valores, Capacidades y Propósito) desde la misma fuente que usa esa sección (`DIARIO_MED_FUENTES`). Cualquier meditación nueva o cambiada en una sección aparece sola; una sección nueva que use las meditaciones estándar se añade sola al abrirla.
- **Diseño nuevo** con la referencia: buscador arriba, filtros por sección, portada grande y filas de tarjetas cuadradas con imagen, título, sección y duración, con flechas para desplazarse. «Destacado» propone una de cada sección (las que aún no hiciste, rotando cada día).
- **Buscador:** busca por título, temática, sección y el texto de la meditación, sin importar tildes.
- Al tocar una tarjeta se abre la meditación con su vídeo, guion y registro, igual que en Tareas diarias.
- Nota: Pensamientos todavía tiene 4 meditaciones de prueba («Prueba 1-4»); aparecen porque existen en esa sección.

## v=20261123j · Retos: plan inteligente de 300 días

- **Retos rehecho desde cero.** Lo anterior (Sugeridos, Crea tu reto, Retos aceptados) se quitó; los retos antiguos quedan archivados, no borrados. El reto de 300 días se mantiene.
- **Tu compromiso:** 7 preguntas (minutos y días de crecimiento, días de ejercicio, alimentación, sueño, comunidad y compromiso con los 300 días) y el botón CREAR MI PLAN DE TRANSFORMACIÓN. Se guarda en config/retoCompromiso y se puede cambiar cuando quieras: los retos futuros se recalculan y el historial no se toca.
- **Motor de retos:** cada día genera los retos que tocan según tus respuestas (qué días, cuántos y de qué categoría), la etapa (días 1-100, 101-200, 201-300) y tu cumplimiento real de los últimos 14 días: si cumples sube la dificultad; si fallas varios, baja la carga y te envía un mensaje de ánimo. Prioriza las áreas que llevas más tiempo sin trabajar y el programa ICP que tienes a medias. Además, retos semanales y uno mensual. 50 plantillas en 5 categorías.
- **Notificaciones:** cada reto llega con categoría, descripción, duración, fecha límite, EXP y los botones Aceptar, Ahora no y Comenzar reto (abre el módulo: lección, meditación, Tareas diarias, Cuerpo o Comunidad). También avisos de reto cumplido, cambio de etapa e hitos.
- **Cumplimiento:** los retos que se pueden medir se marcan solos cuando registras la actividad en su sección; los demás (caminar, agua, pantallas…) los marcas tú. Al vencer, un reto aceptado y no hecho pasa a «No cumplido» y uno sin aceptar a «Sin aceptar».
- **EXP:** reto diario 20, semanal 70 y mensual 250, dentro del máximo semanal de Retos (315).
- **Pantalla Retos:** día del plan y etapa, cumplidos, pendientes, % de cumplimiento, EXP de retos, retos de hoy, de la semana y del mes, próximos desafíos, historial de cumplidos y no cumplidos por categoría, y Mi compromiso.
- La bienvenida ya no crea retos antiguos: solo guarda tus respuestas.
- Los textos de los retos y la lógica los propuso Claude: conviene revisarlos.

## v=20261123i · Gamificación por EXP: 31 niveles y Maestría personal

- **EXP con límites:** 48 acciones con valor fijo, máximo por día, semana o mes, y un máximo semanal por dimensión (Tareas diarias 420, ICP 420, Cuerpo 315, Lecciones 315, Retos 315, Comunidad 210, Evolución 105). Las acciones únicas (lecciones, programas, retos largos) se conceden una sola vez. Nada resta EXP y nada depende de "me gusta".
- **Servidor:** registro de EXP en la tabla `tv_exp_ledger` (esquema 3, se crea sola) y rutas `exp/award`, `exp/me`, `admin/exp/review`, `admin/exp/resolve`. La app ya no puede escribir EXP directamente. Ráfagas sospechosas quedan "en revisión" para el admin.
- **Migración:** los XP del sistema anterior pasan como "Saldo del sistema anterior" y tu nivel nunca baja.
- **31 niveles** en 5 etapas (Despertar, Construcción, Dominio, Expansión, Contribución), con nombre, significado, emblema y pantalla de nuevo nivel. Llegar al 31 pide 322.180 EXP.
- **Resumen global nuevo:** nivel, EXP de hoy, semana y total, las 7 dimensiones, Maestría, sugerencias, insignias más cerca e historial filtrable.
- **Ruta de maestría** (antes Camino de 31 niveles): las 31 misiones siguen igual y arriba está la Maestría personal con 25 requisitos por dimensión.
- **Insignias:** familias nuevas y 8 categorías. **Clasificación:** ahora opcional y apagada por defecto.
- **Admin › Valores de EXP:** cambia el valor de cada acción y revisa EXP en revisión.
- Los valores de EXP, nombres de niveles y textos los propuso Claude: conviene revisarlos.

## v=20261123h · Imagen de Visualización

- Nueva imagen `dev/Assets/Visualizacion.jpg` en Tareas diarias › Visualización (tarjeta e Inicio) e ICP › Visualización (tarjeta y cabecera).

## v=20261123g · ICP › Visualización: programa nuevo

- **ICP › Visualización:** nuevo programa de 12 lecciones del paquete «the-value-visualizacion-programa», con la misma estructura y diseño que Creencias y los demás ICP: Inicio con tarjetas en carrusel, Meditaciones (las 4 de Tareas diarias › Visualización), Descripción, Test, Lecciones, Evaluación, Ejercicios y Biblioteca (las 10 técnicas, fundamentos, uso responsable y bibliografía). Menú fijo y navegación entre lecciones. Sin «Mi mapa de visualización» (tu práctica está en Tareas diarias). Datos en config/visualizacionPrograma.

## v=20261123f · Abundancia (Tareas diarias e ICP)

- **Meditaciones de Abundancia** (Tareas diarias, ICP y menú Meditaciones): Mi mente está llena de posibilidades · Diseñando la vida que quiero vivir · Transformando mis deseos en realidad · La abundancia también está en mi capacidad de responder. Guiones redactados por Claude, pendientes de revisión.
- **ICP › Abundancia:** nuevo programa de 12 lecciones del paquete «the-value-abundancia-programa» con el diseño de los demás ICP: Inicio con tarjetas en carrusel (como Creencias), Meditaciones, Descripción, Test, Lecciones, Evaluación, Ejercicios y Biblioteca. Menú fijo; navegación entre lecciones. Sin «Mi mapa de abundancia» (tu registro está en Tareas diarias › Abundancia). Datos en config/abundanciaPrograma.
- **Imagen nueva** `dev/Assets/Abundancia.jpg` en Tareas diarias e ICP › Abundancia y en Meditaciones.

## v=20261123e · ICP › Gratitud: Meditaciones a ancho completo

- La sección Meditaciones de ICP › Gratitud ocupa todo el ancho (vídeo a la izquierda, lista a la derecha), como en los demás ICP. Los números de las meditaciones tienen sus colores.

## v=20261123d · Imagen de Gratitud

- Nueva imagen `dev/Assets/Gratitud.jpg` en Tareas diarias › Gratitud (tarjeta e Inicio), ICP › Gratitud (tarjeta y cabecera) y Meditaciones.

## v=20261123c · Gratitud (Tareas diarias e ICP)

- **Meditaciones de Gratitud** (Tareas diarias, ICP y menú Meditaciones): Reconocer y agradecer lo que tengo · Agradecer quién soy y mi camino · Encontrar gratitud en las experiencias de la vida · Vivir desde la gratitud y compartirla. Guiones redactados por Claude, pendientes de revisión.
- **Tareas diarias › Gratitud:** sin Biblioteca. Menú: Inicio, Meditaciones, Descripción, Registro, Tareas diarias y Resultados. Resultados reúne todo: índice, tus gratitudes en tres columnas, tus tareas diarias recientes, cuánto expresas, lo pendiente, la variedad y tus 12 fuentes (antes «Mis fuentes»).
- **ICP › Gratitud:** nuevo programa de 12 lecciones del paquete «the-value-gratitud» con el mismo diseño que los demás ICP: Inicio, Meditaciones, Descripción, Test, Lecciones, Evaluación, Ejercicios y Biblioteca. Navegación Anterior / Marcar como completado / Siguiente. Menú fijo al bajar; al cambiar de sección no se vuelve a la imagen. Sin «Mi mapa de gratitud» (tu registro está en Tareas diarias › Gratitud). Datos en config/gratitudPrograma.

## v=20261123b · ICP › Propósito: Test único

- **Test** es ahora el proceso inicial de autoconocimiento: reúne lo que antes era «Mi libro de vida» y «Las 12 áreas de la vida» en 8 pasos (1. Las 12 áreas · 2. Mi rueda · 3. Reglas prestadas · 4. Escribir mi vida · 5. Mi mapa · 6. Plan de acción · 7. Logros y evolución · 8. Mi propósito). Se conservan todas las preguntas, ejercicios y datos guardados.
- Se elimina el antiguo test de los cinco movimientos (autoobservación).
- Ya no aparece el nombre «Mi libro de vida»: textos de lecciones, ejercicios, tareas, quiz y documento descargable usan «Test» (archivo `mi-test-proposito.html`).
- Biblioteca queda solo con Fundamentos, Uso responsable y Bibliografía. Ejercicios sigue como sección propia después de Evaluación.
- Lección 1: botón «Hacer test». Lección 12: «Abrir el test» para comparar tu rueda. Inicio y Descripción actualizados.

## 2026-11-22 · v=20261123a · ICP: Test y Ejercicios iguales en todos los programas
- Capacidades, Emociones, Mi propósito y Mis valores: la sección «Test inicial» se llama «Test» y ya no tiene la ilustración de barras de colores.
- En esos cuatro, «Biblioteca de ejercicios» sale de Biblioteca y pasa a ser la sección «Ejercicios», después de Evaluación. Inicio (tarjeta Ejercicios) y Descripción al día.
- Con esto, Perdón, Mapa de tu vida, Mis valores, Capacidades, Emociones y Mi propósito tienen el mismo menú: Test, Lecciones, Evaluación, Ejercicios y Biblioteca. Creencias no tiene test ni catálogo de ejercicios, así que no cambia.

## 2026-11-22 · v=20261122z · Valores: Mi mapa en gráfica, sin programa de 90 días, nota a Mi diario
- Tareas diarias › Valores › Mi mapa: ahora es solo una gráfica de barras con lo hecho en el Registro (importancia de cada valor y, si ya lo evaluaste, lo que vives). Funciona con el Registro a medias; antes no aparecía nada hasta terminar las cuatro partes.
- Quitado el programa de 90 días: Descripción (paso, cifras y la sección completa con «Elige tus 3 valores prioritarios»), Inicio, Tareas diarias y Resultados. Los datos de quien lo empezó se conservan, pero no se muestran.
- Tareas diarias: al final del Paso 1 de 3 hay un cuadro de texto opcional con «Enviar a mi diario».
- ICP › Mis valores: el Test inicial ya no tiene la ilustración de barras. «Biblioteca de ejercicios» sale de Biblioteca y es la sección «Ejercicios», después de Evaluación (también en Inicio y Descripción).

## 2026-11-22 · v=20261122y · Perdón: 4 meditaciones, sin programa de 300 días, Test y Ejercicios en el menú
- Meditaciones (Tareas diarias y ICP): Reconocer mis heridas y emociones, Comprender y liberar lo que me duele, Perdonar a quienes me hicieron daño y Perdonarme y comenzar de nuevo. Títulos de David; guion, preparación y preguntas salen de las meditaciones del programa (revisar).
- Tareas diarias › Perdón: quitado todo el programa de 300 días (Inicio, Tareas diarias, Descripción, Ejercicios, Biblioteca). Menú: Registro, Tareas diarias, Ejercicios, Test (antes Evaluación). Biblioteca: Las 3 dimensiones y Resultados. Inicio con tarjeta Test y aviso «Haz tu test inicial».
- ICP › Perdón: «Mi evolución» pasa a ser la sección «Test», antes de Lecciones, sin la ilustración de barras. «Catálogo de ejercicios» sale de Biblioteca y es la sección «Ejercicios», después de Evaluación. Biblioteca › Meditaciones lleva a las 4 nuevas. Lecciones recomiendan las 4 nuevas. Descripción e Inicio al día.
- ICP Inicio (Perdón y Mapa de tu vida): tarjetas Test y Ejercicios en el carrusel. La tarjeta Evaluación dice «Evaluación final».

## 2026-11-22 · v=20261122x · ICP › Mapa de tu vida: menú, lección 1 y saltos de scroll
- Menú: «Test» (antes «Mi recorrido», dentro de Evaluación) va ahora antes de Lecciones; «Ejercicios» (antes «Biblioteca de ejercicios») va después de Evaluación. Evaluación queda solo con la evaluación final.
- Test: quitada la ilustración de cinco barras de colores.
- Biblioteca: quitado «Mi mapa de vida» y «Biblioteca de ejercicios». La tarjeta «Meditaciones» lleva a la pestaña Meditaciones con las 4 nuevas.
- Lección 1: el botón de «Antes de empezar» dice «Hacer test». Se quitó la tarjeta «Construye tu mapa de vida» (en todas las lecciones, porque el mapa ya no está en Biblioteca).
- Ejercicio de cada lección: «Guardar y enviar a Mi diario» guarda el ejercicio y lo añade a Mi diario de hoy.
- Lecciones: la meditación recomendada, la de los avisos de cuidado y las referencias a «M7» usan las 4 meditaciones nuevas.
- Saltos de scroll (todas las secciones): el refresco automático de datos (cada 15 s y al guardar) reconstruía la página y el scroll se recortaba, por eso la lección subía sola. Ahora se repinta sin moverse, y las restauraciones de posición ya no se animan.

## Mapa de tu vida: 4 meditaciones nuevas y Descripción al día
- Tareas diarias › Mapa de tu vida › Meditaciones con el diseño de Tareas diarias › Creencias (vídeo, lista, «Marcar como practicada», notas y enviar al diario) y 4 meditaciones: «Un viaje por mi historia: recordar mi vida», «Las personas y experiencias que dejaron huella», «Los momentos que cambiaron mi vida» y «Comprender mi historia y reconocer quién soy».
- Las mismas 4 en ICP › Mapa de tu vida › Meditaciones, en la Biblioteca de meditaciones y en la meditación recomendada de cada lección. Guion, preparación y preguntas salen de las meditaciones del programa (revisar).
- Inicio: la tarjeta «Actividad» pasa a «Meditaciones» y cuenta las nuevas.
- Descripción revisada: Meditaciones (con los 4 títulos), Registrar, Línea de vida, Aprendizajes, Recuerdos (enlace para que tu gente te cuente un recuerdo, y los orígenes que llegan desde Creencias), Consolidado y el curso de 12 lecciones en ICP, con enlace.

## ICP: Inicio en una línea, sin comillas, navegación entre lecciones
- Inicio de los programas de ICP (Creencias, Perdón, Mapa de tu vida, Valores, Capacidades, Emociones y Propósito): las tarjetas van en una sola línea con flechas, como en Tareas diarias.
- ICP › Creencias › Biblioteca: sin buscador.
- Sin comillas « » en todo ICP (lecciones, paneles y biblioteca). Lo que escribe la persona no se toca.
- ICP › Creencias › Lecciones: debajo de las preguntas de reflexión, botón «Enviar a mi diario», siempre visible. Envía las respuestas a la página de hoy de «Mi diario».
- Al final de cada lección (todos los programas de ICP): «← Anterior», «Marcar como completado» y «Siguiente →». Marcar como completado desbloquea la siguiente lección.
- Al pulsar botones dentro de una lección, la pantalla ya no salta: el botón pulsado se queda en su sitio.

## Tareas diarias › Creencias › Inicio
- Se quita la tarjeta «Empieza el programa de 90 días». Si aún no tienes creencias, la tarjeta de abajo invita a hacer el test.

## Tareas diarias › Creencias: Test con historial y Evaluación con todo tu avance
- «Test inicial» pasa a llamarse «Test». Sin buscador y sin comillas en las creencias. Al final hay un botón «Guardar test»: cada test guardado queda en «Tu historial de tests» (media, cuántas limitantes y si sube o baja), y se puede repetir o empezar de cero.
- Tareas diarias: se quita la tarjeta «Programa de 90 días». «Tu creencia hoy» lleva al Registro, no al test.
- Ejercicios: hay que elegir sobre qué creencia del Registro se hace el ejercicio (ya no es opcional), y «Tus veces anteriores» muestra la creencia de cada vez.
- Se quita el menú Biblioteca. «Resultados» pasa a ser la pestaña «Evaluación», después de Ejercicios. Reúne todo: creencias en trabajo, racha, registros, ejercicios, meditaciones, tests y programa; la tendencia semana a semana (creencia vieja y nueva); cada creencia con su evolución, su puntuación en el test y lo que has hecho con ella; el test del principio frente al último; los ejercicios por etapa, y la autoevaluación en 8 aspectos (que pide el programa de 90 días), que se hace desde ahí.
- Descripción actualizada con el menú nuevo.

## Tareas diarias e ICP: nombres del menú; Creencias con Ejercicios en el menú
- «Trabajo diario» pasa a llamarse «Tareas diarias» en todas las secciones de Tareas diarias.
- «Actividades» pasa a llamarse «Meditaciones» en todas las secciones de Tareas diarias e ICP (icono del menú, tarjetas de Inicio y textos).
- Creencias: «Ejercicios» sale de Biblioteca y va en el menú, después de Tareas diarias. Biblioteca queda con Evaluación y Resultados.
- Creencias › Descripción actualizada: Test inicial, Registro (guardar, editar y eliminar), Tareas diarias, Ejercicios, Meditaciones, Programa 90 días y Biblioteca.

## Tareas diarias › Creencias: Registro y Test inicial
- Registro: al final de cada creencia hay tres botones: «Guardar creencia» (vuelve a la lista para añadir otra), «Editar» (frase, ámbito, cuánto te frena y creencia nueva) y «Eliminar».
- Arreglo: al ir a Trabajo diario u otra pestaña y volver a Registro, ya no se queda abierta la creencia anterior: aparece la lista con «Escribir la mía».
- El Catálogo sale de Biblioteca y pasa a ser «Test inicial», una pestaña del menú entre los iconos y Registro. Se puntúa de 0 a 10 cuánto te identificas con cada una de las 37 creencias; arriba salen «Las que más te limitan» (6 o más) con el botón «Trabajar» para pasarlas al Registro. Las puntuaciones se guardan en la cuenta (config/creencias, campo test).
- ICP › Creencias › Biblioteca sigue mostrando el catálogo de consulta.

## ICP › Propósito: programa «Mi propósito» (paquete nuevo)
- Las lecciones vienen del archivo nuevo: 12 lecciones (Módulo 1 «Despertar» empieza con «Las reglas prestadas»), con temas, ejercicio, preguntas, tarea, evaluación y cierre. Se desbloquean en orden.
- Menú igual que ICP › Valores, Capacidades y Emociones: iconos de Inicio, Actividades y Descripción, y después Test inicial, Lecciones, Evaluación y Biblioteca. El menú se queda fijo al navegar.
- Se mantiene «Mi libro de vida» (en Biblioteca y en la lección donde se escribe).
- Meditaciones nuevas en ICP y en Tareas diarias › Propósito: «Descubrir las experiencias que quiero vivir», «Visualizar la persona en la que quiero convertirme», «Conectar mi crecimiento con mi propósito» e «Integrar mi propósito en mi vida y comenzar a vivirlo». Los textos salen de las visualizaciones del paquete. Cada lección recomienda una.
- Evaluación final de 24 preguntas (aprobado con el 70 %). El avance se guarda en la cuenta (config/propositoPrograma).

## ICP › Emociones: programa «Gestionar mis emociones» (paquete v1.0)
- Las lecciones vienen del paquete nuevo: 12 lecciones en 6 módulos (la Rueda emocional: Reconocer, Comprender, Aceptar, Regular y Expresar), con temas, ejercicio, preguntas, tarea, evaluación de 5 preguntas y cierre. Se desbloquean en orden.
- Menú y diseño iguales que ICP › Valores y Capacidades: iconos de Inicio, Actividades y Descripción, y después Test inicial, Lecciones, Evaluación y Biblioteca. El menú se queda fijo al navegar.
- Test inicial: «Mi recorrido» (los cinco movimientos) es una pestaña propia.
- Actividades: las 4 meditaciones de Tareas diarias › Emociones, con el mismo diseño. Cada lección recomienda una de ellas.
- Sin «Mi mapa emocional» (ni en Biblioteca ni en las lecciones). Biblioteca: catálogo de 30 emociones y 14 estrategias, ejercicios, fundamentos, uso responsable y bibliografía.
- Evaluación final de 24 preguntas (aprobado con el 70 %). El avance se guarda en la cuenta (config/emocionesPrograma).
- Propósito vuelve a las 4 meditaciones de referencia («Prueba 1…4»): las de Emociones eran para Emociones.

## Tareas diarias › Tu mentalidad y Propósito: diseño de Creencias
- Inicio de Propósito, Gratitud, Abundancia, Pensamientos y Visualización con las tarjetas de Tareas diarias › Creencias (Descripción, Actividades, Registro, Trabajo diario, la sección propia de Biblioteca y Resultados) y la tarjeta «siguiente paso» debajo.
- Menú como el de Creencias: «Hoy» pasa a llamarse «Trabajo diario». En Pensamientos, «Mi historia» pasa a llamarse «Registro» y va antes de «Trabajo diario».
- Actividades con el diseño de Creencias (vídeo, lista de meditaciones, «Marcar como practicada» y notas). Propósito, Gratitud, Abundancia y Pensamientos llevan 4 meditaciones de referencia («Prueba 1» a «Prueba 4»); Visualización usa sus 4 visualizaciones guiadas.
- Arreglo: al marcar una meditación como practicada en algunas secciones de Tareas diarias, la app saltaba a Creencias. Ahora se queda en la sección.

## ICP › Mentalidad: Propósito, Nivel de conciencia, Gratitud, Abundancia y Visualización con el diseño de Perdón
- Menú: iconos de Inicio, Actividades y Descripción, y después Lecciones, Evaluación y Biblioteca, en la barra compacta.
- Inicio con las tarjetas limpias de Perdón (Lecciones, Actividades, Descripción, Evaluación y Biblioteca) y las cifras debajo.
- Actividades con el diseño de ICP › Perdón y 4 meditaciones de referencia («Prueba 1» a «Prueba 4») hasta tener las definitivas.
- «Recursos» pasa a Evaluación. En Nivel de conciencia, Evaluación es la evaluación de los principios del 1 al 10.
- Propósito: Biblioteca nueva con los autores y lecturas de cada lección.
- Nivel de conciencia y Visualización usan su imagen en la cabecera.
- Menú fijo: en las vistas cortas (por ejemplo, Evaluación) el menú ya no baja; vale para todo ICP.

## ICP › Mis capacidades: programa «Capacidades y fortalezas» (paquete v1.0)
- Las lecciones vienen del paquete nuevo: 12 lecciones en 6 módulos (la Espiral de fortalezas: Descubrir, Comprender, Medir, Usar y Crecer), con temas, ejercicio, preguntas, tarea, evaluación de 5 preguntas y cierre. Se desbloquean en orden.
- Menú igual que ICP › Valores: iconos de Inicio, Actividades y Descripción, y después Test inicial, Lecciones, Evaluación y Biblioteca. El menú se queda fijo al navegar.
- Test inicial: «Mi recorrido» (los cinco movimientos) es una pestaña propia.
- Actividades: las 4 meditaciones de Tareas diarias › Capacidades, con el mismo diseño. Cada lección recomienda una de ellas.
- Sin «Mi mapa de fortalezas» (ni en Biblioteca ni en las lecciones). Biblioteca: catálogo de 40 capacidades, ejercicios, fundamentos, uso responsable y bibliografía.
- Evaluación final de 24 preguntas (aprobado con el 70 %). El avance se guarda en la cuenta (config/capacidadesPrograma).
- Se retiran del ICP las pestañas antiguas «Recursos» y «Comunidad» de Capacidades; los datos de Tareas diarias › Capacidades no cambian.
- Descripción de Valores y Capacidades: «Cómo usar la app» describe el menú nuevo.

## ICP › Emociones: mismo menú y diseño que ICP › Perdón
- Menú: iconos de Inicio, Actividades y Descripción, y después Lecciones, Evaluación y Biblioteca, en la barra compacta con la activa en negro. «Recursos» desaparece; su contenido (ir a la práctica en Tareas diarias) pasa a Evaluación.
- Inicio con las tarjetas limpias de Perdón (Lecciones, Actividades, Descripción, Evaluación y Biblioteca) y las cifras debajo.
- Actividades con el diseño de ICP › Perdón y las 4 meditaciones de Tareas diarias › Emociones: Reconocer mis emociones, Comprender mis emociones, Aceptar y gestionar mis emociones y Vivir en equilibrio emocional.
- Al navegar, el menú se queda fijo arriba y no vuelve a la imagen.

## Tareas diarias › Emociones: Test, Registro y meditaciones
- Menú: después de los iconos (Inicio, Actividades, Descripción) van «Test», «Registro» (antes «Mi historia») y «Tareas diarias» (antes «Hoy»), y el desplegable Biblioteca.
- Test: el «Repaso rápido · ¿Cómo sueles manejar…?» sale de Mi historia y es una pestaña propia, con un botón «Enviar» al final (igual que en Capacidades). Se puede repetir; la app usa el último test y muestra los anteriores. Las respuestas que ya había cuentan como el primer test.
- Registro: cada recuerdo tiene «Editar» y «Eliminar», con botones nuevos.
- Actividades: 4 meditaciones propias en lugar de las de Creencias: Reconocer mis emociones, Comprender mis emociones, Aceptar y gestionar mis emociones y Vivir en equilibrio emocional. Títulos y propósito de David; el guion lo escribió Claude y conviene revisarlo. También en Meditaciones › Emociones.
- Inicio: tarjetas como Tareas diarias › Mis creencias (Paso 1 a Paso 5 y Biblioteca).
- Descripción explica estos cambios.

## ICP › Valores: Test inicial, 4 meditaciones y sin «Mi mapa de valores»
- Menú: «Test inicial» va justo después de los iconos (antes de Lecciones). Es «Mi recorrido»: la autoobservación de los cinco movimientos, con su historial. Evaluación queda solo con la evaluación final.
- Actividades: solo las 4 meditaciones de Tareas diarias › Valores, con el mismo diseño. La «Meditación recomendada» de cada lección lleva a una de ellas. Meditaciones › Valores muestra también solo esas 4.
- «Mi mapa de valores» desaparece de la Biblioteca, de Inicio y de las lecciones. En Inicio su tarjeta pasa a ser «Test inicial». La Biblioteca ya no lista las 7 meditaciones del paquete.

## Tareas diarias › Capacidades y fortalezas: Test, Registro y meditaciones
- Menú: después de los iconos (Inicio, Actividades, Descripción) van «Test», «Registro» (antes «Mi historia») y «Tareas diarias» (antes «Hoy»), y el desplegable Biblioteca.
- Test: el repaso «A lo largo de tu vida…» sale de Mi historia y es una pestaña propia. Ya no se guarda solo: al final hay un botón «Enviar». Se puede hacer tantas veces como se quiera; la app usa el último enviado y muestra los anteriores («Partir de este» copia uno para empezar desde ahí). Las respuestas que ya había cuentan como el primer test.
- Registro: cada recuerdo tiene «Editar» y «Eliminar», con botones nuevos. Al editar, el recuerdo se carga arriba y se guarda con «Guardar cambios» (o «Cancelar»).
- Actividades: 4 meditaciones propias en lugar de las de Creencias: Descubrir mis fortalezas, Comprender mi potencial y mis capacidades, Convertir mis fortalezas en mi identidad y Utilizar mis fortalezas para contribuir al mundo. Títulos de David; el resto del texto lo escribió Claude y conviene revisarlo. También en Meditaciones › Capacidades.
- Inicio: tarjetas como Tareas diarias › Mis creencias (Paso 1 Descripción, Paso 2 Actividades, Paso 3 Test, Paso 4 Registro, Paso 5 Tareas diarias y Biblioteca).
- Descripción explica estos cambios.

## ICP › Valores: programa «Vivir mis valores» v1.0
- El curso anterior (16 lecciones) se sustituye por el paquete «the-value-valores», integrado de forma nativa (módulo IVL en app.js, estilos bajo .ivl). El menú y el diseño no cambian: iconos de Inicio, Actividades y Descripción, y después Lecciones, Evaluación y Biblioteca, con las mismas tarjetas de Inicio que Perdón y Mapa de tu vida.
- Lecciones: 12 lecciones en 6 módulos (Descubrir · Elegir · Medir · Vivir · Sostener), con temas, ejercicio con claridad antes y después, preguntas, tarea, evaluación de 5 preguntas y meditación recomendada.
- Inicio: nueva tarjeta «Mi mapa de valores».
- Actividades: las 4 meditaciones de Valores de siempre y, detrás, las 7 del programa (también en Meditaciones › Valores). Tareas diarias › Valores sigue con sus 4.
- Descripción: presentación, los cinco movimientos, los seis módulos, el mapa y el uso responsable.
- Evaluación: «Mi recorrido» (5 movimientos) y evaluación final de 24 preguntas (se aprueba con el 70 %).
- Biblioteca: Mi mapa de valores en 7 pasos (importancia, foco, evaluar, mapa de brecha, planes «si… entonces…», evolución y brújula descargable), catálogo de 40 valores, 12 ejercicios, meditaciones, fundamentos y bibliografía.
- El avance se guarda en la cuenta, en config/valoresPrograma (exportación y borrado incluidos). El botón «Mis valores» sigue llevando a Tareas diarias › Valores.

## ICP: menú fijo al navegar
- En todos los programas de ICP (Valores, Nivel de conciencia, Propósito, Gratitud, Abundancia, Emociones, Visualización, Capacidades, Creencias, Perdón y Mapa de tu vida) el menú de pestañas queda fijo arriba, como en Creencias.
- Al cambiar de pestaña, abrir una lección o pulsar una tarjeta, la página se queda con el menú arriba y ya no vuelve a la foto. Si estabas arriba del todo, viendo la foto, no se mueve.

## Actividades: «Enviar a mi diario»
- En todas las Actividades con respuestas escritas (ICP y Tareas diarias: Creencias, Perdón, Valores, Mapa de tu vida, Capacidades, Propósito, Emociones, Pensamientos y el menú Meditaciones) hay un botón «Enviar a mi diario» debajo de «Tus respuestas».
- Al pulsarlo, lo escrito se añade al final de la página de hoy de «Mi diario», con el nombre de la meditación y la hora. Si está vacío lo avisa, y si ya se envió ese mismo texto hoy no lo duplica.
- La etiqueta «Tus respuestas (solo las ves tú)» ahora es «Tus respuestas» (y «Tus notas» en Mapa de tu vida).

## ICP › Valores: mismo menú y diseño que ICP › Perdón
- Menú: iconos de Inicio, Actividades y Descripción, y después Lecciones, Evaluación y Biblioteca, en la barra compacta con la activa en negro. «Recursos» desaparece; su contenido pasa a Evaluación.
- Inicio con las tarjetas limpias de Perdón: Lecciones (abre la lección en la que vas), Actividades, Descripción, Evaluación y Biblioteca, con las cifras debajo.
- Actividades con el diseño de ICP › Perdón (reproductor, ficha y lista) y las 4 meditaciones de Valores: Descubriendo mis verdaderos valores, Comprendiendo la esencia de mis valores, Convirtiendo mis valores en mi identidad y Viviendo mis valores y contribuyendo al mundo. Son las mismas de Tareas diarias › Valores.
- Evaluación: muestra cómo va tu evaluación de valores y abre Tareas diarias › Valores › Registro, donde se hace.
- Biblioteca: las definiciones de los 40 valores (las mismas de Tareas diarias › Valores › Mis valores).

## Tareas diarias › Valores › Actividades: 4 meditaciones propias
- Antes mostraba las meditaciones de Creencias. Ahora tiene las suyas: 1. Descubriendo mis verdaderos valores, 2. Comprendiendo la esencia de mis valores, 3. Convirtiendo mis valores en mi identidad y 4. Viviendo mis valores y contribuyendo al mundo.
- Cada una tiene para qué sirve, qué preparar, guion por fases y preguntas para escribir al terminar. Los títulos son de David; el resto del texto lo escribió Claude y conviene revisarlo. Los vídeos van en VALORES_MEDITACION_VIDEO cuando estén.
- También aparecen en el menú principal › Meditaciones › Valores. Creencias sigue con sus 4 meditaciones de siempre.

## Tareas diarias › Valores: nombres, Mis valores, programa e Inicio
- Pestañas: «Evaluación» ahora se llama «Registro» y «Hoy» se llama «Tareas diarias».
- Biblioteca › Mis valores: ahora solo muestra las definiciones de los 40 valores, agrupadas en 10 ámbitos y en un acordeón (qué significa, en la vida cotidiana, por qué es importante, ejemplo, no confundir y valores que lo complementan). Abrir un valor o buscar ya no repinta la página, así que no salta. Lo abierto se mantiene aunque la app se refresque.
- El Programa 90 días sale del menú y está al final de Descripción («Tu programa de 90 días»). Los enlaces al programa llevan allí.
- Inicio con las mismas tarjetas que Creencias y Perdón: Descripción, Actividades, Registro, Tareas diarias, Mis valores y Resultados.

## Tareas diarias › Mapa de tu vida: categorías, meses y Biblioteca
- Nueva pestaña Descripción (icono de libro): qué es, cómo se lee la escala de -5 a +5, las categorías y las experiencias que duran meses. Texto escrito por Claude: conviene revisarlo.
- Registrar: «¿Con qué se relaciona?» con un desplegable de categorías (Familia, Pareja, Amistades, Dinero, Trabajo, Estudios, Salud, Crecimiento personal, Espiritualidad, Ocio y viajes, Hogar) y «+ Añadir otra categoría…» para crear las propias (p. ej. «Mamá»). También el mes (opcional).
- Registrar: «Duró varios meses». Indicas cuántos meses (2 a 60) y valoras cada mes de -5 a +5; cada mes es un punto en la línea.
- Línea de vida: «Por categorías» dibuja una línea independiente y de distinto color para cada categoría. Las etiquetas de arriba muestran u ocultan cada línea, y desde ahí también se añaden categorías. «Todo junto» mantiene la línea anterior. La lista tiene el filtro «Por categoría».
- Pestañas: iconos de Inicio, Actividades y Descripción, después Registrar, Línea de vida y el desplegable Biblioteca (Aprendizajes, Recuerdos y Consolidado).
- Las categorías propias se guardan en la cuenta, en config/mapaVidaCategorias (exportación y borrado incluidos).

## ICP › Mapa de tu vida: nuevo programa
- El curso anterior (10 lecciones) se sustituye por el paquete «the-value-mapa-de-vida», integrado de forma nativa (módulo IMV en app.js, estilos bajo .imv).
- Pestañas como en ICP › Creencias y Perdón: iconos de Inicio, Actividades y Descripción, y después Lecciones, Evaluación y Biblioteca.
- Inicio con tarjetas limpias en 3 columnas, incluida «Mi mapa de vida».
- Actividades con el mismo diseño que Creencias y sus 7 meditaciones; también aparecen en Meditaciones › Mapa de tu vida.
- Biblioteca conserva el mapa interactivo (5 pestañas, añadir acontecimientos) y el documento descargable.
- El avance se guarda en la cuenta, en config/mapaVidaPrograma (exportación y borrado de datos incluidos). Tareas diarias › Mapa de tu vida no cambia.

## ICP › Creencias y Perdón › Inicio: tarjetas limpias
- Inicio usa las mismas tarjetas que Tareas diarias (miniatura, título, progreso, imagen con título, lección actual y pie): Lecciones (la lección en la que vas), Actividades (la siguiente meditación), Descripción, Evaluación y Biblioteca. Debajo siguen las cifras.

## ICP › Perdón: Programa integral del perdón v1.0
- El taller anterior (27 lecciones) se sustituye por el paquete «the-value-perdon» v1.0, integrado de forma nativa (módulo IPD en app.js, estilos bajo .ipd).
- Pestañas como en ICP › Creencias: iconos de Inicio, Actividades y Descripción, y después Lecciones, Evaluación y Biblioteca en una barra compacta con la activa en negro.
- 12 lecciones en 5 módulos con la metodología Ver · Soltar · Renacer, 7 meditaciones guiadas, «Mi evolución» (9 dimensiones), evaluación final de 24 preguntas y biblioteca (ejercicios, fundamentos, seguridad emocional y bibliografía).
- El avance se guarda en la cuenta, en config/perdonIcpPrograma (se incluye en la exportación y el borrado de datos). Los textos «se guarda en este dispositivo» se cambiaron por «se guarda en tu cuenta».
- Al cambiar de pestaña o abrir una lección, el menú se queda fijo arriba y no se vuelve a la imagen (igual que en Creencias).
- Inicio con el mismo diseño que ICP › Creencias › Inicio: «Continúa donde lo dejaste», tarjetas en 3 columnas y cifras.
- Actividades con el mismo diseño que ICP › Creencias › Actividades (reproductor, ficha y lista a la derecha). Incluye «El perdón» (la misma de Tareas diarias y Meditaciones) y las 7 meditaciones del programa, cada una con su guion por fases.
- Biblioteca: cada sección (ejercicios, meditaciones, fundamentos, seguridad y bibliografía) es un desplegable; los fundamentos también se abren uno a uno.
- Menú principal › Meditaciones › Perdón: ahora lista las 8 meditaciones de Perdón.
- La tarjeta de ICP, la de Inicio y el botón «Mi perdón» (a Tareas diarias) siguen funcionando con el nuevo programa.

## Comunidad › Grupos (equipos)
- Rediseño: cabecera con «Crear equipo», filtros Todos / Mis equipos / Invitaciones y buscador; tarjetas con portada, categoría, miembros y botón «Unirme».
- Crear equipo abre su propia vista: imagen de portada (se sube al servidor), nombre obligatorio con aviso si falta, descripción, objetivo, categoría, visibilidad (Abierto / Privado), fechas e «Invitar miembros» con buscador. Al crear se abre el equipo y aparece un aviso de confirmación. Antes el equipo se añadía al final de la lista sin ningún aviso, y si faltaba el nombre no pasaba nada.
- Invitaciones: la persona invitada recibe un aviso, ve «Tienes una invitación» en Grupos y puede «Aceptar invitación» (también en equipos privados) o «Rechazar».
- Página del equipo: portada grande, botones Unirme / Invitar / Salir, objetivo, cifras (miembros, retos, progreso, fechas) y lista de miembros. El administrador puede editar el equipo y cambiar la portada.

## Comunidad › Muro: fotos y vídeos
- Al publicar en el muro puedes añadir hasta 4 fotos o 1 vídeo (botón «Foto o vídeo»). Se puede publicar solo con la foto o el vídeo, sin texto.
- Las fotos se reducen en el navegador a 1600 px antes de subirse. Los vídeos (MP4, WebM o MOV) admiten hasta 100 MB y se suben por partes de 1 MB, así funciona con los límites normales de PHP.
- El servidor comprueba el tipo real del archivo y lo guarda en uploads/community/año/mes/. En Hostinger la carpeta uploads necesita permisos de escritura.
- Los límites se pueden cambiar en tv_cfg: community_image_max_mb (10) y community_video_max_mb (100).

## Comunidad › Editar mi perfil
- Rediseño profesional: cabecera «Perfil público», bloque de foto (enlaza a Configuración › Mi perfil), biografía con contador, intereses como etiquetas y objetivo.
- A la derecha, «Así te ven» muestra en vivo cómo verán tu perfil los demás. En móvil se apila debajo.
- Las opciones de qué compartir están en una tarjeta aparte con interruptores.

## Comunidad › Cerca de ti (mapa de miembros)
- Nueva sección «Cerca de ti» en el menú de Comunidad, entre Mensajes y Mi perfil.
- Cada miembro elige si aparece en el mapa: «Usar mi ubicación» (pide permiso al navegador) o «Elegir mi zona en el mapa». También puede «Cambiar mi zona» o «Dejar de aparecer».
- Nunca se guarda una dirección. El servidor redondea la posición al centro de una zona de unos 10 km (0,1°) antes de guardarla (users/zone), y el zoom máximo del mapa no deja ver más detalle que la zona.
- El mapa se puede acercar y alejar (botones + y −, rueda o doble clic) y arrastrar. Cada zona muestra un círculo con el número de miembros; al tocarlo se ven sus nombres y se puede abrir su perfil.
- Debajo, la lista de miembros cerca de tu zona, con filtro por distancia (10, 25, 50, 100 km o todos).
- El mapa usa las teselas de OpenStreetMap. Para un uso intenso en producción conviene un proveedor de mapas con clave (MapTiler, Stadia, etc.).

## Comunidad: tu foto de perfil
- La foto que subes en Configuración › Mi perfil se guarda también en el servidor (auth/profile, campo avatar) y aparece en Comunidad: en tus publicaciones, comentarios, mensajes y Mi perfil, y también la ven los demás miembros.
- Si ya tenías foto, se sube sola la próxima vez que abras la app.

## Tareas diarias › Visualización
- La tarjeta de Visualización usa la imagen nueva (escalera entre nubes y espejo), en dev/Assets/Visualizacion.webp.

## Tareas diarias › Perdón
- Inicio usa las mismas tarjetas limpias que Creencias › Inicio (Descripción, Actividades, Registro, Trabajo diario, Ejercicios, Programa 300 días y Resultados), con datos reales y las imágenes de Perdón.
- Pestañas: después de los iconos van «Registro» (antes «Mis heridas») y «Trabajo diario» (antes «Hoy»).
- La palabra «herida» pasa a «perdón» en la sección: «Nuevo perdón», «Registrar un perdón», «¿Cómo está hoy tu perdón?», «perdones registrados», etc. Se mantiene solo donde significa daño en los textos explicativos (por ejemplo, «el orgullo herido»).
- El programa dura 300 días: diez etapas de 30 días (Tu primer perdón, Perdonarte a ti, Perdonar a otros, Aceptar la vida, Lo que más pesa, Límites y relaciones, Lo que viene de lejos, Compasión, Consolidar, e Integrar y seguir). Cada etapa recorre las cuatro fases; el día 1 de cada etapa la presenta, el 7 revisa la semana y el 30 es una evaluación de seguimiento. Contenido escrito por Claude: conviene revisarlo.
- Actividades tiene el mismo diseño que Creencias › Actividades, con una sola meditación: «El perdón» (18 min). Se quitan las 4 meditaciones guiadas y la meditación del diálogo. Texto escrito por Claude: conviene revisarlo.
- Los días del programa que proponían una meditación llevan ahora a «El perdón».
- Biblioteca: se quitan «Registro anterior» y «Consolidado anterior».
- Meditaciones (menú principal): se añade «El perdón» en la sección Perdón.

## Tareas diarias: siempre se abre Inicio
- Meditaciones: al abrir una meditación solo se ve esa, sin la lista de las demás al lado. Para volver, «Todas las meditaciones» o el menú de secciones.
- Al entrar en cualquier sección de Tareas diarias (desde la portada, el menú u otra pestaña), se abre siempre su pestaña Inicio. Los enlaces que llevan a una vista concreta (por ejemplo, «Registrar» desde otra sección) siguen llevando a esa vista.
- La barra lateral ya no muestra Configuración. Sigue en el menú de la cuenta (foto y nombre).
- Meditaciones: el menú fijo muestra las secciones de Tareas (Abundancia, Gratitud, Creencias, Pensamientos, Emociones, Perdón, Mapa de tu vida, Visualización, Valores, Capacidades y Propósito) en lugar de las 4 categorías.

## Menú principal › Meditaciones
- Nueva pestaña «Meditaciones» en el menú principal, después de Tareas diarias («Meditar» en la barra inferior del móvil).
- Arriba, un menú fijo con las mismas categorías de Tareas diarias: «Todos» (negro), Origen, Quién eres, Propósito y Tu mentalidad. Al elegir una, solo se ven sus meditaciones.
- Por ahora están las 4 meditaciones de Creencias (Origen) con las tarjetas limpias: La frase escondida (Descubrir, 14 min), La creencia en el banquillo (Cuestionar, 17 min), La parte que te frena (Origen, 16 min) y Un día con la creencia nueva (Construir, 17 min).
- Al abrir una tarjeta se ve el mismo reproductor, registro de sesiones y preguntas que en Creencias › Actividades. Los registros son los mismos.
- Las duraciones de las 4 meditaciones se actualizan también en Creencias › Actividades.

## Barra superior
- Se quita el botón de buscar (lupa) de la barra superior.
- La píldora de la cuenta muestra solo la foto y el nombre, sin el correo. El correo sigue visible al abrir el menú de la cuenta.

## ICP › Creencias: menú como el de Tareas
- Biblioteca muestra el mismo catálogo de 37 creencias limitantes de Tareas diarias › Creencias (buscador, ficha desplegable y «Trabajar esta creencia», que lleva al Registro de Tareas diarias).
- Tareas diarias: el menú desplegable «Análisis» de todas las secciones pasa a llamarse «Biblioteca» (también en «Estás en … · Biblioteca › …» y en los enlaces que lo mencionan).
- Actividades muestra lo mismo que Tareas diarias › Creencias › Actividades: las 4 meditaciones para descubrir tus creencias, con su vídeo, el registro de sesiones y las preguntas para escribir. Los registros son los mismos en los dos sitios.
- Evaluación: se quita la ilustración de las cuatro casillas de la cabecera.
- Inicio, Actividades y Descripción son iconos (casa, persona meditando y libro) en la misma barra compacta que Tareas diarias, seguidos de Lecciones, Evaluación y Biblioteca.
- Al cambiar de sección con el menú fijo pegado arriba, la página ya no vuelve a la imagen: el contenido nuevo empieza justo debajo del menú.

## ICP › Creencias: Programa de Transformación de creencias v2.1
- El curso de Creencias de ICP se sustituye por el programa del paquete «the-value-creencias» v2.1: 12 lecciones en 4 etapas (Comprender, Descubrir, Transformar, Consolidar), 4 meditaciones guiadas, evaluación final de 24 preguntas y biblioteca (37 creencias limitantes y 88 referencias).
- Pestañas: Inicio, Actividades, Descripción, Lecciones, Evaluación y Biblioteca. Los temas, las preguntas y las creencias del catálogo se abren en un panel a la izquierda.
- Cada lección se completa con el ejercicio escrito, la tarea registrada y la evaluación aprobada (4 de 5), y entonces se desbloquea la siguiente.
- El avance se guarda en la cuenta del usuario (config/creenciasIcp), se incluye en la exportación y se borra con el reinicio de datos. La tarjeta de ICP y la de «Creencias en ICP» leen este avance.
- Avisos de seguridad del paquete (024 y 112, aviso de cuidado en las lecciones 5 y 10) incluidos.

## ICP: mismo menú y tarjetas que Tareas diarias
- Los cuatro iconos de grupo se sustituyen por un menú fijo de categorías con «Todos» en negro (Origen, Quién eres, Propósito, Tu mentalidad: los mismos títulos que Tareas diarias). Al elegir una, solo se ven sus cursos.
- Los cursos van en una rejilla de tres por fila con la tarjeta limpia (miniatura, progreso con barra amarilla, portada, lección y pie).

## Tareas diarias › Nivel de conciencia: imagen
- La tarjeta de Nivel de conciencia usa la imagen nueva (dev/Assets/NivelConciencia.webp) en la portada y la miniatura.

## Tareas diarias › Creencias: tarjetas de Inicio y botón Cancelar
- Las tarjetas moradas del Inicio de Creencias usan ahora el diseño limpio de las tarjetas de Tareas diarias: cabecera con miniatura, dato y barra amarilla, portada con título, paso, acción y pie informativo. Los datos son reales (creencias en trabajo, racha, días del programa, transformadas).
- «Escribir la mía» (Nueva creencia) tiene un botón «Cancelar» junto a «Guardar creencia» que vuelve al Registro sin guardar.

## Tareas diarias › Creencias: ajustes de David
- Programa de 90 días: tres etapas de 30 días (Tu primera creencia, Profundizar con otra creencia, Consolidar e integrar), cada una con sus cuatro fases. Se abre desde Trabajo diario.
- Pestañas: iconos, después «Registro» (antes Mis creencias) y «Trabajo diario» (antes Hoy).
- Registro: texto nuevo («Empieza por una o dos al día…»). Los porcentajes empiezan en 0 % y cambian desde Trabajo diario; la creencia nueva tiene botón «Ayúdame» con propuestas para rellenarla.
- «¿Desde cuándo la tengo?…» crea una tarea en Mapa de tu vida › Recuerdos («Desde tus creencias») y un aviso en Notificaciones; al completarla se guarda en la línea de vida.
- Historial: cada registro diario y cada cambio del mismo día queda guardado y se ve en Trabajo diario y en la ficha.
- Análisis: solo Catálogo, Ejercicios, Evaluación y Resultados.

## Inicio: Prácticas de hoy = Tareas diarias
- El bloque «Prácticas de hoy» del Inicio muestra ahora las 12 tareas de Tareas diarias, en el mismo orden. Cada una cuenta como hecha si ese día registraste algo en ella. Al pulsar una, abre su sección.

## Tareas diarias: barra de pestañas compacta
- Pestañas juntas dentro de una barra redondeada; la activa en negro (blanco en modo oscuro). Los iconos van primero, separados del resto por una línea fina.

## Tareas diarias: pestañas con icono
- En todas las secciones las tres primeras pestañas son siempre Inicio (casa), Actividades (persona meditando) y Descripción (libro), solo con icono y en ese orden. La seleccionada se resalta con fondo y línea de color.
- Mapa de tu vida no tiene Descripción: muestra Inicio y Actividades.

## Tareas diarias: tarjetas limpias
- Se descarta el estilo oscuro. Las tarjetas de la página principal pasan a un formato blanco y limpio: arriba miniatura, nombre, progreso y barra amarilla; en medio la imagen con el título; abajo el dato clave con flecha y una nota al pie.

## Tareas diarias: menú fijo de categorías
- Menú fijo arriba con «Todos» (negro) y las categorías Origen · Quién eres · Propósito · Tu mentalidad (antes «You», «Visión - Futuro» y «Mentalidad»).
- Al elegir una categoría solo se ven sus tareas; «Todos» las muestra todas.
- Las tarjetas van seguidas en rejilla de 3 por fila (2 en tablet, 1 en móvil).

## Tareas diarias › Creencias (nuevo diseño)
- Misma estructura que Perdón y Valores: «Hola, nombre», «Estás en Creencias · …» y pestañas Inicio · Descripción · Actividades · Hoy · Mis creencias · Análisis.
- Descripción: 12 preguntas frecuentes, qué no es, los tres niveles de creencias (Beck), preguntas para entender una creencia y referencias.
- Mis creencias: fichas con creencia nueva, estado (me limita / la estoy cuestionando / ya no me limita), 7 preguntas guiadas, pruebas a favor y ejercicios por creencia.
- Hoy: día del programa + registro diario de cuánto te crees la vieja y la nueva (0–100 %) y una prueba a favor.
- Análisis: Catálogo (las 37 creencias existentes), 23 ejercicios, Programa de 30 días, Evaluación de 8 aspectos, Resultados, y lo anterior intacto (Repaso diario, Transformaciones anteriores, Meditaciones anteriores).
- Datos en config/creencias; exportación «creenciasPrograma».

## Perdón: programa integral del perdón (21 de noviembre)
- **Tareas diarias → Perdón** tiene la cabecera común («Hola, nombre» y «Estás en Perdón · …»): Inicio · Descripción · Actividades · Hoy · Mis heridas · Análisis (Las 3 dimensiones, Ejercicios, Programa 30 días, Evaluación, Resultados, Registro anterior, Consolidado anterior) (`PDM_TABS`, `PDM_ANALISIS`; prefijo `pdm`).
- **Descripción:** las 15 preguntas para comprender el perdón, lo que el perdón no es, perdón decisional y emocional, las tres dimensiones, referencias marcadas como Filosofía, Investigación, Espiritual o Divulgación, y cuándo pedir ayuda profesional (024, 016 y 112).
- **Mis heridas:** cada herida con su dimensión (perdonarte, perdonar a otros, aceptar la vida), tipo de dolor, quién, qué ocurrió, emociones, intensidad 0–10, antigüedad, cuánto condiciona la vida y si hubo trauma, abuso o violencia (entonces se recomienda apoyo profesional). Detalle con las 7 preguntas de introspección, estado (Me pesa, La estoy trabajando, Ya no me ata) y ejercicios sugeridos.
- **Ejercicios:** 24, clasificados por dimensión, cada uno con objetivo, descripción, pasos, duración, preguntas que se guardan, resultado esperado y precauciones (incluye REACH de Worthington y la fase de descubrimiento de Enright).
- **Actividades:** 4 meditaciones guiadas a pantalla completa (perdonarme, perdonar a otro, soltar el resentimiento, aceptar el pasado), con fundamento, preparación, guion completo, pausa, siguiente y un botón para parar si genera malestar. Debajo sigue la meditación del diálogo anterior.
- **Hoy:** el día del programa (tema, concepto, ejercicio o meditación, preguntas, acción y evaluación personal 1–10) y un registro rápido de la herida (cuánto pesa y cuántas vueltas le diste).
- **Programa de 30 días** en 4 semanas (reconocimiento, aceptación y responsabilidad, compasión y liberación, integración); se abre un día nuevo cada día.
- **Evaluación:** 9 aspectos del 1 al 10 con la descripción de cada nivel (10 = mayor avance). **Resultados:** evolución de la evaluación, de la intensidad de cada herida, estado de las heridas, ejercicios y meditaciones.
- **Datos (privados):** `config/perdon`. Entra en «Descargar mis datos» y «Borrar todos mis datos». El registro anterior (`forgivenessItems`) se conserva en Análisis y sigue contando para los retos, junto con los días de práctica nuevos. `renderPerdonLegacy` queda como copia.

## Valores: sistema integral de valores y programa de 90 días (21 de noviembre)
- **Tareas diarias → Valores** tiene la misma cabecera que Capacidades («Hola, nombre» y «Estás en Valores · …»): Inicio · Descripción · Actividades · Evaluación · Hoy · Análisis (Mis valores, Programa 90 días, Resultados, Mi mapa, Plan, Seguimiento) (`VD_TABS`, `VD_ANALISIS`; prefijo `vd`).
- **Evaluación, Mi mapa, Plan y Seguimiento** son la actividad anterior tal cual (`config/valoresEval`); `renderValoresDiarioLegacy` queda como copia.
- **Mis valores:** los 40 valores agrupados en 10 ámbitos (identidad, emocionales, sabiduría, conciencia, éticos, relacionales, sociales, liderazgo, superación y contribución), con buscador. Cada ficha (`VD_FICHAS`) tiene: A Comprensión (significado, vida cotidiana, por qué importa, qué cambia, ejemplo, con qué no confundirlo, errores, valores complementarios y referencias marcadas como Filosofía, Investigación, Espiritual o Divulgación), B Autoconocimiento (4 preguntas que se guardan), C Desarrollo (qué aprender, creencias a cuestionar, obstáculos, señales de ausencia y comportamiento a modificar), D Práctica diaria (6 acciones, reflexión, desafío y situación real) y E Evaluación (indicadores, evidencias, pregunta, escala 1–10 y «Mi nivel ahora» con historial).
- **Hoy:** el valor del programa (o el que elijas): eliges 1 a 3 prácticas, marcas las que hiciste, escribes la evidencia y puntúas del 1 al 10 cuánto lo demostraste (7 o más exige evidencia), con reflexión opcional y el reto de la semana.
- **Programa 90 días:** 3 valores prioritarios (sugeridos desde el plan y la evaluación), fase inicial (días 1–7) y 4 semanas por valor; reto y reflexión semanales (13 semanas) y evaluaciones con evidencia el día 1, 30, 60 y 90.
- **Resultados:** días seguidos, días practicados, nivel demostrado, evolución inicial → última evaluación, y por valor la media, los últimos 14 días, % de prácticas cumplidas, tendencia y la práctica que mejor te funciona.
- **Datos (privados):** `config/valoresDiario`. Entra en «Descargar mis datos» y «Borrar todos mis datos». Los retos de Valores suman los días practicados.

## Pensamientos: ahora en Mentalidad, al lado de Abundancia (21 de noviembre)
- **Tareas diarias → Pensamientos** pasa del grupo «You - Presente» a **Mentalidad**, justo después de Abundancia (`DIARIO_SUBTAB_GROUP`, `DIARIO_GROUP_ORDER` y su tarjeta).
- Usa el paquete «the-value-pensamientos», con la misma cabecera que Capacidades: Inicio · Descripción · Actividades · Hoy · Mi historia · Análisis (Mis trampas, Resultados, Registro libre) (`PT_TABS`, `PT_ANALISIS`; prefijo `pt`).
- **Hoy:** 1 o 2 de las 22 trampas de pensamiento (habituales primero, buscador), cuánto te lo creíste antes y después, qué hiciste (13 estrategias; las de riesgo avisan), si actuaste como querías y la pregunta del día (¿hecho o interpretación?).
- **Mi historia:** recuerdos de dónde vienen tus trampas y un escaneo de cuáles te suenan. **Mis trampas:** cada trampa con su nota y su pregunta para salir. **Resultados:** índice de gestión, trampas que más se repiten, estrategias que funcionan y aviso de apoyo (024/112) si se repiten pensamientos de alerta.
- **Registro libre:** el registro anterior de pensamientos (con sus categorías) sigue disponible tal cual en Análisis; sus datos no cambian.
- **Datos (privados):** `config/pensamientos`. Entra en «Descargar mis datos» y «Borrar todos mis datos». Los retos de Pensamientos suman los pensamientos libres y los días registrados.

## Visualización: WOOP, meditaciones y guiada de 1 minuto (21 de noviembre)
- **Tareas diarias → Visualización** usa ahora el paquete «the-value-visualizacion», con la misma cabecera que Capacidades («Hola, nombre» y «Estás en Visualización · …»): Inicio · Descripción · Actividades · Registro · Hoy · Análisis (Mis técnicas, Resultados) (`VZM_TABS`, `VZM_ANALISIS`; prefijo `vzm`).
- **Actividades:** reproductor con las 4 meditaciones del módulo (`VZM_MED`): Mi mente está llena de posibilidades · Diseñando la vida que quiero vivir · Transformando mis deseos en realidad · La abundancia también está en mi capacidad de responder. Sin vídeo se reproduce la versión guiada por fases con temporizador; para poner los vídeos, rellenar `"video"` de cada una (mp4 o YouTube). Se cuentan las completadas.
- **Registro (WOOP):** lo que visualizo (con deseo y confianza de 0 a 10, obligatorias; aviso si la confianza es 4 o menos) → el obstáculo → mi plan si-entonces, en orden, que termina en Resultados con las tres columnas editables (también deseo y confianza), estado (Pendiente, En marcha, Logrado) e historial.
- **Visualización guiada de 1 minuto** a pantalla completa desde Resultados y Hoy (respira → deseo → obstáculo → plan → claridad); se guarda como registro del día.
- **Hoy:** 1 o 2 de las 10 técnicas, claridad 1–5, si incluiste el obstáculo (solo en las que lo piden) y qué hiciste después. **Mis técnicas:** las 10 con su nota, guion paso a paso y por qué funciona.
- Motor `vzmCompute`: nota = 50 % claridad + 50 % acción, −1 por fantasía positiva; índice de visualización efectiva, % con obstáculo (aviso por debajo del 60 %), claridad y acción, confianza baja, técnicas que funcionan y por probar. Aviso de afantasía (5 «Nada claro» en 14 días) y 024/112 en la descripción.
- **Datos (privados):** `config/visualizacion`. Entra en «Descargar mis datos» y «Borrar todos mis datos». Los retos de Visualización suman los días registrados. Los ejercicios antiguos quedan guardados (`renderVisualizacionLegacy`).

## Abundancia: mentalidad de abundancia (21 de noviembre)
- **Tareas diarias → Abundancia** usa ahora el paquete «the-value-abundancia», con la misma cabecera que Capacidades («Hola, nombre» y «Estás en Abundancia · …»): Inicio · Descripción · Actividades · Registro · Hoy · Análisis (Mis ámbitos, Resultados) (`ABM_TABS`, `ABM_ANALISIS`; prefijo `abm`/`ABM_` para no chocar con `AB_*`).
- 12 ámbitos en 3 grupos y 12 acciones, 8 de abundancia y 4 de escasez (`ABM_GRUPOS`, `ABM_AMBITOS`, `ABM_ACC`, `ABM_VISTA`, copiados del módulo). **Registro:** cambio de creencia en 3 pasos obligatorios (escasez que siento con intensidad 0–10 obligatoria, lo que sí tengo, lo que voy a hacer) que termina en Resultados con las tres columnas, edición por celda (la intensidad se cambia en la primera), estado (Pendiente, En marcha, Hecho), «mi cambio de creencia» e historial. **Hoy:** 1 o 2 ámbitos, cómo lo viste al principio, qué hiciste, cómo lo ves después y qué crearás o compartirás mañana (se recuerda al día siguiente).
- Motor `abmCompute`: nota = 50 % mirada inicial + 50 % mirada final, −1 si la acción fue de escasez; vida media de 30 días; índice de abundancia, cuánto cambia la mirada, % de acciones de escasez con aviso, intensidad media y los 3 ámbitos donde manda la escasez con su plan semanal (`intents`).
- **Seguridad:** tarjeta de escasez real (5 o más «No hay suficiente» en 14 días) con ayuda práctica, 024 y 112. Sin mensajes de manifestación.
- **Actividades** reutiliza la meditación de abundancia que ya tenía la sección (`abundanciaMeditacionHTML`; el vídeo sigue siendo provisional).
- **Datos (privados):** `config/abundancia`. Entra en «Descargar mis datos» y «Borrar todos mis datos». Los retos de Abundancia suman los días registrados. Las afirmaciones antiguas quedan guardadas (`renderAbundanciaLegacy`).

## Gratitud: módulo de agradecimiento (21 de noviembre)
- **Tareas diarias → Gratitud** usa ahora el paquete «the-value-agradecimiento», con la misma cabecera que Capacidades («Hola, nombre» y «Estás en Gratitud · …»): Inicio · Descripción · Actividades · Registro · Hoy · Análisis (Mis fuentes, Resultados) (`GR_TABS`, `GR_ANALISIS`).
- 12 fuentes de gratitud en 3 grupos y formas de expresarla (`GR_GRUPOS`, `GR_FUENTES`, `GR_EXPR`, `GR_SENT`, `GR_EXPRESO`, copiados del módulo). **Registro:** asistente en 3 pasos (a quién o a qué, qué cambió en mí, cómo lo devuelvo) que termina en Resultados con las tres columnas, edición por celda, estado (Pendiente, Expresada, Devuelta), borrador de carta e historial de cambios. **Hoy:** fuentes del día, cuánto lo sentiste (1–5), si lo expresaste y la pregunta opcional «imagina que no hubiera pasado».
- Motor `grCompute`: nota = 50 % sentimiento + 50 % expresión, vida media de 30 días, índice de gratitud, racha, fuentes habituales y fuentes que no estás mirando.
- **Actividades** reutiliza la meditación de gratitud que ya tenía la sección (`gratitudMeditacionHTML`; el vídeo sigue siendo provisional).
- **Datos (privados):** `config/agradecimiento`. Entra en «Descargar mis datos» y «Borrar todos mis datos». Los retos de Gratitud suman los días registrados. La lista antigua de 30 agradecimientos queda guardada (`renderGratitudLegacy`).

## Capacidades: modelo de fortalezas humanas (21 de noviembre)
- **Tareas diarias → Capacidades** usa ahora el paquete «the-value-fortalezas» v1.0, con el mismo diseño que Valores: Inicio · Descripción · Hoy · Mi historia · Mis capacidades · Fortalezas y aprendizaje (`FZ_TABS`).
- 40 capacidades en 7 dominios (`FZ_CAPS`, `FZ_DOMS`). **Hoy:** de 1 a 3 conductas, resultado y energía (1–5) y la pregunta del día (elección forzada o justo medio). **Mi historia:** recuerdos (logro, lo que se me daba bien antes, lo que me reconocen) y repaso rápido de las 40.
- Motor igual que `logica/motor.js` (`fzCompute`): nota = 70 % resultado + 30 % energía, vida media de 30 días, fortaleza / aprendida / emergente / a desarrollar, confianza, dormidas, uso en exceso o defecto, índice de resiliencia y las 3 que conviene aprender con su plan «si…, entonces…».
- **Datos (privados):** `config/fortalezas` (`{logs, hist, intents, updatedAt}`). Entra en «Descargar mis datos» y «Borrar todos mis datos». La tarjeta de Capacidades en Tareas diarias muestra registros, fortalezas e índice de resiliencia.
- ICP → Capacidades (lecciones y su pestaña Recursos) no cambia. La vista anterior de Tareas queda como `renderCapacidadesDiarioLegacy`.
- **Menú de pestañas fijo** en todas las secciones con pestañas (Tareas diarias, ICP…): `tvStickyTabs` saca las `.text-tabs` de la cabecera a una franja `position:sticky` bajo la barra superior (`--tv-sticky-top`).

## Valores: descubre tus valores y cuánto los vives (20 de noviembre, noche)
- **Menú de la actividad** (Tareas diarias → Valores): Descripción · Actividad · Mi mapa · Plan · Seguimiento (`VAL_TABS`). Las 8 áreas van en un **menú interno a la izquierda**, sin «Categoría», cada una su propia página con su avance. En móvil es lista y detalle: primero las áreas y, al tocar una, sus valores con «‹ Áreas» para volver. La app puede copiar este patrón tal cual.
- **Catálogo:** `VALORES_AREAS` y `VALORES_CATALOGO` (40 valores) se generan del Word con `val_convert.py`: definición, cómo se ve en la práctica, 5 señales de que lo vives y 5 de que no, ejemplo cotidiano, ejemplo de contradicción, diferencias y pregunta de autoevaluación. Cada valor es desplegable.
- **Descripción** nueva, la del documento, con las notas de uso ético (no es un diagnóstico ni un test validado, no sirve para evaluar a otros, buscar ayuda si hay malestar intenso).
- **Actividad**, en 3 pasos con su progreso:
  1. Importancia de los 40, de 1 a 10 con su anclaje. Máximo 7 valores con 9 o 10. Mientras tanto se recomienda no leer las señales, para que lo que haces no cambie lo que valoras.
  2. Foco de 8 a 12 valores. Se sugieren los de 8 o más (`valFocusSuggest`).
  3. Por valor del foco: señales de los últimos 30 días, un ejemplo real, coherencia (C), consistencia (F) y bajo presión (P), y la pregunta de autoevaluación. Para puntuar 7 o más hace falta el ejemplo. P admite «No tuve ocasión». Se calcula A = media de C, F y P (o de C y F) y B = I − A; B ≥ 3 es contradicción relevante.
- **Respuestas sensibles:** Espiritualidad, Tradición y Compromiso social piden permiso antes de responderse (`VAL_SENSITIVE`, `consent`). Si se dice que no, salen de la cuenta y se borra lo que hubiera.
- **Mi mapa:** cifras, gráfica de importancia frente a aplicación real por valor (ordenada por brecha, con aviso al pasar y tabla con los números) y los grupos del documento: lo declaras pero no lo vives (con las señales que marcaste y el ejemplo de contradicción), lo vives con fuerza, en camino, por norma o costumbre, de tiempos tranquilos y no prioritarios. Tensiones entre valores opuestos del círculo de Schwartz (`VAL_TENSIONS`). Brecha asumida («Lo asumo por ahora») y aviso de autocrítica si todo es muy bajo.
- **Plan:** máximo 3 valores, propuestos por importancia × brecha (I ≥ 7 y B ≥ 2). Se aceptan, se cambian o se rechazan. Por valor: qué dimensión reforzar y cómo, un valor fuerte como palanca, y hasta 3 planes «si… entonces…» ligados a una señal.
- **Seguimiento:** registro semanal por valor del plan (qué hice que lo muestra, qué lo contradice, plan cumplido, lo mantuve aunque costó), cumplimiento de cada plan (≥ 70 % en 4 semanas = hábito), reevaluación mensual (guarda lo del mes anterior para comparar), aviso para revisar la importancia cada 6 meses y evolución mes a mes por valor con la importancia como referencia. La rueda antigua de 24 valores queda como historial.
- **Datos (privados):** `config/valoresEval`, `valoresMeses/<AAAA-MM>` y `valoresSemanas/<AAAA-Www>`. Entran en «Descargar mis datos» y «Borrar todos mis datos». Los retos de Valores cuentan las evaluaciones y los registros nuevos; dan XP como antes (`registro_valores`).
- Pendiente: el «contraste externo» del documento (invitar a 1 o 2 personas a puntuar de forma anónima). Es opcional y necesita una página pública, como la de Recuerdos.
- Pruebas: `val_check.js` (1440 y 390).

## Bienvenida en 5 pasos (20 de noviembre, tarde)
- **Al entrar por primera vez** se abre la bienvenida (`onbOpen`) en lugar del aviso «Comencemos por llenar tu perfil». Pasos: Perfil (nombre, usuario, fecha de nacimiento y sexo, altura y peso), Nutrición (objetivo y qué más mejorar; programa), Actividad física (tipo; días y minutos; frecuencia actual), Descanso (horas; horario; calidad) y Crecimiento personal (20, 30, 45 o 60+ minutos).
  - Una pregunta o bloque por pantalla (`ONB_SCREENS`, `ONB_DEF`). Progreso visible: columna de pasos en escritorio y barras arriba en móvil. «Atrás» para cambiar; no se puede saltar hacia delante.
  - Guardado automático en `config/onboarding` (`{v, at, maxAt, answers, startedAt, updatedAt, completedAt}`).
  - «Seguir más tarde» (la X, «Ahora no» o Escape) la pospone 20 horas (`thevalue_onb_later_<uid>`). En Inicio queda «Termina tu bienvenida», que sigue donde ibas. Los administradores no la ven.
  - El aviso del perfil solo sale si ya hiciste la bienvenida y te falta validar el correo.
- **Dónde se usa cada respuesta:**
  - Nombre, apellidos, nombre preferido y fecha de nacimiento → `config/settings.profile` y la cuenta (`tvProfileNameSync`, `tvAcctSave`).
  - Sexo, edad, altura, peso, frecuencia y objetivo → `config/nutritionProfile` (calorías y macros de Nutrición).
  - Programa → Nutrición → Planes lo pone primero con «Tu programa».
  - Días y minutos de entrenamiento, objetivos de nutrición, horas (objetivo entre 7 y 9 h), horario y minutos de crecimiento → `config/retoPersonal` con `source:"bienvenida"` y sus retos diarios (`retoPersonalGenerar`). Si ya tenías un reto personal hecho por ti en Retos, no se toca.
- **Final:** mensaje con tu nombre y tu programa (calorías y proteína; días y una rutina para empezar; objetivo de sueño con un consejo según la calidad; minutos de crecimiento), «Cambiar» en cada bloque e «Ir a mi panel».
- **Inicio → «Tu programa de hoy»:** prácticas de crecimiento de hoy según tus minutos, entrenamientos de la semana, calorías de hoy y horas dormidas, cada uno con su barra y su enlace. **Mi perfil → «Tu programa»** con «Cambiar mis respuestas». **Sueño** muestra tu objetivo.
- En pruebas automáticas no sale salvo con `window.__tvOnboardingE2E`.
- Arreglo: en el móvil, las ventanas anchas (pago, cursos) se quedaban 40 px más abajo y se cortaba el final.
- Retos → «Diseña tu propio reto» admite 20 minutos.
- Pruebas nuevas: `onb_check.js` (1440 y 390) y `api_onb_ui.js` (con el servidor).

## Perdón → Consolidado y Mapa de tu vida → Actividad (20 de noviembre, tarde)
- **Perdón → Consolidado** (pestaña nueva y tarjeta en Inicio): `perdonConsolidadoHTML` agrupa `forgivenessItems` por persona (`pdGroups`; el nombre se compara sin mayúsculas ni espacios de más; «Sin persona» va al final). Arriba: personas, cosas por perdonar, intensidad media hoy y cambio desde el principio (`pdStartLevel` = primer valor del historial `log`). Gráfica de barras agrupadas por persona (`pdConsolidadoChartSVG`): una barra por cosa, color por intensidad (leve 0–3, moderada 4–6, intensa 7–10) y una raya con el nivel al empezar; en móvil se desplaza en horizontal. Debajo, una tarjeta por persona con todo lo suyo junto (valor afectado y emociones).
- **Mapa de tu vida → Actividad** (pestaña tras Inicio, `MAPA_VIDA_TABS`): las 4 prácticas de `MAPA_VIDA_ACTIVIDADES` — Preparar el terreno (8 min), La casa donde crecí (15), Recorrido por una etapa (15) y Personas que me acompañaron (15). Cada una con para qué sirve, audio (`MAPA_VIDA_ACTIVIDAD_AUDIO`, claves `terreno/casa/etapa/personas`; mientras falte, «El audio está en grabación»), «Marcar como practicada» y notas privadas que se guardan solas, todo en `config/mapaVidaActividad` (`{id: {count, lastAt, note, noteAt}}`), con botón a Registrar o Recuerdos. Reutiliza las tarjetas de las meditaciones (`med-*`). Las descripciones son provisionales hasta tener los guiones.
- **Inicio de Mapa:** la primera tarjeta es ahora Actividad y el curso de ICP pasa a una franja debajo (`.mvp-course`).
- `mapa_check.js` sube a 69 comprobaciones (Consolidado de Perdón y Actividad).

## Tarjetas estilo Mindvalley, meditaciones de Creencias y Mapa de tu vida (20 de noviembre, tarde)
- **Tarjetas de curso (Inicio de Tareas diarias e ICP)** → `icpCourseCardHTML` + `COURSE_CARD_ART`: portada con foto de `dev/Assets` (o color e icono grande si no hay foto) y el título encima, pastilla «Empezar/Continuar», icono del módulo superpuesto, título, datos, dos etiquetas de beneficio, siguiente paso y progreso. Toda la tarjeta lleva al módulo (`data-icp-course-go`; la portada no recibe foco). Clase raíz `.icp-course-card.mvc`, así los candados de plan siguen funcionando.
- «1 días de racha» → «1 día de racha» en ICP y Retos.
- **Creencias → Actividad:** las 4 meditaciones del documento «Meditaciones para descubrir creencias» (`CREENCIAS_MEDITACIONES`, generado del Word): fase, minutos, para qué sirve, prepara antes y «Al terminar, escribe» con respuestas privadas que se guardan solas (`config/icpMeditationNotes`). «Marcar como practicada» cuenta sesiones (`config/icpMeditationCounts`, claves `frase/banquillo/parte/nueva`) y el tiempo con la duración real; las prácticas antiguas siguen sumando. Sin vídeo de relleno ni guion en pantalla (el guion es para grabar). Audios: `CREENCIAS_MEDITACION_AUDIO`. La guía de grabación solo la ve administración.
- **Mapa de tu vida**
  - **Inicio:** seis tarjetas (`.mvp-tile`) que reparten la foto `MapaVida.webp` (del niño al anciano), cada una con su dato en vivo. La sexta lleva al curso de ICP.
  - **Registrar:** pasos clicables con estado, aviso «puedes ir paso a paso», evento repetido (`repetido`, `repeticiones: [{anio, nivelAlegriaDolor, sentimiento}]`), aprendizaje positivo/negativo (`aprendizajeTipo`), bloque 4 «Cómo recuerdas esa experiencia» obligatorio (`nivelAlegriaDolor`), bloque 5 «Cómo me hace sentir hoy» aparte y barra de guardar fija (`.mv-savebar`, sticky; en móvil sobre la barra inferior). La validación (`mvValidate`) se recalcula al repintar, así el aviso no se pierde.
  - **Línea de vida:** `mvLifeLineSVG` — gráfica de -5 a +5 por edad (o por año sin fecha de nacimiento), curva monótona verde/roja, un punto por cada vez vivida (anillo si es repetida), etiquetas que no se pisan, puntos con teclado, y estadísticas. La usan también Consolidado y Evolución → Mi vida emocional (`mapaVidaJoyChartSVG`).
  - **Aprendizajes:** solo la lista en Positivos / Negativos / Sin clasificar (clasificar en un toque). `mvAprendizajeTipo` entiende el «Positivo…/Negativo…» escrito a mano.
  - **Recuerdos por enlace:** invitación `mapaVidaInvitaciones/<token>` (token de 32 hex; solo la ve quien la crea; no guarda teléfono ni correo). Se comparte por WhatsApp (`wa.me`), correo (`mailto:`) o copiando el enlace a `app/recuerdo.html?t=…`. Esa página no necesita cuenta y solo enseña el nombre de pila de quien pide. Con servidor: ruta pública `mv/recuerdo` (GET datos, POST recuerdo) en `api/lib/mapavida.php`; sin servidor (demostración), deja el recuerdo en `localStorage` (`thevalue_mv_inbox_v1`) y la app lo recoge (`mvImportLocalInbox`). «Añadir a mi mapa» abre Registrar con el recuerdo y al guardar lo marca `aceptado`.
- **Pruebas nuevas:** `mapa_check.js` (local, 1440 y 390), `api_mapa_test.js` (ruta pública y permisos) y `api_mapa_ui.js` (de un móvil a otro con el servidor).

## Perfil y configuración (ajustes del 20 de noviembre)
- **Aviso al entrar** «Comencemos por llenar tu perfil» con 3 pasos (datos, usuario, validar correo). «Ahora no» lo pospone 20 horas. No sale a administradores ni en pruebas automáticas (`navigator.webdriver`; las pruebas lo activan con `window.__tvProfilePromptE2E`).
- **Validar correo** con aceptación de la Política de privacidad y tratamiento de datos: código de 6 dígitos por correo (API `auth/verify/send` y `auth/verify/confirm`), 30 minutos, 5 intentos, un envío por minuto y 6 por hora. Se guarda fecha, versión, IP y navegador en el perfil de la cuenta. Sin servidor se simula y el código sale en pantalla.
- **Nombre de usuario disponible:** comprobación en vivo (API `auth/username`), sugerencias si está ocupado, guardado con `auth/profile` (409 si otra persona lo tiene). El registro de la web tampoco deja repetirlo.
- **Arreglo del perfil que se borraba:** el refresco cada 15 s sustituía los ajustes por los guardados si llevabas 25 s sin escribir y no habías pulsado «Guardar». Ahora el perfil se guarda solo (650 ms tras escribir, al salir del campo y al cerrar). La foto se guarda al elegirla.
- **Datos de la cuenta en el perfil:** nombre, apellidos, teléfono, correo y usuario del registro rellenan los huecos. Nombre y apellidos se sincronizan con la cuenta.
- **Mi perfil** sin «Qué incluye cada plan» ni campos de plan o correo editables (el correo de acceso es el de la cuenta).
- **Preferencias, Notificaciones y Personalización** rehechas con filas claras, control segmentado y guardado al momento. Los avisos (prácticas pendientes, tu semana) y los accesos rápidos salen ahora en Inicio (antes solo en Análisis → Resumen). El orden de Tareas diarias ordena también los grupos y tarjetas de su página.
- **Seguridad:** cambiar contraseña (`auth/password`, cierra las otras sesiones; en local, `tvLocalSetPassword`).
- **Ayuda y soporte:** preguntas nuevas generadas con la configuración real (prueba, precios, pagos), buscador, contacto al `supportEmail` del CMS y bloque legal con `cms/site`.
- **Administración → Usuarios:** insignia `.tv-aver` «validado» / «sin validar» junto al correo (API: `emailVerifiedAt` y `policyAcceptedAt` de `tv_user_out`; local: la ficha de la cuenta).

## Inicio de sesión sin accesos de prueba
- La pantalla de entrada ya no muestra los correos, las contraseñas ni los botones de entrada rápida de las cuentas de prueba.
- Para una demostración, abre el panel con `?demo=1` al final de la dirección (`app/index.html?demo=1`) y vuelven a aparecer. Las pruebas automáticas usan esa dirección.
- Las cuentas de prueba siguen funcionando si escribes su correo y contraseña.

## Movimiento «Soft 3D / Clay-Glass» (MOTION SPEC)
Todo según `/motion/MOTION_SPEC.md`, con la paleta y las fuentes de The Value (ningún color del video).
Sin librerías: el paquete `motion` no se pudo instalar aquí, así que los mismos valores van con CSS y la Web Animations API.

- **Tokens (sección 3)** en `app.js` → `TVM`: curvas `ease.out / outExpo / inOut`, springs `indicator / bouncy / jelly / hover / pop` y tiempos de cascada.
  - Cada spring se simula una vez y se convierte en una curva CSS `linear()` con su duración. También quedan como variables CSS (`--m-spring-hover`, `--m-spring-pop`…).
  - Medido en la app: el pill activo llega al pico a los ~170 ms con un 10 % y se queda quieto a los ~400 ms, igual que el video.
- **Shell (fase 3)**
  - Pill que viaja en las pestañas de arriba, en los grupos del carril (incluido claro/oscuro) y en la barra inferior del móvil. Cambia de ancho con `transform`, sin animar `width`.
  - El texto que gana o pierde el activo hace un crossfade con blur de 4 px.
  - Entrada una sola vez por carga: el carril hace «gelatina» desde abajo y sus iconos entran en cascada (60 ms). En móvil, la barra inferior y el botón del coach suben con `spring.bouncy`.
  - Título de página: el nuevo entra con blur 4 → 0 en 300 ms.
- **Vistas (fases 4 y 5)** → `tvOrchestrate` y `tvPageExit`
  - Cascada de entrada: primero el contenedor y luego su contenido. En los KPI entran etiqueta → valor → variación, y la cifra cuenta desde 0 (1,1 s, curva expo).
  - Gráficos sincronizados con su tarjeta (`--vt-base`): líneas que se dibujan, barras que crecen y anillos.
  - Barras de progreso con `clip-path`, de izquierda a derecha.
  - Solo se anima lo que está en pantalla, para no pasar de unos 20 blurs a la vez.
  - Salida: la vista vieja se queda en su sitio y se difumina pieza a pieza (250 ms, 35 ms entre piezas). Se solapa con la nueva, que empieza a los 250 ms. No bloquea clics y no hay saltos aunque cambie la cabecera.
  - Si la vista se vuelve a pintar a mitad de la cascada (llegan datos), las piezas nuevas siguen donde iban.
  - En navegadores automatizados (pruebas) se omite la capa de salida, para no duplicar elementos en el DOM.
- **Páginas (fase 6):** filas de tabla (40 ms, máx. 12), ítems de lista (45 ms), barra apilada por segmentos, y burbujas del chat que crecen desde su esquina (50 ms). Las ilustraciones 3D ya tienen su animación lista (`.tv-hero-art` y `.tv-hero-plant`).
- **Micro-interacciones (fase 7):** las tarjetas suben 5 px con spring y se hunden al tocarlas. Los botones píldora suben 1 px. Los circulares crecen a 1,05 y bajan a 0,92. Las filas se resaltan en 150 ms. El badge hace pop al cambiar de número.
- **Formas y material (fase 2, «clay + glass»):** halos suaves teñidos con el color de cada mosaico KPI (más profundos al pasar el ratón; en tema oscuro las sombras son neutras, sin «glow»), iconos en «squircle» de 14 px con volumen, pill activo elevado, base 3D en el banner de la prueba y borde de luz en la barra inferior. Tokens del Anexo A con la paleta propia: `--shadow-soft`, `--shadow-lift`, `--highlight`, `--clay`, `--radius-icon`. Hecho a partir del texto del spec: las imágenes de referencia 01–04 no llegaron.
- **Reducir movimiento:** solo fades cortos (150 ms), sin blur ni rebotes, y las cifras salen directas.
- **Depurar:** en la consola, `TVMotion.springs` y `TVMotion.info()`.

## Nutrición: dieta personalizada
- **Botón «Personalizar dieta»** en Nutrición → Hoy (y en Planes). Pestaña nueva **«Mi dieta»**.
- **Editor:** desayuno, comida, merienda y cena, y comidas extra con su nombre (por ejemplo «Antes de entrenar»).
  - Buscador de alimentos con teclado (flechas, Enter, Escape): 95 alimentos con sus valores por 100 g, entre ellos arepa, yuca, plátano, papa criolla, panela y queso campesino.
  - La cantidad va en gramos o en unidades (huevo, tajada, taza, filete…).
  - Si un alimento no está, se crea con los datos de su etiqueta y queda en «Mis ingredientes».
- **Cálculo automático:** calorías, proteína, hidratos y grasa de cada alimento, de cada comida (con su % del día) y del total.
  - Reparto en % de las calorías, redondeado para que sume 100.
  - % de tu objetivo diario, si calculaste tus objetivos en «Mis objetivos».
  - En móvil, mientras editas, una barra fija muestra el total.
- **Guardar:** puedes tener varias dietas (duplicar, eliminar, elegir cuál es la diaria). Se guardan en `config/nutritionDiets` (`items`, `active`, `ingredients`).
- **Control con las tareas:**
  - La dieta diaria aparece en Hoy como tareas, una por comida.
  - Al marcar una comida se suma al registro y al anillo de calorías. Desmarcarla la quita.
  - La tarea «Nutrición» del Inicio cuenta las comidas de la dieta (1/3…) y se completa al marcarlas todas. Eso da +20 XP (`dieta_cumplida`, editable en Administración).
  - El coach responde «¿qué como?» con lo que te falta de la dieta.
  - En «Mi dieta», «Cómo la vas cumpliendo» muestra los últimos 7 días y la racha.
- **Planes:** acceso nuevo «Nutrición · dieta personalizada» (`cuerpo/dieta`). Básico lo incluye por defecto (`TV_BASIC_DEFAULT`). Se puede pasar a Pro en Administración → Planes y precios (o Módulos). Si está cerrado, el botón lleva candado y la dieta no cuenta en las tareas.
- «Descargar mis datos» y «Eliminar todos mis datos» ahora incluyen Nutrición: objetivos, registro de comidas y dietas.
- **Valores por 100 g:** USDA FoodData Central. Arepa, maíz tierno, papa criolla, plátanos y yuca vienen de la Tabla de Composición de Alimentos Colombianos (ICBF). Panela y queso campesino, de su etiqueta. Están en `TV_FOODS_RAW`.

## Programas nuevos (documentos de noviembre 2026)
- **Siete programas de ICP con el contenido nuevo:**

  | Documento | Módulo de la app |
  |---|---|
  | Transformación de Creencias, Mentalidad e Identidad | ICP → Creencias |
  | Niveles de Conciencia y Evolución Humana | ICP → Nivel de conciencia |
  | Manifestación Consciente | ICP → Visualización |
  | Inteligencia Emocional | ICP → Emociones |
  | Gratitud | ICP → Gratitud |
  | Descubrimiento y Desarrollo del Potencial Personal | ICP → Capacidades |
  | Abundancia | ICP → Abundancia |

- **Lecciones = pilares:** cada pilar del documento es una lección (12 por programa; 14 en Abundancia). La lista muestra los pilares con su subtítulo, el avance de cada uno (por ejemplo 2/5) y «X de N pilares completados». En escritorio va en dos columnas.
- **Dentro de cada pilar:**
  - Cabecera con «Pilar N de 12», subtítulo, introducción y barra de avance.
  - «¿Qué vamos a aprender?»: los 2 conceptos, cada uno con su **etiqueta de evidencia** en color (consolidada, preliminar, modelo o hipótesis, propuesta o enseñanza espiritual), explicación, aplicación, ejemplo e idea clave. En escritorio, el ejemplo y la idea clave van a la derecha.
  - Las 5 tareas con su tipo (Comprensión, Aplicación, Reflexión, Ejercicio práctico, Compromiso…).
  - **Comprensión** es de opción múltiple: si fallas, te anima a intentarlo otra vez y deja «Ver la respuesta»; al acertar sale la explicación y la tarea se marca sola.
  - El **ejercicio práctico** muestra su criterio de cumplimiento y, si usa una herramienta del catálogo, el enlace «Ver esta herramienta en la Biblioteca», que la abre a la vista.
  - Las tareas abiertas mantienen el cuadro de respuesta y el botón «Ayuda» de la IA.
- **Descripción** generada desde el documento: título, objetivo general, competencias, los pilares (cada uno abre su lección), cómo leer las etiquetas de evidencia, accesos a la Biblioteca y el aviso del programa («no sustituye la psicoterapia…»).
- **Nueva pestaña Biblioteca** (también en Inicio) con el resto del documento:
  - Creencias: 37 creencias limitantes, 12 potenciadoras, Índice IESC, 24 herramientas y bibliografía.
  - Nivel de conciencia: Neale Donald Walsch, los 6 niveles del modelo The Value, la sociedad evolucionada (14 dimensiones) y bibliografía.
  - Emociones: 33 emociones, Índice IIEE, 20 herramientas y bibliografía.
  - Capacidades: 18 capacidades (el documento anuncia 21, pero trae 18), 15 fortalezas, Índice IPDP, 20 herramientas y bibliografía.
  - Gratitud, Abundancia y Visualización: bibliografía.
  - En escritorio, las secciones van en un panel fijo a la izquierda. Cada ficha se abre y se cierra, con «Abrir todo».
- **Tareas diarias → Creencias → Sugerencias:** ahora son las 37 creencias limitantes del documento «Creencias – Sugerencias», en 6 categorías. Cada una se abre con qué significa, de dónde suele proceder, pensamientos, emociones, cómo cuestionarla y la alternativa más realista. La casilla «repasada hoy» sigue contando para el hábito diario de Creencias y la racha. «Trabajarla en Mis creencias» crea la ficha con la creencia como «creencia actual» y la alternativa como punto de partida. Las que ya tienes en Mis creencias se marcan y su botón pasa a «Ver en Mis creencias».
- **Se mantiene:** Recursos de cada programa (la autoevaluación de Nivel de conciencia, «Mis capacidades», Mis creencias…), el botón «Ayuda», «Marcar como completado» con sus puntos y las cabeceras.
- **Progreso:** las lecciones nuevas usan identificadores nuevos (`crp1…`, `ncp1…`, `mcp1…`, `iep1…`, `grp1…`, `pdp1…`, `abp1…`) en las mismas colecciones, así que no se mezclan con las respuestas de las lecciones anteriores, que siguen guardadas. En las preguntas de opción múltiple se guarda la letra elegida. Las preguntas de opción múltiple no se envían a la IA como reflexiones.
- **Cómo se generó:** el texto sale de los PDF con sus estilos (títulos, etiquetas, campos) y se comprobó que no faltara ninguna línea: 86 pilares, 172 conceptos, 430 tareas (66 de opción múltiple) y las 37 sugerencias, igual que el documento Word. Está en `TV_PROGRAMAS` y `TV_CREENCIAS_SUGERENCIAS` dentro de `app.js`.

## IA de Value con esfera animada, cards separadas e insignias nuevas
- **IA de Value en Inicio:** el botón «Ver mi concepto» ahora es una esfera animada (la IA en movimiento constante). Al pasar el ratón sale el mensaje «Ver tu concepto» y al tocarla el concepto se abre en una ventana: puntuación, texto, fortalezas, para crecer, acción de la semana y dimensiones. Desde la ventana se pide o actualiza el concepto y se va a «Ver mi evolución». Sin concepto todavía, la esfera dice «Pide tu concepto». En móvil el texto se ve siempre al lado de la esfera. Con «reducir movimiento» se queda quieta.
- **Cards separadas:** en Análisis, Mi evolución, Comunidad y Configuración las cards salían pegadas una debajo de otra en escritorio. Ahora llevan 20 px de separación.
- **Insignias:** cada insignia es una medalla con el metal de su rareza (bronce, plata, oro y platino iridiscente), cinta y brillo al pasar. Las que faltan se ven en gris con candado y una barra de progreso («3 de 7»); las secretas, con «?». Logros empieza con un resumen (total, cuenta por rareza y la siguiente insignia).
- **Insignias en Inicio:** tarjeta «Tus insignias» con tu última insignia, la siguiente y su progreso, y las más recientes. Si aún no tienes ninguna, muestra la primera que puedes ganar.
- Las insignias de Comunidad también son medallas. Textos de nivel corregidos («Llega al nivel 4»). En móvil, las cifras del perfil de Comunidad ya no se salen de la pantalla.

## WhatsApp → Mi diario
- **Conectar:** Mi diario → «Conectar WhatsApp» pide un código (`wa/link`: `VALUE-XXXXXX`, válido 15 minutos) y abre `wa.me/<número>?text=VINCULAR …`. La tarjeta espera sola (mira `wa/status` cada 3 s) y pasa a «WhatsApp conectado» con el número oculto. «Desconectar» lo quita.
- **Notas:** el webhook (`webhook/whatsapp`) comprueba la firma `X-Hub-Signature-256` con `app_secret`, ignora los avisos repetidos (Meta reintenta) y guarda cada texto en `journalNotes/<id>` con la fecha y la hora de la zona horaria de la persona. Van aparte del texto del día para que nunca se pisen.
- **En la app:** una columna al lado del editor con las notas del día: «Pasar al texto», «Pasar todas al texto», borrar y «Ver N más». Mientras Mi diario está abierto se sincroniza cada 6 s y solo cambia esa columna: no se pierde lo que estás escribiendo.
- Calendario (día marcado), búsqueda, hábito «Mi diario», constancia e IA de Value leen también las notas. «Descargar mis datos» las incluye y «Borrar mis datos» las borra.
- **Respuestas por WhatsApp:** confirma la conexión y la primera nota de cada día; las demás se marcan como leídas, porque los mensajes de servicio se cobran desde octubre de 2026 a partir de 1.000 al mes (`whatsapp.confirm`). Órdenes `ayuda`, `hoy` y `desconectar`. A un número sin conectar le explica cómo hacerlo, como mucho una vez al día.
- **Administración → Resumen:** tarjeta de WhatsApp con estado, personas conectadas, último mensaje, URL del webhook y «Comprobar conexión» (lee el número con el token y, con `business_account_id`, suscribe la app a la cuenta).
- Base de datos: tablas `tv_wa_links` y `tv_wa_codes`. Una instalación anterior se actualiza sola (esquema 2).
- Sin servidor (artefacto o modo de demostración) no hay conexión: el admin ve una nota de cómo activarlo y el resto no ve nada nuevo.

## Administración: constructor de módulos y usuarios
- La administración ahora es un **constructor**: a todo el ancho, con menú a la izquierda (Constructor: Módulos y Usuarios · Contenido: Cursos, Inicio y anuncios, Textos de la web · Negocio: Planes y precios, Pagos, Resumen). Se abre también con `#admin`.
- **Módulos:** las 10 secciones de la app en dos zonas (menú principal y más secciones), con vista previa del menú al momento.
  - Ordenar arrastrando (o con subir y bajar), renombrar, cambiar el icono, ocultar (Inicio no se puede) y elegir «Básico y Pro» o «Solo Pro», también sección por sección.
  - **Módulos propios** desde 4 plantillas (en blanco, lección con vídeo, reto de 7 días, plan de cuerpo) con 11 tipos de bloque: título, texto, imagen (se sube), vídeo, tareas, pregunta, botón, destacado, rutina, receta y separador. Se reordenan, duplican y borran. Vista previa del módulo.
  - Nada cambia hasta **Publicar cambios** (o «Descartar»). Se guarda en `cms/modules` y lo que incluye Básico en `cms/plans`.
  - Los módulos propios salen en el carril lateral, en el menú de la cuenta (móvil) y en Inicio → Tus espacios. Cada persona marca sus tareas y guarda sus respuestas (`moduleProgress/<módulo>`), y la IA de Value lee esas respuestas.
  - Un módulo oculto no sale en los menús y, si alguien entra por el enlace, ve «Este módulo no está disponible».
- **Usuarios:** filtros (Pro, Básico, en prueba, sin plan, admin), plan desde la propia lista y una ficha nueva con datos, plan y fechas (+1 mes, +1 año, sin fin, +10 días de prueba), contraseña (con «Generar»), rol y estado.
  - Crear usuarios con contraseña y plan ahora funciona también en el modo de demostración, igual que cambiar la contraseña, desactivar (no puede entrar) y borrar.
  - El servidor acepta cambiar el correo (`admin/user/update` con `email`, sin repetidos).
  - El admin no puede quitarse su rol, desactivarse ni borrarse a sí mismo.

## IA de Value: tu concepto
- Nueva **IA de Value**. Lee los datos de la persona (prácticas, cuerpo, ICP, variables), lo que ha respondido por escrito, sus notas de Mi diario de las últimas dos semanas y sus conceptos anteriores. Con eso le da un **concepto**:
  - titular, perfil («Constructora constante», «En marcha»…) y 3-4 frases sobre su momento;
  - puntuación de 0 a 100 con tendencia (sube, estable, baja) frente al concepto anterior;
  - sus 6 dimensiones (espiritual, mental, físico, emocional, hábitos y relaciones) en barras animadas;
  - fortalezas, qué trabajar y una acción concreta para la semana;
  - historial de conceptos con gráfica de evolución, y «Qué datos leyó la IA».
- Dónde está: **Análisis → IA de Value** (justo después de Resumen), una **tarjeta en Inicio** con el último concepto, y el **coach** avisa de cada concepto nuevo y responde a «¿cuál es mi concepto?». Enlace directo: `#concepto`.
- Con IA (Claude en el artefacto o la clave del servidor) pide la respuesta en JSON y la valida. Sin IA, o si falla, calcula un concepto automático con las mismas cifras y lo dice. Con IA se puede pedir uno nuevo cada 30 minutos.
- No hace diagnósticos y lo avisa. Los datos solo se leen cuando la persona pide el concepto.
- Es Pro por defecto (clave `analisis/concepto` en Administración → Planes y precios (o Módulos)). En Básico, la tarjeta de Inicio invita a mejorar a Pro.
- Se guarda en `config/valueConcepts` (hasta 30 conceptos).

## Ejercicios: fotos, cuenta atrás y música
- **Foto de cada ejercicio** en la ficha de la rutina. Son dos fotos (posición de inicio y de final) que se alternan para que se entienda el movimiento. Al tocarla se ven las dos, una al lado de la otra.
- La foto también sale en el entrenamiento guiado: la del ejercicio de ahora y, en el descanso, la del siguiente (con la etiqueta «Siguiente»).
- Las fotos vienen de [free-exercise-db](https://github.com/yuhonas/free-exercise-db), de dominio público (Unlicense), servidas por jsDelivr. Si no cargan, queda un icono en la ficha y el reproductor se ve sin hueco. Para servirlas desde tu hosting, copia esas carpetas y cambia `TV_EX_IMG_BASE` en `app.js`.
- Cambié 4 ejercicios que no tenían foto: Burpees, Jumping jacks y Rodillas al pecho → **Saltos de estrella**, **Zancadas con salto** y **Flexión con giro** (Tabata y HIIT); Apertura 90/90 → **Estiramiento de glúteo en 4** (Movilidad). Ajusté algunos consejos para que coincidan con la foto.
- **Cuenta atrás 3-2-1** al empezar la rutina, con pitidos. El cronómetro y las calorías empiezan en cero cuando termina. «Empezar ya» la salta. Se puede pausar.
- **Música de entrenamiento** sin derechos de autor: se genera en el propio navegador (Web Audio), es una pieza original a 126 pulsaciones. Empieza con la cuenta atrás, baja y suena más suave en los descansos, se para en la pausa y se apaga al terminar. Botón de música en la barra de arriba (se recuerda), aparte del de avisos.
- Quitado el texto «Fotos: Unsplash.» de Rutinas y Recetas.
- Durante el entrenamiento, los avisos del coach no tapan la pantalla: quedan como mensaje sin leer.

## Teléfono del coach (asistente con mensajes)
- Un **teléfono escondido** en el borde derecho de la pantalla. Cuando llega un mensaje sale del borde con un contador y aparece un **aviso tipo notificación** arriba (se toca para abrir o se desliza hacia arriba para descartar).
- Al abrirse, el teléfono crece desde el botón con un efecto de muelle. En el ordenador se ve con marco, isla, barra de estado y barra de inicio. En el móvil ocupa toda la pantalla.
- **Mensajes como en el móvil:** burbujas, "escribiendo…", "Entregado/Leído", botones de acción bajo cada mensaje y respuestas rápidas («¿Qué me falta hoy?», «Dame un consejo», «Mis metas», «Recuérdame…», «¿Qué entreno hoy?», «¿Qué como?», «Agua», «Mis recordatorios»).
- **El coach escribe solo** (como mucho una vez por franja y día): saludo con las prácticas pendientes, agua o comida a mediodía, prácticas o entreno por la tarde y Mi diario por la noche. También avisa de niveles, insignias y retos diarios, y felicita al terminar una rutina.
- **Usa tus datos reales:** prácticas de hoy, racha, nivel, retos activos, propósito, entrenamientos, calorías, agua y sueño. Los botones llevan a la sección (Gratitud, una rutina, una receta…) o actúan directamente (+1 vaso de agua).
- **Recordatorios:** «recuérdame llamar a mamá mañana a las 10», «…en 20 minutos», «…a las 8 de la tarde», «…todos los días a las 9». Si falta la hora, la pregunta. Al llegar la hora: aviso con «Hecho» y «10 min más». Con permiso, también notificación del navegador mientras la app está abierta.
- **IA:** dentro de Claude, o con la clave de Anthropic del servidor, responde con IA (breve, en español, con tus datos y sin consejos médicos). Sin IA, responde con reglas y tus datos.
- **Seguridad:** si alguien escribe que quiere hacerse daño, responde con el 024 y el 112, sin pasar por la IA.
- **Ajustes** (botón i): silenciar los avisos del coach, activar avisos del navegador y borrar la conversación.
- **Planes:** clave `coach` (incluida en Pro y Básico). Sin plan no aparece. Los botones a secciones Pro se ocultan en Básico.
- Datos por persona: `config/coachThread` (mensajes, último saludo, avisos enviados) y `config/coachReminders`. Se sincronizan entre dispositivos con el servidor.
- Accesible: diálogo con foco atrapado, Escape, región de anuncios para los avisos y movimiento reducido si el sistema lo pide.

## Cuerpo: Ejercicios y Nutrición
- **Cuerpo** tiene ahora cuatro secciones: Físico, **Ejercicios** (nueva), **Nutrición** (antes Alimentación) y Sueño.
- **Ejercicios → Rutinas:** 10 rutinas (4 para mujer, 4 para hombre y 2 para todos), con filtros por persona y objetivo. Cada una con foto, duración, calorías estimadas y ficha con los ejercicios, series, descansos y consejos de técnica.
- **Entrenamiento guiado** a pantalla completa:
  - Contador de repeticiones (se toca el círculo), temporizador para los ejercicios por tiempo y cuenta atrás de los descansos (±15 s o saltar).
  - Cronómetro total, calorías en vivo y series hechas.
  - Pausa, serie anterior y siguiente, pitidos y vibración (se pueden silenciar), pantalla siempre encendida y teclado (espacio, flechas).
  - Si recargas o cierras, ofrece continuar. Al terminar se guarda en Físico → Registro y suma XP.
- **Calorías:** kcal = MET × 3,5 × peso ÷ 200 × minutos (ACSM), con los MET del Compendio de Actividades Físicas 2024. El peso sale de Físico → Medidas o de Nutrición (si no hay, 70 kg).
- **Ejercicios → Progreso:** sesiones, minutos, calorías y racha; barras de 14 días (calorías, minutos o sesiones) y donut de grupos musculares. Todo animado.
- **Nutrición → Hoy:** objetivos con la fórmula de Mifflin-St Jeor (sexo, edad, altura, peso, actividad y objetivo), anillo de calorías, barras de proteína, hidratos y grasa, agua en vasos, comidas del día por momento, semana frente al objetivo y el registro "Día sano" de siempre.
  - Nunca propone menos calorías que el metabolismo basal. Proteína 1,5-1,8 g/kg; grasa ~28 %.
- **Nutrición → Planes:** 6 planes diarios (hombre, mujer, vegetariano, mediterráneo), ordenados por cercanía a tu objetivo, con donut de macros y "Usar este plan hoy".
- **Nutrición → Recetas:** 16 recetas con foto, tiempo, kcal, proteína, hidratos, grasa y fibra por ración, ingredientes y pasos. Elige ½, 1, 1½ o 2 raciones y añádelas a tu día.
- **Nutrición → Consejos:** el método del plato y 10 consejos con sus fuentes (OMS, EFSA, ISSN).
- **Planes:** Ejercicios es Pro. En Básico quedan Nutrición → Hoy y Consejos; Planes y Recetas son Pro (clave `cuerpo/planes`, editable en Administración → Planes y precios (o Módulos)).
- Datos nuevos por persona: `config/nutritionProfile` y `nutritionLog/<fecha>`. Las rutinas se guardan en `fisicoEntrenamientos` con `routineId`, `minutes`, `kcal` y `source:"rutina"`.
- Enlaces directos: `#ejercicios` y `#nutricion`. Fotos de portada con degradado de respaldo si no cargan.

## Planes, membresía y administración
- **Pro y Básico:** cada sección comprueba el plan (`tvGateFor`). Lo que no entra se ve con candado y abre una pantalla con lo que incluye Pro.
  - Básico por defecto: `TV_BASIC_DEFAULT`. El administrador lo cambia en Administración → Planes y precios (o Módulos).
  - Inicio, Notificaciones y Configuración siempre están abiertos.
- **Prueba gratis de 10 días:** aviso en Inicio con los días que quedan. Al acabar sin plan, solo quedan Inicio y Configuración.
- **Mi perfil → Tu membresía:** plan, prueba, renovación, historial de pagos y tabla "Qué incluye cada plan". Pago con Stripe (enlace), PayPal (con servidor) o demostración.
- **Ventanas (modal)** reutilizables con foco atrapado, Escape y hoja inferior en el móvil (`tvModalOpen`).
- **Administración** (Configuración → Administración): resumen, cursos, Inicio y anuncios, textos de la web, planes y acceso, usuarios y pagos.
  - Contenido editable en `cms/plans`, `cms/site`, `cms/dashboard`, `cmsCourses/*` y `cmsAnnouncements/*`.
  - "Ver la app como…" Pro, Básico o prueba terminada, sin tocar tu cuenta.
- **Cursos en Catálogo:** tarjetas con portada, plan y progreso; visor con vídeo (YouTube, Vimeo o .mp4), lista de lecciones y "Marcar como completada".
- **Inicio:** anuncios del administrador (cada persona puede ocultarlos) y Destacado y banner final editables.
- Modo independiente: administrador de prueba `admin@thevalue.test` / `admin123`. La membresía de cada cuenta vive en este navegador (`thevalue_local_members_v1` o la ficha de la web).

## Servidor (Hostinger) — modo con cuentas reales
- Si junto al panel está instalada la carpeta `api/` (ver `GUIA-HOSTINGER.md` en la web), la app lo detecta sola y entra en **modo servidor**:
  - Login contra la base de datos, con "¿Olvidaste tu contraseña?" y enlace por correo (`#reset=…`).
  - Los datos se leen de una copia en memoria y cada cambio se envía al servidor en lotes (`tvCreateRemoteDb`). Cada 12 s trae lo que cambió en otros dispositivos o en Comunidad.
  - Sin conexión: aviso discreto, los cambios se guardan en el dispositivo y se envían al volver.
  - La sesión se recuerda (token en `thevalue_api_token`). Si caduca, aparece el login encima con un aviso.
  - La IA (Mi espejo, informes, ayuda) usa el servidor si tiene clave de Anthropic.
  - El usuario de prueba del servidor también recibe los datos de ejemplo la primera vez.
- Sin servidor, todo sigue como antes (modo independiente en el navegador).
- Nuevo: avisos breves (`tvToast`) y nuevos iconos (corona, tarjeta, subir, pausa, temporizador, teléfono, estrella, cubiertos…).

## Versión 2 — diseño según la imagen de referencia
Misma marca y mismos contenidos. Cambia la composición.

**Estructura**
- La app vive en un marco redondeado sobre un lienzo gris. La barra superior queda fija y conserva las esquinas del marco.
- Barra superior: logo, pestañas en una píldora blanca con la activa en negro, grupo de iconos (buscar en Mi diario, notificaciones) y píldora de cuenta con avatar, nombre y correo.
- Carril de iconos a la izquierda (desde 1100 px de ancho):
  - Arriba: sol y luna para el tema.
  - En medio: Análisis, Mi evolución, Mi diario, Catálogo, Comunidad y Configuración.
  - Abajo: Ayuda y Cerrar sesión.
- Por debajo de 1100 px, esas secciones están en el menú de la cuenta y el botón de tema pasa junto a la lupa. En el móvil sigue la barra inferior.
- Cabecera de Inicio: "Buenos días / Buenas tardes / Buenas noches, {nombre}", con la fecha a la derecha.
- Tarjetas planas: sin borde ni sombra, con esquinas de 24 px y paneles grises dentro. Los botones son píldoras.

**Panel de Inicio** (todas las cifras salen de tus registros)
- **Prácticas de hoy:** cifra grande, % completado, botones Registrar y Mi diario, y los 8 hábitos con su estado. La píldora con la fecha abre el calendario.
- **Mosaicos 2×2:** Racha (con degradado de marca), Nivel y XP, Índice de mentalidad y Días activos. Cada mosaico lleva a su sección.
- **Actividad diaria:** barras apiladas de 14 días. "Mente" va arriba con rayado de marca y "Cuerpo y diario" abajo en tinta.
- **Tu reto de 300 días:** barra rayada con tu avance.
- **Tus espacios:** tarjetas con foto que se desplazan con flechas.
- **Actividad reciente:** tabla con buscador, filtro (Todo / XP / Logros / Retos) y estado. En el móvil se convierte en lista.
- **Índice de mentalidad y Equilibrio**, y debajo **Tu recorrido de 300 días** a todo el ancho, con su resumen al lado.
- "Ver toda tu actividad" abre la tabla completa, con "Volver al panel" en la cabecera.

**Arreglos**
- Las fechas de la actividad y de los avisos salían en hora UTC (5 horas más en Colombia). Ahora salen en tu hora local.
- El carrusel Destacado se salía del ancho y creaba scroll horizontal. Ahora queda dentro del marco.
- "1 días de racha" ahora dice "1 día de racha".
- El usuario de prueba trae XP, nivel, racha y actividad reciente de ejemplo, calculados con sus días de ejemplo y las mismas reglas de la app. Si ya tenía XP propio, no se toca.

## Marca
- Logo The Value (versión clara y oscura) en `dev/Assets/thevalue-logo-light.png` y `-dark.png`.
- Icono de la pestaña del navegador (favicon) con el símbolo del logo.
- Paleta tomada del logo: naranja `#F07A27` → rosa `#C8566F` → morado `#6D4399`.
- "betterYou" pasa a "The Value" en los textos visibles y en las indicaciones de la IA.
- Los datos guardados no cambian: mismas rutas y mismas claves.

## Diseño
- Nuevos tokens en `style.css`: lienzo gris claro, superficies blancas, bordes finos, sombras suaves y modo oscuro.
- Barra superior translúcida con un indicador que se desliza bajo la pestaña activa.
- Cabeceras de sección y tarjetas destacadas en tinta oscura, con el símbolo del logo de marca de agua (sin halos de color). La foto base64 de 16 KB se eliminó del CSS.
- Botones, chips, formularios, interruptores, pestañas y tarjetas unificados.
- Toda la capa nueva está al final de `style.css`, con el prefijo `.tv-`.

## Panel en Inicio
- Tarjetas con datos reales: Tu reto, Racha, Nivel/XP y Hoy (con chips de cada hábito que llevan a su sección).
- Gráficos: actividad diaria (14 días), índice de mentalidad, recorrido de 300 días (mapa de calor) y radar de dimensiones.
- Si no hay datos, cada tarjeta lo dice y ofrece el acceso para empezar. No se inventa ninguna cifra.

## Gráficos
- `ringSVG`, `radarSVG`, `barsSVG`, `sparklineSVG`, `lineChartSVG` y `heatmapSVG` reescritos con los mismos parámetros que antes.
- Degradado de marca, curvas suaves que no exageran los datos y tooltips (`data-tip`).
- Animación de dibujo solo al entrar en una vista.
- `barsSVG` ahora genera HTML (flex), así se ve nítido a cualquier ancho.

## Animación
- Entrada escalonada de las tarjetas al cambiar de vista. Nunca se repite en los refrescos automáticos de datos.
- Las cifras cuentan hasta su valor y los botones responden al pulsar.
- El cambio entre modo claro y oscuro es suave.
- Se respetan las preferencias del sistema: reducir movimiento, reducir transparencia y más contraste.

## Botones arreglados
- **Móvil:** la barra de pestañas medía 20 px y no se podía navegar. Ahora hay una barra inferior (Inicio, ICP, Tareas, Retos, Cuerpo). El menú ⋯ incluye Análisis, Mi evolución, Mi diario, Catálogo y Comunidad.
- **Pestañas superiores:** tras un acceso directo (tarjetas de curso, retos, etc.), pulsar ICP mostraba otra sección. La URL ahora se sincroniza con la vista.
- **Subir/Bajar** en Afirmaciones, Gratitud y Creencias no hacía nada con los elementos fijos: comparaba un número con un texto.
- **"Ver toda tu actividad"** llevaba a una subsección de Comunidad que ya no existe. Ahora abre Inicio → Actividad.
- **Menú You:** ahora se cierra al tocar fuera o con Escape.
- **Menú lateral activo** (Configuración, Análisis…): el texto quedaba ilegible porque era blanco sobre lila.
- **Carrusel Destacado:** las flechas tapaban el texto de la tarjeta vecina. Ahora están junto a los puntos, que también se pueden pulsar.
- **Fecha:** nuevo botón "Hoy" y barra de avance de los 300 días.

## Fuera de Claude (modo independiente)
- Ya no aparece el aviso rojo "No se pudo conectar con tus datos guardados".
- Sin `window.claude`, o sin acceso a su base de datos, la app guarda todo en este navegador (`localStorage`, clave `thevalue_local_db_v1`).
- "Descargar mis datos" también funciona sin Claude.
- Las funciones de IA (Mi espejo, Informes, Ayuda) solo están disponibles dentro de Claude.

## Inicio de sesión
- Pantalla de entrada con correo y contraseña, mostrar/ocultar contraseña y aviso de error.
- La sesión se recuerda al recargar. "Cerrar sesión" está en el menú ⋯/You.
- Usuario de prueba: `prueba@thevalue.test` / `prueba123`. La primera vez trae unos días de datos de ejemplo.
- Es un login de demostración: vive en el navegador y no protege nada de verdad. Para producción hay que conectar un backend real (Firebase Auth, Supabase o tu API): basta con reemplazar `tvLocalLogin()` y `tvCreateLocalDb()` en `app.js`. Los usuarios están en `TV_LOCAL_USERS`.
- Dentro de un artifact de Claude no se pide login: la identidad la da Claude.
- Las cuentas creadas en el registro de la web principal (`../index.html#membresia`) también entran aquí con su correo y contraseña (registro de demostración en el mismo navegador, clave `thevalue_accounts_v1`).
- El login enlaza a la web para crear cuenta ("¿Aún no tienes cuenta? Créala aquí"). La ruta está en `TV_SITE_URL`.

## Modo claro / oscuro
- Botón de sol/luna en la barra superior y en la pantalla de entrada.
- La elección se guarda en el dispositivo (clave `thevalue_theme`) y en Configuración → Preferencias. Se aplica antes de pintar, así que no hay destello.
- "Automático" en Preferencias vuelve a seguir el modo del sistema.

## ICP → Creencias: pestaña Actividades
- Nueva pestaña "Actividades" justo después de Descripción (también aparece como tarjeta en Inicio).
- Lista las 4 meditaciones: 1. La frase escondida (12 min), 2. La creencia en el banquillo (15 min), 3. La parte que te frena (14 min), 4. Un día con la creencia nueva (15 min).
- Al seleccionar una se carga su vídeo arriba, con el botón "Ya la practiqué" y sus notas.
- Los vídeos se configuran en `CREENCIAS_MEDITACION_VIDEO` (app.js): ruta a un .mp4 en `dev/Assets/` o enlace de YouTube/Vimeo. Mientras esté en `null` se muestra "Vídeo en preparación".

## Capacidades → Inicio
- Las tarjetas siguen el orden del menú: Descripción, Hoy, Mi historia, Mis capacidades, Fortalezas y aprendizaje.

## Tareas diarias → Capacidades: pestaña Actividades
- Nueva pestaña "Actividades" después de Descripción (y tarjeta en Inicio), con el vídeo y las mismas 4 meditaciones que ICP → Creencias.
- Los vídeos salen de `CREENCIAS_MEDITACION_VIDEO`, y las sesiones y notas se comparten con ICP → Creencias.

## Capacidades: cabecera y menú
- El saludo dice "Hola, <nombre>" y debajo "Estás en Capacidades y fortalezas · <sección>" (con "Análisis ›" en las dos de análisis).
- "Mis capacidades" y "Fortalezas y aprendizaje" pasan a un desplegable "Análisis".
- Las pestañas tienen todas el mismo ancho y un separador fino entre cada una.

## Tareas diarias → Emociones: modelo de gestión emocional
- El contenido de Emociones se sustituye por el módulo «the-value-emociones», con el mismo diseño que Capacidades.
- Pestañas: Inicio, Descripción, Actividades, Hoy, Mi historia y el desplegable Análisis (Mis emociones, Resultados).
- La cabecera dice "Hola, <nombre>" y "Estás en Gestión emocional · <sección>".
- Hoy: 1 o 2 emociones al día (de 30), con intensidad, qué hiciste (14 estrategias, 4 de riesgo), cómo quedaste y si actuaste como querías, y la pregunta del día.
- Mi historia: recuerdos y repaso rápido de las 30 emociones. Mis emociones: nota de gestión de 1 a 10. Resultados: índice de gestión, lo que conviene aprender, estrategias, medida justa y vocabulario emocional.
- Se mantiene el aviso de apoyo (024 / 112) cuando hay muchas emociones difíciles intensas en 14 días.
- Datos privados en `config/emociones`. Los registros antiguos de emociones se conservan y siguen contando para los retos. Actividades reutiliza las 4 meditaciones y vídeos de Creencias.

## Tareas diarias → Propósito: modelo de propósito
- El contenido de Propósito se sustituye por el módulo «the-value-proposito», con el mismo diseño que Capacidades y Emociones.
- Pestañas: Inicio, Descripción, Actividades, Registro, Hoy y el desplegable Análisis (Mis áreas, Resultados). Cabecera "Hola, <nombre>" y "Estás en Propósito · <sección>".
- Registro: cada experiencia se define en orden obligatorio Experiencia → Crecimiento (con capacidades necesarias) → Contribución. Al completarla se abre Resultados.
- Hoy: 1 o 2 de las 12 áreas de vida, por qué lo hiciste (5 fines y 4 medios), cuánto te acercó y cómo te sentiste, más una intención para mañana que se revisa al día siguiente.
- Resultados: propósito en tres columnas (editar cada celda, estado sueño/en camino/logrado, acciones, capacidades, historial de cambios y eliminar), índice de vida con propósito, frase de propósito editable, tu registro, tres pilares, áreas a reconectar, fines y medios, intenciones cumplidas y áreas olvidadas.
- Se mantiene el aviso de apoyo (024 / 112) si se marca «Vacío» 5 o más veces en 14 días.
- Datos privados en `config/propositoMod`. El propósito anterior se conserva y sigue contando para los retos. Actividades reutiliza las 4 meditaciones de Creencias.
