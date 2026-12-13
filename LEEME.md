# The Value — web principal + panel

## Qué hay en esta carpeta

```
index.php           ← web principal: controlador frontal (las vistas están en backend/views/web/)
assets/web/         ← CSS y JS de la web principal, separados por función
app/                ← el panel: app/index.php y app/recuerdo.php (controladores); fuentes en backend/resources/panel/, se construye con backend/bin/build-app.php
api/index.php       ← única puerta de entrada de la API (api/?r=<ruta>)
backend/            ← servidor PHP en MVC (no se sirve al navegador)
  bootstrap.php     ← arranque: errores, autoload, .env y contenedor
  config/           ← app.php (lee el .env) · routes.php (rutas) · services.php (dependencias)
  src/Core/         ← Router, Request, Response, Kernel, Database, Env
  src/Http/Controllers/ ← C: leen la petición y devuelven JSON
  src/Models/       ← M: una clase por tabla; el único sitio con SQL
  src/Services/     ← lógica de negocio (planes, pagos, documentos, WhatsApp, IA…)
  src/Security/     ← contraseñas, límite de intentos, CSRF, cabeceras, versión de PHP
  src/Views/ y views/ ← V: qué datos salen hacia el navegador + la página del instalador
  database/schema.mysql.sql ← tablas para importar a mano (opcional)
  storage/logs/     ← registro de errores
.env                ← tus datos secretos: base de datos, Stripe, PayPal, IA, WhatsApp
.env.example        ← plantilla explicada del .env
.htaccess · .user.ini ← reglas de seguridad de Apache/LiteSpeed y de PHP
uploads/            ← imágenes que sube el administrador
install.php         ← instalador (se usa una vez y se borra)
GUIA-HOSTINGER.md   ← guía paso a paso para publicarlo en Hostinger
```

Súbelo tal cual a tu hosting. La web queda en `tudominio.com/` y el panel en `tudominio.com/app/`.

## Cambios del 11 y 12 de diciembre (partes 18 a 22) — integrados

- **Parte 18:** Creencias en positivo con un cuestionario único (afirmaciones del 0 al 100 %), una sola tarea diaria. **Parte 19 (web):** titular nuevo, sección Historia interactiva, ICP con su nombre completo, menú que funciona en móvil y tableta, y las meditaciones ya no se cortan. **Parte 20:** Visualización con menú propio (Registro, Tareas diarias, Evolución y Técnicas). **Parte 21:** cursos del ICP estilo Mindvalley (portadas, estrellas, insignias; los números pasan a porcentaje). **Parte 22:** el reto empieza el día del registro, la prueba gratis sale primero, precio aproximado en pesos para Colombia, más accesibilidad, pantalla de carga y compresión.
- **Panel:** módulos nuevos `3968`-`3971` (JS) y `237`-`241` (CSS). **Web:** `assets/web/css/11-menu-adaptable.css` y `assets/web/js/historia.js`.
- **Compresión:** el `app/.htaccess` del paquete se integró en el `.htaccess` de la raíz (aquí los archivos pesados se sirven desde `/assets`).
- **Precio en pesos:** el registro ya lo soporta; solo se muestra si el servidor expone `tasaCOP` (de momento no lo hace).
- Detalle del paquete: `app/CAMBIOS-12-DIC.md`.

## Cambios del 3 y 4 de diciembre (partes 8 a 17) — integrados

- **Parte 8:** Visualización usa los mismos vídeos de Abundancia. **Parte 9:** perfil y registro. **Parte 10:** Cuerpo conectado al perfil. **Parte 11:** la comunidad como red social. **Parte 12:** primero el test, luego las tareas. **Parte 13:** las 37 meditaciones del Libro Maestro. **Parte 14:** un vídeo por meditación. **Parte 15:** solo modo claro (sin botón de tema). **Parte 16:** tests con respuestas concretas en vez de puntuar del 1 al 10. **Parte 17:** duración real de las meditaciones.
- **Vídeos de las meditaciones (parte 14):** van en subcarpetas por módulo, `app/dev/Assets/meditaciones/<carpeta>/<archivo>.mp4` (y `.mp3`), con los nombres exactos de `app/dev/Assets/meditaciones/LEEME.txt`. No van en git. Si falta uno, esa meditación sale «Vídeo en preparación» y se puede leer el guion.
- Lo nuevo se guarda en `config/settings.profile` (`modTests`, `planChecks`). No hay que tocar la base de datos ni el `.env`.
- Cada parte tiene su módulo en `backend/resources/panel/` (JS `3960`-`3967`; CSS `230`-`236`). El modo claro se fija en `assets/panel/js/tema.js` y en los dos layouts.
- Detalle del paquete: `app/CAMBIOS-03-DIC.md`.

## Cambios del 26 y 27 de noviembre (partes 1 a 6) — integrados

- **Parte 1:** ajustes de Tareas diarias. **Parte 2:** motor de inteligencia personal con «Mi análisis» y «Mi evolución». **Parte 3:** nivel de conciencia diario. **Parte 4:** el Mapa de vida se llena solo con lo que escribes. **Parte 5:** pulido visual de toda la app. **Parte 6:** meditaciones guiadas en vídeo (Abundancia 1-4 y Perdón, un vídeo por etapa).
- **IA de «Mi análisis»:** usa la clave `AI_API_KEY` del `.env` (límite por persona: `AI_PER_HOUR`). Sin clave, la app muestra el análisis local y avisa al administrador.
- **Vídeos de las meditaciones:** se suben a `app/dev/Assets/meditaciones/` con los nombres de su `LEEME.txt` (no van en git). Si falta uno, esa parte sale «en preparación».
- Contenido: definiciones sin autores en catálogos y fichas; la regla de 9 de 10 valores pasa a ser un aviso.
- Cada parte tiene su módulo en `backend/resources/panel/` (JS `231`, `391`-`395`; CSS `170`-`220`). Ni la web ni la API cambian.
- Detalle de los paquetes: `app/CAMBIOS-26-NOV.md` y `app/CAMBIOS-27-NOV.md`.

## Cambios del 25 de noviembre (partes 1 a 5) — integrados

- **Parte 1 (+2):** país en el registro y en la app (Colombia o España); Nutrición busca en los alimentos de cada país (21.364 de Colombia y 32.414 de España, en `assets/panel/data/`); «¿Qué comiste?» registra una comida entera. Si cambias los archivos de alimentos, sube `TV_FOOD_DB_VER` en el módulo `370-nutricion-alimentos-segun-tu-pais.js` y reconstruye.
- **Parte 3:** 116 ejercicios, 24 rutinas y «Crea tu rutina» (se guarda en `config/workoutCustom`). **Parte 4:** Físico con composición corporal, evolución, entrenamiento, equilibrio muscular y récords; medida del cuello. **Parte 5:** lecciones sin autores, con índice y temas en fichas.
- **Web:** también trae lo del paquete del 24 (banner de las apps, comunidad con foto, inspiración con foto, carrusel de programas ICP, animaciones de los cuadros). Sus 27 imágenes van en `assets/web/img/` (no venían en las partes).
- **Servidor:** el país lo normaliza `Support/Country.php` (lista de países en un solo sitio) y lo guardan `auth/register` y `auth/profile`; la API lo devuelve en el usuario. Arreglado: «España» con ñ no se reconocía en el código original.
- Detalle del paquete: `app/CAMBIOS-25-NOV.md`.

## Versión v2 del paquete (v=20261123l) — integrada

- **Panel:** el código del panel (hoy en `backend/resources/panel/`) y `app/CAMBIOS.md` son los de la v2: Gamificación por EXP (31 niveles y Maestría personal), Retos de 300 días, biblioteca única de Meditaciones, ICP de Visualización y Abundancia, Pensamientos oculto en Tareas diarias, y 5 imágenes nuevas en `app/dev/Assets/`. El detalle está en `app/CAMBIOS.md`.
- **Servidor (pasado a MVC):**
  - **EXP:** `ExpController` + `ExpService` + modelo `ExpLedger` (tabla `tv_exp_ledger`, esquema 3, se crea sola al primer acceso). Rutas `exp/award`, `exp/me`, `admin/exp/review` y `admin/exp/resolve`. Catálogo en `backend/config/exp_catalog.json`. La app no puede escribir EXP directamente.
  - **Foto de perfil** en Comunidad (`auth/profile` con `avatar`; sale en perfiles, búsqueda y Cerca de ti).
  - **Cerca de ti:** `users/zone` y `users/nearby`. La posición se redondea a una celda de unos 10 km; nunca se guarda exacta.
  - **Fotos y vídeos del Muro:** `community/upload/start|chunk|finish`, por partes de 1 MB. Límites en `.env`: `COMMUNITY_IMAGE_MAX_MB` y `COMMUNITY_VIDEO_MAX_MB`.
- **Arreglado respecto a la v2 original:**
  - **EXP infinitos:** en las acciones únicas sin techo semanal (p. ej. `ruta_completa`, 1000 EXP) bastaba con inventar un `ref` nuevo en cada llamada para sumar EXP sin fin. Ahora cada acción tiene un `maxRefs` en el catálogo; al llegar, deja de sumar (sin borrar nada).
  - **Subidas:** los vídeos se comprueban por su firma, no por el tipo que dice el navegador. Las partes van a `backend/storage/media-tmp` (no al `/tmp` compartido del hosting). Las subidas abandonadas se borran a las 2 horas. Máximo de 40 subidas por hora y persona.
  - **Cerca de ti:** los perfiles se leen uno a uno en vez de cargar hasta 5000 en memoria a la vez.
  - Al borrar una cuenta también se borra su libro de EXP.

## Servidor en MVC y seguridad — nuevo

- **Misma API, otro interior.** Todas las rutas (`api/?r=…`) y respuestas son las de antes: la web y el panel no cambian. El código pasó de 10 archivos de funciones sueltas a capas MVC con clases: rutas → controlador → servicio → modelo.
- **Secretos en `.env`.** Ya no hay `api/config.php`. El servidor busca primero `.env.thevalue` en la carpeta superior a la web (fuera de `public_html`) y, si no, `.env` en la raíz. Los valores no se copian a `$_ENV` ni a `getenv()`, así no salen en `phpinfo()` ni en volcados de error.
- **Arreglado: enlace de "recuperar contraseña" falsificable.** Antes, sin `site_url`, el enlace se formaba con la dirección que mandaba el visitante: un atacante podía hacer que el correo llevara el token a su web. Ahora sale siempre de `APP_URL`.
- **Arreglado: instalador con contraseña vacía.** Antes pedía la contraseña de la base de datos; si estaba vacía (XAMPP), cualquiera podía crear un administrador. Ahora pide `INSTALL_TOKEN`, tiene CSRF, límite de 10 intentos por hora y se apaga solo al quitar el token.
- **Pagos de demostración apagados por defecto** (`DEMO_PAYMENTS=false`): con ellos cualquiera podía activarse Pro gratis en la web pública.
- **Más protecciones:** límite de intentos al cambiar la contraseña y al pedir correos de recuperación; un enlace de recuperación nuevo anula los anteriores; cambiar el rol de alguien cierra sus sesiones; contraseñas con Argon2id (las antiguas se actualizan solas al entrar); cabeceras CSP, HSTS, `X-Frame-Options` y `nosniff`; peticiones salientes solo por HTTPS y sin seguir redirecciones; MySQL sin varias sentencias por llamada; subidas comprobadas por contenido; errores al registro, nunca en pantalla.
- **PHP de 2026.** `install.php` avisa si la versión de PHP no tiene los parches de PHP2Shell (CVE-2026-109618/109619) y del 19-11-2026: mínimo 8.4.28 u 8.5.13 (o 8.3.37 / 8.2.36). `.user.ini` desactiva `session.upload_progress` (mitiga CVE-2026-115560 y CVE-2026-126714).

## Valores — nuevo

- En Tareas diarias → Valores hay 5 pestañas: Descripción, Actividad, Mi mapa, Plan y Seguimiento.
- **Actividad:** las 8 áreas van en un menú a la izquierda y cada valor se despliega con su definición, cómo se nota, las señales de que no se aplica y ejemplos. En el móvil se ve primero la lista de áreas y, al tocar una, sus valores.
- Se hace en 3 pasos: puntuar la importancia de los 40 valores (máximo 7 con 9 o 10), elegir de 8 a 12 para mirar a fondo y evaluar cómo se viven, con ejemplos reales del último mes.
- **Mi mapa** enseña lo que se valora frente a lo que se vive, las contradicciones y las tensiones. **Plan** propone hasta 3 valores con pequeñas acciones «si… entonces…». **Seguimiento** tiene el registro de cada semana, la reevaluación de cada mes y la evolución.
- Espiritualidad, Tradición y Compromiso social piden permiso antes de responderse, porque pueden revelar creencias religiosas o ideas políticas.
- Las evaluaciones antiguas (la rueda de 24 valores) siguen en Seguimiento, como historial.

## Bienvenida en 5 pasos — nuevo

- La primera vez que alguien entra al panel se abre la bienvenida: Perfil, Nutrición, Actividad física, Descanso y Crecimiento personal. Una pregunta cada vez, con el progreso a la vista y «Atrás» para cambiar.
- Se guarda sola. Si la cierra, sigue donde iba: en Inicio queda «Termina tu bienvenida».
- Al terminar ve su programa: calorías y proteína, días de entrenamiento y una rutina para empezar, horas de sueño y minutos al día para su crecimiento. Con eso se crean sus retos diarios, y en Inicio aparece «Tu programa de hoy».
- Lo puede cambiar en Mi perfil → «Tu programa» → «Cambiar mis respuestas».
- No hay que configurar nada. Los administradores no la ven.

## Perdón → Consolidado y actividades de Mapa de tu vida — nuevo

- **Perdón → Consolidado:** las personas que has puesto, con todo lo de cada una junto. Arriba, cuántas personas y cosas hay, la intensidad media de hoy y cuánto ha bajado desde el principio. Una gráfica de barras por persona (una barra por cada cosa, color según la intensidad de 0 a 10 y una raya con el nivel con el que empezaste) y una tarjeta por persona.
- **Mapa de tu vida → Actividad:** las 4 prácticas guiadas: Preparar el terreno (8 min), La casa donde crecí (15 min), Recorrido por una etapa (15 min) y Personas que me acompañaron (15 min). Cada una se marca como practicada y tiene notas privadas que se guardan solas.
  - **Audios:** cuando estén grabados, súbelos a `app/dev/Assets/` y pon cada ruta en `MAPA_VIDA_ACTIVIDAD_AUDIO`, en `app/app.js` (claves `terreno`, `casa`, `etapa` y `personas`). Mientras falten, sale «El audio está en grabación».
  - Los textos de cada práctica son provisionales. Cuando tengáis los guiones, se cambian en `MAPA_VIDA_ACTIVIDADES`.

## Tarjetas, meditaciones y Mapa de tu vida — nuevo

- **Tarjetas de los módulos estilo Mindvalley** en Tareas diarias e ICP: foto grande con el título, botón «Empezar» o «Continuar», etiquetas de lo que aporta, siguiente paso y progreso.
- **Creencias → Actividad:** las 4 meditaciones del documento (descubrir, cuestionar, origen y construir), con sus minutos, qué preparar y las preguntas para escribir al terminar. Las respuestas se guardan solas y solo las ve la persona.
  - **Audios:** cuando estén grabados, súbelos a `app/dev/Assets/` y pon cada ruta en `CREENCIAS_MEDITACION_AUDIO`, al principio del bloque de meditaciones de `app/app.js` (claves `frase`, `banquillo`, `parte` y `nueva`). Mientras falten, sale «El audio está en grabación».
  - La guía para grabar (ritmo, pausas, conteo) la ve solo administración, en la misma pantalla.
- **Mapa de tu vida:**
  - Inicio con seis tarjetas de foto (de la infancia a la vejez) que enseñan el dato de cada sección.
  - Registrar: evento que se repitió (varias fechas, cada una con su nivel y lo que se sintió), aprendizaje positivo o negativo, «Cómo recuerdas esa experiencia» obligatorio (de -5 a +5), «Cómo me hace sentir hoy» en su propio bloque y el botón de guardar siempre visible.
  - Línea de vida: la gráfica de -5 a +5 por edad, con punto más alto, más bajo y promedio. También sale en Consolidado y en Evolución → Mi vida emocional.
  - Aprendizajes: lista en positivos y negativos.
  - Recuerdos: se pide un recuerdo por WhatsApp, por correo o con un enlace. La otra persona lo escribe en `app/recuerdo.php` sin cuenta y sin ver nada más; al terminar se le presenta The Value. Cada enlace caduca a los 90 días, admite hasta 10 recuerdos y se puede cerrar.
  - **Con el servidor** el enlace funciona en cualquier móvil (ruta `mv/recuerdo` de la API, nueva). **Sin servidor** (demostración) solo funciona en el mismo navegador.
  - El enlace se forma solo con la dirección del panel. Si mueves la API de sitio, cambia también `API` en `assets/panel/js/recuerdo.js`.

## Perfil y configuración — nuevo

- **Aviso al entrar: «Comencemos por llenar tu perfil».** Sale si falta algún paso: tus datos (nombre y apellidos), tu nombre de usuario y validar el correo. «Ahora no» lo pospone hasta el día siguiente. Los administradores no lo ven.
- **Validar el correo = aceptar la política de datos.** En Mi perfil → Tu cuenta → «Validar correo». La persona marca que acepta la Política de privacidad y tratamiento de datos, recibe un código de 6 dígitos (caduca en 30 minutos, 5 intentos) y lo escribe. Queda guardado: fecha, versión de la política, IP y navegador. En la demostración sin servidor, el código sale en pantalla.
- **Nombre de usuario disponible.** Mientras se escribe, se comprueba en el servidor si está libre y se proponen alternativas. Tampoco se puede repetir al registrarse en la web. Reglas: 3 a 20 caracteres, letras sin tilde, números, punto, guion o guion bajo; algunos nombres están reservados (admin, soporte…).
- **Arreglado: el perfil se borraba.** Lo escrito sin pulsar «Guardar» desaparecía a los 25 segundos, cuando la app recarga los datos. Ahora todo se guarda solo al escribir (también la foto). Además, el perfil ya trae lo que la persona dio al registrarse: nombre, apellidos, teléfono, correo y usuario.
- **Mi perfil** ya no explica qué incluye cada plan.
- **Preferencias** ordenadas por temas (apariencia, fecha y hora, inicio, idioma). Se aplican al momento.
- **Notificaciones** explicadas: los mensajes del coach (y cuándo escribe), tus recordatorios, los avisos del navegador, los avisos de Inicio, la campana y el correo.
- **Personalización** que se ve: los accesos rápidos salen arriba en Inicio y el orden de Tareas diarias ordena también esa página.
- **Seguridad y privacidad:** ya se puede cambiar la contraseña (cierra las demás sesiones). Sin textos de cuando la app vivía en Claude.
- **Ayuda y soporte:** preguntas reescritas con cómo funciona de verdad (dónde se guardan los datos, quién los ve, IA, WhatsApp, pagos, garantía), con buscador. «Escríbenos» va al correo de soporte. Bloque legal con los datos de Administración, los enlaces a los documentos y la fecha en que la persona aceptó la política.
- **Administración → Textos de la web → Datos legales y contacto:** nuevos campos «Registro Mercantil», «Correo de soporte» y «Fecha de la política de privacidad».
- **Administración → Usuarios:** junto al correo de cada persona sale «validado» (con la fecha en que aceptó la política al pasar el ratón) o «sin validar».
- **Textos legales de la web corregidos** (lo que no coincidía con la plataforma): ya no dicen que los datos se guardan cifrados «en reposo» (la plataforma cifra la conexión y las contraseñas, no la base de datos); añaden WhatsApp (Meta) y la IA (Anthropic) como proveedores; quitan el SMS; los Términos usan los nombres Pro y Básico, el precio de Básico sale de Administración, explican la prueba gratis y cómo cancelar (la app no tiene botón de cancelar). Emergencias: 112 en España y 123 en Colombia. La contraseña se guarda con hash (antes decía «cifrada»). Ya no prometen factura por correo: el justificante lo envía Stripe o PayPal y el pago queda en Mi perfil → Tu membresía; la factura se pide al correo de privacidad. En Cookies, analítica y publicidad dicen «Ahora mismo no usamos ninguna» (la web no carga ninguna de esas herramientas). Fecha de actualización de las cuatro páginas: 20 de noviembre de 2026.

## Movimiento — nuevo

El panel se mueve según el MOTION SPEC («Soft 3D / Clay-Glass»), con los colores de The Value.

- **Al entrar:** el contenido aparece en cascada, de borroso a nítido, en ~1,3 s. Las cifras cuentan desde 0, las barras crecen y las líneas se dibujan.
- **Al cambiar de sección:** la vista vieja se desvanece pieza a pieza y la nueva entra encima, sin saltos.
- **La pestaña activa** (arriba, carril y barra del móvil) se desliza a la nueva con un rebote leve.
- **Tarjetas y botones:** suben al pasar el ratón y se hunden al tocarlos.
- **Formas:** halos suaves del color de cada tarjeta, iconos con volumen y base 3D en el banner.
- Respeta «reducir movimiento» del sistema: entonces solo hay fundidos cortos.
- No usa librerías externas: todo va en `app/app.js` y `app/style.css`.

## Dieta personalizada — nuevo

- En **Cuerpo → Nutrición**, el botón **Personalizar dieta** abre «Mi dieta». Ahí cada persona añade sus alimentos por comida, en gramos o en unidades, y la app calcula sola las calorías, la proteína, los hidratos y la grasa, el reparto en % y el % de su objetivo.
- Si un alimento no está en la lista, lo crea con los datos de su etiqueta.
- La dieta guardada aparece en **Hoy** como tareas (una por comida). Marcarlas suma al registro del día y a la tarea «Nutrición» del Inicio (1/3…), y completarlas da XP.
- Puede guardar varias dietas y elegir cuál es su dieta diaria.
- Está en Básico y en Pro. Lo cambias en Administración → Planes y precios (clave «Nutrición · dieta personalizada»).

## Programas nuevos de ICP — nuevo

- **Creencias, Nivel de conciencia, Visualización (Manifestación consciente), Emociones (Inteligencia emocional), Gratitud, Capacidades (Potencial personal) y Abundancia** tienen el contenido de los documentos de noviembre 2026.
- Cada **pilar** es una lección: 2 conceptos con su etiqueta de evidencia (explicación, aplicación, ejemplo e idea clave) y 5 tareas. La de comprensión es de opción múltiple y se corrige sola. El ejercicio práctico muestra su criterio de cumplimiento y enlaza su herramienta.
- **Descripción** con objetivo, competencias, pilares y aviso del programa. Nueva pestaña **Biblioteca** con catálogos, índice de evolución, herramientas y bibliografía.
- **Tareas diarias → Creencias → Sugerencias**: las 37 creencias limitantes, cada una con su ficha y el paso a «Mis creencias».
- Las respuestas de las lecciones anteriores no se borran: las nuevas se guardan aparte.

## IA de Value, cards e insignias

- En **Inicio**, la IA de Value es una esfera animada. Al pasar el ratón dice «Ver tu concepto» y al tocarla el concepto se abre en una ventana.
- Las cards de Análisis, Mi evolución, Comunidad y Configuración ya no salen pegadas.
- Las **insignias** son medallas de bronce, plata, oro y platino, con progreso en las que faltan. Tu última insignia (o la próxima) se ve en **Inicio**.

## WhatsApp → Mi diario — nuevo

- En **Mi diario**, cada persona pulsa **Conectar WhatsApp**: se abre WhatsApp con un código y lo envía. Desde ahí, lo que escribe al número de The Value se guarda como nota en su diario del día, con la hora.
- Las notas aparecen solas al lado de la página del día, sin recargar y sin tocar lo que estás escribiendo. Se pasan al texto (una o todas) o se borran.
- El calendario, la búsqueda, el hábito «Mi diario» y la IA de Value cuentan también estas notas.
- Por WhatsApp: `ayuda`, `hoy` y `desconectar`.
- Necesita el servidor y la Cloud API de WhatsApp (Meta). Pasos en `GUIA-HOSTINGER.md` → «WhatsApp → Mi diario». En **Administración → Resumen** ves si está activo y compruebas la conexión.

## IA de Value — nuevo

- En **Análisis → IA de Value** y en una tarjeta de **Inicio**. La IA lee tus datos, tus respuestas y tu evolución, y te da su **concepto**: en qué momento estás, una puntuación de 0 a 100, tus fortalezas, qué trabajar y una acción para la semana.
- Guarda el historial y enseña tu evolución. El coach también te avisa y te lo resume.
- Sin clave de IA en el servidor, da un concepto automático con tus cifras. Es parte de Pro (se puede cambiar en Administración).

## Teléfono del coach — nuevo

- Un teléfono **escondido en el borde derecho**. Cuando llega un mensaje, sale con un contador y aparece un aviso arriba, como una notificación del móvil. Al tocarlo se abre.
- Dentro hay una conversación por mensajes con **Coach The Value**:
  - te recuerda tus prácticas de hoy y tus metas;
  - te da consejos, te propone una rutina o una receta y apunta vasos de agua;
  - crea recordatorios: «recuérdame beber agua a las 17:00» o «…en 20 minutos».
- Escribe solo: saludo diario y, como mucho, un aviso por la tarde, a mediodía y por la noche. Se puede silenciar en sus ajustes.
- Con `AI_API_KEY` en el `.env` (o dentro de Claude) responde con IA. Sin clave, responde con tus datos y reglas.
- Está en Pro y Básico. Si alguien escribe que quiere hacerse daño, responde con el 024 y el 112.

## Cuerpo: Ejercicios y Nutrición — nuevo

- **Ejercicios:** rutinas para mujer, para hombre y para todos (glúteos, tonificación, fuerza, calistenia, HIIT, Tabata, core, movilidad). Al empezar se abre un entrenamiento guiado a pantalla completa:
  - cuenta atrás 3-2-1 al empezar y **música de entrenamiento** sin derechos de autor (se genera en el navegador; botón para quitarla);
  - **foto de cada ejercicio** (inicio y final), en la ficha y durante el entrenamiento;
  - contador de repeticiones, temporizador, cuenta atrás de descansos, cronómetro y calorías en vivo;
  - pausa, anterior y siguiente, pitidos y vibración;
  - al terminar se guarda en Físico y suma puntos.
- **Progreso:** gráficas animadas de tus sesiones, minutos, calorías y grupos musculares.
- **Nutrición:** calcula tus calorías y macros del día. Registra lo que comes y el agua. Incluye planes diarios, 16 recetas con fotos y sus macros, y consejos.
- En el plan **Básico** quedan Nutrición (Hoy, Mi dieta y Consejos). Ejercicios, Planes y Recetas son **Pro**. Lo cambias en Administración → Planes y precios (o Módulos).
- Las fotos de portada vienen de Unsplash (uso libre) y las de cada ejercicio de free-exercise-db (dominio público). Si no cargan, se ve un degradado o un icono.

## Servidor (Hostinger) — nuevo

Todo lo necesario para tener cuentas reales y una base de datos. Los pasos están en **GUIA-HOSTINGER.md**.

- **Se detecta solo.** Si la carpeta `api/` está instalada, la web y el panel la usan. Si no (archivo abierto en tu ordenador o un hosting sin PHP), todo sigue funcionando en modo demostración, como antes.
- **Cuentas reales:** el registro de la web crea la cuenta en MySQL, con la contraseña cifrada (bcrypt). Al terminar, "Entrar a la app" abre el panel con la sesión ya iniciada.
- **Tus datos en la nube:** el panel guarda cada cambio en el servidor y lo ves igual en el móvil y en el ordenador. Sin conexión, los cambios se guardan en el dispositivo y se envían al volver.
- **Privacidad:** el diario, el cuerpo, los pensamientos… de cada persona solo los ve esa persona. Comunidad, mensajes privados y avisos tienen sus propias reglas (solo los participantes leen un chat; nadie puede borrar los avisos de otro).
- **Recuperar contraseña** por correo desde el login del panel.
- **Prueba gratis:** cada cuenta nueva empieza con 10 días de Pro.
- **Pagos confirmados en el servidor:**
  - Stripe: al volver del pago, el servidor lo comprueba con Stripe y activa el plan. Los webhooks renuevan o cierran las suscripciones.
  - PayPal: la orden se crea y se cobra en el servidor, y se comprueba el importe.
  - El plan se decide por lo que se pagó de verdad, no por lo que diga la dirección de la página.
- **IA opcional:** con una clave de Anthropic en el `.env` (`AI_API_KEY`), Mi espejo, los informes y la ayuda funcionan también fuera de Claude. La clave nunca sale del servidor.
- **Administrador:** `install.php` crea la primera cuenta de administrador.

## Planes Pro y Básico — nuevo

- **Pro** = Programa completo (64,44 €, pago único): todo The Value.
- **Básico** = Mensual (9,99 €/mes): las prácticas diarias esenciales.
- Lo decidí así porque son los dos planes que ya vendía la web. Precios, nombres y contenido se cambian en **Administración → Planes y precios (o Módulos)**.
- **Básico incluye por defecto:** Inicio, Afirmaciones, Gratitud, Creencias y Visualización, Cuerpo (Físico, Nutrición y Sueño), Mi diario, Retos, el resumen de Análisis y de Mi evolución, y los cursos marcados como Básico.
- **Solo Pro:** ICP, el resto de Tareas diarias, Ejercicios guiados, planes y recetas de Nutrición, Análisis completo con IA, el resto de Mi evolución, Comunidad y los cursos Pro.
- Inicio, avisos y Configuración están siempre abiertos, para poder pagar.
- Lo que no entra en tu plan se ve con un candado. Al abrirlo aparece una pantalla con lo que incluye Pro y el botón para mejorar.
- **10 días de Pro gratis:** cada cuenta nueva empieza con todo desbloqueado. Inicio muestra los días que quedan. Al terminar, si no hay plan, solo quedan abiertos Inicio y Configuración (los datos se conservan).

## Membresía en Mi perfil — nuevo

- Arriba de **Configuración → Mi perfil** está "Tu membresía": plan actual, días de prueba, fecha de renovación e historial de pagos.
- Botones para elegir Pro, Básico o renovar. Se abre una ventana para elegir plan y método (tarjeta con Stripe o PayPal).
- La tabla "Qué incluye cada plan" ya no sale en Mi perfil.

## Panel de administración — constructor de módulos (nuevo)

En **Configuración → Administración** o en `#admin` (solo administradores). Tiene un menú a la izquierda: Constructor, Contenido y Negocio.

- **Módulos:** ordena las secciones de la app arrastrando, cámbiales el nombre y el icono, ocúltalas y decide qué incluye Básico. Crea **módulos nuevos** con bloques (texto, imagen, vídeo, tareas, preguntas, botones, rutinas, recetas…). Hay vista previa del menú y del módulo, y un botón **Publicar cambios**.
- **Usuarios:** crear cuentas con contraseña y plan, asignar plan desde la lista, cambiar contraseña, correo, rol y estado, y borrar. Funciona con servidor y también en el modo de demostración.
- Resumen con usuarios, pruebas, planes e ingresos, y "Ver la app como…" Pro, Básico o prueba terminada.
- Cursos con portada, plan y lecciones con vídeo. Los usuarios los ven en **Catálogo**, marcan cada lección y ven su progreso.
- Anuncios para Inicio (todos o por plan), tarjetas de Destacado y banner final.
- Textos de la web principal: barra de oferta, titular y datos legales.
- Planes, precios, prueba gratis, enlaces de pago y qué incluye Básico.
- Pagos (con servidor).
- **Sin servidor** hay un administrador de prueba: `admin@thevalue.test` / `admin123`. Lo que cambia se guarda en ese navegador y lo ve también la web principal abierta allí.

## Cambios en la web principal

- **Estilo Apple (nuevo):**
  - **Menú «Nosotros»:** se abre al pasar el ratón, con una espera mínima para no abrirse al cruzarlo. Un clic lo deja fijo y otro lo cierra. Con teclado: Enter o flecha abajo, flechas y Escape. En móvil sigue en el menú ☰.
  - **Cabecera y menús de cristal:** el contenido se ve desenfocado detrás. El borde aparece solo al bajar y la cabecera ya no cambia de alto (no hay saltos).
  - **Botones:** responden en cuanto se pulsan. Ya no se levantan ni siguen al cursor.
  - **Etiquetas** («¿Cómo funciona?», «Paso 1», «01 · Origen»…) con mayúscula inicial, sin MAYÚSCULAS espaciadas.
  - **Carrusel de pasos:** se arrastra 1:1 con el ratón, sigue con inercia como en el iPhone, encaja en la tarjeta más cercana y se estira en los bordes. Se puede parar en pleno movimiento.
  - **Curva del 1 %:** también se puede arrastrar sobre la gráfica para elegir el día.
  - **Detalles:** esquinas concéntricas, números que no bailan al cambiar y preguntas de Ayuda que se despliegan suaves.
  - Respeta «reducir movimiento», «reducir transparencia» y «aumentar contraste» del sistema.
- **Inicio más profesional:**
  - **Hero:** frase de propuesta, botones «Empieza ahora» y «Cómo funciona», y garantías (días de Pro gratis, garantía de 15 días, pago seguro).
  - **La curva del 1 %:** gráfica interactiva. Muestra cómo crece mejorar un 1 % cada día frente a empeorar un 1 %, del día 1 al 300 (×19,8 frente a ×0,05). Se dibuja al llegar a ella y se puede mover día a día o por hitos (30, 100, 200 y 300).
  - **Pasos del programa:** cada tarjeta muestra una vista de la app (propósito, creencias, rueda de la vida, perdón, valores, emociones, capacidades y gratitud) en lugar de «Imagen 1…8».
  - **Membresía:** la tarjeta de precios enseña lo que incluye en lugar de «Imagen membresía» (en Inicio y en Planes).
  - **Comunidad:** mientras no haya vídeo se ve un ejemplo de la comunidad en la app. Para poner el vídeo, escribe su URL en `var SRC = ''` (buscar «Pon aquí la URL de tu vídeo»).
  - **Preguntas frecuentes** (precios, prueba, garantía, cancelación, pago, tiempo, ICP y datos) y un **cierre** con el botón de empezar.
  - Todo en español e inglés, con tema claro y oscuro, y adaptado a móvil (también se arregló la tarjeta de precios, que se cortaba en móvil).
- **Logo de The Value** en la cabecera (versión clara) y en el pie (versión oscura). También está el icono de la pestaña.
- **Marca:** "BETTERYOU" pasa a "The Value" en los textos (también en inglés). La paleta violeta y dorada pasa a los colores del logo: naranja → rosa → morado.
- **Iniciar sesión** (cabecera, menú móvil y pie) abre el login del panel (`app/`).
- **Pago con Stripe o PayPal** como último paso del registro:
  1. Quién eres → 2. Contacto → 3. Verificación → 4. Tu cuenta → 5. Plan y pago.
  - Planes: Programa completo (64,44 €, pago único) o Mensual (9,99 €/mes). También se puede omitir.
  - Método: Tarjeta (Stripe: Visa, Mastercard, Amex, Apple Pay, Google Pay) o PayPal.
  - Resumen con descuento y total. El botón dice exactamente qué se cobra.
  - Al terminar: recibo (plan, importe, método y referencia), confeti y botón "Entrar a la app".
- **Vista de pago completado** (`#pago-ok`): adonde vuelve Stripe después de pagar.
- **Nueva sección "Así se ve tu avance"** con un panel de ejemplo animado: ICP (línea), reto (anillo), equilibrio (radar), prácticas por día (barras apiladas, 2 o 4 semanas) y recorrido de 300 días. Va marcado como ejemplo ilustrativo.
- **Movimiento:**
  - Las secciones aparecen al hacer scroll.
  - El titular entra palabra a palabra. El héroe tiene parallax y zoom lento en el vídeo.
  - Barra de progreso de lectura en la cabecera.
  - Las tarjetas se inclinan y siguen la luz del cursor.
  - El carrusel de pasos se puede arrastrar con el ratón, con inercia, foco en la tarjeta central y puntos.
  - Los números cuentan, la cuenta atrás "cae" cada segundo y la línea del método se dibuja.
  - Con "reducir movimiento" activado en el sistema, todo se muestra sin animación.
- **Arreglos:** el margen de 8 px alrededor de toda la página y el pie, que tenía "Inspiración Membresía" en un solo enlace.

## Conectar los pagos de verdad

Todo se configura arriba del primer `<script>` de `index.php`, en `window.TV_PAY`.

**Stripe (tarjeta, Apple Pay, Google Pay)**

1. En dashboard.stripe.com → Payment Links, crea un enlace por plan:
   - Pro · Programa completo: 64,44 € (pago único).
   - Básico · Mensual: 9,99 € al mes (suscripción).
2. En cada enlace, en "Después del pago", elige redirigir a:
   `https://tudominio.com/?session_id={CHECKOUT_SESSION_ID}#pago-ok`
3. Pega las URL en `TV_PAY.stripe.pro` y `TV_PAY.stripe.basico`.
4. Para que Stripe envíe el justificante por correo: Settings → Business → Customer emails → en «Payments», activa «Successful payments». Si además quieres factura en PDF en los pagos únicos, en cada Payment Link → «After payment» → «Create an invoice PDF». Stripe solo envía estos correos en modo real (live), no en pruebas.

La web añade el correo del cliente (`prefilled_email`), su referencia (`client_reference_id`) y el idioma español.

**PayPal**

1. En developer.paypal.com → Apps & Credentials, crea una app y copia el Client ID. Usa el de Sandbox para probar y el de Live para cobrar.
2. Para el plan mensual, crea un plan de suscripción de 9,99 €/mes y copia su ID (empieza por `P-`).
3. Pega los datos en `TV_PAY.paypal.clientId` y `TV_PAY.paypal.planMensual`.

Aparecen los botones oficiales de PayPal. El pago único se captura al aprobar. El mensual crea la suscripción.

**Modo demostración:** mientras falte un dato, ese método simula el pago. Lo avisa en pantalla y no cobra nada.

**Con el servidor instalado** las claves secretas van en el `.env` y cada pago se confirma en el servidor (ver GUIA-HOSTINGER.md). En cuanto pones una clave real, los pagos de demostración se apagan solos.

## Registro e inicio de sesión

- **Con servidor:** las cuentas viven en MySQL. El login del panel tiene "¿Olvidaste tu contraseña?".
- **Sin servidor (demostración):** la cuenta creada en el registro sirve para entrar al panel en el mismo navegador (`localStorage`, clave `thevalue_accounts_v1`). No protege nada de verdad.
- El usuario de prueba sigue disponible: `prueba@thevalue.test` / `prueba123`. Con servidor, lo crea `install.php` si marcas la casilla.
- **La pantalla de entrada ya no muestra los accesos de prueba** (correos, contraseñas ni botones de entrada rápida). Para enseñarlos en una demostración, abre el panel con `?demo=1` al final: `tudominio.com/app/?demo=1`.
- El login del panel tiene el enlace "¿Aún no tienes cuenta? Créala aquí", que lleva al registro.
- La verificación por SMS o correo del registro sigue siendo de demostración: el código se muestra en pantalla. La validación real del correo está en Mi perfil (y con ella se acepta la política de datos).
- Para que llegue el código de validación (y el de recuperar contraseña), `MAIL_FROM` en el `.env` debe ser un correo de tu dominio.
- Si el panel no está en `/app/`, cambia `TV_PAY.appUrl` en la web, `TV_SITE_URL` y `TV_API_BASE` en `backend/resources/panel/js/` (y reconstruye), y `API` al principio de `assets/panel/js/recuerdo.js`.

## Pendiente de vuestra parte

- Los textos legales siguen teniendo campos por completar: razón social, NIF, domicilio, Registro Mercantil, correo de privacidad y correo de soporte. Se rellenan en Administración → Textos de la web. Mientras falten, la web muestra los huecos entre corchetes y Ayuda avisa al administrador.
- Los textos legales están escritos con la ley española (RGPD, LOPDGDD). Si vas a vender también en Colombia, que un abogado revise la política (Ley 1581 de 2012).
- La barra de Black Friday dice "60 % de descuento", pero el precio del Programa completo baja un 40 % (de 107,40 € a 64,44 €). Ya lo puedes corregir en Administración → Textos de la web.
- En Inicio, los pasos y la membresía ya tienen ilustraciones. Siguen como marcadores el vídeo de la comunidad (mientras tanto se ve un ejemplo) y las imágenes del recorrido de 8 pasos en la vista ICP.

---

cambio de session git gh auth switch
