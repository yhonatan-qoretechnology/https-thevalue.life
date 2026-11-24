<?php
declare(strict_types=1);

namespace TheValue\Models;

use PDOStatement;
use TheValue\Support\Json;
use TheValue\Support\Str;
use TheValue\Support\Time;

/**
 * Tabla tv_docs: almacén de documentos con rutas tipo "data/users/<id>/app/days/2026-11-16".
 * scope: 'u:<id>' (privado) · 'pub' (todos) · 'acl' (los de la lista acl) · 'admin'.
 */
final class Document extends Model
{
    /** Datos del documento como array, o null si no existe o está borrado. */
    public function get(string $path): ?array
    {
        $row = $this->db->one('SELECT data, deleted FROM tv_docs WHERE path = ?', [trim($path, '/')]);
        if (!$row || (int) $row['deleted'] || $row['data'] === null) {
            return null;
        }
        return Json::toArray((string) $row['data']);
    }

    /** Igual que get() pero como objeto (conserva {} frente a []). */
    public function getObject(string $path): ?object
    {
        $row = $this->db->one('SELECT data, deleted FROM tv_docs WHERE path = ?', [trim($path, '/')]);
        if (!$row || (int) $row['deleted'] || $row['data'] === null) {
            return null;
        }
        $data = Json::toObject((string) $row['data']);
        return is_object($data) ? $data : null;
    }

    /** Guarda (crea o reemplaza) un documento desde el servidor. */
    public function put(string $path, mixed $data, string $scope = 'pub', ?string $owner = null): void
    {
        $path = trim($path, '/');
        $json = Json::encode($data);
        $now = Time::ms();
        if ($this->db->one('SELECT path FROM tv_docs WHERE path = ?', [$path])) {
            $this->db->query('UPDATE tv_docs SET data = ?, deleted = 0, scope = ?, updated_ms = ? WHERE path = ?', [$json, $scope, $now, $path]);
            return;
        }
        $this->insert($path, $scope, null, $owner, $json, $now);
    }

    /** Fila bloqueada para escribir dentro de una transacción. */
    public function lockRow(string $path): ?array
    {
        return $this->db->one('SELECT owner, data, deleted FROM tv_docs WHERE path = ?' . $this->db->forUpdate(), [$path]);
    }

    public function insert(string $path, string $scope, ?string $acl, ?string $owner, ?string $json, int $ms): void
    {
        $parent = implode('/', array_slice(explode('/', $path), 0, -1));
        $this->db->query(
            'INSERT INTO tv_docs (path, parent, scope, acl, owner, data, deleted, updated_ms) VALUES (?, ?, ?, ?, ?, ?, 0, ?)',
            [$path, $parent, $scope, $acl, $owner, $json, $ms]
        );
    }

    public function replace(string $path, ?string $json, string $scope, ?string $acl, string $owner, int $ms): void
    {
        $this->db->query(
            'UPDATE tv_docs SET data = ?, deleted = ?, owner = ?, scope = ?, acl = ?, updated_ms = ? WHERE path = ?',
            [$json, $json === null ? 1 : 0, $owner, $scope, $acl, $ms, $path]
        );
    }

    public function updateData(string $path, string $json, int $ms): void
    {
        $this->db->query('UPDATE tv_docs SET data = ?, updated_ms = ? WHERE path = ?', [$json, $ms, $path]);
    }

    /** Todo lo que el usuario puede leer y ha cambiado desde $sinceMs. */
    public function changedFor(string $userId, bool $isAdmin, int $sinceMs): PDOStatement
    {
        $sql = "SELECT path, data, deleted FROM tv_docs
                WHERE updated_ms > ? AND (scope = ? OR scope = ? OR (scope = ? AND acl LIKE ? ESCAPE '!')";
        $params = [$sinceMs, 'u:' . $userId, 'pub', 'acl', '%,' . Str::likeEscape($userId) . ',%'];
        if ($isAdmin) {
            $sql .= ' OR scope = ?';
            $params[] = 'admin';
        }
        return $this->db->query($sql . ') ORDER BY updated_ms ASC', $params);
    }

    public function purgeDeletedBefore(int $ms): void
    {
        $this->db->query('DELETE FROM tv_docs WHERE deleted = 1 AND updated_ms < ?', [$ms]);
    }

    /** Borra (lógicamente) todos los documentos privados de un usuario. */
    public function wipeScope(string $scope): void
    {
        $this->db->query('UPDATE tv_docs SET data = NULL, deleted = 1, updated_ms = ? WHERE scope = ?', [Time::ms(), $scope]);
    }

    public function countJournalNotes(string $userId, string $date): int
    {
        return (int) $this->db->scalar(
            "SELECT COUNT(*) FROM tv_docs WHERE parent = ? AND deleted = 0 AND data LIKE ? ESCAPE '!'",
            ['data/users/' . $userId . '/app/journalNotes', '%"date":"' . Str::likeEscape($date) . '"%']
        );
    }
}
