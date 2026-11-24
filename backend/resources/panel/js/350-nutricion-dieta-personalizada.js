/* =====================================================================
   Nutrición · dieta personalizada
   La persona arma su dieta con ingredientes (en gramos o en unidades) y la app calcula al momento
   calorías, proteína, hidratos y grasa, el reparto en % de las calorías y cuánto cubre de su
   objetivo. Se guarda en config/nutritionDiets ({items, active, ingredients}).
   La dieta activa se convierte en tareas del día: cada comida se marca en «Hoy», se suma al
   registro de comidas (nutritionLog, con dietId/dietMeal) y la tarea «Nutrición» del Inicio pasa a
   contar las comidas de la dieta (2/4…). Completarlas todas da XP («dieta_cumplida»).
   Valores por 100 g: USDA FoodData Central; arepa, maíz tierno, papa criolla, plátanos y yuca de la
   Tabla de Composición de Alimentos Colombianos (ICBF); panela y queso campesino de etiqueta.
   ===================================================================== */
TV_EXTRA_ACCESS_ITEMS.push({key:"cuerpo/dieta", label:"Nutrición · dieta personalizada", group:"Cuerpo"});
GAM_XP_VALUES.dieta_cumplida = 20;
var TV_FOOD_CATS = {mio:"Mis ingredientes", prot:"Proteínas", lact:"Lácteos", cer:"Cereales y tubérculos", leg:"Legumbres", fru:"Frutas", ver:"Verduras", gra:"Grasas y frutos secos", otr:"Otros"};
// [id, nombre, categoría, kcal, proteína, hidratos, grasa (por 100 g), unidad, gramos por unidad, otros nombres para buscar]
var TV_FOODS_RAW = [
  ["pollo_pechuga","Pechuga de pollo (cocida, sin piel)","prot",165,31,0,3.6,"filete",120,"pollo asado a la plancha"],
  ["pollo_pechuga_cruda","Pechuga de pollo (cruda)","prot",120,22.5,0,2.6,"filete",150,"pollo"],
  ["pollo_muslo","Muslo de pollo (cocido, sin piel)","prot",209,26,0,10.9,"muslo",95,"pollo pernil contramuslo"],
  ["res_molida","Carne molida de res 90/10 (cocida)","prot",217,26.1,0,11.7,"porción",100,"carne res molida hamburguesa"],
  ["cerdo_lomo","Lomo de cerdo (cocido)","prot",143,26.2,0,3.5,"porción",100,"cerdo"],
  ["tocineta","Tocineta (cocida)","prot",541,37,1.4,41.8,"tira",8,"tocino bacon"],
  ["pavo_lonchas","Pechuga de pavo en lonchas","prot",104,17.1,4.2,1.7,"lonja",25,"jamon de pavo fiambre"],
  ["atun_agua","Atún en agua (escurrido)","prot",116,25.5,0,0.8,"lata escurrida",120,"atun lata"],
  ["atun_aceite","Atún en aceite (escurrido)","prot",198,29.1,0,8.2,"lata escurrida",120,"atun lata"],
  ["salmon","Salmón (cocido)","prot",206,22.1,0,12.4,"filete",120,"pescado"],
  ["tilapia","Tilapia (cocida)","prot",128,26.2,0,2.7,"filete",120,"pescado mojarra"],
  ["camarones","Camarones (cocidos)","prot",99,24,0.2,0.3,"","","langostinos mariscos"],
  ["huevo","Huevo entero","prot",143,12.6,0.7,9.5,"unidad",50,"huevos"],
  ["clara","Clara de huevo","prot",52,10.9,0.7,0.2,"unidad",33,"claras huevo"],
  ["tofu","Tofu firme","prot",144,17.3,2.8,8.7,"","","soya"],
  ["whey","Proteína en polvo de suero (valor típico)","prot",400,80,10,5,"scoop",30,"whey proteina batido"],
  ["leche_entera","Leche entera","lact",61,3.2,4.8,3.3,"vaso (240 ml)",240,"leche"],
  ["leche_semi","Leche semidescremada","lact",50,3.3,4.8,2,"vaso (240 ml)",240,"leche deslactosada"],
  ["leche_desc","Leche descremada","lact",34,3.4,5,0.1,"vaso (240 ml)",240,"leche deslactosada"],
  ["yogur_natural","Yogur natural entero","lact",61,3.5,4.7,3.3,"vaso",200,"yogurt"],
  ["yogur_griego","Yogur griego natural 0 %","lact",59,10.2,3.6,0.4,"vaso",170,"yogurt griego"],
  ["queso_campesino","Queso campesino / fresco","lact",300,20,0,23,"tajada",30,"queso fresco"],
  ["queso_mozzarella","Queso mozzarella semidescremado","lact",254,24.3,2.8,15.9,"tajada",20,"queso"],
  ["queso_cottage","Queso cottage","lact",98,11.1,3.4,4.3,"","","queso requeson"],
  ["arroz_blanco","Arroz blanco (cocido)","cer",130,2.7,28.2,0.3,"taza",158,"arroz"],
  ["arroz_integral","Arroz integral (cocido)","cer",111,2.6,23,0.9,"taza",195,"arroz"],
  ["avena","Avena en hojuelas (cruda)","cer",379,13.2,67.7,6.5,"½ taza",40,"avena copos"],
  ["pan_integral","Pan integral","cer",252,12.4,42.7,3.5,"tajada",30,"pan tajado"],
  ["pan_blanco","Pan blanco","cer",266,7.6,50.6,3.3,"tajada",25,"pan tajado"],
  ["pasta","Pasta (cocida)","cer",158,5.8,30.9,0.9,"taza",140,"espagueti macarrones fideos"],
  ["arepa","Arepa de maíz blanco (sin sal)","cer",156,3.4,34.5,0.5,"arepa mediana",80,"arepa"],
  ["maiz_tierno","Maíz tierno (mazorca)","cer",141,4.7,27.8,1.2,"","","mazorca choclo"],
  ["papa","Papa (cocida con cáscara)","cer",87,1.9,20.1,0.1,"mediana",150,"papa patata"],
  ["papa_criolla","Papa criolla (cocida)","cer",67,1.4,15.3,0.1,"unidad",30,"papa"],
  ["batata","Batata o camote (asado)","cer",90,2,20.7,0.2,"mediana",130,"boniato"],
  ["yuca","Yuca (cocida)","cer",140,0.7,33.9,0.2,"porción",100,"mandioca"],
  ["platano_maduro","Plátano maduro (cocido)","cer",124,1,29.6,0.2,"","","platano"],
  ["platano_maduro_frito","Plátano maduro (frito)","cer",236,1.2,46.4,5,"","","platano tajadas"],
  ["platano_verde","Plátano verde (cocido)","cer",128,0.9,30.6,0.3,"","","platano"],
  ["quinua","Quinua (cocida)","cer",120,4.4,21.3,1.9,"taza",185,"quinoa"],
  ["tortilla_maiz","Tortilla de maíz","cer",218,5.7,44.6,2.9,"unidad",26,"tortilla"],
  ["cuscus","Cuscús (cocido)","cer",112,3.8,23.2,0.2,"taza",157,"couscous"],
  ["frijol","Fríjoles rojos (cocidos)","leg",127,8.7,22.8,0.5,"taza",177,"frijoles frijol"],
  ["lenteja","Lentejas (cocidas)","leg",116,9,20.1,0.4,"taza",198,"lentejas"],
  ["garbanzo","Garbanzos (cocidos)","leg",164,8.9,27.4,2.6,"taza",164,"garbanzo"],
  ["arveja","Arvejas (cocidas)","leg",84,5.4,15.6,0.2,"taza",160,"guisantes chicharos"],
  ["hummus","Hummus","leg",166,7.9,14.3,9.6,"cucharada",15,"humus"],
  ["banano","Banano","fru",89,1.1,22.8,0.3,"mediano",118,"platano banana guineo"],
  ["manzana","Manzana","fru",52,0.3,13.8,0.2,"mediana",180,""],
  ["naranja","Naranja","fru",47,0.9,11.8,0.1,"mediana",130,""],
  ["mandarina","Mandarina","fru",53,0.8,13.3,0.3,"unidad",88,""],
  ["fresas","Fresas","fru",32,0.7,7.7,0.3,"taza",150,"frutillas"],
  ["mango","Mango","fru",60,0.8,15,0.4,"taza",165,""],
  ["papaya","Papaya","fru",43,0.5,10.8,0.3,"taza",145,"lechosa"],
  ["pina","Piña","fru",50,0.5,13.1,0.1,"taza",165,"pina ananas"],
  ["uvas","Uvas","fru",69,0.7,18.1,0.2,"taza",150,""],
  ["sandia","Sandía (patilla)","fru",30,0.6,7.6,0.2,"taza",150,"patilla"],
  ["pera","Pera","fru",57,0.4,15.2,0.1,"mediana",180,""],
  ["kiwi","Kiwi","fru",61,1.1,14.7,0.5,"unidad",70,""],
  ["arandanos","Arándanos","fru",57,0.7,14.5,0.3,"taza",148,"blueberries"],
  ["guayaba","Guayaba","fru",68,2.6,14.3,1,"unidad",55,""],
  ["maracuya","Maracuyá (pulpa)","fru",97,2.2,23.4,0.7,"","","parchita fruta de la pasion"],
  ["aguacate","Aguacate","fru",160,2,8.5,14.7,"½ unidad",100,"palta"],
  ["limon","Limón","fru",29,1.1,9.3,0.3,"","",""],
  ["jugo_naranja","Jugo de naranja natural","fru",45,0.7,10.4,0.2,"vaso (240 ml)",240,"zumo"],
  ["tomate","Tomate","ver",18,0.9,3.9,0.2,"mediano",120,""],
  ["cebolla","Cebolla","ver",40,1.1,9.3,0.1,"","",""],
  ["lechuga","Lechuga","ver",15,1.4,2.9,0.2,"taza",36,"ensalada"],
  ["espinaca","Espinaca","ver",23,2.9,3.6,0.4,"taza",30,"espinacas"],
  ["brocoli","Brócoli","ver",34,2.8,6.6,0.4,"taza",90,"brocoli"],
  ["zanahoria","Zanahoria","ver",41,0.9,9.6,0.2,"mediana",60,""],
  ["pepino","Pepino","ver",15,0.7,3.6,0.1,"","","cohombro"],
  ["pimenton","Pimentón rojo","ver",31,1,6,0.3,"","","pimiento morron"],
  ["champinones","Champiñones","ver",22,3.1,3.3,0.3,"","","hongos setas"],
  ["calabacin","Calabacín (zucchini)","ver",17,1.2,3.1,0.3,"","","zucchini"],
  ["coliflor","Coliflor","ver",25,1.9,5,0.3,"","",""],
  ["habichuela","Habichuelas (judías verdes)","ver",31,1.8,7,0.2,"","","judias verdes ejotes vainitas"],
  ["repollo","Repollo","ver",25,1.3,5.8,0.1,"","","col"],
  ["ahuyama","Ahuyama (calabaza)","ver",26,1,6.5,0.1,"","","zapallo calabaza auyama"],
  ["remolacha","Remolacha","ver",43,1.6,9.6,0.2,"","","betabel"],
  ["aceite_oliva","Aceite de oliva","gra",884,0,0,100,"cucharada",14,"aceite"],
  ["aceite_vegetal","Aceite vegetal","gra",884,0,0,100,"cucharada",14,"aceite girasol canola"],
  ["mantequilla","Mantequilla","gra",717,0.9,0.1,81.1,"cucharadita",5,"margarina"],
  ["mantequilla_mani","Mantequilla de maní","gra",588,25.1,19.6,50.4,"cucharada",16,"crema de cacahuate"],
  ["mani","Maní tostado","gra",585,24.4,21.3,49.7,"puñado",30,"cacahuate cacahuete"],
  ["almendras","Almendras","gra",579,21.2,21.6,49.9,"puñado",30,""],
  ["nueces","Nueces","gra",654,15.2,13.7,65.2,"puñado",30,"nuez"],
  ["chia","Semillas de chía","gra",486,16.5,42.1,30.7,"cucharada",12,"chia"],
  ["mayonesa","Mayonesa","gra",680,1,0.6,74.9,"cucharada",14,""],
  ["azucar","Azúcar","otr",387,0,100,0,"cucharadita",4,""],
  ["panela","Panela","otr",376,0,94,0,"trozo",20,"piloncillo rapadura"],
  ["miel","Miel","otr",304,0.3,82.4,0,"cucharada",21,""],
  ["chocolate","Chocolate oscuro 70-85 %","otr",598,7.8,45.9,42.6,"cuadrito",10,"chocolate"],
  ["cafe","Café negro","otr",1,0.1,0,0,"taza (240 ml)",240,"tinto"],
  ["ketchup","Salsa de tomate (kétchup)","otr",101,1,27.4,0.1,"cucharada",17,"ketchup"]
];
var TV_FOODS = TV_FOODS_RAW.map(function(r){ return {id:r[0], name:r[1], cat:r[2], kcal:r[3], p:r[4], c:r[5], f:r[6], u:r[7]||"", ug:+r[8]||0, alias:r[9]||""}; });

function tvFoodNorm(s){ return String(s||"").toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[^a-z0-9 ]+/g, " ").replace(/\s+/g, " ").trim(); }
function tvFoodsAll(){
  var mine = (state.nutriIngredients||[]).filter(function(x){ return x && x.id && x.name; }).map(function(x){ return Object.assign({cat:"mio", custom:true, alias:""}, x); });
  return mine.concat(TV_FOODS);
}
function tvFoodSearch(q, limit){
  var n = tvFoodNorm(q); if(!n) return [];
  var words = n.split(" "), out = [];
  // Primero lo que empieza igual, luego lo que tiene esa palabra; a igualdad, el orden de la lista
  // (tus ingredientes primero y, por ejemplo, el pollo cocido antes que el crudo).
  tvFoodsAll().forEach(function(f, i){
    var nm = tvFoodNorm(f.name), hay = nm+" "+tvFoodNorm(f.alias);
    if(!words.every(function(w){ return hay.indexOf(w)>=0; })) return;
    var s = nm.indexOf(n)===0 ? 0 : ((" "+nm).indexOf(" "+words[0])>=0 ? 1 : 2);
    out.push({f:f, s:s, i:i});
  });
  out.sort(function(a, b){ return a.s-b.s || a.i-b.i; });
  return out.slice(0, limit||8).map(function(x){ return x.f; });
}
function tvUnitLabel(u, ug){ return u ? (u.indexOf("(")>=0 ? u : u+" ("+tvNum(ug, 1)+" g)") : "g"; }
function tvDietNum(s){ var v = parseFloat(String(s==null?"":s).replace(",", ".")); return isFinite(v) ? v : 0; }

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
      '<span class="tv-diet-res-name"><b>'+esc(f.name)+'</b><small>'+esc(TV_FOOD_CATS[f.cat]||'')+(f.u && f.ug ? ' · '+esc(tvUnitLabel(f.u, f.ug)) : '')+'</small></span>'+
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
  if((b = t.closest('[data-diet-pick]'))){ e.preventDefault(); var pp = b.getAttribute('data-diet-pick').split('|'), food = tvFoodsAll().filter(function(f){ return f.id===pp[1]; })[0]; if(food) tvDietAddFood(pp[0], food); return; }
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

/* ---------- Recordatorios ---------- */
/* Entiende: «en 20 minutos», «en una hora», «a las 18:30», «a las 8 de la tarde», «mañana a las 9»,
   «a las 7 y media», «al mediodía», «esta noche» y «todos los días a las 8». */
function tvCoachParseWhen(text, nowD){
  var now = nowD || new Date(), low = tvCoachNorm(text), m, used = [];
  var rel = /\ben (\d+|un|una|media|medio) ?(minutos?|mins?|horas?|h)\b/.exec(low) || /\ben (media hora|un cuarto de hora|un rato)\b/.exec(low);
  if(rel){
    var mins;
    if(rel[1]==="media hora") mins = 30; else if(rel[1]==="un cuarto de hora") mins = 15; else if(rel[1]==="un rato") mins = 30;
    else { var n = rel[1]==="un" || rel[1]==="una" ? 1 : rel[1]==="media" || rel[1]==="medio" ? 0.5 : +rel[1]; mins = /^h/.test(rel[2]) ? n*60 : n; }
    if(mins>0 && mins<=7*24*60) return {date:new Date(now.getTime() + mins*60000), used:[rel[0]]};
  }
  var dayOff = /\bpasado manana\b/.test(low) ? 2 : (/\bmanana\b/.test(low.replace(/de la manana|por la manana/g, "")) ? 1 : 0);
  if(dayOff) used.push(dayOff===2 ? "pasado manana" : "manana");
  var h = null, mi = 0, mer = null, literal = /todos los dias|cada dia|a diario/.test(low);
  if((m = /\b(?:a|para) (?:las|la) (\d{1,2})(?:[:.h](\d{2}))?(?: ?(?:h|hs|horas))?(?: y (media|cuarto))?(?: menos cuarto)?(?: (?:de la |por la )?(manana|tarde|noche|am|pm))?/.exec(low))){
    h = +m[1]; mi = m[2] ? +m[2] : (m[3]==="media" ? 30 : m[3]==="cuarto" ? 15 : 0); mer = m[4] || null; if(m[2]) literal = true;
    if(/menos cuarto/.test(m[0])){ h = h-1; mi = 45; }
    used.push(m[0]);
  } else if((m = /\b(\d{1,2})[:h](\d{2})\b/.exec(low))){ h = +m[1]; mi = +m[2]; literal = true; used.push(m[0]); }
  else if(/\bal mediodia\b/.test(low)){ h = 12; used.push("al mediodia"); }
  else if(/\besta noche\b/.test(low)){ h = 21; used.push("esta noche"); }
  else if(/\besta tarde\b/.test(low)){ h = 17; used.push("esta tarde"); }
  else if(dayOff && /\bpor la manana\b/.test(low)){ h = 9; used.push("por la manana"); }
  if(h==null){ if(dayOff){ h = 9; } else return null; }
  if(h<0 || h>23 || mi>59) return null;
  if(mer==="noche" && h===12) h = 0;
  else if(mer==="tarde" || mer==="pm" || (mer==="noche" && h>=6)){ if(h<12) h += 12; }
  else if((mer==="manana" || mer==="am") && h===12) h = 0;
  var d = new Date(now.getFullYear(), now.getMonth(), now.getDate() + dayOff, h, mi, 0, 0);
  if(!mer && !literal && h<=12){
    if(dayOff){ if(h>=1 && h<=6) d.setHours(h+12); }
    else if(d <= now && h<12){ var pmD = new Date(d.getTime() + 12*3600000); if(pmD > now) d = pmD; }
  }
  if(!dayOff && d <= now) d = new Date(d.getTime() + 864e5);
  return {date:d, used:used};
}
function tvCoachReminderText(text){
  var s = " "+String(text)+" ";
  s = s.replace(/\b(por favor|porfa)\b/gi, " ")
       .replace(/\b(recu[eé]rdame|recordarme|av[ií]same|recu[eé]rdamelo|pon(?:me)? un recordatorio(?: para)?|crea un recordatorio(?: para)?|recordatorio(?: para)?)(?=\s|$|[,.:;!?])/gi, " ")
       .replace(/\b(todos los d[ií]as|cada d[ií]a|a diario)(?=\s|$|[,.:;!?])/gi, " ")
       .replace(/\ben (\d+|un|una|media|medio) ?(minutos?|mins?|horas?|h)\b/gi, " ")
       .replace(/\ben (media hora|un cuarto de hora|un rato)\b/gi, " ")
       .replace(/\b(?:a|para) (?:las|la) \d{1,2}(?:[:.h]\d{2})?(?: ?(?:h|hs|horas))?(?: y (?:media|cuarto))?(?: menos cuarto)?(?: (?:de la |por la )?(?:ma(?:ñ|n)ana|tarde|noche|am|pm))?(?=\s|$|[,.:;!?])/gi, " ")
       .replace(/\b\d{1,2}[:h]\d{2}\b/g, " ")
       .replace(/\b(al mediod[ií]a|esta noche|esta tarde|por la ma(?:ñ|n)ana|de la ma(?:ñ|n)ana|de la tarde|de la noche)(?=\s|$|[,.:;!?])/gi, " ")
       .replace(/\b(pasado )?ma(?:ñ|n)ana(?=\s|$|[,.:;!?])/gi, " ")
       .replace(/\s+/g, " ").trim()
       .replace(/^(que|de|a|para|el|la)\s+/i, "").replace(/^(que)\s+/i, "")
       .replace(/[\s,.;:!¡?¿-]+$/g, "").replace(/^[\s,.;:!¡?¿-]+/g, "");
  return s;
}
function tvCoachReminderFrom(text){
  var when = tvCoachParseWhen(text), what = tvCoachReminderText(text), daily = /todos los dias|cada dia|a diario/.test(tvCoachNorm(text));
  if(!what) what = "tu recordatorio";
  if(!when){ tvCoach.pending = {text:what, repeat:daily ? "daily" : null}; return tvCoachSay("¿A qué hora te recuerdo «"+what+"»? Por ejemplo: «a las 18:30» o «en 20 minutos»."); }
  return tvCoachAddReminder(what, when.date, daily ? "daily" : null);
}
function tvCoachAddReminder(what, date, repeat){
  var r = {id:cid("rem"), text:what, at:date.toISOString(), repeat:repeat||null, done:false, createdAt:nowISO()};
  tvCoachR().items.push(r); tvCoachSaveRem();
  var acts = [{l:"Mis recordatorios", act:"rem-list"}, {l:"Cancelar", act:"rem-cancel:"+r.id}];
  if(("Notification" in window) && Notification.permission==="default") acts.push({l:"Avisos del navegador", act:"notify"});
  return tvCoachSay("Listo ✅ Te recuerdo «"+what+"» "+(repeat==="daily" ? "todos los días a las "+tvCoachHM(date) : tvCoachWhenLabel(date))+".", {actions:acts});
}
function tvCoachListReminders(){
  var items = tvCoachR().items.filter(function(x){ return !x.done; }).sort(function(a,b){ return String(a.at).localeCompare(String(b.at)); });
  if(!items.length) return tvCoachSay("No tienes recordatorios pendientes. Pídeme uno, por ejemplo: «recuérdame estirar en 30 minutos».", {actions:[{l:"Crear uno", act:"fill:Recuérdame "}]});
  return tvCoachSay((items.length===1 ? "Tienes 1 recordatorio:" : "Tienes "+items.length+" recordatorios:")+"\n"+items.slice(0,6).map(function(x){ return "• "+x.text+" — "+(x.repeat==="daily" ? "cada día a las "+tvCoachHM(x.at) : tvCoachWhenLabel(x.at)); }).join("\n"),
    {actions:items.slice(0,3).map(function(x){ return {l:"Cancelar «"+(x.text.length>18 ? x.text.slice(0,17)+"…" : x.text)+"»", act:"rem-cancel:"+x.id}; })});
}
function tvCoachFire(r){
  if(r.repeat==="daily"){ var nx = new Date(Date.parse(r.at)); while(nx.getTime() <= Date.now()) nx = new Date(nx.getTime() + 864e5); r.at = nx.toISOString(); }
  else r.done = true;
  tvCoachSaveRem();
  tvCoachSay("⏰ Recordatorio: **"+r.text+"**", {banner:true, actions:[{l:"Hecho", act:"rem-done:"+r.id}, {l:"10 min más", act:"rem-snooze:"+r.id}]});
  try{ if(document.hidden && ("Notification" in window) && Notification.permission==="granted") new Notification(TV_COACH_NAME, {body:"⏰ "+r.text, tag:r.id}); }catch(e){}
}

/* ---------- Avisos que llegan solos (uno por franja y día) ---------- */
function tvCoachGreeting(){
  var t = tvCoachT(), first = !t.messages.length, name = tvCoachFirstName();
  var n = clamp(dayNumberFor(todayISO()), 0, TOTAL_DAYS), habits = tvHabitsFor(todayISO()), pend = habits.filter(function(h){ return !h.done; });
  var hello = tvGreetingWord()+(name ? ", "+name : "")+" 👋";
  if(first) tvCoachSay(hello+" Soy tu coach de The Value. Te escribiré para recordarte tus prácticas y tus metas, y darte algún consejo.", {banner:true});
  else tvCoachSay(hello+(n>=1 && n<=TOTAL_DAYS ? " Hoy es el día "+n+" de "+TOTAL_DAYS+"." : ""), {banner:true});
  tvCoachSay(tvCoachTodayText(habits, pend), {actions: pend.length ? tvCoachHabitActions(pend) : []});
  if(first) tvCoachSay("Escríbeme cuando quieras. Por ejemplo: «recuérdame beber agua a las 17:00» o «¿qué entreno hoy?».");
}
function tvCoachNudge(slot){
  var today = todayISO(), habits = tvHabitsFor(today), pend = habits.filter(function(h){ return !h.done; });
  if(slot==="mediodia"){
    if(!tvPlanKeyAllowed("cuerpo/alimentacion")) return;
    var t = tvNutriTargets(), day = tvNutriDay(today), goal = t ? t.water : 8;
    if(day.water < Math.ceil(goal/2)) return tvCoachSay("💧 Llevas "+day.water+" de "+goal+" vasos de agua. Un vaso ahora te ayuda a mantener la energía de la tarde.", {banner:true, actions:[{l:"+1 vaso", act:"water+1"}, {l:"Ver Nutrición", go:"cuerpo:alimentacion"}]});
    if(!day.items.length) return tvCoachFood(true);
  } else if(slot==="tarde"){
    if(pend.length>=3) return tvCoachSay("Te quedan "+pend.length+" prácticas para cerrar el día: "+tvCoachList(pend.map(function(h){ return h.label; }))+". ¿Empezamos por la más corta?", {banner:true, actions:tvCoachHabitActions(pend)});
    var all = state.fisicoEntrenamientos||[], since = addDaysISO(today, -2);
    if(!all.some(function(e){ return e.date && e.date>=since; })) return tvCoachWorkout(true);
  } else if(slot==="noche"){
    var j = habits.filter(function(h){ return h.id==="journal"; })[0];
    if(j && !j.done && tvCoachCan("journal")) return tvCoachSay("🌙 Antes de dormir: escribe dos líneas en Mi diario. ¿Qué aprendiste hoy?", {banner:true, actions:[{l:"Escribir en Mi diario", go:"journal:escribir"}]});
  }
}
function tvCoachEvent(type, text, data){
  if(!tvCoachActive()) return;
  if(!state.coachThreadLoaded){ tvCoach.events.push([type, text, data]); return; }
  if(type==="level_up") tvCoachSay("🏆 "+text+" Cada nivel es la suma de días como hoy.", {banner:true, actions:[{l:"Ver mi evolución", go:"evolucion"}]});
  else if(type==="badge") tvCoachSay("🏅 "+text+". ¡Enhorabuena!", {banner:true, actions:[{l:"Ver mis logros", go:"evolucion:logros"}]});
  else if(type==="reto_diario") tvCoachSay("🎯 "+text+". ¿Te animas hoy?", {banner:true, actions:[{l:"Ver el reto", go:"retos"}]});
  else if(type==="concept" && data) tvCoachSay("✨ Tu IA de Value tiene un concepto nuevo: **«"+data.titular+"»** ("+data.score+"/100). Tu acción de esta semana: "+data.recomendacion, {banner:state.activeTab!=="analisis" && !document.querySelector('[data-cpt-modal]'), actions:[{l:"Ver mi concepto", go:"analisis:concepto"}]});
  else if(type==="workout" && data) tvCoachSay("¡Bien hecho! 💪 "+data.minutes+" min y unas "+data.kcal+" kcal con «"+data.name+"». Bebe agua y estira un poco.");
}
var tvCoachGamNotify = gamNotifySelf;
gamNotifySelf = function(type, text, icon, refId){
  var r = tvCoachGamNotify.apply(this, arguments);
  if(type==="level_up" || type==="badge" || type==="reto_diario") try{ tvCoachEvent(type, text); }catch(e){}
  return r;
};
function tvCoachTick(){
  if(!tvCoachActive()){ tvCoachEnsureUI(); return; }
  tvCoachClock();
  if(!tvCoachReady()) return;
  if(tvCoach.events.length){ var ev = tvCoach.events.splice(0); ev.forEach(function(e){ tvCoachEvent(e[0], e[1], e[2]); }); }
  var now = Date.now(), today = todayISO(), t = tvCoachT();
  tvCoachR().items.forEach(function(r){ if(!r.done && r.at && Date.parse(r.at) <= now) tvCoachFire(r); });
  if(now - tvCoach.bootAt < 3500) return;
  if(t.lastGreet!==today){ t.lastGreet = today; tvCoachSave(); tvCoachGreeting(); return; }
  if(t.muted) return;
  var d = new Date(), h = d.getHours() + d.getMinutes()/60;
  var slot = h>=13 && h<16 ? "mediodia" : h>=18 && h<21 ? "tarde" : h>=21 && h<23.5 ? "noche" : null;
  if(!slot || t.nudges[today+":"+slot]) return;
  t.nudges[today+":"+slot] = 1; tvCoachSave();
  tvCoachNudge(slot);
}

/* ---------- Interfaz: borde de la pantalla, aviso tipo notificación y teléfono ---------- */
function tvCoachEnsureUI(){
  var ln = document.getElementById('tv-coach-launcher');
  if(!tvCoachActive()){
    if(myUid() && !tvCoach.retry) tvCoach.retry = setTimeout(function(){ tvCoach.retry = null; tvCoachEnsureUI(); }, 1500);
    if(ln) ln.parentNode.removeChild(ln);
    var bn = document.getElementById('tv-coach-banner'); if(bn) bn.parentNode.removeChild(bn);
    if(tvCoach.open) tvCoachClose(true);
    return;
  }
  if(!ln){
    ln = document.createElement('button'); ln.type = 'button'; ln.id = 'tv-coach-launcher'; ln.className = 'tv-coach-launcher is-tucked';
    ln.innerHTML = '<span class="tv-cl-ic">'+iconSVG('phone',22)+'</span><span class="tv-cl-badge" hidden></span>';
    ln.addEventListener('click', function(){ tvCoachOpen(); });
    document.body.appendChild(ln);
  }
  tvCoachUpdateLauncher(false);
  if(!tvCoach.timer){ tvCoach.bootAt = Date.now(); tvCoach.timer = setInterval(tvCoachTick, 15000); setTimeout(tvCoachTick, 4000); }
  if(tvCoach.open){ var log = document.querySelector('.tv-phone .tv-msg-log'); if(log && log.__count!==tvCoachT().messages.length){ log.__count = tvCoachT().messages.length; tvCoachRenderLog(); } }
}
function tvCoachUpdateLauncher(ping){
  var ln = document.getElementById('tv-coach-launcher'); if(!ln) return;
  var n = tvCoach.open ? 0 : tvCoachUnread(), b = ln.querySelector('.tv-cl-badge');
  var label = n>9 ? '9+' : String(n), changed = n && b.textContent!==label;
  b.hidden = !n; b.textContent = label;
  if(changed && !TVM.reduce()) TVM.animate(b, [{transform:'scale(.6)'}, {transform:'none'}], {duration:TVM.springs.pop.duration, easing:TVM.springs.pop.easing});
  ln.classList.toggle('is-tucked', !n && !tvCoach.open);
  ln.classList.toggle('is-open', tvCoach.open);
  ln.setAttribute('aria-label', n ? 'Mensajes del coach: '+n+' sin leer' : 'Abrir los mensajes del coach');
  ln.setAttribute('aria-expanded', tvCoach.open ? 'true' : 'false');
  if(ping && !TV_MOTION.reduce){ ln.classList.remove('ping'); void ln.offsetWidth; ln.classList.add('ping'); }
}
function tvCoachBanner(m){
  if(tvCoach.open || document.querySelector('.tv-wk')) return;   // durante un entrenamiento no tapa el reproductor: queda como no leído
  var el = document.getElementById('tv-coach-banner');
  if(!el){
    el = document.createElement('button'); el.type = 'button'; el.id = 'tv-coach-banner'; el.className = 'tv-coach-banner';
    document.body.appendChild(el);
    el.addEventListener('click', function(){ if(el.__drag) return; tvCoachHideBanner(); tvCoachOpen(); });
    var y0 = null, dy = 0;
    el.addEventListener('pointerdown', function(e){ y0 = e.clientY; dy = 0; el.__drag = false; el.style.transition = 'none'; });
    el.addEventListener('pointermove', function(e){
      if(y0==null) return; dy = e.clientY - y0; if(Math.abs(dy)>6) el.__drag = true;
      var off = dy<0 ? dy : dy*14/(14+dy);   // hacia abajo se resiste
      el.style.transform = 'translate3d(var(--bx,0),'+off.toFixed(1)+'px,0)';
    });
    function end(){ if(y0==null) return; y0 = null; el.style.transition = ''; el.style.transform = ''; if(dy < -28) tvCoachHideBanner(); setTimeout(function(){ el.__drag = false; }, 0); }
    el.addEventListener('pointerup', end); el.addEventListener('pointercancel', end);
  }
  var txt = tvCoachPlain(m.text);
  el.innerHTML = '<span class="tv-cb-app"><img src="'+TV_COACH_MARK+'" alt=""></span><span class="tv-cb-main"><span class="tv-cb-top"><b>'+TV_COACH_NAME+'</b><small>ahora</small></span><span class="tv-cb-text">'+esc(txt)+'</span></span>';
  el.setAttribute('aria-label', 'Nuevo mensaje de '+TV_COACH_NAME+': '+txt+'. Toca para abrir.');
  el.classList.remove('out'); void el.offsetWidth; el.classList.add('in');
  var live = document.getElementById('tv-coach-live');
  if(!live){ live = document.createElement('div'); live.id = 'tv-coach-live'; live.className = 'tv-sr'; live.setAttribute('role', 'status'); document.body.appendChild(live); }
  live.textContent = ''; setTimeout(function(){ live.textContent = 'Nuevo mensaje de '+TV_COACH_NAME+': '+txt; }, 60);
  clearTimeout(tvCoach.bannerTimer); tvCoach.bannerTimer = setTimeout(tvCoachHideBanner, 6500);
  try{ if(navigator.vibrate && navigator.userActivation && navigator.userActivation.hasBeenActive) navigator.vibrate([16, 40, 16]); }catch(e){}
}
function tvCoachHideBanner(){
  var el = document.getElementById('tv-coach-banner'); if(!el) return;
  clearTimeout(tvCoach.bannerTimer);
  if(el.classList.contains('in')){ el.classList.remove('in'); el.classList.add('out'); }
}
var TV_PS_ICONS = '<svg viewBox="0 0 18 12" width="18" height="12" aria-hidden="true"><rect x="0" y="8" width="3" height="4" rx=".8"/><rect x="5" y="5.5" width="3" height="6.5" rx=".8"/><rect x="10" y="3" width="3" height="9" rx=".8"/><rect x="15" y="0" width="3" height="12" rx=".8"/></svg>'+
  '<svg viewBox="0 0 16 12" width="16" height="12" aria-hidden="true"><path d="M8 11.4a1.4 1.4 0 1 1 0-2.8 1.4 1.4 0 0 1 0 2.8zM3.6 6.9a6.3 6.3 0 0 1 8.8 0l-1.4 1.4a4.3 4.3 0 0 0-6 0zM.8 4.1a10.3 10.3 0 0 1 14.4 0l-1.4 1.4a8.3 8.3 0 0 0-11.6 0z"/></svg>'+
  '<svg viewBox="0 0 27 12" width="27" height="12" aria-hidden="true"><rect x=".5" y=".5" width="23" height="11" rx="3.5" fill="none" stroke="currentColor" opacity=".45"/><rect x="2" y="2" width="17" height="8" rx="2"/><path d="M25 4v4a2 2 0 0 0 0-4z" opacity=".5"/></svg>';
function tvCoachClock(){ var el = document.querySelector('.tv-phone .tv-ps-time'); if(el) el.textContent = tvCoachHM(new Date()); }
function tvCoachPhoneHTML(){
  return '<div class="tv-phone-scrim" data-coach-close></div>'+
    '<div class="tv-phone" role="dialog" aria-modal="true" aria-label="Mensajes de '+TV_COACH_NAME+'">'+
      '<div class="tv-phone-screen">'+
        '<div class="tv-phone-status" aria-hidden="true"><span class="tv-ps-time">'+tvCoachHM(new Date())+'</span><span class="tv-ps-island"></span><span class="tv-ps-icons">'+TV_PS_ICONS+'</span></div>'+
        '<div class="tv-msg-head">'+
          '<button type="button" class="tv-msg-back" data-coach-close aria-label="Cerrar los mensajes">'+iconSVG('chevronLeft',22)+'</button>'+
          '<div class="tv-msg-contact"><span class="tv-coach-av"><img src="'+TV_COACH_MARK+'" alt=""></span><b>'+TV_COACH_NAME+'</b><small class="tv-msg-sub">Tu asistente</small></div>'+
          '<button type="button" class="tv-msg-info" data-coach-sheet aria-label="Ajustes del coach">'+iconSVG('info',20)+'</button>'+
        '</div>'+
        '<div class="tv-msg-log" role="log" aria-live="polite" aria-label="Conversación"></div>'+
        '<div class="tv-msg-quick" role="group" aria-label="Respuestas rápidas">'+TV_COACH_QUICK.map(function(q, i){ return '<button type="button" class="tv-msg-chip" data-coach-quick="'+i+'">'+esc(q.l)+'</button>'; }).join('')+'</div>'+
        '<form class="tv-msg-compose" autocomplete="off"><input type="text" class="tv-msg-input" maxlength="500" placeholder="Mensaje" aria-label="Escribe un mensaje al coach" enterkeyhint="send"><button type="submit" class="tv-msg-send" aria-label="Enviar" disabled>'+iconSVG('arrowUp',18)+'</button></form>'+
        '<div class="tv-phone-home" aria-hidden="true"></div>'+
        '<div class="tv-msg-sheet" hidden></div>'+
      '</div>'+
    '</div>';
}
function tvCoachSheetHTML(){
  var t = tvCoachT(), notif = ("Notification" in window) ? Notification.permission : "unsupported";
  return '<div class="tv-msg-sheet-card" role="dialog" aria-label="Ajustes del coach">'+
    '<span class="tv-coach-av is-lg"><img src="'+TV_COACH_MARK+'" alt=""></span><b>'+TV_COACH_NAME+'</b>'+
    '<small>'+(tvCoach.ai ? 'Con IA: responde con tus datos de The Value.' : 'Responde con tus datos de The Value. Con la IA activada da respuestas más completas.')+'</small>'+
    '<label class="tv-msg-row"><span>Avisos del coach<em>Saludo diario, agua, prácticas y diario.</em></span><input type="checkbox" role="switch" data-coach-mute'+(t.muted ? '' : ' checked')+'></label>'+
    (notif==="default" ? '<button type="button" class="tv-msg-row is-btn" data-coach-notify><span>Avisos del navegador<em>Para tus recordatorios mientras The Value esté abierto.</em></span>'+iconSVG('bell',18)+'</button>' :
      notif==="granted" ? '<div class="tv-msg-row"><span>Avisos del navegador<em>Activados.</em></span>'+iconSVG('check',18)+'</div>' : '')+
    '<button type="button" class="tv-msg-row is-btn is-danger" data-coach-clear><span>Borrar la conversación</span>'+iconSVG('trash',18)+'</button>'+
    '<button type="button" class="tv-msg-sheet-done" data-coach-sheet-close>Listo</button>'+
  '</div>';
}
function tvCoachOpen(){
  if(!tvCoachActive()) return;
  tvCoachHideBanner();
  var wrap = document.getElementById('tv-phone');
  if(!wrap){
    wrap = document.createElement('div'); wrap.id = 'tv-phone'; wrap.className = 'tv-phone-wrap';
    wrap.innerHTML = tvCoachPhoneHTML();
    document.body.appendChild(wrap);
    tvCoachWire(wrap);
  } else wrap.classList.remove('out');
  if(!tvCoach.open) tvCoach.prevFocus = document.activeElement;
  tvCoach.open = true;
  var ln = document.getElementById('tv-coach-launcher'), ph = wrap.querySelector('.tv-phone');
  if(ln && ph && !wrap.classList.contains('in')){ var r = ln.getBoundingClientRect(); ph.style.transformOrigin = Math.round(r.left + r.width/2 - ph.offsetLeft)+'px '+Math.round(r.top + r.height/2 - ph.offsetTop)+'px'; }
  document.body.classList.add('tv-modal-open');
  var wasIn = wrap.classList.contains('in');
  tvCoachRenderLog(); tvCoachClock();
  var log = wrap.querySelector('.tv-msg-log'); if(log) log.__count = tvCoachT().messages.length;
  if(!wasIn) tvBubbleCascade(log, 180);
  requestAnimationFrame(function(){ wrap.classList.add('in'); });
  tvCoachMarkRead(); tvCoachUpdateLauncher(false);
  tvCoachAIState().then(function(on){ var s = wrap.querySelector('.tv-msg-sub'); if(s) s.textContent = on ? 'Asistente con IA' : 'Tu asistente'; });
  setTimeout(function(){
    var fine = window.matchMedia && window.matchMedia('(pointer:fine)').matches;
    var target = fine ? wrap.querySelector('.tv-msg-input') : wrap.querySelector('.tv-msg-back');
    try{ if(target) target.focus({preventScroll:true}); }catch(e){}
  }, 80);
}
function tvCoachClose(instant){
  var wrap = document.getElementById('tv-phone');
  tvCoach.open = false;
  if(wrap){
    wrap.classList.remove('in'); wrap.classList.add('out');
    setTimeout(function(){ if(!tvCoach.open && wrap.parentNode) wrap.parentNode.removeChild(wrap); }, instant || TV_MOTION.reduce ? 0 : 340);
  }
  if(!document.querySelector('.tv-modal') && !document.querySelector('.tv-wk')) document.body.classList.remove('tv-modal-open');
  tvCoachUpdateLauncher(false);
  try{ if(tvCoach.prevFocus && tvCoach.prevFocus.isConnected && !instant) tvCoach.prevFocus.focus({preventScroll:true}); }catch(e){}
}
function tvCoachGo(spec){
  var p = String(spec).split(":"), patch = {};
  if(p[1] && TV_SUBTAB_KEY[p[0]]) patch[TV_SUBTAB_KEY[p[0]]] = p[1];
  else if(TAB_LANDING_KEY[p[0]]) patch[TAB_LANDING_KEY[p[0]]] = "inicio";
  tvCoachClose(true);
  tvGo(p[0], patch);
  window.scrollTo(0, 0);
}
function tvCoachRunAction(mid, idx){
  var m = tvCoachT().messages.filter(function(x){ return x.id===mid; })[0]; if(!m || !m.actions || m.used) return;
  var a = m.actions[idx]; if(!a || !tvCoachActOk(a)) return;
  if(a.go) return tvCoachGo(a.go);
  if(a.tel){ location.href = "tel:"+a.tel; return; }
  var act = a.act || "", arg = act.indexOf(":")>0 ? act.slice(act.indexOf(":")+1) : "";
  if(act==="water+1"){ tvCoachPush("me", "+1 vaso"); tvCoachRenderLog(); return tvCoachAddWater(); }
  if(act.indexOf("routine:")===0){
    var rt = tvRoutine(arg); tvCoachClose(true); tvGo("cuerpo", {cuerpoSubtab:"ejercicios"}); window.scrollTo(0, 0);
    if(rt) setTimeout(function(){ tvOpenDetail(tvRoutineDetailHTML(rt)); }, 320);
    return;
  }
  if(act.indexOf("recipe:")===0){
    var rc = tvRecipe(arg); tvCoachClose(true); tvGo("cuerpo", {cuerpoSubtab:"alimentacion"}); window.scrollTo(0, 0);
    if(rc) setTimeout(function(){ tvOpenDetail(tvRecipeDetailHTML(rc, 1)); }, 320);
    return;
  }
  if(act==="rem-list"){ tvCoachPush("me", "Mis recordatorios"); tvCoachRenderLog(); return tvCoachListReminders(); }
  if(act.indexOf("fill:")===0){ var inp = document.querySelector('.tv-phone .tv-msg-input'); if(inp){ inp.value = arg; inp.dispatchEvent(new Event('input')); inp.focus(); } return; }
  if(act==="notify") return tvCoachAskNotify();
  var rem = tvCoachR().items.filter(function(x){ return x.id===arg; })[0];
  if(act.indexOf("rem-done:")===0){ m.used = true; tvCoachPush("me", "Hecho"); if(rem && rem.repeat!=="daily") rem.done = true; tvCoachSaveRem(); tvCoachRenderLog(); return tvCoachSay(tvCoachPick(["¡Genial! Tachado ✅", "¡Bien hecho! ✅", "Hecho. ¡Uno menos! ✅"])); }
  if(act.indexOf("rem-snooze:")===0){
    m.used = true; tvCoachPush("me", "10 min más");
    var at = new Date(Date.now() + 10*60000);
    if(rem && rem.repeat!=="daily"){ rem.at = at.toISOString(); rem.done = false; }
    else tvCoachR().items.push({id:cid("rem"), text:rem ? rem.text : "tu recordatorio", at:at.toISOString(), repeat:null, done:false, createdAt:nowISO()});
    tvCoachSaveRem(); tvCoachRenderLog();
    return tvCoachSay("Vale, te lo vuelvo a recordar a las "+tvCoachHM(at)+".");
  }
  if(act.indexOf("rem-cancel:")===0){
    tvCoachR().items = tvCoachR().items.filter(function(x){ return x.id!==arg; }); tvCoachSaveRem();
    m.used = true; tvCoachPush("me", "Cancelar"); tvCoachRenderLog();
    return tvCoachSay(rem ? "Cancelado: «"+rem.text+"»." : "Ese recordatorio ya no estaba.");
  }
}
function tvCoachAskNotify(){
  if(!("Notification" in window)) return tvCoachSay("Este navegador no permite avisos. Te avisaré aquí dentro.");
  try{
    Notification.requestPermission().then(function(p){
      tvCoachSay(p==="granted" ? "Listo: también te avisaré con una notificación del navegador mientras tengas The Value abierto." : "Sin problema: te avisaré aquí dentro.");
      var sh = document.querySelector('.tv-phone .tv-msg-sheet'); if(sh && !sh.hidden) sh.innerHTML = tvCoachSheetHTML();
    });
  }catch(e){}
}
function tvCoachWire(wrap){
  var form = wrap.querySelector('.tv-msg-compose'), inp = wrap.querySelector('.tv-msg-input'), send = wrap.querySelector('.tv-msg-send');
  inp.addEventListener('input', function(){ send.disabled = !inp.value.trim(); });
  form.addEventListener('submit', function(e){ e.preventDefault(); var v = inp.value; inp.value = ''; send.disabled = true; tvCoachSend(v); });
  wrap.addEventListener('click', function(e){
    var t = e.target.closest ? e.target : null; if(!t) return;
    if(t.closest('[data-coach-close]')){ tvCoachClose(); return; }
    var q = t.closest('[data-coach-quick]');
    if(q){ var item = TV_COACH_QUICK[+q.getAttribute('data-coach-quick')]; if(item.fill){ inp.value = item.fill; send.disabled = false; inp.focus(); } else tvCoachSend(item.l); return; }
    var ac = t.closest('[data-coach-act]');
    if(ac){ var parts = ac.getAttribute('data-coach-act').split('|'); tvCoachRunAction(parts[0], +parts[1]); return; }
    var sh = wrap.querySelector('.tv-msg-sheet');
    if(t.closest('[data-coach-sheet]')){ sh.innerHTML = tvCoachSheetHTML(); sh.hidden = false; requestAnimationFrame(function(){ sh.classList.add('in'); }); var f = sh.querySelector('input,button'); if(f) f.focus(); return; }
    if(t.closest('[data-coach-sheet-close]') || t===sh){ sh.classList.remove('in'); setTimeout(function(){ sh.hidden = true; }, TV_MOTION.reduce ? 0 : 220); var ib = wrap.querySelector('[data-coach-sheet]'); if(ib) ib.focus(); return; }
    if(t.closest('[data-coach-notify]')){ tvCoachAskNotify(); return; }
    var cl = t.closest('[data-coach-clear]');
    if(cl){ armDangerButton(cl, '¿Seguro?', function(){ var th = tvCoachT(); th.messages = []; th.readAt = nowISO(); tvCoachSave(); sh.classList.remove('in'); sh.hidden = true; tvCoachRenderLog(); tvCoachUpdateLauncher(false); }); return; }
  });
  wrap.addEventListener('change', function(e){
    if(e.target.matches('[data-coach-mute]')){ var th = tvCoachT(); th.muted = !e.target.checked; tvCoachSave(); }
  });
}
document.addEventListener('keydown', function(e){
  if(!tvCoach.open) return;
  var wrap = document.getElementById('tv-phone'); if(!wrap) return;
  if(e.key==="Escape"){
    var sh = wrap.querySelector('.tv-msg-sheet');
    e.preventDefault();
    if(sh && !sh.hidden){ sh.classList.remove('in'); sh.hidden = true; var ib = wrap.querySelector('[data-coach-sheet]'); if(ib) ib.focus(); }
    else tvCoachClose();
    return;
  }
  if(e.key==="Tab"){
    var f = $all('button:not([disabled]),input,[tabindex]:not([tabindex="-1"])', wrap.querySelector('.tv-phone')).filter(function(x){ return x.offsetParent!==null; });
    if(!f.length) return;
    var i = f.indexOf(document.activeElement);
    if(e.shiftKey && i<=0){ e.preventDefault(); f[f.length-1].focus(); }
    else if(!e.shiftKey && (i===f.length-1 || i<0)){ e.preventDefault(); f[0].focus(); }
  }
});

