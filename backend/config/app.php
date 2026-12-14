<?php

/**
 * Configuración de la aplicación. Los secretos NO se escriben aquí: salen del archivo .env
 * (ver .env.example). Aquí solo hay valores por defecto no sensibles.
 */

declare(strict_types=1);

use TheValue\Core\Env;

$env = Env::str('APP_ENV', 'production') === 'local' ? 'local' : 'production';
$dbPath = Env::str('DB_PATH', '');
if ($dbPath !== '' && !preg_match('#^([A-Za-z]:)?[\\\\/]#', $dbPath)) {
    $dbPath = TV_BACKEND . '/' . $dbPath;   // ruta relativa a backend/
}

return [
    'env' => $env,
    // En producción nunca se muestran mensajes internos de error, aunque APP_DEBUG=true.
    'debug' => $env === 'local' && Env::bool('APP_DEBUG'),
    'key' => Env::str('APP_KEY'),
    'site_url' => Env::str('APP_URL'),
    'app_path' => Env::str('APP_PANEL_PATH', 'app/'),
    'timezone' => Env::str('APP_TIMEZONE', 'America/Bogota'),
    'max_body_mb' => Env::int('APP_MAX_BODY_MB', 10),
    'cors_origins' => Env::list('CORS_ORIGINS'),
    'trusted_proxies' => Env::list('TRUSTED_PROXIES'),

    'db' => [
        // Todo sale del .env: aquí nunca se escriben usuarios ni contraseñas.
        'driver' => Env::str('DB_DRIVER', 'mysql') === 'sqlite' ? 'sqlite' : 'mysql',
        'host' => Env::str('DB_HOST', 'localhost'),
        'port' => Env::int('DB_PORT', 3306),
        'name' => Env::str('DB_NAME'),
        'user' => Env::str('DB_USER'),
        'pass' => Env::str('DB_PASS'),
        'path' => $dbPath,
    ],

    'mail' => [
        'from' => Env::str('MAIL_FROM'),
        'from_name' => Env::str('MAIL_FROM_NAME', 'The Value'),
        'log' => $env === 'local' ? Env::str('MAIL_LOG') : '',   // solo en local: guarda los correos en un archivo
        // SMTP recomendado en Hostinger (allí mail() suele estar deshabilitada y los correos caen en spam).
        'smtp' => [
            'host' => Env::str('MAIL_SMTP_HOST'),
            'port' => Env::int('MAIL_SMTP_PORT', 465),
            'user' => Env::str('MAIL_SMTP_USER'),
            'pass' => Env::str('MAIL_SMTP_PASS'),
            'secure' => Env::str('MAIL_SMTP_SECURE', 'ssl'),     // ssl (465) · tls (587) · '' (sin cifrar)
        ],
    ],

    'signup' => [
        // 'email' = el registro web exige validar el correo con un código; 'off' = no se exige (modo demostración)
        'verify' => Env::str('SIGNUP_VERIFY', 'email'),
    ],

    'session_days' => Env::int('SESSION_DAYS', 30),
    'trial_days_default' => Env::int('TRIAL_DAYS_DEFAULT', 10),
    'demo_login' => Env::bool('DEMO_LOGIN'),
    'demo_payments' => Env::bool('DEMO_PAYMENTS'),
    'upload_max_mb' => Env::int('UPLOAD_MAX_MB', 5),
    'community_image_max_mb' => Env::int('COMMUNITY_IMAGE_MAX_MB', 10),
    'community_video_max_mb' => Env::int('COMMUNITY_VIDEO_MAX_MB', 100),

    'install' => [
        'token' => Env::str('INSTALL_TOKEN'),
    ],

    'stripe' => [
        'secret_key' => Env::str('STRIPE_SECRET_KEY'),
        'webhook_secret' => Env::str('STRIPE_WEBHOOK_SECRET'),
        'api_base' => Env::str('STRIPE_API_BASE', 'https://api.stripe.com'),
    ],

    'paypal' => [
        'mode' => Env::str('PAYPAL_MODE', 'sandbox') === 'live' ? 'live' : 'sandbox',
        'client_id' => Env::str('PAYPAL_CLIENT_ID'),
        'secret' => Env::str('PAYPAL_SECRET'),
        'webhook_id' => Env::str('PAYPAL_WEBHOOK_ID'),
        'api_base' => Env::str('PAYPAL_API_BASE'),
    ],

    'ai' => [
        'api_key' => Env::str('AI_API_KEY'),
        'model' => Env::str('AI_MODEL', 'claude-haiku-5-5'),
        'version' => Env::str('AI_API_VERSION', '2026-10-21'),
        'max_tokens' => Env::int('AI_MAX_TOKENS', 900),
        'per_hour' => Env::int('AI_PER_HOUR', 40),
        'api_base' => Env::str('AI_API_BASE', 'https://api.anthropic.com'),
    ],

    'whatsapp' => [
        'number' => Env::str('WHATSAPP_NUMBER'),
        'phone_number_id' => Env::str('WHATSAPP_PHONE_NUMBER_ID'),
        'business_account_id' => Env::str('WHATSAPP_BUSINESS_ACCOUNT_ID'),
        'token' => Env::str('WHATSAPP_TOKEN'),
        'app_secret' => Env::str('WHATSAPP_APP_SECRET'),
        'verify_token' => Env::str('WHATSAPP_VERIFY_TOKEN'),
        'graph_version' => Env::str('WHATSAPP_GRAPH_VERSION', 'v27.0'),
        'confirm' => Env::str('WHATSAPP_CONFIRM', 'first'),
        'api_base' => Env::str('WHATSAPP_API_BASE', 'https://graph.facebook.com'),
    ],
];
