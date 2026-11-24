<?php
declare(strict_types=1);

namespace TheValue\Models;

use TheValue\Support\Time;

/** Tabla tv_payments. Única por (proveedor, referencia): un pago no se aplica dos veces. */
final class Payment extends Model
{
    public function exists(string $provider, string $ref): bool
    {
        return (bool) $this->db->one('SELECT id FROM tv_payments WHERE provider = ? AND ref = ?', [$provider, $ref]);
    }

    public function create(?string $userId, ?string $email, string $provider, string $ref, string $plan, ?float $amount, ?string $currency, ?string $raw): void
    {
        $this->db->query(
            'INSERT INTO tv_payments (user_id, email, provider, ref, plan, amount, currency, status, raw, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)',
            [$userId, $email, $provider, $ref, $plan, $amount, $currency, 'paid', $raw, Time::now()]
        );
    }

    public function forUser(string $userId, int $limit = 50): array
    {
        return $this->db->all(
            'SELECT provider, ref, plan, amount, currency, status, created_at FROM tv_payments WHERE user_id = ? ORDER BY id DESC LIMIT ' . (int) $limit,
            [$userId]
        );
    }

    public function recentWithUsers(int $limit = 300): array
    {
        return $this->db->all(
            'SELECT p.id, p.user_id, p.email, p.provider, p.ref, p.plan, p.amount, p.currency, p.status, p.created_at,
                    u.email AS user_email, u.name AS user_name
             FROM tv_payments p LEFT JOIN tv_users u ON u.id = p.user_id
             ORDER BY p.id DESC LIMIT ' . (int) $limit
        );
    }

    public function detachUser(string $userId): void
    {
        $this->db->query('UPDATE tv_payments SET user_id = NULL WHERE user_id = ?', [$userId]);
    }

    public function countPaid(): int
    {
        return (int) $this->db->scalar("SELECT COUNT(*) FROM tv_payments WHERE status = 'paid'");
    }

    public function revenueByCurrency(): array
    {
        return $this->db->all("SELECT currency, SUM(amount) AS total, COUNT(*) AS n FROM tv_payments WHERE status = 'paid' AND provider <> 'demo' GROUP BY currency");
    }
}
