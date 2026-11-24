<?php
declare(strict_types=1);

namespace TheValue\Services;

use TheValue\Core\Database;
use TheValue\Core\HttpException;
use TheValue\Models\Document;
use TheValue\Models\User;
use TheValue\Support\Json;
use TheValue\Support\Str;
use TheValue\Support\Time;

/**
 * Mapa de tu vida: recuerdos que aporta otra persona con un enlace, sin cuenta.
 * El enlace (mapaVidaInvitaciones/<token>) no da acceso a nada más del mapa.
 */
final class MapaVidaService
{
    public const INVITE_DAYS = 90;
    public const MAX_PER_INVITE = 10;

    public function __construct(private Database $db, private Document $documents, private User $users)
    {
    }

    public function findInvite(string $token): ?object
    {
        if (!preg_match('/^[a-f0-9]{32}$/', $token)) {
            return null;
        }
        $d = $this->documents->getObject('mapaVidaInvitaciones/' . $token);
        if (!$d || empty($d->forUid) || !is_string($d->forUid) || !empty($d->revoked)) {
            return null;
        }
        $created = isset($d->createdAt) && is_string($d->createdAt) ? strtotime($d->createdAt) : 0;
        if ($created && $created < time() - self::INVITE_DAYS * 86400) {
            return null;
        }
        $owner = $this->users->find($d->forUid);
        return ($owner && $owner['status'] === 'active') ? $d : null;
    }

    public function requireInvite(string $token): object
    {
        $invite = $this->findInvite($token);
        if (!$invite) {
            throw new HttpException(404, 'invite_not_found', 'Este enlace ya no está activo.');
        }
        return $invite;
    }

    /** Lo único que ve quien abre el enlace: el nombre de pila de quien lo pide. */
    public function publicInfo(object $invite): array
    {
        return [
            'para' => Str::firstWord((string) ($invite->forName ?? '')),
            'invitado' => Str::sub(trim((string) ($invite->invitado ?? '')), 60),
        ];
    }

    /** Guarda el recuerdo como "pendiente": solo lo ve el dueño, que decide si lo acepta. */
    public function contribute(string $token, object $invite, array $form): void
    {
        $name = $form['nombre'];
        $text = $form['texto'];
        if ($name === '') {
            throw new HttpException(400, 'bad_name', 'Escribe tu nombre.');
        }
        if (Str::len($text) < 3) {
            throw new HttpException(400, 'bad_text', 'Escribe tu recuerdo.');
        }
        $year = (int) $form['anio'];
        $year = ($year >= 1900 && $year <= (int) gmdate('Y')) ? $year : null;
        $count = (int) ($invite->respuestas ?? 0);
        if ($count >= self::MAX_PER_INVITE) {
            throw new HttpException(429, 'invite_full', 'Este enlace ya recibió muchos recuerdos. Pide uno nuevo.');
        }

        $owner = (string) $invite->forUid;
        $now = Time::ms();
        $id = 'mvc_' . bin2hex(random_bytes(10));
        $data = [
            'forUid' => $owner, 'forName' => Str::firstWord((string) ($invite->forName ?? '')),
            'fromUid' => 'link:' . $token, 'fromName' => $name, 'relacion' => $form['relacion'],
            'nombre' => '', 'texto' => $text, 'huella' => $form['huella'], 'anio' => $year,
            'status' => 'pendiente', 'via' => 'enlace', 'inviteId' => $token, 'createdAt' => Time::isoFromTs(time()),
        ];
        $this->db->transaction(function () use ($id, $owner, $data, $invite, $token, $count, $now): void {
            $this->documents->insert('mapaVidaContribuciones/' . $id, 'acl', ',' . $owner . ',', $owner, Json::encode($data), $now);
            $invite->respuestas = $count + 1;
            $invite->lastAt = $data['createdAt'];
            $this->documents->updateData('mapaVidaInvitaciones/' . $token, Json::encode($invite), $now);
        });
    }
}
