// Pantalla de la tele: dibuja la escena que manda el celu. Todo se diseña a 1920×1080 y se escala.
import { GAMES, TEAM_COL } from './content.js';
import { play, unlock, soundOn, speak, canSpeak, playClips, clipsReady, clipError } from './sfx.js';

const esc = t => String(t ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const OPC = ['#5f7a2a', '#b24a2a', '#2f5d8a', '#c4881c'];
const WCOL = ['#b24a2a', '#5f7a2a', '#c4881c', '#2f5d8a', '#7a1f3a', '#8a9a5b'];
const TAU = Math.PI * 2;
const XSVG = '<svg viewBox="0 0 10 10" aria-hidden="true"><path d="M2 2L8 8M8 2L2 8" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/></svg>';

export function createTV(box) {
  box.insertAdjacentHTML('beforeend', `<div class="stage">
    <header class="tv-top"><div class="sign"><h1>El Gran Show de Jesi</h1><span id="tv-game"></span></div></header>
    <div id="tv-main"></div>
    <div class="tv-band"><div id="tv-score"></div></div>
    <div id="tv-ov" hidden></div>
    <div id="tv-net"></div>
    <button id="tv-snd">Apretá OK en el control: activa el sonido y la pantalla completa</button>
  </div>`);
  const st = box.querySelector('.stage'), $ = s => st.querySelector(s);
  const fit = () => { const s = Math.min(box.clientWidth / 1920, box.clientHeight / 1080) || 1; st.style.transform = `translate(-50%,-50%) scale(${s})`; };
  new ResizeObserver(fit).observe(box); fit();

  const sndHint = () => { $('#tv-snd').hidden = soundOn(); };
  const full = () => { try { const d = document.documentElement; if (!document.fullscreenElement) (d.requestFullscreen || d.webkitRequestFullscreen || (() => {})).call(d); } catch (e) {} };
  let pending = null;
  const wake = () => { unlock(); full(); setTimeout(() => { sndHint(); if (pending) { const p = pending; pending = null; say(p); } }, 250); };
  document.addEventListener('keydown', wake); document.addEventListener('click', wake); document.addEventListener('touchstart', wake);
  setTimeout(() => { sndHint(); try { $('#tv-snd').focus(); } catch (e) {} }, 300);

  let cur = null, first = true, seen = { sfx: 0, flash: 0, pop: 0, spin: 0, run: 0 }, mainKey = '', mounted = '';
  let anim = false, wheelState = null, mimTimer = null, ovTimer = null;

  const main = html => { $('#tv-main').innerHTML = html; mounted = ''; };

  function overlay(html, ms, kind) {
    const o = $('#tv-ov'); o.innerHTML = html; o.hidden = false; o.dataset.k = kind || '';
    clearTimeout(ovTimer); if (ms) ovTimer = setTimeout(() => { o.hidden = true; }, ms);
  }
  const hideOv = kind => { const o = $('#tv-ov'); if (!kind || o.dataset.k === kind) o.hidden = true; };

  function score(s, popI) {
    $('#tv-score').innerHTML = s.teams.map((t, i) => `<div class="pl" style="--c:${TEAM_COL[i % 6]}"><img src="img/emblema${i % 6 + 1}.webp" alt=""><span>${esc(t.n)}</span><b class="${popI === i ? 'pop' : ''}">${t.p}</b></div>`).join('');
  }

  // ---------- vistas ----------
  const V = {};
  V.lobby = (code, url, status) => {
    mainKey = 'lobby'; cur = null; st.classList.add('fiesta');
    $('#tv-game').textContent = '';
    $('#tv-score').innerHTML = '';
    let qr = '';
    try { const q = qrcode(0, 'M'); q.addData(url); q.make(); qr = q.createSvgTag({ cellSize: 8, margin: 2, scalable: true }); } catch (e) { qr = '<p>Sin QR</p>'; }
    main(`<div class="lobby">
      <div class="qrcard">${qr}<div class="code">${esc(code)}</div></div>
      <div class="lobtxt pnl">
        <p class="benv">¡Bienvenidos!</p>
        <h2>Esperando el control remoto</h2>
        <ol><li>Rober escanea este código con la cámara del celu.</li><li>Desde el celu se maneja todo el juego.</li><li>Ustedes miran la tele y gritan las respuestas.</li></ol>
        <p class="url">${esc(url.replace(/^https?:\/\//, ''))}</p>
        <p class="lstat" id="tv-lstat">${esc(status || 'Abriendo la sala…')}</p>
      </div></div>`);
  };

  V.menu = s => {
    main(`<div class="menu pnl enter"><p class="benv">¡Bienvenidos al cumple de Jesi!</p><h2>Esta tarde jugamos a…</h2>
      <div class="tiles">${GAMES.filter(g => g[0] !== 'podio').map((g, i) => `<div class="tile" style="--c:${WCOL[i % 6]}"><b>${esc(g[1])}</b><span>${esc(g[2])}</span></div>`).join('')}</div></div>`);
  };

  V.jesi = V.gral = (s, p) => {
    const q = s.q; if (!q) { main('<div class="empty">No hay preguntas cargadas</div>'); return; }
    const newQ = !p || !p.q || p.q.n !== q.n || p.v !== s.v;
    const justRev = p && p.q && p.v === s.v && p.q.n === q.n && !p.q.rev && q.rev;
    main(`<div class="trv${newQ ? ' enter' : ''}${q.rev ? ' rev' : ''}${justRev ? ' anim' : ''}">
      <div class="qnum">Pregunta ${q.n} de ${q.of}</div>
      <div class="qcard">${esc(q.text)}</div>
      <div class="opts">${q.opts.map((o, i) => `<div class="op${o.ok ? ' ok' : ''}" style="--c:${OPC[i]}"><i>${'ABCD'[i]}</i><span>${esc(o.t)}</span></div>`).join('')}</div></div>`);
  };

  V.feud = (s, p) => {
    const f = s.f; if (!f) { main('<div class="empty">No hay preguntas cargadas</div>'); return; }
    const pf = p && p.f && p.f.n === f.n ? p.f : null;
    const rows = Math.ceil(f.ans.length / 2);
    main(`<div class="feud${pf ? '' : ' enter'}">
      <div class="qnum">Ronda ${f.n} de ${f.of}</div>
      <div class="fq"><span>${esc(f.text)}</span></div>
      <div class="board" style="grid-template-rows:repeat(${rows},1fr)">${f.ans.map((a, i) => a
        ? `<div class="sl on${pf && !pf.ans[i] ? ' flip' : ''}"><span>${esc(a[0])}</span><b>${a[1]}</b></div>`
        : `<div class="sl"><em>${i + 1}</em></div>`).join('')}</div>
      <div class="fbot"><div class="xs">${Array.from({ length: 3 }, (_, i) => `<span class="${i < f.x ? 'on' : ''}">${XSVG}</span>`).join('')}</div>
      <div class="ftot">Puntos en juego <b>${f.tot}</b></div></div></div>`);
  };

  V.ref = (s, p) => {
    const r = s.r; if (!r) { main('<div class="empty">No hay refranes cargados</div>'); return; }
    const pr = p && p.r && p.r.n === r.n ? p.r : null;
    main(`<div class="ref${pr ? '' : ' enter'}"><div class="qnum">Refrán ${r.n} de ${r.of}</div>
      <div class="scroll"><p class="ra">${esc(r.a)}…</p><p class="rb${r.b ? ' on' : ''}${r.b && pr && !pr.b ? ' anim' : ''}">${r.b ? esc(r.b) : '&nbsp;'}</p></div></div>`);
  };

  V.mim = (s, p) => {
    const m = s.m;
    clearInterval(mimTimer);
    let body = '';
    if (m.phase === 'idle') body = `<p class="mt">Que pase al frente alguien de un equipo</p><p class="ms">Rober le muestra la palabra en el celular</p>`;
    if (m.phase === 'ready') body = `<p class="ms">La categoría es</p><p class="mcat">${esc(m.cat || 'Libre')}</p><p class="ms">¿Listos? En cualquier momento arranca el reloj</p>`;
    if (m.phase === 'run') body = `<p class="mcat small">${esc(m.cat || '')}</p><div class="clock"><b id="mc">${m.dur}</b></div><div class="mbar"><i id="mb"></i></div>`;
    if (m.phase === 'end') body = `<p class="mt">${m.ok ? '¡Adivinaron!' : '¡Se acabó el tiempo!'}</p><p class="ms">Era:</p><p class="mword">${esc(m.word)}</p>`;
    main(`<div class="mim enter"><div class="pnl mimp">${body}</div></div>`);
    if (m.phase === 'run') {
      let left = m.dur; const t0 = Date.now();
      const tickF = () => {
        left = Math.max(0, m.dur - Math.floor((Date.now() - t0) / 1000));
        const c = $('#mc'), b = $('#mb'); if (!c) { clearInterval(mimTimer); return; }
        if (c.textContent !== String(left) && left <= 10 && left > 0) play('tick');
        c.textContent = left; c.parentNode.classList.toggle('low', left <= 10);
        b.style.width = (left / m.dur * 100) + '%';
      };
      requestAnimationFrame(tickF); mimTimer = setInterval(tickF, 250);
    }
  };

  // Ruleta
  function drawWheel(listW, rot) {
    const cv = $('#wc'); if (!cv) return;
    const cx = cv.getContext('2d'), W = cv.width, c = W / 2, r = c - 2, L = listW.length;
    cx.clearRect(0, 0, W, W);
        if (!L) { cx.fillStyle = '#fbf1dc'; cx.font = '700 70px "Playfair Display",serif'; cx.textAlign = 'center'; cx.fillText('¡No quedan regalos!', c, c); return; }
    const a = TAU / L;
    for (let i = 0; i < L; i++) {
      const s0 = rot + i * a - Math.PI / 2;
      cx.beginPath(); cx.moveTo(c, c); cx.arc(c, c, r, s0, s0 + a); cx.closePath();
      cx.fillStyle = WCOL[(L % 6 === 1 && i === L - 1 ? i + 1 : i) % 6]; cx.fill();
      cx.strokeStyle = '#fbf1dc'; cx.lineWidth = 6; cx.stroke();
      cx.save(); cx.translate(c, c); cx.rotate(s0 + a / 2);
      cx.fillStyle = '#fbf1dc'; cx.textAlign = 'right'; cx.textBaseline = 'middle';
      const fs = Math.min(64, r * a * .42); cx.font = `800 ${fs}px "Source Sans 3",sans-serif`;
      let t = String(listW[i]).split(' + prenda')[0]; while (cx.measureText(t).width > r * .66 && t.length > 3) t = t.slice(0, -2) + '…';
      cx.fillText(t, r - 70, 0); cx.restore();
    }
    cx.beginPath(); cx.arc(c, c, r * .13, 0, TAU); cx.fillStyle = '#5a3a22'; cx.fill();
    cx.beginPath(); cx.arc(c, c, r * .08, 0, TAU); cx.fillStyle = '#e8bd72'; cx.fill();
  }
  function prizeOv(p) {
    const [g, pr] = String(p).split(' + prenda:');
    overlay(`<div class="prize"><img class="gift" src="img/regalo.webp" alt=""><p>Te ganaste…</p><div class="pw">${esc(g)}</div>${pr ? `<p class="pp">¡Pero antes, una prenda! <b>${esc(pr.trim())}</b></p>` : ''}</div>`, 0, 'prize');
  }
  V.wheel = s => {
    const w = s.w;
    if (mounted !== 'wheel') {
      $('#tv-main').innerHTML = `<div class="whl enter"><div class="wbox"><canvas id="wc" width="1100" height="1100"></canvas><img src="img/marco-ruleta.webp" alt=""></div>
        <div class="wside pnl"><p class="benv">¡Para todos!</p><h2>La ruleta de regalitos</h2><p>Gira primero el equipo que va ganando. Después, todos.</p><p class="wl-t">Quedan en la ruleta</p><p class="wl-n" id="wl"></p><p>Algunos regalos traen una prenda sorpresa.</p></div></div>`;
      mounted = 'wheel';
    }
    if (!anim) $('#wl').textContent = w.list.length;
    wheelState = w;
    if (w.spin && w.spin.id !== seen.spin) {
      const fresh = !first; seen.spin = w.spin.id;
      if (fresh) { spinAnim(w.spin); return; }
    }
    if (!anim) { drawWheel(w.list, w.rot); w.ov ? prizeOv(w.ov) : hideOv('prize'); }
  };
  function spinAnim(sp) {
    anim = true; hideOv('prize');
    const a = TAU / sp.list.length, t0 = performance.now(), ease = x => 1 - Math.pow(1 - x, 3);
    let last = Math.floor(sp.from / a);
    const step = now => {
      const p = Math.min(1, (now - t0) / sp.dur), rot = sp.from + (sp.to - sp.from) * ease(p);
      drawWheel(sp.list, rot);
      const seg = Math.floor(rot / a); if (seg !== last) { last = seg; play('tick'); }
      if (p < 1 && mounted === 'wheel') requestAnimationFrame(step);
      else {
        anim = false; if (mounted !== 'wheel') return;
        play('fan'); prizeOv(sp.prize);
        if (wheelState && !wheelState.spin) { drawWheel(wheelState.list, wheelState.rot); $('#wl').textContent = wheelState.list.length; }
      }
    };
    requestAnimationFrame(step);
  }

  V.podio = s => {
    const t = s.teams.map((x, i) => ({ ...x, i })).sort((a, b) => b.p - a.p);
    const max = Math.max(1, ...t.map(x => x.p));
    main(`<div class="podio pnl enter"><p class="benv">¡Felicitaciones!</p><h2>${t.length ? 'Ganó ' + esc(t[0].n) : 'Podio'}</h2>
      <div class="cols">${t.map((x, k) => `<div class="col" style="--c:${TEAM_COL[x.i % 6]};--hv:${Math.max(.08, x.p / max).toFixed(3)}">
        ${k === 0 ? `<div class="wreath"><img src="img/laurel.webp" alt=""><b>${x.p}</b></div>` : `<b>${x.p}</b>`}<div class="bar"><span>${k + 1}°</span></div><p>${esc(x.n)}</p></div>`).join('')}</div></div>`);
  };

  // ---------- render principal ----------
  function render(s) {
    st.classList.toggle('fiesta', s.v === 'menu' || s.v === 'podio');
    if (first) {
      seen = { sfx: s.sfx?.id || 0, flash: s.flash?.id || 0, pop: s.pop?.id || 0, spin: s.w?.spin?.id || 0, run: s.m?.run || 0, speak: s.speak?.id || 0 };
    }
    const p = cur; cur = s;
    const popNew = s.pop && s.pop.id !== seen.pop ? s.pop.i : -1;
    score(s, first ? -1 : popNew);
    const g = GAMES.find(x => x[0] === s.v); $('#tv-game').textContent = g && s.v !== 'menu' ? g[1] : '';
    const part = { jesi: s.q, gral: s.q, feud: s.f, ref: s.r, mim: s.m, wheel: s.w && { l: s.w.list, ov: s.w.ov, sp: s.w.spin && s.w.spin.id, r: s.w.rot }, podio: s.teams }[s.v];
    const key = s.v + JSON.stringify(part || '');
    if (key !== mainKey) {
      mainKey = key;
      if (s.v !== 'mim') clearInterval(mimTimer);
      if (s.v !== 'wheel') hideOv('prize');
      (V[s.v] || V.menu)(s, p && p.v === s.v ? p : (p && (p.v === 'jesi' || p.v === 'gral') ? null : null));
    }
    if (!first) {
      if (s.sfx && s.sfx.id !== seen.sfx) play(s.sfx.n);
      if (s.speak && s.speak.id !== seen.speak && s.speak.parts.length) {
        const hl = s.speak.hl;
        say(s.speak);
      }
      if (s.flash && s.flash.id !== seen.flash) overlay(`<div class="bigx">${Array.from({ length: s.flash.n }, () => XSVG).join('')}</div>`, 1400, 'x');
    }
    seen.sfx = s.sfx?.id || 0; seen.flash = s.flash?.id || 0; seen.pop = s.pop?.id || 0; seen.speak = s.speak?.id || 0;
    first = false;
  }

  function say(sp) {
    const hl = sp.hl;
    const mark = k => { st.querySelectorAll('.op').forEach((o, i) => o.classList.toggle('reading', hl && i === k - 1)); };
    if (!soundOn()) { pending = sp; return; } // se lee apenas aprieten OK
    if (clipsReady(sp.parts)) {
      playClips(sp.parts, mark).then(() => { const e = clipError(); if (e) { net('No pude reproducir la voz (' + e + '). En el celu elegí "Lee el celu".'); setTimeout(() => net(''), 9000); } });
    } else if (!speak(sp.parts, mark)) { net('Esta pregunta no tiene audio grabado. En el celu elegí "Lee el celu".'); setTimeout(() => net(''), 9000); }
  }

  function net(text) { $('#tv-net').textContent = text || ''; const l = st.querySelector('#tv-lstat'); if (l) l.textContent = text || ''; }

  return { render, lobby: V.lobby, net, get hasScene() { return !!cur; } };
}
