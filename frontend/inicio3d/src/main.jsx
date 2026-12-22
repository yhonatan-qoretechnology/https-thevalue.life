import React from 'react';
import { createRoot } from 'react-dom/client';
import App from './components/App.jsx';
import './styles/inicio3d.css';

/* Isla React del inicio. Si algo falla, queda el contenido HTML que trae la web. */
const el = document.getElementById('tv3d');
if (el) {
  try {
    const firstOnHome = !location.hash || location.hash === '#inicio' || location.hash === '#';
    createRoot(el).render(<App firstOnHome={firstOnHome} />);
  } catch (e) {
    document.documentElement.classList.remove('tv3d-on');
    console.error('[inicio3d]', e);
  }
}
