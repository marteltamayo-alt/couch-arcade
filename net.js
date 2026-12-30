// Connects phones to the big screen, browser to browser (WebRTC through PeerJS).
// PeerJS's free public service only introduces the two devices; game data goes directly between them.
// Everyone keeps one small "presence" object; the game reads all of them through peers()/onPeers().
const Net = (() => {
  const PREFIX = 'couch-arcade-v1-', STALE = 6000, MAX = 14;
  let peer = null, mode = null, code = '', id = 'me', mine = {}, up = false, tries = 0;
  let timer = 0, lastSend = 0, sendT = 0, everJoined = false, run = 0;
  const conns = new Map(), peerFns = [], upFns = [], aimFns = [];
  let note = () => {}, onNewCode = () => {};

  const peers = () => [{ peer: id, sameTab: true, presence: mine }, ...[...conns.values()].filter(c => c.data).map(c => ({ peer: c.key, sameTab: false, presence: c.data }))];
  const tell = () => { const p = peers(); peerFns.forEach(f => f({ peers: p })); };
  const setUp = v => { if (up !== v) { up = v; upFns.forEach(f => f(v)); } };
  const sendTo = (c, m) => { try { if (c.link.open) c.link.send(m); } catch {} };
  let sentJ = '', late = false;
  // Only what changed goes out. If the connection is behind, wait: the next message then carries the newest state, not a queue of old ones.
  const full = c => { c.was = {}; for (const k in mine) c.was[k] = JSON.stringify(mine[k]); sendTo(c, { d: mine, n: 1 }); };
  const flush = () => {
    sendT = 0; const j = JSON.stringify(mine); if (j === sentJ && !late) return; sentJ = j; late = false; lastSend = performance.now();
    for (const c of conns.values()) {
      if (!c.link.open) continue; if ((c.link.dataChannel?.bufferedAmount || 0) > 700) { late = true; continue; }
      if (!c.news || !c.was) { full(c); continue; }
      const u = {}; let any = 0; for (const k in mine) { const v = JSON.stringify(mine[k]); if (v !== c.was[k]) { c.was[k] = v; u[k] = mine[k] === undefined ? null : mine[k]; any = 1; } } for (const k in c.was) if (!(k in mine)) { delete c.was[k]; u[k] = null; any = 1; } if (any) sendTo(c, { u });
    } if (late) queue();
  };
  // Straight away if it can: timers run late on a phone that saves power
  const queue = () => { if (sendT) return; const wait = 9 - (performance.now() - lastSend); if (wait > .5) sendT = setTimeout(flush, wait); else { sendT = 1; Promise.resolve().then(flush); } };
  // A second, faster lane, for where a phone points. Only the newest spot matters there, so nothing is kept in line or sent twice:
  // on poor Wi-Fi a lost message no longer holds up the ones behind it. The phone times a round trip now and then, which also proves the lane works.
  function lane(c) {
    try {
      const d = c.link.peerConnection.createDataChannel('aim', { negotiated: true, id: 77, ordered: false, maxRetransmits: 0 }); d.binaryType = 'arraybuffer'; c.fast = d; c.ping = c.pong = -1e9;
      d.onmessage = e => {
        let m; try { m = new Float64Array(e.data); } catch { return; } if (conns.get(c.key) !== c) return;
        if (m.length === 1) { if (mode === 'host') { try { d.send(m); } catch {} } else { const t = performance.now(), ms = t - m[0]; if (ms >= 0 && ms < 5000) { c.pong = t; c.low = Math.min(ms, (c.low ?? ms) + 1); } } }
        else if (mode === 'host' && c.data) { c.seen = performance.now(); aimFns.forEach(f => f(c.data.pid, [...m])); }
      };
    } catch {}
  }
  const ping = (c, t) => { const d = c.fast; if (d && d.readyState === 'open' && t - c.ping > 220) { c.ping = t; try { d.send(new Float64Array([t])); } catch {} } };
  // Says whether the big screen is sure to get it; if not, it has to go the usual way as well
  function aim(q) {
    const c = mode === 'join' && [...conns.values()][0], d = c && c.fast; if (!d || d.readyState !== 'open') return false; const t = performance.now();
    ping(c, t); try { if (!(d.bufferedAmount > 500)) d.send(new Float64Array([...q, (c.low || 0) / 2])); } catch { return false; } return t - c.pong < 1200;
  }
  const drop = c => { if (conns.get(c.key) === c) { conns.delete(c.key); tell(); if (mode === 'join') setUp(false); } try { c.link.close(); } catch {} };

  function wire(link, key) {
    const c = { link, key, data: null, seen: performance.now() };
    link.on('open', () => {
      if (mode === 'host' && conns.size >= MAX) return link.close();
      c.seen = performance.now(); conns.set(key, c); full(c); lane(c);
      if (mode === 'join') { everJoined = true; setUp(true); }
    });
    link.on('data', m => {
      c.seen = performance.now();
      if (conns.get(key) !== c || !m) return;
      if (m.u && typeof m.u === 'object' && c.data) { const d = { ...c.data }; for (const k of Object.keys(m.u)) if (m.u[k] === null) delete d[k]; else d[k] = m.u[k]; c.data = d; return tell(); }
      if (typeof m.d !== 'object' || !m.d) return;
      c.data = m.d; if (m.n) c.news = 1; // the other side understands messages with only the changes
      // the same phone coming back on a new connection replaces its old one
      if (mode === 'host' && m.d.pid) for (const o of [...conns.values()]) if (o !== c && o.data && o.data.pid === m.d.pid) drop(o);
      tell();
    });
    link.on('close', () => drop(c));
    link.on('error', () => drop(c));
    return c;
  }

  function dial() {
    if (mode !== 'join' || !peer || !peer.open || conns.size) return;
    const t = PREFIX + code;
    wire(peer.connect(t, { serialization: 'json', reliable: true }), t);
  }

  function open() {
    const r = ++run, live = () => r === run;
    if (peer) { try { peer.destroy(); } catch {} }
    conns.clear();
    const o = { debug: 0, ...(self.PEER_OPTS || {}) };
    peer = mode === 'host' ? new Peer(PREFIX + code, o) : new Peer(o);
    const again = ms => setTimeout(() => { if (live()) open(); }, ms);
    peer.on('open', v => { if (!live()) return; id = v; tries = 0; if (mode === 'host') { setUp(true); tell(); } else dial(); });
    peer.on('connection', l => { if (live() && mode === 'host') wire(l, l.peer); });
    peer.on('disconnected', () => { if (live() && !peer.destroyed) setTimeout(() => { if (live() && peer.disconnected && !peer.destroyed) peer.reconnect(); }, 1500); });
    peer.on('error', e => {
      if (!live()) return;
      if (e.type === 'unavailable-id') {           // our own code from before a reload is freed after a moment
        if (++tries < 4) return again(1500);
        tries = 0; code = onNewCode(); return again(0);
      }
      if (e.type === 'peer-unavailable') {
        if (everJoined) return;                    // the screen went away: the timer below keeps trying
        note('missing'); return stop();
      }
      if (e.type === 'browser-incompatible') return note('unsupported');
      if (mode === 'host' ? !up : !conns.size) note('offline');
      if (peer.destroyed || !peer.open) again(4000);
    });
  }

  function beat() {
    const n = performance.now();
    for (const c of [...conns.values()]) { if (n - c.seen > STALE) drop(c); else { sendTo(c, { b: 1 }); if (mode === 'join') ping(c, n); } }
    if (mode === 'join' && !conns.size && peer && peer.open && n - (beat.t || 0) > 3000) { beat.t = n; dial(); }
  }
  function begin(m, c) { stop(); mode = m; code = c; everJoined = false; tries = 0; beat.t = performance.now(); open(); timer = setInterval(beat, 1000); }
  function stop() { run++; clearInterval(timer); mode = null; for (const c of conns.values()) { try { c.link.close(); } catch {} } conns.clear(); if (peer) { try { peer.destroy(); } catch {} } peer = null; id = 'me'; setUp(false); tell(); }

  addEventListener('pagehide', () => { for (const c of conns.values()) { try { c.link.close(); } catch {} } });
  addEventListener('pageshow', e => { if (e.persisted) location.reload(); });

  return {
    host: (c, fn) => { onNewCode = fn; begin('host', c); },
    join: c => begin('join', c),
    leave: stop,
    onNote: f => { note = f; },
    async presence(p) { mine = { ...mine }; for (const k in p) { if (p[k] === null) delete mine[k]; else mine[k] = p[k]; } queue(); },
    peers,
    aim, onAim: f => { aimFns.push(f); },
    // The quickest round trip lately, in ms: a busy computer answers late now and then, a slow connection every time
    delay: () => (mode === 'join' && [...conns.values()][0]?.low) || 0,
    onPeers: f => { peerFns.push(f); tell(); },
    onConnection: f => { upFns.push(f); f(up); }
  };
})();
