import React, { useEffect, useLayoutEffect, useMemo, useState } from 'react';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import es from '../content/es.js';
import en from '../content/en.js';
import Story from './Story.jsx';
import Preloader from './Preloader.jsx';
import SoundToggle from './SoundToggle.jsx';
import { homeVisible, lang as savedLang, mq } from '../lib/util.js';

export default function App({ firstOnHome }) {
  const [lang, setLang] = useState(savedLang());
  const [active, setActive] = useState(homeVisible());
  const [sceneState, setSceneState] = useState(null);
  const [loading, setLoading] = useState(firstOnHome);
  const reduce = useMemo(() => mq('(prefers-reduced-motion: reduce)'), []);
  const T = lang === 'en' ? en : es;
  const sources = useMemo(() => [...T.solution.modules.map((m) => m[1]), ...T.demo.scenes.map((s) => s.img), ...T.body.screens], [T]);

  /* Ya montada: el respaldo HTML queda sustituido */
  useLayoutEffect(() => { document.documentElement.classList.add('tv3d-on'); }, []);

  /* Rutas de la web (hash): la historia solo vive en el inicio */
  useEffect(() => {
    const sync = () => setTimeout(() => {
      const on = homeVisible(); setActive(on);
      document.documentElement.classList.toggle('tv3d-home', on);
      if (on) requestAnimationFrame(() => ScrollTrigger.refresh());
    }, 0);
    const onLang = (e) => setLang(e.detail === 'en' ? 'en' : 'es');
    addEventListener('tv:route', sync); addEventListener('hashchange', sync); addEventListener('tv:lang', onLang);
    sync();
    return () => { removeEventListener('tv:route', sync); removeEventListener('hashchange', sync); removeEventListener('tv:lang', onLang); };
  }, []);

  useEffect(() => {
    const h = document.documentElement;
    if (loading) { h.classList.add('tv3d-loading'); h.style.overflow = 'hidden'; }
    else { h.classList.remove('tv3d-loading'); h.classList.add('tv3d-ready'); h.style.overflow = ''; }
  }, [loading]);

  return (
    <>
      <Story key={lang} content={T} reduce={reduce} active={active} ready={!loading} onSceneReady={(ok) => setSceneState(ok)} />
      {loading && <Preloader content={T} sources={sources} sceneState={sceneState} onDone={() => setLoading(false)} />}
      <SoundToggle content={T} />
    </>
  );
}
