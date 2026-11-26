/* =====================================================================
   Nutrición · alimentos según tu país y comidas con varios alimentos
   - País: Colombia o España. Se elige al registrarte en la web (o en la bienvenida) y se cambia
     en Perfil o desde «Añadir». Se guarda en settings.profile.country y, con servidor, en la cuenta.
   - Alimentos: data/alimentos-co.json y data/alimentos-es.json (valores por 100 g), generados de
     World_Food_Database_Colombia_v2.xlsx y World_Food_Database_España_v2.xlsx. Se cargan la primera
     vez que buscas y el navegador los guarda en caché. Primero salen tus alimentos y los básicos de
     la app; después, los del país (los de sus tablas oficiales antes que los de otros países).
   - «Añadir» abre un plato: eliges el momento (desayuno, comida…), buscas y sumas todo lo que
     comiste con su cantidad, y se guarda de una vez en el registro del día.
   ===================================================================== */
var TV_COUNTRIES = {CO:{name:"Colombia", prefix:"+57"}, ES:{name:"España", prefix:"+34"}};
function tvCountryCode(v){
  var n = tvFoodNorm(v);
  if(!n) return "";
  if(n==="co" || n==="col" || n.indexOf("colombia")===0) return "CO";
  if(n==="es" || n==="esp" || n.indexOf("espana")===0 || n==="spain") return "ES";
  return "";
}
/* El país que quedó en la cuenta al registrarse en la web (con servidor o, sin él, en este navegador) */
function tvCountryFromAccount(){
  try{ if(TV_API.active && TV_API.user){ var a = tvCountryCode(TV_API.user.country); if(a) return a; } }catch(e){}
  try{ if(TV_LOCAL.active && TV_LOCAL.user){ var r = tvLocalRecGet(TV_LOCAL.user.id) || {}; var l = tvCountryCode(r.country); if(l) return l; } }catch(e){}
  return "";
}
function tvCountryStored(){ try{ return tvCountryCode(localStorage.getItem("thevalue_country")); }catch(e){ return ""; } }
/* País elegido por la persona: perfil, cuenta (registro en la web) o lo que guardó la web en este navegador */
function tvCountryExplicit(){
  var p = (state.settings && state.settings.profile) || {};
  return tvCountryCode(p.country) || tvCountryFromAccount() || tvCountryStored();
}
/* Si aún no lo eligió: prefijo del teléfono y, si no, la zona horaria del dispositivo */
function tvCountry(){
  var c = tvCountryExplicit(); if(c) return c;
  var p = (state.settings && state.settings.profile) || {};
  var ph = ""; try{ ph = String(p.phone || tvAcct().phone || "").replace(/\s+/g, ""); }catch(e){}
  if(ph.indexOf("+57")===0) return "CO";
  if(ph.indexOf("+34")===0) return "ES";
  try{ if(/^America\//.test(Intl.DateTimeFormat().resolvedOptions().timeZone || "")) return "CO"; }catch(e){}
  return "ES";
}
function tvCountryName(c){ return (TV_COUNTRIES[c || tvCountry()] || TV_COUNTRIES.ES).name; }
/* Guarda el país en este navegador y en la cuenta (servidor o cuenta local), sin tocar el perfil */
function tvCountryRemember(code){
  try{ localStorage.setItem("thevalue_country", code); }catch(e){}
  try{
    if(TV_API.active && TV_API.user){ if(tvCountryCode(TV_API.user.country)!==code){ TV_API.user.country = code; tvApiFetch("auth/profile", {body:{country:code}}).then(function(j){ tvApiUserMerge(j.user); }, function(){}); } }
    else if(TV_LOCAL.active && TV_LOCAL.user) tvLocalRecPatch(TV_LOCAL.user.id, {country:code});
  }catch(e){}
}
function tvCountrySet(code){
  if(!TV_COUNTRIES[code]) return;
  var p = Object.assign({}, state.settings.profile);
  if(tvCountryCode(p.country)!==code){ p.country = TV_COUNTRIES[code].name; state.settings._localUpdatedAt = Date.now(); saveSettingsSection("profile", p); }
  tvCountryRemember(code);
  tvFoodDbEnsure();
}
/* Lo que elegiste al registrarte en la web pasa a tu perfil la primera vez que entras */
function tvCountryAdopt(){
  if(!state.settingsLoaded) return;
  var p = state.settings.profile || {};
  if(tvCountryCode(p.country)) return;
  var c = tvCountryFromAccount() || tvCountryStored();
  if(c) tvCountrySet(c);
}
/* Cambiar el país desde Perfil (lista desplegable) también recarga los alimentos */
document.addEventListener('change', function(e){
  var el = e.target;
  if(el && el.matches && el.matches('select[data-cfg-p="country"]')){
    var c = tvCountryCode(el.value);
    if(c){ tvCountryRemember(c); tvFoodDbEnsure(); }
  }
});
function tvCountrySelectHTML(p){
  var cur = String(p.country || ""), code = tvCountryCode(cur);
  var opts = '<option value=""'+(cur ? '' : ' selected')+'>Elige tu país</option>'+
    Object.keys(TV_COUNTRIES).map(function(k){ return '<option value="'+esc(TV_COUNTRIES[k].name)+'"'+(code===k ? ' selected' : '')+'>'+esc(TV_COUNTRIES[k].name)+'</option>'; }).join('')+
    (cur && !code ? '<option value="'+esc(cur)+'" selected>'+esc(cur)+'</option>' : '');
  return configFieldHTML('País', '<select data-cfg-p="country">'+opts+'</select>');
}

/* ---------- Base de alimentos del país ---------- */
var TV_FOOD_DB_VER = "20261125";   // súbelo si cambian los archivos de alimentos
var tvFoodDb = {cc:"", st:"idle", rows:null, keys:null, fam:[], cbs:[]};
function tvFoodDbEnsure(cb){
  var cc = tvCountry();
  if(tvFoodDb.cc!==cc) tvFoodDb = {cc:cc, st:"idle", rows:null, keys:null, fam:[], cbs:[]};
  var db = tvFoodDb;
  if(db.st==="ok"){ if(cb) cb(true); return db; }
  if(cb) db.cbs.push(cb);
  if(db.st==="loading") return db;
  db.st = "loading";
  function done(ok){ var l = db.cbs; db.cbs = []; l.forEach(function(f){ try{ f(ok); }catch(e){ console.error(e); } }); }
  fetch("../assets/panel/data/alimentos-"+cc.toLowerCase()+".json?v="+TV_FOOD_DB_VER).then(function(r){ if(!r.ok) throw new Error("HTTP "+r.status); return r.json(); }).then(function(j){
    if(db!==tvFoodDb) return;
    db.rows = j.d || []; db.fam = j.fam || [];
    db.keys = db.rows.map(function(r){ return " "+tvFoodNorm(r[0]+(r[11] ? " "+r[11] : "")); });
    db.st = "ok"; done(true);
  }).catch(function(e){ console.error("Base de alimentos", e); if(db!==tvFoodDb) return; db.st = "error"; done(false); });
  return db;
}
function tvFoodDbItem(i){
  var r = tvFoodDb.rows[i]; if(!r) return null;
  var ug = +r[9] || 0;
  return {id:"db:"+tvFoodDb.cc+":"+i, name:r[0], cat:"db", fam:tvFoodDb.fam[r[1]] || "", kcal:+r[2]||0, p:+r[3]||0, c:+r[4]||0, f:+r[5]||0,
    fib:r[6]==null || r[6]==="" ? null : +r[6], sug:r[7]==null || r[7]==="" ? null : +r[7], na:r[8]==null || r[8]==="" ? null : +r[8],
    u:ug ? (r[10] || "ración") : "", ug:ug, brand:r[11] || "", local:+r[12] || 0, alias:""};
}
/* Busca en la base del país. Primero lo que empieza igual que lo que escribes, luego lo que lo contiene;
   a igualdad, los del país (sus tablas oficiales), sin marca y con nombre corto. «de», «con»… no hace falta que estén,
   y los plurales también encuentran el singular («huevos revueltos» → «Huevo… revuelto»). */
var TV_FOOD_STOP = {de:1, del:1, la:1, el:1, los:1, las:1, y:1, e:1, o:1, u:1, en:1, al:1, a:1, con:1, para:1, por:1};
function tvFoodQueryWords(n){
  var all = n.split(" "), ws = all.filter(function(w){ return !TV_FOOD_STOP[w]; });
  if(!ws.length) ws = all;
  return ws.map(function(w){
    var v = [w];
    if(w.length>3 && /s$/.test(w)){ v = [w.slice(0, -1)]; if(/[lnrdz]es$/.test(w) && w.length>5) v.push(w.slice(0, -2)); }
    return v;
  });
}
function tvFoodHas(k, alts){ for(var a=0; a<alts.length; a++) if(k.indexOf(alts[a])>=0) return alts[a]; return ""; }
function tvFoodDbSearch(q, limit, seen){
  var db = tvFoodDb; if(db.st!=="ok") return [];
  var n = tvFoodNorm(q); if(!n) return [];
  var words = tvFoodQueryWords(n), phrase = " "+n, cand = [], toks = n.split(" "), pairs = [];
  for(var t=0; t+1<toks.length; t++) pairs.push(" "+toks[t]+" "+toks[t+1]);
  for(var i=0; i<db.keys.length; i++){
    var k = db.keys[i], hit0 = tvFoodHas(k, words[0]);
    if(!hit0) continue;
    var ok = true, starts = k.indexOf(" "+hit0)>=0;
    for(var w=1; w<words.length; w++){ var h = tvFoodHas(k, words[w]); if(!h){ ok = false; break; } if(k.indexOf(" "+h)<0) starts = false; }
    if(!ok) continue;
    var r = db.rows[i], pAt = k.indexOf(phrase), lead = k.indexOf(" "+hit0)===0, s;
    if(pAt===0) s = (k.length>phrase.length && k.charAt(phrase.length)!==" ") ? 12 : 0;   // «papa» antes que «papaya»
    else if(lead) s = 35;                                                                   // empieza por lo que buscas
    else if(pAt>0) s = 40;                                                                  // lo contiene tal cual
    else s = 60;
    if(pAt<0) for(var pr=0; pr<pairs.length; pr++) if(k.indexOf(pairs[pr])>=0) s -= 8;    // «con leche» de «café con leche»
    if(!starts) s += 25;                                                                    // «pollo» dentro de «repollo»
    s += (r[11] ? 4 : 0) - (+r[12]||0)*3;
    cand.push([s, k.length, i]);
  }
  cand.sort(function(a, b){ return a[0]-b[0] || a[1]-b[1]; });
  var out = [], used = seen || {};
  for(var c=0; c<cand.length && out.length<(limit||8); c++){
    var it = tvFoodDbItem(cand[c][2]), key = tvFoodNorm(it.name)+"|"+tvFoodNorm(it.brand);
    if(used[key]) continue; used[key] = 1; out.push(it);
  }
  return out;
}
function tvFoodById(id){
  id = String(id || "");
  var m = /^db:([A-Z]{2}):(\d+)$/.exec(id);
  if(m) return (m[1]===tvFoodDb.cc && tvFoodDb.st==="ok") ? tvFoodDbItem(+m[2]) : null;
  return tvFoodsAll().filter(function(f){ return f.id===id; })[0] || null;
}
function tvFoodCatLabel(f){
  if(f.cat!=="db") return TV_FOOD_CATS[f.cat] || "";
  return [f.brand, f.fam].filter(Boolean).join(' · ');
}
/* La búsqueda de siempre (tus ingredientes y los básicos) + la base del país */
var tvFoodSearchBase = tvFoodSearch;
tvFoodSearch = function(q, limit){
  var lim = limit || 8, base = tvFoodSearchBase(q, 60), seen = {}, first = tvFoodNorm(q).split(" ")[0];
  /* Los básicos donde la palabra aparece entera van delante; si solo está dentro de otra («pollo» en «repollo»), al final */
  var whole = [], part = [], inner = [];
  base.forEach(function(f){
    seen[tvFoodNorm(f.name)+"|"] = 1;
    var k = " "+tvFoodNorm(f.name)+" "+tvFoodNorm(f.alias)+" ";
    (k.indexOf(" "+first+" ")>=0 ? whole : (k.indexOf(" "+first)>=0 ? part : inner)).push(f);
  });
  base = whole.length ? whole.concat(part, inner) : part.concat(inner);
  var nHead = Math.min(4, lim, whole.length || part.length);
  if(tvFoodDb.st!=="ok"){
    tvFoodDbEnsure(function(ok){
      var a = document.activeElement;
      if(ok && a && a.matches && a.matches('[data-diet-search]') && a.value.trim()) tvDietSearchRender(a);
    });
    return base.slice(0, lim);
  }
  var head = base.slice(0, nHead), db = tvFoodDbSearch(q, lim, seen);
  return head.concat(db).concat(base.slice(head.length)).slice(0, lim);
};

/* ---------- Plato: todo lo de una comida de una vez ---------- */
var TV_MEAL_ICON = {desayuno:"sun", almuerzo:"utensils", snack:"leaf", cena:"moon"};
var tvMC = null;
function tvMCKey(){ return "mc_"+Math.random().toString(36).slice(2, 9); }
/* De un alimento de búsqueda (por 100 g) a una línea del plato */
function tvMCFromFood(f){
  var hasU = !!(f.u && f.ug);
  return {key:tvMCKey(), name:f.name, brand:f.brand || "", per:"100g", base:{kcal:+f.kcal||0, p:+f.p||0, c:+f.c||0, f:+f.f||0, fib:f.fib==null ? null : +f.fib},
    ug:+f.ug||0, uLabel:f.u || "", mode:hasU ? "u" : "g", qty:hasU ? 1 : 100, ref:f.id || ""};
}
function tvMCFromRecipe(r){
  return {key:tvMCKey(), name:r.name, brand:"", per:"unit", base:{kcal:r.kcal, p:r.p, c:r.c, f:r.f, fib:r.fib==null ? null : r.fib}, ug:0, uLabel:"ración", mode:"u", qty:1, ref:"recipe:"+r.id, recipeId:r.id};
}
/* De algo ya registrado (para repetirlo): si guardó su origen, con su cantidad; si no, como una porción */
function tvMCFromLogged(it){
  if(it.src && it.src.base) return Object.assign({key:tvMCKey()}, JSON.parse(JSON.stringify(it.src)));
  return {key:tvMCKey(), name:it.name, brand:"", per:"unit", base:{kcal:+it.kcal||0, p:+it.p||0, c:+it.c||0, f:+it.f||0, fib:it.fib==null ? null : +it.fib},
    ug:0, uLabel:"porción", mode:"u", qty:1, ref:it.ref || "", recipeId:it.recipeId || undefined};
}
function tvMCGrams(it){ return it.per==="unit" ? 0 : (it.mode==="u" ? it.qty*it.ug : it.qty); }
function tvMCNut(it){
  var k = it.per==="unit" ? it.qty : tvMCGrams(it)/100, b = it.base;
  return {kcal:b.kcal*k, p:b.p*k, c:b.c*k, f:b.f*k, fib:b.fib==null ? null : b.fib*k};
}
function tvMCTotals(items){
  return items.reduce(function(t, it){ var n = tvMCNut(it); t.kcal += n.kcal; t.p += n.p; t.c += n.c; t.f += n.f; if(n.fib!=null) t.fib += n.fib; return t; }, {kcal:0, p:0, c:0, f:0, fib:0});
}
function tvMCQtyLabel(it){
  if(it.per==="unit") return tvNum(it.qty, 1)+' '+(it.qty===1 ? it.uLabel : (it.uLabel==="ración" ? "raciones" : it.uLabel==="porción" ? "porciones" : it.uLabel));
  if(it.mode==="u") return tvNum(it.qty, 1)+' × '+it.uLabel+' ('+Math.round(it.qty*it.ug)+' g)';
  return Math.round(it.qty)+' g';
}
/* Lo que has comido últimamente, para sumarlo con un toque */
function tvMCRecent(){
  var seen = {}, out = [], log = state.nutriLog || {};
  Object.keys(log).sort().reverse().slice(0, 30).forEach(function(d){
    (log[d].items || []).slice().reverse().forEach(function(it){
      var k = tvFoodNorm(it.name); if(!k || seen[k] || out.length>=10) return;
      seen[k] = 1; out.push(it);
    });
  });
  return out;
}
function tvMCYesterday(meal){
  var y = addDaysISO(tvMC ? tvMC.date : state.selectedDate, -1);
  return tvNutriDay(y).items.filter(function(it){ return (TV_MEAL_SHORT[it.meal] ? it.meal : "snack")===meal; });
}
function tvMealComposer(opts){
  opts = opts || {};
  tvCountryAdopt();
  tvMC = {date:state.selectedDate, meal:TV_MEAL_SHORT[opts.meal] ? opts.meal : tvMealNow(), items:[], q:"", act:0, res:[], manual:false};
  var card = tvModalOpen('<div class="tv-mc" id="tv-mc">'+
    '<div class="tv-mc-head"><h2 id="tv-modal-title">¿Qué comiste?</h2>'+
      '<p class="sub" id="tv-mc-country"></p></div>'+
    '<div class="tv-mc-meals" role="radiogroup" aria-label="Momento del día">'+TV_MEAL_ORDER.map(function(m){
      return '<button type="button" class="tv-mc-meal" role="radio" data-mc-meal="'+m+'">'+iconSVG(TV_MEAL_ICON[m] || 'utensils', 15)+'<span>'+esc(TV_MEAL_SHORT[m])+'</span></button>';
    }).join('')+'</div>'+
    '<label class="tv-mc-search"><span class="tv-mc-search-ic" aria-hidden="true">'+iconSVG('search', 17)+'</span>'+
      '<span class="tv-sr">Buscar alimento</span><input type="search" id="tv-mc-q" placeholder="Busca: huevo, arepa, café con leche…" autocomplete="off" enterkeyhint="search" aria-controls="tv-mc-res" aria-autocomplete="list"></label>'+
    '<div class="tv-mc-body">'+
      '<div class="tv-mc-col"><div class="tv-mc-results" id="tv-mc-res"></div></div>'+
      '<div class="tv-mc-col tv-mc-col-plate"><div class="tv-mc-plate" id="tv-mc-plate" aria-live="polite"></div></div>'+
    '</div>'+
    '<div class="tv-mc-foot"><div class="tv-mc-tot" id="tv-mc-tot"></div>'+
      '<div class="tv-mc-actions"><button type="button" class="btn ghost" data-tv-modal-close>Cancelar</button>'+
      '<button type="button" class="btn primary" id="tv-mc-save" disabled>'+iconSVG('check', 15)+'<span>Guardar</span></button></div></div>'+
  '</div>', {wide:true, onClose:function(){ tvMC = null; }});
  card.classList.add('tv-mc-card');
  var q = card.querySelector('#tv-mc-q');
  q.addEventListener('input', debounce(function(){ if(!tvMC) return; tvMC.q = q.value; tvMC.act = 0; tvMCRenderResults(); }, 110));
  q.addEventListener('keydown', function(e){
    if(!tvMC) return;
    if(e.key==="ArrowDown" || e.key==="ArrowUp"){ e.preventDefault(); var n = tvMC.res.length; if(!n) return; tvMC.act = (tvMC.act + (e.key==="ArrowDown" ? 1 : n-1)) % n; tvMCRenderResults(true); }
    else if(e.key==="Enter"){ e.preventDefault(); var f = tvMC.res[tvMC.act]; if(f){ tvMCAdd(tvMCFromFood(f)); q.select(); } }
  });
  card.addEventListener('click', tvMCOnClick);
  card.addEventListener('input', tvMCOnInput);
  card.addEventListener('change', tvMCOnInput);
  tvMCRenderAll();
  tvFoodDbEnsure(function(){ if(tvMC){ tvMCRenderCountry(); tvMCRenderResults(); } });
  setTimeout(function(){ try{ q.focus({preventScroll:true}); }catch(e){} }, 80);
}
function tvMCRenderAll(){ tvMCRenderCountry(); tvMCRenderMeals(); tvMCRenderResults(); tvMCRenderPlate(); }
function tvMCRenderCountry(){
  var el = document.getElementById('tv-mc-country'); if(!el) return;
  var st = tvFoodDb.st, cc = tvCountry();
  el.innerHTML = 'Suma todo lo de esa comida con su cantidad. Alimentos de <b>'+esc(tvCountryName(cc))+'</b>'+
    (st==="loading" ? ' <span class="tv-mc-loading"><span class="spinner sm"></span>cargando…</span>' : st==="error" ? ' <span class="tv-mc-warn">(no se pudieron cargar; busca entre los básicos)</span>' : '')+
    ' · <button type="button" class="tv-mc-link" data-mc-country>Cambiar país</button>';
}
function tvMCRenderMeals(){
  $all('[data-mc-meal]').forEach(function(b){ var on = b.getAttribute('data-mc-meal')===tvMC.meal; b.classList.toggle('is-on', on); b.setAttribute('aria-checked', String(on)); });
  var save = document.getElementById('tv-mc-save');
  if(save) save.querySelector('span').textContent = tvMC.items.length ? 'Guardar '+TV_MEAL_SHORT[tvMC.meal].toLowerCase()+' ('+tvMC.items.length+')' : 'Guardar';
}
function tvMCResultHTML(f, i){
  var unit = f.u && f.ug ? tvUnitLabel(f.u, f.ug) : '';
  var meta = [f.cat==="db" ? (f.brand || f.fam) : (TV_FOOD_CATS[f.cat] || ''), unit].filter(Boolean).join(' · ');
  return '<li role="option" id="tv-mc-opt-'+i+'" class="tv-mc-res'+(i===tvMC.act ? ' is-active' : '')+'" aria-selected="'+(i===tvMC.act)+'" data-mc-pick="'+i+'">'+
    '<span class="tv-mc-res-main"><b>'+esc(f.name)+'</b>'+
      '<small>'+(f.cat==="db" && f.local===2 ? '<em class="tv-mc-badge">'+esc(tvCountryName(tvFoodDb.cc))+'</em>' : '')+esc(meta)+'</small></span>'+
    '<span class="tv-mc-res-kcal"><b>'+Math.round(f.kcal)+'</b><small>kcal / 100 g</small></span>'+
    '<span class="tv-mc-res-add" aria-hidden="true">'+iconSVG('plus', 15)+'</span></li>';
}
function tvMCRenderResults(keepScroll){
  var box = document.getElementById('tv-mc-res'), q = document.getElementById('tv-mc-q'); if(!box || !tvMC) return;
  var text = (tvMC.q || "").trim();
  if(!text){
    tvMC.res = [];
    q && q.removeAttribute('aria-activedescendant');
    var rec = tvMCRecent(), yest = tvMCYesterday(tvMC.meal), now = tvMC.meal;
    var recipes = TV_RECIPES.filter(function(r){ return r.meal.indexOf(now)>=0; }).slice(0, 6);
    box.innerHTML =
      (yest.length ? '<button type="button" class="tv-mc-repeat" data-mc-yesterday>'+iconSVG('history', 16)+'<span><b>Repetir '+esc(TV_MEAL_SHORT[now].toLowerCase())+' de ayer</b><small>'+esc(yest.map(function(x){ return x.name; }).slice(0, 3).join(', '))+(yest.length>3 ? '…' : '')+'</small></span></button>' : '')+
      (rec.length ? '<p class="tv-mc-qh">Lo que comes a menudo</p><div class="tv-mc-chips">'+rec.map(function(it, i){
        return '<button type="button" class="tv-mc-chip" data-mc-recent="'+i+'">'+iconSVG('plus', 12)+'<span>'+esc(it.name)+'</span></button>';
      }).join('')+'</div>' : '')+
      (recipes.length ? '<p class="tv-mc-qh">Recetas para '+esc(TV_MEAL_SHORT[now].toLowerCase())+'</p><div class="tv-mc-chips">'+recipes.map(function(r){
        return '<button type="button" class="tv-mc-chip is-recipe" data-mc-recipe="'+esc(r.id)+'">'+iconSVG('utensils', 12)+'<span>'+esc(r.name)+'</span><small>'+r.kcal+' kcal</small></button>';
      }).join('')+'</div>' : '')+
      '<p class="tv-mc-hint">'+iconSVG('search', 13)+'<span>Escribe arriba para buscar entre '+(tvFoodDb.st==="ok" ? tvNum(tvFoodDb.rows.length, 0).replace(/\B(?=(\d{3})+(?!\d))/g, ".")+' alimentos' : 'los alimentos')+' de '+esc(tvCountryName(tvFoodDb.cc || tvCountry()))+'.</span></p>'+
      tvMCManualHTML();
    return;
  }
  tvMC.res = tvFoodSearch(text, 30);
  var scroll = box.querySelector('ul') ? box.querySelector('ul').scrollTop : 0;
  box.innerHTML = (tvMC.res.length ? '<ul class="tv-mc-list" role="listbox" aria-label="Resultados">'+tvMC.res.map(tvMCResultHTML).join('')+'</ul>'
      : '<p class="tv-mc-empty">'+(tvFoodDb.st==="loading" ? 'Buscando en los alimentos de '+esc(tvCountryName())+'…' : 'No encontramos «'+esc(text)+'». Prueba con otra palabra o añádelo a mano.')+'</p>')+
    tvMCManualHTML(text);
  var ul = box.querySelector('ul');
  if(ul){
    if(keepScroll) ul.scrollTop = scroll;
    var act = ul.querySelector('.is-active');
    if(act){ q && q.setAttribute('aria-activedescendant', act.id); if(keepScroll){ var top = act.offsetTop, bot = top + act.offsetHeight; if(top < ul.scrollTop) ul.scrollTop = top; else if(bot > ul.scrollTop + ul.clientHeight) ul.scrollTop = bot - ul.clientHeight; } }
  }
}
function tvMCManualHTML(name){
  if(!tvMC.manual) return '<button type="button" class="tv-mc-manual-open" data-mc-manual>'+iconSVG('edit', 14)+'<span>¿No aparece? Añádelo a mano</span></button>';
  return '<div class="tv-mc-manual" role="group" aria-label="Añadir a mano">'+
    '<p class="tv-mc-qh">Añadir a mano · los datos de una porción</p>'+
    '<div class="tv-mc-mgrid">'+
      '<label class="field tv-mc-mname">Qué comiste<input id="tv-mc-mn" maxlength="80" value="'+esc(name || '')+'" placeholder="Ej.: empanada de carne"></label>'+
      '<label class="field">Calorías (kcal)<input id="tv-mc-mk" type="number" min="0" max="5000" inputmode="numeric"></label>'+
      '<label class="field">Proteína (g)<input id="tv-mc-mp" type="number" min="0" max="400" inputmode="decimal" placeholder="0"></label>'+
      '<label class="field">Hidratos (g)<input id="tv-mc-mc" type="number" min="0" max="800" inputmode="decimal" placeholder="0"></label>'+
      '<label class="field">Grasa (g)<input id="tv-mc-mf" type="number" min="0" max="400" inputmode="decimal" placeholder="0"></label>'+
    '</div><p class="tv-co-error" id="tv-mc-merr" role="alert"></p>'+
    '<div class="tv-mc-mfoot"><button type="button" class="btn ghost" data-mc-manual-cancel>Cancelar</button><button type="button" class="btn" data-mc-manual-add>'+iconSVG('plus', 14)+'<span>Añadir al plato</span></button></div>'+
  '</div>';
}
function tvMCPlateItemHTML(it){
  var n = tvMCNut(it), units = it.per==="100g" && it.ug ? '<select class="tv-mc-unit" data-mc-unit="'+it.key+'" aria-label="Unidad de '+esc(it.name)+'"><option value="g"'+(it.mode==="g" ? ' selected' : '')+'>gramos</option><option value="u"'+(it.mode==="u" ? ' selected' : '')+'>'+esc(it.uLabel)+' ('+Math.round(it.ug)+' g)</option></select>'
    : '<span class="tv-mc-unit-l">'+esc(it.per==="unit" ? it.uLabel : 'gramos')+'</span>';
  var step = it.per==="unit" || it.mode==="u" ? 0.5 : (it.qty<50 ? 5 : 10);
  return '<li class="tv-mc-item" data-mc-item="'+it.key+'">'+
    '<div class="tv-mc-item-top"><span class="tv-mc-item-name"><b>'+esc(it.name)+'</b>'+(it.brand ? '<small>'+esc(it.brand)+'</small>' : '')+'</span>'+
      '<span class="tv-mc-item-kcal"><b>'+Math.round(n.kcal)+'</b> kcal</span>'+
      '<button type="button" class="tv-iconbtn" data-mc-del="'+it.key+'" aria-label="Quitar '+esc(it.name)+'">'+iconSVG('close', 14)+'</button></div>'+
    '<div class="tv-mc-item-qty">'+
      '<div class="tv-mc-stepper"><button type="button" data-mc-step="'+it.key+'|-'+step+'" aria-label="Menos">−</button>'+
        '<input type="number" inputmode="decimal" min="0" step="'+step+'" value="'+(it.mode==="g" && it.per!=="unit" ? Math.round(it.qty) : tvNum(it.qty, 1).replace(',', '.'))+'" data-mc-qty="'+it.key+'" aria-label="Cantidad de '+esc(it.name)+'">'+
        '<button type="button" data-mc-step="'+it.key+'|'+step+'" aria-label="Más">+</button></div>'+
      units+
      '<small class="tv-mc-item-mac">P '+tvNum(n.p, 1)+' · H '+tvNum(n.c, 1)+' · G '+tvNum(n.f, 1)+'</small>'+
    '</div></li>';
}
function tvMCRenderPlate(){
  var box = document.getElementById('tv-mc-plate'); if(!box || !tvMC) return;
  var items = tvMC.items, name = TV_MEAL_SHORT[tvMC.meal];
  box.innerHTML = '<div class="tv-mc-plate-head"><span class="tv-mc-plate-ic" style="background:'+(TV_MEAL_GRAD[tvMC.meal] || 'var(--brand-grad)')+'">'+iconSVG(TV_MEAL_ICON[tvMC.meal] || 'utensils', 16)+'</span>'+
      '<div><b>Tu '+esc(name.toLowerCase())+'</b><small>'+(items.length ? items.length+(items.length===1 ? ' alimento' : ' alimentos') : 'Aún vacío')+'</small></div></div>'+
    (items.length ? '<ul class="tv-mc-items">'+items.map(tvMCPlateItemHTML).join('')+'</ul>'
      : '<p class="tv-mc-plate-empty">Busca y toca cada cosa que comiste: se van sumando aquí. Luego ajustas la cantidad.</p>');
  tvMCRenderTotals();
  tvMCRenderMeals();
}
function tvMCRenderTotals(){
  var el = document.getElementById('tv-mc-tot'), save = document.getElementById('tv-mc-save'); if(!el || !tvMC) return;
  var t = tvMCTotals(tvMC.items), tg = tvNutriTargets();
  el.innerHTML = tvMC.items.length ? '<b>'+Math.round(t.kcal)+' kcal</b>'+(tg ? '<small>'+Math.round(t.kcal/tg.kcal*100)+' % de tu día</small>' : '')+
    '<span>P '+tvNum(t.p, 1)+' g · H '+tvNum(t.c, 1)+' g · G '+tvNum(t.f, 1)+' g'+(t.fib ? ' · Fibra '+tvNum(t.fib, 1)+' g' : '')+'</span>' : '<span class="tv-mc-tot-empty">Tu plato está vacío</span>';
  if(save) save.disabled = !tvMC.items.length;
}
function tvMCAdd(it){
  tvMC.items.push(it);
  tvMCRenderPlate();
  var li = document.querySelector('[data-mc-item="'+it.key+'"]');
  if(li){ li.classList.add('is-new'); try{ li.scrollIntoView({block:'nearest'}); }catch(e){} }
}
function tvMCItem(key){ return tvMC ? tvMC.items.filter(function(x){ return x.key===key; })[0] : null; }
function tvMCUpdateItemRow(it){
  var li = document.querySelector('[data-mc-item="'+it.key+'"]'); if(!li) return;
  var n = tvMCNut(it);
  li.querySelector('.tv-mc-item-kcal b').textContent = Math.round(n.kcal);
  li.querySelector('.tv-mc-item-mac').textContent = 'P '+tvNum(n.p, 1)+' · H '+tvNum(n.c, 1)+' · G '+tvNum(n.f, 1);
  tvMCRenderTotals();
}
function tvMCOnInput(e){
  var t = e.target; if(!tvMC || !t.getAttribute) return;
  var k = t.getAttribute('data-mc-qty');
  if(k){ var it = tvMCItem(k); if(!it) return; var v = parseFloat(String(t.value).replace(',', '.')); if(isFinite(v) && v>=0){ it.qty = v; tvMCUpdateItemRow(it); } return; }
  var u = t.getAttribute('data-mc-unit');
  if(u && e.type==="change"){
    var it2 = tvMCItem(u); if(!it2) return;
    var mode = t.value;
    if(mode!==it2.mode){ it2.qty = mode==="u" ? Math.max(0.5, Math.round(it2.qty/it2.ug*2)/2) : Math.round(it2.qty*it2.ug); it2.mode = mode; tvMCRenderPlate(); }
  }
}
function tvMCOnClick(e){
  var t = e.target && e.target.closest ? e.target : null; if(!t || !tvMC) return;
  var b;
  if((b = t.closest('[data-mc-meal]'))){ tvMC.meal = b.getAttribute('data-mc-meal'); tvMCRenderPlate(); if(!(tvMC.q||'').trim()) tvMCRenderResults(); return; }
  if((b = t.closest('[data-mc-pick]'))){ var f = tvMC.res[+b.getAttribute('data-mc-pick')]; if(f) tvMCAdd(tvMCFromFood(f)); var q = document.getElementById('tv-mc-q'); if(q){ try{ q.focus({preventScroll:true}); q.select(); }catch(err){} } return; }
  if((b = t.closest('[data-mc-recent]'))){ var r = tvMCRecent()[+b.getAttribute('data-mc-recent')]; if(r) tvMCAdd(tvMCFromLogged(r)); return; }
  if((b = t.closest('[data-mc-recipe]'))){ var rc = tvRecipe(b.getAttribute('data-mc-recipe')); if(rc) tvMCAdd(tvMCFromRecipe(rc)); return; }
  if(t.closest('[data-mc-yesterday]')){ tvMCYesterday(tvMC.meal).forEach(function(it){ tvMC.items.push(tvMCFromLogged(it)); }); tvMCRenderPlate(); return; }
  if((b = t.closest('[data-mc-del]'))){ var key = b.getAttribute('data-mc-del'); tvMC.items = tvMC.items.filter(function(x){ return x.key!==key; }); tvMCRenderPlate(); return; }
  if((b = t.closest('[data-mc-step]'))){
    var sp = b.getAttribute('data-mc-step').split('|'), it = tvMCItem(sp[0]); if(!it) return;
    var step = parseFloat(sp[1]), min = it.per==="unit" || it.mode==="u" ? 0.5 : 5;
    it.qty = Math.max(min, Math.round((it.qty + step) * 10) / 10);
    var inp = document.querySelector('[data-mc-qty="'+it.key+'"]'); if(inp) inp.value = it.mode==="g" && it.per!=="unit" ? Math.round(it.qty) : String(it.qty);
    tvMCUpdateItemRow(it); return;
  }
  if(t.closest('[data-mc-manual]')){ tvMC.manual = true; tvMCRenderResults(); var mk = document.getElementById(document.getElementById('tv-mc-mn').value ? 'tv-mc-mk' : 'tv-mc-mn'); if(mk) try{ mk.focus(); }catch(err){} return; }
  if(t.closest('[data-mc-manual-cancel]')){ tvMC.manual = false; tvMCRenderResults(); return; }
  if(t.closest('[data-mc-manual-add]')){
    var nm = String(document.getElementById('tv-mc-mn').value || '').trim(), kr = String(document.getElementById('tv-mc-mk').value || '').trim(), kc = +kr;
    if(!nm || kr==='' || !(kc>=0)){ document.getElementById('tv-mc-merr').textContent = 'Escribe qué comiste y sus calorías.'; return; }
    var num = function(id){ var v = parseFloat(String(document.getElementById(id).value || '').replace(',', '.')); return isFinite(v) && v>0 ? v : 0; };
    tvMC.manual = false;
    tvMCAdd({key:tvMCKey(), name:nm, brand:"", per:"unit", base:{kcal:kc, p:num('tv-mc-mp'), c:num('tv-mc-mc'), f:num('tv-mc-mf'), fib:null}, ug:0, uLabel:"porción", mode:"u", qty:1, ref:"manual"});
    tvMCRenderResults(); return;
  }
  if(t.closest('[data-mc-country]')){ tvMCCountryPick(); return; }
  if(t.closest('#tv-mc-save')){ tvMCSave(); return; }
}
function tvMCCountryPick(){
  var el = document.getElementById('tv-mc-country'); if(!el) return;
  var cur = tvCountry();
  el.innerHTML = '<span class="tv-mc-cpick" role="group" aria-label="País de los alimentos">Alimentos de: '+Object.keys(TV_COUNTRIES).map(function(k){
    return '<button type="button" class="tv-mc-cbtn'+(k===cur ? ' is-on' : '')+'" data-mc-cset="'+k+'" aria-pressed="'+(k===cur)+'">'+esc(TV_COUNTRIES[k].name)+'</button>';
  }).join('')+'</span>';
  $all('[data-mc-cset]', el).forEach(function(b){ b.addEventListener('click', function(){
    var c = b.getAttribute('data-mc-cset');
    tvCountrySet(c);
    tvMCRenderCountry(); tvMCRenderResults();
    tvFoodDbEnsure(function(){ if(tvMC){ tvMCRenderCountry(); tvMCRenderResults(); } });
    tvToast('Alimentos de '+TV_COUNTRIES[c].name+'.', 'ok');
  }); });
}
function tvMCSave(){
  if(!tvMC || !tvMC.items.length) return;
  var meal = tvMC.meal, d = tvMC.date, tot = tvMCTotals(tvMC.items);
  var items = tvMC.items.map(function(it){
    var n = tvMCNut(it), g = tvMCGrams(it);
    return {name:it.name+(it.brand ? ' ('+it.brand+')' : ''), meal:meal, kcal:Math.round(n.kcal), p:Math.round(n.p*10)/10, c:Math.round(n.c*10)/10, f:Math.round(n.f*10)/10,
      fib:n.fib==null ? undefined : Math.round(n.fib*10)/10, g:g ? Math.round(g) : undefined, qtyLabel:tvMCQtyLabel(it), ref:it.ref || undefined, recipeId:it.recipeId || undefined,
      src:{name:it.name, brand:it.brand, per:it.per, base:it.base, ug:it.ug, uLabel:it.uLabel, mode:it.mode, qty:it.qty, ref:it.ref || "", recipeId:it.recipeId || undefined}};
  });
  items = JSON.parse(JSON.stringify(items));   // fuera los «undefined»
  tvNutriAddItems(d, items);
  var n = items.length;
  tvModalClose();
  tvToast(TV_MEAL_SHORT[meal]+' guardado: '+n+(n===1 ? ' alimento' : ' alimentos')+', '+Math.round(tot.kcal)+' kcal.', 'ok');
  if(state.activeTab==="cuerpo" && state.cuerpoSubtab==="alimentacion") renderAlimentacion();
}
tvNutriAddEditor = function(){ tvMealComposer(); };
document.addEventListener('click', function(e){
  var b = e.target && e.target.closest ? e.target.closest('[data-mc-open]') : null; if(!b) return;
  e.preventDefault(); tvMealComposer({meal:b.getAttribute('data-mc-open')});
});
/* En «Mi dieta», los alimentos de marca llevan la marca en el nombre */
var tvDietAddFoodBase = tvDietAddFood;
tvDietAddFood = function(mealId, food){
  if(food && food.cat==="db" && food.brand) food = Object.assign({}, food, {name:food.name+" ("+food.brand+")"});
  return tvDietAddFoodBase(mealId, food);
};
/* Al cargar tus ajustes: el país que elegiste al registrarte pasa a tu perfil */
var tvProfilePrefillBase = tvProfilePrefill;
tvProfilePrefill = function(){ tvProfilePrefillBase(); setTimeout(tvCountryAdopt, 0); };
ICON_PATHS.history = '<path d="M3 12a9 9 0 1 0 2.64-6.36L3 8"/><path d="M3 3v5h5"/><path d="M12 7.5V12l3 2"/>';
ICON_PATHS.scale = '<rect x="3" y="3" width="18" height="18" rx="5"/><path d="M8 9.5a5 5 0 0 1 8 0"/><path d="M12 9.5 13.2 7.8"/>';

/* ---------- cálculos ---------- */
function tvDietItemNut(it){
  var g = +it.g||0, per = it.per||{};
  return {kcal:(+per.kcal||0)*g/100, p:(+per.p||0)*g/100, c:(+per.c||0)*g/100, f:(+per.f||0)*g/100};
}
function tvDietSum(items){
  return (items||[]).reduce(function(t, it){ var n = tvDietItemNut(it); t.kcal += n.kcal; t.p += n.p; t.c += n.c; t.f += n.f; return t; }, {kcal:0, p:0, c:0, f:0});
}
function tvDietMealTotals(m){ return tvDietSum(m.items); }
function tvDietTotals(diet){ var all = []; (diet.meals||[]).forEach(function(m){ all = all.concat(m.items||[]); }); return tvDietSum(all); }
// Reparto de las calorías entre proteína, hidratos y grasa, en % enteros que suman 100.
function tvDietSplit(t){
  var parts = [t.p*4, t.c*4, t.f*9], sum = parts[0]+parts[1]+parts[2];
  if(!(sum>0)) return {p:0, c:0, f:0};
  var raw = parts.map(function(v){ return v/sum*100; }), fl = raw.map(Math.floor), rest = 100 - fl[0] - fl[1] - fl[2];
  raw.map(function(v, i){ return {i:i, r:v-fl[i]}; }).sort(function(a, b){ return b.r-a.r; }).slice(0, rest).forEach(function(x){ fl[x.i]++; });
  return {p:fl[0], c:fl[1], f:fl[2]};
}
function tvDietNutLine(n){ return Math.round(n.kcal)+' kcal · P '+tvNum(n.p, 1)+' g · H '+tvNum(n.c, 1)+' g · G '+tvNum(n.f, 1)+' g'; }
function tvDietActive(){
  var id = state.nutriDietActive; if(!id || !tvPlanKeyAllowed("cuerpo/dieta")) return null;
  return (state.nutriDiets||[]).filter(function(d){ return d && d.id===id; })[0] || null;
}
function tvDietMealsWithFood(diet){ return (diet && diet.meals || []).filter(function(m){ return (m.items||[]).length; }); }
function tvDietPersist(){
  state.nutriDietsLocalAt = Date.now();
  var doc = JSON.parse(JSON.stringify({items:state.nutriDiets||[], active:state.nutriDietActive||null, ingredients:state.nutriIngredients||[], updatedAt:nowISO()}));
  if(state.db) uDoc("config/nutritionDiets").set(doc).catch(function(e){ console.error("nutritionDiets write failed", e); });
}
function tvDietBlank(){
  return {id:cid("diet"), name:"Mi dieta", meals:TV_MEAL_ORDER.map(function(k){ return {id:cid("dm"), meal:k, title:TV_MEAL_SHORT[k], items:[]}; }), createdAt:nowISO()};
}
function tvDietClone(d){ return JSON.parse(JSON.stringify(d)); }

/* ---------- tareas del día ---------- */
function tvDietDayStatus(d, diet){
  diet = diet || tvDietActive(); if(!diet) return null;
  var meals = tvDietMealsWithFood(diet); if(!meals.length) return null;
  var map = {};
  tvNutriDay(d).items.forEach(function(it){ if(it.dietId===diet.id && it.dietMeal) map[it.dietMeal] = true; });
  return {total:meals.length, done:meals.filter(function(m){ return map[m.id]; }).length, map:map, meals:meals};
}
function tvDietToggleMeal(d, mealId){
  var diet = tvDietActive(); if(!diet) return;
  var meal = (diet.meals||[]).filter(function(m){ return m.id===mealId; })[0]; if(!meal) return;
  var day = tvNutriDay(d);
  var had = day.items.some(function(it){ return it.dietId===diet.id && it.dietMeal===mealId; });
  if(had) day.items = day.items.filter(function(it){ return !(it.dietId===diet.id && it.dietMeal===mealId); });
  else {
    var t = tvDietMealTotals(meal);
    day.items.push({id:cid("food"), at:nowISO(), name:meal.title+' · '+diet.name, meal:TV_MEAL_SHORT[meal.meal] ? meal.meal : "snack",
      kcal:Math.round(t.kcal), p:Math.round(t.p), c:Math.round(t.c), f:Math.round(t.f), dietId:diet.id, dietMeal:mealId});
  }
  tvNutriSaveDay(d, day);
  var st = tvDietDayStatus(d, diet);
  if(!had && st && st.done===st.total){
    try{ gamAward("dieta_"+d, gamXpValue("dieta_cumplida"), "Dieta del día cumplida", "leaf"); }catch(e){}
    tvToast('¡Cumpliste tu dieta de '+tvDayLabel(d)+'!', 'ok');
  }
}
function tvDietAdherence(diet, endD, n){
  var out = [];
  for(var i=n-1; i>=0; i--){
    var k = addDaysISO(endD, -i), st = tvDietDayStatus(k, diet);
    out.push({d:k, pct:st ? Math.round(st.done/st.total*100) : 0, full:!!(st && st.done===st.total)});
  }
  return out;
}
function tvDietStreak(diet){
  var d = todayISO(), st = tvDietDayStatus(d, diet), n = 0;
  if(!(st && st.done===st.total)) d = addDaysISO(d, -1);
  for(var i=0; i<400; i++){ var s = tvDietDayStatus(d, diet); if(s && s.done===s.total){ n++; d = addDaysISO(d, -1); } else break; }
  return n;
}

/* ---------- «Hoy»: tu dieta como tareas ---------- */
// Sin dieta diaria: invitación a todo el ancho (va antes de la tarjeta del día).
function tvDietTodayCTAHTML(){
  if(!state.nutriDietsLoaded || tvDietDayStatus(state.selectedDate)) return '';
  return '<div class="card tv-diet-cta tv-span-all"><span class="tv-diet-cta-ic">'+iconSVG('utensils',22)+'</span>'+
    '<div><h2>Personaliza tu dieta</h2><p class="sub">Elige tus alimentos y cantidades: calculamos al momento calorías, proteína, hidratos y grasa, y cada comida se vuelve una tarea de tu día.</p></div>'+
    '<button type="button" class="btn primary" data-diet-personalize>'+iconSVG('edit',14)+'<span>Personalizar dieta</span>'+(tvPlanKeyAllowed("cuerpo/dieta") ? '' : '<span class="tv-lock-mini" title="Incluido en Pro">'+iconSVG('lock',10)+'</span>')+'</button></div>';
}
// Con dieta diaria: sus comidas como tareas del día (va junto a la tarjeta del día).
function tvDietTodayTasksHTML(){
  if(!state.nutriDietsLoaded) return '';
  var d = state.selectedDate, diet = tvDietActive(), st = diet ? tvDietDayStatus(d, diet) : null;
  if(!st) return '';
  var tot = tvDietTotals(diet), eaten = st.meals.filter(function(m){ return st.map[m.id]; }).reduce(function(a, m){ return a + tvDietMealTotals(m).kcal; }, 0);
  var pct = Math.round(st.done/st.total*100);
  return '<div class="card tv-diet-today'+(st.done===st.total ? ' is-done' : '')+'">'+
    '<div class="tv-chart-card-head"><div><h2>Tu dieta de '+(d===todayISO() ? 'hoy' : esc(fmtDateLong(d)))+'</h2>'+
      '<p class="sub">'+esc(diet.name)+' · '+Math.round(tot.kcal)+' kcal</p></div>'+
      '<button type="button" class="btn" data-diet-personalize>'+iconSVG('edit',14)+'<span>Personalizar dieta</span></button></div>'+
    '<div class="tv-diet-prog"><div class="tv-meter"><span style="--p:'+pct+'%"></span></div><span><b>'+st.done+' de '+st.total+'</b> comidas · '+Math.round(eaten)+' de '+Math.round(tot.kcal)+' kcal</span></div>'+
    '<ul class="tv-diet-tasks">'+st.meals.map(function(m){
      var on = !!st.map[m.id], t = tvDietMealTotals(m), names = (m.items||[]).map(function(it){ return it.name.replace(/\s*\(.*?\)\s*/g, ' ').trim(); });
      var sub = names.slice(0, 3).join(', ')+(names.length>3 ? ' y '+(names.length-3)+' más' : '');
      return '<li><button type="button" class="tv-diet-task'+(on ? ' is-done' : '')+'" data-diet-toggle="'+esc(m.id)+'" aria-pressed="'+on+'">'+
        '<span class="tv-diet-check" aria-hidden="true">'+iconSVG('check',13)+'</span>'+
        '<span class="tv-diet-task-main"><b>'+esc(m.title)+'</b><small>'+esc(sub)+'</small></span>'+
        '<span class="tv-diet-task-kcal">'+Math.round(t.kcal)+'<small> kcal</small></span></button></li>';
    }).join('')+'</ul>'+
    '<p class="tv-diet-hint">'+(st.done===st.total ? iconSVG('check',13)+'<span>¡Dieta cumplida! Ya cuenta en tus tareas de hoy.</span>' : iconSVG('info',13)+'<span>Marca cada comida al hacerla: se suma a tu registro y a tus tareas del día.</span>')+'</p>'+
  '</div>';
}

/* ---------- pestaña «Mi dieta» ---------- */
function tvDietSplitBarHTML(t){
  var sp = tvDietSplit(t);
  return '<div class="tv-diet-stack" role="img" aria-label="Reparto de calorías: proteína '+sp.p+' %, hidratos '+sp.c+' %, grasa '+sp.f+' %">'+
      '<span style="--w:'+sp.p+'%;background:'+TV_MACRO_COLOR.p+'"></span><span style="--w:'+sp.c+'%;background:'+TV_MACRO_COLOR.c+'"></span><span style="--w:'+sp.f+'%;background:'+TV_MACRO_COLOR.f+'"></span></div>';
}
// Resumen: total, % del objetivo y por cada macro gramos, % de las calorías y % del objetivo.
function tvDietSumHTML(diet){
  var t = tvDietTotals(diet), sp = tvDietSplit(t), tg = tvNutriTargets();
  var rows = [["p","Proteína"],["c","Hidratos"],["f","Grasa"]].map(function(x){
    var k = x[0], g = t[k], goal = tg ? tg[k] : 0, pg = goal ? Math.round(g/goal*100) : 0;
    return '<div class="tv-diet-mrow"><div class="tv-diet-mrow-top"><span><i style="background:'+TV_MACRO_COLOR[k]+'"></i>'+x[1]+'</span>'+
      '<b>'+tvNum(g, 0)+' g</b></div>'+
      '<div class="tv-diet-mrow-sub"><span><b>'+sp[k]+' %</b> de las calorías</span>'+(goal ? '<span>'+pg+' % de tu objetivo ('+goal+' g)</span>' : '')+'</div>'+
      (goal ? '<div class="tv-meter"><span style="--p:'+Math.min(100, pg)+'%;background:'+TV_MACRO_COLOR[k]+'"></span></div>' : '')+'</div>';
  }).join('');
  var kp = tg ? Math.round(t.kcal/tg.kcal*100) : 0;
  return '<div class="tv-diet-kcal"><b>'+Math.round(t.kcal)+'</b><span>kcal al día</span></div>'+
    (tg ? '<div class="tv-diet-goal"><div class="tv-meter"><span style="--p:'+Math.min(100, kp)+'%"></span></div><small><b>'+kp+' %</b> de tu objetivo de '+tg.kcal+' kcal'+(kp>110 ? ' · te pasas un poco' : (kp<85 && t.kcal>0 ? ' · te quedas corto' : ''))+'</small></div>'
        : '<p class="tv-diet-nogoal">'+iconSVG('target',13)+'<span>Calcula tus objetivos para ver qué % cubre tu dieta. <button type="button" class="tv-link" data-diet-profile>Calcular</button></span></p>')+
    '<div class="tv-diet-split"><div class="tv-diet-split-h">Reparto de las calorías</div>'+tvDietSplitBarHTML(t)+'</div>'+
    rows;
}
function tvDietMiniHTML(diet){
  var t = tvDietTotals(diet), sp = tvDietSplit(t);
  return '<b>'+Math.round(t.kcal)+' kcal</b><span><i style="background:'+TV_MACRO_COLOR.p+'"></i>P '+sp.p+' %</span><span><i style="background:'+TV_MACRO_COLOR.c+'"></i>H '+sp.c+' %</span><span><i style="background:'+TV_MACRO_COLOR.f+'"></i>G '+sp.f+' %</span>';
}
function tvDietMealLine(m, diet){
  var t = tvDietMealTotals(m), all = tvDietTotals(diet).kcal;
  return (m.items||[]).length ? tvDietNutLine(t)+(all>0 ? ' · '+Math.round(t.kcal/all*100)+' % del día' : '') : 'Sin alimentos todavía';
}
function tvDietItemLine(it){ return tvDietNutLine(tvDietItemNut(it)); }
function tvDietEditorHTML(draft){
  var activeChk = draft._activate!==false;
  var meals = draft.meals.map(function(m){
    var key = esc(m.id);
    return '<section class="card tv-diet-meal" data-diet-meal="'+key+'">'+
      '<header class="tv-diet-meal-head"><div><h3>'+esc(m.title)+'</h3><small data-diet-meal-tot="'+key+'">'+esc(tvDietMealLine(m, draft))+'</small></div>'+
        (draft.meals.length>1 ? '<button type="button" class="tv-iconbtn" data-diet-delmeal="'+key+'" aria-label="Quitar '+esc(m.title)+'">'+iconSVG('close',14)+'</button>' : '')+'</header>'+
      ((m.items||[]).length ? '<ul class="tv-diet-items">'+m.items.map(function(it){
        var rk = key+'|'+esc(it.id), useU = it.unit==="u" && it.ug;
        return '<li class="tv-diet-item" data-diet-row="'+rk+'">'+
          '<div class="tv-diet-item-name"><b>'+esc(it.name)+'</b><small data-diet-cell="'+rk+'">'+esc(tvDietItemLine(it))+'</small></div>'+
          '<div class="tv-diet-item-qty">'+
            '<input type="text" inputmode="decimal" autocomplete="off" value="'+esc(tvNum(useU ? it.qty : it.g, 1))+'" data-diet-qty="'+rk+'" aria-label="Cantidad de '+esc(it.name)+'">'+
            (it.ug ? '<select data-diet-unit="'+rk+'" aria-label="Unidad de '+esc(it.name)+'"><option value="g"'+(useU ? '' : ' selected')+'>g</option><option value="u"'+(useU ? ' selected' : '')+'>'+esc(tvUnitLabel(it.u, it.ug))+'</option></select>'
                   : '<span class="tv-diet-unit">g</span>')+
          '</div>'+
          '<button type="button" class="tv-iconbtn" data-diet-del="'+rk+'" aria-label="Quitar '+esc(it.name)+'">'+iconSVG('trash',14)+'</button>'+
        '</li>';
      }).join('')+'</ul>' : '<p class="tv-diet-empty-meal">Busca y añade los alimentos de '+esc(m.title.toLowerCase())+'.</p>')+
      '<div class="tv-diet-add" data-diet-add="'+key+'">'+
        '<label class="tv-diet-search">'+iconSVG('search',15)+
          '<input type="search" data-diet-search="'+key+'" placeholder="Añadir alimento: arroz, huevo, pollo…" autocomplete="off" role="combobox" aria-autocomplete="list" aria-expanded="false" aria-controls="tv-diet-res-'+key+'" aria-label="Buscar alimento para '+esc(m.title)+'"></label>'+
        '<ul class="tv-diet-results" id="tv-diet-res-'+key+'" role="listbox" hidden></ul>'+
      '</div>'+
    '</section>';
  }).join('');
  return '<div class="tv-diet-editor tv-span-all">'+
    '<div class="tv-diet-ed-main">'+
      '<div class="card tv-diet-ed-head">'+
        '<span class="tv-cv-eyebrow">Personalizar dieta</span>'+
        '<input class="tv-diet-name" data-diet-name value="'+esc(draft.name||"")+'" maxlength="60" aria-label="Nombre de la dieta" placeholder="Nombre de tu dieta">'+
        '<p class="sub">Busca cada alimento y ajusta la cantidad. Las calorías, la proteína, los hidratos y la grasa se calculan solos.</p>'+
      '</div>'+
      meals+
      '<button type="button" class="btn tv-diet-addmeal" data-diet-addmeal>'+iconSVG('plus',14)+'<span>Añadir otra comida</span></button>'+
    '</div>'+
    '<aside class="tv-diet-ed-side">'+
      '<div class="card tv-diet-sum"><h3>Total de tu dieta</h3><div data-diet-sum>'+tvDietSumHTML(draft)+'</div></div>'+
      '<label class="tv-diet-activate"><input type="checkbox" class="checkbox" data-diet-activate-chk'+(activeChk ? ' checked' : '')+'><span>Usarla como mi dieta diaria: cada comida será una tarea en «Hoy».</span></label>'+
      '<p class="tv-co-error" data-diet-err role="alert"></p>'+
      '<div class="tv-diet-ed-actions"><button type="button" class="btn ghost" data-diet-cancel>Cancelar</button><button type="button" class="btn primary" data-diet-save>'+iconSVG('check',15)+'<span>Guardar dieta</span></button></div>'+
      '<p class="tv-body-note">'+iconSVG('info',13)+'<span>Valores aproximados por 100 g (USDA FoodData Central y tabla de alimentos colombianos del ICBF). Cambian según la marca y la preparación. Si un alimento no está, créalo con los datos de su etiqueta.</span></p>'+
    '</aside>'+
    '<div class="tv-diet-mini" data-diet-mini aria-hidden="true">'+tvDietMiniHTML(draft)+'</div>'+
  '</div>';
}
function tvDietViewHTML(diet){
  var t = tvDietTotals(diet), isActive = state.nutriDietActive===diet.id, others = (state.nutriDiets||[]).filter(function(d){ return d.id!==diet.id; });
  var html = '<div class="card tv-diet-view tv-span-all">'+
    '<div class="tv-diet-view-head"><div>'+
      '<span class="tv-diet-badge'+(isActive ? ' is-on' : '')+'">'+iconSVG(isActive ? 'check' : 'calendar',12)+(isActive ? 'Tu dieta diaria · tareas en «Hoy»' : 'Guardada')+'</span>'+
      '<h2>'+esc(diet.name)+'</h2></div>'+
      '<div class="tv-diet-view-actions">'+
        '<button type="button" class="btn primary" data-diet-edit="'+esc(diet.id)+'">'+iconSVG('edit',14)+'<span>Personalizar</span></button>'+
        (isActive ? '<button type="button" class="btn" data-diet-deactivate>'+iconSVG('close',14)+'<span>Dejar de usar</span></button>'
                  : '<button type="button" class="btn" data-diet-activate="'+esc(diet.id)+'">'+iconSVG('check',14)+'<span>Usar como mi dieta</span></button>')+
        '<button type="button" class="tv-iconbtn" data-diet-dup="'+esc(diet.id)+'" aria-label="Duplicar dieta" title="Duplicar">'+iconSVG('layers',14)+'</button>'+
        '<button type="button" class="tv-iconbtn danger" data-diet-delete="'+esc(diet.id)+'" aria-label="Eliminar dieta" title="Eliminar">'+iconSVG('trash',14)+'</button>'+
      '</div></div>'+
    '<div class="tv-diet-view-body">'+tvDonutHTML(tvMacroParts(t), Math.round(t.kcal), 'kcal', 'diet-'+diet.id)+'<div class="tv-diet-view-sum">'+tvDietSumHTML(diet)+'</div></div>'+
  '</div>';
  html += diet.meals.filter(function(m){ return (m.items||[]).length; }).map(function(m){
    var mt = tvDietMealTotals(m);
    return '<div class="card tv-diet-mealview"><div class="tv-meal-head"><span>'+esc(m.title)+'</span><b>'+Math.round(mt.kcal)+' kcal</b></div>'+
      '<ul class="tv-food-list">'+m.items.map(function(it){
        var n = tvDietItemNut(it), q = (it.unit==="u" && it.ug) ? tvNum(it.qty, 1)+' × '+tvUnitLabel(it.u || 'unidad', it.ug)+(+it.qty!==1 ? ' = '+tvNum(it.g, 0)+' g' : '') : tvNum(it.g, 0)+' g';
        return '<li><div class="tv-food-main"><b>'+esc(it.name)+'</b><small>'+esc(q)+' · P '+tvNum(n.p, 1)+' g · H '+tvNum(n.c, 1)+' g · G '+tvNum(n.f, 1)+' g</small></div><span class="tv-food-kcal">'+Math.round(n.kcal)+'<small> kcal</small></span></li>';
      }).join('')+'</ul>'+
      '<p class="tv-diet-mealview-foot">'+esc(tvDietMealLine(m, diet))+'</p></div>';
  }).join('');
  if(isActive){
    var adh = tvDietAdherence(diet, state.selectedDate, 7), full = adh.filter(function(x){ return x.full; }).length, streak = tvDietStreak(diet);
    html += '<div class="card tv-diet-adh"><div class="tv-chart-card-head"><div><h2>Cómo la vas cumpliendo</h2><p class="sub">Comidas de tu dieta marcadas en los últimos 7 días</p></div></div>'+
      '<div class="tv-diet-adh-bars">'+adh.map(function(x){
        var dt = parseISO(x.d);
        return '<div class="tv-diet-adh-day'+(x.full ? ' is-full' : '')+(x.d===state.selectedDate ? ' is-sel' : '')+'" title="'+esc(fmtDateLong(x.d))+': '+x.pct+' %"><span class="tv-diet-adh-col"><i style="--h:'+Math.max(x.pct, 4)+'%"></i></span><small>'+"DLMXJVS".charAt(dt.getDay())+'</small></div>';
      }).join('')+'</div>'+
      '<div class="tv-nutri-mini"><div><b class="tv-count">'+full+'</b><span>días cumplidos de 7</span></div><div><b class="tv-count">'+streak+'</b><span>racha actual</span></div><div><b class="tv-count">'+tvDietMealsWithFood(diet).length+'</b><span>comidas al día</span></div></div>'+
    '</div>';
  }
  if(others.length){
    html += '<div class="card tv-diet-others"><h2>Tus otras dietas</h2><ul>'+others.map(function(d){
      var ot = tvDietTotals(d);
      return '<li><div><b>'+esc(d.name)+'</b><small>'+Math.round(ot.kcal)+' kcal · '+tvDietMealsWithFood(d).length+' comidas'+(state.nutriDietActive===d.id ? ' · diaria' : '')+'</small></div><button type="button" class="btn" data-diet-view="'+esc(d.id)+'">Ver</button></li>';
    }).join('')+'</ul><button type="button" class="btn ghost" data-diet-new>'+iconSVG('plus',14)+'<span>Crear otra dieta</span></button></div>';
  } else {
    html += '<div class="card tv-diet-others"><h2>¿Otra para días distintos?</h2><p class="sub">Puedes guardar varias dietas (por ejemplo, días de entreno y de descanso) y elegir cuál usar cada temporada.</p><button type="button" class="btn" data-diet-new>'+iconSVG('plus',14)+'<span>Crear otra dieta</span></button></div>';
  }
  return html;
}
function tvNutriDietHTML(){
  if(!state.nutriDietsLoaded){
    var el = state.subscribeStartedAt ? (Date.now()-state.subscribeStartedAt) : 0;
    return loadingOrStuckCard("Mi dieta", el<=10000);
  }
  if(state.dietDraft) return tvDietEditorHTML(state.dietDraft);
  var diets = state.nutriDiets||[];
  if(!diets.length){
    return '<div class="card tv-diet-empty tv-span-all">'+
      '<span class="tv-diet-cta-ic">'+iconSVG('utensils',24)+'</span>'+
      '<h2>Arma tu propia dieta</h2>'+
      '<p class="sub">Elige tus alimentos y cuánto comes de cada uno. Calculamos al momento las calorías, la proteína, los hidratos y la grasa, y el porcentaje de tu objetivo.</p>'+
      '<ol class="tv-diet-steps"><li><b>Añade alimentos</b> a cada comida: desayuno, comida, merienda y cena.</li><li><b>Ajusta las cantidades</b> en gramos o en unidades.</li><li><b>Guárdala</b> y márcala cada día: cada comida es una tarea.</li></ol>'+
      '<button type="button" class="btn primary" data-diet-new>'+iconSVG('edit',15)+'<span>Personalizar dieta</span></button>'+
    '</div>';
  }
  var cur = diets.filter(function(d){ return d.id===state.dietViewId; })[0] || tvDietActive() || diets[0];
  return tvDietViewHTML(cur);
}

/* ---------- editor: acciones ---------- */
function tvDietDraftFind(rk){
  var p = String(rk||"").split("|"), d = state.dietDraft; if(!d) return {};
  var m = d.meals.filter(function(x){ return x.id===p[0]; })[0];
  var it = m && p[1] ? (m.items||[]).filter(function(x){ return x.id===p[1]; })[0] : null;
  return {draft:d, meal:m, item:it};
}
function tvDietLive(rk){
  var r = tvDietDraftFind(rk); if(!r.meal) return;
  if(r.item){ var cell = document.querySelector('[data-diet-cell="'+rk+'"]'); if(cell) cell.textContent = tvDietItemLine(r.item); }
  r.draft.meals.forEach(function(m){ var mt = document.querySelector('[data-diet-meal-tot="'+m.id+'"]'); if(mt) mt.textContent = tvDietMealLine(m, r.draft); });
  var sum = document.querySelector('[data-diet-sum]'); if(sum) sum.innerHTML = tvDietSumHTML(r.draft);
  var mini = document.querySelector('[data-diet-mini]'); if(mini) mini.innerHTML = tvDietMiniHTML(r.draft);
  state.dietDirty = true;
}
function tvDietAddFood(mealId, food){
  var r = tvDietDraftFind(mealId); if(!r.meal) return;
  var useU = !!(food.u && food.ug);
  var it = {id:cid("di"), food:food.id, name:food.name, per:{kcal:+food.kcal||0, p:+food.p||0, c:+food.c||0, f:+food.f||0}, unit:useU ? "u" : "g", qty:useU ? 1 : 100, g:useU ? food.ug : 100, u:food.u||"", ug:+food.ug||0};
  r.meal.items = r.meal.items || []; r.meal.items.push(it);
  state.dietDirty = true; state.dietFocus = "qty:"+mealId+"|"+it.id;
  renderAlimentacion();
}
function tvDietRerender(focus){ state.dietFocus = focus || null; renderAlimentacion(); }
function tvDietAfterRender(){
  var f = state.dietFocus; state.dietFocus = null;
  if(!f) return;
  var sel = f.indexOf("qty:")===0 ? '[data-diet-qty="'+f.slice(4)+'"]' : (f.indexOf("search:")===0 ? '[data-diet-search="'+f.slice(7)+'"]' : null);
  var el = sel && document.querySelector(sel);
  if(el) try{ el.focus({preventScroll:false}); if(el.select) el.select(); }catch(e){}
}
function tvDietSearchRender(input){
  var mealId = input.getAttribute('data-diet-search'), box = document.getElementById('tv-diet-res-'+mealId); if(!box) return;
  var q = input.value.trim();
  if(!q){ box.hidden = true; box.innerHTML = ''; input.setAttribute('aria-expanded', 'false'); input.removeAttribute('aria-activedescendant'); return; }
  var res = tvFoodSearch(q, 8);
  box.innerHTML = res.map(function(f, i){
    return '<li role="option" id="tv-diet-opt-'+esc(mealId)+'-'+i+'" class="tv-diet-res'+(i===0 ? ' is-active' : '')+'" data-diet-pick="'+esc(mealId)+'|'+esc(f.id)+'" aria-selected="'+(i===0)+'">'+
      '<span class="tv-diet-res-name"><b>'+esc(f.name)+'</b><small>'+esc(tvFoodCatLabel(f))+(f.u && f.ug ? ' · '+esc(tvUnitLabel(f.u, f.ug)) : '')+'</small></span>'+
      '<span class="tv-diet-res-nut"><b>'+Math.round(f.kcal)+' kcal</b><small>P '+tvNum(f.p, 1)+' · H '+tvNum(f.c, 1)+' · G '+tvNum(f.f, 1)+' · por 100 g</small></span></li>';
  }).join('')+
    '<li role="option" id="tv-diet-opt-'+esc(mealId)+'-new" class="tv-diet-res is-create'+(res.length ? '' : ' is-active')+'" data-diet-create="'+esc(mealId)+'" aria-selected="'+(!res.length)+'">'+iconSVG('plus',14)+'<span>'+(res.length ? 'No está: crear «'+esc(q)+'»' : 'No lo encontramos: crear «'+esc(q)+'» con los datos de su etiqueta')+'</span></li>';
  box.hidden = false; input.setAttribute('aria-expanded', 'true');
  var act = box.querySelector('.is-active'); if(act) input.setAttribute('aria-activedescendant', act.id);
}
function tvDietCloseResults(except){
  $all('.tv-diet-results').forEach(function(b){ if(b!==except && !b.hidden){ b.hidden = true; var inp = document.querySelector('[data-diet-search="'+b.id.replace('tv-diet-res-', '')+'"]'); if(inp){ inp.setAttribute('aria-expanded', 'false'); inp.removeAttribute('aria-activedescendant'); } } });
}
function tvDietCreateFood(mealId, preset){
  var card = tvModalOpen('<form class="tv-aform" id="tv-food-new" novalidate><h2 id="tv-modal-title">Nuevo ingrediente</h2>'+
    '<p class="sub">Copia los valores por 100 g de la etiqueta o de una tabla de alimentos. Quedará guardado en «Mis ingredientes».</p><div class="tv-agrid">'+
    tvAdminField('Nombre', '<input name="name" maxlength="60" required value="'+esc(preset||'')+'">', '', true)+
    tvAdminField('Calorías (kcal por 100 g)', '<input name="kcal" inputmode="decimal" autocomplete="off" required>')+
    tvAdminField('Proteína (g por 100 g)', '<input name="p" inputmode="decimal" autocomplete="off" placeholder="0">')+
    tvAdminField('Hidratos (g por 100 g)', '<input name="c" inputmode="decimal" autocomplete="off" placeholder="0">')+
    tvAdminField('Grasa (g por 100 g)', '<input name="f" inputmode="decimal" autocomplete="off" placeholder="0">')+
    tvAdminField('Unidad (opcional)', '<input name="u" maxlength="30" placeholder="Ej.: unidad, tajada, vaso">')+
    tvAdminField('Gramos por unidad', '<input name="ug" inputmode="decimal" autocomplete="off" placeholder="Ej.: 30">')+
    '</div><p class="tv-co-error" id="tv-food-new-err" role="alert"></p>'+
    '<div class="tv-aform-foot"><button type="button" class="btn ghost" data-tv-modal-close>Cancelar</button><button type="submit" class="btn primary">'+iconSVG('check',15)+'<span>Guardar y añadir</span></button></div></form>');
  var form = card.querySelector('#tv-food-new');
  form.addEventListener('submit', function(e){
    e.preventDefault();
    var fd = new FormData(form), err = card.querySelector('#tv-food-new-err');
    var name = String(fd.get('name')||'').trim(), kraw = String(fd.get('kcal')||'').trim();
    var v = {kcal:tvDietNum(kraw), p:tvDietNum(fd.get('p')), c:tvDietNum(fd.get('c')), f:tvDietNum(fd.get('f'))};
    var u = String(fd.get('u')||'').trim(), ug = tvDietNum(fd.get('ug'));
    if(!name){ err.textContent = 'Escribe el nombre del ingrediente.'; return; }
    if(kraw==='' || !(v.kcal>=0 && v.kcal<=900)){ err.textContent = 'Las calorías van de 0 a 900 por 100 g.'; return; }
    if([v.p, v.c, v.f].some(function(x){ return x<0 || x>100; }) || v.p+v.c+v.f > 100.5){ err.textContent = 'Proteína, hidratos y grasa no pueden sumar más de 100 g por cada 100 g.'; return; }
    if(u && !(ug>0 && ug<=3000)){ err.textContent = 'Indica cuántos gramos pesa una '+u+'.'; return; }
    var ing = {id:cid("ing"), name:name, kcal:Math.round(v.kcal*10)/10, p:Math.round(v.p*10)/10, c:Math.round(v.c*10)/10, f:Math.round(v.f*10)/10, u:u, ug:u ? Math.round(ug*10)/10 : 0};
    state.nutriIngredients = (state.nutriIngredients||[]).concat([ing]);
    tvDietPersist();
    tvModalClose(); tvToast('Ingrediente guardado: '+name, 'ok');
    tvDietAddFood(mealId, ing);
  });
}
function tvDietAddMealDialog(){
  var card = tvModalOpen('<form class="tv-aform" id="tv-diet-meal-new" novalidate><h2 id="tv-modal-title">Añadir otra comida</h2><div class="tv-agrid">'+
    tvAdminField('Nombre', '<input name="title" maxlength="40" required placeholder="Ej.: Antes de entrenar">', '', true)+
    tvAdminField('Momento del día', '<select name="meal">'+TV_MEAL_ORDER.map(function(k){ return '<option value="'+k+'"'+(k==="snack" ? ' selected' : '')+'>'+TV_MEAL_SHORT[k]+'</option>'; }).join('')+'</select>', 'Para agruparla en tu registro del día.')+
    '</div><p class="tv-co-error" id="tv-diet-meal-err" role="alert"></p>'+
    '<div class="tv-aform-foot"><button type="button" class="btn ghost" data-tv-modal-close>Cancelar</button><button type="submit" class="btn primary">'+iconSVG('plus',15)+'<span>Añadir</span></button></div></form>');
  var form = card.querySelector('#tv-diet-meal-new');
  form.addEventListener('submit', function(e){
    e.preventDefault();
    var fd = new FormData(form), title = String(fd.get('title')||'').trim();
    if(!title){ card.querySelector('#tv-diet-meal-err').textContent = 'Ponle un nombre a la comida.'; return; }
    var m = {id:cid("dm"), meal:fd.get('meal')||"snack", title:title, items:[]};
    state.dietDraft.meals.push(m); state.dietDirty = true;
    tvModalClose(); tvDietRerender("search:"+m.id);
  });
}
function tvDietSave(){
  var d = state.dietDraft; if(!d) return;
  var err = document.querySelector('[data-diet-err]');
  var name = (d.name||"").trim() || "Mi dieta";
  if(!d.meals.some(function(m){ return (m.items||[]).length; })){ if(err) err.textContent = 'Añade al menos un alimento antes de guardar.'; return; }
  var clean = tvDietClone(d); delete clean._activate; clean.name = name; clean.updatedAt = nowISO();
  clean.meals.forEach(function(m){ (m.items||[]).forEach(function(it){ it.g = Math.round((+it.g||0)*10)/10; it.qty = Math.round((+it.qty||0)*100)/100; }); });
  var list = (state.nutriDiets||[]).filter(function(x){ return x.id!==clean.id; });
  var idx = (state.nutriDiets||[]).map(function(x){ return x.id; }).indexOf(clean.id);
  if(idx>=0) list.splice(idx, 0, clean); else list.push(clean);
  state.nutriDiets = list;
  if(d._activate!==false) state.nutriDietActive = clean.id;
  else if(state.nutriDietActive===clean.id) state.nutriDietActive = null;
  state.dietViewId = clean.id; state.dietDraft = null; state.dietDirty = false;
  tvDietPersist();
  tvToast(state.nutriDietActive===clean.id ? 'Dieta guardada. Ya está en tus tareas de «Hoy».' : 'Dieta guardada.', 'ok');
  window.scrollTo(0, 0); renderAlimentacion();
}
function tvDietGoPersonalize(){
  state.nutriSubtab = "dieta";
  if(!state.dietDraft && state.nutriDietsLoaded && tvPlanKeyAllowed("cuerpo/dieta")){
    var act = tvDietActive();
    if(act){ var c = tvDietClone(act); c._activate = true; state.dietDraft = c; }
    else if(!(state.nutriDiets||[]).length) state.dietDraft = tvDietBlank();
  }
  state.dietDirty = false;
  window.scrollTo(0, 0); renderAlimentacion();
}
// Clics, escritura y teclado del editor y de las tarjetas de la dieta (delegados: sobreviven a los repintados parciales).
document.addEventListener('click', function(e){
  var t = e.target && e.target.closest ? e.target : null; if(!t) return;
  if(!t.closest('.tv-diet-add')) tvDietCloseResults(null);
  var b;
  if((b = t.closest('[data-diet-personalize]'))){ e.preventDefault(); tvDietGoPersonalize(); return; }
  if((b = t.closest('[data-diet-toggle]'))){ e.preventDefault(); tvDietToggleMeal(state.selectedDate, b.getAttribute('data-diet-toggle')); renderAlimentacion(); return; }
  if((b = t.closest('[data-diet-profile]'))){ e.preventDefault(); tvNutriProfileEditor(); return; }
  if((b = t.closest('[data-diet-new]'))){ e.preventDefault(); var nd = tvDietBlank(); nd._activate = !(state.nutriDiets||[]).length || !tvDietActive(); if((state.nutriDiets||[]).length) nd.name = "Dieta "+((state.nutriDiets||[]).length+1); state.dietDraft = nd; state.dietDirty = false; window.scrollTo(0, 0); renderAlimentacion(); return; }
  if((b = t.closest('[data-diet-edit]'))){ e.preventDefault(); var src = (state.nutriDiets||[]).filter(function(x){ return x.id===b.getAttribute('data-diet-edit'); })[0]; if(src){ var c = tvDietClone(src); c._activate = state.nutriDietActive===src.id; state.dietDraft = c; state.dietDirty = false; window.scrollTo(0, 0); renderAlimentacion(); } return; }
  if((b = t.closest('[data-diet-view]'))){ e.preventDefault(); state.dietViewId = b.getAttribute('data-diet-view'); window.scrollTo(0, 0); renderAlimentacion(); return; }
  if((b = t.closest('[data-diet-activate]'))){ e.preventDefault(); state.nutriDietActive = b.getAttribute('data-diet-activate'); tvDietPersist(); tvToast('Ahora es tu dieta diaria: la verás en «Hoy».', 'ok'); renderAlimentacion(); return; }
  if((b = t.closest('[data-diet-deactivate]'))){ e.preventDefault(); state.nutriDietActive = null; tvDietPersist(); tvToast('Ya no es tu dieta diaria. Queda guardada.', 'ok'); renderAlimentacion(); return; }
  if((b = t.closest('[data-diet-dup]'))){ e.preventDefault(); var s0 = (state.nutriDiets||[]).filter(function(x){ return x.id===b.getAttribute('data-diet-dup'); })[0]; if(!s0) return;
    var cp = tvDietClone(s0); cp.id = cid("diet"); cp.name = s0.name+" (copia)"; cp.createdAt = nowISO(); cp.meals.forEach(function(m){ m.id = cid("dm"); (m.items||[]).forEach(function(it){ it.id = cid("di"); }); });
    state.nutriDiets = (state.nutriDiets||[]).concat([cp]); state.dietViewId = cp.id; tvDietPersist(); tvToast('Dieta duplicada.', 'ok'); renderAlimentacion(); return; }
  if((b = t.closest('[data-diet-delete]'))){ e.preventDefault(); var delId = b.getAttribute('data-diet-delete');
    armDangerButton(b, '¿Eliminar?', function(){ state.nutriDiets = (state.nutriDiets||[]).filter(function(x){ return x.id!==delId; }); if(state.nutriDietActive===delId) state.nutriDietActive = null; state.dietViewId = null; tvDietPersist(); tvToast('Dieta eliminada.', 'ok'); renderAlimentacion(); }); return; }
  if(!state.dietDraft) return;
  if((b = t.closest('[data-diet-pick]'))){ e.preventDefault(); var pp = b.getAttribute('data-diet-pick').split('|'), food = tvFoodById(pp[1]); if(food) tvDietAddFood(pp[0], food); return; }
  if((b = t.closest('[data-diet-create]'))){ e.preventDefault(); var mid = b.getAttribute('data-diet-create'), inp = document.querySelector('[data-diet-search="'+mid+'"]'); tvDietCloseResults(null); tvDietCreateFood(mid, inp ? inp.value.trim() : ''); return; }
  if((b = t.closest('[data-diet-del]'))){ e.preventDefault(); var r = tvDietDraftFind(b.getAttribute('data-diet-del')); if(r.meal && r.item){ r.meal.items = r.meal.items.filter(function(x){ return x !== r.item; }); state.dietDirty = true; tvDietRerender(); } return; }
  if((b = t.closest('[data-diet-delmeal]'))){ e.preventDefault(); var mr = tvDietDraftFind(b.getAttribute('data-diet-delmeal')); if(!mr.meal) return;
    var doDel = function(){ state.dietDraft.meals = state.dietDraft.meals.filter(function(x){ return x !== mr.meal; }); state.dietDirty = true; tvDietRerender(); };
    if((mr.meal.items||[]).length) armDangerButton(b, '¿Quitar?', doDel); else doDel(); return; }
  if((b = t.closest('[data-diet-addmeal]'))){ e.preventDefault(); tvDietAddMealDialog(); return; }
  if((b = t.closest('[data-diet-save]'))){ e.preventDefault(); tvDietSave(); return; }
  if((b = t.closest('[data-diet-cancel]'))){ e.preventDefault();
    var leave = function(){ state.dietDraft = null; state.dietDirty = false; window.scrollTo(0, 0); renderAlimentacion(); };
    if(state.dietDirty) armDangerButton(b, '¿Descartar cambios?', leave); else leave(); return; }
});
document.addEventListener('input', function(e){
  var t = e.target; if(!t || !t.getAttribute || !state.dietDraft) return;
  if(t.hasAttribute('data-diet-search')){ tvDietSearchRender(t); return; }
  if(t.hasAttribute('data-diet-name')){ state.dietDraft.name = t.value; state.dietDirty = true; return; }
  if(t.hasAttribute('data-diet-qty')){
    var rk = t.getAttribute('data-diet-qty'), r = tvDietDraftFind(rk); if(!r.item) return;
    var v = Math.max(0, tvDietNum(t.value)), useU = r.item.unit==="u" && r.item.ug;
    if(useU){ v = Math.min(v, 100); r.item.qty = v; r.item.g = v*r.item.ug; } else { v = Math.min(v, 5000); r.item.qty = v; r.item.g = v; }
    tvDietLive(rk); return;
  }
});
document.addEventListener('change', function(e){
  var t = e.target; if(!t || !t.getAttribute || !state.dietDraft) return;
  if(t.hasAttribute('data-diet-unit')){
    var rk = t.getAttribute('data-diet-unit'), r = tvDietDraftFind(rk); if(!r.item) return;
    if(t.value==="u" && r.item.ug){ r.item.unit = "u"; r.item.qty = Math.max(0.5, Math.round(r.item.g/r.item.ug*2)/2); r.item.g = r.item.qty*r.item.ug; }
    else { r.item.unit = "g"; r.item.qty = Math.round(r.item.g); r.item.g = r.item.qty; }
    state.dietDirty = true; tvDietRerender("qty:"+rk); return;
  }
  if(t.hasAttribute('data-diet-activate-chk')){ state.dietDraft._activate = !!t.checked; state.dietDirty = true; }
});
document.addEventListener('keydown', function(e){
  var t = e.target; if(!t || !t.getAttribute || !t.hasAttribute('data-diet-search')) return;
  var box = document.getElementById('tv-diet-res-'+t.getAttribute('data-diet-search')); if(!box) return;
  var opts = $all('[role="option"]', box), cur = opts.findIndex(function(o){ return o.classList.contains('is-active'); });
  if(e.key==="ArrowDown" || e.key==="ArrowUp"){
    if(box.hidden || !opts.length) return; e.preventDefault();
    var nx = e.key==="ArrowDown" ? Math.min(opts.length-1, cur+1) : Math.max(0, cur-1);
    opts.forEach(function(o, i){ o.classList.toggle('is-active', i===nx); o.setAttribute('aria-selected', i===nx ? 'true' : 'false'); });
    t.setAttribute('aria-activedescendant', opts[nx].id); opts[nx].scrollIntoView({block:"nearest"});
  } else if(e.key==="Enter"){
    if(box.hidden || !opts.length) return; e.preventDefault();
    (opts[cur>=0 ? cur : 0]).click();
  } else if(e.key==="Escape"){
    if(!box.hidden){ e.preventDefault(); e.stopPropagation(); tvDietCloseResults(null); }
  }
}, true);

/* =====================================================================
   Teléfono del coach: un móvil que vive escondido en el borde de la pantalla y se
   enciende cuando llega un aviso. Mensajes de texto con consejos, tus tareas del día,
   tus metas y recordatorios. Usa la IA si está disponible (Claude o la clave del
   servidor); si no, responde con tus datos reales y reglas sencillas.
   ===================================================================== */
TV_EXTRA_ACCESS_ITEMS.push({key:"coach", label:"Asistente (teléfono con mensajes)", group:"General"});
ICON_PATHS.arrowUp = '<path d="M12 19V5M5.5 11.5 12 5l6.5 6.5"/>';

var TV_COACH_NAME = "Coach The Value";
var TV_COACH_MARK = "data:image/svg+xml,"+encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><defs><mask id="m"><rect width="64" height="64" fill="#fff"/><circle cx="32" cy="32" r="10.8" fill="#000"/></mask></defs><g fill="#fff"><g mask="url(#m)"><rect x="3.4" y="3.4" width="27.6" height="27.6" rx="4.6"/><rect x="33" y="3.4" width="27.6" height="27.6" rx="4.6"/><rect x="3.4" y="33" width="27.6" height="27.6" rx="4.6"/><rect x="33" y="33" width="27.6" height="27.6" rx="4.6"/></g><circle cx="32" cy="32" r="8.6"/></g></svg>');
var TV_COACH_QUICK = [
  {l:"¿Qué me falta hoy?"}, {l:"Dame un consejo"}, {l:"Mis metas"}, {l:"Recuérdame…", fill:"Recuérdame "},
  {l:"¿Qué entreno hoy?"}, {l:"¿Qué como?"}, {l:"Agua"}, {l:"Mis recordatorios"}
];
var TV_COACH_HABIT_GO = {abundancia:"diario:abundancia", gratitud:"diario:gratitud", creencias:"diario:creencias", visualizacion:"diario:visualizacion",
  fisico:"cuerpo:fisico", alimentacion:"cuerpo:alimentacion", sueno:"cuerpo:sueno", journal:"journal:escribir"};
var TV_MEAL_VERB = {desayuno:"desayunar", almuerzo:"comer", snack:"merendar", cena:"cenar"};
var TV_COACH_TIPS = {
  general:[
    "Regla de los dos minutos: si una práctica te da pereza, comprométete solo a empezarla durante dos minutos. Lo difícil es arrancar.",
    "Ata un hábito nuevo a uno que ya tienes: «después del café, leo mis afirmaciones».",
    "Nunca falles dos días seguidos. Fallar uno es humano; dos empieza a ser costumbre.",
    "Prepara el entorno: deja a la vista lo que quieres hacer (la libreta, las zapatillas) y aparta lo que te distrae.",
    "Celebra cada pequeño avance. El cerebro repite lo que le hace sentir bien.",
    "Divide tus metas grandes en pasos de una semana. ¿Cuál es el siguiente paso pequeño?",
    "Piensa en quién quieres ser: «soy una persona que cuida su cuerpo» empuja más que «tengo que entrenar».",
    "Elige la práctica más corta de las que te quedan y hazla ahora. La motivación llega después de empezar."
  ],
  sleep:[
    "Intenta dormir entre 7 y 9 horas y acostarte a la misma hora, también el fin de semana.",
    "Deja las pantallas 30 minutos antes de dormir y baja la luz de casa: te ayuda a conciliar el sueño."
  ],
  move:[
    "Moverse un poco también cuenta: 10 minutos de caminata después de comer ya suman.",
    "Si hoy vas justo de tiempo, haz 15 minutos de movilidad. Algo es mucho más que nada."
  ],
  stress:[
    "Prueba la respiración 4-7-8: inspira 4 segundos, aguanta 7 y suelta el aire en 8. Repite cuatro veces.",
    "Cuando la cabeza va a mil, escribe lo que te preocupa en Mi diario. Ponerlo en palabras ayuda a ordenarlo."
  ],
  mood:[
    "Siento que hoy cueste. Está bien tener días así. ¿Qué tal algo muy pequeño: escribir una cosa por la que estés agradecido? Si el malestar dura o pesa mucho, hablarlo con alguien de confianza o con un profesional ayuda."
  ]
};
var tvCoach = {open:false, typing:false, pending:null, timer:null, bannerTimer:null, bootAt:0, queue:Promise.resolve(), ai:null, events:[], prevFocus:null};

/* ---------- Datos: conversación y recordatorios (privados por persona) ---------- */
function tvCoachT(){
  var t = state.coachThread; if(!t || typeof t!=="object") t = state.coachThread = {};
  if(!Array.isArray(t.messages)) t.messages = [];
  if(!t.nudges || typeof t.nudges!=="object") t.nudges = {};
  return t;
}
function tvCoachR(){
  var r = state.coachReminders; if(!r || typeof r!=="object") r = state.coachReminders = {};
  if(!Array.isArray(r.items)) r.items = [];
  return r;
}
var tvCoachSaveT = null, tvCoachRemSaveT = null;
function tvCoachSave(){
  state.coachLocalAt = Date.now();
  clearTimeout(tvCoachSaveT);
  tvCoachSaveT = setTimeout(function(){
    var t = tvCoachT(); t.messages = t.messages.slice(-120);
    var nn = {}; Object.keys(t.nudges).sort().slice(-40).forEach(function(k){ nn[k] = t.nudges[k]; }); t.nudges = nn;
    if(state.db) uDoc("config/coachThread").set(JSON.parse(JSON.stringify(t))).catch(function(e){ console.error("coachThread write failed", e); });
  }, 300);
}
function tvCoachSaveRem(){
  state.coachRemLocalAt = Date.now();
  clearTimeout(tvCoachRemSaveT);
  tvCoachRemSaveT = setTimeout(function(){
    var r = tvCoachR();
    r.items = r.items.filter(function(x){ return !x.done || Date.now() - Date.parse(x.at||0) < 7*864e5; }).slice(-60);
    if(state.db) uDoc("config/coachReminders").set(JSON.parse(JSON.stringify(r))).catch(function(e){ console.error("coachReminders write failed", e); });
  }, 300);
}
function tvCoachActive(){ var au = document.getElementById('tv-auth'); return !!(myUid() && state.me && (!au || au.classList.contains('tv-auth-leave')) && tvPlanKeyAllowed("coach")); }
function tvCoachReady(){ return tvCoachActive() && state.coachThreadLoaded && state.coachRemindersLoaded; }
function tvCoachUnread(){ var t = tvCoachT(), ra = t.readAt || ""; return t.messages.filter(function(m){ return m.from==="coach" && m.at > ra; }).length; }
function tvCoachMarkRead(){ var t = tvCoachT(), last = t.messages[t.messages.length-1]; if(last && (t.readAt||"") < last.at){ t.readAt = last.at; tvCoachSave(); } }
function tvCoachNorm(s){ return String(s||"").toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/\s+/g, " ").trim(); }
function tvCoachPlain(s){ return String(s||"").replace(/\*\*/g, ""); }
function tvCoachFirstName(){ return String(profileDisplayName()||"").trim().split(/\s+/)[0] || ""; }
function tvCoachList(arr){ return arr.length<=1 ? (arr[0]||"") : arr.slice(0,-1).join(", ")+" y "+arr[arr.length-1]; }
function tvCoachPick(arr){ return arr[Math.floor(Math.random()*arr.length)]; }
function tvCoachDayKey(d){ d = d instanceof Date ? d : new Date(d); return d.getFullYear()+"-"+pad(d.getMonth()+1)+"-"+pad(d.getDate()); }
function tvCoachHM(d){ d = d instanceof Date ? d : new Date(d); return pad(d.getHours())+":"+pad(d.getMinutes()); }
function tvCoachWhenLabel(d){
  d = d instanceof Date ? d : new Date(d);
  var k = tvCoachDayKey(d), today = tvCoachDayKey(new Date()), tomorrow = tvCoachDayKey(new Date(Date.now()+864e5));
  return (k===today ? "hoy" : k===tomorrow ? "mañana" : "el "+fmtDateLong(k))+" a las "+tvCoachHM(d);
}
function tvCoachStamp(iso){
  var d = new Date(iso), k = tvCoachDayKey(d), today = tvCoachDayKey(new Date()), yest = tvCoachDayKey(new Date(Date.now()-864e5));
  return (k===today ? "Hoy" : k===yest ? "Ayer" : fmtDateLong(k))+" "+tvCoachHM(d);
}
/* ¿Se puede abrir esa sección con el plan actual? (para no ofrecer botones que llevan a un candado) */
function tvCoachCan(spec){
  var p = String(spec).split(":"), tab = p[0], sub = p[1];
  if(!tvTabAllowed(tab)) return false;
  if(sub && TV_GATE_SUBTAB_TABS[tab]) return tvPlanKeyAllowed(tab+"/"+sub);
  return true;
}
function tvCoachActOk(a){
  if(!a) return false;
  if(a.go) return tvCoachCan(a.go);
  var act = a.act || "";
  if(act.indexOf("routine:")===0) return tvPlanKeyAllowed("cuerpo/ejercicios");
  if(act.indexOf("recipe:")===0) return tvPlanKeyAllowed("cuerpo/planes");
  if(act==="water+1") return tvPlanKeyAllowed("cuerpo/alimentacion");
  return true;
}
function tvCoachActs(list){ return list.filter(tvCoachActOk); }

/* ---------- Mensajes ---------- */
function tvCoachPush(from, text, opts){
  opts = opts || {};
  var t = tvCoachT(), m = {id:cid("cm"), from:from, text:String(text), at:nowISO()};
  if(opts.actions && opts.actions.length) m.actions = opts.actions;
  t.messages.push(m);
  if(from==="me" || tvCoach.open) t.readAt = m.at;
  tvCoachSave();
  return m;
}
/* El coach escribe: con "escribiendo…" si el teléfono está abierto; si está cerrado, llega como aviso. */
function tvCoachSay(text, opts){
  opts = opts || {};
  if(opts.actions) opts.actions = tvCoachActs(opts.actions);
  tvCoach.queue = tvCoach.queue.then(function(){
    return new Promise(function(resolve){
      var typing = tvCoach.open && !TV_MOTION.reduce && !opts.instant;
      var delay = typing ? Math.min(1500, 420 + String(text).length*9) : 0;
      if(typing){ tvCoach.typing = true; tvCoachRenderLog(); }
      setTimeout(function(){
        tvCoach.typing = false;
        var m = tvCoachPush("coach", text, opts);
        tvCoachRenderLog(m.id);
        if(!tvCoach.open){ tvCoachUpdateLauncher(true); if(opts.banner) tvCoachBanner(m); }
        resolve();
      }, delay);
    });
  });
  return tvCoach.queue;
}
function tvCoachFmt(s){ return esc(s).replace(/\*\*([^*]+)\*\*/g, '<b>$1</b>').replace(/\n/g, '<br>'); }
function tvCoachMsgHTML(m, prev, next, isNew, lastMine){
  var mine = m.from==="me", ts = Date.parse(m.at), html = '';
  if(!prev || ts - Date.parse(prev.at) > 30*60000 || tvCoachDayKey(prev.at)!==tvCoachDayKey(m.at)) html += '<div class="tv-msg-time">'+esc(tvCoachStamp(m.at))+'</div>';
  var tail = !next || next.from!==m.from || Date.parse(next.at) - ts > 5*60000;
  html += '<div class="tv-msg '+(mine ? 'is-me' : 'is-coach')+(tail ? ' is-tail' : '')+(isNew ? ' is-new' : '')+'"><span class="tv-bubble">'+tvCoachFmt(m.text)+'</span></div>';
  var acts = !mine && m.actions ? m.actions.map(function(a, i){ return tvCoachActOk(a) ? '<button type="button" class="tv-msg-act" data-coach-act="'+esc(m.id)+'|'+i+'"'+(m.used ? ' disabled' : '')+'>'+esc(a.l)+'</button>' : ''; }).join('') : '';
  if(acts) html += '<div class="tv-msg-actions'+(isNew ? ' is-new' : '')+'">'+acts+'</div>';
  if(mine && lastMine) html += '<div class="tv-msg-receipt">'+(next ? 'Leído' : 'Entregado')+'</div>';
  return html;
}
function tvCoachRenderLog(newId){
  var log = document.querySelector('.tv-phone .tv-msg-log'); if(!log) return;
  var msgs = tvCoachT().messages.slice(-80), lastMineIdx = -1;
  msgs.forEach(function(m, i){ if(m.from==="me") lastMineIdx = i; });
  var html = msgs.length ? '' : '<div class="tv-msg-empty"><span class="tv-coach-av is-lg"><img src="'+TV_COACH_MARK+'" alt=""></span><b>'+TV_COACH_NAME+'</b><span>Escríbeme cuando quieras. Te ayudo con tus prácticas, tus metas y tus recordatorios.</span></div>';
  msgs.forEach(function(m, i){ html += tvCoachMsgHTML(m, msgs[i-1], msgs[i+1], m.id===newId, i===lastMineIdx); });
  if(tvCoach.typing) html += '<div class="tv-msg is-coach is-tail is-typing" aria-label="El coach está escribiendo"><span class="tv-bubble"><i></i><i></i><i></i></span></div>';
  var near = log.scrollHeight - log.scrollTop - log.clientHeight < 90;
  log.innerHTML = html;
  if(near || newId || tvCoach.typing) log.scrollTop = log.scrollHeight;
}

/* MOTION SPEC 6.12: al abrir el chat, las últimas burbujas crecen desde su esquina cada 50 ms. */
function tvBubbleCascade(log, base){
  if(!log || TVM.reduce()) return;
  var lr = log.getBoundingClientRect();
  var list = $all('.tv-msg .tv-bubble', log).filter(function(b){ var r = b.getBoundingClientRect(); return r.bottom > lr.top && r.top < lr.bottom; }).slice(-8);
  list.forEach(function(b, i){
    TVM.reveal(b, 'bubble', (base||0) + i*TVM.stagger.chat, {origin: b.parentNode.classList.contains('is-me') ? '100% 100%' : '0% 100%'});
  });
}

/* ---------- Respuestas ---------- */
var TV_COACH_CRISIS = /(suicid|quitarme la vida|matarme|no quiero vivir|quiero morir|me quiero morir|autolesi|hacerme dano|cortarme|acabar con todo)/;
function tvCoachSend(text){
  text = String(text||"").trim().slice(0, 500); if(!text) return;
  tvCoachPush("me", text); tvCoachRenderLog();
  tvCoachReply(text);
}
function tvCoachReply(text){
  var low = tvCoachNorm(text);
  if(TV_COACH_CRISIS.test(low)){
    return tvCoachSay("Siento mucho que estés pasando por esto. No estás solo. Si estás en peligro, llama ahora al 112. En España, el **024** te atiende gratis las 24 horas; si estás en otro país, llama a su número de emergencias. Hablar con alguien de confianza también ayuda. Aquí sigo si quieres escribirme.", {actions:[{l:"Llamar al 024", tel:"024"}]});
  }
  if(tvCoach.pending){
    var pw = tvCoachParseWhen(text);
    if(pw){ var pend = tvCoach.pending; tvCoach.pending = null; return tvCoachAddReminder(pend.text, pw.date, pend.repeat); }
    tvCoach.pending = null;
    if(/^(no|nada|da igual|cancela|olvidalo)\b/.test(low)) return tvCoachSay("Vale, lo dejamos.");
  }
  if(/mis recordatorios|que recordatorios|ver recordatorios|tengo recordatorios/.test(low)) return tvCoachListReminders();
  if(/recuerdame|recordarme|recordatorio|avisame|recuerda(me)? que/.test(low)) return tvCoachReminderFrom(text);
  if(/que me falta|pendiente|mis tareas|tareas de hoy|mi dia|que tengo hoy|que hago hoy|para hoy/.test(low)) return tvCoachToday();
  if(/\bmeta|objetivo|\breto|proposito|como voy con/.test(low)) return tvCoachGoals();
  if(/^agua$|cuanta agua|\bagua\b|beber|hidrat/.test(low)) return tvCoachWater();
  if(/entren|ejercicio|rutina|gimnasio|\bgym\b|cardio|correr/.test(low)) return tvCoachWorkout();
  if(/que como|comer|comida|cena|almuerzo|desayun|merienda|receta|calori|proteina|nutri|hambre/.test(low)) return tvCoachFood();
  if(/mi concepto|ia de value|que opinas de mi|como me ves|evaluame|mi evaluacion/.test(low)) return tvCoachConcept();
  if(/racha|progreso|como voy|nivel|\bxp\b|puntos/.test(low)) return tvCoachProgress();
  if(/^(hola|buenas|hey|ey|buenos dias|buenas tardes|buenas noches|que tal)\b/.test(low) && low.length<30) return tvCoachHello();
  if(/^(gracias|muchas gracias|genial|perfecto|ok|okay|vale|listo|hecho|super|guay|de acuerdo)\b/.test(low) && low.length<30) return tvCoachSay(tvCoachPick(["¡A ti! 💪", "Para eso estoy.", "¡Vamos! Tú puedes.", "Genial. Aquí me tienes si me necesitas."]));
  if(/ayuda|que puedes|que sabes hacer|como funcionas/.test(low)) return tvCoachHelp();
  tvCoachAI(text, function(){ tvCoachTip(low, true); });
}
function tvCoachHabitActions(pend){ return pend.slice(0,3).map(function(h){ return {l:h.label, go:TV_COACH_HABIT_GO[h.id]}; }); }
function tvCoachTodayText(habits, pend){
  if(!pend.length) return "¡Hoy ya lo tienes todo hecho! 🎉 Las "+habits.length+" prácticas completadas.";
  var done = habits.length - pend.length;
  return "Llevas "+done+" de "+habits.length+" prácticas. Te "+(pend.length===1 ? "queda" : "quedan")+": "+tvCoachList(pend.map(function(h){ return h.label; }))+". "+
    (pend.length<=2 ? "Ya casi lo tienes." : "Empieza por la más corta y coge ritmo.");
}
function tvCoachToday(){
  var habits = tvHabitsFor(todayISO()), pend = habits.filter(function(h){ return !h.done; });
  return tvCoachSay(tvCoachTodayText(habits, pend), {actions: pend.length ? tvCoachHabitActions(pend) : [{l:"Ver mi evolución", go:"evolucion"}]});
}
function tvCoachGoals(){
  var n = clamp(dayNumberFor(todayISO()), 0, TOTAL_DAYS), pct = Math.round(n/TOTAL_DAYS*100);
  var lines = ["Vas por el día **"+n+" de "+TOTAL_DAYS+"** de tu reto ("+pct+" %)."];
  var act = (state.gamChallenges||[]).filter(function(c){ return c.status==="activo" && c.catalogId!=="reto_300"; });
  if(act.length){
    lines.push("Tus retos activos:");
    act.slice(0,3).forEach(function(c){ lines.push("• "+c.title+" — "+Math.min(gamChallengeProgress(c), c.goalValue)+"/"+c.goalValue); });
  } else lines.push("Ahora mismo no tienes retos activos. ¿Eliges uno para esta semana?");
  var goals = (state.purpose||[]).filter(function(p){ return p.title && ["completado","logrado","hecho"].indexOf(p.status)<0; });
  if(goals.length) lines.push("Y recuerda tu propósito: «"+tvCoachPick(goals).title+"».");
  return tvCoachSay(lines.join("\n"), {actions:[{l:"Ver mis retos", go:"retos"}, {l:"Mi propósito", go:"icp:proposito"}]});
}
function tvCoachProgress(){
  var s = tvCurrentStreak(), p = state.gamProfile, li = p ? gamLevelInfo(p.xp||0) : null;
  var since = addDaysISO(todayISO(), -6), w7 = (state.fisicoEntrenamientos||[]).filter(function(e){ return e.date && e.date>=since; }).length;
  return tvCoachSay("Tu racha es de **"+s+" "+(s===1 ? "día" : "días")+"**"+(li ? " y estás en el nivel "+li.level+" ("+li.name+") con "+(p.xp||0)+" XP" : "")+". "+
    "Esta semana llevas "+w7+" "+(w7===1 ? "entrenamiento" : "entrenamientos")+". "+(s>=7 ? "¡Qué constancia! 🔥" : s>=3 ? "Vas cogiendo ritmo." : "Cada día cuenta: hoy es buen día para sumar."),
    {actions:[{l:"Ver mi evolución", go:"evolucion"}]});
}
function tvCoachWater(banner){
  if(!tvPlanKeyAllowed("cuerpo/alimentacion")) return tvCoachSay("Como referencia, intenta beber unos 6-8 vasos de agua al día, más si entrenas o hace calor. 💧");
  var t = tvNutriTargets(), goal = t ? t.water : 8, day = tvNutriDay(todayISO());
  return tvCoachSay("Llevas "+day.water+" de "+goal+" vasos de agua ("+tvNum(day.water*0.25, 2)+" L). "+(day.water>=goal ? "¡Objetivo cumplido! 💧" : "Te "+(goal-day.water===1 ? "falta 1" : "faltan "+(goal-day.water))+"."),
    {banner:!!banner, actions:[{l:"+1 vaso", act:"water+1"}, {l:"Ver Nutrición", go:"cuerpo:alimentacion"}]});
}
function tvCoachAddWater(){
  var d = todayISO(), day = tvNutriDay(d), t = tvNutriTargets(), goal = t ? t.water : 8;
  day.water = Math.min(30, (day.water||0) + 1);
  tvNutriSaveDay(d, day);
  if(state.activeTab==="cuerpo" && state.cuerpoSubtab==="alimentacion" && state.selectedDate===d) renderAlimentacion();
  return tvCoachSay(day.water>=goal ? "¡Hecho! "+day.water+" de "+goal+" vasos. Objetivo de agua cumplido 🎉" : "Apuntado 💧 Llevas "+day.water+" de "+goal+" vasos.");
}
function tvCoachWorkout(banner){
  var can = tvPlanKeyAllowed("cuerpo/ejercicios"), today = todayISO(), all = state.fisicoEntrenamientos||[];
  var todayS = all.filter(function(e){ return e.date===today; });
  var last = all.slice().sort(function(a,b){ return String(b.date||"").localeCompare(String(a.date||"")); })[0];
  var since = last && last.date ? Math.round((parseISO(today) - parseISO(last.date))/864e5) : null;
  if(todayS.length){
    return tvCoachSay("Hoy ya entrenaste"+(todayS[0].routineName ? " («"+todayS[0].routineName+"»)" : "")+". 💪 Si te apetece algo suave, 15 minutos de movilidad te ayudan a recuperar.",
      {banner:!!banner, actions: can ? [{l:"Movilidad 15 min", act:"routine:movilidad"}] : []});
  }
  if(!can){
    return tvCoachSay((since!=null && since>=2 ? "Llevas "+since+" días sin entrenar. " : "")+"Hoy toca moverse: 20-30 minutos de lo que más te guste. Luego apúntalo en Físico.",
      {banner:!!banner, actions:[{l:"Registrar entrenamiento", go:"cuerpo:fisico"}]});
  }
  var prof = tvNutriProfile(), goalMap = {perder:"quemar", ganar:"musculo", mantener:"tonificar"}, goal = state.nutriProfile ? goalMap[prof.goal] : "";
  var cands = TV_ROUTINES.filter(function(r){ return !prof.sex || r.for===prof.sex || r.for==="todos"; });
  var lastId = last && last.routineId;
  cands.sort(function(a,b){ return ((b.goal===goal) - (a.goal===goal)) || ((a.id===lastId) - (b.id===lastId)) || (a.minutes - b.minutes); });
  var pick = cands.filter(function(r){ return r.id!==lastId; })[0] || cands[0];
  var kcal = Math.round(tvKcal(pick.met, tvBodyWeight().kg, pick.minutes));
  return tvCoachSay((since==null ? "¿Empezamos a entrenar? " : since>=3 ? "Llevas "+since+" días sin entrenar. " : "")+"Hoy te propongo «"+pick.name+"»: "+pick.minutes+" minutos y unas "+kcal+" kcal. ¿Te animas?",
    {banner:!!banner, actions:[{l:"Empezar rutina", act:"routine:"+pick.id}, {l:"Ver todas", go:"cuerpo:ejercicios"}]});
}
function tvCoachFood(banner){
  if(!tvPlanKeyAllowed("cuerpo/alimentacion")) return tvCoachSay("Un buen plato: la mitad verduras, un cuarto proteína y un cuarto hidratos integrales.");
  var dst = tvDietDayStatus(todayISO());
  if(dst && dst.done<dst.total){
    var dpend = dst.meals.filter(function(m){ return !dst.map[m.id]; }), dnx = dpend[0];
    return tvCoachSay("De tu dieta de hoy te "+(dpend.length===1 ? "queda" : "quedan")+" "+tvCoachList(dpend.map(function(m){ return m.title.toLowerCase(); }))+". Lo siguiente: "+dnx.title.toLowerCase()+" ("+Math.round(tvDietMealTotals(dnx).kcal)+" kcal). Márcala en Nutrición cuando la hagas.", {banner:!!banner, actions:[{l:"Ver mi dieta de hoy", go:"cuerpo:alimentacion"}]});
  }
  var t = tvNutriTargets(), tot = tvNutriTotals(tvNutriDay(todayISO())), meal = tvMealNow();
  var leftK = t ? Math.round(t.kcal - tot.kcal) : null, leftP = t ? Math.max(0, Math.round(t.p - tot.p)) : null;
  var cands = TV_RECIPES.filter(function(r){ return r.meal.indexOf(meal)>=0 && (leftK==null || r.kcal <= Math.max(leftK, 380)); });
  if(!cands.length) cands = TV_RECIPES.filter(function(r){ return r.meal.indexOf(meal)>=0; });
  cands.sort(function(a,b){ return b.p/b.kcal - a.p/a.kcal; });
  var r = tvCoachPick(cands.slice(0,3));
  var txt = (t ? (leftK>0 ? "Te quedan "+leftK+" kcal y "+leftP+" g de proteína para hoy. " : "Hoy ya llegaste a tus calorías: algo ligero y con verdura. ") : "Aún no tienes objetivos de nutrición. ")+
    (r ? "Para "+TV_MEAL_VERB[meal]+" te propongo «"+r.name+"»: "+r.kcal+" kcal y "+r.p+" g de proteína." : "");
  var acts = [];
  if(r && tvPlanKeyAllowed("cuerpo/planes")) acts.push({l:"Ver receta", act:"recipe:"+r.id});
  acts.push(t ? {l:"Ver mi día", go:"cuerpo:alimentacion"} : {l:"Calcular mis objetivos", go:"cuerpo:alimentacion"});
  return tvCoachSay(txt, {banner:!!banner, actions:acts});
}
function tvCoachHello(){
  var name = tvCoachFirstName();
  return tvCoachSay(tvGreetingWord()+(name ? ", "+name : "")+" 😊 ¿En qué te ayudo? Puedo decirte qué te falta hoy, darte un consejo o recordarte algo.");
}
function tvCoachHelp(){
  return tvCoachSay("Puedo ayudarte con:\n• Tus prácticas de hoy y tus metas\n• Consejos para mantener tus hábitos\n• Qué entrenar y qué comer\n• Recordatorios: «recuérdame estirar en 20 minutos» o «recuérdame llamar a mamá mañana a las 10»");
}
function tvCoachLastSleep(){
  var a = getDay(todayISO()).sleep, b = getDay(addDaysISO(todayISO(), -1)).sleep;
  return typeof a.hours==="number" ? a.hours : (typeof b.hours==="number" ? b.hours : null);
}
function tvCoachTip(low, fallback){
  low = low || "";
  var cat = /dorm|sueno|insomn|desvel/.test(low) ? "sleep" : /estres|ansie|agobi|nervio|preocup|tension/.test(low) ? "stress" :
    /triste|sin ganas|desanim|desmotiv|bajon|mal dia|fatal|deprim/.test(low) ? "mood" : /moverme|pereza|sedentari|no entreno/.test(low) ? "move" : null;
  if(!cat){
    var sl = tvCoachLastSleep(), all = state.fisicoEntrenamientos||[], since = addDaysISO(todayISO(), -3);
    cat = (sl!=null && sl < 7) ? "sleep" : (!all.some(function(e){ return e.date && e.date>=since; }) && Math.random()<0.5) ? "move" : "general";
  }
  var t = tvCoachT(), arr = TV_COACH_TIPS[cat], i = Math.floor(Math.random()*arr.length);
  if(arr.length>1 && t.lastTip===cat+i) i = (i+1) % arr.length;
  t.lastTip = cat+i;
  var acts = cat==="sleep" ? [{l:"Registrar sueño", go:"cuerpo:sueno"}] : cat==="stress" || cat==="mood" ? [{l:"Escribir en Mi diario", go:"journal:escribir"}] :
    cat==="move" ? (tvPlanKeyAllowed("cuerpo/ejercicios") ? [{l:"Movilidad 15 min", act:"routine:movilidad"}] : [{l:"Ir a Físico", go:"cuerpo:fisico"}]) : [];
  var tip = arr[i], asked = /consejo|tip|motiv|animo|ayuda|dorm|sueno|insomn|estres|ansie|agobi|nervio|preocup|triste|ganas|desanim|desmotiv|bajon|pereza|moverme/.test(low);
  if(fallback && !asked) tip = "No estoy seguro de haberte entendido 🙂 Te dejo un consejo: "+tip.charAt(0).toLowerCase()+tip.slice(1);
  return tvCoachSay(tip, {actions:acts});
}
/* IA: Claude (dentro de Claude) o la clave del servidor. Si no hay, respuesta con reglas. */
function tvCoachContext(){
  var today = todayISO(), now = new Date(), lines = [];
  var habits = tvHabitsFor(today), pend = habits.filter(function(h){ return !h.done; });
  lines.push("Persona: "+(profileDisplayName()||"sin nombre")+". Ahora: "+fmtDateLong(today)+", "+tvCoachHM(now)+". Día "+clamp(dayNumberFor(today),0,TOTAL_DAYS)+" de "+TOTAL_DAYS+" del reto.");
  lines.push("Prácticas de hoy: "+(habits.length-pend.length)+" de "+habits.length+" hechas."+(pend.length ? " Pendientes: "+pend.map(function(h){ return h.label; }).join(", ")+"." : ""));
  var p = state.gamProfile, li = p ? gamLevelInfo(p.xp||0) : null;
  lines.push("Racha: "+tvCurrentStreak()+" días."+(li ? " Nivel "+li.level+" ("+li.name+"), "+(p.xp||0)+" XP." : ""));
  var all = state.fisicoEntrenamientos||[], since = addDaysISO(today, -6), w7 = all.filter(function(e){ return e.date && e.date>=since; });
  var last = all.slice().sort(function(a,b){ return String(b.date||"").localeCompare(String(a.date||"")); })[0];
  lines.push("Entrenamientos últimos 7 días: "+w7.length+"."+(last ? " Último: "+fmtDateLong(last.date)+(last.routineName ? " («"+last.routineName+"»)" : "")+"." : ""));
  var t = tvNutriTargets(), day = tvNutriDay(today), tot = tvNutriTotals(day);
  lines.push(t ? "Nutrición hoy: "+Math.round(tot.kcal)+" de "+t.kcal+" kcal; proteína "+Math.round(tot.p)+" de "+t.p+" g; agua "+day.water+" de "+t.water+" vasos." : "Nutrición: sin objetivos; agua "+day.water+" vasos.");
  var sl = tvCoachLastSleep(); if(sl!=null) lines.push("Último sueño registrado: "+sl+" h.");
  var act = (state.gamChallenges||[]).filter(function(c){ return c.status==="activo"; }).slice(0,4);
  if(act.length) lines.push("Retos activos: "+act.map(function(c){ return c.title+" ("+Math.min(gamChallengeProgress(c), c.goalValue)+"/"+c.goalValue+")"; }).join("; ")+".");
  var goals = (state.purpose||[]).filter(function(x){ return x.title; }).slice(0,5);
  if(goals.length) lines.push("Propósito y metas personales: "+goals.map(function(x){ return x.title; }).join("; ")+".");
  var rem = tvCoachR().items.filter(function(x){ return !x.done; }).slice(0,4);
  if(rem.length) lines.push("Recordatorios pendientes: "+rem.map(function(x){ return x.text+" ("+tvCoachWhenLabel(x.at)+")"; }).join("; ")+".");
  return lines.join("\n");
}
function tvCoachAIMessages(text){
  var pre = "Eres el coach de The Value, una app de crecimiento personal de "+TOTAL_DAYS+" días (hábitos, cuerpo, propósito). Hablas con la persona por mensajes de texto, como en el móvil.\n"+
    "Reglas: responde en español, de tú, cercano y positivo. Máximo 3 frases cortas (unas 60 palabras), sin listas ni títulos y como mucho un emoji. Cuando tenga sentido, propón una sola acción pequeña y concreta. "+
    "Usa solo los datos de abajo; si no sabes algo, dilo. No hagas diagnósticos ni des consejos médicos o dietas extremas; ante temas de salud, sugiere consultar a un profesional. "+
    "Si la persona expresa un malestar fuerte o ideas de hacerse daño, responde con empatía y anímala a pedir ayuda (en España, el 024; en emergencias, el 112).\n\nDatos de hoy:\n"+tvCoachContext();
  var hist = [];
  tvCoachT().messages.slice(-13, -1).forEach(function(m){
    var role = m.from==="me" ? "user" : "assistant", content = tvCoachPlain(m.text);
    if(hist.length && hist[hist.length-1].role===role) hist[hist.length-1].content += "\n"+content; else hist.push({role:role, content:content});
  });
  while(hist.length && hist[0].role!=="user") hist.shift();
  var msgs = [{role:"user", content:pre}, {role:"assistant", content:"Entendido. Seré breve, cercano y usaré solo estos datos."}].concat(hist);
  if(msgs[msgs.length-1].role==="user") msgs[msgs.length-1].content += "\n"+text; else msgs.push({role:"user", content:text});
  return msgs;
}
function tvCoachAIState(){
  if(tvCoach.ai!==null || !window.claude || !window.claude.use) return Promise.resolve(!!tvCoach.ai);
  return window.claude.use("sample").then(function(s){ tvCoach.ai = !!s; return tvCoach.ai; }, function(){ tvCoach.ai = false; return false; });
}
function tvCoachAI(text, fallback){
  if(!window.claude || !window.claude.use) return fallback();
  tvCoach.typing = true; tvCoachRenderLog();
  var done = false;
  function fail(){ if(done) return; done = true; tvCoach.typing = false; tvCoachRenderLog(); fallback(); }
  window.claude.use("sample").then(function(sample){
    if(!sample){ tvCoach.ai = false; return fail(); }
    tvCoach.ai = true;
    return sample(tvCoachAIMessages(text), {cache:false}).then(function(res){
      var out = String((res && res.text) || "").replace(/^#+\s*/gm, "").trim();
      if(!out) return fail();
      done = true; tvCoach.typing = false;
      tvCoachSay(out.slice(0, 700), {instant:true});
    }, function(e){
      if(e && e.code==="rate_limited"){ done = true; tvCoach.typing = false; return tvCoachSay("Ahora mismo tengo muchas consultas. Pruébalo en unos minutos 🙏", {instant:true}); }
      fail();
    });
  }, fail);
}

