> **Nota del proyecto (MVC):** este registro viene del paquete del 27 de noviembre. En esta estructura las rutas cambian:
> `app/app.js` → `backend/resources/panel/js/` (se construye en `assets/panel/js/app.js` con `php backend/bin/build-app.php`), `app/style.css` → `backend/resources/panel/css/`,
> `app/data/alimentos-*.json` → `assets/panel/data/`, `index.html` → `backend/views/web/` + `assets/web/`, y `api/lib/auth.php` → `AuthController` + `Support\Country`.
> No hay `api/config.php`: la configuración va en `.env` (la clave de la IA es `AI_API_KEY` y el límite por persona `AI_PER_HOUR`).
> Cada parte tiene su propio módulo: `395-27nov-p6-meditaciones-en-video.js` y `220-27nov-p6-meditaciones-en-video.css`.

# Cambios del 27 de noviembre

Van sobre los paquetes del 24, 25 y 26 de noviembre (ver `CAMBIOS-25-NOV.md` y `CAMBIOS-26-NOV.md`).
Sube estos archivos encima de los que ya tienes: este paquete incluye todo lo anterior.
No reemplaces el `.env` (no viene en este paquete).

## Parte 6: meditaciones guiadas en vídeo

**Abundancia: títulos de los guiones nuevos y un vídeo por etapa.**
- Las 4 meditaciones se llaman como sus guiones:
  1. Abrir la mente a nuevas posibilidades (antes «Mi mente está llena de posibilidades»)
  2. Permitirte imaginar (antes «Diseñando la vida que quiero vivir»)
  3. Dar dirección a tus deseos (antes «Transformando mis deseos en realidad»)
  4. La vida no siempre ocurre como esperamos (antes «La abundancia también está en mi capacidad de responder»)
- Cada una se divide en partes, una por cada título del guion: 6, 7, 8 y 8 vídeos.
  La lista completa de partes y sus títulos está en `app/dev/Assets/meditaciones/LEEME.txt`.
- La duración ya no dice 10 min: suma la de sus partes (unos 22 a 25 min por meditación).

**Perdón: nueva «Meditación para perdonar», con 9 partes.**
- Va la primera en Perdón › Meditaciones. Las 4 meditaciones del programa siguen detrás, sin cambios.

**Cómo se ven.**
- Arriba, el vídeo de la parte elegida. Debajo, «Parte 2 de 6 · Primera etapa» con su título, flechas para
  pasar a la anterior o a la siguiente, y «Vídeo / Solo audio» (el audio usa el MP3 y sigue en el mismo punto).
- «Partes de la meditación»: lista con el título y la duración de cada parte. Las ya vistas llevan un check.
- Al terminar una parte, propone la siguiente y empieza sola a los 6 segundos («Quedarme aquí» para parar).
- Al terminar la última, si has visto todas las partes, se registra la práctica (como «Marcar como practicada»),
  como máximo una vez al día.
- Recuerda en qué parte te quedaste y el formato elegido (en ese navegador).
- «Guion de la meditación» muestra el texto completo, parte por parte.
- Las duraciones son estimadas hasta que el vídeo carga; entonces se guarda y se muestra la real.
- Si falta un archivo en el servidor, esa parte dice «Vídeo en preparación» y el resto funciona.
- Igual en Tareas diarias, en ICP › Abundancia y en la biblioteca de Meditaciones.

**Archivos que hay que subir al servidor.**
- Carpeta `app/dev/Assets/meditaciones/` (viene creada en este paquete, con su `LEEME.txt`).
- Los 38 vídeos y los 38 audios del chat de ElevenLabs, con el nombre que ya traen:
  `abundancia-1-01.mp4` … `abundancia-4-08.mp4` y `perdon-01.mp4` … `perdon-09.mp4`, más sus `.mp3`.
- Los `.vtt` no hacen falta: los subtítulos ya van dentro de cada vídeo.
- Entre todos ocupan varios cientos de MB: mejor subirlos por FTP o por el administrador de archivos
  de Hostinger, en varias tandas.

**Ajuste propio de este proyecto:** si falta el vídeo (`.mp4`) de una parte, el reproductor pasa solo a «Solo audio» en esa sesión, sin guardarlo como preferencia. Así las meditaciones se pueden escuchar con solo los `.mp3`. Si un paquete nuevo trae otra vez el módulo `395-27nov-p6-meditaciones-en-video.js`, hay que repetir el ajuste (`medpSinVideo`).

Código: bloque «27 nov · Parte 6» en `app.js` (`MED_PARTES` y funciones `medp*`) y estilos al final de
`style.css` (`.medp-*`). El progreso de cada meditación se guarda en el navegador (`localStorage`, clave
`thevalue_medp_v1_<usuario>`). La práctica completada se guarda como siempre en `config/icpMeditationCounts`.
No hay que tocar la base de datos.

## Archivos de este paquete

- `index.html` (web)
- `app/index.html` (versión `20261126f`, para que los navegadores carguen lo nuevo)
- `app/app.js`
- `app/style.css`
- `app/dev/Assets/meditaciones/LEEME.txt` (lista de vídeos y audios que van en esa carpeta)
- `app/data/` (`alimentos-co.json`, `alimentos-es.json` y `.htaccess`, del 25 de noviembre)
- `api/lib/auth.php` (del 25 de noviembre)
