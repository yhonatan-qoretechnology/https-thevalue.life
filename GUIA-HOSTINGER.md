# The Value en Hostinger — guía paso a paso

Con esto tendrás la web, el panel y la base de datos funcionando en tu hosting.
Tardas unos 15 minutos. No hace falta saber programar.

## Qué necesitas
- Un plan de Hostinger con PHP y MySQL (cualquier plan de hosting web o de WordPress sirve).
- Tu dominio apuntando a ese hosting.
- El archivo `the-value-web.zip`.

## Qué hay dentro del zip
```
index.php           ← la web principal (registro y pagos)
app/                ← el panel (login y dashboard)
api/index.php       ← la puerta de entrada de la API (no hay nada más que tocar ahí)
backend/            ← el servidor (MVC): guarda cuentas, datos y pagos en MySQL
  database/schema.mysql.sql ← las tablas, por si prefieres importarlas a mano
uploads/            ← imágenes que suba el administrador
.env                ← ⚙️ aquí van tus datos secretos (base de datos, Stripe, PayPal, IA, WhatsApp)
.env.example        ← la misma lista explicada, como plantilla
install.php         ← instalador (se usa una vez y se borra)
```
Los archivos que empiezan por punto (`.env`, `.htaccess`, `.user.ini`) están ocultos por defecto. En el Administrador de archivos de Hostinger, actívalos en **Ajustes → Mostrar archivos ocultos**.

---

## Paso 1 · Crea la base de datos
1. Entra en **hPanel**.
2. Ve a **Sitios web** y pulsa **Administrar** en tu sitio.
3. En el menú de la izquierda, abre **Bases de datos → Gestión**.
4. En "Crear una nueva base de datos MySQL", escribe:
   - Nombre de la base de datos: por ejemplo `thevalue`
   - Usuario: por ejemplo `thevalue`
   - Contraseña: una segura (mínimo 8 caracteres, con mayúscula, minúscula y número)
5. Pulsa **Crear**.

Hostinger añade un prefijo delante, por ejemplo `u123456789_thevalue`.
Apunta el **nombre completo** de la base de datos, el **usuario completo** y la contraseña.

## Paso 2 · Pon tus datos en el archivo `.env`
Abre `.env` con un editor de texto (o luego desde el Administrador de archivos) y rellena:

```ini
APP_URL=https://tudominio.com
DB_NAME=u123456789_thevalue
DB_USER=u123456789_thevalue
DB_PASS='tu-contraseña'
MAIL_FROM=no-reply@tudominio.com
```

- **`APP_URL` es obligatoria.** Con ella se forman los enlaces de los correos ("recuperar contraseña"). Sin barra al final.
- La contraseña va **entre comillas simples** si tiene `#`, espacios o comillas.
- `DB_HOST` déjalo en `localhost` (es lo normal en Hostinger). Si en la lista de bases de datos aparece otro host, usa ese.
- `MAIL_FROM` debe ser un correo de tu dominio. Si no lo tienes, créalo en hPanel → **Correos electrónicos**.

> **IMPORTANTE para que lleguen los correos (código de registro, recuperar contraseña).** En Hostinger la función `mail()` de PHP suele estar **desactivada**, y los correos que sí salen acaban en spam. Por eso debes enviar por **SMTP** con un buzón de tu dominio:
> 1. En hPanel → **Correos electrónicos** crea un buzón, por ejemplo `no-reply@tudominio.com`, con una contraseña.
> 2. En el `.env` rellena (el usuario es el correo completo del buzón, y `MAIL_FROM` debe ser **ese mismo** buzón):
> ```ini
> MAIL_FROM=no-reply@tudominio.com
> MAIL_SMTP_HOST=smtp.hostinger.com
> MAIL_SMTP_PORT=465
> MAIL_SMTP_USER=no-reply@tudominio.com
> MAIL_SMTP_PASS='la-contraseña-del-buzón'
> MAIL_SMTP_SECURE=ssl
> ```
> Si dejas `MAIL_SMTP_HOST` vacío, el registro **no podrá enviar el código** y verás "No pudimos enviar el correo". (Para pruebas rápidas sin correo puedes poner `SIGNUP_VERIFY=off`, que quita la verificación; vuélvelo a `email` antes de abrir al público.)
- `APP_KEY` e `INSTALL_TOKEN` ya vienen con valores aleatorios. Si empiezas desde `.env.example`, genera los tuyos con `php -r "echo bin2hex(random_bytes(32));"`.
- **Nunca** compartas este archivo ni lo subas a git (ya está en `.gitignore`).

## Paso 3 · Sube los archivos
1. En hPanel abre **Archivos → Administrador de archivos**.
2. Entra en la carpeta **public_html**.
3. Pulsa **Subir** y elige `the-value-web.zip`.
4. Haz clic derecho sobre el zip → **Extraer**. Extrae aquí mismo, en `public_html`.
5. Comprueba que `index.php`, `app`, `api`, `backend`, `uploads`, `.env`, `.htaccess`, `.user.ini` e `install.php` quedan **directamente** dentro de `public_html` (no dentro de otra carpeta).
6. Borra el zip.

**Recomendado: saca el `.env` de la web.** Mueve `public_html/.env` a la carpeta de arriba (la que contiene `public_html`) y renómbralo a `.env.thevalue`. El servidor lo busca ahí primero, y así ni un error de configuración podría exponerlo. Aunque lo dejes en `public_html`, el `.htaccess` bloquea su descarga.

## Paso 4 · Revisa PHP y HTTPS
- **PHP:** en el menú de tu sitio busca **Configuración de PHP** y elige **8.4 o 8.5**, con los parches de noviembre de 2026: como mínimo **8.4.28** u **8.5.13** (o 8.3.37 / 8.2.36). Las versiones anteriores son vulnerables a PHP2Shell (CVE-2026-109618/109619, explotada activamente) y a los fallos del 19-11-2026. PHP 8.1 o anterior ya no recibe parches. `install.php` te avisa si tu versión no está al día.
- **HTTPS:** abre `https://tudominio.com`. Hostinger instala el certificado SSL gratis. Si no carga con `https`, actívalo en **Seguridad → SSL**.

## Paso 5 · Instala
1. Abre `https://tudominio.com/install.php`.
2. Verás una lista de comprobaciones. Todas deberían estar en verde.
3. Escribe:
   - la **clave de instalación**: el valor de `INSTALL_TOKEN` en tu `.env` (así sabemos que eres tú),
   - tu nombre, tu correo y una contraseña para tu cuenta de **administrador**.
4. El usuario de prueba (`prueba@thevalue.test`) solo para demostraciones: en producción déjalo sin marcar.
5. Pulsa **Instalar y crear mi cuenta**.

Se crean las tablas y tu cuenta. Después, es importante:

6. **Borra `install.php`** desde el Administrador de archivos.
7. **Borra la línea `INSTALL_TOKEN=…`** del `.env`. Sin ella el instalador queda desactivado aunque el archivo siguiera ahí.

> ¿Prefieres crear las tablas a mano? En hPanel → Bases de datos → **phpMyAdmin**, elige tu base de datos → pestaña **Importar** → sube `backend/database/schema.mysql.sql` → **Continuar**. Luego abre `install.php` igualmente para crear tu administrador.

## Paso 6 · Pruébalo
1. Abre `https://tudominio.com/app/` y entra con tu correo de administrador.
2. En otra ventana (o en el móvil), abre `https://tudominio.com/#membresia` y crea una cuenta nueva.
   - La cuenta nueva empieza con **10 días de Pro gratis**.
   - Al terminar, "Entrar a la app" la abre ya con la sesión iniciada.
3. Marca algo en el panel, cierra el navegador y entra desde otro dispositivo: tus datos siguen ahí.

Los pagos **de demostración** (no cobran nada) están apagados por defecto, porque con ellos cualquiera podría activarse Pro gratis. Para probar sin Stripe ni PayPal, pon `DEMO_PAYMENTS=true` en el `.env` y vuelve a `false` antes de abrir la web al público.

---

## Conectar los pagos

### Stripe (tarjeta, Apple Pay y Google Pay)
1. En **dashboard.stripe.com → Payment Links**, crea un enlace por plan:
   - **Pro · Programa completo**: pago único de 64,44 €.
   - **Básico · Mensual**: suscripción de 9,99 € al mes.
2. En cada enlace, en "Después del pago", elige **Redirigir a tu web** y pon:
   `https://tudominio.com/?session_id={CHECKOUT_SESSION_ID}#pago-ok`
3. Pega las direcciones de los enlaces en el panel: **Configuración → Administración → Planes y precios** ("Enlace de pago de Stripe" de cada plan).
4. En **Desarrolladores → Claves de API**, copia la **clave secreta** (`sk_live_…`) en `.env` → `STRIPE_SECRET_KEY`.
5. En **Desarrolladores → Webhooks**, añade un destino:
   - URL: `https://tudominio.com/api/?r=webhook/stripe`
   - Eventos: `checkout.session.completed`, `invoice.paid` y `customer.subscription.deleted`
   - Copia el **secreto de firma** (`whsec_…`) en `.env` → `STRIPE_WEBHOOK_SECRET`.

Al volver de Stripe, el servidor comprueba el pago y activa el plan al momento. Los webhooks renuevan cada mes la suscripción y la cierran si se cancela.

### PayPal
1. En **developer.paypal.com → Apps & Credentials**, crea una app y copia el **Client ID** y el **Secret** en `.env` (`PAYPAL_CLIENT_ID` y `PAYPAL_SECRET`).
   - `PAYPAL_MODE=sandbox` para probar y `PAYPAL_MODE=live` para cobrar (cada modo tiene sus propias claves).
2. Para el plan Básico mensual, crea un plan de suscripción de 9,99 €/mes y copia su ID (empieza por `P-`) en **Administración → Planes y precios** ("ID del plan de suscripción de PayPal").
3. En **Webhooks**, añade `https://tudominio.com/api/?r=webhook/paypal` con estos eventos:
   `PAYMENT.CAPTURE.COMPLETED`, `BILLING.SUBSCRIPTION.ACTIVATED`, `PAYMENT.SALE.COMPLETED`, `BILLING.SUBSCRIPTION.CANCELLED` y `BILLING.SUBSCRIPTION.EXPIRED`.
   Copia el **Webhook ID** en `.env` → `PAYPAL_WEBHOOK_ID`.

Con PayPal conectado, la orden se crea y se cobra en el servidor (no en el navegador), y el importe se comprueba antes de dar acceso.

En cuanto pongas una clave real de Stripe o PayPal, los pagos de demostración se apagan solos.

## Tu panel de administración
Entra en `https://tudominio.com/app/#admin` con tu cuenta de administrador (o **Configuración → Administración**). Es un constructor con un menú a la izquierda:
- **Módulos:** cada sección de la app es un módulo. Arrástralos para ordenarlos, cámbiales el nombre y el icono, ocúltalos o decide si van en Básico o solo en Pro (también sección por sección). Con **Nuevo módulo** creas los tuyos desde una plantilla y les pones bloques: título, texto, imagen, vídeo, lista de tareas, pregunta, botón, destacado, rutina, receta y separador. Nada cambia para la gente hasta que pulsas **Publicar cambios**.
- **Usuarios:** crea cuentas con correo, contraseña (o «Generar») y plan; asigna el plan desde la lista; en «Gestionar» cambias nombre, correo, contraseña, fechas, rol y estado (una cuenta desactivada no puede entrar), registras pagos manuales o borras la cuenta.
- **Resumen:** usuarios, pruebas activas, planes pagados e ingresos. "Ver la app como…" te enseña qué ve cada plan.
- **Cursos:** crea cursos con portada (se sube a `uploads/`), plan (Básico o Pro) y lecciones con vídeo de YouTube, Vimeo o .mp4.
- **Inicio y anuncios:** avisos para todos o por plan, las tarjetas de "Destacado" y el banner final de Inicio.
- **Textos de la web:** barra de oferta (descuento y fecha), titular de la portada y datos legales.
- **Planes y precios:** precios, días de prueba gratis, enlaces de pago y qué secciones incluye Básico.
- **Pagos:** todos los cobros de Stripe, PayPal y los manuales.

## IA opcional (IA de Value, coach del teléfono, Mi espejo e informes)
1. Crea una clave en **console.anthropic.com**.
2. Pégala en `.env` → `AI_API_KEY`.

La clave se queda en el servidor; nunca llega al navegador. Cada persona puede hacer 40 consultas por hora (lo cambias en `AI_PER_HOUR`).
Sin clave, la app funciona igual: el coach responde con tus datos y reglas sencillas, la IA de Value da un concepto automático con las cifras de cada persona, y se ocultan Mi espejo y los informes con IA.

La **IA de Value** (Análisis → IA de Value, y la tarjeta de Inicio) lee los datos de la persona, sus respuestas escritas, su diario de las últimas dos semanas y sus conceptos anteriores, y le da un concepto con puntuación de 0 a 100. Con IA, cada persona puede pedir uno nuevo cada 30 minutos. Es Pro por defecto (lo cambias en Administración → Planes y precios (o Módulos)).

## WhatsApp → Mi diario (opcional)
Cada persona conecta su WhatsApp desde **Mi diario → Conectar WhatsApp**. Después, lo que escribe al número de The Value se guarda como nota en su diario de ese día. Funciona con la **Cloud API de WhatsApp**, de Meta.

**Qué necesitas**
- Una cuenta de Meta Business (business.facebook.com).
- Un número de teléfono para The Value que **no** tenga WhatsApp (ni la app normal ni WhatsApp Business). Si ya lo tiene, borra antes esa cuenta desde la app.

**Pasos**
1. Entra en **developers.facebook.com → Mis apps → Crear app**. Elige el caso de uso de WhatsApp («Conectar con clientes por WhatsApp») y tu portfolio comercial.
2. En la app, abre **WhatsApp → Configuración de la API** (*API Setup*). Pulsa **Añadir número de teléfono**, pon el nombre visible («The Value») y verifica el número con el código.
3. En esa misma página copia en el `.env`:
   - **Identificador del número de teléfono** (*Phone number ID*) → `WHATSAPP_PHONE_NUMBER_ID`.
   - **Identificador de la cuenta de WhatsApp Business** (*WhatsApp Business Account ID*) → `WHATSAPP_BUSINESS_ACCOUNT_ID`.
   - El número con prefijo y sin espacios (ej.: `573001234567`) → `WHATSAPP_NUMBER`.
4. **Token permanente.** En **business.facebook.com → Configuración del negocio → Usuarios → Usuarios del sistema**, crea uno con rol de administrador. Asígnale tu app y tu cuenta de WhatsApp con control total. Pulsa **Generar token**: elige tu app, caducidad **Nunca** y los permisos `whatsapp_business_messaging` y `whatsapp_business_management`. Pégalo en `WHATSAPP_TOKEN`. El token temporal de la página de la API caduca en 24 horas: no lo uses.
5. **Clave secreta.** En developers.facebook.com → tu app → **Configuración de la app → Básica → Clave secreta de la app** → `WHATSAPP_APP_SECRET`.
6. `WHATSAPP_VERIFY_TOKEN` ya trae una palabra secreta aleatoria en tu `.env`. Cópiala para el paso siguiente.
7. **Webhook.** En tu app → **WhatsApp → Configuración**, en «Webhook» pulsa **Editar**:
   - URL de devolución de llamada: `https://tudominio.com/api/?r=webhook/whatsapp`
   - Token de verificación: el valor de `WHATSAPP_VERIFY_TOKEN`.

   Pulsa **Verificar y guardar**. Después, en **Campos del webhook**, suscríbete a `messages`.
8. Pon la app en modo **Activo** (*Live*), arriba en la página de la app. Meta te pedirá la dirección de tu política de privacidad. En modo de desarrollo solo llegan los mensajes de los números de prueba.
9. **Comprueba.** Entra en **Administración → Resumen**, tarjeta **WhatsApp → Mi diario**, y pulsa **Comprobar conexión**. Debe decir «Token correcto» con el nombre de tu número. Con `WHATSAPP_BUSINESS_ACCOUNT_ID`, además suscribe tu app a la cuenta (sin eso, a veces no llegan los mensajes reales).
10. **Pruébalo tú.** Mi diario → **Conectar WhatsApp** → **Abrir WhatsApp** → envía el mensaje `VINCULAR VALUE-…` tal cual. La tarjeta pasa sola a «WhatsApp conectado». Escribe una nota: aparece en Mi diario en unos segundos.

**Cómo lo usa cada persona**
- Escribe lo que quiera y se guarda como nota del día, con su hora. En Mi diario la ve al lado de su página, con **Pasar al texto**, **Pasar todas al texto** y borrar.
- Por WhatsApp puede escribir `ayuda`, `hoy` (cuántas notas lleva) y `desconectar`. También puede desconectarse desde Mi diario.
- Solo se guarda texto (fotos y audios no).
- El calendario, la búsqueda, el hábito «Mi diario» y la IA de Value cuentan también estas notas.

**Coste**
- Recibir mensajes es gratis. Desde el 1 de octubre de 2026, Meta cobra las respuestas (mensajes de servicio) a partir de **1.000 gratis al mes por número**. Añade un método de pago en tu cuenta de WhatsApp Business por si pasas de esa cifra.
- Para gastar poco, la app responde solo a la **primera nota de cada día** y marca las demás como leídas (`WHATSAPP_CONFIRM=first`). Pon `all` para responder a todas o `none` para no responder nunca.

**Privacidad**
- El número de cada persona se guarda en el servidor. En la app se ve oculto (`+57 ••• ••• 22 33`).
- Cada aviso de Meta se comprueba con la clave secreta (firma `X-Hub-Signature-256`). Sin firma válida, se rechaza.

---

## Si algo falla
| Lo que ves | Qué hacer |
|---|---|
| `install.php` dice "Instalador desactivado" | Falta `INSTALL_TOKEN` (mínimo 16 caracteres) o `APP_KEY` en el `.env`. |
| `install.php` dice "No se pudo conectar con la base de datos" | Revisa en `.env` `DB_NAME`, `DB_USER` (los dos con el prefijo `u123…_`) y `DB_PASS` (entre comillas simples si tiene `#`). |
| El panel funciona pero dice "Modo demostración: el servidor aún no está instalado" | Abre `install.php` y termina la instalación. |
| Error 500 o pantalla en blanco al llamar a la API | Mira el registro en `backend/storage/logs/` (desde el Administrador de archivos). En producción el mensaje exacto nunca se muestra en pantalla. |
| No llega el correo de "recuperar contraseña" | Mira en spam. Revisa `APP_URL` y que `MAIL_FROM` sea un correo de tu dominio creado en Hostinger. Como alternativa, el administrador puede poner una contraseña nueva desde el panel. |
| No se pueden subir imágenes | La carpeta `uploads` necesita permiso de escritura (755). |
| Pagaste en Stripe pero no se activó el plan | Revisa `STRIPE_SECRET_KEY` y el webhook. En el panel de Stripe → Webhooks verás si el envío dio error. |
| Meta no verifica el webhook de WhatsApp | La URL debe ser exacta y con https: `https://tudominio.com/api/?r=webhook/whatsapp`. El token de verificación debe ser igual que `WHATSAPP_VERIFY_TOKEN`. |
| Las notas de WhatsApp no llegan a Mi diario | Administración → Resumen → **Comprobar conexión**. Pon la app en modo Activo, suscríbete al campo `messages` y añade `WHATSAPP_BUSINESS_ACCOUNT_ID`. Si `WHATSAPP_APP_SECRET` no es la correcta, el servidor rechaza los avisos. |
| WhatsApp no responde | El token caducó o le faltan permisos: genera uno permanente (paso 4 de WhatsApp). |

## Copias de seguridad
- Hostinger guarda copias automáticas (hPanel → **Archivos → Copias de seguridad**).
- Para una copia propia: phpMyAdmin → tu base de datos → **Exportar** → Continuar.

## Seguridad, en resumen
- Los secretos viven en `.env` (mejor fuera de `public_html`). `.env`, `backend/`, los `.sql`, los `.md` y los registros no se pueden descargar desde el navegador.
- Solo se ejecutan dos archivos PHP: `api/index.php` e `install.php`. En `uploads/` nunca se ejecuta código.
- Las contraseñas se guardan con hash (Argon2id, o bcrypt si el servidor no lo tiene). Nadie, ni el administrador, puede verlas.
- Los datos personales de cada persona (diario, cuerpo, pensamientos…) solo los ve esa persona. El administrador ve cuentas, planes y pagos, pero no los diarios.
- Tras 8 intentos fallidos de inicio de sesión, la cuenta espera 15 minutos.
- Los enlaces de los correos se forman con `APP_URL`, nunca con la dirección que manda el visitante.
- Borra `install.php` y la línea `INSTALL_TOKEN` después de instalar, usa siempre `https` y mantén PHP actualizado (paso 4).
