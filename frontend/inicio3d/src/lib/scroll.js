import Lenis from 'lenis';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { MOTION } from '../config/motion.js';

gsap.registerPlugin(ScrollTrigger);

/* Lenis + ScrollTrigger en un único ciclo (el ticker de GSAP).
   Solo vive mientras el inicio está abierto. */
let lenis = null, tick = null;

export function startScroll(reduce) {
  if (lenis || reduce) return lenis;
  lenis = new Lenis({ ...MOTION.lenis, anchors: false, autoRaf: false });
  lenis.on('scroll', ScrollTrigger.update);
  tick = (t) => lenis && lenis.raf(t * 1000);
  gsap.ticker.add(tick);
  gsap.ticker.lagSmoothing(0);
  window.tv3dScrollTo = (y, o) => lenis && lenis.scrollTo(y, o || {});
  return lenis;
}

export function stopScroll() {
  if (!lenis) return;
  gsap.ticker.remove(tick);
  lenis.destroy();
  lenis = null; tick = null;
  window.tv3dScrollTo = null;
}

export function pauseScroll(on) { if (lenis) (on ? lenis.stop() : lenis.start()); }

export function scrollToY(y, opts) {
  if (lenis) lenis.scrollTo(y, { duration: 1.6, ...(opts || {}) });
  else window.scrollTo({ top: y, behavior: 'smooth' });
}
