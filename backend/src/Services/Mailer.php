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
        $name = self::encode(self::oneLine($this->config->str('mail.from_name', 'The Value')));
        $headers = 'From: ' . $name . ' <' . $from . ">\r\n"
            . "MIME-Version: 1.0\r\n"
            . "Content-Type: text/plain; charset=UTF-8\r\n"
            . 'Content-Transfer-Encoding: 8bit';
        return @mail($to, self::encode($subject), $text, $headers);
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
