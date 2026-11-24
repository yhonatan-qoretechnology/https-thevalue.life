<?php
declare(strict_types=1);

namespace TheValue\Services;

use TheValue\Core\Config;
use TheValue\Core\HttpException;
use TheValue\Support\Json;
use TheValue\Support\Str;

/** IA opcional (Claude de Anthropic). La clave vive solo en el servidor, nunca se envía al navegador. */
final class AiService
{
    public function __construct(private Config $config, private HttpClient $http)
    {
    }

    public function enabled(): bool
    {
        return $this->config->str('ai.api_key') !== '';
    }

    public function perHourLimit(): int
    {
        return max(1, $this->config->int('ai.per_hour', 40));
    }

    /** @param array $in {messages:[{role,content}] | prompt, system?, max_tokens?} */
    public function complete(array $in): string
    {
        $messages = $this->messages($in);
        if (!$messages) {
            throw new HttpException(400, 'bad_request', 'No hay mensaje.');
        }
        $maxTokens = is_numeric($in['max_tokens'] ?? null) ? (int) $in['max_tokens'] : $this->config->int('ai.max_tokens', 900);
        $body = [
            'model' => $this->config->str('ai.model', 'claude-haiku-5-5'),
            'max_tokens' => max(64, min(4000, $maxTokens)),
            'messages' => $messages,
        ];
        $system = isset($in['system']) && is_string($in['system']) ? trim(Str::sub($in['system'], 12000)) : '';
        if ($system !== '') {
            $body['system'] = $system;
        }

        $base = rtrim($this->config->str('ai.api_base', 'https://api.anthropic.com'), '/');
        $r = $this->http->request('POST', $base . '/v1/messages', [
            'x-api-key: ' . $this->config->str('ai.api_key'),
            'anthropic-version: ' . $this->config->str('ai.version', '2026-10-21'),
            'content-type: application/json',
        ], Json::encode($body), 60);

        if ($r['status'] === 429) {
            throw new HttpException(429, 'rate_limited', 'La IA está recibiendo muchas consultas. Prueba en un momento.');
        }
        if ($r['status'] === 529 || $r['status'] === 503) {
            throw new HttpException(503, 'overloaded', 'La IA está saturada ahora mismo. Prueba en un momento.');
        }
        if ($r['status'] !== 200 || !is_array($r['json'])) {
            error_log('[The Value] IA: HTTP ' . $r['status'] . ' ' . substr((string) $r['body'], 0, 300));
            throw new HttpException(502, 'ai_error', 'La IA no respondió. Prueba de nuevo.');
        }
        $text = '';
        foreach (($r['json']['content'] ?? []) as $block) {
            if (is_array($block) && ($block['type'] ?? '') === 'text') {
                $text .= (string) ($block['text'] ?? '');
            }
        }
        return trim($text);
    }

    /** Normaliza la conversación: turnos alternos, empieza por el usuario, máximo 40 mensajes. */
    private function messages(array $in): array
    {
        $out = [];
        if (isset($in['messages']) && is_array($in['messages'])) {
            foreach (array_slice($in['messages'], -40) as $m) {
                if (!is_array($m)) {
                    continue;
                }
                $role = ($m['role'] ?? '') === 'assistant' ? 'assistant' : 'user';
                $content = is_string($m['content'] ?? null) ? trim(Str::sub($m['content'], 40000)) : '';
                if ($content === '') {
                    continue;
                }
                $n = count($out);
                if ($n && $out[$n - 1]['role'] === $role) {
                    $out[$n - 1]['content'] .= "\n\n" . $content;
                } else {
                    $out[] = ['role' => $role, 'content' => $content];
                }
            }
        } elseif (isset($in['prompt']) && is_string($in['prompt'])) {
            $out[] = ['role' => 'user', 'content' => Str::sub($in['prompt'], 40000)];
        }
        while ($out && $out[0]['role'] !== 'user') {
            array_shift($out);
        }
        return $out;
    }
}
