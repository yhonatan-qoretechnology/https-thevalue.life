/* ==== 18 dic · Cuerpo sin «Actividad / Comunidad» + Sueño: registro completo y progreso ====
   - En Sueño, Nutrición y Ejercicios ya no salen las pestañas «Actividad» y «Comunidad»: el menú
     de cada sección pasa a ser el principal.
   - Sueño tiene dos partes:
       Registro: hora de acostarse, hora de despertarse (las horas se calculan solas), despertares
       (sí/no y cuántos), calidad del descanso, pantallas antes de dormir y «¿Tuviste algún sueño
       que quieras recordar?», que se envía al diario de ese día.
       Progreso: por día, semana o mes. Horas promedio, hora habitual de acostarse y de despertarse,
       despertares, calidad, regularidad del horario y los patrones que se ven en tus datos.
   - Se guarda en el mismo día de siempre (days/AAAA-MM-DD.sleep): hours y quality (1-10) siguen
     igual, así las rachas, los retos y las EXP no cambian. Campos nuevos: bed, wake, wakeups,
     screens, dream, dreamSent. */

/* ---------- Cuerpo: fuera las pestañas «Actividad / Comunidad» ---------- */
var _c18View = diarioModuleView;
diarioModuleView = function(k){ return k==="cuerpoSubtab" ? "actividad" : _c18View(k); };
function c18StripTabs(h){
  return String(h).replace(/<div class="diario-module-tabs">[\s\S]*?<\/div>/, '').replace('diario-module-head-card', 'diario-module-head-card c18-head');
}
var _c18Head = diarioModuleHeaderHTML;
diarioModuleHeaderHTML = function(sub, title, extra, key){
  var h = _c18Head(sub, title, extra, key);
  return key==="cuerpoSubtab" ? c18StripTabs(h) : h;
};
var _c18BodyHead = tvBodyHeadHTML;
tvBodyHeadHTML = function(sub, title, photo){ return c18StripTabs(_c18BodyHead(sub, title, photo)); };

/* ---------- Piezas comunes de Cuerpo (también las usan Nutrición y Ejercicios) ---------- */
var C18_PERIODS = [{id:"dia", label:"Día"}, {id:"semana", label:"Semana"}, {id:"mes", label:"Mes"}];
function c18PeriodDays(p){ return p==="mes" ? 30 : p==="semana" ? 7 : 1; }
function c18Range(p, end){
  end = end || state.selectedDate || todayISO();
  var n = c18PeriodDays(p), out = [];
  for(var i=n-1; i>=0; i--) out.push(addDaysISO(end, -i));
  return out;
}
function c18RangeLabel(p, end){
  end = end || state.selectedDate || todayISO();
  if(p==="dia") return fmtDateLong(end);
  var r = c18Range(p, end);
  return 'Del '+fmtDateLong(r[0])+' al '+fmtDateLong(r[r.length-1]);
}
function c18PeriodHTML(attr, cur, label){
  return '<div class="c18-period"><div class="tv-seg2 sm c18-seg" role="radiogroup" aria-label="'+esc(label || 'Periodo')+'">'+C18_PERIODS.map(function(o){
    var on = o.id===cur;
    return '<button type="button" role="radio" class="'+(on?'active':'')+'" aria-checked="'+on+'" '+attr+'="'+o.id+'">'+esc(o.label)+'</button>';
  }).join('')+'</div></div>';
}
function c18Kpi(label, value, sub, icon, tone){
  return '<div class="c18-kpi'+(tone ? ' is-'+tone : '')+'"><span class="c18-kpi-ic">'+iconSVG(icon || 'chart', 15)+'</span>'+
    '<small>'+esc(label)+'</small><b>'+value+'</b>'+(sub ? '<em>'+sub+'</em>' : '')+'</div>';
}
function c18Insights(list){
  if(!list.length) return '';
  return '<ul class="c18-ins">'+list.map(function(x){
    return '<li class="is-'+(x.tone || 'info')+'"><span class="c18-ins-ic">'+iconSVG(x.icon || 'info', 15)+'</span><div><b>'+esc(x.t)+'</b>'+(x.d ? '<p>'+esc(x.d)+'</p>' : '')+'</div></li>';
  }).join('')+'</ul>';
}
function c18Empty(icon, title, text, btn){
  return '<div class="c18-empty">'+iconSVG(icon || 'chart', 26)+'<b>'+esc(title)+'</b><p>'+esc(text)+'</p>'+(btn || '')+'</div>';
}
/* Barras verticales en HTML (texto nítido en cualquier pantalla). bars: [{v, l, tip, tone}] */
function c18Bars(bars, opts){
  opts = opts || {};
  var max = opts.max || Math.max.apply(null, bars.map(function(b){ return +b.v || 0; }).concat([1]));
  var goal = opts.goal ? Math.min(100, opts.goal/max*100) : null, dense = bars.length>14;
  return '<div class="c18-bars'+(dense ? ' is-dense' : '')+'" style="--h:'+(opts.h || 160)+'px">'+
    (goal!=null ? '<span class="c18-goalw" aria-hidden="true"><span class="c18-goal" style="bottom:'+goal.toFixed(1)+'%"><i>'+esc(opts.goalLabel || '')+'</i></span></span>' : '')+
    bars.map(function(b, i){
      var v = +b.v || 0, pct = Math.max(0, Math.min(100, v/max*100));
      return '<div class="c18-bar'+(v ? '' : ' is-empty')+(b.tone ? ' is-'+b.tone : '')+'" title="'+esc(b.tip || '')+'">'+
        '<span class="c18-bar-t"><i style="height:'+pct.toFixed(1)+'%;--d:'+(i*25)+'ms"></i></span>'+
        '<small>'+(dense && i%5 && i!==bars.length-1 ? '&nbsp;' : esc(b.l || ''))+'</small></div>';
    }).join('')+'</div>';
}
var C18_DOW = ["D","L","M","X","J","V","S"];
function c18DayLabel(d, period){ return period==="mes" ? String(parseInt(d.slice(8,10),10)) : C18_DOW[parseISO(d).getDay()]; }

/* ---------- Sueño: utilidades ---------- */
function s18Min(t){ var m = /^(\d{1,2}):(\d{2})/.exec(String(t||"")); return m ? (+m[1])*60 + (+m[2]) : null; }
function s18Clock(m){ m = ((Math.round(m) % 1440) + 1440) % 1440; return pad(Math.floor(m/60))+':'+pad(m%60); }
/* Minutos desde las 12:00 del día anterior: 22:00 → 600, 01:00 → 780 (sirve para promediar horas que cruzan la medianoche) */
function s18FromNoon(m){ return (m - 720 + 1440) % 1440; }
function s18Dur(bed, wake){
  var b = s18Min(bed), w = s18Min(wake); if(b==null || w==null) return null;
  var d = w - b; if(d<=0) d += 1440;
  return d;   // minutos
}
function s18HM(min){ if(min==null) return '—'; var h = Math.floor(min/60), m = Math.round(min%60); if(m===60){ h++; m = 0; } return !h ? m+' min' : h+' h'+(m ? ' '+pad(m)+' min' : ''); }
function s18Goal(){
  var r = state.retoPersonal, s = r && r.sueno && r.sueno.activo ? r.sueno : null;
  var a = (typeof onbDone==="function" && onbDone()) ? onbAns() : null;
  var h = s ? +s.horasObjetivo : (a ? onbSleepTarget(a) : null);
  return {h:h>0 ? h : 8, bed:(s && s.horaDormir) || (a && a.acostarse) || "", wake:(s && s.horaDespertar) || (a && a.despertar) || "", set:h>0};
}
var S18_Q = [{v:2, l:"Muy mal"}, {v:4, l:"Mal"}, {v:6, l:"Regular"}, {v:8, l:"Bien"}, {v:10, l:"Muy bien"}];
function s18QLabel(q){
  if(q==null) return '—';
  var best = S18_Q[0]; S18_Q.forEach(function(o){ if(Math.abs(o.v-q) < Math.abs(best.v-q)) best = o; });
  return best.l;
}
function s18QTone(q){ return q==null ? '' : q>=8 ? 'good' : q>=6 ? 'mid' : 'low'; }
function s18Night(d){
  var s = (state.days[d] && state.days[d].sleep) || null; if(!s) return null;
  var hours = typeof s.hours==="number" ? s.hours : null, q = typeof s.quality==="number" ? s.quality : null;
  if(hours==null && q==null && !s.bed && !s.wake) return null;
  return {d:d, hours:hours, q:q, bed:s.bed || "", wake:s.wake || "", wakeups:typeof s.wakeups==="number" ? s.wakeups : null, screens:typeof s.screens==="boolean" ? s.screens : null};
}
function s18Save(d, fn){
  mutateDay(d, function(day){ fn(day.sleep); var dur = s18Dur(day.sleep.bed, day.sleep.wake); if(dur!=null) day.sleep.hours = Math.round(dur/60*100)/100; });
}
function s18JournalAdd(d, title, text){
  var txt = String(text||"").trim(); if(!txt) return "empty";
  if(!state.journalEntriesLoaded) return "loading";
  var cur = journalTextFor(d); if(cur.indexOf(txt)>=0) return "dup";
  var t = new Date(), block = "— "+title+" ("+pad(t.getHours())+":"+pad(t.getMinutes())+")\n"+txt;
  journalSetLocal(d, cur.trim() ? (cur.replace(/\s+$/, "")+"\n\n"+block) : block);
  journalPersist(d);
  return "ok";
}
function s18YN(attr, val, yes, no){
  return '<div class="s18-yn" role="radiogroup">'+
    '<button type="button" role="radio" class="'+(val===true ? 'is-on' : '')+'" aria-checked="'+(val===true)+'" '+attr+'="1">'+iconSVG('check',14)+'<span>'+esc(yes || 'Sí')+'</span></button>'+
    '<button type="button" role="radio" class="is-no'+(val===false ? ' is-on' : '')+'" aria-checked="'+(val===false)+'" '+attr+'="0">'+iconSVG('close',13)+'<span>'+esc(no || 'No')+'</span></button></div>';
}

/* ---------- Sueño: vista ---------- */
var S18_TABS = [{id:"registro", label:"Registro", icon:"edit"}, {id:"progreso", label:"Progreso", icon:"chart"}];
renderSueno = function(){
  var view = state.snSub || "registro";
  var html = diarioModuleHeaderHTML("sueno", "Mi sueño", null, "cuerpoSubtab") + tvBodyTabsHTML(S18_TABS, view, "data-s18-sub");
  html += view==="progreso" ? s18ProgressHTML() : s18LogHTML();
  $("#main").innerHTML = html;
  wireSubnavDropdowns();
  s18Wire();
};
function s18LogHTML(){
  var d = state.selectedDate, s = getDay(d).sleep, g = s18Goal();
  var dur = s18Dur(s.bed, s.wake), hours = dur!=null ? dur/60 : (typeof s.hours==="number" ? s.hours : null);
  var pct = hours!=null ? Math.min(100, Math.round(hours/g.h*100)) : 0;
  var wk = typeof s.wakeups==="number" ? s.wakeups : null, wkYes = wk==null ? (s.wakeAny===true ? true : null) : wk>0;
  var dreamOn = s.dreamAny===true || !!String(s.dream||"").trim();
  var prev = addDaysISO(d, -1);
  var html = '<div class="s18-grid tv-span-all">'+
    '<section class="card s18-log" aria-labelledby="s18-t">'+
      '<header class="s18-log-h"><div><h2 id="s18-t">Tu noche</h2><p class="sub">Del '+esc(fmtDateLong(prev))+' al '+esc(fmtDateLong(d))+'</p></div>'+
        (g.set ? '<span class="s18-goalpill">'+iconSVG('target',13)+'<span>Objetivo: '+esc(onbHoursLabel(g.h))+(g.bed && g.wake ? ' · '+esc(g.bed)+' a '+esc(g.wake) : '')+'</span></span>' : '')+'</header>'+

      '<div class="s18-q"><span class="s18-n">1</span><div class="s18-qb"><b>¿A qué hora te acostaste y a qué hora te despertaste?</b>'+
        '<div class="s18-times">'+
          '<label class="s18-time">'+iconSVG('moon',16)+'<span>Me acosté</span><input type="time" id="s18-bed" value="'+esc(s.bed || '')+'" aria-label="Hora de acostarte"></label>'+
          '<label class="s18-time">'+iconSVG('sun',16)+'<span>Me desperté</span><input type="time" id="s18-wake" value="'+esc(s.wake || '')+'" aria-label="Hora de despertarte"></label>'+
        '</div>'+
        '<div class="s18-dur" id="s18-dur">'+s18DurHTML(hours, g, pct, dur!=null || hours!=null)+'</div></div></div>'+

      '<div class="s18-q"><span class="s18-n">2</span><div class="s18-qb"><b>¿Te despertaste durante la noche?</b>'+
        s18YN('data-s18-wk', wkYes)+
        '<div class="s18-wkn"'+(wkYes===true ? '' : ' hidden')+'><span>¿Cuántas veces?</span><div class="s18-step">'+
          '<button type="button" data-s18-wkstep="-1" aria-label="Menos">−</button><output id="s18-wkn">'+(wk && wk>0 ? wk : 1)+'</output><button type="button" data-s18-wkstep="1" aria-label="Más">+</button></div></div></div></div>'+

      '<div class="s18-q"><span class="s18-n">3</span><div class="s18-qb"><b>¿Cómo descansaste?</b>'+
        '<div class="s18-qual" role="radiogroup" aria-label="Calidad del sueño">'+S18_Q.map(function(o){
          var on = typeof s.quality==="number" && s18QLabel(s.quality)===o.l;
          return '<button type="button" role="radio" class="is-'+s18QTone(o.v)+(on ? ' is-on' : '')+'" aria-checked="'+on+'" data-s18-q="'+o.v+'"><i aria-hidden="true">'+S18_Q.map(function(x){ return x.v<=o.v ? '●' : '○'; }).join('')+'</i><span>'+esc(o.l)+'</span></button>';
        }).join('')+'</div></div></div>'+

      '<div class="s18-q"><span class="s18-n">4</span><div class="s18-qb"><b>¿Dejaste las pantallas al menos 30 minutos antes de dormir?</b>'+
        s18YN('data-s18-scr', typeof s.screens==="boolean" ? s.screens : null)+'</div></div>'+

      '<div class="s18-q"><span class="s18-n">5</span><div class="s18-qb"><b>¿Tuviste algún sueño que quieras recordar?</b><small class="s18-opt">Opcional</small>'+
        s18YN('data-s18-dream', dreamOn ? true : (s.dreamAny===false ? false : null))+
        '<div class="s18-dream"'+(dreamOn ? '' : ' hidden')+'><textarea id="s18-dream" rows="4" placeholder="Escribe lo que recuerdes: lugares, personas, cómo te sentiste…">'+esc(s.dream || '')+'</textarea>'+
          '<div class="s18-dream-f"><button type="button" class="btn" data-s18-dream-send>'+iconSVG('cuaderno',14)+'<span>'+(s.dreamSent ? 'Enviado a Mi diario' : 'Enviar a mi diario')+'</span></button>'+
          '<small id="s18-dream-st" role="status">'+(s.dreamSent ? 'Ya está en tu diario del '+esc(fmtDateLong(d))+'.' : 'Se guarda en tu diario del '+esc(fmtDateLong(d))+'.')+'</small></div></div></div></div>'+

      '<details class="s18-note"'+(String(s.note||'').trim() ? ' open' : '')+'><summary>'+iconSVG('edit',13)+'<span>Añadir una nota</span></summary>'+
        '<textarea id="s18-note" rows="3" placeholder="Algo más de tu noche: ruido, cena tarde, estrés…">'+esc(s.note || '')+'</textarea></details>'+

      '<footer class="s18-foot"><small id="s18-saved" role="status">'+iconSVG('check',12)+'<span>Se guarda solo mientras respondes.</span></small>'+
        '<button type="button" class="btn primary" data-s18-done>'+iconSVG('check',14)+'<span>Guardar mi noche</span></button></footer>'+
    '</section>'+
    s18SideHTML(d, g)+
  '</div>';
  return html;
}
function s18DurHTML(hours, g, pct, has){
  if(!has) return '<span class="s18-dur-empty">'+iconSVG('clock',14)+'<span>Al poner las dos horas, calculamos cuánto dormiste.</span></span>';
  var diff = hours - g.h, tone = diff>=-0.25 ? 'good' : diff>=-1 ? 'mid' : 'low';
  return '<div class="s18-dur-row is-'+tone+'"><b>'+esc(s18HM(hours*60))+'</b><span>'+(diff>=-0.25 ? 'Llegaste a tu objetivo' : 'Te faltaron '+esc(s18HM(-diff*60))+' para tu objetivo')+'</span></div>'+
    '<span class="s18-meter is-'+tone+'"><i style="width:'+pct+'%"></i></span>';
}
function s18SideHTML(d, g){
  var days = c18Range("semana", d), nights = days.map(s18Night), has = nights.filter(Boolean);
  var bars = days.map(function(x, i){ var n = nights[i]; return {v:n && n.hours ? n.hours : 0, l:C18_DOW[parseISO(x).getDay()], tip:n && n.hours ? s18HM(n.hours*60) : 'Sin registro', tone:n ? s18QTone(n.q) : ''}; });
  var avg = has.filter(function(n){ return n.hours!=null; });
  var avgH = avg.length ? avg.reduce(function(a, n){ return a+n.hours; }, 0)/avg.length : null;
  return '<aside class="card s18-side"><h3>Tus últimas 7 noches</h3>'+
    (has.length ? '<p class="sub">Promedio: <b>'+esc(s18HM(avgH!=null ? avgH*60 : null))+'</b> por noche</p>'+c18Bars(bars, {max:Math.max(10, g.h+1), goal:g.h, goalLabel:onbHoursLabel(g.h), h:130})+
      '<p class="s18-legend"><span class="is-good">Bien</span><span class="is-mid">Regular</span><span class="is-low">Mal</span></p>'
      : '<p class="sub">Cuando registres tus noches, aquí verás cómo vas.</p>')+
    '<button type="button" class="btn ghost s18-more" data-s18-sub="progreso">'+iconSVG('chart',14)+'<span>Ver mi progreso</span></button></aside>';
}

/* ---------- Sueño: progreso ---------- */
function s18Stats(days){
  var ns = days.map(s18Night).filter(Boolean), out = {n:ns.length, nights:ns};
  var hs = ns.filter(function(n){ return n.hours!=null; }), qs = ns.filter(function(n){ return n.q!=null; });
  out.avgH = hs.length ? hs.reduce(function(a, n){ return a+n.hours; }, 0)/hs.length : null;
  out.avgQ = qs.length ? qs.reduce(function(a, n){ return a+n.q; }, 0)/qs.length : null;
  function clockStats(key){
    var v = ns.map(function(n){ return s18Min(n[key]); }).filter(function(m){ return m!=null; }).map(s18FromNoon);
    if(!v.length) return null;
    var mean = v.reduce(function(a, x){ return a+x; }, 0)/v.length;
    var sd = Math.sqrt(v.reduce(function(a, x){ return a+(x-mean)*(x-mean); }, 0)/v.length);
    return {mean:(mean+720)%1440, sd:sd, n:v.length};
  }
  out.bed = clockStats("bed"); out.wake = clockStats("wake");
  var wk = ns.filter(function(n){ return n.wakeups!=null; });
  out.wkNights = wk.length; out.wkWith = wk.filter(function(n){ return n.wakeups>0; }).length;
  out.wkAvg = wk.length ? wk.reduce(function(a, n){ return a+n.wakeups; }, 0)/wk.length : null;
  return out;
}
function s18RegLabel(sd){ return sd==null ? '—' : sd<=30 ? 'Muy regular' : sd<=60 ? 'Algo variable' : 'Irregular'; }
function s18ProgressHTML(){
  var p = state.snPeriod || "semana", end = state.selectedDate, g = s18Goal();
  var head = '<div class="c18-ph"><div><h2>Tu progreso</h2><p class="sub">'+esc(c18RangeLabel(p, end))+'</p></div>'+c18PeriodHTML('data-s18-per', p, 'Periodo')+'</div>';
  if(p==="dia") return '<section class="card c18-prog tv-span-all">'+head+s18DayHTML(end, g)+'</section>';
  var days = c18Range(p, end), st = s18Stats(days);
  if(st.n<2) return '<section class="card c18-prog tv-span-all">'+head+c18Empty('moon', 'Aún hay pocas noches', 'Registra al menos dos noches en este periodo para ver tu promedio, tu horario y tus patrones.', '<button type="button" class="btn primary" data-s18-sub="registro">'+iconSVG('edit',14)+'<span>Registrar mi noche</span></button>')+'</section>';
  var kpis = '<div class="c18-kpis">'+
    c18Kpi('Horas promedio', esc(s18HM(st.avgH!=null ? st.avgH*60 : null)), st.avgH!=null ? (st.avgH>=g.h-0.25 ? 'En tu objetivo de '+esc(onbHoursLabel(g.h)) : 'Objetivo: '+esc(onbHoursLabel(g.h))) : '', 'clock', st.avgH!=null ? (st.avgH>=g.h-0.25 ? 'good' : st.avgH>=g.h-1 ? 'mid' : 'low') : '')+
    c18Kpi('Te acuestas', st.bed ? s18Clock(st.bed.mean) : '—', st.bed ? 'Hora habitual' : 'Sin horas', 'moon')+
    c18Kpi('Te despiertas', st.wake ? s18Clock(st.wake.mean) : '—', st.wake ? 'Hora habitual' : 'Sin horas', 'sun')+
    c18Kpi('Despertares', st.wkAvg!=null ? tvNum(st.wkAvg, 1)+'<small> por noche</small>' : '—', st.wkNights ? st.wkWith+' de '+st.wkNights+' noches' : '', 'eye', st.wkAvg!=null ? (st.wkAvg<0.5 ? 'good' : st.wkAvg<1.5 ? 'mid' : 'low') : '')+
    c18Kpi('Calidad', st.avgQ!=null ? esc(s18QLabel(st.avgQ)) : '—', st.avgQ!=null ? tvNum(st.avgQ, 1)+' de 10' : '', 'star', s18QTone(st.avgQ))+
    c18Kpi('Regularidad', st.bed ? esc(s18RegLabel(st.bed.sd)) : '—', st.bed ? 'Te acuestas ± '+Math.round(st.bed.sd)+' min' : '', 'calendar', st.bed ? (st.bed.sd<=30 ? 'good' : st.bed.sd<=60 ? 'mid' : 'low') : '')+
  '</div>';
  var hoursBars = days.map(function(d){ var n = s18Night(d); return {v:n && n.hours ? n.hours : 0, l:c18DayLabel(d, p), tip:fmtDateLong(d)+': '+(n && n.hours ? s18HM(n.hours*60) : 'sin registro'), tone:n ? s18QTone(n.q) : ''}; });
  var qBars = days.map(function(d){ var n = s18Night(d); return {v:n && n.q ? n.q : 0, l:c18DayLabel(d, p), tip:fmtDateLong(d)+': '+(n && n.q ? s18QLabel(n.q) : 'sin registro'), tone:n ? s18QTone(n.q) : ''}; });
  return '<section class="card c18-prog tv-span-all">'+head+kpis+
    '<div class="c18-charts">'+
      '<div class="c18-chart is-wide"><h3>Tu horario de sueño</h3><p class="sub">Cada barra va de la hora en que te acostaste a la hora en que te despertaste.</p>'+s18WindowHTML(days, p, g)+'</div>'+
      '<div class="c18-chart"><h3>Horas dormidas</h3>'+c18Bars(hoursBars, {max:Math.max(10, g.h+1), goal:g.h, goalLabel:'Objetivo '+onbHoursLabel(g.h)})+'</div>'+
      '<div class="c18-chart"><h3>Calidad del descanso</h3>'+c18Bars(qBars, {max:10})+'</div>'+
    '</div>'+
    '<div class="c18-insw"><h3>Lo que vemos en tus noches</h3>'+c18Insights(s18Insights(days, st, g))+'</div>'+
  '</section>';
}
/* Ventana de 18:00 a 12:00 (18 h) en vertical: arriba la noche, abajo la mañana */
function s18WindowHTML(days, p, g){
  var span = 1080, pos = function(m){ return (m - 1080 + 1440) % 1440; };
  var ticks = [18, 21, 0, 3, 6, 9, 12].map(function(h){ var y = pos(h*60)/span*100; return '<span class="s18-tick" style="top:'+y.toFixed(2)+'%"><i>'+pad(h)+':00</i></span>'; }).join('');
  var gb = s18Min(g.bed), gw = s18Min(g.wake), goalBand = (gb!=null && gw!=null) ? '<span class="s18-band" style="top:'+(pos(gb)/span*100).toFixed(2)+'%;height:'+(Math.max(0, pos(gw)-pos(gb))/span*100).toFixed(2)+'%"></span>' : '';
  var cols = days.map(function(d, i){
    var n = s18Night(d), b = n ? s18Min(n.bed) : null, w = n ? s18Min(n.wake) : null, bar = '';
    if(b!=null && w!=null){
      var top = pos(b), bot = pos(w); if(bot<=top) bot = Math.min(span, top + s18Dur(n.bed, n.wake));
      bar = '<i class="is-'+(s18QTone(n.q) || 'none')+'" style="top:'+(top/span*100).toFixed(2)+'%;height:'+(Math.max(1.5, (Math.min(span, bot)-top)/span*100)).toFixed(2)+'%;--d:'+(i*25)+'ms" title="'+esc(fmtDateLong(d)+': '+n.bed+' a '+n.wake)+'">'+
        (n.wakeups ? '<em>'+n.wakeups+'</em>' : '')+'</i>';
    }
    return '<div class="s18-wcol"><span>'+bar+'</span><small>'+(days.length>14 && i%5 && i!==days.length-1 ? '&nbsp;' : esc(c18DayLabel(d, p)))+'</small></div>';
  }).join('');
  return '<div class="s18-win'+(days.length>14 ? ' is-dense' : '')+'"><div class="s18-wgrid">'+ticks+goalBand+'<div class="s18-wcols">'+cols+'</div></div></div>'+
    '<p class="s18-legend"><span class="is-good">Dormiste bien</span><span class="is-mid">Regular</span><span class="is-low">Mal</span>'+(goalBand ? '<span class="is-band">Tu horario objetivo</span>' : '')+'<span class="is-wk">Número = despertares</span></p>';
}
function s18DayHTML(d, g){
  var n = s18Night(d);
  if(!n) return c18Empty('moon', 'No registraste esta noche', 'Registra a qué hora te acostaste, a qué hora te despertaste y cómo descansaste.', '<button type="button" class="btn primary" data-s18-sub="registro">'+iconSVG('edit',14)+'<span>Registrar esta noche</span></button>');
  var prev = s18Stats(c18Range("semana", addDaysISO(d, -1))), rows = [];
  function cmp(a, b, unit, better){ if(a==null || b==null) return ''; var diff = a-b; if(Math.abs(diff)<0.05) return 'Igual que tu semana'; return (diff>0 ? '+' : '−')+unit(Math.abs(diff))+' vs. tu semana'; }
  var kpis = '<div class="c18-kpis">'+
    c18Kpi('Dormiste', esc(s18HM(n.hours!=null ? n.hours*60 : null)), n.hours!=null && prev.avgH!=null ? esc(cmp(n.hours, prev.avgH, function(x){ return s18HM(x*60); })) : '', 'clock', n.hours!=null ? (n.hours>=g.h-0.25 ? 'good' : n.hours>=g.h-1 ? 'mid' : 'low') : '')+
    c18Kpi('Te acostaste', esc(n.bed || '—'), prev.bed && n.bed ? 'Sueles: '+s18Clock(prev.bed.mean) : '', 'moon')+
    c18Kpi('Te despertaste', esc(n.wake || '—'), prev.wake && n.wake ? 'Sueles: '+s18Clock(prev.wake.mean) : '', 'sun')+
    c18Kpi('Despertares', n.wakeups!=null ? String(n.wakeups) : '—', n.wakeups!=null ? (n.wakeups ? (n.wakeups===1 ? 'Una vez' : n.wakeups+' veces') : 'Dormiste de corrido') : '', 'eye', n.wakeups!=null ? (n.wakeups===0 ? 'good' : n.wakeups<2 ? 'mid' : 'low') : '')+
    c18Kpi('Calidad', esc(s18QLabel(n.q)), n.q!=null ? n.q+' de 10' : '', 'star', s18QTone(n.q))+
    c18Kpi('Pantallas', n.screens==null ? '—' : (n.screens ? 'Sin pantallas' : 'Con pantallas'), n.screens==null ? '' : '30 min antes de dormir', 'phone', n.screens==null ? '' : (n.screens ? 'good' : 'mid'))+
  '</div>';
  if(n.hours!=null && n.hours<g.h-1) rows.push({t:'Fue una noche corta', d:'Dormiste '+s18HM((g.h-n.hours)*60)+' menos que tu objetivo. Si puedes, acuéstate un poco antes esta noche.', icon:'clock', tone:'low'});
  if(n.hours!=null && n.hours>=g.h-0.25) rows.push({t:'Llegaste a tu objetivo de horas', d:'Mantén este horario: la constancia es lo que más mejora el descanso.', icon:'check', tone:'good'});
  if(n.wakeups>=2) rows.push({t:'Te despertaste varias veces', d:'Revisa la cena, la cafeína de la tarde y la temperatura del cuarto. Anótalo en la nota si notas algo.', icon:'eye', tone:'mid'});
  if(n.screens===false && n.q!=null && n.q<8) rows.push({t:'Usaste pantallas antes de dormir', d:'Prueba dejar el móvil 30 minutos antes: suele ayudar a dormir más profundo.', icon:'phone', tone:'mid'});
  return kpis+(rows.length ? '<div class="c18-insw"><h3>Sobre esta noche</h3>'+c18Insights(rows)+'</div>' : '');
}
function s18Insights(days, st, g){
  var out = [], ns = st.nights;
  if(st.avgH!=null){
    if(st.avgH>=g.h-0.25) out.push({t:'Duermes lo que necesitas', d:'Tu promedio es de '+s18HM(st.avgH*60)+', dentro de tu objetivo de '+onbHoursLabel(g.h)+'.', icon:'check', tone:'good'});
    else out.push({t:'Te falta descanso', d:'Duermes en promedio '+s18HM((g.h-st.avgH)*60)+' menos de lo que necesitas. Adelantar la hora de acostarte 15 minutos cada semana es un buen comienzo.', icon:'clock', tone:st.avgH>=g.h-1 ? 'mid' : 'low'});
  }
  if(st.bed && st.bed.n>=3){
    if(st.bed.sd>60) out.push({t:'Tu horario cambia mucho', d:'La hora en que te acuestas varía unos '+Math.round(st.bed.sd)+' minutos de una noche a otra. Un horario fijo ayuda a dormirte antes y a despertarte con más energía.', icon:'calendar', tone:'low'});
    else if(st.bed.sd<=30) out.push({t:'Tienes un horario regular', d:'Te acuestas casi siempre a la misma hora (± '+Math.round(st.bed.sd)+' min). Es uno de los mejores hábitos para dormir bien.', icon:'calendar', tone:'good'});
  }
  /* Entre semana y fin de semana */
  var wd = [], we = [];
  ns.forEach(function(n){ var m = s18Min(n.bed); if(m==null) return; var dow = parseISO(n.d).getDay(); (dow===6 || dow===0 ? we : wd).push(s18FromNoon(m)); });
  if(wd.length>=2 && we.length>=1){
    var a = wd.reduce(function(x, y){ return x+y; }, 0)/wd.length, b = we.reduce(function(x, y){ return x+y; }, 0)/we.length;
    if(b-a>=60) out.push({t:'El fin de semana te acuestas más tarde', d:'Unos '+s18HM(b-a)+' más tarde que entre semana. Ese cambio se siente el lunes como un pequeño desfase.', icon:'moon', tone:'mid'});
  }
  /* Qué hábitos acompañan tus mejores noches */
  var withQ = ns.filter(function(n){ return n.q!=null; });
  if(withQ.length>=4){
    var beds = withQ.filter(function(n){ return s18Min(n.bed)!=null; }).map(function(n){ return {q:n.q, m:s18FromNoon(s18Min(n.bed))}; }).sort(function(x, y){ return x.m-y.m; });
    if(beds.length>=4){
      var half = Math.floor(beds.length/2), early = beds.slice(0, half), late = beds.slice(beds.length-half);
      var qe = early.reduce(function(x, y){ return x+y.q; }, 0)/early.length, ql = late.reduce(function(x, y){ return x+y.q; }, 0)/late.length;
      if(qe-ql>=1) out.push({t:'Descansas mejor cuando te acuestas antes', d:'Las noches en que te acostaste más temprano las calificaste mejor ('+s18QLabel(qe).toLowerCase()+' frente a '+s18QLabel(ql).toLowerCase()+').', icon:'star', tone:'good'});
      else if(ql-qe>=1) out.push({t:'Acostarte más temprano no te está ayudando', d:'Tus noches de acostarte tarde las calificaste mejor. Quizá te acuestas antes de tener sueño: prueba esperar a sentirlo.', icon:'info', tone:'info'});
    }
    var sY = withQ.filter(function(n){ return n.screens===true; }), sN = withQ.filter(function(n){ return n.screens===false; });
    if(sY.length>=2 && sN.length>=2){
      var qy = sY.reduce(function(x, y){ return x+y.q; }, 0)/sY.length, qn = sN.reduce(function(x, y){ return x+y.q; }, 0)/sN.length;
      if(qy-qn>=1) out.push({t:'Sin pantallas duermes mejor', d:'Las noches en que dejaste el móvil 30 minutos antes descansaste mejor. Vale la pena mantenerlo.', icon:'phone', tone:'good'});
    }
    var w0 = withQ.filter(function(n){ return n.wakeups===0; }), w1 = withQ.filter(function(n){ return n.wakeups>0; });
    if(w0.length>=2 && w1.length>=2){
      var q0 = w0.reduce(function(x, y){ return x+y.q; }, 0)/w0.length, q1 = w1.reduce(function(x, y){ return x+y.q; }, 0)/w1.length;
      if(q0-q1>=1) out.push({t:'Los despertares bajan tu descanso', d:'Cuando te despiertas en la noche calificas tu sueño peor. Fíjate qué tienen en común esas noches.', icon:'eye', tone:'mid'});
    }
  }
  var short = ns.filter(function(n){ return n.hours!=null && n.hours<6; }).length;
  if(short>=2) out.push({t:short+' noches de menos de 6 horas', d:'Dormir menos de 6 horas varias veces seguidas afecta la concentración y el ánimo. Intenta proteger al menos esas horas.', icon:'alert', tone:'low'});
  if(!out.length) out.push({t:'Sigue registrando tus noches', d:'Con unas noches más podremos mostrarte qué hábitos te ayudan a descansar mejor.', icon:'info', tone:'info'});
  return out;
}

/* ---------- Sueño: eventos ---------- */
function s18Status(msg){ var el = document.getElementById('s18-saved'); if(el){ el.innerHTML = iconSVG('check',12)+'<span>'+esc(msg)+'</span>'; el.classList.remove('is-pulse'); void el.offsetWidth; el.classList.add('is-pulse'); } }
function s18Wire(){
  var d = state.selectedDate;
  $all('[data-s18-sub]').forEach(function(b){ b.addEventListener('click', function(){ state.snSub = b.getAttribute('data-s18-sub'); renderSueno(); window.scrollTo(0, 0); }); });
  $all('[data-s18-per]').forEach(function(b){ b.addEventListener('click', function(){ state.snPeriod = b.getAttribute('data-s18-per'); renderSueno(); }); });
  if((state.snSub || "registro")!=="registro") return;
  function times(){
    var bed = ($('#s18-bed')||{}).value || "", wake = ($('#s18-wake')||{}).value || "";
    s18Save(d, function(s){ s.bed = bed; s.wake = wake; });
    var s = getDay(d).sleep, g = s18Goal(), dur = s18Dur(s.bed, s.wake), h = dur!=null ? dur/60 : (typeof s.hours==="number" ? s.hours : null);
    var box = $('#s18-dur'); if(box) box.innerHTML = s18DurHTML(h, g, h!=null ? Math.min(100, Math.round(h/g.h*100)) : 0, h!=null);
    s18Status(dur!=null ? 'Guardado: '+s18HM(dur)+' de sueño.' : 'Guardado.');
  }
  ['#s18-bed', '#s18-wake'].forEach(function(id){ var el = $(id); if(el) el.addEventListener('change', times); });
  $all('[data-s18-wk]').forEach(function(b){ b.addEventListener('click', function(){
    var yes = b.getAttribute('data-s18-wk')==="1", n = +(($('#s18-wkn')||{}).textContent) || 1;
    s18Save(d, function(s){ s.wakeups = yes ? n : 0; s.wakeAny = yes; });
    $all('[data-s18-wk]').forEach(function(x){ var on = x===b; x.classList.toggle('is-on', on); x.setAttribute('aria-checked', String(on)); });
    var box = document.querySelector('.s18-wkn'); if(box) box.hidden = !yes;
    s18Status(yes ? 'Guardado: te despertaste '+(n===1 ? 'una vez' : n+' veces')+'.' : 'Guardado: dormiste de corrido.');
  }); });
  $all('[data-s18-wkstep]').forEach(function(b){ b.addEventListener('click', function(){
    var out = $('#s18-wkn'), n = Math.max(1, Math.min(15, (+out.textContent || 1) + (+b.getAttribute('data-s18-wkstep'))));
    out.textContent = n; s18Save(d, function(s){ s.wakeups = n; s.wakeAny = true; });
    s18Status('Guardado: '+(n===1 ? 'una vez' : n+' veces')+'.');
  }); });
  $all('[data-s18-q]').forEach(function(b){ b.addEventListener('click', function(){
    var v = +b.getAttribute('data-s18-q');
    s18Save(d, function(s){ s.quality = v; });
    $all('[data-s18-q]').forEach(function(x){ var on = x===b; x.classList.toggle('is-on', on); x.setAttribute('aria-checked', String(on)); });
    s18Status('Guardado: descansaste '+s18QLabel(v).toLowerCase()+'.');
  }); });
  $all('[data-s18-scr]').forEach(function(b){ b.addEventListener('click', function(){
    var yes = b.getAttribute('data-s18-scr')==="1";
    s18Save(d, function(s){ s.screens = yes; });
    $all('[data-s18-scr]').forEach(function(x){ var on = x===b; x.classList.toggle('is-on', on); x.setAttribute('aria-checked', String(on)); });
    s18Status('Guardado.');
  }); });
  $all('[data-s18-dream]').forEach(function(b){ b.addEventListener('click', function(){
    var yes = b.getAttribute('data-s18-dream')==="1";
    s18Save(d, function(s){ s.dreamAny = yes; });
    $all('[data-s18-dream]').forEach(function(x){ var on = x===b; x.classList.toggle('is-on', on); x.setAttribute('aria-checked', String(on)); });
    var box = document.querySelector('.s18-dream'); if(box){ box.hidden = !yes; if(yes){ var t = $('#s18-dream'); if(t) try{ t.focus({preventScroll:false}); }catch(e){} } }
  }); });
  var dream = $('#s18-dream');
  if(dream) dream.addEventListener('input', debounce(function(){ var v = dream.value; s18Save(d, function(s){ s.dream = v; if(s.dreamSent && v.trim()!==s.dreamSentText) s.dreamSent = false; }); s18Status('Guardado.'); }, 500));
  var send = document.querySelector('[data-s18-dream-send]');
  if(send) send.addEventListener('click', function(){
    var v = dream ? dream.value : "", st = $('#s18-dream-st');
    var r = s18JournalAdd(d, "Mi sueño de la noche", v);
    var msg = r==="empty" ? 'Escribe primero tu sueño.' : r==="loading" ? 'Tu diario aún se está cargando. Inténtalo en unos segundos.' : r==="dup" ? 'Este sueño ya está en tu diario.' : 'Enviado a tu diario del '+fmtDateLong(d)+'.';
    if(r==="ok" || r==="dup"){ s18Save(d, function(s){ s.dream = v; s.dreamAny = true; s.dreamSent = true; s.dreamSentText = v.trim(); }); send.querySelector('span').textContent = 'Enviado a Mi diario'; }
    if(st) st.textContent = msg; tvToast(msg, r==="ok" ? 'ok' : undefined);
    if(r==="empty" && dream) try{ dream.focus(); }catch(e){}
  });
  var note = $('#s18-note');
  if(note) note.addEventListener('input', debounce(function(){ var v = note.value; s18Save(d, function(s){ s.note = v; }); s18Status('Nota guardada.'); }, 600));
  var done = document.querySelector('[data-s18-done]');
  if(done) done.addEventListener('click', function(){
    var s = getDay(d).sleep;
    if(!(s.bed && s.wake) && typeof s.hours!=="number"){ tvToast('Pon la hora en que te acostaste y la hora en que te despertaste.'); var b = $('#s18-bed'); if(b) try{ b.focus(); }catch(e){} return; }
    if(typeof s.quality!=="number"){ tvToast('Elige cómo descansaste.'); var q = document.querySelector('[data-s18-q]'); if(q) try{ q.focus(); }catch(e){} return; }
    times();
    tvToast('Noche guardada: '+s18HM(s.hours!=null ? s.hours*60 : null)+', '+s18QLabel(s.quality).toLowerCase()+'.', 'ok');
    state.snSub = "progreso"; state.snPeriod = state.snPeriod || "semana"; renderSueno(); window.scrollTo(0, 0);
  });
}
