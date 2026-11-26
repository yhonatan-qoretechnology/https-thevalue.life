> **Nota del proyecto (MVC):** este registro viene del paquete del 25 de noviembre. En esta estructura las rutas cambian:
> `app/app.js` → `backend/resources/panel/js/` (se construye en `assets/panel/js/app.js`), `app/style.css` → `backend/resources/panel/css/`,
> `app/data/alimentos-*.json` → `assets/panel/data/`, `index.html` → `backend/views/web/` + `assets/web/`, y `api/lib/auth.php` → `AuthController` + `Support\Country`.
> No hay `api/config.php`: la configuración va en `.env`.

# Cambios del 25 de noviembre

Van sobre el paquete del 24 de noviembre. Sube estos archivos encima de los que ya tienes.
Cada paquete incluye todo lo anterior de este día: basta con subir el último.
No reemplaces `api/config.php` (no viene en este paquete).

## Parte 1: país y alimentos de tu país

**En la web (registro).** El paso 2 pregunta «¿Dónde vives?»: Colombia o España.
El prefijo del teléfono cambia solo al elegir país, salvo que la persona lo haya cambiado a mano.
El país se envía como `country` (`CO` o `ES`) a `auth/register` y queda guardado en el navegador (`thevalue_country`).

**En la app.**
- Perfil: el campo «País» ahora es una lista (Colombia o España).
- Bienvenida, pantalla «Sobre ti»: nueva pregunta «¿Dónde vives?».
- Nutrición busca en los alimentos del país elegido:
  - `app/data/alimentos-co.json`: 21.364 alimentos (655 de la tabla colombiana).
  - `app/data/alimentos-es.json`: 32.414 alimentos (2.702 de la tabla española).
  - Salen de `World_Food_Database_Colombia_v2.xlsx` y `World_Food_Database_España_v2.xlsx`.
    Valores por 100 g. Se quitaron la alimentación infantil y las filas con fiabilidad D.
  - Se cargan la primera vez que alguien busca un alimento.
  - Primero salen los básicos de la app, después los del país y luego los de otros países.
  - Si un día cambias estos archivos, sube `TV_FOOD_DB_VER` en `app.js` para que los navegadores pidan los nuevos.
- «Mi dieta» también busca en esos alimentos.

**En el servidor (`api/lib/auth.php`).**
- `auth/register` guarda `country` en el perfil del usuario.
- `auth/profile` acepta `country`.
- El usuario que devuelve la API trae `country`.
- No hay que tocar la base de datos: el país va en el JSON de perfil que ya existe.

## Parte 2: registrar una comida completa

«Añadir» en Nutrición abre «¿Qué comiste?»:
- Eliges el momento: desayuno, comida, merienda o cena.
- Buscas y tocas cada cosa que comiste. Se suman en «Tu desayuno» (o la comida que sea).
- Ajustas la cantidad: en gramos o en unidades (taza, arepa, rebanada…).
- Ves el total de calorías, proteína, hidratos y grasa, y lo guardas todo de una vez.
- Atajos: lo que comes a menudo, «Repetir … de ayer», recetas y «Añadir a mano».

En «Comidas» del día salen siempre los cuatro momentos, cada uno con su botón «Añadir».
Cada alimento guardado muestra su cantidad (por ejemplo, «1,5 × arepa mediana (120 g)»).

## Parte 3: más rutinas y «Crea tu rutina»

**Ejercicios.** Pasan de 36 a 116, repartidos por zona: piernas, glúteos, femoral, pecho, espalda,
hombros, brazos, abdomen, cardio (también en máquinas: cinta, elíptica, bicicleta, escaladora y remo) y movilidad.
Cada uno trae su consejo, el material que necesita y sus dos fotos (de free-exercise-db, igual que antes).

**Rutinas.** Pasan de 10 a 24. Nuevas: primera semana, abdomen en 15 minutos, cardio suave sin saltos,
glúteos con banda, pierna en máquinas, espalda y postura, brazos, pecho y tríceps, hombros, mancuernas en casa,
calistenia avanzada, pesa rusa, cardio en máquinas y estiramientos para después de entrenar.
El catálogo se filtra también por zona del cuerpo y por lugar (casa o gimnasio).
Cada ficha muestra la quema de grasa estimada y el material, y tiene «Ya la hice» y «Personalizar».

**«Crea tu rutina» (pestaña «Mis rutinas»).**
1. Eliges la parte del cuerpo y tocas los ejercicios (o los buscas; hay un filtro «Sin material»).
2. Ajustas series, repeticiones (o segundos o minutos), peso en kg y descanso. Puedes reordenarlos.
3. Eliges la intensidad: suave, moderada o intensa.
4. Ves al momento la duración, las calorías, la quema de grasa y el volumen (kg levantados),
   y cuánto suma a la semana según las veces que la hagas.
5. La guardas, la empiezas con el reproductor de siempre o la registras con «Ya la hice».

Cómo se calcula:
- Tiempo: series × repeticiones (unos 3 segundos cada una) o los segundos indicados, más descansos
  y 20 segundos para cambiar de ejercicio.
- Calorías: MET × 3,5 × peso (kg) ÷ 200 × minutos (fórmula del ACSM). MET según el tipo de ejercicio
  y la intensidad, del Compendio de Actividades Físicas.
- Grasa: calorías ÷ 7,7 (1 kg de grasa corporal ≈ 7.700 kcal). Es un equivalente en energía y así se explica en la app.

Las rutinas propias se guardan por usuario en `config/workoutCustom` (`{items:[...]}`), igual que las dietas.
El servidor ya lo admite: no hay que cambiar nada en la API ni en la base de datos.
Los entrenamientos guardados ahora incluyen también repeticiones (o segundos) y peso de cada ejercicio.

## Parte 4: Físico con más datos

La pestaña «Dashboard» de Físico pasa a llamarse «Resumen» y muestra:
- **Datos clave:** peso (con el cambio desde hace un mes), IMC, % de grasa y sesiones de esta semana.
- **Composición corporal:**
  - % de grasa: el que anotes o, si no, estimado con el método de la Marina de EE. UU.
    (cuello, cintura y altura; en mujeres también la cadera).
  - Masa grasa y masa magra en kg, con una barra de rangos (esencial, atlético, en forma, promedio, alto).
  - IMC con su barra de rangos de la OMS.
  - Cintura, cintura/altura y cintura/cadera, cada una con su referencia y si está en rango saludable.
  - Peso saludable para tu altura, metabolismo basal y gasto diario (Mifflin-St Jeor y tu nivel de actividad).
- **Evolución:** gráfica de peso, cintura o grasa, el cambio en los últimos 30 días y la tabla
  «Cambios desde tu primera medida».
- **Entrenamiento:** últimas 8 semanas (sesiones, minutos, calorías o volumen en kg), datos del mes,
  minutos por sesión y tu mejor racha.
- **Equilibrio muscular:** series por grupo en 30 días y aviso de los grupos que no has trabajado.
- **Récords personales:** el mayor peso por ejercicio (sale del peso que pones en «Mis rutinas»)
  y los ejercicios que más haces.

En Medidas hay un campo nuevo, **Cuello**, y una guía «Cómo medir para que sea fiable».
Si faltan sexo, edad o altura, el resumen ofrece completarlos (se guardan en los mismos
datos de «Mis objetivos» de Nutrición, `config/nutritionProfile`).

## Parte 5: lecciones sin autores y mejor diagramadas

**Sin referencias a otros autores.** Vale para los 10 cursos del ICP (creencias, perdón, mapa de vida,
valores, capacidades, emociones, propósito, gratitud, abundancia y visualización) y para los programas v2
(Principios y el resto de `TV_PROGRAMAS`).
- Se quitaron nombres de autores, citas con año y títulos de libros. Afecta a lecciones, temas, ejercicios,
  reflexiones, evaluaciones, evaluación final, meditaciones y fichas (valores, fortalezas, técnicas).
  La idea se mantiene: «Según Bandura…» pasa a «La investigación muestra…».
- Se quitaron los bloques que solo listaban autores:
  - «Teorías y autores» (y «Fundamento» en creencias) en el panel de cada tema.
  - «En qué se basa» en las dimensiones.
  - «Raíz teórica» en los valores.
  - «Marcos teóricos» en las capacidades.
- El «Fundamento» de un ejercicio solo sale si tiene texto.
- Las lecciones antiguas ya no muestran «Inspiración: …».
- Se mantienen la Biblioteca de cada curso (es la bibliografía) y los avisos de «no asociado a…».
- Cambian los datos `*_CATALOG` y `TV_PROGRAMAS` de `app.js`. No hay que tocar el servidor ni la base de datos.

**Diagramación de la lección** (los 10 cursos).
- Cabecera ordenada: título grande, objetivo destacado, fichas (Aprenderás, Por qué importa, Transformación…)
  y las tres partes para completar la lección, con su estado.
- Índice «En esta lección» a la derecha en pantallas anchas:
  - Se queda fijo al bajar y marca la sección que estás leyendo.
  - Lleva a cada sección y cuenta los temas leídos y las partes hechas.
  - En móvil y tablet es una fila de accesos que se desliza.
- Cada sección tiene su icono.
- Los temas son fichas que se pulsan enteras, con su número (o un check si ya están leídos) y una barra de progreso.
- El ejercicio muestra los pasos numerados.
- La evaluación marca la opción elegida, la correcta y la incorrecta.
- El cierre presenta las ideas clave en fichas.
- El panel de cada tema es más ancho (540 px) y destaca la «Idea fundamental».
- En móvil, el pie «Anterior · Marcar como completado · Siguiente» ya no se sale de la pantalla.
- Código:
  - En `app.js`, el bloque «Lecciones de los cursos (ICP): diagramación», antes de `renderICP`.
  - En `style.css`, los estilos del final (clases `tv-les-*`).
  - Solo añade clases y el índice. No cambia los datos ni la lógica de los cursos.

## Archivos de este paquete

- `index.html` (web)
- `app/index.html` (versión `20261125d`, para que los navegadores carguen lo nuevo)
- `app/app.js`
- `app/style.css`
- `app/data/` (carpeta nueva: `alimentos-co.json`, `alimentos-es.json` y `.htaccess`)
- `api/lib/auth.php`
