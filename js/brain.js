// El "cerebro" del juego: vive en el celu (o en la compu en modo solo).
// Guarda el contenido y el estado, recibe acciones y arma la "escena" que dibuja la tele.
import { DEF, TEAM_NAMES } from './content.js';
import { fixedOrder, optLine, revealLine } from './order.js';

const K = 'gran-show-jesi-v2';
const TAU = Math.PI * 2;
const clone = o => JSON.parse(JSON.stringify(o));
const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };

function fresh(keepTeams) {
  const c = clone(DEF);
  return {
    c, edited: true,
    teams: keepTeams || c.teams.map(n => ({ n, p: 0 })),
    v: 'menu',
    q: { jesi: 0, gral: 0, feud: 0, ref: 0 },
    rev: false, fOn: [], fX: 0, fAw: false,
    ord: { jesi: {}, gral: {} },
    mim: { phase: 'idle', cat: '', word: '', dur: 60, run: 0, used: [], ok: null, at: 0 },
    wheel: { list: c.prizes.slice(), rot: 0, spin: null, ov: null, rm: true },
    sfx: { id: 0, n: '' }, flash: { id: 0, n: 0 }, pop: { id: 0, i: -1 },
    voice: 'tv', auto: true, speak: { id: 0, parts: [], hl: false },
    people: (DEF.people || []).map(n => ({ n, on: true })), nTeams: 3, members: [], tmr: { id: 0 }
  };
}

export function createBrain(onChange) {
  let S = null;
  try { S = JSON.parse(localStorage.getItem(K)); } catch (e) {}
  if (!S || !S.c || !Array.isArray(S.teams) || !S.c.gral) S = fresh();
  if (S.mim.phase === 'run') S.mim.phase = 'ready';
  const OLD_PRIZES = ['Lata de vino + prenda: un brindis para Jesi', 'Tableta de chocolate', 'Rocher', 'Garrapiñada', 'Alfajorcitos', 'Vela aromática', 'Lata de vino', 'Bolsa de caramelos', 'Taza + Rocher + prenda: una anécdota con Jesi', 'Garrapiñada + prenda: imitar a alguien', 'Rhodesia', 'Frasco de mermelada', 'Lata de vino', 'Rocher', 'Yerba + caramelos', 'Tableta de chocolate', 'Alfajorcitos', 'Botellita de agua + prenda: bailar 10 segundos'];
  const OLD_PRIZES2 = ["Lata de vino + prenda: un brindis para Jesi","Tableta de chocolate","Ferrero Rocher","Garrapiñada","Alfajorcitos","Vela aromática","Lata de vino","Bolsa de caramelos","Taza + prenda: una anécdota con Jesi","Garrapiñada + prenda: imitar a alguien","Rhodesia","Frasco de mermelada","Lata de vino","Bolsa de caramelos","Yerba","Tableta de chocolate","Alfajorcitos","Botellita de agua + prenda: bailar 10 segundos"];
  if (JSON.stringify(S.c.prizes) === JSON.stringify(OLD_PRIZES2)) { S.c.prizes = DEF.prizes.slice(); S.wheel.list = DEF.prizes.slice(); S.wheel.ov = null; }
  const OLD_JESI = [["¿Cuál es la comida favorita de Jesi?","Bife con lechuga o fideos blancos","Milanesa con puré","Ravioles con tuco","Pizza con fainá"],["¿Qué es lo primero que hace Jesi a la mañana?","Correr para llegar a marcar","Tomar mate tranquila","Mirar el celular en la cama","Desayunar café con tostadas"],["Si Jesi tiene un día libre sorpresa, ¿qué hace?","Dormir","Salir de compras","Limpiar toda la casa","Visitar a la familia"],["¿Qué postre no rechaza nunca?","Flan","Helado","Torta de chocolate","Panqueques con dulce de leche"],["¿Adónde fue la primera salida de Jesi y Rober?","Al cine","A cenar","A tomar algo","A pasear al parque"],["¿Qué es lo que más miedo le da a Jesi?","Que les pase algo a las personas que ama","Las arañas","Las tormentas","Las alturas"],["¿Qué música pone Jesi para limpiar?","La Barra","Los Palmeras","Rodrigo","Abel Pintos"],["¿A qué hora se duerme Jesi un día de semana?","A las 00","A las 22","A las 23","A la 1 o más tarde"],["¿Qué es lo que más le molesta a Jesi?","Que la gente se pelee","Que lleguen tarde","Los platos sucios","Que la interrumpan"],["Si Jesi pudiera viajar adonde quiera, ¿adónde iría?","A Europa","Al Caribe","A Bariloche","A Brasil"],["¿Qué apodo le decían a Jesi de chica?","Flaca","Negrita","Chiqui","Colorada"],["¿Qué quería ser Jesi cuando era chica?","Veterinaria","Maestra","Doctora","Peluquera"],["¿Cuál fue el primer trabajo de Jesi?","Armado de bicicletas","Cajera de supermercado","Niñera","Moza en un bar"],["¿Qué manía de Jesi conocen todos?","Ser controladora","Ordenar todo por colores","Revisar diez veces si cerró la puerta","Llegar siempre antes"],["¿Cuál es el color preferido de Jesi?","Rojo","Azul","Violeta","Verde"],["¿Cuál es el hobby secreto de Jesi?","Matar plantas","Tejer","Cocinar","Ver series"]];
  if (JSON.stringify(S.c.jesi) === JSON.stringify(OLD_JESI)) S.c.jesi = clone(DEF.jesi);
  const OLD_FEUD = [["Algo que no puede faltar en un asado",[["Carne",32],["Vino",22],["Chorizo",16],["Ensalada",12],["Pan",10],["Fernet",8]]],["Algo que se lleva a un picnic al dique",[["Mate",30],["Sanguchitos",22],["Reposera",16],["Pelota",12],["Protector solar",11],["Sombrilla",9]]],["Una excusa para llegar tarde a un cumple",[["El tránsito",30],["Buscaba el regalo",20],["Me quedé dormido en la siesta",18],["No pasaba el micro",14],["Me perdí",10],["Los chicos",8]]],["Algo que dice siempre una abuela",[["Comé, que estás flaco",34],["Abrigate",24],["¿Y para cuándo el casamiento?",16],["En mi época…",14],["Llevate un táper",12]]],["Algo que se come en un cumple",[["Torta",34],["Sanguchitos de miga",24],["Papas fritas",14],["Empanadas",12],["Pizza",10],["Chizitos",6]]],["Algo típico de Mendoza",[["El vino",30],["La Vendimia",22],["El Aconcagua",16],["Las acequias",13],["El Zonda",11],["El Cerro de la Gloria",8]]],["Algo que se hace un domingo en familia",[["Asado",34],["Siesta",22],["Mirar fútbol",18],["Tomar mate",14],["Visitar a los abuelos",12]]]];
  if (JSON.stringify(S.c.feud) === JSON.stringify(OLD_FEUD)) S.c.feud = clone(DEF.feud);
  if (JSON.stringify(S.c.prizes) === JSON.stringify(OLD_PRIZES)) { S.c.prizes = DEF.prizes.slice(); S.wheel.list = DEF.prizes.slice(); S.wheel.ov = null; }
  S.wheel.spin = null;
  if (!S.voice) S.voice = 'tv';
  if (S.auto === undefined) S.auto = true;
  if (!S.speak) S.speak = { id: 0, parts: [], hl: false };
  if (!S.people || !S.people.length) S.people = (DEF.people || []).map(n => ({ n, on: true })); if (!S.nTeams) S.nTeams = 3; if (!S.members) S.members = []; if (!S.tmr) S.tmr = { id: 0 };
  let busy = false, mimT = null;

  const save = () => { try { localStorage.setItem(K, JSON.stringify(S)); } catch (e) {} };
  const sfx = n => { S.sfx = { id: S.sfx.id + 1, n }; };
  const pop = i => { S.pop = { id: S.pop.id + 1, i }; };
  const list = k => S.c[k] || [];
  const cur = () => ({ jesi: 'jesi', gral: 'gral', feud: 'feud', ref: 'ref' })[S.v];
  const clampQ = k => { const n = list(k).length; S.q[k] = Math.max(0, Math.min(S.q[k], Math.max(0, n - 1))); };
  const resetRound = () => { S.rev = false; S.fOn = []; S.fX = 0; S.fAw = false; };
  const order = (k, i) => { const q = list(k)[i]; return fixedOrder(q[0], q.length - 1); }; // j = 0 es la correcta
  const say = (parts, hl) => { if (S.voice === 'off') return; S.speak = { id: S.speak.id + 1, parts, hl }; };
  const triviaParts = k => {
    const L = list(k); clampQ(k); const q = L[S.q[k]]; if (!q) return [];
    return [[q[0]], ...order(k, S.q[k]).map((j, i) => [optLine(i, q[1 + j])])];
  };
  const isTrivia = () => S.v === 'jesi' || S.v === 'gral';
  const timed = () => isTrivia() || S.v === 'ref';
  const restartTimer = () => { if (timed()) S.tmr = { id: S.tmr.id + 1 }; };
  const turnI = () => { const k = cur(); return S.teams.length ? (S.q[k] || 0) % S.teams.length : -1; };
  const autoRead = () => { if (S.auto && isTrivia()) say(triviaParts(S.v), true); };
  const feudTotal = () => { const a = S.c.feud[S.q.feud]; return a ? S.fOn.reduce((s, j) => s + ((a[1][j] || [])[1] || 0), 0) : 0; };

  const A = {
    go(v) { if (S.v !== v) { S.v = v; resetRound(); autoRead(); restartTimer(); if (v === 'podio') sfx('fan'); if (v === 'mim' && S.mim.phase !== 'idle') { clearTimeout(mimT); S.mim.phase = 'idle'; } } },
    pts([i, d]) { const t = S.teams[i]; if (!t) return; t.p += d; pop(i); if (d > 0) sfx('pts'); },
    move(d) { const k = cur(); if (!k) return; S.q[k] += d; clampQ(k); resetRound(); autoRead(); restartTimer(); },
    timer() { restartTimer(); },
    hit() { const i = turnI(); if (i < 0 || !S.teams[i]) return; S.teams[i].p += 10; pop(i); sfx('pts'); },
    addPeople(txt) { String(txt).split('\n').map(x => x.trim()).filter(Boolean).forEach(n => { if (!S.people.some(p => p.n.toLowerCase() === n.toLowerCase())) S.people.push({ n, on: true }); }); },
    person(i) { const p = S.people[i]; if (p) p.on = !p.on; },
    delPerson(i) { S.people.splice(i, 1); },
    allPeople(on) { S.people.forEach(p => p.on = !!on); },
    nTeams(n) { S.nTeams = Math.max(2, Math.min(6, n)); },
    shuffleTeams() {
      const here = shuffle(S.people.filter(p => p.on).map(p => p.n));
      const n = S.nTeams, m = Array.from({ length: n }, () => []);
      here.forEach((x, i) => m[i % n].push(x));
      S.members = m;
      S.teams = m.map((_, i) => ({ n: (S.teams[i] && S.teams[i].n) || TEAM_NAMES[i], p: 0 }));
      S.v = 'equipos'; resetRound(); sfx('fan');
    },
    read() { if (isTrivia()) say(triviaParts(S.v), true); },
    voice(v) { S.voice = v; },
    auto(b) { S.auto = !!b; },
    reveal() {
      if (S.v === 'feud') { const a = S.c.feud[S.q.feud]; if (!a) return; S.fOn = a[1].map((_, i) => i); sfx('ding'); }
      else if (!S.rev) {
        S.rev = true; sfx('ding');
        if (isTrivia()) { const q = list(S.v)[S.q[S.v]], o = order(S.v, S.q[S.v]); if (q) say([[revealLine(o.indexOf(0), q[1])]], false); }
      }
    },
    slot(i) { if (!S.fOn.includes(i)) { S.fOn.push(i); sfx('ding'); } },
    strike() { S.fX = Math.min(3, S.fX + 1); S.flash = { id: S.flash.id + 1, n: S.fX }; sfx('buzz'); },
    award(i) { if (S.fAw || !S.teams[i]) return; S.teams[i].p += feudTotal(); S.fAw = true; pop(i); sfx('fan'); },

    dur(s) { S.mim.dur = s; },
    mimNew() {
      const L = S.c.mim; if (!L.length) return;
      clearTimeout(mimT);
      if (S.mim.used.length >= L.length) S.mim.used = [];
      let i; do { i = Math.floor(Math.random() * L.length); } while (S.mim.used.includes(i));
      S.mim.used.push(i);
      const s = L[i], k = s.indexOf(':');
      S.mim.cat = k > 0 ? s.slice(0, k).trim() : '';
      S.mim.word = k > 0 ? s.slice(k + 1).trim() : s.trim();
      S.mim.phase = 'ready'; S.mim.ok = null;
    },
    mimStart() {
      if (S.mim.phase !== 'ready') return;
      S.mim.phase = 'run'; S.mim.run++; S.mim.at = Date.now(); sfx('open');
      clearTimeout(mimT); mimT = setTimeout(() => act('mimEnd', false), S.mim.dur * 1000 + 300);
    },
    mimEnd(ok) { if (S.mim.phase !== 'run') return; clearTimeout(mimT); S.mim.phase = 'end'; S.mim.ok = !!ok; sfx(ok ? 'fan' : 'buzz'); },

    spin() {
      const w = S.wheel, L = w.list.length; if (!L || busy) return;
      const a = TAU / L, from = w.rot, to = from + TAU * (5 + Math.random() * 2) + Math.random() * TAU;
      const idx = Math.floor((((-to) % TAU) + TAU) % TAU / a) % L;
      w.spin = { id: Date.now(), from, to, list: w.list.slice(), prize: w.list[idx], dur: 5500 };
      w.rot = to; w.ov = null; busy = true;
      setTimeout(() => {
        busy = false;
        if (S.wheel.rm) S.wheel.list.splice(idx, 1);
        S.wheel.ov = S.wheel.spin ? S.wheel.spin.prize : null;
        S.wheel.spin = null;
  if (!S.voice) S.voice = 'tv';
  if (S.auto === undefined) S.auto = true;
  if (!S.speak) S.speak = { id: 0, parts: [], hl: false };
  if (!S.people || !S.people.length) S.people = (DEF.people || []).map(n => ({ n, on: true })); if (!S.nTeams) S.nTeams = 3; if (!S.members) S.members = []; if (!S.tmr) S.tmr = { id: 0 };
        commit();
      }, 5700);
    },
    ovClose() { S.wheel.ov = null; },
    rm(v) { S.wheel.rm = !!v; },
    wheelReset() { S.wheel.list = S.c.prizes.slice(); S.wheel.ov = null; },
    zero() { S.teams.forEach(t => t.p = 0); },

    setup(d) {
      const old = S.teams;
      S.teams = d.teams.slice(0, 6).map((n, i) => { const t = old.find(x => x.n === n) || old[i]; return { n, p: t && t.n === n ? t.p : 0 }; });
      if (JSON.stringify(d.jesi) !== JSON.stringify(S.c.jesi)) S.edited = true;
      if (JSON.stringify(d.prizes) !== JSON.stringify(S.c.prizes)) S.wheel.list = d.prizes.slice();
      Object.assign(S.c, { teams: d.teams, jesi: d.jesi, gral: d.gral, feud: d.feud, mim: d.mim, ref: d.ref, prizes: d.prizes });
      S.ord = { jesi: {}, gral: {} }; S.q = { jesi: 0, gral: 0, feud: 0, ref: 0 }; S.mim.used = []; resetRound();
    },
    newGame() {
      clearTimeout(mimT);
      S.teams.forEach(t => t.p = 0);
      S.q = { jesi: 0, gral: 0, feud: 0, ref: 0 }; resetRound();
      S.mim = { ...S.mim, phase: 'idle', used: [], ok: null };
      S.wheel.list = S.c.prizes.slice(); S.wheel.ov = null; S.wheel.spin = null; S.wheel.rot = 0;
      S.tmr = { id: S.tmr.id + 1 }; S.v = 'menu';
    },
    resetAll() { clearTimeout(mimT); S = fresh(); }
  };

  function commit() { save(); onChange(); }
  function act(name, arg) { const f = A[name]; if (!f) return; f(arg); commit(); }

  function scene() {
    const s = { turnI: timed() ? turnI() : -1, tmr: timed() ? { id: S.tmr.id, run: !S.rev } : null, v: S.v, teams: S.teams.map(t => ({ n: t.n, p: t.p })), sfx: S.sfx, flash: S.flash, pop: S.pop, speak: S.voice === 'tv' ? S.speak : { id: S.speak.id, parts: [], hl: false } };
    if (S.v === 'jesi' || S.v === 'gral') {
      clampQ(S.v); const i = S.q[S.v], q = list(S.v)[i];
      if (q) s.q = { n: i + 1, of: list(S.v).length, text: q[0], rev: S.rev, opts: order(S.v, i).map(j => ({ t: q[1 + j], ok: j === 0 })) };
    }
    if (S.v === 'feud') {
      clampQ('feud'); const a = S.c.feud[S.q.feud];
      if (a) s.f = { n: S.q.feud + 1, of: S.c.feud.length, text: a[0], ans: a[1].map((x, i) => S.fOn.includes(i) ? x : null), x: S.fX, tot: feudTotal(), aw: S.fAw };
    }
    if (S.v === 'ref') {
      clampQ('ref'); const r = S.c.ref[S.q.ref];
      if (r) s.r = { n: S.q.ref + 1, of: S.c.ref.length, a: r[0], b: S.rev ? r[1] : null };
    }
    if (S.v === 'mim') { const m = S.mim; s.m = { phase: m.phase, cat: m.cat, word: m.phase === 'end' ? m.word : null, dur: m.dur, run: m.run, ok: m.ok }; }
    if (S.v === 'equipos') s.e = S.members;
    if (S.v === 'wheel') s.w = { list: S.wheel.list, rot: S.wheel.rot, spin: S.wheel.spin, ov: S.wheel.ov };
    return s;
  }

  return { act, scene, turnI, get S() { return S; }, get busy() { return busy; }, feudTotal };
}
