// Connects the two computers through the free PeerJS broker. The creator listens, the other player connects,
// and both keep retrying after a refresh, a sleeping laptop or lost Wi-Fi.
const Net = (() => {
  const PREFIX = 'afikgal-historylinks2-', QUIET = 12000;
  const options = () => window.HL_PEER_OPTIONS || {};
  let peer = null, conn = null, seen = 0, beat = 0, retry = 0, cfg = null, dead = true, tries = 0;

  const up = () => !!conn?.open;
  function send(msg) { if (up()) try { conn.send(msg); } catch (e) { console.warn(e); } }
  function drop(c) { if (conn !== c) return; conn = null; try { c.close(); } catch { } cfg.status('lost'); later(); }
  function later() { clearTimeout(retry); if (!dead) retry = setTimeout(cfg.seat ? dial : listen, 2000); }

  function wire(c) {
    c.on('data', m => { if (m?.t === 'full') { cfg.status('full'); return stop(); }
      if (conn !== c) { // the creator accepts one partner at a time
        if (cfg.seat || m?.t !== 'hello') return;
        if (up() && cfg.partner && m.token !== cfg.partner) { c.send({ t: 'full' }); return setTimeout(() => c.close(), 500); }
        const old = conn; conn = c; cfg.partner = m.token; old?.close(); seen = Date.now(); cfg.status('open');
      }
      seen = Date.now(); if (m?.t !== 'ping') cfg.data(m); });
    c.on('close', () => drop(c)); c.on('error', () => drop(c));
  }

  function listen() {
    if (dead || (peer && !peer.destroyed && !peer.disconnected)) return;
    if (peer && !peer.destroyed) return peer.reconnect();
    const p = peer = new Peer(PREFIX + cfg.code, options());
    p.on('open', () => { tries = 0; cfg.ready?.(); });
    p.on('connection', wire);
    p.on('disconnected', () => peer === p && later());
    p.on('error', e => { if (peer !== p) return;
      if (e.type === 'unavailable-id') { p.destroy(); if (++tries >= 4) return cfg.taken?.(); return later(); }
      cfg.status('trouble', e.type); later(); });
  }

  function dial() {
    if (dead || up()) return;
    if (!peer || peer.destroyed) {
      const p = peer = new Peer(options());
      p.on('open', dial);
      p.on('disconnected', () => peer === p && !p.destroyed && p.reconnect());
      p.on('error', e => { if (peer !== p) return; cfg.status(e.type === 'peer-unavailable' ? 'absent' : 'trouble', e.type); later(); });
      return;
    }
    if (!peer.open) return later();
    const c = peer.connect(PREFIX + cfg.code, { reliable: true, serialization: 'json' });
    const giveUp = setTimeout(() => { if (conn !== c) { c.close(); later(); } }, 8000);
    c.on('open', () => { clearTimeout(giveUp); conn = c; seen = Date.now(); c.send({ t: 'hello', token: cfg.token }); cfg.status('open'); });
    wire(c);
  }

  // cfg: { code, seat, token, data(msg), status(name), ready(), taken() }
  function start(c) {
    stop(); cfg = c; dead = false; tries = 0;
    beat = setInterval(() => { if (!conn) return; if (Date.now() - seen > QUIET) drop(conn); else send({ t: 'ping' }); }, 2000);
    c.seat ? dial() : listen();
  }
  function stop() { dead = true; clearInterval(beat); clearTimeout(retry); try { conn?.close(); } catch { } peer?.destroy(); conn = peer = null; }
  return { start, stop, send, up };
})();
