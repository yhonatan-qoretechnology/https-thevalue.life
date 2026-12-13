<?php
/**
 * Rutas de la API: api/?r=<ruta>. El contrato es el mismo que usa el panel (assets/panel/js/app.js) y la web (assets/web/js/).
 *
 * Middleware:  installed → el servidor está instalado · auth → sesión válida · admin → rol administrador.
 * Métodos:     get / post / any (GET o POST).
 */
declare(strict_types=1);

use TheValue\Core\Router;
use TheValue\Http\Controllers\AdminController;
use TheValue\Http\Controllers\AiController;
use TheValue\Http\Controllers\AuthController;
use TheValue\Http\Controllers\CommunityController;
use TheValue\Http\Controllers\ExpController;
use TheValue\Http\Controllers\HealthController;
use TheValue\Http\Controllers\MapaVidaController;
use TheValue\Http\Controllers\PaymentController;
use TheValue\Http\Controllers\SyncController;
use TheValue\Http\Controllers\UserController;
use TheValue\Http\Controllers\WebhookController;
use TheValue\Http\Controllers\WhatsAppController;

return static function (Router $r): void {
    $r->any('ping', [HealthController::class, 'ping']);

    $r->group(['installed'], static function (Router $r): void {
        /* ---------- Público ---------- */
        $r->any('public/config', [HealthController::class, 'publicConfig']);
        $r->post('auth/signup/code', [AuthController::class, 'signupCode']);
        $r->post('auth/signup/verify', [AuthController::class, 'signupVerify']);
        $r->post('auth/register', [AuthController::class, 'register']);
        $r->post('auth/login', [AuthController::class, 'login']);
        $r->any('auth/logout', [AuthController::class, 'logout']);
        $r->post('auth/forgot', [AuthController::class, 'forgot']);
        $r->post('auth/reset', [AuthController::class, 'reset']);
        $r->any('auth/username', [AuthController::class, 'username']);
        $r->post('pay/stripe/confirm', [PaymentController::class, 'stripeConfirm']);
        $r->any('mv/recuerdo', [MapaVidaController::class, 'recuerdo']);

        /* ---------- Webhooks (se autentican con la firma del proveedor) ---------- */
        $r->post('webhook/stripe', [WebhookController::class, 'stripe']);
        $r->post('webhook/paypal', [WebhookController::class, 'paypal']);
        $r->any('webhook/whatsapp', [WebhookController::class, 'whatsapp']);

        /* ---------- Con sesión ---------- */
        $r->group(['auth'], static function (Router $r): void {
            $r->any('auth/me', [AuthController::class, 'me']);
            $r->post('auth/profile', [AuthController::class, 'profile']);
            $r->post('auth/password', [AuthController::class, 'password']);
            $r->post('auth/verify/send', [AuthController::class, 'verifySend']);
            $r->post('auth/verify/confirm', [AuthController::class, 'verifyConfirm']);

            $r->any('users/profiles', [UserController::class, 'profiles']);
            $r->any('users/search', [UserController::class, 'search']);
            $r->post('users/zone', [CommunityController::class, 'zone']);
            $r->any('users/nearby', [CommunityController::class, 'nearby']);
            $r->post('community/upload/start', [CommunityController::class, 'uploadStart']);
            $r->post('community/upload/chunk', [CommunityController::class, 'uploadChunk']);
            $r->post('community/upload/finish', [CommunityController::class, 'uploadFinish']);

            $r->post('exp/award', [ExpController::class, 'award']);
            $r->any('exp/me', [ExpController::class, 'me']);

            $r->any('sync', [SyncController::class, 'sync']);
            $r->post('batch', [SyncController::class, 'batch']);

            $r->post('pay/demo', [PaymentController::class, 'demo']);
            $r->any('pay/mine', [PaymentController::class, 'mine']);
            $r->post('pay/paypal/create', [PaymentController::class, 'paypalCreate']);
            $r->post('pay/paypal/capture', [PaymentController::class, 'paypalCapture']);
            $r->post('pay/paypal/subscription', [PaymentController::class, 'paypalSubscription']);

            $r->post('ai', [AiController::class, 'complete']);

            $r->any('wa/status', [WhatsAppController::class, 'status']);
            $r->post('wa/link', [WhatsAppController::class, 'link']);
            $r->post('wa/unlink', [WhatsAppController::class, 'unlink']);
        });

        /* ---------- Administración ---------- */
        $r->group(['admin'], static function (Router $r): void {
            $r->any('admin/stats', [AdminController::class, 'stats']);
            $r->any('admin/users', [AdminController::class, 'users']);
            $r->post('admin/user/update', [AdminController::class, 'updateUser']);
            $r->post('admin/user/create', [AdminController::class, 'createUser']);
            $r->post('admin/user/password', [AdminController::class, 'setPassword']);
            $r->post('admin/user/delete', [AdminController::class, 'deleteUser']);
            $r->any('admin/payments', [AdminController::class, 'payments']);
            $r->post('admin/payment/manual', [AdminController::class, 'manualPayment']);
            $r->any('admin/whatsapp', [AdminController::class, 'whatsapp']);
            $r->any('admin/exp/review', [ExpController::class, 'review']);
            $r->post('admin/exp/resolve', [ExpController::class, 'resolve']);
            $r->post('upload', [AdminController::class, 'upload']);
        });
    });
};
