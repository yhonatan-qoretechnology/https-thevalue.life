<?php
declare(strict_types=1);

namespace TheValue\Database;

use TheValue\Core\Database;

/** Crea y actualiza las tablas (MySQL/MariaDB en Hostinger; SQLite solo para pruebas). */
final class SchemaManager
{
    public const VERSION = 3;   // v3: libro de EXP (tv_exp_ledger)

    private ?bool $installed = null;
    private bool $upgraded = false;

    public function __construct(private Database $db)
    {
    }

    public function isInstalled(): bool
    {
        if ($this->installed === null) {
            try {
                $this->installed = $this->currentVersion() !== null;
            } catch (\Throwable $e) {
                $this->installed = false;
            }
        }
        return $this->installed;
    }

    public function currentVersion(): ?int
    {
        $v = $this->db->scalar("SELECT v FROM tv_meta WHERE k = 'schema'");
        return $v === null ? null : (int) $v;
    }

    /** Crea las tablas que falten y marca la versión del esquema. */
    public function install(): void
    {
        foreach ($this->db->isSqlite() ? self::sqlite() : self::mysql() as $sql) {
            $this->db->exec($sql);
        }
        if ($this->db->one("SELECT v FROM tv_meta WHERE k = 'schema'")) {
            $this->db->query("UPDATE tv_meta SET v = ? WHERE k = 'schema'", [(string) self::VERSION]);
        } else {
            $this->db->query("INSERT INTO tv_meta (k, v) VALUES ('schema', ?)", [(string) self::VERSION]);
        }
        $this->installed = true;
    }

    /** Actualiza una instalación anterior (por ejemplo, las tablas de WhatsApp). */
    public function upgradeIfNeeded(): void
    {
        if ($this->upgraded) {
            return;
        }
        $this->upgraded = true;
        try {
            $v = $this->currentVersion();
            if ($v !== null && $v < self::VERSION) {
                $this->install();
            }
        } catch (\Throwable $e) {
            error_log('[The Value] No se pudo actualizar la base de datos: ' . $e->getMessage());
        }
    }

    /** @return string[] */
    private static function sqlite(): array
    {
        return [
            'CREATE TABLE IF NOT EXISTS tv_meta (k TEXT PRIMARY KEY, v TEXT NOT NULL)',
            "CREATE TABLE IF NOT EXISTS tv_users (
              id TEXT PRIMARY KEY, email TEXT NOT NULL UNIQUE, pass_hash TEXT NOT NULL, name TEXT NOT NULL DEFAULT '',
              username TEXT NULL, role TEXT NOT NULL DEFAULT 'user', plan TEXT NOT NULL DEFAULT 'none', plan_until TEXT NULL,
              trial_until TEXT NULL, status TEXT NOT NULL DEFAULT 'active', color TEXT NOT NULL DEFAULT '#7A3FB0',
              profile TEXT NULL, created_at TEXT NOT NULL, last_login TEXT NULL)",
            'CREATE INDEX IF NOT EXISTS ix_tv_users_created ON tv_users (created_at)',
            'CREATE TABLE IF NOT EXISTS tv_sessions (
              token_hash TEXT PRIMARY KEY, user_id TEXT NOT NULL, created_at TEXT NOT NULL, expires_at TEXT NOT NULL,
              last_seen TEXT NULL, ip TEXT NULL, ua TEXT NULL)',
            'CREATE INDEX IF NOT EXISTS ix_tv_sessions_user ON tv_sessions (user_id)',
            'CREATE TABLE IF NOT EXISTS tv_docs (
              path TEXT PRIMARY KEY, parent TEXT NOT NULL, scope TEXT NOT NULL, acl TEXT NULL, owner TEXT NULL,
              data TEXT NULL, deleted INTEGER NOT NULL DEFAULT 0, updated_ms INTEGER NOT NULL)',
            'CREATE INDEX IF NOT EXISTS ix_tv_docs_parent ON tv_docs (parent)',
            'CREATE INDEX IF NOT EXISTS ix_tv_docs_upd ON tv_docs (updated_ms)',
            'CREATE INDEX IF NOT EXISTS ix_tv_docs_scope ON tv_docs (scope, updated_ms)',
            "CREATE TABLE IF NOT EXISTS tv_payments (
              id INTEGER PRIMARY KEY AUTOINCREMENT, user_id TEXT NULL, email TEXT NULL, provider TEXT NOT NULL, ref TEXT NOT NULL,
              plan TEXT NOT NULL, amount REAL NULL, currency TEXT NULL, status TEXT NOT NULL DEFAULT 'paid', raw TEXT NULL,
              created_at TEXT NOT NULL, UNIQUE (provider, ref))",
            'CREATE INDEX IF NOT EXISTS ix_tv_pay_user ON tv_payments (user_id)',
            'CREATE TABLE IF NOT EXISTS tv_subs (
              sub_id TEXT PRIMARY KEY, provider TEXT NOT NULL, user_id TEXT NULL, plan TEXT NOT NULL, status TEXT NOT NULL,
              valid_until TEXT NULL, updated_at TEXT NOT NULL)',
            'CREATE TABLE IF NOT EXISTS tv_rate (k TEXT PRIMARY KEY, n INTEGER NOT NULL, reset_at INTEGER NOT NULL)',
            'CREATE TABLE IF NOT EXISTS tv_resets (token_hash TEXT PRIMARY KEY, user_id TEXT NOT NULL, expires_at TEXT NOT NULL, used INTEGER NOT NULL DEFAULT 0)',
            'CREATE TABLE IF NOT EXISTS tv_events (provider TEXT NOT NULL, id TEXT NOT NULL, type TEXT NULL, created_at TEXT NOT NULL, PRIMARY KEY (provider, id))',
            'CREATE TABLE IF NOT EXISTS tv_wa_links (wa_id TEXT PRIMARY KEY, user_id TEXT NOT NULL UNIQUE, tz TEXT NULL, linked_at TEXT NOT NULL, last_at TEXT NULL)',
            'CREATE TABLE IF NOT EXISTS tv_wa_codes (code TEXT PRIMARY KEY, user_id TEXT NOT NULL, tz TEXT NULL, expires_at TEXT NOT NULL)',
            "CREATE TABLE IF NOT EXISTS tv_exp_ledger (
              id INTEGER PRIMARY KEY AUTOINCREMENT, user_id TEXT NOT NULL, k TEXT NOT NULL, action TEXT NOT NULL, dim TEXT NOT NULL,
              exp INTEGER NOT NULL, day TEXT NOT NULL, week TEXT NOT NULL, pkey TEXT NOT NULL, ref TEXT NOT NULL DEFAULT '',
              capped INTEGER NOT NULL DEFAULT 0, status TEXT NOT NULL DEFAULT 'valid', label TEXT NULL, created_ms INTEGER NOT NULL,
              UNIQUE (user_id, k))",
            'CREATE INDEX IF NOT EXISTS ix_tv_exp_week ON tv_exp_ledger (user_id, dim, week)',
            'CREATE INDEX IF NOT EXISTS ix_tv_exp_action ON tv_exp_ledger (user_id, action, pkey)',
        ];
    }

    /** @return string[] */
    private static function mysql(): array
    {
        $t = ' ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci';
        return [
            "CREATE TABLE IF NOT EXISTS `tv_meta` (
              `k` VARCHAR(191) NOT NULL,
              `v` TEXT NOT NULL,
              PRIMARY KEY (`k`)
            )$t",
            "CREATE TABLE IF NOT EXISTS `tv_users` (
              `id` VARCHAR(40) NOT NULL,
              `email` VARCHAR(190) NOT NULL,
              `pass_hash` VARCHAR(255) NOT NULL,
              `name` VARCHAR(120) NOT NULL DEFAULT '',
              `username` VARCHAR(60) NULL,
              `role` VARCHAR(20) NOT NULL DEFAULT 'user',
              `plan` VARCHAR(20) NOT NULL DEFAULT 'none',
              `plan_until` DATETIME NULL,
              `trial_until` DATETIME NULL,
              `status` VARCHAR(20) NOT NULL DEFAULT 'active',
              `color` VARCHAR(16) NOT NULL DEFAULT '#7A3FB0',
              `profile` LONGTEXT NULL,
              `created_at` DATETIME NOT NULL,
              `last_login` DATETIME NULL,
              PRIMARY KEY (`id`),
              UNIQUE KEY `uq_tv_users_email` (`email`),
              KEY `ix_tv_users_created` (`created_at`)
            )$t",
            "CREATE TABLE IF NOT EXISTS `tv_sessions` (
              `token_hash` CHAR(64) NOT NULL,
              `user_id` VARCHAR(40) NOT NULL,
              `created_at` DATETIME NOT NULL,
              `expires_at` DATETIME NOT NULL,
              `last_seen` DATETIME NULL,
              `ip` VARCHAR(45) NULL,
              `ua` VARCHAR(255) NULL,
              PRIMARY KEY (`token_hash`),
              KEY `ix_tv_sessions_user` (`user_id`)
            )$t",
            "CREATE TABLE IF NOT EXISTS `tv_docs` (
              `path` VARCHAR(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_bin NOT NULL,
              `parent` VARCHAR(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_bin NOT NULL,
              `scope` VARCHAR(64) NOT NULL,
              `acl` VARCHAR(1000) NULL,
              `owner` VARCHAR(40) NULL,
              `data` LONGTEXT NULL,
              `deleted` TINYINT(1) NOT NULL DEFAULT 0,
              `updated_ms` BIGINT NOT NULL,
              PRIMARY KEY (`path`),
              KEY `ix_tv_docs_parent` (`parent`),
              KEY `ix_tv_docs_upd` (`updated_ms`),
              KEY `ix_tv_docs_scope` (`scope`, `updated_ms`)
            )$t ROW_FORMAT=DYNAMIC",
            "CREATE TABLE IF NOT EXISTS `tv_payments` (
              `id` INT UNSIGNED NOT NULL AUTO_INCREMENT,
              `user_id` VARCHAR(40) NULL,
              `email` VARCHAR(190) NULL,
              `provider` VARCHAR(20) NOT NULL,
              `ref` VARCHAR(191) NOT NULL,
              `plan` VARCHAR(20) NOT NULL,
              `amount` DECIMAL(10,2) NULL,
              `currency` VARCHAR(3) NULL,
              `status` VARCHAR(30) NOT NULL DEFAULT 'paid',
              `raw` LONGTEXT NULL,
              `created_at` DATETIME NOT NULL,
              PRIMARY KEY (`id`),
              UNIQUE KEY `uq_tv_pay_ref` (`provider`, `ref`),
              KEY `ix_tv_pay_user` (`user_id`)
            )$t ROW_FORMAT=DYNAMIC",
            "CREATE TABLE IF NOT EXISTS `tv_subs` (
              `sub_id` VARCHAR(120) NOT NULL,
              `provider` VARCHAR(20) NOT NULL,
              `user_id` VARCHAR(40) NULL,
              `plan` VARCHAR(20) NOT NULL,
              `status` VARCHAR(30) NOT NULL,
              `valid_until` DATETIME NULL,
              `updated_at` DATETIME NOT NULL,
              PRIMARY KEY (`sub_id`)
            )$t",
            "CREATE TABLE IF NOT EXISTS `tv_rate` (
              `k` VARCHAR(190) NOT NULL,
              `n` INT NOT NULL,
              `reset_at` BIGINT NOT NULL,
              PRIMARY KEY (`k`)
            )$t",
            "CREATE TABLE IF NOT EXISTS `tv_resets` (
              `token_hash` CHAR(64) NOT NULL,
              `user_id` VARCHAR(40) NOT NULL,
              `expires_at` DATETIME NOT NULL,
              `used` TINYINT(1) NOT NULL DEFAULT 0,
              PRIMARY KEY (`token_hash`)
            )$t",
            "CREATE TABLE IF NOT EXISTS `tv_events` (
              `provider` VARCHAR(20) NOT NULL,
              `id` VARCHAR(160) NOT NULL,
              `type` VARCHAR(80) NULL,
              `created_at` DATETIME NOT NULL,
              PRIMARY KEY (`provider`, `id`)
            )$t",
            "CREATE TABLE IF NOT EXISTS `tv_wa_links` (
              `wa_id` VARCHAR(32) NOT NULL,
              `user_id` VARCHAR(40) NOT NULL,
              `tz` VARCHAR(64) NULL,
              `linked_at` DATETIME NOT NULL,
              `last_at` DATETIME NULL,
              PRIMARY KEY (`wa_id`),
              UNIQUE KEY `uq_tv_wa_user` (`user_id`)
            )$t",
            "CREATE TABLE IF NOT EXISTS `tv_wa_codes` (
              `code` VARCHAR(16) NOT NULL,
              `user_id` VARCHAR(40) NOT NULL,
              `tz` VARCHAR(64) NULL,
              `expires_at` DATETIME NOT NULL,
              PRIMARY KEY (`code`),
              KEY `ix_tv_wa_codes_user` (`user_id`)
            )$t",
            "CREATE TABLE IF NOT EXISTS `tv_exp_ledger` (
              `id` INT UNSIGNED NOT NULL AUTO_INCREMENT,
              `user_id` VARCHAR(40) NOT NULL,
              `k` VARCHAR(190) NOT NULL,
              `action` VARCHAR(40) NOT NULL,
              `dim` VARCHAR(20) NOT NULL,
              `exp` INT NOT NULL,
              `day` CHAR(10) NOT NULL,
              `week` CHAR(8) NOT NULL,
              `pkey` VARCHAR(12) NOT NULL,
              `ref` VARCHAR(60) NOT NULL DEFAULT '',
              `capped` TINYINT(1) NOT NULL DEFAULT 0,
              `status` VARCHAR(10) NOT NULL DEFAULT 'valid',
              `label` VARCHAR(160) NULL,
              `created_ms` BIGINT NOT NULL,
              PRIMARY KEY (`id`),
              UNIQUE KEY `uq_tv_exp_key` (`user_id`, `k`),
              KEY `ix_tv_exp_week` (`user_id`, `dim`, `week`),
              KEY `ix_tv_exp_action` (`user_id`, `action`, `pkey`)
            )$t",
        ];
    }
}
