<?php
/**
 * Cómo se construye cada servicio. Cada fábrica recibe el contenedor y pide sus dependencias:
 * no hay "new" escondidos dentro de las clases ni estado global.
 */
declare(strict_types=1);

use TheValue\Core\App;
use TheValue\Core\Config;
use TheValue\Core\Database;
use TheValue\Core\Kernel;
use TheValue\Core\Request;
use TheValue\Core\Router;
use TheValue\Database\SchemaManager;
use TheValue\Models;
use TheValue\Security\Csrf;
use TheValue\Security\PasswordHasher;
use TheValue\Security\RateLimiter;
use TheValue\Services;
use TheValue\Services\Documents\DocumentPolicy;
use TheValue\Services\Documents\DocumentService;
use TheValue\Services\Payments;
use TheValue\Views\Template;
use TheValue\Views\UserView;

$model = static fn (string $class): callable => static fn (App $a): object => new $class($a->get(Database::class));

return [
    /* ---------- Núcleo ---------- */
    Request::class => static fn (App $a): Request => Request::fromGlobals($a->config()),
    Database::class => static fn (App $a): Database => new Database((array) $a->config()->get('db', [])),
    Router::class => static function (App $a): Router {
        $router = new Router();
        (require TV_BACKEND . '/config/routes.php')($router);
        return $router;
    },
    Kernel::class => static fn (App $a): Kernel => new Kernel($a, $a->get(Router::class)),
    SchemaManager::class => static fn (App $a): SchemaManager => new SchemaManager($a->get(Database::class)),
    Template::class => static fn (App $a): Template => new Template(TV_BACKEND . '/views', TV_ROOT),

    /* ---------- Modelos ---------- */
    Models\User::class => $model(Models\User::class),
    Models\Session::class => $model(Models\Session::class),
    Models\PasswordReset::class => $model(Models\PasswordReset::class),
    Models\Document::class => $model(Models\Document::class),
    Models\Payment::class => $model(Models\Payment::class),
    Models\Subscription::class => $model(Models\Subscription::class),
    Models\WebhookEvent::class => $model(Models\WebhookEvent::class),
    Models\WhatsAppLink::class => $model(Models\WhatsAppLink::class),
    Models\WhatsAppCode::class => $model(Models\WhatsAppCode::class),
    Models\SignupCode::class => $model(Models\SignupCode::class),
    Models\RateBucket::class => $model(Models\RateBucket::class),
    Models\ExpLedger::class => $model(Models\ExpLedger::class),

    /* ---------- Seguridad ---------- */
    PasswordHasher::class => static fn (App $a): PasswordHasher => new PasswordHasher(),
    RateLimiter::class => static fn (App $a): RateLimiter => new RateLimiter($a->get(Models\RateBucket::class)),
    Csrf::class => static fn (App $a): Csrf => new Csrf($a->config()->str('key')),

    /* ---------- Infraestructura ---------- */
    Services\HttpClient::class => static fn (App $a): Services\HttpClient => new Services\HttpClient(!$a->config()->isProduction()),
    Services\SiteUrl::class => static fn (App $a): Services\SiteUrl => new Services\SiteUrl($a->config(), $a->request()),
    Services\Mailer::class => static fn (App $a): Services\Mailer => new Services\Mailer($a->config(), $a->get(Services\SiteUrl::class)),

    /* ---------- Negocio ---------- */
    Services\AuthService::class => static fn (App $a): Services\AuthService =>
        new Services\AuthService($a->get(Models\Session::class), $a->get(Models\User::class), $a->config()),
    Services\AccountService::class => static fn (App $a): Services\AccountService => new Services\AccountService(
        $a->get(Database::class), $a->get(Models\User::class), $a->get(Models\Session::class), $a->get(Models\PasswordReset::class),
        $a->get(Models\Document::class), $a->get(Models\Payment::class), $a->get(Models\WhatsAppLink::class),
        $a->get(Models\WhatsAppCode::class), $a->get(Models\ExpLedger::class), $a->get(PasswordHasher::class)
    ),
    Services\UsernameService::class => static fn (App $a): Services\UsernameService => new Services\UsernameService($a->get(Models\User::class)),
    Services\PlanService::class => static fn (App $a): Services\PlanService => new Services\PlanService(
        $a->config(), $a->get(Database::class), $a->get(Models\Document::class), $a->get(Models\User::class),
        $a->get(Models\Payment::class), $a->get(Models\Subscription::class)
    ),
    Services\PublicConfigService::class => static fn (App $a): Services\PublicConfigService => new Services\PublicConfigService(
        $a->config(), $a->get(Services\PlanService::class), $a->get(Services\WhatsAppService::class), $a->get(Models\Document::class)
    ),
    Services\VerificationService::class => static fn (App $a): Services\VerificationService => new Services\VerificationService(
        $a->get(Models\User::class), $a->get(Models\Document::class), $a->get(Services\Mailer::class), $a->get(RateLimiter::class)
    ),
    Services\SignupVerification::class => static fn (App $a): Services\SignupVerification => new Services\SignupVerification(
        $a->config(), $a->get(Models\SignupCode::class), $a->get(Services\Mailer::class), $a->get(RateLimiter::class)
    ),
    DocumentPolicy::class => static fn (App $a): DocumentPolicy => new DocumentPolicy(),
    DocumentService::class => static fn (App $a): DocumentService =>
        new DocumentService($a->get(Database::class), $a->get(Models\Document::class), $a->get(DocumentPolicy::class)),
    Payments\PaymentService::class => static fn (App $a): Payments\PaymentService => new Payments\PaymentService(
        $a->get(Services\PlanService::class), $a->get(Models\User::class), $a->get(Models\WebhookEvent::class)
    ),
    Payments\StripeService::class => static fn (App $a): Payments\StripeService => new Payments\StripeService(
        $a->config(), $a->get(Services\HttpClient::class), $a->get(Payments\PaymentService::class), $a->get(Services\PlanService::class),
        $a->get(Models\Subscription::class), $a->get(Models\User::class)
    ),
    Payments\PayPalService::class => static fn (App $a): Payments\PayPalService => new Payments\PayPalService(
        $a->config(), $a->get(Services\HttpClient::class), $a->get(Payments\PaymentService::class), $a->get(Services\PlanService::class),
        $a->get(Models\Subscription::class), $a->get(Models\User::class)
    ),
    Services\AiService::class => static fn (App $a): Services\AiService => new Services\AiService($a->config(), $a->get(Services\HttpClient::class)),
    Services\WhatsAppService::class => static fn (App $a): Services\WhatsAppService => new Services\WhatsAppService(
        $a->config(), $a->get(Services\HttpClient::class), $a->get(Database::class), $a->get(Models\WhatsAppLink::class),
        $a->get(Models\WhatsAppCode::class), $a->get(Models\WebhookEvent::class), $a->get(Models\User::class),
        $a->get(Models\Document::class), $a->get(RateLimiter::class)
    ),
    Services\MapaVidaService::class => static fn (App $a): Services\MapaVidaService =>
        new Services\MapaVidaService($a->get(Database::class), $a->get(Models\Document::class), $a->get(Models\User::class)),
    Services\UploadService::class => static fn (App $a): Services\UploadService => new Services\UploadService($a->config(), TV_ROOT . '/uploads'),
    Services\CommunityService::class => static fn (App $a): Services\CommunityService => new Services\CommunityService($a->get(Models\User::class)),
    Services\MediaUploadService::class => static fn (App $a): Services\MediaUploadService => new Services\MediaUploadService(
        $a->config(), $a->get(RateLimiter::class), TV_BACKEND . '/storage/media-tmp', TV_ROOT . '/uploads'
    ),
    Services\ExpService::class => static fn (App $a): Services\ExpService => new Services\ExpService(
        $a->get(Database::class), $a->get(Models\ExpLedger::class), $a->get(Models\Document::class), TV_BACKEND . '/config/exp_catalog.json'
    ),
    Services\InstallService::class => static fn (App $a): Services\InstallService => new Services\InstallService(
        $a->config(), $a->get(Database::class), $a->get(SchemaManager::class), $a->get(Models\User::class),
        $a->get(Services\AccountService::class), $a->get(Services\PlanService::class), $a->get(PasswordHasher::class),
        TV_ROOT . '/uploads', TV_BACKEND . '/storage/cache/install-attempts.json'
    ),

    /* ---------- Vistas ---------- */
    UserView::class => static fn (App $a): UserView => new UserView($a->get(Models\User::class), $a->get(Services\PlanService::class)),
];
