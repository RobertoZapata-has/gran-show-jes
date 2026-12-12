// Conexión tele ↔ celu con PeerJS (WebRTC). La tele "abre la sala" con un código de 4 letras
// y el celu se conecta a ese código. Se reconecta solo si se corta.
const PREFIX = 'gran-show-jesi-v1-';
const CFG = { debug: 0, config: { iceServers: [{ urls: 'stun:stun.l.google.com:19302' }, { urls: 'stun:global.stun.twilio.com:3478' }] } };

export function newCode() {
  const L = 'ABCDEFGHJKLMNPQRSTUVWXYZ';
  return Array.from({ length: 4 }, () => L[Math.floor(Math.random() * L.length)]).join('');
}

// Tele
export function host(code, h) {
  let peer, conns = new Set(), tries = 0;
  function start() {
    if (typeof Peer === 'undefined') { h.status('nolib'); return; }
    peer = new Peer(PREFIX + code, CFG);
    peer.on('open', () => { tries = 0; h.status(conns.size ? 'phone' : 'ready'); });
    peer.on('connection', c => {
      c.on('open', () => { conns.add(c); h.status('phone'); });
      c.on('data', d => h.data(d));
      c.on('close', () => { conns.delete(c); if (!conns.size) h.status('lost'); });
      c.on('error', () => {});
    });
    peer.on('disconnected', () => setTimeout(() => { try { if (!peer.destroyed) peer.reconnect(); } catch (e) {} }, 1500));
    peer.on('error', e => {
      if (e.type === 'unavailable-id') {
        // La sala anterior todavía figura abierta (pasa si se recarga la página). Reintentamos y, si sigue, cambiamos de código.
        try { peer.destroy(); } catch (_) {}
        if (++tries > 4) { code = newCode(); tries = 0; h.code(code); }
        setTimeout(start, 3000);
      } else if (['network', 'server-error', 'socket-error', 'socket-closed', 'browser-incompatible'].includes(e.type)) {
        h.status(e.type === 'browser-incompatible' ? 'nolib' : 'neterr');
        try { peer.destroy(); } catch (_) {}
        setTimeout(start, 4000);
      }
    });
  }
  start();
}

// Celu
export function join(code, h) {
  let peer = null, conn = null, open = false, timer = null, dialing = false;
  function retry(ms = 2500) { clearTimeout(timer); timer = setTimeout(connect, ms); }
  function connect() {
    if (typeof Peer === 'undefined') { h.status('nolib'); return; }
    if (!peer || peer.destroyed) {
      peer = new Peer(CFG);
      peer.on('open', dial);
      peer.on('disconnected', () => { try { peer.reconnect(); } catch (e) {} });
      peer.on('error', e => { dialing = false; h.status(e.type === 'peer-unavailable' ? 'notv' : 'err'); if (e.type !== 'peer-unavailable') { try { peer.destroy(); } catch (_) {} } retry(); });
    } else if (peer.open) dial();
    else retry();
  }
  function dial() {
    if (open || dialing) return;
    dialing = true; h.status('dialing');
    try { conn && conn.close(); } catch (_) {}
    const c = conn = peer.connect(PREFIX + code, { reliable: true });
    c.on('open', () => { if (c !== conn) return; dialing = false; open = true; h.status('ok'); h.open(); });
    c.on('close', () => { if (c !== conn) return; open = false; dialing = false; h.status('lost'); retry(); });
    c.on('error', () => { if (c !== conn) return; open = false; dialing = false; retry(); });
    setTimeout(() => { if (c === conn && !open) { dialing = false; retry(0); } }, 8000);
  }
  document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible' && !open) retry(0); });
  connect();
  return { send(m) { if (open && conn) { try { conn.send(m); } catch (e) {} } }, get open() { return open; } };
}
