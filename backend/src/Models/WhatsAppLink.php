<?php
declare(strict_types=1);

namespace TheValue\Models;

use TheValue\Support\Time;

/** Tabla tv_wa_links: número de WhatsApp ↔ cuenta. */
final class WhatsAppLink extends Model
{
    public function findByUser(string $userId): ?array
    {
        return $this->db->one('SELECT * FROM tv_wa_links WHERE user_id = ?', [$userId]);
    }

    public function findByPhone(string $waId): ?array
    {
        return $this->db->one('SELECT * FROM tv_wa_links WHERE wa_id = ?', [$waId]);
    }

    /** Une el número a la cuenta (quita uniones previas de ese número o de esa cuenta). */
    public function link(string $waId, string $userId, string $tz): void
    {
        $this->db->query('DELETE FROM tv_wa_links WHERE wa_id = ? OR user_id = ?', [$waId, $userId]);
        $this->db->query('INSERT INTO tv_wa_links (wa_id, user_id, tz, linked_at, last_at) VALUES (?, ?, ?, ?, ?)', [$waId, $userId, $tz, Time::now(), null]);
    }

    public function unlinkUser(string $userId): void
    {
        $this->db->query('DELETE FROM tv_wa_links WHERE user_id = ?', [$userId]);
    }

    public function unlinkPhone(string $waId): void
    {
        $this->db->query('DELETE FROM tv_wa_links WHERE wa_id = ?', [$waId]);
    }

    public function touch(string $waId): void
    {
        $this->db->query('UPDATE tv_wa_links SET last_at = ? WHERE wa_id = ?', [Time::now(), $waId]);
    }

    public function count(): int
    {
        return (int) $this->db->scalar('SELECT COUNT(*) FROM tv_wa_links');
    }
}
