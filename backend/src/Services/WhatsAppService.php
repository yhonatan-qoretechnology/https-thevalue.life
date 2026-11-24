<?php
declare(strict_types=1);

namespace TheValue\Services;

use TheValue\Core\Config;
use TheValue\Core\Database;
use TheValue\Core\HttpException;
use TheValue\Models\Document;
use TheValue\Models\User;
use TheValue\Models\WebhookEvent;
use TheValue\Models\WhatsAppCode;
use TheValue\Models\WhatsAppLink;
use TheValue\Security\RateLimiter;
use TheValue\Support\Json;
use TheValue\Support\Str;
use TheValue\Support\Time;

/**
 * WhatsApp (Cloud API de Meta) → Mi diario.
 * 1. En la app, «Conectar WhatsApp» crea un código VALUE-XXXXXX.
 * 2. La persona lo envía al número de The Value; el webhook une ese número a su cuenta.
 * 3. Cada texto que manda se guarda como nota en data/users/<id>/app/journalNotes/<id>.
 */
final class WhatsAppService
{
    private const CODE_ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
    private const MONTHS = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];

    public function __construct(
        private Config $config,
        private HttpClient $http,
        private Database $db,
        private WhatsAppLink $links,
        private WhatsAppCode $codes,
        private WebhookEvent $events,
        private User $users,
        private Document $documents,
        private RateLimiter $rate
    ) {
    }

    /* ---------- Configuración ---------- */

    private function cfg(string $key, string $default = ''): string
    {
        return $this->config->str('whatsapp.' . $key, $default);
    }

    public function number(): string
    {
        return Str::digits($this->cfg('number'));
    }

    public function enabled(): bool
    {
        return $this->cfg('token') !== '' && $this->cfg('phone_number_id') !== '' && $this->cfg('verify_token') !== '' && $this->number() !== '';
    }

    public function publicInfo(): array
    {
        return ['enabled' => $this->enabled(), 'number' => $this->enabled() ? $this->number() : ''];
    }

    public function linkUrl(string $text = ''): string
    {
        return 'https://wa.me/' . $this->number() . ($text !== '' ? '?text=' . rawurlencode($text) : '');
    }

    public function timezone(mixed $tz): string
    {
        $list = timezone_identifiers_list();
        if (is_string($tz) && $tz !== '' && in_array($tz, $list, true)) {
            return $tz;
        }
        $default = $this->config->str('timezone', 'America/Bogota');
        return in_array($default, $list, true) ? $default : 'UTC';
    }

    public function confirmMode(): string
    {
        $c = strtolower($this->cfg('confirm', 'first'));
        return in_array($c, ['all', 'first', 'none'], true) ? $c : 'first';
    }

    /* ---------- Rutas de la app ---------- */

    public function status(string $userId): array
    {
        $link = $this->links->findByUser($userId);
        $on = $this->enabled();
        return [
            'enabled' => $on, 'number' => $on ? $this->number() : '',
            'linked' => (bool) $link, 'phone' => $link ? self::mask((string) $link['wa_id']) : '',
            'linkedAt' => $link ? Time::iso($link['linked_at']) : null,
            'url' => $on ? $this->linkUrl() : '',
        ];
    }

    public function createLinkCode(string $userId, mixed $tz): array
    {
        if (!$this->enabled()) {
            throw new HttpException(503, 'not_enabled', 'WhatsApp aún no está configurado en este servidor.');
        }
        if (!$this->rate->hit('walink:' . $userId, 12, 3600)) {
            throw new HttpException(429, 'rate_limited', 'Has pedido muchos códigos. Prueba en un rato.');
        }
        do {
            $code = 'VALUE-';
            for ($i = 0; $i < 6; $i++) {
                $code .= self::CODE_ALPHABET[random_int(0, strlen(self::CODE_ALPHABET) - 1)];
            }
        } while ($this->codes->exists($code));
        $expires = time() + 15 * 60;
        $this->codes->replaceForUser($code, $userId, $this->timezone($tz), Time::dt($expires));
        return ['code' => $code, 'number' => $this->number(), 'url' => $this->linkUrl('VINCULAR ' . $code), 'expiresAt' => Time::isoFromTs($expires)];
    }

    public function unlink(string $userId): void
    {
        $this->links->unlinkUser($userId);
        $this->codes->deleteForUser($userId);
    }

    /* ---------- Webhook ---------- */

    public function verifyChallenge(string $mode, string $token, string $challenge): bool
    {
        $want = $this->cfg('verify_token');
        return $mode === 'subscribe' && $want !== '' && hash_equals($want, $token) && preg_match('/^[A-Za-z0-9._\-]{1,200}$/', $challenge) === 1;
    }

    /** Firma X-Hub-Signature-256 de Meta (HMAC-SHA256 con el App Secret). */
    public function verifySignature(string $payload, string $signature): bool
    {
        $secret = $this->cfg('app_secret');
        if ($secret === '') {
            error_log('[The Value] WhatsApp: falta WHATSAPP_APP_SECRET en .env; se rechaza el aviso.');
            throw new HttpException(503, 'not_enabled', 'WhatsApp no está configurado.');
        }
        return hash_equals('sha256=' . hash_hmac('sha256', $payload, $secret), $signature);
    }

    /** Procesa el aviso. Devuelve false si algún mensaje falló (Meta lo reintentará). */
    public function processWebhook(array $payload): bool
    {
        if (($payload['object'] ?? '') !== 'whatsapp_business_account') {
            return true;
        }
        $ok = true;
        foreach (($payload['entry'] ?? []) as $entry) {
            foreach ((is_array($entry) ? ($entry['changes'] ?? []) : []) as $change) {
                if (!is_array($change) || ($change['field'] ?? '') !== 'messages' || !is_array($change['value'] ?? null)) {
                    continue;
                }
                $pid = (string) ($change['value']['metadata']['phone_number_id'] ?? '');
                if ($pid !== '' && $pid !== $this->cfg('phone_number_id')) {
                    continue;   // otro número de la misma cuenta
                }
                foreach (($change['value']['messages'] ?? []) as $m) {
                    if (!is_array($m)) {
                        continue;
                    }
                    try {
                        $this->handleMessage($m);
                    } catch (\Throwable $e) {
                        // Falló a medias: se olvida el aviso para que el reintento de Meta lo procese.
                        error_log('[The Value] WhatsApp: ' . $e->getMessage());
                        try {
                            $this->events->forget('whatsapp', (string) ($m['id'] ?? ''));
                        } catch (\Throwable $ignored) {
                        }
                        $ok = false;
                    }
                }
            }
        }
        return $ok;
    }

    private function handleMessage(array $m): void
    {
        $id = (string) ($m['id'] ?? '');
        $from = Str::digits((string) ($m['from'] ?? ''));
        if ($id === '' || $from === '' || strlen($from) > 20) {
            return;
        }
        if (!$this->events->record('whatsapp', $id, 'message')) {
            return;   // Meta reintenta: si ya lo procesamos, no se repite
        }
        if (!$this->rate->hit('wa:' . $from, 60, 3600)) {
            return;
        }
        $type = (string) ($m['type'] ?? '');
        $text = $type === 'text' ? trim((string) ($m['text']['body'] ?? '')) : '';

        if (preg_match('/\b(VALUE-[A-Z0-9]{6})\b/i', $text, $mm)) {
            $this->linkWithCode($from, strtoupper($mm[1]));
            return;
        }

        $link = $this->links->findByPhone($from);
        if (!$link) {
            if ($this->rate->hit('wanew:' . $from, 1, 86400)) {   // una vez al día: cada respuesta cuesta
                $this->send($from, 'Hola 👋 Soy The Value. Para guardar notas en tu diario, conecta antes tu WhatsApp: abre la app → Mi diario → «Conectar WhatsApp».');
            }
            return;
        }
        $user = $this->users->find((string) $link['user_id']);
        if (!$user || $user['status'] !== 'active') {
            $this->send($from, 'Tu cuenta de The Value no está activa. Escríbenos si crees que es un error.');
            return;
        }
        $tz = new \DateTimeZone($this->timezone($link['tz']));
        $ts = (int) ($m['timestamp'] ?? 0);
        if ($ts <= 0 || $ts > time() + 300) {
            $ts = time();
        }
        $local = (new \DateTime('@' . $ts))->setTimezone($tz);
        $date = $local->format('Y-m-d');
        $command = Str::lower($text);

        if ($this->handleCommand($command, $from, $user, $date)) {
            return;
        }
        if ($type !== 'text' || $text === '') {
            if ($this->rate->hit('wamedia:' . $from, 1, 3600)) {
                $this->send($from, 'Por ahora solo guardo mensajes de texto. Escríbeme tu nota y la añado a tu diario. 🙏');
            }
            return;
        }
        $this->saveNote($user['id'], $id, $text, $date, $local->format('H:i'), $ts);
        $previous = $link['last_at'] ? (new \DateTime('@' . Time::ts($link['last_at'])))->setTimezone($tz)->format('Y-m-d') : '';
        $this->links->touch($from);
        $this->markRead($id);
        $mode = $this->confirmMode();
        if ($mode === 'all') {
            $this->send($from, '✍️ Guardado en tu diario del ' . self::dateLabel($date) . '.');
        } elseif ($mode === 'first' && $previous !== $date) {
            $this->send($from, '✍️ Guardado en tu diario del ' . self::dateLabel($date) . '. Lo verás en Mi diario. Las demás notas de hoy las guardo sin responder: te las marco como leídas.');
        }
    }

    private function linkWithCode(string $from, string $code): void
    {
        $row = $this->codes->find($code);
        if (!$row || Time::ts($row['expires_at']) < time()) {
            $this->send($from, 'Ese código no es válido o ya caducó. Pide uno nuevo en The Value → Mi diario → «Conectar WhatsApp».');
            return;
        }
        $user = $this->users->find((string) $row['user_id']);
        if (!$user || $user['status'] !== 'active') {
            return;
        }
        $this->db->transaction(function () use ($from, $user, $row): void {
            $this->links->link($from, $user['id'], $this->timezone($row['tz']));
            $this->codes->deleteForUser($user['id']);
        });
        $name = Str::firstWord((string) $user['name']);
        $this->send($from, '¡Listo' . ($name !== '' ? ', ' . $name : '') . '! 🙌 Tu WhatsApp ya está conectado a The Value. Escríbeme lo que quieras y lo guardo en tu diario de hoy. Escribe *ayuda* para ver más.');
    }

    private function handleCommand(string $command, string $from, array $user, string $date): bool
    {
        if (in_array($command, ['ayuda', 'help', 'menu', 'menú', '?', 'hola'], true)) {
            $this->send($from, ($command === 'hola' ? '¡Hola! ' : '') . "Así funciona ✍️\n• Escribe cualquier cosa y la guardo en tu diario de hoy (te la marco como leída).\n• *hoy*: te digo cuántas notas llevas hoy.\n• *desconectar*: dejo de guardar tus mensajes.\nTus notas aparecen en The Value → Mi diario.");
            return true;
        }
        if (in_array($command, ['desconectar', 'desvincular', 'salir', 'stop', 'baja'], true)) {
            $this->links->unlinkPhone($from);
            $this->send($from, 'Hecho. He desconectado tu WhatsApp: ya no guardo tus mensajes. Puedes volver a conectarlo desde Mi diario cuando quieras.');
            return true;
        }
        if ($command === 'hoy') {
            $n = $this->documents->countJournalNotes($user['id'], $date);
            $page = $this->documents->get('data/users/' . $user['id'] . '/app/journalEntries/' . $date);
            $hasPage = is_array($page) && trim((string) ($page['text'] ?? '')) !== '';
            $msg = $n
                ? 'Hoy llevas ' . $n . ($n === 1 ? ' nota nueva' : ' notas nuevas') . ' desde WhatsApp' . ($hasPage ? ', y tu página de hoy ya tiene texto' : '') . '. ✍️'
                : ($hasPage ? 'Tu página de hoy ya tiene texto. Escríbeme y añado otra nota. ✍️' : 'Hoy aún no tienes notas. Escríbeme lo que quieras y la guardo. ✍️');
            $this->send($from, $msg);
            return true;
        }
        return false;
    }

    private function saveNote(string $userId, string $messageId, string $text, string $date, string $time, int $ts): void
    {
        $noteId = 'wa' . substr(hash('sha256', $messageId), 0, 20);
        $this->documents->put(
            'data/users/' . $userId . '/app/journalNotes/' . $noteId,
            ['date' => $date, 'time' => $time, 'text' => Str::sub($text, 4000), 'at' => Time::isoFromTs($ts), 'source' => 'whatsapp'],
            'u:' . $userId,
            $userId
        );
    }

    /* ---------- Administración ---------- */

    public function adminStatus(string $webhookUrl): array
    {
        $need = ['number' => $this->number() !== '', 'phone_number_id' => $this->cfg('phone_number_id') !== '',
                 'token' => $this->cfg('token') !== '', 'app_secret' => $this->cfg('app_secret') !== '',
                 'verify_token' => $this->cfg('verify_token') !== ''];
        $missing = array_keys(array_filter($need, fn (bool $ok): bool => !$ok));
        $last = $this->events->lastAt('whatsapp');
        return [
            'ok' => true, 'enabled' => $this->enabled() && !in_array('app_secret', $missing, true),
            'missing' => array_map(fn (string $k): string => 'WHATSAPP_' . strtoupper($k), $missing),
            'webhook' => $webhookUrl, 'linked' => $this->links->count(),
            'lastAt' => $last ? Time::iso($last) : null, 'confirm' => $this->confirmMode(),
            'hasBusinessId' => $this->cfg('business_account_id') !== '',
        ];
    }

    /** Comprueba en vivo con Meta y, si hay business_account_id, suscribe la app a la cuenta. */
    public function adminCheck(): array
    {
        $out = [];
        $ver = rawurlencode($this->cfg('graph_version', 'v27.0'));
        $base = rtrim($this->cfg('api_base', 'https://graph.facebook.com'), '/');
        $auth = ['Authorization: Bearer ' . $this->cfg('token')];
        $r = $this->http->request('GET', $base . '/' . $ver . '/' . rawurlencode($this->cfg('phone_number_id')) . '?fields=display_phone_number,verified_name,quality_rating', $auth, null, 15);
        if ($r['status'] >= 200 && $r['status'] < 300 && is_array($r['json'])) {
            $out['phone'] = ['display' => (string) ($r['json']['display_phone_number'] ?? ''), 'name' => (string) ($r['json']['verified_name'] ?? ''),
                             'quality' => (string) ($r['json']['quality_rating'] ?? '')];
        } else {
            $out['error'] = self::metaError($r, $r['status'] ? 'Meta respondió con el código ' . $r['status'] . '.' : 'No se pudo conectar con Meta.');
        }
        $waba = $this->cfg('business_account_id');
        if ($waba !== '' && empty($out['error'])) {
            $s = $this->http->request('POST', $base . '/' . $ver . '/' . rawurlencode($waba) . '/subscribed_apps', $auth, '', 15);
            $out['subscribed'] = $s['status'] >= 200 && $s['status'] < 300 && is_array($s['json']) && !empty($s['json']['success']);
            if (!$out['subscribed']) {
                $out['subscribeError'] = self::metaError($s, 'No se pudo suscribir la app.');
            }
        }
        return $out;
    }

    /* ---------- Envío ---------- */

    /** Mensaje de servicio: Meta cobra a partir de 1.000 al mes por número, así que se responde solo cuando hace falta. */
    private function send(string $to, string $text): bool
    {
        return $this->post(['messaging_product' => 'whatsapp', 'recipient_type' => 'individual', 'to' => Str::digits($to),
            'type' => 'text', 'text' => ['preview_url' => false, 'body' => Str::sub($text, 4000)]]);
    }

    /** Los dos checks azules: la persona sabe que se guardó sin gastar un mensaje. */
    private function markRead(string $messageId): bool
    {
        return $messageId !== '' && $this->post(['messaging_product' => 'whatsapp', 'status' => 'read', 'message_id' => $messageId]);
    }

    private function post(array $body): bool
    {
        if (!$this->enabled()) {
            return false;
        }
        $base = rtrim($this->cfg('api_base', 'https://graph.facebook.com'), '/');
        $url = $base . '/' . rawurlencode($this->cfg('graph_version', 'v27.0')) . '/' . rawurlencode($this->cfg('phone_number_id')) . '/messages';
        try {
            $r = $this->http->request('POST', $url, ['Authorization: Bearer ' . $this->cfg('token'), 'Content-Type: application/json'],
                Json::encode($body), 15);
        } catch (\Throwable $e) {
            error_log('[The Value] WhatsApp: ' . $e->getMessage());
            return false;
        }
        $ok = $r['status'] >= 200 && $r['status'] < 300;
        if (!$ok) {
            error_log('[The Value] WhatsApp: HTTP ' . $r['status'] . ' ' . substr((string) $r['body'], 0, 300));
        }
        return $ok;
    }

    private static function metaError(array $r, string $fallback): string
    {
        return (is_array($r['json']) && isset($r['json']['error']['message'])) ? (string) $r['json']['error']['message'] : $fallback;
    }

    public static function mask(string $wa): string
    {
        $d = Str::digits($wa);
        if (strlen($d) < 6) {
            return '•••';
        }
        return '+' . substr($d, 0, strlen($d) > 11 ? 2 : 1) . ' ••• ••• ' . substr($d, -4, 2) . ' ' . substr($d, -2);
    }

    private static function dateLabel(string $date): string
    {
        $t = strtotime($date . ' 12:00:00 UTC');
        return $t ? ((int) gmdate('j', $t)) . ' de ' . self::MONTHS[(int) gmdate('n', $t) - 1] : $date;
    }
}
