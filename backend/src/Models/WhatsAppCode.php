<?php
declare(strict_types=1);

namespace TheValue\Models;

use TheValue\Support\Time;

/** Tabla tv_wa_codes: códigos VALUE-XXXXXX para conectar WhatsApp (caducan a los 15 min). */
final class WhatsAppCode extends Model
{
    public function exists(string $code): bool
    {
        return (bool) $this->db->one('SELECT code FROM tv_wa_codes WHERE code = ?', [$code]);
    }

    public function find(string $code): ?array
    {
        return $this->db->one('SELECT * FROM tv_wa_codes WHERE code = ?', [$code]);
    }

    /** Sustituye el código anterior del usuario y limpia los caducados. */
    public function replaceForUser(string $code, string $userId, string $tz, string $expiresAt): void
    {
        $this->db->query('DELETE FROM tv_wa_codes WHERE user_id = ? OR expires_at < ?', [$userId, Time::now()]);
        $this->db->query('INSERT INTO tv_wa_codes (code, user_id, tz, expires_at) VALUES (?, ?, ?, ?)', [$code, $userId, $tz, $expiresAt]);
    }

    public function deleteForUser(string $userId): void
    {
        $this->db->query('DELETE FROM tv_wa_codes WHERE user_id = ?', [$userId]);
    }
}
