<?php
declare(strict_types=1);

namespace TheValue\Services\Payments;

use TheValue\Core\Config;
use TheValue\Core\HttpException;
use TheValue\Models\Subscription;
use TheValue\Models\User;
use TheValue\Services\HttpClient;
use TheValue\Services\PlanService;
use TheValue\Support\Json;
use TheValue\Support\Time;

/** Stripe: confirmar sesiones de Checkout y procesar webhooks firmados. */
final class StripeService
{
    private const SIGNATURE_TOLERANCE = 300;

    public function __construct(
        private Config $config,
        private HttpClient $http,
        private PaymentService $payments,
        private PlanService $plans,
        private Subscription $subscriptions,
        private User $users
    ) {
    }

    public function enabled(): bool
    {
        return $this->config->str('stripe.secret_key') !== '';
    }

    public function retrieveCheckoutSession(string $sessionId): array
    {
        if (!preg_match('/^cs_[A-Za-z0-9_]{1,250}$/', $sessionId)) {
            throw new HttpException(400, 'bad_session', 'Referencia de pago no válida.');
        }
        if (!$this->enabled()) {
            throw new HttpException(503, 'stripe_off', 'Stripe aún no está configurado en el servidor.');
        }
        $r = $this->api('GET', '/v1/checkout/sessions/' . rawurlencode($sessionId));
        if ($r['status'] !== 200 || !is_array($r['json'])) {
            throw new HttpException(502, 'stripe_error', 'No pudimos comprobar el pago con Stripe. Si se cobró, tendrás acceso en unos minutos.');
        }
        return $r['json'];
    }

    /** Verifica la cabecera Stripe-Signature (HMAC-SHA256 con tolerancia de 5 min contra repeticiones). */
    public function verifySignature(string $payload, string $header): bool
    {
        $secret = $this->config->str('stripe.webhook_secret');
        if ($secret === '') {
            return false;
        }
        $timestamp = null;
        $signatures = [];
        foreach (explode(',', $header) as $part) {
            $kv = explode('=', trim($part), 2);
            if (count($kv) !== 2) {
                continue;
            }
            if ($kv[0] === 't') {
                $timestamp = $kv[1];
            } elseif ($kv[0] === 'v1') {
                $signatures[] = $kv[1];
            }
        }
        if ($timestamp === null || !ctype_digit($timestamp) || !$signatures) {
            return false;
        }
        if (abs(time() - (int) $timestamp) > self::SIGNATURE_TOLERANCE) {
            return false;
        }
        $expected = hash_hmac('sha256', $timestamp . '.' . $payload, $secret);
        foreach ($signatures as $sig) {
            if (hash_equals($expected, $sig)) {
                return true;
            }
        }
        return false;
    }

    /** @return array{paid:bool,uid?:?string,plan?:string,granted?:bool} */
    public function applyCheckoutSession(array $s): array
    {
        $paid = ($s['status'] ?? '') === 'complete' && in_array($s['payment_status'] ?? '', ['paid', 'no_payment_required'], true);
        if (!$paid) {
            return ['paid' => false];
        }
        $email = strtolower((string) ($s['customer_details']['email'] ?? ($s['customer_email'] ?? '')));
        $clientRef = $s['client_reference_id'] ?? '';
        $ref = PlanService::parseRef($clientRef);
        $uid = $this->payments->userByRefOrEmail($clientRef, $email);
        $mode = (string) ($s['mode'] ?? 'payment');
        $amount = isset($s['amount_total']) ? ((int) $s['amount_total']) / 100 : null;
        $plan = $this->payments->planFromPayment($mode, $amount, $ref['plan']);

        $sub = $s['subscription'] ?? null;
        $subId = is_string($sub) ? $sub : (is_array($sub) ? (string) ($sub['id'] ?? '') : '');
        $until = null;
        if ($mode === 'subscription') {
            $until = Time::dt(time() + 32 * 86400);
            if ($subId !== '') {
                $this->plans->saveSubscription($subId, 'stripe', $uid, $plan, 'active', $until);
            }
        }
        $granted = $this->plans->grant($uid, $plan, 'stripe', (string) $s['id'], $amount, strtoupper((string) ($s['currency'] ?? 'eur')),
            Json::encode(['mode' => $mode, 'customer' => $s['customer'] ?? null, 'subscription' => $subId ?: null, 'email' => $email]),
            $until, $email ?: null);
        return ['paid' => true, 'uid' => $uid, 'plan' => $plan, 'granted' => $granted];
    }

    public function handleEvent(array $event): void
    {
        $obj = $event['data']['object'] ?? [];
        if (!is_array($obj)) {
            return;
        }
        switch ($event['type'] ?? '') {
            case 'checkout.session.completed':
            case 'checkout.session.async_payment_succeeded':
                $this->applyCheckoutSession($obj);
                break;
            case 'invoice.paid':
            case 'invoice.payment_succeeded':
                $this->applyInvoice($obj, (string) ($event['id'] ?? ''));
                break;
            case 'customer.subscription.deleted':
                $row = $this->subscriptions->find((string) ($obj['id'] ?? ''));
                if ($row) {
                    $this->plans->saveSubscription($row['sub_id'], 'stripe', null, $row['plan'], 'canceled', Time::now());
                    if ($row['user_id']) {
                        $this->users->endPlan($row['user_id'], $row['plan'], true);
                    }
                }
                break;
        }
    }

    private function applyInvoice(array $invoice, string $eventId): void
    {
        $sub = $invoice['subscription'] ?? ($invoice['parent']['subscription_details']['subscription'] ?? null);
        if (is_array($sub)) {
            $sub = $sub['id'] ?? null;
        }
        if (!is_string($sub) || $sub === '') {
            return;
        }
        $row = $this->subscriptions->find($sub);
        $end = $invoice['lines']['data'][0]['period']['end'] ?? ($invoice['period_end'] ?? null);
        $until = $end ? Time::dt((int) $end + 86400) : Time::dt(time() + 32 * 86400);
        $email = strtolower((string) ($invoice['customer_email'] ?? ''));
        $amount = isset($invoice['amount_paid']) ? $invoice['amount_paid'] / 100 : null;
        $uid = $row ? $row['user_id'] : $this->payments->userByRefOrEmail('', $email);
        $plan = $row ? $row['plan'] : $this->payments->planFromPayment('subscription', $amount, null);
        $this->plans->saveSubscription($sub, 'stripe', $uid, $plan, 'active', $until);
        $this->plans->grant($uid, $plan, 'stripe', (string) ($invoice['id'] ?? $eventId), $amount,
            strtoupper((string) ($invoice['currency'] ?? 'eur')), Json::encode(['subscription' => $sub, 'invoice' => $invoice['id'] ?? null]),
            $until, $email ?: null);
    }

    private function api(string $method, string $path, ?array $params = null): array
    {
        $base = rtrim($this->config->str('stripe.api_base', 'https://api.stripe.com'), '/');
        return $this->http->request($method, $base . $path, ['Authorization: Bearer ' . $this->config->str('stripe.secret_key')],
            $params ? http_build_query($params) : null);
    }
}
