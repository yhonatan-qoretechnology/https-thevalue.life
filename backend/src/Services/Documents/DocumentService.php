<?php
declare(strict_types=1);

namespace TheValue\Services\Documents;

use TheValue\Core\Database;
use TheValue\Models\Document;
use TheValue\Support\Json;
use TheValue\Support\Time;

/** Sincronización y escritura por lotes del almacén de documentos, aplicando DocumentPolicy. */
final class DocumentService
{
    public const MAX_DOC_BYTES = 1048576;
    public const MAX_OPS = 300;

    public function __construct(private Database $db, private Document $documents, private DocumentPolicy $policy)
    {
    }

    /** Aplica todas las operaciones en una transacción. @return array resultados en el mismo orden */
    public function applyBatch(array $ops, array $user, int $nowMs): array
    {
        return $this->db->transaction(function () use ($ops, $user, $nowMs): array {
            $results = [];
            foreach ($ops as $op) {
                $results[] = $this->applyOne($op, $user, $nowMs);
            }
            return $results;
        });
    }

    private function applyOne(mixed $op, array $user, int $nowMs): array
    {
        if (!is_object($op)) {
            return ['ok' => false, 'error' => 'bad_op'];
        }
        $type = isset($op->op) && is_string($op->op) ? $op->op : '';
        $path = isset($op->path) && is_string($op->path) ? trim($op->path, '/') : '';
        if (!in_array($type, ['set', 'update', 'delete'], true)) {
            return ['ok' => false, 'error' => 'bad_op'];
        }
        $parts = DocumentPolicy::parts($path);
        if (!$parts) {
            return ['ok' => false, 'error' => 'bad_path'];
        }
        $pol = $this->policy->forPath($parts, $user);
        if ($pol['kind'] === 'deny') {
            return ['ok' => false, 'error' => 'forbidden'];
        }
        $data = null;
        if ($type !== 'delete') {
            $data = $op->data ?? null;
            if (!is_object($data)) {
                return ['ok' => false, 'error' => 'bad_data'];
            }
        }

        $row = $this->documents->lockRow($path);
        $exists = $row && !(int) $row['deleted'] && $row['data'] !== null;
        $old = $exists ? Json::toObject((string) $row['data']) : null;
        $new = match ($type) {
            'set' => $data,
            'update' => $exists ? self::merge($old, $data) : $data,
            default => null,
        };

        $decision = $this->policy->checkWrite($pol, $user, $type, $exists, $old, $new, $row ? $row['owner'] : null);
        if (!$decision['ok']) {
            return ['ok' => false, 'error' => 'forbidden'];
        }
        if (isset($decision['data'])) {
            $new = $decision['data'];
        }
        if ($type === 'delete' && !$exists) {
            return ['ok' => true];
        }

        $json = $new === null ? null : Json::encode($new);
        if ($json !== null && strlen($json) > self::MAX_DOC_BYTES) {
            return ['ok' => false, 'error' => 'too_large'];
        }
        [$scope, $acl] = $this->policy->scopeAndAcl($pol, $new ?? $old);
        if ($acl !== null && strlen($acl) > 1000) {
            return ['ok' => false, 'error' => 'too_many_members'];
        }
        $owner = ($row && $row['owner']) ? (string) $row['owner'] : $user['id'];
        if ($row) {
            $this->documents->replace($path, $json, $scope, $acl, $owner, $nowMs);
        } else {
            $this->documents->insert($path, $scope, $acl, $owner, $json, $nowMs);
        }
        return ['ok' => true];
    }

    /**
     * JSON de la sincronización: {"ok":true,"now":…,"full":…,"docs":[[ruta, datos|null], …]}.
     * Los datos se pegan tal como están guardados (ya son JSON válido escrito por el servidor).
     */
    public function syncJson(array $user, int $sinceMs): string
    {
        $now = Time::ms();
        if ($sinceMs < 0 || ($sinceMs > 0 && $sinceMs < $now - 45 * 86400000)) {
            $sinceMs = 0;   // demasiado antiguo: copia completa
        }
        $st = $this->documents->changedFor($user['id'], $user['role'] === 'admin', $sinceMs);
        $out = [];
        while ($r = $st->fetch()) {
            $deleted = (int) $r['deleted'] === 1 || $r['data'] === null;
            if ($sinceMs === 0 && $deleted) {
                continue;
            }
            $out[] = '[' . Json::encode((string) $r['path']) . ',' . ($deleted ? 'null' : (string) $r['data']) . ']';
        }
        if (random_int(1, 200) === 1) {
            $this->documents->purgeDeletedBefore($now - 60 * 86400000);
        }
        return '{"ok":true,"now":' . $now . ',"full":' . ($sinceMs === 0 ? 'true' : 'false') . ',"docs":[' . implode(',', $out) . ']}';
    }

    private static function merge(mixed $a, mixed $b): object
    {
        $r = is_object($a) ? clone $a : new \stdClass();
        if (is_object($b)) {
            foreach (get_object_vars($b) as $k => $v) {
                $r->$k = $v;
            }
        }
        return $r;
    }
}
