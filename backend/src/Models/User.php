<?php
declare(strict_types=1);

namespace TheValue\Models;

use TheValue\Support\Ids;
use TheValue\Support\Json;
use TheValue\Support\Str;
use TheValue\Support\Time;

/** Tabla tv_users. */
final class User extends Model
{
    /** Columnas que se pueden cambiar con update(): los nombres nunca vienen del cliente. */
    private const WRITABLE = ['email', 'pass_hash', 'name', 'username', 'role', 'plan', 'plan_until',
        'trial_until', 'status', 'color', 'profile', 'last_login'];

    public function find(string $id): ?array
    {
        return $id === '' ? null : $this->db->one('SELECT * FROM tv_users WHERE id = ?', [$id]);
    }

    public function findByEmail(string $email): ?array
    {
        return $email === '' ? null : $this->db->one('SELECT * FROM tv_users WHERE email = ?', [strtolower($email)]);
    }

    public function emailTaken(string $email, string $exceptId = ''): bool
    {
        return (bool) $this->db->one('SELECT id FROM tv_users WHERE email = ? AND id <> ?', [strtolower($email), $exceptId]);
    }

    public function usernameTaken(string $username, string $exceptId = ''): bool
    {
        return (bool) $this->db->one('SELECT id FROM tv_users WHERE LOWER(username) = ? AND id <> ?', [$username, $exceptId]);
    }

    public function hasAdmin(): bool
    {
        return (bool) $this->db->one("SELECT id FROM tv_users WHERE role = 'admin' LIMIT 1");
    }

    public function create(string $email, string $passHash, string $name, string $role, ?string $trialUntil, array $profile): string
    {
        $id = Ids::make('u');
        $this->db->query(
            'INSERT INTO tv_users (id, email, pass_hash, name, username, role, plan, plan_until, trial_until, status, color, profile, created_at, last_login)
             VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)',
            [$id, strtolower(trim($email)), $passHash, $name, null, $role, 'none', null, $trialUntil, 'active',
             Ids::color($id), Json::encode((object) $profile), Time::now(), null]
        );
        return $id;
    }

    /** @param array<string,mixed> $fields columna => valor */
    public function update(string $id, array $fields): void
    {
        $set = [];
        $params = [];
        foreach ($fields as $col => $value) {
            if (!in_array($col, self::WRITABLE, true)) {
                throw new \InvalidArgumentException('Columna no permitida: ' . $col);
            }
            $set[] = $col . ' = ?';
            $params[] = $value;
        }
        if (!$set) {
            return;
        }
        $params[] = $id;
        $this->db->query('UPDATE tv_users SET ' . implode(', ', $set) . ' WHERE id = ?', $params);
    }

    public function delete(string $id): void
    {
        $this->db->query('DELETE FROM tv_users WHERE id = ?', [$id]);
    }

    /* ---------- Perfil (JSON en la columna profile) ---------- */

    public function profile(array $user): array
    {
        return Json::toArray((string) ($user['profile'] ?? '')) ?? [];
    }

    public function patchProfile(string $id, array $patch): void
    {
        $row = $this->db->one('SELECT profile FROM tv_users WHERE id = ?', [$id]);
        if (!$row) {
            return;
        }
        $profile = array_merge($this->profile($row), $patch);
        $this->update($id, ['profile' => Json::encode((object) $profile)]);
    }

    /* ---------- Comunidad ---------- */

    /** Nombre, color y perfil (para la foto) de varios usuarios. Nunca el correo. */
    public function publicProfiles(array $ids): array
    {
        if (!$ids) {
            return [];
        }
        $marks = implode(',', array_fill(0, count($ids), '?'));
        return $this->db->all('SELECT id, name, color, profile FROM tv_users WHERE id IN (' . $marks . ')', $ids);
    }

    /**
     * Miembros activos que eligieron aparecer en el mapa. Se recorren fila a fila (generador):
     * cada perfil puede llevar una foto de hasta 300 KB y no se cargan todos a la vez en memoria.
     * @return \Generator<array>
     */
    public function withZone(int $limit = 5000): \Generator
    {
        $st = $this->db->query(
            "SELECT id, name, color, profile FROM tv_users WHERE status = 'active' AND profile LIKE ? ESCAPE '!' LIMIT " . (int) $limit,
            ['%"zone":{%']
        );
        while ($row = $st->fetch()) {
            yield $row;
        }
    }

    public function search(string $q, string $exceptId, int $limit = 20): array
    {
        $like = '%' . Str::likeEscape($q) . '%';
        return $this->db->all(
            "SELECT id, name, color, profile FROM tv_users
             WHERE status = 'active' AND id <> ? AND (name LIKE ? ESCAPE '!' OR username LIKE ? ESCAPE '!')
             ORDER BY name LIMIT " . max(1, min(100, $limit)),
            [$exceptId, $like, $like]
        );
    }

    /* ---------- Administración ---------- */

    /** @return array{0:int,1:array} total y filas de la página */
    public function paginate(string $q, int $page, int $perPage): array
    {
        $where = '';
        $params = [];
        if ($q !== '') {
            $like = '%' . Str::likeEscape(Str::lower($q)) . '%';
            $where = " WHERE (LOWER(email) LIKE ? ESCAPE '!' OR LOWER(name) LIKE ? ESCAPE '!')";
            $params = [$like, $like];
        }
        $total = (int) $this->db->scalar('SELECT COUNT(*) FROM tv_users' . $where, $params);
        $offset = (max(1, $page) - 1) * $perPage;
        $rows = $this->db->all('SELECT * FROM tv_users' . $where . ' ORDER BY created_at DESC LIMIT ' . (int) $perPage . ' OFFSET ' . (int) $offset, $params);
        return [$total, $rows];
    }

    public function stats(): array
    {
        $now = Time::now();
        $since30 = Time::dt(time() - 30 * 86400);
        $count = fn (string $sql, array $p = []): int => (int) $this->db->scalar($sql, $p);
        return [
            'users' => $count('SELECT COUNT(*) FROM tv_users'),
            'new30' => $count('SELECT COUNT(*) FROM tv_users WHERE created_at >= ?', [$since30]),
            'active30' => $count('SELECT COUNT(*) FROM tv_users WHERE last_login >= ?', [$since30]),
            'trials' => $count("SELECT COUNT(*) FROM tv_users WHERE role <> 'admin' AND trial_until > ? AND NOT (plan IN ('pro','basico') AND (plan_until IS NULL OR plan_until > ?))", [$now, $now]),
            'pro' => $count("SELECT COUNT(*) FROM tv_users WHERE plan = 'pro' AND (plan_until IS NULL OR plan_until > ?)", [$now]),
            'basico' => $count("SELECT COUNT(*) FROM tv_users WHERE plan = 'basico' AND (plan_until IS NULL OR plan_until > ?)", [$now]),
        ];
    }

    /** Cierra el plan (fin de suscripción) si sigue vigente. */
    public function endPlan(string $id, string $plan, bool $onlyIfActive): void
    {
        $now = Time::now();
        if ($onlyIfActive) {
            $this->db->query('UPDATE tv_users SET plan_until = ? WHERE id = ? AND plan = ? AND (plan_until IS NULL OR plan_until > ?)', [$now, $id, $plan, $now]);
        } else {
            $this->db->query('UPDATE tv_users SET plan_until = ? WHERE id = ? AND plan = ?', [$now, $id, $plan]);
        }
    }

    public function findForUpdate(string $id): ?array
    {
        return $this->db->one('SELECT * FROM tv_users WHERE id = ?' . $this->db->forUpdate(), [$id]);
    }
}
