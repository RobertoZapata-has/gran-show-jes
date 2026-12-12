// Orden fijo de las opciones de cada pregunta (siempre el mismo para la misma pregunta),
// así cada opción tiene su audio grabado con su letra: "a, Milanesa con puré".
export function textHash(t) {
  let h = 0x811c9dc5; const b = new TextEncoder().encode(String(t).trim());
  for (const x of b) { h ^= x; h = Math.imul(h, 0x01000193) >>> 0; }
  return h >>> 0;
}
export function fixedOrder(qText, n) {
  let s = textHash(qText) || 1;
  const rnd = () => { s = (s + 0x6D2B79F5) >>> 0; let t = s; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  const a = Array.from({ length: n }, (_, i) => i);
  for (let i = n - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
  return a;
}
export const LET = 'ABCD';
export const optLine = (i, text) => `${LET[i]}: ${text}`;
export const revealLine = (i, text) => `La respuesta correcta es la ${LET[i]}: ${text}`;
