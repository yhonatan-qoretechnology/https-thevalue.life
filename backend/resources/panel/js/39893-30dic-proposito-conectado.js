/* ==== 30 dic · Propósito conectado: test, Tareas diarias, Creencias, Diario, avisos y niveles ====
   1. Lo que escribes en el test de ICP Propósito (experiencias, crecimiento, contribución) aparece en el
      registro de Tareas diarias › Propósito, y lo que escribes allí aparece en el test. Una sola vez.
   2. Las «reglas prestadas» del test se guardan como creencias propias en Tareas diarias › Creencias.
   3. Registro: guía por área (vivir, crecer, aportar), «+ Añadir otra» capacidad y «Disciplina».
   4. Registro diario: eliges una experiencia completa, escalas de 0 a 100 %, marcas de pregunta hecha,
      aviso al día siguiente («¿lo cumpliste?») y compromisos «Lograda» o «Pendiente».
   5. Mis áreas y Resultados en 0-100 %; las áreas sin datos dicen «Sin evaluar». Cada experiencia tiene
      su avance de 0 a 100 % y «Mi plan para lograrla».
   6. PDF con todo tu recorrido (lección 11 y Mi diario › Anexos) y recordatorio diario de tu frase 7 días.
   7. Niveles: los EXP grandes de un programa ICP piden práctica acumulada en su Tareas diarias.
   8. «Tu propósito»: una franja en cada módulo con tu frase, la experiencia en foco y tu perfil. */

/* ---------- 0 · Utilidades ---------- */
var PG3 = {busy:false, tick:null, obs:null, stripT:null, pdfUrl:null};
function pg3Ready(){ return !state.db || (!!state.propositoModLoaded && !!state.propositoProgLoaded); }
function pg3Uid(p){ return p + Date.now().toString(36) + Math.random().toString(36).slice(2, 6); }
function pg3Pct(v){ return v==null || isNaN(v) ? "\u2014" : Math.round(v*10)+" %"; }
function pg3To5(p){ return 1 + Math.round(Math.max(0, Math.min(100, +p||0))/25); }
function pg3From5(v){ return v==null ? null : Math.round((Math.max(1, Math.min(5, +v))-1)*25); }
function pg3AreaN(id){ return id && PP_AR[id] ? PP_AR[id].n : "Sin área"; }
function tvPropGo(view){
  state.diarioModuleViewBySubtab = state.diarioModuleViewBySubtab || {};
  state.diarioModuleViewBySubtab["diarioSubtab:proposito"] = view || "inicio";
  document.body.classList.remove("ipp-pnl-on");
  tvGo("diario", {diarioSubtab:"proposito"});
  window.scrollTo(0, 0);
}
function tvPropAvance(x){ return x.avance!=null ? Math.max(0, Math.min(100, +x.avance)) : (x.estado===3 ? 100 : x.estado===2 ? 50 : 0); }
function pg3SetAvance(x, v){
  v = Math.max(0, Math.min(100, Math.round(+v||0)));
  var e = v>=100 ? 3 : v>0 ? 2 : 1;
  if(x.avance!==v) ppLogCh(x, "avance", "cambiado", tvPropAvance(x), v);
  if(x.estado!==e){ x.estado = e; }
  x.avance = v;
}
function pg3LastCh(x, k){ var L = (x.log||[]).filter(function(l){ return l.campo===k; }); return L.length ? L[L.length-1].f : (x.creado || ""); }

/* ---------- 1 · Test de ICP Propósito ⇄ registro de Tareas diarias ---------- */
var PG3_K2P = {e:"exp", c:"crec", a:"apor"};
function pg3Ipp(){
  var m = state.propositoProg; if(!m || typeof m!=="object") return null;
  m.pv = m.pv || {}; if(!Array.isArray(m.pv.ent)) m.pv.ent = []; if(!m.pv.reglas || typeof m.pv.reglas!=="object") m.pv.reglas = {};
  return m;
}
function pg3IppPersist(){
  var m = state.propositoProg; if(!m) return;
  m.updatedAt = new Date().toISOString(); state.propositoProgLocalAt = Date.now();
  if(state.db) uDoc("config/propositoPrograma").set(JSON.parse(JSON.stringify(m))).catch(function(x){ console.error("propositoPrograma write failed", x); });
}
/* Une los dos registros sin perder nada. Cada casilla enlazada recuerda el último texto común (ipps):
   si solo cambió un lado, gana ese lado; si cambiaron los dos, gana el cambio más reciente. */
function tvPropSync(){
  if(PG3.busy || !pg3Ready()) return false;
  var I = pg3Ipp(); if(!I) return false;
  PG3.busy = true;
  var mem = ppMem(), M = mem.mapa, E = I.pv.ent, chP = false, chI = false;
  try{
    var byE = {}; E.forEach(function(e){ if(e && e.id) byE[e.id] = e; });
    /* a) experiencias del test que aún no están en el registro */
    E.forEach(function(e){
      if(!e || e.p!=="exp" || !String(e.t||"").trim()) return;
      if(M.some(function(y){ return y.ipp && y.ipp.e===e.id; })) return;
      var x = {id:pg3Uid("x"), e:String(e.t).trim(), c:"", a:"", acc:[], caps:[], area:PP_AR[e.a] ? e.a : null, estado:e.logrado ? 3 : 1, avance:e.logrado ? 100 : 0,
        creado:e.f || ppNowISO(), log:[], ipp:{e:e.id}, ipps:{e:String(e.t).trim(), l:!!e.logrado}, src:"test"};
      ppLogCh(x, "e", "creado", null, x.e); M.push(x); chP = true;
    });
    /* b) crecimientos y contribuciones del test → su experiencia en el registro */
    E.forEach(function(e){
      if(!e || (e.p!=="crec" && e.p!=="apor") || !String(e.t||"").trim()) return;
      var k = e.p==="crec" ? "c" : "a";
      if(M.some(function(y){ return y.ipp && y.ipp[k]===e.id; })) return;
      var cand = M.filter(function(y){ return y.ipp && y.ipp.e && byE[y.ipp.e] && byE[y.ipp.e].a===e.a; }), x = null;
      if(e.exp) x = cand.filter(function(y){ return y.ipp.e===e.exp; })[0] || null;
      if(x && x[k] && !x.ipp[k]) x = null;          /* esa experiencia ya tiene texto propio: no se pisa */
      if(!x && !e.exp) x = cand.filter(function(y){ return !y.ipp[k] && !String(y[k]||"").trim() && (k==="c" || String(y.c||"").trim()); })[0] || null;
      if(!x) return;
      if(x.ipp[k] && byE[x.ipp[k]]) return;
      ppLogCh(x, k, "creado", null, String(e.t).trim()); x[k] = String(e.t).trim(); x.ipp[k] = e.id; x.ipps = x.ipps || {}; x.ipps[k] = x[k]; chP = true;
    });
    /* c) casillas enlazadas: mezclar cambios */
    M.forEach(function(x){
      if(!x.ipp) return; x.ipps = x.ipps || {};
      ["e","c","a"].forEach(function(k){
        var id = x.ipp[k]; if(!id) return;
        var ent = byE[id];
        if(!ent){ delete x.ipp[k]; delete x.ipps[k]; chP = true; return; }
        var pv = String(x[k]||"").trim(), iv = String(ent.t||"").trim(), base = x.ipps[k];
        if(x.area && ent.a!==x.area){ ent.a = x.area; chI = true; }
        if(pv===iv){ x.ipps[k] = pv; return; }
        var tomaTest;
        if(base!==undefined && pv===base) tomaTest = true;
        else if(base!==undefined && iv===base) tomaTest = false;
        else tomaTest = String(ent.upd || ent.f || "") > String(pg3LastCh(x, k));
        if(tomaTest && iv){ ppLogCh(x, k, pv ? "editado" : "creado", pv || null, iv); x[k] = iv; chP = true; }
        else if(pv){ ent.t = pv; ent.upd = new Date().toISOString(); chI = true; }
        x.ipps[k] = String(x[k]||"").trim();
      });
      var ee = x.ipp.e && byE[x.ipp.e];
      if(ee){
        if(!x.area && PP_AR[ee.a]){ x.area = ee.a; chP = true; }
        var lI = !!ee.logrado, lP = tvPropAvance(x)>=100, bl = x.ipps.l;
        if(lI!==lP){
          if(bl===lP){ pg3SetAvance(x, lI ? 100 : Math.min(90, tvPropAvance(x)) || 0); chP = true; }
          else { ee.logrado = lP ? new Date().toISOString() : null; ee.upd = new Date().toISOString(); chI = true; }
        }
        x.ipps.l = !!ee.logrado;
      }
    });
    /* d) lo escrito en el registro (con área) → test */
    M.forEach(function(x){
      if(!x.area || !PP_AR[x.area]) return;
      x.ipp = x.ipp || {}; x.ipps = x.ipps || {};
      ["e","c","a"].forEach(function(k){
        var t = String(x[k]||"").trim();
        if(x.ipp[k] || !t) return;
        if(k!=="e" && !x.ipp.e) return;
        var now = new Date().toISOString();
        var ent = {id:pg3Uid("en"), a:x.area, p:PG3_K2P[k], t:t, c:{}, emo:null, logrado:(k==="e" && tvPropAvance(x)>=100) ? now : null, f:now, upd:now, src:"registro"};
        if(k!=="e") ent.exp = x.ipp.e;
        E.push(ent); byE[ent.id] = ent; x.ipp[k] = ent.id; x.ipps[k] = t; if(k==="e") x.ipps.l = !!ent.logrado;
        chI = true; chP = true;
      });
    });
    if(chP) ppPersist();
    if(chI) pg3IppPersist();
  }catch(err){ console.error("tvPropSync", err); }
  finally{ PG3.busy = false; }
  if(chI && typeof IPP!=="undefined" && IPP.render) try{ IPP.render(); }catch(e){}
  return chP || chI;
}
function tvPropExps(){ tvPropSync(); return ppMem().mapa.filter(function(x){ return String(x.e||"").trim(); }); }
/* Cambia una casilla de una experiencia del registro (desde las lecciones) y la lleva al test. */
function tvPropSetField(id, k, v){
  var x = ppFind(id); if(!x) return false;
  v = String(v==null ? "" : v).trim();
  if(k==="plan"){ if(x.plan!==v){ ppLogCh(x, "plan", x.plan ? "editado" : "creado", x.plan || null, v); x.plan = v; } }
  else if(k==="avance") pg3SetAvance(x, v);
  else if(x[k]!==v){ ppLogCh(x, k, x[k] ? "editado" : "creado", x[k] || null, v); x[k] = v; }
  ppPersist();
  return true;
}
function tvPropAfterIppSave(){ tvPropSync(); tvPropReglas(); }
var _pg3PpPersist = ppPersist;
ppPersist = function(){
  var r = _pg3PpPersist.apply(this, arguments);
  if(!PG3.busy) setTimeout(function(){ tvPropSync(); }, 0);
  return r;
};
PP_CAMPO.plan = "Plan"; PP_CAMPO.avance = "Avance";
PP_TIPO.creado.plan = "escrito"; PP_TIPO.editado.plan = "editado"; PP_TIPO.cambiado.avance = "cambiado";

/* ---------- 2 · Reglas prestadas del test → creencias propias ---------- */
var PG3_CRE_CAT = {pareja:"amor", amistades:"amor", familia:"amor", comunidad:"sabiduria", salud:"identidad", intelectual:"disciplina", espiritual:"sabiduria", carrera:"mentalidad", habilidades:"disciplina", creativa:"identidad", aventuras:"identidad", entorno:"abundancia"};
function tvPropReglas(){
  if(state.db && !(state.creenciasModLoaded && state.propositoProgLoaded)) return;
  var I = pg3Ipp(); if(!I || typeof crmMem!=="function") return;
  var m = crmMem(), chC = false, chI = false, R = I.pv.reglas;
  Object.keys(R).forEach(function(a){
    var g = R[a] || {}, v = String(g.vieja||"").trim(), n = String(g.nueva||"").trim();
    var c = m.mis.filter(function(x){ return x.src==="ipp:"+a; })[0];
    if(!c){
      if(!v) return;
      m.mis.push({id:crmUid(), texto:v, cat:PG3_CRE_CAT[a] || "identidad", src:"ipp:"+a, origenTxt:"Test de Propósito · "+pg3AreaN(a), cree0:null, imp:3, nueva:n, nueva0:null, estado:"activa", resp:{}, log:[], created:nowISO(), ipps:{t:v, n:n}});
      chC = true; return;
    }
    c.ipps = c.ipps || {};
    [["texto","vieja","t"],["nueva","nueva","n"]].forEach(function(f){
      var cv = String(c[f[0]]||"").trim(), iv = String(g[f[1]]||"").trim(), base = c.ipps[f[2]];
      if(cv===iv){ c.ipps[f[2]] = cv; return; }
      if(base!==undefined && iv===base && cv){ g[f[1]] = cv; R[a] = g; chI = true; }
      else if(iv){ c[f[0]] = iv; chC = true; }
      c.ipps[f[2]] = String(c[f[0]]||"").trim();
    });
  });
  if(chC) crmPersist();
  if(chI) pg3IppPersist();
}

/* ---------- 3 · Registro: capacidades propias y guía por área ---------- */
PP_CAPDOMS.mias = {n:"Añadidas por ti", col:"#7a6a52"};
if(!PP_CP.disciplina){
  var _pg3Dis = {id:"disciplina", d:"tem", n:"Disciplina", def:"Hacer lo que te propusiste aunque no tengas ganas: mantener hábitos, cumplir lo acordado contigo y sostener el esfuerzo en el tiempo."};
  var _pg3Ix = -1; PP_CAPAS.forEach(function(c, i){ if(c.d==="tem") _pg3Ix = i; });
  PP_CAPAS.splice(_pg3Ix>=0 ? _pg3Ix+1 : PP_CAPAS.length, 0, _pg3Dis); PP_CP.disciplina = _pg3Dis;
}
function pg3CapsRefresh(){
  var L = ppMem().capsMias = Array.isArray(ppMem().capsMias) ? ppMem().capsMias : [];
  L.forEach(function(c){ if(c && c.id && !PP_CP[c.id]){ var o = {id:c.id, d:"mias", n:c.n, def:"Capacidad añadida por ti."}; PP_CAPAS.push(o); PP_CP[c.id] = o; } });
}
var _pg3CapBox = ppCapBox;
ppCapBox = function(sel, act){
  pg3CapsRefresh();
  var key = act==="capwz" ? "wz" : String(act).replace(/^capr:/, "");
  var h = _pg3CapBox(sel, act);
  var add = '<div class="pg3-capadd"><label class="sr-only" for="pg3-capnew-'+key+'">Otra capacidad</label>'+
    '<input type="text" class="fz-input" id="pg3-capnew-'+key+'" maxlength="40" placeholder="¿No está la que necesitas? Escríbela">'+
    '<button type="button" class="btn" data-pp="pg3capnew:'+key+'">'+iconSVG('plus',14)+'<span>Añadir otra</span></button></div>';
  return h.replace(/<\/div>$/, add+'</div>');
};
var PG3_DEF = {
  e:{t:"Experiencias", d:"Qué quieres vivir en cada área de tu vida.", pista:"Qué vivirás, dónde, con quién y cómo te sentirás. Escribe en positivo y con tus palabras."},
  c:{t:"Crecimiento", d:"Qué necesitas aprender, desarrollar o mejorar para vivir esas experiencias.", pista:"Qué aprenderás o quién serás, para qué experiencia y cómo notarás que avanzas."},
  a:{t:"Contribución", d:"Qué quieres aportar a los demás a partir de lo vivido y aprendido.", pista:"A quién, qué y cómo: algo elegido por ti y realista."}
};
function pg3GuiaAreasHTML(sel){
  return '<div class="pg3-guia">'+PP_FAM_ORDER.map(function(k){
    var f = PP_FAMS[k];
    return '<div class="pg3-fam" style="--fc:'+f.col+'"><span class="pg3-famn">'+esc(f.n)+'</span>'+PP_AREAS.filter(function(a){ return a.f===k; }).map(function(a){
      var on = sel===a.id;
      return '<button type="button" class="pg3-area'+(on ? ' is-on' : '')+'" data-pp="pg3area:'+a.id+'" aria-pressed="'+on+'"><b>'+esc(a.n)+'</b><span class="pg3-desc">'+esc(a.desc)+'</span>'+
        '<span class="pg3-aq"><i>Vivir:</i> '+esc(a.exp)+'</span><span class="pg3-aq"><i>Crecer:</i> '+esc(a.crec)+'</span><span class="pg3-aq"><i>Aportar:</i> '+esc(a.apor)+'</span></button>';
    }).join('')+'</div>';
  }).join('')+'</div>';
}
ppRegistroHTML = function(){
  tvPropSync(); pg3CapsRefresh();
  var U = ppUi(), M = ppMem().mapa;
  if(!U.ed) U.ed = {id:null, step:0, modo:"nuevo"};
  var ed = U.ed, x = ed.id ? ppFind(ed.id) : null;
  if(ed.id && !x){ U.ed = ed = {id:null, step:0, modo:"nuevo"}; }
  var st = PP_MSTEP[ed.step], arSel = ed.area!==undefined ? ed.area : (x ? x.area : null), A = arSel && PP_AR[arSel] ? PP_AR[arSel] : null;
  var h = '<section class="card"><h3>El registro de tu propósito</h3><p class="sub">Cada experiencia que quieres vivir te pide <b>crecer</b>, y ese crecimiento te permite <b>aportar</b>. Por eso se escribe en orden, en tres casillas:</p>'+
    '<div class="pg3-defs">'+["e","c","a"].map(function(k, i){ return '<div class="pg3-def" style="--pc:'+PP_MSTEP[i].col+'"><b>'+(i+1)+'. '+PG3_DEF[k].t+'</b><span>'+PG3_DEF[k].d+'</span></div>'; }).join('')+'</div>'+
    '<p class="sub pg3-sync">'+iconSVG('refresh',13)+'<span>Lo que escribes en el test de ICP Propósito aparece aquí solo, y lo que escribes aquí aparece en el test. Lo escribes una vez.</span></p></section>';
  h += '<section class="card pp-wz" style="border-top:4px solid '+st.col+'">'+
    '<div class="pp-steps">'+PP_MSTEP.map(function(s, i){
      var hecho = x && x[s.k], act = i===ed.step, ok = ppPasoListo(x, i);
      return '<span class="pp-step'+(act ? ' is-act' : hecho ? ' is-done' : '')+'" style="'+(act ? 'background:'+s.col+';' : '')+'">'+(hecho && !act ? '\u2713 ' : ok ? '' : '\uD83D\uDD12 ')+(i+1)+'. '+esc(s.n)+'</span>';
    }).join('')+'</div>';
  if(ed.step===0){
    h += '<span class="fz-stepk" style="color:'+st.col+'">'+(!ed.id ? 'Nueva experiencia · ' : '')+'Paso 1 de 3 · Experiencia'+(ed.modo==="editar" ? ' · editando' : '')+'</span>'+
      '<h3>Elige el área de tu vida</h3><p class="sub">Cada área te propone qué preguntarte para vivir, crecer y aportar. Pulsa la que quieras trabajar.</p>'+pg3GuiaAreasHTML(arSel);
  } else h += '<span class="fz-stepk" style="color:'+st.col+'">Paso '+(ed.step+1)+' de 3 · '+esc(st.n)+(ed.modo==="editar" ? ' · editando' : '')+(A ? ' · '+esc(A.n) : '')+'</span>';
  var kQ = st.k, areaQ = A ? A[{e:"exp", c:"crec", a:"apor"}[kQ]] : null;
  h += '<div class="pg3-ask" style="--pc:'+st.col+'"><span class="pg3-ask-k">'+({e:"Vivir · Experiencias", c:"Crecer · Crecimiento", a:"Aportar · Contribución"}[kQ])+(A ? ' · '+esc(A.n) : '')+'</span>'+
    '<h3>'+esc(areaQ || st.q)+'</h3><p class="sub">'+esc(areaQ ? PG3_DEF[kQ].pista : st.d)+'</p></div>';
  if(ed.step>=1) h += '<div class="fz-res" style="border-left-color:'+PP_PCOL.exp+'"><div class="fz-lbl" style="margin-top:0">Experiencia</div><p>'+esc(x.e)+'</p></div>';
  if(ed.step>=2) h += '<div class="fz-res" style="border-left-color:'+PP_PCOL.crec+';margin-top:8px"><div class="fz-lbl" style="margin-top:0">Crecimiento</div><p>'+esc(x.c)+'</p>'+ppCapTags(x)+'</div>';
  var val = ed.draft!=null ? ed.draft : (x ? x[st.k] : "");
  h += '<textarea class="fz-input pp-ta" id="pp-wz" rows="3" placeholder="'+esc(st.hint)+'">'+esc(val || "")+'</textarea>';
  if(ed.step===0){
    h += '<input type="hidden" id="pp-wzarea" value="'+esc(arSel || "")+'">'+
      '<details class="pg3-nit"><summary>Para que sea nítida: 5 criterios</summary><ul>'+
      '<li><b>Concreta.</b> Se puede ver: dice qué, dónde, con quién o cuándo.</li><li><b>Es un fin.</b> Vale por sí misma; si te preguntas «¿para qué?», la respuesta es «porque me hace sentir vivo».</li>'+
      '<li><b>Propia.</b> La eliges tú, no es una regla prestada ni lo que otros esperan.</li><li><b>Emociona.</b> Al leerla sientes ganas de vivirla.</li><li><b>En positivo.</b> Dice lo que quieres, no lo que evitas.</li></ul></details>';
  }
  if(ed.step===1){
    h += ppCapBox(ed.caps!=null ? ed.caps : ((x && x.caps) || []), "capwz");
    if(x && x.c) h += '<p class="fz-q">Acciones concretas (opcional)</p>'+ppAccList(x, "pp-wzacc");
    else h += '<p class="sub" style="margin-top:10px;">Cuando guardes tu crecimiento podrás añadir acciones concretas.</p>';
  }
  h += '<div class="row" style="gap:8px;margin-top:14px;flex-wrap:wrap;"><button type="button" class="btn primary" style="background:'+st.col+';border-color:'+st.col+'" data-pp="paso:0">'+esc(ed.modo==="editar" ? "Guardar cambios" : st.next)+'</button>'+
    (ed.id ? '<button type="button" class="btn" data-pp="edclose:0">'+(ed.modo==="editar" ? 'Cancelar' : 'Terminar más tarde')+'</button>' : '')+'</div>';
  if(ed.modo==="nuevo" && ed.step===2) h += '<p class="sub" style="margin-top:8px;">La contribución se habilita solo cuando has definido tu crecimiento.</p>';
  h += '</section>';
  if(M.length) h += '<p class="sub" style="text-align:center;">Tus experiencias guardadas están en <button type="button" class="fz-link" data-diario-module-tab="resultados">Biblioteca \u203A Resultados</button>.</p>';
  return h;
};

/* ---------- 4 · Registro diario ---------- */
var PG3_QA = "¿Cuánto te acercó a la vida que quieres?", PG3_QE = "¿Cómo te sentiste haciéndolo?";
function pg3Completas(){ return ppMem().mapa.filter(function(x){ return String(x.e||"").trim() && String(x.c||"").trim() && String(x.a||"").trim(); }); }
function pg3Keys(ck){ return (ck.xsel||[]).map(function(id){ return "x_"+id; }).concat(ck.sel||[]); }
function pg3KeyInfo(key){
  if(key.indexOf("x_")===0){ var x = ppFind(key.slice(2)); return x ? {exp:x, area:x.area, title:x.e} : null; }
  return PP_AR[key] ? {exp:null, area:key, title:PP_AR[key].n} : null;
}
function corto0(t){ t = String(t||""); return t.length>48 ? t.slice(0, 46)+"…" : t; }
function pg3Faltan(ck){
  var out = [];
  pg3Keys(ck).forEach(function(key){
    var inf = pg3KeyInfo(key), d = ck.d[key] || {};
    if(!inf) return;
    var lab = corto0(inf.title);
    if(inf.exp && !inf.area && !d.area) out.push([key, "area", "Elige el área de «"+lab+"»"]);
    if(!d.m) out.push([key, "m", "¿Por qué lo hiciste? en «"+lab+"»"]);
    if(d.ap==null) out.push([key, "ap", PG3_QA+" en «"+lab+"»"]);
    if(d.ep==null) out.push([key, "ep", PG3_QE+" en «"+lab+"»"]);
  });
  return out;
}
function pg3Ok(done){ return done ? '<span class="pg3-ok" aria-label="Respondida">\u2713</span>' : ''; }
function pg3IntentEstado(l){
  var i = l.intent; if(!i || !i.t) return null;
  if(i.v===1) return {k:"ok", t:"Lograda"};
  if(i.v===3) return {k:"pend", t:"Pendiente"+(i.ret ? " · retomada" : "")};
  if(i.v===2) return {k:"part", t:"En parte"};
  return l.date===fzToday() ? {k:"next", t:"Para mañana"} : {k:"none", t:"Sin responder"};
}
function pg3IntentCardsHTML(){
  var hoy = fzToday(), L = ppMem().logs.filter(function(l){ return l.date<hoy && fzDaysAgo(l.date, hoy)<=3 && l.intent && l.intent.t && !l.intent.v; })
    .sort(function(a, b){ return a.date<b.date ? 1 : -1; });
  var h = L.map(function(l){
    var dA = fzDaysAgo(l.date, hoy);
    return '<section class="card pg3-intent" id="pg3-int-'+l.date+'"><span class="fz-stepk">'+(dA===1 ? 'Ayer' : 'Hace '+dA+' días')+' te propusiste</span><h3>«'+esc(l.intent.t)+'»</h3><p class="sub">¿Lo cumpliste?</p>'+
      '<div class="fz-pair"><button type="button" class="fz-pair-b" data-pp="pg3ans:'+l.date+':1">Sí, lo cumplí</button><button type="button" class="fz-pair-b" data-pp="pg3ans:'+l.date+':3">No</button></div></section>';
  }).join('');
  var P = ppMem().logs.filter(function(l){ return l.intent && l.intent.t && l.intent.v===3 && !l.intent.ret && fzDaysAgo(l.date, hoy)<=3; }).sort(function(a, b){ return a.date<b.date ? 1 : -1; })[0];
  if(P) h += '<section class="card pg3-intent is-pend"><span class="fz-stepk">Pendiente</span><h3>«'+esc(P.intent.t)+'»</h3><p class="sub">Puedes retomarla para mañana o cambiarla por otra.</p>'+
    '<div class="row" style="gap:8px;flex-wrap:wrap"><button type="button" class="btn primary" data-pp="pg3ret:'+P.date+'">Retomarla mañana</button><button type="button" class="btn" data-pp="pg3chg:'+P.date+'">Cambiarla por otra</button></div></section>';
  return h;
}
function pg3FechaCorta(d){ return String(d).slice(8, 10)+"/"+String(d).slice(5, 7); }
function pg3CompromisosHTML(){
  var L = ppMem().logs.filter(function(l){ return l.intent && l.intent.t; }).sort(function(a, b){ return a.date<b.date ? 1 : -1; }).slice(0, 8);
  if(!L.length) return '';
  return '<section class="card"><h3>Tus compromisos</h3><p class="sub">Lo que te propusiste para el día siguiente y si lo cumpliste.</p><ul class="pg3-comp">'+L.map(function(l){
    var e = pg3IntentEstado(l);
    return '<li><span class="pg3-comp-d">'+pg3FechaCorta(l.date)+'</span><span class="pg3-comp-t">'+esc(l.intent.t)+'</span><span class="pg3-tag is-'+e.k+'">'+e.t+'</span></li>';
  }).join('')+'</ul></section>';
}
ppHoyHTML = function(){
  tvPropSync();
  var mem = ppMem(), ck = ppCk(), hoy = fzToday(), todayLog = mem.logs.find(function(l){ return l.date===hoy; });
  ck.xsel = ck.xsel || []; ck.d = ck.d || {}; ck.sel = ck.sel || [];
  var h = '<section class="card">'+ppKpisHTML(ppCompute())+'</section>'+pg3IntentCardsHTML();
  var F = pg3Completas();
  if(todayLog && !ck.editing){
    var nm = todayLog.areas.map(function(i){ var x = i.exp ? ppFind(i.exp) : null; return x ? '«'+esc(corto0(x.e))+'»' : esc(PP_AR[i.id] ? emLow(PP_AR[i.id].n) : i.id); }).join(" y ");
    return h+'<section class="card val-empty fz-done">'+iconSVG('check',30)+'<h3>Registro de hoy completado</h3>'+
      '<p class="sub">Hoy pusiste tu energía en: '+nm+'.'+(todayLog.intent && todayLog.intent.t ? '<br>Mañana: «'+esc(todayLog.intent.t)+'». Te preguntaremos si lo cumpliste.' : '')+'</p>'+
      '<div class="row" style="gap:8px;justify-content:center;flex-wrap:wrap;"><button type="button" class="btn primary" data-diario-module-tab="resultados">Ver mis resultados</button><button type="button" class="btn" data-pp="edit:0">Editar</button></div></section>'+pg3CompromisosHTML();
  }
  var miss = ck.miss || [], missK = {}; miss.forEach(function(m){ missK[m[0]+":"+m[1]] = 1; });
  var keys = pg3Keys(ck);
  h += '<section class="card pg3-step'+(keys.length ? ' is-done' : (missK["_:sel"] ? ' is-miss' : ''))+'"><span class="fz-stepk">Paso 1 de 3 '+pg3Ok(keys.length>0)+'</span><h3>¿A qué dedicaste hoy tu energía?</h3>';
  if(F.length && !ck.porArea){
    h += '<p class="sub">Elige una o dos experiencias de tu registro. Aquí salen las que tienen sus tres casillas completas: experiencia, crecimiento y contribución.</p><div class="pg3-xpicks">'+F.map(function(x){
      var on = ck.xsel.indexOf(x.id)>=0, dis = !on && keys.length>=2;
      return '<button type="button" class="pg3-xpick'+(on ? ' is-on' : '')+'" data-pp="pg3x:'+x.id+'" aria-pressed="'+on+'"'+(dis ? ' disabled' : '')+'><span>'+esc(x.e)+'</span><em>'+esc(pg3AreaN(x.area))+' · '+tvPropAvance(x)+' %</em></button>';
    }).join('')+'</div><button type="button" class="fz-link" data-pp="pg3porarea:1">¿Hoy fue otra cosa? Registrar por área</button>';
  } else {
    if(!F.length) h += '<div class="val-notice pg3-notice">'+iconSVG('target',18)+'<div><b>Aún no tienes experiencias completas</b><p class="sub">Para registrar tu día eliges una experiencia que ya tenga sus tres casillas. Complétala en «Registro». Mientras tanto, puedes registrar por área.</p><button type="button" class="btn" data-diario-module-tab="registro" style="margin-top:8px;">Ir a Registro</button></div></div>';
    else h += '<button type="button" class="fz-link" data-pp="pg3porarea:0">Volver a mis experiencias</button>';
    h += '<p class="sub">Elige una o dos áreas de tu vida donde hiciste algo que importa.</p><label class="fz-search">'+iconSVG('search',15)+'<input type="search" id="pp-q" placeholder="Buscar un área…" value="'+esc(ck.q || "")+'" aria-label="Buscar un área"></label><div id="pp-chips-box">'+ppChipsListHTML()+'</div>';
  }
  h += '</section>';
  if(keys.length){
    var paso2 = keys.every(function(k){ var d = ck.d[k] || {}, inf = pg3KeyInfo(k); return inf && d.m && d.ap!=null && d.ep!=null && (!inf.exp || inf.area || d.area); });
    h += '<section class="card pg3-step'+(paso2 ? ' is-done' : '')+'"><span class="fz-stepk">Paso 2 de 3 '+pg3Ok(paso2)+'</span><h3>¿Por qué lo hiciste y cómo te fue?</h3>';
    keys.forEach(function(key){
      var inf = pg3KeyInfo(key); if(!inf) return;
      var d = ck.d[key] || (ck.d[key] = {t:""});
      var mis = function(q){ return missK[key+":"+q] ? ' is-miss' : ''; };
      h += '<div class="fz-rate pg3-rate" id="pg3-k-'+key+'"><h4>'+esc(inf.title)+'</h4>'+(inf.exp ? '<p class="pg3-rate-a">'+esc(inf.area ? pg3AreaN(inf.area) : 'Experiencia sin área')+'</p>' : '');
      if(inf.exp && !inf.area){
        h += '<div class="pg3-q'+mis("area")+'"><p class="fz-q">¿De qué área es? '+pg3Ok(!!d.area)+'</p><select class="fz-input" data-pg3-area="'+key+'"><option value="">Elige un área</option>'+PP_AREAS.map(function(a){ return '<option value="'+a.id+'"'+(d.area===a.id ? ' selected' : '')+'>'+esc(a.n)+'</option>'; }).join('')+'</select></div>';
      }
      h += '<input type="text" class="fz-input" data-pp-t="'+key+'" maxlength="200" placeholder="Qué hiciste, en una frase (opcional)" value="'+esc(d.t || "")+'">'+
        '<div class="pg3-q'+mis("m")+'"><p class="fz-q">¿Por qué lo hiciste? '+pg3Ok(!!d.m)+'</p><div class="fz-chips">'+PP_MOT.map(function(m){
          var on = d.m===m.id; return '<button type="button" class="val-fchip fz-chip'+(on ? ' is-on' : '')+(m.tipo==="medio" ? ' is-risk' : '')+'" data-pp="m:'+key+':'+m.id+'" title="'+esc(m.def)+'" aria-pressed="'+on+'">'+esc(m.n)+'</button>';
        }).join('')+'</div>'+(d.m && PP_MO[d.m].tipo==="medio" ? '<p class="sub" style="margin-top:8px;">Es un medio, no un fin. No pasa nada: pregúntate para qué te sirve.</p>' : '')+'</div>'+
        '<div class="pg3-q'+mis("ap")+'"><p class="fz-q">'+PG3_QA+' '+pg3Ok(d.ap!=null)+'</p>'+tvPctHTML('data-pg3-pct="ap:'+key+'"', d.ap, 'Nada', 'Muchísimo', PG3_QA)+'</div>'+
        '<div class="pg3-q'+mis("ep")+'"><p class="fz-q">'+PG3_QE+' '+pg3Ok(d.ep!=null)+'</p>'+tvPctHTML('data-pg3-pct="ep:'+key+'"', d.ep, 'Vacío', 'Pleno', PG3_QE)+'</div></div>';
    });
    h += '</section>';
    var it = String(ck.intent || "").trim();
    h += '<section class="card pg3-step'+(it ? ' is-done' : '')+'"><span class="fz-stepk">Paso 3 de 3 · opcional '+pg3Ok(!!it)+'</span><h3>¿Qué harás mañana con propósito?</h3><p class="sub">Una sola cosa, pequeña y concreta. Mañana te llegará un aviso para preguntarte si la cumpliste.</p>'+
      '<input type="text" class="fz-input" id="pp-intent" maxlength="200" placeholder="Ej.: llamar a mi madre sin prisas" value="'+esc(ck.intent || "")+'"></section>';
    var fl = pg3Faltan(ck);
    h += '<div class="fz-savebar pg3-savebar"><button type="button" class="btn primary" data-pp="save:0">'+iconSVG('check',15)+'<span>Guardar registro de hoy</span></button>'+
      (fl.length ? '<span class="sub">'+(miss.length ? '<b>Falta:</b> ' : 'Te queda: ')+esc(fl[0][2])+(fl.length>1 ? ' y '+(fl.length-1)+' más' : '')+'</span>' : '<span class="sub">'+iconSVG('check',13)+' Todo respondido</span>')+'</div>';
  }
  return h+pg3CompromisosHTML();
};
function pg3Answer(date, v){
  var mem = ppMem(), l = mem.logs.find(function(y){ return y.date===date; });
  if(!l || !l.intent) return false;
  l.intent.v = +v; l.intent.at = nowISO(); ppPersist();
  tvToast(+v===1 ? "¡Bien hecho! Queda como «Lograda»" : "Queda como «Pendiente». Puedes retomarla mañana o cambiarla.", "ok");
  return true;
}
function pg3Retomar(date, cambiar){
  var mem = ppMem(), l = mem.logs.find(function(y){ return y.date===date; }); if(!l || !l.intent) return;
  l.intent.ret = true; var ck = ppCk(), hoy = fzToday(), tl = mem.logs.find(function(y){ return y.date===hoy; });
  if(cambiar){
    ppPersist();
    if(tl){ ppAct("edit", "0"); ck = ppCk(); }
    ck.intent = ""; tvToast("Escribe la nueva en el paso 3", "ok");
    setTimeout(function(){ var i = document.getElementById("pp-intent"); if(i){ i.scrollIntoView({behavior:"smooth", block:"center"}); try{ i.focus(); }catch(e){} } }, 160);
    return;
  }
  if(tl){ tl.intent = {t:l.intent.t, v:null, de:date}; ppPersist(); tvToast("La tienes como compromiso para mañana", "ok"); }
  else { ck.intent = l.intent.t; ppPersist(); tvToast("La tienes en el paso 3. Guarda tu registro de hoy.", "ok"); }
}
var _pg3PpAct = ppAct;
ppAct = function(a, b, c){
  var ck = ppCk(), U = ppUi(), sel = '[data-pp="'+[a, b, c].filter(function(x){ return x!==undefined; }).join(':')+'"]';
  switch(a){
    case "pg3x":
      ppSyncDraft(); ck.xsel = ck.xsel || []; var i = ck.xsel.indexOf(b);
      if(i>=0){ ck.xsel.splice(i, 1); delete ck.d["x_"+b]; } else if(pg3Keys(ck).length<2) ck.xsel.push(b);
      ck.miss = null; return ppRerender(sel);
    case "pg3porarea": ck.porArea = b==="1"; return ppRerender();
    case "pg3ans": pg3Answer(b, c); return ppRerender();
    case "pg3ret": pg3Retomar(b, false); return ppRerender();
    case "pg3chg": pg3Retomar(b, true); return ppRerender();
    case "pg3area": ppSyncDraft(); if(U.ed) U.ed.area = U.ed.area===b ? null : b; return ppRerender(sel);
    case "pg3capnew":
      ppSyncDraft();
      var inp = document.getElementById("pg3-capnew-"+b), n = String((inp && inp.value) || "").trim().replace(/\s+/g, " ");
      if(n.length<3){ tvToast("Escribe el nombre de la capacidad"); return; }
      var m = ppMem(); m.capsMias = Array.isArray(m.capsMias) ? m.capsMias : [];
      var ex = PP_CAPAS.filter(function(cp){ return fzNorm(cp.n)===fzNorm(n); })[0], cid0;
      if(ex) cid0 = ex.id; else { cid0 = "mia_"+Date.now().toString(36); m.capsMias.push({id:cid0, n:n.charAt(0).toUpperCase()+n.slice(1), f:nowISO()}); pg3CapsRefresh(); }
      if(b==="wz"){ var xx = U.ed && U.ed.id ? ppFind(U.ed.id) : null, cur = (U.ed.caps!=null ? U.ed.caps : ((xx && xx.caps) || [])).slice(); if(cur.indexOf(cid0)<0) cur.push(cid0); U.ed.caps = cur; }
      else { var x2 = ppFind(b); if(x2 && x2.caps.indexOf(cid0)<0){ x2.caps.push(cid0); ppLogCh(x2, "caps", "añadida", null, cid0); } }
      ppPersist(); tvToast(ex ? "Ya estaba en la lista: la he marcado" : "Añadida a tu lista. La tendrás también en futuros registros.", "ok");
      return ppRerender();
    case "pg3av":
      var xa = ppFind(b); if(!xa) return; pg3SetAvance(xa, c); ppPersist(); if(+c>=100) tvToast("¡Experiencia lograda!", "ok"); return ppRerender();
    case "pg3plan":
      var xp = ppFind(b), ta = document.getElementById("pg3-plan-"+b); if(!xp || !ta) return;
      tvPropSetField(b, "plan", ta.value); tvToast("Plan guardado", "ok"); return ppRerender();
    case "edit":
      _pg3PpAct("edit", b, c);
      var l = ppMem().logs.find(function(y){ return y.date===fzToday(); }); ck = ppCk();
      if(l){ ck.xsel = []; ck.sel = []; l.areas.forEach(function(y){
        var xe = y.exp ? ppFind(y.exp) : null, key = xe ? "x_"+y.exp : y.id;
        if(xe) ck.xsel.push(y.exp); else ck.sel.push(y.id);
        ck.d[key] = {t:y.t || "", m:y.m, ap:y.ap!=null ? y.ap : pg3From5(y.a), ep:y.ep!=null ? y.ep : pg3From5(y.e), area:xe && !xe.area ? y.id : undefined};
      }); }
      return ppRerender();
    case "save":
      var fl = pg3Faltan(ck);
      if(!pg3Keys(ck).length){ ck.miss = [["_", "sel", ""]]; tvToast("Elige a qué dedicaste hoy tu energía (paso 1)"); return ppRerender(); }
      if(fl.length){
        ck.miss = fl; tvToast("Falta: "+fl[0][2]); ppRerender();
        setTimeout(function(){ var el = document.querySelector(".pg3-q.is-miss, .pg3-step.is-miss"); if(el) el.scrollIntoView({behavior:"smooth", block:"center"}); }, 60);
        return;
      }
      var mem = ppMem(), hoy = fzToday(), prev = mem.logs.find(function(y){ return y.date===hoy; }), t = String(ck.intent || "").trim();
      var areas = pg3Keys(ck).map(function(key){
        var inf = pg3KeyInfo(key), d = ck.d[key];
        if(inf.exp && !inf.area && d.area){ ppLogCh(inf.exp, "area", "cambiado", null, d.area); inf.exp.area = d.area; inf.area = d.area; }
        var o = {id:inf.area, t:String(d.t || "").trim(), m:d.m, a:pg3To5(d.ap), e:pg3To5(d.ep), ap:Math.round(d.ap), ep:Math.round(d.ep)};
        if(inf.exp) o.exp = inf.exp.id;
        return o;
      });
      mem.logs = mem.logs.filter(function(y){ return y.date!==hoy; });
      mem.logs.push({date:hoy, areas:areas, intent:t ? {t:t, v:(prev && prev.intent && prev.intent.t===t) ? prev.intent.v : null} : null});
      mem.logs.sort(function(p, q){ return p.date<q.date ? -1 : p.date>q.date ? 1 : 0; });
      ppPersist(); state.ppCk = ppCkNew(); tvToast("Registro guardado", "ok");
      renderPropositoDiario(); window.scrollTo(0, 0); return;
    case "tog": case "m": ck.miss = null; break;
  }
  return _pg3PpAct.apply(this, arguments);
};
var _pg3Wire = wirePropositoMod;
wirePropositoMod = function(){
  _pg3Wire.apply(this, arguments);
  var root = document.querySelector('.pp-page'); if(!root) return;
  root.querySelectorAll('[data-pg3-pct]').forEach(function(r){
    var on = function(final){ var p = r.getAttribute('data-pg3-pct').split(':'), ck = ppCk(), key = p.slice(1).join(':'); (ck.d[key] = ck.d[key] || {t:""})[p[0]] = +r.value; if(final){ ck.miss = (ck.miss || []).filter(function(m){ return !(m[0]===key && m[1]===p[0]); }); ppRerender(); } };
    r.addEventListener('input', function(){ on(false); });
    r.addEventListener('change', function(){ on(true); });
  });
  root.querySelectorAll('[data-pg3-area]').forEach(function(s){ s.addEventListener('change', function(){ var key = s.getAttribute('data-pg3-area'), ck = ppCk(); (ck.d[key] = ck.d[key] || {t:""}).area = s.value || undefined; ppRerender(); }); });
  root.querySelectorAll('[data-pg3-avr]').forEach(function(r){ r.addEventListener('change', function(){ ppAct("pg3av", r.getAttribute('data-pg3-avr'), r.value); }); });
  root.querySelectorAll('[data-pg3-planta]').forEach(function(t){ t.addEventListener('input', function(){ var b = t.parentNode.querySelector('[data-pp^="pg3plan:"]'); if(b){ b.disabled = false; b.textContent = "Guardar plan"; } }); });
};

/* ---------- 5 · Notas en 0-100 %: Mis áreas, índice y Resultados ---------- */
ppNota = function(it){
  var m = PP_MO[it.m], pen = (m && m.tipo==="medio") ? PP_P.PEN_MEDIO : 0;
  if(it.ap!=null && it.ep!=null) return Math.min(10, Math.max(0, (.5*it.ap + .5*it.ep)/10 - pen));
  return Math.min(10, Math.max(1, .5*fzTo10(it.a) + .5*fzTo10(it.e) - pen));
};
/* La nota de cada área sale solo de tus respuestas (media ponderada por lo reciente). Sin datos: «Sin evaluar». */
var _pg3Compute = ppCompute;
ppCompute = function(){
  var R = _pg3Compute.apply(this, arguments), mem = ppMem(), hoy = fzToday(), o = {};
  PP_AREAS.forEach(function(a){ o[a.id] = {sw:0, sg:0}; });
  mem.logs.forEach(function(l){ var w = Math.pow(.5, fzDaysAgo(l.date, hoy)/PP_P.HALF); (l.areas||[]).forEach(function(it){ var x = o[it.id]; if(x){ x.sw += w; x.sg += w*ppNota(it); } }); });
  var H = mem.hist || {};
  Object.keys(H.scan||{}).forEach(function(id){ var s = PP_SCAN[H.scan[id]]; if(s && s.g && o[id]){ o[id].sw += 1; o[id].sg += s.g; } });
  (H.moments||[]).forEach(function(mo){ var x = o[mo.area]; if(!x) return; if(mo.k==="sentido"){ x.sw += 1.5; x.sg += 13.5; } if(mo.k==="regla"){ x.sw += 1.5; x.sg += 6; } if(mo.k==="gratis"){ x.sw += 1; x.sg += 9; } });
  R.areas.forEach(function(a){
    var x = o[a.id];
    if(a.ev>=1 && x && x.sw>0){ a.C = x.sg/x.sw; a.cls = a.C>=7 ? "bien" : a.C>=5 ? "camino" : "cuesta"; }
    a.sinEval = !(a.ev>=1);
  });
  return R;
};
function pg3WithPct(fn){ var o = fzNum; fzNum = function(v){ return pg3Pct(v); }; try{ return fn(); } finally{ fzNum = o; } }
var _pg3Kpis = ppKpisHTML;
ppKpisHTML = function(R){ return pg3WithPct(function(){ return _pg3Kpis(R); }); };
ppAreasHTML = function(){
  if(!ppHasData()) return ppEmptyHTML("Haz tu primer registro en «Tareas diarias» o define una experiencia en «Registro» para ver tus 12 áreas con su porcentaje.");
  var R = ppCompute(), sort = state.ppSort || "nota", M = ppMem().mapa;
  function row(a){
    var col = PP_FAMS[a.f].col, nm = M.filter(function(x){ return x.area===a.id; }).length;
    return '<div class="fz-cap'+(a.sinEval ? ' pg3-sin' : '')+'">'+
      '<div class="fz-cap-h"><span class="fz-dot" style="background:'+col+'"></span><b>'+esc(a.n)+'</b><span class="fz-score'+(a.sinEval ? ' is-muted' : '')+'">'+(a.sinEval ? 'Sin evaluar' : pg3Pct(a.C))+'</span></div>'+
      '<p class="sub">'+esc(a.desc)+'</p>'+
      '<div class="fz-bars"><span>Propósito</span><div class="fz-bar"><i style="width:'+(a.sinEval ? 0 : Math.round(a.C*10))+'%;background:'+col+'"></i></div></div>'+
      '<div class="fz-tags">'+(nm ? '<span class="fz-tag is-dorm">'+nm+' en tu registro</span>' : '')+(a.sinEval ? '<span class="fz-tag is-conf">Aún no la has registrado</span>' : '<span class="fz-tag '+PP_CLS[a.cls][1]+'">'+PP_CLS[a.cls][0]+'</span>')+
        (a.noPri ? '<span class="fz-tag is-conf">No es prioridad ahora</span>' : '')+
        (a.f30 ? '<span class="fz-tag is-conf">'+a.f30+' '+(a.f30===1 ? 'vez' : 'veces')+' este mes</span>' : '')+
        (a.ev ? '<span class="fz-tag is-conf">'+a.conf+'</span>' : '')+'</div></div>';
  }
  var body;
  if(sort==="nota") body = '<div class="fz-cap-grid">'+R.areas.slice().sort(function(a, b){ return ((b.ev>0)-(a.ev>0)) || (b.C-a.C); }).map(row).join('')+'</div>';
  else body = PP_FAM_ORDER.map(function(k){ var f = PP_FAMS[k]; return '<div class="fz-dom"><span class="fz-dot" style="background:'+f.col+'"></span>'+esc(f.n)+'</div><div class="fz-cap-grid">'+R.areas.filter(function(a){ return a.f===k; }).map(row).join('')+'</div>'; }).join('');
  var nEv = R.areas.filter(function(a){ return !a.sinEval; }).length;
  return '<section class="card"><div class="row between" style="gap:12px;flex-wrap:wrap;align-items:flex-end;"><div><h3>Tus 12 áreas de vida</h3><p class="sub">El porcentaje, de 0 a 100 %, mide cuánto vives con propósito en cada área: cuánto te acerca a la vida que quieres y cómo te sientes. Sale solo de tus registros: las áreas que aún no has registrado dicen «Sin evaluar» y no cuentan en tus resultados. Llevas '+nEv+' de 12.</p></div>'+
    '<div class="seg fz-seg" role="group" aria-label="Ordenar"><button type="button" class="fz-seg-b'+(sort==="nota" ? ' is-on' : '')+'" data-pp="sort:nota">Por porcentaje</button><button type="button" class="fz-seg-b'+(sort==="grupo" ? ' is-on' : '')+'" data-pp="sort:grupo">Por grupo</button></div></div>'+body+'</section>';
};
/* Resultados: tu propósito en tres columnas con avance de 0 a 100 % y «Mi plan para lograrla». */
ppColsHTML = function(){
  var U = ppUi(), mem = ppMem();
  var M = mem.mapa.slice().sort(function(p, q){ return (p.id===U.recien ? -1 : q.id===U.recien ? 1 : 0) || ((tvPropAvance(p)>=100)-(tvPropAvance(q)>=100)) || (ppUltimo(q)<ppUltimo(p) ? -1 : 1); });
  var h = '<section class="card"><h3>Tu propósito en tres columnas</h3><p class="sub">Cada experiencia que quieres vivir te pide crecer, y ese crecimiento te permite aportar. Marca cuánto has avanzado y escribe tu plan para lograrla.</p>';
  if(!M.length) return h+'<p class="sub">Aún no has definido ninguna experiencia.</p><button type="button" class="fz-link" data-diario-module-tab="registro">Ir a Registro '+iconSVG('chevronRight',13)+'</button></section>';
  h += '<div class="pp-cols pp-colhead">'+PP_MSTEP.map(function(s){ return '<div class="pp-colh" style="background:'+s.col+'">'+esc(s.n)+'</div>'; }).join('')+'</div>';
  M.forEach(function(x){
    var nuevo = x.id===U.recien, nAcc = (x.acc||[]).length, av = tvPropAvance(x);
    h += '<div class="pp-exp'+(nuevo ? ' is-new' : '')+'" id="pp-row-'+x.id+'"><div class="pp-cols">'+PP_MSTEP.map(function(s, i){
      var cambios = x.log.filter(function(l){ return l.campo===s.k; }), ult = cambios[cambios.length-1];
      if(U.colEd && U.colEd.id===x.id && U.colEd.k===s.k) return '<div class="pp-colc is-edit" style="border-top-color:'+s.col+'"><span class="pp-colk" style="color:'+s.col+'">'+esc(s.n)+'</span><textarea class="fz-input pp-ta" id="pp-ce-'+x.id+'-'+s.k+'" rows="4">'+esc(x[s.k] || "")+'</textarea>'+
        '<button type="button" class="btn primary" style="background:'+s.col+';border-color:'+s.col+'" data-pp="cellsave:'+x.id+':'+s.k+'">Guardar</button><button type="button" class="fz-link" data-pp="cellcancel:0">Cancelar</button></div>';
      if(!x[s.k]){ var ok = ppPasoListo(x, i); return '<div class="pp-colc is-empty"><span class="pp-colk">'+esc(s.n)+'</span>'+(ok ? 'Pendiente<br><button type="button" class="fz-link" data-pp="celled:'+x.id+':'+s.k+'">Definir</button>' : '\uD83D\uDD12 Se habilita al definir '+(i===2 ? 'el crecimiento' : 'la experiencia'))+'</div>'; }
      return '<div class="pp-colc" style="border-top-color:'+s.col+'"><span class="pp-colk" style="color:'+s.col+'">'+esc(s.n)+'</span><p>'+esc(x[s.k])+'</p>'+
        (i===0 ? '<div class="fz-tags">'+(x.area && PP_AR[x.area] ? '<span class="fz-tag is-conf">'+esc(PP_AR[x.area].n)+'</span>' : '')+(x.ipp && x.ipp.e ? '<span class="fz-tag is-dorm">También en tu test</span>' : '')+'</div>' : '')+
        (i===1 ? ppCapTags(x) : '')+(i===1 && nAcc ? '<p class="pp-cmeta">'+x.acc.filter(function(a){ return a.ok; }).length+'/'+nAcc+' acciones</p>' : '')+
        '<p class="pp-cmeta">'+(cambios.length>1 ? (cambios.length-1)+' '+(cambios.length===2 ? 'cambio' : 'cambios')+' · último '+ppFdt(ult.f) : ult ? 'Definido el '+ppFdt(ult.f) : '')+'</p>'+
        '<button type="button" class="fz-link" data-pp="celled:'+x.id+':'+s.k+'">Editar</button></div>';
    }).join('')+'</div>'+
    (nuevo ? '<p class="pp-new">'+iconSVG('check',13)+' Acabas de completar esta experiencia</p>' : '')+
    '<div class="pg3-av"><div class="pg3-av-h"><b>Avance de esta experiencia</b>'+(av>=100 ? '<span class="pg3-tag is-ok">Lograda</span>' : '')+'</div>'+tvPctHTML('data-pg3-avr="'+x.id+'"', av, 'Sin empezar', 'Lograda', 'Avance de esta experiencia')+'</div>'+
    '<div class="pg3-plan"><label for="pg3-plan-'+x.id+'"><b>Mi plan para lograrla</b></label><textarea class="fz-input pp-ta" id="pg3-plan-'+x.id+'" rows="2" data-pg3-planta placeholder="Ej.: si llego cansado, entonces me pongo la ropa de deporte al entrar. Primer paso: apuntarme hoy.">'+esc(x.plan || "")+'</textarea>'+
      '<div class="row" style="gap:10px;align-items:center;flex-wrap:wrap;"><button type="button" class="btn" data-pp="pg3plan:'+x.id+'"'+(x.plan ? ' disabled' : '')+'>'+(x.plan ? 'Guardado' : 'Guardar plan')+'</button>'+(x.plan ? '' : '<span class="sub">También puedes escribirlo en la lección 9 de ICP Propósito.</span>')+'</div></div>'+
    '<div class="pp-links">'+
      (x.c ? '<button type="button" class="fz-link" data-pp="tcap:'+x.id+'">'+(U.capOpen[x.id] ? 'Ocultar' : 'Ver')+' capacidades ('+(x.caps||[]).length+')</button>' : '')+
      (x.c ? '<button type="button" class="fz-link" data-pp="tacc:'+x.id+'">'+(U.accOpen[x.id] ? 'Ocultar' : 'Ver')+' acciones ('+nAcc+')</button>' : '')+
      '<button type="button" class="fz-link" data-pp="thist:'+x.id+'">'+(U.histOpen[x.id] ? 'Ocultar' : 'Ver')+' historial ('+x.log.length+')</button>'+
      '<button type="button" class="fz-link is-danger" data-pp="delexp:'+x.id+'">'+(U.delPend===x.id ? '¿Seguro? Pulsa otra vez' : 'Eliminar')+'</button>'+
    '</div>'+
    (U.accOpen[x.id] && x.c ? '<div class="fz-res" style="border-left-color:'+PP_PCOL.crec+'"><div class="fz-lbl" style="margin-top:0">Acciones de crecimiento</div>'+(nAcc ? '' : '<p class="sub">Aún no hay acciones.</p>')+ppAccList(x, "pp-acc-"+x.id)+'</div>' : '')+
    (U.capOpen[x.id] && x.c ? ppCapBox(x.caps||[], "capr:"+x.id) : '')+
    (U.histOpen[x.id] ? ppHistHTML(x) : '')+
    '</div>';
  });
  var inc = M.filter(function(x){ return !(x.e && x.c && x.a); }).length;
  return h+(inc ? '<p class="sub" style="margin-top:8px;">'+(inc===1 ? 'Una experiencia está' : inc+' experiencias están')+' sin completar.</p>' : '')+'<button type="button" class="fz-link" data-diario-module-tab="registro">Ir a Registro '+iconSVG('chevronRight',13)+'</button></section>';
};
var _pg3Res = ppResultadosHTML;
ppResultadosHTML = function(){
  tvPropSync();
  return pg3WithPct(function(){ return _pg3Res(); })
    .replace('<p class="sub">Cuánto vives con propósito en tus áreas, contando más las que ocupan tus días.</p>', '<p class="sub">De 0 a 100 %: cuánto vives con propósito en las áreas que has registrado, contando más las que ocupan tus días. Las áreas sin evaluar no cuentan.</p>');
};
var _pg3Render = renderPropositoDiario;
renderPropositoDiario = function(){ if(state.propositoModLoaded || !state.db){ try{ tvPropSync(); pg3CapsRefresh(); }catch(e){ console.error(e); } } return _pg3Render.apply(this, arguments); };

/* ---------- 6 · Avisos: «¿lo cumpliste?» y tu frase durante 7 días ---------- */
function pg3BrowserNotif(text, tag){ try{ if(document.hidden && ("Notification" in window) && Notification.permission==="granted") new Notification("The Value", {body:text, tag:tag}); }catch(e){} }
function pg3Coach(text, actions){ try{ if(typeof tvCoachSay==="function" && typeof tvCoachActive==="function" && tvCoachActive()) tvCoachSay(text, {banner:true, actions:actions || []}); }catch(e){} }
function tvPropFraseRecordar(t){
  var I = pg3Ipp(); if(!I) return;
  t = String(t || "").trim(); if(!t) return;
  I.pv.recFrase = {t:t, from:addDaysISO(todayISO(), 1), days:7, sent:{}, at:nowISO()};
  pg3IppPersist();
  /* La frase de la lección 11 pasa a «Tu propósito en construcción» de Resultados si aún no tienes una. */
  var m = ppMem(); if(!String(m.proposito || "").trim()){ m.proposito = t; _pg3PpPersist(); }
}
function tvPropFraseRecInfo(){
  var I = pg3Ipp(), r = I && I.pv.recFrase; if(!r || !r.from) return "";
  var fin = addDaysISO(r.from, (r.days||7)-1);
  if(todayISO()>fin) return "";
  return "Recordatorio diario activo hasta el "+pg3FechaCorta(fin)+".";
}
function pg3Tick(){
  if(!myUid() || !pg3Ready()) return;
  var hoy = todayISO(), h = new Date().getHours();
  /* a) compromiso de ayer sin responder: un aviso que pregunta si lo cumpliste */
  var mem = ppMem(), chP = false;
  mem.logs.forEach(function(l){
    if(!l.intent || !l.intent.t || l.intent.v || l.intent.notif || l.date>=hoy || fzDaysAgo(l.date, hoy)>2) return;
    l.intent.notif = hoy; chP = true;
    var txt = "¿Cumpliste lo que te propusiste "+(fzDaysAgo(l.date, hoy)===1 ? "ayer" : "el "+pg3FechaCorta(l.date))+"? «"+l.intent.t+"»";
    if(typeof gamNotifySelf==="function") gamNotifySelf("pp_intent", txt, "target", "pp_intent_"+l.date);
    state.diarioModuleViewBySubtab = state.diarioModuleViewBySubtab || {}; state.diarioModuleViewBySubtab["diarioSubtab:proposito"] = "hoy";
    pg3Coach("\uD83C\uDFAF "+txt, [{l:"Responder en Propósito", go:"diario:proposito"}]);
    pg3BrowserNotif(txt, "pp_intent_"+l.date);
  });
  if(chP) _pg3PpPersist();
  /* b) frase de propósito: un aviso al día durante 7 días, desde el día siguiente */
  var I = pg3Ipp(), r = I && I.pv.recFrase;
  if(r && r.t && r.from && hoy>=r.from && h>=7){
    var n = fzDaysAgo(r.from, hoy)+1;
    if(n>=1 && n<=(r.days||7) && !(r.sent||{})[hoy]){
      r.sent = r.sent || {}; r.sent[hoy] = 1; pg3IppPersist();
      var t2 = "Tu frase de propósito (día "+n+" de "+(r.days||7)+"): «"+r.t+"». Léela en voz alta.";
      if(typeof gamNotifySelf==="function") gamNotifySelf("ipp_frase", t2, "sun", "ipp_frase_"+hoy);
      pg3Coach("\u2600\uFE0F "+t2, [{l:"Abrir Propósito", go:"icp:proposito"}]);
      pg3BrowserNotif(t2, "ipp_frase_"+hoy);
    }
  }
}
var _pg3NotifRow = communityNotifRowHTML;
communityNotifRowHTML = function(n){
  if(n && n.type==="pp_intent" && n.refId){
    var date = String(n.refId).replace("pp_intent_", ""), l = ppMem().logs.find(function(y){ return y.date===date; }), e = l ? pg3IntentEstado(l) : null;
    var del = '<button type="button" class="post-util-btn" data-notif-'+(n.deleted ? 'restore' : 'del')+'="'+esc(n.id)+'" aria-label="'+(n.deleted ? 'Restaurar' : 'Eliminar')+'" title="'+(n.deleted ? 'Restaurar' : 'Eliminar')+'">'+iconSVG(n.deleted ? 'check' : 'trash',15)+'</button>';
    var acts = !e ? '' : (e.k==="none" || e.k==="next") ?
      '<div class="pg3-nacts"><button type="button" class="btn primary" data-pg3-intent="'+date+':1">Sí, lo cumplí</button><button type="button" class="btn" data-pg3-intent="'+date+':3">No</button></div>' :
      '<span class="pg3-tag is-'+e.k+'">'+e.t+'</span>';
    return '<div class="notif-row gam-notif'+(n.read ? '' : ' unread')+'"><span class="notif-dot'+(n.read ? ' read' : '')+'"></span><span class="avatar sm gam-notif-icon">'+iconSVG('target',16)+'</span>'+
      '<div style="flex:1;"><div style="font-size:13.5px;">'+esc(n.text || "")+'</div>'+acts+'<div class="comment-meta">'+fmtDateTimeShort(n.createdAt)+'</div></div>'+del+'</div>';
  }
  return _pg3NotifRow.apply(this, arguments);
};
document.addEventListener("click", function(e){
  var b = e.target && e.target.closest ? e.target.closest("[data-pg3-intent]") : null; if(!b) return;
  var p = b.getAttribute("data-pg3-intent").split(":");
  if(pg3Answer(p[0], p[1])){ if(state.activeTab==="notificaciones" && typeof renderNotificaciones==="function") renderNotificaciones(); else if(typeof renderAll==="function") renderAll(); }
});
setInterval(function(){ try{ pg3Tick(); }catch(e){ console.error("pg3Tick", e); } }, 60000);
setTimeout(function(){ try{ pg3Tick(); }catch(e){} }, 9000);

/* ---------- 7 · PDF de tu recorrido (se genera en el dispositivo, sin servicios externos) ---------- */
var PG3_HW = [278,278,355,556,556,889,667,191,333,333,389,584,278,333,278,278,556,556,556,556,556,556,556,556,556,556,278,278,584,584,584,556,1015,667,667,722,722,667,611,778,722,278,500,667,556,833,722,778,667,778,722,667,611,722,667,944,667,667,611,278,278,278,469,556,333,556,556,500,556,556,278,556,556,222,222,500,222,833,556,556,556,556,333,500,278,556,500,722,500,500,500,334,260,334,584];
var PG3_WIN = {"\u20AC":128,"\u201A":130,"\u201E":132,"\u2026":133,"\u2018":145,"\u2019":146,"\u201C":147,"\u201D":148,"\u2022":149,"\u2013":150,"\u2014":151,"\u203A":155};
function pg3PdfChar(ch){
  var c = ch.charCodeAt(0);
  if(c>=32 && c<127) return c;
  if(c>=160 && c<=255) return c;
  if(PG3_WIN[ch]) return PG3_WIN[ch];
  if(ch==="\u2713" || ch==="\u2714") return 0x2D;
  if(ch==="\t") return 32;
  var b = ch.normalize ? ch.normalize("NFD").charAt(0) : ""; var cb = b ? b.charCodeAt(0) : 0;
  return cb>=32 && cb<127 ? cb : null;
}
function pg3PdfClean(s){ var out = []; String(s==null ? "" : s).replace(/\r/g, "").split("").forEach(function(ch){ var c = pg3PdfChar(ch); if(c!=null) out.push(c); }); return out; }
function pg3PdfW(codes, size, bold){
  var w = 0; codes.forEach(function(c){
    var base = c>=32 && c<127 ? PG3_HW[c-32] : 556;
    if(c===237 || c===236 || c===239 || c===238 || c===205 || c===204) base = 278;
    if(c>=192 && c<=222 && c!==205 && c!==204) base = 690;
    w += base;
  });
  return w*size/1000*(bold ? 1.07 : 1);
}
function pg3PdfWrap(text, size, bold, maxW){
  var lines = [];
  String(text==null ? "" : text).split(/\n/).forEach(function(par){
    var words = par.split(/\s+/).filter(Boolean), cur = "";
    if(!words.length){ lines.push(""); return; }
    words.forEach(function(w){
      var t = cur ? cur+" "+w : w;
      if(pg3PdfW(pg3PdfClean(t), size, bold)<=maxW){ cur = t; return; }
      if(cur) lines.push(cur);
      cur = w;
      while(pg3PdfW(pg3PdfClean(cur), size, bold)>maxW && cur.length>8){ var k = cur.length-1; while(k>1 && pg3PdfW(pg3PdfClean(cur.slice(0, k)), size, bold)>maxW) k--; lines.push(cur.slice(0, k)); cur = cur.slice(k); }
    });
    if(cur) lines.push(cur);
  });
  return lines;
}
function pg3PdfStr(s){
  var codes = pg3PdfClean(s), o = "(";
  codes.forEach(function(c){ if(c===40 || c===41 || c===92) o += "\\"+String.fromCharCode(c); else if(c<32 || c>126) o += "\\"+("00"+c.toString(8)).slice(-3); else o += String.fromCharCode(c); });
  return o+")";
}
function pg3Rgb(hex){ var m = /^#?([0-9a-f]{6})$/i.exec(hex || ""); if(!m) return "0 0 0"; var n = parseInt(m[1], 16); return [(n>>16)&255, (n>>8)&255, n&255].map(function(v){ return (v/255).toFixed(3); }).join(" "); }
/* blocks: {t:"title"|"h2"|"h3"|"p"|"small"|"lbl"|"bar"|"sp"|"rule", text, col, pct, ind} */
function pg3PdfBuild(blocks, title){
  var W = 595.28, H = 841.89, ML = 56, MR = 56, MT = 64, MB = 60, maxW = W-ML-MR, pages = [], cur = null, y = 0;
  function newPage(){ cur = []; pages.push(cur); y = H-MT; }
  function need(h){ if(!cur || y-h<MB) newPage(); }
  function text(str, size, bold, col, x){ cur.push("BT /"+(bold ? "F2" : "F1")+" "+size+" Tf "+pg3Rgb(col || "#1f1d24")+" rg "+(x || ML).toFixed(2)+" "+y.toFixed(2)+" Td "+pg3PdfStr(str)+" Tj ET"); }
  newPage();
  blocks.forEach(function(b){
    if(b.t==="sp"){ y -= b.h || 8; return; }
    if(b.t==="rule"){ need(12); cur.push(pg3Rgb(b.col || "#d9d3e6")+" RG 0.8 w "+ML+" "+y.toFixed(2)+" m "+(W-MR)+" "+y.toFixed(2)+" l S"); y -= 14; return; }
    if(b.t==="bar"){
      need(20); var bw = maxW-210, pct = Math.max(0, Math.min(100, b.pct||0)), bx = ML+(b.ind||0)+110;
      y -= 10;
      text(b.text || "", 9.5, true, "#5b5468", ML+(b.ind||0));
      cur.push(pg3Rgb("#ece8f3")+" rg "+bx.toFixed(2)+" "+(y-1).toFixed(2)+" "+bw.toFixed(2)+" 8 re f");
      if(pct>0) cur.push(pg3Rgb(b.col || "#6a47b8")+" rg "+bx.toFixed(2)+" "+(y-1).toFixed(2)+" "+(bw*pct/100).toFixed(2)+" 8 re f");
      text(Math.round(pct)+" %", 9.5, true, "#1f1d24", bx+bw+8);
      y -= 8; return;
    }
    var S = {title:[22, true, 28], h2:[14.5, true, 20], h3:[11, true, 16], p:[10.5, false, 14.5], small:[9, false, 12.5], lbl:[8.2, true, 12.5]}[b.t] || [10.5, false, 14.5];
    var indent = b.ind || 0, lines = pg3PdfWrap(b.text, S[0], S[1], maxW-indent-(b.t==="h2" ? 12 : 0));
    if(b.t==="h2"){ need(S[2]*lines.length+40); y -= 10; }
    if(b.t==="h3") need(S[2]+34);
    if(b.t==="title") y -= 4;
    lines.forEach(function(ln){
      need(S[2]);
      var asc = S[0]*0.82; y -= asc;
      if(b.t==="h2") cur.push(pg3Rgb(b.col || "#6a47b8")+" rg "+ML+" "+(y-4).toFixed(2)+" 4 "+(S[0]+4).toFixed(2)+" re f");
      var col = b.t==="h2" ? "#1f1d24" : b.col ? b.col : (b.t==="small" || b.t==="lbl" ? "#6b6478" : "#1f1d24");
      text(ln, S[0], S[1], col, ML+indent+(b.t==="h2" ? 12 : 0)); y -= (S[2]-asc);
    });
    y -= b.t==="title" ? 8 : b.t==="h2" ? 4 : b.t==="p" ? 4 : 1;
  });
  pages.forEach(function(pg, i){ pg.push("BT /F1 8.5 Tf "+pg3Rgb("#8b8597")+" rg "+ML+" 32 Td "+pg3PdfStr((title || "The Value")+" \u00B7 página "+(i+1)+" de "+pages.length)+" Tj ET"); });
  var objs = [], off = [];
  function add(s){ objs.push(s); return objs.length; }
  add("<< /Type /Catalog /Pages 2 0 R >>"); add("");
  var f1 = add("<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >>");
  var f2 = add("<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold /Encoding /WinAnsiEncoding >>");
  var kids = [];
  pages.forEach(function(pg){
    var stream = pg.join("\n");
    var c = add("<< /Length "+stream.length+" >>\nstream\n"+stream+"\nendstream");
    var p = add("<< /Type /Page /Parent 2 0 R /MediaBox [0 0 "+W+" "+H+"] /Resources << /Font << /F1 "+f1+" 0 R /F2 "+f2+" 0 R >> >> /Contents "+c+" 0 R >>");
    kids.push(p+" 0 R");
  });
  objs[1] = "<< /Type /Pages /Kids ["+kids.join(" ")+"] /Count "+kids.length+" >>";
  var info = add("<< /Title "+pg3PdfStr(title || "The Value")+" /Producer (The Value) >>");
  var out = "%PDF-1.4\n%\u00E2\u00E3\u00CF\u00D3\n";
  objs.forEach(function(o, i){ off.push(out.length); out += (i+1)+" 0 obj\n"+o+"\nendobj\n"; });
  var xref = out.length;
  out += "xref\n0 "+(objs.length+1)+"\n0000000000 65535 f \n"+off.map(function(o){ return ("0000000000"+o).slice(-10)+" 00000 n \n"; }).join("");
  out += "trailer\n<< /Size "+(objs.length+1)+" /Root 1 0 R /Info "+info+" 0 R >>\nstartxref\n"+xref+"\n%%EOF";
  var bytes = new Uint8Array(out.length); for(var i=0; i<out.length; i++) bytes[i] = out.charCodeAt(i) & 255;
  return new Blob([bytes], {type:"application/pdf"});
}
function pg3RecorridoBlocks(){
  tvPropSync(); pg3CapsRefresh();
  var I = pg3Ipp() || {pv:{ent:[], reglas:{}, rueda:{}}}, pv = I.pv, M = ppMem().mapa, prog = I.prog || {};
  var acct = (typeof tvAcct==="function" ? tvAcct() : {}) || {}, name = [acct.name, acct.last].filter(Boolean).join(" ") || (typeof profileDisplayName==="function" ? profileDisplayName() : "");
  var B = [{t:"small", text:"The Value \u00B7 ICP Propósito"}, {t:"title", text:"Mi recorrido en Propósito"}];
  if(name) B.push({t:"p", text:name});
  B.push({t:"small", text:"Generado el "+(typeof fmtDateLong==="function" ? fmtDateLong(todayISO()) : todayISO())+" con todo lo que has escrito en el programa y en Tareas diarias."}, {t:"rule"});
  var frase = pg3Frase();
  if(frase){ B.push({t:"lbl", text:"MI FRASE DE PROPÓSITO"}, {t:"p", text:frase}, {t:"sp", h:6}); }
  var tot = M.filter(function(x){ return x.e; }), comp = tot.filter(function(x){ return x.c && x.a; });
  B.push({t:"small", text:tot.length+(tot.length===1 ? " experiencia" : " experiencias")+" \u00B7 "+comp.length+" con sus tres partes \u00B7 "+tot.filter(function(x){ return tvPropAvance(x)>=100; }).length+" logradas"});
  var hay = false;
  PP_FAM_ORDER.forEach(function(fk){
    var fam = PP_FAMS[fk];
    PP_AREAS.filter(function(a){ return a.f===fk; }).forEach(function(a){
      var X = M.filter(function(x){ return x.area===a.id && x.e; }), r = (pv.rueda||{})[a.id] || {}, g = (pv.reglas||{})[a.id] || {};
      var sueltas = (pv.ent||[]).filter(function(e){ return e.a===a.id && String(e.t||"").trim() && !M.some(function(x){ return x.ipp && x.ipp[{exp:"e", crec:"c", apor:"a"}[e.p]]===e.id; }); });
      if(!X.length && r.S==null && r.I==null && !g.vieja && !g.nueva && !sueltas.length) return;
      hay = true;
      B.push({t:"h2", text:a.n, col:fam.col}, {t:"small", text:fam.n+" \u00B7 "+a.desc});
      if(r.S!=null) B.push({t:"bar", text:"Satisfacción", pct:r.S*10, col:"#b5652a"});
      if(r.I!=null) B.push({t:"bar", text:"Importancia", pct:r.I*10, col:"#6a5a9e"});
      if(g.vieja || g.nueva){ B.push({t:"lbl", text:"REGLA PRESTADA"}); if(g.vieja) B.push({t:"p", text:"La que aprendí: "+g.vieja, ind:10}); if(g.nueva) B.push({t:"p", text:"Mi regla nueva: "+g.nueva, ind:10}); }
      X.forEach(function(x, i){
        B.push({t:"sp", h:4}, {t:"h3", text:"Experiencia "+(i+1)+(X.length>1 ? " de "+X.length : "")});
        B.push({t:"lbl", text:"EXPERIENCIA", col:PP_PCOL.exp}, {t:"p", text:x.e, ind:10});
        B.push({t:"lbl", text:"CRECIMIENTO", col:PP_PCOL.crec}, {t:"p", text:x.c || "Sin escribir todavía.", ind:10});
        if((x.caps||[]).length) B.push({t:"small", text:"Capacidades: "+x.caps.map(function(c){ return PP_CP[c] ? PP_CP[c].n : c; }).join(", "), ind:10});
        B.push({t:"lbl", text:"CONTRIBUCIÓN", col:PP_PCOL.apor}, {t:"p", text:x.a || "Sin escribir todavía.", ind:10});
        B.push({t:"lbl", text:"PLAN PARA LOGRARLA"}, {t:"p", text:x.plan || "Sin plan todavía.", ind:10});
        B.push({t:"bar", text:"Avance", pct:tvPropAvance(x), col:"#2f6f62", ind:10});
      });
      if(sueltas.length){ B.push({t:"lbl", text:"OTRAS RESPUESTAS DEL TEST"}); sueltas.forEach(function(e){ B.push({t:"p", text:({exp:"Vivir", crec:"Crecer", apor:"Aportar"}[e.p] || "")+": "+e.t, ind:10}); }); }
    });
  });
  if(!hay) B.push({t:"sp", h:10}, {t:"p", text:"Todavía no has escrito nada por áreas. Cuando escribas tus experiencias en el test o en Tareas diarias, aparecerán aquí."});
  var L = (typeof IPP_CATALOG!=="undefined" ? IPP_CATALOG.lecciones : []).filter(function(l){ var p = prog[l.id] || {}; return p.ejTxt || p.tarea || (p.refl && Object.keys(p.refl).length); });
  if(L.length){
    B.push({t:"sp", h:6}, {t:"h2", text:"Lo que escribiste en las lecciones", col:"#4a6fa5"});
    L.forEach(function(l){
      var p = prog[l.id] || {};
      B.push({t:"h3", text:"Lección "+l.id+" \u00B7 "+l.titulo});
      if(p.ejTxt) B.push({t:"lbl", text:"EJERCICIO \u00B7 "+String(l.ejercicio.n).toUpperCase()}, {t:"p", text:p.ejTxt, ind:10});
      if(p.tarea) B.push({t:"lbl", text:"TAREA PERSONAL"}, {t:"p", text:p.tarea, ind:10});
      Object.keys(p.refl || {}).forEach(function(k){ B.push({t:"small", text:(l.reflexion[k] || "Reflexión"), ind:10}, {t:"p", text:p.refl[k], ind:10}); });
    });
  }
  return B;
}
function tvPropPdfBlob(){ return pg3PdfBuild(pg3RecorridoBlocks(), "Mi recorrido en Propósito"); }
function tvPropPdf(mode){
  var blob;
  try{ blob = tvPropPdfBlob(); }catch(e){ console.error("pdf", e); tvToast("No se pudo crear el PDF. Inténtalo de nuevo."); return; }
  if(PG3.pdfUrl) try{ URL.revokeObjectURL(PG3.pdfUrl); }catch(e){}
  var url = PG3.pdfUrl = URL.createObjectURL(blob), fname = "mi-recorrido-proposito.pdf";
  if(mode==="download"){
    var a = document.createElement("a"); a.href = url; a.download = fname; document.body.appendChild(a); a.click(); a.remove();
    tvToast("PDF descargado", "ok"); return;
  }
  var el = document.getElementById("pg3-pdf"); if(el) el.remove();
  el = document.createElement("div"); el.id = "pg3-pdf"; el.setAttribute("role", "dialog"); el.setAttribute("aria-modal", "true"); el.setAttribute("aria-label", "Mi recorrido en Propósito");
  el.innerHTML = '<div class="pg3-pdf-box"><div class="pg3-pdf-h"><b>Mi recorrido en Propósito</b><div class="pg3-pdf-acts">'+
    '<a class="btn" href="'+url+'" download="'+fname+'">'+iconSVG('download',14)+'<span>Descargar</span></a><a class="btn ghost" href="'+url+'" target="_blank" rel="noopener">Abrir en otra pestaña</a>'+
    '<button type="button" class="pg3-pdf-x" data-pg3-pdfx aria-label="Cerrar">\u00D7</button></div></div><iframe src="'+url+'" title="Mi recorrido en Propósito (PDF)"></iframe></div>';
  document.body.appendChild(el);
  el.addEventListener("click", function(e){ if(e.target===el || (e.target.closest && e.target.closest("[data-pg3-pdfx]"))) el.remove(); });
  var onKey = function(ev){ if(ev.key==="Escape"){ var x = document.getElementById("pg3-pdf"); if(x) x.remove(); document.removeEventListener("keydown", onKey); } };
  document.addEventListener("keydown", onKey);
  var xb = el.querySelector("[data-pg3-pdfx]"); if(xb) try{ xb.focus(); }catch(e){}
}
/* Mi diario › Anexos */
if(!JOURNAL_SUBTABS.some(function(t){ return t.id==="anexos"; })) JOURNAL_SUBTABS.push({id:"anexos", label:"Anexos"});
function pg3AnexosHTML(){
  var I = pg3Ipp(), up = I && I.updatedAt ? String(I.updatedAt).slice(0, 10) : null, M = ppMem().mapa.filter(function(x){ return x.e; });
  return '<section class="card pg3-anexos"><h3>Anexos</h3><p class="sub">Documentos que se crean con lo que escribes en otras secciones. Siempre están al día.</p>'+
    '<div class="pg3-anexo"><span class="pg3-anexo-ic">'+iconSVG('book',20)+'</span><div class="pg3-anexo-t"><b>Mi recorrido en Propósito</b><span>PDF por área de vida: experiencia, crecimiento, contribución, plan y avance. '+M.length+(M.length===1 ? ' experiencia' : ' experiencias')+(up ? ' · última edición el '+up.slice(8,10)+'/'+up.slice(5,7)+'/'+up.slice(0,4) : '')+'.</span></div>'+
    '<div class="pg3-anexo-a"><button type="button" class="btn" data-pg3-pdf="open">Ver</button><button type="button" class="btn ghost" data-pg3-pdf="download">'+iconSVG('download',14)+'<span>Descargar</span></button></div></div></section>';
}
var _pg3RJ = renderJournal;
renderJournal = function(){
  if(state.journalSubtab!=="anexos") return _pg3RJ.apply(this, arguments);
  $("#main").innerHTML = journalHeadHTML() + pg3AnexosHTML();
  $all('[data-journal-subtab]').forEach(function(btn){ btn.addEventListener('click', function(){ state.journalSubtab = btn.getAttribute('data-journal-subtab'); renderJournal(); }); });
};
document.addEventListener("click", function(e){ var b = e.target && e.target.closest ? e.target.closest("[data-pg3-pdf]") : null; if(b) tvPropPdf(b.getAttribute("data-pg3-pdf")); });

/* ---------- 8 · Niveles: los EXP grandes de un programa piden práctica en Tareas diarias ----------
   Días acumulados (no seguidos) con registro en la Tareas diarias de ese programa:
   evaluación final 7 días, programa completo 21 días. Lo ya ganado no se quita. */
var PG3_PRACTICA = {gratitud:"agradecimiento", abundancia:"abundanciaMod", visualizacion:"visualizacionMod", valores:"valoresDiario", capacidades:"fortalezas", emociones:"emocionesMem", proposito:"propositoMod"};
var PG3_DIAS = {eval:7, programa:21};
function tvPracticeDays(key){
  var st = PG3_PRACTICA[key]; if(!st) return null;
  var m = state[st]; if(!m || !Array.isArray(m.logs)) return 0;
  var s = {}; m.logs.forEach(function(l){ if(l && /^\d{4}-\d{2}-\d{2}$/.test(l.date || "")) s[l.date] = 1; });
  return Object.keys(s).length;
}
var _pg3ScanIcp = expScanIcpProgram;
expScanIcpProgram = function(P){
  var d = tvPracticeDays(P.key);
  if(d==null) return _pg3ScanIcp.apply(this, arguments);
  var orig = expAward;
  expAward = function(action){
    if((action==="icp_eval_final" || action==="icp_eval_excelente") && d<PG3_DIAS.eval) return false;
    if(action==="icp_programa" && d<PG3_DIAS.programa) return false;
    return orig.apply(this, arguments);
  };
  try{ return _pg3ScanIcp.apply(this, arguments); } finally{ expAward = orig; }
};

/* ---------- 9 · «Tu propósito» en cada módulo, conectado con tu perfil ---------- */
var PG3_STRIP_AREA = {cuerpo:"salud", meditaciones:"espiritual", comunidad:"comunidad"};
var PG3_STRIP_TABS = {home:1, icp:1, diario:1, meditaciones:1, retos:1, cuerpo:1, analisis:1, evolucion:1, journal:1, comunidad:1};
function pg3Frase(){
  var I = pg3Ipp(), F = (I && I.pv.frase) || {};
  if(["vivir","crecer","aportar"].every(function(k){ return String(F[k]||"").trim(); })) return "Quiero vivir "+F.vivir.trim().replace(/[.]$/, "")+", crecer "+F.crecer.trim().replace(/[.]$/, "")+" y aportar "+F.aportar.trim().replace(/[.]$/, "")+".";
  if(state.propositoMod && String(state.propositoMod.proposito || "").trim()) return String(state.propositoMod.proposito).trim();
  var r = I && I.pv.recFrase; if(r && String(r.t || "").trim()) return String(r.t).trim();
  var t = I && I.prog && I.prog[11] && I.prog[11].tarea; return t ? String(t).trim() : "";
}
function pg3Foco(tab){
  var M = (state.propositoMod && Array.isArray(state.propositoMod.mapa) ? state.propositoMod.mapa : []).filter(function(x){ return x && x.e && tvPropAvance(x)<100; });
  var ar = PG3_STRIP_AREA[tab];
  if(ar){ var A = M.filter(function(x){ return x.area===ar || (ar==="comunidad" && x.area==="amistades"); }); if(A.length) M = A; }
  return M.slice().sort(function(a, b){ return ((b.plan ? 1 : 0) - (a.plan ? 1 : 0)) || (tvPropAvance(b) - tvPropAvance(a)) || (String(ppUltimo(b)) > String(ppUltimo(a)) ? 1 : -1); })[0] || null;
}
function pg3StripHTML(tab){
  var fr = pg3Frase(), x = pg3Foco(tab), pct = typeof pgPct==="function" ? pgPct() : 100;
  var hint = {cuerpo:"Tu cuerpo, al servicio de lo que quieres vivir", meditaciones:"Medita con tu propósito presente", retos:"Tus retos empujan tus experiencias", journal:"Escribe sobre lo que quieres vivir", comunidad:"Comparte lo que quieres aportar", evolucion:"Cada nivel te acerca a tu propósito", analisis:"Tus datos, junto a tu propósito"}[tab] || "Tu propósito, en todo lo que haces";
  if(!fr && !x){
    return '<div class="pg3-strip is-empty" data-pg3-strip><span class="pg3-strip-ic">'+iconSVG('compass',16)+'</span><div class="pg3-strip-b"><b>Tu propósito</b><span>Todavía no lo has escrito. Empieza por una experiencia que quieras vivir.</span></div>'+
      '<div class="pg3-strip-a">'+(pct<100 ? '<button type="button" class="pg3-chip" data-pg3-go="perfil">Perfil '+pct+' %</button>' : '')+'<button type="button" class="pg3-chip is-main" data-pg3-go="registro">Definir mi propósito</button></div></div>';
  }
  var av = x ? tvPropAvance(x) : 0;
  return '<div class="pg3-strip" data-pg3-strip><span class="pg3-strip-ic">'+iconSVG('compass',16)+'</span><div class="pg3-strip-b"><span class="pg3-strip-k">'+esc(hint)+'</span>'+
    (fr ? '<b class="pg3-strip-f">«'+esc(fr.length>150 ? fr.slice(0, 148)+"…" : fr)+'»</b>' : '<b class="pg3-strip-f">Aún sin frase de propósito: la escribes en ICP Propósito, lección 11.</b>')+
    (x ? '<span class="pg3-strip-x"><span>En foco: '+esc(x.e.length>90 ? x.e.slice(0, 88)+"…" : x.e)+'</span><i class="pg3-strip-bar" aria-hidden="true"><i style="width:'+av+'%"></i></i><span>'+av+' %'+(x.plan ? '' : ' · sin plan')+'</span></span>' : '')+'</div>'+
    '<div class="pg3-strip-a">'+(pct<100 ? '<button type="button" class="pg3-chip" data-pg3-go="perfil">Perfil '+pct+' %</button>' : '')+'<button type="button" class="pg3-chip is-main" data-pg3-go="resultados">Ver mi propósito</button></div></div>';
}
function pg3StripPlace(){
  var main = document.getElementById("main"); if(!main) return;
  var tab = state.activeTab, au = document.getElementById("tv-auth"), old = main.querySelector("[data-pg3-strip]");
  var off = !myUid() || !PG3_STRIP_TABS[tab] || (tab==="icp" && state.icpSubtab==="proposito") || (tab==="diario" && state.diarioSubtab==="proposito") || (au && !au.classList.contains("tv-auth-leave")) || (state.db && !state.propositoModLoaded);
  if(off){ if(old) old.remove(); return; }
  var html = pg3StripHTML(tab), k = tab+"|"+html.length;
  if(old && old.getAttribute("data-k")===k && old.parentNode===main) return;
  var tmp = document.createElement("div"); tmp.innerHTML = html; var node = tmp.firstChild; node.setAttribute("data-k", k);
  if(old) old.remove();
  var first = main.firstElementChild;
  if(first && first.nextSibling && /\b(card|section-title|icp-greeting-card|purpose-head-card)\b/.test(first.className || "")) main.insertBefore(node, first.nextSibling);
  else if(first) main.insertBefore(node, first); else main.appendChild(node);
}
function pg3StripSoon(){ clearTimeout(PG3.stripT); PG3.stripT = setTimeout(function(){ try{ pg3StripPlace(); }catch(e){ console.error("pg3Strip", e); } }, 140); }
(function(){
  var main = document.getElementById("main");
  if(!main || !("MutationObserver" in window)) return;
  PG3.obs = new MutationObserver(function(muts){
    for(var i=0; i<muts.length; i++){
      var add = muts[i].addedNodes;
      for(var j=0; j<add.length; j++){ if(!(add[j].nodeType===1 && add[j].hasAttribute("data-pg3-strip"))){ pg3StripSoon(); return; } }
    }
  });
  PG3.obs.observe(main, {childList:true});
})();
document.addEventListener("click", function(e){
  var b = e.target && e.target.closest ? e.target.closest("[data-pg3-go]") : null; if(!b) return;
  var g = b.getAttribute("data-pg3-go");
  if(g==="perfil"){ if(typeof pgOpenProfile==="function") pgOpenProfile(); else tvGo("config", {}); return; }
  tvPropGo(g);
});
