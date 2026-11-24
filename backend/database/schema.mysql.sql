-- =====================================================================
-- The Value — tablas para MySQL / MariaDB (Hostinger)
-- (The Value v3) Lo normal es abrir install.php, que crea estas tablas solo.
-- Si prefieres hacerlo a mano: phpMyAdmin → tu base de datos → Importar → este archivo.
-- Después abre install.php igualmente para crear tu cuenta de administrador.
-- =====================================================================

SET NAMES utf8mb4;

CREATE TABLE IF NOT EXISTS `tv_meta` (
  `k` VARCHAR(64) NOT NULL,
  `v` TEXT NOT NULL,
  PRIMARY KEY (`k`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `tv_users` (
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
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `tv_sessions` (
  `token_hash` CHAR(64) NOT NULL,
  `user_id` VARCHAR(40) NOT NULL,
  `created_at` DATETIME NOT NULL,
  `expires_at` DATETIME NOT NULL,
  `last_seen` DATETIME NULL,
  `ip` VARCHAR(45) NULL,
  `ua` VARCHAR(255) NULL,
  PRIMARY KEY (`token_hash`),
  KEY `ix_tv_sessions_user` (`user_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `tv_docs` (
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
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci ROW_FORMAT=DYNAMIC;

CREATE TABLE IF NOT EXISTS `tv_payments` (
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
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci ROW_FORMAT=DYNAMIC;

CREATE TABLE IF NOT EXISTS `tv_subs` (
  `sub_id` VARCHAR(120) NOT NULL,
  `provider` VARCHAR(20) NOT NULL,
  `user_id` VARCHAR(40) NULL,
  `plan` VARCHAR(20) NOT NULL,
  `status` VARCHAR(30) NOT NULL,
  `valid_until` DATETIME NULL,
  `updated_at` DATETIME NOT NULL,
  PRIMARY KEY (`sub_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `tv_rate` (
  `k` VARCHAR(190) NOT NULL,
  `n` INT NOT NULL,
  `reset_at` BIGINT NOT NULL,
  PRIMARY KEY (`k`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `tv_resets` (
  `token_hash` CHAR(64) NOT NULL,
  `user_id` VARCHAR(40) NOT NULL,
  `expires_at` DATETIME NOT NULL,
  `used` TINYINT(1) NOT NULL DEFAULT 0,
  PRIMARY KEY (`token_hash`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `tv_events` (
  `provider` VARCHAR(20) NOT NULL,
  `id` VARCHAR(160) NOT NULL,
  `type` VARCHAR(80) NULL,
  `created_at` DATETIME NOT NULL,
  PRIMARY KEY (`provider`, `id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `tv_wa_links` (
  `wa_id` VARCHAR(32) NOT NULL,
  `user_id` VARCHAR(40) NOT NULL,
  `tz` VARCHAR(64) NULL,
  `linked_at` DATETIME NOT NULL,
  `last_at` DATETIME NULL,
  PRIMARY KEY (`wa_id`),
  UNIQUE KEY `uq_tv_wa_user` (`user_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `tv_wa_codes` (
  `code` VARCHAR(16) NOT NULL,
  `user_id` VARCHAR(40) NOT NULL,
  `tz` VARCHAR(64) NULL,
  `expires_at` DATETIME NOT NULL,
  PRIMARY KEY (`code`),
  KEY `ix_tv_wa_codes_user` (`user_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `tv_exp_ledger` (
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
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

INSERT IGNORE INTO `tv_meta` (`k`, `v`) VALUES ('schema', '3');
