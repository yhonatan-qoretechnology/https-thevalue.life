<?php
declare(strict_types=1);

namespace TheValue\Views;

use TheValue\Models\User;
use TheValue\Services\PlanService;
use TheValue\Services\VerificationService;
use TheValue\Support\Time;

/**
 * Lo que sale de un usuario hacia el navegador. Nunca el hash de la contraseña,
 * ni la IP/navegador de la aceptación, ni el código de verificación.
 */
final class UserView
{
    public function __construct(private User $users, private PlanService $plans)
    {
    }

    public function present(array $u): array
    {
        $p = $this->users->profile($u);
        $verified = VerificationService::verifiedAt($p, (string) $u['email']);
        return [
            'id' => $u['id'], 'email' => $u['email'], 'name' => $u['name'], 'username' => $u['username'],
            'last' => $p['last'] ?? '', 'role' => $u['role'], 'color' => $u['color'],
            'phone' => self::phone($p),
            'country' => is_string($p['country'] ?? null) ? $p['country'] : '',
            'emailVerifiedAt' => $verified, 'policyAcceptedAt' => $p['policyAcceptedAt'] ?? ($verified !== null && !empty($p['termsAt']) ? $p['termsAt'] : null), 'policyVersion' => $p['policyVersion'] ?? null,
            'createdAt' => Time::iso($u['created_at']), 'membership' => $this->plans->membership($u),
            'avatarUrl' => self::avatar($p),
        ];
    }

    /** Vista para la administración: añade estado, plan guardado y último acceso. */
    public function presentForAdmin(array $u): array
    {
        return $this->present($u) + [
            'status' => $u['status'],
            'plan_raw' => $u['plan'],
            'lastLogin' => Time::iso($u['last_login']),
        ];
    }

    /** Solo nombre, foto y color (Comunidad). */
    public function publicProfile(array $u): array
    {
        return ['name' => $u['name'], 'avatarUrl' => self::avatar($this->users->profile($u)), 'color' => $u['color'], 'guest' => false];
    }

    /** Para la búsqueda de Comunidad. */
    public function searchResult(array $u): array
    {
        return ['id' => $u['id'], 'name' => $u['name'], 'avatarUrl' => self::avatar($this->users->profile($u)), 'color' => $u['color']];
    }

    private static function avatar(array $profile): string
    {
        $a = $profile['avatar'] ?? '';
        return is_string($a) ? $a : '';
    }

    private static function phone(array $profile): string
    {
        return trim(($profile['prefix'] ?? '') . ' ' . ($profile['phone'] ?? ''));
    }
}
