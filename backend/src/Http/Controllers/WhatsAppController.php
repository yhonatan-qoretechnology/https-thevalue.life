<?php
declare(strict_types=1);

namespace TheValue\Http\Controllers;

use TheValue\Core\Request;
use TheValue\Core\Response;
use TheValue\Services\WhatsAppService;

/** Conectar WhatsApp con Mi diario (lado de la app). */
final class WhatsAppController extends Controller
{
    /** GET wa/status */
    public function status(Request $request): Response
    {
        return $this->ok($this->app->get(WhatsAppService::class)->status($this->user($request)['id']));
    }

    /** POST wa/link {tz} */
    public function link(Request $request): Response
    {
        return $this->ok($this->app->get(WhatsAppService::class)->createLinkCode($this->user($request)['id'], $request->in('tz', '')));
    }

    /** POST wa/unlink */
    public function unlink(Request $request): Response
    {
        $this->app->get(WhatsAppService::class)->unlink($this->user($request)['id']);
        return $this->ok();
    }
}
