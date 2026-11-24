<?php
declare(strict_types=1);

namespace TheValue\Models;

/** Tabla tv_rate: contadores del límite de intentos. */
final class RateBucket extends Model
{
    public function find(string $key): ?array
    {
        return $this->db->one('SELECT n, reset_at FROM tv_rate WHERE k = ?', [$key]);
    }

    public function restart(string $key, int $resetAt): void
    {
        $this->db->query('DELETE FROM tv_rate WHERE k = ?', [$key]);
        try {
            $this->db->query('INSERT INTO tv_rate (k, n, reset_at) VALUES (?, 1, ?)', [$key, $resetAt]);
        } catch (\PDOException $e) {
            // Otra petición simultánea lo creó: basta con contar este intento.
            $this->increment($key);
        }
    }

    public function increment(string $key): void
    {
        $this->db->query('UPDATE tv_rate SET n = n + 1 WHERE k = ?', [$key]);
    }

    public function delete(string $key): void
    {
        $this->db->query('DELETE FROM tv_rate WHERE k = ?', [$key]);
    }

    public function purgeOlderThan(int $timestamp): void
    {
        $this->db->query('DELETE FROM tv_rate WHERE reset_at < ?', [$timestamp]);
    }
}
