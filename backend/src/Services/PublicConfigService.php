<?php
declare(strict_types=1);

namespace TheValue\Services;

use TheValue\Core\Config;
use TheValue\Models\Document;

/** Lo que la web y la app pueden saber sin iniciar sesión. Nunca incluye secretos. */
final class PublicConfigService
{
    public function __construct(
        private Config $config,
        private PlanService $plans,
        private WhatsAppService $whatsapp,
        private Document $documents
    ) {
    }

    public function build(): array
    {
        $p = $this->plans->all();
        $plans = [];
        foreach ($p['plans'] as $k => $P) {
            $plans[$k] = ['name' => $P['name'], 'label' => $P['label'], 'price' => $P['price'], 'regular' => $P['regular'],
                          'billing' => $P['billing'], 'durationDays' => $P['durationDays'],
                          'stripeLink' => $P['stripeLink'], 'paypalPlanId' => $P['paypalPlanId']];
        }
        $site = $this->documents->get('cms/site');
        return [
            'currency' => $p['currency'], 'trial' => $p['trial'], 'plans' => $plans, 'basicAccess' => $p['basicAccess'],
            'payments' => [
                'stripe' => $this->config->str('stripe.secret_key') !== '',
                'paypal' => $this->config->str('paypal.client_id') !== '' && $this->config->str('paypal.secret') !== '',
                'paypalClientId' => $this->config->str('paypal.client_id'),   // el Client ID es público por diseño
                'demo' => $this->plans->demoPaymentsEnabled(),
            ],
            'ai' => $this->config->str('ai.api_key') !== '',
            'signupVerify' => $this->config->str('signup.verify', 'email') === 'email',
            'whatsapp' => $this->whatsapp->publicInfo(),
            'site' => is_array($site) ? $site : new \stdClass(),
        ];
    }
}
