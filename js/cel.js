// Control remoto en el celu: muestra lo que ve la tele más las respuestas (solo para Rober) y los botones.
import { GAMES, TEAM_COL, TIME } from './content.js';
import { speak } from './sfx.js';

const esc = t => String(t ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

export function createCel(root, brain, opts = {}) {
  root.innerHTML = `<div class="cel">
    <div class="c-top"><button class="c-menu" data-a="go" data-v="menu">Menú</button><span class="c-net" id="c-net"></span></div>
    <div class="c-score" id="c-score"></div>
    <div class="c-main" id="c-main"></div>
  </div>`;
  const $ = s => root.querySelector(s);
  let view = null, mimInt = null, resetArm = false, lastSpeak = brain.S.speak ? brain.S.speak.id : 0;

  function scoreUI() {
    const S = brain.S;
    $('#c-score').innerHTML = S.teams.map((t, i) => `<div class="c-tm" style="--c:${TEAM_COL[i % 6]}">
      <button data-a="pts" data-i="${i}" data-d="-10" aria-label="Restar 10 a ${esc(t.n)}">−</button>
      <span><em>${esc(t.n)}</em><b>${t.p}</b></span>
      <button data-a="pts" data-i="${i}" data-d="10" aria-label="Sumar 10 a ${esc(t.n)}">+</button></div>`).join('');
  }

  const nav = (prev = 'Anterior', rev = 'Mostrar respuesta', next = 'Siguiente') =>
    `<div class="c-nav"><button class="b alt" data-a="move" data-d="-1">${prev}</button><button class="b teal" data-a="reveal">${rev}</button><button class="b" data-a="move" data-d="1">${next}</button></div>`;

  const turnBox = () => {
    const i = brain.turnI(), t = brain.S.teams[i]; if (!t) return '';
    return `<div class="c-turn" style="--c:${TEAM_COL[i % 6]}"><span>Le toca a <b>${esc(t.n)}</b></span>
      <button class="b" data-a="hit">¡Acertó! +10</button></div>
      <button class="b alt c-small" data-a="timer">Reiniciar el reloj (${TIME} s)</button>`;
  };
  const R = {};
  R.equipos = () => {
    const S = brain.S, on = S.people.filter(p => p.on).length;
    return `<p class="c-k">Armar los equipos al azar</p>
      <p class="c-hint">¿Cuántos equipos?</p>
      <div class="c-seg">${[2, 3, 4, 5, 6].map(n => `<button data-a="nTeams" data-s="${n}" aria-pressed="${S.nTeams === n}">${n}</button>`).join('')}</div>
      <p class="c-hint">Tildá los que vinieron: <b>${on}</b> de ${S.people.length}${S.people.length ? ` · <button class="c-link" data-a="allPeople" data-s="1">todos</button> · <button class="c-link" data-a="allPeople" data-s="">ninguno</button>` : ''}</p>
      <ul class="c-people">${S.people.map((p, i) => `<li><label><input type="checkbox" data-a="person" data-i="${i}" ${p.on ? 'checked' : ''}><span>${esc(p.n)}</span></label><button class="c-del" data-a="delPerson" data-i="${i}" aria-label="Borrar a ${esc(p.n)}">×</button></li>`).join('') || '<li class="c-hint">Todavía no hay nadie cargado.</li>'}</ul>
      <label class="c-f">Agregar personas (una por renglón)<textarea id="addp" rows="3"></textarea></label>
      <button class="b alt" data-a="addPeople">Agregar a la lista</button>
      <button class="b wide big" data-a="shuffleTeams" ${on < 2 ? 'disabled' : ''}>Revolver y armar equipos</button>
      ${S.members.length ? `<p class="c-hint">Se ve en la tele. Si no les gusta, revolvé de nuevo (los puntos vuelven a cero).</p>
      <div class="c-eqs">${S.members.map((g, i) => `<div style="--c:${TEAM_COL[i % 6]}"><b>${esc(S.teams[i] ? S.teams[i].n : '')}</b> ${g.map(esc).join(', ')}</div>`).join('')}</div>` : ''}`;
  };
  R.menu = () => `<h2>¿A qué jugamos?</h2>
    <div class="c-games">${GAMES.map(g => `<button class="c-game" data-a="go" data-v="${g[0]}"><b>${esc(g[1])}</b><span>${esc(g[2])}</span></button>`).join('')}</div>
    <button class="b wide red" data-a="newGameArm" id="c-new">Empezar de cero para jugar</button>
    <p class="c-hint">Pone los puntos en cero, vuelve a la primera pregunta de cada juego y repone todos los regalos de la ruleta. No borra las preguntas, los equipos ni la lista de personas.</p>
    <div class="c-row"><button class="b alt" data-a="setupOpen">Preparar el juego</button><button class="b alt" data-a="zeroArm" id="c-zero">Puntajes en cero</button></div>
    <p class="c-hint">Lo que tocás acá se ve en la tele.${opts.solo ? '' : ' Si la pantalla del celu se apaga, al volver se reconecta solo.'}</p>`;

  R.trivia = (k) => {
    const s = brain.scene(); const q = s.q;
    if (!q) return '<p>No hay preguntas. Cargalas en Preparar.</p>';
    return `<p class="c-k">${k === 'jesi' ? '¿Cuánto conocés a Jesi?' : 'La gran trivia'} · ${q.n} de ${q.of}</p>
      ${k === 'jesi' && !brain.S.edited ? '<p class="c-warn">Son preguntas de ejemplo: cambialas en Preparar.</p>' : ''}
      ${turnBox()}
      <h2>${esc(q.text)}</h2>
      <ol class="c-opts">${q.opts.map((o, i) => `<li class="${o.ok ? 'ok' : ''}"><i>${'ABCD'[i]}</i>${esc(o.t)}${o.ok ? ' <small>correcta</small>' : ''}</li>`).join('')}</ol>
      <p class="c-hint">${q.rev ? 'Ya se ve la respuesta en la tele. Sumale 10 al que acertó.' : 'La tele todavía no muestra cuál es la correcta.'}</p>
      ${nav()}
      <div class="c-voice"><button class="b alt" data-a="read" ${brain.S.voice === 'off' ? 'disabled' : ''}>Leer en voz alta de nuevo</button>
        <div class="c-seg" aria-label="Quién lee">${[['tv', 'Lee la tele'], ['cel', 'Lee el celu'], ['off', 'Sin voz']].map(([v, t]) => `<button data-a="voice" data-s="${v}" aria-pressed="${brain.S.voice === v}">${t}</button>`).join('')}</div>
        <label class="c-chk"><input type="checkbox" data-a="auto" ${brain.S.auto ? 'checked' : ''}> Leer cada pregunta apenas aparece</label></div>`;
  };
  R.jesi = () => R.trivia('jesi');
  R.gral = () => R.trivia('gral');

  R.feud = () => {
    const S = brain.S, a = S.c.feud[S.q.feud]; if (!a) return '<p>No hay preguntas. Cargalas en Preparar.</p>';
    const tot = brain.feudTotal();
    return `<p class="c-k">Cien mendocinos dijeron · ${S.q.feud + 1} de ${S.c.feud.length}</p><h2>${esc(a[0])}</h2>
      <p class="c-hint">Tocá la respuesta cuando alguien la diga:</p>
      <div class="c-ans">${a[1].map((x, i) => `<button class="${S.fOn.includes(i) ? 'on' : ''}" data-a="slot" data-i="${i}"><span>${i + 1}. ${esc(x[0])}</span><b>${x[1]}</b></button>`).join('')}</div>
      <button class="b red wide" data-a="strike">✗ Error (${S.fX}/3)</button>
      <p class="c-k" style="margin-top:14px">Puntos en juego: <b>${tot}</b></p>
      ${S.fAw ? '<p class="c-hint">Puntos entregados.</p>' : `<div class="c-aw">${S.teams.map((t, i) => `<button class="b alt" style="--c:${TEAM_COL[i % 6]}" data-a="award" data-i="${i}">Darle ${tot} a ${esc(t.n)}</button>`).join('')}</div>`}
      ${nav('Anterior', 'Mostrar todas')}`;
  };

  R.ref = () => {
    const S = brain.S, r = S.c.ref[S.q.ref]; if (!r) return '<p>No hay refranes. Cargalos en Preparar.</p>';
    return `<p class="c-k">Completá el refrán · ${S.q.ref + 1} de ${S.c.ref.length}</p>
      ${turnBox()}
      <h2>${esc(r[0])}… <span class="c-gold">${esc(r[1])}</span></h2>
      <p class="c-hint">${S.rev ? 'El final ya se ve en la tele.' : 'En la tele se ve solo el principio.'}</p>${nav('Anterior', 'Mostrar el final')}`;
  };

  R.mim = () => {
    const m = brain.S.mim;
    const durs = `<div class="c-seg">${[45, 60, 90].map(s => `<button data-a="dur" data-s="${s}" aria-pressed="${m.dur === s}">${s} s</button>`).join('')}</div>`;
    if (m.phase === 'idle') return `<p class="c-k">Dígalo con mímica</p><h2>Que pase alguien al frente</h2>${durs}<button class="b wide big" data-a="mimNew">Sacar palabra</button>`;
    const word = `<div class="c-word"><small>${esc(m.cat || 'Palabra')}</small><b>${esc(m.word)}</b></div>`;
    if (m.phase === 'ready') return `<p class="c-k">Mostrale el celu solo al que actúa</p>${word}
      <button class="b teal wide big" data-a="mimStart">Empezar el reloj</button><button class="b alt wide" data-a="mimNew">Otra palabra</button>`;
    if (m.phase === 'run') return `<p class="c-k">Corre el reloj</p>${word}<p class="c-clock" id="c-clock">${m.dur}</p>
      <button class="b teal wide big" data-a="mimEnd" data-ok="1">¡Adivinaron!</button><button class="b red wide" data-a="mimEnd" data-ok="">No llegaron</button>`;
    return `<p class="c-k">${m.ok ? '¡Adivinaron! Sumale puntos arriba.' : 'Se acabó el tiempo'}</p>${word}${durs}<button class="b wide big" data-a="mimNew">Otra palabra</button>`;
  };

  R.wheel = () => {
    const w = brain.S.wheel;
    return `<p class="c-k">La ruleta de regalitos</p>
      ${w.ov ? `<div class="c-word"><small>Salió</small><b>${esc(w.ov)}</b></div><button class="b teal wide" data-a="ovClose">Seguir</button>` : ''}
      <button class="b wide big" data-a="spin" ${brain.busy || !w.list.length ? 'disabled' : ''}>${brain.busy ? 'Girando…' : '¡Girar!'}</button>
      <label class="c-chk"><input type="checkbox" data-a="rm" ${w.rm ? 'checked' : ''}> Sacar el regalo cuando sale</label>
      <p class="c-hint">Quedan ${w.list.length}: ${w.list.map(esc).join(', ') || 'ninguno'}</p>
      <button class="b alt" data-a="wheelReset">Volver a poner todos</button>`;
  };

  R.podio = () => {
    const t = brain.S.teams.slice().sort((a, b) => b.p - a.p);
    return `<p class="c-k">El podio</p><ol class="c-pod">${t.map(x => `<li><span>${esc(x.n)}</span><b>${x.p}</b></li>`).join('')}</ol>
      <button class="b wide" data-a="go" data-v="wheel">Ir a la ruleta</button>`;
  };

  R.setup = () => {
    const c = brain.S.c, S = brain.S;
    return `<h2>Preparar el juego</h2>
      <p class="c-warn">Las preguntas sobre Jesi vienen de ejemplo: poné las respuestas reales. Todo queda guardado en este celu.</p>
      <label class="c-f">Equipos (uno por renglón, hasta 6)<textarea id="s-teams" rows="4">${esc(S.teams.map(t => t.n).join('\n'))}</textarea></label>
      <label class="c-f">Preguntas sobre Jesi<small>Pregunta | correcta | incorrecta | incorrecta | incorrecta</small><textarea id="s-jesi" rows="10">${esc(c.jesi.map(q => q.join(' | ')).join('\n'))}</textarea></label>
      <label class="c-f">La gran trivia<small>Mismo formato</small><textarea id="s-gral" rows="8">${esc(c.gral.map(q => q.join(' | ')).join('\n'))}</textarea></label>
      <label class="c-f">Cien mendocinos dijeron<small>Pregunta | respuesta=puntos | respuesta=puntos… (hasta 8)</small><textarea id="s-feud" rows="8">${esc(c.feud.map(([q, a]) => [q, ...a.map(x => x[0] + '=' + x[1])].join(' | ')).join('\n'))}</textarea></label>
      <label class="c-f">Mímica<small>Categoría: palabra</small><textarea id="s-mim" rows="8">${esc(c.mim.join('\n'))}</textarea></label>
      <label class="c-f">Refranes<small>Principio | final</small><textarea id="s-ref" rows="8">${esc(c.ref.map(r => r.join(' | ')).join('\n'))}</textarea></label>
      <label class="c-f">Regalitos de la ruleta<small>Uno por renglón</small><textarea id="s-prizes" rows="6">${esc(c.prizes.join('\n'))}</textarea></label>
      <div class="c-row sticky"><button class="b" data-a="setupSave">Guardar</button><button class="b alt" data-a="resetArm" id="c-reset">Volver a los ejemplos</button><span id="c-saved"></span></div>`;
  };

  function readSetup() {
    const lines = id => $(id).value.split('\n').map(s => s.trim()).filter(Boolean);
    const parts = s => s.split('|').map(x => x.trim()).filter(Boolean);
    const trivia = id => lines(id).map(parts).filter(p => p.length >= 3).map(p => p.slice(0, 5));
    return {
      teams: lines('#s-teams').slice(0, 6),
      jesi: trivia('#s-jesi'), gral: trivia('#s-gral'),
      feud: lines('#s-feud').map(parts).filter(p => p.length >= 2).map(p => [p[0], p.slice(1, 9).map(x => { const k = x.lastIndexOf('='); return k > 0 ? [x.slice(0, k).trim(), parseInt(x.slice(k + 1)) || 0] : [x, 0]; })]),
      mim: lines('#s-mim'),
      ref: lines('#s-ref').map(parts).filter(p => p.length >= 2).map(p => [p[0], p.slice(1).join(' ')]),
      prizes: lines('#s-prizes')
    };
  }

  function render(force) {
    const sp = brain.S.speak;
    if (sp && sp.id !== lastSpeak) { lastSpeak = sp.id; if (brain.S.voice === 'cel' && sp.parts.length) speak(sp.parts); }
    scoreUI();
    const v = view === 'setup' ? 'setup' : brain.S.v;
    if (v === 'setup' && !force && root.querySelector('#s-teams')) return; // no pisar lo que se está escribiendo
    $('#c-main').innerHTML = (R[v] || R.menu)();
    clearInterval(mimInt);
    if (v === 'mim' && brain.S.mim.phase === 'run') {
      const at = brain.S.mim.at, d = brain.S.mim.dur;
      const f = () => { const el = $('#c-clock'); if (!el) return clearInterval(mimInt); el.textContent = Math.max(0, d - Math.floor((Date.now() - at) / 1000)); };
      f(); mimInt = setInterval(f, 250);
    }
  }

  root.addEventListener('click', e => {
    const b = e.target.closest('[data-a]'); if (!b || b.tagName === 'INPUT') return;
    const a = b.dataset.a;
    if (a === 'setupOpen') { view = 'setup'; render(true); scrollTo(0, 0); return; }
    if (a === 'setupSave') {
      const d = readSetup();
      if (d.teams.length < 2) { $('#c-saved').textContent = 'Poné al menos 2 equipos.'; return; }
      brain.act('setup', d); view = null; render(true); scrollTo(0, 0); return;
    }
    if (a === 'resetArm') {
      if (!resetArm) { resetArm = true; b.textContent = '¿Seguro? Tocá de nuevo'; setTimeout(() => { resetArm = false; if (b.isConnected) b.textContent = 'Volver a los ejemplos'; }, 3000); return; }
      resetArm = false; brain.act('resetAll'); view = 'setup'; render(true); return;
    }
    if (a === 'newGameArm') {
      if (b.dataset.armed !== '1') { b.dataset.armed = '1'; b.textContent = '¿Seguro? Tocá de nuevo'; setTimeout(() => { if (b.isConnected) { b.dataset.armed = ''; b.textContent = 'Empezar de cero para jugar'; } }, 3000); return; }
      brain.act('newGame'); scrollTo(0, 0); return;
    }
    if (a === 'zeroArm') {
      if (b.dataset.armed !== '1') { b.dataset.armed = '1'; b.textContent = '¿Seguro? Tocá de nuevo'; setTimeout(() => { if (b.isConnected) { b.dataset.armed = ''; b.textContent = 'Puntajes en cero'; } }, 3000); return; }
      brain.act('zero'); return;
    }
    view = null;
    if (a === 'go') { brain.act('go', b.dataset.v); scrollTo(0, 0); }
    else if (a === 'pts') brain.act('pts', [+b.dataset.i, +b.dataset.d]);
    else if (a === 'move') brain.act('move', +b.dataset.d);
    else if (a === 'slot' || a === 'award') brain.act(a, +b.dataset.i);
    else if (a === 'dur') brain.act('dur', +b.dataset.s);
    else if (a === 'voice') brain.act('voice', b.dataset.s);
    else if (a === 'nTeams') brain.act('nTeams', +b.dataset.s);
    else if (a === 'delPerson') brain.act('delPerson', +b.dataset.i);
    else if (a === 'allPeople') brain.act('allPeople', !!b.dataset.s);
    else if (a === 'addPeople') { const t = $('#addp'); brain.act('addPeople', t ? t.value : ''); }
    else if (a === 'mimEnd') brain.act('mimEnd', !!b.dataset.ok);
    else brain.act(a);
    if (navigator.vibrate) try { navigator.vibrate(15); } catch (_) {}
  });
  root.addEventListener('change', e => { if (e.target.dataset.a === 'rm') brain.act('rm', e.target.checked); if (e.target.dataset.a === 'auto') brain.act('auto', e.target.checked); if (e.target.dataset.a === 'person') brain.act('person', +e.target.dataset.i); });

  return { render, net(t, ok) { const n = $('#c-net'); n.textContent = t; n.classList.toggle('ok', !!ok); } };
}
