/* ============================================================
   claude-stub.js — SOLO PARA DESARROLLO Y PRUEBAS LOCALES.
   NO forma parte del artifact de El Reto (index.html + style.css + app.js).

   Reproduce localmente la interfaz que la app espera de window.claude.use("db")
   y window.claude.use("user") dentro de un artifact de Claude.ai (API tipo
   Firestore: collection/doc/get/set/update/delete, snap.exists, snap.data()).
   Persiste en localStorage para que recargar la página, salir de una sección
   y volver a entrar, se comporte igual que con una base de datos real.

   Esto permite probar de verdad los ciclos crear → guardar → recargar →
   editar → verificar sin depender del runtime de Claude.ai. Las funciones de
   comunidad que normalmente verían a OTRAS personas reales (otros usuarios)
   quedan simuladas con 1-2 perfiles de prueba ficticios, claramente separados
   de cualquier dato real del usuario.
   ============================================================ */
(function(){
  "use strict";
  var STORAGE_KEY = "reto300_dev_store_v1";
  var store = {};
  try{ store = JSON.parse(localStorage.getItem(STORAGE_KEY) || "{}"); }catch(e){ store = {}; }

  var persistTimer = null;
  function persist(){
    clearTimeout(persistTimer);
    persistTimer = setTimeout(function(){
      try{ localStorage.setItem(STORAGE_KEY, JSON.stringify(store)); }catch(e){ console.error("[claude-stub] persist failed", e); }
    }, 0);
  }
  function clone(v){ return v===undefined ? undefined : JSON.parse(JSON.stringify(v)); }
  function trimSlashes(p){ return String(p).replace(/^\/+/,"").replace(/\/+$/,""); }
  /* La API real exige paridad estricta de segmentos (doc = PAR, collection = IMPAR) y
     lanza TypeError de forma síncrona si no se cumple (ver artifact-capabilities/db.d.ts).
     Replicamos esa validación aquí para que un error de rutas se note en local, en vez de
     quedar oculto como pasó toda la sesión (ver comentario en uColl/uDoc en app.js). */
  function assertParity(path, wantEven){
    var n = trimSlashes(path).split("/").length;
    var isEven = (n % 2 === 0);
    if(isEven !== wantEven){
      throw new TypeError("[claude-stub] ruta inválida para "+(wantEven?"doc()":"collection()")+": '"+path+"' tiene "+n+" segmento(s) (debe ser "+(wantEven?"PAR":"IMPAR")+")");
    }
  }

  function makeDocRef(path){
    path = trimSlashes(path);
    assertParity(path, true);
    return {
      id: path.split("/").pop(),
      get: function(){
        return Promise.resolve({
          exists: Object.prototype.hasOwnProperty.call(store, path),
          data: function(){ return clone(store[path]); }
        });
      },
      set: function(data){
        store[path] = clone(data) || {};
        persist();
        return Promise.resolve();
      },
      update: function(patch){
        if(!Object.prototype.hasOwnProperty.call(store, path)){
          return Promise.reject(new Error("not-found: "+path));
        }
        Object.assign(store[path], clone(patch));
        persist();
        return Promise.resolve();
      },
      delete: function(){
        delete store[path];
        persist();
        return Promise.resolve();
      },
      /* Subcolección bajo este documento — igual que la API real (ver db.d.ts),
         para que la paridad collection/doc de las rutas se pueda probar en local. */
      collection: function(subPath){ return makeCollectionRef(path+"/"+trimSlashes(subPath)); }
    };
  }

  function makeCollectionRef(path, opts){
    path = trimSlashes(path);
    assertParity(path, false);
    opts = opts || {};
    return {
      doc: function(id){ return makeDocRef(path+"/"+id); },
      orderBy: function(field, dir){
        var next = Object.assign({}, opts, {order:{field:field, dir:dir||"asc"}});
        return makeCollectionRef(path, next);
      },
      limit: function(n){
        var next = Object.assign({}, opts, {limitN:n});
        return makeCollectionRef(path, next);
      },
      get: function(){
        var prefix = path+"/";
        var docs = [];
        Object.keys(store).forEach(function(k){
          if(k.indexOf(prefix)!==0) return;
          var rest = k.slice(prefix.length);
          if(rest.indexOf("/")!==-1) return; // solo hijos inmediatos (un nivel)
          docs.push({ id: rest, data: function(){ return clone(store[k]); } });
        });
        if(opts.order){
          var f = opts.order.field, dir = opts.order.dir;
          docs.sort(function(a,b){
            var av=a.data()[f], bv=b.data()[f];
            if(av===bv) return 0;
            if(av===undefined) return 1;
            if(bv===undefined) return -1;
            return (av<bv ? -1 : 1) * (dir==="desc" ? -1 : 1);
          });
        }
        if(opts.limitN) docs = docs.slice(0, opts.limitN);
        return Promise.resolve({ docs: docs });
      }
    };
  }

  var dbStub = {
    collection: function(path){ return makeCollectionRef(path); },
    doc: function(path){ return makeDocRef(path); }
  };

  /* ---- Perfiles de comunidad ficticios de prueba (solo para QA local) ---- */
  var FAKE_PEOPLE = [
    {id:"dev-user-2", name:"Ana (perfil de prueba)", avatarUrl:"", color:"#0C9C8C", guest:false},
    {id:"dev-user-3", name:"Marco (perfil de prueba)", avatarUrl:"", color:"#B8700C", guest:false}
  ];
  FAKE_PEOPLE.forEach(function(p){
    var key = "communityProfiles/"+p.id;
    if(!store[key]) store[key] = {name:p.name, avatarUrl:p.avatarUrl, color:p.color, bio:"Cuenta de prueba generada por claude-stub.js para QA local.", guest:false};
  });

  var userStub = {
    me: function(){
      return Promise.resolve({
        id:"dev-user-1", name:"David (sesión local de prueba)", avatarUrl:"",
        color:"#4338EC", email:null, isOwner:true, canEdit:true
      });
    },
    profiles: function(ids){
      var map = {};
      (ids||[]).forEach(function(id){
        var fake = FAKE_PEOPLE.filter(function(p){ return p.id===id; })[0];
        if(fake){ map[id] = {name:fake.name, avatarUrl:fake.avatarUrl, color:fake.color, guest:false}; return; }
        var stored = store["communityProfiles/"+id];
        if(stored) map[id] = {name:stored.name, avatarUrl:stored.avatarUrl, color:stored.color, guest:!!stored.guest};
      });
      return Promise.resolve(map);
    },
    search: function(q){
      q = (q||"").toLowerCase();
      var results = FAKE_PEOPLE.filter(function(p){ return p.name.toLowerCase().indexOf(q)!==-1; })
        .map(function(p){ return {id:p.id, name:p.name, avatarUrl:p.avatarUrl, color:p.color}; });
      return Promise.resolve(results);
    }
  };

  window.claude = {
    use: function(name){
      if(name==="db") return Promise.resolve(dbStub);
      if(name==="user") return Promise.resolve(userStub);
      return Promise.resolve(null);
    }
  };

  window.__devStub = {
    resetAll: function(){ store = {}; localStorage.removeItem(STORAGE_KEY); location.reload(); },
    dump: function(){ return clone(store); }
  };

  console.info("[claude-stub] API de desarrollo activa — persistiendo en localStorage('"+STORAGE_KEY+"'). Usa window.__devStub.resetAll() para limpiar.");
})();
