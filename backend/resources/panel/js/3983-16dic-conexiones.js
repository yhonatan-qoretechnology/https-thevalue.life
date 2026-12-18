/* ==== 16 dic · Conexiones entre áreas: «Tu verdadero yo» ====
   El secreto de la app es ver dónde te contradices. Este motor lo hace solo, sin IA y en tu dispositivo:
   1. Lee lo que escribes en todos los módulos (los registros de «Mi análisis» + Abundancia, Emociones RAÍZ y Valores nuevos).
   2. En cada respuesta busca emociones (y el objeto del miedo: «miedo a que me digan que no»), creencias que limitan,
      valores en juego, dinero y heridas, y las manda a su área: si en Abundancia aparece un miedo, sale en Emociones.
   3. Compara lo que dices en los tests con lo que muestras al escribir, y los tests entre sí, y marca las contradicciones.
   Se ve: en cada módulo («Desde tus otras áreas»), en un aviso al guardar, en «Mi análisis › Tu verdadero yo»
   y en «Contradicciones» (junto a las de la IA). Las respuestas se citan con su registro, que se puede abrir. */

var TVCX = {sig:"", res:null, seen:null, lastToast:0};
var CX_AREAS = {emo:"Emociones", cre:"Creencias", val:"Valores", din:"Abundancia", per:"Perdón"};
var CX_AREA_GO = {"Emociones":"diario:emociones", "Creencias":"diario:creencias", "Valores":"diario:valores", "Abundancia":"diario:abundancia", "Perdón":"diario:perdon"};
var CX_SUB_AREA = {emociones:"Emociones", creencias:"Creencias", valores:"Valores", abundancia:"Abundancia", perdon:"Perdón"};
var CX_AREA_IC = {"Emociones":"activity", "Creencias":"bolt", "Valores":"shield", "Abundancia":"sparkles", "Perdón":"leaf"};

/* ---------- Texto: normalizado para buscar, original para mostrar ---------- */
function cxPrep(s){
  s = String(s || ""); var n = "", map = [];
  for(var i=0; i<s.length; i++){ var c = s.charAt(i).toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, ""); for(var j=0; j<c.length; j++){ n += c.charAt(j); map.push(i); } }
  map.push(s.length);
  return {s:s, n:n, map:map};
}
function cxOrig(P, a, b){ return P.s.slice(P.map[a], P.map[Math.min(b, P.map.length-1)]); }
function cxNegado(P, idx){ return /(^|\s)(no|nunca|sin|ya no|nada de|jamas)\s+((?!(y|o|pero|que|e|ni)\s)\S+\s+){0,2}$/.test(P.n.slice(Math.max(0, idx-22), idx)) && !/(^|\s)no\s+(y|o|pero|e|ni)\s/.test(P.n.slice(Math.max(0, idx-22), idx)); }
/* La frase (entre puntos) en la que está la coincidencia */
function cxFrase(P, idx, len){
  var a = idx, b = idx+len;
  while(a>0 && !/[.!?;\n]/.test(P.n.charAt(a-1))) a--;
  while(b<P.n.length && !/[.!?;\n]/.test(P.n.charAt(b))) b++;
  var t = cxOrig(P, a, b).replace(/^[\s,«»"]+|[\s,«»"]+$/g, "");
  if(t.length>160){ var c0 = Math.max(0, P.map[idx]-P.map[a]-60); t = (c0 ? "…" : "")+t.slice(c0, c0+150).trim()+"…"; }
  return t;
}
function cxObj(t){
  t = String(t || "").replace(/^\s+|\s+$/g, "").replace(/\s+(y|pero|porque|aunque|cuando)\s.*$/i, "");
  var w = t.split(/\s+/); if(w.length>9) t = w.slice(0, 9).join(" ")+"…";
  return t;
}

/* ---------- Léxicos ---------- */
var CX_EMO = [
  ["miedo", /\b(miedo|temor|panico|terror|me asusta|me asustan|asustad[oa]|aterrad[oa]|me aterra)/g],
  ["ansiedad", /\b(ansiedad|ansios[oa]|me preocupa|me preocupan|preocupad[oa]|preocupacion|nervios[oa]|intranquil)/g],
  ["inseguridad", /\b(insegur[oa]|inseguridad|no me siento capaz|dudo de mi)/g],
  ["verguenza", /\b(verguenza|avergonzad[oa]|me averguenz|humillad[oa]|ridicul[oa])/g],
  ["culpa", /\b(me siento culpable|siento culpa|tengo la culpa|me culpo|culpa mia|me arrepiento)/g],
  ["tristeza", /\b(triste|tristeza|llore|lloro|llorar|me dio pena|me da pena|siento pena)/g],
  ["enfado", /\b(enfad\w*|rabia|ira|furios[oa]|cabread[oa]|indignad[oa])\b/g],
  ["frustracion", /\b(frustr\w*|impotencia|impotente)/g],
  ["soledad", /\b(soledad|me siento sol[oa]|estoy sol[oa]|nadie me (apoya|ayuda|entiende|escucha))/g],
  ["envidia", /\b(envidia|envidio|envidios[oa])/g],
  ["celos", /\b(celos|celos[oa])\b/g],
  ["resentimiento", /\b(rencor|resentid[oa]|resentimiento|no (le|les|te) perdono|no puedo perdonar)/g],
  ["agobio", /\b(agobi\w*|estres|estresad[oa]|saturad[oa]|desbordad[oa]|no llego a todo|abrumad[oa])/g],
  ["desanimo", /\b(desanim\w*|sin ganas|desmotivad[oa]|tirar la toalla|me rindo)/g],
  ["decepcion", /\b(decepcion\w*|defraud\w*)/g],
  ["alegria", /\b(feliz|felicidad|alegria|alegre|content[oa])\b/g],
  ["orgullo", /\b(orgullos[oa]|me enorgullece)/g],
  ["gratitud", /\b(agradecid[oa]|gratitud|doy gracias)/g],
  ["serenidad", /\b(tranquil[oa]|en paz|calma|seren[oa])\b/g],
  ["esperanza", /\b(esperanza|ilusion|ilusionad[oa])\b/g]
];
var CX_OBJ = [
  ["miedo", /(?:miedo|temor|panico|terror)\s+(a|de|al|del)\s+((?:que\s+)?[^.,;:!?\n]{3,90})/g],
  ["miedo", /me (?:da|dan|daba|daban) miedo\s+()([^.,;:!?\n]{3,90})/g],
  ["miedo", /me (?:asusta|asustan|aterra)\s+()([^.,;:!?\n]{3,90})/g],
  ["ansiedad", /me preocupan?\s+()([^.,;:!?\n]{3,90})/g],
  ["verguenza", /verguenza\s+(de|a|al)\s+([^.,;:!?\n]{3,90})/g],
  ["culpa", /me siento culpable\s+(de|por)\s+([^.,;:!?\n]{3,90})/g]
];
/* Creencias que limitan; el id enlaza con el test de Creencias (lim1…lim37). Las más concretas, primero. */
var CX_CRE = [
  ["lim20", /\bno (me )?merezco (prosperar|ganar|cobrar|tener dinero|ser ric[oa]|tanto)\w*/g],
  ["lim18", /\b(nadie me va a pagar\w*|no me van a pagar|no se (ganar|hacer) dinero|no soy capaz de (ganar|generar)\w*)/g],
  ["lim17", /\b(nunca (hay|tengo|tendre|habra) (suficiente|bastante|dinero)|no (me )?(alcanza|llega) (el dinero|para nada)|no llego a fin de mes|no hay (suficiente|para todos))/g],
  ["lim15", /\bel dinero (es (malo|sucio)|corrompe)/g],
  ["lim16", /\b(los ricos|la gente con dinero|tener dinero) (son|es|te hace) (egoistas?|mal[oa]s?|avar[oa]s?)/g],
  ["lim19", /\bpara ganar dinero hay que (trabajar|sacrificar|matarse)\w*/g],
  ["lim1", /\b(no soy suficiente|no soy (lo )?bastante \w+|no doy la talla|no valgo( nada| lo suficiente| para \w+)?)/g],
  ["lim2", /\b(no soy capaz|no (voy a )?poder hacerlo|no puedo con (esto|todo|ello)|no lo voy a conseguir)/g],
  ["lim3", /\bno tengo talento/g],
  ["lim4", /\bno (me )?merezco\b/g],
  ["lim6", /\b(no puedo cambiar|siempre he sido asi|soy asi y punto)/g],
  ["lim7", /\bno tengo nada (que ofrecer|especial|que aportar)/g],
  ["lim8", /\bsiempre (me equivoco|cometo errores|lo hago mal|me sale mal)/g],
  ["lim9", /\bel exito es (solo )?para (unos pocos|otros)/g],
  ["lim12", /\b(soy un fracaso|soy una fracasada|si fracaso no valgo)/g],
  ["lim13", /\b(ya es|es) (demasiado )?tarde para \w+/g],
  ["lim21", /\b(nadie me (va a )?querer|no encontrare a nadie)/g],
  ["lim23", /\b(no (puedo )?confiar en nadie|no se puede confiar|no me fio de nadie)/g],
  ["lim24", /\btengo que cambiar para que me quieran/g],
  ["lim29", /\bno hay (oportunidades|salida|trabajo|nada que hacer)/g],
  ["lim30", /\b(todo es una competencia|o ganas o pierdes)/g],
  ["lim32", /\b(soy|ya soy|estoy) (demasiado|muy) (mayor|viej[oa])/g],
  ["lim33", /\bno (puedo|se) aprender/g],
  ["lim36", /\bno tengo (disciplina|constancia|fuerza de voluntad)/g],
  ["lim37", /\bnunca (voy a )?(cambiar|conseguire cambiar)/g],
  ["gen", /\b(nunca (voy a|podre|lo lograre|lo conseguire)|no sirvo para \w+)/g]
];
/* Valores: lo que muestra que un valor no se está viviendo */
var CX_VAL = [
  ["honestidad", /\b(menti|miento|le menti|les menti|oculte|no dije la verdad|engane)\b/g],
  ["responsabilidad", /\b(lo dejo para (despues|manana|luego)|lo deje para (despues|manana|luego)|procrastin\w*|no cumpli)/g],
  ["perseverancia", /\b(lo abandone|lo deje a medias|tire la toalla|no termino nada)/g],
  ["valentia", /\b(no me atrevo|no me atrevi|me da miedo (hablar|pedir|decir|preguntar|arriesgar)|evito (hablar|pedir|decir|conflictos|arriesgar))/g],
  ["respeto", /\b(le grite|les grite|falte (al|el) respeto|insulte)/g],
  ["generosidad", /\b(me lo guardo|no comparto|no quiero compartir)/g],
  ["familia", /\bno (tengo|paso|dedico) tiempo (para|con|a) (mi familia|mis hijos|mi pareja|los mios)/g],
  ["autocuidado", /\b(no descanso|duermo (muy )?poco|estoy agotad[oa]|no me cuido)/g],
  ["autenticidad", /\b(finjo|aparento|hago como que|me pongo una mascara)/g]
];
var CX_DIN = /\b(dinero|deudas?|sueldo|salario|ingresos|ahorr\w*|gast(o|os|e|ar|amos)|pagar|cobrar|precio|factur\w*|alquiler|hipoteca|fin de mes|no me alcanza|escasez|ganar (mas|dinero))\b/g;
var CX_PER = /\b(?:(mi|mis|el|la|los|las)\s+(\w+)\s+)?(me hizo dano|me hirio|me traiciono|me fallo|me abandono|me engano|me humillo|no (?:le|les|te) perdono|le guardo rencor)/g;

/* ---------- Registros extra (lo nuevo del 16 dic) ---------- */
function cxExtra(C){
  function add(d, m, t, x){
    t = tvMxTxt(t, 600); if(t.length<4) return;
    var key = m+"|"+(d || "")+"|"+t, id = tvMxHash(key);
    while(C.byId[id]){ if(C.byId[id].t===t) return; id = tvMxHash(id+key); }
    var r = {id:id, d:d || "", m:m, t:t, txt:true}; if(x) Object.keys(x).forEach(function(k){ r[k] = x[k]; });
    C.list.push(r); C.byId[id] = r;
  }
  function day(x){ return tvMxDay(x) || ""; }
  /* Abundancia */
  var ab = (state.abundanciaMod || {}).v2;
  if(ab && typeof AB2_CAT!=="undefined"){
    Object.keys(ab.temas || {}).forEach(function(id){ var t = ab.temas[id], p = ab2Q(id); if(!t || !p) return;
      (t.sesiones || []).forEach(function(s){
        add(s.fecha, "Abundancia", "Tema «"+p.tema+"», pregunta "+s.dia+" ("+s.pregunta+"): «"+s.respuesta+"»"+(typeof s.especial==="string" ? " · su plan: «"+s.especial+"»" : ""),
          {g:"ab2", resp:s.respuesta+(typeof s.especial==="string" ? ". "+s.especial : ""), src:"Abundancia › "+p.tema+", pregunta "+s.dia, k:s.dia, tema:id});
      }); });
    (AB2_CAT.ejercicios || []).forEach(function(e){ var x = (ab.ejercicios || {})[e.id]; if(!x || !x.fecha) return;
      e.f.forEach(function(f, j){ if(String(x[j] || "").trim()) add(x.fecha, "Abundancia", "Ejercicio «"+e.n+"» · "+f+": «"+x[j]+"»", {g:"ab2", resp:x[j], src:"Abundancia › "+e.n}); }); });
    var T = (ab.tests || []), L = T[T.length-1];
    if(L && Array.isArray(L.respuestas)){ var R = ab2Calc(L.respuestas); if(R){ var P = ab2Perfil(R);
      add(L.fecha, "Abundancia", "Test de abundancia: índice "+Math.round(R.ica)+" %; lo más alto: "+P.fortalezas.slice(0, 3).map(function(x){ return x.tema+" "+x.porcentaje+" %"; }).join(", ")+"; lo más bajo: "+P.a_desarrollar.slice(0, 3).map(function(x){ return x.tema+" "+x.porcentaje+" %"; }).join(", ")+".", {g:"ab2t", txt:false, src:"Abundancia › Test"}); } }
  }
  /* Emociones (registro, Método RAÍZ y su práctica) */
  if(typeof erM==="function" && state.emocionesMem){
    var E = erM(), EN = function(id){ return (typeof EM_EMO!=="undefined" && EM_EMO[id]) ? EM_EMO[id].n : id; };
    (E.reg || []).forEach(function(r){ if(!String(r.desc || "").trim()) return;
      add(r.date, "Emociones", "Registro de emociones ("+(r.emos || []).map(function(x){ return EN(x.id); }).join(", ")+")"+(r.quien ? " con "+r.quien : "")+": «"+r.desc+"»", {g:"emo2", emos:(r.emos || []).map(function(x){ return x.id; }), resp:r.desc, src:"Emociones › Registro"}); });
    (E.raiz || []).forEach(function(P){ var a = P.a || {};
      Object.keys(a).forEach(function(k){ var v = a[k]; if(typeof v==="string" && v.trim().length>=3) add(day(P.start), "Emociones", "Método RAÍZ con "+EN(P.emo)+": «"+v+"»", {g:"raiz", emo:P.emo, resp:v, src:"Emociones › Método RAÍZ ("+EN(P.emo)+")"}); });
      var d = (P.prac || {}).d || {}; Object.keys(d).forEach(function(f){ var x = d[f] || {}; ["apar","senal","mirada","resp","txt"].forEach(function(k){ if(typeof x[k]==="string" && x[k].trim().length>=3) add(f, "Emociones", "Práctica con "+EN(P.emo)+": «"+x[k]+"»", {g:"raiz", emo:P.emo, resp:x[k], src:"Emociones › Práctica ("+EN(P.emo)+")"}); }); });
    });
    var t2 = E.t2 || [], u = t2[t2.length-1];
    if(u && u.v){ var ks = Object.keys(u.v).sort(function(a, b){ return u.v[b]-u.v[a]; });
      add(day(u.at), "Emociones", "Test de emociones: las más presentes: "+ks.slice(0, 4).map(function(k){ return EN(k)+" "+u.v[k]+" %"; }).join(", ")+"; las menos: "+ks.slice(-3).map(function(k){ return EN(k)+" "+u.v[k]+" %"; }).join(", ")+".", {g:"emo2t", txt:false, src:"Emociones › Test"}); }
  }
  /* Valores (sistema nuevo) */
  if(typeof vsM==="function" && state.valoresDiario){
    var V = vsM();
    (V.trab || []).forEach(function(t){ var n = vsNombre(t.id);
      Object.keys(t.f || {}).forEach(function(i){ var v = t.f[i]; if(String(v || "").trim().length>=3) add(t.start, "Valores", "Sobre el valor «"+n+"» ("+((VS_FASES[i] || {}).t || "")+"): «"+v+"»", {g:"val2", val:t.id, resp:v, src:"Valores › "+n}); });
      Object.keys(t.p || {}).forEach(function(f){ ((t.p[f] || {}).r || []).forEach(function(v, j){ if(String(v || "").trim().length>=3) add(f, "Valores", "Práctica de «"+n+"» ("+((VS_PRAC[j] || {}).t || "")+"): «"+v+"»", {g:"val2", val:t.id, resp:v, src:"Valores › Práctica de "+n}); }); });
    });
    var VT = vsLast();
    if(VT && VT.v){ var vk = Object.keys(VT.v).sort(function(a, b){ return VT.v[b]-VT.v[a]; });
      add(day(VT.at), "Valores", "Test de valores: los que más vive: "+vk.slice(0, 4).map(function(k){ return vsNombre(k)+" "+VT.v[k]+" %"; }).join(", ")+"; los que menos: "+vk.slice(-3).map(function(k){ return vsNombre(k)+" "+VT.v[k]+" %"; }).join(", ")+".", {g:"val2t", txt:false, src:"Valores › Test"}); }
  }
  /* Creencias: el test */
  if(typeof crmTestScores==="function" && state.creenciasMod){
    var S = crmTestScores(), sk = Object.keys(S);
    if(sk.length){ var pos = function(k){ return Math.round(100 - S[k]*10); }, so = sk.slice().sort(function(a, b){ return pos(b)-pos(a); });
      add(day((crmMem().test || {}).date), "Creencias", "Test de creencias: con lo que más se identifica: "+so.slice(0, 4).map(function(k){ return "«"+p17Pos({id:k})+"» "+pos(k)+" %"; }).join(", ")+"; con lo que menos: "+so.slice(-3).map(function(k){ return "«"+p17Pos({id:k})+"» "+pos(k)+" %"; }).join(", ")+".", {g:"cret", txt:false, src:"Creencias › Test"}); }
  }
  C.list.sort(function(a, b){ return a.d<b.d ? 1 : a.d>b.d ? -1 : 0; });
}
(function(prev){
  tvMxRecords = function(){
    var C = prev.apply(this, arguments);
    if(C && !C._cx){ C._cx = true; try{ cxExtra(C); }catch(e){ console.error("conexiones: registros", e); } }
    return C;
  };
})(tvMxRecords);

/* ---------- Qué dice cada respuesta ---------- */
function cxTextoDe(r){
  if(r.resp) return String(r.resp);
  if(!r.txt) return "";
  var t = String(r.t || ""), seg = t.match(/«[^»]+»/g);
  return seg ? seg.map(function(x){ return x.slice(1, -1); }).join(". ") : t;
}
function cxDetect(r){
  var txt = cxTextoDe(r); if(txt.length<3) return [];
  var P = cxPrep(txt), out = [], m, used = {};
  function hit(o){ out.push(o); }
  /* Objetos: «miedo a…», «me preocupa…» */
  CX_OBJ.forEach(function(x){ x[1].lastIndex = 0;
    while((m = x[1].exec(P.n))){ if(cxNegado(P, m.index)) continue;
      var g2 = m[2], st = m.index + m[0].length - g2.length, obj = cxObj(cxOrig(P, st, st+g2.length)), prep = m[1] || "";
      if(!obj) continue; used[x[0]] = true;
      var tit = x[0]==="miedo" ? "Miedo "+(prep || "a")+" «"+obj+"»" : x[0]==="ansiedad" ? "Te preocupa «"+obj+"»" : x[0]==="verguenza" ? "Vergüenza "+(prep || "de")+" «"+obj+"»" : "Culpa "+(prep || "por")+" «"+obj+"»";
      hit({k:"emo", id:x[0], t:tit, obj:obj, f:cxFrase(P, m.index, m[0].length)}); } });
  CX_EMO.forEach(function(x){ if(used[x[0]]) return; x[1].lastIndex = 0;
    while((m = x[1].exec(P.n))){ if(cxNegado(P, m.index)) continue;
      var en = (typeof EM_EMO!=="undefined" && EM_EMO[x[0]]) ? EM_EMO[x[0]].n : x[0];
      hit({k:"emo", id:x[0], t:en, f:cxFrase(P, m.index, m[0].length)}); break; } });
  var fr = {};
  CX_CRE.forEach(function(x){ x[1].lastIndex = 0;
    while((m = x[1].exec(P.n))){ var f = cxFrase(P, m.index, m[0].length); if(fr[f]) continue; fr[f] = 1;
      hit({k:"cre", id:x[0], t:"«"+f+"»", f:f}); } });
  CX_VAL.forEach(function(x){ x[1].lastIndex = 0;
    if((m = x[1].exec(P.n))){ var vn = typeof vsNombre==="function" ? vsNombre(x[0]) : x[0];
      hit({k:"val", id:x[0], t:vn+": "+cxOrig(P, m.index, m.index+m[0].length), f:cxFrase(P, m.index, m[0].length)}); } });
  CX_DIN.lastIndex = 0;
  if((m = CX_DIN.exec(P.n))){ var esc0 = /no me alcanza|fin de mes|escasez|deuda/.test(P.n);
    hit({k:"din", id:/deuda/.test(P.n) ? "deudas" : esc0 ? "escasez" : "dinero", t:/deuda/.test(P.n) ? "Deudas" : esc0 ? "Sensación de escasez" : "Dinero", f:cxFrase(P, m.index, m[0].length)}); }
  CX_PER.lastIndex = 0;
  if((m = CX_PER.exec(P.n)) && !cxNegado(P, m.index)){ var quien = m[2] ? cxOrig(P, m.index, m.index+(m[1] ? m[1].length+1 : 0)+m[2].length).trim() : "";
    hit({k:"per", id:"herida", t:quien ? "Herida con «"+quien+"»" : "Algo que te hirió", f:cxFrase(P, m.index, m[0].length)}); }
  return out;
}
/* Áreas de origen: el módulo del registro (los cursos de ICP cuentan como su área) */
function cxAreaDe(m){
  m = String(m || "");
  if(/Emoci/.test(m)) return "Emociones"; if(/Creencia|Pensamiento/.test(m)) return "Creencias"; if(/Valor/.test(m)) return "Valores";
  if(/Abundancia/.test(m)) return "Abundancia"; if(/Perd/.test(m)) return "Perdón"; return m;
}

/* ---------- Resultado: hallazgos por área, contradicciones y patrones ---------- */
function cxRun(){
  var C = tvMxRecords(), sig = TVMX.sig+"|"+C.list.length;
  if(TVCX.res && TVCX.sig===sig) return TVCX.res;
  var list = tvMxIncluded(C.list), H = [], by = {}, emoN = {}, emoReg = {}, creBy = {}, valBy = {}, edges = {};
  Object.keys(CX_AREAS).forEach(function(k){ by[CX_AREAS[k]] = []; });
  list.forEach(function(r){
    if(r.g==="emo" && r.emo) emoReg[r.emo] = (emoReg[r.emo] || 0)+1;
    if(r.g==="emo2") (r.emos || []).forEach(function(e){ emoReg[e] = (emoReg[e] || 0)+1; });
    var src = cxAreaDe(r.m);
    cxDetect(r).forEach(function(h){
      var dest = CX_AREAS[h.k], o = {id:r.id+":"+h.k+":"+h.id+":"+tvMxHash(h.t), k:h.k, key:h.id, t:h.t, f:h.f, obj:h.obj || null, dest:dest, src:src, m:r.m, label:r.src || r.m, d:r.d, rid:r.id, cross:src!==dest};
      H.push(o); by[dest].push(o);
      if(h.k==="emo") emoN[h.id] = (emoN[h.id] || []).concat([o]);
      if(h.k==="cre") creBy[h.id] = (creBy[h.id] || []).concat([o]);
      if(h.k==="val") valBy[h.id] = (valBy[h.id] || []).concat([o]);
      if(o.cross){ var ek = src+"→"+dest; (edges[ek] = edges[ek] || {a:src, b:dest, n:0, t:{}}).n++; edges[ek].t[h.k==="emo" ? (EM_EMO[h.id] ? EM_EMO[h.id].n : h.id) : h.k==="cre" ? "creencias" : h.k==="val" ? "valores" : h.k==="din" ? "dinero" : "heridas"] = 1; }
    });
  });
  var res = {H:H, by:by, emoN:emoN, emoReg:emoReg, creBy:creBy, valBy:valBy, edges:Object.keys(edges).map(function(k){ return edges[k]; }).sort(function(a, b){ return b.n-a.n; }), n:list.filter(function(r){ return r.txt; }).length};
  res.contra = cxContras(res, C); res.patrones = cxPatrones(res);
  TVCX.res = res; TVCX.sig = sig;
  return res;
}
function cxEv(arr, n){ var s = {}, o = []; (arr || []).forEach(function(h){ if(!s[h.rid]){ s[h.rid] = 1; o.push(h.rid); } }); return o.slice(0, n || 4); }
function cxDonde(arr){ var s = {}; (arr || []).forEach(function(h){ s[h.src] = 1; }); var k = Object.keys(s); return k.length>1 ? k.slice(0, -1).join(", ")+" y "+k[k.length-1] : k[0] || ""; }
function cxRidOf(C, g){ for(var i=0; i<C.list.length; i++) if(C.list[i].g===g) return C.list[i].id; return null; }
function cxContras(R, C){
  var out = [];
  function add(o){ o.tipo = "contra"; o.auto = true; out.push(o); }
  /* Test de Creencias frente a lo que escribes */
  var S = (typeof crmTestScores==="function" && state.creenciasMod) ? crmTestScores() : {}, tCre = cxRidOf(C, "cret");
  Object.keys(R.creBy).forEach(function(lim){
    if(S[lim]==null) return; var pos = Math.round(100 - S[lim]*10); if(pos<70) return;
    var H = R.creBy[lim];
    add({key:"cx:cre:"+lim, titulo:"«"+p17Pos({id:lim})+"»: lo afirmas en el test, pero no en lo que escribes", dice:"En el test de Creencias te identificas un "+pos+" % con «"+p17Pos({id:lim})+"».",
      hace:"En "+cxDonde(H)+" escribiste: «"+H[0].f+"».", pregunta:"¿Cuál de las dos frases se parece más a lo que haces cuando nadie te ve?", ev:[tCre].concat(cxEv(H, 3)).filter(Boolean), conf:H.length>1 ? "alta" : "media", areas:["Creencias", H[0].src]});
  });
  /* Test de Emociones frente a lo que escribes */
  var ET = (typeof erTests==="function" && state.emocionesMem) ? erTests() : [], EL = ET[ET.length-1], tEmo = cxRidOf(C, "emo2t");
  if(EL && EL.v) Object.keys(R.emoN).forEach(function(id){
    var v = EL.v[id], H = R.emoN[id].filter(function(h){ return h.src!=="Emociones"; }); if(v==null || v>30 || H.length<2 || !EM_EMO[id] || EM_EMO[id].v!=="-") return;
    add({key:"cx:emo:"+id, titulo:"Dices que casi no sientes "+tvMxLow(EM_EMO[id].n)+", pero aparece en lo que escribes", dice:"En el test de Emociones la marcaste en un "+v+" %.",
      hace:"Aparece en "+H.length+" de tus respuestas, en "+cxDonde(H)+". Por ejemplo: «"+H[0].f+"».", pregunta:"¿Puede que la sientas más de lo que crees y la estés tapando?", ev:[tEmo].concat(cxEv(H, 3)).filter(Boolean), conf:H.length>2 ? "alta" : "media", areas:["Emociones", H[0].src]});
  });
  /* Test de Valores frente a lo que haces */
  var VT = (typeof vsLast==="function" && state.valoresDiario) ? vsLast() : null, tVal = cxRidOf(C, "val2t");
  if(VT && VT.v) Object.keys(R.valBy).forEach(function(id){
    var v = VT.v[id], H = R.valBy[id]; if(v==null || v<80) return;
    add({key:"cx:val:"+id, titulo:"«"+vsNombre(id)+"»: dices que lo vives, pero tus respuestas muestran otra cosa", dice:"En el test de Valores te identificas un "+v+" % con «"+vsNombre(id)+"».",
      hace:"En "+cxDonde(H)+": «"+H[0].f+"».", pregunta:"¿Qué tendría que cambiar esta semana para que tu respuesta y tu test digan lo mismo?", ev:[tVal].concat(cxEv(H, 3)).filter(Boolean), conf:H.length>1 ? "alta" : "media", areas:["Valores", H[0].src]});
  });
  /* Test de Abundancia frente a lo que escribes */
  var ab = (state.abundanciaMod || {}).v2, AT = ab && ab.tests && ab.tests.length ? ab.tests[ab.tests.length-1] : null, tAb = cxRidOf(C, "ab2t");
  if(AT && typeof ab2QIdx==="function"){
    var A = function(q){ var i = ab2QIdx(q); return i>=0 ? AT.respuestas[i] : null; };
    var AB_OPP = [
      ["q3", function(h){ return h.k==="emo" && h.key==="envidia" || /\b(los demas|otros) (tienen|ganan|viven) (mas|mejor)|me comparo|voy por detras/.test(cxPrep(h.f).n); }, "Dejar de compararme"],
      ["q4", function(h){ return h.k==="emo" && h.key==="envidia"; }, "Celebrar el éxito ajeno"],
      ["q2", function(h){ return h.k==="cre" && /lim2|lim6|lim37|gen/.test(h.key); }, "Creer que puedo mejorar"],
      ["q7", function(h){ return h.k==="val" && h.key==="responsabilidad"; }, "De la idea a la acción"],
      ["q10", function(h){ return h.k==="val" && h.key==="valentia" || h.k==="emo" && h.key==="miedo" && /arriesg|riesgo|perder/.test(cxPrep(h.t).n); }, "Asumir riesgos calculados"],
      ["q11", function(h){ return h.k==="cre" && h.key==="lim18"; }, "Generar ingresos con lo que sé"],
      ["q13", function(h){ return /compre sin pensar|gaste de mas|gasto impulsiv|me lo gaste todo/.test(cxPrep(h.f).n); }, "Controlar el gasto impulsivo"],
      ["q17", function(h){ return /no pido ayuda|me cuesta pedir|no me gusta pedir|verguenza (de|a) pedir/.test(cxPrep(h.f).n); }, "Pedir y aceptar ayuda"],
      ["q18", function(h){ return h.k==="val" && h.key==="familia"; }, "Tiempo con quien importa"],
      ["q22", function(h){ return h.k==="val" && h.key==="autocuidado" || h.k==="emo" && h.key==="agobio"; }, "Cuidar mi energía"]
    ];
    AB_OPP.forEach(function(x){
      var v = A(x[0]); if(v==null || v<70) return;
      var H = R.H.filter(x[1]); if(!H.length) return;
      add({key:"cx:ab:"+x[0], titulo:"«"+x[2]+"»: te pones un "+v+" %, pero lo que escribes no encaja", dice:"En el test de Abundancia te das un "+v+" % en «"+ab2Q(x[0]).pregunta+"»",
        hace:"En "+cxDonde(H)+": «"+H[0].f+"».", pregunta:"Si alguien te observara una semana, ¿qué nota te pondría aquí?", ev:[tAb].concat(cxEv(H, 3)).filter(Boolean), conf:H.length>1 ? "alta" : "media", areas:["Abundancia", H[0].src]});
    });
  }
  /* Un test frente a otro */
  if(AT || VT || Object.keys(S).length){
    var abv = function(q){ return AT && typeof ab2QIdx==="function" ? AT.respuestas[ab2QIdx(q)] : null; }, vv = function(id){ return VT && VT.v ? VT.v[id] : null; }, cp = function(l){ return S[l]!=null ? Math.round(100 - S[l]*10) : null; };
    var X = [
      [vv("familia"), 80, abv("q18"), 40, "Valores", "Abundancia", "La familia es lo que más te importa, pero le dedicas poco tiempo", "En Valores te identificas un "+vv("familia")+" % con «Familia».", "En Abundancia te das un "+abv("q18")+" % en «Tiempo con quien importa»."],
      [vv("autocuidado"), 80, abv("q22"), 40, "Valores", "Abundancia", "Dices que te cuidas, pero no cuidas tu energía", "En Valores te identificas un "+vv("autocuidado")+" % con «Autocuidado».", "En Abundancia te das un "+abv("q22")+" % en «Cuidar mi energía»."],
      [vv("prosperidad"), 80, cp("lim15"), 30, "Valores", "Creencias", "Quieres prosperar, pero crees que el dinero es malo", "En Valores te identificas un "+vv("prosperidad")+" % con «Prosperidad».", "En Creencias solo te identificas un "+cp("lim15")+" % con «El dinero es una herramienta que puede hacer bien»."],
      [cp("lim18"), 70, abv("q11"), 30, "Creencias", "Abundancia", "Te ves capaz de generar riqueza, pero no generas ingresos con lo que sabes", "En Creencias te identificas un "+cp("lim18")+" % con «Soy capaz de generar riqueza».", "En Abundancia te das un "+abv("q11")+" % en «Generar ingresos con lo que sé»."],
      [vv("perseverancia"), 80, abv("q7"), 35, "Valores", "Abundancia", "Te consideras constante, pero tus ideas no pasan a la acción", "En Valores te identificas un "+vv("perseverancia")+" % con «Perseverancia».", "En Abundancia te das un "+abv("q7")+" % en «De la idea a la acción»."],
      [vv("valentia"), 80, abv("q10"), 35, "Valores", "Abundancia", "Te ves valiente, pero evitas arriesgarte", "En Valores te identificas un "+vv("valentia")+" % con «Valentía».", "En Abundancia te das un "+abv("q10")+" % en «Asumir riesgos calculados»."],
      [vv("generosidad"), 80, abv("q16"), 35, "Valores", "Abundancia", "Te ves generoso, pero tus relaciones no son de ida y vuelta", "En Valores te identificas un "+vv("generosidad")+" % con «Generosidad».", "En Abundancia te das un "+abv("q16")+" % en «Relaciones de beneficio mutuo»."]
    ];
    var rid = {"Valores":tVal, "Abundancia":tAb, "Creencias":tCre};
    X.forEach(function(x, i){ if(x[0]==null || x[2]==null || x[0]<x[1] || x[2]>x[3]) return;
      add({key:"cx:tt:"+i, titulo:x[6], dice:x[7], hace:x[8], pregunta:"¿Cuál de los dos números describe mejor tu última semana?", ev:[rid[x[4]], rid[x[5]]].filter(Boolean), conf:"media", areas:[x[4], x[5]]}); });
  }
  return out;
}
function cxPatrones(R){
  var out = [];
  Object.keys(R.emoN).forEach(function(id){
    var e = EM_EMO[id]; if(!e || e.v!=="-") return;
    var H = R.emoN[id].filter(function(h){ return h.src!=="Emociones"; });
    if(H.length>=2 && !R.emoReg[id]) out.push({key:"cx:pe:"+id, tipo:"patron", titulo:e.n+" aparece en "+cxDonde(H)+", pero nunca lo has registrado en Emociones", texto:H.length+" respuestas lo muestran. Registrarlo te ayuda a entender cuándo aparece y qué haces con ello.", ev:cxEv(H, 4), conf:"media"});
  });
  return out;
}
/* Las contradicciones automáticas también salen en «Contradicciones» y llegan a la IA */
(function(prev){
  tvMxSignals = function(){
    var s = prev.apply(this, arguments) || [];
    try{ var R = cxRun(), have = {}; s.forEach(function(x){ have[x.key] = 1; });
      R.contra.concat(R.patrones).forEach(function(x){ if(!have[x.key]) s.push(x); }); }catch(e){ console.error("conexiones: señales", e); }
    return s;
  };
})(tvMxSignals);

/* ---------- En cada módulo: «Desde tus otras áreas» ---------- */
function cxFecha(d){ return d ? (typeof tvShortDate==="function" ? tvShortDate(d) : d) : "sin fecha"; }
function cxY(a){ return a.length>1 ? a.slice(0, -1).join(", ")+" y "+a[a.length-1] : (a[0] || ""); }
function cxItemHTML(h){
  return '<li class="cx-item is-'+h.k+'"><div class="cx-item-t"><b>'+esc(h.t)+(h.n>1 ? ' <span class="cx-x">×'+h.n+'</span>' : '')+'</b>'+(h.k!=="cre" ? '<q>'+esc(h.f)+'</q>' : '')+'</div>'+
    '<span class="cx-src">'+iconSVG(CX_AREA_IC[h.src] || (TVMX_MOD_ICON[h.m] || "book"), 12)+'<span>'+esc(h.label)+' · '+esc(cxFecha(h.d))+'</span></span>'+
    '<button type="button" class="cx-see" data-mx-ev="'+h.rid+'" aria-label="Ver la respuesta completa">'+iconSVG("eye", 14)+'</button></li>';
}
function cxCardHTML(area, open){
  var R = cxRun(), L = (R.by[area] || []).filter(function(h){ return h.cross; });
  var C = R.contra.filter(function(c){ return (c.areas || []).indexOf(area)>=0; });
  if(!L.length && !C.length) return "";
  /* Lo mismo repetido se agrupa («×3»); primero lo que tiene objeto, luego lo difícil, luego lo demás */
  var G = {}, U = []; L.forEach(function(h){ var k = h.k+"|"+h.t; if(!G[k]){ G[k] = Object.assign({}, h, {n:0, rids:{}}); U.push(G[k]); } if(!G[k].rids[h.rid]){ G[k].rids[h.rid] = 1; G[k].n++; } });
  function peso(h){ return (h.obj ? 0 : 2) + (h.k==="emo" && EM_EMO[h.key] && EM_EMO[h.key].v!=="-" ? 2 : 0) + (h.k==="emo" ? 0 : 1); }
  U.sort(function(a, b){ return peso(a)-peso(b) || b.n-a.n || (a.d<b.d ? 1 : -1); });
  var srcs = {}; U.forEach(function(h){ srcs[h.src] = 1; });
  var kinds = {emo:"emociones", cre:"creencias", val:"valores en juego", din:"temas de dinero", per:"heridas"}, kk = {}; U.forEach(function(h){ kk[kinds[h.k]] = 1; });
  return '<details class="card cx-card"'+(open ? ' open' : '')+'><summary><span class="cx-ic">'+iconSVG("layers", 18)+'</span><div><b>Desde tus otras áreas</b>'+
      '<span class="sub">'+(U.length ? 'Lo que escribes en '+esc(cxY(Object.keys(srcs)))+' habla de tus '+esc(cxY(Object.keys(kk)))+'.' : '')+
      (C.length ? ' '+C.length+(C.length===1 ? ' posible contradicción.' : ' posibles contradicciones.') : '')+'</span></div><span class="cx-n">'+(U.length+C.length)+'</span>'+iconSVG("chevronDown", 16)+'</summary>'+
    '<div class="cx-body">'+(U.length ? '<ul class="cx-list">'+U.slice(0, 8).map(cxItemHTML).join('')+'</ul>' : '')+
    (C.length ? '<div class="cx-contras">'+C.slice(0, 3).map(function(c){ return '<div class="cx-contra"><span class="cx-neq">≠</span><div><b>'+esc(c.titulo)+'</b><p><span>Dices:</span> '+esc(c.dice)+'</p><p><span>Muestras:</span> '+esc(c.hace)+'</p></div></div>'; }).join('')+'</div>' : '')+
    '<button type="button" class="fz-link cx-more" data-mx-go="conexiones">Ver tu verdadero yo '+iconSVG("chevronRight", 13)+'</button></div></details>';
}
function cxDecorate(){
  if(state.activeTab!=="diario") return;
  var area = CX_SUB_AREA[state.diarioSubtab]; if(!area) return;
  var main = document.getElementById("main"); if(!main || main.querySelector(".cx-card") || main.querySelector(".p12-page")) return;
  var page = main.querySelector(".val-page"); if(!page) return;
  var act = main.querySelector(".active[data-diario-module-tab]"), view = act ? act.getAttribute("data-diario-module-tab") : "inicio";
  /* Solo en las vistas de resumen; nunca en mitad de una pregunta */
  if(["inicio","descripcion","mis","registro","evolucion","resultados","evaluacion"].indexOf(view)<0) return;
  var h = ""; try{ h = cxCardHTML(area, view==="inicio" || view==="descripcion"); }catch(e){ console.error("conexiones: tarjeta", e); return; }
  if(!h) return;
  var anchor = page.querySelector(":scope > .vs-steps, :scope > .fz-next");
  if(anchor) anchor.insertAdjacentHTML("afterend", h); else page.insertAdjacentHTML("afterbegin", h);
}
/* Aviso al guardar: «Conectado con Emociones: miedo a…» */
function cxAviso(){
  if(typeof tvMxReady==="function" && !tvMxReady()) return;
  var R; try{ R = cxRun(); }catch(e){ return; }
  var ids = {}; R.H.forEach(function(h){ if(h.cross) ids[h.id] = h; });
  if(!TVCX.seen){ TVCX.seen = ids; return; }
  /* Solo avisa de lo que se acaba de escribir (hoy), no de lo que llega al cargar los datos */
  var hoy = todayISO(), nuevos = [];
  Object.keys(ids).forEach(function(k){ if(TVCX.seen[k]) return; if(ids[k].d===hoy) nuevos.push(ids[k]); else TVCX.seen[k] = ids[k]; });
  if(!nuevos.length) return;
  /* Si acaba de salir otro aviso, espera: así no se pierde ninguno */
  var wait = 1700 - (Date.now()-TVCX.lastToast);
  if(wait>0){ clearTimeout(TVCX.t); TVCX.t = setTimeout(cxAviso, wait); return; }
  nuevos.forEach(function(h){ TVCX.seen[h.id] = h; });
  var P = {emo:1, cre:2, val:3, per:4, din:5}; nuevos.sort(function(a, b){ return ((a.obj ? 0 : 1)+P[a.k]*2) - ((b.obj ? 0 : 1)+P[b.k]*2); });
  TVCX.lastToast = Date.now();
  var h = nuevos[0], dest = {}; nuevos.forEach(function(x){ dest[x.dest] = 1; });
  tvToast("Conectado con "+cxY(Object.keys(dest))+": "+(h.t.charAt(0)==="«" ? h.t.slice(1, -1) : h.t)+(nuevos.length>1 ? " y "+(nuevos.length-1)+" más" : ""), "ok");
}
(function(){
  function start(){
    var main = document.getElementById("main"); if(!main) return setTimeout(start, 400);
    new MutationObserver(function(){ try{ cxDecorate(); }catch(e){ console.error("conexiones", e); } setTimeout(cxAviso, 1400); }).observe(main, {childList:true});
  }
  if(document.readyState==="loading") document.addEventListener("DOMContentLoaded", start); else start();
})();

/* ---------- «Mi análisis › Tu verdadero yo» ---------- */
TVMX_SUBS.splice(1, 0, {id:"conexiones", label:"Tu verdadero yo", icon:"compass", t:"Tu verdadero yo"});
ANALISIS_SUBTABS.splice(1, 0, {id:"conexiones", label:"Tu verdadero yo"}); ANALISIS_SUBTAB_ICON.conexiones = "compass"; ANALISIS_SUBTAB_TITLE.conexiones = ["Tu verdadero yo", ""];
function cxGraphHTML(R){
  var E = R.edges.slice(0, 14); if(!E.length) return '<p class="sub">Aún no hay conexiones entre tus áreas.</p>';
  var nodes = {}; E.forEach(function(e){ nodes[e.a] = (nodes[e.a] || 0)+e.n; nodes[e.b] = (nodes[e.b] || 0)+e.n; });
  var N = Object.keys(nodes), W = 360, Hh = 300, cx = W/2, cy = Hh/2, rad = 112, pos = {}, mx = Math.max.apply(null, E.map(function(e){ return e.n; }));
  N.forEach(function(n, i){ var a = -Math.PI/2 + i*2*Math.PI/N.length; pos[n] = [cx + rad*Math.cos(a), cy + rad*Math.sin(a)]; });
  var g = '<svg class="cx-graph" viewBox="0 0 '+W+' '+Hh+'" role="img" aria-label="Conexiones entre tus áreas: '+esc(E.map(function(e){ return e.a+' con '+e.b+' ('+e.n+')'; }).join(', '))+'">';
  E.forEach(function(e, i){ var p = pos[e.a], q = pos[e.b], mxp = (p[0]+q[0])/2 + (cy - (p[1]+q[1])/2)*0.25, myp = (p[1]+q[1])/2 + ((p[0]+q[0])/2 - cx)*0.25;
    g += '<path d="M'+p[0].toFixed(1)+' '+p[1].toFixed(1)+' Q'+mxp.toFixed(1)+' '+myp.toFixed(1)+' '+q[0].toFixed(1)+' '+q[1].toFixed(1)+'" class="cx-edge" style="--w:'+(1.5+4*e.n/mx).toFixed(1)+';--i:'+i+'"><title>'+esc(e.a+' → '+e.b+': '+e.n)+'</title></path>'; });
  N.forEach(function(n){ var p = pos[n], r = 16 + Math.min(14, nodes[n]*1.5), dest = !!CX_AREA_IC[n];
    g += '<g class="cx-node'+(dest ? ' is-area' : '')+'"><circle cx="'+p[0].toFixed(1)+'" cy="'+p[1].toFixed(1)+'" r="'+r.toFixed(1)+'"/><text x="'+p[0].toFixed(1)+'" y="'+(p[1]+r+13).toFixed(1)+'" text-anchor="middle">'+esc(n)+'</text></g>'; });
  return g+'</svg>';
}
function cxDeclaradoHTML(C){
  var L = [];
  var S = (typeof crmTestScores==="function" && state.creenciasMod) ? crmTestScores() : {}, sk = Object.keys(S).sort(function(a, b){ return S[a]-S[b]; });
  if(sk.length) L.push(['bolt', 'Creencias', 'Te identificas con '+sk.slice(0, 3).map(function(k){ return '«'+p17Pos({id:k})+'» ('+Math.round(100-S[k]*10)+' %)'; }).join(', ')+'.']);
  var VT = (typeof vsLast==="function" && state.valoresDiario) ? vsLast() : null;
  if(VT && VT.v){ var vk = Object.keys(VT.v).sort(function(a, b){ return VT.v[b]-VT.v[a]; }); L.push(['shield', 'Valores', 'Los que más dices vivir: '+vk.slice(0, 3).map(function(k){ return vsNombre(k)+' ('+VT.v[k]+' %)'; }).join(', ')+'.']); }
  var ET = (typeof erTests==="function" && state.emocionesMem) ? erTests() : [], EL = ET[ET.length-1];
  if(EL && EL.v){ var ek = Object.keys(EL.v).sort(function(a, b){ return EL.v[b]-EL.v[a]; }); L.push(['activity', 'Emociones', 'Las que dices sentir más: '+ek.slice(0, 3).map(function(k){ return (EM_EMO[k] ? EM_EMO[k].n : k)+' ('+EL.v[k]+' %)'; }).join(', ')+'.']); }
  var ab = (state.abundanciaMod || {}).v2, AT = ab && ab.tests && ab.tests.length ? ab.tests[ab.tests.length-1] : null;
  if(AT && typeof ab2Calc==="function"){ var R = ab2Calc(AT.respuestas); if(R){ var P = ab2Perfil(R); L.push(['sparkles', 'Abundancia', 'Tu punto fuerte: '+P.mayor_capacidad.nombre.toLowerCase()+' ('+Math.round(P.mayor_capacidad.porcentaje)+' %). Índice '+Math.round(R.ica)+' %.']); } }
  return L.length ? '<ul class="cx-say">'+L.map(function(x){ return '<li>'+iconSVG(x[0], 15)+'<div><b>'+esc(x[1])+'</b><span>'+esc(x[2])+'</span></div></li>'; }).join('')+'</ul>' : '<p class="sub">Haz los tests de Creencias, Valores, Emociones y Abundancia para ver aquí lo que dices de ti.</p>';
}
function cxMuestrasHTML(R){
  var L = [], miedos = R.H.filter(function(h){ return h.k==="emo" && (h.key==="miedo" || h.key==="ansiedad") && h.obj; });
  if(miedos.length) L.push(['alert', 'Miedos', miedos.slice(0, 3).map(function(h){ return h.t; }).join(' · ')]);
  var cre = R.H.filter(function(h){ return h.k==="cre"; });
  if(cre.length) L.push(['bolt', 'Creencias que aparecen', cre.slice(0, 2).map(function(h){ return h.t; }).join(' · ')]);
  var neg = function(id){ return EM_EMO[id] && EM_EMO[id].v==="-" ? 0 : 1; };
  var en = Object.keys(R.emoN).sort(function(a, b){ return neg(a)-neg(b) || R.emoN[b].length-R.emoN[a].length; }).slice(0, 4);
  if(en.length) L.push(['activity', 'Emociones que se repiten', en.map(function(id){ return (EM_EMO[id] ? EM_EMO[id].n : id)+' ×'+R.emoN[id].length; }).join(' · ')]);
  var vals = Object.keys(R.valBy);
  if(vals.length) L.push(['shield', 'Valores en juego', vals.slice(0, 3).map(function(id){ return R.valBy[id][0].t; }).join(' · ')]);
  return L.length ? '<ul class="cx-say is-show">'+L.map(function(x){ return '<li>'+iconSVG(x[0], 15)+'<div><b>'+esc(x[1])+'</b><span>'+esc(x[2])+'</span></div></li>'; }).join('')+'</ul>' : '<p class="sub">Responde en los módulos y aquí verás lo que muestran tus respuestas.</p>';
}
function cxVistaHTML(){
  var R = cxRun(), C = tvMxRecords(), cross = R.H.filter(function(h){ return h.cross; });
  var areas = {}; cross.forEach(function(h){ areas[h.src] = 1; areas[h.dest] = 1; });
  var h = '<section class="card cx-hero"><span class="tvmx-kick">'+iconSVG('compass', 14)+'<span>Tu verdadero yo</span></span><h2>Lo que dices y lo que muestras</h2>'+
    '<p>Cada vez que respondes en un módulo, la app mira si lo que escribes habla de otra área —un miedo, una creencia, un valor, el dinero— y lo lleva allí. Después compara lo que dices en los tests con lo que muestras al escribir. Así aparecen tus contradicciones: ahí empieza el cambio.</p>'+
    '<div class="vs-kpis"><div><b>'+R.n+'</b><span>respuestas leídas</span></div><div><b>'+cross.length+'</b><span>conexiones entre áreas</span></div><div><b>'+R.contra.length+'</b><span>contradicciones</span></div><div><b>'+Object.keys(areas).length+'</b><span>áreas conectadas</span></div></div>'+
    '<p class="sub cx-priv">'+iconSVG('lock', 13)+' Se calcula en tu dispositivo, sin IA. Solo lo ves tú.</p></section>';
  if(!R.H.length) return h+'<section class="card"><h3>Aún hay pocas respuestas</h3><p class="sub">A medida que respondas en Abundancia, Emociones, Creencias, Valores o tu diario, aquí verás cómo se conectan tus áreas y dónde te contradices.</p></section>';
  h += '<div class="cx-two"><section class="card"><h3>'+iconSVG('message', 16)+' Lo que dices de ti</h3><p class="sub">Según tus tests.</p>'+cxDeclaradoHTML(C)+'</section>'+
    '<section class="card"><h3>'+iconSVG('eye', 16)+' Lo que muestras</h3><p class="sub">Según lo que escribes.</p>'+cxMuestrasHTML(R)+'</section></div>';
  h += '<section class="card"><h3>Dónde te contradices</h3>';
  if(R.contra.length) h += '<div class="tvmx-contra-grid">'+R.contra.map(function(c){ return tvMxContraCardHTML(c, c.key, null, true); }).join('')+'</div>';
  else h += '<p class="sub">Por ahora tus tests y tus respuestas dicen lo mismo. Cuantas más respuestas, más fino es el espejo.</p>';
  h += '</section>';
  h += '<section class="card cx-mapa"><h3>Cómo se conectan tus áreas</h3><p class="sub">Cada línea es algo que dijiste en un área y que pertenece a otra.</p><div class="cx-mapa-g">'+cxGraphHTML(R)+
    '<ul class="cx-edges">'+R.edges.slice(0, 8).map(function(e){ return '<li><b>'+esc(e.a)+'</b>'+iconSVG('arrowRight', 13)+'<b>'+esc(e.b)+'</b><span>'+e.n+'</span><small>'+esc(Object.keys(e.t).join(', '))+'</small></li>'; }).join('')+'</ul></div></section>';
  var miedos = R.H.filter(function(h){ return h.k==="emo" && (h.key==="miedo" || h.key==="ansiedad"); });
  if(miedos.length) h += '<section class="card"><h3>'+iconSVG('alert', 16)+' Tus miedos</h3><ul class="cx-list">'+miedos.slice(0, 10).map(cxItemHTML).join('')+'</ul></section>';
  var cre = R.H.filter(function(h){ return h.k==="cre"; });
  if(cre.length) h += '<section class="card"><h3>'+iconSVG('bolt', 16)+' Creencias que aparecen en lo que escribes</h3><ul class="cx-list">'+cre.slice(0, 10).map(cxItemHTML).join('')+'</ul>'+
    '<button type="button" class="btn" data-tv-go="diario:creencias">Trabajarlas en Creencias</button></section>';
  var en = Object.keys(R.emoN).sort(function(a, b){ return R.emoN[b].length-R.emoN[a].length; }), mx = en.length ? R.emoN[en[0]].length : 1;
  if(en.length) h += '<section class="card"><h3>'+iconSVG('activity', 16)+' Emociones que se repiten</h3><ul class="cx-bars">'+en.slice(0, 8).map(function(id){ var n = R.emoN[id].length, e = EM_EMO[id];
    return '<li><span>'+esc(e ? e.n : id)+'</span><span class="vs-bar'+(e && e.v==="-" ? ' is-neg' : '')+'"><i style="width:'+Math.round(n*100/mx)+'%"></i></span><b>'+n+'</b><small>'+esc(cxDonde(R.emoN[id]))+'</small></li>'; }).join('')+'</ul></section>';
  if(R.patrones.length) h += '<section class="card"><h3>Patrones</h3><ul class="tvmx-sig">'+R.patrones.map(function(p){ return '<li class="is-patron"><div><b>'+esc(p.titulo)+'</b><p>'+esc(p.texto)+'</p>'+tvMxEvHTML(p.ev)+'</div></li>'; }).join('')+'</ul></section>';
  return h;
}
(function(prev){
  renderAnalisis = function(){
    if(state.activeTab==="analisis" && state.analisisSubtab==="conexiones" && tvMxReady()){
      $("#main").innerHTML = '<div class="tvmx is-conexiones">'+tvMxNavHTML("conexiones")+cxVistaHTML()+'</div>';
      var main = $("#main"); try{ tvAnimateNewCharts(main); tvCountUps(main); }catch(e){}
      return;
    }
    return prev.apply(this, arguments);
  };
})(renderAnalisis);
