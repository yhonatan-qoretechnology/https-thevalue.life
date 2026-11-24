<?php
declare(strict_types=1);

namespace TheValue\Http\Controllers;

use TheValue\Core\App;
use TheValue\Core\Database;
use TheValue\Core\Request;
use TheValue\Core\Response;
use TheValue\Database\SchemaManager;
use TheValue\Services\InstallService;
use TheValue\Services\PublicConfigService;
use TheValue\Support\Time;

/** ping y public/config: la web y la app detectan así si hay servidor. */
final class HealthController extends Controller
{
    public function ping(Request $request): Response
    {
        $db = false;
        $installed = false;
        $message = '';
        try {
            $this->app->get(Database::class)->pdo();
            $db = true;
            $installed = $this->app->get(SchemaManager::class)->isInstalled();
        } catch (\Throwable $e) {
            error_log('[The Value API] Base de datos: ' . $e->getMessage());
            $message = 'No se pudo conectar con la base de datos. Revisa el archivo .env.';
        }
        $out = ['ok' => true, 'app' => 'thevalue', 'version' => App::VERSION, 'db' => $db, 'installed' => $installed, 'time' => Time::ms()];
        if ($message !== '') {
            $out['message'] = $message;
        }
        if ($installed) {
            $out['config'] = $this->app->get(PublicConfigService::class)->build();
            if ($this->app->config()->bool('demo_login')) {
                $out['demoLogin'] = ['email' => InstallService::DEMO_EMAIL, 'password' => InstallService::DEMO_PASSWORD];
            }
        }
        return Response::json($out);
    }

    public function publicConfig(Request $request): Response
    {
        return $this->ok(['config' => $this->app->get(PublicConfigService::class)->build()]);
    }
}
