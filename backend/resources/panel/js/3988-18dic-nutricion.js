/* ==== 18 dic · Nutrición: Registro, Recetas y Progreso ====
   - Registro (antes «Hoy» y «Mi dieta»): el día que eliges arriba. Dos modos:
       Básico: «¿Comiste de forma saludable?», hábitos del día y agua.
       Detallado: cada alimento con su cantidad (se puede cambiar: ½ taza, 1½, gramos…), calorías,
       macros y agua del día. Debajo, tus últimos días para abrir cualquiera.
   - Recetas: recetas por categoría, planes diarios, retos de alimentación (conviertes un plan o un
     hábito en un reto personal), tu plan a medida y consejos.
   - Progreso (día, semana o mes): qué comes más, días saludables, grupos de alimentos, qué te puede
     faltar, qué mejorar, agua y calorías.
   Datos: nutritionLog (igual que antes), days/<fecha>.nutrition (healthy, note y ahora fruitVeg,
   noUltra, planTomorrow) y settings.profile (nutriMode, nutriRetos). */

TV_NUTRI_TABS.length = 0;
TV_NUTRI_TABS.push({id:"registro", label:"Registro", icon:"edit"}, {id:"recetas", label:"Recetas", icon:"utensils"}, {id:"progreso", label:"Progreso", icon:"chart"});
var N18_REC = [{id:"recetas", label:"Recetas"}, {id:"planes", label:"Planes diarios"}, {id:"retos", label:"Retos"}, {id:"dieta", label:"Mi plan a medida"}, {id:"consejos", label:"Consejos"}];
var N18_HABITS = [
  {k:"fruitVeg", l:"Comí verdura o fruta en cada comida", icon:"leaf"},
  {k:"noUltra", l:"Sin ultraprocesados ni refrescos", icon:"check"},
  {k:"planTomorrow", l:"Planifiqué lo que comeré mañana", icon:"calendar"}
];
function n18Prof(){ return (state.settings && state.settings.profile) || {}; }
function n18SaveProf(patch){ saveSettingsSection('profile', Object.assign({}, n18Prof(), patch)); }
function n18Mode(){
  var m = n18Prof().nutriMode; if(m==="basico" || m==="detallado") return m;
  var hasLog = Object.keys(state.nutriLog||{}).some(function(d){ var x = state.nutriLog[d]; return x && x.items && x.items.length; });
  return (hasLog || tvNivel()==="avanzado" || tvNivel()==="intermedio") ? "detallado" : "basico";
}
function n18Nut(d){ return (state.days[d] && state.days[d].nutrition) || {}; }

/* ---------- Render ---------- */
renderAlimentacion = function(){
  var head = tvBodyHeadHTML("alimentacion", "Mi nutrición", "1512621776951-a57141f2eefd");
  var v = state.nutriSubtab || "registro";
  if(v==="planes" || v==="dieta" || v==="consejos"){ state.n18Rec = v; v = "recetas"; }
  if(v!=="recetas" && v!=="progreso") v = "registro";
  state.nutriSubtab = v;
  var html = head + tvBodyTabsHTML(TV_NUTRI_TABS, v, "data-nutri-sub");
  html += v==="recetas" ? n18RecHTML() : v==="progreso" ? n18ProgHTML() : n18RegHTML();
  $("#main").innerHTML = html;
  tvWireNutri();
  if(v==="recetas" && (state.n18Rec==="dieta")) tvDietAfterRender();
  if(v==="registro") tvMorph($("#main"));
};

/* ---------- Registro ---------- */
function n18RegHTML(){
  var d = state.selectedDate, mode = n18Mode(), nut = n18Nut(d);
  var html = '<section class="card n18-reg-h tv-span-all"><div><h2>Registro del '+esc(fmtDateLong(d))+'</h2><p class="sub">Lo que comiste y bebiste ese día. Usa las flechas de arriba para ver o llenar otro día.</p></div>'+
    '<div class="n18-mode"><span>Modo</span><div class="tv-seg2 sm" role="radiogroup" aria-label="Modo de registro">'+
      '<button type="button" role="radio" class="'+(mode==="basico" ? 'active' : '')+'" aria-checked="'+(mode==="basico")+'" data-n18-mode="basico">Básico</button>'+
      '<button type="button" role="radio" class="'+(mode==="detallado" ? 'active' : '')+'" aria-checked="'+(mode==="detallado")+'" data-n18-mode="detallado">Detallado</button></div>'+
      '<small>'+(mode==="basico" ? 'Solo marcas si comiste sano. Rápido.' : 'Cada alimento con su cantidad y sus calorías.')+'</small></div></section>';
  if(mode==="detallado") html += n18DetailHTML(d);
  html += n18HabitsHTML(d, nut, mode);
  html += n18HistoryHTML(d);
  html += '<p class="tv-body-note tv-span-all">'+iconSVG('info',13)+'<span>Orientación general: no sustituye el consejo de un profesional sanitario o dietista-nutricionista. Si tienes una condición médica, estás embarazada o tu relación con la comida te genera malestar, consulta antes de cambiar tu alimentación.</span></p>';
  return html;
}
function n18WaterHTML(d){
  var t = tvNutriTargets(), cups = t ? t.water : 8, water = Math.min(tvNutriDay(d).water||0, 30);
  return '<div class="tv-water n18-water"><div class="tv-water-head"><span>'+iconSVG('drop',15)+'Agua</span><small><b>'+water+'</b> de '+cups+' vasos · '+tvNum(water*0.25, 2)+' L</small></div>'+
    '<div class="tv-water-cups" role="group" aria-label="Vasos de agua" data-morph="nutri-water" data-morph-kind="cups" data-morph-to="'+water+'">'+
    Array.apply(null, {length:Math.max(cups, water)}).map(function(_, i){ return '<button type="button" class="tv-cup'+(i<water?' on':'')+'" data-nutri-water="'+(i+1)+'" aria-label="'+(i+1)+(i ? ' vasos' : ' vaso')+'" aria-pressed="'+(i<water)+'"><i></i></button>'; }).join('')+
    (water>=cups ? '<button type="button" class="tv-cup-add" data-nutri-water="'+(water+1)+'" data-add="1" aria-label="Añadir otro vaso">'+iconSVG('plus',14)+'</button>' : '')+'</div></div>';
}
function n18DetailHTML(d){
  var p = tvNutriProfile(), t = tvNutriTargets(p), day = tvNutriDay(d), tot = tvNutriTotals(day), fib = day.items.reduce(function(a, it){ return a+(+it.fib||0); }, 0);
  var html = '';
  if(!t) html += '<div class="card tv-nutri-setup tv-span-all"><span class="tv-nutri-setup-ic">'+iconSVG('target',22)+'</span><div><h2>Calcula tus objetivos</h2><p class="sub">Con tu sexo, edad, altura, peso y actividad calculamos tus calorías y macros de cada día.</p></div><button type="button" class="btn primary" data-nutri-profile>'+iconSVG('sliders',14)+'<span>Calcular</span></button></div>';
  var left = t ? t.kcal - tot.kcal : 0;
  html += '<div class="card tv-nutri-day n18-day">'+
    '<div class="tv-chart-card-head"><div><h2>Resumen del día</h2><p class="sub">'+(t ? 'Objetivo: '+t.kcal+' kcal · '+(TV_NGOALS[p.goal]||TV_NGOALS.mantener).l : 'Sin objetivos todavía')+'</p></div><button type="button" class="btn" data-nutri-profile>'+iconSVG('sliders',14)+'<span>Mis objetivos</span></button></div>'+
    '<div class="tv-nutri-main">'+tvKcalRingHTML(tot.kcal, t ? t.kcal : 0)+
      '<div class="tv-nutri-macros">'+tvMacroRowHTML('p', 'Proteína', tot.p, t && t.p)+tvMacroRowHTML('c', 'Hidratos', tot.c, t && t.c)+tvMacroRowHTML('f', 'Grasa', tot.f, t && t.f)+
        (fib ? '<p class="n18-fib">Fibra: <b>'+tvNum(fib, 1)+' g</b> de 25 g recomendados</p>' : '')+'</div>'+
    '</div>'+
    (t ? '<p class="tv-nutri-left">'+(left>=0 ? 'Te quedan <b>'+Math.round(left)+'</b> kcal para '+esc(tvDayLabel(d))+'.' : 'Llevas <b>'+Math.round(-left)+'</b> kcal por encima de tu objetivo.')+'</p>' : '')+
    n18WaterHTML(d)+
  '</div>';
  html += tvDietTodayTasksHTML();
  var groups = TV_MEAL_ORDER.map(function(m){ return {m:m, items:day.items.filter(function(it){ return (TV_MEAL_SHORT[it.meal] ? it.meal : "snack")===m; })}; });
  html += '<div class="card tv-nutri-meals n18-meals"><div class="tv-chart-card-head"><div><h2>Lo que comiste</h2><p class="sub">'+(day.items.length ? day.items.length+(day.items.length===1 ? ' alimento' : ' alimentos')+' · '+Math.round(tot.kcal)+' kcal en total' : 'Añade cada comida con sus alimentos y cantidades')+'</p></div><button type="button" class="btn primary" data-mc-open="'+tvMealNow()+'">'+iconSVG('plus',14)+'<span>Añadir</span></button></div>'+
    groups.map(function(g){
      var sub = g.items.reduce(function(a, it){ return a + (+it.kcal||0); }, 0), nm = TV_MEAL_SHORT[g.m];
      return '<div class="tv-meal-group'+(g.items.length ? '' : ' is-empty')+'"><div class="tv-meal-head"><span>'+esc(nm)+'</span>'+(g.items.length ? '<b>'+Math.round(sub)+' kcal</b>' : '')+
        '<button type="button" class="tv-meal-add" data-mc-open="'+g.m+'" aria-label="Añadir: '+esc(nm)+'">'+iconSVG('plus',13)+'<span>Añadir</span></button></div>'+
        (g.items.length ? '<ul class="tv-food-list">'+g.items.map(function(it){
          var r = it.recipeId ? tvRecipe(it.recipeId) : null;
          return '<li>'+(r ? tvPhHTML(r.photo, 160, 'utensils', TV_MEAL_GRAD[g.m], 'tv-food-ph') : '<span class="tv-ph is-nophoto tv-food-ph" style="background:'+TV_MEAL_GRAD[g.m]+'">'+iconSVG('utensils',16)+'</span>')+
            '<div class="tv-food-main"><b>'+esc(it.name)+'</b><small>'+(it.qtyLabel ? '<span class="tv-food-qty">'+esc(it.qtyLabel)+'</span> · ' : '')+'P '+Math.round(it.p)+' g · H '+Math.round(it.c)+' g · G '+Math.round(it.f)+' g</small></div>'+
            '<span class="tv-food-kcal">'+Math.round(it.kcal)+'<small> kcal</small></span>'+
            '<button type="button" class="tv-iconbtn" data-n18-qty="'+esc(it.id)+'" aria-label="Cambiar la cantidad de '+esc(it.name)+'">'+iconSVG('edit',14)+'</button>'+
            '<button type="button" class="tv-iconbtn" data-nutri-del="'+esc(it.id)+'" aria-label="Quitar '+esc(it.name)+'">'+iconSVG('trash',14)+'</button></li>';
        }).join('')+'</ul>' : '')+'</div>';
    }).join('')+
    (day.items.length ? '' : '<p class="tv-meal-empty-note">También puedes <button type="button" class="tv-link" data-n18-rec="recetas">elegir una receta</button> o <button type="button" class="tv-link" data-n18-rec="planes">usar un plan del día</button>.</p>')+
  '</div>';
  return html;
}
function n18HabitsHTML(d, nut, mode){
  var h = nut.healthy;
  return '<section class="card n18-hab'+(mode==="basico" ? ' is-basic' : '')+'">'+
    '<h2>'+(mode==="basico" ? '¿Comiste de forma saludable?' : '¿Cómo comiste?')+'</h2><p class="sub">Tu valoración del día, más allá de los números.</p>'+
    '<div class="n18-yn" role="radiogroup" aria-label="¿Comiste de forma saludable?">'+
      '<button type="button" role="radio" class="is-yes'+(h===true ? ' is-on' : '')+'" aria-checked="'+(h===true)+'" data-n18-healthy="1">'+iconSVG('check',16)+'<span>Sí, comí sano</span></button>'+
      '<button type="button" role="radio" class="is-no'+(h===false ? ' is-on' : '')+'" aria-checked="'+(h===false)+'" data-n18-healthy="0">'+iconSVG('close',15)+'<span>No esta vez</span></button></div>'+
    '<p class="n18-lbl">Hábitos del día</p><ul class="n18-checks">'+N18_HABITS.map(function(x){
      var on = nut[x.k]===true;
      return '<li><button type="button" class="n18-check'+(on ? ' is-on' : '')+'" aria-pressed="'+on+'" data-n18-hab="'+x.k+'"><span class="n18-box" aria-hidden="true">'+iconSVG('check',12)+'</span><span>'+esc(x.l)+'</span></button></li>';
    }).join('')+'</ul>'+
    (mode==="basico" ? n18WaterHTML(d) : '')+
    '<label class="field n18-note">Notas (qué pasó, qué harás distinto)<textarea id="food-note" rows="3" placeholder="Opcional">'+esc(nut.note||'')+'</textarea></label>'+
  '</section>';
}
function n18HistoryHTML(d){
  var rows = [], t = tvNutriTargets(), cups = t ? t.water : 8;
  for(var i=0; i<10; i++){
    var k = addDaysISO(d, -i), day = tvNutriDay(k), tot = tvNutriTotals(day), n = n18Nut(k), has = day.items.length || day.water || typeof n.healthy==="boolean";
    rows.push('<li><button type="button" class="n18-hist'+(k===d ? ' is-on' : '')+(has ? '' : ' is-empty')+'" data-n18-day="'+k+'">'+
      '<span class="n18-hist-d"><b>'+esc(fmtDateLong(k))+'</b><small>'+(has ? (day.items.length ? day.items.length+(day.items.length===1 ? ' alimento' : ' alimentos') : 'Registro básico') : 'Sin registro')+'</small></span>'+
      '<span class="n18-hist-k">'+(day.items.length ? '<b>'+Math.round(tot.kcal)+'</b> kcal' : '—')+'</span>'+
      '<span class="n18-hist-w'+(day.water>=cups ? ' is-ok' : '')+'">'+iconSVG('drop',12)+(day.water||0)+'/'+cups+'</span>'+
      '<span class="n18-hist-s '+(n.healthy===true ? 'is-yes' : n.healthy===false ? 'is-no' : '')+'">'+(n.healthy===true ? 'Sano' : n.healthy===false ? 'No sano' : '—')+'</span>'+
    '</button></li>');
  }
  return '<section class="card n18-histc"><h2>Tus días</h2><p class="sub">Toca un día para ver todo lo que comiste.</p><ul class="n18-histl">'+rows.join('')+'</ul></section>';
}

/* Cambiar la cantidad de algo ya registrado: se abre «¿Qué comiste?» con ese alimento */
var _n18MCSave = tvMCSave;
tvMCSave = function(){
  if(tvMC && tvMC.replaceId){
    var d = tvMC.date, day = tvNutriDay(d), id = tvMC.replaceId;
    day.items = day.items.filter(function(x){ return x.id!==id; }); tvNutriSaveDay(d, day);
  }
  return _n18MCSave.apply(this, arguments);
};
function n18EditQty(id){
  var d = state.selectedDate, it = tvNutriDay(d).items.filter(function(x){ return x.id===id; })[0]; if(!it) return;
  tvMealComposer({meal:it.meal});
  if(!tvMC) return;
  tvMC.replaceId = id;
  tvMC.items.push(tvMCFromLogged(it));
  tvMCRenderPlate();
  var h = document.querySelector('#tv-mc .tv-mc-head h2'); if(h) h.textContent = 'Cambiar la cantidad';
  var inp = document.querySelector('[data-mc-qty]'); if(inp) setTimeout(function(){ try{ inp.focus(); inp.select(); }catch(e){} }, 120);
}
/* Cantidades rápidas en el plato: ½, 1, 1½, 2 (en la unidad elegida) */
var _n18Plate = tvMCPlateItemHTML;
tvMCPlateItemHTML = function(it){
  var h = _n18Plate(it);
  if(it.mode==="g" && it.per!=="unit") return h.replace('</li>', '<div class="n18-qq" role="group" aria-label="Cantidades rápidas">'+[50,100,150,200].map(function(g){ return '<button type="button" data-n18-qq="'+it.key+'|'+g+'"'+(Math.round(it.qty)===g ? ' class="is-on"' : '')+'>'+g+' g</button>'; }).join('')+'</div></li>');
  return h.replace('</li>', '<div class="n18-qq" role="group" aria-label="Cantidades rápidas">'+[0.5,1,1.5,2].map(function(q){ return '<button type="button" data-n18-qq="'+it.key+'|'+q+'"'+(it.qty===q ? ' class="is-on"' : '')+'>'+tvServLabel(q)+'</button>'; }).join('')+'</div></li>');
};
document.addEventListener('click', function(e){
  var b = e.target && e.target.closest ? e.target.closest('[data-n18-qq]') : null; if(!b || !tvMC) return;
  e.preventDefault(); e.stopPropagation();
  var p = b.getAttribute('data-n18-qq').split('|'), it = tvMCItem(p[0]); if(!it) return;
  it.qty = parseFloat(p[1]); tvMCRenderPlate();
}, true);

/* ---------- Recetas, planes, retos, plan a medida y consejos ---------- */
function n18RecHTML(){
  var sub = state.n18Rec || "recetas", locked = !tvPlanKeyAllowed("cuerpo/planes"), lockedDiet = !tvPlanKeyAllowed("cuerpo/dieta");
  var html = '<div class="n18-recnav tv-span-all"><div class="tv-chip-row" role="tablist" aria-label="Recetas y planes">'+N18_REC.map(function(o){
    var on = o.id===sub;
    return '<button type="button" role="tab" class="tv-chip'+(on ? ' active' : '')+'" aria-selected="'+on+'" data-n18-rec="'+o.id+'">'+esc(o.label)+'</button>';
  }).join('')+'</div></div>';
  if(sub==="planes") html += locked ? tvInlineLockHTML("Los planes de comidas") : (n18PlanCardHTML() + tvNutriPlansHTML());
  else if(sub==="retos") html += n18RetosHTML();
  else if(sub==="dieta") html += lockedDiet ? tvInlineLockHTML("Las dietas personalizadas", "Con Pro creas tus dietas con el cálculo de calorías, proteína, hidratos y grasa, y cada comida cuenta en tus tareas del día.") : tvNutriDietHTML();
  else if(sub==="consejos") html += tvNutriTipsHTML();
  else html += locked ? tvInlineLockHTML("Las recetas") : tvNutriRecipesHTML();
  return html;
}
/* El plan de tu programa (sin la pregunta: eso va en Registro) */
function n18PlanCardHTML(){
  var h = p10AlHTML();
  return h.replace(/<div class="p10-ask">[\s\S]*?<\/div><\/div>/, '<div class="e18-plan-cta"><span>'+iconSVG('calendar',15)+'¿Ya comiste hoy? Anótalo en tu registro.</span><button type="button" class="btn" data-nutri-sub="registro">'+iconSVG('edit',14)+'<span>Ir a Registro</span></button></div>');
}

/* Retos de alimentación */
var N18_RETO_KINDS = {
  plan:{l:"Seguir un plan", icon:"list", d:"Usa el plan cada día desde Recetas › Planes diarios («Usar este plan»)."},
  agua:{l:"Agua cada día", icon:"drop", d:"Llega a tus vasos de agua del día en Registro."},
  verdura:{l:"Verdura o fruta en cada comida", icon:"leaf", d:"Marca el hábito en Registro."},
  ultra:{l:"Sin ultraprocesados", icon:"check", d:"Marca «Sin ultraprocesados ni refrescos» en Registro."},
  registro:{l:"Registrar todo lo que como", icon:"edit", d:"Registra tus comidas en el modo detallado."}
};
function n18Retos(){ return Array.isArray(n18Prof().nutriRetos) ? n18Prof().nutriRetos : []; }
function n18RetoDayOk(r, d){
  var day = tvNutriDay(d), n = n18Nut(d), t = tvNutriTargets();
  if(r.kind==="plan") return day.items.some(function(it){ return it.plan===r.planId; });
  if(r.kind==="agua") return (day.water||0) >= (t ? t.water : 8);
  if(r.kind==="verdura") return n.fruitVeg===true;
  if(r.kind==="ultra") return n.noUltra===true;
  if(r.kind==="registro") return day.items.length>0;
  return false;
}
function n18RetoProg(r){
  var ok = 0, cells = [], today = todayISO();
  for(var i=0; i<r.days; i++){ var d = addDaysISO(r.start, i), y = n18RetoDayOk(r, d); if(y) ok++; cells.push({d:d, ok:y, future:d>today || (d===today && !y)}); }
  return {ok:ok, cells:cells, end:addDaysISO(r.start, r.days-1), done:ok>=r.days};
}
function n18RetoTitle(r){
  if(r.kind==="plan"){ var pl = TV_DIET_PLANS.filter(function(x){ return x.id===r.planId; })[0]; return r.days+' días con el plan '+(pl ? pl.name : ''); }
  return r.days+' días: '+((N18_RETO_KINDS[r.kind]||{}).l || 'Reto').toLowerCase();
}
function n18RetosHTML(){
  var list = n18Retos().filter(function(r){ return r.status!=="abandonado"; }), plans = TV_DIET_PLANS;
  var act = list.length ? '<section class="card n18-ract tv-span-all"><h2>Tus retos de alimentación</h2><ul>'+list.map(function(r){
      var p = n18RetoProg(r), K = N18_RETO_KINDS[r.kind] || {}, pct = Math.round(p.ok/r.days*100);
      return '<li class="n18-reto'+(p.done ? ' is-done' : '')+'"><div class="n18-reto-h"><span class="n18-reto-ic">'+iconSVG(K.icon || 'flag',16)+'</span>'+
        '<div><b>'+esc(n18RetoTitle(r))+'</b><small>Del '+esc(fmtDateLong(r.start))+' al '+esc(fmtDateLong(p.end))+' · '+esc(K.d || '')+'</small></div>'+
        '<span class="n18-reto-n"><b>'+p.ok+'</b> de '+r.days+'</span></div>'+
        '<div class="n18-reto-bar"><i style="width:'+pct+'%"></i></div>'+
        '<div class="n18-reto-days">'+p.cells.map(function(c){ return '<span class="'+(c.ok ? 'is-ok' : c.future ? 'is-fut' : 'is-miss')+'" title="'+esc(fmtDateLong(c.d))+'"></span>'; }).join('')+'</div>'+
        '<div class="n18-reto-f">'+(p.done ? '<span class="n18-reto-win">'+iconSVG('trophy',14)+'¡Reto cumplido!</span>' : '<button type="button" class="btn primary" data-nutri-sub="registro">'+iconSVG('edit',14)+'<span>Registrar hoy</span></button>')+
        '<button type="button" class="btn ghost" data-n18-rdel="'+esc(r.id)+'">'+(p.done ? 'Quitar' : 'Abandonar')+'</button></div></li>';
    }).join('')+'</ul></section>' : '';
  return act+
    '<section class="card n18-rnew tv-span-all"><h2>Crea un reto personal</h2><p class="sub">Elige un plan o un hábito y cuántos días quieres sostenerlo. El reto avanza solo con lo que registras.</p>'+
      '<div class="n18-rform">'+
        '<label class="field">Reto<select id="n18-rk">'+Object.keys(N18_RETO_KINDS).map(function(k){ return '<option value="'+k+'">'+esc(N18_RETO_KINDS[k].l)+'</option>'; }).join('')+'</select></label>'+
        '<label class="field" id="n18-rp-w">Plan<select id="n18-rp">'+plans.map(function(p){ return '<option value="'+esc(p.id)+'">'+esc(p.name)+'</option>'; }).join('')+'</select></label>'+
        '<label class="field">Días<select id="n18-rd">'+[7,14,21,30].map(function(n){ return '<option value="'+n+'"'+(n===7 ? ' selected' : '')+'>'+n+' días</option>'; }).join('')+'</select></label>'+
        '<button type="button" class="btn primary" data-n18-rnew>'+iconSVG('flag',14)+'<span>Empezar reto</span></button>'+
      '</div></section>';
}

/* ---------- Progreso ---------- */
var N18_GROUPS = {
  ver:{l:"Verduras", rec:1, w:["lechuga","tomate","zanahoria","brocoli","espinaca","cebolla","pepino","calabacin","ahuyama","verdura","ensalada","repollo","pimenton","pimiento","champinon","berenjena","apio","acelga","coliflor","habichuela","judia verde","remolacha","rabano","alcachofa","esparrago","calabaza","col "]},
  fru:{l:"Frutas", rec:1, w:["manzana","pera","banano","banana","naranja","mandarina","fresa","uva","pina","papaya","mango","sandia","melon","kiwi","mora","guayaba","maracuya","lulo","fruta","arandano","durazno","melocoton","cereza","granadilla","pitahaya","feijoa","guanabana","ciruela"]},
  prot:{l:"Proteínas", rec:1, w:["pollo","pechuga","carne","res","ternera","cerdo","pescado","atun","salmon","huevo","pavo","jamon","tofu","camaron","gamba","lomo","merluza","tilapia","sardina","bacalao","proteina"]},
  cer:{l:"Cereales y tubérculos", rec:1, w:["arroz","pan","pasta","avena","arepa","tortilla","papa","patata","yuca","maiz","quinoa","cereal","granola","platano","mazorca","cuscus","espagueti","macarron"]},
  lact:{l:"Lácteos", rec:0.7, w:["leche","yogur","queso","kumis","kefir","cuajada","requeson"]},
  leg:{l:"Legumbres", rec:0.43, w:["lenteja","frijol","garbanzo","alubia","arveja","haba","soya","soja","judion"]},
  gra:{l:"Grasas buenas y frutos secos", rec:0, w:["aceite de oliva","aguacate","nuez","almendra","mani","cacahuete","semilla","chia","linaza","pistacho","avellana","palta"]},
  ultra:{l:"Ultraprocesados y dulces", rec:-1, w:["gaseosa","refresco","galleta","chocolate","dulce","pastel","bolleria","papas fritas","patatas fritas","salchicha","hamburguesa","pizza","helado","azucar","golosina","chuchería","nugget","embutido","snack","donut","cola "]}
};
function n18Groups(it){
  var name = " "+tvFoodNorm(it.name)+" ", out = [];
  var ref = it.ref || (it.src && it.src.ref) || "";
  if(ref && !/^db:|^recipe:|^manual/.test(ref)){ var f = tvFoodsAll().filter(function(x){ return x.id===ref; })[0]; var map = {ver:"ver", fru:"fru", prot:"prot", cer:"cer", lact:"lact", leg:"leg", gra:"gra"}; if(f && map[f.cat]) out.push(map[f.cat]); }
  Object.keys(N18_GROUPS).forEach(function(g){ if(out.indexOf(g)<0 && N18_GROUPS[g].w.some(function(w){ return name.indexOf(w)>=0; })) out.push(g); });
  if(it.recipeId){ var r = tvRecipe(it.recipeId); if(r) (r.ing||[]).forEach(function(x){ var n = " "+tvFoodNorm(x)+" "; Object.keys(N18_GROUPS).forEach(function(g){ if(g!=="ultra" && out.indexOf(g)<0 && N18_GROUPS[g].w.some(function(w){ return n.indexOf(w)>=0; })) out.push(g); }); }); }
  return out;
}
function n18Stats(days){
  var t = tvNutriTargets(), o = {days:days.length, logged:0, rated:0, healthy:0, kcal:0, p:0, c:0, f:0, fib:0, fibDays:0, water:0, waterDays:0, foods:{}, groups:{}, hab:{fruitVeg:0, noUltra:0, planTomorrow:0}, habDays:0, waterGoal:t ? t.water : 8, t:t, perDay:[]};
  days.forEach(function(d){
    var day = tvNutriDay(d), n = n18Nut(d), tot = tvNutriTotals(day), gseen = {};
    if(day.items.length){ o.logged++; o.kcal += tot.kcal; o.p += tot.p; o.c += tot.c; o.f += tot.f;
      var fb = day.items.reduce(function(a, it){ return a+(+it.fib||0); }, 0); if(fb){ o.fib += fb; o.fibDays++; }
      day.items.forEach(function(it){ var k = String(it.name||"").replace(/\s*\(.*?\)\s*$/, "").replace(/ ×.*$/, ""); o.foods[k] = (o.foods[k]||0) + 1; n18Groups(it).forEach(function(g){ gseen[g] = 1; }); });
      Object.keys(gseen).forEach(function(g){ o.groups[g] = (o.groups[g]||0) + 1; });
    }
    if(day.water){ o.water += day.water; o.waterDays++; }
    if(typeof n.healthy==="boolean"){ o.rated++; if(n.healthy) o.healthy++; }
    var anyHab = false; N18_HABITS.forEach(function(h){ if(n[h.k]===true){ o.hab[h.k]++; anyHab = true; } }); if(anyHab || typeof n.healthy==="boolean") o.habDays++;
    o.perDay.push({d:d, kcal:tot.kcal, water:day.water||0, healthy:n.healthy, items:day.items.length});
  });
  return o;
}
function n18ProgHTML(){
  var p = state.n18Per || "semana", end = state.selectedDate, days = c18Range(p, end), s = n18Stats(days), t = s.t;
  var head = '<section class="card c18-prog n18-prog tv-span-all"><div class="c18-ph"><div><h2>Cómo te estás alimentando</h2><p class="sub">'+esc(c18RangeLabel(p, end))+'</p></div>'+c18PeriodHTML('data-n18-per', p, 'Periodo')+'</div>';
  if(!s.logged && !s.rated && !s.waterDays) return head+c18Empty('utensils', 'Aún no hay registros en este periodo', 'Registra lo que comes (básico o detallado) y tu agua para ver aquí qué haces bien y qué puedes mejorar.', '<button type="button" class="btn primary" data-nutri-sub="registro">'+iconSVG('edit',14)+'<span>Ir a Registro</span></button>')+'</section>';
  var avgK = s.logged ? s.kcal/s.logged : null, avgP = s.logged ? s.p/s.logged : null, avgW = s.days ? s.water/s.days : 0, hp = s.rated ? Math.round(s.healthy/s.rated*100) : null;
  var kpis = '<div class="c18-kpis">'+
    c18Kpi('Días saludables', hp!=null ? hp+' %' : '—', s.rated ? s.healthy+' de '+s.rated+' días valorados' : 'Valora tus días en Registro', 'check', hp==null ? '' : hp>=70 ? 'good' : hp>=40 ? 'mid' : 'low')+
    c18Kpi('Calorías', avgK!=null ? Math.round(avgK)+'<small> kcal/día</small>' : '—', avgK!=null && t ? 'Objetivo: '+t.kcal+' kcal' : (s.logged ? '' : 'Usa el modo detallado'), 'flame', avgK!=null && t ? (Math.abs(avgK-t.kcal)/t.kcal<=0.12 ? 'good' : Math.abs(avgK-t.kcal)/t.kcal<=0.25 ? 'mid' : 'low') : '')+
    c18Kpi('Proteína', avgP!=null ? Math.round(avgP)+'<small> g/día</small>' : '—', avgP!=null && t ? 'Objetivo: '+t.p+' g' : '', 'dumbbell', avgP!=null && t ? (avgP>=t.p*0.85 ? 'good' : avgP>=t.p*0.6 ? 'mid' : 'low') : '')+
    c18Kpi('Agua', tvNum(avgW, 1)+'<small> vasos/día</small>', 'Objetivo: '+s.waterGoal+' vasos', 'drop', avgW>=s.waterGoal*0.9 ? 'good' : avgW>=s.waterGoal*0.6 ? 'mid' : 'low')+
    c18Kpi('Días registrados', s.logged+'<small> de '+s.days+'</small>', 'Con alimentos y cantidades', 'calendar')+
    c18Kpi('Verdura o fruta', s.habDays ? Math.round(s.hab.fruitVeg/s.habDays*100)+' %' : '—', s.habDays ? 'de los días que marcaste' : 'Marca el hábito en Registro', 'leaf', s.habDays ? (s.hab.fruitVeg/s.habDays>=0.7 ? 'good' : 'mid') : '')+
  '</div>';
  if(p==="dia") return head+kpis+n18DayDetailHTML(end, s)+'<div class="c18-insw"><h3>Para mejorar</h3>'+c18Insights(n18Insights(s, p))+'</div></section>';
  var kBars = s.perDay.map(function(x){ return {v:x.kcal, l:c18DayLabel(x.d, p), tip:fmtDateLong(x.d)+': '+Math.round(x.kcal)+' kcal', tone:x.healthy===true ? 'good' : x.healthy===false ? 'low' : ''}; });
  var wBars = s.perDay.map(function(x){ return {v:x.water, l:c18DayLabel(x.d, p), tip:fmtDateLong(x.d)+': '+x.water+' vasos', tone:x.water>=s.waterGoal ? 'water-ok' : 'water'}; });
  var foods = Object.keys(s.foods).map(function(k){ return {n:k, c:s.foods[k]}; }).sort(function(a, b){ return b.c-a.c; }).slice(0, 8);
  var gl = Object.keys(N18_GROUPS).map(function(g){ return {g:g, n:s.groups[g]||0}; });
  return head+kpis+
    '<div class="c18-charts">'+
      '<div class="c18-chart"><h3>Calorías por día</h3>'+(s.logged ? c18Bars(kBars, {max:Math.max(t ? t.kcal*1.25 : 0, Math.max.apply(null, kBars.map(function(b){ return b.v; }))) || 1, goal:t ? t.kcal : null, goalLabel:t ? t.kcal+' kcal' : ''}) : '<p class="sub">Usa el modo detallado para ver tus calorías.</p>')+'</div>'+
      '<div class="c18-chart"><h3>Agua por día</h3>'+c18Bars(wBars, {max:Math.max(s.waterGoal+2, Math.max.apply(null, wBars.map(function(b){ return b.v; }))), goal:s.waterGoal, goalLabel:s.waterGoal+' vasos'})+'</div>'+
      (s.logged ? '<div class="c18-chart"><h3>Reparto de tus calorías</h3>'+tvDonutHTML(tvMacroParts({p:s.p, c:s.c, f:s.f}), Math.round(s.kcal/s.logged), 'kcal/día', 'n18per-'+p)+'</div>' : '')+
      (s.logged ? '<div class="c18-chart"><h3>Grupos de alimentos</h3><p class="sub">En cuántos de tus '+s.logged+' días registrados apareció cada grupo.</p>'+n18GroupsHTML(gl, s.logged)+'</div>' : '')+
      (foods.length ? '<div class="c18-chart is-wide"><h3>Lo que más comes</h3><ul class="e18-rl n18-top">'+foods.map(function(x){ return '<li><span>'+esc(x.n)+'</span><i><b style="width:'+Math.round(x.c/foods[0].c*100)+'%"></b></i><em>'+x.c+(x.c===1 ? ' vez' : ' veces')+'</em></li>'; }).join('')+'</ul></div>' : '')+
    '</div>'+
    '<div class="c18-insw"><h3>Qué haces bien y qué mejorar</h3>'+c18Insights(n18Insights(s, p))+'</div>'+
  '</section>';
}
function n18GroupsHTML(gl, logged){
  return '<ul class="n18-groups">'+gl.map(function(x){
    var G = N18_GROUPS[x.g], pct = logged ? Math.round(x.n/logged*100) : 0, need = G.rec>0 ? Math.round(G.rec*100) : null;
    var tone = G.rec<0 ? (pct>40 ? 'low' : pct>15 ? 'mid' : 'good') : need==null ? '' : (pct>=need ? 'good' : pct>=need/2 ? 'mid' : 'low');
    return '<li class="is-'+(tone || 'none')+'"><span>'+esc(G.l)+'</span><i><b style="width:'+pct+'%"></b>'+(need ? '<em style="left:'+need+'%" title="Recomendado"></em>' : '')+'</i><small>'+x.n+' '+(x.n===1 ? 'día' : 'días')+'</small></li>';
  }).join('')+'</ul><p class="n18-gnote">La marca indica lo recomendado: verduras, frutas, proteínas y cereales cada día; lácteos casi a diario; legumbres 3 veces por semana.</p>';
}
function n18DayDetailHTML(d, s){
  var day = tvNutriDay(d), n = n18Nut(d);
  return '<div class="n18-dd"><h3>Lo que comiste el '+esc(fmtDateLong(d))+'</h3>'+
    (day.items.length ? '<ul class="n18-ddl">'+day.items.map(function(it){ return '<li><span><b>'+esc(it.name)+'</b><small>'+esc(TV_MEAL_SHORT[it.meal] || '')+(it.qtyLabel ? ' · '+esc(it.qtyLabel) : '')+'</small></span><span>P '+Math.round(it.p)+' · H '+Math.round(it.c)+' · G '+Math.round(it.f)+'</span><b>'+Math.round(it.kcal)+' kcal</b></li>'; }).join('')+'</ul>'
      : '<p class="sub">'+(typeof n.healthy==="boolean" ? 'Registro básico: '+(n.healthy ? 'comiste sano' : 'no comiste sano')+'.' : 'No registraste alimentos este día.')+'</p>')+
    '<p class="n18-ddw">'+iconSVG('drop',14)+'<span>Agua: <b>'+(day.water||0)+' de '+s.waterGoal+' vasos</b> ('+tvNum((day.water||0)*0.25, 2)+' L)</span></p>'+
    '<ul class="n18-ddh">'+N18_HABITS.map(function(h){ return '<li class="'+(n[h.k]===true ? 'is-on' : '')+'">'+iconSVG(n[h.k]===true ? 'check' : 'minus',12)+'<span>'+esc(h.l)+'</span></li>'; }).join('')+'</ul></div>';
}
function n18Insights(s, p){
  var out = [], t = s.t;
  if(s.rated){ var hp = s.healthy/s.rated; if(hp>=0.7) out.push({t:'Comes sano la mayoría de los días', d:s.healthy+' de '+s.rated+' días los marcaste como saludables. ¡Sigue así!', icon:'check', tone:'good'}); else out.push({t:'Menos de la mitad de tus días fueron saludables', d:'Elige un solo cambio para esta semana: por ejemplo, verdura en la comida y la cena.', icon:'alert', tone:hp>=0.4 ? 'mid' : 'low'}); }
  if(s.logged && t){
    var avgP = s.p/s.logged, avgK = s.kcal/s.logged;
    if(avgP < t.p*0.8) out.push({t:'Te falta proteína', d:'Comes unos '+Math.round(avgP)+' g al día y tu objetivo es '+t.p+' g. Añade huevo, legumbres, pollo, pescado o yogur a tus comidas.', icon:'dumbbell', tone:'mid'});
    else out.push({t:'Llegas a tu proteína', d:'Unos '+Math.round(avgP)+' g al día: ayuda a mantener tu músculo y a sentirte con saciedad.', icon:'check', tone:'good'});
    if(avgK > t.kcal*1.15) out.push({t:'Comes más calorías de tu objetivo', d:'Unas '+Math.round(avgK-t.kcal)+' kcal de más al día. Revisa raciones, bebidas con azúcar y picoteo.', icon:'flame', tone:'mid'});
    else if(avgK < t.kcal*0.75) out.push({t:'Comes bastante menos de lo que necesitas', d:'Un déficit muy grande cansa y es difícil de sostener. Si no lo buscas, añade una merienda nutritiva.', icon:'info', tone:'mid'});
    if(s.fibDays && s.fib/s.fibDays < 20) out.push({t:'Poca fibra', d:'Unos '+Math.round(s.fib/s.fibDays)+' g al día (lo recomendado son 25 g). Suma verdura, fruta entera, legumbres y cereales integrales.', icon:'leaf', tone:'mid'});
  }
  if(s.logged>=3){
    var ver = (s.groups.ver||0)/s.logged, fru = (s.groups.fru||0)/s.logged, leg = (s.groups.leg||0)/s.logged, ul = (s.groups.ultra||0)/s.logged;
    if(ver<0.6) out.push({t:'Te faltan verduras', d:'Aparecen en '+(s.groups.ver||0)+' de tus '+s.logged+' días. Intenta llenar medio plato de verduras en la comida y la cena.', icon:'leaf', tone:'low'});
    if(fru<0.6) out.push({t:'Comes poca fruta', d:'Una o dos piezas al día, enteras mejor que en jugo.', icon:'leaf', tone:'mid'});
    if(p!=="dia" && leg<0.3) out.push({t:'Casi no comes legumbres', d:'Lentejas, frijoles o garbanzos 3 veces por semana aportan proteína y fibra.', icon:'utensils', tone:'mid'});
    if(ul>0.4) out.push({t:'Muchos ultraprocesados', d:'Aparecen en '+(s.groups.ultra||0)+' de tus '+s.logged+' días. Cambia uno al día por fruta, frutos secos o yogur natural.', icon:'alert', tone:'low'});
  }
  var avgW = s.days ? s.water/s.days : 0;
  if(avgW < s.waterGoal*0.75) out.push({t:'Bebes poca agua', d:'Unos '+tvNum(avgW, 1)+' vasos al día de '+s.waterGoal+'. Ten una botella a la vista y bebe con cada comida.', icon:'drop', tone:'mid'});
  else out.push({t:'Te hidratas bien', d:'Unos '+tvNum(avgW, 1)+' vasos al día.', icon:'drop', tone:'good'});
  if(s.habDays && s.hab.planTomorrow/s.habDays>=0.5) out.push({t:'Planificas tus comidas', d:'Planificar es lo que más ayuda a comer mejor sin esfuerzo.', icon:'calendar', tone:'good'});
  if(!s.logged) out.push({t:'Prueba el modo detallado unos días', d:'Así podemos decirte qué grupos de alimentos te faltan y cuánta proteína comes.', icon:'info', tone:'info'});
  return out;
}

/* ---------- Eventos ---------- */
document.addEventListener('click', function(e){
  var t = e.target && e.target.closest ? e.target : null; if(!t) return;
  if(!(state.activeTab==="cuerpo" && state.cuerpoSubtab==="alimentacion")) return;
  var b, d = state.selectedDate;
  if((b = t.closest('[data-n18-mode]'))){ n18SaveProf({nutriMode:b.getAttribute('data-n18-mode')}); renderAlimentacion(); return; }
  if((b = t.closest('[data-n18-healthy]'))){ var v = b.getAttribute('data-n18-healthy')==="1"; mutateDay(d, function(day){ day.nutrition.healthy = day.nutrition.healthy===v ? null : v; }); tvToast('Anotado.', 'ok'); renderAlimentacion(); return; }
  if((b = t.closest('[data-n18-hab]'))){ var k = b.getAttribute('data-n18-hab'); mutateDay(d, function(day){ day.nutrition[k] = day.nutrition[k]===true ? null : true; }); try{ gamChallengesRefresh(); }catch(err){} renderAlimentacion(); return; }
  if((b = t.closest('[data-n18-day]'))){ state.selectedDate = b.getAttribute('data-n18-day'); renderAll(); window.scrollTo(0, 0); return; }
  if((b = t.closest('[data-n18-rec]'))){ state.nutriSubtab = "recetas"; state.n18Rec = b.getAttribute('data-n18-rec'); renderAlimentacion(); return; }
  if((b = t.closest('[data-n18-qty]'))){ n18EditQty(b.getAttribute('data-n18-qty')); return; }
  if((b = t.closest('[data-n18-per]'))){ state.n18Per = b.getAttribute('data-n18-per'); renderAlimentacion(); return; }
  if(t.closest('[data-n18-rnew]')){
    var kind = ($('#n18-rk')||{}).value || "agua", days = +(($('#n18-rd')||{}).value) || 7;
    var r = {id:"nr_"+Date.now().toString(36), kind:kind, days:days, start:todayISO(), status:"activo", createdAt:nowISO()};
    if(kind==="plan") r.planId = ($('#n18-rp')||{}).value || (TV_DIET_PLANS[0]||{}).id;
    n18SaveProf({nutriRetos:n18Retos().concat([r])});
    tvToast('Reto creado: '+n18RetoTitle(r)+'. Regístralo cada día.', 'ok');
    state.nutriSubtab = kind==="plan" ? "recetas" : "registro"; if(kind==="plan") state.n18Rec = "planes";
    renderAlimentacion(); window.scrollTo(0, 0); return;
  }
  if((b = t.closest('[data-n18-rdel]'))){
    var id = b.getAttribute('data-n18-rdel');
    armDangerButton(b, '¿Seguro?', function(){ n18SaveProf({nutriRetos:n18Retos().filter(function(x){ return x.id!==id; })}); renderAlimentacion(); });
  }
});
document.addEventListener('change', function(e){
  if(e.target && e.target.id==="n18-rk"){ var w = document.getElementById('n18-rp-w'); if(w) w.hidden = e.target.value!=="plan"; }
});
/* «Usar este plan» deja el registro en modo detallado y vuelve a Registro */
var _n18Wire = tvWireNutri;
tvWireNutri = function(){
  _n18Wire();
  $all('[data-nutri-plan-use]').forEach(function(b){ b.addEventListener('click', function(){ if(state.nutriSubtab==="hoy"){ state.nutriSubtab = "registro"; if(n18Mode()!=="detallado") n18SaveProf({nutriMode:"detallado"}); } }); });
  var w = document.getElementById('n18-rp-w'), k = document.getElementById('n18-rk'); if(w && k) w.hidden = k.value!=="plan";
};
/* El banner de retos de alimentación activos en Registro */
function n18ActiveRetosNote(){
  var act = n18Retos().filter(function(r){ var p = n18RetoProg(r); return r.status!=="abandonado" && !p.done && todayISO()<=p.end; });
  return act.length ? act : null;
}
var _n18Reg = n18RegHTML;
n18RegHTML = function(){
  var h = _n18Reg(), act = n18ActiveRetosNote(); if(!act) return h;
  var d = state.selectedDate;
  var note = '<section class="card n18-rnote tv-span-all"><span class="rt18-banner-ic">'+iconSVG('flag',16)+'</span><div><small>Tus retos de alimentación</small>'+act.map(function(r){
    var ok = n18RetoDayOk(r, d), p = n18RetoProg(r);
    return '<p>'+iconSVG(ok ? 'check' : 'minus',12)+'<span><b>'+esc(n18RetoTitle(r))+'</b> · '+p.ok+' de '+r.days+(ok ? ' · hoy cumplido' : ' · '+esc((N18_RETO_KINDS[r.kind]||{}).d || ''))+'</span></p>';
  }).join('')+'</div><button type="button" class="btn ghost" data-n18-rec="retos">Ver retos</button></section>';
  return h.replace(/(<section class="card n18-reg-h[^]*?<\/section>)/, '$1'+note);
};
