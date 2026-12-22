<!-- ================= PLANES ================= -->
<div class="view" data-view="planes" hidden>
  <section class="block" style="padding-top:clamp(40px,5vw,72px)">
    <div class="wrap">
      <!-- Precios: tres tarjetas, la central destacada; euros o pesos colombianos aproximados -->
      <div class="ix-price" id="ix-price">
        <div class="ix-price-h">
          <span class="kicker">Planes</span>
          <h2 class="pg-h">El mismo programa completo. <em>Eliges cómo pagarlo.</em></h2>
          <div class="ix-cur" role="radiogroup" aria-label="Moneda">
            <button type="button" role="radio" aria-checked="true" class="is-on" data-cur="EUR">Euros</button>
            <button type="button" role="radio" aria-checked="false" data-cur="COP">Pesos colombianos</button>
          </div>
          <p class="ix-cur-n" hidden>Se cobra en euros. El precio en pesos es aproximado; tu banco aplica la tasa del día.</p>
        </div>
        <span hidden data-pp="pro.price">81,99 €</span><span hidden data-pp="pro.regular">182,75 €</span><span hidden data-pp="basico.price">9,99 €</span><span hidden data-pp="basico.regular">19,99 €</span>
        <div class="ix-cards">
          <article class="ix-c" data-trial-only>
            <span class="ix-c-k">Prueba</span>
            <h3>Gratis</h3>
            <p class="ix-c-p"><b class="ix-amt" data-eur="0">0 €</b></p>
            <p class="ix-c-d"><span data-trial-days>10</span> días con todo Pro desbloqueado. Sin tarjeta.</p>
            <ul class="ix-feats"><li>Los 11 programas y sus 136 lecciones</li><li>Tareas diarias y tu ICP cada semana</li><li>Ejercicio, nutrición y sueño</li><li>Comunidad y Mi diario</li></ul>
            <a class="ix-btn" href="#membresia" data-plan="pro">Empezar gratis</a>
          </article>
          <article class="ix-c ix-c-dark">
            <span class="ix-c-k"><em data-plan-tier="pro">Pro</em> · Recomendado</span>
            <h3>Programa completo</h3>
            <p class="ix-c-p"><s class="ix-amt" data-k="pro.regular"></s> <b class="ix-amt" data-k="pro.price"></b></p>
            <p class="ix-c-d">Pago único · 300 días · todo incluido.</p>
            <span class="ix-flag" data-plan-flag="pro" hidden></span>
            <ul class="ix-feats"><li>Los 11 programas y sus 136 lecciones</li><li>Tareas diarias y tu ICP cada semana</li><li>Ejercicio, nutrición y sueño</li><li>Comunidad y Mi diario</li><li>Garantía de 15 días</li></ul>
            <a class="ix-btn main" href="#membresia" data-plan="pro">Elegir Programa completo</a>
          </article>
          <article class="ix-c">
            <span class="ix-c-k">Mensual</span>
            <h3>Plan mensual</h3>
            <p class="ix-c-p"><s class="ix-amt" data-k="basico.regular"></s> <b class="ix-amt" data-k="basico.price"></b><small>/mes</small></p>
            <p class="ix-c-d">Programa completo · se cobra cada mes · cancelas cuando quieras.</p>
            <span class="ix-flag" data-plan-flag="basico" hidden></span>
            <ul class="ix-feats"><li>Los 11 programas y sus 136 lecciones</li><li>Tareas diarias y tu ICP cada semana</li><li>Ejercicio, nutrición y sueño</li><li>Comunidad y Mi diario</li><li>Garantía de 15 días</li></ul>
            <a class="ix-btn" href="#membresia" data-plan="basico">Elegir Mensual</a>
          </article>
        </div>
        <p class="ix-price-f">Pago seguro con Stripe o PayPal · IVA incluido según tu país</p>
      </div>
      <div class="trialx" data-trial-only>
        <span class="trialx-ic" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M20 12v8H4v-8M2 7h20v5H2zM12 22V7M12 7H7.5a2.5 2.5 0 1 1 0-5C11 2 12 7 12 7zM12 7h4.5a2.5 2.5 0 1 0 0-5C13 2 12 7 12 7z"/></svg></span>
        <div class="trialx-tx"><b>Pruébala <span data-trial-days>10</span> días gratis.</b><span>Sin tarjeta de crédito, sin compromiso. Tienes todo Pro desbloqueado desde el primer minuto y decides después.</span></div>
        <a class="btn primary trialx-cta" href="#membresia">Empezar gratis</a>
      </div>
      <div class="idea">
        <div>
          <span class="k">Nuestra idea</span>
          <h2>Una decisión al día.</h2>
          <p>Todo The Value cabe en este gesto. No te pedimos cambiar tu vida de golpe: cada día, una sola decisión que te acerca a tu mejor versión.</p>
          <div style="margin-top:32px"><div class="promise">
          <span class="k" style="font-size:15px;font-weight:700;letter-spacing:-0.005em;color:var(--gold)">Nuestra promesa</span>
          <div class="row"><span class="ic">1</span><div><b>Cada día sabrás qué decisión tomar.</b><span>Clara, concreta y pensada para tu fase.</span></div></div>
          <div class="row"><span class="ic">7</span><div><b>Cada semana verás tu ICP.</b><span>Con tus propios datos, sin promesas milagro.</span></div></div>
          </div>
          </div>
        </div>
        <form class="pay" id="pay2" aria-label="Elige tu plan">
          <div class="pay-img pay-art" aria-hidden="true"><span class="pa-ring"><svg viewBox="0 0 64 64"><defs><linearGradient id="pa-grad-2" x1="0" y1="0" x2="64" y2="64" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#F39143"/><stop offset=".55" stop-color="#E2687A"/><stop offset="1" stop-color="#C99BEA"/></linearGradient></defs><circle class="t" cx="32" cy="32" r="26"/><circle class="v" cx="32" cy="32" r="26" stroke="url(#pa-grad-2)"/></svg><span><span data-i18n="pa.day">Día</span><b>1</b><span data-i18n="pa.of">de 300</span></span></span><span class="pa-tx"><b data-i18n="pa.t">Tu programa de 300 días</b><span data-i18n="pa.l">Lecciones, tareas diarias, tu ICP cada semana y la comunidad.</span></span></div>
          <label class="opt"><input type="radio" name="plan2" value="completo" checked><span class="flag" data-plan-flag="pro">Lanzamiento · Ahorra 50 %</span><span class="dot"></span><span class="nm"><b><em class="tier pro" data-plan-tier="pro">Pro</em> Programa completo</b><small>Todo incluido · 300 días · pago único</small></span><span class="pr" data-plan-price="pro"><s>182,75 €</s> <b>81,99 €</b></span></label>
          <label class="opt"><input type="radio" name="plan2" value="mensual"><span class="flag" data-plan-flag="basico">Lanzamiento · Ahorra 50 %</span><span class="dot"></span><span class="nm"><b>Mensual</b><small>Programa completo · se cobra cada mes</small></span><span class="pr" data-plan-price="basico"><s>19,99 €</s> <b>9,99 €</b><small>/mes</small></span></label>
          <a class="pay-cta" id="pay-cta2" href="#membresia">Conseguir esta oferta</a>
          <p class="pay-trial" data-trial-only><svg viewBox="0 0 24 24"><path d="M20 12v8H4v-8M2 7h20v5H2zM12 22V7M12 7H7.5a2.5 2.5 0 1 1 0-5C11 2 12 7 12 7zM12 7h4.5a2.5 2.5 0 1 0 0-5C13 2 12 7 12 7z"/></svg><span>Lanzamiento: empiezas con <b><span data-trial-days>10</span> días de Pro gratis</b>, sin tarjeta.</span></p>
          <div class="pay-m"><span>VISA</span><span>Mastercard</span><span>AMEX</span><span>Apple Pay</span><span>Google Pay</span><span>PayPal</span></div>
          <p class="pay-f">Pago seguro con Stripe o PayPal · IVA incluido según tu país</p>
        </form>
      </div>
    </div>
  </section>
</div>

