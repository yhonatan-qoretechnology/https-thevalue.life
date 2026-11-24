<?php
declare(strict_types=1);

namespace TheValue\Models;

/** Tabla tv_resets (enlaces de "recuperar contraseña"; se guarda el hash del token). */
final class PasswordReset extends Model
{
    public function create(string $tokenHash, string $userId, string $expiresAt): void
    {
        $this->db->query('INSERT INTO tv_resets (token_hash, user_id, expires_at, used) VALUES (?, ?, ?, 0)', [$tokenHash, $userId, $expiresAt]);
    }

    public function find(string $tokenHash): ?array
    {
        return $this->db->one('SELECT * FROM tv_resets WHERE token_hash = ?', [$tokenHash]);
    }

    public function markUsed(string $tokenHash): void
    {
        $this->db->query('UPDATE tv_resets SET used = 1 WHERE token_hash = ?', [$tokenHash]);
    }

    /** Un enlace nuevo anula los anteriores sin usar. */
    public function invalidateForUser(string $userId): void
    {
        $this->db->query('UPDATE tv_resets SET used = 1 WHERE user_id = ? AND used = 0', [$userId]);
    }

    public function deleteForUser(string $userId): void
    {
        $this->db->query('DELETE FROM tv_resets WHERE user_id = ?', [$userId]);
    }
}
