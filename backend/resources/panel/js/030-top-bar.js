/* ---------- Top bar ---------- */
function renderTopbar(){
  var d = state.selectedDate;
  var n = dayNumberFor(d);
  $("#day-label").textContent = (n>=1 && n<=TOTAL_DAYS) ? "Día "+n+" de "+TOTAL_DAYS : (n<1 ? "Antes de empezar" : "Reto terminado");
  $("#day-big").textContent = fmtDateLong(d);
  $("#date-input").value = d;
  $("#date-input").min = START_DATE;
  $("#prev-day").disabled = (d === START_DATE);
  var tabsEl = $("#tabs");
  var tabsHTML = tvNavMainTabs().map(function(t){ return tabRowHTML(t); }).join("");
  if(tabsEl.__html!==tabsHTML){ tabsEl.innerHTML = tabsHTML; tabsEl.__html = tabsHTML; }
  var iconsEl = $("#topnav-icons");
  if(iconsEl){
    // El desplegable "You" vive aquí (no en #tabs) porque #tabs tiene overflow-x:auto
    // para permitir scroll horizontal de pestañas, lo que recortaría su menú absoluto.
    iconsEl.innerHTML = tvIconGroupHTML() + youTabRowHTML();
  }
  var avatarEl = $("#nav-avatar");
  if(avatarEl){
    // La foto que el usuario sube en Configuración → Mi perfil (photoDataUrl) es más personal
    // que el avatar genérico de su identidad de Claude.ai (state.me.avatarUrl) — si la tiene,
    // manda ella aquí; si no, cae al avatar de la plataforma y luego al círculo de color.
    var photo = state.settings.profile.photoDataUrl || state.me.avatarUrl;
    avatarEl.outerHTML = photo
      ? '<img class="avatar sm" id="nav-avatar" src="'+esc(photo)+'" alt="">'
      : '<span class="avatar sm" id="nav-avatar" style="background:'+esc(state.me.color||"#6B6A74")+';"></span>';
  }
}

/* ---------- Stats (shared) ---------- */
function allDayKeysSorted(){
  return Object.keys(state.days).sort();
}
function computeStreak(predicate, uptoISO){
  var streak=0; var d=uptoISO;
  while(true){
    var day = getDay(d);
    var type = day.workout.type;
    if(predicate(day)) { streak++; d=addDaysISO(d,-1); if(dayNumberFor(d)<1) break; }
    else break;
  }
  return streak;
}
function physicalStats(){
  var last = fisicoLastSession();
  var freq7 = state.fisicoEntrenamientos.filter(function(e){ return e.date && new Date(e.date).getTime() >= Date.now()-7*86400000; }).length;
  var streak = fisicoStreak();
  var trainedToday = state.fisicoEntrenamientos.some(function(e){ return e.date===todayISO(); });
  return { last:last, freq7:freq7, pct: clamp(Math.round(freq7/7*100),0,100), streak:streak, trainedToday:trainedToday, totalSessions: state.fisicoEntrenamientos.length };
}
function nutritionStats(){
  var healthy=0, total=0;
  allDayKeysSorted().forEach(function(k){
    var day = getDay(k);
    if(state.days[k] && state.days[k].nutrition && typeof state.days[k].nutrition.healthy === "boolean"){
      total++; if(state.days[k].nutrition.healthy) healthy++;
    }
  });
  var streak = computeStreak(function(day){ return day.nutrition.healthy===true; }, todayISO());
  return { healthy:healthy, total:total, pct: total? Math.round(healthy/total*100):0, streak:streak };
}
function sleepStats(){
  var sumHours=0, countHours=0, sumQuality=0, countQuality=0;
  allDayKeysSorted().forEach(function(k){
    var s = state.days[k] && state.days[k].sleep;
    if(!s) return;
    if(typeof s.hours === "number"){ sumHours+=s.hours; countHours++; }
    if(typeof s.quality === "number"){ sumQuality+=s.quality; countQuality++; }
  });
  var streak = computeStreak(function(day){ return typeof day.sleep.quality==="number" && day.sleep.quality>=7; }, todayISO());
  var todaySleep = getDay(state.selectedDate).sleep;
  return {
    avgHours: countHours? (sumHours/countHours) : null,
    avgQuality: countQuality? (sumQuality/countQuality) : null,
    countHours: countHours, countQuality: countQuality,
    streak: streak,
    loggedToday: typeof todaySleep.hours==="number" || typeof todaySleep.quality==="number"
  };
}
function affirmationStats(){
  var ids = state.affirmationsList.map(function(a){return a.id;});
  var total = ids.length;
  var day = getDay(state.selectedDate);
  var readToday = ids.filter(function(id){ return !!day.affirmationsRead[id]; }).length;
  var streak = 0; var d = todayISO();
  while(true){
    var dd = getDay(d);
    var cnt = ids.filter(function(id){ return !!dd.affirmationsRead[id]; }).length;
    if(cnt===total){ streak++; d=addDaysISO(d,-1); if(dayNumberFor(d)<1) break; } else break;
  }
  var keys = allDayKeysSorted().filter(function(k){ return dayNumberFor(k)>=dayNumberFor(todayISO())-29 && dayNumberFor(k)<=dayNumberFor(todayISO()); });
  var sum=0,count=0;
  keys.forEach(function(k){
    var dd = getDay(k);
    var cnt = ids.filter(function(id){ return !!dd.affirmationsRead[id]; }).length;
    sum += cnt/total*100; count++;
  });
  return { readToday:readToday, total:total, streak:streak, index: count? Math.round(sum/count):0, days:count };
}
function affirmationRating(id){
  var r = state.affirmationRatings[id];
  return (r && typeof r.value==="number") ? r.value : 5;
}
function affirmationHistory(id){
  var r = state.affirmationRatings[id];
  return (r && r.log) ? r.log : [];
}
function affirmationCategoryAverages(){
  var sums={}, counts={};
  AFFIRMATION_CATEGORIES.forEach(function(c){ sums[c.id]=0; counts[c.id]=0; });
  state.affirmationsList.forEach(function(a){ if(sums[a.cat]==null){sums[a.cat]=0;counts[a.cat]=0;} sums[a.cat]+=affirmationRating(a.id); counts[a.cat]++; });
  var out={};
  AFFIRMATION_CATEGORIES.forEach(function(c){ out[c.label]= counts[c.id]? Math.round(sums[c.id]/counts[c.id]*10)/10 : 0; });
  return out;
}
function affirmationOverallAvg(){
  var sum=0; state.affirmationsList.forEach(function(a){ sum+=affirmationRating(a.id); });
  return state.affirmationsList.length? (sum/state.affirmationsList.length).toFixed(1) : "0.0";
}
function affirmationsListPersist(){
  if(state.db) uDoc("config/affirmationsList").update({items: state.affirmationsList}).catch(function(e){
    uDoc("config/affirmationsList").set({items: state.affirmationsList}).catch(function(e2){console.error("affirmationsList write failed",e2);});
  });
}
function addAffirmation(cat, text){
  text = (text||"").trim();
  if(!text) return false;
  var id = "custom_"+Date.now()+"_"+Math.floor(Math.random()*999);
  state.affirmationsList.push({id:id, cat:cat, text:text});
  affirmationsListPersist();
  return true;
}
function updateAffirmationText(id, text){
  text = (text||"").trim();
  if(!text) return false;
  var a = state.affirmationsList.find(function(x){return String(x.id)===String(id);});
  if(!a) return false;
  a.text = text;
  affirmationsListPersist();
  return true;
}
function deleteAffirmation(id){
  state.affirmationsList = state.affirmationsList.filter(function(x){return String(x.id)!==String(id);});
  affirmationsListPersist();
}
function moveAffirmation(id, dir){
  var cat = null;
  var idxGlobal = state.affirmationsList.findIndex(function(x){return String(x.id)===String(id);});
  if(idxGlobal<0) return;
  cat = state.affirmationsList[idxGlobal].cat;
  var catIds = state.affirmationsList.filter(function(x){return x.cat===cat;}).map(function(x){return x.id;});
  var idx = catIds.map(String).indexOf(String(id)); // los ids fijos son números y el del botón llega como texto
  var swapIdx = idx+dir;
  if(idx<0 || swapIdx<0 || swapIdx>=catIds.length) return;
  var aIdx = state.affirmationsList.findIndex(function(x){return String(x.id)===String(catIds[idx]);});
  var bIdx = state.affirmationsList.findIndex(function(x){return String(x.id)===String(catIds[swapIdx]);});
  var tmp = state.affirmationsList[aIdx]; state.affirmationsList[aIdx]=state.affirmationsList[bIdx]; state.affirmationsList[bIdx]=tmp;
  affirmationsListPersist();
}
function visualizacionStats(){
  var ids = VISUALIZACION_DIARIA_ITEMS.map(function(it){return it.id;});
  var total = ids.length;
  var day = getDay(state.selectedDate);
  var doneToday = ids.filter(function(id){ return !!day.visualizacionDone[id]; }).length;
  var streak = 0; var d = todayISO();
  while(true){
    var dd = getDay(d);
    var cnt = ids.filter(function(id){ return !!dd.visualizacionDone[id]; }).length;
    if(cnt>0){ streak++; d=addDaysISO(d,-1); if(dayNumberFor(d)<1) break; } else break;
  }
  var keys = allDayKeysSorted().filter(function(k){ return dayNumberFor(k)>=dayNumberFor(todayISO())-29 && dayNumberFor(k)<=dayNumberFor(todayISO()); });
  var sum=0,count=0;
  keys.forEach(function(k){
    var dd = getDay(k);
    var cnt = ids.filter(function(id){ return !!dd.visualizacionDone[id]; }).length;
    sum += cnt/total*100; count++;
  });
  return { doneToday:doneToday, total:total, streak:streak, index: count? Math.round(sum/count):0, days:count };
}
function gratitudeStats(){
  var ids = state.gratitudeList.map(function(g){return g.id;});
  var total = ids.length;
  var day = getDay(state.selectedDate);
  var readToday = ids.filter(function(id){ return !!day.gratitudeRead[id]; }).length;
  var streak = 0; var d = todayISO();
  while(true){
    var dd = getDay(d);
    var cnt = ids.filter(function(id){ return !!dd.gratitudeRead[id]; }).length;
    if(cnt===total){ streak++; d=addDaysISO(d,-1); if(dayNumberFor(d)<1) break; } else break;
  }
  var keys = allDayKeysSorted().filter(function(k){ return dayNumberFor(k)>=dayNumberFor(todayISO())-29 && dayNumberFor(k)<=dayNumberFor(todayISO()); });
  var sum=0,count=0;
  keys.forEach(function(k){
    var dd = getDay(k);
    var cnt = ids.filter(function(id){ return !!dd.gratitudeRead[id]; }).length;
    sum += cnt/total*100; count++;
  });
  return { readToday:readToday, total:total, streak:streak, index: count? Math.round(sum/count):0, days:count };
}
function gratitudeRating(id){
  var r = state.gratitudeRatings[id];
  return (r && typeof r.value==="number") ? r.value : 5;
}
function gratitudeHistory(id){
  var r = state.gratitudeRatings[id];
  return (r && r.log) ? r.log : [];
}
function gratitudeCategoryAverages(){
  var sums={}, counts={};
  GRATITUDE_CATEGORIES.forEach(function(c){ sums[c.id]=0; counts[c.id]=0; });
  state.gratitudeList.forEach(function(g){ if(sums[g.cat]==null){sums[g.cat]=0;counts[g.cat]=0;} sums[g.cat]+=gratitudeRating(g.id); counts[g.cat]++; });
  var out={};
  GRATITUDE_CATEGORIES.forEach(function(c){ out[c.label]= counts[c.id]? Math.round(sums[c.id]/counts[c.id]*10)/10 : 0; });
  return out;
}
function gratitudeOverallAvg(){
  var sum=0; state.gratitudeList.forEach(function(g){ sum+=gratitudeRating(g.id); });
  return state.gratitudeList.length? (sum/state.gratitudeList.length).toFixed(1) : "0.0";
}
function gratitudeListPersist(){
  if(state.db) uDoc("config/gratitudeList").update({items: state.gratitudeList}).catch(function(e){
    uDoc("config/gratitudeList").set({items: state.gratitudeList}).catch(function(e2){console.error("gratitudeList write failed",e2);});
  });
}
function addGratitude(cat, text){
  text = (text||"").trim();
  if(!text) return false;
  var id = "custom_"+Date.now()+"_"+Math.floor(Math.random()*999);
  state.gratitudeList.push({id:id, cat:cat, text:text});
  gratitudeListPersist();
  return true;
}
function updateGratitudeText(id, text){
  text = (text||"").trim();
  if(!text) return false;
  var g = state.gratitudeList.find(function(x){return String(x.id)===String(id);});
  if(!g) return false;
  g.text = text;
  gratitudeListPersist();
  return true;
}
function deleteGratitude(id){
  state.gratitudeList = state.gratitudeList.filter(function(x){return String(x.id)!==String(id);});
  gratitudeListPersist();
}
function moveGratitude(id, dir){
  var idxGlobal = state.gratitudeList.findIndex(function(x){return String(x.id)===String(id);});
  if(idxGlobal<0) return;
  var cat = state.gratitudeList[idxGlobal].cat;
  var catIds = state.gratitudeList.filter(function(x){return x.cat===cat;}).map(function(x){return x.id;});
  var idx = catIds.map(String).indexOf(String(id)); // los ids fijos son números y el del botón llega como texto
  var swapIdx = idx+dir;
  if(idx<0 || swapIdx<0 || swapIdx>=catIds.length) return;
  var aIdx = state.gratitudeList.findIndex(function(x){return String(x.id)===String(catIds[idx]);});
  var bIdx = state.gratitudeList.findIndex(function(x){return String(x.id)===String(catIds[swapIdx]);});
  var tmp = state.gratitudeList[aIdx]; state.gratitudeList[aIdx]=state.gratitudeList[bIdx]; state.gratitudeList[bIdx]=tmp;
  gratitudeListPersist();
}
function perdonOverallAvg(){
  var items = state.forgivenessItems;
  if(!items.length) return null;
  var sum=0; items.forEach(function(it){ sum+= (typeof it.level==="number"?it.level:5); });
  return (sum/items.length).toFixed(1);
}
/* "Mentalidad": promedio combinado de las calificaciones 1-10 que ya haces en Tareas diarias
   (Abundancia, Gratitud, Creencias, Perdón) — un único número para ver tu mentalidad de un vistazo. */
function mentalidadIndiceGlobal(){
  var parts = [];
  if(state.affirmationsList.length) parts.push(parseFloat(affirmationOverallAvg()));
  if(state.gratitudeList.length) parts.push(parseFloat(gratitudeOverallAvg()));
  if(state.icpBeliefsList.length) parts.push(parseFloat(icpBeliefsAvgInteriorization()));
  var perdon = perdonOverallAvg();
  if(perdon!=null) parts.push(parseFloat(perdon));
  if(!parts.length) return null;
  return (parts.reduce(function(s,v){return s+v;},0)/parts.length).toFixed(1);
}
function latestValuesSnapshot(){
  return state.valuesHistory.length ? state.valuesHistory[state.valuesHistory.length-1] : null;
}
function lastUpdatedDateFor(history,key){
  var lastVal=null, lastDate=null;
  for(var i=0;i<history.length;i++){
    var r = history[i].ratings ? history[i].ratings[key] : undefined;
    if(r==null) continue;
    if(lastVal===null || r!==lastVal){ lastDate = history[i].id; lastVal = r; }
  }
  return lastDate;
}

/* ---------- Gráficos SVG (The Value) ----------
   Mismo contrato que antes (mismos parámetros y tamaños) para no tocar ninguna de las
   pantallas que los usan, pero con degradados de marca, curvas suaves sin rebasar los
   datos (monótonas), tooltips (atributo data-tip) y una animación de dibujo que solo se
   reproduce la primera vez que el gráfico aparece en una vista (la clase .tv-anim la pone
   tvAnimateNewCharts() después de cada render; un refresco de datos no la repite). */
var tvChartSeq = 0;
function tvUid(p){ tvChartSeq = (tvChartSeq+1) % 1000000; return 'tv'+p+tvChartSeq; }
function tvIsDefaultColor(c){ return !c || c==='var(--accent)'; }
function tvKey(kind, arr){
  var s = kind+':'; try{ s += JSON.stringify(arr).slice(0,600); }catch(e){}
  var h = 0; for(var i=0;i<s.length;i++){ h = (h*31 + s.charCodeAt(i))|0; }
  return kind+'_'+h;
}
/* Degradado de marca en coordenadas del propio gráfico (userSpaceOnUse): así una línea
   plana o un elemento de alto 0 no se queda sin pintar, como pasa con objectBoundingBox. */
function tvBrandGrad(id, x1, y1, x2, y2){
  return '<linearGradient id="'+id+'" gradientUnits="userSpaceOnUse" x1="'+x1+'" y1="'+y1+'" x2="'+x2+'" y2="'+y2+'">'+
    '<stop offset="0" style="stop-color:var(--chart-1)"/><stop offset=".55" style="stop-color:var(--chart-2)"/><stop offset="1" style="stop-color:var(--chart-3)"/></linearGradient>';
}
function tvAreaGrad(id, color, y1, y2){
  return '<linearGradient id="'+id+'" gradientUnits="userSpaceOnUse" x1="0" y1="'+y1+'" x2="0" y2="'+y2+'">'+
    '<stop offset="0" style="stop-color:'+color+';stop-opacity:.26"/><stop offset="1" style="stop-color:'+color+';stop-opacity:0"/></linearGradient>';
}
function tvPt(p){ return p[0].toFixed(1)+','+p[1].toFixed(1); }
/* Interpolación cúbica monótona (como curveMonotoneX): suave, pero nunca dibuja picos
   o valles que no existen en los datos. */
function tvMonotonePath(pts){
  var n = pts.length;
  if(n<2) return '';
  if(n===2) return 'M'+tvPt(pts[0])+' L'+tvPt(pts[1]);
  var dx=[], m=[], t=[], i;
  for(i=0;i<n-1;i++){ dx[i] = pts[i+1][0]-pts[i][0]; m[i] = (pts[i+1][1]-pts[i][1])/(dx[i]||1); }
  t[0] = m[0]; t[n-1] = m[n-2];
  for(i=1;i<n-1;i++){
    if(m[i-1]*m[i] <= 0) t[i] = 0;
    else t[i] = 3*(dx[i-1]+dx[i]) / ((2*dx[i]+dx[i-1])/m[i-1] + (dx[i]+2*dx[i-1])/m[i]);
  }
  var d = 'M'+tvPt(pts[0]);
  for(i=0;i<n-1;i++){
    var h = dx[i]/3;
    d += ' C'+(pts[i][0]+h).toFixed(1)+','+(pts[i][1]+t[i]*h).toFixed(1)+' '+(pts[i+1][0]-h).toFixed(1)+','+(pts[i+1][1]-t[i+1]*h).toFixed(1)+' '+tvPt(pts[i+1]);
  }
  return d;
}
function ringSVG(pct,size,strokeColor,trackColor,textColor){
  size = size||46;
  pct = clamp(Math.round(+pct||0),0,100);
  var sw = Math.max(4, Math.round(size*0.1)), r = size/2 - sw/2 - 1, c = size/2;
  var circ = +(2*Math.PI*r).toFixed(2), off = +(circ*(1-pct/100)).toFixed(2);
  var gid = tvUid('r'), useGrad = tvIsDefaultColor(strokeColor);
  var stroke = useGrad ? 'url(#'+gid+')' : strokeColor;
  var fs = Math.max(10, Math.round(size*0.27));
  return '<svg class="tv-chart tv-ring" data-chart-key="'+tvKey('ring',[pct,size])+'" width="'+size+'" height="'+size+'" viewBox="0 0 '+size+' '+size+'" role="img" aria-label="'+pct+' %">'+
    (useGrad ? '<defs>'+tvBrandGrad(gid,0,0,size,size)+'</defs>' : '')+
    '<circle cx="'+c+'" cy="'+c+'" r="'+r+'" fill="none" stroke="'+(trackColor||'var(--surface-3)')+'" stroke-width="'+sw+'"/>'+
    (pct>0 ? '<circle class="tv-ring-arc" cx="'+c+'" cy="'+c+'" r="'+r+'" fill="none" stroke="'+stroke+'" stroke-width="'+sw+'" stroke-linecap="round" stroke-dasharray="'+circ+'" style="--circ:'+circ+';stroke-dashoffset:'+off+'" transform="rotate(-90 '+c+' '+c+')"/>' : '')+
    '<text x="'+c+'" y="'+c+'" text-anchor="middle" dominant-baseline="central" font-size="'+fs+'" fill="'+(textColor||'var(--fg)')+'">'+pct+'</text>'+
  '</svg>';
}
function radarSVG(ratings,axisLabels){
  axisLabels = axisLabels || VALUES;
  var n = axisLabels.length, size=280, c=size/2, maxR=c-56;
  var gid = tvUid('rd');
  function ptFor(i,val){
    var ang = -Math.PI/2 + i*(2*Math.PI/n);
    var r = maxR*(val/10);
    return [c+r*Math.cos(ang), c+r*Math.sin(ang)];
  }
  var vals = axisLabels.map(function(v){ var x = parseFloat(ratings && ratings[v]); return isNaN(x) ? 0 : clamp(x,0,10); });
  var poly = vals.map(function(val,i){ return tvPt(ptFor(i,val)); }).join(" ");
  var grids = [10,8,6,4,2].map(function(lvl, li){
    var p = axisLabels.map(function(v,i){ return tvPt(ptFor(i,lvl)); }).join(" ");
    return '<polygon points="'+p+'" fill="'+(li%2===0?'var(--surface-2)':'var(--surface)')+'" fill-opacity="'+(li%2===0?'.7':'0')+'" stroke="var(--border)" stroke-width="1"/>';
  }).join("");
  var axes = axisLabels.map(function(v,i){
    var p = ptFor(i,10);
    return '<line x1="'+c+'" y1="'+c+'" x2="'+p[0].toFixed(1)+'" y2="'+p[1].toFixed(1)+'" stroke="var(--border)" stroke-width="1"/>';
  }).join("");
  var labels = axisLabels.map(function(v,i){
    var p = ptFor(i,11.6), anchor = 'middle';
    var short = v.length>16? v.slice(0,14)+"…" : v;
    /* Con pocos ejes (p. ej. el radar del panel) las etiquetas laterales se alinean hacia
       fuera del anillo para no taparse con los puntos cercanos al máximo. */
    if(n<=8){
      var q = ptFor(i,10), dx = q[0]-c;
      if(dx < -4){ anchor = 'end'; p = [q[0]-8, q[1]]; }
      else if(dx > 4){ anchor = 'start'; p = [q[0]+8, q[1]]; }
    }
    return '<text x="'+p[0].toFixed(1)+'" y="'+p[1].toFixed(1)+'" text-anchor="'+anchor+'" dominant-baseline="middle" font-size="'+(n<=8?9.5:7.4)+'" font-weight="600" fill="var(--muted)">'+esc(short)+'</text>';
  }).join("");
  var dots = vals.map(function(val,i){
    var p = ptFor(i,val);
    return '<g class="tv-dotwrap"><circle class="tv-dot tv-pop" style="--d:'+(i*24)+'ms" cx="'+p[0].toFixed(1)+'" cy="'+p[1].toFixed(1)+'" r="2.8" stroke="var(--accent)"/>'+
      '<circle class="tv-hit" cx="'+p[0].toFixed(1)+'" cy="'+p[1].toFixed(1)+'" r="9" data-tip="'+esc(axisLabels[i])+': '+(Math.round(val*10)/10)+'/10"/></g>';
  }).join("");
  return '<svg class="tv-chart tv-radar" data-chart-key="'+tvKey('radar',vals)+'" viewBox="0 0 '+size+' '+size+'" width="100%" style="max-width:320px;display:block;margin:0 auto;overflow:visible;" role="img" aria-label="Gráfico de radar">'+
    '<defs>'+tvBrandGrad(gid,c-maxR,c-maxR,c+maxR,c+maxR)+'</defs>'+
    grids+axes+
    '<g class="tv-radar-shape" style="transform-origin:'+c+'px '+c+'px;">'+
      '<polygon points="'+poly+'" fill="url(#'+gid+')" fill-opacity=".2" stroke="url(#'+gid+')" stroke-width="2.2" stroke-linejoin="round"/>'+
    '</g>'+
    dots+labels+
  '</svg>';
}
/* Barras: ahora en HTML (flex) en vez de SVG — nítidas y con esquinas perfectas a cualquier
   ancho de tarjeta. Mismos parámetros que antes + dos opcionales (labels para el tooltip,
   opts {h, axisLabels, todayIdx, fmt}). Comparten un único degradado vertical: las barras
   bajas quedan naranjas y solo las altas llegan al morado. */
function barsSVG(values,max,color,labels,opts){
  opts = opts||{};
  values = values||[];
  var n = values.length, h = opts.h || 64;
  var solid = !tvIsDefaultColor(color);
  var todayIdx = (opts.todayIdx!=null) ? opts.todayIdx : -1;
  function fmt(v){ return opts.fmt ? opts.fmt(v) : String(Math.round(v*10)/10); }
  var bars = values.map(function(v,i){
    v = +v||0;
    var pct = max>0 ? clamp(v/max*100,0,100) : 0;
    var shown = v>0 ? Math.max(pct,4) : 0;
    var tip = (labels && labels[i]!=null) ? (labels[i]+' · '+fmt(v)) : fmt(v);
    var style = '--h:'+shown.toFixed(1)+'%;'+(solid ? '--bar-c:'+color+';' : '--bg-h:'+(shown>0 ? (10000/shown).toFixed(1) : 100)+'%;');
    return '<span class="tv-bar'+(v>0?'':' zero')+(solid?' solid':'')+(i===todayIdx?' today':'')+'" data-tip="'+esc(tip)+'" style="--d:'+(i*26)+'ms;"><i style="'+style+'"></i></span>';
  }).join('');
  var axis = (opts.axisLabels && opts.axisLabels.length===n) ?
    '<div class="tv-bars-axis">'+opts.axisLabels.map(function(l,i){ return '<span'+(i===todayIdx?' class="today"':'')+'>'+esc(l)+'</span>'; }).join('')+'</div>' : '';
  return '<div class="tv-chart tv-bars-wrap" data-chart-key="'+tvKey('bars',values)+'"><div class="tv-bars" style="height:'+h+'px;">'+bars+'</div>'+axis+'</div>';
}
function sparklineSVG(values,min,max,color,w,h){
  w = w||84; h = h||26;
  if(!values || values.length<2) return '<svg width="'+w+'" height="'+h+'"></svg>';
  var range = (max-min)||1, pad = 3;
  var step = (w-pad*2)/(values.length-1);
  var pts = values.map(function(v,i){ return [pad+i*step, h-pad-((clamp(v,min,max)-min)/range)*(h-pad*2)]; });
  var useGrad = tvIsDefaultColor(color), gid = tvUid('s'), aid = tvUid('sa');
  var stroke = useGrad ? 'url(#'+gid+')' : color;
  var line = tvMonotonePath(pts);
  var last = pts[pts.length-1];
  var area = line+' L'+last[0].toFixed(1)+','+h+' L'+pts[0][0].toFixed(1)+','+h+' Z';
  return '<svg class="tv-chart tv-spark" data-chart-key="'+tvKey('spark',values)+'" width="'+w+'" height="'+h+'" viewBox="0 0 '+w+' '+h+'" preserveAspectRatio="none" style="overflow:visible;">'+
    '<defs>'+(useGrad ? tvBrandGrad(gid,0,0,w,0) : '')+tvAreaGrad(aid, useGrad?'var(--chart-2)':color, 0, h)+'</defs>'+
    '<path class="tv-area" d="'+area+'" fill="url(#'+aid+')"/>'+
    '<path class="tv-draw" d="'+line+'" pathLength="1" stroke-dasharray="1" fill="none" stroke="'+stroke+'" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>'+
    '<circle class="tv-pop" style="--d:600ms" cx="'+last[0].toFixed(1)+'" cy="'+last[1].toFixed(1)+'" r="2.6" fill="'+(useGrad?'var(--chart-3)':color)+'"/>'+
  '</svg>';
}

/* ================= RENDER: RESUMEN ================= */
/* Vive ahora como subpestaña "Resumen" dentro de Análisis (ver renderAnalisis) — antes era
   su propia pestaña principal. Construye el HTML y lo devuelve, en vez de pintarlo
   directamente, para encajar en el mismo contrato que el resto de subpestañas de Análisis. */
function analisisResumenHTML(){
  var phys = physicalStats(), nutr = nutritionStats(), sleepR = sleepStats(), aff = affirmationStats(), grat = gratitudeStats();
  var vsnap = latestValuesSnapshot();
  var avgValue = vsnap ? (VALUES.reduce(function(s,v){return s+(vsnap.ratings[v]||0);},0)/VALUES.length).toFixed(1) : null;
  var psnapResumen = latestPrinciplesSnapshot();
  var principleTitles = PRINCIPLES.map(function(p){ return p.title; });
  var avgPrinciple = psnapResumen ? (principleTitles.reduce(function(s,t){return s+(psnapResumen.ratings[t]||0);},0)/principleTitles.length).toFixed(1) : null;
  var purposeProgress = purposeOverallPct();
  var purposeAvgPct = Math.round((purposeProgress.experiencias+purposeProgress.crecimiento+purposeProgress.ayudar_mundo)/3);
  var n = dayNumberFor(todayISO());
  var day = getDay(state.selectedDate);
  var icpThoughtsToday = state.icpThoughts.filter(function(t){ return t.datetime && t.datetime.slice(0,10)===state.selectedDate; }).length;
  var bel = icpBeliefsStats();
  var tallerHoursToday = icpWorkshopsHoursOn(state.selectedDate);
  var tallerEnCursoCount = icpEnCursoWorkshopsCount();
  var tallerWeek = icpWorkshopsWeekStats();
  var icpThoughtsWeekCount = state.icpThoughts.filter(function(t){ return t.datetime && dayNumberFor(t.datetime.slice(0,10))>=dayNumberFor(todayISO())-6 && dayNumberFor(t.datetime.slice(0,10))<=dayNumberFor(todayISO()); }).length;
  var weekGroups = [
    { group:"Tareas diarias", icon:"calendar", tiles:[
      tile(aff.index+"%","Índice abundancia","sparkles","var(--gold-soft)","var(--gold)"),
      tile(aff.streak,"Racha abundancia","flame","var(--gold-soft)","var(--gold)"),
      tile(grat.index+"%","Índice gratitud","heart","var(--gold-soft)","var(--gold)"),
      tile(grat.streak,"Racha gratitud","flame","var(--gold-soft)","var(--gold)"),
      tile(bel.index+"%","Índice creencias","bolt","var(--gold-soft)","var(--gold)"),
      tile(bel.streak,"Racha creencias","flame","var(--gold-soft)","var(--gold)"),
      tile(fmtHoursMinutes(tallerWeek.hours7),"Talleres (7 días)","play","var(--gold-soft)","var(--gold)"),
      tile(tallerWeek.streak,"Racha talleres","flame","var(--gold-soft)","var(--gold)"),
      tile(icpThoughtsWeekCount,"Pensamientos (7 días)","message","var(--gold-soft)","var(--gold)")
    ]},
    { group:"Cuerpo", icon:"activity", tiles:[
      tile(phys.pct+"%","Físico cumplido","dumbbell","var(--accent-soft)","var(--accent)"),
      tile(phys.streak,"Racha físico","flame","var(--accent-soft)","var(--accent)"),
      tile(nutr.pct+"%","Días sanos","leaf","var(--teal-soft)","var(--teal)"),
      tile(nutr.streak,"Racha alimentación","flame","var(--teal-soft)","var(--teal)"),
      tile(sleepR.avgHours!=null?sleepR.avgHours.toFixed(1)+"h":"—","Promedio de sueño","moon","var(--accent-2-soft, var(--accent-soft))","var(--accent-2)"),
      tile(sleepR.streak,"Racha de buen descanso","flame","var(--accent-2-soft, var(--accent-soft))","var(--accent-2)")
    ]},
    { group:"ICP", icon:"brain", tiles:[
      tile(vsnap?avgValue:"—","Promedio valores","compass","var(--accent-soft)","var(--accent)"),
      tile(psnapResumen?avgPrinciple:"—","Promedio nivel de conciencia","shield","var(--teal-soft)","var(--teal)"),
      tile(purposeAvgPct+"%","Progreso propósito","target","var(--accent-2-soft, var(--accent-soft))","var(--accent-2)")
    ]}
  ];
  var glanceGroups = [
    { group:"Tareas diarias", icon:"calendar", items:[
      {label:"Abundancia", icon:"sparkles", ok: aff.readToday===aff.total, detail: aff.readToday+" / "+aff.total+" afirmaciones hoy", color:"var(--gold)"},
      {label:"Gratitud", icon:"heart", ok: grat.readToday===grat.total, detail: grat.readToday+" / "+grat.total+" agradecimientos hoy", color:"var(--gold)"},
      {label:"Creencias", icon:"bolt", ok: bel.readToday===bel.total, detail: bel.readToday+" / "+bel.total+" creencias hoy", color:"var(--gold)"},
      {label:"Talleres", icon:"play", ok: tallerHoursToday>0, detail: tallerHoursToday>0 ? (fmtHoursMinutes(tallerHoursToday)+" dedicados hoy") : (tallerEnCursoCount>0 ? (tallerEnCursoCount+" taller"+(tallerEnCursoCount===1?"":"es")+" en curso, nada hoy") : "Sin talleres en curso"), color:"var(--gold)"},
      {label:"Pensamientos", icon:"message", ok: icpThoughtsToday>0, detail: icpThoughtsToday>0?(icpThoughtsToday+" pensamiento"+(icpThoughtsToday===1?"":"s")+" hoy"):"Sin registros hoy", color:"var(--gold)"}
    ]},
    { group:"Cuerpo", icon:"activity", items:[
      {label:"Físico", icon:"dumbbell", ok: phys.trainedToday, detail: phys.trainedToday?"Entrenaste hoy":(phys.last?"Último: "+fmtDateLong(phys.last.date):"Sin registros"), color:"var(--accent)"},
      {label:"Alimentación", icon:"leaf", ok: day.nutrition.healthy===true, detail: day.nutrition.healthy===true?"Día sano":(day.nutrition.healthy===false?"No lo logré":"Sin registrar"), color:"var(--teal)"},
      {label:"Sueño", icon:"moon", ok: day.sleep.hours!=null || day.sleep.quality!=null, detail: day.sleep.hours!=null?(day.sleep.hours+"h"+(day.sleep.quality!=null?(" · calidad "+day.sleep.quality+"/10"):"")):"Sin registrar", color:"var(--accent-2)"}
    ]},
    { group:"ICP", icon:"brain", items:[
      {label:"Valores", icon:"compass", ok: !!vsnap, detail: vsnap?("Último: "+fmtDateLong(vsnap.id)+" · "+avgValue+"/10"):"Sin evaluaciones", color:"var(--accent)"},
      {label:"Nivel de conciencia", icon:"shield", ok: !!psnapResumen, detail: psnapResumen?("Último: "+fmtDateLong(psnapResumen.id)+" · "+avgPrinciple+"/10"):"Sin evaluaciones", color:"var(--teal)"},
      {label:"Propósito", icon:"target", ok: purposeAvgPct>0, detail: purposeAvgPct+"% de progreso general", color:"var(--accent-2)"}
    ]}
  ];
  var html = '';
  html += '<div class="card hero-card" style="position:relative; z-index:1;">'+
    '<div class="row between" style="align-items:flex-start; position:relative; z-index:1;">'+
      '<div><span class="section-head-kicker" style="color:rgba(246,247,255,.75);">'+iconSVG('bolt',13)+'<span>The Value · '+fmtDateLong(state.selectedDate)+'</span></span>'+
      '<h2 style="font-size:26px; margin-top:2px;">Día '+clamp(n,0,TOTAL_DAYS)+' de '+TOTAL_DAYS+'</h2><p class="sub">'+(TOTAL_DAYS-n>0?(TOTAL_DAYS-n)+' días por recorrer':'¡Reto cumplido!')+'</p></div>'+
      ringSVG(Math.round(clamp(n,0,TOTAL_DAYS)/TOTAL_DAYS*100),64,'#F6F7FF','rgba(246,247,255,.28)','#F6F7FF')+
    '</div></div>';

  html += '<div class="card"><h2>Hoy de un vistazo</h2><p class="sub">'+fmtDateLong(state.selectedDate)+'</p>'+
    glanceGroups.map(function(grp){
      return '<div class="glance-group">'+
        '<div class="glance-group-title">'+iconSVG(grp.icon,13)+'<span>'+grp.group+'</span></div>'+
        grp.items.map(function(g){
          return '<div class="glance-row"><span class="glance-icon" style="background:var(--surface-2);background:color-mix(in srgb,'+g.color+' '+(g.ok?16:9)+'%,var(--surface-2));color:'+g.color+';opacity:'+(g.ok?1:.55)+';">'+iconSVG(g.icon,15)+'</span><span class="glance-label">'+g.label+'</span><span class="glance-detail">'+g.detail+'</span><span class="glance-check" style="color:'+g.color+';">'+(g.ok?iconSVG('check',14):'')+'</span></div>';
        }).join("") +
      '</div>';
    }).join("") +
  '</div>';

  html += '<div class="card"><h2>Esta semana</h2><p class="sub">Promedios y rachas por sección</p>'+
    weekGroups.map(function(grp){
      return '<div class="glance-group">'+
        '<div class="glance-group-title">'+iconSVG(grp.icon,13)+'<span>'+grp.group+'</span></div>'+
        '<div class="tile-grid">'+grp.tiles.join("")+'</div>'+
      '</div>';
    }).join("") +
  '</div>';

  var mentalidad = mentalidadIndiceGlobal();
  var perdonAvg = perdonOverallAvg();
  html += '<div class="card"><h2>Tu índice de mentalidad</h2><p class="sub">Promedio combinado de tus calificaciones en Abundancia, Gratitud, Creencias y Perdón — un número para ver tu mentalidad de un vistazo.</p>'+
    (mentalidad!=null ?
      '<div class="row" style="align-items:center;gap:20px;margin:10px 0 16px;">'+
        ringSVG(Math.round(mentalidad*10),72,'var(--gold)')+
        '<div><span class="mono" style="font-size:30px;font-weight:800;">'+mentalidad+'</span><span class="sub" style="font-size:14px;">/10</span></div>'+
      '</div>'+
      radarSVG({"Abundancia":parseFloat(affirmationOverallAvg()),"Gratitud":parseFloat(gratitudeOverallAvg()),"Creencias":parseFloat(icpBeliefsAvgInteriorization()),"Perdón":perdonAvg!=null?parseFloat(perdonAvg):0},["Abundancia","Gratitud","Creencias","Perdón"])
    : '<p class="sub" style="text-align:center;">Todavía no tienes calificaciones registradas en Tareas diarias.</p>')+
  '</div>';

  var valIds = (typeof valFocus==="function" && state.valoresEval) ? valFocus().filter(valEvalDone) : [];
  if(valIds.length>=3){
    var valR = {}, valL = valIds.map(function(id){ return VAL_IDX[id].name; });
    valIds.forEach(function(id){ valR[VAL_IDX[id].name] = Math.round(valAOf(id)*10)/10; });
    html += '<div class="card"><h2>Tus valores</h2><p class="sub">Aplicación real de los valores de tu foco (de 1 a 10). El detalle está en Tareas diarias → Valores → Mi mapa.</p>'+radarSVG(valR, valL)+'</div>';
  } else
  html += '<div class="card"><h2>Rueda de valores</h2>'+
    (vsnap ? ('<p class="sub">Última evaluación: '+fmtDateLong(vsnap.id)+' · promedio '+avgValue+'/10</p>'+radarSVG(vsnap.ratings,VALUES))
           : '<p class="sub" style="text-align:center;">Todavía no evalúas tus valores. Ve a Tareas diarias → Valores.</p>') +
  '</div>';

  html += '<div class="card"><h2>Diagrama de nivel de conciencia</h2>'+
    (psnapResumen ? ('<p class="sub">Última evaluación: '+fmtDateLong(psnapResumen.id)+' · promedio '+avgPrinciple+'/10</p>'+radarSVG(psnapResumen.ratings,principleTitles))
           : '<p class="sub" style="text-align:center;">Todavía no registras tu primera evaluación. Ve a ICP → Nivel de conciencia. <span class="mono" style="opacity:.55;">(cargados: '+state.principlesHistory.length+')</span></p>') +
  '</div>';

  html += '<div class="card"><h2>Propósito</h2><p class="sub">Progreso en tus tres frentes</p>'+
    PURPOSE_CATS.map(function(c){
      var pct = purposeProgress[c.id];
      return '<div style="margin-bottom:10px;"><div class="row between" style="margin-bottom:4px;"><span style="font-size:13px;">'+c.label+'</span><span class="mono" style="font-size:12px;color:var(--muted);">'+pct+'%</span></div><div class="progress"><span style="width:'+pct+'%;"></span></div></div>';
    }).join("") +
  '</div>';

  return html;
}
function stat(n,l,color){ return '<div class="stat'+(color?' accented':'')+'" style="'+(color?('border-left-color:'+color+';'):'')+'"><div class="n">'+n+'</div><div class="l">'+l+'</div></div>'; }
function tile(value,label,iconKey,bg,fg){ return '<div class="tile" style="background:'+bg+';color:'+fg+';"><div class="tile-icon">'+iconSVG(iconKey,16)+'</div><div class="tile-value">'+value+'</div><div class="tile-label">'+label+'</div></div>'; }

/* ================= RENDER: FÍSICO ================= */

/* ---- helpers ---- */
function fisicoLastSession(){
  if(!state.fisicoEntrenamientos.length) return null;
  return state.fisicoEntrenamientos.slice().sort(function(a,b){return (b.date||"").localeCompare(a.date||"");})[0];
}
function fisicoStreak(){
  var set={};
  state.fisicoEntrenamientos.forEach(function(e){ if(e.date) set[e.date]=true; });
  var streak=0; var d=todayISO();
  while(set[d]){ streak++; d=addDaysISO(d,-1); }
  return streak;
}
function fisicoGroupCounts(days){
  var cutoff = Date.now()-days*86400000;
  var counts={};
  state.fisicoEntrenamientos.forEach(function(e){
    if(!e.date || new Date(e.date).getTime()<cutoff) return;
    (e.exercises||[]).forEach(function(ex){ if(ex.group) counts[ex.group]=(counts[ex.group]||0)+1; });
  });
  return counts;
}
function sessionGroups(s){
  var set={};
  (s.exercises||[]).forEach(function(ex){ if(ex.group) set[ex.group]=true; });
  return Object.keys(set);
}
function fisicoExerciseNameList(){
  var set={};
  state.fisicoEntrenamientos.forEach(function(e){ (e.exercises||[]).forEach(function(ex){ if(ex.name) set[ex.name]=true; }); });
  return Object.keys(set).sort();
}
function fisicoTopExercises(n){
  var counts={};
  state.fisicoEntrenamientos.forEach(function(e){ (e.exercises||[]).forEach(function(ex){ if(!ex.name) return; counts[ex.name]=(counts[ex.name]||0)+1; }); });
  return Object.keys(counts).map(function(k){return {name:k,count:counts[k]};}).sort(function(a,b){return b.count-a.count;}).slice(0,n||5);
}
function fisicoLastMedida(){
  if(!state.fisicoMedidas.length) return null;
  return state.fisicoMedidas.slice().sort(function(a,b){return (b.date||"").localeCompare(a.date||"");})[0];
}
function fisicoMedidaSeries(key){
  return state.fisicoMedidas
    .filter(function(m){ return m[key]!=null && m[key]!=="" && m.date; })
    .map(function(m){ return {date:m.date, value:parseFloat(m[key])}; })
    .sort(function(a,b){ return a.date<b.date?-1:(a.date>b.date?1:0); });
}

/* ---- loading gate + sub-nav ---- */
function fisicoLoaded(){
  switch(state.fisicoSubtab){
    case "registro": return state.fisicoEntrenamientosLoaded;
    case "medidas": return state.fisicoMedidasLoaded;
    default: return state.fisicoEntrenamientosLoaded && state.fisicoMedidasLoaded;
  }
}
function fisicoSubtabsHTML(){
  return '<div class="tabs">' + FISICO_SUBTABS.map(function(t){
    return '<button class="tab-btn'+(t.id===state.fisicoSubtab?' active':'')+'" data-fisico-sub="'+t.id+'">'+iconSVG(FISICO_SUBTAB_ICON[t.id])+'<span>'+t.label+'</span></button>';
  }).join('') + '</div>';
}
function wireFisicoSubtabsNav(){
  $all('[data-fisico-sub]').forEach(function(btn){
    btn.addEventListener('click', function(){ state.fisicoSubtab = btn.getAttribute('data-fisico-sub'); renderFisico(); });
  });
}

/* ---- dashboard ---- */
function fisicoDashboardHTML(){
  var last = fisicoLastSession();
  var lastMed = fisicoLastMedida();
  var freq7 = state.fisicoEntrenamientos.filter(function(e){ return e.date && new Date(e.date).getTime() >= Date.now()-7*86400000; }).length;
  var freq30 = state.fisicoEntrenamientos.filter(function(e){ return e.date && new Date(e.date).getTime() >= Date.now()-30*86400000; }).length;
  var groupCounts = fisicoGroupCounts(30);
  var groupsSorted = Object.keys(groupCounts).sort(function(a,b){return groupCounts[b]-groupCounts[a];});
  var maxGroupCount = groupsSorted.length ? Math.max.apply(null, groupsSorted.map(function(x){return groupCounts[x];})) : 1;
  var topEx = fisicoTopExercises(5);
  var weightSeries = fisicoMedidaSeries("weight");

  var html = '<div class="card"><h2>Panel de evolución física</h2><p class="sub">Resumen de tu entrenamiento y tu cuerpo</p>'+
    '<div class="stack">'+
      icpStatRow("Último entrenamiento", last?fmtDateLong(last.date):"Sin registros")+
      icpStatRow("Entrenamientos (7 días)", freq7)+
      icpStatRow("Entrenamientos (30 días)", freq30)+
      icpStatRow("Racha actual", fisicoStreak()+" días")+
      icpStatRow("Total de sesiones registradas", state.fisicoEntrenamientos.length)+
    '</div>'+
  '</div>';

  html += '<div class="card"><h2>Grupos musculares trabajados</h2><p class="sub">Últimos 30 días</p>'+
    (groupsSorted.length ? '<div class="stack">'+groupsSorted.map(function(g){
      var count=groupCounts[g]; var pct=Math.round(count/maxGroupCount*100);
      return '<div style="margin-bottom:8px;"><div class="row between" style="margin-bottom:4px;"><span style="font-size:13px;">'+esc(g)+'</span><span class="mono" style="font-size:12px;color:var(--muted);">'+count+'×</span></div><div class="progress"><span style="width:'+pct+'%;"></span></div></div>';
    }).join('')+'</div>' : '<p class="sub" style="text-align:center;">Todavía no registras entrenamientos.</p>')+
  '</div>';

  html += '<div class="card"><h2>Ejercicios frecuentes</h2>'+
    (topEx.length ? '<div class="stack">'+topEx.map(function(e){
      return '<div class="row between" style="padding:6px 0;border-bottom:1px solid var(--border);"><span style="font-size:13px;flex:1;">'+esc(e.name)+'</span><span class="mono" style="font-size:12px;color:var(--muted);">×'+e.count+'</span></div>';
    }).join('')+'</div>' : '<p class="sub" style="text-align:center;">Todavía no hay ejercicios registrados.</p>')+
  '</div>';

  html += '<div class="card"><h2>Últimas medidas</h2>'+
    (lastMed ? ('<p class="sub">'+fmtDateLong(lastMed.date)+'</p><div class="stack">'+FISICO_MEASURE_FIELDS.filter(function(f){return lastMed[f.key]!=null;}).map(function(f){
      return icpStatRow(f.label, lastMed[f.key]+' '+f.unit);
    }).join('')+'</div>') : '<p class="sub" style="text-align:center;">Todavía no registras medidas corporales.</p>')+
  '</div>';

  html += '<div class="card"><h2>Evolución del peso</h2>'+
    (weightSeries.length>1 ? sparklineSVG(weightSeries.map(function(p){return p.value;}),Math.min.apply(null,weightSeries.map(function(p){return p.value;})),Math.max.apply(null,weightSeries.map(function(p){return p.value;})),'var(--teal)',280,50) : '<p class="sub" style="text-align:center;">Necesitas al menos 2 registros de peso.</p>')+
  '</div>';

  return html;
}

/* ---- registro de entrenamientos ---- */
function fisicoSessionCardHTML(s){
  var open = !!(state.fisicoSessionOpen && state.fisicoSessionOpen[s.id]);
  var groups = sessionGroups(s);
  var exCount = (s.exercises||[]).length;
  var details = '';
  if(open){
    details =
      '<label class="field" style="margin:4px 0 2px;">Fecha<input type="date" data-fisico-session-date="'+s.id+'" value="'+esc(s.date)+'"></label>'+
      '<div class="section-title">Ejercicios</div>'+
      ((s.exercises&&s.exercises.length) ? '<div class="stack">'+s.exercises.map(function(ex,i){
        return '<div class="row wrap" style="gap:8px;">'+
          '<input type="text" data-fisico-ex-name="'+s.id+'|'+i+'" value="'+esc(ex.name)+'" style="flex:2;min-width:110px;font-size:12.5px;">'+
          '<select data-fisico-ex-group="'+s.id+'|'+i+'" style="flex:1;min-width:120px;font-size:12.5px;">'+FISICO_MUSCLE_GROUPS.map(function(g){return '<option value="'+esc(g)+'" '+(g===ex.group?'selected':'')+'>'+esc(g)+'</option>';}).join('')+'</select>'+
          '<input type="number" min="0" data-fisico-ex-sets="'+s.id+'|'+i+'" value="'+esc(ex.sets)+'" style="flex:1;max-width:70px;font-size:12.5px;">'+
          '<button class="btn ghost danger" data-fisico-ex-del="'+s.id+'|'+i+'">'+iconSVG('close',13)+'</button>'+
        '</div>';
      }).join('')+'</div>' : '<p class="sub" style="text-align:center;">Sin ejercicios registrados.</p>')+
      '<div class="row wrap" style="gap:8px;margin-top:10px;">'+
        '<input type="text" data-fisico-ex-new-name="'+s.id+'" placeholder="Nombre del ejercicio" list="fisico-ex-suggestions" style="flex:2;min-width:110px;font-size:12.5px;">'+
        '<select data-fisico-ex-new-group="'+s.id+'" style="flex:1;min-width:120px;font-size:12.5px;">'+FISICO_MUSCLE_GROUPS.map(function(g){return '<option value="'+esc(g)+'">'+esc(g)+'</option>';}).join('')+'</select>'+
        '<input type="number" min="0" data-fisico-ex-new-sets="'+s.id+'" placeholder="Series" style="flex:1;max-width:70px;font-size:12.5px;">'+
        '<button class="btn" data-fisico-ex-new-add="'+s.id+'">+ Ejercicio</button>'+
      '</div>';
  }
  return '<div class="list-item" style="flex-direction:column;align-items:stretch;gap:8px;padding:12px 0;">'+
    '<div class="row between" style="align-items:flex-start;">'+
      '<div><div style="font-weight:700;font-size:14px;">'+fmtDateLong(s.date)+'</div>'+
      (groups.length ? '<div class="row wrap" style="gap:4px;margin-top:4px;">'+groups.map(function(g){return '<span class="status-chip si" style="font-size:10px;padding:2px 7px;">'+esc(g)+'</span>';}).join('')+'</div>' : '')+
      '</div>'+
      '<span class="row" style="gap:6px;flex:none;align-items:center;">'+
        '<button class="btn'+(open?' primary':'')+'" data-fisico-session-toggle="'+s.id+'" style="font-size:12px;padding:6px 12px;display:inline-flex;align-items:center;gap:5px;">'+iconSVG('edit',13)+'<span>'+(open?'Cerrar edición':'Editar')+'</span></button>'+
        '<button class="btn ghost danger" data-fisico-session-del="'+s.id+'" title="Eliminar entrenamiento" style="flex:none;">'+iconSVG('close',13)+'</button>'+
      '</span>'+
    '</div>'+
    '<p class="sub" style="margin:0;">'+exCount+' ejercicio'+(exCount===1?'':'s')+' registrado'+(exCount===1?'':'s')+'</p>'+
    details+
  '</div>';
}
function fisicoRegistroHTML(){
  var list = state.fisicoEntrenamientos.slice().sort(function(a,b){ return (b.date||"").localeCompare(a.date||""); });
  var html = '<div class="card"><h2>Registrar entrenamiento</h2><p class="sub">Elige el grupo muscular junto al nombre de cada ejercicio</p>'+
    '<label class="field">Fecha<input type="date" id="fisico-session-date" value="'+(state.fisicoDraftDate||todayISO())+'"></label>'+
    '<div class="section-title">Ejercicios</div>'+
    (state.fisicoDraftExercises.length ? '<div class="stack">'+state.fisicoDraftExercises.map(function(ex,i){
      return '<div class="row between" style="padding:4px 0;"><span style="font-size:13px;flex:1;">'+esc(ex.name)+'</span><span class="status-chip si" style="font-size:10px;padding:2px 7px;flex:none;">'+esc(ex.group)+'</span><span class="mono" style="font-size:12px;color:var(--muted);">'+esc(ex.sets)+' series</span><button class="btn ghost danger" data-fisico-draft-ex-del="'+i+'">'+iconSVG('close',13)+'</button></div>';
    }).join('')+'</div>' : '')+
    '<div class="row wrap" style="gap:8px;margin-top:8px;">'+
      '<input type="text" id="fisico-ex-name" placeholder="Nombre del ejercicio" list="fisico-ex-suggestions" style="flex:2;min-width:140px;">'+
      '<select id="fisico-ex-group" style="flex:1;min-width:130px;">'+FISICO_MUSCLE_GROUPS.map(function(g){return '<option value="'+esc(g)+'">'+esc(g)+'</option>';}).join('')+'</select>'+
      '<input type="number" min="0" id="fisico-ex-sets" placeholder="Series" style="flex:1;min-width:70px;">'+
      '<button class="btn" id="fisico-ex-add">+ Ejercicio</button>'+
    '</div>'+
    '<datalist id="fisico-ex-suggestions">'+fisicoExerciseNameList().map(function(n){return '<option value="'+esc(n)+'">';}).join('')+'</datalist>'+
    '<button class="btn primary" id="fisico-session-save" style="margin-top:12px;width:100%;">Guardar entrenamiento</button>'+
  '</div>';

  html += '<div class="card"><h2>Historial de entrenamientos</h2><p class="sub">Toca "Editar" en un entrenamiento para corregir su fecha o sus ejercicios</p>'+
    (list.length ? '<div class="stack">'+list.map(fisicoSessionCardHTML).join('')+'</div>' : '<p class="sub" style="text-align:center;">Todavía no registras entrenamientos.</p>')+
  '</div>';
  return html;
}
function wireFisicoRegistro(){
  var dateInp = $('#fisico-session-date');
  if(dateInp) dateInp.addEventListener('change', function(){ state.fisicoDraftDate = this.value; });
  function addDraftExercise(){
    var nameInp=$('#fisico-ex-name'); var setsInp=$('#fisico-ex-sets'); var groupInp=$('#fisico-ex-group');
    var name=nameInp.value.trim(); if(!name) return;
    var sets=setsInp.value.trim();
    var group=groupInp?groupInp.value:FISICO_MUSCLE_GROUPS[0];
    state.fisicoDraftExercises.push({name:name, sets:sets||"0", group:group});
    renderFisico();
  }
  var exAddBtn=$('#fisico-ex-add'); if(exAddBtn) exAddBtn.addEventListener('click', addDraftExercise);
  var exNameInp=$('#fisico-ex-name'); if(exNameInp) exNameInp.addEventListener('keydown', function(e){ if(e.key==="Enter"){ e.preventDefault(); addDraftExercise(); } });
  $all('[data-fisico-draft-ex-del]').forEach(function(btn){
    btn.addEventListener('click', function(){
      var i=parseInt(btn.getAttribute('data-fisico-draft-ex-del'),10);
      state.fisicoDraftExercises.splice(i,1);
      renderFisico();
    });
  });
  function saveSession(){
    var exercises = state.fisicoDraftExercises.slice();
    if(!exercises.length) return;
    var date = state.fisicoDraftDate || todayISO();
    var id = "fent_"+Date.now()+"_"+Math.floor(Math.random()*999);
    var session = {id:id, date:date, exercises:exercises, _localUpdatedAt:Date.now()};
    state.fisicoEntrenamientos.push(session);
    if(typeof gamAward==="function"){ gamAward("entrenamiento_"+id, gamXpValue("entrenamiento"), "Entrenamiento físico registrado", "dumbbell"); gamChallengesRefresh(); }
    if(state.db) uColl("fisicoEntrenamientos").doc(id).set({date:date,exercises:exercises}).then(function(){
      var s2 = state.fisicoEntrenamientos.find(function(x){return x.id===id;}); if(s2) s2._localUpdatedAt = Date.now();
    }).catch(function(e){
      console.error("saveSession write failed",e);
      state.dbErrors.fisicoEntrenamientosWrite = (e && e.code) ? e.code : ("err:"+(e&&e.message?e.message:e));
      onDataChange();
    });
    state.fisicoDraftExercises = [];
    renderFisico();
  }
  var saveBtn = $('#fisico-session-save'); if(saveBtn) saveBtn.addEventListener('click', saveSession);

  $all('[data-fisico-session-toggle]').forEach(function(btn){
    btn.addEventListener('click', function(){
      var id=btn.getAttribute('data-fisico-session-toggle');
      state.fisicoSessionOpen[id] = !state.fisicoSessionOpen[id];
      renderFisico();
    });
  });
  $all('[data-fisico-session-del]').forEach(function(btn){
    btn.addEventListener('click', function(){
      armDangerButton(btn, "¿Eliminar? Toca de nuevo", function(){
        var id=btn.getAttribute('data-fisico-session-del');
        state.fisicoEntrenamientos = state.fisicoEntrenamientos.filter(function(x){return x.id!==id;});
        if(state.db) uColl("fisicoEntrenamientos").doc(id).delete().catch(function(e){console.error(e);});
        renderFisico();
      });
    });
  });
  function saveFisicoSession(sid, patch){
    var s = state.fisicoEntrenamientos.find(function(x){return x.id===sid;});
    if(!s) return;
    s._localUpdatedAt = Date.now();
    if(!state.db) return;
    uColl("fisicoEntrenamientos").doc(sid).update(patch).then(function(){
      var s2 = state.fisicoEntrenamientos.find(function(x){return x.id===sid;}); if(s2) s2._localUpdatedAt = Date.now();
    }).catch(function(e){
      uColl("fisicoEntrenamientos").doc(sid).set(s).catch(function(e2){
        console.error("fisicoEntrenamientos write failed",e2);
        state.dbErrors.fisicoEntrenamientosWrite = (e2 && e2.code) ? e2.code : ("err:"+(e2&&e2.message?e2.message:e2));
        onDataChange();
      });
    });
  }
  $all('[data-fisico-session-date]').forEach(function(inp){
    inp.addEventListener('change', function(){
      var sid = inp.getAttribute('data-fisico-session-date');
      var s = state.fisicoEntrenamientos.find(function(x){return x.id===sid;});
      if(!s || !inp.value) return;
      s.date = inp.value;
      saveFisicoSession(sid, {date:s.date});
      renderFisico();
    });
  });
  $all('[data-fisico-ex-name]').forEach(function(inp){
    inp.addEventListener('input', debounce(function(){
      var parts = inp.getAttribute('data-fisico-ex-name').split('|'); var sid=parts[0], idx=parseInt(parts[1],10);
      var s = state.fisicoEntrenamientos.find(function(x){return x.id===sid;});
      if(!s || !s.exercises[idx]) return;
      s.exercises[idx].name = inp.value;
      saveFisicoSession(sid, {exercises:s.exercises});
    },500));
  });
  $all('[data-fisico-ex-sets]').forEach(function(inp){
    inp.addEventListener('input', debounce(function(){
      var parts = inp.getAttribute('data-fisico-ex-sets').split('|'); var sid=parts[0], idx=parseInt(parts[1],10);
      var s = state.fisicoEntrenamientos.find(function(x){return x.id===sid;});
      if(!s || !s.exercises[idx]) return;
      s.exercises[idx].sets = inp.value;
      saveFisicoSession(sid, {exercises:s.exercises});
    },500));
  });
  $all('[data-fisico-ex-del]').forEach(function(btn){
    btn.addEventListener('click', function(){
      armDangerButton(btn, "¿Eliminar?", function(){
        var parts = btn.getAttribute('data-fisico-ex-del').split('|'); var sid=parts[0], idx=parseInt(parts[1],10);
        var s = state.fisicoEntrenamientos.find(function(x){return x.id===sid;});
        if(!s) return;
        s.exercises.splice(idx,1);
        saveFisicoSession(sid, {exercises:s.exercises});
        renderFisico();
      });
    });
  });
  $all('[data-fisico-ex-group]').forEach(function(sel){
    sel.addEventListener('change', function(){
      var parts = sel.getAttribute('data-fisico-ex-group').split('|'); var sid=parts[0], idx=parseInt(parts[1],10);
      var s = state.fisicoEntrenamientos.find(function(x){return x.id===sid;});
      if(!s || !s.exercises[idx]) return;
      s.exercises[idx].group = sel.value;
      saveFisicoSession(sid, {exercises:s.exercises});
    });
  });
  function addExerciseToSession(sid){
    var nameInp = $('[data-fisico-ex-new-name="'+sid+'"]'); var groupInp = $('[data-fisico-ex-new-group="'+sid+'"]'); var setsInp = $('[data-fisico-ex-new-sets="'+sid+'"]');
    if(!nameInp) return;
    var name = nameInp.value.trim(); if(!name) return;
    var group = groupInp ? groupInp.value : FISICO_MUSCLE_GROUPS[0];
    var sets = setsInp ? setsInp.value.trim() : "";
    var s = state.fisicoEntrenamientos.find(function(x){return x.id===sid;});
    if(!s) return;
    s.exercises = s.exercises || [];
    s.exercises.push({name:name, sets:sets||"0", group:group});
    saveFisicoSession(sid, {exercises:s.exercises});
    renderFisico();
  }
  $all('[data-fisico-ex-new-add]').forEach(function(btn){
    btn.addEventListener('click', function(){ addExerciseToSession(btn.getAttribute('data-fisico-ex-new-add')); });
  });
  $all('[data-fisico-ex-new-name]').forEach(function(inp){
    inp.addEventListener('keydown', function(e){ if(e.key==="Enter"){ e.preventDefault(); addExerciseToSession(inp.getAttribute('data-fisico-ex-new-name')); } });
  });
}

/* ---- medidas corporales ---- */
function fisicoCompareTableHTML(fromDate,toDate){
  var mFrom = state.fisicoMedidas.find(function(m){return m.date===fromDate;});
  var mTo = state.fisicoMedidas.find(function(m){return m.date===toDate;});
  if(!mFrom || !mTo) return '<p class="sub" style="text-align:center;">Selecciona dos fechas con registros.</p>';
  return '<div class="stack" style="margin-top:10px;">' + FISICO_MEASURE_FIELDS.map(function(f){
    var a = mFrom[f.key], b = mTo[f.key];
    if(a==null || a==="" || b==null || b===""){
      return '<div class="row between" style="padding:6px 0;border-bottom:1px solid var(--border);"><span style="font-size:13px;">'+f.label+'</span><span class="sub" style="margin:0;">Sin datos suficientes</span></div>';
    }
    a=parseFloat(a); b=parseFloat(b);
    var diff = Math.round((b-a)*100)/100;
    var pct = a!==0 ? Math.round((diff/a)*1000)/10 : 0;
    var arrow = diff>0 ? '▲' : (diff<0 ? '▼' : '=');
    return '<div class="row between" style="padding:6px 0;border-bottom:1px solid var(--border);flex-wrap:wrap;gap:4px;">'+
      '<span style="font-size:13px;flex:1;min-width:110px;">'+f.label+'</span>'+
      '<span class="mono" style="font-size:12px;color:var(--muted);">'+a+' → '+b+' '+f.unit+'</span>'+
      '<span class="mono" style="font-size:12px;font-weight:700;">'+arrow+' '+(diff>0?'+':'')+diff+' ('+(pct>0?'+':'')+pct+'%)</span>'+
    '</div>';
  }).join('') + '</div>';
}
function fisicoMedidaCardHTML(m){
  var open = !!(state.fisicoMedidaOpen && state.fisicoMedidaOpen[m.id]);
  var details = '';
  if(open){
    details = '<div class="row wrap" style="gap:8px;margin-top:8px;">' + FISICO_MEASURE_FIELDS.map(function(f){
      return '<label style="font-size:11px;color:var(--muted);flex:1;min-width:90px;">'+f.label+' ('+f.unit+')<input type="number" step="0.1" min="0" data-fisico-med-field="'+m.id+'|'+f.key+'" value="'+(m[f.key]!=null?m[f.key]:"")+'" style="width:100%;margin-top:2px;"></label>';
    }).join('') + '</div>';
  }
  return '<div class="list-item" style="flex-direction:column;align-items:stretch;gap:8px;padding:12px 0;">'+
    '<div class="row between" style="align-items:flex-start;">'+
      '<div style="font-weight:700;font-size:14px;">'+fmtDateLong(m.date)+'</div>'+
      '<button class="btn ghost danger" data-fisico-med-del="'+m.id+'" style="flex:none;">'+iconSVG('close',13)+'</button>'+
    '</div>'+
    '<button class="btn ghost" data-fisico-med-toggle="'+m.id+'" style="font-size:12px;align-self:flex-start;">'+(open?'Ocultar detalles ▲':(m.weight!=null?m.weight+' kg · ':'')+'ver detalles ▼')+'</button>'+
    details+
  '</div>';
}
function fisicoMedidasHTML(){
  var list = state.fisicoMedidas.slice().sort(function(a,b){ return (b.date||"").localeCompare(a.date||""); });
  var dates = state.fisicoMedidas.map(function(m){return m.date;}).filter(Boolean).sort();

  var html = '<div class="card"><h2>Registrar medidas</h2><p class="sub">Todas en cm, excepto peso (kg) y grasa corporal (%). Con cuello, cintura y cadera estimamos tu grasa corporal.</p>'+tvFisGuideHTML()+
    '<label class="field">Fecha<input type="date" id="fisico-med-date" value="'+(state.fisicoMedDraftDate||todayISO())+'"></label>'+
    '<div class="row wrap" style="gap:8px;margin-top:8px;">'+
      FISICO_MEASURE_FIELDS.map(function(f){
        var v = state.fisicoMedDraft[f.key]!=null ? state.fisicoMedDraft[f.key] : "";
        return '<label style="font-size:11px;color:var(--muted);flex:1;min-width:90px;">'+f.label+' ('+f.unit+')'+(f.optional?' · opcional':'')+'<input type="number" step="0.1" min="0" data-fisico-med-draft="'+f.key+'" value="'+esc(v)+'" style="width:100%;margin-top:2px;"></label>';
      }).join('')+
    '</div>'+
    '<button class="btn primary" id="fisico-med-save" style="margin-top:12px;width:100%;">Guardar medida</button>'+
  '</div>';

  if(dates.length>=2){
    var from = state.fisicoCompareFrom || dates[0];
    var to = state.fisicoCompareTo || dates[dates.length-1];
    if(dates.indexOf(from)<0) from = dates[0];
    if(dates.indexOf(to)<0) to = dates[dates.length-1];
    html += '<div class="card"><h2>Comparar medidas</h2>'+
      '<div class="row wrap" style="gap:8px;">'+
        '<select id="fisico-cmp-from" style="flex:1;min-width:120px;">'+dates.map(function(d){return '<option value="'+d+'" '+(d===from?'selected':'')+'>'+fmtDateLong(d)+'</option>';}).join('')+'</select>'+
        '<select id="fisico-cmp-to" style="flex:1;min-width:120px;">'+dates.map(function(d){return '<option value="'+d+'" '+(d===to?'selected':'')+'>'+fmtDateLong(d)+'</option>';}).join('')+'</select>'+
      '</div>'+
      fisicoCompareTableHTML(from,to)+
    '</div>';
  }

  html += '<div class="card"><h2>Evolución histórica</h2>'+
    (state.fisicoMedidas.length ? FISICO_MEASURE_FIELDS.map(function(f){
      var series = fisicoMedidaSeries(f.key);
      if(!series.length) return '';
      var last = series[series.length-1];
      return '<div style="margin-bottom:14px;"><div class="row between" style="margin-bottom:4px;"><span style="font-size:13px;">'+f.label+'</span><span class="mono" style="font-size:12px;color:var(--muted);">'+last.value+' '+f.unit+'</span></div>'+
        (series.length>1 ? sparklineSVG(series.map(function(p){return p.value;}),Math.min.apply(null,series.map(function(p){return p.value;})),Math.max.apply(null,series.map(function(p){return p.value;})),'var(--accent)',280,36) : '<p class="sub">Necesitas al menos 2 registros para ver la evolución.</p>')+
      '</div>';
    }).join('') : '<p class="sub" style="text-align:center;">Todavía no registras medidas.</p>')+
  '</div>';

  html += '<div class="card"><h2>Historial de medidas</h2>'+
    (list.length ? '<div class="stack">'+list.map(fisicoMedidaCardHTML).join('')+'</div>' : '<p class="sub" style="text-align:center;">Todavía no registras medidas.</p>')+
  '</div>';
  return html;
}
function wireFisicoMedidas(){
  var dateInp=$('#fisico-med-date'); if(dateInp) dateInp.addEventListener('change', function(){ state.fisicoMedDraftDate = this.value; });
  $all('[data-fisico-med-draft]').forEach(function(inp){
    inp.addEventListener('input', function(){
      var key = inp.getAttribute('data-fisico-med-draft');
      state.fisicoMedDraft[key] = inp.value;
    });
  });
  function saveMedida(){
    var hasAny = FISICO_MEASURE_FIELDS.some(function(f){ return state.fisicoMedDraft[f.key]!=null && state.fisicoMedDraft[f.key]!==""; });
    if(!hasAny) return;
    var date = state.fisicoMedDraftDate || todayISO();
    var id = "fmed_"+Date.now()+"_"+Math.floor(Math.random()*999);
    var data = {date:date};
    FISICO_MEASURE_FIELDS.forEach(function(f){
      var v = state.fisicoMedDraft[f.key];
      data[f.key] = (v!=null && v!=="") ? parseFloat(v) : null;
    });
    var m = Object.assign({id:id}, data);
    state.fisicoMedidas.push(m);
    if(state.db) uColl("fisicoMedidas").doc(id).set(data).catch(function(e){console.error(e);});
    if(typeof gamAward==="function") gamAward("registro_medidas_"+id, gamXpValue("registro_medidas"), "Medidas corporales registradas", "ruler");
    state.fisicoMedDraft = {};
    renderFisico();
  }
  var saveBtn=$('#fisico-med-save'); if(saveBtn) saveBtn.addEventListener('click', saveMedida);

  var cmpFrom=$('#fisico-cmp-from'); if(cmpFrom) cmpFrom.addEventListener('change', function(){ state.fisicoCompareFrom=this.value; renderFisico(); });
  var cmpTo=$('#fisico-cmp-to'); if(cmpTo) cmpTo.addEventListener('change', function(){ state.fisicoCompareTo=this.value; renderFisico(); });

  $all('[data-fisico-med-toggle]').forEach(function(btn){
    btn.addEventListener('click', function(){
      var id=btn.getAttribute('data-fisico-med-toggle');
      state.fisicoMedidaOpen[id] = !state.fisicoMedidaOpen[id];
      renderFisico();
    });
  });
  $all('[data-fisico-med-del]').forEach(function(btn){
    btn.addEventListener('click', function(){
      armDangerButton(btn, "¿Eliminar? Toca de nuevo", function(){
        var id=btn.getAttribute('data-fisico-med-del');
        state.fisicoMedidas = state.fisicoMedidas.filter(function(x){return x.id!==id;});
        if(state.db) uColl("fisicoMedidas").doc(id).delete().catch(function(e){console.error(e);});
        renderFisico();
      });
    });
  });
  $all('[data-fisico-med-field]').forEach(function(inp){
    inp.addEventListener('input', debounce(function(){
      var parts = inp.getAttribute('data-fisico-med-field').split('|'); var id=parts[0], key=parts[1];
      var m = state.fisicoMedidas.find(function(x){return x.id===id;});
      if(!m) return;
      var v = inp.value!=="" ? parseFloat(inp.value) : null;
      m[key] = v;
      var patch = {}; patch[key]=v;
      if(state.db) uColl("fisicoMedidas").doc(id).update(patch).catch(function(e){ uColl("fisicoMedidas").doc(id).set(m); });
    },500));
  });
}

/* ---- router ---- */
function renderFisico(){
  var fisTitle = diarioModuleHeaderHTML("fisico","Mi físico",null,"cuerpoSubtab");
  if(diarioModuleView("cuerpoSubtab")==="comunidad"){
    $("#main").innerHTML = fisTitle + diarioModuleComunidadHTML("fisico");
    wireSubnavDropdowns();
    wireDiarioModuleTabs(renderFisico,"cuerpoSubtab");
    wireDiarioModuleComunidad("fisico","Entrenamiento físico",renderFisico);
    return;
  }
  if(!fisicoLoaded()){
    var elapsed = state.subscribeStartedAt ? (Date.now()-state.subscribeStartedAt) : 0;
    $("#main").innerHTML = fisTitle + fisicoSubtabsHTML() + loadingOrStuckCard("Físico", elapsed<=10000);
    wireSubnavDropdowns();
    wireDiarioModuleTabs(renderFisico,"cuerpoSubtab");
    wireFisicoSubtabsNav();
    var rb = $('#retry-db-load'); if(rb) rb.addEventListener('click', function(){ initDb(); });
    if(elapsed<=10000) setTimeout(function(){ if(state.activeTab==="cuerpo" && state.cuerpoSubtab==="fisico" && !fisicoLoaded()) renderFisico(); }, 2000);
    return;
  }
  var html = fisTitle + fisicoSubtabsHTML();
  switch(state.fisicoSubtab){
    case "registro": html += fisicoRegistroHTML(); break;
    case "medidas": html += fisicoMedidasHTML(); break;
    default: html += fisicoDashboardHTML();
  }
  $("#main").innerHTML = html;
  wireSubnavDropdowns();
  wireDiarioModuleTabs(renderFisico,"cuerpoSubtab");
  wireFisicoSubtabsNav();
  switch(state.fisicoSubtab){
    case "registro": wireFisicoRegistro(); break;
    case "medidas": wireFisicoMedidas(); break;
  }
}


/* =====================================================================
   Físico · más datos
   - Composición corporal: IMC, % de grasa (medido o estimado con el método de la Marina de EE. UU.:
     cuello, cintura y, en mujeres, cadera), masa grasa y magra, cintura, cintura/altura, cintura/cadera,
     peso saludable para tu altura, metabolismo basal y gasto diario (Mifflin-St Jeor).
   - Evolución de peso, cintura y grasa, y cambios desde la primera medida.
   - Entrenamiento: últimas 8 semanas (sesiones, minutos, calorías, volumen), este mes, racha,
     equilibrio muscular y récords personales.
   Sexo, edad y altura salen de «Mis objetivos» de Nutrición (se pueden completar aquí).
   ===================================================================== */
FISICO_MEASURE_FIELDS.splice(1, 0, {key:"neck", label:"Cuello", unit:"cm", optional:true});
FISICO_SUBTABS.forEach(function(t){ if(t.id==="dashboard") t.label = "Resumen"; });
function tvFisSeries(key){ return fisicoMedidaSeries(key).filter(function(p){ return isFinite(p.value) && p.value>0; }); }
function tvFisLatest(key){ var s = tvFisSeries(key); return s.length ? s[s.length-1] : null; }
/* El valor más reciente en o antes de esa fecha */
function tvFisAtOrBefore(key, date){ var s = tvFisSeries(key).filter(function(p){ return p.date<=date; }); return s.length ? s[s.length-1] : null; }
function tvFisProfile(){
  var p = tvNutriProfile();
  return {sex:(p.sex==="hombre" || p.sex==="mujer") ? p.sex : "", age:+p.age||null, height:+p.height||null, activity:p.activity || "moderado"};
}
function tvFisNavy(sex, h, neck, waist, hip){
  if(!h || !neck || !waist) return null;
  var v = null;
  if(sex==="hombre" && waist-neck>0) v = 495/(1.0324 - 0.19077*Math.log10(waist-neck) + 0.15456*Math.log10(h)) - 450;
  if(sex==="mujer" && hip && waist+hip-neck>0) v = 495/(1.29579 - 0.35004*Math.log10(waist+hip-neck) + 0.22100*Math.log10(h)) - 450;
  return v!=null && v>2 && v<60 ? v : null;
}
function tvFisComp(){
  var pr = tvFisProfile(), w = tvFisLatest("weight"), bw = tvBodyWeight();
  var kg = w ? w.value : (bw.src!=="estimado" ? bw.kg : null), h = pr.height, hm = h ? h/100 : null;
  var waist = tvFisLatest("waist"), abd = tvFisLatest("abdomen"), hip = tvFisLatest("hip"), neck = tvFisLatest("neck"), bf = tvFisLatest("bodyFat");
  var o = {kg:kg, h:h, sex:pr.sex, age:pr.age, activity:pr.activity, date:w ? w.date : null};
  if(kg && hm) o.bmi = kg/(hm*hm);
  var nw = pr.sex==="hombre" ? (abd ? abd.value : (waist ? waist.value : null)) : (waist ? waist.value : null);
  var navy = tvFisNavy(pr.sex, h, neck && neck.value, nw, hip && hip.value);
  if(bf){ o.bf = bf.value; o.bfSrc = "medido"; } else if(navy!=null){ o.bf = navy; o.bfSrc = "estimado"; }
  if(o.bf!=null && kg){ o.fatKg = kg*o.bf/100; o.leanKg = kg - o.fatKg; }
  o.waist = waist ? waist.value : null; o.hip = hip ? hip.value : null; o.neck = neck ? neck.value : null;
  if(o.waist && h) o.whtr = o.waist/h;
  if(o.waist && o.hip) o.whr = o.waist/o.hip;
  if(hm){ o.healthyMin = 18.5*hm*hm; o.healthyMax = 24.9*hm*hm; }
  if(kg && h && pr.age && pr.sex){ o.bmr = 10*kg + 6.25*h - 5*pr.age + (pr.sex==="hombre" ? 5 : -161); o.tdee = o.bmr*(TV_ACTIVITY[pr.activity] || TV_ACTIVITY.moderado).f; }
  return o;
}
/* Rangos de referencia (OMS para IMC, cintura y cintura/cadera; ACE para el % de grasa) */
var TV_FIS_BMI = [{to:18.5, l:"Bajo peso", k:"warn"}, {to:25, l:"Normal", k:"ok"}, {to:30, l:"Sobrepeso", k:"warn"}, {to:99, l:"Obesidad", k:"bad"}];
var TV_FIS_BF = {hombre:[{to:6, l:"Esencial", k:"warn"}, {to:14, l:"Atlético", k:"ok"}, {to:18, l:"En forma", k:"ok"}, {to:25, l:"Promedio", k:"ok"}, {to:99, l:"Alto", k:"bad"}],
  mujer:[{to:14, l:"Esencial", k:"warn"}, {to:21, l:"Atlético", k:"ok"}, {to:25, l:"En forma", k:"ok"}, {to:32, l:"Promedio", k:"ok"}, {to:99, l:"Alto", k:"bad"}]};
function tvFisBand(bands, v){ for(var i=0; i<bands.length; i++) if(v<bands[i].to) return Object.assign({i:i}, bands[i]); return Object.assign({i:bands.length-1}, bands[bands.length-1]); }
function tvFisWaistStatus(sex, w){
  var a = sex==="mujer" ? [80, 88] : [94, 102];
  return w<a[0] ? {l:"Saludable", k:"ok", ref:"menos de "+a[0]+" cm"} : w<a[1] ? {l:"Riesgo aumentado", k:"warn", ref:"ideal: menos de "+a[0]+" cm"} : {l:"Riesgo alto", k:"bad", ref:"ideal: menos de "+a[0]+" cm"};
}
function tvFisChip(s){ return '<span class="tv-fis-chip is-'+s.k+'">'+iconSVG(s.k==="ok" ? 'check' : 'alert', 12)+esc(s.l)+'</span>'; }
/* Barra con tramos y una marca en tu valor */
function tvFisScaleHTML(bands, v, min, max, fmt){
  var lo = min, segs = bands.map(function(b, i){
    var hi = Math.min(b.to, max), w = Math.max(0, (hi - lo)/(max - min)*100), on = v>=lo && (v<b.to || i===bands.length-1);
    var s = '<span class="tv-fis-seg'+(on ? ' is-on' : '')+'" style="flex:'+w.toFixed(2)+'"><i></i><em>'+esc(b.l)+'</em></span>';
    lo = hi; return s;
  }).join('');
  var pos = Math.min(100, Math.max(0, (v - min)/(max - min)*100));
  return '<div class="tv-fis-scale" role="img" aria-label="'+esc(fmt(v)+': '+tvFisBand(bands, v).l)+'"><div class="tv-fis-track">'+segs+'</div><span class="tv-fis-mark" style="left:'+pos.toFixed(1)+'%"><b>'+esc(fmt(v))+'</b></span></div>';
}
function tvFisKg(v){ return tvNum(v, 1)+' kg'; }
function tvFis2(v){ return (Math.round(v*100)/100).toFixed(2).replace('.', ','); }

/* ---- Entrenamiento ---- */
function tvFisWeekStart(d){ var dt = parseISO(d); return addDaysISO(d, -((dt.getDay()+6)%7)); }
function tvFisVolume(e){ return (e.exercises||[]).reduce(function(a, x){ var kg = +x.kg||0, reps = parseInt(x.reps, 10)||0, sets = parseInt(x.sets, 10)||1; return a + (kg && reps ? kg*reps*sets : 0); }, 0); }
function tvFisTrain(){
  var all = (state.fisicoEntrenamientos||[]).filter(function(e){ return e && e.date; }), today = todayISO(), wk0 = tvFisWeekStart(today);
  var weeks = []; for(var i=7; i>=0; i--){ var s = addDaysISO(wk0, -7*i); weeks.push({start:s, end:addDaysISO(s, 6), ses:0, min:0, kcal:0, vol:0}); }
  var m0 = today.slice(0, 8)+"01", month = {ses:0, min:0, kcal:0, vol:0, days:{}}, d30 = addDaysISO(today, -29), groups = {}, rec = {}, freq = {}, mins = [];
  all.forEach(function(e){
    var vol = tvFisVolume(e);
    weeks.forEach(function(w){ if(e.date>=w.start && e.date<=w.end){ w.ses++; w.min += +e.minutes||0; w.kcal += +e.kcal||0; w.vol += vol; } });
    if(e.date>=m0 && e.date<=today){ month.ses++; month.min += +e.minutes||0; month.kcal += +e.kcal||0; month.vol += vol; month.days[e.date] = 1; }
    if(+e.minutes>0) mins.push(+e.minutes);
    (e.exercises||[]).forEach(function(x){
      if(!x.name) return;
      freq[x.name] = (freq[x.name]||0) + 1;
      if(e.date>=d30 && e.date<=today){ var g = x.group || "Otros"; groups[g] = (groups[g]||0) + (parseInt(x.sets, 10)||1); }
      var kg = +x.kg||0;
      if(kg>0 && (!rec[x.name] || kg>rec[x.name].kg || (kg===rec[x.name].kg && (parseInt(x.reps, 10)||0)>rec[x.name].reps))) rec[x.name] = {kg:kg, reps:parseInt(x.reps, 10)||0, date:e.date};
    });
  });
  var dates = Object.keys(all.reduce(function(a, e){ a[e.date] = 1; return a; }, {})).sort(), best = 0, run = 0;
  dates.forEach(function(d, i){ run = (i && addDaysISO(dates[i-1], 1)===d) ? run+1 : 1; if(run>best) best = run; });
  return {weeks:weeks, month:month, groups:groups, best:best, streak:fisicoStreak(), avgMin:mins.length ? mins.reduce(function(a, b){ return a+b; }, 0)/mins.length : 0,
    records:Object.keys(rec).map(function(k){ return Object.assign({name:k}, rec[k]); }).sort(function(a, b){ return b.kg-a.kg; }),
    frequent:Object.keys(freq).map(function(k){ return {name:k, n:freq[k]}; }).sort(function(a, b){ return b.n-a.n; }), total:all.length};
}

/* ---- Vistas ---- */
function tvFisCompHTML(c){
  var lastDate = c.date ? fmtDateLong(c.date) : '';
  var head = '<div class="tv-chart-card-head"><div><h2>Tu composición corporal</h2><p class="sub">'+(c.kg ? 'Con tus últimas medidas'+(lastDate ? ' ('+esc(lastDate)+')' : '')+(c.h ? ' · altura '+c.h+' cm' : '') : 'Añade tu peso y tus medidas para verla')+'</p></div>'+
    '<button type="button" class="btn" data-fis-go="medidas">'+iconSVG('ruler',14)+'<span>Añadir medidas</span></button></div>';
  var bf = '';
  if(c.bf!=null && c.sex){
    var band = tvFisBand(TV_FIS_BF[c.sex], c.bf);
    bf = '<div class="tv-fis-block"><div class="tv-fis-big"><span>Grasa corporal</span><b>'+tvNum(c.bf, 1)+'<small>%</small></b>'+tvFisChip(band)+
        '<em>'+(c.bfSrc==="medido" ? 'La que anotaste' : 'Estimada con cuello, cintura'+(c.sex==="mujer" ? ', cadera' : '')+' y altura')+'</em></div>'+
      (c.fatKg!=null ? '<div class="tv-fis-mass" role="img" aria-label="'+esc('Masa grasa '+tvFisKg(c.fatKg)+', masa magra '+tvFisKg(c.leanKg))+'">'+
        '<div class="tv-fis-massbar"><i class="is-fat" style="flex:'+c.fatKg.toFixed(1)+'"></i><i class="is-lean" style="flex:'+c.leanKg.toFixed(1)+'"></i></div>'+
        '<div class="tv-fis-masslegend"><span><i class="is-fat"></i>Masa grasa <b>'+tvFisKg(c.fatKg)+'</b></span><span><i class="is-lean"></i>Masa magra <b>'+tvFisKg(c.leanKg)+'</b></span></div></div>' : '')+
      tvFisScaleHTML(TV_FIS_BF[c.sex], c.bf, 0, 45, function(v){ return tvNum(v, 1)+' %'; })+'</div>';
  } else {
    var miss = [];
    if(!c.sex) miss.push('tu sexo'); if(!c.h) miss.push('tu altura'); if(!c.neck) miss.push('el cuello'); if(!c.waist) miss.push('la cintura'); if(c.sex==="mujer" && !c.hip) miss.push('la cadera');
    bf = '<div class="tv-fis-block tv-fis-need">'+iconSVG('target',18)+'<p><b>Tu % de grasa</b>Para estimarlo nos falta '+esc(miss.length ? miss.join(', ').replace(/, ([^,]*)$/, ' y $1') : 'una medida')+'. También puedes anotarlo si te lo midieron.</p></div>';
  }
  var bmi = c.bmi ? '<div class="tv-fis-block"><div class="tv-fis-big"><span>Índice de masa corporal</span><b>'+tvNum(c.bmi, 1)+'</b>'+tvFisChip(tvFisBand(TV_FIS_BMI, c.bmi))+'<em>Peso ÷ altura². No distingue músculo de grasa.</em></div>'+
      tvFisScaleHTML(TV_FIS_BMI, c.bmi, 15, 40, function(v){ return tvNum(v, 1); })+'</div>' : '';
  var rows = [];
  if(c.waist){ var ws = tvFisWaistStatus(c.sex, c.waist); rows.push(['Cintura', tvNum(c.waist, 1)+' cm', c.sex ? tvFisChip(ws) : '', c.sex ? ws.ref : 'Añade tu sexo para compararla']); }
  if(c.whtr) rows.push(['Cintura / altura', tvFis2(c.whtr), tvFisChip(c.whtr<0.5 ? {l:"Saludable", k:"ok"} : c.whtr<0.6 ? {l:"Riesgo aumentado", k:"warn"} : {l:"Riesgo alto", k:"bad"}), 'ideal: menos de 0,5 (la cintura, menos de la mitad de tu altura)']);
  if(c.whr && c.sex){ var lim = c.sex==="mujer" ? 0.85 : 0.90; rows.push(['Cintura / cadera', tvFis2(c.whr), tvFisChip(c.whr<lim ? {l:"Saludable", k:"ok"} : {l:"Riesgo aumentado", k:"warn"}), 'ideal: menos de '+tvFis2(lim)]); }
  if(c.healthyMin) rows.push(['Peso saludable para tu altura', tvNum(c.healthyMin, 1)+' – '+tvNum(c.healthyMax, 1)+' kg', '', 'IMC entre 18,5 y 24,9']);
  if(c.bmr){ rows.push(['Metabolismo basal', tvKgFmt(c.bmr)+' kcal/día', '', 'lo que gastas en reposo']); rows.push(['Gasto diario estimado', tvKgFmt(c.tdee)+' kcal/día', '', 'con actividad '+esc((TV_ACTIVITY[c.activity] || TV_ACTIVITY.moderado).l.toLowerCase())]); }
  return '<div class="card tv-fis-comp tv-span-all">'+head+
    '<div class="tv-fis-comp-grid">'+bf+bmi+'</div>'+
    (rows.length ? '<ul class="tv-fis-ind">'+rows.map(function(r){ return '<li><span class="tv-fis-ind-l">'+esc(r[0])+'<small>'+esc(r[3])+'</small></span><b>'+r[1]+'</b>'+r[2]+'</li>'; }).join('')+'</ul>' : '')+
    '<p class="tv-body-note">'+iconSVG('info',13)+'<span>Datos orientativos calculados con fórmulas estándar. No sustituyen una valoración profesional.</span></p>'+
  '</div>';
}
var TV_FIS_EVOL = {weight:{l:"Peso", u:"kg"}, waist:{l:"Cintura", u:"cm"}, bodyFat:{l:"Grasa", u:"%"}};
function tvFisEvolSeries(key){
  if(key!=="bodyFat") return tvFisSeries(key);
  var pr = tvFisProfile(), byDate = {};
  (state.fisicoMedidas||[]).forEach(function(m){
    if(!m.date) return;
    var v = +m.bodyFat>0 ? +m.bodyFat : tvFisNavy(pr.sex, pr.height, +m.neck||null, pr.sex==="hombre" ? (+m.abdomen||+m.waist||null) : (+m.waist||null), +m.hip||null);
    if(v) byDate[m.date] = v;
  });
  return Object.keys(byDate).sort().map(function(d){ return {date:d, value:byDate[d]}; });
}
function tvFisEvolHTML(){
  var key = state.fisEvol || "weight", f = TV_FIS_EVOL[key], s = tvFisEvolSeries(key), last = s[s.length-1];
  var seg = '<div class="tv-seg" role="group" aria-label="Qué ver">'+Object.keys(TV_FIS_EVOL).map(function(k){ return '<button type="button" class="'+(k===key ? 'active' : '')+'" data-fis-evol="'+k+'" aria-pressed="'+(k===key)+'">'+TV_FIS_EVOL[k].l+'</button>'; }).join('')+'</div>';
  var body;
  if(s.length<2){
    body = '<div class="tv-empty"><span class="tv-empty-icon">'+iconSVG('chart',18)+'</span><span>'+(s.length ? 'Con una medida más verás aquí tu evolución.' : 'Anota tu '+f.l.toLowerCase()+' en Medidas para ver tu evolución.')+'</span></div>';
  } else {
    var ref = null, d30 = addDaysISO(todayISO(), -30);
    for(var i=s.length-2; i>=0; i--){ if(s[i].date<=d30){ ref = s[i]; break; } }
    if(!ref) ref = s[0];
    var diff = last.value - ref.value, vals = s.map(function(p){ return p.value; }), mn = Math.min.apply(null, vals), mx = Math.max.apply(null, vals), pad = (mx-mn)*0.15 || 1;
    body = '<div class="tv-fis-evol-top"><b>'+tvNum(last.value, 1)+'<small>'+f.u+'</small></b>'+
        '<span class="tv-fis-delta'+(Math.abs(diff)<0.05 ? '' : diff<0 ? ' is-down' : ' is-up')+'">'+(diff>0 ? '+' : diff<0 ? '−' : '')+tvNum(Math.abs(diff), 1)+' '+f.u+'</span>'+
        '<small>'+(ref.date<=d30 ? 'en los últimos 30 días' : 'desde el '+esc(fmtDateLong(ref.date)))+'</small></div>'+
      '<div class="tv-fis-line">'+sparklineSVG(vals, mn-pad, mx+pad, 'var(--accent)', 640, 120)+'</div>'+
      '<div class="tv-fis-line-axis"><span>'+esc(fmtDateLong(s[0].date))+'</span><span>'+esc(fmtDateLong(last.date))+'</span></div>';
  }
  /* Cambios desde la primera medida */
  var ch = FISICO_MEASURE_FIELDS.map(function(fd){
    var ss = tvFisSeries(fd.key); if(ss.length<2) return '';
    var a = ss[0].value, b = ss[ss.length-1].value, d = b - a;
    return '<li><span>'+esc(fd.label)+'</span><small>'+tvNum(a, 1)+' → '+tvNum(b, 1)+' '+esc(fd.unit)+'</small><b class="'+(Math.abs(d)<0.05 ? '' : d<0 ? 'is-down' : 'is-up')+'">'+(d>0 ? '+' : d<0 ? '−' : '')+tvNum(Math.abs(d), 1)+'</b></li>';
  }).join('');
  return '<div class="card tv-chart-card tv-fis-evol"><div class="tv-chart-card-head"><div><h2>Evolución</h2><p class="sub">'+esc(f.l)+(key==="bodyFat" ? ' (medida o estimada)' : '')+'</p></div>'+seg+'</div>'+body+
    (ch ? '<h3 class="tv-fis-h3">Cambios desde tu primera medida</h3><ul class="tv-fis-changes">'+ch+'</ul>' : '')+'</div>';
}
var TV_FIS_METRIC = {ses:{l:"Sesiones", f:function(w){ return w.ses; }, u:function(v){ return v+(v===1 ? ' sesión' : ' sesiones'); }},
  min:{l:"Minutos", f:function(w){ return w.min; }, u:function(v){ return Math.round(v)+' min'; }},
  kcal:{l:"Calorías", f:function(w){ return w.kcal; }, u:function(v){ return Math.round(v)+' kcal'; }},
  vol:{l:"Volumen", f:function(w){ return w.vol; }, u:function(v){ return tvKgFmt(v)+' kg'; }}};
function tvFisTrainHTML(t){
  var key = state.fisMetric || "ses", M = TV_FIS_METRIC[key], vals = t.weeks.map(M.f), max = Math.max.apply(null, vals.concat([key==="ses" ? 3 : 1]));
  var axis = t.weeks.map(function(w){ var d = parseISO(w.start); return d.getDate()+'/'+(d.getMonth()+1); });
  var tips = t.weeks.map(function(w){ return 'Semana del '+fmtDateLong(w.start); });
  var seg = '<div class="tv-seg" role="group" aria-label="Qué ver">'+Object.keys(TV_FIS_METRIC).map(function(k){ return '<button type="button" class="'+(k===key ? 'active' : '')+'" data-fis-metric="'+k+'" aria-pressed="'+(k===key)+'">'+TV_FIS_METRIC[k].l+'</button>'; }).join('')+'</div>';
  var mo = t.month, nDays = Object.keys(mo.days).length;
  return '<div class="card tv-chart-card tv-fis-train"><div class="tv-chart-card-head"><div><h2>Entrenamiento</h2><p class="sub">'+esc(M.l)+' por semana · últimas 8 semanas</p></div>'+seg+'</div>'+
    (vals.some(function(v){ return v>0; }) ? barsSVG(vals, max, null, tips, {h:140, axisLabels:axis, todayIdx:7, fmt:M.u})
      : '<div class="tv-empty"><span class="tv-empty-icon">'+iconSVG('dumbbell',18)+'</span><span>'+(key==="vol" ? 'Anota el peso de tus ejercicios en tus rutinas para ver el volumen (kg × repeticiones).' : 'Cuando entrenes, verás aquí tus semanas.')+'</span></div>')+
    '<h3 class="tv-fis-h3">Este mes</h3>'+
    '<div class="tv-fis-mini">'+
      '<div><b>'+mo.ses+'</b><span>'+(mo.ses===1 ? 'sesión' : 'sesiones')+'</span></div>'+
      '<div><b>'+nDays+'</b><span>'+(nDays===1 ? 'día entrenado' : 'días entrenados')+'</span></div>'+
      '<div><b>'+Math.round(mo.min)+'</b><span>minutos</span></div>'+
      '<div><b>'+tvKgFmt(mo.kcal)+'</b><span>kcal</span></div>'+
      '<div><b>'+(t.avgMin ? Math.round(t.avgMin) : '—')+'</b><span>min por sesión</span></div>'+
      '<div><b>'+t.best+'</b><span>'+(t.best===1 ? 'día: tu mejor racha' : 'días: tu mejor racha')+'</span></div>'+
    '</div></div>';
}
var TV_FIS_MAIN_GROUPS = ["Pierna", "Pecho", "Espalda", "Hombro", "Brazo", "Abdominales frontales"];
function tvFisBalanceHTML(t){
  var g = t.groups, keys = Object.keys(g).sort(function(a, b){ return g[b]-g[a]; }), max = keys.length ? g[keys[0]] : 1, tot = keys.reduce(function(a, k){ return a + g[k]; }, 0);
  var missing = TV_FIS_MAIN_GROUPS.filter(function(x){ return !g[x]; });
  return '<div class="card tv-fis-bal"><div class="tv-chart-card-head"><div><h2>Equilibrio muscular</h2><p class="sub">Series por grupo · últimos 30 días</p></div></div>'+
    (keys.length ? '<ul class="tv-fis-bars">'+keys.map(function(k){
        return '<li><span>'+esc(k)+'</span><span class="tv-fis-bar" aria-hidden="true"><i style="width:'+Math.max(4, g[k]/max*100).toFixed(1)+'%"></i></span><b>'+g[k]+'</b><small>'+Math.round(g[k]/tot*100)+' %</small></li>';
      }).join('')+'</ul>'+
      (missing.length && missing.length<TV_FIS_MAIN_GROUPS.length ? '<p class="tv-fis-miss">'+iconSVG('alert',14)+'<span>Este mes no has trabajado: <b>'+esc(missing.join(', ').replace(/, ([^,]*)$/, ' y $1'))+'</b>. Añádelos a tu próxima rutina para equilibrar.</span></p>' : '')
      : '<div class="tv-empty"><span class="tv-empty-icon">'+iconSVG('activity',18)+'</span><span>Aún no hay entrenamientos este mes.</span></div>')+
  '</div>';
}
function tvFisRecordsHTML(t){
  var rec = t.records.slice(0, 6), fq = t.frequent.slice(0, 5);
  return '<div class="card tv-fis-rec"><div class="tv-chart-card-head"><div><h2>Récords personales</h2><p class="sub">El mayor peso que has movido en cada ejercicio</p></div></div>'+
    (rec.length ? '<ul class="tv-fis-reclist">'+rec.map(function(r){ return '<li><span class="tv-fis-rec-ic">'+iconSVG('trophy',15)+'</span><span class="tv-fis-rec-n"><b>'+esc(r.name)+'</b><small>'+esc(fmtDateLong(r.date))+'</small></span><b class="tv-fis-rec-v">'+tvNum(r.kg, 1)+' kg'+(r.reps ? '<small> × '+r.reps+'</small>' : '')+'</b></li>'; }).join('')+'</ul>'
      : '<div class="tv-empty"><span class="tv-empty-icon">'+iconSVG('trophy',18)+'</span><span>Apunta el peso al crear tus rutinas («Mis rutinas») y aquí verás tus récords.</span></div>')+
    (fq.length ? '<h3 class="tv-fis-h3">Los que más haces</h3><ul class="tv-fis-freq">'+fq.map(function(x){ return '<li><span>'+esc(x.name)+'</span><b>'+x.n+(x.n===1 ? ' vez' : ' veces')+'</b></li>'; }).join('')+'</ul>' : '')+
  '</div>';
}
fisicoDashboardHTML = function(){
  var c = tvFisComp(), t = tvFisTrain(), pr = tvFisProfile(), w = t.weeks[7];
  var wSeries = tvFisSeries("weight"), wLast = wSeries[wSeries.length-1], wRef = wLast ? tvFisAtOrBefore("weight", addDaysISO(todayISO(), -30)) : null;
  if(wLast && (!wRef || wRef.date===wLast.date)) wRef = wSeries.length>1 ? wSeries[0] : null;
  var wSub = !wLast ? 'Anótalo en Medidas' : wRef ? ((wLast.value-wRef.value>0 ? '+' : wLast.value-wRef.value<0 ? '−' : '')+tvNum(Math.abs(wLast.value-wRef.value), 1)+' kg desde el '+fmtDateLong(wRef.date)) : 'Tu primera medida';
  var bmiSub = c.bmi ? tvFisBand(TV_FIS_BMI, c.bmi).l : (c.kg ? 'Falta tu altura' : 'Falta tu peso');
  var html = '<div class="tv-kpi-grid tv-body-kpis tv-span-all">'+
      tvKpiHTML("Peso", "scale", "", wLast ? tvNum(wLast.value, 1) : '—', wLast ? 'kg' : '', esc(wSub))+
      tvKpiHTML("IMC", "activity", "teal", c.bmi ? tvNum(c.bmi, 1) : '—', '', esc(bmiSub))+
      tvKpiHTML("Grasa corporal", "target", "rose", c.bf!=null ? tvNum(c.bf, 1) : '—', c.bf!=null ? '%' : '', c.bf!=null ? (c.bfSrc==="medido" ? 'Anotada por ti' : 'Estimada con tus medidas') : 'Añade cuello y cintura')+
      tvKpiHTML("Esta semana", "dumbbell", "orange", w.ses, w.ses===1 ? 'sesión' : 'sesiones', Math.round(w.min)+' min · '+Math.round(w.kcal)+' kcal')+
    '</div>';
  if(!pr.height || !pr.sex || !pr.age) html += '<div class="card tv-fis-profile tv-span-all"><span class="tv-fis-profile-ic" aria-hidden="true">'+iconSVG('user',18)+'</span>'+
    '<p><b>Completa tus datos</b>Con tu sexo, edad y altura calculamos tu IMC, tu % de grasa y tu metabolismo.</p>'+
    '<button type="button" class="btn primary" data-fis-perfil>'+iconSVG('edit',14)+'<span>Completar</span></button></div>';
  html += tvFisCompHTML(c) + tvFisEvolHTML() + tvFisTrainHTML(t) + tvFisBalanceHTML(t) + tvFisRecordsHTML(t);
  return html;
};
/* Sexo, edad y altura (los mismos que «Mis objetivos» de Nutrición) */
function tvFisPerfilEditor(){
  var p = tvNutriProfile();
  var card = tvModalOpen('<form class="tv-aform" id="tv-fis-form" novalidate><h2 id="tv-modal-title">Tus datos</h2><p class="sub">Los usamos para tu IMC, tu % de grasa y tu metabolismo. También ajustan tus objetivos de Nutrición.</p><div class="tv-agrid">'+
    tvAdminField('Sexo', '<select name="sex" required><option value="">Elige</option><option value="mujer"'+(p.sex==="mujer"?' selected':'')+'>Mujer</option><option value="hombre"'+(p.sex==="hombre"?' selected':'')+'>Hombre</option></select>', 'Las fórmulas cambian según el sexo.')+
    tvAdminField('Edad', '<input type="number" name="age" min="14" max="100" inputmode="numeric" value="'+esc(p.age||'')+'" required>')+
    tvAdminField('Altura (cm)', '<input type="number" name="height" min="120" max="230" inputmode="numeric" value="'+esc(p.height||'')+'" required>')+
    '</div><p class="tv-co-error" id="tv-fis-err" role="alert"></p>'+
    '<div class="tv-aform-foot"><button type="button" class="btn ghost" data-tv-modal-close>Cancelar</button><button type="submit" class="btn primary">'+iconSVG('check',15)+'<span>Guardar</span></button></div></form>');
  var form = card.querySelector('#tv-fis-form');
  form.addEventListener('submit', function(e){
    e.preventDefault();
    var fd = new FormData(form), sex = fd.get('sex')||"", age = +fd.get('age')||0, h = +fd.get('height')||0;
    if(!(sex==="mujer" || sex==="hombre") || !(age>=14 && age<=100) || !(h>=120 && h<=230)){ card.querySelector('#tv-fis-err').textContent = 'Revisa los datos: sexo, edad (14-100) y altura (120-230 cm).'; return; }
    var v = Object.assign({sex:"", age:"", height:"", weight:"", activity:"moderado", goal:"mantener"}, state.nutriProfile || {}, {sex:sex, age:age, height:Math.round(h)});
    state.nutriProfile = v; state.nutriProfileLocalAt = Date.now();
    if(state.db) uDoc("config/nutritionProfile").set(v).catch(function(e2){ console.error("nutritionProfile write failed", e2); });
    tvModalClose(); tvToast('Datos guardados.', 'ok'); renderFisico();
  });
}
/* Cómo medir bien (en Medidas) */
function tvFisGuideHTML(){
  return '<details class="tv-fis-guide"><summary>Cómo medir para que sea fiable</summary><ul>'+
    '<li><b>Cuándo:</b> por la mañana, en ayunas y después de ir al baño. Siempre en las mismas condiciones.</li>'+
    '<li><b>Cuello:</b> justo debajo de la nuez, con la cinta un poco inclinada hacia delante.</li>'+
    '<li><b>Cintura:</b> a la altura del ombligo, al final de una espiración normal, sin meter barriga.</li>'+
    '<li><b>Abdomen:</b> en la parte más ancha de la barriga.</li>'+
    '<li><b>Cadera:</b> en la parte más ancha de los glúteos, con los pies juntos.</li>'+
    '<li><b>Brazo, muslo y pantorrilla:</b> en la parte más ancha, relajados y siempre del mismo lado.</li>'+
    '</ul></details>';
}
document.addEventListener('click', function(e){
  var t = e.target && e.target.closest ? e.target : null; if(!t) return;
  var b;
  if((b = t.closest('[data-fis-evol]'))){ e.preventDefault(); state.fisEvol = b.getAttribute('data-fis-evol'); renderFisico(); return; }
  if((b = t.closest('[data-fis-metric]'))){ e.preventDefault(); state.fisMetric = b.getAttribute('data-fis-metric'); renderFisico(); var ch = document.querySelector('.tv-fis-train .tv-chart'); if(ch && !TV_MOTION.reduce) ch.classList.add('tv-anim'); return; }
  if((b = t.closest('[data-fis-go]'))){ e.preventDefault(); state.fisicoSubtab = b.getAttribute('data-fis-go'); window.scrollTo(0, 0); renderFisico(); return; }
  if((b = t.closest('[data-fis-perfil]'))){ e.preventDefault(); tvFisPerfilEditor(); return; }
});

