/* =====================================================================
   26 nov · Parte 4: tu Mapa de vida se llena con lo que escribes
   Lee Mi diario (párrafo a párrafo) y lo que escribes en los demás módulos (momentos de Emociones,
   Pensamientos y Capacidades, Perdón, Creencias, Propósito, Gratitud, Valores, cursos…) y detecta
   los momentos que pueden ir en tu Mapa de vida: una boda, un nacimiento, una pérdida, una mudanza,
   un trabajo nuevo, una graduación, «cuando tenía 8 años…», «el día que cambió mi vida…».
   - Lo que escribas desde ahora y esté claro se añade solo, marcado «Detectado», con «Deshacer».
   - Lo dudoso y lo que ya habías escrito antes se propone en Recuerdos para que decidas.
   - «Añadir solos» se puede apagar. Al editar un momento detectado, pasa a ser tuyo.
   - Lo que quitas o descartas no vuelve a aparecer.
   Datos: config/mapaVidaAuto {init, initDay, seen:{fecha:'id,id'}, floor, sug:[…], added:[…], no:{clave:1}, off}
   ===================================================================== */
var MVA = {t:null, busy:false, sig:'', lastInput:0, snackT:null};
var MVA_SKIP_MODS = {"Mi diario":1, "Mapa de tu vida":1, "Curso Mapa de tu vida":1, "Hábitos":1, "Cuerpo":1};
var MVA_SUGGEST_ONLY = {"Conversación con el coach":1};
var MVA_NOW_MODS = {"Mi diario":1, "Gratitud":1, "Conversación con el coach":1};   // se escribe en presente: «hoy nació…»
var MVA_MESES = ['enero','febrero','marzo','abril','mayo','junio','julio','agosto','septiembre','octubre','noviembre','diciembre'];
var MVA_L = 'a-záéíóúñü0-9';
var MVA_NUMS = {un:1, una:1, dos:2, tres:3, cuatro:4, cinco:5, seis:6, siete:7, ocho:8, nueve:9, diez:10, once:11, doce:12, trece:13, catorce:14, quince:15, veinte:20, treinta:30, cuarenta:40, cincuenta:50};
var MVA_NUMW = '\\d{1,2}|un|una|dos|tres|cuatro|cinco|seis|siete|ocho|nueve|diez|once|doce|trece|catorce|quince|veinte|treinta|cuarenta|cincuenta';
function mvaN(w){ w = String(w||'').toLowerCase(); return /^\d+$/.test(w) ? +w : (MVA_NUMS[w] || null); }
/* Límite de palabra que entiende las tildes (\b de JavaScript no las ve como letras) y sin lookbehind (Safari) */
function mvaRe(src){ return new RegExp('(?:^|[^'+MVA_L+'])(?:'+src+')(?=[^'+MVA_L+']|$)', 'i'); }
function mvaCatPerson(g){ var w = String(g[1]||'').toLowerCase(); return /amig/.test(w) ? 'amistades' : /espos|marido|mujer|pareja|novi/.test(w) ? 'pareja' : 'familia'; }
/* Un lugar solo cuenta si lo escribiste con mayúscula: «me mudé a Madrid» sí, «a otra ciudad» no */
function mvaPlace(g){
  var w = String(g||'').trim().split(/\s+/), out = [];
  for(var i=0; i<w.length; i++){
    if(/^[A-ZÁÉÍÓÚÑ]/.test(w[i])) out.push(w[i]);
    else if(out.length && /^(de|del)$/i.test(w[i]) && w[i+1] && /^[A-ZÁÉÍÓÚÑ]/.test(w[i+1])) out.push(w[i].toLowerCase());
    else break;
  }
  return out.length ? out.join(' ') : null;
}
function mvaPlaceAfter(after){ var m = /(?:^|\s)(?:a|al|en|por|hasta) ([A-ZÁÉÍÓÚÑ][a-záéíóúñ]+(?: (?:de |del )?[A-ZÁÉÍÓÚÑ][a-záéíóúñ]+)?)/.exec(String(after||'')); return m ? m[1] : null; }
var MVA_EV = [
  {re:'me cas[eé]|nos casamos|mi boda|nuestra boda', n:'Mi boda', c:'pareja'},
  {re:'me compromet[ií]|nos comprometimos|me pidi[oó] (?:la mano|matrimonio)|le ped[ií] matrimonio', n:'Nos comprometimos', c:'pareja'},
  {re:'empezamos a salir|nos hicimos novios|nos fuimos a vivir juntos|me fui a vivir con (?:mi )?(?:novi[oa]|pareja)', n:'Empezamos nuestra historia', c:'pareja'},
  {re:'naci[oó] (?:mi|nuestr[oa]) (?:primer |primera |segund[oa] |tercer |tercera )?(hij[oa]|beb[eé]|niet[oa]|herman[oa]|sobrin[oa])', n:'Nació mi $1', c:'familia'},
  {re:'tuve (?:a )?mi (?:primer |primera )?(hij[oa]|beb[eé])|di a luz', n:function(g){ return g[1] ? 'Nació mi '+g[1].toLowerCase() : 'Nació mi bebé'; }, c:'familia'},
  {re:'me convert[ií] en (mam[aá]|pap[aá]|madre|padre|abuel[oa])|me hice (mam[aá]|pap[aá])', n:function(g){ return 'Me convertí en '+String(g[1]||g[2]).toLowerCase(); }, c:'familia'},
  {re:'qued[eé] embarazada|supe que estaba embarazada|[ií]bamos a ser (?:padres|pap[aá]s)', n:'La noticia del embarazo', c:'familia'},
  {re:'adopt(?:[eé]|amos) a (?:mi |nuestr[oa] |un |una )?(?:hij[oa]|niñ[oa]|beb[eé])', n:'La adopción', c:'familia'},
  {re:'(?:muri[oó]|falleci[oó]|se muri[oó]|se nos fue|perd[ií] a) (?:a mi |mi |nuestr[oa] |el |la )?(padre|madre|pap[aá]|mam[aá]|abuelit[oa]|abuel[oa]|herman[oa]|hij[oa]|mejor amig[oa]|amig[oa]|espos[oa]|marido|mujer|pareja|novi[oa]|t[ií][oa]|prim[oa]|perrit[oa]|perr[oa]|gat[oa]|mascota)', n:'La pérdida de mi $1', c:mvaCatPerson},
  {re:'mi (padre|madre|pap[aá]|mam[aá]|abuelit[oa]|abuel[oa]|herman[oa]|hij[oa]|mejor amig[oa]|espos[oa]|marido|pareja|perr[oa]|gat[oa]) (?:muri[oó]|falleci[oó]|se muri[oó]|se fue al cielo)', n:'La pérdida de mi $1', c:mvaCatPerson},
  {re:'mis padres se (?:separaron|divorciaron)|el divorcio de mis padres|la separaci[oó]n de mis padres', n:'La separación de mis padres', c:'familia'},
  {re:'me divorci[eé]|nos divorciamos|nos separamos|me separ[eé] de (?:mi )?(?:espos[oa]|marido|mujer|pareja|novi[oa])|me dej[oó] (?:mi )?(?:novi[oa]|pareja|espos[oa]|marido|mujer)|termin[eé] con (?:mi )?(?:novi[oa]|pareja)|terminamos (?:la|nuestra) relaci[oó]n', n:'Mi separación', c:'pareja'},
  {re:'me gradu(?:[eé]|aron)|me titul[eé]|mi graduaci[oó]n|termin[eé] (la carrera|el colegio|la universidad|el bachillerato|la secundaria|mis estudios|el m[aá]ster|el doctorado|la maestr[ií]a)', n:function(g){ return g[1] ? 'Terminé '+g[1].toLowerCase() : 'Mi graduación'; }, c:'estudios'},
  {re:'(?:empec[eé]|entr[eé] a|comenc[eé]) (la universidad|la carrera|el colegio|el bachillerato|la secundaria|el m[aá]ster|el doctorado|la maestr[ií]a)', n:'Empecé $1', c:'estudios'},
  {re:'me fui de (?:la )?casa(?: de mis padres)?|me independic[eé]', n:'Me independicé', c:'hogar'},
  {re:'(?:me fui|nos fuimos) a vivir con (?:mi |mis )?(abuel[oa]s?|t[ií][oa]s?|padre|madre|pap[aá]|mam[aá]|herman[oa]s?|amig[oa]s?|primos?)', n:'Me fui a vivir con mi $1', c:function(g){ return /amig/i.test(g[1]) ? 'amistades' : 'familia'; }},
  {re:'(?:me mud[eé]|nos mudamos|me fui a vivir|nos fuimos a vivir|emigr[eé]|emigramos|me vine a vivir|nos vinimos a vivir)(?: (?:a|al|en|para) ([a-záéíóúñ]+(?: (?:de |del )?[a-záéíóúñ]+)?))?', n:function(g, s, after){ var p = mvaPlace(g[1]) || mvaPlaceAfter(after); return p ? 'Me mudé a '+p : 'Me mudé'; }, c:'hogar'},
  {re:'me despidieron(?! con)|perd[ií] (?:mi|el) (?:trabajo|empleo)|me echaron del trabajo|me qued[eé] sin (?:trabajo|empleo)', n:'Perdí mi trabajo', c:'trabajo'},
  {re:'empec[eé] a trabajar|mi primer (?:trabajo|empleo)|me contrataron|consegu[ií] (?:el|un|mi) (?:nuevo )?(?:trabajo|empleo|ascenso)|me ascendieron|me dieron el (?:trabajo|puesto|ascenso)', n:function(g, s){ return /ascen/i.test(s) ? 'Me ascendieron' : /primer|empec[eé] a trabajar/i.test(s) ? 'Mi primer trabajo' : 'Un trabajo nuevo'; }, c:'trabajo'},
  {re:'me jubil[eé]|mi jubilaci[oó]n', n:'Me jubilé', c:'trabajo'},
  {re:'(?:cre[eé]|fund[eé]|abr[ií]|mont[eé]|lanc[eé]|empec[eé]) (?:mi|una|un|nuestra|nuestro) (?:propia |propio )?(empresa|negocio|tienda|startup|emprendimiento|restaurante|consultorio|marca)', n:'Abrí mi $1', c:'trabajo'},
  {re:'cerr[eé] (?:mi|el|la) (empresa|negocio|tienda)', n:'Cerré mi $1', c:'trabajo'},
  {re:'(?:tuve|sufr[ií]) un (?:grave )?accidente (?:de (?:tr[aá]nsito|tr[aá]fico|carro|coche|moto|bicicleta)|grave)|me atropell(?:[oó]|aron)|choqu[eé] (?:con )?(?:el|mi) (?:carro|coche|auto|moto)', n:'Mi accidente', c:'salud'},
  {re:'(?:tuve|sufr[ií]) un accidente', n:'Mi accidente', c:'salud', weak:true},
  {re:'me diagnosticaron|me operaron|me hicieron una (?:operaci[oó]n|cirug[ií]a)|estuve (?:ingresad[oa] |hospitalizad[oa] )?en el hospital|me hospitalizaron', n:'Un momento difícil de salud', c:'salud'},
  {re:'me enferm[eé] (?:grave|mucho)|estuve (?:muy |gravemente )enferm[oa]', n:'Un momento difícil de salud', c:'salud', weak:true},
  {re:'conoc[ií] a (?:mi |la que (?:hoy )?es mi |el que (?:hoy )?es mi |quien (?:hoy )?es mi )?(?:futur[oa] )?(espos[oa]|marido|mujer|pareja|novi[oa]|mejor amig[oa])', n:'Conocí a mi $1', c:mvaCatPerson},
  {re:'ca[ií] en quiebra|quebr[eé]|me arruin[eé]|perd[ií] (?:todo )?(?:mi |el |todo el )?dinero|me estafaron', n:'Un golpe económico', c:'dinero'},
  {re:'me robaron|me asaltaron', n:'Me robaron', c:'dinero', weak:true},
  {re:'pagu[eé] (?:toda )?(?:mi|la|mis) (?:deuda|deudas|hipoteca)|sal[ií] de (?:mis |las )?deudas', n:'Salí de mis deudas', c:'dinero'},
  {re:'(?:gan[eé]|logr[eé]|consegu[ií]|obtuve|me dieron) (el premio|un premio|la beca|una beca|el campeonato|mi sueño|la medalla|una medalla|el t[ií]tulo|el primer lugar|mi meta)', n:function(g){ return 'Conseguí '+String(g[1]).toLowerCase(); }, c:'personal'},
  {re:'(?:me compr[eé]|compramos|compr[eé]) (?:mi|una|nuestra|la) (?:primera |propia )?(casa|piso|apartamento|finca)', n:'Compré mi $1', c:'hogar'},
  {re:'dej[eé] de (?:beber|fumar|tomar alcohol|consumir)|empec[eé] (?:terapia|a ir a terapia|mi terapia)|toqu[eé] fondo|me rehabilit[eé]', n:'Un cambio que me marcó', c:'personal'},
  {re:'me bautic[eé]|me bautizaron|mi primera comuni[oó]n|encontr[eé] a dios|me acerqu[eé] a dios', n:'Un momento de fe', c:'espiritualidad'},
  {re:'adopt(?:[eé]|amos) (?:a )?(?:mi |un |una |nuestr[oa] )?(perrit[oa]|perr[oa]|gatit[oa]|gat[oa]|mascota)|lleg[oó] (?:a casa )?(?:mi|nuestr[oa]) (perrit[oa]|perr[oa]|gatit[oa]|gat[oa])', n:function(g){ return 'Llegó mi '+String(g[1]||g[2]).toLowerCase(); }, c:'familia'},
  {re:'mi primer viaje|viaj[eé] (?:sol[oa] )?(?:por primera vez )?(?:a|al|por) ([a-záéíóúñ]+(?: (?:de |del )?[a-záéíóúñ]+)?)|conoc[ií] el mar|fui por primera vez a ([a-záéíóúñ]+)', n:function(g, s, after){ var p = mvaPlace(g[1] || g[2]) || mvaPlaceAfter(after); return p ? 'Mi viaje a '+p : 'Un viaje especial'; }, c:'ocio', weak:true, strongIf:/primer|primera vez|conoc[ií] el mar/i},
  {re:'sufr[ií] (?:acoso|bullying|maltrato|abuso)|me hac[ií]an bullying|me acosaban', n:'Un momento muy duro', c:'personal', sug:true}
];
MVA_EV.forEach(function(e){ e.rx = mvaRe(e.re); });
var MVA_PAST = mvaRe('cuando (?:era|ten[ií]a|estaba|fui|viv[ií]a|estudiaba|trabajaba|me|nos|naci[oó]|muri[oó])|de (?:niñ[oa]|pequeñ[oa]|joven|adolescente|chic[oa]|chiquit[oa])|en mi (?:infancia|niñez|adolescencia|juventud)|a los (?:'+MVA_NUMW+') años|ten[ií]a (?:'+MVA_NUMW+') años|hace (?:'+MVA_NUMW+'|un par de|unos|muchos) años?|en (?:el )?(?:19|20)\\d\\d|aquel (?:d[ií]a|año|verano|invierno|momento)|el d[ií]a (?:en )?que|recuerdo (?:cuando|que|el d[ií]a|aquel|aquella)|record[eé] (?:cuando|que|el d[ií]a|aquel|aquella|a)|me acord[eé] de|nunca (?:lo )?olvidar[eé]|marc[oó] mi vida|me marc[oó]|cambi[oó] mi vida|desde entonces|por primera vez|el año pasado');
var MVA_STRONG = mvaRe('me marc[oó]|marc[oó] mi vida|cambi[oó] mi vida|nunca (?:lo )?olvidar[eé]|desde entonces|un antes y un despu[eé]s|el peor d[ií]a|el mejor d[ií]a|el d[ií]a m[aá]s (?:feliz|triste|dif[ií]cil|importante)|lo m[aá]s (?:duro|dif[ií]cil|bonito|importante) que (?:he|me ha)');
var MVA_RECENT = mvaRe('hoy|ayer|anoche|antier|anteayer|esta (?:mañana|tarde|noche|semana)|este (?:mes|fin de semana)');
var MVA_AGE = mvaRe('a los (?:'+MVA_NUMW+') años|ten[ií]a (?:'+MVA_NUMW+') años|de niñ[oa]|de pequeñ[oa]|en mi (?:infancia|niñez|adolescencia|juventud)|(?:19|20)\\d\\d');
var MVA_FUT = mvaRe('ser[aá]|va a ser|vamos a|voy a|planeando|preparando|organizando|pr[oó]xim[oa]|el (?:otro )?año que viene|dentro de \\S+ (?:d[ií]as|semanas|meses)|es mañana|mañana es');
var MVA_NEG = /(?:^|[^a-záéíóúñü])(?:no|nunca|jam[aá]s|ni)\s+(?:\S+\s+)?$/i;
var MVA_HYP = /(?:^|[^a-záéíóúñü])(?:cuando|si|ojal[aá]|quiero|quisiera|espero|deseo|alg[uú]n d[ií]a|me gustar[ií]a|sueño con|antes de que|para que|tal vez|quiz[aá]s?|voy a|vamos a|va a|pienso|planeo)\s+(?:\S+\s+){0,2}$/i;

function mvaNorm(s){ return String(s||'').toLowerCase().replace(/[áàä]/g, 'a').replace(/[éèë]/g, 'e').replace(/[íìï]/g, 'i').replace(/[óòö]/g, 'o').replace(/[úùü]/g, 'u').replace(/[^a-zñ0-9 ]/g, ' ').replace(/\s+/g, ' ').trim(); }
function mvaCap(s){ s = String(s||'').trim(); return s.charAt(0).toUpperCase()+s.slice(1); }
function mvaBirthYear(){ var bd = state.settings && state.settings.profile && state.settings.profile.birthDate, y = parseInt(String(bd||'').slice(0, 4), 10); return isFinite(y) && y>1900 ? y : null; }
function mvaYears(s){ var out = [], re = /(?:^|[^0-9])((?:19|20)\d\d)(?![0-9])/g, m, nowY = +todayISO().slice(0, 4); while((m = re.exec(s))){ var y = +m[1]; if(y<=nowY && out.indexOf(y)<0) out.push(y); } return out; }
function mvaDate(d){ d = String(d||''); if(!/^\d{4}-\d\d-\d\d/.test(d)) return ''; return tvShortDate(d)+(d.slice(0, 4)!==todayISO().slice(0, 4) ? ' '+d.slice(0, 4) : ''); }
function mvaModIcon(m){ return (typeof TVMX_MOD_ICON!=='undefined' && TVMX_MOD_ICON[m]) || 'edit'; }
/* Del registro del motor, solo lo que escribió la persona (lo que va entre «»; si hay varios, el más largo) */
function mvaUserText(t){
  t = String(t||''); var segs = t.match(/«[^«»]+»/g);
  if(!segs) return t;
  return segs.map(function(s){ return s.slice(1, -1); }).sort(function(a, b){ return b.length-a.length; })[0];
}
function mvaTitle(s){
  s = String(s||'').replace(/^\s*(?:y|pero|bueno|entonces|tambi[eé]n|adem[aá]s|porque|pues|hoy|ayer)[,\s]+/i, '').replace(/[\s.,;:!?¡¿]+$/, '').replace(/^[¡¿\s]+/, '');
  return s.length>60 ? s.slice(0, 58).replace(/\s+\S*$/, '')+'…' : s;
}
/* Año más cercano a donde se cuenta el momento: «en 2015 me mudé… y en 2018 nos casamos» */
function mvaYearNear(s, at){
  var re = /(?:^|[^0-9])((?:19|20)\d\d)(?![0-9])/g, m, best = null, bd = 1e9, nowY = +todayISO().slice(0, 4);
  while((m = re.exec(s))){ var y = +m[1]; if(y>nowY) continue; var pos = m.index, dist = pos<=at ? at-pos : (pos-at)*1.5; if(dist<bd){ bd = dist; best = y; } }
  return best;
}
/* Cuándo pasó: año escrito, «a los 8 años» con tu fecha de nacimiento, «hace 3 años», o el día en que lo escribiste si lo cuentas en presente */
function mvaWhen(s, text, unitYears, u, recentEvent, at){
  var nowY = +todayISO().slice(0, 4), recY = u.d ? +u.d.slice(0, 4) : nowY, y = mvaYearNear(s, at||0), mes = null, mm, by = mvaBirthYear();
  if(!y && unitYears.length===1) y = unitYears[0];
  if(!y && by && (mm = new RegExp('(?:a los|ten[ií]a) ('+MVA_NUMW+') años', 'i').exec(s)) && mvaN(mm[1])) y = by + mvaN(mm[1]);
  if(!y && (mm = new RegExp('hace ('+MVA_NUMW+') años?', 'i').exec(s)) && mvaN(mm[1])) y = recY - mvaN(mm[1]);
  if(!y && /el año pasado/i.test(s)) y = recY - 1;
  var now = !MVA_PAST.test(s) && (MVA_RECENT.test(s) || /este año/i.test(s));   // «hoy recordé cuando…» no pasó hoy
  if(!y && u.d && (now || recentEvent)){ y = recY; if(!/este año/i.test(s)) mes = +u.d.slice(5, 7); }
  if(y && !mes && (mm = /(?:en|de|el \d{1,2} de) (enero|febrero|marzo|abril|mayo|junio|julio|agosto|septiembre|setiembre|octubre|noviembre|diciembre)/i.exec(s))){
    var i = MVA_MESES.indexOf(mm[1].toLowerCase().replace('setiembre', 'septiembre')); if(i>=0) mes = i+1;
  }
  if(y && (y>nowY || y<1900)) y = null;
  return {anio:y, mes:y ? mes : null};
}
/* Todos los momentos de una frase, sin solaparse (si dos coinciden en el mismo tramo, gana el más concreto de la lista) */
function mvaHits(s){
  var hits = [];
  MVA_EV.forEach(function(ev, k){ var mm = ev.rx.exec(s); if(mm) hits.push({ev:ev, mm:mm, k:k, at:mm.index, end:mm.index+mm[0].length}); });
  hits.sort(function(a, b){ return a.k-b.k; });
  var kept = [];
  hits.forEach(function(h){ if(!kept.some(function(o){ return h.at<o.end && o.at<h.end; })) kept.push(h); });
  return kept.sort(function(a, b){ return a.at-b.at; });
}
/* Detecta hasta 2 momentos en un texto, frase a frase */
function mvaDetect(u){
  var out = [], text = String(u.t||''), sents = text.match(/[^.!?\n]+[.!?]*/g) || [text], unitYears = mvaYears(text);
  var paraPast = MVA_PAST.test(text), paraStrong = MVA_STRONG.test(text);
  function push(name, conf, cat, s, when){
    var key = mvaNorm(name)+'|'+(when.anio||'');
    if(out.length>=2 || !mvaNorm(name) || out.some(function(o){ return o.key===key; })) return;
    out.push({nombre:mvaCap(name), anio:when.anio, mes:when.mes, cat:cat, conf:conf, frase:tvMxTxt(s, 240), texto:tvMxTxt(text, 900), key:key});
  }
  sents.forEach(function(s, si){
    if(out.length>=2) return;
    s = s.trim(); if(s.length<12) return;
    var strong = MVA_STRONG.test(s), past = MVA_PAST.test(s), hits = mvaHits(s);
    hits.forEach(function(h){
      var ev = h.ev, mm = h.mm, st = h.at + (/^[^a-záéíóúñü0-9]/i.test(mm[0]) ? 1 : 0), pre = s.slice(Math.max(0, st-40), st), core = mm[0], conf;
      if(MVA_NEG.test(pre)) return;
      if(ev.weak) conf = (strong || paraStrong || (ev.strongIf && ev.strongIf.test(s))) ? 'alta' : ((past || paraPast) ? 'media' : null);
      else conf = 'alta';
      if(!conf) return;
      if(MVA_HYP.test(pre) && !/[áéíóú]/i.test(core)) conf = 'media';   // «cuando me case…» puede ser futuro
      if(ev.sug || MVA_FUT.test(s)) conf = 'media';                       // «mi boda será en junio»
      var np = /^[^a-záéíóúñü0-9]?(?:mi|mis|nuestr[oa]s?|el divorcio|la separaci)/i.test(core);   // «mi primer trabajo fue…» no dice cuándo
      var after = s.slice(h.end, h.end+60);
      var name = typeof ev.n==='function' ? ev.n(mm, s, after) : ev.n.replace(/\$(\d)/g, function(_, n){ return String(mm[+n]||'').toLowerCase(); });
      var cat = typeof ev.c==='function' ? ev.c(mm) : ev.c;
      push(name, conf, cat, s, mvaWhen(s, text, unitYears, u, !np && !past && !paraPast && !!MVA_NOW_MODS[u.m], st));
    });
    if(hits.length) return;
    if((strong && s.length>=30) || (u.moment && si===0 && s.length>=25) || (past && MVA_AGE.test(s) && s.length>=50)) push(mvaTitle(s), 'media', null, s, mvaWhen(s, text, unitYears, u, false, 0));
  });
  return out;
}
/* Qué se lee: Mi diario por párrafos (la entrada del día crece) y el resto de registros del motor */
function mvaUnits(){
  var U = [];
  function paras(d, text){
    String(text||'').split(/\n\s*\n/).forEach(function(p){
      p = p.replace(/^\s*—[^\n]*\(\d{1,2}:\d{2}\)[^\S\n]*\n?/, '').trim();   // cabecera de «Enviar a mi diario»
      if(p.length<25) return;
      U.push({id:'d'+tvMxHash('Mi diario|'+d+'|'+p), d:d, m:'Mi diario', t:p});
    });
  }
  (state.journalEntries||[]).forEach(function(e){ paras(tvMxDay(e.id) || tvMxDay(e.createdAt), e.text); });
  (state.journalNotes||[]).forEach(function(n){ paras(tvMxDay(n.date) || tvMxDay(n.createdAt), n.text); });
  if(typeof tvMxRecords==='function') tvMxRecords().list.forEach(function(r){
    if(!r.txt || MVA_SKIP_MODS[r.m]) return;
    var t = mvaUserText(r.t); if(t.length<25) return;
    U.push({id:'r'+r.id, d:r.d||'', m:r.m, t:t, moment:/^Momento de su (?:vida|historia)/.test(String(r.t||''))});
  });
  return U;
}
function mvaMem(){
  var m = state.mapaVidaAuto; if(!m || typeof m!=='object') m = state.mapaVidaAuto = {};
  if(!m.seen || typeof m.seen!=='object' || Array.isArray(m.seen)) m.seen = {};
  if(!m.no || typeof m.no!=='object') m.no = {};
  if(!Array.isArray(m.sug)) m.sug = [];
  if(!Array.isArray(m.added)) m.added = [];
  return m;
}
function mvaPersist(){
  var m = mvaMem(), ds = Object.keys(m.seen).sort(), total = 0;
  ds.forEach(function(d){ total += String(m.seen[d]).split(',').length; });
  while(total>5000 && ds.length>1){ var d0 = ds.shift(); total -= String(m.seen[d0]).split(',').length; if(d0!=='0' && d0>String(m.floor||'')) m.floor = d0; delete m.seen[d0]; }
  var nk = Object.keys(m.no); if(nk.length>600) nk.slice(0, nk.length-500).forEach(function(k){ delete m.no[k]; });
  if(m.sug.length>40) m.sug = m.sug.slice(0, 40);
  if(m.added.length>60) m.added = m.added.slice(0, 60);
  m.updatedAt = nowISO(); state.mapaVidaAutoLocalAt = Date.now();
  if(state.db) uDoc("config/mapaVidaAuto").set(JSON.parse(JSON.stringify(m))).catch(function(e){ console.error("mapaVidaAuto write failed", e); });
}
/* Ya está en el mapa, propuesto, añadido o descartado */
function mvaKnown(c){
  var m = mvaMem(); if(m.no[c.key]) return true;
  if(m.sug.some(function(s){ return s.key===c.key; }) || m.added.some(function(a){ return a.key===c.key; })) return true;
  var nm = mvaNorm(c.nombre), fr = mvaNorm(c.frase).slice(0, 80);
  return (state.mapaVidaItems||[]).some(function(it){
    if(it.autoKey===c.key) return true;
    if(nm && mvaNorm(it.nombre)===nm && (!c.anio || !it.anio || +it.anio===+c.anio)) return true;
    return fr.length>=20 && mvaNorm(it.descripcion).indexOf(fr)>=0;
  });
}
/* Ya tienes algo del mismo año y del mismo tema: mejor preguntar que duplicar */
function mvaNear(c){ return !!(c.anio && c.cat) && (state.mapaVidaItems||[]).some(function(it){ return +it.anio===+c.anio && it.categoria===c.cat; }); }
function mvaAddItem(c, src){
  var id = cid("mv");
  var data = {nombre:c.nombre, anio:c.anio||null, mes:c.mes||null, descripcion:c.texto||'', aprendizaje:"", aprendizajePorque:"", nivel:3, sentimientoHoy:"", valores:[], emociones:[], influencia:"",
    nivelAlegriaDolor:null, categoria:c.cat||null, fuente:"auto", personaAportante:null, autoKey:c.key, autoRec:{m:src.m||'', d:src.d||'', frase:c.frase||''},
    createdAt:nowISO(), id:id, _localUpdatedAt:Date.now()};
  state.mapaVidaItems.push(data); mapaVidaPersist(id, data);
  return data;
}
function mvaSugFrom(c, u){ return {id:'s'+tvMxHash(c.key+'|'+u.id), key:c.key, nombre:c.nombre, anio:c.anio, mes:c.mes, cat:c.cat, conf:c.conf, frase:c.frase, texto:tvMxTxt(c.texto, 600), m:u.m, d:u.d||'', at:nowISO()}; }
function mvaReady(){
  if(!(state.db && state.mapaVidaAutoLoaded && state.mapaVidaItemsLoaded && state.journalEntriesLoaded)) return false;
  var need = ['emocionesMemLoaded','pensamientosModLoaded','perdonModLoaded','creenciasModLoaded'];
  return need.every(function(k){ return state[k]!==false; }) || (Date.now()-(state.subscribeStartedAt||0) > 15000);
}
function mvaTyping(){
  var a = document.activeElement;
  if(a && (a.tagName==='TEXTAREA' || a.isContentEditable || (a.tagName==='INPUT' && /^(text|search|email|tel|url|)$/i.test(a.type||'')))) return true;
  return Date.now()-MVA.lastInput < 4000;
}
function mvaRun(){
  if(MVA.busy || !mvaReady()) return;
  var sig = tvMxSignature(); if(sig===MVA.sig) return;
  MVA.busy = true;
  try{
    var m = mvaMem(), first = !m.init, today = todayISO(), units = mvaUnits(), auto = [], changed = false, seen = {};
    Object.keys(m.seen).forEach(function(d){ String(m.seen[d]).split(',').forEach(function(id){ if(id) seen[id] = 1; }); });
    units.forEach(function(u){
      if(seen[u.id] || (m.floor && (u.d||'0')<=m.floor)) return;
      var dk = u.d || '0'; m.seen[dk] = m.seen[dk] ? m.seen[dk]+','+u.id : u.id; seen[u.id] = 1; changed = true;
      mvaDetect(u).forEach(function(c){
        if(mvaKnown(c)) return;
        var canAuto = !first && !m.off && c.conf==='alta' && !MVA_SUGGEST_ONLY[u.m] && !!u.d && u.d>=(m.initDay||today) && !mvaNear(c);
        if(canAuto){ var it = mvaAddItem(c, u); m.added.unshift({itemId:it.id, key:c.key, nombre:c.nombre, m:u.m, d:u.d, at:nowISO()}); auto.push(it); }
        else m.sug.unshift(mvaSugFrom(c, u));
      });
    });
    if(first){ m.init = nowISO(); m.initDay = today; changed = true;
      m.sug.sort(function(a, b){ return ((a.conf==='alta' ? 0 : 1)-(b.conf==='alta' ? 0 : 1)) || String(b.d).localeCompare(String(a.d)); }); }
    if(changed) mvaPersist();
    MVA.sig = sig;
    if(auto.length) mvaSnack(auto);
    if(changed) mvaRefreshView();
  }catch(e){ console.error('Mapa de vida automático', e); }
  MVA.busy = false;
}
function mvaSchedule(){ clearTimeout(MVA.t); MVA.t = setTimeout(function(){ if(!mvaTyping()) mvaRun(); }, 1800); }
document.addEventListener('input', function(){ MVA.lastInput = Date.now(); }, true);
setInterval(function(){ if(!document.hidden && !mvaTyping()) mvaRun(); }, 8000);
var mvaRenderAllBase = renderAll;
renderAll = function(){ var r = mvaRenderAllBase.apply(this, arguments); mvaSchedule(); return r; };

/* ---- Aviso con «Deshacer» (en la misma pila que los avisos de la app) ---- */
function mvaSnack(items){
  var box = document.getElementById('tv-toasts');
  if(!box){ box = document.createElement('div'); box.id = 'tv-toasts'; box.className = 'tv-toasts'; box.setAttribute('role', 'status'); box.setAttribute('aria-live', 'polite'); document.body.appendChild(box); }
  var old = document.getElementById('mva-snack'); if(old && old.parentNode) old.parentNode.removeChild(old);
  var el = document.createElement('div'), one = items.length===1, ids = items.map(function(x){ return x.id; }).join(',');
  el.id = 'mva-snack'; el.className = 'tv-toast mva-snack';
  el.innerHTML = iconSVG('globe', 16)+'<span class="mva-snack-t">'+(one ? 'Añadido a tu Mapa de vida: <b>'+esc(items[0].nombre)+'</b>' : '<b>'+items.length+' momentos</b> añadidos a tu Mapa de vida')+'</span>'+
    '<span class="mva-snack-b">'+(one ? '<button type="button" data-mva-edit="'+esc(items[0].id)+'">Completar</button>' : '<button type="button" data-mva-see>Ver</button>')+
    '<button type="button" data-mva-undo="'+esc(ids)+'">Deshacer</button></span>';
  box.appendChild(el);
  requestAnimationFrame(function(){ el.classList.add('in'); });
  el.addEventListener('mouseenter', function(){ clearTimeout(MVA.snackT); });
  el.addEventListener('mouseleave', function(){ clearTimeout(MVA.snackT); MVA.snackT = setTimeout(mvaSnackClose, 4000); });
  clearTimeout(MVA.snackT); MVA.snackT = setTimeout(mvaSnackClose, 10000);
}
function mvaSnackClose(){ var el = document.getElementById('mva-snack'); if(!el) return; el.id = ''; el.classList.remove('in'); el.classList.add('out'); setTimeout(function(){ if(el.parentNode) el.parentNode.removeChild(el); }, 320); }

/* ---- En el Mapa de tu vida ---- */
var mvaCardBase = mapaVidaItemCardHTML;
mapaVidaItemCardHTML = function(it){
  var h = mvaCardBase.apply(this, arguments);
  if(!it || it.fuente!=="auto") return h;
  h = h.replace('<span class="lesson-module-count">', '<span class="lesson-module-count"><span class="mva-badge">'+iconSVG('sparkles', 11)+'Detectado</span>');
  var a = it.autoRec || {};
  return h.replace('<div class="mv-item-body">', '<div class="mv-item-body"><div class="mva-note">'+iconSVG('sparkles', 15)+'<p>Lo detecté en <b>'+esc(a.m || 'lo que escribiste')+'</b>'+
    (a.d ? ' del '+esc(fmtDateLong(a.d)) : '')+'. Pulsa <b>Editar</b> para contar cómo lo recuerdas y qué aprendiste: al guardarlo pasa a ser tuyo.</p></div>');
};
var mvaUpdateBase = mapaVidaUpdateItem;
mapaVidaUpdateItem = function(id, patch){
  var it = (state.mapaVidaItems||[]).filter(function(x){ return x.id===id; })[0];
  var done = !!(it && it.fuente==="auto" && patch && patch.fuente===undefined && (patch.nombre!==undefined || patch.descripcion!==undefined));
  if(done) patch = Object.assign({}, patch, {fuente:"propio", autoRevisado:nowISO()});
  var r = mvaUpdateBase.call(this, id, patch);
  // Los puntos llegan al completarlo (lo mismo que al registrar un momento a mano)
  if(done && typeof gamAward==="function" && typeof gamXpValue==="function") gamAward("registro_mapavida_"+id, gamXpValue("registro_mapavida"), "Momento registrado en tu Mapa de Vida", "globe");
  return r;
};
var mvaDeleteBase = mapaVidaDeleteItem;
mapaVidaDeleteItem = function(id){
  var it = (state.mapaVidaItems||[]).filter(function(x){ return x.id===id; })[0];
  if(it && it.autoKey){ var m = mvaMem(); m.no[it.autoKey] = 1; m.added = m.added.filter(function(a){ return a.itemId!==id; }); mvaPersist(); }
  return mvaDeleteBase.apply(this, arguments);
};
function mvaExcerptHTML(texto, frase){
  var t = String(texto||''), f = String(frase||'').replace(/…$/, ''), i = f ? t.indexOf(f) : -1;
  if(i<0) return esc(tvMxTxt(t, 220));
  var a = Math.max(0, i-90), b = Math.min(t.length, i+f.length+90);
  if(a>0){ var sp = t.indexOf(' ', a); if(sp>=0 && sp<i) a = sp+1; }
  if(b<t.length){ var sp2 = t.lastIndexOf(' ', b); if(sp2>i+f.length) b = sp2; }
  return (a>0 ? '…' : '')+esc(t.slice(a, i))+'<mark>'+esc(f)+'</mark>'+esc(t.slice(i+f.length, b))+(b<t.length ? '…' : '');
}
function mvaSugHTML(s){
  return '<article class="mva-item">'+
    '<div class="mva-item-top"><span class="mva-src">'+iconSVG(mvaModIcon(s.m), 13)+'<span>'+esc(s.m)+(s.d ? ' · '+esc(mvaDate(s.d)) : '')+'</span></span>'+(s.anio ? '<span class="mva-year">'+s.anio+'</span>' : '')+'</div>'+
    '<h4>'+esc(s.nombre)+'</h4><p class="mva-quote">'+mvaExcerptHTML(s.texto, s.frase)+'</p>'+
    '<div class="mva-acts"><button type="button" class="btn primary" data-mva-add="'+esc(s.id)+'">'+iconSVG('plus', 14)+'<span>Añadir</span></button>'+
    '<button type="button" class="btn ghost" data-mva-addedit="'+esc(s.id)+'">'+iconSVG('edit', 14)+'<span>Añadir y completar</span></button>'+
    '<button type="button" class="btn ghost mva-no" data-mva-skip="'+esc(s.id)+'">No va en mi mapa</button></div></article>';
}
function mvaSectionHTML(){
  var m = mvaMem(), sug = m.sug, all = !!state.mvaMore;
  var recent = m.added.filter(function(a){ return (state.mapaVidaItems||[]).some(function(it){ return it.id===a.itemId && it.fuente==="auto"; }); }).slice(0, 6);
  var h = '<section class="card mva-sec" id="mva-sec"><header class="mva-head"><span class="mva-ic">'+iconSVG('sparkles', 18)+'</span>'+
    '<div class="mva-head-t"><h2>Detectados en lo que escribes</h2><p>Leo tu diario y lo que escribes en los demás módulos. Cuando cuentas un momento importante (una boda, un nacimiento, una mudanza, una pérdida…), '+
    (m.off ? 'te lo propongo aquí.' : 'lo añado a tu mapa y te aviso.')+'</p></div>'+
    '<label class="mva-sw"><span>Añadir solos</span><span class="switch"><input type="checkbox" data-mva-toggle'+(m.off ? '' : ' checked')+'><span class="switch-track"></span></span></label></header>';
  if(sug.length){
    h += '<div class="mva-sug-h"><b>'+(sug.length===1 ? '1 momento para revisar' : sug.length+' momentos para revisar')+'</b>'+
      (sug.length>1 ? '<button type="button" class="btn ghost" data-mva-addall>'+iconSVG('plus', 14)+'<span>Añadir todos</span></button>' : '')+'</div>'+
      '<div class="mva-list">'+sug.slice(0, all ? 40 : 6).map(mvaSugHTML).join('')+'</div>'+
      (sug.length>6 && !all ? '<button type="button" class="btn ghost mva-more" data-mva-more>Ver los '+sug.length+'</button>' : '');
  } else h += '<p class="mva-empty">'+iconSVG('check', 15)+'<span>Nada pendiente. '+(m.off ? 'Cuando detecte un momento, aparecerá aquí.' : 'Cuando escribas sobre un momento importante, aparecerá solo en tu línea de vida.')+'</span></p>';
  if(recent.length) h += '<div class="mva-recent"><h3>Por completar</h3><p>Cuenta cómo lo recuerdas y qué aprendiste. Al guardarlo pasa a ser tuyo.</p><ul>'+recent.map(function(a){
    return '<li><span class="mva-r-t"><b>'+esc(a.nombre)+'</b><small>'+esc(a.m)+(a.d ? ' · '+esc(mvaDate(a.d)) : '')+'</small></span>'+
      '<button type="button" class="btn ghost" data-mva-edit="'+esc(a.itemId)+'">'+iconSVG('edit', 13)+'<span>Completar</span></button>'+
      '<button type="button" class="btn ghost mva-no" data-mva-del="'+esc(a.itemId)+'">Quitar</button></li>'; }).join('')+'</ul></div>';
  return h + '</section>';
}
var mvaRecuerdosBase = mapaVidaRecuerdosHTML;
mapaVidaRecuerdosHTML = function(){ return mvaSectionHTML() + mvaRecuerdosBase.apply(this, arguments); };
var mvaInicioBase = mapaVidaInicioHTML;
mapaVidaInicioHTML = function(){
  var h = mvaInicioBase.apply(this, arguments), n = mvaMem().sug.length;
  if(!n) return h;
  return '<section class="card mva-banner"><span class="mva-ic">'+iconSVG('sparkles', 16)+'</span><p><b>'+(n===1 ? 'Encontré 1 momento de tu vida' : 'Encontré '+n+' momentos de tu vida')+'</b> en lo que has escrito. ¿Los añadimos a tu mapa?</p>'+
    '<button type="button" class="btn primary" data-mva-go>Revisar</button></section>' + h;
};
function mvaOnMap(){ return state.activeTab==="diario" && state.diarioSubtab==="mapaVida"; }
function mvaRefreshView(){
  if(!mvaOnMap() || ["inicio","recuerdos","linea"].indexOf(state.mapaVidaSubtab||"inicio")<0) return;
  var a = document.activeElement; if(a && /^(INPUT|TEXTAREA|SELECT)$/.test(a.tagName) && !a.hasAttribute('data-mva-toggle')) return;
  var y = window.pageYOffset; renderMapaVidaDiario(); tvScrollNow(y);
}
function mvaOpenEdit(id){
  state.mapaVidaEditingId = id; state.mapaVidaOpenItemId = null;
  if(mvaOnMap()){ state.mapaVidaSubtab = "registrar"; renderMapaVidaDiario(); }
  else tvGo("diario", {diarioSubtab:"mapaVida", mapaVidaSubtab:"registrar"});
  window.scrollTo(0, 0);
}
function mvaSugById(id){ return mvaMem().sug.filter(function(s){ return s.id===id; })[0] || null; }
function mvaAccept(s){
  var m = mvaMem(), it = mvaAddItem(s, {m:s.m, d:s.d});
  m.sug = m.sug.filter(function(x){ return x.id!==s.id; });
  m.added.unshift({itemId:it.id, key:s.key, nombre:s.nombre, m:s.m, d:s.d, at:nowISO(), manual:true});
  return it;
}
document.addEventListener('change', function(e){
  var t = e.target; if(!t || !t.hasAttribute || !t.hasAttribute('data-mva-toggle')) return;
  var m = mvaMem(); m.off = !t.checked; mvaPersist();
  tvToast(m.off ? 'Ya no añadiré momentos solo: te los propondré aquí.' : 'Añadiré solos los momentos que detecte en lo que escribes.', 'ok');
  mvaRefreshView();
});
document.addEventListener('click', function(e){
  var t = e.target && e.target.closest ? e.target.closest('[data-mva-add],[data-mva-addedit],[data-mva-skip],[data-mva-addall],[data-mva-more],[data-mva-edit],[data-mva-del],[data-mva-undo],[data-mva-see],[data-mva-go]') : null;
  if(!t) return;
  e.preventDefault();
  var m = mvaMem(), s, id;
  if(t.hasAttribute('data-mva-add')){ s = mvaSugById(t.getAttribute('data-mva-add')); if(!s) return; mvaAccept(s); mvaPersist(); tvToast('Añadido a tu Mapa de vida: '+s.nombre, 'ok'); mvaRefreshView(); return; }
  if(t.hasAttribute('data-mva-addedit')){ s = mvaSugById(t.getAttribute('data-mva-addedit')); if(!s) return; var it = mvaAccept(s); mvaPersist(); mvaOpenEdit(it.id); return; }
  if(t.hasAttribute('data-mva-skip')){ s = mvaSugById(t.getAttribute('data-mva-skip')); if(!s) return; m.no[s.key] = 1; m.sug = m.sug.filter(function(x){ return x.id!==s.id; }); mvaPersist(); mvaRefreshView(); return; }
  if(t.hasAttribute('data-mva-addall')){ var n = m.sug.length; m.sug.slice().forEach(mvaAccept); mvaPersist(); tvToast(n+' momentos añadidos a tu Mapa de vida', 'ok'); mvaRefreshView(); return; }
  if(t.hasAttribute('data-mva-more')){ state.mvaMore = true; mvaRefreshView(); return; }
  if(t.hasAttribute('data-mva-edit')){ mvaSnackClose(); mvaOpenEdit(t.getAttribute('data-mva-edit')); return; }
  if(t.hasAttribute('data-mva-del')){ id = t.getAttribute('data-mva-del'); mapaVidaDeleteItem(id); tvToast('Quitado de tu Mapa de vida', 'ok'); mvaRefreshView(); return; }
  if(t.hasAttribute('data-mva-undo')){ mvaSnackClose(); t.getAttribute('data-mva-undo').split(',').filter(Boolean).forEach(function(x){ mapaVidaDeleteItem(x); }); tvToast('Deshecho: no está en tu Mapa de vida', 'ok'); mvaRefreshView(); return; }
  if(t.hasAttribute('data-mva-see') || t.hasAttribute('data-mva-go')){ mvaSnackClose(); state.mapaVidaEditingId = null;
    if(mvaOnMap()){ state.mapaVidaSubtab = "recuerdos"; renderMapaVidaDiario(); } else tvGo("diario", {diarioSubtab:"mapaVida", mapaVidaSubtab:"recuerdos"});
    window.scrollTo(0, 0); return; }
});

