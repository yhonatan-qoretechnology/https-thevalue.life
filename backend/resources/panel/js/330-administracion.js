/* ---------- Administración ---------- */
var ADMIN_TABS = [
  {id:"resumen", label:"Resumen", icon:"grid"},
  {id:"cursos", label:"Cursos", icon:"book"},
  {id:"panel", label:"Inicio y anuncios", icon:"megaphone"},
  {id:"web", label:"Textos de la web", icon:"globe"},
  {id:"planes", label:"Planes y acceso", icon:"crown"},
  {id:"usuarios", label:"Usuarios", icon:"users"},
  {id:"pagos", label:"Pagos", icon:"card"}
];
var TV_COURSE_CATEGORIES = ["Mentalidad","Propósito","Hábitos","Emociones","Cuerpo","Nutrición","Finanzas","Relaciones","Otro"];
var TV_COURSE_LEVELS = ["Inicial","Intermedio","Avanzado"];
function tvAdminMode(){ return TV_API.active ? "server" : (TV_LOCAL.active ? "local" : "claude"); }
function tvAdminModeNote(){
  var m = tvAdminMode();
  if(m==="server") return 'Conectado al servidor: los cambios se guardan en la base de datos y los ve todo el mundo.';
  if(m==="local") return 'Modo demostración: los cambios se guardan en este navegador (también los ve la web principal abierta aquí).';
  return 'Dentro de Claude: los cambios se guardan en la base de datos de este artefacto.';
}
function tvAdminDraft(form, base){
  state.adminDraft = state.adminDraft || {};
  if(!state.adminDraft[form]) state.adminDraft[form] = JSON.parse(JSON.stringify(base || {}));
  return state.adminDraft[form];
}
function tvAdminSetPath(obj, path, val){
  var parts = path.split("."), o = obj;
  for(var i=0;i<parts.length-1;i++){ if(!o[parts[i]] || typeof o[parts[i]]!=="object") o[parts[i]] = {}; o = o[parts[i]]; }
  o[parts[parts.length-1]] = val;
}
function tvAdminGetPath(obj, path){
  return path.split(".").reduce(function(o, k){ return (o && typeof o==="object") ? o[k] : undefined; }, obj);
}
function tvAdminField(label, inner, hint, wide){
  return '<label class="tv-af'+(wide?' is-wide':'')+'"><span class="tv-af-l">'+esc(label)+'</span>'+inner+(hint?'<small class="tv-af-h">'+hint+'</small>':'')+'</label>';
}
function tvAdminInput(form, path, draft, attrs){
  var v = tvAdminGetPath(draft, path);
  return '<input '+(attrs||'type="text"')+' data-af="'+form+'" data-af-path="'+path+'" value="'+esc(v==null?'':v)+'">';
}
function tvAdminTextarea(form, path, draft, rows){
  var v = tvAdminGetPath(draft, path);
  return '<textarea rows="'+(rows||3)+'" data-af="'+form+'" data-af-path="'+path+'">'+esc(v==null?'':v)+'</textarea>';
}
function tvAdminSwitch(form, path, draft, label){
  var v = tvAdminGetPath(draft, path);
  return '<label class="tv-aswitch"><input type="checkbox" data-af="'+form+'" data-af-path="'+path+'"'+(v!==false?' checked':'')+'><span class="switch-track"></span><span>'+esc(label)+'</span></label>';
}
function tvAdminHTML(){
  var tab = state.adminTab || "modulos";
  if(!ADMIN_TABS.some(function(t){ return t.id===tab; })) tab = "modulos";
  state.adminTab = tab;
  var body;
  switch(tab){
    case "modulos": body = tvAdminModulosHTML(); break;
    case "cursos": body = tvAdminCursosHTML(); break;
    case "panel": body = tvAdminPanelHTML(); break;
    case "web": body = tvAdminWebHTML(); break;
    case "planes": body = tvAdminPlanesHTML(); break;
    case "usuarios": body = tvAdminUsuariosHTML(); break;
    case "pagos": body = tvAdminPagosHTML(); break;
    default: body = tvAdminResumenHTML();
  }
  var groups = [];
  ADMIN_TABS.forEach(function(t){ var g = groups.filter(function(x){ return x.name===t.group; })[0]; if(!g){ g = {name:t.group, items:[]}; groups.push(g); } g.items.push(t); });
  var mode = tvAdminMode();
  return '<div class="tv-admin tv-adm3">'+
    '<aside class="tv-adm3-side">'+
      '<div class="tv-adm3-brand"><span class="tv-adm3-logo">'+iconSVG('layers', 19)+'</span><div><b>Constructor</b><small>Administración de The Value</small></div></div>'+
      '<nav class="tv-adm3-nav" role="tablist" aria-label="Secciones de administración">'+groups.map(function(g){
        return '<div class="tv-adm3-group"><small>'+esc(g.name)+'</small>'+g.items.map(function(t){
          return '<button type="button" role="tab" aria-selected="'+(t.id===tab)+'" class="tv-admin-tab'+(t.id===tab ? ' active' : '')+'" data-admin-tab="'+t.id+'">'+iconSVG(t.icon, 16)+'<span>'+esc(t.label)+'</span></button>';
        }).join('')+'</div>';
      }).join('')+'</nav>'+
      '<div class="tv-adm3-mode is-'+mode+'">'+iconSVG(mode==="server" ? 'globe' : (mode==="local" ? 'info' : 'sparkles'), 14)+'<span>'+esc(tvAdminModeNote())+'</span></div>'+
      '<button type="button" class="btn ghost tv-adm3-back" data-config-back>'+iconSVG('chevronLeft', 15)+'<span>Volver a Configuración</span></button>'+
    '</aside>'+
    '<section class="tv-adm3-main tv-admin-body" role="tabpanel">'+body+'</section>'+
  '</div>';
}

/* ---- Resumen ---- */
function tvAdminStats(){
  if(tvAdminMode()==="server"){
    if(state.adminStats && Date.now()-state.adminStatsAt < 30000) return state.adminStats;
    if(!state.adminStatsLoading){
      state.adminStatsLoading = true;
      tvApiFetch("admin/stats").then(function(j){ state.adminStats = j.stats; state.adminStatsAt = Date.now(); }, function(){ state.adminStats = state.adminStats || {}; })
        .then(function(){ state.adminStatsLoading = false; if(state.activeTab==="config" && state.configSection==="admin" && (state.adminTab||"resumen")==="resumen") renderConfig(); });
    }
    return state.adminStats || null;
  }
  var users = tvAdminLocalUsers(), s = {users:users.length, new30:0, active30:0, trials:0, pro:0, basico:0, payments:0, revenue:[]};
  var since = Date.now()-30*864e5, total = 0;
  users.forEach(function(u){
    var m = u.membership;
    if(u.createdAt && Date.parse(u.createdAt)>since) s.new30++;
    if(m.source==="trial") s.trials++;
    if(m.paidPlan==="pro") s.pro++; else if(m.paidPlan==="basico") s.basico++;
    (u.payments||[]).forEach(function(p){ s.payments++; if(p.provider!=="demo" && p.amount) total += +p.amount; });
  });
  if(total) s.revenue = [{currency:"EUR", total:total, n:s.payments}];
  return s;
}
function tvAdminResumenHTML(){
  var s = tvAdminStats();
  function tile(label, val, icon, hint){ return '<div class="tv-astat"><span class="tv-astat-ic">'+iconSVG(icon,16)+'</span><span class="tv-astat-l">'+esc(label)+'</span><b>'+(val==null?'<span class="spinner sm"></span>':esc(String(val)))+'</b>'+(hint?'<small>'+esc(hint)+'</small>':'')+'</div>'; }
  var rev = s && s.revenue && s.revenue.length ? s.revenue.map(function(r){ return Number(r.total||0).toLocaleString('es-ES',{minimumFractionDigits:2, maximumFractionDigits:2})+' '+(r.currency==="EUR"?'€':esc(r.currency||'')); }).join(' · ') : (s ? '0,00 €' : null);
  var nC = (state.cmsCourses||[]).length, nA = (state.cmsAnnouncements||[]).filter(function(a){ return a.active!==false; }).length;
  return '<div class="tv-astats">'+
      tile("Usuarios", s ? s.users : null, "users", s && s.new30!=null ? s.new30+" nuevos en 30 días" : "")+
      tile("En prueba gratis", s ? s.trials : null, "crown", "Pro durante la prueba")+
      tile("Plan Pro", s ? s.pro : null, "star", "pagado")+
      tile("Plan Básico", s ? s.basico : null, "check", "pagado")+
      tile("Ingresos", rev, "card", "sin contar pagos de prueba")+
      tile("Cursos", nC, "book", nA+(nA===1?' anuncio activo':' anuncios activos'))+
    '</div>'+
    '<div class="tv-agrid2">'+
      '<div class="card tv-acard"><h3>Accesos rápidos</h3><div class="tv-aquick">'+
        '<button type="button" class="btn" data-tv-admin-new="curso">'+iconSVG('plus',15)+'<span>Nuevo curso</span></button>'+
        '<button type="button" class="btn" data-tv-admin-new="anuncio">'+iconSVG('megaphone',15)+'<span>Nuevo anuncio</span></button>'+
        '<button type="button" class="btn" data-admin-tab="planes">'+iconSVG('tag',15)+'<span>Precios y prueba</span></button>'+
        '<button type="button" class="btn" data-admin-tab="web">'+iconSVG('globe',15)+'<span>Textos de la web</span></button>'+
      '</div></div>'+
      '<div class="card tv-acard"><h3>Ver la app como…</h3><p class="sub">Comprueba qué ve cada plan sin cambiar tu cuenta.</p><div class="tv-aquick">'+
        ['pro','basico','none'].map(function(p){ var n = {pro:'Pro',basico:'Básico',none:'Prueba terminada'}[p]; return '<button type="button" class="btn'+(state.tvPlanPreview===p?' primary':'')+'" data-tv-preview="'+p+'">'+esc(n)+'</button>'; }).join('')+
        (state.tvPlanPreview ? '<button type="button" class="btn ghost" data-tv-preview="">Salir</button>' : '')+
      '</div></div>'+
      tvAdminWaCardHTML()+
    '</div>';
}

/* ---- Cursos ---- */
function tvAdminCursosHTML(){
  var list = state.cmsCourses || [];
  return '<div class="tv-asec-head"><div><h3>Cursos</h3><p class="sub">Aparecen en Catálogo. Los de Pro se ven con candado para quien tiene Básico.</p></div>'+
    '<button type="button" class="btn primary" data-tv-admin-new="curso">'+iconSVG('plus',15)+'<span>Nuevo curso</span></button></div>'+
    (list.length ? '<div class="tv-acourses">'+list.map(function(c, i){
      var n = (c.lessons||[]).length;
      return '<div class="tv-acourse'+(c.published===false?' is-draft':'')+'">'+
        '<span class="tv-acourse-cover tone-'+(i%4)+'">'+tvCourseCover(c)+'</span>'+
        '<div class="tv-acourse-main"><b>'+esc(c.title||'Sin título')+'</b>'+
          '<span class="tv-acourse-meta"><span class="tv-plan-pill '+(c.plan==="pro"?'is-pro':'is-basic')+'">'+(c.plan==="pro"?'Pro':'Básico')+'</span>'+n+(n===1?' lección':' lecciones')+' · '+(c.published===false?'Borrador':'Publicado')+'</span></div>'+
        '<div class="tv-acourse-act">'+
          '<button type="button" class="tv-iconbtn tv-rot-up" data-tv-course-move="'+esc(c.id)+'" data-dir="-1" aria-label="Subir"'+(i===0?' disabled':'')+'>'+iconSVG('chevronDown',15)+'</button>'+
          '<button type="button" class="tv-iconbtn" data-tv-course-move="'+esc(c.id)+'" data-dir="1" aria-label="Bajar"'+(i===list.length-1?' disabled':'')+'>'+iconSVG('chevronDown',15)+'</button>'+
          '<button type="button" class="btn ghost" data-tv-course-pub="'+esc(c.id)+'">'+(c.published===false?'Publicar':'Ocultar')+'</button>'+
          '<button type="button" class="btn" data-tv-course-edit="'+esc(c.id)+'">'+iconSVG('edit',14)+'<span>Editar</span></button>'+
          '<button type="button" class="btn ghost danger" data-tv-course-del="'+esc(c.id)+'">'+iconSVG('trash',14)+'</button>'+
        '</div></div>';
    }).join('')+'</div>' : '<div class="card empty tv-aempty">'+iconSVG('book',22)+'<p>Aún no hay cursos. Crea el primero: título, portada, plan y sus lecciones con vídeo.</p></div>');
}
function tvCourseEditorHTML(c){
  var isNew = !c.id;
  var lessons = c.lessons && c.lessons.length ? c.lessons : [{id:cid("ls"), title:"", video:"", duration:"", text:""}];
  return '<form class="tv-aform" id="tv-course-form" novalidate>'+
    '<h2 id="tv-modal-title">'+(isNew?'Nuevo curso':'Editar curso')+'</h2>'+
    '<div class="tv-agrid">'+
      tvAdminField('Título', '<input name="title" required maxlength="120" value="'+esc(c.title||'')+'" placeholder="Ej.: Reprograma tus creencias">', '', true)+
      tvAdminField('Subtítulo', '<input name="subtitle" maxlength="160" value="'+esc(c.subtitle||'')+'" placeholder="Una frase que lo resuma">', '', true)+
      tvAdminField('Descripción', '<textarea name="description" rows="3" maxlength="2000">'+esc(c.description||'')+'</textarea>', '', true)+
      tvAdminField('Categoría', '<select name="category">'+TV_COURSE_CATEGORIES.map(function(x){ return '<option'+(x===c.category?' selected':'')+'>'+x+'</option>'; }).join('')+'</select>')+
      tvAdminField('Nivel', '<select name="level">'+TV_COURSE_LEVELS.map(function(x){ return '<option'+(x===c.level?' selected':'')+'>'+x+'</option>'; }).join('')+'</select>')+
      tvAdminField('Duración', '<input name="duration" maxlength="40" value="'+esc(c.duration||'')+'" placeholder="Ej.: 2 h 30 min">')+
      tvAdminField('Imparte', '<input name="instructor" maxlength="80" value="'+esc(c.instructor||'')+'" placeholder="Nombre de quien lo imparte">')+
    '</div>'+
    '<div class="tv-af-row">'+
      '<fieldset class="tv-aseg"><legend>Plan</legend>'+
        '<label><input type="radio" name="plan" value="basico"'+(c.plan!=="pro"?' checked':'')+'><span>Básico y Pro</span></label>'+
        '<label><input type="radio" name="plan" value="pro"'+(c.plan==="pro"?' checked':'')+'><span>Solo Pro</span></label>'+
      '</fieldset>'+
      '<label class="tv-aswitch"><input type="checkbox" name="published"'+(c.published!==false?' checked':'')+'><span class="switch-track"></span><span>Publicado</span></label>'+
    '</div>'+
    '<div class="tv-acover">'+
      '<div class="tv-acover-prev" id="tv-cover-prev">'+iconSVG('image',26)+(c.cover?'<img src="'+esc(c.cover)+'" alt="" onerror="this.style.display=\'none\'">':'')+'</div>'+
      '<div class="tv-acover-ctl">'+
        '<span class="tv-af-l">Portada</span>'+
        '<label class="btn">'+iconSVG('upload',15)+'<span>Subir imagen</span><input type="file" accept="image/*" id="tv-cover-file" hidden></label>'+
        '<input name="cover" id="tv-cover-url" value="'+esc(c.cover && c.cover.indexOf('data:')!==0 ? c.cover : '')+'" placeholder="…o pega la dirección de una imagen (https://…)">'+
        '<input type="hidden" name="coverData" id="tv-cover-data" value="'+esc(c.cover && c.cover.indexOf('data:')===0 ? c.cover : '')+'">'+
        '<small class="tv-af-h" id="tv-cover-msg">JPG, PNG o WebP. Se recomienda 1200×675 px.</small>'+
      '</div>'+
    '</div>'+
    '<div class="tv-alessons"><div class="tv-asec-head small"><h3>Lecciones</h3><button type="button" class="btn" id="tv-lesson-add">'+iconSVG('plus',14)+'<span>Añadir lección</span></button></div>'+
      '<ol id="tv-lesson-list">'+lessons.map(tvLessonRowHTML).join('')+'</ol>'+
      '<small class="tv-af-h">El vídeo puede ser un enlace de YouTube, Vimeo o un archivo .mp4.</small>'+
    '</div>'+
    '<p class="tv-co-error" id="tv-course-err" role="alert"></p>'+
    '<div class="tv-aform-foot"><button type="button" class="btn ghost" data-tv-modal-close>Cancelar</button><button type="submit" class="btn primary">'+iconSVG('check',15)+'<span>'+(isNew?'Crear curso':'Guardar cambios')+'</span></button></div>'+
  '</form>';
}
function tvLessonRowHTML(l){
  return '<li class="tv-alesson" data-lid="'+esc(l.id)+'">'+
    '<span class="tv-alesson-n"></span>'+
    '<div class="tv-alesson-f">'+
      '<input data-l="title" maxlength="120" value="'+esc(l.title||'')+'" placeholder="Título de la lección" aria-label="Título de la lección">'+
      '<div class="tv-alesson-2"><input data-l="video" value="'+esc(l.video||'')+'" placeholder="Enlace del vídeo" aria-label="Enlace del vídeo"><input data-l="duration" maxlength="20" value="'+esc(l.duration||'')+'" placeholder="Duración" aria-label="Duración"></div>'+
      '<textarea data-l="text" rows="2" maxlength="4000" placeholder="Texto o tarea de la lección (opcional)" aria-label="Texto de la lección">'+esc(l.text||'')+'</textarea>'+
    '</div>'+
    '<div class="tv-alesson-act"><button type="button" class="tv-iconbtn tv-rot-up" data-lmove="-1" aria-label="Subir lección">'+iconSVG('chevronDown',14)+'</button><button type="button" class="tv-iconbtn" data-lmove="1" aria-label="Bajar lección">'+iconSVG('chevronDown',14)+'</button><button type="button" class="tv-iconbtn danger" data-ldel aria-label="Quitar lección">'+iconSVG('trash',14)+'</button></div>'+
  '</li>';
}
/* Imagen: con servidor se sube a uploads/; sin servidor se guarda reducida dentro del curso. */
function tvImageToDataUrl(file, maxW){
  return new Promise(function(res, rej){
    var fr = new FileReader();
    fr.onload = function(){
      var img = new Image();
      img.onload = function(){
        var w = Math.min(maxW||1000, img.naturalWidth||img.width), h = Math.round(w * (img.naturalHeight||img.height) / (img.naturalWidth||img.width));
        var cv = document.createElement('canvas'); cv.width = w; cv.height = h;
        cv.getContext('2d').drawImage(img, 0, 0, w, h);
        try{ res(cv.toDataURL('image/jpeg', 0.8)); }catch(e){ rej(e); }
      };
      img.onerror = function(){ rej(new Error("No se pudo leer la imagen.")); };
      img.src = fr.result;
    };
    fr.onerror = function(){ rej(new Error("No se pudo leer el archivo.")); };
    fr.readAsDataURL(file);
  });
}
function tvUploadImage(file){
  if(!file || !/^image\//.test(file.type)) return Promise.reject(new Error("Elige una imagen (JPG, PNG o WebP)."));
  if(tvAdminMode()==="server"){
    var fd = new FormData(); fd.append('file', file);
    return tvApiFetch("upload", {formData:fd, timeout:60000}).then(function(j){ return j.url; });
  }
  return tvImageToDataUrl(file, 1000);
}
function tvOpenCourseEditor(id){
  var c = id ? JSON.parse(JSON.stringify((state.cmsCourses||[]).filter(function(x){ return x.id===id; })[0] || {})) : {plan:"basico", published:true, category:"Mentalidad", level:"Inicial"};
  var card = tvModalOpen(tvCourseEditorHTML(c), {wide:true});
  var form = card.querySelector('#tv-course-form'), list = card.querySelector('#tv-lesson-list');
  function renum(){ $all('.tv-alesson', list).forEach(function(li, i){ li.querySelector('.tv-alesson-n').textContent = i+1; }); }
  renum();
  card.querySelector('#tv-lesson-add').addEventListener('click', function(){
    list.insertAdjacentHTML('beforeend', tvLessonRowHTML({id:cid("ls")})); renum();
    var last = list.lastElementChild.querySelector('input'); if(last) last.focus();
  });
  list.addEventListener('click', function(e){
    var li = e.target.closest('.tv-alesson'); if(!li) return;
    if(e.target.closest('[data-ldel]')){ if(list.children.length>1){ li.parentNode.removeChild(li); renum(); } else { $all('input,textarea', li).forEach(function(x){ x.value=''; }); } return; }
    var mv = e.target.closest('[data-lmove]');
    if(mv){ var d = +mv.getAttribute('data-lmove'); if(d<0 && li.previousElementSibling) list.insertBefore(li, li.previousElementSibling); else if(d>0 && li.nextElementSibling) list.insertBefore(li.nextElementSibling, li); renum(); }
  });
  var prev = card.querySelector('#tv-cover-prev'), urlIn = card.querySelector('#tv-cover-url'), dataIn = card.querySelector('#tv-cover-data'), msg = card.querySelector('#tv-cover-msg');
  function showCover(src){ prev.innerHTML = iconSVG('image',26) + (src ? '<img src="'+esc(src)+'" alt="" onerror="this.style.display=\'none\'">' : ''); }
  urlIn.addEventListener('input', function(){ if(urlIn.value.trim()){ dataIn.value = ''; showCover(urlIn.value.trim()); } else showCover(dataIn.value); });
  card.querySelector('#tv-cover-file').addEventListener('change', function(){
    var f = this.files && this.files[0]; if(!f) return;
    msg.textContent = 'Subiendo imagen…';
    tvUploadImage(f).then(function(src){
      if(src.indexOf('data:')===0){ dataIn.value = src; urlIn.value = ''; } else { urlIn.value = src; dataIn.value = ''; }
      showCover(src); msg.textContent = 'Imagen lista.';
    }, function(e){ msg.textContent = (e && e.message) || 'No se pudo subir la imagen.'; });
  });
  form.addEventListener('submit', function(e){
    e.preventDefault();
    var err = card.querySelector('#tv-course-err'), fd = new FormData(form);
    var title = String(fd.get('title')||'').trim();
    if(!title){ err.textContent = 'Escribe el título del curso.'; form.querySelector('[name=title]').focus(); return; }
    var lessons = $all('.tv-alesson', list).map(function(li){
      var o = {id:li.getAttribute('data-lid')};
      $all('[data-l]', li).forEach(function(x){ o[x.getAttribute('data-l')] = x.value.trim(); });
      return o;
    }).filter(function(l){ return l.title || l.video || l.text; });
    var now = nowISO(), id0 = c.id || cid("course");
    var data = {
      title:title, subtitle:String(fd.get('subtitle')||'').trim(), description:String(fd.get('description')||'').trim(),
      category:fd.get('category'), level:fd.get('level'), duration:String(fd.get('duration')||'').trim(), instructor:String(fd.get('instructor')||'').trim(),
      plan:fd.get('plan')==="pro" ? "pro" : "basico", published:!!fd.get('published'),
      cover:String(fd.get('cover')||'').trim() || String(fd.get('coverData')||''),
      lessons:lessons.map(function(l){ return {id:l.id, title:l.title||'Lección', video:l.video||'', duration:l.duration||'', text:l.text||''}; }),
      order: c.order!=null ? c.order : ((state.cmsCourses||[]).length ? Math.max.apply(null, state.cmsCourses.map(function(x){ return x.order||0; }))+1 : 0),
      createdAt:c.createdAt || now, updatedAt:now
    };
    if(!state.db){ err.textContent = 'No hay conexión con la base de datos.'; return; }
    state.db.collection("cmsCourses").doc(id0).set(data).then(function(){
      tvModalClose(); tvToast(c.id ? 'Curso guardado.' : 'Curso creado.', 'ok'); tvCmsRefresh();
    }, function(e2){ err.textContent = (e2 && e2.message) || 'No se pudo guardar.'; });
  });
}

/* ---- Inicio y anuncios ---- */
function tvAdminPanelHTML(){
  var anns = state.cmsAnnouncements || [];
  var d = tvAdminDraft("dash", {featured:(state.cmsDashboard && state.cmsDashboard.featured) || HOME_FEATURED.map(function(f){ return {kicker:f.kicker, title:f.title, desc:f.desc, cta:f.cta, link:'#'+f.id, tone:"marca"}; }), promo:tvHomePromo()});
  var aud = {todos:"Todos", pro:"Pro (incluye prueba)", basico:"Solo Básico", prueba:"En prueba gratis", sinplan:"Sin plan"};
  return '<div class="tv-asec-head"><div><h3>Anuncios</h3><p class="sub">Salen arriba en Inicio. Cada persona puede ocultarlos.</p></div><button type="button" class="btn primary" data-tv-admin-new="anuncio">'+iconSVG('plus',15)+'<span>Nuevo anuncio</span></button></div>'+
    (anns.length ? '<div class="tv-aanns">'+anns.map(function(a){
      return '<div class="tv-aann'+(a.active===false?' is-off':'')+'"><span class="tv-ann-ic">'+iconSVG('megaphone',16)+'</span>'+
        '<div class="tv-aann-main"><b>'+esc(a.title||'Sin título')+'</b><small>'+esc(aud[a.audience||'todos']||'Todos')+(a.until?' · hasta el '+esc(a.until):'')+(a.active===false?' · desactivado':'')+'</small></div>'+
        '<button type="button" class="btn ghost" data-tv-ann-toggle="'+esc(a.id)+'">'+(a.active===false?'Activar':'Desactivar')+'</button>'+
        '<button type="button" class="btn" data-tv-ann-edit="'+esc(a.id)+'">'+iconSVG('edit',14)+'<span>Editar</span></button>'+
        '<button type="button" class="btn ghost danger" data-tv-ann-del="'+esc(a.id)+'">'+iconSVG('trash',14)+'</button></div>';
    }).join('')+'</div>' : '<p class="sub tv-aempty-inline">No hay anuncios. Úsalos para novedades, retos del mes o un evento en directo.</p>')+
    '<div class="card tv-acard"><div class="tv-asec-head small"><div><h3>Destacado (carrusel de Inicio)</h3><p class="sub">Hasta 6 tarjetas. El enlace puede ser una sección (#retos, #cuerpo…) o una web.</p></div>'+
      '<button type="button" class="btn" id="tv-feat-add"'+(d.featured.length>=6?' disabled':'')+'>'+iconSVG('plus',14)+'<span>Añadir tarjeta</span></button></div>'+
      '<div class="tv-afeats">'+d.featured.map(function(f, i){
        return '<div class="tv-afeat"><div class="tv-afeat-prev" style="background:'+(TV_FEATURED_TONES[f.tone]||TV_FEATURED_TONES.marca)+'"><small>'+esc(f.kicker||'')+'</small><b>'+esc(f.title||'Título')+'</b></div>'+
          '<div class="tv-agrid">'+
            tvAdminField('Etiqueta', tvAdminInput("dash","featured."+i+".kicker", d, 'type="text" maxlength="40"'))+
            tvAdminField('Título', tvAdminInput("dash","featured."+i+".title", d, 'type="text" maxlength="80"'))+
            tvAdminField('Texto', tvAdminInput("dash","featured."+i+".desc", d, 'type="text" maxlength="160"'), '', true)+
            tvAdminField('Botón', tvAdminInput("dash","featured."+i+".cta", d, 'type="text" maxlength="30"'))+
            tvAdminField('Enlace', tvAdminInput("dash","featured."+i+".link", d, 'type="text" maxlength="300"'))+
            tvAdminField('Color', '<select data-af="dash" data-af-path="featured.'+i+'.tone">'+Object.keys(TV_FEATURED_TONES).map(function(k){ return '<option value="'+k+'"'+(f.tone===k?' selected':'')+'>'+k.charAt(0).toUpperCase()+k.slice(1)+'</option>'; }).join('')+'</select>')+
          '</div><button type="button" class="tv-iconbtn danger" data-tv-feat-del="'+i+'" aria-label="Quitar tarjeta">'+iconSVG('trash',14)+'</button></div>';
      }).join('')+'</div>'+
    '</div>'+
    '<div class="card tv-acard"><h3>Banner final de Inicio</h3><div class="tv-agrid">'+
      tvAdminField('Etiqueta', tvAdminInput("dash","promo.kicker", d, 'type="text" maxlength="40"'))+
      tvAdminField('Título', tvAdminInput("dash","promo.title", d, 'type="text" maxlength="90"'))+
      tvAdminField('Texto', tvAdminTextarea("dash","promo.desc", d, 2), '', true)+
      tvAdminField('Botón', tvAdminInput("dash","promo.cta", d, 'type="text" maxlength="30"'))+
      tvAdminField('Enlace', tvAdminInput("dash","promo.link", d, 'type="text" maxlength="300"'))+
    '</div></div>'+
    '<div class="tv-asave"><button type="button" class="btn ghost" data-tv-admin-reset="dash">Descartar cambios</button><button type="button" class="btn primary" data-tv-admin-save="dash">'+iconSVG('check',15)+'<span>Guardar Inicio</span></button></div>';
}
function tvAnnEditorHTML(a){
  var tones = {brand:"Marca", tinta:"Oscuro", aviso:"Aviso"};
  var aud = {todos:"Todos", pro:"Pro (incluye prueba)", basico:"Solo Básico", prueba:"En prueba gratis", sinplan:"Sin plan"};
  return '<form class="tv-aform" id="tv-ann-form" novalidate><h2 id="tv-modal-title">'+(a.id?'Editar anuncio':'Nuevo anuncio')+'</h2>'+
    '<div class="tv-agrid">'+
      tvAdminField('Título', '<input name="title" required maxlength="90" value="'+esc(a.title||'')+'" placeholder="Ej.: Nuevo reto de noviembre">', '', true)+
      tvAdminField('Texto', '<textarea name="text" rows="3" maxlength="400">'+esc(a.text||'')+'</textarea>', '', true)+
      tvAdminField('Botón (opcional)', '<input name="cta" maxlength="30" value="'+esc(a.cta||'')+'" placeholder="Ej.: Ver el reto">')+
      tvAdminField('Enlace (opcional)', '<input name="link" maxlength="300" value="'+esc(a.link||'')+'" placeholder="#retos o https://…">')+
      tvAdminField('Para quién', '<select name="audience">'+Object.keys(aud).map(function(k){ return '<option value="'+k+'"'+((a.audience||'todos')===k?' selected':'')+'>'+aud[k]+'</option>'; }).join('')+'</select>')+
      tvAdminField('Estilo', '<select name="tone">'+Object.keys(tones).map(function(k){ return '<option value="'+k+'"'+((a.tone||'brand')===k?' selected':'')+'>'+tones[k]+'</option>'; }).join('')+'</select>')+
      tvAdminField('Desde (opcional)', '<input type="date" name="from" value="'+esc(a.from||'')+'">')+
      tvAdminField('Hasta (opcional)', '<input type="date" name="until" value="'+esc(a.until||'')+'">')+
    '</div>'+
    '<label class="tv-aswitch"><input type="checkbox" name="active"'+(a.active!==false?' checked':'')+'><span class="switch-track"></span><span>Activo</span></label>'+
    '<p class="tv-co-error" id="tv-ann-err" role="alert"></p>'+
    '<div class="tv-aform-foot"><button type="button" class="btn ghost" data-tv-modal-close>Cancelar</button><button type="submit" class="btn primary">'+iconSVG('check',15)+'<span>Guardar anuncio</span></button></div>'+
  '</form>';
}
function tvOpenAnnEditor(id){
  var a = id ? JSON.parse(JSON.stringify((state.cmsAnnouncements||[]).filter(function(x){ return x.id===id; })[0] || {})) : {};
  var card = tvModalOpen(tvAnnEditorHTML(a));
  var form = card.querySelector('#tv-ann-form');
  form.addEventListener('submit', function(e){
    e.preventDefault();
    var fd = new FormData(form), err = card.querySelector('#tv-ann-err');
    var title = String(fd.get('title')||'').trim();
    if(!title){ err.textContent = 'Escribe un título.'; return; }
    var data = {title:title, text:String(fd.get('text')||'').trim(), cta:String(fd.get('cta')||'').trim(), link:String(fd.get('link')||'').trim(),
      audience:fd.get('audience'), tone:fd.get('tone'), from:fd.get('from')||'', until:fd.get('until')||'', active:!!fd.get('active'),
      createdAt:a.createdAt || nowISO(), updatedAt:nowISO()};
    state.db.collection("cmsAnnouncements").doc(a.id || cid("ann")).set(data).then(function(){ tvModalClose(); tvToast('Anuncio guardado.', 'ok'); tvCmsRefresh(); },
      function(e2){ err.textContent = (e2 && e2.message) || 'No se pudo guardar.'; });
  });
}

/* ---- Textos de la web ---- */
var TV_SITE_FIELDS = [
  {group:"Barra de oferta (arriba de la web)", items:[
    {k:"promoOn", type:"switch", label:"Mostrar la barra de oferta"},
    {k:"promoKicker", label:"Etiqueta", ph:"Black Friday especial"},
    {k:"promoOff", label:"Descuento", ph:"40 % de descuento", hint:"El Programa completo baja de 107,40 € a 64,44 €: es un 40 %."},
    {k:"promoEnd", label:"Texto del final", ph:"La oferta termina el lunes 30 de noviembre a las 23:59 (hora de España)", wide:true},
    {k:"promoDeadline", type:"datetime-local", label:"Fin de la cuenta atrás"}
  ]},
  {group:"Portada", items:[
    {k:"heroTitle", label:"Titular", ph:"Conviértete en la mejor versión de *ti mismo.*", hint:"Pon entre asteriscos la parte que va con el degradado de marca.", wide:true},
    {k:"incTitle", label:"Título de la sección siguiente", ph:"Descubre tu propósito. Sé la versión de ti que siempre soñaste.", wide:true},
    {k:"incSub", label:"Subtítulo", ph:"300 días. Un 1 % mejor cada día.", wide:true}
  ]},
  {group:"Datos legales y contacto (aviso legal, privacidad, condiciones y Ayuda de la app)", items:[
    {k:"legalName", label:"Razón social", ph:"Tu empresa S. L."},
    {k:"legalNif", label:"NIF/CIF", ph:"B00000000"},
    {k:"legalAddress", label:"Domicilio social", ph:"Calle, número, ciudad", wide:true},
    {k:"legalRegistry", label:"Registro Mercantil", ph:"Registro Mercantil de …, tomo, folio, hoja", wide:true},
    {k:"privacyEmail", label:"Correo de privacidad", ph:"privacidad@tudominio.com"},
    {k:"supportEmail", label:"Correo de soporte", ph:"soporte@tudominio.com", hint:"Sale en Ayuda y soporte de la app. Si lo dejas vacío, se usa el de privacidad."},
    {k:"dpoEmail", label:"Delegado de protección de datos", ph:"dpo@tudominio.com (si aplica)"},
    {k:"privacyVersion", label:"Fecha de la política de privacidad", ph:"2026-11-20", hint:"AAAA-MM-DD. Se guarda con cada aceptación al validar el correo. Cámbiala si actualizas la política."}
  ]}
];
function tvAdminWebHTML(){
  var d = tvAdminDraft("site", state.cmsSite || {});
  return '<div class="tv-asec-head"><div><h3>Textos de la web principal</h3><p class="sub">Cambian en la web al momento. Los campos vacíos dejan el texto original.</p></div><a class="btn ghost" href="'+esc(TV_SITE_URL)+'" target="_blank" rel="noopener">'+iconSVG('external',14)+'<span>Ver la web</span></a></div>'+
    TV_SITE_FIELDS.map(function(g){
      return '<div class="card tv-acard"><h3>'+esc(g.group)+'</h3><div class="tv-agrid">'+g.items.map(function(f){
        if(f.type==="switch") return '<div class="tv-af is-wide">'+tvAdminSwitch("site", f.k, d, f.label)+'</div>';
        var v = d[f.k];
        if(f.type==="datetime-local") return tvAdminField(f.label, '<input type="datetime-local" data-af="site" data-af-path="'+f.k+'" value="'+esc(v||'')+'">', f.hint||'Hora de tu dispositivo.');
        return tvAdminField(f.label, '<input type="text" data-af="site" data-af-path="'+f.k+'" value="'+esc(v||'')+'" placeholder="'+esc(f.ph||'')+'">', f.hint||'', f.wide);
      }).join('')+'</div></div>';
    }).join('')+
    '<div class="tv-asave"><button type="button" class="btn ghost" data-tv-admin-reset="site">Descartar cambios</button><button type="button" class="btn primary" data-tv-admin-save="site">'+iconSVG('check',15)+'<span>Guardar textos</span></button></div>';
}

/* ---- Planes y acceso ---- */
function tvAdminPlanesHTML(){
  var cfg = tvPlansConfig();
  var d = tvAdminDraft("plans", {currency:cfg.currency, trial:cfg.trial, plans:cfg.plans, basicAccess:tvBasicAccess()});
  var items = tvAccessItems(), groups = {}, order = [];
  items.forEach(function(it){ if(!groups[it.group]){ groups[it.group] = []; order.push(it.group); } groups[it.group].push(it); });
  var acc = d.basicAccess || {};
  function planBox(k){
    var nm = k==="pro" ? "Pro" : "Básico";
    return '<div class="card tv-acard tv-aplan '+(k==="pro"?'is-pro':'')+'"><h3>'+iconSVG(k==="pro"?'crown':'check',16)+' Plan '+nm+'</h3><div class="tv-agrid">'+
      tvAdminField('Nombre', tvAdminInput("plans","plans."+k+".name", d, 'type="text" maxlength="30"'))+
      tvAdminField('Descripción corta', tvAdminInput("plans","plans."+k+".label", d, 'type="text" maxlength="60"'))+
      tvAdminField(k==="pro"?'Precio (pago único)':'Precio al mes', tvAdminInput("plans","plans."+k+".price", d, 'type="number" min="0" step="0.01" inputmode="decimal"'), 'En euros.')+
      (k==="pro" ? tvAdminField('Precio habitual (tachado)', tvAdminInput("plans","plans.pro.regular", d, 'type="number" min="0" step="0.01" inputmode="decimal"'), 'Vacío = sin descuento.')+
        tvAdminField('Días de acceso', tvAdminInput("plans","plans.pro.durationDays", d, 'type="number" min="0" step="1"'), '0 = sin caducidad.') : '')+
      tvAdminField('Enlace de pago de Stripe', tvAdminInput("plans","plans."+k+".stripeLink", d, 'type="url" placeholder="https://buy.stripe.com/…"'), '', true)+
      (k==="basico" ? tvAdminField('ID del plan de suscripción de PayPal', tvAdminInput("plans","plans.basico.paypalPlanId", d, 'type="text" placeholder="P-…"'), 'Las claves de PayPal y Stripe van en el archivo .env del servidor.', true) : '')+
    '</div></div>';
  }
  return '<div class="tv-asec-head"><div><h3>Planes, precios y prueba gratis</h3><p class="sub">Se aplican en la app y en la web principal.</p></div></div>'+
    '<div class="tv-agrid2">'+planBox("pro")+planBox("basico")+'</div>'+
    '<div class="card tv-acard"><h3>'+iconSVG('crown',16)+' Prueba gratis de lanzamiento</h3><div class="tv-agrid">'+
      '<div class="tv-af">'+tvAdminSwitch("plans","trial.active", d, "Dar Pro gratis al crear la cuenta")+'</div>'+
      tvAdminField('Días de prueba', tvAdminInput("plans","trial.days", d, 'type="number" min="0" max="365" step="1"'), 'Solo afecta a las cuentas nuevas.')+
    '</div></div>'+
    '<div class="card tv-acard"><div class="tv-asec-head small"><div><h3>Qué incluye el plan Básico</h3><p class="sub">Pro siempre lo incluye todo. Inicio, avisos y Configuración están abiertos para todos.</p></div><button type="button" class="btn ghost" data-tv-access-default>Volver a la selección inicial</button></div>'+
      '<div class="tv-amatrix">'+order.map(function(g){
        return '<fieldset class="tv-amx-group"><legend>'+esc(g)+'</legend>'+groups[g].map(function(it){
          var on = it.always || !!acc[it.key];
          return '<label class="tv-amx-item'+(it.always?' is-always':'')+'"><input type="checkbox" data-af="plans" data-af-path="basicAccess.'+esc(it.key).replace(/\./g,'·')+'"'+(on?' checked':'')+(it.always?' disabled':'')+'><span>'+esc(it.label)+'</span></label>';
        }).join('')+'</fieldset>';
      }).join('')+'</div>'+
    '</div>'+
    '<div class="tv-asave"><button type="button" class="btn ghost" data-tv-admin-reset="plans">Descartar cambios</button><button type="button" class="btn primary" data-tv-admin-save="plans">'+iconSVG('check',15)+'<span>Guardar planes</span></button></div>';
}

/* ---- Usuarios ---- */
function tvMembershipFromLocalRec(r, admin){
  var now = Date.now(), p = {completo:"pro", mensual:"basico"}[r.plan] || r.plan || null;
  var until = r.planUntil || (p==="basico" && r.paidAt ? new Date(Date.parse(r.paidAt)+31*864e5).toISOString() : null);
  var untilTs = until ? Date.parse(until) : 0, paid = !!r.paid && (p==="pro"||p==="basico") && (!untilTs || untilTs>now);
  var tTs = r.trialUntil ? Date.parse(r.trialUntil) : 0, trial = tTs>now;
  var src = admin ? "admin" : (paid && p==="pro" ? "paid" : (trial ? "trial" : (paid ? "paid" : "none")));
  return {plan: admin||trial||(paid&&p==="pro") ? "pro" : (paid ? p : "none"), source:src, paidPlan:paid?p:null, planUntil:paid?until:null, trialUntil:r.trialUntil||null, trialDaysLeft:trial?Math.ceil((tTs-now)/864e5):0};
}
function tvAdminLocalUsers(){
  var list = TV_LOCAL_USERS.map(function(u){ return {id:u.id, name:u.name, email:u.email, role:u.role||"user", builtin:true, color:u.color}; });
  tvRegisteredAccounts().forEach(function(a){
    list.push({id:a.id, name:[a.name, a.last].filter(Boolean).join(' ') || a.user || a.email, email:a.email, role:a.role==="admin" ? "admin" : "user", status:a.status==="disabled" ? "disabled" : "active", createdAt:a.createdAt});
  });
  return list.map(function(u){
    var r = tvLocalRecGet(u.id) || {};
    if(u.builtin && r.status==="disabled") u.status = "disabled";
    u.membership = tvMembershipFromLocalRec(r, u.role==="admin");
    u.emailVerifiedAt = (r.emailVerifiedAt && (!r.emailVerifiedFor || r.emailVerifiedFor===u.email)) ? r.emailVerifiedAt : null;
    u.policyAcceptedAt = r.policyAcceptedAt || null;
    u.plan_raw = u.membership.paidPlan || "none";
    u.payments = Array.isArray(r.payments) ? r.payments : (r.paid && r.plan ? [{plan:({completo:"pro",mensual:"basico"}[r.plan]||r.plan), provider:r.demo?'demo':(r.method||'stripe'), amount:null, createdAt:r.paidAt}] : []);
    return u;
  });
}
/* ---- Usuarios en el modo de demostración: crear, contraseña y estado ---- */
var TV_LOCAL_PW_KEY = "thevalue_local_pw_v1";
function tvLocalPwOverrides(){ try{ return JSON.parse(tvLSGet(TV_LOCAL_PW_KEY) || "{}") || {}; }catch(e){ return {}; } }
function tvLocalSetPassword(u, pass){
  var h = tvHash(String(u.email||"").toLowerCase()+"|"+pass);
  if(/^acc-/.test(u.id)) tvLocalRecPatch(u.id, {pass:h});
  else { var o = tvLocalPwOverrides(); o[u.id] = h; tvLSSet(TV_LOCAL_PW_KEY, JSON.stringify(o)); }
}
function tvGenPassword(){
  var abc = "abcdefghijkmnpqrstuvwxyzABCDEFGHJKLMNPQRSTUVWXYZ23456789", out = "", a = new Uint32Array(12);
  try{ crypto.getRandomValues(a); }catch(e){ for(var i=0; i<a.length; i++) a[i] = Math.floor(Math.random()*4294967296); }
  for(var j=0; j<a.length; j++) out += abc.charAt(a[j] % abc.length);
  return out;
}
function tvEmailOk(s){ return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(String(s||"")); }
function tvLocalEmailTaken(email, exceptId){
  email = String(email||"").toLowerCase();
  return TV_LOCAL_USERS.some(function(u){ return u.id!==exceptId && u.email.toLowerCase()===email; }) ||
    tvRegisteredAccounts().some(function(a){ return a.id!==exceptId && String(a.email||"").toLowerCase()===email; });
}
function tvLocalCreateUser(o){
  var email = String(o.email||"").trim().toLowerCase();
  if(!tvEmailOk(email)) throw new Error("Ese correo no parece válido.");
  if(String(o.password||"").length<8) throw new Error("La contraseña necesita al menos 8 caracteres.");
  if(tvLocalEmailTaken(email)) throw new Error("Ya hay una cuenta con ese correo.");
  var now = new Date(), cfg = tvPlansConfig();
  var rec = {id:"acc-"+tvHash(email), email:email, name:String(o.name||"").trim() || email.split("@")[0], user:"", pass:tvHash(email+"|"+o.password),
    createdAt:now.toISOString(), role:o.role==="admin" ? "admin" : "user", status:"active", trialChecked:true, payments:[]};
  if(o.plan==="pro" || o.plan==="basico"){ rec.plan = o.plan; rec.paid = true; rec.paidAt = now.toISOString(); rec.method = "admin"; rec.planUntil = o.planUntil || null; }
  else if(o.plan==="trial" && cfg.trial && cfg.trial.active!==false && +cfg.trial.days>0) rec.trialUntil = new Date(now.getTime() + cfg.trial.days*864e5).toISOString();
  var list = tvRegisteredAccounts(); list.push(rec); tvLSSet(TV_ACCOUNTS_KEY, JSON.stringify(list));
  return rec;
}
function tvAdminIsMe(u){ return !!(state.me && u && u.id===state.me.id); }
var TV_USER_FILTERS = [["todos","Todos"],["pro","Pro"],["basico","Básico"],["prueba","En prueba"],["sinplan","Sin plan"],["admin","Admin"]];
function tvUserMatchesFilter(u, f){
  var m = u.membership || {};
  if(f==="pro") return m.plan==="pro" && m.source!=="trial" && u.role!=="admin";
  if(f==="basico") return m.plan==="basico";
  if(f==="prueba") return m.source==="trial";
  if(f==="sinplan") return m.plan==="none";
  if(f==="admin") return u.role==="admin";
  return true;
}
function tvUserQuickPlan(id, plan, sel){
  var fin = function(){ tvToast('Plan asignado.', 'ok'); state.adminUsers = null; state.adminUsersKey = null; state.adminUsersLoadingKey = null; state.adminStats = null; tvAdminRerender(); };
  sel.disabled = true;
  if(tvAdminMode()==="server"){
    tvApiFetch("admin/user/update", {body:{id:id, plan:plan}}).then(fin, function(e){ tvToast((e && e.message) || 'No se pudo cambiar el plan.', 'error'); sel.disabled = false; });
    return;
  }
  var rec = tvLocalRecGet(id) || {};
  tvLocalRecPatch(id, {plan:plan==="none" ? null : plan, paid:plan!=="none", paidAt:plan!=="none" ? (rec.paidAt || nowISO()) : (rec.paidAt || null), trialChecked:true, payments:Array.isArray(rec.payments) ? rec.payments : []});
  fin();
}
function tvWireUsersExtra(root){
  $all('[data-user-filter]', root).forEach(function(b){ b.addEventListener('click', function(){ state.adminUserFilter = b.getAttribute('data-user-filter'); tvAdminRerender(); }); });
  $all('[data-user-plan]', root).forEach(function(s){ s.addEventListener('change', function(){ tvUserQuickPlan(s.getAttribute('data-user-plan'), s.value, s); }); });
  var back = root.querySelector('[data-config-back]');
  if(back) back.addEventListener('click', function(){ state.configSection = "perfil"; renderConfig(); window.scrollTo(0, 0); });
}
function tvAdminUsersData(){
  if(tvAdminMode()==="server"){
    var q = state.adminUserQ || "", page = state.adminUserPage || 1, key = q+"|"+page;
    if(state.adminUsers && state.adminUsersKey===key) return state.adminUsers;
    if(state.adminUsersLoadingKey!==key){
      state.adminUsersLoadingKey = key;
      /* Cada carga lleva su número: si mientras tanto se crea o edita alguien, la respuesta vieja se ignora. */
      var gen = state.adminUsersGen = (state.adminUsersGen||0) + 1;
      tvApiFetch("admin/users&q="+encodeURIComponent(q)+"&page="+page).then(function(j){ if(gen!==state.adminUsersGen) return; state.adminUsers = j; state.adminUsersKey = key; }, function(e){ if(gen!==state.adminUsersGen) return; state.adminUsers = {users:[], total:0, error:e.message}; state.adminUsersKey = key; })
        .then(function(){ if(gen!==state.adminUsersGen) return; state.adminUsersLoadingKey = null; if(state.activeTab==="config" && state.configSection==="admin" && state.adminTab==="usuarios") tvAdminRerender(); });
    }
    return null;
  }
  if(tvAdminMode()==="local"){
    var all = tvAdminLocalUsers(), qq = (state.adminUserQ||"").toLowerCase();
    var users = all.filter(function(u){ return !qq || (u.email||"").toLowerCase().indexOf(qq)>=0 || (u.name||"").toLowerCase().indexOf(qq)>=0; });
    return {users:users, total:users.length, page:1, per:500};
  }
  return {users:[], total:0, page:1, per:50, claude:true};
}
function tvPlanCellHTML(m){
  if(!m) return '—';
  return tvPlanStatusPill(Object.assign({trialDaysLeft:0}, m));
}
function tvAdminUsuariosHTML(){
  var data = tvAdminUsersData(), mode = tvAdminMode(), cfg = tvPlansConfig(), f = state.adminUserFilter || "todos";
  if(mode==="claude") return '<div class="card empty tv-aempty">'+iconSVG('users',22)+'<p>Dentro de Claude, las personas entran con su cuenta de Claude: no hay usuarios que gestionar aquí. Con el servidor de Hostinger, o en el modo de demostración, verás y crearás cuentas.</p></div>';
  var head = '<div class="tv-asec-head"><div><h3>Usuarios</h3><p class="sub">'+(mode==="local" ? 'Cuentas de este navegador (modo demostración).' : 'Todas las cuentas del servidor.')+' Crea cuentas, asigna contraseña y plan.</p></div>'+
    '<button type="button" class="btn primary" data-tv-user-new>'+iconSVG('userPlus',15)+'<span>Nuevo usuario</span></button></div>'+
    '<div class="tv-ausers-tools"><div class="tv-asearch">'+iconSVG('search',15)+'<input type="search" id="tv-user-q" placeholder="Buscar por nombre o correo" value="'+esc(state.adminUserQ||'')+'" aria-label="Buscar usuarios"></div>'+
      '<div class="tv-chip-row" role="group" aria-label="Filtrar usuarios">'+TV_USER_FILTERS.map(function(x){ return '<button type="button" class="tv-chip'+(f===x[0] ? ' active' : '')+'" data-user-filter="'+x[0]+'" aria-pressed="'+(f===x[0])+'">'+x[1]+'</button>'; }).join('')+'</div></div>';
  if(!data) return head+'<div class="tv-aloading"><span class="spinner"></span></div>';
  if(data.error) return head+'<p class="tv-co-error">'+esc(data.error)+'</p>';
  var users = (data.users||[]).filter(function(u){ return tvUserMatchesFilter(u, f); });
  var rows = users.map(function(u){
    var m = u.membership || {}, raw = u.plan_raw || m.paidPlan || 'none', me = tvAdminIsMe(u);
    var sel = u.role==="admin" ? '<span class="sub">Todo incluido</span>' :
      '<select class="tv-quickplan" data-user-plan="'+esc(u.id)+'" aria-label="'+esc('Plan de '+(u.name||u.email))+'">'+
        '<option value="none"'+(raw==="none" || !raw ? ' selected' : '')+'>Sin plan</option>'+
        '<option value="basico"'+(raw==="basico" ? ' selected' : '')+'>'+esc(cfg.plans.basico.name)+'</option>'+
        '<option value="pro"'+(raw==="pro" ? ' selected' : '')+'>'+esc(cfg.plans.pro.name)+'</option></select>';
    return '<tr data-uid="'+esc(u.id)+'"><td><div class="tv-auser"><span class="tv-av sm" style="background:'+esc(u.color||'#7A3FB0')+'">'+esc(String(u.name||u.email||'?').charAt(0).toUpperCase())+'</span><span><b>'+esc(u.name||'—')+(me ? ' <small class="tv-ame">(tú)</small>' : '')+'</b><small>'+esc(u.email||'')+(u.role!=="admin" ? (u.emailVerifiedAt ? ' <span class="tv-aver is-ok" title="'+esc('Validó el correo y aceptó la política de datos el '+tvFmtDate(u.policyAcceptedAt||u.emailVerifiedAt))+'">'+iconSVG('check',11)+'validado</span>' : ' <span class="tv-aver">sin validar</span>') : '')+'</small></span></div></td>'+
      '<td data-label="Plan">'+tvPlanCellHTML(m)+(m.planUntil ? '<small class="tv-ablock">hasta el '+esc(tvFmtDate(m.planUntil))+'</small>' : '')+'</td>'+
      '<td data-label="Asignar plan">'+sel+'</td>'+
      '<td data-label="Rol">'+(u.role==="admin" ? '<span class="tv-plan-pill is-admin">Admin</span>' : 'Usuario')+(u.status==="disabled" ? ' <span class="tv-plan-pill is-none">Desactivada</span>' : '')+'</td>'+
      '<td data-label="Alta">'+(u.createdAt ? esc(tvFmtDate(u.createdAt)) : (u.builtin ? 'Demostración' : '—'))+'</td>'+
      '<td class="tv-aright"><button type="button" class="btn" data-tv-user="'+esc(u.id)+'">'+iconSVG('edit',14)+'<span>Gestionar</span></button></td></tr>';
  }).join('');
  var pages = data.per ? Math.max(1, Math.ceil((data.total||0)/data.per)) : 1, page = data.page || 1;
  return head+
    '<div class="tv-atable-wrap"><table class="tv-atable tv-ausers"><thead><tr><th>Persona</th><th>Plan</th><th>Asignar plan</th><th>Rol</th><th>Alta</th><th></th></tr></thead><tbody>'+(rows || '<tr><td colspan="6" class="tv-aempty-cell">No hay usuarios con este filtro.</td></tr>')+'</tbody></table></div>'+
    (pages>1 ? '<div class="tv-apager"><button type="button" class="btn ghost" data-tv-user-page="'+(page-1)+'"'+(page<=1 ? ' disabled' : '')+'>Anterior</button><span>Página '+page+' de '+pages+'</span><button type="button" class="btn ghost" data-tv-user-page="'+(page+1)+'"'+(page>=pages ? ' disabled' : '')+'>Siguiente</button></div>' : '')+
    '<p class="sub">'+(data.total||0)+' cuenta'+((data.total||0)===1 ? '' : 's')+(f!=="todos" ? ' · '+users.length+' con este filtro' : '')+'.</p>';
}
function tvDateInputVal(iso){ if(!iso) return ''; try{ var d = new Date(iso); return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0'); }catch(e){ return ''; } }
function tvUserEditorHTML(u){
  var m = u.membership || {}, mode = tvAdminMode(), raw = u.plan_raw || m.paidPlan || 'none', cfg = tvPlansConfig(), me = tvAdminIsMe(u);
  var canData = mode==="server" || !u.builtin;
  return '<form class="tv-aform tv-uedit" id="tv-user-form" novalidate>'+
    '<div class="tv-uedit-head"><span class="tv-av lg" style="background:'+esc(u.color||'#7A3FB0')+'">'+esc(String(u.name||u.email||'?').charAt(0).toUpperCase())+'</span>'+
      '<div><h2 id="tv-modal-title">'+esc(u.name||u.email)+'</h2><p class="sub">'+esc(u.email||'')+(u.builtin ? ' · cuenta de demostración' : '')+'</p></div></div>'+
    '<fieldset class="tv-ufs"><legend>'+iconSVG('user',14)+'<span>Datos</span></legend><div class="tv-agrid">'+
      tvAdminField('Nombre', '<input name="name" maxlength="120" value="'+esc(u.name||'')+'"'+(canData ? '' : ' disabled')+'>')+
      tvAdminField('Correo', '<input type="email" name="email" maxlength="190" value="'+esc(u.email||'')+'"'+(canData ? '' : ' disabled')+'>', mode==="local" && canData ? 'Si cambias el correo, pon también una contraseña nueva.' : '')+
    '</div></fieldset>'+
    '<fieldset class="tv-ufs"><legend>'+iconSVG('crown',14)+'<span>Plan</span></legend><div class="tv-agrid">'+
      tvAdminField('Plan', '<select name="plan"'+(u.role==="admin" ? ' disabled' : '')+'><option value="none"'+(raw==="none" || !raw ? ' selected' : '')+'>Sin plan</option><option value="basico"'+(raw==="basico" ? ' selected' : '')+'>'+esc(cfg.plans.basico.name)+'</option><option value="pro"'+(raw==="pro" ? ' selected' : '')+'>'+esc(cfg.plans.pro.name)+'</option></select>', u.role==="admin" ? 'Los administradores lo tienen todo.' : '')+
      tvAdminField('Prueba gratis hasta', '<div class="tv-arow"><input type="date" name="trialUntil" value="'+esc(tvDateInputVal(m.trialUntil))+'"><button type="button" class="btn ghost" data-trial-plus>+10 días</button></div>')+
      tvAdminField('Plan válido hasta', '<div class="tv-arow"><input type="date" name="planUntil" value="'+esc(tvDateInputVal(m.planUntil))+'"><button type="button" class="btn ghost" data-until="31">+1 mes</button><button type="button" class="btn ghost" data-until="365">+1 año</button><button type="button" class="btn ghost" data-until="0">Sin fin</button></div>', 'Vacío = sin caducidad.', true)+
    '</div></fieldset>'+
    '<fieldset class="tv-ufs"><legend>'+iconSVG('lock',14)+'<span>Contraseña</span></legend>'+
      '<div class="tv-arow"><input type="text" name="newpass" placeholder="Contraseña nueva (mín. 8)" autocomplete="new-password" spellcheck="false" aria-label="Contraseña nueva"><button type="button" class="btn ghost" data-pass-gen>'+iconSVG('refresh',14)+'<span>Generar</span></button><button type="button" class="btn" data-user-pass>Asignar contraseña</button></div>'+
      '<small class="tv-af-h">'+(mode==="server" ? 'Al cambiarla se cierran sus sesiones abiertas. Compártela con la persona.' : 'Vale para entrar en este navegador (modo demostración).')+'</small>'+
    '</fieldset>'+
    '<fieldset class="tv-ufs"><legend>'+iconSVG('shield',14)+'<span>Acceso</span></legend><div class="tv-agrid">'+
      tvAdminField('Rol', '<select name="role"'+(me || u.builtin ? ' disabled' : '')+'><option value="user">Usuario</option><option value="admin">Administrador</option></select>', me ? 'No puedes quitarte el rol a ti mismo.' : '')+
      tvAdminField('Estado', '<select name="status"'+(me ? ' disabled' : '')+'><option value="active">Activa</option><option value="disabled">Desactivada (no puede entrar)</option></select>')+
    '</div></fieldset>'+
    '<p class="tv-co-error" id="tv-user-err" role="alert"></p>'+
    '<div class="tv-aform-foot"><button type="button" class="btn ghost" data-tv-modal-close>Cerrar</button><button type="submit" class="btn primary">'+iconSVG('check',15)+'<span>Guardar cambios</span></button></div>'+
    (mode==="server" ? '<details class="tv-amore"><summary>Más acciones</summary>'+
      '<div class="tv-amore-row"><select name="mplan"><option value="pro">Pago manual: '+esc(cfg.plans.pro.name)+'</option><option value="basico">Pago manual: '+esc(cfg.plans.basico.name)+'</option></select><input type="number" name="mamount" min="0" step="0.01" placeholder="Importe €"><button type="button" class="btn" data-user-manual>Registrar pago</button></div>'+
      (me ? '' : '<div class="tv-amore-row"><button type="button" class="btn ghost danger" data-user-del>'+iconSVG('trash',14)+'<span>Borrar cuenta y sus datos</span></button></div>')+
    '</details>' : (u.builtin || me ? '' : '<details class="tv-amore"><summary>Más acciones</summary><div class="tv-amore-row"><button type="button" class="btn ghost danger" data-user-del>'+iconSVG('trash',14)+'<span>Borrar esta cuenta</span></button></div></details>'))+
  '</form>';
}
function tvOpenUserEditor(id){
  var data = tvAdminUsersData();
  var u = data && (data.users||[]).filter(function(x){ return x.id===id; })[0];
  if(!u) return;
  var card = tvModalOpen(tvUserEditorHTML(u)), form = card.querySelector('#tv-user-form'), err = card.querySelector('#tv-user-err'), mode = tvAdminMode();
  function done(msg){ tvModalClose(); tvToast(msg, 'ok'); state.adminUsers = null; state.adminUsersKey = null; state.adminUsersLoadingKey = null; state.adminStats = null; if(TV_API.active && TV_API.user && id===TV_API.user.id) tvApiRefreshMe(); tvAdminRerender(); }
  function failed(e){ err.textContent = (e && e.message) || 'No se pudo completar.'; }
  var rs = form.querySelector('[name=role]'); if(rs) rs.value = u.role==="admin" ? "admin" : "user";
  var ss = form.querySelector('[name=status]'); if(ss) ss.value = u.status==="disabled" ? "disabled" : "active";
  card.querySelector('[data-trial-plus]').addEventListener('click', function(){
    var inp = form.querySelector('[name=trialUntil]'), base = inp.value ? new Date(inp.value+'T12:00:00') : new Date();
    if(base < new Date()) base = new Date();
    base.setDate(base.getDate()+10); inp.value = tvDateInputVal(base.toISOString());
  });
  $all('[data-until]', card).forEach(function(b){ b.addEventListener('click', function(){
    var n = +b.getAttribute('data-until'), inp = form.querySelector('[name=planUntil]');
    if(!n){ inp.value = ''; return; }
    var base = new Date(); base.setDate(base.getDate()+n); inp.value = tvDateInputVal(base.toISOString());
  }); });
  card.querySelector('[data-pass-gen]').addEventListener('click', function(){ var inp = form.querySelector('[name=newpass]'); inp.value = tvGenPassword(); inp.focus(); inp.select(); });
  form.addEventListener('submit', function(e){
    e.preventDefault();
    var fd = new FormData(form);
    var planUntil = fd.get('planUntil') ? new Date(fd.get('planUntil')+'T23:59:00').toISOString() : '';
    var trialUntil = fd.get('trialUntil') ? new Date(fd.get('trialUntil')+'T23:59:00').toISOString() : '';
    var name = String(fd.get('name')==null ? (u.name||'') : fd.get('name')).trim(), email = String(fd.get('email')==null ? (u.email||'') : fd.get('email')).trim().toLowerCase();
    if(fd.get('email')!=null && !tvEmailOk(email)){ err.textContent = 'Ese correo no parece válido.'; return; }
    if(mode==="server"){
      var body = {id:id, planUntil:planUntil, trialUntil:trialUntil};
      if(fd.get('plan')!=null) body.plan = fd.get('plan');
      if(fd.get('role')) body.role = fd.get('role');
      if(fd.get('status')) body.status = fd.get('status');
      if(name && name!==(u.name||'')) body.name = name;
      if(email && email!==String(u.email||'').toLowerCase()) body.email = email;
      tvApiFetch("admin/user/update", {body:body}).then(function(){ done('Cambios guardados.'); }, failed);
      return;
    }
    var plan = fd.get('plan') || (u.plan_raw || 'none'), rec = tvLocalRecGet(id) || {};
    var patch = {plan:plan==="none" ? null : plan, paid:plan!=="none", planUntil:planUntil || null, trialUntil:trialUntil || null, trialChecked:true, payments:Array.isArray(rec.payments) ? rec.payments : []};
    if(plan!=="none" && !rec.paidAt) patch.paidAt = nowISO();
    if(!u.builtin){
      if(email!==String(u.email||'').toLowerCase()){
        var np = String(fd.get('newpass')||'');
        if(np.length<8){ err.textContent = 'Para cambiar el correo, escribe también una contraseña nueva (mín. 8).'; form.querySelector('[name=newpass]').focus(); return; }
        if(tvLocalEmailTaken(email, id)){ err.textContent = 'Ya hay otra cuenta con ese correo.'; return; }
        patch.email = email; patch.pass = tvHash(email+'|'+np);
      }
      patch.name = name || u.name; patch.last = '';
      if(fd.get('role')) patch.role = fd.get('role');
    }
    if(fd.get('status')) patch.status = fd.get('status');
    tvLocalRecPatch(id, patch);
    done('Cambios guardados.');
  });
  card.querySelector('[data-user-pass]').addEventListener('click', function(){
    var p = form.querySelector('[name=newpass]').value;
    if(p.length<8){ err.textContent = 'La contraseña necesita al menos 8 caracteres.'; return; }
    if(mode==="server") tvApiFetch("admin/user/password", {body:{id:id, password:p}}).then(function(){ done('Contraseña asignada. Sus sesiones se cerraron.'); }, failed);
    else { tvLocalSetPassword(u, p); done('Contraseña asignada.'); }
  });
  var mb = card.querySelector('[data-user-manual]');
  if(mb) mb.addEventListener('click', function(){
    tvApiFetch("admin/payment/manual", {body:{userId:id, plan:form.querySelector('[name=mplan]').value, amount:form.querySelector('[name=mamount]').value}}).then(function(){ done('Pago registrado y plan activado.'); }, failed);
  });
  var db2 = card.querySelector('[data-user-del]');
  if(db2) db2.addEventListener('click', function(){
    armDangerButton(db2, '¿Seguro? Toca otra vez', function(){
      if(mode==="server") tvApiFetch("admin/user/delete", {body:{id:id}}).then(function(){ done('Cuenta borrada.'); }, failed);
      else {
        tvLSSet(TV_ACCOUNTS_KEY, JSON.stringify(tvRegisteredAccounts().filter(function(a){ return a.id!==id; })));
        done('Cuenta borrada.');
      }
    });
  });
}
function tvOpenUserCreate(){
  var cfg = tvPlansConfig(), mode = tvAdminMode();
  var trialTxt = cfg.trial && cfg.trial.active!==false && +cfg.trial.days>0 ? 'Prueba gratis: '+cfg.trial.days+' días de Pro' : 'Prueba gratis (desactivada en Planes)';
  var card = tvModalOpen('<form class="tv-aform tv-uedit" id="tv-unew" novalidate><h2 id="tv-modal-title">Nuevo usuario</h2><p class="sub">'+(mode==="local" ? 'Se crea en este navegador (modo demostración).' : 'Podrá entrar con este correo y esta contraseña.')+'</p><div class="tv-agrid">'+
    tvAdminField('Nombre', '<input name="name" maxlength="120" autocomplete="off">')+
    tvAdminField('Correo', '<input type="email" name="email" required maxlength="190" autocomplete="off">')+
    tvAdminField('Contraseña', '<div class="tv-arow"><input type="text" name="password" required minlength="8" autocomplete="new-password" spellcheck="false" placeholder="Mínimo 8 caracteres"><button type="button" class="btn ghost" data-pass-gen>'+iconSVG('refresh',14)+'<span>Generar</span></button></div>', 'Cópiala y compártela con la persona.', true)+
    tvAdminField('Plan', '<select name="plan"><option value="trial">'+esc(trialTxt)+'</option><option value="basico">'+esc(cfg.plans.basico.name)+'</option><option value="pro">'+esc(cfg.plans.pro.name)+'</option><option value="none">Sin plan</option></select>')+
    tvAdminField('Plan válido hasta (opcional)', '<input type="date" name="planUntil">', 'Solo para Básico o Pro. Vacío = sin caducidad.')+
    tvAdminField('Rol', '<select name="role"><option value="user">Usuario</option><option value="admin">Administrador</option></select>')+
    '</div><p class="tv-co-error" id="tv-unew-err" role="alert"></p><div class="tv-aform-foot"><button type="button" class="btn ghost" data-tv-modal-close>Cancelar</button><button type="submit" class="btn primary">'+iconSVG('userPlus',15)+'<span>Crear usuario</span></button></div></form>');
  var form = card.querySelector('#tv-unew'), err = card.querySelector('#tv-unew-err');
  card.querySelector('[data-pass-gen]').addEventListener('click', function(){ var inp = form.querySelector('[name=password]'); inp.value = tvGenPassword(); inp.focus(); inp.select(); });
  form.addEventListener('submit', function(e){
    e.preventDefault();
    var fd = new FormData(form), plan = fd.get('plan'), until = fd.get('planUntil') ? new Date(fd.get('planUntil')+'T23:59:00').toISOString() : '';
    var o = {name:String(fd.get('name')||'').trim(), email:String(fd.get('email')||'').trim().toLowerCase(), password:String(fd.get('password')||''), plan:plan, role:fd.get('role'), planUntil:until};
    if(!tvEmailOk(o.email)){ err.textContent = 'Ese correo no parece válido.'; form.querySelector('[name=email]').focus(); return; }
    if(o.password.length<8){ err.textContent = 'La contraseña necesita al menos 8 caracteres.'; form.querySelector('[name=password]').focus(); return; }
    function ok(){ tvModalClose(); tvToast('Usuario creado. Ya puede entrar con su correo y su contraseña.', 'ok'); state.adminUsers = null; state.adminUsersKey = null; state.adminUsersLoadingKey = null; state.adminStats = null; tvAdminRerender(); }
    if(mode==="server"){
      tvApiFetch("admin/user/create", {body:{name:o.name, email:o.email, password:o.password, plan:(plan==="pro" || plan==="basico") ? plan : '', role:o.role}}).then(function(j){
        var uid = j && j.user && j.user.id, extra = null;
        if(uid && plan==="none") extra = {id:uid, trialUntil:''};
        else if(uid && (plan==="pro" || plan==="basico") && until) extra = {id:uid, planUntil:until};
        if(extra) return tvApiFetch("admin/user/update", {body:extra}).then(ok, ok);
        ok();
      }, function(e2){ err.textContent = (e2 && e2.message) || 'No se pudo crear.'; });
      return;
    }
    try{ tvLocalCreateUser(o); ok(); }catch(e3){ err.textContent = e3.message; }
  });
  setTimeout(function(){ var n = form.querySelector('[name=name]'); if(n) n.focus(); }, 50);
}

/* ---- Pagos ---- */
function tvAdminPaymentsData(){
  if(tvAdminMode()==="server"){
    if(state.adminPayments && Date.now()-state.adminPaymentsAt < 30000) return state.adminPayments;
    if(!state.adminPaymentsLoading){
      state.adminPaymentsLoading = true;
      tvApiFetch("admin/payments").then(function(j){ state.adminPayments = j.payments || []; state.adminPaymentsAt = Date.now(); }, function(){ state.adminPayments = []; })
        .then(function(){ state.adminPaymentsLoading = false; if(state.activeTab==="config" && state.configSection==="admin" && state.adminTab==="pagos") tvAdminRerender(); });
    }
    return null;
  }
  var out = [];
  if(tvAdminMode()==="local") tvAdminLocalUsers().forEach(function(u){ (u.payments||[]).forEach(function(p){ out.push(Object.assign({email:u.email, name:u.name}, p)); }); });
  return out.sort(function(a,b){ return String(b.createdAt||"").localeCompare(String(a.createdAt||"")); });
}
function tvAdminPagosHTML(){
  var list = tvAdminPaymentsData();
  var head = '<div class="tv-asec-head"><div><h3>Pagos</h3><p class="sub">Stripe, PayPal, pagos manuales y de demostración.</p></div></div>';
  if(!list) return head+'<div class="tv-aloading"><span class="spinner"></span></div>';
  if(!list.length) return head+'<div class="card empty tv-aempty">'+iconSVG('card',22)+'<p>Aún no hay pagos.</p></div>';
  var prov = {stripe:"Stripe", paypal:"PayPal", demo:"Demostración", manual:"Manual"};
  return head+'<div class="tv-atable-wrap"><table class="tv-atable"><thead><tr><th>Fecha</th><th>Persona</th><th>Plan</th><th>Importe</th><th>Método</th><th>Referencia</th></tr></thead><tbody>'+
    list.map(function(p){
      var P = tvPlansConfig().plans[p.plan] || {name:p.plan};
      return '<tr><td>'+esc(tvFmtDate(p.createdAt))+'</td><td><b>'+esc(p.name||'—')+'</b><small class="tv-ablock">'+esc(p.email||'')+'</small></td><td>'+esc(P.name||'')+'</td>'+
        '<td>'+(p.amount!=null ? esc(tvMoney(p.amount)) : '—')+'</td><td>'+esc(prov[p.provider]||p.provider||'')+'</td><td class="mono tv-aref">'+esc(p.ref||'—')+'</td></tr>';
    }).join('')+'</tbody></table></div>';
}

/* ---- Pintar y conectar ---- */
function tvAdminRerender(){
  if(state.activeTab!=="config" || state.configSection!=="admin") return;
  var host = document.querySelector('[data-admin-host]');
  if(!host){ renderConfig(); return; }
  var y = window.scrollY;
  host.innerHTML = tvAdminHTML();
  tvWireAdmin();
  tvScrollNow(y);
}
function tvAdminSave(form){
  var d = state.adminDraft && state.adminDraft[form];
  if(!d || !state.db) return;
  var path = {site:"cms/site", plans:"cms/plans", dash:"cms/dashboard"}[form], data = JSON.parse(JSON.stringify(d));
  if(form==="plans"){
    ["pro","basico"].forEach(function(k){
      var P = data.plans[k];
      P.price = Math.max(0, Math.round((parseFloat(String(P.price).replace(',','.'))||0)*100)/100);
      if(k==="pro") P.regular = (P.regular===''||P.regular==null) ? null : Math.max(0, Math.round((parseFloat(String(P.regular).replace(',','.'))||0)*100)/100);
      P.durationDays = Math.max(0, parseInt(P.durationDays,10)||0);
      P.stripeLink = String(P.stripeLink||'').trim(); P.paypalPlanId = String(P.paypalPlanId||'').trim();
      if(P.stripeLink && !/^https:\/\/(buy|checkout)\.stripe\.com\/\S+$/.test(P.stripeLink)){ throw new Error('El enlace de Stripe del plan '+(P.name||k)+' debe empezar por https://buy.stripe.com/'); }
    });
    data.trial.days = Math.max(0, Math.min(365, parseInt(data.trial.days,10)||0));
    var acc = {};
    Object.keys(data.basicAccess||{}).forEach(function(k){ acc[k.replace(/·/g,'.')] = !!data.basicAccess[k]; });
    data.basicAccess = acc;
  }
  if(form==="dash") data.featured = (data.featured||[]).filter(function(f){ return f && String(f.title||'').trim(); });
  return state.db.doc(path).set(data).then(function(){
    delete state.adminDraft[form];
    state[{site:"cmsSite", plans:"cmsPlans", dash:"cmsDashboard"}[form]] = data;
    tvToast('Guardado. Ya se ve en '+(form==="site"?'la web':'la app'+(form==="plans"?' y en la web':''))+'.', 'ok');
    tvCmsRefresh(); tvAdminRerender();
  });
}
function tvWireAdmin(){
  var root = document.querySelector('.tv-admin'); if(!root) return;
  $all('[data-admin-tab]', root).forEach(function(b){ b.addEventListener('click', function(){ state.adminTab = b.getAttribute('data-admin-tab'); tvAdminRerender(); }); });
  $all('[data-af]', root).forEach(function(inp){
    var ev = (inp.type==="checkbox" || inp.tagName==="SELECT" || inp.type==="datetime-local" || inp.type==="date") ? 'change' : 'input';
    inp.addEventListener(ev, function(){
      var form = inp.getAttribute('data-af'), path = inp.getAttribute('data-af-path');
      var d = state.adminDraft && state.adminDraft[form]; if(!d) return;
      var v = inp.type==="checkbox" ? inp.checked : inp.value;
      if(path.indexOf("basicAccess.")===0){ d.basicAccess = d.basicAccess || {}; d.basicAccess[path.slice(12)] = v; }
      else tvAdminSetPath(d, path, v);
      if(form==="dash" && /featured\.\d+\.(tone|title|kicker)$/.test(path)){
        var box = inp.closest('.tv-afeat'), i = +path.split('.')[1], f = d.featured[i];
        var pv = box && box.querySelector('.tv-afeat-prev');
        if(pv){ pv.style.background = TV_FEATURED_TONES[f.tone] || TV_FEATURED_TONES.marca; pv.innerHTML = '<small>'+esc(f.kicker||'')+'</small><b>'+esc(f.title||'Título')+'</b>'; }
      }
    });
  });
  $all('[data-tv-admin-save]', root).forEach(function(b){ b.addEventListener('click', function(){
    var form = b.getAttribute('data-tv-admin-save');
    try{
      var p = tvAdminSave(form);
      if(p){ b.disabled = true; p.catch(function(e){ tvToast((e && e.message) || 'No se pudo guardar.', 'error'); b.disabled = false; }); }
    }catch(e){ tvToast(e.message, 'error'); }
  }); });
  $all('[data-tv-admin-reset]', root).forEach(function(b){ b.addEventListener('click', function(){ if(state.adminDraft) delete state.adminDraft[b.getAttribute('data-tv-admin-reset')]; tvAdminRerender(); }); });
  var acDef = root.querySelector('[data-tv-access-default]');
  if(acDef) acDef.addEventListener('click', function(){ var d = state.adminDraft && state.adminDraft.plans; if(!d) return; d.basicAccess = Object.assign({}, TV_BASIC_DEFAULT); tvAdminRerender(); });
  var fa = root.querySelector('#tv-feat-add');
  if(fa) fa.addEventListener('click', function(){ var d = state.adminDraft.dash; d.featured.push({kicker:"Nuevo", title:"", desc:"", cta:"Ver", link:"#home", tone:"marca"}); tvAdminRerender(); });
  $all('[data-tv-feat-del]', root).forEach(function(b){ b.addEventListener('click', function(){ state.adminDraft.dash.featured.splice(+b.getAttribute('data-tv-feat-del'), 1); tvAdminRerender(); }); });
  $all('[data-tv-course-edit]', root).forEach(function(b){ b.addEventListener('click', function(){ tvOpenCourseEditor(b.getAttribute('data-tv-course-edit')); }); });
  $all('[data-tv-course-pub]', root).forEach(function(b){ b.addEventListener('click', function(){
    var c = (state.cmsCourses||[]).filter(function(x){ return x.id===b.getAttribute('data-tv-course-pub'); })[0]; if(!c) return;
    state.db.collection("cmsCourses").doc(c.id).update({published: c.published===false, updatedAt:nowISO()}).then(function(){ tvToast(c.published===false?'Curso publicado.':'Curso oculto.', 'ok'); tvCmsRefresh(); });
  }); });
  $all('[data-tv-course-move]', root).forEach(function(b){ b.addEventListener('click', function(){
    var list = (state.cmsCourses||[]).slice(), i = list.map(function(x){ return x.id; }).indexOf(b.getAttribute('data-tv-course-move')), j = i + (+b.getAttribute('data-dir'));
    if(i<0 || j<0 || j>=list.length) return;
    var t = list[i]; list[i] = list[j]; list[j] = t;
    list.forEach(function(c, k){ if(c.order!==k){ c.order = k; state.db.collection("cmsCourses").doc(c.id).update({order:k}); } });
    state.cmsCourses = list; tvAdminRerender(); setTimeout(tvCmsRefresh, 200);
  }); });
  $all('[data-tv-course-del]', root).forEach(function(b){ b.addEventListener('click', function(){
    armDangerButton(b, 'Borrar', function(){ state.db.collection("cmsCourses").doc(b.getAttribute('data-tv-course-del'))["delete"]().then(function(){ tvToast('Curso borrado.', 'ok'); tvCmsRefresh(); }); });
  }); });
  $all('[data-tv-ann-edit]', root).forEach(function(b){ b.addEventListener('click', function(){ tvOpenAnnEditor(b.getAttribute('data-tv-ann-edit')); }); });
  $all('[data-tv-ann-toggle]', root).forEach(function(b){ b.addEventListener('click', function(){
    var a = (state.cmsAnnouncements||[]).filter(function(x){ return x.id===b.getAttribute('data-tv-ann-toggle'); })[0]; if(!a) return;
    state.db.collection("cmsAnnouncements").doc(a.id).update({active: a.active===false}).then(function(){ tvCmsRefresh(); });
  }); });
  $all('[data-tv-ann-del]', root).forEach(function(b){ b.addEventListener('click', function(){
    armDangerButton(b, 'Borrar', function(){ state.db.collection("cmsAnnouncements").doc(b.getAttribute('data-tv-ann-del'))["delete"]().then(function(){ tvToast('Anuncio borrado.', 'ok'); tvCmsRefresh(); }); });
  }); });
  var uq = root.querySelector('#tv-user-q');
  if(uq) uq.addEventListener('input', debounce(function(){ state.adminUserQ = uq.value.trim(); state.adminUserPage = 1; state.adminUsers = null; state.adminUsersKey = null; state.adminUsersLoadingKey = null; tvAdminRerender(); var n = document.getElementById('tv-user-q'); if(n){ n.focus(); n.setSelectionRange(n.value.length, n.value.length); } }, 350));
  $all('[data-tv-user]', root).forEach(function(b){ b.addEventListener('click', function(){ tvOpenUserEditor(b.getAttribute('data-tv-user')); }); });
  $all('[data-tv-user-page]', root).forEach(function(b){ b.addEventListener('click', function(){ state.adminUserPage = +b.getAttribute('data-tv-user-page'); tvAdminRerender(); }); });
  var un = root.querySelector('[data-tv-user-new]'); if(un) un.addEventListener('click', tvOpenUserCreate);
  tvWireModules(root);
  tvWireUsersExtra(root);
}
/* Accesos que funcionan desde cualquier sitio (Catálogo, Resumen…) */
document.addEventListener('click', function(e){
  var t = e.target && e.target.closest ? e.target : null; if(!t) return;
  var n = t.closest('[data-tv-admin-new]');
  if(n && tvIsAdmin()){ e.preventDefault(); if(n.getAttribute('data-tv-admin-new')==="curso") tvOpenCourseEditor(null); else tvOpenAnnEditor(null); return; }
  var g = t.closest('[data-tv-admin-go]');
  if(g && tvIsAdmin()){ e.preventDefault(); state.adminTab = g.getAttribute('data-tv-admin-go'); state.configSection = "admin"; if(location.hash!=="#config") location.hash = "#config"; else renderAll(); }
});

/* ---- Sesión ---- */
function tvSessionUser(){
  try{
    var s = JSON.parse(tvLSGet(TV_SESSION_KEY) || "null");
    if(s && s.userId){
      var u = TV_LOCAL_USERS.filter(function(x){ return x.id===s.userId; })[0];
      if(u) return (tvLocalRecGet(u.id) || {}).status==="disabled" ? null : u;
      var a = tvRegisteredAccounts().filter(function(x){ return x.id===s.userId; })[0];
      return a && a.status!=="disabled" ? tvAccountToUser(a) : null;
    }
  }catch(e){}
  return null;
}
function tvLocalLogin(email, password){
  email = String(email||"").trim().toLowerCase();
  var u = TV_LOCAL_USERS.filter(function(x){ return x.email.toLowerCase()===email; })[0];
  if(u){
    if((tvLocalRecGet(u.id) || {}).status==="disabled") return null;
    var ov = tvLocalPwOverrides()[u.id];
    return (ov ? ov===tvHash(email+"|"+password) : u.password===password) ? u : null;
  }
  var a = tvRegisteredAccounts().filter(function(x){ return String(x.email||"").toLowerCase()===email; })[0];
  if(!a || a.status==="disabled") return null;
  return (a.pass && a.pass===tvHash(email+"|"+password)) ? tvAccountToUser(a) : null;
}
function tvLogout(){
  if(TV_API.active){
    var db = TV_API.db;
    var finish = function(){
      tvApiFetch("auth/logout", {body:{}, timeout:4000}).catch(function(){}).then(function(){
        tvLSSet(TV_API_TOKEN_KEY, null); tvLSSet(TV_API_USER_KEY, null);
        if(db && !db._pending()) db._clearCache();   // si quedó algo sin enviar, se guarda para la próxima vez
        location.hash = "#home"; location.reload();
      });
    };
    if(db && db._pending()) db._flushNow().then(finish, finish); else finish();
    return;
  }
  tvLSSet(TV_SESSION_KEY, null);
  location.hash = "#home";
  location.reload();
}
/* ---- Datos de ejemplo del usuario de prueba (solo la primera vez que entra) ---- */
function tvSeedDemoData(db, user){
  var root = "data/users/"+user.id+"/app/";
  var flag = root+"_flags/demoSeeded";
  if(db._raw[flag]) return;
  var hasData = Object.keys(db._raw).some(function(k){ return k.indexOf(root)===0; });
  if(hasData){ db._put(flag, {at:new Date().toISOString(), skipped:true}); db._persist(); return; }
  var today = todayISO();
  var levels = [5,3,6,2,7,4,0,5,6,4];  // prácticas por día, de más antiguo a hoy
  var dates = [];
  for(var i=levels.length-1;i>=0;i--){ var d = addDaysISO(today,-i); if(d>=START_DATE) dates.push(d); }
  levels = levels.slice(levels.length-dates.length);
  dates.forEach(function(ds,i){
    var lvl = levels[i];
    var day = blankDay(ds);
    day.nutrition = {healthy: lvl>=3 ? true : (lvl>0 ? false : null), note:""};
    if(lvl>=2) day.sleep = {hours: 6+(i%3), quality: 6+(i%4), note:""};
    if(lvl>=1) AFFIRMATIONS.forEach(function(a){ if(lvl>=4 || a.id<=12) day.affirmationsRead[a.id] = true; });
    if(lvl>=2) GRATITUDE_ITEMS.forEach(function(g){ if(lvl>=5 || g.id<=10) day.gratitudeRead[g.id] = true; });
    if(lvl>=5) ICP_BELIEFS_FIXED.slice(0,20).forEach(function(b){ day.icpBeliefsRead[b.id] = true; });
    if(lvl>=6) VISUALIZACION_DIARIA_ITEMS.slice(0,3).forEach(function(v){ day.visualizacionDone[v.id] = true; });
    db._put(root+"days/"+ds, day);
    if(lvl>=4) db._put(root+"fisicoEntrenamientos/demo_"+i, {date:ds, exercises:[{name:"Sentadilla",sets:4,group:"Pierna"},{name:"Press de banca",sets:4,group:"Pecho"},{name:"Remo",sets:3,group:"Espalda"}]});
    if(lvl>=6) db._put(root+"journalEntries/"+ds, {text:"Hoy avancé con calma: entrené, leí mis afirmaciones y anoté tres cosas por las que agradezco.", createdAt:ds+"T21:00:00.000Z", updatedAt:ds+"T21:00:00.000Z"});
  });
  var affR = {}, gratR = {};
  AFFIRMATIONS.forEach(function(a){
    var log = []; [0,3,6,dates.length-1].forEach(function(ix,j){ if(dates[ix]) log.push({date:dates[ix], value:Math.min(10,4+j+(a.id%3))}); });
    if(log.length) affR[a.id] = {value:log[log.length-1].value, log:log};
  });
  GRATITUDE_ITEMS.forEach(function(g){
    var log = []; [1,5,dates.length-2].forEach(function(ix,j){ if(dates[ix]) log.push({date:dates[ix], value:Math.min(10,5+j+(g.id%2))}); });
    if(log.length) gratR[g.id] = {value:log[log.length-1].value, log:log};
  });
  db._put(root+"config/affirmationRatings", affR);
  db._put(root+"config/gratitudeRatings", gratR);
  [["Miedo al fracaso",7],["Autoestima e inseguridad",5],["Escasez y dinero",6]].forEach(function(t,i){
    var ds = dates[Math.min(dates.length-1, 2+i*3)];
    if(ds) db._put(root+"icpThoughts/demo_"+i, {text:"Pensamiento de ejemplo "+(i+1), datetime:ds+"T10:00", category:t[0], intensity:t[1], emotion:"Miedo", context:"", relatedBeliefId:"", reframe:""});
  });
  [[0,82.4],[Math.floor(dates.length/2),81.6],[dates.length-1,80.9]].forEach(function(m,i){
    if(dates[m[0]]) db._put(root+"fisicoMedidas/demo_"+i, {date:dates[m[0]], weight:m[1], waist:90-i});
  });
  db._put(flag, {at:new Date().toISOString()});
  db._persist();
}

/* ---- Actividad de ejemplo del usuario de prueba ----
   El motor de XP solo suma puntos cuando haces algo en la app, así que los días de ejemplo
   llegaban sin XP ni actividad reciente. Aquí se registran, una sola vez, los mismos puntos que
   la app habría dado por esos días (check-in diario, entrenamiento y visualización), con sus
   avisos en "Actividad reciente". Se usan las mismas claves que el motor real, así que nunca
   se cuentan dos veces. Si ya hay XP o avisos propios, no se toca nada. */
function tvSeedDemoActivity(db, user){
  var root = "data/users/"+user.id+"/app/";
  var flag = root+"_flags/demoActivitySeeded";
  if(db._raw[flag]) return;
  var keys = Object.keys(db._raw);
  var notifKey = "communityNotifications/"+user.id;
  var hasXp = keys.some(function(k){ return k.indexOf(root+"gamificationXp/")===0; });
  var hasNotif = !!(db._raw[notifKey] && (db._raw[notifKey].items||[]).length);
  if(hasXp || hasNotif || db._raw[root+"config/gamificationProfile"]){ db._put(flag, {at:new Date().toISOString(), skipped:true}); db._persist(); return; }
  function anyTrue(o){ return !!o && Object.keys(o).some(function(k){ return o[k]===true; }); }
  var now = Date.now(), awards = [];
  function at(ds, hhmm, k){
    var t = new Date(ds+"T"+hhmm+":00").getTime();
    if(!(t < now)) t = now - (k+1)*11*60000;
    return new Date(t).toISOString();
  }
  keys.filter(function(k){ return k.indexOf(root+"days/")===0; }).sort().forEach(function(k){
    var ds = k.slice((root+"days/").length), d = db._raw[k] || {};
    var any = anyTrue(d.affirmationsRead) || anyTrue(d.gratitudeRead) || anyTrue(d.icpBeliefsRead) || anyTrue(d.visualizacionDone) ||
      (d.nutrition && d.nutrition.healthy!=null) || (d.sleep && (typeof d.sleep.hours==="number" || typeof d.sleep.quality==="number"));
    if(any) awards.push({key:"diario_"+ds, ds:ds, amount:gamXpValue("diario"), label:"Check-in diario registrado", icon:"calendar", at:at(ds,"08:10",0)});
    if(anyTrue(d.visualizacionDone)) awards.push({key:"registro_visualizacion_"+ds, ds:ds, amount:gamXpValue("registro_visualizacion"), label:"Visualización del día", icon:"image", at:at(ds,"21:05",2)});
  });
  keys.filter(function(k){ return k.indexOf(root+"fisicoEntrenamientos/")===0; }).forEach(function(k){
    var id = k.slice((root+"fisicoEntrenamientos/").length), e = db._raw[k] || {};
    if(e.date) awards.push({key:"entrenamiento_"+id, ds:e.date, amount:gamXpValue("entrenamiento"), label:"Entrenamiento físico registrado", icon:"dumbbell", at:at(e.date,"18:40",1)});
  });
  if(!awards.length){ db._put(flag, {at:new Date().toISOString(), skipped:true}); db._persist(); return; }
  awards.sort(function(a,b){ return a.at.localeCompare(b.at); });
  var xp = 0, items = [], n = 0;
  awards.forEach(function(a){
    var prev = gamLevelInfo(xp).level;
    xp += a.amount;
    db._put(root+"gamificationXp/"+a.key, {source:a.key, amount:a.amount, label:a.label, at:a.at});
    items.push({id:"demo_n"+(n++), type:"xp", fromUid:"__gam__", icon:a.icon, refId:a.key, text:"+"+a.amount+" XP — "+a.label, createdAt:a.at, read:true, deleted:false});
    var li = gamLevelInfo(xp);
    if(li.level>prev) items.push({id:"demo_n"+(n++), type:"level_up", fromUid:"__gam__", icon:"trophy", refId:"level_"+li.level, text:"¡Subiste a nivel "+li.level+": "+li.name+"!", createdAt:a.at, read:true, deleted:false});
  });
  /* Racha diaria con los mismos días: la actual cuenta hasta hoy (o ayer) y la mejor es el tramo más largo. */
  var activeDays = {};
  awards.forEach(function(a){ activeDays[a.ds] = true; });
  var sorted = Object.keys(activeDays).sort(), best = 0, run = 0, prevDs = null;
  sorted.forEach(function(ds){ run = (prevDs && addDaysISO(prevDs,1)===ds) ? run+1 : 1; best = Math.max(best, run); prevDs = ds; });
  var cur = 0, c = activeDays[todayISO()] ? todayISO() : addDaysISO(todayISO(),-1);
  while(activeDays[c]){ cur++; c = addDaysISO(c,-1); }
  var prof = gamDefaultProfile();
  prof.xp = xp; prof.level = gamLevelInfo(xp).level;
  prof.streakDaily = {current:cur, best:Math.max(best,cur)};
  db._put(root+"config/gamificationProfile", prof);
  db._put(notifKey, {items:items.slice(-60)});
  db._put(flag, {at:new Date().toISOString()});
  db._persist();
}

/* ---- Pantalla de inicio de sesión ----
   Sirve para los dos modos: independiente (cuentas de este navegador) y servidor (API). */
function tvLoginDemoUsers(){
  if(TV_API.active) return (TV_API.ping && TV_API.ping.demoLogin) ? [{email:TV_API.ping.demoLogin.email, password:TV_API.ping.demoLogin.password, label:"Usuario de prueba"}] : [];
  return TV_LOCAL_USERS.filter(function(u){ return u.demo; });
}
function tvLoginDemoUser(){ return tvLoginDemoUsers()[0] || null; }
/* Los accesos de prueba (correo, contraseña y botones de entrada rápida) no se muestran en la
   pantalla de entrada. Para una demostración, abre el panel con ?demo=1 al final de la dirección. */
function tvShowDemoAccess(){
  try{ return /[?&]demo=1(?:&|$)/.test(location.search); }catch(e){ return false; }
}
function tvLoginHTML(){
  var demo = tvLoginDemoUser(), api = TV_API.active;
  var foot = api ? 'Tu cuenta y tus datos se guardan de forma segura en el servidor.'
    : (TV_API.notInstalled ? 'Modo demostración: el servidor aún no está instalado (abre install.php). Tus datos se guardan solo en este navegador.'
    : 'Tus datos se guardan solo en este navegador.');
  return '<div class="tv-auth" id="tv-auth" role="dialog" aria-modal="true" aria-labelledby="tv-auth-title">'+
    '<div class="tv-auth-shell">'+
      '<aside class="tv-auth-brand" aria-hidden="true">'+
        '<img class="tv-auth-logo" src="dev/Assets/thevalue-logo-dark.png" alt="">'+
        '<div class="tv-auth-pitch">'+
          '<h2>Transforma tu vida en 300 días</h2>'+
          '<p>Hábitos, propósito y comunidad en un solo camino, con un panel que mide tu avance real.</p>'+
          '<ul>'+
            '<li>'+iconSVG('grid',16)+'<span>Tu panel con datos reales</span></li>'+
            '<li>'+iconSVG('flame',16)+'<span>Rachas y retos diarios</span></li>'+
            '<li>'+iconSVG('target',16)+'<span>Análisis de tu evolución</span></li>'+
          '</ul>'+
        '</div>'+
        '<span class="tv-auth-day">Día '+clamp(dayNumberFor(todayISO()),1,TOTAL_DAYS)+' de '+TOTAL_DAYS+'</span>'+
      '</aside>'+
      '<section class="tv-auth-main">'+
        '<div class="tv-auth-top">'+
          '<img class="tv-auth-logo-m brand-logo-light" src="dev/Assets/thevalue-logo-light.png" alt="The Value">'+
          '<img class="tv-auth-logo-m brand-logo-dark" src="dev/Assets/thevalue-logo-dark.png" alt="The Value">'+
          tvThemeBtnHTML('tv-auth-theme')+
        '</div>'+
        '<form class="tv-auth-form" id="tv-login-form" novalidate>'+
          '<h1 id="tv-auth-title">Inicia sesión</h1>'+
          '<p class="tv-auth-sub">Bienvenido a The Value. Entra para seguir tu camino.</p>'+
          '<p class="tv-auth-error tv-auth-banner" id="tv-login-banner" role="alert" hidden></p>'+
          '<label class="tv-field"><span>Correo electrónico</span>'+
            '<span class="tv-input">'+iconSVG('mail',16)+'<input type="email" id="tv-login-email" name="email" autocomplete="username" inputmode="email" placeholder="tu@correo.com" required></span></label>'+
          '<label class="tv-field"><span>Contraseña</span>'+
            '<span class="tv-input">'+iconSVG('lock',16)+'<input type="password" id="tv-login-pass" name="password" autocomplete="current-password" placeholder="Tu contraseña" required>'+
            '<button type="button" class="tv-pass-toggle" id="tv-pass-toggle" aria-label="Mostrar contraseña" aria-pressed="false">'+iconSVG('eye',17)+'</button></span></label>'+
          (api ? '<div class="tv-auth-row"><button type="button" class="tv-auth-link" data-auth-go="forgot">¿Olvidaste tu contraseña?</button></div>' : '')+
          '<p class="tv-auth-error" id="tv-login-error" role="alert" aria-live="assertive"></p>'+
          '<button type="submit" class="btn primary tv-auth-submit" id="tv-login-submit"><span>Entrar</span></button>'+
          (tvShowDemoAccess() ? tvLoginDemoUsers() : []).map(function(du, i){
            var adm = du.role==="admin";
            return '<div class="tv-auth-demo">'+
              '<div class="tv-auth-demo-text"><b>'+esc(du.label || 'Usuario de prueba')+'</b>'+
                '<span class="mono">'+esc(du.email)+'</span><span class="mono">'+esc(du.password)+'</span>'+
                '<small>'+(adm ? 'Gestiona cursos, textos, planes y usuarios.' : 'Trae datos de ejemplo y 10 días de Pro gratis.')+'</small></div>'+
              '<button type="button" class="btn"'+(i===0?' id="tv-login-demo"':'')+' data-tv-demo-login="'+i+'">'+iconSVG(adm?'crown':'user',15)+'<span>'+(adm?'Entrar como admin':'Entrar como prueba')+'</span></button>'+
            '</div>';
          }).join('')+
        '</form>'+
        (api ?
        '<form class="tv-auth-form" id="tv-forgot-form" novalidate hidden>'+
          '<h1>Recupera tu contraseña</h1>'+
          '<p class="tv-auth-sub">Escribe el correo de tu cuenta y te enviaremos un enlace para crear una nueva.</p>'+
          '<label class="tv-field"><span>Correo electrónico</span>'+
            '<span class="tv-input">'+iconSVG('mail',16)+'<input type="email" id="tv-forgot-email" autocomplete="username" inputmode="email" placeholder="tu@correo.com" required></span></label>'+
          '<p class="tv-auth-error" id="tv-forgot-error" role="alert"></p>'+
          '<p class="tv-auth-ok" id="tv-forgot-ok" role="status" hidden></p>'+
          '<button type="submit" class="btn primary tv-auth-submit" id="tv-forgot-submit"><span>Enviar enlace</span></button>'+
          '<div class="tv-auth-row center"><button type="button" class="tv-auth-link" data-auth-go="login">'+iconSVG('chevronLeft',14)+'Volver a iniciar sesión</button></div>'+
        '</form>'+
        '<form class="tv-auth-form" id="tv-reset-form" novalidate hidden>'+
          '<h1>Crea una contraseña nueva</h1>'+
          '<p class="tv-auth-sub">Usa al menos 8 caracteres. Después entrarás directamente.</p>'+
          '<label class="tv-field"><span>Contraseña nueva</span>'+
            '<span class="tv-input">'+iconSVG('lock',16)+'<input type="password" id="tv-reset-pass" autocomplete="new-password" minlength="8" placeholder="Mínimo 8 caracteres" required></span></label>'+
          '<label class="tv-field"><span>Repítela</span>'+
            '<span class="tv-input">'+iconSVG('lock',16)+'<input type="password" id="tv-reset-pass2" autocomplete="new-password" minlength="8" required></span></label>'+
          '<p class="tv-auth-error" id="tv-reset-error" role="alert"></p>'+
          '<button type="submit" class="btn primary tv-auth-submit" id="tv-reset-submit"><span>Guardar y entrar</span></button>'+
          '<div class="tv-auth-row center"><button type="button" class="tv-auth-link" data-auth-go="login">'+iconSVG('chevronLeft',14)+'Volver a iniciar sesión</button></div>'+
        '</form>' : '')+
        '<p class="tv-auth-signup">¿Aún no tienes cuenta? <a href="'+esc(TV_SITE_URL)+'#membresia">Créala aquí</a></p>'+
        '<p class="tv-auth-foot">'+iconSVG('lock',13)+'<span>'+foot+'</span></p>'+
      '</section>'+
    '</div>'+
  '</div>';
}
function tvHideLogin(){
  var el = document.getElementById('tv-auth');
  if(el){
    el.classList.add('tv-auth-leave');
    setTimeout(function(){ if(el.parentNode) el.parentNode.removeChild(el); document.body.classList.remove('tv-auth-open'); }, TV_MOTION.reduce ? 0 : 460);
  } else document.body.classList.remove('tv-auth-open');
}
function tvShowLogin(opts){
  opts = opts || {};
  var existing = document.getElementById('tv-auth');
  if(existing){
    if(opts.error){ var bn = document.getElementById('tv-login-banner'); if(bn){ bn.textContent = opts.error; bn.hidden = false; } }
    return;
  }
  document.body.insertAdjacentHTML('beforeend', tvLoginHTML());
  document.body.classList.add('tv-auth-open');
  var form = document.getElementById('tv-login-form');
  var email = document.getElementById('tv-login-email');
  var pass = document.getElementById('tv-login-pass');
  var err = document.getElementById('tv-login-error');
  var submit = document.getElementById('tv-login-submit');
  var toggle = document.getElementById('tv-pass-toggle');
  var banner = document.getElementById('tv-login-banner');
  var busy = false;
  if(opts.error && banner){ banner.textContent = opts.error; banner.hidden = false; }
  function go(mode){
    ['login','forgot','reset'].forEach(function(m){ var f = document.getElementById('tv-'+m+'-form'); if(f) f.hidden = (m!==mode); });
    var target = document.getElementById(mode==='login' ? 'tv-login-email' : (mode==='forgot' ? 'tv-forgot-email' : 'tv-reset-pass'));
    if(mode==='forgot' && email.value){ var fe = document.getElementById('tv-forgot-email'); if(fe && !fe.value) fe.value = email.value; }
    setTimeout(function(){ try{ target.focus(); }catch(e){} }, 60);
  }
  $all('#tv-auth [data-auth-go]').forEach(function(b){ b.addEventListener('click', function(){ go(b.getAttribute('data-auth-go')); }); });
  setTimeout(function(){ try{ email.focus(); }catch(e){} }, 60);
  function clearErr(){ err.textContent = ""; email.classList.remove('field-invalid'); pass.classList.remove('field-invalid'); }
  email.addEventListener('input', clearErr); pass.addEventListener('input', clearErr);
  toggle.addEventListener('click', function(){
    var show = pass.type==="password";
    pass.type = show ? "text" : "password";
    toggle.setAttribute('aria-pressed', show ? "true" : "false");
    toggle.setAttribute('aria-label', show ? "Ocultar contraseña" : "Mostrar contraseña");
    toggle.innerHTML = iconSVG(show ? 'eyeOff' : 'eye', 17);
    pass.focus();
  });
  function shake(f){ f.classList.remove('tv-shake'); void f.offsetWidth; f.classList.add('tv-shake'); }
  function fail(msg, field){
    err.textContent = msg;
    if(field) field.classList.add('field-invalid');
    shake(form);
    if(field){ field.focus(); try{ field.select(); }catch(e){} }
  }
  function setBusy(btn, on, label, idle){
    btn.disabled = on; btn.classList.toggle('is-busy', on);
    btn.innerHTML = on ? '<span class="spinner sm"></span><span>'+label+'</span>' : '<span>'+idle+'</span>';
  }
  form.addEventListener('submit', function(e){
    e.preventDefault();
    if(busy) return;
    clearErr();
    var ev = email.value.trim(), pv = pass.value;
    if(!ev){ fail("Escribe tu correo electrónico.", email); return; }
    if(ev.indexOf('@')<1){ fail("Ese correo no parece válido.", email); return; }
    if(!pv){ fail("Escribe tu contraseña.", pass); return; }
    if(TV_API.active){
      busy = true; setBusy(submit, true, 'Entrando…');
      tvApiFetch("auth/login", {body:{email:ev, password:pv}}).then(function(j){
        if(tvApiExpiredShown){ tvLSSet(TV_API_TOKEN_KEY, j.token); location.reload(); return; }
        return tvApiLoginSuccess(j.user, j.token, j.config);
      }).catch(function(e2){
        busy = false; setBusy(submit, false, '', 'Entrar');
        if(e2 && e2.status===401) fail("Correo o contraseña incorrectos.", pass);
        else fail((e2 && e2.message) || "No se pudo entrar. Inténtalo de nuevo.", null);
      });
      return;
    }
    var user = tvLocalLogin(ev, pv);
    if(!user){ fail("Correo o contraseña incorrectos.", pass); return; }
    busy = true;
    setBusy(submit, true, 'Entrando…');
    setTimeout(function(){ tvLoginSuccess(user); }, 380);
  });
  $all('#tv-auth [data-tv-demo-login]').forEach(function(btn){
    btn.addEventListener('click', function(){
      var demo = tvLoginDemoUsers()[+btn.getAttribute('data-tv-demo-login')];
      if(!demo) return;
      email.value = demo.email; pass.value = demo.password;
      clearErr();
      if(form.requestSubmit) form.requestSubmit(); else form.dispatchEvent(new Event('submit', {cancelable:true}));
    });
  });
  /* Recuperar contraseña (solo con servidor) */
  var ff = document.getElementById('tv-forgot-form');
  if(ff) ff.addEventListener('submit', function(e){
    e.preventDefault();
    var fe = document.getElementById('tv-forgot-email'), fErr = document.getElementById('tv-forgot-error'), fOk = document.getElementById('tv-forgot-ok'), fb = document.getElementById('tv-forgot-submit');
    var v = fe.value.trim(); fErr.textContent = ""; fOk.hidden = true;
    if(v.indexOf('@')<1){ fErr.textContent = "Escribe un correo válido."; shake(ff); fe.focus(); return; }
    setBusy(fb, true, 'Enviando…');
    tvApiFetch("auth/forgot", {body:{email:v}}).then(function(){
      setBusy(fb, false, '', 'Enviar de nuevo');
      fOk.textContent = "Si hay una cuenta con ese correo, te llegará un enlace en unos minutos. Revisa también la carpeta de spam.";
      fOk.hidden = false;
    }).catch(function(e2){ setBusy(fb, false, '', 'Enviar enlace'); fErr.textContent = e2.message || "No se pudo enviar. Inténtalo de nuevo."; });
  });
  var rf = document.getElementById('tv-reset-form');
  if(rf) rf.addEventListener('submit', function(e){
    e.preventDefault();
    var p1 = document.getElementById('tv-reset-pass'), p2 = document.getElementById('tv-reset-pass2'), rErr = document.getElementById('tv-reset-error'), rb = document.getElementById('tv-reset-submit');
    rErr.textContent = "";
    if(p1.value.length<8){ rErr.textContent = "La contraseña necesita al menos 8 caracteres."; shake(rf); p1.focus(); return; }
    if(p1.value!==p2.value){ rErr.textContent = "Las contraseñas no coinciden."; shake(rf); p2.focus(); return; }
    setBusy(rb, true, 'Guardando…');
    tvApiFetch("auth/reset", {body:{token:opts.token, password:p1.value}}).then(function(j){
      try{ history.replaceState(null, "", location.pathname + location.search + "#home"); }catch(e3){ location.hash = "#home"; }
      tvToast("Contraseña cambiada. ¡Bienvenido de nuevo!", "ok");
      return tvApiLoginSuccess(j.user, j.token, j.config);
    }).catch(function(e2){ setBusy(rb, false, '', 'Guardar y entrar'); rErr.textContent = (e2 && e2.message) || "No se pudo cambiar la contraseña."; });
  });
  if(opts.mode==='reset' && rf) go('reset');
}
function tvLoginSuccess(user){
  tvLSSet(TV_SESSION_KEY, JSON.stringify({userId:user.id, at:new Date().toISOString()}));
  var db = tvInstallLocalClaude(user);
  if(user.demo && user.role!=="admin"){ tvSeedDemoData(db, user); tvSeedDemoActivity(db, user); }
  tvLocalEnsureTrial(user);
  state.me = {id:user.id, name:user.name, avatarUrl:"", color:user.color, email:user.email, isOwner:user.role==="admin", canEdit:true};
  initDb();
  tvHideLogin();
  renderAll();
}
function tvStartLocal(){
  if(TV_LOCAL.starting) return;
  TV_LOCAL.starting = true;
  var user = tvSessionUser();
  if(user){
    var db = tvInstallLocalClaude(user);
    if(user.demo && user.role!=="admin"){ tvSeedDemoData(db, user); tvSeedDemoActivity(db, user); }
    tvLocalEnsureTrial(user);
    state.me = {id:user.id, name:user.name, avatarUrl:"", color:user.color, email:user.email, isOwner:user.role==="admin", canEdit:true};
    initDb();
  } else {
    tvShowLogin();
  }
}
function tvBoot(){
  var hasClaude = !!(window.claude && window.claude.use) && !window.claude.__local;
  if(hasClaude){ initDb(); return; }
  tvApiDetect().then(function(ping){
    if(ping && ping.installed){
      TV_API.active = true; TV_API.ping = ping; TV_API.config = ping.config || null;
      tvStartApi();
    } else {
      if(ping && !ping.installed){ TV_API.notInstalled = true; console.warn("[The Value] Hay servidor pero no está instalado: abre install.php. Mientras, la app funciona en modo demostración."); }
      tvStartLocal();
    }
  });
}

