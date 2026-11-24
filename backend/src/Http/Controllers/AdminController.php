<?php
declare(strict_types=1);

namespace TheValue\Http\Controllers;

use TheValue\Core\App;
use TheValue\Core\HttpException;
use TheValue\Core\Request;
use TheValue\Core\Response;
use TheValue\Models\Payment;
use TheValue\Models\Session;
use TheValue\Models\User;
use TheValue\Services\AccountService;
use TheValue\Services\PlanService;
use TheValue\Services\SiteUrl;
use TheValue\Services\UploadService;
use TheValue\Services\WhatsAppService;
use TheValue\Support\Json;
use TheValue\Support\Time;
use TheValue\Views\PaymentView;

/**
 * Panel de administración (todas las rutas pasan por el middleware 'admin').
 * Textos, cursos, anuncios y planes se guardan como documentos "cms…" (ver DocumentPolicy).
 */
final class AdminController extends Controller
{
    private User $users;
    private AccountService $accounts;

    public function __construct(App $app)
    {
        parent::__construct($app);
        $this->users = $app->get(User::class);
        $this->accounts = $app->get(AccountService::class);
    }

    /** GET admin/stats */
    public function stats(Request $request): Response
    {
        $payments = $this->app->get(Payment::class);
        return $this->ok(['stats' => $this->users->stats() + [
            'payments' => $payments->countPaid(),
            'revenue' => $payments->revenueByCurrency(),
        ]]);
    }

    /** GET admin/users?q=&page= */
    public function users(Request $request): Response
    {
        $page = max(1, $request->queryInt('page', 1));
        $per = 50;
        [$total, $rows] = $this->users->paginate($request->query('q', 120), $page, $per);
        return $this->ok(['total' => $total, 'page' => $page, 'per' => $per, 'users' => array_map([$this->userView, 'presentForAdmin'], $rows)]);
    }

    /** POST admin/user/update {id, name?, email?, role?, status?, plan?, planUntil?, trialUntil?} */
    public function updateUser(Request $request): Response
    {
        $me = $this->auth->requireAdmin($request);
        $id = $request->str('id', 40);
        if (!$this->users->find($id)) {
            throw new HttpException(404, 'not_found', 'No existe ese usuario.');
        }
        $in = $request->input();
        $fields = [];
        if (isset($in['name'])) {
            $fields['name'] = $request->str('name', 120);
        }
        if (isset($in['email'])) {
            $email = strtolower($request->str('email', 190));
            if (!filter_var($email, FILTER_VALIDATE_EMAIL)) {
                throw new HttpException(400, 'bad_email', 'Ese correo no parece válido.');
            }
            if ($this->users->emailTaken($email, $id)) {
                throw new HttpException(409, 'email_taken', 'Ya hay otra cuenta con ese correo.');
            }
            $fields['email'] = $email;
        }
        if (isset($in['role'])) {
            $role = in_array($in['role'], ['user', 'admin'], true) ? $in['role'] : 'user';
            if ($id === $me['id'] && $role !== 'admin') {
                throw new HttpException(400, 'self_demote', 'No puedes quitarte a ti mismo el rol de administrador.');
            }
            $fields['role'] = $role;
        }
        if (isset($in['status'])) {
            $status = in_array($in['status'], ['active', 'disabled'], true) ? $in['status'] : 'active';
            if ($id === $me['id'] && $status !== 'active') {
                throw new HttpException(400, 'self_disable', 'No puedes desactivar tu propia cuenta.');
            }
            $fields['status'] = $status;
        }
        if (isset($in['plan'])) {
            $fields['plan'] = in_array($in['plan'], ['none', 'pro', 'basico'], true) ? $in['plan'] : 'none';
        }
        if (array_key_exists('planUntil', $in)) {
            $fields['plan_until'] = Time::parseInput($in['planUntil']);
        }
        if (array_key_exists('trialUntil', $in)) {
            $fields['trial_until'] = Time::parseInput($in['trialUntil']);
        }
        if (!$fields) {
            throw new HttpException(400, 'nothing', 'No hay cambios.');
        }
        $this->users->update($id, $fields);
        if (($fields['status'] ?? '') === 'disabled' || isset($fields['role'])) {
            $this->app->get(Session::class)->deleteForUser($id);   // un cambio de permisos obliga a entrar de nuevo
        }
        return $this->ok(['user' => $this->userView->presentForAdmin($this->users->find($id))]);
    }

    /** POST admin/user/create {email, password, name, role?, plan?} */
    public function createUser(Request $request): Response
    {
        $email = strtolower($request->str('email', 190));
        if (!filter_var($email, FILTER_VALIDATE_EMAIL)) {
            throw new HttpException(400, 'bad_email', 'Ese correo no parece válido.');
        }
        $password = $request->secret('password');
        $this->accounts->assertPassword($password);
        if ($this->users->findByEmail($email)) {
            throw new HttpException(409, 'email_taken', 'Ya hay una cuenta con ese correo.');
        }
        $name = $request->str('name', 120) ?: ucfirst((string) strstr($email, '@', true));
        $role = $request->in('role', 'user') === 'admin' ? 'admin' : 'user';
        $id = $this->accounts->create($email, $password, $name, $role, $this->app->get(PlanService::class)->trialForNewUser());
        $plan = $request->str('plan', 20);
        if (in_array($plan, PlanService::PAID_PLANS, true)) {
            $this->users->update($id, ['plan' => $plan]);
        }
        return $this->ok(['user' => $this->userView->presentForAdmin($this->users->find($id))]);
    }

    /** POST admin/user/password {id, password} */
    public function setPassword(Request $request): Response
    {
        $id = $request->str('id', 40);
        $password = $request->secret('password');
        $this->accounts->assertPassword($password);
        if (!$this->users->find($id)) {
            throw new HttpException(404, 'not_found', 'No existe ese usuario.');
        }
        $this->accounts->setPassword($id, $password);
        return $this->ok();
    }

    /** POST admin/user/delete {id} — borra la cuenta y sus datos personales (los pagos se conservan). */
    public function deleteUser(Request $request): Response
    {
        $me = $this->auth->requireAdmin($request);
        $id = $request->str('id', 40);
        if ($id === $me['id']) {
            throw new HttpException(400, 'self_delete', 'No puedes borrar tu propia cuenta desde aquí.');
        }
        if (!$this->users->find($id)) {
            throw new HttpException(404, 'not_found', 'No existe ese usuario.');
        }
        $this->accounts->delete($id);
        return $this->ok();
    }

    /** GET admin/payments */
    public function payments(Request $request): Response
    {
        $rows = $this->app->get(Payment::class)->recentWithUsers(300);
        return $this->ok(['payments' => array_map([PaymentView::class, 'forAdmin'], $rows)]);
    }

    /** POST admin/payment/manual {userId, plan, amount?, note?} — efectivo, transferencia, regalo… */
    public function manualPayment(Request $request): Response
    {
        $me = $this->auth->requireAdmin($request);
        $uid = $request->str('userId', 40);
        $u = $this->users->find($uid);
        if (!$u) {
            throw new HttpException(404, 'not_found', 'No existe ese usuario.');
        }
        $plan = $request->str('plan', 20);
        if (!in_array($plan, PlanService::PAID_PLANS, true)) {
            throw new HttpException(400, 'bad_plan', 'Plan no válido.');
        }
        $amount = $request->in('amount', '');
        $amount = is_numeric($amount) ? round((float) $amount, 2) : null;
        $ref = 'MAN-' . strtoupper(base_convert((string) Time::ms(), 10, 36)) . '-' . bin2hex(random_bytes(2));
        $plans = $this->app->get(PlanService::class);
        $plans->grant($uid, $plan, 'manual', $ref, $amount, $plans->currency(),
            Json::encode(['by' => $me['email'], 'note' => $request->str('note', 300)]), null, $u['email']);
        return $this->ok(['ref' => $ref, 'user' => $this->userView->presentForAdmin($this->users->find($uid))]);
    }

    /** GET admin/whatsapp (estado) · POST admin/whatsapp (comprobación en vivo con Meta) */
    public function whatsapp(Request $request): Response
    {
        $wa = $this->app->get(WhatsAppService::class);
        $out = $wa->adminStatus($this->app->get(SiteUrl::class)->base() . '/api/?r=webhook/whatsapp');
        if ($request->method() === 'POST' && $wa->enabled()) {
            $out += $wa->adminCheck();
        }
        return Response::json($out);
    }

    /** POST upload (multipart, campo "file") — imágenes de cursos, anuncios y textos. */
    public function upload(Request $request): Response
    {
        $path = $this->app->get(UploadService::class)->storeImage($request->file('file'));
        return $this->ok(['path' => $path, 'url' => $this->app->get(SiteUrl::class)->base() . '/' . $path]);
    }
}
