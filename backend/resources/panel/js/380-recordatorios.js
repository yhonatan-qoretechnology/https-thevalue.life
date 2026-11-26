/* ---------- Recordatorios ---------- */
/* Entiende: «en 20 minutos», «en una hora», «a las 18:30», «a las 8 de la tarde», «mañana a las 9»,
   «a las 7 y media», «al mediodía», «esta noche» y «todos los días a las 8». */
function tvCoachParseWhen(text, nowD){
  var now = nowD || new Date(), low = tvCoachNorm(text), m, used = [];
  var rel = /\ben (\d+|un|una|media|medio) ?(minutos?|mins?|horas?|h)\b/.exec(low) || /\ben (media hora|un cuarto de hora|un rato)\b/.exec(low);
  if(rel){
    var mins;
    if(rel[1]==="media hora") mins = 30; else if(rel[1]==="un cuarto de hora") mins = 15; else if(rel[1]==="un rato") mins = 30;
    else { var n = rel[1]==="un" || rel[1]==="una" ? 1 : rel[1]==="media" || rel[1]==="medio" ? 0.5 : +rel[1]; mins = /^h/.test(rel[2]) ? n*60 : n; }
    if(mins>0 && mins<=7*24*60) return {date:new Date(now.getTime() + mins*60000), used:[rel[0]]};
  }
  var dayOff = /\bpasado manana\b/.test(low) ? 2 : (/\bmanana\b/.test(low.replace(/de la manana|por la manana/g, "")) ? 1 : 0);
  if(dayOff) used.push(dayOff===2 ? "pasado manana" : "manana");
  var h = null, mi = 0, mer = null, literal = /todos los dias|cada dia|a diario/.test(low);
  if((m = /\b(?:a|para) (?:las|la) (\d{1,2})(?:[:.h](\d{2}))?(?: ?(?:h|hs|horas))?(?: y (media|cuarto))?(?: menos cuarto)?(?: (?:de la |por la )?(manana|tarde|noche|am|pm))?/.exec(low))){
    h = +m[1]; mi = m[2] ? +m[2] : (m[3]==="media" ? 30 : m[3]==="cuarto" ? 15 : 0); mer = m[4] || null; if(m[2]) literal = true;
    if(/menos cuarto/.test(m[0])){ h = h-1; mi = 45; }
    used.push(m[0]);
  } else if((m = /\b(\d{1,2})[:h](\d{2})\b/.exec(low))){ h = +m[1]; mi = +m[2]; literal = true; used.push(m[0]); }
  else if(/\bal mediodia\b/.test(low)){ h = 12; used.push("al mediodia"); }
  else if(/\besta noche\b/.test(low)){ h = 21; used.push("esta noche"); }
  else if(/\besta tarde\b/.test(low)){ h = 17; used.push("esta tarde"); }
  else if(dayOff && /\bpor la manana\b/.test(low)){ h = 9; used.push("por la manana"); }
  if(h==null){ if(dayOff){ h = 9; } else return null; }
  if(h<0 || h>23 || mi>59) return null;
  if(mer==="noche" && h===12) h = 0;
  else if(mer==="tarde" || mer==="pm" || (mer==="noche" && h>=6)){ if(h<12) h += 12; }
  else if((mer==="manana" || mer==="am") && h===12) h = 0;
  var d = new Date(now.getFullYear(), now.getMonth(), now.getDate() + dayOff, h, mi, 0, 0);
  if(!mer && !literal && h<=12){
    if(dayOff){ if(h>=1 && h<=6) d.setHours(h+12); }
    else if(d <= now && h<12){ var pmD = new Date(d.getTime() + 12*3600000); if(pmD > now) d = pmD; }
  }
  if(!dayOff && d <= now) d = new Date(d.getTime() + 864e5);
  return {date:d, used:used};
}
function tvCoachReminderText(text){
  var s = " "+String(text)+" ";
  s = s.replace(/\b(por favor|porfa)\b/gi, " ")
       .replace(/\b(recu[eé]rdame|recordarme|av[ií]same|recu[eé]rdamelo|pon(?:me)? un recordatorio(?: para)?|crea un recordatorio(?: para)?|recordatorio(?: para)?)(?=\s|$|[,.:;!?])/gi, " ")
       .replace(/\b(todos los d[ií]as|cada d[ií]a|a diario)(?=\s|$|[,.:;!?])/gi, " ")
       .replace(/\ben (\d+|un|una|media|medio) ?(minutos?|mins?|horas?|h)\b/gi, " ")
       .replace(/\ben (media hora|un cuarto de hora|un rato)\b/gi, " ")
       .replace(/\b(?:a|para) (?:las|la) \d{1,2}(?:[:.h]\d{2})?(?: ?(?:h|hs|horas))?(?: y (?:media|cuarto))?(?: menos cuarto)?(?: (?:de la |por la )?(?:ma(?:ñ|n)ana|tarde|noche|am|pm))?(?=\s|$|[,.:;!?])/gi, " ")
       .replace(/\b\d{1,2}[:h]\d{2}\b/g, " ")
       .replace(/\b(al mediod[ií]a|esta noche|esta tarde|por la ma(?:ñ|n)ana|de la ma(?:ñ|n)ana|de la tarde|de la noche)(?=\s|$|[,.:;!?])/gi, " ")
       .replace(/\b(pasado )?ma(?:ñ|n)ana(?=\s|$|[,.:;!?])/gi, " ")
       .replace(/\s+/g, " ").trim()
       .replace(/^(que|de|a|para|el|la)\s+/i, "").replace(/^(que)\s+/i, "")
       .replace(/[\s,.;:!¡?¿-]+$/g, "").replace(/^[\s,.;:!¡?¿-]+/g, "");
  return s;
}
function tvCoachReminderFrom(text){
  var when = tvCoachParseWhen(text), what = tvCoachReminderText(text), daily = /todos los dias|cada dia|a diario/.test(tvCoachNorm(text));
  if(!what) what = "tu recordatorio";
  if(!when){ tvCoach.pending = {text:what, repeat:daily ? "daily" : null}; return tvCoachSay("¿A qué hora te recuerdo «"+what+"»? Por ejemplo: «a las 18:30» o «en 20 minutos»."); }
  return tvCoachAddReminder(what, when.date, daily ? "daily" : null);
}
function tvCoachAddReminder(what, date, repeat){
  var r = {id:cid("rem"), text:what, at:date.toISOString(), repeat:repeat||null, done:false, createdAt:nowISO()};
  tvCoachR().items.push(r); tvCoachSaveRem();
  var acts = [{l:"Mis recordatorios", act:"rem-list"}, {l:"Cancelar", act:"rem-cancel:"+r.id}];
  if(("Notification" in window) && Notification.permission==="default") acts.push({l:"Avisos del navegador", act:"notify"});
  return tvCoachSay("Listo ✅ Te recuerdo «"+what+"» "+(repeat==="daily" ? "todos los días a las "+tvCoachHM(date) : tvCoachWhenLabel(date))+".", {actions:acts});
}
function tvCoachListReminders(){
  var items = tvCoachR().items.filter(function(x){ return !x.done; }).sort(function(a,b){ return String(a.at).localeCompare(String(b.at)); });
  if(!items.length) return tvCoachSay("No tienes recordatorios pendientes. Pídeme uno, por ejemplo: «recuérdame estirar en 30 minutos».", {actions:[{l:"Crear uno", act:"fill:Recuérdame "}]});
  return tvCoachSay((items.length===1 ? "Tienes 1 recordatorio:" : "Tienes "+items.length+" recordatorios:")+"\n"+items.slice(0,6).map(function(x){ return "• "+x.text+" — "+(x.repeat==="daily" ? "cada día a las "+tvCoachHM(x.at) : tvCoachWhenLabel(x.at)); }).join("\n"),
    {actions:items.slice(0,3).map(function(x){ return {l:"Cancelar «"+(x.text.length>18 ? x.text.slice(0,17)+"…" : x.text)+"»", act:"rem-cancel:"+x.id}; })});
}
function tvCoachFire(r){
  if(r.repeat==="daily"){ var nx = new Date(Date.parse(r.at)); while(nx.getTime() <= Date.now()) nx = new Date(nx.getTime() + 864e5); r.at = nx.toISOString(); }
  else r.done = true;
  tvCoachSaveRem();
  tvCoachSay("⏰ Recordatorio: **"+r.text+"**", {banner:true, actions:[{l:"Hecho", act:"rem-done:"+r.id}, {l:"10 min más", act:"rem-snooze:"+r.id}]});
  try{ if(document.hidden && ("Notification" in window) && Notification.permission==="granted") new Notification(TV_COACH_NAME, {body:"⏰ "+r.text, tag:r.id}); }catch(e){}
}

/* ---------- Avisos que llegan solos (uno por franja y día) ---------- */
function tvCoachGreeting(){
  var t = tvCoachT(), first = !t.messages.length, name = tvCoachFirstName();
  var n = clamp(dayNumberFor(todayISO()), 0, TOTAL_DAYS), habits = tvHabitsFor(todayISO()), pend = habits.filter(function(h){ return !h.done; });
  var hello = tvGreetingWord()+(name ? ", "+name : "")+" 👋";
  if(first) tvCoachSay(hello+" Soy tu coach de The Value. Te escribiré para recordarte tus prácticas y tus metas, y darte algún consejo.", {banner:true});
  else tvCoachSay(hello+(n>=1 && n<=TOTAL_DAYS ? " Hoy es el día "+n+" de "+TOTAL_DAYS+"." : ""), {banner:true});
  tvCoachSay(tvCoachTodayText(habits, pend), {actions: pend.length ? tvCoachHabitActions(pend) : []});
  if(first) tvCoachSay("Escríbeme cuando quieras. Por ejemplo: «recuérdame beber agua a las 17:00» o «¿qué entreno hoy?».");
}
function tvCoachNudge(slot){
  var today = todayISO(), habits = tvHabitsFor(today), pend = habits.filter(function(h){ return !h.done; });
  if(slot==="mediodia"){
    if(!tvPlanKeyAllowed("cuerpo/alimentacion")) return;
    var t = tvNutriTargets(), day = tvNutriDay(today), goal = t ? t.water : 8;
    if(day.water < Math.ceil(goal/2)) return tvCoachSay("💧 Llevas "+day.water+" de "+goal+" vasos de agua. Un vaso ahora te ayuda a mantener la energía de la tarde.", {banner:true, actions:[{l:"+1 vaso", act:"water+1"}, {l:"Ver Nutrición", go:"cuerpo:alimentacion"}]});
    if(!day.items.length) return tvCoachFood(true);
  } else if(slot==="tarde"){
    if(pend.length>=3) return tvCoachSay("Te quedan "+pend.length+" prácticas para cerrar el día: "+tvCoachList(pend.map(function(h){ return h.label; }))+". ¿Empezamos por la más corta?", {banner:true, actions:tvCoachHabitActions(pend)});
    var all = state.fisicoEntrenamientos||[], since = addDaysISO(today, -2);
    if(!all.some(function(e){ return e.date && e.date>=since; })) return tvCoachWorkout(true);
  } else if(slot==="noche"){
    var j = habits.filter(function(h){ return h.id==="journal"; })[0];
    if(j && !j.done && tvCoachCan("journal")) return tvCoachSay("🌙 Antes de dormir: escribe dos líneas en Mi diario. ¿Qué aprendiste hoy?", {banner:true, actions:[{l:"Escribir en Mi diario", go:"journal:escribir"}]});
  }
}
function tvCoachEvent(type, text, data){
  if(!tvCoachActive()) return;
  if(!state.coachThreadLoaded){ tvCoach.events.push([type, text, data]); return; }
  if(type==="level_up") tvCoachSay("🏆 "+text+" Cada nivel es la suma de días como hoy.", {banner:true, actions:[{l:"Ver mi evolución", go:"evolucion"}]});
  else if(type==="badge") tvCoachSay("🏅 "+text+". ¡Enhorabuena!", {banner:true, actions:[{l:"Ver mis logros", go:"evolucion:logros"}]});
  else if(type==="reto_diario") tvCoachSay("🎯 "+text+". ¿Te animas hoy?", {banner:true, actions:[{l:"Ver el reto", go:"retos"}]});
  else if(type==="concept" && data) tvCoachSay("✨ Tu IA de Value tiene un concepto nuevo: **«"+data.titular+"»** ("+data.score+"/100). Tu acción de esta semana: "+data.recomendacion, {banner:state.activeTab!=="analisis" && !document.querySelector('[data-cpt-modal]'), actions:[{l:"Ver mi concepto", go:"analisis:concepto"}]});
  else if(type==="workout" && data) tvCoachSay("¡Bien hecho! 💪 "+data.minutes+" min y unas "+data.kcal+" kcal con «"+data.name+"». Bebe agua y estira un poco.");
}
var tvCoachGamNotify = gamNotifySelf;
gamNotifySelf = function(type, text, icon, refId){
  var r = tvCoachGamNotify.apply(this, arguments);
  if(type==="level_up" || type==="badge" || type==="reto_diario") try{ tvCoachEvent(type, text); }catch(e){}
  return r;
};
function tvCoachTick(){
  if(!tvCoachActive()){ tvCoachEnsureUI(); return; }
  tvCoachClock();
  if(!tvCoachReady()) return;
  if(tvCoach.events.length){ var ev = tvCoach.events.splice(0); ev.forEach(function(e){ tvCoachEvent(e[0], e[1], e[2]); }); }
  var now = Date.now(), today = todayISO(), t = tvCoachT();
  tvCoachR().items.forEach(function(r){ if(!r.done && r.at && Date.parse(r.at) <= now) tvCoachFire(r); });
  if(now - tvCoach.bootAt < 3500) return;
  if(t.lastGreet!==today){ t.lastGreet = today; tvCoachSave(); tvCoachGreeting(); return; }
  if(t.muted) return;
  var d = new Date(), h = d.getHours() + d.getMinutes()/60;
  var slot = h>=13 && h<16 ? "mediodia" : h>=18 && h<21 ? "tarde" : h>=21 && h<23.5 ? "noche" : null;
  if(!slot || t.nudges[today+":"+slot]) return;
  t.nudges[today+":"+slot] = 1; tvCoachSave();
  tvCoachNudge(slot);
}

/* ---------- Interfaz: borde de la pantalla, aviso tipo notificación y teléfono ---------- */
function tvCoachEnsureUI(){
  var ln = document.getElementById('tv-coach-launcher');
  if(!tvCoachActive()){
    if(myUid() && !tvCoach.retry) tvCoach.retry = setTimeout(function(){ tvCoach.retry = null; tvCoachEnsureUI(); }, 1500);
    if(ln) ln.parentNode.removeChild(ln);
    var bn = document.getElementById('tv-coach-banner'); if(bn) bn.parentNode.removeChild(bn);
    if(tvCoach.open) tvCoachClose(true);
    return;
  }
  if(!ln){
    ln = document.createElement('button'); ln.type = 'button'; ln.id = 'tv-coach-launcher'; ln.className = 'tv-coach-launcher is-tucked';
    ln.innerHTML = '<span class="tv-cl-ic">'+iconSVG('phone',22)+'</span><span class="tv-cl-badge" hidden></span>';
    ln.addEventListener('click', function(){ tvCoachOpen(); });
    document.body.appendChild(ln);
  }
  tvCoachUpdateLauncher(false);
  if(!tvCoach.timer){ tvCoach.bootAt = Date.now(); tvCoach.timer = setInterval(tvCoachTick, 15000); setTimeout(tvCoachTick, 4000); }
  if(tvCoach.open){ var log = document.querySelector('.tv-phone .tv-msg-log'); if(log && log.__count!==tvCoachT().messages.length){ log.__count = tvCoachT().messages.length; tvCoachRenderLog(); } }
}
function tvCoachUpdateLauncher(ping){
  var ln = document.getElementById('tv-coach-launcher'); if(!ln) return;
  var n = tvCoach.open ? 0 : tvCoachUnread(), b = ln.querySelector('.tv-cl-badge');
  var label = n>9 ? '9+' : String(n), changed = n && b.textContent!==label;
  b.hidden = !n; b.textContent = label;
  if(changed && !TVM.reduce()) TVM.animate(b, [{transform:'scale(.6)'}, {transform:'none'}], {duration:TVM.springs.pop.duration, easing:TVM.springs.pop.easing});
  ln.classList.toggle('is-tucked', !n && !tvCoach.open);
  ln.classList.toggle('is-open', tvCoach.open);
  ln.setAttribute('aria-label', n ? 'Mensajes del coach: '+n+' sin leer' : 'Abrir los mensajes del coach');
  ln.setAttribute('aria-expanded', tvCoach.open ? 'true' : 'false');
  if(ping && !TV_MOTION.reduce){ ln.classList.remove('ping'); void ln.offsetWidth; ln.classList.add('ping'); }
}
function tvCoachBanner(m){
  if(tvCoach.open || document.querySelector('.tv-wk')) return;   // durante un entrenamiento no tapa el reproductor: queda como no leído
  var el = document.getElementById('tv-coach-banner');
  if(!el){
    el = document.createElement('button'); el.type = 'button'; el.id = 'tv-coach-banner'; el.className = 'tv-coach-banner';
    document.body.appendChild(el);
    el.addEventListener('click', function(){ if(el.__drag) return; tvCoachHideBanner(); tvCoachOpen(); });
    var y0 = null, dy = 0;
    el.addEventListener('pointerdown', function(e){ y0 = e.clientY; dy = 0; el.__drag = false; el.style.transition = 'none'; });
    el.addEventListener('pointermove', function(e){
      if(y0==null) return; dy = e.clientY - y0; if(Math.abs(dy)>6) el.__drag = true;
      var off = dy<0 ? dy : dy*14/(14+dy);   // hacia abajo se resiste
      el.style.transform = 'translate3d(var(--bx,0),'+off.toFixed(1)+'px,0)';
    });
    function end(){ if(y0==null) return; y0 = null; el.style.transition = ''; el.style.transform = ''; if(dy < -28) tvCoachHideBanner(); setTimeout(function(){ el.__drag = false; }, 0); }
    el.addEventListener('pointerup', end); el.addEventListener('pointercancel', end);
  }
  var txt = tvCoachPlain(m.text);
  el.innerHTML = '<span class="tv-cb-app"><img src="'+TV_COACH_MARK+'" alt=""></span><span class="tv-cb-main"><span class="tv-cb-top"><b>'+TV_COACH_NAME+'</b><small>ahora</small></span><span class="tv-cb-text">'+esc(txt)+'</span></span>';
  el.setAttribute('aria-label', 'Nuevo mensaje de '+TV_COACH_NAME+': '+txt+'. Toca para abrir.');
  el.classList.remove('out'); void el.offsetWidth; el.classList.add('in');
  var live = document.getElementById('tv-coach-live');
  if(!live){ live = document.createElement('div'); live.id = 'tv-coach-live'; live.className = 'tv-sr'; live.setAttribute('role', 'status'); document.body.appendChild(live); }
  live.textContent = ''; setTimeout(function(){ live.textContent = 'Nuevo mensaje de '+TV_COACH_NAME+': '+txt; }, 60);
  clearTimeout(tvCoach.bannerTimer); tvCoach.bannerTimer = setTimeout(tvCoachHideBanner, 6500);
  try{ if(navigator.vibrate && navigator.userActivation && navigator.userActivation.hasBeenActive) navigator.vibrate([16, 40, 16]); }catch(e){}
}
function tvCoachHideBanner(){
  var el = document.getElementById('tv-coach-banner'); if(!el) return;
  clearTimeout(tvCoach.bannerTimer);
  if(el.classList.contains('in')){ el.classList.remove('in'); el.classList.add('out'); }
}
var TV_PS_ICONS = '<svg viewBox="0 0 18 12" width="18" height="12" aria-hidden="true"><rect x="0" y="8" width="3" height="4" rx=".8"/><rect x="5" y="5.5" width="3" height="6.5" rx=".8"/><rect x="10" y="3" width="3" height="9" rx=".8"/><rect x="15" y="0" width="3" height="12" rx=".8"/></svg>'+
  '<svg viewBox="0 0 16 12" width="16" height="12" aria-hidden="true"><path d="M8 11.4a1.4 1.4 0 1 1 0-2.8 1.4 1.4 0 0 1 0 2.8zM3.6 6.9a6.3 6.3 0 0 1 8.8 0l-1.4 1.4a4.3 4.3 0 0 0-6 0zM.8 4.1a10.3 10.3 0 0 1 14.4 0l-1.4 1.4a8.3 8.3 0 0 0-11.6 0z"/></svg>'+
  '<svg viewBox="0 0 27 12" width="27" height="12" aria-hidden="true"><rect x=".5" y=".5" width="23" height="11" rx="3.5" fill="none" stroke="currentColor" opacity=".45"/><rect x="2" y="2" width="17" height="8" rx="2"/><path d="M25 4v4a2 2 0 0 0 0-4z" opacity=".5"/></svg>';
function tvCoachClock(){ var el = document.querySelector('.tv-phone .tv-ps-time'); if(el) el.textContent = tvCoachHM(new Date()); }
function tvCoachPhoneHTML(){
  return '<div class="tv-phone-scrim" data-coach-close></div>'+
    '<div class="tv-phone" role="dialog" aria-modal="true" aria-label="Mensajes de '+TV_COACH_NAME+'">'+
      '<div class="tv-phone-screen">'+
        '<div class="tv-phone-status" aria-hidden="true"><span class="tv-ps-time">'+tvCoachHM(new Date())+'</span><span class="tv-ps-island"></span><span class="tv-ps-icons">'+TV_PS_ICONS+'</span></div>'+
        '<div class="tv-msg-head">'+
          '<button type="button" class="tv-msg-back" data-coach-close aria-label="Cerrar los mensajes">'+iconSVG('chevronLeft',22)+'</button>'+
          '<div class="tv-msg-contact"><span class="tv-coach-av"><img src="'+TV_COACH_MARK+'" alt=""></span><b>'+TV_COACH_NAME+'</b><small class="tv-msg-sub">Tu asistente</small></div>'+
          '<button type="button" class="tv-msg-info" data-coach-sheet aria-label="Ajustes del coach">'+iconSVG('info',20)+'</button>'+
        '</div>'+
        '<div class="tv-msg-log" role="log" aria-live="polite" aria-label="Conversación"></div>'+
        '<div class="tv-msg-quick" role="group" aria-label="Respuestas rápidas">'+TV_COACH_QUICK.map(function(q, i){ return '<button type="button" class="tv-msg-chip" data-coach-quick="'+i+'">'+esc(q.l)+'</button>'; }).join('')+'</div>'+
        '<form class="tv-msg-compose" autocomplete="off"><input type="text" class="tv-msg-input" maxlength="500" placeholder="Mensaje" aria-label="Escribe un mensaje al coach" enterkeyhint="send"><button type="submit" class="tv-msg-send" aria-label="Enviar" disabled>'+iconSVG('arrowUp',18)+'</button></form>'+
        '<div class="tv-phone-home" aria-hidden="true"></div>'+
        '<div class="tv-msg-sheet" hidden></div>'+
      '</div>'+
    '</div>';
}
function tvCoachSheetHTML(){
  var t = tvCoachT(), notif = ("Notification" in window) ? Notification.permission : "unsupported";
  return '<div class="tv-msg-sheet-card" role="dialog" aria-label="Ajustes del coach">'+
    '<span class="tv-coach-av is-lg"><img src="'+TV_COACH_MARK+'" alt=""></span><b>'+TV_COACH_NAME+'</b>'+
    '<small>'+(tvCoach.ai ? 'Con IA: responde con tus datos de The Value.' : 'Responde con tus datos de The Value. Con la IA activada da respuestas más completas.')+'</small>'+
    '<label class="tv-msg-row"><span>Avisos del coach<em>Saludo diario, agua, prácticas y diario.</em></span><input type="checkbox" role="switch" data-coach-mute'+(t.muted ? '' : ' checked')+'></label>'+
    (notif==="default" ? '<button type="button" class="tv-msg-row is-btn" data-coach-notify><span>Avisos del navegador<em>Para tus recordatorios mientras The Value esté abierto.</em></span>'+iconSVG('bell',18)+'</button>' :
      notif==="granted" ? '<div class="tv-msg-row"><span>Avisos del navegador<em>Activados.</em></span>'+iconSVG('check',18)+'</div>' : '')+
    '<button type="button" class="tv-msg-row is-btn is-danger" data-coach-clear><span>Borrar la conversación</span>'+iconSVG('trash',18)+'</button>'+
    '<button type="button" class="tv-msg-sheet-done" data-coach-sheet-close>Listo</button>'+
  '</div>';
}
function tvCoachOpen(){
  if(!tvCoachActive()) return;
  tvCoachHideBanner();
  var wrap = document.getElementById('tv-phone');
  if(!wrap){
    wrap = document.createElement('div'); wrap.id = 'tv-phone'; wrap.className = 'tv-phone-wrap';
    wrap.innerHTML = tvCoachPhoneHTML();
    document.body.appendChild(wrap);
    tvCoachWire(wrap);
  } else wrap.classList.remove('out');
  if(!tvCoach.open) tvCoach.prevFocus = document.activeElement;
  tvCoach.open = true;
  var ln = document.getElementById('tv-coach-launcher'), ph = wrap.querySelector('.tv-phone');
  if(ln && ph && !wrap.classList.contains('in')){ var r = ln.getBoundingClientRect(); ph.style.transformOrigin = Math.round(r.left + r.width/2 - ph.offsetLeft)+'px '+Math.round(r.top + r.height/2 - ph.offsetTop)+'px'; }
  document.body.classList.add('tv-modal-open');
  var wasIn = wrap.classList.contains('in');
  tvCoachRenderLog(); tvCoachClock();
  var log = wrap.querySelector('.tv-msg-log'); if(log) log.__count = tvCoachT().messages.length;
  if(!wasIn) tvBubbleCascade(log, 180);
  requestAnimationFrame(function(){ wrap.classList.add('in'); });
  tvCoachMarkRead(); tvCoachUpdateLauncher(false);
  tvCoachAIState().then(function(on){ var s = wrap.querySelector('.tv-msg-sub'); if(s) s.textContent = on ? 'Asistente con IA' : 'Tu asistente'; });
  setTimeout(function(){
    var fine = window.matchMedia && window.matchMedia('(pointer:fine)').matches;
    var target = fine ? wrap.querySelector('.tv-msg-input') : wrap.querySelector('.tv-msg-back');
    try{ if(target) target.focus({preventScroll:true}); }catch(e){}
  }, 80);
}
function tvCoachClose(instant){
  var wrap = document.getElementById('tv-phone');
  tvCoach.open = false;
  if(wrap){
    wrap.classList.remove('in'); wrap.classList.add('out');
    setTimeout(function(){ if(!tvCoach.open && wrap.parentNode) wrap.parentNode.removeChild(wrap); }, instant || TV_MOTION.reduce ? 0 : 340);
  }
  if(!document.querySelector('.tv-modal') && !document.querySelector('.tv-wk')) document.body.classList.remove('tv-modal-open');
  tvCoachUpdateLauncher(false);
  try{ if(tvCoach.prevFocus && tvCoach.prevFocus.isConnected && !instant) tvCoach.prevFocus.focus({preventScroll:true}); }catch(e){}
}
function tvCoachGo(spec){
  var p = String(spec).split(":"), patch = {};
  if(p[1] && TV_SUBTAB_KEY[p[0]]) patch[TV_SUBTAB_KEY[p[0]]] = p[1];
  else if(TAB_LANDING_KEY[p[0]]) patch[TAB_LANDING_KEY[p[0]]] = "inicio";
  tvCoachClose(true);
  tvGo(p[0], patch);
  window.scrollTo(0, 0);
}
function tvCoachRunAction(mid, idx){
  var m = tvCoachT().messages.filter(function(x){ return x.id===mid; })[0]; if(!m || !m.actions || m.used) return;
  var a = m.actions[idx]; if(!a || !tvCoachActOk(a)) return;
  if(a.go) return tvCoachGo(a.go);
  if(a.tel){ location.href = "tel:"+a.tel; return; }
  var act = a.act || "", arg = act.indexOf(":")>0 ? act.slice(act.indexOf(":")+1) : "";
  if(act==="water+1"){ tvCoachPush("me", "+1 vaso"); tvCoachRenderLog(); return tvCoachAddWater(); }
  if(act.indexOf("routine:")===0){
    var rt = tvRoutine(arg); tvCoachClose(true); tvGo("cuerpo", {cuerpoSubtab:"ejercicios"}); window.scrollTo(0, 0);
    if(rt) setTimeout(function(){ tvOpenDetail(tvRoutineDetailHTML(rt)); }, 320);
    return;
  }
  if(act.indexOf("recipe:")===0){
    var rc = tvRecipe(arg); tvCoachClose(true); tvGo("cuerpo", {cuerpoSubtab:"alimentacion"}); window.scrollTo(0, 0);
    if(rc) setTimeout(function(){ tvOpenDetail(tvRecipeDetailHTML(rc, 1)); }, 320);
    return;
  }
  if(act==="rem-list"){ tvCoachPush("me", "Mis recordatorios"); tvCoachRenderLog(); return tvCoachListReminders(); }
  if(act.indexOf("fill:")===0){ var inp = document.querySelector('.tv-phone .tv-msg-input'); if(inp){ inp.value = arg; inp.dispatchEvent(new Event('input')); inp.focus(); } return; }
  if(act==="notify") return tvCoachAskNotify();
  var rem = tvCoachR().items.filter(function(x){ return x.id===arg; })[0];
  if(act.indexOf("rem-done:")===0){ m.used = true; tvCoachPush("me", "Hecho"); if(rem && rem.repeat!=="daily") rem.done = true; tvCoachSaveRem(); tvCoachRenderLog(); return tvCoachSay(tvCoachPick(["¡Genial! Tachado ✅", "¡Bien hecho! ✅", "Hecho. ¡Uno menos! ✅"])); }
  if(act.indexOf("rem-snooze:")===0){
    m.used = true; tvCoachPush("me", "10 min más");
    var at = new Date(Date.now() + 10*60000);
    if(rem && rem.repeat!=="daily"){ rem.at = at.toISOString(); rem.done = false; }
    else tvCoachR().items.push({id:cid("rem"), text:rem ? rem.text : "tu recordatorio", at:at.toISOString(), repeat:null, done:false, createdAt:nowISO()});
    tvCoachSaveRem(); tvCoachRenderLog();
    return tvCoachSay("Vale, te lo vuelvo a recordar a las "+tvCoachHM(at)+".");
  }
  if(act.indexOf("rem-cancel:")===0){
    tvCoachR().items = tvCoachR().items.filter(function(x){ return x.id!==arg; }); tvCoachSaveRem();
    m.used = true; tvCoachPush("me", "Cancelar"); tvCoachRenderLog();
    return tvCoachSay(rem ? "Cancelado: «"+rem.text+"»." : "Ese recordatorio ya no estaba.");
  }
}
function tvCoachAskNotify(){
  if(!("Notification" in window)) return tvCoachSay("Este navegador no permite avisos. Te avisaré aquí dentro.");
  try{
    Notification.requestPermission().then(function(p){
      tvCoachSay(p==="granted" ? "Listo: también te avisaré con una notificación del navegador mientras tengas The Value abierto." : "Sin problema: te avisaré aquí dentro.");
      var sh = document.querySelector('.tv-phone .tv-msg-sheet'); if(sh && !sh.hidden) sh.innerHTML = tvCoachSheetHTML();
    });
  }catch(e){}
}
function tvCoachWire(wrap){
  var form = wrap.querySelector('.tv-msg-compose'), inp = wrap.querySelector('.tv-msg-input'), send = wrap.querySelector('.tv-msg-send');
  inp.addEventListener('input', function(){ send.disabled = !inp.value.trim(); });
  form.addEventListener('submit', function(e){ e.preventDefault(); var v = inp.value; inp.value = ''; send.disabled = true; tvCoachSend(v); });
  wrap.addEventListener('click', function(e){
    var t = e.target.closest ? e.target : null; if(!t) return;
    if(t.closest('[data-coach-close]')){ tvCoachClose(); return; }
    var q = t.closest('[data-coach-quick]');
    if(q){ var item = TV_COACH_QUICK[+q.getAttribute('data-coach-quick')]; if(item.fill){ inp.value = item.fill; send.disabled = false; inp.focus(); } else tvCoachSend(item.l); return; }
    var ac = t.closest('[data-coach-act]');
    if(ac){ var parts = ac.getAttribute('data-coach-act').split('|'); tvCoachRunAction(parts[0], +parts[1]); return; }
    var sh = wrap.querySelector('.tv-msg-sheet');
    if(t.closest('[data-coach-sheet]')){ sh.innerHTML = tvCoachSheetHTML(); sh.hidden = false; requestAnimationFrame(function(){ sh.classList.add('in'); }); var f = sh.querySelector('input,button'); if(f) f.focus(); return; }
    if(t.closest('[data-coach-sheet-close]') || t===sh){ sh.classList.remove('in'); setTimeout(function(){ sh.hidden = true; }, TV_MOTION.reduce ? 0 : 220); var ib = wrap.querySelector('[data-coach-sheet]'); if(ib) ib.focus(); return; }
    if(t.closest('[data-coach-notify]')){ tvCoachAskNotify(); return; }
    var cl = t.closest('[data-coach-clear]');
    if(cl){ armDangerButton(cl, '¿Seguro?', function(){ var th = tvCoachT(); th.messages = []; th.readAt = nowISO(); tvCoachSave(); sh.classList.remove('in'); sh.hidden = true; tvCoachRenderLog(); tvCoachUpdateLauncher(false); }); return; }
  });
  wrap.addEventListener('change', function(e){
    if(e.target.matches('[data-coach-mute]')){ var th = tvCoachT(); th.muted = !e.target.checked; tvCoachSave(); }
  });
}
document.addEventListener('keydown', function(e){
  if(!tvCoach.open) return;
  var wrap = document.getElementById('tv-phone'); if(!wrap) return;
  if(e.key==="Escape"){
    var sh = wrap.querySelector('.tv-msg-sheet');
    e.preventDefault();
    if(sh && !sh.hidden){ sh.classList.remove('in'); sh.hidden = true; var ib = wrap.querySelector('[data-coach-sheet]'); if(ib) ib.focus(); }
    else tvCoachClose();
    return;
  }
  if(e.key==="Tab"){
    var f = $all('button:not([disabled]),input,[tabindex]:not([tabindex="-1"])', wrap.querySelector('.tv-phone')).filter(function(x){ return x.offsetParent!==null; });
    if(!f.length) return;
    var i = f.indexOf(document.activeElement);
    if(e.shiftKey && i<=0){ e.preventDefault(); f[f.length-1].focus(); }
    else if(!e.shiftKey && (i===f.length-1 || i<0)){ e.preventDefault(); f[0].focus(); }
  }
});

/* =====================================================================
   IA de Value · el concepto de la persona
   Lee sus datos reales, lo que ha respondido por escrito y su evolución, y le da un concepto:
   titular, perfil, puntuación de 0 a 100 con tendencia, dimensiones, fortalezas, qué trabajar
   y una acción para la semana. Usa la IA si está disponible (Claude en el artefacto o la clave
   del servidor). Si no, calcula un concepto automático con las mismas cifras.
   Se guarda en config/valueConcepts (historial de hasta 30 conceptos).
   ===================================================================== */
ANALISIS_SUBTABS.splice(1, 0, {id:"concepto", label:"IA de Value"});
ANALISIS_SUBTAB_ICON.concepto = "sparkles";
ANALISIS_SUBTAB_TITLE.concepto = ["IA de Value", "Lee tus datos, tus respuestas y tu evolución, y te da su concepto sobre tu momento."];
LEGACY_HASH_MAP.concepto = {tab:"analisis", sub:"concepto"};
LEGACY_HASH_MAP["ia-value"] = {tab:"analisis", sub:"concepto"};
var TV_CONCEPT_MAX = 30, TV_CONCEPT_COOLDOWN_MS = 30*60000;
var TV_CONCEPT_TRENDS = ["sube", "estable", "baja", "sin datos"];

function tvConceptState(){
  var c = state.valueConcepts;
  if(!c || typeof c!=="object") c = state.valueConcepts = {};
  if(!Array.isArray(c.items)) c.items = [];
  return c;
}
function tvConceptLatest(){ return tvConceptState().items[0] || null; }
function tvConceptById(id){ return tvConceptState().items.filter(function(x){ return x.id===id; })[0] || null; }
function tvConceptSave(){
  state.conceptLocalAt = Date.now();
  if(state.db) uDoc("config/valueConcepts").set(JSON.parse(JSON.stringify(tvConceptState()))).catch(function(e){ console.error("valueConcepts write failed", e); });
}
function tvConceptAllowed(){ return tvPlanKeyAllowed("analisis/concepto"); }

/* ---- Lo que la IA lee: cifras de constancia, actividad y evolución ---- */
function tvConceptFacts(){
  var today = todayISO(), f = {date:today};
  f.name = tvCoachFirstName();
  f.dayN = clamp(dayNumberFor(today), 0, TOTAL_DAYS); f.total = TOTAL_DAYS;
  var a14 = 0, a7 = 0, p7 = 0, valid = 0;
  for(var i=0; i<14; i++){
    var d = addDaysISO(today, -i); if(dayNumberFor(d) < 1) continue;
    valid++;
    if(tvActiveOn(d)){ a14++; if(i<7) a7++; else p7++; }
  }
  f.active14 = a14; f.active7 = a7; f.activePrev7 = p7; f.validDays = valid;
  f.streak = tvCurrentStreak();
  var prof = state.gamProfile, li = gamLevelInfo(prof ? prof.xp||0 : 0);
  f.level = li.level; f.levelName = li.name || ""; f.xp = prof ? prof.xp||0 : 0;
  var habits = tvHabitsFor(today);
  f.habitsDone = habits.filter(function(h){ return h.done; }).length; f.habitsTotal = habits.length;
  var s7 = addDaysISO(today, -6), s14 = addDaysISO(today, -13);
  var wk = (state.fisicoEntrenamientos||[]).filter(function(e){ return e.date && e.date<=today; });
  var w7 = wk.filter(function(e){ return e.date>=s7; });
  f.workouts7 = w7.length; f.workouts14 = wk.filter(function(e){ return e.date>=s14; }).length;
  f.workoutsPrev7 = f.workouts14 - f.workouts7;
  f.minutes7 = Math.round(w7.reduce(function(a, e){ return a + (+e.minutes||0); }, 0));
  var nl = state.nutriLog || {};
  f.nutriDays7 = Object.keys(nl).filter(function(k){ return k>=s7 && k<=today && nl[k] && (nl[k].items||[]).length; }).length;
  var jd = {};
  (state.journalEntries||[]).forEach(function(e){ if(e.id>=s14 && e.id<=today && String(e.text||"").trim()) jd[e.id] = 1; });
  (state.journalNotes||[]).forEach(function(n){ if(n.date>=s14 && n.date<=today && String(n.text||"").trim()) jd[n.date] = 1; });
  var je = Object.keys(jd).sort().reverse().map(function(d){ return {id:d, text:tvJournalCombined(d)}; });
  f.journal14 = je.length;
  f.journalRecent = je.slice(0, 5).map(function(e){ return {date:e.id, text:String(e.text).replace(/\s+/g, " ").trim().slice(0, 280)}; });
  var ment = analisisMentalidadSeries();
  f.ment = ment.length ? ment[ment.length-1].value : null;
  f.mentDelta = ment.length>1 ? analisisRound1(ment[ment.length-1].value - ment[0].value) : null;
  f.vars = analisisVariables().filter(function(v){ return v.points.length; }).length;
  f.dims = {};
  ANALISIS_DIMENSIONS.forEach(function(dm){ f.dims[dm.id] = analisisDimensionIndex(dm.id); });
  /* Físico y hábitos casi nunca tienen variables en escala 1-10: se estiman con los entrenamientos y la constancia */
  if(f.dims.fisico==null && (f.workouts14 || f.nutriDays7)) f.dims.fisico = analisisRound1(Math.min(10, f.workouts14*10/6*0.8 + Math.min(f.nutriDays7, 5)*0.4));
  if(valid) f.dims.conductual = analisisRound1(f.dims.conductual==null ? a14/valid*10 : (f.dims.conductual + a14/valid*10)/2);
  var prev = tvConceptLatest();
  f.prev = prev ? {score:prev.score, date:prev.date, titular:prev.titular} : null;
  f.history = tvConceptState().items.slice(0, 3).map(function(x){ return {date:x.date, score:x.score, titular:x.titular}; });
  return f;
}
function tvConceptFactsText(f){
  var L = [];
  L.push("Día "+f.dayN+" de "+f.total+" del reto.");
  L.push("Días activos: "+f.active14+" de los últimos "+(f.validDays||14)+" ("+f.active7+" esta semana y "+f.activePrev7+" la anterior). Racha actual: "+f.streak+" días.");
  L.push("Nivel "+f.level+(f.levelName ? " ("+f.levelName+")" : "")+", "+f.xp+" XP. Prácticas de hoy: "+f.habitsDone+" de "+f.habitsTotal+".");
  L.push("Entrenamientos: "+f.workouts7+" esta semana y "+f.workoutsPrev7+" la anterior"+(f.minutes7 ? ", "+f.minutes7+" minutos de rutinas guiadas esta semana" : "")+".");
  L.push("Días con comidas registradas esta semana: "+f.nutriDays7+". Notas en Mi diario en dos semanas: "+f.journal14+".");
  if(f.ment!=null) L.push("Índice de mentalidad: "+f.ment+"/10"+(f.mentDelta!=null ? " (cambio desde el primer registro: "+(f.mentDelta>0 ? "+" : "")+f.mentDelta+")" : "")+".");
  L.push("Variables con datos reales: "+f.vars+".");
  return L.join("\n");
}

/* ---- Concepto automático (sin IA): mismas cifras, reglas claras ---- */
var TV_CONCEPT_ACTION = {
  espiritual:"Lee tus afirmaciones y tu gratitud cada mañana durante 5 días seguidos y califícalas.",
  mental:"Elige una creencia que te limite y escribe su nueva versión. Léela cada día esta semana.",
  fisico:"Haz 3 rutinas esta semana (por ejemplo «Core y postura» o «HIIT quema grasa · 20 min») y apúntalas.",
  emocional:"Registra cada día un pensamiento y su intensidad. En una semana verás tus patrones.",
  conductual:"Elige una práctica de 5 minutos y hazla cada día a la misma hora durante 7 días.",
  relacional:"Escribe o llama a dos personas importantes para ti esta semana.",
  diario:"Escribe 3 líneas en Mi diario cada noche: qué hiciste bien, qué aprendiste y qué harás mañana.",
  nutri:"Registra tus comidas durante 3 días para ajustar tu nutrición a tu objetivo."
};
var TV_CONCEPT_DIM_PHRASE = {espiritual:"lo espiritual", mental:"lo mental", fisico:"lo físico", emocional:"lo emocional", conductual:"tus hábitos", relacional:"tus relaciones"};
function tvConceptByRules(f, source){
  var names = TV_CONCEPT_DIM_PHRASE;
  var dimVals = ANALISIS_DIMENSIONS.map(function(dm){ return {id:dm.id, v:f.dims[dm.id]}; }).filter(function(x){ return x.v!=null; });
  var dimAvg = dimVals.length ? dimVals.reduce(function(a, x){ return a + x.v; }, 0)/dimVals.length : null;
  var cons = f.validDays ? f.active14/f.validDays : 0;
  var score = Math.round(35*cons + 35*(dimAvg!=null ? dimAvg/10 : 0.4) + 10*Math.min(f.workouts7/3, 1) + 10*Math.min(f.journal14/7, 1) + 10*Math.min(f.streak/14, 1));
  score = clamp(score, 0, 100);
  var trend;
  if(f.prev && f.prev.score!=null) trend = score - f.prev.score >= 3 ? "sube" : (score - f.prev.score <= -3 ? "baja" : "estable");
  else if(!f.active14 && !f.vars) trend = "sin datos";
  else trend = f.active7 > f.activePrev7 ? "sube" : (f.active7 < f.activePrev7 ? "baja" : "estable");
  var sorted = dimVals.slice().sort(function(a, b){ return b.v - a.v; });
  var best = sorted[0] || null, worst = sorted.length>1 ? sorted[sorted.length-1] : null;
  var missing = ANALISIS_DIMENSIONS.filter(function(dm){ return f.dims[dm.id]==null; });
  var good = [], grow = [], key = null;
  if(f.streak>=3) good.push("Llevas una racha de "+f.streak+" días: la constancia ya es parte de tu día.");
  if(f.workouts7>=2) good.push("Has entrenado "+f.workouts7+" veces esta semana.");
  if(best && best.v>=6) good.push("Tu punto más fuerte es "+names[best.id]+" ("+tvNum(best.v, 1)+" de 10).");
  if(f.journal14>=3) good.push("Escribes en tu diario a menudo: "+f.journal14+" días en dos semanas.");
  if(f.habitsTotal && f.habitsDone===f.habitsTotal) good.push("Hoy completaste todas tus prácticas.");
  if(f.active7>=5) good.push("Esta semana estuviste activo "+f.active7+" de 7 días.");
  if(f.mentDelta!=null && f.mentDelta>0) good.push("Tu índice de mentalidad ha subido "+tvNum(f.mentDelta, 1)+" puntos desde el principio.");
  if(f.xp>0 && good.length<3) good.push("Nivel "+f.level+" con "+f.xp+" XP acumulados.");
  if(!good.length) good.push("Diste el primer paso: tienes tu espacio y un plan para empezar.");
  if(f.validDays && f.active14 < Math.ceil(f.validDays/2)){ grow.push("Solo "+f.active14+" días activos de los últimos "+f.validDays+". Un poco cada día cuenta más que mucho un día."); key = key || "conductual"; }
  if(worst && worst.v<6){ grow.push("Dale más atención a "+names[worst.id]+" ("+tvNum(worst.v, 1)+" de 10)."); key = key || worst.id; }
  if(!f.workouts7){ grow.push("Esta semana no hay entrenamientos registrados."); key = key || "fisico"; }
  if(!f.journal14){ grow.push("Escribe unas líneas en Mi diario: ayuda a ordenar las ideas."); key = key || "diario"; }
  if(!f.nutriDays7 && grow.length<3){ grow.push("Registra lo que comes para ver si vas hacia tu objetivo."); key = key || "nutri"; }
  if(missing.length && grow.length<3) grow.push("Aún no hay datos de "+names[missing[0].id]+": regístralos para tener la foto completa.");
  if(!grow.length){ grow.push("Mantén el ritmo y sube un poco el reto: una práctica más a la semana."); key = key || (worst ? worst.id : "conductual"); }
  key = key || "conductual";
  var perfil = score>=80 ? "En plena forma" : score>=65 ? "Constructor constante" : score>=50 ? "En marcha" : score>=35 ? "Retomando el ritmo" : "Primeros pasos";
  var titular = score>=80 ? "Tu constancia ya es un hábito"
    : score>=65 ? (trend==="baja" ? "Buen nivel, pero has bajado el ritmo" : "Vas en serio y se nota")
    : score>=50 ? (trend==="sube" ? "Vas cogiendo ritmo" : "Buen camino, toca afinar")
    : score>=35 ? "Es momento de retomar con algo pequeño" : "Todo empieza con un primer día";
  var concepto = "Llevas "+f.active14+" días activos de los últimos "+(f.validDays||14)+" y una racha de "+f.streak+" "+(f.streak===1 ? "día" : "días")+". "+
    (best ? "Tu punto fuerte ahora es "+names[best.id]+". " : "")+
    (worst && worst.id!==(best && best.id) ? "Donde más puedes crecer es "+names[worst.id]+". " : "")+
    (trend==="sube" ? (f.prev ? "Vas a mejor que en tu último concepto. " : "Esta semana vas a mejor que la anterior. ") : trend==="baja" ? "Has bajado algo el ritmo, y es normal: lo importante es volver. " : "")+
    "Si esta semana te centras en una sola acción, tu próximo concepto lo notará.";
  var frases = ["Lo que haces cada día pesa más que lo que haces de vez en cuando.", "No hace falta un gran día. Hace falta volver mañana.", "Pequeño y constante gana a grande y a veces.", "Tu yo de dentro de un mes te lo va a agradecer."];
  var dims = {}; ANALISIS_DIMENSIONS.forEach(function(dm){ dims[dm.id] = f.dims[dm.id]; });
  return {score:score, trend:trend, titular:titular, perfil:perfil, concepto:concepto.trim(), fortalezas:good.slice(0, 3), mejorar:grow.slice(0, 3),
    recomendacion:TV_CONCEPT_ACTION[key], frase:frases[(f.dayN||0) % frases.length], dims:dims, source:"reglas", note:source||""};
}

/* ---- Con IA ---- */
function tvConceptPrompt(f){
  var L = [];
  L.push("Eres la IA de Value, la inteligencia de la app The Value. Tu tarea es dar a "+(f.name || "la persona")+" un concepto honesto y útil sobre su momento actual, a partir de sus datos reales, de lo que ha respondido por escrito y de su evolución.");
  L.push("Reglas: usa solo los datos de abajo y no inventes cifras. No hagas diagnósticos de salud física ni mental. No presentes una correlación como si fuera una causa. Si hay pocos datos, dilo y sé prudente con la puntuación. Habla de tú, en español, con un tono cálido y directo, sin frases hechas.");
  var data = analisisBuildDataSummary();
  if(data.length > 26000) data = data.slice(0, 26000) + "\n[… resumen recortado por longitud]";
  L.push("\n== Datos de la app ==\n" + data);
  L.push("\n== Constancia y actividad reciente ==\n" + tvConceptFactsText(f));
  if(f.journalRecent.length) L.push("\n== Últimas notas de su diario (recortadas) ==\n" + f.journalRecent.map(function(j){ return "- "+j.date+": "+j.text; }).join("\n"));
  var qa = tvConceptModuleAnswers();
  if(qa.length) L.push("\n== Sus respuestas en los módulos ==\n" + qa.join("\n"));
  if(f.history.length) L.push("\n== Conceptos anteriores de la IA de Value ==\n" + f.history.map(function(h){ return "- "+h.date+": "+h.score+"/100 · «"+h.titular+"»"; }).join("\n") + "\nCompara con ellos para hablar de su evolución.");
  var dimKeys = ANALISIS_DIMENSIONS.map(function(dm){ return '"'+dm.id+'": número de 0 a 10 o null'; }).join(", ");
  L.push("\nResponde SOLO con un objeto JSON válido, sin texto antes ni después y sin ```. Usa exactamente estas claves:\n"+
    '{"titular": "frase de 10 palabras como máximo que resume tu concepto", '+
    '"perfil": "etiqueta de 2 a 4 palabras para su momento", '+
    '"concepto": "3 o 4 frases para la persona: en qué momento está y qué muestran sus datos y su evolución", '+
    '"puntuacion": número entero de 0 a 100 que mide su avance real según los datos (con pocos datos, entre 30 y 60), '+
    '"tendencia": "sube" | "estable" | "baja" | "sin datos", '+
    '"dimensiones": {'+dimKeys+'}, '+
    '"fortalezas": ["3 frases cortas basadas en sus datos"], '+
    '"mejorar": ["3 frases cortas y concretas"], '+
    '"recomendacion": "una acción concreta y medible para los próximos 7 días", '+
    '"frase": "una frase breve de ánimo, sin clichés"}');
  return L.join("\n");
}
function tvConceptModuleAnswers(){
  var out = [], mp = state.modProgress || {};
  tvCustomModules().forEach(function(m){
    var p = mp[m.id]; if(!p || !p.answers) return;
    (m.blocks||[]).forEach(function(b){ var a = b.t==="question" && p.answers[b.id]; if(a && a.text) out.push("- "+m.label+" · "+(b.prompt || "Pregunta")+": "+String(a.text).replace(/\s+/g, " ").slice(0, 300)); });
  });
  return out.slice(0, 12);
}
function tvConceptParse(text){
  if(!text) return null;
  var s = String(text).trim().replace(/^```(?:json)?\s*/i, "").replace(/\s*```$/, "");
  var a = s.indexOf("{"), b = s.lastIndexOf("}");
  if(a<0 || b<=a) return null;
  try{ var o = JSON.parse(s.slice(a, b+1)); return o && typeof o==="object" && !Array.isArray(o) ? o : null; }catch(e){ return null; }
}
function tvConceptNormalize(o, f){
  var base = tvConceptByRules(f, "");
  function str(v, max){ return typeof v==="string" ? v.replace(/\s+/g, " ").trim().slice(0, max) : ""; }
  function list(v){ return (Array.isArray(v) ? v : []).map(function(x){ return str(x, 240); }).filter(Boolean).slice(0, 4); }
  var c = Object.assign({}, base, {source:"ia", note:""});
  c.titular = str(o.titular, 120) || base.titular;
  c.perfil = str(o.perfil, 40) || base.perfil;
  c.concepto = str(o.concepto, 900) || base.concepto;
  var sc = Math.round(+o.puntuacion); if(isFinite(sc)) c.score = clamp(sc, 0, 100);
  c.trend = TV_CONCEPT_TRENDS.indexOf(o.tendencia)>=0 ? o.tendencia : base.trend;
  var fo = list(o.fortalezas), me = list(o.mejorar);
  if(fo.length) c.fortalezas = fo; if(me.length) c.mejorar = me;
  c.recomendacion = str(o.recomendacion, 400) || base.recomendacion;
  c.frase = str(o.frase, 200) || base.frase;
  var od = o.dimensiones && typeof o.dimensiones==="object" ? o.dimensiones : {};
  c.dims = {};
  ANALISIS_DIMENSIONS.forEach(function(dm){
    var mine = f.dims[dm.id], ai = od[dm.id];
    ai = (ai===null || ai===undefined || ai==="") ? null : +ai;
    c.dims[dm.id] = mine!=null ? mine : (ai!=null && isFinite(ai) ? clamp(Math.round(ai*10)/10, 0, 10) : null);   // primero lo medido; si no hay, la estimación de la IA
  });
  return c;
}
function tvConceptSampler(){
  try{
    if(!window.claude || !window.claude.use) return Promise.resolve(null);
    return Promise.resolve(window.claude.use("sample")).then(function(s){ return typeof s==="function" ? s : null; }, function(){ return null; });
  }catch(e){ return Promise.resolve(null); }
}
function tvConceptCooldownLeft(){
  var l = tvConceptLatest(); if(!l || l.source!=="ia") return 0;
  return Math.max(0, TV_CONCEPT_COOLDOWN_MS - (Date.now() - Date.parse(l.at)));
}
function tvConceptRerender(){
  if(state.activeTab==="analisis" || state.activeTab==="home") renderAll();
  tvConceptModalRefresh();
}
function tvConceptGenerate(){
  if(state.conceptBusy || !tvConceptAllowed()) return;
  state.conceptBusy = true; state.conceptSel = null;
  tvConceptRerender();
  var f = tvConceptFacts(), started = Date.now();
  function finish(c){
    setTimeout(function(){
      var prev = tvConceptLatest(), now = new Date();
      c.id = "cpt_"+now.getTime()+"_"+Math.random().toString(36).slice(2, 6);
      c.at = now.toISOString(); c.date = todayISO();
      c.delta = prev && prev.score!=null ? c.score - prev.score : null;
      c.facts = {active14:f.active14, days:f.validDays, streak:f.streak, workouts7:f.workouts7, journal14:f.journal14, nutriDays7:f.nutriDays7, vars:f.vars};
      var st = tvConceptState();
      st.items.unshift(c); if(st.items.length > TV_CONCEPT_MAX) st.items = st.items.slice(0, TV_CONCEPT_MAX);
      tvConceptSave();
      state.conceptBusy = false;
      tvConceptRerender();
      try{ tvCoachEvent("concept", "", c); }catch(e){}
    }, Math.max(0, 1800 - (Date.now() - started)));   // deja ver la lectura aunque la respuesta llegue antes
  }
  tvConceptSampler().then(function(sample){
    if(!sample) return finish(tvConceptByRules(f, "sin_ia"));
    var opts = TV_API.active ? {cache:false, max_tokens:1400} : {cache:false};
    Promise.resolve().then(function(){ return sample(tvConceptPrompt(f), opts); }).then(function(res){
      var o = tvConceptParse(res && res.text);
      finish(o ? tvConceptNormalize(o, f) : tvConceptByRules(f, "ia_error"));
    }).catch(function(e){
      finish(tvConceptByRules(f, e && e.code==="rate_limited" ? "ia_limite" : "ia_error"));
    });
  });
}

/* ---- Pantalla: Análisis → IA de Value ---- */
var TV_CONCEPT_TREND_TXT = {sube:"Sube", estable:"Estable", baja:"Baja", "sin datos":"Sin datos"};
function tvConceptTrendHTML(c){
  var cls = c.trend==="sube" ? "" : (c.trend==="baja" ? " down" : " flat");
  var arrow = c.trend==="sube" ? "↑ " : (c.trend==="baja" ? "↓ " : "");
  var d = c.delta!=null && c.delta!==0 ? " ("+(c.delta>0 ? "+" : "")+c.delta+")" : "";
  return '<span class="tv-delta'+cls+'">'+arrow+esc(TV_CONCEPT_TREND_TXT[c.trend] || "Estable")+esc(d)+'</span>';
}
function tvConceptSourceTxt(c){
  if(c.source==="ia") return "Con IA";
  if(c.note==="ia_limite") return "Concepto automático: la IA llegó a su límite de consultas por ahora";
  if(c.note==="ia_error") return "Concepto automático: la IA no respondió esta vez";
  return "Concepto automático con tus datos";
}
function tvConceptDimsHTML(c){
  return '<div class="tv-chart tv-cpt-dims" data-chart-key="cptd_'+esc(c.id)+'">'+ANALISIS_DIMENSIONS.map(function(dm, i){
    var v = c.dims ? c.dims[dm.id] : null, has = v!=null;
    return '<div class="tv-cpt-dim'+(has ? '' : ' is-empty')+'" style="--i:'+i+'">'+
      '<span class="tv-cpt-dim-l">'+iconSVG(dm.icon, 14)+'<span>'+esc(dm.label.split(" / ")[0].split(" y ")[0])+'</span></span>'+
      '<span class="tv-cpt-dim-bar" role="img" aria-label="'+esc(dm.label+': '+(has ? tvNum(v, 1)+' de 10' : 'sin datos'))+'"><i style="--v:'+(has ? v/10 : 0)+'"></i></span>'+
      '<b class="tv-cpt-dim-v">'+(has ? tvNum(v, 1) : '—')+'</b></div>';
  }).join('')+'</div>';
}
function tvConceptBusyHTML(){
  return '<section class="card tv-cpt-busy" role="status" aria-live="polite">'+
    '<span class="tv-cpt-orb is-busy" aria-hidden="true">'+iconSVG('sparkles', 26)+'</span>'+
    '<h2>Preparando tu concepto…</h2>'+
    '<ol class="tv-cpt-steps"><li>'+iconSVG('book', 15)+'<span>Leyendo tus registros y respuestas</span></li><li>'+iconSVG('activity', 15)+'<span>Mirando tu evolución</span></li><li>'+iconSVG('edit', 15)+'<span>Escribiendo tu concepto</span></li></ol>'+
  '</section>';
}
function tvConceptIntroHTML(){
  return '<section class="card tv-cpt-intro">'+
    '<span class="tv-cpt-orb" aria-hidden="true">'+iconSVG('sparkles', 28)+'</span>'+
    '<h2>Tu concepto, con IA</h2>'+
    '<p>La IA de Value lee tus registros, lo que has respondido por escrito y cómo has evolucionado. Después te da su concepto: en qué momento estás, tus fortalezas, qué te conviene trabajar y una acción para esta semana.</p>'+
    '<ul class="tv-cpt-how">'+
      '<li>'+iconSVG('book', 16)+'<span><b>Lee tus datos</b>Prácticas, cuerpo, ICP, diario y respuestas.</span></li>'+
      '<li>'+iconSVG('activity', 16)+'<span><b>Mira tu evolución</b>Compara con tus semanas y conceptos anteriores.</span></li>'+
      '<li>'+iconSVG('target', 16)+'<span><b>Te da un concepto</b>Con puntuación, dimensiones y una acción.</span></li>'+
    '</ul>'+
    '<button type="button" class="btn primary tv-cpt-cta" data-cpt-new>'+iconSVG('sparkles', 16)+'<span>Pedir mi concepto</span></button>'+
    '<p class="tv-cpt-meta">Tus datos solo se leen cuando lo pides. No es un diagnóstico.</p>'+
  '</section>';
}
function tvConceptHTML(){
  if(!state.valueConceptsLoaded) return loadingOrStuckCard("IA de Value", true);
  if(state.conceptBusy) return '<div class="tv-cpt">'+tvConceptBusyHTML()+'</div>';
  var st = tvConceptState(), items = st.items;
  if(!items.length) return '<div class="tv-cpt">'+tvConceptIntroHTML()+'</div>';
  var c = (state.conceptSel && tvConceptById(state.conceptSel)) || items[0], isLatest = c.id===items[0].id;
  var cool = tvConceptCooldownLeft(), ageDays = Math.floor((Date.now() - Date.parse(items[0].at))/86400000);
  var html = '<div class="tv-cpt">';
  if(isLatest && ageDays>=7) html += '<div class="tv-cpt-stale">'+iconSVG('refresh', 15)+'<span>Tu último concepto tiene '+ageDays+' días. Pide uno nuevo para ver cómo has evolucionado.</span></div>';
  if(!isLatest) html += '<div class="tv-cpt-stale is-old">'+iconSVG('clock', 15)+'<span>Estás viendo un concepto anterior.</span><button type="button" class="btn tv-cpt-mini" data-cpt-sel="">Ver el último</button></div>';
  html += '<section class="card tv-cpt-hero'+(state.conceptFresh===c.id ? ' is-fresh' : '')+'">'+
    '<div class="tv-cpt-score">'+ringSVG(c.score, 148)+'<span class="tv-cpt-score-cap">de 100</span>'+tvConceptTrendHTML(c)+'</div>'+
    '<div class="tv-cpt-main">'+
      '<div class="tv-cpt-eyebrow"><span class="tv-cpt-badge">'+iconSVG('sparkles', 12)+'<span>IA de Value</span></span><span>Concepto del '+esc(fmtDateLong(c.date))+'</span></div>'+
      '<h2 class="tv-cpt-title">'+esc(c.titular)+'</h2>'+
      '<span class="tv-cpt-profile">'+esc(c.perfil)+'</span>'+
      '<p class="tv-cpt-text">'+esc(c.concepto)+'</p>'+
      (c.frase ? '<p class="tv-cpt-quote">'+esc(c.frase)+'</p>' : '')+
      '<div class="tv-cpt-actions">'+
        (isLatest ? '<button type="button" class="btn primary" data-cpt-new'+(cool ? ' disabled title="Podrás pedir otro en '+Math.ceil(cool/60000)+' min"' : '')+'>'+iconSVG('refresh', 15)+'<span>'+(cool ? 'Nuevo en '+Math.ceil(cool/60000)+' min' : 'Actualizar concepto')+'</span></button>' : '')+
        (tvPlanKeyAllowed("analisis/espejo") ? '<button type="button" class="btn" data-tv-go="analisis:espejo">'+iconSVG('message', 15)+'<span>Hablarlo con mi espejo</span></button>' : '')+
      '</div>'+
      '<p class="tv-cpt-meta">'+iconSVG(c.source==="ia" ? 'sparkles' : 'info', 12)+'<span>'+esc(tvConceptSourceTxt(c))+'</span></p>'+
    '</div>'+
  '</section>';
  html += '<div class="tv-cpt-grid">'+
    '<section class="card tv-cpt-list is-good"><h3>'+iconSVG('check', 15)+'Tus fortalezas</h3><ul>'+c.fortalezas.map(function(x){ return '<li>'+esc(x)+'</li>'; }).join('')+'</ul></section>'+
    '<section class="card tv-cpt-list is-grow"><h3>'+iconSVG('target', 15)+'Para crecer</h3><ul>'+c.mejorar.map(function(x){ return '<li>'+esc(x)+'</li>'; }).join('')+'</ul></section>'+
    '<section class="card tv-cpt-next"><h3>'+iconSVG('flag', 15)+'Tu acción de esta semana</h3><p>'+esc(c.recomendacion)+'</p></section>'+
  '</div>';
  var pts = items.slice().reverse().map(function(x){ return {date:x.date, value:x.score}; });
  var byDay = {}; pts.forEach(function(p){ byDay[p.date] = p; });
  var line = Object.keys(byDay).sort().map(function(k){ return byDay[k]; });
  html += '<div class="tv-cpt-grid2">'+
    '<section class="card"><div class="tv-cpt-h"><h3>Tus dimensiones</h3><span class="sub">De 0 a 10</span></div>'+tvConceptDimsHTML(c)+'</section>'+
    '<section class="card"><div class="tv-cpt-h"><h3>Tu evolución</h3><span class="sub">Puntuación de cada concepto</span></div>'+
      (line.length>=2 ? '<div class="tv-line-box">'+lineChartSVG(line, {unit:'', min:0, max:100, h:190})+'</div>'
        : '<div class="tv-empty"><span class="tv-empty-icon">'+iconSVG('chart', 18)+'</span><span>Con tu próximo concepto verás aquí cómo evolucionas.</span></div>')+
    '</section>'+
  '</div>';
  if(items.length>1) html += '<section class="card tv-cpt-hist"><div class="tv-cpt-h"><h3>Conceptos anteriores</h3><span class="sub">'+items.length+' en total</span></div><div class="tv-cpt-hist-list">'+
    items.map(function(x){
      return '<button type="button" class="tv-cpt-hist-item'+(x.id===c.id ? ' active' : '')+'" data-cpt-sel="'+esc(x.id)+'" aria-pressed="'+(x.id===c.id)+'">'+
        '<span class="tv-cpt-hist-score">'+x.score+'</span><span class="tv-cpt-hist-tx"><b>'+esc(x.titular)+'</b><small>'+esc(fmtDateLong(x.date))+' · '+esc(x.perfil)+(x.source==="ia" ? '' : ' · automático')+'</small></span></button>';
    }).join('')+'</div></section>';
  var fx = c.facts;
  if(fx) html += '<details class="card tv-cpt-src"><summary>'+iconSVG('eye', 15)+'<span>Qué datos leyó la IA</span></summary><ul>'+
    '<li><b>'+fx.active14+'</b> días activos de '+(fx.days||14)+'</li><li>Racha de <b>'+fx.streak+'</b> días</li><li><b>'+fx.workouts7+'</b> entrenamientos esta semana</li>'+
    '<li><b>'+fx.journal14+'</b> notas en Mi diario (14 días)</li><li><b>'+fx.nutriDays7+'</b> días con comidas registradas</li><li><b>'+fx.vars+'</b> variables con datos reales</li>'+
    '</ul><p class="sub">Además de tus respuestas escritas en las lecciones y talleres.</p></details>';
  html += '<p class="tv-body-note">'+iconSVG('info', 13)+'<span>Es una lectura de tus registros para orientarte, no un diagnóstico. Si algo te preocupa de tu salud, consúltalo con un profesional.</span></p>';
  return html + '</div>';
}
function tvConceptWire(){
  if(state.conceptFresh) setTimeout(function(){ state.conceptFresh = null; }, 1200);
}
document.addEventListener('click', function(e){
  var t = e.target && e.target.closest ? e.target : null; if(!t) return;
  var nb = t.closest('[data-cpt-new]');
  if(nb){ e.preventDefault(); if(nb.disabled) return; tvConceptGenerate(); return; }
  var hb = t.closest('[data-cpt-home-new]');
  if(hb){ e.preventDefault(); tvGo("analisis", {analisisSubtab:"concepto"}); setTimeout(tvConceptGenerate, 60); return; }
  var sb = t.closest('[data-cpt-sel]');
  if(sb){ e.preventDefault(); state.conceptSel = sb.getAttribute('data-cpt-sel') || null; renderAll(); var hero = document.querySelector('.tv-cpt-hero'); if(hero && sb.closest('.tv-cpt-hist')) hero.scrollIntoView({behavior:TV_MOTION.reduce ? 'auto' : 'smooth', block:'start'}); }
});

/* ---- Tarjeta en Inicio ---- */
function tvConceptHomeCardHTML(){
  var allowed = tvConceptAllowed(), c = allowed && state.valueConceptsLoaded ? tvConceptLatest() : null;
  var html = '<div class="card tv-c tv-a-ia'+(c ? ' has-concept' : '')+'">';
  if(!allowed){
    return html+'<span class="tv-cpt-orb is-sm" aria-hidden="true">'+iconSVG('sparkles', 22)+'</span>'+
      '<div class="tv-ia-main"><span class="tv-c-label">IA de Value <span class="tv-lock-badge is-inline">'+iconSVG('crown', 12)+'<span>Pro</span></span></span>'+
      '<h2>Un concepto sobre tu momento, con IA</h2><p class="sub">Lee tus datos, tus respuestas y tu evolución, y te dice en qué punto estás y qué te conviene trabajar.</p></div>'+
      '<div class="tv-ia-cta"><button type="button" class="tv-btn-dark" data-tv-checkout="pro">'+iconSVG('crown', 15)+'<span>Mejorar a Pro</span></button></div></div>';
  }
  if(state.conceptBusy){
    return html+'<div class="tv-ia-main" role="status"><span class="tv-c-label">IA de Value</span><h2>Preparando tu concepto…</h2><p class="sub">Leyendo tus registros, tus respuestas y tu evolución.</p></div>'+
      tvIaOrbBtnHTML('Preparando tu concepto…', true)+'</div>';
  }
  if(!c){
    return html+'<div class="tv-ia-main"><span class="tv-c-label">IA de Value</span><h2>¿Cómo vas de verdad? Pide tu concepto</h2>'+
      '<p class="sub">La IA lee tus datos, tus respuestas y tu evolución, y te da su concepto con una acción para esta semana.</p></div>'+
      tvIaOrbBtnHTML('Pide tu concepto')+'</div>';
  }
  return html+'<div class="tv-ia-score">'+ringSVG(c.score, 88)+'</div>'+
    '<div class="tv-ia-main"><span class="tv-c-label">IA de Value · tu concepto del '+esc(fmtDateLong(c.date))+'</span>'+
      '<h2>'+esc(c.titular)+'</h2><p class="sub tv-ia-text">'+esc(c.concepto)+'</p>'+
      '<div class="tv-ia-chips"><span class="tv-cpt-profile">'+esc(c.perfil)+'</span>'+tvConceptTrendHTML(c)+'</div></div>'+
    tvIaOrbBtnHTML('Ver tu concepto')+'</div>';
}

/* ---- El coach avisa del concepto nuevo y responde «¿cuál es mi concepto?» ---- */
function tvCoachConcept(){
  if(!tvConceptAllowed()) return tvCoachSay("La IA de Value da un concepto sobre tu momento con tus datos. Está en el plan Pro.");
  var c = tvConceptLatest();
  if(!c) return tvCoachSay("Aún no tienes un concepto de la IA de Value. Lee tus datos y tu evolución, y te dice en qué punto estás. ¿Lo pedimos?", {actions:[{l:"Pedir mi concepto", go:"analisis:concepto"}]});
  return tvCoachSay("Tu último concepto ("+fmtDateLong(c.date)+"): **«"+c.titular+"»**, "+c.score+"/100. Tu acción de esta semana: "+c.recomendacion, {actions:[{l:"Ver mi concepto", go:"analisis:concepto"}]});
}

/* =====================================================================
   Administración · Constructor de módulos
   Cada sección de la app es un módulo: se puede renombrar, cambiar de icono, ordenar,
   ocultar y decidir qué incluye el plan Básico. Además se crean módulos propios con
   bloques (texto, imagen, vídeo, tareas, preguntas, rutinas, recetas…).
   Se guarda en cms/modules (y lo que incluye Básico, en cms/plans). Las tareas marcadas
   y las respuestas de cada persona van a su moduleProgress/<módulo>.
   ===================================================================== */
ADMIN_TABS.length = 0;
[
  {id:"modulos", label:"Módulos", icon:"layers", group:"Constructor"},
  {id:"usuarios", label:"Usuarios", icon:"users", group:"Constructor"},
  {id:"cursos", label:"Cursos", icon:"book", group:"Contenido"},
  {id:"panel", label:"Inicio y anuncios", icon:"megaphone", group:"Contenido"},
  {id:"web", label:"Textos de la web", icon:"globe", group:"Contenido"},
  {id:"planes", label:"Planes y precios", icon:"crown", group:"Negocio"},
  {id:"pagos", label:"Pagos", icon:"card", group:"Negocio"},
  {id:"resumen", label:"Resumen", icon:"chart", group:"Negocio"}
].forEach(function(t){ ADMIN_TABS.push(t); });
LEGACY_HASH_MAP.admin = {tab:"config", sub:"admin"};
var TV_MOD_ICONS = ["sparkles","heart","brain","leaf","compass","target","flame","bolt","star","sun","moon","book","play","music","dumbbell","utensils","drop","timer","calendar","flag","trophy","users","message","globe","image","layers","chart","shield"];
var TV_MOD_FIXED = {home:true, config:true, notificaciones:true};
var TV_MOD_MAIN = ["home","icp","diario","meditaciones","retos","cuerpo"];
var TV_MOD_SIDE = ["analisis","evolucion","journal","catalogo","comunidad"];
var TV_MOD_DESC = {home:"Tu día, rachas, la IA de Value y tus gráficos.", icp:"Propósito, valores, principios y creencias.", diario:"Afirmaciones, gratitud, creencias, visualización…", meditaciones:"Las meditaciones guiadas, por categoría.",
  retos:"Retos diarios y desafíos.", cuerpo:"Físico, ejercicios, nutrición y sueño.", analisis:"Resumen, IA de Value, espejo e informes.", evolucion:"Niveles, logros, disciplina y clasificación.",
  journal:"Una página de texto libre por día.", catalogo:"Los cursos de la app.", comunidad:"El espacio social privado."};
var TV_MOD_BASE = null;
function tvModulesCfg(){ var c = state.cmsModules; return c && typeof c==="object" ? c : {}; }
function tvCustomModules(){ var c = tvModulesCfg().custom; return Array.isArray(c) ? c.filter(function(m){ return m && /^m_[a-z0-9]+$/.test(m.id||""); }) : []; }
function tvCustomModule(id){ return tvCustomModules().filter(function(m){ return m.id===id; })[0] || null; }
function tvModuleHidden(id){
  id = String(id||"");
  if(id.indexOf("m_")===0){ var m = tvCustomModule(id); return !m || !!m.hidden; }
  if(TV_MOD_FIXED[id]) return false;
  var o = (tvModulesCfg().builtin || {})[id]; return !!(o && o.hidden);
}
function tvModBaseLabel(id){ return (TV_MOD_BASE && TV_MOD_BASE.labels[id]) || ((TABS.filter(function(t){ return t.id===id; })[0] || {}).label) || id; }
function tvModBaseIcon(id){ return (TV_MOD_BASE && TV_MOD_BASE.icons[id]) || TAB_ICON[id] || "layers"; }
function tvModOrder(zone, cfg){
  cfg = cfg || tvModulesCfg();
  var base = zone==="main" ? TV_MOD_MAIN.slice() : TV_MOD_SIDE.concat((Array.isArray(cfg.custom) ? cfg.custom : []).map(function(m){ return m.id; }));
  var saved = (cfg.order && Array.isArray(cfg.order[zone])) ? cfg.order[zone] : [];
  var out = saved.filter(function(id){ return base.indexOf(id)>=0; });
  base.forEach(function(id, i){ if(out.indexOf(id)>=0) return;
    var prev = i>0 ? out.indexOf(base[i-1]) : -1;
    if(prev>=0) out.splice(prev+1, 0, id); else out.push(id); });
  return out;
}
/* Aplica a los menús los nombres, iconos, orden, módulos ocultos y módulos propios */
function tvApplyModules(){
  if(!TV_MOD_BASE){
    TV_MOD_BASE = {labels:{}, icons:{}, bottom:{}};
    TABS.forEach(function(t){ TV_MOD_BASE.labels[t.id] = t.label; });
    Object.keys(TAB_ICON).forEach(function(k){ TV_MOD_BASE.icons[k] = TAB_ICON[k]; });
    TV_BOTTOM_TABS.forEach(function(t){ TV_MOD_BASE.bottom[t.id] = t.label; });
  }
  var cfg = tvModulesCfg(), bi = cfg.builtin || {};
  for(var i=TABS.length-1; i>=0; i--) if(TABS[i].custom) TABS.splice(i, 1);
  TABS.forEach(function(t){
    var o = bi[t.id] || {};
    t.label = (typeof o.label==="string" && o.label.trim()) ? o.label.trim() : TV_MOD_BASE.labels[t.id];
    TAB_ICON[t.id] = (o.icon && ICON_PATHS[o.icon]) ? o.icon : TV_MOD_BASE.icons[t.id];
  });
  var at = TABS.map(function(t){ return t.id; }).indexOf("notificaciones");
  tvCustomModules().forEach(function(m){ TABS.splice(at++, 0, {id:m.id, label:String(m.label || "Módulo"), custom:true}); TAB_ICON[m.id] = ICON_PATHS[m.icon] ? m.icon : "layers"; });
  var side = tvModOrder("side", cfg).filter(function(id){ return !tvModuleHidden(id); });
  TV_RAIL_TABS.length = 0; side.forEach(function(id){ TV_RAIL_TABS.push(id); });
  TV_MENU_EXTRA_IDS.length = 0; side.forEach(function(id){ TV_MENU_EXTRA_IDS.push(id); });
  TV_BOTTOM_TABS.length = 0;
  tvModOrder("main", cfg).filter(function(id){ return !tvModuleHidden(id); }).forEach(function(id){
    var o = bi[id] || {};
    TV_BOTTOM_TABS.push({id:id, label:(typeof o.label==="string" && o.label.trim()) || TV_MOD_BASE.bottom[id] || tvModBaseLabel(id)});
  });
}
function tvNavMainTabs(){
  var byId = {}; TABS.forEach(function(t){ byId[t.id] = t; });
  return tvModOrder("main").filter(function(id){ return byId[id] && !tvModuleHidden(id); }).map(function(id){ return byId[id]; });
}
/* Tus espacios (Inicio): los módulos principales visibles y los módulos propios */
function tvHomeSpaces(){
  var out = [];
  HOME_CARDS.filter(function(c){ return HOME_MAIN_CARD_IDS.indexOf(c.id)>=0 && !tvModuleHidden(c.id); }).forEach(function(c){
    var o = (tvModulesCfg().builtin || {})[c.id] || {};
    out.push(Object.assign({}, c, o.label ? {title:o.label} : {}));
  });
  tvCustomModules().filter(function(m){ return !m.hidden; }).sort(function(a, b){ return (a.order||0) - (b.order||0); }).forEach(function(m){
    out.push({id:m.id, title:m.label || "Módulo", desc:m.desc || "", photo:m.cover || "", icon:m.icon || "layers"});
  });
  return out;
}
tvApplyModules();

/* ---- Módulo propio: lo que ve cada persona ---- */
function tvModProgress(id){
  state.modProgress = state.modProgress || {};
  var p = state.modProgress[id];
  if(!p || typeof p!=="object") p = state.modProgress[id] = {};
  if(!p.checks || typeof p.checks!=="object") p.checks = {};
  if(!p.answers || typeof p.answers!=="object") p.answers = {};
  return p;
}
function tvModProgressSave(id){
  state.modProgressTouched = state.modProgressTouched || {};
  state.modProgressTouched[id] = Date.now();
  var p = tvModProgress(id); p.updatedAt = nowISO();
  if(state.db && myUid()) uColl("moduleProgress").doc(id).set(JSON.parse(JSON.stringify(p))).catch(function(e){ console.error("moduleProgress save failed", e); });
}
function tvRichText(s){
  return String(s||"").split(/\n{2,}/).map(function(par){
    return '<p>'+esc(par.trim()).replace(/\*\*(.+?)\*\*/g, '<b>$1</b>').replace(/\n/g, '<br>')+'</p>';
  }).join('');
}
function tvSafeLink(u){ u = String(u||"").trim(); return /^(#[a-z0-9_:\-]*|https?:\/\/\S+)$/i.test(u) ? u : ""; }
function tvModChecklistStats(m, prog){
  var total = 0, done = 0;
  (m.blocks||[]).forEach(function(b){
    if(b.t!=="checklist") return;
    var items = Array.isArray(b.items) ? b.items : [], ck = (prog && prog.checks && prog.checks[b.id]) || [];
    total += items.length; items.forEach(function(x, i){ if(ck[i]) done++; });
  });
  return {total:total, done:done};
}
var TV_CALLOUT_ICON = {marca:"sparkles", aviso:"alert", exito:"check"};
function tvBlockViewHTML(b, m, prog, preview){
  var dis = preview ? ' disabled' : '';
  switch(b.t){
    case "heading": return b.text ? '<h2 class="tv-mb tv-mb-h">'+esc(b.text)+'</h2>' : '';
    case "text": return b.text ? '<div class="tv-mb tv-mb-text">'+tvRichText(b.text)+'</div>' : '';
    case "image":
      if(!b.url) return '';
      return '<figure class="tv-mb tv-mb-img"><img src="'+esc(b.url)+'" alt="'+esc(b.caption||'')+'" loading="lazy" decoding="async" onerror="var f=this.parentNode;if(f)f.classList.add(\'is-broken\');this.remove()">'+(b.caption ? '<figcaption>'+esc(b.caption)+'</figcaption>' : '')+'</figure>';
    case "video":
      var emb = tvVideoEmbed(b.url);
      return emb ? '<figure class="tv-mb tv-mb-video"><div class="tv-mb-video-box">'+emb+'</div>'+(b.caption ? '<figcaption>'+esc(b.caption)+'</figcaption>' : '')+'</figure>' : '';
    case "checklist":
      var items = Array.isArray(b.items) ? b.items.filter(Boolean) : [];
      if(!items.length) return '';
      var ck = (prog.checks && prog.checks[b.id]) || [], n = items.filter(function(x, i){ return ck[i]; }).length;
      return '<section class="tv-mb tv-mb-check" data-mb="'+esc(b.id)+'">'+
        '<div class="tv-mb-check-head"><b>'+esc(b.title || 'Tus tareas')+'</b><span class="tv-mb-count">'+n+' de '+items.length+'</span></div>'+
        '<div class="tv-mb-bar" aria-hidden="true"><i style="--p:'+Math.round(n/items.length*100)+'%"></i></div>'+
        '<ul>'+items.map(function(x, i){
          return '<li><label class="tv-mb-item'+(ck[i] ? ' is-done' : '')+'"><input type="checkbox" data-mb-check="'+esc(b.id)+'" data-i="'+i+'"'+(ck[i] ? ' checked' : '')+dis+'><span class="tv-mb-box">'+iconSVG('check', 12)+'</span><span>'+esc(x)+'</span></label></li>';
        }).join('')+'</ul></section>';
    case "question":
      var a = prog.answers && prog.answers[b.id], qid = 'mbq_'+esc(b.id);
      return '<section class="tv-mb tv-mb-q"><label for="'+qid+'"><span class="tv-mb-q-ic">'+iconSVG('message', 15)+'</span><b>'+esc(b.prompt || 'Tu reflexión')+'</b></label>'+
        '<textarea id="'+qid+'" rows="3" data-mb-answer="'+esc(b.id)+'" placeholder="'+esc(b.hint || 'Escribe tu respuesta…')+'"'+dis+'>'+esc(a && a.text || '')+'</textarea>'+
        '<div class="tv-mb-q-foot"><span class="tv-mb-saved">'+(a && a.at ? 'Guardada el '+esc(fmtDateLong(String(a.at).slice(0, 10))) : '')+'</span>'+
        '<button type="button" class="btn" data-mb-save="'+esc(b.id)+'"'+dis+'>'+iconSVG('check', 14)+'<span>Guardar respuesta</span></button></div></section>';
    case "button":
      var href = tvSafeLink(b.url);
      if(!href || !b.label) return '';
      return '<div class="tv-mb tv-mb-btnrow"><a class="btn primary" href="'+esc(href)+'"'+(/^https?:/i.test(href) ? ' target="_blank" rel="noopener"' : '')+'>'+esc(b.label)+iconSVG(/^https?:/i.test(href) ? 'external' : 'chevronRight', 15)+'</a></div>';
    case "callout":
      if(!b.text && !b.title) return '';
      var tone = TV_CALLOUT_ICON[b.tone] ? b.tone : "marca";
      return '<aside class="tv-mb tv-mb-call tone-'+tone+'"><span class="tv-mb-call-ic">'+iconSVG(TV_CALLOUT_ICON[tone], 16)+'</span><div>'+(b.title ? '<b>'+esc(b.title)+'</b>' : '')+(b.text ? tvRichText(b.text) : '')+'</div></aside>';
    case "routine":
      var r = tvRoutine(b.ref); if(!r) return '';
      return '<button type="button" class="tv-mb tv-mb-ref" data-mb-routine="'+esc(r.id)+'"'+dis+'>'+tvPhHTML(r.photo, 480, 'dumbbell', TV_GOAL_GRAD[r.goal], 'tv-mb-ref-ph')+
        '<span class="tv-mb-ref-tx"><small>Rutina · '+esc(TV_GOALS[r.goal])+'</small><b>'+esc(r.name)+'</b><span>'+r.minutes+' min · '+r.ex.length+' ejercicios · '+esc(r.level)+'</span></span><span class="tv-mb-ref-go">'+iconSVG('chevronRight', 18)+'</span></button>';
    case "recipe":
      var rc = tvRecipe(b.ref); if(!rc) return '';
      return '<button type="button" class="tv-mb tv-mb-ref" data-mb-recipe="'+esc(rc.id)+'"'+dis+'>'+tvPhHTML(rc.photo, 480, 'utensils', TV_MEAL_GRAD[(rc.meal||[])[0]] || 'var(--brand-grad)', 'tv-mb-ref-ph')+
        '<span class="tv-mb-ref-tx"><small>Receta</small><b>'+esc(rc.name)+'</b><span>'+(rc.time ? rc.time+' min · ' : '')+(rc.kcal ? rc.kcal+' kcal' : '')+'</span></span><span class="tv-mb-ref-go">'+iconSVG('chevronRight', 18)+'</span></button>';
    case "divider": return '<hr class="tv-mb tv-mb-div">';
  }
  return '';
}
function tvCustomModuleHTML(m, prog, preview){
  var st = tvModChecklistStats(m, prog);
  var cover = m.cover ? '<img src="'+esc(m.cover)+'" alt="" decoding="async" onerror="this.remove()">' : '';
  var blocks = (m.blocks||[]).map(function(b){ return tvBlockViewHTML(b, m, prog, preview); }).join('');
  return '<div class="tv-mod'+(preview ? ' is-preview' : '')+'">'+
    (m.hidden && !preview ? '<div class="tv-mod-flag">'+iconSVG('eyeOff', 14)+'<span>Este módulo está oculto: solo lo ves tú, como administrador.</span></div>' : '')+
    '<section class="tv-mod-hero">'+
      '<div class="tv-mod-cover">'+cover+'<span class="tv-mod-ic">'+iconSVG(ICON_PATHS[m.icon] ? m.icon : 'layers', 26)+'</span></div>'+
      '<div class="tv-mod-head"><span class="tv-mod-kicker">'+(m.plan==="pro" ? iconSVG('crown', 12)+'<span>Pro</span>' : '<span>Módulo</span>')+'</span>'+
        '<h1>'+esc(m.label || 'Módulo')+'</h1>'+(m.desc ? '<p>'+esc(m.desc)+'</p>' : '')+
        (st.total ? '<div class="tv-mod-prog"><span class="tv-mb-bar"><i style="--p:'+Math.round(st.done/st.total*100)+'%"></i></span><small>'+st.done+' de '+st.total+' tareas hechas</small></div>' : '')+
      '</div>'+
    '</section>'+
    '<div class="tv-mod-body">'+(blocks || '<div class="card empty tv-aempty">'+iconSVG('layers', 22)+'<p>Este módulo aún no tiene contenido.</p></div>')+'</div>'+
  '</div>';
}
function tvModuleOffHTML(){
  return '<div class="card empty tv-aempty tv-mod-off">'+iconSVG('eyeOff', 24)+'<h2>Este módulo no está disponible</h2><p>Puede que lo hayan ocultado o borrado.</p><button type="button" class="btn primary" data-tv-go="home">Ir a Inicio</button></div>';
}
function renderCustomModule(){
  var id = state.activeTab, main = $("#main"), m = tvCustomModule(id);
  if(!m && !state.cmsLoaded){
    main.innerHTML = loadingOrStuckCard("Módulo", true);
    setTimeout(function(){ if(state.activeTab===id) renderAll(); }, 1200);
    return;
  }
  if(!m || (m.hidden && !tvIsAdmin())){ main.innerHTML = tvModuleOffHTML(); return; }
  main.innerHTML = tvCustomModuleHTML(m, tvModProgress(m.id), false);
}
function renderModuleOff(){ $("#main").innerHTML = tvModuleOffHTML(); }
document.addEventListener('change', function(e){
  var c = e.target && e.target.closest ? e.target.closest('[data-mb-check]') : null;
  if(!c || c.disabled || String(state.activeTab).indexOf("m_")!==0) return;
  var mid = state.activeTab, bid = c.getAttribute('data-mb-check'), i = +c.getAttribute('data-i'), p = tvModProgress(mid);
  var arr = Array.isArray(p.checks[bid]) ? p.checks[bid] : (p.checks[bid] = []);
  arr[i] = !!c.checked; for(var k=0; k<arr.length; k++) if(arr[k]==null) arr[k] = false;
  tvModProgressSave(mid);
  var lab = c.closest('.tv-mb-item'); if(lab) lab.classList.toggle('is-done', c.checked);
  var sec = c.closest('.tv-mb-check'), m = tvCustomModule(mid);
  if(sec && m){
    var blk = (m.blocks||[]).filter(function(b){ return b.id===bid; })[0], items = blk && Array.isArray(blk.items) ? blk.items.filter(Boolean) : [];
    var n = items.filter(function(x, j){ return arr[j]; }).length;
    var cnt = sec.querySelector('.tv-mb-count'); if(cnt) cnt.textContent = n+' de '+items.length;
    var bar = sec.querySelector('.tv-mb-bar i'); if(bar) bar.style.setProperty('--p', Math.round(n/Math.max(1, items.length)*100)+'%');
    var st = tvModChecklistStats(m, p), hp = document.querySelector('.tv-mod-prog');
    if(hp){ hp.querySelector('i').style.setProperty('--p', Math.round(st.done/Math.max(1, st.total)*100)+'%'); hp.querySelector('small').textContent = st.done+' de '+st.total+' tareas hechas'; }
    if(c.checked && st.total && st.done===st.total){ tvToast('¡Completaste todas las tareas del módulo!', 'ok'); try{ tvCoachSay("🎉 Has completado todas las tareas de «"+m.label+"». ¡Enhorabuena!"); }catch(err){} }
  }
});
document.addEventListener('click', function(e){
  var t = e.target && e.target.closest ? e.target : null; if(!t) return;
  var sv = t.closest('[data-mb-save]');
  if(sv && !sv.disabled && String(state.activeTab).indexOf("m_")===0){
    e.preventDefault();
    var bid = sv.getAttribute('data-mb-save'), ta = document.querySelector('[data-mb-answer="'+bid+'"]'), txt = ta ? ta.value.trim() : "";
    var p = tvModProgress(state.activeTab);
    if(txt) p.answers[bid] = {text:txt.slice(0, 4000), at:nowISO()}; else delete p.answers[bid];
    tvModProgressSave(state.activeTab);
    var s2 = sv.parentNode.querySelector('.tv-mb-saved'); if(s2) s2.textContent = txt ? 'Guardada el '+fmtDateLong(todayISO()) : '';
    tvToast(txt ? 'Respuesta guardada.' : 'Respuesta borrada.', 'ok');
    return;
  }
  var rb = t.closest('[data-mb-routine]');
  if(rb && !rb.disabled){
    e.preventDefault();
    if(!tvPlanKeyAllowed("cuerpo/ejercicios")){ tvOpenCheckout("pro"); return; }
    var r = tvRoutine(rb.getAttribute('data-mb-routine')); if(r) tvOpenDetail(tvRoutineDetailHTML(r));
    return;
  }
  var pb = t.closest('[data-mb-recipe]');
  if(pb && !pb.disabled){
    e.preventDefault();
    if(!tvPlanKeyAllowed("cuerpo/planes")){ tvOpenCheckout("pro"); return; }
    var rc = tvRecipe(pb.getAttribute('data-mb-recipe')); if(rc) tvOpenDetail(tvRecipeDetailHTML(rc, 1));
  }
});

/* ---- Constructor: borrador, publicar ---- */
var TV_BLOCK_TYPES = [
  {t:"heading", l:"Título", icon:"edit"}, {t:"text", l:"Texto", icon:"list"}, {t:"image", l:"Imagen", icon:"image"},
  {t:"video", l:"Vídeo", icon:"play"}, {t:"checklist", l:"Tareas", icon:"check"}, {t:"question", l:"Pregunta", icon:"message"},
  {t:"button", l:"Botón", icon:"external"}, {t:"callout", l:"Destacado", icon:"megaphone"}, {t:"routine", l:"Rutina", icon:"dumbbell"},
  {t:"recipe", l:"Receta", icon:"utensils"}, {t:"divider", l:"Separador", icon:"minus"}
];
function tvBlockType(t){ return TV_BLOCK_TYPES.filter(function(x){ return x.t===t; })[0] || {t:t, l:t, icon:"layers"}; }
function tvNewBlock(t){
  var b = {id:"b"+Date.now().toString(36)+Math.random().toString(36).slice(2, 6), t:t};
  if(t==="heading") b.text = "Nuevo título";
  if(t==="text") b.text = "";
  if(t==="checklist"){ b.title = "Tus tareas"; b.items = ["Primera tarea", "Segunda tarea"]; }
  if(t==="question"){ b.prompt = "¿Qué te llevas de este módulo?"; b.hint = ""; }
  if(t==="button"){ b.label = "Ver más"; b.url = "#retos"; }
  if(t==="callout"){ b.tone = "marca"; b.title = ""; b.text = ""; }
  if(t==="routine") b.ref = (TV_ROUTINES[0] || {}).id || "";
  if(t==="recipe") b.ref = (TV_RECIPES[0] || {}).id || "";
  return b;
}
var TV_MOD_TEMPLATES = [
  {id:"blank", label:"En blanco", icon:"layers", desc:"Un título y un texto para empezar.", name:"Nuevo módulo", mi:"sparkles",
    blocks:[["heading", {text:"Bienvenida"}], ["text", {text:"Cuenta aquí de qué va este módulo y qué va a conseguir quien lo haga."}]]},
  {id:"leccion", label:"Lección con vídeo", icon:"play", desc:"Vídeo, explicación y una pregunta para reflexionar.", name:"Lección", mi:"play",
    blocks:[["heading", {text:"La lección de hoy"}], ["video", {url:"", caption:""}], ["text", {text:"Resume aquí las ideas clave del vídeo."}], ["question", {prompt:"¿Qué vas a aplicar de esta lección esta semana?"}]]},
  {id:"reto", label:"Reto de 7 días", icon:"flag", desc:"Una tarea para cada día, con barra de progreso.", name:"Reto de 7 días", mi:"flag",
    blocks:[["callout", {tone:"marca", title:"Cómo funciona", text:"Marca cada día cuando lo completes. Si fallas un día, sigue al siguiente."}], ["checklist", {title:"Tu semana", items:["Día 1","Día 2","Día 3","Día 4","Día 5","Día 6","Día 7"]}], ["question", {prompt:"¿Cómo te has sentido al terminar el reto?"}]]},
  {id:"cuerpo", label:"Plan de cuerpo", icon:"dumbbell", desc:"Una rutina, una receta y consejos.", name:"Plan de cuerpo", mi:"dumbbell",
    blocks:[["text", {text:"Esta semana combinamos **movimiento** y **buena comida**."}], ["routine", {}], ["recipe", {}], ["checklist", {title:"Hábitos de la semana", items:["Beber 8 vasos de agua al día","Dormir 7 horas o más","Caminar 30 minutos"]}]]}
];
function tvModDraft(){
  state.adminDraft = state.adminDraft || {};
  if(!state.adminDraft.modules){
    var c = JSON.parse(JSON.stringify(tvModulesCfg()));
    c.builtin = c.builtin && typeof c.builtin==="object" ? c.builtin : {};
    c.custom = Array.isArray(c.custom) ? c.custom : [];
    c.order = {main:tvModOrder("main", c), side:tvModOrder("side", c)};
    c.access = JSON.parse(JSON.stringify(tvBasicAccess()));
    state.adminDraft.modules = c; state.admModDirty = false;
  }
  return state.adminDraft.modules;
}
function tvModSubs(id){
  var cfg = TAB_SUBMENU[id]; if(!cfg || !TV_GATE_SUBTAB_TABS[id]) return [];
  var items = []; try{ items = cfg.items(); }catch(e){}
  return items.filter(function(s){ return s.id!=="inicio"; }).map(function(s){ return {key:id+"/"+s.id, label:s.label}; });
}
function tvModPlanOf(d, id){
  if(id.indexOf("m_")===0){ var m = d.custom.filter(function(x){ return x.id===id; })[0]; return m && m.plan==="pro" ? "pro" : "basico"; }
  if(TV_ALWAYS_OPEN[id]) return "todos";
  var subs = tvModSubs(id);
  if(!subs.length) return d.access[id] ? "basico" : "pro";
  var on = subs.filter(function(s){ return !!d.access[s.key]; }).length;
  return on===subs.length ? "basico" : (on===0 ? "pro" : "mixto");
}
function tvModInfo(d, id){
  if(id.indexOf("m_")===0){
    var m = d.custom.filter(function(x){ return x.id===id; })[0]; if(!m) return null;
    return {id:id, custom:true, m:m, label:m.label || "Módulo", icon:ICON_PATHS[m.icon] ? m.icon : "layers", hidden:!!m.hidden, plan:tvModPlanOf(d, id), desc:m.desc || "", n:(m.blocks||[]).length};
  }
  if(!TV_MOD_DESC[id]) return null;
  var o = d.builtin[id] || {};
  return {id:id, custom:false, label:(o.label && o.label.trim()) || tvModBaseLabel(id), base:tvModBaseLabel(id), icon:(o.icon && ICON_PATHS[o.icon]) ? o.icon : tvModBaseIcon(id),
    baseIcon:tvModBaseIcon(id), hidden:!!o.hidden && !TV_MOD_FIXED[id], fixed:!!TV_MOD_FIXED[id], plan:tvModPlanOf(d, id), desc:TV_MOD_DESC[id], subs:tvModSubs(id)};
}
var TV_MOD_PLAN_TXT = {basico:"Básico y Pro", pro:"Solo Pro", mixto:"Mixto", todos:"Para todos"};
function tvModPlanPill(p){ return '<span class="tv-plan-pill '+(p==="pro" ? 'is-pro' : (p==="mixto" ? 'is-mix' : 'is-basic'))+'">'+esc(TV_MOD_PLAN_TXT[p] || p)+'</span>'; }
function tvModCleanBlock(b){
  var o = {id:String(b.id || "").slice(0, 40), t:b.t};
  function s(k, max){ if(typeof b[k]==="string") o[k] = b[k].slice(0, max); }
  if(b.t==="heading") s("text", 140);
  if(b.t==="text") s("text", 6000);
  if(b.t==="image" || b.t==="video"){ s("url", 400000); s("caption", 200); }
  if(b.t==="checklist"){ s("title", 120); o.items = (Array.isArray(b.items) ? b.items : []).map(function(x){ return String(x||"").trim().slice(0, 200); }).filter(Boolean).slice(0, 40); }
  if(b.t==="question"){ s("prompt", 300); s("hint", 160); }
  if(b.t==="button"){ s("label", 40); o.url = tvSafeLink(b.url); }
  if(b.t==="callout"){ o.tone = TV_CALLOUT_ICON[b.tone] ? b.tone : "marca"; s("title", 120); s("text", 2000); }
  if(b.t==="routine" || b.t==="recipe") s("ref", 60);
  return o;
}
function tvModPublish(){
  var d = tvModDraft();
  if(!state.db) return Promise.reject(new Error("No hay conexión con la base de datos."));
  var out = {builtin:{}, custom:[], order:{main:d.order.main.slice(), side:d.order.side.slice()}, updatedAt:nowISO()};
  Object.keys(d.builtin).forEach(function(id){
    if(!TV_MOD_DESC[id]) return;
    var o = d.builtin[id] || {}, c = {};
    var lb = typeof o.label==="string" ? o.label.trim().slice(0, 40) : "";
    if(lb && lb!==tvModBaseLabel(id)) c.label = lb;
    if(o.icon && ICON_PATHS[o.icon] && o.icon!==tvModBaseIcon(id)) c.icon = o.icon;
    if(o.hidden && !TV_MOD_FIXED[id]) c.hidden = true;
    if(Object.keys(c).length) out.builtin[id] = c;
  });
  out.custom = d.custom.map(function(m){
    return {id:m.id, label:String(m.label || "Módulo").trim().slice(0, 40) || "Módulo", icon:ICON_PATHS[m.icon] ? m.icon : "layers", desc:String(m.desc || "").trim().slice(0, 200),
      cover:String(m.cover || "").slice(0, 400000), plan:m.plan==="pro" ? "pro" : "basico", hidden:!!m.hidden, order:d.order.side.indexOf(m.id),
      blocks:(m.blocks||[]).map(tvModCleanBlock), createdAt:m.createdAt || nowISO(), updatedAt:nowISO()};
  });
  var plans = Object.assign({}, state.cmsPlans || {}, {basicAccess:JSON.parse(JSON.stringify(d.access))});
  return Promise.all([state.db.doc("cms/modules").set(out), state.db.doc("cms/plans").set(plans)]).then(function(){
    state.cmsModules = out; state.cmsPlans = plans;
    if(state.adminDraft && state.adminDraft.plans) state.adminDraft.plans.basicAccess = JSON.parse(JSON.stringify(d.access));
    delete state.adminDraft.modules; state.admModDirty = false;
    tvApplyModules();
    tvToast('Publicado. Ya lo ve todo el mundo.', 'ok');
    renderTopbar(); tvAfterRenderAll(); tvAdminRerender();
    tvCmsRefresh();
  });
}

/* ---- Constructor: pantallas ---- */
function tvModIconPickerHTML(cur, attr){
  return '<div class="tv-iconpick" role="radiogroup" aria-label="Icono">'+TV_MOD_ICONS.filter(function(k){ return ICON_PATHS[k]; }).map(function(k){
    return '<button type="button" class="tv-iconpick-b'+(k===cur ? ' active' : '')+'" '+attr+'="'+k+'" role="radio" aria-checked="'+(k===cur)+'" aria-label="'+esc(k)+'">'+iconSVG(k, 18)+'</button>';
  }).join('')+'</div>';
}
function tvModTileHTML(d, id, zone, i, n){
  var info = tvModInfo(d, id); if(!info) return '';
  var sub = info.custom ? (info.n+(info.n===1 ? ' bloque' : ' bloques')+(info.desc ? ' · '+info.desc : '')) : info.desc;
  return '<li class="tv-modtile'+(info.hidden ? ' is-hidden' : '')+(info.custom ? ' is-custom' : '')+'" data-mod="'+esc(id)+'" data-zone="'+zone+'" draggable="true">'+
    '<span class="tv-modtile-grip" aria-hidden="true">'+iconSVG('grid', 14)+'</span>'+
    '<span class="tv-modtile-ic">'+iconSVG(info.icon, 18)+'</span>'+
    '<span class="tv-modtile-tx"><b>'+esc(info.label)+'</b><small>'+esc(sub)+'</small></span>'+
    '<span class="tv-modtile-tags">'+tvModPlanPill(info.plan)+(info.custom ? '<span class="tv-plan-pill is-own">Propio</span>' : '')+(info.hidden ? '<span class="tv-plan-pill is-none">Oculto</span>' : '')+'</span>'+
    '<span class="tv-modtile-act">'+
      '<button type="button" class="tv-iconbtn tv-rot-up" data-mod-move="'+esc(id)+'" data-dir="-1" aria-label="Subir '+esc(info.label)+'"'+(i===0 ? ' disabled' : '')+'>'+iconSVG('chevronDown', 15)+'</button>'+
      '<button type="button" class="tv-iconbtn" data-mod-move="'+esc(id)+'" data-dir="1" aria-label="Bajar '+esc(info.label)+'"'+(i===n-1 ? ' disabled' : '')+'>'+iconSVG('chevronDown', 15)+'</button>'+
      '<button type="button" class="tv-iconbtn" data-mod-eye="'+esc(id)+'" aria-label="'+(info.hidden ? 'Mostrar ' : 'Ocultar ')+esc(info.label)+'" aria-pressed="'+(!info.hidden)+'"'+(info.fixed ? ' disabled title="Siempre visible"' : '')+'>'+iconSVG(info.hidden ? 'eyeOff' : 'eye', 15)+'</button>'+
      '<button type="button" class="btn tv-modtile-edit" data-mod-edit="'+esc(id)+'">'+iconSVG('edit', 14)+'<span>Editar</span></button>'+
    '</span></li>';
}
function tvModNavPreviewHTML(d){
  function lab(id){ var i = tvModInfo(d, id); return i && !i.hidden ? i : null; }
  var main = d.order.main.map(lab).filter(Boolean), side = d.order.side.map(lab).filter(Boolean);
  return '<div class="card tv-modprev"><div class="tv-modprev-h"><b>Así se verá el menú</b><small>Se actualiza al momento. Publica para que lo vea todo el mundo.</small></div>'+
    '<div class="tv-modprev-bar">'+main.map(function(i, k){ return '<span class="tv-modprev-pill'+(k===0 ? ' active' : '')+'">'+iconSVG(i.icon, 13)+'<span>'+esc(i.label)+'</span></span>'; }).join('')+'</div>'+
    '<div class="tv-modprev-rail"><small>Carril lateral</small><div>'+side.map(function(i){ return '<span class="tv-modprev-ic" title="'+esc(i.label)+'">'+iconSVG(i.icon, 15)+'</span>'; }).join('')+'<span class="tv-modprev-ic is-muted" title="Configuración">'+iconSVG('gear', 15)+'</span></div></div>'+
  '</div>';
}
function tvModPublishBarHTML(){
  return '<div class="tv-mod-publish'+(state.admModDirty ? ' is-dirty' : '')+'" role="status">'+iconSVG('info', 15)+'<span>Tienes cambios sin publicar.</span>'+
    '<button type="button" class="btn ghost" data-mod-discard>Descartar</button><button type="button" class="btn primary" data-mod-publish>'+iconSVG('check', 15)+'<span>Publicar cambios</span></button></div>';
}
function tvAdminModulosHTML(){
  var d = tvModDraft();
  if(state.admModSel){ var info = tvModInfo(d, state.admModSel); if(info) return '<div class="tv-mods">'+tvModEditorHTML(d, info)+tvModPublishBarHTML()+'</div>'; state.admModSel = null; }
  function zone(z, title, sub){
    var ids = d.order[z];
    return '<section class="tv-modzone"><div class="tv-modzone-h"><b>'+title+'</b><small>'+sub+'</small></div>'+
      '<ol class="tv-modlist" data-zone="'+z+'">'+ids.map(function(id, i){ return tvModTileHTML(d, id, z, i, ids.length); }).join('')+'</ol>'+
      (z==="side" ? '<button type="button" class="tv-modtile-new" data-mod-new>'+iconSVG('plus', 16)+'<span>Nuevo módulo</span></button>' : '')+
    '</section>';
  }
  return '<div class="tv-mods">'+
    '<div class="tv-asec-head"><div><h3>Módulos</h3><p class="sub">Arrastra para ordenar. Renombra, cambia el icono, oculta y decide qué incluye Básico. Crea módulos nuevos con bloques.</p></div>'+
      '<button type="button" class="btn primary" data-mod-new>'+iconSVG('plus', 15)+'<span>Nuevo módulo</span></button></div>'+
    '<div class="tv-mods-grid"><div class="tv-mods-zones">'+
      zone("main", "Menú principal", "La barra de arriba y, en el móvil, la de abajo.")+
      zone("side", "Más secciones y módulos propios", "El carril lateral y el menú de la cuenta.")+
    '</div>'+tvModNavPreviewHTML(d)+'</div>'+
    tvModPublishBarHTML()+
  '</div>';
}
function tvBlockEditorHTML(b, i, n){
  var ty = tvBlockType(b.t), f = '';
  function inp(k, ph, max, type){ return '<input type="'+(type||'text')+'" data-bf="'+k+'" value="'+esc(b[k]||'')+'" placeholder="'+esc(ph||'')+'" maxlength="'+(max||200)+'">'; }
  function ta(k, ph, rows, max){ return '<textarea data-bf="'+k+'" rows="'+(rows||3)+'" placeholder="'+esc(ph||'')+'" maxlength="'+(max||6000)+'">'+esc(b[k]||'')+'</textarea>'; }
  switch(b.t){
    case "heading": f = tvAdminField('Texto del título', inp("text", "Ej.: Empieza aquí", 140), '', true); break;
    case "text": f = tvAdminField('Texto', ta("text", "Escribe aquí…", 5), 'Usa **así** para la negrita. Deja una línea en blanco entre párrafos.', true); break;
    case "image":
      f = '<div class="tv-blk-media">'+(b.url ? '<img src="'+esc(b.url)+'" alt="" onerror="this.remove()">' : iconSVG('image', 22))+'</div>'+
        '<div class="tv-agrid">'+tvAdminField('Imagen', '<div class="tv-arow">'+inp("url", "https://… o sube una imagen", 400000)+'<label class="btn">'+iconSVG('upload', 14)+'<span>Subir</span><input type="file" accept="image/*" data-bf-upload hidden></label></div>', '', true)+
        tvAdminField('Pie de foto (opcional)', inp("caption", "", 200), '', true)+'</div>'; break;
    case "video": f = '<div class="tv-agrid">'+tvAdminField('Enlace del vídeo', inp("url", "YouTube, Vimeo o .mp4", 400), '', true)+tvAdminField('Texto bajo el vídeo (opcional)', inp("caption", "", 200), '', true)+'</div>'; break;
    case "checklist":
      f = '<div class="tv-agrid">'+tvAdminField('Título', inp("title", "Tus tareas", 120), '', true)+
        tvAdminField('Tareas', '<textarea data-bf="items" rows="5" placeholder="Una tarea por línea">'+esc((b.items||[]).join("\n"))+'</textarea>', 'Una tarea por línea. Cada persona marca las suyas.', true)+'</div>'; break;
    case "question": f = '<div class="tv-agrid">'+tvAdminField('Pregunta', inp("prompt", "¿Qué te llevas de hoy?", 300), '', true)+tvAdminField('Texto de ayuda (opcional)', inp("hint", "Escribe tu respuesta…", 160), 'Las respuestas las lee también la IA de Value para su concepto.', true)+'</div>'; break;
    case "button": f = '<div class="tv-agrid">'+tvAdminField('Texto del botón', inp("label", "Ver más", 40))+tvAdminField('Enlace', inp("url", "#retos o https://…", 400), 'Una sección de la app (#cuerpo, #retos…) o una web.')+'</div>'; break;
    case "callout":
      f = '<div class="tv-agrid">'+tvAdminField('Estilo', '<select data-bf="tone">'+[["marca","Marca"],["aviso","Aviso"],["exito","Logro"]].map(function(o){ return '<option value="'+o[0]+'"'+((b.tone||'marca')===o[0] ? ' selected' : '')+'>'+o[1]+'</option>'; }).join('')+'</select>')+
        tvAdminField('Título (opcional)', inp("title", "", 120))+tvAdminField('Texto', ta("text", "", 3, 2000), '', true)+'</div>'; break;
    case "routine": f = tvAdminField('Rutina', '<select data-bf="ref">'+TV_ROUTINES.map(function(r){ return '<option value="'+esc(r.id)+'"'+(b.ref===r.id ? ' selected' : '')+'>'+esc(r.name)+' · '+r.minutes+' min</option>'; }).join('')+'</select>', 'Se abre su ficha con el entrenamiento guiado. Necesita Pro.', true); break;
    case "recipe": f = tvAdminField('Receta', '<select data-bf="ref">'+TV_RECIPES.map(function(r){ return '<option value="'+esc(r.id)+'"'+(b.ref===r.id ? ' selected' : '')+'>'+esc(r.name)+'</option>'; }).join('')+'</select>', 'Se abre la receta con sus macros. Necesita Pro.', true); break;
    case "divider": f = '<p class="sub">Una línea para separar partes del módulo.</p>'; break;
  }
  return '<div class="tv-blk" data-blk="'+esc(b.id)+'">'+
    '<div class="tv-blk-bar"><span class="tv-blk-type">'+iconSVG(ty.icon, 14)+'<span>'+esc(ty.l)+'</span></span><span class="tv-blk-sp"></span>'+
      '<button type="button" class="tv-iconbtn tv-rot-up" data-blk-move="-1" aria-label="Subir bloque"'+(i===0 ? ' disabled' : '')+'>'+iconSVG('chevronDown', 14)+'</button>'+
      '<button type="button" class="tv-iconbtn" data-blk-move="1" aria-label="Bajar bloque"'+(i===n-1 ? ' disabled' : '')+'>'+iconSVG('chevronDown', 14)+'</button>'+
      '<button type="button" class="tv-iconbtn" data-blk-dup aria-label="Duplicar bloque">'+iconSVG('layers', 14)+'</button>'+
      '<button type="button" class="tv-iconbtn danger" data-blk-del aria-label="Quitar bloque">'+iconSVG('trash', 14)+'</button></div>'+
    '<div class="tv-blk-body">'+f+'</div></div>';
}
function tvModEditorHTML(d, info){
  var top = '<div class="tv-modedit-top"><button type="button" class="btn ghost" data-mod-back>'+iconSVG('chevronLeft', 15)+'<span>Módulos</span></button>'+
    '<span class="tv-modedit-ic">'+iconSVG(info.icon, 18)+'</span><h3 class="tv-modedit-title">'+esc(info.label)+'</h3>'+tvModPlanPill(info.plan)+(info.hidden ? '<span class="tv-plan-pill is-none">Oculto</span>' : '')+
    '<span class="tv-blk-sp"></span>'+
    (info.custom ? '<button type="button" class="btn ghost'+(state.admModPreview ? ' active' : '')+'" data-mod-preview aria-pressed="'+(!!state.admModPreview)+'">'+iconSVG(state.admModPreview ? 'edit' : 'eye', 15)+'<span>'+(state.admModPreview ? 'Editar bloques' : 'Vista previa')+'</span></button>' : '')+
    '<button type="button" class="btn ghost" data-mod-view="'+esc(info.id)+'">'+iconSVG('external', 14)+'<span>Abrir en la app</span></button></div>';
  var plan = info.plan==="mixto" ? "" : info.plan;
  var insp = '<aside class="card tv-modinsp">'+
    tvAdminField('Nombre', '<input type="text" data-mi="label" maxlength="40" value="'+esc(info.custom ? info.label : ((d.builtin[info.id]||{}).label || ''))+'" placeholder="'+esc(info.custom ? 'Nombre del módulo' : info.base)+'">', info.custom ? '' : 'Vacío = «'+esc(info.base)+'».', true)+
    '<div class="tv-af is-wide"><span class="tv-af-l">Icono</span>'+tvModIconPickerHTML(info.icon, 'data-mi-icon')+'</div>'+
    (info.custom ? tvAdminField('Descripción', '<textarea data-mi="desc" rows="2" maxlength="200" placeholder="Sale en Inicio, en Tus espacios">'+esc(info.desc)+'</textarea>', '', true)+
      '<div class="tv-af is-wide"><span class="tv-af-l">Portada</span><div class="tv-modcover">'+(info.m.cover ? '<img src="'+esc(info.m.cover)+'" alt="" onerror="this.remove()">' : iconSVG('image', 22))+'</div>'+
        '<div class="tv-arow"><input type="text" data-mi="cover" value="'+esc(info.m.cover && info.m.cover.indexOf('data:')!==0 ? info.m.cover : '')+'" placeholder="https://… o sube una imagen"><label class="btn">'+iconSVG('upload', 14)+'<span>Subir</span><input type="file" accept="image/*" data-mi-cover-file hidden></label></div></div>' : '')+
    (info.plan==="todos" ? '<p class="sub tv-modinsp-note">'+iconSVG('info', 13)+'<span>Siempre está abierto para todos.</span></p>' :
      '<div class="tv-af is-wide"><span class="tv-af-l">Disponible en</span><div class="tv-seg2" role="radiogroup" aria-label="Disponible en">'+
        '<button type="button" role="radio" aria-checked="'+(plan==="basico")+'" class="'+(plan==="basico" ? 'active' : '')+'" data-mi-plan="basico">Básico y Pro</button>'+
        '<button type="button" role="radio" aria-checked="'+(plan==="pro")+'" class="'+(plan==="pro" ? 'active' : '')+'" data-mi-plan="pro">'+iconSVG('crown', 13)+'Solo Pro</button></div>'+
        (info.plan==="mixto" ? '<small class="tv-af-h">Ahora es mixto: unas secciones en Básico y otras solo en Pro.</small>' : '')+'</div>')+
    '<label class="tv-aswitch'+(info.fixed ? ' is-disabled' : '')+'"><input type="checkbox" data-mi-hidden'+(info.hidden ? '' : ' checked')+(info.fixed ? ' disabled' : '')+'><span class="switch-track"></span><span>Mostrar en el menú</span></label>'+
    '<div class="tv-modinsp-foot">'+(info.custom
      ? '<button type="button" class="btn ghost danger" data-mod-del>'+iconSVG('trash', 14)+'<span>Borrar módulo</span></button>'
      : '<button type="button" class="btn ghost" data-mi-reset>'+iconSVG('refresh', 14)+'<span>Volver al original</span></button>')+'</div>'+
  '</aside>';
  var canvas;
  if(info.custom){
    var m = info.m, blocks = m.blocks || [];
    canvas = state.admModPreview
      ? '<div class="tv-modcanvas is-preview">'+tvCustomModuleHTML(m, {checks:{}, answers:{}}, true)+'</div>'
      : '<div class="tv-modcanvas">'+(blocks.length ? blocks.map(function(b, i){ return tvBlockEditorHTML(b, i, blocks.length); }).join('') : '<div class="card empty tv-aempty">'+iconSVG('layers', 22)+'<p>Añade el primer bloque con los botones de abajo.</p></div>')+
        '<div class="tv-blk-add"><span>Añadir bloque</span><div>'+TV_BLOCK_TYPES.map(function(t){ return '<button type="button" class="tv-blk-addb" data-blk-add="'+t.t+'">'+iconSVG(t.icon, 15)+'<span>'+t.l+'</span></button>'; }).join('')+'</div></div></div>';
  } else {
    canvas = '<div class="tv-modcanvas"><div class="card tv-acard"><h3>'+iconSVG(info.icon, 16)+' '+esc(info.label)+'</h3><p class="sub">'+esc(info.desc)+'</p></div>'+
      (info.subs.length ? '<div class="card tv-acard"><div class="tv-asec-head small"><div><h3>Secciones</h3><p class="sub">Elige qué secciones incluye Básico. Pro siempre lo incluye todo.</p></div></div>'+
        '<ul class="tv-modsubs">'+info.subs.map(function(s){
          var on = !!d.access[s.key];
          return '<li><span>'+esc(s.label)+'</span><div class="tv-seg2 sm" role="radiogroup" aria-label="'+esc(s.label)+'">'+
            '<button type="button" role="radio" aria-checked="'+on+'" class="'+(on ? 'active' : '')+'" data-mod-sub="'+esc(s.key)+'" data-val="basico">Básico y Pro</button>'+
            '<button type="button" role="radio" aria-checked="'+(!on)+'" class="'+(on ? '' : 'active')+'" data-mod-sub="'+esc(s.key)+'" data-val="pro">Solo Pro</button></div></li>';
        }).join('')+'</ul></div>' : (info.plan==="todos" ? '' : '<div class="card tv-acard"><p class="sub">Este módulo no tiene secciones: su plan se elige a la derecha.</p></div>'))+
    '</div>';
  }
  return top+'<div class="tv-modedit">'+canvas+insp+'</div>';
}
function tvModNewDialog(){
  var card = tvModalOpen('<div class="tv-aform"><h2 id="tv-modal-title">Nuevo módulo</h2><p class="sub">Empieza con una plantilla. Después cambias todo lo que quieras.</p>'+
    '<div class="tv-modtpls">'+TV_MOD_TEMPLATES.map(function(t){
      return '<button type="button" class="tv-modtpl" data-mod-tpl="'+t.id+'"><span class="tv-modtpl-ic">'+iconSVG(t.icon, 20)+'</span><b>'+esc(t.label)+'</b><small>'+esc(t.desc)+'</small></button>';
    }).join('')+'</div></div>');
  card.addEventListener('click', function(e){
    var b = e.target.closest('[data-mod-tpl]'); if(!b) return;
    var tpl = TV_MOD_TEMPLATES.filter(function(x){ return x.id===b.getAttribute('data-mod-tpl'); })[0]; if(!tpl) return;
    var d = tvModDraft(), id = "m_"+Date.now().toString(36)+Math.random().toString(36).slice(2, 5);
    d.custom.push({id:id, label:tpl.name, icon:tpl.mi, desc:"", cover:"", plan:"basico", hidden:false, createdAt:nowISO(),
      blocks:tpl.blocks.map(function(x){ return Object.assign(tvNewBlock(x[0]), x[1]); })});
    d.order.side.push(id);
    state.admModSel = id; state.admModPreview = false; state.admModDirty = true;
    tvModalClose(); tvAdminRerender(); window.scrollTo(0, 0);
    setTimeout(function(){ var n = document.querySelector('.tv-modinsp [data-mi="label"]'); if(n){ n.focus(); n.select(); } }, 60);
  });
}
function tvModMove(d, id, dir){
  var z = d.order.main.indexOf(id)>=0 ? "main" : "side", list = d.order[z], i = list.indexOf(id), j = i + dir;
  if(i<0 || j<0 || j>=list.length) return false;
  list.splice(i, 1); list.splice(j, 0, id); return true;
}
function tvModSetHidden(d, id, hidden){
  if(id.indexOf("m_")===0){ var m = d.custom.filter(function(x){ return x.id===id; })[0]; if(m) m.hidden = hidden; return; }
  if(TV_MOD_FIXED[id]) return;
  d.builtin[id] = d.builtin[id] || {}; d.builtin[id].hidden = hidden;
}
function tvWireModules(root){
  var host = root.querySelector('.tv-mods'); if(!host) return;
  var d = tvModDraft();
  function dirty(){ state.admModDirty = true; var bar = host.querySelector('.tv-mod-publish'); if(bar) bar.classList.add('is-dirty'); }
  function mod(){ return state.admModSel ? tvModInfo(d, state.admModSel) : null; }
  function blk(el){ var info = mod(), w = el.closest('[data-blk]'); if(!info || !info.custom || !w) return null; var bs = info.m.blocks = info.m.blocks || [], id = w.getAttribute('data-blk'); for(var i=0; i<bs.length; i++) if(bs[i].id===id) return {list:bs, i:i, b:bs[i]}; return null; }
  function re(){ tvAdminRerender(); }
  host.addEventListener('click', function(e){
    var t = e.target.closest('button, [data-mod-tpl]'); if(!t || t.disabled) return;
    var info = mod(), x;
    if(t.hasAttribute('data-mod-new')){ tvModNewDialog(); return; }
    if((x = t.getAttribute('data-mod-edit'))){ state.admModSel = x; state.admModPreview = false; re(); window.scrollTo(0, 0); return; }
    if(t.hasAttribute('data-mod-back')){ state.admModSel = null; re(); return; }
    if((x = t.getAttribute('data-mod-move'))){ if(tvModMove(d, x, +t.getAttribute('data-dir'))){ dirty(); re(); var nb = host.ownerDocument.querySelector('[data-mod-move="'+x+'"][data-dir="'+t.getAttribute('data-dir')+'"]'); if(nb && !nb.disabled) nb.focus(); } return; }
    if((x = t.getAttribute('data-mod-eye'))){ var inf = tvModInfo(d, x); if(inf && !inf.fixed){ tvModSetHidden(d, x, !inf.hidden); dirty(); re(); } return; }
    if(t.hasAttribute('data-mod-publish')){ t.disabled = true; tvModPublish().catch(function(err){ tvToast((err && err.message) || 'No se pudo publicar.', 'error'); t.disabled = false; }); return; }
    if(t.hasAttribute('data-mod-discard')){ delete state.adminDraft.modules; state.admModDirty = false; state.admModSel = null; re(); return; }
    if((x = t.getAttribute('data-mod-view'))){ location.hash = '#'+x; return; }
    if(t.hasAttribute('data-mod-preview')){ state.admModPreview = !state.admModPreview; re(); return; }
    if(!info) return;
    if((x = t.getAttribute('data-mi-icon'))){ if(info.custom) info.m.icon = x; else { d.builtin[info.id] = d.builtin[info.id] || {}; d.builtin[info.id].icon = x; } dirty(); re(); return; }
    if((x = t.getAttribute('data-mi-plan'))){
      if(info.custom) info.m.plan = x==="pro" ? "pro" : "basico";
      else if(info.subs.length) info.subs.forEach(function(s){ d.access[s.key] = x==="basico"; });
      else d.access[info.id] = x==="basico";
      dirty(); re(); return;
    }
    if((x = t.getAttribute('data-mod-sub'))){ d.access[x] = t.getAttribute('data-val')==="basico"; dirty(); re(); return; }
    if(t.hasAttribute('data-mi-reset')){ delete d.builtin[info.id]; dirty(); re(); return; }
    if(t.hasAttribute('data-mod-del')){
      armDangerButton(t, '¿Seguro? Toca otra vez', function(){
        d.custom = d.custom.filter(function(m){ return m.id!==info.id; }); d.order.side = d.order.side.filter(function(id){ return id!==info.id; });
        state.admModSel = null; dirty(); re(); tvToast('Módulo borrado del borrador. Publica para que se aplique.', 'ok');
      });
      return;
    }
    if((x = t.getAttribute('data-blk-add'))){
      var nb2 = tvNewBlock(x); info.m.blocks = info.m.blocks || []; info.m.blocks.push(nb2); dirty(); re();
      var el = document.querySelector('[data-blk="'+nb2.id+'"]'); if(el){ el.scrollIntoView({block:'center', behavior:TV_MOTION.reduce ? 'auto' : 'smooth'}); var f = el.querySelector('input, textarea, select'); if(f) f.focus({preventScroll:true}); }
      return;
    }
    var k = blk(t); if(!k) return;
    if(t.hasAttribute('data-blk-move')){ var j = k.i + (+t.getAttribute('data-blk-move')); if(j>=0 && j<k.list.length){ k.list.splice(k.i, 1); k.list.splice(j, 0, k.b); dirty(); re(); } return; }
    if(t.hasAttribute('data-blk-dup')){ var cp = JSON.parse(JSON.stringify(k.b)); cp.id = tvNewBlock(k.b.t).id; k.list.splice(k.i+1, 0, cp); dirty(); re(); return; }
    if(t.hasAttribute('data-blk-del')){ k.list.splice(k.i, 1); dirty(); re(); return; }
  });
  host.addEventListener('input', function(e){
    var t = e.target, info = mod(); if(!info) return;
    var f = t.getAttribute('data-mi');
    if(f){
      if(info.custom) info.m[f] = t.value;
      else if(f==="label"){ d.builtin[info.id] = d.builtin[info.id] || {}; d.builtin[info.id].label = t.value; }
      if(f==="label"){ var h = host.querySelector('.tv-modedit-title'); if(h) h.textContent = t.value.trim() || (info.custom ? 'Módulo' : info.base); }
      if(f==="cover"){ var cv = host.querySelector('.tv-modcover'); if(cv) cv.innerHTML = t.value.trim() ? '<img src="'+esc(t.value.trim())+'" alt="" onerror="this.remove()">' : iconSVG('image', 22); }
      dirty(); return;
    }
    var bf = t.getAttribute('data-bf'); if(!bf) return;
    var k = blk(t); if(!k) return;
    k.b[bf] = bf==="items" ? t.value.split("\n").map(function(s){ return s.trim(); }).filter(Boolean) : t.value;
    if(bf==="url" && k.b.t==="image"){ var md = t.closest('.tv-blk').querySelector('.tv-blk-media'); if(md) md.innerHTML = t.value.trim() ? '<img src="'+esc(t.value.trim())+'" alt="" onerror="this.remove()">' : iconSVG('image', 22); }
    dirty();
  });
  host.addEventListener('change', function(e){
    var t = e.target, info = mod(); if(!info) return;
    if(t.hasAttribute('data-mi-hidden')){ tvModSetHidden(d, info.id, !t.checked); dirty(); re(); return; }
    if(t.tagName==="SELECT" && t.getAttribute('data-bf')){ var k0 = blk(t); if(k0){ k0.b[t.getAttribute('data-bf')] = t.value; dirty(); } return; }
    var file = t.files && t.files[0]; if(!file) return;
    if(t.hasAttribute('data-mi-cover-file') || t.hasAttribute('data-bf-upload')){
      var k1 = t.hasAttribute('data-bf-upload') ? blk(t) : null;
      tvToast('Subiendo imagen…');
      tvUploadImage(file).then(function(src){
        if(k1) k1.b.url = src; else info.m.cover = src;
        dirty(); re(); tvToast('Imagen lista.', 'ok');
      }, function(err){ tvToast((err && err.message) || 'No se pudo subir la imagen.', 'error'); });
    }
  });
  /* Arrastrar para ordenar (ratón). En pantallas táctiles quedan los botones de subir y bajar. */
  var dragId = null;
  host.addEventListener('dragstart', function(e){ var li = e.target.closest && e.target.closest('.tv-modtile'); if(!li) return; dragId = li.getAttribute('data-mod'); li.classList.add('is-drag'); try{ e.dataTransfer.effectAllowed = 'move'; e.dataTransfer.setData('text/plain', dragId); }catch(err){} });
  host.addEventListener('dragend', function(){ dragId = null; $all('.tv-modtile.is-drag, .tv-modtile.drop-before, .tv-modtile.drop-after', host).forEach(function(x){ x.classList.remove('is-drag', 'drop-before', 'drop-after'); }); });
  host.addEventListener('dragover', function(e){
    var li = e.target.closest && e.target.closest('.tv-modtile'); if(!li || !dragId) return;
    var z = d.order.main.indexOf(dragId)>=0 ? "main" : "side"; if(li.getAttribute('data-zone')!==z || li.getAttribute('data-mod')===dragId) return;
    e.preventDefault();
    var r = li.getBoundingClientRect(), after = e.clientY > r.top + r.height/2;
    $all('.tv-modtile.drop-before, .tv-modtile.drop-after', host).forEach(function(x){ if(x!==li) x.classList.remove('drop-before', 'drop-after'); });
    li.classList.toggle('drop-after', after); li.classList.toggle('drop-before', !after);
  });
  host.addEventListener('drop', function(e){
    var li = e.target.closest && e.target.closest('.tv-modtile'); if(!li || !dragId) return;
    e.preventDefault();
    var z = d.order.main.indexOf(dragId)>=0 ? "main" : "side", list = d.order[z], target = li.getAttribute('data-mod');
    if(li.getAttribute('data-zone')!==z || target===dragId) return;
    var after = li.classList.contains('drop-after');
    list.splice(list.indexOf(dragId), 1); var ti = list.indexOf(target); list.splice(after ? ti+1 : ti, 0, dragId);
    dragId = null; dirty(); re();
  });
}

