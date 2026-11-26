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


/* =====================================================================
   Ejercicios · biblioteca ampliada, más rutinas y rutinas a tu medida
   - Cada ejercicio indica el material (e), el tipo de esfuerzo para el cálculo (m) y si se puede
     usar con peso (w). Los de cardio en máquina llevan su MET por intensidad (met) y se cuentan en minutos.
   - MET del Compendio de Actividades Físicas: pesas 3,5 / 5,0 / 6,0; ejercicios con el propio peso 2,8 / 3,8 / 8,0;
     abdomen 2,8 / 3,5 / 3,8; saltos y circuitos 4,3 / 7,0 / 8,0; estiramientos 2,3.
   - Fotos de los ejercicios: free-exercise-db (dominio público), igual que las que ya había.
   ===================================================================== */
TV_MET.circuito = 8.0;     // 02040 circuito con pesas rusas y poco descanso, vigoroso
TV_MET.cardioMaq = 5.5;    // media de caminar rápido, elíptica y bicicleta estática a ritmo moderado
var TV_EQUIP = {sin:"Sin material", mancuernas:"Mancuernas", barra:"Barra", maquina:"Máquina", polea:"Polea", banda:"Banda elástica", pesa:"Pesa rusa",
  banco:"Banco o silla", fitball:"Fitball", comba:"Comba", rueda:"Rueda abdominal", barraFija:"Barra de dominadas", paralelas:"Paralelas", cajon:"Cajón o escalón", cuerdas:"Cuerdas de batalla"};
/* Los que ya había: material, tipo de esfuerzo y si admite peso */
(function(){
  var meta = {sentadilla:["sin","peso"], sentadillaBarra:["barra","fuerza",1], goblet:["mancuernas","fuerza",1], zancada:["sin","peso",1], bulgara:["banco","peso",1],
    puente:["sin","peso"], hipThrust:["barra","fuerza",1], patadaGluteo:["sin","peso"], abduccion:["banda","peso"], pesoMuerto:["barra","fuerza",1], talones:["sin","peso",1],
    sentadillaSalto:["sin","salto"], flexion:["sin","peso"], pressBanca:["barra","fuerza",1], pressMancuernas:["mancuernas","fuerza",1], fondos:["banco","peso"],
    pressMilitar:["barra","fuerza",1], laterales:["mancuernas","fuerza",1], curl:["mancuernas","fuerza",1], remoMancuerna:["mancuernas","fuerza",1], remoBarra:["barra","fuerza",1],
    jalon:["polea","fuerza",1], superman:["sin","core"], plancha:["sin","core"], planchaLateral:["sin","core"], bichoMuerto:["sin","core"], escaladores:["sin","salto"],
    estrella:["sin","salto"], zancadaSalto:["sin","salto"], flexionGiro:["sin","salto"], gatoCamello:["sin","movil"], rotCadera:["sin","movil"], gluteo4:["sin","movil"],
    isquios:["sin","movil"], pecho:["sin","movil"], nino:["sin","movil"]};
  Object.keys(meta).forEach(function(k){ if(TV_EX[k]) Object.assign(TV_EX[k], {e:meta[k][0], m:meta[k][1], w:!!meta[k][2]}); });
})();
(function(){
  /* [clave, nombre, grupo, reps|time, material, esfuerzo, admite peso, foto, consejo, extra] */
  var L = [
    ["prensa","Prensa de piernas","Piernas","reps","maquina","fuerza",1,"Leg_Press","Pies a la anchura de la cadera en la plataforma. Baja hasta formar un ángulo recto con las rodillas y empuja sin bloquearlas."],
    ["extension","Extensión de cuádriceps","Piernas","reps","maquina","fuerza",1,"Leg_Extensions","Espalda apoyada en el respaldo. Estira las piernas hasta arriba, aguanta un segundo y baja despacio."],
    ["sentadillaFrontal","Sentadilla frontal con barra","Piernas","reps","barra","fuerza",1,"Front_Barbell_Squat","Barra apoyada delante de los hombros y codos altos. Baja con el tronco erguido y sube empujando con todo el pie."],
    ["hack","Sentadilla hack","Piernas","reps","maquina","fuerza",1,"Hack_Squat","Espalda pegada al respaldo de la máquina. Baja controlando hasta paralelo y sube sin despegar los talones."],
    ["stepUp","Subida al banco con mancuernas","Piernas","reps","mancuernas","fuerza",1,"Dumbbell_Step_Ups","Sube apoyando todo el pie en el banco y empuja con esa pierna, sin impulsarte con la de abajo."],
    ["zancadaAtras","Zancada hacia atrás","Piernas","reps","mancuernas","fuerza",1,"Dumbbell_Rear_Lunge","Da un paso largo hacia atrás y baja la rodilla casi al suelo. Vuelve empujando con el talón de delante."],
    ["talonesSentado","Elevación de talones sentado","Piernas","reps","maquina","fuerza",1,"Seated_Calf_Raise","Rodillas bajo el apoyo. Sube los talones todo lo que puedas y baja despacio hasta estirar la pantorrilla."],
    ["stepRodilla","Subida al escalón con rodilla arriba","Piernas","reps","cajon","peso",0,"Step-up_with_Knee_Raise","Sube a un escalón firme y lleva la otra rodilla a la altura de la cadera. Baja con control y alterna."],
    ["sentadillaSumo","Sentadilla sumo con mancuerna","Glúteos","reps","mancuernas","fuerza",1,"Plie_Dumbbell_Squat","Pies más abiertos que los hombros y puntas hacia fuera. Baja con la mancuerna colgando entre las piernas."],
    ["puenteUnaPierna","Puente de glúteo a una pierna","Glúteos","reps","sin","peso",0,"Single_Leg_Glute_Bridge","Boca arriba con una pierna estirada. Sube la cadera empujando con el talón que apoya, sin que se incline."],
    ["puenteBarra","Puente de glúteo con barra","Glúteos","reps","barra","fuerza",1,"Barbell_Glute_Bridge","Barra sobre la cadera (con protección). Sube apretando los glúteos hasta alinear rodillas, cadera y hombros."],
    ["abduccionMaquina","Abducción en máquina","Glúteos","reps","maquina","fuerza",1,"Thigh_Abductor","Sentado con la espalda apoyada, separa las piernas contra la resistencia y vuelve despacio."],
    ["pasoBanda","Paso lateral con banda","Glúteos","reps","banda","peso",0,"Monster_Walk","Banda por encima de las rodillas o en los tobillos. En media sentadilla, da pasos laterales sin juntar los pies."],
    ["patadaPolea","Patada de glúteo en polea","Glúteos","reps","polea","fuerza",1,"One-Legged_Cable_Kickback","Tobillera en la polea baja. Lleva la pierna hacia atrás con la rodilla casi estirada, sin arquear la espalda."],
    ["swing","Swing con pesa rusa","Glúteos","reps","pesa","salto",1,"One-Arm_Kettlebell_Swings","El impulso sale de la cadera, no de los brazos. Lleva la pesa a la altura del pecho y deja que baje entre las piernas."],
    ["curlFemoral","Curl femoral tumbado","Femoral","reps","maquina","fuerza",1,"Lying_Leg_Curls","Boca abajo, con el rodillo sobre los tobillos. Lleva los talones hacia los glúteos y baja controlando."],
    ["pesoMuertoBarra","Peso muerto con barra","Femoral","reps","barra","fuerza",1,"Barbell_Deadlift","Barra pegada a las piernas y espalda neutra. Empuja el suelo con los pies y extiende cadera y rodillas a la vez."],
    ["pesoMuertoSumo","Peso muerto sumo","Femoral","reps","barra","fuerza",1,"Sumo_Deadlift","Pies muy abiertos y manos por dentro de las rodillas. Sube con el pecho alto y la barra cerca del cuerpo."],
    ["buenosDias","Buenos días con barra","Femoral","reps","barra","fuerza",1,"Good_Morning","Barra en los trapecios. Lleva la cadera atrás con la espalda recta hasta notar los isquios y vuelve."],
    ["curlFitball","Curl femoral con fitball","Femoral","reps","fitball","peso",0,"Ball_Leg_Curl","Talones sobre el balón y cadera arriba. Acerca el balón a los glúteos y estira de nuevo sin bajar la cadera."],
    ["pesoMuertoUnaPierna","Peso muerto a una pierna","Femoral","reps","pesa","fuerza",1,"Kettlebell_One-Legged_Deadlift","Inclínate desde la cadera mientras la pierna libre va hacia atrás. Espalda recta y la pesa cerca de la pierna de apoyo."],
    ["pressInclinado","Press inclinado con mancuernas","Pecho","reps","mancuernas","fuerza",1,"Incline_Dumbbell_Press","Banco a unos 30°. Baja las mancuernas a los lados de la parte alta del pecho y empuja hacia arriba."],
    ["pressInclinadoBarra","Press inclinado con barra","Pecho","reps","barra","fuerza",1,"Barbell_Incline_Bench_Press_-_Medium_Grip","Escápulas juntas. Baja la barra a la parte alta del pecho y empuja sin despegar la espalda del banco."],
    ["aperturas","Aperturas con mancuernas","Pecho","reps","mancuernas","fuerza",1,"Dumbbell_Flyes","Codos un poco flexionados. Abre los brazos hasta notar el pecho estirado y ciérralos como si abrazaras un árbol."],
    ["cruce","Cruce de poleas","Pecho","reps","polea","fuerza",1,"Cable_Crossover","Un paso al frente y tronco algo inclinado. Junta las manos delante del pecho y vuelve despacio."],
    ["pressMaquina","Press de pecho en máquina","Pecho","reps","maquina","fuerza",1,"Machine_Bench_Press","Asas a la altura del pecho. Empuja hasta casi estirar los brazos y vuelve sin dejar caer el peso."],
    ["flexionInclinada","Flexiones con manos elevadas","Pecho","reps","banco","peso",0,"Incline_Push-Up","Manos en un banco, una mesa o la pared. Cuanto más alto el apoyo, más fácil. Cuerpo siempre en línea."],
    ["flexionDeclinada","Flexiones con pies elevados","Pecho","reps","banco","peso",0,"Push-Ups_With_Feet_Elevated","Pies sobre un banco y manos en el suelo. Baja el pecho con el abdomen firme, sin hundir la cadera."],
    ["fondosPecho","Fondos en paralelas","Pecho","reps","paralelas","peso",1,"Dips_-_Chest_Version","Tronco un poco inclinado hacia delante. Baja hasta que los hombros queden a la altura de los codos y sube."],
    ["dominada","Dominadas","Espalda","reps","barraFija","peso",1,"Pullups","Agarre algo más ancho que los hombros. Sube hasta pasar la barbilla y baja del todo, sin balancearte."],
    ["remoInvertido","Remo invertido","Espalda","reps","barraFija","peso",0,"Inverted_Row","Bajo una barra o una mesa firme, cuerpo recto. Lleva el pecho a la barra juntando las escápulas."],
    ["remoPolea","Remo sentado en polea","Espalda","reps","polea","fuerza",1,"Seated_Cable_Rows","Espalda recta. Lleva el agarre al abdomen con los codos pegados y vuelve estirando los brazos sin encorvarte."],
    ["pullover","Pullover con mancuerna","Espalda","reps","mancuernas","fuerza",1,"Bent-Arm_Dumbbell_Pullover","Tumbado en un banco, lleva la mancuerna por detrás de la cabeza con los codos algo flexionados y vuelve sobre el pecho."],
    ["remoPesaRusa","Remo con pesa rusa","Espalda","reps","pesa","fuerza",1,"One-Arm_Kettlebell_Row","Tronco inclinado y espalda neutra. Tira de la pesa hacia la cadera llevando el codo atrás."],
    ["lumbares","Extensiones lumbares","Espalda","reps","sin","core",0,"Hyperextensions_With_No_Hyperextension_Bench","Boca abajo, eleva el pecho unos centímetros con la mirada al suelo. Sube despacio, sin forzar el cuello."],
    ["separacionBanda","Separación de banda","Espalda","reps","banda","peso",0,"Band_Pull_Apart","Brazos estirados al frente. Separa la banda hasta el pecho juntando las escápulas y vuelve despacio."],
    ["pressHombro","Press de hombros con mancuernas","Hombros","reps","mancuernas","fuerza",1,"Dumbbell_Shoulder_Press","Sentado o de pie, mancuernas a la altura de las orejas. Empuja hacia arriba sin arquear la zona lumbar."],
    ["pressArnold","Press Arnold","Hombros","reps","mancuernas","fuerza",1,"Arnold_Dumbbell_Press","Empieza con las palmas hacia ti y gíralas mientras empujas hacia arriba. Baja deshaciendo el giro."],
    ["frontales","Elevaciones frontales","Hombros","reps","mancuernas","fuerza",1,"Front_Dumbbell_Raise","Sube las mancuernas al frente hasta la altura de los hombros, sin balanceo, y baja despacio."],
    ["pajaros","Pájaros (hombro posterior)","Hombros","reps","mancuernas","fuerza",1,"Seated_Bent-Over_Rear_Delt_Raise","Sentado e inclinado hacia delante. Abre los brazos hacia los lados con los codos algo flexionados."],
    ["facePull","Face pull en polea","Hombros","reps","polea","fuerza",1,"Face_Pull","Cuerda a la altura de la cara. Tira hacia la frente separando las manos y abriendo los codos."],
    ["encogimientos","Encogimientos de hombros","Hombros","reps","mancuernas","fuerza",1,"Dumbbell_Shrug","Brazos estirados. Sube los hombros hacia las orejas, aguanta un segundo y baja sin girarlos."],
    ["pressPesaRusa","Press con pesas rusas","Hombros","reps","pesa","fuerza",1,"Two-Arm_Kettlebell_Military_Press","Pesas en los hombros y abdomen firme. Empuja hacia arriba hasta estirar los brazos y baja con control."],
    ["martillo","Curl martillo","Brazos","reps","mancuernas","fuerza",1,"Hammer_Curls","Palmas mirándose entre sí. Sube las mancuernas sin mover los codos y baja despacio."],
    ["curlBarra","Curl con barra","Brazos","reps","barra","fuerza",1,"Barbell_Curl","Agarre a la anchura de los hombros y codos pegados. Sube la barra sin balancear el tronco."],
    ["curlConcentrado","Curl concentrado","Brazos","reps","mancuernas","fuerza",1,"Concentration_Curls","Sentado, apoya el codo en la cara interna del muslo. Sube la mancuerna hacia el hombro y baja del todo."],
    ["extTricepsCabeza","Extensión de tríceps sobre la cabeza","Brazos","reps","mancuernas","fuerza",1,"Standing_Dumbbell_Triceps_Extension","Mancuerna sujeta con las dos manos por encima de la cabeza. Baja detrás de la nuca doblando solo los codos."],
    ["tricepsPolea","Extensión de tríceps en polea","Brazos","reps","polea","fuerza",1,"Triceps_Pushdown","Codos pegados al cuerpo. Empuja la barra hacia abajo hasta estirar los brazos y sube controlando."],
    ["patadaTriceps","Patada de tríceps","Brazos","reps","mancuernas","fuerza",1,"Tricep_Dumbbell_Kickback","Tronco inclinado y codo pegado al costado. Estira el brazo hacia atrás y vuelve sin mover el codo."],
    ["pressFrances","Press francés","Brazos","reps","barra","fuerza",1,"EZ-Bar_Skullcrusher","Tumbado, barra sobre la frente con los codos apuntando al techo. Estira los brazos sin abrir los codos."],
    ["flexionCerrada","Flexiones cerradas","Brazos","reps","sin","peso",0,"Push-Ups_-_Close_Triceps_Position","Manos bajo los hombros y codos pegados al cuerpo al bajar. Si cuesta, apoya las rodillas."],
    ["crunch","Crunch abdominal","Core","reps","sin","core",0,"Crunches","Boca arriba con las rodillas dobladas. Despega los hombros del suelo sin tirar del cuello."],
    ["crunchInverso","Crunch inverso","Core","reps","sin","core",0,"Reverse_Crunch","Boca arriba, rodillas al pecho. Despega la cadera del suelo con el abdomen y baja despacio."],
    ["elevPiernas","Elevación de piernas tumbado","Core","reps","sin","core",0,"Flat_Bench_Lying_Leg_Raise","Zona lumbar pegada al suelo. Sube las piernas estiradas hasta la vertical y bájalas sin que toquen el suelo."],
    ["giroRuso","Giro ruso","Core","reps","sin","core",1,"Russian_Twist","Sentado, tronco inclinado atrás y pies apoyados (o en el aire, más difícil). Gira el tronco de lado a lado."],
    ["bicicletaAbd","Bicicleta abdominal","Core","reps","sin","core",0,"Air_Bike","Boca arriba, lleva el codo hacia la rodilla contraria mientras estiras la otra pierna. Alterna sin prisa."],
    ["tijeras","Tijeras","Core","time","sin","core",0,"Flutter_Kicks","Boca arriba, piernas estiradas un poco elevadas. Sube y baja cada pierna en movimientos cortos y rápidos."],
    ["rueda","Rueda abdominal","Core","reps","rueda","core",0,"Ab_Roller","De rodillas, rueda hacia delante con el abdomen firme hasta donde controles y vuelve sin arquear la espalda."],
    ["pallof","Press Pallof","Core","reps","banda","core",0,"Pallof_Press","De lado a la polea o la banda. Empuja las manos al frente sin dejar que el tronco gire y vuelve al pecho."],
    ["colgado","Elevación de piernas colgado","Core","reps","barraFija","core",0,"Hanging_Leg_Raise","Colgado de la barra, sube las rodillas (o las piernas estiradas) sin balancearte y baja despacio."],
    ["sitUp","Abdominal completo","Core","reps","sin","core",0,"Sit-Up","Pies apoyados y brazos cruzados en el pecho. Sube el tronco hasta sentarte y baja vértebra a vértebra."],
    ["burpee","Burpees","Cardio","time","sin","salto",0,"","Baja a cuclillas, lleva los pies atrás a plancha, vuelve y salta con los brazos arriba. Ve a tu ritmo."],
    ["comba","Saltar la cuerda","Cardio","time","comba","salto",0,"Rope_Jumping","Saltos pequeños sobre la punta de los pies y codos cerca del cuerpo. El giro sale de las muñecas.",{met:[8.8,11.8,12.3]}],
    ["skipping","Skipping","Cardio","time","sin","salto",0,"Fast_Skipping","Corre en el sitio subiendo las rodillas a la altura de la cadera y moviendo los brazos."],
    ["saltoCajon","Salto al cajón","Cardio","reps","cajon","salto",0,"Front_Box_Jump","Salta con los dos pies al cajón y aterriza suave, en media sentadilla. Baja caminando, no saltando."],
    ["cuerdas","Cuerdas de batalla","Cardio","time","cuerdas","salto",0,"Battling_Ropes","En media sentadilla, haz ondas con las cuerdas alternando los brazos, rápido y con el abdomen firme."],
    ["patinador","Saltos de patinador","Cardio","time","sin","salto",0,"Skating","Salta de lado a lado aterrizando en una pierna, como un patinador. Aterriza suave y con la rodilla flexionada."],
    ["tuckJump","Saltos con rodillas al pecho","Cardio","time","sin","salto",0,"Knee_Tuck_Jump","Salta llevando las rodillas hacia el pecho y aterriza suave. Solo si tienes buena base."],
    ["cintaCaminar","Caminar en cinta","Cardio","time","maquina","cardio",0,"Walking_Treadmill","Paso rápido y cómodo. Puedes subir un poco la inclinación para que cueste más sin correr.",{u:"min", met:[3.5,4.3,5.0]}],
    ["cintaCorrer","Correr en cinta","Cardio","time","maquina","cardio",0,"Running_Treadmill","Empieza a un ritmo en el que puedas hablar. Suave: 8 km/h; moderado: 9,5; intenso: 11.",{u:"min", met:[8.3,9.8,11.0]}],
    ["biciEstatica","Bicicleta estática","Cardio","time","maquina","cardio",0,"Bicycling_Stationary","Sillín a la altura de la cadera. Pedalea con una resistencia que te deje respirar con esfuerzo, pero sin ahogarte.",{u:"min", met:[4.8,6.8,8.8]}],
    ["eliptica","Elíptica","Cardio","time","maquina","cardio",0,"Elliptical_Trainer","Espalda recta y pisada completa. Empuja y tira de los brazos para trabajar todo el cuerpo.",{u:"min", met:[4.0,5.0,6.0]}],
    ["escaladora","Escaladora","Cardio","time","maquina","cardio",0,"Stairmaster","Sube con todo el pie en cada escalón y apóyate poco en las barras.",{u:"min", met:[7.2,9.0,10.8]}],
    ["remoMaquina","Remo en máquina","Cardio","time","maquina","cardio",0,"Rowing_Stationary","Empuja primero con las piernas, luego inclina el tronco y al final tira con los brazos. Vuelve en orden inverso.",{u:"min", met:[4.8,7.0,8.5]}],
    ["cuadriceps","Estiramiento de cuádriceps","Movilidad","time","sin","movil",0,"Quad_Stretch","De pie, lleva el talón al glúteo sujetando el tobillo. Rodillas juntas y cadera hacia delante."],
    ["gemelos","Estiramiento de gemelos","Movilidad","time","sin","movil",0,"Calf_Stretch_Hands_Against_Wall","Manos en la pared y una pierna atrás con el talón apoyado. Inclínate hasta notar la pantorrilla."],
    ["flexoresCadera","Estiramiento de flexores de cadera","Movilidad","time","sin","movil",0,"Kneeling_Hip_Flexor","Rodilla atrás apoyada en el suelo. Lleva la cadera hacia delante con el tronco recto."],
    ["estiramientoTotal","Estiramiento completo en zancada","Movilidad","reps","sin","movil",0,"Worlds_Greatest_Stretch","En zancada, apoya la mano en el suelo y gira el tronco llevando el otro brazo al techo. Cambia de lado."],
    ["gusano","Gusano","Movilidad","reps","sin","peso",0,"Inchworm","De pie, baja las manos al suelo, camina con ellas hasta la plancha y vuelve caminando hacia los pies."],
    ["circulosBrazos","Círculos de brazos","Movilidad","time","sin","movil",0,"Arm_Circles","Brazos en cruz. Haz círculos pequeños que se van haciendo grandes, hacia delante y hacia atrás."]
  ];
  L.forEach(function(x){
    TV_EX[x[0]] = Object.assign({n:x[1], g:x[2], t:x[3], e:x[4], m:x[5], w:!!x[6], tip:x[8]}, x[9] || {});
    if(x[7]) TV_EX_IMG[x[0]] = x[7];
  });
})();
/* Rutinas nuevas. ex: [ejercicio, series, repeticiones o segundos, descanso en segundos, nota] */
TV_ROUTINES.push(
  {id:"primera-semana", name:"Tu primera semana: cuerpo completo", for:"todos", goal:"tonificar", level:"Principiante", place:"Casa", minutes:20, met:TV_MET.calistenia, photo:"1598971457999-ca4ef48a9a71",
    desc:"Para empezar de cero: los movimientos básicos, pocas series y descansos cómodos.",
    ex:[["sentadilla",2,12,45],["flexionInclinada",2,10,45],["puente",2,15,30],["superman",2,12,30],["bichoMuerto",2,10,30,"por lado"],["plancha",2,20,30]]},
  {id:"abdomen-15", name:"Abdomen en 15 minutos", for:"todos", goal:"tonificar", level:"Principiante", place:"Casa", minutes:15, met:TV_MET.calistenia, photo:"1575052814086-f385e2e2ad1b",
    desc:"Seis ejercicios para el abdomen: la zona frontal, los laterales y la parte baja. Sin material.",
    ex:[["crunch",2,15,30],["bicicletaAbd",2,20,30,"en total"],["crunchInverso",2,12,30],["giroRuso",2,20,30,"en total"],["tijeras",2,30,30],["plancha",2,30,30]]},
  {id:"cardio-suave", name:"Cardio suave sin saltos", for:"todos", goal:"quemar", level:"Principiante", place:"Casa", minutes:20, met:TV_MET.calistenia, circuit:true, photo:"1599552683573-9dc48255fe85",
    desc:"3 rondas de 6 ejercicios sin impacto: cuida las rodillas y no molesta a los vecinos.",
    ex:[["sentadilla",3,15,15],["stepRodilla",3,12,15,"por pierna"],["gusano",3,6,15],["zancada",3,10,15,"por pierna"],["escaladores",3,30,15,"a ritmo suave"],["circulosBrazos",3,30,30]]},
  {id:"gluteos-banda", name:"Glúteos con banda y mancuerna", for:"mujer", goal:"tonificar", level:"Intermedio", place:"Casa", minutes:35, met:TV_MET.calistenia, photo:"1571019613454-1cb2f99b2d8b",
    desc:"Más trabajo para el glúteo con una banda elástica y una mancuerna.",
    ex:[["sentadillaSumo",4,12,60],["puenteUnaPierna",3,12,45,"por pierna"],["pasoBanda",3,12,45,"pasos por lado"],["stepUp",3,10,60,"por pierna"],["patadaGluteo",3,15,30,"por pierna"],["abduccion",3,15,30,"por pierna"]]},
  {id:"pierna-gym", name:"Pierna completa en máquinas", for:"todos", goal:"musculo", level:"Intermedio", place:"Gimnasio", minutes:45, met:TV_MET.pesas, photo:"1574680088814-c9e8a10d8a4d",
    desc:"Cuádriceps, femoral, glúteo y pantorrilla con máquinas: fácil de aprender y segura.",
    ex:[["prensa",4,12,90],["extension",3,12,60],["curlFemoral",3,12,60],["zancadaAtras",3,10,60,"por pierna"],["abduccionMaquina",3,15,45],["talonesSentado",4,15,45]]},
  {id:"espalda-postura", name:"Espalda fuerte y buena postura", for:"todos", goal:"fuerza", level:"Intermedio", place:"Gimnasio", minutes:45, met:TV_MET.pesas, photo:"1605296867304-46d5465a13f1",
    desc:"Jalones, remos y trabajo de la parte alta de la espalda para unos hombros abiertos.",
    ex:[["jalon",4,10,75],["remoPolea",4,10,75],["remoMancuerna",3,12,60,"por brazo"],["facePull",3,15,45],["pullover",3,12,60],["lumbares",3,12,45]]},
  {id:"brazos-gym", name:"Brazos: bíceps y tríceps", for:"todos", goal:"musculo", level:"Intermedio", place:"Gimnasio", minutes:40, met:TV_MET.pesas, photo:"1583454110551-21f2fa2afe61",
    desc:"Seis ejercicios alternando bíceps y tríceps para no perder tiempo entre series.",
    ex:[["curlBarra",4,10,60],["pressFrances",4,10,60],["martillo",3,12,45],["tricepsPolea",3,12,45],["curlConcentrado",3,12,45,"por brazo"],["patadaTriceps",3,12,45,"por brazo"]]},
  {id:"pecho-triceps", name:"Pecho y tríceps", for:"hombre", goal:"musculo", level:"Intermedio", place:"Gimnasio", minutes:45, met:TV_MET.pesas, photo:"1605296867304-46d5465a13f1",
    desc:"Empuje completo: pecho medio y alto, y tríceps al final.",
    ex:[["pressBanca",4,8,90],["pressInclinado",3,10,75],["aperturas",3,12,60],["fondosPecho",3,10,75],["tricepsPolea",3,12,45],["extTricepsCabeza",3,12,45]]},
  {id:"hombros-completos", name:"Hombros completos", for:"hombre", goal:"musculo", level:"Intermedio", place:"Gimnasio", minutes:40, met:TV_MET.pesas, photo:"1546483875-ad9014c88eba",
    desc:"Las tres partes del hombro y los trapecios, con mancuernas y polea.",
    ex:[["pressHombro",4,10,75],["laterales",4,12,45],["frontales",3,12,45],["pajaros",3,15,45],["facePull",3,15,45],["encogimientos",3,15,45]]},
  {id:"mancuernas-casa", name:"Mancuernas en casa: cuerpo completo", for:"hombre", goal:"fuerza", level:"Intermedio", place:"Casa", minutes:40, met:TV_MET.pesas, photo:"1546483875-ad9014c88eba",
    desc:"Con un par de mancuernas y el suelo como banco, trabajas todo el cuerpo.",
    ex:[["goblet",4,10,75],["pressMancuernas",4,10,75,"en el suelo o en banco"],["remoMancuerna",4,10,60,"por brazo"],["pressHombro",3,10,60],["pesoMuerto",3,12,75],["martillo",3,12,45]]},
  {id:"calistenia-avanzada", name:"Calistenia avanzada", for:"hombre", goal:"fuerza", level:"Avanzado", place:"Parque o casa", minutes:40, met:TV_MET.calistenia, photo:"1598971457999-ca4ef48a9a71",
    desc:"Dominadas, fondos y piernas a una: fuerza real con tu propio peso.",
    ex:[["dominada",4,8,90],["fondosPecho",4,10,90],["flexionDeclinada",3,12,60],["bulgara",3,10,60,"por pierna"],["colgado",3,10,60],["planchaLateral",2,40,30,"por lado"]]},
  {id:"pesa-rusa-25", name:"Pesa rusa: cuerpo completo · 25 min", for:"todos", goal:"quemar", level:"Intermedio", place:"Casa o gimnasio", minutes:25, met:TV_MET.circuito, circuit:true, photo:"1546483875-ad9014c88eba",
    desc:"4 rondas de 5 ejercicios con una sola pesa rusa: fuerza y cardio a la vez.",
    ex:[["swing",4,15,15],["goblet",4,12,15],["remoPesaRusa",4,10,15,"por brazo"],["pressPesaRusa",4,10,15],["pesoMuertoUnaPierna",4,8,30,"por pierna"]]},
  {id:"cardio-maquinas", name:"Cardio en máquinas · 30 min", for:"todos", goal:"quemar", level:"Principiante", place:"Gimnasio", minutes:31, met:TV_MET.cardioMaq, photo:"1526506118085-60ce8714f8c5",
    desc:"Diez minutos en cada máquina a un ritmo en el que puedas hablar con esfuerzo.",
    ex:[["cintaCaminar",1,600,30,"a paso rápido"],["eliptica",1,600,30],["biciEstatica",1,600,0]]},
  {id:"estirar-10", name:"Estiramientos después de entrenar", for:"todos", goal:"movilidad", level:"Principiante", place:"Casa", minutes:10, met:TV_MET.estiramientos, photo:"1552196527-bffef41ef674",
    desc:"Diez minutos para soltar piernas, cadera y pecho al terminar cualquier rutina.",
    ex:[["cuadriceps",2,30,5,"una serie por pierna"],["isquios",2,30,5,"una serie por pierna"],["gemelos",2,30,5,"una serie por pierna"],["flexoresCadera",2,30,5,"una serie por lado"],["pecho",1,40,10],["nino",1,60,0]]}
);

/* ---------- Cálculo de una rutina: tiempo, calorías, grasa y volumen ----------
   Tiempo = series × (repeticiones × 3 s, o los segundos indicados) + descansos + 20 s para cambiar de ejercicio.
   Calorías = MET × 3,5 × peso (kg) ÷ 200 × minutos de cada ejercicio (con sus descansos).
   Grasa = calorías ÷ 7,7: es el equivalente en energía (1 kg de grasa corporal ≈ 7.700 kcal). */
var TV_WK_INT = {suave:{l:"Suave", i:0, d:"Pesos ligeros o ritmo cómodo: puedes hablar sin problema."},
  media:{l:"Moderada", i:1, d:"Te cuesta, pero terminas cada serie con buena técnica."},
  intensa:{l:"Intensa", i:2, d:"Las últimas repeticiones cuestan mucho y descansas poco."}};
var TV_WK_MET_CAT = {fuerza:[3.5,5.0,6.0], peso:[2.8,3.8,8.0], core:[2.8,3.5,3.8], salto:[4.3,7.0,8.0], movil:[2.3,2.3,2.3], cardio:[4.0,5.5,7.0]};
var TV_WK_REP_S = 3, TV_WK_SWITCH_S = 20, TV_FAT_KCAL_G = 7.7;
function tvWkMet(ex, intensity){
  var i = (TV_WK_INT[intensity] || TV_WK_INT.media).i;
  return ex.met ? ex.met[i] : (TV_WK_MET_CAT[ex.m] || TV_WK_MET_CAT.peso)[i];
}
function tvWkItemCalc(it, idx, n, intensity, kg){
  var ex = TV_EX[it.k]; if(!ex) return {sec:0, kcal:0, met:0};
  var work = ex.t==="time" ? it.sets*(+it.secs||0) : it.sets*(+it.reps||0)*TV_WK_REP_S;
  var rest = (idx===n-1 ? Math.max(0, it.sets-1) : it.sets)*(+it.rest||0) + (idx ? TV_WK_SWITCH_S : 0);
  var sec = work + rest, met = tvWkMet(ex, intensity);
  return {sec:sec, met:met, kcal:tvKcal(met, kg, sec/60)};
}
/* items: [{k, sets, reps, secs, kg, rest}] */
function tvWkCalc(items, intensity, kg){
  var t = {sec:0, kcal:0, metMin:0, volume:0, sets:0, reps:0};
  items.forEach(function(it, idx){
    var ex = TV_EX[it.k]; if(!ex) return;
    var c = tvWkItemCalc(it, idx, items.length, intensity, kg);
    t.sec += c.sec; t.kcal += c.kcal; t.metMin += c.met*c.sec/60; t.sets += it.sets;
    if(ex.t!=="time"){ t.reps += it.sets*it.reps; if(ex.w && +it.kg>0) t.volume += it.sets*it.reps*it.kg; }
  });
  var minutes = t.sec/60;
  return {minutes:minutes, kcal:t.kcal, fat:t.kcal/TV_FAT_KCAL_G, met:minutes ? t.metMin/minutes : 0, volume:t.volume, sets:t.sets, reps:t.reps};
}
function tvKgFmt(v){ return String(Math.round(v)).replace(/\B(?=(\d{3})+(?!\d))/g, "."); }
/* Repeticiones, segundos o minutos (y el peso, si lo hay) */
tvExCount = function(e){
  var ex = TV_EX[e[0]] || {};
  var base = ex.t==="time" ? ((ex.u==="min" || e[2]>=120) ? tvNum(e[2]/60, 1)+' min' : e[2]+' s') : e[2]+' rep';
  return base + (e[5] ? ' · '+tvNum(e[5], 1)+' kg' : '');
};

/* ---------- Zonas, lugar y material de cada rutina ---------- */
var TV_WK_ZONES = {piernas:{l:"Piernas y glúteos", g:{"Piernas":1, "Glúteos":1, "Femoral":1}, icon:"activity"},
  superior:{l:"Tren superior", g:{"Pecho":1, "Espalda":1, "Hombros":1, "Brazos":1}, icon:"dumbbell"},
  core:{l:"Abdomen", g:{"Core":1}, icon:"target"}, cardio:{l:"Cardio", g:{"Cardio":1}, icon:"flame"},
  completo:{l:"Cuerpo completo", icon:"user"}, movilidad:{l:"Movilidad", g:{"Movilidad":1}, icon:"leaf"}};
function tvWkZone(r){
  var c = {}, n = 0;
  (r.ex||[]).forEach(function(e){ var ex = TV_EX[e[0]]; if(!ex) return; n++; Object.keys(TV_WK_ZONES).forEach(function(z){ var Z = TV_WK_ZONES[z]; if(Z.g && Z.g[ex.g]) c[z] = (c[z]||0) + 1; }); });
  var ks = Object.keys(c).sort(function(a, b){ return c[b]-c[a]; }), best = ks[0], second = ks[1] ? c[ks[1]] : 0;
  if(!best) return "completo";
  var f = c[best]/Math.max(1, n);
  return (f > 0.67 || (f >= 0.5 && second < 2)) ? best : "completo";
}
function tvWkPlaceKey(r){ var p = tvFoodNorm(r.place); var home = p.indexOf("casa")>=0 || p.indexOf("parque")>=0, gym = p.indexOf("gimnasio")>=0; return home && gym ? "ambos" : gym ? "gym" : "casa"; }
function tvWkEquip(r){
  var seen = {}, out = [];
  (r.ex||[]).forEach(function(e){ var ex = TV_EX[e[0]]; if(ex && ex.e && ex.e!=="sin" && !seen[ex.e]){ seen[ex.e] = 1; out.push(TV_EQUIP[ex.e] || ex.e); } });
  return out;
}

/* ---------- Mis rutinas (config/workoutCustom) ---------- */
function tvWkCustomList(){ return Array.isArray(state.wkCustom) ? state.wkCustom : []; }
function tvWkCustomGet(id){ return tvWkCustomList().filter(function(c){ return c.id===id; })[0] || null; }
function tvWkCustomPersist(){
  state.wkCustomLocalAt = Date.now();
  var doc = JSON.parse(JSON.stringify({items:tvWkCustomList(), updatedAt:nowISO()}));
  if(state.db) uDoc("config/workoutCustom").set(doc).catch(function(e){ console.error("workoutCustom write failed", e); });
}
function tvWkGuessGoal(items){
  var c = {}, n = items.length || 1;
  items.forEach(function(it){ var ex = TV_EX[it.k]; if(ex) c[ex.m] = (c[ex.m]||0) + 1; });
  if(((c.salto||0) + (c.cardio||0))/n >= 0.5) return "quemar";
  if((c.movil||0)/n >= 0.5) return "movilidad";
  if((c.fuerza||0)/n >= 0.5) return "musculo";
  return "tonificar";
}
function tvWkCustomRoutine(c){
  var items = (c.items||[]).filter(function(it){ return TV_EX[it.k]; }), calc = tvWkCalc(items, c.intensity, tvBodyWeight().kg);
  return {id:c.id, name:c.name || "Mi rutina", custom:true, for:"todos", goal:tvWkGuessGoal(items), level:"A tu medida", place:"Donde quieras",
    minutes:Math.max(1, Math.round(calc.minutes)), met:calc.met || 3.5, photo:"", intensity:c.intensity || "media",
    desc:items.length+(items.length===1 ? ' ejercicio' : ' ejercicios')+' · intensidad '+(TV_WK_INT[c.intensity] || TV_WK_INT.media).l.toLowerCase()+'.',
    ex:items.map(function(it){ var ex = TV_EX[it.k]; return [it.k, it.sets, ex.t==="time" ? +it.secs : +it.reps, +it.rest||0, "", ex.w && +it.kg>0 ? +it.kg : 0]; })};
}
var tvRoutineBase = tvRoutine;
tvRoutine = function(id){ var r = tvRoutineBase(id); if(r) return r; var c = tvWkCustomGet(id); return c ? tvWkCustomRoutine(c) : null; };
function tvWkCoverHTML(r, cls){
  var z = TV_WK_ZONES[tvWkZone(r)] || TV_WK_ZONES.completo;
  return '<span class="tv-ph is-nophoto tv-wk-cover '+(cls||'')+'" style="background:'+(TV_GOAL_GRAD[r.goal] || 'var(--brand-grad)')+'">'+iconSVG(z.icon, 30)+'</span>';
}
TV_WK_TABS.splice(1, 0, {id:"mias", label:"Mis rutinas", icon:"edit"});

/* ---------- Catálogo: zona, lugar y la entrada a «Crear rutina» ---------- */
function tvWkCardHTML(r, i, w){
  var kcal = Math.round(tvKcal(r.met, w.kg, r.minutes)), zone = TV_WK_ZONES[tvWkZone(r)];
  return '<button type="button" class="tv-routine'+(r.custom ? ' is-mine' : '')+'" data-wk-open="'+esc(r.id)+'" style="--j:'+Math.min(i,10)+'">'+
    (r.custom ? tvWkCoverHTML(r, 'tv-routine-media') : tvPhHTML(r.photo, 720, 'dumbbell', TV_GOAL_GRAD[r.goal], 'tv-routine-media', '<span class="tv-badge">'+esc(TV_FOR[r.for])+'</span>'))+
    '<span class="tv-routine-body"><span class="tv-routine-goal">'+(r.custom ? 'A tu medida · '+esc(zone.l) : esc(TV_GOALS[r.goal])+' · '+esc(r.level))+'</span>'+
      '<span class="tv-routine-name">'+esc(r.name)+'</span>'+
      '<span class="tv-routine-meta"><span>'+iconSVG('clock',13)+r.minutes+' min</span><span>'+iconSVG('flame',13)+'≈'+kcal+' kcal</span><span>'+iconSVG('list',13)+r.ex.length+' ejercicios</span>'+
        (r.custom ? '' : '<span>'+iconSVG('home',13)+esc(r.place)+'</span>')+'</span>'+
    '</span></button>';
}
var tvWkCatalogBase = tvWkCatalogHTML;
tvWkCatalogHTML = function(){
  if(state.wkSubtab==="mias") return tvWkMineHTML();
  var fr = state.wkFor || "todos", gl = state.wkGoal || "", zn = state.wkZone || "", pl = state.wkPlace || "", w = tvBodyWeight();
  var anim = !!state._wkGridAnim; state._wkGridAnim = false;
  var list = TV_ROUTINES.filter(function(r){
    var pk = tvWkPlaceKey(r);
    return (fr==="todos" || r.for===fr || r.for==="todos") && (!gl || r.goal===gl) && (!zn || tvWkZone(r)===zn) && (!pl || pk===pl || pk==="ambos");
  });
  return '<div class="card tv-wk-build-cta tv-span-all"><span class="tv-wk-build-ic" aria-hidden="true">'+iconSVG('edit',20)+'</span>'+
      '<div class="tv-wk-build-tx"><h2>Crea tu propia rutina</h2><p class="sub">Elige la parte del cuerpo, los ejercicios y las repeticiones. Te calculamos el tiempo, las calorías y la grasa que quemas.</p></div>'+
      '<button type="button" class="btn primary" data-wk-build>'+iconSVG('plus',14)+'<span>Crear rutina</span></button></div>'+
    '<div class="tv-body-block tv-span-all tv-filters">'+
      '<div class="tv-chip-row" role="group" aria-label="Zona del cuerpo">'+tvChipHTML('data-wk-zone','','Cualquier zona',zn)+Object.keys(TV_WK_ZONES).map(function(k){ return tvChipHTML('data-wk-zone',k,TV_WK_ZONES[k].l,zn); }).join('')+'</div>'+
      '<div class="tv-chip-row" role="group" aria-label="Objetivo">'+tvChipHTML('data-wk-goal','','Cualquier objetivo',gl)+Object.keys(TV_GOALS).map(function(k){ return tvChipHTML('data-wk-goal',k,TV_GOALS[k],gl); }).join('')+'</div>'+
      '<div class="tv-chip-row tv-wk-filter2"><span class="tv-wk-fgroup" role="group" aria-label="Para quién">'+tvChipHTML('data-wk-for','todos','Todas',fr)+tvChipHTML('data-wk-for','mujer','Mujer',fr)+tvChipHTML('data-wk-for','hombre','Hombre',fr)+'</span>'+
        '<span class="tv-wk-fsep" aria-hidden="true"></span><span class="tv-wk-fgroup" role="group" aria-label="Dónde">'+tvChipHTML('data-wk-place','','Cualquier lugar',pl)+tvChipHTML('data-wk-place','casa','En casa',pl)+tvChipHTML('data-wk-place','gym','Gimnasio',pl)+'</span></div>'+
    '</div>'+
    '<p class="tv-wk-count tv-span-all">'+list.length+(list.length===1 ? ' rutina' : ' rutinas')+'</p>'+
    (list.length ? '<div class="tv-body-block tv-span-all tv-routine-grid'+(anim?' tv-anim-in':'')+'">'+list.map(function(r, i){ return tvWkCardHTML(r, i, w); }).join('')+'</div>'
      : '<div class="card empty tv-span-all"><p class="sub">No hay rutinas con esos filtros. Prueba con otra zona u objetivo, o <button type="button" class="tv-link" data-wk-build>crea la tuya</button>.</p></div>')+
    '<p class="tv-body-note tv-span-all">'+iconSVG('info',13)+'<span>Calorías estimadas para '+tvNum(w.kg,1)+' kg'+(w.src==="estimado" ? ' (añade tu peso en Físico → Medidas o en Nutrición para afinarlas)' : '')+', con los valores MET del Compendio de Actividades Físicas.</span></p>';
};
function tvWkMineHTML(){
  if(state.db && !state.wkCustomLoaded) return '<div class="tv-span-all">'+loadingOrStuckCard("Mis rutinas", true)+'</div>';
  var list = tvWkCustomList().slice().sort(function(a, b){ return String(b.updatedAt||"").localeCompare(String(a.updatedAt||"")); }), w = tvBodyWeight();
  if(!list.length) return '<div class="card tv-wk-mine-empty tv-span-all">'+
      '<span class="tv-wk-mine-ic" aria-hidden="true">'+iconSVG('dumbbell',26)+'</span>'+
      '<h2>Tu rutina, a tu medida</h2>'+
      '<p class="sub">Elige la parte del cuerpo, los ejercicios, las series y las repeticiones. Te decimos cuánto dura, las calorías que gastas y la grasa a la que equivalen.</p>'+
      '<button type="button" class="btn primary" data-wk-build>'+iconSVG('plus',14)+'<span>Crear mi primera rutina</span></button>'+
      '<p class="tv-wk-mine-hint">También puedes abrir cualquier rutina y tocar «Personalizar».</p></div>';
  return '<div class="tv-wk-mine-bar tv-span-all"><p class="sub">'+list.length+(list.length===1 ? ' rutina tuya' : ' rutinas tuyas')+'</p>'+
      '<button type="button" class="btn primary" data-wk-build>'+iconSVG('plus',14)+'<span>Crear rutina</span></button></div>'+
    '<div class="tv-body-block tv-span-all tv-routine-grid">'+list.map(function(c, i){ return tvWkCardHTML(tvWkCustomRoutine(c), i, w); }).join('')+'</div>';
}

/* ---------- Ficha de la rutina: grasa, material y más acciones ---------- */
tvRoutineDetailHTML = function(r){
  var w = tvBodyWeight(), kcalRaw = tvKcal(r.met, w.kg, r.minutes), kcal = Math.round(kcalRaw), fat = Math.round(kcalRaw/TV_FAT_KCAL_G);
  var zone = TV_WK_ZONES[tvWkZone(r)], equip = tvWkEquip(r);
  var sec = function(attr, icon, label){ return '<button type="button" class="btn" '+attr+'="'+esc(r.id)+'">'+iconSVG(icon,14)+'<span>'+label+'</span></button>'; };
  return '<div class="tv-detail">'+
    (r.custom ? tvWkCoverHTML(r, 'tv-detail-cover') : tvPhHTML(r.photo, 1400, 'dumbbell', TV_GOAL_GRAD[r.goal], 'tv-detail-cover', '', r.name, true))+
    '<span class="tv-cv-eyebrow">'+(r.custom ? 'Tu rutina · '+esc(zone.l) : esc(TV_FOR[r.for])+' · '+esc(TV_GOALS[r.goal])+' · '+esc(r.level))+'</span>'+
    '<h2 id="tv-modal-title" class="tv-detail-title">'+esc(r.name)+'</h2>'+
    '<p class="tv-detail-desc">'+esc(r.desc)+'</p>'+
    '<div class="tv-detail-stats">'+
      '<div><span>Duración</span><b>'+r.minutes+' min</b></div><div><span>Calorías</span><b>≈'+kcal+'</b></div>'+
      '<div><span>Quema de grasa</span><b>≈'+fat+' g</b></div><div><span>Ejercicios</span><b>'+r.ex.length+'</b></div>'+
    '</div>'+
    '<p class="tv-wk-equip">'+iconSVG(equip.length ? 'dumbbell' : 'check',14)+'<span>'+(equip.length ? 'Material: '+esc(equip.join(', ')) : 'Sin material')+(r.custom ? '' : ' · '+esc(r.place))+'</span></p>'+
    (r.circuit ? '<p class="tv-detail-note">'+iconSVG('refresh',14)+'<span>En circuito: haces un ejercicio tras otro y repites la ronda '+r.ex[0][1]+' veces.</span></p>' : '')+
    '<button type="button" class="btn primary tv-detail-cta" data-wk-start="'+esc(r.id)+'">'+iconSVG('play',16)+'<span>Empezar rutina</span></button>'+
    '<div class="tv-wk-detail-more">'+sec('data-wk-log', 'check', 'Ya la hice')+
      (r.custom ? sec('data-wk-edit', 'edit', 'Editar')+sec('data-wk-dup', 'layers', 'Duplicar')+sec('data-wk-del', 'trash', 'Eliminar')
                : sec('data-wk-personalize', 'sliders', 'Personalizar'))+'</div>'+
    '<ol class="tv-detail-list">'+r.ex.map(function(e, i){
      var ex = TV_EX[e[0]]; if(!ex) return '';
      return '<li><button type="button" class="tv-detail-media" data-ex-zoom="'+esc(e[0])+'" aria-expanded="false" aria-label="'+esc('Ver las dos posiciones: '+ex.n)+'">'+
          tvExMediaHTML(e[0], {d:i})+'<span class="tv-detail-n">'+(i+1)+'</span><span class="tv-detail-zoom" aria-hidden="true">'+iconSVG('zoomIn',13)+'</span></button>'+
        '<div class="tv-detail-txt"><b>'+esc(ex.n)+'</b>'+
        '<small>'+e[1]+' × '+tvExCount(e)+(e[4] ? ' '+esc(e[4]) : '')+(e[3] ? ' · descanso '+e[3]+' s' : '')+' · '+esc(ex.g==="Core" ? "Abdomen" : ex.g)+'</small>'+
        '<p>'+esc(ex.tip)+'</p></div></li>';
    }).join('')+'</ol>'+
    '<p class="tv-body-note">'+iconSVG('info',13)+'<span>Calorías estimadas para '+tvNum(w.kg,1)+' kg. La grasa es su equivalente en energía: 1 kg de grasa corporal son unas 7.700 kcal. Calienta 5 minutos antes y, si notas dolor o mareo, para. Si tienes una lesión o una condición médica, consulta antes con un profesional.</span></p>'+
  '</div>';
};

/* ---------- «Ya la hice»: registrar sin el reproductor ---------- */
function tvWkExercisesOf(r, setsDone){
  return r.ex.map(function(e, i){
    var ex = TV_EX[e[0]]; if(!ex) return null;
    var sets = setsDone ? setsDone[i] : e[1]; if(!sets) return null;
    var o = {name:ex.n, sets:String(sets), group:TV_WK_GROUP_MAP[ex.g] || ex.g};
    if(ex.t==="time") o.secs = e[2]; else o.reps = String(e[2]);
    if(e[5]) o.kg = e[5];
    return o;
  }).filter(Boolean);
}
function tvWkLogDone(r){
  if(!r) return;
  var w = tvBodyWeight(), minutes = Math.max(1, Math.round(r.minutes)), kcal = Math.round(tvKcal(r.met, w.kg, minutes));
  var id = "fent_"+Date.now()+"_"+Math.floor(Math.random()*999);
  var data = {date:todayISO(), exercises:tvWkExercisesOf(r), routineId:r.id, routineName:r.name, minutes:minutes, kcal:kcal, source:"rutina", manual:true, createdAt:nowISO()};
  state.fisicoEntrenamientos = state.fisicoEntrenamientos || [];
  state.fisicoEntrenamientos.push(Object.assign({id:id, _localUpdatedAt:Date.now()}, data));
  try{ if(typeof gamAward==="function"){ gamAward("entrenamiento_"+id, gamXpValue("entrenamiento"), "Entrenamiento físico registrado", "dumbbell"); gamChallengesRefresh(); } }catch(e){ console.error(e); }
  if(state.db) uColl("fisicoEntrenamientos").doc(id).set(data).then(function(){
    var s2 = state.fisicoEntrenamientos.find(function(x){ return x.id===id; }); if(s2) s2._localUpdatedAt = Date.now();
  }).catch(function(e){ console.error("workout save failed", e); });
  tvToast('Registrado: '+r.name+' · '+minutes+' min · '+kcal+' kcal.', 'ok');
}

/* ---------- «Crea tu rutina»: parte del cuerpo → ejercicio → series y repeticiones → cálculo ---------- */
var TV_WB_PARTS = [["Piernas","Piernas"],["Glúteos","Glúteos"],["Femoral","Femoral"],["Pecho","Pecho"],["Espalda","Espalda"],["Hombros","Hombros"],["Brazos","Brazos"],["Core","Abdomen"],["Cardio","Cardio"],["Movilidad","Movilidad"]];
var TV_WB_RESTS = [0,15,30,45,60,75,90,120,150,180];
var tvWB = null;
function tvWBPartLabel(g){ var p = TV_WB_PARTS.filter(function(x){ return x[0]===g; })[0]; return p ? p[1] : g; }
function tvWBNewItem(k){
  var ex = TV_EX[k], it = {k:k, sets:3, reps:12, secs:30, kg:0, rest:60};
  if(ex.m==="peso") it.rest = 45;
  if(ex.m==="core"){ it.reps = 15; it.rest = 30; }
  if(ex.m==="salto"){ it.reps = 10; it.secs = 30; it.rest = 30; }
  if(ex.m==="movil"){ it.sets = 2; it.reps = 8; it.secs = 30; it.rest = 15; }
  if(ex.u==="min"){ it.sets = 1; it.secs = 600; it.rest = 0; }
  return it;
}
function tvWBFromRoutine(r){
  return r.ex.filter(function(e){ return TV_EX[e[0]]; }).map(function(e){
    var ex = TV_EX[e[0]], it = tvWBNewItem(e[0]);
    it.sets = e[1]; it.rest = e[3] || 0; it.kg = e[5] || 0;
    if(ex.t==="time") it.secs = e[2]; else it.reps = e[2];
    return it;
  });
}
function tvWkBuilder(opts){
  opts = opts || {};
  var c = opts.id ? tvWkCustomGet(opts.id) : null, from = opts.from ? tvRoutine(opts.from) : null;
  tvWB = {id:c ? c.id : null, name:c ? c.name : (from ? from.name+' (mía)' : ''), items:c ? JSON.parse(JSON.stringify(c.items||[])) : (from ? tvWBFromRoutine(from) : []),
    part:"Piernas", q:"", sinMat:false, intensity:c ? (c.intensity||"media") : "media", freq:3, created:c ? c.createdAt : null};
  if(tvWB.items.length){ var g0 = (TV_EX[tvWB.items[0].k] || {}).g; if(g0) tvWB.part = g0; }
  var card = tvModalOpen('<div class="tv-wb" id="tv-wb">'+
    '<div class="tv-wb-head"><h2 id="tv-modal-title">'+(c ? 'Editar mi rutina' : 'Crea tu rutina')+'</h2>'+
      '<p class="sub">Elige la parte del cuerpo, añade ejercicios y ajusta series y repeticiones. Te calculamos el tiempo, las calorías y la grasa.</p></div>'+
    '<label class="tv-wb-name"><span>Nombre de la rutina</span><input id="tv-wb-name" maxlength="50" autocomplete="off" placeholder="Por ejemplo: Pierna de los lunes" value="'+esc(tvWB.name)+'"></label>'+
    '<div class="tv-wb-body">'+
      '<section class="tv-wb-pick" aria-labelledby="tv-wb-pick-t"><h3 id="tv-wb-pick-t" class="tv-wb-h">1. Elige la parte del cuerpo y los ejercicios</h3>'+
        '<div class="tv-wb-parts" id="tv-wb-parts" role="group" aria-label="Parte del cuerpo"></div>'+
        '<div class="tv-wb-tools"><label class="tv-wb-search"><span class="tv-wb-search-ic" aria-hidden="true">'+iconSVG('search',15)+'</span><span class="tv-sr">Buscar ejercicio</span>'+
          '<input type="search" id="tv-wb-q" placeholder="Buscar en todos los ejercicios" autocomplete="off"></label>'+
          '<label class="tv-wb-toggle"><input type="checkbox" id="tv-wb-sin"><span>Sin material</span></label></div>'+
        '<ul class="tv-wb-exlist" id="tv-wb-exlist"></ul>'+
      '</section>'+
      '<section class="tv-wb-mine" aria-labelledby="tv-wb-mine-t"><h3 id="tv-wb-mine-t" class="tv-wb-h">2. Ajusta series, repeticiones y peso</h3>'+
        '<ol class="tv-wb-items" id="tv-wb-items" aria-live="polite"></ol>'+
        '<div class="tv-wb-int"><span class="tv-wb-int-l" id="tv-wb-int-l">Intensidad</span><div class="tv-seg" role="group" aria-labelledby="tv-wb-int-l">'+
          Object.keys(TV_WK_INT).map(function(k){ return '<button type="button" data-wb-int="'+k+'">'+TV_WK_INT[k].l+'</button>'; }).join('')+'</div>'+
          '<p class="tv-wb-int-d" id="tv-wb-int-d"></p></div>'+
        '<p class="tv-wb-week" id="tv-wb-week"></p>'+
        '<details class="tv-wb-how"><summary>¿Cómo lo calculamos?</summary>'+
          '<p>Tiempo: series × repeticiones (unos 3 segundos cada una) o los segundos que indiques, más los descansos y 20 segundos para cambiar de ejercicio.</p>'+
          '<p>Calorías: MET × 3,5 × tu peso ÷ 200 × minutos. El MET mide el esfuerzo de cada tipo de ejercicio y sale del Compendio de Actividades Físicas.</p>'+
          '<p>Grasa: es el equivalente en energía de esas calorías (1 kg de grasa corporal son unas 7.700 kcal). Lo que pierdes de verdad depende de lo que comes en todo el día.</p></details>'+
      '</section>'+
    '</div>'+
    '<div class="tv-wb-foot"><div class="tv-wb-stats" id="tv-wb-stats" aria-live="polite"></div>'+
      '<p class="tv-co-error" id="tv-wb-err" role="alert"></p>'+
      '<div class="tv-wb-actions"><button type="button" class="btn ghost" data-tv-modal-close>Cancelar</button>'+
        '<button type="button" class="btn" data-wb-save>'+iconSVG('check',14)+'<span>Guardar</span></button>'+
        '<button type="button" class="btn primary" data-wb-save="start">'+iconSVG('play',14)+'<span>Guardar y empezar</span></button></div></div>'+
  '</div>', {wide:true, onClose:function(){ tvWB = null; }});
  card.classList.add('tv-wb-card');
  card.addEventListener('click', tvWBOnClick);
  card.addEventListener('input', tvWBOnInput);
  card.addEventListener('change', tvWBOnInput);
  tvWBRenderAll();
  setTimeout(function(){ var n = document.getElementById('tv-wb-name'); if(n && !n.value) try{ n.focus({preventScroll:true}); }catch(e){} }, 80);
}
function tvWBRenderAll(){ tvWBRenderParts(); tvWBRenderList(); tvWBRenderItems(); tvWBRenderInt(); tvWBRenderStats(); }
function tvWBCountIn(g){ return tvWB.items.filter(function(it){ return (TV_EX[it.k]||{}).g===g; }).length; }
function tvWBRenderParts(){
  var box = document.getElementById('tv-wb-parts'); if(!box) return;
  var searching = !!tvWB.q.trim();
  box.innerHTML = TV_WB_PARTS.map(function(p){
    var n = tvWBCountIn(p[0]), on = !searching && tvWB.part===p[0];
    return '<button type="button" class="tv-chip'+(on ? ' active' : '')+'" data-wb-part="'+esc(p[0])+'" aria-pressed="'+on+'">'+esc(p[1])+(n ? '<b class="tv-wb-badge">'+n+'</b>' : '')+'</button>';
  }).join('');
}
function tvWBExList(){
  var q = tvFoodNorm(tvWB.q), words = q ? q.split(" ") : [];
  return Object.keys(TV_EX).filter(function(k){
    var ex = TV_EX[k];
    if(tvWB.sinMat && ex.e && ex.e!=="sin") return false;
    if(words.length){ var hay = tvFoodNorm(ex.n+" "+tvWBPartLabel(ex.g)+" "+(TV_EQUIP[ex.e]||"")); return words.every(function(w){ return hay.indexOf(w)>=0; }); }
    return ex.g===tvWB.part;
  }).sort(function(a, b){
    var A = TV_EX[a], B = TV_EX[b];
    return ((A.e==="sin" ? 0 : 1) - (B.e==="sin" ? 0 : 1)) || A.n.localeCompare(B.n, 'es');
  });
}
function tvWBRenderList(){
  var box = document.getElementById('tv-wb-exlist'); if(!box) return;
  var keys = tvWBExList(), searching = !!tvWB.q.trim();
  if(!keys.length){ box.innerHTML = '<li class="tv-wb-none">'+(searching ? 'No hay ejercicios con «'+esc(tvWB.q.trim())+'».' : 'No hay ejercicios sin material para esta parte. Quita el filtro para ver todos.')+'</li>'; return; }
  box.innerHTML = keys.map(function(k){
    var ex = TV_EX[k], n = tvWB.items.filter(function(it){ return it.k===k; }).length;
    var meta = [searching ? tvWBPartLabel(ex.g) : '', TV_EQUIP[ex.e] || '', ex.u==="min" ? 'en minutos' : ex.t==="time" ? 'por tiempo' : 'repeticiones'].filter(Boolean).join(' · ');
    return '<li><button type="button" class="tv-wb-ex'+(n ? ' is-in' : '')+'" data-wb-add="'+esc(k)+'" aria-label="'+esc('Añadir: '+ex.n+(n ? ' (ya está en tu rutina)' : ''))+'">'+
      tvExMediaHTML(k, {cls:'tv-wb-thumb'})+
      '<span class="tv-wb-ex-tx"><b>'+esc(ex.n)+'</b><small>'+esc(meta)+'</small></span>'+
      '<span class="tv-wb-ex-add" aria-hidden="true">'+(n ? iconSVG('check',14) : iconSVG('plus',15))+'</span></button></li>';
  }).join('');
}
function tvWBStepHTML(i, f, val, label, unit, step){
  return '<div class="tv-wb-ctl"><span class="tv-wb-ctl-l">'+label+'</span><div class="tv-mc-stepper tv-wb-stepper">'+
    '<button type="button" data-wb-step="'+i+'|'+f+'|-'+step+'" aria-label="'+esc(label)+': menos">−</button>'+
    '<input type="number" inputmode="numeric" min="0" step="'+step+'" value="'+val+'" data-wb-f="'+i+'|'+f+'" aria-label="'+esc(label)+'">'+
    '<button type="button" data-wb-step="'+i+'|'+f+'|'+step+'" aria-label="'+esc(label)+': más">+</button></div>'+(unit ? '<span class="tv-wb-unit">'+unit+'</span>' : '')+'</div>';
}
function tvWBItemHTML(it, i){
  var ex = TV_EX[it.k], n = tvWB.items.length, kg = tvBodyWeight().kg, c = tvWkItemCalc(it, i, n, tvWB.intensity, kg);
  var amount = ex.u==="min" ? tvWBStepHTML(i, 'min', Math.round(it.secs/60), 'Minutos', '', 1)
    : ex.t==="time" ? tvWBStepHTML(i, 'secs', it.secs, 'Segundos', '', 5)
    : tvWBStepHTML(i, 'reps', it.reps, 'Repeticiones', '', 1);
  return '<li class="tv-wb-item" data-wb-item="'+i+'">'+
    '<div class="tv-wb-item-top"><span class="tv-wb-n">'+(i+1)+'</span>'+
      '<span class="tv-wb-item-name"><b>'+esc(ex.n)+'</b><small>'+esc(tvWBPartLabel(ex.g))+' · '+esc(TV_EQUIP[ex.e] || '')+'</small></span>'+
      '<span class="tv-wb-ord"><button type="button" class="tv-iconbtn" data-wb-move="'+i+'|-1"'+(i ? '' : ' disabled')+' aria-label="Subir '+esc(ex.n)+'">'+iconSVG('arrowUp',14)+'</button>'+
        '<button type="button" class="tv-iconbtn tv-wb-down" data-wb-move="'+i+'|1"'+(i<n-1 ? '' : ' disabled')+' aria-label="Bajar '+esc(ex.n)+'">'+iconSVG('arrowUp',14)+'</button>'+
        '<button type="button" class="tv-iconbtn" data-wb-del="'+i+'" aria-label="Quitar '+esc(ex.n)+'">'+iconSVG('close',14)+'</button></span></div>'+
    '<div class="tv-wb-ctls">'+tvWBStepHTML(i, 'sets', it.sets, 'Series', '', 1)+amount+
      (ex.w ? '<label class="tv-wb-ctl"><span class="tv-wb-ctl-l">Peso (kg)</span><input type="number" class="tv-wb-kg" inputmode="decimal" min="0" max="500" step="0.5" placeholder="—" value="'+(+it.kg>0 ? it.kg : '')+'" data-wb-f="'+i+'|kg"></label>' : '')+
      (it.sets>1 || i<n-1 ? '<label class="tv-wb-ctl"><span class="tv-wb-ctl-l">Descanso</span><select data-wb-f="'+i+'|rest">'+TV_WB_RESTS.map(function(s){ return '<option value="'+s+'"'+(+it.rest===s ? ' selected' : '')+'>'+(s ? (s>=60 && s%60===0 ? (s/60)+' min' : s>=60 ? Math.floor(s/60)+' min '+(s%60)+' s' : s+' s') : 'Sin descanso')+'</option>'; }).join('')+'</select></label>' : '')+
    '</div>'+
    '<p class="tv-wb-item-calc" data-wb-calc="'+i+'">≈ '+tvNum(c.sec/60, 1)+' min · '+Math.round(c.kcal)+' kcal</p>'+
  '</li>';
}
function tvWBRenderItems(){
  var box = document.getElementById('tv-wb-items'); if(!box) return;
  box.innerHTML = tvWB.items.length ? tvWB.items.map(tvWBItemHTML).join('')
    : '<li class="tv-wb-empty">'+iconSVG('dumbbell',18)+'<span>Toca un ejercicio de la lista para añadirlo. Puedes mezclar varias partes del cuerpo.</span></li>';
}
function tvWBRenderInt(){
  $all('[data-wb-int]').forEach(function(b){ var on = b.getAttribute('data-wb-int')===tvWB.intensity; b.classList.toggle('active', on); b.setAttribute('aria-pressed', String(on)); });
  var d = document.getElementById('tv-wb-int-d'); if(d) d.textContent = TV_WK_INT[tvWB.intensity].d;
}
function tvWBRenderStats(){
  var box = document.getElementById('tv-wb-stats'), wk = document.getElementById('tv-wb-week'); if(!box) return;
  var w = tvBodyWeight(), c = tvWkCalc(tvWB.items, tvWB.intensity, w.kg), has = tvWB.items.length > 0;
  box.innerHTML = '<div><span>Duración</span><b>'+(has ? '≈ '+Math.max(1, Math.round(c.minutes))+' min' : '—')+'</b></div>'+
    '<div><span>Calorías</span><b>'+(has ? '≈ '+Math.round(c.kcal)+' kcal' : '—')+'</b></div>'+
    '<div class="is-fat"><span>Quema de grasa</span><b>'+(has ? '≈ '+tvNum(c.fat, c.fat<10 ? 1 : 0)+' g' : '—')+'</b></div>'+
    '<div><span>'+(c.volume ? 'Volumen' : 'Series')+'</span><b>'+(c.volume ? tvKgFmt(c.volume)+' kg' : (has ? c.sets : '—'))+'</b></div>';
  if(wk) wk.innerHTML = has ? 'Si la haces <select data-wb-freq aria-label="Veces por semana">'+[1,2,3,4,5,6,7].map(function(n){ return '<option value="'+n+'"'+(n===tvWB.freq ? ' selected' : '')+'>'+n+'</option>'; }).join('')+'</select> '+(tvWB.freq===1 ? 'vez' : 'veces')+' por semana: ≈ <b>'+Math.round(c.kcal*tvWB.freq)+' kcal</b> y <b>'+Math.round(c.fat*tvWB.freq)+' g</b> de grasa a la semana. Calculado para '+tvNum(w.kg, 1)+' kg'+(w.src==="estimado" ? ' (peso estimado: añade el tuyo en Físico → Medidas)' : '')+'.' : '';
  var n = document.getElementById('tv-wb-items'); if(n) $all('[data-wb-calc]', n).forEach(function(p){
    var i = +p.getAttribute('data-wb-calc'), it = tvWB.items[i]; if(!it) return;
    var ic = tvWkItemCalc(it, i, tvWB.items.length, tvWB.intensity, w.kg);
    p.textContent = '≈ '+tvNum(ic.sec/60, 1)+' min · '+Math.round(ic.kcal)+' kcal';
  });
}
function tvWBClamp(f, v){
  var lim = {sets:[1,10], reps:[1,100], secs:[5,900], min:[1,120], kg:[0,500]}[f] || [0,9999];
  return Math.min(lim[1], Math.max(lim[0], v));
}
function tvWBSet(i, f, v){
  var it = tvWB.items[i]; if(!it || !isFinite(v)) return;
  if(f==="min") it.secs = tvWBClamp("min", Math.round(v))*60;
  else if(f==="rest") it.rest = Math.max(0, Math.round(v));
  else if(f==="kg") it.kg = Math.round(tvWBClamp("kg", v)*10)/10;
  else it[f] = tvWBClamp(f, Math.round(v));
}
function tvWBOnInput(e){
  var t = e.target; if(!tvWB || !t.getAttribute) return;
  if(t.id==="tv-wb-name"){ tvWB.name = t.value; return; }
  if(t.id==="tv-wb-q"){ tvWB.q = t.value; tvWBRenderParts(); tvWBRenderList(); return; }
  if(t.id==="tv-wb-sin" && e.type==="change"){ tvWB.sinMat = t.checked; tvWBRenderList(); return; }
  if(t.hasAttribute('data-wb-freq') && e.type==="change"){ tvWB.freq = +t.value || 3; tvWBRenderStats(); return; }
  var f = t.getAttribute('data-wb-f'); if(!f) return;
  var sp = f.split('|'), i = +sp[0], field = sp[1], raw = String(t.value).replace(',', '.');
  if(raw==="" && field!=="kg") return;
  tvWBSet(i, field, raw==="" ? 0 : parseFloat(raw));
  if(field==="sets" && e.type==="change") tvWBRenderItems();   // muestra u oculta el descanso
  tvWBRenderStats();
}
function tvWBOnClick(e){
  var t = e.target && e.target.closest ? e.target : null; if(!t || !tvWB) return;
  var b;
  if((b = t.closest('[data-wb-part]'))){ tvWB.part = b.getAttribute('data-wb-part'); tvWB.q = ""; var q = document.getElementById('tv-wb-q'); if(q) q.value = ""; tvWBRenderParts(); tvWBRenderList(); return; }
  if((b = t.closest('[data-wb-add]'))){
    var k = b.getAttribute('data-wb-add'); tvWB.items.push(tvWBNewItem(k));
    tvWBRenderItems(); tvWBRenderParts(); tvWBRenderList(); tvWBRenderStats();
    var li = document.querySelector('[data-wb-item="'+(tvWB.items.length-1)+'"]');
    if(li){ li.classList.add('is-new'); try{ li.scrollIntoView({block:'nearest', behavior:TV_MOTION.reduce ? 'auto' : 'smooth'}); }catch(err){} }
    var err = document.getElementById('tv-wb-err'); if(err) err.textContent = '';
    return;
  }
  if((b = t.closest('[data-wb-step]'))){
    var sp = b.getAttribute('data-wb-step').split('|'), i = +sp[0], f = sp[1], d = parseFloat(sp[2]), it = tvWB.items[i]; if(!it) return;
    var cur = f==="min" ? Math.round(it.secs/60) : +it[f];
    tvWBSet(i, f, cur + d);
    var inp = document.querySelector('[data-wb-f="'+i+'|'+f+'"]'); if(inp) inp.value = f==="min" ? Math.round(it.secs/60) : it[f];
    if(f==="sets" && (cur===1 || it.sets===1)) tvWBRenderItems();
    tvWBRenderStats(); return;
  }
  if((b = t.closest('[data-wb-move]'))){
    var mv = b.getAttribute('data-wb-move').split('|'), from = +mv[0], to = from + (+mv[1]);
    if(to<0 || to>=tvWB.items.length) return;
    var x = tvWB.items.splice(from, 1)[0]; tvWB.items.splice(to, 0, x);
    tvWBRenderItems(); tvWBRenderStats();
    var nb = document.querySelector('[data-wb-move="'+to+'|'+mv[1]+'"]') || document.querySelector('[data-wb-item="'+to+'"] .tv-iconbtn');
    if(nb) try{ nb.focus({preventScroll:true}); }catch(err2){}
    return;
  }
  if((b = t.closest('[data-wb-del]'))){ tvWB.items.splice(+b.getAttribute('data-wb-del'), 1); tvWBRenderItems(); tvWBRenderParts(); tvWBRenderList(); tvWBRenderStats(); return; }
  if((b = t.closest('[data-wb-int]'))){ tvWB.intensity = b.getAttribute('data-wb-int'); tvWBRenderInt(); tvWBRenderStats(); return; }
  if((b = t.closest('[data-wb-save]'))){ tvWBSave(b.getAttribute('data-wb-save')==="start"); return; }
}
function tvWBSave(start){
  var err = document.getElementById('tv-wb-err');
  if(!tvWB.items.length){ if(err) err.textContent = 'Añade al menos un ejercicio a tu rutina.'; return; }
  var now = nowISO(), name = (tvWB.name || "").trim() || ("Mi rutina " + (tvWkCustomList().length + 1));
  var c = {id:tvWB.id || ("mine_"+Date.now().toString(36)+Math.floor(Math.random()*1296).toString(36)), name:name.slice(0, 50), intensity:tvWB.intensity,
    items:tvWB.items.map(function(it){ var o = {k:it.k, sets:it.sets, rest:+it.rest||0}; if(TV_EX[it.k].t==="time") o.secs = it.secs; else o.reps = it.reps; if(+it.kg>0) o.kg = +it.kg; return o; }),
    createdAt:tvWB.created || now, updatedAt:now};
  var list = tvWkCustomList().filter(function(x){ return x.id!==c.id; });
  list.push(c); state.wkCustom = list; state.wkCustomLoaded = true;
  tvWkCustomPersist();
  var editing = !!tvWB.id;
  tvModalClose(true);
  if(start){ tvWkStart(c.id); return; }
  tvToast(editing ? 'Rutina guardada.' : 'Rutina creada: la tienes en «Mis rutinas».', 'ok');
  if(state.activeTab==="cuerpo" && state.cuerpoSubtab==="ejercicios"){ state.wkSubtab = "mias"; renderEjercicios(); }
}
/* Clics del catálogo, de «Mis rutinas» y de la ficha */
document.addEventListener('click', function(e){
  var t = e.target && e.target.closest ? e.target : null; if(!t) return;
  var b;
  if((b = t.closest('[data-wk-build]'))){ e.preventDefault(); if(tvModalState.el) tvModalClose(true); tvWkBuilder({}); return; }
  if((b = t.closest('[data-wk-zone]'))){ e.preventDefault(); state.wkZone = b.getAttribute('data-wk-zone'); state._wkGridAnim = true; renderEjercicios(); return; }
  if((b = t.closest('[data-wk-place]'))){ e.preventDefault(); state.wkPlace = b.getAttribute('data-wk-place'); state._wkGridAnim = true; renderEjercicios(); return; }
  if((b = t.closest('[data-wk-personalize]'))){ e.preventDefault(); var pid = b.getAttribute('data-wk-personalize'); tvModalClose(true); tvWkBuilder({from:pid}); return; }
  if((b = t.closest('[data-wk-edit]'))){ e.preventDefault(); var eid = b.getAttribute('data-wk-edit'); tvModalClose(true); tvWkBuilder({id:eid}); return; }
  if((b = t.closest('[data-wk-log]'))){ e.preventDefault(); var lr = tvRoutine(b.getAttribute('data-wk-log')); tvModalClose(); tvWkLogDone(lr); if(state.activeTab==="cuerpo" && state.cuerpoSubtab==="ejercicios") renderEjercicios(); return; }
  if((b = t.closest('[data-wk-dup]'))){
    e.preventDefault(); var src = tvWkCustomGet(b.getAttribute('data-wk-dup')); if(!src) return;
    var cp = JSON.parse(JSON.stringify(src)); cp.id = "mine_"+Date.now().toString(36)+Math.floor(Math.random()*1296).toString(36); cp.name = (src.name+" (copia)").slice(0, 50); cp.createdAt = cp.updatedAt = nowISO();
    state.wkCustom = tvWkCustomList().concat([cp]); tvWkCustomPersist(); tvModalClose(); tvToast('Rutina duplicada.', 'ok');
    if(state.activeTab==="cuerpo" && state.cuerpoSubtab==="ejercicios"){ state.wkSubtab = "mias"; renderEjercicios(); }
    return;
  }
  if((b = t.closest('[data-wk-del]'))){
    e.preventDefault(); var did = b.getAttribute('data-wk-del');
    armDangerButton(b, '¿Eliminar?', function(){
      state.wkCustom = tvWkCustomList().filter(function(x){ return x.id!==did; }); tvWkCustomPersist(); tvModalClose(); tvToast('Rutina eliminada.', 'ok');
      if(state.activeTab==="cuerpo" && state.cuerpoSubtab==="ejercicios") renderEjercicios();
    });
    return;
  }
});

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
  /* Comidas del día: los cuatro momentos, cada uno con su «Añadir» (abre «¿Qué comiste?» con todo lo de esa comida) */
  var groups = TV_MEAL_ORDER.map(function(m){ return {m:m, items:day.items.filter(function(it){ return (TV_MEAL_SHORT[it.meal] ? it.meal : "snack")===m; })}; });
  html += '<div class="card tv-nutri-meals"><div class="tv-chart-card-head"><div><h2>Comidas</h2><p class="sub">'+(day.items.length ? day.items.length+(day.items.length===1 ? ' alimento registrado' : ' alimentos registrados') : 'Registra cada comida completa de una vez')+'</p></div><button type="button" class="btn primary" data-nutri-add>'+iconSVG('plus',14)+'<span>Añadir</span></button></div>'+
    groups.map(function(g){
      var sub = g.items.reduce(function(a, it){ return a + (+it.kcal||0); }, 0), nm = TV_MEAL_SHORT[g.m];
      return '<div class="tv-meal-group'+(g.items.length ? '' : ' is-empty')+'"><div class="tv-meal-head"><span>'+esc(nm)+'</span>'+(g.items.length ? '<b>'+Math.round(sub)+' kcal</b>' : '')+
        '<button type="button" class="tv-meal-add" data-mc-open="'+g.m+'" aria-label="Añadir: '+esc(nm)+'">'+iconSVG('plus',13)+'<span>Añadir</span></button></div>'+
        (g.items.length ? '<ul class="tv-food-list">'+g.items.map(function(it){
          var r = it.recipeId ? tvRecipe(it.recipeId) : null;
          return '<li>'+(r ? tvPhHTML(r.photo, 160, 'utensils', TV_MEAL_GRAD[g.m], 'tv-food-ph') : '<span class="tv-ph is-nophoto tv-food-ph" style="background:'+TV_MEAL_GRAD[g.m]+'">'+iconSVG('utensils',16)+'</span>')+
            '<div class="tv-food-main"><b>'+esc(it.name)+'</b><small>'+(it.qtyLabel ? '<span class="tv-food-qty">'+esc(it.qtyLabel)+'</span> · ' : '')+'P '+Math.round(it.p)+' g · H '+Math.round(it.c)+' g · G '+Math.round(it.f)+' g</small></div>'+
            '<span class="tv-food-kcal">'+Math.round(it.kcal)+'<small> kcal</small></span>'+
            '<button type="button" class="tv-iconbtn" data-nutri-del="'+esc(it.id)+'" aria-label="Quitar '+esc(it.name)+'">'+iconSVG('trash',14)+'</button></li>';
        }).join('')+'</ul>' : '')+'</div>';
    }).join('')+
    (day.items.length ? '' : '<p class="tv-meal-empty-note">También puedes <button type="button" class="tv-link" data-nutri-go="recetas">elegir una receta</button> o <button type="button" class="tv-link" data-nutri-go="planes">usar un plan del día</button>.</p>')+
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


