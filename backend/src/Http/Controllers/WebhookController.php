<?php
declare(strict_types=1);

namespace TheValue\Http\Controllers;

use TheValue\Core\HttpException;
use TheValue\Core\Request;
use TheValue\Core\Response;
use TheValue\Services\Payments\PaymentService;
use TheValue\Services\Payments\PayPalService;
use TheValue\Services\Payments\StripeService;
use TheValue\Services\WhatsAppService;
use TheValue\Support\Json;

/**
 * Avisos de Stripe, PayPal y Meta. Cada uno se autentica con su firma antes de leer nada,
 * y se procesa una sola vez (los proveedores reintentan).
 */
final class WebhookController extends Controller
{
    /** POST webhook/stripe */
    public function stripe(Request $request): Response
    {
        $payload = $request->raw();
        $stripe = $this->app->get(StripeService::class);
        if (!$stripe->verifySignature($payload, $request->header('Stripe-Signature'))) {
            throw new HttpException(400, 'bad_signature', 'Firma no válida.');
        }
        $event = Json::toArray($payload);
        if (!$event) {
            throw new HttpException(400, 'bad_payload');
        }
        return $this->processOnce('stripe', $event, (string) ($event['type'] ?? ''), fn () => $stripe->handleEvent($event));
    }

    /** POST webhook/paypal */
    public function paypal(Request $request): Response
    {
        $payload = $request->raw();
        $event = Json::toArray($payload);
        if (!$event) {
            throw new HttpException(400, 'bad_payload');
        }
        $paypal = $this->app->get(PayPalService::class);
        if (!$paypal->verifyWebhook($payload, [$request, 'header'])) {
            throw new HttpException(400, 'bad_signature', 'Firma no válida.');
        }
        return $this->processOnce('paypal', $event, (string) ($event['event_type'] ?? ''), fn () => $paypal->handleEvent($event));
    }

    /** GET (verificación de Meta) / POST (mensajes) webhook/whatsapp */
    public function whatsapp(Request $request): Response
    {
        $wa = $this->app->get(WhatsAppService::class);
        if ($request->method() === 'GET') {
            // PHP convierte "hub.mode" en "hub_mode" al leer la query.
            $ok = $wa->verifyChallenge($request->query('hub_mode', 40), $request->query('hub_verify_token', 300), $request->query('hub_challenge', 200));
            return $ok ? Response::text($request->query('hub_challenge', 200)) : Response::text('forbidden', 403);
        }
        $payload = $request->raw();
        if (!$wa->verifySignature($payload, $request->header('X-Hub-Signature-256'))) {
            throw new HttpException(401, 'bad_signature', 'Firma no válida.');
        }
        if (!$wa->processWebhook(Json::toArray($payload) ?? [])) {
            throw new HttpException(500, 'retry', 'No se pudo guardar; se reintentará.');
        }
        return $this->ok();
    }

    /** Marca el evento como procesado; si el proceso falla, lo olvida para que el reintento funcione. */
    private function processOnce(string $provider, array $event, string $type, callable $handler): Response
    {
        $payments = $this->app->get(PaymentService::class);
        $id = (string) ($event['id'] ?? '');
        if (!$payments->firstTime($provider, $id, $type)) {
            return $this->ok(['duplicate' => true]);
        }
        try {
            $handler();
        } catch (\Throwable $e) {
            $payments->forget($provider, $id);
            throw $e;
        }
        return $this->ok();
    }
}
