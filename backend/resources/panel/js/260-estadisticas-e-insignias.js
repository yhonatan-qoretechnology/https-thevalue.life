/* ---- Estadísticas e insignias ---- */
function communityStatsFor(uid){
  var posts = state.communityPosts.filter(function(p){return p.authorId===uid;});
  var activeDaysSet = {};
  posts.forEach(function(p){ if(p.createdAt) activeDaysSet[p.createdAt.slice(0,10)]=true; });
  var reactionsReceived = 0;
  posts.forEach(function(p){ reactionsReceived += communityReactionCounts(p.id).total; });
  var progress = state.communityChallengeProgress.filter(function(p){return p.uid===uid;});
  var challengesCompleted = progress.filter(function(p){return p.completed;}).length;
  var profile = state.communityProfiles[uid];
  var joinedAt = profile && profile.joinedAt;
  var daysSinceJoined = joinedAt ? Math.floor((Date.now()-new Date(joinedAt).getTime())/86400000) : 0;
  return {
    posts: posts.length, activeDays: Object.keys(activeDaysSet).length, reactionsReceived: reactionsReceived,
    challengesJoined: progress.length, challengesCompleted: challengesCompleted, daysSinceJoined: daysSinceJoined,
    groupsJoined: state.communityGroups.filter(function(g){ return (g.memberIds||[]).indexOf(uid)>=0; }).length,
    followers: Object.keys(state.communityFollows).filter(function(u){ return (state.communityFollows[u].following||[]).indexOf(uid)>=0; }).length,
    following: ((state.communityFollows[uid] && state.communityFollows[uid].following) || []).length
  };
}

/* ---- Compartir mi progreso ---- */
function communityShareIconFor(sourceId){
  var s = COMMUNITY_SHARE_SOURCES.filter(function(x){return x.id===sourceId;})[0];
  return s ? s.icon : "sparkles";
}
function communityShareSuggestionFor(sourceId){
  switch(sourceId){
    case "fisico": {
      var s = fisicoLastSession();
      if(!s) return null;
      var groups = sessionGroups(s);
      return { sourceModule:"fisico", sourceLabel:"Entrenamiento físico", category:"Avance personal",
        text:"Hoy entrené"+(groups.length?(": "+groups.join(", ")):"")+". Llevo "+fisicoStreak()+" día(s) consecutivos entrenando. 💪" };
    }
    case "alimentacion": {
      var d = getDay(state.selectedDate);
      if(d.nutrition.healthy==null) return null;
      return { sourceModule:"alimentacion", sourceLabel:"Alimentación", category:"Avance personal",
        text: d.nutrition.healthy ? "Hoy comí de forma saludable, cuidando mi cuerpo. 🥗" : "Hoy no comí tan sano como quería, pero sigo en el camino — mañana es una nueva oportunidad." };
    }
    case "icpWorkshops": {
      var n = icpCompletedWorkshopsCount(); var h = icpTotalHours();
      if(!n && !h) return null;
      return { sourceModule:"icpWorkshops", sourceLabel:"Talleres de crecimiento", category:"Experiencia y aprendizaje",
        text:"Llevo "+n+" taller(es) completado(s) y "+fmtHoursMinutes(h)+" de formación invertidas en mi crecimiento personal. 📚" };
    }
    case "abundancia": {
      return { sourceModule:"abundancia", sourceLabel:"Abundancia", category:"Reflexión",
        text:"Mi nivel de abundancia percibida está en "+affirmationOverallAvg()+"/10 ahora mismo. Cada día trabajo mi mentalidad. ✨" };
    }
    case "gratitud": {
      return { sourceModule:"gratitud", sourceLabel:"Gratitud", category:"Reflexión",
        text:"Hoy me tomé un momento para agradecer. Mi índice de gratitud está en "+gratitudeOverallAvg()+"/10. 🙏" };
    }
    case "creencias": {
      return { sourceModule:"creencias", sourceLabel:"Creencias", category:"Experiencia y aprendizaje",
        text:"Sigo trabajando en interiorizar nuevas creencias — mi promedio de interiorización está en "+icpBeliefsAvgInteriorization()+"/10." };
    }
  }
  return null;
}

/* ---- Render: router y navegación ---- */
/* ================= ANÁLISIS: motor de datos (solo datos reales, nunca inventados) ================= */

/* ---------- utilidades numéricas honestas ---------- */
function analisisRound1(n){ return (n==null || isNaN(n)) ? null : Math.round(n*10)/10; }
function analisisAvg(nums){ if(!nums || !nums.length) return null; var s=0; for(var i=0;i<nums.length;i++) s+=nums[i]; return s/nums.length; }
function analisisMin(nums){ return (nums && nums.length) ? Math.min.apply(null,nums) : null; }
function analisisMax(nums){ return (nums && nums.length) ? Math.max.apply(null,nums) : null; }
function analisisFmtShort(s){
  var d = parseISO(s);
  var months = ["ene","feb","mar","abr","may","jun","jul","ago","sep","oct","nov","dic"];
  return d.getDate()+" "+months[d.getMonth()];
}

/* Estadísticas honestas de una serie [{date,value}]: nunca rellena huecos, nunca asume cero. */
function analisisSeriesStats(points){
  if(!points || !points.length) return {n:0, avg:null, min:null, max:null, last:null, lastDate:null, first:null, firstDate:null};
  var vals = points.map(function(p){ return p.value; });
  var last = points[points.length-1], first = points[0];
  return { n:points.length, avg:analisisAvg(vals), min:analisisMin(vals), max:analisisMax(vals), last:last.value, lastDate:last.date, first:first.value, firstDate:first.date };
}
/* Tendencia honesta: compara el promedio de la primera mitad vs. la segunda mitad de los puntos REALES.
   Con menos de 4 puntos la muestra es insuficiente para hablar de tendencia — se dice explícitamente. */
function analisisTrend(points){
  if(!points || points.length<4) return {dir:"na", n: points?points.length:0};
  var mid = Math.floor(points.length/2);
  var a1 = analisisAvg(points.slice(0,mid).map(function(p){return p.value;}));
  var a2 = analisisAvg(points.slice(mid).map(function(p){return p.value;}));
  var diff = a2-a1;
  var dir = Math.abs(diff)<0.4 ? "flat" : (diff>0 ? "up" : "down");
  return {dir:dir, n:points.length, from:analisisRound1(a1), to:analisisRound1(a2)};
}
function analisisTrendLabel(trend){
  if(trend.dir==="na") return "Muestra insuficiente para ver una tendencia (se necesitan al menos 4 registros; hay "+trend.n+").";
  if(trend.dir==="flat") return "Estable en los últimos registros.";
  return trend.dir==="up" ? "En aumento en los últimos registros." : "En descenso en los últimos registros.";
}

/* ---------- construcción de series a partir de datos reales ya existentes ---------- */
function analisisDaySeries(extractFn){
  var out = [];
  allDayKeysSorted().forEach(function(k){
    if(!state.days[k]) return; // solo días con un registro realmente guardado
    var v = extractFn(k);
    if(v==null) return;
    out.push({date:k, value:v});
  });
  return out;
}
function analisisReadPctSeries(fieldKey, idsList){
  if(!idsList || !idsList.length) return [];
  return analisisDaySeries(function(k){
    var day = getDay(k);
    var m = day[fieldKey]||{};
    var cnt = 0; idsList.forEach(function(id){ if(m[id]) cnt++; });
    return Math.round(cnt/idsList.length*100);
  });
}
function analisisNutricionSeries(){
  var out = [];
  allDayKeysSorted().forEach(function(k){
    var raw = state.days[k];
    if(raw && raw.nutrition && typeof raw.nutrition.healthy==="boolean"){
      out.push({date:k, value: raw.nutrition.healthy?100:0});
    }
  });
  return out;
}
/* Promedio global de calificaciones 1-10 a lo largo del tiempo, reconstruido a partir de los
   registros reales de cada ítem (forward-fill honesto: el tamaño de muestra crece a medida que
   el usuario califica más ítems por primera vez — nunca se inventa un valor para un ítem no calificado). */
function analisisRatingAvgSeries(ratingsMap, idList){
  var events = [];
  (idList||[]).forEach(function(id){
    var r = ratingsMap[id];
    if(r && Array.isArray(r.log)){
      r.log.forEach(function(e){ if(e && e.date!=null && typeof e.value==="number") events.push({date:e.date, id:id, value:e.value}); });
    }
  });
  if(!events.length) return [];
  var dates = [];
  events.forEach(function(e){ if(dates.indexOf(e.date)===-1) dates.push(e.date); });
  dates.sort();
  var current = {}, out = [];
  dates.forEach(function(d){
    events.filter(function(e){ return e.date===d; }).forEach(function(e){ current[e.id]=e.value; });
    var vals = Object.keys(current).map(function(k){ return current[k]; });
    out.push({date:d, value: analisisRound1(analisisAvg(vals)), n: vals.length, total: (idList||[]).length});
  });
  return out;
}
/* "Mentalidad": combina los logs de Abundancia, Gratitud, Creencias y Perdón (cuatro fuentes
   de calificación distintas) en una sola serie diaria, igual que analisisRatingAvgSeries pero
   fusionando varias fuentes en vez de una. */
function analisisMentalidadSeries(){
  var events = [];
  function collect(map, ids, prefix){
    (ids||[]).forEach(function(id){
      var r = map[id];
      if(r && Array.isArray(r.log)){
        r.log.forEach(function(e){ if(e && e.date!=null && typeof e.value==="number") events.push({date:e.date, key:prefix+id, value:e.value}); });
      }
    });
  }
  collect(state.affirmationRatings, state.affirmationsList.map(function(a){return a.id;}), "a_");
  collect(state.gratitudeRatings, state.gratitudeList.map(function(g){return g.id;}), "g_");
  collect(state.icpBeliefRatings, state.icpBeliefsList.map(function(b){return b.id;}), "b_");
  state.forgivenessItems.forEach(function(it){
    (it.log||[]).forEach(function(e){ if(e && e.date!=null && typeof e.value==="number") events.push({date:e.date, key:"p_"+it.id, value:e.value}); });
  });
  if(!events.length) return [];
  var dates = [];
  events.forEach(function(e){ if(dates.indexOf(e.date)===-1) dates.push(e.date); });
  dates.sort();
  var current = {}, out = [];
  dates.forEach(function(d){
    events.filter(function(e){ return e.date===d; }).forEach(function(e){ current[e.key]=e.value; });
    var vals = Object.keys(current).map(function(k){ return current[k]; });
    out.push({date:d, value: analisisRound1(analisisAvg(vals))});
  });
  return out;
}
function analisisHistorySeries(history, keyList){
  return (history||[]).map(function(h){
    var ratings = h.ratings||{};
    var vals = (keyList||[]).map(function(k){ return ratings[k]; }).filter(function(v){ return typeof v==="number"; });
    return {date:h.id, value: vals.length ? analisisRound1(analisisAvg(vals)) : null, n: vals.length, total:(keyList||[]).length};
  }).filter(function(p){ return p.value!=null; });
}
function analisisTalleresHorasSeries(){
  var byDate = {};
  state.icpWorkshops.forEach(function(w){
    (w.dailyLog||[]).forEach(function(e){
      if(!e || !e.date) return;
      var h = parseFloat(e.hours)||0;
      byDate[e.date] = (byDate[e.date]||0) + h;
    });
  });
  return Object.keys(byDate).sort().map(function(d){ return {date:d, value: Math.round(byDate[d]*100)/100}; });
}
function analisisEntrenamientoFisicoSeries(){
  var byDate = {};
  state.fisicoEntrenamientos.forEach(function(e){
    if(!e.date) return;
    var cnt = (e.exercises||[]).length;
    byDate[e.date] = (byDate[e.date]||0) + cnt;
  });
  return Object.keys(byDate).sort().map(function(d){ return {date:d, value: byDate[d]}; });
}
function analisisPensamientosSeries(){
  var byDate = {};
  state.icpThoughts.forEach(function(t){
    if(!t.datetime) return;
    var d = t.datetime.slice(0,10);
    if(!byDate[d]) byDate[d]=[];
    if(typeof t.intensity==="number") byDate[d].push(t.intensity);
    else byDate[d].push(null);
  });
  var dates = Object.keys(byDate).sort();
  var intensidad = [], frecuencia = [];
  dates.forEach(function(d){
    var arr = byDate[d];
    frecuencia.push({date:d, value: arr.length});
    var nums = arr.filter(function(v){ return typeof v==="number"; });
    if(nums.length) intensidad.push({date:d, value: analisisRound1(analisisAvg(nums)), n: nums.length});
  });
  return {intensidad:intensidad, frecuencia:frecuencia};
}

/* ---------- catálogo de variables (dinámico, reconstruido en cada lectura a partir del state real) ---------- */
function analisisVariables(){
  var out = [];
  function add(id,label,dim,unit,desc,points){ out.push({id:id, label:label, dim:dim, unit:unit, desc:desc, points: points||[]}); }
  var affIds = state.affirmationsList.map(function(a){ return a.id; });
  var gratIds = state.gratitudeList.map(function(g){ return g.id; });
  var belIds = state.icpBeliefsList.map(function(b){ return b.id; });
  var pens = analisisPensamientosSeries();

  add("afirmaciones_lectura","Lectura de afirmaciones de abundancia","espiritual","%","% de las "+affIds.length+" afirmaciones leídas, en cada día con algún registro guardado.", analisisReadPctSeries("affirmationsRead",affIds));
  add("afirmaciones_interiorizacion","Interiorización de afirmaciones","espiritual","/10","Promedio de tu calificación 1-10 en las afirmaciones calificadas al menos una vez.", analisisRatingAvgSeries(state.affirmationRatings,affIds));
  add("gratitud_lectura","Lectura de gratitud diaria","espiritual","%","% de los "+gratIds.length+" agradecimientos leídos, en cada día con algún registro guardado.", analisisReadPctSeries("gratitudeRead",gratIds));
  add("gratitud_interiorizacion","Interiorización de gratitud","espiritual","/10","Promedio de tu calificación 1-10 en los agradecimientos calificados al menos una vez.", analisisRatingAvgSeries(state.gratitudeRatings,gratIds));
  add("mentalidad_indice","Índice de mentalidad","espiritual","/10","Promedio combinado de tus calificaciones 1-10 en Abundancia, Gratitud, Creencias y Perdón — tu mentalidad en un solo número.", analisisMentalidadSeries());
  add("valores_promedio","Promedio de la rueda de valores","espiritual","/10","Promedio de tus "+VALUES.length+" valores en cada autoevaluación guardada.", analisisHistorySeries(state.valuesHistory, VALUES));

  add("creencias_lectura","Lectura de creencias ICP","mental","%","% de tus creencias actuales leídas, en cada día con algún registro guardado.", analisisReadPctSeries("icpBeliefsRead",belIds));
  add("creencias_interiorizacion","Interiorización de creencias","mental","/10","Promedio de tu calificación 1-10 en las creencias calificadas al menos una vez.", analisisRatingAvgSeries(state.icpBeliefRatings,belIds));
  add("principios_promedio","Promedio de nivel de conciencia","mental","/10","Promedio de los "+PRINCIPLES.length+" comportamientos de un ser evolucionado en cada autoevaluación guardada.", analisisHistorySeries(state.principlesHistory, PRINCIPLES.map(function(p){return p.title;})));

  add("pensamientos_intensidad","Intensidad emocional registrada","emocional","/10","Promedio diario de intensidad (1-10) de los pensamientos que registraste ese día.", pens.intensidad);
  add("pensamientos_frecuencia","Frecuencia de pensamientos registrados","emocional","/día","Cuántos pensamientos registraste cada día que registraste al menos uno.", pens.frecuencia);

  add("entrenamiento_fisico","Ejercicios registrados por sesión","fisico","","Ejercicios registrados cada día que entrenaste (Cuerpo → Registro).", analisisEntrenamientoFisicoSeries());
  FISICO_MEASURE_FIELDS.forEach(function(f){
    add("medida_"+f.key, f.label, "fisico", " "+f.unit, "Tu "+f.label.toLowerCase()+" en cada medición guardada.", fisicoMedidaSeries(f.key));
  });

  add("nutricion_saludable","Alimentación saludable","conductual","%","Días marcados como alimentación saludable (100) o no (0) — solo en los días donde registraste esta respuesta.", analisisNutricionSeries());
  add("talleres_horas_dia","Horas en talleres de crecimiento","conductual","h","Horas registradas en tus talleres, en cada día con dedicación registrada.", analisisTalleresHorasSeries());

  return out;
}
function analisisVariableById(id){ return analisisVariables().filter(function(v){ return v.id===id; })[0] || null; }

/* ---------- gráficos adicionales (mismo estilo que ringSVG/radarSVG/barsSVG/sparklineSVG) ---------- */
function lineChartSVG(points, opts){
  opts = opts||{};
  var w = opts.w||560, h = opts.h||170, pad = {l:34,r:14,t:16,b:24};
  if(!points || points.length<2){
    return '<svg width="100%" height="'+h+'" viewBox="0 0 '+w+' '+h+'"><text x="'+(w/2)+'" y="'+(h/2)+'" text-anchor="middle" font-size="12" fill="var(--muted)">No hay suficientes registros para graficar ('+(points?points.length:0)+')</text></svg>';
  }
  var vals = points.map(function(p){ return p.value; });
  var min = Math.min.apply(null,vals), max = Math.max.apply(null,vals);
  if(opts.min!=null) min = Math.min(min, opts.min);
  if(opts.max!=null) max = Math.max(max, opts.max);
  if(min===max){ min -= 1; max += 1; }
  var innerW = w-pad.l-pad.r, innerH = h-pad.t-pad.b, baseY = pad.t+innerH;
  var step = innerW/(points.length-1);
  function xFor(i){ return pad.l+i*step; }
  function yFor(v){ return pad.t+innerH-((v-min)/(max-min))*innerH; }
  function fmt(v){ return (Math.round(v*10)/10)+(opts.unit||''); }
  var pts = points.map(function(p,i){ return [xFor(i), yFor(p.value)]; });
  var useGrad = tvIsDefaultColor(opts.color), gid = tvUid('l'), aid = tvUid('la');
  var stroke = useGrad ? 'url(#'+gid+')' : opts.color;
  var dotStroke = useGrad ? 'var(--chart-3)' : opts.color;
  var line = tvMonotonePath(pts);
  var last = pts[pts.length-1];
  var area = line+' L'+last[0].toFixed(1)+','+baseY+' L'+pts[0][0].toFixed(1)+','+baseY+' Z';
  var grid = [0,1/3,2/3,1].map(function(f){
    var y = (pad.t+innerH*f).toFixed(1);
    return '<line class="'+(f===1?'tv-grid':'tv-grid-dash')+'" x1="'+pad.l+'" y1="'+y+'" x2="'+(w-pad.r)+'" y2="'+y+'"/>';
  }).join("");
  var ylab = '<text class="tv-axis" x="'+(pad.l-8)+'" y="'+(pad.t+3)+'" text-anchor="end">'+esc(fmt(max))+'</text>'+
    '<text class="tv-axis" x="'+(pad.l-8)+'" y="'+(baseY+3)+'" text-anchor="end">'+esc(fmt(min))+'</text>';
  var mid = Math.floor((points.length-1)/2);
  var xlab = '<text class="tv-axis" x="'+pad.l+'" y="'+(h-5)+'">'+analisisFmtShort(points[0].date)+'</text>'+
    (points.length>4 ? '<text class="tv-axis" x="'+xFor(mid).toFixed(1)+'" y="'+(h-5)+'" text-anchor="middle">'+analisisFmtShort(points[mid].date)+'</text>' : '')+
    '<text class="tv-axis" x="'+(w-pad.r)+'" y="'+(h-5)+'" text-anchor="end">'+analisisFmtShort(points[points.length-1].date)+'</text>';
  var showDots = points.length<=40;
  var dots = pts.map(function(p,i){
    var isLast = i===pts.length-1;
    if(!showDots && !isLast) return '';
    var tip = analisisFmtShort(points[i].date)+' · '+fmt(points[i].value);
    return '<g class="tv-dotwrap">'+
      (isLast ? '<circle class="tv-pop" style="--d:'+(i*16)+'ms" cx="'+p[0].toFixed(1)+'" cy="'+p[1].toFixed(1)+'" r="9" fill="'+dotStroke+'" fill-opacity=".14"/>' : '')+
      '<circle class="tv-dot tv-pop" style="--d:'+(i*16)+'ms" cx="'+p[0].toFixed(1)+'" cy="'+p[1].toFixed(1)+'" r="'+(isLast?4:3)+'" stroke="'+dotStroke+'"/>'+
      '<circle class="tv-hit" cx="'+p[0].toFixed(1)+'" cy="'+p[1].toFixed(1)+'" r="11" data-tip="'+esc(tip)+'"/>'+
    '</g>';
  }).join("");
  return '<svg class="tv-chart tv-line" data-chart-key="'+tvKey('line',vals)+'" width="100%" height="'+h+'" viewBox="0 0 '+w+' '+h+'" preserveAspectRatio="xMidYMid meet" role="img" aria-label="Gráfico de evolución" style="overflow:visible;">'+
    '<defs>'+(useGrad ? tvBrandGrad(gid,pad.l,0,w-pad.r,0) : '')+tvAreaGrad(aid, useGrad?'var(--chart-2)':opts.color, pad.t, baseY)+'</defs>'+
    grid+ylab+
    '<path class="tv-area" d="'+area+'" fill="url(#'+aid+')"/>'+
    '<path class="tv-draw" d="'+line+'" pathLength="1" stroke-dasharray="1" fill="none" stroke="'+stroke+'" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/>'+
    dots+xlab+
  '</svg>';
}
/* Mapa de calor del recorrido. fmtFn (opcional) formatea el valor del tooltip; por defecto
   100 = "con registro" (así lo usa "Constancia de registro"). */
function heatmapSVG(pointsMap, fromISO, toISO_, colorVar, fmtFn){
  colorVar = colorVar || '--accent';
  var from = parseISO(fromISO), to = parseISO(toISO_);
  var days = Math.round((to-from)/86400000)+1;
  if(days<1) days=1;
  if(days>366) days=366;
  var cell=12, gap=3, left=22, top=16;
  var startDow = from.getDay();
  var weeks = Math.ceil((startDow+days)/7);
  var w = left + weeks*(cell+gap), h = top + 7*(cell+gap);
  var months = ["ene","feb","mar","abr","may","jun","jul","ago","sep","oct","nov","dic"];
  var todayStr = todayISO(), cells = "", mlabels = "", lastLabelCol = -9;
  for(var i=0;i<days;i++){
    var dISO = addDaysISO(fromISO, i);
    var dObj = parseISO(dISO);
    var col = Math.floor((startDow+i)/7), row = (startDow+i)%7;
    var x = left+col*(cell+gap), y = top+row*(cell+gap);
    var has = Object.prototype.hasOwnProperty.call(pointsMap, dISO);
    var v = has ? pointsMap[dISO] : null;
    var fill = v==null ? 'var(--surface-2)' : ('color-mix(in srgb, var('+colorVar+') '+Math.max(18,Math.min(100,Math.round(v)))+'%, var(--surface-2))');
    var label = v==null ? 'sin registro' : (fmtFn ? fmtFn(v) : (v>=100 ? 'con registro' : Math.round(v)+' %'));
    var future = dISO > todayStr;
    if(future){ fill = 'transparent'; label = 'por venir'; }
    cells += '<rect class="tv-cell'+(dISO===todayStr?' tv-today':'')+(future?' tv-future':'')+'" style="--d:'+(col*12)+'ms" x="'+x+'" y="'+y+'" width="'+cell+'" height="'+cell+'" rx="3" fill="'+fill+'"'+(future?' stroke="var(--border)" stroke-width="1"':'')+' data-tip="'+esc(fmtDateLong(dISO)+' · '+label)+'"/>';
    if((i===0 || dObj.getDate()===1) && col-lastLabelCol>=3){
      mlabels += '<text class="tv-axis" x="'+x+'" y="'+(top-5)+'" font-size="9">'+months[dObj.getMonth()]+'</text>';
      lastLabelCol = col;
    }
  }
  var dowLabels = ['D','L','M','M','J','V','S'].map(function(l,i){
    return (i%2===1) ? '<text class="tv-axis" x="0" y="'+(top+i*(cell+gap)+cell-2)+'" font-size="8.5">'+l+'</text>' : '';
  }).join("");
  return '<svg class="tv-chart tv-heat" data-chart-key="'+tvKey('heat',[fromISO,toISO_,Object.keys(pointsMap).length])+'" width="100%" height="'+h+'" viewBox="0 0 '+w+' '+h+'" role="img" aria-label="Mapa de calor de constancia" style="max-width:'+w+'px;overflow:visible;">'+mlabels+dowLabels+cells+'</svg>';
}

/* ---------- correlación (siempre con su propia advertencia de no-causalidad) ---------- */
function pearsonCorrelation(pointsA, pointsB){
  var mapB = {}; (pointsB||[]).forEach(function(p){ mapB[p.date]=p.value; });
  var pairs = [];
  (pointsA||[]).forEach(function(p){ if(Object.prototype.hasOwnProperty.call(mapB,p.date)) pairs.push([p.value, mapB[p.date]]); });
  var n = pairs.length;
  if(n<5) return {n:n, r:null};
  var xs = pairs.map(function(p){return p[0];}), ys = pairs.map(function(p){return p[1];});
  var mx = analisisAvg(xs), my = analisisAvg(ys);
  var num=0, dx2=0, dy2=0;
  for(var i=0;i<n;i++){ var dx=xs[i]-mx, dy=ys[i]-my; num+=dx*dy; dx2+=dx*dx; dy2+=dy*dy; }
  var den = Math.sqrt(dx2*dy2);
  var r = den>0 ? num/den : 0;
  return {n:n, r: Math.round(r*100)/100};
}

/* ---------- comparación de periodos ---------- */
var ANALISIS_COMPARE_MODES = [
  {id:"hoy_ayer", label:"Hoy vs. ayer"},
  {id:"semana", label:"Esta semana vs. anterior"},
  {id:"mes", label:"Este mes vs. anterior"},
  {id:"dia1_hoy", label:"Primeros 7 días vs. últimos 7"},
  {id:"rango", label:"Rango personalizado"}
];
function analisisPeriodAgg(points, fromISO, toISO_){
  var sub = (points||[]).filter(function(p){ return p.date>=fromISO && p.date<=toISO_; });
  if(!sub.length) return {n:0, avg:null};
  return {n:sub.length, avg: analisisRound1(analisisAvg(sub.map(function(p){ return p.value; })))};
}
function analisisComparePeriods(points, periodKey){
  var today = todayISO();
  var ranges;
  if(periodKey==="hoy_ayer"){
    ranges = [{label:"Ayer", from:addDaysISO(today,-1), to:addDaysISO(today,-1)}, {label:"Hoy", from:today, to:today}];
  } else if(periodKey==="mes"){
    ranges = [{label:"Mes anterior", from:addDaysISO(today,-59), to:addDaysISO(today,-30)}, {label:"Este mes", from:addDaysISO(today,-29), to:today}];
  } else if(periodKey==="dia1_hoy"){
    ranges = [{label:"Primeros 7 días", from:START_DATE, to:addDaysISO(START_DATE,6)}, {label:"Últimos 7 días", from:addDaysISO(today,-6), to:today}];
  } else {
    ranges = [{label:"Semana anterior", from:addDaysISO(today,-13), to:addDaysISO(today,-7)}, {label:"Esta semana", from:addDaysISO(today,-6), to:today}];
  }
  return ranges.map(function(r){
    var agg = analisisPeriodAgg(points, r.from, r.to);
    return {label:r.label, from:r.from, to:r.to, n:agg.n, avg:agg.avg};
  });
}

/* ---------- reflexiones de texto del usuario (lecciones de Propósito, transformación de creencias) ---------- */
function lpReflectionLines(lessonsFlat, progressMap, label){
  var lines = [];
  var any = false;
  lessonsFlat.forEach(function(lesson, idx){
    var entry = progressMap[lesson.id];
    var answers = (entry && Array.isArray(entry.answers)) ? entry.answers : [];
    var hasAny = answers.some(function(a, i){ var ti = lesson.tareasInfo && lesson.tareasInfo[i]; return (a||"").trim() && !(ti && ti.opciones && ti.opciones.length); });
    if(!hasAny) return;
    any = true;
    lines.push("Lección "+(idx+1)+" — \""+lesson.title+"\":");
    lesson.tareas.forEach(function(t,i){
      var a = (answers[i]||"").trim();
      var tInfo = lesson.tareasInfo && lesson.tareasInfo[i];
      if(tInfo && tInfo.opciones && tInfo.opciones.length) return;
      if(a) lines.push("  · Pregunta: "+t+" → Respuesta del usuario: \""+a+"\"");
    });
  });
  return "\nReflexiones escritas por el usuario en las lecciones de "+label+":\n"+
    (any ? lines.join("\n") : "- El usuario todavía no ha respondido ninguna tarea de reflexión.");
}
function analisisBuildReflectionsSummary(){
  var lines = [];
  lines.push(lpReflectionLines(PURPOSE_PROGRAM_LESSONS_FLAT, state.purposeLessonProgress, "Propósito (ICP)"));
  lines.push(lpReflectionLines(PRINCIPIOS_PROGRAM_LESSONS_FLAT, state.principiosLessonProgress, "Nivel de conciencia (ICP)"));
  lines.push(lpReflectionLines(VALORES_PROGRAM_LESSONS_FLAT, state.valoresLessonProgress, "Valores (ICP)"));
  lines.push(lpReflectionLines(CREENCIAS_PROGRAM_LESSONS_FLAT, state.creenciasLessonProgress, "Creencias (ICP)"));
  lines.push(lpReflectionLines(GRATITUD_ICP_PROGRAM_LESSONS_FLAT, state.gratitudIcpLessonProgress, "Gratitud (ICP)"));
  lines.push(lpReflectionLines(ABUNDANCIA_ICP_PROGRAM_LESSONS_FLAT, state.abundanciaIcpLessonProgress, "Abundancia (ICP)"));
  lines.push(lpReflectionLines(EMOCIONES_ICP_PROGRAM_LESSONS_FLAT, state.emocionesIcpLessonProgress, "Emociones (ICP)"));
  lines.push(lpReflectionLines(VISUALIZACION_ICP_PROGRAM_LESSONS_FLAT, state.visualizacionIcpLessonProgress, "Visualización (ICP)"));
  var beliefItems = state.icpBeliefTransforms.filter(function(b){ return (b.text||"").trim() || (b.transformed||"").trim(); });
  if(beliefItems.length){
    lines.push("\nTransformación de creencias que el usuario registró en ICP (creencia actual → cómo la está transformando):");
    beliefItems.forEach(function(b){
      lines.push("- Creencia: \""+(b.text||"(sin escribir)")+"\" → Transformación: \""+(b.transformed||"(sin escribir)")+"\"");
    });
  }
  return lines.join("\n");
}
/* ---------- resumen de datos reales para la IA (nunca se envían registros crudos, solo estadísticas) ---------- */
function analisisBuildDataSummary(fromISO, toISO_){
  var vars = analisisVariables();
  var lines = [];
  lines.push("Hoy es el día "+dayNumberFor(todayISO())+" de "+TOTAL_DAYS+" de The Value (fecha "+todayISO()+").");
  ANALISIS_DIMENSIONS.forEach(function(dim){
    var inDim = vars.filter(function(v){ return v.dim===dim.id; });
    if(!inDim.length){ lines.push("\nDimensión "+dim.label+": sin variables con datos reales todavía."); return; }
    lines.push("\nDimensión "+dim.label+":");
    inDim.forEach(function(v){
      var pts = v.points;
      if(fromISO && toISO_) pts = pts.filter(function(p){ return p.date>=fromISO && p.date<=toISO_; });
      var st = analisisSeriesStats(pts);
      if(st.n===0){ lines.push("- "+v.label+": sin datos registrados en este periodo."); return; }
      var tr = analisisTrend(pts);
      var trTxt = tr.dir==="na" ? "tendencia no calculable (muestra insuficiente)" : (tr.dir==="flat"?"estable":(tr.dir==="up"?"en aumento":"en descenso"));
      lines.push("- "+v.label+" (unidad: "+(v.unit||"—")+"): "+st.n+" registros · último="+st.last+" el "+st.lastDate+" · promedio="+analisisRound1(st.avg)+" · mínimo="+st.min+" · máximo="+st.max+" · tendencia="+trTxt);
    });
  });
  lines.push("\nDimensiones o aspectos que el usuario podría preguntar pero que la app NO tiene registrados todavía como datos reales (nunca inventes cifras sobre esto, dilo con honestidad si preguntan): sueño/descanso, energía diaria, estrés numérico, productividad o gestión del tiempo, relaciones/familia/amistades medibles, autoestima o confianza como número independiente.");
  lines.push(analisisBuildReflectionsSummary());
  return lines.join("\n");
}
function analisisSystemPreamble(){
  return "Eres el asistente de autoconocimiento integrado en la app personal 'The Value' de este usuario. Tu única fuente de información son los datos reales que te entrego a continuación — nunca inventes cifras, variables o resultados que no estén ahí.\n\n"+
  "Reglas que debes seguir SIEMPRE, sin excepción:\n"+
  "1. Cuando sea pertinente, diferencia explícitamente: Hechos observados (lo que literalmente muestran los datos) — Patrones estadísticos (tendencias o relaciones calculadas) — Hipótesis o posibles explicaciones (ideas razonables, nunca certezas) — Recomendaciones (sugerencias concretas y accionables).\n"+
  "2. Nunca presentes una correlación como si fuera causalidad.\n"+
  "3. Nunca realices diagnósticos psicológicos ni afirmes condiciones de salud física o mental.\n"+
  "4. Cuando cites una cifra o tendencia, menciona también cuántos registros reales la respaldan.\n"+
  "5. Si el usuario pregunta por algo sin datos suficientes o no registrado, dilo con honestidad en vez de rellenar con generalidades motivacionales vacías.\n"+
  "6. Responde siempre en español, en un tono cálido, cercano, claro y breve.\n"+
  "7. Además de las cifras, más abajo recibirás las reflexiones de texto reales que el usuario escribió en sus lecciones de Propósito y en su transformación de creencias. Puedes analizarlas para identificar patrones de pensamiento, señalar con delicadeza cuando una respuesta parece contradecir algo que el usuario escribió en otra lección o creencia (citando exactamente qué escribió en cada caso), y ofrecerle enseñanza u orientación concreta basada en sus propias palabras. Nunca inventes una contradicción que no esté respaldada por texto real citado, y sigue sin diagnosticar condiciones psicológicas.\n\n"+
  "Estos son los datos reales y actuales del usuario:\n";
}
function analisisEspejoBuildMessages(question){
  var msgs = [];
  msgs.push({role:"user", content: analisisSystemPreamble()+analisisBuildDataSummary()});
  msgs.push({role:"assistant", content:"Entendido. Analizaré únicamente estos datos reales, diferenciando hechos, patrones, hipótesis y recomendaciones, sin diagnósticos ni causalidad. ¿Qué te gustaría explorar?"});
  state.analisisEspejoMessages.forEach(function(m){ if(!m.error) msgs.push({role:m.role, content:m.content}); });
  msgs.push({role:"user", content:question});
  return msgs;
}
function analisisAskEspejo(question){
  question = (question||"").trim();
  if(!question || state.analisisEspejoBusy) return;
  state.analisisEspejoMessages.push({role:"user", content:question});
  state.analisisEspejoBusy = true;
  renderAnalisis();
  if(!window.claude || !window.claude.use){ state.analisisEspejoUnavailable = true; state.analisisEspejoBusy=false; renderAnalisis(); return; }
  window.claude.use("sample").then(function(sample){
    if(!sample){ state.analisisEspejoUnavailable = true; state.analisisEspejoBusy=false; renderAnalisis(); return; }
    var msgs = analisisEspejoBuildMessages(question);
    sample(msgs, {cache:false}).then(function(res){
      state.analisisEspejoMessages.push({role:"assistant", content:(res&&res.text)||"No obtuve una respuesta."});
      state.analisisEspejoBusy = false;
      renderAnalisis();
    }).catch(function(e){
      var code = e && e.code;
      if(code==="not_granted"){ state.analisisEspejoUnavailable = true; }
      else if(code==="rate_limited"){ state.analisisEspejoMessages.push({role:"assistant", content:"Se alcanzó el límite de consultas por ahora — intenta de nuevo en unos minutos.", error:true}); }
      else { state.analisisEspejoMessages.push({role:"assistant", content:(e&&e.text)||"No pude completar la consulta en este momento.", error:true}); }
      state.analisisEspejoBusy = false;
      renderAnalisis();
    });
  }).catch(function(){ state.analisisEspejoUnavailable = true; state.analisisEspejoBusy=false; renderAnalisis(); });
}

/* ---------- informes automáticos ---------- */
var ANALISIS_REPORT_KINDS = [
  {id:"semana", label:"Informe semanal"},
  {id:"mes", label:"Informe mensual"},
  {id:"300dias", label:"Informe de los 300 días"}
];
function analisisReportRange(kind){
  var today = todayISO();
  if(kind==="semana") return {from:addDaysISO(today,-6), to:today, label:"Semana del "+fmtDateLong(addDaysISO(today,-6))+" al "+fmtDateLong(today)};
  if(kind==="mes") return {from:addDaysISO(today,-29), to:today, label:"Últimos 30 días (hasta "+fmtDateLong(today)+")"};
  return {from:START_DATE, to:today, label:"Reto completo: día 1 a día "+clamp(dayNumberFor(today),0,TOTAL_DAYS)};
}
function analisisReportPrompt(kind, range){
  var sections = kind==="300dias"
    ? "Resumen ejecutivo del recorrido completo; Logros y constancia; Patrones estadísticos observados; Hipótesis razonables; Recomendaciones para lo que resta del reto; Nota de alcance (muestra y frecuencia de registro)."
    : "Resumen ejecutivo del periodo; Hechos observados; Patrones estadísticos; Hipótesis o posibles explicaciones; Recomendaciones concretas; Nota de alcance (muestra y frecuencia de registro).";
  return analisisSystemPreamble()+analisisBuildDataSummary(range.from, range.to)+
    "\n\nGenera un informe de tipo '"+range.label+"' con estas secciones, cada una con un título corto en negrita usando doble asterisco (**Título**) seguido de un párrafo breve: "+sections+
    " Usa solo los datos de arriba. Si una sección no tiene suficiente información real, dilo explícitamente en esa sección en vez de inventar contenido.";
}
function analisisReportsPersist(){
  if(!state.db) return;
  uDoc("config/analisisReports").update({items: state.analisisReports}).catch(function(){
    uDoc("config/analisisReports").set({items: state.analisisReports}).catch(function(e2){ console.error("analisisReports write failed", e2); });
  });
}
function analisisGenerateReport(kind){
  if(state.analisisReportBusy) return;
  state.analisisReportBusy = kind;
  renderAnalisis();
  if(!window.claude || !window.claude.use){ state.analisisReportBusy=null; state.analisisEspejoUnavailable=true; renderAnalisis(); return; }
  var range = analisisReportRange(kind);
  window.claude.use("sample").then(function(sample){
    if(!sample){ state.analisisReportBusy=null; state.analisisEspejoUnavailable=true; renderAnalisis(); return; }
    sample(analisisReportPrompt(kind, range), {cache:false}).then(function(res){
      var report = { id:"rep_"+Date.now()+"_"+Math.random().toString(36).slice(2,7), kind:kind, label:range.label, rangeFrom:range.from, rangeTo:range.to, generatedAt: new Date().toISOString(), text:(res&&res.text)||"" };
      state.analisisReports.unshift(report);
      if(state.analisisReports.length>12) state.analisisReports = state.analisisReports.slice(0,12);
      analisisReportsPersist();
      state.analisisReportBusy = null;
      renderAnalisis();
    }).catch(function(e){
      state.analisisReportBusy = null;
      if(e && e.code==="not_granted") state.analisisEspejoUnavailable = true;
      renderAnalisis();
    });
  }).catch(function(){ state.analisisReportBusy=null; state.analisisEspejoUnavailable=true; renderAnalisis(); });
}
function analisisDeleteReport(id){
  state.analisisReports = state.analisisReports.filter(function(r){ return r.id!==id; });
  analisisReportsPersist();
}
function analisisRenderReportText(text){
  var e1 = esc(text||"");
  e1 = e1.replace(/\*\*(.+?)\*\*/g, '<b>$1</b>');
  return e1.split(/\n{2,}/).map(function(p){ return '<p style="margin:0 0 10px;">'+p.replace(/\n/g,'<br>')+'</p>'; }).join("");
}

/* ---------- índice normalizado por dimensión (solo variables en % o /10, para el radar) ---------- */
function analisisDimensionIndex(dim){
  var vars = analisisVariables().filter(function(v){ return v.dim===dim && v.points.length; });
  var normed = [];
  vars.forEach(function(v){
    var st = analisisSeriesStats(v.points);
    if(v.unit==="%") normed.push(st.avg/10);
    else if(v.unit==="/10") normed.push(st.avg);
  });
  if(!normed.length) return null;
  return analisisRound1(analisisAvg(normed));
}

/* ================= RENDER: ANÁLISIS ================= */
var ANALISIS_SUBTAB_TITLE = {
  resumen: ["Resumen", "Tu reto de un vistazo: el día de hoy, tu semana y tu evolución reciente."],
  dashboard: ["Panel general", "Una mirada honesta a lo que realmente has registrado en The Value."],
  variables: ["Catálogo de variables", "Cada dato real que registras, con su evolución, promedio y tamaño de muestra."],
  dimensiones: ["Dimensiones de tu evolución", "Tus datos agrupados en seis dimensiones humanas, solo donde hay información real."],
  comparar: ["Comparar periodos y variables", "Compara momentos de tu recorrido y explora relaciones entre variables, sin confundir correlación con causalidad."],
  espejo: ["Mi espejo personal", "Una conversación con IA basada únicamente en tus datos reales registrados."],
  informes: ["Informes automáticos", "Informes narrativos generados a partir de tus datos reales: semanal, mensual y de los 300 días."]
};
function analisisLoaded(){
  return state.icpWorkshopsLoaded && state.icpBeliefsLoaded && state.icpBeliefsListLoaded && state.affirmationRatingsLoaded && state.affirmationsListLoaded && state.gratitudeListLoaded &&
    state.gratitudeRatingsLoaded && state.fisicoEntrenamientosLoaded && state.fisicoMedidasLoaded && state.valuesLoaded &&
    state.principlesLoaded && state.icpThoughtsLoaded && state.purposeLoaded && state.analisisReportsLoaded &&
    state.icpBeliefTransformsLoaded && state.purposeLessonProgressLoaded &&
    state.principiosLessonProgressLoaded && state.valoresLessonProgressLoaded && state.creenciasLessonProgressLoaded &&
    state.gratitudIcpLessonProgressLoaded && state.abundanciaIcpLessonProgressLoaded && state.emocionesIcpLessonProgressLoaded && state.visualizacionIcpLessonProgressLoaded;
}
function renderAnalisis(){
  var elapsed = state.subscribeStartedAt ? (Date.now()-state.subscribeStartedAt) : 0;
  var meta = ANALISIS_SUBTAB_TITLE[state.analisisSubtab] || ANALISIS_SUBTAB_TITLE.dashboard;
  if(!analisisLoaded()){
    $("#main").innerHTML = moduleBannerHTML("analisis", meta[0]) + loadingOrStuckCard(meta[0], elapsed<=10000);
    var rb = $('#retry-db-load'); if(rb) rb.addEventListener('click', function(){ initDb(); });
    if(elapsed<=10000) setTimeout(function(){ if(state.activeTab==="analisis" && !analisisLoaded()) renderAnalisis(); }, 2000);
    return;
  }
  var head = moduleBannerHTML("analisis", meta[0]);
  var content;
  switch(state.analisisSubtab){
    case "dashboard": content = analisisDashboardHTML(); break;
    case "variables": content = analisisVariablesHTML(); break;
    case "dimensiones": content = analisisDimensionesHTML(); break;
    case "comparar": content = analisisCompararHTML(); break;
    case "concepto": content = tvConceptHTML(); break;
    case "espejo": content = analisisEspejoHTML(); break;
    case "informes": content = analisisInformesHTML(); break;
    case "resumen": content = analisisResumenHTML(); break;
    default: content = analisisResumenHTML();
  }
  $("#main").innerHTML = head + '<div class="config-shell">'+analisisNavHTML()+'<div class="config-body">'+content+'</div></div>';
  wireAnalisisNav();
  switch(state.analisisSubtab){
    case "variables": wireAnalisisVariables(); break;
    case "dimensiones": wireAnalisisDimensiones(); break;
    case "comparar": wireAnalisisComparar(); break;
    case "concepto": tvConceptWire(); break;
    case "espejo": wireAnalisisEspejo(); break;
    case "informes": wireAnalisisInformes(); break;
    default: wireAnalisisDashboard();
  }
}
function analisisNavHTML(){
  return '<nav class="config-nav">'+ANALISIS_SUBTABS.map(function(s){
    return '<button type="button" class="config-nav-btn'+(s.id===state.analisisSubtab?' active':'')+'" data-analisis-sec="'+s.id+'">'+iconSVG(ANALISIS_SUBTAB_ICON[s.id],16)+'<span>'+s.label+'</span></button>';
  }).join('')+'</nav>';
}
function wireAnalisisNav(){
  $all('[data-analisis-sec]').forEach(function(btn){
    btn.addEventListener('click', function(){ state.analisisSubtab = btn.getAttribute('data-analisis-sec'); renderAnalisis(); });
  });
}

/* ---- Dashboard ---- */
function analisisDashboardCardHTML(title, points, unit){
  var st = analisisSeriesStats(points);
  if(st.n===0){
    return '<div class="card"><h2>'+esc(title)+'</h2><p class="sub" style="margin-top:6px;">Todavía no hay datos suficientes registrados para esta variable.</p></div>';
  }
  var tr = analisisTrend(points);
  return '<div class="card"><h2>'+esc(title)+'</h2>'+
    '<div class="row between" style="align-items:flex-end;margin-top:6px;">'+
      '<div><div style="font-size:22px;font-weight:800;">'+st.last+unit+'</div>'+
      '<div class="sub" style="margin:2px 0 0;">Último: '+fmtDateLong(st.lastDate)+' · promedio '+analisisRound1(st.avg)+unit+'</div></div>'+
      sparklineSVG(points.slice(-20).map(function(p){return p.value;}), st.min, st.max, 'var(--accent)', 90, 30)+
    '</div>'+
    '<p class="sub mono" style="margin-top:8px;font-size:11px;">'+st.n+' registro'+(st.n===1?'':'s')+' · '+analisisTrendLabel(tr)+'</p>'+
  '</div>';
}
function analisisDashboardHTML(){
  var vars = analisisVariables();
  function byId(id){ return vars.filter(function(v){ return v.id===id; })[0]; }
  var totalDaysRegistered = allDayKeysSorted().length;
  var dayNum = clamp(dayNumberFor(todayISO()),0,TOTAL_DAYS);
  var html = "";
  html += '<div class="card hero-card"><div class="row between" style="align-items:flex-start;">'+
    '<div><span class="section-head-kicker" style="color:rgba(246,247,255,.75);">'+iconSVG('target',13)+'<span>Análisis · día '+dayNum+' de '+TOTAL_DAYS+'</span></span>'+
    '<h2 style="font-size:22px;margin-top:2px;">Panel honesto de tu evolución</h2>'+
    '<p class="sub">Basado solo en lo que realmente has registrado: '+totalDaysRegistered+' día'+(totalDaysRegistered===1?'':'s')+' con al menos un registro guardado.</p></div>'+
    ringSVG(Math.round(dayNum/TOTAL_DAYS*100),64,'#F6F7FF','rgba(246,247,255,.28)','#F6F7FF')+
  '</div></div>';

  html += '<div class="grid-2">'+
    analisisDashboardCardHTML("Afirmaciones · lectura", byId("afirmaciones_lectura").points, "%") +
    analisisDashboardCardHTML("Afirmaciones · interiorización", byId("afirmaciones_interiorizacion").points, "/10") +
    analisisDashboardCardHTML("Gratitud · lectura", byId("gratitud_lectura").points, "%") +
    analisisDashboardCardHTML("Gratitud · interiorización", byId("gratitud_interiorizacion").points, "/10") +
    analisisDashboardCardHTML("Creencias · lectura", byId("creencias_lectura").points, "%") +
    analisisDashboardCardHTML("Creencias · interiorización", byId("creencias_interiorizacion").points, "/10") +
    analisisDashboardCardHTML("Talleres · horas por día activo", byId("talleres_horas_dia").points, "h") +
    analisisDashboardCardHTML("Alimentación saludable", byId("nutricion_saludable").points, "%") +
    analisisDashboardCardHTML("Entrenamiento · ejercicios por sesión", byId("entrenamiento_fisico").points, "") +
    analisisDashboardCardHTML("Peso corporal", byId("medida_weight").points, " kg") +
    analisisDashboardCardHTML("Intensidad emocional registrada", byId("pensamientos_intensidad").points, "/10") +
    analisisDashboardCardHTML("Frecuencia de pensamientos registrados", byId("pensamientos_frecuencia").points, "/día") +
  '</div>';

  var dimLabels = [], dimRatings = {};
  ANALISIS_DIMENSIONS.forEach(function(d){ var idx = analisisDimensionIndex(d.id); if(idx!=null){ dimLabels.push(d.label); dimRatings[d.label]=idx; } });
  if(dimLabels.length>=3){
    html += '<div class="card"><h2>Radar de dimensiones</h2><p class="sub">Promedio normalizado a escala 1-10 de las variables con porcentaje o calificación 1-10 en cada dimensión (no incluye horas, kilos, cm ni conteos — esas se ven en su propia variable).</p>'+radarSVG(dimRatings,dimLabels)+'</div>';
  }

  var last7 = []; for(var i=6;i>=0;i--) last7.push(icpWorkshopsHoursOn(addDaysISO(todayISO(),-i)));
  html += '<div class="card"><h2>Horas en talleres — últimos 7 días</h2>'+barsSVG(last7, Math.max.apply(null,last7.concat([1])), 'var(--accent-2)')+'</div>';

  var regMap = {}; Object.keys(state.days).forEach(function(k){ regMap[k]=100; });
  html += '<div class="card"><h2>Constancia de registro</h2><p class="sub">Cada celda es un día del reto; coloreada si guardaste al menos un registro ese día.</p>'+heatmapSVG(regMap, START_DATE, todayISO())+'</div>';

  var noDataDims = ANALISIS_DIMENSIONS.filter(function(d){ return !vars.some(function(v){return v.dim===d.id;}); });
  html += '<div class="card"><h2>Dimensiones sin datos suficientes todavía</h2><p class="sub">Para no inventar información, no se muestran cifras de: '+
    (noDataDims.length? noDataDims.map(function(d){return esc(d.label);}).join(", ") : "ninguna — todas las dimensiones tienen al menos una variable.")+
    '. Tampoco se registran todavía (y por lo tanto no aparecen en Análisis): sueño/descanso, energía diaria, estrés numérico, productividad o gestión del tiempo, relaciones/familia/amistades medibles, autoestima como número independiente.</p></div>';
  return html;
}
function wireAnalisisDashboard(){}

/* ---- Variables ---- */
function analisisVariablesHTML(){
  var vars = analisisVariables();
  var filterDim = state.analisisVarFilterDim;
  var shown = filterDim ? vars.filter(function(v){ return v.dim===filterDim; }) : vars;
  var chips = '<div class="row" style="gap:6px;flex-wrap:wrap;margin-bottom:12px;">'+
    '<button type="button" class="community-order-btn'+(!filterDim?' active':'')+'" data-analisis-dimfilter="">Todas</button>'+
    ANALISIS_DIMENSIONS.map(function(d){
      return '<button type="button" class="community-order-btn'+(filterDim===d.id?' active':'')+'" data-analisis-dimfilter="'+d.id+'">'+esc(d.label)+'</button>';
    }).join('')+
  '</div>';
  if(!shown.length) return chips+'<div class="card"><p class="sub" style="text-align:center;">No hay variables en esta dimensión todavía.</p></div>';
  var cards = shown.map(function(v){
    var st = analisisSeriesStats(v.points);
    var open = state.analisisVarSelected===v.id;
    var dimLabel = (ANALISIS_DIMENSIONS.filter(function(d){return d.id===v.dim;})[0]||{}).label || v.dim;
    var html = '<div class="card" style="margin-bottom:10px;">'+
      '<div class="row between" style="align-items:flex-start;">'+
        '<div><span class="pill rest" style="font-size:10px;">'+esc(dimLabel)+'</span>'+
        '<h2 style="margin-top:6px;">'+esc(v.label)+'</h2><p class="sub">'+esc(v.desc)+'</p></div>'+
        '<button type="button" class="btn ghost" data-analisis-varopen="'+v.id+'" style="flex:none;">'+(open?'Cerrar':'Ver evolución')+'</button>'+
      '</div>';
    if(st.n===0){
      html += '<p class="sub" style="margin-top:8px;">Sin datos registrados todavía.</p>';
    } else {
      var tr = analisisTrend(v.points);
      html += '<div class="row" style="gap:18px;flex-wrap:wrap;margin-top:8px;">'+
        stat(st.last+v.unit, "Último ("+fmtDateLong(st.lastDate)+")")+
        stat(analisisRound1(st.avg)+v.unit, "Promedio")+
        stat(st.n, "Muestra")+
      '</div>'+
      '<p class="sub mono" style="font-size:11px;margin-top:4px;">'+analisisTrendLabel(tr)+'</p>';
      if(open) html += '<div style="margin-top:10px;">'+lineChartSVG(v.points,{unit:v.unit})+'</div>';
    }
    html += '</div>';
    return html;
  }).join('');
  return chips+cards;
}
function wireAnalisisVariables(){
  $all('[data-analisis-dimfilter]').forEach(function(btn){
    btn.addEventListener('click', function(){ state.analisisVarFilterDim = btn.getAttribute('data-analisis-dimfilter'); renderAnalisis(); });
  });
  $all('[data-analisis-varopen]').forEach(function(btn){
    btn.addEventListener('click', function(){
      var id = btn.getAttribute('data-analisis-varopen');
      state.analisisVarSelected = (state.analisisVarSelected===id) ? null : id;
      renderAnalisis();
    });
  });
}

/* ---- Dimensiones ---- */
function analisisDimensionesHTML(){
  var vars = analisisVariables();
  return ANALISIS_DIMENSIONS.map(function(dim){
    var inDim = vars.filter(function(v){ return v.dim===dim.id; });
    var withData = inDim.filter(function(v){ return v.points.length>0; });
    var html = '<div class="card"><div class="row" style="gap:10px;align-items:flex-start;">'+
      '<span class="glance-icon" style="background:var(--surface-2);color:var(--accent);">'+iconSVG(dim.icon,16)+'</span>'+
      '<div><h2 style="margin:0;">'+esc(dim.label)+'</h2><p class="sub">'+esc(dim.desc)+'</p></div>'+
    '</div>';
    if(!withData.length){
      html += '<p class="sub" style="margin-top:10px;">Todavía no hay datos reales suficientes en esta dimensión. En cuanto registres información aquí, aparecerá — no se muestran cifras inventadas.</p>';
    } else {
      html += '<div class="grid-2" style="margin-top:10px;">'+withData.map(function(v){
        var st = analisisSeriesStats(v.points);
        return '<div style="padding:10px;border:1px solid var(--border);border-radius:var(--radius);">'+
          '<div style="font-size:12.5px;font-weight:700;">'+esc(v.label)+'</div>'+
          '<div style="font-size:18px;font-weight:800;margin-top:2px;">'+st.last+v.unit+'</div>'+
          '<div class="sub mono" style="font-size:10.5px;">'+st.n+' registro'+(st.n===1?'':'s')+' · promedio '+analisisRound1(st.avg)+v.unit+'</div>'+
        '</div>';
      }).join('')+'</div>';
    }
    html += '</div>';
    return html;
  }).join('');
}
function wireAnalisisDimensiones(){}

/* ---- Comparar ---- */
function analisisCorrResultHTML(){
  var vars = analisisVariables();
  var a = vars.filter(function(v){ return v.id===state.analisisCompareVarA; })[0];
  var b = vars.filter(function(v){ return v.id===state.analisisCompareVarB; })[0];
  if(!a || !b || a.id===b.id) return '<p class="sub">Elige dos variables distintas y calcula.</p>';
  var corr = pearsonCorrelation(a.points, b.points);
  if(corr.n<5) return '<p class="sub">Solo hay '+corr.n+' fecha'+(corr.n===1?'':'s')+' en común entre ambas variables — se necesitan al menos 5 para calcular una correlación con algo de sentido.</p>';
  var strength = Math.abs(corr.r)>=0.7 ? "fuerte" : (Math.abs(corr.r)>=0.4 ? "moderada" : (Math.abs(corr.r)>=0.2 ? "débil" : "prácticamente nula"));
  var dir = corr.r>0 ? "positiva (cuando una sube, la otra tiende a subir)" : (corr.r<0 ? "negativa (cuando una sube, la otra tiende a bajar)" : "nula");
  return '<p><b class="mono" style="font-size:20px;">r = '+corr.r+'</b></p>'+
    '<p class="sub">Correlación '+strength+' y '+dir+', basada en '+corr.n+' fechas con datos de ambas variables. Esto es un patrón estadístico, no una explicación causal — no significa que una provoque la otra.</p>';
}
function analisisCompararHTML(){
  var vars = analisisVariables();
  var mainVar = vars.filter(function(v){ return v.id===state.analisisCompareVarMain; })[0] || vars[0];
  var html = '<div class="card"><h2>Comparar un periodo con otro</h2><p class="sub">Elige qué variable y qué periodos quieres comparar.</p>'+
    '<label class="field">Variable<select id="analisis-cmp-var">'+vars.map(function(v){ return '<option value="'+v.id+'"'+(mainVar&&v.id===mainVar.id?' selected':'')+'>'+esc(v.label)+'</option>'; }).join('')+'</select></label>'+
    '<div class="row" style="gap:6px;flex-wrap:wrap;margin:10px 0;">'+ANALISIS_COMPARE_MODES.map(function(m){
      return '<button type="button" class="community-order-btn'+(state.analisisCompareMode===m.id?' active':'')+'" data-analisis-cmpmode="'+m.id+'">'+esc(m.label)+'</button>';
    }).join('')+'</div>';
  if(state.analisisCompareMode==="rango"){
    html += '<div class="row" style="gap:10px;flex-wrap:wrap;">'+
      '<label class="field">Desde<input type="date" id="analisis-cmp-from" value="'+(state.analisisCompareFrom||START_DATE)+'" min="'+START_DATE+'" max="'+todayISO()+'"></label>'+
      '<label class="field">Hasta<input type="date" id="analisis-cmp-to" value="'+(state.analisisCompareTo||todayISO())+'" min="'+START_DATE+'" max="'+todayISO()+'"></label>'+
    '</div>';
  }
  if(mainVar){
    if(state.analisisCompareMode==="rango"){
      var agg = analisisPeriodAgg(mainVar.points, state.analisisCompareFrom||START_DATE, state.analisisCompareTo||todayISO());
      html += '<div class="stat-grid" style="margin-top:12px;">'+stat(agg.n?(agg.avg+mainVar.unit):"—","Promedio en el rango")+stat(agg.n,"Registros en el rango")+'</div>';
    } else {
      var periods = analisisComparePeriods(mainVar.points, state.analisisCompareMode);
      html += '<div class="stat-grid" style="margin-top:12px;">'+periods.map(function(p){
        return stat(p.n? (p.avg+mainVar.unit) : "sin datos", p.label+" ("+p.n+" reg.)");
      }).join('')+'</div>';
      if(periods.length===2 && periods[0].n && periods[1].n){
        var delta = analisisRound1(periods[1].avg-periods[0].avg);
        html += '<p class="sub mono" style="margin-top:8px;">Diferencia: '+(delta>0?'+':'')+delta+mainVar.unit+'</p>';
      }
    }
  }
  html += '</div>';

  var corrA = state.analisisCompareVarA || vars[0].id;
  var corrB = state.analisisCompareVarB || (vars[1]?vars[1].id:vars[0].id);
  html += '<div class="card"><h2>Explorar relación entre dos variables</h2>'+
    '<p class="sub">Esto calcula una correlación estadística — <b>nunca significa que una cause la otra</b>. Es solo información para explorar posibles conexiones por tu cuenta.</p>'+
    '<div class="row" style="gap:10px;flex-wrap:wrap;">'+
      '<label class="field" style="flex:1;min-width:160px;">Variable A<select id="analisis-corr-a">'+vars.map(function(v){ return '<option value="'+v.id+'"'+(v.id===corrA?' selected':'')+'>'+esc(v.label)+'</option>'; }).join('')+'</select></label>'+
      '<label class="field" style="flex:1;min-width:160px;">Variable B<select id="analisis-corr-b">'+vars.map(function(v){ return '<option value="'+v.id+'"'+(v.id===corrB?' selected':'')+'>'+esc(v.label)+'</option>'; }).join('')+'</select></label>'+
    '</div>'+
    '<button type="button" class="btn primary" id="analisis-corr-run" style="margin-top:10px;">Calcular correlación</button>'+
    '<div id="analisis-corr-result" style="margin-top:12px;">'+analisisCorrResultHTML()+'</div>'+
  '</div>';
  return html;
}
function wireAnalisisComparar(){
  var sel = $('#analisis-cmp-var'); if(sel) sel.addEventListener('change', function(){ state.analisisCompareVarMain = sel.value; renderAnalisis(); });
  $all('[data-analisis-cmpmode]').forEach(function(btn){ btn.addEventListener('click', function(){ state.analisisCompareMode = btn.getAttribute('data-analisis-cmpmode'); renderAnalisis(); }); });
  var f = $('#analisis-cmp-from'); if(f) f.addEventListener('change', function(){ state.analisisCompareFrom = f.value; renderAnalisis(); });
  var t = $('#analisis-cmp-to'); if(t) t.addEventListener('change', function(){ state.analisisCompareTo = t.value; renderAnalisis(); });
  var a = $('#analisis-corr-a'), b = $('#analisis-corr-b'), run = $('#analisis-corr-run');
  if(a) a.addEventListener('change', function(){ state.analisisCompareVarA = a.value; });
  if(b) b.addEventListener('change', function(){ state.analisisCompareVarB = b.value; });
  if(run) run.addEventListener('click', function(){
    state.analisisCompareVarA = a.value; state.analisisCompareVarB = b.value;
    var res = $('#analisis-corr-result'); if(res) res.innerHTML = analisisCorrResultHTML();
  });
}

/* ---- Mi espejo personal ---- */
function analisisEspejoHTML(){
  if(state.analisisEspejoUnavailable){
    return '<div class="card"><h2>Mi espejo personal</h2><p class="sub">Esta función de IA no está disponible en este momento en esta vista (puede requerir tu autorización, o no estar habilitada aquí). Puedes seguir usando el resto de Análisis sin ningún problema.</p></div>';
  }
  var msgs = state.analisisEspejoMessages;
  var html = '<div class="card"><h2>Mi espejo personal</h2>'+
    '<p class="sub">Conversa sobre tu evolución. Las respuestas se basan únicamente en tus datos reales registrados — nunca se inventan resultados, no se presentan correlaciones como causas, y no se hacen diagnósticos.</p></div>';
  html += '<div class="card" style="min-height:200px;">';
  if(!msgs.length){
    html += '<p class="sub" style="text-align:center;padding:20px 0;">Hazme una pregunta sobre tu propia evolución — por ejemplo: "¿Cómo ha evolucionado mi interiorización de creencias?" o "¿Qué patrones ves entre mi alimentación y mi constancia con los talleres?".</p>';
  } else {
    html += '<div class="stack">'+msgs.map(function(m){
      var isUser = m.role==="user";
      return '<div style="display:flex;'+(isUser?'justify-content:flex-end;':'')+'">'+
        '<div style="max-width:80%;padding:10px 13px;border-radius:14px;background:'+(isUser?'var(--accent-soft)':'var(--surface-2)')+';color:'+(m.error?'var(--danger)':'var(--fg)')+';font-size:13.5px;line-height:1.5;white-space:pre-wrap;">'+esc(m.content)+'</div>'+
      '</div>';
    }).join('')+'</div>';
  }
  if(state.analisisEspejoBusy){
    html += '<div class="row" style="gap:8px;align-items:center;margin-top:10px;"><span class="spinner"></span><span class="sub">Pensando con tus datos reales…</span></div>';
  }
  html += '</div>';
  html += '<div class="card"><div class="row" style="gap:8px;">'+
    '<textarea id="analisis-espejo-input" rows="2" placeholder="Escribe tu pregunta…" style="flex:1;"></textarea>'+
    '<button type="button" class="btn primary" id="analisis-espejo-send" '+(state.analisisEspejoBusy?'disabled':'')+'>'+iconSVG('send',16)+'</button>'+
  '</div></div>';
  return html;
}
function wireAnalisisEspejo(){
  var ta = $('#analisis-espejo-input'), btn = $('#analisis-espejo-send');
  function send(){ if(!ta) return; var v = ta.value; ta.value = ""; analisisAskEspejo(v); }
  if(btn) btn.addEventListener('click', send);
  if(ta) ta.addEventListener('keydown', function(e){ if(e.key==="Enter" && !e.shiftKey){ e.preventDefault(); send(); } });
}

/* ---- Informes ---- */
function analisisInformesHTML(){
  var html = '<div class="card"><h2>Generar un informe nuevo</h2><p class="sub">Cada informe se genera con IA a partir de tus datos reales registrados hasta hoy, y queda guardado aquí.</p>'+
    '<div class="row" style="gap:8px;flex-wrap:wrap;">'+ANALISIS_REPORT_KINDS.map(function(k){
      var busy = state.analisisReportBusy===k.id;
      return '<button type="button" class="btn'+(busy?'':' ghost')+'" data-analisis-genreport="'+k.id+'" '+(state.analisisReportBusy?'disabled':'')+'>'+(busy?'Generando…':k.label)+'</button>';
    }).join('')+'</div>';
  if(state.analisisEspejoUnavailable) html += '<p class="sub" style="margin-top:10px;">La generación con IA no está disponible en este momento en esta vista.</p>';
  html += '</div>';
  if(!state.analisisReports.length){
    html += '<div class="card"><p class="sub" style="text-align:center;">Todavía no has generado ningún informe.</p></div>';
  } else {
    html += state.analisisReports.map(function(r){
      return '<div class="card"><div class="row between" style="align-items:flex-start;">'+
        '<div><h2 style="margin:0;">'+esc((ANALISIS_REPORT_KINDS.filter(function(k){return k.id===r.kind;})[0]||{}).label||r.kind)+'</h2>'+
        '<p class="sub">'+esc(r.label)+' · generado el '+fmtDateLong(String(r.generatedAt).slice(0,10))+'</p></div>'+
        '<button type="button" class="btn ghost" data-analisis-delreport="'+r.id+'" aria-label="Borrar informe">'+iconSVG('trash',14)+'</button>'+
      '</div><div style="margin-top:10px;font-size:13.5px;line-height:1.6;">'+analisisRenderReportText(r.text)+'</div></div>';
    }).join('');
  }
  return html;
}
function wireAnalisisInformes(){
  $all('[data-analisis-genreport]').forEach(function(btn){
    btn.addEventListener('click', function(){ analisisGenerateReport(btn.getAttribute('data-analisis-genreport')); });
  });
  $all('[data-analisis-delreport]').forEach(function(btn){
    btn.addEventListener('click', function(){
      armDangerButton(btn, "¿Eliminar?", function(){
        analisisDeleteReport(btn.getAttribute('data-analisis-delreport'));
        renderAnalisis();
      });
    });
  });
}


/* ====================================================================
   MI EVOLUCIÓN — sistema de gamificación de The Value
   ====================================================================
   Principio rector (igual que en Análisis): nada decorativo ni simulado.
   Cada XP, racha, insignia y reto se calcula a partir de datos reales ya
   guardados en tu Diario / Cuerpo / ICP / Comunidad — nunca se invent

   NOTA DE DISEÑO — clasificación (leaderboard): solo existen los filtros
   "Histórico" y "Amigos". Un filtro diario/semanal/mensual/por categoría
   necesitaría conocer el XP de OTRAS personas en esos periodos, pero el
   historial de XP de cada persona vive en su espacio privado
   (data/users/<uid>/...), invisible incluso para el propio dueño del
   artefacto. Lo único que cada persona comparte de sí misma para la
   clasificación es un resumen público (en communityProfiles/{uid}, igual
   que su perfil de Comunidad) con sus totales ACTUALES — no con cortes
   por periodo. Ofrecer un filtro "esta semana" sin poder calcularlo de
   verdad para todas las personas sería exactamente el tipo de
   funcionalidad simulada que este proyecto evita. */

var EXP_CATALOG = {"version": 1, "caps": {"tareas": 420, "icp": 420, "cuerpo": 315, "lecciones": 315, "retos": 315, "comunidad": 210, "evolucion": 105}, "actions": {"checkin": {"dim": "tareas", "exp": 10, "period": "day", "max": 1, "label": "Check-in del día"}, "practica": {"dim": "tareas", "exp": 8, "period": "day", "max": 6, "label": "Práctica de Tareas diarias"}, "pensamiento": {"dim": "tareas", "exp": 8, "period": "day", "max": 2, "label": "Pensamiento con reencuadre"}, "emocion": {"dim": "tareas", "exp": 8, "period": "day", "max": 2, "label": "Emoción registrada"}, "perdon_registro": {"dim": "tareas", "exp": 8, "period": "day", "max": 1, "label": "Registro de perdón"}, "mapavida_momento": {"dim": "tareas", "exp": 8, "period": "day", "max": 2, "label": "Momento del Mapa de tu vida"}, "capacidad_eval": {"dim": "tareas", "exp": 8, "period": "day", "max": 1, "label": "Capacidad evaluada"}, "meditacion": {"dim": "tareas", "exp": 15, "period": "day", "max": 2, "label": "Meditación completada"}, "diario_entrada": {"dim": "tareas", "exp": 15, "period": "day", "max": 1, "label": "Entrada del diario personal"}, "dia_completo": {"dim": "tareas", "exp": 25, "period": "day", "max": 1, "label": "Día completo"}, "icp_test": {"dim": "icp", "exp": 150, "period": "once", "label": "Test inicial de un programa ICP"}, "icp_reeval": {"dim": "icp", "exp": 40, "period": "month", "max": 11, "label": "Reevaluación ICP"}, "icp_mejora": {"dim": "icp", "exp": 25, "period": "month", "max": 11, "label": "Evolución demostrada"}, "icp_avance": {"dim": "icp", "exp": 15, "period": "day", "max": 5, "label": "Avance de práctica ICP"}, "proposito_logro": {"dim": "icp", "exp": 100, "period": "once", "label": "Objetivo de propósito logrado"}, "capacidad_objetivo": {"dim": "icp", "exp": 100, "period": "once", "label": "Capacidad en su nivel objetivo"}, "ruta_mision": {"dim": "icp", "exp": 100, "period": "once", "label": "Misión de la Ruta de maestría"}, "ruta_etapa": {"dim": "icp", "exp": 300, "period": "once", "label": "Etapa de la Ruta de maestría"}, "ruta_completa": {"dim": "icp", "exp": 1000, "period": "once", "label": "Ruta de maestría completa"}, "icp_leccion": {"dim": "lecciones", "exp": 10, "period": "once", "label": "Lección leída"}, "icp_quiz": {"dim": "lecciones", "exp": 25, "period": "once", "label": "Quiz de lección aprobado"}, "icp_ejercicio": {"dim": "lecciones", "exp": 45, "period": "once", "label": "Ejercicio aplicado"}, "icp_eval_final": {"dim": "lecciones", "exp": 200, "period": "once", "label": "Evaluación final aprobada"}, "icp_eval_excelente": {"dim": "lecciones", "exp": 50, "period": "once", "label": "Evaluación final con 90 % o más"}, "icp_programa": {"dim": "lecciones", "exp": 400, "period": "once", "label": "Programa completo"}, "taller_sesion": {"dim": "lecciones", "exp": 15, "period": "day", "max": 2, "label": "Sesión de taller"}, "taller_completo": {"dim": "lecciones", "exp": 200, "period": "once", "label": "Taller completado"}, "entreno": {"dim": "cuerpo", "exp": 35, "period": "day", "max": 1, "label": "Entrenamiento"}, "entreno_extra": {"dim": "cuerpo", "exp": 15, "period": "day", "max": 1, "label": "Segundo entrenamiento del día"}, "medidas": {"dim": "cuerpo", "exp": 20, "period": "week", "max": 1, "label": "Medidas corporales"}, "alimentacion": {"dim": "cuerpo", "exp": 10, "period": "day", "max": 1, "label": "Alimentación registrada"}, "dieta_cumplida": {"dim": "cuerpo", "exp": 10, "period": "day", "max": 1, "label": "Dieta del día cumplida"}, "sueno": {"dim": "cuerpo", "exp": 5, "period": "day", "max": 1, "label": "Sueño registrado"}, "sueno_bueno": {"dim": "cuerpo", "exp": 5, "period": "day", "max": 1, "label": "Buen descanso (7 h o más)"}, "semana_activa": {"dim": "cuerpo", "exp": 40, "period": "week", "max": 1, "label": "Semana activa (3 entrenamientos)"}, "reto_diario": {"dim": "retos", "exp": 20, "period": "once", "capped": true, "label": "Reto diario completado"}, "reto_semanal": {"dim": "retos", "exp": 70, "period": "once", "capped": true, "label": "Reto semanal completado"}, "reto_mensual": {"dim": "retos", "exp": 250, "period": "once", "capped": true, "label": "Reto mensual completado"}, "reto_personal": {"dim": "retos", "exp": 20, "period": "day", "max": 1, "label": "Reto personalizado completado"}, "reto_colectivo": {"dim": "retos", "exp": 150, "period": "once", "label": "Reto colectivo completado"}, "reto_300": {"dim": "retos", "exp": 3000, "period": "once", "label": "Reto de 300 días completado"}, "com_publicacion": {"dim": "comunidad", "exp": 15, "period": "day", "max": 1, "label": "Publicación de avance o aprendizaje"}, "com_comentario": {"dim": "comunidad", "exp": 5, "period": "day", "max": 3, "label": "Comentario de apoyo"}, "com_aporte_mapa": {"dim": "comunidad", "exp": 25, "period": "week", "max": 2, "label": "Aporte aceptado en un Mapa de vida"}, "com_grupo": {"dim": "comunidad", "exp": 50, "period": "once", "label": "Grupo con 3 o más miembros"}, "informe": {"dim": "evolucion", "exp": 20, "period": "month", "max": 1, "label": "Informe de evolución revisado"}, "semana_equilibrada": {"dim": "evolucion", "exp": 60, "period": "week", "max": 1, "label": "Semana equilibrada (5 de 7 dimensiones)"}, "racha": {"dim": "evolucion", "exp": 0, "period": "once", "label": "Hito de racha", "byRef": {"7": 50, "30": 200, "100": 500, "200": 800, "365": 1500}}}};
var GAM_LEVELS = [{"level": 1, "name": "Explorador/a", "xp": 0, "stage": "despertar", "meaning": "Descubres que tu transformación depende de ti y das el primer paso.", "reward": ""}, {"level": 2, "name": "Despierto/a", "xp": 200, "stage": "despertar", "meaning": "Empiezas a ver tus hábitos, pensamientos y emociones con otros ojos.", "reward": ""}, {"level": 3, "name": "Consciente", "xp": 450, "stage": "despertar", "meaning": "Sabes dónde estás: hiciste tus primeras evaluaciones.", "reward": ""}, {"level": 4, "name": "Observador/a", "xp": 810, "stage": "despertar", "meaning": "Registras lo que piensas y sientes sin juzgarlo.", "reward": ""}, {"level": 5, "name": "Decidido/a", "xp": 1350, "stage": "despertar", "meaning": "Eliges un rumbo y te comprometes con él.", "reward": "Marco de perfil de la etapa Despertar"}, {"level": 6, "name": "Iniciado/a", "xp": 2130, "stage": "despertar", "meaning": "Tu primera semana de práctica real ya forma parte de tu día.", "reward": ""}, {"level": 7, "name": "Constructor/a", "xp": 3230, "stage": "construccion", "meaning": "Pones las primeras piezas de tus hábitos.", "reward": ""}, {"level": 8, "name": "Disciplinado/a", "xp": 4680, "stage": "construccion", "meaning": "Cumples aunque no tengas ganas.", "reward": ""}, {"level": 9, "name": "Constante", "xp": 6530, "stage": "construccion", "meaning": "La práctica diaria deja de depender de la motivación.", "reward": ""}, {"level": 10, "name": "Transformador/a", "xp": 8880, "stage": "construccion", "meaning": "Ves los primeros cambios medibles respecto a tu punto de partida.", "reward": "Informe «Tu primer cambio» en Mi evolución"}, {"level": 11, "name": "En evolución", "xp": 11780, "stage": "construccion", "meaning": "Avanzas en varias dimensiones a la vez.", "reward": ""}, {"level": 12, "name": "Forjador/a", "xp": 15330, "stage": "construccion", "meaning": "Tu carácter se templa en la dificultad.", "reward": ""}, {"level": 13, "name": "Sereno/a", "xp": 19530, "stage": "dominio", "meaning": "Gestionas tus emociones y pensamientos con más calma.", "reward": "Nuevo color de etapa: Dominio"}, {"level": 14, "name": "Estratega", "xp": 24530, "stage": "dominio", "meaning": "Conviertes objetivos en planes y planes en semanas.", "reward": ""}, {"level": 15, "name": "Impulsor/a", "xp": 30330, "stage": "dominio", "meaning": "Generas tu propio impulso sin esperar condiciones ideales.", "reward": ""}, {"level": 16, "name": "Resiliente", "xp": 37030, "stage": "dominio", "meaning": "Vuelves después de cada caída: la racha se rompe, tú no.", "reward": ""}, {"level": 17, "name": "Visionario/a", "xp": 44680, "stage": "dominio", "meaning": "Ves con claridad la vida y la persona que estás construyendo.", "reward": ""}, {"level": 18, "name": "Arquitecto/a", "xp": 53330, "stage": "dominio", "meaning": "Diseñas tu entorno, tu tiempo y tus hábitos a propósito.", "reward": ""}, {"level": 19, "name": "Creador/a", "xp": 63080, "stage": "expansion", "meaning": "Creas resultados: objetivos y experiencias que antes solo imaginabas.", "reward": "Nuevo color de etapa: Expansión"}, {"level": 20, "name": "Maestro/a de hábitos", "xp": 73980, "stage": "expansion", "meaning": "Tus hábitos clave son automáticos y sostenidos.", "reward": "Certificado «Maestro/a de hábitos»"}, {"level": 21, "name": "Trascendente", "xp": 86130, "stage": "expansion", "meaning": "Tu crecimiento empieza a ir más allá de ti.", "reward": ""}, {"level": 22, "name": "Líder", "xp": 99580, "stage": "expansion", "meaning": "Diriges tu vida con valores claros y ayudas a otros a dirigir la suya.", "reward": ""}, {"level": 23, "name": "Inspirador/a", "xp": 114430, "stage": "expansion", "meaning": "Tu ejemplo anima a otras personas a empezar.", "reward": ""}, {"level": 24, "name": "Sabio/a", "xp": 130730, "stage": "expansion", "meaning": "Integras lo aprendido y lo aplicas con criterio.", "reward": ""}, {"level": 25, "name": "Guía", "xp": 148530, "stage": "contribucion", "meaning": "Acompañas a otros en su proceso con humildad.", "reward": "Nuevo color de etapa: Contribución"}, {"level": 26, "name": "Realizador/a", "xp": 167980, "stage": "contribucion", "meaning": "Alcanzas objetivos importantes que te propusiste años atrás.", "reward": ""}, {"level": 27, "name": "Referente", "xp": 189080, "stage": "contribucion", "meaning": "Tu forma de vivir es una referencia para tu comunidad.", "reward": ""}, {"level": 28, "name": "Sembrador/a", "xp": 211980, "stage": "contribucion", "meaning": "Siembras cambios en la vida de otras personas.", "reward": ""}, {"level": 29, "name": "Catalizador/a", "xp": 236730, "stage": "contribucion", "meaning": "Aceleras la transformación de quienes te rodean.", "reward": ""}, {"level": 30, "name": "Legado", "xp": 263430, "stage": "contribucion", "meaning": "Lo que construyes y aportas perdura más allá de ti.", "reward": "Carta de legado"}, {"level": 31, "name": "Maestro/a de su vida", "xp": 322180, "stage": "contribucion", "meaning": "Has transformado tu vida respecto a tu punto de partida y tienes las herramientas para seguir creciendo.", "reward": "Certificado de Maestría personal"}];
var GAM_XP_VALUES = {
  diario:20, entrenamiento:30, meditacion:20, lectura:15, gratitud:10, leccion:20,
  reto_diario:25, reto_semanal:100, reto_mensual:400, reto_300:3000, reto_personalizado:50,
  reto_comunidad:100, registro_emocion:10, registro_perdon:10, registro_visualizacion:15, registro_capacidad:10,
  registro_valores:10, registro_pensamiento:10, registro_mapavida:10, registro_medidas:10,
  registro_sueno:10, registro_alimentacion:10
};
var GAM_STREAK_MILESTONES = [7,30,100,200,365];
var GAM_CHALLENGE_CATEGORIES = [
  {id:"alimentacion", label:"Alimentación", icon:"leaf"},
  {id:"entrenamiento", label:"Entrenamiento físico", icon:"dumbbell"},
  {id:"medidas", label:"Cuerpo y medidas", icon:"ruler"},
  {id:"abundancia", label:"Abundancia", icon:"sparkles"},
  {id:"gratitud", label:"Gratitud", icon:"heart"},
  {id:"creencias", label:"Creencias", icon:"bolt"},
  {id:"pensamientos", label:"Pensamientos", icon:"brain"},
  {id:"talleres", label:"Talleres y formación", icon:"book"},
  {id:"valores", label:"Valores", icon:"compass"},
  {id:"principios", label:"Nivel de conciencia", icon:"shield"},
  {id:"proposito", label:"Propósito", icon:"flag"},
  {id:"emociones", label:"Emociones", icon:"activity"},
  {id:"perdon", label:"Perdón", icon:"leaf"},
  {id:"visualizacion", label:"Visualización", icon:"image"},
  {id:"capacidades", label:"Capacidades", icon:"bolt"},
  {id:"sueno", label:"Sueño", icon:"moon"}
];

/* ---- Niveles y valores de XP (admin-editables vía config/gamificationConfig) ---- */
function gamXpValue(key){
  var over = state.gamConfig && state.gamConfig.xpValues;
  if(over && typeof over[key]==="number") return over[key];
  return GAM_XP_VALUES[key]||0;
}
function gamLevelsList(){
  /* Los 31 niveles. Admin puede renombrarlos (config/gamificationConfig.levels, 31 filas); los EXP de la curva no cambian. */
  var extra = (state.gamConfig && Array.isArray(state.gamConfig.levels) && state.gamConfig.levels.length===31) ? state.gamConfig.levels : null;
  if(!extra) return GAM_LEVELS;
  return GAM_LEVELS.map(function(l, i){ var e = extra[i]||{}; return Object.assign({}, l, {name: e.name ? String(e.name) : l.name}); });
}
function gamLevelInfo(xp){
  var levels = gamLevelsList();
  xp = xp||0;
  var cur = levels[0], idx = 0;
  for(var i=0;i<levels.length;i++){ if(xp>=levels[i].xp){ cur=levels[i]; idx=i; } else break; }
  /* El nivel nunca baja: el saldo inicial guarda el nivel del sistema anterior como suelo. */
  var floor = (typeof expLevelFloor==="function") ? expLevelFloor() : 1;
  if(floor-1 > idx){ idx = floor-1; cur = levels[idx]; }
  var next = levels[idx+1]||null;
  var into = Math.max(0, xp - cur.xp);
  var span = next ? (next.xp - cur.xp) : null;
  var pct = next ? clamp(Math.round(into/span*100),0,100) : 100;
  return {level:cur.level, name:cur.name, stage:cur.stage, meaning:cur.meaning, reward:cur.reward, xp:xp, into:into, span:span, pct:pct, next:next,
          toNext: next ? Math.max(0, next.xp - xp) : 0};
}

/* ---- Perfil de gamificación (config/gamificationProfile, privado por persona) ---- */
function gamDefaultProfile(){
  return {
    xp:0, level:1,
    streakDaily:{current:0, best:0},
    streakWeekly:{current:0, best:0},
    streakMonthly:{current:0, best:0},
    restDays:[], milestonesHit:[], badges:[],
    madrugador:false, nocturno:false, recoveredFromBreak:false, _wasBroken7:false,
    categoriasRetosProbadas:[]
  };
}
function gamMergeProfileDefaults(p){
  var d = gamDefaultProfile(); p = p||{};
  return {
    xp: p.xp||0, level: p.level||1,
    streakDaily: Object.assign({}, d.streakDaily, p.streakDaily),
    streakWeekly: Object.assign({}, d.streakWeekly, p.streakWeekly),
    streakMonthly: Object.assign({}, d.streakMonthly, p.streakMonthly),
    restDays: p.restDays||[], milestonesHit: p.milestonesHit||[], badges: p.badges||[],
    madrugador: !!p.madrugador, nocturno: !!p.nocturno, recoveredFromBreak: !!p.recoveredFromBreak, _wasBroken7: !!p._wasBroken7,
    categoriasRetosProbadas: p.categoriasRetosProbadas||[],
    /* EXP (2026-11): el XP anterior se conserva como saldo inicial; la clasificación es opcional. */
    expV2: !!p.expV2,
    legacyXp: p.expV2 ? (p.legacyXp||0) : (p.legacyXp!=null ? p.legacyXp : (p.xp||0)),
    legacyLevel: p.expV2 ? (p.legacyLevel||1) : (p.legacyLevel!=null ? p.legacyLevel : (p.level||1)),
    rankingVisible: !!p.rankingVisible
  };
}
function gamProfilePersist(){
  if(!state.gamProfile) return;
  state.gamProfile._localUpdatedAt = Date.now();
  if(state.db) uDoc("config/gamificationProfile").set(stripLocal(state.gamProfile)).catch(function(e){ console.error("gamProfile write failed",e); });
}

/* ---- Actividad real por día (base de rachas e insignias) ---- */
function gamDidActivityOn(dateISO){
  var d = state.days[dateISO];
  if(d){
    if(d.nutrition && d.nutrition.healthy!=null) return true;
    if(d.affirmationsRead && Object.keys(d.affirmationsRead).some(function(k){return d.affirmationsRead[k]===true;})) return true;
    if(d.gratitudeRead && Object.keys(d.gratitudeRead).some(function(k){return d.gratitudeRead[k]===true;})) return true;
    if(d.icpBeliefsRead && Object.keys(d.icpBeliefsRead).some(function(k){return d.icpBeliefsRead[k]===true;})) return true;
  }
  if(state.fisicoEntrenamientos.some(function(e){return e.date===dateISO;})) return true;
  if(state.icpWorkshops.some(function(w){ return (w.dailyLog||[]).some(function(l){return l.date===dateISO;}); })) return true;
  return false;
}
function gamActiveDaySet(){
  var out = {}; var d = START_DATE;
  var guard = 0;
  while(dayNumberFor(d) <= dayNumberFor(todayISO()) && guard < 400){
    if(gamDidActivityOn(d)) out[d]=true;
    d = addDaysISO(d,1); guard++;
  }
  return out;
}
function gamWeekKey(dateISO){ return Math.floor((dayNumberFor(dateISO)-1)/7); }
function gamMonthKey(dateISO){ return dateISO.slice(0,7); }

function gamRecalcStreaks(){
  var p = state.gamProfile; if(!p) return;
  var restSet = {}; (p.restDays||[]).forEach(function(rd){restSet[rd]=true;});
  var activeDays = gamActiveDaySet();

  var cur=0, d=todayISO(), guard=0;
  while(dayNumberFor(d)>=1 && guard<400){
    if(activeDays[d]){ cur++; d=addDaysISO(d,-1); }
    else if(restSet[d]){ d=addDaysISO(d,-1); }
    else break;
    guard++;
  }
  var sd = p.streakDaily;
  if(cur===0 && (sd.current||0)>0 && (sd.best||0)>=7) p._wasBroken7 = true;
  if(cur>=7 && p._wasBroken7) p.recoveredFromBreak = true;
  sd.current = cur; sd.best = Math.max(sd.best||0, cur);

  var weekKeys={}, monthKeys={};
  Object.keys(activeDays).forEach(function(dt){ weekKeys[gamWeekKey(dt)]=true; monthKeys[gamMonthKey(dt)]=true; });
  var curW=0, wk=gamWeekKey(todayISO());
  while(wk>=0 && weekKeys[wk]){ curW++; wk--; }
  var curM=0, my=parseInt(todayISO().slice(0,4),10), mm=parseInt(todayISO().slice(5,7),10), guardM=0;
  while(guardM<36){
    var key = my+"-"+String(mm).padStart(2,"0");
    if(!monthKeys[key]) break;
    curM++; mm--; if(mm<1){mm=12;my--;}
    guardM++;
  }
  p.streakWeekly.current=curW; p.streakWeekly.best=Math.max(p.streakWeekly.best||0,curW);
  p.streakMonthly.current=curM; p.streakMonthly.best=Math.max(p.streakMonthly.best||0,curM);

  GAM_STREAK_MILESTONES.forEach(function(m){
    if(cur>=m && (p.milestonesHit||[]).indexOf(m)===-1){
      p.milestonesHit=(p.milestonesHit||[]).concat([m]);
      gamAward("racha_"+m+"dias", m*2, "¡"+m+" días de racha seguidos! Bono de constancia.", "flame");
    }
  });
}

/* ---- Métricas reales por categoría (base de insignias y retos) ---- */
function gamDaysWithFlag(flagKey){
  var count=0, d=START_DATE, guard=0;
  while(dayNumberFor(d)<=dayNumberFor(todayISO()) && guard<400){
    var day = state.days[d];
    if(day && day[flagKey] && Object.keys(day[flagKey]).some(function(k){return day[flagKey][k]===true;})) count++;
    d=addDaysISO(d,1); guard++;
  }
  return count;
}
function gamDaysWithNutritionHealthy(){
  var count=0, d=START_DATE, guard=0;
  while(dayNumberFor(d)<=dayNumberFor(todayISO()) && guard<400){
    var day = state.days[d];
    if(day && day.nutrition && day.nutrition.healthy===true) count++;
    d=addDaysISO(d,1); guard++;
  }
  return count;
}
function gamTalleresHorasTotal(){
  var sum=0; state.icpWorkshops.forEach(function(w){ (w.dailyLog||[]).forEach(function(l){ sum += (l.hours||0); }); });
  return Math.round(sum*10)/10;
}
function gamNuevasCreenciasCount(){ return state.icpBeliefsList.filter(function(b){return String(b.id||"").indexOf("custom_")===0;}).length; }
function gamPropositoLogradoCount(){ return state.purpose.filter(function(pp){return pp.status==="logrado";}).length; }
function gamRetosPersonalesCompletados(){ return (state.gamChallenges||[]).filter(function(c){return c.status==="completado";}).length + (state.retosPlan||[]).filter(function(r){ return r.status==="cumplido"; }).length; }
function gamRetosComunidadCompletados(){ var uid=myUid(); if(!uid) return 0; return state.communityChallengeProgress.filter(function(cp){return cp.uid===uid && cp.completed;}).length; }
function gamDiaPerfectoMax(){
  var max=0, d=START_DATE, guard=0;
  while(dayNumberFor(d)<=dayNumberFor(todayISO()) && guard<400){
    var cats=0, day=state.days[d];
    if(day){
      if(day.nutrition && day.nutrition.healthy===true) cats++;
      if(day.affirmationsRead && Object.keys(day.affirmationsRead).some(function(k){return day.affirmationsRead[k]===true;})) cats++;
      if(day.gratitudeRead && Object.keys(day.gratitudeRead).some(function(k){return day.gratitudeRead[k]===true;})) cats++;
      if(day.icpBeliefsRead && Object.keys(day.icpBeliefsRead).some(function(k){return day.icpBeliefsRead[k]===true;})) cats++;
    }
    if(state.fisicoEntrenamientos.some(function(e){return e.date===d;})) cats++;
    if(state.icpWorkshops.some(function(w){return (w.dailyLog||[]).some(function(l){return l.date===d;});})) cats++;
    if(cats>max) max=cats;
    d=addDaysISO(d,1); guard++;
  }
  return max;
}
function gamMetricValue(category){
  switch(category){
    case "alimentacion": return gamDaysWithNutritionHealthy();
    case "entrenamiento": return state.fisicoEntrenamientos.length;
    case "medidas": return state.fisicoMedidas.length;
    case "abundancia": return gamDaysWithFlag('affirmationsRead') + abmDiasCount();
    case "gratitud": return gamDaysWithFlag('gratitudeRead') + grDiasCount();
    case "creencias": return gamDaysWithFlag('icpBeliefsRead') + crmDiasCount();
    case "pensamientos": return state.icpThoughts.length + ptDiasCount();
    case "talleres": return gamTalleresHorasTotal();
    case "valores": return state.valuesHistory.length + valCount() + vdDiasCount();
    case "principios": return state.principlesHistory.length;
    case "proposito": return gamPropositoLogradoCount() + ppLogradasCount();
    case "emociones": return state.emotions.length + emMem().logs.length + ((emMem().hist||{}).moments||[]).length;
    case "perdon": return state.forgivenessItems.length + pdmDiasCount();
    case "visualizacion": return gamDaysWithVisualizacion() + vzmDiasCount();
    case "capacidades": return state.capacidadesItems.length + fzMem().logs.length + ((fzMem().hist||{}).moments||[]).length;
    case "sueno": return gamDaysWithSleepLogged();
    default: return 0;
  }
}
function gamDaysWithSleepLogged(){
  var count=0, d=START_DATE, guard=0;
  while(dayNumberFor(d)<=dayNumberFor(todayISO()) && guard<400){
    var day = state.days[d];
    if(day && day.sleep && day.sleep.hours!=null) count++;
    d=addDaysISO(d,1); guard++;
  }
  return count;
}
function gamDaysWithVisualizacion(){
  var count=0, d=START_DATE, guard=0;
  while(dayNumberFor(d)<=dayNumberFor(todayISO()) && guard<400){
    var day = state.days[d];
    if(day && day.visualizacionDone && Object.keys(day.visualizacionDone).some(function(k){return day.visualizacionDone[k]===true;})) count++;
    d=addDaysISO(d,1); guard++;
  }
  return count;
}
/* ---- Insignias de Transformación: delta real (evaluación inicial vs. actual), no conteo de
   actividad — mide si la calificación de Valores/Nivel de conciencia/Creencias/Capacidades
   realmente subió, no cuántas veces se tocó la pantalla. ---- */
function gamSnapshotAvgDelta(history, keys){
  if(!history || history.length<2) return null;
  function avg(r){
    var vals=[]; keys.forEach(function(k){ if(typeof r[k]==="number") vals.push(r[k]); });
    return vals.length ? vals.reduce(function(a,b){return a+b;},0)/vals.length : null;
  }
  var a = avg(history[0].ratings||{}), b = avg(history[history.length-1].ratings||{});
  return (a==null || b==null) ? null : (b-a);
}
function gamCreenciasInteriorizacionDelta(){
  var deltas=[];
  Object.keys(state.icpBeliefRatings||{}).forEach(function(id){
    var r = state.icpBeliefRatings[id];
    if(r && Array.isArray(r.log) && r.log.length>=2){
      var current = typeof r.value==="number" ? r.value : r.log[r.log.length-1].value;
      deltas.push(current - r.log[0].value);
    }
  });
  return deltas.length ? deltas.reduce(function(a,b){return a+b;},0)/deltas.length : null;
}
function gamCapacidadesNivelDelta(){
  var deltas=[];
  state.capacidadesItems.forEach(function(it){
    if(it.nivelHistory && it.nivelHistory.length>=2){
      var current = typeof it.nivel==="number" ? it.nivel : it.nivelHistory[it.nivelHistory.length-1].value;
      deltas.push(current - it.nivelHistory[0].value);
    }
  });
  return deltas.length ? deltas.reduce(function(a,b){return a+b;},0)/deltas.length : null;
}
function gamTransformacionDelta(){
  var parts = [
    gamSnapshotAvgDelta(state.valuesHistory, VALUES),
    gamSnapshotAvgDelta(state.principlesHistory, PRINCIPLES.map(function(p){return p.title;})),
    gamCreenciasInteriorizacionDelta(),
    gamCapacidadesNivelDelta()
  ].filter(function(v){ return v!=null; });
  return parts.length ? parts.reduce(function(a,b){return a+b;},0)/parts.length : 0;
}
function gamDaysWithSleep(){
  var count=0, d=START_DATE, guard=0;
  while(dayNumberFor(d)<=dayNumberFor(todayISO()) && guard<400){
    var day = state.days[d];
    if(day && day.sleep && (day.sleep.hours||0)>0) count++;
    d=addDaysISO(d,1); guard++;
  }
  return count;
}
function gamStatsSnapshot(){
  var p = state.gamProfile || gamDefaultProfile();
  return {
    xp: p.xp||0, level: p.level||1,
    streakDailyBest: p.streakDaily.best||0, streakWeeklyBest: p.streakWeekly.best||0, streakMonthlyBest: p.streakMonthly.best||0,
    recoveredFromBreak: !!p.recoveredFromBreak,
    entrenamientosCount: state.fisicoEntrenamientos.length,
    diasNutricionSana: gamDaysWithNutritionHealthy(),
    diasAbundancia: gamDaysWithFlag('affirmationsRead'),
    diasGratitud: gamDaysWithFlag('gratitudeRead'),
    diasCreencias: gamDaysWithFlag('icpBeliefsRead'),
    nuevasCreencias: gamNuevasCreenciasCount(),
    talleresHoras: gamTalleresHorasTotal(),
    pensamientosCount: state.icpThoughts.length,
    propositoLogrado: gamPropositoLogradoCount(),
    retosCompletadosTotal: gamRetosPersonalesCompletados() + gamRetosComunidadCompletados(),
    diaDelReto: dayNumberFor(todayISO()),
    diaPerfectoMax: gamDiaPerfectoMax(),
    categoriasRetosProbadas: (p.categoriasRetosProbadas||[]).length,
    badgesUnlockedCount: (p.badges||[]).length,
    madrugador: !!p.madrugador, nocturno: !!p.nocturno,
    gruposUnidos: state.communityGroups.filter(function(g){return (g.memberIds||[]).indexOf(myUid())>=0;}).length,
    level_: p.level||1,
    emocionesCount: state.emotions.length,
    perdonCount: state.forgivenessItems.length,
    diasVisualizacion: gamDaysWithVisualizacion(),
    capacidadesCount: state.capacidadesItems.length,
    diasSueno: gamDaysWithSleep(),
    transformacionDelta: gamTransformacionDelta(),
    /* EXP: métricas que salen del libro de EXP */
    meditacionesCount: expCount("meditacion"), diasCompletos: expCount("dia_completo"),
    testsIniciales: expCount("icp_test"), mapaMomentos: (state.mapaVidaItems||[]).length,
    leccionesCount: expCount("icp_leccion"), ejerciciosCount: expCount("icp_ejercicio"), programasCount: expCount("icp_programa"),
    retosMensuales: expCount("reto_mensual"), comentariosApoyo: expCount("com_comentario"), retosColectivos: expCount("reto_colectivo"),
    aportesMapa: expCount("com_aporte_mapa"), logrosProposito: expCount("proposito_logro"), rutaEtapas: expCount("ruta_etapa"),
    transformacionFisica: (function(){ var md = (state.fisicoMedidas||[]).map(function(m){ return m.date; }).filter(Boolean).sort(); return md.length>=2 && dayNumberFor(md[md.length-1])-dayNumberFor(md[0])>=56 ? 1 : 0; })()
  };
}

