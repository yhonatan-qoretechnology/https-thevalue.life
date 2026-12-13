/* ==========================================================================
   PAGOS · configura aquí tus cuentas de Stripe y PayPal
   --------------------------------------------------------------------------
   Con el servidor instalado (carpeta api/ en Hostinger), los precios, la prueba
   gratis y los enlaces que pongas en Administración → Planes tienen prioridad.
   Las claves secretas van en el archivo .env del servidor, nunca aquí. Ver GUIA-HOSTINGER.md.

   STRIPE (tarjeta, Apple Pay, Google Pay)
     1. En dashboard.stripe.com → Payment Links, crea un enlace por plan:
        · Pro · Programa completo: pago único de 64,44 €
        · Básico · Mensual: suscripción de 9,99 € al mes
     2. En cada enlace, en "Después del pago", elige "Redirigir a tu web" y pon
        https://TU-DOMINIO/?session_id={CHECKOUT_SESSION_ID}#pago-ok
     3. Pega las URL (https://buy.stripe.com/...) abajo.
   PAYPAL
     1. En developer.paypal.com → Apps & Credentials, crea una app y copia su
        Client ID (Sandbox para probar, Live para cobrar de verdad).
     2. Para el plan Básico mensual, crea un plan de suscripción (Billing plans)
        de 9,99 € al mes y pega su ID (empieza por P-).
   Mientras falte un dato, ese método funciona en MODO DEMOSTRACIÓN: el pago
   se simula, se avisa en pantalla y no se cobra nada.
   ========================================================================== */
window.TV_PAY = {
  moneda: 'EUR',
  tasaCOP: 3800,   /* pesos colombianos por euro, solo para mostrar el precio aproximado a quien vive en Colombia */
  diasPrueba: 10,    // días de Pro gratis al crear la cuenta (lanzamiento)
  stripe: {
    pro: '',       // Pro · Programa completo, p. ej. 'https://buy.stripe.com/abc123'
    basico: ''     // Básico · Mensual, p. ej. 'https://buy.stripe.com/def456'
  },
  paypal: {
    clientId: '',      // Client ID de tu app de PayPal
    planMensual: ''    // ID del plan de suscripción del Básico mensual, p. ej. 'P-1AB23456CD789012E'
  },
  appUrl: 'app/'   // dónde está el panel con el inicio de sesión
};

/* ==========================================================================
   Movimiento: aparición al hacer scroll, héroe, parallax, tarjetas que se
   inclinan, botones magnéticos, carrusel arrastrable, contadores y gráficos.
   Todo respeta "reducir movimiento" del sistema.
   ========================================================================== */
