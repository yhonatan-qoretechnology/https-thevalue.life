<?php
declare(strict_types=1);

namespace TheValue\Services;

use TheValue\Core\Config;
use TheValue\Core\HttpException;
use TheValue\Security\RateLimiter;

/**
 * Comunidad: fotos y vídeos del Muro, subidos por partes de 1 MB (start → chunk… → finish)
 * para que los vídeos grandes funcionen aunque el servidor tenga límites bajos de subida.
 *
 * - Las partes se guardan en backend/storage/media-tmp (no en /tmp, que en hosting compartido
 *   es común a todos los clientes) y las subidas abandonadas se borran solas a las 2 horas.
 * - El tipo final se decide por el contenido (finfo, getimagesize y la firma del contenedor
 *   de vídeo), nunca por lo que declara el navegador.
 */
final class MediaUploadService
{
    public const CHUNK = 1048576;
    private const TTL = 7200;
    private const TYPES = [
        'image/jpeg' => 'jpg', 'image/png' => 'png', 'image/webp' => 'webp', 'image/gif' => 'gif',
        'video/mp4' => 'mp4', 'video/webm' => 'webm', 'video/quicktime' => 'mov',
    ];

    public function __construct(
        private Config $config,
        private RateLimiter $rate,
        private string $tmpDir,
        private string $uploadsDir
    ) {
    }

    /** @return array{id:string,chunk:int} */
    public function start(string $userId, string $type, int $size): array
    {
        $type = strtolower($type);
        if (!isset(self::TYPES[$type])) {
            throw new HttpException(400, 'bad_type', 'Solo se admiten fotos (JPG, PNG, WebP, GIF) y vídeos (MP4, WebM, MOV).');
        }
        $kind = self::kindOf($type);
        $max = $this->maxBytes($kind);
        if ($size <= 0 || $size > $max) {
            throw new HttpException(400, 'too_large', ($kind === 'video' ? 'El vídeo' : 'La foto') . ' supera ' . intdiv($max, 1048576) . ' MB.');
        }
        if (!$this->rate->hit('media:' . $userId, 40, 3600)) {
            throw new HttpException(429, 'rate_limited', 'Has subido muchos archivos seguidos. Prueba en un rato.');
        }
        $this->ensureTmpDir();
        $this->purgeStale();
        $id = bin2hex(random_bytes(12));
        $this->writeMeta($id, ['uid' => $userId, 'type' => $type, 'kind' => $kind, 'size' => $size, 'next' => 0, 'at' => time()]);
        file_put_contents($this->part($id), '', LOCK_EX);
        return ['id' => $id, 'chunk' => self::CHUNK];
    }

    public function chunk(string $userId, string $id, int $index, string $bytes): int
    {
        $meta = $this->meta($userId, $id);
        if ($index !== (int) $meta['next']) {
            throw new HttpException(409, 'bad_order', 'Parte fuera de orden.');
        }
        if ($bytes === '' || strlen($bytes) > self::CHUNK) {
            throw new HttpException(400, 'bad_chunk', 'No se pudo subir una parte del archivo.');
        }
        $part = $this->part($id);
        clearstatcache(true, $part);
        if ((int) @filesize($part) + strlen($bytes) > (int) $meta['size']) {
            throw new HttpException(400, 'too_large', 'El archivo es más grande de lo indicado.');
        }
        if (file_put_contents($part, $bytes, FILE_APPEND | LOCK_EX) === false) {
            throw new HttpException(500, 'write', 'No se pudo guardar una parte del archivo.');
        }
        $meta['next'] = $index + 1;
        $meta['at'] = time();
        $this->writeMeta($id, $meta);
        return $meta['next'];
    }

    /** @return array{path:string,kind:string} ruta pública relativa */
    public function finish(string $userId, string $id): array
    {
        $meta = $this->meta($userId, $id);
        $part = $this->part($id);
        clearstatcache(true, $part);
        if ((int) @filesize($part) !== (int) $meta['size']) {
            throw new HttpException(400, 'incomplete', 'El archivo no llegó completo.');
        }
        $mime = $this->detect($part, (string) $meta['kind']);
        if ($mime === null) {
            $this->discard($id);
            throw new HttpException(400, 'bad_type', 'El archivo no es una foto o un vídeo válido.');
        }

        $sub = 'community/' . gmdate('Y/m');
        $dir = $this->uploadsDir . '/' . $sub;
        if (!is_dir($dir) && !@mkdir($dir, 0755, true)) {
            throw new HttpException(500, 'mkdir', 'No se pudo crear la carpeta uploads/. Revisa los permisos.');
        }
        $name = bin2hex(random_bytes(10)) . '.' . self::TYPES[$mime];
        $target = $dir . '/' . $name;
        if (!@rename($part, $target)) {
            if (!@copy($part, $target)) {
                throw new HttpException(500, 'move', 'No se pudo guardar el archivo.');
            }
            @unlink($part);
        }
        @chmod($target, 0644);
        @unlink($this->metaFile($id));
        return ['path' => 'uploads/' . $sub . '/' . $name, 'kind' => (string) $meta['kind']];
    }

    /* ---------- Internos ---------- */

    /** Tipo real del archivo, o null si no es una imagen/vídeo admitido del tipo anunciado. */
    private function detect(string $file, string $kind): ?string
    {
        $mime = class_exists(\finfo::class) ? (string) (new \finfo(FILEINFO_MIME_TYPE))->file($file) : '';
        if ($kind === 'image') {
            $info = @getimagesize($file);
            $real = $info ? (string) $info['mime'] : '';
            return (isset(self::TYPES[$real]) && self::kindOf($real) === 'image' && ($mime === '' || $mime === $real)) ? $real : null;
        }
        if (isset(self::TYPES[$mime]) && self::kindOf($mime) === 'video') {
            return $mime;
        }
        return self::videoSignature($file);   // finfo no lo reconoce: se mira la cabecera del contenedor
    }

    private static function videoSignature(string $file): ?string
    {
        $h = (string) @file_get_contents($file, false, null, 0, 16);
        if (strlen($h) < 12) {
            return null;
        }
        if (strncmp($h, "\x1A\x45\xDF\xA3", 4) === 0) {
            return 'video/webm';
        }
        $box = substr($h, 4, 4);
        if ($box === 'ftyp') {
            return substr($h, 8, 2) === 'qt' ? 'video/quicktime' : 'video/mp4';
        }
        return in_array($box, ['moov', 'mdat', 'wide', 'free'], true) ? 'video/quicktime' : null;
    }

    private static function kindOf(string $mime): string
    {
        return strncmp($mime, 'video/', 6) === 0 ? 'video' : 'image';
    }

    private function maxBytes(string $kind): int
    {
        $mb = $kind === 'video' ? $this->config->int('community_video_max_mb', 100) : $this->config->int('community_image_max_mb', 10);
        return max(1, $mb) * 1048576;
    }

    private function meta(string $userId, string $id): array
    {
        if (!preg_match('/^[a-f0-9]{24}$/', $id)) {
            throw new HttpException(400, 'bad_id', 'Subida no válida.');
        }
        $m = json_decode((string) @file_get_contents($this->metaFile($id)), true);
        if (!is_array($m) || ($m['uid'] ?? '') !== $userId || time() - (int) ($m['at'] ?? 0) > self::TTL) {
            throw new HttpException(404, 'no_upload', 'La subida caducó. Vuelve a intentarlo.');
        }
        return $m;
    }

    private function writeMeta(string $id, array $meta): void
    {
        file_put_contents($this->metaFile($id), json_encode($meta), LOCK_EX);
    }

    private function discard(string $id): void
    {
        @unlink($this->part($id));
        @unlink($this->metaFile($id));
    }

    /** Borra las subidas abandonadas (más de 2 horas sin recibir partes). */
    private function purgeStale(): void
    {
        foreach (glob($this->tmpDir . '/*.json') ?: [] as $metaFile) {
            if (time() - (int) @filemtime($metaFile) > self::TTL) {
                @unlink($metaFile);
                @unlink(substr($metaFile, 0, -5) . '.part');
            }
        }
    }

    private function ensureTmpDir(): void
    {
        if (!is_dir($this->tmpDir) && !@mkdir($this->tmpDir, 0700, true)) {
            throw new HttpException(500, 'mkdir', 'No se pudo crear la carpeta temporal de subidas.');
        }
    }

    private function part(string $id): string
    {
        return $this->tmpDir . '/' . $id . '.part';
    }

    private function metaFile(string $id): string
    {
        return $this->tmpDir . '/' . $id . '.json';
    }
}
