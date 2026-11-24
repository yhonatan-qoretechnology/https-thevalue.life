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

/** PayPal: órdenes creadas y cobradas en el servidor, suscripciones y webhooks verificados por PayPal. */
final class PayPalService
{
    private ?string $accessToken = null;

    public function __construct(
        private Config $config,
        private HttpClient $http,
        private PaymentService $payments,
        private PlanService $plans,
        private Subscription $subscriptions,
        private User $users
    ) {
    }

    public function ready(): bool
    {
        return $this->config->str('paypal.client_id') !== '' && $this->config->str('paypal.secret') !== '';
    }

    public function assertReady(): void
    {
        if (!$this->ready()) {
            throw new HttpException(503, 'paypal_off', 'PayPal aún no está configurado en el servidor.');
        }
    }

    /** Crea la orden de pago único con el precio del servidor (nunca el que mande el navegador). */
    public function createOrder(string $userId, string $planKey): string
    {
        $this->assertReady();
        $P = $this->plans->plan($planKey);
        if (!$P || $P['billing'] !== 'once') {
            throw new HttpException(400, 'bad_plan', 'Ese plan no se paga con un pago único.');
        }
        $r = $this->api('POST', '/v2/checkout/orders', [
            'intent' => 'CAPTURE',
            'purchase_units' => [[
                'reference_id' => $planKey,
                'custom_id' => PlanService::makeRef($userId, $planKey),
                'description' => 'The Value · ' . $P['name'] . ' (' . $P['label'] . ')',
                'amount' => ['currency_code' => $this->plans->currency(), 'value' => number_format((float) $P['price'], 2, '.', '')],
            ]],
        ]);
        if (!in_array($r['status'], [200, 201], true) || empty($r['json']['id'])) {
            throw new HttpException(502, 'paypal_error', 'PayPal no pudo crear la orden.');
        }
        return (string) $r['json']['id'];
    }

    /** @return array{plan:string,ref:string} */
    public function captureOrder(string $orderId, string $userId): array
    {
        $this->assertReady();
        if (!preg_match('/^[A-Z0-9]{8,40}$/', $orderId)) {
            throw new HttpException(400, 'bad_order', 'Orden no válida.');
        }
        $r = $this->api('POST', '/v2/checkout/orders/' . $orderId . '/capture', new \stdClass());
        if (!in_array($r['status'], [200, 201], true)) {
            if (($r['json']['details'][0]['issue'] ?? '') !== 'ORDER_ALREADY_CAPTURED') {
                throw new HttpException(502, 'paypal_error', 'PayPal no pudo completar el pago.');
            }
            $r = $this->api('GET', '/v2/checkout/orders/' . $orderId);
        }
        $order = is_array($r['json']) ? $r['json'] : [];
        $capture = $order['purchase_units'][0]['payments']['captures'][0] ?? null;
        if (($order['status'] ?? '') !== 'COMPLETED' || !is_array($capture) || ($capture['status'] ?? '') !== 'COMPLETED') {
            throw new HttpException(402, 'not_completed', 'El pago no se completó.');
        }
        if (empty($capture['custom_id'])) {
            $capture['custom_id'] = $order['purchase_units'][0]['custom_id'] ?? '';
        }
        $ref = PlanService::parseRef($capture['custom_id']);
        if ($ref['uid'] && $ref['uid'] !== $userId) {
            throw new HttpException(403, 'forbidden', 'Ese pago es de otra cuenta.');
        }
        $res = $this->applyCapture($capture, $userId);
        if (!$res['ok']) {
            throw new HttpException(402, $res['error'], 'El importe no coincide con el plan.');
        }
        return ['plan' => $res['plan'], 'ref' => (string) $capture['id']];
    }

    public function confirmSubscription(string $subscriptionId, string $userId): string
    {
        $this->assertReady();
        if (!preg_match('/^I-[A-Z0-9]{6,40}$/', $subscriptionId)) {
            throw new HttpException(400, 'bad_subscription', 'Suscripción no válida.');
        }
        $r = $this->api('GET', '/v1/billing/subscriptions/' . $subscriptionId);
        if ($r['status'] !== 200 || !is_array($r['json'])) {
            throw new HttpException(502, 'paypal_error', 'No pudimos comprobar la suscripción con PayPal.');
        }
        $ref = PlanService::parseRef($r['json']['custom_id'] ?? '');
        if ($ref['uid'] && $ref['uid'] !== $userId) {
            throw new HttpException(403, 'forbidden', 'Esa suscripción es de otra cuenta.');
        }
        $res = $this->applySubscription($r['json'], $userId);
        if (!$res['ok']) {
            throw new HttpException(402, 'not_active', 'La suscripción aún no está activa.');
        }
        return $res['plan'];
    }

    /** PayPal comprueba la firma con su propia API. El evento va tal cual llegó, sin volver a serializarlo. */
    public function verifyWebhook(string $payload, callable $header): bool
    {
        $hookId = $this->config->str('paypal.webhook_id');
        if (!$this->ready() || $hookId === '') {
            throw new HttpException(503, 'paypal_off', 'Webhook de PayPal sin configurar.');
        }
        $head = Json::encode([
            'auth_algo' => $header('PAYPAL-AUTH-ALGO'), 'cert_url' => $header('PAYPAL-CERT-URL'),
            'transmission_id' => $header('PAYPAL-TRANSMISSION-ID'), 'transmission_sig' => $header('PAYPAL-TRANSMISSION-SIG'),
            'transmission_time' => $header('PAYPAL-TRANSMISSION-TIME'), 'webhook_id' => $hookId,
        ]);
        $v = $this->api('POST', '/v1/notifications/verify-webhook-signature', substr($head, 0, -1) . ',"webhook_event":' . $payload . '}');
        return $v['status'] === 200 && ($v['json']['verification_status'] ?? '') === 'SUCCESS';
    }

    public function handleEvent(array $event): void
    {
        $res = $event['resource'] ?? [];
        if (!is_array($res)) {
            return;
        }
        $type = (string) ($event['event_type'] ?? '');
        switch ($type) {
            case 'PAYMENT.CAPTURE.COMPLETED':
                if (!empty($res['custom_id'])) {
                    $this->applyCapture($res);
                }
                break;
            case 'BILLING.SUBSCRIPTION.ACTIVATED':
            case 'BILLING.SUBSCRIPTION.RE-ACTIVATED':
                $this->applySubscription($res);
                break;
            case 'PAYMENT.SALE.COMPLETED':
                $row = $this->subscriptions->find((string) ($res['billing_agreement_id'] ?? ''));
                if ($row) {
                    $until = Time::dt(time() + 32 * 86400);
                    $this->plans->saveSubscription($row['sub_id'], 'paypal', null, $row['plan'], 'active', $until);
                    $this->plans->grant($row['user_id'], $row['plan'], 'paypal', (string) ($res['id'] ?? $event['id']),
                        isset($res['amount']['total']) ? (float) $res['amount']['total'] : null, $res['amount']['currency'] ?? null,
                        Json::encode(['subscription' => $row['sub_id'], 'sale' => $res['id'] ?? null]), $until);
                }
                break;
            case 'BILLING.SUBSCRIPTION.CANCELLED':
            case 'BILLING.SUBSCRIPTION.SUSPENDED':
            case 'BILLING.SUBSCRIPTION.EXPIRED':
                $row = $this->subscriptions->find((string) ($res['id'] ?? ''));
                if ($row) {
                    $status = strtolower(substr($type, strlen('BILLING.SUBSCRIPTION.')));
                    $this->plans->saveSubscription($row['sub_id'], 'paypal', null, $row['plan'], $status, null);
                    if ($status === 'expired' && $row['user_id']) {
                        $this->users->endPlan($row['user_id'], $row['plan'], false);
                    }
                }
                break;
        }
    }

    private function applyCapture(array $capture, ?string $uidHint = null): array
    {
        $ref = PlanService::parseRef($capture['custom_id'] ?? '');
        $uid = $ref['uid'] ?: $uidHint;
        $amount = isset($capture['amount']['value']) ? (float) $capture['amount']['value'] : null;
        $plan = $this->payments->planFromPayment('payment', $amount, $ref['plan']);
        $P = $this->plans->plan($plan);
        if ($amount !== null && $amount + 0.011 < $P['price']) {
            return ['ok' => false, 'error' => 'amount_mismatch'];
        }
        $granted = $this->plans->grant($uid, $plan, 'paypal', (string) $capture['id'], $amount,
            $capture['amount']['currency_code'] ?? null, Json::encode(['capture' => $capture['id']]));
        return ['ok' => true, 'uid' => $uid, 'plan' => $plan, 'granted' => $granted];
    }

    private function applySubscription(array $s, ?string $uidHint = null): array
    {
        $status = (string) ($s['status'] ?? '');
        $ref = PlanService::parseRef($s['custom_id'] ?? '');
        $uid = $ref['uid'] ?: $uidHint;
        $planId = (string) ($s['plan_id'] ?? '');
        $plan = null;
        foreach ($this->plans->all()['plans'] as $k => $P) {
            if ($P['billing'] === 'monthly' && $P['paypalPlanId'] !== '' && $P['paypalPlanId'] === $planId) {
                $plan = $k;
            }
        }
        $plan = $plan ?? $this->payments->planFromPayment('subscription', null, $ref['plan']);
        $next = $s['billing_info']['next_billing_time'] ?? null;
        $nextTs = is_string($next) ? strtotime($next) : false;
        $until = $nextTs ? Time::dt($nextTs + 86400) : Time::dt(time() + 32 * 86400);
        $this->plans->saveSubscription((string) $s['id'], 'paypal', $uid, $plan, strtolower($status), $until);
        if (!in_array($status, ['ACTIVE', 'APPROVED'], true)) {
            return ['ok' => false, 'uid' => $uid, 'plan' => $plan, 'status' => $status];
        }
        $granted = $this->plans->grant($uid, $plan, 'paypal', (string) $s['id'], null, null,
            Json::encode(['subscription' => $s['id'], 'plan_id' => $planId]), $until);
        return ['ok' => true, 'uid' => $uid, 'plan' => $plan, 'granted' => $granted];
    }

    private function base(): string
    {
        $custom = $this->config->str('paypal.api_base');
        if ($custom !== '') {
            return rtrim($custom, '/');
        }
        return $this->config->str('paypal.mode', 'sandbox') === 'live' ? 'https://api-m.paypal.com' : 'https://api-m.sandbox.paypal.com';
    }

    private function token(): string
    {
        if ($this->accessToken !== null) {
            return $this->accessToken;
        }
        $r = $this->http->request('POST', $this->base() . '/v1/oauth2/token', [
            'Authorization: Basic ' . base64_encode($this->config->str('paypal.client_id') . ':' . $this->config->str('paypal.secret')),
            'Content-Type: application/x-www-form-urlencoded',
        ], 'grant_type=client_credentials');
        if ($r['status'] !== 200 || empty($r['json']['access_token'])) {
            throw new HttpException(502, 'paypal_auth', 'No se pudo conectar con PayPal.');
        }
        return $this->accessToken = (string) $r['json']['access_token'];
    }

    private function api(string $method, string $path, mixed $body = null): array
    {
        return $this->http->request($method, $this->base() . $path, [
            'Authorization: Bearer ' . $this->token(), 'Content-Type: application/json', 'Prefer: return=representation',
        ], $body === null ? null : (is_string($body) ? $body : Json::encode($body)));
    }
}
