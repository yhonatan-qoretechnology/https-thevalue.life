/* ==== 18 dic · Catálogo como tienda ====
   - Se ve el producto: portada, tipo, autor u organizador, precio y un botón claro.
       Libros → «Ver en Kindle» (su enlace o una búsqueda en Amazon Kindle con título y autor).
       Talleres → de The Value o de otras personas y escuelas que recomendamos (el enlace del organizador).
       Cursos → los cursos de The Value (se abren aquí) y otros recomendados.
   - «Guardar» deja el producto en «Mi lista», como un carrito. En «Mi lista» está también tu
     seguimiento de siempre (en curso, horas, valoración).
   - Quien administra añade, edita y quita productos desde el mismo catálogo. Se guardan en
     cmsStore/<id> (lo leen todos y lo escribe el admin, como el resto del contenido editable).
   Las portadas sin imagen se dibujan con el título y el color de su tipo. */

var C18_TYPES = {libro:{l:"Libro", pl:"Libros", icon:"book"}, taller:{l:"Taller", pl:"Talleres", icon:"users"}, curso:{l:"Curso", pl:"Cursos", icon:"play"}};
var C18_DEFAULT_STORE = [
  {id:"def_frankl", tipo:"libro", title:"El hombre en busca de sentido", by:"Viktor E. Frankl", category:"Propósito", desc:"Un clásico sobre cómo encontrar sentido incluso en las circunstancias más difíciles.", featured:true},
  {id:"def_covey", tipo:"libro", title:"Los 7 hábitos de la gente altamente efectiva", by:"Stephen R. Covey", category:"Hábitos", desc:"Principios de carácter y efectividad personal: proactividad, prioridades y trabajo en equipo."},
  {id:"def_clear", tipo:"libro", title:"Hábitos atómicos", by:"James Clear", category:"Hábitos", desc:"Cómo los cambios pequeños, repetidos cada día, construyen resultados grandes.", featured:true},
  {id:"def_tolle", tipo:"libro", title:"El poder del ahora", by:"Eckhart Tolle", category:"Conciencia", desc:"Una guía para vivir en el presente y salir del ruido de la mente."},
  {id:"def_goleman", tipo:"libro", title:"Inteligencia emocional", by:"Daniel Goleman", category:"Emociones", desc:"Por qué reconocer y gestionar lo que sientes importa tanto como el intelecto."},
  {id:"def_dweck", tipo:"libro", title:"Mindset: la actitud del éxito", by:"Carol S. Dweck", category:"Mentalidad", desc:"La diferencia entre una mentalidad fija y una de crecimiento, y cómo cambiar de una a otra."},
  {id:"def_ruiz", tipo:"libro", title:"Los cuatro acuerdos", by:"Miguel Ruiz", category:"Creencias", desc:"Cuatro compromisos sencillos para soltar creencias que te limitan."},
  {id:"def_t1", tipo:"taller", title:"Mentalidad de abundancia en 7 días", by:"The Value", category:"Mentalidad", desc:"Un taller corto para empezar a interpretar la vida desde las posibilidades.", price:"Incluido"},
  {id:"def_t2", tipo:"taller", title:"Fundamentos de inteligencia emocional", by:"The Value", category:"Emociones", desc:"Herramientas básicas para reconocer y gestionar lo que sientes.", price:"Incluido"},
  {id:"def_c1", tipo:"curso", title:"Diseña tu visión de vida", by:"The Value", category:"Visualización", desc:"Construye una visión clara de tu futuro en todas sus dimensiones.", price:"Incluido"},
  {id:"def_c2", tipo:"curso", title:"Transformación de creencias limitantes", by:"The Value", category:"Creencias", desc:"Identifica y transforma las creencias que condicionan tus decisiones.", price:"Incluido"}
];
function c18Store(){
  var list = (state.cmsStore && state.cmsStore.length) ? state.cmsStore : C18_DEFAULT_STORE;
  return list.filter(function(p){ return p && p.published!==false || tvIsAdmin(); });
}
function c18StoreLoad(force){
  if(!state.db || (state.cmsStoreLoaded && !force) || state._cmsStoreLoading) return;
  state._cmsStoreLoading = true;
  state.db.collection("cmsStore").get().then(function(s){
    state.cmsStore = s.docs.map(function(d){ return Object.assign({id:d.id}, d.data()); }).sort(function(a, b){ return ((a.order||0)-(b.order||0)) || String(a.createdAt||"").localeCompare(String(b.createdAt||"")); });
    state.cmsStoreLoaded = true; state._cmsStoreLoading = false;
    if(state.activeTab==="catalogo") renderCatalogo();
  }, function(){ state.cmsStoreLoaded = true; state._cmsStoreLoading = false; });
}
function c18Saved(){ var p = (state.settings && state.settings.profile) || {}; return Array.isArray(p.storeSaved) ? p.storeSaved : []; }
function c18SetSaved(list){ saveSettingsSection('profile', Object.assign({}, (state.settings && state.settings.profile) || {}, {storeSaved:list})); }
function c18Kindle(p){ return p.link || ('https://www.amazon.com/s?k='+encodeURIComponent(p.title+' '+(p.by||''))+'&i=digital-text'); }
function c18Cta(p){
  if(p.tipo==="libro") return {href:c18Kindle(p), label:p.linkLabel || 'Ver en Kindle', ext:true};
  if(p.link) return {href:p.link, label:p.linkLabel || (p.tipo==="taller" ? 'Ver taller' : 'Ver curso'), ext:/^https?:/i.test(p.link)};
  return null;
}
function c18Hue(s){ return Math.abs(String(s||"").split('').reduce(function(a, ch){ return a*31 + ch.charCodeAt(0) | 0; }, 7)) % 4; }
function c18CoverHTML(p, big){
  var img = p.image && /^https?:\/\//i.test(p.image) ? '<img src="'+esc(p.image)+'" alt="" loading="lazy" decoding="async" onerror="this.remove()">' : '';
  return '<span class="c18s-cover is-'+esc(p.tipo)+' tone-'+c18Hue(p.id)+(big ? ' is-big' : '')+'">'+
    '<span class="c18s-cover-tx"><small>'+esc((C18_TYPES[p.tipo]||{}).l || '')+'</small><b>'+esc(p.title)+'</b>'+(p.by ? '<em>'+esc(p.by)+'</em>' : '')+'</span>'+img+'</span>';
}
function c18CardHTML(p, i){
  var saved = c18Saved().indexOf(p.id)>=0, cta = c18Cta(p), T = C18_TYPES[p.tipo] || C18_TYPES.libro;
  var meta = [p.category, p.tipo==="taller" ? [p.mode, p.place, p.date ? fmtDateLong(p.date) : ''].filter(Boolean).join(' · ') : ''].filter(Boolean).join(' · ');
  return '<article class="c18s-card'+(p.published===false ? ' is-hidden' : '')+'" style="--j:'+Math.min(i||0, 10)+'">'+
    '<button type="button" class="c18s-open" data-c18s-open="'+esc(p.id)+'" aria-label="'+esc('Ver: '+p.title)+'">'+c18CoverHTML(p)+'</button>'+
    '<button type="button" class="c18s-save'+(saved ? ' is-on' : '')+'" data-c18s-save="'+esc(p.id)+'" aria-pressed="'+saved+'" aria-label="'+(saved ? 'Quitar de Mi lista' : 'Guardar en Mi lista')+'">'+iconSVG('heart',16)+'</button>'+
    '<div class="c18s-body"><span class="c18s-type">'+iconSVG(T.icon,12)+'<span>'+esc(T.l)+(p.by && p.by!=="The Value" && p.tipo!=="libro" ? ' · '+esc(p.by) : p.by==="The Value" ? ' · The Value' : '')+'</span></span>'+
      '<h3><button type="button" data-c18s-open="'+esc(p.id)+'">'+esc(p.title)+'</button></h3>'+
      (p.tipo==="libro" && p.by ? '<p class="c18s-by">'+esc(p.by)+'</p>' : '')+
      (meta ? '<p class="c18s-meta">'+esc(meta)+'</p>' : '')+
      '<div class="c18s-foot"><span class="c18s-price">'+esc(p.price || (p.tipo==="libro" ? 'Precio en Kindle' : 'Consultar'))+'</span>'+
        (cta ? '<a class="btn primary c18s-cta" href="'+esc(cta.href)+'"'+(cta.ext ? ' target="_blank" rel="noopener"' : '')+'>'+esc(cta.label)+'</a>'
             : '<button type="button" class="btn c18s-cta" data-c18s-save="'+esc(p.id)+'">'+(saved ? 'En tu lista' : 'Guardar')+'</button>')+'</div>'+
      (tvIsAdmin() ? '<div class="c18s-admin"><button type="button" class="tv-link" data-c18s-edit="'+esc(p.id)+'">Editar</button>'+(p.published===false ? '<span>Oculto</span>' : '')+'</div>' : '')+
    '</div></article>';
}
function c18StoreHTML(){
  var tab = state.c18Tab || "todo", q = tvFoodNorm(state.c18Q || ""), all = c18Store();
  var counts = {todo:all.length, libro:0, taller:0, curso:0}; all.forEach(function(p){ if(counts[p.tipo]!=null) counts[p.tipo]++; });
  var saved = c18Saved(), nSaved = saved.filter(function(id){ return all.some(function(p){ return p.id===id; }); }).length;
  var tabs = [["todo","Todo"],["libro","Libros"],["taller","Talleres"],["curso","Cursos"],["lista","Mi lista"]];
  var html = '<section class="c18s-hero tv-span-all"><div><h1>Catálogo</h1><p>Libros, talleres y cursos para seguir creciendo. Guarda lo que te interesa en Mi lista y ábrelo cuando quieras.</p></div>'+
    '<label class="c18s-search">'+iconSVG('search',16)+'<span class="tv-sr">Buscar en el catálogo</span><input type="search" data-c18s-q value="'+esc(state.c18Q||'')+'" placeholder="Buscar un libro, un tema, un autor…"></label></section>'+
    '<div class="c18s-tabs tv-span-all" role="tablist" aria-label="Tipo">'+tabs.map(function(t){
      var on = t[0]===tab, n = t[0]==="lista" ? nSaved : counts[t[0]];
      return '<button type="button" role="tab" aria-selected="'+on+'" class="c18s-tab'+(on ? ' is-on' : '')+'" data-c18s-tab="'+t[0]+'">'+(t[0]==="lista" ? iconSVG('heart',13) : '')+'<span>'+t[1]+'</span>'+(n ? '<b>'+n+'</b>' : '')+'</button>';
    }).join('')+(tvIsAdmin() ? '<button type="button" class="btn c18s-add" data-c18s-edit="">'+iconSVG('plus',14)+'<span>Añadir producto</span></button>' : '')+'</div>';
  if(tab==="lista") return html + c18ListHTML(all, saved);
  var list = all.filter(function(p){ return (tab==="todo" || p.tipo===tab) && (!q || tvFoodNorm(p.title+' '+(p.by||'')+' '+(p.category||'')+' '+(p.desc||'')).indexOf(q)>=0); });
  if(tab==="curso" || tab==="todo"){ var courses = tvCoursesSectionHTML(); if(courses && !q) html += '<div class="tv-span-all c18s-courses">'+courses+'</div>'; }
  var feat = tab==="todo" && !q ? list.filter(function(p){ return p.featured; }) : [];
  if(feat.length) html += '<section class="c18s-feat tv-span-all"><h2>Recomendados</h2><div class="c18s-feat-row">'+feat.map(function(p){
      var cta = c18Cta(p);
      return '<article class="c18s-fcard">'+c18CoverHTML(p, true)+'<div><span class="c18s-type">'+iconSVG((C18_TYPES[p.tipo]||{}).icon || 'book',12)+'<span>'+esc((C18_TYPES[p.tipo]||{}).l || '')+'</span></span><h3>'+esc(p.title)+'</h3>'+(p.by ? '<p class="c18s-by">'+esc(p.by)+'</p>' : '')+'<p class="c18s-desc">'+esc(p.desc||'')+'</p>'+
        '<div class="c18s-foot">'+(cta ? '<a class="btn primary" href="'+esc(cta.href)+'" target="_blank" rel="noopener">'+esc(cta.label)+'</a>' : '')+'<button type="button" class="btn" data-c18s-save="'+esc(p.id)+'">'+iconSVG('heart',14)+'<span>'+(c18Saved().indexOf(p.id)>=0 ? 'En tu lista' : 'Guardar')+'</span></button></div></div></article>';
    }).join('')+'</div></section>';
  html += list.length ? '<div class="c18s-grid tv-span-all">'+list.map(c18CardHTML).join('')+'</div>'
    : '<div class="card community-empty-cta tv-span-all">'+iconSVG('search',26)+'<p class="sub" style="margin-top:8px;">No encontramos nada'+(q ? ' con «'+esc(state.c18Q)+'»' : ' aquí todavía')+'.</p></div>';
  if(tab==="taller" || tab==="todo") html += '<p class="tv-body-note tv-span-all">'+iconSVG('info',13)+'<span>Algunos talleres los organizan otras personas o escuelas que recomendamos. La inscripción y el pago se hacen en su página.</span></p>';
  if(tab==="libro" || tab==="todo") html += '<p class="tv-body-note tv-span-all">'+iconSVG('info',13)+'<span>«Ver en Kindle» abre la tienda de Amazon; allí ves el precio y lo compras.</span></p>';
  return html;
}
function c18ListHTML(all, saved){
  var mine = all.filter(function(p){ return saved.indexOf(p.id)>=0; });
  var html = '<section class="card c18s-list tv-span-all"><div class="c18s-list-h"><div><h2>Mi lista</h2><p class="sub">Lo que guardaste para leer, hacer o comprar más adelante.</p></div><span class="c18s-list-n"><b>'+mine.length+'</b> '+(mine.length===1 ? 'producto' : 'productos')+'</span></div>'+
    (mine.length ? '<ul class="c18s-lines">'+mine.map(function(p){
      var cta = c18Cta(p);
      return '<li>'+c18CoverHTML(p)+'<div class="c18s-line-tx"><span class="c18s-type">'+esc((C18_TYPES[p.tipo]||{}).l || '')+'</span><b>'+esc(p.title)+'</b><small>'+esc(p.by || '')+'</small></div>'+
        '<span class="c18s-price">'+esc(p.price || (p.tipo==="libro" ? 'Precio en Kindle' : 'Consultar'))+'</span>'+
        '<div class="c18s-line-act">'+(cta ? '<a class="btn primary" href="'+esc(cta.href)+'" target="_blank" rel="noopener">'+esc(cta.label)+'</a>' : '')+
          '<button type="button" class="btn" data-c18s-track="'+esc(p.id)+'">'+iconSVG('check',13)+'<span>Lo empecé</span></button>'+
          '<button type="button" class="tv-iconbtn" data-c18s-save="'+esc(p.id)+'" aria-label="Quitar de Mi lista">'+iconSVG('trash',14)+'</button></div></li>';
    }).join('')+'</ul>' : '<div class="c18s-empty">'+iconSVG('heart',24)+'<p>Toca el corazón de cualquier libro, taller o curso para guardarlo aquí.</p><button type="button" class="btn primary" data-c18s-tab="todo">Ver el catálogo</button></div>')+
  '</section>'+
  '<h2 class="c18s-trk-h tv-span-all">Lo que estás haciendo</h2><p class="sub c18s-trk-s tv-span-all">«Lo empecé» lo pasa aquí para que registres tu avance, tus horas y lo que aprendiste.</p>';
  var trk = icpCatalogoHTML(); try{ trk = trk.replace(catalogoSugerenciasHTML(), ''); }catch(e){}
  return html + '<div class="tv-span-all c18s-trk">'+trk+'</div>';
}
function c18DetailHTML(p){
  var cta = c18Cta(p), saved = c18Saved().indexOf(p.id)>=0, T = C18_TYPES[p.tipo] || C18_TYPES.libro;
  var rows = [['Tipo', T.l], [p.tipo==="libro" ? 'Autor' : 'Organiza', p.by], ['Tema', p.category], ['Modalidad', p.mode], ['Lugar', p.place], ['Fecha', p.date ? fmtDateLong(p.date) : ''], ['Duración', p.duration], ['Precio', p.price || (p.tipo==="libro" ? 'Lo ves en Kindle' : '')]].filter(function(r){ return r[1]; });
  return '<div class="c18s-detail">'+c18CoverHTML(p, true)+'<div class="c18s-d-tx"><span class="c18s-type">'+iconSVG(T.icon,12)+'<span>'+esc(T.l)+'</span></span>'+
    '<h2 id="tv-modal-title">'+esc(p.title)+'</h2>'+(p.by ? '<p class="c18s-by">'+esc(p.by)+'</p>' : '')+
    (p.desc ? '<p class="c18s-desc">'+esc(p.desc)+'</p>' : '')+
    '<dl class="c18s-dl">'+rows.map(function(r){ return '<div><dt>'+esc(r[0])+'</dt><dd>'+esc(r[1])+'</dd></div>'; }).join('')+'</dl>'+
    '<div class="c18s-foot">'+(cta ? '<a class="btn primary" href="'+esc(cta.href)+'"'+(cta.ext ? ' target="_blank" rel="noopener"' : '')+'>'+iconSVG('external',14)+'<span>'+esc(cta.label)+'</span></a>' : '')+
      '<button type="button" class="btn" data-c18s-save="'+esc(p.id)+'">'+iconSVG('heart',14)+'<span>'+(saved ? 'Quitar de Mi lista' : 'Guardar en Mi lista')+'</span></button>'+
      '<button type="button" class="btn ghost" data-c18s-track="'+esc(p.id)+'">'+iconSVG('check',14)+'<span>Lo empecé</span></button></div>'+
    (p.by && p.by!=="The Value" && p.tipo!=="libro" ? '<p class="tv-body-note">'+iconSVG('info',13)+'<span>Lo organiza '+esc(p.by)+'. La inscripción y el pago se hacen en su página.</span></p>' : '')+
  '</div></div>';
}
/* Admin: añadir o editar un producto */
function c18Editor(id){
  var p = id ? JSON.parse(JSON.stringify(c18Store().filter(function(x){ return x.id===id; })[0] || {})) : {tipo:"libro", published:true};
  var f = function(n, l, v, type, ph){ return '<label class="field">'+l+'<input name="'+n+'" type="'+(type||'text')+'" value="'+esc(v||'')+'"'+(ph ? ' placeholder="'+esc(ph)+'"' : '')+'></label>'; };
  var card = tvModalOpen('<form class="c18s-form" id="c18s-form" novalidate><h2 id="tv-modal-title">'+(id ? 'Editar producto' : 'Añadir producto')+'</h2>'+
    '<div class="c18s-fgrid">'+
      '<label class="field">Tipo<select name="tipo">'+Object.keys(C18_TYPES).map(function(k){ return '<option value="'+k+'"'+(p.tipo===k ? ' selected' : '')+'>'+C18_TYPES[k].l+'</option>'; }).join('')+'</select></label>'+
      f('title', 'Título', p.title)+f('by', 'Autor u organizador', p.by, 'text', 'Ej.: James Clear, Escuela X')+f('category', 'Tema', p.category, 'text', 'Mentalidad, Hábitos…')+
      f('price', 'Precio (texto)', p.price, 'text', 'Ej.: 45.000 COP, Gratis')+f('link', 'Enlace', p.link, 'url', 'https://… (en libros, si lo dejas vacío buscamos en Kindle)')+
      f('linkLabel', 'Texto del botón', p.linkLabel, 'text', 'Ver en Kindle, Inscribirme…')+f('image', 'Imagen de portada (URL)', p.image, 'url', 'https://…')+
      f('mode', 'Modalidad', p.mode, 'text', 'Online, Presencial')+f('place', 'Lugar', p.place, 'text', 'Bogotá, Madrid…')+f('date', 'Fecha', p.date, 'date')+f('duration', 'Duración', p.duration, 'text', '4 semanas, 2 horas…')+
      '<label class="field c18s-span">Descripción<textarea name="desc" rows="3">'+esc(p.desc||'')+'</textarea></label>'+
      '<label class="c18s-chk"><input type="checkbox" name="featured"'+(p.featured ? ' checked' : '')+'><span>Recomendado (sale arriba)</span></label>'+
      '<label class="c18s-chk"><input type="checkbox" name="published"'+(p.published!==false ? ' checked' : '')+'><span>Publicado</span></label>'+
    '</div><p class="tv-co-error" id="c18s-err" role="alert"></p>'+
    '<div class="tv-aform-foot">'+(id ? '<button type="button" class="btn ghost c18s-del" data-c18s-del="'+esc(id)+'">'+iconSVG('trash',14)+'<span>Eliminar</span></button>' : '')+
      '<button type="button" class="btn ghost" data-tv-modal-close>Cancelar</button><button type="submit" class="btn primary">'+iconSVG('check',14)+'<span>Guardar</span></button></div></form>', {wide:true});
  var form = card.querySelector('#c18s-form');
  form.addEventListener('submit', function(e){
    e.preventDefault();
    var fd = new FormData(form), o = {};
    ['tipo','title','by','category','price','link','linkLabel','image','mode','place','date','duration','desc'].forEach(function(k){ o[k] = String(fd.get(k)||'').trim(); });
    o.featured = !!fd.get('featured'); o.published = !!fd.get('published');
    if(!o.title){ card.querySelector('#c18s-err').textContent = 'Escribe el título.'; return; }
    if((o.link && !/^https?:\/\//i.test(o.link)) || (o.image && !/^https?:\/\//i.test(o.image))){ card.querySelector('#c18s-err').textContent = 'El enlace y la imagen deben empezar por https://'; return; }
    if(!state.db){ card.querySelector('#c18s-err').textContent = 'No hay conexión con la base de datos.'; return; }
    var nid = (id && id.indexOf("def_")!==0) ? id : ("st_"+Date.now().toString(36)+Math.floor(Math.random()*1296).toString(36));
    o.updatedAt = nowISO(); if(!id || id.indexOf("def_")===0) o.createdAt = nowISO();
    o.order = p.order!=null ? p.order : c18Store().length;
    var seed = (!state.cmsStore || !state.cmsStore.length) ? C18_DEFAULT_STORE.filter(function(x){ return x.id!==id; }) : [];
    Promise.all(seed.map(function(x, i){ var d = Object.assign({}, x, {order:i, createdAt:nowISO()}); delete d.id; return state.db.collection("cmsStore").doc(x.id.replace(/^def_/, "st_d_")).set(d); }))
      .then(function(){ return state.db.collection("cmsStore").doc(nid).set(o); })
      .then(function(){ tvModalClose(); tvToast('Producto guardado.', 'ok'); c18StoreLoad(true); })
      .catch(function(err){ console.error(err); card.querySelector('#c18s-err').textContent = 'No se pudo guardar. Revisa que tu cuenta sea de administración.'; });
  });
}

/* ---------- Render ---------- */
renderCatalogo = function(){
  if(!state.icpWorkshopsLoaded){
    var catTitle = sectionTitleHTML("Catálogo", "Libros, talleres y cursos para seguir creciendo");
    var elapsed = state.subscribeStartedAt ? (Date.now()-state.subscribeStartedAt) : 0;
    $("#main").innerHTML = catTitle + loadingOrStuckCard("Catálogo", elapsed<=10000);
    wireSubnavDropdowns();
    if(elapsed<=10000) setTimeout(function(){ if(state.activeTab==="catalogo" && !state.icpWorkshopsLoaded) renderCatalogo(); }, 2000);
    return;
  }
  c18StoreLoad(false);
  $("#main").innerHTML = c18StoreHTML();
  wireSubnavDropdowns();
  if(state.c18Tab==="lista") wireICPCatalogo();
};
document.addEventListener('click', function(e){
  var t = e.target && e.target.closest ? e.target : null; if(!t) return;
  var b;
  if((b = t.closest('[data-c18s-tab]')) && state.activeTab==="catalogo"){ state.c18Tab = b.getAttribute('data-c18s-tab'); renderCatalogo(); return; }
  if((b = t.closest('[data-c18s-save]'))){
    e.preventDefault(); var id = b.getAttribute('data-c18s-save'), s = c18Saved().slice(), i = s.indexOf(id);
    if(i>=0) s.splice(i, 1); else s.push(id);
    c18SetSaved(s); tvToast(i>=0 ? 'Quitado de Mi lista.' : 'Guardado en Mi lista.', 'ok');
    if(tvModalState.el && b.closest('.c18s-detail')){ var p0 = c18Store().filter(function(x){ return x.id===id; })[0]; if(p0) tvOpenDetail(c18DetailHTML(p0)); }
    if(state.activeTab==="catalogo") renderCatalogo();
    return;
  }
  if((b = t.closest('[data-c18s-open]'))){ var p = c18Store().filter(function(x){ return x.id===b.getAttribute('data-c18s-open'); })[0]; if(p) tvOpenDetail(c18DetailHTML(p)); return; }
  if((b = t.closest('[data-c18s-track]'))){
    var pt = c18Store().filter(function(x){ return x.id===b.getAttribute('data-c18s-track'); })[0]; if(!pt) return;
    var exists = (state.icpWorkshops||[]).some(function(w){ return w.name===pt.title; });
    if(!exists){
      var wid = "icpw_"+Date.now()+"_"+Math.floor(Math.random()*999), w = {name:pt.title, tipo:pt.tipo, description:pt.desc||"", institution:pt.by||"", category:pt.category||"", startDate:todayISO(), endDate:"", status:"en_curso", baseHours:0, targetHours:0, rating:5, learnings:"", dailyLog:[]};
      state.icpWorkshops.push(Object.assign({id:wid, _localUpdatedAt:Date.now()}, w));
      if(state.db) uColl("icpWorkshops").doc(wid).set(w).catch(function(err){ console.error(err); });
    }
    tvModalClose(); tvToast(exists ? 'Ya lo tienes en «Lo que estás haciendo».' : 'Añadido a «Lo que estás haciendo». Registra ahí tu avance.', 'ok');
    state.activeTab = "catalogo"; state.c18Tab = "lista"; renderAll(); return;
  }
  if((b = t.closest('[data-c18s-edit]')) && tvIsAdmin()){ c18Editor(b.getAttribute('data-c18s-edit')); return; }
  if((b = t.closest('[data-c18s-del]')) && tvIsAdmin()){
    var did = b.getAttribute('data-c18s-del');
    armDangerButton(b, '¿Eliminar?', function(){
      if(did.indexOf("def_")===0){ tvToast('Este es un producto de ejemplo: edítalo o desmárcalo como publicado.'); return; }
      state.db.collection("cmsStore").doc(did).delete().then(function(){ tvModalClose(); tvToast('Producto eliminado.', 'ok'); c18StoreLoad(true); }).catch(function(err){ console.error(err); });
    });
  }
});
document.addEventListener('input', debounce(function(e){
  if(!e.target || !e.target.hasAttribute || !e.target.hasAttribute('data-c18s-q')) return;
  state.c18Q = e.target.value; renderCatalogo();
  var q = document.querySelector('[data-c18s-q]'); if(q){ try{ q.focus(); q.setSelectionRange(q.value.length, q.value.length); }catch(err){} }
}, 300));
