<?php
declare(strict_types=1);

namespace TheValue\Services;

use TheValue\Core\Config;
use TheValue\Core\HttpException;
use TheValue\Core\Request;

/**
 * Dirección pública de la web.
 *
 * En producción sale SIEMPRE de APP_URL. Nunca de la cabecera Host: si no, un atacante
 * podría pedir "recuperar contraseña" con Host: su-dominio y el correo llevaría el
 * enlace (con el token) a su servidor (envenenamiento de cabecera Host).
 */
final class SiteUrl
{
    public function __construct(private Config $config, private Request $request)
    {
    }

    public function base(): string
    {
        $url = rtrim($this->config->str('site_url'), '/');
        if ($url !== '' && stripos($url, 'tudominio.com') === false && preg_match('#^https?://[A-Za-z0-9.\-]+(:\d+)?(/[^\s]*)?$#', $url)) {
            return $url;
        }
        if ($this->config->isProduction()) {
            error_log('[The Value] Falta APP_URL en .env (o no es una URL válida).');
            throw new HttpException(500, 'app_url_missing', 'Falta configurar APP_URL en el servidor.');
        }
        // Solo en local: se deduce de la petición, validando el host.
        $host = $this->request->host();
        if (!preg_match('/^[A-Za-z0-9.\-]+(:\d+)?$/', $host)) {
            $host = 'localhost';
        }
        $dir = str_replace('\\', '/', dirname(dirname($this->request->scriptName() ?: '/api/index.php')));
        return ($this->request->isHttps() ? 'https' : 'http') . '://' . $host . rtrim($dir, '/');
    }

    /** Solo el host (para el remitente por defecto del correo). */
    public function host(): string
    {
        try {
            return (string) parse_url($this->base(), PHP_URL_HOST);
        } catch (HttpException $e) {
            return '';
        }
    }

    public function panel(string $suffix = ''): string
    {
        return $this->base() . '/' . trim($this->config->str('app_path', 'app/'), '/') . '/' . $suffix;
    }
}
