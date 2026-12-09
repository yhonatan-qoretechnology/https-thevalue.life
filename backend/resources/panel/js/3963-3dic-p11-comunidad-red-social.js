/* ==== 3 dic · Parte 11: la comunidad como red social ====
   - Muro tipo red social: fila de miembros, publicaciones con el nivel y la ciudad de su autor, y un
     botón para escribirle. Perfiles con nivel, racha, ciudad y programa.
   - «Cerca de ti» con ubicación en vivo: mientras está abierta se actualiza tu zona y la lista.
     Funciona también sin servidor (modo local), con la zona guardada en tu perfil.
   - 10 usuarios de demostración, visibles para todos y marcados «Demo». Viven solo en la app (no se
     guardan en la base de datos). El administrador los apaga en Comunidad; el interruptor se guarda en
     config/gamificationConfig.communityDemoOff.
   - El botón de Comunidad del menú lleva el degradado de la marca. */
var P11_DEMO = [
  {n:"Valentina Ríos", u:"valen.rios", city:"Bogotá", lat:4.711, lng:-74.072, col:"#C2477A", lvl:12, streak:23, niv:"intermedio", bio:"Mamá, diseñadora y aprendiendo a parar. Medito cada mañana antes de que despierte la casa.", ints:"meditación, gratitud, yoga", d:[1.2, 0.8]},
  {n:"Mateo Cárdenas", u:"mateo.cardenas", city:"Medellín", lat:6.244, lng:-75.581, col:"#3E7CB1", lvl:8, streak:9, niv:"avanzado", bio:"Entreno fuerza cuatro días y estoy ordenando mi alimentación. Aquí para no soltarlo.", ints:"fuerza, nutrición, hábitos", d:[-3.5, 2.1]},
  {n:"Lucía Ferrer", u:"lucia.ferrer", city:"Madrid", lat:40.416, lng:-3.703, col:"#7A3FB0", lvl:15, streak:41, niv:"intermedio", bio:"Psicóloga. Escribo en mi diario desde hace un año y no pienso dejarlo.", ints:"diario, emociones, lectura", d:[5.8, -4.2]},
  {n:"Andrés Quintero", u:"andres.q", city:"Cali", lat:3.451, lng:-76.532, col:"#D9731A", lvl:5, streak:4, niv:"basico", bio:"Empezando de cero. Un paso al día, sin prisa.", ints:"caminar, propósito", d:[-7.4, -6.3]},
  {n:"Camila Ospina", u:"cami.ospina", city:"Barranquilla", lat:10.968, lng:-74.781, col:"#0B8F78", lvl:10, streak:16, niv:"intermedio", bio:"Emprendedora. Trabajo mis creencias sobre el dinero y lo cuento sin filtro.", ints:"abundancia, emprendimiento, creencias", d:[9.6, 3.4]},
  {n:"Javier Morales", u:"javi.morales", city:"Barcelona", lat:41.385, lng:2.173, col:"#4B5BD6", lvl:19, streak:67, niv:"avanzado", bio:"Corro al amanecer y medito al volver. Dos años de constancia.", ints:"running, meditación, disciplina", d:[12.3, -9.1]},
  {n:"Sara Beltrán", u:"sara.beltran", city:"Cartagena", lat:10.391, lng:-75.479, col:"#B5479B", lvl:7, streak:11, niv:"basico", bio:"Aprendiendo a perdonar y a perdonarme. Cada semana, un poco más ligera.", ints:"perdón, gratitud, familia", d:[-15.2, 8.7]},
  {n:"Daniel Restrepo", u:"dani.restrepo", city:"Bucaramanga", lat:7.119, lng:-73.122, col:"#2F8F4E", lvl:13, streak:29, niv:"avanzado", bio:"Ingeniero y papá. Mis valores primero: salud, familia y palabra.", ints:"valores, fuerza, lectura", d:[18.4, 12.6]},
  {n:"Paula Navarro", u:"paula.navarro", city:"Valencia", lat:39.470, lng:-0.376, col:"#C0563B", lvl:9, streak:14, niv:"intermedio", bio:"Cocino lo que como y lo comparto. Nutrición sin culpa.", ints:"recetas, nutrición, visualización", d:[-24.8, -15.5]},
  {n:"Hugo Salcedo", u:"hugo.salcedo", city:"Sevilla", lat:37.389, lng:-5.984, col:"#6A4398", lvl:6, streak:6, niv:"basico", bio:"Volviendo a moverme después de mucho tiempo sentado.", ints:"movilidad, sueño, hábitos", d:[31.5, 20.2]}
];
var P11_POSTS = [
  {u:0, h:1, cat:"Avance personal", t:"Día 23 seguido meditando. Hoy me costó sentarme, y aun así lo hice. Eso es lo que más me alegra.", ph:"1506126613408-eca07ce68773", r:[14,6,9]},
  {u:1, h:2, cat:"Logro", t:"Subí la carga en sentadilla sin perder la técnica. Tres meses apuntando cada serie valen la pena.", ph:"1571019613454-1cb2f99b2d8b", r:[9,11,17]},
  {u:2, h:4, cat:"Reflexión", t:"Lo que no escribo se me queda dando vueltas. Diez minutos de diario y el día pesa menos.", r:[21,4,3]},
  {u:4, h:6, cat:"Experiencia y aprendizaje", t:"Descubrí que repetía «el dinero se acaba» sin darme cuenta. Hoy la cambié por «puedo aprender a cuidarlo».", r:[18,8,6]},
  {u:5, h:9, cat:"Frase inspiradora", t:"No corro para llegar antes. Corro para llegar siendo otro.", ph:"1476480862126-209bfaa8edc8", r:[31,5,14]},
  {u:3, h:12, cat:"Dificultad / pido apoyo", t:"Me cuesta mantener la rutina cuando llego tarde del trabajo. ¿Qué les funciona a ustedes?", r:[6,19,4], c:[[0,"A mí me sirve dejar la ropa lista la noche anterior. Parece poco y cambia todo."],[5,"Empieza con diez minutos. Lo importante es no romper la cadena."]]},
  {u:8, h:20, cat:"Avance personal", t:"Preparé las comidas de toda la semana en una hora. Menos decisiones, mejor ánimo.", ph:"1512621776951-a57141f2eefd", r:[16,7,8]},
  {u:6, h:27, cat:"Reflexión", t:"Perdonar no fue olvidar. Fue dejar de cargarlo todos los días.", r:[27,12,2], c:[[2,"Qué bien dicho. Gracias por compartirlo."]]},
  {u:7, h:33, cat:"Logro", t:"29 días cumpliendo lo que me dije. Mi palabra conmigo también cuenta.", r:[12,9,15]},
  {u:9, h:46, cat:"Avance personal", t:"Primera semana caminando 20 minutos después de almorzar. La espalda ya lo nota.", r:[8,13,5]},
  {u:0, h:52, cat:"Estadísticas y resultados", t:"Este mes: 26 meditaciones, 19 entradas de gratitud y dormí 7 horas de media. Antes ni las contaba.", r:[19,6,11]},
  {u:4, h:70, cat:"Frase inspiradora", t:"Abundancia también es tener tiempo para lo que importa.", r:[23,3,7]}
];
function p11DemoOn(){ return !(state.gamConfig && state.gamConfig.communityDemoOff); }
function p11IsDemo(uid){ return /^demo_u\d+$/.test(String(uid||"")); }
function p11DemoIdx(uid){ return +String(uid).slice(6)-1; }
function p11Avatar(d){
  var ini = d.n.split(" ").map(function(x){ return x.charAt(0); }).slice(0, 2).join("");
  var svg = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 96 96"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="'+d.col+'"/><stop offset="1" stop-color="#2A1B3D"/></linearGradient></defs>'+
    '<rect width="96" height="96" fill="url(#g)"/><text x="48" y="59" text-anchor="middle" font-family="Arial,Helvetica,sans-serif" font-size="36" font-weight="700" fill="#fff">'+ini+'</text></svg>';
  return 'data:image/svg+xml;charset=utf-8,'+encodeURIComponent(svg);
}
function p11MyZone(){
  var N = state.near, p = state.settings && state.settings.profile;
  if(N && N.mine) return N.mine;
  return (p && p.geoShare && p.geoZone) ? {lat:p.geoZone.lat, lng:p.geoZone.lng} : null;
}
/* Los usuarios demo se colocan alrededor de tu zona (de 1 a 40 km), para probar «Cerca de ti» desde cualquier ciudad. */
function p11DemoPos(d){
  var z = p11MyZone(); if(!z) return {lat:d.lat, lng:d.lng};
  return {lat: z.lat + d.d[0]/111, lng: z.lng + d.d[1]/(111*Math.max(0.2, Math.cos(z.lat*Math.PI/180)))};
}
function p11DemoCity(d){ var z = p11MyZone(), p = state.settings && state.settings.profile; return (z && p && p9Trim(p.city)) ? p9Trim(p.city) : d.city; }
function p11DemoApply(){
  var on = p11DemoOn();
  state.communityPosts = (state.communityPosts||[]).filter(function(p){ return !/^demo_p\d+$/.test(p.id); });
  if(state.near && state.near.members) state.near.members = state.near.members.filter(function(m){ return !p11IsDemo(m.id); });
  P11_DEMO.forEach(function(d, i){
    var uid = "demo_u"+(i+1);
    if(!on){ delete state.communityProfileCache[uid]; delete state.communityProfiles[uid]; return; }
    var av = d._av || (d._av = p11Avatar(d));
    state.communityProfileCache[uid] = {name:d.n, avatarUrl:av, color:d.col, demo:true};
    state.communityProfiles[uid] = Object.assign({}, defaultCommunityProfile(), {bio:d.bio, interests:d.ints, personalGoals:"", city:p11DemoCity(d), trainingLevel:d.niv,
      gamLevel:d.lvl, gamStreakDaily:d.streak, gamVisible:true, username:d.u, demo:true, joinedAt:new Date(Date.now()-(120+i*17)*86400000).toISOString()});
    if(state.near && state.near.loaded){ var pos = p11DemoPos(d); state.near.members.push({id:uid, name:d.n, avatarUrl:av, color:d.col, lat:pos.lat, lng:pos.lng, demo:true}); }
  });
  if(on) P11_POSTS.forEach(function(x, i){
    state.communityPosts.push({id:"demo_p"+(i+1), authorId:"demo_u"+(x.u+1), createdAt:new Date(Date.now()-x.h*3600000).toISOString(), category:x.cat, text:x.t, groupId:null, challengeId:null,
      sourceModule:null, sourceLabel:null, pinned:false, media: x.ph ? [{url:tvPhoto(x.ph, 1080), kind:"image"}] : []});
  });
}
var _p11Counts = communityReactionCounts;
communityReactionCounts = function(postId){
  var r = _p11Counts(postId), m = /^demo_p(\d+)$/.exec(postId);
  if(m && p11DemoOn()){ var x = P11_POSTS[+m[1]-1]; if(x) COMMUNITY_REACTIONS.slice(0, 3).forEach(function(k, i){ var n = x.r[i]||0; r.counts[k.id] = (r.counts[k.id]||0)+n; r.total += n; }); }
  return r;
};
var _p11Comments = communityCommentsFor;
communityCommentsFor = function(postId){
  var L = _p11Comments(postId), m = /^demo_p(\d+)$/.exec(postId);
  if(m && p11DemoOn()){ var x = P11_POSTS[+m[1]-1];
    if(x && x.c) L = x.c.map(function(c, i){ return {id:"demo_c"+m[1]+"_"+i, postId:postId, authorId:"demo_u"+(c[0]+1), text:c[1], createdAt:new Date(Date.now()-(x.h-1-i*0.3)*3600000).toISOString()}; }).concat(L); }
  return L;
};
var _p11Stats = communityStatsFor;
communityStatsFor = function(uid){
  var s = _p11Stats(uid);
  if(p11IsDemo(uid) && p11DemoOn()){ var d = P11_DEMO[p11DemoIdx(uid)]; if(d){ s.followers = (s.followers||0) + d.lvl*7+12; s.following = (s.following||0) + d.lvl*3+8; s.challengesCompleted = (s.challengesCompleted||0) + Math.round(d.lvl/2); } }
  return s;
};

/* ---- Nivel, ciudad y «Demo» de cada persona ---- */
function p11Info(uid){
  var mine = uid===myUid(), cp = state.communityProfiles[uid] || {}, p = state.settings && state.settings.profile;
  var lvl = mine && state.gamProfile ? gamLevelInfo(state.gamProfile.xp).level : (cp.gamLevel || 0);
  return {lvl:lvl, streak: cp.gamStreakDaily||0, city: mine ? (p && p.communityShowCity!==false ? p9Trim(p.city) : "") : p9Trim(cp.city), niv: mine ? tvNivel() : cp.trainingLevel, demo: p11IsDemo(uid)};
}
function p11LvlHTML(uid){ var i = p11Info(uid); return (i.lvl ? '<span class="p11-lvl" title="Nivel en The Value">Nivel '+i.lvl+'</span>' : '')+(i.demo ? '<span class="p11-demo">Demo</span>' : ''); }
var _p11Card = communityPostCardHTML;
communityPostCardHTML = function(p){
  var h = _p11Card(p), uid = p.authorId, i = p11Info(uid);
  h = h.replace('class="card post-card"', 'class="card post-card p11-post"');
  h = h.replace(/(<span class="post-author">[^<]*<\/span>)/, '$1'+p11LvlHTML(uid));
  if(i.city) h = h.replace('<div class="post-meta-line">', '<div class="post-meta-line"><span class="p11-city">'+esc(i.city)+'</span>');
  if(uid!==myUid() && state.me.id) h = h.replace('<button type="button" class="post-util-btn" data-toggle-comments=', '<button type="button" class="post-util-btn p11-msg" data-p11-msg="'+esc(uid)+'" title="Enviar mensaje" aria-label="Enviar mensaje">'+iconSVG('send',14)+'</button><button type="button" class="post-util-btn" data-toggle-comments=');
  return h;
};
function p11StoriesHTML(){
  var me = myUid(), ids = [], seen = {};
  function add(id){ if(id && !seen[id] && id!==me){ seen[id] = 1; ids.push(id); } }
  communityFollowingList().forEach(add);
  communityVisiblePosts().slice().sort(function(a, b){ return (b.createdAt||"").localeCompare(a.createdAt||""); }).forEach(function(p){ add(p.authorId); });
  ids = ids.slice(0, 14);
  function it(uid, label, self){
    var d = communityDisplayFor(uid), i = p11Info(uid);
    return '<button type="button" class="p11-story'+(self?' is-me':'')+'" data-view-profile="'+esc(uid)+'">'+
      '<span class="p11-story-ring">'+(d.avatarUrl ? '<img src="'+d.avatarUrl+'" alt="">' : '<span class="p11-story-ph">'+esc(String(d.name||"?").charAt(0).toUpperCase())+'</span>')+(i.lvl ? '<i>'+i.lvl+'</i>' : '')+'</span>'+
      '<small>'+esc(label)+'</small></button>';
  }
  if(!ids.length && !me) return '';
  return '<div class="card p11-stories" role="group" aria-label="Miembros de la comunidad">'+(me ? it(me, "Tu perfil", true) : '')+
    ids.map(function(uid){ return it(uid, String(communityDisplayFor(uid).name||"").split(" ")[0]); }).join('')+'</div>';
}
function p11AdminBarHTML(){
  if(!(typeof tvIsAdmin==="function" && tvIsAdmin()) && !state.me.isOwner) return '';
  var on = p11DemoOn();
  return '<div class="card p11-admin"><span class="p11-admin-ic">'+iconSVG('users',16)+'</span><div><b>Usuarios de demostración: '+(on ? 'activos' : 'apagados')+'</b>'+
    '<small>10 perfiles de prueba con publicaciones, marcados «Demo». Los ve toda la comunidad. Esta barra solo la ve el administrador.</small></div>'+
    '<button type="button" class="btn'+(on ? '' : ' primary')+'" data-p11-demo="'+(on ? 'off' : 'on')+'">'+(on ? 'Apagar' : 'Activar')+'</button></div>';
}
var _p11Muro = communityMuroHTML;
communityMuroHTML = function(){ return '<div class="p11-feed">' + p11AdminBarHTML() + p11StoriesHTML() + _p11Muro() + '</div>'; };
var _p11Perfil = communityPerfilHTML;
communityPerfilHTML = function(){
  var h = _p11Perfil(), uid = state.communityViewProfileUid || myUid(); if(!uid) return h;
  var i = p11Info(uid), cp = state.communityProfiles[uid] || {}, n = tvNivelInfo(i.niv), bits = [];
  if(i.lvl) bits.push('<span class="p11-lvl">Nivel '+i.lvl+'</span>');
  if(i.demo) bits.push('<span class="p11-demo">Demo</span>');
  if(i.streak) bits.push('<span class="p11-meta">'+iconSVG('flame',13)+i.streak+' días de racha</span>');
  if(i.city) bits.push('<span class="p11-meta">'+iconSVG('globe',13)+esc(i.city)+'</span>');
  if(n) bits.push('<span class="p11-meta">'+iconSVG(n.icon,13)+'Programa '+esc(n.l.toLowerCase())+'</span>');
  if(bits.length) h = h.replace('<div class="profile-stats">', '<div class="p11-pfmeta">'+bits.join('')+'</div><div class="profile-stats">');
  if(uid===myUid()) h = h.replace('<p class="sub">Esto es lo que ven los demás miembros de la comunidad cuando abren tu perfil.</p>', '<p class="sub">Es el mismo perfil de Configuración › Mi perfil: lo que cambies aquí cambia allí. Tu nombre, tu foto y tu ciudad se editan en Mi perfil.</p>');
  return h;
};

/* ---- Cerca de ti: ubicación en vivo ---- */
tvNearSetZone = function(lat, lng){ p9GeoSet(lat, lng, false); };
var p11Watch = {id:null, at:0, lat:null, lng:null, timer:null};
function p11WatchStop(){
  if(p11Watch.id!=null && navigator.geolocation){ try{ navigator.geolocation.clearWatch(p11Watch.id); }catch(e){} }
  p11Watch.id = null; clearInterval(p11Watch.timer); p11Watch.timer = null;
}
function p11InCerca(){ return state.activeTab==="comunidad" && state.communitySubtab==="cerca" && !!document.getElementById('near-map'); }
function p11WatchStart(){
  if(p11Watch.id!=null || !navigator.geolocation || !p9GeoOn()) return;
  p11Watch.id = navigator.geolocation.watchPosition(function(pos){
    if(!p11InCerca()){ p11WatchStop(); return; }
    var la = pos.coords.latitude, lo = pos.coords.longitude, now = Date.now();
    var moved = p11Watch.lat==null || tvNearKm({lat:p11Watch.lat, lng:p11Watch.lng}, {lat:la, lng:lo}) >= 1;
    if(!moved && now-p11Watch.at < 120000) return;
    p11Watch.at = now; p11Watch.lat = la; p11Watch.lng = lo;
    p9GeoSet(la, lo, true);
  }, function(){ p11WatchStop(); }, {enableHighAccuracy:false, maximumAge:60000, timeout:20000});
  p11Watch.timer = setInterval(function(){
    if(!p11InCerca()){ p11WatchStop(); return; }
    if(p9ApiOn()) tvNearLoad(true);
  }, 60000);
}
var _p11CercaHTML = communityCercaHTML;
communityCercaHTML = function(){
  var N = p9Near();
  if(!p9ApiOn()){   /* sin servidor: tu zona sale de tu perfil y los miembros son los de demostración */
    N.loaded = true; N.err = N.err==="local" ? "" : N.err; N.members = N.members || [];
    var p = state.settings.profile; if(!N.mine && p.geoShare && p.geoZone) N.mine = {lat:p.geoZone.lat, lng:p.geoZone.lng};
    p11DemoApply();
    var keep = tvNearLoad; tvNearLoad = function(){}; try{ var h0 = _p11CercaHTML(); } finally { tvNearLoad = keep; }
    return p11CercaExtra(h0);
  }
  return p11CercaExtra(_p11CercaHTML());
};
function p11CercaExtra(h){
  if(p9GeoOn()) h = h.replace('<span class="near-on">', '<span class="p11-live"><i></i>En vivo</span><span class="near-on">');
  return h;
}
var _p11CercaWire = wireCommunityCerca;
wireCommunityCerca = function(){
  _p11CercaWire();
  $all('.near-list [data-view-profile]').forEach(function(b){
    var uid = b.getAttribute('data-view-profile'), t = b.querySelector('.near-item-t b');
    if(t && !t.querySelector('.p11-lvl')) t.insertAdjacentHTML('beforeend', ' '+p11LvlHTML(uid));
  });
  if(p9GeoOn()) p11WatchStart();
};
var _p11Render = renderComunidad;
renderComunidad = function(){
  try{ if(typeof communityCoreLoaded!=="function" || communityCoreLoaded()) p11DemoApply(); }catch(e){ console.error(e); }
  _p11Render();
  if(!p11InCerca()) p11WatchStop();
};
document.addEventListener('click', function(e){
  var t = e.target && e.target.closest ? e.target : null; if(!t) return;
  var m = t.closest('[data-p11-msg]');
  if(m){ state.communityActiveConvUid = m.getAttribute('data-p11-msg'); state.communitySubtab = "mensajes"; renderComunidad(); window.scrollTo(0, 0); return; }
  var d = t.closest('[data-p11-demo]');
  if(d){
    var off = d.getAttribute('data-p11-demo')==="off";
    state.gamConfig = Object.assign({}, state.gamConfig||{}, {communityDemoOff:off});
    if(state.db) state.db.doc("config/gamificationConfig").set(state.gamConfig).catch(function(e2){ console.error("communityDemoOff write failed", e2); });
    tvToast(off ? 'Usuarios de demostración apagados.' : 'Usuarios de demostración activos.', 'ok');
    renderComunidad();
  }
}, false);
/* «Dejar de aparecer» también funciona sin servidor. */
document.addEventListener('click', function(e){
  var b = e.target && e.target.closest ? e.target.closest('[data-near="off"]') : null;
  if(b && !p9ApiOn()){ e.stopPropagation(); e.preventDefault(); p9GeoOff(); p11WatchStop(); if(state.activeTab==="comunidad") renderComunidad(); }
}, true);

