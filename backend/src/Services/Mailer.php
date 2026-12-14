<?php
declare(strict_types=1);

namespace TheValue\Services;

use TheValue\Core\Config;

/** Correo de texto (códigos y recuperar contraseña). Protegido contra inyección de cabeceras. */
final class Mailer
{
    public function __construct(private Config $config, private SiteUrl $site)
    {
    }

    public function send(string $to, string $subject, string $text): bool
    {
        if (!self::isSafeAddress($to)) {
            error_log('[The Value] Correo: destinatario no válido.');
            return false;
        }
        $subject = self::oneLine($subject);

        $log = $this->config->str('mail.log');
        if ($log !== '') {
            return @file_put_contents($log, "To: $to\nSubject: $subject\n\n$text\n-----\n", FILE_APPEND | LOCK_EX) !== false;
        }

        $from = $this->config->str('mail.from');
        if ($from === '') {
            $from = 'no-reply@' . ($this->site->host() ?: 'localhost');
        }
        if (!self::isSafeAddress($from)) {
            error_log('[The Value] Correo: MAIL_FROM no es un correo válido.');
            return false;
        }
        $fromName = self::oneLine($this->config->str('mail.from_name', 'The Value'));

        // Preferimos SMTP si está configurado (en Hostinger es lo que funciona de verdad).
        if ($this->config->str('mail.smtp.host') !== '') {
            return $this->sendSmtp($to, $subject, $text, $from, $fromName);
        }

        // Respaldo: función mail() de PHP. En algunos hostings está deshabilitada:
        // en ese caso devolvemos false (error controlado), nunca un error 500.
        if (!function_exists('mail')) {
            error_log('[The Value] Correo: mail() no está disponible. Configura SMTP (MAIL_SMTP_*).');
            return false;
        }
        $headers = 'From: ' . self::encode($fromName) . ' <' . $from . ">\r\n"
            . "MIME-Version: 1.0\r\n"
            . "Content-Type: text/plain; charset=UTF-8\r\n"
            . 'Content-Transfer-Encoding: 8bit';
        try {
            return @mail($to, self::encode($subject), $text, $headers);
        } catch (\Throwable $e) {
            error_log('[The Value] Correo: mail() falló: ' . $e->getMessage());
            return false;
        }
    }

    /** Envío directo por SMTP (sin librerías). Devuelve false ante cualquier fallo, sin lanzar. */
    private function sendSmtp(string $to, string $subject, string $text, string $from, string $fromName): bool
    {
        try {
            $host = $this->config->str('mail.smtp.host');
            $port = $this->config->int('mail.smtp.port', 465);
            $user = $this->config->str('mail.smtp.user');
            $pass = $this->config->str('mail.smtp.pass');
            $secure = strtolower($this->config->str('mail.smtp.secure', 'ssl'));
            $ehlo = $this->site->host() ?: 'localhost';
            $timeout = 15;

            $ctx = stream_context_create(['ssl' => ['verify_peer' => true, 'verify_peer_name' => true, 'SNI_enabled' => true]]);
            $transport = $secure === 'ssl' ? 'ssl://' : 'tcp://';
            $errno = 0; $errstr = '';
            $fp = @stream_socket_client($transport . $host . ':' . $port, $errno, $errstr, $timeout, STREAM_CLIENT_CONNECT, $ctx);
            if (!$fp) {
                error_log('[The Value] SMTP: no se pudo conectar a ' . $host . ':' . $port . ' — ' . $errstr);
                return false;
            }
            stream_set_timeout($fp, $timeout);

            $read = static function () use ($fp): string {
                $out = '';
                while (($line = fgets($fp, 515)) !== false) {
                    $out .= $line;
                    if (strlen($line) < 4 || $line[3] === ' ') {
                        break;
                    }
                }
                return $out;
            };
            $code = static fn (string $r): int => (int) substr($r, 0, 3);
            $cmd = static function (string $c) use ($fp, $read): string {
                fwrite($fp, $c . "\r\n");
                return $read();
            };
            $fail = static function (string $why) use ($fp): bool {
                error_log('[The Value] SMTP: ' . $why);
                @fclose($fp);
                return false;
            };

            if ($code($read()) !== 220) {
                return $fail('el servidor no saludó (220).');
            }
            if ($code($cmd('EHLO ' . $ehlo)) !== 250) {
                return $fail('EHLO rechazado.');
            }
            if ($secure === 'tls') {
                if ($code($cmd('STARTTLS')) !== 220) {
                    return $fail('STARTTLS rechazado.');
                }
                if (!@stream_socket_enable_crypto($fp, true, STREAM_CRYPTO_METHOD_TLS_CLIENT)) {
                    return $fail('no se pudo cifrar la conexión (TLS).');
                }
                if ($code($cmd('EHLO ' . $ehlo)) !== 250) {
                    return $fail('EHLO tras TLS rechazado.');
                }
            }
            if ($user !== '') {
                if ($code($cmd('AUTH LOGIN')) !== 334) {
                    return $fail('AUTH LOGIN no admitido.');
                }
                if ($code($cmd(base64_encode($user))) !== 334) {
                    return $fail('usuario rechazado.');
                }
                if ($code($cmd(base64_encode($pass))) !== 235) {
                    return $fail('contraseña rechazada (revisa MAIL_SMTP_USER/PASS).');
                }
            }
            if ($code($cmd('MAIL FROM:<' . $from . '>')) !== 250) {
                return $fail('MAIL FROM rechazado (¿MAIL_FROM coincide con la cuenta SMTP?).');
            }
            $rcpt = $code($cmd('RCPT TO:<' . $to . '>'));
            if ($rcpt !== 250 && $rcpt !== 251) {
                return $fail('destinatario rechazado.');
            }
            if ($code($cmd('DATA')) !== 354) {
                return $fail('DATA rechazado.');
            }

            $message = 'From: ' . self::encode($fromName) . ' <' . $from . ">\r\n"
                . 'To: <' . $to . ">\r\n"
                . 'Subject: ' . self::encode($subject) . "\r\n"
                . 'Date: ' . date('r') . "\r\n"
                . 'Message-ID: <' . bin2hex(random_bytes(12)) . '@' . $ehlo . ">\r\n"
                . "MIME-Version: 1.0\r\n"
                . "Content-Type: text/plain; charset=UTF-8\r\n"
                . "Content-Transfer-Encoding: 8bit\r\n"
                . "\r\n"
                . $text;
            $message = preg_replace('/\r\n|\r|\n/', "\r\n", $message);
            $message = preg_replace('/^\./m', '..', $message);   // dot-stuffing SMTP
            fwrite($fp, $message . "\r\n.\r\n");
            if ($code($read()) !== 250) {
                return $fail('el servidor no aceptó el mensaje.');
            }
            $cmd('QUIT');
            @fclose($fp);
            return true;
        } catch (\Throwable $e) {
            error_log('[The Value] SMTP: excepción: ' . $e->getMessage());
            return false;
        }
    }

    private static function isSafeAddress(string $email): bool
    {
        return strpbrk($email, "\r\n\0") === false && filter_var($email, FILTER_VALIDATE_EMAIL) !== false;
    }

    private static function oneLine(string $s): string
    {
        return trim(str_replace(["\r", "\n", "\0"], ' ', $s));
    }

    private static function encode(string $s): string
    {
        return function_exists('mb_encode_mimeheader') ? mb_encode_mimeheader($s, 'UTF-8', 'B') : $s;
    }
}
