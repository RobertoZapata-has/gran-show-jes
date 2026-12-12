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

// ---------- Voz: lee en voz alta, con pausas entre partes ----------
let VOICE = null;
function pickVoice() {
  try {
    const vs = speechSynthesis.getVoices();
    VOICE = vs.find(v => /^es[-_](AR|419)/i.test(v.lang)) || vs.find(v => /^es[-_](US|MX|ES)/i.test(v.lang)) || vs.find(v => /^es/i.test(v.lang)) || null;
  } catch (e) {}
}
if ('speechSynthesis' in window) { pickVoice(); try { speechSynthesis.addEventListener('voiceschanged', pickVoice); } catch (e) {} }
export const canSpeak = () => 'speechSynthesis' in window;
let token = 0;
// parts: textos a leer; onPart(i) avisa qué parte se está leyendo (-1 al terminar)
export function speak(parts, onPart, gaps = [1500, 1200]) {
  if (!canSpeak()) return false;
  const my = ++token;
  try { speechSynthesis.cancel(); } catch (e) {}
  let i = 0;
  const next = () => {
    if (my !== token) return;
    if (i >= parts.length) { onPart && onPart(-1); return; }
    const k = i++, text = parts[k];
    let done = false;
    const fin = () => { if (done) return; done = true; if (my === token) setTimeout(next, k === 0 ? gaps[0] : gaps[1]); };
    const u = new SpeechSynthesisUtterance(text);
    u.lang = VOICE ? VOICE.lang : 'es-AR'; if (VOICE) u.voice = VOICE;
    u.rate = .9; u.pitch = 1;
    u.onstart = () => onPart && onPart(k);
    u.onend = fin; u.onerror = fin;
    setTimeout(fin, 2500 + text.length * 110); // por si el navegador no avisa que terminó
    onPart && onPart(k);
    try { speechSynthesis.speak(u); } catch (e) { fin(); }
  };
  next();
  return true;
}
export function stopSpeak() { token++; try { speechSynthesis.cancel(); } catch (e) {} }
