/* ==== 25 dic · Registro corto, perfil guiado, bienvenida y recorrido ====
   Lo pidió el equipo tras probar la app como un usuario nuevo («me sentí perdido»):
   1. Registro corto y obligatorio: nombre, usuario, fecha de nacimiento y sexo, ubicación con
      desplegables (país, provincia o departamento, ciudad y código postal) y programa.
   2. Lo demás pasa a «Completa tu perfil»: 7 pasos con porcentaje, barra, botón «Completar mi
      perfil» y una guía paso a paso. Nuevos: «Tu cuerpo» (altura y peso obligatorios, para que
      salgan tus calorías) y «Comunidad» (si quieres formar parte y cómo).
   3. Días de entreno y minutos por sesión en desplegables, con sesiones de hasta 3 horas.
   4. Errores del perfil: el correo ya validado en el registro no se vuelve a pedir (servidor),
      «Género (opcional)» desaparece porque ya se pregunta el sexo, y las calorías salen aunque
      elijas «Prefiero no decirlo».
   5. Bienvenida al entrar por primera vez: el siguiente paso es completar tu perfil. Al terminarlo,
      te llevamos a tu Ruta de la Maestría.
   6. Recorrido por The Value: una guía por cada sección que puedes seguir o saltar, y volver a ver
      cuando quieras desde Ayuda, el menú de tu cuenta o el aviso de bienvenida.
   7. Retos ya no repite las preguntas del perfil: tu reto personal sale de tus respuestas.
   Datos nuevos en config/settings.profile: countryCode, region, regionCode, cityCode, postalCode,
   communityJoin ("si" | "no"), communityWants [], communityShowLevel. En config/onboarding:
   welcomedAt, tourDoneAt, tourStep. */

ICON_PATHS.mapPin = '<path d="M12 21s-7-6.2-7-11.5A7 7 0 0 1 19 9.5C19 14.8 12 21 12 21z"/><circle cx="12" cy="9.5" r="2.5"/>';
ICON_PATHS.route = '<circle cx="6" cy="19" r="2"/><circle cx="18" cy="5" r="2"/><path d="M8 19h8a4 4 0 0 0 0-8H8a4 4 0 0 1 0-8h8"/>';

/* ---------------------------------------------------------------------------------------------
   1. Ubicación: país, provincia o departamento, ciudad y código postal
   Colombia (DANE) y España (INE, con sus códigos postales) salen de assets/panel/data/geo-co.json
   y geo-es.json, que se cargan solo cuando hace falta. Para otros países: provincia, ciudad y
   código postal se escriben a mano.
   --------------------------------------------------------------------------------------------- */
var PG_GEO_VER = "20261225";
var PG_GEO = {co:null, es:null, st:{}, cbs:{}};
var PG_COUNTRY_CODES = ("AR,BO,BR,CA,CL,CR,CU,DO,EC,SV,GT,HN,MX,NI,PA,PY,PE,PR,UY,VE,US,"+
  "DE,AD,AT,BE,BG,CY,HR,DK,SK,SI,EE,FI,FR,GR,HU,IE,IS,IT,LV,LI,LT,LU,MT,MC,NO,NL,PL,PT,GB,CZ,RO,SM,SE,CH,UA,"+
  "MA,DZ,TN,EG,ZA,NG,KE,GQ,SN,AO,MZ,CV,"+
  "AU,NZ,JP,CN,KR,IN,PH,TH,VN,ID,MY,SG,AE,SA,IL,TR,QA").split(",");
/* Para la base de alimentos: América usa la de Colombia; el resto, la de España. */
var PG_AMERICAS = ",AR,BO,BR,CA,CL,CR,CU,DO,EC,SV,GT,HN,MX,NI,PA,PY,PE,PR,UY,VE,US,CO,";
function pgFoodCountry(cc){ return cc==="CO" || cc==="ES" ? cc : (PG_AMERICAS.indexOf(","+cc+",")>=0 ? "CO" : "ES"); }
var pgRegionNames = null;
function pgCountryName(cc){
  if(cc==="CO") return "Colombia"; if(cc==="ES") return "España";
  try{ if(!pgRegionNames && window.Intl && Intl.DisplayNames) pgRegionNames = new Intl.DisplayNames(["es"], {type:"region"}); }catch(e){}
  try{ if(pgRegionNames) return pgRegionNames.of(cc) || cc; }catch(e){}
  return cc;
}
function pgNorm(s){ return String(s||"").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9]+/g, " ").trim(); }
function pgCountryFromName(name){
  var n = pgNorm(name); if(!n) return "";
  var c = typeof tvCountryCode==="function" ? tvCountryCode(name) : ""; if(c) return c;
  for(var i=0; i<PG_COUNTRY_CODES.length; i++){ if(pgNorm(pgCountryName(PG_COUNTRY_CODES[i]))===n || PG_COUNTRY_CODES[i].toLowerCase()===n) return PG_COUNTRY_CODES[i]; }
  return "";
}
function pgGeoHas(cc){ return cc==="CO" || cc==="ES"; }
function pgGeoLoad(cc, cb){
  var k = String(cc||"").toLowerCase();
  if(!pgGeoHas(cc)){ if(cb) cb(null); return; }
  if(PG_GEO[k]){ if(cb) cb(PG_GEO[k]); return; }
  (PG_GEO.cbs[k] = PG_GEO.cbs[k] || []).push(cb || function(){});
  if(PG_GEO.st[k]==="loading") return;
  PG_GEO.st[k] = "loading";
  function done(j){ var l = PG_GEO.cbs[k] || []; PG_GEO.cbs[k] = []; l.forEach(function(f){ try{ f(j); }catch(e){ console.error(e); } }); }
  fetch("../assets/panel/data/geo-"+k+".json?v="+PG_GEO_VER).then(function(r){ if(!r.ok) throw new Error("HTTP "+r.status); return r.json(); })
    .then(function(j){ PG_GEO[k] = j; PG_GEO.st[k] = "ok"; done(j); })
    .catch(function(e){ console.error("Datos de ubicación", e); PG_GEO.st[k] = "error"; done(null); });
}
function pgGeo(cc){ return pgGeoHas(cc) ? PG_GEO[String(cc).toLowerCase()] : null; }
function pgRegions(cc){ var g = pgGeo(cc); return g ? g.p : []; }
function pgRegion(cc, rc){ return pgRegions(cc).filter(function(r){ return r.c===rc; })[0] || null; }
function pgCity(cc, rc, code){ var r = pgRegion(cc, rc); return r ? (r.m.filter(function(m){ return m[1]===code; })[0] || null) : null; }
function pgRegionLabel(cc){ return cc==="CO" ? "Departamento" : (cc==="ES" ? "Provincia" : "Provincia o región"); }
function pgCityLabel(cc){ return cc==="CO" || cc==="ES" ? "Ciudad o municipio" : "Ciudad"; }
/* Código postal: España, 5 cifras que empiezan por el código de la provincia; Colombia, 6 que
   empiezan por el del departamento. */
function pgCpError(loc){
  var cp = String(loc.cp||"").replace(/\s+/g, "");
  if(!cp) return "";
  if(loc.cc==="ES"){
    if(!/^\d{5}$/.test(cp)) return "El código postal de España tiene 5 cifras.";
    if(loc.rc && cp.slice(0,2)!==loc.rc) return "Ese código postal no es de "+((pgRegion("ES", loc.rc)||{}).n || "esa provincia")+".";
  } else if(loc.cc==="CO"){
    if(!/^\d{6}$/.test(cp)) return "El código postal de Colombia tiene 6 cifras.";
    if(loc.rc && cp.slice(0,2)!==loc.rc) return "Ese código postal no es de "+((pgRegion("CO", loc.rc)||{}).n || "ese departamento")+".";
  } else if(!/^[A-Za-z0-9 -]{3,10}$/.test(cp)) return "Revisa el código postal.";
  return "";
}
function pgLocMissing(loc){
  loc = loc || {};
  if(!loc.cc) return {msg:"Elige tu país.", k:"cc"};
  if(!String(loc.region||"").trim()) return {msg:"Elige tu "+pgRegionLabel(loc.cc).toLowerCase()+".", k:"rc"};
  if(!String(loc.city||"").trim()) return {msg:"Elige tu ciudad.", k:"city"};
  var e = pgCpError(loc); if(e) return {msg:e, k:"cp"};
  return null;
}
/* Lo guardado en el perfil → objeto de ubicación */
function pgLocFromProfile(p){
  p = p || (state.settings && state.settings.profile) || {};
  var cc = p.countryCode || pgCountryFromName(p.country) || (typeof tvCountryExplicit==="function" ? tvCountryExplicit() : "") || "";
  return {cc:cc, region:p.region||"", rc:p.regionCode||"", city:p.city||"", cityCode:p.cityCode||"", cp:p.postalCode||""};
}
function pgLocPatch(loc){
  var cc = loc.cc || "";
  return {countryCode:cc, country: cc ? pgCountryName(cc) : "", region:String(loc.region||"").trim(), regionCode:loc.rc||"",
    city:String(loc.city||"").trim(), cityCode:loc.cityCode||"", postalCode:String(loc.cp||"").replace(/\s+/g, "")};
}
/* Si ya tenías una ciudad escrita a mano, la buscamos para rellenar provincia y ciudad. */
function pgLocResolve(loc){
  if(!pgGeoHas(loc.cc) || !pgGeo(loc.cc)) return false;
  var ch = false;
  if(loc.rc && !pgRegion(loc.cc, loc.rc)){ loc.rc = ""; ch = true; }
  if(!loc.rc && loc.region){
    var nr = pgNorm(loc.region), r = pgRegions(loc.cc).filter(function(x){ return pgNorm(x.n)===nr; })[0];
    if(r){ loc.rc = r.c; loc.region = r.n; ch = true; }
  }
  if(loc.city && !loc.cityCode){
    var nc = pgNorm(loc.city), hits = [];
    pgRegions(loc.cc).forEach(function(r){ if(loc.rc && r.c!==loc.rc) return; r.m.forEach(function(m){ if(pgNorm(m[0])===nc) hits.push([r, m]); }); });
    if(hits.length===1){ loc.rc = hits[0][0].c; loc.region = hits[0][0].n; loc.city = hits[0][1][0]; loc.cityCode = hits[0][1][1]; ch = true; }
  }
  if(loc.cc==="ES" && loc.cityCode && !loc.cp){ var c = pgCity("ES", loc.rc, loc.cityCode); if(c && c[2] && c[2].length===1){ loc.cp = c[2][0]; ch = true; } }
  return ch;
}
/* Escribes un código postal y, si no habías elegido, rellenamos provincia y ciudad. */
function pgLocFromCp(loc){
  var cp = String(loc.cp||"").replace(/\s+/g, "");
  if(!pgGeoHas(loc.cc) || !pgGeo(loc.cc)) return false;
  if(loc.cc==="ES" && /^\d{5}$/.test(cp)){
    var r = pgRegion("ES", cp.slice(0,2)); if(!r) return false;
    var ch = false;
    if(loc.rc!==r.c){ loc.rc = r.c; loc.region = r.n; loc.city = ""; loc.cityCode = ""; ch = true; }
    if(!loc.cityCode){ var m = r.m.filter(function(x){ return (x[2]||[]).indexOf(cp)>=0; }); if(m.length===1){ loc.city = m[0][0]; loc.cityCode = m[0][1]; ch = true; } }
    return ch;
  }
  if(loc.cc==="CO" && /^\d{6}$/.test(cp) && !loc.rc){
    var rc = pgRegion("CO", cp.slice(0,2)); if(rc){ loc.rc = rc.c; loc.region = rc.n; return true; }
  }
  return false;
}
function pgOpt(v, label, on){ return '<option value="'+esc(v)+'"'+(on?' selected':'')+'>'+esc(label)+'</option>'; }
function pgCountryOptions(cc){
  var others = PG_COUNTRY_CODES.map(function(c){ return [c, pgCountryName(c)]; }).sort(function(a, b){ return a[1].localeCompare(b[1], "es"); });
  return pgOpt("", "Elige tu país", !cc)+pgOpt("CO", "Colombia", cc==="CO")+pgOpt("ES", "España", cc==="ES")+
    '<optgroup label="Otros países">'+others.map(function(o){ return pgOpt(o[0], o[1], cc===o[0]); }).join('')+'</optgroup>';
}
/* El formulario de ubicación. id: prefijo único para los campos (bienvenida o perfil). */
function pgLocHTML(loc, id){
  var cc = loc.cc, has = pgGeoHas(cc), g = pgGeo(cc), loading = has && !g, err = has && PG_GEO.st[String(cc).toLowerCase()]==="error";
  function field(k, label, inner, hint, wide){
    return '<label class="pg-loc-f'+(wide?' is-w':'')+'" for="'+id+'-'+k+'"><span class="pg-loc-l">'+label+'</span>'+inner+(hint ? '<small class="pg-loc-h">'+hint+'</small>' : '')+'</label>';
  }
  var country = field('cc', 'País', '<select id="'+id+'-cc" data-pgloc="cc" autocomplete="country">'+pgCountryOptions(cc)+'</select>');
  var region, city, cp, cityHint = '';
  if(!cc){
    region = field('rc', pgRegionLabel(cc), '<select id="'+id+'-rc" disabled><option>Primero elige tu país</option></select>');
    city = field('city', pgCityLabel(cc), '<select id="'+id+'-city" disabled><option>—</option></select>');
    cp = field('cp', 'Código postal <i>Opcional</i>', '<input id="'+id+'-cp" type="text" disabled>');
  } else if(has && !err){
    var regs = loading ? [] : g.p, reg = loading ? null : pgRegion(cc, loc.rc);
    region = field('rc', pgRegionLabel(cc), '<select id="'+id+'-rc" data-pgloc="rc" autocomplete="address-level1"'+(loading?' disabled':'')+'>'+
      (loading ? '<option>Cargando…</option>' : pgOpt("", "Elige tu "+pgRegionLabel(cc).toLowerCase(), !loc.rc)+regs.map(function(r){ return pgOpt(r.c, r.n, r.c===loc.rc); }).join(''))+'</select>');
    var cities = reg ? reg.m : [];
    if(reg && cc==="CO" && reg.cap){ var capi = -1; cities.forEach(function(m, i){ if(m[0]===reg.cap) capi = i; }); if(capi>0){ cities = [cities[capi]].concat(cities.slice(0, capi), cities.slice(capi+1)); } }
    city = field('city', pgCityLabel(cc), '<select id="'+id+'-city" data-pgloc="city" autocomplete="address-level2"'+(reg?'':' disabled')+'>'+
      (reg ? pgOpt("", cities.length+" municipios: elige el tuyo", !loc.cityCode)+cities.map(function(m){ return pgOpt(m[1], m[0], m[1]===loc.cityCode); }).join('') : '<option>'+(loading ? 'Cargando…' : 'Primero elige tu '+pgRegionLabel(cc).toLowerCase())+'</option>')+'</select>');
    var c = cc==="ES" && loc.cityCode ? pgCity("ES", loc.rc, loc.cityCode) : null, list = c && c[2] ? c[2] : [];
    if(list.length>1) cityHint = list.length+' códigos postales en '+esc(c[0])+'.';
    cp = field('cp', 'Código postal <i>Opcional</i>',
      (list.length>1 ? '<select id="'+id+'-cp" data-pgloc="cp" autocomplete="postal-code">'+pgOpt("", "Elige tu código postal", !loc.cp)+list.map(function(x){ return pgOpt(x, x, x===loc.cp); }).join('')+'</select>' :
        '<input id="'+id+'-cp" type="text" inputmode="numeric" data-pgloc="cp" autocomplete="postal-code" maxlength="'+(cc==="CO"?6:5)+'" placeholder="'+(cc==="CO"?'110111':'29630')+'" value="'+esc(loc.cp||'')+'">'),
      cityHint || (cc==="ES" ? 'Si lo escribes, elegimos la provincia y la ciudad por ti.' : ''));
  } else {
    region = field('rc', pgRegionLabel(cc), '<input id="'+id+'-rc" type="text" data-pgloc="region" autocomplete="address-level1" maxlength="80" value="'+esc(loc.region||'')+'">');
    city = field('city', pgCityLabel(cc), '<input id="'+id+'-city" type="text" data-pgloc="cityText" autocomplete="address-level2" maxlength="80" value="'+esc(loc.city||'')+'">');
    cp = field('cp', 'Código postal <i>Opcional</i>', '<input id="'+id+'-cp" type="text" data-pgloc="cp" autocomplete="postal-code" maxlength="10" value="'+esc(loc.cp||'')+'">');
  }
  var note = !cc ? '' : (pgGeoHas(cc) ? (err ? '<p class="pg-loc-note is-warn">'+iconSVG('alert',14)+'<span>No pudimos cargar la lista. Revisa tu conexión y vuelve a intentarlo.</span><button type="button" class="pg-linkbtn" data-pgloc-retry>Reintentar</button></p>' : '') :
    '<p class="pg-loc-note">'+iconSVG('info',14)+'<span>Te mostramos los alimentos de '+esc(pgCountryName(pgFoodCountry(cc)))+', los más parecidos a los de tu país.</span></p>');
  return '<div class="pg-loc-grid">'+country+region+city+cp+'</div>'+note;
}
/* Pinta y conecta el formulario. onChange(loc, k) se llama con cada cambio. */
function pgLocMount(root, loc, id, onChange){
  if(!root) return;
  function paint(focusK){
    root.innerHTML = pgLocHTML(loc, id);
    wire();
    if(focusK){ var f = root.querySelector('[data-pgloc="'+focusK+'"]'); if(f && !f.disabled) try{ f.focus({preventScroll:true}); }catch(e){} }
  }
  function load(){
    if(!pgGeoHas(loc.cc) || pgGeo(loc.cc)) return;
    pgGeoLoad(loc.cc, function(){ if(!document.body.contains(root)) return; var ch = pgLocResolve(loc); paint(); if(ch) onChange(loc, "resolve"); });
  }
  function wire(){
    $all('[data-pgloc]', root).forEach(function(el){
      var k = el.getAttribute('data-pgloc'), isSel = el.tagName==="SELECT";
      el.addEventListener(isSel ? 'change' : 'input', function(){
        var v = el.value, next = null;
        if(k==="cc"){ loc.cc = v; loc.region = ""; loc.rc = ""; loc.city = ""; loc.cityCode = ""; loc.cp = ""; next = pgGeoHas(v) ? "rc" : "region"; }
        else if(k==="rc"){ var r = pgRegion(loc.cc, v); loc.rc = v; loc.region = r ? r.n : ""; loc.city = ""; loc.cityCode = ""; if(loc.cp && loc.cp.slice(0,2)!==v) loc.cp = ""; next = "city"; }
        else if(k==="city"){ var c = pgCity(loc.cc, loc.rc, v); loc.cityCode = v; loc.city = c ? c[0] : ""; loc.cp = ""; if(c && loc.cc==="ES" && c[2] && c[2].length===1) loc.cp = c[2][0]; next = "cp"; }
        else if(k==="region"){ loc.region = v; loc.rc = ""; }
        else if(k==="cityText"){ loc.city = v; loc.cityCode = ""; }
        else if(k==="cp"){
          loc.cp = v.replace(/\s+/g, "");
          if(!isSel && pgLocFromCp(loc)){ onChange(loc, k); paint("cp"); return; }
        }
        onChange(loc, k);
        if(isSel){ paint(next); if(k==="cc") load(); }
      });
    });
    var rt = root.querySelector('[data-pgloc-retry]');
    if(rt) rt.addEventListener('click', function(){ PG_GEO.st[String(loc.cc).toLowerCase()] = ""; paint(); load(); });
  }
  if(pgGeo(loc.cc) && pgLocResolve(loc)) onChange(loc, "resolve");
  paint(); load();
}
function pgLocSave(loc){
  var p = Object.assign({}, state.settings.profile, pgLocPatch(loc));
  saveSettingsSection("profile", p);
  if(loc.cc && typeof tvCountrySet==="function") tvCountrySet(pgFoodCountry(loc.cc));
  if(typeof p9SyncCommunity==="function") p9SyncCommunity();
}
/* La base de alimentos sigue el país (o el más parecido, si no es Colombia ni España). */
var _pgCountryExplicit = tvCountryExplicit;
tvCountryExplicit = function(){
  var p = (state.settings && state.settings.profile) || {};
  if(p.countryCode && !pgGeoHas(p.countryCode)) return pgFoodCountry(p.countryCode);
  return _pgCountryExplicit();
};
/* Calorías aunque elijas «Prefiero no decirlo»: término medio entre las dos fórmulas. */
var _pgTargets = tvNutriTargets;
tvNutriTargets = function(p){
  p = p || tvNutriProfile();
  if(p && p.sex!=="hombre" && p.sex!=="mujer"){
    var w = +p.weight, h = +p.height, a = +p.age;
    if(!(w>0 && h>0 && a>0)) return null;
    var r1 = _pgTargets(Object.assign({}, p, {sex:"mujer"})), r2 = _pgTargets(Object.assign({}, p, {sex:"hombre"}));
    if(!r1 || !r2) return null;
    var m = function(k){ return Math.round((r1[k]+r2[k])/2); };
    return {kcal:Math.round((r1.kcal+r2.kcal)/20)*10, p:m("p"), c:m("c"), f:m("f"), water:8, bmr:m("bmr"), tdee:m("tdee")};
  }
  return _pgTargets(p);
};

/* ---------------------------------------------------------------------------------------------
   2. Pasos del perfil y pantallas de la bienvenida
   --------------------------------------------------------------------------------------------- */
ONB_STEPS.length = 0;
[
  {id:"perfil", label:"Datos básicos", icon:"user", hint:"Quién eres y dónde vives", why:"Para dirigirnos a ti y mostrarte lo de tu país."},
  {id:"cuerpo", label:"Tu cuerpo", icon:"ruler", hint:"Altura y peso", why:"Con ellos calculamos tus calorías y lo que gastas al entrenar."},
  {id:"nutricion", label:"Nutrición", icon:"utensils", hint:"Tu objetivo y tu programa", why:"Tu plan de comidas y tus metas diarias."},
  {id:"actividad", label:"Actividad física", icon:"dumbbell", hint:"Cómo y cuánto entrenar", why:"Tus rutinas y tus retos de ejercicio."},
  {id:"descanso", label:"Descanso", icon:"moon", hint:"Cómo duermes", why:"Tu objetivo de sueño y tus hábitos de noche."},
  {id:"crecimiento", label:"Crecimiento personal", icon:"sparkles", hint:"Tu tiempo cada día", why:"Cuántas prácticas te proponemos cada día."},
  {id:"comunidad", label:"Comunidad", icon:"users", hint:"Personas que crecen contigo", why:"Conectar con miembros cerca de ti y con tus mismos objetivos."}
].forEach(function(s){ ONB_STEPS.push(s); });
ONB_SCREENS.length = 0;
[
  {id:"intro"},
  {id:"nombre", step:"perfil"},
  {id:"usuario", step:"perfil", skip:function(){ return tvAcct().mode==="none"; }},
  {id:"sobreti", step:"perfil"},
  {id:"ubicacion", step:"perfil"},
  {id:"nivel", step:"perfil"},
  {id:"listo", step:"perfil"},
  {id:"medidas", step:"cuerpo"},
  {id:"objetivo", step:"nutricion"},
  {id:"programa", step:"nutricion"},
  {id:"tipo", step:"actividad"},
  {id:"semana", step:"actividad"},
  {id:"frecuencia", step:"actividad"},
  {id:"horas", step:"descanso"},
  {id:"horario", step:"descanso"},
  {id:"calidad", step:"descanso"},
  {id:"minutos", step:"crecimiento"},
  {id:"compromiso", step:"crecimiento"},
  {id:"comunidad", step:"comunidad"},
  {id:"fin"}
].forEach(function(s){ ONB_SCREENS.push(s); });

var PG_DIAS = [1,2,3,4,5,6,7];
var PG_MINUTOS = [10,15,20,25,30,40,45,50,60,75,90,105,120,150,180];
function pgMinLabel(n){ return n<60 ? n+' minutos' : (n%60 ? Math.floor(n/60)+' h '+(n%60)+' min' : (n===60 ? '1 hora' : (n/60)+' horas')); }
var PG_COM_WANTS = [
  {id:"cerca", icon:"mapPin", l:"Conocer personas cerca de mí", d:"Que compartan tus intereses y tus valores."},
  {id:"retos", icon:"flag", l:"Hacer actividades y retos con otros", d:"Retos en grupo y actividades de la comunidad."},
  {id:"objetivos", icon:"target", l:"Conectar con quien tiene mis objetivos", d:"Personas que trabajan en metas parecidas a las tuyas."}
];

/* ¿Está hecho cada paso? Cuenta lo que respondiste aquí y lo que ya tenías en la app. */
function pgStepDone(id){
  var a = onbAns(), p = (state.settings && state.settings.profile) || {}, n = state.nutriProfile || {}, r = state.retoPersonal || {};
  switch(id){
    case "perfil": return tvBasicMissing().length===0;
    case "cuerpo": return !!(+n.height && +n.weight);
    case "nutricion": return !!((a.goal || (onbDone() && n.goal)) && (a.programa || onbDone()));
    case "actividad": return !!((+a.dias && +a.minutos && a.frecuencia && (a.tipos||[]).length) || (onbDone() && r.ejercicio));
    case "descanso": return !!((+a.horas && a.acostarse && +a.calidad) || (onbDone() && r.sueno && r.sueno.activo));
    case "crecimiento": return !!((+a.crecimiento || (onbDone() && r.crecimiento)) && (a.compromiso || state.retoCompromiso));
    case "comunidad": return p.communityJoin==="si" || p.communityJoin==="no" || a.comunidad==="si" || a.comunidad==="no";
  }
  return false;
}
function pgSteps(){ return ONB_STEPS.map(function(s){ return Object.assign({}, s, {done:pgStepDone(s.id)}); }); }
function pgPct(){ var s = pgSteps(); return Math.round(s.filter(function(x){ return x.done; }).length/s.length*100); }
function pgMissing(){ return pgSteps().filter(function(s){ return !s.done; }); }
/* Dónde seguir: la primera pantalla del primer paso que falta. */
function pgNextAt(){
  if(tvBasicMissing().length) return tvBasicMissing()[0];
  var m = pgMissing()[0]; return m ? onbFirstOf(m.id) : "fin";
}
function pgOpenProfile(at){ onbOpen(at || pgNextAt()); }

/* Lo obligatorio para entrar: nombre, usuario, fecha de nacimiento, sexo, ubicación y programa. */
tvBasicMissing = function(){
  var p = (state.settings && state.settings.profile) || {}, a = tvAcct(), ans = onbAns(), sex = ans.sex || (state.nutriProfile && state.nutriProfile.sex) || "", m = [];
  if(!p9Trim(p.firstName) || !p9Trim(p.lastName)) m.push("nombre");
  if(!tvUnameNorm(a.username) && onbIdx("usuario")>=0) m.push("usuario");
  if(!p.birthDate || !sex) m.push("sobreti");
  if(!p9Trim(p.city) || !(p.countryCode || pgCountryFromName(p.country))) m.push("ubicacion");
  if(!tvNivel()) m.push("nivel");
  return m;
};
var _pgPrefill = onbPrefill;
onbPrefill = function(){
  _pgPrefill();
  var a = onbAns(), p = (state.settings && state.settings.profile) || {};
  if(!a.loc || !a.loc.cc){ a.loc = pgLocFromProfile(p); if(!a.loc.cc) a.loc.cc = tvCountry(); }
  if(!a.comunidad && (p.communityJoin==="si" || p.communityJoin==="no")) a.comunidad = p.communityJoin;
  if(!a.comWants && Array.isArray(p.communityWants)) a.comWants = p.communityWants.slice();
  if(a.comShowLevel===undefined && p.communityShowLevel!==undefined) a.comShowLevel = !!p.communityShowLevel;
};

/* ---- Textos y pantallas ---- */
ONB_DEF.intro = {
  title: function(){ var n = onbName(); return n ? 'Hola, '+n+'. Creemos tu perfil' : 'Te damos la bienvenida a The Value'; },
  sub: function(){ return 'Primero, lo básico para entrar: quién eres, dónde vives y tu programa. Es un minuto. Después, con calma, completas el resto de tu perfil.'; },
  body: function(){
    return '<ol class="pg-intro-path">'+
        '<li class="is-now"><span class="pg-ip-n">1</span><span><b>Tu registro</b><small>Nombre, usuario, edad, ubicación y programa. Ahora, un minuto.</small></span></li>'+
        '<li><span class="pg-ip-n">2</span><span><b>Completa tu perfil</b><small>Tu cuerpo, nutrición, actividad, descanso, crecimiento y comunidad. Cuando quieras.</small></span></li>'+
        '<li><span class="pg-ip-n">3</span><span><b>Tu Ruta de la Maestría</b><small>Ganas EXP con cada actividad y subes de nivel hasta el 31.</small></span></li>'+
      '</ol>'+
      '<ul class="onb-meta"><li>'+iconSVG('clock',15)+'<span>Un minuto</span></li><li>'+iconSVG('layers',15)+'<span>Una pregunta cada vez</span></li><li>'+iconSVG('check',15)+'<span>Se guarda solo</span></li></ul>';
  },
  next: "Empezar"
};
ONB_DEF.nombre.sub = function(){ return '¿Cómo te llamas? Así te saludamos y así te verá la comunidad.'; };
ONB_DEF.sobreti = {
  title: function(){ return 'Cuéntanos un poco sobre ti'; },
  sub: function(){ return 'Tu edad y tu sexo nos sirven para calcular la energía que necesitas cada día. Nadie más los ve.'; },
  body: function(a){
    return onbField('Fecha de nacimiento', '<input type="date" data-onb-k="birthDate" max="'+todayISO()+'" min="1910-01-01" value="'+esc(a.birthDate||'')+'">')+
      '<fieldset class="onb-set"><legend>Sexo</legend><div class="onb-chips">'+
        onbChip('onb-sex', 'mujer', a.sex==="mujer", 'Mujer', ' data-onb-k="sex"')+
        onbChip('onb-sex', 'hombre', a.sex==="hombre", 'Hombre', ' data-onb-k="sex"')+
        onbChip('onb-sex', 'nd', a.sex==="nd", 'Prefiero no decirlo', ' data-onb-k="sex"')+
      '</div></fieldset>';
  },
  validate: function(a){
    var age = onbAge(a.birthDate);
    if(!a.birthDate) return {msg:"Escribe tu fecha de nacimiento.", k:"birthDate"};
    if(age==null || age<0 || age>110 || a.birthDate>todayISO()) return {msg:"Revisa la fecha de nacimiento.", k:"birthDate"};
    if(!a.sex) return {msg:"Elige una opción en «Sexo».", k:"sex"};
    return null;
  },
  apply: function(a){ onbApplyProfile(a); onbApplyNutri(a); }
};
ONB_DEF.ubicacion = {
  title: function(){ return '¿Dónde vives?'; },
  sub: function(){ return 'Así te mostramos los alimentos y productos de tu país, y los miembros de la comunidad que tienes cerca.'; },
  body: function(){ return '<div class="pg-loc" id="pg-onb-loc"></div>'; },
  validate: function(a){ var m = pgLocMissing(a.loc); if(!m) return null; var el = document.getElementById('pg-onb-loc-'+m.k); if(el) setTimeout(function(){ try{ el.focus(); }catch(e){} }, 30); return {msg:m.msg}; },
  apply: function(a){ pgLocSave(a.loc); }
};
ONB_DEF.listo = {
  title: function(){ var n = onbName(); return n ? n+', tu registro está listo' : 'Tu registro está listo'; },
  sub: function(){ return 'Ya puedes entrar a The Value. Tu siguiente paso es completar tu perfil: así adaptamos tu programa a ti.'; },
  body: function(a){
    var p = state.settings.profile, n = tvNivelInfo(a.nivel || p.trainingLevel), loc = a.loc || pgLocFromProfile(p);
    var place = [loc.city, loc.region, loc.cc ? pgCountryName(loc.cc) : ''].filter(Boolean).join(', ');
    return '<dl class="onb-pf-list p9-listo">'+
        '<div><dt>Nombre</dt><dd>'+esc(p9Trim((a.firstName||p.firstName||'')+' '+(a.lastName||p.lastName||'')))+'</dd></div>'+
        '<div><dt>Vives en</dt><dd>'+esc(place || '—')+'</dd></div>'+
        '<div><dt>Programa</dt><dd>'+esc(n ? n.l : '—')+'</dd></div></dl>'+
      pgMeterHTML('is-onb');
  },
  next: "Completar mi perfil"
};
ONB_DEF.medidas = {
  title: function(){ return 'Tu altura y tu peso'; },
  sub: function(){ return 'Con ellos calculamos tus calorías, tus macros y lo que gastas al entrenar. Solo los ves tú.'; },
  body: function(a){
    return '<div class="onb-grid2">'+
        onbField('Altura', '<span class="onb-unit"><input type="text" inputmode="numeric" data-onb-k="height" maxlength="3" placeholder="170" value="'+esc(a.height||'')+'"><span>cm</span></span>')+
        onbField('Peso', '<span class="onb-unit"><input type="text" inputmode="decimal" data-onb-k="weight" maxlength="5" placeholder="68" value="'+esc(a.weight||'')+'"><span>kg</span></span>')+
      '</div>'+
      '<p class="onb-note" id="pg-kcal">'+iconSVG('flame',14)+'<span>'+pgKcalLine(a)+'</span></p>';
  },
  validate: function(a){
    var h = onbNum(a.height), w = onbNum(a.weight);
    if(!String(a.height||"").trim()) return {msg:"Escribe tu altura.", k:"height"};
    if(!(h>=120 && h<=230)) return {msg:"La altura va en centímetros, entre 120 y 230.", k:"height"};
    if(!String(a.weight||"").trim()) return {msg:"Escribe tu peso.", k:"weight"};
    if(!(w>=35 && w<=250)) return {msg:"El peso va en kilos, entre 35 y 250.", k:"weight"};
    return null;
  },
  apply: function(a){ onbApplyNutri(a); }
};
function pgKcalFor(a){
  var age = onbAge(a.birthDate || (state.settings.profile||{}).birthDate), n = state.nutriProfile || {};
  var p = {sex: a.sex || n.sex || "", age: age!=null ? age : n.age, height: onbNum(a.height) || n.height, weight: onbNum(a.weight) || n.weight,
    activity: TV_ACTIVITY[a.frecuencia] ? a.frecuencia : (n.activity || "moderado"), goal: TV_NGOALS[a.goal] ? a.goal : (n.goal || "mantener")};
  return tvNutriTargets(p);
}
function pgKcalLine(a){
  var t = pgKcalFor(a);
  return t ? 'Tus calorías para empezar: <b>'+t.kcal+' kcal al día</b>, con '+t.p+' g de proteína. Las ajustamos con tu objetivo.' : 'Escribe tu altura y tu peso y te mostramos tus calorías al momento.';
}
(function(){
  var O = ONB_DEF.objetivo, body0 = O.body;
  O.sub = function(){ return 'Elige qué quieres conseguir. Con tus medidas calculamos tus calorías.'; };
  O.body = function(a){ return body0(a)+'<p class="onb-note" id="pg-kcal">'+iconSVG('flame',14)+'<span>'+pgKcalLine(a)+'</span></p>'; };
})();
ONB_DEF.semana = {
  title: function(){ return '¿Cuánto quieres entrenar?'; },
  sub: function(){ return 'Elige algo que puedas cumplir. Es mejor empezar con poco y sostenerlo; lo cambias cuando quieras.'; },
  body: function(a){
    if(!a.dias) a.dias = 3;
    if(!a.minutos) a.minutos = 30;
    return '<div class="onb-grid2">'+
        onbField('Días por semana', '<select data-pg-sel="dias">'+PG_DIAS.map(function(n){ return pgOpt(n, n+(n===1?' día':' días')+(n===3?' (recomendado)':''), +a.dias===n); }).join('')+'</select>', 'Para empezar te recomendamos 3.')+
        onbField('Tiempo por sesión', '<select data-pg-sel="minutos">'+PG_MINUTOS.concat(PG_MINUTOS.indexOf(+a.minutos)<0 ? [+a.minutos] : []).sort(function(x, y){ return x-y; }).map(function(n){ return pgOpt(n, pgMinLabel(n), +a.minutos===n); }).join('')+'</select>', 'Desde 10 minutos hasta 3 horas.')+
      '</div>'+
      '<p class="onb-note" id="pg-week">'+iconSVG('timer',14)+'<span>'+pgWeekLine(a)+'</span></p>';
  },
  validate: function(a){
    if(!(+a.dias>=1 && +a.dias<=7)) return {msg:"Elige cuántos días a la semana.", k:"dias"};
    if(!(+a.minutos>0)) return {msg:"Elige cuánto tiempo por sesión.", k:"minutos"};
    return null;
  }
};
function pgWeekLine(a){ var t = (+a.dias||3)*(+a.minutos||30); return 'En total, <b>'+pgMinLabel(t)+' a la semana</b>.'; }
/* Crecimiento: minutos y días a la semana, y tu compromiso con los 300 días (antes se preguntaban
   otra vez en Retos). */
var PG_COMPROMISO = [
  {v:"total", icon:"flame", l:"Sí, estoy completamente comprometido", d:"Quiero sacarle todo el partido a los 300 días."},
  {v:"ritmo", icon:"activity", l:"Sí, a mi ritmo", d:"Quiero intentarlo y avanzar poco a poco."},
  {v:"empezar", icon:"leaf", l:"Quiero empezar y ver", d:"Todavía no sé cuánto podré comprometerme."}
];
(function(){
  var M = ONB_DEF.minutos, body0 = M.body;
  M.body = function(a){
    if(!a.diasCrec) a.diasCrec = 5;
    return body0(a)+'<div class="onb-grid2 pg-mt">'+onbField('Días a la semana', '<select data-pg-sel="diasCrec">'+[2,3,4,5,6,7].map(function(n){ return pgOpt(n, n+' días'+(n===5?' (recomendado)':''), +a.diasCrec===n); }).join('')+'</select>', 'Los demás días descansas o repasas.')+'</div>';
  };
  M.next = "Continuar";
})();
ONB_DEF.compromiso = {
  title: function(){ return '¿Te comprometes con tus 300 días?'; },
  sub: function(){ return 'No hay respuesta mala. Con ella ajustamos cuántos retos te proponemos y cómo de exigentes son.'; },
  body: function(a){
    return '<div class="onb-opts" role="radiogroup" aria-label="Tu compromiso">'+PG_COMPROMISO.map(function(o){
      return onbOpt('radio', 'pg-comp', o.v, a.compromiso===o.v, o.l, {icon:o.icon, desc:o.d, attr:' data-onb-k="compromiso"'});
    }).join('')+'</div>';
  },
  validate: function(a){ return a.compromiso ? null : {msg:"Elige una opción.", k:"compromiso"}; }
};
ONB_DEF.comunidad = {
  title: function(){ return '¿Quieres formar parte de la comunidad?'; },
  sub: function(){ return 'La comunidad es uno de los pilares de The Value: personas comprometidas con su crecimiento, como tú.'; },
  body: function(a){
    var yes = a.comunidad==="si", w = a.comWants || [];
    return '<div class="onb-opts is-2col" role="radiogroup" aria-label="Formar parte de la comunidad">'+
        onbOpt('radio', 'pg-com', 'si', yes, 'Sí, quiero formar parte', {icon:"users", desc:'Tu perfil y tu nivel se ven en la comunidad.', attr:' data-onb-k="comunidad"'})+
        onbOpt('radio', 'pg-com', 'no', a.comunidad==="no", 'Por ahora no', {icon:"lock", desc:'Tu proceso queda solo para ti. Puedes unirte después.', attr:' data-onb-k="comunidad"'})+
      '</div>'+
      '<div class="pg-com-more"'+(yes?'':' hidden')+' id="pg-com-more">'+
        '<fieldset class="onb-set"><legend>¿Qué te gustaría? <i>Elige las que quieras</i></legend><div class="onb-checks">'+
          PG_COM_WANTS.map(function(o){ return onbOpt('checkbox', 'pg-cw', o.id, w.indexOf(o.id)>=0, o.l, {icon:o.icon, desc:o.d, cls:'is-compact', attr:' data-onb-multi="comWants"'}); }).join('')+
        '</div></fieldset>'+
        '<label class="pg-switch-row"><span><b>Mostrar mi nivel</b><small>Tu nivel aparece junto a tu nombre y en la clasificación. A muchas personas les motiva.</small></span>'+
          '<span class="switch"><input type="checkbox" data-pg-showlevel'+(a.comShowLevel!==false?' checked':'')+' aria-label="Mostrar mi nivel"><span class="switch-track"></span></span></label>'+
      '</div>';
  },
  validate: function(a){ return a.comunidad==="si" || a.comunidad==="no" ? null : {msg:"Elige una opción.", k:"comunidad"}; },
  apply: function(a){ pgApplyCommunity(a); }
};
function pgApplyCommunity(a){
  var yes = a.comunidad==="si", wants = yes ? (a.comWants||[]).slice() : [], show = yes && a.comShowLevel!==false;
  var p = Object.assign({}, state.settings.profile, {communityJoin:a.comunidad, communityWants:wants, communityShowLevel:show});
  saveSettingsSection("profile", p);
  if(state.settings.prefs && !!state.settings.prefs.gamLeaderboardOptIn!==show){
    saveSettingsSection("prefs", Object.assign({}, state.settings.prefs, {gamLeaderboardOptIn:show}));
    if(typeof gamSyncPublicProfile==="function") gamSyncPublicProfile();
  }
  if(typeof p9SyncCommunity==="function") p9SyncCommunity();
}
ONB_DEF.fin = {
  title: function(){ var n = onbName(); return pgPct()>=100 ? (n ? n+', tu perfil está completo' : 'Tu perfil está completo') : 'Ya casi: te falta poco'; },
  sub: function(){ return pgPct()>=100 ? 'Con tus respuestas armamos tu programa. Tu siguiente paso: conocer tu Ruta de la Maestría.' : 'Revisa los pasos que te faltan en la columna de la izquierda.'; },
  body: function(a){
    var g = onbGrowth(a.crecimiento), t = tvNutriTargets(), rt = onbRoutinePick(a), canRt = rt && tvPlanKeyAllowed("cuerpo/ejercicios");
    var target = onbSleepTarget(a);
    function tile(step, icon, label, big, detail){
      return '<div class="onb-fin-tile"><div class="onb-fin-top"><span class="onb-fin-ic" aria-hidden="true">'+iconSVG(icon,17)+'</span><span class="onb-fin-l">'+esc(label)+'</span>'+
        '<button type="button" class="onb-fin-edit" data-onb-goto="'+onbFirstOf(step)+'">Cambiar<span class="tv-sr"> '+esc(label.toLowerCase())+'</span></button></div>'+
        '<b class="onb-fin-big">'+big+'</b><p>'+detail+'</p></div>';
    }
    return '<div class="onb-fin">'+
        tile("crecimiento", "sparkles", "Crecimiento personal", g.v+' min al día', esc(g.full))+
        tile("actividad", "dumbbell", "Actividad física", (+a.dias||3)+' '+((+a.dias||3)===1?'día':'días')+' por semana', esc(pgMinLabel(+a.minutos||30)+' cada vez.')+(canRt ? ' Para empezar: «'+esc(rt.name)+'».' : ''))+
        tile("nutricion", "utensils", "Nutrición", t ? t.kcal+' kcal al día' : esc(TV_NGOALS[a.goal] ? TV_NGOALS[a.goal].l : 'Tu programa'), (t ? esc(t.p+' g de proteína. ') : '')+'Programa: '+esc(onbProgramLabel(a.programa)||'—')+'.')+
        tile("descanso", "moon", "Descanso", 'Dormir '+onbHoursLabel(target), esc('De '+(a.acostarse||'23:00')+' a '+(a.despertar||'07:00')+'.'))+
      '</div>'+
      '<div class="pg-next-card"><span class="pg-next-ic" aria-hidden="true">'+iconSVG('route',20)+'</span>'+
        '<div><b>Tu siguiente paso: la Ruta de la Maestría</b><small>Tu gran objetivo es llegar al nivel 31. Cada actividad que haces en The Value te da EXP y te acerca al siguiente nivel.</small></div></div>';
  },
  next: "Ver mi Ruta de la Maestría"
};

/* ---- Rail, barras y kicker con los 7 pasos ---- */
onbRailHTML = function(cur){
  var scr = ONB_SCREENS.filter(function(s){ return s.id===cur; })[0] || {}, basic = tvBasicMissing().length===0, pct = pgPct();
  return '<aside class="onb-rail pg-rail" aria-label="Pasos de tu perfil">'+
    '<div class="pg-rail-head"><span class="pg-ring sm" style="--p:'+pct+'" aria-hidden="true"><b>'+pct+'%</b></span><div><p class="onb-rail-t">Tu perfil</p><small>'+(pct>=100 ? 'Completo' : pgMissing().length+' pasos por hacer')+'</small></div></div>'+
    '<ol class="onb-rail-steps">'+ONB_STEPS.map(function(s, i){
      var now = s.id===scr.step, done = pgStepDone(s.id), can = !now && (basic || s.id==="perfil");
      return '<li class="'+(done?'is-done':'')+(now?' is-now':'')+'"'+(now?' aria-current="step"':'')+'>'+
        '<button type="button" data-onb-goto="'+onbFirstOf(s.id)+'"'+(can?'':' disabled')+'>'+
          '<span class="onb-rail-ic" aria-hidden="true">'+(done && !now ? iconSVG('check',15) : iconSVG(s.icon,15))+'</span>'+
          '<span class="onb-rail-tx"><b>'+esc(s.label)+'</b><small>'+(now ? 'Ahora' : (done ? 'Listo' : 'Paso '+(i+1)))+'</small></span>'+
        '</button></li>';
    }).join('')+'</ol>'+
    '<p class="onb-rail-q">'+esc((onbStep(scr.step)||ONB_STEPS[0]).why)+'</p>'+
  '</aside>';
};
onbSegsHTML = function(cur){
  var scr = ONB_SCREENS.filter(function(s){ return s.id===cur; })[0] || {};
  return '<div class="onb-segs" aria-hidden="true">'+ONB_STEPS.map(function(s){
    var fill = pgStepDone(s.id) ? 100 : 0;
    if(s.id===scr.step && fill<100){ var l = onbScreens().filter(function(x){ return x.step===s.id; }).map(function(x){ return x.id; }); fill = Math.round((l.indexOf(cur)+0.5)/l.length*100); }
    return '<span class="onb-seg"><i style="width:'+fill+'%"></i></span>';
  }).join('')+'</div>';
};
onbPct = function(id){ return id==="fin" ? 100 : pgPct(); };

var _pgRender = onbRender;
onbRender = function(){
  _pgRender();
  var root = document.getElementById('onb'); if(!root) return;
  var id = state.onbAt, a = onbAns(), scr = ONB_SCREENS.filter(function(s){ return s.id===id; })[0] || {}, st = onbStep(scr.step);
  var kick = root.querySelector('.onb-kicker span');
  if(kick && st) kick.textContent = 'Paso '+onbStepNum(scr.step)+' de '+ONB_STEPS.length+' · '+st.label;
  else if(kick && id==="fin") kick.textContent = pgPct()>=100 ? 'Perfil completo' : 'Casi listo';
  var bar = root.querySelector('.onb-bar'); if(bar) bar.setAttribute('aria-label', 'Tu perfil está al '+pgPct()+' %');
  if(id==="ubicacion"){
    if(!a.loc) a.loc = pgLocFromProfile();
    pgLocMount(document.getElementById('pg-onb-loc'), a.loc, 'pg-onb-loc', function(){ onbErr(''); onbPersistSoon(); });
  }
  if(!root._pgKcal){ root._pgKcal = true; root.addEventListener('input', pgKcalRefresh); root.addEventListener('change', pgKcalRefresh); }
  if(id==="semana" || id==="minutos"){
    $all('[data-pg-sel]', root).forEach(function(sel){ sel.addEventListener('change', function(){
      onbSet(sel.getAttribute('data-pg-sel'), parseInt(sel.value, 10));
      var w = document.querySelector('#pg-week span'); if(w && id==="semana") w.innerHTML = pgWeekLine(onbAns());
    }); });
  }
  if(id==="comunidad"){
    $all('input[name="pg-com"]', root).forEach(function(r){ r.addEventListener('change', function(){ var m = document.getElementById('pg-com-more'); if(m) m.hidden = onbAns().comunidad!=="si"; }); });
    var sl = root.querySelector('[data-pg-showlevel]'); if(sl) sl.addEventListener('change', function(){ onbSet("comShowLevel", sl.checked); });
  }
  if(id==="listo"){
    var enter = root.querySelector('[data-p9-enter]');
    if(enter){
      var b = enter.cloneNode(true); enter.parentNode.replaceChild(b, enter);
      b.addEventListener('click', function(){ onbPersist(); state.onbFinishing = true; tvModalClose(true); tvGo("home"); window.scrollTo(0, 0); setTimeout(function(){ pgWelcomeOpen("first"); }, 260); });
    }
  }
  var mt = root.querySelector('[data-pg-open-tour]'); if(mt) mt.addEventListener('click', function(){ tvModalClose(); setTimeout(pgTourStart, 200); });
};
function pgKcalRefresh(){ var el = document.querySelector('#pg-kcal span'); if(el) el.innerHTML = pgKcalLine(onbAns()); }

/* Al terminar: si el perfil está completo, a la Ruta de la Maestría. */
var _pgFinish = onbFinish;
onbFinish = function(){
  var full = pgPct()>=100, toast = tvToast;
  if(full) tvToast = function(){};   /* un solo aviso: el de la Ruta */
  try{ _pgFinish(); } finally { tvToast = toast; }
  var d = state.onboarding; if(d && !d.welcomedAt){ d.welcomedAt = nowISO(); onbPersist(); }
  if(full){
    setTimeout(function(){
      tvGo("evolucion", {gamSubtab:"camino"}); window.scrollTo(0, 0);
      tvToast('Tu perfil está completo. Esta es tu Ruta de la Maestría.', 'ok');
    }, 120);
  }
};

/* ---- El medidor del perfil (bienvenida, Inicio y Mi perfil) ---- */
function pgMeterHTML(cls){
  var pct = pgPct(), miss = pgMissing();
  return '<div class="pg-meter '+(cls||'')+'">'+
    '<span class="pg-ring" style="--p:'+pct+'" aria-hidden="true"><b>'+pct+'%</b></span>'+
    '<div class="pg-meter-tx"><b>'+(pct>=100 ? 'Tu perfil está completo' : 'Tu perfil está al '+pct+' %')+'</b>'+
      '<span class="pg-bar" role="progressbar" aria-label="Perfil completado" aria-valuemin="0" aria-valuemax="100" aria-valuenow="'+pct+'"><i style="width:'+pct+'%"></i></span>'+
      '<small>'+(miss.length ? 'Te falta: '+esc(miss.map(function(s){ return s.label.toLowerCase(); }).join(', '))+'.' : 'Ya puedes sacarle todo el partido a The Value.')+'</small></div></div>';
}

/* ---------------------------------------------------------------------------------------------
   3. Bienvenida al entrar y recordatorio del perfil
   --------------------------------------------------------------------------------------------- */
function pgRemindKey(){ return "thevalue_pg_remind_"+(myUid()||""); }
function pgRemindSnoozed(){ var t = +(tvLSGet(pgRemindKey())||0); return !!t && Date.now()-t < 20*3600*1000; }
function pgWelcomeOpen(mode){
  if(!myUid() || !state.settings) return;
  var first = mode==="first", n = onbName(), pct = pgPct(), miss = pgMissing(), d = state.onboarding = state.onboarding || {};
  if(first && !d.welcomedAt){ d.welcomedAt = nowISO(); onbPersist(); }
  var card = tvModalOpen(
    '<div class="pg-wel'+(first?' is-first':'')+'">'+
      '<div class="pg-wel-top"><span class="pg-wel-mark" aria-hidden="true">'+iconSVG('sparkles',22)+'</span>'+
        '<p class="pg-wel-k">'+(first ? 'Día 1 de tu transformación' : 'Tu siguiente paso')+'</p>'+
        '<h2 id="tv-modal-title">'+(first ? (n ? esc(n)+', te damos la bienvenida a The Value' : 'Te damos la bienvenida a The Value') : (n ? esc(n)+', sigue con tu perfil' : 'Sigue con tu perfil'))+'</h2>'+
        '<p class="sub">'+(first ? 'Empiezas un proceso de 300 días. Cada paso tiene un propósito, y aquí siempre sabrás cuál es el siguiente.' : 'Cuanto más completo esté, más se adapta tu programa a ti.')+'</p></div>'+
      '<ol class="pg-wel-path">'+
        '<li class="is-now"><span class="pg-wp-n">1</span><div><b>Completa tu perfil</b>'+pgMeterHTML('is-wel')+'</div></li>'+
        '<li><span class="pg-wp-n">2</span><div><b>Conoce tu Ruta de la Maestría</b><small>Cómo ganas EXP y subes de nivel hasta el 31.</small></div></li>'+
        '<li><span class="pg-wp-n">3</span><div><b>Empieza tu programa de hoy</b><small>Tus prácticas, tu cuerpo y tu diario, cada día.</small></div></li>'+
      '</ol>'+
      '<div class="pg-wel-act">'+
        '<button type="button" class="btn primary" data-pg-wel="perfil">'+iconSVG('user',15)+'<span>'+(pct>0 && miss.length ? 'Seguir con mi perfil' : 'Completar mi perfil')+'</span></button>'+
        '<button type="button" class="btn" data-pg-wel="tour">'+iconSVG('compass',15)+'<span>Hacer el recorrido</span></button>'+
        '<button type="button" class="pg-linkbtn" data-pg-wel="later">'+(first ? 'Explorar por mi cuenta' : 'Más tarde')+'</button>'+
      '</div>'+
    '</div>', {onClose: function(){ if(!first) tvLSSet(pgRemindKey(), String(Date.now())); }});
  if(tvModalState.el) tvModalState.el.classList.add('pg-wel-modal');
  $all('[data-pg-wel]', card).forEach(function(b){ b.addEventListener('click', function(){
    var k = b.getAttribute('data-pg-wel');
    if(k==="later"){ tvLSSet(pgRemindKey(), String(Date.now())); tvModalClose(); return; }
    tvModalClose(true);
    if(k==="perfil") setTimeout(function(){ pgOpenProfile(); }, 60);
    else setTimeout(pgTourStart, 120);
  }); });
}
tvProfilePromptMaybe = function(){
  if(state.profilePromptChecked || !state.settingsLoaded || !myUid()) return;
  if(navigator.webdriver && !window.__tvProfilePromptE2E && !window.__tvOnboardingE2E){ state.profilePromptChecked = true; return; }
  var au = document.getElementById('tv-auth');
  if(au && !au.classList.contains('tv-auth-leave')){ setTimeout(tvProfilePromptMaybe, 1200); return; }
  if(tvModalState.el || (typeof tvCoach!=="undefined" && tvCoach.open) || pgTour.on){ setTimeout(tvProfilePromptMaybe, 2500); return; }
  if(!state.onboardingLoaded || !state.nutriProfileLoaded || !state.retoPersonalLoaded){ setTimeout(tvProfilePromptMaybe, 1200); return; }
  state.profilePromptChecked = true;
  if(tvAcct().mode==="none" || tvIsAdmin()) return;
  p9GeoAuto();
  if(!onbEligible()) return;
  var miss = tvBasicMissing(), d = onbDoc();
  if(miss.length){
    var order = ["nombre","usuario","sobreti","ubicacion","nivel"], at = miss.sort(function(x, y){ return order.indexOf(x)-order.indexOf(y); })[0];
    if(!d.at || d.at==="intro" || (onbIdx(d.at)>=0 && onbIdx(d.at)<onbIdx(at))) at = d.at && onbIdx(d.at)>=0 ? d.at : "intro";
    onbOpen(at); return;
  }
  /* Quien ya hizo la bienvenida antigua no ve el aviso de «primera vez». */
  if(!d.welcomedAt && d.completedAt){ d.welcomedAt = nowISO(); onbPersist(); }
  if(!d.welcomedAt){ pgWelcomeOpen("first"); return; }
  if(pgPct()<100 && !pgRemindSnoozed()) pgWelcomeOpen("reminder");
};

/* ---- Inicio: «Completa tu perfil» hasta llegar al 100 % ---- */
var _pgHome = tvOnbHomeHTML;
tvOnbHomeHTML = function(){
  if(!state.onboardingLoaded || !onbEligible() || state.selectedDate!==todayISO()) return '';
  if(pgPct()<100){
    var miss = pgMissing();
    return '<section class="card pg-home tv-home-block" aria-label="Completa tu perfil">'+
      '<div class="pg-home-main">'+pgMeterHTML('is-home')+
        '<div class="pg-home-chips">'+miss.slice(0, 4).map(function(s){ return '<button type="button" class="pg-chip" data-onb-open="'+onbFirstOf(s.id)+'">'+iconSVG(s.icon,13)+'<span>'+esc(s.label)+'</span></button>'; }).join('')+'</div></div>'+
      '<div class="pg-home-act"><button type="button" class="btn primary" data-onb-open="'+esc(pgNextAt())+'">'+iconSVG('user',15)+'<span>Completar mi perfil</span></button>'+
        '<button type="button" class="pg-linkbtn" data-pg-open-tour>'+iconSVG('compass',13)+'<span>Recorrido por The Value</span></button></div></section>';
  }
  return _pgHome();
};
/* «Cambiar mis respuestas» abre tu perfil por tu cuerpo, no por el nombre. */
var _pgPfCard = tvOnbProfileCardHTML;
tvOnbProfileCardHTML = function(){ return String(_pgPfCard()).replace(/data-onb-open="nombre"/g, 'data-onb-open="medidas"').replace(/data-onb-open>/g, 'data-onb-open="'+pgNextAt()+'">'); };
document.addEventListener('click', function(e){
  var b = e.target && e.target.closest ? e.target.closest('[data-pg-open-tour]') : null; if(!b) return;
  if(b.closest('#onb')) return;
  e.preventDefault(); if(tvModalState.el) tvModalClose(true); setTimeout(pgTourStart, 80);
});

/* ---------------------------------------------------------------------------------------------
   4. Mi perfil: nuevo diseño con el avance a la vista
   --------------------------------------------------------------------------------------------- */
tvProfileProgressHTML = function(){ return ''; };
p9Completeness = function(){ return {pct:pgPct(), left:pgMissing().map(function(s){ return s.label.toLowerCase(); })}; };
p9HeroMeterHTML = function(){ return pgMeterHTML('is-hero'); };
function pgStepSummary(id){
  var a = onbAns(), p = state.settings.profile, n = state.nutriProfile || {}, t = tvNutriTargets();
  switch(id){
    case "perfil": var loc = pgLocFromProfile(p); return [loc.city, loc.cc ? pgCountryName(loc.cc) : ""].filter(Boolean).join(', ') || "Nombre, edad, ubicación y programa";
    case "cuerpo": return +n.height && +n.weight ? n.height+' cm · '+tvNum(+n.weight, 1)+' kg' : "Altura y peso";
    case "nutricion": return t ? t.kcal+' kcal al día' : (TV_NGOALS[a.goal] ? TV_NGOALS[a.goal].l : "Tu objetivo y tu programa");
    case "actividad": return +a.dias ? a.dias+(+a.dias===1?' día':' días')+' · '+pgMinLabel(+a.minutos||30) : "Días y tiempo por sesión";
    case "descanso": return a.acostarse ? 'De '+a.acostarse+' a '+(a.despertar||'07:00') : "Tus horas de sueño";
    case "crecimiento": return +a.crecimiento ? a.crecimiento+' min al día' : "Tu tiempo cada día";
    case "comunidad": return p.communityJoin==="si" ? 'Formas parte' : (p.communityJoin==="no" ? 'Por ahora no' : "Conecta con otros miembros");
  }
  return "";
}
function pgStepsGridHTML(){
  return pgSteps().map(function(s, i){
    return '<button type="button" class="pg-step'+(s.done?' is-done':'')+'" data-onb-open="'+onbFirstOf(s.id)+'">'+
      '<span class="pg-step-ic" aria-hidden="true">'+iconSVG(s.done ? 'check' : s.icon,16)+'</span>'+
      '<span class="pg-step-n">Paso '+(i+1)+'</span><b>'+esc(s.label)+'</b><small>'+esc(pgStepSummary(s.id))+'</small>'+
      '<span class="pg-step-st">'+(s.done ? 'Listo · cambiar' : 'Completar')+iconSVG('chevronRight',13)+'</span></button>';
  }).join('');
}
var _pgHeroRefresh = p9HeroRefresh;
p9HeroRefresh = function(){
  _pgHeroRefresh();
  var g = document.getElementById('pg-steps-grid'); if(g) g.innerHTML = pgStepsGridHTML();
  var pct = pgPct(), r = document.querySelector('.pg-pf-ava'); if(r) r.style.setProperty('--p', pct);
  var c = document.getElementById('pg-pf-cta'); if(c) c.innerHTML = pgProfileCtaHTML();
};
function pgProfileCtaHTML(){
  var pct = pgPct();
  return pct>=100 ?
    '<button type="button" class="btn primary" data-tv-go="evolucion:camino">'+iconSVG('route',15)+'<span>Ver mi Ruta de la Maestría</span></button>' :
    '<button type="button" class="btn primary" data-onb-open="'+esc(pgNextAt())+'">'+iconSVG('user',15)+'<span>Completar mi perfil</span></button>';
}
/* Sexo en «Información personal» (ya no hay «Género»); ubicación con desplegables. */
var _pgPfText = tvPfText;
tvPfText = function(label, key, p, type, ph){
  if(key==="gender") return pgSexFieldHTML();
  if(key==="city") return '';
  return _pgPfText(label, key, p, type, ph);
};
function pgSexFieldHTML(){
  var s = (state.nutriProfile && state.nutriProfile.sex) || "";
  return configFieldHTML('Sexo', '<select data-p9-nutri="sex"><option value="">Prefiero no decirlo</option><option value="mujer"'+(s==="mujer"?' selected':'')+'>Mujer</option><option value="hombre"'+(s==="hombre"?' selected':'')+'>Hombre</option></select>');
}
tvCountrySelectHTML = function(){ return '<div class="pg-loc pg-loc-pf" id="pg-pf-loc"></div>'; };
var _pgCfgPerfil = configPerfilHTML;
configPerfilHTML = function(){
  var html = _pgCfgPerfil(), p = state.settings.profile, pct = pgPct();
  var nm = p9Trim(p.preferredName||p.firstName), photo = p.photoDataUrl ? '<img src="'+p.photoDataUrl+'" alt="Foto de perfil" class="tv-pf-photo">' : profileDefaultAvatarHTML(p);
  var niv = tvNivelInfo(), lvl = (typeof gamLevelInfo==="function" && state.gamProfile) ? gamLevelInfo(state.gamProfile.xp) : null;
  var hero = '<section class="card pg-pf-hero">'+
    '<div class="pg-pf-id">'+
      '<div class="pg-pf-ava" style="--p:'+pct+'"><div id="config-photo-preview">'+photo+'</div></div>'+
      '<div class="pg-pf-tx"><h2 class="tv-pf-name">'+(nm ? esc(nm)+(p.lastName?' '+esc(p.lastName):'') : 'Tu nombre')+'</h2>'+
        '<p class="pf2-hero-sub" id="p9-hero-sub">'+p9HeroSubHTML()+'</p>'+
        '<div class="pf2-chips">'+(niv ? '<span class="pf2-chip is-accent">'+iconSVG(niv.icon,13)+'<span>Programa '+esc(niv.l.toLowerCase())+'</span></span>' : '')+
          (lvl && lvl.level ? '<span class="pf2-chip">'+iconSVG('trophy',13)+'<span>Nivel '+esc(String(lvl.level))+(lvl.name ? ' · '+esc(lvl.name) : '')+'</span></span>' : '')+
          (p.communityJoin==="si" ? '<span class="pf2-chip">'+iconSVG('users',13)+'<span>En la comunidad</span></span>' : '')+'</div>'+
        '<div class="row wrap tv-pf-id-act">'+
          '<label class="btn ghost tv-pf-photo-btn">'+iconSVG('edit',13)+'<span>'+(p.photoDataUrl?'Cambiar foto':'Subir foto')+'</span><input type="file" accept="image/*" id="config-photo-input" hidden></label>'+
          (p.photoDataUrl ? '<button class="btn ghost danger" type="button" id="config-photo-remove">Quitar foto</button>' : '')+
          '<span class="tv-autosave" id="tv-photo-st" aria-live="polite"></span></div></div></div>'+
    '<div class="pg-pf-side"><div class="pf2-meter" id="p9-meter">'+p9HeroMeterHTML()+'</div>'+
      '<div class="pg-pf-cta" id="pg-pf-cta">'+pgProfileCtaHTML()+'</div>'+
      '<p class="tv-pf-note">'+iconSVG('check',13)+'<span>Se guarda solo, a medida que escribes.</span></p></div>'+
  '</section>'+
  '<section class="card pg-steps-card" aria-label="Tu perfil paso a paso"><div class="pg-steps-head"><div><h2>Tu perfil, paso a paso</h2><p class="sub">Toca un paso para completarlo o cambiarlo. Cada uno adapta una parte de tu programa.</p></div>'+
    '<button type="button" class="pg-linkbtn" data-pg-open-tour>'+iconSVG('compass',13)+'<span>Recorrido por The Value</span></button></div>'+
    '<div class="pg-steps" id="pg-steps-grid">'+pgStepsGridHTML()+'</div></section>';
  /* El encabezado antiguo se cambia por el nuevo; el resto de tarjetas se queda igual. */
  var i = html.indexOf('<section class="card pf2-hero">'), j = i>=0 ? html.indexOf('</section>', i) : -1;
  if(i>=0 && j>i) html = html.slice(0, i) + hero + html.slice(j+10);
  /* «Tu físico» ya no repite el sexo (está en Información personal). */
  var fis = html.indexOf('data-pf-card="fisico"');
  html = html.replace(/<label class="field"[^>]*>\s*Sexo\s*<select data-p9-nutri="sex">[\s\S]*?<\/select>\s*<\/label>/g, function(m, off){ return fis>=0 && off > fis ? '' : m; });
  return html;
};
var _pgWirePerfil = wireConfigPerfil;
wireConfigPerfil = function(){
  _pgWirePerfil();
  var host = document.getElementById('pg-pf-loc'); if(!host) return;
  var loc = pgLocFromProfile(), card = host.closest('.tv-pf-card'), cell = host.closest('.field') || host;
  if(cell!==host) cell.classList.add('pg-loc-cell');
  pgLocMount(host, loc, 'pg-pf-loc', function(l, k){
    if(k==="cityText" || k==="region" || (k==="cp" && pgCpError(l))){ clearTimeout(pgLocMount.t); pgLocMount.t = setTimeout(function(){ pgLocProfileSave(l, card); }, 700); return; }
    pgLocProfileSave(l, card);
  });
};
function pgLocProfileSave(l, card){
  var miss = pgLocMissing(l);
  if(miss && miss.k!=="cp" && miss.k!=="city"){ if(card) tvPfStatus(card, 'warn', miss.msg); return; }
  if(miss && miss.k==="cp"){ if(card) tvPfStatus(card, 'warn', miss.msg); return; }
  if(!String(l.city||"").trim()){ if(card) tvPfStatus(card, 'warn', 'Elige tu ciudad: es obligatoria.'); return; }
  pgLocSave(l); if(card) tvPfStatus(card, 'saved'); p9HeroRefresh();
}
/* La caja de configFieldHTML envuelve la ubicación: que ocupe toda la fila. */
var _pgField = configFieldHTML;
configFieldHTML = function(label, inputHTML, minWidth){
  if(String(inputHTML).indexOf('id="pg-pf-loc"')>=0) return '<div class="field pg-loc-cell"><span class="pg-loc-title">'+iconSVG('mapPin',14)+'<span>Dónde vives</span></span>'+inputHTML+'</div>';
  return _pgField(label, inputHTML, minWidth);
};
(function(){ var t = tvCountrySelectHTML; tvCountrySelectHTML = function(p){ return configFieldHTML('País', t(p)); }; })();

/* ---------------------------------------------------------------------------------------------
   5. Retos: tu reto personal sale de tu perfil (sin repetir preguntas)
   --------------------------------------------------------------------------------------------- */
retoWizardIntroHTML = function(){
  var ids = ["actividad","nutricion","descanso","crecimiento"], st = pgSteps().filter(function(s){ return ids.indexOf(s.id)>=0; }), left = st.filter(function(s){ return !s.done; });
  return '<div class="card pg-reto">'+
    '<span class="pg-next-ic" aria-hidden="true">'+iconSVG('flag',20)+'</span>'+
    '<div class="pg-reto-tx"><h2>Tu reto personal sale de tu perfil</h2>'+
      '<p class="sub">Con tus respuestas sobre actividad física, nutrición, descanso y crecimiento armamos tu compromiso y tus retos diarios. No te lo volvemos a preguntar aquí.</p>'+
      '<ul class="pg-reto-list">'+st.map(function(s){ return '<li class="'+(s.done?'is-done':'')+'">'+iconSVG(s.done?'check':s.icon,14)+'<span>'+esc(s.label)+'</span><small>'+(s.done?'Listo':'Pendiente')+'</small></li>'; }).join('')+'</ul>'+
      '<button type="button" class="btn primary" data-onb-open="'+(left.length ? onbFirstOf(left[0].id) : 'tipo')+'">'+iconSVG('user',14)+'<span>'+(left.length ? 'Completar esos pasos' : 'Revisar mis respuestas')+'</span></button></div></div>';
};
var _pgWireReto = wireRetoWizard;
wireRetoWizard = function(){
  _pgWireReto();
  var edit = document.querySelector('[data-reto-editar]');
  if(edit){ var b = edit.cloneNode(true); edit.parentNode.replaceChild(b, edit); b.addEventListener('click', function(){ onbOpen("tipo"); }); }
};
/* Plan de retos de 300 días: sus 7 preguntas ya están en tu perfil. */
var PG_RT_STEPS = ["actividad","nutricion","descanso","crecimiento","comunidad"];
function pgRtReady(){ return PG_RT_STEPS.every(pgStepDone); }
function pgNearest(v, list){ return list.reduce(function(best, x){ return Math.abs(x-v) < Math.abs(best-v) ? x : best; }, list[0]); }
function pgRtAnswers(){
  var a = onbAns(), p = state.settings.profile || {}, ex = (a.nutriExtras||[]).length, q = +a.calidad || 3, prev = (state.retoCompromiso && state.retoCompromiso.answers) || {};
  var com = p.communityJoin==="si" ? ((p.communityWants||[]).indexOf("retos")>=0 ? "activa" : "ocasional") : (p.communityJoin==="no" ? "individual" : "nose");
  return {
    minutos: +a.crecimiento>60 ? 90 : pgNearest(+a.crecimiento || 20, [10,20,30,45,60]),
    diasCrec: Math.max(2, Math.min(7, +a.diasCrec || prev.diasCrec || 5)),
    diasEjercicio: Math.max(1, Math.min(7, +a.dias || 3)),
    alimentacion: (a.goal==="perder" || a.goal==="ganar" || ex>=2) ? "mucho" : (ex===1 ? "poco" : "ya"),
    sueno: q<=2 ? "mucho" : (q===3 ? "horario" : "ya"),
    comunidad: com,
    compromiso: a.compromiso || prev.compromiso || "ritmo"
  };
}
function pgRtSame(x, y){ return !!x && !!y && Object.keys(x).every(function(k){ return String(x[k])===String(y[k]); }); }
function pgRtCardHTML(){
  var st = pgSteps().filter(function(s){ return PG_RT_STEPS.indexOf(s.id)>=0; }), left = st.filter(function(s){ return !s.done; });
  return '<section class="card pg-reto">'+
    '<span class="pg-next-ic" aria-hidden="true">'+iconSVG('flag',20)+'</span>'+
    '<div class="pg-reto-tx"><h2>Tu plan de retos sale de tu perfil</h2>'+
      '<p class="sub">Con lo que nos cuentas sobre tu actividad física, tu alimentación, tu descanso, tu crecimiento y la comunidad, The Value crea tus retos diarios, semanales y mensuales para los 300 días. No te volvemos a preguntar aquí.</p>'+
      '<ul class="pg-reto-list">'+st.map(function(s){ return '<li class="'+(s.done?'is-done':'')+'">'+iconSVG(s.done?'check':s.icon,14)+'<span>'+esc(s.label)+'</span><small>'+(s.done?'Listo':'Pendiente')+'</small></li>'; }).join('')+'</ul>'+
      '<button type="button" class="btn primary" data-onb-open="'+(left.length ? onbFirstOf(left[0].id) : 'minutos')+'">'+iconSVG('user',14)+'<span>Completar mi perfil · '+left.length+(left.length===1?' paso':' pasos')+'</span></button></div></section>';
}
var _pgRtForm = rtFormHTML;
rtFormHTML = function(){
  var f = state.rtForm;
  if(f && !f.edit && !state.retoCompromiso) return pgRtCardHTML();
  return _pgRtForm();
};
var pgRtBusy = false;
var _pgRetosTab = renderRetosTab;
renderRetosTab = function(){
  if(!pgRtBusy && gamLoaded() && state.retoCompromisoLoaded && state.retosPlanLoaded && !state.retoCompromiso && pgRtReady()){
    pgRtBusy = true; state.rtForm = null;
    try{ rtCreatePlan(pgRtAnswers()); } finally { pgRtBusy = false; }
    return;
  }
  _pgRetosTab();
  /* «Cambiar mi compromiso» abre tu perfil, donde están esas preguntas. */
  var ed = document.querySelector('[data-rt-edit]');
  if(ed){ var b = ed.cloneNode(true); ed.parentNode.replaceChild(b, ed); b.addEventListener('click', function(){ onbOpen("minutos"); }); }
};
/* Al cerrar tu perfil, si cambiaste esas respuestas, tu plan de retos se recalcula. */
var _pgOnClose = onbOnClose;
onbOnClose = function(){
  _pgOnClose();
  try{
    if(state.retoCompromiso && pgRtReady()){ var nw = pgRtAnswers(); if(!pgRtSame(nw, state.retoCompromiso.answers)) rtCreatePlan(nw); }
  }catch(e){ console.error(e); }
};
/* Al cambiar tus respuestas del perfil, el reto personal (si lo creó la bienvenida) se actualiza. */
var _pgApplyReto = onbApplyReto;
onbApplyReto = function(a, tries){
  var r = state.retoPersonal;
  if(r && r.source==="bienvenida" && r.createdAt && !tries){
    try{ retoPersonalPersist(Object.assign({}, r, onbRetoDraft(a), {generatedIds:r.generatedIds||[], createdAt:r.createdAt, updatedAt:nowISO()})); }catch(e){ console.error(e); }
    return;
  }
  _pgApplyReto(a, tries);
};

/* ---------------------------------------------------------------------------------------------
   6. Recorrido por The Value
   Una guía por las secciones principales. Cada paso abre la sección, señala dónde está en el
   menú y explica qué es, cómo se usa y qué te aporta. Puedes seguir, volver o saltar la sección,
   y volver a verlo desde Ayuda, el menú de tu cuenta o la bienvenida.
   --------------------------------------------------------------------------------------------- */
var PG_TOUR = [
  {tab:"home", icon:"home", t:"Inicio: tu día empieza aquí", what:"Ves tu programa de hoy, lo que te falta y cómo vas. Si tu perfil no está completo, aquí tienes el botón para seguir.", why:"Sabes siempre cuál es tu siguiente paso, sin buscar."},
  {tab:"evolucion", sub:"camino", icon:"route", t:"Mi evolución y la Ruta de la Maestría", what:"Tu gran objetivo es llegar al nivel 31. Cada actividad que haces te da EXP; al juntar la EXP de un nivel, subes al siguiente. Aquí ves tu nivel, tu EXP y tus 31 misiones.", why:"Ves tu avance real y qué hacer para seguir subiendo."},
  {tab:"icp", icon:"brain", t:"ICP: tu crecimiento personal", what:"Los 11 programas de autoconocimiento: valores, creencias, propósito, emociones, gratitud y más, con sus lecciones y ejercicios guiados.", why:"Es el corazón del método: entiendes quién eres y cómo piensas."},
  {tab:"diario", icon:"calendar", t:"Tareas diarias", what:"Tus prácticas de cada día: afirmaciones, gratitud, creencias, emociones, visualización… Cada una toma pocos minutos.", why:"La constancia diaria es lo que transforma. Cada tarea suma EXP."},
  {tab:"meditaciones", icon:"meditate", t:"Meditaciones", what:"Meditaciones guiadas en audio y vídeo para cada momento: empezar el día, calmarte, dormir.", why:"Te ayudan a parar, respirar y volver a ti."},
  {tab:"retos", icon:"flag", t:"Retos", what:"Tu reto personal, que sale de tu perfil, y los retos que aceptas. Se marcan solos con lo que registras en la app.", why:"Convierten tus objetivos en pasos concretos de cada día."},
  {tab:"cuerpo", icon:"activity", t:"Cuerpo", what:"Ejercicio, nutrición, sueño y medidas. Registras tus entrenos y comidas, y ves tus calorías y tu evolución física.", why:"Crecer también es cuidar tu cuerpo, cómo comes y cómo descansas."},
  {tab:"journal", icon:"edit", t:"Mi diario", what:"Una página por día para escribir lo que piensas y sientes. Se guarda solo mientras escribes.", why:"Escribir ordena tu mente, y tu análisis aprende de lo que escribes."},
  {tab:"analisis", icon:"target", t:"Mi análisis", what:"La inteligencia artificial lee tus registros y te muestra patrones, contradicciones y tres prioridades para tu semana, siempre con pruebas.", why:"Te ve desde fuera y te dice qué te conviene trabajar."},
  {tab:"evolucion", sub:"logros", icon:"trophy", t:"Logros", what:"Las insignias que consigues por tu constancia, tu aprendizaje, tu cuerpo y tu participación. Cada una dice qué necesitas para conseguirla.", why:"Celebras cada avance y ves qué te queda por conseguir."},
  {tab:"comunidad", icon:"users", t:"Comunidad", what:"Personas que también están creciendo: publicaciones, grupos, retos en compañía y miembros cerca de ti.", why:"Acompañado se llega más lejos. Compartes, te inspiras y te motivas."},
  {final:true, icon:"sparkles", t:"Ya conoces The Value", what:"Puedes volver a verlo cuando quieras desde el menú de tu cuenta o desde Ayuda y soporte. Tu siguiente paso está siempre en Inicio.", why:""}
];
var pgTour = {on:false, i:0, el:null, prevFocus:null};
function pgTourTarget(step){
  if(!step.tab) return null;
  var els = $all('[data-tab="'+step.tab+'"]').filter(function(e){ var r = e.getBoundingClientRect(); return r.width>0 && r.height>0 && getComputedStyle(e).visibility!=="hidden"; });
  return els[0] || document.querySelector('.tv-user-pill');
}
function pgTourStart(at){
  if(!myUid()) return;
  if(tvModalState.el) tvModalClose(true);
  if(state.sidebarOpen && state.sidebarOpen.you){ state.sidebarOpen.you = false; renderTopbar(); }
  pgTour.on = true; pgTour.i = typeof at==="number" ? at : 0; pgTour.prevFocus = document.activeElement;
  var el = pgTour.el = document.createElement('div');
  el.className = 'pg-tour'; el.id = 'pg-tour';
  el.innerHTML = '<div class="pg-tour-spot" aria-hidden="true"></div><div class="pg-tour-card" role="dialog" aria-modal="true" aria-labelledby="pg-tour-t" tabindex="-1"></div>';
  document.body.appendChild(el);
  document.body.classList.add('pg-tour-open');
  requestAnimationFrame(function(){ el.classList.add('in'); });
  el.addEventListener('click', pgTourClick);
  document.addEventListener('keydown', pgTourKey, true);
  window.addEventListener('resize', pgTourPlace);
  window.addEventListener('scroll', pgTourPlace, true);
  pgTourShow();
}
function pgTourShow(){
  var s = PG_TOUR[pgTour.i], n = PG_TOUR.length, card = pgTour.el.querySelector('.pg-tour-card');
  var d = state.onboarding = state.onboarding || {}; d.tourStep = pgTour.i; onbPersistSoon();
  if(s.tab){
    var patch = {}; if(s.sub) patch.gamSubtab = s.sub;
    if(state.activeTab!==s.tab || (s.sub && state.gamSubtab!==s.sub)) tvGo(s.tab, patch);
    window.scrollTo(0, 0);
  }
  var full = pgPct()>=100;
  card.innerHTML =
    '<button type="button" class="pg-tour-x" data-pg-t="close" aria-label="Salir del recorrido">'+iconSVG('close',16)+'</button>'+
    '<div class="pg-tour-top"><span class="pg-tour-ic" aria-hidden="true">'+iconSVG(s.icon,18)+'</span><span class="pg-tour-k">'+(s.final ? 'Recorrido completo' : 'Paso '+(pgTour.i+1)+' de '+(n-1))+'</span></div>'+
    '<h2 id="pg-tour-t">'+esc(s.t)+'</h2><p class="pg-tour-what">'+esc(s.what)+'</p>'+
    (s.why ? '<p class="pg-tour-why">'+iconSVG('sparkles',13)+'<span><b>Qué te aporta:</b> '+esc(s.why)+'</span></p>' : '')+
    '<div class="pg-tour-dots" aria-hidden="true">'+PG_TOUR.slice(0, n-1).map(function(x, k){ return '<i class="'+(k<pgTour.i?'is-done':'')+(k===pgTour.i?' is-on':'')+'"></i>'; }).join('')+'</div>'+
    '<div class="pg-tour-act">'+
      (s.final ?
        '<button type="button" class="btn" data-pg-t="restart">'+iconSVG('refresh',14)+'<span>Verlo otra vez</span></button>'+
        (full ? '<button type="button" class="btn primary" data-pg-t="ruta">'+iconSVG('route',14)+'<span>Ir a mi Ruta</span></button>' : '<button type="button" class="btn primary" data-pg-t="perfil">'+iconSVG('user',14)+'<span>Completar mi perfil</span></button>') :
        (pgTour.i>0 ? '<button type="button" class="btn ghost" data-pg-t="prev">'+iconSVG('chevronLeft',14)+'<span>Atrás</span></button>' : '<span></span>')+
        '<span class="pg-tour-r"><button type="button" class="pg-linkbtn" data-pg-t="skip">Saltar esta sección</button>'+
        '<button type="button" class="btn primary" data-pg-t="next"><span>'+(pgTour.i===n-2 ? 'Terminar' : 'Siguiente')+'</span>'+iconSVG('chevronRight',14)+'</button></span>')+
    '</div>';
  card.classList.remove('is-anim'); void card.offsetWidth; card.classList.add('is-anim');
  setTimeout(function(){ pgTourPlace(); try{ (card.querySelector('[data-pg-t="next"],[data-pg-t="perfil"],[data-pg-t="ruta"]') || card).focus({preventScroll:true}); }catch(e){} }, 380);
  pgTourPlace();
  var live = document.getElementById('pg-tour-live');
  if(!live){ live = document.createElement('p'); live.id = 'pg-tour-live'; live.className = 'tv-sr'; live.setAttribute('aria-live', 'polite'); document.body.appendChild(live); }
  live.textContent = s.t;
}
function pgTourPlace(){
  if(!pgTour.on || !pgTour.el) return;
  var s = PG_TOUR[pgTour.i], spot = pgTour.el.querySelector('.pg-tour-spot'), card = pgTour.el.querySelector('.pg-tour-card');
  var tgt = pgTourTarget(s), vw = window.innerWidth, vh = window.innerHeight, mobile = vw<720;
  if(!tgt){ spot.classList.add('is-off'); card.style.left = ''; card.style.top = ''; card.classList.add('is-center'); return; }
  var r = tgt.getBoundingClientRect(), pad = 6;
  spot.classList.remove('is-off');
  spot.style.left = (r.left-pad)+'px'; spot.style.top = (r.top-pad)+'px'; spot.style.width = (r.width+pad*2)+'px'; spot.style.height = (r.height+pad*2)+'px';
  card.classList.remove('is-center');
  var cw = card.offsetWidth, ch = card.offsetHeight, gap = 14, left, top;
  if(mobile){
    left = 12; card.style.width = (vw-24)+'px';
    top = r.top > vh/2 ? Math.max(12, r.top-ch-gap) : Math.min(vh-ch-12, r.bottom+gap);
  } else {
    card.style.width = '';
    if(r.left < 120 && r.width < 90){ left = r.right+gap; top = Math.min(Math.max(12, r.top+r.height/2-ch/2), vh-ch-12); }
    else { left = Math.min(Math.max(12, r.left+r.width/2-cw/2), vw-cw-12); top = r.bottom+gap+ch > vh ? Math.max(12, r.top-ch-gap) : r.bottom+gap; }
  }
  card.style.left = Math.round(left)+'px'; card.style.top = Math.round(top)+'px';
}
function pgTourGo(i){ pgTour.i = Math.max(0, Math.min(PG_TOUR.length-1, i)); pgTourShow(); }
function pgTourEnd(done){
  if(!pgTour.on) return;
  pgTour.on = false;
  var el = pgTour.el; pgTour.el = null;
  document.removeEventListener('keydown', pgTourKey, true);
  window.removeEventListener('resize', pgTourPlace);
  window.removeEventListener('scroll', pgTourPlace, true);
  document.body.classList.remove('pg-tour-open');
  var d = state.onboarding = state.onboarding || {};
  if(done){ d.tourDoneAt = nowISO(); d.tourStep = 0; }
  onbPersist();
  if(el){ el.classList.remove('in'); setTimeout(function(){ if(el.parentNode) el.parentNode.removeChild(el); }, 260); }
  try{ if(pgTour.prevFocus && pgTour.prevFocus.focus) pgTour.prevFocus.focus({preventScroll:true}); }catch(e){}
}
function pgTourClick(e){
  var b = e.target.closest ? e.target.closest('[data-pg-t]') : null; if(!b) return;
  var k = b.getAttribute('data-pg-t');
  if(k==="next"){ if(pgTour.i>=PG_TOUR.length-2) pgTourGo(PG_TOUR.length-1); else pgTourGo(pgTour.i+1); }
  else if(k==="skip"){ var cur = PG_TOUR[pgTour.i].tab, j = pgTour.i+1; while(j<PG_TOUR.length-1 && PG_TOUR[j].tab===cur) j++; pgTourGo(j); }
  else if(k==="prev") pgTourGo(pgTour.i-1);
  else if(k==="restart") pgTourGo(0);
  else if(k==="close") pgTourEnd(PG_TOUR[pgTour.i].final);
  else if(k==="perfil"){ pgTourEnd(true); tvGo("home"); setTimeout(function(){ pgOpenProfile(); }, 200); }
  else if(k==="ruta"){ pgTourEnd(true); tvGo("evolucion", {gamSubtab:"camino"}); window.scrollTo(0, 0); }
}
function pgTourKey(e){
  if(!pgTour.on) return;
  if(e.key==="Escape"){ e.preventDefault(); e.stopPropagation(); pgTourEnd(PG_TOUR[pgTour.i].final); return; }
  var inCard = e.target && e.target.closest && e.target.closest('.pg-tour-card');
  if(e.key==="ArrowRight" && !PG_TOUR[pgTour.i].final){ e.preventDefault(); pgTourGo(pgTour.i+1); }
  else if(e.key==="ArrowLeft" && pgTour.i>0){ e.preventDefault(); pgTourGo(pgTour.i-1); }
  else if(e.key==="Tab"){
    var card = pgTour.el && pgTour.el.querySelector('.pg-tour-card'); if(!card) return;
    var f = $all('button', card); if(!f.length) return;
    if(!inCard){ e.preventDefault(); f[0].focus(); return; }
    if(e.shiftKey && document.activeElement===f[0]){ e.preventDefault(); f[f.length-1].focus(); }
    else if(!e.shiftKey && document.activeElement===f[f.length-1]){ e.preventDefault(); f[0].focus(); }
  }
}
/* Ayuda y soporte: el recorrido arriba del todo. */
var _pgAyuda = configAyudaHTML;
configAyudaHTML = function(){
  var d = onbDoc();
  return '<div class="card tv-set pg-help-tour"><span class="pg-next-ic" aria-hidden="true">'+iconSVG('compass',20)+'</span>'+
    '<div><h2>Recorrido por The Value</h2><p class="sub">Una guía de 2 minutos por cada sección: qué es, cómo se usa y qué te aporta. Puedes saltar las que ya conoces.</p></div>'+
    '<div class="pg-help-act"><button type="button" class="btn primary" data-pg-open-tour>'+iconSVG('play',14)+'<span>'+(d.tourDoneAt ? 'Ver el recorrido otra vez' : 'Hacer el recorrido')+'</span></button>'+
    (pgPct()<100 ? '<button type="button" class="btn" data-onb-open="'+esc(pgNextAt())+'">'+iconSVG('user',14)+'<span>Completar mi perfil · '+pgPct()+' %</span></button>' : '')+'</div></div>'+_pgAyuda();
};
/* En el menú de tu cuenta, junto a la ayuda. */
var _pgTopbar = renderTopbar;
renderTopbar = function(){
  _pgTopbar.apply(this, arguments);
  var menu = document.querySelector('.you-menu');
  if(menu && !menu.querySelector('[data-pg-open-tour]')){
    var out = menu.querySelector('[data-tv-logout]'), sep = out && out.previousElementSibling && out.previousElementSibling.classList.contains('tv-menu-sep') ? out.previousElementSibling : out;
    var b = document.createElement('button'); b.type = 'button'; b.className = 'you-menu-item'; b.setAttribute('role', 'menuitem'); b.setAttribute('data-pg-open-tour', '');
    b.innerHTML = iconSVG('compass',15)+'<span>Recorrido por The Value</span>';
    if(sep && sep.parentNode) sep.parentNode.insertBefore(b, sep); else menu.appendChild(b);
  }
};
