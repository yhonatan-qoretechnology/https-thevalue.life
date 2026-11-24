<?php
declare(strict_types=1);

namespace TheValue\Http\Controllers;

use TheValue\Core\Request;
use TheValue\Core\Response;
use TheValue\Services\CommunityService;
use TheValue\Services\MediaUploadService;
use TheValue\Services\SiteUrl;

/** Comunidad: «Cerca de ti» y subida de fotos y vídeos del Muro. */
final class CommunityController extends Controller
{
    /** POST users/zone {lat, lng} para aparecer, o {off:true} para dejar de aparecer */
    public function zone(Request $request): Response
    {
        $u = $this->user($request);
        $community = $this->app->get(CommunityService::class);
        if ($request->flag('off')) {
            $community->clearZone($u['id']);
            return $this->ok(['zone' => null]);
        }
        return $this->ok(['zone' => $community->setZone($u['id'], $request->in('lat', null), $request->in('lng', null))]);
    }

    /** GET users/nearby */
    public function nearby(Request $request): Response
    {
        $u = $this->user($request);
        $community = $this->app->get(CommunityService::class);
        return $this->ok(['mine' => $community->zone($u), 'members' => $community->nearby($u['id'])]);
    }

    /** POST community/upload/start {type, size} */
    public function uploadStart(Request $request): Response
    {
        $size = $request->in('size', 0);
        $res = $this->app->get(MediaUploadService::class)->start(
            $this->user($request)['id'], $request->str('type', 60), is_numeric($size) ? (int) $size : 0
        );
        return $this->ok($res);
    }

    /** POST community/upload/chunk&id=…&i=N (cuerpo binario, máx. 1 MB) */
    public function uploadChunk(Request $request): Response
    {
        $next = $this->app->get(MediaUploadService::class)->chunk(
            $this->user($request)['id'], $request->query('id', 40), $request->queryInt('i', -1), $request->raw()
        );
        return $this->ok(['next' => $next]);
    }

    /** POST community/upload/finish {id} */
    public function uploadFinish(Request $request): Response
    {
        $res = $this->app->get(MediaUploadService::class)->finish($this->user($request)['id'], $request->str('id', 40));
        return $this->ok($res + ['url' => $this->app->get(SiteUrl::class)->base() . '/' . $res['path']]);
    }
}
