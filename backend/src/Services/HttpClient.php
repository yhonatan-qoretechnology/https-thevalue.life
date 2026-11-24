<?php
declare(strict_types=1);

namespace TheValue\Services;

use TheValue\Core\HttpException;
use TheValue\Support\Json;

/**
 * Peticiones salientes (Stripe, PayPal, IA, WhatsApp).
 * Solo HTTPS (salvo en local), certificado verificado y sin seguir redirecciones:
 * así una URL mal configurada no puede llevarse las claves a otro sitio.
 */
final class HttpClient
{
    public function __construct(private bool $allowPlainHttp = false)
    {
    }

    /** @return array{status:int,body:?string,json:mixed,error:string} */
    public function request(string $method, string $url, array $headers = [], ?string $body = null, int $timeout = 25): array
    {
        if (!function_exists('curl_init')) {
            throw new HttpException(500, 'no_curl', 'El servidor no tiene cURL activado.');
        }
        $scheme = strtolower((string) parse_url($url, PHP_URL_SCHEME));
        if ($scheme !== 'https' && !($this->allowPlainHttp && $scheme === 'http')) {
            throw new \RuntimeException('URL saliente no permitida (solo https): ' . $url);
        }
        $protocols = $this->allowPlainHttp ? (CURLPROTO_HTTPS | CURLPROTO_HTTP) : CURLPROTO_HTTPS;

        $ch = curl_init($url);
        curl_setopt_array($ch, [
            CURLOPT_CUSTOMREQUEST => $method,
            CURLOPT_RETURNTRANSFER => true,
            CURLOPT_TIMEOUT => $timeout,
            CURLOPT_CONNECTTIMEOUT => 10,
            CURLOPT_HTTPHEADER => $headers,
            CURLOPT_FOLLOWLOCATION => false,
            CURLOPT_SSL_VERIFYPEER => true,
            CURLOPT_SSL_VERIFYHOST => 2,
            CURLOPT_PROTOCOLS => $protocols,
            CURLOPT_REDIR_PROTOCOLS => $protocols,
        ]);
        if ($body !== null) {
            curl_setopt($ch, CURLOPT_POSTFIELDS, $body);
        }
        $res = curl_exec($ch);
        $code = (int) curl_getinfo($ch, CURLINFO_HTTP_CODE);
        $err = curl_error($ch);
        unset($ch);   // curl_close() está obsoleto desde PHP 8.5

        if (!is_string($res)) {
            return ['status' => 0, 'body' => null, 'json' => null, 'error' => $err];
        }
        return ['status' => $code, 'body' => $res, 'json' => json_decode($res, true, Json::DEPTH), 'error' => ''];
    }
}
