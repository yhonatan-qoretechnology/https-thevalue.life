<?php
declare(strict_types=1);

namespace TheValue\Models;

use TheValue\Support\Time;

/** Tabla tv_events: avisos ya procesados (Stripe, PayPal y WhatsApp reintentan). */
final class WebhookEvent extends Model
{
    /** Registra el evento. Devuelve false si ya estaba (duplicado). */
    public function record(string $provider, string $id, string $type): bool
    {
        if ($id === '') {
            return true;
        }
        try {
            $this->db->query(
                'INSERT INTO tv_events (provider, id, type, created_at) VALUES (?, ?, ?, ?)',
                [$provider, substr($id, 0, 160), substr($type, 0, 80), Time::now()]
            );
            return true;
        } catch (\PDOException $e) {
            return false;   // clave primaria repetida: ya se procesó
        }
    }

    /** Olvida un evento para que el reintento del proveedor lo vuelva a procesar. */
    public function forget(string $provider, string $id): void
    {
        $this->db->query('DELETE FROM tv_events WHERE provider = ? AND id = ?', [$provider, substr($id, 0, 160)]);
    }

    public function lastAt(string $provider): ?string
    {
        $v = $this->db->scalar('SELECT MAX(created_at) FROM tv_events WHERE provider = ?', [$provider]);
        return $v === null ? null : (string) $v;
    }
}
