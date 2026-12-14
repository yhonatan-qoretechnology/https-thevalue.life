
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

function tvPathHTML(){
  var d = tvPathData(), nx = tvPathNext(d), pct = Math.round(d.dayN / TOTAL_DAYS * 100);
  var allTests = d.testsDone===d.tests.length, dayDone = d.done===d.habits.length && d.habits.length>0;
  var steps = [
    {n:1, t:"Conócete", s: allTests ? "Tests hechos" : d.testsDone+" de "+d.tests.length+" tests", v: d.tests.length ? d.testsDone/d.tests.length : 1, ok:allTests, go: d.nextTest ? "diario:"+d.nextTest : "diario"},
    {n:2, t:"Practica cada día", s: d.done+" de "+d.habits.length+" hoy", v: d.habits.length ? d.done/d.habits.length : 0, ok:dayDone, go:"diario"},
    {n:3, t:"Aprende en el ICP", s: d.icpPct+" % de los cursos", v: d.icpPct/100, ok:d.icpPct>=100, course: d.nextCourse ? d.nextCourse.id : null, go:"icp"},
    {n:4, t:"Mide tu avance", s: d.mentLast!=null ? "Mentalidad "+d.mentLast+"/10" : "Con tus primeros registros", v: d.mentLast!=null ? d.mentLast/10 : 0, ok:false, go:"evolucion:resumen"}
  ];
  var cur = steps.filter(function(s){ return !s.ok; })[0] || steps[3];
  var nxAttrs = nx.habit!=null ? 'data-tv-habit="'+nx.habit+'"' : (nx.course ? 'data-tv-path-course="'+esc(nx.course)+'"' : 'data-tv-go="'+esc(nx.go)+'"');

  var h = '<section class="tvp" aria-label="Tu camino">';
  /* 1 · Día y siguiente paso */
  h += '<div class="tvp-hero">'+
    '<div class="tvp-day"><span class="tvp-day-n">'+d.dayN+'</span><span class="tvp-day-of">de '+TOTAL_DAYS+' días</span>'+
      '<span class="tvp-day-bar" role="img" aria-label="'+pct+' % del reto"><i style="width:'+Math.max(pct, 1)+'%"></i></span>'+
      '<span class="tvp-day-left">'+(TOTAL_DAYS - d.dayN)+' días por delante</span></div>'+
    '<div class="tvp-next"><span class="tvp-k">'+esc(nx.kicker)+'</span><h2>'+esc(nx.title)+'</h2><p>'+esc(nx.text)+'</p>'+
      '<button type="button" class="tvp-cta" '+nxAttrs+'><span>'+esc(nx.btn)+'</span>'+iconSVG('arrowRight',16)+'</button></div>'+
  '</div>';
  /* 2 · El proceso */
  h += '<ol class="tvp-steps" aria-label="Tu proceso">'+steps.map(function(s){
    var st = s.ok ? 'is-ok' : (s===cur ? 'is-cur' : '');
    var attrs = s.course && s===steps[2] ? 'data-tv-path-course="'+esc(s.course)+'"' : 'data-tv-go="'+esc(s.go)+'"';
    return '<li class="tvp-step '+st+'"><button type="button" '+attrs+'>'+
      '<span class="tvp-step-n" aria-hidden="true">'+(s.ok ? iconSVG('check',14) : s.n)+'</span>'+
      '<span class="tvp-step-t"><b>'+esc(s.t)+'</b><small>'+esc(s.s)+'</small></span>'+
      '<span class="tvp-step-bar" aria-hidden="true"><i style="width:'+Math.round(clamp(s.v, 0, 1)*100)+'%"></i></span>'+
      (s===cur && !s.ok ? '<span class="tvp-now">Ahora</span>' : '')+
    '</button></li>';
  }).join('')+'</ol>';
  /* 3 · Hoy + cifras */
  h += '<div class="tvp-grid">'+
    '<section class="tvp-today" aria-labelledby="tvp-today-t"><div class="tvp-sec-head"><h3 id="tvp-today-t">'+(d.isToday ? 'Hoy' : esc(fmtDateLong(state.selectedDate)))+'</h3><span>'+d.done+' de '+d.habits.length+'</span></div>'+
      '<ul class="tvp-list">'+d.habits.map(function(x, i){
        var locked = typeof p12Locked==="function" && (function(){ try{ return p12Locked(x.id); }catch(e){ return false; } })();
        var st = x.done ? 'is-ok' : (locked ? 'is-lock' : '');
        var act = x.done ? 'Hecho' : (locked ? 'Hacer test' : 'Practicar');
        return '<li class="'+st+'"><button type="button" data-tv-habit="'+i+'" aria-label="'+esc(x.label+': '+act)+'">'+
          '<span class="tvp-li-ic" aria-hidden="true">'+(x.done ? iconSVG('check',12) : (locked ? iconSVG('lock',12) : ''))+'</span>'+
          '<span class="tvp-li-t">'+esc(x.label)+'</span><span class="tvp-li-a">'+act+'</span></button></li>';
      }).join('')+'</ul></section>'+
    '<aside class="tvp-stats" aria-label="Tus cifras">'+
      '<button type="button" data-tv-go="evolucion:disciplina"><b>'+d.streak+'</b><span>'+(d.streak===1 ? 'día de racha' : 'días de racha')+'</span></button>'+
      '<button type="button" data-tv-go="evolucion:resumen"><b>'+esc(String(d.lvl.level))+'</b><span>nivel'+(d.lvl.name ? ' · '+esc(d.lvl.name) : '')+'</span></button>'+
      '<button type="button" data-tv-go="evolucion:resumen"><b>'+d.activeDays+'</b><span>'+(d.activeDays===1 ? 'día activo' : 'días activos')+'</span></button>'+
      '<button type="button" class="tvp-stats-more" data-tv-go="evolucion:resumen">Ver mi evolución'+iconSVG('chevronRight',14)+'</button>'+
    '</aside>'+
  '</div>';
  h += '</section>';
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
