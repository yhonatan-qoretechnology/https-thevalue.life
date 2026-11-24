<?php
declare(strict_types=1);

namespace TheValue\Core;

/** Error que se devuelve tal cual al cliente: {ok:false, error, message, ...extra}. */
final class HttpException extends \RuntimeException
{
    public function __construct(
        private int $status,
        private string $error,
        string $message = '',
        private array $extra = []
    ) {
        parent::__construct($message !== '' ? $message : $error);
    }

    public function status(): int
    {
        return $this->status;
    }

    public function error(): string
    {
        return $this->error;
    }

    public function extra(): array
    {
        return $this->extra;
    }

    public function toArray(): array
    {
        return array_merge(['ok' => false, 'error' => $this->error, 'message' => $this->getMessage()], $this->extra);
    }
}
