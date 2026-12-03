> **Nota del proyecto (MVC):** este registro viene del paquete del 26 de noviembre. En esta estructura las rutas cambian:
> `app/app.js` → `backend/resources/panel/js/` (se construye en `assets/panel/js/app.js` con `php backend/bin/build-app.php`), `app/style.css` → `backend/resources/panel/css/`,
> `app/data/alimentos-*.json` → `assets/panel/data/`, `index.html` → `backend/views/web/` + `assets/web/`, y `api/lib/auth.php` → `AuthController` + `Support\Country`.
> No hay `api/config.php`: la configuración va en `.env` (la clave de la IA es `AI_API_KEY` y el límite por persona `AI_PER_HOUR`).
> Cada parte tiene su propio módulo: `231-26nov-p1-…` (Parte 1), `391-26nov-p2-…` a `394-26nov-p5-…` (Partes 2-5) y los CSS `170` a `210`.

# Cambios del 26 de noviembre

Van sobre el paquete del 24 de noviembre e incluyen también todo lo del 25 (ver `CAMBIOS-25-NOV.md`).
Sube estos archivos encima de los que ya tienes. Cada paquete de hoy incluye todo lo anterior: basta con subir el último.
No reemplaces el `.env` (no viene en este paquete).

## Parte 1: ajustes de Tareas diarias

**Valores › Registro: el 9 y el 10 siempre se pueden elegir.**
- Importancia: antes, con 7 valores en 9 o 10, no dejaba poner otro. Ahora se puede.
  Solo sale un aviso: «Tienes 8 valores con 9 o 10. Te recomendamos dejar 7 como máximo…».
  El contador pasa a decir «Con 9 o 10: 8 · te recomendamos 7 como máximo».
- Cómo lo vives (coherencia, consistencia y bajo presión): antes, sin ejemplo escrito, no dejaba marcar 7, 8, 9 ni 10.
  Ahora el número se marca y se pide el ejemplo («Marcado. Para que cuente un 9, escribe arriba un ejemplo real…»).
  El valor no cuenta como evaluado hasta que hay ejemplo, como antes.
- Lo mismo en el curso de Valores del ICP (Mi mapa › Importancia): el 9 y el 10 se pueden dar siempre, con aviso.

**Valores › Registro: historial de cambios.**
- Cada cambio de importancia, coherencia, consistencia o bajo presión se guarda con su fecha y hora.
  Si el mismo dato cambia otra vez en menos de 10 minutos, se corrige la última línea en vez de crear otra.
- Registro: tarjeta «Tu historial» arriba, con los tres últimos cambios y «Ver historial».
- Seguimiento: «Historial de tus registros» completo, agrupado por día, con filtro por valor.
  Al elegir un valor sale su gráfica: importancia frente a cómo lo vives (media de C, F y P) a lo largo del tiempo.
- Se guarda en `config/valoresEval`, campo nuevo `hist` (`[{d, t, v, k, de, a}]`, hasta 2.000 cambios).
  No hay que tocar el servidor ni la base de datos.

**Perdón › Tareas diarias: hasta 5 perdones a la vez.**
- Antes se veía un solo perdón y no había forma de añadir otro desde aquí.
- Ahora salen hasta 5 tarjetas a la vez, cada una con su «¿Cuánto te pesa hoy?», sus vueltas y su «Guardar».
- Arriba se eligen con cuáles trabajar (fichas con check) y se ve cuántos llevas anotados hoy.
- «Registrar otro perdón» lleva al formulario. El nuevo entra solo en la lista si hay hueco.
- Se guarda en `config/perdon`, campo nuevo `trabajo` (ids de los perdones elegidos). Los registros diarios siguen en `log` de cada perdón.

**Capacidades y Emociones › Test: cuándo lo hiciste.**
- Arriba del test: fecha y hora del último, hace cuántos días, cuántos tests llevas y una línea con los últimos 8.
- «Desde el test anterior»: qué capacidades (o emociones) mejoran y cuáles bajan.
- A partir de 30 días sale un aviso para repetirlo.
- Usa los tests que ya se guardaban (`hist.tests`). No cambia el formato.

**Definiciones sin autores.**
- Fichas de valores, perdón, creencias, técnicas de visualización y gratitud: textos sin nombres de autores
  («Aristóteles la consideraba…» pasa a «Se la considera…»).
- Se quitaron los bloques «Referencias» y «De dónde sale» de Valores, Perdón y Creencias.
- También en el Camino («16 principios de conciencia»), en la descripción del curso de Creencias y en el catálogo del curso de Valores.
- Se mantienen la bibliografía de cada curso, los libros sugeridos del Catálogo y los avisos de «no asociado a…».

Código: bloque «26 nov · Parte 1» en `app.js` (antes de `renderICP`) y estilos al final de `style.css` (clases `tvh-*`, `tvpd-*`, `tvfz-*`).

## Parte 2: motor de inteligencia — «Mi análisis» y «Mi evolución»

Dos espacios separados:
- **Mi análisis** (pestaña Análisis): qué ve la IA en ti, dónde te contradices y qué trabajar.
- **Mi evolución**: cómo cambias en el tiempo, con gráficas, antes y ahora e hitos.

**Mi análisis** tiene cinco secciones:
1. **Tu espejo.** Portada con «La verdad frente al espejo» y el botón «Hacer mi análisis inicial».
   - La IA hace **la fotografía de quién eres hoy**: titular, resumen y seis fichas
     (cómo piensas, qué sientes, qué te preocupa, qué has conseguido, qué evitas, qué necesitas trabajar).
   - **Lo que ya veo en tus datos**: señales automáticas sin IA, calculadas con reglas sobre los registros.
     Por ejemplo: valores que declaras pero no vives, la emoción que más registras, una trampa de pensamiento
     que se repite, un perdón que no baja, poco sueño o preocupación frecuente en el diario.
   - **Lo que leo de ti**: los módulos con registros y cuántos hay. Se puede dejar fuera cualquier módulo.
   - Preguntas rápidas («¿Dónde me contradigo?», «¿Cuáles son mis principales miedos?»…).
2. **Pregúntale.** Conversación con la IA sobre ti.
   - Si pides un análisis, responde por secciones: conclusión, lo que muestran tus registros, patrones,
     contradicciones, interpretación, qué trabajar, recomendaciones, preguntas y ejercicios en The Value.
   - Si cuentas cómo te sientes, escucha, lo relaciona con tus registros y te pregunta.
   - Cada respuesta se puede guardar en Mi evolución o corregir («Esto no es así»).
3. **Mi perfil.** Cada rasgo dice si lo dices tú, si es un patrón, si es una hipótesis o si falta información,
   con su grado de confianza. Incluye fortalezas, qué trabajar, miedos y creencias (como hipótesis, nunca diagnósticos)
   y «Lo que aún no sé de ti». Todo se puede corregir.
4. **Contradicciones.** «Lo que dices» frente a «lo que muestran tus registros», con una pregunta directa.
   Se responde con «Tienes razón», «Cambié de opinión», «Hay una circunstancia» o «No es así».
5. **Mi plan.** Tres prioridades (qué, por qué, resultado, qué hacer en The Value con su botón, hábito y cómo medirlo)
   y una acción para cada día de la semana, con casillas.

**Pruebas.** Cada registro tiene un código. La IA lo cita y la app lo muestra como una ficha con fecha.
Al tocarla se abre el registro original. El análisis guarda una copia de los registros citados.

**Reglas que sigue la IA:** solo usa tus registros, cita las pruebas, no saca conclusiones de un único registro,
distingue hechos de hipótesis, no diagnostica, no busca contradicciones artificiales y respeta tus correcciones.
Si algo sugiere riesgo, orienta hacia ayuda humana: Colombia 106 · España 024 · emergencias 123 o 112.
Antes del primer análisis pide permiso para leer los registros.

**Qué lee.** Mi diario, emociones, pensamientos y creencias, valores (importancia, cómo los vives, ejemplos e historial),
perdón, gratitud, abundancia, visualización, propósito, capacidades, hábitos (sueño, alimentación y entrenamientos por semana),
medidas, lo que escribes en los cursos y en el Camino, y los mensajes al coach. Nunca envía correo, teléfono ni fotos.

**Tres niveles:** señales automáticas al momento (sin IA), la fotografía cuando la pides (cada mes es buen momento)
y las preguntas cuando quieras.

**Mi evolución** (portada nueva):
- Elige el periodo: último mes, 3 meses o desde el principio.
- **Antes y ahora**: fichas que comparan dos momentos (días activos, intensidad de las emociones difíciles,
  cuánto te crees tus pensamientos trampa, distancia entre lo que valoras y lo que vives, lo que pesan tus perdones,
  gratitud, sueño, entrenamientos, notas en el diario y peso). Dicen si mejora o hay que vigilarlo.
- **Tus gráficas** animadas: constancia, emociones, pensamientos, valores, peso, entrenamientos y sueño.
- **La verdad frente al espejo**: lo que escribías hace meses junto a lo que escribes ahora, con «Pregúntale qué ha cambiado».
- **Tus análisis en el tiempo**: todas las fotografías y las respuestas guardadas. Se comparan dos fechas lado a lado.
- **Línea de tu evolución**: hitos (fotografías, tests, evaluaciones de valores, perdones, creencias, insignias, notas del diario).
- **Más detalle**: las secciones de siempre y, movidas desde Análisis, Panel de datos, Variables, Dimensiones y Comparar periodos.

La tarjeta «IA de Value» de Inicio ahora lleva a Mi análisis.

**Para activar la IA** hay que poner la clave de Anthropic en el archivo `.env` → `AI_API_KEY` (el límite por persona es `AI_PER_HOUR`).
- `AI_MODEL` (por defecto `claude-haiku-5-5`) y `AI_PER_HOUR` (consultas por persona y hora, 40) siguen igual en el `.env`.
- Una fotografía usa una consulta; cada pregunta, otra.
- Sin clave, Mi análisis muestra las señales automáticas y un aviso para el administrador.

**Datos.** Todo se guarda en `config/motor` de cada persona: permiso, fotografías (hasta 12), conversación (40 mensajes),
respuestas guardadas, correcciones, respuestas a contradicciones, plan y módulos excluidos. No hay que tocar la base de datos.

Código: bloque «26 nov · Parte 2» en `app.js` (antes de la protección por planes) y estilos al final de `style.css` (clases `tvmx-*`).

## Parte 3: Nivel de conciencia en Tareas diarias

Antes la tarjeta «Nivel de conciencia» llevaba al curso del ICP. Ahora tiene su propia práctica diaria,
hecha con las 12 dimensiones de las lecciones de conciencia del ICP.

- **Inicio.** El anillo de las 12 dimensiones (la que trabajas, las que ya hiciste), días practicados,
  racha, conciencia media de las últimas dos semanas y compromisos. Se elige con qué dimensión trabajar.
- **Tareas diarias.** Una dimensión cada vez. Cada día: la idea del día (de los conceptos de la lección),
  una práctica, una pregunta para escribir (de las tareas de la lección) y «¿Cuánta conciencia viviste hoy?» (de Nada a Totalmente).
  La idea y la pregunta van rotando con cada registro.
- **Compromiso** por dimensión, escrito por ti, que se puede cambiar.
- **Registro.** Todo lo que has escrito, día a día.
- **Evaluación.** Te puntúas en las 12 dimensiones. Se guarda cada evaluación y se compara con la anterior
  («Creces en…», «Bajas en…»).
- **Resultados.** Conciencia vivida por dimensión, últimos 30 días, tu autoevaluación y tus compromisos.
- **Descripción.** Qué es cada dimensión y cómo funciona la práctica.
- La tarjeta sustituye a «Principios» en el grupo Mentalidad. El curso del ICP sigue igual.
- Lo que escribes aquí lo lee Mi análisis, y Mi evolución tiene una ficha nueva: «Conciencia que vives cada día».
- Se guarda en `config/concienciaDiario` (registros, dimensión actual, compromisos y evaluaciones).

**Ajuste propio de este proyecto:** las citas de lo que escribiste (`.cd-done/.cd-comp/.cd-log blockquote`) llevan un borde fino completo y esquinas redondeadas, en vez de la barra de color a la izquierda del paquete. Si un paquete nuevo trae otra vez la barra, hay que repetir este ajuste (módulo `190-26nov-p3-nivel-de-conciencia-diario.css`).

Código: bloque «26 nov · Parte 3» en `app.js` y estilos al final de `style.css` (clases `cd-*`).

## Parte 4: tu Mapa de vida se llena con lo que escribes

La app lee lo que escribes y detecta los momentos que pueden ir en tu Mapa de vida.

**Qué lee.** Mi diario (párrafo a párrafo, también lo que llega por «Enviar a mi diario») y lo que escribes en los demás módulos:
momentos de Emociones, Pensamientos y Capacidades, Perdón, Creencias, Propósito, Gratitud, Valores, Nivel de conciencia y los cursos.

**Qué detecta.** Bodas y compromisos, nacimientos, embarazos y adopciones, pérdidas de seres queridos (también mascotas),
separaciones (también la de tus padres), graduaciones y estudios, mudanzas («me mudé a Madrid»), irte de casa,
trabajos nuevos, ascensos, despidos y jubilación, tu negocio, accidentes y momentos de salud, conocer a tu pareja,
golpes económicos y salir de deudas, logros, comprar casa, cambios de vida, momentos de fe y viajes que te marcaron.
También recuerdos con frases como «el día que cambió mi vida» o «cuando tenía 8 años…».
- Pone el **año** si lo escribiste, si dices «hace 3 años» o «a los 15 años» (con tu fecha de nacimiento del perfil)
  y, si lo cuentas en presente («hoy nació mi sobrina»), el día en que lo escribiste. También el mes y el tema (Familia, Pareja, Trabajo…).
- No se confunde con «no me casé», «cuando me case…», «mi boda será en junio», «me despidieron con una cena»,
  «me separé del grupo» o «viajé a Cartagena por trabajo».

**Cómo lo añade.**
- Lo que escribas desde ahora, si está claro, **se añade solo** a tu mapa y sale un aviso:
  «Añadido a tu Mapa de vida: Nació mi sobrina · Completar · Deshacer».
- Lo dudoso, lo que ya se parece a algo de tu mapa y todo lo que habías escrito antes **se propone** en
  Mapa de vida › Biblioteca › Recuerdos › «Detectados en lo que escribes», con la frase resaltada.
  Cada propuesta: «Añadir», «Añadir y completar» o «No va en mi mapa». También «Añadir todos».
- En Inicio del Mapa de vida sale «Encontré 5 momentos de tu vida en lo que has escrito» con el botón «Revisar».
- Los momentos detectados llevan la etiqueta «Detectado» y dicen de dónde salen. Al completarlos y guardarlos pasan a ser tuyos.
- «Añadir solos» se puede apagar: entonces todo se propone y nada se añade sin preguntar.
- Lo que quitas, deshaces o descartas no vuelve a aparecer. Lo que ya está en tu mapa no se repite.
- Los puntos de experiencia llegan al completar y guardar el momento, no al añadirse solo.

**Datos.** Los momentos van a `mapaVidaItems` como siempre (con `fuente: "auto"` mientras no los completes).
Lo demás se guarda en `config/mapaVidaAuto`: lo ya leído, las propuestas, lo añadido, lo descartado y si «Añadir solos» está apagado.
No usa IA ni envía nada fuera: la detección se hace en el navegador. No hay que tocar el servidor ni la base de datos.

Código: bloque «26 nov · Parte 4» en `app.js` y estilos al final de `style.css` (clases `mva-*`).
También mejora cómo Mi análisis nota los cambios dentro de una misma entrada del diario.

## Parte 5: pulido visual de toda la app

Misma marca, mismos colores y mismas formas. Se revisaron 46 pantallas en ordenador, tableta, móvil y modo oscuro,
con una auditoría automática de contraste, tamaños de letra, desbordes y zonas de toque.

**Arreglado**
- Inicio (ordenador y tableta): la tarjeta «Mi análisis · ¿Qué ve la IA en ti?» salía en una columna estrechísima,
  con una palabra por línea. Ahora ocupa su franja completa, con el icono, el texto y los dos botones en una fila.

**Se lee mejor**
- Texto secundario gris un poco más oscuro en tema claro (pasa de 4,4:1 a 4,9:1 de contraste sobre el fondo).
- Chips y etiquetas verdes, naranjas y rosas (racha, «Completado», «Día sano», porcentajes, evidencia del ICP, estados de retos,
  insignias, perfil del análisis…): el texto usa un tono más oscuro del mismo color. En modo oscuro no cambia nada.
- Avisos de experiencia (+XP): el número se lee también cuando el color de la dimensión es claro.
- Misiones bloqueadas de la Ruta de maestría: siguen apagadas, pero se leen.
- Ninguna etiqueta por debajo de 11 px (día del reto, menú inferior del móvil, insignias, chips de catálogo y comunidad, fechas…).
  Los ejes de las gráficas se quedan como estaban.
- Titulares sin palabras sueltas en la última línea y párrafos con mejor corte.

**Móvil**
- La fecha ocupa una sola fila: la tarjeta del día y, a su lado, ‹ 📅 ›. Antes eran dos tarjetas apiladas
  en todas las pantallas; ahora el contenido empieza unos 65 px más arriba. Si estás viendo otro día y aparece «Hoy»,
  la fecha vuelve a su propia fila para que se lea entera.
- Filas de pestañas y chips con scroll lateral (Tareas diarias, módulos, Cuerpo, Mi análisis, Configuración, Meditaciones…):
  el borde se desvanece donde hay más opciones, y la pestaña activa queda siempre a la vista al entrar.
- Zonas de toque de al menos 40 px en enlaces pequeños, puntos del carrusel, chips y botones redondos, sin mover nada de sitio.

**Detalles**
- Las imágenes aparecen con un fundido corto al terminar de cargar, en vez de «saltar». Solo la primera vez:
  al volver a una pantalla no parpadean. Con «reducir movimiento» activado no hay fundido.

Código: bloque «26 nov · Parte 5» en `app.js` y estilos al final de `style.css` (`--teal-ink`, `--gold-ink`, `--rose-ink`,
`data-tvx-fade`, `tvx-img-*`). No hay que tocar el servidor ni la base de datos.

## Archivos de este paquete

- `index.html` (web)
- `app/index.html` (versión `20261126f`, para que los navegadores carguen lo nuevo)
- `app/app.js`
- `app/style.css`
- `app/data/` (`alimentos-co.json`, `alimentos-es.json` y `.htaccess`, del 25 de noviembre)
- `api/lib/auth.php` (del 25 de noviembre)
