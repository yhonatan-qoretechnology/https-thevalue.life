<?php
declare(strict_types=1);

namespace TheValue\Models;

use TheValue\Core\Database;

/** Base de los modelos: cada modelo es el único sitio donde se escribe SQL de su tabla. */
abstract class Model
{
    public function __construct(protected Database $db)
    {
    }
}
