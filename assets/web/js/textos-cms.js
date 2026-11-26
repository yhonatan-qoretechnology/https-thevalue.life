(function(){
  /* ---------- Textos editables desde la app (Configuración → Administración → Textos de la web) ----------
     Con servidor llegan de api/; sin servidor, del panel abierto en este mismo navegador.
     Solo cambian la versión en español: el inglés sigue con sus textos. */
  var site=null;
  function esc(s){ return String(s).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c];}); }
  function hl(s){ return esc(s).replace(/\*([^*]+)\*/g,'<span class="hl">$1</span>'); }
  function setTxt(key,v){ if(!v) return; [].forEach.call(document.querySelectorAll('[data-i18n="'+key+'"]'),function(el){ el.textContent=v; }); }
  var MAP={'[Datos del Registro Mercantil]':'legalRegistry','[Razón social]':'legalName','[NIF/CIF]':'legalNif','[Domicilio social]':'legalAddress','[privacidad@tudominio.com]':'privacyEmail','[dpo@tudominio.com, si aplica]':'dpoEmail'};
  function apply(){
    if(!site) return;
    var es=(document.documentElement.lang||'es').slice(0,2)!=='en';
    window.__tvSite=site; if(window.tvStoreLinks) window.tvStoreLinks(site);
    var bar=document.getElementById('promo');
    if(bar){
      if(site.promoOn===false){ bar.hidden=true; bar.setAttribute('data-cms-off','1'); }
      else { bar.removeAttribute('data-cms-off'); bar.hidden = false; }
    }
    if(es){
      setTxt('pr.bf',site.promoKicker); setTxt('pr.off',site.promoOff); setTxt('pr.end',site.promoEnd);
      setTxt('inc.t',site.incTitle); setTxt('inc.s',site.incSub);
      if(site.heroTitle){ var h=document.querySelector('[data-i18n-html="hv.h"]'); if(h) h.innerHTML=hl(site.heroTitle); }
    }
    [].forEach.call(document.querySelectorAll('mark'),function(m){
      var k=m.getAttribute('data-cms-ph')||MAP[m.textContent.trim()]; if(!k) return;
      m.setAttribute('data-cms-ph',k);
      if(site[k]){ m.textContent=site[k]; m.classList.add('cms-filled'); }
    });
  }
  window.addEventListener('tv:lang',function(){ setTimeout(apply,0); });
  try{ var db=JSON.parse(localStorage.getItem('thevalue_local_db_v1')||'{}'); if(db['cms/site']){ site=db['cms/site']; apply(); } }catch(e){}
  (window.tvSiteReady||Promise.resolve(null)).then(function(cfg){
    var s=cfg&&cfg.site; if(s && typeof s==='object' && Object.keys(s).length){ site=s; apply(); }
  });
})();
