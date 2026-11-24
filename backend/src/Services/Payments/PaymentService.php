<?php
declare(strict_types=1);

namespace TheValue\Services\Payments;

use TheValue\Models\User;
use TheValue\Models\WebhookEvent;
use TheValue\Services\PlanService;

/** Lógica común a los proveedores de pago. */
final class PaymentService
{
    public function __construct(private PlanService $plans, private User $users, private WebhookEvent $events)
    {
    }

    /** Elige el plan según lo que se pagó de verdad (no según lo que diga la URL). */
    public function planFromPayment(string $mode, ?float $amount, ?string $hint): string
    {
        $billing = $mode === 'subscription' ? 'monthly' : 'once';
        $all = $this->plans->all()['plans'];
        $candidates = array_keys(array_filter($all, fn (array $p): bool => $p['billing'] === $billing));
        if (count($candidates) === 1) {
            return $candidates[0];
        }
        if (!$candidates) {
            return $billing === 'monthly' ? 'basico' : 'pro';
        }
        if ($hint !== null && in_array($hint, $candidates, true)
            && ($amount === null || abs($all[$hint]['price'] - $amount) < 0.011)) {
            return $hint;
        }
        $best = $candidates[0];
        $bestDiff = INF;
        foreach ($candidates as $k) {
            $diff = abs($all[$k]['price'] - (float) $amount);
            if ($diff < $bestDiff) {
                [$best, $bestDiff] = [$k, $diff];
            }
        }
        return $best;
    }

    /** true la primera vez que llega un evento; false si es un reintento ya procesado. */
    public function firstTime(string $provider, string $eventId, string $type): bool
    {
        return $this->events->record($provider, $eventId, $type);
    }

    public function forget(string $provider, string $eventId): void
    {
        $this->events->forget($provider, $eventId);
    }

    public function userByRefOrEmail(mixed $ref, string $email): ?string
    {
        $r = PlanService::parseRef($ref);
        if ($r['uid'] && $this->users->find($r['uid'])) {
            return $r['uid'];
        }
        if ($email !== '') {
            $u = $this->users->findByEmail($email);
            if ($u) {
                return $u['id'];
            }
        }
        return null;
    }
}
