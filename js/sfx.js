// Sonidos hechos con el navegador (no hay archivos de audio). Suenan en la tele.
let AC = null;

export function unlock() {
  try {
    AC = AC || new (window.AudioContext || window.webkitAudioContext)();
    if (AC.state === 'suspended') AC.resume();
  } catch (e) {}
}
export const soundOn = () => !!AC && AC.state === 'running';

function tone(f, d, type = 'sine', v = .2, t0 = 0) {
  if (!AC) return;
  try {
    const t = AC.currentTime + t0, o = AC.createOscillator(), g = AC.createGain();
    o.type = type; o.frequency.value = f;
    g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(.001, t + d);
    o.connect(g).connect(AC.destination); o.start(t); o.stop(t + d + .02);
  } catch (e) {}
}

const S = {
  ding() { tone(880, .3, 'sine', .25); tone(1320, .5, 'sine', .22, .12); },
  buzz() { tone(110, .8, 'sawtooth', .25); tone(92, .8, 'square', .12); },
  fan() { [523, 659, 784, 1047, 784, 1047].forEach((f, i) => tone(f, .45, 'triangle', .22, i * .14)); },
  pts() { tone(660, .12, 'triangle', .2); tone(990, .2, 'triangle', .18, .08); },
  open() { [392, 523, 659].forEach((f, i) => tone(f, .25, 'triangle', .2, i * .09)); },
  tick() { tone(1400, .035, 'square', .05); },
  beep() { tone(700, .12, 'square', .1); }
};
export function play(n) { (S[n] || (() => {}))(); }
