/* Sonido ambiente hecho con Web Audio (sin archivos): un acorde suave y un toque
   al cambiar de capítulo. Empieza apagado y solo suena tras un clic. */
let ctx = null, master = null, voices = [];

function build() {
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return false;
  ctx = new AC();
  master = ctx.createGain(); master.gain.value = 0;
  const lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 900; lp.Q.value = 0.4;
  lp.connect(master); master.connect(ctx.destination);
  [110, 164.81, 220.5, 277.18].forEach((f, i) => {
    const o = ctx.createOscillator(), g = ctx.createGain(), lfo = ctx.createOscillator(), lg = ctx.createGain();
    o.type = i % 2 ? 'triangle' : 'sine'; o.frequency.value = f; o.detune.value = (i - 1.5) * 4;
    g.gain.value = [0.35, 0.22, 0.16, 0.1][i];
    lfo.frequency.value = 0.05 + i * 0.03; lg.gain.value = 0.08;
    lfo.connect(lg); lg.connect(g.gain);
    o.connect(g); g.connect(lp); o.start(); lfo.start();
    voices.push(o, lfo);
  });
  return true;
}

export function setSound(on) {
  if (on && !ctx && !build()) return false;
  if (!ctx) return false;
  if (on && ctx.state === 'suspended') ctx.resume();
  const now = ctx.currentTime;
  master.gain.cancelScheduledValues(now);
  master.gain.setTargetAtTime(on ? 0.05 : 0, now, on ? 0.8 : 0.25);
  if (!on) setTimeout(() => { if (ctx && master.gain.value < 0.002) ctx.suspend(); }, 1500);
  return on;
}

export function chime(i) {
  if (!ctx || ctx.state !== 'running' || master.gain.value < 0.01) return;
  const now = ctx.currentTime, o = ctx.createOscillator(), g = ctx.createGain();
  o.type = 'sine'; o.frequency.value = [523.25, 587.33, 659.25, 698.46, 783.99, 880, 987.77, 1046.5, 1174.66][i % 9];
  g.gain.setValueAtTime(0, now); g.gain.linearRampToValueAtTime(0.04, now + 0.02); g.gain.exponentialRampToValueAtTime(0.0001, now + 1.4);
  o.connect(g); g.connect(ctx.destination); o.start(now); o.stop(now + 1.5);
}
