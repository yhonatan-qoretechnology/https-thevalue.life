<?php
declare(strict_types=1);

namespace TheValue\Http\Controllers;

use TheValue\Core\HttpException;
use TheValue\Core\Request;
use TheValue\Core\Response;
use TheValue\Security\RateLimiter;
use TheValue\Services\AiService;

/** POST ai {messages | prompt, system?, max_tokens?} → {text} */
final class AiController extends Controller
{
    public function complete(Request $request): Response
    {
        $u = $this->user($request);
        $ai = $this->app->get(AiService::class);
        if (!$ai->enabled()) {
            throw new HttpException(503, 'not_granted', 'La IA no está activada en este servidor.');
        }
        if (!$this->app->get(RateLimiter::class)->hit('ai:' . $u['id'], $ai->perHourLimit(), 3600)) {
            throw new HttpException(429, 'rate_limited', 'Has llegado al límite de consultas por ahora. Prueba en un rato.');
        }
        return $this->ok(['text' => $ai->complete($request->input())]);
    }
}
