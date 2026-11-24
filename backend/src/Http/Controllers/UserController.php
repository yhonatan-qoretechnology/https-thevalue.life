<?php
declare(strict_types=1);

namespace TheValue\Http\Controllers;

use TheValue\Core\Request;
use TheValue\Core\Response;
use TheValue\Models\User;
use TheValue\Support\Ids;

/** Perfiles públicos para Comunidad (nombre, foto y color; nunca el correo). */
final class UserController extends Controller
{
    /** GET users/profiles?ids=a,b */
    public function profiles(Request $request): Response
    {
        $ids = array_values(array_unique(array_filter(explode(',', $request->query('ids', 6000)), [Ids::class, 'isUserId'])));
        $map = new \stdClass();
        foreach ($this->app->get(User::class)->publicProfiles(array_slice($ids, 0, 200)) as $row) {
            $map->{$row['id']} = $this->userView->publicProfile($row);
        }
        return $this->ok(['map' => $map]);
    }

    /** GET users/search?q= */
    public function search(Request $request): Response
    {
        $me = $this->user($request);
        $q = $request->query('q', 60);
        $rows = $q !== '' ? $this->app->get(User::class)->search($q, $me['id']) : [];
        return $this->ok(['users' => array_map([$this->userView, 'searchResult'], $rows)]);
    }
}
