<?php
declare(strict_types=1);

namespace TheValue\Models;

/**
 * Códigos de verificación del registro, ANTES de que exista la cuenta.
 * Viven en tv_meta con la clave signup:<sha256(correo)>, así que no hace falta una tabla nueva.
 */
final class SignupCode extends Model
{
    private const PREFIX = 'signup:';

    private function key(string $email): string
    {
        return self::PREFIX . hash('sha256', strtolower(trim($email)));
    }

    /** @return array<string,mixed>|null */
    public function get(string $email): ?array
    {
        $v = $this->db->scalar('SELECT v FROM tv_meta WHERE k = ?', [$this->key($email)]);
        if (!is_string($v) || $v === '') {
            return null;
        }
        $data = json_decode($v, true);
        return is_array($data) ? $data : null;
    }

    /** @param array<string,mixed> $data */
    public function put(string $email, array $data): void
    {
        $k = $this->key($email);
        $v = json_encode($data, JSON_UNESCAPED_UNICODE);
        if ($this->db->one('SELECT v FROM tv_meta WHERE k = ?', [$k])) {
            $this->db->query('UPDATE tv_meta SET v = ? WHERE k = ?', [$v, $k]);
        } else {
            $this->db->query('INSERT INTO tv_meta (k, v) VALUES (?, ?)', [$k, $v]);
        }
    }

    public function delete(string $email): void
    {
        $this->db->query('DELETE FROM tv_meta WHERE k = ?', [$this->key($email)]);
    }

    /** Borra los códigos ya caducados (barrido ocasional, para no dejar basura en tv_meta). */
    public function purgeExpired(int $now): void
    {
        foreach ($this->db->all('SELECT k, v FROM tv_meta WHERE k LIKE ?', [self::PREFIX . '%']) as $row) {
            $d = json_decode((string) $row['v'], true);
            if (!is_array($d) || (int) ($d['exp'] ?? 0) < $now) {
                $this->db->query('DELETE FROM tv_meta WHERE k = ?', [$row['k']]);
            }
        }
    }
}
