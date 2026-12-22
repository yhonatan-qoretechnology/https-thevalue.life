import React, { useEffect, useRef, useState } from 'react';
import { gsap } from 'gsap';
import { LoaderMark } from './parts.jsx';
import { MOTION } from '../config/motion.js';

/* Capa 8 · pantalla de carga: el logo se llena con el progreso real
   (fuentes, imágenes y la escena 3D) y se abre hacia la portada. */
export default function Preloader({ content: T, sources, sceneState, onDone }) {
  const box = useRef(null), countRef = useRef(null);
  const [fill, setFill] = useState(0);
  const got = useRef(0), total = sources.length + 2, shown = useRef({ v: 0 }), started = useRef(performance.now()), finished = useRef(false);

  useEffect(() => {
    const bump = () => { got.current++; };
    sources.forEach((src) => { const im = new Image(); im.onload = im.onerror = bump; im.decoding = 'async'; im.src = src; });
    (document.fonts && document.fonts.ready ? document.fonts.ready : Promise.resolve()).then(bump, bump);
    const cap = setTimeout(() => { got.current = total; }, MOTION.preloaderMax);
    return () => clearTimeout(cap);
  }, []);

  useEffect(() => { if (sceneState !== null) got.current++; }, [sceneState]);

  useEffect(() => {
    const tick = () => {
      const target = Math.min(1, got.current / total);
      const s = shown.current;
      s.v += (target - s.v) * 0.12;
      if (target >= 1 && s.v > 0.995) s.v = 1;
      setFill(s.v);
      if (countRef.current) countRef.current.textContent = Math.round(s.v * 100);
      if (s.v >= 1 && !finished.current && performance.now() - started.current > MOTION.preloaderMin) {
        finished.current = true;
        const el = box.current;
        gsap.timeline({ onComplete: onDone })
          .to(el.querySelector('.tv3d-pl-count'), { opacity: 0, y: -10, duration: 0.4, ease: 'power2.in' })
          .to(el.querySelector('.tv3d-pl-micro'), { opacity: 0, duration: 0.3 }, '<')
          .to(el.querySelector('.tv3d-lmark'), { scale: 0.92, duration: 0.6, ease: 'power3.inOut' }, '<0.1')
          .to(el, { '--pl-a': 0, duration: 0.9, ease: 'power2.inOut' }, '-=0.2')
          .to(el.querySelector('.tv3d-lmark'), { opacity: 0, scale: 1.25, duration: 0.7, ease: 'power2.in' }, '<0.15')
          .add(() => document.documentElement.classList.add('tv3d-ready'), '-=0.5');
      }
    };
    gsap.ticker.add(tick);
    return () => gsap.ticker.remove(tick);
  }, []);

  return (
    <div className="tv3d-pl" ref={box} style={{ '--pl-a': 1 }} role="status" aria-live="polite">
      <LoaderMark fill={fill} />
      <p className="tv3d-pl-count"><span ref={countRef}>0</span>%</p>
      <p className="tv3d-pl-micro">{T.preloader.micro}</p>
    </div>
  );
}
