<?php
declare(strict_types=1);

namespace TheValue\Services;

use TheValue\Core\HttpException;
use TheValue\Models\User;
use TheValue\Support\Time;

/**
 * Comunidad: foto de perfil y «Cerca de ti».
 * La posición nunca se guarda exacta: se redondea al centro de una celda de 0,1° (unos 10 km).
 */
final class CommunityService
{
    public const AVATAR_MAX_BYTES = 300000;

    public function __construct(private User $users)
    {
    }

    /** Foto de perfil: data URL de imagen pequeña (JPEG, PNG o WebP). '' la quita. */
    public static function isValidAvatar(string $v): bool
    {
        return $v === '' || (strlen($v) <= self::AVATAR_MAX_BYTES
            && preg_match('#^data:image/(jpeg|png|webp);base64,[A-Za-z0-9+/=]+$#', $v) === 1);
    }

    public function avatar(array $user): string
    {
        $a = $this->users->profile($user)['avatar'] ?? '';
        return is_string($a) ? $a : '';
    }

    public function setAvatar(string $userId, mixed $value): void
    {
        $v = is_string($value) ? trim($value) : '';
        if (!self::isValidAvatar($v)) {
            throw new HttpException(400, 'bad_avatar', 'La foto no es válida.');
        }
        $this->users->patchProfile($userId, ['avatar' => $v]);
    }

    /** @return array{lat:float,lng:float}|null */
    public function zone(array $user): ?array
    {
        $z = $this->users->profile($user)['zone'] ?? null;
        return (is_array($z) && isset($z['lat'], $z['lng'])) ? ['lat' => (float) $z['lat'], 'lng' => (float) $z['lng']] : null;
    }

    /** @return array{lat:float,lng:float} zona guardada (ya redondeada) */
    public function setZone(string $userId, mixed $lat, mixed $lng): array
    {
        if (!is_numeric($lat) || !is_numeric($lng) || abs((float) $lat) > 85 || abs((float) $lng) > 180) {
            throw new HttpException(400, 'bad_zone', 'La zona no es válida.');
        }
        $z = ['lat' => self::snap((float) $lat), 'lng' => self::snap((float) $lng), 'at' => Time::now()];
        $this->users->patchProfile($userId, ['zone' => $z]);
        return ['lat' => $z['lat'], 'lng' => $z['lng']];
    }

    public function clearZone(string $userId): void
    {
        $this->users->patchProfile($userId, ['zone' => null]);
    }

    /** Miembros que eligieron aparecer en el mapa: solo nombre, foto, color y zona. */
    public function nearby(string $exceptId): array
    {
        $out = [];
        foreach ($this->users->withZone() as $row) {
            if ($row['id'] === $exceptId) {
                continue;
            }
            $z = $this->zone($row);
            if (!$z) {
                continue;
            }
            $out[] = ['id' => $row['id'], 'name' => $row['name'], 'avatarUrl' => $this->avatar($row),
                      'color' => $row['color'], 'lat' => $z['lat'], 'lng' => $z['lng']];
        }
        return $out;
    }

    private static function snap(float $v): float
    {
        return round(floor($v * 10) / 10 + 0.05, 2);
    }
}
