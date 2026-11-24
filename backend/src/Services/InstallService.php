<?php
declare(strict_types=1);

namespace TheValue\Services;

use TheValue\Core\Config;
use TheValue\Core\Database;
use TheValue\Database\SchemaManager;
use TheValue\Models\User;
use TheValue\Security\PasswordHasher;
use TheValue\Security\PhpVersionCheck;

/** Instalación única: tablas + primera cuenta de administrador. */
final class InstallService
{
    public const DEMO_EMAIL = 'prueba@thevalue.test';
    public const DEMO_PASSWORD = 'prueba123';

    public function __construct(
        private Config $config,
        private Database $db,
        private SchemaManager $schema,
        private User $users,
        private AccountService $accounts,
        private PlanService $plans,
        private PasswordHasher $hasher,
        private string $uploadsDir,
        private string $attemptsFile
    ) {
    }

    /** El instalador solo funciona si INSTALL_TOKEN está puesto en .env. */
    public function enabled(): bool
    {
        return strlen($this->config->str('install.token')) >= 16;
    }

    public function checkToken(string $given): bool
    {
        $want = $this->config->str('install.token');
        return $want !== '' && hash_equals($want, $given);
    }

    /** null si conecta; si no, un mensaje sin datos sensibles. */
    public function databaseError(): ?string
    {
        try {
            $this->db->pdo();
            return null;
        } catch (\Throwable $e) {
            error_log('[The Value] Instalador: ' . $e->getMessage());
            return 'Revisa DB_HOST, DB_NAME, DB_USER y DB_PASS en el archivo .env.';
        }
    }

    public function hasAdmin(): bool
    {
        try {
            return $this->users->hasAdmin();
        } catch (\Throwable $e) {
            return false;   // las tablas aún no existen
        }
    }

    /** @return array<int,array{0:string,1:bool}> */
    public function requirements(): array
    {
        $php = PhpVersionCheck::status();
        return [
            [$php['message'], $php['ok']],
            ['Extensión PDO MySQL', extension_loaded('pdo_mysql') || $this->db->isSqlite()],
            ['Extensión cURL (pagos e IA)', function_exists('curl_init')],
            ['Extensión mbstring', function_exists('mb_substr')],
            ['Carpeta uploads/ con permiso de escritura', is_dir($this->uploadsDir) && is_writable($this->uploadsDir)],
            ['APP_KEY configurada en .env', strlen($this->config->str('key')) >= 32],
            ['APP_URL configurada en .env', $this->config->str('site_url') !== '' || !$this->config->isProduction()],
        ];
    }

    public function install(string $name, string $email, string $password, bool $withDemoUser): void
    {
        $this->schema->install();
        $existing = $this->users->findByEmail($email);
        if ($existing) {
            $this->users->update($existing['id'], ['role' => 'admin', 'pass_hash' => $this->hasher->hash($password), 'name' => $name, 'status' => 'active']);
        } else {
            $this->accounts->create($email, $password, $name, 'admin');
        }
        if ($withDemoUser && !$this->users->findByEmail(self::DEMO_EMAIL)) {
            $this->accounts->create(self::DEMO_EMAIL, self::DEMO_PASSWORD, 'Invitado', 'user', $this->plans->trialForNewUser());
        }
    }

    /* ---------- Límite de intentos del token (en archivo: la base de datos puede no existir aún) ---------- */

    public function tooManyAttempts(string $ip): bool
    {
        return ($this->attempts()[hash('sha256', $ip)]['n'] ?? 0) >= 10;
    }

    public function recordFailedAttempt(string $ip): void
    {
        $all = $this->attempts();
        $key = hash('sha256', $ip);
        $all[$key] = ['n' => ($all[$key]['n'] ?? 0) + 1, 'until' => $all[$key]['until'] ?? time() + 3600];
        @file_put_contents($this->attemptsFile, json_encode($all), LOCK_EX);
    }

    private function attempts(): array
    {
        $raw = is_file($this->attemptsFile) ? (string) @file_get_contents($this->attemptsFile) : '';
        $all = json_decode($raw, true);
        $all = is_array($all) ? $all : [];
        return array_filter($all, fn ($r): bool => is_array($r) && ($r['until'] ?? 0) > time());
    }
}
