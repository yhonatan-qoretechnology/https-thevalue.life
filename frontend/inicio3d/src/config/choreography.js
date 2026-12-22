import { gsap } from 'gsap';
import { SplitText } from 'gsap/SplitText';
import { CHAPTERS, PHASES, TONES } from './chapters.js';
import { STATES } from './states.js';
import { MOTION } from './motion.js';

gsap.registerPlugin(SplitText);

/* Línea de tiempo maestra: 100 unidades = el recorrido completo de la historia.
   Cada capítulo tiene entrada (0–20 %), permanencia (20–75 %) y salida (75–100 %),
   con solapes para que no haya cortes. Todo va ligado al scroll y es reversible. */
export function buildMaster({ root, S, atmo, conds, onProgress, onSplit, intro, onIntro }) {
  const small = !!conds.mobile, reduce = !!conds.reduce;
  const $ = (sel) => root.querySelectorAll(sel);
  const one = (sel) => root.querySelector(sel);
  const splits = [];

  /* Títulos partidos en líneas y palabras, con máscara para subir desde abajo */
  const words = {};
  CHAPTERS.forEach((c) => {
    const list = [];
    root.querySelectorAll('[data-c="' + c.id + '"] .tv3d-split').forEach((el) => {
      const sp = SplitText.create(el, { type: 'lines,words', mask: 'lines', linesClass: 'tv3d-line', wordsClass: 'tv3d-w', aria: 'auto' });
      el.classList.add('is-split');
      splits.push(sp); list.push(...sp.words);
    });
    words[c.id] = list;
  });
  if (onSplit) onSplit(splits);

  const tl = gsap.timeline({ defaults: { ease: 'none' }, paused: true });
  const intros = [];
  function settleIntro() {
    intros.splice(0).forEach((t) => t.progress(1).kill());
    const p = tl.progress(); tl.invalidate(); tl.progress(0); tl.progress(p);
  }
  tl.set({}, {}, 100);                                   // largo fijo: 100 unidades

  const span = (c) => c.to - c.from;
  const wStag = reduce ? 0 : (small ? 0.045 : 0.06);
  const yIn = reduce ? 0 : MOTION.title.inY, yOut = reduce ? 0 : MOTION.title.outY;
  const pY = reduce ? 0 : MOTION.text.inY;

  /* Entrada y salida de un capítulo: etiqueta → título → palabra destacada → párrafo → botones */
  function chapterText(c, { enter = true, leave = true } = {}) {
    const box = '[data-c="' + c.id + '"]';
    const a = c.from, d = span(c), inAt = a + (enter ? 0 : 0), inLen = d * PHASES.enter, outAt = a + d * PHASES.leave, outLen = d * (1 - PHASES.leave);
    const kick = [...$(box + ' .tv3d-k')], w = words[c.id], body = [...$(box + ' .tv3d-in')], ui = [...$(box + ' .tv3d-ui-in')];
    const all = [...kick, ...w, ...body, ...ui], rest = [...kick, ...body, ...ui];
    if (enter) {
      if (kick.length) tl.fromTo(kick, { opacity: 0, y: pY }, { opacity: 1, y: 0, duration: inLen * 0.4 }, inAt);
      if (w.length) tl.fromTo(w, { yPercent: yIn, opacity: 0 }, { yPercent: 0, opacity: 1, ease: MOTION.title.in, stagger: { each: wStag, ease: 'none' }, duration: inLen * 0.55 }, inAt + inLen * 0.12);
      if (body.length) tl.fromTo(body, { opacity: 0, y: pY }, { opacity: 1, y: 0, stagger: inLen * 0.08, duration: inLen * 0.35 }, inAt + inLen * 0.5);
      if (ui.length) tl.fromTo(ui, { opacity: 0, y: pY * 2 }, { opacity: 1, y: 0, stagger: inLen * 0.06, duration: inLen * 0.4 }, inAt + inLen * 0.62);
    }
    if (leave) {
      if (w.length) tl.to(w, { yPercent: yOut, opacity: 0, ease: MOTION.title.out, stagger: { each: wStag * 0.45 }, duration: outLen * 0.6, immediateRender: false }, outAt);
      if (rest.length) tl.to(rest, { opacity: 0, y: -pY, duration: outLen * 0.55, immediateRender: false }, outAt + outLen * 0.15);
    }
    return all;
  }

  /* Objeto 3D: de un estado al siguiente, ocupando la transición entre capítulos */
  function objTo(state, at, dur) { tl.to(S, { ...state, duration: dur, ease: 'power1.inOut' }, at); }

  /* Fondo atmosférico: colores que se funden sin cortes */
  function toneTo(name, at, dur) {
    const t = TONES[name]; if (!t) return;
    tl.to(atmo, { '--a1': t[0], '--a2': t[1], '--gl': t[2], duration: dur }, at);
  }

  const C = Object.fromEntries(CHAPTERS.map((c) => [c.id, c]));

  /* 01 · Portada: el texto ya está al cargar; solo sale. El objeto se abre entre el 3 % y el 9 % */
  chapterText(C.hero, { enter: false });
  objTo(STATES.heroOpen, 2.6, 6.2);
  tl.to(atmo, { '--night': 0, '--video': 0, duration: 4 }, 6.4);
  tl.to([...$('.tv3d-hold, .tv3d-hold-l, .tv3d-cue')], { opacity: 0, y: 12, duration: 1.6, immediateRender: false }, 1.2);
  toneTo('mist', 7.2, 4);

  /* 02 · El problema: las piezas se sueltan y el objeto va a un lado */
  chapterText(C.problem);
  objTo(STATES.problem, 9.6, 3.4);
  const rot = [-4, 3, 2, -3, 0];
  tl.fromTo([...$('.tv3d-piece')], { opacity: 0, scale: 0.85, x: (i) => (i % 2 ? 40 : -40), rotation: (i) => rot[i] * 2 }, { opacity: 1, scale: 1, x: 0, rotation: (i) => rot[i], stagger: 0.35, duration: 1.4 }, 11.6);
  tl.to([...$('.tv3d-piece')], { opacity: 0, scale: 0.9, duration: 1.2, stagger: 0.15, immediateRender: false }, 17.6);
  tl.fromTo(one('.tv3d-meter i'), { scaleX: 0.08 }, { scaleX: 0.22, duration: 3 }, 13);

  /* 03 · La solución: el logo se recompone, luz cálida y el álbum de once módulos */
  toneTo('dawn', 18.5, 3);
  chapterText(C.solution);
  objTo(STATES.solution, 19.4, 3.2);
  const mods = [...$('.tv3d-mod')], modsIn = [...$('.tv3d-mod-in')];
  tl.fromTo(mods, { '--r': 0 }, { '--r': 1, stagger: 0.18, duration: 1.8, ease: 'power2.out' }, 21.5);
  tl.fromTo(modsIn, { opacity: 0, scale: 0.4 }, { opacity: 1, scale: 1, stagger: 0.18, duration: 1.8, ease: 'power2.out' }, 21.5);
  tl.fromTo(mods, { '--spin': 0 }, { '--spin': 1, duration: 8 }, 21.5);
  tl.to(mods, { '--r': 1.35, stagger: 0.06, duration: 1.6, immediateRender: false }, 27.4);
  tl.to(modsIn, { opacity: 0, scale: 0.6, stagger: 0.06, duration: 1.6, immediateRender: false }, 27.4);

  /* 04 · Tu programa: selector de tres estados y palabra grande */
  toneTo('level', 28.8, 2.5);
  chapterText(C.personal);
  objTo(STATES.personal, 29.4, 2.6);
  tl.to(atmo, { '--lv': 1, duration: 2 }, 31);
  tl.to(atmo, { '--lv': 0, duration: 2, immediateRender: false }, 40.5);

  /* 05 · La app: el teléfono entra y se queda; tres subescenas */
  toneTo('lilac', 41, 2.5);
  chapterText(C.demo);
  objTo(STATES.demo, 41.2, 3);
  const ph = one('.tv3d-phone-demo');
  tl.fromTo(ph, { yPercent: 70, opacity: 0, rotate: small ? 0 : 4 }, { yPercent: 0, opacity: 1, rotate: 0, duration: 3.2, ease: 'power2.out' }, 42.4);
  tl.to(ph, { yPercent: -60, opacity: 0, rotate: small ? 0 : -3, duration: 2.6, ease: 'power2.in', immediateRender: false }, 63.2);

  /* 06 · 300 días: vuelve el objeto y se acumulan tres capas */
  toneTo('dusk', 63.5, 3);
  chapterText(C.evolution);
  objTo({ ...STATES.evolution, layers: 0 }, 64.2, 2.4);
  tl.to(S, { layers: 3, duration: 5.2, ease: 'none' }, 66.4);
  $('.tv3d-stage-i').forEach((el, i) => tl.fromTo(el, { opacity: 0.25 }, { opacity: 1, duration: 0.8 }, 66.6 + i * 1.7));

  /* 07 · Un 1 % al día: número grande que crece con el scroll */
  toneTo('pale', 73.8, 2.4);
  chapterText(C.stat);
  objTo(STATES.stat, 74, 2.6);
  tl.fromTo(one('.tv3d-num'), { scale: 0.72, opacity: 0 }, { scale: 1, opacity: 1, duration: 3.4, ease: 'power2.out' }, 75.2);
  tl.fromTo(atmo, { '--stat': 0 }, { '--stat': 1, duration: 5.4 }, 75.4);
  tl.fromTo(one('.tv3d-curve-w'), { opacity: 0 }, { opacity: 1, duration: 1.2 }, 75.2);
  tl.fromTo(one('.tv3d-curve path.up'), { strokeDashoffset: 1 }, { strokeDashoffset: 0, duration: 5.4 }, 75.4);
  tl.to(one('.tv3d-num'), { scale: 1.08, opacity: 0, duration: 1.6, immediateRender: false }, 81.4);
  tl.to(one('.tv3d-curve'), { opacity: 0, duration: 1.4, immediateRender: false }, 81.6);

  /* 08 · Cuerpo y mente: otro teléfono, notificaciones que llegan */
  toneTo('mist', 82, 2.4);
  chapterText(C.body);
  objTo(STATES.body, 82.4, 2.6);
  const ph2 = one('.tv3d-phone-body');
  tl.fromTo(ph2, { xPercent: small ? 0 : 40, yPercent: small ? 60 : 0, opacity: 0 }, { xPercent: 0, yPercent: 0, opacity: 1, duration: 2.6, ease: 'power2.out' }, 83.6);
  tl.fromTo([...$('.tv3d-notes-l, .tv3d-note')], { opacity: 0, y: 24, scale: 0.96 }, { opacity: 1, y: 0, scale: 1, stagger: 1.1, duration: 0.9, ease: 'power2.out' }, 85.6);
  tl.to([ph2, ...$('.tv3d-notes-l, .tv3d-note')].filter(Boolean), { opacity: 0, y: -30, duration: 1.6, stagger: 0.1, immediateRender: false }, 91.2);

  /* 09 · Empieza: composición centrada y estable hasta el final */
  toneTo('dawn', 92, 2.4);
  chapterText(C.close, { leave: false });
  objTo(STATES.close, 92.4, 3);

  /* Un solo ScrollTrigger mueve toda la línea */
  const st = gsap.timeline({
    scrollTrigger: {
      trigger: root.querySelector('.tv3d-story'), start: 'top top', end: 'bottom bottom',
      scrub: reduce ? true : MOTION.scrub,
      onUpdate: (self) => { if (intros.length && self.progress > 0.004) settleIntro(); onProgress && onProgress(self.progress * 100); }
    }
  });
  st.to(tl, { progress: 1, ease: 'none', duration: 1 });

  /* Entrada de la portada al terminar el preloader (por tiempo, no por scroll).
     Mientras carga, la portada espera escondida; si la persona baja antes de que acabe,
     la entrada se termina al instante y manda el scroll. */
  if (intro && window.scrollY < 40) {
    const heroRest = [...$('[data-c="hero"] .tv3d-in, [data-c="hero"] .tv3d-ui-in, .tv3d-hero-ui > *')];
    gsap.set(words.hero, { yPercent: yIn, opacity: 0 });
    gsap.set(heroRest, { opacity: 0, y: pY });
    const run = () => {
      intros.push(gsap.to(words.hero, { yPercent: 0, opacity: 1, ease: MOTION.title.in, stagger: reduce ? 0 : 0.05, duration: reduce ? 0.01 : 0.95, delay: 0.1 }));
      intros.push(gsap.to(heroRest, { opacity: 1, y: 0, stagger: 0.08, duration: reduce ? 0.01 : 0.6, delay: 0.5 }));
    };
    if (onIntro) onIntro(run); else run();
  }

  return () => {
    st.scrollTrigger && st.scrollTrigger.kill(); st.kill(); tl.kill();
    splits.forEach((s) => s.revert());
    root.querySelectorAll('.tv3d-split.is-split').forEach((el) => el.classList.remove('is-split'));
  };
}
