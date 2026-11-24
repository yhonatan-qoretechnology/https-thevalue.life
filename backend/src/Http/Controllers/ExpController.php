<?php
declare(strict_types=1);

namespace TheValue\Http\Controllers;

use TheValue\Core\HttpException;
use TheValue\Core\Request;
use TheValue\Core\Response;
use TheValue\Security\RateLimiter;
use TheValue\Services\ExpService;

/** EXP (gamificación): el servidor decide y apunta los EXP; la app solo los pide. */
final class ExpController extends Controller
{
    /** POST exp/award {action, ref, date, label} */
    public function award(Request $request): Response
    {
        $u = $this->user($request);
        if (!$this->app->get(RateLimiter::class)->hit('exp:' . $u['id'], 2000, 3600)) {
            throw new HttpException(429, 'rate', 'Demasiadas acciones seguidas.');
        }
        $exp = $this->app->get(ExpService::class);
        $res = $exp->award($u['id'], $request->str('action', 40), $request->str('ref', 120), $request->str('date', 10), $request->str('label', 160));
        $res['summary'] = $exp->summary($u['id']);
        return Response::json($res);
    }

    /** GET exp/me — total por dimensión (y crea el saldo inicial la primera vez). */
    public function me(Request $request): Response
    {
        $u = $this->user($request);
        $exp = $this->app->get(ExpService::class);
        $migration = $exp->ensureMigrated($u['id']);
        return $this->ok(['summary' => $exp->summary($u['id']), 'migration' => $migration]);
    }

    /** GET admin/exp/review — transacciones marcadas para revisión. */
    public function review(Request $request): Response
    {
        return $this->ok(['items' => $this->app->get(ExpService::class)->pendingReview()]);
    }

    /** POST admin/exp/resolve {id, status: valid|void} */
    public function resolve(Request $request): Response
    {
        $id = $request->in('id', 0);
        $this->app->get(ExpService::class)->resolve(is_numeric($id) ? (int) $id : 0, $request->str('status', 10));
        return $this->ok();
    }
}
