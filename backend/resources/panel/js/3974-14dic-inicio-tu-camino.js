
/* ==== 14 dic · Inicio: «Tu camino» ====
   Al entrar, la persona ve en una pantalla dónde está y qué le toca:
   1. El día del reto y su siguiente paso, con un solo botón.
   2. El proceso en cuatro pasos (conócete, practica, aprende, mide), con su estado.
   3. Las prácticas de hoy en una lista corta, y tres cifras.
   El resto del panel (gráficas, actividad, insignias, destacados) queda en «Ver más de tu progreso». */

var TV_PATH_TESTS = ["creencias","mapaVida","perdon","valores","capacidades","emociones","gratitud","abundancia","visualizacion"];

function tvPathData(){
  var safe = function(fn, d){ try{ var v = fn(); return v==null ? d : v; }catch(e){ return d; } };
  var today = todayISO(), dayN = clamp(dayNumberFor(today), 1, TOTAL_DAYS);
  var habits = safe(function(){ return tvDiarioHabitsFor(state.selectedDate); }, []);
  var done = habits.filter(function(h){ return h.done; }).length;
  var labels = {}; habits.forEach(function(h){ labels[h.id] = h.label; });
  var tests = TV_PATH_TESTS.filter(function(k){ return typeof P12_MOD!=="undefined" && P12_MOD[k]; });
  var testsDone = tests.filter(function(k){ return safe(function(){ return p12Done(k); }, true); });
  var nextTest = tests.filter(function(k){ return testsDone.indexOf(k)<0; })[0] || null;
  var courses = (typeof ICP_SUBTABS!=="undefined" ? ICP_SUBTABS : []).map(function(c){
    return {id:c.id, label:c.label, pct:Math.round(safe(function(){ return icpLessonProgressPct(c.id); }, 0) || 0)};
  });
  var icpPct = courses.length ? Math.round(courses.reduce(function(a, c){ return a + c.pct; }, 0) / courses.length) : 0;
  var started = courses.filter(function(c){ return c.pct>0 && c.pct<100; }).sort(function(a, b){ return b.pct - a.pct; })[0];
  var nextCourse = started || courses.filter(function(c){ return c.pct<100; })[0] || null;
  var ment = safe(function(){ return analisisMentalidadSeries(); }, []);
  var mentLast = ment.length ? ment[ment.length-1].value : null;
  var prof = state.gamProfile, lvl = safe(function(){ return gamLevelInfo(prof ? prof.xp : 0); }, {level:1, name:""});
  var activeDays = 0;
  for(var i=0; i<dayN; i++){ if(safe(function(){ return tvActiveOn(addDaysISO(START_DATE, i)); }, false)) activeDays++; }
  return {dayN:dayN, habits:habits, done:done, labels:labels, tests:tests, testsDone:testsDone.length, nextTest:nextTest,
    courses:courses, icpPct:icpPct, nextCourse:nextCourse, mentLast:mentLast, streak:safe(tvCurrentStreak, 0), lvl:lvl, activeDays:activeDays,
    isToday: state.selectedDate===today};
}

/* El siguiente paso: lo primero que falta, en el orden del proceso */
function tvPathNext(d){
  if(d.nextTest){
    var n = d.labels[d.nextTest] || (P12_MOD[d.nextTest] && P12_MOD[d.nextTest].n) || "este módulo";
    return {kicker:"Tu siguiente paso", title:"Haz el test de "+n, text:"Cinco preguntas, un par de minutos. Así ves de dónde partes y se abren sus prácticas.",
      btn:"Hacer el test", go:"diario:"+d.nextTest};
  }
  var pend = d.habits.filter(function(h){ return !h.done; });
  if(d.isToday && pend.length){
    return {kicker:"Tu siguiente paso", title:"Practica "+pend[0].label, text: pend.length===1 ? "Es la última práctica del día." : "Te quedan "+pend.length+" prácticas para completar el día.",
      btn:"Practicar ahora", habit:d.habits.indexOf(pend[0])};
  }
  if(d.nextCourse){
    return {kicker: d.isToday ? "Día completo" : "Tu siguiente paso", title:(d.nextCourse.pct ? "Sigue con " : "Empieza ")+d.nextCourse.label,
      text: d.nextCourse.pct ? "Llevas el "+d.nextCourse.pct+" % de este curso del ICP." : "Es tu próximo curso del ICP: doce lecciones cortas.",
      btn: d.nextCourse.pct ? "Seguir el curso" : "Empezar el curso", course:d.nextCourse.id};
  }
  return {kicker:"Día completo", title:"Mira cuánto has avanzado", text:"Tus datos de hoy ya están guardados.", btn:"Ver mi evolución", go:"evolucion:resumen"};
}

/* Imágenes de cada práctica (miniaturas ligeras en dev/Assets/inicio) */
var TV_PATH_IMG = {creencias:"creencias", mapaVida:"mapaVida", perdon:"perdon", perdonIcp:"perdon", valores:"valores", capacidades:"capacidades",
  emociones:"emociones", emocionesIcp:"emociones", proposito:"proposito", principios:"principios", gratitud:"gratitud", gratitudIcp:"gratitud",
  abundancia:"abundancia", abundanciaIcp:"abundancia", visualizacion:"visualizacion", visualizacionIcp:"visualizacion"};
function tvPathImg(id, mini){ var k = TV_PATH_IMG[id] || id || "tareas"; return "dev/Assets/inicio/"+k+(mini ? "-mini" : "")+".webp"; }

/* Datos para las gráficas: últimos 7 días de prácticas, racha de 14 días y serie de mentalidad */
function tvPathCharts(d){
  var safe = function(fn, v){ try{ var r = fn(); return r==null ? v : r; }catch(e){ return v; } };
  var today = todayISO(), L = ["D","L","M","X","J","V","S"], week = [], dots = [];
  for(var i=6; i>=0; i--){
    var iso = addDaysISO(today, -i), hs = safe(function(){ return tvDiarioHabitsFor(iso); }, []);
    week.push({iso:iso, n:hs.filter(function(h){ return h.done; }).length, t:hs.length || 11, l:L[new Date(iso+"T12:00:00").getDay()], today:i===0});
  }
  for(var j=13; j>=0; j--){ var di = addDaysISO(today, -j); dots.push({on: !!safe(function(){ return tvActiveOn(di); }, false), today:j===0}); }
  var ment = safe(function(){ return analisisMentalidadSeries(); }, []).slice(-14);
  return {week:week, dots:dots, ment:ment};
}

/* Línea de mentalidad: SVG que se estira y punto final en HTML para que no se deforme */
function tvPathLine(ment){
  if(ment.length<2){
    return '<div class="tvp-line is-empty"><svg viewBox="0 0 300 100" preserveAspectRatio="none" aria-hidden="true">'+
      '<path class="tvp-line-flow" d="M0 70 C60 70 90 52 150 56 S240 40 300 34" vector-effect="non-scaling-stroke"/></svg>'+
      '<p>Se llena con tus tests y prácticas.</p></div>';
  }
  var W = 300, H = 100, pad = 8, n = ment.length;
  var pts = ment.map(function(m, i){ return [i/(n-1)*W, H - pad - clamp(m.value, 0, 10)/10*(H - pad*2)]; });
  var d = pts.map(function(p, i){ return (i ? 'L' : 'M')+p[0].toFixed(1)+' '+p[1].toFixed(1); }).join(' ');
  var last = pts[n-1];
  return '<div class="tvp-line"><svg viewBox="0 0 300 100" preserveAspectRatio="none" aria-hidden="true">'+
      '<defs><linearGradient id="tvpArea" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#7A3FB0" stop-opacity=".28"/><stop offset="1" stop-color="#7A3FB0" stop-opacity="0"/></linearGradient>'+
      '<linearGradient id="tvpStroke" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#F07A27"/><stop offset=".55" stop-color="#C8566F"/><stop offset="1" stop-color="#7A3FB0"/></linearGradient></defs>'+
      '<path class="tvp-line-area" d="'+d+' L'+W+' '+H+' L0 '+H+' Z" fill="url(#tvpArea)"/>'+
      '<path class="tvp-line-path" d="'+d+'" vector-effect="non-scaling-stroke"/>'+
      '<path class="tvp-line-flow" d="'+d+'" vector-effect="non-scaling-stroke"/></svg>'+
      '<span class="tvp-line-dot" style="left:'+(last[0]/W*100).toFixed(2)+'%;top:'+(last[1]/H*100).toFixed(2)+'%"></span></div>';
}

/* Anillo de progreso: pista, arco, brillo que gira sin parar y punto que late al final del arco */
function tvPathRing(pct, size, inner){
  var r = 44, c = 2*Math.PI*r, p = clamp(pct, 0, 100), ang = (p/100*360 - 90)*Math.PI/180;
  var ex = 50 + r*Math.cos(ang), ey = 50 + r*Math.sin(ang);
  return '<div class="tvp-ring" style="--s:'+size+'px">'+
    '<svg viewBox="0 0 100 100" aria-hidden="true">'+
      '<defs><linearGradient id="tvpRingG" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#F3A36A"/><stop offset=".6" stop-color="#E06A8A"/><stop offset="1" stop-color="#A776E0"/></linearGradient></defs>'+
      '<circle class="tvp-ring-orbit" cx="50" cy="50" r="49" pathLength="100"/>'+
      '<circle class="tvp-ring-track" cx="50" cy="50" r="'+r+'"/>'+
      '<circle class="tvp-ring-arc" cx="50" cy="50" r="'+r+'" stroke-dasharray="'+(p/100*c).toFixed(2)+' '+c.toFixed(2)+'" style="--c:'+c.toFixed(2)+'" transform="rotate(-90 50 50)"/>'+
      '<g class="tvp-ring-sheen"><circle cx="50" cy="50" r="'+r+'" pathLength="100" stroke-dasharray="7 93"/></g>'+
      (p>0 ? '<circle class="tvp-ring-end" cx="'+ex.toFixed(2)+'" cy="'+ey.toFixed(2)+'" r="3.4"/>' : '')+
    '</svg><div class="tvp-ring-in">'+inner+'</div></div>';
}

var TV_STEP_ICON = ["compass", "flame", "brain", "chart"];

function tvPathHTML(){
  var d = tvPathData(), nx = tvPathNext(d), ch = tvPathCharts(d), pct = Math.max(1, Math.round(d.dayN / TOTAL_DAYS * 100));
  var allTests = d.testsDone===d.tests.length, dayDone = d.done===d.habits.length && d.habits.length>0;
  var steps = [
    {n:1, t:"Conócete", s: allTests ? "Tests hechos" : d.testsDone+" de "+d.tests.length+" tests", v: d.tests.length ? d.testsDone/d.tests.length : 1, ok:allTests, go: d.nextTest ? "diario:"+d.nextTest : "diario"},
    {n:2, t:"Practica cada día", s: d.done+" de "+d.habits.length+" hoy", v: d.habits.length ? d.done/d.habits.length : 0, ok:dayDone, go:"diario"},
    {n:3, t:"Aprende en el ICP", s: d.icpPct+" % de los cursos", v: d.icpPct/100, ok:d.icpPct>=100, course: d.nextCourse ? d.nextCourse.id : null, go:"icp"},
    {n:4, t:"Mide tu avance", s: d.mentLast!=null ? "Mentalidad "+d.mentLast+"/10" : "Con tus primeros registros", v: d.mentLast!=null ? d.mentLast/10 : 0, ok:false, go:"evolucion:resumen"}
  ];
  var cur = steps.filter(function(s){ return !s.ok; })[0] || steps[3];
  var nxAttrs = nx.habit!=null ? 'data-tv-habit="'+nx.habit+'"' : (nx.course ? 'data-tv-path-course="'+esc(nx.course)+'"' : 'data-tv-go="'+esc(nx.go)+'"');
  var nxImg = tvPathImg(d.nextTest || (nx.habit!=null && d.habits[nx.habit] ? d.habits[nx.habit].id : null) || nx.course || (nx.go==="evolucion:resumen" ? "tareas" : "icp"));
  var lv = d.lvl || {}, lvPct = lv.pct!=null ? lv.pct : 0;
  var wmax = Math.max.apply(null, ch.week.map(function(w){ return w.t; }).concat([1]));
  var wsum = ch.week.reduce(function(a, w){ return a + w.n; }, 0);

  var h = '<section class="tvp'+(window.__tvpAnimDone ? '' : ' tvp-anim')+'" aria-label="Tu camino">';
  /* 1 · Día y siguiente paso, con la imagen de lo que toca */
  h += '<div class="tvp-hero">'+
    '<div class="tvp-day">'+tvPathRing(pct, 150, '<b>'+d.dayN+'</b><small>de '+TOTAL_DAYS+'</small>')+
      '<span class="tvp-day-left">'+iconSVG('calendar',14)+(TOTAL_DAYS - d.dayN)+' días por delante</span></div>'+
    '<div class="tvp-next"><div class="tvp-next-img" aria-hidden="true"><img src="'+nxImg+'" alt="" decoding="async"></div>'+
      '<div class="tvp-next-in"><span class="tvp-k">'+iconSVG('sparkles',14)+esc(nx.kicker)+'</span><h2>'+esc(nx.title)+'</h2><p>'+esc(nx.text)+'</p>'+
      '<button type="button" class="tvp-cta" '+nxAttrs+'><span>'+esc(nx.btn)+'</span>'+iconSVG('arrowRight',16)+'</button></div></div>'+
  '</div>';
  /* 2 · El proceso, con un icono por etapa */
  h += '<ol class="tvp-steps" aria-label="Tu proceso">'+steps.map(function(s, i){
    var st = s.ok ? 'is-ok' : (s===cur ? 'is-cur' : '');
    var attrs = s.course && s===steps[2] ? 'data-tv-path-course="'+esc(s.course)+'"' : 'data-tv-go="'+esc(s.go)+'"';
    return '<li class="tvp-step '+st+'"><button type="button" '+attrs+'>'+
      '<span class="tvp-step-n" aria-hidden="true">'+iconSVG(s.ok ? 'check' : TV_STEP_ICON[i], 16)+'</span>'+
      '<span class="tvp-step-t"><b><em>'+s.n+'</em>'+esc(s.t)+'</b><small>'+esc(s.s)+'</small></span>'+
      '<span class="tvp-step-bar" aria-hidden="true"><i style="width:'+Math.round(clamp(s.v, 0, 1)*100)+'%"></i></span>'+
      (s===cur && !s.ok ? '<span class="tvp-now">Ahora</span>' : '')+
    '</button></li>';
  }).join('')+'</ol>';
  /* 3 · Tres gráficas vivas */
  h += '<div class="tvp-charts">'+
    '<button type="button" class="tvp-chart" data-tv-go="evolucion:disciplina" aria-label="Tu semana: '+wsum+' prácticas en 7 días">'+
      '<span class="tvp-ch-head"><span class="tvp-ch-ic is-or">'+iconSVG('activity',15)+'</span><b>Tu semana</b><em>'+wsum+' prácticas</em></span>'+
      '<span class="tvp-bars">'+ch.week.map(function(w, i){
        var hgt = Math.max(w.n/wmax*100, 4);
        return '<span class="tvp-bar'+(w.today ? ' is-today' : '')+'" title="'+esc(fmtDateLong(w.iso))+': '+w.n+' de '+w.t+'">'+
          '<span class="tvp-bar-col"><i style="height:'+hgt.toFixed(1)+'%;--i:'+i+'"></i></span><small>'+w.l+'</small></span>';
      }).join('')+'</span></button>'+
    '<button type="button" class="tvp-chart" data-tv-go="evolucion:resumen" aria-label="Mentalidad'+(d.mentLast!=null ? ': '+d.mentLast+' de 10' : '')+'">'+
      '<span class="tvp-ch-head"><span class="tvp-ch-ic is-vi">'+iconSVG('brain',15)+'</span><b>Mentalidad</b><em>'+(d.mentLast!=null ? d.mentLast+'/10' : 'Sin datos')+'</em></span>'+
      tvPathLine(ch.ment)+'</button>'+
    '<button type="button" class="tvp-chart tvp-chart-lv" data-tv-go="evolucion:resumen" aria-label="Nivel '+esc(String(lv.level||1))+'">'+
      '<span class="tvp-ch-head"><span class="tvp-ch-ic is-gd">'+iconSVG('trophy',15)+'</span><b>Tu nivel</b><em>'+lvPct+' %</em></span>'+
      '<span class="tvp-lv">'+tvPathRing(lvPct, 104, '<b>'+esc(String(lv.level||1))+'</b>')+
        '<span class="tvp-lv-t"><b>'+esc(lv.name || 'Nivel '+(lv.level||1))+'</b><small>'+(lv.next ? (lv.span - lv.into)+' XP para el nivel '+lv.next.level : 'Nivel máximo')+'</small></span></span></button>'+
  '</div>';
  /* 4 · Hoy, con la imagen de cada práctica, y la racha */
  h += '<div class="tvp-grid">'+
    '<section class="tvp-today" aria-labelledby="tvp-today-t"><div class="tvp-sec-head"><h3 id="tvp-today-t">'+(d.isToday ? 'Hoy' : esc(fmtDateLong(state.selectedDate)))+'</h3>'+
      '<span class="tvp-mini-bar" aria-hidden="true"><i style="width:'+(d.habits.length ? Math.round(d.done/d.habits.length*100) : 0)+'%"></i></span><span>'+d.done+' de '+d.habits.length+'</span></div>'+
      '<ul class="tvp-list">'+d.habits.map(function(x, i){
        var locked = typeof p12Locked==="function" && (function(){ try{ return p12Locked(x.id); }catch(e){ return false; } })();
        var st = x.done ? 'is-ok' : (locked ? 'is-lock' : '');
        var act = x.done ? 'Hecho' : (locked ? 'Hacer test' : 'Practicar');
        return '<li class="'+st+'"><button type="button" data-tv-habit="'+i+'" aria-label="'+esc(x.label+': '+act)+'">'+
          '<span class="tvp-li-img" aria-hidden="true"><img src="'+tvPathImg(x.id, true)+'" alt="" loading="lazy" decoding="async">'+
            '<span class="tvp-li-ic">'+(x.done ? iconSVG('check',11) : (locked ? iconSVG('lock',11) : iconSVG(x.icon || 'sparkles',11)))+'</span></span>'+
          '<span class="tvp-li-t">'+esc(x.label)+'</span><span class="tvp-li-a">'+act+'</span></button></li>';
      }).join('')+'</ul></section>'+
    '<aside class="tvp-stats" aria-label="Tus cifras">'+
      '<button type="button" class="tvp-streak" data-tv-go="evolucion:disciplina">'+
        '<span class="tvp-st-row"><span class="tvp-ch-ic is-or tvp-flame">'+iconSVG('flame',16)+'</span><b>'+d.streak+'</b><span>'+(d.streak===1 ? 'día de racha' : 'días de racha')+'</span></span>'+
        '<span class="tvp-dots" aria-hidden="true">'+ch.dots.map(function(x){ return '<i class="'+(x.on ? 'on' : '')+(x.today ? ' today' : '')+'"></i>'; }).join('')+'</span>'+
        '<small>Últimos 14 días</small></button>'+
      '<button type="button" data-tv-go="evolucion:resumen"><span class="tvp-st-row"><span class="tvp-ch-ic is-vi">'+iconSVG('calendar',16)+'</span><b>'+d.activeDays+'</b><span>'+(d.activeDays===1 ? 'día activo' : 'días activos')+'</span></span></button>'+
      '<button type="button" class="tvp-stats-more" data-tv-go="evolucion:resumen">'+iconSVG('chart',15)+'Ver mi evolución'+iconSVG('chevronRight',14)+'</button>'+
    '</aside>'+
  '</div>';
  h += '</section>';
  window.__tvpAnimDone = true;
  return h;
}

renderHome = function(){
  if(state.homeSubtab==="actividad"){
    $("#main").innerHTML = '<section class="tv-dash tv-dash-single" aria-label="Tu actividad">'+
      '<div class="card tv-c tv-tablecard tv-a-table">'+tvActivityTableHTML(homeRecentActivityItems(200), true)+'</div></section>';
    wireActivityTable($("#main"));
    return;
  }
  var open = !!state.tvPathMore;
  $("#main").innerHTML = tvTrialBannerHTML()+tvAnnouncementsHTML()+tvOnbHomeHTML()+tvPathHTML()+
    '<details class="tvp-more"'+(open ? ' open' : '')+'><summary><span>Ver más de tu progreso</span><small>Gráficas, actividad, insignias y novedades</small>'+iconSVG('chevronDown',16)+'</summary>'+
      '<div class="tvp-more-in">'+tvHomeReminderHTML()+tvHomeQuickHTML()+homeDashboardHTML()+tvHomeWeekHTML()+homeFeaturedCarouselHTML()+homePromoBannerHTML()+'</div></details>';
  wireHomeDashboard();
  wireHomeFeatured();
  var main = $("#main");
  $all('[data-tv-path-course]').forEach(function(b){
    b.addEventListener('click', function(){ tvGo("icp", {icpSubtab:b.getAttribute('data-tv-path-course')}); });
  });
  var det = main.querySelector('.tvp-more');
  if(det) det.addEventListener('toggle', function(){
    state.tvPathMore = det.open;
    if(!det.open) return;
    /* El gráfico se dibuja al ancho real, que solo existe con la sección abierta */
    var lineBox = main.querySelector('[data-tv-line]');
    if(lineBox){ var lw = Math.round(lineBox.clientWidth), lh = Math.round(lineBox.clientHeight);
      if(lw>=220) lineBox.innerHTML = lineChartSVG(analisisMentalidadSeries().slice(-30), {unit:'', min:0, max:10, w:lw, h:clamp(lh,180,340)}); }
  });
};
