<?php
declare(strict_types=1);

namespace TheValue\Services;

use TheValue\Core\Database;
use TheValue\Core\HttpException;
use TheValue\Models\Document;
use TheValue\Models\ExpLedger;
use TheValue\Support\Str;
use TheValue\Support\Time;

/**
 * EXP (gamificación). El servidor decide cuántos EXP da cada acción: lee el catálogo
 * (backend/config/exp_catalog.json), aplica el tope del periodo, el techo semanal de la
 * dimensión y el máximo de refs de las acciones únicas, y guarda cada transacción una sola vez.
 * Cada transacción se copia en data/users/<id>/app/gamificationXp/<clave> para que la app la vea;
 * la persona no puede escribir ahí (ver DocumentPolicy).
 */
final class ExpService
{
    private const MIGRATION_KEY = 'migracion';
    private const REVIEW_PER_HOUR = 40;

    private ?array $catalog = null;
    private ?array $overrides = null;

    public function __construct(
        private Database $db,
        private ExpLedger $ledger,
        private Document $documents,
        private string $catalogFile
    ) {
    }

    /** @return array respuesta de exp/award */
    public function award(string $userId, string $action, string $ref, string $date, string $label): array
    {
        $catalog = $this->catalog();
        $a = $catalog['actions'][$action] ?? null;
        if (!is_array($a)) {
            throw new HttpException(400, 'unknown_action', 'Acción no válida.');
        }
        $ref = self::cleanRef($ref);
        if (!preg_match('/^\d{4}-\d{2}-\d{2}$/', $date)) {
            $date = gmdate('Y-m-d');
        }
        $t = strtotime($date . ' 12:00:00 UTC');
        if (!$t || $t > time() + 2 * 86400 || $t < time() - 400 * 86400) {
            throw new HttpException(400, 'bad_date', 'Acción no válida.');
        }

        $period = (string) $a['period'];
        $pkey = self::periodKey($period, $date);
        $key = $action . ':' . $pkey . ($ref !== '' ? ':' . $ref : '');
        $dim = (string) $a['dim'];
        $capped = isset($a['capped']) ? (bool) $a['capped'] : ($period !== 'once');
        $week = self::week($date);
        $label = trim(Str::sub((string) preg_replace('/[\x00-\x1f]/', ' ', $label), 140));
        if ($label === '') {
            $label = (string) $a['label'];
        }

        return $this->db->transaction(function () use ($userId, $action, $a, $ref, $date, $period, $pkey, $key, $dim, $capped, $week, $label, $catalog): array {
            $this->migrate($userId);
            if ($this->ledger->has($userId, $key)) {
                return ['ok' => true, 'granted' => false, 'reason' => 'duplicate', 'key' => $key];
            }
            $done = $this->ledger->countInPeriod($userId, $action, $pkey);
            if ($period !== 'once' && $done >= (int) ($a['max'] ?? 1)) {
                return ['ok' => true, 'granted' => false, 'reason' => 'period_cap', 'key' => $key];
            }
            // Acciones únicas sin techo semanal: no se pueden repetir sin fin inventando refs.
            if ($period === 'once' && isset($a['maxRefs']) && $done >= (int) $a['maxRefs']) {
                return ['ok' => true, 'granted' => false, 'reason' => 'ref_cap', 'key' => $key];
            }

            $exp = $this->amount($action, $a, $ref);
            $reason = '';
            if ($capped) {
                $left = max(0, (int) ($catalog['caps'][$dim] ?? 0) - $this->ledger->weeklyCapped($userId, $dim, $week));
                if ($exp > $left) {
                    [$exp, $reason] = [$left, 'weekly_cap'];
                }
            }
            // Más de 40 acciones de hoy/ayer en una hora: queda para revisión (no se quita nada).
            $status = 'valid';
            $recent = gmdate('Y-m-d', time() - 86400);
            if ($period !== 'once' && $date >= $recent && $this->ledger->recentCount($userId, Time::ms() - 3600000, $recent) >= self::REVIEW_PER_HOUR) {
                $status = 'review';
            }

            $doc = $this->insert($userId, [
                'k' => $key, 'action' => $action, 'dim' => $dim, 'exp' => $exp, 'day' => $date, 'week' => $week,
                'pkey' => $pkey, 'ref' => $ref, 'capped' => $capped, 'status' => $status, 'label' => $label,
                'created_ms' => Time::ms(), 'extra' => $reason !== '' ? ['reason' => $reason] : [],
            ]);
            return ['ok' => true, 'granted' => $exp > 0, 'exp' => $exp, 'status' => $status, 'reason' => $reason,
                    'key' => $key, 'docId' => self::docId($key), 'entry' => $doc];
        });
    }

    /** @return array{total:int,byDim:array<string,int>} */
    public function summary(string $userId): array
    {
        $by = $this->ledger->totalsByDim($userId);
        return ['total' => array_sum($by), 'byDim' => $by ?: new \stdClass()];
    }

    /** Crea el saldo inicial (una vez) y lo devuelve. */
    public function ensureMigrated(string $userId): ?array
    {
        $this->db->transaction(fn () => $this->migrate($userId));
        return $this->documents->get(self::docPath($userId, self::MIGRATION_KEY));
    }

    public function pendingReview(): array
    {
        return $this->ledger->pendingReview();
    }

    public function resolve(int $id, string $status): void
    {
        if (!in_array($status, ['valid', 'void'], true)) {
            throw new HttpException(400, 'bad_request', 'Estado no válido.');
        }
        $row = $this->ledger->find($id);
        if (!$row) {
            throw new HttpException(404, 'not_found', 'No existe.');
        }
        $this->db->transaction(function () use ($id, $status, $row): void {
            $this->ledger->setStatus($id, $status);
            $path = self::docPath((string) $row['user_id'], (string) $row['k']);
            $doc = $this->documents->get($path);
            if (is_array($doc)) {
                $doc['status'] = $status;
                $this->documents->put($path, $doc, 'u:' . $row['user_id'], (string) $row['user_id']);
            }
        });
    }

    /* ---------- Internos ---------- */

    /**
     * Saldo inicial: los XP del sistema anterior pasan al libro una sola vez, y el nivel que tenía
     * la persona queda como suelo (su nivel nunca baja).
     */
    private function migrate(string $userId): void
    {
        if ($this->ledger->has($userId, self::MIGRATION_KEY)) {
            return;
        }
        $p = $this->documents->get('data/users/' . $userId . '/app/config/gamificationProfile');
        $xp = 0;
        $level = 1;
        if (is_array($p)) {
            $xp = max(0, (int) ($p['legacyXp'] ?? ($p['xp'] ?? 0)));
            $level = max(1, min(31, (int) ($p['legacyLevel'] ?? ($p['level'] ?? 1))));
        }
        $today = gmdate('Y-m-d');
        try {
            $this->insert($userId, [
                'k' => self::MIGRATION_KEY, 'action' => self::MIGRATION_KEY, 'dim' => self::MIGRATION_KEY, 'exp' => $xp,
                'day' => $today, 'week' => self::week($today), 'pkey' => 'once', 'ref' => '', 'capped' => false,
                'status' => 'valid', 'label' => 'Saldo inicial (sistema anterior)', 'created_ms' => Time::ms(),
                'extra' => ['levelFloor' => $level],
            ]);
        } catch (\PDOException $e) {
            // Otra petición lo creó a la vez (clave única).
        }
    }

    private function insert(string $userId, array $row): array
    {
        $this->ledger->insert($userId, $row);
        $doc = [
            'v' => 2, 'source' => $row['k'], 'action' => $row['action'], 'dim' => $row['dim'], 'amount' => $row['exp'],
            'label' => $row['label'], 'at' => Time::isoFromTs(intdiv((int) $row['created_ms'], 1000)),
            'date' => $row['day'], 'week' => $row['week'], 'status' => $row['status'], 'capped' => (bool) $row['capped'],
        ];
        $doc = array_merge($doc, $row['extra'] ?? []);
        $this->documents->put(self::docPath($userId, (string) $row['k']), $doc, 'u:' . $userId, $userId);
        return $doc;
    }

    private function amount(string $action, array $a, string $ref): int
    {
        if (isset($a['byRef']) && is_array($a['byRef'])) {
            return (int) ($a['byRef'][$ref] ?? 0);
        }
        $o = $this->overrides();
        if (isset($o[$action]) && is_numeric($o[$action])) {
            return max(0, min(5000, (int) $o[$action]));
        }
        return (int) $a['exp'];
    }

    private function catalog(): array
    {
        if ($this->catalog === null) {
            $raw = is_file($this->catalogFile) ? file_get_contents($this->catalogFile) : false;
            $data = $raw === false ? null : json_decode($raw, true);
            if (!is_array($data) || !isset($data['actions'], $data['caps'])) {
                throw new \RuntimeException('Catálogo de EXP no válido: ' . $this->catalogFile);
            }
            $this->catalog = $data;
        }
        return $this->catalog;
    }

    /** Valores que el administrador cambia en la app (config/gamificationConfig → expValues). */
    private function overrides(): array
    {
        if ($this->overrides === null) {
            $cfg = $this->documents->get('config/gamificationConfig');
            $this->overrides = (is_array($cfg) && isset($cfg['expValues']) && is_array($cfg['expValues'])) ? $cfg['expValues'] : [];
        }
        return $this->overrides;
    }

    public static function week(string $date): string
    {
        return gmdate('o-\WW', (int) strtotime($date . ' 12:00:00 UTC'));
    }

    private static function periodKey(string $period, string $date): string
    {
        return match ($period) {
            'day' => $date,
            'week' => self::week($date),
            'month' => substr($date, 0, 7),
            default => 'once',
        };
    }

    private static function cleanRef(string $s): string
    {
        return substr((string) preg_replace('/[^A-Za-z0-9_-]/', '', $s), 0, 60);
    }

    private static function docId(string $key): string
    {
        return substr((string) preg_replace('/[^A-Za-z0-9_:-]/', '_', $key), 0, 150);
    }

    private static function docPath(string $userId, string $key): string
    {
        return 'data/users/' . $userId . '/app/gamificationXp/' . self::docId($key);
    }
}
