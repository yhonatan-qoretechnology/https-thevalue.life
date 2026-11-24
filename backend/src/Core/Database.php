<?php
declare(strict_types=1);

namespace TheValue\Core;

use PDO;
use PDOStatement;

/**
 * Conexión PDO perezosa. Todas las consultas van preparadas: nunca se concatena
 * un valor del usuario en el SQL.
 */
final class Database
{
    private ?PDO $pdo = null;

    public function __construct(private array $cfg)
    {
    }

    public function isSqlite(): bool
    {
        return ($this->cfg['driver'] ?? 'mysql') === 'sqlite';
    }

    public function pdo(): PDO
    {
        if ($this->pdo !== null) {
            return $this->pdo;
        }
        $opts = [
            PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
            PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
            PDO::ATTR_TIMEOUT => 5,
        ];
        if ($this->isSqlite()) {
            $path = (string) ($this->cfg['path'] ?? '');
            if ($path === '') {
                throw new \RuntimeException('Falta DB_PATH para SQLite.');
            }
            $this->pdo = new PDO('sqlite:' . $path, null, null, $opts);
            $this->pdo->exec('PRAGMA busy_timeout = 5000');
            $this->pdo->exec('PRAGMA journal_mode = WAL');
            return $this->pdo;
        }

        // Preparadas reales en el servidor y sin varias sentencias por llamada (evita "; DROP …").
        $opts[PDO::ATTR_EMULATE_PREPARES] = false;
        if (defined('PDO::MYSQL_ATTR_MULTI_STATEMENTS')) {
            $opts[PDO::MYSQL_ATTR_MULTI_STATEMENTS] = false;
        }
        $dsn = sprintf(
            'mysql:host=%s;port=%d;dbname=%s;charset=utf8mb4',
            (string) ($this->cfg['host'] ?? 'localhost'),
            (int) ($this->cfg['port'] ?? 3306),
            (string) ($this->cfg['name'] ?? '')
        );
        $this->pdo = new PDO($dsn, (string) ($this->cfg['user'] ?? ''), (string) ($this->cfg['pass'] ?? ''), $opts);
        $this->pdo->exec('SET NAMES utf8mb4 COLLATE utf8mb4_unicode_ci');
        return $this->pdo;
    }

    public function query(string $sql, array $params = []): PDOStatement
    {
        $st = $this->pdo()->prepare($sql);
        $st->execute(array_values($params));
        return $st;
    }

    public function one(string $sql, array $params = []): ?array
    {
        $row = $this->query($sql, $params)->fetch();
        return $row === false ? null : $row;
    }

    public function all(string $sql, array $params = []): array
    {
        return $this->query($sql, $params)->fetchAll();
    }

    /** Primera columna de la primera fila (o null). */
    public function scalar(string $sql, array $params = []): mixed
    {
        $v = $this->query($sql, $params)->fetchColumn();
        return $v === false ? null : $v;
    }

    /** Solo para SQL fijo escrito en el código (esquema). */
    public function exec(string $sql): void
    {
        $this->pdo()->exec($sql);
    }

    public function transaction(callable $fn): mixed
    {
        $pdo = $this->pdo();
        if ($pdo->inTransaction()) {
            return $fn();
        }
        $pdo->beginTransaction();
        try {
            $result = $fn();
            $pdo->commit();
            return $result;
        } catch (\Throwable $e) {
            if ($pdo->inTransaction()) {
                $pdo->rollBack();
            }
            throw $e;
        }
    }

    public function forUpdate(): string
    {
        return $this->isSqlite() ? '' : ' FOR UPDATE';
    }
}
