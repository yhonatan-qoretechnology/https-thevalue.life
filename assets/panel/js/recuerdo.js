(function(){
  var API = "../api/";
  var LOCAL_DB = "thevalue_local_db_v1", LOCAL_INBOX = "thevalue_mv_inbox_v1";
  var token = (new URLSearchParams(location.search).get("t") || "").trim().toLowerCase();
  var mode = null, para = "";
  var $ = function(id){ return document.getElementById(id); };
  function show(id){ ["v-loading","v-form","v-thanks","v-off"].forEach(function(v){ $(v).hidden = (v!==id); }); $("promo").hidden = !(id==="v-thanks" || id==="v-off"); window.scrollTo(0,0); }
  function setPara(name){
    para = String(name||"").trim().split(/\s+/)[0] || "";
    if(!para) return;
    document.querySelectorAll("[data-para]").forEach(function(el){ el.textContent = para; });
    $("texto").placeholder = "Por ejemplo: una anécdota que viviste con "+para+", un momento difícil, algo que te sorprendió…";
    document.title = para+" te pide un recuerdo · The Value";
  }
  function ls(){ try{ return window.localStorage; }catch(e){ return null; } }
  function localInvite(){
    try{ var db = JSON.parse((ls() && ls().getItem(LOCAL_DB)) || "{}"); var inv = db["mapaVidaInvitaciones/"+token]; return (inv && !inv.revoked) ? inv : null; }catch(e){ return null; }
  }
  function offline(msg){ if(msg) $("off-msg").textContent = msg; show("v-off"); }
  function start(inv){ setPara(inv.para || inv.forName); if(inv.invitado) $("nombre").value = inv.invitado; show("v-form"); }
  if(!/^[a-f0-9]{32}$/.test(token)){ offline("Este enlace no está completo. Ábrelo otra vez desde el mensaje que te enviaron."); return; }
  fetch(API+"?r=mv/recuerdo&t="+token, {headers:{"Accept":"application/json"}, credentials:"omit"}).then(function(r){
    return r.json().then(function(j){ return {status:r.status, j:j}; });
  }).then(function(res){
    if(res.j && res.j.ok){ mode = "api"; start(res.j); return; }
    if(res.j && (res.j.error==="invite_not_found" || res.j.error==="rate_limited")){ mode = "api"; offline(res.j.error==="rate_limited" ? "Demasiadas visitas en poco tiempo. Prueba de nuevo en un rato." : null); return; }
    throw new Error("sin servidor");
  }).catch(function(){
    // Sin servidor (demostración): la invitación está en este mismo navegador.
    var inv = localInvite();
    if(inv){ mode = "local"; start(inv); } else offline();
  });
  $("f").addEventListener("submit", function(e){
    e.preventDefault();
    var nombre = $("nombre").value.trim(), texto = $("texto").value.trim();
    var relEl = document.querySelector('input[name="rel"]:checked');
    var anio = parseInt($("anio").value, 10); if(!(anio>=1900 && anio<=new Date().getFullYear())) anio = null;
    var body = {t:token, nombre:nombre, relacion: relEl ? relEl.value : "", texto:texto, anio:anio, huella:$("huella").value.trim(), web:$("web").value};
    $("err").textContent = "";
    if(!nombre){ $("err").textContent = "Escribe tu nombre para que "+(para||"la persona")+" sepa quién se lo cuenta."; $("nombre").focus(); return; }
    if(texto.length<3){ $("err").textContent = "Escribe tu recuerdo."; $("texto").focus(); return; }
    var btn = $("send"); btn.disabled = true; btn.textContent = "Enviando…";
    function done(){ $("thx-name").textContent = nombre.split(/\s+/)[0]; show("v-thanks"); btn.disabled = false; btn.textContent = "Enviar mi recuerdo"; }
    function fail(msg){ $("err").textContent = msg; btn.disabled = false; btn.textContent = "Enviar mi recuerdo"; }
    if(mode==="local"){
      try{
        var list = JSON.parse(ls().getItem(LOCAL_INBOX) || "[]"); if(!Array.isArray(list)) list = [];
        list.push({id:"mvc_"+Date.now().toString(36)+Math.random().toString(36).slice(2,8), inviteId:token, nombre:body.nombre, relacion:body.relacion, texto:body.texto, anio:body.anio, huella:body.huella, createdAt:new Date().toISOString()});
        ls().setItem(LOCAL_INBOX, JSON.stringify(list)); done();
      }catch(err){ fail("No se pudo guardar en este navegador."); }
      return;
    }
    fetch(API+"?r=mv/recuerdo", {method:"POST", headers:{"Content-Type":"application/json","Accept":"application/json"}, credentials:"omit", body:JSON.stringify(body)})
      .then(function(r){ return r.json(); })
      .then(function(j){ if(j && j.ok) done(); else if(j && j.error==="invite_not_found") offline(); else fail((j && j.message) || "No se pudo enviar. Inténtalo de nuevo."); })
      .catch(function(){ fail("Sin conexión. Revisa tu internet e inténtalo de nuevo."); });
  });
  $("again").addEventListener("click", function(){ $("texto").value = ""; $("huella").value = ""; $("anio").value = ""; show("v-form"); $("texto").focus(); });
})();
