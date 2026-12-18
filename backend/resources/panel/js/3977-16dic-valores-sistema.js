/* ==== 16 dic · Tareas diarias › Valores: sistema de trabajo y evolución ====
   Según el documento «Sistema de trabajo y evolución de los valores»:
   1. Test: los 40 valores de 0 a 100 % (cómo te identificas hoy, sin «cuánto quieres que guíe tu vida»).
      Cada test se guarda aparte: nunca se sobrescribe. Resultados de menor a mayor. «Conocer más» abre la Biblioteca.
   2. Tareas diarias: eliges de 1 a 3 valores y respondes cuatro preguntas (comprender, reconocer, dificultades
      y obstáculos). Al responder las cuatro, el valor pasa solo a Prácticas.
   3. Prácticas: cinco preguntas al día, cada una con su barra de 0 a 100 %. Si el promedio llega al 80 %,
      se libera un hueco para un valor nuevo; el valor sigue en tu historial y puedes seguir practicándolo.
   4. Evolución: por valor, fecha de inicio, días transcurridos y practicados, promedio, gráfica e historial.
   Datos nuevos en config/valoresDiario (el mismo documento de siempre):
     tests:[{at, v:{idValor:0–100}, solo?:idValor}], trab:[{id, start, f:{0..3:texto}, ch:{2:[…],3:[…]},
     pracAt, goalAt, p:{fecha:{r:[5 textos], s:[5 %], avg, at}}}].
   El registro anterior (importancia, foco, mapa, plan y seguimiento) sigue en Biblioteca, sin cambios. */

var VS_FASES = [
  {t:"Comprender el valor", q:"¿Qué significa para ti vivir realmente el valor de {v}?", o:"Piensa qué representa este valor para ti, cómo se nota en tu comportamiento y qué significaría incorporarlo plenamente a tu vida.", p:"Construir tu propia definición del valor, más allá de la teoría."},
  {t:"Reconocerlo en tu vida", q:"¿Recuerdas una situación en la que hayas demostrado {v}? ¿Qué hiciste?", o:"Recuerda una experiencia concreta, una decisión o un comportamiento en el que actuaste de acuerdo con este valor.", p:"Reconocer que el valor ya está presente en algunas áreas de tu vida."},
  {t:"Identificar las dificultades", q:"¿En qué situaciones te cuesta más actuar de acuerdo con {v}?", o:"Piensa en situaciones cotidianas, relaciones, decisiones o momentos de presión en los que te cuesta mantener este valor.", p:"Ver la distancia entre lo que valoras y cómo actúas.",
    ch:["En el trabajo","Con mi pareja","Con mi familia","Con mis amigos","Bajo presión","Cuando estoy cansado","Cuando tengo prisa","En redes sociales","Con dinero de por medio","Cuando nadie me ve"]},
  {t:"Descubrir los obstáculos", q:"¿Qué suele impedirte vivir de acuerdo con {v}?", o:"Fíjate en lo que aparece en esos momentos: miedo, comodidad, inseguridad, impulsividad, opiniones ajenas o falta de confianza.", p:"Reconocer lo que, dentro o fuera de ti, te lo pone difícil.",
    ch:["Miedo","Comodidad","Inseguridad","Impulsividad","Opiniones ajenas","Falta de confianza","Cansancio","Falta de tiempo","Costumbre","Orgullo"]}
];
var VS_PRAC = [
  {t:"Elegir una acción", q:"¿Qué acción concreta puedes realizar hoy para demostrar {v}?", o:"Elige algo pequeño, específico y posible de hacer hoy. Evita las intenciones generales."},
  {t:"Ponerlo en práctica", q:"¿Cómo has puesto en práctica {v} hoy? ¿Qué ocurrió?", o:"Cuenta brevemente qué hiciste, cómo reaccionaron los demás y cómo te sentiste."},
  {t:"Salir de la comodidad", q:"¿Qué has hecho hoy que normalmente evitarías para vivir {v}?", o:"Una pequeña incomodidad aceptada: decir algo que necesitabas expresar, reconocer un error, poner un límite o tomar una decisión difícil."},
  {t:"Llevarlo a las relaciones", q:"¿Con quién has practicado {v} hoy y cómo lo has demostrado?", o:"Piensa en una persona con la que hayas estado y en lo que hiciste para expresar este valor.",
    ch:["Mi pareja","Mi madre","Mi padre","Mis hijos","Un hermano o una hermana","Un amigo o una amiga","Un compañero de trabajo","Mi jefe o mi jefa","Un desconocido","Conmigo mismo"]},
  {t:"Afrontar los obstáculos", q:"¿Qué dificultad encontraste hoy al intentar vivir {v} y cómo la afrontaste?", o:"Nombra el obstáculo y cómo respondiste. Si no lo superaste, piensa qué harías diferente."}
];
var VS_MAX = 3, VS_META = 80;
var VS_RECORDATORIO = "No olvides completar tu práctica diaria de valores. Cada día es una oportunidad para vivir de acuerdo con quien quieres ser.";

/* ---------- Pestañas ---------- */
VD_TABS = [{id:"inicio", label:"Inicio"}, {id:"descripcion", label:"Descripción"}, {id:"actividades", label:"Meditaciones"},
  {id:"test", label:"Test"}, {id:"hoy", label:"Tareas diarias"}, {id:"practicas", label:"Prácticas"}, {id:"evolucion", label:"Evolución"},
  {id:"fichas", label:"Qué significa cada valor"}, {id:"actividad", label:"Registro anterior"}, {id:"resultados", label:"Resultados anteriores"},
  {id:"mapa", label:"Mi mapa"}, {id:"plan", label:"Plan"}, {id:"seguimiento", label:"Seguimiento"}];
VD_ANALISIS = ["fichas", "actividad", "resultados", "mapa", "plan", "seguimiento"];

/* El test de Valores es ahora el de los 40 valores (antes, 5 preguntas generales) */
if(typeof P12_MOD==="object") P12_MOD.valores = {n:"Valores", task:"hoy", test:"test", done:function(){ return vsTests().length>0; }};

/* ---------- Datos ---------- */
function vsM(){ var m = vdMem(); if(!Array.isArray(m.tests)) m.tests = []; if(!Array.isArray(m.trab)) m.trab = []; return m; }
function vsIds(){ return Object.keys(VD_FICHAS); }
function vsTests(){ return vsM().tests.filter(function(t){ return !t.solo; }); }
function vsLast(){ var T = vsTests(); return T.length ? T[T.length-1] : null; }
function vsPrev(){ var T = vsTests(); return T.length>1 ? T[T.length-2] : null; }
function vsTestOf(id){ var T = vsM().tests; for(var i=T.length-1; i>=0; i--) if(T[i].v && T[i].v[id]!=null) return T[i]; return null; }
function vsTrab(id){ return vsM().trab.filter(function(t){ return t.id===id; })[0] || null; }
function vsActivos(){ return vsM().trab.filter(function(t){ return !t.goalAt; }); }
function vsHuecos(){ return Math.max(0, VS_MAX - vsActivos().length); }
function vsFaseOk(t, i){ return String((t.f || {})[i] || '').trim().length >= 3 || ((t.ch || {})[i] || []).length>0; }
function vsFasesHechas(t){ var n = 0; for(var i=0; i<4; i++) if(vsFaseOk(t, i)) n++; return n; }
function vsEnPractica(t){ return !!t.pracAt; }
function vsDias(t){ return Object.keys(t.p || {}).sort(); }
function vsUltima(t){ var d = vsDias(t); return d.length ? t.p[d[d.length-1]] : null; }
function vsPrimera(t){ var d = vsDias(t); return d.length ? t.p[d[0]] : null; }
function vsPromedio(t){ var d = vsDias(t); if(!d.length) return null; return Math.round(d.reduce(function(a, k){ return a + (t.p[k].avg || 0); }, 0) / d.length); }
function vsNombre(id){ return vdName(id); }
function vsQ(q, id){ return q.replace(/\{v\}/g, vsNombre(id).toLowerCase()); }
function vsAvg(a){ var v = a.filter(function(x){ return x!=null && x!==''; }).map(Number); return v.length ? Math.round(v.reduce(function(x, y){ return x+y; }, 0)/v.length) : null; }
function vsTestAvg(t){ var k = Object.keys(t.v || {}); return k.length ? Math.round(k.reduce(function(a, id){ return a + t.v[id]; }, 0)/k.length) : null; }
function vsFecha(iso){ return fzFDate(String(iso || '').slice(0, 10)); }

/* ---------- Piezas comunes ---------- */
function vsBar(p, cls){ return '<span class="vs-bar '+(cls || '')+'" aria-hidden="true"><i style="width:'+Math.max(0, Math.min(100, p||0))+'%"></i></span>'; }
function vsConocer(id){ return '<button type="button" class="vs-link" data-vs="ficha:'+id+'">'+iconSVG('book',13)+'<span>Conocer más</span></button>'; }
function vsChips(name, opts, sel){
  sel = sel || [];
  return '<div class="vs-chips" role="group">'+opts.map(function(o){ var on = sel.indexOf(o)>=0;
    return '<button type="button" class="vs-chip'+(on ? ' is-on' : '')+'" aria-pressed="'+on+'" data-vs-chip="'+esc(name)+'" data-vs-chip-v="'+esc(o)+'">'+esc(o)+'</button>'; }).join('')+'</div>';
}
function vsLineSVG(pts, meta){
  if(!pts.length) return '<p class="sub">Aún no hay datos.</p>';
  var W = 320, H = 120, pad = 10, n = pts.length;
  var xy = pts.map(function(p, i){ return [n===1 ? W/2 : pad + i*(W-pad*2)/(n-1), H - pad - (p.y/100)*(H - pad*2)]; });
  var d = xy.map(function(p, i){ return (i ? 'L' : 'M')+p[0].toFixed(1)+' '+p[1].toFixed(1); }).join(' ');
  var gy = H - pad - (meta/100)*(H - pad*2);
  return '<figure class="vs-chart"><svg viewBox="0 0 '+W+' '+H+'" role="img" aria-label="Evolución: '+pts.map(function(p){ return p.l+' '+p.y+' %'; }).join(', ')+'">'+
    [25,50,75].map(function(g){ var y = H - pad - (g/100)*(H - pad*2); return '<line x1="0" x2="'+W+'" y1="'+y+'" y2="'+y+'" class="vs-grid"/>'; }).join('')+
    (meta ? '<line x1="0" x2="'+W+'" y1="'+gy+'" y2="'+gy+'" class="vs-goal"/><text x="'+(W-2)+'" y="'+(gy-4)+'" text-anchor="end" class="vs-goal-t">'+meta+' %</text>' : '')+
    (n>1 ? '<path d="'+d+' L'+xy[n-1][0]+' '+(H-pad)+' L'+xy[0][0]+' '+(H-pad)+' Z" class="vs-area"/><path d="'+d+'" class="vs-line"/>' : '')+
    xy.map(function(p, i){ return '<circle cx="'+p[0].toFixed(1)+'" cy="'+p[1].toFixed(1)+'" r="'+(i===n-1 ? 4.5 : 3)+'" class="vs-dot'+(i===n-1 ? ' is-last' : '')+'"><title>'+esc(pts[i].l)+': '+pts[i].y+' %</title></circle>'; }).join('')+
    '</svg><figcaption><span>'+esc(pts[0].l)+'</span><span>'+esc(pts[n-1].l)+'</span></figcaption></figure>';
}
function vsRecordatorioHTML(){
  var hoy = fzToday(), pend = vsM().trab.filter(function(t){ return vsEnPractica(t) && !(t.p || {})[hoy]; });
  if(!pend.length) return '';
  return '<section class="card vs-remind">'+iconSVG('bell',18)+'<div><b>'+esc(VS_RECORDATORIO)+'</b><span class="sub">Te falta hoy: '+pend.map(function(t){ return esc(vsNombre(t.id)); }).join(', ')+'.</span></div>'+
    '<button type="button" class="btn primary" data-vs="pracsel:'+pend[0].id+'">Ir a Prácticas</button></section>';
}
function vsPasos(view){
  var P = [["test","Test"],["hoy","Tareas diarias"],["practicas","Prácticas"],["evolucion","Evolución"]];
  return '<ol class="vs-steps" aria-label="Cómo funciona">'+P.map(function(p, i){ return '<li class="'+(p[0]===view ? 'is-cur' : '')+'"><button type="button" data-diario-module-tab="'+p[0]+'"><span>'+(i+1)+'</span>'+p[1]+'</button></li>'; }).join('')+'</ol>';
}

/* ---------- 1 · Test ---------- */
function vsTestFormHTML(){
  var D = state.vsDraft = state.vsDraft || {}, n = Object.keys(D).length, ids = vsIds();
  var h = '<section class="card vs-hero"><span class="fz-stepk">Test de valores · 40 valores</span><h2 class="val-hero-t">¿Cuánto vives hoy cada valor?</h2>'+
    '<p>Mueve cada barra de 0 a 100 % según cuánto te identificas hoy con ese valor: cómo lo vives ahora, no cuánto te gustaría vivirlo. 0 % es «no me identifico»; 100 %, «me identifico plenamente».</p>'+
    '<p class="sub">Si dudas de lo que significa un valor, toca «Conocer más». Te lleva unos 8 minutos.</p>'+
    '<div class="vs-prog"><span id="vs-n">'+n+'</span> de '+ids.length+' respondidos'+vsBar(n*100/ids.length)+'</div></section>';
  VD_CATS.forEach(function(c){
    var L = ids.filter(function(id){ return VD_FICHAS[id].cat===c.id; }); if(!L.length) return;
    h += '<section class="card vs-tcat"><div class="fz-dom">'+c.n+'. '+esc(c.l)+'</div><p class="sub" style="margin-top:0;">'+esc(c.d)+'</p>'+
      L.map(function(id){ var prev = vsTestOf(id);
        return '<div class="vs-ti" id="vs-ti-'+id+'"><div class="vs-ti-h"><b>'+esc(vsNombre(id))+'</b>'+vsConocer(id)+'</div><p class="sub">'+esc(VD_FICHAS[id].obj)+'</p>'+
          tvPctHTML('data-vs-t="'+id+'"', D[id]!=null ? D[id] : null, 'No me identifico', 'Me identifico plenamente', vsNombre(id))+
          (prev ? '<p class="vs-prev">La última vez: '+prev.v[id]+' %</p>' : '')+'</div>'; }).join('')+'</section>';
  });
  h += '<div class="vs-savebar"><p class="vs-err" id="vs-test-err" role="alert"></p>'+
    (vsTests().length ? '<button type="button" class="btn" data-vs="testcancel">Cancelar</button>' : '')+
    '<button type="button" class="btn primary" data-vs="testsave">'+iconSVG('check',15)+'<span>Guardar test</span></button></div>';
  return h;
}
function vsResultadosHTML(){
  var T = vsLast(), P = vsPrev(), ids = Object.keys(T.v).sort(function(a, b){ return T.v[a]-T.v[b]; }), avg = vsTestAvg(T), hue = vsHuecos();
  var h = '<section class="card vs-hero"><span class="fz-stepk">Tus resultados · test del '+esc(vsFecha(T.at))+'</span><h2 class="val-hero-t">Tus valores, de menos a más presentes</h2>'+
    '<p>Arriba están los valores que sientes menos presentes en tu vida: son un buen sitio para empezar a trabajar. Puedes elegir hasta '+VS_MAX+' a la vez.</p>'+
    '<div class="val-hero-stats"><div><b>'+avg+' %</b><span>promedio</span></div><div><b>'+vsTests().length+'</b><span>'+(vsTests().length===1 ? 'test hecho' : 'tests hechos')+'</span></div><div><b>'+hue+'</b><span>'+(hue===1 ? 'hueco libre' : 'huecos libres')+' para trabajar</span></div></div>'+
    '<div class="vs-actions"><button type="button" class="btn primary" data-diario-module-tab="hoy">'+iconSVG('play',14)+'<span>Ir a Tareas diarias</span></button><button type="button" class="btn" data-vs="testnew">'+iconSVG('refresh',14)+'<span>Repetir el test</span></button></div></section>'+
    '<section class="card"><ol class="vs-res">'+ids.map(function(id, i){
      var v = T.v[id], d = P && P.v[id]!=null ? v - P.v[id] : null, t = vsTrab(id);
      return '<li><span class="vs-res-n">'+(i+1)+'</span><div class="vs-res-b"><div class="vs-res-h"><b>'+esc(vsNombre(id))+'</b><span class="vs-res-p">'+v+' %'+
        (d ? ' <em class="'+(d>0 ? 'is-up' : 'is-down')+'">'+(d>0 ? '+' : '')+d+'</em>' : '')+'</span></div>'+vsBar(v)+
        '<div class="vs-res-a">'+vsConocer(id)+(t ? '<span class="vs-tag">'+(t.goalAt ? 'Objetivo alcanzado' : vsEnPractica(t) ? 'En Prácticas' : 'En Tareas diarias')+'</span>' :
          (hue ? '<button type="button" class="vs-link is-strong" data-vs="trabajar:'+id+'">'+iconSVG('plus',13)+'<span>Trabajar este valor</span></button>' : ''))+'</div></div></li>';
    }).join('')+'</ol></section>';
  var all = vsTests();
  h += '<section class="card"><h3>Tus tests</h3><p class="sub">Cada test se guarda aparte; los anteriores nunca se borran.</p>'+
    (all.length>1 ? vsLineSVG(all.map(function(t){ return {l:vsFecha(t.at), y:vsTestAvg(t)}; }), 0) : '')+
    '<ul class="vs-hist">'+all.slice().reverse().map(function(t){ return '<li><span>'+esc(vsFecha(t.at))+'</span><b>'+vsTestAvg(t)+' %</b><span class="sub">promedio de '+Object.keys(t.v).length+' valores</span></li>'; }).join('')+'</ul></section>';
  return h;
}
function vsTestHTML(){ return vsPasos('test') + (state.vsTestOpen || !vsTests().length ? vsTestFormHTML() : vsResultadosHTML()); }

/* ---------- 2 · Tareas diarias (cuatro preguntas) ---------- */
function vsElegirHTML(){
  var T = vsLast(), hue = vsHuecos(); if(!T || !hue) return '';
  var sel = state.vsSel = (state.vsSel || []).filter(function(id){ return !vsTrab(id); });
  var ids = Object.keys(T.v).filter(function(id){ return !vsTrab(id); }).sort(function(a, b){ return T.v[a]-T.v[b]; });
  return '<section class="card vs-pick"><h3>'+(vsM().trab.length ? 'Añade otro valor' : 'Elige de 1 a '+VS_MAX+' valores para trabajar')+'</h3>'+
    '<p class="sub">Ordenados de menos a más presentes según tu último test. Tienes '+hue+(hue===1 ? ' hueco libre' : ' huecos libres')+'.</p>'+
    '<div class="vs-pick-l">'+ids.filter(function(id, i){ return state.vsPickAll || i<10 || sel.indexOf(id)>=0; }).map(function(id){ var on = sel.indexOf(id)>=0;
      return '<button type="button" class="vs-pick-i'+(on ? ' is-on' : '')+'" aria-pressed="'+on+'" data-vs="sel:'+id+'"><span class="vs-pick-c">'+(on ? iconSVG('check',13) : '')+'</span><b>'+esc(vsNombre(id))+'</b><span class="vs-pick-p">'+T.v[id]+' %</span></button>'; }).join('')+'</div>'+
    (ids.length>10 && !state.vsPickAll ? '<button type="button" class="vs-link" data-vs="pickall">Ver los '+ids.length+' valores</button>' : '')+
    '<div class="vs-savebar"><button type="button" class="btn primary" data-vs="empezar"'+(sel.length ? '' : ' disabled')+'>'+iconSVG('play',14)+'<span>'+(sel.length ? 'Empezar con '+sel.length+(sel.length===1 ? ' valor' : ' valores') : 'Elige al menos un valor')+'</span></button></div></section>';
}
function vsFasesHTML(t){
  var n = vsFasesHechas(t), id = t.id;
  return '<section class="card vs-val" id="vs-val-'+id+'"><div class="vs-val-h"><div><span class="fz-stepk">Desde el '+esc(vsFecha(t.start))+'</span><h3>'+esc(vsNombre(id))+'</h3></div>'+vsConocer(id)+'</div>'+
    '<div class="vs-dots" aria-label="'+n+' de 4 preguntas respondidas">'+[0,1,2,3].map(function(i){ return '<i class="'+(vsFaseOk(t, i) ? 'is-ok' : '')+'"></i>'; }).join('')+'<span>'+n+' de 4</span></div>'+
    VS_FASES.map(function(F, i){
      var ok = vsFaseOk(t, i);
      return '<div class="vs-q'+(ok ? ' is-ok' : '')+'"><span class="vs-q-k">Fase '+(i+1)+' · '+esc(F.t)+'</span><b>'+esc(vsQ(F.q, id))+'</b><p class="sub">'+esc(F.o)+'</p>'+
        (F.ch ? vsChips(id+':'+i, F.ch, (t.ch || {})[i]) : '')+
        '<textarea class="fz-input vd-ta" rows="3" data-vs-f="'+id+':'+i+'" maxlength="1500" placeholder="Escribe tu respuesta">'+esc((t.f || {})[i] || '')+'</textarea></div>';
    }).join('')+
    '<p class="vs-note">'+(n<4 ? 'Cuando respondas las cuatro, '+esc(vsNombre(id))+' pasará solo a Prácticas.' : '¡Listo! Ya puedes pasar a Prácticas.')+'</p>'+
    (n===4 ? '<div class="vs-savebar"><button type="button" class="btn primary" data-vs="apractica:'+id+'">'+iconSVG('arrowRight',14)+'<span>Pasar a Prácticas</span></button></div>' : '')+
    '<button type="button" class="vs-link is-danger" data-vs="quitar:'+id+'">Dejar de trabajar este valor</button></section>';
}
function vsHoyHTML(){
  var m = vsM(), enFase = m.trab.filter(function(t){ return !vsEnPractica(t); }), enPrac = m.trab.filter(vsEnPractica);
  var h = vsPasos('hoy') + vsRecordatorioHTML();
  h += '<section class="card vs-hero"><span class="fz-stepk">Conciencia y comprensión</span><h2 class="val-hero-t">Entiende el valor antes de practicarlo</h2>'+
    '<p>Para cada valor que elijas respondes cuatro preguntas: qué significa para ti, cuándo ya lo has vivido, cuándo te cuesta y qué te lo impide. No hace falta hacerlas el mismo día.</p>'+
    '<div class="val-hero-stats"><div><b>'+vsActivos().length+' de '+VS_MAX+'</b><span>valores en trabajo</span></div><div><b>'+enPrac.length+'</b><span>en Prácticas</span></div></div></section>';
  h += enFase.map(vsFasesHTML).join('');
  if(enPrac.length) h += '<section class="card vs-mini"><h3>Ya en Prácticas</h3><div class="vs-pick-l">'+enPrac.map(function(t){ return '<button type="button" class="vs-pick-i" data-vs="pracsel:'+t.id+'"><b>'+esc(vsNombre(t.id))+'</b><span class="vs-pick-p">'+(vsUltima(t) ? vsUltima(t).avg+' %' : 'Sin práctica aún')+'</span>'+iconSVG('chevronRight',14)+'</button>'; }).join('')+'</div></section>';
  h += vsElegirHTML();
  if(!vsHuecos() && !enFase.length) h += '<section class="card"><p class="sub" style="margin:0">Tienes '+VS_MAX+' valores en trabajo. Cuando uno llegue al '+VS_META+' % en Prácticas, se libera un hueco para otro.</p></section>';
  return h;
}

/* ---------- 3 · Prácticas ---------- */
function vsPracHTML(){
  var m = vsM(), L = m.trab.filter(vsEnPractica), h = vsPasos('practicas') + vsRecordatorioHTML();
  if(!L.length) return h + '<section class="card vs-empty"><h3>Aún no hay valores en Prácticas</h3><p class="sub">Un valor llega aquí cuando respondes sus cuatro preguntas en Tareas diarias.</p><button type="button" class="btn primary" data-diario-module-tab="hoy">Ir a Tareas diarias</button></section>';
  var sel = state.vsPracSel && L.some(function(t){ return t.id===state.vsPracSel; }) ? state.vsPracSel : L[0].id, t = vsTrab(sel), hoy = fzToday();
  h += '<div class="vs-seg" role="tablist" aria-label="Valor">'+L.map(function(x){ var on = x.id===sel, ok = !!(x.p || {})[hoy];
    return '<button type="button" role="tab" aria-selected="'+on+'" class="vs-seg-b'+(on ? ' is-on' : '')+'" data-vs="pracsel:'+x.id+'">'+(ok ? iconSVG('check',13) : '')+'<span>'+esc(vsNombre(x.id))+'</span></button>'; }).join('')+'</div>';
  var U = vsUltima(t), P0 = vsPrimera(t), dias = vsDias(t), trans = fzDaysAgo(t.start)+1, test = vsTestOf(t.id);
  h += '<section class="card vs-val"><div class="vs-val-h"><div><span class="fz-stepk">Desde el '+esc(vsFecha(t.start))+'</span><h3>'+esc(vsNombre(t.id))+'</h3></div>'+vsConocer(t.id)+'</div>'+
    (t.goalAt ? '<p class="vs-goal-ok">'+iconSVG('trophy',15)+'<span>Objetivo alcanzado el '+esc(vsFecha(t.goalAt))+'. Se liberó un hueco para otro valor; puedes seguir practicando este.</span></p>' : '')+
    '<div class="vs-kpis"><div><b>'+trans+'</b><span>'+(trans===1 ? 'día' : 'días')+' desde el inicio</span></div><div><b>'+dias.length+'</b><span>'+(dias.length===1 ? 'día practicado' : 'días practicados')+'</span></div>'+
      '<div><b>'+(U ? U.avg+' %' : '—')+'</b><span>última autoevaluación'+(U && P0 && dias.length>1 ? ' ('+(U.avg-P0.avg>=0 ? '+' : '')+(U.avg-P0.avg)+')' : '')+'</span></div>'+
      '<div><b>'+(test ? test.v[t.id]+' %' : '—')+'</b><span>en tu último test</span></div></div>'+
    '<div class="vs-actions"><button type="button" class="btn" data-vs="hist:'+t.id+'">'+iconSVG('chart',14)+'<span>Ver historial</span></button>'+
      '<button type="button" class="btn" data-vs="retest:'+t.id+'">'+iconSVG('refresh',14)+'<span>Repetir el test de este valor</span></button></div>'+
    (state.vsRetest===t.id ? '<div class="vs-retest">'+tvPctHTML('data-vs-rt="'+t.id+'"', null, 'No me identifico', 'Me identifico plenamente', vsNombre(t.id))+
      '<div class="vs-savebar"><button type="button" class="btn" data-vs="retestno">Cancelar</button><button type="button" class="btn primary" data-vs="retestok:'+t.id+'">Guardar</button></div></div>' : '')+
  '</section>';
  var D = state.vsPd && state.vsPd.id===t.id && state.vsPd.date===hoy ? state.vsPd : null, saved = (t.p || {})[hoy];
  if(!D){ D = state.vsPd = {id:t.id, date:hoy, r:saved ? saved.r.slice() : ['','','','',''], s:saved ? saved.s.slice() : [null,null,null,null,null], ch:saved && saved.ch ? saved.ch.slice() : []}; }
  var avg = vsAvg(D.s);
  h += '<section class="card vs-prac"><div class="vs-val-h"><div><span class="fz-stepk">Práctica de hoy · '+esc(vsFecha(hoy))+'</span><h3>'+(saved ? 'Ya la guardaste hoy; puedes cambiarla' : 'Cinco preguntas, cada una con su barra')+'</h3></div>'+
      '<div class="vs-avg" aria-live="polite"><b id="vs-avg">'+(avg!=null ? avg+' %' : '—')+'</b><span>promedio</span></div></div>'+
    '<p class="sub">En cada barra, marca de 0 a 100 % en qué medida cumpliste hoy ese aspecto. Si el promedio llega al '+VS_META+' %, alcanzas el objetivo de este valor.</p>'+
    VS_PRAC.map(function(Q, i){
      return '<div class="vs-q"><span class="vs-q-k">'+(i+1)+' · '+esc(Q.t)+'</span><b>'+esc(vsQ(Q.q, t.id))+'</b><p class="sub">'+esc(Q.o)+'</p>'+
        (Q.ch ? vsChips('pr:'+t.id, Q.ch, D.ch) : '')+
        '<textarea class="fz-input vd-ta" rows="2" data-vs-pr="'+i+'" maxlength="1200" placeholder="Tu respuesta">'+esc(D.r[i] || '')+'</textarea>'+
        tvPctHTML('data-vs-ps="'+i+'"', D.s[i], 'Nada', 'Totalmente', Q.t)+'</div>';
    }).join('')+
    '<div class="vs-savebar"><p class="vs-err" id="vs-prac-err" role="alert"></p><button type="button" class="btn primary" data-vs="pracsave:'+t.id+'">'+iconSVG('check',15)+'<span>'+(saved ? 'Guardar cambios' : 'Guardar la práctica de hoy')+'</span></button></div></section>';
  return h;
}

/* ---------- 4 · Evolución ---------- */
function vsEvoHTML(){
  var m = vsM(), L = m.trab.slice(), h = vsPasos('evolucion');
  var totalDias = {}; L.forEach(function(t){ vsDias(t).forEach(function(d){ totalDias[d] = 1; }); });
  h += '<section class="card vs-hero"><span class="fz-stepk">Seguimiento</span><h2 class="val-hero-t">Cómo evolucionan tus valores</h2>'+
    '<div class="val-hero-stats"><div><b>'+L.length+'</b><span>valores trabajados</span></div><div><b>'+L.filter(function(t){ return t.goalAt; }).length+'</b><span>objetivos alcanzados</span></div>'+
    '<div><b>'+Object.keys(totalDias).length+'</b><span>días con práctica</span></div><div><b>'+vsTests().length+'</b><span>tests completos</span></div></div></section>';
  if(!L.length) return h + '<section class="card vs-empty"><h3>Todavía no hay datos</h3><p class="sub">Haz el test, elige un valor en Tareas diarias y empieza sus prácticas. Aquí verás su gráfica y su historial.</p><button type="button" class="btn primary" data-diario-module-tab="test">Ir al test</button></section>';
  var foc = state.vsEvoSel;
  L.sort(function(a, b){ return (b.id===foc) - (a.id===foc); });
  h += L.map(function(t){
    var d = vsDias(t), prom = vsPromedio(t), U = vsUltima(t), trans = fzDaysAgo(t.start)+1;
    var tests = vsM().tests.filter(function(x){ return x.v && x.v[t.id]!=null; });
    return '<section class="card vs-evo" id="vs-evo-'+t.id+'"><div class="vs-val-h"><div><span class="fz-stepk">'+(t.goalAt ? 'Objetivo alcanzado el '+esc(vsFecha(t.goalAt)) : vsEnPractica(t) ? 'En Prácticas' : 'En Tareas diarias')+'</span><h3>'+esc(vsNombre(t.id))+'</h3></div>'+vsConocer(t.id)+'</div>'+
      '<div class="vs-kpis"><div><b>'+esc(vsFecha(t.start))+'</b><span>inicio</span></div><div><b>'+trans+'</b><span>días transcurridos</span></div><div><b>'+d.length+'</b><span>días practicados</span></div>'+
        '<div><b>'+(prom!=null ? prom+' %' : '—')+'</b><span>promedio</span></div><div><b>'+(U ? U.avg+' %' : '—')+'</b><span>último día</span></div></div>'+
      '<h4 class="vs-h4">Autoevaluación de cada día</h4>'+vsLineSVG(d.map(function(k){ return {l:vsFecha(k), y:t.p[k].avg}; }), VS_META)+
      (tests.length ? '<h4 class="vs-h4">En tus tests</h4><p class="sub">'+tests.map(function(x){ return esc(vsFecha(x.at))+': <b>'+x.v[t.id]+' %</b>'; }).join(' · ')+'</p>' : '')+
      '<details class="vs-det"><summary>Tus cuatro reflexiones</summary>'+VS_FASES.map(function(F, i){ var r = (t.f || {})[i], c = (t.ch || {})[i] || [];
        return (r || c.length) ? '<p><b>'+esc(F.t)+'.</b> '+(c.length ? '<span class="vs-tag">'+c.map(esc).join(', ')+'</span> ' : '')+esc(r || '')+'</p>' : ''; }).join('')+'</details>'+
      (d.length ? '<details class="vs-det"'+(foc===t.id ? ' open' : '')+'><summary>Historial de prácticas ('+d.length+')</summary>'+d.slice().reverse().map(function(k){ var e = t.p[k];
        return '<div class="vs-hday"><div class="vs-hday-h"><b>'+esc(vsFecha(k))+'</b><span>'+e.avg+' %</span></div>'+VS_PRAC.map(function(Q, i){ return (e.r[i] || e.s[i]!=null) ? '<p><b>'+esc(Q.t)+'</b> · '+(e.s[i]!=null ? e.s[i]+' %' : '—')+(e.r[i] ? '<br>'+esc(e.r[i]) : '')+'</p>' : ''; }).join('')+'</div>'; }).join('')+'</details>' : '')+
    '</section>';
  }).join('');
  return h;
}

/* ---------- Inicio y descripción ---------- */
vdInicioCardsHTML = function(){
  var IMG = "dev/Assets/Valores.jpg", T = vsLast(), m = vsM(), enPrac = m.trab.filter(vsEnPractica), hoy = fzToday();
  var hechas = enPrac.filter(function(t){ return (t.p || {})[hoy]; }).length;
  return dccNavCardsHTML([
    {id:"descripcion", title:"Descripción", cover:"Vive tus valores", img:IMG, pos:"30% 50%", bg:"#F2C7B8", meta:"Cómo funciona", pct:null, k:"Paso 1", t:"Entiende el sistema", s:"3 min de lectura", foot:"Empieza aquí si es tu primera vez"},
    {id:"test", title:"Test", cover:"40 valores", img:IMG, pos:"50% 64%", bg:"#DB7891", meta:T ? ("Último: "+vsFecha(T.at)) : "Sin hacer", pct:T ? 100 : 0, k:"Paso 2", t:T ? "Tus resultados" : "Haz tu test", s:"Unos 8 minutos", foot:T ? (vsTestAvg(T)+" % de promedio") : "Lo primero de todo"},
    {id:"hoy", title:"Tareas diarias", cover:"Comprender", img:IMG, pos:"40% 70%", bg:"#C95F7B", meta:m.trab.length ? (m.trab.length+(m.trab.length===1 ? " valor elegido" : " valores elegidos")) : "Elige de 1 a 3 valores", pct:null, k:"Paso 3", t:"Cuatro preguntas por valor", s:"5 min por pregunta", foot:"Después pasa a Prácticas"},
    {id:"practicas", title:"Prácticas", cover:"Actuar", img:IMG, pos:"70% 45%", bg:"#B34F6B", meta:enPrac.length ? (hechas+" de "+enPrac.length+" hoy") : "Aún vacío", pct:enPrac.length ? Math.round(hechas*100/enPrac.length) : 0, k:"Paso 4", t:"Cinco preguntas al día", s:"Con su barra de 0 a 100 %", foot:"Al llegar al 80 % se abre otro hueco"},
    {id:"evolucion", title:"Evolución", cover:"Medir", img:IMG, pos:"50% 85%", bg:"#86304A", meta:"Gráficas e historial", pct:null, k:"Paso 5", t:"Cómo vas avanzando", s:"Por valor", foot:"Se llena con tus prácticas"},
    {id:"actividades", title:"Meditaciones", cover:"Meditación", img:IMG, pos:"60% 40%", bg:"#E9A895", meta:"4 meditaciones guiadas", pct:null, k:"Acompaña", t:VALORES_MEDITACIONES[0].title, s:VALORES_MEDITACIONES.reduce(function(a,g){ return a+g.minutes; },0)+" min en total", foot:"Para cualquier momento"}
  ]);
};
vdInicioHTML = function(){
  var T = vsLast(), m = vsM(), hoy = fzToday(), enFase = m.trab.filter(function(t){ return !vsEnPractica(t); }), pend = m.trab.filter(function(t){ return vsEnPractica(t) && !(t.p || {})[hoy]; });
  var next = !T ? {t:"Empieza por el test", d:"Puntúa de 0 a 100 % cuánto vives hoy cada uno de los 40 valores.", go:"test", b:"Hacer el test"}
    : !m.trab.length ? {t:"Elige los valores que vas a trabajar", d:"De 1 a 3, empezando por los que sientes menos presentes.", go:"hoy", b:"Elegir valores"}
    : enFase.length ? {t:"Responde las preguntas de "+vsNombre(enFase[0].id), d:"Cuatro preguntas para entender el valor antes de practicarlo.", go:"hoy", b:"Seguir"}
    : pend.length ? {t:"Tu práctica de hoy: "+vsNombre(pend[0].id), d:"Cinco preguntas, cada una con su barra de 0 a 100 %.", go:"practicas", b:"Practicar hoy"}
    : {t:"Práctica de hoy completada", d:"Mira cómo evolucionan tus valores.", go:"evolucion", b:"Ver mi evolución"};
  return diarioInicioCarouselHTML(vdInicioCardsHTML(), "valores")+
    '<div class="val-page fz-page vd-page vs-page"><section class="card fz-next"><div class="fz-next-t"><h3>'+esc(next.t)+'</h3><p class="sub">'+esc(next.d)+'</p></div>'+
    '<button type="button" class="btn primary" data-diario-module-tab="'+next.go+'">'+esc(next.b)+'</button></section>'+vsPasos('')+'</div>';
};
vdDescripcionHTML = function(){
  function paso(n, t, d, go){ return '<li class="fz-step"><span class="val-step-n">'+n+'</span><div><b>'+esc(t)+'</b><p class="sub">'+esc(d)+'</p><button type="button" class="fz-link" data-diario-module-tab="'+go+'">Ir a '+esc(t)+' '+iconSVG('chevronRight',13)+'</button></div></li>'; }
  return '<section class="card val-hero"><h2 class="val-hero-t">Del valor que piensas al valor que vives</h2>'+
    '<p>Este módulo te ayuda a ver cómo vives tus valores, a darte cuenta de la distancia entre lo que piensas y lo que haces, y a convertirlos en comportamientos concretos con una práctica diaria.</p>'+
    '<div class="vs-flow"><span>Evaluar</span><span>Comprender</span><span>Reconocer</span><span>Actuar</span><span>Medir</span></div>'+
    '<button type="button" class="btn primary" data-diario-module-tab="'+(vsLast() ? 'hoy' : 'test')+'">'+iconSVG('play',14)+'<span>'+(vsLast() ? 'Seguir' : 'Empezar por el test')+'</span></button></section>'+
    '<section class="card"><h3>Cómo funciona</h3><ol class="fz-steps">'+
      paso(1, "Test", "Puntúas de 0 a 100 % cuánto te identificas hoy con cada uno de los 40 valores. Ves tus resultados de menor a mayor. Puedes repetirlo cuando quieras: cada test se guarda aparte.", "test")+
      paso(2, "Tareas diarias", "Eliges de 1 a 3 valores y respondes cuatro preguntas sobre cada uno: qué significa para ti, cuándo ya lo has vivido, cuándo te cuesta y qué te lo impide.", "hoy")+
      paso(3, "Prácticas", "Cada día, cinco preguntas para llevar el valor a la acción, con una barra de 0 a 100 % en cada una. Si el promedio llega al 80 %, se abre un hueco para otro valor.", "practicas")+
      paso(4, "Evolución", "La gráfica de cada valor, los días practicados, tu promedio y el historial de tus respuestas.", "evolucion")+
      paso(5, "Qué significa cada valor", "La explicación de los 40 valores, en Biblioteca. Desde cualquier valor, toca «Conocer más».", "fichas")+
    '</ol></section>'+
    '<section class="card"><h3>Buenas prácticas</h3><ul class="val-list"><li>El objetivo no es tener todo al 100 %: es acercar lo que haces a lo que valoras.</li><li>Una acción pequeña hecha hoy vale más que una intención grande.</li><li>Llegar al 80 % no borra el valor: sigue en tu historial y puedes seguir practicándolo.</li></ul></section>';
};

/* ---------- Pintar ---------- */
(function(){
  var prev = renderValoresDiario;
  renderValoresDiario = function(){
    var view = vdView();
    if(["test","hoy","practicas","evolucion"].indexOf(view)<0 || !state.valoresDiarioLoaded){ return prev.apply(this, arguments); }
    var body = view==="test" ? vsTestHTML() : view==="practicas" ? vsPracHTML() : view==="evolucion" ? vsEvoHTML() : vsHoyHTML();
    $("#main").innerHTML = vdHeadHTML(view) + '<div class="val-page fz-page vd-page vs-page is-'+view+'">'+body+'</div>';
    wireSubnavDropdowns(); wireDiarioModuleTabs(renderValoresDiario); wireFzDropdown();
    try{ p12Apply("valores"); }catch(e){ console.error(e); }
    if(state.vsScrollTo){ var s = state.vsScrollTo; state.vsScrollTo = null; setTimeout(function(){ var a = document.getElementById(s); if(a) a.scrollIntoView({block:'start'}); }, 60); }
  };
})();
function vsHere(){ return state.activeTab==="diario" && state.diarioSubtab==="valores" && !!document.querySelector('#main .vs-page'); }
function vsRe(){ vdRerender(); }

/* ---------- Acciones ---------- */
document.addEventListener('click', function(e){
  var b = e.target && e.target.closest ? e.target.closest('[data-vs], [data-vs-chip]') : null; if(!b || !document.getElementById('main').contains(b)) return;
  var m = vsM(), hoy = fzToday();
  if(b.hasAttribute('data-vs-chip')){
    var key = b.getAttribute('data-vs-chip'), v = b.getAttribute('data-vs-chip-v'), on = !b.classList.contains('is-on');
    b.classList.toggle('is-on', on); b.setAttribute('aria-pressed', on);
    if(key.indexOf('pr:')===0){ var D = state.vsPd; if(D){ D.ch = D.ch || []; var k = D.ch.indexOf(v); if(on && k<0) D.ch.push(v); if(!on && k>=0) D.ch.splice(k, 1); } return; }
    var p = key.split(':'), t = vsTrab(p[0]); if(!t) return;
    t.ch = t.ch || {}; var arr = t.ch[p[1]] = t.ch[p[1]] || [], j = arr.indexOf(v);
    if(on && j<0) arr.push(v); if(!on && j>=0) arr.splice(j, 1);
    vdPersistSoon(); vsDots(t); return;
  }
  var a = b.getAttribute('data-vs').split(':'), id = a[1];
  switch(a[0]){
    case "ficha": state.vdDefOpen = Object.assign({}, state.vdDefOpen || {}); state.vdDefOpen[id] = true; state.vdQ = ""; state.vdDefScroll = id; vdGo("fichas"); return;
    case "testnew": state.vsTestOpen = true; state.vsDraft = {}; vdGo("test"); return;
    case "testcancel": state.vsTestOpen = false; state.vsDraft = {}; vdGo("test"); return;
    case "testsave":
      var Dr = state.vsDraft || {}, falta = vsIds().filter(function(x){ return Dr[x]==null; });
      if(falta.length){ var er = document.getElementById('vs-test-err'); if(er) er.textContent = 'Te '+(falta.length===1 ? 'falta 1 valor' : 'faltan '+falta.length+' valores')+'. Empieza por '+vsNombre(falta[0])+'.'; var q = document.getElementById('vs-ti-'+falta[0]); if(q) q.scrollIntoView({block:'center', behavior:'smooth'}); return; }
      m.tests.push({at:nowISO(), v:JSON.parse(JSON.stringify(Dr))});
      state.vsDraft = {}; state.vsTestOpen = false; vdPersist(); tvToast("Test guardado. Estos son tus resultados.", "ok"); vdGo("test"); return;
    case "trabajar":
      if(!vsHuecos()){ tvToast("Ya tienes "+VS_MAX+" valores en trabajo.", "warn"); return; }
      if(!vsTrab(id)) m.trab.push({id:id, start:hoy, f:{}, ch:{}, p:{}});
      vdPersist(); state.vsScrollTo = 'vs-val-'+id; tvToast(vsNombre(id)+" añadido a Tareas diarias", "ok"); vdGo("hoy"); return;
    case "pickall": state.vsPickAll = true; vsRe(); return;
    case "sel":
      var S = state.vsSel = state.vsSel || [], i = S.indexOf(id);
      if(i>=0) S.splice(i, 1); else if(S.length < vsHuecos()) S.push(id); else { tvToast("Puedes elegir "+vsHuecos()+(vsHuecos()===1 ? " valor" : " valores")+" como máximo ahora.", "warn"); return; }
      vsRe(); return;
    case "empezar":
      (state.vsSel || []).forEach(function(x){ if(!vsTrab(x) && vsHuecos()) m.trab.push({id:x, start:hoy, f:{}, ch:{}, p:{}}); });
      state.vsSel = []; vdPersist(); tvToast("¡Empezamos! Responde las cuatro preguntas de cada valor.", "ok"); vsRe(); return;
    case "apractica": vsAPractica(vsTrab(id), true); return;
    case "quitar":
      armDangerButton(b, '¿Dejar '+vsNombre(id)+'?', function(){ m.trab = m.trab.filter(function(t){ return t.id!==id; }); vdPersist(); tvToast("Valor quitado", "ok"); vsRe(); }); return;
    case "pracsel": state.vsPracSel = id; state.vsPd = null; vdGo("practicas"); return;
    case "hist": state.vsEvoSel = id; state.vsScrollTo = 'vs-evo-'+id; vdGo("evolucion"); return;
    case "retest": state.vsRetest = id; state.vsRetestV = null; vsRe(); return;
    case "retestno": state.vsRetest = null; vsRe(); return;
    case "retestok":
      if(state.vsRetestV==null){ tvToast("Mueve la barra para indicar tu porcentaje.", "warn"); return; }
      var o = {}; o[id] = state.vsRetestV; m.tests.push({at:nowISO(), solo:id, v:o});
      state.vsRetest = null; vdPersist(); tvToast("Guardado: "+vsNombre(id)+" "+o[id]+" %", "ok"); vsRe(); return;
    case "pracsave":
      var P = state.vsPd, t = vsTrab(id); if(!P || !t) return;
      var r = P.r.map(function(x){ return String(x || '').trim(); }), s = P.s.slice();
      var miss = s.findIndex(function(x){ return x==null; });
      if(miss>=0){ var pe = document.getElementById('vs-prac-err'); if(pe) pe.textContent = 'Marca la barra de la pregunta '+(miss+1)+'.'; var qq = document.querySelectorAll('.vs-prac .vs-q')[miss]; if(qq) qq.scrollIntoView({block:'center', behavior:'smooth'}); return; }
      if(!r[0]){ var pe2 = document.getElementById('vs-prac-err'); if(pe2) pe2.textContent = 'Escribe al menos la acción concreta de hoy (pregunta 1).'; return; }
      var avg = vsAvg(s); t.p = t.p || {}; t.p[hoy] = {r:r, s:s, ch:(P.ch || []).slice(), avg:avg, at:nowISO()};
      var meta = !t.goalAt && avg >= VS_META;
      if(meta) t.goalAt = hoy;
      vdPersist(); state.vsPd = null;
      tvToast(meta ? "¡Objetivo alcanzado en "+vsNombre(id)+"! Se libera un hueco para otro valor." : "Práctica guardada: "+avg+" %", "ok");
      vsRe(); return;
  }
});
function vsDots(t){
  var box = document.getElementById('vs-val-'+t.id); if(!box) return;
  var n = vsFasesHechas(t);
  box.querySelectorAll('.vs-dots i').forEach(function(i, k){ i.classList.toggle('is-ok', vsFaseOk(t, k)); });
  var s = box.querySelector('.vs-dots span'); if(s) s.textContent = n+' de 4';
}
function vsAPractica(t, manual){
  if(!t || t.pracAt || vsFasesHechas(t)<4) return;
  t.pracAt = fzToday(); vdPersist();
  tvToast(vsNombre(t.id)+" pasa a Prácticas. Desde hoy, cinco preguntas al día.", "ok");
  if(manual){ state.vsPracSel = t.id; state.vsPd = null; vdGo("practicas"); } else vsRe();
}
document.addEventListener('input', function(e){
  var el = e.target; if(!el || !el.getAttribute || !vsHere()) return;
  var f = el.getAttribute('data-vs-f'), t, i;
  if(f){ var p = f.split(':'); t = vsTrab(p[0]); if(!t) return; t.f = t.f || {}; t.f[p[1]] = el.value; vdPersistSoon(); vsDots(t); return; }
  var tt = el.getAttribute('data-vs-t');
  if(tt){ var D = state.vsDraft = state.vsDraft || {}; D[tt] = +el.value; var n = document.getElementById('vs-n'); if(n){ var c = Object.keys(D).length; n.textContent = c; var bar = n.parentNode.querySelector('.vs-bar i'); if(bar) bar.style.width = (c*100/vsIds().length)+'%'; } var er = document.getElementById('vs-test-err'); if(er) er.textContent = ''; return; }
  var pr = el.getAttribute('data-vs-pr'); if(pr!=null && state.vsPd){ state.vsPd.r[+pr] = el.value; return; }
  var ps = el.getAttribute('data-vs-ps');
  if(ps!=null && state.vsPd){ state.vsPd.s[+ps] = +el.value; var a = vsAvg(state.vsPd.s), o = document.getElementById('vs-avg'); if(o) o.textContent = a!=null ? a+' %' : '—'; var pe = document.getElementById('vs-prac-err'); if(pe) pe.textContent = ''; return; }
  var rt = el.getAttribute('data-vs-rt'); if(rt){ state.vsRetestV = +el.value; }
}, true);
/* Con un toque (sin arrastrar) también cuenta como respuesta */
document.addEventListener('click', function(e){ var r = e.target; if(r && r.type==="range" && r.closest && r.closest('.vs-page')) r.dispatchEvent(new Event('input', {bubbles:true})); }, true);
/* Al salir de la cuarta respuesta, el valor pasa solo a Prácticas */
document.addEventListener('change', function(e){
  var el = e.target; if(!el || !el.getAttribute || !vsHere()) return;
  var f = el.getAttribute('data-vs-f'); if(!f) return;
  var t = vsTrab(f.split(':')[0]); if(t && vsFasesHechas(t)===4 && !t.pracAt) vsAPractica(t, false);
});
