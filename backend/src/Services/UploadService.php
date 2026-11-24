<?php
declare(strict_types=1);

namespace TheValue\Services;

use TheValue\Core\Config;
use TheValue\Core\HttpException;

/**
 * Subida de imágenes del administrador a uploads/AAAA/MM/.
 * - El tipo se decide por el contenido (finfo + getimagesize), nunca por el nombre ni por el navegador.
 * - El nombre final es aleatorio y la extensión sale del tipo real.
 * - SVG no se admite (puede llevar JavaScript). uploads/.htaccess impide ejecutar código ahí.
 */
final class UploadService
{
    private const TYPES = ['image/jpeg' => 'jpg', 'image/png' => 'png', 'image/webp' => 'webp', 'image/gif' => 'gif'];

    public function __construct(private Config $config, private string $uploadsDir)
    {
    }

    /** @return string ruta pública relativa: uploads/2026/11/<aleatorio>.jpg */
    public function storeImage(?array $file): string
    {
        if (!$file) {
            throw new HttpException(400, 'no_file', 'No llegó ningún archivo.');
        }
        $error = $file['error'] ?? UPLOAD_ERR_NO_FILE;
        if ($error !== UPLOAD_ERR_OK) {
            $tooBig = in_array($error, [UPLOAD_ERR_INI_SIZE, UPLOAD_ERR_FORM_SIZE], true);
            throw new HttpException(400, 'upload_error', $tooBig ? 'La imagen pesa demasiado para el servidor.' : 'No se pudo subir el archivo.');
        }
        $tmp = (string) ($file['tmp_name'] ?? '');
        if ($tmp === '' || !is_uploaded_file($tmp)) {
            throw new HttpException(400, 'upload_error', 'No se pudo subir el archivo.');
        }
        $maxMb = max(1, $this->config->int('upload_max_mb', 5));
        if ((int) ($file['size'] ?? 0) > $maxMb * 1048576 || filesize($tmp) > $maxMb * 1048576) {
            throw new HttpException(400, 'too_large', 'La imagen supera ' . $maxMb . ' MB.');
        }

        $ext = self::TYPES[$this->detectMime($tmp)] ?? null;
        $info = @getimagesize($tmp);
        if (!$ext || !$info || $info[0] < 1 || $info[1] < 1 || !isset(self::TYPES[$info['mime'] ?? ''])) {
            throw new HttpException(400, 'bad_type', 'Solo se admiten imágenes JPG, PNG, WebP o GIF.');
        }

        $sub = gmdate('Y/m');
        $dir = $this->uploadsDir . '/' . $sub;
        if (!is_dir($dir) && !@mkdir($dir, 0755, true)) {
            throw new HttpException(500, 'mkdir', 'No se pudo crear la carpeta uploads/. Revisa los permisos.');
        }
        $name = bin2hex(random_bytes(10)) . '.' . $ext;
        if (!move_uploaded_file($tmp, $dir . '/' . $name)) {
            throw new HttpException(500, 'move', 'No se pudo guardar el archivo.');
        }
        @chmod($dir . '/' . $name, 0644);
        return 'uploads/' . $sub . '/' . $name;
    }

    private function detectMime(string $path): string
    {
        if (class_exists(\finfo::class)) {
            return (string) (new \finfo(FILEINFO_MIME_TYPE))->file($path);
        }
        $info = @getimagesize($path);
        return $info ? (string) $info['mime'] : '';
    }
}
