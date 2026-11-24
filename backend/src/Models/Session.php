<?php
declare(strict_types=1);

namespace TheValue\Models;

use TheValue\Support\Time;

/** Tabla tv_sessions. Solo se guarda el SHA-256 del token: si se filtra la tabla, no sirve para entrar. */
final class Session extends Model
{
    public function create(string $tokenHash, string $userId, string $expiresAt, string $ip, string $userAgent): void
    {
        $now = Time::now();
        $this->db->query(
            'INSERT INTO tv_sessions (token_hash, user_id, created_at, expires_at, last_seen, ip, ua) VALUES (?, ?, ?, ?, ?, ?, ?)',
            [$tokenHash, $userId, $now, $expiresAt, $now, $ip, $userAgent]
        );
    }

    public function find(string $tokenHash): ?array
    {
        return $this->db->one('SELECT * FROM tv_sessions WHERE token_hash = ?', [$tokenHash]);
    }

    public function touch(string $tokenHash): void
    {
        $this->db->query('UPDATE tv_sessions SET last_seen = ? WHERE token_hash = ?', [Time::now(), $tokenHash]);
    }

    public function delete(string $tokenHash): void
    {
        $this->db->query('DELETE FROM tv_sessions WHERE token_hash = ?', [$tokenHash]);
    }

    public function deleteForUser(string $userId): void
    {
        $this->db->query('DELETE FROM tv_sessions WHERE user_id = ?', [$userId]);
    }

    public function deleteOthers(string $userId, string $keepHash): void
    {
        $this->db->query('DELETE FROM tv_sessions WHERE user_id = ? AND token_hash <> ?', [$userId, $keepHash]);
    }

    public function purgeExpired(): void
    {
        $this->db->query('DELETE FROM tv_sessions WHERE expires_at < ?', [Time::now()]);
    }
}
