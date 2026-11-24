<?php
declare(strict_types=1);

namespace TheValue\Services;

use TheValue\Core\Config;
use TheValue\Core\Database;
use TheValue\Models\Document;
use TheValue\Models\Payment;
use TheValue\Models\Subscription;
use TheValue\Models\User;
use TheValue\Support\Time;

/** Planes, prueba gratuita, membresía y concesión de acceso tras un pago. */
final class PlanService
{
    public const PAID_PLANS = ['pro', 'basico'];

    private ?array $cache = null;

    public function __construct(
        private Config $config,
        private Database $db,
        private Document $documents,
        private User $users,
        private Payment $payments,
        private Subscription $subscriptions
    ) {
    }

    /** Valores por defecto. El administrador los cambia en la app (documento cms/plans). */
    private function defaults(): array
    {
        return [
            'currency' => 'EUR',
            'trial' => ['active' => true, 'days' => $this->config->int('trial_days_default', 10)],
            'plans' => [
                'pro' => ['name' => 'Pro', 'label' => 'Programa completo', 'price' => 64.44, 'regular' => 107.40,
                          'billing' => 'once', 'durationDays' => 0, 'stripeLink' => '', 'paypalPlanId' => ''],
                'basico' => ['name' => 'Básico', 'label' => 'Plan mensual', 'price' => 9.99, 'regular' => null,
                             'billing' => 'monthly', 'durationDays' => 31, 'stripeLink' => '', 'paypalPlanId' => ''],
            ],
            'basicAccess' => null,
        ];
    }

    public function all(): array
    {
        if ($this->cache !== null) {
            return $this->cache;
        }
        $p = $this->defaults();
        $d = $this->documents->get('cms/plans');
        if (is_array($d)) {
            if (isset($d['currency']) && is_string($d['currency'])) {
                $p['currency'] = strtoupper(substr($d['currency'], 0, 3));
            }
            if (isset($d['trial']) && is_array($d['trial'])) {
                $p['trial'] = array_merge($p['trial'], $d['trial']);
            }
            if (isset($d['plans']) && is_array($d['plans'])) {
                foreach (self::PAID_PLANS as $k) {
                    if (isset($d['plans'][$k]) && is_array($d['plans'][$k])) {
                        $p['plans'][$k] = array_merge($p['plans'][$k], $d['plans'][$k]);
                    }
                }
            }
            if (array_key_exists('basicAccess', $d)) {
                $p['basicAccess'] = $d['basicAccess'];
            }
        }
        $p['trial']['days'] = max(0, min(365, (int) $p['trial']['days']));
        $p['trial']['active'] = (bool) $p['trial']['active'];
        foreach ($p['plans'] as $k => $plan) {
            $p['plans'][$k]['price'] = round((float) $plan['price'], 2);
            $p['plans'][$k]['billing'] = ($plan['billing'] === 'monthly') ? 'monthly' : 'once';
            $p['plans'][$k]['durationDays'] = max(0, (int) $plan['durationDays']);
            $p['plans'][$k]['stripeLink'] = is_string($plan['stripeLink']) ? $plan['stripeLink'] : '';
            $p['plans'][$k]['paypalPlanId'] = is_string($plan['paypalPlanId']) ? $plan['paypalPlanId'] : '';
        }
        return $this->cache = $p;
    }

    public function plan(string $key): ?array
    {
        return $this->all()['plans'][$key] ?? null;
    }

    public function currency(): string
    {
        return $this->all()['currency'];
    }

    public function trialForNewUser(): ?string
    {
        $t = $this->all()['trial'];
        return ($t['active'] && $t['days'] > 0) ? Time::dt(time() + $t['days'] * 86400) : null;
    }

    /** Plan efectivo: admin → todo; pago Pro → Pro; prueba activa → Pro; pago Básico → Básico; si no, ninguno. */
    public function membership(array $u): array
    {
        $now = time();
        $planUntil = $u['plan_until'] ?? null;
        $paid = in_array($u['plan'], self::PAID_PLANS, true) && (!$planUntil || Time::ts($planUntil) > $now);
        $trialTs = Time::ts($u['trial_until'] ?? null);
        $trial = $trialTs > $now;

        if ($u['role'] === 'admin') {
            [$plan, $source] = ['pro', 'admin'];
        } elseif ($paid && $u['plan'] === 'pro') {
            [$plan, $source] = ['pro', 'paid'];
        } elseif ($trial) {
            [$plan, $source] = ['pro', 'trial'];
        } elseif ($paid) {
            [$plan, $source] = [$u['plan'], 'paid'];
        } else {
            [$plan, $source] = ['none', 'none'];
        }
        return [
            'plan' => $plan, 'source' => $source,
            'paidPlan' => $paid ? $u['plan'] : null,
            'planUntil' => $paid ? Time::iso($planUntil) : null,
            'trialUntil' => Time::iso($u['trial_until'] ?? null),
            'trialDaysLeft' => $trial ? (int) ceil(($trialTs - $now) / 86400) : 0,
            'trialUsed' => (bool) ($u['trial_until'] ?? null),
        ];
    }

    /* ---------- Referencia que viaja con el pago: "<idUsuario>__<plan>" ---------- */

    public static function makeRef(string $userId, string $plan): string
    {
        return $userId . '__' . $plan;
    }

    /** @return array{uid:?string,plan:?string} */
    public static function parseRef(mixed $ref): array
    {
        if (!is_string($ref) || !preg_match('/^(u_[a-f0-9]{24})(?:__(pro|basico))?$/', $ref, $m)) {
            return ['uid' => null, 'plan' => null];
        }
        return ['uid' => $m[1], 'plan' => $m[2] ?? null];
    }

    /** Da acceso tras un pago confirmado. Idempotente por (proveedor, referencia). */
    public function grant(?string $userId, string $plan, string $provider, string $ref, ?float $amount, ?string $currency,
                          ?string $raw, ?string $until = null, ?string $email = null): bool
    {
        if (!in_array($plan, self::PAID_PLANS, true)) {
            return false;
        }
        return (bool) $this->db->transaction(function () use ($userId, $plan, $provider, $ref, $amount, $currency, $raw, $until, $email): bool {
            if ($this->payments->exists($provider, $ref)) {
                return false;
            }
            $this->payments->create($userId, $email, $provider, $ref, $plan, $amount, $currency, $raw);
            $u = $userId ? $this->users->findForUpdate($userId) : null;
            if (!$u) {
                return true;
            }
            if ($until === null) {
                $until = $this->extendUntil($u, $plan);
            }
            $lifetimePro = ($u['plan'] === 'pro' && !$u['plan_until']);
            $activePro = ($u['plan'] === 'pro' && ($lifetimePro || Time::ts($u['plan_until']) > time()));
            if ($plan === 'basico' && $activePro) {
                return true;   // no bajar a Básico a quien ya tiene Pro
            }
            $this->users->update($userId, ['plan' => $plan, 'plan_until' => $until]);
            return true;
        });
    }

    private function extendUntil(array $u, string $plan): ?string
    {
        $P = $this->plan($plan);
        $days = (int) $P['durationDays'];
        if ($P['billing'] === 'monthly' && $days <= 0) {
            $days = 31;
        }
        if ($days <= 0) {
            return null;   // pago único: para siempre
        }
        $base = time();
        if ($u['plan'] === $plan && $u['plan_until'] && Time::ts($u['plan_until']) > $base) {
            $base = Time::ts($u['plan_until']);
        }
        return Time::dt($base + $days * 86400);
    }

    public function saveSubscription(string $subId, string $provider, ?string $userId, string $plan, string $status, ?string $until): void
    {
        $this->subscriptions->save($subId, $provider, $userId, $plan, $status, $until);
    }

    /** Pagos simulados: solo si están activados y no hay ninguna clave real. */
    public function demoPaymentsEnabled(): bool
    {
        return $this->config->bool('demo_payments')
            && $this->config->str('stripe.secret_key') === ''
            && $this->config->str('paypal.secret') === '';
    }
}
