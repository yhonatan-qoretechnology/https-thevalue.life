<?php
declare(strict_types=1);

namespace TheValue\Models;

use TheValue\Support\Time;

/** Tabla tv_subs (suscripciones de Stripe y PayPal). */
final class Subscription extends Model
{
    public function find(string $subId): ?array
    {
        return $subId === '' ? null : $this->db->one('SELECT * FROM tv_subs WHERE sub_id = ?', [$subId]);
    }

    public function save(string $subId, string $provider, ?string $userId, string $plan, string $status, ?string $validUntil): void
    {
        $now = Time::now();
        if ($this->find($subId)) {
            $this->db->query(
                'UPDATE tv_subs SET status = ?, valid_until = COALESCE(?, valid_until), user_id = COALESCE(?, user_id), updated_at = ? WHERE sub_id = ?',
                [$status, $validUntil, $userId, $now, $subId]
            );
            return;
        }
        $this->db->query(
            'INSERT INTO tv_subs (sub_id, provider, user_id, plan, status, valid_until, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?)',
            [$subId, $provider, $userId, $plan, $status, $validUntil, $now]
        );
    }
}
