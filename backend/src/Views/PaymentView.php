<?php
declare(strict_types=1);

namespace TheValue\Views;

use TheValue\Support\Time;

/** Pagos hacia el navegador (sin la columna raw, que guarda datos internos del proveedor). */
final class PaymentView
{
    public static function forOwner(array $r): array
    {
        return [
            'provider' => $r['provider'], 'ref' => $r['ref'], 'plan' => $r['plan'],
            'amount' => $r['amount'] !== null ? (float) $r['amount'] : null,
            'currency' => $r['currency'], 'status' => $r['status'], 'createdAt' => Time::iso($r['created_at']),
        ];
    }

    public static function forAdmin(array $r): array
    {
        return [
            'id' => (int) $r['id'], 'userId' => $r['user_id'], 'email' => $r['user_email'] ?: $r['email'], 'name' => $r['user_name'],
        ] + self::forOwner($r);
    }
}
