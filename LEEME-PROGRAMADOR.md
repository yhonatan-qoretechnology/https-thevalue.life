# The Value — guía para el programador

Versión del panel: v=20261123l (v2 del paquete). Servidor reestructurado en MVC con secretos en `.env`.

## Arquitectura
MVC en el servidor y frontend separado por responsabilidades: HTML en vistas, CSS en `.css` y JavaScript en `.js`, sin nada mezclado.

```
index.php                     C  controlador frontal de la web → WebController::home
backend/src/Http/Controllers/ C  WebController (web), los de la API (JSON) e InstallController
backend/src/Services/            lógica de negocio
backend/src/Models/           M  una clase por tabla (único sitio con SQL)
backend/views/web/            V  HTML de la web, sin CSS ni JS dentro
  layout.php                     <head>, estructura y carga de CSS/JS
  partials/                      iconos, cabecera, pie, cookies
  pages/                         una vista por sección: inicio, programa, icp, membresia…
assets/web/css/                  estilos de la web, por capas, en orden de carga (01-…08-)
assets/web/js/                   un archivo por funcionalidad (registro-pago, movimiento, curva…)
app/index.php                 C  controlador frontal del panel → PanelController::index
app/recuerdo.php              C  página pública de recuerdos → PanelController::recuerdo
backend/views/panel/          V  layout.php (shell del panel) y recuerdo.php
backend/resources/panel/         fuentes del panel por módulos: js/ (010-, 020-…) y css/ (no se sirven)
assets/panel/js/  css/           app.js y style.css (generados), tema.js, recuerdo.js, recuerdo.css
assets/install/install.css       estilos del instalador
```

## Estructura
- **Web principal**
  - `index.php` es el controlador frontal: arranca la app y llama a `WebController`, que compone `backend/views/web/layout.php`.
  - Para cambiar un texto o una sección, edita `backend/views/web/pages/<sección>.php`.
  - El estilo está en `assets/web/css/` y el comportamiento en `assets/web/js/`.
  - Las rutas a CSS y JS llevan `?v=<fecha del archivo>` de forma automática (`$asset()`): no hay que tocar versiones a mano.
  - Los CSS se cargan en orden (01→08). Las capas posteriores pisan a las anteriores a propósito, así que no cambies el orden.
  - Los JS también se cargan en orden. Se comunican por `window` (`TV_PAY`, `tvTween`, `BY_START`, `tvSiteReady`…).
- **Panel** (`app/`): SPA en JavaScript ES5.
  - El código se edita en `backend/resources/panel/js/` (36 módulos) y `backend/resources/panel/css/` (14 módulos), y se publica unido en `assets/panel/js/app.js` y `assets/panel/css/style.css`.
  - **Después de editar, construye:** `php backend/bin/build-app.php`. Para comprobar que está al día: `--check`. No hay que tocar ningún `?v=`: las vistas lo ponen solas con la fecha del archivo.
  - No edites `assets/panel/js/app.js` ni `assets/panel/css/style.css` a mano: la próxima construcción los sobrescribe.
  - Por qué hay construcción: todo `app.js` es un único bloque de código (un IIFE) que comparte el mismo ámbito, así que no se puede repartir en varios `<script>` sin reescribirlo. Por eso los módulos sueltos no son JavaScript válido por sí solos: el primero abre el bloque y el último lo cierra.
  - El tema claro/oscuro se aplica con `assets/panel/js/tema.js`, que se carga en el `<head>` antes que el CSS para que no haya parpadeo.
  - Las imágenes siguen en `app/dev/Assets/` (app.js las pide con rutas relativas a `app/`).
  - `app/recuerdo.php` es la página pública donde otra persona deja un recuerdo. Las direcciones antiguas (`app/index.html`, `app/recuerdo.html?t=…`) redirigen solas con un 301.
  - `app/CAMBIOS.md` es el historial de cambios del panel: léelo primero.
- `api/index.php`: único punto de entrada de la API (`api/?r=<ruta>`). No contiene lógica.
- `install.php`: instalador. Necesita `INSTALL_TOKEN` en `.env`. Bórralo después de instalar.
- `backend/`: el servidor. Nunca se sirve al navegador (`.htaccess` lo bloquea).
  - `bootstrap.php`: errores, autoload PSR-4 (`TheValue\` → `src/`), carga del `.env` y contenedor.
  - `config/`:
    - `app.php`: lee el `.env`.
    - `routes.php`: todas las rutas, con su método y middleware.
    - `services.php`: cómo se construye cada clase.
    - `exp_catalog.json`: catálogo de EXP.
  - `src/Core/`: `Router`, `Kernel`, `Request`, `Response`, `Database` (PDO), `Env`, `Config`.
  - `src/Http/Controllers/`: leen la petición, llaman a servicios y devuelven JSON. Sin SQL.
  - `src/Services/`: la lógica de negocio (planes, pagos, documentos, EXP, Comunidad, WhatsApp, IA…).
  - `src/Models/`: una clase por tabla. Es el único sitio con SQL, siempre preparado.
  - `src/Views/` y `views/`: qué campos salen hacia el navegador, y la página del instalador.
  - `src/Security/`: hash de contraseñas, límite de intentos, CSRF, cabeceras, IPs de proxies y versión de PHP.
  - `database/schema.mysql.sql`: esquema MySQL v3 de referencia (el servidor lo crea y actualiza solo).
  - `storage/`: registros, caché y subidas en curso. Debe tener permiso de escritura.
- `uploads/`: imágenes del administrador y fotos o vídeos de Comunidad. Aquí nunca se ejecuta código.

## Requisitos
- PHP 8.0 o superior. En producción, **8.4.28+ u 8.5.13+**: las versiones anteriores son vulnerables a PHP2Shell (CVE-2026-109618/109619).
- Extensiones PDO (`pdo_mysql`, o `pdo_sqlite` para pruebas), cURL, mbstring y fileinfo.
- MySQL o MariaDB.
- Apache o LiteSpeed con `.htaccess` activo.

## Instalación
1. Copia `.env.example` a `.env` (mejor fuera de `public_html`, como `.env.thevalue`) y rellénalo.
2. Abre `https://dominio/install.php`, escribe la clave `INSTALL_TOKEN` y crea el administrador.
3. Borra `install.php` y la línea `INSTALL_TOKEN` del `.env`.

Prueba local con SQLite:
1. Crea un `.env` de pruebas con `APP_ENV=local`, `DB_DRIVER=sqlite`, `DB_PATH=storage/test.sqlite` y `MAIL_LOG=…`.
2. Ejecuta `TV_ENV_FILE=/ruta/a/ese.env php -S 127.0.0.1:8080 -t .`
3. Abre http://127.0.0.1:8080/app/

## Añadir una ruta
1. Crea el método en un controlador de `src/Http/Controllers/`, o un controlador nuevo.
2. Si necesita lógica, ponla en un servicio de `src/Services/`. Si necesita SQL, en un modelo de `src/Models/`.
3. Si es una clase nueva, regístrala en `config/services.php`.
4. Añade la ruta en `config/routes.php`, dentro del grupo adecuado (`installed`, `auth` o `admin`).

## Notas técnicas
- **Datos del usuario:** el front usa un adaptador `state.db` (uDoc/uColl) que guarda documentos en la API (`data/users/<uid>/app/...`). Las reglas de acceso por ruta están en `src/Services/Documents/DocumentPolicy.php`.
- **EXP:** la app pide `exp/award` y el servidor decide la cantidad: catálogo, tope por periodo, techo semanal por dimensión y `maxRefs` en las acciones únicas. `data/users/<uid>/app/gamificationXp/*` es de solo lectura para la persona. Los valores por acción se cambian en Admin › Valores de EXP (documento `config/gamificationConfig`).
- **Renderizado:** tras cada render se ejecuta `tvAfterRenderAll`, que hace el escaneo de EXP y el generador de Retos.
- **Caché:** automática. Las vistas añaden `?v=<fecha del archivo>` a cada CSS y JS.
- **Módulos recientes** (ver `CAMBIOS.md`):
  - Gamificación EXP de 31 niveles (`exp*`, `gam*`).
  - Retos de 300 días (`rt*`, colección `retosPlan`, `config/retoCompromiso`).
  - Meditaciones (`medLib*`, `DIARIO_MED_FUENTES`).
- **Pagos simulados** (`DEMO_PAYMENTS`): están apagados por defecto y se apagan solos al poner claves reales.
- **Claves:** en el paquete no hay claves ni contraseñas reales. El `.env` nunca se sube a git.
