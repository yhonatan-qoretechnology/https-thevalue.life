(function(){
  var f=document.getElementById('pay2'), c=document.getElementById('pay-cta2'); if(!f||!c) return;
  c.addEventListener('click',function(){ var p=f.querySelector('[name=plan2]:checked').value; setTimeout(function(){ window.BY_START&&window.BY_START(p); },30); });
})();
(function(){
  var KEY='by_cookie_consent', bar=document.getElementById('ck'), modal=document.getElementById('ck-modal'); if(!bar) return;
  var boxes=[].slice.call(modal.querySelectorAll('[data-c]'));
  function get(){ try{ return JSON.parse(localStorage.getItem(KEY)); }catch(e){ return null; } }
  function save(c){ c.date=new Date().toISOString(); try{ localStorage.setItem(KEY,JSON.stringify(c)); }catch(e){} bar.hidden=true; modal.hidden=true; window.dispatchEvent(new CustomEvent('cookieconsent',{detail:c})); }
  function all(v){ return {pref:v,ana:v,mkt:v}; }
  function openCfg(){ var c=get()||all(false); boxes.forEach(function(b){ b.checked=!!c[b.dataset.c]; }); modal.hidden=false; modal.querySelector('[data-ck="save"]').focus(); }
  document.addEventListener('click',function(e){
    var t=e.target.closest('[data-ck],[data-cookie-cfg]'); if(!t) return;
    if(t.hasAttribute('data-cookie-cfg')) return openCfg();
    var a=t.dataset.ck;
    if(a==='yes') save(all(true)); else if(a==='no') save(all(false)); else if(a==='cfg') openCfg();
    else if(a==='save'){ var c={}; boxes.forEach(function(b){ c[b.dataset.c]=b.checked; }); save(c); }
  });
  modal.addEventListener('click',function(e){ if(e.target===modal){ modal.hidden=true; } });
  document.addEventListener('keydown',function(e){ if(e.key==='Escape') modal.hidden=true; });
  if(!get()) bar.hidden=false;
  window.BY_CONSENT=get;
})();
(function(){
  /* Tarjeta de planes de Inicio: lleva al registro con el plan elegido (el pago va al final del registro) */
  var f=document.getElementById('pay'), cta=document.getElementById('pay-cta');
  if(!f) return;
  function sel(){ return (f.querySelector('input[name=plan]:checked')||{}).value || 'completo'; }
  cta.addEventListener('click',function(){ setTimeout(function(){ window.BY_START&&window.BY_START(sel()); },30); });
  function basicPrice(){ var A = window.TV_ACCOUNTS; return (A && A.money && A.plans && A.plans.basico) ? A.money(A.plans.basico.price) : '9,99 €'; }
  function upd(anim){ cta.href = '#membresia'; cta.textContent = sel()==='completo' ? 'Conseguir esta oferta' : 'Suscribirme por '+basicPrice()+'/mes'; if(anim){ cta.classList.remove('swap'); void cta.offsetWidth; cta.classList.add('swap'); } }
  f.addEventListener('change', function(){ upd(true); }); upd(false);
  window.addEventListener('tv:prices', function(){ upd(false); });
})();
(function(){
  var lm=document.querySelector('.lifemap'); if(!lm) return;
  if(!('IntersectionObserver' in window)){lm.classList.add('in');return;}
  var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){lm.classList.add('in');io.disconnect();}});},{threshold:.25});
  io.observe(lm);
})();
(function(){
  document.querySelectorAll('.sit').forEach(function(sit){
    var nav=sit.nextElementSibling; if(!nav||!nav.classList.contains('sit-nav')) return;
    var sp=nav.querySelector('.c-prev'), sn=nav.querySelector('.c-next');
    var step=function(){var c=sit.querySelector('.s');return c?c.getBoundingClientRect().width+24:300;};
    var upd=function(){var max=sit.scrollWidth-sit.clientWidth;if(!sit.offsetParent)return;nav.style.visibility=max<4?'hidden':'visible';sp.disabled=sit.scrollLeft<4;sn.disabled=sit.scrollLeft>max-4;};
    sp.onclick=function(){if(sit.__tvStep)return sit.__tvStep(-1);sit.scrollBy({left:-step(),behavior:'smooth'});};
    sn.onclick=function(){if(sit.__tvStep)return sit.__tvStep(1);sit.scrollBy({left:step(),behavior:'smooth'});};
    sit.addEventListener('scroll',upd,{passive:true});addEventListener('resize',upd);addEventListener('hashchange',function(){setTimeout(upd,60);});setTimeout(upd,60);
  });
})();
