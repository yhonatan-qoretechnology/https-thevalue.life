/* ================= ICP: Inteligencia y Crecimiento Personal ================= */

/* ---- helpers: talleres ---- */
function icpWorkshopHours(w){
  var log = w.dailyLog||[];
  var sum = log.reduce(function(s,e){return s+(parseFloat(e.hours)||0);},0);
  return Math.round((sum + (parseFloat(w.baseHours)||0))*100)/100;
}
function fmtHoursMinutes(h){
  h = parseFloat(h)||0;
  var totalMin = Math.round(h*60);
  var hh = Math.floor(totalMin/60);
  var mm = totalMin%60;
  if(hh<=0) return mm+" min";
  if(mm===0) return hh+" h";
  return hh+" h "+mm+" min";
}
function icpWorkshopsHoursOn(dateISO){
  var sum = 0;
  state.icpWorkshops.forEach(function(w){
    (w.dailyLog||[]).forEach(function(e){ if(e.date===dateISO) sum += (parseFloat(e.hours)||0); });
  });
  return Math.round(sum*100)/100;
}
function icpWorkshopsWeekStats(){
  var d = todayISO();
  var hours7 = 0;
  for(var i=0;i<7;i++){ hours7 += icpWorkshopsHoursOn(addDaysISO(d,-i)); }
  var streak = 0; var dd = todayISO();
  while(icpWorkshopsHoursOn(dd)>0){ streak++; dd = addDaysISO(dd,-1); if(dayNumberFor(dd)<1) break; }
  return { hours7: Math.round(hours7*100)/100, streak: streak };
}
function icpWorkshopProgressPct(w){
  if(w.targetHours && parseFloat(w.targetHours)>0){
    return clamp(icpWorkshopHours(w)/parseFloat(w.targetHours)*100,0,100);
  }
  if(w.startDate && w.endDate){
    var start = parseISO(w.startDate), end = parseISO(w.endDate), now = new Date();
    if(end<=start) return null;
    return clamp((now-start)/(end-start)*100,0,100);
  }
  return null;
}
function icpAllWorkshopCategories(){
  var set={};
  state.icpWorkshops.forEach(function(w){ if(w.category) set[w.category]=true; });
  return Object.keys(set).sort();
}
function icpTotalHours(){
  return Math.round(state.icpWorkshops.reduce(function(s,w){return s+icpWorkshopHours(w);},0)*100)/100;
}
function icpCompletedWorkshopsCount(){ return state.icpWorkshops.filter(function(w){return w.status==="completado";}).length; }
function icpEnCursoWorkshopsCount(){ return state.icpWorkshops.filter(function(w){return w.status==="en_curso";}).length; }

/* ---- helpers: creencias (68 fijas + 10 código personal) ---- */
function icpBeliefRating(id){
  var r = state.icpBeliefRatings[id];
  return (r && typeof r.value==="number") ? r.value : 5;
}
function icpBeliefHistory(id){
  var r = state.icpBeliefRatings[id];
  return (r && r.log) ? r.log : [];
}
function icpBeliefCategoryAverages(){
  var sums={}, counts={};
  ICP_BELIEF_CATEGORIES_FIXED.forEach(function(c){ sums[c.id]=0; counts[c.id]=0; });
  state.icpBeliefsList.forEach(function(b){ sums[b.cat]+=icpBeliefRating(b.id); counts[b.cat]++; });
  var out={};
  ICP_BELIEF_CATEGORIES_FIXED.forEach(function(c){ out[c.label]= counts[c.id]? Math.round(sums[c.id]/counts[c.id]*10)/10 : 0; });
  return out;
}
function icpBeliefsAvgInteriorization(){
  var sum=0; state.icpBeliefsList.forEach(function(b){ sum+=icpBeliefRating(b.id); });
  return state.icpBeliefsList.length? Math.round(sum/state.icpBeliefsList.length*10)/10 : 0;
}
function icpBeliefsWorkingCount(){ return state.icpBeliefsList.filter(function(b){return icpBeliefRating(b.id)<7;}).length; }
function icpBeliefsStats(){
  // Programas v2: el repaso diario es el de las 37 sugerencias (Tareas diarias → Creencias → Sugerencias)
  var ids = tvSugerenciasAll().map(function(b){return b.id;});
  var total = ids.length;
  var day = getDay(state.selectedDate);
  if(!total) return {readToday:0, total:0, streak:0, index:0, days:0};
  var readToday = ids.filter(function(id){ return !!day.icpBeliefsRead[id]; }).length;
  var streak = 0; var d = todayISO();
  while(true){
    var dd = getDay(d);
    var cnt = ids.filter(function(id){ return !!dd.icpBeliefsRead[id]; }).length;
    if(cnt===total){ streak++; d=addDaysISO(d,-1); if(dayNumberFor(d)<1) break; } else break;
  }
  var keys = allDayKeysSorted().filter(function(k){ return dayNumberFor(k)>=dayNumberFor(todayISO())-29 && dayNumberFor(k)<=dayNumberFor(todayISO()); });
  var sum=0,count=0;
  keys.forEach(function(k){
    var dd = getDay(k);
    var cnt = ids.filter(function(id){ return !!dd.icpBeliefsRead[id]; }).length;
    sum += cnt/total*100; count++;
  });
  return { readToday:readToday, total:total, streak:streak, index: count? Math.round(sum/count):0, days:count };
}
function icpBeliefsListPersist(){
  if(state.db) uDoc("config/icpBeliefsList").update({items: state.icpBeliefsList}).catch(function(e){
    uDoc("config/icpBeliefsList").set({items: state.icpBeliefsList}).catch(function(e2){console.error("icpBeliefsList write failed",e2);});
  });
}
function addIcpBelief(cat, text){
  text = (text||"").trim();
  if(!text) return false;
  var id = "custom_"+Date.now()+"_"+Math.floor(Math.random()*999);
  state.icpBeliefsList.push({id:id, cat:cat, text:text});
  icpBeliefsListPersist();
  return true;
}
function updateIcpBeliefText(id, text){
  text = (text||"").trim();
  if(!text) return false;
  var b = state.icpBeliefsList.find(function(x){return x.id===id || String(x.id)===String(id);});
  if(!b) return false;
  b.text = text;
  icpBeliefsListPersist();
  return true;
}
function deleteIcpBelief(id){
  state.icpBeliefsList = state.icpBeliefsList.filter(function(x){return !(x.id===id || String(x.id)===String(id));});
  icpBeliefsListPersist();
}
function moveIcpBelief(id, dir){
  var idxGlobal = state.icpBeliefsList.findIndex(function(x){return String(x.id)===String(id);});
  if(idxGlobal<0) return;
  var cat = state.icpBeliefsList[idxGlobal].cat;
  var catIds = state.icpBeliefsList.filter(function(x){return x.cat===cat;}).map(function(x){return x.id;});
  var idx = catIds.map(String).indexOf(String(id)); // los ids fijos son números y el del botón llega como texto
  var swapIdx = idx+dir;
  if(idx<0 || swapIdx<0 || swapIdx>=catIds.length) return;
  var aIdx = state.icpBeliefsList.findIndex(function(x){return String(x.id)===String(catIds[idx]);});
  var bIdx = state.icpBeliefsList.findIndex(function(x){return String(x.id)===String(catIds[swapIdx]);});
  var tmp = state.icpBeliefsList[aIdx]; state.icpBeliefsList[aIdx]=state.icpBeliefsList[bIdx]; state.icpBeliefsList[bIdx]=tmp;
  icpBeliefsListPersist();
}

/* ---- helpers: pensamientos negativos ---- */
function icpFilteredThoughts(){
  var f = state.icpThoughtFilter;
  var list = state.icpThoughts.slice();
  if(f.category) list = list.filter(function(t){return t.category===f.category;});
  if(f.period && f.period!=="all"){
    var days = f.period==="week"?7:(f.period==="month"?30:(f.period==="90"?90:null));
    if(days){
      var cutoff = Date.now() - days*86400000;
      list = list.filter(function(t){ return new Date(t.datetime||0).getTime() >= cutoff; });
    }
  }
  return list.sort(function(a,b){ return new Date(b.datetime||0) - new Date(a.datetime||0); });
}
function icpThoughtsByCategory(list){
  var counts={}; list.forEach(function(t){ var c=t.category||"Otros"; counts[c]=(counts[c]||0)+1; });
  return counts;
}
function icpThoughtsByEmotion(list){
  var counts={}; list.forEach(function(t){ var e=t.emotion||"—"; counts[e]=(counts[e]||0)+1; });
  return counts;
}
function icpTopRepeatedThoughts(list,n){
  var counts={};
  list.forEach(function(t){
    var key=(t.text||"").trim().toLowerCase(); if(!key) return;
    counts[key]=counts[key]||{count:0,text:t.text};
    counts[key].count++;
  });
  return Object.keys(counts).map(function(k){return counts[k];})
    .filter(function(x){return x.count>1;})
    .sort(function(a,b){return b.count-a.count;})
    .slice(0,n||5);
}
function icpAvgIntensity(list){
  if(!list.length) return 0;
  return Math.round(list.reduce(function(s,t){return s+(parseFloat(t.intensity)||0);},0)/list.length*10)/10;
}
function icpDailySeries(list,days){
  var out=[]; var today=todayISO();
  for(var i=days-1;i>=0;i--){
    var d = addDaysISO(today,-i);
    var count = list.filter(function(t){ return (t.datetime||"").slice(0,10)===d; }).length;
    out.push({date:d, count:count});
  }
  return out;
}

/* ---- loading gate ---- */
function icpLoaded(){
  return state.icpThoughtsLoaded && state.icpNegCategoriesLoaded && state.icpBeliefsLoaded;
}

/* ---- dashboard (helper usado también por Físico) ---- */
function icpStatRow(label,value){
  return '<div class="row between" style="padding:7px 0;border-bottom:1px solid var(--border);"><span style="font-size:13.5px;color:var(--muted);">'+esc(label)+'</span><span class="mono" style="font-weight:700;">'+esc(String(value))+'</span></div>';
}

/* ---- catálogo de talleres ---- */
function icpWorkshopCardHTML(w){
  var hours = icpWorkshopHours(w);
  var pct = icpWorkshopProgressPct(w);
  var chipClass = ICP_WORKSHOP_STATUS_CHIP[w.status]||'si';
  var open = !!(state.icpWorkshopOpen && state.icpWorkshopOpen[w.id]);
  var details = '';
  if(open){
    details =
      '<textarea data-w-desc="'+w.id+'" placeholder="Descripción" style="min-height:36px;font-size:12.5px;margin-top:8px;">'+esc(w.description)+'</textarea>'+
      '<div class="row wrap" style="gap:8px;">'+
        '<input type="text" data-w-inst="'+w.id+'" value="'+esc(w.institution)+'" placeholder="Institución / autor" style="flex:1;min-width:120px;font-size:12.5px;">'+
        '<input type="text" data-w-cat="'+w.id+'" value="'+esc(w.category)+'" placeholder="Categoría" style="flex:1;min-width:100px;font-size:12.5px;">'+
      '</div>'+
      '<div class="row wrap" style="gap:8px;">'+
        '<label style="font-size:11px;color:var(--muted);flex:1;min-width:100px;">Inicio<input type="date" data-w-start="'+w.id+'" value="'+(w.startDate||"")+'" style="width:100%;margin-top:2px;"></label>'+
        '<label style="font-size:11px;color:var(--muted);flex:1;min-width:100px;">Fin<input type="date" data-w-end="'+w.id+'" value="'+(w.endDate||"")+'" style="width:100%;margin-top:2px;"></label>'+
      '</div>'+
      '<div class="row wrap" style="gap:8px;align-items:center;">'+
        '<label style="font-size:11px;color:var(--muted);">Horas previas<input type="number" min="0" step="0.5" data-w-base="'+w.id+'" value="'+(w.baseHours||0)+'" style="width:70px;display:block;"></label>'+
        '<label style="font-size:11px;color:var(--muted);">Objetivo (h)<input type="number" min="0" step="0.5" data-w-target="'+w.id+'" value="'+(w.targetHours||"")+'" style="width:70px;display:block;"></label>'+
      '</div>'+
      (pct!=null ? '<div class="progress"><span style="width:'+Math.round(pct)+'%;"></span></div>' : '')+
      '<div class="row" style="gap:6px;align-items:center;margin-top:8px;"><span style="font-size:11px;color:var(--muted);">Valoración</span><input type="range" min="1" max="10" value="'+(w.rating||5)+'" data-w-rating="'+w.id+'" style="width:70px;"><span class="v mono" data-w-rating-out="'+w.id+'" style="font-size:12px;">'+(w.rating||5)+'</span></div>'+
      '<textarea data-w-learn="'+w.id+'" placeholder="Principales aprendizajes o conclusiones" style="min-height:36px;font-size:12.5px;">'+esc(w.learnings)+'</textarea>';
  }
  return '<div class="list-item" style="flex-direction:column;align-items:stretch;gap:8px;padding:12px 0;">'+
    '<div class="row between" style="align-items:flex-start;">'+
      '<span class="status-chip si" style="flex:none;margin-top:3px;">'+(ICP_CATALOGO_TIPO_LABEL[w.tipo]||"Taller")+'</span>'+
      '<input type="text" data-w-name="'+w.id+'" value="'+esc(w.name)+'" style="flex:1;font-weight:700;font-size:14px;border:none;background:transparent;padding:2px 0;">'+
      '<button class="btn ghost danger" data-w-del="'+w.id+'" style="flex:none;">'+iconSVG('close',13)+'</button>'+
    '</div>'+
    '<div class="row between" style="align-items:center;gap:8px;flex-wrap:wrap;">'+
      '<button class="status-chip '+chipClass+'" data-w-cycle="'+w.id+'">'+ICP_WORKSHOP_STATUS_LABEL[w.status]+'</button>'+
      '<button class="btn ghost" data-w-toggle="'+w.id+'" style="font-size:12px;">'+(open?'Ocultar detalles ▲':fmtHoursMinutes(hours)+' · ver detalles ▼')+'</button>'+
      '<button class="btn ghost" data-w-share="'+w.id+'" style="font-size:12px;">'+iconSVG('users',13)+'<span>Compartir</span></button>'+
    '</div>'+
    details+
  '</div>';
}
var ICP_CATALOGO_TIPOS = [
  {id:"", label:"Todos"},
  {id:"taller", label:"Talleres"},
  {id:"libro", label:"Libros"},
  {id:"curso", label:"Cursos"}
];
var ICP_CATALOGO_TIPO_LABEL = {taller:"Taller", libro:"Libro", curso:"Curso"};
var CATALOGO_SUGERENCIAS = [
  {tipo:"taller", name:"Mentalidad de abundancia en 7 días", category:"Mentalidad", desc:"Un taller corto para empezar a interpretar la vida desde las posibilidades."},
  {tipo:"taller", name:"Fundamentos de inteligencia emocional", category:"Emociones", desc:"Herramientas básicas para reconocer y gestionar lo que sientes."},
  {tipo:"libro", name:"El hombre en busca de sentido — Viktor Frankl", category:"Propósito", desc:"Un clásico sobre encontrar sentido incluso en las circunstancias más difíciles."},
  {tipo:"libro", name:"Los 7 hábitos de la gente altamente efectiva — Stephen Covey", category:"Hábitos", desc:"Principios de carácter y efectividad personal, muy citados en toda la app."},
  {tipo:"curso", name:"Diseña tu visión de vida", category:"Visualización", desc:"Un curso para construir una visión clara de tu futuro en todas sus dimensiones."},
  {tipo:"curso", name:"Transformación de creencias limitantes", category:"Creencias", desc:"Identifica y transforma las creencias que condicionan tus decisiones."}
];
function icpWorkshopFormHTML(){
  return '<div class="card"><h2>+ Nuevo taller, libro o curso</h2><p class="sub">Agrégalo con lo básico; completa el resto directamente en su tarjeta.</p>'+
    '<div class="stack">'+
      '<input type="text" id="icp-new-w-name" placeholder="Nombre">'+
      '<select id="icp-new-w-tipo">'+ICP_CATALOGO_TIPOS.filter(function(t){return t.id;}).map(function(t){return '<option value="'+t.id+'">'+esc(ICP_CATALOGO_TIPO_LABEL[t.id])+'</option>';}).join('')+'</select>'+
      '<input type="text" id="icp-new-w-cat" placeholder="Categoría (opcional)">'+
      '<button class="btn primary" id="icp-new-w-add">Agregar</button>'+
    '</div>'+
  '</div>';
}
function catalogoSugerenciasHTML(){
  return '<div class="card"><h2>Sugerencias</h2><p class="sub">Talleres, libros y cursos que te proponemos para empezar — agrégalos a tu catálogo con un toque.</p>'+
    '<div class="stack">'+CATALOGO_SUGERENCIAS.map(function(s,i){
      return '<div class="list-item" style="align-items:flex-start;gap:10px;">'+
        '<div style="flex:1;min-width:0;"><span class="status-chip si" style="margin-bottom:4px;display:inline-block;">'+ICP_CATALOGO_TIPO_LABEL[s.tipo]+'</span>'+
        '<div style="font-weight:700;font-size:13.5px;">'+esc(s.name)+'</div>'+
        '<div class="sub" style="margin-top:2px;">'+esc(s.desc)+'</div></div>'+
        '<button type="button" class="btn ghost" data-sug-add="'+i+'" style="flex:none;">'+iconSVG('plus',13)+'<span>Añadir</span></button>'+
      '</div>';
    }).join('')+'</div>'+
  '</div>';
}
function icpCatalogoHTML(){
  var tipoFilter = state.icpCatalogFilter.tipo||"";
  var list = state.icpWorkshops.filter(function(w){ return !tipoFilter || w.tipo===tipoFilter; });
  list.sort(function(a,b){ return (b.startDate||"").localeCompare(a.startDate||""); });

  var html = catalogoSugerenciasHTML();

  html += '<div class="card">'+
    '<div class="row wrap" style="gap:6px;margin-bottom:10px;">'+ICP_CATALOGO_TIPOS.map(function(t){
      return '<button type="button" class="status-chip '+(tipoFilter===t.id?'logrado':'si')+'" data-cat-tipo-filter="'+t.id+'">'+esc(t.label)+'</button>';
    }).join('')+'</div>'+
    '<p class="sub" style="margin-bottom:10px;">'+fmtHoursMinutes(icpTotalHours())+' totales invertidas en '+list.length+' elemento'+(list.length===1?'':'s')+' de tu catálogo</p>'+
    (list.length ? '<div class="stack">'+list.map(icpWorkshopCardHTML).join('')+'</div>' : '<p class="sub" style="text-align:center;">Todavía no has agregado nada aquí. Agrega el primero abajo o elige una sugerencia.</p>')+
  '</div>';

  html += icpWorkshopFormHTML();
  return html;
}
function wireICPCatalogo(){
  function saveWorkshop(id, patch){
    var w = state.icpWorkshops.find(function(x){return x.id===id;});
    if(!w) return;
    Object.assign(w, patch);
    w._localUpdatedAt = Date.now();
    if(state.db) uColl("icpWorkshops").doc(id).update(patch).catch(function(e){ uColl("icpWorkshops").doc(id).set(w); });
  }
  $all('[data-w-toggle]').forEach(function(btn){
    btn.addEventListener('click', function(){
      var id = btn.getAttribute('data-w-toggle');
      state.icpWorkshopOpen = state.icpWorkshopOpen || {};
      state.icpWorkshopOpen[id] = !state.icpWorkshopOpen[id];
      renderCatalogo();
    });
  });

  $all('[data-w-name]').forEach(function(inp){ inp.addEventListener('input', debounce(function(){ saveWorkshop(inp.getAttribute('data-w-name'), {name:inp.value}); },500)); });
  $all('[data-w-desc]').forEach(function(inp){ inp.addEventListener('input', debounce(function(){ saveWorkshop(inp.getAttribute('data-w-desc'), {description:inp.value}); },500)); });
  $all('[data-w-inst]').forEach(function(inp){ inp.addEventListener('input', debounce(function(){ saveWorkshop(inp.getAttribute('data-w-inst'), {institution:inp.value}); },500)); });
  $all('[data-w-cat]').forEach(function(inp){ inp.addEventListener('input', debounce(function(){ saveWorkshop(inp.getAttribute('data-w-cat'), {category:inp.value}); },500)); });
  $all('[data-w-start]').forEach(function(inp){ inp.addEventListener('change', function(){ saveWorkshop(inp.getAttribute('data-w-start'), {startDate:inp.value}); renderCatalogo(); }); });
  $all('[data-w-end]').forEach(function(inp){ inp.addEventListener('change', function(){ saveWorkshop(inp.getAttribute('data-w-end'), {endDate:inp.value}); renderCatalogo(); }); });
  $all('[data-w-base]').forEach(function(inp){ inp.addEventListener('input', debounce(function(){ saveWorkshop(inp.getAttribute('data-w-base'), {baseHours:parseFloat(inp.value)||0}); renderCatalogo(); },500)); });
  $all('[data-w-target]').forEach(function(inp){ inp.addEventListener('input', debounce(function(){ saveWorkshop(inp.getAttribute('data-w-target'), {targetHours:parseFloat(inp.value)||0}); renderCatalogo(); },500)); });
  $all('[data-w-learn]').forEach(function(inp){ inp.addEventListener('input', debounce(function(){ saveWorkshop(inp.getAttribute('data-w-learn'), {learnings:inp.value}); },500)); });
  $all('[data-w-rating]').forEach(function(inp){
    inp.addEventListener('input', debounce(function(){
      var id = inp.getAttribute('data-w-rating'); var val = parseInt(inp.value,10);
      var out = $('[data-w-rating-out="'+id+'"]'); if(out) out.textContent = val;
      saveWorkshop(id, {rating:val});
    },300));
  });
  $all('[data-w-cycle]').forEach(function(btn){
    btn.addEventListener('click', function(){
      var id = btn.getAttribute('data-w-cycle');
      var w = state.icpWorkshops.find(function(x){return x.id===id;});
      if(!w) return;
      var idx = ICP_WORKSHOP_STATUS.indexOf(w.status);
      saveWorkshop(id, {status: ICP_WORKSHOP_STATUS[(idx+1)%ICP_WORKSHOP_STATUS.length]});
      renderCatalogo();
    });
  });
  $all('[data-w-del]').forEach(function(btn){
    btn.addEventListener('click', function(){
      armDangerButton(btn, "¿Eliminar? Toca de nuevo", function(){
        var id = btn.getAttribute('data-w-del');
        state.icpWorkshops = state.icpWorkshops.filter(function(x){return x.id!==id;});
        if(state.db) uColl("icpWorkshops").doc(id).delete().catch(function(e){console.error(e);});
        renderCatalogo();
      });
    });
  });
  function addWorkshop(prefill){
    prefill = prefill || {};
    var nameInp = $('#icp-new-w-name'); var catInp = $('#icp-new-w-cat'); var tipoInp = $('#icp-new-w-tipo');
    var name = prefill.name || nameInp.value.trim(); if(!name) return;
    var tipo = prefill.tipo || (tipoInp ? tipoInp.value : "taller");
    var category = prefill.category!=null ? prefill.category : catInp.value.trim();
    var id = "icpw_"+Date.now()+"_"+Math.floor(Math.random()*999);
    var w = {id:id, name:name, tipo:tipo, description:prefill.desc||"", institution:"", category:category, startDate:todayISO(), endDate:"", status:"en_curso", baseHours:0, targetHours:0, rating:5, learnings:"", dailyLog:[], _localUpdatedAt:Date.now()};
    state.icpWorkshops.push(w);
    if(state.db) uColl("icpWorkshops").doc(id).set({name:w.name,tipo:w.tipo,description:w.description,institution:"",category:w.category,startDate:w.startDate,endDate:"",status:"en_curso",baseHours:0,targetHours:0,rating:5,learnings:"",dailyLog:[]}).then(function(){
      var w2 = state.icpWorkshops.find(function(x){return x.id===id;}); if(w2) w2._localUpdatedAt = Date.now();
    }).catch(function(e){
      console.error("addWorkshop write failed",e);
      state.dbErrors.icpWorkshopsWrite = (e && e.code) ? e.code : ("err:"+(e&&e.message?e.message:e));
      onDataChange();
    });
    renderCatalogo();
  }
  $('#icp-new-w-add').addEventListener('click', function(){ addWorkshop(); });
  $('#icp-new-w-name').addEventListener('keydown', function(e){ if(e.key==="Enter") addWorkshop(); });
  $all('[data-cat-tipo-filter]').forEach(function(btn){
    btn.addEventListener('click', function(){
      state.icpCatalogFilter.tipo = btn.getAttribute('data-cat-tipo-filter');
      renderCatalogo();
    });
  });
  $all('[data-sug-add]').forEach(function(btn){
    btn.addEventListener('click', function(){
      var s = CATALOGO_SUGERENCIAS[parseInt(btn.getAttribute('data-sug-add'),10)];
      if(s) addWorkshop({name:s.name, tipo:s.tipo, category:s.category, desc:s.desc});
    });
  });
  $all('[data-w-share]').forEach(function(btn){
    btn.addEventListener('click', function(){
      var id = btn.getAttribute('data-w-share');
      var w = state.icpWorkshops.find(function(x){return x.id===id;});
      if(!w) return;
      var tipoLabel = (ICP_CATALOGO_TIPO_LABEL[w.tipo]||"Taller").toLowerCase();
      communityCreatePost({ sourceModule:"icpWorkshops", sourceLabel:w.name, category:"Experiencia y aprendizaje",
        text:"Estoy explorando un "+tipoLabel+" en mi catálogo: \""+w.name+"\"."+(w.category?(" ("+w.category+")"):"")+" 📚" });
      state.activeTab = "comunidad";
      renderAll();
    });
  });
}
function renderCatalogo(){
  var catTitle = sectionTitleHTML("Catálogo","Un lugar para descubrir talleres, libros y cursos — o crear los tuyos y compartirlos con la comunidad");
  if(!state.icpWorkshopsLoaded){
    var elapsed = state.subscribeStartedAt ? (Date.now()-state.subscribeStartedAt) : 0;
    $("#main").innerHTML = catTitle + loadingOrStuckCard("Catálogo", elapsed<=10000);
    wireSubnavDropdowns();
    var rb = $('#retry-db-load'); if(rb) rb.addEventListener('click', function(){ initDb(); });
    if(elapsed<=10000) setTimeout(function(){ if(state.activeTab==="catalogo" && !state.icpWorkshopsLoaded) renderCatalogo(); }, 2000);
    return;
  }
  $("#main").innerHTML = catTitle + tvCoursesSectionHTML() + icpCatalogoHTML();
  wireSubnavDropdowns();
  wireICPCatalogo();
}

/* ---- talleres en curso ---- */
var icpLogSelectedWorkshop = "";
function icpEnCursoHTML(){
  var list = state.icpWorkshops.filter(function(w){return w.status==="en_curso";});
  var html = '';
  if(!list.length){
    html += '<div class="card empty">No tienes talleres marcados como "En curso". Agrégalos desde el Catálogo de talleres.</div>';
    return html;
  }
  var selectedWid = list.some(function(w){return w.id===icpLogSelectedWorkshop;}) ? icpLogSelectedWorkshop : list[0].id;
  html += '<div class="card">'+
    '<h2>Registrar dedicación</h2><p class="sub">Elige el taller, la fecha y los minutos que le dedicaste</p>'+
    '<div class="row wrap" style="gap:8px;margin-top:4px;">'+
      '<select id="icp-log-workshop" style="flex:2;min-width:160px;">'+
        list.map(function(w){return '<option value="'+w.id+'" '+(w.id===selectedWid?'selected':'')+'>'+esc(w.name)+'</option>';}).join('')+
      '</select>'+
      '<input type="date" id="icp-log-date" value="'+todayISO()+'" style="flex:1;min-width:120px;">'+
    '</div>'+
    '<div class="row wrap" style="gap:8px;margin-top:8px;">'+
      '<input type="number" min="1" step="1" id="icp-log-minutes" placeholder="Minutos dedicados" style="flex:1;min-width:120px;">'+
      '<input type="text" id="icp-log-desc" placeholder="¿Qué trabajaste? (opcional)" style="flex:2;min-width:160px;">'+
    '</div>'+
    '<p id="icp-log-error" class="sub" style="color:var(--danger);margin-top:8px;display:none;"></p>'+
    '<button class="btn primary" id="icp-log-add" style="margin-top:10px;width:100%;">Registrar dedicación</button>'+
  '</div>';

  list.forEach(function(w){
    var hours = icpWorkshopHours(w);
    var pct = icpWorkshopProgressPct(w);
    var logWithIdx = (w.dailyLog||[]).map(function(e,i){return {e:e,i:i};}).sort(function(a,b){return (b.e.date||"").localeCompare(a.e.date||"");});
    html += '<div class="card">'+
      '<div class="row between" style="align-items:flex-start;"><h2>'+esc(w.name)+'</h2>'+
        '<span class="row" style="gap:8px;flex:none;align-items:center;"><span class="mono" style="font-weight:700;">'+fmtHoursMinutes(hours)+'</span>'+
        '<button class="btn ghost" data-ec-w-done="'+w.id+'" title="Marcar como completado (sale de en curso, se queda en el catálogo)" style="flex:none;">'+iconSVG('check',13)+'</button></span>'+
      '</div>'+
      (w.category? '<p class="sub">'+esc(w.category)+'</p>' : '')+
      (pct!=null ? '<div class="progress"><span style="width:'+Math.round(pct)+'%;"></span></div>' : '')+
      '<div class="row between" style="margin-top:10px;"><span class="section-title" style="margin:0;">Historial de dedicación</span><span class="mono" style="font-size:12px;color:var(--muted);font-weight:700;">Total: '+fmtHoursMinutes(hours)+'</span></div>'+
      (logWithIdx.length ? '<div class="stack">'+logWithIdx.map(function(item){
        var e=item.e, i=item.i;
        return '<div class="row between" style="padding:6px 0;border-bottom:1px solid var(--border);"><span style="font-size:12.5px;color:var(--muted);flex:none;">'+fmtDateLong(e.date)+'</span><span style="font-size:13px;flex:1;margin:0 8px;">'+esc(e.description||"")+'</span><span class="mono" style="font-size:12.5px;flex:none;">'+fmtHoursMinutes(e.hours)+'</span><button class="btn ghost danger" data-log-del="'+w.id+'|'+i+'" style="flex:none;">'+iconSVG('close',13)+'</button></div>';
      }).join('')+'</div>' : '<p class="sub" style="text-align:center;">Todavía no registras dedicación diaria.</p>')+
    '</div>';
  });
  return html;
}
function wireICPEnCurso(){
  var wsSelect = $('#icp-log-workshop');
  if(wsSelect) wsSelect.addEventListener('change', function(){ icpLogSelectedWorkshop = wsSelect.value; });

  function showLogError(msg, badInp){
    var errEl = $('#icp-log-error');
    if(errEl){ errEl.textContent = msg; errEl.style.display = msg ? 'block' : 'none'; }
    var minInpEl = $('#icp-log-minutes');
    if(minInpEl) minInpEl.classList.remove('field-invalid');
    if(badInp){ badInp.classList.add('field-invalid'); badInp.focus(); }
  }
  function addLog(){
    var selInp = $('#icp-log-workshop'); var dateInp = $('#icp-log-date'); var minInp = $('#icp-log-minutes'); var descInp = $('#icp-log-desc');
    if(!selInp) return;
    var wid = selInp.value;
    if(!wid){ showLogError("Elige primero un taller de la lista."); return; }
    var rawMin = (minInp.value||"").trim().replace(',', '.');
    var minutes = parseFloat(rawMin);
    if(!rawMin || isNaN(minutes) || minutes<=0){
      showLogError("Escribe cuántos minutos le dedicaste hoy (un número mayor que 0).", minInp);
      return;
    }
    showLogError("");
    var hours = Math.round((minutes/60)*100)/100;
    var w = state.icpWorkshops.find(function(x){return x.id===wid;});
    if(!w){ showLogError("Ese taller ya no está disponible; vuelve a seleccionarlo."); return; }
    icpLogSelectedWorkshop = wid;
    w.dailyLog = w.dailyLog||[];
    w.dailyLog.push({date:dateInp.value||todayISO(), hours:hours, description:descInp.value.trim()});
    w._localUpdatedAt = Date.now();
    if(typeof gamAward==="function"){ gamAward("meditacion_"+wid+"_"+(w.dailyLog.length-1), gamXpValue("meditacion"), "Avance registrado en \""+(w.name||"un taller")+"\"", "book"); gamChallengesRefresh(); }
    if(state.db) uColl("icpWorkshops").doc(wid).update({dailyLog:w.dailyLog}).then(function(){
      var w2 = state.icpWorkshops.find(function(x){return x.id===wid;}); if(w2) w2._localUpdatedAt = Date.now();
    }).catch(function(e){
      uColl("icpWorkshops").doc(wid).set(w).catch(function(e2){
        console.error("addLog write failed",e2);
        state.dbErrors.icpWorkshopsWrite = (e2 && e2.code) ? e2.code : ("err:"+(e2&&e2.message?e2.message:e2));
        onDataChange();
      });
    });
    renderEvolucion();
  }
  var addBtn = $('#icp-log-add');
  if(addBtn) addBtn.addEventListener('click', addLog);
  $all('[data-ec-w-done]').forEach(function(btn){
    btn.addEventListener('click', function(){
      var id = btn.getAttribute('data-ec-w-done');
      var w = state.icpWorkshops.find(function(x){return x.id===id;});
      if(!w) return;
      // Esto solo saca el taller de "en curso" (lo marca completado); el taller sigue
      // existiendo en el Catálogo. Borrarlo del todo solo se hace desde el Catálogo.
      w.status = "completado";
      w._localUpdatedAt = Date.now();
      if(id===icpLogSelectedWorkshop) icpLogSelectedWorkshop = "";
      if(state.db) uColl("icpWorkshops").doc(id).update({status:"completado"}).catch(function(e){
        uColl("icpWorkshops").doc(id).set(w).catch(function(e2){console.error(e2);});
      });
      renderEvolucion();
    });
  });
  $all('[data-log-del]').forEach(function(btn){
    btn.addEventListener('click', function(){
      armDangerButton(btn, "¿Eliminar? Toca de nuevo", function(){
        var parts = btn.getAttribute('data-log-del').split('|');
        var wid=parts[0], idx=parseInt(parts[1],10);
        var w = state.icpWorkshops.find(function(x){return x.id===wid;});
        if(!w || !w.dailyLog) return;
        w.dailyLog.splice(idx,1);
        w._localUpdatedAt = Date.now();
        if(state.db) uColl("icpWorkshops").doc(wid).update({dailyLog:w.dailyLog}).then(function(){
          var w2 = state.icpWorkshops.find(function(x){return x.id===wid;}); if(w2) w2._localUpdatedAt = Date.now();
        }).catch(function(e){ uColl("icpWorkshops").doc(wid).set(w).catch(function(e2){console.error(e2);}); });
        renderEvolucion();
      });
    });
  });
}
/* ---- sistema de creencias: Sugerencias es la guía de las 37 creencias limitantes del documento
   "Creencias - Sugerencias" (ver tvSugerenciasHTML) — marcar "repasada hoy" alimenta racha/XP y
   "Trabajar esta creencia" la lleva a "Mis creencias" para transformarla y hacerle seguimiento. ---- */
function icpCreenciasActividadHTML(){ return tvSugerenciasHTML(); } // Programas v2: 37 creencias limitantes
function wireICPCreenciasActividad(){ tvSugerenciasWire(); }
/* Lleva una sugerencia de la guía a "Mis creencias": si ya se registró antes (mismo sourceBeliefId),
   abre esa misma ficha; si no, crea una nueva precargada con su categoría y texto. */
function icpBeliefTransformOpenFromSuggestion(suggestionId){
  var sug = tvSugerenciaById(suggestionId);
  var suggestion = sug ? null : state.icpBeliefsList.find(function(b){return String(b.id)===String(suggestionId);});
  var existing = state.icpBeliefTransforms.find(function(x){return String(x.sourceBeliefId)===String(suggestionId);});
  if(existing){
    state.icpBeliefTransformSelected = existing.id;
  } else {
    var id = "belief_"+Date.now()+"_"+Math.floor(Math.random()*999);
    // Una sugerencia de las 37 llega como "creencia actual" y su alternativa realista como punto de partida.
    var b = sug ?
      {id:id, cat:sug.cat||"", text:sug.texto, sourceBeliefId:suggestionId, transformed:sug.alternativa||"", createdAt:new Date().toISOString(), governs:{value:0,log:[]}, avance:{value:0,log:[]}} :
      {id:id, cat:(suggestion?suggestion.cat:""), text:"", sourceBeliefId:suggestionId, transformed:(suggestion?suggestion.text:""), createdAt:new Date().toISOString(), governs:{value:0,log:[]}, avance:{value:0,log:[]}};
    state.icpBeliefTransforms.push(b);
    if(state.db) uColl("icpBeliefTransforms").doc(id).set({cat:b.cat,text:b.text,sourceBeliefId:suggestionId,transformed:b.transformed,createdAt:b.createdAt,governs:b.governs,avance:b.avance}).catch(function(e){console.error(e);});
    state.icpBeliefTransformSelected = id;
  }
  state.diarioModuleViewBySubtab["diarioSubtab:creencias"] = "recursos";
  renderDiarioCreencias();
}

var CREENCIAS_MEDITACIONES = {"grabar": "lee despacio, unas 100 palabras por minuto, con un tono bajo y cálido. Respeta las pausas entre corchetes, por ejemplo <span class=\"med-pause\">20 s</span>. En el conteo de 1 a 10, di cada número tres veces: la primera con voz firme, la segunda más suave y la tercera muy bajito. Basta con el móvil y unos auriculares con micrófono. Ten un cuaderno a mano: cada guion termina con preguntas para escribir.", "notas": ["Las duraciones son estimaciones. Con pausas largas, cada meditación puede durar de 2 a 4 minutos más. Añade unos 15 minutos para escribir al terminar.", "Si alguna práctica remueve un dolor muy antiguo o muy intenso, detente y considera trabajarlo con un psicólogo."], "guiones": [{"id": "frase", "num": 1, "title": "La frase escondida", "phase": "Descubrir", "minutes": 14, "escribe": ["La frase, tal como apareció: «Creo que...».", "Su fuerza ahora mismo, de 0 a 10.", "Dónde la sentiste en el cuerpo.", "En qué otras situaciones de tu vida reconoces esa misma frase."], "cierre": "", "subtitle": "Descubrir la creencia que hay detrás de una emoción", "para": "pasar de «me siento mal» a la frase exacta que tu mente cree en ese momento.", "prepara": "una situación de los últimos días que te removiera. Un cliente que no pagó, un mensaje que dolió o una decisión que aplazaste."}, {"id": "banquillo", "num": 2, "title": "La creencia en el banquillo", "phase": "Cuestionar", "minutes": 17, "escribe": ["Las pruebas a favor, separando hechos de interpretaciones.", "Los momentos en que la creencia no se cumplió.", "Lo que te cuesta y lo que ganas al creerla.", "Tu «sentencia más justa» y la fuerza de la creencia antigua ahora, de 0 a 10."], "cierre": "", "subtitle": "Cuestionar una creencia", "para": "mirar una creencia como si fuera un acusado en un juicio justo, sin condenarla ni absolverla de antemano.", "prepara": "una de tus tres creencias principales, escrita en una frase corta, y un momento concreto en que la creyeras con fuerza."}, {"id": "parte", "num": 3, "title": "La parte que te frena", "phase": "Origen", "minutes": 16, "escribe": ["Cómo es la parte: forma, edad, sensación.", "Qué hace por ti y qué teme.", "La creencia que defiende, como «Creo que...».", "Cualquier pista sobre su origen, marcada como <i>hipótesis</i>.", "Qué pasaría si la próxima vez decidieras tú."], "cierre": "", "subtitle": "Conversar con el autosabotaje", "para": "conocer la parte de ti que aplaza, se pone a la defensiva o lo controla todo, y entender qué intenta evitar.", "prepara": "una conducta tuya que se repite y no te gusta. Por ejemplo, no reclamar un pago, posponer una llamada importante o explotar en una discusión."}, {"id": "nueva", "num": 4, "title": "Un día con la creencia nueva", "phase": "Construir", "minutes": 17, "escribe": ["La frase nueva y la fuerza con que la sientes ahora, de 0 a 10.", "La protesta interna que apareció, si apareció, para cuestionarla con la meditación 2.", "La acción de las próximas 24 horas, con día y hora.", "Mañana: qué pasó cuando la hiciste. Eso es una prueba real, no imaginada."], "cierre": "El ensayo mental prepara el terreno, pero la creencia nueva solo se asienta cuando la conducta da resultados en la vida real. Repite esta meditación antes de cada situación importante.", "subtitle": "Ensayar la perspectiva nueva", "para": "probar en la imaginación cómo piensas, sientes y actúas cuando vives desde la creencia nueva, para que la conducta te resulte familiar antes de hacerla.", "prepara": "tu «sentencia más justa» de la meditación 2 o una frase nueva que hayas elegido, y una situación real de los próximos días en la que vayas a ponerla a prueba. Funciona mejor si ya has cuestionado la creencia antigua."}]};
/* ---- Creencias → Actividad: las 4 meditaciones del documento «Meditaciones para descubrir
   creencias» (descubrir, cuestionar, origen, construir). Cada una trae para qué sirve, qué
   preparar, el guion completo, las preguntas para escribir al terminar (con notas privadas que se
   guardan solas) y el registro de veces practicada. Los audios se enchufan en
   CREENCIAS_MEDITACION_AUDIO cuando estén grabados (ruta de app/dev/Assets o URL). ---- */
var CREENCIAS_MEDITACION_AUDIO = { frase:null, banquillo:null, parte:null, nueva:null };
var MED_PHASE_TONE = { Reconocer:"lav", Descubrir:"lav", Cuestionar:"rose", Origen:"amber", Construir:"teal", Perdonar:"rose", Calma:"teal", Soltar:"amber", "Compasión":"rose", Perdonarme:"lav", Cuidar:"rose", Cuerpo:"amber", Paz:"teal", Infancia:"amber", Perspectiva:"lav", Personas:"rose", Gratitud:"teal", Distancia:"lav", Camino:"amber", Presente:"teal", Comprender:"rose", Integrar:"teal", Contribuir:"amber", Visualizar:"amber", Conectar:"rose", "Mi camino":"amber", Experiencias:"rose", Compartir:"teal", Posibilidades:"lav", "Diseñar":"amber", Crear:"rose", Responder:"teal", Recordar:"lav", Momentos:"amber" };
/* Tareas diarias › Perdón › Actividades: una sola meditación, «El perdón» (texto escrito por Claude, pendiente de revisión). */
var PERDON_MEDITACIONES = {guiones:[{id:"perdon", num:1, title:"El perdón", phase:"Perdonar", minutes:18,
  subtitle:"Soltar el resentimiento sin olvidar ni justificar",
  para:"mirar con calma algo que todavía te pesa, reconocer lo que sentiste y dar un paso para que deje de decidir tu presente. Sirve para perdonarte a ti, perdonar a otra persona o aceptar algo que ocurrió",
  prepara:"una experiencia de intensidad tolerable de tu Registro, de 3 a 6 sobre 10, no la más dolorosa. Un lugar tranquilo y un cuaderno a mano. Si se trata de abuso o violencia, no la uses para esta práctica: trabájala con un profesional",
  escribe:["Qué experiencia elegiste y cuánto te pesaba antes, de 0 a 10.","Qué emoción apareció con más fuerza y dónde la sentiste en el cuerpo.","Qué necesitabas entonces que no recibiste.","Qué frase de perdón o de aceptación te ha servido.","Cuánto te pesa ahora, de 0 a 10, y qué límite o acción quieres mantener."],
  cierre:"Perdonar es un proceso, no un momento. Si hoy no ha cambiado nada, también está bien: repetirla otro día con la misma experiencia suele ayudar más que forzarla. Si el malestar no baja, habla con alguien de confianza o con un profesional."}]};
var PERDON_MEDITACION_VIDEO = { perdon:null };
/* ICP › Perdón › Actividades y Meditaciones: «El perdón» (la misma de Tareas diarias) + las 7 meditaciones
   del Programa integral del perdón (IPD_CATALOG), con el formato de guion de Creencias. */
var PERDON_ICP_MED_PHASE = { m1:"Calma", m2:"Soltar", m3:"Compasión", m4:"Perdonarme", m5:"Cuidar", m6:"Cuerpo", m7:"Paz" };
/* Perdón (David, 2026-11-22): 4 meditaciones, las mismas en Tareas diarias y en ICP. Títulos de David;
   el guion, la preparación y las preguntas salen de la meditación del programa (IPD_CATALOG) más cercana. */
/* Gratitud: las 4 meditaciones oficiales (Tareas diarias › Gratitud, ICP › Gratitud y Meditaciones). Guiones redactados para revisión. */
var GRATITUD_MED_DEF = [
  {id:"gratitud_v1", title:"Reconocer y agradecer lo que tengo", phase:"Reconocer", minutes:10,
   subtitle:"Darte cuenta de lo que ya está en tu vida y que sueles dar por hecho",
   prepara:"un lugar tranquilo, la espalda recta y unos minutos sin interrupciones.",
   escribe:["Tres cosas que tienes hoy y que antes dabas por hechas.","Cuál te ha emocionado más y por qué."],
   guion:[{t:"Llegar",s:60,txt:"Siéntate cómodo, con los pies apoyados en el suelo. Cierra los ojos o baja la mirada. Respira despacio tres veces y deja que el cuerpo se afloje con cada exhalación."},
     {t:"El cuerpo",s:120,txt:"Lleva la atención a tu respiración. Nota el aire que entra sin que tengas que pedirlo. Recorre tu cuerpo: las manos, los pies, los ojos que te dejan ver. Agradece en silencio una parte de tu cuerpo que hoy te ha sostenido."},
     {t:"Lo cotidiano",s:150,txt:"Piensa en tu día: el techo bajo el que duermes, el agua caliente, la comida, la luz. Elige una cosa pequeña que normalmente no miras. Quédate con ella unos segundos y di por dentro: gracias por esto."},
     {t:"Las personas",s:150,txt:"Trae a tu mente a una persona que forma parte de tu vida. Mira su cara. Recuerda algo concreto que hace por ti, aunque sea pequeño. Nota qué sientes en el pecho al reconocerlo."},
     {t:"Imaginar sin ello",s:60,txt:"Imagina por un momento que una de esas cosas no estuviera. Después, vuelve a sentir que sí está. Deja que esa diferencia te muestre su valor."},
     {t:"Volver",s:60,txt:"Respira hondo dos veces. Lleva contigo una cosa concreta que agradeces hoy. Mueve las manos y abre los ojos cuando quieras."}]},
  {id:"gratitud_v2", title:"Agradecer quién soy y mi camino", phase:"Mi camino", minutes:10,
   subtitle:"Mirar con gratitud tu historia, tus capacidades y lo que has superado",
   prepara:"un lugar tranquilo y una actitud amable contigo. Si algún recuerdo duele, vuelve a la respiración.",
   escribe:["Una capacidad tuya que agradeces.","Un momento difícil que te enseñó algo y qué fue."],
   guion:[{t:"Llegar",s:60,txt:"Siéntate cómodo y respira despacio. Pon una mano en el pecho si te ayuda. Hoy vas a mirarte con los mismos ojos con los que miras a alguien a quien quieres."},
     {t:"Quién soy",s:120,txt:"Piensa en una cualidad tuya: tu paciencia, tu humor, tu esfuerzo, tu forma de cuidar. Nombra una. Agradécete por tenerla y por usarla, aunque nadie te lo haya dicho."},
     {t:"Mi camino",s:150,txt:"Recorre tu vida como si pasaras las páginas de un álbum: la infancia, los estudios o el trabajo, las personas que llegaron. Detente en un momento del que te sientas orgulloso. Siente gratitud por la persona que fuiste allí."},
     {t:"Lo que superé",s:150,txt:"Ahora recuerda, con cuidado, una etapa difícil que ya pasó. No revivas los detalles. Solo mira lo que aprendiste o la fuerza que descubriste. Agradece a esa parte de ti que siguió adelante."},
     {t:"Hoy",s:60,txt:"Vuelve al presente. Estás aquí gracias a todo ese camino. Di por dentro: gracias por llegar hasta aquí."},
     {t:"Volver",s:60,txt:"Respira hondo dos veces, nota el apoyo de la silla y abre los ojos con calma."}]},
  {id:"gratitud_v3", title:"Encontrar gratitud en las experiencias de la vida", phase:"Experiencias", minutes:10,
   subtitle:"Descubrir lo valioso que dejaron las experiencias, también las que no elegiste",
   prepara:"un lugar tranquilo. No hace falta agradecer lo que te hizo daño: basta con mirar qué aprendiste.",
   escribe:["Una experiencia por la que hoy sientes gratitud.","Qué te dejó y cómo lo usas hoy."],
   guion:[{t:"Llegar",s:60,txt:"Siéntate cómodo y respira despacio tres veces. Deja que los pensamientos pasen sin seguirlos."},
     {t:"Una experiencia buena",s:120,txt:"Recuerda una experiencia que te hizo feliz: un viaje, un encuentro, un logro, una tarde cualquiera. Vuelve a ver dónde estabas, quién te acompañaba y qué sentías. Agradece haberla vivido."},
     {t:"Lo inesperado",s:150,txt:"Piensa ahora en algo que no salió como querías: un cambio, una pérdida, un no. Desde la distancia de hoy, pregúntate qué te trajo: una persona, una decisión, una fortaleza. No fuerces nada; si aparece algo, agradécelo."},
     {t:"Las pequeñas",s:120,txt:"Recuerda tres momentos pequeños de esta semana: una conversación, una comida, un rato de calma. Saboréalos uno por uno, como quien vuelve a mirar una foto."},
     {t:"Integrar",s:90,txt:"Siente que todas esas experiencias forman parte de ti. Di por dentro: gracias por lo que viví y por lo que aprendí."},
     {t:"Volver",s:60,txt:"Respira hondo dos veces, mueve los dedos y abre los ojos cuando quieras."}]},
  {id:"gratitud_v4", title:"Vivir desde la gratitud y compartirla", phase:"Compartir", minutes:10,
   subtitle:"Convertir la gratitud en una forma de vivir y devolverla a los demás",
   prepara:"un lugar tranquilo y, si quieres, el móvil cerca para escribir un mensaje de gratitud al terminar.",
   escribe:["A quién vas a expresar tu gratitud hoy y cómo.","Un gesto concreto para vivir hoy desde la gratitud."],
   guion:[{t:"Llegar",s:60,txt:"Siéntate cómodo, respira despacio y nota la sensación de estar aquí, ahora."},
     {t:"Sentirla",s:120,txt:"Trae a tu mente algo que agradeces profundamente. Deja que la sensación crezca en el pecho, como un calor suave. Respira con ella."},
     {t:"Una persona",s:150,txt:"Piensa en alguien a quien nunca has agradecido del todo lo que hizo por ti. Imagina que está delante. Dile por dentro qué hizo y qué cambió en tu vida gracias a ello. Mira su cara al escucharlo."},
     {t:"Devolverla",s:120,txt:"Imagina tu día de hoy vivido desde la gratitud: cómo saludas, cómo escuchas, cómo tratas a quien te atiende. Elige un gesto concreto que vas a hacer hoy para devolver algo de lo que recibes."},
     {t:"Compromiso",s:90,txt:"Di por dentro: hoy voy a expresar mi gratitud a alguien. Decide a quién y cómo: un mensaje, una llamada, una palabra en persona."},
     {t:"Volver",s:60,txt:"Respira hondo dos veces, abre los ojos y, si puedes, envía ese mensaje ahora."}]}];
var _gratitudIcpMeds = null;
function gratitudIcpMeds(){
  if(_gratitudIcpMeds) return _gratitudIcpMeds;
  return (_gratitudIcpMeds = GRATITUD_MED_DEF.map(function(d, i){
    return { id:d.id, num:i+1, title:d.title, phase:d.phase, minutes:d.minutes, subtitle:esc(d.subtitle),
      para:esc(d.subtitle.charAt(0).toLowerCase()+d.subtitle.slice(1)), prepara:esc(d.prepara),
      escribe:d.escribe.map(function(q){ return esc(q); }), cierre:"", guion:d.guion, video:null };
  }));
}
function gratitudIcpMedVideos(){ return {}; }
/* Abundancia: las 4 meditaciones oficiales (Tareas diarias › Abundancia, ICP › Abundancia y Meditaciones). Guiones redactados para revisión: sin «ley de la atracción», la abundancia se mira y se trabaja. */
var ABUNDANCIA_MED_DEF = [
  {id:"abundancia_v1", title:"Mi mente está llena de posibilidades", phase:"Posibilidades", minutes:10,
   subtitle:"Pasar de la mirada de escasez a ver las opciones que ya tienes a tu alcance",
   prepara:"un lugar tranquilo, la espalda recta y unos minutos sin interrupciones.",
   escribe:["Una situación en la que hoy sientes escasez.","Tres posibilidades que no estabas viendo."],
   guion:[{t:"Llegar",s:60,txt:"Siéntate cómodo, con los pies en el suelo. Cierra los ojos o baja la mirada. Respira despacio tres veces y suelta los hombros."},
     {t:"El túnel",s:120,txt:"Piensa en algo que hoy te preocupa por falta de dinero, de tiempo o de apoyo. Nota cómo se estrecha tu atención, como si miraras por un túnel. No luches contra ello: solo date cuenta."},
     {t:"Abrir la ventana",s:150,txt:"Respira hondo y amplía la mirada. Pregúntate: ¿qué sí tengo ahora mismo? Personas, habilidades, experiencia, tiempo, ideas. Nombra en silencio tres recursos que ya están en tu vida."},
     {t:"Posibilidades",s:150,txt:"Con esos recursos delante, imagina tres caminos distintos para esa situación. No tienen que ser perfectos ni seguros. Solo posibles. Deja que aparezcan sin juzgarlos."},
     {t:"Elegir uno",s:60,txt:"Elige la posibilidad más pequeña y concreta. Imagina el primer paso que podrías dar hoy o mañana."},
     {t:"Volver",s:60,txt:"Respira hondo dos veces. Lleva contigo esa posibilidad. Mueve las manos y abre los ojos cuando quieras."}]},
  {id:"abundancia_v2", title:"Diseñando la vida que quiero vivir", phase:"Diseñar", minutes:10,
   subtitle:"Imaginar con detalle la vida que quieres y lo que de verdad es suficiente para ti",
   prepara:"un lugar tranquilo y papel cerca para escribir al terminar.",
   escribe:["Cómo es un día de la vida que quieres vivir.","Qué sería «suficiente» para ti en dinero, tiempo y relaciones."],
   guion:[{t:"Llegar",s:60,txt:"Siéntate cómodo y respira despacio. Deja que el cuerpo se afloje con cada exhalación."},
     {t:"Un día",s:150,txt:"Imagina un día normal dentro de unos años, en la vida que quieres vivir. Dónde te despiertas, con quién, qué haces por la mañana. Mira los detalles con calma."},
     {t:"Lo que importa",s:120,txt:"Fíjate en qué te hace sentir bien en ese día. Quizá no es lo que tienes, sino el tiempo, las personas, la calma o el trabajo que eliges. Nota qué es lo esencial."},
     {t:"Suficiente",s:120,txt:"Pregúntate qué sería suficiente para vivir así. No lo máximo: lo suficiente. Deja que aparezca una cifra, un ritmo, una forma de vivir que te dé tranquilidad."},
     {t:"El puente",s:90,txt:"Mira la distancia entre hoy y ese día. Elige una sola cosa que puedes empezar a construir esta semana para acercarte."},
     {t:"Volver",s:60,txt:"Respira hondo dos veces, nota el apoyo de la silla y abre los ojos con calma."}]},
  {id:"abundancia_v3", title:"Transformando mis deseos en realidad", phase:"Crear", minutes:10,
   subtitle:"Convertir un deseo en un plan concreto: recursos, primer paso y compromiso",
   prepara:"un lugar tranquilo. Ten presente un deseo concreto que quieras trabajar.",
   escribe:["Tu deseo, escrito en una frase concreta.","El primer paso, cuándo lo darás y qué harás si aparece un obstáculo."],
   guion:[{t:"Llegar",s:60,txt:"Siéntate cómodo y respira despacio tres veces. Deja pasar los pensamientos sin seguirlos."},
     {t:"El deseo",s:120,txt:"Trae a tu mente un deseo importante para ti. Imagínalo cumplido y siente lo que te daría. Después, nómbralo en una frase concreta: qué, cuándo y para qué."},
     {t:"Mis recursos",s:120,txt:"Mira lo que ya tienes para acercarte: lo que sabes hacer, las personas que pueden ayudarte, el tiempo que puedes dedicar. Los deseos se cumplen con recursos y acciones, no por arte de magia."},
     {t:"El obstáculo",s:120,txt:"Imagina el obstáculo más probable: el cansancio, el miedo, la falta de tiempo. Decide qué harás cuando aparezca: si pasa esto, entonces haré aquello."},
     {t:"El primer paso",s:120,txt:"Visualiza tu primer paso con detalle: dónde estás, qué haces, cómo te sientes al darlo. Comprométete contigo a darlo esta semana."},
     {t:"Volver",s:60,txt:"Respira hondo dos veces, mueve los dedos y abre los ojos cuando quieras."}]},
  {id:"abundancia_v4", title:"La abundancia también está en mi capacidad de responder", phase:"Responder", minutes:10,
   subtitle:"Descubrir que, aunque no controles lo que pasa, siempre puedes elegir cómo responder",
   prepara:"un lugar tranquilo. Si hoy vives una necesidad real (dinero, casa, comida), atiéndela primero y pide ayuda.",
   escribe:["Una situación difícil y la respuesta que eliges.","Algo que puedes compartir hoy con otra persona."],
   guion:[{t:"Llegar",s:60,txt:"Siéntate cómodo y respira despacio. Nota el aire entrar y salir sin cambiar nada."},
     {t:"Lo que pasa",s:120,txt:"Piensa en una situación difícil que no depende del todo de ti. Mírala con honestidad, sin minimizarla. Reconoce lo que sientes."},
     {t:"El espacio",s:120,txt:"Entre lo que pasa y lo que haces hay un espacio. Respira dentro de ese espacio. Ahí vive tu libertad: elegir tu actitud y tu siguiente paso."},
     {t:"Mis respuestas",s:150,txt:"Imagina tres maneras de responder: una desde el miedo, otra desde la queja y otra desde lo que sí puedes hacer. Quédate con la tercera y mira cómo sería ponerla en práctica."},
     {t:"Compartir",s:90,txt:"La abundancia también crece al compartir. Piensa en algo que puedes dar hoy: tu tiempo, tu atención, una ayuda concreta. Decide a quién."},
     {t:"Volver",s:60,txt:"Respira hondo dos veces. Lleva contigo la respuesta que elegiste y abre los ojos con calma."}]}];
var _abundanciaIcpMeds = null;
function abundanciaIcpMeds(){
  if(_abundanciaIcpMeds) return _abundanciaIcpMeds;
  return (_abundanciaIcpMeds = ABUNDANCIA_MED_DEF.map(function(d, i){
    return { id:d.id, num:i+1, title:d.title, phase:d.phase, minutes:d.minutes, subtitle:esc(d.subtitle),
      para:esc(d.subtitle.charAt(0).toLowerCase()+d.subtitle.slice(1)), prepara:esc(d.prepara),
      escribe:d.escribe.map(function(q){ return esc(q); }), cierre:"", guion:d.guion, video:null };
  }));
}
function abundanciaIcpMedVideos(){ return {}; }
var PERDON_MED_DEF = [
  {id:"perdon_v1", src:"m5", title:"Reconocer mis heridas y emociones", phase:"Reconocer"},
  {id:"perdon_v2", src:"m2", title:"Comprender y liberar lo que me duele", phase:"Soltar"},
  {id:"perdon_v3", src:"m3", title:"Perdonar a quienes me hicieron daño", phase:"Perdonar"},
  {id:"perdon_v4", src:"m4", title:"Perdonarme y comenzar de nuevo", phase:"Perdonarme"}];
var PERDON_MED_MAP = { m1:"v1", m5:"v1", m2:"v2", m6:"v2", m3:"v3", m4:"v4", m7:"v4" };
var _perdonIcpMeds = null;
function perdonIcpMeds(){
  if(_perdonIcpMeds) return _perdonIcpMeds;
  var src = {}; (typeof IPD_CATALOG!=="undefined" ? IPD_CATALOG.meditaciones : []).forEach(function(m){ src[m.id] = m; });
  return (_perdonIcpMeds = PERDON_MED_DEF.map(function(d, i){
    var m = src[d.src] || {}, ds = String(m.desc||"").replace(/\.\s*$/, "");
    return { id:d.id, num:i+1, title:d.title, phase:d.phase, minutes:parseInt(m.dur,10)||8,
      subtitle:esc(ds), para:esc(ds.charAt(0).toLowerCase()+ds.slice(1)), prepara:esc(m.prep||"un lugar tranquilo y unos minutos sin interrupciones").replace(/\*(.+?)\*/g,"<i>$1</i>"),
      escribe:(m.refl||[]).map(function(q){ return esc(q); }), cierre:"", guion:m.fases||[], video:m.video||null };
  }));
}
function perdonIcpMedVideos(){ var v = {perdon:(PERDON_MEDITACION_VIDEO && typeof PERDON_MEDITACION_VIDEO==="object") ? PERDON_MEDITACION_VIDEO.perdon : (PERDON_MEDITACION_VIDEO||null)}; perdonIcpMeds().forEach(function(g){ if(g.video) v[g.id] = g.video; }); return v; }
/* ICP › Mapa de tu vida › Actividades y Meditaciones: las 7 meditaciones del programa (IMV_CATALOG). */
var MAPA_ICP_MED_PHASE = { m1:"Infancia", m2:"Perspectiva", m3:"Personas", m4:"Gratitud", m5:"Distancia", m6:"Camino", m7:"Presente" };
/* Mapa de tu vida (David, 2026-11-22): 4 meditaciones, las mismas en Tareas diarias y en ICP.
   Títulos de David; el guion, la preparación y las preguntas salen de las meditaciones del programa
   (IMV_CATALOG) más cercanas a cada una. Las 7 del programa se agrupan en estas 4 (MAPA_MED_MAP). */
var MAPA_MED_DEF = [
  {id:"mapa_v1", src:"m2", title:"Un viaje por mi historia: recordar mi vida", phase:"Recordar"},
  {id:"mapa_v2", src:"m3", title:"Las personas y experiencias que dejaron huella", phase:"Personas"},
  {id:"mapa_v3", src:"m5", title:"Los momentos que cambiaron mi vida", phase:"Momentos"},
  {id:"mapa_v4", src:"m7", title:"Comprender mi historia y reconocer quién soy", phase:"Comprender"}];
var MAPA_MED_MAP = { m1:"v1", m2:"v1", m3:"v2", m4:"v2", m5:"v3", m6:"v3", m7:"v4" };
var _mapaIcpMeds = null;
function mapaIcpMeds(){
  if(_mapaIcpMeds) return _mapaIcpMeds;
  var src = {}; (typeof IMV_CATALOG!=="undefined" ? IMV_CATALOG.meditaciones : []).forEach(function(m){ src[m.id] = m; });
  return (_mapaIcpMeds = MAPA_MED_DEF.map(function(d, i){
    var m = src[d.src] || {}, ds = String(m.desc||"").replace(/\.\s*$/, "");
    return { id:d.id, num:i+1, title:d.title, phase:d.phase, minutes:parseInt(m.dur,10)||8,
      subtitle:esc(ds), para:esc(ds.charAt(0).toLowerCase()+ds.slice(1)), prepara:esc(m.prep||"un lugar tranquilo y unos minutos sin interrupciones").replace(/\*(.+?)\*/g,"<i>$1</i>"),
      escribe:(m.refl||[]).map(function(q){ return esc(q); }), cierre:"", guion:m.fases||[], video:m.video||null };
  }));
}
function mapaIcpMedVideos(){ var v = {}; mapaIcpMeds().forEach(function(g){ if(g.video) v[g.id] = g.video; }); return v; }
/* ---- Tareas diarias › Valores › Actividades: 4 meditaciones propias (títulos de David, 2026-11-22;
   el resto del texto lo escribió Claude: revisar). Antes mostraba las de Creencias. ---- */
var VALORES_MEDITACIONES = [
  {id:"val_m1", num:1, title:"Descubriendo mis verdaderos valores", phase:"Descubrir", minutes:12,
    subtitle:"Encontrar lo que de verdad te importa", para:"distinguir los valores que sientes como tuyos de los que heredaste o crees que «deberías» tener.",
    prepara:"un lugar tranquilo y el recuerdo de un momento en que te sentiste orgulloso de ti, aunque fuera pequeño.",
    escribe:["El momento que recordaste y qué hiciste en él.","Los tres valores que aparecieron en ese recuerdo.","Cuál de ellos sientes más tuyo y por qué.","Un valor que creías tener y que hoy no notas tan tuyo."], cierre:"",
    guion:[{t:"Llegar",s:60,txt:"Siéntate cómodo, con los pies en el suelo. Respira despacio tres veces y deja que el cuerpo se afloje."},
      {t:"El recuerdo",s:150,txt:"Trae a la mente un momento en que te sentiste orgulloso de ti. Mira dónde estabas, quién estaba y qué hiciste."},
      {t:"Lo que había detrás",s:150,txt:"Pregúntate qué te importaba en ese momento. Deja que aparezcan palabras: honestidad, familia, valentía… No elijas todavía, solo escucha."},
      {t:"Lo tuyo y lo heredado",s:150,txt:"Mira cada palabra y pregúntate: ¿esto lo elijo yo o me lo enseñaron sin preguntarme? Quédate con las que sientes en el cuerpo como verdad."},
      {t:"Volver",s:60,txt:"Respira hondo dos veces. Mueve las manos y abre los ojos. Escribe las palabras antes de que se vayan."}]},
  {id:"val_m2", num:2, title:"Comprendiendo la esencia de mis valores", phase:"Comprender", minutes:14,
    subtitle:"Entender qué significa cada valor para ti", para:"pasar de una palabra abstracta a una definición propia: qué es ese valor en tu vida y cómo se nota.",
    prepara:"uno de los valores que descubriste en la meditación 1. Si quieres, lee antes su definición en Biblioteca › Mis valores.",
    escribe:["Tu definición del valor, en una frase y con tus palabras.","Cómo se nota en tu día a día cuando lo vives.","Qué pasa en ti cuando no lo vives.","Una persona que para ti lo encarna y qué hace."], cierre:"",
    guion:[{t:"Llegar",s:60,txt:"Siéntate cómodo y respira despacio. Nota el peso del cuerpo en la silla."},
      {t:"El valor",s:120,txt:"Di para ti el nombre del valor que vas a explorar. Repítelo despacio tres veces y nota qué imagen o sensación aparece."},
      {t:"Cuando lo vives",s:180,txt:"Recuerda una escena en la que viviste ese valor. Fíjate en qué hiciste, qué dijiste y qué sentiste en el cuerpo."},
      {t:"Cuando falta",s:180,txt:"Ahora recuerda una escena en la que no lo viviste. Sin juzgarte, mira qué pasó y qué te costó."},
      {t:"Tu definición",s:120,txt:"Desde lo que has visto, completa en silencio: «Para mí, este valor significa…». Quédate con la primera frase sincera."},
      {t:"Volver",s:60,txt:"Respira hondo, abre los ojos y escribe tu definición."}]},
  {id:"val_m3", num:3, title:"Convirtiendo mis valores en mi identidad", phase:"Integrar", minutes:15,
    subtitle:"Pasar de «quiero ser» a «soy alguien que…»", para:"ensayar mentalmente cómo actúa la persona que vive tus valores, para que te resulte natural hacerlo en la vida real.",
    prepara:"tus definiciones de la meditación 2 y una situación de los próximos días en la que quieras actuar según uno de tus valores.",
    escribe:["La frase «Soy alguien que…» que elegiste.","La situación de los próximos días y qué harás distinto.","El obstáculo más probable y cómo lo vas a manejar.","Un pequeño gesto de dos minutos que repetirás cada día."], cierre:"Cada acción coherente es un voto por la persona que quieres ser. La identidad se construye con lo que haces, no con lo que te dices.",
    guion:[{t:"Llegar",s:60,txt:"Respira despacio y suelta los hombros. Deja que la mente se calme un poco."},
      {t:"Tu yo coherente",s:180,txt:"Imagina a la persona que vive tus valores de verdad. Mira cómo camina, cómo habla y cómo decide. Es una versión tuya, no otra persona."},
      {t:"La situación",s:180,txt:"Llévala a la situación de los próximos días. Observa qué hace, qué dice y qué siente cuando actúa según su valor."},
      {t:"El obstáculo",s:150,txt:"Aparece la dificultad de siempre: el cansancio, el miedo o la prisa. Mira cómo responde sin rendirse ni castigarse."},
      {t:"Soy alguien que…",s:120,txt:"Completa en silencio la frase «Soy alguien que…» y siéntela en el cuerpo como algo que ya empieza a ser verdad."},
      {t:"Volver",s:60,txt:"Respira hondo, abre los ojos y escribe tu frase y tu gesto diario."}]},
  {id:"val_m4", num:4, title:"Viviendo mis valores y contribuyendo al mundo", phase:"Contribuir", minutes:13,
    subtitle:"Llevar tus valores más allá de ti", para:"ver cómo tus valores pueden mejorar la vida de las personas que te rodean y elegir una forma concreta de aportar.",
    prepara:"un lugar tranquilo y una persona o un grupo a quien te gustaría aportar algo: tu familia, tu equipo o tu comunidad.",
    escribe:["A quién quieres aportar y por qué.","Qué valor tuyo puede ayudarle más.","Una acción concreta que harás esta semana, con día y hora.","Cómo te gustaría que te recordaran por cómo viviste tus valores."], cierre:"",
    guion:[{t:"Llegar",s:60,txt:"Siéntate cómodo y respira despacio. Siente el corazón y deja que el pecho se abra."},
      {t:"Gratitud",s:120,txt:"Recuerda a alguien cuyos valores te ayudaron en tu vida. Siente gratitud por lo que te dio con su forma de ser."},
      {t:"Tu aporte",s:180,txt:"Piensa en la persona o el grupo al que quieres aportar. Imagina cómo cambiaría su día si vivieras tus valores con ellos."},
      {t:"El gesto",s:150,txt:"Elige un gesto concreto y sencillo. Imagínate haciéndolo y observa el efecto en la otra persona y en ti."},
      {t:"Tu huella",s:120,txt:"Pregúntate cómo te gustaría ser recordado. Deja que la respuesta te oriente sin presionarte."},
      {t:"Volver",s:60,txt:"Respira hondo, abre los ojos y escribe tu acción para esta semana."}]}
];
var VALORES_MEDITACION_VIDEO = {};
/* ---- Tareas diarias › Capacidades y fortalezas › Actividades: 4 meditaciones propias (títulos de David, 2026-11-22;
   el resto del texto lo escribió Claude: revisar). Antes mostraba las de Creencias. ---- */
var FORTALEZAS_MEDITACIONES = [
  {id:"fz_m1", num:1, title:"Descubrir mis fortalezas", phase:"Descubrir", minutes:12,
    subtitle:"Reconocer lo que haces bien y te da energía", para:"darte cuenta de las capacidades que ya usas sin pensar y que te hacen sentir tú mismo.",
    prepara:"un lugar tranquilo y el recuerdo de un día en que todo te salió con fluidez, aunque fuera algo pequeño.",
    escribe:["El momento que recordaste y qué estabas haciendo.","Las capacidades que usaste en ese momento.","Cuál de ellas te dio más energía.","Algo que los demás te reconocen y que tú das por hecho."], cierre:"",
    guion:[{t:"Llegar",s:60,txt:"Siéntate cómodo, con la espalda recta y los pies en el suelo. Respira despacio tres veces y deja que el cuerpo se afloje."},
      {t:"Un día con fluidez",s:150,txt:"Trae a la mente un momento en que algo te salió bien y el tiempo pasó volando. Mira dónde estabas, qué hacías y con quién."},
      {t:"Lo que usaste",s:150,txt:"Pregúntate qué capacidades pusiste en marcha: escuchar, organizar, crear, cuidar, resolver… Deja que aparezcan sin elegir todavía."},
      {t:"La energía",s:150,txt:"Nota cómo te sentías al terminar. Las fortalezas no solo salen bien: además te llenan. Quédate con las que sientes así en el cuerpo."},
      {t:"Volver",s:60,txt:"Respira hondo dos veces, mueve las manos y abre los ojos. Escribe lo que has descubierto antes de que se vaya."}]},
  {id:"fz_m2", num:2, title:"Comprender mi potencial y mis capacidades", phase:"Comprender", minutes:14,
    subtitle:"Ver lo que ya tienes y lo que puede crecer", para:"distinguir entre lo que ya dominas, lo que te cansa aunque te salga bien y lo que tienes dormido o por desarrollar.",
    prepara:"tus notas de la meditación 1. Si quieres, mira antes «Mis capacidades» en la Biblioteca.",
    escribe:["Una capacidad que dominas y te da energía.","Una que te sale bien pero te agota.","Una que tenías y has dejado de usar.","Una que te gustaría desarrollar y por qué."], cierre:"",
    guion:[{t:"Llegar",s:60,txt:"Siéntate cómodo y respira despacio. Nota el peso del cuerpo en la silla."},
      {t:"Lo que dominas",s:150,txt:"Piensa en algo que haces bien y que disfrutas. Siente la confianza que te da. Eso es una fortaleza."},
      {t:"Lo que te cansa",s:150,txt:"Ahora piensa en algo que haces bien pero que te deja sin energía. Sin juzgarte, reconócelo: es una capacidad aprendida, útil, pero no tu fuente."},
      {t:"Lo dormido",s:150,txt:"Recuerda algo que se te daba bien antes y has dejado. Imagina cómo sería recuperarlo un poco."},
      {t:"Tu potencial",s:120,txt:"Elige una capacidad que quieras hacer crecer. Imagínate usándola dentro de un año, con más soltura. Nota qué sientes."},
      {t:"Volver",s:60,txt:"Respira hondo, abre los ojos y escribe lo que has visto."}]},
  {id:"fz_m3", num:3, title:"Convertir mis fortalezas en mi identidad", phase:"Integrar", minutes:15,
    subtitle:"Pasar de «sé hacer» a «soy alguien que…»", para:"ensayar mentalmente cómo actúa la persona que usa sus fortalezas cada día, para que te resulte natural hacerlo en la vida real.",
    prepara:"tus dos o tres fortalezas principales y una situación de los próximos días en la que puedas usarlas.",
    escribe:["La frase «Soy alguien que…» que elegiste.","La situación de los próximos días y cómo usarás tu fortaleza.","Cómo evitarás usarla de más.","Un gesto pequeño que repetirás cada día."], cierre:"Cada vez que usas una fortaleza con intención, refuerzas la persona que quieres ser.",
    guion:[{t:"Llegar",s:60,txt:"Respira despacio y suelta los hombros. Deja que la mente se calme un poco."},
      {t:"Tu mejor versión",s:180,txt:"Imagina a la persona que usa sus fortalezas con naturalidad. Mira cómo habla, cómo decide y cómo trata a los demás. Es una versión tuya."},
      {t:"La situación",s:180,txt:"Llévala a la situación de los próximos días. Observa cómo pone en marcha su fortaleza y qué cambia a su alrededor."},
      {t:"El justo medio",s:150,txt:"Fíjate en el momento en que podría pasarse: demasiada exigencia, demasiado control, demasiado ayudar. Mira cómo se para a tiempo."},
      {t:"Soy alguien que…",s:120,txt:"Completa en silencio la frase «Soy alguien que…» y siéntela como algo que ya empieza a ser verdad."},
      {t:"Volver",s:60,txt:"Respira hondo, abre los ojos y escribe tu frase y tu gesto diario."}]},
  {id:"fz_m4", num:4, title:"Utilizar mis fortalezas para contribuir al mundo", phase:"Contribuir", minutes:13,
    subtitle:"Llevar tus fortalezas más allá de ti", para:"ver cómo lo que se te da bien puede mejorar la vida de otras personas y elegir una forma concreta de aportar.",
    prepara:"un lugar tranquilo y una persona o un grupo a quien te gustaría ayudar: tu familia, tu equipo o tu comunidad.",
    escribe:["A quién quieres aportar y por qué.","Qué fortaleza tuya puede ayudarle más.","Una acción concreta para esta semana, con día y hora.","Cómo te sentirías al hacerlo."], cierre:"",
    guion:[{t:"Llegar",s:60,txt:"Siéntate cómodo y respira despacio. Siente el pecho y deja que se abra."},
      {t:"Gratitud",s:120,txt:"Recuerda a alguien que puso sus capacidades a tu servicio: un maestro, un amigo, un familiar. Siente gratitud por lo que te dio."},
      {t:"Tu aporte",s:180,txt:"Piensa en la persona o el grupo al que quieres ayudar. Imagina qué cambiaría si pusieras allí lo mejor que sabes hacer."},
      {t:"El gesto",s:150,txt:"Elige un gesto concreto y sencillo. Imagínate haciéndolo y observa el efecto en la otra persona y en ti."},
      {t:"Tu huella",s:120,txt:"Pregúntate qué te gustaría dejar en los demás con tus fortalezas. Deja que la respuesta te oriente sin presionarte."},
      {t:"Volver",s:60,txt:"Respira hondo, abre los ojos y escribe tu acción para esta semana."}]}
];
var FORTALEZAS_MEDITACION_VIDEO = {};
/* ---- Tareas diarias › Emociones › Actividades: 4 meditaciones propias (títulos y propósito de David, 2026-11-22;
   el guion lo escribió Claude: revisar). Antes mostraba las de Creencias. ---- */
var EMOCIONES_MEDITACIONES = [
  {id:"em_m1", num:1, title:"Reconocer mis emociones", phase:"Descubrir", minutes:10,
    subtitle:"Descubrir qué siento y aprender a identificarlo", para:"descubrir qué sientes y aprender a identificarlo: notar la emoción en el cuerpo y ponerle un nombre preciso.",
    prepara:"un lugar tranquilo y unos minutos sin interrupciones. No hace falta que estés mal: cualquier emoción sirve.",
    escribe:["La emoción que notaste y en qué parte del cuerpo.","El nombre más preciso que le pusiste.","Qué intensidad tenía, del 1 al 10.","Si había otra emoción debajo."], cierre:"",
    guion:[{t:"Llegar",s:60,txt:"Siéntate cómodo, con los pies en el suelo. Respira despacio tres veces y deja que el cuerpo se afloje."},
      {t:"El cuerpo",s:150,txt:"Recorre el cuerpo de la cabeza a los pies. Nota dónde hay tensión, calor, peso o un nudo. No cambies nada, solo observa."},
      {t:"Lo que hay",s:150,txt:"Pregúntate: ¿qué estoy sintiendo ahora? Deja que aparezca una palabra. Si es vaga, como «mal» o «raro», busca otra más precisa."},
      {t:"Ponerle nombre",s:120,txt:"Di para ti: «Esto es…» y el nombre de la emoción. Nota si al nombrarla baja un poco la intensidad."},
      {t:"Volver",s:60,txt:"Respira hondo dos veces, mueve las manos y abre los ojos. Escribe lo que has notado."}]},
  {id:"em_m2", num:2, title:"Comprender mis emociones", phase:"Comprender", minutes:12,
    subtitle:"Explorar qué las provoca y qué información contienen", para:"explorar qué provoca tus emociones y qué información contienen: qué necesidad o qué valor hay detrás de cada una.",
    prepara:"una situación reciente que te removiera algo, aunque fuera pequeña.",
    escribe:["La situación y la emoción que apareció.","Qué la provocó: un hecho, una palabra, un pensamiento.","Qué necesidad o qué valor tuyo estaba en juego.","Qué te estaba pidiendo esa emoción."], cierre:"",
    guion:[{t:"Llegar",s:60,txt:"Siéntate cómodo y respira despacio. Nota el peso del cuerpo en la silla."},
      {t:"La escena",s:150,txt:"Trae a la mente la situación. Mira dónde estabas, quién estaba y qué pasó justo antes de que apareciera la emoción."},
      {t:"El disparador",s:150,txt:"Busca el momento exacto en que cambió algo dentro de ti. ¿Fue algo que viste, que oíste o que pensaste?"},
      {t:"El mensaje",s:150,txt:"Pregúntale a la emoción: ¿qué me quieres decir? El miedo avisa de un peligro, la rabia de un límite, la tristeza de una pérdida. Escucha sin juzgar."},
      {t:"Volver",s:60,txt:"Respira hondo, abre los ojos y escribe lo que has comprendido."}]},
  {id:"em_m3", num:3, title:"Aceptar y gestionar mis emociones", phase:"Integrar", minutes:14,
    subtitle:"Desarrollar inteligencia emocional y responder conscientemente", para:"desarrollar inteligencia emocional: dejar espacio a la emoción sin que te arrastre y elegir cómo responder en lugar de reaccionar.",
    prepara:"una emoción que suela desbordarte y una situación en la que aparezca a menudo.",
    escribe:["La emoción y la situación que elegiste.","Cómo sueles reaccionar cuando aparece.","Qué respuesta consciente quieres probar.","Una frase que te ayude a parar en ese momento."], cierre:"Entre lo que sientes y lo que haces hay un espacio. Ahí está tu libertad.",
    guion:[{t:"Llegar",s:60,txt:"Respira despacio y suelta los hombros. Alarga un poco la exhalación."},
      {t:"Dejarla estar",s:180,txt:"Trae la emoción. Nota dónde está en el cuerpo y dale espacio, como si respiraras alrededor de ella. No hace falta que se vaya."},
      {t:"La reacción de siempre",s:150,txt:"Mira cómo sueles reaccionar: gritar, callarte, huir, darle vueltas. Obsérvalo con curiosidad, sin castigarte."},
      {t:"El espacio",s:150,txt:"Imagina que, antes de reaccionar, respiras una vez y te preguntas: ¿qué necesito ahora?, ¿qué quiero hacer?"},
      {t:"Responder",s:150,txt:"Imagínate respondiendo de la forma que elegiste. Nota cómo se siente en el cuerpo y cómo cambia la situación."},
      {t:"Volver",s:60,txt:"Respira hondo, abre los ojos y escribe tu respuesta y tu frase."}]},
  {id:"em_m4", num:4, title:"Vivir en equilibrio emocional", phase:"Contribuir", minutes:12,
    subtitle:"Una relación más consciente con mis emociones y con los demás", para:"construir una relación más consciente con tus emociones y con los demás: reconocer también lo que sienten otros y cuidar los vínculos.",
    prepara:"una persona importante para ti con la que a veces haya tensión.",
    escribe:["La persona y cómo te sientes con ella.","Lo que crees que siente ella.","Qué necesitáis cada uno.","Un gesto concreto para cuidar esa relación esta semana."], cierre:"",
    guion:[{t:"Llegar",s:60,txt:"Siéntate cómodo y respira despacio. Siente el pecho y deja que se abra."},
      {t:"Tu calma",s:120,txt:"Recuerda un momento en que te sentiste en paz. Deja que esa calma ocupe el cuerpo unos segundos."},
      {t:"La otra persona",s:150,txt:"Trae a la persona. Nota lo que sientes al pensar en ella y dale un nombre."},
      {t:"Su lado",s:150,txt:"Imagina cómo vive ella la situación. ¿Qué puede estar sintiendo?, ¿qué necesita? No tienes que estar de acuerdo, solo comprender."},
      {t:"El gesto",s:120,txt:"Elige un gesto sencillo para cuidar la relación. Imagínate haciéndolo con calma."},
      {t:"Volver",s:60,txt:"Respira hondo, abre los ojos y escribe tu gesto para esta semana."}]}
];
var EMOCIONES_MEDITACION_VIDEO = {};
function valoresActividadesHTML(){ return medActividadesHTML(VALORES_MEDITACIONES, VALORES_MEDITACION_VIDEO); }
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

