import React, { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { setSound } from '../lib/audio.js';

/* Control de sonido dentro de la barra de la web. Empieza apagado. */
export default function SoundToggle({ content: T }) {
  const [host, setHost] = useState(null);
  const [on, setOn] = useState(false);
  useEffect(() => {
    const right = document.querySelector('header.nav .right');
    if (!right) return;
    const el = document.createElement('span'); el.className = 'tv3d-snd-host';
    right.insertBefore(el, right.querySelector('.sep') || right.firstChild);
    setHost(el);
    const off = () => { setSound(false); setOn(false); };
    addEventListener('tv:route', off);
    return () => { removeEventListener('tv:route', off); setSound(false); el.remove(); };
  }, []);
  if (!host) return null;
  return createPortal(
    <button type="button" className="tv3d-snd" aria-pressed={on} aria-label={on ? T.sound.on : T.sound.off} title={on ? T.sound.on : T.sound.off}
      onClick={() => setOn(setSound(!on))}>
      <span aria-hidden="true"><i /><i /><i /><i /></span>
    </button>, host);
}
