/* ====================================================================
   THE VALUE — modo independiente (fuera de Claude) + inicio de sesión
   Si la app se abre fuera de un artifact de Claude (sin window.claude, o sin acceso a la
   base de datos), ya no muestra el aviso rojo: funciona igual guardando los datos en este
   navegador (localStorage) y se entra con una pantalla de inicio de sesión.
   Hay un usuario de prueba que trae datos de ejemplo la primera vez que entra.

   OJO: es un inicio de sesión de demostración que vive en el propio navegador; no protege
   nada de verdad. Para producción hay que conectarlo a un backend real (Firebase Auth,
   Supabase, tu API…): basta con reemplazar tvLocalLogin() y tvCreateLocalDb().
   Dentro de un artifact de Claude la identidad la da Claude, así que no se pide login.
   ==================================================================== */
var TV_LOCAL_DB_KEY = "thevalue_local_db_v1";
var TV_SESSION_KEY = "thevalue_session_v1";
var TV_THEME_KEY = "thevalue_theme";
var TV_LOCAL_USERS = [
  {id:"local-prueba", email:"prueba@thevalue.test", password:"prueba123", name:"Invitado", color:"#7A3FB0", demo:true, role:"user"},
  {id:"local-admin", email:"admin@thevalue.test", password:"admin123", name:"Administración", color:"#C8566F", demo:true, role:"admin", label:"Administrador"}
];
var TV_LOCAL = {active:false, user:null};
/* Web principal (registro y pago). Si el panel vive en /app/, la web está un nivel arriba. */
var TV_SITE_URL = "../index.php";
/* Cuentas creadas desde la web principal (registro de demostración en este mismo navegador).
   OJO: igual que el usuario de prueba, no es seguridad real; en producción va contra tu backend. */
var TV_ACCOUNTS_KEY = "thevalue_accounts_v1";
function tvHash(s){ var h1=0x811c9dc5, h2=0x9e3779b9; for(var i=0;i<s.length;i++){ var c=s.charCodeAt(i); h1=Math.imul(h1^c,16777619); h2=Math.imul(h2^c,2246822507)^(h2>>>13); } return (h1>>>0).toString(16)+(h2>>>0).toString(16); }
function tvRegisteredAccounts(){
  try{ var a = JSON.parse(tvLSGet(TV_ACCOUNTS_KEY) || "[]"); return Array.isArray(a) ? a : []; }catch(e){ return []; }
}
function tvAccountToUser(a){
  return {id:a.id, email:a.email, name:(a.name||a.user||"Tú"), color:"#7A3FB0", demo:false, plan:a.plan||null, paid:!!a.paid, role:a.role==="admin" ? "admin" : "user"};
}

function tvLS(){ try{ return window.localStorage; }catch(e){ return null; } }
function tvLSGet(k){ var ls = tvLS(); try{ return ls ? ls.getItem(k) : null; }catch(e){ return null; } }
function tvLSSet(k,v){ var ls = tvLS(); try{ if(ls){ if(v==null) ls.removeItem(k); else ls.setItem(k,v); } }catch(e){} }

/* ---- Base de datos con la misma API que window.claude.use("db") (colección/doc) ----
   La usan el modo independiente (todo en este navegador) y el modo servidor (Hostinger),
   que además envía cada cambio a la API (ver tvCreateRemoteDb). */
function tvMakeDocDb(store, hooks){
  hooks = hooks || {};
  function clone(v){ return v===undefined ? undefined : JSON.parse(JSON.stringify(v)); }
  function trim(p){ return String(p).replace(/^\/+/,"").replace(/\/+$/,""); }
  function parity(path, wantEven){
    var n = trim(path).split("/").length;
    if((n%2===0)!==wantEven) throw new TypeError("Ruta inválida para "+(wantEven?"doc()":"collection()")+": '"+path+"'");
  }
  function has(path){ return Object.prototype.hasOwnProperty.call(store, path); }
  function changed(op, path, data){
    if(hooks.write) hooks.write(op, path, data);
    if(hooks.persist) hooks.persist();
  }
  function docRef(path){
    path = trim(path); parity(path, true);
    return {
      id: path.split("/").pop(),
      get: function(){ return Promise.resolve({exists: has(path), data: function(){ return clone(store[path]); }}); },
      set: function(data){ store[path] = clone(data)||{}; changed("set", path, clone(store[path])); return Promise.resolve(); },
      update: function(patch){
        if(!has(path)) return Promise.reject(new Error("not-found: "+path));
        var p = clone(patch)||{};
        Object.assign(store[path], p); changed("update", path, clone(p)); return Promise.resolve();
      },
      "delete": function(){
        if(has(path)){ delete store[path]; changed("delete", path, null); }
        return Promise.resolve();
      },
      collection: function(sub){ return collRef(path+"/"+trim(sub)); }
    };
  }
  function collRef(path, opts){
    path = trim(path); parity(path, false); opts = opts||{};
    return {
      doc: function(id){ return docRef(path+"/"+id); },
      orderBy: function(field, dir){ return collRef(path, Object.assign({}, opts, {order:{field:field, dir:dir||"asc"}})); },
      limit: function(n){ return collRef(path, Object.assign({}, opts, {limitN:n})); },
      get: function(){
        var prefix = path+"/", docs = [];
        Object.keys(store).forEach(function(k){
          if(k.indexOf(prefix)!==0) return;
          var rest = k.slice(prefix.length);
          if(rest.indexOf("/")!==-1) return;
          docs.push({id:rest, data:(function(key){ return function(){ return clone(store[key]); }; })(k)});
        });
        if(opts.order){
          var f = opts.order.field, dir = opts.order.dir;
          docs.sort(function(a,b){
            var av = a.data()[f], bv = b.data()[f];
            if(av===bv) return 0; if(av===undefined) return 1; if(bv===undefined) return -1;
            return (av<bv?-1:1)*(dir==="desc"?-1:1);
          });
        }
        if(opts.limitN) docs = docs.slice(0, opts.limitN);
        return Promise.resolve({docs:docs});
      }
    };
  }
  return {
    collection: function(p){ return collRef(p); },
    doc: function(p){ return docRef(p); },
    _raw: store,
    _persist: function(){ if(hooks.persist) hooks.persist(); },
    /* Escribe sin pasar por set() (datos de ejemplo); en modo servidor también se envía. */
    _put: function(path, data){ path = trim(path); store[path] = data; if(hooks.write) hooks.write("set", path, clone(data)); }
  };
}
function tvCreateLocalDb(){
  var store = {};
  try{ store = JSON.parse(tvLSGet(TV_LOCAL_DB_KEY) || "{}") || {}; }catch(e){ store = {}; }
  var timer = null;
  function persist(){
    clearTimeout(timer);
    timer = setTimeout(function(){
      try{ var ls = tvLS(); if(ls) ls.setItem(TV_LOCAL_DB_KEY, JSON.stringify(store)); }
      catch(e){ console.warn("[The Value] No se pudo guardar en este navegador (¿almacenamiento lleno o bloqueado?)", e); }
    }, 0);
  }
  return tvMakeDocDb(store, {persist: persist});
}
function tvCreateLocalUserApi(user){
  function pub(u){ return {id:u.id, name:u.name, avatarUrl:"", color:u.color}; }
  return {
    me: function(){ return Promise.resolve({id:user.id, name:user.name, avatarUrl:"", color:user.color, email:user.email, isOwner:user.role==="admin", canEdit:true}); },
    profiles: function(ids){
      var map = {};
      (ids||[]).forEach(function(id){ var u = TV_LOCAL_USERS.filter(function(x){ return x.id===id; })[0]; if(u) map[id] = {name:u.name, avatarUrl:"", color:u.color, guest:false}; });
      return Promise.resolve(map);
    },
    search: function(q){
      q = String(q||"").toLowerCase();
      return Promise.resolve(TV_LOCAL_USERS.filter(function(u){ return u.id!==user.id && u.name.toLowerCase().indexOf(q)!==-1; }).map(pub));
    }
  };
}
/* Descarga de "Mis datos" sin Claude: archivo JSON directo desde el navegador. */
var tvLocalDownloads = {
  save: function(o){
    try{
      var blob = new Blob([o.data], {type:"application/json"});
      var a = document.createElement("a");
      a.href = URL.createObjectURL(blob); a.download = o.filename || "the_value_datos.json";
      document.body.appendChild(a); a.click();
      setTimeout(function(){ URL.revokeObjectURL(a.href); a.remove(); }, 1500);
      return Promise.resolve({status:"saved"});
    }catch(e){ return Promise.reject(e); }
  }
};
function tvInstallLocalClaude(user){
  var db = tvCreateLocalDb(), userApi = tvCreateLocalUserApi(user);
  TV_LOCAL.active = true; TV_LOCAL.user = user; TV_LOCAL.db = db;
  window.claude = {
    __local: true,
    use: function(name){
      if(name==="db") return Promise.resolve(db);
      if(name==="user") return Promise.resolve(userApi);
      if(name==="downloads") return Promise.resolve(tvLocalDownloads);
      return Promise.resolve(null);   // "sample" (IA) solo existe dentro de Claude
    }
  };
  return db;
}
/* =====================================================================
   Modo servidor (Hostinger: PHP + MySQL)
   Si junto al panel hay una carpeta api/ instalada, la app entra con cuentas reales y guarda
   todo en la base de datos. Si no la hay (archivo abierto en local o hosting sin PHP), sigue
   en el modo independiente de siempre. No hace falta configurar nada: se detecta solo.
   ===================================================================== */
var TV_API_BASE = "../api/";                 // dónde está la API respecto a app/
var TV_API_TOKEN_KEY = "thevalue_api_token";  // la comparte la web principal (mismo dominio)
var TV_API_USER_KEY = "thevalue_api_user";
var TV_API = {active:false, base:TV_API_BASE, token:null, user:null, config:null, ping:null, db:null, notInstalled:false};
/* Enlace de "recuperar contraseña" (#reset=…): se lee ya, antes de que el router cambie la dirección. */
var TV_RESET_TOKEN = (function(){ var m = /[#&]reset=([a-f0-9]{64})/.exec(location.hash || ""); return m ? m[1] : null; })();
function tvApiUrl(route){ return TV_API.base + "?r=" + route; }
function tvApiFetch(route, opts){
  opts = opts || {};
  var h = {"Accept":"application/json"};
  if(TV_API.token) h["X-TV-Token"] = TV_API.token;
  var init = {method: opts.method || (opts.body!==undefined || opts.formData ? "POST" : "GET"), headers:h, credentials:"same-origin", cache:"no-store"};
  if(opts.formData) init.body = opts.formData;
  else if(opts.raw!==undefined){ init.method = "POST"; h["Content-Type"] = "application/octet-stream"; init.body = opts.raw; }
  else if(opts.body!==undefined){ h["Content-Type"] = "application/json"; init.body = JSON.stringify(opts.body); }
  var ctrl = (typeof AbortController!=="undefined") ? new AbortController() : null, tmo = null;
  if(ctrl){ init.signal = ctrl.signal; tmo = setTimeout(function(){ ctrl.abort(); }, opts.timeout || 25000); }
  return fetch(tvApiUrl(route), init).then(function(r){
    clearTimeout(tmo);
    return r.text().then(function(t){
      var j = null; try{ j = JSON.parse(t); }catch(e){}
      if(!r.ok || !j || j.ok===false){
        var err = new Error((j && j.message) || ("Error "+r.status));
        err.status = r.status; err.error = j && j.error; err.data = j;
        throw err;
      }
      return j;
    });
  }, function(){
    clearTimeout(tmo);
    var err = new Error("No se pudo conectar con el servidor."); err.status = 0; err.error = "network";
    throw err;
  });
}
function tvApiDetect(){
  if(location.protocol==="file:") return Promise.resolve(null);
  return tvApiFetch("ping", {timeout:5000}).then(function(j){ return (j && j.app==="thevalue") ? j : null; }, function(){ return null; });
}

/* ---- Avisos breves (abajo, en el centro) ---- */
function tvToast(msg, kind){
  var box = document.getElementById("tv-toasts");
  if(!box){
    box = document.createElement("div"); box.id = "tv-toasts"; box.className = "tv-toasts";
    box.setAttribute("role","status"); box.setAttribute("aria-live","polite");
    document.body.appendChild(box);
  }
  var el = document.createElement("div");
  el.className = "tv-toast" + (kind ? " is-"+kind : "");
  el.innerHTML = iconSVG(kind==="error" ? "alert" : (kind==="ok" ? "check" : "info"), 16) + '<span>'+esc(msg)+'</span>';
  box.appendChild(el);
  requestAnimationFrame(function(){ el.classList.add("in"); });
  setTimeout(function(){ el.classList.remove("in"); el.classList.add("out"); setTimeout(function(){ if(el.parentNode) el.parentNode.removeChild(el); }, 320); }, kind==="error" ? 5200 : 3600);
}

/* ---- Base de datos sincronizada con el servidor ----
   Lee de una copia en memoria (rápido, igual que el modo local) y envía cada cambio a la API
   en lotes. Si no hay conexión, guarda los cambios pendientes en este navegador y los envía al
   volver. Cada 12 s trae lo que haya cambiado en el servidor (otros dispositivos, Comunidad). */
function tvCreateRemoteDb(uid){
  var CACHE_KEY = "thevalue_api_cache_" + uid, QUEUE_KEY = "thevalue_api_queue_" + uid;
  var store = {}, since = 0, queue = [], inflight = [];
  try{ var c = JSON.parse(tvLSGet(CACHE_KEY) || "null"); if(c && c.docs && typeof c.docs==="object"){ store = c.docs; since = +c.since || 0; } }catch(e){}
  try{ queue = JSON.parse(tvLSGet(QUEUE_KEY) || "[]") || []; if(!Array.isArray(queue)) queue = []; }catch(e){ queue = []; }
  var saveTimer = null, flushTimer = null, pullTimer = null, flushing = null, pulling = null, backoff = 0, online = true, changeTimer = null;
  var api = {onChange:null};
  function saveCache(){
    clearTimeout(saveTimer);
    saveTimer = setTimeout(function(){
      var ls = tvLS(); if(!ls) return;
      try{ ls.setItem(CACHE_KEY, JSON.stringify({since:since, docs:store})); }
      catch(e){ try{ ls.removeItem(CACHE_KEY); }catch(e2){} }   // sin espacio: sin copia sin conexión, pero todo sigue en el servidor
    }, 500);
  }
  function saveQueue(){
    var ls = tvLS(); if(!ls) return;
    var all = inflight.concat(queue);
    try{ if(all.length) ls.setItem(QUEUE_KEY, JSON.stringify(all)); else ls.removeItem(QUEUE_KEY); }catch(e){}
  }
  function pendingPath(p){
    var i;
    for(i=0;i<queue.length;i++) if(queue[i].path===p) return true;
    for(i=0;i<inflight.length;i++) if(inflight[i].path===p) return true;
    return false;
  }
  function applyOp(o){
    if(o.op==="delete") delete store[o.path];
    else if(o.op==="set") store[o.path] = JSON.parse(JSON.stringify(o.data||{}));
    else store[o.path] = Object.assign(store[o.path] || {}, JSON.parse(JSON.stringify(o.data||{})));
  }
  function setOnline(v){
    if(v===online) return;
    online = v;
    if(!v) tvToast("Sin conexión con el servidor. Tus cambios quedan guardados aquí y se enviarán al volver.", "error");
    else if(inflight.length || queue.length) tvToast("Conexión recuperada. Guardando tus cambios…", "ok");
  }
  function scheduleFlush(delay){ clearTimeout(flushTimer); flushTimer = setTimeout(flush, delay==null ? 350 : delay); }
  function enqueue(op, path, data){
    for(var i=queue.length-1;i>=0;i--){
      if(queue[i].path!==path) continue;
      var q = queue[i];
      if(op==="update" && (q.op==="set" || q.op==="update")){ q.data = Object.assign({}, q.data, data); saveQueue(); scheduleFlush(); return; }
      if(op==="set" || op==="delete") queue.splice(i, 1);
      break;
    }
    var o = {op:op, path:path};
    if(op!=="delete") o.data = data || {};
    queue.push(o);
    saveQueue(); scheduleFlush();
  }
  function flush(){
    if(flushing) return flushing;
    if(!queue.length) return Promise.resolve();
    inflight = queue.splice(0, 200);
    saveQueue();
    flushing = tvApiFetch("batch", {body:{ops:inflight}}).then(function(j){
      flushing = null; inflight = []; backoff = 0; saveQueue(); setOnline(true);
      var rejected = (j.results || []).filter(function(r){ return r && !r.ok; }).length;
      if(rejected){ console.warn("[The Value] El servidor no aceptó "+rejected+" cambio(s)."); pull(true).catch(function(){}); }
      if(queue.length) scheduleFlush(60);
    }, function(err){
      flushing = null;
      queue = inflight.concat(queue); inflight = []; saveQueue();
      if(err && err.status===401){ tvApiSessionExpired(); return; }
      if(err && err.status===413){ console.error("[The Value] Lote demasiado grande; se descarta.", err); queue = []; saveQueue(); return; }
      setOnline(false);
      backoff = Math.min(60000, backoff ? backoff*2 : 2000);
      scheduleFlush(backoff);
    });
    return flushing;
  }
  function pull(full){
    if(pulling) return pulling;
    var s = full ? 0 : since;
    pulling = tvApiFetch("sync&since=" + (s>0 ? Math.max(1, s - 3000) : 0), {timeout:30000}).then(function(j){
      pulling = null; setOnline(true);
      var changed = false;
      if(j.full){
        var before = JSON.stringify(store);
        Object.keys(store).forEach(function(k){ delete store[k]; });
        (j.docs || []).forEach(function(d){ if(d[1]!=null) store[d[0]] = d[1]; });
        inflight.concat(queue).forEach(applyOp);
        changed = JSON.stringify(store)!==before;
      } else {
        (j.docs || []).forEach(function(d){
          var p = d[0], v = d[1];
          if(pendingPath(p)) return;   // hay un cambio local más nuevo sin enviar
          if(v==null){ if(Object.prototype.hasOwnProperty.call(store, p)){ delete store[p]; changed = true; } }
          else if(JSON.stringify(store[p])!==JSON.stringify(v)){ store[p] = v; changed = true; }
        });
      }
      since = j.now; saveCache();
      if(changed && api.onChange){ clearTimeout(changeTimer); changeTimer = setTimeout(api.onChange, 250); }
      return changed;
    }, function(err){
      pulling = null;
      if(err && err.status===401){ tvApiSessionExpired(); }
      else setOnline(false);
      throw err;
    });
    return pulling;
  }
  function flushKeepalive(){
    var ops = inflight.concat(queue);
    if(!ops.length || !TV_API.token) return;
    var body = JSON.stringify({ops:ops.slice(0, 200)});
    if(body.length > 60000) return;   // queda guardado aquí y se envía al volver
    try{ fetch(tvApiUrl("batch"), {method:"POST", keepalive:true, headers:{"Content-Type":"application/json", "X-TV-Token":TV_API.token}, body:body}); }catch(e){}
  }
  document.addEventListener("visibilitychange", function(){
    if(document.visibilityState==="hidden"){ if(queue.length) flush(); }
    else if(pullTimer) pull(false).catch(function(){});
  });
  window.addEventListener("pagehide", flushKeepalive);
  window.addEventListener("online", function(){ if(queue.length) scheduleFlush(200); if(pullTimer) pull(false).catch(function(){}); });

  var db = tvMakeDocDb(store, {write: enqueue, persist: saveCache});
  db._remote = api;
  db._flushNow = function(){ clearTimeout(flushTimer); return flush(); };
  db._pull = pull;
  db._pending = function(){ return queue.length + inflight.length; };
  db._clearCache = function(){ var ls = tvLS(); try{ if(ls){ ls.removeItem(CACHE_KEY); ls.removeItem(QUEUE_KEY); } }catch(e){} };
  db._start = function(){
    var hadCache = Object.keys(store).length > 0 && since > 0;
    queue.forEach(applyOp);
    if(queue.length) scheduleFlush(150);
    var first = pull(!hadCache).then(function(){ return true; }, function(){ return hadCache; });
    pullTimer = setInterval(function(){ if(document.visibilityState!=="hidden") pull(false).catch(function(){}); }, 12000);
    return first.then(function(ok){ if(!ok) throw new Error("offline"); return db; });
  };
  return db;
}
function tvCreateApiUserApi(){
  var cache = {};
  return {
    me: function(){
      var u = TV_API.user || {};
      return Promise.resolve({id:u.id, name:u.name, avatarUrl:u.avatarUrl||"", color:u.color, email:u.email, isOwner:u.role==="admin", canEdit:true});
    },
    profiles: function(ids){
      var map = {}, missing = [];
      (ids||[]).forEach(function(id){ if(cache[id]) map[id] = cache[id]; else if(/^u_[a-f0-9]{24}$/.test(id)) missing.push(id); });
      if(!missing.length) return Promise.resolve(map);
      return tvApiFetch("users/profiles&ids=" + missing.slice(0, 200).join(",")).then(function(j){
        Object.keys(j.map || {}).forEach(function(id){ cache[id] = j.map[id]; map[id] = j.map[id]; });
        return map;
      }, function(){ return map; });
    },
    search: function(q){
      return tvApiFetch("users/search&q=" + encodeURIComponent(String(q||""))).then(function(j){ return j.users || []; }, function(){ return []; });
    }
  };
}
/* IA a través del servidor (si el administrador puso AI_API_KEY en el archivo .env). */
function tvApiSample(input, opts){
  var body = Array.isArray(input) ? {messages:input} : {prompt:String(input||"")};
  if(opts && opts.max_tokens) body.max_tokens = opts.max_tokens;
  return tvApiFetch("ai", {body:body, timeout:70000}).then(function(j){ return {text:j.text || ""}; }, function(e){
    var code = e.error==="rate_limited" ? "rate_limited" : (e.error==="not_granted" ? "not_granted" : "error");
    throw {code:code, text:e.message};
  });
}
function tvApiAiEnabled(){ return !!(TV_API.config && TV_API.config.ai); }
function tvInstallApiClaude(db){
  var userApi = tvCreateApiUserApi();
  TV_API.db = db;
  window.claude = {
    __local: true, __api: true,
    use: function(name){
      if(name==="db") return Promise.resolve(db);
      if(name==="user") return Promise.resolve(userApi);
      if(name==="downloads") return Promise.resolve(tvLocalDownloads);
      if(name==="sample") return Promise.resolve(tvApiAiEnabled() ? tvApiSample : null);
      return Promise.resolve(null);
    }
  };
}
function tvApiSetUser(user, config){
  TV_API.user = user;
  if(config) TV_API.config = config;
  try{ tvLSSet(TV_API_USER_KEY, JSON.stringify(user)); }catch(e){}
  state.me = {id:user.id, name:user.name, avatarUrl:user.avatarUrl||"", color:user.color, email:user.email, isOwner:user.role==="admin", canEdit:true};
  state.tvAccount = user.membership || null;
}
/* Vuelve a pedir la cuenta al servidor (plan, prueba…) y repinta. */
function tvApiRefreshMe(){
  if(!TV_API.active || !TV_API.token) return Promise.resolve(null);
  return tvApiFetch("auth/me").then(function(j){ tvApiSetUser(j.user, j.config); renderAll(); return j.user; });
}
function tvApiLoginSuccess(user, token, config){
  TV_API.token = token;
  tvLSSet(TV_API_TOKEN_KEY, token);
  tvApiSetUser(user, config);
  var db = tvCreateRemoteDb(user.id);
  return db._start().then(function(){
    tvInstallApiClaude(db);
    db._remote.onChange = function(){ if(state.db && !isTypingInMain()) subscribeAll(); };
    if(String(user.email).toLowerCase()==="prueba@thevalue.test"){ tvSeedDemoData(db, user); tvSeedDemoActivity(db, user); }
    initDb();
    tvHideLogin();
    renderAll();
  });
}
var tvApiExpiredShown = false;
function tvApiSessionExpired(){
  if(tvApiExpiredShown) return;
  tvApiExpiredShown = true;
  tvLSSet(TV_API_TOKEN_KEY, null);
  TV_API.token = null;
  tvShowLogin({error:"Tu sesión ha caducado. Vuelve a entrar para seguir."});
}
function tvStartApi(){
  if(TV_RESET_TOKEN){ tvShowLogin({mode:"reset", token:TV_RESET_TOKEN}); return; }
  var tok = tvLSGet(TV_API_TOKEN_KEY);
  if(!tok || !/^[a-f0-9]{64}$/.test(tok)){ tvShowLogin(); return; }
  TV_API.token = tok;
  tvApiFetch("auth/me").then(function(j){
    return tvApiLoginSuccess(j.user, tok, j.config);
  }).catch(function(e){
    if(e && e.status===401){ tvLSSet(TV_API_TOKEN_KEY, null); TV_API.token = null; tvShowLogin(); return; }
    /* Sin conexión: entra con la última copia guardada en este dispositivo. */
    var cached = null; try{ cached = JSON.parse(tvLSGet(TV_API_USER_KEY) || "null"); }catch(e2){}
    if(cached && cached.id){
      tvApiLoginSuccess(cached, tok, null).catch(function(){ tvShowLogin({error:"No se pudo conectar con el servidor. Revisa tu conexión."}); });
    } else tvShowLogin({error:"No se pudo conectar con el servidor. Revisa tu conexión."});
  });
}

/* =====================================================================
   Planes y membresía
   Pro = todo The Value. Básico = prácticas diarias esenciales.
   Lanzamiento: cada cuenta nueva empieza con 10 días de Pro gratis.
   Precios, días de prueba y qué incluye Básico se cambian en Configuración → Administración → Planes.
   ===================================================================== */
var TV_PLAN_DEFAULTS = {
  currency:"EUR",
  trial:{active:true, days:10},
  plans:{
    pro:{name:"Pro", label:"Programa completo", price:64.44, regular:107.40, billing:"once", durationDays:0, stripeLink:"", paypalPlanId:""},
    basico:{name:"Básico", label:"Plan mensual", price:9.99, regular:null, billing:"monthly", durationDays:31, stripeLink:"", paypalPlanId:""}
  },
  basicAccess:null
};
var TV_PLAN_FEATURES = {
  pro:["Todo lo del plan Básico","ICP completo: propósito, valores, creencias y más","IA de Value: tu concepto con IA, Mi espejo e informes","Rutinas de ejercicio con temporizador y calorías","Planes de nutrición y recetas","Todos los cursos y la Comunidad","Asistente con mensajes y recordatorios"],
  basico:["Tu panel de Inicio con tus datos","Afirmaciones, gratitud, creencias y visualización","Registro de cuerpo: físico, alimentación y sueño","Mi diario y retos","Cursos marcados como Básico"]
};
/* Siempre abiertas, tenga el plan que tenga: Inicio, avisos y Configuración (para poder pagar). */
var TV_ALWAYS_OPEN = {home:true, notificaciones:true, config:true};
/* Qué incluye Básico por defecto (el resto es Pro). */
var TV_BASIC_DEFAULT = {
  "diario/abundancia":true, "diario/gratitud":true, "diario/creencias":true, "diario/visualizacion":true,
  "cuerpo/fisico":true, "cuerpo/alimentacion":true, "cuerpo/dieta":true, "cuerpo/sueno":true,
  "retos":true, "journal":true, "catalogo":true,
  "analisis/resumen":true,
  "evolucion/resumen":true, "evolucion/camino":true, "evolucion/fisica":true, "evolucion/disciplina":true, "evolucion/logros":true,
  "coach":true
};
var TV_LOCAL_MEMBERS_KEY = "thevalue_local_members_v1";

function tvDeepMerge(a, b){
  var out = {};
  [a, b].forEach(function(src){
    if(!src || typeof src!=="object") return;
    Object.keys(src).forEach(function(k){
      var v = src[k];
      if(v && typeof v==="object" && !Array.isArray(v) && out[k] && typeof out[k]==="object" && !Array.isArray(out[k])) out[k] = tvDeepMerge(out[k], v);
      else if(v && typeof v==="object" && !Array.isArray(v)) out[k] = tvDeepMerge({}, v);
      else if(v!==undefined) out[k] = v;
    });
  });
  return out;
}
function tvCmsPlansDoc(){
  if(state.cmsPlans) return state.cmsPlans;
  var db = TV_LOCAL.db || TV_API.db;
  return (db && db._raw && db._raw["cms/plans"]) || null;
}
function tvPlansConfig(){
  var c = tvDeepMerge(TV_PLAN_DEFAULTS, {});
  if(TV_API.active && TV_API.config){
    var a = TV_API.config;
    c = tvDeepMerge(c, {currency:a.currency, trial:a.trial, plans:a.plans, basicAccess:a.basicAccess});
  }
  var d = tvCmsPlansDoc();
  if(d) c = tvDeepMerge(c, d);
  c.trial.days = Math.max(0, parseInt(c.trial.days, 10) || 0);
  ["pro","basico"].forEach(function(k){ var P = c.plans[k]; P.price = +P.price || 0; P.regular = (P.regular!=null && P.regular!=="") ? +P.regular : null; P.billing = P.billing==="monthly" ? "monthly" : "once"; });
  return c;
}
function tvMoney(n){ return Number(n||0).toLocaleString('es-ES', {minimumFractionDigits:2, maximumFractionDigits:2})+' €'; }
function tvPlanPriceLabel(k){
  var P = tvPlansConfig().plans[k];
  return P.billing==="monthly" ? tvMoney(P.price)+'/mes' : tvMoney(P.price);
}
function tvIsAdmin(){
  if(TV_API.active) return !!(TV_API.user && TV_API.user.role==="admin");
  if(TV_LOCAL.active) return !!(TV_LOCAL.user && TV_LOCAL.user.role==="admin");
  return !!(state.me && state.me.isOwner);
}

/* ---- Modo independiente: la membresía vive en este navegador ----
   Cuentas creadas en la web → su ficha en thevalue_accounts_v1 (la comparte la web).
   Usuarios de prueba (prueba / admin) → thevalue_local_members_v1. */
function tvLocalRecGet(uid){
  if(!uid) return null;
  if(/^acc-/.test(uid)){ var a = tvRegisteredAccounts().filter(function(x){ return x.id===uid; })[0]; return a ? Object.assign({}, a) : null; }
  try{ var m = JSON.parse(tvLSGet(TV_LOCAL_MEMBERS_KEY) || "{}") || {}; return m[uid] ? Object.assign({}, m[uid]) : null; }catch(e){ return null; }
}
function tvLocalRecPatch(uid, patch){
  if(!uid) return;
  if(/^acc-/.test(uid)){
    var list = tvRegisteredAccounts();
    list.forEach(function(a){ if(a.id===uid) Object.assign(a, patch); });
    tvLSSet(TV_ACCOUNTS_KEY, JSON.stringify(list));
    return;
  }
  var m = {}; try{ m = JSON.parse(tvLSGet(TV_LOCAL_MEMBERS_KEY) || "{}") || {}; }catch(e){}
  m[uid] = Object.assign(m[uid] || {}, patch);
  tvLSSet(TV_LOCAL_MEMBERS_KEY, JSON.stringify(m));
}
function tvLocalEnsureTrial(user){
  if(!user || user.role==="admin") return;
  var rec = tvLocalRecGet(user.id) || {};
  if(rec.trialUntil || rec.trialChecked) return;
  var t = tvPlansConfig().trial, patch = {trialChecked:true};
  if(t.active && t.days>0) patch.trialUntil = new Date(Date.now() + t.days*864e5).toISOString();
  tvLocalRecPatch(user.id, patch);
}

/* ---- Membresía normalizada (igual en los tres modos) ---- */
function tvMembership(){
  var now = Date.now(), rec, admin = tvIsAdmin();
  if(TV_API.active){
    var m = state.tvAccount || (TV_API.user && TV_API.user.membership) || {};
    rec = {plan:m.paidPlan || null, paid:!!m.paidPlan, planUntil:m.planUntil || null, trialUntil:m.trialUntil || null};
  } else if(TV_LOCAL.active && TV_LOCAL.user){
    var r = tvLocalRecGet(TV_LOCAL.user.id) || {};
    var p = {completo:"pro", mensual:"basico"}[r.plan] || r.plan || null;
    var until = r.planUntil || (p==="basico" && r.paidAt ? new Date(Date.parse(r.paidAt) + 31*864e5).toISOString() : null);
    rec = {plan:p, paid:!!r.paid, planUntil:until, trialUntil:r.trialUntil || null};
  } else {
    return {plan:"pro", source:"claude", paidPlan:null, planUntil:null, trialUntil:null, trialDaysLeft:0, trialTotal:0, trialUsed:false};
  }
  var untilTs = rec.planUntil ? Date.parse(rec.planUntil) : 0;
  var paid = rec.paid && (rec.plan==="pro" || rec.plan==="basico") && (!untilTs || untilTs > now);
  var tTs = rec.trialUntil ? Date.parse(rec.trialUntil) : 0, trial = tTs > now;
  var eff, src;
  if(admin){ eff = "pro"; src = "admin"; }
  else if(paid && rec.plan==="pro"){ eff = "pro"; src = "paid"; }
  else if(trial){ eff = "pro"; src = "trial"; }
  else if(paid){ eff = rec.plan; src = "paid"; }
  else { eff = "none"; src = "none"; }
  return {plan:eff, source:src, paidPlan:paid ? rec.plan : null, planUntil:paid ? rec.planUntil : null,
    trialUntil:rec.trialUntil, trialDaysLeft:trial ? Math.ceil((tTs - now)/864e5) : 0,
    trialTotal:tvPlansConfig().trial.days || 10, trialUsed:!!rec.trialUntil};
}
function tvEffectivePlan(){
  if(state.tvPlanPreview && tvIsAdmin()) return state.tvPlanPreview;
  return tvMembership().plan;
}
function tvBasicAccess(){
  var acc = Object.assign({}, TV_BASIC_DEFAULT), over = tvPlansConfig().basicAccess;
  if(over && typeof over==="object") Object.keys(over).forEach(function(k){ acc[k] = !!over[k]; });
  return acc;
}
function tvPlanKeyAllowed(key, plan){
  plan = plan || tvEffectivePlan();
  var top = String(key).split("/")[0];
  if(TV_ALWAYS_OPEN[top] || plan==="pro") return true;
  if(plan!=="basico") return false;
  if(top.indexOf("m_")===0){ var md = tvCustomModule(top); return !!md && md.plan!=="pro"; }
  var acc = tvBasicAccess();
  if(Object.prototype.hasOwnProperty.call(acc, key)) return !!acc[key];
  return key.indexOf("/")>0 ? !!acc[top] : false;
}
function tvTabAllowed(tab, plan){
  plan = plan || tvEffectivePlan();
  if(TV_ALWAYS_OPEN[tab] || plan==="pro") return true;
  if(plan!=="basico") return false;
  if(String(tab).indexOf("m_")===0){ var md = tvCustomModule(tab); return !!md && md.plan!=="pro"; }
  var acc = tvBasicAccess();
  if(acc[tab]) return true;
  return Object.keys(acc).some(function(k){ return acc[k] && k.indexOf(tab+"/")===0; });
}
var TV_GATE_SUBTAB_TABS = {diario:true, cuerpo:true, icp:true, analisis:true, evolucion:true};
function tvCurrentSectionKey(){
  var tab = state.activeTab, cfg = TAB_SUBMENU[tab];
  if(cfg && TV_GATE_SUBTAB_TABS[tab]){
    var sub = state[cfg.stateKey];
    if(sub && sub!=="inicio") return tab+"/"+sub;
  }
  return tab;
}
function tvSectionLabel(key){
  var parts = String(key).split("/"), tab = TABS.filter(function(t){ return t.id===parts[0]; })[0];
  var tl = tab ? tab.label : (parts[0]==="coach" ? "Asistente" : parts[0]);
  if(parts.length<2) return tl;
  var cfg = TAB_SUBMENU[parts[0]], items = [];
  try{ items = cfg ? cfg.items() : []; }catch(e){}
  var it = items.filter(function(s){ return s.id===parts[1]; })[0];
  var extra = (TV_EXTRA_ACCESS_ITEMS.filter(function(x){ return x.key===key; })[0] || {}).label;
  return tl+" · "+(it ? it.label : (extra || parts[1]));
}
function tvGateFor(){
  var tab = state.activeTab, plan = tvEffectivePlan();
  if(!tvTabAllowed(tab, plan)) return {key:tab, label:tvSectionLabel(tab), plan:plan};
  var key = tvCurrentSectionKey();
  if(key!==tab && !tvPlanKeyAllowed(key, plan)) return {key:key, label:tvSectionLabel(key), plan:plan};
  return null;
}
/* Elementos extra de la tabla de acceso que no son pestañas ni subpestañas. */
var TV_EXTRA_ACCESS_ITEMS = [];
function tvAccessItems(){
  var items = [];
  function add(key, label, group, always){ items.push({key:key, label:label, group:group, always:!!always}); }
  add("home", "Inicio (panel)", "General", true);
  add("notificaciones", "Notificaciones", "General", true);
  add("config", "Configuración y Mi perfil", "General", true);
  orderedDiarioSubtabs().forEach(function(s){ add("diario/"+s.id, s.label, "Tareas diarias"); });
  CUERPO_SUBTABS.forEach(function(s){ add("cuerpo/"+s.id, s.label, "Cuerpo"); });
  add("meditaciones", "Meditaciones", "Tareas diarias");
  add("retos", "Retos", "Retos y diario"); add("journal", "Mi diario", "Retos y diario");
  ICP_SUBTABS.forEach(function(s){ add("icp/"+s.id, s.label, "ICP"); });
  ANALISIS_SUBTABS.forEach(function(s){ add("analisis/"+s.id, s.label, "Análisis"); });
  GAM_SUBTABS.forEach(function(s){ add("evolucion/"+s.id, s.label, "Mi evolución"); });
  add("catalogo", "Catálogo (los cursos Pro siguen bloqueados)", "Cursos");
  add("comunidad", "Comunidad", "Comunidad");
  TV_EXTRA_ACCESS_ITEMS.forEach(function(x){ add(x.key, x.label, x.group); });
  return items;
}

/* ---- Pantalla de "esto es Pro" ---- */
function tvPreviewBarHTML(){
  if(!state.tvPlanPreview || !tvIsAdmin()) return '';
  var names = {pro:"Pro", basico:"Básico", none:"sin plan (prueba terminada)"};
  return '<div class="tv-preview-bar" role="status">'+iconSVG('eye',15)+'<span>Vista previa: así ve la app alguien con plan <b>'+esc(names[state.tvPlanPreview]||state.tvPlanPreview)+'</b>.</span><button type="button" class="tv-preview-exit" data-tv-preview="">Salir de la vista previa</button></div>';
}
function tvLockedHTML(gate){
  var cfg = tvPlansConfig(), P = cfg.plans.pro, B = cfg.plans.basico, none = gate.plan==="none", m = tvMembership();
  var title = none ? (m.trialUsed ? "Tu prueba gratis terminó" : "Elige un plan para seguir") : "Esto es parte del plan Pro";
  var sub = none
    ? "Para seguir con "+esc(gate.label)+", elige tu plan. Todo lo que registraste sigue guardado."
    : "<b>"+esc(gate.label)+"</b> está incluido en Pro. Con Pro desbloqueas todo The Value, sin límites.";
  var foot = none ? "Básico desde "+tvPlanPriceLabel("basico")+". Pro con pago único de "+tvMoney(P.price)+"."
    : "Tu plan actual: Básico. Lo que ya tienes sigue funcionando igual.";
  return tvPreviewBarHTML()+
  '<section class="tv-lock tv-enter" aria-labelledby="tv-lock-title">'+
    '<div class="tv-lock-card">'+
      '<span class="tv-lock-badge">'+iconSVG(none?'lock':'crown',14)+'<span>'+(none?'Tu plan':'Plan Pro')+'</span></span>'+
      '<h1 id="tv-lock-title">'+title+'</h1>'+
      '<p class="tv-lock-sub">'+sub+'</p>'+
      '<ul class="tv-lock-list">'+TV_PLAN_FEATURES.pro.slice(1).map(function(f){ return '<li>'+iconSVG('check',15)+'<span>'+esc(f)+'</span></li>'; }).join('')+'</ul>'+
      '<div class="tv-lock-ctas">'+
        '<button type="button" class="btn primary tv-lock-cta" data-tv-checkout="pro">'+iconSVG('crown',16)+'<span>'+(none?'Elegir Pro':'Mejorar a Pro')+' · '+tvMoney(P.price)+'</span></button>'+
        (none ? '<button type="button" class="btn" data-tv-checkout="basico"><span>Básico · '+tvPlanPriceLabel("basico")+'</span></button>' : '')+
        '<button type="button" class="btn ghost" data-tv-membership><span>Ver mi plan</span></button>'+
      '</div>'+
      '<p class="tv-lock-foot">'+foot+'</p>'+
    '</div>'+
  '</section>';
}
function renderLockedView(gate){
  $("#main").innerHTML = tvLockedHTML(gate);
  wireSubnavDropdowns();
}

/* ---- Candados en menús, pestañas y tarjetas ---- */
function tvApplyLockBadges(){
  var plan = tvEffectivePlan();
  function mark(el, locked){
    el.classList.toggle('tv-locked', locked);
    var has = null;
    for(var i=0;i<el.children.length;i++) if(el.children[i].classList && el.children[i].classList.contains('tv-lock-mini')){ has = el.children[i]; break; }
    if(locked && !has) el.insertAdjacentHTML('beforeend', '<span class="tv-lock-mini" title="Incluido en Pro">'+iconSVG('lock',10)+'</span>');
    else if(!locked && has) has.parentNode.removeChild(has);
  }
  $all('#tabs [data-tab], #bottom-tabs [data-tab], #tv-rail [data-tab], .you-menu [data-tab]').forEach(function(b){ mark(b, !tvTabAllowed(b.getAttribute('data-tab'), plan)); });
  $all('[data-subtab-item]').forEach(function(b){ mark(b, !tvPlanKeyAllowed(b.getAttribute('data-subtab-parent')+'/'+b.getAttribute('data-subtab-item'), plan)); });
  if(TV_GATE_SUBTAB_TABS[state.activeTab]){
    var seen = [];
    [['data-landing-go',null],['data-icp-course-go',null],['data-inicio-progress-go',null],['data-gam-course-go','evolucion'],['data-analisis-sec','analisis'],['data-gam-sec','evolucion']].forEach(function(pair){
      $all('#main ['+pair[0]+']').forEach(function(b){
        var target = b.closest('.icp-course-card') || b;
        if(seen.indexOf(target)>=0) return;
        seen.push(target);
        mark(target, !tvPlanKeyAllowed((pair[1] || state.activeTab)+'/'+b.getAttribute(pair[0]), plan));
      });
    });
  }
}

/* ---- Aviso de la prueba gratis (Inicio) ---- */
function tvTrialBannerHTML(){
  var m = tvMembership();
  if(state.tvPlanPreview) return tvPreviewBarHTML();
  if(m.source==="trial"){
    var pct = Math.max(4, Math.min(100, Math.round(m.trialDaysLeft / Math.max(1, m.trialTotal) * 100)));
    return '<div class="tv-trial-banner tv-enter" role="status">'+
      '<span class="tv-trial-ic">'+iconSVG('crown',18)+'</span>'+
      '<div class="tv-trial-tx"><b>'+(m.trialDaysLeft===1 ? 'Te queda 1 día de Pro gratis' : 'Te quedan '+m.trialDaysLeft+' días de Pro gratis')+'</b>'+
        '<span>Todo está desbloqueado hasta el '+esc(tvFmtDate(m.trialUntil))+'. Elige plan cuando quieras.</span>'+
        '<span class="tv-trial-bar" aria-hidden="true"><i style="width:'+pct+'%"></i></span></div>'+
      '<button type="button" class="btn tv-trial-btn" data-tv-checkout="pro">Elegir plan</button>'+
    '</div>';
  }
  if(m.source==="none" && (TV_API.active || TV_LOCAL.active)){
    return '<div class="tv-trial-banner is-ended tv-enter" role="status">'+
      '<span class="tv-trial-ic">'+iconSVG('lock',18)+'</span>'+
      '<div class="tv-trial-tx"><b>'+(m.trialUsed ? 'Tu prueba gratis de Pro terminó' : 'Aún no tienes un plan')+'</b><span>Tus datos siguen guardados. Elige Básico o Pro para seguir con todas tus prácticas.</span></div>'+
      '<button type="button" class="btn primary tv-trial-btn" data-tv-checkout="pro">Ver planes</button>'+
    '</div>';
  }
  return '';
}
function tvFmtDate(iso){
  if(!iso) return '';
  try{ return new Date(iso).toLocaleDateString('es-ES', {day:'numeric', month:'long', year:'numeric'}); }catch(e){ return String(iso).slice(0,10); }
}

/* ---- Tarjeta "Tu membresía" (Configuración → Mi perfil) ---- */
function tvPlanStatusPill(m){
  var map = {admin:['Administrador','is-admin'], trial:['Prueba Pro · '+m.trialDaysLeft+(m.trialDaysLeft===1?' día':' días'),'is-trial'], claude:['Pro','is-pro'], none:['Sin plan','is-none']};
  if(m.source==="paid") return '<span class="tv-plan-pill '+(m.paidPlan==="pro"?'is-pro':'is-basic')+'">'+(m.paidPlan==="pro"?'Pro':'Básico')+'</span>';
  var x = map[m.source] || ['—',''];
  return '<span class="tv-plan-pill '+x[1]+'">'+esc(x[0])+'</span>';
}
function tvMembershipCardHTML(){
  var m = tvMembership(), cfg = tvPlansConfig(), P = cfg.plans.pro, B = cfg.plans.basico;
  var title, line, ctas = '';
  if(m.source==="admin"){ title = "Cuenta de administrador"; line = "Tienes acceso a todo. Desde Administración gestionas planes, cursos, textos y usuarios."; }
  else if(m.source==="claude"){ title = "Acceso completo"; line = "Dentro de Claude tienes todo desbloqueado."; }
  else if(m.source==="trial"){ title = "Prueba gratis de Pro"; line = "Tienes todo desbloqueado hasta el "+tvFmtDate(m.trialUntil)+". Si no eliges plan, después solo se mantienen tus datos."; }
  else if(m.source==="paid" && m.paidPlan==="pro"){ title = "Plan Pro · "+P.label; line = m.planUntil ? "Acceso completo hasta el "+tvFmtDate(m.planUntil)+"." : "Acceso completo sin fecha de caducidad. ¡Gracias por confiar en The Value!"; }
  else if(m.source==="paid"){ title = "Plan Básico · "+B.label; line = (m.planUntil ? "Se renueva el "+tvFmtDate(m.planUntil)+". " : "")+"Mejora a Pro cuando quieras para desbloquearlo todo."; }
  else { title = m.trialUsed ? "Tu prueba gratis terminó" : "Sin plan activo"; line = "Elige Básico o Pro para seguir. Tus datos siguen guardados."; }
  var canPay = m.source!=="admin" && m.source!=="claude";
  if(canPay){
    if(!(m.source==="paid" && m.paidPlan==="pro")) ctas += '<button type="button" class="btn primary" data-tv-checkout="pro">'+iconSVG('crown',15)+'<span>'+(m.source==="paid"?'Mejorar a Pro':'Elegir Pro')+' · '+tvMoney(P.price)+'</span></button>';
    if(!(m.source==="paid")) ctas += '<button type="button" class="btn" data-tv-checkout="basico"><span>Básico · '+tvPlanPriceLabel("basico")+'</span></button>';
    if(m.source==="paid" && m.paidPlan==="basico") ctas += '<button type="button" class="btn" data-tv-checkout="basico"><span>Pagar o renovar Básico</span></button>';
  }
  var trialBar = m.source==="trial" ? '<div class="tv-mem-trial"><div class="tv-mem-trial-top"><span>Días de prueba</span><b>'+m.trialDaysLeft+' de '+m.trialTotal+'</b></div><span class="tv-trial-bar"><i style="width:'+Math.max(4, Math.min(100, Math.round(m.trialDaysLeft/Math.max(1,m.trialTotal)*100)))+'%"></i></span></div>' : '';
  return '<div class="card tv-mem-card" id="tv-membership">'+
    '<div class="tv-mem-head">'+
      '<span class="tv-mem-ic">'+iconSVG('crown',20)+'</span>'+
      '<div class="tv-mem-titles"><span class="tv-mem-eyebrow">Tu membresía</span><h2>'+esc(title)+'</h2></div>'+
      tvPlanStatusPill(m)+
    '</div>'+
    '<p class="tv-mem-line">'+esc(line)+'</p>'+
    trialBar+
    (ctas ? '<div class="tv-mem-ctas">'+ctas+'</div>' : '')+
    (canPay ? '<div class="tv-mem-history" id="tv-mem-history">'+tvPaymentHistoryHTML()+'</div>' : '')+
  '</div>';
}
function tvPlanCompareHTML(){
  var acc = tvBasicAccess(), groups = {}, order = [];
  tvAccessItems().forEach(function(it){ if(!groups[it.group]){ groups[it.group] = []; order.push(it.group); } groups[it.group].push(it); });
  var cfg = tvPlansConfig();
  return '<div class="tv-compare" role="table" aria-label="Comparación de planes">'+
    '<div class="tv-compare-row head" role="row"><span role="columnheader">Sección</span><span role="columnheader">Básico<small>'+esc(tvPlanPriceLabel("basico"))+'</small></span><span role="columnheader">Pro<small>'+esc(tvMoney(cfg.plans.pro.price))+'</small></span></div>'+
    order.map(function(g){
      return '<div class="tv-compare-group" role="row"><span role="cell">'+esc(g)+'</span></div>'+groups[g].map(function(it){
        var b = it.always || !!acc[it.key];
        return '<div class="tv-compare-row" role="row"><span role="cell">'+esc(it.label)+'</span>'+
          '<span role="cell" class="'+(b?'yes':'no')+'" aria-label="'+(b?'Incluido':'No incluido')+'">'+iconSVG(b?'check':'minus',15)+'</span>'+
          '<span role="cell" class="yes" aria-label="Incluido">'+iconSVG('check',15)+'</span></div>';
      }).join('');
    }).join('')+
  '</div>';
}
function tvPaymentHistoryHTML(){
  var list = tvMyPayments();
  if(list===null) return '<p class="sub tv-mem-hist-empty"><span class="spinner sm"></span> Cargando tus pagos…</p>';
  if(!list.length) return '<p class="sub tv-mem-hist-empty">Aún no hay pagos en tu cuenta.</p>';
  var prov = {stripe:"Tarjeta (Stripe)", paypal:"PayPal", demo:"Demostración", manual:"Pago manual"};
  return '<h3 class="tv-mem-h3">Historial de pagos</h3><ul class="tv-pay-list">'+list.map(function(p){
    var P = tvPlansConfig().plans[p.plan] || {name:p.plan};
    return '<li><span class="tv-pay-ic">'+iconSVG(p.provider==="paypal"?'card':'card',15)+'</span>'+
      '<span class="tv-pay-main"><b>Plan '+esc(P.name)+'</b><small>'+esc(prov[p.provider]||p.provider)+' · '+esc(tvFmtDate(p.createdAt))+'</small></span>'+
      '<span class="tv-pay-amt">'+(p.amount!=null ? esc(tvMoney(p.amount)) : '—')+'</span></li>';
  }).join('')+'</ul>';
}
function tvMyPayments(){
  if(TV_API.active){
    if(state.tvMyPayments) return state.tvMyPayments;
    if(!state.tvMyPaymentsLoading){
      state.tvMyPaymentsLoading = true;
      tvApiFetch("pay/mine").then(function(j){ state.tvMyPayments = j.payments || []; }, function(){ state.tvMyPayments = []; })
        .then(function(){ state.tvMyPaymentsLoading = false; var el = document.getElementById('tv-mem-history'); if(el) el.innerHTML = tvPaymentHistoryHTML(); });
    }
    return null;
  }
  if(TV_LOCAL.active && TV_LOCAL.user){
    var r = tvLocalRecGet(TV_LOCAL.user.id) || {};
    if(Array.isArray(r.payments) && r.payments.length) return r.payments.slice().reverse();
    if(r.paid && r.plan){ var pl = {completo:"pro", mensual:"basico"}[r.plan] || r.plan; return [{plan:pl, provider:r.demo?'demo':(r.method==='paypal'?'paypal':'stripe'), amount:tvPlansConfig().plans[pl] ? tvPlansConfig().plans[pl].price : null, createdAt:r.paidAt || r.createdAt}]; }
  }
  return [];
}

/* ---- Ventanas (modal) reutilizables ---- */
var tvModalState = {el:null, prevFocus:null, onClose:null};
function tvModalOpen(html, opts){
  opts = opts || {};
  tvModalClose(true);
  tvModalState.prevFocus = document.activeElement;
  tvModalState.onClose = opts.onClose || null;
  var wrap = document.createElement('div');
  wrap.className = 'tv-modal' + (opts.wide ? ' is-wide' : '');
  wrap.innerHTML = '<div class="tv-modal-scrim" data-tv-modal-close></div>'+
    '<div class="tv-modal-card" role="dialog" aria-modal="true" aria-labelledby="tv-modal-title" tabindex="-1">'+
      '<button type="button" class="tv-modal-x" data-tv-modal-close aria-label="Cerrar">'+iconSVG('close',18)+'</button>'+
      html+
    '</div>';
  document.body.appendChild(wrap);
  document.body.classList.add('tv-modal-open');
  tvModalState.el = wrap;
  requestAnimationFrame(function(){ wrap.classList.add('in'); });
  var card = wrap.querySelector('.tv-modal-card');
  setTimeout(function(){ var f = card.querySelector('[autofocus], input:not([type=hidden]):not([type=radio]), select, textarea, .btn.primary'); try{ (f || card).focus({preventScroll:true}); }catch(e){} }, 60);
  $all('[data-tv-modal-close]', wrap).forEach(function(b){ b.addEventListener('click', function(){ tvModalClose(); }); });
  return card;
}
function tvModalClose(instant){
  var w = tvModalState.el;
  if(!w) return;
  tvModalState.el = null;
  var cb = tvModalState.onClose; tvModalState.onClose = null;
  document.body.classList.remove('tv-modal-open');
  if(instant || TV_MOTION.reduce){ if(w.parentNode) w.parentNode.removeChild(w); }
  else { w.classList.remove('in'); w.classList.add('out'); setTimeout(function(){ if(w.parentNode) w.parentNode.removeChild(w); }, 260); }
  try{ if(tvModalState.prevFocus && tvModalState.prevFocus.focus) tvModalState.prevFocus.focus({preventScroll:true}); }catch(e){}
  if(cb) try{ cb(); }catch(e){}
}
document.addEventListener('keydown', function(e){
  if(e.key==="Escape" && tvModalState.el){ e.preventDefault(); tvModalClose(); return; }
  if(e.key==="Tab" && tvModalState.el){
    var card = tvModalState.el.querySelector('.tv-modal-card');
    var f = $all('button:not([disabled]), [href], input:not([disabled]):not([type=hidden]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])', card).filter(function(x){ return x.offsetParent!==null; });
    if(!f.length) return;
    if(e.shiftKey && document.activeElement===f[0]){ e.preventDefault(); f[f.length-1].focus(); }
    else if(!e.shiftKey && document.activeElement===f[f.length-1]){ e.preventDefault(); f[0].focus(); }
  }
});

/* ---- Pago desde la app (Stripe, PayPal o demostración) ---- */
function tvPayOptions(plan){
  var cfg = tvPlansConfig(), P = cfg.plans[plan], pay = (TV_API.active && TV_API.config && TV_API.config.payments) || {};
  var link = /^https:\/\/(buy|checkout)\.stripe\.com\/\S+$/.test(String(P.stripeLink||'')) ? P.stripeLink : '';
  var ppClient = pay.paypalClientId || '';
  var ppOk = TV_API.active && pay.paypal && /^[A-Za-z0-9_-]{20,}$/.test(ppClient) && (P.billing!=="monthly" || /^P-[A-Z0-9]{10,}$/.test(String(P.paypalPlanId||'')));
  var demo = TV_API.active ? !!pay.demo : true;
  return {stripe:link, paypal:ppOk, paypalClientId:ppClient, demo:demo};
}
function tvCheckoutHTML(plan, method){
  var cfg = tvPlansConfig(), P = cfg.plans[plan], o = tvPayOptions(plan), m = tvMembership();
  function opt(k){
    var X = cfg.plans[k], cur = (m.source==="paid" && m.paidPlan===k);
    var disc = (X.billing!=="monthly" && X.regular && X.regular > X.price) ? Math.round((1 - X.price/X.regular)*100) : 0;
    return '<label class="tv-co-plan'+(k==="pro"?' is-pro':'')+'"><input type="radio" name="tv-co-plan" value="'+k+'"'+(k===plan?' checked':'')+'>'+
      '<span class="tv-co-plan-top"><span class="tv-co-tier">'+esc(X.name)+'</span>'+(disc?'<span class="tv-co-save">Ahorra '+disc+' %</span>':'')+(cur?'<span class="tv-co-cur">Tu plan</span>':'')+'</span>'+
      '<span class="tv-co-name">'+esc(X.label)+'</span>'+
      '<span class="tv-co-price">'+(disc?'<s>'+tvMoney(X.regular)+'</s> ':'')+'<b>'+tvMoney(X.price)+'</b>'+(X.billing==="monthly"?'<small>/mes</small>':'<small> pago único</small>')+'</span>'+
      '<ul>'+TV_PLAN_FEATURES[k].slice(0, k==="pro"?5:4).map(function(f){ return '<li>'+iconSVG('check',13)+'<span>'+esc(f)+'</span></li>'; }).join('')+'</ul>'+
    '</label>';
  }
  var isDemo = method==="paypal" ? !o.paypal : !o.stripe;
  var blocked = isDemo && !o.demo;
  return '<div class="tv-co" data-plan="'+plan+'">'+
    '<h2 id="tv-modal-title">Elige tu plan</h2>'+
    '<p class="tv-co-sub">'+(m.source==="trial" ? 'Tu prueba gratis sigue activa. Si pagas ahora, no pierdes ningún día.' : 'Cambia de plan cuando quieras.')+'</p>'+
    '<div class="tv-co-plans" role="radiogroup" aria-label="Plan">'+opt("pro")+opt("basico")+'</div>'+
    '<div class="tv-co-q">Método de pago</div>'+
    '<div class="tv-co-methods" role="radiogroup" aria-label="Método de pago">'+
      '<label class="tv-co-method"><input type="radio" name="tv-co-method" value="stripe"'+(method!=="paypal"?' checked':'')+'><span>'+iconSVG('card',16)+'<b>Tarjeta</b><small>Stripe</small></span></label>'+
      '<label class="tv-co-method"><input type="radio" name="tv-co-method" value="paypal"'+(method==="paypal"?' checked':'')+'><span>'+iconSVG('card',16)+'<b>PayPal</b><small>Cuenta o tarjeta</small></span></label>'+
    '</div>'+
    '<div class="tv-co-sum"><span>'+(P.billing==="monthly"?'Hoy pagas':'Total')+'</span><b>'+tvMoney(P.price)+'</b>'+(P.billing==="monthly"?'<small>Después, '+tvMoney(P.price)+' cada mes. Cancela cuando quieras.</small>':'<small>Pago único. IVA incluido según tu país.</small>')+'</div>'+
    (isDemo ? '<p class="tv-co-demo">'+iconSVG('info',15)+'<span>'+(blocked ? 'Este método aún no está disponible. Elige otro o vuelve más tarde.' : 'Modo demostración: el pago se simula y no se cobra nada.')+'</span></p>' : '')+
    '<p class="tv-co-error" id="tv-co-error" role="alert"></p>'+
    (method==="paypal" && o.paypal ? '<div class="tv-co-pp" id="tv-co-pp"><div class="pm-loading"><span class="spinner sm"></span> Cargando PayPal…</div></div>'
      : '<button type="button" class="btn primary tv-co-pay" id="tv-co-pay"'+(blocked?' disabled':'')+'>'+iconSVG('lock',15)+'<span>'+(method==="paypal" ? 'Pagar con PayPal' : (P.billing==="monthly" ? 'Suscribirme por '+tvMoney(P.price)+'/mes' : 'Pagar '+tvMoney(P.price)+' con tarjeta'))+'</span></button>')+
    '<p class="tv-co-safe">'+iconSVG('shield',13)+'<span>Pago cifrado. Los datos de tu tarjeta los gestionan Stripe o PayPal; nunca pasan por The Value.</span></p>'+
  '</div>';
}
function tvOpenCheckout(plan, method){
  plan = (plan==="basico") ? "basico" : "pro";
  method = method || "stripe";
  var card = tvModalOpen(tvCheckoutHTML(plan, method), {wide:true});
  tvWireCheckout(card, plan, method);
}
function tvWireCheckout(card, plan, method){
  var busy = false;
  function rerender(p, mth){ card.querySelector('.tv-co').outerHTML = tvCheckoutHTML(p, mth); tvWireCheckout(card, p, mth); }
  $all('[name="tv-co-plan"]', card).forEach(function(r){ r.addEventListener('change', function(){ rerender(r.value, method); }); });
  $all('[name="tv-co-method"]', card).forEach(function(r){ r.addEventListener('change', function(){ rerender(plan, r.value); }); });
  var errEl = card.querySelector('#tv-co-error');
  function fail(msg){ busy = false; if(errEl) errEl.textContent = msg || 'No se pudo completar el pago.'; var b = card.querySelector('#tv-co-pay'); if(b){ b.disabled = false; b.classList.remove('is-busy'); } }
  var o = tvPayOptions(plan), cfg = tvPlansConfig(), P = cfg.plans[plan];
  var uid = TV_API.active ? (TV_API.user && TV_API.user.id) : (TV_LOCAL.user && TV_LOCAL.user.id);
  var email = TV_API.active ? (TV_API.user && TV_API.user.email) : (TV_LOCAL.user && TV_LOCAL.user.email);
  var payBtn = card.querySelector('#tv-co-pay');
  if(payBtn) payBtn.addEventListener('click', function(){
    if(busy) return;
    busy = true; errEl.textContent = '';
    payBtn.disabled = true; payBtn.classList.add('is-busy');
    if(method!=="paypal" && o.stripe){
      payBtn.innerHTML = '<span class="spinner sm"></span><span>Te llevamos a Stripe…</span>';
      try{ localStorage.setItem('thevalue_checkout_v1', JSON.stringify({plan:plan, method:'stripe', email:email, name:(state.me&&state.me.name)||'', at:Date.now(), server:TV_API.active, from:'app'})); }catch(e){}
      var ref = TV_API.active ? uid+'__'+plan : uid;
      var u = o.stripe + (o.stripe.indexOf('?')<0 ? '?' : '&') + 'prefilled_email=' + encodeURIComponent(email||'') + '&client_reference_id=' + encodeURIComponent(ref||'') + '&locale=es';
      setTimeout(function(){ location.href = u; }, 400);
      return;
    }
    if(!o.demo){ fail('Este método aún no está disponible.'); return; }
    payBtn.innerHTML = '<span class="spinner sm"></span><span>Procesando el pago…</span>';
    tvDemoPay(plan, method).then(function(){ tvPaymentDone(plan); }, function(e){ fail(e && e.message); });
  });
  if(method==="paypal" && o.paypal) tvMountAppPayPal(card, plan, uid, fail);
}
function tvDemoPay(plan, method){
  if(TV_API.active){
    return tvApiFetch("pay/demo", {body:{plan:plan, method:method}}).then(function(j){ tvApiSetUser(j.user); state.tvMyPayments = null; });
  }
  return new Promise(function(res){
    setTimeout(function(){
      var u = TV_LOCAL.user, rec = tvLocalRecGet(u.id) || {}, P = tvPlansConfig().plans[plan], now = new Date();
      var pays = Array.isArray(rec.payments) ? rec.payments.slice() : [];
      pays.push({plan:plan, provider:'demo', method:method, amount:P.price, ref:'DEMO-'+now.getTime().toString(36).toUpperCase(), createdAt:now.toISOString()});
      tvLocalRecPatch(u.id, {plan:plan, paid:true, demo:true, method:method, paidAt:now.toISOString(),
        planUntil: P.billing==="monthly" ? new Date(now.getTime() + 31*864e5).toISOString() : (P.durationDays>0 ? new Date(now.getTime()+P.durationDays*864e5).toISOString() : null),
        payments:pays});
      res();
    }, 900);
  });
}
function tvPaymentDone(plan){
  tvModalClose();
  var P = tvPlansConfig().plans[plan];
  tvToast('¡Listo! Ya tienes el plan '+P.name+'.', 'ok');
  renderAll();
}
var tvPPLoading = {};
function tvMountAppPayPal(card, plan, uid, fail){
  var box = card.querySelector('#tv-co-pp'), P = tvPlansConfig().plans[plan], o = tvPayOptions(plan);
  var kind = P.billing==="monthly" ? 'sub' : 'once', ns = kind==='sub' ? 'tvPayPalSubApp' : 'tvPayPalOnceApp';
  function mount(sdk){
    if(!box || !document.body.contains(box)) return;
    if(!sdk || !sdk.Buttons){ box.innerHTML = ''; fail('No se pudo cargar PayPal. Revisa tu conexión o paga con tarjeta.'); return; }
    box.innerHTML = '';
    var opts = {
      style:{layout:'vertical', shape:'pill', height:46, label:kind==='sub'?'subscribe':'pay'},
      onApprove:function(data){
        var req = kind==='sub' ? tvApiFetch("pay/paypal/subscription", {body:{subscriptionID:data.subscriptionID}}) : tvApiFetch("pay/paypal/capture", {body:{orderID:data.orderID}});
        return req.then(function(j){ tvApiSetUser(j.user); state.tvMyPayments = null; tvPaymentDone(plan); }, function(e){ fail(e.message); });
      },
      onCancel:function(){ fail('Has cancelado el pago en PayPal.'); },
      onError:function(){ fail('PayPal no pudo completar el pago.'); }
    };
    if(kind==='sub') opts.createSubscription = function(d, actions){ return actions.subscription.create({plan_id:P.paypalPlanId, custom_id:uid+'__'+plan}); };
    else opts.createOrder = function(){ return tvApiFetch("pay/paypal/create", {body:{plan:plan}}).then(function(j){ return j.id; }); };
    try{ sdk.Buttons(opts).render(box); }catch(e){ fail('No se pudo mostrar el botón de PayPal.'); }
  }
  if(window[ns]){ mount(window[ns]); return; }
  if(tvPPLoading[ns]){ tvPPLoading[ns].push(mount); return; }
  tvPPLoading[ns] = [mount];
  var s = document.createElement('script');
  s.src = 'https://www.paypal.com/sdk/js?client-id='+encodeURIComponent(o.paypalClientId)+'&currency='+encodeURIComponent(tvPlansConfig().currency||'EUR')+'&locale=es_ES&components=buttons'+(kind==='sub'?'&vault=true&intent=subscription':'&intent=capture');
  s.setAttribute('data-namespace', ns);
  var fin = function(){ var l = tvPPLoading[ns] || []; tvPPLoading[ns] = null; l.forEach(function(fn){ fn(window[ns] || null); }); };
  s.onload = fin; s.onerror = fin;
  document.head.appendChild(s);
}
/* Botones globales: abrir el pago, ir a mi plan, vista previa (admin) */
document.addEventListener('click', function(e){
  var t = e.target && e.target.closest ? e.target : null; if(!t) return;
  var co = t.closest('[data-tv-checkout]');
  if(co){ e.preventDefault(); tvOpenCheckout(co.getAttribute('data-tv-checkout')); return; }
  var mem = t.closest('[data-tv-membership]');
  if(mem){ e.preventDefault(); tvModalClose(true); state.configSection = "perfil"; if(location.hash!=="#config") location.hash = "#config"; else renderAll(); setTimeout(function(){ var el = document.getElementById('tv-membership'); if(el) el.scrollIntoView({behavior:TV_MOTION.reduce?'auto':'smooth', block:'start'}); }, 120); return; }
  var pv = t.closest('[data-tv-preview]');
  if(pv && tvIsAdmin()){ e.preventDefault(); state.tvPlanPreview = pv.getAttribute('data-tv-preview') || null; renderAll(); tvToast(state.tvPlanPreview ? 'Vista previa activada.' : 'Vista previa desactivada.'); }
});

/* =====================================================================
   Contenido editable (cms) y Administración
   - cms/plans · cms/site · cms/dashboard · cmsCourses/<id> · cmsAnnouncements/<id>
   - Con servidor viven en MySQL; sin servidor, en este navegador; dentro de Claude, en su base de datos.
   ===================================================================== */
function tvCmsRefresh(){
  if(!state.db) return;
  var db = state.db;
  function docData(p){ return db.doc(p).get().then(function(s){ return s.exists ? s.data() : null; }, function(){ return null; }); }
  function coll(p){ return db.collection(p).get().then(function(s){ return s.docs.map(function(d){ return Object.assign({id:d.id}, d.data()); }); }, function(){ return []; }); }
  var mine = myUid() ? uColl("courseProgress").get().then(function(s){ var m = {}; s.docs.forEach(function(d){ m[d.id] = d.data(); }); return m; }, function(){ return {}; }) : Promise.resolve({});
  Promise.all([docData("cms/plans"), docData("cms/site"), docData("cms/dashboard"), coll("cmsCourses"), coll("cmsAnnouncements"), mine, docData("cms/modules")]).then(function(r){
    var courses = r[3].sort(function(a,b){ return ((a.order||0)-(b.order||0)) || String(a.createdAt||"").localeCompare(String(b.createdAt||"")); });
    var anns = r[4].sort(function(a,b){ return String(b.createdAt||"").localeCompare(String(a.createdAt||"")); });
    var next = {cmsPlans:r[0], cmsSite:r[1], cmsDashboard:r[2], cmsCourses:courses, cmsAnnouncements:anns, courseProgress:r[5], cmsModules:r[6]};
    var changed = !state.cmsLoaded || Object.keys(next).some(function(k){ return JSON.stringify(next[k])!==JSON.stringify(state[k]); });
    var modsChanged = JSON.stringify(next.cmsModules)!==JSON.stringify(state.cmsModules);
    Object.keys(next).forEach(function(k){ state[k] = next[k]; });
    state.cmsLoaded = true;
    if(modsChanged) try{ tvApplyModules(); }catch(e){ console.error(e); }
    if(changed) onDataChange();
  });
}

/* ---------- Inicio: anuncios, Destacado y banner editables ---------- */
var TV_ANN_DISMISS_KEY = "thevalue_ann_dismissed";
function tvAnnDismissed(){ try{ return JSON.parse(tvLSGet(TV_ANN_DISMISS_KEY) || "[]") || []; }catch(e){ return []; } }
function tvAnnMatches(a, m){
  var aud = a.audience || "todos";
  if(aud==="todos") return true;
  if(aud==="pro") return m.plan==="pro";
  if(aud==="basico") return m.paidPlan==="basico" && m.plan!=="pro";
  if(aud==="prueba") return m.source==="trial";
  if(aud==="sinplan") return m.plan==="none";
  return true;
}
function tvAnnouncementsHTML(){
  var m = tvMembership(), today = todayISO(), off = tvAnnDismissed();
  var list = (state.cmsAnnouncements||[]).filter(function(a){
    return a.active!==false && off.indexOf(a.id)<0 && (!a.from || a.from<=today) && (!a.until || a.until>=today) && tvAnnMatches(a, m);
  }).slice(0, 2);
  return list.map(function(a){
    var link = a.link ? '<a class="btn tv-ann-btn" href="'+esc(a.link)+'"'+(/^https?:/i.test(a.link)?' target="_blank" rel="noopener"':'')+'>'+esc(a.cta || 'Ver más')+'</a>' : '';
    return '<div class="tv-ann tv-enter tone-'+esc(a.tone||'brand')+'" role="note">'+
      '<span class="tv-ann-ic">'+iconSVG('megaphone',18)+'</span>'+
      '<div class="tv-ann-tx"><b>'+esc(a.title||'')+'</b>'+(a.text?'<p>'+esc(a.text)+'</p>':'')+'</div>'+link+
      '<button type="button" class="tv-ann-x" data-tv-ann-dismiss="'+esc(a.id)+'" aria-label="Ocultar este aviso">'+iconSVG('close',15)+'</button>'+
    '</div>';
  }).join('');
}
document.addEventListener('click', function(e){
  var b = e.target && e.target.closest ? e.target.closest('[data-tv-ann-dismiss]') : null;
  if(!b) return;
  var off = tvAnnDismissed(); off.push(b.getAttribute('data-tv-ann-dismiss'));
  tvLSSet(TV_ANN_DISMISS_KEY, JSON.stringify(off.slice(-80)));
  var card = b.closest('.tv-ann');
  if(card){ card.classList.add('tv-ann-out'); setTimeout(function(){ if(card.parentNode) card.parentNode.removeChild(card); }, TV_MOTION.reduce ? 0 : 280); }
});
var TV_FEATURED_TONES = {
  morado:"linear-gradient(135deg,#2C1B32 0%,#6D4399 100%)",
  rosa:"linear-gradient(135deg,#3A1A26 0%,#C8566F 100%)",
  naranja:"linear-gradient(135deg,#3A2010 0%,#F07A27 100%)",
  marca:"linear-gradient(135deg,#F07A27 0%,#C8566F 52%,#6D4399 100%)",
  tinta:"linear-gradient(135deg,#1B1621 0%,#2C1B32 100%)"
};
function tvHomeFeatured(){
  var d = state.cmsDashboard;
  if(d && Array.isArray(d.featured) && d.featured.length){
    return d.featured.filter(function(f){ return f && f.title; }).map(function(f){
      return {id:(f.link||"").replace(/^#/,"") || "home", link:f.link||"#home", kicker:f.kicker||"", title:f.title, desc:f.desc||"", cta:f.cta||"Ver", bg:TV_FEATURED_TONES[f.tone] || TV_FEATURED_TONES.marca};
    });
  }
  return HOME_FEATURED;
}
function tvHomePromo(){
  var d = (state.cmsDashboard && state.cmsDashboard.promo) || {};
  return {kicker:d.kicker || "The Value", title:d.title || "Transforma tu vida en 300 días",
    desc:d.desc || "Hábitos, propósito y comunidad en un solo camino estructurado para convertirte en quien quieres ser.",
    cta:d.cta || "Ver mi progreso", link:d.link || "#evolucion"};
}

/* ---------- Cursos (lo que ve cada persona en Catálogo) ---------- */
function tvCourseAllowed(c){
  var plan = tvEffectivePlan();
  if(plan==="pro") return true;
  if(plan==="basico") return c.plan!=="pro";
  return false;
}
function tvCourseProgress(c){
  var p = (state.courseProgress||{})[c.id] || {}, done = p.done || {}, total = (c.lessons||[]).length;
  var n = (c.lessons||[]).filter(function(l){ return done[l.id]; }).length;
  return {done:n, total:total, pct: total ? Math.round(n/total*100) : 0, last:p.last || null, map:done};
}
function tvCourseCover(c, cls){
  if(c.cover) return '<img class="'+(cls||'')+'" src="'+esc(c.cover)+'" alt="" loading="lazy" onerror="this.style.display=\'none\'">';
  return '';
}
function tvCourseCardHTML(c){
  var ok = tvCourseAllowed(c), pr = tvCourseProgress(c), n = (c.lessons||[]).length;
  var cta = !ok ? iconSVG('lock',14)+'<span>Incluido en Pro</span>' : (pr.done===0 ? '<span>Empezar</span>' : (pr.done>=n && n ? '<span>Repasar</span>' : '<span>Continuar</span>'));
  return '<button type="button" class="tv-course'+(ok?'':' is-locked')+'" data-tv-course="'+esc(c.id)+'">'+
    '<span class="tv-course-cover tone-'+(Math.abs(String(c.id).split('').reduce(function(a,ch){ return a+ch.charCodeAt(0); },0))%4)+'">'+tvCourseCover(c)+
      '<span class="tv-course-plan '+(c.plan==="pro"?'is-pro':'')+'">'+(c.plan==="pro"?iconSVG('crown',11)+'Pro':'Básico')+'</span></span>'+
    '<span class="tv-course-body">'+
      '<span class="tv-course-cat">'+esc(c.category||'Curso')+(c.level?' · '+esc(c.level):'')+'</span>'+
      '<span class="tv-course-title">'+esc(c.title||'Curso')+'</span>'+
      (c.subtitle ? '<span class="tv-course-sub">'+esc(c.subtitle)+'</span>' : '')+
      '<span class="tv-course-meta">'+iconSVG('play',12)+n+(n===1?' lección':' lecciones')+(c.duration?' · '+esc(c.duration):'')+'</span>'+
      (ok && n ? '<span class="tv-course-prog" aria-label="'+pr.pct+'% completado"><i style="width:'+pr.pct+'%"></i></span>' : '')+
      '<span class="tv-course-cta">'+cta+'</span>'+
    '</span>'+
  '</button>';
}
function tvCoursesSectionHTML(){
  var list = (state.cmsCourses||[]).filter(function(c){ return c.published!==false; });
  if(!list.length){
    return tvIsAdmin() ? '<div class="card tv-courses-empty">'+iconSVG('book',18)+'<div><b>Aquí aparecerán los cursos de The Value</b><p class="sub">Súbelos desde Configuración → Administración → Cursos.</p></div><button type="button" class="btn" data-tv-admin-go="cursos">Crear un curso</button></div>' : '';
  }
  return '<section class="tv-courses" aria-labelledby="tv-courses-h">'+
    '<div class="tv-courses-head"><div><h2 id="tv-courses-h">Cursos de The Value</h2><p class="sub">Formación guiada, lección a lección. Marca cada lección al terminarla.</p></div></div>'+
    '<div class="tv-course-grid">'+list.map(tvCourseCardHTML).join('')+'</div>'+
  '</section>';
}
function tvVideoEmbed(url){
  url = String(url||"").trim();
  if(!url) return '';
  var m = url.match(/(?:youtube\.com\/(?:watch\?(?:.*&)?v=|embed\/|shorts\/)|youtu\.be\/)([A-Za-z0-9_-]{6,15})/);
  if(m) return '<iframe src="https://www.youtube-nocookie.com/embed/'+m[1]+'?rel=0" title="Vídeo de la lección" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" allowfullscreen loading="lazy"></iframe>';
  m = url.match(/vimeo\.com\/(?:video\/)?(\d{6,12})/);
  if(m) return '<iframe src="https://player.vimeo.com/video/'+m[1]+'" title="Vídeo de la lección" allow="autoplay; fullscreen; picture-in-picture" allowfullscreen loading="lazy"></iframe>';
  if(/\.(mp4|webm|ogg)(\?|#|$)/i.test(url)) return '<video src="'+esc(url)+'" controls playsinline preload="metadata"></video>';
  if(/^https?:\/\//i.test(url)) return '<a class="tv-lesson-ext" href="'+esc(url)+'" target="_blank" rel="noopener">'+iconSVG('external',16)+'<span>Abrir el contenido de la lección</span></a>';
  return '';
}
function tvCourseViewerHTML(c, lessonId){
  var pr = tvCourseProgress(c), lessons = c.lessons||[];
  var cur = lessons.filter(function(l){ return l.id===lessonId; })[0] || lessons.filter(function(l){ return l.id===pr.last; })[0] || lessons.filter(function(l){ return !pr.map[l.id]; })[0] || lessons[0];
  var idx = cur ? lessons.indexOf(cur) : -1;
  var player = cur ? (tvVideoEmbed(cur.video) || '<div class="tv-lesson-novideo">'+iconSVG('book',22)+'<span>Lección de lectura</span></div>') : '';
  return '<div class="tv-cv" data-course="'+esc(c.id)+'">'+
    '<div class="tv-cv-head">'+
      '<span class="tv-cv-eyebrow">'+esc(c.category||'Curso')+(c.level?' · '+esc(c.level):'')+'</span>'+
      '<h2 id="tv-modal-title">'+esc(c.title||'Curso')+'</h2>'+
      '<div class="tv-cv-progress"><span class="tv-course-prog"><i style="width:'+pr.pct+'%"></i></span><b>'+pr.done+' de '+pr.total+'</b></div>'+
    '</div>'+
    (lessons.length ? '<div class="tv-cv-grid">'+
      '<div class="tv-cv-main">'+
        '<div class="tv-cv-player">'+player+'</div>'+
        '<div class="tv-cv-lesson">'+
          '<span class="tv-cv-num">Lección '+(idx+1)+' de '+lessons.length+(cur.duration?' · '+esc(cur.duration):'')+'</span>'+
          '<h3>'+esc(cur.title||'Lección')+'</h3>'+
          (cur.text ? '<p>'+esc(cur.text).replace(/\n/g,'<br>')+'</p>' : '')+
          '<div class="tv-cv-actions">'+
            '<button type="button" class="btn '+(pr.map[cur.id]?'':'primary')+'" data-tv-lesson-done="'+esc(cur.id)+'">'+iconSVG('check',15)+'<span>'+(pr.map[cur.id]?'Completada':'Marcar como completada')+'</span></button>'+
            (idx<lessons.length-1 ? '<button type="button" class="btn ghost" data-tv-lesson="'+esc(lessons[idx+1].id)+'"><span>Siguiente</span>'+iconSVG('chevronRight',15)+'</button>' : '')+
          '</div>'+
        '</div>'+
      '</div>'+
      '<ol class="tv-cv-list">'+lessons.map(function(l, i){
        return '<li><button type="button" class="tv-cv-item'+(l.id===cur.id?' is-current':'')+(pr.map[l.id]?' is-done':'')+'" data-tv-lesson="'+esc(l.id)+'">'+
          '<span class="tv-cv-dot">'+(pr.map[l.id]?iconSVG('check',12):(i+1))+'</span><span class="tv-cv-tt">'+esc(l.title||('Lección '+(i+1)))+'</span>'+(l.duration?'<small>'+esc(l.duration)+'</small>':'')+'</button></li>';
      }).join('')+'</ol>'+
    '</div>' : '<p class="sub">Este curso aún no tiene lecciones.</p>')+
    (c.description ? '<details class="tv-cv-about"><summary>Sobre este curso</summary><p>'+esc(c.description).replace(/\n/g,'<br>')+'</p>'+(c.instructor?'<p class="sub">Con '+esc(c.instructor)+'</p>':'')+'</details>' : '')+
  '</div>';
}
function tvOpenCourse(id, lessonId){
  var c = (state.cmsCourses||[]).filter(function(x){ return x.id===id; })[0];
  if(!c) return;
  if(!tvCourseAllowed(c)){ tvOpenCheckout("pro"); return; }
  var card = tvModalState.el && tvModalState.el.querySelector('.tv-cv') ? tvModalState.el.querySelector('.tv-modal-card') : null;
  if(card){ card.querySelector('.tv-cv').outerHTML = tvCourseViewerHTML(c, lessonId); }
  else tvModalOpen(tvCourseViewerHTML(c, lessonId), {wide:true});
}
function tvSaveLessonDone(courseId, lessonId){
  if(!state.db || !myUid()) return;
  var p = Object.assign({done:{}}, (state.courseProgress||{})[courseId] || {});
  p.done = Object.assign({}, p.done);
  if(p.done[lessonId]) delete p.done[lessonId]; else p.done[lessonId] = true;
  p.last = lessonId; p.updatedAt = nowISO();
  state.courseProgress = state.courseProgress || {}; state.courseProgress[courseId] = p;
  uColl("courseProgress").doc(courseId).set(p).catch(function(e){ console.error(e); });
  return !!p.done[lessonId];
}
document.addEventListener('click', function(e){
  var t = e.target && e.target.closest ? e.target : null; if(!t) return;
  var cb = t.closest('[data-tv-course]');
  if(cb){ e.preventDefault(); tvOpenCourse(cb.getAttribute('data-tv-course')); return; }
  var cv = t.closest('.tv-cv');
  if(!cv) return;
  var cid0 = cv.getAttribute('data-course');
  var ld = t.closest('[data-tv-lesson-done]');
  if(ld){
    var on = tvSaveLessonDone(cid0, ld.getAttribute('data-tv-lesson-done'));
    if(on) tvToast('Lección completada. ¡Bien hecho!', 'ok');
    tvOpenCourse(cid0, ld.getAttribute('data-tv-lesson-done'));
    if(state.activeTab==="catalogo") renderAll();
    return;
  }
  var lb = t.closest('[data-tv-lesson]');
  if(lb){ tvOpenCourse(cid0, lb.getAttribute('data-tv-lesson')); }
});

