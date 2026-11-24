/* ---- Modo claro / oscuro: botón rápido (barra superior y pantalla de entrada) ---- */
function tvEffectiveTheme(){
  var t = document.documentElement.getAttribute('data-theme');
  if(t==="dark" || t==="light") return t;
  try{ return window.matchMedia('(prefers-color-scheme: dark)').matches ? "dark" : "light"; }catch(e){ return "light"; }
}
function tvThemeBtnHTML(extraClass){
  var dark = tvEffectiveTheme()==="dark";
  return '<button type="button" class="topnav-icon-btn tv-theme-btn'+(extraClass?' '+extraClass:'')+'" data-tv-theme-toggle aria-label="'+(dark?'Cambiar a modo claro':'Cambiar a modo oscuro')+'" title="'+(dark?'Modo claro':'Modo oscuro')+'">'+
    '<span class="tv-theme-ic tv-ic-sun">'+iconSVG('sun',18)+'</span><span class="tv-theme-ic tv-ic-moon">'+iconSVG('moon',17)+'</span></button>';
}
function tvStoredTheme(){ var t = tvLSGet(TV_THEME_KEY); return (t==="dark" || t==="light") ? t : null; }
function tvSetTheme(next){
  if(next!=="dark" && next!=="light") return;
  tvLSSet(TV_THEME_KEY, next);
  applySettingsSideEffects._ran = true;   // que el cambio se vea como un fundido suave
  if(state.settingsLoaded && state.db){
    saveSettingsSection('prefs', Object.assign({}, state.settings.prefs, {theme: next}));   // también aplica el tema
    if(state.activeTab==="config") renderAll();
  } else {
    state.settings.prefs.theme = next;
    applySettingsSideEffects();
  }
  $all('[data-tv-theme-toggle]').forEach(function(b){
    var dark = next==="dark";
    b.setAttribute('aria-label', dark ? 'Cambiar a modo claro' : 'Cambiar a modo oscuro');
    b.setAttribute('title', dark ? 'Modo claro' : 'Modo oscuro');
  });
  tvRenderRail();
}
function tvToggleTheme(){ tvSetTheme(tvEffectiveTheme()==="dark" ? "light" : "dark"); }
document.addEventListener('click', function(e){
  var b = e.target && e.target.closest ? e.target.closest('[data-tv-theme-toggle]') : null;
  if(b) tvToggleTheme();
});
document.addEventListener('click', function(e){
  var b = e.target && e.target.closest ? e.target.closest('[data-tv-theme-set]') : null;
  if(b) tvSetTheme(b.getAttribute('data-tv-theme-set'));
});
/* Si el tema es "Automático" y el sistema cambia de claro a oscuro, el carril lo refleja. */
try{
  var tvSchemeMq = window.matchMedia('(prefers-color-scheme: dark)');
  if(tvSchemeMq.addEventListener) tvSchemeMq.addEventListener('change', function(){ tvRenderRail(); });
}catch(e){}

document.addEventListener('click', function(e){
  var b = e.target && e.target.closest ? e.target.closest('[data-tv-logout]') : null;
  if(b) tvLogout();
});

/* =====================================================================
   Cuerpo → Ejercicios y Nutrición · datos
   Calorías del ejercicio: kcal = MET × 3,5 × peso (kg) ÷ 200 × minutos (fórmula del ACSM).
   MET del Compendio de Actividades Físicas para adultos 2024 (pacompendium.com).
   Si una foto de portada no carga, queda un degradado de marca.
   Imágenes de cada ejercicio: free-exercise-db (github.com/yuhonas/free-exercise-db), de dominio público.
   ===================================================================== */
function tvPhoto(id, w){ return 'https://images.unsplash.com/photo-'+id+'?auto=format&fit=crop&w='+(w||800)+'&q=70'; }
var TV_MET = {
  pesoCorporal:3.0,   // 02056 ejercicios con el propio peso, general
  calistenia:3.8,     // 02022 calistenia, esfuerzo moderado
  pesas:3.5,          // 02054 pesas, varios ejercicios de 8-15 repeticiones
  pesasVig:6.0,       // 02050 pesas libres, esfuerzo vigoroso
  sentadillaPeso:5.0, // 02052 sentadilla y peso muerto con carga
  hiit:7.0,           // 02210 intervalos de alta intensidad, moderado
  hiitVig:11.0,       // 02214 intervalos tipo Tabata, vigoroso
  pilates:2.8,        // 02105 pilates, general
  estiramientos:2.3   // 02101 estiramientos suaves
};
var TV_EX = {
  sentadilla:{n:"Sentadilla", g:"Piernas", t:"reps", tip:"Pies a la anchura de los hombros, pecho alto. Baja como si te sentaras en una silla."},
  sentadillaBarra:{n:"Sentadilla con barra", g:"Piernas", t:"reps", tip:"Barra sobre los trapecios y rodillas en la dirección de la punta de los pies. Baja hasta paralelo."},
  goblet:{n:"Sentadilla goblet", g:"Piernas", t:"reps", tip:"Sujeta una mancuerna o una pesa rusa pegada al pecho y baja con la espalda recta."},
  zancada:{n:"Zancadas alternas", g:"Piernas", t:"reps", tip:"Paso largo: baja la rodilla de atrás casi al suelo y vuelve empujando con el talón."},
  bulgara:{n:"Sentadilla búlgara", g:"Glúteos", t:"reps", tip:"Pie trasero sobre un banco (o en el suelo, en zancada fija). Baja en vertical con el peso en la pierna delantera."},
  puente:{n:"Puente de glúteo", g:"Glúteos", t:"reps", tip:"Boca arriba, sube la cadera apretando los glúteos y aguanta un segundo arriba."},
  hipThrust:{n:"Hip thrust con peso", g:"Glúteos", t:"reps", tip:"Espalda alta en un banco y peso sobre la cadera. Sube hasta alinear tronco y muslos."},
  patadaGluteo:{n:"Patada de glúteo", g:"Glúteos", t:"reps", tip:"A cuatro patas, lleva el talón hacia el techo sin arquear la zona lumbar."},
  abduccion:{n:"Abducción con banda", g:"Glúteos", t:"reps", tip:"De pie y con la banda en el tobillo, separa la pierna hacia el lado sin doblar la rodilla y vuelve despacio."},
  pesoMuerto:{n:"Peso muerto rumano", g:"Femoral", t:"reps", tip:"Rodillas algo flexionadas: lleva la cadera atrás con la espalda neutra y el peso pegado a las piernas."},
  talones:{n:"Elevación de talones", g:"Piernas", t:"reps", tip:"Sube de puntillas despacio y baja controlando."},
  sentadillaSalto:{n:"Sentadilla con salto", g:"Cardio", t:"time", tip:"Baja a sentadilla y salta. Aterriza suave, con las rodillas flexionadas."},
  flexion:{n:"Flexiones", g:"Pecho", t:"reps", tip:"Cuerpo en línea recta y codos a unos 45° del tronco. Baja hasta casi tocar el suelo."},
  pressBanca:{n:"Press de banca", g:"Pecho", t:"reps", tip:"Escápulas juntas: baja la barra al centro del pecho y empuja sin despegar la espalda."},
  pressMancuernas:{n:"Press con mancuernas", g:"Pecho", t:"reps", tip:"En banco o en el suelo. Baja las mancuernas a los lados del pecho y empuja."},
  fondos:{n:"Fondos de tríceps", g:"Brazos", t:"reps", tip:"Manos en el borde de una silla o banco. Baja doblando los codos hacia atrás."},
  pressMilitar:{n:"Press militar", g:"Hombros", t:"reps", tip:"De pie y con el abdomen firme, empuja el peso por encima de la cabeza sin arquear la espalda."},
  laterales:{n:"Elevaciones laterales", g:"Hombros", t:"reps", tip:"Sube las mancuernas hasta la altura de los hombros con los codos un poco flexionados."},
  curl:{n:"Curl de bíceps", g:"Brazos", t:"reps", tip:"Codos pegados al cuerpo. Sube y baja sin balancearte."},
  remoMancuerna:{n:"Remo con mancuerna", g:"Espalda", t:"reps", tip:"Mano y rodilla en un banco. Lleva la mancuerna hacia la cadera."},
  remoBarra:{n:"Remo con barra", g:"Espalda", t:"reps", tip:"Tronco inclinado y espalda neutra. Lleva la barra hacia el ombligo."},
  jalon:{n:"Jalón al pecho", g:"Espalda", t:"reps", tip:"Tira de la barra hacia el pecho llevando los codos hacia abajo y atrás."},
  superman:{n:"Superman", g:"Espalda", t:"reps", tip:"Boca abajo, eleva brazos y piernas a la vez y aguanta un segundo."},
  plancha:{n:"Plancha", g:"Core", t:"time", tip:"Antebrazos bajo los hombros, cuerpo recto y abdomen apretado. No dejes caer la cadera."},
  planchaLateral:{n:"Plancha lateral", g:"Core", t:"time", tip:"Sobre un antebrazo, cadera alta y cuerpo en línea. Cambia de lado a mitad de tiempo."},
  bichoMuerto:{n:"Bicho muerto", g:"Core", t:"reps", tip:"Boca arriba, estira brazo y pierna contrarios sin despegar la zona lumbar del suelo."},
  escaladores:{n:"Escaladores", g:"Cardio", t:"time", tip:"En posición de flexión, lleva las rodillas al pecho de forma alterna y rápida."},
  estrella:{n:"Saltos de estrella", g:"Cardio", t:"time", tip:"Desde media sentadilla, salta abriendo brazos y piernas en forma de estrella. Aterriza suave, con las rodillas flexionadas."},
  zancadaSalto:{n:"Zancadas con salto", g:"Cardio", t:"time", tip:"Desde una zancada, salta y cambia de pierna en el aire. Aterriza suave y con el tronco recto."},
  flexionGiro:{n:"Flexión con giro", g:"Pecho", t:"time", tip:"Haz una flexión y, al subir, gira a plancha lateral con un brazo hacia el techo. Alterna los lados."},
  gatoCamello:{n:"Gato-camello", g:"Movilidad", t:"reps", tip:"A cuatro patas, alterna redondear y arquear la espalda despacio, siguiendo la respiración."},
  rotCadera:{n:"Rotaciones de cadera", g:"Movilidad", t:"reps", tip:"De pie, dibuja círculos amplios con la rodilla hacia fuera y hacia dentro."},
  gluteo4:{n:"Estiramiento de glúteo en 4", g:"Movilidad", t:"time", tip:"Boca arriba, apoya un tobillo sobre la rodilla contraria y acerca las piernas al pecho hasta notar el glúteo."},
  isquios:{n:"Estiramiento de isquios", g:"Movilidad", t:"time", tip:"Sentado en el suelo con una pierna estirada, inclínate desde la cadera hacia el pie con la espalda recta."},
  pecho:{n:"Estiramiento de pecho", g:"Movilidad", t:"time", tip:"De pie, sujeta un palo o una toalla con las manos separadas y llévalo por encima y detrás de la cabeza."},
  nino:{n:"Postura del niño", g:"Movilidad", t:"time", tip:"De rodillas, lleva la cadera a los talones y estira los brazos al frente. Respira hondo."}
};
/* Fotos de cada ejercicio (inicio y final) en free-exercise-db, de dominio público (Unlicense).
   Para servirlas desde tu propio hosting, copia esas carpetas y cambia TV_EX_IMG_BASE. */
var TV_EX_IMG_BASE = "https://cdn.jsdelivr.net/gh/yuhonas/free-exercise-db@main/exercises/";
var TV_EX_IMG = {
  sentadilla:"Bodyweight_Squat", sentadillaBarra:"Barbell_Squat", goblet:"Goblet_Squat", zancada:"Bodyweight_Walking_Lunge",
  bulgara:"Split_Squat_with_Dumbbells", puente:"Butt_Lift_Bridge", hipThrust:"Barbell_Hip_Thrust", patadaGluteo:"Glute_Kickback",
  abduccion:"Band_Hip_Adductions", pesoMuerto:"Romanian_Deadlift", talones:"Standing_Calf_Raises", sentadillaSalto:"Freehand_Jump_Squat",
  flexion:"Pushups", pressBanca:"Barbell_Bench_Press_-_Medium_Grip", pressMancuernas:"Dumbbell_Bench_Press", fondos:"Bench_Dips",
  pressMilitar:"Standing_Military_Press", laterales:"Side_Lateral_Raise", curl:"Dumbbell_Bicep_Curl", remoMancuerna:"One-Arm_Dumbbell_Row",
  remoBarra:"Bent_Over_Barbell_Row", jalon:"Wide-Grip_Lat_Pulldown", superman:"Superman", plancha:"Plank", planchaLateral:"Side_Bridge",
  bichoMuerto:"Dead_Bug", escaladores:"Mountain_Climbers", estrella:"Star_Jump", zancadaSalto:"Split_Jump", flexionGiro:"Push_Up_to_Side_Plank",
  gatoCamello:"Cat_Stretch", rotCadera:"Standing_Hip_Circles", gluteo4:"Ankle_On_The_Knee", isquios:"Seated_Floor_Hamstring_Stretch",
  pecho:"Chest_And_Front_Of_Shoulder_Stretch", nino:"Childs_Pose"
};
/* ex: [ejercicio, series, repeticiones o segundos, descanso en segundos, nota] */
var TV_ROUTINES = [
  {id:"gluteos-casa", name:"Glúteos y piernas en casa", for:"mujer", goal:"tonificar", level:"Principiante", place:"Casa", minutes:30, met:TV_MET.calistenia, photo:"1571019613454-1cb2f99b2d8b",
    desc:"Fortalece glúteos y piernas sin material. Ideal para empezar.",
    ex:[["sentadilla",3,15,45],["puente",3,15,45],["zancada",3,12,45,"por pierna"],["patadaGluteo",3,15,30,"por pierna"],["abduccion",3,15,30,"por pierna"],["plancha",3,30,30]]},
  {id:"mancuernas-tono", name:"Tonificación con mancuernas", for:"mujer", goal:"tonificar", level:"Intermedio", place:"Casa o gimnasio", minutes:40, met:TV_MET.pesas, photo:"1546483875-ad9014c88eba",
    desc:"Cuerpo completo con un par de mancuernas, de 8 a 15 repeticiones.",
    ex:[["goblet",3,12,60],["pesoMuerto",3,12,60],["pressMancuernas",3,12,60],["remoMancuerna",3,12,45,"por brazo"],["laterales",3,15,45],["curl",3,12,45],["planchaLateral",2,30,30,"por lado"]]},
  {id:"pierna-fuerte", name:"Pierna fuerte: glúteo y femoral", for:"mujer", goal:"fuerza", level:"Avanzado", place:"Gimnasio", minutes:50, met:TV_MET.sentadillaPeso, photo:"1574680088814-c9e8a10d8a4d",
    desc:"Más carga y menos repeticiones para ganar fuerza en el tren inferior.",
    ex:[["hipThrust",4,10,90],["bulgara",3,10,75,"por pierna"],["pesoMuerto",4,10,90],["abduccion",3,15,45,"por pierna"],["talones",3,15,45]]},
  {id:"core-postura", name:"Core y postura", for:"mujer", goal:"movilidad", level:"Principiante", place:"Casa", minutes:20, met:TV_MET.pilates, photo:"1575052814086-f385e2e2ad1b",
    desc:"Abdomen fuerte y espalda sana con ejercicios suaves de control.",
    ex:[["bichoMuerto",3,12,30],["plancha",3,30,30],["planchaLateral",2,25,30,"por lado"],["superman",3,12,30],["puente",2,15,30],["gatoCamello",2,10,20]]},
  {id:"fuerza-full", name:"Fuerza full body", for:"hombre", goal:"fuerza", level:"Intermedio", place:"Gimnasio", minutes:50, met:TV_MET.pesasVig, photo:"1605296867304-46d5465a13f1",
    desc:"Los ejercicios básicos con barra para ganar fuerza en todo el cuerpo.",
    ex:[["sentadillaBarra",4,8,120],["pressBanca",4,8,120],["remoBarra",4,8,90],["pressMilitar",3,10,90],["pesoMuerto",3,10,90],["plancha",3,45,45]]},
  {id:"torso-hipertrofia", name:"Torso: pecho, espalda y brazos", for:"hombre", goal:"musculo", level:"Intermedio", place:"Gimnasio", minutes:45, met:TV_MET.pesas, photo:"1583454110551-21f2fa2afe61",
    desc:"De 10 a 15 repeticiones para ganar músculo en el tren superior.",
    ex:[["pressMancuernas",4,10,75],["jalon",4,10,75],["remoMancuerna",3,12,60,"por brazo"],["laterales",3,15,45],["curl",3,12,45],["fondos",3,12,45]]},
  {id:"calistenia-casa", name:"Calistenia en casa", for:"hombre", goal:"tonificar", level:"Principiante", place:"Casa", minutes:30, met:TV_MET.calistenia, photo:"1598971457999-ca4ef48a9a71",
    desc:"Tu peso corporal como gimnasio: empuje, piernas y core.",
    ex:[["flexion",4,12,60],["sentadilla",4,20,45],["zancada",3,12,45,"por pierna"],["fondos",3,12,45],["superman",3,15,30],["plancha",3,40,30]]},
  {id:"tabata", name:"Tabata intenso · 16 min", for:"hombre", goal:"quemar", level:"Avanzado", place:"Casa", minutes:16, met:TV_MET.hiitVig, circuit:true, photo:"1526506118085-60ce8714f8c5",
    desc:"8 rondas de 4 ejercicios: 20 segundos a tope y 10 de descanso. Solo si ya tienes buena base.",
    ex:[["zancadaSalto",8,20,10],["escaladores",8,20,10],["sentadillaSalto",8,20,10],["estrella",8,20,10]]},
  {id:"hiit-20", name:"HIIT quema grasa · 20 min", for:"todos", goal:"quemar", level:"Intermedio", place:"Casa", minutes:20, met:TV_MET.hiit, circuit:true, photo:"1599552683573-9dc48255fe85",
    desc:"4 rondas de 5 ejercicios: 40 segundos de trabajo y 20 de descanso.",
    ex:[["estrella",4,40,20],["sentadillaSalto",4,40,20],["escaladores",4,40,20],["zancadaSalto",4,40,20],["flexionGiro",4,40,20]]},
  {id:"movilidad", name:"Movilidad y estiramientos", for:"todos", goal:"movilidad", level:"Principiante", place:"Casa", minutes:15, met:TV_MET.estiramientos, photo:"1552196527-bffef41ef674",
    desc:"Suelta cadera, espalda y piernas. Perfecta como descanso activo.",
    ex:[["gatoCamello",2,10,15],["rotCadera",2,10,15,"por lado"],["gluteo4",2,30,15,"por lado"],["isquios",2,30,15,"por pierna"],["pecho",2,30,15],["nino",2,40,0]]}
];
var TV_GOALS = {tonificar:"Tonificar", fuerza:"Fuerza", musculo:"Ganar músculo", quemar:"Quemar grasa", movilidad:"Movilidad"};
var TV_FOR = {mujer:"Mujer", hombre:"Hombre", todos:"Todos"};

/* ---- Recetas: valores por ración, calculados con tablas de composición (kcal, proteína, hidratos, grasa, fibra) ---- */
var TV_RECIPES = [
  {id:"avena-frutos-rojos", name:"Avena con frutos rojos y yogur", meal:["desayuno"], tags:["vegetariano"], time:5, kcal:449, p:27, c:64, f:10, fib:11, photo:"1654923064926-be7e64267a31",
    ing:["50 g de copos de avena","200 ml de leche semidesnatada (o bebida vegetal)","100 g de yogur griego natural 0 %","80 g de frutos rojos","1 cucharada de semillas de chía (10 g)","1 cucharadita de miel (opcional)"],
    steps:["Mezcla la avena con la leche y la chía en un tarro.","Déjalo en la nevera toda la noche (o calienta 2 minutos si lo quieres ya).","Por la mañana, añade el yogur, los frutos rojos y la miel."]},
  {id:"tortilla-claras", name:"Tortilla de claras con espinacas", meal:["desayuno","cena"], tags:["proteina","rapida"], time:10, kcal:347, p:36, c:23, f:12, fib:5, photo:"1677844592730-ce9c936d8f1a",
    ing:["200 g de claras (unas 6)","1 huevo entero","60 g de espinacas frescas","1 tomate","40 g de pan integral","1 cucharadita de aceite de oliva"],
    steps:["Saltea las espinacas 1 minuto con el aceite.","Bate las claras con el huevo, una pizca de sal y pimienta.","Vierte sobre las espinacas y cuaja a fuego medio por los dos lados.","Sirve con el tomate en rodajas y el pan."]},
  {id:"tostada-aguacate", name:"Tostada de aguacate y huevo", meal:["desayuno"], tags:["vegetariano","rapida"], time:10, kcal:380, p:22, c:32, f:19, fib:8, photo:"1525351484163-7529414344d8",
    ing:["60 g de pan integral","½ aguacate pequeño (50 g)","2 huevos","½ tomate","Sal, pimienta y escamas de chile"],
    steps:["Tuesta el pan.","Cuece los huevos 6 minutos (o hazlos a la plancha).","Machaca el aguacate con sal y pimienta y úntalo.","Añade el tomate en láminas y los huevos por encima."]},
  {id:"batido-platano", name:"Batido de plátano y cacao", meal:["snack"], tags:["proteina","rapida"], time:3, kcal:418, p:35, c:59, f:8, fib:8, photo:"1685967836529-b0e8d6938227",
    ing:["1 plátano (120 g)","250 ml de leche semidesnatada","25 g de proteína en polvo","1 cucharada de cacao puro (8 g)","20 g de copos de avena"],
    steps:["Pon todo en la batidora con unos cubitos de hielo.","Bate 30 segundos hasta que quede cremoso.","Tómalo después de entrenar o como merienda."]},
  {id:"pollo-quinoa", name:"Pollo con quinoa y verduras", meal:["almuerzo"], tags:["proteina","sin-gluten"], time:25, kcal:531, p:44, c:46, f:18, fib:7, photo:"1604497198754-a2183225cdc4",
    ing:["150 g de pechuga de pollo","60 g de quinoa (en crudo)","1 calabacín pequeño (100 g)","½ pimiento rojo","1 cucharada de aceite de oliva","Limón, pimentón y sal"],
    steps:["Lava la quinoa y cuécela 12 minutos en el doble de agua.","Corta el pollo en tiras y sazónalo con pimentón y limón.","Saltea las verduras con la mitad del aceite y reserva.","Dora el pollo y mézclalo todo con la quinoa."]},
  {id:"salmon-boniato", name:"Salmón al horno con boniato y brócoli", meal:["almuerzo","cena"], tags:["proteina","sin-gluten"], time:30, kcal:579, p:37, c:50, f:25, fib:10, photo:"1675209705883-7aec595f5aa8",
    ing:["150 g de lomo de salmón","1 boniato mediano (200 g)","150 g de brócoli","1 cucharadita de aceite de oliva","Eneldo, limón y sal"],
    steps:["Precalienta el horno a 200 °C.","Hornea el boniato en dados 15 minutos.","Añade el salmón y el brócoli a la bandeja con el aceite y el eneldo.","Hornea 12 minutos más y termina con limón."]},
  {id:"bowl-garbanzos", name:"Bowl de garbanzos y verduras asadas", meal:["almuerzo"], tags:["vegetariano","fibra"], time:25, kcal:517, p:27, c:71, f:16, fib:20, photo:"1623428187969-5da2dcea5ebf",
    ing:["200 g de garbanzos cocidos","½ pimiento","1 calabacín pequeño","½ cebolla","Un puñado de espinacas","1 cucharada de aceite de oliva","50 g de yogur griego con limón y comino (salsa)"],
    steps:["Asa las verduras troceadas con el aceite 20 minutos a 200 °C.","Añade los garbanzos escurridos los últimos 8 minutos.","Sirve sobre las espinacas con la salsa de yogur."]},
  {id:"ensalada-atun", name:"Ensalada de atún, huevo y garbanzos", meal:["almuerzo"], tags:["proteina","rapida","sin-gluten"], time:10, kcal:447, p:38, c:34, f:18, fib:10, photo:"1604909052743-94e838986d24",
    ing:["1 lata de atún al natural (80 g escurrido)","1 huevo cocido","100 g de garbanzos cocidos","Lechuga variada","1 tomate","1 cucharada de aceite de oliva y vinagre"],
    steps:["Lava y corta la lechuga y el tomate.","Añade los garbanzos, el atún y el huevo en cuartos.","Aliña con aceite, vinagre y una pizca de sal."]},
  {id:"pasta-pavo", name:"Pasta integral con pavo y tomate", meal:["almuerzo"], tags:["proteina"], time:20, kcal:567, p:38, c:67, f:17, fib:10, photo:"1621996346565-e3dbc646d9a9",
    ing:["80 g de pasta integral (en crudo)","120 g de carne picada de pavo","150 g de tomate triturado","¼ de cebolla","1 cucharadita de aceite de oliva","Orégano y albahaca"],
    steps:["Cuece la pasta según el paquete.","Sofríe la cebolla picada con el aceite y añade el pavo.","Agrega el tomate y las hierbas y cocina 10 minutos.","Mezcla con la pasta escurrida."]},
  {id:"lentejas-verduras", name:"Lentejas estofadas con verduras", meal:["almuerzo"], tags:["vegetariano","fibra","sin-gluten"], time:40, kcal:458, p:21, c:75, f:9, fib:14, photo:"1605909388460-74ec8b204127",
    ing:["70 g de lentejas (en seco)","1 zanahoria","½ cebolla","½ pimiento","60 g de tomate triturado","1 patata pequeña (80 g)","2 cucharaditas de aceite de oliva","Laurel, comino y pimentón"],
    steps:["Sofríe la cebolla, el pimiento y la zanahoria con el aceite.","Añade el tomate y las especias.","Incorpora las lentejas, la patata en dados y agua hasta cubrir.","Cuece a fuego suave 30-35 minutos."]},
  {id:"tofu-salteado", name:"Tofu salteado con arroz y verduras", meal:["almuerzo","cena"], tags:["vegetariano","proteina"], time:25, kcal:587, p:35, c:66, f:24, fib:11, photo:"1645295659958-88787b48fd03",
    ing:["150 g de tofu firme","60 g de arroz integral (en crudo)","100 g de brócoli","½ pimiento","1 zanahoria pequeña","1 cucharada de salsa de soja","2 cucharaditas de aceite","Jengibre y ajo"],
    steps:["Cuece el arroz.","Dora el tofu en dados con la mitad del aceite.","Saltea las verduras con el ajo y el jengibre.","Junta todo con la soja y sirve sobre el arroz."]},
  {id:"wrap-pollo", name:"Wrap de pollo y hummus", meal:["almuerzo","cena"], tags:["proteina","rapida"], time:15, kcal:374, p:32, c:36, f:11, fib:7, photo:"1778168199427-4e839943d20f",
    ing:["1 tortilla integral (60 g)","100 g de pechuga de pollo a la plancha","2 cucharadas de hummus (40 g)","Lechuga","½ tomate"],
    steps:["Haz el pollo a la plancha y córtalo en tiras.","Unta la tortilla con el hummus.","Añade lechuga, tomate y pollo, enrolla y corta por la mitad."]},
  {id:"yogur-nueces", name:"Yogur griego con nueces y miel", meal:["snack"], tags:["vegetariano","rapida","sin-gluten"], time:2, kcal:304, p:23, c:24, f:14, fib:3, photo:"1639389756203-d1ae1b3c21ef",
    ing:["200 g de yogur griego natural 0 %","20 g de nueces","1 cucharadita de miel","50 g de frutos rojos"],
    steps:["Sirve el yogur en un bol.","Añade las nueces troceadas, los frutos rojos y la miel."]},
  {id:"crema-calabaza", name:"Crema de calabaza", meal:["cena"], tags:["vegetariano","sin-gluten"], time:30, kcal:300, p:10, c:46, f:11, fib:6, photo:"1476718406336-bb5a9690ee2a",
    ing:["300 g de calabaza","1 patata pequeña","½ cebolla","1 zanahoria","1 cucharada de aceite de oliva","50 g de queso fresco batido 0 %","Nuez moscada y pipas de calabaza"],
    steps:["Rehoga la cebolla con el aceite.","Añade la calabaza, la patata y la zanahoria troceadas y cubre con agua.","Cuece 20 minutos y tritura con el queso fresco.","Sirve con pipas de calabaza por encima."]},
  {id:"merluza-patata", name:"Merluza con patata y judías verdes", meal:["cena"], tags:["proteina","sin-gluten"], time:25, kcal:405, p:37, c:36, f:14, fib:7, photo:"1665401015549-712c0dc5ef85",
    ing:["180 g de merluza","1 patata mediana (150 g)","150 g de judías verdes","1 cucharada de aceite de oliva","Ajo, perejil y limón"],
    steps:["Cuece la patata y las judías al vapor 15 minutos.","Haz la merluza a la plancha con unas gotas de aceite.","Aliña todo con el resto del aceite, ajo y perejil picados."]},
  {id:"tortitas-avena", name:"Tortitas de avena y plátano", meal:["desayuno"], tags:["vegetariano"], time:15, kcal:426, p:23, c:67, f:9, fib:9, photo:"1528207776546-365bb710ee93",
    ing:["50 g de copos de avena","1 plátano maduro (100 g)","1 huevo y 2 claras","50 g de frutos rojos","1 cucharadita de miel","Canela"],
    steps:["Tritura la avena, el plátano, el huevo, las claras y la canela.","Haz tortitas pequeñas en una sartén antiadherente a fuego medio.","Sirve con los frutos rojos y la miel."]}
];
var TV_RECIPE_TAGS = {proteina:"Alta en proteína", vegetariano:"Vegetariana", rapida:"Rápida", fibra:"Rica en fibra", "sin-gluten":"Sin gluten"};
var TV_MEALS = {desayuno:"Desayuno", almuerzo:"Comida", cena:"Cena", snack:"Merienda o tentempié"};
/* Planes diarios de ejemplo (las calorías se calculan con las recetas). */
var TV_DIET_PLANS = [
  {id:"h-perder", name:"Hombre · Perder grasa", for:"hombre", goal:"perder", desc:"Déficit moderado, mucha proteína para no perder músculo.",
    meals:[["desayuno","tostada-aguacate",1],["snack","yogur-nueces",1],["almuerzo","pollo-quinoa",1],["snack","batido-platano",1],["cena","merluza-patata",1]]},
  {id:"h-ganar", name:"Hombre · Ganar músculo", for:"hombre", goal:"ganar", desc:"Superávit ligero con proteína y hidratos alrededor del entreno.",
    meals:[["desayuno","tortitas-avena",1],["snack","batido-platano",1],["almuerzo","pasta-pavo",1.5],["snack","tostada-aguacate",1],["cena","salmon-boniato",1],["snack","yogur-nueces",0.5]]},
  {id:"m-perder", name:"Mujer · Perder grasa", for:"mujer", goal:"perder", desc:"Platos saciantes, ricos en fibra y proteína.",
    meals:[["desayuno","avena-frutos-rojos",1],["almuerzo","ensalada-atun",1],["snack","yogur-nueces",0.5],["cena","tortilla-claras",1]]},
  {id:"m-tonificar", name:"Mujer · Tonificar", for:"mujer", goal:"mantener", desc:"Mantenimiento con proteína suficiente para ganar tono.",
    meals:[["desayuno","tortitas-avena",1],["almuerzo","wrap-pollo",1],["snack","batido-platano",1],["cena","salmon-boniato",1]]},
  {id:"vegetariano", name:"Vegetariano equilibrado", for:"todos", goal:"mantener", desc:"Legumbres, tofu y lácteos para cubrir la proteína sin carne.",
    meals:[["desayuno","avena-frutos-rojos",1],["almuerzo","bowl-garbanzos",1],["snack","yogur-nueces",1],["cena","tofu-salteado",1]]},
  {id:"mediterraneo", name:"Mediterráneo", for:"todos", goal:"mantener", desc:"Legumbres, pescado, verduras y aceite de oliva.",
    meals:[["desayuno","tostada-aguacate",1],["almuerzo","lentejas-verduras",1],["snack","yogur-nueces",1],["cena","crema-calabaza",1],["cena","merluza-patata",0.5]]}
];
var TV_NUTRI_TIPS = [
  {icon:"target", t:"Proteína en cada comida", d:"Reparte entre 20 y 40 g por comida. Ayuda a mantener y ganar músculo y a llegar saciado a la siguiente."},
  {icon:"grid", t:"El método del plato", d:"Medio plato de verduras, un cuarto de proteína y un cuarto de hidratos integrales. Un chorrito de aceite de oliva."},
  {icon:"drop", t:"Bebe agua durante el día", d:"Como referencia, unos 2 litros al día las mujeres y 2,5 los hombres, contando el agua de los alimentos. Más si entrenas o hace calor."},
  {icon:"leaf", t:"Fibra todos los días", d:"Al menos 25 g al día: legumbres, verduras, fruta entera y cereales integrales."},
  {icon:"alert", t:"Menos azúcar y menos sal", d:"La OMS aconseja que los azúcares libres sean menos del 10 % de lo que comes y no pasar de 5 g de sal al día."},
  {icon:"calendar", t:"Cocina por adelantado", d:"Dedica un rato dos días por semana a cocinar legumbres, cereales y proteína. Comer bien será lo fácil."},
  {icon:"clock", t:"Come despacio", d:"Sin pantallas y masticando bien. La sensación de saciedad tarda un rato en llegar."},
  {icon:"moon", t:"Duerme lo suficiente", d:"Dormir poco aumenta el apetito y las ganas de dulce. Entre 7 y 9 horas te lo ponen más fácil."},
  {icon:"flame", t:"Ojo con el alcohol", d:"Aporta 7 kcal por gramo, empeora el descanso y la recuperación muscular."},
  {icon:"shield", t:"Suplementos, con criterio", d:"La base es la comida. Antes de tomar suplementos, consulta con un profesional."}
];
/* =====================================================================
   Cuerpo → Ejercicios y Nutrición · pantallas y lógica
   (los datos de rutinas, ejercicios, recetas, planes y consejos van justo arriba)
   ===================================================================== */
TV_EXTRA_ACCESS_ITEMS.push({key:"cuerpo/planes", label:"Nutrición · planes y recetas", group:"Cuerpo"});
TV_COUNT_SEL += ',.tv-count';
ICON_PATHS.volume = '<path d="M11 5 6 9H3v6h3l5 4V5z"/><path d="M15.5 8.5a5 5 0 0 1 0 7M18.5 5.5a9 9 0 0 1 0 13"/>';
ICON_PATHS.volumeOff = '<path d="M11 5 6 9H3v6h3l5 4V5z"/><path d="m22 9-6 6M16 9l6 6"/>';
ICON_PATHS.list = '<path d="M9 6h11M9 12h11M9 18h11"/><path d="M4.5 6h.01M4.5 12h.01M4.5 18h.01"/>';
DIARIO_MODULE_ACCENT.ejercicios = "linear-gradient(135deg,#F59E4A,#C8566F 55%,#6D4399)";
LEGACY_HASH_MAP.ejercicios = {tab:"cuerpo", sub:"ejercicios"};
LEGACY_HASH_MAP.rutinas = {tab:"cuerpo", sub:"ejercicios"};
LEGACY_HASH_MAP.nutricion = {tab:"cuerpo", sub:"alimentacion"};

var TV_GOAL_GRAD = {
  tonificar:"linear-gradient(135deg,#F59E4A,#C8566F)", fuerza:"linear-gradient(135deg,#C8566F,#6D4399)",
  musculo:"linear-gradient(135deg,#8E5AD6,#3B2A7A)", quemar:"linear-gradient(135deg,#F07A27,#D94F3D)",
  movilidad:"linear-gradient(135deg,#3FC79F,#6D4399)"
};
var TV_MEAL_GRAD = {
  desayuno:"linear-gradient(135deg,#F7B27A,#E0701F)", almuerzo:"linear-gradient(135deg,#3FC79F,#0F8A70)",
  snack:"linear-gradient(135deg,#E57D96,#B4405F)", cena:"linear-gradient(135deg,#8E6AD6,#3B2A7A)"
};
var TV_MEAL_ORDER = ["desayuno","almuerzo","snack","cena"];
var TV_MEAL_SHORT = {desayuno:"Desayuno", almuerzo:"Comida", snack:"Merienda", cena:"Cena"};
var TV_MACRO_COLOR = {p:"var(--chart-2)", c:"var(--chart-1)", f:"var(--chart-3)"};

/* ---------- Utilidades compartidas ---------- */
function tvOpenDetail(html){
  var card = tvModalOpen(html, {wide:true});
  if(!TV_MOTION.reduce){ $all('.tv-chart', card).forEach(function(ch){ ch.classList.add('tv-anim'); }); tvCountUps(card); }
  return card;
}
function tvBodyWeight(){
  var m = (state.fisicoMedidas||[]).filter(function(x){ return x && +x.weight>0; })
    .sort(function(a,b){ return String(b.date||"").localeCompare(String(a.date||"")); })[0];
  if(m) return {kg:Math.round(+m.weight*10)/10, src:"medidas"};
  var p = state.nutriProfile;
  if(p && +p.weight>0) return {kg:+p.weight, src:"perfil"};
  return {kg:70, src:"estimado"};
}
/* kcal = MET × 3,5 × kg ÷ 200 × minutos (ACSM) */
function tvKcal(met, kg, minutes){ return met * 3.5 * kg / 200 * minutes; }
function tvRoutine(id){ return TV_ROUTINES.filter(function(r){ return r.id===id; })[0] || null; }
function tvRecipe(id){ return TV_RECIPES.filter(function(r){ return r.id===id; })[0] || null; }
function tvExCount(e){ return TV_EX[e[0]].t==="time" ? e[2]+" s" : e[2]+" rep"; }
function tvNum(n, dec){ var f = Math.pow(10, dec||0); return String(Math.round(n*f)/f).replace('.', ','); }
function tvServLabel(s){ return s===0.5 ? "½" : s===1.5 ? "1½" : String(s).replace('.', ','); }
/* Foto con degradado e icono de respaldo: si la foto no carga (sin red, bloqueada), queda el degradado. */
var TV_PH_FAIL = "var p=this.parentNode;p.classList.remove('tv-has-photo');p.classList.add('is-nophoto');p.removeChild(this)";
function tvPhHTML(photoId, w, icon, grad, cls, extra, alt, eager){
  return '<span class="tv-ph tv-has-photo'+(cls?' '+cls:'')+'" style="background:'+grad+'">'+iconSVG(icon, 30)+
    '<img src="'+esc(tvPhoto(photoId, w))+'" alt="'+esc(alt||'')+'"'+(eager?'':' loading="lazy"')+' decoding="async" onerror="'+TV_PH_FAIL+'">'+(extra||'')+'</span>';
}
/* Imagen de cada ejercicio: dos fotos (posición de inicio y de final) que se alternan para que se entienda el movimiento.
   Si la primera foto no carga, queda un icono; si falla solo la segunda, se ve la primera fija. */
var TV_EX_ICON = {Cardio:"flame", Movilidad:"leaf", Core:"target"};
ICON_PATHS.music = '<path d="M9 18V5l12-2v13"/><circle cx="6" cy="18" r="3"/><circle cx="18" cy="16" r="3"/>';
ICON_PATHS.musicOff = '<path d="M9 18V5l12-2v13"/><circle cx="6" cy="18" r="3"/><circle cx="18" cy="16" r="3"/><path d="m2.5 2.5 19 19"/>';
ICON_PATHS.zoomIn = '<circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5M11 8v6M8 11h6"/>';
function tvExImg(key, frame){ var id = TV_EX_IMG[key]; return id ? TV_EX_IMG_BASE + encodeURIComponent(id) + "/" + (frame ? 1 : 0) + ".jpg" : ""; }
var TV_EXM_FAIL0 = "var p=this.parentNode;if(!p)return;p.classList.add('is-nophoto');var a=p.getElementsByTagName('img');while(a.length)p.removeChild(a[0])";
var TV_EXM_FAIL1 = "var p=this.parentNode;if(!p)return;p.classList.add('is-single');p.removeChild(this)";
/* o: {cls, d (desfase de la animación), eager, tag (etiqueta sobre la foto)} */
function tvExMediaHTML(key, o){
  o = o || {};
  var ex = TV_EX[key] || {n:"", g:""}, ic = iconSVG(TV_EX_ICON[ex.g] || "dumbbell", 22), lazy = o.eager ? '' : ' loading="lazy"';
  var cls = 'tv-exm'+(o.cls ? ' '+o.cls : ''), tag = o.tag ? '<span class="tv-exm-tag">'+esc(o.tag)+'</span>' : '';
  if(!TV_EX_IMG[key]) return '<span class="'+cls+' is-nophoto" data-exm="'+esc(key)+'" aria-hidden="true">'+ic+tag+'</span>';
  return '<span class="'+cls+'" data-exm="'+esc(key)+'" role="img" aria-label="'+esc('Cómo se hace: '+ex.n)+'"'+(o.d ? ' style="--exd:'+o.d+'"' : '')+'>'+ic+
    '<img class="f0" src="'+esc(tvExImg(key,0))+'" alt=""'+lazy+' decoding="async" onerror="'+TV_EXM_FAIL0+'">'+
    '<img class="f1" src="'+esc(tvExImg(key,1))+'" alt=""'+lazy+' decoding="async" onerror="'+TV_EXM_FAIL1+'">'+tag+
  '</span>';
}
/* Vista ampliada en la ficha: las dos posiciones, una al lado de la otra */
function tvExZoomHTML(key){
  var ex = TV_EX[key]; if(!ex) return '';
  var ic = iconSVG(TV_EX_ICON[ex.g] || "dumbbell", 26);
  return '<div class="tv-ex-zoom">'+[0,1].map(function(f){
    return '<figure class="tv-ex-frame"><span class="tv-exm is-static">'+ic+
      '<img src="'+esc(tvExImg(key,f))+'" alt="'+esc(ex.n+(f ? ': posición final' : ': posición de inicio'))+'" decoding="async" onerror="'+TV_EXM_FAIL0+'"></span>'+
      '<figcaption>'+(f ? '2 · Final' : '1 · Inicio')+'</figcaption></figure>';
  }).join('')+'</div>';
}
document.addEventListener('click', function(e){
  var z = e.target && e.target.closest ? e.target.closest('[data-ex-zoom]') : null; if(!z) return;
  e.preventDefault();
  var li = z.closest('li'); if(!li) return;
  var pane = li.querySelector('.tv-ex-zoom');
  if(li.classList.contains('is-zoom')){ li.classList.remove('is-zoom'); if(pane) pane.parentNode.removeChild(pane); z.setAttribute('aria-expanded','false'); return; }
  if(z.querySelector('.tv-exm.is-nophoto')) return;
  li.insertAdjacentHTML('beforeend', tvExZoomHTML(z.getAttribute('data-ex-zoom')));
  li.classList.add('is-zoom'); z.setAttribute('aria-expanded','true');
});
/* Precarga las fotos del siguiente ejercicio para que no tarden en aparecer */
var TV_EX_PRELOADED = {};
function tvExPreload(key){
  if(!key || TV_EX_PRELOADED[key] || !TV_EX_IMG[key]) return;
  TV_EX_PRELOADED[key] = 1;
  try{ [0,1].forEach(function(f){ var im = new Image(); im.decoding = "async"; im.src = tvExImg(key, f); }); }catch(e){}
}
function tvChipHTML(attr, val, label, cur){
  return '<button type="button" class="tv-chip'+(cur===val?' active':'')+'" '+attr+'="'+esc(val)+'" aria-pressed="'+(cur===val)+'">'+esc(label)+'</button>';
}
/* Cabecera de módulo (mismo diseño que Físico y Sueño) con foto real */
function tvBodyHeadHTML(sub, title, photoId){
  var view = diarioModuleView("cuerpoSubtab");
  return '<div class="card diario-module-head-card tv-body-head">'+
    '<div class="diario-module-image tv-ph tv-has-photo" style="background:'+(DIARIO_MODULE_ACCENT[sub]||'var(--brand-grad)')+'">'+
      iconSVG(CUERPO_SUBTAB_ICON[sub]||'sparkles', 40)+
      '<img src="'+esc(tvPhoto(photoId, 1600))+'" alt="" decoding="async" onerror="'+TV_PH_FAIL+'">'+
    '</div>'+
    '<h1 class="diario-module-title">'+esc(title)+'</h1>'+
    '<div class="diario-module-tabs">'+
      '<button type="button" class="diario-module-tab'+(view==="actividad"?' active':'')+'" data-diario-module-tab="actividad">Actividad</button>'+
      '<button type="button" class="diario-module-tab'+(view==="comunidad"?' active':'')+'" data-diario-module-tab="comunidad">Comunidad</button>'+
    '</div>'+
  '</div>';
}
/* Píldoras de sección (mismo componente que Dashboard / Registro / Medidas de Físico) */
function tvBodyTabsHTML(items, active, attr){
  return '<div class="tabs tv-body-tabs" role="tablist">'+items.map(function(t){
    var on = t.id===active;
    return '<button type="button" role="tab" aria-selected="'+on+'" class="tab-btn'+(on?' active':'')+'" '+attr+'="'+t.id+'">'+iconSVG(t.icon,16)+'<span>'+esc(t.label)+'</span>'+
      (t.lock ? '<span class="tv-lock-mini" aria-label="Plan Pro">'+iconSVG('lock',10)+'</span>' : '')+'</button>';
  }).join('')+'</div>';
}
function tvInlineLockHTML(label, sub){
  return '<div class="card tv-inline-lock tv-span-all">'+
    '<span class="tv-lock-badge">'+iconSVG('crown',14)+'<span>Plan Pro</span></span>'+
    '<h2>'+esc(label)+' son parte de Pro</h2>'+
    '<p class="sub">'+esc(sub || 'Con Pro tienes las rutinas guiadas con temporizador, los planes de comidas y todas las recetas con sus macros.')+'</p>'+
    '<div class="tv-lock-ctas"><button type="button" class="btn primary" data-tv-checkout="pro">'+iconSVG('crown',15)+'<span>Mejorar a Pro</span></button><button type="button" class="btn" data-tv-membership>Ver mi plan</button></div>'+
  '</div>';
}
function tvKpiHTML(label, icon, tone, value, unit, sub){
  return '<div class="card tv-kpi"><div class="tv-kpi-top"><span class="tv-kpi-label">'+esc(label)+'</span><span class="tv-kpi-icon '+(tone||'')+'">'+iconSVG(icon,16)+'</span></div>'+
    '<div class="tv-kpi-value">'+value+(unit?'<small>'+esc(unit)+'</small>':'')+'</div>'+
    (sub ? '<div class="tv-kpi-sub">'+sub+'</div>' : '')+'</div>';
}
/* Donut animado (se dibuja al entrar en la vista). parts: [{l, v, color}] */
function tvDonutHTML(parts, center, sub, key){
  var total = parts.reduce(function(a,p){ return a + (+p.v||0); }, 0) || 1, R = 70, C = 2*Math.PI*R, acc = 0, gap = parts.length>1 ? 2.5 : 0;
  var cols = ["var(--chart-1)","var(--chart-2)","var(--chart-3)","var(--teal)","#5B7FD6","var(--gold)","var(--muted-2)"];
  var segs = parts.map(function(p, i){
    var len = Math.max(0, p.v/total*C - gap), color = p.color || cols[i % cols.length];
    var s = '<circle class="tv-donut-seg" cx="90" cy="90" r="'+R+'" stroke="'+color+'" stroke-dasharray="'+len.toFixed(2)+' '+(C-len).toFixed(2)+'" stroke-dashoffset="'+(-acc).toFixed(2)+'" transform="rotate(-90 90 90)" style="--C:'+C.toFixed(2)+'px;--d:'+(i*110)+'ms"><title>'+esc(p.l)+'</title></circle>';
    acc += p.v/total*C; return s;
  }).join('');
  var label = parts.map(function(p){ return p.l+' '+Math.round(p.v/total*100)+' %'; }).join(', ');
  return '<div class="tv-donut-wrap"><div class="tv-donut">'+
      '<svg class="tv-chart" data-chart-key="donut-'+esc(key||'')+'" viewBox="0 0 180 180" role="img" aria-label="'+esc(label)+'"><circle class="tv-donut-track" cx="90" cy="90" r="'+R+'"/>'+segs+'</svg>'+
      '<div class="tv-donut-c"><b class="tv-count">'+center+'</b><span>'+esc(sub||'')+'</span></div>'+
    '</div>'+
    '<ul class="tv-donut-legend">'+parts.map(function(p, i){
      return '<li><i style="background:'+(p.color || cols[i % cols.length])+'"></i><span>'+esc(p.l)+'</span><b>'+Math.round(p.v/total*100)+' %</b></li>';
    }).join('')+'</ul></div>';
}
/* Transiciones entre valores: el anillo, las barras y las cifras se mueven desde el valor anterior. */
var TV_MORPH = {};
function tvMorphReset(prefix){ Object.keys(TV_MORPH).forEach(function(k){ if(k.indexOf(prefix)===0) delete TV_MORPH[k]; }); }
function tvCountTo(el, from, to, dur){
  el.textContent = Math.round(from);
  var t0 = null;
  function step(ts){
    if(!el.isConnected) return;
    if(t0===null) t0 = ts;
    var p = Math.min(1, (ts-t0)/dur), e = 1-Math.pow(1-p, 3);
    el.textContent = Math.round(from + (to-from)*e);
    if(p<1) requestAnimationFrame(step);
  }
  requestAnimationFrame(step);
}
function tvMorph(root){
  $all('[data-morph]', root||document).forEach(function(el){
    var key = el.getAttribute('data-morph'), kind = el.getAttribute('data-morph-kind') || 'num';
    var to = parseFloat(el.getAttribute('data-morph-to')); if(isNaN(to)) return;
    var had = Object.prototype.hasOwnProperty.call(TV_MORPH, key), from = had ? TV_MORPH[key] : (kind==='num' ? 0 : null);
    TV_MORPH[key] = to;
    if(TV_MOTION.reduce || from==null || from===to) return;
    if(kind==='offset' || kind==='width'){
      var prop = kind==='offset' ? 'strokeDashoffset' : 'width', unit = kind==='offset' ? 'px' : '%';
      el.style.transition = 'none'; el.style[prop] = from+unit;
      el.getBoundingClientRect();
      el.style.transition = (kind==='offset' ? 'stroke-dashoffset' : 'width')+' .8s cubic-bezier(.22,1,.36,1)';
      el.style[prop] = to+unit;
    } else if(kind==='cups'){
      $all('.tv-cup', el).forEach(function(c, i){ if(i>=from && i<to) c.classList.add('pop'); });
    } else tvCountTo(el, from, to, had ? 650 : 900);
  });
}

/* =========================== EJERCICIOS =========================== */
var TV_WK_TABS = [{id:"rutinas", label:"Rutinas", icon:"dumbbell"}, {id:"progreso", label:"Progreso", icon:"chart"}];
function renderEjercicios(){
  var head = tvBodyHeadHTML("ejercicios", "Mis ejercicios", "1571019613454-1cb2f99b2d8b");
  if(diarioModuleView("cuerpoSubtab")==="comunidad"){
    $("#main").innerHTML = head + diarioModuleComunidadHTML("fisico");
    wireDiarioModuleTabs(renderEjercicios, "cuerpoSubtab");
    wireDiarioModuleComunidad("fisico", "Entrenamiento físico", renderEjercicios);
    return;
  }
  var view = state.wkSubtab || "rutinas";
  var html = head + tvBodyTabsHTML(TV_WK_TABS, view, "data-wk-sub");
  var live = tvWkRestore();
  if(live && !document.querySelector('.tv-wk')) html += tvWkResumeHTML(live);
  html += view==="progreso" ? tvWkProgressHTML() : tvWkCatalogHTML();
  $("#main").innerHTML = html;
  wireDiarioModuleTabs(renderEjercicios, "cuerpoSubtab");
  $all('[data-wk-sub]').forEach(function(b){ b.addEventListener('click', function(){ state.wkSubtab = b.getAttribute('data-wk-sub'); renderEjercicios(); }); });
  $all('[data-wk-for]').forEach(function(b){ b.addEventListener('click', function(){ state.wkFor = b.getAttribute('data-wk-for'); state._wkGridAnim = true; renderEjercicios(); }); });
  $all('[data-wk-goal]').forEach(function(b){ b.addEventListener('click', function(){ state.wkGoal = b.getAttribute('data-wk-goal'); state._wkGridAnim = true; renderEjercicios(); }); });
  $all('[data-wk-metric]').forEach(function(b){ b.addEventListener('click', function(){
    state.wkMetric = b.getAttribute('data-wk-metric'); renderEjercicios();
    var ch = document.querySelector('.tv-wk-days .tv-chart'); if(ch && !TV_MOTION.reduce) ch.classList.add('tv-anim');
  }); });
  var rs = $('[data-wk-resume]'); if(rs) rs.addEventListener('click', function(){ tvWkOpen(); });
  var dc = $('[data-wk-discard]'); if(dc) dc.addEventListener('click', function(){ armDangerButton(dc, '¿Descartar?', function(){ tvWkClear(); renderEjercicios(); }); });
}
function tvWkResumeHTML(live){
  var r = tvRoutine(live.id);
  return '<div class="card tv-wk-resume tv-span-all"><span class="tv-wk-resume-ic">'+iconSVG('timer',20)+'</span>'+
    '<div class="tv-wk-resume-tx"><b>Tienes un entrenamiento a medias</b><span>'+esc(r ? r.name : '')+' · '+live.done.length+(live.done.length===1 ? ' serie hecha' : ' series hechas')+'</span></div>'+
    '<div class="tv-wk-resume-ctas"><button type="button" class="btn" data-wk-discard>Descartar</button><button type="button" class="btn primary" data-wk-resume>'+iconSVG('play',14)+'<span>Continuar</span></button></div></div>';
}
function tvWkCatalogHTML(){
  var fr = state.wkFor || "todos", gl = state.wkGoal || "", w = tvBodyWeight();
  var anim = !!state._wkGridAnim; state._wkGridAnim = false;
  var list = TV_ROUTINES.filter(function(r){ return (fr==="todos" || r.for===fr || r.for==="todos") && (!gl || r.goal===gl); });
  return '<div class="tv-body-block tv-span-all tv-filters">'+
      '<div class="tv-chip-row" role="group" aria-label="Para quién">'+tvChipHTML('data-wk-for','todos','Todas',fr)+tvChipHTML('data-wk-for','mujer','Mujer',fr)+tvChipHTML('data-wk-for','hombre','Hombre',fr)+'</div>'+
      '<div class="tv-chip-row" role="group" aria-label="Objetivo">'+tvChipHTML('data-wk-goal','','Cualquier objetivo',gl)+Object.keys(TV_GOALS).map(function(k){ return tvChipHTML('data-wk-goal',k,TV_GOALS[k],gl); }).join('')+'</div>'+
    '</div>'+
    (list.length ? '<div class="tv-body-block tv-span-all tv-routine-grid'+(anim?' tv-anim-in':'')+'">'+list.map(function(r, i){
      var kcal = Math.round(tvKcal(r.met, w.kg, r.minutes));
      return '<button type="button" class="tv-routine" data-wk-open="'+r.id+'" style="--j:'+Math.min(i,10)+'">'+
        tvPhHTML(r.photo, 720, 'dumbbell', TV_GOAL_GRAD[r.goal], 'tv-routine-media', '<span class="tv-badge">'+esc(TV_FOR[r.for])+'</span>')+
        '<span class="tv-routine-body"><span class="tv-routine-goal">'+esc(TV_GOALS[r.goal])+' · '+esc(r.level)+'</span>'+
          '<span class="tv-routine-name">'+esc(r.name)+'</span>'+
          '<span class="tv-routine-meta"><span>'+iconSVG('clock',13)+r.minutes+' min</span><span>'+iconSVG('flame',13)+'≈'+kcal+' kcal</span><span>'+iconSVG('list',13)+r.ex.length+' ejercicios</span></span>'+
        '</span></button>';
    }).join('')+'</div>' : '<div class="card empty tv-span-all"><p class="sub">No hay rutinas con esos filtros. Prueba con otro objetivo.</p></div>')+
    '<p class="tv-body-note tv-span-all">'+iconSVG('info',13)+'<span>Calorías estimadas para '+tvNum(w.kg,1)+' kg'+(w.src==="estimado" ? ' (añade tu peso en Físico → Medidas o en Nutrición para afinarlas)' : '')+', con los valores MET del Compendio de Actividades Físicas 2024.</span></p>';
}
function tvRoutineDetailHTML(r){
  var w = tvBodyWeight(), kcal = Math.round(tvKcal(r.met, w.kg, r.minutes));
  return '<div class="tv-detail">'+
    tvPhHTML(r.photo, 1400, 'dumbbell', TV_GOAL_GRAD[r.goal], 'tv-detail-cover', '', r.name, true)+
    '<span class="tv-cv-eyebrow">'+esc(TV_FOR[r.for])+' · '+esc(TV_GOALS[r.goal])+' · '+esc(r.level)+'</span>'+
    '<h2 id="tv-modal-title" class="tv-detail-title">'+esc(r.name)+'</h2>'+
    '<p class="tv-detail-desc">'+esc(r.desc)+'</p>'+
    '<div class="tv-detail-stats">'+
      '<div><span>Duración</span><b>'+r.minutes+' min</b></div><div><span>Calorías</span><b>≈'+kcal+'</b></div>'+
      '<div><span>Ejercicios</span><b>'+r.ex.length+'</b></div><div><span>Lugar</span><b>'+esc(r.place)+'</b></div>'+
    '</div>'+
    (r.circuit ? '<p class="tv-detail-note">'+iconSVG('refresh',14)+'<span>En circuito: haces un ejercicio tras otro y repites la ronda '+r.ex[0][1]+' veces.</span></p>' : '')+
    '<button type="button" class="btn primary tv-detail-cta" data-wk-start="'+r.id+'">'+iconSVG('play',16)+'<span>Empezar rutina</span></button>'+
    '<ol class="tv-detail-list">'+r.ex.map(function(e, i){
      var ex = TV_EX[e[0]];
      return '<li><button type="button" class="tv-detail-media" data-ex-zoom="'+esc(e[0])+'" aria-expanded="false" aria-label="'+esc('Ver las dos posiciones: '+ex.n)+'">'+
          tvExMediaHTML(e[0], {d:i})+'<span class="tv-detail-n">'+(i+1)+'</span><span class="tv-detail-zoom" aria-hidden="true">'+iconSVG('zoomIn',13)+'</span></button>'+
        '<div class="tv-detail-txt"><b>'+esc(ex.n)+'</b>'+
        '<small>'+e[1]+' × '+tvExCount(e)+(e[4] ? ' '+esc(e[4]) : '')+(e[3] ? ' · descanso '+e[3]+' s' : '')+' · '+esc(ex.g)+'</small>'+
        '<p>'+esc(ex.tip)+'</p></div></li>';
    }).join('')+'</ol>'+
    '<p class="tv-body-note">'+iconSVG('info',13)+'<span>Calienta 5 minutos antes. Si notas dolor o mareo, para. Si tienes una lesión o una condición médica, consulta antes con un profesional.</span></p>'+
  '</div>';
}
document.addEventListener('click', function(e){
  var t = e.target && e.target.closest ? e.target : null; if(!t) return;
  var o = t.closest('[data-wk-open]');
  if(o){ e.preventDefault(); var r = tvRoutine(o.getAttribute('data-wk-open')); if(r) tvOpenDetail(tvRoutineDetailHTML(r)); return; }
  var s = t.closest('[data-wk-start]');
  if(s){ e.preventDefault(); tvModalClose(true); tvWkStart(s.getAttribute('data-wk-start')); }
});

/* ---- Reproductor: contador de repeticiones, temporizador, cronómetro y calorías en vivo ---- */
var TV_WK_KEY = "thevalue_workout_live", TV_WK_SOUND_KEY = "thevalue_workout_sound";
var tvWk = null, tvWkTimer = null, tvWkAudio = null, tvWkWake = null, tvWkBeepMark = "", tvWkPrevFocus = null;
function tvWkSlots(r){
  var slots = [];
  if(r.circuit){
    var rounds = Math.max.apply(null, r.ex.map(function(e){ return e[1]; }));
    for(var k=1; k<=rounds; k++) r.ex.forEach(function(e, i){ if(k<=e[1]) slots.push({i:i, set:k, of:e[1]}); });
  } else r.ex.forEach(function(e, i){ for(var k=1; k<=e[1]; k++) slots.push({i:i, set:k, of:e[1]}); });
  return slots;
}
function tvWkSave(){ try{ if(tvWk && tvWk.phase!=="done") localStorage.setItem(TV_WK_KEY, JSON.stringify(tvWk)); else localStorage.removeItem(TV_WK_KEY); }catch(e){} }
function tvWkRestore(){
  if(tvWk) return tvWk.phase==="done" ? null : tvWk;
  try{
    var w = JSON.parse(localStorage.getItem(TV_WK_KEY) || "null");
    if(w && w.id && tvRoutine(w.id) && w.phase!=="done" && (!w.uid || w.uid===myUid()) && Date.now()-w.startedAt < 6*3600000) return w;
  }catch(e){}
  return null;
}
function tvWkClear(){ tvWk = null; try{ localStorage.removeItem(TV_WK_KEY); }catch(e){} }
function tvWkElapsed(){ if(!tvWk || tvWk.phase==="ready") return 0; var end = tvWk.finishedAt || tvWk.pausedAt || Date.now(); return Math.max(0, end - tvWk.startedAt - tvWk.pausedMs); }
function tvWkKcalNow(){ var r = tvRoutine(tvWk.id); return tvKcal(r.met, tvWk.kg, tvWkElapsed()/60000); }
function tvFmtClock(ms){ var s = Math.floor(ms/1000), h = Math.floor(s/3600), m = Math.floor(s%3600/60), x = s%60; return (h ? h+':'+String(m).padStart(2,'0') : m)+':'+String(x).padStart(2,'0'); }
function tvWkCur(){
  var r = tvRoutine(tvWk.id), slots = tvWkSlots(r), slot = slots[Math.min(tvWk.slot, slots.length-1)], e = r.ex[slot.i];
  return {r:r, slots:slots, slot:slot, e:e, ex:TV_EX[e[0]]};
}
function tvWkEnsureAudio(){
  try{
    if(!tvWkAudio){ var AC = window.AudioContext || window.webkitAudioContext; if(AC) tvWkAudio = new AC(); }
    if(tvWkAudio && tvWkAudio.state==="suspended") tvWkAudio.resume();
  }catch(e){}
}
function tvWkStart(id){
  var r = tvRoutine(id); if(!r) return;
  tvWkEnsureAudio();
  tvWk = {id:id, uid:myUid()||null, startedAt:Date.now(), pausedAt:null, pausedMs:0, slot:0, phase:"work", reps:0,
    workEnd:null, workLeft:null, wasRunning:false, restEnd:null, restLeft:null, restTotal:0, done:[], kg:tvBodyWeight().kg};
  tvWkPrepare(false);
  tvWk.phase = "ready"; tvWk.readyEnd = Date.now() + TV_WK_READY_MS; tvWk.readyLeft = null; tvWkBeepMark = "";
  tvWkAnnounce('Prepárate. Empieza en 3 segundos.');
  tvWkSave();
  tvWkOpen();
}
/* Fin de la cuenta atrás: empiezan el cronómetro, el ejercicio y la música */
function tvWkReadyLeft(){
  if(tvWk.readyEnd) return tvWk.readyEnd - Date.now();
  return tvWk.readyLeft!=null ? tvWk.readyLeft : TV_WK_READY_MS;
}
function tvWkReadyGo(){
  if(!tvWk || tvWk.phase!=="ready") return;
  tvWk.startedAt = Date.now(); tvWk.pausedMs = 0; tvWk.pausedAt = null; tvWk.readyEnd = null; tvWk.readyLeft = null;
  tvWkBeep(990, 0.34); tvWkVibrate([70, 40, 140]);
  tvWkPrepare(true);
  tvWkSave(); tvWkRender(true);
  var rg = document.querySelector('.tv-wk .tv-wk-ring');
  if(rg && !TV_MOTION.reduce) rg.classList.add('go');
}
function tvWkPrepare(autoStart){
  var c = tvWkCur();
  tvWk.phase = "work"; tvWk.reps = 0; tvWk.restEnd = null; tvWk.restLeft = null; tvWk.wasRunning = false;
  if(c.ex.t==="time"){
    tvWk.workLeft = c.e[2]*1000;
    tvWk.workEnd = (autoStart && !tvWk.pausedAt) ? Date.now() + tvWk.workLeft : null;
    if(autoStart && tvWk.pausedAt) tvWk.wasRunning = true;
  } else { tvWk.workLeft = null; tvWk.workEnd = null; }
  tvWkAnnounce(c.ex.n+'. Serie '+c.slot.set+' de '+c.slot.of+'.');
}
function tvWkWorkLeft(){
  if(tvWk.workEnd) return tvWk.workEnd - Date.now();
  return tvWk.workLeft!=null ? tvWk.workLeft : 0;
}
function tvWkRestLeft(){
  if(tvWk.restEnd) return tvWk.restEnd - Date.now();
  return tvWk.restLeft!=null ? tvWk.restLeft : 0;
}
function tvWkCompleteSet(){
  var c = tvWkCur(), secs = null;
  if(c.ex.t==="time"){ var leftMs = tvWk.workEnd || tvWk.wasRunning ? Math.max(0, tvWkWorkLeft()) : 0; secs = Math.max(1, Math.round((c.e[2]*1000 - leftMs)/1000)); }
  tvWk.done = tvWk.done.filter(function(d){ return d.slot!==tvWk.slot; }).concat([{slot:tvWk.slot, i:c.slot.i, set:c.slot.set, reps:c.ex.t==="time" ? null : (tvWk.reps || c.e[2]), secs:secs}]);
  if(tvWk.slot >= c.slots.length-1){ tvWkFinish(); return; }
  var rest = c.e[3] || 0;
  tvWk.workEnd = null; tvWk.wasRunning = false;
  if(rest>0){
    tvWk.phase = "rest"; tvWk.restTotal = rest*1000; tvWk.restLeft = rest*1000;
    tvWk.restEnd = tvWk.pausedAt ? null : Date.now() + rest*1000;
    var nx = c.slots[tvWk.slot+1], nxe = TV_EX[c.r.ex[nx.i][0]];
    tvWkAnnounce('Descanso, '+rest+' segundos. Después: '+nxe.n+'.');
  } else { tvWk.slot++; tvWkPrepare(true); }
  tvWkSave(); tvWkRender();
}
function tvWkGo(delta){
  var n = tvWkCur().slots.length;
  tvWk.slot = Math.max(0, Math.min(n-1, tvWk.slot + delta));
  tvWkPrepare(false);
  tvWkSave(); tvWkRender();
}
function tvWkTogglePause(){
  var now = Date.now();
  if(tvWk.pausedAt){
    tvWk.pausedMs += now - tvWk.pausedAt; tvWk.pausedAt = null;
    if(tvWk.phase==="ready"){ tvWk.readyEnd = now + Math.max(400, tvWk.readyLeft!=null ? tvWk.readyLeft : TV_WK_READY_MS); tvWk.readyLeft = null; tvWkBeepMark = ""; }
    if(tvWk.wasRunning){ tvWk.workEnd = now + Math.max(0, tvWk.workLeft||0); tvWk.wasRunning = false; }
    if(tvWk.phase==="rest" && tvWk.restLeft!=null && !tvWk.restEnd) tvWk.restEnd = now + Math.max(0, tvWk.restLeft);
    tvWkAnnounce('Reanudado.');
  } else {
    tvWk.pausedAt = now;
    if(tvWk.phase==="ready" && tvWk.readyEnd){ tvWk.readyLeft = Math.max(0, tvWk.readyEnd - now); tvWk.readyEnd = null; }
    if(tvWk.workEnd){ tvWk.workLeft = Math.max(0, tvWk.workEnd - now); tvWk.workEnd = null; tvWk.wasRunning = true; }
    if(tvWk.restEnd){ tvWk.restLeft = Math.max(0, tvWk.restEnd - now); tvWk.restEnd = null; }
    tvWkAnnounce('En pausa.');
  }
  tvWkSave(); tvWkRender();
}
var TV_WK_GROUP_MAP = {Piernas:"Pierna", "Glúteos":"Pierna", Femoral:"Pierna", Pecho:"Pecho", Espalda:"Espalda", Hombros:"Hombro", Brazos:"Brazo", Core:"Abdominales frontales", Cardio:"Cardio", Movilidad:"Movilidad"};
function tvWkFinish(){
  if(tvWk.pausedAt){ tvWk.pausedMs += Date.now() - tvWk.pausedAt; tvWk.pausedAt = null; }
  tvWk.finishedAt = Date.now(); tvWk.phase = "done"; tvWk.workEnd = null; tvWk.restEnd = null;
  var r = tvRoutine(tvWk.id);
  var minutes = Math.max(1, Math.round(tvWkElapsed()/60000)), kcal = Math.round(tvWkKcalNow());
  var exercises = r.ex.map(function(e, i){
    var sets = tvWk.done.filter(function(d){ return d.i===i; }).length, ex = TV_EX[e[0]];
    return sets ? {name:ex.n, sets:String(sets), group:TV_WK_GROUP_MAP[ex.g] || ex.g} : null;
  }).filter(Boolean);
  tvWk.summary = {minutes:minutes, kcal:kcal, sets:tvWk.done.length, reps:tvWk.done.reduce(function(a,d){ return a + (d.reps||0); }, 0)};
  if(exercises.length){
    var id = "fent_"+Date.now()+"_"+Math.floor(Math.random()*999);
    var data = {date:todayISO(), exercises:exercises, routineId:r.id, routineName:r.name, minutes:minutes, kcal:kcal, source:"rutina", createdAt:nowISO()};
    state.fisicoEntrenamientos.push(Object.assign({id:id, _localUpdatedAt:Date.now()}, data));
    try{ if(typeof gamAward==="function"){ gamAward("entrenamiento_"+id, gamXpValue("entrenamiento"), "Entrenamiento físico registrado", "dumbbell"); gamChallengesRefresh(); } }catch(e){ console.error(e); }
    if(state.db) uColl("fisicoEntrenamientos").doc(id).set(data).then(function(){
      var s2 = state.fisicoEntrenamientos.find(function(x){ return x.id===id; }); if(s2) s2._localUpdatedAt = Date.now();
    }).catch(function(e){ console.error("workout save failed", e); });
    tvWk.savedId = id;
    try{ tvCoachEvent("workout", "", {minutes:minutes, kcal:kcal, name:r.name}); }catch(e){}
  }
  tvMxStop(1.2);
  tvWkBeep(880, 0.3); setTimeout(function(){ tvWkBeep(1175, 0.4); }, 180); tvWkVibrate([120, 60, 220]);
  tvWkReleaseWake();
  tvWkAnnounce('Rutina completada.');
  try{ localStorage.removeItem(TV_WK_KEY); }catch(e){}
  tvWkRender(true);
}
/* Avisos con sonido (Web Audio) y vibración, que se pueden silenciar */
function tvWkSoundOn(){ try{ return localStorage.getItem(TV_WK_SOUND_KEY)!=="off"; }catch(e){ return true; } }
function tvWkBeep(freq, dur){
  if(!tvWkSoundOn() || !tvWkAudio) return;
  tvMxDuck();
  try{
    var o = tvWkAudio.createOscillator(), g = tvWkAudio.createGain(), t = tvWkAudio.currentTime, d = dur || 0.15;
    o.type = "sine"; o.frequency.value = freq || 660;
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.22, t+0.02); g.gain.exponentialRampToValueAtTime(0.0001, t+d);
    o.connect(g); g.connect(tvWkAudio.destination); o.start(t); o.stop(t+d+0.02);
  }catch(e){}
}
function tvWkVibrate(p){ try{ if(tvWkSoundOn() && navigator.vibrate) navigator.vibrate(p); }catch(e){} }
function tvWkRequestWake(){
  try{ if(navigator.wakeLock && !tvWkWake && document.visibilityState==="visible") navigator.wakeLock.request('screen').then(function(l){ tvWkWake = l; l.addEventListener('release', function(){ tvWkWake = null; }); }).catch(function(){}); }catch(e){}
}
function tvWkReleaseWake(){ try{ if(tvWkWake){ tvWkWake.release(); tvWkWake = null; } }catch(e){} }
document.addEventListener('visibilitychange', function(){ if(document.visibilityState==="visible" && tvWk && tvWk.phase!=="done" && document.querySelector('.tv-wk')) tvWkRequestWake(); });
function tvWkAnnounce(msg){ var el = document.querySelector('.tv-wk .tv-sr'); if(el){ el.textContent = ''; setTimeout(function(){ el.textContent = msg; }, 30); } }
var TV_WK_R = 88, TV_WK_C = 2*Math.PI*88;
function tvWkRingHTML(frac, big, small, mod, tap){
  var off = (TV_WK_C*(1-Math.max(0, Math.min(1, frac)))).toFixed(1);
  var inner = '<svg viewBox="0 0 200 200" aria-hidden="true"><defs>'+
      '<linearGradient id="tvWkGWork" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#FF9447"/><stop offset=".55" stop-color="#E56D8B"/><stop offset="1" stop-color="#B78BF2"/></linearGradient>'+
      '<linearGradient id="tvWkGRest" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#3DD6B5"/><stop offset="1" stop-color="#7FA8FF"/></linearGradient></defs>'+
      '<circle class="tv-wk-ring-track" cx="100" cy="100" r="'+TV_WK_R+'"/>'+
      '<circle class="tv-wk-ring-bar" id="tv-wk-ring" cx="100" cy="100" r="'+TV_WK_R+'" stroke-dasharray="'+TV_WK_C.toFixed(1)+'" style="stroke-dashoffset:'+off+'px" transform="rotate(-90 100 100)"/></svg>'+
    '<span class="tv-wk-ring-c"><b id="tv-wk-big">'+big+'</b><span id="tv-wk-small">'+small+'</span></span>';
  return tap ? '<button type="button" class="tv-wk-ring is-tap '+(mod||'')+'" data-wk="rep+" aria-label="Sumar una repetición">'+inner+'</button>'
             : '<div class="tv-wk-ring '+(mod||'')+'">'+inner+'</div>';
}
function tvWkHTML(){
  var c = tvWkCur(), r = c.r, slots = c.slots, slot = c.slot, paused = !!tvWk.pausedAt, done = tvWk.phase==="done", sound = tvWkSoundOn(), music = tvWkMusicOn();
  var top = '<div class="tv-wk-top">'+
      '<button type="button" class="tv-wk-icon" data-wk="close" aria-label="'+(done?'Cerrar':'Salir del entrenamiento')+'">'+iconSVG('close',20)+'</button>'+
      '<div class="tv-wk-title"><b>'+esc(r.name)+'</b><span>'+(done ? 'Entrenamiento terminado' : 'Ejercicio '+(slot.i+1)+' de '+r.ex.length+(r.circuit ? ' · ronda '+slot.set+' de '+slot.of : ''))+'</span></div>'+
      '<div class="tv-wk-tools">'+
        (done ? '' : '<button type="button" class="tv-wk-icon'+(music?'':' is-off')+'" data-wk="music" aria-label="'+(music?'Quitar la música':'Poner música')+'" aria-pressed="'+music+'" title="Música de entrenamiento">'+iconSVG(music?'music':'musicOff',19)+'</button>')+
        '<button type="button" class="tv-wk-icon'+(sound?'':' is-off')+'" data-wk="sound" aria-label="'+(sound?'Silenciar avisos':'Activar avisos')+'" aria-pressed="'+sound+'" title="Avisos con sonido">'+iconSVG(sound?'volume':'volumeOff',19)+'</button>'+
      '</div>'+
    '</div>'+
    '<div class="tv-wk-prog" aria-hidden="true">'+slots.map(function(s, k){ var isDone = tvWk.done.some(function(d){ return d.slot===k; }); return '<i class="'+(isDone ? 'done' : (k===tvWk.slot && !done ? 'now' : ''))+'"></i>'; }).join('')+'</div>'+
    '<div class="tv-wk-stats">'+
      '<div><span>'+iconSVG('timer',13)+'Tiempo</span><b id="tv-wk-clock">'+tvFmtClock(tvWkElapsed())+'</b></div>'+
      '<div><span>'+iconSVG('flame',13)+'Calorías</span><b id="tv-wk-kcal">'+Math.round(tvWkKcalNow())+'</b></div>'+
      '<div><span>'+iconSVG('check',13)+'Series</span><b>'+tvWk.done.length+'<small>/'+slots.length+'</small></b></div>'+
    '</div>';
  if(done){
    var sm = tvWk.summary || {};
    return top+'<div class="tv-wk-body tv-wk-done">'+
      '<div class="tv-wk-medal">'+iconSVG('trophy',38)+'</div>'+
      '<h2 class="tv-wk-name">¡Rutina completada!</h2>'+
      '<p class="tv-wk-tip">'+(tvWk.savedId ? 'Guardada en Físico → Registro. Sumaste '+gamXpValue("entrenamiento")+' XP por entrenar.' : 'No completaste ninguna serie, así que no se guardó.')+'</p>'+
      '<div class="tv-wk-sum">'+
        '<div><b class="tv-wk-count" data-to="'+(sm.minutes||0)+'">'+(sm.minutes||0)+'</b><span>'+(sm.minutes===1 ? 'minuto' : 'minutos')+'</span></div>'+
        '<div><b class="tv-wk-count" data-to="'+(sm.kcal||0)+'">'+(sm.kcal||0)+'</b><span>kcal</span></div>'+
        '<div><b class="tv-wk-count" data-to="'+(sm.sets||0)+'">'+(sm.sets||0)+'</b><span>'+(sm.sets===1 ? 'serie' : 'series')+'</span></div>'+
        '<div><b class="tv-wk-count" data-to="'+(sm.reps||0)+'">'+(sm.reps||0)+'</b><span>'+(sm.reps===1 ? 'repetición' : 'repeticiones')+'</span></div>'+
      '</div>'+
      '<div class="tv-wk-row"><button type="button" class="tv-wk-cta" data-wk="exit">'+iconSVG('check',18)+'<span>Terminar</span></button></div>'+
    '</div>';
  }
  var nextSlot = slots[tvWk.slot+1], nextE = nextSlot ? r.ex[nextSlot.i] : null, nextEx = nextE ? TV_EX[nextE[0]] : null;
  var nextLine = nextEx ? '<p class="tv-wk-next">Después: <b>'+esc(nextEx.n)+'</b> · '+tvExCount(nextE)+'</p>' : '<p class="tv-wk-next">Última serie. ¡Vamos!</p>';
  var body;
  if(tvWk.phase==="ready"){
    var rl = Math.max(0, tvWkReadyLeft());
    body = '<div class="tv-wk-body is-ready'+(paused ? ' is-paused' : '')+'">'+
      '<span class="tv-wk-phase is-ready">Prepárate</span>'+
      tvExMediaHTML(c.e[0], {cls:'tv-wk-media', eager:true})+
      '<h2 class="tv-wk-name">'+esc(c.ex.n)+'</h2>'+
      '<p class="tv-wk-tip">'+(c.ex.t==="time" ? c.e[2]+' segundos' : c.e[2]+' repeticiones')+(c.e[4] ? ' '+esc(c.e[4]) : '')+'. '+esc(c.ex.tip)+'</p>'+
      tvWkRingHTML(rl/TV_WK_READY_MS, Math.max(1, Math.ceil(rl/1000)), 'para empezar', 'is-ready')+
      '<div class="tv-wk-row"><button type="button" class="tv-wk-cta" data-wk="go-now">'+iconSVG('play',17)+'<span>Empezar ya</span></button></div>'+
    '</div>';
  } else if(tvWk.phase==="rest"){
    var left = Math.max(0, tvWkRestLeft());
    body = '<div class="tv-wk-body'+(paused ? ' is-paused' : '')+'">'+
      '<span class="tv-wk-phase is-rest">Descanso</span>'+
      (nextE ? tvExMediaHTML(nextE[0], {cls:'tv-wk-media', eager:true, tag:'Siguiente'}) : '')+
      '<h2 class="tv-wk-name">Respira y recupera</h2>'+
      (nextEx ? '<p class="tv-wk-tip">Ahora viene <b>'+esc(nextEx.n)+'</b> · '+tvExCount(nextE)+(nextE[4] ? ' '+esc(nextE[4]) : '')+'</p>' : '')+
      tvWkRingHTML(left/(tvWk.restTotal||1), Math.ceil(left/1000), 'segundos', 'is-rest')+
      '<div class="tv-wk-row"><button type="button" class="tv-wk-pill" data-wk="rest-15">−15 s</button><button type="button" class="tv-wk-cta is-ghost" data-wk="skip-rest">'+iconSVG('skip',16)+'<span>Saltar descanso</span></button><button type="button" class="tv-wk-pill" data-wk="rest+15">+15 s</button></div>'+
    '</div>';
  } else if(c.ex.t==="time"){
    var total = c.e[2]*1000, lft = Math.max(0, tvWkWorkLeft()), running = !!tvWk.workEnd || (paused && tvWk.wasRunning);
    body = '<div class="tv-wk-body'+(paused ? ' is-paused' : '')+'">'+
      '<span class="tv-wk-phase">Serie '+slot.set+' de '+slot.of+(c.e[4] ? ' · '+esc(c.e[4]) : '')+'</span>'+
      tvExMediaHTML(c.e[0], {cls:'tv-wk-media', eager:true})+
      '<h2 class="tv-wk-name">'+esc(c.ex.n)+'</h2><p class="tv-wk-tip">'+esc(c.ex.tip)+'</p>'+
      tvWkRingHTML(lft/total, Math.ceil(lft/1000), 'segundos', running ? 'is-running' : '')+
      '<div class="tv-wk-row">'+(running
        ? '<button type="button" class="tv-wk-cta is-ghost" data-wk="set-done">'+iconSVG('check',17)+'<span>Terminar serie</span></button>'
        : '<button type="button" class="tv-wk-cta" data-wk="work-start">'+iconSVG('play',17)+'<span>Empezar '+c.e[2]+' s</span></button>')+'</div>'+
      nextLine+
    '</div>';
  } else {
    body = '<div class="tv-wk-body'+(paused ? ' is-paused' : '')+'">'+
      '<span class="tv-wk-phase">Serie '+slot.set+' de '+slot.of+(c.e[4] ? ' · '+esc(c.e[4]) : '')+'</span>'+
      tvExMediaHTML(c.e[0], {cls:'tv-wk-media', eager:true})+
      '<h2 class="tv-wk-name">'+esc(c.ex.n)+'</h2><p class="tv-wk-tip">'+esc(c.ex.tip)+'</p>'+
      '<div class="tv-wk-counter">'+
        '<button type="button" class="tv-wk-pill is-round" data-wk="rep-" aria-label="Restar una repetición">'+iconSVG('minus',20)+'</button>'+
        tvWkRingHTML(Math.min(1, tvWk.reps/c.e[2]), tvWk.reps, 'de '+c.e[2]+' rep', 'is-reps'+(tvWk.reps>=c.e[2] ? ' is-goal' : ''), true)+
        '<button type="button" class="tv-wk-pill is-round" data-wk="rep+" aria-label="Sumar una repetición">'+iconSVG('plus',20)+'</button>'+
      '</div>'+
      '<p class="tv-wk-hint">Toca el círculo en cada repetición</p>'+
      '<div class="tv-wk-row"><button type="button" class="tv-wk-cta" data-wk="set-done">'+iconSVG('check',17)+'<span>Serie hecha</span></button></div>'+
      nextLine+
    '</div>';
  }
  return top+body+
    '<div class="tv-wk-ctrl">'+
      '<button type="button" class="tv-wk-icon is-lg" data-wk="prev" aria-label="Serie anterior"'+(tvWk.slot===0?' disabled':'')+'>'+iconSVG('chevronLeft',24)+'</button>'+
      '<button type="button" class="tv-wk-play'+(paused?' is-paused':'')+'" data-wk="pause" aria-label="'+(paused?'Reanudar':'Pausar')+'">'+iconSVG(paused?'play':'pause',28)+'</button>'+
      '<button type="button" class="tv-wk-icon is-lg" data-wk="next" aria-label="Serie siguiente"'+(tvWk.slot>=slots.length-1 || tvWk.phase==="ready" ?' disabled':'')+'>'+iconSVG('chevronRight',24)+'</button>'+
    '</div>'+
    (paused ? '<div class="tv-wk-paused" role="status">'+iconSVG('pause',14)+'<span>En pausa</span></div>' : '');
}
function tvWkOpen(){
  if(!tvWk){ tvWk = tvWkRestore(); if(!tvWk) return; }
  tvWkEnsureAudio();
  var el = document.querySelector('.tv-wk');
  if(!el){
    el = document.createElement('div'); el.className = 'tv-wk'; el.setAttribute('role','dialog'); el.setAttribute('aria-modal','true'); el.setAttribute('aria-label','Entrenamiento guiado');
    el.innerHTML = '<div class="tv-wk-glow" aria-hidden="true"></div><div class="tv-wk-inner"></div><div class="tv-sr" aria-live="polite"></div>';
    document.body.appendChild(el); document.body.classList.add('tv-modal-open');
    el.addEventListener('click', tvWkOnClick);
    tvWkPrevFocus = document.activeElement;
    requestAnimationFrame(function(){ el.classList.add('in'); });
  }
  tvWkRequestWake();
  tvWkRender(true);
  clearInterval(tvWkTimer);
  tvWkTimer = setInterval(tvWkLoop, 100);
  var rc = document.querySelector('#main .tv-wk-resume'); if(rc && rc.parentNode) rc.parentNode.removeChild(rc);
}
function tvWkRender(focusMain){
  var root = document.querySelector('.tv-wk'); if(!root || !tvWk) return;
  var inner = root.querySelector('.tv-wk-inner');
  var act = document.activeElement, key = act && root.contains(act) ? act.getAttribute('data-wk') : null;
  var oldM = inner.querySelector('.tv-wk-media');
  inner.innerHTML = tvWkHTML();
  var newM = inner.querySelector('.tv-wk-media');
  if(oldM && newM && oldM.getAttribute('data-exm')===newM.getAttribute('data-exm')){
    var keep = ['is-single','is-nophoto'].filter(function(k){ return oldM.classList.contains(k); });
    oldM.className = newM.className; keep.forEach(function(k){ oldM.classList.add(k); });
    var tO = oldM.querySelector('.tv-exm-tag'), tN = newM.querySelector('.tv-exm-tag');
    if(tO) oldM.removeChild(tO); if(tN) oldM.appendChild(tN);
    newM.parentNode.replaceChild(oldM, newM);
  }
  if(tvWk.phase!=="done"){ var cw = tvWkCur(), nsl = cw.slots[tvWk.slot+1]; if(nsl) tvExPreload(cw.r.ex[nsl.i][0]); }
  var target = key ? inner.querySelector('[data-wk="'+key+'"]:not([disabled])') : null;
  if(!target && (focusMain || key)) target = inner.querySelector('.tv-wk-cta');
  if(target) try{ target.focus({preventScroll:true}); }catch(e){}
  if(tvWk.phase==="done" && !TV_MOTION.reduce) $all('.tv-wk-count', inner).forEach(function(b){ var to = +b.getAttribute('data-to'); if(to>0) tvCountTo(b, 0, to, 1100); });
  root.setAttribute('data-phase', tvWk.phase);
  tvWkMusicSync();
}
function tvWkCloseOverlay(){
  clearInterval(tvWkTimer); tvWkTimer = null; tvWkReleaseWake(); tvMxStop(0.2);
  var el = document.querySelector('.tv-wk');
  if(el){
    el.classList.remove('in'); el.classList.add('out');
    setTimeout(function(){ if(el.parentNode) el.parentNode.removeChild(el); if(!document.querySelector('.tv-modal')) document.body.classList.remove('tv-modal-open'); }, TV_MOTION.reduce ? 0 : 300);
  }
  if(state.activeTab==="cuerpo") renderAll();
  try{ if(tvWkPrevFocus && tvWkPrevFocus.isConnected) tvWkPrevFocus.focus({preventScroll:true}); }catch(e){}
}
function tvWkLoop(){
  if(!tvWk || !document.querySelector('.tv-wk')) return;
  var ck = document.getElementById('tv-wk-clock'); if(ck){ var t = tvFmtClock(tvWkElapsed()); if(ck.textContent!==t) ck.textContent = t; }
  var kc = document.getElementById('tv-wk-kcal'); if(kc){ var k = String(Math.round(tvWkKcalNow())); if(kc.textContent!==k) kc.textContent = k; }
  if(tvWk.pausedAt || tvWk.phase==="done") return;
  if(tvWk.phase==="ready"){
    if(!tvWk.readyEnd) return;
    var rl = tvWk.readyEnd - Date.now(), rs = Math.ceil(rl/1000);
    var rb = document.getElementById('tv-wk-big');
    if(rb){ var rt = String(Math.max(1, rs)); if(rb.textContent!==rt){ rb.textContent = rt; var rgg = rb.closest('.tv-wk-ring'); if(rgg && !TV_MOTION.reduce){ rgg.classList.remove('tick'); void rgg.offsetWidth; rgg.classList.add('tick'); } } }
    var rr = document.getElementById('tv-wk-ring'); if(rr) rr.style.strokeDashoffset = (TV_WK_C*(1-Math.max(0, Math.min(1, rl/TV_WK_READY_MS)))).toFixed(1)+'px';
    var rm = 'ready:'+rs;
    if(rs>0 && tvWkBeepMark!==rm){ tvWkBeepMark = rm; tvWkBeep(660, 0.14); tvWkVibrate(30); tvWkAnnounce(String(rs)); }
    if(rl<=0) tvWkReadyGo();
    return;
  }
  var isRest = tvWk.phase==="rest", end = isRest ? tvWk.restEnd : tvWk.workEnd;
  if(!end) return;
  var c = tvWkCur(), total = isRest ? (tvWk.restTotal||1) : c.e[2]*1000, left = end - Date.now(), sec = Math.ceil(left/1000);
  var big = document.getElementById('tv-wk-big'); if(big){ var s = String(Math.max(0, sec)); if(big.textContent!==s) big.textContent = s; }
  var ring = document.getElementById('tv-wk-ring'); if(ring) ring.style.strokeDashoffset = (TV_WK_C*(1-Math.max(0, Math.min(1, left/total)))).toFixed(1)+'px';
  var mark = tvWk.phase+tvWk.slot+':'+sec;
  if(sec<=3 && sec>0 && tvWkBeepMark!==mark){ tvWkBeepMark = mark; tvWkBeep(660, 0.12); }
  if(left<=0){
    tvWkBeep(isRest ? 990 : 880, 0.3); tvWkVibrate(isRest ? 200 : [90, 50, 90]);
    if(isRest){ tvWk.slot++; tvWkPrepare(true); tvWkSave(); tvWkRender(); }
    else tvWkCompleteSet();
  }
}
function tvWkOnClick(e){
  var b = e.target.closest ? e.target.closest('[data-wk]') : null; if(!b || !tvWk || b.disabled) return;
  tvWkEnsureAudio();
  tvWkAction(b.getAttribute('data-wk'), b);
}
function tvWkAction(a, b){
  var c = tvWkCur();
  if(tvWk.phase==="ready" && !/^(pause|go-now|close|exit|sound|music)$/.test(a)) return;
  switch(a){
    case "go-now": tvWkReadyGo(); break;
    case "music": try{ localStorage.setItem(TV_WK_MUSIC_KEY, tvWkMusicOn() ? "off" : "on"); }catch(err){} tvWkRender(); break;
    case "rep+": case "rep-":
      if(tvWk.phase!=="work" || c.ex.t==="time") break;
      tvWk.reps = a==="rep+" ? tvWk.reps+1 : Math.max(0, tvWk.reps-1);
      var big = document.getElementById('tv-wk-big'); if(big) big.textContent = tvWk.reps;
      var ring = document.getElementById('tv-wk-ring'); if(ring) ring.style.strokeDashoffset = (TV_WK_C*(1-Math.min(1, tvWk.reps/c.e[2]))).toFixed(1)+'px';
      var rg = document.querySelector('.tv-wk-ring.is-tap');
      if(rg && a==="rep+" && !TV_MOTION.reduce){ rg.classList.remove('bump'); void rg.offsetWidth; rg.classList.add('bump'); }
      if(rg) rg.classList.toggle('is-goal', tvWk.reps>=c.e[2]);
      if(a==="rep+"){ tvWkVibrate(12); if(tvWk.reps===c.e[2]){ tvWkBeep(880, 0.16); tvWkAnnounce('Objetivo de la serie conseguido.'); } }
      tvWkSave(); break;
    case "set-done": tvWkCompleteSet(); break;
    case "work-start":
      tvWkBeep(520, 0.08);
      if(tvWk.pausedAt){ tvWk.wasRunning = true; tvWkTogglePause(); }
      else { tvWk.workEnd = Date.now() + Math.max(0, tvWk.workLeft!=null ? tvWk.workLeft : c.e[2]*1000); tvWkSave(); tvWkRender(); }
      break;
    case "skip-rest": if(tvWk.phase==="rest"){ tvWk.slot++; tvWkPrepare(true); tvWkSave(); tvWkRender(); } break;
    case "rest+15": case "rest-15":
      if(tvWk.phase!=="rest") break;
      var d = a==="rest+15" ? 15000 : -15000;
      if(tvWk.restEnd) tvWk.restEnd = Math.max(Date.now()+1000, tvWk.restEnd + d);
      else tvWk.restLeft = Math.max(1000, (tvWk.restLeft||0) + d);
      tvWk.restTotal = Math.max(tvWk.restTotal + (d>0 ? d : 0), tvWkRestLeft());
      tvWkSave(); tvWkRender(); break;
    case "pause": if(tvWk.phase!=="done") tvWkTogglePause(); break;
    case "prev": tvWkGo(-1); break;
    case "next": tvWkGo(1); break;
    case "sound": try{ localStorage.setItem(TV_WK_SOUND_KEY, tvWkSoundOn() ? "off" : "on"); }catch(err){} tvWkRender(); break;
    case "close":
      if(tvWk.phase==="done" || !tvWk.done.length){ tvWkClear(); tvWkCloseOverlay(); break; }
      if(b) armDangerButton(b, 'Guardar y salir', function(){ tvWkFinish(); });
      break;
    case "exit": tvWkClear(); tvWkCloseOverlay(); break;
  }
}
document.addEventListener('keydown', function(e){
  if(!tvWk || !document.querySelector('.tv-wk') || e.defaultPrevented || e.metaKey || e.ctrlKey || e.altKey) return;
  var tag = (e.target && e.target.tagName) || '';
  if(e.key==="Escape"){ e.preventDefault(); tvWkAction("close", document.querySelector('.tv-wk [data-wk="close"]')); return; }
  if(e.key==="Tab"){
    var f = $all('.tv-wk button:not([disabled])'); if(!f.length) return;
    var i = f.indexOf(document.activeElement);
    if(e.shiftKey && i<=0){ e.preventDefault(); f[f.length-1].focus(); }
    else if(!e.shiftKey && (i===f.length-1 || i<0)){ e.preventDefault(); f[0].focus(); }
    return;
  }
  if(tvWk.phase==="done") return;
  if(e.key===" " && tag!=="BUTTON"){ e.preventDefault(); tvWkAction("pause"); }
  else if(e.key==="ArrowRight"){ e.preventDefault(); if(tvWk.slot < tvWkCur().slots.length-1) tvWkAction("next"); }
  else if(e.key==="ArrowLeft"){ e.preventDefault(); if(tvWk.slot>0) tvWkAction("prev"); }
  else if(e.key==="ArrowUp" || e.key==="+"){ e.preventDefault(); tvWkAction("rep+"); }
  else if(e.key==="ArrowDown" || e.key==="-"){ e.preventDefault(); tvWkAction("rep-"); }
});

/* ---- Música de entrenamiento ----
   Se genera en el propio navegador con Web Audio: ritmo, bajo, acordes y arpegio programados aquí.
   Es una pieza original, sin grabaciones ni muestras de terceros, así que no tiene derechos de autor que pagar.
   126 pulsaciones por minuto, progresión La menor – Fa – Do – Sol. En el descanso baja el volumen y suena apagada. */
var TV_WK_MUSIC_KEY = "thevalue_workout_music", TV_WK_READY_MS = 3000;
var TV_MX_BPM = 126, TV_MX_STEP = 60/TV_MX_BPM/4, TV_MX_LEVEL = 0.26;
var TV_MX_CHORDS = [
  {bass:45, notes:[57,60,64]},
  {bass:41, notes:[53,57,60]},
  {bass:48, notes:[55,60,64]},
  {bass:43, notes:[55,59,62]}
];
var TV_MX_ARP = [0,1,2,1,0,2,1,2];
var tvMx = null;
function tvWkMusicOn(){ try{ return localStorage.getItem(TV_WK_MUSIC_KEY)!=="off"; }catch(e){ return true; } }
function tvMxHz(m){ return 440*Math.pow(2, (m-69)/12); }
function tvMxInit(){
  if(tvMx) return tvMx;
  if(!tvWkAudio) return null;
  try{
    var ctx = tvWkAudio;
    var master = ctx.createGain(); master.gain.value = 0.0001;
    var tone = ctx.createBiquadFilter(); tone.type = "lowpass"; tone.frequency.value = 16000; tone.Q.value = 0.7;
    var duck = ctx.createGain(); duck.gain.value = 1;
    master.connect(tone); tone.connect(duck); duck.connect(ctx.destination);
    var len = Math.floor(ctx.sampleRate*1.2), buf = ctx.createBuffer(1, len, ctx.sampleRate), d = buf.getChannelData(0);
    for(var i=0; i<len; i++) d[i] = Math.random()*2 - 1;
    tvMx = {ctx:ctx, master:master, tone:tone, duck:duck, noise:buf, timer:null, playing:false, mode:"full", step:0, next:0, steps:0, riser:null};
  }catch(e){ tvMx = null; }
  return tvMx;
}
function tvMxRamp(param, to, secs, expo){
  var t = tvMx.ctx.currentTime;
  try{
    param.cancelScheduledValues(t); param.setValueAtTime(Math.max(0.0001, param.value), t);
    if(expo) param.exponentialRampToValueAtTime(Math.max(0.0001, to), t + secs); else param.linearRampToValueAtTime(to, t + secs);
  }catch(e){}
}
/* ---- Instrumentos ---- */
function tvMxKick(t, v){
  var c = tvMx.ctx, o = c.createOscillator(), g = c.createGain();
  o.type = "sine"; o.frequency.setValueAtTime(150, t); o.frequency.exponentialRampToValueAtTime(42, t + 0.12);
  g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.38);
  o.connect(g); g.connect(tvMx.master); o.start(t); o.stop(t + 0.4);
}
function tvMxNoise(t, type, freq, q, v, decay){
  var c = tvMx.ctx, s = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain();
  s.buffer = tvMx.noise; f.type = type; f.frequency.value = freq; f.Q.value = q;
  g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(0.0001, t + decay);
  s.connect(f); f.connect(g); g.connect(tvMx.master);
  s.start(t, Math.random()*0.4); s.stop(t + decay + 0.02);
}
function tvMxHat(t, v, decay){ tvMxNoise(t, "highpass", 7600, 0.7, v, decay); }
function tvMxClap(t, v){ tvMxNoise(t, "bandpass", 1600, 0.9, v, 0.18); tvMxNoise(t + 0.012, "bandpass", 1100, 0.9, v*0.7, 0.14); }
function tvMxSnare(t, v){ tvMxNoise(t, "bandpass", 2200, 0.8, v, 0.09); }
function tvMxCrash(t, v){ tvMxNoise(t, "highpass", 4200, 0.5, v, 1.25); }
function tvMxBass(t, midi, v, dur){
  var c = tvMx.ctx, o = c.createOscillator(), f = c.createBiquadFilter(), g = c.createGain();
  o.type = "sawtooth"; o.frequency.value = tvMxHz(midi);
  f.type = "lowpass"; f.Q.value = 5; f.frequency.setValueAtTime(1100, t); f.frequency.exponentialRampToValueAtTime(220, t + dur);
  g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(v, t + 0.006); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  o.connect(f); f.connect(g); g.connect(tvMx.master); o.start(t); o.stop(t + dur + 0.02);
}
function tvMxPluck(t, midi, v){
  var c = tvMx.ctx, o = c.createOscillator(), f = c.createBiquadFilter(), g = c.createGain();
  o.type = "square"; o.frequency.value = tvMxHz(midi);
  f.type = "lowpass"; f.frequency.setValueAtTime(3200, t); f.frequency.exponentialRampToValueAtTime(600, t + 0.16);
  g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(v, t + 0.004); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.18);
  o.connect(f); f.connect(g); g.connect(tvMx.master); o.start(t); o.stop(t + 0.2);
}
function tvMxPad(t, notes, dur, v){
  var c = tvMx.ctx, f = c.createBiquadFilter(), g = c.createGain();
  f.type = "lowpass"; f.frequency.value = 1400; f.Q.value = 0.5;
  g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(v, t + 0.25); g.gain.setValueAtTime(v, t + dur - 0.2); g.gain.linearRampToValueAtTime(0.0001, t + dur + 0.1);
  f.connect(g); g.connect(tvMx.master);
  notes.forEach(function(n){ [-7, 7].forEach(function(cents){
    var o = c.createOscillator(); o.type = "sawtooth"; o.frequency.value = tvMxHz(n); o.detune.value = cents;
    o.connect(f); o.start(t); o.stop(t + dur + 0.15);
  }); });
}
/* ---- Secuenciador: semicorcheas, compases de 16 pasos y secciones de 8 compases ---- */
function tvMxStep(step, t){
  var m = tvMx, s = step % 16, bar = Math.floor(step/16), ch = TV_MX_CHORDS[bar % 4], sec = Math.floor(bar/8) % 4;
  var rest = m.mode==="rest", fill = bar % 8 === 7;
  if(rest ? (s===0 || s===8) : s % 4 === 0) tvMxKick(t, rest ? 0.55 : 0.9);
  if(!rest){
    if(s===4 || s===12) tvMxClap(t, 0.3);
    if(fill && s>=12) tvMxSnare(t, 0.08 + (s-12)*0.05);
    if(s % 4 === 2) tvMxHat(t, 0.14, 0.16);
    else if(sec % 2 === 1 && s % 2 === 1) tvMxHat(t, 0.05, 0.04);
  }
  if(rest){ if(s===0 || s===8) tvMxBass(t, ch.bass, 0.2, 0.42); }
  else if(sec===0){ if(s % 4 === 2) tvMxBass(t, ch.bass, 0.26, 0.16); }
  else if(s % 4 !== 0) tvMxBass(t, ch.bass + (s % 4 === 3 && s > 8 ? 12 : 0), 0.21, 0.11);
  if(s===0){
    tvMxPad(t, ch.notes, TV_MX_STEP*16, rest ? 0.05 : 0.028);
    if(bar>0 && bar % 8 === 0 && !rest) tvMxCrash(t, 0.16);
  }
  if(!rest && sec>=2 && s % 2 === 0) tvMxPluck(t, ch.notes[TV_MX_ARP[(s/2) % 8]] + 12, 0.07);
}
function tvMxTick(){
  var m = tvMx; if(!m || !m.playing) return;
  var ahead = document.hidden ? 1.2 : 0.25, now = m.ctx.currentTime;
  if(m.next < now - 0.5) m.next = now + 0.05; // el navegador congeló la pestaña: no recupera lo atrasado de golpe
  while(m.next < now + ahead){ try{ tvMxStep(m.step, m.next); }catch(e){} m.next += TV_MX_STEP; m.step++; m.steps++; }
}
function tvMxLevel(mode){ return mode==="rest" ? TV_MX_LEVEL*0.55 : TV_MX_LEVEL; }
function tvMxStart(mode){
  mode = mode==="rest" ? "rest" : "full";
  if(!tvWkMusicOn()) return;
  tvWkEnsureAudio(); var m = tvMxInit(); if(!m) return;
  tvMxRiserStop();
  if(m.playing){
    if(m.mode!==mode){ m.mode = mode; tvMxRamp(m.master.gain, tvMxLevel(mode), 0.6); tvMxRamp(m.tone.frequency, mode==="rest" ? 900 : 16000, 0.6, true); }
    return;
  }
  m.playing = true; m.mode = mode;
  m.step = Math.ceil(m.step/16)*16; // vuelve a entrar al principio de un compás
  m.next = m.ctx.currentTime + 0.05;
  tvMxRamp(m.master.gain, tvMxLevel(mode), 0.35);
  tvMxRamp(m.tone.frequency, mode==="rest" ? 900 : 16000, 0.05, true);
  if(mode==="full") try{ tvMxCrash(m.next, 0.2); }catch(e){}
  clearInterval(m.timer); m.timer = setInterval(tvMxTick, 30); tvMxTick();
}
function tvMxHalt(fade){
  var m = tvMx; if(!m || !m.playing) return;
  m.playing = false; clearInterval(m.timer); m.timer = null;
  tvMxRamp(m.master.gain, 0.0001, fade==null ? 0.3 : fade);
}
function tvMxStop(fade){ tvMxRiserStop(); tvMxHalt(fade); }
/* Subida de ruido durante la cuenta atrás 3-2-1: termina justo cuando entra la música */
function tvMxRiser(secs){
  if(!tvWkMusicOn()) return;
  tvWkEnsureAudio(); var m = tvMxInit(); if(!m) return;
  tvMxRiserStop();
  try{
    var c = m.ctx, t = c.currentTime, s = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain();
    s.buffer = m.noise; s.loop = true; f.type = "bandpass"; f.Q.value = 1.4;
    f.frequency.setValueAtTime(350, t); f.frequency.exponentialRampToValueAtTime(5200, t + secs);
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.14, t + secs);
    s.connect(f); f.connect(g); g.connect(m.duck);
    s.start(t); s.stop(t + secs + 0.05);
    m.riser = {s:s, g:g, end:t + secs};
  }catch(e){}
}
function tvMxRiserStop(){
  var m = tvMx; if(!m || !m.riser) return;
  var r = m.riser; m.riser = null;
  try{ var t = m.ctx.currentTime; if(t < r.end){ r.g.gain.cancelScheduledValues(t); r.g.gain.setValueAtTime(Math.max(0.0001, r.g.gain.value), t); r.g.gain.linearRampToValueAtTime(0.0001, t + 0.06); r.s.stop(t + 0.08); } }catch(e){}
}
/* Baja la música un momento para que se oigan los avisos */
function tvMxDuck(){
  var m = tvMx; if(!m || !m.playing) return;
  var t = m.ctx.currentTime, g = m.duck.gain;
  try{ g.cancelScheduledValues(t); g.setValueAtTime(g.value, t); g.linearRampToValueAtTime(0.42, t + 0.03); g.setValueAtTime(0.42, t + 0.28); g.linearRampToValueAtTime(1, t + 0.6); }catch(e){}
}
/* Pone la música (o la subida de la cuenta atrás) según la fase y lo que haya elegido la persona */
function tvWkMusicSync(){
  if(!tvWk || tvWk.phase==="done" || tvWk.pausedAt || !tvWkMusicOn() || !document.querySelector('.tv-wk')){ tvMxStop(0.25); return; }
  if(tvWk.phase==="ready"){
    tvMxHalt(0.2);
    if(tvWk.readyEnd && !(tvMx && tvMx.riser)) tvMxRiser(Math.max(0.2, (tvWk.readyEnd - Date.now())/1000));
    return;
  }
  tvMxStart(tvWk.phase==="rest" ? "rest" : "full");
}
window.__tvMx = function(){ return tvMx ? {playing:tvMx.playing, mode:tvMx.mode, steps:tvMx.steps, riser:!!tvMx.riser, state:tvMx.ctx.state} : null; };

/* ---- Progreso: gráficas animadas ---- */
function tvWkProgressHTML(){
  if(!fisicoLoaded()) return '<div class="tv-span-all">'+loadingOrStuckCard("Tu progreso", true)+'</div>';
  var all = state.fisicoEntrenamientos||[], today = todayISO(), s7 = addDaysISO(today,-6), s30 = addDaysISO(today,-29);
  function inRange(e, a){ return e.date && e.date>=a && e.date<=today; }
  var w7 = all.filter(function(e){ return inRange(e, s7); }), w30 = all.filter(function(e){ return inRange(e, s30); });
  var min7 = w7.reduce(function(a,e){ return a + (+e.minutes||0); }, 0), kcal7 = w7.reduce(function(a,e){ return a + (+e.kcal||0); }, 0);
  var metric = state.wkMetric || "kcal", unit = {kcal:"kcal", min:"min", ses:"sesiones"}[metric];
  var vals = [], tips = [], axis = [];
  for(var i=13; i>=0; i--){
    var d = addDaysISO(today, -i), day = all.filter(function(e){ return e.date===d; }), dt = parseISO(d);
    vals.push(day.reduce(function(a,e){ return a + (metric==="kcal" ? (+e.kcal||0) : metric==="min" ? (+e.minutes||0) : 1); }, 0));
    tips.push(fmtDateLong(d)); axis.push("DLMXJVS".charAt(dt.getDay()));
  }
  var max = Math.max.apply(null, vals.concat([metric==="ses" ? 2 : 1]));
  var groups = {};
  w30.forEach(function(e){ (e.exercises||[]).forEach(function(x){ var g = x.group || "Otros"; groups[g] = (groups[g]||0) + (parseInt(x.sets,10)||1); }); });
  var parts = Object.keys(groups).map(function(g){ return {l:g, v:groups[g]}; }).sort(function(a,b){ return b.v-a.v; });
  if(parts.length>6){ var rest = parts.slice(5).reduce(function(a,p){ return a+p.v; }, 0); parts = parts.slice(0,5).concat([{l:"Otros", v:rest}]); }
  var recent = all.slice().sort(function(a,b){ return String(b.date||"").localeCompare(String(a.date||"")) || String(b.createdAt||"").localeCompare(String(a.createdAt||"")); }).slice(0,6);
  var streak = fisicoStreak();
  return '<div class="tv-kpi-grid tv-body-kpis tv-body-block tv-span-all">'+
      tvKpiHTML("Sesiones", "dumbbell", "", w7.length, "", "en los últimos 7 días")+
      tvKpiHTML("Minutos", "timer", "orange", Math.round(min7), "min", "de rutinas esta semana")+
      tvKpiHTML("Calorías", "flame", "rose", Math.round(kcal7), "kcal", "estimadas en 7 días")+
      tvKpiHTML("Racha", "bolt", "brand", streak, streak===1 ? "día" : "días", streak ? "seguidos entrenando" : "entrena hoy para empezarla")+
    '</div>'+
    '<div class="card tv-chart-card tv-wk-days"><div class="tv-chart-card-head"><div><h2>Últimos 14 días</h2><p class="sub">'+(metric==="ses" ? 'Sesiones por día' : (metric==="kcal" ? 'Calorías' : 'Minutos')+' de tus rutinas por día')+'</p></div>'+
      '<div class="tv-seg" role="group" aria-label="Qué ver">'+[["kcal","Calorías"],["min","Minutos"],["ses","Sesiones"]].map(function(m){ return '<button type="button" class="'+(metric===m[0]?'active':'')+'" data-wk-metric="'+m[0]+'" aria-pressed="'+(metric===m[0])+'">'+m[1]+'</button>'; }).join('')+'</div></div>'+
      (vals.some(function(v){ return v>0; })
        ? barsSVG(vals, max, null, tips, {h:150, axisLabels:axis, todayIdx:13, fmt:function(v){ return Math.round(v)+' '+unit; }})
        : '<div class="tv-empty"><span class="tv-empty-icon">'+iconSVG('chart',18)+'</span><span>Completa una rutina para ver aquí tus '+(metric==="ses" ? 'sesiones' : unit==="kcal" ? 'calorías' : 'minutos')+' de cada día.</span></div>')+
    '</div>'+
    '<div class="card tv-chart-card"><div class="tv-chart-card-head"><div><h2>Grupos musculares</h2><p class="sub">Series de los últimos 30 días</p></div></div>'+
      (parts.length ? tvDonutHTML(parts, w30.length, w30.length===1 ? 'sesión' : 'sesiones', 'wkgroups') : '<div class="tv-empty"><span class="tv-empty-icon">'+iconSVG('dumbbell',18)+'</span><span>Aún no hay entrenamientos este mes.</span></div>')+
    '</div>'+
    '<div class="card tv-span-all tv-wk-recent-card"><div class="tv-chart-card-head"><div><h2>Últimos entrenamientos</h2><p class="sub">Incluye los que registras a mano en Físico</p></div><button type="button" class="btn" data-tv-go="cuerpo:fisico">'+iconSVG('dumbbell',14)+'<span>Ir a Físico</span></button></div>'+
      (recent.length ? '<ul class="tv-wk-recent">'+recent.map(function(e){
        var name = e.routineName || (e.exercises||[]).map(function(x){ return x.name; }).slice(0,3).join(', ') || 'Entrenamiento';
        return '<li><span class="tv-wk-recent-ic'+(e.source==="rutina"?' is-routine':'')+'">'+iconSVG(e.source==="rutina" ? 'timer' : 'dumbbell',16)+'</span>'+
          '<span class="tv-wk-recent-main"><b>'+esc(name)+'</b><small>'+esc(fmtDateLong(e.date))+' · '+(e.exercises||[]).length+((e.exercises||[]).length===1 ? ' ejercicio' : ' ejercicios')+'</small></span>'+
          '<span class="tv-wk-recent-num">'+(e.minutes ? '<span><b>'+e.minutes+'</b> min</span>' : '')+(e.minutes && e.kcal ? '<i></i>' : '')+(e.kcal ? '<span><b>'+e.kcal+'</b> kcal</span>' : '')+'</span></li>';
      }).join('')+'</ul>' : '<p class="sub">Aquí aparecerán tus sesiones.</p>')+
    '</div>';
}

/* =========================== NUTRICIÓN =========================== */
var TV_ACTIVITY = {sedentario:{l:"Poca o ninguna", f:1.2}, ligero:{l:"Ligera (1-3 días por semana)", f:1.375}, moderado:{l:"Moderada (3-5 días)", f:1.55}, alto:{l:"Alta (6-7 días)", f:1.725}, muyalto:{l:"Muy alta (dos veces al día)", f:1.9}};
var TV_NGOALS = {perder:{l:"Perder grasa", k:0.85, p:1.8}, mantener:{l:"Mantener mi peso", k:1, p:1.5}, ganar:{l:"Ganar músculo", k:1.1, p:1.8}};
var TV_NUTRI_TABS = [{id:"hoy", label:"Hoy", icon:"target"}, {id:"dieta", label:"Mi dieta", icon:"edit"}, {id:"planes", label:"Planes", icon:"calendar"}, {id:"recetas", label:"Recetas", icon:"utensils"}, {id:"consejos", label:"Consejos", icon:"leaf"}];
function tvNutriProfile(){
  var p = Object.assign({sex:"", age:"", height:"", weight:"", activity:"moderado", goal:"mantener"}, state.nutriProfile || {});
  if(!p.weight){ var w = tvBodyWeight(); if(w.src==="medidas") p.weight = w.kg; }
  return p;
}
/* Mifflin-St Jeor × factor de actividad, ajustado al objetivo y nunca por debajo del metabolismo basal.
   Proteína 1,5-1,8 g/kg (ISSN), grasa ~28 % (EFSA 20-35 %), el resto hidratos. */
function tvNutriTargets(p){
  p = p || tvNutriProfile();
  var w = +p.weight, h = +p.height, a = +p.age;
  if(!(w>0 && h>0 && a>0) || (p.sex!=="hombre" && p.sex!=="mujer")) return null;
  var bmr = 10*w + 6.25*h - 5*a + (p.sex==="hombre" ? 5 : -161);
  var tdee = bmr * (TV_ACTIVITY[p.activity] || TV_ACTIVITY.moderado).f;
  var g = TV_NGOALS[p.goal] || TV_NGOALS.mantener;
  var kcal = Math.max(Math.round(tdee * g.k / 10) * 10, Math.ceil(bmr/10)*10);
  var prot = Math.min(Math.round(w * g.p), Math.round(kcal*0.35/4)), fat = Math.round(kcal*0.28/9), carbs = Math.max(0, Math.round((kcal - prot*4 - fat*9)/4));
  return {kcal:kcal, p:prot, c:carbs, f:fat, water:p.sex==="hombre" ? 8 : 7, bmr:Math.round(bmr), tdee:Math.round(tdee)};
}
function tvNutriDay(d){
  var x = (state.nutriLog||{})[d] || {};
  return {items:(x.items||[]).slice(), water:+x.water||0};
}
function tvNutriTotals(day){
  return (day.items||[]).reduce(function(t, it){ t.kcal += +it.kcal||0; t.p += +it.p||0; t.c += +it.c||0; t.f += +it.f||0; return t; }, {kcal:0, p:0, c:0, f:0});
}
function tvNutriHasLog(d){ var x = (state.nutriLog||{})[d]; return !!(x && ((x.items && x.items.length) || x.water)); }
function tvNutriSaveDay(d, day){
  state.nutriLog = state.nutriLog || {}; state.nutriLog[d] = day;
  state.nutriLocalDays = state.nutriLocalDays || {}; state.nutriLocalDays[d] = Date.now();
  if(state.db) uColl("nutritionLog").doc(d).set(day).catch(function(e){ console.error("nutritionLog write failed", e); });
  if((day.items||[]).length) try{ gamAward("registro_alimentacion_"+d, gamXpValue("registro_alimentacion"), "Alimentación registrada", "leaf"); gamChallengesRefresh(); }catch(e){}
}
function tvMealNow(){ var n = new Date(), h = n.getHours() + n.getMinutes()/60; return h<11 ? "desayuno" : h<16 ? "almuerzo" : h<19.5 ? "snack" : "cena"; }
function tvNutriAddItems(d, items){
  var day = tvNutriDay(d);
  items.forEach(function(it){ day.items.push(Object.assign({id:cid("food"), at:nowISO()}, it)); });
  tvNutriSaveDay(d, day);
}
function tvRecipeItem(r, servings, meal){
  var s = servings || 1, now = tvMealNow();
  return {name:r.name+(s!==1 ? ' ×'+tvServLabel(s) : ''), meal:meal || (r.meal.indexOf(now)>=0 ? now : r.meal[0]),
    kcal:Math.round(r.kcal*s), p:Math.round(r.p*s), c:Math.round(r.c*s), f:Math.round(r.f*s), recipeId:r.id, servings:s};
}
function tvDayLabel(d){ return d===todayISO() ? 'hoy' : fmtDateLong(d); }
function renderAlimentacion(){
  var head = tvBodyHeadHTML("alimentacion", "Mi nutrición", "1512621776951-a57141f2eefd");
  if(diarioModuleView("cuerpoSubtab")==="comunidad"){
    $("#main").innerHTML = head + diarioModuleComunidadHTML("alimentacion");
    wireDiarioModuleTabs(renderAlimentacion, "cuerpoSubtab");
    wireDiarioModuleComunidad("alimentacion", "Nutrición", renderAlimentacion);
    return;
  }
  var view = state.nutriSubtab || "hoy", locked = !tvPlanKeyAllowed("cuerpo/planes"), lockedDiet = !tvPlanKeyAllowed("cuerpo/dieta");
  if(view!=="hoy") tvMorphReset("nutri-");
  var tabs = TV_NUTRI_TABS.map(function(t){ return Object.assign({lock:(locked && (t.id==="planes" || t.id==="recetas")) || (lockedDiet && t.id==="dieta")}, t); });
  var html = head + tvBodyTabsHTML(tabs, view, "data-nutri-sub");
  if(view==="planes") html += locked ? tvInlineLockHTML("Los planes de comidas") : tvNutriPlansHTML();
  else if(view==="recetas") html += locked ? tvInlineLockHTML("Las recetas") : tvNutriRecipesHTML();
  else if(view==="consejos") html += tvNutriTipsHTML();
  else if(view==="dieta") html += lockedDiet ? tvInlineLockHTML("Las dietas personalizadas", "Con Pro creas tus dietas con el cálculo de calorías, proteína, hidratos y grasa, y cada comida cuenta en tus tareas del día.") : tvNutriDietHTML();
  else html += tvNutriTodayHTML();
  $("#main").innerHTML = html;
  wireDiarioModuleTabs(renderAlimentacion, "cuerpoSubtab");
  tvWireNutri();
  if(view==="dieta") tvDietAfterRender();
  if(view==="hoy") tvMorph($("#main"));
}
function tvMacroRowHTML(key, label, val, target){
  var pct = target ? Math.min(100, Math.round(val/target*100)) : 0;
  return '<div class="tv-macro is-'+key+'"><div class="tv-macro-top"><span><i style="background:'+TV_MACRO_COLOR[key]+'"></i>'+esc(label)+'</span>'+
    '<b><span data-morph="nutri-'+key+'" data-morph-to="'+Math.round(val)+'">'+Math.round(val)+'</span><small>'+(target ? ' / '+target+' g' : ' g')+'</small></b></div>'+
    '<div class="tv-meter"><span data-morph="nutri-'+key+'-bar" data-morph-kind="width" data-morph-to="'+pct+'" style="--p:'+pct+'%;background:'+TV_MACRO_COLOR[key]+'"></span></div></div>';
}
function tvKcalRingHTML(val, target){
  var R = 70, C = 2*Math.PI*R, frac = target ? Math.min(1, val/target) : 0, off = C*(1-frac), over = target && val > target*1.05;
  return '<div class="tv-mring'+(over ? ' is-over' : '')+'">'+
    '<svg class="tv-chart" data-chart-key="kcalring" viewBox="0 0 180 180" aria-hidden="true"><defs><linearGradient id="tvKcalG" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="var(--chart-1)"/><stop offset=".55" stop-color="var(--chart-2)"/><stop offset="1" stop-color="var(--chart-3)"/></linearGradient></defs>'+
      '<circle class="tv-mring-track" cx="90" cy="90" r="'+R+'"/>'+
      '<circle class="tv-mring-arc" cx="90" cy="90" r="'+R+'" stroke-dasharray="'+C.toFixed(1)+'" style="--c:'+C.toFixed(1)+'px;stroke-dashoffset:'+off.toFixed(1)+'px" data-morph="nutri-ring" data-morph-kind="offset" data-morph-to="'+off.toFixed(1)+'" transform="rotate(-90 90 90)"/></svg>'+
    '<div class="tv-mring-c"><b data-morph="nutri-kcal" data-morph-to="'+Math.round(val)+'">'+Math.round(val)+'</b><span>'+(target ? 'de '+target+' kcal' : 'kcal')+'</span></div></div>';
}
function tvNutriTodayHTML(){
  var d = state.selectedDate, p = tvNutriProfile(), t = tvNutriTargets(p), day = tvNutriDay(d), tot = tvNutriTotals(day);
  var healthyRaw = state.days[d] && state.days[d].nutrition ? state.days[d].nutrition.healthy : null;
  var cups = t ? t.water : 8, water = Math.min(day.water||0, 30), stats = nutritionStats();
  var html = '';
  if(!t) html += '<div class="card tv-nutri-setup tv-span-all"><span class="tv-nutri-setup-ic">'+iconSVG('target',22)+'</span><div><h2>Calcula tus objetivos</h2><p class="sub">Con tu sexo, edad, altura, peso y actividad calculamos tus calorías y macros de cada día.</p></div><button type="button" class="btn primary" data-nutri-profile>'+iconSVG('sliders',14)+'<span>Calcular</span></button></div>';
  html += tvDietTodayCTAHTML();
  var left = t ? t.kcal - tot.kcal : 0;
  html += '<div class="card tv-nutri-day">'+
    '<div class="tv-chart-card-head"><div><h2>'+(d===todayISO() ? 'Hoy' : esc(fmtDateLong(d)))+'</h2><p class="sub">'+(t ? (TV_NGOALS[p.goal]||TV_NGOALS.mantener).l : 'Sin objetivos todavía')+'</p></div><button type="button" class="btn" data-nutri-profile>'+iconSVG('sliders',14)+'<span>Mis objetivos</span></button></div>'+
    '<div class="tv-nutri-main">'+tvKcalRingHTML(tot.kcal, t ? t.kcal : 0)+
      '<div class="tv-nutri-macros">'+tvMacroRowHTML('p', 'Proteína', tot.p, t && t.p)+tvMacroRowHTML('c', 'Hidratos', tot.c, t && t.c)+tvMacroRowHTML('f', 'Grasa', tot.f, t && t.f)+'</div>'+
    '</div>'+
    (t ? '<p class="tv-nutri-left">'+(left>=0 ? 'Te quedan <b data-morph="nutri-left" data-morph-to="'+Math.round(left)+'">'+Math.round(left)+'</b> kcal para '+esc(tvDayLabel(d))+'.' : 'Llevas <b data-morph="nutri-left" data-morph-to="'+Math.round(-left)+'">'+Math.round(-left)+'</b> kcal por encima de tu objetivo.')+'</p>' : '')+
    '<div class="tv-water"><div class="tv-water-head"><span>'+iconSVG('drop',15)+'Agua</span><small>'+water+' de '+cups+' vasos · '+tvNum(water*0.25, 2)+' L</small></div>'+
      '<div class="tv-water-cups" role="group" aria-label="Vasos de agua" data-morph="nutri-water" data-morph-kind="cups" data-morph-to="'+water+'">'+
      Array.apply(null, {length:Math.max(cups, water)}).map(function(_, i){ return '<button type="button" class="tv-cup'+(i<water?' on':'')+'" data-nutri-water="'+(i+1)+'" aria-label="'+(i+1)+(i ? ' vasos' : ' vaso')+'" aria-pressed="'+(i<water)+'"><i></i></button>'; }).join('')+
      (water>=cups ? '<button type="button" class="tv-cup-add" data-nutri-water="'+(water+1)+'" data-add="1" aria-label="Añadir otro vaso">'+iconSVG('plus',14)+'</button>' : '')+'</div></div>'+
  '</div>';
  html += tvDietTodayTasksHTML();
  /* Comidas del día agrupadas por momento */
  var groups = TV_MEAL_ORDER.map(function(m){ return {m:m, items:day.items.filter(function(it){ return (TV_MEAL_SHORT[it.meal] ? it.meal : "snack")===m; })}; }).filter(function(g){ return g.items.length; });
  html += '<div class="card tv-nutri-meals"><div class="tv-chart-card-head"><div><h2>Comidas</h2><p class="sub">'+(day.items.length ? day.items.length+(day.items.length===1 ? ' alimento registrado' : ' alimentos registrados') : 'Aún no has registrado nada')+'</p></div><button type="button" class="btn primary" data-nutri-add>'+iconSVG('plus',14)+'<span>Añadir</span></button></div>'+
    (groups.length ? groups.map(function(g){
      var sub = g.items.reduce(function(a, it){ return a + (+it.kcal||0); }, 0);
      return '<div class="tv-meal-group"><div class="tv-meal-head"><span>'+esc(TV_MEAL_SHORT[g.m])+'</span><b>'+Math.round(sub)+' kcal</b></div><ul class="tv-food-list">'+g.items.map(function(it){
        var r = it.recipeId ? tvRecipe(it.recipeId) : null;
        return '<li>'+(r ? tvPhHTML(r.photo, 160, 'utensils', TV_MEAL_GRAD[g.m], 'tv-food-ph') : '<span class="tv-ph is-nophoto tv-food-ph" style="background:'+TV_MEAL_GRAD[g.m]+'">'+iconSVG('utensils',16)+'</span>')+
          '<div class="tv-food-main"><b>'+esc(it.name)+'</b><small>P '+Math.round(it.p)+' g · H '+Math.round(it.c)+' g · G '+Math.round(it.f)+' g</small></div>'+
          '<span class="tv-food-kcal">'+Math.round(it.kcal)+'<small> kcal</small></span>'+
          '<button type="button" class="tv-iconbtn" data-nutri-del="'+esc(it.id)+'" aria-label="Quitar '+esc(it.name)+'">'+iconSVG('trash',14)+'</button></li>';
      }).join('')+'</ul></div>';
    }).join('') : '<div class="tv-empty"><span class="tv-empty-icon">'+iconSVG('utensils',18)+'</span><span>Añade lo que comes: desde una receta, un plan del día o escribiéndolo tú.</span>'+
      '<span class="tv-empty-ctas"><button type="button" class="btn" data-nutri-go="recetas">Ver recetas</button><button type="button" class="btn" data-nutri-go="planes">Usar un plan</button></span></div>')+
  '</div>';
  /* Semana: calorías por día frente al objetivo */
  var vals = [], tips = [], axis = [];
  for(var i=6; i>=0; i--){ var k = addDaysISO(d, -i), dt = parseISO(k); vals.push(tvNutriTotals(tvNutriDay(k)).kcal); tips.push(fmtDateLong(k)); axis.push("DLMXJVS".charAt(dt.getDay())); }
  var max = Math.max.apply(null, vals.concat([t ? t.kcal*1.15 : 1])), H = 150;
  html += '<div class="card tv-chart-card"><div class="tv-chart-card-head"><div><h2>Tu semana</h2><p class="sub">Calorías por día'+(t ? ' · objetivo '+t.kcal+' kcal' : '')+'</p></div></div>'+
    (vals.some(function(v){ return v>0; })
      ? '<div class="tv-goal-wrap">'+barsSVG(vals, max, null, tips, {h:H, axisLabels:axis, todayIdx:6, fmt:function(v){ return Math.round(v)+' kcal'; }})+
          (t ? '<span class="tv-goal-line" style="top:'+(H*(1 - t.kcal/max)).toFixed(1)+'px" aria-hidden="true"><em>'+t.kcal+'</em></span>' : '')+'</div>'
      : '<div class="tv-empty"><span class="tv-empty-icon">'+iconSVG('chart',18)+'</span><span>Cuando registres comidas verás aquí tu semana.</span></div>')+
  '</div>';
  html += '<div class="card tv-nutri-check"><h2>¿Cómo comiste?</h2><p class="sub">Tu valoración del día, más allá de los números.</p>'+
    '<div class="toggle-group">'+
      '<button class="toggle-opt on-healthy'+(healthyRaw===true?' selected':'')+'" id="opt-healthy">'+iconSVG('check',14)+' Día sano</button>'+
      '<button class="toggle-opt on-unhealthy'+(healthyRaw===false?' selected':'')+'" id="opt-unhealthy">'+iconSVG('alert',14)+' No lo logré</button>'+
    '</div>'+
    '<label class="field" style="margin-top:12px;">Notas (qué pasó, qué harás distinto)<textarea id="food-note" placeholder="Opcional">'+esc((getDay(d).nutrition||{}).note||'')+'</textarea></label>'+
    '<div class="tv-nutri-mini"><div><b class="tv-count">'+stats.pct+'%</b><span>días sanos</span></div><div><b class="tv-count">'+stats.streak+'</b><span>racha actual</span></div><div><b class="tv-count">'+stats.total+'</b><span>días valorados</span></div></div>'+
  '</div>';
  html += '<p class="tv-body-note tv-span-all">'+iconSVG('info',13)+'<span>Orientación general: no sustituye el consejo de un profesional sanitario o dietista-nutricionista. Si tienes una condición médica, estás embarazada o tu relación con la comida te genera malestar, consulta antes de cambiar tu alimentación.</span></p>';
  return html;
}
function tvNutriProfileEditor(){
  var p = tvNutriProfile();
  var card = tvModalOpen('<form class="tv-aform" id="tv-nutri-form" novalidate><h2 id="tv-modal-title">Mis objetivos</h2><p class="sub">Calculamos tus calorías y macros con la fórmula de Mifflin-St Jeor, la más precisa para adultos.</p><div class="tv-agrid">'+
    tvAdminField('Sexo', '<select name="sex" required><option value="">Elige</option><option value="mujer"'+(p.sex==="mujer"?' selected':'')+'>Mujer</option><option value="hombre"'+(p.sex==="hombre"?' selected':'')+'>Hombre</option></select>', 'La fórmula cambia según el sexo.')+
    tvAdminField('Edad', '<input type="number" name="age" min="18" max="100" inputmode="numeric" value="'+esc(p.age||'')+'" required>')+
    tvAdminField('Altura (cm)', '<input type="number" name="height" min="120" max="230" inputmode="numeric" value="'+esc(p.height||'')+'" required>')+
    tvAdminField('Peso (kg)', '<input type="number" name="weight" min="35" max="250" step="0.1" inputmode="decimal" value="'+esc(p.weight||'')+'" required>')+
    tvAdminField('Actividad física', '<select name="activity">'+Object.keys(TV_ACTIVITY).map(function(k){ return '<option value="'+k+'"'+(p.activity===k?' selected':'')+'>'+esc(TV_ACTIVITY[k].l)+'</option>'; }).join('')+'</select>')+
    tvAdminField('Objetivo', '<select name="goal">'+Object.keys(TV_NGOALS).map(function(k){ return '<option value="'+k+'"'+(p.goal===k?' selected':'')+'>'+esc(TV_NGOALS[k].l)+'</option>'; }).join('')+'</select>')+
    '</div><div class="tv-nutri-preview" id="tv-nutri-preview" aria-live="polite"></div><p class="tv-co-error" id="tv-nutri-err" role="alert"></p>'+
    '<div class="tv-aform-foot"><button type="button" class="btn ghost" data-tv-modal-close>Cancelar</button><button type="submit" class="btn primary">'+iconSVG('check',15)+'<span>Guardar</span></button></div></form>');
  var form = card.querySelector('#tv-nutri-form'), prev = card.querySelector('#tv-nutri-preview');
  function read(){ var fd = new FormData(form); return {sex:fd.get('sex')||"", age:+fd.get('age')||"", height:+fd.get('height')||"", weight:+String(fd.get('weight')||'').replace(',','.')||"", activity:fd.get('activity'), goal:fd.get('goal')}; }
  function valid(v){ return v.age>=18 && v.age<=100 && v.height>=120 && v.height<=230 && v.weight>=35 && v.weight<=250; }
  function upd(){
    var v = read(), t = valid(v) ? tvNutriTargets(v) : null;
    prev.innerHTML = t ? '<div><b>'+t.kcal+'</b><span>kcal al día</span></div><div><b>'+t.p+' g</b><span>proteína</span></div><div><b>'+t.c+' g</b><span>hidratos</span></div><div><b>'+t.f+' g</b><span>grasa</span></div>' : '<p class="sub">Completa tus datos para ver el cálculo.</p>';
  }
  form.addEventListener('input', upd); form.addEventListener('change', upd); upd();
  form.addEventListener('submit', function(e){
    e.preventDefault();
    var v = read();
    if(!valid(v) || !tvNutriTargets(v)){ card.querySelector('#tv-nutri-err').textContent = 'Revisa los datos: sexo, edad (18-100), altura (120-230 cm) y peso (35-250 kg).'; return; }
    state.nutriProfile = v; state.nutriProfileLocalAt = Date.now();
    if(state.db) uDoc("config/nutritionProfile").set(v).catch(function(e2){ console.error("nutritionProfile write failed", e2); });
    tvModalClose(); tvToast('Objetivos guardados.', 'ok'); renderAlimentacion();
  });
}
function tvNutriAddEditor(){
  var now = tvMealNow();
  var quick = TV_RECIPES.slice().sort(function(a,b){ return (b.meal.indexOf(now)>=0) - (a.meal.indexOf(now)>=0); }).slice(0, 8);
  var card = tvModalOpen('<form class="tv-aform" id="tv-food-form" novalidate><h2 id="tv-modal-title">Añadir a '+esc(tvDayLabel(state.selectedDate))+'</h2>'+
    '<p class="tv-food-qh">Recetas para '+esc(TV_MEAL_SHORT[now].toLowerCase())+'</p>'+
    '<div class="tv-food-quick">'+quick.map(function(r){ return '<button type="button" class="tv-food-chip" data-food-recipe="'+r.id+'">'+tvPhHTML(r.photo, 200, 'utensils', TV_MEAL_GRAD[r.meal[0]], 'tv-food-chip-ph')+'<span>'+esc(r.name)+'</span><small>'+r.kcal+' kcal · P '+r.p+' g</small></button>'; }).join('')+'</div>'+
    '<p class="tv-food-qh">…o escribe lo que comiste</p><div class="tv-agrid">'+
    tvAdminField('Comida', '<input name="name" maxlength="80" placeholder="Ej.: bocadillo de pavo" required>', '', true)+
    tvAdminField('Momento', '<select name="meal">'+TV_MEAL_ORDER.map(function(k){ return '<option value="'+k+'"'+(k===now?' selected':'')+'>'+TV_MEAL_SHORT[k]+'</option>'; }).join('')+'</select>')+
    tvAdminField('Calorías (kcal)', '<input type="number" name="kcal" min="0" max="5000" inputmode="numeric" required>')+
    tvAdminField('Proteína (g)', '<input type="number" name="p" min="0" max="400" inputmode="numeric" placeholder="0">')+
    tvAdminField('Hidratos (g)', '<input type="number" name="c" min="0" max="800" inputmode="numeric" placeholder="0">')+
    tvAdminField('Grasa (g)', '<input type="number" name="f" min="0" max="400" inputmode="numeric" placeholder="0">')+
    '</div><p class="tv-co-error" id="tv-food-err" role="alert"></p><div class="tv-aform-foot"><button type="button" class="btn ghost" data-tv-modal-close>Cancelar</button><button type="submit" class="btn primary">'+iconSVG('plus',15)+'<span>Añadir</span></button></div></form>');
  var form = card.querySelector('#tv-food-form');
  $all('[data-food-recipe]', card).forEach(function(b){ b.addEventListener('click', function(){
    var r = tvRecipe(b.getAttribute('data-food-recipe'));
    tvNutriAddItems(state.selectedDate, [tvRecipeItem(r, 1)]);
    tvModalClose(); tvToast('Añadido: '+r.name, 'ok'); renderAlimentacion();
  }); });
  form.addEventListener('submit', function(e){
    e.preventDefault();
    var fd = new FormData(form), name = String(fd.get('name')||'').trim(), kcalRaw = String(fd.get('kcal')||'').trim(), kcal = +kcalRaw;
    if(!name || kcalRaw==='' || !(kcal>=0)){ card.querySelector('#tv-food-err').textContent = 'Escribe la comida y sus calorías.'; return; }
    tvNutriAddItems(state.selectedDate, [{name:name, meal:fd.get('meal'), kcal:Math.round(kcal), p:Math.round(+fd.get('p')||0), c:Math.round(+fd.get('c')||0), f:Math.round(+fd.get('f')||0)}]);
    tvModalClose(); tvToast('Comida añadida.', 'ok'); renderAlimentacion();
  });
}
function tvPlanTotals(pl){
  return pl.meals.reduce(function(t, m){ var r = tvRecipe(m[1]); if(r){ t.kcal += r.kcal*m[2]; t.p += r.p*m[2]; t.c += r.c*m[2]; t.f += r.f*m[2]; } return t; }, {kcal:0, p:0, c:0, f:0});
}
function tvMacroParts(tot){ return [{l:'Proteína', v:tot.p*4, color:TV_MACRO_COLOR.p}, {l:'Hidratos', v:tot.c*4, color:TV_MACRO_COLOR.c}, {l:'Grasa', v:tot.f*9, color:TV_MACRO_COLOR.f}]; }
function tvNutriPlansHTML(){
  var prof = tvNutriProfile(), t = tvNutriTargets(prof), fr = state.nutriPlanFor || "todos", d = state.selectedDate, used = {};
  tvNutriDay(d).items.forEach(function(it){ if(it.plan) used[it.plan] = true; });
  var list = TV_DIET_PLANS.filter(function(pl){ return fr==="todos" || pl.for===fr || pl.for==="todos"; });
  /* Los planes de tu sexo (o para todos) primero; dentro, los más cercanos a tu objetivo de calorías */
  function fit(pl){ return Math.abs(tvPlanTotals(pl).kcal - t.kcal) + (pl.for!=="todos" && prof.sex && pl.for!==prof.sex ? 100000 : 0); }
  if(t) list = list.slice().sort(function(a,b){ return fit(a) - fit(b); });
  /* El programa que elegiste en la bienvenida va primero */
  var prog = onbDone() ? (onbAns().programa||"") : "";
  if(prog) list = list.slice().sort(function(a,b){ return (b.id===prog) - (a.id===prog); });
  return '<div class="card tv-diet-plans-cta tv-span-all"><p class="sub">¿Prefieres armar la tuya con tus propios alimentos? Calculamos las calorías y los macros por ti.</p><button type="button" class="btn primary" data-diet-personalize>'+iconSVG('edit',14)+'<span>Personalizar dieta</span></button></div>'+
    '<div class="tv-body-block tv-span-all tv-filters"><div class="tv-chip-row" role="group" aria-label="Para quién">'+tvChipHTML('data-nutri-plan-for','todos','Todos',fr)+tvChipHTML('data-nutri-plan-for','mujer','Mujer',fr)+tvChipHTML('data-nutri-plan-for','hombre','Hombre',fr)+'</div></div>'+
    '<p class="tv-body-note tv-span-all">'+iconSVG(t ? 'target' : 'info',13)+'<span>'+(t ? 'Ordenados por cercanía a tu objetivo de <b>'+t.kcal+' kcal</b>. Ajusta las raciones a tu hambre.' : 'Calcula tus objetivos en «Hoy» para ver qué plan se ajusta más a ti.')+'</span></p>'+
    '<div class="tv-body-block tv-span-all tv-plan-grid">'+list.map(function(pl, idx){
      var tot = tvPlanTotals(pl), mine = !!prog && pl.id===prog, best = !mine && !prog && !!t && idx===0;
      return '<div class="card tv-plan-card'+((best||mine) ? ' is-best' : '')+'" style="--j:'+Math.min(idx,10)+'">'+
        '<div class="tv-plan-top">'+(mine ? '<span class="tv-plan-best">'+iconSVG('check',12)+'Tu programa</span>' : best ? '<span class="tv-plan-best">'+iconSVG('star',12)+'El que más se ajusta a ti</span>' : '<span class="tv-plan-for">'+esc(TV_FOR[pl.for])+'</span>')+'<span class="tv-plan-kcal"><b>'+Math.round(tot.kcal)+'</b> kcal</span></div>'+
        '<h2>'+esc(pl.name)+'</h2><p class="sub">'+esc(pl.desc)+'</p>'+
        tvDonutHTML(tvMacroParts(tot), Math.round(tot.p), 'g proteína', 'plan-'+pl.id)+
        '<ul class="tv-plan-meals">'+pl.meals.map(function(m){ var r = tvRecipe(m[1]); return '<li>'+tvPhHTML(r.photo, 160, 'utensils', TV_MEAL_GRAD[m[0]], 'tv-plan-ph')+
          '<span class="tv-plan-meal"><small>'+esc(TV_MEAL_SHORT[m[0]])+'</small><button type="button" class="tv-link" data-recipe-open="'+r.id+'">'+esc(r.name)+(m[2]!==1 ? ' ×'+tvServLabel(m[2]) : '')+'</button></span><b>'+Math.round(r.kcal*m[2])+'</b></li>'; }).join('')+'</ul>'+
        (used[pl.id] ? '<button type="button" class="btn tv-plan-cta" data-nutri-plan-use="'+pl.id+'" data-used="1">'+iconSVG('check',15)+'<span>Añadido a '+esc(tvDayLabel(d))+'</span></button>'
                     : '<button type="button" class="btn primary tv-plan-cta" data-nutri-plan-use="'+pl.id+'">'+iconSVG('plus',15)+'<span>Usar este plan '+(d===todayISO() ? 'hoy' : 'el '+esc(fmtDateLong(d)))+'</span></button>')+
      '</div>';
    }).join('')+'</div>';
}
function tvNutriRecipesHTML(){
  var tag = state.nutriTag || "", meal = state.nutriMeal || "";
  var anim = !!state._nutriGridAnim; state._nutriGridAnim = false;
  var list = TV_RECIPES.filter(function(r){ return (!tag || r.tags.indexOf(tag)>=0) && (!meal || r.meal.indexOf(meal)>=0); });
  return '<div class="tv-body-block tv-span-all tv-filters"><div class="tv-chip-row" role="group" aria-label="Momento del día">'+tvChipHTML('data-nutri-meal','','Todas',meal)+TV_MEAL_ORDER.map(function(k){ return tvChipHTML('data-nutri-meal',k,TV_MEAL_SHORT[k],meal); }).join('')+'</div>'+
    '<div class="tv-chip-row" role="group" aria-label="Tipo de receta">'+tvChipHTML('data-nutri-tag','','Cualquier tipo',tag)+Object.keys(TV_RECIPE_TAGS).map(function(k){ return tvChipHTML('data-nutri-tag',k,TV_RECIPE_TAGS[k],tag); }).join('')+'</div></div>'+
    (list.length ? '<div class="tv-body-block tv-span-all tv-recipe-grid'+(anim?' tv-anim-in':'')+'">'+list.map(function(r, i){
      return '<button type="button" class="tv-recipe" data-recipe-open="'+r.id+'" style="--j:'+Math.min(i,10)+'">'+
        tvPhHTML(r.photo, 720, 'utensils', TV_MEAL_GRAD[r.meal[0]], 'tv-recipe-media', '<span class="tv-badge">'+iconSVG('clock',12)+r.time+' min</span>')+
        '<span class="tv-recipe-body"><span class="tv-recipe-name">'+esc(r.name)+'</span>'+
        '<span class="tv-recipe-macros"><span class="is-kcal"><b>'+r.kcal+'</b> kcal</span><span><i style="background:'+TV_MACRO_COLOR.p+'"></i>P <b>'+r.p+'</b></span><span><i style="background:'+TV_MACRO_COLOR.c+'"></i>H <b>'+r.c+'</b></span><span><i style="background:'+TV_MACRO_COLOR.f+'"></i>G <b>'+r.f+'</b></span></span>'+
        '<span class="tv-recipe-tags">'+r.tags.slice(0,2).map(function(tg){ return '<em>'+esc(TV_RECIPE_TAGS[tg])+'</em>'; }).join('')+'</span></span></button>';
    }).join('')+'</div>' : '<div class="card empty tv-span-all"><p class="sub">No hay recetas con esos filtros.</p></div>')+
    '<p class="tv-body-note tv-span-all">'+iconSVG('info',13)+'<span>Valores por ración, calculados con tablas de composición de alimentos. Cambian según marcas y cantidades.</span></p>';
}
function tvRecipeDetailHTML(r, s){
  s = s || 1;
  var tot = {kcal:r.kcal*s, p:r.p*s, c:r.c*s, f:r.f*s};
  return '<div class="tv-detail tv-recipe-detail" data-recipe="'+r.id+'">'+
    tvPhHTML(r.photo, 1400, 'utensils', TV_MEAL_GRAD[r.meal[0]], 'tv-detail-cover', '', r.name, true)+
    '<span class="tv-cv-eyebrow">'+r.meal.map(function(m){ return esc(TV_MEAL_SHORT[m]); }).join(' · ')+' · '+r.time+' min</span>'+
    '<h2 id="tv-modal-title" class="tv-detail-title">'+esc(r.name)+'</h2>'+
    '<div class="tv-recipe-top">'+tvDonutHTML(tvMacroParts(tot), Math.round(tot.kcal), 'kcal', 'recipe-'+r.id+'-'+s)+
      '<div class="tv-recipe-side"><div class="tv-detail-stats is-2"><div><span>Proteína</span><b>'+tvNum(tot.p)+' g</b></div><div><span>Hidratos</span><b>'+tvNum(tot.c)+' g</b></div><div><span>Grasa</span><b>'+tvNum(tot.f)+' g</b></div><div><span>Fibra</span><b>'+tvNum(r.fib*s)+' g</b></div></div>'+
        '<div class="tv-serv"><span>Raciones</span><div class="tv-seg" role="group" aria-label="Raciones">'+[0.5,1,1.5,2].map(function(v){ return '<button type="button" class="'+(v===s?'active':'')+'" data-recipe-serv="'+v+'" aria-pressed="'+(v===s)+'">'+tvServLabel(v)+'</button>'; }).join('')+'</div></div>'+
        '<button type="button" class="btn primary tv-detail-cta" data-recipe-add="'+r.id+'" data-serv="'+s+'">'+iconSVG('plus',16)+'<span>Añadir '+(s!==1 ? tvServLabel(s)+' raciones ' : '')+'a '+esc(tvDayLabel(state.selectedDate))+'</span></button></div></div>'+
    '<div class="tv-recipe-cols"><div><h3>Ingredientes <small>· 1 ración</small></h3><ul class="tv-ing">'+r.ing.map(function(x){ return '<li>'+esc(x)+'</li>'; }).join('')+'</ul></div>'+
      '<div><h3>Preparación</h3><ol class="tv-steps">'+r.steps.map(function(x){ return '<li>'+esc(x)+'</li>'; }).join('')+'</ol></div></div>'+
  '</div>';
}
function tvNutriTipsHTML(){
  return '<div class="card tv-plate-card tv-span-all"><div class="tv-plate-copy"><span class="tv-cv-eyebrow">Para cada comida</span><h2>El método del plato</h2>'+
      '<p class="sub">Una forma sencilla de comer equilibrado sin contar nada: llena medio plato de verduras, un cuarto de proteína y un cuarto de hidratos integrales. Añade un chorrito de aceite de oliva y bebe agua.</p></div>'+
      tvDonutHTML([{l:'Verduras y hortalizas', v:50, color:'var(--teal)'}, {l:'Proteína', v:25, color:TV_MACRO_COLOR.p}, {l:'Hidratos integrales', v:25, color:TV_MACRO_COLOR.c}], '½', 'verduras', 'plate')+
    '</div>'+
    '<div class="tv-body-block tv-span-all tv-tip-grid">'+TV_NUTRI_TIPS.map(function(t, i){
      return '<div class="card tv-tipcard" style="--j:'+Math.min(i,10)+'"><span class="tv-tipcard-ic">'+iconSVG(t.icon,18)+'</span><h3>'+esc(t.t)+'</h3><p>'+esc(t.d)+'</p></div>';
    }).join('')+'</div>'+
    '<p class="tv-body-note tv-span-all">'+iconSVG('info',13)+'<span>Fuentes: Organización Mundial de la Salud (azúcares y sal), EFSA (agua, fibra y grasas) e ISSN (proteína). Orientación general: no sustituye el consejo de un profesional.</span></p>';
}
function tvWireNutri(){
  $all('[data-nutri-sub]').forEach(function(b){ b.addEventListener('click', function(){ state.nutriSubtab = b.getAttribute('data-nutri-sub'); renderAlimentacion(); }); });
  $all('[data-nutri-go]').forEach(function(b){ b.addEventListener('click', function(){ state.nutriSubtab = b.getAttribute('data-nutri-go'); window.scrollTo(0, 0); renderAlimentacion(); }); });
  $all('[data-nutri-profile]').forEach(function(b){ b.addEventListener('click', tvNutriProfileEditor); });
  var add = $('[data-nutri-add]'); if(add) add.addEventListener('click', tvNutriAddEditor);
  $all('[data-nutri-del]').forEach(function(b){ b.addEventListener('click', function(){
    var d = state.selectedDate, day = tvNutriDay(d), id = b.getAttribute('data-nutri-del');
    day.items = day.items.filter(function(x){ return x.id!==id; }); tvNutriSaveDay(d, day); renderAlimentacion();
  }); });
  $all('[data-nutri-water]').forEach(function(b){ b.addEventListener('click', function(){
    var d = state.selectedDate, day = tvNutriDay(d), n = +b.getAttribute('data-nutri-water');
    day.water = (day.water===n && !b.getAttribute('data-add')) ? n-1 : Math.min(n, 30); tvNutriSaveDay(d, day); renderAlimentacion();
  }); });
  $all('[data-nutri-plan-for]').forEach(function(b){ b.addEventListener('click', function(){ state.nutriPlanFor = b.getAttribute('data-nutri-plan-for'); renderAlimentacion(); }); });
  $all('[data-nutri-meal]').forEach(function(b){ b.addEventListener('click', function(){ state.nutriMeal = b.getAttribute('data-nutri-meal'); state._nutriGridAnim = true; renderAlimentacion(); }); });
  $all('[data-nutri-tag]').forEach(function(b){ b.addEventListener('click', function(){ state.nutriTag = b.getAttribute('data-nutri-tag'); state._nutriGridAnim = true; renderAlimentacion(); }); });
  $all('[data-nutri-plan-use]').forEach(function(b){ b.addEventListener('click', function(){
    var pl = TV_DIET_PLANS.filter(function(x){ return x.id===b.getAttribute('data-nutri-plan-use'); })[0]; if(!pl) return;
    function go(){
      var d = state.selectedDate;
      tvNutriAddItems(d, pl.meals.map(function(m){ return Object.assign(tvRecipeItem(tvRecipe(m[1]), m[2], m[0]), {plan:pl.id}); }));
      state.nutriSubtab = "hoy"; tvToast(pl.name+': añadido a '+tvDayLabel(d)+'.', 'ok'); window.scrollTo(0, 0); renderAlimentacion();
    }
    if(b.getAttribute('data-used')) armDangerButton(b, '¿Añadirlo otra vez?', go); else go();
  }); });
  var oh = $('#opt-healthy'), ou = $('#opt-unhealthy'), fn = $('#food-note'), d0 = state.selectedDate;
  if(oh) oh.addEventListener('click', function(){ mutateDay(d0, function(day){ day.nutrition.healthy = day.nutrition.healthy===true ? null : true; }); renderAlimentacion(); });
  if(ou) ou.addEventListener('click', function(){ mutateDay(d0, function(day){ day.nutrition.healthy = day.nutrition.healthy===false ? null : false; }); renderAlimentacion(); });
  if(fn) fn.addEventListener('input', debounce(function(){ var v = fn.value; mutateDay(d0, function(day){ day.nutrition.note = v; }); }, 600));
}
document.addEventListener('click', function(e){
  var t = e.target && e.target.closest ? e.target : null; if(!t) return;
  var o = t.closest('[data-recipe-open]');
  if(o){ e.preventDefault(); var r = tvRecipe(o.getAttribute('data-recipe-open')); if(r) tvOpenDetail(tvRecipeDetailHTML(r, 1)); return; }
  var sv = t.closest('[data-recipe-serv]');
  if(sv){
    var box = sv.closest('[data-recipe]'), card = sv.closest('.tv-modal-card'); if(!box || !card) return;
    var r1 = tvRecipe(box.getAttribute('data-recipe')), s = parseFloat(sv.getAttribute('data-recipe-serv'));
    var tmp = document.createElement('div'); tmp.innerHTML = tvRecipeDetailHTML(r1, s);
    var fresh = tmp.firstChild, scroll = card.scrollTop;
    var keepImg = box.querySelector('.tv-detail-cover'), newImg = fresh.querySelector('.tv-detail-cover');
    if(keepImg && newImg) fresh.replaceChild(keepImg, newImg);
    box.parentNode.replaceChild(fresh, box); card.scrollTop = scroll;
    var ch = fresh.querySelector('.tv-donut .tv-chart'); if(ch && !TV_MOTION.reduce) ch.classList.add('tv-anim');
    var nb = fresh.querySelector('[data-recipe-serv="'+s+'"]'); if(nb) try{ nb.focus({preventScroll:true}); }catch(err){}
    return;
  }
  var a = t.closest('[data-recipe-add]');
  if(a){
    e.preventDefault(); var r2 = tvRecipe(a.getAttribute('data-recipe-add')); if(!r2) return;
    tvNutriAddItems(state.selectedDate, [tvRecipeItem(r2, parseFloat(a.getAttribute('data-serv'))||1)]);
    tvModalClose(); tvToast('Añadido a '+tvDayLabel(state.selectedDate)+': '+r2.name, 'ok');
    if(state.activeTab==="cuerpo" && state.cuerpoSubtab==="alimentacion") renderAlimentacion();
  }
});

