<!-- ================= MEMBRESÍA ================= -->
<div class="view" data-view="membresia" hidden>
  <section class="ob">
    <div class="ob-glow" aria-hidden="true"><i></i><i></i><i></i></div>
    <div class="ob-wrap">
      <aside class="ob-side">
        <span class="ob-k">Empieza ahora</span>
        <h1>Tu día 1 empieza <span class="hl">con una decisión.</span></h1>
        <p>Cinco pasos y estás dentro. Menos de dos minutos.</p>
        <ol class="ob-steps" id="ob-steps">
          <li data-i="0"><span>1</span>Quién eres</li>
          <li data-i="1"><span>2</span>Contacto</li>
          <li data-i="2"><span>3</span>Verificación</li>
          <li data-i="3"><span>4</span>Tu cuenta</li>
          <li data-i="4"><span>5</span>Plan y pago</li>
        </ol>
      </aside>
      <form class="ob-card" id="ob" novalidate autocomplete="on">
        <div class="ob-bar"><i id="ob-prog"></i></div>

        <fieldset class="ob-step" data-step="0">
          <legend><small>Paso 1 de 5</small>¿Cómo te llamas?</legend>
          <div class="ob-row2">
            <label class="fl"><input name="nombre" required maxlength="60" autocomplete="given-name" placeholder=" "><span>Nombre</span></label>
            <label class="fl"><input name="apellidos" required maxlength="60" autocomplete="family-name" placeholder=" "><span>Apellidos</span></label>
          </div>
          <p class="ob-err" data-err="0"></p>
        </fieldset>

        <fieldset class="ob-step" data-step="1" hidden>
          <legend><small>Paso 2 de 5</small>Encantados, <span id="ob-hi">tú</span>. ¿Dónde te encontramos?</legend>
          <div class="ob-q" id="ob-pais-q">¿Dónde vives?</div>
          <div class="ob-seg" role="radiogroup" aria-labelledby="ob-pais-q">
            <label><input type="radio" name="pais" value="CO"><span><svg viewBox="0 0 24 24"><path d="M12 21s-6.5-5.6-6.5-11a6.5 6.5 0 0 1 13 0c0 5.4-6.5 11-6.5 11z"/><circle cx="12" cy="10" r="2.4"/></svg>Colombia</span></label>
            <label><input type="radio" name="pais" value="ES"><span><svg viewBox="0 0 24 24"><path d="M12 21s-6.5-5.6-6.5-11a6.5 6.5 0 0 1 13 0c0 5.4-6.5 11-6.5 11z"/><circle cx="12" cy="10" r="2.4"/></svg>España</span></label>
          </div>
          <div class="ob-tel">
            <label class="fl sel"><select name="prefijo" autocomplete="tel-country-code"><option>+34</option><option>+52</option><option>+57</option><option>+1</option><option>+54</option><option>+56</option><option>+51</option></select><span>Prefijo</span></label>
            <label class="fl"><input name="telefono" type="tel" inputmode="tel" required autocomplete="tel-national" placeholder=" "><span>Teléfono</span></label>
          </div>
          <label class="fl"><input name="email" type="email" required autocomplete="email" placeholder=" "><span>Correo electrónico</span></label>
          <div class="ob-q">¿Cómo quieres verificar tus datos?</div>
          <div class="ob-seg">
            <label><input type="radio" name="via" value="sms" checked><span><svg viewBox="0 0 24 24"><rect x="6" y="2.5" width="12" height="19" rx="3"/><path d="M11 18h2"/></svg>Por SMS</span></label>
            <label><input type="radio" name="via" value="email"><span><svg viewBox="0 0 24 24"><rect x="3" y="5" width="18" height="14" rx="2.5"/><path d="M3.5 6.5l8.5 6 8.5-6"/></svg>Por correo</span></label>
          </div>
          <p class="ob-err" data-err="1"></p>
        </fieldset>

        <fieldset class="ob-step" data-step="2" hidden>
          <legend><small>Paso 3 de 5</small>Introduce tu código</legend>
          <p class="ob-sub">Te hemos enviado un código de 6 dígitos <span id="ob-dest"></span>.</p>
          <div class="ob-code" id="ob-code">
            <input inputmode="numeric" maxlength="1" aria-label="Dígito 1"><input inputmode="numeric" maxlength="1" aria-label="Dígito 2"><input inputmode="numeric" maxlength="1" aria-label="Dígito 3"><input inputmode="numeric" maxlength="1" aria-label="Dígito 4"><input inputmode="numeric" maxlength="1" aria-label="Dígito 5"><input inputmode="numeric" maxlength="1" aria-label="Dígito 6">
          </div>
          <div class="ob-resend"><button type="button" id="ob-resend" disabled>Reenviar código <span id="ob-timer">(30 s)</span></button><button type="button" id="ob-switch">Cambiar a <span id="ob-other">correo</span></button></div>
          <p class="ob-demo">Demo: el código es <b id="ob-demo"></b></p>
          <p class="ob-err" data-err="2"></p>
        </fieldset>

        <fieldset class="ob-step" data-step="3" hidden>
          <legend><small>Paso 4 de 5</small>Crea tu cuenta</legend>
          <p class="ob-sub">Elige tu nombre de usuario y una contraseña. Entrarás a la app con tu correo y esta contraseña.</p>
          <label class="fl"><input name="usuario" required autocomplete="username" autocapitalize="none" spellcheck="false" maxlength="20" placeholder=" " aria-describedby="ob-uhint"><span>Usuario</span></label>
          <p class="ob-uhint" id="ob-uhint" aria-live="polite"></p>
          <label class="fl pw"><input name="password" type="password" required autocomplete="new-password" placeholder=" "><span>Contraseña</span><button type="button" class="eye" aria-label="Mostrar contraseña"><svg viewBox="0 0 24 24"><path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/></svg></button></label>
          <div class="ob-meter" id="ob-meter"><i></i><i></i><i></i><i></i><span>Mínimo 8 caracteres, una mayúscula y un número</span></div>
          <label class="fl pw"><input name="password2" type="password" required autocomplete="new-password" placeholder=" "><span>Repite la contraseña</span><button type="button" class="eye" aria-label="Mostrar contraseña"><svg viewBox="0 0 24 24"><path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/></svg></button></label>
          <div class="ob-consent" role="group" aria-label="Consentimientos">
          <label class="ob-check"><input type="checkbox" name="terms"><span></span><em class="tx">He leído y acepto los <a href="#terminos" target="_blank">términos y condiciones</a> y la <a href="#privacidad" target="_blank">política de privacidad</a>. <b class="req">Obligatorio</b></em></label>
          <label class="ob-check"><input type="checkbox" name="health"><span></span><em class="tx">Consiento que se traten mis datos emocionales y de bienestar para personalizar el programa. <b class="req">Obligatorio</b></em></label>
          <label class="ob-check"><input type="checkbox" name="mkt"><span></span><em class="tx">Quiero recibir novedades y ofertas por correo. <b class="opt">Opcional</b></em></label>
          </div>
          <p class="ob-err" data-err="3"></p>
        </fieldset>

        <fieldset class="ob-step" data-step="4" hidden>
          <legend><small>Paso 5 de 5</small>Elige tu plan y paga seguro</legend>
          <div class="ob-plans">
            <p class="ob-trial" data-trial-only><svg viewBox="0 0 24 24"><path d="M20 12v8H4v-8M2 7h20v5H2zM12 22V7M12 7H7.5a2.5 2.5 0 1 1 0-5C11 2 12 7 12 7zM12 7h4.5a2.5 2.5 0 1 0 0-5C13 2 12 7 12 7z"/></svg><span><b>Lanzamiento: <span data-trial-days>10</span> días de Pro gratis.</b> Tu cuenta empieza con todo desbloqueado. Elige plan ahora o cuando termine la prueba.</span></p>
            <label class="ob-plan"><input type="radio" name="plan" value="pro" checked><span class="flag" data-plan-flag="pro">Lanzamiento · Ahorra 50 %</span><span class="dot"></span><span class="nm"><b><em class="tier pro">Pro</em> Programa completo</b><small>Todo incluido · 300 días · pago único</small></span><span class="pr" data-plan-price="pro"><s>182,75 €</s> <b>81,99 €</b></span></label>
            <label class="ob-plan"><input type="radio" name="plan" value="basico"><span class="flag" data-plan-flag="basico">Lanzamiento · Ahorra 50 %</span><span class="dot"></span><span class="nm"><b>Mensual</b><small>Programa completo · pago mensual, cancela cuando quieras</small></span><span class="pr" data-plan-price="basico"><s>19,99 €</s> <b>9,99 €</b><small>/mes</small></span></label>
            <label class="ob-plan skip"><input type="radio" name="plan" value="ninguno"><span class="dot"></span><span class="nm"><b data-skip-title>Empezar con la prueba gratis</b><small><span data-trial-only><span data-trial-days>10</span> días de Pro sin tarjeta. </span>Solo crea tu cuenta y elige plan después.</small></span></label>
            <div class="ob-trust"><span><svg viewBox="0 0 24 24"><path d="M5 12l5 5 9-10"/></svg>Pago seguro con Stripe o PayPal</span><span><svg viewBox="0 0 24 24"><path d="M5 12l5 5 9-10"/></svg>Cancela cuando quieras</span></div>
          </div>
          <div class="pm" id="pm">
            <div class="ob-q">Método de pago</div>
            <div class="pm-seg" role="radiogroup" aria-label="Método de pago">
              <label class="pm-opt"><input type="radio" name="metodo" value="stripe" checked><span class="pm-card"><span class="pm-ic"><svg viewBox="0 0 24 24"><rect x="2.5" y="5" width="19" height="14" rx="2.5"/><path d="M2.5 10h19M6.5 15h4"/></svg></span><span class="pm-tx"><b>Tarjeta</b><small>Visa, Mastercard, Amex, Apple Pay y Google Pay · con Stripe</small></span><span class="pm-dot"></span></span></label>
              <label class="pm-opt"><input type="radio" name="metodo" value="paypal"><span class="pm-card"><span class="pm-ic"><svg viewBox="0 0 24 24"><path d="M19 7V5.5A1.5 1.5 0 0 0 17.5 4h-12A2.5 2.5 0 0 0 3 6.5v11A2.5 2.5 0 0 0 5.5 20h13a1.5 1.5 0 0 0 1.5-1.5V16"/><path d="M15 10h6v6h-6a3 3 0 0 1 0-6z"/><circle cx="16" cy="13" r=".6"/></svg></span><span class="pm-tx"><b>PayPal</b><small>Con tu cuenta PayPal o con tarjeta a través de PayPal</small></span><span class="pm-dot"></span></span></label>
            </div>
            <div class="pm-sum" id="pm-sum" aria-live="polite"></div>
            <div class="pm-demo" id="pm-demo" hidden><svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><path d="M12 11v6M12 7.5h.01"/></svg><span id="pm-demo-tx"></span></div>
            <div class="pm-pp" id="pm-pp" hidden></div>
            <p class="pm-safe"><svg viewBox="0 0 24 24"><rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/></svg><span>Pago cifrado. Los datos de tu tarjeta los gestionan Stripe o PayPal: nunca pasan por nuestros servidores.</span></p>
          </div>
          <p class="ob-err" data-err="4"></p>
        </fieldset>

        <div class="ob-step ob-done" data-step="5" hidden>
          <div class="ob-burst"><svg viewBox="0 0 24 24"><path d="M5 12l5 5 9-10"/></svg></div>
          <h2>¡Te damos la bienvenida a The Value, <span id="ob-name"></span>!</h2>
          <p id="ob-done-tx">Tu cuenta está lista.</p>
          <dl class="ob-receipt" id="ob-receipt" hidden></dl>
          <div class="ob-done-ctas"><a class="btn primary" id="ob-final" href="app/" data-app-link>Entrar a la app</a><a class="btn ghost" href="#inicio">Volver al inicio</a></div>
          <p class="ob-done-note" id="ob-done-note"></p>
        </div>

        <div class="ob-nav" id="ob-nav">
          <button type="button" class="ob-back" id="ob-back">← Atrás</button>
          <button type="submit" class="btn primary" id="ob-next">Continuar</button>
        </div>
      </form>
    </div>
  </section>
</div>

