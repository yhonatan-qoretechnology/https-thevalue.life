<?php
declare(strict_types=1);

namespace TheValue\Models;

/** Tabla tv_exp_ledger: libro de EXP. Cada transacción es única por (usuario, clave). */
final class ExpLedger extends Model
{
    public function has(string $userId, string $key): bool
    {
        return (bool) $this->db->one('SELECT id FROM tv_exp_ledger WHERE user_id = ? AND k = ?', [$userId, $key]);
    }

    public function insert(string $userId, array $row): void
    {
        $this->db->query(
            'INSERT INTO tv_exp_ledger (user_id, k, action, dim, exp, day, week, pkey, ref, capped, status, label, created_ms)
             VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)',
            [$userId, $row['k'], $row['action'], $row['dim'], $row['exp'], $row['day'], $row['week'], $row['pkey'], $row['ref'],
             $row['capped'] ? 1 : 0, $row['status'], $row['label'], $row['created_ms']]
        );
    }

    public function countInPeriod(string $userId, string $action, string $periodKey): int
    {
        return (int) $this->db->scalar('SELECT COUNT(*) FROM tv_exp_ledger WHERE user_id = ? AND action = ? AND pkey = ?', [$userId, $action, $periodKey]);
    }

    /** EXP ya ganados esta semana en una dimensión (solo los que cuentan para el techo). */
    public function weeklyCapped(string $userId, string $dim, string $week): int
    {
        return (int) $this->db->scalar(
            "SELECT COALESCE(SUM(exp), 0) FROM tv_exp_ledger WHERE user_id = ? AND dim = ? AND week = ? AND capped = 1 AND status <> 'void'",
            [$userId, $dim, $week]
        );
    }

    /** Acciones recientes (no únicas, de ayer u hoy) en el último intervalo. */
    public function recentCount(string $userId, int $sinceMs, string $fromDay): int
    {
        return (int) $this->db->scalar(
            "SELECT COUNT(*) FROM tv_exp_ledger WHERE user_id = ? AND created_ms > ? AND pkey <> 'once' AND day >= ?",
            [$userId, $sinceMs, $fromDay]
        );
    }

    /** @return array<string,int> EXP válidos por dimensión */
    public function totalsByDim(string $userId): array
    {
        $out = [];
        foreach ($this->db->all("SELECT dim, SUM(exp) AS s FROM tv_exp_ledger WHERE user_id = ? AND status = 'valid' GROUP BY dim", [$userId]) as $r) {
            $out[(string) $r['dim']] = (int) $r['s'];
        }
        return $out;
    }

    public function pendingReview(int $limit = 300): array
    {
        return $this->db->all(
            "SELECT l.id, l.user_id, u.email, l.k, l.action, l.dim, l.exp, l.day, l.label, l.status, l.created_ms
             FROM tv_exp_ledger l LEFT JOIN tv_users u ON u.id = l.user_id
             WHERE l.status = 'review' ORDER BY l.created_ms DESC LIMIT " . (int) $limit
        );
    }

    public function find(int $id): ?array
    {
        return $this->db->one('SELECT id, user_id, k FROM tv_exp_ledger WHERE id = ?', [$id]);
    }

    public function setStatus(int $id, string $status): void
    {
        $this->db->query('UPDATE tv_exp_ledger SET status = ? WHERE id = ?', [$status, $id]);
    }

    public function deleteForUser(string $userId): void
    {
        $this->db->query('DELETE FROM tv_exp_ledger WHERE user_id = ?', [$userId]);
    }
}
