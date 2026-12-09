/* ==== 3 dic · Parte 9: perfil y registro ====
   1. Configurar el perfil básico es obligatorio para entrar (nombre, usuario, nacimiento, sexo,
      ciudad y programa). La bienvenida no se puede cerrar hasta tenerlo. Lo demás se completa después.
   2. Ciudad obligatoria (bienvenida y Mi perfil).
   3. Mi perfil: sin «Personalización» en el menú, en dos columnas, con «Tu físico» (medidas y
      programa Básico / Intermedio / Avanzado) y «Tu perfil en la comunidad» (mismos datos y ubicación).
   Datos nuevos en config/settings.profile: trainingLevel, mWaist, mHip, mChest, mArm, mThigh,
   communityShowCity, geoShare, geoZone. Altura, peso y sexo siguen en config/nutritionProfile. */
var TV_NIVELES = [
  {id:"basico", l:"Básico", icon:"check", d:"Cada día solo marcas si hiciste o no la tarea. Sin cantidades ni registros."},
  {id:"intermedio", l:"Intermedio", icon:"activity", d:"Rutinas guiadas y plan de comidas con porciones. Registras lo principal."},
  {id:"avanzado", l:"Avanzado", icon:"bolt", d:"Rutinas exigentes, series y cargas, y tus calorías y macros al detalle."}
];
var P9_MEDIDAS = [["mWaist","Cintura"],["mHip","Cadera"],["mChest","Pecho"],["mArm","Brazo"],["mThigh","Muslo"]];
var P9_SHARED = ["bio","interests","personalGoals","city","country"];
function tvNivel(){ var v = state.settings && state.settings.profile && state.settings.profile.trainingLevel; return TV_NIVELES.some(function(x){ return x.id===v; }) ? v : ""; }
function tvNivelInfo(id){ return TV_NIVELES.filter(function(x){ return x.id===(id||tvNivel()); })[0] || null; }
function p9Trim(v){ return String(v==null ? "" : v).trim(); }
/* Lo que falta del perfil básico, como pantallas de la bienvenida. */
function tvBasicMissing(){
  var p = (state.settings && state.settings.profile) || {}, a = tvAcct(), ans = onbAns(), sex = ans.sex || (state.nutriProfile && state.nutriProfile.sex) || "", m = [];
  if(!p9Trim(p.firstName) || !p9Trim(p.lastName)) m.push("nombre");
  if(!tvUnameNorm(a.username) && onbIdx("usuario")>=0) m.push("usuario");
  if(!p.birthDate || !sex || !p9Trim(p.city)) m.push("sobreti");
  if(!tvNivel()) m.push("nivel");
  return m;
}
function p9Locked(){ return onbEligible() && tvBasicMissing().length>0; }

/* ---- Bienvenida: ciudad, programa y cierre del perfil básico ---- */
(function(){
  var i = -1; ONB_SCREENS.forEach(function(s, k){ if(s.id==="medidas") i = k; });
  ONB_SCREENS.splice(i+1, 0, {id:"nivel", step:"perfil"}, {id:"listo", step:"perfil"});
  var S = ONB_DEF.sobreti, body0 = S.body, val0 = S.validate, app0 = S.apply;
  S.sub = function(){ return 'Lo usamos para calcular la energía que necesitas y para tu perfil en la comunidad.'; };
  S.body = function(a){
    return body0(a) + onbField('Ciudad', '<input type="text" data-onb-k="city" autocomplete="address-level2" maxlength="80" placeholder="Por ejemplo, Bogotá" value="'+esc(a.city||'')+'">', 'Es obligatoria. Sirve para encontrar miembros cerca de ti.');
  };
  S.validate = function(a){ var bad = val0(a); if(bad) return bad; if(!p9Trim(a.city)) return {msg:"Escribe tu ciudad.", k:"city"}; return null; };
  S.apply = function(a){ var r = app0(a); p9ApplyExtra(a); return r; };
  ONB_DEF.nivel = {
    title: function(){ return 'Elige tu programa'; },
    sub: function(){ return 'Con él armamos tus rutinas y tu alimentación. Puedes cambiarlo cuando quieras en Mi perfil.'; },
    body: function(a){
      return '<fieldset class="onb-set"><legend class="sr-only">Programa</legend>'+TV_NIVELES.map(function(n){
        return onbOpt('radio', 'onb-nivel', n.id, a.nivel===n.id, n.l, {icon:n.icon, desc:n.d, attr:' data-onb-k="nivel"'});
      }).join('')+'</fieldset>';
    },
    validate: function(a){ return tvNivelInfo(a.nivel) ? null : {msg:"Elige un programa.", k:"nivel"}; },
    apply: function(a){ p9ApplyExtra(a); }
  };
  ONB_DEF.listo = {
    title: function(){ var n = onbName(); return n ? n+', tu perfil básico está listo' : 'Tu perfil básico está listo'; },
    sub: function(){ return 'Ya puedes entrar. Si sigues dos minutos más, armamos tu programa de nutrición, actividad, descanso y crecimiento.'; },
    body: function(a){
      var p = state.settings.profile, n = tvNivelInfo(a.nivel || p.trainingLevel);
      return '<dl class="onb-pf-list p9-listo">'+
        '<div><dt>Nombre</dt><dd>'+esc(p9Trim((a.firstName||p.firstName||'')+' '+(a.lastName||p.lastName||'')))+'</dd></div>'+
        '<div><dt>Ciudad</dt><dd>'+esc(a.city||p.city||'—')+'</dd></div>'+
        '<div><dt>Programa</dt><dd>'+esc(n ? n.l : '—')+'</dd></div></dl>'+
        '<p class="onb-note">'+iconSVG('info',14)+'<span>Lo que falte lo completas después en Mi perfil.</span></p>';
    },
    next: "Completar mi programa"
  };
})();
function p9ApplyExtra(a){
  var p = Object.assign({}, state.settings.profile), ch = false, city = p9Trim(a.city);
  if(city && p.city!==city){ p.city = city; ch = true; }
  if(tvNivelInfo(a.nivel) && p.trainingLevel!==a.nivel){ p.trainingLevel = a.nivel; ch = true; }
  if(!p9Trim(p.country) && typeof TV_COUNTRIES!=="undefined"){ var c = TV_COUNTRIES[a.country || tvCountry()]; if(c && c.name){ p.country = c.name; ch = true; } }
  if(ch){ saveSettingsSection("profile", p); p9SyncCommunity(); }
}
var _p9Prefill = onbPrefill;
onbPrefill = function(){
  _p9Prefill();
  var a = onbAns(), p = (state.settings && state.settings.profile) || {};
  if(!a.city && p.city) a.city = p.city;
  if(!a.nivel && tvNivel()) a.nivel = tvNivel();
};
var _p9Render = onbRender;
onbRender = function(){
  _p9Render();
  var root = document.getElementById('onb'); if(!root) return;
  var locked = p9Locked(), m = tvModalState.el;
  if(m) m.classList.toggle('is-locked', locked);
  if(locked){
    var later = root.querySelector('[data-onb-later]');
    if(later) later.outerHTML = '<span class="p9-oblig">'+iconSVG('lock',13)+'<span>Paso obligatorio para entrar</span></span>';
    var meta = root.querySelectorAll('.onb-meta li');
    if(meta[2]) meta[2].innerHTML = iconSVG('check',15)+'<span>Primero tu perfil básico; lo demás puede esperar</span>';
  }
  if(state.onbAt==="listo"){
    var back = root.querySelector('[data-onb-back]');
    if(back){
      back.outerHTML = '<button type="button" class="btn onb-back" data-p9-enter>'+iconSVG('home',15)+'<span>Entrar a la app</span></button>';
      root.querySelector('[data-p9-enter]').addEventListener('click', function(){
        tvModalClose(); tvGo("home"); window.scrollTo(0, 0);
        tvToast('Tu perfil está listo. Completa tu programa cuando quieras.', 'ok');
      });
    }
  }
};
/* Mientras falte el perfil básico, la bienvenida no se cierra (ni con Escape ni tocando fuera). */
var _p9Close = tvModalClose;
tvModalClose = function(instant){
  var w = tvModalState.el;
  if(w && !instant && w.classList.contains('onb-modal') && !state.onbFinishing && p9Locked()){
    onbErr("Completa estos datos para entrar a The Value."); return;
  }
  return _p9Close(instant);
};
/* Al entrar: primero el perfil básico (obligatorio), luego la bienvenida o el aviso del perfil. */
tvProfilePromptMaybe = function(){
  if(state.profilePromptChecked || !state.settingsLoaded || !myUid()) return;
  if(navigator.webdriver && !window.__tvProfilePromptE2E && !window.__tvOnboardingE2E){ state.profilePromptChecked = true; return; }
  var au = document.getElementById('tv-auth');
  if(au && !au.classList.contains('tv-auth-leave')){ setTimeout(tvProfilePromptMaybe, 1200); return; }
  if(tvModalState.el || (typeof tvCoach!=="undefined" && tvCoach.open)){ setTimeout(tvProfilePromptMaybe, 2500); return; }
  if(!state.onboardingLoaded || !state.nutriProfileLoaded || !state.retoPersonalLoaded){ setTimeout(tvProfilePromptMaybe, 1200); return; }
  state.profilePromptChecked = true;
  if(tvAcct().mode==="none" || tvIsAdmin()) return;
  p9GeoAuto();
  if(onbEligible()){
    var miss = tvBasicMissing(), d = onbDoc();
    if(miss.length){
      var at = (!onbDone() && (!d.at || (onbIdx(d.at)>=0 && onbIdx(d.at)<=onbIdx(miss[0])))) ? (d.at || "intro") : miss[0];
      onbOpen(at); return;
    }
    if(!onbDone()){ if(!onbSnoozed()) onbOpen(); return; }
  }
  var left = tvProfileSteps().filter(function(s){ return !s.done; });
  if(!left.length) return;
  var last = +(tvLSGet(tvProfilePromptKey())||0);
  if(last && Date.now()-last < 20*3600*1000) return;
  tvProfilePromptOpen();
};

/* ---- Un solo perfil: Mi perfil ↔ perfil de la comunidad ---- */
var p9Syncing = false;
function p9SyncCommunity(){
  if(!myUid() || typeof saveMyCommunityProfile!=="function") return;
  var p = state.settings.profile, cur = (typeof myCommunityProfile==="function" && myCommunityProfile()) || {};
  var patch = {bio:p9Trim(p.bio), interests:p9Trim(p.interests), personalGoals:p9Trim(p.personalGoals),
    city: p.communityShowCity===false ? "" : p9Trim(p.city), country: p.communityShowCity===false ? "" : p9Trim(p.country), trainingLevel: tvNivel()};
  if(Object.keys(patch).every(function(k){ return (cur[k]||"")===patch[k]; })) return;
  p9Syncing = true; try{ saveMyCommunityProfile(patch); } finally { p9Syncing = false; }
}
var _p9SaveCP = saveMyCommunityProfile;
saveMyCommunityProfile = function(patch){
  _p9SaveCP(patch);
  if(p9Syncing || !patch || !state.settings) return;
  var p = Object.assign({}, state.settings.profile), ch = false;
  ["bio","interests","personalGoals"].forEach(function(k){ if(typeof patch[k]==="string" && p[k]!==patch[k]){ p[k] = patch[k]; ch = true; } });
  if(ch) saveSettingsSection("profile", p);
};
/* Si ya tenías presentación en la comunidad y no en Mi perfil, se trae una vez. */
function p9Backfill(){
  var p = state.settings.profile, cp = (typeof myCommunityProfile==="function" && myCommunityProfile()) || null; if(!cp) return;
  var ch = false;
  ["bio","interests","personalGoals"].forEach(function(k){ if(!p9Trim(p[k]) && p9Trim(cp[k])){ p[k] = cp[k]; ch = true; } });
  if(ch) saveSettingsSection("profile", Object.assign({}, p));
}
var p9CityOk = "";
var _p9Flush = tvProfileFlush;
tvProfileFlush = function(){
  var cityEl = tvPfSave.dirty.city;
  if(cityEl && !p9Trim(cityEl.value)){   /* la ciudad no se puede dejar vacía: se conserva la anterior */
    delete tvPfSave.dirty.city;
    state.settings.profile.city = p9CityOk;
    cityEl.classList.add('field-invalid');
    tvToast('La ciudad es obligatoria.'+(p9CityOk ? ' Se mantiene «'+p9CityOk+'».' : ''));
    tvPfStatus(cityEl.closest('.tv-pf-card'), 'warn', 'La ciudad es obligatoria.'+(p9CityOk ? ' Se mantiene «'+p9CityOk+'».' : ''));
  }
  var keys = Object.keys(tvPfSave.dirty);
  _p9Flush();
  if(p9Trim(state.settings.profile.city)) p9CityOk = p9Trim(state.settings.profile.city);
  if(keys.some(function(k){ return P9_SHARED.indexOf(k)>=0; })) p9SyncCommunity();
  if(keys.length) p9HeroRefresh();
};
var _p9Warn = tvProfileWarn;
tvProfileWarn = function(k, v){
  if(k==="city" && !p9Trim(v)) return "La ciudad es obligatoria.";
  if(/^m[A-Z]/.test(k) && p9Trim(v)){ var n = onbNum(v); if(!(n>=20 && n<=250)) return "Las medidas van en centímetros, entre 20 y 250."; }
  return _p9Warn(k, v);
};

/* ---- Ubicación para la comunidad ---- */
function p9Near(){ return state.near = state.near || {loaded:false, loading:false, members:[], mine:null, radius:50, err:""}; }
function p9ApiOn(){ return typeof TV_API!=="undefined" && !!TV_API.active; }
function p9GeoOn(){ var N = p9Near(); return !!N.mine || (!p9ApiOn() && !!state.settings.profile.geoZone); }
function p9GeoSet(lat, lng, quiet){
  var N = p9Near();
  function done(zone){
    N.mine = zone; N.busy = false; N.picking = false; N.view = {lat:zone.lat, lng:zone.lng, z:9};
    var p = state.settings.profile;
    if(!p.geoShare || !p.geoZone || p.geoZone.lat!==zone.lat || p.geoZone.lng!==zone.lng) saveSettingsSection("profile", Object.assign({}, p, {geoShare:true, geoZone:{lat:zone.lat, lng:zone.lng, at:nowISO()}}));
    if(!quiet){ tvToast("Ubicación activada. Solo se comparte tu zona aproximada.", "ok"); }
    p9GeoPaint();
    if(state.activeTab==="comunidad" && state.communitySubtab==="cerca") renderComunidad();
  }
  if(!p9ApiOn()){ done({lat:Math.round(lat*10)/10, lng:Math.round(lng*10)/10}); return; }
  tvApiFetch("users/zone", {body:{lat:lat, lng:lng}}).then(function(j){ done(j.zone); }, function(e){
    N.busy = false; if(!quiet){ p9Geo.err = (e && e.message) || "No se pudo guardar tu ubicación."; p9GeoPaint(); }
  });
}
var p9Geo = {busy:false, err:""};
function p9GeoAsk(quiet){
  if(!navigator.geolocation){ if(!quiet){ p9Geo.err = "Tu navegador no permite usar la ubicación."; p9GeoPaint(); } return; }
  p9Geo.busy = !quiet; p9Geo.err = ""; if(!quiet) p9GeoPaint();
  navigator.geolocation.getCurrentPosition(function(pos){ p9Geo.busy = false; p9GeoSet(pos.coords.latitude, pos.coords.longitude, quiet); },
    function(){ p9Geo.busy = false; if(!quiet){ p9Geo.err = "No se pudo obtener tu ubicación. Revisa el permiso del navegador."; p9GeoPaint(); } },
    {enableHighAccuracy:false, timeout:12000, maximumAge:300000});
}
function p9GeoOff(){
  var N = p9Near();
  function done(){ N.mine = null; saveSettingsSection("profile", Object.assign({}, state.settings.profile, {geoShare:false, geoZone:null})); tvToast("Ubicación desactivada. Ya no apareces en Cerca de ti.", "ok"); p9GeoPaint(); }
  if(!p9ApiOn()){ done(); return; }
  tvApiFetch("users/zone", {body:{off:true}}).then(done, function(){ tvToast("No se pudo guardar. Inténtalo de nuevo."); });
}
/* Al entrar: si la activaste y el navegador ya tiene permiso, se actualiza sola. */
function p9GeoAuto(){
  var p = state.settings && state.settings.profile; if(!p || !p.geoShare || !navigator.geolocation) return;
  if(!p9ApiOn() && p.geoZone) p9Near().mine = {lat:p.geoZone.lat, lng:p.geoZone.lng};
  try{
    if(navigator.permissions && navigator.permissions.query) navigator.permissions.query({name:"geolocation"}).then(function(r){ if(r.state==="granted") p9GeoAsk(true); }, function(){});
  }catch(e){}
}
function p9GeoHTML(){
  var on = p9GeoOn();
  if(on) return '<div class="p9-geo-row"><span class="p9-geo-ic is-on">'+iconSVG('globe',16)+'</span><div><b>Ubicación activada</b><small>Compartes una zona aproximada de unos 10 km, nunca tu dirección. Se actualiza cada vez que entras.</small></div>'+
    '<button type="button" class="btn ghost" data-p9-geo="off">Desactivar</button></div>';
  return '<div class="p9-geo-row"><span class="p9-geo-ic">'+iconSVG('globe',16)+'</span><div><b>Ubicación para «Cerca de ti»</b><small>Actívala para ver a los miembros que tienes cerca y que te encuentren. Solo se comparte tu zona aproximada.</small>'+
    (p9Geo.err ? '<small class="p9-geo-err">'+esc(p9Geo.err)+'</small>' : '')+'</div>'+
    '<button type="button" class="btn primary" data-p9-geo="on"'+(p9Geo.busy?' disabled':'')+'>'+(p9Geo.busy ? 'Buscando…' : 'Activar')+'</button></div>';
}
function p9GeoPaint(){
  var el = document.getElementById('p9-geo'); if(!el) return;
  el.innerHTML = p9GeoHTML();
  el.querySelectorAll('[data-p9-geo]').forEach(function(b){ b.addEventListener('click', function(){ if(b.getAttribute('data-p9-geo')==="on") p9GeoAsk(false); else p9GeoOff(); }); });
}

/* ---- Mi perfil ---- */
(function(){ for(var i = CONFIG_SECTIONS.length-1; i>=0; i--) if(CONFIG_SECTIONS[i].id==="personalizacion") CONFIG_SECTIONS[i].hidden = true; })();
var _p9Nav = configNavHTML;
configNavHTML = function(){
  var keep = CONFIG_SECTIONS.slice(), html;
  for(var i = CONFIG_SECTIONS.length-1; i>=0; i--) if(CONFIG_SECTIONS[i].hidden) CONFIG_SECTIONS.splice(i, 1);
  try{ html = _p9Nav(); } finally { CONFIG_SECTIONS.length = 0; keep.forEach(function(s){ CONFIG_SECTIONS.push(s); }); }
  return html;
};
function p9Completeness(){
  var p = state.settings.profile, a = tvAcct(), n = state.nutriProfile || {};
  var items = [["nombre", p9Trim(p.firstName) && p9Trim(p.lastName)], ["usuario", tvUnameNorm(a.username) || a.mode==="none"], ["fecha de nacimiento", p.birthDate], ["ciudad", p9Trim(p.city)],
    ["programa", tvNivel()], ["foto", p.photoDataUrl], ["altura y peso", n.height && n.weight], ["presentación", p9Trim(p.bio)], ["intereses", p9Trim(p.interests)], ["correo validado", a.emailVerifiedAt || a.mode==="none"]];
  var left = items.filter(function(x){ return !x[1]; }).map(function(x){ return x[0]; });
  return {pct: Math.round((items.length-left.length)/items.length*100), left:left};
}
function p9HeroMeterHTML(){
  var c = p9Completeness();
  return '<span class="tv-pprog-ring" style="--p:'+c.pct+'" aria-hidden="true"><b>'+c.pct+'%</b></span>'+
    '<div><b>'+(c.pct>=100 ? 'Perfil completo' : 'Perfil al '+c.pct+' %')+'</b><small>'+(c.left.length ? 'Te falta: '+esc(c.left.slice(0, 4).join(', '))+(c.left.length>4 ? ' y '+(c.left.length-4)+' más' : '')+'.' : 'Todo tu perfil está al día.')+'</small></div>';
}
function p9HeroSubHTML(){
  var p = state.settings.profile, a = tvAcct(), u = tvUnameNorm(a.username || p.username), bits = [];
  if(u) bits.push('@'+esc(u));
  var place = [p9Trim(p.city), p9Trim(p.country)].filter(Boolean).join(', ');
  bits.push(place ? esc(place) : 'Añade tu ciudad');
  return bits.join(' · ');
}
function p9HeroRefresh(){
  var m = document.getElementById('p9-meter'); if(m) m.innerHTML = p9HeroMeterHTML();
  var s = document.getElementById('p9-hero-sub'); if(s) s.innerHTML = p9HeroSubHTML();
  var pv = document.getElementById('p9-com-prev'); if(pv) pv.innerHTML = p9ComPrevHTML();
}
function p9ComPrevHTML(){
  var p = state.settings.profile, a = tvAcct(), nm = p9Trim(p.preferredName||p.firstName) || 'Tu nombre', u = tvUnameNorm(a.username || p.username);
  var ints = p9Trim(p.interests).split(",").map(function(x){ return x.trim(); }).filter(Boolean).slice(0, 5);
  var lvl = (typeof gamLevelInfo==="function" && state.gamProfile) ? gamLevelInfo(state.gamProfile.xp) : null;
  return '<div class="p9-prev-top">'+(tvMyAvatar() ? '<img src="'+esc(tvMyAvatar())+'" alt="">' : '<span class="cpe-photo-ph">'+esc(nm.charAt(0).toUpperCase())+'</span>')+
      '<div><b>'+esc(nm)+'</b><small>'+(u ? '@'+esc(u) : 'Sin usuario')+(p.communityShowCity!==false && p9Trim(p.city) ? ' · '+esc(p.city) : '')+'</small></div>'+
      (lvl && lvl.level ? '<span class="p9-lvl">Nivel '+esc(String(lvl.level))+'</span>' : '')+'</div>'+
    '<p class="p9-prev-bio">'+(p9Trim(p.bio) ? esc(p.bio) : '<i>Tu presentación aparecerá aquí. Escríbela en «Sobre ti».</i>')+'</p>'+
    (ints.length ? '<div class="cpe-chips">'+ints.map(function(t){ return '<span class="cpe-chip">'+esc(t)+'</span>'; }).join('')+'</div>' : '');
}
function p9Cell(html, wide){ return html ? '<div class="pf2-c'+(wide?' is-w2':'')+'">'+html+'</div>' : ''; }
configPerfilHTML = function(){
  var p = state.settings.profile; p9Backfill(); p = state.settings.profile;
  if(p9Trim(p.city)) p9CityOk = p9Trim(p.city);
  var n = state.nutriProfile || {}, nm = p9Trim(p.preferredName||p.firstName), niv = tvNivelInfo();
  var photo = p.photoDataUrl ? '<img src="'+p.photoDataUrl+'" alt="Foto de perfil" class="tv-pf-photo">' : profileDefaultAvatarHTML(p);
  var hero = '<section class="card pf2-hero">'+
    '<div class="pf2-hero-id"><div id="config-photo-preview">'+photo+'</div>'+
      '<div class="pf2-hero-tx"><h2 class="tv-pf-name">'+(nm ? esc(nm)+(p.lastName?' '+esc(p.lastName):'') : 'Tu nombre')+'</h2>'+
        '<p class="pf2-hero-sub" id="p9-hero-sub">'+p9HeroSubHTML()+'</p>'+
        '<div class="pf2-chips">'+(niv ? '<span class="pf2-chip is-accent">'+iconSVG(niv.icon,13)+'<span>Programa '+esc(niv.l.toLowerCase())+'</span></span>' : '')+
          (p.jobTitle||p.profession ? '<span class="pf2-chip">'+esc(p.jobTitle||p.profession)+'</span>' : '')+'</div>'+
        '<div class="row wrap tv-pf-id-act">'+
          '<label class="btn ghost tv-pf-photo-btn">'+iconSVG('edit',13)+'<span>'+(p.photoDataUrl?'Cambiar foto':'Subir foto')+'</span><input type="file" accept="image/*" id="config-photo-input" hidden></label>'+
          (p.photoDataUrl ? '<button class="btn ghost danger" type="button" id="config-photo-remove">Quitar foto</button>' : '')+
          '<span class="tv-autosave" id="tv-photo-st" aria-live="polite"></span></div></div></div>'+
    '<div class="pf2-hero-side"><div class="pf2-meter" id="p9-meter">'+p9HeroMeterHTML()+'</div>'+
      '<p class="tv-pf-note">'+iconSVG('check',13)+'<span>Se guarda solo, a medida que escribes.</span></p></div>'+
  '</section>';
  var personal = tvProfileCardHTML('personal', 'Información personal', 'Tus datos básicos. La ciudad es obligatoria.', [
    tvPfText('Nombre', 'firstName', p), tvPfText('Apellidos', 'lastName', p),
    tvPfText('Nombre preferido', 'preferredName', p, 'text', 'Cómo quieres que te llamemos'),
    tvPfText('Fecha de nacimiento', 'birthDate', p, 'date'), tvPfText('Género (opcional)', 'gender', p),
    tvPfText('Teléfono', 'phone', p, 'tel', '+57 300 000 0000'), tvCountrySelectHTML(p),
    tvPfText('Ciudad (obligatoria)', 'city', p), tvPfText('Dirección (opcional)', 'address', p),
    tvPfText('Zona horaria', 'timezone', p, 'text', 'America/Bogota')
  ]);
  var fisico = '<div class="card config-card tv-pf-card pf2-fis" data-pf-card="fisico">'+
    '<div class="tv-pf-card-head"><div><h2>Tu físico</h2><p class="sub">Tus medidas y tu programa. Con ellos armamos tus rutinas y tu alimentación.</p></div><span class="tv-autosave" aria-live="polite"></span></div>'+
    '<div class="row wrap config-fields">'+
      configFieldHTML('Sexo', '<select data-p9-nutri="sex"><option value="">Prefiero no decirlo</option><option value="mujer"'+(n.sex==="mujer"?' selected':'')+'>Mujer</option><option value="hombre"'+(n.sex==="hombre"?' selected':'')+'>Hombre</option></select>')+
      configFieldHTML('Altura (cm)', '<input type="text" inputmode="numeric" maxlength="3" data-p9-nutri="height" value="'+esc(n.height||'')+'" placeholder="170">')+
      configFieldHTML('Peso (kg)', '<input type="text" inputmode="decimal" maxlength="5" data-p9-nutri="weight" value="'+esc(n.weight||'')+'" placeholder="68">')+
      P9_MEDIDAS.map(function(m){ return configFieldHTML(m[1]+' (cm)', '<input type="text" inputmode="decimal" maxlength="5" data-cfg-p="'+m[0]+'" value="'+esc(p[m[0]]||'')+'">'); }).join('')+
    '</div>'+
    '<fieldset class="p9-niv"><legend>Tu programa</legend>'+TV_NIVELES.map(function(x){
      return '<label class="p9-niv-o'+(tvNivel()===x.id?' is-on':'')+'"><input type="radio" name="p9-nivel" value="'+x.id+'"'+(tvNivel()===x.id?' checked':'')+'>'+
        '<span class="p9-niv-ic" aria-hidden="true">'+iconSVG(x.icon,16)+'</span><span class="p9-niv-t"><b>'+esc(x.l)+'</b><small>'+esc(x.d)+'</small></span></label>';
    }).join('')+'</fieldset></div>';
  var com = '<div class="card config-card tv-pf-card pf2-com" data-pf-card="comunidad">'+
    '<div class="tv-pf-card-head"><div><h2>Tu perfil en la comunidad</h2><p class="sub">Así te ven los demás. Sale de este mismo perfil: nombre, foto, ciudad, presentación e intereses.</p></div><span class="tv-autosave" aria-live="polite"></span></div>'+
    '<div class="p9-prev" id="p9-com-prev">'+p9ComPrevHTML()+'</div>'+
    '<label class="p9-check"><input type="checkbox" data-p9-toggle="communityShowCity"'+(p.communityShowCity!==false?' checked':'')+'><span>Mostrar mi ciudad en la comunidad</span></label>'+
    '<div class="p9-geo" id="p9-geo">'+p9GeoHTML()+'</div>'+
    '<div class="p9-com-act"><button type="button" class="btn" data-p9-compf>'+iconSVG('user',14)+'<span>Ver mi perfil público</span></button>'+
      '<button type="button" class="btn ghost" data-p9-near>'+iconSVG('globe',14)+'<span>Cerca de ti</span></button></div></div>';
  var about = tvProfileCardHTML('about', 'Sobre ti', 'Tu presentación, tus intereses y tus objetivos también se ven en la comunidad.', [
    tvPfArea('Presentación', 'bio', p),
    tvPfText('Intereses (separados por comas)', 'interests', p), tvPfText('Aficiones', 'hobbies', p),
    tvPfText('Frase o lema personal', 'motto', p),
    tvPfArea('Objetivos personales', 'personalGoals', p), tvPfArea('Objetivos profesionales', 'professionalGoals', p),
    tvPfArea('Descripción personal (privada)', 'personalDescription', p, 'sensitive-text')
  ]);
  var pro = tvProfileCardHTML('pro', 'Información profesional', 'Tu actividad profesional, si quieres incluirla.', [
    tvPfText('Profesión', 'profession', p), tvPfText('Cargo actual', 'jobTitle', p), tvPfText('Empresa', 'company', p),
    tvPfText('Sector profesional', 'industry', p), tvPfText('Página web', 'website', p, 'url', 'https://'),
    tvPfText('LinkedIn', 'linkedin', p, 'text', 'linkedin.com/in/...'), tvPfText('Otras redes profesionales', 'otherNetwork', p)
  ]);
  return '<div class="pf2">'+hero+'<div class="pf2-grid">'+
    p9Cell(tvProfileProgressHTML(), true)+
    p9Cell(tvAccountCardHTML())+p9Cell(tvMembershipCardHTML())+
    p9Cell(personal, true)+
    p9Cell(fisico, true)+
    p9Cell(about)+p9Cell(com+tvOnbProfileCardHTML()+pro)+
  '</div></div>';
};
function p9NutriSave(k, raw, card){
  var cur = Object.assign({sex:"", age:"", height:"", weight:"", activity:"moderado", goal:"mantener"}, state.nutriProfile || {}), v = p9Trim(raw);
  if(k==="sex"){ cur.sex = v; onbAns().sex = v || "nd"; }
  else {
    var num = onbNum(v);
    if(v && k==="height" && !(num>=120 && num<=230)){ tvPfStatus(card, 'warn', 'La altura va en centímetros, entre 120 y 230.'); return; }
    if(v && k==="weight" && !(num>=35 && num<=250)){ tvPfStatus(card, 'warn', 'El peso va en kilos, entre 35 y 250.'); return; }
    cur[k] = v ? (k==="height" ? Math.round(num) : Math.round(num*10)/10) : "";
    onbAns()[k] = cur[k];
  }
  state.nutriProfile = cur; state.nutriProfileLocalAt = Date.now();
  if(state.db) uDoc("config/nutritionProfile").set(cur).catch(function(e){ console.error("nutritionProfile write failed", e); });
  onbPersistSoon();
  tvPfStatus(card, 'saved'); p9HeroRefresh();
}
var _p9Wire = wireConfigPerfil;
wireConfigPerfil = function(){
  _p9Wire();
  $all('[data-p9-nutri]').forEach(function(el){
    el.addEventListener('change', function(){ p9NutriSave(el.getAttribute('data-p9-nutri'), el.value, el.closest('.tv-pf-card')); });
  });
  $all('input[name="p9-nivel"]').forEach(function(r){
    r.addEventListener('change', function(){
      if(!r.checked) return;
      saveSettingsSection('profile', Object.assign({}, state.settings.profile, {trainingLevel:r.value}));
      onbAns().nivel = r.value; onbPersistSoon(); p9SyncCommunity();
      tvToast('Tu programa ahora es '+tvNivelInfo(r.value).l.toLowerCase()+'.', 'ok');
      renderConfig();
    });
  });
  $all('[data-p9-toggle]').forEach(function(c){
    c.addEventListener('change', function(){
      var patch = {}; patch[c.getAttribute('data-p9-toggle')] = c.checked;
      saveSettingsSection('profile', Object.assign({}, state.settings.profile, patch));
      p9SyncCommunity(); p9HeroRefresh(); tvPfStatus(c.closest('.tv-pf-card'), 'saved');
    });
  });
  var b1 = $('[data-p9-compf]'); if(b1) b1.addEventListener('click', function(){ tvGo("comunidad", {communitySubtab:"perfil", communityViewProfileUid:null}); window.scrollTo(0, 0); });
  var b2 = $('[data-p9-near]'); if(b2) b2.addEventListener('click', function(){ tvGo("comunidad", {communitySubtab:"cerca"}); window.scrollTo(0, 0); });
  p9GeoPaint();
  if(p9ApiOn() && !p9Near().loaded){ tvNearLoad(false); var tries = 0, t = setInterval(function(){ if(p9Near().loaded || ++tries>12){ clearInterval(t); p9GeoPaint(); } }, 500); }
};

