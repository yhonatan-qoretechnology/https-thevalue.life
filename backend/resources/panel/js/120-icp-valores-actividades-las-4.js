/* ICP › Valores › Actividades: las 4 meditaciones de Valores y las 7 del programa «Vivir mis valores» (IVL_CATALOG). */
var IVL_MED_PHASE = { m1:"Presente", m2:"Personas", m3:"Perspectiva", m4:"Calma", m5:"Integrar", m6:"Gratitud", m7:"Camino" };
var _ivlMeds = null;
function ivlMeds(){
  if(_ivlMeds) return _ivlMeds;
  var list = [];
  (typeof IVL_CATALOG!=="undefined" ? IVL_CATALOG.meditaciones : []).forEach(function(m, i){
    var d = String(m.desc||"").replace(/\.\s*$/, "");
    list.push({ id:"valp_"+m.id, num:VALORES_MEDITACIONES.length+i+1, title:m.n, phase:IVL_MED_PHASE[m.id]||"Descubrir", minutes:parseInt(m.dur,10)||7,
      subtitle:esc(d), para:esc(d.charAt(0).toLowerCase()+d.slice(1)), prepara:esc(m.prep||"un lugar tranquilo y unos minutos sin interrupciones").replace(/\*(.+?)\*/g,"<i>$1</i>"),
      escribe:(m.refl||[]).map(function(q){ return esc(q); }), cierre:"", guion:m.fases||[], video:m.video||null });
  });
  return (_ivlMeds = list);
}
/* ICP › Propósito y Tareas diarias › Propósito › Actividades (David, 2026-11-22): sus 4 meditaciones.
   Títulos de David; guion, preparación y preguntas tomados de las visualizaciones del paquete «Mi propósito». */
var PROPOSITO_MED_DEF = [
  {id:"pp_m1", src:"m3", title:"Descubrir las experiencias que quiero vivir", phase:"Descubrir"},
  {id:"pp_m2", src:"m4", title:"Visualizar la persona en la que quiero convertirme", phase:"Visualizar"},
  {id:"pp_m3", src:"m5", title:"Conectar mi crecimiento con mi propósito", phase:"Conectar"},
  {id:"pp_m4", src:"m7", title:"Integrar mi propósito en mi vida y comenzar a vivirlo", phase:"Integrar"}
];
var _ppMeds = null;
function PROPOSITO_MEDITACIONES(){
  if(_ppMeds) return _ppMeds;
  var byId = {}; (typeof IPP_CATALOG!=="undefined" ? IPP_CATALOG.meditaciones : []).forEach(function(m){ byId[m.id] = m; });
  return (_ppMeds = PROPOSITO_MED_DEF.map(function(d, i){
    var m = byId[d.src] || {}, desc = String(m.desc||"").replace(/\.\s*$/, "");
    return {id:d.id, num:i+1, title:d.title, phase:d.phase, minutes:parseInt(m.dur,10)||6,
      subtitle:esc(desc), para:esc(desc.charAt(0).toLowerCase()+desc.slice(1)), prepara:esc(m.prep||"un lugar tranquilo y unos minutos sin interrupciones"),
      escribe:(m.refl||[]).map(function(q){ return esc(q); }), cierre:"", guion:m.fases||[], video:m.video||null};
  }));
}
function PROPOSITO_MEDITACION_VIDEO(){ var v = {}; PROPOSITO_MEDITACIONES().forEach(function(g){ if(g.video) v[g.id] = g.video; }); return v; }
function ippActividadMeds(){ return PROPOSITO_MEDITACIONES(); }
function ippActividadVideos(){ return PROPOSITO_MEDITACION_VIDEO(); }
function iemActividadMeds(){ return EMOCIONES_MEDITACIONES; } /* David (2026-11-22): las 4 de Tareas diarias › Emociones */
function iemActividadVideos(){ return EMOCIONES_MEDITACION_VIDEO||{}; }
function icfActividadMeds(){ return FORTALEZAS_MEDITACIONES; } /* David (2026-11-22): las 4 de Tareas diarias › Capacidades */
function icfActividadVideos(){ return FORTALEZAS_MEDITACION_VIDEO||{}; }
function ivlActividadMeds(){ return VALORES_MEDITACIONES; } /* David (2026-11-22): solo las 4 de Tareas diarias › Valores */
function ivlActividadVideos(){ var v = {}; Object.keys(VALORES_MEDITACION_VIDEO||{}).forEach(function(k){ v[k] = VALORES_MEDITACION_VIDEO[k]; }); ivlMeds().forEach(function(g){ if(g.video) v[g.id] = g.video; }); return v; }
var MED_ALL_LISTS = function(){ return CREENCIAS_MEDITACIONES.guiones.concat(perdonIcpMeds(), mapaIcpMeds(), gratitudIcpMeds(), abundanciaIcpMeds(), VALORES_MEDITACIONES, FORTALEZAS_MEDITACIONES, EMOCIONES_MEDITACIONES); };
function medById(id){ return MED_ALL_LISTS().filter(function(g){ return g.id===id; })[0] || null; }
function medCount(id){ return (state.icpMeditationCounts[id]||{}).count||0; }
/* Totales: las 4 meditaciones nuevas con su duración real + las prácticas antiguas (5 min cada
   una) que ya estuvieran registradas, para no perder el historial. */
function icpMeditationTotalCount(){
  var sum = 0;
  CREENCIAS_MEDITACIONES.guiones.forEach(function(g){ sum += medCount(g.id); });
  ICP_BELIEF_CATEGORIES_FIXED.forEach(function(c){ sum += (state.icpMeditationCounts[c.id]||{}).count||0; });
  return sum;
}
function icpMeditationTotalMinutes(){
  var min = 0;
  CREENCIAS_MEDITACIONES.guiones.forEach(function(g){ min += medCount(g.id)*g.minutes; });
  ICP_BELIEF_CATEGORIES_FIXED.forEach(function(c){ min += ((state.icpMeditationCounts[c.id]||{}).count||0)*5; });
  return min;
}
function icpCreenciasMeditacionHTML(){
  var M = CREENCIAS_MEDITACIONES;
  var totalMin = M.guiones.reduce(function(s,g){ return s+g.minutes; }, 0);
  var done = icpMeditationTotalCount();
  var isAdmin = typeof tvIsAdmin==="function" ? tvIsAdmin() : false;
  var html = '<section class="card med-hero" style="grid-column:1/-1;">'+
    '<h2 class="med-hero-title">Meditaciones para descubrir tus creencias</h2>'+
    '<p class="med-hero-sub">Cuatro meditaciones guiadas, en este orden: encontrar la frase que crees, ponerla a prueba, conocer la parte de ti que la sostiene y ensayar la creencia nueva.</p>'+
    '<div class="med-hero-stats">'+
      '<span><b>4</b> meditaciones</span><span><b>'+totalMin+'</b> min en total</span>'+
      '<span><b>'+done+'</b> '+(done===1?'sesión':'sesiones')+' hechas</span><span><b>'+esc(fmtHoursMinutes(icpMeditationTotalMinutes()/60))+'</b> practicado</span>'+
    '</div>'+
    '<ul class="med-hero-notes">'+
      '<li>'+iconSVG('edit',14)+'<span>Ten un cuaderno a mano: cada meditación termina con preguntas para escribir. También puedes responderlas aquí.</span></li>'+
      '<li>'+iconSVG('clock',14)+'<span>'+M.notas[0]+'</span></li>'+
      '<li class="is-care">'+iconSVG('heart',14)+'<span>'+M.notas[1]+'</span></li>'+
    '</ul>'+
    (isAdmin ? '<details class="med-admin"><summary>'+iconSVG('info',14)+'<span>Guía para grabar los audios (solo administración)</span></summary><p>'+M.grabar+'</p><p class="sub" style="margin:6px 0 0;">Cuando estén grabados, pon la ruta de cada audio en <code>CREENCIAS_MEDITACION_AUDIO</code> (app.js).</p></details>' : '')+
  '</section>';

  html += '<div class="med-list" style="grid-column:1/-1;">'+M.guiones.map(function(g){
    var cur = state.icpMeditationCounts[g.id] || {count:0};
    var lastDay = cur.lastAt ? toISO(new Date(cur.lastAt)) : null;
    var lastToday = lastDay===todayISO();
    var note = (state.icpMeditationNotes[g.id]||{}).text || "";
    var audio = CREENCIAS_MEDITACION_AUDIO[g.id];
    var openQ = !!(state.medNotesOpen && state.medNotesOpen[g.id]) || !!note;
    return '<article class="card med-card" data-med-card="'+g.id+'">'+
      '<header class="med-card-head">'+
        '<span class="med-num tone-'+(MED_PHASE_TONE[g.phase]||'lav')+'">'+g.num+'</span>'+
        '<div class="med-card-titles">'+
          '<span class="med-phase tone-'+(MED_PHASE_TONE[g.phase]||'lav')+'">'+esc(g.phase)+' · '+g.minutes+' min</span>'+
          '<h3>'+esc(g.title)+'</h3>'+
          '<p class="med-sub">'+g.subtitle+'.</p>'+
        '</div>'+
      '</header>'+
      '<dl class="med-facts"><div><dt>Para qué sirve</dt><dd>'+g.para+'</dd></div><div><dt>Prepara antes</dt><dd>'+g.prepara+'</dd></div></dl>'+
      (audio
        ? '<audio class="med-audio" controls preload="none" src="'+esc(audio)+'"></audio>'
        : '<p class="med-audio-soon">'+iconSVG('play',15)+'<span>El audio está en grabación. Muy pronto podrás escucharla aquí.</span></p>')+
      '<div class="med-actions">'+
        '<button type="button" class="btn primary" data-med-done="'+g.id+'">'+iconSVG('check',14)+'<span>'+(lastToday?'Registrar otra sesión':'Marcar como practicada')+'</span></button>'+
        '<span class="med-count">'+(cur.count ? ('Practicada '+cur.count+' '+(cur.count===1?'vez':'veces')+(lastDay?' · la última, '+esc(lastToday?'hoy':fmtDateLong(lastDay)):'')) : 'Aún no la has practicado')+'</span>'+
      '</div>'+
      '<details class="med-more" data-med-qs="'+g.id+'"'+(openQ?' open':'')+'><summary>'+iconSVG('edit',14)+'<span>Al terminar, escribe</span></summary>'+
        '<ol class="med-qs">'+g.escribe.map(function(q){ return '<li>'+q+'</li>'; }).join('')+'</ol>'+
        '<label class="med-note"><span>Tus respuestas</span><textarea data-med-note="'+g.id+'" rows="5" placeholder="Escribe aquí lo que te salga…">'+esc(note)+'</textarea></label>'+
        '<div class="med-diary"><button type="button" class="btn primary med-diary-btn" data-diary-send data-diary-title="'+esc('Meditación «'+g.title+'»')+'">'+iconSVG('send',14)+'<span>Enviar a mi diario</span></button><span class="med-diary-st" aria-live="polite"></span></div>'+
        '<span class="med-note-st" data-med-note-st="'+g.id+'">'+(note?'Guardado':'')+'</span>'+
        (g.cierre?'<p class="med-cierre">'+g.cierre+'</p>':'')+
      '</details>'+
    '</article>';
  }).join('')+'</div>';
  return html;
}

/* ---- ICP → Creencias → Actividades: las 4 meditaciones con su vídeo ----
   Al elegir una meditación de la lista, su vídeo se carga en el reproductor de arriba y debajo
   aparecen para qué sirve, qué preparar, «Marcar como practicada» y las preguntas para escribir.
   Pon aquí cada vídeo cuando esté listo: una ruta de app/dev/Assets (mp4/webm) o un enlace de
   YouTube o Vimeo. Mientras falte, se muestra «Vídeo en preparación». */
var CREENCIAS_MEDITACION_VIDEO = { frase:null, banquillo:null, parte:null, nueva:null };
function creenciasVideoEmbed(src, title){
  var yt = /(?:youtube\.com\/(?:watch\?v=|embed\/|shorts\/)|youtu\.be\/)([\w-]{6,})/.exec(src||"");
  var vm = /vimeo\.com\/(?:video\/)?(\d+)/.exec(src||"");
  if(yt) return '<iframe src="https://www.youtube-nocookie.com/embed/'+yt[1]+'?rel=0" title="'+esc(title)+'" allow="accelerometer; autoplay; encrypted-media; picture-in-picture; fullscreen" allowfullscreen loading="lazy"></iframe>';
  if(vm) return '<iframe src="https://player.vimeo.com/video/'+vm[1]+'" title="'+esc(title)+'" allow="autoplay; fullscreen; picture-in-picture" allowfullscreen loading="lazy"></iframe>';
  return '<video controls preload="metadata" playsinline src="'+esc(src)+'"></video>';
}
function creenciasActividadesHTML(){ return medActividadesHTML(CREENCIAS_MEDITACIONES.guiones, CREENCIAS_MEDITACION_VIDEO); }
function perdonActividadesHTML(){ return medActividadesHTML(perdonIcpMeds(), perdonIcpMedVideos()); }
/* Reproductor + ficha + lista de meditaciones (diseño de Creencias › Actividades) para cualquier lista. */
function medActividadesHTML(list, videos){
  medLibAutoRegister(list, videos);
  var sel = list.filter(function(g){ return g.id===state.creenciasActividadSel; })[0] || list[0];
  var tone = MED_PHASE_TONE[sel.phase] || 'lav';
  var video = (videos||{})[sel.id];
  var cur = state.icpMeditationCounts[sel.id] || {count:0};
  var lastDay = cur.lastAt ? toISO(new Date(cur.lastAt)) : null, lastToday = lastDay===todayISO();
  var note = (state.icpMeditationNotes[sel.id]||{}).text || "";
  var openQ = !!(state.medNotesOpen && state.medNotesOpen[sel.id]) || !!note;
  var player = '<div class="cra-player">'+(video
      ? creenciasVideoEmbed(video, sel.title)
      : '<div class="cra-soon"><span class="cra-soon-ic">'+iconSVG('play',30)+'</span><b>'+esc(sel.title)+'</b><span>Vídeo en preparación. Muy pronto podrás verlo aquí.</span></div>')+
    '</div>';
  var items = list.map(function(g){
    var on = g.id===sel.id, c = (state.icpMeditationCounts[g.id]||{}).count||0;
    return '<li><button type="button" class="cra-item'+(on?' is-on':'')+'" data-cra-sel="'+g.id+'" aria-pressed="'+on+'">'+
      '<span class="med-num tone-'+(MED_PHASE_TONE[g.phase]||'lav')+'">'+g.num+'</span>'+
      '<span class="cra-item-t"><b>'+esc(g.title)+'</b><small>'+esc(g.phase)+' · '+g.minutes+' min'+(c?' · hecha '+c+' '+(c===1?'vez':'veces'):'')+'</small></span>'+
      '<span class="cra-item-ic">'+iconSVG(on?'play':'chevronRight',15)+'</span>'+
    '</button></li>';
  }).join('');
  return '<div class="cra-page">'+
    '<section class="card cra-main">'+player+
      '<div class="cra-head"><span class="med-phase tone-'+tone+'">'+esc(sel.phase)+' · '+sel.minutes+' min</span><h2>'+sel.num+'. '+esc(sel.title)+'</h2><p class="med-sub">'+sel.subtitle+'.</p></div>'+
      '<dl class="med-facts"><div><dt>Para qué sirve</dt><dd>'+sel.para+'</dd></div><div><dt>Prepara antes</dt><dd>'+sel.prepara+'</dd></div></dl>'+
      '<div class="med-actions">'+
        '<button type="button" class="btn primary" data-med-done="'+sel.id+'">'+iconSVG('check',14)+'<span>'+(lastToday?'Registrar otra sesión':'Marcar como practicada')+'</span></button>'+
        '<span class="med-count">'+(cur.count ? ('Practicada '+cur.count+' '+(cur.count===1?'vez':'veces')+(lastDay?' · la última, '+esc(lastToday?'hoy':fmtDateLong(lastDay)):'')) : 'Aún no la has practicado')+'</span>'+
      '</div>'+
      '<details class="med-more" data-med-qs="'+sel.id+'"'+(openQ?' open':'')+'><summary>'+iconSVG('edit',14)+'<span>Al terminar, escribe</span></summary>'+
        '<ol class="med-qs">'+sel.escribe.map(function(q){ return '<li>'+q+'</li>'; }).join('')+'</ol>'+
        '<label class="med-note"><span>Tus respuestas</span><textarea data-med-note="'+sel.id+'" rows="5" placeholder="Escribe aquí lo que te salga…">'+esc(note)+'</textarea></label>'+
        '<div class="med-diary"><button type="button" class="btn primary med-diary-btn" data-diary-send data-diary-title="'+esc('Meditación «'+sel.title+'»')+'">'+iconSVG('send',14)+'<span>Enviar a mi diario</span></button><span class="med-diary-st" aria-live="polite"></span></div>'+
        '<span class="med-note-st" data-med-note-st="'+sel.id+'">'+(note?'Guardado':'')+'</span>'+
        (sel.cierre?'<p class="med-cierre">'+sel.cierre+'</p>':'')+
      '</details>'+
      ((sel.guion&&sel.guion.length) ? '<details class="med-more"><summary>'+iconSVG('bookOpen',14)+'<span>Guion de la meditación</span></summary><ol class="med-guion">'+sel.guion.map(function(f){ return '<li><b>'+esc(f.t)+'</b>'+(f.s?' <small>'+Math.round(f.s/6)/10+' min</small>':'')+'<p>'+esc(f.txt)+'</p></li>'; }).join('')+'</ol></details>' : '')+
    '</section>'+
    '<aside class="card cra-side"><h3>'+(list.length>1?'Meditaciones':'Meditación')+'</h3><p class="sub">'+(list.length>1?'Hazlas en este orden. Elige una para ver su vídeo.':'Hazla cuando quieras trabajar un perdón. Puedes repetirla tantas veces como necesites.')+'</p><ol class="cra-list">'+items+'</ol>'+
      '<p class="cra-total">'+iconSVG('clock',14)+'<span>'+list.reduce(function(s,g){ return s+g.minutes; },0)+' min en total</span></p></aside>'+
  '</div>';
}
function wireCreenciasActividades(rerender){
  $all('[data-cra-sel]').forEach(function(b){ b.addEventListener('click', function(){
    state.creenciasActividadSel = b.getAttribute('data-cra-sel');
    (rerender || renderCreenciasICP)();
    var p = document.querySelector('.cra-main'); if(p && window.matchMedia && window.matchMedia('(max-width:900px)').matches){ var t = p.getBoundingClientRect().top + window.scrollY - 140; window.scrollTo(0, Math.max(0, t)); }
  }); });
  wireICPCreenciasMeditacion();
}
function medNotesPersist(){
  state.icpMeditationNotesLocalAt = Date.now();
  if(state.db) uDoc("config/icpMeditationNotes").set(stripLocal(state.icpMeditationNotes)).catch(function(e){ console.error("icpMeditationNotes write failed", e); });
}
var medNotesPersistDebounced = debounce(function(){
  medNotesPersist();
  $all('[data-med-note-st]').forEach(function(el){ var id = el.getAttribute('data-med-note-st'); if((state.icpMeditationNotes[id]||{}).text) el.textContent = "Guardado"; });
}, 700);
function wireICPCreenciasMeditacion(){
  $all('[data-med-done]').forEach(function(btn){
    btn.addEventListener('click', function(){ icpMeditationRegister(btn.getAttribute('data-med-done')); });
  });
  $all('[data-med-qs]').forEach(function(d){
    d.addEventListener('toggle', function(){ state.medNotesOpen = state.medNotesOpen||{}; state.medNotesOpen[d.getAttribute('data-med-qs')] = d.open; });
  });
  $all('[data-med-note]').forEach(function(ta){
    ta.addEventListener('input', function(){
      var id = ta.getAttribute('data-med-note');
      state.icpMeditationNotes = Object.assign({}, state.icpMeditationNotes);
      state.icpMeditationNotes[id] = {text: ta.value, updatedAt: nowISO()};
      var st = $('[data-med-note-st="'+id+'"]'); if(st) st.textContent = "Guardando…";
      medNotesPersistDebounced();
    });
  });
}
function icpMeditationRegister(id){
  var obj = Object.assign({}, state.icpMeditationCounts);
  var cur = Object.assign({count:0,lastAt:null}, obj[id]);
  cur.count = (cur.count||0)+1;
  cur.lastAt = new Date().toISOString();
  obj[id] = cur;
  state.icpMeditationCounts = obj;
  if(typeof expAward==="function") try{ var gm = medById(id); expAward("meditacion", id, todayISO(), "Meditación: "+((gm&&gm.title)||""), "meditate"); }catch(x){}
  var patch = {}; patch[id] = cur;
  if(state.db) uDoc("config/icpMeditationCounts").update(patch).catch(function(e){ uDoc("config/icpMeditationCounts").set(obj).catch(function(e2){console.error(e2);}); });
  var g = medById(id);
  if(g && typeof tvToast==="function") tvToast("Sesión registrada: "+g.title+".");
  if(state.activeTab==="icp") renderAll();
  else if(state.activeTab==="meditaciones") renderMeditaciones();
  else if(state.activeTab==="diario" && state.diarioSubtab==="perdon") pdmRerender();
  else if(state.activeTab==="diario" && state.diarioSubtab==="capacidades") fzRerender();
  else if(state.activeTab==="diario" && state.diarioSubtab==="emociones") emRerender();
  else if(state.activeTab==="diario" && state.diarioSubtab==="proposito") ppRerender();
  else if(state.activeTab==="diario" && state.diarioSubtab!=="creencias"){ var y = window.scrollY; renderDiario(); tvScrollNow(y); }
  else renderDiarioCreencias();
}
/* ---- pensamientos negativos ---- */
function icpThoughtRowHTML(t){
  return '<div class="list-item" style="flex-direction:column;align-items:stretch;gap:6px;">'+
    '<div class="row between" style="align-items:center;">'+
      '<span style="font-size:11.5px;color:var(--muted);">'+fmtDateTimeShort(t.datetime)+'</span>'+
      '<button class="btn ghost danger" data-t-del="'+t.id+'">'+iconSVG('close',13)+'</button>'+
    '</div>'+
    '<textarea class="sensitive-text" data-t-edit="'+t.id+'" style="min-height:40px;font-size:13.5px;">'+esc(t.text)+'</textarea>'+
    '<div class="row wrap" style="gap:8px;">'+
      '<span class="status-chip trabajando" style="flex:none;">'+esc(t.category)+'</span>'+
      (t.emotion? '<span class="status-chip si" style="flex:none;">'+esc(t.emotion)+'</span>' : '')+
      '<span style="font-size:11.5px;color:var(--muted);margin-left:auto;">Intensidad '+t.intensity+'/10</span>'+
    '</div>'+
    (t.context? '<p class="sub" style="margin:0;">Contexto: '+esc(t.context)+'</p>' : '')+
    (t.reframe? '<p class="sub" style="margin:0;color:var(--teal);">↻ '+esc(t.reframe)+'</p>' : '')+
  '</div>';
}
function intensityColor(n){
  var colors = ['#22C55E','#4ADE80','#A3E635','#FACC15','#FB923C','#F97316','#EF4444','#DC2626','#B91C1C','#7F1D1D'];
  return colors[Math.max(0,Math.min(9,(n||1)-1))];
}
function icpCaptureComposerDraft(){
  var d = state.icpNewThoughtDraft;
  var textEl = $('#icp-new-t-text'); if(textEl) d.text = textEl.value;
  var ctxEl = $('#icp-new-t-ctx'); if(ctxEl) d.context = ctxEl.value;
  var reframeEl = $('#icp-new-t-reframe'); if(reframeEl) d.reframe = reframeEl.value;
  var beliefEl = $('#icp-new-t-belief'); if(beliefEl) d.beliefId = beliefEl.value;
}
function icpPensamientosHTML(){
  var allCats = state.icpNegCategories;
  var d = state.icpNewThoughtDraft;
  if(!d.category && allCats.length) d.category = allCats[0];
  if(!d.emotion) d.emotion = ICP_EMOTIONS[0];

  var html = '<div class="card icp-composer-card"><h2>¿Qué estás pensando?</h2>'+
    '<textarea id="icp-new-t-text" class="icp-composer-text" placeholder="Escribe exactamente lo que pensaste..." style="min-height:64px;margin-top:10px;">'+esc(d.text||"")+'</textarea>'+
    '<div class="section-title" style="margin-top:14px;">Categoría</div>'+
    '<div class="chip-row">'+allCats.map(function(c){
      return '<button type="button" class="chip-btn cat'+(d.category===c?' active':'')+'" data-chip-cat="'+esc(c)+'">'+esc(c)+'</button>';
    }).join('')+'</div>'+
    '<div class="section-title">Emoción</div>'+
    '<div class="chip-row">'+ICP_EMOTIONS.map(function(e){
      return '<button type="button" class="chip-btn emo'+(d.emotion===e?' active':'')+'" data-chip-emo="'+esc(e)+'">'+esc(e)+'</button>';
    }).join('')+'</div>'+
    '<div class="section-title">Intensidad · '+d.intensity+'/10</div>'+
    '<div class="intensity-scale">'+[1,2,3,4,5,6,7,8,9,10].map(function(n){
      var active = d.intensity===n;
      return '<button type="button" class="intensity-dot'+(active?' active':'')+'" data-intensity="'+n+'" style="'+(active?('background:'+intensityColor(n)+';border-color:'+intensityColor(n)+';'):'')+'">'+n+'</button>';
    }).join('')+'</div>'+
    '<button type="button" class="btn ghost" id="icp-t-details-toggle" style="margin-top:14px;">'+iconSVG('chevronDown',13)+'<span>'+(d.detailsOpen?'Ocultar contexto y reformulación':'Agregar contexto, creencia o reformulación (opcional)')+'</span></button>'+
    (d.detailsOpen ?
      '<div class="stack" style="margin-top:10px;">'+
        '<input type="text" id="icp-new-t-ctx" placeholder="Situación o contexto (opcional)" value="'+esc(d.context||"")+'">'+
        '<select id="icp-new-t-belief"><option value="">Creencia relacionada (opcional)</option>'+state.icpBeliefsList.map(function(b){return '<option value="'+b.id+'"'+(d.beliefId===b.id?' selected':'')+'>'+esc((b.text||"").slice(0,60))+'</option>';}).join('')+'</select>'+
        '<input type="text" id="icp-new-t-reframe" placeholder="Pensamiento alternativo / reformulación (opcional)" value="'+esc(d.reframe||"")+'">'+
      '</div>'
    : '')+
    '<button type="button" class="btn primary" id="icp-new-t-add" style="margin-top:14px;width:100%;">'+iconSVG('plus',14)+'<span>Registrar</span></button>'+
  '</div>';

  var todays = state.icpThoughts.filter(function(t){ return (t.datetime||"").slice(0,10)===state.selectedDate; })
    .sort(function(a,b){ return new Date(b.datetime||0)-new Date(a.datetime||0); });

  html += '<div class="card"><div class="row between" style="align-items:center;"><h2 style="margin:0;">Pensamientos de hoy</h2>'+
    '<button type="button" class="btn ghost" id="pt-go-evolucion" style="font-size:12px;">Ver historial y análisis</button></div>'+
    (todays.length ? '<div class="stack" style="margin-top:8px;">'+todays.map(icpThoughtRowHTML).join('')+'</div>' : '<div class="icp-empty-today"><span class="icp-empty-icon">'+iconSVG('message',22)+'</span><p class="sub" style="margin:8px 0 0;">Todavía no registras pensamientos hoy.</p></div>')+
  '</div>';

  return html;
}
function icpPensamientosCategoriasHTML(){
  var allCats = state.icpNegCategories;
  return '<div class="card"><h2>Gestionar categorías</h2>'+
    '<p class="sub" style="margin:4px 0 12px;">Las mismas categorías que ves al registrar un pensamiento. Edítalas, elimínalas o agrega nuevas.</p>'+
    '<div class="stack" id="icp-cat-manage-list">'+
      allCats.map(function(c,i){
        return '<div class="row" style="gap:8px;"><input type="text" data-negcat-edit="'+i+'" value="'+esc(c)+'" style="flex:1;"><button class="btn ghost danger" data-negcat-del="'+i+'">'+iconSVG('close',13)+'</button></div>';
      }).join('')+
    '</div><div class="add-row" style="margin-top:10px;"><input type="text" id="icp-negcat-new" placeholder="Nueva categoría"><button class="btn" id="icp-negcat-add">+</button></div>'+
  '</div>';
}
function wireICPPensamientosCategorias(){
  function saveCategories(list){
    state.icpNegCategories = list;
    if(state.db) uDoc("config/icpNegCategories").set({list:list}).catch(function(e){console.error(e);});
  }
  $all('[data-negcat-edit]').forEach(function(inp){
    inp.addEventListener('change', function(){
      var i=parseInt(inp.getAttribute('data-negcat-edit'),10);
      var list = state.icpNegCategories.slice();
      list[i]=inp.value.trim()||list[i];
      saveCategories(list);
      renderDiarioPensamientos();
    });
  });
  $all('[data-negcat-del]').forEach(function(btn){
    btn.addEventListener('click', function(){
      armDangerButton(btn, "¿Eliminar? Toca de nuevo", function(){
        var i=parseInt(btn.getAttribute('data-negcat-del'),10);
        var list = state.icpNegCategories.slice();
        list.splice(i,1);
        saveCategories(list);
        renderDiarioPensamientos();
      });
    });
  });
  function addCategory(){
    var inp=$('#icp-negcat-new'); var val=inp.value.trim(); if(!val) return;
    saveCategories(state.icpNegCategories.concat([val]));
    renderDiarioPensamientos();
  }
  var catAddBtn = $('#icp-negcat-add'); if(catAddBtn) catAddBtn.addEventListener('click', addCategory);
  var catNewInp = $('#icp-negcat-new'); if(catNewInp) catNewInp.addEventListener('keydown', function(e){ if(e.key==="Enter") addCategory(); });
}
function wireICPPensamientos(){
  var d = state.icpNewThoughtDraft;
  $all('[data-chip-cat]').forEach(function(btn){
    btn.addEventListener('click', function(){ icpCaptureComposerDraft(); d.category = btn.getAttribute('data-chip-cat'); renderDiarioPensamientos(); });
  });
  $all('[data-chip-emo]').forEach(function(btn){
    btn.addEventListener('click', function(){ icpCaptureComposerDraft(); d.emotion = btn.getAttribute('data-chip-emo'); renderDiarioPensamientos(); });
  });
  $all('[data-intensity]').forEach(function(btn){
    btn.addEventListener('click', function(){ icpCaptureComposerDraft(); d.intensity = parseInt(btn.getAttribute('data-intensity'),10); renderDiarioPensamientos(); });
  });
  var detailsToggle = $('#icp-t-details-toggle');
  if(detailsToggle) detailsToggle.addEventListener('click', function(){ icpCaptureComposerDraft(); d.detailsOpen = !d.detailsOpen; renderDiarioPensamientos(); });

  function addThought(){
    var textInp=$('#icp-new-t-text'); var val=textInp.value.trim(); if(!val) return;
    var ctxEl=$('#icp-new-t-ctx'), beliefEl=$('#icp-new-t-belief'), reframeEl=$('#icp-new-t-reframe');
    var ctx = ctxEl ? ctxEl.value.trim() : (d.context||"").trim();
    var beliefId = beliefEl ? beliefEl.value : (d.beliefId||"");
    var reframe = reframeEl ? reframeEl.value.trim() : (d.reframe||"").trim();
    var cat=d.category, emo=d.emotion, intensity=d.intensity;
    var now=new Date();
    var datetime = toISO(now)+"T"+pad(now.getHours())+":"+pad(now.getMinutes());
    var id = "icpn_"+Date.now()+"_"+Math.floor(Math.random()*999);
    var t = {id:id, text:val, datetime:datetime, category:cat, context:ctx, intensity:intensity, emotion:emo, relatedBeliefId:beliefId, reframe:reframe};
    state.icpThoughts.push(t);
    if(state.db) uColl("icpThoughts").doc(id).set({text:val,datetime:datetime,category:cat,context:ctx,intensity:intensity,emotion:emo,relatedBeliefId:beliefId,reframe:reframe}).catch(function(e){console.error(e);});
    if(typeof gamAward==="function") gamAward("registro_pensamiento_"+id, gamXpValue("registro_pensamiento"), "Pensamiento registrado", "brain");
    state.icpNewThoughtDraft = {category:"", emotion:"", intensity:5, text:"", context:"", beliefId:"", reframe:"", detailsOpen:false};
    renderDiarioPensamientos();
  }
  var addBtn = $('#icp-new-t-add'); if(addBtn) addBtn.addEventListener('click', addThought);

  var goEvolBtn = $('#pt-go-evolucion'); if(goEvolBtn) goEvolBtn.addEventListener('click', function(){ state.activeTab="evolucion"; state.gamSubtab="interior"; renderAll(); });

  $all('[data-t-edit]').forEach(function(ta){
    ta.addEventListener('input', debounce(function(){
      var id=ta.getAttribute('data-t-edit');
      var t=state.icpThoughts.find(function(x){return x.id===id;});
      if(!t) return;
      t.text=ta.value;
      if(state.db) uColl("icpThoughts").doc(id).update({text:ta.value}).catch(function(e){ uColl("icpThoughts").doc(id).set(t); });
    },500));
  });
  $all('[data-t-del]').forEach(function(btn){
    btn.addEventListener('click', function(){
      armDangerButton(btn, "¿Eliminar? Toca de nuevo", function(){
        icpCaptureComposerDraft();
        var id=btn.getAttribute('data-t-del');
        state.icpThoughts = state.icpThoughts.filter(function(x){return x.id!==id;});
        if(state.db) uColl("icpThoughts").doc(id).delete().catch(function(e){console.error(e);});
        renderDiarioPensamientos();
      });
    });
  });
}

/* ================= Mapa de Vida ================= */
var MAPA_VIDA_RECURSOS = [
  {id:"registrar", label:"Registrar", icon:"edit", color:"#A98BE0"},
  {id:"linea", label:"Línea de vida", icon:"activity", color:"#D3C5F1"},
  {id:"aprendizajes", label:"Aprendizajes", icon:"book", color:"#8E6AD6"},
  {id:"recuerdos", label:"Recuerdos", icon:"users", color:"#7CA9D6"},
  {id:"consolidado", label:"Consolidado", icon:"download", color:"#6A47B8"}
];
/* Categorías (nov. 2026): a qué se relaciona cada experiencia. Cada categoría es una línea
   independiente en la Línea de vida. Las propias (p. ej. «Mamá») viven en config/mapaVidaCategorias. */
var MV_CATS_BASE = [
  {id:"familia", label:"Familia", color:"#E07A5F"},
  {id:"pareja", label:"Pareja", color:"#D6547A"},
  {id:"amistades", label:"Amistades", color:"#F2A541"},
  {id:"dinero", label:"Dinero", color:"#2A9D8F"},
  {id:"trabajo", label:"Trabajo", color:"#3D5A80"},
  {id:"estudios", label:"Estudios", color:"#6A4C93"},
  {id:"salud", label:"Salud", color:"#43AA8B"},
  {id:"personal", label:"Crecimiento personal", color:"#8E6AD6"},
  {id:"espiritualidad", label:"Espiritualidad", color:"#B5838D"},
  {id:"ocio", label:"Ocio y viajes", color:"#4EA8DE"},
  {id:"hogar", label:"Hogar", color:"#9C6644"}
];
var MV_CAT_EXTRA_COLORS = ["#EF476F","#118AB2","#E9A300","#06A77D","#8338EC","#FB5607","#3A86FF","#C9184A","#5F0F40","#0F4C5C"];
var MV_CAT_NONE = {id:"_none", label:"Sin categoría", color:"#9A9AA5"};
var MV_MESES = ["Enero","Febrero","Marzo","Abril","Mayo","Junio","Julio","Agosto","Septiembre","Octubre","Noviembre","Diciembre"];
var MV_MESES_C = ["ene","feb","mar","abr","may","jun","jul","ago","sep","oct","nov","dic"];
function mvCustomCats(){ return (state.mapaVidaCats && Array.isArray(state.mapaVidaCats.list)) ? state.mapaVidaCats.list : []; }
function mvCats(){ return MV_CATS_BASE.concat(mvCustomCats()); }
function mvCatById(id){
  if(!id || id==="_none") return MV_CAT_NONE;
  return mvCats().find(function(c){ return c.id===id; }) || {id:id, label:"Otra", color:"#9A9AA5"};
}
function mvAddCat(label){
  label = String(label||"").replace(/\s+/g," ").trim().slice(0,40); if(!label) return null;
  var ex = mvCats().find(function(c){ return c.label.toLowerCase()===label.toLowerCase(); }); if(ex) return ex;
  var list = mvCustomCats().slice();
  var c = {id:"u"+Date.now().toString(36)+Math.random().toString(36).slice(2,5), label:label, color:MV_CAT_EXTRA_COLORS[list.length % MV_CAT_EXTRA_COLORS.length]};
  list.push(c);
  state.mapaVidaCats = {list:list}; state.mapaVidaCatsLocalAt = Date.now();
  if(state.db) uDoc("config/mapaVidaCategorias").set({list:list}).catch(function(e){ console.error("mapaVidaCategorias write failed", e); });
  return c;
}
function mvDelCat(id){
  var list = mvCustomCats().filter(function(c){ return c.id!==id; });
  state.mapaVidaCats = {list:list}; state.mapaVidaCatsLocalAt = Date.now();
  if(state.db) uDoc("config/mapaVidaCategorias").set({list:list}).catch(function(e){ console.error("mapaVidaCategorias write failed", e); });
}
function mvCatOptionsHTML(sel){
  return '<option value="">Elige a qué se relaciona…</option>'+mvCats().map(function(c){ return '<option value="'+esc(c.id)+'"'+(sel===c.id?' selected':'')+'>'+esc(c.label)+'</option>'; }).join('')+
    '<option value="__new">+ Añadir otra categoría…</option>';
}
/* Mes de inicio (opcional) y meses que duró: cada mes es un punto más de la línea. */
function mvT0(it){
  var a = parseInt(it.anio,10); if(!a) return null;
  var m = parseInt(it.mes,10);
  return a + ((m>=1 && m<=12) ? (m-1) : 0)/12;
}
function mvMonthLabel(anio, mes, i){
  var a = parseInt(anio,10); if(!a) return '';
  var m0 = (parseInt(mes,10)>=1 ? parseInt(mes,10)-1 : 0) + i;
  return MV_MESES_C[m0 % 12]+' '+(a + Math.floor(m0/12));
}
var MAPA_VIDA_NIVEL_LABEL = {1:"Leve",2:"Moderado",3:"Significativo",4:"Profundo",5:"Transformador"};
var MAPA_VIDA_NIVEL_DESC = {1:"Una experiencia menor, casi anecdótica.",2:"Dejó huella, sin cambiar gran cosa.",3:"Marcó una diferencia real en cómo piensas o actúas.",4:"Cambió algo importante en ti.",5:"Te transformó de forma profunda y duradera."};
var MAPA_VIDA_EMOCIONES = ["Alegría","Gratitud","Orgullo","Amor","Calma","Entusiasmo","Esperanza","Alivio","Nostalgia","Sorpresa","Tristeza","Miedo","Ira","Culpa","Vergüenza","Ansiedad","Soledad","Confusión","Decepción","Frustración"];
/* Nivel de alegría-dolor: escala entera de -5 a +5 para "¿Cómo te sentiste?" — null significa
   que el usuario nunca llegó a elegir un valor (distinto de 0 = Neutral, que sí es una
   respuesta válida), así "Mi vida emocional" nunca inventa puntos para experiencias sin este
   dato. */
var MAPA_VIDA_JOY_LABEL = {
  5:"Máxima alegría, felicidad y plenitud.", 4:"Mucha alegría.", 3:"Muy bien.", 2:"Bien.", 1:"Ligeramente bien.",
  0:"Neutral.",
  "-1":"Ligeramente mal.", "-2":"Mal.", "-3":"Muy mal.", "-4":"Mucho dolor.", "-5":"Máximo dolor o sufrimiento."
};
/* Agrupación puramente visual de VALUES para el formulario de Mapa de Vida — no cambia el
   dato guardado (sigue siendo el texto exacto de VALUES), solo cómo se presentan los 24
   valores para que no se vean como una lista interminable de botones. */
var MAPA_VIDA_VALOR_GROUPS = [
  {label:"Carácter y disciplina", items:["Autoconciencia","Disciplina","Coraje","Resiliencia","Integridad","Sabiduría"]},
  {label:"Corazón y relaciones", items:["Amor","Amor propio","Conexión y relaciones","Compasión","Generosidad","Autenticidad"]},
  {label:"Mentalidad y propósito", items:["Mentalidad de abundancia","Claridad de propósito","Creatividad","Libertad","Poder personal","Trascendencia"]},
  {label:"Bienestar y presencia", items:["Gratitud","Salud y vitalidad","Paciencia","Presencia (mindfulness)","Plenitud","Paz interior"]}
];
function mapaVidaAgeAt(anio){
  var bd = state.settings.profile.birthDate;
  if(!bd || !anio) return null;
  var birthYear = parseInt(String(bd).slice(0,4),10);
  if(isNaN(birthYear)) return null;
  var edad = anio - birthYear;
  return (edad>=0 && edad<=130) ? edad : null;
}
function mapaVidaEtapaFor(edad){
  if(edad==null) return "Sin clasificar";
  if(edad<=11) return "Infancia";
  if(edad<=17) return "Adolescencia";
  if(edad<=29) return "Juventud";
  return "Adultez";
}
function mapaVidaSorted(){
  return state.mapaVidaItems.slice().sort(function(a,b){ return (a.anio||0)-(b.anio||0); });
}
function mapaVidaPersist(id, data){
  if(!state.db) return;
  uColl("mapaVidaItems").doc(id).set(stripLocal(data)).catch(function(e){ console.error("mapaVidaItems write failed",e); });
}
function mapaVidaAddItem(obj){
  var id = cid("mv");
  var data = Object.assign({ nombre:"", anio:null, descripcion:"", aprendizaje:"", aprendizajePorque:"", nivel:3, sentimientoHoy:"", valores:[], emociones:[], influencia:"", nivelAlegriaDolor:null,
    fuente:"propio", personaAportante:null, createdAt: nowISO() }, obj, {id:id, _localUpdatedAt:Date.now()});
  state.mapaVidaItems.push(data);
  mapaVidaPersist(id, data);
  if(typeof gamAward==="function") gamAward("registro_mapavida_"+id, gamXpValue("registro_mapavida"), "Momento registrado en tu Mapa de Vida", "globe");
  return data;
}
function mapaVidaUpdateItem(id, patch){
  var item = state.mapaVidaItems.find(function(x){return x.id===id;});
  if(!item) return;
  Object.assign(item, patch);
  item._localUpdatedAt = Date.now();
  mapaVidaPersist(id, item);
}
function mapaVidaDeleteItem(id){
  state.mapaVidaItems = state.mapaVidaItems.filter(function(x){return x.id!==id;});
  if(state.db) uColl("mapaVidaItems").doc(id).delete().catch(function(e){console.error(e);});
}
/* ---- Recuerdos de familiares y amigos (colección compartida mapaVidaContribuciones) ---- */
function mapaVidaMyPendingContribs(){
  var me = myUid();
  return state.mapaVidaContribuciones.filter(function(c){ return c.forUid===me && c.status==="pendiente"; });
}
function mapaVidaMySentContribs(){
  var me = myUid();
  return state.mapaVidaContribuciones.filter(function(c){ return c.fromUid===me; });
}
function mapaVidaRequestContribution(toUid, toName){
  communitySendDm(toUid, "¿Me ayudas aportando un recuerdo para mi Mapa de Vida? Puedes escribirlo en ICP → Mapa de tu vida → Recursos → Recuerdos.");
}
function mapaVidaSubmitContribution(forUid, forName, nombre, texto){
  var me = myUid(); if(!me || !forUid || !texto.trim()) return;
  var id = cid("mvc");
  var data = { id:id, forUid:forUid, forName:forName, fromUid:me, fromName: state.me.name||"Alguien", nombre:nombre, texto:texto.trim(), status:"pendiente", createdAt: nowISO() };
  state.mapaVidaContribuciones.push(data);
  if(state.db) state.db.collection("mapaVidaContribuciones").doc(id).set(stripLocal(data)).catch(function(e){console.error(e);});
}

function mapaVidaRejectContribution(id){
  var c = state.mapaVidaContribuciones.find(function(x){return x.id===id;});
  if(!c) return;
  c.status = "rechazado";
  if(state.db) state.db.collection("mapaVidaContribuciones").doc(id).update({status:"rechazado"}).catch(function(e){console.error(e);});
}
function mapaVidaChipsHTML(options, selected, toggleAttr){
  selected = selected||[];
  return '<div class="mv-chips">'+options.map(function(v){
    var on = selected.indexOf(v)>=0;
    return '<button type="button" class="mv-chip'+(on?' active':'')+'" data-'+toggleAttr+'="'+esc(v)+'">'+(on?iconSVG('check',11):'')+'<span>'+esc(v)+'</span></button>';
  }).join('')+'</div>';
}
function mvFieldHTML(label, inputHTML, extraClass){
  return '<label class="mv-field'+(extraClass?(' '+extraClass):'')+'"><span class="mv-field-label">'+esc(label)+'</span>'+inputHTML+'</label>';
}
/* ---- Registrar (v2, nov. 2026): evento repetido con varias fechas, aprendizaje positivo o
   negativo, «Cómo recuerdas esa experiencia» obligatorio (de -5 a +5: con él se dibuja la línea
   de vida), «Cómo me hace sentir hoy» en su propio bloque y botón de guardar siempre visible. */
function mvAprendizajeTipo(it){
  if(it && (it.aprendizajeTipo==="positivo" || it.aprendizajeTipo==="negativo")) return it.aprendizajeTipo;
  var m = /^\s*(positivo|negativo)\b/i.exec((it && it.aprendizaje) || "");
  return m ? m[1].toLowerCase() : null;
}
/* Texto del aprendizaje sin el «Positivo…»/«Negativo…» que algunos escribían al principio. */
function mvAprendizajeTexto(it){
  var t = String((it && it.aprendizaje) || "").trim();
  if(!(it && it.aprendizajeTipo) || /^\s*(positivo|negativo)\b/i.test(t)) t = t.replace(/^\s*(positivo|negativo)\b[\s:,.\-–—]*/i, "");
  return t ? t.charAt(0).toUpperCase()+t.slice(1) : "";
}
function mvJoyNum(v){
  if(v===null || v===undefined || v==="") return null;
  var n = Number(v);
  return (isNaN(n) || n<-5 || n>5) ? null : Math.round(n);
}
function mvJoyStr(n){ return (n>0?'+':'')+n; }
/* Un punto de la línea por cada vez que se vivió: la principal (año + cómo la recuerdas) y, si se
   repitió, cada fecha añadida con su propio nivel. */
function mvItemPoints(it){
  var pts = [];
  var a0 = parseInt(it.anio,10), n0 = mvJoyNum(it.nivelAlegriaDolor), t0 = mvT0(it), cat = it.categoria || "_none";
  if(a0 && n0!==null) pts.push({anio:a0, t:t0, nivel:n0, it:it, vez:1, mes:1, sentimiento:"", cat:cat});
  var dur = parseInt(it.duracionMeses,10);
  if(a0 && dur>1 && Array.isArray(it.meses)) for(var k=1; k<dur; k++){
    var nk = mvJoyNum(it.meses[k]); if(nk===null) continue;
    var tk = t0 + k/12;
    pts.push({anio:Math.floor(tk+1e-6), t:tk, nivel:nk, it:it, vez:1, mes:k+1, sentimiento:"", cat:cat});
  }
  if(it.repetido && Array.isArray(it.repeticiones)) it.repeticiones.forEach(function(r, i){
    var a = parseInt(r.anio,10), n = mvJoyNum(r.nivelAlegriaDolor);
    if(a && n!==null) pts.push({anio:a, t:a, nivel:n, it:it, vez:i+2, mes:1, sentimiento:r.sentimiento||"", cat:cat});
  });
  return pts;
}
function mvAllPoints(items){
  var pts = [];
  (items || state.mapaVidaItems).forEach(function(it){ pts = pts.concat(mvItemPoints(it)); });
  return pts.sort(function(a,b){ return ((a.t!=null?a.t:a.anio)-(b.t!=null?b.t:b.anio)) || String(a.it.createdAt||"").localeCompare(String(b.it.createdAt||"")) || (a.vez-b.vez); });
}
function mvJoyScaleHTML(val, attrFn, compact, label){
  return '<div class="mv-joy-track'+(compact?' is-compact':'')+'" role="radiogroup" aria-label="'+esc(label||'Nivel de alegría o dolor')+'">'+[-5,-4,-3,-2,-1,0,1,2,3,4,5].map(function(n){
    var sign = n<0 ? 'neg' : (n>0 ? 'pos' : 'zero'), on = val===n;
    return '<button type="button" class="mv-joy-dot'+(on?' active':'')+'" role="radio" aria-checked="'+on+'" data-sign="'+sign+'" data-level="'+Math.abs(n)+'" '+attrFn(n)+' title="'+mvJoyStr(n)+' — '+esc(MAPA_VIDA_JOY_LABEL[String(n)])+'">'+mvJoyStr(n)+'</button>';
  }).join('')+'</div>';
}
function mapaVidaDraftDefault(){
  return {nombre:"",anio:"",descripcion:"",aprendizaje:"",aprendizajeTipo:null,aprendizajePorque:"",nivel:3,sentimientoHoy:"",valores:[],emociones:[],influencia:"",nivelAlegriaDolor:null,
    repetido:false, repeticiones:[], fuente:null, personaAportante:null, contribId:null, categoria:"", mes:"", duracionMeses:0, meses:[]};
}
/* El formulario "Registrar"/"Editar" siempre lee y escribe sobre este draft, nunca
   directamente sobre el item guardado — así, si un re-render cae a mitad de edición
   (p.ej. el refresco automático de datos cada 15s), la pantalla se reconstruye desde lo
   último escrito en vez de perderlo. */
function mapaVidaEnsureDraft(){
  var key = state.mapaVidaEditingId || "__new__";
  if(!state.mapaVidaFormDraft || state.mapaVidaFormDraftKey!==key){
    var e = state.mapaVidaEditingId ? state.mapaVidaItems.find(function(x){return x.id===state.mapaVidaEditingId;}) : null;
    state.mapaVidaFormDraft = e ? {
      nombre:e.nombre||"", anio:e.anio||"", descripcion:e.descripcion||"", aprendizaje:e.aprendizaje||"", aprendizajeTipo:mvAprendizajeTipo(e),
      aprendizajePorque:e.aprendizajePorque||"", nivel:e.nivel||3, sentimientoHoy:e.sentimientoHoy||"",
      valores:(e.valores||[]).slice(), emociones:(e.emociones||[]).slice(), influencia:e.influencia||"",
      nivelAlegriaDolor: mvJoyNum(e.nivelAlegriaDolor),
      repetido: !!e.repetido && Array.isArray(e.repeticiones) && e.repeticiones.length>0,
      repeticiones: (e.repeticiones||[]).map(function(r){ return {anio:r.anio||"", nivelAlegriaDolor:mvJoyNum(r.nivelAlegriaDolor), sentimiento:r.sentimiento||""}; }),
      fuente:e.fuente||null, personaAportante:e.personaAportante||null, contribId:null,
      categoria:e.categoria||"", mes:e.mes||"", duracionMeses:(parseInt(e.duracionMeses,10)>1 ? parseInt(e.duracionMeses,10) : 0),
      meses:(e.meses||[]).map(function(n){ return mvJoyNum(n); })
    } : mapaVidaDraftDefault();
    state.mapaVidaFormDraftKey = key;
  }
  return state.mapaVidaFormDraft;
}
function mapaVidaClearDraft(){
  state.mapaVidaFormDraft = null;
  state.mapaVidaFormDraftKey = null;
  state.mvTriedSave = false;
}
function mvFormMissing(d){
  var miss = [];
  if(!String(d.nombre||"").trim()) miss.push("el nombre");
  if(mvJoyNum(d.nivelAlegriaDolor)===null) miss.push("cómo la recuerdas");
  return miss;
}
function mvValidate(d){
  var thisYear = new Date().getFullYear();
  var anioRaw = String(d.anio||"").trim(), anio = anioRaw ? parseInt(anioRaw,10) : null;
  if(!String(d.nombre||"").trim()) return {msg:"Escribe el nombre de la experiencia.", block:"mv-b1", focus:"#mv-nombre"};
  if(anioRaw && (isNaN(anio) || anio<1900 || anio>thisYear)) return {msg:"El año no parece válido.", block:"mv-b1", focus:"#mv-anio"};
  if(mvJoyNum(d.nivelAlegriaDolor)===null) return {msg:"Elige cómo recuerdas la experiencia, de -5 a +5. Es obligatorio.", block:"mv-b4"};
  if(d.repetido){
    for(var i=0;i<(d.repeticiones||[]).length;i++){
      var r = d.repeticiones[i];
      var ra = String(r.anio||"").trim(), rn = mvJoyNum(r.nivelAlegriaDolor), rs = String(r.sentimiento||"").trim();
      if(!ra && rn===null && !rs) continue;
      var rai = parseInt(ra,10);
      if(!ra || isNaN(rai) || rai<1900 || rai>thisYear) return {msg:"En la "+(i+2)+".ª vez falta el año o no es válido.", block:"mv-b1", focus:'[data-mv-rep-anio="'+i+'"]'};
      if(rn===null) return {msg:"En la "+(i+2)+".ª vez elige cómo la recuerdas (de -5 a +5).", block:"mv-b1"};
    }
  }
  return null;
}
function mvSaveStatusText(d){
  var miss = mvFormMissing(d);
  return miss.length ? ('Para guardar falta '+miss.join(' y ')+'.') : 'Lista para guardar. Lo demás puedes completarlo después.';
}
function mvDuracionHTML(it, joyVal){
  var dur = parseInt(it.duracionMeses,10) > 1 ? parseInt(it.duracionMeses,10) : 0;
  var html = '<label class="mv-check"><input type="checkbox" id="mv-dura"'+(dur?' checked':'')+'>'+
    '<span class="mv-check-box" aria-hidden="true">'+iconSVG('check',12)+'</span>'+
    '<span class="mv-check-text"><b>Duró varios meses</b><span>Si se alargó en el tiempo, di cuántos meses duró y cómo te sentiste en cada uno. Por ejemplo: ganaste 10.000.000 y en 6 meses los perdiste.</span></span>'+
  '</label>';
  if(!dur) return html;
  var meses = it.meses || [];
  html += '<div class="mv-months">'+
    '<div class="mv-months-top"><label class="mv-months-n"><span class="mv-field-label">¿Cuántos meses duró?</span><input type="number" inputmode="numeric" id="mv-dura-n" min="2" max="60" value="'+dur+'"></label>'+
      '<p class="mv-field-help" style="margin:0;">El mes 1 es el nivel que elegiste arriba. Marca cómo te sentiste cada mes siguiente; los que dejes vacíos no se dibujan.</p></div>';
  for(var i=0; i<dur; i++){
    var v = i===0 ? joyVal : mvJoyNum(meses[i]);
    var lab = mvMonthLabel(it.anio, it.mes, i);
    html += '<div class="mv-month"><span class="mv-month-lab"><b>Mes '+(i+1)+'</b>'+(lab?'<span>'+esc(lab)+'</span>':'')+'</span>'+
      mvJoyScaleHTML(v, (function(idx){ return function(n){ return idx===0 ? 'data-mv-joy-select="'+n+'"' : 'data-mv-mes-joy="'+idx+':'+n+'"'; }; })(i), true, 'Cómo te sentiste el mes '+(i+1))+
    '</div>';
  }
  return html + '</div>';
}
function mvBlockHead(n, title, sub){
  return '<div class="mv-block-head"><span class="mv-block-num">'+n+'</span><div><h2 class="mv-block-title">'+title+'</h2><p class="mv-block-sub">'+sub+'</p></div></div>';
}
function mapaVidaFormHTML(){
  var editing = state.mapaVidaEditingId ? state.mapaVidaItems.find(function(x){return x.id===state.mapaVidaEditingId;}) : null;
  var it = mapaVidaEnsureDraft();
  var edad = it.anio ? mapaVidaAgeAt(parseInt(it.anio,10)) : null;
  var hasBirthDate = !!(state.settings.profile && state.settings.profile.birthDate);
  var nivel = it.nivel||3;
  var joyVal = mvJoyNum(it.nivelAlegriaDolor);
  var tried = !!state.mvTriedSave;
  var steps = [
    {n:1, label:"Identifica", done:!!String(it.nombre||"").trim(), req:true},
    {n:2, label:"Revive el momento", done:!!(String(it.descripcion||"").trim() || String(it.aprendizaje||"").trim())},
    {n:3, label:"Nivel", done:true},
    {n:4, label:"Cómo la recuerdas", done:joyVal!==null, req:true},
    {n:5, label:"Cómo te sientes hoy", done:!!(String(it.sentimientoHoy||"").trim() || (it.emociones||[]).length)},
    {n:6, label:"Valores", done:(it.valores||[]).length>0}
  ];
  var rail = '<nav class="mv-rail" aria-label="Pasos del registro">'+steps.map(function(s){
    return '<button type="button" class="mv-rail-step'+(s.done?' is-done':'')+'" data-mv-goto="mv-b'+s.n+'">'+
      '<span class="mv-rail-step-num">'+(s.done?iconSVG('check',10):s.n)+'</span>'+esc(s.label)+(s.req?'<span class="mv-req" aria-label="obligatorio">*</span>':'')+'</button>';
  }).join('')+'</nav>';

  var aportado = (editing && editing.fuente==="aportado") ? (editing.personaAportante||"alguien") : (it.contribId ? (it.personaAportante||"alguien") : null);
  var head = '<div class="mv-form-head"><h1 class="mv-form-title">'+(editing?'Editar experiencia':'Nueva experiencia')+'</h1>'+
    '<p class="mv-form-sub">'+(editing?'Afina los detalles de esta experiencia.':'Construye tu historia, bloque a bloque.')+'</p>'+
    '<p class="mv-form-tip">'+iconSVG('info',14)+'<span>No tienes que rellenarla toda al detalle: puedes ir paso a paso y completarla otro día. Solo son obligatorios el nombre y cómo recuerdas la experiencia.</span></p>'+
    (aportado ? '<p class="mv-form-tip is-aportado">'+iconSVG('users',14)+'<span>Recuerdo aportado por <b>'+esc(aportado)+'</b>. Revísalo y complétalo a tu manera.</span></p>' : '')+
  '</div>';

  var reps = it.repeticiones||[];
  var repsHTML = it.repetido ? '<div class="mv-reps">'+
      '<p class="mv-field-help" style="margin:0 0 12px;">La primera vez es el año de arriba, y cómo la recuerdas lo eliges en el bloque 4. Añade aquí cada vez que se repitió.</p>'+
      reps.map(function(r, i){
        var ea = r.anio ? mapaVidaAgeAt(parseInt(r.anio,10)) : null;
        var rv = mvJoyNum(r.nivelAlegriaDolor);
        return '<div class="mv-rep" data-mv-rep="'+i+'">'+
          '<div class="mv-rep-top">'+
            '<span class="mv-rep-badge">'+(i+2)+'.ª vez</span>'+
            '<input type="number" inputmode="numeric" class="mv-rep-year" data-mv-rep-anio="'+i+'" value="'+esc(r.anio||"")+'" placeholder="Año" aria-label="Año de la vez '+(i+2)+'">'+
            '<span class="mv-rep-age" data-mv-rep-age="'+i+'">'+(ea!=null?ea+' años':'')+'</span>'+
            '<button type="button" class="mv-rep-del" data-mv-rep-del="'+i+'" aria-label="Quitar la vez '+(i+2)+'">'+iconSVG('close',14)+'</button>'+
          '</div>'+
          '<span class="mv-field-label">¿Cómo la recuerdas esa vez?</span>'+
          mvJoyScaleHTML(rv, function(n){ return 'data-mv-rep-joy="'+i+':'+n+'"'; }, true, 'Cómo recuerdas la vez '+(i+2))+
          '<input type="text" class="mv-rep-sent" data-mv-rep-sent="'+i+'" value="'+esc(r.sentimiento||"")+'" placeholder="Explica qué sentiste esa vez…" aria-label="Qué sentiste la vez '+(i+2)+'">'+
        '</div>';
      }).join('')+
      '<button type="button" class="btn ghost mv-rep-add" id="mv-rep-add">'+iconSVG('plus',14)+'<span>Añadir otra fecha</span></button>'+
    '</div>' : '';

  var block1 = '<div class="card mv-block" id="mv-b1">'+
    mvBlockHead(1, 'Identifica tu experiencia', 'El punto de partida: qué pasó y cuándo.')+
    '<div class="mv-field-row">'+
      mvFieldHTML('Nombre de la experiencia *', '<input type="text" id="mv-nombre" value="'+esc(it.nombre)+'" placeholder="Ej. Mi primer día de colegio">', (tried && !String(it.nombre||"").trim()) ? 'is-missing' : '')+
      mvFieldHTML('Año del acontecimiento', '<input type="number" inputmode="numeric" id="mv-anio" value="'+esc(it.anio||"")+'" placeholder="Ej. 1998">')+
      mvFieldHTML('Edad calculada', '<input type="text" id="mv-edad-preview" value="'+(edad!=null?edad+" años":"—")+'" disabled>', 'mv-field-age')+
    '</div>'+
    '<div class="mv-field-row">'+
      mvFieldHTML('¿Con qué se relaciona?', '<select id="mv-cat">'+mvCatOptionsHTML(it.categoria)+'</select>', 'mv-field-cat')+
      mvFieldHTML('Mes (opcional)', '<select id="mv-mes"><option value="">—</option>'+MV_MESES.map(function(m, i){ return '<option value="'+(i+1)+'"'+(String(it.mes)===String(i+1)?' selected':'')+'>'+m+'</option>'; }).join('')+'</select>')+
    '</div>'+
    (state.mvCatAdding ? '<div class="mv-cat-new"><input type="text" id="mv-cat-new" maxlength="40" placeholder="Ej. Mamá, Mi hermano, Mi negocio…" aria-label="Nombre de la nueva categoría">'+
      '<button type="button" class="btn primary" id="mv-cat-new-ok">Añadir</button><button type="button" class="btn ghost" id="mv-cat-new-x">Cancelar</button></div>' : '')+
    (it.anio && !hasBirthDate ? '<p class="mv-field-help">Configura tu fecha de nacimiento en Configuración → Mi perfil para calcularla automáticamente.</p>' : '')+
    '<label class="mv-check"><input type="checkbox" id="mv-repetido"'+(it.repetido?' checked':'')+'>'+
      '<span class="mv-check-box" aria-hidden="true">'+iconSVG('check',12)+'</span>'+
      '<span class="mv-check-text"><b>Es un evento que se repitió</b><span>Algo que viviste varias veces o en distintas etapas. Podrás poner cada fecha y lo que sentiste.</span></span>'+
    '</label>'+
    repsHTML+
  '</div>';

  var tipo = it.aprendizajeTipo;
  var block2 = '<div class="card mv-block" id="mv-b2">'+
    mvBlockHead(2, 'Revive el momento', 'Tómate tu tiempo — nadie más lo lee salvo que tú lo compartas.')+
    '<div class="mv-textarea-group">'+
      mvFieldHTML('Descripción de lo sucedido', '<textarea id="mv-descripcion" placeholder="Cuenta qué pasó, con el detalle que quieras.">'+esc(it.descripcion)+'</textarea>')+
      '<div class="mv-learn">'+
        mvFieldHTML('Aprendizaje obtenido', '<textarea id="mv-aprendizaje" placeholder="¿Qué te llevaste de esto?">'+esc(it.aprendizaje)+'</textarea>')+
        '<div class="mv-tipo"><span class="mv-field-label" id="mv-tipo-label">¿Fue un aprendizaje positivo o negativo?</span>'+
          '<div class="mv-seg" role="radiogroup" aria-labelledby="mv-tipo-label">'+
            '<button type="button" class="mv-seg-btn is-pos'+(tipo==="positivo"?' active':'')+'" role="radio" aria-checked="'+(tipo==="positivo")+'" data-mv-tipo="positivo">'+iconSVG('plus',13)+'<span>Positivo</span></button>'+
            '<button type="button" class="mv-seg-btn is-neg'+(tipo==="negativo"?' active':'')+'" role="radio" aria-checked="'+(tipo==="negativo")+'" data-mv-tipo="negativo">'+iconSVG('minus',13)+'<span>Negativo</span></button>'+
          '</div>'+
        '</div>'+
      '</div>'+
      mvFieldHTML('¿Por qué sientes que ese fue tu aprendizaje?', '<textarea id="mv-aprendizaje-porque" placeholder="Qué hizo que te quedaras con esa lección en concreto…">'+esc(it.aprendizajePorque)+'</textarea>')+
      mvFieldHTML('Cómo influyó en mi vida', '<textarea id="mv-influencia" placeholder="Qué cambió a partir de esto.">'+esc(it.influencia)+'</textarea>')+
    '</div>'+
  '</div>';

  var block3 = '<div class="card mv-block" id="mv-b3">'+
    mvBlockHead(3, 'Nivel de aprendizaje', '¿Cuánto te transformó esta experiencia?')+
    '<div class="mv-level">'+
      '<div class="mv-level-track"><div class="mv-level-fill" style="width:'+(((nivel-1)/4)*100)+'%;"></div>'+
        [1,2,3,4,5].map(function(n){
          var cls = n===nivel ? ' current' : (n<nivel ? ' filled' : '');
          return '<button type="button" class="mv-level-dot'+cls+'" data-mv-nivel-select="'+n+'">'+n+'</button>';
        }).join('')+
      '</div>'+
      '<div class="mv-level-readout"><span class="mv-level-readout-num">'+nivel+'</span><span class="mv-level-readout-name">'+esc(MAPA_VIDA_NIVEL_LABEL[nivel])+'</span><span class="mv-level-readout-desc">'+esc(MAPA_VIDA_NIVEL_DESC[nivel])+'</span></div>'+
    '</div>'+
  '</div>';

  var block4 = '<div class="card mv-block'+(tried && joyVal===null ? ' is-missing' : '')+'" id="mv-b4">'+
    mvBlockHead(4, 'Cómo recuerdas esa experiencia', 'Al recordarla, ¿la viviste como dolor o como alegría? Con este dato se dibuja tu línea de vida.')+
    '<div class="mv-joy-field">'+
      '<span class="mv-field-label">Nivel de alegría o dolor *</span>'+
      mvJoyScaleHTML(joyVal, function(n){ return 'data-mv-joy-select="'+n+'"'; }, false, 'Cómo recuerdas esa experiencia')+
      '<div class="mv-joy-ticks"><span>Dolor</span><span>Neutral</span><span>Alegría</span></div>'+
      (joyVal!==null ?
        '<div class="mv-joy-readout mv-joy-readout-'+(joyVal<0?'neg':(joyVal>0?'pos':'zero'))+'"><span class="mv-joy-readout-num">'+mvJoyStr(joyVal)+'</span><span class="mv-joy-readout-label">'+esc(MAPA_VIDA_JOY_LABEL[String(joyVal)])+'</span></div>' :
        '<p class="mv-field-help'+(tried?' is-error':'')+'">Obligatorio. Elige de -5 (máximo dolor) a +5 (máxima alegría).</p>')+
    '</div>'+
    mvDuracionHTML(it, joyVal)+
  '</div>';

  var block5 = '<div class="card mv-block" id="mv-b5">'+
    mvBlockHead(5, 'Cómo me hace sentir hoy', 'Hoy, al recordarla. Escríbelo en una frase y marca las emociones que sientes; puedes marcar varias.')+
    mvFieldHTML('En una frase', '<input type="text" id="mv-sentimiento" value="'+esc(it.sentimientoHoy)+'" placeholder="Ej. Hoy lo recuerdo con cariño…">')+
    '<div style="margin-top:14px;">'+mapaVidaChipsHTML(MAPA_VIDA_EMOCIONES, it.emociones, 'mv-emocion-toggle')+'</div>'+
  '</div>';

  var block6 = '<div class="card mv-block" id="mv-b6">'+
    mvBlockHead(6, 'Valores impactados', '¿Qué valores tocó esta experiencia? Puedes elegir varios.')+
    MAPA_VIDA_VALOR_GROUPS.map(function(g){
      return '<div class="mv-chip-group"><span class="mv-chip-group-label">'+esc(g.label)+'</span>'+mapaVidaChipsHTML(g.items, it.valores, 'mv-valor-toggle')+'</div>';
    }).join('')+
  '</div>';

  var miss = mvFormMissing(it);
  var savebar = '<div class="mv-savebar" id="mv-savebar">'+
    '<div class="mv-savebar-info">'+
      '<span class="mv-savebar-status'+(miss.length?'':' is-ready')+'" id="mv-save-status">'+esc(mvSaveStatusText(it))+'</span>'+
      '<p id="mv-form-err" class="mv-footer-err" role="alert">'+esc(tried ? ((mvValidate(it)||{}).msg||'') : '')+'</p>'+
    '</div>'+
    (editing||it.contribId?'<button type="button" class="btn ghost" id="mv-cancel-edit">Cancelar</button>':'')+
    '<button type="button" class="btn primary" id="mv-save">'+iconSVG('check',14)+'<span>'+(editing?'Guardar cambios':'Guardar experiencia')+'</span></button>'+
  '</div>';

  return '<div class="mv-form">'+rail + head + block1 + block2 + block3 + block4 + block5 + block6 + savebar+'</div>';
}
function mapaVidaItemCardHTML(it){
  var edad = it.anio ? mapaVidaAgeAt(it.anio) : null;
  var open = state.mapaVidaOpenItemId===it.id;
  var joy = mvJoyNum(it.nivelAlegriaDolor);
  var tipo = mvAprendizajeTipo(it);
  var reps = (it.repetido && Array.isArray(it.repeticiones)) ? it.repeticiones.filter(function(r){ return r.anio; }) : [];
  return '<div class="lesson-module" data-mv-item="'+it.id+'">'+
    '<button type="button" class="lesson-module-head" data-mv-item-toggle="'+it.id+'" aria-expanded="'+open+'">'+
      iconSVG(open?'chevronDown':'chevronRight',15)+
      '<span class="lesson-module-head-text">'+
        '<span class="lesson-module-title">'+esc(it.anio||"—")+' · '+esc(it.nombre||"Sin título")+'</span>'+
        '<span class="lesson-module-count">'+(it.categoria?'<i class="mv-cat-dot" style="background:'+esc(mvCatById(it.categoria).color)+'"></i>'+esc(mvCatById(it.categoria).label)+' · ':'')+(edad!=null?edad+" años · ":"")+esc(MAPA_VIDA_NIVEL_LABEL[it.nivel||3])+(parseInt(it.duracionMeses,10)>1?' · duró '+parseInt(it.duracionMeses,10)+' meses':'')+(reps.length?' · se repitió '+(reps.length+1)+' veces':'')+(it.fuente==="aportado"?' · Aportado por '+esc(it.personaAportante||""):"")+'</span>'+
      '</span>'+
      (joy!==null ? '<span class="ve-pill ve-pill-'+(joy<0?'neg':(joy>0?'pos':'zero'))+'" title="Cómo la recuerdas">'+mvJoyStr(joy)+'</span>' : '<span class="mv-nojoy" title="Falta cómo la recuerdas">Sin nivel</span>')+
    '</button>'+
    (open ? '<div class="mv-item-body">'+
      (it.descripcion?'<p class="sub" style="margin:0 0 8px;"><b>Qué sucedió:</b> '+esc(it.descripcion)+'</p>':'')+
      (it.aprendizaje?'<p class="sub" style="margin:0 0 8px;"><b>Aprendizaje'+(tipo?(' '+tipo):'')+':</b> '+esc(mvAprendizajeTexto(it))+'</p>':'')+
      (it.aprendizajePorque?'<p class="sub" style="margin:0 0 8px;"><b>Por qué fue tu aprendizaje:</b> '+esc(it.aprendizajePorque)+'</p>':'')+
      (joy!==null?'<p class="sub" style="margin:0 0 8px;"><b>Cómo la recuerdas:</b> '+mvJoyStr(joy)+' — '+esc(MAPA_VIDA_JOY_LABEL[String(joy)])+'</p>':'')+
      (reps.length?'<div class="mv-item-reps"><b>Se repitió:</b><ul>'+reps.map(function(r){ var n = mvJoyNum(r.nivelAlegriaDolor); return '<li><span>'+esc(r.anio)+'</span>'+(n!==null?'<span class="ve-pill ve-pill-'+(n<0?'neg':(n>0?'pos':'zero'))+'">'+mvJoyStr(n)+'</span>':'')+(r.sentimiento?'<span class="sub">'+esc(r.sentimiento)+'</span>':'')+'</li>'; }).join('')+'</ul></div>':'')+
      (parseInt(it.duracionMeses,10)>1 && Array.isArray(it.meses) ? '<div class="mv-item-reps"><b>Mes a mes:</b><ul>'+it.meses.map(function(n, i){ n = mvJoyNum(n); var lab = mvMonthLabel(it.anio, it.mes, i); return '<li><span>Mes '+(i+1)+(lab?' · '+esc(lab):'')+'</span>'+(n!==null?'<span class="ve-pill ve-pill-'+(n<0?'neg':(n>0?'pos':'zero'))+'">'+mvJoyStr(n)+'</span>':'<span class="sub">sin marcar</span>')+'</li>'; }).join('')+'</ul></div>' : '')+
      (it.sentimientoHoy?'<p class="sub" style="margin:0 0 8px;"><b>Cómo me hace sentir hoy:</b> '+esc(it.sentimientoHoy)+'</p>':'')+
      (it.influencia?'<p class="sub" style="margin:0 0 8px;"><b>Cómo influyó:</b> '+esc(it.influencia)+'</p>':'')+
      ((it.valores||[]).length?'<div class="row wrap" style="gap:6px;margin-bottom:8px;">'+it.valores.map(function(v){return '<span class="pill">'+esc(v)+'</span>';}).join('')+'</div>':'')+
      ((it.emociones||[]).length?'<div class="row wrap" style="gap:6px;margin-bottom:8px;">'+it.emociones.map(function(v){return '<span class="pill">'+esc(v)+'</span>';}).join('')+'</div>':'')+
      '<label class="field" style="margin-bottom:10px;">Nivel de aprendizaje<select data-mv-nivel-edit="'+it.id+'">'+[1,2,3,4,5].map(function(n){
        return '<option value="'+n+'"'+((it.nivel||3)===n?' selected':'')+'>'+n+' — '+esc(MAPA_VIDA_NIVEL_LABEL[n])+'</option>';
      }).join('')+'</select></label>'+
      '<div class="row" style="gap:8px;"><button type="button" class="btn ghost" data-mv-edit="'+it.id+'">'+iconSVG('edit',13)+'<span>Editar</span></button>'+
        '<button type="button" class="btn ghost danger" data-mv-del="'+it.id+'">'+iconSVG('trash',13)+'<span>Eliminar</span></button></div>'+
    '</div>' : '')+
  '</div>';
}
function mvUpdateSaveStatus(){
  var d = state.mapaVidaFormDraft; if(!d) return;
  var el = $('#mv-save-status'); if(!el) return;
  el.textContent = mvSaveStatusText(d);
  el.classList.toggle('is-ready', !mvFormMissing(d).length);
  var er = $('#mv-form-err'); if(er && state.mvTriedSave) er.textContent = (mvValidate(d)||{}).msg || "";
}
function wireMapaVidaForm(){
  var draft = mapaVidaEnsureDraft();
  var saveBtn = $('#mv-save');
  if(saveBtn) saveBtn.addEventListener('click', function(){
    var errEl = $('#mv-form-err');
    var bad = mvValidate(draft);
    if(bad){
      state.mvTriedSave = true;
      renderMapaVidaDiario();
      var bl = document.getElementById(bad.block);
      if(bl) bl.scrollIntoView({behavior: tvReducedMotion() ? 'auto' : 'smooth', block:'center'});
      if(bad.focus){ var f = $(bad.focus); if(f) setTimeout(function(){ try{ f.focus({preventScroll:true}); }catch(e){} }, 250); }
      return;
    }
    var nombre = String(draft.nombre||"").trim();
    var anioRaw = String(draft.anio||"").trim();
    var anio = anioRaw ? parseInt(anioRaw,10) : null;
    var joy = mvJoyNum(draft.nivelAlegriaDolor);
    var reps = [];
    if(draft.repetido) (draft.repeticiones||[]).forEach(function(r){
      var ra = String(r.anio||"").trim(), rn = mvJoyNum(r.nivelAlegriaDolor), rs = String(r.sentimiento||"").trim();
      if(!ra && rn===null && !rs) return;   // fila vacía: se ignora
      reps.push({anio:parseInt(ra,10), nivelAlegriaDolor:rn, sentimiento:rs});
    });
    if(errEl) errEl.textContent = "";
    var patch = { nombre:nombre, anio:anio, descripcion:String(draft.descripcion||"").trim(), aprendizaje:String(draft.aprendizaje||"").trim(),
      aprendizajeTipo: draft.aprendizajeTipo||null, aprendizajePorque:String(draft.aprendizajePorque||"").trim(),
      nivel: draft.nivel||3, sentimientoHoy:String(draft.sentimientoHoy||"").trim(),
      valores: draft.valores.slice(), emociones: draft.emociones.slice(), influencia:String(draft.influencia||"").trim(),
      nivelAlegriaDolor: joy, repetido: reps.length>0, repeticiones: reps };
    var durS = parseInt(draft.duracionMeses,10) > 1 ? Math.min(60, parseInt(draft.duracionMeses,10)) : 0;
    patch.categoria = (draft.categoria && draft.categoria!=="__new") ? draft.categoria : null;
    patch.mes = parseInt(draft.mes,10) || null;
    patch.duracionMeses = durS;
    patch.meses = durS ? (function(){ var a = []; for(var i=0;i<durS;i++) a.push(i===0 ? joy : mvJoyNum((draft.meses||[])[i])); return a; })() : [];
    var contribId = draft.contribId;
    if(state.mapaVidaEditingId){ mapaVidaUpdateItem(state.mapaVidaEditingId, patch); state.mapaVidaEditingId=null; }
    else {
      if(contribId){ patch.fuente = "aportado"; patch.personaAportante = draft.personaAportante||""; }
      var saved = mapaVidaAddItem(patch);
      if(contribId) mapaVidaAcceptContribution(contribId, saved && saved.id);
      if(draft.crmPendId && typeof crmMvPendDone==="function") crmMvPendDone(draft.crmPendId, saved && saved.id);
    }
    mapaVidaClearDraft();
    if(typeof tvToast==="function") tvToast("Experiencia guardada. Ya está en tu línea de vida.");
    state.mapaVidaSubtab = "linea";
    state.mapaVidaOpenItemId = null;
    renderMapaVidaDiario();
    window.scrollTo(0, 0);
  });
  var cancelBtn = $('#mv-cancel-edit');
  if(cancelBtn) cancelBtn.addEventListener('click', function(){
    var wasContrib = !!draft.contribId || !!draft.crmPendId;
    state.mapaVidaEditingId=null; mapaVidaClearDraft();
    if(wasContrib) state.mapaVidaSubtab = "recuerdos";
    renderMapaVidaDiario();
  });
  // Cada tecleo pasa al draft al momento (no solo al guardar): si la pantalla se repinta a mitad
  // (refresco automático, elegir una emoción…), se reconstruye con lo último escrito.
  [["mv-nombre","nombre"],["mv-anio","anio"],["mv-descripcion","descripcion"],["mv-aprendizaje","aprendizaje"],["mv-aprendizaje-porque","aprendizajePorque"],["mv-sentimiento","sentimientoHoy"],["mv-influencia","influencia"]].forEach(function(pair){
    var el = $('#'+pair[0]);
    if(!el) return;
    el.addEventListener('input', function(){ draft[pair[1]] = el.value; if(pair[1]==="nombre" || pair[1]==="anio") mvUpdateSaveStatus(); });
  });
  var catSel = $('#mv-cat');
  if(catSel) catSel.addEventListener('change', function(){
    if(catSel.value==="__new"){ state.mvCatAdding = true; renderMapaVidaDiario(); var ni = $('#mv-cat-new'); if(ni) try{ ni.focus({preventScroll:true}); }catch(e){} return; }
    draft.categoria = catSel.value;
  });
  function addCatFromInput(){
    var ni = $('#mv-cat-new'); var c = ni ? mvAddCat(ni.value) : null;
    if(!c){ if(ni) ni.focus(); return; }
    draft.categoria = c.id; state.mvCatAdding = false; renderMapaVidaDiario();
    if(typeof tvToast==="function") tvToast("Categoría «"+c.label+"» añadida. Tendrá su propia línea.");
  }
  var catOk = $('#mv-cat-new-ok'); if(catOk) catOk.addEventListener('click', addCatFromInput);
  var catIn = $('#mv-cat-new'); if(catIn) catIn.addEventListener('keydown', function(e){ if(e.key==="Enter"){ e.preventDefault(); addCatFromInput(); } });
  var catX = $('#mv-cat-new-x'); if(catX) catX.addEventListener('click', function(){ state.mvCatAdding = false; renderMapaVidaDiario(); });
  var mesSel = $('#mv-mes');
  if(mesSel) mesSel.addEventListener('change', function(){ draft.mes = mesSel.value; if(draft.duracionMeses>1) renderMapaVidaDiario(); });
  var dura = $('#mv-dura');
  if(dura) dura.addEventListener('change', function(){
    draft.duracionMeses = dura.checked ? Math.max(2, parseInt(draft.duracionMeses,10)||6) : 0;
    if(!Array.isArray(draft.meses)) draft.meses = [];
    renderMapaVidaDiario();
  });
  var duraN = $('#mv-dura-n');
  if(duraN) duraN.addEventListener('change', function(){
    var n = parseInt(duraN.value,10); if(isNaN(n)) n = 2; n = Math.max(2, Math.min(60, n));
    draft.duracionMeses = n; renderMapaVidaDiario();
  });
  $all('[data-mv-mes-joy]').forEach(function(btn){
    btn.addEventListener('click', function(){
      var p = btn.getAttribute('data-mv-mes-joy').split(':'), i = +p[0], n = parseInt(p[1],10);
      if(!Array.isArray(draft.meses)) draft.meses = [];
      draft.meses[i] = (draft.meses[i]===n) ? null : n;
      renderMapaVidaDiario();
    });
  });
  var anioInp = $('#mv-anio'), edadPreview = $('#mv-edad-preview');
  if(anioInp && edadPreview){
    anioInp.addEventListener('input', function(){
      var edad = mapaVidaAgeAt(parseInt(anioInp.value,10));
      edadPreview.value = edad!=null ? (edad+" años") : "—";
    });
  }
  var rep = $('#mv-repetido');
  if(rep) rep.addEventListener('change', function(){
    draft.repetido = rep.checked;
    if(rep.checked && !(draft.repeticiones||[]).length) draft.repeticiones = [{anio:"", nivelAlegriaDolor:null, sentimiento:""}];
    renderMapaVidaDiario();
    if(rep.checked){ var y = $('[data-mv-rep-anio="0"]'); if(y) try{ y.focus({preventScroll:true}); }catch(e){} }
  });
  $all('[data-mv-rep-anio]').forEach(function(inp){
    inp.addEventListener('input', function(){
      var i = +inp.getAttribute('data-mv-rep-anio'); if(!draft.repeticiones[i]) return;
      draft.repeticiones[i].anio = inp.value;
      var ag = $('[data-mv-rep-age="'+i+'"]'); var e = mapaVidaAgeAt(parseInt(inp.value,10)); if(ag) ag.textContent = e!=null ? e+' años' : '';
    });
  });
  $all('[data-mv-rep-sent]').forEach(function(inp){
    inp.addEventListener('input', function(){ var i = +inp.getAttribute('data-mv-rep-sent'); if(draft.repeticiones[i]) draft.repeticiones[i].sentimiento = inp.value; });
  });
  $all('[data-mv-rep-joy]').forEach(function(btn){
    btn.addEventListener('click', function(){
      var p = btn.getAttribute('data-mv-rep-joy').split(':'), i = +p[0], n = parseInt(p[1],10);
      if(!draft.repeticiones[i]) return;
      draft.repeticiones[i].nivelAlegriaDolor = (draft.repeticiones[i].nivelAlegriaDolor===n) ? null : n;
      renderMapaVidaDiario();
    });
  });
  $all('[data-mv-rep-del]').forEach(function(btn){
    btn.addEventListener('click', function(){
      draft.repeticiones.splice(+btn.getAttribute('data-mv-rep-del'), 1);
      if(!draft.repeticiones.length) draft.repetido = false;
      renderMapaVidaDiario();
    });
  });
  var add = $('#mv-rep-add');
  if(add) add.addEventListener('click', function(){
    draft.repeticiones.push({anio:"", nivelAlegriaDolor:null, sentimiento:""});
    renderMapaVidaDiario();
    var y = $('[data-mv-rep-anio="'+(draft.repeticiones.length-1)+'"]'); if(y) try{ y.focus({preventScroll:true}); }catch(e){}
  });
  $all('[data-mv-tipo]').forEach(function(btn){
    btn.addEventListener('click', function(){
      var v = btn.getAttribute('data-mv-tipo');
      draft.aprendizajeTipo = draft.aprendizajeTipo===v ? null : v;
      renderMapaVidaDiario();
    });
  });
  $all('[data-mv-goto]').forEach(function(btn){
    btn.addEventListener('click', function(){
      var b = document.getElementById(btn.getAttribute('data-mv-goto'));
      if(b) b.scrollIntoView({behavior: tvReducedMotion() ? 'auto' : 'smooth', block:'start'});
    });
  });
  $all('[data-mv-nivel-select]').forEach(function(btn){
    btn.addEventListener('click', function(){
      draft.nivel = parseInt(btn.getAttribute('data-mv-nivel-select'),10)||3;
      renderMapaVidaDiario();
    });
  });
  $all('[data-mv-joy-select]').forEach(function(btn){
    btn.addEventListener('click', function(){
      var n = parseInt(btn.getAttribute('data-mv-joy-select'),10);
      draft.nivelAlegriaDolor = (draft.nivelAlegriaDolor===n) ? null : n;
      renderMapaVidaDiario();
    });
  });
  $all('[data-mv-valor-toggle]').forEach(function(btn){
    btn.addEventListener('click', function(){
      var v = btn.getAttribute('data-mv-valor-toggle');
      var idx = draft.valores.indexOf(v);
      if(idx>=0) draft.valores.splice(idx,1); else draft.valores.push(v);
      renderMapaVidaDiario();
    });
  });
  $all('[data-mv-emocion-toggle]').forEach(function(btn){
    btn.addEventListener('click', function(){
      var v = btn.getAttribute('data-mv-emocion-toggle');
      var idx = draft.emociones.indexOf(v);
      if(idx>=0) draft.emociones.splice(idx,1); else draft.emociones.push(v);
      renderMapaVidaDiario();
    });
  });
}
function tvReducedMotion(){ return !!(typeof TV_MOTION!=="undefined" && TV_MOTION && TV_MOTION.reduce); }
/* ---- Línea de vida: la gráfica de -5 a +5 que se dibuja con lo que registras. Eje horizontal
   por edad (si tienes la fecha de nacimiento) o por año; cada vez que se repitió un evento es otro
   punto (anillo). La línea es verde por encima de 0 y roja por debajo. ---- */
function mvMonotonePath(P){
  // Curva monótona (como d3.curveMonotoneX): suave y sin pasarse de +5/-5.
  var n = P.length; if(!n) return '';
  if(n===1) return 'M'+P[0].x+','+P[0].y;
  var dx = [], m = [], t = [], i;
  for(i=0;i<n-1;i++){ dx[i] = P[i+1].x-P[i].x; m[i] = dx[i] ? (P[i+1].y-P[i].y)/dx[i] : 0; }
  t[0] = m[0]; t[n-1] = m[n-2];
  for(i=1;i<n-1;i++) t[i] = (m[i-1]*m[i] <= 0) ? 0 : (m[i-1]+m[i])/2;
  for(i=0;i<n-1;i++){
    if(m[i]===0){ t[i]=0; t[i+1]=0; continue; }
    var a = t[i]/m[i], b = t[i+1]/m[i], h = a*a+b*b;
    if(h>9){ var k = 3/Math.sqrt(h); t[i] = k*a*m[i]; t[i+1] = k*b*m[i]; }
  }
  var d = 'M'+P[0].x.toFixed(1)+','+P[0].y.toFixed(1);
  for(i=0;i<n-1;i++){
    var h3 = dx[i]/3;
    d += 'C'+(P[i].x+h3).toFixed(1)+','+(P[i].y+t[i]*h3).toFixed(1)+' '+(P[i+1].x-h3).toFixed(1)+','+(P[i+1].y-t[i+1]*h3).toFixed(1)+' '+P[i+1].x.toFixed(1)+','+P[i+1].y.toFixed(1);
  }
  return d;
}
function mvLifeLineSVG(points, opts){
  opts = opts || {};
  var bd = state.settings.profile && state.settings.profile.birthDate;
  var birthYear = bd ? parseInt(String(bd).slice(0,4),10) : NaN;
  var byAge = !isNaN(birthYear) && points.every(function(p){ return p.anio>=birthYear; });
  function tv(p){ return p.t!=null ? p.t : p.anio; }
  function xv(p){ return byAge ? (tv(p)-birthYear) : tv(p); }
  function gk(p){ return opts.byCat ? (p.cat+'|'+tv(p).toFixed(3)) : tv(p).toFixed(3); }
  // Varios puntos en el mismo momento: se abren un poco para que se vean todos.
  var groups = {}; points.forEach(function(p){ (groups[gk(p)] = groups[gk(p)]||[]).push(p); });
  var pts = points.map(function(p){
    var g = groups[gk(p)], k = g.length, j = g.indexOf(p);
    return {p:p, xv: xv(p) + (k>1 ? (j-(k-1)/2)*Math.min(.32, .8/k) : 0)};
  });
  var xs = pts.map(function(q){ return q.xv; });
  var minX = Math.min.apply(null, xs), maxX = Math.max.apply(null, xs);
  var span = maxX-minX, pad = Math.max(.8, span*.05);
  if(span===0){ minX -= 2; maxX += 2; } else { minX -= pad; maxX += pad; }
  var W = opts.compact ? 900 : Math.min(2400, Math.max(900, points.length*(opts.byCat?40:58))), H = opts.compact ? 300 : 380;
  var padL = 44, padR = 22, padT = 26, padB = 44;
  var plotW = W-padL-padR, plotH = H-padT-padB;
  function X(v){ return padL + (v-minX)/(maxX-minX)*plotW; }
  function Y(v){ return padT + (5-v)/10*plotH; }
  var y0 = Y(0);
  var uid = 'll' + Math.random().toString(36).slice(2,8);
  var svg = '<svg viewBox="0 0 '+W+' '+H+'" class="ll-svg'+(opts.compact?' is-compact':'')+'" role="img" aria-label="Línea de vida: '+points.length+' momentos entre -5 y +5">'+
    '<defs><linearGradient id="'+uid+'-s" gradientUnits="userSpaceOnUse" x1="0" y1="'+Y(5)+'" x2="0" y2="'+Y(-5)+'">'+
      '<stop offset="0" class="ll-c-pos"/><stop offset=".5" class="ll-c-pos"/><stop offset=".5" class="ll-c-neg"/><stop offset="1" class="ll-c-neg"/></linearGradient>'+
    '<linearGradient id="'+uid+'-a" gradientUnits="userSpaceOnUse" x1="0" y1="'+Y(5)+'" x2="0" y2="'+Y(-5)+'">'+
      '<stop offset="0" class="ll-c-pos" stop-opacity=".30"/><stop offset=".5" class="ll-c-pos" stop-opacity=".04"/><stop offset=".5" class="ll-c-neg" stop-opacity=".04"/><stop offset="1" class="ll-c-neg" stop-opacity=".30"/></linearGradient></defs>';
  svg += '<rect x="'+padL+'" y="'+Y(5)+'" width="'+plotW+'" height="'+(y0-Y(5))+'" class="ll-zone-pos"/>'+
         '<rect x="'+padL+'" y="'+y0+'" width="'+plotW+'" height="'+(Y(-5)-y0)+'" class="ll-zone-neg"/>';
  for(var v=-5; v<=5; v++){
    var gy = Y(v);
    if(v!==0) svg += '<line x1="'+padL+'" y1="'+gy+'" x2="'+(padL+plotW)+'" y2="'+gy+'" class="ll-grid"/>';
    if(!opts.compact || v%5===0 || Math.abs(v)===3) svg += '<text x="'+(padL-10)+'" y="'+(gy+4)+'" class="ll-ylab'+(v===0?' is-zero':'')+'" text-anchor="end">'+mvJoyStr(v)+'</text>';
  }
  svg += '<line x1="'+padL+'" y1="'+y0+'" x2="'+(padL+plotW)+'" y2="'+y0+'" class="ll-zero"/>';
  // Marcas del eje horizontal (edad o año) cada 1, 2, 5 o 10 según el rango.
  var range = maxX-minX, step = range<=8 ? 1 : (range<=20 ? 2 : (range<=50 ? 5 : 10));
  for(var tx = Math.ceil(minX/step)*step; tx<=maxX; tx+=step){
    var xx = X(tx);
    svg += '<line x1="'+xx+'" y1="'+(padT+plotH)+'" x2="'+xx+'" y2="'+(padT+plotH+5)+'" class="ll-tick"/>'+
           '<text x="'+xx+'" y="'+(padT+plotH+20)+'" class="ll-xlab" text-anchor="middle">'+tx+'</text>';
  }
  svg += '<text x="'+(padL+plotW)+'" y="'+(H-4)+'" class="ll-axis-title" text-anchor="end">'+(byAge?'Edad (años)':'Año')+'</text>';
  var P = pts.slice().sort(function(a,b){ return a.xv-b.xv; }).map(function(q){ return {x:X(q.xv), y:Y(q.p.nivel), q:q}; });
  var line = mvMonotonePath(P);
  if(opts.byCat){
    var byC = {}, cOrder = [];
    P.forEach(function(pt){ var c = pt.q.p.cat; if(!byC[c]){ byC[c] = []; cOrder.push(c); } byC[c].push(pt); });
    cOrder.forEach(function(c){
      var L = byC[c]; if(L.length<2) return;
      svg += '<path d="'+mvMonotonePath(L)+'" class="ll-line is-cat" style="stroke:'+esc(mvCatById(c).color)+'"/>';
    });
  } else if(P.length>1){
    svg += '<path d="'+line+'L'+P[P.length-1].x.toFixed(1)+','+y0+'L'+P[0].x.toFixed(1)+','+y0+'Z" fill="url(#'+uid+'-a)" class="ll-area"/>';
    svg += '<path d="'+line+'" stroke="url(#'+uid+'-s)" class="ll-line"/>';
  }
  // Etiquetas: el nombre corto encima (alegría) o debajo (dolor), sin pisarse.
  // Los puntos también ocupan sitio: ninguna etiqueta tapa un punto.
  var boxes = P.map(function(pt){ return {x1:pt.x-9, x2:pt.x+9, y1:pt.y-9, y2:pt.y+9}; });
  function free(b){ return !boxes.some(function(o){ return b.x1<o.x2+4 && b.x2>o.x1-4 && b.y1<o.y2+2 && b.y2>o.y1-2; }); }
  var labels = '', marks = '';
  P.forEach(function(pt, idx){
    var p = pt.q.p, n = p.nivel, sign = n<0 ? 'neg' : (n>0 ? 'pos' : 'zero');
    var name = (p.it.nombre||'Sin título');
    var edad = mapaVidaAgeAt(p.anio);
    var tip = (p.vez===1 && (p.mes>1 || p.it.mes) ? mvMonthLabel(p.it.anio, p.it.mes, (p.mes||1)-1) : p.anio)+(edad!=null?' · '+edad+' años':'')+' · '+(p.cat && p.cat!=="_none" ? mvCatById(p.cat).label+' · ' : '')+name+(p.vez>1?' ('+p.vez+'.ª vez)':'')+(p.mes>1?' (mes '+p.mes+')':'')+' — '+mvJoyStr(n)+' ('+MAPA_VIDA_JOY_LABEL[String(n)]+')'+(p.sentimiento?' · '+p.sentimiento:'');
    marks += '<g class="ll-pt" data-ve-point="'+esc(p.it.id)+'" tabindex="0" role="button" aria-label="'+esc(tip)+'"><title>'+esc(tip)+'</title>'+
      '<circle cx="'+pt.x.toFixed(1)+'" cy="'+pt.y.toFixed(1)+'" r="15" class="ll-hit"/>'+
      '<circle cx="'+pt.x.toFixed(1)+'" cy="'+pt.y.toFixed(1)+'" r="'+(p.vez>1||p.mes>1?5.5:6.5)+'" class="ll-dot is-'+sign+(p.vez>1?' is-rep':'')+'"'+(opts.byCat ? ' style="'+(p.vez>1?'stroke':'fill')+':'+esc(mvCatById(p.cat).color)+'"' : '')+'/></g>';
    if(opts.compact && P.length>8) return;
    if(p.mes>1) return;
    var short = name.length>20 ? name.slice(0,19)+'…' : name;
    var w = short.length*6.4+6, cand = n>=0 ? [-14,-30,22,38] : [24,40,-12,-28];
    for(var c=0;c<cand.length;c++){
      var ly = pt.y+cand[c], b = {x1:pt.x-w/2, x2:pt.x+w/2, y1:ly-11, y2:ly+3};
      if(ly<padT-6 || ly>padT+plotH+4) continue;
      if(free(b)){ boxes.push(b); labels += '<text x="'+pt.x.toFixed(1)+'" y="'+ly.toFixed(1)+'" class="ll-lab" text-anchor="middle">'+esc(short)+'</text>'; break; }
    }
  });
  svg += labels + marks + '</svg>';
  return svg;
}
function mvLineStatsHTML(points){
  if(!points.length) return '';
  var max = points.reduce(function(a,b){ return b.nivel>a.nivel ? b : a; }, points[0]);
  var min = points.reduce(function(a,b){ return b.nivel<a.nivel ? b : a; }, points[0]);
  var avg = points.reduce(function(s,p){ return s+p.nivel; }, 0)/points.length;
  function who(p){ var e = mapaVidaAgeAt(p.anio); return esc(p.it.nombre||'Sin título')+' · '+(e!=null ? e+' años' : p.anio); }
  var avgS = (avg>0?'+':'')+avg.toFixed(1).replace('.',',');
  return '<div class="ll-stats">'+
    '<div class="ll-stat"><span class="ll-stat-k">Punto más alto</span><span class="ll-stat-v is-pos">'+mvJoyStr(max.nivel)+'</span><span class="ll-stat-d">'+who(max)+'</span></div>'+
    '<div class="ll-stat"><span class="ll-stat-k">Punto más bajo</span><span class="ll-stat-v is-neg">'+mvJoyStr(min.nivel)+'</span><span class="ll-stat-d">'+who(min)+'</span></div>'+
    '<div class="ll-stat"><span class="ll-stat-k">Promedio</span><span class="ll-stat-v">'+avgS+'</span><span class="ll-stat-d">'+points.length+' momento'+(points.length===1?'':'s')+' en la línea</span></div>'+
  '</div>';
}
function mapaVidaLineaHTML(){
  var items = mapaVidaSorted();
  var points = mvAllPoints(items);
  var sinNivel = items.filter(function(it){ return mvJoyNum(it.nivelAlegriaDolor)===null; });
  var sinAnio = items.filter(function(it){ return mvJoyNum(it.nivelAlegriaDolor)!==null && !it.anio; });
  var html = '<section class="card ll-card">'+
    '<div class="ll-head"><div><h2>Mi línea de vida</h2><p class="sub" style="margin:2px 0 0;">Cómo recuerdas cada momento, de -5 (dolor) a +5 (alegría). Se dibuja sola con lo que registras.</p></div>'+
      (state.mvLineaModo==="todo" ? '<div class="ll-legend" aria-hidden="true"><span><i class="is-pos"></i>Alegría</span><span><i class="is-neg"></i>Dolor</span><span><i class="is-rep"></i>Se repitió</span></div>'
        : '<div class="ll-legend" aria-hidden="true"><span>Cada color es una categoría</span><span><i class="is-rep"></i>Se repitió</span></div>')+'</div>';
  if(!items.length){
    html += '<div class="ll-empty">'+iconSVG('activity',28)+'<p>Tu línea aparecerá aquí en cuanto registres tu primera experiencia.</p><button type="button" class="btn primary" data-mv-subtab="registrar">'+iconSVG('edit',14)+'<span>Registrar una experiencia</span></button></div></section>';
    return html;
  }
  if(points.length){
    var modo = state.mvLineaModo==="todo" ? "todo" : "cats";
    var ocultas = state.mvLineaOcultas || {};
    var counts = {}; points.forEach(function(p){ counts[p.cat] = (counts[p.cat]||0)+1; });
    var chipCats = mvCats().filter(function(c){ return counts[c.id] || mvCustomCats().indexOf(c)>=0; });
    Object.keys(counts).forEach(function(k){ if(k!=="_none" && !chipCats.some(function(c){ return c.id===k; })) chipCats.push(mvCatById(k)); });
    if(counts._none) chipCats.push(MV_CAT_NONE);
    var visibles = modo==="cats" ? points.filter(function(p){ return !ocultas[p.cat]; }) : points;
    html += '<div class="ll-modes"><div class="mv-seg" role="radiogroup" aria-label="Cómo ver la línea">'+
        '<button type="button" class="mv-seg-btn'+(modo==="cats"?' active':'')+'" data-mv-linea-modo="cats" role="radio" aria-checked="'+(modo==="cats")+'">Por categorías</button>'+
        '<button type="button" class="mv-seg-btn'+(modo==="todo"?' active':'')+'" data-mv-linea-modo="todo" role="radio" aria-checked="'+(modo==="todo")+'">Todo junto</button>'+
      '</div></div>';
    if(modo==="cats"){
      html += '<div class="ll-cats" aria-label="Categorías: toca para ocultar o mostrar su línea">'+chipCats.map(function(c){
          var on = !ocultas[c.id], n = counts[c.id]||0;
          return '<button type="button" class="ll-cat'+(on?' active':'')+(n?'':' is-empty')+'" data-mv-cat-chip="'+esc(c.id)+'" aria-pressed="'+on+'"><i style="background:'+esc(c.color)+'"></i><span>'+esc(c.label)+'</span><em>'+n+'</em></button>';
        }).join('')+
        (state.mvLineaCatAdding ? '<span class="mv-cat-new is-inline"><input type="text" id="mv-linea-cat-new" maxlength="40" placeholder="Ej. Mamá" aria-label="Nueva categoría"><button type="button" class="btn primary" id="mv-linea-cat-ok">Añadir</button><button type="button" class="btn ghost" id="mv-linea-cat-x">Cancelar</button></span>'
          : '<button type="button" class="ll-cat is-add" id="mv-linea-cat-add">'+iconSVG('plus',13)+'<span>Añadir categoría</span></button>')+
      '</div>';
      if(mvCustomCats().some(function(c){ return !counts[c.id]; })) html += '<p class="ll-missing" style="margin-top:6px;">'+iconSVG('info',14)+'<span>Las categorías sin experiencias aún no tienen línea. Al registrar, elige la categoría en «¿Con qué se relaciona?».</span></p>';
    }
    html += visibles.length ? ('<div class="ll-scroll">'+mvLifeLineSVG(visibles, {byCat: modo==="cats"})+'</div>'+mvLineStatsHTML(visibles))
      : '<div class="ll-empty">'+iconSVG('activity',28)+'<p>Has ocultado todas las categorías. Toca una para ver su línea.</p></div>';
  } else {
    html += '<div class="ll-empty">'+iconSVG('activity',28)+'<p>Para dibujar la línea, cada experiencia necesita su año y cómo la recuerdas (de -5 a +5).</p></div>';
  }
  if(sinNivel.length || sinAnio.length){
    html += '<p class="ll-missing">'+iconSVG('info',14)+'<span>'+
      (sinNivel.length ? (sinNivel.length+' experiencia'+(sinNivel.length===1?'':'s')+' sin «cómo la recuerdas»') : '')+
      (sinNivel.length && sinAnio.length ? ' y ' : '')+
      (sinAnio.length ? (sinAnio.length+' sin año') : '')+
      ' no aparece'+((sinNivel.length+sinAnio.length)===1?'':'n')+' en la línea. Ábrela'+((sinNivel.length+sinAnio.length)===1?'':'s')+' abajo y pulsa «Editar» para completarla'+((sinNivel.length+sinAnio.length)===1?'':'s')+'.</span></p>';
  }
  html += '</section>';
  var filtros = [{id:"todo",label:"Toda la historia"},{id:"categorias",label:"Por categoría"},{id:"decadas",label:"Por décadas"},{id:"etapas",label:"Por etapas"},{id:"nivel",label:"Por nivel"},{id:"valores",label:"Por valores"}];
  html += '<div class="ll-list-head"><h3>Tus experiencias</h3><div class="community-order-row" style="margin:0;">'+filtros.map(function(f){ return '<button type="button" class="community-order-btn'+(f.id===state.mapaVidaLineaFiltro?' active':'')+'" data-mv-linea-filtro="'+f.id+'">'+esc(f.label)+'</button>'; }).join('')+'</div></div>';
  var groups = {}, order = [];
  function pushTo(key, it){ if(!groups[key]){groups[key]=[];order.push(key);} if(it) groups[key].push(it); }
  if(state.mapaVidaLineaFiltro==="categorias"){ mvCats().concat([MV_CAT_NONE]).forEach(function(c){ pushTo(c.label, null); }); items.forEach(function(it){ pushTo(mvCatById(it.categoria).label, it); }); }
  else if(state.mapaVidaLineaFiltro==="decadas"){ items.forEach(function(it){ pushTo(it.anio ? (Math.floor(it.anio/10)*10)+"s" : "Sin año", it); }); }
  else if(state.mapaVidaLineaFiltro==="etapas"){ items.forEach(function(it){ pushTo(mapaVidaEtapaFor(mapaVidaAgeAt(it.anio)), it); }); }
  else if(state.mapaVidaLineaFiltro==="nivel"){ for(var n=5;n>=1;n--) pushTo(MAPA_VIDA_NIVEL_LABEL[n]+" (nivel "+n+")", null); items.forEach(function(it){ pushTo(MAPA_VIDA_NIVEL_LABEL[it.nivel||3]+" (nivel "+(it.nivel||3)+")", it); }); }
  else if(state.mapaVidaLineaFiltro==="valores"){ items.forEach(function(it){ (it.valores&&it.valores.length?it.valores:["Sin valor asignado"]).forEach(function(v){ pushTo(v, it); }); }); }
  else { order = ["Toda la historia"]; groups["Toda la historia"] = items; }
  order.forEach(function(key){
    var list = (groups[key]||[]).filter(Boolean);
    if(!list.length) return;
    if(order.length>1) html += '<h3 class="belief-cell-label" style="margin:18px 2px 8px;">'+esc(key)+'</h3>';
    html += '<div class="card" style="padding:8px 0;">' + list.map(mapaVidaItemCardHTML).join('') + '</div>';
  });
  return html;
}
