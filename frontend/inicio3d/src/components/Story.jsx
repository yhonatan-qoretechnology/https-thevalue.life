import React, { useEffect, useMemo, useRef, useState } from 'react';
import { gsap } from 'gsap';
import { CHAPTERS, STORY_VH, TONES, LEVEL_TONES } from '../config/chapters.js';
import { BASE } from '../config/states.js';
import { MOTION } from '../config/motion.js';
import { buildMaster } from '../config/choreography.js';
import StageScene, { webglAvailable } from '../three/Scene.js';
import { startScroll, stopScroll, scrollToY, pauseScroll } from '../lib/scroll.js';
import { chime } from '../lib/audio.js';
import { clamp, homeVisible, trialDays } from '../lib/util.js';
import { Title, Phone, FallbackMark } from './parts.jsx';

/* Escenario persistente de la historia (100 % del ancho y del alto) con sus capas:
   1 fondo atmosférico · 2 WebGL · 3 partículas (en la escena) · 4 textos · 5 interfaces.
   La navegación fija (6) es la de la web; el raíl de capítulos (7) lo arma inicio-geode.js;
   el preloader (8) vive en App. */
export default function Story({ content: T, reduce, onSceneReady, active, ready }) {
  const root = useRef(null), canvas = useRef(null), atmo = useRef(null), fb = useRef(null), videoSlot = useRef(null), num = useRef(null), dayRef = useRef(null);
  const S = useRef({ ...BASE }).current;
  const scene = useRef(null);
  const [webgl] = useState(() => webglAvailable());
  const [chapter, setChapter] = useState(0);
  const [level, setLevel] = useState(1);
  const [picked, setPicked] = useState(false);
  const [scene5, setScene5] = useState(0);
  const [screen8, setScreen8] = useState(0);
  const holdBtn = useRef(null), holdV = useRef(0);
  const setHold = (v) => { holdV.current = v; holdBtn.current && holdBtn.current.style.setProperty('--h', v.toFixed(3)); };
  const live = useRef({ chapter: 0, level: 1, picked: false, p: 0, q: 0 });
  /* Capas del fondo que se mueven con el scroll, cada una a su velocidad */
  const bg = useRef({});
  const hills = useMemo(() => [hillPath(3, 150, 46), hillPath(5, 214, 34), hillPath(7, 276, 22)], []);
  const small = typeof window !== 'undefined' && window.innerWidth < 901;
  const days = trialDays();

  /* El video de la portada (lo maneja la web) se mueve a la capa del fondo */
  useEffect(() => {
    const v = document.getElementById('tv3d-video');
    if (v && videoSlot.current) videoSlot.current.appendChild(v);
  }, []);

  /* Escena 3D: una sola, persistente; se pausa fuera del inicio */
  useEffect(() => {
    if (!webgl) { onSceneReady && onSceneReady(false); return; }
    let sc;
    try { sc = new StageScene(canvas.current, { small, reduce }); }
    catch (e) { onSceneReady && onSceneReady(false); return; }
    scene.current = sc;
    const fit = () => { if (!canvas.current || !canvas.current.parentElement) return; const r = canvas.current.parentElement.getBoundingClientRect(); sc.resize(r.width, r.height); };
    fit();
    const ro = new ResizeObserver(fit); ro.observe(canvas.current.parentElement);
    onSceneReady && onSceneReady(true);
    return () => { ro.disconnect(); sc.dispose(); scene.current = null; };
  }, [webgl]);

  /* Un solo ciclo: el ticker de GSAP mueve Lenis, la línea de tiempo y el render */
  useEffect(() => {
    if (!active) return;
    let last = performance.now();
    const onTick = () => {
      const now = performance.now(), dt = Math.min(0.05, (now - last) / 1000); last = now;
      if (!root.current) return;
      const r = root.current.getBoundingClientRect();
      if (r.bottom < 0 || r.top > innerHeight) return;            // fuera de pantalla: no se dibuja
      /* Avance suavizado de la historia → fondo en movimiento */
      const L = live.current;
      L.q += (L.p - L.q) * Math.min(1, dt * 5);
      if (!reduce) moveBackground(L.q);
      if (scene.current) scene.current.setScroll(L.q);
      if (scene.current) scene.current.update(S, dt, live.current.chapter === 3);
      else if (fb.current) {
        const m = innerWidth < 901;
        fb.current.style.transform = 'translate(-50%,-50%) translate(' + (S.x * (m ? 6 : 9)) + 'vw,' + (-S.y * (m ? 4 : 7) + (m ? -14 : 0)) + 'vh) scale(' + (S.s * (1 + S.z * 0.06)) + ') rotate(' + (S.ry * 10) + 'deg)';
        fb.current.style.setProperty('--open', S.open); fb.current.style.setProperty('--scatter', S.scatter);
      }
    };
    gsap.ticker.add(onTick);
    return () => gsap.ticker.remove(onTick);
  }, [active]);

  /* Cursor: el objeto responde con suavidad */
  useEffect(() => {
    if (reduce) return;
    const mv = (e) => { if (e.pointerType === 'touch') return; scene.current && scene.current.setPointer((e.clientX / innerWidth) * 2 - 1, (e.clientY / innerHeight) * 2 - 1); };
    addEventListener('pointermove', mv, { passive: true });
    return () => removeEventListener('pointermove', mv);
  }, [reduce]);

  /* Programa elegido → objeto y fondo */
  useEffect(() => {
    live.current.level = level;
    scene.current && scene.current.setLevel(level);
    const t = LEVEL_TONES[T.personal.states[level].id];
    if (atmo.current) gsap.to(atmo.current, { '--l1': t[0], '--l2': t[1], '--lg': t[2], duration: 0.6, ease: 'power2.out' });
  }, [level]);

  /* Línea de tiempo maestra (se destruye al salir del inicio) */
  useEffect(() => {
    if (!active) return;
    startScroll(reduce);
    if (!readyRef.current) pauseScroll(true);
    const mm = gsap.matchMedia();
    mm.add({ desktop: '(min-width: 901px)', mobile: '(max-width: 900px)', reduce: '(prefers-reduced-motion: reduce)' }, (ctx) => {
      const kill = buildMaster({ root: root.current, S, atmo: atmo.current, conds: ctx.conditions, onProgress, intro: !introDone.current,
        onIntro: (run) => { if (readyRef.current) run(); else pendingIntro.current = run; } });
      introDone.current = true;
      return kill;
    });
    requestAnimationFrame(() => window.dispatchEvent(new CustomEvent('tv3d:ready')));
    return () => { mm.revert(); stopScroll(); };
  }, [active, T]);

  /* Cielo, luces, sol, colinas y polvo: se desplazan y giran a distintas velocidades */
  function moveBackground(q) {
    const b = bg.current, w = innerWidth, m = w < 901;
    const arc = Math.sin(q * Math.PI);
    if (b.video) { const h = clamp(q / 0.1, 0, 1); b.video.style.transform = 'translate3d(0,' + (-h * 5) + 'vh,0) scale(' + (1.04 + h * 0.14) + ')'; }
    if (b.g1) b.g1.style.transform = 'translate3d(' + (-q * 46) + 'vw,' + (q * 62 - arc * 10) + 'vh,0) scale(' + (1 + Math.sin(q * 9.4) * 0.14) + ')';
    if (b.g2) b.g2.style.transform = 'translate3d(' + (q * 52) + 'vw,' + (-q * 58) + 'vh,0) scale(' + (1 + Math.cos(q * 7.8) * 0.16) + ')';
    if (b.sun) b.sun.style.transform = 'translate3d(' + (78 - q * 64) + 'vw,' + (74 - arc * (m ? 46 : 58)) + 'vh,0) rotate(' + (q * 220) + 'deg)';
    if (b.dust) b.dust.style.transform = 'translate3d(0,' + (-q * 38) + '%,0) rotate(' + (q * 34) + 'deg)';
    if (b.hills) {
      const lift = (1 - clamp(q / 0.09, 0, 1)) * 26;            // suben al dejar la portada
      [0.9, 1.6, 2.6].forEach((sp, i) => {
        const el = b['h' + i]; if (!el) return;
        const x = -((q * sp * 100) % 50);                         // banda doble: el bucle no se nota
        const y = lift * (1 + i * 0.4) + Math.sin(q * Math.PI * (3 + i) + i) * (6 + i * 5);
        el.style.transform = 'translate3d(' + x + '%,' + y + 'vh,0)';
      });
    }
  }

  function onProgress(p) {
    live.current.p = clamp(p / 100, 0, 1);
    /* Capítulo activo: interacción solo en el que se ve */
    let c = 0; CHAPTERS.forEach((ch, i) => { if (p >= ch.from - 0.6) c = i; });
    if (c !== live.current.chapter) { live.current.chapter = c; setChapter(c); chime(c); }
    document.documentElement.classList.toggle('g-inhero', p < 7.6);

    /* Tu programa: avanza solo con el scroll hasta que eliges uno */
    if (!live.current.picked && p > 30 && p < 42) {
      const i = clamp(Math.floor((p - 31.5) / 3), 0, 2);
      if (i !== live.current.level) setLevel(i);
    }
    if (p < 29 || p > 43) { if (live.current.picked) { live.current.picked = false; setPicked(false); } }

    /* La app: tres subescenas */
    setScene5(clamp(Math.floor((p - 44.5) / ((62.5 - 44.5) / 3)), 0, 2));
    /* Cuerpo y mente: cuatro pantallas */
    setScreen8(clamp(Math.floor((p - 84.5) / 1.6), 0, 3));

    /* Un 1 % al día: el número crece día a día */
    const k = clamp((p - 75.4) / 5.4, 0, 1), day = Math.max(1, Math.round(1 + k * 299));
    const val = Math.pow(1.01, day);
    if (num.current) num.current.textContent = (T.lang === 'en' ? val.toFixed(2) : val.toFixed(2).replace('.', ','));
    if (dayRef.current) dayRef.current.textContent = day;
  }

  /* Mantener pulsado para abrir: lleva al mismo punto que el scroll */
  const holdTw = useRef(null), introDone = useRef(false), pendingIntro = useRef(null), readyRef = useRef(ready);
  /* La portada entra cuando termina el preloader */
  useEffect(() => {
    readyRef.current = ready;
    if (ready) pauseScroll(false);
    if (ready && pendingIntro.current) { const run = pendingIntro.current; pendingIntro.current = null; run(); }
  }, [ready]);
  function openTarget() {
    const el = root.current.querySelector('.tv3d-story');
    const top = el.getBoundingClientRect().top + scrollY;
    return top + (el.offsetHeight - innerHeight) * MOTION.openAt;
  }
  function holdStart(e) {
    if (e && e.button > 0) return;
    const o = { v: holdV.current };
    holdTw.current && holdTw.current.kill();
    holdTw.current = gsap.to(o, { v: 1, duration: MOTION.holdSeconds * (1 - holdV.current), ease: 'none', onUpdate: () => setHold(o.v), onComplete: () => { scrollToY(openTarget(), { duration: 2 }); gsap.to(o, { v: 0, duration: 0.6, delay: 0.8, onUpdate: () => setHold(o.v) }); } });
  }
  function holdEnd() {
    if (!holdTw.current) return;
    holdTw.current.kill();
    const o = { v: holdV.current };
    if (o.v < 1) holdTw.current = gsap.to(o, { v: 0, duration: 0.35, ease: 'power2.out', onUpdate: () => setHold(o.v) });
  }

  function pick(i) { live.current.picked = true; setPicked(true); setLevel(i); }

  const vh = small ? STORY_VH.mobile : STORY_VH.desktop;
  const night = TONES.night;
  const atmoStyle = { '--a1': night[0], '--a2': night[1], '--gl': night[2], '--night': 1, '--video': 1, '--lv': 0, '--stat': 0, '--l1': LEVEL_TONES.intermedio[0], '--l2': LEVEL_TONES.intermedio[1], '--lg': LEVEL_TONES.intermedio[2] };
  const isLive = (i) => (chapter === i ? ' is-live' : '');
  const curvePath = useMemo(() => { let d = ''; for (let i = 0; i <= 60; i++) { const x = i / 60 * 1000, y = 300 - (Math.pow(1.01, i * 5) - 1) / 18.79 * 290; d += (i ? 'L' : 'M') + x.toFixed(1) + ' ' + y.toFixed(1); } return d; }, []);

  return (
    <div className={'tv3d' + (webgl ? '' : ' no-webgl') + (reduce ? ' is-reduced' : '')} ref={root} style={{ '--story-h': vh + 'vh' }}>
      <section className="tv3d-story" aria-label={T.chapters[0]}>
        {CHAPTERS.map((c, i) => (
          <i key={c.id} className="tv3d-anchor" id={'tv3d-' + c.id} data-ch={T.chapters[i]} data-tone={i === 0 ? 'night' : (i % 2 ? 'dusk' : 'dawn')} style={{ top: (c.from / 100 * (vh - 100) / vh * 100) + '%' }} aria-hidden="true" />
        ))}
        <div className="tv3d-stage">
          {/* Capa 1 · fondo atmosférico */}
          <div className="tv3d-atmo" ref={atmo} style={atmoStyle} aria-hidden="true">
            <div className="tv3d-video" ref={(e) => { videoSlot.current = e; bg.current.video = e; }} />
            <div className="tv3d-night" />
            <div className="tv3d-lvbg" />
            <div className="tv3d-glow" ref={(e) => (bg.current.g1 = e)} /><div className="tv3d-glow b" ref={(e) => (bg.current.g2 = e)} />
            <div className="tv3d-sun" ref={(e) => (bg.current.sun = e)}><i /></div>
            <div className="tv3d-dust" ref={(e) => (bg.current.dust = e)} />
            <div className="tv3d-hills" ref={(e) => (bg.current.hills = e)}>
              {hills.map((d, i) => (
                <svg key={i} className={'h' + i} ref={(e) => (bg.current['h' + i] = e)} viewBox="0 0 2880 360" preserveAspectRatio="none"><path d={d} /></svg>
              ))}
            </div>
            <div className="tv3d-grain" />
          </div>

          {/* Capas 2 y 3 · escena 3D con partículas */}
          {webgl ? <canvas className="tv3d-canvas" ref={canvas} aria-hidden="true" /> : <FallbackMark ref={fb} label={T.fallbackObject} />}

          {/* Capa 4 · textos (HTML real) */}
          <div className="tv3d-text">
            <div data-c="hero" className={'tv3d-ch pos-bl c-hero' + isLive(0)}>
              <Title as="h1" parts={T.hero.title} className="tv3d-d" />
              <p className="tv3d-p tv3d-in">{T.hero.text}</p>
              <div className="tv3d-acts tv3d-ui-in">
                <a className="tv3d-btn main" href={T.hero.cta.href}>{T.hero.cta.label}</a>
                {days > 0 && <span className="tv3d-trial" data-trial-only><span data-trial-days>{days}</span> {T.hero.trial[0]}</span>}
              </div>
            </div>

            <div data-c="problem" className={'tv3d-ch pos-ml' + isLive(1)}>
              <span className="tv3d-k">{T.problem.kicker}</span>
              <Title parts={T.problem.title} className="tv3d-h" />
              <p className="tv3d-p tv3d-in">{T.problem.text}</p>
            </div>

            <div data-c="solution" className={'tv3d-ch pos-tl' + isLive(2)}>
              <span className="tv3d-k">{T.solution.kicker}</span>
              <Title parts={T.solution.title} className="tv3d-h" />
              <p className="tv3d-p tv3d-in">{T.solution.text}</p>
              <dl className="tv3d-facts tv3d-ui-in">
                {T.solution.facts.map((f) => <div key={f[1]}><dt>{f[0]}</dt><dd>{f[1]}</dd></div>)}
              </dl>
            </div>

            <div data-c="personal" className={'tv3d-ch pos-ml' + isLive(3)}>
              <span className="tv3d-k">{T.personal.kicker}</span>
              <Title parts={T.personal.title} className="tv3d-h" />
              <p className="tv3d-p tv3d-in">{T.personal.text}</p>
              <div className="tv3d-seg tv3d-ui-in" role="radiogroup" aria-label={T.personal.kicker}>
                {T.personal.states.map((s, i) => (
                  <button key={s.id} type="button" role="radio" aria-checked={level === i} className={level === i ? 'is-on' : ''} onClick={() => pick(i)} tabIndex={chapter === 3 ? 0 : -1}>{s.label}</button>
                ))}
              </div>
              <p className="tv3d-state tv3d-ui-in" aria-live="polite"><span key={level} className="tv3d-swap">{T.personal.states[level].text}</span></p>
            </div>

            <div data-c="demo" className={'tv3d-ch pos-ml c-demo' + isLive(4)}>
              <span className="tv3d-k">{T.demo.kicker}</span>
              <Title parts={T.demo.title} className="tv3d-h s" />
              <div className="tv3d-scenes tv3d-in">
                {T.demo.scenes.map((sc, i) => (
                  <div key={sc.title} className={'tv3d-scene' + (i === scene5 ? ' is-on' : '')} aria-hidden={i !== scene5}>
                    <span className="tv3d-scene-n">{String(i + 1).padStart(2, '0')} <i>/ 03</i></span>
                    <h3>{sc.title}</h3>
                    <p>{sc.text}</p>
                  </div>
                ))}
              </div>
              <div className="tv3d-steps tv3d-ui-in" aria-hidden="true">{T.demo.scenes.map((s, i) => <i key={i} className={i === scene5 ? 'is-on' : (i < scene5 ? 'is-done' : '')} />)}</div>
              <p className="tv3d-fine tv3d-ui-in">{T.demo.note}</p>
            </div>

            <div data-c="evolution" className={'tv3d-ch pos-mr' + isLive(5)}>
              <span className="tv3d-k">{T.evolution.kicker}</span>
              <Title parts={T.evolution.title} className="tv3d-h" />
              <p className="tv3d-p tv3d-in">{T.evolution.text}</p>
              <ol className="tv3d-stages tv3d-ui-in">
                {T.evolution.stages.map((s, i) => <li key={s[0]} className="tv3d-stage-i" style={{ '--c': ['#F6A97E', '#E8829C', '#9C78D8'][i] }}><b>{s[0]}</b><span>{s[1]}</span></li>)}
              </ol>
            </div>

            <div data-c="stat" className={'tv3d-ch pos-cc c-stat' + isLive(6)}>
              <p className="tv3d-num" aria-hidden="true"><span className="x">{T.stat.prefix}</span><span ref={num}>1,01</span></p>
              <p className="tv3d-day tv3d-ui-in" aria-hidden="true">{T.stat.day} <b ref={dayRef}>1</b> / 300</p>
              <Title parts={T.stat.title} className="tv3d-h s" />
              <p className="tv3d-p tv3d-in">{T.stat.text}</p>
              <p className="tv3d-fine tv3d-in">{T.stat.note}</p>
            </div>

            <div data-c="body" className={'tv3d-ch pos-ml c-body' + isLive(7)}>
              <span className="tv3d-k">{T.body.kicker}</span>
              <Title parts={T.body.title} className="tv3d-h s" />
              <ul className="tv3d-list tv3d-in">
                {T.body.items.map((it, i) => <li key={it[0]} className={i === screen8 ? 'is-on' : ''}><b>{it[0]}</b><span>{it[1]}</span></li>)}
              </ul>
            </div>

            <div data-c="close" className={'tv3d-ch pos-cc c-close' + isLive(8)}>
              <Title parts={T.close.title} className="tv3d-d" />
              {days > 0
                ? <p className="tv3d-p tv3d-in" data-trial-only>{T.close.trial[0]}<span data-trial-days>{days}</span>{T.close.trial[2]}</p>
                : <p className="tv3d-p tv3d-in">{T.close.text}</p>}
              <div className="tv3d-acts c tv3d-ui-in">
                <a className="tv3d-btn main" href={T.close.main.href} tabIndex={chapter === 8 ? 0 : -1}>{T.close.main.label}</a>
                <a className="tv3d-btn ghost" href={T.close.second.href} tabIndex={chapter === 8 ? 0 : -1}>{T.close.second.label}</a>
              </div>
              <p className="tv3d-login tv3d-ui-in">{T.close.login.pre} <a href={T.close.login.href} data-app-link tabIndex={chapter === 8 ? 0 : -1}>{T.close.login.label}</a></p>
              <p className="tv3d-fine tv3d-ui-in">{T.close.secure}</p>
            </div>
          </div>

          {/* Capa 5 · interfaces, dispositivos y tarjetas */}
          <div className="tv3d-ui" aria-hidden="true">
            <div data-c="hero" className="tv3d-hero-ui">
              <button type="button" ref={holdBtn} className="tv3d-hold" aria-label={T.hold.label} style={{ '--h': 0 }} tabIndex={chapter === 0 ? 0 : -1}
                onPointerDown={holdStart} onPointerUp={holdEnd} onPointerCancel={holdEnd} onPointerLeave={holdEnd}
                onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); scrollToY(openTarget(), { duration: 2 }); } }}>
                <svg viewBox="0 0 64 64"><circle className="tr" cx="32" cy="32" r="28" /><circle className="pg" cx="32" cy="32" r="28" pathLength="1" /></svg>
                <span className="dot" />
              </button>
              <p className="tv3d-hold-l"><b>{T.hold.label}</b><span>{T.hold.alt}</span></p>
              <span className="tv3d-cue"><span>{T.hold.cue}</span><i /></span>
            </div>

            <div data-c="problem" className="tv3d-pieces">
              {T.problem.pieces.map((p, i) => <span key={p} className={'tv3d-piece p' + i}>{p}</span>)}
              <div className="tv3d-piece tv3d-meter-card p4"><small>{T.problem.meter.label}</small><b>{T.problem.meter.value}</b><span className="tv3d-meter"><i /></span></div>
            </div>

            <div data-c="solution" className="tv3d-ring">
              {T.solution.modules.map((m, i) => (
                <figure key={m[0]} className="tv3d-mod" style={{ '--i': i, '--n': T.solution.modules.length, '--r': 0, '--spin': 0 }}>
                  <div className="tv3d-mod-in"><img src={m[1]} alt="" width="96" height="96" decoding="async" /><figcaption>{m[0]}</figcaption></div>
                </figure>
              ))}
            </div>

            <div data-c="personal" className="tv3d-big-w"><div className="tv3d-big tv3d-ui-in"><span key={level} className="tv3d-swap g">{T.personal.states[level].label}</span></div></div>

            <div data-c="demo" className="tv3d-demo-ui">
              <Phone className="tv3d-phone-demo" screens={T.demo.scenes.map((s) => s.img)} active={scene5} label={T.demo.title.map((p) => (typeof p === 'string' ? p : p.g)).join('')} />
              {T.demo.scenes.map((sc, i) => sc.cards.map((cd, j) => (
                <div key={i + '-' + j} className={'tv3d-card c' + j + (i === scene5 && chapter === 4 ? ' is-on' : '')}><b>{cd[0]}</b><small>{cd[1]}</small></div>
              )))}
            </div>

            <div data-c="stat" className="tv3d-curve-w">
              <svg className="tv3d-curve" viewBox="0 0 1000 300" preserveAspectRatio="none"><defs><linearGradient id="tv3dcg" x1="0" x2="1"><stop offset="0" stopColor="#F26A3D" /><stop offset=".5" stopColor="#E2559A" /><stop offset="1" stopColor="#7B5CF0" /></linearGradient></defs><path className="up" d={curvePath} pathLength="1" /></svg>
            </div>

            <div data-c="body" className="tv3d-body-ui">
              <Phone className="tv3d-phone-body" screens={T.body.screens} active={screen8} label={T.body.kicker} />
              <div className="tv3d-notes">
                <small className="tv3d-notes-l">{T.body.notesLabel}</small>
                {T.body.notes.map((n, i) => <div key={n[0]} className="tv3d-note" style={{ '--i': i }}><span className="ic" /><b>{n[0]}</b><small>{n[1]}</small></div>)}
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}

/* Colina que se repite sin costura: dos periodos de 1440 en una banda de 2880 */
function hillPath(seed, base, amp) {
  let d = 'M0 360', ph1 = seed * 0.7, ph2 = seed * 1.3;
  for (let x = 0; x <= 2880; x += 40) {
    const t = (x / 1440) * Math.PI * 2;
    const y = base - (Math.sin(t + ph1) * amp + Math.sin(t * 2 + ph2) * amp * 0.45 + Math.sin(t * 3 + seed) * amp * 0.2);
    d += 'L' + x + ' ' + y.toFixed(1);
  }
  return d + 'L2880 360Z';
}
