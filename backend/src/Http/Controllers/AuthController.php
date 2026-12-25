<?php
declare(strict_types=1);

namespace TheValue\Http\Controllers;

use TheValue\Core\App;
use TheValue\Core\HttpException;
use TheValue\Core\Request;
use TheValue\Core\Response;
use TheValue\Models\PasswordReset;
use TheValue\Models\User;
use TheValue\Security\PasswordHasher;
use TheValue\Security\RateLimiter;
use TheValue\Services\AccountService;
use TheValue\Services\CommunityService;
use TheValue\Services\Mailer;
use TheValue\Services\PlanService;
use TheValue\Services\PublicConfigService;
use TheValue\Services\SignupVerification;
use TheValue\Services\SiteUrl;
use TheValue\Services\UsernameService;
use TheValue\Services\VerificationService;
use TheValue\Support\Country;
use TheValue\Support\Ids;
use TheValue\Support\Time;

/** Registro, inicio de sesión, perfil, contraseña y validación del correo. */
final class AuthController extends Controller
{
    private User $users;
    private AccountService $accounts;
    private PasswordHasher $hasher;
    private RateLimiter $rate;
    private UsernameService $usernames;

    public function __construct(App $app)
    {
        parent::__construct($app);
        $this->users = $app->get(User::class);
        $this->accounts = $app->get(AccountService::class);
        $this->hasher = $app->get(PasswordHasher::class);
        $this->rate = $app->get(RateLimiter::class);
        $this->usernames = $app->get(UsernameService::class);
    }

    /** POST auth/register */
    public function register(Request $request): Response
    {
        $email = strtolower($request->str('email', 190));
        $password = $request->secret('password');
        if (!filter_var($email, FILTER_VALIDATE_EMAIL)) {
            throw new HttpException(400, 'bad_email', 'Ese correo no parece válido.');
        }
        $this->accounts->assertPassword($password);
        if (!$this->rate->hit('reg:' . $request->ip(), 25, 3600)) {
            throw new HttpException(429, 'rate_limited', 'Demasiados registros desde esta conexión. Prueba más tarde.');
        }
        if ($this->users->findByEmail($email)) {
            throw new HttpException(409, 'email_taken', 'Ya hay una cuenta con ese correo. Inicia sesión o recupera tu contraseña.');
        }
        $signup = $this->app->get(SignupVerification::class);
        if ($signup->enabled() && !$signup->isVerified($email)) {
            throw new HttpException(403, 'unverified', 'Verifica tu correo con el código antes de crear la cuenta.');
        }
        $name = $request->str('name', 120) ?: ucfirst((string) strstr($email, '@', true));
        $username = $this->usernames->normalize((string) preg_replace('/[^A-Za-z0-9._@-]/', '', $request->str('user', 60)));
        if ($username !== '') {
            $this->usernames->assertAvailable($username);
        }
        $profile = [
            'last' => $request->str('last', 120), 'phone' => $request->str('phone', 40), 'prefix' => $request->str('prefix', 8),
            'country' => Country::normalize($request->in('country', '')),
            'mkt' => $request->flag('mkt'), 'health' => $request->flag('health'), 'lang' => $request->str('lang', 5),
            'termsAt' => Time::isoFromTs(time()),
        ];
        /* El correo ya se verificó con el código del registro: no se vuelve a pedir en el panel. */
        $profile += $signup->enabled()
            ? $this->app->get(VerificationService::class)->signupProfile($email, $request)
            : ['signupVerified' => false];
        try {
            $id = $this->accounts->create($email, $password, $name, 'user', $this->app->get(PlanService::class)->trialForNewUser(), $profile);
        } catch (\PDOException $e) {
            if ($this->users->findByEmail($email)) {
                throw new HttpException(409, 'email_taken', 'Ya hay una cuenta con ese correo.');
            }
            throw $e;
        }
        $this->users->update($id, ['username' => $username !== '' ? $username : null, 'last_login' => Time::now()]);
        $signup->clear($email);
        $token = $this->auth->startSession($id, $request);
        return $this->ok(['token' => $token, 'user' => $this->userView->present($this->users->find($id))]);
    }

    /** POST auth/signup/code {email, name?} — envía por correo el código para crear la cuenta. */
    public function signupCode(Request $request): Response
    {
        $email = strtolower($request->str('email', 190));
        if (!filter_var($email, FILTER_VALIDATE_EMAIL)) {
            throw new HttpException(400, 'bad_email', 'Ese correo no parece válido.');
        }
        if ($this->users->findByEmail($email)) {
            throw new HttpException(409, 'email_taken', 'Ya hay una cuenta con ese correo. Inicia sesión o recupera tu contraseña.');
        }
        $signup = $this->app->get(SignupVerification::class);
        if (!$signup->enabled()) {
            return $this->ok(['skip' => true]);
        }
        return $this->ok($signup->send($email, $request->str('name', 120), $request->ip()));
    }

    /** POST auth/signup/verify {email, code} — comprueba el código antes de crear la cuenta. */
    public function signupVerify(Request $request): Response
    {
        $email = strtolower($request->str('email', 190));
        if (!filter_var($email, FILTER_VALIDATE_EMAIL)) {
            throw new HttpException(400, 'bad_email', 'Ese correo no parece válido.');
        }
        $this->app->get(SignupVerification::class)->confirm($email, $request->str('code', 20));
        return $this->ok(['verified' => true]);
    }

    /** POST auth/login */
    public function login(Request $request): Response
    {
        $email = strtolower($request->str('email', 190));
        $password = $request->secret('password');
        $byEmail = 'login:' . $email;
        $byIp = 'loginip:' . $request->ip();
        if (!$this->rate->allows($byEmail, 8) || !$this->rate->allows($byIp, 40)) {
            throw new HttpException(429, 'rate_limited', 'Demasiados intentos. Espera unos minutos y vuelve a probar.');
        }
        $u = $email !== '' ? $this->users->findByEmail($email) : null;
        if (!$u) {
            $this->hasher->burn($password);
        }
        if (!$u || !$this->hasher->verify($password, (string) $u['pass_hash'])) {
            $this->rate->hit($byEmail, 8, 900);
            $this->rate->hit($byIp, 40, 900);
            throw new HttpException(401, 'bad_credentials', 'Correo o contraseña incorrectos.');
        }
        if ($u['status'] !== 'active') {
            throw new HttpException(403, 'disabled', 'Esta cuenta está desactivada. Escríbenos si crees que es un error.');
        }
        $this->rate->clear($byEmail);
        $fields = ['last_login' => Time::now()];
        if ($this->hasher->needsRehash((string) $u['pass_hash'])) {
            $fields['pass_hash'] = $this->hasher->hash($password);   // migra a Argon2id
        }
        $this->users->update($u['id'], $fields);
        $token = $this->auth->startSession($u['id'], $request);
        return $this->ok(['token' => $token, 'user' => $this->userView->present($u)]);
    }

    /** GET auth/me */
    public function me(Request $request): Response
    {
        return $this->ok([
            'user' => $this->userView->present($this->user($request)),
            'config' => $this->app->get(PublicConfigService::class)->build(),
        ]);
    }

    /** POST auth/logout (sin sesión también responde ok) */
    public function logout(Request $request): Response
    {
        $u = $this->auth->user($request, false);
        if ($u) {
            $this->auth->endSession($u);
        }
        return $this->ok();
    }

    /** POST auth/profile {name?, last?, username?} */
    public function profile(Request $request): Response
    {
        $u = $this->user($request);
        $name = $request->str('name', 120);
        if ($name !== '') {
            $this->users->update($u['id'], ['name' => $name]);
        }
        if ($request->has('last')) {
            $this->users->patchProfile($u['id'], ['last' => $request->str('last', 120)]);
        }
        if ($request->has('country')) {
            $this->users->patchProfile($u['id'], ['country' => Country::normalize($request->in('country', ''))]);
        }
        if ($request->has('avatar')) {
            $this->app->get(CommunityService::class)->setAvatar($u['id'], $request->in('avatar', ''));
        }
        if ($request->has('username')) {
            $username = $this->usernames->normalize($request->str('username', 60));
            if ($username !== '') {
                $this->usernames->assertAvailable($username, $u['id']);
            }
            $this->users->update($u['id'], ['username' => $username !== '' ? $username : null]);
        }
        return $this->ok(['user' => $this->userView->present($this->auth->refresh())]);
    }

    /** POST auth/password {current, password} — cierra las demás sesiones. */
    public function password(Request $request): Response
    {
        $u = $this->user($request);
        if (!$this->rate->hit('pwchange:' . $u['id'], 10, 3600)) {
            throw new HttpException(429, 'rate_limited', 'Demasiados intentos. Prueba de nuevo dentro de un rato.');
        }
        if (!$this->hasher->verify($request->secret('current'), (string) $u['pass_hash'])) {
            throw new HttpException(400, 'bad_current', 'Tu contraseña actual no es correcta.');
        }
        $this->accounts->setPassword($u['id'], $request->secret('password'), (string) $u['_session']);
        return $this->ok();
    }

    /** POST auth/forgot {email} — responde siempre lo mismo, exista o no la cuenta. */
    public function forgot(Request $request): Response
    {
        $email = strtolower($request->str('email', 190));
        if (!$this->rate->hit('forgot:' . $request->ip(), 10, 3600)) {
            throw new HttpException(429, 'rate_limited', 'Demasiadas solicitudes. Prueba más tarde.');
        }
        $u = filter_var($email, FILTER_VALIDATE_EMAIL) ? $this->users->findByEmail($email) : null;
        if ($u && $u['status'] === 'active' && $this->rate->hit('forgotmail:' . $u['id'], 3, 3600)) {
            try {
                $this->sendResetLink($u);
            } catch (HttpException $e) {
                // p. ej. falta APP_URL: se registra, pero la respuesta no cambia (no delata qué correos existen).
                error_log('[The Value] Recuperar contraseña: ' . $e->getMessage());
            }
        }
        return $this->ok();
    }

    private function sendResetLink(array $u): void
    {
        $link = $this->app->get(SiteUrl::class)->panel('#reset=');   // falla antes de crear nada si falta APP_URL
        $resets = $this->app->get(PasswordReset::class);
        $token = Ids::token();
        $resets->invalidateForUser($u['id']);
        $resets->create(hash('sha256', $token), $u['id'], Time::dt(time() + 3600));
        $this->app->get(Mailer::class)->send($u['email'], 'Recupera tu contraseña de The Value',
            "Hola, {$u['name']}:\n\nPara crear una contraseña nueva, abre este enlace (caduca en 1 hora):\n$link$token\n\n"
            . "Si no lo has pedido tú, ignora este correo. Tu contraseña no cambia.\n\nThe Value");
    }

    /** POST auth/reset {token, password} */
    public function reset(Request $request): Response
    {
        $token = $request->str('token', 100);
        $password = $request->secret('password');
        $this->accounts->assertPassword($password);
        $resets = $this->app->get(PasswordReset::class);
        $row = Ids::isToken($token) ? $resets->find(hash('sha256', $token)) : null;
        if (!$row || (int) $row['used'] === 1 || Time::ts($row['expires_at']) < time()) {
            throw new HttpException(400, 'bad_token', 'El enlace no es válido o ha caducado. Pide otro.');
        }
        $resets->markUsed($row['token_hash']);
        $this->accounts->setPassword($row['user_id'], $password);
        $u = $this->users->find($row['user_id']);
        if (!$u || $u['status'] !== 'active') {
            throw new HttpException(400, 'bad_token', 'El enlace no es válido o ha caducado. Pide otro.');
        }
        $session = $this->auth->startSession($u['id'], $request);
        return $this->ok(['token' => $session, 'user' => $this->userView->present($u)]);
    }

    /** GET auth/username?u= — ¿está libre? Con sesión no cuenta tu propio usuario. */
    public function username(Request $request): Response
    {
        $me = $this->auth->user($request, false);
        $key = $me ? 'uname:' . $me['id'] : 'unameip:' . $request->ip();
        if (!$this->rate->hit($key, 150, 600)) {
            throw new HttpException(429, 'rate_limited', 'Demasiadas comprobaciones seguidas. Espera un momento.');
        }
        $u = $this->usernames->normalize($request->query('u', 60));
        $err = $this->usernames->error($u);
        if ($err !== '') {
            return $this->ok(['username' => $u, 'available' => false, 'reason' => 'invalid', 'message' => $err]);
        }
        if ($me && strtolower((string) $me['username']) === $u) {
            return $this->ok(['username' => $u, 'available' => true, 'mine' => true]);
        }
        $except = $me ? $me['id'] : '';
        if ($this->usernames->taken($u, $except)) {
            return $this->ok(['username' => $u, 'available' => false, 'reason' => 'taken', 'message' => 'Ese nombre de usuario ya está en uso.',
                              'suggestions' => $this->usernames->suggest($u, $except)]);
        }
        return $this->ok(['username' => $u, 'available' => true]);
    }

    /** POST auth/verify/send {policy:true} */
    public function verifySend(Request $request): Response
    {
        $u = $this->user($request);
        if (!$request->flag('policy')) {
            throw new HttpException(400, 'policy_required', 'Para validar tu correo, acepta la Política de privacidad y tratamiento de datos.');
        }
        $verification = $this->app->get(VerificationService::class);
        if ($verification->isVerified($u)) {
            return $this->ok(['already' => true, 'user' => $this->userView->present($u)]);
        }
        return $this->ok($verification->send($u));
    }

    /** POST auth/verify/confirm {code} */
    public function verifyConfirm(Request $request): Response
    {
        $u = $this->user($request);
        $this->app->get(VerificationService::class)->confirm($u, (string) $request->str('code', 20), $request);
        return $this->ok(['user' => $this->userView->present($this->auth->refresh())]);
    }
}
