(function(){
  /* ---------- Registro en 5 pasos + pago con Stripe o PayPal ----------
     Con servidor (carpeta api/ instalada en Hostinger) la cuenta se crea en la base de datos y
     cada pago se confirma en el servidor. Sin servidor, todo funciona en modo demostración. */
  var f=document.getElementById('ob'); if(!f) return;
  var CFG=window.TV_PAY||{};
  var steps=[].slice.call(f.querySelectorAll('.ob-step')), cur=0, code='', verified=false, timer=null, paying=false;
  var nextB=document.getElementById('ob-next'), backB=document.getElementById('ob-back'), nav=document.getElementById('ob-nav'), prog=document.getElementById('ob-prog');
  var side=[].slice.call(document.querySelectorAll('#ob-steps li')), boxes=[].slice.call(document.querySelectorAll('#ob-code input'));
  var pmBox=document.getElementById('pm'), sum=document.getElementById('pm-sum'), demoBox=document.getElementById('pm-demo'), demoTx=document.getElementById('pm-demo-tx'), pp=document.getElementById('pm-pp');
  var $=function(n){return f.elements[n];};
  var err=function(i,t){var e=f.querySelector('[data-err="'+i+'"]'); if(e) e.textContent=t||'';};
  var mark=function(el,ok){var l=el.closest('.fl'); if(l){l.classList.toggle('bad',!ok);l.classList.toggle('good',ok);} return ok;};
  var emailOk=function(v){return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v);};
  var telOk=function(v){return v.replace(/\D/g,'').length>=7;};
  function pwScore(v){var s=0;if(v.length>=8)s++;if(/[A-Z]/.test(v))s++;if(/\d/.test(v))s++;if(/[^A-Za-z0-9]/.test(v)||v.length>=12)s++;return v?s:0;}
  var reduce=false; try{ reduce=matchMedia('(prefers-reduced-motion: reduce)').matches; }catch(e){}
  /* País (Colombia o España): decide los alimentos de la app. El prefijo del teléfono lo sigue mientras no lo cambies tú. */
  var PAIS_PREFIX={CO:'+57',ES:'+34'}, prefTouched=false;
  function paisVal(){ var r=f.querySelector('[name=pais]:checked'); return r?r.value:''; }
  function paisRemember(){ var c=paisVal(); if(c) try{ localStorage.setItem('thevalue_country',c); }catch(e){} }
  (function(){
    var guess='ES';
    try{ var saved=localStorage.getItem('thevalue_country'); if(saved==='CO'||saved==='ES') guess=saved; else if(/^America\//.test(Intl.DateTimeFormat().resolvedOptions().timeZone||'')||/-CO$/i.test(navigator.language||'')) guess='CO'; }catch(e){}
    var r=f.querySelector('[name=pais][value="'+guess+'"]'); if(r) r.checked=true;
    var pf=$('prefijo'); if(!pf) return;
    pf.value=PAIS_PREFIX[guess];
    pf.addEventListener('change',function(){ prefTouched=true; });
    [].forEach.call(f.querySelectorAll('[name=pais]'),function(x){ x.addEventListener('change',function(){ if(!prefTouched) pf.value=PAIS_PREFIX[x.value]||pf.value; }); });
  })();


  /* Planes y precios. Con servidor se usan los del panel de administración. */
  var PLANS={
    pro:{tier:'Pro', name:'Programa completo', price:81.99, regular:182.75, recurring:false},
    basico:{tier:'Básico', name:'Plan mensual', price:9.99, regular:19.99, recurring:true}
  };
  var TRIAL={active:true, days:+(CFG.diasPrueba||10)};
  var LEGACY={completo:'pro', mensual:'basico'};
  function money(n){ return Number(n).toLocaleString('es-ES',{minimumFractionDigits:2,maximumFractionDigits:2})+' €'; }
  function selPlan(){ return (f.querySelector('[name=plan]:checked')||{}).value||'pro'; }
  function selMethod(){ return (f.querySelector('[name=metodo]:checked')||{}).value||'stripe'; }
  function stripeLink(plan){ var s=CFG.stripe||{}, u=String(s[plan]||s[plan==='pro'?'completo':'mensual']||'').trim(); return /^https:\/\/(buy|checkout)\.stripe\.com\/\S+$/.test(u)?u:''; }
  function ppPlanId(){ var p=CFG.paypal||{}; return p.planBasico||p.planMensual||''; }
  function paypalReady(plan){ var p=CFG.paypal||{}; if(!/^[A-Za-z0-9_-]{20,}$/.test(p.clientId||'')) return false; if(API.active && !API.cfg.payments.paypal) return false; return !PLANS[plan].recurring || /^P-[A-Z0-9]{10,}$/.test(ppPlanId()); }
  function demoAllowed(){ return !API.active || !!(API.cfg && API.cfg.payments && API.cfg.payments.demo); }
  function isDemo(plan,method){ return method==='paypal' ? !paypalReady(plan) : !stripeLink(plan); }

  /* ---------- Servidor ---------- */
  var API={active:false, cfg:null, token:null, user:null};
  try{ API.token=localStorage.getItem('thevalue_api_token'); }catch(e){}
  function api(route, body){
    var h={'Accept':'application/json'}; if(API.token) h['X-TV-Token']=API.token;
    var o={method: body?'POST':'GET', headers:h, credentials:'same-origin', cache:'no-store'};
    if(body){ h['Content-Type']='application/json'; o.body=JSON.stringify(body); }
    return fetch('api/?r='+route, o).then(function(r){
      return r.text().then(function(t){
        var j=null; try{ j=JSON.parse(t); }catch(e){}
        if(!r.ok || !j || j.ok===false){ var e2=new Error((j&&j.message)||'No se pudo conectar con el servidor.'); e2.status=r.status; e2.code=j&&j.error; e2.data=j; throw e2; }
        return j;
      });
    }, function(){ var e3=new Error('No se pudo conectar con el servidor.'); e3.status=0; throw e3; });
  }
  function applyServerConfig(c){
    if(!c) return;
    ['pro','basico'].forEach(function(k){
      var s=c.plans&&c.plans[k]; if(!s) return;
      PLANS[k].price=+s.price; PLANS[k].regular=s.regular!=null?+s.regular:null; PLANS[k].recurring=s.billing==='monthly';
      if(s.label) PLANS[k].name=s.label; if(s.name) PLANS[k].tier=s.name;
      if(s.stripeLink){ CFG.stripe=CFG.stripe||{}; CFG.stripe[k]=s.stripeLink; }
    });
    if(c.payments && c.payments.paypalClientId){ CFG.paypal=CFG.paypal||{}; CFG.paypal.clientId=c.payments.paypalClientId; }
    var ppb=c.plans&&c.plans.basico&&c.plans.basico.paypalPlanId; if(ppb){ CFG.paypal=CFG.paypal||{}; CFG.paypal.planBasico=ppb; }
    if(c.currency) CFG.moneda=c.currency;
    if(c.trial) TRIAL={active:!!c.trial.active, days:+c.trial.days||0};
    paintPrices();
  }
  /* Precios y días de prueba visibles en el formulario */
  function paintPrices(){
    [].forEach.call(document.querySelectorAll('[data-plan-price]'),function(el){
      var P=PLANS[el.getAttribute('data-plan-price')]; if(!P) return;
      el.innerHTML = P.recurring ? ((P.regular&&P.regular>P.price ? '<s>'+money(P.regular)+'</s> ' : '')+'<b>'+money(P.price)+'</b><small>/mes</small>') : (P.regular&&P.regular>P.price ? '<s>'+money(P.regular)+'</s> <b>'+money(P.price)+'</b>' : '<b>'+money(P.price)+'</b>');
    });
    [].forEach.call(document.querySelectorAll('[data-plan-flag]'),function(el){ var P=PLANS[el.getAttribute('data-plan-flag')]; if(P && P.regular && P.regular>P.price){ el.hidden=false; el.textContent='Lanzamiento · Ahorra '+Math.round((1-P.price/P.regular)*100)+' %'; } else if(P) el.hidden=true; });
    [].forEach.call(document.querySelectorAll('[data-trial-days]'),function(el){ el.textContent=TRIAL.days; });
    [].forEach.call(document.querySelectorAll('[data-trial-only]'),function(el){ el.hidden=!(TRIAL.active&&TRIAL.days>0); });
    [].forEach.call(document.querySelectorAll('[data-skip-title]'),function(el){ el.textContent=(TRIAL.active&&TRIAL.days>0)?'Empezar con la prueba gratis':'Omitir por ahora'; });
    [].forEach.call(document.querySelectorAll('[data-pp]'),function(el){ var a=el.getAttribute('data-pp').split('.'), P=PLANS[a[0]]; if(P && P[a[1]]!=null) el.textContent=money(P[a[1]]); });
    [].forEach.call(document.querySelectorAll('[data-plan-tier]'),function(el){ var P=PLANS[el.getAttribute('data-plan-tier')]; if(P&&P.tier) el.textContent=P.tier; });
    window.dispatchEvent(new CustomEvent('tv:prices'));
  }
  /* Sin servidor: lo que el administrador guardó en el panel abierto en este mismo navegador. */
  function localCms(k){ try{ var db=JSON.parse(localStorage.getItem('thevalue_local_db_v1')||'{}'); return db[k]||null; }catch(e){ return null; } }
  var apiReady=(location.protocol==='file:') ? Promise.resolve(null) : api('ping').then(function(j){
    if(j && j.app==='thevalue' && j.installed){ API.active=true; API.cfg=j.config||{payments:{}}; applyServerConfig(j.config); return j; }
    return null;
  }).catch(function(){ return null; });
  var lcPlans=localCms('cms/plans'); if(lcPlans) applyServerConfig(lcPlans);
  apiReady.then(function(j){ if(!j){ var lp=localCms('cms/plans'); if(lp) applyServerConfig(lp); } });
  /* La comparte el script de textos editables (cms_site.js) */
  window.tvSiteReady=apiReady.then(function(j){ return j ? (j.config||null) : {site:localCms('cms/site')}; });
  paintPrices();

  /* Cuentas de demostración (sin servidor), compartidas con la app en el mismo navegador.
     OJO: no es seguridad real; con servidor las cuentas viven en la base de datos. */
  var ACC_KEY='thevalue_accounts_v1', PEND_KEY='thevalue_checkout_v1';
  function tvHash(s){ var h1=0x811c9dc5, h2=0x9e3779b9; for(var i=0;i<s.length;i++){ var c=s.charCodeAt(i); h1=Math.imul(h1^c,16777619); h2=Math.imul(h2^c,2246822507)^(h2>>>13); } return (h1>>>0).toString(16)+(h2>>>0).toString(16); }
  function lsGet(k){ try{ return JSON.parse(localStorage.getItem(k)); }catch(e){ return null; } }
  function lsSet(k,v){ try{ if(v==null) localStorage.removeItem(k); else localStorage.setItem(k,JSON.stringify(v)); }catch(e){} }
  function saveAccount(patch){
    var list=lsGet(ACC_KEY); if(!Array.isArray(list)) list=[];
    var email=String(patch.email||'').toLowerCase(), i=-1;
    for(var k=0;k<list.length;k++){ if(list[k].email===email){ i=k; break; } }
    var acc=i>=0?list[i]:{id:'acc-'+tvHash(email), createdAt:new Date().toISOString()};
    for(var key in patch){ if(Object.prototype.hasOwnProperty.call(patch,key)) acc[key]=patch[key]; }
    acc.email=email;
    if(i>=0) list[i]=acc; else list.push(acc);
    lsSet(ACC_KEY,list); return acc;
  }
  function me(){
    var email=String($('email').value||'').trim().toLowerCase();
    var id = (API.active && API.user) ? API.user.id : 'acc-'+tvHash(email);
    return {id:id, email:email, user:$('usuario').value.trim(), name:$('nombre').value.trim().split(' ')[0]};
  }
  /* Usuario: se comprueba en vivo si está libre (con servidor, en la base de datos; sin él, en este navegador). */
  var uIn=$('usuario'), uHint=document.getElementById('ob-uhint'), uSeq=0, uTimer=0, uState={u:'',ok:null};
  var U_RESERVED=['admin','administrador','administracion','soporte','support','ayuda','help','info','contacto','thevalue','the.value','the_value','value','vdn','root','sistema','system','moderador','staff','equipo','coach','null','undefined'];
  function uNorm(v){ return String(v||'').trim().toLowerCase().replace(/^@+/,''); }
  function uErr(u){
    if(u.length<3||u.length>20) return 'El usuario necesita entre 3 y 20 caracteres.';
    if(!/^[a-z0-9](?:[a-z0-9._-]*[a-z0-9])?$/.test(u)||u.indexOf('..')>=0) return 'Usa letras sin tilde, números, punto, guion o guion bajo.';
    if(U_RESERVED.indexOf(u)>=0) return 'Ese nombre está reservado. Elige otro.';
    return '';
  }
  function uSay(kind,msg){ if(!uHint) return; uHint.className='ob-uhint'+(kind?' '+kind:''); uHint.textContent=msg; }
  function uSugs(s){ return s&&s.length ? ' Prueba con @'+s.slice(0,2).join(' o @')+'.' : ''; }
  if(uIn) uIn.addEventListener('input',function(){
    var c=uIn.value.toLowerCase().replace(/\s+/g,''); if(c!==uIn.value) uIn.value=c;
    clearTimeout(uTimer); var u=uNorm(uIn.value), my=++uSeq; uState={u:u,ok:null};
    if(!u){ uSay('',''); return; }
    var e=uErr(u); if(e){ uState.ok=false; uSay('bad',e); return; }
    uSay('','Comprobando si está libre…');
    uTimer=setTimeout(function(){
      function done(free,sugs){ if(my!==uSeq) return; uState.ok=free; uSay(free?'good':'bad', free ? '@'+u+' está disponible.' : '@'+u+' ya está en uso.'+uSugs(sugs)); }
      if(API.active) api('auth/username&u='+encodeURIComponent(u)).then(function(j){ done(!!j.available, j.suggestions); }, function(){ if(my===uSeq){ uState.ok=null; uSay('',''); } });
      else {
        var mail=String($('email').value||'').trim().toLowerCase(), list=lsGet(ACC_KEY)||[];
        var taken=list.some(function(a){ return uNorm(a.user)===u && a.email!==mail; });
        done(!taken, taken ? [u+String(new Date().getFullYear()).slice(2), u+'.tv'] : []);
      }
    },350);
  });
  window.TV_ACCOUNTS={save:saveAccount, get:function(){ var l=lsGet(ACC_KEY); return Array.isArray(l)?l:[]; }, pendingKey:PEND_KEY, money:money, plans:PLANS};

  /* Nombre y apellidos: al menos dos letras, sin símbolos de código, hasta 60 caracteres */
  function p22Name(v){ v=String(v||'').trim(); return v.length>1 && v.length<=60 && /\p{L}.*\p{L}|\p{L}{2}/u.test(v) && !/[<>{}\[\]\\|=@#$%^*_~`"]/.test(v) && !/^[\d\s.'-]+$/.test(v); }
  /* Con prueba gratis activa, se ofrece primero y viene marcada (la persona puede elegir un plan de pago) */
  var p22PlanSet=false;
  function p22PlanDefault(){
    if(p22PlanSet) return; p22PlanSet=true;
    if(!(TRIAL.active&&TRIAL.days>0)) return;
    var sk=f.querySelector('.ob-plan.skip'), first=f.querySelector('.ob-plan:not(.skip)');
    if(sk&&first&&first.parentNode===sk.parentNode) first.parentNode.insertBefore(sk, first);
    var r=f.querySelector('[name=plan][value=ninguno]'); if(r) r.checked=true;
  }
  function p22Cop(eur){ var t=+CFG.tasaCOP||0; if(!t||paisVal()!=='CO') return ''; return '<small class="ob-cop">Se cobra en euros. Son unos $ '+(Math.round(eur*t/1000)*1000).toLocaleString('es-CO')+' COP; tu banco aplica la tasa del día.</small>'; }

  function show(i){
    cur=i; paying=false; nextB.classList.remove('busy'); nextB.disabled=false;
    steps.forEach(function(s,k){s.hidden=k!==i;});
    prog.style.width=Math.min(100,(i+1)*20)+'%';
    side.forEach(function(li,k){li.classList.toggle('on',k===i);li.classList.toggle('ok',k<i);});
    backB.hidden=i===0||i===5; nav.hidden=i===5;
    nextB.hidden=false;
    nextB.textContent=i===1?'Enviar código':i===2?'Verificar':i===3?'Crear mi cuenta':'Continuar';
    if(i===4){ p22PlanDefault(); renderPay(false); } else { pp.hidden=true; }
    var first=steps[i].querySelector('input:not([type=radio]):not([type=checkbox])'); if(first&&i!==4) setTimeout(function(){first.focus({preventScroll:true});},80);
    if(i===2){boxes.forEach(function(b){b.value='';}); document.getElementById('ob-code').className='ob-code';}
    if(i===5) setTimeout(function(){ var a=document.getElementById('ob-final'); if(a) a.focus({preventScroll:true}); },120);
    /* Si la tarjeta quedó por encima de la pantalla (pasos largos en el móvil), vuelve a su inicio */
    var r=f.getBoundingClientRect(), top=(document.querySelector('header.nav')||{offsetHeight:70}).offsetHeight+12;
    if(r.top<top-4) window.scrollBy({top:r.top-top, behavior:reduce?'auto':'smooth'});
  }
  /* Con servidor (SIGNUP_VERIFY=email) el código se envía de verdad por correo; sin servidor, se muestra en pantalla (demo). */
  function srvVerify(){ return !!(API.active && API.cfg && API.cfg.signupVerify); }
  function resendTimer(){
    var rb=document.getElementById('ob-resend'), t=document.getElementById('ob-timer'), n=30; rb.disabled=true; clearInterval(timer);
    t.textContent='('+n+' s)'; timer=setInterval(function(){n--; t.textContent=n>0?'('+n+' s)':''; if(n<=0){clearInterval(timer);rb.disabled=false;}},1000);
  }
  function sendCode(){
    verified=false;
    var sv=srvVerify(), via= sv ? 'email' : f.querySelector('[name=via]:checked').value;
    document.getElementById('ob-dest').textContent= via==='sms' ? 'por SMS al '+$('prefijo').value+' '+$('telefono').value : 'a '+$('email').value;
    document.getElementById('ob-other').textContent= via==='sms' ? 'correo' : 'SMS';
    resendTimer();
    if(sv){ code=''; return api('auth/signup/code',{email:$('email').value.trim(), name:$('nombre').value.trim()}); }
    code=String(Math.floor(100000+Math.random()*900000));
    document.getElementById('ob-demo').textContent=code;
    return Promise.resolve();
  }
  function trialUntilISO(){ return (TRIAL.active&&TRIAL.days>0) ? new Date(Date.now()+TRIAL.days*864e5).toISOString() : null; }
  function validate(i){
    err(i,'');
    if(i===0){var a=mark($('nombre'),p22Name($('nombre').value)), b=mark($('apellidos'),p22Name($('apellidos').value)); if(!(a&&b)){err(0,'Escribe tu nombre y tus apellidos con letras.');return false;} document.getElementById('ob-hi').textContent=$('nombre').value.trim().split(' ')[0]; return true;}
    if(i===1){var t=mark($('telefono'),telOk($('telefono').value)), e=mark($('email'),emailOk($('email').value.trim())); if(!t||!e){err(1,!t&&!e?'Revisa tu teléfono y tu correo.':!t?'Revisa tu número de teléfono.':'Revisa tu correo electrónico.');return false;} paisRemember(); return true;}
    if(i===2){var v=boxes.map(function(b){return b.value;}).join(''); var c=document.getElementById('ob-code'); if(v.length<6){err(2,'Introduce los 6 dígitos.');return false;} if(srvVerify()) return true; if(v!==code){c.className='ob-code bad';err(2,'El código no es correcto. Inténtalo de nuevo.');return false;} c.className='ob-code good'; verified=true; return true;}
    if(i===3){var un=uNorm($('usuario').value), ue=uErr(un), u=mark($('usuario'),!ue&&!(uState.u===un&&uState.ok===false)), p=mark($('password'),pwScore($('password').value)>=3), p2=mark($('password2'),$('password2').value&&$('password2').value===$('password').value);
      if(!u){err(3, ue || 'Ese usuario ya está en uso. Elige otro.');return false;}
      if(!p){err(3,'La contraseña debe tener al menos 8 caracteres, una mayúscula y un número.');return false;}
      if(!p2){err(3,'Las contraseñas no coinciden.');return false;}
      if(!$('terms').checked){err(3,'Acepta los términos y la política de privacidad para continuar.');return false;} if(!$('health').checked){err(3,'Necesitamos tu consentimiento para tratar tus datos de bienestar.');return false;}
      if(!API.active){
        var m=me(), prev=null, list=lsGet(ACC_KEY)||[];
        for(var k=0;k<list.length;k++){ if(list[k].email===m.email){ prev=list[k]; break; } }
        saveAccount({email:m.email, user:m.user, name:m.name, country:paisVal(), last:$('apellidos').value.trim(), pass:tvHash(m.email+'|'+$('password').value), plan:prev?prev.plan:null, paid:prev?!!prev.paid:false, mkt:$('mkt').checked, trialUntil: prev&&prev.trialUntil ? prev.trialUntil : trialUntilISO()});
      }
      return true;}
    return true;
  }
  /* Con servidor: crea la cuenta de verdad (o reutiliza la ya creada si vuelves atrás). */
  function registerApi(){
    var m=me();
    if(API.user && API.user.email===m.email) return Promise.resolve(API.user);
    paying=true; nextB.classList.add('busy'); nextB.disabled=true; nextB.innerHTML='<span class="tv-spin" aria-hidden="true"></span><span>Creando tu cuenta…</span>';
    return api('auth/register',{email:m.email, password:$('password').value, name:$('nombre').value.trim(), last:$('apellidos').value.trim(), user:m.user,
      country:paisVal(), phone:$('telefono').value.trim(), prefix:($('prefijo')||{}).value||'', mkt:$('mkt').checked, health:$('health').checked, lang:(document.documentElement.lang||'es').slice(0,2)})
    .then(function(j){
      API.token=j.token; API.user=j.user;
      try{ localStorage.setItem('thevalue_api_token', j.token); localStorage.setItem('thevalue_api_user', JSON.stringify(j.user)); }catch(e){}
      return j.user;
    }, function(e){
      paying=false; nextB.classList.remove('busy'); nextB.disabled=false; nextB.textContent='Crear mi cuenta';
      if(e.code==='email_taken'){ mark($('email'),false); err(3,'Ya hay una cuenta con ese correo. Usa "Iniciar sesión" o vuelve atrás y cambia el correo.'); }
      else if(e.code==='username_taken'||e.code==='bad_username'){ mark($('usuario'),false); uState={u:uNorm($('usuario').value),ok:false}; uSay('bad', e.message+uSugs(e.data&&e.data.suggestions)); err(3, e.message+uSugs(e.data&&e.data.suggestions)); }
      else err(3, e.message||'No se pudo crear la cuenta. Inténtalo de nuevo.');
      throw e;
    });
  }

  /* ---------- Paso 5: plan, resumen y método de pago ---------- */
  function line(l,v,c){ return '<div class="ln'+(c?' '+c:'')+'"><span>'+l+'</span><b>'+v+'</b></div>'; }
  function renderPay(flash){
    var plan=selPlan(), method=selMethod();
    err(4,'');
    if(plan==='ninguno'){ pmBox.hidden=true; pp.hidden=true; nextB.hidden=false; nextB.textContent=(TRIAL.active&&TRIAL.days>0)?'Empezar mis '+TRIAL.days+' días gratis':'Crear mi cuenta sin plan'; return; }
    pmBox.hidden=false;
    var P=PLANS[plan];
    var disc = (!P.recurring && P.regular && P.regular>P.price) ? Math.round((1-P.price/P.regular)*100) : 0;
    sum.innerHTML = P.recurring
      ? line('Plan '+P.tier+' · '+P.name, money(P.price)+' / mes')+'<div class="ln tot"><span>Hoy pagas</span><b>'+money(P.price)+'</b></div><small>Después, '+money(P.price)+' cada mes. Cancela cuando quieras.</small>'
      : line('Plan '+P.tier+' · '+P.name, money(disc?P.regular:P.price))+(disc?line('Descuento de lanzamiento ('+disc+' %)','−'+money(P.regular-P.price),'disc'):'')+'<div class="ln tot"><span>Total hoy</span><b>'+money(P.price)+'</b></div><small>Pago único. IVA incluido según tu país.</small>';
    sum.insertAdjacentHTML('beforeend', p22Cop(P.price));
    if(flash){ sum.classList.remove('flash'); void sum.offsetWidth; sum.classList.add('flash'); }
    var demo=isDemo(plan,method), canDemo=demoAllowed();
    demoBox.hidden=!demo;
    demoTx.textContent = !canDemo
      ? (method==='paypal' ? 'PayPal aún no está disponible para este plan. Paga con tarjeta o inténtalo más tarde.' : 'El pago con tarjeta aún no está disponible para este plan. Prueba con PayPal o inténtalo más tarde.')
      : (method==='paypal'
        ? 'Modo demostración: aún no está conectada la cuenta de PayPal'+(P.recurring?' (Client ID y plan de suscripción)':' (Client ID)')+'. El pago se simula y no se cobra nada.'
        : 'Modo demostración: aún no está conectado el enlace de pago de Stripe para este plan. El pago se simula y no se cobra nada.');
    if(method==='paypal' && !demo){ nextB.hidden=true; pp.hidden=false; mountPayPal(plan); }
    else { pp.hidden=true; nextB.hidden=false; nextB.disabled=demo&&!canDemo; nextB.textContent = method==='paypal' ? 'Pagar '+money(P.price)+(P.recurring?'/mes':'')+' con PayPal' : (P.recurring ? 'Suscribirme por '+money(P.price)+'/mes' : 'Pagar '+money(P.price)+' con tarjeta'); }
  }
  f.addEventListener('change',function(e){ var n=e.target&&e.target.name; if(cur===4&&(n==='plan'||n==='metodo')) renderPay(true); });

  function nextBusy(label){ paying=true; nextB.disabled=true; nextB.classList.add('busy'); nextB.innerHTML='<span class="tv-spin" aria-hidden="true"></span><span>'+label+'</span>'; }
  function nextDone(label){ paying=false; nextB.classList.remove('busy'); nextB.disabled=false; nextB.textContent=label; }
  function busy(label){ paying=true; nextB.classList.add('busy'); nextB.innerHTML='<span class="tv-spin" aria-hidden="true"></span><span>'+label+'</span>'; }
  function unbusy(){ paying=false; nextB.classList.remove('busy'); renderPay(false); }
  function pay(){
    if(paying) return;
    var plan=selPlan(), method=selMethod(), m=me();
    err(4,'');
    if(plan==='ninguno'){ done({skipped:true}); return; }
    var link=stripeLink(plan);
    if(method==='stripe' && link){
      lsSet(PEND_KEY,{plan:plan, method:'stripe', email:m.email, name:m.name, at:Date.now(), server:API.active});
      busy('Te llevamos a Stripe…');
      var ref = API.active ? m.id+'__'+plan : m.id;
      var u=link+(link.indexOf('?')<0?'?':'&')+'prefilled_email='+encodeURIComponent(m.email)+'&client_reference_id='+encodeURIComponent(ref)+'&locale=es';
      setTimeout(function(){ location.href=u; },500);
      return;
    }
    if(!demoAllowed()){ err(4,'Este método de pago aún no está disponible. Elige otro o inténtalo más tarde.'); return; }
    busy(method==='paypal'?'Conectando con PayPal…':'Procesando el pago…');
    if(API.active){
      api('pay/demo',{plan:plan, method:method}).then(function(j){ API.user=j.user||API.user; done({plan:plan, method:method, demo:true, ref:j.ref}); }, function(e){ unbusy(); err(4, e.message||'No se pudo completar el pago.'); });
      return;
    }
    setTimeout(function(){ done({plan:plan, method:method, demo:true, ref:'DEMO-'+Date.now().toString(36).toUpperCase()}); }, 1500);
  }

  /* PayPal (botones oficiales del SDK; se carga solo si hay Client ID) */
  var ppLoading={}, ppKey='';
  function loadPayPal(kind,cb){
    var ns=kind==='sub'?'tvPayPalSub':'tvPayPalOnce';
    if(window[ns]) return cb(window[ns]);
    if(ppLoading[kind]){ ppLoading[kind].push(cb); return; }
    ppLoading[kind]=[cb];
    var p=CFG.paypal||{}, s=document.createElement('script');
    s.src='https://www.paypal.com/sdk/js?client-id='+encodeURIComponent(p.clientId)+'&currency='+encodeURIComponent(CFG.moneda||'EUR')+'&locale=es_ES&components=buttons'+(kind==='sub'?'&vault=true&intent=subscription':'&intent=capture');
    s.setAttribute('data-namespace',ns);
    var fin=function(){ var l=ppLoading[kind]||[]; ppLoading[kind]=null; l.forEach(function(fn){ fn(window[ns]||null); }); };
    s.onload=fin; s.onerror=fin;
    document.head.appendChild(s);
  }
  function mountPayPal(plan){
    if(ppKey===plan && pp.querySelector('iframe,.paypal-buttons')) return;
    ppKey=plan;
    pp.innerHTML='<div class="pm-loading"><span class="tv-spin" aria-hidden="true"></span>Cargando PayPal…</div>';
    var P=PLANS[plan], m=me(), kind=P.recurring?'sub':'once';
    loadPayPal(kind,function(sdk){
      if(ppKey!==plan || cur!==4) return;
      if(!sdk || !sdk.Buttons){ pp.innerHTML=''; pp.hidden=true; nextB.hidden=false; ppKey=''; err(4,'No se pudo cargar PayPal. Revisa tu conexión o el Client ID, o paga con tarjeta.'); return; }
      pp.innerHTML='';
      var fail=function(e){ if(window.console) console.error('[The Value] PayPal', e); err(4,(e&&e.message)||'PayPal no pudo completar el pago. Inténtalo de nuevo o paga con tarjeta.'); };
      var opts={
        style:{layout:'vertical', shape:'pill', height:48, label:P.recurring?'subscribe':'pay'},
        onApprove:function(data,actions){
          if(P.recurring){
            if(API.active) return api('pay/paypal/subscription',{subscriptionID:data.subscriptionID}).then(function(j){ API.user=j.user; done({plan:plan, method:'paypal', ref:data.subscriptionID}); }, fail);
            done({plan:plan, method:'paypal', ref:data.subscriptionID}); return;
          }
          if(API.active) return api('pay/paypal/capture',{orderID:data.orderID}).then(function(j){ API.user=j.user; done({plan:plan, method:'paypal', ref:j.ref||data.orderID}); }, fail);
          return actions.order.capture().then(function(d){ done({plan:plan, method:'paypal', ref:(d&&d.id)||data.orderID}); });
        },
        onCancel:function(){ err(4,'Has cancelado el pago en PayPal. Puedes intentarlo de nuevo cuando quieras.'); },
        onError:fail
      };
      var ref = API.active ? m.id+'__'+plan : m.id;
      if(P.recurring) opts.createSubscription=function(data,actions){ return actions.subscription.create({plan_id:ppPlanId(), custom_id:ref}); };
      else if(API.active) opts.createOrder=function(){ return api('pay/paypal/create',{plan:plan}).then(function(j){ return j.id; }); };
      else opts.createOrder=function(data,actions){ return actions.order.create({purchase_units:[{description:'The Value · '+P.tier+' · '+P.name, custom_id:ref, amount:{currency_code:CFG.moneda||'EUR', value:P.price.toFixed(2)}}]}); };
      try{ sdk.Buttons(opts).render(pp); }catch(e){ pp.hidden=true; nextB.hidden=false; err(4,'No se pudo mostrar el botón de PayPal.'); }
    });
  }

  /* ---------- Final: recibo, confeti y acceso a la app ---------- */
  function dl(k,v){ return '<dt>'+k+'</dt><dd>'+String(v).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c];})+'</dd>'; }
  function confetti(){
    if(reduce) return;
    var box=document.createElement('div'); box.className='tv-confetti'; box.setAttribute('aria-hidden','true');
    var cols=['#F07A27','#C8566F','#7A3FB0','#F39143','#E2687A','#FFFFFF'], h='';
    for(var i=0;i<90;i++){ h+='<i style="left:'+(Math.random()*100).toFixed(1)+'%;background:'+cols[i%cols.length]+';--dx:'+((Math.random()-.5)*240).toFixed(0)+'px;--r:'+(360+Math.random()*720).toFixed(0)+'deg;--t:'+(2.2+Math.random()*1.6).toFixed(2)+'s;--dl:'+(Math.random()*.5).toFixed(2)+'s;width:'+(6+Math.random()*6).toFixed(0)+'px"></i>'; }
    box.innerHTML=h; document.body.appendChild(box);
    setTimeout(function(){ if(box.parentNode) box.parentNode.removeChild(box); },4600);
  }
  function planLabel(plan){ var P=PLANS[plan]; return P ? 'Plan '+P.tier+' · '+P.name : plan; }
  function done(info){
    var m=me(), acc=null;
    if(!API.active){
      if(info.skipped) acc=saveAccount({email:m.email});
      else acc=saveAccount({email:m.email, plan:info.plan, paid:true, method:info.method, ref:info.ref, demo:!!info.demo, paidAt:new Date().toISOString()});
    }
    var username=(acc&&acc.user)||m.user;
    /* Sesión iniciada al terminar: la app se abre sin volver a pedir correo y contraseña */
    if(!API.active && acc && acc.id) lsSet('thevalue_session_v1',{userId:acc.id, at:new Date().toISOString()});
    document.getElementById('ob-name').textContent=m.name;
    var tx=document.getElementById('ob-done-tx'), rc=document.getElementById('ob-receipt'), note=document.getElementById('ob-done-note');
    var trial=(TRIAL.active&&TRIAL.days>0);
    if(info.skipped){
      tx.textContent='Tu cuenta @'+username+' está lista.'+(trial?' Tienes '+TRIAL.days+' días de Pro gratis para probarlo todo.':'')+' Tu sesión ya está iniciada: pulsa «Entrar a la app». En otro dispositivo, entra con '+m.email+' y tu contraseña. Puedes elegir tu plan cuando quieras desde Mi perfil.';
      rc.hidden=true; note.textContent='';
    } else {
      var P=PLANS[info.plan];
      tx.textContent='Tu pago se ha completado y tu sesión ya está iniciada: pulsa «Entrar a la app». En otro dispositivo, entra con '+m.email+' y tu contraseña.';
      rc.innerHTML=dl('Plan',planLabel(info.plan))+dl('Importe',P.recurring?money(P.price)+' / mes':money(P.price))+dl('Método',info.method==='paypal'?'PayPal':'Tarjeta (Stripe)')+dl('Referencia',info.ref||'—');
      rc.hidden=false;
      note.textContent=info.demo?'Modo demostración: no se ha realizado ningún cargo.':'Te enviaremos el recibo por correo electrónico.';
      confetti();
    }
    show(5);
  }

  /* Al entrar a la app no queda el formulario de pago detrás del botón Atrás */
  (function(){ var a=document.getElementById('ob-final'); if(a) a.addEventListener('click',function(e){ e.preventDefault(); location.replace(a.getAttribute('href')); }); })();

  f.addEventListener('submit',function(e){
    e.preventDefault();
    if(cur===4){ pay(); return; }
    if(paying) return;
    if(!validate(cur)) return;
    if(cur===1){
      var p=sendCode();
      if(!srvVerify()){ show(2); return; }
      nextBusy('Enviando el código…');
      p.then(function(){ nextDone('Verificar'); show(2); }, function(e){
        nextDone('Enviar código');
        if(e&&e.code==='email_taken'){ mark($('email'),false); err(1,'Ya hay una cuenta con ese correo. Usa «Iniciar sesión» o cambia el correo.'); }
        else if(e&&e.code==='too_soon'){ err(1,'Espera unos segundos antes de pedir otro código.'); }
        else err(1,(e&&e.message)||'No pudimos enviar el código. Inténtalo de nuevo.');
      });
      return;
    }
    if(cur===2 && srvVerify()){
      var vc=boxes.map(function(b){return b.value;}).join('');
      nextBusy('Verificando…');
      api('auth/signup/verify',{email:$('email').value.trim(), code:vc}).then(function(){
        nextDone('Crear mi cuenta'); document.getElementById('ob-code').className='ob-code good'; verified=true; show(3);
      }, function(e){
        nextDone('Verificar'); document.getElementById('ob-code').className='ob-code bad';
        if(e&&(e.code==='expired'||e.code==='no_code')){ err(2,'El código caducó. Pulsa «Reenviar código».'); }
        else if(e&&e.code==='too_many'){ err(2,'Demasiados intentos. Pide un código nuevo.'); }
        else err(2,(e&&e.message)||'El código no es correcto.');
      });
      return;
    }
    if(cur===3){
      apiReady.then(function(){
        if(!API.active){ show(4); return; }
        registerApi().then(function(){ show(4); }, function(){});
      });
      return;
    }
    show(cur+1);
  });
  backB.addEventListener('click',function(){ if(cur>0&&!paying) show(cur===3&&verified?1:cur-1); });
  document.getElementById('ob-resend').addEventListener('click',function(){ sendCode().then(function(){}, function(e){ err(2,(e&&e.message)||'No pudimos reenviar el código.'); }); });
  document.getElementById('ob-switch').addEventListener('click',function(){var o=f.querySelector('[name=via]:not(:checked)'); if(o) o.checked=true; sendCode().then(function(){}, function(){}); boxes[0].focus();});
  /* Con verificación por servidor: el código siempre va por correo; se ocultan la opción de SMS y la línea de demo. */
  apiReady.then(function(){
    if(!srvVerify()) return;
    var em=f.querySelector('[name=via][value=email]'); if(em) em.checked=true;
    var sms=f.querySelector('[name=via][value=sms]'); if(sms&&sms.closest('label')) sms.closest('label').style.display='none';
    var q=f.querySelector('.ob-q'); if(q) q.style.display='none';
    var seg=f.querySelector('.ob-seg'); if(seg) seg.style.display='none';
    var sw=document.getElementById('ob-switch'); if(sw) sw.style.display='none';
    var dm=document.querySelector('.ob-demo'); if(dm) dm.style.display='none';
  });
  boxes.forEach(function(b,k){
    b.addEventListener('input',function(){b.value=b.value.replace(/\D/g,'').slice(-1); if(b.value&&boxes[k+1]) boxes[k+1].focus(); if(boxes.every(function(x){return x.value;})) f.requestSubmit();});
    b.addEventListener('keydown',function(e){if(e.key==='Backspace'&&!b.value&&boxes[k-1]) boxes[k-1].focus();});
    b.addEventListener('paste',function(e){var d=(e.clipboardData.getData('text')||'').replace(/\D/g,'').slice(0,6); if(d.length){e.preventDefault(); d.split('').forEach(function(c,j){if(boxes[j]) boxes[j].value=c;}); (boxes[d.length]||boxes[5]).focus(); if(d.length===6) f.requestSubmit();}});
  });
  $('password').addEventListener('input',function(){document.getElementById('ob-meter').dataset.s=pwScore(this.value);});
  [].forEach.call(f.querySelectorAll('.eye'),function(b){b.addEventListener('click',function(){var p=b.parentNode.querySelector('input'); p.type=p.type==='password'?'text':'password'; b.classList.toggle('on',p.type==='text'); b.setAttribute('aria-label',p.type==='password'?'Mostrar contraseña':'Ocultar contraseña');});});
  f.addEventListener('input',function(e){var l=e.target.closest&&e.target.closest('.fl'); if(l) l.classList.remove('bad');});
  window.BY_START=function(plan){ plan=LEGACY[plan]||plan; if(plan){var r=f.querySelector('[name=plan][value='+plan+']'); if(r) r.checked=true;} if(cur===5){f.reset();verified=false;show(0);} else show(cur); };

  /* ---------- Vuelta desde Stripe: #pago-ok ---------- */
  function pagoOk(){
    var pend=lsGet(PEND_KEY), sid='';
    try{ sid=new URLSearchParams(location.search).get('session_id')||''; }catch(e){}
    var title=document.getElementById('ok-title'), tx=document.getElementById('ok-tx'), rc=document.getElementById('ok-receipt');
    function paint(plan, name, email, ref){
      var P=PLANS[plan]; if(!P) return;
      if(title) title.innerHTML='¡Gracias'+(name?', '+String(name).replace(/[&<>"]/g,''):'')+'! <span class="hl">Ya estás dentro.</span>';
      if(tx) tx.textContent='Tu '+planLabel(plan)+' ya está activo.'+(email?' Entra a la app con '+email+' y tu contraseña.':'');
      if(rc){ rc.innerHTML=dl('Plan',planLabel(plan))+dl('Importe',P.recurring?money(P.price)+' / mes':money(P.price))+dl('Método','Tarjeta (Stripe)')+(ref?dl('Referencia',ref):''); rc.hidden=false; }
      confetti();
    }
    apiReady.then(function(){
      if(API.active && sid){
        if(tx) tx.textContent='Estamos confirmando tu pago con Stripe…';
        var tries=0;
        (function attempt(){
          api('pay/stripe/confirm',{session_id:sid}).then(function(j){
            lsSet(PEND_KEY,null);
            var u=j.user||{};
            paint(j.plan, u.name||(pend&&pend.name)||'', u.email||(pend&&pend.email)||'', sid);
          }, function(e){
            if(e.data && e.data.pending && tries++<5){ setTimeout(attempt, 2500); return; }
            if(tx) tx.textContent = e.data&&e.data.pending ? 'Tu pago aún se está procesando. En cuanto Stripe lo confirme, tu plan se activará solo.' : (e.message||'No pudimos confirmar el pago ahora. Si se cobró, tu plan se activará en unos minutos.');
          });
        })();
        return;
      }
      LEGACY[pend&&pend.plan] && (pend.plan=LEGACY[pend.plan]);
      if(pend && pend.email && PLANS[pend.plan]){
        saveAccount({email:pend.email, plan:pend.plan, paid:true, method:'stripe', ref:sid||'Stripe', paidAt:new Date().toISOString()});
        lsSet(PEND_KEY,null);
        paint(pend.plan, pend.name, pend.email, sid);
      }
    });
  }
  window.addEventListener('tv:route',function(e){ if(e.detail==='pago-ok') pagoOk(); });
  side.forEach(function(li,k){ li.style.cursor='default'; });
  show(0);
})();

