<?php
declare(strict_types=1);

namespace TheValue\Http\Controllers;

use TheValue\Core\HttpException;
use TheValue\Core\Request;
use TheValue\Core\Response;
use TheValue\Services\Documents\DocumentService;
use TheValue\Support\Json;
use TheValue\Support\Time;

/** Almacén de documentos de la app: leer cambios y escribir por lotes. */
final class SyncController extends Controller
{
    /** GET sync?since=<ms> */
    public function sync(Request $request): Response
    {
        $json = $this->app->get(DocumentService::class)->syncJson($this->user($request), max(0, $request->queryInt('since')));
        return Response::rawJson($json);
    }

    /** POST batch {ops:[{op:"set"|"update"|"delete", path, data}]} */
    public function batch(Request $request): Response
    {
        $u = $this->user($request);
        $body = Json::toObject($request->raw());
        if (!is_object($body) || !isset($body->ops) || !is_array($body->ops)) {
            throw new HttpException(400, 'bad_request', 'Petición no válida.');
        }
        if (count($body->ops) > DocumentService::MAX_OPS) {
            throw new HttpException(413, 'too_many', 'Demasiadas operaciones en una sola vez.');
        }
        $now = Time::ms();
        $results = $this->app->get(DocumentService::class)->applyBatch($body->ops, $u, $now);
        return $this->ok(['now' => $now, 'results' => $results]);
    }
}
