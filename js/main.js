// Arranque: #tv = la tele, #solo = todo en una pantalla (sin celu), #c=CODE = el control en el celu.
import { createBrain } from './brain.js';
import { createTV } from './tv.js';
import { createCel } from './cel.js';
import { host, join, newCode } from './net.js';

const app = document.getElementById('app');
const base = location.origin + location.pathname;
const store = (k, v) => { try { if (v === undefined) return localStorage.getItem(k); localStorage.setItem(k, v); } catch (e) { return null; } };
const h = location.hash;

if (h.startsWith('#tv')) startTV();
else if (h.startsWith('#solo')) startSolo();
else {
  const m = h.match(/c=([A-Z]{4})/i);
  const code = m ? m[1].toUpperCase() : store('gsj-code');
  if (code) startCel(code); else landing();
}

function startTV() {
  document.body.className = 'is-tv';
  app.innerHTML = '<div class="tvbox"></div>';
  const tv = createTV(app.querySelector('.tvbox'));
  let code = store('gsj-tv-code') || newCode(); store('gsj-tv-code', code);
  const url = () => base + '#c=' + code;
  let last = null;
  try { last = JSON.parse(store('gsj-tv-scene')); } catch (e) {}
  tv.lobby(code, url(), 'Abriendo la sala…');
  const TXT = { ready: 'Listo. Esperando el celular…', phone: '', lost: 'Se desconectó el celular. Esperando que vuelva…', neterr: 'Sin conexión a internet. Reintentando…', nolib: 'Este navegador no permite conectar el celular. Usá el modo sin celular (#solo).' };
  host(code, {
    status(s) {
      tv.net(TXT[s] ?? '');
      if (s === 'lost' && !tv.hasScene) tv.lobby(code, url(), TXT.lost);
    },
    code(c) { code = c; store('gsj-tv-code', c); if (!tv.hasScene) tv.lobby(code, url(), 'Nuevo código: escanealo de nuevo'); },
    data(d) {
      if (d && d.t === 'scene') { tv.render(d.s); try { store('gsj-tv-scene', JSON.stringify(d.s)); } catch (e) {} }
    }
  });
  // Tecla R en el control o la compu: volver a mostrar el código QR
  document.addEventListener('keydown', e => { if (e.key === 'r' || e.key === 'R' || e.key === 'ColorF0Red') location.reload(); });
}

function startCel(code) {
  store('gsj-code', code);
  if (location.hash !== '#c=' + code) history.replaceState(null, '', '#c=' + code);
  document.body.className = 'is-cel';
  let link = null;
  const brain = createBrain(() => { cel.render(); link && link.send({ t: 'scene', s: brain.scene() }); });
  const cel = createCel(app, brain);
  cel.render(true);
  const TXT = { dialing: 'Buscando la tele ' + code + '…', ok: 'Conectado a la tele ' + code, lost: 'Se cortó. Reconectando…', notv: 'No encuentro la tele ' + code + '. ¿Está abierta?', err: 'Reintentando…', nolib: 'No se pudo cargar la conexión' };
  link = join(code, { status: s => cel.net(TXT[s] || s, s === 'ok'), open: () => link.send({ t: 'scene', s: brain.scene() }) });
  // por las dudas, reenviar la escena cada tanto (por si la tele se recargó)
  setInterval(() => { if (link.open) link.send({ t: 'scene', s: brain.scene() }); }, 4000);
}

function startSolo() {
  document.body.className = 'is-solo';
  app.innerHTML = '<div class="tvbox"></div><aside class="panel"></aside>';
  const tv = createTV(app.querySelector('.tvbox'));
  const brain = createBrain(() => { cel.render(); tv.render(brain.scene()); });
  const cel = createCel(app.querySelector('.panel'), brain, { solo: true });
  cel.render(true); cel.net('Modo sin celular', true);
  tv.render(brain.scene());
}

function landing() {
  document.body.className = 'is-cel';
  app.innerHTML = `<div class="land">
    <h1>El Gran Show de Jesi</h1>
    <p>En la tele, abrí esta misma dirección agregando <b>#tv</b> al final:</p>
    <p class="land-url">${base.replace(/^https?:\/\//, '')}#tv</p>
    <p>Después escaneá con este celu el código que aparece en la tele, o escribí las 4 letras:</p>
    <form id="lf"><input id="lc" maxlength="4" autocomplete="off" autocapitalize="characters" placeholder="ABCD" aria-label="Código de la tele"><button class="b">Conectar</button></form>
    <p><a href="#solo" onclick="setTimeout(()=>location.reload())">Jugar sin celular (todo en una pantalla)</a></p>
  </div>`;
  document.getElementById('lf').addEventListener('submit', e => {
    e.preventDefault(); const c = document.getElementById('lc').value.trim().toUpperCase();
    if (/^[A-Z]{4}$/.test(c)) { location.hash = 'c=' + c; location.reload(); }
  });
}
