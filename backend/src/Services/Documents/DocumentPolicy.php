<?php
declare(strict_types=1);

namespace TheValue\Services\Documents;

/**
 * Reglas de acceso de cada ruta del almacén de documentos.
 *
 * kind: private (solo su dueño) · adminwrite (todos leen, escribe el admin) · inbox (avisos: el dueño
 * lee; los demás solo añaden) · members (solo los participantes) · report (crea cualquiera, gestiona
 * el admin) · self (todos leen, escribe la persona del id) · open (todos escriben, borra el autor o
 * el admin) · authored (todos leen, edita y borra el autor o el admin) · deny.
 */
final class DocumentPolicy
{
    /** Divide y valida la ruta. Devuelve null si no es válida (pares colección/documento, sin "..", etc.). */
    public static function parts(string $path): ?array
    {
        $path = trim($path, '/');
        if ($path === '' || strlen($path) > 255) {
            return null;
        }
        $parts = explode('/', $path);
        $n = count($parts);
        if ($n % 2 !== 0 || $n > 16) {
            return null;
        }
        foreach ($parts as $p) {
            if ($p === '' || $p === '.' || $p === '..' || preg_match('/[\x00-\x1f\x7f]/', $p)) {
                return null;
            }
        }
        return $parts;
    }

    public function forPath(array $parts, array $user): array
    {
        $top = $parts[0];
        $n = count($parts);
        if ($top === 'data') {
            if (!($n >= 4 && $parts[1] === 'users' && $parts[2] === $user['id'])) {
                return ['kind' => 'deny'];
            }
            // El libro de EXP lo escribe solo el servidor (exp/award): la persona lo lee pero no lo cambia.
            if ($n >= 5 && $parts[3] === 'app' && $parts[4] === 'gamificationXp') {
                return ['kind' => 'adminwrite', 'scope' => 'u:' . $user['id']];
            }
            return ['kind' => 'private', 'scope' => 'u:' . $user['id']];
        }
        if (strpos($top, 'cms') === 0 || $top === 'config') {
            return ['kind' => 'adminwrite', 'scope' => 'pub'];
        }
        if ($n !== 2) {
            return ['kind' => 'deny'];
        }
        switch ($top) {
            case 'communityNotifications':
                return ['kind' => 'inbox', 'scope' => 'acl', 'target' => $parts[1]];
            case 'communityDmThreads':
                return ['kind' => 'members', 'scope' => 'acl', 'fields' => ['participants']];
            case 'mapaVidaContribuciones':
                return ['kind' => 'members', 'scope' => 'acl', 'fields' => ['fromUid', 'forUid']];
            case 'mapaVidaInvitaciones':   // solo los ve y cambia quien los crea (forUid = su id)
                return ['kind' => 'members', 'scope' => 'acl', 'fields' => ['forUid']];
            case 'communityReports':
                return ['kind' => 'report', 'scope' => 'admin'];
            case 'communityProfiles':
            case 'communityReactions':
            case 'communityFollows':
                return ['kind' => 'self', 'scope' => 'pub', 'target' => $parts[1]];
            case 'communityGroups':
                return ['kind' => 'open', 'scope' => 'pub'];
            case 'communityPosts':
            case 'communityComments':
            case 'communityChallenges':
            case 'communityChallengeProgress':
                return ['kind' => 'authored', 'scope' => 'pub'];
        }
        return ['kind' => 'deny'];
    }

    /** @return string[] ids de los participantes del documento */
    public function membersOf(array $policy, mixed $data): array
    {
        $out = [];
        if (!is_object($data)) {
            return $out;
        }
        foreach ($policy['fields'] as $field) {
            if (!isset($data->$field)) {
                continue;
            }
            $v = $data->$field;
            foreach (is_array($v) ? $v : [$v] as $x) {
                if (is_string($x) && preg_match('/^[A-Za-z0-9_.:-]{1,60}$/', $x)) {
                    $out[$x] = true;
                }
            }
        }
        return array_keys($out);
    }

    /** @return array{0:string,1:?string} [scope, acl] */
    public function scopeAndAcl(array $policy, mixed $data): array
    {
        if ($policy['kind'] === 'inbox') {
            return ['acl', ',' . $policy['target'] . ','];
        }
        if ($policy['kind'] === 'members') {
            $m = $this->membersOf($policy, $data);
            return ['acl', $m ? ',' . implode(',', $m) . ',' : ','];
        }
        return [$policy['scope'], null];
    }

    /**
     * ¿Puede escribir? En los buzones ajenos solo se añaden avisos nuevos (nunca se borran):
     * en ese caso devuelve 'data' con el buzón resultante.
     */
    public function checkWrite(array $policy, array $user, string $type, bool $exists, mixed $old, mixed $new, ?string $owner): array
    {
        $uid = $user['id'];
        $admin = $user['role'] === 'admin';
        switch ($policy['kind']) {
            case 'private':
                return ['ok' => true];
            case 'adminwrite':
                return ['ok' => $admin];
            case 'self':
                return ['ok' => $admin || $policy['target'] === $uid];
            case 'open':
                return ['ok' => $type !== 'delete' || $admin || !$exists || $owner === $uid];
            case 'authored':
            case 'report':
                if (!$exists) {
                    return ['ok' => $type !== 'delete' || $admin];
                }
                return ['ok' => $admin || ($policy['kind'] === 'authored' && $owner === $uid)];
            case 'members':
                if ($admin) {
                    return ['ok' => true];
                }
                if ($exists && !in_array($uid, $this->membersOf($policy, $old), true)) {
                    return ['ok' => false];
                }
                return ['ok' => $type === 'delete' || in_array($uid, $this->membersOf($policy, $new), true)];
            case 'inbox':
                if ($admin || $policy['target'] === $uid) {
                    return ['ok' => true];
                }
                if ($type === 'delete') {
                    return ['ok' => false];
                }
                return ['ok' => true, 'data' => $this->appendToInbox($exists ? $old : null, $new, $uid)];
        }
        return ['ok' => false];
    }

    private function appendToInbox(mixed $old, mixed $new, string $uid): object
    {
        $oldItems = (is_object($old) && isset($old->items) && is_array($old->items)) ? $old->items : [];
        $newItems = (is_object($new) && isset($new->items) && is_array($new->items)) ? $new->items : [];
        $seen = [];
        foreach ($oldItems as $it) {
            if (is_object($it) && isset($it->id)) {
                $seen[(string) $it->id] = true;
            }
        }
        $merged = $oldItems;
        foreach ($newItems as $it) {
            if (!is_object($it) || !isset($it->id) || !is_scalar($it->id) || isset($seen[(string) $it->id])) {
                continue;
            }
            if (isset($it->fromUid) && $it->fromUid !== $uid) {
                continue;   // no se puede firmar un aviso en nombre de otro
            }
            $merged[] = $it;
            $seen[(string) $it->id] = true;
        }
        if (count($merged) > 300) {
            $merged = array_slice($merged, -300);
        }
        $result = is_object($old) ? clone $old : new \stdClass();
        $result->items = array_values($merged);
        return $result;
    }
}
