<?php
declare(strict_types=1);

namespace TheValue\Http\Controllers;

use TheValue\Core\HttpException;
use TheValue\Core\Request;
use TheValue\Core\Response;
use TheValue\Models\Payment;
use TheValue\Models\User;
use TheValue\Services\Payments\PayPalService;
use TheValue\Services\Payments\StripeService;
use TheValue\Services\PlanService;
use TheValue\Support\Json;
use TheValue\Support\Time;
use TheValue\Views\PaymentView;

/** Pagos iniciados desde la web/app. El plan siempre se decide con lo que confirma el proveedor. */
final class PaymentController extends Controller
{
    /** POST pay/stripe/confirm {session_id} — vuelta desde Stripe. */
    public function stripeConfirm(Request $request): Response
    {
        $stripe = $this->app->get(StripeService::class);
        $session = $stripe->retrieveCheckoutSession($request->str('session_id', 255));
        $res = $stripe->applyCheckoutSession($session);
        if (!$res['paid']) {
            return Response::json(['ok' => false, 'pending' => true, 'message' => 'El pago aún no figura como completado.']);
        }
        $u = $res['uid'] ? $this->app->get(User::class)->find($res['uid']) : null;
        return $this->ok(['plan' => $res['plan'], 'user' => $u ? $this->userView->present($u) : null]);
    }

    /** POST pay/paypal/create {plan} */
    public function paypalCreate(Request $request): Response
    {
        $u = $this->user($request);
        $id = $this->app->get(PayPalService::class)->createOrder($u['id'], $request->str('plan', 20));
        return $this->ok(['id' => $id]);
    }

    /** POST pay/paypal/capture {orderID} */
    public function paypalCapture(Request $request): Response
    {
        $u = $this->user($request);
        $res = $this->app->get(PayPalService::class)->captureOrder($request->str('orderID', 64), $u['id']);
        return $this->ok(['plan' => $res['plan'], 'ref' => $res['ref'], 'user' => $this->userView->present($this->auth->refresh())]);
    }

    /** POST pay/paypal/subscription {subscriptionID} */
    public function paypalSubscription(Request $request): Response
    {
        $u = $this->user($request);
        $plan = $this->app->get(PayPalService::class)->confirmSubscription($request->str('subscriptionID', 64), $u['id']);
        return $this->ok(['plan' => $plan, 'user' => $this->userView->present($this->auth->refresh())]);
    }

    /** GET pay/mine — pagos de la persona (Mi perfil → Tu membresía). */
    public function mine(Request $request): Response
    {
        $rows = $this->app->get(Payment::class)->forUser($this->user($request)['id']);
        return $this->ok(['payments' => array_map([PaymentView::class, 'forOwner'], $rows)]);
    }

    /** POST pay/demo {plan} — solo si DEMO_PAYMENTS=true y no hay claves reales. */
    public function demo(Request $request): Response
    {
        $u = $this->user($request);
        $plans = $this->app->get(PlanService::class);
        if (!$plans->demoPaymentsEnabled()) {
            throw new HttpException(403, 'demo_off', 'Los pagos de demostración están desactivados.');
        }
        $planKey = $request->str('plan', 20);
        $P = $plans->plan($planKey);
        if (!$P) {
            throw new HttpException(400, 'bad_plan', 'Plan no válido.');
        }
        $ref = 'DEMO-' . strtoupper(base_convert((string) Time::ms(), 10, 36)) . '-' . bin2hex(random_bytes(3));
        $plans->grant($u['id'], $planKey, 'demo', $ref, (float) $P['price'], $plans->currency(),
            Json::encode(['demo' => true, 'method' => $request->str('method', 20)]), null, $u['email']);
        return $this->ok(['plan' => $planKey, 'ref' => $ref, 'user' => $this->userView->present($this->auth->refresh())]);
    }
}
