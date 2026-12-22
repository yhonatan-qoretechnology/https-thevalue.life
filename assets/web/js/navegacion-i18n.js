(function(){
  /* ---------- 300-day grid + marquee ---------- */
  var DONE = 87, days = document.getElementById('days'), frag = document.createDocumentFragment();
  for (var i = 1; i <= 300; i++){ var c = document.createElement('i'); if (i < DONE) c.className = 'on'; else if (i === DONE) c.className = 'now'; frag.appendChild(c); }
  if (days) days.appendChild(frag);
  var track = document.getElementById('track'); if (track) track.innerHTML += track.innerHTML;


  /* ---------- Video hero ----------
     Cada clip admite varias URLs (la primera que cargue se usa). Se reproducen en orden con un fundido
     de unos 7 segundos cada uno; si ninguno carga, se ve el fondo animado. */
  var CLIPS = [
    // Clips de ejemplo de Mixkit (licencia gratuita de Mixkit). Sustitúyelos por los vuestros cuando los tengáis.
    ['https://assets.mixkit.co/videos/4800/4800-720.mp4','https://assets.mixkit.co/videos/4800/4800-360.mp4'],   // Meditación al atardecer
    ['https://assets.mixkit.co/videos/46656/46656-720.mp4','https://assets.mixkit.co/videos/46656/46656-360.mp4'], // Mujer feliz corriendo por el campo
    ['https://assets.mixkit.co/videos/48907/48907-720.mp4','https://assets.mixkit.co/videos/48907/48907-360.mp4'], // Logro: excursionista en la cima
    ['https://assets.mixkit.co/videos/37008/37008-720.mp4','https://assets.mixkit.co/videos/37008/37008-360.mp4'], // Amigos al atardecer en la playa
    ['https://assets.mixkit.co/videos/36913/36913-720.mp4','https://assets.mixkit.co/videos/36913/36913-360.mp4']  // Amigos felices en la naturaleza
  ];
  var themes = document.querySelectorAll('#hv-themes li'), ti = 0, themeTimer;
  function setTheme(i){ themes.forEach(function(li,j){ li.classList.toggle('on', j === i); }); }
  function autoThemes(){ setTheme(ti); themeTimer = setInterval(function(){ ti = (ti + 1) % themes.length; setTheme(ti); }, 2600); }
  autoThemes();
  // Tema que acompaña a cada clip (índices de las etiquetas: 0 Felicidad, 1 Meditación, 2 Ejercicio, 3 Logros, 4 Conocer gente)
  var CLIP_THEME = [1, 2, 3, 4, 0];
  (function(){
    var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (!CLIPS.length || reduce) return;
    var vids = [document.getElementById('hv-a'), document.getElementById('hv-b')], cur = 0, idx = 0, fails = 0, started = false;
    function load(v, sources, k, done){
      if (k >= sources.length) return done(false);
      v.onerror = function(){ load(v, sources, k + 1, done); };
      v.oncanplay = function(){ v.oncanplay = v.onerror = null; done(true); };
      v.src = sources[k]; v.load();
    }
    function playNext(){
      var v = vids[cur], i = idx % CLIPS.length; idx++;
      var src = CLIPS[i]; if (typeof src === 'string') src = [src];
      load(v, src, 0, function(ok){
        if (!ok){ if (++fails >= CLIPS.length && !started) return; return playNext(); }
        started = true; fails = 0;
        var p = v.play(); if (p && p.catch) p.catch(function(){});
        v.classList.add('on'); vids[1 - cur].classList.remove('on'); vids[1 - cur].pause(); cur = 1 - cur;
        if (themeTimer){ clearInterval(themeTimer); themeTimer = null; }
        setTheme(CLIP_THEME[i] != null ? CLIP_THEME[i] : 0);
        var cut = setTimeout(playNext, 7000);
        v.onended = function(){ clearTimeout(cut); playNext(); };
      });
    }
    playNext();
  })();


  /* ---------- ICP: carrusel de programas ---------- */
  (function(){
    var r=document.getElementById('icx-rail'); if(!r) return;
    var pv=document.getElementById('icx-prev'), nx=document.getElementById('icx-next');
    function step(){ var c=r.querySelector('.icx-c'); return c ? c.getBoundingClientRect().width+16 : 300; }
    function upd(){ pv.disabled=r.scrollLeft<=4; nx.disabled=r.scrollLeft+r.clientWidth>=r.scrollWidth-4; }
    pv.addEventListener('click',function(){ r.scrollBy({left:-step()*(innerWidth<700?1:2),behavior:'smooth'}); });
    nx.addEventListener('click',function(){ r.scrollBy({left:step()*(innerWidth<700?1:2),behavior:'smooth'}); });
    r.addEventListener('scroll',upd,{passive:true}); window.addEventListener('resize',upd); setTimeout(upd,300);
    r.addEventListener('keydown',function(e){ if(e.key==='ArrowRight'){e.preventDefault();nx.click();} if(e.key==='ArrowLeft'){e.preventDefault();pv.click();} });
    document.addEventListener('click',function(){ setTimeout(upd,350); });
  })();

  /* ---------- Inspiración: filtros del catálogo ---------- */
  (function(){
    var chips=[].slice.call(document.querySelectorAll('.ins-chip')); if(!chips.length) return;
    chips.forEach(function(c){ c.addEventListener('click', function(){
      var f=c.getAttribute('data-ins');
      chips.forEach(function(x){ x.classList.toggle('on', x===c); });
      [].forEach.call(document.querySelectorAll('#ins-grid .ins'), function(a){ a.hidden = !(f==='todos' || a.getAttribute('data-cat')===f); });
    }); });
  })();

  /* ---------- Banner de apps: enlaces de las tiendas y QR ---------- */
  (function(){
    function storeUrls(site){
      site=site||{};
      var ios=String(site.appStoreUrl||'').trim(), and=String(site.playStoreUrl||'').trim();
      var a=document.getElementById('store-ios'), b=document.getElementById('store-android');
      if(a){ if(/^https:\/\//.test(ios)){ a.href=ios; a.target='_blank'; a.rel='noopener'; } }
      if(b){ if(/^https:\/\//.test(and)){ b.href=and; b.target='_blank'; b.rel='noopener'; } }
      [].forEach.call(document.querySelectorAll('.soc-a[data-soc]'), function(el){ var u=String(site[el.getAttribute('data-soc')+'Url']||'').trim(); if(/^https:\/\//.test(u)){ el.href=u; el.target='_blank'; el.rel='noopener'; } });
      var box=document.getElementById('apps-qr'); if(!box || !window.QRCode) return;
      box.innerHTML='';
      var url=/^https:\/\//.test(ios)?ios:(/^https:\/\//.test(and)?and:(location.origin+location.pathname.replace(/[^\/]*$/,'')+'app/'));
      try{ new QRCode(box,{text:url,width:104,height:104,correctLevel:QRCode.CorrectLevel.M}); }catch(e){}
    }
    window.tvStoreLinks=storeUrls;
    var sc=document.createElement('script'); sc.src='https://cdnjs.cloudflare.com/ajax/libs/qrcodejs/1.0.0/qrcode.min.js'; sc.async=true;
    sc.onload=function(){ storeUrls(window.__tvSite||null); };
    sc.onerror=function(){ var q=document.querySelector('.apps-qr'); if(q) q.hidden=true; };
    document.head.appendChild(sc);
  })();

  /* ---------- Barra de oferta: promoción fija de lanzamiento (sin cuenta atrás) ---------- */
  window.tvPromoSetEnd = function(){};

  /* ---------- Router ---------- */
  var views = {}; document.querySelectorAll('.view').forEach(function(v){ views[v.dataset.view] = v; });
  var ABOUT = ['proposito','historia','creencias','calidad'];
  function route(){
    var name = (location.hash || '').slice(1);
    if (!views[name]) name = 'inicio';
    Object.keys(views).forEach(function(k){ views[k].hidden = (k !== name); });
    document.querySelectorAll('.menu > a, .dd-panel a, .mobile a, .lg-nav a').forEach(function(a){
      if (a.getAttribute('href') === '#' + name) a.setAttribute('aria-current','page'); else a.removeAttribute('aria-current');
    });
    document.getElementById('dd-btn').classList.toggle('active', ABOUT.indexOf(name) > -1);
    closeMenus();
    window.scrollTo(0,0);
    try{ window.dispatchEvent(new CustomEvent('tv:route',{detail:name})); }catch(e){}
  }
  window.addEventListener('hashchange', route);

  /* ---------- Menus ---------- */
  var ddBtn = document.getElementById('dd-btn'), ddPanel = document.getElementById('dd-panel');
  var burger = document.getElementById('burger'), mobile = document.getElementById('mobile');
  var langBtn = document.getElementById('lang-btn'), langPanel = document.getElementById('lang-panel');
  /* Menús desplegables (estilo Apple): el panel nace de su botón y vuelve a él por el mismo camino,
     y se puede interrumpir en cualquier momento (si vuelves mientras se cierra, se reabre desde ahí).
     «Nosotros» se abre al pasar el ratón, con una espera mínima para no abrirse al cruzarlo;
     un clic lo deja fijo y otro lo cierra. El de idioma se abre con clic.
     Teclado: Enter o flecha abajo abren, las flechas recorren los enlaces y Escape cierra. */
  function tvPopover(btn, panel, hover){
    var wrap = btn.parentNode, state = 'closed', tOpen = 0, tClose = 0, tHide = 0;
    var mq = function(q){ try{ return window.matchMedia(q); }catch(e){ return {matches:false}; } };
    var canHover = mq('(hover: hover) and (pointer: fine)'), reduce = mq('(prefers-reduced-motion: reduce)');
    function clear(){ clearTimeout(tOpen); clearTimeout(tClose); clearTimeout(tHide); }
    function open(how){
      clear(); state = how;
      if(panel.hidden){
        panel.classList.remove('in'); panel.hidden = false;
        /* el movimiento sale del centro del botón */
        panel.style.setProperty('--pop-ox', Math.round(btn.offsetLeft + btn.offsetWidth/2 - panel.offsetLeft) + 'px');
        panel.style.setProperty('--pop-oy', Math.round(btn.offsetTop + btn.offsetHeight/2 - panel.offsetTop) + 'px');
        void panel.offsetWidth;
      }
      panel.classList.add('in');
      btn.setAttribute('aria-expanded', 'true');
    }
    function close(now){
      clear(); var was = state; state = 'closed';
      btn.setAttribute('aria-expanded', 'false');
      panel.classList.remove('in');
      if(now === true || reduce.matches) panel.hidden = true;
      else if(!panel.hidden) tHide = setTimeout(function(){ if(state === 'closed') panel.hidden = true; }, 220);
      return was;
    }
    btn.addEventListener('click', function(e){ e.stopPropagation(); if(state === 'pinned') close(); else open('pinned'); });
    if(hover){
      wrap.addEventListener('pointerenter', function(e){
        if(e.pointerType === 'touch' || !canHover.matches) return;
        clearTimeout(tClose);
        if(state !== 'closed') return;
        if(!panel.hidden){ open('hover'); return; }
        tOpen = setTimeout(function(){ open('hover'); }, 90);
      });
      wrap.addEventListener('pointerleave', function(e){
        if(e.pointerType === 'touch') return;
        clearTimeout(tOpen);
        if(state === 'hover') tClose = setTimeout(close, 200);
      });
    }
    function items(){ return [].slice.call(panel.querySelectorAll('a[href],button')); }
    btn.addEventListener('keydown', function(e){
      if(e.key !== 'ArrowDown') return;
      e.preventDefault(); open('pinned'); var it = items(); if(it[0]) it[0].focus();
    });
    panel.addEventListener('keydown', function(e){
      var it = items(), i = it.indexOf(document.activeElement); if(i < 0) return;
      var j = e.key === 'ArrowDown' ? (i + 1) % it.length : e.key === 'ArrowUp' ? (i - 1 + it.length) % it.length : e.key === 'Home' ? 0 : e.key === 'End' ? it.length - 1 : -1;
      if(j > -1){ e.preventDefault(); it[j].focus(); }
    });
    wrap.addEventListener('focusout', function(e){ if(state !== 'closed' && e.relatedTarget && !wrap.contains(e.relatedTarget)) close(); });
    document.addEventListener('click', function(e){ if(state !== 'closed' && !wrap.contains(e.target)) close(); });
    return {open: open, close: close, state: function(){ return state; }};
  }
  var dd = tvPopover(ddBtn, ddPanel, true), lg = tvPopover(langBtn, langPanel, false);
  window.tvMenus = {dd: dd, lang: lg};
  /* Menú de móvil: los submenús empiezan recogidos y se abren con su botón */
  var mAboutBtn = document.getElementById('m-about-btn'), mAbout = document.getElementById('m-about');
  function setSub(open){ if(!mAboutBtn) return; mAbout.hidden = !open; mAboutBtn.setAttribute('aria-expanded', String(open)); }
  if(mAboutBtn) mAboutBtn.addEventListener('click', function(){ setSub(mAbout.hidden); });
  function closeMenus(){ dd.close(true); lg.close(true); mobile.hidden = true; burger.setAttribute('aria-expanded','false'); setSub(false); }
  burger.addEventListener('click', function(){ var open = mobile.hidden; mobile.hidden = !open; burger.setAttribute('aria-expanded', String(open)); if(open){ setSub(false); mobile.scrollTop = 0; } });
  document.addEventListener('keydown', function(e){
    if(e.key !== 'Escape') return;
    var d = dd.close(), l = lg.close(), m = !mobile.hidden;
    mobile.hidden = true; burger.setAttribute('aria-expanded','false'); setSub(false);
    if(d !== 'closed') ddBtn.focus(); else if(l !== 'closed') langBtn.focus(); else if(m) burger.focus();
  });
  document.querySelectorAll('a[target="_blank"]').forEach(function(a){ a.addEventListener('click', closeMenus); });

  /* ---------- ICP example ---------- */
  var VALUES = [['Aceptar','Acceptance',4,3],['Respetar','Respect',8,2],['Agradecer','Gratitude',6,2],['Comprender','Understanding',5,1],['Apoyar','Support',6,1],['Valorar','Appreciation',4,1]];
  function renderRows(lang){
    var rows = document.getElementById('rows'); if (!rows) return; rows.innerHTML = ''; var sum = 0, max = 0;
    VALUES.forEach(function(v){
      sum += v[2]*v[3]; max += 10*v[3];
      var r = document.createElement('div'); r.className = 'row';
      r.innerHTML = '<span></span><span class="bar"><i style="width:'+(v[2]*10)+'%"></i></span><span class="v">'+v[2]+'</span>';
      r.firstChild.textContent = lang === 'en' ? v[1] : v[0]; rows.appendChild(r);
    });
    document.getElementById('score').firstChild.nodeValue = Math.round(sum/max*100);
  }

  /* ---------- i18n ---------- */
  var EN = {
    'pr.bf':'Launch offer','pr.off':'Up to 55% off','pr.end':'on every plan, during launch only','pr.trial':'10 days of Pro free, no card',
    'inc.f1':'days of program','inc.f2':'programs in 4 stages','inc.f3':'ICP every week',
    'inc.t':'All your personal growth, in one place.','inc.s':'300 days. 1% better every day.',
    'inc.l':'For the first time, all your personal growth in one place. A complete methodology that brings together learning, analysis, daily tasks, nutrition, exercise, sleep and community to help you transform your life.',
    'inc.1t':'Personal Growth Index','inc.1':'Access lessons, workshops and tools designed to help you know yourself better, discover your strengths, overcome your limits and develop your full potential.',
    'inc.2t':'Daily tasks','inc.2':'Practical challenges and exercises that help you bring what you learn into your life, assess your progress and measure your evolution in real time.',
    'inc.3t':'Inspiration','inc.3':'A methodology built on the teachings of great philosophers, thinkers and leaders in personal and spiritual growth. The best of each one, brought together in a single platform.',
    'ka.t':'days. 1% better every day.','ka.l':'Small daily changes can transform your life. Commit to yourself, discover your purpose and build, step by step, the person you have always wanted to be.','ka.c':'Your transformation starts today.',
    'hw.end':'Become the best version of yourself.','ft.s':'Become the version of yourself you always dreamed of.','hv.h':'Discover your purpose. Become the version of yourself you always <span class="hl">dreamed of.</span>','hv.1':'Beliefs','hv.2':'Purpose','hv.3':'Forgiveness','hv.4':'Emotions','hv.5':'Abundance',
    'nav.insp':'Inspiration','nav.mem':'Membership','nav.help':'Help','nav.login':'Log in','nav.cta':'Get started',
    'ab.3s':'How we see the world and our values','va.c2':'Our values',
    'hw.t':'How the app works','hw.1t':'Complete your ICP','hw.1':'Answer the questions of your Personal Growth Index.',
    'hw.2t':'Work on your areas','hw.2':'Start working on the different areas, wherever you like.',
    'hw.3t':'Take on challenges','hw.3':'Join daily, weekly and monthly challenges and build a new mindset.',
    'hw.4t':'Meet people like you','hw.4':'Lean on a community walking the same path.',
    'in.c':'Inspiration','in.h':'Ancient wisdom, <span class="hl">applied to your day</span>','in.l':'The great figures of personal growth, spiritual growth and abundance who inspire The Value.',
    'tk.1e':'4th century BC','tk.1':'Virtue is not something you have: it is built through daily practice.','tk.1b':'In The Value: one decision a day.',
    'tk.2e':'5th century BC','tk.2':'Knowing yourself is the beginning of all change.','tk.2b':'In The Value: the “Who you are” phase.',
    'tk.3e':'6th century BC','tk.3':'Respect and kindness hold relationships together.','tk.3b':'In The Value: values defined together with others.',
    'tk.4e':'2nd century','tk.4':'Self-mastery starts with your thoughts.','tk.4b':'In The Value: the Happiness foundation.',
    'tk.5e':'18th century','tk.5':'Do what is right on principle, not for convenience.','tk.5b':'In The Value: values with a price and a sacrifice.',
    'tk.6e':'20th century','tk.6':'Those who have a why to live can bear almost any how.','tk.6b':'In The Value: purpose as vision.',
    'tk.7e':'Modern thinker','tk.7':'Live guided by principles, not by urgencies.','tk.7b':'In The Value: habits tied to your values.',
    'tk.8e':'Modern thinker','tk.8':'Your values drive your decisions.','tk.8b':'In The Value: the ICP measures those values.',
    'tk.9e':'Modern thinker','tk.9':'Question the rules and values you inherited.','tk.9b':'In The Value: the “Your origin” phase.',
    'tk.10e':'Modern thinker','tk.10':'Human evolution shows in how we behave.','tk.10b':'In The Value: the awareness behaviours.',
    'fq.h':'Frequently asked questions','fq.l':'What people ask us most about the program and the app.',
    'fq.1q':'What is The Value?','fq.1':'A human evolution platform: a 300-day program, an app and a community to discover your purpose and measure your growth with the ICP.',
    'fq.2q':'How much time do I need each day?','fq.2':'We recommend at least 20 minutes a day. You set the times, effort and pace of your plan, and you can log your tasks from your phone or via WhatsApp.',
    'fq.3q':'What is the ICP?','fq.3':'The Personal Growth Index. You define your values, score them and watch them evolve week by week.',
    'fq.4q':'When can I start?','fq.4':'The app launches first as a closed beta. It will then open on iOS, Android and web.',
    'fq.5q':'What happens to my data?','fq.5':'Your personal, health and emotional data is yours. It is protected and never sold.',
    'ac.h':'Access opens with the beta','ac.l':'The The Value app is in closed beta. When access opens, you will be able to log in here with your account.','ac.cta':'I want to join the beta',
    'ex.1b':'The method and how the app works.','ex.7t':'The great thinkers','ex.7':'The idea we take from each one.','ex.8t':'Our story','ex.8':'It all began with one question.',
    'ab.6':'Values','ab.6s':'What we stand for, even when it costs us',
    'su.k':'How does it work?','su.t':'How The Value works',
    'su.1k':'On autopilot','su.1q':'Things are fine, but I feel I’m not living the life I wanted.','su.1':'We help you regain clarity about who you are and what you really want.',
    'su.2k':'Projects that never take off','su.2q':'I’ve tried several times and I don’t understand why it doesn’t work.','su.2':'We give you a structure to think and decide better.',
    'su.3k':'Lots of inspiration, little change','su.3q':'I read, watch videos and get motivated, but a week later nothing has changed.','su.3':'We turn inspiration into one daily decision and progress you can see.',
    'id.k':'Our idea','id.t':'One decision a day.','id.l':'All of The Value fits into this gesture. We don’t ask you to change your life overnight: each day, one decision that brings you closer to your best self.',
    'pm.k':'Our promise','pm.1t':'Every day you will know which decision to make.','pm.1':'Clear, concrete and designed for your phase.','pm.2t':'Every week you will see your ICP.','pm.2':'With your own data, no miracle promises.',
    'pm.full':'Every day you will know which decision to make. Every week you will see your ICP with your own data.',
    'cp.k':'Why The Value','cp.t':'We are not a habit app or a content library','cp.l':'We are a platform that connects purpose, awareness, growth, action and evolution.',
    'cp.h1':'Alternative','cp.h2':'What it offers','cp.h3':'Where it falls short',
    'cp.1a':'Course platforms','cp.1b':'Libraries of programs with experts.','cp.1c':'Lots of content, no single path that measures your progress.','cp.1d':'One 300-day path with the ICP.',
    'cp.2a':'Habit apps','cp.2b':'Streaks and reminders.','cp.2c':'Loose habits, without asking who you are or why.','cp.2d':'Habits tied to your purpose and values.',
    'cp.3a':'Meditation and wellbeing','cp.3b':'Calm and rest.','cp.3c':'They care for how you feel, not where you are going.','cp.3d':'Mind, body and purpose together.',
    'cp.4a':'Personal coaching','cp.4b':'Tailored guidance.','cp.4c':'Expensive and hard to sustain for 300 days.','cp.4d':'A guided method at subscription price.',
    'va.c':'About us · Values','va.h':'Values that <span class="hl">cost us something</span>','va.l':'A value that never makes you give anything up is just an aspiration. These are ours, and what we are willing to pay to keep them.',
    'v.rule':'How we live it','v.price':'What we give up',
    'v.1t':'Truth','v.1p':'The truth, not your truth.','v.1r':'We only say what we can prove.','v.1c':'Miracle promises, even if they sell more.',
    'v.2t':'Congruence','v.2p':'Saying, thinking and doing go together.','v.2r':'The team uses the same method it offers.','v.2c':'Launching fast: nothing ships without being tested in-house.',
    'v.3t':'Consistency','v.3p':'One decision a day beats one great day.','v.3r':'We design for streaks, not binges.','v.3c':'Addictive features that do not create growth.',
    'v.4t':'Measurement','v.4p':'What is defined can be measured.','v.4r':'Every module has an indicator the user can see.','v.4c':'“You’ll feel better” without data to back it.',
    'v.5t':'Contribution','v.5p':'Growing includes giving to others.','v.5r':'The community shares what it learns.','v.5c':'An unattended community: we moderate it, even when it costs.',
    'an.pill':'NEW','an.t':'The Value is coming in closed beta · 300 days to become your best self',
    'nav.0':'Home','nav.1':'Program','nav.2':'Method','nav.4':'The app','nav.5':'Membership','nav.about':'About us',
    'ab.1':'Purpose','ab.1s':'Why we exist, mission and vision','ab.2':'Story','ab.2s':'How The Value began','ab.3':'Beliefs','ab.3s':'How we see the world and our values','ab.4':'Quality policy','ab.4s':'What we commit to deliver','ab.5':'VDN Group ↗',
    'hero.sub':'Your life. Your purpose. Your evolution. A structured 300-day program to discover your purpose, develop your potential and transform the way you live.',
    'hero.cta1':'Start your day 1','hero.cta2':'See the program','f.1':'days','f.2':'phases','f.3':'daily decision','f.4':'your growth, measured',
    'pv.ipc':'Your ICP · example','pv.day':'Your journey · example','pv.dt':'Today’s decision','pv.d':'Define in your own words what “acceptance” means.','pv.streak':'Weekly streak','pv.of':'of 7','ins':'Inspired by',
    'inc.k':'What’s included','inc.1t':'A complete method','inc.1':'Origin, product and vision: understand who you are, where you come from and where you are going.',
    'inc.2t':'Your ICP, always visible','inc.2':'The Personal Growth Index turns your values into a number you watch rise.','inc.3t':'One decision a day','inc.3':'Tasks, habits and challenges designed so you keep moving.',
    'inc.4t':'Body, mind and journal','inc.4':'Nutrition, exercise, sleep and a journal analysed by AI.','inc.5t':'The Value Community','inc.5':'People walking the same 300 days as you.',
    'ex.k':'Explore The Value','ex.t':'Everything you need to evolve','go':'Learn more →',
    'ex.1t':'Five phases, 300 days','ex.1':'The full journey, week by week.','ex.2t':'Your life on a timeline','ex.2':'Origin, product, vision and three foundations.',
    'ex.3t':'Your growth, measured','ex.3':'Define, score, weigh and evolve.','ex.4t':'Six cores','ex.4':'Tasks, journal, body, AI, XP and community.',
    'ex.5t':'Our purpose','ex.5':'Why we exist, mission and vision.','ex.6t':'Join the beta','ex.6':'One membership with the whole program.',
    'pr.k':'The The Value transformation program','pr.l':'About 43 weeks in five phases. Each phase works on one part of the method and each day asks for a single decision.',
    'c.1p':'Phase 1','c.1t':'Who you are','c.1m':'Weeks 1–4','c.1':'Your product profile: body, abilities, values and emotions.',
    'c.2p':'Phase 2','c.2t':'Your words','c.2m':'Weeks 5–12','c.2':'You define your values and get your first ICP.',
    'c.3p':'Phase 3','c.3t':'Your origin','c.3m':'Weeks 13–22','c.3':'The map of your life, your beliefs and forgiveness.',
    'c.4p':'Phase 4','c.4t':'Lessons','c.4m':'Weeks 23–34','c.4':'Personal rules linked to your values.',
    'c.5p':'Phase 5','c.5t':'Your vision','c.5m':'Weeks 35–43','c.5':'Your purpose: experiences, growth and contribution.',
    'd.t':'Every day','d.1':'Tasks and habits','d.2':'Body: nutrition, exercise and sleep','d.3':'Journal','d.4':'XP and streak','prev':'Previous','nxt':'Next',
    'm.k':'The The Value methodology','m.t':'Your life on a timeline','m.l':'Strategy means knowing who you are, why you are that way, where you want to go and what you still need.',
    'm.past':'Past','m.o':'Origin','m.o1':'Beliefs','m.o2':'Lessons and forgiveness','m.o3':'The map of your life','m.on':'You understand why you act as you do and let go of what no longer serves you.',
    'm.pres':'Present','m.p':'Product','m.p1':'Body','m.p2':'Abilities','m.p3':'Values','m.p4':'Emotions','m.pn':'You tell apart what is generic, what is distinctive and what makes you unique.',
    'm.fut':'Future','m.v':'Vision','m.v0':'Your purpose','m.v1':'Experiences','m.v2':'Growth','m.v3':'Contribution','m.vn':'What makes you happy, who you want to become and what you want to give.',
    'b.1t':'Happiness','b.1':'Your mindset and your thoughts.','b.2t':'Innovation','b.2':'What do I need to learn to live the experiences I want?','b.3t':'Communication','b.3':'Learning to communicate with myself and with others.',
    'i.k':'ICP · Personal Growth Index','i.t':'Your growth, turned into a number','i.l':'Important words mean different things to each person. The ICP defines them first, then measures them.',
    's.1t':'Define','s.1':'What each value means to you: acceptance, respect, gratitude…','s.2t':'Score','s.2':'From 1 to 10, how much you live each one today.',
    's.3t':'Weigh','s.3':'Not all values weigh the same: you decide which matter most.','s.4t':'Evolve','s.4':'Daily tasks work on the gap and your ICP updates.',
    'i.tag':'Illustrative example','i.fine':'Example scores out of 10. The ICP is the weighted sum shown as a percentage.',
    'a.k':'The The Value app','a.t':'Your whole process in one place','a.l':'Start wherever you like. As you progress you will have daily, weekly and monthly challenges to complete. The goal: a journey of self-discovery built on the teachings of the best in the field.',
    'k.1t':'Tasks and habits','k.1':'Daily commitments in cycles, with streaks and consistency challenges.','k.2t':'Multichannel journal','k.2':'Write from your phone, the web or WhatsApp.',
    'k.3t':'Body in 3 levels','k.3':'Nutrition, exercise and sleep at basic, medium or advanced level.','k.4t':'AI analysis','k.4':'A mirror that spots patterns in your answers and habits.',
    'k.5t':'XP and badges','k.5':'Levels, challenges and points that make your progress visible.','k.6t':'The Value Community','k.6':'Share reflections and complete the 300 days together.',
    'mb.k':'The Value Membership','mb.t':'One membership. The whole program.','mb.l':'Full access to the 300 days, the app and the community.',
    'mb.n':'Full membership','mb.tag':'Planned price','mb.per':'/ month','mb.1':'Full 300-day program in 5 phases','mb.2':'Your ICP updated with every step','mb.3':'Personal AI analysis of your journal','mb.4':'Body module: nutrition, exercise and sleep','mb.5':'Community and group challenges',
    'mb.cta':'Join the beta','mb.note':'Indicative price from the business plan. Confirmed at launch.',
    'po.c':'About us · Purpose','po.h':'Why <span class="hl">The Value</span> exists','po.l':'Our purpose explains why we deserve to exist. The mission says what we do today. The vision, the future we want to build.',
    'po.k':'Our purpose','po.s':'We exist so that no one has to live without knowing who they are, why they are that way or where they are going.',
    'po.1t':'Why we exist','po.1':'Most of us were never taught to think about ourselves. That is why so many people feel they are not achieving what they hoped for.',
    'po.2t':'Who it is for','po.2':'For anyone who wants to stop improvising their life and start leading it.','po.3t':'What we contribute','po.3':'We turn the wisdom of great thinkers into a practical, daily structure.',
    'po.4t':'What it changes','po.4':'From confusion to a purposeful, conscious and measurable life.','po.5t':'Our superpower','po.5':'The ICP method: defining the words that matter and measuring what used to be only felt.',
    'mi.k':'Mission','mi.s':'We help people who want to evolve discover their purpose and develop their potential through a 300-day program, based on the ICP method (Personal Growth Index), that shows their growth every day.',
    'mi.1t':'What we do','mi.1':'We guide a personal transformation process.','mi.2t':'For whom','mi.2':'People who want to evolve.','mi.3t':'How','mi.3':'Daily tasks, journal, body and AI.','mi.4t':'With what value','mi.4':'Growth you can see and measure.',
    'vi.k':'Vision','vi.s':'We want personal growth to stop depending on one day of motivation and become a measurable process for millions of people.',
    'vi.1t':'Today','vi.1':'Short-lived motivation and generic advice.','vi.2t':'Tomorrow','vi.2':'An original, measurable, daily method.','vi.3t':'Where','vi.3':'Spain, Mexico, Colombia and the Hispanic US.',
    'hi.c':'About us · Story','hi.h':'It all began with one question: <span class="hl">who are you?</span>','hi.l':'This is not the story of a company. It is the story of a problem almost all of us share.',
    'hi.k':'You are the hero','hi.a':'The Value is not the hero of this story. It is the guide. The hero is every person who decides to know themselves and change.',
    'ch.1k':'The situation','ch.1t':'Businesses that missed their goals','ch.1':'Studying companies that kept missing their targets, our founder always found the same cause: the people leading them had no strategic structure for thinking.',
    'ch.2k':'The conflict','ch.2t':'Nobody could say who they were','ch.2':'Every consulting job started by asking managers who they were, what made them different and where they were heading. Almost all of them struggled to answer.','ch.2q':'“You came to analyse the business and this feels like a personal interview.”',
    'ch.3k':'The turning point','ch.3t':'“I was never taught to think”','ch.3':'He himself had tried several times to build sustainable businesses without success. Looking closely, he reached an uncomfortable conclusion: the problem was not the business, it was the way of thinking.',
    'ch.4k':'The decision','ch.4t':'Years of research turned into a method','ch.4':'He combined what the great philosophers teach with simple, logical rules: simplify who you are, learn to think, define your words and understand your lessons. That is how the ICP was born.',
    'ch.5k':'The transformation','ch.5t':'A method that fits into a day','ch.5':'The Value turns that method into 300 days of small, measurable decisions, so anyone can walk the same path.',
    'mo.k':'What we want you to remember','mo.s':'No one taught us to think about who we are. We built a method to learn it, one decision a day.',
    'cr.c':'About us · Beliefs','cr.h':'What we believe about <span class="hl">personal growth</span>','cr.l':'Our values say how we act. Our beliefs say how we think the world should work.','rej':'We reject',
    'be.1t':'Thinking can be learned.','be.1':'With a clear structure, anyone can understand who they are and decide better.','be.1n':'“That’s just how I am” as a fate that cannot change.',
    'be.2t':'Growth can be measured.','be.2':'What gets measured can improve. Your evolution deserves a number that makes it visible.','be.2n':'Motivation that lasts a day and leaves no trace.',
    'be.3t':'Important words must be defined.','be.3':'Love, acceptance and respect mean different things to each person. Agreeing on them changes relationships.','be.3n':'Talking about values without knowing what they mean.',
    'be.4t':'Everything that happens brings a lesson.','be.4':'The past is understood, forgiven and turned into a rule for living better.','be.4n':'Living stuck in the past or in the role of the victim.',
    'be.5t':'The truth, not your truth.','be.5':'Communicating with yourself and others starts with telling the truth and backing it with facts.','be.5n':'Made-to-measure truths that only prove us right.',
    'ma.k':'Manifesto','ma.1':'<b>We know that</b> most people never learned to think about themselves.','ma.2':'<b>We believe in</b> growth that is defined, measured and lived every day.',
    'ma.3':'<b>We want to live in a world where</b> every person knows who they are and where they are going.','ma.4':'<b>We will show the world</b> that 300 small decisions can change a life.',
    'qa.c':'About us · Quality policy','qa.h':'What we commit to <span class="hl">deliver, always</span>','qa.l':'Quality is not a vague promise. It is a commitment that is measured, verified and corrected when it fails.',
    'qa.1k':'Measurable commitment','qa.1t':'You will always know how you are doing','qa.1':'Every day you get one clear decision and every week you see your ICP updated with your own data.',
    'qa.2k':'Non-negotiable standard','qa.2t':'Your data is yours','qa.2':'Your personal, health and emotional information is protected and never sold.',
    'qa.3k':'Power to stop','qa.3t':'Growth before engagement','qa.3':'If a feature does not help real growth, we stop it, even if it increases app usage.',
    'qa.4k':'Verification','qa.4t':'We check it with data','qa.4':'We measure consistency, ICP progress and satisfaction, and review them every quarter.',
    'qa.5k':'Handling failure','qa.5t':'If we fail, we say so','qa.5':'We acknowledge the mistake, explain what happened and fix it by a set date.',
    'qa.6k':'Continuous improvement','qa.6t':'The method evolves with you','qa.6':'What we learn from the community improves the program in every version.',
    'fi.l':'Your day 1 starts with one decision. The The Value app launches first as a closed beta.','fi.cta':'I want to start',
    'ft.11':'The 5 phases','ft.3':'Group','ft.g':'A VDN Group brand',
    'hv.s':'A 300-day program to get to know yourself, change the way you think and measure your growth with your own data.','hv.c1':'Get started','hv.c2':'How it works','hv.t1':'days of Pro free, no card needed','hv.t2':'15-day guarantee','hv.t3':'Secure payment with Stripe or PayPal','cu.t':'1% a day goes unnoticed. In 300 days, it changes everything.','cu.l':'This is how what you repeat grows. Getting 1% better every day leaves you 19.8 times above your starting point on day 300. The Value is built so every day adds up.','cu.day':'Day','cu.up':'getting 1% better a day','cu.dn':'getting 1% worse a day','cu.sl':'Choose a day','cu.n':'A mathematical illustration of compound growth: 1.01 to the power of 300 is 19.8. It is not a promise of results: it shows why small decisions matter.','pa.day':'Day','pa.of':'of 300','pa.t':'Your 300-day program','pa.l':'Lessons, daily tasks, your ICP every week and the community.','hq.t':'Frequently asked questions','hq.l':'What to know before you start.','hq.more':'See all questions','hq.1q':'What is the difference between the Complete and Monthly plans?','hq.1':'None in content: both give you the complete 300-day program with everything included. Only the payment changes: Complete is a single lifetime payment; Monthly is billed every month.','hq.2q':'Can I try it before paying?','hq.2a':'Yes. You start with','hq.2b':'days of Pro free','hq.2c':', no card needed.','hq.3q':'What if it is not for me?','hq.3':'You have a 15-day guarantee: if the program is not for you, we refund 100% of what you paid. Just ask by email.','hq.4q':'Can I cancel the monthly plan?','hq.4':'Yes, whenever you want, from your account.','hq.5q':'How can I pay?','hq.5':'By card, Apple Pay or Google Pay through Stripe, or with your PayPal account. You get the invoice by email.','fc.t':'Your day 1 starts with one decision.','fc.l':'300 days to get to know yourself, change the way you think and see your progress with your own data.','fc.c':'Get started','fc.c2':'See the app'
  };
  var ES = {}, ESH = {};
  document.querySelectorAll('[data-i18n]').forEach(function(el){ if (!(el.dataset.i18n in ES)) ES[el.dataset.i18n] = el.textContent; });
  document.querySelectorAll('[data-i18n-html]').forEach(function(el){ ESH[el.dataset.i18nHtml] = el.innerHTML; });
  function setLang(lang){
    var en = lang === 'en';
    document.querySelectorAll('[data-i18n]').forEach(function(el){ var t = (en ? EN : ES)[el.dataset.i18n]; if (t != null) el.textContent = t; });
    document.querySelectorAll('[data-i18n-html]').forEach(function(el){ var k = el.dataset.i18nHtml; el.innerHTML = en ? EN[k] : ESH[k]; });
    document.documentElement.lang = lang;
    document.getElementById('lang-es').setAttribute('aria-pressed', String(!en));
    document.getElementById('lang-en').setAttribute('aria-pressed', String(en));
    renderRows(lang);
    document.getElementById('lang-cur').textContent = en ? 'EN' : 'ES';
    lg.close();
    try { localStorage.setItem('by-lang', lang); } catch(e){}
    try{ window.dispatchEvent(new CustomEvent('tv:lang',{detail:lang})); }catch(e){}
  }
  /* Cambio de idioma: una precarga breve tapa el cambio de textos y que la historia del inicio se rehaga */
  var langBusy = false;
  function switchLang(lang){
    var html = document.documentElement;
    if(langBusy) return;
    if(html.lang === lang){ lg.close(); return; }
    langBusy = true; lg.close(true); closeMenus();
    var en = lang === 'en', reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
    var ov = document.createElement('div');
    ov.className = 'tv-langov'; ov.setAttribute('role', 'status'); ov.setAttribute('aria-live', 'polite');
    ov.innerHTML = '<div class="tv-langov-in"><span class="tv-langov-mark" aria-hidden="true"><i></i><i></i><i></i><i></i></span>' +
      '<b>' + (en ? 'Changing language' : 'Cambiando idioma') + '</b><small>' + (en ? 'English' : 'Español') + '</small></div>';
    document.body.appendChild(ov);
    void ov.offsetWidth; ov.classList.add('in');
    var t0 = performance.now();
    setTimeout(function(){
      var story = html.classList.contains('tv3d-home') && html.classList.contains('tv3d-on'), done = false;
      function hide(){
        if(done) return; done = true;
        var wait = Math.max(0, 700 - (performance.now() - t0));
        setTimeout(function(){
          ov.classList.remove('in');
          setTimeout(function(){ ov.remove(); langBusy = false; }, reduce ? 0 : 420);
        }, wait);
      }
      if(story){ addEventListener('tv3d:ready', function(){ setTimeout(hide, 250); }, {once:true}); setTimeout(hide, 3000); }
      setLang(lang);
      if(!story) requestAnimationFrame(function(){ requestAnimationFrame(hide); });
    }, reduce ? 0 : 240);
  }
  document.getElementById('lang-es').addEventListener('click', function(){ switchLang('es'); });
  document.getElementById('lang-en').addEventListener('click', function(){ switchLang('en'); });
  var saved = 'es'; try { saved = localStorage.getItem('by-lang') || 'es'; } catch(e){}
  setLang(saved);
  route();
})();
