/* ==== 18 dic · Mi diario: leer todo, ver lo que llega de otras secciones y bajarlo en PDF ====
   - Pestaña nueva «Leer mi diario»: todas tus páginas, de la más nueva a la más antigua, agrupadas
     por mes. Cada día separa lo que escribiste, lo que enviaste desde otras secciones («Enviar a mi
     diario»: Valores, meditaciones, Mapa de vida, tu sueño…) y las notas de WhatsApp.
   - Filtros: periodo (este mes, 30 días, 3 meses, todo o fechas a tu gusto), origen, sección y búsqueda.
   - «Descargar PDF»: arma un libro con lo que estás viendo (portada, índice por meses y un día por
     bloque) y abre la ventana de imprimir para guardarlo como PDF.
   No cambia cómo se guarda el diario (journalEntries y journalNotes). */

JOURNAL_SUBTABS.splice(1, 0, {id:"leer", label:"Leer mi diario"});
var J18_RE = /^— (.+?) \((\d{1,2}:\d{2})\)\s*$/;
function j18Blocks(d){
  var text = journalTextFor(d), lines = String(text||"").split("\n"), out = [], cur = {src:"yo", title:"Lo que escribiste", time:"", lines:[]};
  lines.forEach(function(l){
    var m = J18_RE.exec(l);
    if(m){ if(cur.lines.join("\n").trim()) out.push(cur); cur = {src:"seccion", title:m[1], time:m[2], lines:[]}; }
    else cur.lines.push(l);
  });
  if(cur.lines.join("\n").trim()) out.push(cur);
  out = out.map(function(b){ return {src:b.src, title:b.title, time:b.time, text:b.lines.join("\n").trim()}; });
  (typeof journalNotesFor==="function" ? journalNotesFor(d) : []).forEach(function(n){ if(String(n.text||"").trim()) out.push({src:"whatsapp", title:"Desde WhatsApp", time:n.time || "", text:String(n.text).trim()}); });
  return out;
}
function j18Section(title){ return String(title||"").split(/ · | «|: /)[0].trim() || "Otra sección"; }
function j18AllDays(){
  var set = {};
  (state.journalEntries||[]).forEach(function(e){ if(e && e.id && String(e.text||"").trim()) set[e.id] = 1; });
  (state.journalNotes||[]).forEach(function(n){ if(n && n.date && String(n.text||"").trim()) set[n.date] = 1; });
  return Object.keys(set).filter(function(d){ return /^\d{4}-\d{2}-\d{2}$/.test(d); }).sort().reverse();
}
function j18Range(){
  var p = state.j18Per || "todo", t = todayISO();
  if(p==="mes") return [t.slice(0,7)+"-01", t];
  if(p==="30") return [addDaysISO(t, -29), t];
  if(p==="90") return [addDaysISO(t, -89), t];
  if(p==="rango") return [state.j18From || addDaysISO(t, -29), state.j18To || t];
  return ["0000-00-00", "9999-99-99"];
}
function j18Filtered(){
  var r = j18Range(), src = state.j18Src || "todo", sec = state.j18Sec || "", q = tvFoodNorm(state.j18Q || "");
  var out = [];
  j18AllDays().forEach(function(d){
    if(d<r[0] || d>r[1]) return;
    var bs = j18Blocks(d).filter(function(b){
      if(src!=="todo" && b.src!==src) return false;
      if(sec && (b.src!=="seccion" || j18Section(b.title)!==sec)) return false;
      if(q && tvFoodNorm(b.title+" "+b.text).indexOf(q)<0) return false;
      return true;
    });
    if(bs.length) out.push({d:d, blocks:bs});
  });
  return out;
}
var J18_MONTHS = ["enero","febrero","marzo","abril","mayo","junio","julio","agosto","septiembre","octubre","noviembre","diciembre"];
function j18MonthLabel(ym){ var p = ym.split("-"), m = J18_MONTHS[+p[1]-1]; return m.charAt(0).toUpperCase()+m.slice(1)+" de "+p[0]; }
function j18Cap(s){ s = String(s||""); return s.charAt(0).toUpperCase()+s.slice(1); }
function j18Words(s){ s = String(s||"").trim(); return s ? s.split(/\s+/).length : 0; }
function j18Para(text){ return esc(text).split(/\n{2,}/).map(function(p){ return '<p>'+p.replace(/\n/g, '<br>')+'</p>'; }).join(''); }
function j18BlockHTML(b){
  var cls = b.src==="yo" ? 'is-yo' : b.src==="whatsapp" ? 'is-wa' : 'is-sec';
  var ic = b.src==="yo" ? 'pluma' : b.src==="whatsapp" ? 'message' : 'cuaderno';
  return '<div class="j18-b '+cls+'"><div class="j18-b-h"><span class="j18-tag">'+iconSVG(ic,12)+'<span>'+esc(b.src==="yo" ? 'Lo que escribiste' : b.title)+'</span></span>'+(b.time ? '<small>'+esc(b.time)+'</small>' : '')+'</div>'+
    '<div class="j18-b-t">'+j18Para(b.text)+'</div></div>';
}
function j18ReadHTML(){
  if(!state.journalNotesLoaded && state.db && typeof journalNotesFor==="function"){ /* las notas llegan después; se pinta igual */ }
  var all = j18AllDays(), days = j18Filtered(), per = state.j18Per || "todo", src = state.j18Src || "todo", sec = state.j18Sec || "";
  var secs = {}; all.forEach(function(d){ j18Blocks(d).forEach(function(b){ if(b.src==="seccion") secs[j18Section(b.title)] = (secs[j18Section(b.title)]||0) + 1; }); });
  var nSec = days.reduce(function(a, x){ return a + x.blocks.filter(function(b){ return b.src==="seccion"; }).length; }, 0);
  var nWords = days.reduce(function(a, x){ return a + x.blocks.reduce(function(s, b){ return s + j18Words(b.text); }, 0); }, 0);
  var tools = '<section class="card j18-tools tv-span-all"><div class="j18-tools-r">'+
      '<label class="j18-f"><span>Periodo</span><select data-j18="per">'+[["todo","Todo mi diario"],["mes","Este mes"],["30","Últimos 30 días"],["90","Últimos 3 meses"],["rango","Elegir fechas"]].map(function(o){ return '<option value="'+o[0]+'"'+(per===o[0] ? ' selected' : '')+'>'+o[1]+'</option>'; }).join('')+'</select></label>'+
      (per==="rango" ? '<label class="j18-f"><span>Desde</span><input type="date" data-j18="from" value="'+esc(j18Range()[0])+'"></label><label class="j18-f"><span>Hasta</span><input type="date" data-j18="to" value="'+esc(j18Range()[1])+'"></label>' : '')+
      '<label class="j18-f"><span>Sección</span><select data-j18="sec"><option value="">Todas</option>'+Object.keys(secs).sort().map(function(s){ return '<option'+(sec===s ? ' selected' : '')+'>'+esc(s)+'</option>'; }).join('')+'</select></label>'+
      '<label class="j18-f j18-q"><span>Buscar</span><input type="search" data-j18="q" value="'+esc(state.j18Q||'')+'" placeholder="Una palabra, un nombre…"></label>'+
    '</div>'+
    '<div class="j18-src" role="radiogroup" aria-label="Origen">'+[["todo","Todo"],["yo","Lo que escribí"],["seccion","De otras secciones"],["whatsapp","WhatsApp"]].map(function(o){ var on = src===o[0]; return '<button type="button" role="radio" class="tv-chip'+(on ? ' active' : '')+'" aria-checked="'+on+'" data-j18-src="'+o[0]+'">'+o[1]+'</button>'; }).join('')+'</div>'+
    '<div class="j18-sum"><span><b>'+days.length+'</b> '+(days.length===1 ? 'día' : 'días')+'</span><span><b>'+nSec+'</b> desde otras secciones</span><span><b>'+tvKgFmt(nWords)+'</b> palabras</span>'+
      '<button type="button" class="btn primary" data-j18-pdf'+(days.length ? '' : ' disabled')+'>'+iconSVG('download',14)+'<span>Descargar PDF</span></button></div>'+
  '</section>';
  if(!all.length) return tools+'<div class="card community-empty-cta tv-span-all">'+iconSVG('cuaderno',28)+'<p class="sub" style="margin-top:8px;">Tu diario está vacío. Escribe tu primera página o usa «Enviar a mi diario» en cualquier actividad.</p><button type="button" class="btn primary" data-journal-subtab="escribir">'+iconSVG('edit',14)+'<span>Escribir hoy</span></button></div>';
  if(!days.length) return tools+'<div class="card community-empty-cta tv-span-all">'+iconSVG('search',28)+'<p class="sub" style="margin-top:8px;">No hay nada con estos filtros. Prueba otro periodo u origen.</p></div>';
  var html = tools, lastYm = "";
  days.forEach(function(x){
    var ym = x.d.slice(0,7);
    if(ym!==lastYm){ if(lastYm) html += '</div>'; html += '<h2 class="j18-month tv-span-all">'+esc(j18MonthLabel(ym))+'</h2><div class="j18-days tv-span-all">'; lastYm = ym; }
    var w = x.blocks.reduce(function(s, b){ return s + j18Words(b.text); }, 0);
    html += '<article class="card j18-day"><header class="j18-day-h"><div><b>'+esc(j18Cap(fmtDateLong(x.d)))+'</b><small>'+w+(w===1 ? ' palabra' : ' palabras')+' · '+x.blocks.length+(x.blocks.length===1 ? ' entrada' : ' entradas')+'</small></div>'+
      '<button type="button" class="btn ghost" data-j18-open="'+x.d+'">'+iconSVG('edit',13)+'<span>Abrir</span></button></header>'+
      x.blocks.map(j18BlockHTML).join('')+'</article>';
  });
  return html + '</div>';
}

/* ---------- PDF (imprimir → guardar como PDF) ---------- */
function j18PrintHTML(){
  var days = j18Filtered().slice().reverse(), acct = (typeof tvAcct==="function" ? tvAcct() : {}) || {}, name = [acct.name, acct.last].filter(Boolean).join(' ');
  var r = j18Range(), per = state.j18Per || "todo";
  var range = per==="todo" ? (days.length ? 'Del '+fmtDateLong(days[0].d)+' al '+fmtDateLong(days[days.length-1].d) : '') : 'Del '+fmtDateLong(r[0])+' al '+fmtDateLong(r[1]);
  var months = {}; days.forEach(function(x){ var ym = x.d.slice(0,7); months[ym] = (months[ym]||0) + 1; });
  var html = '<section class="j18p-cover"><p class="j18p-k">The Value</p><h1>Mi diario</h1>'+(name ? '<p class="j18p-name">'+esc(name)+'</p>' : '')+'<p class="j18p-range">'+esc(range)+'</p>'+
    '<p class="j18p-meta">'+days.length+(days.length===1 ? ' día' : ' días')+' · '+days.reduce(function(a, x){ return a + x.blocks.reduce(function(s, b){ return s + j18Words(b.text); }, 0); }, 0)+' palabras</p>'+
    '<div class="j18p-toc"><h2>Contenido</h2><ul>'+Object.keys(months).map(function(ym){ return '<li><span>'+esc(j18MonthLabel(ym))+'</span><span>'+months[ym]+(months[ym]===1 ? ' día' : ' días')+'</span></li>'; }).join('')+'</ul></div></section>';
  var lastYm = "";
  days.forEach(function(x){
    var ym = x.d.slice(0,7);
    if(ym!==lastYm){ html += '<h2 class="j18p-month">'+esc(j18MonthLabel(ym))+'</h2>'; lastYm = ym; }
    html += '<article class="j18p-day"><h3>'+esc(j18Cap(fmtDateLong(x.d)))+'</h3>'+x.blocks.map(function(b){
      return '<div class="j18p-b'+(b.src==="yo" ? '' : ' is-other')+'">'+(b.src==="yo" ? '' : '<p class="j18p-src">'+esc(b.title)+(b.time ? ' · '+esc(b.time) : '')+'</p>')+j18Para(b.text)+'</div>';
    }).join('')+'</article>';
  });
  return html;
}
function j18Print(){
  var old = document.getElementById('j18-print'); if(old) old.remove();
  var box = document.createElement('div'); box.id = 'j18-print'; box.setAttribute('aria-hidden', 'true'); box.innerHTML = j18PrintHTML();
  document.body.appendChild(box);
  var prevTitle = document.title; document.title = 'Mi diario · The Value';
  document.documentElement.classList.add('j18-printing');
  function done(){ document.documentElement.classList.remove('j18-printing'); document.title = prevTitle; var b = document.getElementById('j18-print'); if(b) b.remove(); window.removeEventListener('afterprint', done); }
  window.addEventListener('afterprint', done);
  tvToast('Elige «Guardar como PDF» en la ventana que se abre.', 'ok');
  setTimeout(function(){ try{ window.print(); }catch(e){ done(); } setTimeout(function(){ if(document.documentElement.classList.contains('j18-printing') && !window.matchMedia('print').matches){ /* algunos navegadores no avisan afterprint */ } }, 1000); }, 120);
}

/* ---------- Vista ---------- */
var _j18Head = journalHeadHTML;
journalHeadHTML = function(){
  return _j18Head().replace('<h1 class="icp-greeting-title">Mi diario</h1>', '<div class="j18-head"><h1 class="icp-greeting-title">Mi diario</h1><button type="button" class="btn" data-j18-gopdf>'+iconSVG('download',14)+'<span>Descargar PDF</span></button></div>')
    .replace('lo que pensaste y lo que sentiste cada día.', 'lo que pensaste y lo que sentiste cada día. En «Leer mi diario» ves todo, también lo que envías desde otras secciones.');
};
var _j18Render = renderJournal;
renderJournal = function(){
  if(state.journalSubtab!=="leer" || !state.journalEntriesLoaded) return _j18Render.apply(this, arguments);
  $("#main").innerHTML = journalHeadHTML() + j18ReadHTML();
  $all('[data-journal-subtab]').forEach(function(btn){ btn.addEventListener('click', function(){ state.journalSubtab = btn.getAttribute('data-journal-subtab'); renderJournal(); }); });
};
document.addEventListener('click', function(e){
  var t = e.target && e.target.closest ? e.target : null; if(!t || state.activeTab!=="journal") return;
  var b;
  if((b = t.closest('[data-j18-src]'))){ state.j18Src = b.getAttribute('data-j18-src'); renderJournal(); return; }
  if((b = t.closest('[data-j18-open]'))){ state.selectedDate = b.getAttribute('data-j18-open'); state.journalSubtab = "escribir"; renderAll(); window.scrollTo(0, 0); return; }
  if(t.closest('[data-j18-pdf]')){ j18Print(); return; }
  if(t.closest('[data-j18-gopdf]')){ if(state.journalSubtab!=="leer"){ state.journalSubtab = "leer"; renderJournal(); } setTimeout(j18Print, 60); return; }
});
document.addEventListener('change', function(e){
  var el = e.target; if(!el || !el.getAttribute || state.activeTab!=="journal") return;
  var k = el.getAttribute('data-j18'); if(!k || k==="q") return;
  if(k==="per") state.j18Per = el.value; else if(k==="sec") state.j18Sec = el.value; else if(k==="from") state.j18From = el.value; else if(k==="to") state.j18To = el.value;
  renderJournal();
});
document.addEventListener('input', debounce(function(e){
  var el = e.target; if(!el || !el.getAttribute || el.getAttribute('data-j18')!=="q") return;
  state.j18Q = el.value; renderJournal();
  var q = document.querySelector('[data-j18="q"]'); if(q){ try{ q.focus(); q.setSelectionRange(q.value.length, q.value.length); }catch(err){} }
}, 350));

/* El calendario marca también los días con entradas de otras secciones */
var _j18Cal = journalCalendarioHTML;
journalCalendarioHTML = function(){
  var h = _j18Cal();
  return h.replace(/<button type="button" class="(journal-cal-cell[^"]*has-entry[^"]*)" data-journal-cal-day="(\d{4}-\d{2}-\d{2})">/g, function(m, cls, d){
    var other = j18Blocks(d).some(function(b){ return b.src!=="yo"; });
    return '<button type="button" class="'+cls+(other ? ' j18-has-other' : '')+'" data-journal-cal-day="'+d+'">';
  }).replace(/(<p class="sub" style="margin:14px 0 0;">)/, '<p class="sub j18-cal-leg"><span class="j18-dot"></span> = también hay entradas de otras secciones</p>$1');
};
