<?php
declare(strict_types=1);

namespace TheValue\Services;

use TheValue\Core\Config;
use TheValue\Core\HttpException;
use TheValue\Core\Request;
use TheValue\Models\Session;
use TheValue\Models\User;
use TheValue\Support\Ids;
use TheValue\Support\Time;

/**
 * Sesiones con token Bearer (cabecera X-TV-Token o Authorization).
 * En la base de datos solo está el SHA-256 del token.
 */
final class AuthService
{
    private bool $resolved = false;
    private ?array $user = null;

    public function __construct(private Session $sessions, private User $users, private Config $config)
    {
    }

    public static function tokenFrom(Request $request): string
    {
        $token = $request->header('X-TV-Token') ?: $request->bearer();
        return Ids::isToken($token) ? $token : '';
    }

    /** Usuario de la sesión. Con $required lanza 401 si no hay sesión válida. */
    public function user(Request $request, bool $required = true): ?array
    {
        if (!$this->resolved) {
            $this->resolved = true;
            $this->user = $this->resolve($request);
        }
        if ($this->user === null && $required) {
            throw new HttpException(401, 'unauthorized', 'Tu sesión ha caducado. Vuelve a entrar.');
        }
        return $this->user;
    }

    public function requireAdmin(Request $request): array
    {
        $u = $this->user($request);
        if ($u['role'] !== 'admin') {
            throw new HttpException(403, 'forbidden', 'Solo para administradores.');
        }
        return $u;
    }

    /** Recarga el usuario actual tras cambiarlo (conserva la sesión). */
    public function refresh(): ?array
    {
        if ($this->user === null) {
            return null;
        }
        $fresh = $this->users->find($this->user['id']);
        if ($fresh) {
            $fresh['_session'] = $this->user['_session'];
        }
        return $this->user = $fresh;
    }

    /** Crea una sesión y devuelve el token en claro (solo se enseña esta vez). */
    public function startSession(string $userId, Request $request): string
    {
        $token = Ids::token();
        $days = max(1, $this->config->int('session_days', 30));
        $this->sessions->create(hash('sha256', $token), $userId, Time::dt(time() + $days * 86400), $request->ip(), $request->userAgent(250));
        if (random_int(1, 50) === 1) {
            $this->sessions->purgeExpired();
        }
        return $token;
    }

    public function endSession(array $user): void
    {
        $this->sessions->delete((string) $user['_session']);
    }

    private function resolve(Request $request): ?array
    {
        $token = self::tokenFrom($request);
        if ($token === '') {
            return null;
        }
        $hash = hash('sha256', $token);
        $session = $this->sessions->find($hash);
        if (!$session || Time::ts($session['expires_at']) <= time()) {
            return null;
        }
        $u = $this->users->find((string) $session['user_id']);
        if (!$u || $u['status'] !== 'active') {
            return null;
        }
        if (!$session['last_seen'] || Time::ts($session['last_seen']) < time() - 300) {
            $this->sessions->touch($hash);
        }
        $u['_session'] = $hash;
        return $u;
    }
}
