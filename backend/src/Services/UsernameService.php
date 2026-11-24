<?php
declare(strict_types=1);

namespace TheValue\Services;

use TheValue\Core\HttpException;
use TheValue\Models\User;

/** Reglas del nombre de usuario, disponibilidad y sugerencias. */
final class UsernameService
{
    private const RESERVED = ['admin', 'administrador', 'administracion', 'soporte', 'support', 'ayuda', 'help', 'info',
        'contacto', 'thevalue', 'the.value', 'the_value', 'value', 'vdn', 'root', 'sistema', 'system', 'moderador',
        'staff', 'equipo', 'coach', 'null', 'undefined'];

    public function __construct(private User $users)
    {
    }

    public function normalize(string $username): string
    {
        return ltrim(strtolower(trim($username)), '@');
    }

    /** Mensaje de error, o '' si es válido. */
    public function error(string $u): string
    {
        if ($u === '') {
            return 'Escribe un nombre de usuario.';
        }
        if (strlen($u) < 3 || strlen($u) > 20) {
            return 'Usa entre 3 y 20 caracteres.';
        }
        if (!preg_match('/^[a-z0-9](?:[a-z0-9._-]*[a-z0-9])?$/', $u) || strpos($u, '..') !== false) {
            return 'Usa letras sin tilde, números, punto, guion o guion bajo, y empieza y termina con letra o número.';
        }
        if (in_array($u, self::RESERVED, true)) {
            return 'Ese nombre está reservado. Elige otro.';
        }
        return '';
    }

    public function taken(string $u, string $exceptId = ''): bool
    {
        return $this->users->usernameTaken($u, $exceptId);
    }

    /** @return string[] hasta 3 alternativas libres */
    public function suggest(string $u, string $exceptId = ''): array
    {
        $base = trim(substr((string) preg_replace('/[^a-z0-9._-]/', '', $u), 0, 15), '._-');
        if (strlen($base) < 3) {
            $base = 'miembro';
        }
        $out = [];
        foreach ([$base . gmdate('y'), $base . '.tv', $base . '_' . random_int(10, 99), $base . random_int(100, 999), 'soy.' . $base] as $c) {
            $c = substr($c, 0, 20);
            if ($this->error($c) === '' && !$this->taken($c, $exceptId) && !in_array($c, $out, true)) {
                $out[] = $c;
            }
            if (count($out) >= 3) {
                break;
            }
        }
        return $out;
    }

    /** Valida y comprueba que esté libre; lanza el error que espera la app. */
    public function assertAvailable(string $u, string $exceptId = ''): void
    {
        $err = $this->error($u);
        if ($err !== '') {
            throw new HttpException(400, 'bad_username', $err);
        }
        if ($this->taken($u, $exceptId)) {
            throw new HttpException(409, 'username_taken', 'Ese nombre de usuario ya está en uso. Elige otro.', ['suggestions' => $this->suggest($u, $exceptId)]);
        }
    }
}
