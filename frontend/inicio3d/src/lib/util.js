export const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
export const mq = (q) => typeof window !== 'undefined' && window.matchMedia && window.matchMedia(q).matches;

/* Título hecho de trozos: texto normal o { g: '...' } con el degradado de marca */
export function rich(parts) { return parts; }

export function lang() {
  try { return localStorage.getItem('by-lang') === 'en' ? 'en' : 'es'; } catch (e) { return 'es'; }
}

export function homeVisible() {
  const v = document.querySelector('.view[data-view="inicio"]');
  return !!v && getComputedStyle(v).display !== 'none';
}

export function trialDays() {
  const d = +((window.TV_PAY && window.TV_PAY.diasPrueba) || 10);
  return d > 0 ? d : 0;
}
