<?php
declare(strict_types=1);

namespace TheValue\Http\Controllers;

use TheValue\Core\App;
use TheValue\Core\Request;
use TheValue\Core\Response;
use TheValue\Security\Csrf;
use TheValue\Security\SecurityHeaders;
use TheValue\Services\InstallService;
use TheValue\Views\Template;

/**
 * install.php — página HTML de un solo uso.
 * Protegido por: INSTALL_TOKEN (.env) + CSRF + límite de intentos + bloqueo cuando ya hay un admin.
 */
final class InstallController
{
    private InstallService $installer;

    public function __construct(private App $app)
    {
        $this->installer = $app->get(InstallService::class);
    }

    public function handle(Request $request): Response
    {
        $values = ['name' => '', 'email' => '', 'demo' => false];
        $vars = ['state' => 'form', 'error' => '', 'values' => $values, 'checks' => [], 'dbError' => null, 'csrf' => '',
                 'demoEmail' => InstallService::DEMO_EMAIL, 'demoPassword' => InstallService::DEMO_PASSWORD];

        if (!$this->installer->enabled() || strlen($this->app->config()->str('key')) < 32) {
            return $this->page($request, ['state' => 'disabled'] + $vars);
        }
        $vars['dbError'] = $this->installer->databaseError();
        if ($vars['dbError'] === null && $this->installer->hasAdmin()) {
            return $this->page($request, ['state' => 'installed'] + $vars);
        }

        $csrf = $this->app->get(Csrf::class);
        $vars['checks'] = $this->installer->requirements();
        if ($vars['dbError'] === null && $request->method() === 'POST') {
            $values = [
                'name' => $request->str('name', 120),
                'email' => strtolower($request->str('email', 190)),
                'demo' => $request->flag('demo'),
            ];
            $vars['values'] = $values;
            $vars['error'] = $this->validate($request, $csrf, $values);
            if ($vars['error'] === '') {
                try {
                    $this->installer->install($values['name'], $values['email'], $request->secret('password'), $values['demo']);
                    return $this->page($request, ['state' => 'done'] + $vars);
                } catch (\Throwable $e) {
                    error_log('[The Value] Instalador: ' . $e->getMessage());
                    $vars['error'] = 'No se pudo completar la instalación. Revisa el registro de errores del servidor.';
                }
            }
        }
        $token = $csrf->issue($request);
        $vars['csrf'] = $token['field'];
        return $this->page($request, $vars)->withHeaders(['Set-Cookie' => $csrf->cookieHeader($token['nonce'], $request->isHttps())]);
    }

    private function validate(Request $request, Csrf $csrf, array $values): string
    {
        $ip = $request->ip();
        if ($this->installer->tooManyAttempts($ip)) {
            return 'Demasiados intentos fallidos. Espera una hora.';
        }
        if (!$csrf->valid($request, $request->str('csrf', 100))) {
            return 'La página caducó. Recárgala y vuelve a intentarlo.';
        }
        if (!$this->installer->checkToken($request->secret('install_token'))) {
            $this->installer->recordFailedAttempt($ip);
            return 'La clave de instalación no coincide con INSTALL_TOKEN del archivo .env.';
        }
        $password = $request->secret('password');
        if ($values['name'] === '') {
            return 'Escribe tu nombre.';
        }
        if (!filter_var($values['email'], FILTER_VALIDATE_EMAIL)) {
            return 'Ese correo no parece válido.';
        }
        if (strlen($password) < 8 || strlen($password) > 200) {
            return 'La contraseña necesita entre 8 y 200 caracteres.';
        }
        if (!hash_equals($password, $request->secret('password2'))) {
            return 'Las contraseñas no coinciden.';
        }
        return '';
    }

    private function page(Request $request, array $vars): Response
    {
        $html = $this->app->get(Template::class)->render('install', $vars);
        return Response::html($html)->withHeaders(SecurityHeaders::page($request));
    }
}
