<?php
declare(strict_types=1);

namespace TheValue\Services;

use TheValue\Core\Database;
use TheValue\Core\HttpException;
use TheValue\Models\Document;
use TheValue\Models\ExpLedger;
use TheValue\Models\PasswordReset;
use TheValue\Models\Payment;
use TheValue\Models\Session;
use TheValue\Models\User;
use TheValue\Models\WhatsAppCode;
use TheValue\Models\WhatsAppLink;
use TheValue\Security\PasswordHasher;

/** Alta, cambio de contraseña y baja de cuentas. Lo usan el registro, el instalador y la administración. */
final class AccountService
{
    public function __construct(
        private Database $db,
        private User $users,
        private Session $sessions,
        private PasswordReset $resets,
        private Document $documents,
        private Payment $payments,
        private WhatsAppLink $waLinks,
        private WhatsAppCode $waCodes,
        private ExpLedger $expLedger,
        private PasswordHasher $hasher
    ) {
    }

    public function assertPassword(string $password): void
    {
        if (!$this->hasher->isAcceptable($password)) {
            throw new HttpException(400, 'weak_password', 'La contraseña necesita al menos 8 caracteres.');
        }
    }

    public function create(string $email, string $password, string $name, string $role = 'user', ?string $trialUntil = null, array $profile = []): string
    {
        $role = $role === 'admin' ? 'admin' : 'user';
        return $this->users->create($email, $this->hasher->hash($password), $name, $role, $trialUntil, $profile);
    }

    /** Cambia la contraseña y cierra sesiones (todas, o todas menos $keepSession). */
    public function setPassword(string $userId, string $password, ?string $keepSession = null): void
    {
        $this->assertPassword($password);
        $this->users->update($userId, ['pass_hash' => $this->hasher->hash($password)]);
        if ($keepSession !== null) {
            $this->sessions->deleteOthers($userId, $keepSession);
        } else {
            $this->sessions->deleteForUser($userId);
        }
    }

    /** Borra la cuenta y sus datos personales. Los pagos se conservan sin el usuario (contabilidad). */
    public function delete(string $userId): void
    {
        $this->db->transaction(function () use ($userId): void {
            $this->sessions->deleteForUser($userId);
            $this->resets->deleteForUser($userId);
            $this->documents->wipeScope('u:' . $userId);
            $this->payments->detachUser($userId);
            $this->waLinks->unlinkUser($userId);
            $this->waCodes->deleteForUser($userId);
            $this->expLedger->deleteForUser($userId);
            $this->users->delete($userId);
        });
    }
}
