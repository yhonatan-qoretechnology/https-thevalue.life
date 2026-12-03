/* =====================================================================
   26 nov · Parte 2: Motor de inteligencia personal
   «Mi análisis» (lo que la IA ve en ti, con pruebas) y «Mi evolución» (cómo cambias en el tiempo).
   1) Registros: reúne lo que la persona escribe y puntúa en todos los módulos, cada uno con su
      fecha, su módulo y un código estable (p. ej. [k3f9a]) para citarlo como evidencia.
   2) Señales automáticas (nivel continuo): reglas sobre los datos reales, sin IA.
   3) Fotografía (nivel periódico) y preguntas (bajo demanda): IA con reglas de responsabilidad.
   Todo lo del motor se guarda en config/motor (solo lo ve su dueño).
   ===================================================================== */
var TVMX = {cache:null, sig:''};
function tvMxHash(s){ var h = 0x811c9dc5; for(var i=0; i<s.length; i++){ h ^= s.charCodeAt(i); h = Math.imul(h, 16777619) >>> 0; } return ('0000'+h.toString(36)).slice(-5); }
function tvMxTxt(s, max){ s = String(s==null ? '' : s).replace(/\s+/g, ' ').trim(); return max && s.length>max ? s.slice(0, max-1).trim()+'…' : s; }
function tvMxDay(x){ var m = /^(\d{4}-\d{2}-\d{2})/.exec(String(x||'')); return m ? m[1] : ''; }
function tvMxLbl(arr, v){ v = +v; return arr && isFinite(v) && arr[v-1]!=null ? String(arr[v-1]) : null; }
function tvMxNames(arr){ var o = {}; (arr||[]).forEach(function(x){ if(x && x.id!=null) o[x.id] = x.n || x.name || x.label || ''; }); return o; }
function tvMxLow(s){ return String(s||'').charAt(0).toLowerCase()+String(s||'').slice(1); }

/* Documentos y colecciones que se leen de forma genérica (texto escrito por la persona) */
var TVMX_DOCS = [
  ["creenciasIcp","Curso de Creencias"],["valoresPrograma","Curso de Valores"],["perdonIcpPrograma","Curso de Perdón"],
  ["mapaVidaPrograma","Curso Mapa de tu vida"],["propositoPrograma","Curso de Propósito"],["gratitudPrograma","Curso de Gratitud"],
  ["abundanciaPrograma","Curso de Abundancia"],["emocionesPrograma","Curso de Emociones"],["visualizacionPrograma","Curso de Visualización"],
  ["capacidadesPrograma","Curso de Capacidades"],["caminoCompromisos","Mis compromisos"],["caminoPotencial","Mi potencial"],
  ["caminoBarreras","Mis barreras"],["caminoRelaciones","Mis relaciones"],["caminoContribucion","Mi contribución"],["caminoProyecto","Mi proyecto de vida"],
  ["caminoReflexionFinal","Mi reflexión final"],["retoPersonal","Mi reto personal"],["retoCompromiso","Mi compromiso"],
  ["valueDefinitions","Mis definiciones de valores"],["icpMeditationNotes","Notas de meditación"],["onboarding","Lo que quería al empezar"],
  ["pensamientoAnalisis","Análisis de pensamientos"]
];
var TVMX_COLLS = [
  ["purpose","Propósito"],["mapaVidaItems","Mapa de tu vida"],["retosPlan","Mis retos"],["icpBeliefTransforms","Creencias que transformo"],
  ["emotions","Emociones"],["forgivenessItems","Perdón"],["visualizations","Visualización"],["capacidadesItems","Capacidades"],
  ["capacidadesNuevas","Capacidades"],["principlesHistory","Nivel de conciencia"],["icpWorkshops","Talleres"]
];
/* Claves que nunca se envían ni se leen como texto */
var TVMX_SKIP = {id:1, uid:1, fromUid:1, email:1, phone:1, telefono:1, prefijo:1, address:1, direccion:1, photo:1, photoDataUrl:1, avatar:1, avatarUrl:1,
  url:1, src:1, img:1, image:1, icon:1, color:1, col:1, token:1, password:1, cat:1, tipo:1, type:1, estado:1, status:1, kind:1, version:1, v:1, k:1, slug:1, hash:1, mime:1};
function tvMxIsText(s){
  var t = String(s||'').trim();
  if(t.length<12 || !/\s/.test(t)) return false;
  if(/^(https?:|data:|blob:|\/)/.test(t) || /^\d{4}-\d\d-\d\d(T|$)/.test(t)) return false;
  return /[a-záéíóúñ]{3}/i.test(t);
}
function tvMxPickDate(o){
  var ks = ['date','fecha','day','dia','d','f','at','datetime','createdAt','created','updatedAt','start','completedAt'];
  for(var i=0; i<ks.length; i++){ var d = tvMxDay(o[ks[i]]); if(d) return d; }
  return '';
}
function tvMxWalk(o, depth, ctxDate, cb, keyName){
  if(o==null || depth>8) return;
  if(typeof o==='string'){ if(tvMxIsText(o)) cb(ctxDate, o, keyName); return; }
  if(Array.isArray(o)){ o.forEach(function(x){ tvMxWalk(x, depth+1, ctxDate, cb, keyName); }); return; }
  if(typeof o!=='object') return;
  var d = tvMxPickDate(o) || ctxDate;
  Object.keys(o).forEach(function(k){ if(TVMX_SKIP[k]) return; tvMxWalk(o[k], depth+1, d, cb, k); });
}

/* ---------- 1. Registros ---------- */
function tvMxSignature(){
  var ks = ['journalEntries','journalNotes','emocionesMem','pensamientosMod','agradecimiento','abundanciaMod','visualizacionMod','propositoMod','fortalezas',
    'valoresEval','valoresDiario','perdonMod','creenciasMod','icpThoughts','fisicoMedidas','fisicoEntrenamientos','mapaVidaItems','valoresMeses','concienciaDiario','tvMotor'];
  return ks.map(function(k){ return k+':'+tvMxStamp(state[k]); }).join('|')+
    '|d'+Object.keys(state.days||{}).length+'|'+todayISO();
}
/* Huella barata de una lista: cuántos hay, cuánto texto suman y el último cambio.
   (Mi diario guarda una entrada por día y el texto crece dentro de la misma entrada.) */
function tvMxStamp(v){
  if(!v) return 0;
  if(!Array.isArray(v)) return v.updatedAt || Object.keys(v).length;
  var n = 0, u = '', l = 0;
  v.forEach(function(x){ if(!x || typeof x!=='object') return; n += String(x.text || x.t || x.descripcion || '').length;
    var w = String(x.updatedAt || x.createdAt || ''); if(w>u) u = w; if(+x._localUpdatedAt>l) l = +x._localUpdatedAt; });
  return v.length+'.'+n+'.'+u+'.'+l;
}
function tvMxRecords(){
  var sig = tvMxSignature();
  if(TVMX.cache && TVMX.sig===sig) return TVMX.cache;
  var R = [], byKey = {}, ids = {};
  function add(d, m, t, o){
    o = o || {};
    t = tvMxTxt(t, o.max || 420); if(t.length<4) return null;
    var key = m+'|'+(d||'')+'|'+t;
    if(byKey[key]) return byKey[key];
    var id = tvMxHash(key); while(ids[id]) id = tvMxHash(id+key);
    var r = {id:id, d:d||'', m:m, t:t, txt:!!o.txt};
    if(o.x) Object.keys(o.x).forEach(function(k){ r[k] = o.x[k]; });
    ids[id] = 1; byKey[key] = r; R.push(r); return r;
  }
  function q(s, n){ s = tvMxTxt(s, n||260); return s ? '«'+s+'»' : ''; }
  function join(parts){ return parts.filter(Boolean).join(' · '); }
  try{
    /* Mi diario */
    (state.journalEntries||[]).forEach(function(e){ if(String(e.text||'').trim()) add(tvMxDay(e.id) || tvMxDay(e.createdAt), 'Mi diario', e.text, {max:700, txt:true, x:{g:'diario'}}); });
    (state.journalNotes||[]).forEach(function(n){ if(String(n.text||'').trim()) add(tvMxDay(n.date) || tvMxDay(n.createdAt), 'Mi diario', n.text, {max:500, txt:true, x:{g:'diario'}}); });

    /* Emociones (registro del día y momentos de su historia) */
    var EMS = tvMxNames((typeof EM_ESTR!=='undefined' ? EM_ESTR : null)), EMO = (typeof EM_EMO!=='undefined' ? EM_EMO : null) || {}, EIL = (typeof EM_I_LBL!=='undefined' ? EM_I_LBL : null), ECL = (typeof EM_C_LBL!=='undefined' ? EM_C_LBL : null), EAL = (typeof EM_A_LBL!=='undefined' ? EM_A_LBL : null);
    var em = state.emocionesMem || {};
    (em.logs||[]).forEach(function(l){ (l.emos||[]).forEach(function(x){
      var e = EMO[x.id]; if(!e) return;
      add(l.date, 'Emociones', 'Sintió '+tvMxLow(e.n)+(e.v==='-' ? ' (emoción difícil)' : e.v==='+' ? ' (emoción agradable)' : '')+': '+join([
        tvMxLbl(EIL, x.i) ? 'intensidad '+tvMxLow(tvMxLbl(EIL, x.i)) : '', EMS[x.s] ? 'qué hizo con ella: '+tvMxLow(EMS[x.s]) : '',
        tvMxLbl(ECL, x.c) ? 'actuó como quería: '+tvMxLow(tvMxLbl(ECL, x.c)) : '', tvMxLbl(EAL, x.a) ? 'cómo quedó: '+tvMxLow(tvMxLbl(EAL, x.a)) : '']),
        {x:{g:'emo', emo:x.id, neg:e.v==='-', i:+x.i||null}});
    }); });
    ((em.hist||{}).moments||[]).forEach(function(mm){ if(!String(mm.t||'').trim()) return; var e = EMO[mm.emo];
      add(mm.date, 'Emociones', 'Momento de su vida'+(e ? ' en que sintió '+tvMxLow(e.n) : '')+': '+q(mm.t, 320)+(EMS[mm.estr] ? ' · lo que hizo: '+tvMxLow(EMS[mm.estr]) : ''), {txt:true, x:{g:'emo'}}); });

    /* Pensamientos y creencias del día */
    var PEN = (typeof PT_PEN!=='undefined' ? PT_PEN : null) || {}, PTS = tvMxNames((typeof PT_ESTR!=='undefined' ? PT_ESTR : null)), PBL = (typeof PT_B_LBL!=='undefined' ? PT_B_LBL : null), PCL = (typeof PT_C_LBL!=='undefined' ? PT_C_LBL : null);
    var pt = state.pensamientosMod || {};
    (pt.logs||[]).forEach(function(l){ (l.pens||[]).forEach(function(x){
      var p = PEN[x.id];
      add(l.date, 'Pensamientos', 'Pensamiento '+join([q(x.t), p ? 'trampa: '+tvMxLow(p.n) : '', tvMxLbl(PBL, x.b0) ? 'al principio se lo creía: '+tvMxLow(tvMxLbl(PBL, x.b0)) : '',
        tvMxLbl(PBL, x.b1) ? 'después: '+tvMxLow(tvMxLbl(PBL, x.b1)) : '', PTS[x.s] ? 'qué hizo: '+tvMxLow(PTS[x.s]) : '', tvMxLbl(PCL, x.c) ? 'actuó como quería: '+tvMxLow(tvMxLbl(PCL, x.c)) : '']),
        {txt:!!String(x.t||'').trim(), x:{g:'pt', trampa:x.id, b0:+x.b0||null, b1:+x.b1||null}});
    }); });
    ((pt.hist||{}).moments||[]).forEach(function(mm){ if(!String(mm.t||'').trim()) return; var p = PEN[mm.pen];
      add(mm.date, 'Pensamientos', 'Momento de su vida'+(p ? ' con la trampa «'+p.n+'»' : '')+': '+q(mm.t, 320), {txt:true, x:{g:'pt', trampa:mm.pen||null}}); });
    (state.icpThoughts||[]).forEach(function(t){ if(!String(t.text||'').trim()) return;
      add(tvMxDay(t.datetime) || tvMxDay(t.createdAt), 'Pensamientos', 'Pensamiento '+join([q(t.text), t.category ? 'categoría: '+t.category : '', t.emotion ? 'emoción: '+tvMxLow(t.emotion) : '',
        t.intensity ? 'intensidad '+t.intensity+'/10' : '', t.context ? 'contexto: '+tvMxTxt(t.context, 160) : '', t.reframe ? 'lo reformuló así: '+q(t.reframe, 160) : '']),
        {txt:true, x:{g:'pt', cat:t.category||'', i10:+t.intensity||null}}); });

    /* Creencias registradas */
    var crm = state.creenciasMod || {};
    (crm.mis||[]).forEach(function(c){ if(!String(c.texto||'').trim()) return;
      var lg = (c.log||[]).filter(function(l){ return l && (l.cree!=null || l.v!=null); }), c0 = lg.length ? (lg[0].cree!=null ? lg[0].cree : lg[0].v) : c.cree0, c1 = lg.length ? (lg[lg.length-1].cree!=null ? lg[lg.length-1].cree : lg[lg.length-1].v) : null;
      add(tvMxDay(c.created), 'Creencias', 'Creencia que trabaja: '+join([q(c.texto, 220), c.cat ? 'tema: '+c.cat : '', c.nueva ? 'nueva creencia: '+q(c.nueva, 160) : '',
        c0!=null ? 'cuánto se la creía al principio: '+c0 : '', c1!=null && lg.length>1 ? 'ahora: '+c1 : '', c.estado ? 'estado: '+c.estado : '']), {txt:true, x:{g:'cre'}});
      tvMxWalk(c.resp, 0, tvMxDay(c.created), function(d, s){ add(d, 'Creencias', 'Sobre «'+tvMxTxt(c.texto, 60)+'»: '+q(s, 300), {txt:true, x:{g:'cre'}}); });
    });
    tvMxWalk(crm.ejs, 0, '', function(d, s){ add(d, 'Creencias', 'Ejercicio de creencias: '+q(s, 320), {txt:true, x:{g:'cre'}}); });

    /* Gratitud, abundancia, visualización y propósito (registros del día) */
    var GRF = tvMxNames((typeof GR_FUENTES!=='undefined' ? GR_FUENTES : null)), GRS = (typeof GR_SENT!=='undefined' ? GR_SENT : null), GRE = {}; ((typeof GR_EXPRESO!=='undefined' ? GR_EXPRESO : null)||[]).forEach(function(x){ GRE[x.v] = x.n; });
    var gr = state.agradecimiento || {};
    (gr.logs||[]).forEach(function(l){
      (l.items||[]).forEach(function(x){ add(l.date, 'Gratitud', 'Agradeció '+join([GRF[x.id] ? '('+tvMxLow(GRF[x.id])+')' : '', q(x.t), tvMxLbl(GRS, x.s) ? 'lo sintió: '+tvMxLow(tvMxLbl(GRS, x.s)) : '', GRE[x.e] ? 'lo expresó: '+tvMxLow(GRE[x.e]) : '']), {txt:!!String(x.t||'').trim(), x:{g:'gr', s:+x.s||null, e:+x.e||null}}); });
      if(String(l.falta||'').trim()) add(l.date, 'Gratitud', 'Lo que echó en falta: '+q(l.falta), {txt:true, x:{g:'gr'}});
    });
    tvMxWalk(gr.reg, 0, '', function(d, s){ add(d, 'Gratitud', q(s, 300), {txt:true, x:{g:'gr'}}); });
    var ABA = tvMxNames((typeof ABM_AMBITOS!=='undefined' ? ABM_AMBITOS : null)), ABV = (typeof ABM_VISTA!=='undefined' ? ABM_VISTA : null), ABC = tvMxNames((typeof ABM_ACC!=='undefined' ? ABM_ACC : null));
    var ab = state.abundanciaMod || {};
    (ab.logs||[]).forEach(function(l){
      (l.items||[]).forEach(function(x){ add(l.date, 'Abundancia', 'Abundancia '+join([ABA[x.id] ? 'en '+tvMxLow(ABA[x.id]) : '', q(x.t), tvMxLbl(ABV, x.v0) ? 'al principio lo veía: '+tvMxLow(tvMxLbl(ABV, x.v0)) : '', ABC[x.a] ? 'qué hizo: '+tvMxLow(ABC[x.a]) : '', tvMxLbl(ABV, x.v1) ? 'después: '+tvMxLow(tvMxLbl(ABV, x.v1)) : '']), {txt:!!String(x.t||'').trim(), x:{g:'ab', v0:+x.v0||null, v1:+x.v1||null}}); });
      if(String(l.manana||'').trim()) add(l.date, 'Abundancia', 'Lo que haría al día siguiente: '+q(l.manana), {txt:true, x:{g:'ab'}});
    });
    tvMxWalk(ab.reg, 0, '', function(d, s){ add(d, 'Abundancia', q(s, 300), {txt:true, x:{g:'ab'}}); });
    var VZT = (typeof VZM_TE!=='undefined' ? VZM_TE : null) || {}, VZV = (typeof VZM_VIV!=='undefined' ? VZM_VIV : null), VZA = {}; ((typeof VZM_ACTUO!=='undefined' ? VZM_ACTUO : null)||[]).forEach(function(x){ VZA[x.v] = x.n; });
    var vz = state.visualizacionMod || {};
    (vz.logs||[]).forEach(function(l){ (l.items||[]).forEach(function(x){ add(l.date, 'Visualización', 'Visualizó '+join([VZT[x.id] ? '('+VZT[x.id].n+')' : '', q(x.t), tvMxLbl(VZV, x.viv) ? 'claridad: '+tvMxLow(tvMxLbl(VZV, x.viv)) : '', x.obs===1 ? 'incluyó los obstáculos' : (x.obs===0 || x.obs===2 ? 'sin pensar en obstáculos' : ''), VZA[x.act] ? 'después: '+tvMxLow(VZA[x.act]) : '']), {txt:!!String(x.t||'').trim(), x:{g:'vz', act:+x.act||null}}); }); });
    tvMxWalk(vz.reg, 0, '', function(d, s){ add(d, 'Visualización', q(s, 300), {txt:true, x:{g:'vz'}}); });
    var PPA = (typeof PP_AR!=='undefined' ? PP_AR : null) || {}, PPM = (typeof PP_MO!=='undefined' ? PP_MO : null) || {}, PAL = (typeof PP_A_LBL!=='undefined' ? PP_A_LBL : null), PEL = (typeof PP_E_LBL!=='undefined' ? PP_E_LBL : null);
    var pp = state.propositoMod || {};
    if(String(pp.proposito||'').trim()) add(tvMxDay(pp.updatedAt), 'Propósito', 'Su propósito, en sus palabras: '+q(pp.proposito, 400), {txt:true, x:{g:'pp', declara:true}});
    (pp.logs||[]).forEach(function(l){
      (l.areas||[]).forEach(function(x){ add(l.date, 'Propósito', 'Hizo algo '+join([PPA[x.id] ? 'en '+tvMxLow(PPA[x.id].n) : '', q(x.t), PPM[x.m] ? 'motivo: '+tvMxLow(PPM[x.m].n) : '', tvMxLbl(PAL, x.a) ? 'cuánto le acercó a la vida que quiere: '+tvMxLow(tvMxLbl(PAL, x.a)) : '', tvMxLbl(PEL, x.e) ? 'cómo se sintió: '+tvMxLow(tvMxLbl(PEL, x.e)) : '']), {txt:!!String(x.t||'').trim(), x:{g:'pp', a:+x.a||null}}); });
      if(l.intent && String(l.intent.t||'').trim()) add(l.date, 'Propósito', 'Intención del día: '+q(l.intent.t), {txt:true, x:{g:'pp', declara:true}});
    });
    (pp.mapa||[]).forEach(function(it){ tvMxWalk(it, 0, tvMxDay(it.created || it.at), function(d, s){ add(d, 'Propósito', 'En su mapa de propósito: '+q(s, 300), {txt:true, x:{g:'pp', declara:true}}); }); });

    /* Capacidades y fortalezas */
    var CAP = (typeof FZ_CAP!=='undefined' ? FZ_CAP : null) || {}, FRL = (typeof FZ_R_LBL!=='undefined' ? FZ_R_LBL : null), FEL = (typeof FZ_E_LBL!=='undefined' ? FZ_E_LBL : null);
    var fz = state.fortalezas || {};
    (fz.logs||[]).forEach(function(l){ var parts = (l.items||[]).map(function(x){ var c = CAP[x.id]; return c ? c.n+' (le salió '+tvMxLow(tvMxLbl(FRL, x.r)||'—')+', terminó '+tvMxLow(tvMxLbl(FEL, x.e)||'—')+')' : ''; }).filter(Boolean);
      if(parts.length) add(l.date, 'Capacidades', 'Usó sus capacidades: '+parts.join('; '), {x:{g:'fz'}}); });
    ((fz.hist||{}).moments||[]).forEach(function(mm){ if(!String(mm.t||'').trim()) return;
      add(mm.date, 'Capacidades', 'Momento de su historia: '+q(mm.t, 320)+((mm.caps||[]).length ? ' · capacidades: '+mm.caps.map(function(id){ return CAP[id] ? CAP[id].n : id; }).join(', ') : ''), {txt:true, x:{g:'fz'}}); });
    (((fz.hist||{}).tests)||[]).forEach(function(t){ var sc = t.scan||{}, bien = [], cuesta = [];
      Object.keys(sc).forEach(function(id){ if(!CAP[id]) return; if(sc[id]>=3) bien.push(CAP[id].n); else if(sc[id]===1) cuesta.push(CAP[id].n); });
      if(bien.length || cuesta.length) add(t.date, 'Capacidades', 'Test de capacidades: '+join([bien.length ? 'se le dan bien: '+bien.join(', ') : '', cuesta.length ? 'le cuestan: '+cuesta.join(', ') : '']), {x:{g:'fz'}}); });

    /* Valores: importancia frente a cómo los vive, ejemplos reales y práctica diaria */
    var VI = (typeof VAL_IDX!=='undefined' ? VAL_IDX : null) || {}, ve = state.valoresEval || {}, imp = ve.imp || {}, evs = ve.ev || {};
    var alta = [], media = [], baja = [];
    Object.keys(imp).forEach(function(id){ var v = VI[id]; if(!v) return; var i = +imp[id]; if(i>=9) alta.push(v.name); else if(i>=7) media.push(v.name); else if(i>=1 && i<=4) baja.push(v.name); });
    if(alta.length || media.length) add(tvMxDay(ve.updatedAt), 'Valores', 'Importancia que da a sus valores: '+join([alta.length ? 'máxima (9-10): '+alta.join(', ') : '', media.length ? 'alta (7-8): '+media.join(', ') : '', baja.length ? 'poca (1-4): '+baja.join(', ') : '']), {x:{g:'val'}});
    Object.keys(evs).forEach(function(id){
      var v = VI[id], x = evs[id] || {}; if(!v) return;
      var n = ['c','f','p'].map(function(k){ return +x[k]; }).filter(function(n){ return n>=1 && n<=10; });
      if(!n.length && !String(x.ejemplo||'').trim()) return;
      var a = n.length ? n.reduce(function(s, y){ return s+y; }, 0)/n.length : null, i = +imp[id] || null;
      add(tvMxDay(x.at) || tvMxDay(ve.updatedAt), 'Valores', 'Valor «'+v.name+'»: '+join([i ? 'importancia '+i+'/10' : '', a!=null ? 'cómo lo vive '+tvNum(a, 1)+'/10 (coherencia '+(x.c||'—')+', consistencia '+(x.f||'—')+', bajo presión '+(x.p==="nd" ? 'sin datos' : (x.p||'—'))+')' : '',
        (i && a!=null) ? 'distancia entre lo que declara y lo que vive: '+tvNum(i-a, 1) : '', String(x.ejemplo||'').trim() ? 'su ejemplo real: '+q(x.ejemplo, 260) : '']), {txt:!!String(x.ejemplo||'').trim(), x:{g:'val', val:id, imp:i, a:a}});
    });
    var hist = Array.isArray(ve.hist) ? ve.hist : [], hd = {};
    hist.forEach(function(h){ if(!VI[h.v]) return; (hd[h.d] = hd[h.d] || []).push(VI[h.v].name+' '+({i:'importancia', c:'coherencia', f:'consistencia', p:'bajo presión'}[h.k]||h.k)+' '+(h.de==null ? '—' : h.de)+'→'+h.a); });
    Object.keys(hd).forEach(function(d){ add(d, 'Valores', 'Cambió sus valoraciones: '+hd[d].slice(0, 8).join('; ')+(hd[d].length>8 ? '…' : ''), {x:{g:'val'}}); });
    var vd = state.valoresDiario || {};
    (vd.logs||[]).forEach(function(l){ var v = VI[l.val];
      add(l.date, 'Valores', 'Practicó el valor «'+(v ? v.name : l.val)+'»: '+join([String(l.ev||'').trim() ? 'lo que hizo: '+q(l.ev) : '', String(l.refl||'').trim() ? 'reflexión: '+q(l.refl) : '', l.score!=null ? 'cómo le fue: '+l.score+'/10' : '']), {txt:!!(String(l.ev||'').trim() || String(l.refl||'').trim()), x:{g:'val', val:l.val}}); });

    /* Perdón */
    var pd = state.perdonMod || {}, PDIM = ((typeof PDM!=='undefined' ? PDM : null) || {}).dims || {}, PVU = (typeof PDM_VUELTAS!=='undefined' ? PDM_VUELTAS : null) || [];
    (pd.heridas||[]).forEach(function(h){
      var lg = (h.log||[]).filter(function(l){ return l && l.int!=null; }), now = lg.length ? lg[lg.length-1].int : h.int, vu = lg.length && lg[lg.length-1].vueltas!=null ? PVU[lg[lg.length-1].vueltas] : null;
      add(tvMxDay(h.created), 'Perdón', 'Perdón '+join([PDIM[h.dim] ? tvMxLow(PDIM[h.dim].t) : '', h.tipo ? '«'+h.tipo+'»' : '', h.quien ? 'con '+h.quien : '', h.que ? q(h.que, 220) : '',
        'le pesaba '+h.int+'/10 al registrarlo', lg.length>1 ? 'ahora '+now+'/10 ('+lg.length+' registros)' : '', vu ? 'le da vueltas: '+tvMxLow(vu) : '', h.estado ? 'estado: '+h.estado : '']),
        {txt:!!String(h.que||'').trim(), x:{g:'pdm', i0:+h.int, i1:+now}});
      tvMxWalk(h.resp, 0, tvMxDay(h.created), function(d, s){ add(d, 'Perdón', 'Sobre «'+(h.quien || h.tipo || 'su perdón')+'»: '+q(s, 300), {txt:true, x:{g:'pdm'}}); });
    });
    tvMxWalk(pd.ejs, 0, '', function(d, s){ add(d, 'Perdón', 'Ejercicio de perdón: '+q(s, 320), {txt:true, x:{g:'pdm'}}); });

    /* Hábitos: sueño, alimentación y entrenamiento, resumidos por semana (más claros que día a día) */
    var days = state.days || {}, wk = {};
    Object.keys(days).forEach(function(d){ if(!/^\d{4}-\d\d-\d\d$/.test(d)) return; var x = days[d] || {}, w = (typeof valWeekKey==='function') ? valWeekKey(d) : d.slice(0, 7), o = wk[w] = wk[w] || {from:d, n:0, h:[], q:[], sano:0, nut:0, notas:[]};
      if(d<o.from) o.from = d; o.n++;
      if(x.sleep && typeof x.sleep.hours==='number') o.h.push(x.sleep.hours);
      if(x.sleep && typeof x.sleep.quality==='number') o.q.push(x.sleep.quality);
      if(x.nutrition && x.nutrition.healthy!=null){ o.nut++; if(x.nutrition.healthy) o.sano++; }
      [x.sleep && x.sleep.note, x.nutrition && x.nutrition.note].forEach(function(s){ if(String(s||'').trim().length>8) o.notas.push(tvMxTxt(s, 120)); });
    });
    var wo = {}; (state.fisicoEntrenamientos||[]).forEach(function(e){ if(!e.date) return; var w = (typeof valWeekKey==='function') ? valWeekKey(e.date) : e.date.slice(0, 7); wo[w] = (wo[w]||0)+1; });
    Object.keys(wk).forEach(function(w){ var o = wk[w], avg = function(a){ return a.length ? tvNum(a.reduce(function(s, y){ return s+y; }, 0)/a.length, 1) : null; };
      var t = join([avg(o.h) ? 'durmió '+avg(o.h)+' h de media' : '', avg(o.q) ? 'calidad del sueño '+avg(o.q)+'/10' : '', o.nut ? 'comió sano '+o.sano+' de '+o.nut+' días registrados' : '', 'entrenó '+(wo[w]||0)+' '+((wo[w]||0)===1 ? 'vez' : 'veces'), o.notas.length ? 'notas: '+o.notas.slice(0, 2).join(' / ') : '']);
      add(o.from, 'Hábitos', 'Semana del '+fmtDateLong(o.from)+': '+t, {x:{g:'hab', h:o.h.length ? o.h.reduce(function(s, y){ return s+y; }, 0)/o.h.length : null, wo:wo[w]||0}});
    });
    (state.fisicoMedidas||[]).forEach(function(m){ var p = []; if(m.weight) p.push('peso '+tvNum(+m.weight, 1)+' kg'); if(m.waist) p.push('cintura '+tvNum(+m.waist, 1)+' cm'); if(m.bodyFat) p.push('grasa '+tvNum(+m.bodyFat, 1)+' %');
      if(p.length) add(m.date, 'Cuerpo', 'Medidas: '+p.join(', '), {x:{g:'fis', w:+m.weight||null}}); });

    /* Coach: lo que la persona le escribió */
    ((state.coachThread||{}).messages||[]).forEach(function(cm){ if(cm.from==='user' && String(cm.text||'').trim().length>8) add(tvMxDay(cm.at), 'Conversación con el coach', q(cm.text, 300), {txt:true, x:{g:'coach'}}); });

    /* Nivel de conciencia (Tareas diarias) */
    if(typeof tvCdMxRecords==='function') tvCdMxRecords(add, q);
    /* Resto de módulos y cursos: texto escrito por la persona */
    TVMX_DOCS.forEach(function(s){ var o = state[s[0]]; if(!o || typeof o!=='object') return; tvMxWalk(o, 0, tvMxDay(o.updatedAt), function(d, t){ add(d, s[1], q(t, 320), {txt:true, x:{g:'otros'}}); }); });
    TVMX_COLLS.forEach(function(s){ var o = state[s[0]]; if(!o || typeof o!=='object') return; tvMxWalk(o, 0, '', function(d, t){ add(d, s[1], q(t, 320), {txt:true, x:{g:'otros'}}); }); });
  }catch(err){ console.error('motor: registros', err); }
  R.sort(function(a, b){ return a.d<b.d ? 1 : a.d>b.d ? -1 : 0; });
  var byId = {}; R.forEach(function(r){ byId[r.id] = r; });
  TVMX.cache = {list:R, byId:byId, at:Date.now()}; TVMX.sig = sig;
  return TVMX.cache;
}
function tvMxModules(list){
  var c = {}; (list || tvMxRecords().list).forEach(function(r){ c[r.m] = (c[r.m]||0)+1; });
  return Object.keys(c).map(function(m){ return {m:m, n:c[m]}; }).sort(function(a, b){ return b.n-a.n; });
}
/* Módulos que la persona decidió no compartir con la IA */
function tvMxIncluded(list){ var ex = (tvMxMem().excl)||{}; return (list || tvMxRecords().list).filter(function(r){ return !ex[r.m]; }); }

/* ---------- 2. Cifras por periodo (para la IA y para «Mi evolución») ---------- */
function tvMxAvg(a){ a = a.filter(function(x){ return x!=null && isFinite(x); }); return a.length ? a.reduce(function(s, x){ return s+x; }, 0)/a.length : null; }
function tvMxIn(r, from, to){ return r.d && r.d>=from && r.d<=to; }
function tvMxStats(list){
  list = list || tvMxRecords().list;
  var t = todayISO(), a30 = addDaysISO(t, -29), b30 = addDaysISO(t, -59), b30e = addDaysISO(t, -30), S = {};
  function per(from, to, f){ return list.filter(function(r){ return tvMxIn(r, from, to) && f(r); }); }
  /* Constancia: días activos por semana (12 semanas) */
  S.weeks = [];
  for(var w=11; w>=0; w--){ var end = addDaysISO(t, -w*7), start = addDaysISO(end, -6), n = 0;
    for(var k=0; k<7; k++){ var d = addDaysISO(start, k); if(d>t) continue; try{ if(tvActiveOn(d)) n++; }catch(e){} }
    S.weeks.push({from:start, to:end, n:n}); }
  /* Emociones */
  function emoStats(rs){ var c = {}, iN = [], iA = []; rs.forEach(function(r){ c[r.emo] = (c[r.emo]||0)+1; if(r.neg) iN.push(r.i); else iA.push(r.i); });
    var EMO = (typeof EM_EMO!=='undefined' ? EM_EMO : null) || {};
    return {n:rs.length, top:Object.keys(c).sort(function(x, y){ return c[y]-c[x]; }).slice(0, 5).map(function(id){ return {id:id, n:c[id], name:EMO[id] ? EMO[id].n : id, neg:!!(EMO[id] && EMO[id].v==='-')}; }), negI:tvMxAvg(iN), posI:tvMxAvg(iA), negShare:rs.length ? iN.length/rs.length : null}; }
  S.emo = {now:emoStats(per(a30, t, function(r){ return r.g==='emo' && r.emo; })), prev:emoStats(per(b30, b30e, function(r){ return r.g==='emo' && r.emo; }))};
  /* Pensamientos: cuánto se los cree antes y después */
  function ptStats(rs){ var c = {}; rs.forEach(function(r){ if(r.trampa) c[r.trampa] = (c[r.trampa]||0)+1; }); var PEN = (typeof PT_PEN!=='undefined' ? PT_PEN : null) || {};
    return {n:rs.length, b0:tvMxAvg(rs.map(function(r){ return r.b0; })), b1:tvMxAvg(rs.map(function(r){ return r.b1; })), top:Object.keys(c).sort(function(x, y){ return c[y]-c[x]; }).slice(0, 3).map(function(id){ return {id:id, n:c[id], name:PEN[id] ? PEN[id].n : id}; })}; }
  S.pt = {now:ptStats(per(a30, t, function(r){ return r.g==='pt' && r.b0; })), prev:ptStats(per(b30, b30e, function(r){ return r.g==='pt' && r.b0; }))};
  var cats = {}; list.forEach(function(r){ if(r.cat) cats[r.cat] = (cats[r.cat]||0)+1; });
  S.cats = Object.keys(cats).sort(function(x, y){ return cats[y]-cats[x]; }).slice(0, 5).map(function(c){ return {c:c, n:cats[c]}; });
  /* Valores: distancia entre importancia y cómo los vive */
  S.vals = list.filter(function(r){ return r.g==='val' && r.imp && r.a!=null; }).map(function(r){ return {id:r.val, name:((typeof VAL_IDX!=='undefined' ? VAL_IDX : null)||{})[r.val] ? (typeof VAL_IDX!=='undefined' ? VAL_IDX : null)[r.val].name : r.val, imp:r.imp, a:r.a, gap:r.imp-r.a, rid:r.id}; })
    .sort(function(x, y){ return y.gap-x.gap; });
  /* Perdón */
  S.pdm = list.filter(function(r){ return r.g==='pdm' && r.i0!=null; }).map(function(r){ return {i0:r.i0, i1:r.i1, rid:r.id}; });
  /* Sueño y entrenamiento */
  var hab = list.filter(function(r){ return r.g==='hab'; });
  S.sleepNow = tvMxAvg(hab.filter(function(r){ return r.d>=a30; }).map(function(r){ return r.h; }));
  S.sleepPrev = tvMxAvg(hab.filter(function(r){ return r.d>=b30 && r.d<a30; }).map(function(r){ return r.h; }));
  var wos = state.fisicoEntrenamientos || [];
  S.woNow = wos.filter(function(e){ return e.date>=addDaysISO(t, -27) && e.date<=t; }).length/4;
  S.woPrev = wos.filter(function(e){ return e.date>=addDaysISO(t, -55) && e.date<addDaysISO(t, -27); }).length/4;
  var med = (state.fisicoMedidas||[]).filter(function(m){ return m.date && +m.weight; }).slice().sort(function(x, y){ return x.date<y.date ? -1 : 1; });
  S.weight = med.length ? {first:+med[0].weight, firstD:med[0].date, last:+med[med.length-1].weight, lastD:med[med.length-1].date, n:med.length, pts:med.map(function(m){ return {d:m.date, v:+m.weight}; })} : null;
  /* Gratitud y diario */
  S.grNow = tvMxAvg(per(a30, t, function(r){ return r.g==='gr' && r.s; }).map(function(r){ return r.s; }));
  S.grExp = (function(){ var rs = per(a30, t, function(r){ return r.g==='gr' && r.e; }); return rs.length ? rs.filter(function(r){ return r.e>=3; }).length/rs.length : null; })();
  S.diario = {now:per(a30, t, function(r){ return r.g==='diario'; }).length, prev:per(b30, b30e, function(r){ return r.g==='diario'; }).length};
  S.total = list.length; S.textos = list.filter(function(r){ return r.txt; }).length;
  var ds = list.map(function(r){ return r.d; }).filter(Boolean).sort(); S.first = ds[0] || null; S.last = ds[ds.length-1] || null;
  return S;
}
function tvMxStatsText(S){
  var L = [], f = function(x, d){ return x==null ? '—' : tvNum(x, d==null ? 1 : d); };
  L.push('Registros leídos: '+S.total+' ('+S.textos+' escritos por la persona). Desde '+(S.first||'—')+' hasta '+(S.last||'—')+'.');
  L.push('Días activos por semana (últimas 12 semanas, de la más antigua a la actual): '+S.weeks.map(function(w){ return w.n; }).join(', ')+'.');
  var en = S.emo.now, ep = S.emo.prev;
  if(en.n || ep.n) L.push('Emociones: '+en.n+' registros en los últimos 30 días (antes: '+ep.n+'). Más frecuentes ahora: '+(en.top.map(function(x){ return x.name+' '+x.n; }).join(', ') || '—')+
    '. Intensidad media de las emociones difíciles (1-5): ahora '+f(en.negI)+', antes '+f(ep.negI)+'. Parte de emociones difíciles: ahora '+(en.negShare==null ? '—' : Math.round(en.negShare*100)+' %')+', antes '+(ep.negShare==null ? '—' : Math.round(ep.negShare*100)+' %')+'.');
  var pn = S.pt.now, pv = S.pt.prev;
  if(pn.n || pv.n) L.push('Pensamientos trabajados: '+pn.n+' en 30 días (antes '+pv.n+'). Cuánto se los cree (1-5) al principio → después: ahora '+f(pn.b0)+' → '+f(pn.b1)+'; antes '+f(pv.b0)+' → '+f(pv.b1)+'. Trampas más repetidas: '+(pn.top.map(function(x){ return x.name+' '+x.n; }).join(', ') || '—')+'.');
  if(S.cats.length) L.push('Categorías de sus pensamientos registrados: '+S.cats.map(function(c){ return c.c+' '+c.n; }).join(', ')+'.');
  if(S.vals.length) L.push('Valores (importancia → cómo los vive): '+S.vals.slice(0, 10).map(function(v){ return v.name+' '+v.imp+'→'+f(v.a)+' [' + v.rid + ']'; }).join('; ')+'.');
  if(S.pdm.length) L.push('Perdones: '+S.pdm.map(function(p){ return p.i0+'→'+p.i1+' ['+p.rid+']'; }).join(', ')+' (cuánto le pesan, de 0 a 10, al registrarlos → ahora).');
  if(S.sleepNow!=null || S.sleepPrev!=null) L.push('Sueño: '+f(S.sleepNow)+' h de media en 30 días (antes '+f(S.sleepPrev)+' h).');
  L.push('Entrenamientos por semana: '+f(S.woNow)+' en las últimas 4 semanas (antes '+f(S.woPrev)+').');
  if(S.weight) L.push('Peso: '+f(S.weight.first)+' kg el '+S.weight.firstD+' → '+f(S.weight.last)+' kg el '+S.weight.lastD+' ('+S.weight.n+' medidas).');
  if(S.grNow!=null) L.push('Gratitud: la siente '+f(S.grNow)+'/5 de media y la expresa en el '+(S.grExp==null ? '—' : Math.round(S.grExp*100)+' %')+' de los registros.');
  L.push('Notas en Mi diario: '+S.diario.now+' en 30 días (antes '+S.diario.prev+').');
  return L.join('\n');
}

/* ---------- 3. Señales automáticas (sin IA): reglas claras sobre los datos ---------- */
function tvMxSignals(){
  var C = tvMxRecords(), ck = TVMX.sig+'|'+JSON.stringify(tvMxMem().excl);
  if(TVMX.sigC && TVMX.sigK===ck) return TVMX.sigC;
  var list = tvMxIncluded(C.list), S = tvMxStats(list), out = [];
  function ids(rs, n){ return rs.slice(0, n||4).map(function(r){ return r.id; }); }
  /* Lo declaras, pero no lo vives */
  S.vals.filter(function(v){ return v.imp>=8 && v.gap>=3; }).slice(0, 3).forEach(function(v){
    out.push({key:'gap:'+v.id, tipo:'contra', titulo:'«'+v.name+'»: lo declaras, pero no lo vives', dice:'Le das un '+v.imp+' de 10 de importancia.', hace:'Cómo lo vives está en '+tvNum(v.a, 1)+' de 10.', texto:'Hay '+tvNum(v.gap, 1)+' puntos entre lo que dices que te importa y lo que haces.', ev:[v.rid], conf:'alta'});
  });
  S.vals.filter(function(v){ return v.imp>=8 && v.gap<=1; }).slice(0, 2).forEach(function(v){
    out.push({key:'ok:'+v.id, tipo:'avance', titulo:'Vives «'+v.name+'» con coherencia', texto:'Le das un '+v.imp+' y lo vives en '+tvNum(v.a, 1)+'.', ev:[v.rid], conf:'alta'});
  });
  /* Emoción dominante */
  var en = S.emo.now;
  if(en.n>=4 && en.top.length && en.top[0].n>=3){
    var top = en.top[0], rs = list.filter(function(r){ return r.g==='emo' && r.emo===top.id && r.d>=addDaysISO(todayISO(), -29); });
    out.push({key:'emo:'+top.id, tipo:top.neg ? 'patron' : 'avance', titulo:'La emoción que más registras es '+tvMxLow(top.name), texto:top.n+' de tus '+en.n+' registros de emociones de los últimos 30 días.'+(top.neg && en.negI!=null ? ' Las emociones difíciles te llegan con una intensidad media de '+tvNum(en.negI, 1)+' sobre 5.' : ''), ev:ids(rs), conf:en.n>=8 ? 'alta' : 'media'});
  }
  if(S.emo.now.negI!=null && S.emo.prev.negI!=null && Math.abs(S.emo.now.negI - S.emo.prev.negI)>=0.5){
    var down = S.emo.now.negI < S.emo.prev.negI;
    out.push({key:'emoi', tipo:down ? 'avance' : 'patron', titulo:down ? 'Tus emociones difíciles pesan menos que hace un mes' : 'Tus emociones difíciles pesan más que hace un mes', texto:'Intensidad media: '+tvNum(S.emo.prev.negI, 1)+' → '+tvNum(S.emo.now.negI, 1)+' sobre 5.', ev:ids(list.filter(function(r){ return r.g==='emo' && r.neg; })), conf:'media'});
  }
  /* Pensamientos: trampa que se repite y cómo baja la creencia */
  var pn = S.pt.now;
  if(pn.top.length && pn.top[0].n>=3){ var tr = pn.top[0];
    out.push({key:'pt:'+tr.id, tipo:'patron', titulo:'Te repites una trampa: '+tvMxLow(tr.name), texto:'Aparece en '+tr.n+' de tus pensamientos de los últimos 30 días.', ev:ids(list.filter(function(r){ return r.g==='pt' && r.trampa===tr.id; })), conf:'media'}); }
  if(pn.n>=3 && pn.b0!=null && pn.b1!=null && pn.b0 - pn.b1 >= 0.8)
    out.push({key:'ptb', tipo:'avance', titulo:'Cuando trabajas un pensamiento, te lo crees menos', texto:'De media pasas de '+tvNum(pn.b0, 1)+' a '+tvNum(pn.b1, 1)+' sobre 5.', ev:ids(list.filter(function(r){ return r.g==='pt' && r.b0; })), conf:'media'});
  if(S.cats.length && S.cats[0].n>=3 && /miedo|insegur|escasez|fracaso|rechazo/i.test(S.cats[0].c))
    out.push({key:'cat:'+S.cats[0].c, tipo:'patron', titulo:'Un tema vuelve una y otra vez: '+tvMxLow(S.cats[0].c), texto:S.cats[0].n+' pensamientos registrados con este tema. Es una pista que merece mirarse, no una conclusión.', ev:ids(list.filter(function(r){ return r.cat===S.cats[0].c; })), conf:'media'});
  /* Perdón que no baja */
  list.filter(function(r){ return r.g==='pdm' && r.i0!=null && r.i1!=null && r.i1>=r.i0 && r.i0>=6; }).slice(0, 1).forEach(function(r){
    out.push({key:'pdm:'+r.id, tipo:'patron', titulo:'Un perdón sigue pesando igual', texto:'Le pesaba '+r.i0+' y ahora '+r.i1+' de 10.', ev:[r.id], conf:'media'}); });
  /* Constancia */
  var wk = S.weeks, last2 = wk[11].n + wk[10].n, prev2 = wk[9].n + wk[8].n;
  if(last2 + prev2 >= 4 && Math.abs(last2 - prev2) >= 3)
    out.push({key:'act', tipo:last2>prev2 ? 'avance' : 'patron', titulo:last2>prev2 ? 'Estás más constante que hace dos semanas' : 'Has bajado tu constancia', texto:'Días activos en las dos últimas semanas: '+last2+' (antes '+prev2+').', ev:[], conf:'alta'});
  /* Sueño */
  if(S.sleepNow!=null && S.sleepNow<6.5)
    out.push({key:'sleep', tipo:'patron', titulo:'Duermes menos de lo que necesitas', texto:'Tu media de los últimos 30 días es de '+tvNum(S.sleepNow, 1)+' horas.', ev:ids(list.filter(function(r){ return r.g==='hab' && r.h!=null && r.h<6.5; })), conf:'media'});
  /* Gratitud que no se expresa */
  if(S.grNow!=null && S.grNow>=3.5 && S.grExp!=null && S.grExp<0.3)
    out.push({key:'grexp', tipo:'contra', titulo:'Sientes gratitud, pero casi nunca la expresas', dice:'La sientes '+tvNum(S.grNow, 1)+' sobre 5.', hace:'La expresas en el '+Math.round(S.grExp*100)+' % de tus registros.', texto:'Expresarla es lo que más efecto tiene.', ev:ids(list.filter(function(r){ return r.g==='gr' && r.e && r.e<3; })), conf:'media'});
  /* Diario: preocupaciones que se repiten */
  var worry = list.filter(function(r){ return r.g==='diario' && /miedo|preocup|ansied|no puedo|fracas|culpa|agobi|estr[eé]s|insegur/i.test(r.t); });
  if(worry.length>=3)
    out.push({key:'worry', tipo:'patron', titulo:'La preocupación aparece a menudo en tu diario', texto:'En '+worry.length+' de tus notas hablas de miedo, culpa, agobio o preocupación.', ev:ids(worry), conf:'media'});
  /* Propósito: lo que haces te acerca o no */
  var ppr = list.filter(function(r){ return r.g==='pp' && r.a; });
  if(ppr.length>=4){ var pa = tvMxAvg(ppr.map(function(r){ return r.a; }));
    if(pa<=2.5) out.push({key:'pp', tipo:'contra', titulo:'Lo que haces apenas te acerca a la vida que quieres', dice:'Tienes claro hacia dónde quieres ir.', hace:'Tus acciones te acercan '+tvNum(pa, 1)+' sobre 5 de media.', texto:'', ev:ids(ppr), conf:'media'}); }
  TVMX.sigC = out; TVMX.sigK = ck;
  return out;
}

/* ---------- 4. Memoria del motor: config/motor ---------- */
var TVMX_MAX_FOTOS = 12, TVMX_MAX_CHAT = 40, TVMX_MAX_SAVED = 30;
function tvMxMem(){
  var m = state.tvMotor = state.tvMotor || {};
  if(!Array.isArray(m.fotos)) m.fotos = [];      // fotografías (análisis completos)
  if(!Array.isArray(m.chat)) m.chat = [];        // conversación con el espejo
  if(!Array.isArray(m.saved)) m.saved = [];      // respuestas guardadas en «Mi evolución»
  if(!Array.isArray(m.notas)) m.notas = [];      // correcciones de la persona
  if(!m.fb || typeof m.fb!=='object') m.fb = {};  // respuestas a contradicciones y señales
  if(!m.plan || typeof m.plan!=='object') m.plan = {};
  if(!m.excl || typeof m.excl!=='object') m.excl = {};
  return m;
}
function tvMxSave(){
  var m = tvMxMem(); m.updatedAt = nowISO(); state.tvMotorLocalAt = Date.now();
  if(state.db) uDoc("config/motor").set(JSON.parse(JSON.stringify(m))).catch(function(e){ console.error("motor write failed", e); });
}
function tvMxLatest(){ return tvMxMem().fotos[0] || null; }
function tvMxName(){ try{ return tvCoachFirstName() || 'la persona'; }catch(e){ return 'la persona'; } }

/* Destinos de The Value a los que puede llevar una recomendación */
var TVMX_DEST = {
  "diario:emociones":"Emociones (Tareas diarias)", "diario:creencias":"Creencias (Tareas diarias)", "diario:valores":"Valores (Tareas diarias)",
  "diario:perdon":"Perdón (Tareas diarias)", "diario:gratitud":"Gratitud (Tareas diarias)", "diario:abundancia":"Abundancia (Tareas diarias)",
  "diario:visualizacion":"Visualización (Tareas diarias)", "diario:mapaVida":"Mapa de tu vida", "diario:capacidades":"Capacidades (Tareas diarias)",
  "journal":"Mi diario", "meditaciones":"Meditaciones", "retos":"Retos", "cuerpo:fisico":"Físico", "cuerpo:ejercicios":"Ejercicios",
  "cuerpo:alimentacion":"Nutrición", "cuerpo:sueno":"Sueño", "icp:creencias":"Curso de Creencias", "icp:valores":"Curso de Valores",
  "icp:perdonIcp":"Curso de Perdón", "icp:emocionesIcp":"Curso de Emociones", "icp:proposito":"Curso de Propósito", "icp:principios":"Curso de Nivel de conciencia",
  "icp:mapaVida":"Curso Mapa de tu vida", "icp:capacidades":"Curso de Capacidades", "icp:gratitudIcp":"Curso de Gratitud", "icp:abundanciaIcp":"Curso de Abundancia",
  "icp:visualizacionIcp":"Curso de Visualización"
};
var TVMX_RISK = /suicid|quitarme la vida|matarme|me quiero morir|quiero morir|no quiero (seguir )?vivir|acabar con (todo|mi vida)|hacerme da[ñn]o|autolesi|cortarme|desaparecer para siempre|mejor (estar )?muert|no vale la pena (vivir|seguir)/i;

/* ---------- 5. Qué se envía a la IA ---------- */
function tvMxLine(r){ return '['+r.id+'] '+(r.d || 'sin fecha')+' · '+r.m+' · '+r.t; }
/* Elige registros hasta llenar el presupuesto: algunos de los más antiguos de cada módulo (para comparar
   antes y ahora) y después, por turnos entre módulos, de lo más reciente hacia atrás. */
function tvMxPick(list, budget){
  var out = [], used = 0, taken = {}, full = false;
  function take(r){ if(taken[r.id]) return true; var n = tvMxLine(r).length+1; if(used+n > budget){ full = true; return false; } taken[r.id] = 1; out.push(r); used += n; return true; }
  var byM = {}; list.forEach(function(r){ (byM[r.m] = byM[r.m] || []).push(r); });
  var mods = Object.keys(byM).sort(function(a, b){ return byM[b].length-byM[a].length; });
  mods.forEach(function(m){ var a = byM[m], k = Math.min(2, Math.floor(a.length/5)); for(var i=0; i<k && used<budget*0.15; i++) take(a[a.length-1-i]); });
  var ptr = {}; mods.forEach(function(m){ ptr[m] = 0; });
  var moved = true;
  while(moved && !full){
    moved = false;
    for(var j=0; j<mods.length && !full; j++){
      var m = mods[j], a = byM[m];
      while(ptr[m]<a.length && taken[a[ptr[m]].id]) ptr[m]++;
      if(ptr[m]<a.length && take(a[ptr[m]])){ ptr[m]++; moved = true; }
    }
  }
  out.sort(function(a, b){ return a.d<b.d ? 1 : a.d>b.d ? -1 : 0; });
  return out;
}
function tvMxRules(){
  var n = tvMxName();
  return 'Eres el espejo de The Value: un equipo de expertos en comportamiento humano, emociones, hábitos, creencias y crecimiento personal. '+
    'Analizas los registros reales que '+n+' ha guardado en la app para ayudarle a ver quién está siendo de verdad, con pruebas.\n'+
    'Reglas:\n'+
    '1. Usa solo los registros y cifras de abajo. No inventes datos, fechas, personas ni hechos.\n'+
    '2. Cada afirmación importante lleva su evidencia: cita los códigos de los registros entre corchetes, por ejemplo [k3f9a]. Usa solo códigos que aparezcan abajo.\n'+
    '3. No saques conclusiones de un único registro aislado: si solo hay uno, preséntalo como una pista.\n'+
    '4. Distingue lo que la persona dice, los patrones que se repiten en sus registros y tus hipótesis. Di cuándo falta información.\n'+
    '5. Los miedos, creencias y rasgos de personalidad son hipótesis para explorar, nunca diagnósticos. No uses etiquetas clínicas.\n'+
    '6. Una contradicción solo existe si los registros la muestran. Distingue entre contradicción real, cambio legítimo de opinión y circunstancia externa. Poca actividad no es falta de compromiso si no conoces el contexto.\n'+
    '7. Sé honesto, directo y respetuoso. No des la razón por darla ni uses mensajes motivacionales vacíos. Si hay pruebas suficientes, cuestiona.\n'+
    '8. Si algo sugiere riesgo para su vida o su integridad, responde con calma y cariño y anímale a hablar hoy con alguien de confianza o con una línea de ayuda (Colombia: 106; España: 024; emergencias: 123 en Colombia y 112 en España). No sustituyes a un profesional.\n'+
    '9. Habla de tú, en español, con frases cortas y claras.\n'+
    '10. Respeta las correcciones de la persona: si dijo que una interpretación no es cierta, no la repitas.';
}
function tvMxCorrections(){
  var m = tvMxMem(), L = [];
  m.notas.slice(-12).forEach(function(x){ L.push('- '+tvMxDay(x.at)+' · Sobre «'+tvMxTxt(x.item, 140)+'»: '+(x.nota ? '«'+tvMxTxt(x.nota, 240)+'»' : 'dice que no es así')); });
  var FB = {si:'dice que es cierto', cambio:'dice que cambió de opinión', externa:'dice que hay una circunstancia externa', no:'dice que no es así'};
  Object.keys(m.fb).slice(-12).forEach(function(k){ var x = m.fb[k]; if(x && x.v) L.push('- '+tvMxDay(x.at)+' · Sobre «'+tvMxTxt(x.titulo || k, 140)+'»: '+(FB[x.v] || x.v)+(x.nota ? ' («'+tvMxTxt(x.nota, 200)+'»)' : '')); });
  return L.length ? 'Correcciones y respuestas de la persona (respétalas):\n'+L.join('\n') : '';
}
function tvMxPrevText(){
  var f = tvMxLatest(); if(!f || !f.data) return '';
  var d = f.data, L = ['Fotografía anterior ('+tvMxDay(f.at)+'): «'+(d.titular||'')+'». '+(d.resumen||'')];
  if(d.estado) ['piensa','siente','preocupa','evita'].forEach(function(k){ if(d.estado[k]) L.push('- '+k+': '+tvMxTxt(d.estado[k], 220)); });
  (d.prioridades||[]).forEach(function(p, i){ L.push('- prioridad '+(i+1)+': '+p.titulo); });
  return L.join('\n');
}
/* Bloques de contexto (instrucciones, cifras y registros). En el servidor cada mensaje admite hasta
   40.000 caracteres: se trocea y el servidor los une en un solo turno. */
function tvMxContext(list, budget){
  var picked = tvMxPick(list, budget), S = tvMxStats(list), mods = tvMxModules(picked);
  var head = tvMxRules()+'\n\nHoy es '+todayISO()+'. Día '+clamp(dayNumberFor(todayISO()), 0, TOTAL_DAYS)+' de '+TOTAL_DAYS+' en The Value.\n'+
    'Módulos con registros: '+mods.map(function(x){ return x.m+' ('+x.n+')'; }).join(', ')+'.\n\n== Cifras ==\n'+tvMxStatsText(S);
  var cor = tvMxCorrections(); if(cor) head += '\n\n'+cor;
  var prev = tvMxPrevText(); if(prev) head += '\n\n'+prev;
  var lines = picked.map(tvMxLine), chunks = [], cur = head+'\n\n== Registros (de más reciente a más antiguo) ==\n';
  lines.forEach(function(l){ if(cur.length + l.length + 1 > 38000){ chunks.push(cur); cur = '(continúan los registros)\n'; } cur += l+'\n'; });
  chunks.push(cur);
  return {chunks:chunks, picked:picked, stats:S};
}
function tvMxPack(chunks, tail){
  /* Con el servidor, varios mensajes seguidos del usuario (se unen allí). Con Claude, uno solo. */
  if(TV_API && TV_API.active) return chunks.map(function(c){ return {role:'user', content:c}; }).concat(tail);
  var all = chunks.join('\n'), out = [{role:'user', content:all}];
  tail.forEach(function(m){ var last = out[out.length-1]; if(last.role===m.role) last.content += '\n\n'+m.content; else out.push({role:m.role, content:m.content}); });
  return out;
}
function tvMxOpts(maxTok){ return (TV_API && TV_API.active) ? {cache:false, max_tokens:maxTok} : {cache:false}; }

/* ---------- 6. Respuestas: JSON robusto y normalización ---------- */
function tvMxParseJSON(text){
  if(!text) return null;
  var s = String(text).trim().replace(/^```(?:json)?\s*/i, '').replace(/\s*```\s*$/, '');
  var a = s.indexOf('{'); if(a<0) return null; s = s.slice(a);
  try{ return JSON.parse(s.slice(0, s.lastIndexOf('}')+1)); }catch(e){}
  /* Respuesta cortada: se cierran comillas, listas y objetos abiertos */
  var st = [], inS = false, esc = false, out = '';
  for(var i=0; i<s.length; i++){
    var ch = s[i]; out += ch;
    if(inS){ if(esc) esc = false; else if(ch==='\\') esc = true; else if(ch==='"') inS = false; continue; }
    if(ch==='"') inS = true; else if(ch==='{') st.push('}'); else if(ch==='[') st.push(']'); else if(ch==='}' || ch===']') st.pop();
  }
  if(inS) out += '"';
  out = out.replace(/[,:]\s*$/, '').replace(/,\s*"[^"]*"\s*$/, '').replace(/\{\s*"[^"]*"\s*$/, '{');
  while(st.length) out += st.pop();
  try{ return JSON.parse(out.replace(/,\s*([}\]])/g, '$1')); }catch(e){ return null; }
}
var TVMX_AREAS = ["Personalidad y tendencias","Patrones de pensamiento","Comportamientos habituales","Motivaciones","Desencadenantes emocionales","Hábitos","Compromiso con sus objetivos","Coherencia entre lo que piensa, siente y hace","Autoconocimiento"];
function tvMxNorm(o, byId){
  function s(v, n){ return typeof v==='string' ? tvMxTxt(v, n||420) : (typeof v==='number' ? String(v) : ''); }
  function ev(v){ var seen = {}; return (Array.isArray(v) ? v : []).map(function(x){ return String(x||'').replace(/[\[\]\s]/g, ''); }).filter(function(x){ if(!byId[x] || seen[x]) return false; seen[x] = 1; return true; }).slice(0, 6); }
  function conf(v){ v = String(v||'').toLowerCase(); return ['baja','media','alta'].indexOf(v)>=0 ? v : 'media'; }
  function arr(v, n, f){ return (Array.isArray(v) ? v : []).slice(0, n).map(function(x){ return x && typeof x==='object' ? f(x) : (typeof x==='string' ? f({texto:x}) : null); }).filter(Boolean); }
  var e = o.estado && typeof o.estado==='object' ? o.estado : {};
  var d = {
    titular:s(o.titular, 140), resumen:s(o.resumen, 900), confianza:conf(o.confianza), apoyo:o.apoyo===true,
    estado:{piensa:s(e.piensa, 360), siente:s(e.siente, 360), preocupa:s(e.preocupa, 360), consigue:s(e.consigue, 360), evita:s(e.evita, 360), necesita:s(e.necesita, 360)},
    perfil:arr(o.perfil, 9, function(x){ var t = s(x.texto, 420); if(!t) return null; var tipo = ['dicho','patron','hipotesis','falta'].indexOf(x.tipo)>=0 ? x.tipo : 'hipotesis';
      return {area:TVMX_AREAS.indexOf(x.area)>=0 ? x.area : (s(x.area, 60) || 'Personalidad y tendencias'), texto:t, tipo:tipo, confianza:conf(x.confianza), ev:ev(x.ev)}; }),
    fortalezas:arr(o.fortalezas, 4, function(x){ var t = s(x.texto, 300); return t ? {texto:t, ev:ev(x.ev)} : null; }),
    mejora:arr(o.areas_mejora || o.mejora, 3, function(x){ var t = s(x.texto, 300); return t ? {texto:t, ev:ev(x.ev)} : null; }),
    contradicciones:arr(o.contradicciones, 4, function(x){ var t = s(x.titulo, 160); if(!t) return null; return {titulo:t, dice:s(x.dice, 320), hace:s(x.hace, 320), tipo:x.tipo==='clara' ? 'clara' : 'posible', pregunta:s(x.pregunta, 320), ev:ev(x.ev), confianza:conf(x.confianza)}; }),
    miedos:arr(o.miedos, 3, function(x){ var t = s(x.nombre, 80); if(!t) return null; return {nombre:t, patron:s(x.patron, 320), situaciones:s(x.situaciones, 240), frecuencia:s(x.frecuencia, 200), emociones:s(x.emociones, 200), consecuencias:s(x.consecuencias, 260), pregunta:s(x.pregunta, 260), ejercicio:s(x.ejercicio, 260), ev:ev(x.ev), confianza:conf(x.confianza)}; }),
    creencias:arr(o.creencias, 3, function(x){ var t = s(x.texto, 200); return t ? {texto:t, efecto:s(x.efecto, 280), ev:ev(x.ev), confianza:conf(x.confianza)} : null; }),
    cambios:arr(o.cambios, 4, function(x){ var t = s(x.texto, 300); return t ? {texto:t, ev:ev(x.ev)} : null; }),
    prioridades:arr(o.prioridades, 3, function(x){ var t = s(x.titulo, 140); if(!t) return null; var ir = String(x.ir||''); return {titulo:t, por_que:s(x.por_que, 320), resultado:s(x.resultado, 240), actividad:s(x.actividad, 260), ir:TVMX_DEST[ir] ? ir : '', habito:s(x.habito, 200), medida:s(x.medida, 200), ev:ev(x.ev)}; }),
    semana:arr(o.semana, 7, function(x){ var t = s(x.accion, 200); return t ? {dia:s(x.dia, 12), accion:t} : null; }),
    preguntas:(Array.isArray(o.preguntas) ? o.preguntas : []).map(function(x){ return s(x, 240); }).filter(Boolean).slice(0, 4),
    falta:(Array.isArray(o.falta) ? o.falta : []).map(function(x){ return s(typeof x==='object' && x ? (x.texto || '') : x, 240); }).filter(Boolean).slice(0, 4)
  };
  return d;
}
/* Códigos citados en cualquier parte (listas ev y [código] dentro del texto) */
function tvMxCited(obj, byId){
  var out = {};
  (function walk(x){
    if(typeof x==='string'){ x.replace(/\[([0-9a-z]{5})\]/g, function(_, c){ if(byId[c]) out[c] = 1; return _; }); if(byId[x]) out[x] = 1; return; }
    if(Array.isArray(x)) return x.forEach(walk);
    if(x && typeof x==='object') Object.keys(x).forEach(function(k){ walk(x[k]); });
  })(obj);
  return Object.keys(out);
}
function tvMxRefs(codes, byId){ var r = {}; codes.forEach(function(c){ var x = byId[c]; if(x) r[c] = {d:x.d, m:x.m, t:tvMxTxt(x.t, 320)}; }); return r; }

/* ---------- 7. Llamadas a la IA ---------- */
function tvMxRerender(keepScroll){
  var y = window.scrollY;
  if(state.activeTab==="analisis") renderAnalisis(); else if(state.activeTab==="evolucion") renderEvolucion(); else return;
  if(keepScroll) tvScrollNow(y);
}
function tvMxFail(e){
  var code = e && e.code;
  if(code==='not_granted'){ TVMX.noAi = true; return 'La IA no está activada.'; }
  if(code==='rate_limited') return 'Has llegado al límite de consultas por ahora. Prueba dentro de un rato.';
  return (e && e.text) || 'La IA no respondió esta vez. Prueba de nuevo.';
}
function tvMxFotoMessages(list){
  var ctx = tvMxContext(list, 56000), n = tvMxName(), dest = Object.keys(TVMX_DEST).map(function(k){ return '"'+k+'" ('+TVMX_DEST[k]+')'; }).join(', ');
  var task = 'Tarea: haz la fotografía de quién es '+n+' hoy, a partir de todos sus registros. Si hay una fotografía anterior, compara y di qué ha cambiado.\n'+
    'Responde SOLO con un objeto JSON válido, sin texto antes ni después y sin ```. Claves:\n'+
    '{"titular": "frase de 12 palabras como máximo", '+
    '"resumen": "3 o 4 frases: en qué momento está y qué muestran sus registros, con códigos", '+
    '"confianza": "baja" | "media" | "alta" (según cuántos registros hay y cuánto se repiten los patrones), '+
    '"apoyo": true solo si algún registro sugiere riesgo para su vida o su integridad (si no, false), '+
    '"estado": {"piensa": "...", "siente": "...", "preocupa": "...", "consigue": "...", "evita": "...", "necesita": "..."} (una o dos frases cada uno, con códigos; si no hay pruebas, dilo), '+
    '"perfil": [hasta 8 {"area": una de '+JSON.stringify(TVMX_AREAS)+', "texto": "...", "tipo": "dicho" (lo dice la persona) | "patron" (se repite en sus registros) | "hipotesis" (necesita confirmación) | "falta" (no hay información suficiente), "confianza": "baja"|"media"|"alta", "ev": ["código", ...]}], '+
    '"fortalezas": [hasta 4 {"texto": "...", "ev": [...]}], '+
    '"areas_mejora": [hasta 3 {"texto": "...", "ev": [...]}], '+
    '"contradicciones": [hasta 4 {"titulo": "...", "dice": "lo que dice o quiere (con sus palabras si las hay)", "hace": "lo que muestran sus registros", "tipo": "posible" | "clara", "pregunta": "una pregunta honesta y directa", "ev": [...], "confianza": "..."}], '+
    '"miedos": [hasta 3 {"nombre": "p. ej. miedo al fracaso", "patron": "qué se observa", "situaciones": "dónde aparece", "frecuencia": "cuántas veces y desde cuándo", "emociones": "qué emociones lo acompañan", "consecuencias": "qué podría estar provocando", "pregunta": "...", "ejercicio": "qué hacer en The Value para explorarlo", "ev": [...], "confianza": "..."}], '+
    '"creencias": [hasta 3 {"texto": "la creencia, en primera persona", "efecto": "cómo condiciona sus decisiones", "ev": [...], "confianza": "..."}], '+
    '"cambios": [hasta 4 {"texto": "cambio observado respecto a antes, positivo o no", "ev": [...]}], '+
    '"prioridades": [exactamente 3 {"titulo": "...", "por_que": "...", "resultado": "qué se busca", "actividad": "qué hacer en The Value", "ir": uno de ['+dest+'], "habito": "hábito pequeño y concreto", "medida": "cómo se medirá el progreso", "ev": [...]}], '+
    '"semana": [7 {"dia": "Lunes" … "Domingo", "accion": "una acción de 5 a 20 minutos ligada a las prioridades"}], '+
    '"preguntas": [3 preguntas de reflexión], '+
    '"falta": [hasta 4 cosas que todavía no sabes de la persona y qué debería registrar para saberlas]}\n'+
    'Si hay pocos registros, dilo en el resumen, baja la confianza y deja vacías las listas para las que no haya pruebas. Las listas de miedos y creencias son hipótesis: no las rellenes sin evidencias.';
  return {msgs:tvMxPack(ctx.chunks, [{role:'user', content:task}]), ctx:ctx};
}
function tvMxConsentOk(){ return !!(tvMxMem().consent && tvMxMem().consent.ok); }
function tvMxFoto(){
  if(TVMX.busy) return;
  if(!tvMxConsentOk()){ TVMX.askConsent = 'foto'; tvMxRerender(true); return; }
  var C = tvMxRecords(), list = tvMxIncluded(C.list);
  if(list.length<3){ tvToast('Aún hay muy pocos registros. Escribe en tu diario o registra tus emociones unos días y vuelve.', 'err'); return; }
  TVMX.busy = 'foto'; TVMX.err = null; TVMX.busyAt = Date.now(); tvMxRerender(true);
  var P = tvMxFotoMessages(list);
  tvConceptSampler().then(function(sample){
    if(!sample){ TVMX.busy = null; TVMX.noAi = true; tvMxRerender(true); return; }
    Promise.resolve().then(function(){ return sample(P.msgs, tvMxOpts(3600)); }).then(function(res){
      var o = tvMxParseJSON(res && res.text);
      if(!o){ TVMX.busy = null; TVMX.err = 'La IA respondió en un formato que no pude leer. Prueba otra vez.'; tvMxRerender(true); return; }
      var d = tvMxNorm(o, C.byId), m = tvMxMem(), now = new Date(), cited = tvMxCited(d, C.byId);
      var f = {id:'f'+now.getTime().toString(36), at:now.toISOString(), d:todayISO(), n:list.length, leidos:P.ctx.picked.length,
        mods:tvMxModules(P.ctx.picked).slice(0, 12), desde:P.ctx.stats.first, data:d, refs:tvMxRefs(cited, C.byId), src:TV_API && TV_API.active ? 'servidor' : 'claude'};
      m.fotos.unshift(f); if(m.fotos.length>TVMX_MAX_FOTOS) m.fotos = m.fotos.slice(0, TVMX_MAX_FOTOS);
      tvMxSave(); TVMX.busy = null; TVMX.noAi = false; TVMX.fresh = f.id; state.analisisSubtab = 'inicio';
      tvMxRerender(false); window.scrollTo(0, 0);
      tvToast('Tu fotografía está lista', 'ok');
    }).catch(function(e){ TVMX.busy = null; TVMX.err = tvMxFail(e); tvMxRerender(true); });
  });
}
function tvMxAsk(question){
  question = tvMxTxt(question, 1200);
  if(!question || TVMX.busy) return;
  if(!tvMxConsentOk()){ TVMX.askConsent = 'ask'; TVMX.pendingQ = question; tvMxRerender(true); return; }
  var m = tvMxMem(), C = tvMxRecords(), list = tvMxIncluded(C.list);
  if(TVMX_RISK.test(question)) TVMX.risk = true;
  m.chat.push({id:'c'+Date.now().toString(36), role:'user', text:question, at:nowISO()});
  TVMX.busy = 'ask'; TVMX.err = null; TVMX.busyAt = Date.now();
  state.analisisSubtab = 'preguntar'; tvMxRerender(false); tvMxChatScroll();
  var ctx = tvMxContext(list, 40000), n = tvMxName();
  var hist = m.chat.slice(0, -1).filter(function(x){ return !x.error; }).slice(-8).map(function(x){ return {role:x.role==='user' ? 'user' : 'assistant', content:tvMxTxt(x.text, 1600)}; });
  var tail = [{role:'assistant', content:'Entendido. Responderé solo con estos registros y citaré sus códigos.'}].concat(hist).concat([{role:'user', content:
    'Pregunta de '+n+': «'+question+'»\n\nCómo responder:\n'+
    '- Si pide un análisis (qué ves en mí, contradicciones, miedos, evolución, qué trabajar…), usa estas secciones, cada una con su título en negrita (**Título**) y frases cortas: '+
    '**Conclusión principal**, **Lo que muestran tus registros** (con códigos), **Patrones**, **Posibles contradicciones**, **Interpretación** (hipótesis, con su grado de confianza), '+
    '**Qué trabajar**, **Recomendaciones prácticas**, **Preguntas para ti**, **Ejercicios en The Value**. Si una sección no tiene pruebas, dilo en una línea.\n'+
    '- Si comparte algo personal o cómo se siente, no hagas un informe: escucha, relaciónalo con sus registros (con códigos), ofrece perspectiva y termina con una pregunta.\n'+
    '- Usa viñetas con «- » cuando enumeres. Entre 120 y 450 palabras.'}]);
  var msgs = tvMxPack(ctx.chunks, tail);
  tvConceptSampler().then(function(sample){
    if(!sample){ TVMX.busy = null; TVMX.noAi = true; m.chat.pop(); TVMX.pendingQ = question; tvMxRerender(true); return; }
    Promise.resolve().then(function(){ return sample(msgs, tvMxOpts(1600)); }).then(function(res){
      var text = String((res && res.text) || '').trim() || 'No obtuve una respuesta.';
      var cited = tvMxCited(text, C.byId);
      m.chat.push({id:'c'+Date.now().toString(36), role:'assistant', text:text, at:nowISO(), refs:tvMxRefs(cited, C.byId)});
      if(m.chat.length>TVMX_MAX_CHAT) m.chat = m.chat.slice(-TVMX_MAX_CHAT);
      tvMxSave(); TVMX.busy = null; TVMX.noAi = false; tvMxRerender(false); tvMxChatScroll();
    }).catch(function(e){
      m.chat.push({id:'c'+Date.now().toString(36), role:'assistant', text:tvMxFail(e), at:nowISO(), error:true});
      TVMX.busy = null; tvMxRerender(false); tvMxChatScroll();
    });
  });
}
function tvMxChatScroll(){ setTimeout(function(){ var l = document.getElementById('tvmx-chat-end'); if(l) l.scrollIntoView({block:'end', behavior:TV_MOTION.reduce ? 'auto' : 'smooth'}); }, 60); }

/* ---------- 8. Pantalla «Mi análisis» ---------- */
var TVMX_SUBS = [
  {id:"inicio", label:"Tu espejo", icon:"sparkles", t:"Tu espejo"},
  {id:"preguntar", label:"Pregúntale", icon:"message", t:"Pregúntale a tu espejo"},
  {id:"perfil", label:"Mi perfil", icon:"user", t:"Mi perfil"},
  {id:"contradicciones", label:"Contradicciones", icon:"layers", t:"Dónde te contradices"},
  {id:"plan", label:"Mi plan", icon:"target", t:"Mi plan"}
];
var TVMX_SUB_MAP = {resumen:"inicio", concepto:"inicio", informes:"inicio", espejo:"preguntar"};
var TVMX_EVOL_MAP = {dashboard:"panel", variables:"variables", dimensiones:"dimensiones", comparar:"comparar"};
/* El menú lateral y la tabla de acceso por planes leen estas listas: se actualizan en su sitio */
ANALISIS_SUBTABS.length = 0;
TVMX_SUBS.forEach(function(s){ ANALISIS_SUBTABS.push({id:s.id, label:s.label}); ANALISIS_SUBTAB_ICON[s.id] = s.icon; ANALISIS_SUBTAB_TITLE[s.id] = [s.t, ""]; });
if(state.analisisSubtab && TVMX_SUB_MAP[state.analisisSubtab]) state.analisisSubtab = TVMX_SUB_MAP[state.analisisSubtab];

var TVMX_MOD_ICON = {"Mi diario":"edit", "Emociones":"activity", "Pensamientos":"brain", "Creencias":"bolt", "Gratitud":"heart", "Abundancia":"sparkles",
  "Visualización":"image", "Propósito":"compass", "Capacidades":"star", "Valores":"shield", "Perdón":"leaf", "Hábitos":"moon", "Cuerpo":"dumbbell", "Conversación con el coach":"message"};
var TVMX_MOD_GO = {"Mi diario":"journal", "Emociones":"diario:emociones", "Pensamientos":"diario:creencias", "Creencias":"diario:creencias", "Gratitud":"diario:gratitud",
  "Abundancia":"diario:abundancia", "Visualización":"diario:visualizacion", "Propósito":"icp:proposito", "Capacidades":"diario:capacidades", "Valores":"diario:valores",
  "Perdón":"diario:perdon", "Hábitos":"cuerpo:sueno", "Cuerpo":"cuerpo:fisico", "Mapa de tu vida":"diario:mapaVida"};
var TVMX_QUICK = ["¿Qué ves en mí?", "¿Dónde me contradigo?", "¿En qué me estoy mintiendo a mí mismo?", "¿Cuáles son mis principales miedos?",
  "¿Qué patrones negativos estoy repitiendo?", "¿Qué cosas digo que quiero pero no estoy haciendo?", "¿Qué emociones están dominando mi vida?",
  "¿Qué debería trabajar primero?", "¿Qué cambios positivos has visto en mí?", "¿Estoy siendo coherente con mis valores?", "¿Qué estoy evitando afrontar?",
  "¿Cuáles son mis mayores fortalezas?", "Analiza cómo he evolucionado en los últimos tres meses", "¿Qué debería dejar de hacer?", "¿Qué debería empezar a hacer?"];
var TVMX_CONF = {baja:"Confianza baja", media:"Confianza media", alta:"Confianza alta"};
var TVMX_TIPO = {dicho:"Lo dices tú", patron:"Patrón en tus registros", hipotesis:"Hipótesis", falta:"Falta información"};

function tvMxShortDate(d){ return d ? tvShortDate(d) : 'sin fecha'; }
function tvMxRef(code, refs){ var C = tvMxRecords(); return C.byId[code] || (refs && refs[code]) || null; }
function tvMxEvHTML(codes, refs){
  var out = (codes||[]).map(function(c){ var r = tvMxRef(c, refs); if(!r) return '';
    return '<button type="button" class="tvmx-ev" data-mx-ev="'+c+'" title="'+esc(r.m+' · '+(r.d ? fmtDateLong(r.d) : 'sin fecha'))+'">'+iconSVG(TVMX_MOD_ICON[r.m] || 'book', 12)+'<span>'+esc(tvMxShortDate(r.d))+'</span></button>'; }).join('');
  return out ? '<span class="tvmx-evs" aria-label="Registros en los que se basa">'+out+'</span>' : '';
}
/* Texto de la IA: **títulos**, viñetas y códigos [abc12] convertidos en pruebas que se pueden abrir */
function tvMxRich(text, refs, opts){
  opts = opts || {};
  var t = esc(String(text||'')).replace(/\r/g, '');
  function inline(s){
    return s.replace(/\*\*(.+?)\*\*/g, '<b>$1</b>').replace(/\s*\[([0-9a-z]{5})\](?:\s*,?\s*\[([0-9a-z]{5})\])*/g, function(all){
      var codes = (all.match(/[0-9a-z]{5}/g) || []);
      var h = codes.map(function(c){ var r = tvMxRef(c, refs); if(!r) return '';
        return '<button type="button" class="tvmx-ev" data-mx-ev="'+c+'" title="'+esc(r.m+' · '+(r.d ? fmtDateLong(r.d) : 'sin fecha'))+'">'+iconSVG(TVMX_MOD_ICON[r.m] || 'book', 12)+'<span>'+esc(tvMxShortDate(r.d))+'</span></button>'; }).join('');
      return h ? ' '+h : '';
    });
  }
  if(opts.inline) return inline(t);
  var html = '', list = false;
  t.split('\n').forEach(function(line){
    var l = line.trim();
    if(!l){ if(list){ html += '</ul>'; list = false; } return; }
    var h = /^(?:#{1,4}\s*)?\*\*([^*]{2,80})\*\*:?$/.exec(l) || /^#{1,4}\s+(.{2,80})$/.exec(l);
    if(h){ if(list){ html += '</ul>'; list = false; } html += '<h4 class="tvmx-h">'+h[1]+'</h4>'; return; }
    var li = /^(?:[-•*]|\d+[.)])\s+(.*)$/.exec(l);
    if(li){ if(!list){ html += '<ul>'; list = true; } html += '<li>'+inline(li[1])+'</li>'; return; }
    if(list){ html += '</ul>'; list = false; }
    html += '<p>'+inline(l)+'</p>';
  });
  if(list) html += '</ul>';
  return html;
}
function tvMxSupportHTML(){
  return '<section class="card tvmx-support" role="note">'+iconSVG('heart', 20)+'<div><b>Si estás pasando por un momento muy difícil, no lo lleves solo.</b>'+
    '<p>Habla hoy con alguien de confianza o llama a una línea de ayuda: en Colombia, <b>106</b> (24 horas); en España, <b>024</b> (24 horas). Si hay peligro inmediato: <b>123</b> en Colombia o <b>112</b> en España.</p></div></section>';
}
function tvMxNavHTML(sub){
  var C = tvMxRecords(), f = tvMxLatest(), nc = (f ? f.data.contradicciones.length : 0) + tvMxSignals().filter(function(s){ return s.tipo==='contra'; }).length;
  return '<nav class="tvmx-nav" aria-label="Secciones de Mi análisis">'+TVMX_SUBS.map(function(s){
    var on = s.id===sub, badge = s.id==='contradicciones' && nc ? '<em>'+nc+'</em>' : '';
    return '<button type="button" class="tvmx-tab'+(on ? ' is-on' : '')+'" data-mx-go="'+s.id+'" aria-current="'+(on ? 'page' : 'false')+'">'+iconSVG(s.icon, 15)+'<span>'+esc(s.label)+'</span>'+badge+'</button>';
  }).join('')+'</nav>';
}
function tvMxHeroHTML(list){
  var f = tvMxLatest(), mods = tvMxModules(list), n = list.length, k = Math.min(12, mods.length);
  var orbit = mods.slice(0, 12).map(function(x, i){ return '<i style="--k:'+i+';--n:'+k+'" title="'+esc(x.m+': '+x.n)+'">'+iconSVG(TVMX_MOD_ICON[x.m] || 'book', 13)+'</i>'; }).join('');
  return '<section class="tvmx-hero">'+
    '<div class="tvmx-hero-txt"><span class="tvmx-kick">'+iconSVG('sparkles', 14)+'<span>Mi análisis</span></span>'+
      '<h1>La verdad frente al espejo</h1>'+
      '<p>Leo lo que registras en todos tus módulos y te muestro, con pruebas, quién estás siendo, dónde te contradices y qué te conviene trabajar.</p>'+
      '<div class="tvmx-hero-acts">'+(f ? '<button type="button" class="btn primary" data-mx-foto>'+iconSVG('refresh', 15)+'<span>Actualizar mi fotografía</span></button>'
        : '<button type="button" class="btn primary" data-mx-foto>'+iconSVG('sparkles', 15)+'<span>Hacer mi análisis inicial</span></button>')+
      '<button type="button" class="btn tvmx-glass" data-mx-go="preguntar">'+iconSVG('message', 15)+'<span>Pregúntale algo</span></button></div>'+
      '<p class="tvmx-hero-meta">'+(f ? 'Última fotografía: '+esc(fmtDateLong(f.d))+' · leí '+f.n+' registros' : esc(n+' registros de '+mods.length+' módulos listos para leer'))+'</p>'+
    '</div>'+
    '<div class="tvmx-mirror" aria-hidden="true"><span class="tvmx-ring r1"></span><span class="tvmx-ring r2"></span><span class="tvmx-ring r3"></span>'+
      '<div class="tvmx-orbit">'+orbit+'</div><div class="tvmx-core"><b class="tv-kpi-value">'+n+'</b><span>registros</span></div></div>'+
  '</section>';
}
function tvMxBusyHTML(kind){
  var C = tvMxRecords(), list = tvMxIncluded(C.list), mods = tvMxModules(list).slice(0, 6);
  return '<section class="card tvmx-busy" role="status" aria-live="polite"><div class="tvmx-scan" aria-hidden="true"><i></i><i></i><i></i></div><div>'+
    '<b>'+(kind==='foto' ? 'Estoy leyendo tus registros' : 'Pensando tu respuesta')+'</b>'+
    '<p class="sub">'+esc(list.length+' registros: '+mods.map(function(x){ return x.m; }).join(', ')+'…')+' Puede tardar hasta un minuto.</p>'+
    '<div class="tvmx-bar"><i></i></div></div></section>';
}
function tvMxConsentHTML(list){
  var mods = tvMxModules(tvMxRecords().list), ex = tvMxMem().excl;
  return '<section class="card tvmx-consent"><span class="tvmx-ic">'+iconSVG('lock', 18)+'</span><div><h3>Antes de leerte</h3>'+
    '<p>Para analizarte, la IA lee lo que has registrado en The Value: tu diario, tus emociones, pensamientos, valores, perdones, hábitos y lo que escribes en los cursos. Lo usa solo para responderte y el resultado se guarda en tu cuenta.</p>'+
    '<p class="sub">Es una lectura orientativa, no un diagnóstico. Puedes dejar fuera cualquier módulo:</p>'+
    '<div class="tvmx-mods is-pick">'+mods.map(function(x){ var off = !!ex[x.m]; return '<button type="button" class="tvmx-mod'+(off ? ' is-off' : '')+'" data-mx-excl="'+esc(x.m)+'" aria-pressed="'+(!off)+'">'+iconSVG(TVMX_MOD_ICON[x.m] || 'book', 14)+'<span>'+esc(x.m)+'</span><b>'+x.n+'</b></button>'; }).join('')+'</div>'+
    '<div class="tvmx-row"><button type="button" class="btn primary" data-mx-consent>'+iconSVG('check', 15)+'<span>Acepto, empieza</span></button><button type="button" class="btn ghost" data-mx-consent-no>Ahora no</button></div></div></section>';
}
function tvMxNoAiHTML(){
  var admin = !!(TV_API && TV_API.user && TV_API.user.role==="admin");
  return '<section class="card tvmx-noai"><span class="tvmx-ic">'+iconSVG('info', 18)+'</span><div><h3>La IA no está activada todavía</h3>'+
    '<p>Mientras tanto, abajo tienes lo que ya se ve en tus datos sin IA.</p>'+
    (admin ? '<p class="sub">Para activarla, pon la clave de Anthropic en el archivo <code>.env</code> → <code>AI_API_KEY</code>. El límite por persona está en <code>AI_PER_HOUR</code>.</p>' : '<p class="sub">Pide al administrador de The Value que la active.</p>')+
    '</div></section>';
}
function tvMxSignalsHTML(sig){
  if(!sig.length) return '<section class="card tvmx-sig"><header><h3>Lo que ya veo en tus datos</h3><span class="tvmx-auto">'+iconSVG('activity', 12)+' Automático</span></header><p class="sub">Cuando registres unos días seguidos tus emociones, pensamientos o valores, aquí aparecerán los primeros patrones.</p></section>';
  var IC = {contra:'layers', patron:'activity', avance:'arrowUp'};
  return '<section class="card tvmx-sig"><header><div><h3>Lo que ya veo en tus datos</h3><p class="sub">Reglas sencillas sobre tus registros. La IA profundiza en tu fotografía.</p></div><span class="tvmx-auto">'+iconSVG('activity', 12)+' Automático</span></header>'+
    '<ul class="tvmx-sig-list">'+sig.map(function(s, i){ return '<li class="tvmx-sig-i is-'+s.tipo+'" style="--j:'+i+'"><span class="tvmx-sig-ic">'+iconSVG(IC[s.tipo] || 'info', 15)+'</span><div><b>'+esc(s.titulo)+'</b>'+
      (s.texto ? '<p>'+esc(s.texto)+'</p>' : '')+tvMxEvHTML(s.ev)+'</div></li>'; }).join('')+'</ul></section>';
}
function tvMxReadHTML(list){
  var all = tvMxModules(tvMxRecords().list), ex = tvMxMem().excl, max = all.length ? all[0].n : 1;
  return '<section class="card tvmx-read"><header><div><h3>Lo que leo de ti</h3><p class="sub">'+all.length+' módulos. Toca uno para dejarlo fuera del análisis.</p></div></header>'+
    '<div class="tvmx-mods">'+all.map(function(x, i){ var off = !!ex[x.m];
      return '<button type="button" class="tvmx-mod'+(off ? ' is-off' : '')+'" data-mx-excl="'+esc(x.m)+'" aria-pressed="'+(!off)+'" style="--j:'+i+'">'+iconSVG(TVMX_MOD_ICON[x.m] || 'book', 14)+'<span>'+esc(x.m)+'</span><b>'+x.n+'</b><i style="--w:'+Math.max(0.08, x.n/max).toFixed(3)+'"></i></button>'; }).join('')+'</div></section>';
}
var TVMX_ESTADO = [["piensa","Cómo piensas","brain"],["siente","Qué sientes","heart"],["preocupa","Qué te preocupa","alert"],["consigue","Qué has conseguido","trophy"],["evita","Qué evitas","eyeOff"],["necesita","Qué necesitas trabajar","target"]];
function tvMxFotoHTML(f, compact){
  var d = f.data, R = f.refs;
  return '<section class="card tvmx-foto'+(TVMX.fresh===f.id ? ' is-fresh' : '')+'">'+
    '<header><span class="tvmx-kick">'+iconSVG('eye', 14)+'<span>La fotografía de quién eres hoy</span></span><span class="tvmx-conf is-'+d.confianza+'">'+esc(TVMX_CONF[d.confianza])+'</span></header>'+
    '<h2 class="tvmx-titular">'+esc(d.titular || 'Tu fotografía')+'</h2>'+
    (d.resumen ? '<div class="tvmx-resumen">'+tvMxRich(d.resumen, R)+'</div>' : '')+
    '<div class="tvmx-estado">'+TVMX_ESTADO.map(function(e, i){ var t = d.estado[e[0]]; if(!t) return '';
      return '<div class="tvmx-tile" style="--j:'+i+'"><span class="tvmx-tile-ic">'+iconSVG(e[2], 16)+'</span><b>'+e[1]+'</b><div>'+tvMxRich(t, R, {inline:true})+'</div></div>'; }).join('')+'</div>'+
    (compact ? '' : '<footer><span class="sub">'+esc(fmtDateLong(f.d))+' · leí '+f.n+' registros de '+(f.mods||[]).length+' módulos</span>'+
      '<span class="tvmx-row"><button type="button" class="btn ghost" data-mx-go="perfil">Ver mi perfil</button><button type="button" class="btn ghost" data-mx-go="contradicciones">Contradicciones</button><button type="button" class="btn ghost" data-mx-go="plan">Mi plan</button></span></footer>')+
  '</section>';
}
function tvMxEmptyFotoHTML(list){
  var steps = [["eye","Leo tus registros","Diario, emociones, pensamientos, valores, perdones, hábitos y cursos."],["layers","Busco patrones y contradicciones","Entre lo que dices, lo que sientes y lo que haces. Siempre con pruebas."],["target","Te propongo 3 prioridades","Y un plan para esta semana, con actividades de The Value."]];
  return '<section class="card tvmx-empty"><h3>Tu primera fotografía</h3><p class="sub">'+(list.length<3 ? 'Todavía hay pocos registros. Cuantos más días registres, más preciso será el análisis.' : 'Tienes '+list.length+' registros. Ya puedo hacer tu análisis inicial.')+'</p>'+
    '<ol class="tvmx-steps">'+steps.map(function(s, i){ return '<li style="--j:'+i+'"><span class="tvmx-step-ic">'+iconSVG(s[0], 18)+'</span><b>'+s[1]+'</b><span>'+s[2]+'</span></li>'; }).join('')+'</ol>'+
    '<button type="button" class="btn primary" data-mx-foto>'+iconSVG('sparkles', 15)+'<span>Hacer mi análisis inicial</span></button></section>';
}
function tvMxQuickHTML(){
  return '<section class="card tvmx-quick"><h3>Pregúntale a tu espejo</h3><p class="sub">Responde con tus registros y te enseña de dónde saca cada cosa.</p>'+
    '<div class="tvmx-chips">'+TVMX_QUICK.map(function(q){ return '<button type="button" class="tvmx-chip" data-mx-q="'+esc(q)+'">'+esc(q)+'</button>'; }).join('')+'</div></section>';
}
function tvMxInicioHTML(list){
  var f = tvMxLatest(), h = '';
  if(f && f.data.apoyo) h += tvMxSupportHTML();
  if(TVMX.askConsent) h += tvMxConsentHTML(list);
  if(TVMX.noAi) h += tvMxNoAiHTML();
  if(TVMX.err) h += '<p class="em-msg tvmx-err" role="alert">'+esc(TVMX.err)+'</p>';
  if(TVMX.busy==='foto') h += tvMxBusyHTML('foto');
  h += f ? tvMxFotoHTML(f) : (TVMX.busy==='foto' ? '' : tvMxEmptyFotoHTML(list));
  h += '<div class="tvmx-cols">'+tvMxSignalsHTML(tvMxSignals())+tvMxReadHTML(list)+'</div>';
  h += tvMxQuickHTML();
  h += '<p class="tv-body-note tvmx-note">'+iconSVG('info', 13)+'<span>Es una lectura orientativa de tus propios registros, no un diagnóstico. Tú decides qué es cierto: puedes corregir cualquier interpretación.</span></p>';
  return h;
}

/* -- Pregúntale -- */
function tvMxChatHTML(){
  var m = tvMxMem(), msgs = m.chat, h = '';
  if(TVMX.risk) h += tvMxSupportHTML();
  if(TVMX.askConsent) h += tvMxConsentHTML();
  if(TVMX.noAi) h += tvMxNoAiHTML();
  h += '<section class="card tvmx-chat"><header><div><h3>Pregúntale a tu espejo</h3><p class="sub">Puedes pedirle un análisis o contarle cómo te sientes. Cada respuesta enseña sus pruebas.</p></div>'+
    (msgs.length ? '<button type="button" class="btn ghost" data-mx-clear>'+iconSVG('refresh', 14)+'<span>Empezar de nuevo</span></button>' : '')+'</header>';
  h += '<div class="tvmx-msgs">';
  if(!msgs.length && !TVMX.busy) h += '<div class="tvmx-hello"><span class="tvmx-ic">'+iconSVG('sparkles', 18)+'</span><p>Hola, '+esc(tvMxName())+'. Pregúntame lo que quieras sobre ti. Te responderé solo con lo que has registrado y te diré de qué registro sale cada cosa.</p></div>';
  msgs.forEach(function(x){
    if(x.role==='user'){ h += '<div class="tvmx-msg is-user"><p>'+esc(x.text)+'</p></div>'; return; }
    var kept = m.saved.some(function(s){ return s.cid===x.id; }), fixing = TVMX.fix==='chat:'+x.id;
    h += '<div class="tvmx-msg is-ai'+(x.error ? ' is-error' : '')+'"><span class="tvmx-av" aria-hidden="true">'+iconSVG('sparkles', 14)+'</span><div class="tvmx-bub">'+tvMxRich(x.text, x.refs)+
      (x.error ? '' : '<div class="tvmx-msg-acts"><button type="button" class="tvmx-act'+(kept ? ' is-on' : '')+'" data-mx-keep="'+x.id+'">'+iconSVG(kept ? 'check' : 'download', 13)+'<span>'+(kept ? 'Guardado en Mi evolución' : 'Guardar en Mi evolución')+'</span></button>'+
        '<button type="button" class="tvmx-act" data-mx-fix="chat:'+x.id+'">'+iconSVG('edit', 13)+'<span>Esto no es así</span></button></div>')+
      (fixing ? tvMxFixFormHTML('chat:'+x.id) : '')+'</div></div>';
  });
  if(TVMX.busy==='ask') h += '<div class="tvmx-msg is-ai is-typing"><span class="tvmx-av" aria-hidden="true">'+iconSVG('sparkles', 14)+'</span><div class="tvmx-bub"><span class="tvmx-dots" aria-label="Pensando"><i></i><i></i><i></i></span><span class="sub">Leyendo tus registros…</span></div></div>';
  h += '<div id="tvmx-chat-end"></div></div>';
  h += '<form class="tvmx-composer" id="tvmx-form"><label class="tv-les-sr" for="tvmx-q">Tu pregunta</label><textarea id="tvmx-q" rows="2" maxlength="1200" placeholder="Escribe tu pregunta o cuéntale cómo te sientes…">'+esc(TVMX.draft || TVMX.pendingQ || '')+'</textarea>'+
    '<button type="submit" class="btn primary"'+(TVMX.busy ? ' disabled' : '')+'>'+iconSVG('send', 15)+'<span>Enviar</span></button></form>';
  if(!msgs.length) h += '<div class="tvmx-chips is-in">'+TVMX_QUICK.slice(0, 8).map(function(q){ return '<button type="button" class="tvmx-chip" data-mx-q="'+esc(q)+'">'+esc(q)+'</button>'; }).join('')+'</div>';
  return h + '</section>';
}
function tvMxFixFormHTML(key){
  return '<div class="tvmx-fix"><label for="tvmx-fix-t">¿Qué no es así? La IA lo tendrá en cuenta la próxima vez.</label><textarea id="tvmx-fix-t" rows="2" maxlength="500" placeholder="Por ejemplo: no evito ese tema, es que ahora no es mi prioridad."></textarea>'+
    '<div class="tvmx-row"><button type="button" class="btn primary" data-mx-fix-save="'+esc(key)+'">Guardar corrección</button><button type="button" class="btn ghost" data-mx-fix-cancel>Cancelar</button></div></div>';
}

/* -- Mi perfil -- */
function tvMxNoFotoHTML(what){
  return '<section class="card tvmx-empty is-small"><span class="tvmx-ic">'+iconSVG('eye', 18)+'</span><div><h3>Aún no hay '+what+'</h3><p class="sub">Sale de tu fotografía. Hazla y vuelve aquí.</p>'+
    '<button type="button" class="btn primary" data-mx-foto>'+iconSVG('sparkles', 15)+'<span>Hacer mi análisis</span></button></div></section>';
}
function tvMxConfHTML(c){ var n = c==='alta' ? 3 : c==='media' ? 2 : 1; return '<span class="tvmx-dots3 is-'+c+'" title="'+esc(TVMX_CONF[c])+'" aria-label="'+esc(TVMX_CONF[c])+'"><i'+(n>=1 ? ' class="on"' : '')+'></i><i'+(n>=2 ? ' class="on"' : '')+'></i><i'+(n>=3 ? ' class="on"' : '')+'></i></span>'; }
function tvMxPerfilHTML(){
  var f = tvMxLatest(); if(!f) return tvMxNoFotoHTML('perfil');
  var d = f.data, R = f.refs, m = tvMxMem(), h = '';
  var groups = {}; d.perfil.forEach(function(p, i){ p._i = i; (groups[p.area] = groups[p.area] || []).push(p); });
  h += '<section class="card tvmx-perfil"><header><div><h3>Quién eres según tus registros</h3><p class="sub">Nunca es definitivo: cambia contigo. Fotografía del '+esc(fmtDateLong(f.d))+'.</p></div>'+
    '<div class="tvmx-legend"><span class="tvmx-tipo is-dicho">'+TVMX_TIPO.dicho+'</span><span class="tvmx-tipo is-patron">'+TVMX_TIPO.patron+'</span><span class="tvmx-tipo is-hipotesis">'+TVMX_TIPO.hipotesis+'</span><span class="tvmx-tipo is-falta">'+TVMX_TIPO.falta+'</span></div></header>';
  if(!d.perfil.length) h += '<p class="sub">La IA no encontró pruebas suficientes para describir tu perfil todavía.</p>';
  Object.keys(groups).forEach(function(area){
    h += '<div class="tvmx-area"><h4>'+esc(area)+'</h4>'+groups[area].map(function(p){
      var key = 'p:'+f.id+':'+p._i, fb = m.fb[key];
      return '<div class="tvmx-pi'+(fb ? ' is-fixed' : '')+'"><div class="tvmx-pi-top"><span class="tvmx-tipo is-'+p.tipo+'">'+esc(TVMX_TIPO[p.tipo])+'</span>'+tvMxConfHTML(p.confianza)+'</div>'+
        '<p>'+tvMxRich(p.texto, R, {inline:true})+'</p>'+tvMxEvHTML(p.ev, R)+
        (fb ? '<p class="tvmx-fixed">'+iconSVG('check', 13)+' Corregido por ti'+(fb.nota ? ': «'+esc(fb.nota)+'»' : '')+'</p>' : '<button type="button" class="tvmx-act" data-mx-fix="'+key+'">'+iconSVG('edit', 13)+'<span>Esto no es así</span></button>')+
        (TVMX.fix===key ? tvMxFixFormHTML(key) : '')+'</div>';
    }).join('')+'</div>';
  });
  h += '</section>';
  if(d.fortalezas.length || d.mejora.length) h += '<div class="tvmx-cols">'+
    '<section class="card tvmx-list is-good"><h3>'+iconSVG('star', 16)+' Tus fortalezas</h3><ul>'+d.fortalezas.map(function(x){ return '<li>'+tvMxRich(x.texto, R, {inline:true})+tvMxEvHTML(x.ev, R)+'</li>'; }).join('')+'</ul></section>'+
    '<section class="card tvmx-list is-grow"><h3>'+iconSVG('target', 16)+' Lo que te conviene trabajar</h3><ul>'+d.mejora.map(function(x){ return '<li>'+tvMxRich(x.texto, R, {inline:true})+tvMxEvHTML(x.ev, R)+'</li>'; }).join('')+'</ul></section></div>';
  if(d.miedos.length || d.creencias.length){
    h += '<section class="card tvmx-fears"><header><div><h3>Miedos y creencias que podrían estar condicionándote</h3><p class="sub">Son hipótesis para explorar con calma, no diagnósticos.</p></div></header><div class="tvmx-fear-grid">';
    d.miedos.forEach(function(x, i){ var key = 'm:'+f.id+':'+i, fb = m.fb[key];
      h += '<article class="tvmx-fear"><header><b>'+esc(x.nombre)+'</b>'+tvMxConfHTML(x.confianza)+'</header>'+
        (x.patron ? '<p>'+tvMxRich(x.patron, R, {inline:true})+'</p>' : '')+
        '<dl>'+(x.situaciones ? '<dt>Dónde aparece</dt><dd>'+esc(x.situaciones)+'</dd>' : '')+(x.frecuencia ? '<dt>Con qué frecuencia</dt><dd>'+esc(x.frecuencia)+'</dd>' : '')+
          (x.emociones ? '<dt>Qué sientes</dt><dd>'+esc(x.emociones)+'</dd>' : '')+(x.consecuencias ? '<dt>Qué podría provocar</dt><dd>'+esc(x.consecuencias)+'</dd>' : '')+'</dl>'+
        (x.pregunta ? '<blockquote>'+esc(x.pregunta)+'</blockquote>' : '')+(x.ejercicio ? '<p class="tvmx-ej">'+iconSVG('play', 13)+' '+esc(x.ejercicio)+'</p>' : '')+
        tvMxEvHTML(x.ev, R)+(fb ? '<p class="tvmx-fixed">'+iconSVG('check', 13)+' Corregido por ti</p>' : '<button type="button" class="tvmx-act" data-mx-fix="'+key+'">'+iconSVG('edit', 13)+'<span>No me reconozco</span></button>')+
        (TVMX.fix===key ? tvMxFixFormHTML(key) : '')+'</article>'; });
    d.creencias.forEach(function(x){ h += '<article class="tvmx-fear is-belief"><header><b>«'+esc(x.texto)+'»</b>'+tvMxConfHTML(x.confianza)+'</header>'+(x.efecto ? '<p>'+tvMxRich(x.efecto, R, {inline:true})+'</p>' : '')+tvMxEvHTML(x.ev, R)+'</article>'; });
    h += '</div></section>';
  }
  if(d.falta.length) h += '<section class="card tvmx-list is-missing"><h3>'+iconSVG('help', 16)+' Lo que aún no sé de ti</h3><ul>'+d.falta.map(function(x){ return '<li>'+esc(x)+'</li>'; }).join('')+'</ul></section>';
  if(m.notas.length) h += '<section class="card tvmx-list"><h3>'+iconSVG('edit', 16)+' Tus correcciones</h3><p class="sub">La IA las lee antes de cada análisis.</p><ul>'+m.notas.slice(-8).reverse().map(function(x){ return '<li><b>'+esc(tvMxTxt(x.item, 120))+'</b>'+(x.nota ? ' — '+esc(x.nota) : '')+' <span class="sub">('+esc(fmtDateLong(tvMxDay(x.at)))+')</span></li>'; }).join('')+'</ul></section>';
  return h;
}

/* -- Contradicciones -- */
var TVMX_FB = [["si","Tienes razón"],["cambio","Cambié de opinión"],["externa","Hay una circunstancia"],["no","No es así"]];
function tvMxContraCardHTML(c, key, refs, auto){
  var fb = tvMxMem().fb[key];
  return '<article class="tvmx-contra'+(fb ? ' is-answered' : '')+'">'+
    '<header><span class="tvmx-badge'+(auto ? ' is-auto' : (c.tipo==='clara' ? ' is-clara' : ''))+'">'+(auto ? 'Detección automática' : (c.tipo==='clara' ? 'Contradicción clara' : 'Posible contradicción'))+'</span>'+(c.confianza ? tvMxConfHTML(c.confianza) : '')+'</header>'+
    '<h4>'+esc(c.titulo)+'</h4>'+
    '<div class="tvmx-vs"><div class="tvmx-vs-a"><span>Lo que dices</span><p>'+tvMxRich(c.dice || '—', refs, {inline:true})+'</p></div><span class="tvmx-vs-x" aria-hidden="true">≠</span><div class="tvmx-vs-b"><span>Lo que muestran tus registros</span><p>'+tvMxRich(c.hace || c.texto || '—', refs, {inline:true})+'</p></div></div>'+
    (c.pregunta ? '<blockquote class="tvmx-q">'+iconSVG('help', 15)+'<span>'+esc(c.pregunta)+'</span></blockquote>' : '')+
    tvMxEvHTML(c.ev, refs)+
    '<div class="tvmx-fb" role="group" aria-label="Tu respuesta">'+TVMX_FB.map(function(o){ var on = fb && fb.v===o[0]; return '<button type="button" class="tvmx-fbb'+(on ? ' is-on' : '')+'" data-mx-fb="'+esc(key)+'|'+o[0]+'" aria-pressed="'+!!on+'">'+esc(o[1])+'</button>'; }).join('')+'</div>'+
  '</article>';
}
function tvMxContraHTML(){
  var f = tvMxLatest(), sig = tvMxSignals().filter(function(s){ return s.tipo==='contra'; }), h = '';
  h += '<section class="card tvmx-contra-head"><h3>Dónde te contradices</h3><p class="sub">Entre lo que dices que quieres y lo que muestran tus registros. No todo es una contradicción: puede que hayas cambiado de opinión o que haya algo que no depende de ti. Respóndelo y la IA lo tendrá en cuenta.</p></section>';
  if(!f && !sig.length) return h + tvMxNoFotoHTML('contradicciones');
  h += '<div class="tvmx-contra-grid">';
  if(f) f.data.contradicciones.forEach(function(c, i){ h += tvMxContraCardHTML(c, 'c:'+f.id+':'+i, f.refs, false); });
  sig.forEach(function(s){ h += tvMxContraCardHTML(s, s.key, null, true); });
  h += '</div>';
  if(f && !f.data.contradicciones.length) h += '<p class="sub tvmx-note">En tu última fotografía la IA no encontró contradicciones con pruebas suficientes.</p>';
  return h;
}

/* -- Mi plan -- */
function tvMxPlanHTML(){
  var f = tvMxLatest(); if(!f) return tvMxNoFotoHTML('plan');
  var d = f.data, R = f.refs, P = tvMxMem().plan[f.id] || {}, done = P.done || {}, h = '';
  var nDone = d.semana.filter(function(x, i){ return done[i]; }).length, pct = d.semana.length ? nDone/d.semana.length : 0;
  h += '<section class="card tvmx-plan-head"><div><h3>Tus 3 prioridades</h3><p class="sub">Lo que más cambio puede producir ahora, según tus registros. No necesitas veinte tareas: con esto basta.</p></div>'+
    '<div class="tvmx-pring" role="img" aria-label="'+nDone+' de '+d.semana.length+' acciones de la semana hechas"><svg viewBox="0 0 44 44"><circle cx="22" cy="22" r="18" class="tvmx-pring-bg"/><circle cx="22" cy="22" r="18" class="tvmx-pring-fg" style="stroke-dasharray:'+(113.1*pct).toFixed(1)+' 113.1"/></svg><b>'+nDone+'/'+d.semana.length+'</b></div></section>';
  h += '<div class="tvmx-prios">'+d.prioridades.map(function(p, i){
    return '<article class="tvmx-prio" style="--j:'+i+'"><span class="tvmx-prio-n">'+(i+1)+'</span><h4>'+esc(p.titulo)+'</h4>'+
      (p.por_que ? '<p>'+tvMxRich(p.por_que, R, {inline:true})+'</p>' : '')+
      '<dl>'+(p.resultado ? '<dt>'+iconSVG('flag', 13)+' Qué buscamos</dt><dd>'+esc(p.resultado)+'</dd>' : '')+(p.actividad ? '<dt>'+iconSVG('play', 13)+' Qué hacer</dt><dd>'+esc(p.actividad)+'</dd>' : '')+
        (p.habito ? '<dt>'+iconSVG('flame', 13)+' Hábito</dt><dd>'+esc(p.habito)+'</dd>' : '')+(p.medida ? '<dt>'+iconSVG('chart', 13)+' Cómo lo mediremos</dt><dd>'+esc(p.medida)+'</dd>' : '')+'</dl>'+
      tvMxEvHTML(p.ev, R)+(p.ir ? '<button type="button" class="btn" data-tv-go="'+esc(p.ir)+'">'+esc('Ir a '+TVMX_DEST[p.ir])+' '+iconSVG('chevronRight', 14)+'</button>' : '')+'</article>';
  }).join('')+'</div>';
  if(d.semana.length) h += '<section class="card tvmx-week"><h3>Tu semana</h3><p class="sub">Una acción corta al día. Márcala cuando la hagas.</p><ul>'+d.semana.map(function(x, i){ var on = !!done[i];
    return '<li class="'+(on ? 'is-done' : '')+'"><button type="button" class="tvmx-check" data-mx-day="'+i+'" aria-pressed="'+on+'" aria-label="'+esc((x.dia || 'Día '+(i+1))+': '+x.accion)+'">'+(on ? iconSVG('check', 14) : '')+'</button><b>'+esc(x.dia || 'Día '+(i+1))+'</b><span>'+esc(x.accion)+'</span></li>'; }).join('')+'</ul></section>';
  if(d.preguntas.length) h += '<section class="card tvmx-list is-q"><h3>'+iconSVG('help', 16)+' Preguntas para ti</h3><ul>'+d.preguntas.map(function(q){ return '<li>'+esc(q)+'</li>'; }).join('')+'</ul></section>';
  return h;
}

/* -- Render -- */
function tvMxReady(){
  var need = ['tvMotorLoaded','journalEntriesLoaded','valoresEvalLoaded','emocionesMemLoaded','pensamientosModLoaded','perdonModLoaded'];
  var el = state.subscribeStartedAt ? Date.now()-state.subscribeStartedAt : 0;
  return need.every(function(k){ return state[k]; }) || el>9000;
}
var tvMxRenderAnalisisOld = renderAnalisis;
renderAnalisis = function(){
  if(state.activeTab==="evolucion") return renderEvolucion();
  var sub = state.analisisSubtab;
  if(TVMX_EVOL_MAP[sub]){ state.analisisSubtab = 'inicio'; tvGo('evolucion', {gamSubtab:TVMX_EVOL_MAP[sub]}); return; }
  if(TVMX_SUB_MAP[sub]) sub = state.analisisSubtab = TVMX_SUB_MAP[sub];
  if(!TVMX_SUBS.some(function(s){ return s.id===sub; })) sub = state.analisisSubtab = 'inicio';
  if(!tvMxReady()){
    var el = state.subscribeStartedAt ? Date.now()-state.subscribeStartedAt : 0;
    $("#main").innerHTML = '<div class="tvmx">'+loadingOrStuckCard('Mi análisis', true)+'</div>';
    setTimeout(function(){ if(state.activeTab==="analisis") renderAnalisis(); }, 1200);
    return;
  }
  var C = tvMxRecords(), list = tvMxIncluded(C.list), body;
  switch(sub){
    case 'preguntar': body = tvMxChatHTML(); break;
    case 'perfil': body = tvMxPerfilHTML(); break;
    case 'contradicciones': body = tvMxContraHTML(); break;
    case 'plan': body = tvMxPlanHTML(); break;
    default: body = tvMxInicioHTML(list);
  }
  $("#main").innerHTML = '<div class="tvmx is-'+sub+'">'+(sub==='inicio' ? tvMxHeroHTML(list) : '')+tvMxNavHTML(sub)+
    (sub!=='inicio' && TVMX.busy==='foto' ? tvMxBusyHTML('foto') : '')+(sub!=='inicio' && TVMX.err ? '<p class="em-msg tvmx-err" role="alert">'+esc(TVMX.err)+'</p>' : '')+body+'</div>';
  var main = $("#main"); try{ tvAnimateNewCharts(main); tvCountUps(main); }catch(e){}
  if(TVMX.fresh) setTimeout(function(){ TVMX.fresh = null; }, 1500);
};

/* -- Interacción (delegada, una sola vez) -- */
document.addEventListener('click', function(e){
  var t = e.target && e.target.closest ? e.target.closest('[data-mx-go],[data-mx-foto],[data-mx-q],[data-mx-ev],[data-mx-excl],[data-mx-consent],[data-mx-consent-no],[data-mx-clear],[data-mx-keep],[data-mx-fix],[data-mx-fix-save],[data-mx-fix-cancel],[data-mx-fb],[data-mx-day],[data-mx-cmp],[data-mx-ask-ref]') : null;
  if(!t) return;
  var m = tvMxMem();
  if(t.hasAttribute('data-mx-go')){ e.preventDefault(); state.analisisSubtab = t.getAttribute('data-mx-go'); TVMX.err = null; if(state.activeTab!=='analisis') tvGo('analisis', {analisisSubtab:state.analisisSubtab}); else { renderAnalisis(); window.scrollTo(0, 0); } return; }
  if(t.hasAttribute('data-mx-foto')){ e.preventDefault(); if(state.activeTab!=='analisis'){ tvGo('analisis', {analisisSubtab:'inicio'}); } tvMxFoto(); return; }
  if(t.hasAttribute('data-mx-q')){ e.preventDefault(); var qq = t.getAttribute('data-mx-q'); if(state.activeTab!=='analisis') tvGo('analisis', {analisisSubtab:'preguntar'}); tvMxAsk(qq); return; }
  if(t.hasAttribute('data-mx-ask-ref')){ e.preventDefault(); var ar = t.getAttribute('data-mx-ask-ref'); tvModalClose(); tvGo('analisis', {analisisSubtab:'preguntar'}); tvMxAsk(ar); return; }
  if(t.hasAttribute('data-mx-ev')){ e.preventDefault(); tvMxOpenRecord(t.getAttribute('data-mx-ev'), t); return; }
  if(t.hasAttribute('data-mx-excl')){ e.preventDefault(); var mod = t.getAttribute('data-mx-excl'); if(m.excl[mod]) delete m.excl[mod]; else m.excl[mod] = true; tvMxSave(); tvMxRerender(true); return; }
  if(t.hasAttribute('data-mx-consent')){ e.preventDefault(); m.consent = {ok:true, at:nowISO()}; tvMxSave(); var what = TVMX.askConsent, pq = TVMX.pendingQ; TVMX.askConsent = null; TVMX.pendingQ = null;
    if(what==='foto') tvMxFoto(); else if(what==='ask' && pq) tvMxAsk(pq); else tvMxRerender(true); return; }
  if(t.hasAttribute('data-mx-consent-no')){ e.preventDefault(); TVMX.askConsent = null; tvMxRerender(true); return; }
  if(t.hasAttribute('data-mx-clear')){ e.preventDefault(); m.chat = []; TVMX.risk = false; tvMxSave(); tvMxRerender(false); return; }
  if(t.hasAttribute('data-mx-keep')){ e.preventDefault(); var cid = t.getAttribute('data-mx-keep'), msg = m.chat.filter(function(x){ return x.id===cid; })[0]; if(!msg) return;
    var ix = -1; m.saved.forEach(function(s, i){ if(s.cid===cid) ix = i; });
    if(ix>=0) m.saved.splice(ix, 1);
    else { var qi = m.chat.indexOf(msg), q = null; for(var k=qi-1; k>=0; k--){ if(m.chat[k].role==='user'){ q = m.chat[k].text; break; } }
      m.saved.unshift({id:'s'+Date.now().toString(36), cid:cid, at:msg.at, q:q || '', a:msg.text, refs:msg.refs || {}}); if(m.saved.length>TVMX_MAX_SAVED) m.saved = m.saved.slice(0, TVMX_MAX_SAVED); tvToast('Guardado en Mi evolución', 'ok'); }
    tvMxSave(); tvMxRerender(true); return; }
  if(t.hasAttribute('data-mx-fix')){ e.preventDefault(); TVMX.fix = t.getAttribute('data-mx-fix'); tvMxRerender(true); setTimeout(function(){ var a = document.getElementById('tvmx-fix-t'); if(a) try{ a.focus({preventScroll:true}); }catch(x){} }, 30); return; }
  if(t.hasAttribute('data-mx-fix-cancel')){ e.preventDefault(); TVMX.fix = null; tvMxRerender(true); return; }
  if(t.hasAttribute('data-mx-fix-save')){ e.preventDefault(); var key = t.getAttribute('data-mx-fix-save'), ta = document.getElementById('tvmx-fix-t'), nota = ta ? tvMxTxt(ta.value, 500) : '';
    m.notas.push({at:nowISO(), key:key, item:tvMxItemText(key), nota:nota}); if(m.notas.length>60) m.notas = m.notas.slice(-60);
    if(key.indexOf('chat:')!==0) m.fb[key] = {v:'no', at:nowISO(), nota:nota, titulo:tvMxItemText(key)};
    TVMX.fix = null; tvMxSave(); tvToast('Corrección guardada', 'ok'); tvMxRerender(true); return; }
  if(t.hasAttribute('data-mx-fb')){ e.preventDefault(); var pr = t.getAttribute('data-mx-fb').split('|'), k2 = pr[0], v = pr[1];
    if(m.fb[k2] && m.fb[k2].v===v) delete m.fb[k2]; else m.fb[k2] = {v:v, at:nowISO(), titulo:tvMxItemText(k2)};
    tvMxSave(); tvMxRerender(true); return; }
  if(t.hasAttribute('data-mx-day')){ e.preventDefault(); var f = tvMxLatest(); if(!f) return; var P = m.plan[f.id] = m.plan[f.id] || {done:{}}; P.done = P.done || {}; var di = t.getAttribute('data-mx-day');
    if(P.done[di]) delete P.done[di]; else P.done[di] = todayISO(); tvMxSave(); tvMxRerender(true); return; }
  if(t.hasAttribute('data-mx-cmp')){ e.preventDefault(); return; }
});
document.addEventListener('submit', function(e){
  if(!e.target || e.target.id!=='tvmx-form') return;
  e.preventDefault(); var ta = document.getElementById('tvmx-q'); if(!ta) return;
  var q = ta.value; TVMX.draft = ''; TVMX.pendingQ = null; tvMxAsk(q);
});
document.addEventListener('keydown', function(e){
  if(!e.target || e.target.id!=='tvmx-q') return;
  if(e.key==='Enter' && !e.shiftKey && !e.isComposing){ e.preventDefault(); var f = document.getElementById('tvmx-form'); if(f && f.requestSubmit) f.requestSubmit(); else if(f) f.dispatchEvent(new Event('submit', {cancelable:true})); }
});
document.addEventListener('input', function(e){ if(e.target && e.target.id==='tvmx-q') TVMX.draft = e.target.value; });
/* Texto del elemento al que se refiere una corrección o respuesta */
function tvMxItemText(key){
  var p = String(key).split(':'), f = tvMxMem().fotos.filter(function(x){ return x.id===p[1]; })[0];
  if(p[0]==='chat'){ var msg = tvMxMem().chat.filter(function(x){ return x.id===p[1]; })[0]; return msg ? tvMxTxt(msg.text.replace(/\*\*/g, ''), 160) : 'una respuesta'; }
  if(f){ var d = f.data, i = +p[2];
    if(p[0]==='p' && d.perfil[i]) return d.perfil[i].texto;
    if(p[0]==='m' && d.miedos[i]) return d.miedos[i].nombre+': '+d.miedos[i].patron;
    if(p[0]==='c' && d.contradicciones[i]) return d.contradicciones[i].titulo;
  }
  var s = tvMxSignals().filter(function(x){ return x.key===key; })[0];
  return s ? s.titulo : key;
}
/* Ver el registro que respalda una afirmación */
function tvMxOpenRecord(code, btn){
  var refs = null, host = btn && btn.closest ? btn.closest('[data-mx-refs]') : null;
  var r = tvMxRecords().byId[code];
  if(!r){ var mm = tvMxMem(); mm.fotos.concat(mm.chat).concat(mm.saved).some(function(x){ if(x.refs && x.refs[code]){ r = x.refs[code]; return true; } return false; }); }
  if(!r){ tvToast('Ese registro ya no existe', 'err'); return; }
  var go = TVMX_MOD_GO[r.m];
  tvModalOpen('<div class="tvmx-rec"><span class="tvmx-kick">'+iconSVG(TVMX_MOD_ICON[r.m] || 'book', 14)+'<span>'+esc(r.m)+'</span></span>'+
    '<h3 id="tv-modal-title">'+esc(r.d ? fmtDateLong(r.d) : 'Registro sin fecha')+'</h3><blockquote>'+esc(r.t)+'</blockquote>'+
    '<p class="sub">Este es uno de los registros en los que se basa la afirmación. Código: '+esc(code)+'.</p>'+
    '<div class="tvmx-row">'+(go ? '<button type="button" class="btn" data-tv-go="'+esc(go)+'" data-tv-modal-close>Ir a '+esc(r.m)+'</button>' : '')+
      '<button type="button" class="btn ghost" data-mx-ask-ref="'+esc('Háblame de este registro y de lo que dice de mí: ['+code+']')+'">Pregúntale por esto</button></div></div>');
}

/* ---------- 9. «Mi evolución»: cómo cambias en el tiempo (gráficas, antes y ahora, hitos) ---------- */
[{id:"panel", label:"Panel de datos"}, {id:"variables", label:"Variables"}, {id:"dimensiones", label:"Dimensiones"}, {id:"comparar", label:"Comparar periodos"}].forEach(function(s){
  if(!GAM_SUBTABS.some(function(x){ return x.id===s.id; })) GAM_SUBTABS.push(s);
});
GAM_SUBTAB_ICON.panel = "grid"; GAM_SUBTAB_ICON.variables = "sliders"; GAM_SUBTAB_ICON.dimensiones = "compass"; GAM_SUBTAB_ICON.comparar = "activity";
GAM_SUBTAB_TITLE.panel = ["Panel de datos", "Una mirada honesta a lo que realmente has registrado"];
GAM_SUBTAB_TITLE.variables = ["Variables", "Cada dato que registras, con su evolución, su promedio y cuántos registros lo respaldan"];
GAM_SUBTAB_TITLE.dimensiones = ["Dimensiones", "Tus datos agrupados en seis dimensiones, solo donde hay información real"];
GAM_SUBTAB_TITLE.comparar = ["Comparar periodos", "Compara momentos de tu recorrido sin confundir relación con causa"];
var TVMX_LEGACY = {panel:["dashboard", function(){ return analisisDashboardHTML(); }, function(){ wireAnalisisDashboard(); }],
  variables:["variables", function(){ return analisisVariablesHTML(); }, function(){ wireAnalisisVariables(); }],
  dimensiones:["dimensiones", function(){ return analisisDimensionesHTML(); }, function(){ wireAnalisisDimensiones(); }],
  comparar:["comparar", function(){ return analisisCompararHTML(); }, function(){ wireAnalisisComparar(); }]};

var TVMX_PERIODS = [{id:"30", l:"Último mes"}, {id:"90", l:"3 meses"}, {id:"todo", l:"Desde el principio"}];
function tvMxWindows(per){
  var t = todayISO(), now = {a:addDaysISO(t, -29), b:t, l:'Ahora'}, S = tvMxStats(), first = S.first;
  if(per==='todo' && first && first < addDaysISO(t, -59)) return {antes:{a:first, b:addDaysISO(first, 29), l:'Al empezar'}, ahora:now};
  if(per==='90') return {antes:{a:addDaysISO(t, -89), b:addDaysISO(t, -60), l:'Hace 3 meses'}, ahora:now};
  return {antes:{a:addDaysISO(t, -59), b:addDaysISO(t, -30), l:'Hace un mes'}, ahora:now};
}
/* Una métrica en una ventana de fechas: devuelve {v, n} o null si no hay datos */
function tvMxMetric(id, w){
  var list = tvMxRecords().list, inW = function(r){ return r.d && r.d>=w.a && r.d<=w.b; }, days = 0, act = 0;
  function avg(rs, f){ var a = rs.map(f).filter(function(x){ return x!=null && isFinite(x); }); return a.length ? {v:a.reduce(function(s, x){ return s+x; }, 0)/a.length, n:a.length} : null; }
  switch(id){
    case 'act':
      for(var d = w.a; d<=w.b; d = addDaysISO(d, 1)){ days++; try{ if(tvActiveOn(d)) act++; }catch(e){} }
      return days && act ? {v:act/days*7, n:act} : null;
    case 'emo': return avg(list.filter(function(r){ return r.g==='emo' && r.neg && inW(r); }), function(r){ return r.i; });
    case 'cree': return avg(list.filter(function(r){ return r.g==='pt' && r.b0 && inW(r); }), function(r){ return r.b0; });
    case 'gr': return avg(list.filter(function(r){ return r.g==='gr' && r.s && inW(r); }), function(r){ return r.s; });
    case 'conc': return avg(list.filter(function(r){ return r.g==='conc' && r.v && inW(r); }), function(r){ return r.v; });
    case 'sleep': return avg(list.filter(function(r){ return r.g==='hab' && r.h!=null && inW(r); }), function(r){ return r.h; });
    case 'wo': var n = (state.fisicoEntrenamientos||[]).filter(function(e){ return e.date>=w.a && e.date<=w.b; }).length; return n ? {v:n/((Date.parse(w.b)-Date.parse(w.a))/864e5+1)*7, n:n} : null;
    case 'diario': var nd = list.filter(function(r){ return r.g==='diario' && inW(r); }).length; return nd ? {v:nd/((Date.parse(w.b)-Date.parse(w.a))/864e5+1)*7, n:nd} : null;
    case 'pdm': var vals = []; ((state.perdonMod||{}).heridas||[]).forEach(function(h){ (h.log||[]).forEach(function(l){ if(l.date>=w.a && l.date<=w.b && l.int!=null) vals.push(+l.int); }); });
      return vals.length ? {v:vals.reduce(function(s, x){ return s+x; }, 0)/vals.length, n:vals.length} : null;
    case 'val': var M = state.valoresMeses || {}, bs = [];
      Object.keys(M).forEach(function(k){ var sn = M[k]; if(!sn || !sn.at) return; var d0 = tvMxDay(sn.at); if(d0<w.a || d0>w.b) return; Object.keys(sn.ev||{}).forEach(function(id){ var b = sn.ev[id] && sn.ev[id].b; if(b!=null && isFinite(b)) bs.push(+b); }); });
      return bs.length ? {v:bs.reduce(function(s, x){ return s+x; }, 0)/bs.length, n:bs.length} : null;
    case 'peso': var ms = (state.fisicoMedidas||[]).filter(function(m){ return m.date>=w.a && m.date<=w.b && +m.weight; }).sort(function(x, y){ return x.date<y.date ? -1 : 1; });
      return ms.length ? {v:+ms[ms.length-1].weight, n:ms.length} : null;
  }
  return null;
}
var TVMX_METRICS = [
  {id:'act', l:'Días activos por semana', u:'', dec:1, good:'up', ic:'flame', max:7},
  {id:'emo', l:'Intensidad de tus emociones difíciles', u:'/5', dec:1, good:'down', ic:'activity', max:5},
  {id:'cree', l:'Cuánto te crees tus pensamientos trampa', u:'/5', dec:1, good:'down', ic:'brain', max:5},
  {id:'val', l:'Distancia entre lo que valoras y lo que vives', u:'', dec:1, good:'down', ic:'shield', max:9},
  {id:'pdm', l:'Lo que te pesan tus perdones', u:'/10', dec:1, good:'down', ic:'leaf', max:10},
  {id:'gr', l:'Gratitud que sientes', u:'/5', dec:1, good:'up', ic:'heart', max:5},
  {id:'sleep', l:'Horas de sueño', u:' h', dec:1, good:'up', ic:'moon', max:10},
  {id:'wo', l:'Entrenamientos por semana', u:'', dec:1, good:'up', ic:'dumbbell', max:7},
  {id:'diario', l:'Notas en tu diario por semana', u:'', dec:1, good:'up', ic:'edit', max:7},
  {id:'peso', l:'Peso', u:' kg', dec:1, good:'none', ic:'scale', max:0}
];
function tvMxBeforeAfterHTML(per){
  var W = tvMxWindows(per), tiles = [];
  TVMX_METRICS.forEach(function(mt){
    var a = tvMxMetric(mt.id, W.antes), b = tvMxMetric(mt.id, W.ahora); if(!a || !b) return;
    var dv = b.v - a.v, eps = mt.max ? mt.max*0.03 : 0.2, dir = Math.abs(dv)<eps ? 'same' : (dv>0 ? 'up' : 'down');
    var cls = mt.good==='none' || dir==='same' ? 'is-neutral' : (dir===mt.good ? 'is-good' : 'is-bad');
    var max = mt.max || Math.max(a.v, b.v)*1.15;
    tiles.push('<article class="tvmx-ba '+cls+'" style="--j:'+tiles.length+'"><span class="tvmx-ba-ic">'+iconSVG(mt.ic, 16)+'</span><h4>'+esc(mt.l)+'</h4>'+
      '<div class="tvmx-ba-vals"><span class="tvmx-ba-old"><small>'+esc(W.antes.l)+'</small>'+tvNum(a.v, mt.dec)+esc(mt.u)+'</span>'+iconSVG('arrowRight', 16)+'<span class="tvmx-ba-new"><small>Ahora</small><b>'+tvNum(b.v, mt.dec)+'</b>'+esc(mt.u)+'</span></div>'+
      '<div class="tv-chart tvmx-ba-bars" data-chart-key="ba_'+mt.id+'_'+per+'" aria-hidden="true"><i style="--w:'+Math.min(1, a.v/max).toFixed(3)+'"></i><i style="--w:'+Math.min(1, b.v/max).toFixed(3)+'"></i></div>'+
      '<span class="tvmx-ba-delta">'+(dir==='same' ? 'Igual' : (dv>0 ? '+' : '−')+tvNum(Math.abs(dv), mt.dec)+esc(mt.u))+(cls==='is-good' ? ' · mejor' : cls==='is-bad' ? ' · a vigilar' : '')+'</span></article>');
  });
  return '<section class="tvmx-sec"><header class="tvmx-sec-h"><div><h3>Antes y ahora</h3><p class="sub">'+esc(W.antes.l)+' ('+esc(tvShortDate(W.antes.a))+' – '+esc(tvShortDate(W.antes.b))+') frente a los últimos 30 días. Solo salen las cifras que tienen datos en los dos momentos.</p></div></header>'+
    (tiles.length ? '<div class="tvmx-ba-grid">'+tiles.join('')+'</div>' : '<div class="card tvmx-empty is-small"><span class="tvmx-ic">'+iconSVG('calendar', 18)+'</span><div><h3>Aún no hay dos momentos que comparar</h3><p class="sub">Cuando lleves unas semanas registrando, aquí verás qué ha cambiado.</p></div></div>')+'</section>';
}

/* -- Gráficas -- */
function tvMxWeekKeyOf(d){ return (typeof valWeekKey==='function') ? valWeekKey(d) : d.slice(0, 7); }
function tvMxBarsHTML(vals, labels, key, max, cls){
  max = max || Math.max.apply(null, vals.concat([1]));
  return '<div class="tv-chart tvmx-bars '+(cls||'')+'" data-chart-key="'+key+'">'+vals.map(function(v, i){
    return '<span class="tvmx-bar" title="'+esc(labels[i]+': '+tvNum(v, 1))+'"><i style="--h:'+Math.max(v ? 0.04 : 0, Math.min(1, v/max)).toFixed(3)+';--k:'+i+'"></i></span>'; }).join('')+'</div>'+
    '<div class="tvmx-bars-x"><span>'+esc(labels[0] || '')+'</span><span>'+esc(labels[labels.length-1] || '')+'</span></div>';
}
function tvMxLinesHTML(series, n, lo, hi, key, labels){
  function X(j){ return n<2 ? 50 : +(j/(n-1)*100).toFixed(2); }
  function Y(v){ return +((hi-v)/(hi-lo)*100).toFixed(2); }
  var paths = series.map(function(s){ var p = []; s.v.forEach(function(v, j){ if(v!=null) p.push(X(j)+','+Y(v)); }); return p.length>1 ? '<path d="M'+p.join(' L')+'" class="'+s.cls+'"/>' : ''; }).join('');
  var dots = series.map(function(s){ return s.v.map(function(v, j){ return v==null ? '' : '<i class="tvmx-pt '+s.cls+'" style="left:'+X(j)+'%;top:'+Y(v)+'%"></i>'; }).join(''); }).join('');
  var grid = [0, 0.5, 1].map(function(f){ return '<line x1="0" x2="100" y1="'+(f*100)+'" y2="'+(f*100)+'" class="tvmx-grid"/>'; }).join('');
  return '<div class="tv-chart tvmx-lines" data-chart-key="'+key+'"><div class="tvmx-lines-area"><svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">'+grid+paths+'</svg>'+dots+
    '<span class="tvmx-ly" style="top:0">'+tvNum(hi, 0)+'</span><span class="tvmx-ly" style="top:100%">'+tvNum(lo, 0)+'</span></div>'+
    (labels ? '<div class="tvmx-bars-x"><span>'+esc(labels[0])+'</span><span>'+esc(labels[labels.length-1])+'</span></div>' : '')+'</div>';
}
function tvMxChartsHTML(per){
  var S = tvMxStats(), list = tvMxRecords().list, t = todayISO(), cards = [];
  var nW = per==='30' ? 5 : 12, weeks = S.weeks.slice(-nW), wl = weeks.map(function(w){ return tvShortDate(w.from); });
  /* Constancia */
  var actTot = weeks.reduce(function(s, w){ return s+w.n; }, 0);
  if(actTot) cards.push(['Tu constancia', 'flame', 'Días activos cada semana. '+(weeks[weeks.length-1].n>=weeks[0].n ? 'Esta semana llevas '+weeks[weeks.length-1].n+'.' : 'Has bajado respecto al principio del periodo.'),
    tvMxBarsHTML(weeks.map(function(w){ return w.n; }), wl, 'mx_act_'+per, 7)]);
  /* Emociones */
  var from = per==='30' ? addDaysISO(t, -29) : per==='90' ? addDaysISO(t, -89) : '0000';
  var emr = list.filter(function(r){ return r.g==='emo' && r.emo && r.d>=from; }), ec = {};
  emr.forEach(function(r){ var o = ec[r.emo] = ec[r.emo] || {n:0, neg:r.neg, i:[]}; o.n++; if(r.i) o.i.push(r.i); });
  var EMO = typeof EM_EMO!=='undefined' ? EM_EMO : {}, ek = Object.keys(ec).sort(function(a, b){ return ec[b].n-ec[a].n; }).slice(0, 6), emax = ek.length ? ec[ek[0]].n : 1;
  if(ek.length) cards.push(['Tus emociones', 'activity', emr.length+' registros. La barra muestra cuántas veces; el color, si es una emoción agradable o difícil.',
    '<div class="tv-chart tvmx-hbars" data-chart-key="mx_emo_'+per+'">'+ek.map(function(id, i){ var o = ec[id], ia = tvMxAvg(o.i);
      return '<div class="tvmx-hbar '+(o.neg ? 'is-neg' : 'is-pos')+'"><span>'+esc(EMO[id] ? EMO[id].n : id)+'</span><b><i style="--w:'+(o.n/emax).toFixed(3)+';--k:'+i+'"></i></b><em>'+o.n+(ia!=null ? ' · '+tvNum(ia, 1)+'/5' : '')+'</em></div>'; }).join('')+'</div>']);
  /* Pensamientos: cuánto te los crees antes y después de trabajarlos */
  var ptw = weeks.map(function(w){ var rs = list.filter(function(r){ return r.g==='pt' && r.b0 && r.d>=w.from && r.d<=w.to; }); return {b0:tvMxAvg(rs.map(function(r){ return r.b0; })), b1:tvMxAvg(rs.map(function(r){ return r.b1; }))}; });
  if(ptw.filter(function(x){ return x.b0!=null; }).length>=2) cards.push(['Tus pensamientos', 'brain', 'Cuánto te crees un pensamiento trampa al principio y después de trabajarlo (1 a 5). Lo que buscas es que la línea naranja baje.',
    tvMxLinesHTML([{v:ptw.map(function(x){ return x.b0; }), cls:'is-a'}, {v:ptw.map(function(x){ return x.b1; }), cls:'is-b'}], ptw.length, 1, 5, 'mx_pt_'+per, wl)+
    '<div class="tvh-legend"><span><i class="is-a"></i>Al principio</span><span><i class="is-b"></i>Después</span></div>']);
  /* Valores: lo que te importa frente a cómo lo vives */
  if(S.vals.length) cards.push(['Tus valores', 'shield', 'Punto morado: lo que te importa. Punto naranja: cómo lo vives. Cuanto más cerca, más coherencia.',
    '<div class="tv-chart tvmx-dumb" data-chart-key="mx_val">'+S.vals.slice(0, 8).map(function(v, i){ var x1 = (v.a-1)/9*100, x2 = (v.imp-1)/9*100, lo = Math.min(x1, x2), w = Math.abs(x2-x1);
      return '<div class="tvmx-dumb-r"><span>'+esc(v.name)+'</span><b><i class="tvmx-dumb-l" style="left:'+lo.toFixed(1)+'%;--w:'+w.toFixed(1)+'%;--k:'+i+'"></i><i class="tvmx-dumb-a" style="left:'+x1.toFixed(1)+'%"></i><i class="tvmx-dumb-i" style="left:'+x2.toFixed(1)+'%"></i></b><em>'+tvNum(v.gap, 1)+'</em></div>'; }).join('')+
    '</div><div class="tvh-legend"><span><i class="is-i"></i>Importancia</span><span><i class="is-a"></i>Cómo lo vives</span><span>Número: distancia</span></div>']);
  /* Cuerpo */
  if(S.weight && S.weight.pts.length>=2){ var pts = S.weight.pts.filter(function(p){ return per==='todo' || p.d>=from; }); if(pts.length<2) pts = S.weight.pts.slice(-6);
    var wv = pts.map(function(p){ return p.v; }), lo = Math.floor(Math.min.apply(null, wv)-1), hi = Math.ceil(Math.max.apply(null, wv)+1);
    cards.push(['Tu peso', 'scale', tvNum(pts[0].v, 1)+' kg → '+tvNum(pts[pts.length-1].v, 1)+' kg entre el '+tvShortDate(pts[0].d)+' y el '+tvShortDate(pts[pts.length-1].d)+'.',
      tvMxLinesHTML([{v:wv, cls:'is-b'}], wv.length, lo, hi, 'mx_peso_'+per, pts.map(function(p){ return tvShortDate(p.d); }))]); }
  var wo = weeks.map(function(w){ return (state.fisicoEntrenamientos||[]).filter(function(e){ return e.date>=w.from && e.date<=w.to; }).length; });
  if(wo.some(Boolean)) cards.push(['Tus entrenamientos', 'dumbbell', 'Sesiones registradas cada semana.', tvMxBarsHTML(wo, wl, 'mx_wo_'+per, Math.max(5, Math.max.apply(null, wo)), 'is-b')]);
  var sl = weeks.map(function(w){ return tvMxAvg(list.filter(function(r){ return r.g==='hab' && r.h!=null && r.d>=w.from && r.d<=w.to; }).map(function(r){ return r.h; })); });
  if(sl.filter(function(x){ return x!=null; }).length>=2) cards.push(['Tu sueño', 'moon', 'Horas de sueño de media cada semana.', tvMxBarsHTML(sl.map(function(x){ return x || 0; }), wl, 'mx_sl_'+per, 10, 'is-c')]);
  if(!cards.length) return '';
  return '<section class="tvmx-sec"><header class="tvmx-sec-h"><div><h3>Tus gráficas</h3><p class="sub">Salen de lo que registras en cada módulo.</p></div></header><div class="tvmx-charts">'+
    cards.map(function(c, i){ return '<article class="card tvmx-chart" style="--j:'+i+'"><header><span class="tvmx-chart-ic">'+iconSVG(c[1], 15)+'</span><h4>'+esc(c[0])+'</h4></header><p class="sub">'+esc(c[2])+'</p>'+c[3]+'</article>'; }).join('')+'</div></section>';
}

/* -- La verdad frente al espejo: lo que escribías entonces y lo que escribes ahora -- */
function tvMxThenNowHTML(){
  var list = tvMxRecords().list.filter(function(r){ return r.txt && r.d && r.t.length>=40; });
  if(list.length<2) return '';
  var newest = list[0], cutoff = addDaysISO(newest.d, -60);
  var olds = list.filter(function(r){ return r.d<=cutoff; }), old = olds.length ? olds[olds.length-1] : list[list.length-1];
  if(!old || old.id===newest.id || (Date.parse(newest.d)-Date.parse(old.d))<14*864e5) return '';
  var days = Math.round((Date.parse(newest.d)-Date.parse(old.d))/864e5);
  var q = 'Compara lo que escribí el '+fmtDateLong(old.d)+' ['+old.id+'] con lo que escribo ahora ['+newest.id+']. ¿Qué ha cambiado en mí y qué sigue igual?';
  return '<section class="tvmx-sec"><header class="tvmx-sec-h"><div><h3>La verdad frente al espejo</h3><p class="sub">Tus propias palabras, con '+days+' días de distancia.</p></div></header>'+
    '<div class="tvmx-then"><article class="card"><span class="tvmx-kick">'+iconSVG('history', 13)+'<span>'+esc(fmtDateLong(old.d))+' · '+esc(old.m)+'</span></span><blockquote>'+esc(tvMxTxt(old.t, 360))+'</blockquote></article>'+
    '<span class="tvmx-then-x" aria-hidden="true">'+iconSVG('arrowRight', 18)+'</span>'+
    '<article class="card is-now"><span class="tvmx-kick">'+iconSVG('sparkles', 13)+'<span>'+esc(fmtDateLong(newest.d))+' · '+esc(newest.m)+'</span></span><blockquote>'+esc(tvMxTxt(newest.t, 360))+'</blockquote></article></div>'+
    '<div class="tvmx-row tvmx-then-acts"><button type="button" class="btn primary" data-mx-ask-ref="'+esc(q)+'">'+iconSVG('message', 15)+'<span>Pregúntale qué ha cambiado</span></button></div></section>';
}

/* -- Tus análisis en el tiempo y comparación de dos fechas -- */
function tvMxCmpCol(f, label){
  if(!f) return '<div class="tvmx-cmp-col"></div>';
  var d = f.data;
  return '<div class="tvmx-cmp-col"><span class="tvmx-kick">'+esc(label)+'</span><h4>«'+esc(d.titular)+'»</h4>'+
    TVMX_ESTADO.map(function(e){ var t = d.estado[e[0]]; return t ? '<div class="tvmx-cmp-i"><b>'+iconSVG(e[2], 13)+' '+e[1]+'</b><p>'+tvMxRich(t, f.refs, {inline:true})+'</p></div>' : ''; }).join('')+
    (d.fortalezas.length ? '<div class="tvmx-cmp-i"><b>'+iconSVG('star', 13)+' Fortalezas</b><ul>'+d.fortalezas.map(function(x){ return '<li>'+esc(x.texto.replace(/\s*\[[0-9a-z]{5}\]/g, ''))+'</li>'; }).join('')+'</ul></div>' : '')+
    (d.contradicciones.length ? '<div class="tvmx-cmp-i"><b>'+iconSVG('layers', 13)+' Contradicciones</b><ul>'+d.contradicciones.map(function(x){ return '<li>'+esc(x.titulo)+'</li>'; }).join('')+'</ul></div>' : '')+
    (d.prioridades.length ? '<div class="tvmx-cmp-i"><b>'+iconSVG('target', 13)+' Prioridades</b><ul>'+d.prioridades.map(function(x){ return '<li>'+esc(x.titulo)+'</li>'; }).join('')+'</ul></div>' : '')+'</div>';
}
function tvMxHistoryHTML(){
  var m = tvMxMem(), fotos = m.fotos, h = '';
  h += '<section class="tvmx-sec"><header class="tvmx-sec-h"><div><h3>Tus análisis en el tiempo</h3><p class="sub">Cada fotografía queda guardada. Compara dos fechas para ver cómo ha cambiado tu forma de pensar, sentir y actuar.</p></div>'+
    '<button type="button" class="btn" data-mx-foto>'+iconSVG('sparkles', 14)+'<span>'+(fotos.length ? 'Nueva fotografía' : 'Hacer mi análisis inicial')+'</span></button></header>';
  if(fotos.length>=2){
    var A = fotos.filter(function(f){ return f.id===state.mxCmpA; })[0] || fotos[fotos.length-1], B = fotos.filter(function(f){ return f.id===state.mxCmpB; })[0] || fotos[0];
    function sel(id, cur){ return '<select id="'+id+'" data-mx-cmpsel="'+id+'" aria-label="'+(id==='mx-cmp-a' ? 'Primera fecha' : 'Segunda fecha')+'">'+fotos.map(function(f){ return '<option value="'+f.id+'"'+(f.id===cur.id ? ' selected' : '')+'>'+esc(fmtDateLong(f.d))+' · '+esc(tvMxTxt(f.data.titular, 40))+'</option>'; }).join('')+'</select>'; }
    h += '<div class="card tvmx-cmp"><div class="tvmx-cmp-sel"><label>Así te veías'+sel('mx-cmp-a', A)+'</label>'+iconSVG('arrowRight', 18)+'<label>Así te ves'+sel('mx-cmp-b', B)+'</label></div>'+
      '<div class="tvmx-cmp-cols">'+tvMxCmpCol(A, fmtDateLong(A.d))+tvMxCmpCol(B, fmtDateLong(B.d))+'</div></div>';
  }
  if(fotos.length) h += '<ol class="tvmx-hist">'+fotos.map(function(f, i){ var open = state.mxOpen===f.id;
    return '<li class="'+(open ? 'is-open' : '')+'"><button type="button" class="tvmx-hist-b" data-mx-open="'+f.id+'" aria-expanded="'+open+'"><span class="tvmx-hist-d">'+esc(tvShortDate(f.d))+'</span><span class="tvmx-hist-t"><b>'+esc(f.data.titular || 'Fotografía')+'</b><small>'+esc(TVMX_CONF[f.data.confianza])+' · '+f.n+' registros · '+f.data.contradicciones.length+' contradicciones</small></span>'+iconSVG('chevronDown', 16)+'</button>'+
      (open ? '<div class="tvmx-hist-body">'+tvMxFotoHTML(f, true)+'</div>' : '')+'</li>'; }).join('')+'</ol>';
  else h += '<div class="card tvmx-empty is-small"><span class="tvmx-ic">'+iconSVG('eye', 18)+'</span><div><h3>Todavía no tienes fotografías</h3><p class="sub">Haz tu análisis inicial en «Mi análisis». Cada mes puedes hacer una nueva y compararlas aquí.</p></div></div>';
  if(m.saved.length) h += '<div class="card tvmx-saved"><h4>'+iconSVG('download', 15)+' Respuestas que guardaste</h4><ul>'+m.saved.slice(0, 8).map(function(s){ var open = state.mxOpen===s.id;
    return '<li><button type="button" class="tvmx-hist-b" data-mx-open="'+s.id+'" aria-expanded="'+open+'"><span class="tvmx-hist-d">'+esc(tvShortDate(tvMxDay(s.at)))+'</span><span class="tvmx-hist-t"><b>'+esc(s.q || 'Respuesta')+'</b></span>'+iconSVG('chevronDown', 16)+'</button>'+
      (open ? '<div class="tvmx-hist-body tvmx-bub">'+tvMxRich(s.a, s.refs)+'</div>' : '')+'</li>'; }).join('')+'</ul></div>';
  return h + '</section>';
}

/* -- Línea de tu evolución: hitos -- */
function tvMxMilestones(){
  var ev = [], S = tvMxStats(), m = tvMxMem();
  if(S.first) ev.push({d:S.first, ic:'flag', t:'Empezaste a registrar tu vida en The Value'});
  m.fotos.forEach(function(f){ ev.push({d:f.d, ic:'eye', t:'Fotografía: «'+f.data.titular+'»', go:'analisis'}); });
  m.saved.forEach(function(s){ ev.push({d:tvMxDay(s.at), ic:'download', t:'Guardaste una respuesta: «'+tvMxTxt(s.q, 80)+'»'}); });
  try{ fzTests().forEach(function(t){ ev.push({d:t.date, ic:'star', t:'Test de capacidades ('+Object.keys(t.scan||{}).length+' respuestas)'}); }); }catch(e){}
  try{ emTests().forEach(function(t){ ev.push({d:t.date, ic:'activity', t:'Test de emociones ('+Object.keys(t.scan||{}).length+' respuestas)'}); }); }catch(e){}
  Object.keys(state.valoresMeses||{}).forEach(function(k){ var sn = state.valoresMeses[k]; if(!sn || !sn.at) return; var bs = Object.keys(sn.ev||{}).map(function(id){ return +sn.ev[id].b; }).filter(isFinite);
    ev.push({d:tvMxDay(sn.at), ic:'shield', t:'Evaluaste tus valores ('+valMonthLabel(k)+')'+(bs.length ? ': distancia media '+tvNum(bs.reduce(function(s, x){ return s+x; }, 0)/bs.length, 1) : '')}); });
  ((state.perdonMod||{}).heridas||[]).forEach(function(h){ if(h.created) ev.push({d:tvMxDay(h.created), ic:'leaf', t:'Empezaste a trabajar un perdón'+(h.quien ? ' con '+h.quien : '')}); });
  ((state.creenciasMod||{}).mis||[]).forEach(function(c){ if(c.created) ev.push({d:tvMxDay(c.created), ic:'bolt', t:'Empezaste a trabajar la creencia «'+tvMxTxt(c.texto, 60)+'»'}); });
  try{ var all = gamBadgeCatalogFull(), byId = {}; all.forEach(function(b){ byId[b.id] = b; });
    ((state.gamProfile||{}).badges||[]).forEach(function(b){ var c = byId[b.id]; if(c && b.unlockedAt) ev.push({d:tvMxDay(b.unlockedAt), ic:'trophy', t:'Insignia: '+gamBadgeName(c)}); }); }catch(e){}
  var dj = tvMxRecords().list.filter(function(r){ return r.g==='diario' && r.d; }).map(function(r){ return r.d; }).sort();
  [1, 10, 25, 50, 100, 200].forEach(function(n){ if(dj[n-1]) ev.push({d:dj[n-1], ic:'edit', t:n===1 ? 'Primera nota en tu diario' : 'Nota número '+n+' en tu diario'}); });
  return ev.filter(function(x){ return x.d; }).sort(function(a, b){ return a.d<b.d ? 1 : a.d>b.d ? -1 : 0; });
}
function tvMxTimelineHTML(){
  var ev = tvMxMilestones(); if(!ev.length) return '';
  var all = state.mxTlAll, shown = all ? ev : ev.slice(0, 10);
  return '<section class="tvmx-sec"><header class="tvmx-sec-h"><div><h3>Línea de tu evolución</h3><p class="sub">Tus hitos, del más reciente al primero.</p></div></header>'+
    '<ol class="tvmx-tl">'+shown.map(function(x, i){ return '<li style="--j:'+i+'"><span class="tvmx-tl-ic">'+iconSVG(x.ic, 14)+'</span><span class="tvmx-tl-d">'+esc(fmtDateLong(x.d))+'</span><p>'+esc(x.t)+'</p></li>'; }).join('')+'</ol>'+
    (ev.length>10 ? '<button type="button" class="btn ghost" data-mx-tlall>'+(all ? 'Ver menos' : 'Ver los '+ev.length+' hitos')+'</button>' : '')+'</section>';
}

/* -- Pantalla -- */
function tvMxEvolHTML(){
  var per = state.mxPer || '90', S = tvMxStats(), wk = S.weeks, f = tvMxLatest();
  var spark = (function(){ var n = wk.length, max = 7; var p = wk.map(function(w, j){ return (j/(n-1)*100).toFixed(1)+','+(100-(w.n/max)*90-5).toFixed(1); });
    return '<svg class="tvmx-evo-line" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><path d="M'+p.join(' L')+'"/></svg>'; })();
  var h = '<div class="tvmx tvmx-evo">';
  h += '<section class="tvmx-hero is-evo"><div class="tvmx-hero-txt"><span class="tvmx-kick">'+iconSVG('trophy', 14)+'<span>Mi evolución</span></span><h1>Cómo estás cambiando</h1>'+
    '<p>Tu transformación con tus propios registros: qué ha mejorado, qué sigue igual y los momentos que la marcaron. No es una puntuación.</p>'+
    '<div class="tvmx-seg" role="group" aria-label="Periodo">'+TVMX_PERIODS.map(function(p){ var on = p.id===per; return '<button type="button" class="'+(on ? 'is-on' : '')+'" data-mx-per="'+p.id+'" aria-pressed="'+on+'">'+esc(p.l)+'</button>'; }).join('')+'</div>'+
    '<p class="tvmx-hero-meta">'+S.total+' registros'+(S.first ? ' desde el '+esc(fmtDateLong(S.first)) : '')+(f ? ' · última fotografía: '+esc(fmtDateLong(f.d)) : '')+'</p></div>'+
    '<div class="tvmx-evo-art" aria-hidden="true">'+spark+'<div class="tvmx-evo-kpis"><span><b class="tv-kpi-value">'+wk[11].n+'</b><small>días activos esta semana</small></span><span><b class="tv-kpi-value">'+S.textos+'</b><small>cosas que has escrito</small></span></div></div></section>';
  h += '<p class="tvmx-switch">'+iconSVG('sparkles', 14)+'<span>¿Quieres saber qué ve la IA en ti, dónde te contradices o qué trabajar? Eso está en <button type="button" class="tvmx-link" data-mx-go="inicio">Mi análisis</button>.</span></p>';
  h += tvMxBeforeAfterHTML(per) + tvMxChartsHTML(per) + tvMxThenNowHTML() + tvMxHistoryHTML() + tvMxTimelineHTML();
  var cards = [
    {id:"resumen", icon:"sparkles", title:"Resumen global", desc:"Tu nivel, tu experiencia por dimensión y lo que más está cambiando."},
    {id:"camino", icon:"flag", title:"Ruta de maestría", desc:"31 misiones guiadas y la Maestría personal."},
    {id:"interior", icon:"brain", title:"Evolución interior", desc:"Valores, conciencia, creencias, pensamientos, emociones, gratitud, perdón y abundancia."},
    {id:"vidaEmocional", icon:"heart", title:"Mi vida emocional", desc:"Tu alegría y tu dolor a lo largo del tiempo, según tu Mapa de vida."},
    {id:"proposito", icon:"compass", title:"Propósito y dirección", desc:"Qué tan claro tienes hacia dónde vas."},
    {id:"desarrollo", icon:"book", title:"Desarrollo personal", desc:"Lecciones y talleres."},
    {id:"fisica", icon:"dumbbell", title:"Evolución física", desc:"Entrenamiento, alimentación, sueño y medidas."},
    {id:"disciplina", icon:"flame", title:"Disciplina y hábitos", desc:"Rachas, constancia y retos activos."},
    {id:"logros", icon:"trophy", title:"Logros", desc:"Tus insignias."},
    {id:"panel", icon:"grid", title:"Panel de datos", desc:"Todas tus variables de un vistazo."},
    {id:"variables", icon:"sliders", title:"Variables", desc:"Cada dato, con su evolución y su muestra."},
    {id:"comparar", icon:"activity", title:"Comparar periodos", desc:"Esta semana frente a la anterior, este mes frente al pasado…"}
  ];
  h += '<section class="tvmx-sec"><header class="tvmx-sec-h"><div><h3>Más detalle</h3><p class="sub">Cada área por separado.</p></div></header>'+moduleLandingGridHTML(cards)+'</section>';
  return h + '</div>';
}
var tvMxRenderEvolucionOld = renderEvolucion;
renderEvolucion = function(){
  var sub = state.gamSubtab;
  if(TVMX_LEGACY[sub]){
    if(!analisisLoaded()){
      $("#main").innerHTML = sectionTitleHTML(GAM_SUBTAB_TITLE[sub][0], GAM_SUBTAB_TITLE[sub][1]) + loadingOrStuckCard(GAM_SUBTAB_TITLE[sub][0], true);
      setTimeout(function(){ if(state.activeTab==="evolucion" && TVMX_LEGACY[state.gamSubtab]) renderEvolucion(); }, 1500);
      return;
    }
    var L = TVMX_LEGACY[sub];
    $("#main").innerHTML = sectionTitleHTML(GAM_SUBTAB_TITLE[sub][0], GAM_SUBTAB_TITLE[sub][1]) + '<div class="config-shell">'+gamNavHTML()+'<div class="config-body">'+L[1]()+'</div></div>';
    wireGamNav(); L[2]();
    return;
  }
  if(sub==="inicio" || !sub){
    if(!tvMxReady()){ $("#main").innerHTML = '<div class="tvmx">'+loadingOrStuckCard('Mi evolución', true)+'</div>'; setTimeout(function(){ if(state.activeTab==="evolucion" && state.gamSubtab==="inicio") renderEvolucion(); }, 1200); return; }
    $("#main").innerHTML = tvMxEvolHTML();
    wireModuleLanding("gamSubtab");
    var main = $("#main"); try{ tvAnimateNewCharts(main); tvCountUps(main); }catch(e){}
    return;
  }
  return tvMxRenderEvolucionOld.apply(this, arguments);
};
document.addEventListener('click', function(e){
  var t = e.target && e.target.closest ? e.target.closest('[data-mx-per],[data-mx-open],[data-mx-tlall]') : null; if(!t) return;
  e.preventDefault();
  if(t.hasAttribute('data-mx-per')) state.mxPer = t.getAttribute('data-mx-per');
  if(t.hasAttribute('data-mx-open')){ var id = t.getAttribute('data-mx-open'); state.mxOpen = state.mxOpen===id ? null : id; }
  if(t.hasAttribute('data-mx-tlall')) state.mxTlAll = !state.mxTlAll;
  tvMxRerender(true);
});
document.addEventListener('change', function(e){
  var t = e.target; if(!t || !t.hasAttribute || !t.hasAttribute('data-mx-cmpsel')) return;
  if(t.id==='mx-cmp-a') state.mxCmpA = t.value; else state.mxCmpB = t.value;
  tvMxRerender(true);
});

/* -- Inicio: la tarjeta de la IA lleva a la fotografía nueva -- */
if(typeof tvConceptHomeCardHTML==="function"){
  /* Ocupa la franja «ia» del panel de Inicio (clases tv-c tv-a-ia), como la tarjeta original */
  tvConceptHomeCardHTML = function(){
    var f = tvMxLatest();
    return '<section class="card tv-c tv-a-ia tvmx-home"><span class="tvmx-home-orb" aria-hidden="true">'+iconSVG('sparkles', 22)+'</span>'+
      '<div class="tv-ia-main"><span class="tv-c-label">Mi análisis</span>'+
      (f ? '<h2>«'+esc(f.data.titular)+'»</h2><p class="sub">Tu fotografía del '+esc(fmtDateLong(f.d))+'. '+f.data.contradicciones.length+' posibles contradicciones y 3 prioridades.</p>'
        : '<h2>¿Qué ve la IA en ti?</h2><p class="sub">Lee tus registros y te dice, con pruebas, quién estás siendo, dónde te contradices y qué te conviene trabajar.</p>')+
      '</div><div class="tv-ia-cta tvmx-home-cta"><button type="button" class="btn primary" data-mx-go="inicio">'+iconSVG('sparkles', 15)+'<span>'+(f ? 'Abrir mi análisis' : 'Hacer mi análisis inicial')+'</span></button>'+
      '<button type="button" class="btn ghost" data-mx-go="preguntar">'+iconSVG('message', 15)+'<span>Pregúntale algo</span></button></div></section>';
  };
}

